# Contract: Bean Review prefill link

Outbound only. The guide builds this URL; GitHub renders the form.

```text
https://github.com/DevSecNinja/brew-book/issues/new
  ?template=bean-review.yml
  &brew_method=V60 / Pour-over
  &brew_ratio=1:<ratio, one decimal>
  [&name=<beans text>]
  [&grind_source=Ground by me&grind_setting=<grind text>]
```

Rules:

- Parameters are serialized with `URLSearchParams` in the order above.
- Text values are trimmed, control characters (U+0000 to U+001F, U+007F) are
  removed and values are capped at 120 characters, the guide's input limit.
- Empty optional values are omitted. `grind_source` is sent only together with
  `grind_setting`.
- No other field is sent. In particular `rating` is never prefilled.

Example: 15.0 g coffee, 250 g water, beans "Ethiopia Guji", grind "K6 80 clicks":

```text
https://github.com/DevSecNinja/brew-book/issues/new?template=bean-review.yml&brew_method=V60+%2F+Pour-over&brew_ratio=1%3A16.7&name=Ethiopia+Guji&grind_source=Ground+by+me&grind_setting=K6+80+clicks
```
