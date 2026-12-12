# Feature Specification: Pick a bean and apply its previous brew settings

**Feature Branch**: `003-bean-book-picker`

**Created**: 2026-12-12

**Status**: Draft

**Input**: User description: "When brewing a bean you've reviewed before, the guide can't show what ratio and grind worked last time. Load Bean Book's published per-bean V60 summary JSON (cross-origin, read-only) and let you pick a bean to see and apply its ratio and grind. Acceptance: data is validated as untrusted; the guide keeps working offline and when the fetch fails, caching the last good copy without breaking the service-worker cache rules. Depends on Bean Book publishing the summary JSON." (issue #285)

## Clarifications

### Session 2026-12-12

- Q: When does the guide contact Bean Book? → A: Only when the brewer opens _Brew a bean from Bean Book_ in step 2, never on page load, so a visit makes no third-party request unless asked.
- Q: How is the last good copy kept? → A: The validated bean list is stored in this browser's local storage with the time it was fetched, and shown whenever the network fails. The service worker keeps cross-origin requests network-only, so `CACHE_NAME` and its caching model do not change.
- Q: What does "apply" change? → A: Only the ratio, through the same path as moving the ratio slider. Grind is shown for reference; the guide has no grinder setting to change.
- Q: Does picking a bean name it in the brew log? → A: Yes. Choosing a bean sets the same "Recipe from Bean Book" note as a recipe link (#284), so step 6 and the review link name the bean.
- Q: Which beans are listed? → A: Every valid entry Bean Book publishes, sorted by roaster then name. Beans without a ratio are still listed for their grind notes, but offer no ratio to apply.

## User Scenarios & Testing _(mandatory)_

### User Story 1 - See and apply a bean's previous ratio (Priority: P1)

Before brewing a bean they reviewed, the brewer opens _Brew a bean from Bean
Book_ in step 2, picks the bean and sees its rating, ratio and grind from
Bean Book. One tap applies the ratio.

**Why this priority**: The core of the issue.

**Independent Test**: Serve a summary file, open the picker, choose a bean and
apply its ratio.

**Acceptance Scenarios**:

1. **Given** Bean Book lists "Kenya AA" by Friedhats at 1:16 with grinder
   "K6", setting "80 clicks", size "Medium", **When** the brewer picks it,
   **Then** the guide shows rating, "1:16.0" and "K6, 80 clicks (Medium)", and a
   _Use 1:16.0_ button.
2. **Given** a bean is picked, **When** the brewer taps _Use 1:16.0_, **Then**
   the ratio becomes 1:16.0, the note shows "Recipe from Bean Book: Kenya AA by
   Friedhats" and a selected recipe keeps its water (or dose).
3. **Given** a bean without a ratio, **When** it is picked, **Then** its grind
   is shown and no apply button is offered.

---

### User Story 2 - Works offline and when Bean Book is unreachable (Priority: P1)

The picker never blocks brewing. If Bean Book can't be reached, the last good
list is used; if there is none, a short message explains it.

**Why this priority**: Explicit acceptance criterion and constitution
Principle II.

**Independent Test**: Load once online, then fail the request and reopen.

**Acceptance Scenarios**:

1. **Given** a previous successful load, **When** the request fails, **Then**
   the saved list is shown with "Showing beans saved on <date>".
2. **Given** no saved list, **When** the request fails or returns invalid data,
   **Then** the picker says Bean Book could not be loaded and the rest of the
   guide works as usual.
3. **Given** the response is invalid, **When** a saved list exists, **Then**
   the saved list is kept and shown.

### Edge Cases

- Unknown `version`, missing `beans`, or a non-JSON or oversized body (over
  262,144 characters): rejected as a whole.
- Individual entries with a missing name, unsafe slug, rating outside 1 to 5,
  or duplicate slug: skipped; the rest are used.
- `ratio` outside 14 to 18 or with more than one decimal: dropped, bean kept.
- `grindSize` not one of Bean Book's form options (or "Unknown"): dropped.
- `url` not `https://coffee.ravensberg.org/…`: dropped; no "View" link.
- Text with markup, control or invisible format characters: shown as plain
  cleaned text, at most 80 characters.
- More than 500 entries: only the first 500 are used.
- A brew is running or awaiting its result: applying the ratio is disabled,
  as the ratio slider is.
- Request takes longer than 8 seconds: treated as failed.
- Stored copy is unreadable: ignored and replaced by the next good response.

## Requirements _(mandatory)_

### Functional Requirements

- **FR-001**: Step 2 MUST offer a collapsed _Brew a bean from Bean Book_
  section. Opening it MUST be the only trigger for requesting the summary.
- **FR-002**: The guide MUST request the summary URL without credentials or
  referrer and treat a non-OK status, timeout, network error or invalid body
  as a failure.
- **FR-003**: The guide MUST validate the body per
  [contracts/v60-beans.md](contracts/v60-beans.md) and keep only valid,
  cleaned fields.
- **FR-004**: The guide MUST store the last valid list with its fetch time and
  use it when a request fails or returns invalid data.
- **FR-005**: The brewer MUST be able to pick a bean from a labelled list
  showing roaster and name, sorted by roaster then name.
- **FR-006**: For the picked bean the guide MUST show rating, ratio (if any),
  grind (grinder, setting, size as available) and a link to its Bean Book page
  when the URL is valid. All text MUST be rendered as text.
- **FR-007**: When the bean has a ratio, the guide MUST offer to apply it; doing
  so MUST behave exactly like choosing that ratio on the slider, including
  locking during a brew, and MUST set the Bean Book bean note.
- **FR-008**: Status (loading, saved copy in use, unavailable) MUST be
  announced politely and never block other controls.
- **FR-009**: The service worker and `CACHE_NAME` MUST NOT change.

### Key Entities

- **Bean summary**: slug, name, roaster, rating, optional ratio, grinder,
  grind setting, grind size, Bean Book URL.
- **Saved summary**: the last valid list plus the time it was fetched.

## Success Criteria _(mandatory)_

### Measurable Outcomes

- **SC-001**: A brewer applies a reviewed bean's ratio in three taps from
  step 2 (open, pick, apply).
- **SC-002**: With the network off, the picker shows the saved list or a clear
  message, and a full brew still completes.
- **SC-003**: No value from the summary changes page markup, and no ratio
  outside 1:14 to 1:18 can be applied.
- **SC-004**: The picker is usable at 390 px width with 44 px controls and
  passes the accessibility suite.

## Assumptions

- Bean Book publishes `https://coffee.ravensberg.org/api/v60-beans.json` with
  `Access-Control-Allow-Origin: https://v60.ravensberg.org` (provisional until
  DevSecNinja/brew-book#134 lands). Other origins (local development, PR
  previews) get a CORS failure and see the unavailable message.
- Bean Book only includes beans with a published V60 / Pour-over review that
  records a ratio or grind, and omits optional keys rather than sending null.
