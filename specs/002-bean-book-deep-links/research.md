# Research: Accept recipe deep links from Bean Book

## Reuse the Share format

- **Decision**: Keep `ratio` (and `water`, `coffee`) exactly as Share writes
  and parses them; add only `bean` and `roaster`.
- **Rationale**: `parseRatioParam()` already accepts `1:N` or `N`, enforces the
  slider's 14 to 18 range and 0.1 step, and `applyUrlParams()` reports invalid
  values. One format means Bean Book links, Share links and old links all keep
  working.
- **Alternatives considered**: a separate `?bb=` payload or hash fragment
  (second format to maintain); clamping (silently changes the recipe).

## Last-brew restore

- **Finding**: On startup, when no URL parameter selected a recipe,
  `restoreRecipe(lastBrew.recipe, lastBrew.ratio)` re-applies the previous
  ratio, which overrides a ratio-only link (`?ratio=1:16`) for every returning
  brewer.
- **Decision**: When the link has a valid ratio, restore the last brew's water
  amount at the linked ratio instead.

## Untrusted text

- **Decision**: Remove `\p{Cc}` and `\p{Cf}` characters (controls, bidi
  overrides, zero-width), collapse whitespace, trim and cap at 80 characters,
  then assign with `textContent`. Share rebuilds the address with
  `URLSearchParams`.
- **Rationale**: Principle III. `\p{Cf}` stops right-to-left overrides from
  visually reordering the note. 80 characters fits Bean Book bean and roaster
  names and the step 2 card on a phone.

## Placement

- **Decision**: A compact note at the top of step 2 with a Bean Book link and a
  _Clear_ button styled like the existing _Manage_ button.
- **Rationale**: Step 2 is where the ratio is chosen and is visible on load.
