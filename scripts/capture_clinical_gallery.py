"""Verify the pinned Clinical CUI subset offline. Restore missing files only from the exact Git tree."""

import argparse
import csv
import hashlib
import json
from pathlib import Path
import re
import subprocess


ROOT = Path(__file__).resolve().parents[1]
REPO = "https://github.com/giussepe198/common-user-interface"
REV = "e110b278cb7663bc6ffba12c279e2fa1049b84f2"
PREFIX = "nhs-cui-react/src"
DEST = ROOT / "raw/sources/references/clinical-cui" / PREFIX
META = ROOT / "raw/metadata/clinical-cui-gallery.json"
MANIFEST = ROOT / "raw/manifests/clinical-cui-gallery.tsv"
EXCLUDED = "medications/utils/regions/mixedCaseLettering.ts"
COLUMNS = ["path", "bytes", "sha256", "git_blob"]


def require(value, reason):
    if not value:
        raise ValueError(reason)


def selected(name):
    return (re.fullmatch(r"[\w./-]+", name) and ".." not in name and not name.startswith("/")
            and not re.search(r"\.(test|spec)\.", name) and name != EXCLUDED
            and (name.endswith((".ts", ".tsx", ".css", "/preview.html", "/README.md"))))


def record(name, data):
    return dict(path=name, bytes=str(len(data)), sha256=hashlib.sha256(data).hexdigest(),
                git_blob=hashlib.sha1(b"blob %d\0" % len(data) + data).hexdigest())


def acquire(repo):
    def git(*args):
        return subprocess.check_output(["git", "-C", repo, *args])
    require(git("rev-parse", "HEAD").decode().strip() == REV, "Wrong checkout")
    tree = git("rev-parse", REV + ":" + PREFIX).decode().strip()
    require(tree == "ab081fd98e91304531f09853aed1119762194792", "Wrong src tree")
    records = []
    pending = []
    for line in git("ls-tree", "-r", tree).decode().splitlines():
        attr, name = line.split("\t")
        mode, kind, blob = attr.split()
        if not selected(name):
            continue
        require(mode == "100644" and kind == "blob", name)
        path = repo / PREFIX / name
        require(path.resolve() == path.absolute(), path)
        data = path.read_bytes()
        entry = record(name, data)
        require(entry["git_blob"] == blob, path)
        records.append(entry)
        target = DEST / name
        require(target.resolve() == target, target)
        if target.exists():
            require(target.read_bytes() == data, target)
        else:
            pending.append((target, data))
    require(sum(row['path'].endswith('/preview.html') for row in records) == 254, "Incomplete selection")
    if MANIFEST.exists():
        require(records == entries(), "Manifest differs from Git")
    for path, data in pending:
        path.parent.mkdir(exist_ok=True, parents=True)
        with path.open("xb") as output:
            output.write(data)
    if not MANIFEST.exists():
        with MANIFEST.open("x", newline="") as output:
            tsv = csv.DictWriter(output, COLUMNS, delimiter="\t", lineterminator="\n")
            tsv.writeheader()
            tsv.writerows(records)
    if not META.exists():
        metadata = dict(
            title="Clinical CUI gallery source inventory", repository=REPO, revision=REV, src_tree=tree,
            retrieved_on="2026-12-18", source_category="Independent React controls, examples, styles and documentation",
            trust_note="Each example documents one implementation. Counts of public exports, preview folders and composite examples differ. The source does not establish clinical suitability.",
            original_url=REPO + "/tree/" + REV + "/" + PREFIX,
            file_url_prefix=REPO + "/blob/" + REV + "/" + PREFIX + "/",
            local_path=str(DEST.relative_to(ROOT)), manifest=str(MANIFEST.relative_to(ROOT)),
            manifest_sha256=hashlib.sha256(MANIFEST.read_bytes()).hexdigest(),
            file_count=len(records), preview_files=254,
            provenance="Append the path in each TSV row to the file URL prefix and local directory. Earlier individually captured files at this revision keep their original acquisition records.",
            selection="TypeScript, CSS, component READMEs and preview definitions. Excludes tests, installation scripts and the separately licensed mixed-case lettering tables.",
            terms="Clinical CUI React code and documentation © 2026 Gabe Rijpma, Apache-2.0. The NHS illustrations have separate provenance and terms.",
            notice="raw/sources/references/clinical-cui/NOTICE.md", licence="raw/sources/references/clinical-cui/LICENSE",
        )
        with META.open("x") as output:
            json.dump(metadata, output, indent=2, ensure_ascii=False)
            output.write("\n")
    print(f"Added {len(pending)} previously uncaptured files")


def entries():
    with MANIFEST.open(newline="") as source:
        return list(csv.DictReader(source, delimiter="\t"))


def check():
    meta = json.loads(META.read_text())
    require(meta["revision"] == REV and meta["repository"] == REPO, META)
    require(hashlib.sha256(MANIFEST.read_bytes()).hexdigest() == meta["manifest_sha256"], MANIFEST)
    files = entries()
    require(len(files) == len(set(r["path"] for r in files)) == meta["file_count"], MANIFEST)
    for row in files:
        name = row["path"]
        path = DEST / name
        require(selected(name) and path.resolve() == path and record(name, path.read_bytes()) == row, name)
    print(f"Verified {len(files)} pinned Clinical CUI gallery inputs")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    mode = parser.add_mutually_exclusive_group(required=True)
    mode.add_argument("--from-checkout", type=Path)
    mode.add_argument("--check", action="store_true")
    args = parser.parse_args()
    if args.from_checkout:
        acquire(args.from_checkout.resolve())
    check()
