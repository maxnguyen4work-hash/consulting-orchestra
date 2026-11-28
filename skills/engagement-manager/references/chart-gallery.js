// Chart gallery — one slide per chart-arsenal entry (#1–#80 + frameworks), synthetic data.
// Doubles as the usage example for every deck-kit helper.
// Run from a build folder that has pptxgenjs@3.12.0 and lucide-static@0.469.0 installed:
//   node "<this file>" "<out.pptx>"
const req = m => require(require.resolve(m, { paths: [process.cwd()] }));
const kit = require("./deck-kit.js")(req("pptxgenjs"), { primary: "0B3C5D", font: "Arial" });
const out = process.argv[2] || "chart-gallery.pptx";
const B = { x: 0.4, y: 1.5, w: 9.2, h: 3.4 }; // body area for native charts
const src = "Synthetic demo data — chart gallery";
const S = (n, name, title) => kit.slide(title, `#${n} ${name} · Test company, Vietnam · illustrative`, src);
const C = kit.C;
let seed = 3; const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
const norm = (m, sd) => m + sd * Math.sqrt(-2 * Math.log(rnd() + 1e-9)) * Math.cos(2 * Math.PI * rnd());
const sample = (n, m, sd) => Array.from({ length: n }, () => Math.round(norm(m, sd) * 10) / 10);
const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const lineOpts = { showValue: false, valAxisHidden: false, valAxisLabelFontSize: 8, valGridLine: { color: "EEEEEE", size: 0.5 }, lineDataSymbol: "none", lineSize: 2 };
let s;

kit.titleSlide("Chart gallery", "80 chart types + consulting frameworks, built with deck-kit", "Engagement-manager chart arsenal · 2026-11-08", "Synthetic data. Every slide is one call to a deck-kit helper or a native chart.");

