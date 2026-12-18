# Microsoft Health Common User Interface

Microsoft and the NHS developed [Health CUI](wiki/overview/health-cui-overview.md) to make clinical interfaces more consistent. Microsoft published [design guidance and a toolkit](wiki/overview/history-and-context.md) in 2007. The NHS deprecated the nine formal standards in 2019. [SRC-029](wiki/sources.md#src-029), [SRC-033](wiki/sources.md#src-033)

## Two independent CUI projects

<div class="cui-projects" markdown="1">

<div class="cui-project cui-archive" markdown="1">

**[NHS CUI restoration](wiki/source-notes/nhs-cui-restoration.md)**

Marcus Baw restored the NHS archive. Read the original PDFs alongside 50 illustrated transcriptions.

[pacharanero/nhs-cui](https://github.com/pacharanero/nhs-cui)

</div>

<div class="cui-project cui-react" markdown="1">

**[Clinical CUI for React](wiki/source-notes/clinical-cui.md)**

Gabe Rijpma’s project includes 45 pages from the restoration and implements the guidance in React.

[giussepe198/common-user-interface](https://github.com/giussepe198/common-user-interface)

</div>

</div>

## Compare the components

The 2015 NHS illustrations show the design intent. Try the React controls with fictional data. These are interface examples only. [SRC-003](wiki/sources.md#src-003), [SRC-004](wiki/sources.md#src-004)

<div class="cui-gallery" markdown="1">

<div class="cui-example" data-example="patient" markdown="1">

![Illustrated banner with the patient name and identifiers in the first row and collapsed contact and allergy sections below.](raw/sources/references/cui-component-images/patient-banner.png)

*Patient Banner, figure 1, page 10.* [Compare design choices](wiki/mappings/clinical-cui-react.md#patient-banner)

</div>

<div class="cui-example" data-example="medicine" markdown="1">

![Historical medication line with distinct labels for strength, dose and route. This is a layout example only.](raw/sources/references/cui-component-images/medication-line.png)

*Medication Line, section 3.3.8, page 11.* [Compare design choices](wiki/mappings/clinical-cui-react.md#medication-line)

</div>

<div class="cui-example" data-example="support" markdown="1">

![Three status buttons, from neutral grey to orange, with a further mark for a change in service availability.](raw/sources/references/cui-component-images/decision-support.png)

*Decision Support, figure 3, page 8.* [Compare design choices](wiki/mappings/clinical-cui-react.md#decision-support-availability)

</div>

</div>

<div class="cui-credit" markdown="1">

Figures © 2013 Health and Social Care Information Centre. Contains public sector information licensed under the [Open Government Licence v3.0](https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/). React controls © 2026 Gabe Rijpma, [Apache 2.0](wiki/source-notes/clinical-cui.md#source-and-licences).

</div>

[See ten React screens](wiki/source-notes/clinical-cui.md#worked-screens) · [Browse the archived figures](wiki/source-notes/nhs-cui-restoration.md#guide-illustrations) · [View Microsoft’s original examples](wiki/overview/viewable-ui-examples.md#wiki-ui-preview-gallery)

## Read the evidence

- [Explore the knowledge graph](zensical/graph/index.md) to see which guidance pages and sources connect.

- [Compare three React controls](wiki/mappings/clinical-cui-react.md) with the historical patient banner, medication line and decision support guides.
- [Find an NHS edition](derived/inventories/cui-repository-comparison.md) or check how the [restoration](wiki/source-notes/nhs-cui-restoration.md) relates to [Clinical CUI](wiki/source-notes/clinical-cui.md).
- [Trace a claim](wiki/evidence-matrix.md) to the [source register](wiki/sources.md) and see [what remains uncertain](wiki/validation-queue.md).
- [Browse the portable knowledge bundle](wiki/index.md) or use the [agent guide](wiki/llm-wiki.md) to maintain it.

## Core
- [README](README.md) — repository purpose and starter framing
- [AGENTS](AGENTS.md) — repository working rules
- [Log](log.md) — append-only chronology of work

## Microsoft Health (MSH)<br>Common User Interface (CUI)
- [MSH CUI](wiki/overview/health-cui-overview.md) — what the programme was, what the repo contains, and why it matters now
- [History and Context](wiki/overview/history-and-context.md) — dated timeline and programme framing
- [Adoption, Retirement, and Afterlife](wiki/overview/adoption-retirement-and-afterlife.md) — what evidence exists for uptake, why the standards were retired, and what survived
- [Viewable UI Examples](wiki/overview/viewable-ui-examples.md) — what can still be opened locally now, from static visuals to sample pages and demonstrator remnants
- [Archive Limits and Dead Ends](wiki/overview/archive-limits-and-dead-ends.md) — what recovery paths were tried, what failed, and why
- [Research Scope Status](wiki/overview/research-scope-status.md) — whether the historical discovery phase is now exhausted enough to move on
- [Chronology](wiki/chronology/health-cui-chronology.md) — compact event table

## Companion Knowledge Spaces
- [Companion Web App Stack](wiki/companion-web-app-stack/README.md) — modern web/PWA stack guidance informed by, but separate from, the primary Health CUI corpus
- [Offline-first PWA Stack Recommendation](wiki/companion-web-app-stack/offline-first-pwa-stack-recommendation.md) — reasoned stack and storage approach for Edge, WebView2, offline-first use, and clinical UI libraries
- [ADR: EHR UI Stack Baseline](wiki/companion-web-app-stack/ehr-ui-stack-adr.md) — chosen baseline stack, first prototype scope, and CUI-informed consultation capture assessment
- [Prototype Vertical Slice Spec](wiki/companion-web-app-stack/prototype-vertical-slice-spec.md) — buildable first-slice specification for consultation capture, patient context, offline drafts, alerts, medication review, and visible table state
- [EHR Prototype Spacing Governance](wiki/companion-web-app-stack/ehr-prototype-spacing-governance.md) — diagnosis and governance approach for spacing, density, design tokens, and visual review tooling
- [Inline Clinical Coding For Consultations](wiki/companion-web-app-stack/inline-clinical-coding-for-consultations.md) — UK-oriented approach to SNOMED/dm+d-backed coded content in consultation and history workflows
- [DESIGN.md UI Standard](wiki/companion-web-app-stack/design-md-ui-standard.md) — app-local agent-readable UI standard for the EHR prototype

## Modern Equivalents
- [Modern Equivalents](wiki/modern-equivalents/README.md) — current sources similar or adjacent to Health CUI, clearly separated from the historical corpus
- [NHS Design Systems and Clinical Safety](wiki/modern-equivalents/nhs-design-systems-and-clinical-safety.md) — current NHS service/design-system guidance, NHS App patterns, and DCB0129/DCB0160 safety context
- [Interoperability and Clinical Workflow Standards](wiki/modern-equivalents/interoperability-and-clinical-workflow-standards.md) — SMART App Launch and CDS Hooks as modern EHR workflow-interface equivalents
- [Open Clinical UI Systems](wiki/modern-equivalents/open-clinical-ui-systems.md) — openEHR and OpenMRS 3 as model-driven and open-source EHR implementation analogues
- [Modern Equivalence Matrix](wiki/modern-equivalents/modern-equivalence-matrix.md) — compact classification of what each modern source does and does not replace

## Prototypes
- [EHR PWA Prototype](prototypes/ehr-pwa/README.md) — React/Vite offline-first EHR vertical slice with Dexie draft persistence and Playwright offline recovery test
- [EHR shadcn PWA Prototype V2](prototypes/ehr-shadcn-pwa/README.md) — clean shadcn-native consultation capture prototype built from the V1 layout and clinical-contract lessons

## Concepts
- [Design Guidance](wiki/concepts/design-guidance.md) — shape and scope of the historical guidance corpus
- [Toolkit Controls](wiki/concepts/toolkit-controls.md) — what the localized toolkit source contains
- [Patient Safety](wiki/concepts/patient-safety.md) — safety framing and recurring risk themes
- [User-Centred Design](wiki/concepts/user-centred-design.md) — research and validation model behind the programme

## Guidance Domains
- [Patient Identification](wiki/guidance-domains/patient-identification.md) — banners, names, identifiers, deceased-patient handling
- [Medication](wiki/guidance-domains/medication.md) — medication line, list, administration, prescribing themes
- [Alerts and Decision Support](wiki/guidance-domains/alerts-and-decision-support.md) — prioritization, interruption, and DSS status
- [Layout and Navigation](wiki/guidance-domains/layout-navigation.md) — filtering, sorting, search, and state visibility

## Entities
- [Formal CUI Standards Family](wiki/entities/formal-cui-standards-family.md) — the nine formal demographic/date-time standards separated from the broader guidance corpus
- [Standards To Guidance Crosswalk](wiki/entities/standards-to-guidance-crosswalk.md) — where formal ISB standards stop and broader advisory guidance continues
- [Supplier Adoption Evidence Matrix](wiki/entities/supplier-adoption-evidence-matrix.md) — structured read of what is proven, likely, or merely claimed across suppliers and deployments
- [Patient Context Patterns](wiki/entities/patient-context-patterns.md) — structured inventory of banner and patient-context patterns
- [Patient Context Rules](wiki/entities/patient-context-rules.md) — source-exact historical rules for safe patient context
- [Single Patient Record Workflow](wiki/entities/single-patient-record-workflow.md) — workflow synthesis for persistent patient context across modules
- [Medication Patterns](wiki/entities/medication-patterns.md) — structured inventory of medication-display and prescribing interaction patterns
- [Medication And Prescribing Rules](wiki/entities/medication-and-prescribing-rules.md) — source-exact rules for medication rendering and prescribing flows
- [Medication Review And Prescribing Workflow](wiki/entities/medication-review-and-prescribing-workflow.md) — workflow synthesis for search, review, selection, and authorization
- [Alerting And Decision Support Patterns](wiki/entities/alerting-and-decision-support-patterns.md) — grouped alert/status/recommendation patterns
- [Decision Support Rules](wiki/entities/decision-support-rules.md) — source-exact rules for alert grouping and DSS visibility
- [Alert Review And Decision Support Workflow](wiki/entities/alert-review-and-decision-support-workflow.md) — workflow synthesis for capability state, grouped review, and escalation
- [Clinical Data Manipulation Patterns](wiki/entities/clinical-data-manipulation-patterns.md) — safe filter/sort/group patterns for dense clinical data
- [Clinical Data State Rules](wiki/entities/clinical-data-state-rules.md) — source-exact rules for filtered, sorted, and grouped views
- [Clinical Data Review Workflow](wiki/entities/clinical-data-review-workflow.md) — workflow synthesis for transformed-data visibility and reset paths
- [Patient Banner Checklist](wiki/entities/patient-banner-checklist.md) — implementation/review checklist for patient-context shells
- [Medication Line Checklist](wiki/entities/medication-line-checklist.md) — implementation/review checklist for medication rows and previews
- [Alerting Checklist](wiki/entities/alerting-checklist.md) — implementation/review checklist for alerts and DSS status
- [Clinical Table State Checklist](wiki/entities/clinical-table-state-checklist.md) — implementation/review checklist for filtered/grouped/sorted views

## Controls
- [Toolkit Control Inventory](wiki/controls/toolkit-control-inventory.md) — human-oriented inventory of major toolkit control families

## Mappings
- [Health CUI to Modern Web UI](wiki/mappings/health-cui-to-modern-web-ui.md) — high-level reinterpretation for current clinician-facing apps
- [Health CUI to React / Radix / shadcn](wiki/mappings/health-cui-to-react-radix-shadcn.md) — implementation-oriented mapping for modern component stacks
- [Health CUI to Design System Principles](wiki/mappings/health-cui-to-design-system-principles.md) — governance and system-level lessons
- [Health CUI to Design Tokens](wiki/mappings/health-cui-to-design-tokens.md) — token candidates grounded in safety-relevant distinctions
- [Health CUI to Component Contracts](wiki/mappings/health-cui-to-component-contracts.md) — domain-specific component responsibilities for modern systems
- [Health CUI to Page Templates](wiki/mappings/health-cui-to-page-templates.md) — recurring clinician-facing work surfaces translated into modern templates
- [Health CUI to Governance Rules](wiki/mappings/health-cui-to-governance-rules.md) — practical review and governance rules for current design-system work
- [Current Relevance Matrix](wiki/mappings/current-relevance-matrix.md) — what to keep, reinterpret, or treat as historical only

## Source Notes
- [NHS guidance editions](wiki/source-notes/nhs-cui-restored-guidance.md) — selection, attribution and edition differences
- [NHS CUI restoration](wiki/source-notes/nhs-cui-restoration.md) — illustrated archive, duplicate downloads and quick guides
- [Clinical CUI](wiki/source-notes/clinical-cui.md) — React library, source manifest and documentation limits
- [Toolkit mirror](wiki/source-notes/toolkit-mirror-mscui.md) — local source-code mirror provenance
- [Bundled design-guidance corpus](wiki/source-notes/bundled-design-guidance-corpus.md) — primary PDF corpus provenance
- [Microsoft launch 2007](wiki/source-notes/microsoft-health-cui-launch-2007.md) — launch chronology
- [Microsoft v1.3 2008](wiki/source-notes/microsoft-health-cui-v1-3-2008.md) — roadmap and platform-shift chronology
- [NHS deprecation notice 2019](wiki/source-notes/nhs-digital-cui-deprecation-notice-2019.md) — current cautionary context
- [Archived guidance page 2016](wiki/source-notes/nhs-archived-user-interface-guidance-2016.md) — recovered NHS guidance index and download provenance
- [ISB CUI archive 2015](wiki/source-notes/cui-isb-archive-2015.md) — standards-family and compliance provenance
- [Programme site archive 2012](wiki/source-notes/cui-programme-site-archive-2012.md) — historical programme framing and portal/distribution context
- [ISB 1500-1508 archive branch](wiki/source-notes/isb-1500-1508-archive-branch.md) — recovered standard pages, documentation pages, and DSCN releases
- [CUI CAPS compliance artefacts](wiki/source-notes/cui-caps-compliance-artefacts.md) — compliance pack and checklist provenance
- [CUI distribution guide](wiki/source-notes/cui-distribution-mechanism-user-guide.md) — historical distribution and support mechanism context
- [CodePlex Archive MSCUI](wiki/source-notes/codeplex-archive-mscui.md) — recovered release history, package names, and license publication
- [EMIS commitment 2007](wiki/source-notes/emis-commitment-2007.md) — early supplier adoption evidence
- [Digital Health CUI launch and limited NHS adoption 2007](wiki/source-notes/digital-health-cui-launch-2007.md) — launch-era evidence that uptake was still limited
- [System C Medway Sigma adoption](wiki/source-notes/system-c-medway-sigma-cui-adoption.md) — stronger product-line and trust deployment evidence
- [EMIS, CareWorks, and iLink 2009](wiki/source-notes/emis-careworks-and-ilink-2009.md) — later supplier and partner-recognition evidence
- [Indra Valencia / ABUCASIS 2012](wiki/source-notes/indra-valencia-abucasis-2012.md) — evidence of Valencia adaptation of CUI principles
- [Patient Journey Demonstrator 2008](wiki/source-notes/patient-journey-demonstrator-2008.md) — exemplar implementation evidence
- [Showcase and Demonstrators Remnants](wiki/source-notes/showcase-and-demonstrators-remnants.md) — surviving local evidence of the showcase branch and demonstrator names
- [HCI modelling 2024](wiki/source-notes/hci-modelling-cui-and-nhs-design-system-2024.md) — recent evidence combining CUI and the NHS Design System
- [Civica Care Records CUI reference](wiki/source-notes/civica-care-records-cui-reference.md) — current product-page evidence of CUI afterlife
- [NHS follow-on CUI references 2015](wiki/source-notes/nhs-follow-on-cui-references-2015.md) — downstream NHS requirements still invoking CUI
- [Patient Banner note](wiki/source-notes/design-guidance-patient-banner.md) — source-focused note for the banner guidance
- [Medication Line note](wiki/source-notes/design-guidance-medication-line.md) — source-focused note for medication rendering rules
- [Search and Prescribe note](wiki/source-notes/design-guidance-search-and-prescribe.md) — source-focused note for prescribing interaction guidance
- [DESIGN.md format note](wiki/source-notes/design-md-format-specification.md) — source note for the modern agent-readable design-system format used by the prototype
- [Modern equivalents source set 2026](wiki/source-notes/modern-equivalents-source-set-2026.md) — provenance for current NHS, HL7, openEHR, OpenMRS, and VA.gov comparison sources
- [Decision Support exploration note](wiki/source-notes/design-guidance-exploration-decision-support.md) — source-focused note for alerting/DSS exploration
- [Filtering Sorting and Grouping note](wiki/source-notes/design-guidance-filtering-sorting-and-grouping.md) — source-focused note for dense-data state handling

## Derived
- [Source inventory](derived/inventories/source-inventory.md) — all discovered and tracked sources in first pass
- [Guidance document inventory](derived/inventories/guidance-document-inventory.md) — primary guidance PDFs and crib sheets
- [Archive support inventory](derived/inventories/archive-support-inventory.md) — standards/compliance/programme archive artefacts and derivative coverage
- [Reference context inventory](derived/inventories/reference-context-inventory.md) — secondary adoption, retirement, and afterlife evidence plus derivative coverage
- [Patient identification ZIP inventory](derived/inventories/patident-zip-inventory.md) — contents of the recovered patient-identification bundle
- `raw/metadata/nhs-archived-guidance-2016.json` — structured metadata for newly localized archive-only downloads
- `raw/metadata/isb-1500-1508-archive-branch.json` — structured metadata for recovered standards/compliance branch
- `raw/metadata/cui-programme-distribution-archive.json` — structured metadata for programme distribution/support artefacts
- `raw/metadata/secondary-adoption-and-afterlife-sources.json` — structured metadata for later adoption, retirement, and afterlife evidence
- `raw/metadata/modern-equivalents-source-set-2026.json` — structured metadata for current comparison sources in the modern equivalents area
- [Toolkit file inventory](derived/inventories/toolkit-file-inventory.md) — major files and modules in the toolkit mirror
- `derived/extracted-text/design-guidance/` — machine text extraction of localized PDFs
- `derived/normalized-markdown/design-guidance/` — cleaned markdown wrappers around extracted text
- `derived/extracted-text/archive-support/` — extracted text for standards pages, DSCNs, compliance artefacts, and programme support docs
- `derived/normalized-markdown/archive-support/` — normalized markdown wrappers for the archive-support branch
- `derived/extracted-text/reference-context/` — extracted text for CodePlex, adoption, afterlife, and later NHS-reference sources
- `derived/normalized-markdown/reference-context/` — normalized markdown wrappers for the reference-context branch

## Raw Corpus
- `raw/sources/toolkit/mscui/` — immutable toolkit mirror
- `raw/sources/design-guidance/` — localized design-guidance PDFs, crib sheets, archive-only QIGs, and recovered supporting artefacts
- `raw/sources/references/` — release metadata and archival context pages
- `raw/sources/references/modern-equivalents/` — localized current comparison sources for the modern equivalents wiki area
- `raw/sources/references/nhs-archives/isb-standards/` — archived ISB standard pages, documentation pages, and DSCN PDFs
- `raw/manifests/design-guidance-manifest.json` — machine-readable source manifest
