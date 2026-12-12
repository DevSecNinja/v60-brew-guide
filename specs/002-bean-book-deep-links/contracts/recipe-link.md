# Contract: V60 Brew Guide recipe link

Inbound. Bean Book (and the guide's own Share button) builds this URL.

```text
https://v60.ravensberg.org/?ratio=1:<N>[&water=<g>][&coffee=<g>][&bean=<text>[&roaster=<text>]]
```

| Parameter | Required | Format                                                                   | Invalid value                                           |
| --------- | -------- | ------------------------------------------------------------------------ | ------------------------------------------------------- |
| `ratio`   | no       | `1:N` (preferred) or `N`; N 14 to 18 inclusive, at most one decimal, `.` | Ignored with a notice; default or last-brew ratio stays |
| `water`   | no       | Integer grams, 100 to 500                                                | Ignored                                                 |
| `coffee`  | no       | Dose in grams, 0.1 g steps; water is recomputed from dose and ratio      | Ignored                                                 |
| `bean`    | no       | Plain text                                                               | Empty after cleaning: no note                           |
| `roaster` | no       | Plain text, only used with `bean`                                        | Empty after cleaning: note without roaster              |

Rules:

- Build with `URLSearchParams` or `encodeURIComponent`; `+` and `%20` both mean
  a space.
- Text is cleaned: control and invisible format characters removed, whitespace
  collapsed, trimmed, capped at 80 characters. It is only ever displayed as
  text.
- Bean Book should send `ratio`, `bean` and `roaster`, and omit `ratio` when it
  has none. It should not send `water` or `coffee`.
- Unknown parameters are ignored and dropped when the guide rewrites the
  address.

Example:

```text
https://v60.ravensberg.org/?ratio=1%3A16&bean=Kenya+AA&roaster=Friedhats
```