// ---------------- A. Comparison ----------------
s = S(1, "Bar chart", "Brand X has the largest share of shelf, nearly double the next brand");
kit.chart(s, "bar", [{ name: "Share", labels: ["Brand F", "Brand E", "Brand D", "Brand C", "Brand B", "Brand X"], values: [6, 9, 11, 14, 18, 34] }], Object.assign({}, B, { chartColors: [C.T2] }));
s = S(2, "Column chart", "Revenue has grown every year since 2021");
kit.chart(s, "col", [{ name: "Revenue $m", labels: ["2021", "2022", "2023", "2024", "2025"], values: [22, 26, 31, 35, 42] }], B);
s = S(3, "Grouped bar chart", "We out-score Competitor A on quality and price but trail on speed");
kit.chart(s, "bar", [{ name: "Competitor A", labels: ["Speed", "Service", "Price", "Quality"], values: [78, 70, 62, 74] }, { name: "Us", labels: ["Speed", "Service", "Price", "Quality"], values: [64, 71, 75, 86] }], B);
s = S(4, "Grouped column chart", "Every region grew volume in 2026, the South fastest");
kit.chart(s, "col", [{ name: "2025", labels: ["North", "Central", "South", "Export"], values: [40, 22, 51, 30] }, { name: "2026", labels: ["North", "Central", "South", "Export"], values: [44, 24, 63, 33] }], B);
s = S(5, "Lollipop chart", "Brand X leads on awareness; the next four are bunched within six points");
kit.lollipop(s, [{ label: "Brand X", value: 62, hi: true }, { label: "Brand B", value: 48 }, { label: "Brand C", value: 45 }, { label: "Brand D", value: 44 }, { label: "Brand E", value: 42 }, { label: "Brand F", value: 30 }], { fmt: v => v + "%" });
s = S(6, "Bullet chart", "Two of four regions are behind target going into Q4");
kit.bullet(s, [{ label: "North", actual: 112, target: 100 }, { label: "Central", actual: 84, target: 100 }, { label: "South", actual: 97, target: 100 }, { label: "Export", actual: 120, target: 110 }], { max: 140 });
s = S(7, "Dot plot", "Our prices sit between the two main competitors in every market");
kit.dotPlot(s, [{ label: "Vietnam", values: [96, 100, 108] }, { label: "Thailand", values: [92, 101, 110] }, { label: "Indonesia", values: [90, 99, 104] }, { label: "Cambodia", values: [88, 97, 112], hi: true }, { label: "Bangladesh", values: [85, 95, 102] }], { series: ["Competitor B", "Us", "Competitor A"], min: 80, max: 115, ticks: [80, 90, 100, 110] });
s = S(8, "Dumbbell chart", "We trail the category leader on every service metric, most on delivery");
kit.dumbbell(s, [{ label: "On-time delivery", a: 78, b: 94, hi: true }, { label: "Order accuracy", a: 91, b: 97 }, { label: "First-call resolution", a: 64, b: 72 }, { label: "NPS", a: 22, b: 41 }], { aName: "Us", bName: "Leader" });
s = S(9, "Pictogram", "The new plant would create about 7,000 jobs");
kit.pictogram(s, 7000, { per: 1000, unit: "workers", icon: "user", cols: 7, size: 0.5, big: "7,000", label: "direct jobs at full capacity (2029)" });
s = S(10, "Icon chart", "HCMC ships more than the other two plants combined");
kit.iconChart(s, [{ label: "HCMC plant", value: 9, hi: true, icon: "truck" }, { label: "Hanoi plant", value: 5, icon: "truck" }, { label: "Da Nang plant", value: 3, icon: "truck" }], { per: 1, unit: "thousand shipments / month", size: 0.36 });
s = S(11, "Range plot", "The 2030 market is likely USD 2.6–4.8bn, clearing the 2bn bar in every case");
kit.rangeBars(s, [{ label: "2026", p10: 1.4, p50: 1.9, p90: 2.5 }, { label: "2028", p10: 2.0, p50: 2.7, p90: 3.6 }, { label: "2030", p10: 2.6, p50: 3.5, p90: 4.8 }], { unit: "bn", threshold: 2, thresholdLabel: "Scale bar: 2bn", perUnit: 1.25, max: 5, gap: 0.95 });
s = S(12, "Radial bar chart", "Only the South has passed 90% of its annual target");
kit.radialBar(s, [{ label: "South", value: 92, hi: true }, { label: "North", value: 81 }, { label: "Export", value: 74 }, { label: "Central", value: 63 }], { max: 100, fmt: v => v + "%" });
s = S(13, "Parallel coordinates", "Supplier C is the only one strong on both quality and ESG");
kit.parallel(s, [{ label: "Supplier A", values: [8, 6, 12, 90, 40] }, { label: "Supplier B", values: [6, 7, 9, 60, 55] }, { label: "Supplier C", values: [7, 9, 10, 75, 85], hi: true }, { label: "Supplier D", values: [5, 5, 14, 120, 30] }], { axes: ["Price score", "Quality", "Lead time (d)", "Capacity (k)", "ESG score"] });
s = S(14, "Radar chart", "Competitor A's profile is broader; we spike only on quality");
kit.chart(s, "radar", [{ name: "Competitor A", labels: ["Quality", "Price", "Speed", "Digital", "Service", "ESG"], values: [7, 6, 8, 8, 7, 7] }, { name: "Us", labels: ["Quality", "Price", "Speed", "Digital", "Service", "ESG"], values: [9, 7, 5, 4, 6, 5] }], Object.assign({}, B, { x: 2.2, w: 5.6, radarStyle: "standard", showValue: false, valAxisHidden: true, lineDataSymbol: "circle", lineSize: 2 }));
s = S(15, "Nightingale chart", "Orders peak in the pre-season months of March and September");
kit.nightingale(s, months.map((m, i) => ({ label: m, value: [40, 55, 92, 60, 45, 38, 42, 58, 95, 66, 50, 44][i], hi: i === 2 || i === 8 })));
s = S(16, "Waterfall chart", "Price and mix added more profit than volume lost");
kit.waterfall(s, [{ label: "FY25 EBIT", delta: 30, color: C.T2 }, { label: "Volume", delta: -6 }, { label: "Price", delta: 9 }, { label: "Mix", delta: 5 }, { label: "Costs", delta: -4 }], { perUnit: 0.055, y0: 3.9, totalLabel: "FY26 EBIT", labelY: 4.0 });
s = S(17, "Matrix", "Heat transfer in the South is the single largest product–region cell");
kit.heatmap(s, { rows: ["Core labels", "Heat transfer", "PFL", "RFID"], cols: ["North", "Central", "South", "Export"], values: [[12, 6, 14, 9], [9, 4, 21, 8], [7, 3, 9, 6], [3, 1, 5, 7]] }, { fmt: v => "$" + v + "m", hiCell: [1, 2], cellH: 0.6 });
s = S(18, "Small multiples", "Demand grew in every market, but only Vietnam accelerated in 2026");
kit.smallMultiples(s, ["Vietnam", "Thailand", "Indonesia", "Cambodia", "Bangladesh", "India"].map((m, i) => ({ title: m, hi: i === 0, series: [{ name: m, labels: ["21", "22", "23", "24", "25", "26"], values: i === 0 ? [20, 22, 24, 26, 29, 36] : [20, 21 + i % 2, 23, 24 + (i % 3), 25, 26 + (i % 2)] }] })), { min: 15, max: 40 });
s = S(19, "Word cloud", "Buyers talk about speed and traceability more than price");
kit.wordCloud(s, [["Speed", 40, true], ["Traceability", 36, true], ["Price", 22], ["Quality", 20], ["Sustainability", 18], ["Samples", 14], ["Lead time", 13], ["Service", 11], ["Digital", 10], ["Compliance", 9], ["Colour match", 8], ["MOQ", 7], ["Packaging", 6], ["Returns", 5]].map(([text, weight, hi]) => ({ text, weight, hi })));
s = S(20, "Slope chart", "Heat transfer overtook core labels as the second-largest line");
kit.slope(s, [{ label: "Core labels", a: 40, b: 31 }, { label: "Heat transfer", a: 18, b: 33, hi: true }, { label: "PFL", a: 25, b: 22 }, { label: "RFID", a: 9, b: 14 }], { left: "2024", right: "2026", fmt: v => v + "%" });
s = S(21, "Table", "Competitor A is the only rival present in all four segments");
kit.table(s, [["Competitor", "Core labels", "Heat transfer", "PFL", "RFID", "Tier"], ["Competitor A", "●", "●", "●", "●", "Global"], ["Competitor B", "●", "◐", "○", "●", "Global"], ["Competitor C", "●", "●", "○", "○", "Regional"], ["Local converters", "◐", "○", "○", "○", "Local"]], { x: 0.4, y: 1.6, w: 9.2, colW: [2.4, 1.4, 1.4, 1.4, 1.4, 1.2], fontSize: 10, align: "center" });
s = S(22, "Categorical scatter plot", "Online orders are smaller but far less variable than distributor orders");
kit.stripPlot(s, [{ label: "Direct", values: sample(40, 50, 12) }, { label: "Distributor", values: sample(40, 62, 22), hi: true }, { label: "Online", values: sample(40, 28, 6) }], { mode: "jitter", vertical: true, min: 0, max: 120, ticks: [0, 40, 80, 120], fmt: v => "$" + v + "k" });
s = S(23, "Quadrant chart", "Only two segments are both attractive and winnable");
kit.quadrant(s, [{ label: "Sportswear", x: 78, y: 82, hi: true }, { label: "Workwear", x: 66, y: 64, hi: true }, { label: "Fast fashion", x: 30, y: 75 }, { label: "Luxury", x: 70, y: 25 }, { label: "Kidswear", x: 25, y: 30 }], { xLabel: "Ability to win", yLabel: "Market attractiveness", quads: ["Build capability", "Invest to lead", "Deprioritise", "Harvest"] });

