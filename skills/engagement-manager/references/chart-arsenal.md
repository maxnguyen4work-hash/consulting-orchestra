# Chart Arsenal — every exhibit a deck may use

Loaded by the EM at Step 10 together with the `framework-deck` skill. This is the menu
for framework-deck's mapping table: pick each slide's exhibit **by the question it
answers**, never by looks. If a slide's data does not have the shape a chart needs,
the chart is wrong (framework-deck: "fit before form").

Build column — **every one of the 80 is buildable** (render-tested 2026-11-08, see below):
- **Native** = `kit.chart(s, type, series, opts)` with type `bar` | `col` | `line` | `area` | `pie` |
  `doughnut` | `scatter` | `bubble` | `radar` — editable data in PowerPoint. Prefer these.
- **Kit** = one `deck-kit.js` helper call — brand-styled, stays in the body area, `hi: true` marks
  the message, everything else grey.
- Usage example for every row: `chart-gallery.js` (one slide per chart, synthetic data);
  rendered result: `chart-gallery.pptx`. Copy the call, swap the data.
- "Rare" in the *Answers* sense still applies: word cloud, contour, sunburst, chord, horizon,
  radial charts and parallel coordinates are buildable but usually lose to a bar or table in
  an executive deck. Justify them in the mapping table.

Sources: chart families 1–80 from Faizaan Fareed's "80 Chart Types" Power BI report
(app.powerbi.com, pbiviz custom visuals, viewed 2026-11-08). Frameworks F1–F16 from the
`framework-deck` skill.

---

## A. Comparison — "which is bigger / better / where do we rank?" (23)

| # | Chart | Answers | Build |
|---|---|---|---|
| 1 | Bar chart | Rank categories (long labels) | Native `bar` (or `hbars` to highlight one) |
| 2 | Column chart | Compare few categories / periods | Native `col` |
| 3 | Grouped bar chart | Compare 2–3 series per category | Native `bar`, 2 series |
| 4 | Grouped column chart | Before vs after, us vs peer | Native `col`, 2 series |
| 5 | Lollipop chart | Ranking with many categories, less ink | Kit `lollipop` |
| 6 | Bullet chart | Actual vs target vs bands | Kit `bullet` |
| 7 | Dot plot | Value per category, many categories | Kit `dotPlot` |
| 8 | Dumbbell chart | Gap between two values (2024 vs 2026, us vs best) | Kit `dumbbell` |
| 9 | Pictogram | One headline count made tangible | Kit `pictogram` |
| 10 | Icon chart | Small counts by category | Kit `iconChart` |
| 11 | Range plot | Min–max or P10–P90 per item | Kit `rangeBars` |
| 12 | Radial bar chart | Progress of few items | Kit `radialBar` |
| 13 | Parallel coordinates | Items across many metrics | Kit `parallel` |
| 14 | Radar chart | Capability profile vs competitor (≤ 3 series) | Native `radar` |
| 15 | Nightingale (rose) chart | Cyclical category values | Kit `nightingale` |
| 16 | Waterfall chart | How A became B, drivers of change | Kit `waterfall` |
| 17 | Matrix | Values across two categorical axes | Kit `heatmap` (values on) |
| 18 | Small multiples | Same chart for each segment/market | Kit `smallMultiples` |
| 19 | Word cloud | Theme frequency in verbatims | Kit `wordCloud` |
| 20 | Slope chart | Rank/value change between two points | Kit `slope` |
| 21 | Table chart | Exact values, capability comparison | Kit `table` |
| 22 | Categorical scatter plot | Spread of values within each group | Kit `stripPlot` `vertical: true` |
| 23 | Quadrant chart | Two independent dimensions → 4 plays | Kit `quadrant` |

## B. Correlation — "does X move with Y?" (6)

| # | Chart | Answers | Build |
|---|---|---|---|
| 24 | Heatmap | Intensity across two categories | Kit `heatmap` |
| 25 | Bubble chart | X vs Y with size as third measure | Native `bubble` |
| 26 | Scatter plot | Relationship between two measures | Native `scatter` `lineSize: 0` |
| 27 | Connected scatter plot | How X–Y relationship moved over time | Native `scatter` `lineSize: 2` |
| 28 | Hexagonal binning | Density of many points | Kit `hexbin` |
| 29 | Contour plot | Density / surface over two measures | Kit `contour` (filled density bands) |

