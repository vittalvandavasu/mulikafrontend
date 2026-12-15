# Accessibility audit

Audit date 14 December 2026. Target WCAG 2.2 Level AA. Scope covers public staging, including its labeled demo journeys. The criterion numbers below refer to the [W3C Recommendation](https://www.w3.org/TR/WCAG22/). The assessment combines axe-core WCAG A/AA rule tags, rendered Edge keyboard checks, responsive views, DOM inspection and Chromium accessibility-tree inspection. Lighthouse checks the homepage only. These checks establish results for the tested states and do not constitute a conformance statement.

| Criteria or area | Assessment |
|---|---|
| 1.1.1 text alternatives | Automated check includes the inspected images and SVG controls. Editorial detail images have text alternatives. Complete botanical and manuscript equivalence requires human review. |
| 1.2 time-based media | The measured deployment's static home image had no opening audio/video content. Any future configured media needs separate review. |
| 1.3.1–1.3.5 relations, order, orientation and input purpose | Checked headings, landmarks, form names and logical focus order on sampled journeys. The previously unnamed topic category selector now has an accessible name. Full reading order, input-purpose coverage and device rotation remain open. |
| 1.4.1–1.4.13 presentation | Manuscript reader foreground contrast corrected. Checked reflow at 320 CSS px and observed reduced-motion mode. Automated contrast cannot certify text over imagery, all themes or control boundaries. Text spacing, 200% zoom, user stylesheet and hover/focus content coverage are incomplete. |
| 2.1.1–2.1.4 keyboard | Exercised keyboard search, opening and dismissing navigation, focus restoration, repeated Tab in a modal, and skip-to-content. Full keyboard operation of all archive and demo controls remains open. |
| 2.2 and 2.3 timing and flashing | No flashing observed during sampled interactions. Timed sample slot hold requires dedicated adjustability review. |
| 2.4.1–2.4.11 navigation and focus | Skip link now focuses main and preserves the active hash. Checked visible keyboard focus and scoped headings. Sticky-header/bottom-bar interaction and focus visibility across all states need further manual coverage. |
| 2.5.1–2.5.8 pointer and input | Corrected label-in-name mismatches for the brand and image control. Sampled touch/pointer controls. Complete target geometry, alternate pointer, and drag/gesture audit remain open. |
| 3.1–3.3 language, predictability and assistance | Root language checked; selected Telugu text exposes language. Checked error recovery and review labels in synthetic flows. Telugu speech output, consistent help and all error/entry combinations remain open. No public authentication flow was in scope. |
| 4.1.2, 4.1.3 name/role/value and status | Chromium AX tree exposed search input, landmarks and status text. Tested search announcements at the accessibility-tree/DOM level. Audible announcements were not validated in a desktop screen reader or on iOS. |

Baseline axe scans on 43 states flagged label-in-name mismatches, a select name and reader contrast. Expanded testing surfaced contrast issues in the index and source comparison. After correction, axe detected zero violations across 50 completed scans (19 desktop, 20 mobile, 11 at 320 CSS px), with contrast and ARIA manual-review flags. The standalone hosted community route rendered when retested after one local timeout. Reflow coverage and automated passes are specific to this sample.

Independent users, a screen-reader session with spoken output, Safari/iOS, and complete manual coverage of applicable criteria remain release gates.
