# Health CUI adoption record

## Zensical and Standard Production

On 17 December 2026 the project moved from the Human and Agent profile at `c394f3ed0bc37cff5e09b122a72bcc2c085c6843` to Standard Production on the same qualified release. The earlier Material record below is historical. This migration preserves the source tree, access dates, existing routes, base URL and citations. No governing question has been declared.

| Component | Production contract |
| --- | --- |
| Renderer | Zensical 0.1.3 and Zensical UI 0.0.43. Check the upstream JavaScript checksum on every build. Keep the blue theme and Wide default. |
| Knowledge | `wiki/` remains the OKF bundle. Graphify 0.9.118 reads the bounded, typed Markdown and navigation. Both graph views use one versioned dataset. Mermaid and graph libraries are local. |
| Service | The macOS LaunchAgent for `health-cui-wiki` serves `site/` on loopback port 8247. A full local build stages the new output in `site-local/`. |
| Tooling | Node 24.22.3, npm 11.21.3, uv 0.13.8, Python 3.12.16 and Jujutsu 0.45.1. The two release locks change only consumer identity and root npm licensing metadata. |
| Evidence | Run `npm run verify`. The receipt records the input fingerprint, proof gates and maintainer provenance. The release reporter validates it against the selected profile. Live registration is a local check. |
| Delivery | Retain the Pages route and alternate Starlight and demo projects. The primary audits exclude the two independent apps. The earlier Starlight findings remain open. |
| Recovery | Use reviewed reversals of the production checkpoints to restore the prior adapters and locks. Preserve intervening knowledge and history. Stop the project service before restoring the former foreground preview. |

The adapted scripts, theme files, tooling schemas and tests use the released Standard under the MIT notice at `tools/denchco-standard.LICENSE`. The design validator carries its own upstream licence and provenance under `tools/design-md/`. None of these grants rights over the historical guidance.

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

## Adoption on 17 December 2026

The full Human and Agent receipt passed on the candidate. The release check returned `same` for the pinned tag and commit. The repository retains the existing renderers and adopts the selected profile. No waiver was used. Fourteen applicable requirements passed. The other two concern an absent governing question. The last two generated files under `output/verification/` contain the local receipt and the Standard’s complete report. Run the verifier after any change to obtain current evidence.

Verification used CPython 3.12.16, Material 9.8.2, MkDocs 1.6.1, Node 24.22.3, npm 11.21.3, Playwright 1.65.0 and Poppler 26.03.0 on macOS arm64. The reference material was checked for edition, source identity, reproducibility and stated limits. The checks cannot establish clinical suitability.

The independent Starlight build retains 13 npm audit findings after the compatible lock refresh, including one critical finding. The build also warns about legacy font fallbacks. WOFF and WOFF2 are bundled. A separate major upgrade needs compatibility and visual review. This alternate renderer is outside the registered Material preview. No public deployment or managed preview is part of this adoption.
