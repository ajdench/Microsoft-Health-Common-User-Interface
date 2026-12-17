---
type: Workflow guide
title: Propose a change to the Standard
description: Document a reusable improvement to the DenchCo Standard without sharing the Health CUI corpus.
---

# Propose a change to the Standard

Use this process when a Health CUI improvement could help other knowledge bases. Keep clinical interpretations and their evidence in the [Health CUI wiki](../wiki/index.md). A proposed change to the Standard has its own tracked record in `standard-proposals/`.

## Verify the local change

1. Implement and test the change here. Finish the local work with `npm run jj:phase -- -m "Describe the implemented change"`.
2. Record the full Git commit, optional Jujutsu change ID and pinned Standard revision. Keep reproducible evidence for the local change.
3. Run `npm run standard:proposal -- new <slug>` and complete the JSON record. State the reusable behaviour and intended outcome in the title and description.
4. Run `npm run standard:proposal -- check --all` for offline validation. The validator checks prerequisites and ordering even when an author edited a record directly.

Include settings, measurements, a fallback and the limits of the result. For an appearance change, identify the configurable token. Test both the Health CUI palette and a contrasting palette in light and dark modes. Use the same evidence when a maintainer invites a pull request.

## Review the public text

Run `npm run standard:proposal -- prepare <id>`, then `npm run standard:proposal -- show <id>`. The preview under `output/standard-proposals/` can be regenerated. Exclude secrets, private paths, personal or confidential data, restricted evidence, vulnerability details and material without sharing rights. Do not upload project files or attachments.

Obtain explicit approval for the exact repository, title, labels, body, stable marker and governed issue form. Record the approval with `npm run standard:proposal -- record <id> --approve <sha256> --by <authority>`. A change to the approved content or form requires fresh review.

Use `npm run standard:proposal -- open <id>` only when requested. This command reads the public form, labels and issue markers. The user performs the final submission. Stop if any result is missing, ambiguous, duplicated or changed. Keep the local record and resolve the discrepancy without submitting automatically.

## Record each decision

Use `npm run standard:proposal -- --help` for the exact recording commands. Checkpoint each transition separately in Jujutsu. Only link an issue after checking the marker and payload. An issue may close while the Standard decision is still pending. Record an explicit classification, decision and supporting evidence.

Release inclusion requires the published registry bytes at the exact recorded revision. The registry revision must strictly descend from the release commit. Verify the public immutable release, its non-draft state, exact tag and full commit. Never select `pre-registry-local-history` for consumer work.

Adoption here requires separate authority, a verified migration and an updated project pin. An upstream decision or release leaves this project's pin, deviations and conformance claims unchanged. Workflow v1 treats issue linkage, decision, release inclusion and adoption as terminal transitions.
