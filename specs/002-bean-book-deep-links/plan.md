# Implementation Plan: Accept recipe deep links from Bean Book

**Branch**: `002-bean-book-deep-links` | **Date**: 2026-12-12 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/002-bean-book-deep-links/spec.md`

## Summary

Extend the existing Share URL handling: parse `bean` and `roaster` into a
cleaned Bean Book context, show it in step 2 with a _Clear_ control, keep it in
the address and Share link, prefill _Beans / roast_ in step 6, and let a linked
ratio win over the restored last brew. Document the contract for Bean Book.

## Technical Context

**Language/Version**: HTML5, CSS, vanilla ES2020 inline in `index.html`

**Primary Dependencies**: None at runtime

**Storage**: None new; context lives in the page address only

**Testing**: Jest + JSDOM (`tests/unit`), html-validate, axe, Playwright WebKit iPhone 14

**Target Platform**: Mobile and desktop browsers, installed PWA

**Project Type**: Single-file static web app

**Performance Goals**: No measurable cost at startup

**Constraints**: Offline-capable, zero runtime dependencies, no tracking

**Scale/Scope**: One parser, one note, Share/URL sync, startup restore tweak

## Constitution Check

| Principle                                 | Status                                                                                 |
| ----------------------------------------- | -------------------------------------------------------------------------------------- |
| I. Single file, zero runtime dependencies | Pass: inline changes only                                                              |
| II. Offline-first PWA                     | Pass: no network; works from cache; no `sw.js` change                                  |
| III. Untrusted input                      | Pass: existing strict ratio parser; text cleaned, capped and rendered with textContent |
| IV. Mobile-first, accessible              | Pass: labelled note, 44 px _Clear_ button, existing styles                             |
| V. Private and local                      | Pass: nothing stored or sent                                                           |
| VI. Tested behavior                       | Pass: unit tests for parsing, rendering, URL sync, restore; e2e on iPhone 14           |

Re-checked after design: no violations.

## Project Structure

### Documentation (this feature)

```text
specs/002-bean-book-deep-links/
├── plan.md
├── research.md
├── contracts/recipe-link.md
├── checklists/requirements.md
└── tasks.md
```

### Source Code (repository root)

```text
index.html                      # note markup/CSS, parseBeanBookContext(), URL sync, restore order, step 6 prefill
tests/unit/bean-book.test.js    # deep-link parsing, rendering, URL sync, last-brew interaction
tests/e2e/companion.spec.js     # deep link on iPhone 14
README.md, ARCHITECTURE.md      # link format
```

**Structure Decision**: Extend the Bean Book block added by #283.

## Complexity Tracking

No violations.
