---
description: "Task list for Accept recipe deep links from Bean Book"
---

# Tasks: Accept recipe deep links from Bean Book

**Input**: Design documents from `/specs/002-bean-book-deep-links/`

**Prerequisites**: plan.md, spec.md, research.md, contracts/recipe-link.md

**Tests**: Required by the constitution (Principle VI).

## Phase 1: Foundational

- [x] T001 Add `parseBeanBookContext()` (strip `\p{Cc}`/`\p{Cf}`, reuse `cleanBeanBookText()` with an 80-character cap) and `beanBookContext` state in index.html
- [x] T002 [P] Unit tests for parsing: valid, empty, roaster-only, markup, bidi/zero-width, length cap in tests/unit/bean-book.test.js

## Phase 2: User Story 1 - Open a bean's recipe from Bean Book (P1)

- [x] T003 [US1] Add the step 2 note markup and CSS with a Bean Book link and _Clear_ button in index.html
- [x] T004 [US1] Parse context in `applyUrlParams()`, render it with `textContent`, include it in `buildShareUrl()`, clear it on _Clear_ in index.html
- [x] T005 [US1] Make a valid linked ratio win over the restored last brew, keeping its water, in the init block of index.html
- [x] T006 [US1] Unit tests: ratio applied, invalid/out-of-range ignored with notice, note text, URL kept and cleared, last-brew interaction in tests/unit/bean-book.test.js

## Phase 3: User Story 2 - Carry the bean into the brew log (P2)

- [x] T007 [US2] Prefill _Beans / roast_ from the context in `prepareBrewResult()` in index.html
- [x] T008 [US2] Unit test: step 6 and the log link name the bean in tests/unit/bean-book.test.js

## Phase 4: Polish

- [x] T009 [P] e2e: open a Bean Book link on iPhone 14, check ratio, note, Clear size, screenshot in tests/e2e/companion.spec.js
- [x] T010 [P] Document the link format in README.md and ARCHITECTURE.md
- [x] T011 Run all suites and dprint

## Dependencies

T001 blocks T004 and T007. T003 blocks T004.
