#!/usr/bin/env python3
"""Reconcile the pinned CUI inventories offline. No fetching or writes to raw/."""

import argparse
from collections import defaultdict
import hashlib
import json
from pathlib import Path
import re
import subprocess
import zipfile

ROOT = Path(__file__).resolve().parents[1]
ARCHIVE = ROOT / "raw/sources/design-guidance/nhs-archived-guidance-2016"
REFERENCES = ROOT / "raw/sources/references"
MANIFEST = "raw/manifests/cui-repository-comparison.json"
EDITION = "nhs-cui-restored"


def read(path):
    return json.loads((ROOT / path).read_text(encoding="utf-8"))


def digest(data):
    return hashlib.sha256(data).hexdigest()


def require(ok, message):
    if not ok:
        raise ValueError(message)


def write(path, content, check):
    data = content.encode("utf-8")
    if check:
        require(path.read_bytes() == data, f"Stale derivative: {path}")
    else:
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_bytes(data)


def extract(item, check):
    pdf = ROOT / item["local_path"]
    title = item["title"].split(" (PDF")[0].replace("accronyms", "acronyms")
    text = subprocess.check_output(["pdftotext", "-layout", "-enc", "UTF-8", pdf, "-"]).decode()
    pages = text.rstrip("\f").split("\f")
    require(re.search(r"Open\s+Government\s+Licence", text, re.I), pdf)
    trace = f"Source: {item['local_path']}\nSHA-256: {item['sha256']}\n"
    write(ROOT / f"derived/extracted-text/{EDITION}/{pdf.stem}.txt", trace + "\n" + text, check)
    lines = [f"# {title} (NHS edition)", "", f"Extracted from `{item['local_path']}`.",
             f"SHA-256 `{item['sha256']}`.", "",
             f"{item['copyright']}. Contains public sector information licensed under the "
             "[Open Government Licence v3.0](https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/).",
             "", "Physical PDF pages follow. Check tables, illustrations and reading order against the "
             "[source edition](../../../wiki/source-notes/nhs-cui-restored-guidance.md).", ""]
    for number, page in enumerate(pages, 1):
        clean = "\n".join(line.rstrip() for line in page.splitlines()).strip("\n")
        require("```" not in clean, "Unexpected fence in PDF text")
        lines.extend([f"## Page {number}", "", "```text", clean, "```", ""])
    write(ROOT / f"derived/normalized-markdown/{EDITION}/{pdf.stem}.md", "\n".join(lines), check)


def build(check):
    manifest = read(MANIFEST)
    restoration, shared = manifest["restoration"], manifest["implementation"]
    for name in ("clinical-cui", "nhs-cui-restoration", "nhs-cui-restored-guidance"):
        meta = read(f"raw/metadata/{name}.json")
        for item in meta["files"]:
            data = (ROOT / item["local_path"]).read_bytes()
            require(len(data) == item["bytes"] and digest(data) == item["sha256"], item["local_path"])
    restored = read("raw/metadata/nhs-cui-restored-guidance.json")["files"]
    existing = defaultdict(list)
    for pdf in sorted(ARCHIVE.glob("*.pdf")):
        existing[digest(pdf.read_bytes())].append(pdf.name)
    with zipfile.ZipFile(ARCHIVE / "patident.zip") as bundle:
        for name in bundle.namelist():
            if name.lower().endswith(".pdf"):
                existing[digest(bundle.read(name))].append("patident.zip / " + name)
    new = {i["sha256"]: Path(i["local_path"]).stem for i in restored}
    require(not set(new).intersection(existing), "Repeated archive PDF")
    site = read(REFERENCES / "clinical-cui/docs/source-manifest.json")
    docs = site["documents"]
    archive = {i["path"]: i for i in restoration["files"]}
    require(len(archive) == 50 and len({i["sha256"] for i in archive.values()}) == 49, "Archive count")
    for doc in docs:
        source = archive["docs/" + doc["pdf"]]
        require(source["sha256"] == doc["pdf_sha256"] and
                source["transcription_sha256"] == doc["page_sha256"], doc["page"])
    illustrated = {i["pdf_sha256"] for i in docs}
    require(len(illustrated) == 45 and new.keys() <= illustrated, "Illustrated subset")
    require(sum(len(i["images"]) for i in docs) == 2302, "Image count")
    library = {Path(i["path"]).name: i for i in shared["files"]}
    catalogue = read(REFERENCES / "clinical-cui/nhs-cui-documents/manifest.json")
    require({i["file"] for i in catalogue if i["redistributed"]} == library.keys(), "Library files")
    require(set(new) <= {i["sha256"] for i in library.values()}, "New edition outside library")
    lines = ["# NHS guidance file comparison", "",
             f"Generated from the [pinned file hashes](../../{MANIFEST}) and the "
             "[edition register](../../raw/metadata/nhs-cui-restored-guidance.json). "
             "Matches use SHA-256 across the original 2016 archive folder, its ZIP and the added editions.",
             "", "## Restoration downloads", "",
             "The 50 downloads contain 49 distinct PDFs. The shared illustrated site includes 45. "
             "The two banner rows have identical content. A dash means the site omits this path.", "",
             "| Restoration file | Shared page | Local match or extracted text |", "| --- | --- | --- |"]
    for path, item in sorted(archive.items()):
        h = item["sha256"]
        page = next((d["page"] for d in docs if "docs/" + d["pdf"] == path), None)
        upstream = f"[Read]({shared['repository']}/blob/{shared['revision']}/docs/{page})" if page else "—"
        local = ", ".join(f"`{s}`" for s in existing.get(h, [])) or "Inventory only"
        if h in new:
            local = f"[NHS edition](../normalized-markdown/{EDITION}/{new[h]}.md)"
        lines.append(f"| `{Path(path).name}` | {upstream} | {local} |")
    lines += ["", "## Other files distributed with Clinical CUI", "",
              "The shared repository also contains files outside the 50 restoration downloads.", ""]
    hashes = {i["sha256"] for i in archive.values()}
    for name, item in sorted(library.items()):
        if item["sha256"] in hashes:
            continue
        match = ARCHIVE / name
        here = match.exists() and digest(match.read_bytes()) == item["sha256"]
        lines.append(f"- `{name}` — " + ("2016 archive folder" if here else "inventory only"))
    lines += ["", "See [restoration provenance](../../wiki/source-notes/nhs-cui-restoration.md) and "
              "[implementation scope](../../wiki/source-notes/clinical-cui.md).", ""]
    write(ROOT / "derived/inventories/cui-repository-comparison.md", "\n".join(lines), check)
    for item in restored:
        extract(item, check)
    print(f"Verified {len(archive)} restoration files, {len(illustrated)} shared pages, "
          f"{len(library)} implementation downloads and {len(restored)} new editions.")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true", help="Compare in memory without writing")
    build(parser.parse_args().check)
