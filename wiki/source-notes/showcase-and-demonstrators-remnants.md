---
type: Source note
title: "Source Note: Showcase and Demonstrators Remnants"
---

# Source Note: Showcase and Demonstrators Remnants

## Exact title
- MSCUI Sample Website Showcase pages and media readme
- Patient Journey Demonstrator placeholder page
- Telerik forum reference to `pjd.mscui.net/PrimaryCare.htm`
- GovLoop tweet archive reference to `pjd.mscui.net/default.htm`

## Original URL
- Toolkit-local showcase path derived from the localized toolkit source
- Telerik forum page: <https://www.telerik.com/forums/unable-to-connect-to-silverlight-application-on-http-www-silverlight-net-showcase-page>
- GovLoop tweet archive: <https://www.govloop.com/community/blog/feddiduknow-monthly-twitter-summary-october-2010/>

## Local file path
- `raw/sources/toolkit/mscui/Solutions/Main/Microsoft.Cui.SampleWebsite/Showcase/Demonstrators.aspx`
- `raw/sources/toolkit/mscui/Solutions/Main/Microsoft.Cui.SampleWebsite/Showcase/Media/Readme.txt`
- `raw/sources/toolkit/mscui/Solutions/Main/Microsoft.Cui.SampleWebsite/PatientJourneyDemonstrator.htm`
- `raw/sources/toolkit/mscui/Solutions/Main/Microsoft.Cui.ShowcaseControls/DemonstratorsPage.xaml`
- `raw/sources/toolkit/mscui/Solutions/Main/Microsoft.Cui.ShowcaseControls/ViewVideo.xaml.cs`
- `raw/sources/references/secondary/telerik-pjd-primarycare-reference-2010.html`
- `raw/sources/references/secondary/govloop-patient-journey-showcases-tweet-2010.html`

## Access / retrieval date
2026-04-18

## Source category
Mixed local-source and commentary / secondary analysis

## Retrieval status
Retrieved

## Trustworthiness / caveats
- The strongest evidence here is the localized toolkit source itself.
- The Telerik and GovLoop pages are only secondary corroboration that specific `pjd.mscui.net` URLs were publicly reachable.
- The actual showcase media files and live Silverlight experiences are not preserved in this repo.

## Short summary
The toolkit mirror preserves the structure of the MSCUI showcase branch even though the live site is gone. It names the demonstrators, references missing media files from `www.mscui.net/showacase/media/`, includes a placeholder for the Patient Journey Demonstrator, and shows that the Care Pathways demonstrator was also distributed as an MSI download.

## Key extractable insights
- The showcase branch contained a `Demonstrators.aspx` page and Silverlight `Microsoft.Cui.ShowcaseControls.xap`.
- The localized `Showcase/Media/Readme.txt` names these media files:
  - `MSCUI_Demonstrators_Future_Health_Care.wmv`
  - `MSCUI_Demonstrator_Care_Pathways.wmv`
  - `MSCUI_Demonstrator_Nursing_View.wmv`
  - `MSCUI_Demonstrator_Patient_Admission.wmv`
  - `MSCUI_Demonstrator_Patient_Review.wmv`
  - `MSCUI_Programme.wmv`
- `DemonstratorsPage.xaml` names the showcase experiences:
  - `Patient Journey Demonstrator`
  - `Health: Future Vision`
  - `Pediatric Secondary Care – Patient Admission`
  - `Pediatric Secondary Care – Patient Review`
  - `Secondary Care – 'Nursing Now' View`
  - `Secondary Care – Care Pathways`
- The toolkit includes a content reference to `Showcase/Download/Microsoft Health CUI Care Pathways Demonstrator.msi`.
- `PatientJourneyDemonstrator.htm` explicitly says the Patient Journey Demonstrator was not available as code download.
- `ViewVideo.xaml.cs` shows the showcase expected a separate Patient Journey Demonstrator directory or absolute URL.
- The Telerik forum captures a 2010 third-party statement that `http://pjd.mscui.net/PrimaryCare.htm` was reachable.
- The GovLoop archive captures a 2010 public share of `http://pjd.mscui.net/default.htm`.

## Should this influence modern reinterpretation?
Indirectly. This is most useful for reconstructing the programme's dissemination model and the kinds of futuristic or workflow-specific exemplars the team used, not for direct technical reuse.

## Related wiki pages
- [Patient Journey Demonstrator 2008](patient-journey-demonstrator-2008.md)
- [Adoption, Retirement, and Afterlife](../overview/adoption-retirement-and-afterlife.md)
- [Toolkit mirror](toolkit-mirror-mscui.md)

