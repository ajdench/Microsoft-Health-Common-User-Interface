---
type: Source note
title: "NHS guidance editions recovered through Clinical CUI"
---

# NHS guidance editions recovered through Clinical CUI

The [file register](../../raw/metadata/nhs-cui-restored-guidance.json) records 18 PDFs acquired on 17 December 2026 under `raw/sources/design-guidance/nhs-cui-restored/`. Each record gives the NHS URL, archive replay, immutable mirror URL, byte length, SHA-256 and copyright line. These are historical publications recovered from a later mirror.

## Selection and attribution

We compared the [Clinical CUI](clinical-cui.md) document inventory against the existing NHS downloads, including the contents of `patident.zip`. For each added file we verified the Git blob, PDF hash in the shared site’s source manifest, matching [restoration](nhs-cui-restoration.md) file and presence of an Open Government Licence statement in the PDF.

Contains public sector information licensed under the [Open Government Licence v3.0](https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/). The documents credit the Health and Social Care Information Centre. Logo and third-party exclusions still apply. The raw PDFs preserve the source files for reference.

We kept inventory records only for `clinicalstatements.pdf`, `truncation.pdf` and `cd_impsnomd_ehs.pdf` among the additional files in the implementation repository. Their inventory entries report no explicit licence statement. The SNOMED CT consultation also falls outside the illustrated set.

## Edition control

The NHS Medication Line and [toolkit Medication Line](design-guidance-medication-line.md) both use version `2.0.0.0`. The former carries a 23 June 2015 update and the latter a 19 November 2008 date. Record the issuer, date, page and rule ID together. The [2008 decision support exploration](design-guidance-exploration-decision-support.md) and the 2015 baseline also have different status. The [2015 confidence statement](../../derived/normalized-markdown/nhs-cui-restored/decsupport.md#page-9) still rates the overview guidance as initial and low confidence. Check the [file comparison](../../derived/inventories/cui-repository-comparison.md) for page-level text.

Compare the [archive index](nhs-archived-user-interface-guidance-2016.md) with the [bundled guidance](bundled-design-guidance-corpus.md) before inferring that a newly recovered file describes a new subject.
