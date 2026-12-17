---
type: Source note
title: "NHS CUI restoration"
---

# NHS CUI restoration

Marcus Baw’s [preservation record](https://github.com/pacharanero/nhs-cui/blob/fd6833b95e8461832f2b46bca33783759ee20cc1/docs/preservation.md) describes an independent reconstruction of the [2016 NHS guidance index](nhs-archived-user-interface-guidance-2016.md). Use it to locate a page or illustration. Check the PDF before attributing wording or a priority to the programme.

## What the archive preserves

On 17 December 2026 we checked revision `fd6833b95e8461832f2b46bca33783759ee20cc1`. It contains 50 PDF files, 50 corresponding Markdown pages and 2,420 PNGs. The images include fragments and repeated logos. The separately authored `50-key-cui-rules.md` is a later selection. The repository directs ongoing implementation work to [Clinical CUI](clinical-cui.md).

The 50 files contain 49 distinct PDF byte streams. Both banner entries in the archived index point to `patben.pdf`. The second file, `patben-2.pdf`, has the same SHA-256 as the full guide. A separate 402,343-byte `Patient Banner QIG.pdf` survives in the [local ZIP inventory](../../derived/inventories/patident-zip-inventory.md). A title alone would have assigned the wrong text to the quick guide.

## Local evidence and limits

The [capture record](../../raw/metadata/nhs-cui-restoration.json) covers the README, preservation statement and link manifest under `raw/sources/references/nhs-cui-restoration/`. The [comparison manifest](../../raw/manifests/cui-repository-comparison.json) preserves paths and hashes for the PDFs and transcriptions. Its paths describe the pinned tree. The original link manifest’s `resolved_filename` field does not consistently name a file in that tree.

The restoration includes four documents omitted from the shared site because of third-party rights. This capture adds none of those documents. See [the restored editions](nhs-cui-restored-guidance.md) for the local selection.
