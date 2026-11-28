# Slide tagging — one-time visual pass for the reference slide database

Run by Haiku subagents when decks are added to the library (not per engagement).
Input: a list of contact-sheet PNGs in `catalog/sheets/` (20 thumbnails each, labelled
p1…p20 in red — the label is the real page number in the deck).
Output: one TSV per sheet in `catalog/tags/`, same base name, `.tsv` extension:

```
page<TAB>exhibit<TAB>layout<TAB>q
```

- One line per thumbnail on the sheet, page number as printed in the red label (digits only).
- No header line, no other text in the file.

## exhibit — pick 1 (or 2 joined with "+") from this fixed list only

title · divider · agenda · exec-summary · text-bullets · icon-columns · kpi-tiles · bar ·
stacked-bar · line · pie · waterfall · scatter · bubble · 2x2-matrix · table · harvey-balls ·
heatmap · gantt · timeline · process-flow · funnel · issue-tree · framework-boxes · venn ·
map · persona · journey · mockup · org-chart · photo · quote · team · other

## layout — at most 10 words, describing the arrangement

Say where things sit, e.g. "3 columns, navy header bar, so-what box bottom",
"chart left, 3 callouts right", "full-bleed photo, one word centre".

## q — reuse quality as a reference for an executive deck

3 = clean and clear, reusable as a model · 2 = fine · 1 = too dense, decorative, photo-only or divider.

## Rules

- Judge only what you can see. Do not read or quote slide content beyond what layout needs.
- Write each TSV with the Write tool. Then move on to the next sheet.
- Return only: "done N sheets, M lines" plus any sheet you could not read.
