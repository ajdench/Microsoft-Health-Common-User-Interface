"""Build the gallery crosswalk from reviewed matches to local historical sources.

Usage: python3 tools/cui-guidance/build.py [--check]

A direct match concerns the design pattern, including exploratory work. It does
not imply conformance. Related matches identify a narrower point of comparison.
An extension has no specific match identified in the reviewed collection.
Pages are physical, one-based PDF pages, including the cover. Use the form-feed
boundaries in the original text extraction, not pagination in the web reader.
"""
import argparse
import json
import re
from functools import lru_cache
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
CATALOGUE = ROOT / "tools/clinical-cui-demo/catalogue.json"
OUTPUT = Path(__file__).with_name("guidance.json")

# Keys distinguish documents in which rule codes can overlap, e.g. ADR-0001.
GUIDES = {
    "address": "address-input-and-display",
    "forms": "clinical-noting-in-forms-admissions-clerking",
    "dates": "date-and-time-input",
    "date": "date-display",
    "risks": "displaying-adverse-drug-reaction-risks",
    "graphs": "displaying-graphs-and-tables",
    "administration": "drug-administration",
    "abbreviations": "exploration-abbreviations-and-acronyms",
    "alerts": "exploration-alert-symbol-design",
    "decisions": "exploration-decision-support",
    "icons": "exploration-icons-and-symbology",
    "filters": "filtering-sorting-and-grouping",
    "line": "medication-line",
    "medicines": "medications-list",
    "micro": "micro-patient-banner",
    "banner": "patient-banner",
    "number": "patient-identification-number-input-and-display",
    "patients": "patient-list-view",
    "name": "patient-name-input-and-display",
    "recording": "recording-adverse-drug-reaction-risks",
    "prescribing": "search-and-prescribe",
    "gender": "sex-and-current-gender-input-and-display",
    "phone": "telephone-number-input-and-display",
    "coded": "terminology-display-standards-for-coded-information",
    "elaboration": "terminology-elaboration",
    "matching": "terminology-matching",
    "time": "time-display",
    "timeline": "timeline-view",
}
GROUNDWORK = {
    "statements": "display-of-clinical-statements",
    "templates": "noting-using-templates",
    "truncation": "truncation-of-clinical-terms",
}
NHS = {
    "shortcuts": "keyshorts",
    "pathways": "carepathways",
    "graphics": "notinggraphics",
    "handover": "cuidesignguide",
}
# The wiki registers these five individually within the toolkit bundle.
INDIVIDUAL = {
    "decisions": "SRC-017",
    "filters": "SRC-018",
    "line": "SRC-019",
    "banner": "SRC-020",
    "prescribing": "SRC-021",
}

