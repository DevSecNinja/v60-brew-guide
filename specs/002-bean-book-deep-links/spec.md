# Feature Specification: Accept recipe deep links from Bean Book

**Feature Branch**: `002-bean-book-deep-links`

**Created**: 2026-12-12

**Status**: Draft

**Input**: User description: "Bean Book should be able to send you to the guide with a bean's best ratio already set. Read a recipe from the URL (reuse the existing Share link format if there is one), for example `?ratio=16&bean=…&roaster=…`. Clamp or ignore ratios outside 1:14–1:18 and render bean/roaster text safely. Acceptance: documented, stable parameter format that Bean Book can generate; invalid or missing parameters fall back to normal behavior." (issue #284)

## Clarifications

### Session 2026-12-12

- Q: Is there an existing link format to reuse? → A: Yes. Share already writes `?ratio=1:16.7&water=300&coffee=15.2` and accepts `ratio` as `1:N` or `N`. Bean Book uses the same `ratio` parameter and adds `bean` and `roaster`.
- Q: Clamp or ignore an out-of-range ratio? → A: Ignore it and show the existing "shared ratio is invalid" notice, as Share links do today. Clamping would silently brew a ratio nobody chose.
- Q: Where does the bean context appear, and for how long? → A: As a short note at the top of step 2 (_Choose your recipe_). It stays in the page address so reloads and Share keep it, until the brewer clears it.
- Q: Does the bean context affect anything else? → A: It prefills _Beans / roast_ in step 6, so the saved brew and the _Log this brew in Bean Book_ link name the bean. It never changes quantities.
- Q: A returning brewer follows a link with only a ratio. Which ratio wins over their restored last brew? → A: The link's ratio. The last brew's water amount is kept at that ratio.
- Q: `roaster` without `bean`? → A: Ignored; the note needs a bean name.

## User Scenarios & Testing _(mandatory)_

### User Story 1 - Open a bean's recipe from Bean Book (Priority: P1)

On a bean's page in Bean Book, the brewer taps a link to brew it with the V60
guide. The guide opens with that bean's ratio selected and a note saying which
bean the recipe is for.

**Why this priority**: This is the whole feature.

**Independent Test**: Open `/?ratio=1:16&bean=Kenya%20AA&roaster=Friedhats`
and check the ratio and note.

**Acceptance Scenarios**:

1. **Given** a first visit, **When** the brewer opens
   `?ratio=1:16&bean=Kenya AA&roaster=Friedhats`, **Then** the ratio is 1:16.0
   and step 2 shows "Recipe from Bean Book: Kenya AA by Friedhats".
2. **Given** a returning brewer whose last brew was 300 g at 1:16.7, **When**
   they open `?ratio=1:15.5`, **Then** the recipe is 300 g water at 1:15.5.
3. **Given** the note is shown, **When** the brewer reloads or uses Share,
   **Then** the bean and roaster are kept in the address.
4. **Given** the note is shown, **When** the brewer chooses _Clear_, **Then**
   the note disappears and the address no longer contains the bean or roaster.

---

### User Story 2 - Carry the bean into the brew log (Priority: P2)

After brewing a bean opened from Bean Book, step 6 already names the bean, so
the saved brew and the Bean Book review link include it.

**Why this priority**: Closes the loop with #283 at almost no cost.

**Independent Test**: Open a link with `bean`, brew, and check step 6.

**Acceptance Scenarios**:

1. **Given** the guide was opened with `bean=Kenya AA`, **When** the brew
   finishes, **Then** _Beans / roast_ shows "Kenya AA" and the log link's bean
   name is "Kenya AA".

### Edge Cases

- `ratio` missing: the guide behaves as before; the note can still show.
- `ratio` malformed (`abc`, `1:16,5`, `16.25`) or outside 14 to 18: ignored,
  existing invalid-ratio notice, default 1:16.7 (or the restored last brew).
- `bean` or `roaster` empty, whitespace or only control/format characters:
  treated as missing.
- Text containing HTML, quotes, emoji, right-to-left overrides or zero-width
  characters: shown as plain text; control and invisible format characters are
  removed; at most 80 characters each.
- Unknown parameters: ignored and dropped from the address.
- A brew is running or awaiting its result when the page restores: no change
  to existing locking rules.

## Requirements _(mandatory)_

### Functional Requirements

- **FR-001**: The guide MUST accept `ratio` as `1:N` or `N`, with N from 14 to
  18 inclusive and at most one decimal, and apply it to the ratio slider.
- **FR-002**: Any other `ratio` value MUST be ignored with the existing
  invalid-ratio notice; it MUST NOT be clamped.
- **FR-003**: The guide MUST accept optional `bean` and `roaster` text, strip
  control and invisible format characters, collapse whitespace, trim, and cap
  each at 80 characters.
- **FR-004**: When `bean` is present, step 2 MUST show "Recipe from Bean Book:
  <bean>" plus " by <roaster>" when a roaster is present, rendered as text,
  never as markup, with a link to Bean Book and a _Clear_ control.
- **FR-005**: The page address and Share link MUST keep `bean` and `roaster`
  while the note is shown, after the existing `ratio`, `water` and `coffee`.
- **FR-006**: _Clear_ MUST remove the note and the parameters.
- **FR-007**: When a brew starts with the note shown, step 6 MUST prefill
  _Beans / roast_ with the bean name.
- **FR-008**: A valid linked `ratio` MUST win over the restored last brew's
  ratio; the last brew's water amount MUST be kept.
- **FR-009**: Existing `water` and `coffee` parameters MUST keep working
  unchanged.
- **FR-010**: The parameter format MUST be documented for Bean Book.

### Key Entities

- **Recipe link**: `ratio`, `water`, `coffee` (existing), `bean`, `roaster`
  (new). See [contracts/recipe-link.md](contracts/recipe-link.md).
- **Bean Book context**: the cleaned bean and optional roaster for this visit.

## Success Criteria _(mandatory)_

### Measurable Outcomes

- **SC-001**: A Bean Book link opens the guide with the bean's ratio applied in
  one tap, for new and returning brewers.
- **SC-002**: No link value can change the page's markup or be applied outside
  the 1:14 to 1:18 range.
- **SC-003**: Every invalid or missing parameter leaves the guide in its normal
  state.
- **SC-004**: The note is readable and its _Clear_ control is at least 44 px
  tall on a 390 px wide screen.

## Assumptions

- Bean Book only links ratios it already validated to 14 to 18 with one
  decimal, and builds links with standard URL encoding.
- Bean Book's #135 consumes the contract in this spec.
- The guide does not fetch anything for this feature; the link carries all
  data.
