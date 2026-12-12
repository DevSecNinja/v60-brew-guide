# Contract: Bean Book V60 bean summary

Inbound, cross-origin, read-only. Published by Bean Book (DevSecNinja/brew-book#134).
Provisional until that PR lands; the URL and version are constants in `index.html`.

```text
GET https://coffee.ravensberg.org/api/v60-beans.json
Access-Control-Allow-Origin: https://v60.ravensberg.org
```

```json
{
  "version": 1,
  "generatedAt": "2026-12-12T12:00:00Z",
  "beans": [
    {
      "slug": "friedhats-kenya-aa",
      "name": "Kenya AA",
      "roaster": "Friedhats",
      "rating": 4.25,
      "ratio": 16,
      "grinder": "Kingrinder K6",
      "grindSetting": "80 clicks",
      "grindSize": "Medium",
      "url": "https://coffee.ravensberg.org/beans/friedhats-kenya-aa/"
    }
  ]
}
```

Validation in the guide (everything else is ignored):

| Field                     | Rule                                                                              | If invalid      |
| ------------------------- | --------------------------------------------------------------------------------- | --------------- |
| body                      | JSON object, at most 262,144 characters (256 Ki)                                  | reject response |
| `version`                 | exactly `1`                                                                       | reject response |
| `beans`                   | array; first 500 entries used                                                     | reject response |
| `slug`                    | `^[a-z0-9][a-z0-9-]{0,99}$`, unique                                               | skip bean       |
| `name`                    | text, cleaned, 1 to 80 characters                                                 | skip bean       |
| `roaster`                 | text, cleaned, up to 80 characters                                                | empty           |
| `rating`                  | number from 1 to 5                                                                | skip bean       |
| `ratio`                   | number from 14 to 18, at most one decimal                                         | drop field      |
| `grinder`, `grindSetting` | text, cleaned, up to 80 characters                                                | drop field      |
| `grindSize`               | one of Extra Fine, Fine, Medium-Fine, Medium, Medium-Coarse, Coarse, Extra Coarse | drop field      |
| `url`                     | `https:` URL on `coffee.ravensberg.org`                                           | drop field      |

Cleaning removes control and invisible format characters, collapses whitespace,
trims and caps the length. `null` is treated as missing. A response with no
valid beans is valid and shows "No beans yet".
