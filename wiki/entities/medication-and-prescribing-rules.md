---
type: Design reference
title: "Medication And Prescribing Rules"
---

# Medication And Prescribing Rules

<blockquote>
<p><strong>Plain English context</strong></p>
<p>The medication corpus is trying to prevent dense-text mistakes: wrong medicine, wrong dose, wrong strength or frequency, and omissions. The source material assumes clinicians work fast under pressure and that formatting can either help or harm that work.</p>
</blockquote>

## Source basis
- [Design Guidance -- Medication Line](../source-notes/design-guidance-medication-line.md)
- [Design Guidance -- Search and Prescribe](../source-notes/design-guidance-search-and-prescribe.md)

## Comparing the two editions

The [2008 toolkit PDF](../source-notes/design-guidance-medication-line.md) and [2015 NHS PDF](../source-notes/nhs-cui-restored-guidance.md) share version `2.0.0.0`. In the seven table entries checked below the wording and priority match after ignoring line breaks and spacing. Page numbers count physical PDF pages. This comparison covers the named entries only. [SRC-019](../sources.md#src-019) [SRC-005](../sources.md#src-005)

| Statement | 2008 page | 2015 page | Priority in both | What the statement covers |
| --- | --- | --- | --- | --- |
| MEDi-013 | 13 | [13](../../derived/normalized-markdown/nhs-cui-restored/medline.md#page-13) | Mandatory | Generic name before brand when both appear |
| MEDi-025 | 22 | [22](../../derived/normalized-markdown/nhs-cui-restored/medline.md#page-22) | Mandatory | No truncation of drug names |
| MEDi-012 | 22 | [22](../../derived/normalized-markdown/nhs-cui-restored/medline.md#page-22) | Mandatory | Wrapping medication information without truncation |
| MEDi-007 | 30 | [30](../../derived/normalized-markdown/nhs-cui-restored/medline.md#page-30) | Mandatory | The `DOSE` label |
| MEDi-051 | 34 | [34](../../derived/normalized-markdown/nhs-cui-restored/medline.md#page-34) | Recommended | Attribute order on a single line |
| MEDi-052 | 34 | [34](../../derived/normalized-markdown/nhs-cui-restored/medline.md#page-34) | Recommended | Drug name first in a context-specific layout |
| MEDi-053 | 34 | [34](../../derived/normalized-markdown/nhs-cui-restored/medline.md#page-34) | Recommended | Labels in a reordered multiline layout |

For the distinction between the historical priority and a component default, see the [React comparison](../mappings/clinical-cui-react.md#medication-line).

## Rule extraction
| Source anchor | Historical rule | Why the historical source cared | Modern interpretation |
| --- | --- | --- | --- |
| `MEDi-007` | Provide a text label that reads `DOSE` before a dose. | Dose needed a stable visual anchor in dense medication text. | Keep dose semantically explicit and easy to locate. |
| `MEDi-025` | Do not truncate drug names. | Truncation can hide distinctions between similar medicines. | Avoid ellipsis on medicine names in high-risk displays. |
| `MEDi-012` | If necessary, wrap but do not truncate medication line information. | Hidden information increases misreading and omission risk. | Prefer controlled wrapping and row expansion over silent clipping. |
| `MEDi-029` | In a single-text medication sentence, use a label for dose only. | The dose label creates emphasis without overloading the line with labels. | Use sparse but meaningful labels on compact renderers. |
| `MEDi-036` | Preserve white space between lines when displaying a medication. | Separation helps clinicians parse where one medication ends and another begins. | Use spacing as a safety aid, not only a visual nicety. |
| `MEDi-052` | In a different layout, keep the drug name first. The other attributes can move. | The name remains a stable reference point. | Check the first field when the row wraps. |
| `MEDi-053` | In a reordered, multiline layout, label as many of strength, form, route and frequency as possible. | Reordered information increases ambiguity unless the UI compensates. | When layout shifts or compact modes reorder content, add explicit labels. |
| `MSP-0370` | Display search results using progressive matching where possible. | Progressive narrowing helps users reach shorter, safer result sets. | Prefer search interactions that narrow continuously rather than flooding users with long static lists. |
| `MSP-0530` | List search results in matched order, prioritised by proximity. | Close matches should surface before broad alternatives to reduce mis-selection. | Order results by likely intention, not generic alphabetic defaults alone. |
| `MSP-0570` and `MSP-0580` | Support spelling matches and synonyms. | Users may not know or remember the exact drug name spelling. | Build safe fallback behavior for common spelling and naming variation. |
| `MSP-0620` | Display prioritised results in a separate section above other results. | Prioritisation needed to be visible and legible, not hidden in ranking logic. | If you prioritise, show that prioritisation explicitly. |
| `MSP-0850` and `MSP-0890` | Show cascading lists after drug selection and limit options to those relevant to previous choices. | Constrained selection reduces invalid combinations and ambiguity. | Use progressive constraint when route/form/strength choices depend on earlier choices. |

## Notes
- These rules are especially useful for renderer contracts, prescribing flows, and review tests.
- The historical desktop examples should be modernized, but the safety logic behind them remains strong.

