#!/usr/bin/env python3
"""Verify historical gallery illustrations or restore missing PNGs from pinned Git checkouts."""

import argparse
from datetime import date
import hashlib
from pathlib import Path
import re
import struct
import subprocess

from acquire_cui_component_images import ROOT, pdf_pages, read, require

MANIFEST = "raw/manifests/cui-gallery-images.json"
IMAGES = ROOT / "raw/sources/references/cui-gallery-images"
MAPPING = "tools/cui-illustrations/by-component.json"


def git_trees(revisions, checkouts):
    """Compare by Git object ID without running either repository's application code."""
    restoration, clinical = checkouts
    trees = []
    for revision in revisions:
        repo = clinical if revision["role"] == "clinical_cui" else restoration
        commit = revision["revision"]
        require(re.fullmatch("[a-f0-9]{40}", commit), commit)
        listing = subprocess.check_output(
            ["git", "-C", repo, "ls-tree", "-r", commit, "docs/guidance"], text=True
        )
        trees.append({line.split("\t")[1]: line.split()[2] for line in listing.splitlines()
                      if line.startswith("100644 blob ")})
    return trees


def check_guide(guide, doc):
    require(guide["pdf_sha256"] == doc["pdf_sha256"], guide["title"])
    require(guide["archive_url"] == doc["archive_url"], guide["title"])
    pages = pdf_pages(guide["local_path"], guide.get("zip_member"), guide["pdf_sha256"])
    licence = pages[guide["licence_pdf_page"] - 1]
    require("Open Government Licence" in licence and "excluding logos" in licence, guide["title"])
    edition = date.fromisoformat(guide["edition_date"])
    cover = re.sub(r"(?<=\d)(?:st|nd|rd|th)\b", "", pages[0])
    require(f"{edition.day} {edition:%B %Y}" in cover, guide["title"])
    version = guide["version"]
    require((version if version.startswith("Edition ") else f"Version {version}") in cover, guide["title"])
    return len(pages)


def check_mapping(entries, editions):
    catalogue = {item["name"] for item in read("tools/clinical-cui-demo/catalogue.json")}
    mapping = read(MAPPING)
    used = set()
    for component, figures in mapping.items():
        require(component in catalogue and figures, component)
        require(len({f["local_path"] for f in figures}) == len(figures), component)
        for figure in figures:
            path = figure["local_path"]
            entry = entries[path]
            guide = entry["guide"]
            require(figure["match"] in {"direct", "related"} and figure["alt"].strip(), component)
            require(figure["title"] == guide["title"] and figure["page"] == guide["pdf_page"], path)
            require(figure["edition"] == editions[path], path)
            require(figure["original_url"] == entry["original_url"], path)
            used.add(path)
    require(used == set(entries), f"Unmapped figures: {set(entries) - used}")
    return len(mapping)


def verify(checkouts):
    manifest = read(MANIFEST)
    metadata = read(manifest["metadata"])
    previous = read("raw/metadata/cui-component-images.json")
    pins = read("raw/manifests/cui-component-images.json")
    require(metadata["manifest"] == MANIFEST, MANIFEST)
    require(manifest["revisions"] == pins["revisions"], "Changed repository pins")
    require(manifest["source_manifest"] == pins["source_manifest"], "Changed source manifest")
    docs = {"docs/" + doc["page"]: doc for doc in read(manifest["source_manifest"])["documents"]}
    guides = manifest["guides"]
    entries = {entry["local_path"]: entry for entry in metadata["files"]}
    records = manifest["files"]
    require(len(entries) == len(records) == len(metadata["files"]), "Incomplete image selection")
    require({r["local_path"] for r in records} == set(entries), "Inconsistent image paths")
    require({r["guide"] for r in records} == set(guides), "Inconsistent guide references")
    trees = git_trees(manifest["revisions"], checkouts) if checkouts else None
    pending = {}
    for record in records:
        entry = entries[record["local_path"]]
        path = ROOT / entry["local_path"]
        require(path.parent == IMAGES and path.suffix == ".png" and path.resolve() == path, path)
        transcription = record["transcription_path"]
        doc = docs[transcription]
        require(doc["copyright"] == metadata["copyright"], transcription)
        guide = guides[record["guide"]]
        require(Path(transcription).stem == record["guide"], transcription)
        require(all(entry["guide"][k] == guide[k] for k in ("title", "edition_date", "version")), path)
        pages = check_guide(guide, doc)
        source = record["repository_path"]
        require(source.startswith("docs/guidance/") and ".." not in source, source)
        digest = doc["images"][source.removeprefix("docs/")]
        require(digest == entry["sha256"] == record["sha256"], path)
        page = int(source.rsplit("-", 2)[-2]) + 1
        require(1 <= page <= pages and page == entry["guide"]["pdf_page"], path)
        for key, pin in zip(("original_url", "mirror_url"), manifest["revisions"]):
            require(entry[key] == f"{pin['repository']}/blob/{pin['revision']}/{source}", path)
        if trees:
            require(all(tree[source] == record["git_blob"] for tree in trees), source)
            restored = checkouts[0].resolve()
            require((restored / source).resolve() == restored / source, source)
            lines = (restored / transcription).read_text(encoding="utf-8").splitlines()
            require(Path(source).name in lines[record["transcription_line"] - 1], transcription)
            original = (restored / source).read_bytes()
            if path.exists():
                require(path.read_bytes() == original, path)
            else:
                pending[path] = original
        data = pending[path] if path in pending else path.read_bytes()
        require(len(data) == record["bytes"] and hashlib.sha256(data).hexdigest() == digest, path)
        require(hashlib.sha1(b"blob %d\0" % len(data) + data).hexdigest() == record["git_blob"], path)
        require(data.startswith(b"\x89PNG\r\n\x1a\n"), path)
        require(struct.unpack(">II", data[16:24]) == (record["width"], record["height"]), path)

    # The first five figures retain their independent acquisition records and integrity check.
    editions = {p: e["guide"]["edition_date"] for p, e in entries.items()}
    for entry in previous["files"]:
        entries[entry["local_path"]] = entry
        editions[entry["local_path"]] = previous["edition_date"]
    count = check_mapping(entries, editions)
    for path, data in pending.items():
        path.parent.mkdir(parents=True, exist_ok=True)
        with path.open("xb") as output:
            output.write(data)
    print(f"Verified {len(records)} gallery PNGs against {len(guides)} licensed guide PDFs. "
          f"Checked mappings for {count} entries including the previous five images.")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    mode = parser.add_mutually_exclusive_group(required=True)
    mode.add_argument("--check", action="store_true", help="Check local files without network access or writes.")
    mode.add_argument("--acquire", nargs=2, type=Path, metavar=("NHS_CUI", "COMMON_USER_INTERFACE"),
                      help="Compare the three pinned Git trees and restore missing gallery PNGs only. "
                           "The NHS CUI checkout must include docs/guidance at the pinned revision.")
    verify(parser.parse_args().acquire)
