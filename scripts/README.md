# Wiki maintenance

Use the [repository guide](../README.md) to select the reference tools. Run `npm run build` to project the existing sources into `docs/`, build local dependencies, publish the graph and generate Zensical and Markdown output. The generated folders can be rebuilt from the tracked corpus and pinned tools.

- `sync_zensical.py` resolves repository paths, mirrors JSON records and copies the site assets.
- `graphify-update.py` processes the typed bundle and navigation. `publish-graphify-assets.mjs` prepares both graph views.
- `publish-local.mjs` verifies the native renderer, adds Markdown alternates and refreshes the local site.
- `verify_wiki.py` runs the Standard Production proof gates. `npm run jj:phase -- -m "Summary"` includes these checks.
- `build_github_pages_bundle.sh` prepares an isolated Pages bundle. It does not deploy.

## NHS guidance comparison

Run `python3 scripts/build_cui_comparison.py` at the repository root with Poppler's `pdftotext` (26.03.0 for the recorded extraction). Use `--check` to recompute in memory and reject drift.

The script checks the three capture records and reconciles the restoration and Clinical CUI hashes against the pre-existing NHS folder and ZIP. It emits the comparison inventory and one text and Markdown file per added PDF. Page numbers count physical pages. The script does not fetch the upstream trees, extract images, or write to `raw/`. The manifest preserves observed hashes for documents outside the local selection.
