---
type: Design mapping
title: "From NHS guidance to React controls"
---

# From NHS guidance to React controls

Microsoft and the NHS produced the [original guidance and toolkit](../overview/health-cui-overview.md). Marcus Baw [restored the illustrated guides](../source-notes/nhs-cui-restoration.md). Gabe Rijpma’s [Clinical CUI project](../source-notes/clinical-cui.md) shares 45 of those pages and implements controls in React. The shared pages count once as evidence. [SRC-029](../sources.md#src-029), [SRC-003](../sources.md#src-003), [SRC-004](../sources.md#src-004)

Compare the 23 June 2015 NHS guides with selected source components from `@clinical-cui/react` 0.2.0. The options below each live example change fictional inputs or the layout. This demonstration provides no clinical or prescribing advice.

<div class="cui-credit" markdown="1">

Figures © 2013 Health and Social Care Information Centre. Contains public sector information licensed under the [Open Government Licence v3.0](https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/). React controls © 2026 Gabe Rijpma, [Apache 2.0](../source-notes/clinical-cui.md#source-and-licences).

</div>

For the other controls, [open the full gallery](../controls/clinical-cui-gallery.md) or [browse the component index](../../derived/inventories/clinical-cui-gallery.md).

## Patient banner

<div class="cui-example" data-example="patient" markdown="1">

![Illustrated banner with the patient name and identifiers in the first row and collapsed contact and allergy sections below.](../../raw/sources/references/cui-component-images/patient-banner.png)

*Patient Banner, figure 1, page 10.*

</div>

**Historical evidence.** Open `Patient Banner.pdf` in the [patient identification bundle](../../derived/inventories/patident-zip-inventory.md). Table 3 on PDF page 12 marks PAB-0015 as recommended. It advises against a single-patient banner on a screen that shows several patients. On page 17, PAB-0035 specifies the banner label for gender. [SRC-006](../sources.md#src-006)

**Library decision.** [PatientBanner](https://github.com/giussepe198/common-user-interface/blob/e110b278cb7663bc6ffba12c279e2fa1049b84f2/nhs-cui-react/src/patient/PatientBanner/PatientBanner.tsx) limits its documented use to one open record. The authors retain the banner label “Gender” and explain its meaning in a tooltip, while `GenderDisplay` uses “Current Gender” elsewhere. The Scottish configuration can show a CHI number. That configuration is a later regional choice. [SRC-004](../sources.md#src-004)

**Try it.** Choose **Missing** to see how the banner handles an absent NHS number. Expand the details to see which fields stay visible. A host application must also check for stale details when switching records. Compare the [patient banner checklist](../entities/patient-banner-checklist.md) with the host’s identifier policy.

## Medication line

<div class="cui-example" data-example="medicine" markdown="1">

![Historical medication line with distinct labels for strength, dose and route. This is a layout example only.](../../raw/sources/references/cui-component-images/medication-line.png)

*Medication Line, section 3.3.8, page 11.*

</div>

**Historical evidence.** In the NHS edition, [MEDi-013 on page 13](../../derived/normalized-markdown/nhs-cui-restored/medline.md#page-13) marks generic-before-brand order as mandatory when both names appear. [MEDi-051 on page 34](../../derived/normalized-markdown/nhs-cui-restored/medline.md#page-34) recommends the wider field order. MEDi-052 and MEDi-053 cover layouts that need another order or extra labels. These priorities belong to that edition. [SRC-005](../sources.md#src-005)

**Library decision.** [MedicationLine](https://github.com/giussepe198/common-user-interface/blob/e110b278cb7663bc6ffba12c279e2fa1049b84f2/nhs-cui-react/src/medications/MedicationLine/MedicationLine.tsx) distinguishes those two priorities and adds regional display choices. A single fixed template would hide the difference between a name rule and a layout recommendation. [SRC-004](../sources.md#src-004)

**Try it.** Switch from **Sentence** to **Multiple lines**. Follow the generic and brand names, then compare the field labels with the [medication checklist](../entities/medication-line-checklist.md).

## Decision support availability

<div class="cui-example" data-example="support" markdown="1">

![Three status buttons, from neutral grey to orange, with a further mark for a change in service availability.](../../raw/sources/references/cui-component-images/decision-support.png)

*Decision Support, figure 3, page 8.*

</div>

**Historical evidence.** The 2015 baseline separates an [overview of system capability](../../derived/normalized-markdown/nhs-cui-restored/decsupport.md#page-8) from [individual service states](../../derived/normalized-markdown/nhs-cui-restored/decsupport.md#page-10). The [confidence statement](../../derived/normalized-markdown/nhs-cui-restored/decsupport.md#page-9) describes initial guidance with low confidence. A service may be running, available but stopped, or unavailable. That distinction concerns system state. An empty alert list alone tells the reader nothing about it. [SRC-005](../sources.md#src-005)

**Library decision.** [DecisionSupportStatusIndicator](https://github.com/giussepe198/common-user-interface/blob/e110b278cb7663bc6ffba12c279e2fa1049b84f2/nhs-cui-react/src/administration/DecisionSupportStatusIndicator/DecisionSupportStatusIndicator.tsx) documents a summary button and an expandable list. Its authors mark the additional state words and reduced-motion behaviour as suggestions. [SRC-004](../sources.md#src-004)

**Try it.** Select **All running**, then **One stopped**. Open and close the service list. Which item accounts for the change in the summary? See the [alerting checklist](../entities/alerting-checklist.md).

## Limits of this comparison

The [restoration](../source-notes/nhs-cui-restoration.md) and the [implementation](../source-notes/clinical-cui.md) share document history. The [modern React mapping](health-cui-to-react-radix-shadcn.md) describes this project’s own design choices. Neither repository establishes current policy, clinical assurance or equivalence with the historical toolkit. The [validation queue](../validation-queue.md) tracks unresolved claims.
