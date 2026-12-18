# Clinical CUI examples

The wiki runs three source components from [Gabe Rijpma’s Clinical CUI](https://github.com/giussepe198/common-user-interface/tree/e110b278cb7663bc6ffba12c279e2fa1049b84f2/nhs-cui-react). The package manifest declares version 0.2.0. These are isolated GB examples with synthetic data. They have no record access, prescribing function or decision support service.

## Build

Use the root project’s pinned Node and npm versions. Install the root dependencies first. Run these commands from the repository root.

```sh
npm ci --ignore-scripts --prefix tools/clinical-cui-demo
node tools/clinical-cui-demo/build.mjs
```

The root installation supplies esbuild. The isolated lockfile pins React and React DOM 18.3.1 to the versions in the source project. By default the build writes static files to `docs/assets/clinical-cui/`. Pass a different output directory as the first argument for an isolated check.

The build verifies the byte count and SHA-256 of every captured file in `raw/metadata/clinical-cui-components.json`. It checks the selected module set before writing the bundle. It does not invoke the source project’s scripts.

## Embedding

Use `index.html?example=patient`, `index.html?example=medicine` or `index.html?example=support` in an iframe with `sandbox="allow-scripts"`. Give the frame an accessible title and label the data as synthetic. The frame sends its height as `{type: "cui:resize", height}`. Check the sending window against the iframe and bound the height before accepting it. The frame makes no requests to external services.

| Original component | Local controls | Embedded behaviour |
| --- | --- | --- |
| PatientBanner | Recorded or missing NHS number | The original banner toggles details. A missing identifier displays “Not Known”. The reference date for age is 18 December 2026. |
| MedicationLine | Sentence or multiple lines | The same fictional compound uses the original formatter for both layouts. |
| DecisionSupportStatusIndicator | One stopped service or all running | The indicator derives its symbol and service list from three simulated statuses. Escape closes the list. |

## Scope and attribution

The source files remain unchanged. The host supplies examples, switches and layout rules. It places the expanded service list in the frame’s normal flow and keeps definition tips inside the frame.

Three static imports refer to optional regional datasets. The build redirects `mixedCaseLettering.ts`, `medicineTerms.ts` and `demographics.ts` to `gb-only.ts`. The original GB medication lists are empty. GB gender labels come from a separate module. The mixed-case dataset was excluded at acquisition. The other two modules are in the capture but excluded from the bundle. This build supports only these GB examples.

The output includes `NOTICES.txt` with the project notice, Apache 2.0 licence, adaptation notes and MIT notices. The upstream identifier utility credits the CHI check logic in [nhs-number-js](https://github.com/ohtf/nhs-number-js/blob/24aa83488787c908dac25ff10b4f91af28ba5767/LICENSE). Its MIT notice was captured as `nhs-number-js.LICENSE` on 18 December 2026.
