# Scripts

Optional helper scripts can go here, for example:
- `fetch_toolkit.sh`
- `download_guidance.py`
- `extract_pdf_text.py`
- `build_manifest.py`

Keep scripts idempotent where possible.

## NHS guidance comparison

Run `python3 scripts/build_cui_comparison.py` at the repository root with Poppler's `pdftotext` (26.03.0 for the recorded extraction). Use `--check` to recompute in memory and reject drift.

The script checks the three capture records and reconciles the restoration and Clinical CUI hashes against the pre-existing NHS folder and ZIP. It emits the comparison inventory and one text and Markdown file per added PDF. Page numbers count physical pages. The script does not fetch the upstream trees, extract images, or write to `raw/`. The manifest preserves observed hashes for documents outside the local selection.
