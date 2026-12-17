# Health CUI adoption record

## Baseline and release

The prior revision is `dac4df1ae273673e3916075976c2fe08f165f9cd`. It contained a colocated Git and Jujutsu repository, Markdown, MkDocs Material, Astro/Starlight and a Pages bundle. It had no DenchCo declaration. The initial stack check reported `STACK-INSTALLED`. The release resolver selected [v0.1.0-rc.21](https://github.com/denchco/knowledge-base-wiki-standard/releases/tag/v0.1.0-rc.21) at `11fd468cd82fdf69942c82bdee0f9bcdea552483` on 17 December 2026. See `standard-release.json` for the immutable release, tag resolution and successful main-branch verification. This evidence dates the release. It cannot establish the current state of this consumer.

## Component review

| Component | Disposition and checks |
| --- | --- |
| Canonical Markdown | Keep the project boundary and all earlier wiki paths. Map `wiki/` as the OKF bundle. Add frontmatter once. Verify lossless export and all repository-relative targets. The bundle-only counter treats links to sibling archive and derivative paths as outside its root. |
| Provenance | Preserve earlier raw bytes, local URLs, metadata, log and original page bodies except reviewed corrections. Record additions separately. Verify hashes and rebuild the comparison offline. |
| Governance | Apply Human and Agent with evidence and portable requirements. Use the release CLI, schema, response fixtures and profile reporter from a separately prepared checkout. Keep the release’s OKF source lock. No governing question was present. Both conditional requirements record this fact. |
| Renderer | Retain Material, blue and cyan, search, light and dark palettes and Starlight as the alternate. Generate accessible numeric source links in both adapters. Pin the tested Material dependencies separately from the Standard verifier. Check strict build, responsive browser journeys and alternative build. |
| Runtime and delivery | Use the existing foreground local model on loopback with port 8247. Keep Pages and the demos independent. No persistent service, upstream workflow, template corpus, production Zensical or graph stack is selected. The project already has two working renderers. |
| Review and recovery | Compare before and proposed file hashes and modes outside the corpus. Review the staged Jujutsu diffs. Use a reviewed reverse change against the affected checkpoints to restore earlier behaviour while retaining acquired raw sources, intervening work and append-only history. Recreate the former Material environment from the baseline requirements and run its sync and build. |

## Verification boundary

Use the repository verification command in `README.md`. The target is the Human and Agent profile. The local command rebuilds declared outputs, checks canonical inputs, then uses the release reporter. Keep mode, evidence dates and unverified items visible. No automatic pre-send integration can inspect a chat draft that was never captured. No check here verifies current clinical suitability or authorises redistribution.
