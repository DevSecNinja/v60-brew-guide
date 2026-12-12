# Research: Pick a bean and apply its previous brew settings

## When to fetch

- **Decision**: Fetch when the brewer opens the picker, with
  `credentials: 'omit'`, `referrerPolicy: 'no-referrer'`, `cache: 'no-cache'`
  and an 8 second timeout.
- **Rationale**: Principle V (private by default, user-initiated
  integrations). A page load makes no request to another origin.
- **Alternatives considered**: prefetch on load (a third-party request on every
  visit); a build-time copy (the guide has no build step).

## Last good copy

- **Decision**: Store the validated list plus fetch time in `localStorage`
  (`v60_bean_book_summary`) through the existing `readJSONStorage` and
  `writeJSONStorage` helpers.
- **Rationale**: The service worker treats cross-origin requests as
  network-only and its activate step deletes old cache buckets. Caching the
  response in the SW would add a new cached cross-origin rule (a caching-model
  change that the README says needs a `CACHE_NAME` bump) and the copy would be
  lost on the next bump. Local storage keeps only validated data, survives
  worker updates, works without a service worker, and matches how history and
  favorites already persist.
- **Alternatives considered**: SW network-first for the summary URL (changes
  the caching model and needs a cache bump); caching the raw response (stores
  unvalidated data).

## Validation

- **Decision**: Whole-response checks (size, JSON, `version`, `beans` array)
  reject the response; per-bean checks skip or drop fields as in the contract.
- **Rationale**: Principle III. Partial data is still useful, while an
  unexpected format version is not.

## Applying the ratio

- **Decision**: Set the slider value and run `handleSliderInput()` then
  `updateShareUrl()`, which already keeps the dose fixed for dose recipes,
  regenerates the table and syncs the address. Then set `beanBookContext`.
- **Rationale**: One code path for ratio changes, including the brew lock
  (`renderCompanion()` disables the button while a brew is active).

## CORS for previews

- Bean Book allows only `https://v60.ravensberg.org`. Local development and PR
  previews fail the request and show the unavailable message; tests stub
  `fetch`.
