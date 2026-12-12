# Research: Log a finished brew to Bean Book

## GitHub issue-form prefill

- **Decision**: Build `https://github.com/DevSecNinja/brew-book/issues/new?template=bean-review.yml&<field id>=<value>`.
- **Rationale**: GitHub's docs ([Creating an issue from a URL query](https://docs.github.com/en/issues/tracking-your-work-with-issues/using-issues/creating-an-issue#creating-an-issue-from-a-url-query))
  support `template` and say URL query parameters can fill issue-form fields;
  the [form schema](https://docs.github.com/en/communities/using-templates-to-encourage-useful-issues-and-pull-requests/syntax-for-githubs-form-schema#keys)
  says a field's `id` is its canonical prefill key. Text inputs take any
  value. Dropdown prefill is not described in detail there; it selects an
  option only when the value equals the option text, which Bean Book confirmed
  for its own form. The guide therefore sends dropdown values as exact
  constants.
- **Alternatives considered**: `body=` with free text (ignored by issue forms);
  the GitHub API (needs a token and a backend, violates Principles I and V).

## Field mapping (brew-book `.github/ISSUE_TEMPLATE/bean-review.yml`)

| Field id        | Type     | Guide value                               |
| --------------- | -------- | ----------------------------------------- |
| `brew_method`   | dropdown | always `V60 / Pour-over`                  |
| `brew_ratio`    | input    | `1:N`, one decimal                        |
| `name`          | input    | _Beans / roast_ text, when present        |
| `grind_source`  | dropdown | `Ground by me`, only with a grind setting |
| `grind_setting` | input    | _Grinder / setting_ text, when present    |

- `grind_source` is required for Bean Book to keep `grinder` and
  `grind_setting` (confirmed by the Bean Book session).
- `rating`, `roaster`, `roaster_other`, `grinder` and `grind_size` are not
  sent: the guide does not collect them. The guide stores grinder and setting
  as one string, so it goes to `grind_setting` rather than guessing a split.

## Ratio format

- **Decision**: `1:` plus water ÷ coffee rounded to one decimal, e.g. `1:16.7`.
- **Rationale**: Bean Book's parser accepts `1:16`, `1/16`, `16` and decimals
  with `.` or `,`, and prefers `1:16`. One decimal matches the guide's ratio
  slider and Bean Book's summary.
- **Fallback**: When the measured dose or water is not a valid measurement
  (0.1 to 2000 g in 0.1 g steps), use the recipe target ratio.

## Placement

- **Decision**: Step 6 plus each history entry; footer for the general link.
- **Rationale**: Step 6 appears exactly when the brew finishes. Saving hides
  it, so history keeps the action available. The header stays a clean title.