# Each row identifies exported names, document, PDF page, page reference and
# an editorial summary. Keep the scope of an observation within that reference.
DIRECT = [
    # Identity and contact details
    ("PatientBanner", "banner", 10, "PAB-0006",
     "The five sections in the lower part of the patient banner expand and collapse together."),
    ("MicroPatientBanner", "micro", 12, "MPB-0005",
     "The compact banner omits clinical information to keep the focus on identity."),
    ("LabelledValue", "banner", 16, "PAB-0044",
     "The banner uses different text styles for labels and their values."),
    ("PatientNameDisplay", "name", 9, "NID-0001",
     "Upper case distinguishes the family name from the given name."),
    ("PatientNameInput", "name", 19, "NID-0026",
     "The form accepts the given name as free text."),
    ("NhsNumberDisplay", "number", 7, "NUM-0002",
     "Spaces divide the ten digits of an NHS number into groups of three, three and four."),
    ("NhsNumberInput", "number", 10, "NUM-0010",
     "The user enters the whole NHS number in one field."),
    ("GenderDisplay", "gender", 9, "CGS-0007",
     "The historical guide uses the label ‘Current Gender’ for the displayed value."),
    ("SexGenderInput", "gender", 8, "CGS-0001",
     "The historical guide labels the gender input ‘Current Gender’."),
    ("AddressDisplay", "address", 8, "ADR-0001",
     "A comma and a space separate address elements in a horizontal display."),
    ("AddressInput", "address", 15, "ADR-0011",
     "The guide sets out the order of fields for a UK address."),
    ("TelephoneNumberDisplay", "phone", 9, "TID-0001",
     "The domestic display of a UK number omits the UK country code."),
    ("TelephoneNumberInput", "phone", 15, "TID-0012",
     "The field accepts a phone number with or without formatting."),
    # Date and time. The plus sign belongs to the original rule codes.
    ("DateDisplay", "date", 7, "D+Ta-0002",
     "The date uses letters for the month so the reader can distinguish it from the day."),
    ("TimeDisplay", "time", 8, "D+Tb-0001",
     "The guide uses the 24-hour clock for time of day."),
    ("DateTimeDisplay", "time", 8, "D+Tb-0008",
     "A space separates the date from the time."),
    ("DurationDisplay", "time", 11, "D+Tb-0017",
     "The duration display identifies the units of elapsed time."),
    ("TimeRangeDisplay", "time", 8, "D+Tb-0013",
     "The display places the two labelled times of a range together."),
    ("DateInput", "dates", 9, "D+Tc-0002",
     "A user can type a date or select it from a calendar."),
    ("CalendarPicker", "dates", 11, "D+Tc-0010",
     "A calendar icon identifies the control that opens the date picker."),
    ("DisambiguationPrompt", "dates", 19, "D+Tc-0038",
     "The prompt lets the user resolve an entry with more than one interpretation."),
    ("TimeInput", "dates", 14, "D+Tc-0023",
     "Users can edit the parts of a time separately."),
    ("DurationInput", "dates", 17, "D+Tc-0032",
     "A duration can use a single unit or a combination of units."),
    # Forms and noting
    ("TextInput FormField", "forms", 24, "CNA-0440",
     "Each field has a label that identifies the information to enter."),
    ("TextArea", "forms", 59, "CNA-1770",
     "Text wraps inside the field so that the user does not need to scroll horizontally."),
    ("Select", "forms", 66, "CNA-2040",
     "The choices in a drop-down list follow a logical order."),
    ("Combobox", "forms", 23, "CNA-0340",
     "The control tells the user when no item matches the entry."),
    ("Checkbox", "forms", 66, "CNA-1950",
     "The meaning of an unchecked box is the clear opposite of its checked state."),
    ("CheckboxGroup ClinicalCheckboxGroup", "forms", 66, "CNA-1970",
     "Each check box offers an independent choice unless the display makes dependencies clear."),
    ("RadioGroup ClinicalRadioGroup", "forms", 65, "CNA-1890",
     "Related radio buttons appear together in a logical order."),
    ("RequiredFieldIndicator RequiredKey", "forms", 42, "CNA-1080",
     "A red asterisk identifies a required field."),
    ("MissedRequiredFieldsPanel", "forms", 43, "CNA-1140",
     "The form identifies required fields the user has missed."),
    ("RevealSection", "forms", 33, "CNA-0830",
     "The form reveals a subset of fields when they become relevant."),
    ("PreviousValuesPopover", "forms", 47, "CNA-1260",
     "The user can see recent values when a field receives focus."),
    ("CalculatedValue", "forms", 52, "CNA-1480",
     "The display distinguishes calculated values from values the user entered."),
    ("OutOfRangeMarker", "forms", 54, "CNA-1610",
     "The example uses a red circle to mark an input outside the indicated range."),
    ("NoteEntryList", "forms", 17, "CNA-0040",
     "Selecting a note entry reveals its associated fields."),
    ("NaturalDateInput", "forms", 25, "CNA-0520",
     "The form can capture a duration as well as a calendar date."),
    ("FreeTextAnnotation", "forms", 59, "CNA-1680",
     "Free text lets users qualify a choice from a fixed set."),
    ("TerminologySearch", "forms", 17, "CNA-0010",
     "The user can look up clinical phrases that match the text entered."),
    # Medication and adverse drug reactions
    ("MedicationLine", "line", 13, "MEDi-013",
     "When both names appear, the generic name precedes the brand name."),
    ("MedicationsList", "medicines", 19, "MEDv-020",
     "Each medication occupies its own row in the list."),
    ("MedicationActionSummaryDialog", "medicines", 64, "MEDv-203",
     "A summary shows the selected medications before the user acts on them together."),
    ("DrugSearch", "prescribing", 73, "MSP-0690",
     "The list aligns each shortcut with the search result it selects."),
    ("PrescriptionForm", "prescribing", 126, "MSP-1450",
     "A wide form can arrange the prescription fields as a sentence."),
    ("PrescriptionPreview", "prescribing", 186, "MSP-2190",
     "The preview includes all the values the user has defined."),
    ("CascadeSelector", "prescribing", 85, "MSP-0850",
     "After drug selection, cascading lists offer the next set of choices."),
    ("SelectionTrail", "prescribing", 106, "MSP-1060",
     "The selection trail remains visible after the last choice in the cascading lists."),
    ("TemplatePrescriptionList", "prescribing", 109, "MSP-1110",
     "The guide shows prescription templates in a list without column headings."),
    ("TemplateReopenControl", "prescribing", 115, "MSP-1260",
     "A user can reopen the template list after making a choice."),
    ("QuickList", "prescribing", 30, "MSP-0060",
     "A short list makes a predefined set of drugs available for selection."),
    ("PrescriptionDetailForm", "prescribing", 133, "MSP-1550",
     "The drug name stays visible as the user scrolls through the form."),
    ("DrugAdministrationChart", "administration", 26, "MEDa-0001",
     "Each drug has a separate entry on the administration chart."),
    ("AdministrationEventIcon", "administration", 56, "MEDa-0066",
     "A small set of chart symbols distinguishes administration events."),
    ("AdministrationRecordingForm", "administration", 102, "MEDa-0195",
     "The selected administration status determines which fields the form shows."),
    ("NilByMouthBanner", "administration", 90, "MEDa-0163",
     "The nil by mouth indication extends across the top of the chart."),
    ("InfusionDetailView", "administration", 89, "MEDa-0160",
     "For drugs given over a significant period, the guide places recording controls in the detailed view."),
    ("DayNavigator", "administration", 42, "MEDa-0033",
     "The previous and next controls move the chart by one day."),
    ("AdrRecordingDialog", "recording", 22, "RAD-0020",
     "The window title identifies the task of recording an adverse drug reaction risk."),
    ("AdrSummaryList", "recording", 20, "RAD-0010",
     "The summary provides a way to start recording a new risk."),
    ("AdrDetailsView", "recording", 47, "RAD-0680.1",
     "The details view gives access to the control for removing a risk entry."),
    ("AdrRiskList", "risks", 12, "ADR-0005",
     "The summary places the causative agent in the leftmost column."),
    # Lists, graphs and tables
    ("SortIndicator", "filters", 41, "FSG-0099",
     "An indicator in the column heading identifies the sort order."),
    ("FilterNotification", "filters", 33, "FSG-0070",
     "A prominent notice shows that a filter limits the visible data."),
    ("HeaderCellFilter", "filters", 18, "FSG-0012",
     "The header of an attribute can contain a filter for one criterion."),
    ("DataToolbar DataTable", "filters", 15, "FSG-0001",
     "The toolbar places the filter, sort and group controls in that order."),
    ("FilterDialog", "filters", 18, "FSG-0008",
     "The dialog title names the table to which the filter applies."),
    ("SortDialog", "filters", 35, "FSG-0076",
     "Users can select one or more attributes to sort the list."),
    ("PatientList", "patients", 16, "PAL-0010",
     "The patient list header stays visible whenever the list is on screen."),
    ("PatientIdentificationCell", "patients", 35, "PAL-0450",
     "The cell presents the patient’s name, date of birth and identifier in sequence."),
    ("ColumnChooser", "patients", 45, "PAL-0710",
     "The user can select the columns to show in the patient list."),
    ("UpdateMarker", "patients", 51, "PAL-0880",
     "A marker identifies the cell whose value has changed."),
    ("SubList", "patients", 31, "PAL-0400",
     "Dividers between entries in a sublist are less prominent than those between patient rows."),
    ("HistoricalSnapshotBanner", "patients", 56, "PAL-1020",
     "The patient list makes clear when the user is viewing historical data."),
    ("GraphThumbnail", "graphs", 15, "GTAB-079",
     "A thumbnail provides an overview that includes data outside the visible range."),
    ("ObservationTable", "graphs", 19, "GTAB-188",
     "In a table with time across the columns, the most recent values appear on the right."),
    ("ObservationGraph", "graphs", 12, "GTAB-001",
     "The graph plots observations as points at the times of measurement."),
    ("GraphStack", "graphs", 17, "GTAB-146",
     "The left axes of stacked graphs line up vertically."),
    ("TimelineView", "timeline", 16, "TLN-0010",
     "The timeline groups the controls for navigation together."),
    ("LineChart", "graphs", 12, "GTAB-002",
     "Each series uses a distinct combination of colour and symbol."),
    # Terminology
    ("EncodableTextEditor", "coded", 8, "§ 2.1.1.1",
     "The editor identifies text that can be associated with a clinical code."),
    ("SuggestedMatchList", "coded", 13, "§ 2.1.2.1",
     "The display gives each suggested match a distinct visual boundary."),
    ("ConceptFlyout", "matching", 37, "§ 2.3.1.1",
     "The fly-out can show the fully specified concept name and identify a synonym match."),
    ("SingleConceptEncoder", "matching", 20, "§ 2.2.2.1",
     "The single-concept approach separates the input field from its matching results."),
    ("SpellCheckPopover", "matching", 26, "§ 2.2.4.1",
     "The editor flags words absent from both the dictionary and the terminology."),
    ("ShorthandResolver", "matching", 29, "§ 2.2.5.1",
     "The guide considers a limited vocabulary of clinical shorthand."),
    ("SubsetFilterControl", "matching", 66, "§ 2.4.1.1",
     "The user can adjust which terminology subsets contribute matches."),
    ("HierarchyBrowserDialog", "matching", 73, "§ 2.5.1.1",
     "The browser lets the user navigate the hierarchy of related concepts."),
    ("NoMatchReport", "matching", 47, "Figure 37",
     "The figure shows two ways to start a report when a term has no match."),
    ("MandatoryQualifierSelect", "elaboration", 27, "§ 2.2.3.1",
     "Confirmation remains unavailable until the user supplies the required qualifier."),
    ("MeasuredValueInput", "elaboration", 35, "§ 2.3.2.1",
     "The entry control prompts for a measured value associated with a concept."),
    ("AxisModifierWarning", "elaboration", 23, "§ 2.2.2.1",
     "The guide considers how to flag negation in free text during coding."),
    # Explorations, distinct from published rules
    ("DecisionSupportStatusIndicator", "decisions", 11, "§ 2.1.2.1",
     "The exploration uses a chevron to reveal the status of individual services."),
    ("DecisionSupportChangeToast", "decisions", 10, "Figure 4",
     "The exploration shows a pop-up when the status of a decision support service changes."),
    ("AlertContainer", "decisions", 26, "Figure 20",
     "The example groups alerts by status and shows newer alerts first."),
    ("AlertItem", "decisions", 23, "Figure 18",
     "The example opens high-priority alerts and initially collapses other alerts."),
    ("AlertIndicator", "decisions", 23, "§ 2.4.1.2",
     "The exploration uses icons to distinguish alert states."),
    ("InformationWindow", "decisions", 14, "§ 2.2.1.2",
     "The example opens the summary tab before the user explores the details."),
    ("PreferenceIcon", "decisions", 19, "§ 2.3.1.1",
     "The exploration assigns a distinct icon to each preference rating."),
    ("PreferenceChoiceList", "decisions", 18, "§ 2.3.1",
     "The example places each rating icon to the left of its option."),
    ("Icon IconButton", "icons", 7, "§ 2.1.5.1",
     "The exploration pairs an icon with explanatory text that the user can see or access."),
    ("IconToolbar", "icons", 11, "§ 2.2.6.1",
     "The exploration groups toolbar icons by task."),
    ("AlertSymbol", "alerts", 18, "§ 7.4.1",
     "The exploration considers a yellow triangle as a warning symbol."),
    ("Abbreviation", "abbreviations", 7, "§ 3.2",
     "The exploration considers how to avoid abbreviations or explain their meaning."),
    ("AbbreviationCheckedTextArea", "abbreviations", 6, "§ 3.1.1",
     "The exploration suggests warning authors about potentially dangerous abbreviations."),
    ("TruncatedText ClinicalTermList", "truncation", 19, "Slide 19",
     "The exploration treats truncation of clinical terms as a last resort."),
    ("ClinicalStatement", "statements", 9, "Slide 9",
     "One design in the exploration combines coded clinical terms with free text in a single statement."),
    ("StatementList", "statements", 49, "Slide 49",
     "The exploration places context such as a family history heading before the clinical statement."),
    ("TemplateSearch", "templates", 17, "Slide 17",
     "The exploration updates template matches as the user types."),
    ("SectionSearch", "templates", 31, "Slide 31",
     "The example orders sections by similarity to the search text."),
    ("TemplateBrowseTree", "templates", 70, "Slide 70",
     "The exploration lets users browse for templates as well as search for them."),
    ("TemplateSuggestionsPanel", "templates", 53, "Slide 53",
     "The exploration keeps suggestions clear of the area where the user writes notes."),
    ("TemplateTriggerText", "templates", 62, "Slide 62",
     "The example uses text in a note to suggest a template."),
    ("RepeatableFieldGroup", "templates", 77, "Slide 77",
     "The exploration shows how a template can capture repeated measurements."),
    ("SectionOrderToggle", "templates", 86, "Slide 86",
     "The exploration compares a standard section order with the order in which users add sections."),
    # Additional documents in the NHS archive, outside the Microsoft PDF bundle
    ("ShortcutProvider", "shortcuts", 8, "§ 2.2.4.1",
     "The NHS guide describes the risk of assigning conflicting functions to the same keys."),
    ("KeyboardShortcutList", "shortcuts", 35, "§ 5.8.2",
     "The NHS guide calls for documentation that helps users learn and remember available shortcuts."),
    ("HandoverTaskList", "handover", 2, "RID 8",
     "The NHS handover requirements include a view of the patients and tasks assigned to a user."),
    ("HandshakeDialog", "handover", 3, "RID 20",
     "The NHS handover requirements call for a record of the handover and the transfer of responsibility."),
    ("AnnotatedGraphicCanvas", "graphics", 12, "NwG-0112",
     "The NHS guide displays a toolbar when the user edits a graphic."),
    ("GraphicToolbar", "graphics", 53, "NwG-0067",
     "The NHS guide gives users controls to undo and redo changes to a graphic."),
    ("GraphicPicker", "graphics", 33, "NwG-0024",
     "The NHS guide offers a short list of graphics for selection."),
    ("CarePathwayStack", "pathways", 16, "§ 4.4.1",
     "The conceptual wireframe stacks multiple pathways vertically with controls for each pathway."),
    ("PathwayTimeline", "pathways", 16, "§ 4.4.2",
     "The conceptual wireframe shows completed, current and future stages from left to right."),
    ("CarePathwayCycle", "pathways", 22, "§ 4.4.9",
     "The NHS model uses a circular layout to represent recurring phases of care."),
]

