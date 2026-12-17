# AGENTS.md

## Project purpose
This repository is a local LLM Wiki for the Microsoft Health Common User Interface (Health CUI) programme.

It stores:

- immutable raw source material
- extracted and normalized derivatives
- a maintained markdown wiki
- provenance, inventories, and mappings into modern web UI practice

The repo follows the LLM Wiki pattern:

- `raw/` = source-of-truth artefacts, immutable except for adding new source material
- `derived/` = machine-produced extractions, normalizations, and inventories
- `wiki/` = maintained markdown knowledge base
- `index.md` = navigational entrypoint
- `log.md` = append-only chronology of work done

## Repository support directories

- `skills/` = local agent/tooling reference bundles and helper materials

Items under `skills/` are not part of the canonical Health CUI corpus. Do not treat them as raw source material, derived artefacts, or wiki content unless they are explicitly copied into those canonical areas under the normal provenance and logging rules.

## Repository rules

### 1) Raw sources are immutable
Do not edit files under `raw/` after acquisition.
Allowed actions:
- add new source files
- add manifests and metadata
- fix obviously broken filenames only when unavoidable, and log it

### 2) Preserve provenance
Every acquired source must have:
- original URL if known
- access date if known
- local file path
- source category
- brief trust/caveat note

Store structured metadata in `raw/metadata/`.
Create human-readable source notes in `wiki/source-notes/`.

### 3) Derived artefacts must link back to raw
Every file in `derived/` should retain traceability to its raw source.
Use stable filenames where possible.

### 4) Wiki content must distinguish fact from interpretation
In `wiki/`, clearly separate:
- directly retrieved source material
- synthesis / inference
- modern reinterpretation
- uncertainty / missing material

### 5) Do not invent missing documents
If a referenced artefact cannot be retrieved, record it as missing.
Do not fabricate content.

### 6) Prefer durable local capture over remote dependence
Remote URLs may be used for discovery and provenance, but important artefacts should be localized into `raw/` whenever possible.

### 7) Structure before polish
Prioritize:
1. acquisition
2. manifests
3. source notes
4. inventories
5. first-pass synthesis
6. refinement

## Expected workflow

### Acquisition phase
- discover toolkit source and design-guidance artefacts
- download or snapshot them into `raw/sources/...`
- record provenance in `raw/metadata/` and manifests in `raw/manifests/`

### Processing phase
- extract text from PDFs/docs into `derived/extracted-text/`
- create cleaned markdown in `derived/normalized-markdown/`
- generate inventories in `derived/inventories/`

### Wiki phase
Build structured pages in:
- `wiki/overview/`
- `wiki/concepts/`
- `wiki/guidance-domains/`
- `wiki/controls/`
- `wiki/source-notes/`
- `wiki/mappings/`

## Minimum page set for first pass
Create at least:
- `wiki/overview/health-cui-overview.md`
- `wiki/overview/history-and-context.md`
- `wiki/concepts/design-guidance.md`
- `wiki/concepts/toolkit-controls.md`
- `wiki/concepts/patient-safety.md`
- `wiki/guidance-domains/patient-identification.md`
- `wiki/guidance-domains/medication.md`
- `wiki/guidance-domains/alerts-and-decision-support.md`
- `wiki/controls/toolkit-control-inventory.md`
- `wiki/mappings/health-cui-to-modern-web-ui.md`

## Logging
Append every substantial action to `log.md` with:
- date/time if available
- action performed
- inputs used
- outputs created
- unresolved issues

Create a `jj` commit after each meaningful research stage, wiki-writing stage, and UI-development stage so the working history is checkpointed incrementally.

## Quality bar
Good outputs are:
- source-aware
- reproducible
- conservative
- easy to navigate
- useful for later AI-assisted coding and design-system work

## Health CUI knowledge base

Read `.wiki-standard.yaml`, `wiki/index.md`, `wiki/llm-wiki.md`, `wiki/overview/research-scope-status.md` and `wiki/validation-queue.md`. Follow `SOURCE_POLICY.md` and `SECURITY.md`. Shared instructions apply to both agents through `CLAUDE.md`. Ask only one material clarification at a time. Use `Question 1 of N`, updating both the number and the estimate as evidence changes.

Read `AUTHORING.md` before composing new English prose. Apply the ASD-STE100-inspired 80% house style as a preference. Preserve names, quotations, qualifications and uncertainty. Keep `wiki/` as the single OKF bundle with typed Markdown pages. Preserve unknown fields, source precision, reader settings and local paths. Never edit generated mirrors as original material.

Use the registered source ID in a Markdown link to its exact lowercase anchor in `wiki/sources.md`. One link per identity renders as a numeric superscript with an accessible full ID. Update `wiki/evidence-matrix.md` and the validation queue when the support or limits change. Check inbound links beyond the root index.

Keep the pinned immutable release until an update is authorised. Verify its publication, native immutability, exact tag and trusted successful Verify push on main. Never substitute a branch head. Preserve local controls and review all component changes and lockfiles before applying a migration.

### Development response navigation

Use live absolute HTTP(S) URLs under `capabilities.human_wiki_url` for Human and LLM Wiki navigation. Check the served build and HTTP 200 for each displayed route in the current turn. File paths, editor links and repository-relative links cannot substitute for Wiki navigation. Report unavailable routes. Check captured Markdown, HTML and plain links with the pinned Standard’s `response:links:check` command and the configured base URL. Use `npm run service:status` to verify the exact registration, job and identity marker. Pass `--managed-live` when checking response URLs. Never use a different listener as the registered preview.

### Completion

Read `DESIGN.md` for renderer changes. Inspect `graphify-out/graph.json` and `GRAPH_REPORT.md` when available to find related evidence. Add new reader pages to `zensical.toml` and maintain contextual links. Rebuild with `npm run build`. Keep the service address, appearance preferences, source identities and narrative qualifications intact.

For proposals, use `zensical/llm-wiki/standard-proposals.md`. Keep proposal records in `standard-proposals/` separate from subject evidence. Never publish or adopt a change on the strength of a proposal alone.

Use `npm run jj:phase -- -m "Describe the change"` before the final response on every file-changing turn. This runs `npm run verify`, checks maintainer provenance, inspects Git and Jujutsu state and records the result. Log and checkpoint every file-changing turn, including any failed or unrun required check in the commit and response. Avoid empty commits.

At the end of every development cycle assess the continuing subject, evidence and content maturity. Prioritise subject content and evidence after addressing any failed or unrun required check. Review the validation queue, status and handoff evidence. Recommend no more than three bounded items, using the fields `Proposed update:`, `Why it matters:` and `Done when:`. These are suggestions, not continuation authority. Exclude completed tasks and parked work without a fresh trigger. Keep `blocked_by`, `reopen_when` and `last_checked` for parked rows. When none qualifies, use “No further grounded content update is available.”
