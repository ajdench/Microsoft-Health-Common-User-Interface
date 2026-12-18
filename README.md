# Microsoft Health Common User Interface

[![Deploy Pages bundle to GitHub Pages](https://github.com/ajdench/Microsoft-Health-Common-User-Interface/actions/workflows/deploy-mkdocs-material.yml/badge.svg)](https://github.com/ajdench/Microsoft-Health-Common-User-Interface/actions/workflows/deploy-mkdocs-material.yml)
[![Preferred Wiki](https://img.shields.io/badge/wiki-Zensical-07569b)](https://ajdench.github.io/Microsoft-Health-Common-User-Interface/mkdocs_wiki/)
[![Alternate Wiki](https://img.shields.io/badge/wiki-Astro%20Starlight-DD6B20?logo=astro&logoColor=white)](https://ajdench.github.io/Microsoft-Health-Common-User-Interface/starlight_wiki/)
[![Demo App](https://img.shields.io/badge/demo-React%20%2B%20Vite-646CFF?logo=vite&logoColor=white)](https://ajdench.github.io/Microsoft-Health-Common-User-Interface/demo/)
[![React 19](https://img.shields.io/badge/app-React%2019-149ECA?logo=react&logoColor=white)](https://ajdench.github.io/Microsoft-Health-Common-User-Interface/demo/)
[![Vite 7](https://img.shields.io/badge/build-Vite%207-646CFF?logo=vite&logoColor=white)](https://ajdench.github.io/Microsoft-Health-Common-User-Interface/demo/)
[![shadcn/ui](https://img.shields.io/badge/ui-shadcn%2Fui-111111?logo=shadcnui&logoColor=white)](https://ajdench.github.io/Microsoft-Health-Common-User-Interface/demo/)
[![Radix UI](https://img.shields.io/badge/ui-Radix-161618?logo=radixui&logoColor=white)](https://ajdench.github.io/Microsoft-Health-Common-User-Interface/demo/)
[![Tailwind CSS 4](https://img.shields.io/badge/css-Tailwind%204-06B6D4?logo=tailwindcss&logoColor=white)](https://ajdench.github.io/Microsoft-Health-Common-User-Interface/demo/)
[![PWA](https://img.shields.io/badge/app-PWA-5A0FC8?logo=pwa&logoColor=white)](https://ajdench.github.io/Microsoft-Health-Common-User-Interface/demo/)

Durable research and implementation repo for the Microsoft Health Common User Interface (MSH CUI / Health CUI) programme.

This repo has three distinct surfaces:

- a canonical LLM Wiki corpus in markdown, manifests, metadata, and derived inventories
- a primary reader built with Zensical, including the interactive knowledge graph
- an alternate Astro/Starlight wiki UI and a clinician-facing demo app in `prototypes/`

## Quick links

| Surface | Status | Link |
| --- | --- | --- |
| GitHub Pages landing | published root | [Landing page](https://ajdench.github.io/Microsoft-Health-Common-User-Interface/) |
| Preferred wiki | published at `/mkdocs_wiki/` | [Primary reader](https://ajdench.github.io/Microsoft-Health-Common-User-Interface/mkdocs_wiki/) |
| Alternate wiki UI | published at `/starlight_wiki/` | [Astro/Starlight app](https://ajdench.github.io/Microsoft-Health-Common-User-Interface/starlight_wiki/) |
| Demo app | published at `/demo/` | [EHR shadcn prototype](https://ajdench.github.io/Microsoft-Health-Common-User-Interface/demo/) |
| Canonical index | source in repo | [index.md](index.md) |
| Working rules | source in repo | [AGENTS.md](AGENTS.md) |
| Work log | source in repo | [log.md](log.md) |

## Read and maintain the evidence

Start with the [recovered guidance](derived/inventories/cui-repository-comparison.md) and [all 264 React components](wiki/controls/clinical-cui-gallery.md). Follow the [evidence matrix](wiki/evidence-matrix.md) to the [source register](wiki/sources.md). Use the [validation queue](wiki/validation-queue.md) to identify limits.

This repository uses the [DenchCo Standard Production profile](https://github.com/denchco/knowledge-base-wiki-standard/tree/11fd468cd82fdf69942c82bdee0f9bcdea552483) at `v0.1.0-rc.21`. The [portable bundle](wiki/index.md) is the existing wiki. Keep it beside the evidence directories for full access. The [agent guide](wiki/llm-wiki.md), [writing policy](AUTHORING.md), [source policy](SOURCE_POLICY.md) and [security policy](SECURITY.md) govern updates. The [migration record](config/migration.md) records release evidence and the transition to Zensical.

## Repo shape

- `raw/` — immutable source artefacts, manifests, and metadata
- `derived/` — extracted text, normalized markdown, and inventories
- `wiki/` — maintained knowledge pages
- `msh-cui-wiki/` — alternate Astro/Starlight presentation layer
- `zensical/` and `zensical.toml` — presentation sources, navigation and local theme settings
- `prototypes/ehr-shadcn-pwa/` — current React/Vite clinical demo app
- `scripts/` — sync, extraction, and inventory tooling

## Local Zensical wiki

Open [Health CUI](http://127.0.0.1:8247/) for the reader, [the graph](http://127.0.0.1:8247/graph/) to explore relationships or [the agent guide](http://127.0.0.1:8247/wiki/llm-wiki/) for maintenance. The registered macOS user service serves the last successful static build. Run `npm run build` after editing Markdown.

### Setup

Use Node 24.22.3, npm 11.21.3, uv 0.13.8, CPython 3.12.16, Git 2.41 or later and Jujutsu 0.45.1. On this workstation, run `export PATH="$PWD/.local/bin:$PATH"` at the repository root to select the project tools. Use Poppler `pdftotext` 26.03.0 to check the historical text derivatives.

```sh
npm ci
npm ci --ignore-scripts --prefix tools/clinical-cui-demo
uv sync --frozen
npm run browser:install
npm run build
npm run service:start
npm run service:status
```

The service ID is `health-cui-wiki`. Its identity marker and registry must agree. Use `npm run service:preview` to open the verified local address. To remove this project's managed service use `npm run service:uninstall`. A foreground `npm run dev` serves the built site on the same port when no managed service owns it.

### Illustrated examples

The [NHS CUI restoration](wiki/source-notes/nhs-cui-restoration.md) preserves guide figures. [Clinical CUI](wiki/source-notes/clinical-cui.md) adds React code and worked screens. [Browse the component index](derived/inventories/clinical-cui-gallery.md) or [compare three controls in detail](wiki/mappings/clinical-cui-react.md) using fictional inputs. The example build uses the isolated lock under `tools/clinical-cui-demo/`. Both readers use the same local bundle. Run the root installation steps before building either reader. Use these commands to check the offline gallery inputs, rebuild the index after a reviewed mapping change and exercise the gallery. The final command uses the installed Playwright WebKit browser.

```sh
uv run --frozen python scripts/capture_clinical_gallery.py --check
uv run --frozen python scripts/acquire_cui_component_images.py --check
uv run --frozen python scripts/acquire_cui_gallery_images.py --check
uv run --frozen python tools/cui-guidance/build.py --check
node scripts/build_cui_catalogue.mjs --write
npm run build
node tools/clinical-cui-demo/check-gallery.mjs site/assets/clinical-cui --webkit --narrow
```

To reproduce the capture from the recorded revisions, use `scripts/capture_clinical_gallery.py --from-checkout /path/to/common-user-interface` and `scripts/acquire_cui_gallery_images.py --acquire /path/to/nhs-cui /path/to/common-user-interface` with the frozen Python environment. Keep the referenced Git objects available. The build derives page anchors from the paginated text in each reader’s copy. Keep the canonical extracts unchanged.

### Verification

For the independent release checker, prepare the exact tag once in a new workspace.

```sh
export STANDARD_ROOT="$PWD/.local/standard-rc21"
git clone --branch v0.1.0-rc.21 --depth 1 https://github.com/denchco/knowledge-base-wiki-standard.git "$STANDARD_ROOT"
test "$(git -C "$STANDARD_ROOT" rev-parse HEAD)" = 11fd468cd82fdf69942c82bdee0f9bcdea552483 &&
  npm --prefix "$STANDARD_ROOT" ci
```

Run `npm run verify` with the registered preview active. This rebuilds from the frozen locks, audits dependencies, checks source and evidence integrity, tests both browsers and verifies the managed service. It writes the receipt and full profile report to `output/verification/`. Only synthetic visual fixtures with matching input and report checksums can be reused. To rerun those from scratch use `node scripts/check-visual-fixtures.mjs --fresh`.

`npm run jj:phase -- -m "Describe the change"` verifies and checkpoints a development turn. `npm run standard:stack -- check "$PWD"` compares the declared release without installing a new one.

## Publishing model

Zensical keeps the public `/mkdocs_wiki/` path so existing bookmarks still work. The Pages workflow builds an isolated bundle under `output/pages/` with the primary wiki, `/starlight_wiki/` and `/demo/`. Local builds leave remote publishing settings untouched.

### Alternate wiki

```sh
cd msh-cui-wiki
npm ci
npm run dev
```

### Demo app

```sh
cd prototypes/ehr-shadcn-pwa
npm install
npm run dev -- --host 127.0.0.1 --port 5175
```

## Notes

- The canonical source of truth remains the root corpus: `index.md`, `log.md`, `wiki/`, `derived/`, `raw/metadata/`, and `raw/manifests/`.
- `msh-cui-wiki/` is a presentation layer over the canonical corpus; do not treat `src/content/docs/` as source of truth.
- GitHub Pages deployment is wired through `.github/workflows/deploy-mkdocs-material.yml` and builds a single artifact containing the landing page plus all three published subpaths.
