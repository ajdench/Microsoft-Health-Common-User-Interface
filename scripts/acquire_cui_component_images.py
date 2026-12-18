#!/usr/bin/env python3
"""Verify the five NHS CUI illustrations offline, or retrieve missing PNGs at pinned revisions."""

import argparse
from functools import cache
import hashlib
import json
from pathlib import Path
import re
import struct
import subprocess
from urllib.request import urlopen
import zipfile

ROOT = Path(__file__).resolve().parents[1]
IMAGES = ROOT / "raw/sources/references/cui-component-images"


def read(path):
    return json.loads((ROOT / path).read_text(encoding="utf-8"))


def require(ok, message):
    if not ok:
        raise ValueError(message)


@cache
def pdf_pages(path, member, digest):
    if member:
        with zipfile.ZipFile(ROOT / path) as archive:
            data = archive.read(member)
    else:
        data = (ROOT / path).read_bytes()
    require(hashlib.sha256(data).hexdigest() == digest, f"Guide hash mismatch in {path}")
    text = subprocess.check_output(["pdftotext", "-enc", "UTF-8", "-", "-"], input=data)
    return [" ".join(p.split()) for p in text.decode().split("\f")]


def compare_mirrors(record, revisions):
    data = None
    for item in revisions:
        repo = item["repository"].removeprefix("https://github.com/")
        require(repo in {"pacharanero/nhs-cui", "giussepe198/common-user-interface"}, repo)
        revision = item["revision"]
        require(re.fullmatch("[0-9a-f]{40}", revision), revision)
        url = f"https://raw.githubusercontent.com/{repo}/{revision}/{record['repository_path']}"
        with urlopen(url, timeout=30) as response:
            raw = response.read(record["bytes"] + 1)
        require(hashlib.sha256(raw).hexdigest() == record["sha256"], url)
        require(data is None or data == raw, f"Different image at {url}")
        data = raw
    return data


def verify(fetch):
    manifest = read("raw/manifests/cui-component-images.json")
    files = read(manifest["metadata"])["files"]
    sources = read(manifest["source_manifest"])["documents"]
    docs = {"docs/" + doc["page"]: doc for doc in sources}
    images = {f["local_path"]: f for f in files}
    require(len(images) == len(manifest["files"]) == 5, "Incomplete image selection")
    for record in manifest["files"]:
        path = ROOT / record["local_path"]
        require(path.parent == IMAGES and path.suffix == ".png" and not path.is_symlink(), path)
        entry = images.pop(record["local_path"])
        doc = docs[record["transcription_path"]]
        png = record["repository_path"].removeprefix("docs/")
        require(doc["images"][png] == record["sha256"] == entry["sha256"], png)
        guide = entry["guide"]
        require(guide["pdf_sha256"] == doc["pdf_sha256"], guide["title"])
        pages = pdf_pages(guide["local_path"], guide.get("zip_member"), doc["pdf_sha256"])
        require("Open Government Licence" in pages[guide["licence_pdf_page"] - 1], guide["title"])
        page = int(png.rsplit("-", 2)[-2]) + 1
        require(page == guide["pdf_page"] and page <= len(pages), png)
        remote = compare_mirrors(record, manifest["revisions"]) if fetch else None
        data = path.read_bytes() if path.exists() or not fetch else remote
        require(len(data) == record["bytes"] and hashlib.sha256(data).hexdigest() == record["sha256"], path)
        require(hashlib.sha1(b"blob %d\0" % len(data) + data).hexdigest() == record["git_blob"], path)
        require(data.startswith(b"\x89PNG\r\n\x1a\n"), path)
        require(struct.unpack(">II", data[16:24]) == (record["width"], record["height"]), path)
        if fetch and not path.exists():
            IMAGES.mkdir(parents=True, exist_ok=True)
            with path.open("xb") as output:
                output.write(data)
    print("Verified five PNGs against the Clinical CUI source manifest and three licensed guide PDFs.")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    mode = parser.add_mutually_exclusive_group(required=True)
    mode.add_argument("--check", action="store_true", help="Check the local files. No network or writes.")
    mode.add_argument("--acquire", action="store_true", help="Compare all three Git revisions and add missing PNGs only.")
    verify(parser.parse_args().acquire)
