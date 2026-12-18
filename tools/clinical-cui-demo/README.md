# Clinical CUI examples

The wiki builds examples from [Gabe Rijpma’s Clinical CUI](https://github.com/giussepe198/common-user-interface/tree/e110b278cb7663bc6ffba12c279e2fa1049b84f2/nhs-cui-react), version 0.2.0. Use synthetic data only. These examples have no record access, prescribing function or decision support service.

## Build and verify

Use the root project’s pinned Node and npm versions. Install the root dependencies and the Playwright browsers first. Run these commands from the repository root.

```sh
npm ci --ignore-scripts --prefix tools/clinical-cui-demo
node tools/clinical-cui-demo/build.mjs
node tools/clinical-cui-demo/check-gallery.mjs
node tools/clinical-cui-demo/check-gallery.mjs --webkit --narrow
```

The root installation supplies esbuild and Playwright. The isolated lockfile pins React and React DOM 18.3.1. The default output is `docs/assets/clinical-cui/`. Both scripts accept an alternate local output directory as the first argument.

The build verifies the byte count and SHA-256 of the quick example inputs in `raw/metadata/clinical-cui-components.json`. It verifies the reviewed digest and all rows in `raw/manifests/clinical-cui-gallery.tsv` for the gallery. The build checks the module inputs for both bundles. It runs no upstream installers or build commands.

The browser check serves only the built example files on loopback. It loads all entries in a sandbox, checks rendering and messages, and exercises selected interactions. It reports browser errors, unexpected requests to other hosts and file choosers. Add `--sizes` to print content dimensions.

## Full gallery

`catalogue.json` records the public names and source modules at this revision. The build checks it against the named React exports from the 16 category indexes. It also checks the 254 captured preview definitions.

- 252 React exports have their own preview folder. The list search example shows the control inside two data tables.
- 12 more React exports share an example or lack a dedicated preview. Four drag controls use one interactive board, with instructions for each control. Eight have additional local examples in `helpers.tsx`.
- Two extra entries demonstrate the combined drag controls and the scripted speech engine. They bring the gallery to 266 entries for 264 public React exports.

The build extracts the reviewed React factories from the pinned preview files. It redirects each render to the local React root. It serves no original HTML, upstream global namespace or source tree. It adjusts focus handling to keep initial focus in the wiki and adapts selected commands, form submissions and file choice to the sandbox. Voice examples use scripted text. No control asks for microphone access. Some controls only display data. A command can show local feedback without performing the corresponding service action.

Use `gallery.html?component=PatientBanner&theme=light` with an exact name from the catalogue. Use `theme=dark` for the dark colour scheme. Reload the frame to reset the example.

## Quick examples

Use `index.html?example=patient`, `index.html?example=medicine` or `index.html?example=support` for the three smaller GB examples.

| Original component | Local controls | Embedded behaviour |
| --- | --- | --- |
| PatientBanner | Recorded or missing NHS number | The banner toggles details. A missing identifier displays “Not Known”. The reference date for age is 18 December 2026. |
| MedicationLine | Sentence or multiple lines | The same fictional compound uses the original formatter for both layouts. |
| DecisionSupportStatusIndicator | One stopped service or all running | The indicator derives its symbol and service list from three simulated statuses. Escape closes the list. |

## Embedding

Use an iframe with `sandbox="allow-scripts"`. Deny microphone, camera, geolocation and clipboard permissions. Give the frame an accessible title and label the data as synthetic.

Both bundles send `{type: "cui:resize", height}`. The gallery includes the component name and also sends `cui:ready`, `cui:error` or `cui:exit`. Ctrl+Escape requests a return to the wiki controls. Check the sending window against the active frame and bound the height before accepting it. The examples make no requests to external services.

## Scope and attribution

The gallery includes GB, Australian and New Zealand examples. Both builds exclude the separately licensed mixed-case medication lettering dataset. The gallery marks affected captions and uses `no-lettering.ts` for the empty lists. The quick examples use `gb-only.ts` to omit the regional medication terminology and demographic tables as well. GB gender labels come from a separate module.

The output includes `NOTICES.txt` with the project notice, Apache 2.0 licence, adaptation notes and MIT notices. The upstream identifier utility credits the CHI check logic in [nhs-number-js](https://github.com/ohtf/nhs-number-js/blob/24aa83488787c908dac25ff10b4f91af28ba5767/LICENSE). Its MIT notice was captured as `nhs-number-js.LICENSE` on 18 December 2026.
