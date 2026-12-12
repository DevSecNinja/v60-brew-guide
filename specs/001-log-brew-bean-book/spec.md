# Feature Specification: Log a finished brew to Bean Book

**Feature Branch**: `001-log-brew-bean-book`

**Created**: 2026-12-12

**Status**: Draft

**Input**: User description: "After a brew there is no quick way to record it in Bean Book (https://coffee.ravensberg.org), and the guide doesn't link to it. When the timer finishes, offer Log this brew: open a pre-filled Bean Review issue in DevSecNinja/brew-book (bean-review.yml) with brew method "V60 / Pour-over", the ratio used and any known grind info, using GitHub's issue-form URL prefill. Add a tasteful link to Bean Book in the guide's header or footer." (issue #283)

## Clarifications

### Session 2026-12-12

- Q: Where is "Log this brew" offered? → A: In step 6 (_How did it brew?_), which appears when the brew finishes, and on each saved brew in _Brew history_, because saving hides step 6.
- Q: Which ratio is "the ratio used"? → A: The measured ratio from the confirmed coffee dose and water poured when both are valid; otherwise the recipe's target ratio.
- Q: Where does the guide's single _Grinder / setting_ text go in the review form? → A: Into _Grind setting_, with _Pre-ground or ground yourself?_ set to _Ground by me_ so Bean Book keeps it. The guide does not try to split grinder from setting; the user can adjust it on GitHub.
- Q: Is the bean name or roaster prefilled? → A: The _Beans / roast_ text prefills _Bean name_. The roaster is not prefilled, because the guide does not know it.
- Q: Is a rating prefilled? → A: No. The guide never asks for one.
- Q: Header or footer link? → A: Footer, next to the existing credits, so the header stays focused on brewing.

## User Scenarios & Testing _(mandatory)_

### User Story 1 - Log a just-finished brew (Priority: P1)

After the drawdown, the brewer confirms their measurements in step 6 and taps
_Log this brew in Bean Book_. A new tab opens GitHub's Bean Review form in
DevSecNinja/brew-book with the brew method, ratio and any bean and grind notes
already filled in, so only the review itself is left to write.

**Why this priority**: This is the core value of the issue: turning a brew
into a Bean Book review without retyping.

**Independent Test**: Finish a brew, fill in the result form and check that
the link's address opens the Bean Review form with the expected values.

**Acceptance Scenarios**:

1. **Given** a finished brew with 15.0 g coffee and 250 g water, **When** the
   brewer opens the log link, **Then** the form shows brew method
   "V60 / Pour-over" and brew ratio "1:16.7".
2. **Given** the result form lists beans "Ethiopia Guji" and grind
   "K6 80 clicks", **When** the brewer opens the log link, **Then** the bean
   name is "Ethiopia Guji", the grind setting is "K6 80 clicks" and
   _Pre-ground or ground yourself?_ is "Ground by me".
3. **Given** the water field is still empty, **When** the brewer opens the log
   link, **Then** the ratio is the recipe's target ratio.
4. **Given** the brewer edits the dose, water, beans or grind, **When** they
   open the link afterwards, **Then** it reflects the latest values.

---

### User Story 2 - Log a saved brew later (Priority: P2)

A brewer who saved the brew, or is reviewing an older one, can open the same
prefilled form from that entry in _Brew history_.

**Why this priority**: Saving hides step 6, and people often review a bean
after a few brews.

**Independent Test**: Save a brew, then check the link on its history entry.

**Acceptance Scenarios**:

1. **Given** a saved brew of 15.0 g coffee and 240 g water with grind notes,
   **When** the brewer opens its log link, **Then** the ratio is "1:16.0" and
   the grind setting matches the saved notes.

---

### User Story 3 - Discover Bean Book (Priority: P3)

Any visitor can find Bean Book from the guide's footer.

**Why this priority**: Light cross-linking; useful but not essential.

**Independent Test**: Load the page and follow the footer link.

**Acceptance Scenarios**:

1. **Given** the guide is open, **When** the visitor reads the footer, **Then**
   it contains a link to https://coffee.ravensberg.org that opens in a new tab.

### Edge Cases

- Beans or grind text contains `&`, `#`, `=`, emoji, quotes or angle
  brackets: values arrive in the form exactly as typed and the guide's own
  page is unaffected.
- Beans or grind text is empty or only whitespace: that field is not sent.
- Grind text is empty: _Pre-ground or ground yourself?_ is not sent either.
- Dose or water is invalid, zero or outside 0.1 to 2000 g: the recipe target
  ratio is used.
- Measured ratio is outside the guide's 1:14 to 1:18 range: it is still sent,
  because it is what was actually brewed.
- The device is offline: the link is still shown; following it simply fails
  like any other external link, and the guide keeps working.
- History entries saved before this feature: they still get a link, since they
  already store dose, water, beans and grind.

## Requirements _(mandatory)_

### Functional Requirements

- **FR-001**: Step 6 MUST show a _Log this brew in Bean Book_ link whenever it
  is visible.
- **FR-002**: Each saved brew in _Brew history_ MUST show the same kind of link,
  built from that entry's saved values.
- **FR-003**: The link MUST open
  `https://github.com/DevSecNinja/brew-book/issues/new` with
  `template=bean-review.yml` in a new tab, without sending any data anywhere
  else.
- **FR-004**: The link MUST set `brew_method` to exactly `V60 / Pour-over`.
- **FR-005**: The link MUST set `brew_ratio` to `1:N` with one decimal, from
  the measured water ÷ coffee when both are valid measurements, otherwise from
  the recipe's target ratio.
- **FR-006**: When beans text is present, the link MUST set `name` to it.
- **FR-007**: When grind text is present, the link MUST set `grind_setting` to
  it and `grind_source` to exactly `Ground by me`.
- **FR-008**: The link MUST NOT set `rating`, `roaster`, `grind_size` or any
  other field the guide does not know.
- **FR-009**: Every value MUST be URL-encoded; text MUST be trimmed and
  control characters removed before encoding.
- **FR-010**: The footer MUST include a link to Bean Book
  (https://coffee.ravensberg.org) that matches the existing footer style.
- **FR-011**: The feature MUST NOT add runtime dependencies, network requests
  or service-worker changes.

### Key Entities

- **Bean Review prefill**: the set of form field ids and values sent to
  GitHub: `template`, `brew_method`, `brew_ratio`, optional `name`, optional
  `grind_source` + `grind_setting`.

## Success Criteria _(mandatory)_

### Measurable Outcomes

- **SC-001**: From the end of a brew, a brewer reaches a prefilled Bean Review
  form with one tap.
- **SC-002**: Every prefilled value matches a field id and, for dropdowns, an
  option string from brew-book's `bean-review.yml` exactly.
- **SC-003**: The ratio written by the guide is accepted by Bean Book's ratio
  parser (`1:N` form).
- **SC-004**: The link and footer are usable on a 390 px wide phone screen and
  pass the existing accessibility checks.

## Assumptions

- The brewer has, or can sign in to, a GitHub account; creating the issue
  happens on GitHub, not in the guide.
- Field ids (`name`, `brew_method`, `brew_ratio`, `grind_source`,
  `grind_setting`) and option strings in brew-book's `bean-review.yml` stay
  stable. Bean Book confirmed they are stable (provisional until
  DevSecNinja/brew-book#134 lands).
- GitHub prefills issue-form fields from URL query parameters keyed by field
  id; dropdowns are selected when the value equals an option exactly.
- Grind size and rating are not tracked by the guide, so they stay for the
  user to fill in.
