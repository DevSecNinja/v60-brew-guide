---
description: "Task list for Log a finished brew to Bean Book"
---

# Tasks: Log a finished brew to Bean Book

**Input**: Design documents from `/specs/001-log-brew-bean-book/`

**Prerequisites**: plan.md, spec.md, research.md, contracts/bean-review-prefill.md

**Tests**: Requested by the constitution (Principle VI) and the issue.

## Phase 1: Foundational

- [x] T001 Add Bean Book constants and `cleanBeanBookText()` plus `buildBeanReviewUrl({ ratio, beans, grind })` to the inline script in index.html
- [x] T002 [P] Unit tests for `buildBeanReviewUrl()` (field ids, exact dropdown strings, ratio format, trimming, control characters, omission rules, encoding) in tests/unit/bean-book.test.js

## Phase 2: User Story 1 - Log a just-finished brew (P1)

- [x] T003 [US1] Add the _Log this brew in Bean Book_ link to step 6 in index.html and keep its `href` in sync with the dose, water, beans and grind inputs
- [x] T004 [US1] Compute the measured ratio with fallback to the recipe ratio (`beanReviewRatio()`) in index.html
- [x] T005 [US1] Unit tests: link appears when the brew finishes and follows form edits in tests/unit/bean-book.test.js

## Phase 3: User Story 2 - Log a saved brew later (P2)

- [x] T006 [US2] Add a log link to each history entry in `renderBrewHistory()` in index.html
- [x] T007 [US2] Unit test for the history link in tests/unit/bean-book.test.js

## Phase 4: User Story 3 - Discover Bean Book (P3)

- [x] T008 [US3] Add the Bean Book link to the footer credits in index.html
- [x] T009 [US3] Unit test for the footer link in tests/unit/bean-book.test.js

## Phase 5: Polish

- [x] T010 [P] Extend tests/e2e/companion.spec.js to check the step 6 link on the iPhone 14 project
- [x] T011 [P] Document the integration in README.md and ARCHITECTURE.md
- [x] T012 Run `npm run test:unit`, `test:html`, `test:a11y`, `test:pwa`, `test:e2e` and check the layout at phone width

## Dependencies

T001 blocks T003, T006 and their tests. User stories are otherwise independent.
