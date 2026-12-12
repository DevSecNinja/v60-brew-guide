# Implementation Plan: Log a finished brew to Bean Book

**Branch**: `001-log-brew-bean-book` | **Date**: 2026-12-12 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/001-log-brew-bean-book/spec.md`

## Summary

Add a _Log this brew in Bean Book_ link to step 6 and to each saved brew in
_Brew history_. The link opens brew-book's Bean Review issue form with
`template`, `brew_method`, `brew_ratio` and, when known, `name`,
`grind_source` and `grind_setting` prefilled through GitHub's issue-form URL
query parameters. Add a Bean Book link to the footer credits. Everything is
built client-side from values the guide already has; no request is made.

## Technical Context

**Language/Version**: HTML5, CSS, vanilla ES2020 inline in `index.html`

**Primary Dependencies**: None at runtime

**Storage**: Reads existing `v60_history` entries; no new storage

**Testing**: Jest + JSDOM (`tests/unit`), html-validate, axe (`tests/accessibility`), Playwright WebKit iPhone 14 (`tests/e2e`)

**Target Platform**: Mobile and desktop browsers, installed PWA (iOS Safari first)

**Project Type**: Single-file static web app

**Performance Goals**: Link updates instantly on input; no measurable cost

**Constraints**: Offline-capable, zero runtime dependencies, no tracking

**Scale/Scope**: One helper, one link in step 6, one link per history entry, one footer link

## Constitution Check

| Principle                                 | Status                                                                                                                                           |
| ----------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| I. Single file, zero runtime dependencies | Pass: inline code in `index.html` only                                                                                                           |
| II. Offline-first PWA                     | Pass: no fetch, no `sw.js` change; link fails like any external link offline                                                                     |
| III. Untrusted input                      | Pass: history/form text is trimmed, control characters stripped, encoded with `URLSearchParams`; history markup uses `escapeHtml` for the `href` |
| IV. Mobile-first, accessible              | Pass: real `<a>` elements with descriptive text, existing button/link styles, `rel="noopener"` and new-tab hint                                  |
| V. Private and local                      | Pass: nothing leaves the device until the user follows the link to GitHub                                                                        |
| VI. Tested behavior                       | Pass: unit tests for the builder and wiring, html/a11y suites, e2e check on mobile                                                               |

Re-checked after design: no violations.

## Project Structure

### Documentation (this feature)

```text
specs/001-log-brew-bean-book/
├── plan.md
├── research.md
├── contracts/bean-review-prefill.md
├── checklists/requirements.md
└── tasks.md
```

### Source Code (repository root)

```text
index.html                      # link markup, CSS, buildBeanReviewUrl() and wiring
tests/unit/bean-book.test.js    # new: prefill builder, step 6 and history links, footer
tests/e2e/companion.spec.js     # extended: link visible and tappable on iPhone 14
README.md, ARCHITECTURE.md      # document the integration
```

**Structure Decision**: Keep the single-file architecture; Bean Book helpers
live in their own commented block in the inline script so #284 and #285 can
extend it.

## Complexity Tracking

No violations.
