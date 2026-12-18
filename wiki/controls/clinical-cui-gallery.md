---
type: Control inventory
title: "Clinical CUI component gallery"
hide:
  - toc
---

# Clinical CUI component gallery

Explore all 264 [Clinical CUI](../source-notes/clinical-cui.md) React components and two extra demonstrations. [SRC-004](../sources.md#src-004) Search by name or rule, such as `PAB-0006`. Use fictional data only.

<div class="cui-library" data-catalogue="true" markdown="1">

[Browse the text index](../../derived/inventories/clinical-cui-gallery.md) for source links, guide pages and illustrations. Enable JavaScript to try the controls.

</div>

<div class="cui-credit" markdown="1">

Figures © 2013 Health and Social Care Information Centre. Contains public sector information licensed under the [Open Government Licence v3.0](https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/). React controls © 2026 Gabe Rijpma, [Apache 2.0](../source-notes/clinical-cui.md#source-and-licences).

</div>

## How to read the comparisons

The [original Microsoft Health CUI toolkit](toolkit-control-inventory.md) and the design guides document the historical programme. Marcus Baw [restored NHS editions](../source-notes/nhs-cui-restoration.md). Gabe Rijpma used that collection in an independent React project and added new controls. The wiki pairs the examples with the closest evidence it could identify. [SRC-010](../sources.md#src-010), [SRC-003](../sources.md#src-003), [SRC-004](../sources.md#src-004)

| Catalogue label | Entries | What the evidence supports |
| --- | ---: | --- |
| Direct guidance | 132 | A historical guide describes the pattern. For 122 entries the gallery links to a Microsoft guide. For 10 it links to an NHS edition from the [archived collection](../source-notes/nhs-archived-user-interface-guidance-2016.md). [SRC-032](../sources.md#src-032) |
| Related topic | 59 | Microsoft guidance discusses a related task. The link gives context for the comparison. |
| No original match found | 75 | The review found no specific historical rule for this example. |

Guide links open the relevant text. Page numbers count from the PDF cover. For example, the [patient banner](clinical-cui-gallery.md?component=PatientBanner) links to rule PAB-0006 on PDF page 10 of the Microsoft guide. The NHS illustration comes from a later edition. Select an image to enlarge it. Check the edition and figure caption independently. [SRC-020](../sources.md#src-020)

The [illustration records](../../raw/metadata/cui-gallery-images.json) cover 130 distinct images from 35 guides. Of the 172 entries with images, 110 have a direct illustration and 62 have related illustrations only. The other 94 entries have no verified figure. A match does not establish conformance, clinical safety or current NHS endorsement.

## What runs here

The [pinned source](../../raw/metadata/clinical-cui-gallery.json) has 254 preview definitions across 16 areas. Of the 264 public React components, 252 have their own preview folder. The other 12 use a shared example or a local demonstration. Two extra entries show [drag and drop](clinical-cui-gallery.md?component=DragAndDrop) together and a [scripted speech engine](clinical-cui-gallery.md?component=SpeechEngine). This gives 266 entries in the [text index](../../derived/inventories/clinical-cui-gallery.md).

Some controls only display information. Others respond to typing, selection or keyboard commands. Use **Expand** for wide layouts. **Reset** and switching the example theme both restore the starting state. Press **Ctrl + Esc** to leave the frame.

The examples simulate clinical actions with fictional data. Speech uses a script. File selection uses sample data. The examples cannot access a microphone or a clinical record. The regional examples omit separately licensed medicine lettering lists. Use the [three walkthroughs](../mappings/clinical-cui-react.md) for a closer comparison of the patient banner, medication line and decision support indicator.
