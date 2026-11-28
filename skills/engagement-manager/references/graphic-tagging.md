# Graphic tagging — one-time Haiku pass over the extracted graphics

Input: review sheets in `catalog/graphics/review/` (`<name>.png`), each up to 60 thumbnails,
numbered #1…#60 in red above each thumbnail (row by row, 10 per row).
Output: for each sheet, `catalog/graphics/review/<name>.tags.tsv`:

```
n<TAB>class<TAB>keywords
```

- One line per thumbnail present, `n` = the red number (digits only). No header.
- `class` — exactly one of:
  - `logo` — any company, brand, university, team or product logo or wordmark (incl. app logos, flags with text)
  - `headshot` — a photo of a real person's face or upper body (team members, portraits, executives)
  - `people-photo` — other real photos where people are the subject (groups, crowds, staff at work)
  - `photo` — real photos without people as the subject (buildings, products, landscapes)
  - `icon` — simple pictogram / symbol / flat or line icon (clip-art people icons count as icon)
  - `illustration` — larger drawn artwork, characters, scenes, isometric graphics
  - `chart` — chart, diagram, map, screenshot of a table or dashboard
  - `other` — blank, fragment, background, texture, unreadable
- `keywords` — 1–4 lowercase words for what it shows, e.g. `growth chart arrow`, `money coins`,
  `location pin`, `truck delivery`, `factory`, `handshake`. For `logo` write the brand if readable.

Rules: judge only what you see; when unsure between logo and icon, choose `logo` if any brand
name or trademark shape is visible. Write each TSV with the Write tool, then the next sheet.
Return only: "done N sheets, M lines" plus any sheet you could not read.
