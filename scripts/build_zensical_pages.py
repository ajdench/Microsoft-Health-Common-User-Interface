#!/usr/bin/env python3
"""Build the public Zensical site without replacing the loopback preview."""

import json
from pathlib import Path
import re
import subprocess
import sys
from tempfile import NamedTemporaryFile
import tomllib
from urllib.parse import urlsplit


ROOT = Path(__file__).resolve().parents[1]
SITE_DIR = "output/pages/mkdocs_wiki"


def pages_config(source: str, url: str) -> str:
    parsed = urlsplit(url)
    if (parsed.scheme not in ("http", "https") or not parsed.hostname or parsed.username
            or parsed.query or parsed.fragment or not parsed.path.endswith("/")):
        raise ValueError("Expected an absolute Pages URL with a trailing slash")

    expected = tomllib.loads(source)
    settings = {"site_dir": SITE_DIR, "site_url": url}
    expected["project"].update(settings)
    result = re.sub(
        r"^(site_dir|site_url)\s*=.*$",
        lambda m: f"{m[1]} = {json.dumps(settings[m[1]])}",
        source,
        flags=re.MULTILINE,
    )
    if tomllib.loads(result) != expected:
        raise ValueError("Could not isolate the Pages URL and output in the Zensical configuration")
    return result


def build(url: str) -> None:
    source = (ROOT / "zensical.appearance.toml").read_text(encoding="utf-8")
    # Keep the configuration beside zensical.toml so docs and overrides resolve
    # from the repository root. Only the Pages output is included in the upload.
    with NamedTemporaryFile("w", encoding="utf-8", dir=ROOT, suffix=".toml") as config:
        config.write(pages_config(source, url))
        config.flush()
        subprocess.run(
            [sys.executable, "-m", "zensical", "build", "--strict", "-f", config.name],
            cwd=ROOT,
            check=True,
        )
    index = (ROOT / SITE_DIR / "index.html").read_text(encoding="utf-8")
    if f'<link rel="canonical" href="{url}">' not in index:
        raise ValueError(f"Incorrect Pages canonical URL, expected {url}")


if __name__ == "__main__":
    build(sys.argv[1])
