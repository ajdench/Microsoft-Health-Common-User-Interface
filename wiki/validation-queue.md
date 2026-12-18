---
type: Validation queue
title: "Validation queue"
---

# Validation queue

Use the [evidence matrix](evidence-matrix.md) to identify the claim behind each gap. The [research status](overview/research-scope-status.md) gives the current priority. Reopen parked items only when their trigger occurs.

| ID | Gap | State | Bounded action | `blocked_by` | `reopen_when` | `last_checked` |
| --- | --- | --- | --- | --- | --- | --- |
| VAL-001 | [Patient banner quick guide](source-notes/nhs-cui-restoration.md) | Resolved for identity | The ZIP contains a distinct quick guide. Both page links supply the full guide. | — | New capture changes the hash comparison | 2026-12-17 |
| VAL-002 | [Medication Line editions](source-notes/nhs-cui-restored-guidance.md) share a version number | Resolved for seven statements | [Side-by-side check](entities/medication-and-prescribing-rules.md) confirmed the text and priority. Labels for reordered multiline layouts belong to MEDi-053. | — | A different edition appears | 2026-12-17 |
| VAL-003 | [Release packages](overview/archive-limits-and-dead-ends.md) | Parked | Verify a recovered package against its release listing. | Original downloads unavailable | A working archive or an attributable copy appears | 2026-12-17 |
| VAL-004 | [Control count](source-notes/clinical-cui.md) | Export count resolved, README comparison parked | Public source indexes identify 264 React components. The gallery also shows two separate demonstrations. | Two README estimates with no common unit | Upstream publishes a versioned inventory with a counting rule | 2026-12-18 |
| VAL-005 | Additional archive material | Parked | Review rights before adding any outstanding files. | Unresolved third-party terms or no explicit licence statement | Documentary permission becomes available | 2026-12-17 |
| VAL-006 | [Component behaviour](controls/clinical-cui-gallery.md) | Demonstrated, broader review parked | All 266 entries render with fictional data. Selected interaction checks exercise local behaviour. Speech, file choice and clinical workflows are simulated. | No deployment or representative clinical workflow in scope | A broader implementation evaluation is commissioned | 2026-12-18 |
| VAL-007 | [Table state rules](entities/clinical-data-state-rules.md) | Resolved for six entries | The tables agree on notification and removal. Both rationales contain the same conflicting reference. | — | A correction or different edition appears | 2026-12-17 |
| VAL-008 | Clinical noting and templates | Open | Compare the [admissions clerking](../derived/normalized-markdown/nhs-cui-restored/clinicalnoting.md) and [template](../derived/normalized-markdown/nhs-cui-restored/usingtemplates.md) documents with the [consultation prototype](companion-web-app-stack/ehr-shadcn-v2-prototype.md). Separate recorded guidance from local choices. | — | — | 2026-12-17 |