# Use a narrower comparison for adaptations. Do not attribute later workflows,
# regional requirements, scoring, or platform conventions to the source.
RELATED = [
    ("PatientIdentifierInput", "number", 10, "NUM-0010",
     "The guide covers single-field NHS number entry, one of the identifier types this control accepts."),
    ("PatientIdentifierDisplay", "number", 7, "NUM-0002",
     "The three groups of digits apply to the NHS number option only."),
    ("PartialDateOfBirthInput", "dates", 8, "§ 2.1",
     "The guide discusses partial dates and leaves it to the application to decide when to accept them."),
    ("PartialDateOfBirthDisplay", "date", 5, "§ 1.2.1",
     "The display guide covers precise dates only, so the rendering of a partial birth date is a later choice."),
    ("MhPatientBanner", "banner", 11, "PAB-0009",
     "The guide places the banner at the top of the window and the React version adds mental health details."),
    ("MhPersonRow ObservationRound LeaveCard", "patients", 35, "PAL-0450",
     "The comparison covers the order of patient identifiers within the later mental health workflow."),
    ("MeasureForm", "forms", 52, "CNA-1490",
     "The guide uses bold text for calculated values and leaves the instrument and its scoring to the application."),
    ("MeasureProfile", "graphs", 12, "GTAB-002",
     "The original graph distinguishes series with symbols and colours, while this profile compares ratings as bars."),
    ("MeasureTrend", "graphs", 15, "GTAB-070",
     "The graph guidance leaves room around a reference range and does not define bands for outcome measures."),
    ("ContactEntry", "forms", 24, "CNA-0440",
     "The comparison concerns labelled fields in a form, here adapted for a contact note."),
    ("ContactSummaryList", "patients", 28, "PAL-0320",
     "The patient list allows cell text to wrap and this component applies that pattern to a contact history."),
    ("RiskAlertItem RiskAlertList", "decisions", 23, "Figure 18",
     "The exploration shows high-priority alerts expanded and the React library adapts this idea to mental health risks."),
    ("MobilePatientHeader", "micro", 20, "MPB-0054",
     "The compact banner allows full names to wrap and the phone layout adds a condensed view."),
    ("PatientDetailsSheet", "banner", 10, "PAB-0006",
     "The original banner expands to reveal details, while the phone version uses a separate screen."),
    ("PatientSwitchGuard IdentityScanResult", "banner", 13, "§ 2.2.3",
     "The guide explains how to confirm the open record from the banner, while the additional identity checks are later features."),
    ("WorklistTaskCard", "patients", 35, "PAL-0540",
     "The list flags identical patient names and the mobile card applies that warning to a task."),
    ("Worklist", "administration", 79, "MEDa-0281",
     "The chart preserves overdue status for administration events and the worklist applies the idea to tasks across patients."),
    ("MobileMedicationsList", "medicines", 55, "MEDv-084",
     "The guide uses a drop-down list for grouping medicines, while the phone version opens a sheet."),
    ("DoseAdministrationFlow", "administration", 104, "MEDa-0239",
     "The guidance excludes future times for recorded administrations and the phone workflow adds scanning steps."),
    ("NotGivenSheet ReasonCodePicker", "administration", 76, "MEDa-0119",
     "The chart covers administration statuses and the later controls add regional reason codes."),
    ("MobileDrugAgenda", "administration", 75, "MEDa-0117",
     "The chart uses filled icons for successful administrations and the phone version arranges doses as an agenda."),
    ("TouchDateTimePicker", "dates", 9, "D+Tc-0005",
     "The original control resolves ambiguous typed dates and the touch version adds shortcuts and speech input."),
    ("VitalSignsChart ObservationKeypadEntry DictationReview", "graphs", 19, "GTAB-177",
     "The guide displays target ranges and thresholds alongside normal ranges and does not define the scoring method."),
    ("EarlyWarningScoreSummary", "forms", 56, "CNA-1640",
     "The guide asks authors to identify assumed values in incomplete scores, without defining an early warning score."),
    ("DictatedNoteReview", "coded", 8, "§ 2.1.1.1",
     "The guide identifies text suitable for coding and the React example applies this idea to a dictated note."),
    ("BarChart", "graphs", 12, "GTAB-001",
     "The guide plots observations as points in time, while the bar chart compares categories."),
    ("FactList", "banner", 16, "PAB-0044",
     "The fact list reuses the distinction between labels and values in the patient banner."),
    ("FormRow FormGrid FormGridSpan", "forms", 26, "CNA-0710",
     "The guide specifies a left-to-right, top-to-bottom tab order and leaves the grid implementation open."),
    ("Fieldset", "forms", 24, "CNA-0440",
     "The guide calls for labels on individual fields and the fieldset adds a heading for a group."),
    ("MultiSelect", "forms", 66, "CNA-1970",
     "The guide uses independent check boxes and this component shows selected options as removable chips."),
    ("Switch", "forms", 66, "CNA-1960",
     "The original on or off control is a check box and the React switch adds an explicit state label."),
    ("SearchInput", "forms", 17, "CNA-0080",
     "The guide uses a search icon in place of a search button for clinical terms and this component generalises the pattern."),
    ("Button TouchButton", "forms", 68, "CNA-2060",
     "The comparison concerns sentence case for the label and leaves button size and style open."),
    ("ListSearch SearchHighlight SearchMatchNote", "patients", 35, "PAL-0560",
     "The guide highlights similar patient names and the React search also handles approximate matches in other data."),
    ("SmartLookup", "forms", 23, "CNA-0340",
     "The guide calls for a clear indication when no term matches and the React lookup adds recent choices."),
    ("AppShell TopBar", "banner", 11, "PAB-0009",
     "The guide addresses where the patient banner sits within a window and leaves the rest of the application frame open."),
    ("Tabs", "filters", 31, "FSG-0068",
     "The guide uses tabs for categories of filtered data and the library also uses them for general navigation."),
    ("MenuButton", "filters", 15, "FSG-0004",
     "The guide uses menus as one way to reach list commands and the library supplies a general menu button."),
    ("Pagination", "patients", 28, "PAL-0360",
     "The patient list uses vertical scrolling, while this component divides administrative lists into pages."),
    ("Steps", "prescribing", 120, "MSP-1440",
     "The guide limits navigation controls between prescription forms and the React tracker separately shows progress."),
    ("Panel", "medicines", 56, "MEDv-191",
     "The guide opens medication groups by default and the library also offers a general collapsible panel."),
    ("Dialog Drawer", "filters", 18, "FSG-0015",
     "The comparison concerns fitting a filter dialog on the screen and does not specify a general overlay design."),
    ("Toast ToastProvider", "decisions", 10, "Figure 4",
     "The exploration shows a service status pop-up and the library extends the idea to a stack of brief notices."),
    ("SortableList", "graphs", 18, "GTAB-151",
     "The guide allows users to reorder stacked graphs and the React component generalises reordering to lists."),
]

