---
type: Overview
title: "Research Scope Status"
---

# Research Scope Status

<blockquote>
<p><strong>Plain English context</strong></p>
<p>This page answers the handoff question: have we pushed the historical/discovery phase far enough that moving on to modern design-system authoring is now the better use of time?</p>
</blockquote>

## What is now well covered
- The toolkit source mirror is localized.
- The main bundled design-guidance corpus is localized and normalized.
- The standards/deprecation/archive branch is localized and documented.
- The programme-site distribution/governance surface is localized as far as the surviving archive seems to allow.
- The adoption story now includes named evidence for EMIS, System C, Aintree, iLink, CareWorks, Civica, and Valencia/ABUCASIS.
- The showcase branch is partially reconstructable from localized toolkit code and a small number of public traces.

## What remains unresolved
- Full CodePlex release attachments and readmes are still not directly retrievable.
- Exact deployment depth across every named supplier remains unprovable.
- The live Silverlight showcase experiences and media files are not preserved here.
- Some historical web branches almost certainly vanished before preservation.

## Why the remaining gaps are probably low leverage
- The missing pieces are now mostly edge artefacts, not missing conceptual foundations.
- They are unlikely to materially change the modern interpretation of:
  - patient context
  - medication display and prescribing
  - alerts and decision support
  - dense clinical data handling
  - design-system governance for clinician-facing software
- The current corpus is already strong enough to support practical React/design-system translation work.

## December 2026 review

The [restoration and library comparison](../../derived/inventories/cui-repository-comparison.md) added 18 editions to the local holdings. It also resolved a duplicate banner link. These findings reopen edition-level comparisons. The original supplier, release and Silverlight gaps remain unchanged.

The [figure collection](../source-notes/nhs-cui-restoration.md#guide-illustrations) and [React screen gallery](../source-notes/clinical-cui.md#worked-screens) now distinguish original guidance from implementation choices. The [interactive gallery](../controls/clinical-cui-gallery.md) covers 264 public React components and two further examples at the recorded revision. The review links 191 entries to a specific guide page and 172 to at least one NHS figure. [Three walkthroughs](../mappings/clinical-cui-react.md) examine selected states. The demonstrations use fictional data. The historical Silverlight experiences remain unavailable.

## Current priority

The [Medication Line comparison](../entities/medication-and-prescribing-rules.md) resolved seven statements. The [table comparison](../entities/clinical-data-state-rules.md) located a conflicting reference in both editions.

The next priority is to compare the recovered admissions and template guides with the [consultation prototype](../companion-web-app-stack/ehr-shadcn-v2-prototype.md). That will show where local choices extend the historical evidence. Record a source page and confidence level or a gap for each mapped behaviour. See the [validation queue](../validation-queue.md) and [agent guide](../llm-wiki.md) before starting.

## Related wiki pages
- [Archive Limits and Dead Ends](archive-limits-and-dead-ends.md)
- [Supplier Adoption Evidence Matrix](../entities/supplier-adoption-evidence-matrix.md)
- [Health CUI to Component Contracts](../mappings/health-cui-to-component-contracts.md)
- [Health CUI to Governance Rules](../mappings/health-cui-to-governance-rules.md)
