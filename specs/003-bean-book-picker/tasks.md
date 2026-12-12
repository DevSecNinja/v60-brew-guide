---
description: "Task list for Pick a bean and apply its previous brew settings"
---

# Tasks: Pick a bean and apply its previous brew settings

**Input**: Design documents from `/specs/003-bean-book-picker/`

**Prerequisites**: plan.md, spec.md, research.md, contracts/v60-beans.md

**Tests**: Required by the constitution (Principle VI).

## Phase 1: Foundational

- [x] T001 Add summary constants and `parseBeanBookSummary()` (size, JSON, version, per-bean rules) in index.html
- [x] T002 [P] Unit tests for `parseBeanBookSummary()` in tests/unit/bean-book.test.js
- [x] T003 Add `loadSavedBeanBookSummary()` / save via the storage helpers and `fetchBeanBookSummary()` (no credentials, no referrer, 8 s timeout) in index.html

## Phase 2: User Story 1 - See and apply a bean's previous ratio (P1)

- [x] T004 [US1] Add the collapsed picker markup and CSS in step 2 of index.html
- [x] T005 [US1] Load on first open, render the sorted bean list with `new Option()`, show details with `textContent`, apply the ratio and set the Bean Book note in index.html
- [x] T006 [US1] Disable _Use 1:N_ during a brew via `renderCompanion()` in index.html
- [x] T007 [US1] Unit tests: no request before opening, list and details, apply ratio and note, bean without ratio, lock during a brew in tests/unit/bean-book.test.js

## Phase 3: User Story 2 - Offline and failures (P1)

- [x] T008 [US2] Save the last valid list; on failure or invalid data show the saved list with its date, otherwise the unavailable message in index.html
- [x] T009 [US2] Unit tests: network error, non-OK status, invalid body keeps the saved copy, unreadable saved copy in tests/unit/bean-book.test.js

## Phase 4: Polish

- [x] T010 [P] e2e: routed summary on iPhone 14, pick and apply, 44 px controls, screenshot in tests/e2e/companion.spec.js
- [x] T011 [P] Document the picker in README.md and ARCHITECTURE.md
- [x] T012 Run all suites and dprint; confirm `sw.js` is unchanged

## Dependencies

T001 blocks T003 and T005. T003 blocks T005 and T008. T004 blocks T005.
