---
version: 0.1.0-candidate
name: Health CUI wiki
description: Reading and evidence navigation in the Zensical edition of the Microsoft Health Common User Interface wiki.
colors:
  primary: "#0c599e"
  accent: "#0c599e"
  accentDark: "#004d8f"
  accentDarker: "#00437c"
  accentVisited: "#1a62a8"
  accentLight: "#3277bf"
  accentLightest: "#e9f3ff"
  accentTransparent: rgb(12 89 158 / 10%)
  accentTransparentStrong: rgb(12 89 158 / 16%)
  accentContrast: "#ffffff"
  background: "#f7fafe"
  text: "#1e2227"
  muted: "#51565c"
  border: "#7e848a"
  surface: "#ffffff"
  headerSurface: "#07569b"
  headerText: "#f6f9fc"
  headerControlSurface: "#aad2ff"
  headerControlText: "#0e1b2a"
  selectedBackground: "#d4e7fc"
  headerHover: "#96c7fe"
  headerHoverText: "#0e1b2a"
  headerPressed: "#85bcf9"
  headerPressedText: "#0e1b2a"
  darkHeaderSurface: "#07569b"
  darkHeaderText: "#f6f9fc"
  darkHeaderControlSurface: "#aad2ff"
  darkHeaderControlText: "#0e1b2a"
  darkSelectedBackground: "#2d3c4d"
  darkHeaderHover: "#96c7fe"
  darkHeaderHoverText: "#0e1b2a"
  darkHeaderPressed: "#85bcf9"
  darkHeaderPressedText: "#0e1b2a"
  tableHeader: "#e9f3ff"
  link: "#0c599e"
  conditional: "#a15c00"
  success: "#007f3b"
  warning: "#d5281b"
  darkPrimary: "#d2e7ff"
  darkAccent: "#8cc2ff"
  darkAccentDark: "#b0d5ff"
  darkAccentDarker: "#d2e7ff"
  darkAccentVisited: "#a4cfff"
  darkAccentLight: "#64a9f4"
  darkAccentLightest: "#222c38"
  darkAccentTransparent: rgb(140 194 255 / 10%)
  darkAccentTransparentStrong: rgb(140 194 255 / 16%)
  darkAccentContrast: "#0e1217"
  darkBackground: "#0e1217"
  darkSurface: "#191d23"
  darkText: "#e6ecf3"
  darkMuted: "#b2b8bf"
  darkBorder: "#81878d"
  darkFocus: "#b0d5ff"
  darkFocusContrast: "#0e1217"
  darkConditional: "#edbc74"
  darkSuccess: "#90d7aa"
  darkWarning: "#ffa69e"
  reference: "#006776"
  darkReference: "#60e4ef"
typography:
  body:
    fontFamily: system-ui
    fontSize: 1rem
    lineHeight: "1.6"
  heading:
    fontFamily: system-ui
    fontWeight: "700"
    lineHeight: "1.25"
rounded:
  sm: .2rem
  md: .35rem
  lg: .5rem
  componentRadius: .35rem
  componentRadiusSmall: .2rem
  componentRadiusLarge: .5rem
  diagramNodeRadius: 5px
spacing:
  diagramEmphasisLineWidth: 3px
  diagramLabelMaskWidth: 4px
  componentBorderWidth: 1px
  technicalFrameBorderWidth: 1.75px
  headerTitleContentRailOffset: 10.5rem
  headerControlHeight: 1.6rem
  headerControlRadius: .4rem
  sourceRowRailWidth: .25rem
  accentRailWidth: .3rem
  layoutWidthControlContentRailOffset: 2rem
  listMarkerIndent: 1.2rem
  listMarkerSize: 1em
  compactDataFontSize: .64rem
  diagramTextSize: .64rem
  sequentialMenuRailWidth: 1.5px
  xs: 4px
  sm: 8px
  md: 12px
  lg: 16px
  xl: 24px
