# Health CUI proposal records

Keep one JSON record per proposed improvement to the DenchCo Standard in this directory. The [proposal guide](../zensical/llm-wiki/standard-proposals.md) explains local verification, approval, submission and adoption.

Validate records with `npm run standard:proposal -- check --all`. The record schema is `schema/standard-proposal-record-v1.json`. The local form contract in `standard-change-form-v1.yml` binds each approved digest to a specific form revision. Do not hand-edit it to force a mismatch to pass.

The Standard owns the decision registry. This project has no local `registry.json`. Its generated previews in `output/standard-proposals/` are disposable and must stay outside version control.