EXTENSIONS = [
    ("ClinicalLocaleProvider", "The React provider supplies regional settings and the facility time zone to other controls."),
    ("VisuallyHidden", "The React helper keeps text available to assistive technology when it is hidden from view."),
    ("ChiDisplay ChiInput", "The library adds the format and checks for Scotland’s Community Health Index number."),
    ("IhiDisplay IhiInput", "The library adds the Australian Individual Healthcare Identifier and its format checks."),
    ("DvaNumberInput", "The React field accepts Australian Department of Veterans’ Affairs file numbers."),
    ("HpiNumberDisplay", "The component displays Australian and New Zealand provider identifiers."),
    ("MedicareNumberDisplay MedicareNumberInput", "The library pairs an Australian Medicare card number with an individual reference number."),
    ("NhiDisplay NhiInput", "The library adds the formats used for New Zealand National Health Index numbers."),
    ("MyHealthRecordStatus", "The control shows the current access state for Australia’s My Health Record."),
    ("EthnicityDisplay EthnicityInput", "The library supports recording multiple ethnicities in a New Zealand context."),
    ("IndigenousStatusDisplay IndigenousStatusInput", "The library adds the Australian Indigenous status question and displays the responses in words."),
    ("IwiInput", "The New Zealand control lets a person record more than one iwi affiliation."),
    ("MaoriDescentInput", "The New Zealand control presents the Māori descent question in English and te reo Māori."),
    ("SensitiveCharacteristicDisplay SensitiveCharacteristicInput", "The library adds region-specific questions and responses for sensitive personal characteristics."),
    ("ProtectionFlagInput", "The control marks personal details that the user records in confidence."),
    ("RestrictedContent", "The library asks for a reason before revealing a restricted section."),
    ("BreakGlassBar BreakGlassDialog", "The library adds a request for emergency access and a visible indication of the time remaining."),
    ("ConsentIndicator ConsentToShare", "These controls show consent to share information and any recorded restrictions."),
    ("CarePlanGoals", "The mental health example links a person’s goals to actions, owners and dates."),
    ("LeaveTracker", "The mental health example groups people by leave status and expected return."),
    ("LegalOrderCard LegalStatusBadge OrderCountdown", "The mental health controls present legal status, orders and deadlines supplied by the application."),
    ("ObservationLevel", "The mental health badge presents a level of engagement and observation in words."),
    ("RestrictivePracticeEpisode", "The mental health example brings together the timing and authorisation of a restrictive practice."),
    ("RiskFormulation", "The mental health example organises risk factors and protective factors into a written formulation."),
    ("SafetyPlan", "The mental health example records a safety plan in the person’s own words."),
    ("SupportPersonList", "The library lists a person’s carers, whānau and other support contacts."),
    ("ActionBar", "The mobile layout keeps the main actions together at the bottom of the screen."),
    ("BottomSheet FullScreenSheet SheetContainerProvider", "The React library provides mobile task screens and controls where they open."),
    ("ChipGroup SegmentedControl", "These touch controls show which options or modes are selected."),
    ("HoldToConfirmButton", "The React control requires a sustained press and shows the progress of the hold."),
    ("NumberPad", "The touch keypad provides large keys for digits, a decimal point and deletion."),
    ("SecondCheckField", "The mobile flow adds a field to identify a second checker by badge or staff identifier."),
    ("TypedReadBackConfirm", "The mobile flow compares a value that the user retypes with the original value."),
    ("UndoToast", "The library offers a brief opportunity to reverse an action and pause the timeout."),
    ("MobileNavBar MobileTabBar", "The library groups destinations into navigation bars for phone screens."),
    ("MobileSummary", "The phone screen combines patient identity, observations and medicines in a single summary."),
    ("SpeechEngine", "The gallery uses a scripted example of the library’s speech interface."),
    ("LiveTranscript MicButton", "The speech interface adds start and stop controls and a live view of recognised words."),
    ("DictatedObservationsCapture", "The library adds speech capture and read-back for a set of observations."),
    ("Board", "The library lets users move cards within and between columns on a board."),
    ("ScheduleGrid", "The library lets users move or resize appointments on a time grid."),
    ("DragAndDrop DragAnnouncer DragHandle DragPreview DropRefusal", "The library adds controls and feedback for dragging items and refusing invalid moves."),
    ("Breadcrumbs SideNav", "The library adds navigation through an application’s page hierarchy."),
    ("PageHeader", "The library groups a page title, supporting details and commands in a header."),
    ("Cluster Stack", "These React layout helpers arrange child elements horizontally or vertically."),
    ("CommandSearch", "The library searches multiple sources and groups results by source."),
    ("DiffTable", "The library compares versions of a record side by side and marks changed fields."),
    ("FileInput", "The React field lets the user choose files or drop them on a target."),
    ("Message", "The library presents an inline status message with a word and an icon."),
    ("EmptyState", "The library explains why a view is empty and can offer the user a next action."),
    ("ProgressBar", "The library shows progress on a task in words and with a bar."),
    ("Skeleton", "The library reserves space in the shape of the content that is loading."),
    ("StatTile", "The library combines a count or rate with a label and an optional trend."),
]


