---
type: Source note
title: "NHS CUI restoration"
---

# NHS CUI restoration

[pacharanero/nhs-cui](https://github.com/pacharanero/nhs-cui) preserves the NHS publications that followed the [original Microsoft and NHS programme](../overview/health-cui-overview.md). Marcus Baw restored the PDFs, text, tables and illustrations. [Clinical CUI for React](clinical-cui.md) includes 45 of these illustrated pages and adds working controls. [Compare components with the archive](../controls/clinical-cui-gallery.md). [SRC-003](../sources.md#src-003), [SRC-004](../sources.md#src-004)

## Guide illustrations

The [interactive gallery](../controls/clinical-cui-gallery.md) uses the five illustrations below and 125 further PNGs from the pinned restoration. The [additional capture](../../raw/metadata/cui-gallery-images.json) and [image manifest](../../raw/manifests/cui-gallery-images.json) identify each source, PDF page and file hash. The [component index](../../derived/inventories/clinical-cui-gallery.md) distinguishes a direct illustration from a related example. An image can support several comparisons.

These five original images come from the 23 June 2015 NHS editions. They match the copies in both repositories. The patient details are illustrative. The medication example shows layout only. [SRC-005](../sources.md#src-005), [SRC-006](../sources.md#src-006)

### Patient banner

The first row keeps identity visible. The second row expands to show contact information and allergies. Compare figures 1 and 2 on page 10 of `Patient Banner.pdf` in the [patient identification bundle](../../derived/inventories/patident-zip-inventory.md).

<div class="cui-figures" markdown="1">

![Figure 1. The collapsed banner keeps the patient name, birth date, gender and NHS number above a single contact row.](../../raw/sources/references/cui-component-images/patient-banner.png)

![Figure 2. The expanded banner shows the five detail sections below the identity row.](../../raw/sources/references/cui-component-images/patient-banner-expanded.png)

</div>

### Medication and decision support

<div class="cui-screens" markdown="1">

![Medication line with separate labels for strength, dose and route.](../../raw/sources/references/cui-component-images/medication-line.png)
[Medication Line, page 11](../../derived/normalized-markdown/nhs-cui-restored/medline.md#page-11)

![Three versions of the Decision Support button use grey, orange and a change marker.](../../raw/sources/references/cui-component-images/decision-support.png)
[Decision Support, figure 3, page 8](../../derived/normalized-markdown/nhs-cui-restored/decsupport.md#page-8)

![The expanded service list shows green ticks, red crosses, grey labels and a tooltip about an unavailable service.](../../raw/sources/references/cui-component-images/decision-support-list.png)
[Decision Support, figure 5, page 10](../../derived/normalized-markdown/nhs-cui-restored/decsupport.md#page-10)

</div>

In figure 5, a green tick means running, a red cross means available but stopped, and grey text means unavailable. The lines at the edge of the image connect to annotations on the original page.

Figures © 2013 Health and Social Care Information Centre. Contains public sector information licensed under the [Open Government Licence v3.0](https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/). See the [figure and PDF records](../../raw/metadata/cui-component-images.json) and [image checksums](../../raw/manifests/cui-component-images.json).

## How the collection was restored

Marcus Baw’s [preservation record](https://github.com/pacharanero/nhs-cui/blob/fd6833b95e8461832f2b46bca33783759ee20cc1/docs/preservation.md) describes an independent reconstruction of the [2016 NHS guidance index](nhs-archived-user-interface-guidance-2016.md). Use it to locate a page or illustration. Check the PDF before attributing wording or a priority to the programme.

## What the archive preserves

On 17 December 2026 we checked revision `fd6833b95e8461832f2b46bca33783759ee20cc1`. It contains 50 PDF files, 50 corresponding Markdown pages and 2,420 PNGs. The images include fragments and repeated logos. The separately authored `50-key-cui-rules.md` is a later selection. The repository directs ongoing implementation work to [Clinical CUI](clinical-cui.md).

The 50 files contain 49 distinct PDF byte streams. Both banner entries in the archived index point to `patben.pdf`. The second file, `patben-2.pdf`, has the same SHA-256 as the full guide. A separate 402,343-byte `Patient Banner QIG.pdf` survives in the [local ZIP inventory](../../derived/inventories/patident-zip-inventory.md). A title alone would have assigned the wrong text to the quick guide.

## Local evidence and limits

The [capture record](../../raw/metadata/nhs-cui-restoration.json) covers the README, preservation statement and link manifest under `raw/sources/references/nhs-cui-restoration/`. The [comparison manifest](../../raw/manifests/cui-repository-comparison.json) preserves paths and hashes for the PDFs and transcriptions. Its paths describe the pinned tree. The original link manifest’s `resolved_filename` field does not consistently name a file in that tree.

The restoration includes four documents omitted from the shared site because of third-party rights. This capture adds none of those documents. See [the restored editions](nhs-cui-restored-guidance.md) for the local selection.