components:
  page:
    backgroundColor: "{colors.background}"
    textColor: "{colors.text}"
  link:
    textColor: "{colors.link}"
  link-active:
    textColor: "{colors.accentDarker}"
  link-visited:
    textColor: "{colors.accentVisited}"
  highlight-subtle:
    backgroundColor: "{colors.accentLightest}"
  interactive-rest:
    backgroundColor: "{colors.accentTransparent}"
  interactive-selected:
    backgroundColor: "{colors.accentTransparentStrong}"
  accent-on-color:
    textColor: "{colors.accentContrast}"
  status-conditional:
    textColor: "{colors.conditional}"
  status-success:
    textColor: "{colors.success}"
  status-warning:
    textColor: "{colors.warning}"
  table-header:
    backgroundColor: "{colors.tableHeader}"
    textColor: "{colors.text}"
  navigation-active:
    textColor: "{colors.accentDark}"
    backgroundColor: "{colors.selectedBackground}"
  button-primary:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.surface}"
  button-primary-hover:
    backgroundColor: "{colors.accentDark}"
    textColor: "{colors.surface}"
  focus-ring:
    backgroundColor: "{colors.accentDark}"
  muted-text:
    textColor: "{colors.muted}"
  governing-question:
    textColor: "{colors.accent}"
  bordered-panel:
    backgroundColor: "{colors.border}"
  diagram-boundary:
    backgroundColor: "{colors.accentLight}"
  header-control:
    backgroundColor: "{colors.headerControlSurface}"
    textColor: "{colors.headerControlText}"
  header-control-hover:
    backgroundColor: "{colors.headerHover}"
    textColor: "{colors.headerHoverText}"
  header-control-pressed:
    backgroundColor: "{colors.headerPressed}"
    textColor: "{colors.headerPressedText}"
  dark-header-control:
    backgroundColor: "{colors.darkHeaderControlSurface}"
    textColor: "{colors.darkHeaderControlText}"
  dark-header-control-hover:
    backgroundColor: "{colors.darkHeaderHover}"
    textColor: "{colors.darkHeaderHoverText}"
  dark-header-control-pressed:
    backgroundColor: "{colors.darkHeaderPressed}"
    textColor: "{colors.darkHeaderPressedText}"
  header:
    backgroundColor: "{colors.headerSurface}"
    textColor: "{colors.headerText}"
  search-button:
    backgroundColor: "{colors.headerControlSurface}"
    textColor: "{colors.headerControlText}"
  dark-panel:
    backgroundColor: "{colors.darkSurface}"
    textColor: "{colors.darkText}"
  dark-page:
    backgroundColor: "{colors.darkBackground}"
    textColor: "{colors.darkText}"
  dark-link:
    textColor: "{colors.darkAccent}"
  dark-link-active:
    textColor: "{colors.darkAccentDarker}"
  dark-link-visited:
    textColor: "{colors.darkAccentVisited}"
  dark-highlight-subtle:
    backgroundColor: "{colors.darkAccentLightest}"
  dark-interactive-rest:
    backgroundColor: "{colors.darkAccentTransparent}"
  dark-interactive-selected:
    backgroundColor: "{colors.darkAccentTransparentStrong}"
  dark-accent-on-color:
    textColor: "{colors.darkAccentContrast}"
  dark-status-conditional:
    textColor: "{colors.darkConditional}"
  dark-status-success:
    textColor: "{colors.darkSuccess}"
  dark-status-warning:
    textColor: "{colors.darkWarning}"
  dark-table-header:
    backgroundColor: "{colors.darkAccentLightest}"
    textColor: "{colors.darkText}"
  dark-navigation-active:
    textColor: "{colors.darkAccentDark}"
    backgroundColor: "{colors.darkSelectedBackground}"
  dark-button-primary:
    backgroundColor: "{colors.darkAccent}"
    textColor: "{colors.darkAccentContrast}"
  dark-button-primary-hover:
    backgroundColor: "{colors.darkAccentDark}"
    textColor: "{colors.darkAccentContrast}"
  dark-focus-ring:
    backgroundColor: "{colors.darkAccentDark}"
  dark-muted-text:
    textColor: "{colors.darkMuted}"
  dark-governing-question:
    textColor: "{colors.darkAccent}"
  dark-bordered-panel:
    backgroundColor: "{colors.darkBorder}"
  dark-diagram-boundary:
    backgroundColor: "{colors.darkAccentLight}"
  dark-header:
    backgroundColor: "{colors.darkHeaderSurface}"
    textColor: "{colors.darkHeaderText}"
  dark-search-button:
    backgroundColor: "{colors.darkHeaderControlSurface}"
    textColor: "{colors.darkHeaderControlText}"
  dark-brand:
    textColor: "{colors.darkPrimary}"
  dark-focus-indicator:
    backgroundColor: "{colors.darkFocus}"
    textColor: "{colors.darkFocusContrast}"
  citation:
    backgroundColor: "{colors.background}"
    textColor: "{colors.reference}"
  dark-citation:
    backgroundColor: "{colors.darkBackground}"
    textColor: "{colors.darkReference}"
