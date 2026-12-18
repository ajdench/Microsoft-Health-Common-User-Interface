---
type: Evidence matrix
title: "Evidence matrix"
---

# Evidence matrix

This matrix links material claims to sources and records how far each claim can travel. Consult the [source register](sources.md) for dates and original URLs. Use the [validation queue](validation-queue.md) for unresolved comparisons.

## Recovery and implementation

| Claim | Support | State | Limitation |
| --- | --- | --- | --- |
| The two [restoration sites](source-notes/nhs-cui-restoration.md) share 45 PDF and transcription pairs. | [SRC-003](sources.md#src-003), [SRC-004](sources.md#src-004) | Hash comparison | The import identifies an earlier commit. All 45 pairs and 2,302 image entries match the later snapshot checked here. Shared files count once. |
| The archive labels two downloads as different [banner guides](guidance-domains/patient-identification.md). | [SRC-032](sources.md#src-032), [SRC-003](sources.md#src-003), [SRC-006](sources.md#src-006) | Resolved duplicate | The downloads have identical bytes. Only the ZIP supplies a distinct quick guide in this comparison. |
| The [file comparison](../derived/inventories/cui-repository-comparison.md) now locates 46 of 49 distinct restoration PDFs in the NHS holdings. | [SRC-003](sources.md#src-003), [SRC-005](sources.md#src-005), [SRC-006](sources.md#src-006), [SRC-032](sources.md#src-032) | Measured | 17 standalone and 11 further ZIP-only matches preceded the 18 acquisitions. Hashes separate editions, even when titles match. |
| The 2015 [Medication Line edition](source-notes/nhs-cui-restored-guidance.md) and the 2008 toolkit copy both say 2.0.0.0. | [SRC-005](sources.md#src-005), [SRC-019](sources.md#src-019) | Edition check | [Seven statements](entities/medication-and-prescribing-rules.md) match in wording and priority. We have not compared every page. |
| The [decision support baseline](guidance-domains/alerts-and-decision-support.md) calls its status guidance initial and low confidence. | [SRC-005](sources.md#src-005) | Section 2.1.1.5 | The authors still anticipated usability testing and safety assessment. |
| [Three React controls](mappings/clinical-cui-react.md) cite historical rules or sections and add implementation choices. | [SRC-004](sources.md#src-004), [SRC-005](sources.md#src-005), [SRC-006](sources.md#src-006) | Author descriptions compared with the PDFs | The local demonstrations use fictional data. They cannot establish clinical suitability. |
| Five [guide figures](source-notes/nhs-cui-restoration.md#guide-illustrations) have identical image bytes in the restoration and Clinical CUI. | [SRC-003](sources.md#src-003), [SRC-004](sources.md#src-004), [SRC-005](sources.md#src-005), [SRC-006](sources.md#src-006) | PNG hashes and PDF page checks | The illustrations show design intent. The two copies have a shared origin. |
| The [ten worked screens](source-notes/clinical-cui.md#worked-screens) show how the React authors combined controls. | [SRC-004](sources.md#src-004) | Images and example data at the recorded revision | Only the British light theme is shown. The three live examples use a separate local interface. |
| The [wiki guide](llm-wiki.md) uses a portable Markdown bundle with the Standard Production profile. | [SRC-001](sources.md#src-001), [SRC-002](sources.md#src-002) | Repository policy | Scope covers this knowledge base. The Standard supplies no clinical evidence. |

### What the live examples demonstrate

With the British configuration and fictional inputs, the banner shows “Not Known” for a missing NHS number. The medication line adds labels in the multiline layout. The service indicator shows a warning when a service stops. These are observations from the [local examples](mappings/clinical-cui-react.md), limited to these states and the selected source revision. [SRC-004](sources.md#src-004)

## Programme and guidance

| Claim | Support | State | Limitation |
| --- | --- | --- | --- |
| Microsoft announced [Health CUI](overview/history-and-context.md) in September 2007 as free design guidance and toolkit code. It announced version 1.3 in May 2008. | [SRC-029](sources.md#src-029), [SRC-030](sources.md#src-030), [SRC-023](sources.md#src-023) | Release announcements | The launch release carries a 10 September dateline. The archive page displays 9 September. |
| The [toolkit mirror](concepts/toolkit-controls.md) contains Web, WinForms and WPF control libraries. CodePlex lists releases from July 2007 to May 2010. | [SRC-040](sources.md#src-040), [SRC-012](sources.md#src-012) | Source tree and release records | The surviving mirror cannot establish the contents of every release. |
| The [bundled guidance](concepts/design-guidance.md) includes 37 full documents and 21 crib sheets. The 2016 NHS index also lists quick guides and handover material. | [SRC-010](sources.md#src-010), [SRC-032](sources.md#src-032) | Local inventory | The collections overlap. Adding their file counts would overstate the number of distinct works. |
| In 2010, [nine CUI standards](entities/formal-cui-standards-family.md) covered demographics, patient identification and date or time handling. ISB 1505 covered the patient banner. | [SRC-015](sources.md#src-015), [SRC-028](sources.md#src-028), [SRC-033](sources.md#src-033) | Published standards | Medication and decision support appear in the wider guidance, outside these nine standards. |
| The 2015 [EPaCCS requirements](entities/formal-cui-standards-family.md) used `MUST` for demographic standards 1500–1507 and `SHOULD` for wider guidance. | [SRC-035](sources.md#src-035) | Historical requirement | Section 6.3 specifies display and input device conditions. The cited range ends at 1507. |
| On 4 July 2019, [NHS Digital reported deprecation](overview/adoption-retirement-and-afterlife.md) of all nine standards. It identified possible value in some data elements. | [SRC-033](sources.md#src-033), [SRC-034](sources.md#src-034), [SRC-036](sources.md#src-036) | Formal decision | The notice advises against relying on the standards for interface design. It does not endorse a replacement layout. |
| The [patient banner](guidance-domains/patient-identification.md) guide defines a minimum data set. For a deceased patient it adds date and age at death. | [SRC-020](sources.md#src-020) | Historical guidance | Version 4.0.0.0, section 2.3 and PAB-0018 describe the historical design. Later requirements need independent review. |
| The [Medication Line](guidance-domains/medication.md) guide calls for a `DOSE` label and wrapping long lines without truncation. | [SRC-019](sources.md#src-019) | Historical guidance | MEDi-007, MEDi-012 and MEDi-025 address presentation. They give no assurance about prescribing decisions. |
| The [filtering guide](guidance-domains/layout-navigation.md) calls for prominent notice when a table shows a filtered subset of the available data. | [SRC-018](sources.md#src-018), [SRC-005](sources.md#src-005) | Historical guidance | The [table entries](entities/clinical-data-state-rules.md) identify FSG-0073 for the prefix. Both rationales cite FSG-0055 in error. |
| The [decision support exploration](guidance-domains/alerts-and-decision-support.md) proposes expanding high-priority alerts and collapsing lower-priority alerts by default. | [SRC-017](sources.md#src-017) | Exploratory proposal | Figure 18 illustrates a two-level design. It does not establish clinical thresholds or validate a production alert policy. |
| Published [adoption accounts](overview/adoption-retirement-and-afterlife.md) link CUI to Medway Sigma at Aintree and to Indra’s adaptation of ABUCASIS in Valencia. | [SRC-039](sources.md#src-039), [SRC-027](sources.md#src-027) | Reported use | These are supplier and trade accounts. Neither quantifies how many users encountered particular CUI features. |
| A [2024 study](overview/adoption-retirement-and-afterlife.md) combined CUI with the NHS Design System for patient banner and patient name input components. | [SRC-026](sources.md#src-026) | Research abstract | The abstract also reports inconsistencies. The full study and evidence of clinical deployment are outside the capture. |