## C. Part-to-whole & hierarchy — "what is it made of?" (20)

| # | Chart | Answers | Build |
|---|---|---|---|
| 30 | Stacked bar chart | Mix per category | Native `bar` `barGrouping: "stacked"` / `"percentStacked"` |
| 31 | Stacked column chart | Mix over periods | Native `col` `barGrouping: "stacked"` |
| 32 | Diverging bar chart | Positive vs negative (survey agree/disagree, gains/losses) | Kit `divergingBars` |
| 33 | Population pyramid | Two-sided distribution (male/female by age) | Kit `divergingBars` `center: true` |
| 34 | Icon array | "3 in 10 customers…" | Kit `iconArray` |
| 35 | Waffle chart | Share out of 100 | Kit `waffle` |
| 36 | Pie chart | One share of a whole, ≤ 4 slices | Native `pie` |
| 37 | Donut chart | Share with headline number in centre | Native `doughnut` |
| 38 | Semicircle donut | Share / progress gauge | Kit `semiDonut` |
| 39 | Marimekko (Mekko) chart | Market by segment × player, width = size | Kit `mekko` |
| 40 | Treemap | Many parts of a whole, by size | Kit `treemap` |
| 41 | Circular treemap | Nested groups by size | Kit `circlePack` |
| 42 | Convex treemap | Nested groups by size | Kit `convexTreemap` (true Voronoi cells in a circle; flat or nested groups) |
| 43 | Dendrogram | Hierarchy / issue tree / clusters | Kit `tree` |
| 44 | Venn diagram | Overlap of 2–3 groups | Kit `venn` |
| 45 | Euler diagram | Proportional overlap | Kit `euler` |
| 46 | Circular gauge | One KPI vs target | Kit `gauge` (or `kpiTile` for dashboards) |
| 47 | Sunburst chart | Multi-level hierarchy share | Kit `sunburst` (2 levels) |
| 48 | Pyramid chart | Tiered hierarchy (needs pyramid, tiers) | Kit `pyramid` |
| 49 | Funnel chart | Conversion stage to stage | Kit `funnel` |

## D. Data over time — "how has it changed?" (12)

| # | Chart | Answers | Build |
|---|---|---|---|
| 50 | Area chart | Volume trend | Native `area` |
| 51 | Stacked area chart | Mix trend over time | Native `area` `barGrouping: "stacked"` |
| 52 | Stream graph | Many categories' flow over time | Kit `streamGraph` |
| 53 | Bump chart | Rank changes over periods | Kit `bump` |
| 54 | Bump area chart | Rank + size over periods | Kit `bumpArea` |
| 55 | Line chart | Trend of 1–4 series | Native `line` |
| 56 | Spline chart | Smoothed trend | Native `line` `lineSmooth: true` |
| 57 | Step line chart | Changes at discrete points (price, policy) | Kit `stepLine` |
| 58 | Candlestick chart | Open/high/low/close per period | Kit `candles` |
| 59 | Gantt chart | Roadmap, workplan, phasing | Kit `gantt` (groups, milestones, gate) |
| 60 | Barcode chart | Events in time | Kit `barcode` |
| 61 | OHLC chart | Price range per period | Kit `candles` `mode: "ohlc"` |

## E. Distribution — "how spread out is it?" (11)

| # | Chart | Answers | Build |
|---|---|---|---|
| 62 | Density plot | Shape of a distribution (Monte Carlo output) | Kit `density` (KDE + P10/P50/P90) |
| 63 | Ridgeline plot | Distributions across groups | Kit `ridgeline` |
| 64 | Horizon chart | Long series, compact | Kit `horizon` |
| 65 | Histogram | Frequency by bin | Kit `histogram` (native, editable) |
| 66 | Radial histogram | Frequency by hour/month (cyclical) | Kit `nightingale` `inner: 0.45` |
| 67 | Strip plot | All values on one axis | Kit `stripPlot` |
| 68 | Jitter plot | Strip plot with overlap spread | Kit `stripPlot` `mode: "jitter"` |
| 69 | One-dimensional heatmap | Intensity along one axis | Kit `heatmap` (one row) |
| 70 | Beeswarm chart | Every point, by group | Kit `stripPlot` `mode: "beeswarm"` |
| 71 | Box plot | Median, quartiles, outliers by group | Kit `boxPlot` |
| 72 | Violin plot | Distribution shape by group | Kit `violin` |

