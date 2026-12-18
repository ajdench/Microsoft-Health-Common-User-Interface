---
type: Source note
title: "Clinical CUI for React"
---

# Clinical CUI for React

[giussepe198/common-user-interface](https://github.com/giussepe198/common-user-interface) implements the [Microsoft and NHS design guidance](../overview/health-cui-overview.md) in React and TypeScript. Its documentation incorporates 45 illustrated pages from the [NHS CUI restoration](nhs-cui-restoration.md). The code is a later, independent implementation. [SRC-004](../sources.md#src-004), [SRC-003](../sources.md#src-003)

## Working controls

[Explore all 264 public React components](../controls/clinical-cui-gallery.md) with a guide, an NHS figure or a note about missing evidence. The [text index](../../derived/inventories/clinical-cui-gallery.md) links each name to the implementation at the reviewed revision.

Try the [patient banner](../mappings/clinical-cui-react.md#patient-banner), [medication line](../mappings/clinical-cui-react.md#medication-line) and [decision support indicator](../mappings/clinical-cui-react.md#decision-support-availability) alongside the corresponding guide figures. The examples use fictional inputs and the British configuration.

<div class="cui-live" data-example="patient"></div>

## Worked screens

These are the project’s own screenshots of seven desktop and three mobile examples. Select an image to see the detail. The authors use [fictional records and test identifiers](https://github.com/giussepe198/common-user-interface/blob/e110b278cb7663bc6ffba12c279e2fa1049b84f2/nhs-cui-react/examples/data/patients.ts#L1-L5). The screens illustrate possible layouts. They provide no evidence of clinical deployment.

<div class="cui-screens" markdown="1">

![A banner above medications, risks and observation trends.](../../raw/sources/references/clinical-cui/nhs-cui-react/docs/screens/desktop-patient-record-gb.png)
**Patient record**

![A time grid for administrations and a separate infusion history.](../../raw/sources/references/clinical-cui/nhs-cui-react/docs/screens/desktop-drug-round-gb.png)
**Drug round**

![Medication search, a prescription preview and the medication list.](../../raw/sources/references/clinical-cui/nhs-cui-react/docs/screens/desktop-prescribing-gb.png)
**Prescribing**

![A colour-coded observations table beside trend charts.](../../raw/sources/references/clinical-cui/nhs-cui-react/docs/screens/desktop-observations-gb.png)
**Observations**

![A table of patients above individual handover notes.](../../raw/sources/references/clinical-cui/nhs-cui-react/docs/screens/desktop-ward-list-gb.png)
**Ward list and handover**

![A structured assessment with body diagrams and a plan.](../../raw/sources/references/clinical-cui/nhs-cui-react/docs/screens/desktop-clinical-note-gb.png)
**Clinical note**

![A form for names, dates, contact information and identifiers.](../../raw/sources/references/clinical-cui/nhs-cui-react/docs/screens/desktop-registration-gb.png)
**Registration**

![Four phone views of a summary, medicines, observations and patient details.](../../raw/sources/references/clinical-cui/nhs-cui-react/docs/screens/mobile-patient-review-gb.png)
**Mobile patient review**

![Phone views for a worklist, a medicine check, administration and identity confirmation.](../../raw/sources/references/clinical-cui/nhs-cui-react/docs/screens/mobile-nurse-round-gb.png)
**Mobile medication round**

![Phone views show observations before and after review of dictated values.](../../raw/sources/references/clinical-cui/nhs-cui-react/docs/screens/mobile-voice-capture-gb.png)
**Mobile voice capture**

</div>

Screens © 2026 Gabe Rijpma, Apache 2.0. The [screenshot records](../../raw/metadata/clinical-cui-screens.json) and [selection manifest](../../raw/manifests/clinical-cui-screens.json) identify the British light-theme captures. [Other regions and dark themes](https://github.com/giussepe198/common-user-interface/tree/e110b278cb7663bc6ffba12c279e2fa1049b84f2/nhs-cui-react/docs/screens) are available upstream.

## Source and licences

Gabe Rijpma’s [Common User Interface](https://github.com/giussepe198/common-user-interface/tree/e110b278cb7663bc6ffba12c279e2fa1049b84f2) is an independent implementation. The package manifest identifies `@clinical-cui/react` version `0.2.0`. The [capture record](../../raw/metadata/clinical-cui.json) identifies the project files read on 17 December 2026 and their hashes under `raw/sources/references/clinical-cui/`.

The [gallery capture](../../raw/metadata/clinical-cui-gallery.json) records 1,187 unmodified files from 18 December 2026, including the earlier selection at this revision. Each row in the recorded TSV identifies a path, size, SHA-256 and Git blob. The build checks the public exports and 254 preview definitions across 16 areas. It adapts the examples for an isolated frame with React 18.3.1. Examples include British, Australian and New Zealand contexts. The separately licensed medication lettering lists are excluded.

Browse the [full library source tree](https://github.com/giussepe198/common-user-interface/tree/e110b278cb7663bc6ffba12c279e2fa1049b84f2/nhs-cui-react/src) to inspect the original modules. The separate [walkthrough inventory](../../raw/metadata/clinical-cui-components.json) and [component selection](../../raw/manifests/clinical-cui-components.json) identify 69 unmodified files. The three walkthroughs use British defaults and omit regional tables. [Source licence](https://github.com/giussepe198/common-user-interface/blob/e110b278cb7663bc6ffba12c279e2fa1049b84f2/LICENSE) · [Project notice](https://github.com/giussepe198/common-user-interface/blob/e110b278cb7663bc6ffba12c279e2fa1049b84f2/NOTICE.md).

## Three ways to read the project

| Location | What it establishes | Limit |
| --- | --- | --- |
| `nhs-cui-documents/` | 53 link entries reduce to 52 document records. The project distributes 46 PDFs, one ZIP and one slide deck. | Four records point to omitted documents. A ZIP can contain multiple works. |
| `docs/` | The source manifest names [the restoration](nhs-cui-restoration.md) at `c982f69afd7a81c519056f1af460978871e15c9f`. It records 45 illustrated pages and 2,302 image entries. | These are shared sources. Counting both sites as independent confirmation would give the same text double weight. |
| `nhs-cui-react/` | The wiki counts 264 named React component exports. Shared examples and non-component utilities are counted separately. | The root README estimates 180 controls. The library README says 251. Neither figure is a tested count of exported controls. |

All 45 PDF hashes match files in the later restoration snapshot. The [comparison manifest](../../raw/manifests/cui-repository-comparison.json) records the two trees separately. The four omissions are `advdrugrisks`, `disambig`, `carepathways` and `cuidesignguide`. The duplicated patient banner explains the remaining difference between 50 and 45.

## How to use it

Read the [three component comparisons](../mappings/clinical-cui-react.md) alongside the cited editions. The component descriptions and `DECISIONS.md` record implementation choices. The walkthroughs cover three controls with selected inputs. The full gallery also uses simulated actions. Neither set establishes library-wide accessibility, conformity or clinical performance.

The [project notice](https://github.com/giussepe198/common-user-interface/blob/e110b278cb7663bc6ffba12c279e2fa1049b84f2/NOTICE.md) assigns Apache-2.0 to the React code and documentation. Check the terms of each [historical PDF](nhs-cui-restored-guidance.md) separately.
