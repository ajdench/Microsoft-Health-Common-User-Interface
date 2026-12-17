---
type: Design mapping
title: "From NHS guidance to React controls"
---

# From NHS guidance to React controls

For a design review, start with the edition and the exact statement. Then check what the component author chose to implement. The three examples below compare NHS guidance with the documentation for `@clinical-cui/react` 0.2.0. They provide test cases for a local team. The controls have not been tested here. [SRC-004](../sources.md#src-004)

## Patient banner

**Historical evidence.** Open `Patient Banner.pdf` in the [patient identification bundle](../../derived/inventories/patident-zip-inventory.md). Table 3 on PDF page 12 marks PAB-0015 as recommended. It advises against a single-patient banner on a screen that shows several patients. On page 17, PAB-0035 specifies the banner label for gender. [SRC-006](../sources.md#src-006)

**Library decision.** `PatientBanner` limits its documented use to one open record. The authors retain the banner label “Gender” and explain its meaning in a tooltip, while `GenderDisplay` uses “Current Gender” elsewhere. The Scottish configuration can show a CHI number. That configuration is a later regional choice. [SRC-004](../sources.md#src-004)

**Local review.** Move from a ward list to a record, then back to the list. Check that the previous patient’s identity disappears. Repeat with a missing identifier. Compare the [patient banner checklist](../entities/patient-banner-checklist.md) with the host’s identifier policy.

## Medication line

**Historical evidence.** In the NHS edition, [MEDi-013 on page 13](../../derived/normalized-markdown/nhs-cui-restored/medline.md#page-13) marks generic-before-brand order as mandatory when both names appear. [MEDi-051 on page 34](../../derived/normalized-markdown/nhs-cui-restored/medline.md#page-34) recommends the wider field order. MEDi-052 and MEDi-053 cover layouts that need another order or extra labels. These priorities belong to that edition. [SRC-005](../sources.md#src-005)

**Library decision.** `MedicationLine` distinguishes those two priorities and adds regional display choices. A single fixed template would hide the difference between a name rule and a layout recommendation. [SRC-004](../sources.md#src-004)

**Local review.** Render the same fictional entry as a line and in a narrow list. Check that wrapping keeps the generic and brand names in order and the attributes identifiable. Record the edition used alongside the [medication checklist](../entities/medication-line-checklist.md).

## Decision support availability

**Historical evidence.** The 2015 baseline separates an [overview of system capability](../../derived/normalized-markdown/nhs-cui-restored/decsupport.md#page-8) from [individual service states](../../derived/normalized-markdown/nhs-cui-restored/decsupport.md#page-10). The [confidence statement](../../derived/normalized-markdown/nhs-cui-restored/decsupport.md#page-9) describes initial guidance with low confidence. A service may be running, available but stopped, or unavailable. That distinction concerns system state. An empty alert list alone tells the reader nothing about it. [SRC-005](../sources.md#src-005)

**Library decision.** `DecisionSupportStatusIndicator` documents a summary button and an expandable list. Its authors mark the additional state words and reduced-motion behaviour as suggestions. [SRC-004](../sources.md#src-004)

**Local review.** Compare an empty alert list with all services running against the same list with a stopped service. Check whether a keyboard user can identify the affected service and return to the summary. See the [alerting checklist](../entities/alerting-checklist.md).

## Limits of this comparison

The [restoration](../source-notes/nhs-cui-restoration.md) and the [implementation](../source-notes/clinical-cui.md) share document history. The [modern React mapping](health-cui-to-react-radix-shadcn.md) describes this project’s own design choices. Neither repository establishes current policy, clinical assurance or equivalence with the historical toolkit. The [validation queue](../validation-queue.md) tracks unresolved claims.
