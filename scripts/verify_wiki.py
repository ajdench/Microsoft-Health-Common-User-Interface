#!/usr/bin/env python3
"""Verify the selected DenchCo profile from the repository root, without remote writes."""

from datetime import datetime, timezone
import hashlib
from html import unescape
import json
import os
from pathlib import Path
import platform
import re
import subprocess
import sys
from importlib.metadata import version
import tomllib
from urllib.parse import unquote, urljoin, urlparse
from urllib.request import urlopen

import yaml

from sync_zensical import REPO_ROOT

STANDARD = Path(os.environ.get("STANDARD_ROOT", ".local/standard-rc21")).resolve()
OUTPUT = Path("output/verification")
CLI = STANDARD / "scripts/conformance-cli.mjs"


def require(condition, message):
    if not condition:
        raise ValueError(message)


def run(*args, cwd=REPO_ROOT):
    try:
        return subprocess.check_output(args, text=True, cwd=cwd)
    except subprocess.CalledProcessError as error:
        print(error.output[-6000:], file=sys.stderr)
        raise


def now():
    return datetime.now(timezone.utc).isoformat()


def sha(path):
    return hashlib.sha256(Path(path).read_bytes()).hexdigest()


def snapshot():
    paths = run("git", "ls-files", "--cached", "--others", "--exclude-standard", "-z")
    return {p: sha(p) for p in paths.split("\0") if p and Path(p).is_file()}


def read(path):
    return Path(path).read_text(encoding="utf-8")


