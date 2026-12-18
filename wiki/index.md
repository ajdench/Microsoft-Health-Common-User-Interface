---
okf_version: "0.2"
---

# Health CUI knowledge bundle

Read the [programme overview](overview/health-cui-overview.md) for the history. The nine formal standards were deprecated in 2019. Historical priorities describe a particular edition. [SRC-033](sources.md#src-033)

## Restored guidance and React controls

Compare the [NHS CUI restoration](source-notes/nhs-cui-restoration.md) with [Clinical CUI for React](source-notes/clinical-cui.md). The library project includes 45 illustrated pages from the archive. [Explore all 264 React components](controls/clinical-cui-gallery.md) alongside historical guidance and NHS illustrations.

## Follow a design decision

- [Patient identity](guidance-domains/patient-identification.md), [medication](guidance-domains/medication.md) and [decision support](guidance-domains/alerts-and-decision-support.md).
- [Archived guidance](concepts/design-guidance.md) and [the full component index](../derived/inventories/clinical-cui-gallery.md) or [three worked comparisons](mappings/clinical-cui-react.md).
- [Toolkit controls](concepts/toolkit-controls.md) and [modern equivalents](modern-equivalents/README.md).

## From evidence to readers

This wiki keeps a single set of Markdown pages. The reading views and graph use the same links and source records.

```mermaid
%%{init: {"flowchart": {"nodeSpacing": 40}}}%%
flowchart TD
    accTitle: Health CUI evidence flow
    accDescr: Original sources inform the maintained Markdown. The reader wiki, agent guide and graph draw on the same pages.
    A[Original sources] --> B[Health CUI Markdown]
    B --> C[Human]
    B --> D[Agent]
    B --> E[Graph]
```

## Check the evidence

- Trace a claim through the [evidence matrix](evidence-matrix.md) to the [source register](sources.md).
- Review the [validation queue](validation-queue.md) and [research scope](overview/research-scope-status.md) before extending an inference.
- Use the [agent guide](llm-wiki.md) to update this bundle. The [full index](../index.md) also covers inventories and prototypes.

The Markdown under `wiki/` forms the OKF v0.2 bundle. Keep the repository alongside it for links to the original evidence, generated text and [research log](../log.md).