@lru_cache(maxsize=None)
def document(key):
    if key in NHS:
        stem = "nhs-archived-guidance-2016-" + NHS[key]
    elif key in GROUNDWORK:
        stem = "design-groundwork-exploration-" + GROUNDWORK[key]
    else:
        stem = "design-guidance-" + GUIDES[key]
    path = f"derived/normalized-markdown/design-guidance/{stem}.md"
    extracted = f"derived/extracted-text/design-guidance/{stem}.txt"
    markdown = (ROOT / path).read_text(encoding="utf-8")
    source = re.search(r"^- Source file: `([^`]+\.pdf)`", markdown, re.M)
    if (not source or not (ROOT / source[1]).is_file()
            or f"- Extracted text: `{extracted}`" not in markdown
            or "\n## Extracted Text\n" not in markdown):
        raise ValueError(f"Missing guide or provenance in {path}")
    pages = [" ".join(p.split()) for p in (ROOT / extracted).read_text(encoding="utf-8").split("\f")]
    heading = markdown.splitlines()[0].removeprefix("# ")
    title = heading.split(" -- ", 1)[-1].replace(" -- ", " – ")
    if key == "filters":
        title = "Filtering, Sorting and Grouping"
    if "Exploration -- " in heading:
        title += " (exploration)"
    version = re.search(r"Version\s+(\d+(?:\.\d+)+)", pages[0])[1]
    date = re.search(r"\d+ [A-Za-z]+ 20\d\d", pages[0])[0]
    # The two NHS covers dated 23 June 2015 post-date the editions. Use
    # the dated amendment history (PDF p. 2) and change record (PDF p. 39).
    if key == "graphics":
        date = re.search(r"1\.0 (\d+ [A-Za-z]+ 20\d\d) Approved first version", pages[1])[1]
    if key == "shortcuts":
        date = re.search(r"(\d+-[A-Za-z]+-20\d\d) \D+1\.0\.0\.0 Baseline", pages[38])[1].replace("-", " ")
    source_id = "SRC-032" if key in NHS else INDIVIDUAL.get(key, "SRC-010")
    return {
        "authority": "NHS CUI archive" if key in NHS else "Microsoft Health CUI",
        "title": title,
        "edition": f"v{version} · {date}",
        "path": path + "#extracted-text",
        "sourceId": source_id,
    }, pages, " ".join(markdown.split())


