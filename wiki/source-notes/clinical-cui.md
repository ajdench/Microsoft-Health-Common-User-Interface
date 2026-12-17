---
type: Source note
title: "Clinical CUI for React"
---

# Clinical CUI for React

Gabe Rijpma’s [Common User Interface](https://github.com/giussepe198/common-user-interface/tree/e110b278cb7663bc6ffba12c279e2fa1049b84f2) is an independent implementation. The package manifest identifies `@clinical-cui/react` version `0.2.0`. The [capture record](../../raw/metadata/clinical-cui.json) identifies the project files read on 17 December 2026 and their hashes under `raw/sources/references/clinical-cui/`.

## Three ways to read the project

| Location | What it establishes | Limit |
| --- | --- | --- |
| `nhs-cui-documents/` | 53 link entries reduce to 52 document records. The project distributes 46 PDFs, one ZIP and one slide deck. | Four records point to omitted documents. A ZIP can contain multiple works. |
| `docs/` | The source manifest names [the restoration](nhs-cui-restoration.md) at `c982f69afd7a81c519056f1af460978871e15c9f`. It records 45 illustrated pages and 2,302 image entries. | These are shared sources. Counting both sites as independent confirmation would give the same text double weight. |
| `nhs-cui-react/` | The library documents guideline IDs, decisions and regional extensions. | The root README estimates 180 controls. The library README says 251. Neither figure is a tested count of exported controls. |

All 45 PDF hashes match files in the later restoration snapshot. The [comparison manifest](../../raw/manifests/cui-repository-comparison.json) records the two trees separately. The four omissions are `advdrugrisks`, `disambig`, `carepathways` and `cuidesignguide`. The duplicated patient banner explains the remaining difference between 50 and 45.

## How to use it

Read the [three component comparisons](../mappings/clinical-cui-react.md) alongside the cited editions. The component descriptions and `DECISIONS.md` record implementation choices. We did not run the external library or assess its accessibility or clinical performance.

The [project notice](https://github.com/giussepe198/common-user-interface/blob/e110b278cb7663bc6ffba12c279e2fa1049b84f2/NOTICE.md) assigns Apache-2.0 to the React code and documentation. Check the terms of each [historical PDF](nhs-cui-restored-guidance.md) separately.
