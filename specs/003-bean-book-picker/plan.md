# Implementation Plan: Pick a bean and apply its previous brew settings

**Branch**: `003-bean-book-picker` | **Date**: 2026-12-12 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/003-bean-book-picker/spec.md`

## Summary

Add a collapsed _Brew a bean from Bean Book_ section to step 2. Opening it
fetches Bean Book's V60 summary, validates it, saves the last good copy in
local storage and lists the beans. Picking one shows its rating, ratio and
grind; _Use 1:N_ applies the ratio through the slider path and sets the Bean
Book note from #284. Offline or on failure, the saved copy or a short message
is shown.

## Technical Context

**Language/Version**: HTML5, CSS, vanilla ES2020 inline in `index.html`

**Primary Dependencies**: None at runtime; `fetch` and `AbortController`

**Storage**: `localStorage` key `v60_bean_book_summary` (validated list + fetch time)

**Testing**: Jest + JSDOM with a stubbed `fetch`, html-validate, axe, Playwright WebKit iPhone 14 with a routed response

**Target Platform**: Mobile and desktop browsers, installed PWA

**Project Type**: Single-file static web app

**Performance Goals**: One request per picker opening; no request on load

**Constraints**: Offline-capable, zero runtime dependencies, no tracking, no `sw.js` change

**Scale/Scope**: Up to 500 beans, body up to 262,144 characters

## Constitution Check

| Principle                                 | Status                                                                                      |
| ----------------------------------------- | ------------------------------------------------------------------------------------------- |
| I. Single file, zero runtime dependencies | Pass: inline code; the new external origin is justified in research.md and degrades cleanly |
| II. Offline-first PWA                     | Pass: saved copy or message when offline; SW and `CACHE_NAME` unchanged                     |
| III. Untrusted input                      | Pass: size, version and per-field validation; text via `textContent` and `new Option()`     |
| IV. Mobile-first, accessible              | Pass: labelled select, polite status, 44 px controls, existing styles                       |
| V. Private and local                      | Pass: request only on user action, no credentials or referrer; nothing is sent              |
| VI. Tested behavior                       | Pass: unit tests for validation, caching, failure paths, apply; e2e with a routed response  |

Re-checked after design: no violations.

## Project Structure

### Documentation (this feature)

```text
specs/003-bean-book-picker/
├── plan.md
├── research.md
├── contracts/v60-beans.md
├── checklists/requirements.md
└── tasks.md
```

### Source Code (repository root)

```text
index.html                      # picker markup/CSS, parse/validate/save/load, rendering, apply
tests/unit/bean-book.test.js    # summary validation, fetch success/failure/offline, apply
tests/e2e/companion.spec.js     # picker on iPhone 14 with a routed summary
README.md, ARCHITECTURE.md      # picker and storage
```

**Structure Decision**: Extend the Bean Book block from #283 and #284.

## Complexity Tracking

No violations.