def save(path, obj):
    path.write_text(json.dumps(obj, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")


def verify_release(manifest):
    selection = json.loads(read("config/standard-release.json"))
    stack = selection["stack"]
    run_record = stack["qualification"]
    release = stack["release"]
    require(selection["source"] == manifest["standard"]["source"] and
            release["tag"] == stack["tag"] == manifest["capabilities"]["standard_release_tag"] and
            release["immutable"] and not release["draft"] and release["publishedAt"] and
            run_record["headSha"] == stack["revision"] == manifest["standard"]["revision"] and
            (run_record["event"], run_record["headBranch"], run_record["conclusion"]) ==
            ("push", "main", "success"), "Inconsistent release pin or qualification")
    for item in stack["files"]:
        require(sha(STANDARD / item["path"]) == item["sha256"], item["path"])
    if (STANDARD / ".git").exists():
        require(run("git", "rev-parse", "HEAD", cwd=STANDARD).strip() == stack["revision"],
                "Different Standard checkout")
    lock = "config/okf-source-lock.json"
    require(sha(lock) == sha(STANDARD / lock), "OKF reference lock differs from the release")
    require(manifest["capabilities"]["human_renderer"] == "zensical", "Wrong renderer")
    for name in ("uv.lock", "package-lock.json"):
        original = read(STANDARD / name).replace("denchco-knowledge-base-wiki-standard", "health-cui-wiki")
        if name.endswith(".json"):
            release = json.loads(original)
            release["packages"][""]["license"] = "UNLICENSED"
            require(json.loads(read(name)) == release, f"{name} differs from the reviewed lock")
        else:
            require(read(name) == original, "Python dependency graph changed")
    require(version("zensical") == "0.1.3" and version("zensical-ui") == "0.0.43", "Renderer version")
    require(version("graphifyy") == "0.9.118", "Graphify version")
    require(tomllib.loads(read("zensical.toml"))["project"]["site_url"] ==
            manifest["capabilities"]["human_wiki_url"], "Canonical URL mismatch")
    register = read("wiki/sources.md")
    for r in json.loads(read(lock))["records"]:
        for key in ("sourceId", "immutableUrl", "retrievedAt", "sha256"):
            require(r[key] in register, f"Missing OKF provenance: {key}")


def verify_bundle():
    result = json.loads(run("node", CLI, "validate", ".", "--strict", "--json"))
    require(result["manifest"]["valid"] and result["okf"]["conformant"], result["diagnostics"])
    require(result["manifest"]["profile"] == "standard-production", "Review changed profile")
    bundle, = json.loads(run("node", CLI, "export-okf", "."))["bundles"]
    files = set(Path("wiki").rglob("*.md"))
    require(bundle["root"] == "wiki" and {Path("wiki", f["path"]) for f in bundle["files"]} == files,
            "Wrong OKF boundary")
    for item in bundle["files"]:
        path = Path("wiki", item["path"])
        require(item["raw"] == read(path) and item["sha256"] == sha(path), path)
    fixtures = "lossless export retains|OKF timestamps|OKF usage windows|legacy dates|OKF source identity lock"
    checks = run("node", "--test", f"--test-name-pattern={fixtures}",
                 "scripts/conformance-cli.test.mjs", cwd=STANDARD)
    require("pass 5" in checks, "Missing OKF fixtures")
    core = next(r for r in result["requirementResults"] if r["requirement"] == "DKBWS-CORE-001")
    return core["reason"] + f" Losslessly exported {len(files)} files."


def verify_evidence():
    register = read("wiki/sources.md")
    entries = re.findall(r'^\| (SRC-\d{3,}) \| <span id="(src-\d{3,})"></span>(.*)$', register, re.M)
    ids = {key for key, anchor, row in entries if key.lower() == anchor and "](" in row
           and len(row.split("|")) == 4 and all(field.strip() for field in row.split("|")[:3])}
    require(entries and len(entries) == len(ids) == register.count("| SRC-"), "Malformed register")
    for note in Path("wiki/source-notes").glob("*.md"):
        require(f"(source-notes/{note.name})" in register, note)
    matrix = read("wiki/evidence-matrix.md")
    claims = [line.split("|")[1:-1] for line in matrix.splitlines()
              if line.startswith("| ") and not line.startswith(("| Claim ", "| ---"))]
    require(claims and all(len(row) == 4 and "[SRC-" in row[1] and all(v.strip() for v in row)
                           for row in claims), "Every claim needs support, state and limits")
    queue = read("wiki/validation-queue.md")
    require("blocked_by" in queue and "reopen_when" in queue and "last_checked" in queue and
            "VAL-" in queue, "No review triggers")
    pages = set(Path("wiki").rglob("*.md"))
    inbound = set()
    for p in pages:
        body = read(p)
        require("governing-question" not in body, "Review question applicability before proceeding")
        if p.name != "sources.md":
            for line in body.splitlines():
                for key in re.findall(r"\bSRC-\d+\b", line):
                    require(key in ids and f"[{key}](" in line, f"{p}: {key}")
        if p.name == "index.md":
            continue
        for href in re.findall(r"\]\(([^)#]+)", body):
            if ":" not in href:
                linked = Path(os.path.normpath(p.parent / unquote(href)))
                if linked != p:
                    inbound.add(linked)
    require(not pages - inbound, f"Orphaned pages: {pages - inbound}")
    require(read("log.md").startswith("# Log") and "## " in read("log.md"), "Missing research log")
    print(run(sys.executable, "scripts/build_cui_comparison.py", "--check").strip())
    print(run(sys.executable, "scripts/acquire_cui_component_images.py", "--check").strip())
    for script in ("scripts/capture_clinical_gallery.py", "scripts/acquire_cui_gallery_images.py",
                   "tools/cui-guidance/build.py"):
        print(run(sys.executable, script, "--check").strip())
    print(run("node", "scripts/build_cui_catalogue.mjs", "--check").strip())
    for collection in ("clinical-cui-components", "clinical-cui-screens"):
        manifest = json.loads(read(f"raw/manifests/{collection}.json"))
        require(sha(manifest["metadata"]) == manifest["metadata_sha256"], collection)
        files = json.loads(read(manifest["metadata"]))["files"]
        for item in files:
            require(sha(item["local_path"]) == item["sha256"], item["local_path"])
            if collection == "clinical-cui-screens":
                require(sha(Path("site/linked-repo") / item["local_path"]) == item["sha256"],
                        f"Missing or changed example image: {item['local_path']}")
    return f"{len(entries)} registered records and {len(claims)} supported claims. All bundle pages linked."


def verify_policies():
    docs = {"SECURITY.md": ["Secrets and authorisation", "Personal and confidential data",
                            "Copyright and retention", "Untrusted inputs and generated output"],
            "SOURCE_POLICY.md": ["Copyright, licensing and retention", "Generated material", "immutable"],
            "wiki/llm-wiki.md": ["Read order", "Authority", "Query", "Ingest", "Lint and generated boundaries"],
            "AUTHORING.md": ["ASD-STE100-inspired 80%", "uncertain"],
            "AGENTS.md": ["Question 1 of N", "live absolute HTTP(S)", "human_wiki_url",
                          "response:links:check", "AUTHORING.md", "ASD-STE100-inspired 80%"],
            "CLAUDE.md": ["@AGENTS.md"]}
    for name, required in docs.items():
        for phrase in required:
            require(phrase in read(name), f"{name} missing {phrase}")
    checks = run("node", "--test", "scripts/development-next-steps.test.mjs",
                 "scripts/development-response-links.test.mjs", "scripts/standard-stack.test.mjs", cwd=STANDARD)
    require("pass 39" in checks, "Incomplete release, handoff or response fixtures")
    run("node", "--input-type=module", "-e", """
        import {readFileSync} from 'node:fs';
        import {checkHandoffInstructions} from './scripts/development-next-steps.mjs';
        const failures = checkHandoffInstructions(readFileSync(process.argv[1], 'utf8'));
        if (failures.length) throw Error(failures.join(', '));
    """, REPO_ROOT / "AGENTS.md", cwd=STANDARD)
    return "Checked agent read order and workflows, source and security controls, release and response fixtures."


def verify_internal_links():
    """Include sibling evidence paths that the standalone OKF export cannot resolve."""
    root = Path("site")
    count = 0
    for page in [root / "index.html", root / "derived/inventories/clinical-cui-gallery/index.html",
                 *(root / "wiki").rglob("index.html")]:
        article = read(page).split("<article", 1)[1].split("</article>", 1)[0]
        base = "https://wiki.invalid/" + page.parent.relative_to(root).as_posix() + "/"
        for href in re.findall(r'(?:href|src)="([^"]+)"', article):
            link = urlparse(urljoin(base, unescape(href)))
            if link.netloc != "wiki.invalid":
                continue
            path = root / unquote(link.path.lstrip("/"))
            if path.is_dir():
                path /= "index.html"
            require(path.is_file(), f"{page}: missing {href}")
            if link.fragment and path.suffix == ".html":
                require(f'id="{unquote(link.fragment)}"' in read(path), f"{page}: missing {href}")
            count += 1
    return count


def verify_reader(base):
    require(urlparse(base).hostname == "127.0.0.1", "Expected a loopback preview")
    run(sys.executable, "scripts/test_source_citations.py")
    citations = run(sys.executable, "scripts/check_rendered_source_citations.py",
                    "--output", OUTPUT / "citations.json")
    links = verify_internal_links()
    for route in ("", "wiki/sources/", "wiki/llm-wiki/", "graph/", "llms.txt"):
        local = Path("site", route)
        if local.is_dir():
            local /= "index.html"
        with urlopen(base + route, timeout=15) as response:
            require(response.status == 200 and response.url == base + route and
                    response.read() == local.read_bytes(), f"Unexpected preview for {route}")
    print(run("node", "tools/clinical-cui-demo/check-gallery.mjs", "site/assets/clinical-cui").strip())
    os.environ["WIKI_URL"] = base
    return (f"Checked {links} local destinations including anchors. {citations.strip()}\n"
            + run("node", "scripts/check_wiki_browser.mjs").strip())


def production_tests():
    suites = sorted(str(p) for p in Path("scripts").glob("*.test.mjs"))
    tests = run("node", "--test", "--test-concurrency=1", *suites)
    print("\n".join(tests.splitlines()[-8:]))
    run("node", "scripts/standard-proposal-cli.mjs", "check", "--all")
    run("node", "scripts/design-validator.mjs", "lint", "DESIGN.md")
    run("node", "scripts/sync-runtime-assets.mjs", "--check")
    run("node", "scripts/check-zensical-runtime.mjs")
    run("uv", "lock", "--check")
    run("npm", "audit", "--audit-level=moderate")
    run("npm", "audit", "--prefix", "tools/clinical-cui-demo", "--audit-level=moderate")
    run("uv", "run", "--no-sync", "pip-audit", "--local")
    checked = run("node", "--test", "--test-name-pattern=^full-profile (module and CLI|reporting leaves|"
                  "proof validation|proof overlays|reporting requires)|^offline lifecycle core|"
                  "^upgrade requires dry-run", "scripts/conformance-cli.test.mjs", cwd=STANDARD)
    require("pass 7" in checked, "Missing lifecycle or receipt tests")
    require("jj:phase" in read("AGENTS.md"), "Missing development-turn instruction")
    return "Release, lock, renderer, runtime, design, intake, service, provenance, report and lifecycle tests passed."


def graph_tests():
    run(sys.executable, "-I", "-B", "scripts/graphify-update.py", "--check")
    run(sys.executable, "-I", "-B", "scripts/check-graphify-inputs.test.py")
    print(run("node", "scripts/check-graphify-assets.mjs").strip())
    return run("node", "scripts/check-graph-browser.mjs").strip()


def appearance_tests():
    # Only the synthetic fixtures can reuse a fingerprinted result. Always check the actual build.
    subprocess.run(["node", "scripts/check-visual-fixtures.mjs"], check=True)
    subprocess.run(["node", "scripts/check-cui-appearance.mjs"], check=True)
    return "Input-bound visual fixtures and both browser engines on the current Health CUI output passed."


def main():
    os.chdir(REPO_ROOT)
    OUTPUT.mkdir(parents=True, exist_ok=True)
    receipt_path = OUTPUT / "receipt.json"
    report_path = OUTPUT / "conformance-report.json"
    for output in (receipt_path, report_path):
        output.unlink(missing_ok=True)
    started = now()
    before = snapshot()
    fingerprint = hashlib.sha256(json.dumps(before, sort_keys=True).encode()).hexdigest()
    manifest = yaml.safe_load(read(".wiki-standard.yaml"))
    verify_release(manifest)
    gates = []

    def gate(key, summary, results, controls=()):
        print(summary, flush=True)
        outcome = []
        for requirement, proofs in results.items():
            result = {"requirement": "DKBWS-" + requirement, "status": "pass",
                      "evidence": [key], "proofs": proofs}
            if controls and requirement == "SEC-001":
                result["subcontrols"] = [{"id": c, "status": "pass", "evidence": [key]} for c in controls]
            outcome.append(result)
        gates.append({"id": key, "status": "pass", "exitCode": 0,
                      "evidence": [{"id": key, "kind": "verification", "description": summary,
                                    "location": "scripts/verify_wiki.py",
                                    "details": {"inputManifestSha256": fingerprint}}], "results": outcome})

    subprocess.run(["npm", "run", "build"], check=True)
    gate("production", production_tests(), {
        "DESIGN-001": ["design-source", "design-fixtures"],
        "DESIGN-002": ["header-source", "header-fixtures"],
        "RENDER-001": ["dependencies"], "PROV-001": ["turn-policy"],
        "VERIFY-001": ["toolchain"], "VERIFY-002": ["report-fixtures"],
        "RUNTIME-002": ["service-fixtures"], "UPDATE-001": ["lifecycle-fixtures"],
        "UPDATE-002": ["record-validation", "lifecycle-fixtures", "approval-fixtures",
                       "release-fixtures", "remote-write-fixtures"]})
    gate("portable", verify_bundle(), {
        "CORE-001": ["canonical-source"], "CORE-002": ["manifest"],
        "OKF-001": ["okf-validation", "source-identity", "lossless-fixtures"],
        "OKF-002": ["lossless-fixtures"], "OKF-003": ["bundle-mapping"]})
    gate("evidence", verify_evidence(), {
        "EVID-001": ["source-register"], "EVID-002": ["evidence-review"],
        "LINK-001": ["source-links"], "LINK-002": ["source-links"]})
    gate("policies", verify_policies(), {
        "SEC-001": [], "LLM-001": ["agent-contract"],
        "PROMPT-001": ["policy-source", "policy-fixtures"],
        "PROMPT-002": ["policy-source", "response-fixtures"]},
        ["secrets-and-authorization", "personal-and-confidential-data",
         "copyright-licensing-and-retention", "untrusted-and-generated-content"])
    status = run("node", "scripts/dev-service.mjs", "status")
    gate("managed-service", status.strip(), {"RUNTIME-002": ["live-service"]})
    gate("reader", verify_reader(manifest["capabilities"]["human_wiki_url"]), {
        "HUMAN-001": ["strict-build", "http", "browser-navigation"],
        "RENDER-001": ["browser-network"], "RUNTIME-001": ["canonical-http"],
        "LINK-002": ["renderer-fixtures", "built-citations", "browser-citations"]})
    gate("graph", graph_tests(), {"GRAPH-001": ["publication", "browser-2d", "browser-3d"]})
    gate("visual", appearance_tests(), {
        "DESIGN-001": ["browser-layout", "browser-defaults", "browser-saved-preferences", "browser-appearance"],
        "DESIGN-002": ["browser-chromium", "browser-webkit", "browser-header-interaction",
                       "browser-header-reflow", "browser-header-surface", "browser-header-tones"]})
    provenance = json.loads(run("node", "scripts/check-provenance.mjs", "--mode", "maintainer", "--json"))
    require(provenance["status"] == "pass", "Maintainer provenance failed")
    require(snapshot() == before, "Verification changed repository inputs")
    gate("canonical-integrity",
         f"Verified identical paths and SHA-256 hashes for {len(before)} repository inputs before and after verification.",
         {"VERIFY-001": ["canonical-mutation"]})
    schema = "https://denchco.github.io/knowledge-base-wiki-documentation/schema/"
    save(receipt_path, {
        "$schema": schema + "verification-receipt-v1.json", "receiptVersion": "1.0",
        "target": ".", "profile": manifest["profile"], "evaluationDate": started[:10],
        "startedAt": started, "completedAt": now(),
        "environment": {"runtime": "Python", "runtimeVersion": platform.python_version(),
                        "platform": sys.platform, "architecture": platform.machine(),
                        "tools": {"node": run("node", "-v").strip(), "zensical": version("zensical"),
                                  "graphifyy": version("graphifyy")}},
        "canonicalMutation": {"status": "pass", "changedPaths": [],
                              "method": "SHA-256 of tracked and nonignored files before and after"},
        "gates": gates, "provenance": provenance})
    # Keep the release reporter's diagnostic report even when a proof is incomplete.
    reporter = subprocess.run(["node", STANDARD / "scripts/full-profile-report.mjs",
                               "--target", ".", "--receipt", receipt_path],
                              text=True, stdout=subprocess.PIPE)
    report = json.loads(reporter.stdout)
    save(report_path, report)
    result = report["verification"]["result"]
    print(f"{report_path}: {result}")
    reporter.check_returncode()
    require(result["status"] == "pass", "Incomplete or failed conformance report")


if __name__ == "__main__":
    main()
