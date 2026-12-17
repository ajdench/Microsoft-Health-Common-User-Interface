"""Order the existing Material mirror by reader task and label evidence tables."""

from html import escape
from pathlib import Path
import re


def on_config(config):
    docs = Path(config.docs_dir)

    def pages(directory):
        return sorted(p.relative_to(docs).as_posix() for p in (docs / directory).glob("*.md"))

    config.nav = [
        {"Start here": "index.md"},
        {"Read the evidence": [
            "wiki/index.md", "wiki/evidence-matrix.md", "wiki/sources.md",
            "wiki/validation-queue.md", "wiki/llm-wiki.md",
        ]},
        {"Health CUI": [
            {"Overview": pages("wiki/overview")},
            *pages("wiki/chronology"),
            {"Concepts": pages("wiki/concepts")},
            {"Guidance domains": pages("wiki/guidance-domains")},
            {"Controls": pages("wiki/controls")},
            {"Rules and workflows": pages("wiki/entities")},
        ]},
        {"Modern applications": [
            {"Mappings": pages("wiki/mappings")},
            {"Modern equivalents": pages("wiki/modern-equivalents")},
            {"Companion web app": pages("wiki/companion-web-app-stack")},
        ]},
        {"Source material": [
            {"Source notes": pages("wiki/source-notes")},
            {"Inventories": pages("derived/inventories")},
            {"NHS editions": pages("derived/normalized-markdown/nhs-cui-restored")},
            {"Toolkit guidance": pages("derived/normalized-markdown/design-guidance")},
            {"Archive support": pages("derived/normalized-markdown/archive-support")},
            {"Reference context": pages("derived/normalized-markdown/reference-context")},
            {"Metadata": pages("raw/metadata")},
            {"Manifests": pages("raw/manifests")},
        ]},
        {"Maintenance": [
            {"Repository guide": "readme.md"}, "agents.md", "AUTHORING.md", "SOURCE_POLICY.md",
            "SECURITY.md", "config/migration.md", "log.md",
        ]},
    ]
    return config


def label_table(match):
    # Only plain Markdown tables in the three controlled evidence pages use this layout.
    table = match.group()
    headers = re.findall(r"<th>(.*?)</th>", table)
    labels = [escape(re.sub("<[^>]*>", "", h).strip()) for h in headers]

    def label_row(row):
        if row.group().count("<td>") != len(labels):
            raise ValueError("Evidence row does not match its header")
        cells = iter(labels)
        return re.sub("<td>", lambda _: f'<td role="cell" data-label="{next(cells)}">', row.group())

    table = re.sub(r"<tr>\s*<td>.*?</tr>", label_row, table, flags=re.S)
    return (table.replace("<table>", '<table role="table" class="cui-records">')
            .replace("<tr>", '<tr role="row">').replace("<th>", '<th scope="col" role="columnheader">'))


def on_page_content(html, page, **kwargs):
    if page.file.src_uri in {"wiki/sources.md", "wiki/evidence-matrix.md", "wiki/validation-queue.md"}:
        return re.sub(r"<table>.*?</table>", label_table, html, flags=re.S)
    return html
