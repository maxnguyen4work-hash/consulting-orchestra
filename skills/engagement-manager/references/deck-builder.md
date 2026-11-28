# Deck Builder — from approved ghost deck to QA'd .pptx

Loaded by the EM at Step 10 when the output is a deck. Inputs: the approved ghost deck
(titles are locked — use them verbatim), the confidence-tagged findings, the source
list, and the brand chosen at intake.

---

## 0. Visual references (via deck-scout — never read the PDFs here)

Real winning decks live in
`<your-reference-decks-folder>\CBS Case Competition\`
(64 placed decks, ~2,700 slides). Reading them directly costs far too many tokens, so:

- **Database:** `catalog/slides.md`, one grep-able row per 2019+ slide: title, exhibit,
  layout, data shown (GDP, NPV, survey…), quality.
- **Step 9b, MATCH:** `deck-scout` (Sonnet, text only) maps each ghost slide to a
  reference slide; Max approves the table.
- **Step 10, STYLE:** `deck-scout` renders only those pages and returns a per-slide build
  spec plus render paths. Build from the spec; borrow layout and style only, never
  content, numbers, logos or photos. In §5 QA, compare each built slide's PNG with its
  reference render.
- **Graphics library:** `catalog/graphics/` — `palettes.md` (colours per deck, safe to reuse),
  `icons.md` (icon subjects winning decks use, by keyword), `sheets/` (clean contact sheets).
  Logos and team headshots were removed. **Icons in our decks come only from Lucide via
  `kit.icon(s, name, x, y, size, color)`** (`npm install lucide-static@0.469.0`): use the library
  to choose the subject and placement, never place an extracted image. Draw icons *after* any
  white-filled box they sit on.
- **When decks are added** (one-time, then never again):
  1. `py -I "<this folder>\build_deck_catalog.py" "<library folder>"` (no model)
  2. Haiku subagents tag the new contact sheets per `slide-tagging.md`
  3. `py -I "<this folder>\build_slide_db.py" "<library folder>"` (no model)

## 1. Brand

| Choice | Setting |
|---|---|
| Neutral consulting (default) | `{ primary: "0B3C5D", font: "Arial" }` — navy + derived tints, grey neutrals, one rust risk accent |
| Think Tank | Load `think-tank-format` and pass its primary/accent hexes and font |
| Company brand | Ask for primary hex, font (Office-safe?), logo/template; pass `{ primary, font }` |

Brand colour marks the point of each exhibit; everything else is grey or a tint.
The risk accent is only for risks, thresholds, and negative deltas.

## 2. Choose the exhibit for each slide (one message per slide)

| Message type | Exhibit | Kit helper |
|---|---|---|
| Size / range from Monte Carlo | P10–P50–P90 range bars, threshold line | `rangeBars` |
| How A became B (drivers of change) | Waterfall / bridge | `waterfall` |
| Compare categories | Native bar/column chart (editable) | `chart` |
| Before vs after, two periods | Clustered column | `chart` (2 series) |
| Who's present / capability comparison | Table with ●◐○ markers + tier tags | `table` |
| Scenarios, war-game, risks | Table: scenario · likelihood · impact · survives · pre-emption | `table` |
| Trend from qualitative statements | Line of dated points, labelled "heights illustrative, not data" | shapes |
| Recommendation | 3-column sequenced roadmap + decision gate bar | shapes + `callout` |
| Executive summary | SCR rows + key lines with confidence `band` pills | `band` |

This table is the shortlist. The full menu is `chart-arsenal.md` (80 chart types +
16 frameworks). Every deck runs through `framework-deck` (brand → mapping table gate →
build → QA); this file supplies the kit, geometry and QA script for its build step.

**Never draw a number you don't have.** Qualitative evidence gets a qualitative
exhibit (and says so in the scope line). Derived figures (residuals, growth computed
from two releases) are labelled "derived" in the source line.

## 3. Standard deck spine

1. Title (with "public sources only / tiers" note)
2. Executive summary — SCR + 3–5 key lines with confidence pills
3–N. One slide per key line (action title from the ghost deck)
N+1. Sizing (if sized) · war-game (if run)
N+2. Recommendation — sequenced, with a decision gate
N+3. Risks & open questions — confidence, what would change the call, how to close it
Appendix: sizing assumptions table, sources by tier, method notes

## 4. Build

```bash
mkdir -p engagements/<id>/build && cd engagements/<id>/build
npm init -y && npm install pptxgenjs@3.12.0
```

```js
const kit = require("~/.claude/skills/engagement-manager/references/deck-kit.js")(require("pptxgenjs"), { primary: "0B3C5D", font: "Arial" });
kit.titleSlide("Title", "Subtitle", "Engagement · date", "Public sources only. Figures tagged [A]/[B]/[C] or [Assumed].");
const s = kit.slide("<locked action title>", "<entity, geography, period, unit>", "<sources with tiers>");
kit.rangeBars(s, [{ label: "2026", p10: 2.2, p50: 3.0, p90: 4.1 }], { unit: "bn", threshold: 1, thresholdLabel: "Scale bar: 1bn" });
kit.save("../<Deck-name>.pptx");
```

Layout rules (from QA of earlier decks):
- Titles at 19pt wrap to two lines — keep exhibit content below y = 1.45.
- Everything an exhibit owns ends above y = 4.9; the source line sits at 4.98.
- Labels near a threshold or marker: place them so they don't cross the line.
- Table first column ≥ 0.45in when it holds IDs like "C1".
- Bullet lists: budget ~0.17in per line at 8.5pt when stacking sections.
- Every data slide: scope line (entity, geography, period, unit) + source line with tiers.
- Never pass an empty string as a text run (e.g. `callout(s, "", "")`) — PowerPoint refuses to open the file. The kit now guards `callout`; watch custom `addText` arrays.
- Two tables on one slide: place side by side — stacked tables overflow, since rows never render shorter than ~0.27in.

## 5. QA (always — render and look)

```powershell
& "~/.claude/skills/engagement-manager/references/qa-export.ps1" -Deck "<deck.pptx>" -Out "<scratchpad>\qa"
```

Read every PNG. Check: text overlapping lines/labels/source; text overflowing boxes;
empty placeholder labels; title contradicting its exhibit; wording vs. confidence band;
colour used decoratively. Fix in the build script, rebuild, re-export the changed
slides. Then run the rulebook's final checklist and log the deliverable in
engagement.md.