---

# Health CUI wiki design contract

## Overview

Give researchers a direct route from a historical statement to its source, edition and limitations. Keep source records, design guidance, modern interpretations and implementation examples distinguishable in words. This contract covers the Zensical reader. The clinical prototype has its own design contract.

## Colors

Use the existing Health CUI blue `#07569b` as the header and appearance seed. The released generator derives opaque control fills and accessible content colours from it. Keep the cyan reference colour for citations. The light and dark roles above record the generated tokens and the two citation colours.

The file `config/wiki-appearance.json` selects the initial appearance and width. Rebuild the renderer and graph palettes together after an approved change. Preserve the default and slate radio order. Zensical owns theme selection, saved choices and switching. Both same-origin Graphify frames read the active palette from their parent. Use local Mermaid with strict rendering and the active theme.

## Typography

Use the system font stack. Keep numbers, version labels and guideline IDs legible. Render each source number as its own superscript link with stable leading zeros, full accessible ID and exact register row target. Give the current page and section the same bold type and selection tint.

## Layout

Start desktop readers in Wide. Keep the width switch immediately after the appearance control. A saved Standard or Wide choice takes precedence. Fall back to the configured default if storage is unavailable or invalid. Preserve the desktop choice on narrower screens and hide Wide below 60em.

Align the visible desktop title with the article. Keep page titles and the native mobile navigation and search actions available. Omit lifecycle icons from the navigation while retaining the metadata. Reflow the evidence matrix, source register and validation queue into labelled rows on phones. Contain wide tables and diagrams within their own panes.

## Elevation & Depth

Use the Zensical header and search dialog. Keep header buttons opaque, flat and borderless. Use a separate keyboard focus outline with at least 3:1 contrast against adjacent surfaces.

## Shapes

Size all visible header actions to 1.6rem high with .4rem corners. Keep icon controls square. Centre SVG artwork to within half a CSS pixel on both axes. Keep the logo unframed. Use the shared header tones for hover and press. Show selected Wide with bold text and its pressed state.

## Components

Use the native Search dialog and retain keyboard access and visible focus. Normal text needs at least 4.5:1 contrast. Icon artwork and meaningful boundaries need at least 3:1. Use theme-dependent link and source row treatments.

Use ordinary top-down Mermaid nodes with accessible titles and descriptions. Show the reader, agent and graph views as distinct siblings when depicting all three. Centre a diagram that fits. A three-view diagram may exceed a 390px phone’s content area by up to 60px in its own centred scrolling pane. Avoid custom node styling and intersecting labels.

### Repository and component comparisons

Keep both project links directly below Start here. Separate the historical guide, the preserved screenshots and the live React controls with visible labels. Screenshots open at their original resolution. Provide alternative text and a keyboard route back to the article. Keep the guide images on white surfaces. Start examples in the light theme. A separate theme control changes only the live example and resets its state. The surrounding page follows the reader’s palette.

Use the shared catalogue on the homepage and in the component gallery. Show one sandboxed frame at a time with fictional data. Pair the control with an edition, page and qualification where evidence exists. Label related images and report gaps explicitly. Keep the search, area and evidence filters available on narrow screens. Place the comparison below the control when space is limited.

Keep the three British walkthroughs available separately. Check the source window before accepting any frame message. For the full gallery also check its opaque origin and selected component. Accept only bounded height changes, ready or error states and keyboard exit. The text index retains guide figures and source links without JavaScript.

## Do's and Don'ts

- Maintain independent reader preferences for width and appearance.
- Preserve the textual alternative to every visual relationship.
- Keep diagrams, search and fonts local. Never load active resources from historical records.
- Check desktop, tablet and mobile in both Chromium and WebKit after a layout change.