// ---------------- B. Correlation ----------------
s = S(24, "Heatmap", "Order intake clusters on weekday mornings");
kit.heatmap(s, { rows: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"], cols: Array.from({ length: 12 }, (_, i) => `${i + 7}h`), values: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d, r) => Array.from({ length: 12 }, (_, h) => Math.round((r < 5 ? 1 : 0.3) * (60 * Math.exp(-((h - 2.5) ** 2) / 6) + 20 * Math.exp(-((h - 7) ** 2) / 4)) + 5))) }, { values: false, cellH: 0.42 });
s = S(25, "Bubble chart", "The largest accounts are also the most profitable");
kit.chart(s, "bubble", [{ name: "X", values: [10, 25, 40, 55, 70, 85] }, { name: "Margin %", values: [12, 15, 18, 22, 24, 28], sizes: [4, 6, 9, 12, 16, 22] }], Object.assign({}, B, { showValue: false, valAxisHidden: false, catAxisHidden: false, catAxisMinVal: 0, catAxisMaxVal: 100, showLegend: false, valAxisTitle: "Gross margin %", showValAxisTitle: true, catAxisTitle: "Annual volume (m units)", showCatAxisTitle: true, chartColors: [C.T1] }));
s = S(26, "Scatter plot", "Higher sampling rounds go with longer time-to-first-order");
const sx = Array.from({ length: 30 }, () => Math.round((1 + rnd() * 5) * 10) / 10);
kit.chart(s, "scatter", [{ name: "Rounds", values: sx }, { name: "Days to first order", values: sx.map(x => Math.round(20 + x * 9 + norm(0, 6))) }], Object.assign({}, B, { showValue: false, showLegend: false, valAxisHidden: false, lineSize: 0, lineDataSymbolSize: 7, chartColors: [C.P], valAxisTitle: "Days to first order", showValAxisTitle: true, catAxisTitle: "Sampling rounds", showCatAxisTitle: true }));
s = S(27, "Connected scatter plot", "Each price cut since 2022 bought less extra volume than the last");
kit.chart(s, "scatter", [{ name: "Price", values: [100, 96, 92, 89, 87] }, { name: "Volume index", values: [100, 112, 119, 123, 125] }], Object.assign({}, B, { showValue: false, showLegend: false, valAxisHidden: false, lineSize: 2, lineDataSymbol: "circle", lineDataSymbolSize: 9, chartColors: [C.P], valAxisMinVal: 95, catAxisTitle: "Price index (2022 = 100) → 2026", showCatAxisTitle: true, valAxisTitle: "Volume index", showValAxisTitle: true }));
const cloud = Array.from({ length: 500 }, () => { const x = norm(50, 15); return { x, y: 0.8 * x + norm(10, 9) }; });
s = S(28, "Hexagonal binning", "Most of 500 orders cluster at mid size and mid margin");
kit.hexbin(s, cloud, { xMin: 0, xMax: 100, yMin: 0, yMax: 100, xLabel: "Order size", yLabel: "Margin", hex: 0.3 });
s = S(29, "Contour plot", "Order density peaks around $50k orders at 50% margin");
kit.contour(s, cloud, { xMin: 0, xMax: 100, yMin: 0, yMax: 100, xLabel: "Order size", yLabel: "Margin" });

// ---------------- C. Part-to-whole & hierarchy ----------------
s = S(30, "Stacked bar chart", "RFID is a bigger share of the mix in Export than anywhere else");
kit.chart(s, "bar", ["Core", "Heat transfer", "PFL", "RFID"].map((n, i) => ({ name: n, labels: ["Central", "North", "South", "Export"], values: [[50, 45, 40, 30], [20, 25, 35, 25], [20, 20, 15, 15], [10, 10, 10, 30]][i] })), Object.assign({}, B, { barGrouping: "percentStacked", chartColors: [C.G, C.LIGHT, C.PALE, C.P], dataLabelPosition: "ctr", dataLabelColor: C.INK }));
s = S(31, "Stacked column chart", "Heat transfer has doubled its share of revenue since 2022");
kit.chart(s, "col", ["Core", "Heat transfer", "Other"].map((n, i) => ({ name: n, labels: ["2022", "2023", "2024", "2025", "2026"], values: [[20, 21, 21, 22, 22], [6, 8, 10, 12, 14], [8, 8, 9, 9, 10]][i] })), Object.assign({}, B, { barGrouping: "stacked", chartColors: [C.G, C.P, C.LIGHT], dataLabelPosition: "ctr", dataLabelColor: C.WHITE }));
s = S(32, "Diverging bar chart", "Buyers agree on quality but are split on price");
kit.divergingBars(s, [{ label: "Quality is consistent", left: 12, right: 78 }, { label: "Delivery is reliable", left: 30, right: 55 }, { label: "Price is fair", left: 46, right: 41, hi: true }, { label: "Digital tools help", left: 38, right: 35 }], { leftName: "Disagree %", rightName: "Agree %", max: 80, fmt: v => v + "%" });
s = S(33, "Population pyramid", "The workforce is young: two-thirds of workers are under 35");
kit.divergingBars(s, [["55+", 2, 3], ["45–54", 5, 6], ["35–44", 9, 10], ["25–34", 16, 20], ["18–24", 12, 17]].map(([label, left, right]) => ({ label, left, right })), { leftName: "Male %", rightName: "Female %", center: true, max: 20, fmt: v => v + "%" });
s = S(34, "Icon array", "Three in ten buyers have switched supplier in the last two years");
kit.iconArray(s, 3, 10, { icon: "user", size: 0.5, cols: 5, label: "of apparel buyers switched label supplier since 2024 (n = 120)" });
s = S(35, "Waffle chart", "Seven in ten buyers now ask for traceability data at tender");
kit.waffle(s, 70, { label: "of 120 surveyed apparel buyers ask for traceability data at tender" });
s = S(36, "Pie chart", "One customer accounts for over a third of revenue");
kit.chart(s, "pie", [{ name: "Revenue", labels: ["Customer A", "Customers B–E", "All others"], values: [36, 41, 23] }], Object.assign({}, B, { x: 2.6, w: 4.8, chartColors: [C.P, C.T3, C.LIGHT], showPercent: true, showValue: false, showLegend: true, legendPos: "r", dataLabelColor: C.WHITE, dataLabelPosition: "ctr" }));
s = S(37, "Donut chart", "Sustainable materials are now 42% of what we buy");
kit.chart(s, "doughnut", [{ name: "Spend", labels: ["Recycled / certified", "Conventional"], values: [42, 58] }], Object.assign({}, B, { x: 2.6, w: 4.8, chartColors: [C.P, C.LIGHT], holeSize: 62, showPercent: true, showValue: false, showLegend: true, legendPos: "r" }));
s = S(38, "Semicircle donut", "We are 64% of the way to the 2027 recycled-materials goal");
kit.semiDonut(s, 64, { label: "of the 2027 goal (60% recycled inputs) reached" });
s = S(39, "Marimekko chart", "Sportswear is the largest segment and the only one we lead");
kit.mekko(s, [{ label: "Sportswear", parts: [{ label: "Us", value: 30, hi: true }, { label: "Comp A", value: 25 }, { label: "Other", value: 45 }] }, { label: "Fast fashion", parts: [{ label: "Us", value: 10, hi: true }, { label: "Comp A", value: 35 }, { label: "Other", value: 25 }] }, { label: "Workwear", parts: [{ label: "Us", value: 8, hi: true }, { label: "Comp A", value: 12 }, { label: "Other", value: 20 }] }, { label: "Kids", parts: [{ label: "Us", value: 3, hi: true }, { label: "Other", value: 12 }] }], { unit: "USD m" });
const brands = [["Nike", 38], ["Adidas", 26], ["Uniqlo", 18], ["H&M", 14], ["Zara", 12], ["Puma", 8], ["Decathlon", 7], ["Others", 15]];
s = S(40, "Treemap", "Two brands make up almost half of our label volume");
kit.treemap(s, brands.map(([label, value], i) => ({ label, value, hi: i < 2 })), { fmt: v => v + "m" });
s = S(41, "Circular treemap", "Two brands make up almost half of our label volume");
kit.circlePack(s, brands.map(([label, value], i) => ({ label, value, hi: i < 2 })), { fmt: v => v + "m" });
s = S(42, "Convex treemap", "Two brands make up almost half of our label volume");
kit.convexTreemap(s, brands.map(([label, value], i) => ({ label, value, hi: i < 2 })), { fmt: v => v + "m" });
s = S(43, "Dendrogram", "Margin decline breaks into three price and two cost drivers");
kit.tree(s, { label: "Why did margin fall 3 pts?", children: [{ label: "Price", children: [{ label: "Tender discounts" }, { label: "Mix to low-price SKUs", hi: true }, { label: "FX pass-through" }] }, { label: "Cost", children: [{ label: "Yarn prices" }, { label: "Sampling rework", hi: true }] }] });
s = S(44, "Venn diagram", "Only a small group of buyers needs all three: RFID, traceability and speed");
kit.venn(s, [{ label: "Need RFID" }, { label: "Need traceability" }, { label: "Need < 7-day lead time" }], { overlaps: { AB: "18%", AC: "9%", BC: "14%", ABC: "6%" } });
s = S(45, "Euler diagram", "Every RFID buyer is already a core-label buyer");
kit.euler(s, [{ label: "Core-label buyers", value: 120, x: 0.42, y: 0.52 }, { label: "RFID buyers", value: 28, x: 0.47, y: 0.6, hi: true }, { label: "Heat-transfer buyers", value: 55, x: 0.72, y: 0.48 }]);
s = S(46, "Circular gauge", "On-time delivery is at 78%, well short of the 95% target");
kit.gauge(s, 78, { min: 0, max: 100, target: 95, label: "On-time delivery, Oct 2026", fmt: v => v + "%" });
s = S(47, "Sunburst chart", "Apparel is 70% of revenue, and sportswear is most of that");
kit.sunburst(s, [{ label: "Apparel", children: [{ label: "Sportswear", value: 34 }, { label: "Fashion", value: 22 }, { label: "Workwear", value: 14 }] }, { label: "Footwear", children: [{ label: "Athletic", value: 12 }, { label: "Casual", value: 6 }] }, { label: "Home", children: [{ label: "Textiles", value: 8 }, { label: "Other", value: 4 }] }]);
s = S(48, "Pyramid chart", "Most accounts sit in the transactional tier");
kit.pyramid(s, [{ label: "Strategic", note: "8 accounts · 45% of revenue · joint roadmap", hi: true }, { label: "Key", note: "25 accounts · 30% of revenue" }, { label: "Core", note: "90 accounts · 18% of revenue" }, { label: "Transactional", note: "400+ accounts · 7% of revenue" }]);
s = S(49, "Funnel chart", "Most leads are lost between sample and trial order");
kit.funnel(s, [{ label: "Leads", value: 1200 }, { label: "Qualified", value: 640 }, { label: "Sample sent", value: 410 }, { label: "Trial order", value: 120, hi: true, flag: true }, { label: "Repeat buyer", value: 85 }]);

// ---------------- D. Data over time ----------------
const yrs = ["2018", "2019", "2020", "2021", "2022", "2023", "2024", "2025", "2026"];
s = S(50, "Area chart", "Volume has fully recovered from the 2020 dip");
kit.chart(s, "area", [{ name: "Volume", labels: yrs, values: [80, 86, 61, 74, 88, 95, 101, 108, 116] }], Object.assign({}, B, lineOpts, { chartColors: [C.T2] }));
s = S(51, "Stacked area chart", "Growth since 2020 has come almost entirely from heat transfer");
kit.chart(s, "area", [{ name: "Core", labels: yrs, values: [50, 52, 40, 44, 48, 49, 50, 50, 51] }, { name: "Heat transfer", labels: yrs, values: [10, 12, 9, 14, 20, 25, 30, 35, 41] }, { name: "Other", labels: yrs, values: [20, 22, 12, 16, 20, 21, 21, 23, 24] }], Object.assign({}, B, lineOpts, { barGrouping: "stacked", chartColors: [C.G, C.P, C.LIGHT], showLegend: true }));
s = S(52, "Stream graph", "RFID has gone from a sliver to a main flow in five years");
kit.streamGraph(s, [{ label: "Core", values: [30, 31, 30, 29, 28, 27, 27] }, { label: "Heat transfer", values: [10, 12, 15, 17, 18, 20, 21] }, { label: "RFID", values: [2, 3, 6, 9, 13, 17, 22], hi: true }, { label: "PFL", values: [12, 12, 11, 11, 10, 10, 10] }], ["2020", "2021", "2022", "2023", "2024", "2025", "2026"]);
s = S(53, "Bump chart", "We climbed from fifth to second in three years");
kit.bump(s, [{ label: "Us", ranks: [5, 4, 3, 2], hi: true }, { label: "Competitor A", ranks: [1, 1, 1, 1] }, { label: "Competitor B", ranks: [2, 2, 4, 3] }, { label: "Competitor C", ranks: [3, 3, 2, 4] }, { label: "Competitor D", ranks: [4, 5, 5, 5] }], ["2023", "2024", "2025", "2026"]);
s = S(54, "Bump area chart", "RFID overtook PFL in 2024 and heat transfer in 2026");
kit.bumpArea(s, [{ label: "Core", values: [30, 29, 28, 27] }, { label: "Heat transfer", values: [15, 17, 18, 19] }, { label: "RFID", values: [6, 11, 16, 22], hi: true }, { label: "PFL", values: [11, 10, 10, 9] }], ["2023", "2024", "2025", "2026"]);
s = S(55, "Line chart", "Our margin gap to the leader has widened since 2023");
kit.chart(s, "line", [{ name: "Leader", labels: yrs, values: [28, 29, 27, 28, 29, 30, 31, 31, 32] }, { name: "Us", labels: yrs, values: [27, 28, 25, 27, 28, 28, 27, 27, 26] }], Object.assign({}, B, lineOpts, { chartColors: [C.G, C.P], showLegend: true }));
s = S(56, "Spline chart", "Demand is seasonal, peaking before each sourcing season");
kit.chart(s, "line", [{ name: "Orders", labels: months, values: [40, 55, 92, 60, 45, 38, 42, 58, 95, 66, 50, 44] }], Object.assign({}, B, lineOpts, { lineSmooth: true }));
s = S(57, "Step line chart", "Our list price changed only three times, while the competitor moved five");
kit.stepLine(s, [{ label: "Us", values: [100, 100, 104, 104, 104, 108, 108, 108, 112, 112, 112, 112], hi: true }, { label: "Competitor", values: [98, 100, 100, 103, 103, 103, 106, 106, 106, 110, 110, 113] }], months, { min: 90, max: 115 });
const ohlc = []; let px = 100; for (let i = 0; i < 20; i++) { const o = px, c = o + norm(0.4, 3), h = Math.max(o, c) + rnd() * 2.5, l = Math.min(o, c) - rnd() * 2.5; ohlc.push({ label: "W" + (i + 1), open: o, high: h, low: l, close: c }); px = c; }
s = S(58, "Candlestick chart", "Cotton prices drifted up over 20 weeks, with three sharp down weeks");
kit.candles(s, ohlc);
s = S(59, "Gantt chart", "A 12-month roadmap with a go/no-go gate after the pilot");
kit.gantt(s, [{ group: "Pilot", label: "Select 2 brands", start: 0, end: 1 }, { group: "Pilot", label: "Run pilot line", start: 1, end: 2, hi: true }, { group: "Pilot", label: "Pilot review", start: 2, end: 2, milestone: true }, { group: "Scale", label: "Second plant fit-out", start: 2, end: 3.5 }, { group: "Scale", label: "Roll out to top 10 brands", start: 3, end: 4 }], { periods: ["Q1", "Q2", "Q3", "Q4"], gate: { at: 2, label: "Go / no-go" } });
s = S(60, "Barcode chart", "Quality claims cluster in the weeks after each new-line launch");
kit.barcode(s, [{ label: "Hanoi", events: [3, 4, 4.5, 5, 18, 19, 30, 41, 42, 43] }, { label: "HCMC", events: [2, 12, 13, 13.5, 14, 26, 27, 38, 39, 40, 40.5], hi: true }, { label: "Da Nang", events: [8, 22, 35, 47] }], { min: 0, max: 52, ticks: [0, 13, 26, 39, 52], fmt: v => "W" + v });
s = S(61, "OHLC chart", "Cotton prices drifted up over 20 weeks, with three sharp down weeks");
kit.candles(s, ohlc, { mode: "ohlc" });

// ---------------- E. Distribution ----------------
const mc = sample(2000, 3.4, 0.7);
s = S(62, "Density plot", "The 2030 market is most likely USD 3.4bn, with a long upside tail");
kit.density(s, mc, { min: 1, max: 6, ticks: [1, 2, 3, 4, 5, 6], fmt: v => v + "bn" });
s = S(63, "Ridgeline plot", "Lead times at Da Nang are both longer and more spread out");
kit.ridgeline(s, [{ label: "Hanoi", values: sample(80, 8, 1.6) }, { label: "HCMC", values: sample(80, 7, 1.2) }, { label: "Da Nang", values: sample(80, 13, 3.5), hi: true }, { label: "Partner", values: sample(80, 10, 2) }], { min: 0, max: 24, ticks: [0, 6, 12, 18, 24], fmt: v => v + "d" });
s = S(64, "Horizon chart", "Daily orders spike at every season start across all plants");
kit.horizon(s, ["Hanoi", "HCMC", "Da Nang", "Partner"].map((l, k) => ({ label: l, values: Array.from({ length: 120 }, (_, i) => Math.max(0, 30 + 25 * Math.sin(i / 9 + k) + 40 * Math.exp(-(((i % 60) - 20) ** 2) / 30) + norm(0, 5))) })), { bands: 3 });
s = S(65, "Histogram", "Most orders are between $20k and $60k");
kit.histogram(s, sample(400, 42, 16).map(v => Math.max(0, v)), { bins: 10, min: 0, max: 100, fmt: v => "$" + v + "k" });
s = S(66, "Radial histogram", "Orders arrive mostly between 8am and noon");
kit.nightingale(s, Array.from({ length: 24 }, (_, h) => ({ label: h % 3 ? "" : h + "h", value: Math.round(5 + 60 * Math.exp(-((h - 10) ** 2) / 6) + 20 * Math.exp(-((h - 15) ** 2) / 5)), hi: h >= 8 && h < 12 })), { inner: 0.45 });
const strip = [{ label: "Direct", values: sample(50, 50, 12) }, { label: "Distributor", values: sample(50, 62, 22), hi: true }, { label: "Online", values: sample(50, 28, 6) }];
s = S(67, "Strip plot", "Distributor orders vary the most in size");
kit.stripPlot(s, strip, { mode: "strip", min: 0, max: 120, ticks: [0, 40, 80, 120], fmt: v => "$" + v + "k" });
s = S(68, "Jitter plot", "Distributor orders vary the most in size");
kit.stripPlot(s, strip, { mode: "jitter", min: 0, max: 120, ticks: [0, 40, 80, 120], fmt: v => "$" + v + "k" });
s = S(69, "One-dimensional heatmap", "Claims are concentrated in March and September");
kit.heatmap(s, { rows: ["Claims"], cols: months, values: [[4, 6, 18, 7, 5, 3, 4, 8, 21, 9, 5, 4]] }, { cellH: 0.7, hiCell: [0, 8] });
s = S(70, "Beeswarm chart", "Distributor orders vary the most in size");
kit.stripPlot(s, strip, { mode: "beeswarm", min: 0, max: 120, ticks: [0, 40, 80, 120], fmt: v => "$" + v + "k" });
s = S(71, "Box plot", "Lead times vary most at the Da Nang plant");
kit.boxPlot(s, [{ label: "Hanoi", min: 5, q1: 7, median: 8, q3: 10, max: 14 }, { label: "HCMC", min: 4, q1: 6, median: 7, q3: 8, max: 11 }, { label: "Da Nang", min: 6, q1: 9, median: 13, q3: 18, max: 26, hi: true }], { min: 0, max: 30, ticks: [0, 10, 20, 30], fmt: v => v + "d" });
s = S(72, "Violin plot", "Da Nang lead times have two humps: normal runs and rework");
kit.violin(s, [{ label: "Hanoi", values: sample(150, 8, 1.6) }, { label: "HCMC", values: sample(150, 7, 1.2) }, { label: "Da Nang", values: sample(90, 10, 1.5).concat(sample(60, 19, 2.5)), hi: true }], { min: 0, max: 28, fmt: v => v + "d" });

// ---------------- F. Geospatial & flow ----------------
const vnOutline = [[102.1, 22.4], [103.5, 22.8], [105.3, 23.3], [106.7, 22.9], [108.0, 21.5], [106.6, 20.3], [105.9, 19.2], [106.5, 18.0], [107.2, 17.0], [108.3, 16.0], [109.0, 14.5], [109.4, 12.6], [109.2, 11.6], [108.0, 10.7], [106.8, 10.3], [106.6, 9.6], [105.0, 8.6], [104.8, 9.6], [104.5, 10.4], [105.1, 10.9], [106.1, 11.4], [107.5, 12.4], [107.6, 14.5], [107.5, 15.6], [106.6, 16.6], [105.6, 18.0], [104.6, 18.8], [104.0, 19.5], [103.2, 20.6], [102.2, 21.4]];
s = S(73, "Geographic heatmap", "Demand is concentrated around Ho Chi Minh City and Hanoi");
kit.geoDots(s, [["HCMC", 106.7, 10.78, 95], ["Binh Duong", 106.65, 11.3, 70], ["Dong Nai", 107.0, 11.0, 60], ["Hanoi", 105.85, 21.03, 55], ["Hai Phong", 106.68, 20.86, 30], ["Bac Ninh", 106.07, 21.18, 28], ["Da Nang", 108.2, 16.05, 18], ["Can Tho", 105.78, 10.03, 12], ["Nha Trang", 109.19, 12.24, 8]].map(([label, lon, lat, value]) => ({ label, lon, lat, value })), { bbox: [101.5, 8.3, 110, 23.5], outline: vnOutline, fmt: v => v });
kit.text(s, "Outline simplified, not to scale", 0.4, 4.6, 3, 0.2, { fontSize: 7.5, color: C.MID });
const g = [[[0, 0], [2.1, 0], [3.9, 0.2], [6, 0]], [[0, 2.2], [1.8, 2], [4.2, 2.3], [6, 1.9]], [[0, 4], [2.2, 4.1], [3.8, 3.9], [6, 4]]];
const cell = (i, j) => [g[j][i], g[j][i + 1], g[j + 1][i + 1], g[j + 1][i]];
s = S(74, "Choropleth map", "The north-east region has twice the demand of any other");
kit.choropleth(s, [["Region 1", 0, 0, 12], ["Region 2", 1, 0, 18], ["Region 3", 2, 0, 41, true], ["Region 4", 0, 1, 9], ["Region 5", 1, 1, 20], ["Region 6", 2, 1, 15]].map(([label, i, j, value, hi]) => ({ label, value, hi, ring: cell(i, j).map(([x, y]) => [x, 4 - y]) })), { bbox: [0, 0, 6, 4], fmt: v => v + "k" });
kit.text(s, "Synthetic regions for testing", 7.4, 4.6, 2.2, 0.2, { fontSize: 7.5, color: C.MID });
s = S(75, "Tile map", "Demand is concentrated in the south-east provinces");
kit.tileMap(s, [{ label: "HN", col: 2, row: 0, value: 40 }, { label: "HP", col: 3, row: 0, value: 25 }, { label: "BN", col: 2, row: 1, value: 30 }, { label: "DN", col: 3, row: 2, value: 20 }, { label: "BD", col: 2, row: 4, value: 80 }, { label: "HCM", col: 3, row: 4, value: 95 }, { label: "DNI", col: 4, row: 4, value: 70 }, { label: "LA", col: 2, row: 5, value: 35 }, { label: "CT", col: 1, row: 5, value: 15 }], { x: 3.5, y: 1.5, size: 0.5 });
s = S(76, "Chord diagram", "Most cross-selling happens between core labels and heat transfer");
kit.chord(s, { labels: ["Core", "Heat transfer", "PFL", "RFID"], flows: [{ a: 0, b: 1, value: 40, hi: true }, { a: 0, b: 2, value: 15 }, { a: 0, b: 3, value: 12 }, { a: 1, b: 2, value: 8 }, { a: 1, b: 3, value: 6 }, { a: 2, b: 3, value: 4 }] });
s = S(77, "Arc diagram", "HCMC is the hub: it links to every other plant and warehouse");
kit.arcDiagram(s, ["Hanoi", "Hai Phong", "Da Nang", "HCMC", "Binh Duong", "Can Tho"], [{ a: 3, b: 0, value: 30, hi: true }, { a: 3, b: 1, value: 12, hi: true }, { a: 3, b: 2, value: 18, hi: true }, { a: 3, b: 4, value: 40, hi: true }, { a: 3, b: 5, value: 10, hi: true }, { a: 0, b: 1, value: 15 }, { a: 1, b: 2, value: 5 }]);
s = S(78, "Sankey diagram", "Most export volume flows through two brand programmes");
kit.sankey(s, { left: ["Hanoi plant", "HCMC plant", "Da Nang plant"], right: ["Brand programme 1", "Brand programme 2", "Spot orders"], flows: [{ from: 0, to: 0, value: 30, hi: true }, { from: 0, to: 2, value: 10 }, { from: 1, to: 0, value: 20, hi: true }, { from: 1, to: 1, value: 35, hi: true }, { from: 1, to: 2, value: 5 }, { from: 2, to: 1, value: 10 }, { from: 2, to: 2, value: 8 }] }, { fmt: v => v + "m" });
s = S(79, "Network diagram", "Two distributors connect us to most of the brand ecosystem");
kit.network(s, [{ id: "us", label: "Us", x: 0.5, y: 0.5, size: 0.45, hi: true }, { id: "d1", label: "Distributor 1", x: 0.3, y: 0.3, size: 0.35 }, { id: "d2", label: "Distributor 2", x: 0.7, y: 0.32, size: 0.35 }, { id: "b1", label: "Brand A", x: 0.1, y: 0.1 }, { id: "b2", label: "Brand B", x: 0.12, y: 0.55 }, { id: "b3", label: "Brand C", x: 0.42, y: 0.05 }, { id: "b4", label: "Brand D", x: 0.88, y: 0.08 }, { id: "b5", label: "Brand E", x: 0.9, y: 0.55 }, { id: "b6", label: "Brand F", x: 0.6, y: 0.85 }], [{ a: "us", b: "d1", w: 5, hi: true }, { a: "us", b: "d2", w: 5, hi: true }, { a: "d1", b: "b1", w: 2 }, { a: "d1", b: "b2", w: 2 }, { a: "d1", b: "b3", w: 1 }, { a: "d2", b: "b4", w: 2 }, { a: "d2", b: "b5", w: 2 }, { a: "us", b: "b6", w: 1 }]);
s = S(80, "Flowchart", "Every new SKU passes one approval gate before production");
kit.flowchart(s, [{ id: "a", label: "Brand request", type: "start", col: 0, row: 0 }, { id: "b", label: "Artwork + sample", type: "process", col: 1, row: 0 }, { id: "c", label: "Brand approves?", type: "decision", col: 2, row: 0, hi: true }, { id: "d", label: "Production", type: "process", col: 3, row: 0 }, { id: "e", label: "Ship", type: "end", col: 4, row: 0 }, { id: "f", label: "Revise sample", type: "process", col: 2, row: 1 }], [{ from: "a", to: "b" }, { from: "b", to: "c" }, { from: "c", to: "d", label: "Yes" }, { from: "d", to: "e" }, { from: "c", to: "f", label: "No" }, { from: "f", to: "b" }], { rows: 2 });

// ---------------- G. Frameworks ----------------
s = kit.slide("Buyer power is the binding constraint on label margins", "F1 Porter's Five Forces · illustrative", src);
kit.fiveForces(s, { rivalry: { rating: "High", note: "Five global players plus local converters; price-led tenders." }, entrants: { rating: "Low", note: "Brand nomination and certification take 2–3 years." }, substitutes: { rating: "Medium", note: "Direct print and digital product passports." }, buyers: { rating: "High", note: "Top 10 brands buy ~60% of volume and run annual tenders." }, suppliers: { rating: "Low", note: "Commodity paper, yarn and inks; many sources." } });
s = kit.slide("Fund the two stars; harvest core labels", "F2 BCG growth-share matrix · bubble = revenue · illustrative", src);
kit.quadrant(s, [{ label: "RFID", x: 30, y: 85, r: 0.35, hi: true }, { label: "Heat transfer", x: 70, y: 70, r: 0.5, hi: true }, { label: "Core labels", x: 85, y: 20, r: 0.7 }, { label: "PFL", x: 25, y: 25, r: 0.3 }], { xLabel: "Relative market share", yLabel: "Market growth", quads: ["Question marks", "Stars", "Dogs", "Cash cows"] });
s = kit.slide("Most of the cost-to-serve sits in sampling, not production", "F3 Value chain · share of cost-to-serve · illustrative", src);
kit.valueChain(s, [{ label: "Design", metric: "8%", note: "Brand artwork and approvals" }, { label: "Sampling", metric: "34%", note: "Average 3.2 rounds per new SKU", hi: true }, { label: "Production", metric: "22%", note: "Print, weave, finish" }, { label: "Logistics", metric: "18%", note: "Factory-direct delivery" }, { label: "Service", metric: "18%", note: "Reorders and claims" }]);
s = kit.slide("Four customers drive 80% of overdue receivables", "F5 Pareto · overdue > 60 days · illustrative", src);
kit.pareto(s, [["Cust A", 420], ["Cust B", 310], ["Cust C", 220], ["Cust D", 140], ["Cust E", 90], ["Cust F", 60], ["Cust G", 40], ["Cust H", 30]].map(([label, value]) => ({ label, value })), { fmt: v => "$" + v + "k" });
s = kit.slide("We match the leader on quality but lag on speed and digital", "F9 Harvey balls · expert panel rating · illustrative", src);
kit.harveyGrid(s, { cols: ["Quality", "Price", "Speed", "Digital", "Sustainability"], rows: [{ label: "Us", scores: [4, 3, 1, 1, 2], hi: true }, { label: "Competitor A", scores: [4, 2, 3, 4, 3] }, { label: "Competitor B", scores: [2, 4, 2, 1, 1] }, { label: "Competitor C", scores: [3, 3, 3, 2, 4] }] });
s = kit.slide("Revenue is on track; margin and on-time delivery need attention", "F13 KPI dashboard · YTD Oct 2026 · illustrative", src);
[["Revenue YTD", "$42.1m", "▲ +8% vs LY", true, "$40m", "G"], ["Gross margin", "27.4%", "▼ −1.6 pts vs LY", false, "30%", "A"], ["On-time delivery", "78%", "▼ −6 pts vs LY", false, "95%", "R"], ["New customers", "14", "▲ +3 vs LY", true, "12", "G"]]
  .forEach(([label, value, delta, deltaGood, target, status], i) => kit.kpiTile(s, { label, value, delta, deltaGood, target, status }, 0.4 + i * 2.3, 1.6));

kit.save(out);