## F. Geospatial & flow — "where? what flows where?" (8)

| # | Chart | Answers | Build |
|---|---|---|---|
| 73 | Geographic heatmap | Intensity by location | Kit `geoDots` (lat/lon; optional outline or basemap image) |
| 74 | Choropleth map | Value by region/country | Kit `choropleth` + `await kit.loadMap("VNM")` (any ISO3, or `"world"`); `groups` rolls old provinces into merged ones. Country map first: see SKILL.md Step 1 |
| 75 | Tile map | Value by region, equal-size tiles | Kit `tileMap` |
| 76 | Chord diagram | Flows between groups | Kit `chord` |
| 77 | Arc diagram | Links between items on a line | Kit `arcDiagram` |
| 78 | Sankey diagram | Volume from source to destination | Kit `sankey` (two-stage) |
| 79 | Network diagram | Relationships / ecosystem | Kit `network` |
| 80 | Flowchart | Process, decision logic | Kit `flowchart` |

---

## G. Consulting frameworks (from framework-deck)

| # | Framework | Answers | Build |
|---|---|---|---|
| F1 | Porter's Five Forces | Where industry profit pressure comes from | Kit `fiveForces` |
| F2 | BCG growth-share matrix | Which businesses to invest / harvest | Kit `quadrant` with `r` sizes |
| F3 | Value chain | Where value / cost sits across sequential activities | Kit `valueChain` |
| F4 | McKinsey Three Horizons | Balance of core vs emerging vs future bets | Shapes |
| F5 | Pareto | Which few items drive most of the total | Kit `pareto` |
| F6 | Mekko (market map) | Segment size × share in one picture | Kit `mekko` |
| F7 | Parfait | Growth concentrated in which segments | Native `bar` stacked col |
| F8 | KPC comb | Key purchase criteria: importance vs our rating | Shapes |
| F9 | Harvey balls | Qualitative ratings across options | Kit `harveyGrid` / `harvey` |
| F10 | Happy line | Value vs price positioning | Shapes |
| F11 | Channel map | How product reaches customer, volume per path | Shapes |
| F12 | Crocodile chart | Price/cost gap opening over time | Shapes |
| F13 | Dashboard / KPI scorecard | Status vs target, RAG | Kit `kpiTile` grid |
| F14 | Issue tree | How the question breaks down (MECE) | Kit `tree` |
| F15 | SCR executive summary | Situation–complication–resolution + confidence | Kit `band` |
| F16 | Sequenced roadmap + gate | What to do, in what order, decision point | Kit `gantt` + `callout` |

---

## Quick picker (question → first choice → backup)

| The slide says… | First choice | Backup |
|---|---|---|
| X is the biggest / we rank Nth | 1 Bar | 5 Lollipop |
| A became B because of… | 16 Waterfall | 30 Stacked bar |
| We lag the leader by… | 8 Dumbbell | 6 Bullet |
| Mix is shifting toward… | 51 Stacked area | 31 Stacked column |
| Growth is concentrated in… | F7 Parfait | 39 Mekko |
| Few items drive most of… | F5 Pareto | 1 Bar |
| X rises with Y | 26 Scatter | 25 Bubble |
| Two dimensions sort the options | 23 Quadrant / F2 BCG | 21 Table |
| Market size is likely X–Y | 11 Range plot | 62 Density |
| Customers drop off at stage… | 49 Funnel | 78 Sankey |
| Value flows from … to … | 78 Sankey | F11 Channel map |
| Regions differ sharply | 75 Tile map | 74 Choropleth |
| Competitors differ on capabilities | F9 Harvey balls | 14 Radar |
| We're on/off track | F13 Dashboard | 6 Bullet |
| Do this, then this | F16 Roadmap | 59 Gantt |

**Never:** 3D charts, pies with > 4 slices, two y-axes unless the second is a cumulative %,
rainbow colours. Brand colour marks the message bar/point only; everything else grey.