def citation(key, page, reference):
    doc, pages, normalized = document(key)
    if not 1 <= page <= len(pages) or not pages[page - 1]:
        raise ValueError(f"Missing page {page} in {doc['path']}")
    token = reference.removeprefix("§ ")
    if token.startswith("RID "):
        # The spreadsheet extraction begins a row with the number alone.
        token = token.removeprefix("RID ") + " Users"
    if not re.search(r"(?<![\w.])" + re.escape(token) + r"(?!\w|\.\d)", pages[page - 1]):
        raise ValueError(f"{reference} not found on page {page} in {doc['path']}")
    if token not in normalized:
        raise ValueError(f"{reference} not found in the reader text for {doc['path']}")
    return dict(doc, page=page, reference=reference)


def build():
    entries = {}
    catalogue = json.loads(CATALOGUE.read_text(encoding="utf-8"))
    names = {item["name"] for item in catalogue}
    if len(catalogue) != len(names):
        raise ValueError("Duplicate name in React catalogue")

    def add(components, **entry):
        for name in components.split():
            if name in entries:
                raise ValueError(f"Duplicate guidance classification for {name}")
            entries[name] = entry

    for status, matches in (("direct", DIRECT), ("related", RELATED)):
        for components, key, page, reference, note in matches:
            add(components, status=status, note=note, **citation(key, page, reference))
    for components, note in EXTENSIONS:
        add(components, status="extension", note=note)
    register = (ROOT / "wiki/sources.md").read_text(encoding="utf-8")
    for source_id in {item["sourceId"] for item in entries.values() if "sourceId" in item}:
        if f'id="{source_id.lower()}"' not in register:
            raise ValueError(f"Missing source anchor for {source_id} in wiki/sources.md")
    if entries.keys() != names:
        raise ValueError(f"Unclassified: {sorted(names - entries.keys())}, "
                         f"unknown: {sorted(entries.keys() - names)}")
    return entries


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true", help="Check the committed file without writing")
    args = parser.parse_args()
    data = build()
    rendered = json.dumps(data, indent=2, sort_keys=True, ensure_ascii=False) + "\n"
    if args.check:
        if not OUTPUT.exists() or OUTPUT.read_text(encoding="utf-8") != rendered:
            raise SystemExit("Stale guidance.json. Run python3 tools/cui-guidance/build.py")
    else:
        OUTPUT.write_text(rendered, encoding="utf-8")
    print(f"Checked {len(data)} catalogue entries.")
    for status in ("direct", "related", "extension"):
        print(status, sum(record["status"] == status for record in data.values()))


if __name__ == "__main__":
    main()
