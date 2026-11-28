// Engagement-manager deck kit — reusable pptxgenjs helpers.
// Usage (from the engagement's build folder, after `npm install pptxgenjs@3.12.0`):
//   const kit = require("~/.claude/skills/engagement-manager/references/deck-kit.js")(require("pptxgenjs"), { primary: "0B3C5D" });
//   kit.titleSlide("Title", "Subtitle", "Meta line", "Disclaimer");
//   const s = kit.slide("Action title", "Entity, geography, period, unit", "Source: ...");
//   ... add content inside the body area kit.BODY ...
//   kit.save("../Deck-name.pptx");

module.exports = function (PptxGen, brand = {}) {
  const pptx = new PptxGen();
  pptx.layout = "LAYOUT_16x9"; // 10 x 5.625 in

  // ---- palette: primary + tints (derived), neutrals, one risk accent ----
  const P = brand.primary || "0B3C5D";
  const tint = (hex, t) => {
    const n = parseInt(hex, 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255;
    const m = c => Math.round(c + (255 - c) * t).toString(16).padStart(2, "0");
    return (m(r) + m(g) + m(b)).toUpperCase();
  };
  const C = {
    P, T1: brand.t1 || tint(P, 0.2), T2: brand.t2 || tint(P, 0.45), T3: brand.t3 || tint(P, 0.7), T4: brand.t4 || tint(P, 0.88),
    INK: "323232", MID: "7F7F7F", G: "BFBFBF", LIGHT: "D9D9D9", PALE: "F2F2F2", WHITE: "FFFFFF", RISK: brand.risk || "B5452E",
    // RAG status — only for dashboard tiles, never decoration.
    GREEN: "3B7D4F", AMBER: "D49A2A",
  };
  const F = brand.font || "Arial";
  const NOLINE = { type: "none" };
  // Body area: exhibits must stay inside it (source line starts at y = 4.98).
  const BODY = { x: 0.4, y: 1.45, w: 9.2, h: 3.45, bottom: 4.9 };
  let page = 0;

  function slide(title, scope, source) {
    const s = pptx.addSlide(); page++;
    s.background = { color: C.WHITE };
    // Titles usually wrap to 2 lines at 19pt — the 0.75in box is sized for that.
    s.addText(title, { x: 0.4, y: 0.25, w: 9.2, h: 0.75, fontFace: F, fontSize: 19, bold: true, color: C.P, valign: "top", margin: 0 });
    if (scope) s.addText(scope, { x: 0.4, y: 1.02, w: 9.2, h: 0.25, fontFace: F, fontSize: 10, color: C.MID, margin: 0 });
    s.addShape(pptx.shapes.LINE, { x: 0.4, y: 1.3, w: 9.2, h: 0, line: { color: C.LIGHT, width: 0.75 } });
    if (source) s.addText(source.startsWith("Source") ? source : "Source: " + source, { x: 0.4, y: 4.98, w: 8.6, h: 0.45, fontFace: F, fontSize: 7.5, color: C.MID, valign: "top", margin: 0 });
    s.addText(String(page), { x: 9.2, y: 5.2, w: 0.4, h: 0.25, fontFace: F, fontSize: 8, color: C.MID, align: "right", margin: 0 });
    return s;
  }

  function titleSlide(title, subtitle, meta, note) {
    const s = pptx.addSlide(); page++;
    s.addShape(pptx.shapes.RECTANGLE, { x: 0, y: 0, w: 0.35, h: 5.625, fill: { color: C.P }, line: NOLINE });
    s.addText(title, { x: 0.9, y: 1.6, w: 8.5, h: 0.8, fontFace: F, fontSize: 30, bold: true, color: C.P, margin: 0 });
    if (subtitle) s.addText(subtitle, { x: 0.9, y: 2.4, w: 8.5, h: 0.5, fontFace: F, fontSize: 18, color: C.T1, margin: 0 });
    if (meta) s.addText(meta, { x: 0.9, y: 3.3, w: 8.5, h: 0.3, fontFace: F, fontSize: 11, color: C.MID, margin: 0 });
    if (note) s.addText(note, { x: 0.9, y: 4.6, w: 8.3, h: 0.5, fontFace: F, fontSize: 9, color: C.MID, margin: 0 });
    return s;
  }

  const box = (s, x, y, w, h, fill) => s.addShape(pptx.shapes.RECTANGLE, { x, y, w, h, fill: { color: fill }, line: NOLINE });

  // Confidence band pill — colours follow the rulebook bands.
  function band(s, label, x, y, w = 0.95) {
    const col = { Confirmed: C.P, Supported: C.T1, Indicative: C.T2, Insufficient: C.RISK }[label] || C.T1;
    s.addText(label, { x, y, w, h: 0.22, fontFace: F, fontSize: 7.5, bold: true, color: C.WHITE, fill: { color: col }, align: "center", valign: "middle", margin: 0 });
  }

  // Table with brand header row. rows[0] = header strings; cells may be strings or {text, options}.
  function table(s, rows, opts) {
    const hdr = { bold: true, color: C.WHITE, fill: { color: C.P }, fontSize: (opts.fontSize || 8.5) + 0.5 };
    const data = rows.map((r, i) => i === 0 ? r.map(t => (typeof t === "string" ? { text: t, options: hdr } : t)) : r);
    s.addTable(data, Object.assign({ fontFace: F, fontSize: 8.5, color: C.INK, border: { type: "solid", pt: 0.5, color: C.LIGHT }, valign: "middle" }, opts));
  }

  // Horizontal P10–P50–P90 range bars (Monte Carlo output). rows: [{label, p10, p50, p90}]
  function rangeBars(s, rows, { x0 = 1.6, perUnit = 1.05, max = 6, unit = "", y = 1.85, gap = 1.0, threshold, thresholdLabel } = {}) {
    const X = v => x0 + v * perUnit, top = y - 0.25, h = rows.length * gap + 0.15;
    for (let v = 0; v <= max; v++) {
      s.addShape(pptx.shapes.LINE, { x: X(v), y: top, w: 0, h, line: { color: v === 0 ? C.MID : "EEEEEE", width: 0.5 } });
      s.addText(v + unit, { x: X(v) - 0.3, y: top + h + 0.03, w: 0.6, h: 0.2, fontFace: F, fontSize: 8, color: C.MID, align: "center", margin: 0 });
    }
    rows.forEach((r, i) => {
      const ry = y + i * gap;
      s.addText(r.label, { x: 0.4, y: ry, w: x0 - 0.5, h: 0.5, fontFace: F, fontSize: 12, bold: true, color: C.P, valign: "middle", margin: 0 });
      box(s, X(r.p10), ry + 0.08, (r.p90 - r.p10) * perUnit, 0.34, C.T3);
      box(s, X(r.p50) - 0.025, ry, 0.05, 0.5, C.P);
      s.addText(`P50 ${r.p50}`, { x: X(r.p50) - 0.5, y: ry - 0.22, w: 1, h: 0.2, fontFace: F, fontSize: 9, bold: true, color: C.P, align: "center", margin: 0 });
      s.addText(`P10 ${r.p10}`, { x: X(r.p10) - 0.5, y: ry + 0.5, w: 1, h: 0.2, fontFace: F, fontSize: 8, color: C.MID, align: "center", margin: 0 });
      s.addText(`P90 ${r.p90}`, { x: X(r.p90) - 0.5, y: ry + 0.5, w: 1, h: 0.2, fontFace: F, fontSize: 8, color: C.MID, align: "center", margin: 0 });
    });
    if (threshold != null) {
      s.addShape(pptx.shapes.LINE, { x: X(threshold), y: top - 0.05, w: 0, h: h + 0.05, line: { color: C.RISK, width: 1.25, dashType: "dash" } });
      if (thresholdLabel) s.addText(thresholdLabel, { x: X(threshold) + 0.05, y: top - 0.2, w: 1.4, h: 0.18, fontFace: F, fontSize: 8, bold: true, color: C.RISK, margin: 0 });
    }
    return X;
  }

  // Bridge / waterfall from deltas. steps: [{label, delta}] then a total bar computed automatically.
  function waterfall(s, steps, { x = 0.8, y0 = 3.05, perUnit = 0.045, barW = 0.85, gap = 1.25, totalLabel = "Net change", digits = 1, labelY } = {}) {
    s.addShape(pptx.shapes.LINE, { x: x - 0.2, y: y0, w: (steps.length + 1) * gap, h: 0, line: { color: C.MID, width: 0.75 } });
    let run = 0;
    const bars = steps.map(st => { const b = { label: st.label, from: run, to: run + st.delta, d: st.delta, color: st.color }; run += st.delta; return b; });
    bars.push({ label: totalLabel, from: 0, to: run, d: run, color: C.T2, total: true });
    bars.forEach((b, i) => {
      const bx = x + i * gap, top = y0 - Math.max(b.from, b.to) * perUnit, h = Math.max(Math.abs(b.to - b.from) * perUnit, 0.03);
      const col = b.color || (b.total ? C.T2 : b.d >= 0 ? C.P : C.RISK);
      box(s, bx, top, barW, h, col);
      const lbl = (b.d >= 0 ? "+" : "−") + Math.abs(b.d).toFixed(digits);
      s.addText(lbl, { x: bx - 0.1, y: b.d >= 0 ? top - 0.24 : top + h + 0.02, w: barW + 0.2, h: 0.22, fontFace: F, fontSize: 10, bold: true, color: col, align: "center", margin: 0 });
      s.addText(b.label, { x: bx - 0.15, y: labelY != null ? labelY : y0 + 0.9, w: barW + 0.3, h: 0.35, fontFace: F, fontSize: 8.5, color: C.INK, align: "center", valign: "top", margin: 0 });
    });
  }

  // Shaded callout box with optional bold lead-in.
  function callout(s, lead, text, x, y, w, h, color) {
    box(s, x, y, w, h, C.T4);
    // Empty text runs produce a file PowerPoint refuses to open — only emit non-empty runs.
    const runs = [];
    if (lead) runs.push({ text: lead + (text ? " " : ""), options: { bold: true, color: color || C.P } });
    if (text) runs.push({ text });
    if (!runs.length) return;
    s.addText(runs, { x: x + 0.1, y: y + 0.03, w: w - 0.2, h: h - 0.06, fontFace: F, fontSize: 9, color: C.INK, valign: "middle", margin: 0 });
  }

  // Native bar/column chart with brand defaults (editable in PowerPoint).
  function chart(s, type, series, opts) {
    s.addChart(type === "col" || type === "bar" ? pptx.charts.BAR : pptx.charts[type.toUpperCase()], series, Object.assign({
      barDir: type === "bar" ? "bar" : "col", chartColors: series.length > 1 ? [C.T3, C.P] : [C.P],
      catAxisLabelFontFace: F, catAxisLabelFontSize: 9, catAxisLabelColor: C.INK, valAxisHidden: true, valGridLine: { style: "none" },
      showValue: true, dataLabelFontSize: 9, dataLabelFontFace: F, dataLabelColor: C.INK, dataLabelPosition: "outEnd",
      showLegend: series.length > 1, legendPos: "t", legendFontFace: F, legendFontSize: 9, barGapWidthPct: 70,
    }, opts));
  }

  // Manual horizontal bars with per-bar colour (for highlighting one category). rows: [{label, value, color?}]
  function hbars(s, rows, { x = 2.4, y = 1.6, w = 5, rowH = 0.42, max, labelW = 2.0, fmt = v => String(v), font = 9 } = {}) {
    const m = max || Math.max(...rows.map(r => Math.abs(r.value)));
    rows.forEach((r, i) => {
      const ry = y + i * rowH, bw = Math.max(Math.abs(r.value) / m * w, 0.03);
      s.addText(r.label, { x: x - labelW - 0.1, y: ry, w: labelW, h: rowH * 0.8, fontFace: F, fontSize: font, color: C.INK, align: "right", valign: "middle", margin: 0 });
      box(s, x, ry + rowH * 0.1, bw, rowH * 0.6, r.color || C.T3);
      s.addText(fmt(r.value), { x: x + bw + 0.06, y: ry, w: 1.2, h: rowH * 0.8, fontFace: F, fontSize: font, bold: true, color: r.color === C.RISK ? C.RISK : C.P, valign: "middle", margin: 0 });
    });
  }

  // Line icon from Lucide (ISC/MIT, `npm install lucide-static@0.469.0` in the build folder), recoloured
  // and embedded as SVG so it stays sharp and editable. Pick the subject from the reference icon
  // index (catalog/graphics/icons.md); never place icons extracted from the reference decks.
  function icon(s, name, x, y, size = 0.3, color = C.P, stroke = 2) {
    const fs = require("fs"), path = require("path");
    const dir = path.join(path.dirname(require.resolve("lucide-static/package.json", { paths: [process.cwd()] })), "icons");
    const svg = fs.readFileSync(path.join(dir, name + ".svg"), "utf8")
      .replace(/<!--.*?-->/s, "").replace(/currentColor/g, "#" + color).replace(/stroke-width="2"/, `stroke-width="${stroke}"`);
    s.addImage({ data: "data:image/svg+xml;base64," + Buffer.from(svg).toString("base64"), x, y, w: size, h: size });
  }

  // =====================================================================================
  // Shape-drawn exhibits (chart-arsenal.md "Shapes" rows). Every helper takes an optional
  // area {x, y, w, h} (default: the body area) and stays inside it. Emphasis rule: rows /
  // points with `hi: true` get the brand colour, everything else is grey or a light tint.
  // If nothing is marked `hi`, the default fill is a mid tint.
  // =====================================================================================
  const AREA = o => Object.assign({ x: BODY.x, y: BODY.y + 0.1, w: BODY.w, h: BODY.bottom - BODY.y - 0.1 }, o);
  const T = (s, text, x, y, w, h, o = {}) =>
    s.addText(Array.isArray(text) ? text : String(text), Object.assign({ x, y, w, h, fontFace: F, fontSize: 9, color: C.INK, margin: 0, valign: "middle" }, o));
  // Line from (x1, y1) to (x2, y2). Flips keep the true direction so begin/end arrowheads land on the right end.
  function seg(s, x1, y1, x2, y2, line) {
    s.addShape(pptx.shapes.LINE, { x: Math.min(x1, x2), y: Math.min(y1, y2), w: Math.abs(x2 - x1), h: Math.abs(y2 - y1),
      flipH: x2 < x1, flipV: y2 < y1, line });
  }
  const dot = (s, cx, cy, d, fill, ring) =>
    s.addShape(pptx.shapes.OVAL, { x: cx - d / 2, y: cy - d / 2, w: d, h: d, fill: { color: fill }, line: ring ? { color: ring, width: 1 } : NOLINE });
  const anyHi = rows => rows.some(r => r.hi);
  const hiCol = (r, rows, base = C.T2) => (r.hi ? C.P : anyHi(rows) ? C.G : base);
  const scaleOf = (min, max, x0, w) => v => x0 + ((v - min) / (max - min || 1)) * w;
  function axisTicks(s, X, ticks, y, fmt = v => v) {
    ticks.forEach(v => T(s, fmt(v), X(v) - 0.4, y, 0.8, 0.18, { fontSize: 8, color: C.MID, align: "center" }));
  }

  // #5 Lollipop — ranking with less ink. rows: [{label, value, hi}]
  function lollipop(s, rows, o = {}) {
    const a = AREA(o.area), labelW = o.labelW || 2.0, fmt = o.fmt || (v => v);
    const max = o.max || Math.max(...rows.map(r => r.value)), x0 = a.x + labelW + 0.1, w = a.w - labelW - 0.9;
    const rowH = Math.min(0.42, a.h / rows.length), X = scaleOf(0, max, x0, w);
    seg(s, x0, a.y, x0, a.y + rowH * rows.length, { color: C.MID, width: 0.75 });
    rows.forEach((r, i) => {
      const cy = a.y + i * rowH + rowH / 2, col = hiCol(r, rows);
      T(s, r.label, a.x, cy - rowH / 2, labelW, rowH, { align: "right", bold: !!r.hi });
      seg(s, x0, cy, X(r.value), cy, { color: col, width: 1.5 });
      dot(s, X(r.value), cy, 0.16, col);
      T(s, fmt(r.value), X(r.value) + 0.12, cy - 0.12, 0.8, 0.24, { bold: true, color: r.hi || !anyHi(rows) ? C.P : C.MID });
    });
  }

  // #8 Dumbbell — gap between two values per row. rows: [{label, a, b, hi}]; o: {aName, bName, min, max, fmt}
  function dumbbell(s, rows, o = {}) {
    const a = AREA(o.area), labelW = o.labelW || 2.0, fmt = o.fmt || (v => v);
    // Default scale starts just below the smallest value so the gaps fill the width.
    const vals = rows.flatMap(r => [r.a, r.b]), max = o.max || Math.max(...vals);
    const min = o.min != null ? o.min : Math.max(0, Math.min(...vals) - (max - Math.min(...vals)) * 0.15);
    const x0 = a.x + labelW + 0.5, w = a.w - labelW - 1.1, top = a.y + 0.3;
    const rowH = Math.min(0.45, (a.h - 0.3) / rows.length), X = scaleOf(min, max, x0, w);
    dot(s, x0, a.y + 0.1, 0.12, C.T2); T(s, o.aName || "A", x0 + 0.1, a.y, 1.6, 0.2, { fontSize: 8.5, color: C.MID });
    dot(s, x0 + 1.8, a.y + 0.1, 0.12, C.P); T(s, o.bName || "B", x0 + 1.9, a.y, 1.6, 0.2, { fontSize: 8.5, color: C.MID });
    rows.forEach((r, i) => {
      const cy = top + i * rowH + rowH / 2, dim = anyHi(rows) && !r.hi;
      T(s, r.label, a.x, cy - rowH / 2, labelW, rowH, { align: "right", bold: !!r.hi });
      seg(s, X(r.a), cy, X(r.b), cy, { color: dim ? C.LIGHT : C.T3, width: 3 });
      dot(s, X(r.a), cy, 0.15, dim ? C.LIGHT : C.T2);
      dot(s, X(r.b), cy, 0.15, dim ? C.G : C.P);
      const lo = Math.min(r.a, r.b), hi = Math.max(r.a, r.b);
      T(s, fmt(lo), X(lo) - 0.75, cy - 0.11, 0.6, 0.22, { fontSize: 8.5, align: "right", color: C.MID });
      T(s, fmt(hi), X(hi) + 0.15, cy - 0.11, 0.6, 0.22, { fontSize: 8.5, bold: true, color: dim ? C.MID : C.P });
    });
  }

  // #6 Bullet — actual vs target vs qualitative bands. rows: [{label, actual, target, max?, hi}]
  // o: {bands: [0.6, 0.8] (fractions of max), fmt, flagMiss: true colours misses in risk}
  function bullet(s, rows, o = {}) {
    const a = AREA(o.area), labelW = o.labelW || 2.0, fmt = o.fmt || (v => v), bands = o.bands || [0.6, 0.8];
    const x0 = a.x + labelW + 0.1, w = a.w - labelW - 1.0, rowH = Math.min(0.55, a.h / rows.length);
    rows.forEach((r, i) => {
      const max = r.max || o.max || Math.max(r.actual, r.target) * 1.15, X = scaleOf(0, max, x0, w);
      const ry = a.y + i * rowH, bh = rowH * 0.6, by = ry + (rowH - bh) / 2;
      T(s, r.label, a.x, ry, labelW, rowH, { align: "right", bold: !!r.hi });
      box(s, x0, by, w, bh, C.PALE);
      box(s, x0, by, X(max * bands[1]) - x0, bh, "E6E6E6");
      box(s, x0, by, X(max * bands[0]) - x0, bh, C.LIGHT);
      const miss = o.flagMiss !== false && r.actual < r.target;
      box(s, x0, by + bh * 0.33, Math.max(X(r.actual) - x0, 0.02), bh * 0.34, miss ? C.RISK : C.P);
      box(s, X(r.target) - 0.015, by - 0.03, 0.03, bh + 0.06, C.INK);
      T(s, fmt(r.actual), x0 + w + 0.1, ry, 0.9, rowH, { bold: true, color: miss ? C.RISK : C.P });
    });
    T(s, "▌ target   ▬ actual   shading = performance bands", x0, a.y + rows.length * rowH + 0.02, w, 0.2, { fontSize: 7.5, color: C.MID });
  }

  // #20 Slope — change between two points. rows: [{label, a, b, hi}]; o: {left, right, min, max, fmt}
  function slope(s, rows, o = {}) {
    const a = AREA(o.area), fmt = o.fmt || (v => v);
    const vals = rows.flatMap(r => [r.a, r.b]), min = o.min != null ? o.min : Math.min(...vals), max = o.max != null ? o.max : Math.max(...vals);
    const x1 = a.x + 2.6, x2 = a.x + a.w - 2.6, top = a.y + 0.35, bot = a.y + a.h - 0.1;
    const Y = v => bot - ((v - min) / (max - min || 1)) * (bot - top);
    T(s, o.left || "Before", x1 - 0.6, a.y, 1.2, 0.22, { bold: true, align: "center", color: C.MID });
    T(s, o.right || "After", x2 - 0.6, a.y, 1.2, 0.22, { bold: true, align: "center", color: C.MID });
    seg(s, x1, top - 0.05, x1, bot + 0.05, { color: C.LIGHT, width: 0.75 });
    seg(s, x2, top - 0.05, x2, bot + 0.05, { color: C.LIGHT, width: 0.75 });
    // Spread labels on each side so close values never overlap (min 0.2in apart).
    const spread = key => {
      const ys = rows.map((r, i) => ({ i, y: Y(r[key]) })).sort((p, q) => p.y - q.y);
      for (let k = 1; k < ys.length; k++) if (ys[k].y - ys[k - 1].y < 0.2) ys[k].y = ys[k - 1].y + 0.2;
      const out = []; ys.forEach(e => (out[e.i] = e.y)); return out;
    };
    const la = spread("a"), lb = spread("b");
    rows.forEach((r, i) => {
      const col = hiCol(r, rows), w = r.hi ? 2.25 : 1.25;
      seg(s, x1, Y(r.a), x2, Y(r.b), { color: col, width: w });
      dot(s, x1, Y(r.a), 0.11, col); dot(s, x2, Y(r.b), 0.11, col);
      const tc = r.hi || !anyHi(rows) ? C.P : C.MID;
      T(s, `${r.label}  ${fmt(r.a)}`, a.x, la[i] - 0.11, x1 - a.x - 0.12, 0.22, { align: "right", color: tc, bold: !!r.hi });
      T(s, `${fmt(r.b)}  ${r.label}`, x2 + 0.12, lb[i] - 0.11, a.x + a.w - x2 - 0.12, 0.22, { color: tc, bold: !!r.hi });
    });
  }

  // #23 Quadrant / F2 BCG-style 2×2. pts: [{label, x, y, r?, hi}]
  // o: {xLabel, yLabel, xMin, xMax, yMin, yMax, xMid, yMid, quads: [TL, TR, BL, BR], hotQuad: "TR"}
  function quadrant(s, pts, o = {}) {
    const a = AREA(o.area), px = a.x + 0.45, py = a.y, pw = a.w - 0.6, ph = a.h - 0.35;
    const xMin = o.xMin != null ? o.xMin : 0, xMax = o.xMax != null ? o.xMax : 100, yMin = o.yMin != null ? o.yMin : 0, yMax = o.yMax != null ? o.yMax : 100;
    const X = scaleOf(xMin, xMax, px, pw), Y = v => py + ph - ((v - yMin) / (yMax - yMin)) * ph;
    const mx = X(o.xMid != null ? o.xMid : (xMin + xMax) / 2), my = Y(o.yMid != null ? o.yMid : (yMin + yMax) / 2);
    const q = { TL: [px, py, mx - px, my - py], TR: [mx, py, px + pw - mx, my - py], BL: [px, my, mx - px, py + ph - my], BR: [mx, my, px + pw - mx, py + ph - my] };
    Object.entries(q).forEach(([k, r]) => box(s, r[0], r[1], r[2], r[3], k === (o.hotQuad || "TR") ? C.T4 : C.WHITE));
    s.addShape(pptx.shapes.RECTANGLE, { x: px, y: py, w: pw, h: ph, fill: { type: "none" }, line: { color: C.LIGHT, width: 0.75 } });
    seg(s, mx, py, mx, py + ph, { color: C.MID, width: 0.75, dashType: "dash" });
    seg(s, px, my, px + pw, my, { color: C.MID, width: 0.75, dashType: "dash" });
    const ql = o.quads || [];
    [["TL", 0, "left", "top"], ["TR", 1, "right", "top"], ["BL", 2, "left", "bottom"], ["BR", 3, "right", "bottom"]].forEach(([k, i, al, va]) => {
      if (!ql[i]) return; const r = q[k];
      T(s, ql[i], r[0] + 0.08, r[1] + 0.06, r[2] - 0.16, r[3] - 0.12, { fontSize: 9, bold: true, color: C.MID, align: al, valign: va });
    });
    pts.forEach(p => {
      const d = p.r || 0.18, col = hiCol(p, pts, C.T1);
      dot(s, X(p.x), Y(p.y), d, col, C.WHITE);
      T(s, p.label, X(p.x) + d / 2 + 0.05, Y(p.y) - 0.11, 1.6, 0.22, { fontSize: 8.5, bold: !!p.hi, color: p.hi ? C.P : C.INK });
    });
    T(s, (o.xLabel || "x") + "  →", px, py + ph + 0.07, pw, 0.22, { align: "center", color: C.MID, bold: true });
    T(s, (o.yLabel || "y") + "  →", a.x - ph / 2 + 0.12, py + ph / 2 - 0.11, ph, 0.22, { align: "center", color: C.MID, bold: true, rotate: 270 });
  }

  // #39 / F6 Mekko — column width = column total, segment height = share within column.
  // cols: [{label, parts: [{label, value, hi}]}]; o: {fmt, unit}
  function mekko(s, cols, o = {}) {
    const a = AREA(o.area), fmt = o.fmt || (v => v), x0 = a.x + 0.1, w = a.w - 0.2, top = a.y + 0.45, h = a.h - 0.85;
    const totals = cols.map(c => c.parts.reduce((t, p) => t + p.value, 0)), grand = totals.reduce((t, v) => t + v, 0);
    const shades = [C.P, C.T1, C.T2, C.T3, C.T4], hiAny = cols.some(c => anyHi(c.parts));
    let cx = x0;
    cols.forEach((c, ci) => {
      const cw = (totals[ci] / grand) * w; let cy = top;
      T(s, `${fmt(totals[ci])} (${Math.round((totals[ci] / grand) * 100)}%)`, cx, a.y + 0.2, cw, 0.22, { fontSize: 8.5, bold: true, align: "center", color: C.P });
      c.parts.forEach((p, pi) => {
        const ph = (p.value / totals[ci]) * h, fill = hiAny ? (p.hi ? C.P : pi % 2 ? C.LIGHT : C.PALE) : shades[pi % shades.length];
        s.addShape(pptx.shapes.RECTANGLE, { x: cx, y: cy, w: cw, h: ph, fill: { color: fill }, line: { color: C.WHITE, width: 1.5 } });
        if (ph > 0.24 && cw > 0.55) {
          const dark = fill === C.P || fill === C.T1;
          T(s, `${p.label} ${Math.round((p.value / totals[ci]) * 100)}%`, cx + 0.04, cy, cw - 0.08, ph, { fontSize: cw > 1 ? 8.5 : 7.5, align: "center", color: dark ? C.WHITE : C.INK, bold: !!p.hi });
        }
        cy += ph;
      });
      T(s, c.label, cx, top + h + 0.05, cw, 0.3, { fontSize: 8.5, align: "center", valign: "top", bold: true });
      cx += cw;
    });
    T(s, "Column width = share of total" + (o.unit ? ` (${o.unit})` : "") + "; height = share within column", x0, a.y - 0.02, w, 0.2, { fontSize: 7.5, color: C.MID });
  }

  // #49 Funnel — conversion stage to stage. stages: [{label, value, hi, flag}]; flag colours the drop in risk.
  function funnel(s, stages, o = {}) {
    const a = AREA(o.area), fmt = o.fmt || (v => v), labelW = 1.9, rateW = 1.5;
    const bw = a.w - labelW - rateW - 0.2, cxm = a.x + labelW + 0.1 + bw / 2, max = stages[0].value;
    const rowH = Math.min(0.55, a.h / stages.length);
    T(s, "Conversion", a.x + a.w - rateW, a.y - 0.22, rateW, 0.2, { fontSize: 8, color: C.MID, align: "center" });
    stages.forEach((st, i) => {
      const ry = a.y + i * rowH, w = Math.max((st.value / max) * bw, 0.7), col = hiCol(st, stages, C.T2);
      T(s, st.label, a.x, ry, labelW, rowH * 0.85, { align: "right", bold: !!st.hi });
      box(s, cxm - w / 2, ry + 0.04, w, rowH * 0.85 - 0.08, col);
      T(s, fmt(st.value), cxm - w / 2, ry, w, rowH * 0.85, { align: "center", bold: true, color: col === C.P || col === C.T2 ? C.WHITE : C.INK });
      if (i > 0) {
        const rate = Math.round((st.value / stages[i - 1].value) * 100);
        T(s, `${rate}% ↓`, a.x + a.w - rateW, ry - rowH * 0.25, rateW, 0.24, { align: "center", bold: true, color: st.flag ? C.RISK : C.MID });
      }
    });
  }

  // #59 Gantt / F16 roadmap. rows: [{label, start, end, group?, hi?, milestone?}] in period units
  // (0-based, end exclusive, fractions OK). o: {periods: ["Q1", ...], gate: {at, label}}
  function gantt(s, rows, o = {}) {
    const a = AREA(o.area), periods = o.periods, labelW = o.labelW || 2.3, x0 = a.x + labelW, pw = (a.w - labelW) / periods.length;
    const items = []; let last;
    rows.forEach(r => { if (r.group && r.group !== last) { items.push({ header: r.group }); last = r.group; } items.push(r); });
    const rowH = Math.min(0.32, (a.h - 0.3) / items.length), top = a.y + 0.3;
    periods.forEach((p, i) => {
      T(s, p, x0 + i * pw, a.y, pw, 0.24, { fontSize: 8.5, bold: true, align: "center", color: C.MID });
      if (i) seg(s, x0 + i * pw, a.y + 0.26, x0 + i * pw, top + items.length * rowH, { color: C.PALE, width: 0.75 });
    });
    seg(s, a.x, a.y + 0.27, a.x + a.w, a.y + 0.27, { color: C.LIGHT, width: 0.75 });
    items.forEach((r, i) => {
      const ry = top + i * rowH;
      if (r.header) return T(s, r.header, a.x, ry, a.w, rowH, { fontSize: 8.5, bold: true, color: C.P });
      T(s, r.label, a.x + 0.12, ry, labelW - 0.15, rowH, { fontSize: 8.5 });
      const col = hiCol(r, rows, C.T2);
      if (r.milestone) s.addShape(pptx.shapes.DIAMOND, { x: x0 + r.start * pw - 0.09, y: ry + rowH / 2 - 0.09, w: 0.18, h: 0.18, fill: { color: r.hi ? C.P : C.RISK }, line: NOLINE });
      else box(s, x0 + r.start * pw + 0.03, ry + rowH * 0.22, Math.max((r.end - r.start) * pw - 0.06, 0.05), rowH * 0.56, col);
    });
    if (o.gate) {
      const gx = x0 + o.gate.at * pw;
      seg(s, gx, a.y + 0.27, gx, top + items.length * rowH, { color: C.RISK, width: 1.25, dashType: "dash" });
      T(s, o.gate.label || "Decision gate", gx - 0.9, top + items.length * rowH + 0.03, 1.8, 0.2, { fontSize: 8, bold: true, color: C.RISK, align: "center" });
    }
  }

  // #35 Waffle — share out of 100. pct 0–100; o: {x, y, size, label}
  function waffle(s, pct, o = {}) {
    const size = o.size || 1.8, x = o.x != null ? o.x : BODY.x, y = o.y != null ? o.y : BODY.y + 0.2, c = size / 10, n = Math.round(pct);
    for (let i = 0; i < 100; i++) {
      const row = 9 - Math.floor(i / 10), col = i % 10;
      box(s, x + col * c + c * 0.06, y + row * c + c * 0.06, c * 0.88, c * 0.88, i < n ? o.color || C.P : C.T4);
    }
    T(s, `${n}%`, x + size + 0.15, y + size * 0.15, 1.6, 0.6, { fontSize: 28, bold: true, color: o.color || C.P });
    if (o.label) T(s, o.label, x + size + 0.15, y + size * 0.15 + 0.6, 1.8, 0.8, { fontSize: 9, valign: "top" });
  }

  // F13 KPI tile for dashboards. k: {label, value, delta?, deltaGood?, target?, status: "G"|"A"|"R", note?}
  function kpiTile(s, k, x, y, w = 2.15, h = 1.25) {
    const st = { G: C.GREEN, A: C.AMBER, R: C.RISK }[k.status] || C.LIGHT;
    s.addShape(pptx.shapes.RECTANGLE, { x, y, w, h, fill: { color: C.WHITE }, line: { color: C.LIGHT, width: 0.75 } });
    box(s, x, y, 0.07, h, st);
    T(s, k.label, x + 0.18, y + 0.08, w - 0.5, 0.22, { fontSize: 8.5, color: C.MID, bold: true });
    dot(s, x + w - 0.2, y + 0.19, 0.13, st);
    T(s, k.value, x + 0.18, y + 0.3, w - 0.25, 0.45, { fontSize: 22, bold: true, color: C.P });
    if (k.delta) T(s, k.delta, x + 0.18, y + 0.76, w - 0.25, 0.2, { fontSize: 8.5, bold: true, color: k.deltaGood === false ? C.RISK : k.deltaGood ? C.GREEN : C.INK });
    const foot = [k.target && `Target ${k.target}`, k.note].filter(Boolean).join(" · ");
    if (foot) T(s, foot, x + 0.18, y + 0.97, w - 0.25, 0.22, { fontSize: 7.5, color: C.MID });
  }

  // F9 Harvey ball. level 0–4 (quarters).
  function harvey(s, cx, cy, level, d = 0.22, color = C.P) {
    s.addShape(pptx.shapes.OVAL, { x: cx - d / 2, y: cy - d / 2, w: d, h: d, fill: { color: C.WHITE }, line: { color, width: 1 } });
    if (level >= 4) dot(s, cx, cy, d, color);
    else if (level > 0) s.addShape(pptx.shapes.PIE, { x: cx - d / 2, y: cy - d / 2, w: d, h: d, fill: { color }, line: NOLINE, angleRange: [270, (270 + 90 * level) % 360] });
  }
  // F9 Harvey-ball grid. g: {cols: [criteria], rows: [{label, scores: [0–4], hi}]}
  function harveyGrid(s, g, o = {}) {
    const a = AREA(o.area), labelW = o.labelW || 2.0, cw = (a.w - labelW) / g.cols.length;
    const rowH = Math.min(0.45, (a.h - 0.7) / g.rows.length), top = a.y + 0.45;
    g.cols.forEach((c, i) => T(s, c, a.x + labelW + i * cw, a.y, cw, 0.42, { fontSize: 8.5, bold: true, align: "center", valign: "bottom", color: C.MID }));
    seg(s, a.x, top, a.x + a.w, top, { color: C.MID, width: 0.75 });
    g.rows.forEach((r, ri) => {
      const ry = top + ri * rowH;
      if (r.hi) box(s, a.x, ry, a.w, rowH, C.T4);
      T(s, r.label, a.x + 0.08, ry, labelW - 0.1, rowH, { bold: !!r.hi, color: r.hi ? C.P : C.INK });
      r.scores.forEach((v, ci) => harvey(s, a.x + labelW + ci * cw + cw / 2, ry + rowH / 2, v, 0.22, r.hi || !anyHi(g.rows) ? C.P : C.MID));
      seg(s, a.x, ry + rowH, a.x + a.w, ry + rowH, { color: C.LIGHT, width: 0.5 });
    });
    const ly = top + g.rows.length * rowH + 0.08;
    T(s, "Rating:", a.x, ly, 0.6, 0.2, { fontSize: 7.5, color: C.MID });
    ["None", "Low", "Medium", "High", "Full"].forEach((t, i) => { harvey(s, a.x + 0.75 + i * 0.85, ly + 0.1, i, 0.14, C.MID); T(s, t, a.x + 0.86 + i * 0.85, ly, 0.6, 0.2, { fontSize: 7.5, color: C.MID }); });
  }

  // F1 Porter's Five Forces. f: {rivalry, entrants, substitutes, buyers, suppliers}, each {rating: "High"|"Medium"|"Low", note}
  function fiveForces(s, f, o = {}) {
    const a = AREA(o.area), sideW = 2.75, midW = 2.55, gap = (a.w - 2 * sideW - midW) / 2;
    const rowH = (a.h - 0.3) / 3, cx = a.x + a.w / 2;
    const rc = r => ({ High: C.RISK, Medium: C.T1, Low: C.MID }[r] || C.MID);
    const card = (name, d, x, y, w, h, center) => {
      if (!d) return;
      s.addShape(pptx.shapes.RECTANGLE, { x, y, w, h, fill: { color: center ? C.P : C.WHITE }, line: { color: center ? C.P : C.LIGHT, width: 0.75 } });
      T(s, name, x + 0.08, y + 0.04, w - 1.0, 0.24, { fontSize: 9, bold: true, color: center ? C.WHITE : C.P });
      T(s, d.rating, x + w - 0.85, y + 0.06, 0.77, 0.2, { fontSize: 7.5, bold: true, align: "center", color: C.WHITE, fill: { color: center ? rc(d.rating) === C.T1 ? C.T2 : rc(d.rating) : rc(d.rating) } });
      if (d.note) T(s, d.note, x + 0.08, y + 0.3, w - 0.16, h - 0.34, { fontSize: 8.5, valign: "top", color: center ? C.WHITE : C.INK });
    };
    const ys = [a.y, a.y + rowH + 0.15, a.y + 2 * rowH + 0.3], xm = cx - midW / 2;
    card("Threat of new entrants", f.entrants, cx - 1.6, ys[0], 3.2, rowH);
    card("Supplier power", f.suppliers, a.x, ys[1], sideW, rowH);
    card("Industry rivalry", f.rivalry, xm, ys[1], midW, rowH, true);
    card("Buyer power", f.buyers, a.x + a.w - sideW, ys[1], sideW, rowH);
    card("Threat of substitutes", f.substitutes, cx - 1.6, ys[2], 3.2, rowH);
    const arrow = { color: C.MID, width: 1.25, endArrowType: "triangle" };
    seg(s, cx, ys[0] + rowH, cx, ys[1], arrow);
    s.addShape(pptx.shapes.LINE, { x: cx, y: ys[1] + rowH, w: 0, h: ys[2] - ys[1] - rowH, line: { color: C.MID, width: 1.25, beginArrowType: "triangle" } });
    seg(s, a.x + sideW, ys[1] + rowH / 2, xm, ys[1] + rowH / 2, arrow);
    s.addShape(pptx.shapes.LINE, { x: xm + midW, y: ys[1] + rowH / 2, w: gap, h: 0, line: { color: C.MID, width: 1.25, beginArrowType: "triangle" } });
  }

  // F3 Value chain — sequential activities as chevrons. steps: [{label, note?, metric?, hi}]
  function valueChain(s, steps, o = {}) {
    const a = AREA(o.area), n = steps.length, cw = (a.w + 0.15 * (n - 1)) / n, ch = o.chevH || 0.75;
    steps.forEach((st, i) => {
      const x = a.x + i * (cw - 0.15), col = hiCol(st, steps, C.T3), dark = col === C.P;
      s.addShape(i === 0 ? pptx.shapes.PENTAGON : pptx.shapes.CHEVRON, { x, y: a.y, w: cw, h: ch, fill: { color: col }, line: { color: C.WHITE, width: 1.5 } });
      T(s, st.label, x + (i ? 0.3 : 0.1), a.y, cw - (i ? 0.55 : 0.4), ch, { fontSize: 9, bold: true, align: "center", color: dark ? C.WHITE : C.INK });
      let y = a.y + ch + 0.15;
      if (st.metric) { T(s, st.metric, x + 0.05, y, cw - 0.25, 0.4, { fontSize: 18, bold: true, color: st.hi || !anyHi(steps) ? C.P : C.MID }); y += 0.42; }
      if (st.note) T(s, st.note, x + 0.05, y, cw - 0.25, a.y + a.h - y, { fontSize: 8.5, valign: "top" });
    });
  }

  // F5 Pareto — sorted bars + cumulative % line; bars up to the cutoff are highlighted.
  // rows: [{label, value}]; o: {cutoff: 0.8, fmt}
  function pareto(s, rows, o = {}) {
    const a = AREA(o.area), fmt = o.fmt || (v => v), cut = o.cutoff || 0.8;
    const r = [...rows].sort((p, q) => q.value - p.value), tot = r.reduce((t, v) => t + v.value, 0), max = r[0].value;
    const x0 = a.x + 0.1, w = a.w - 0.7, slot = w / r.length, top = a.y + 0.25, bot = a.y + a.h - 0.45, h = bot - top;
    let cum = 0, prev, reached = false;
    seg(s, x0, bot, x0 + w, bot, { color: C.MID, width: 0.75 });
    const yCut = bot - cut * h;
    seg(s, x0, yCut, x0 + w, yCut, { color: C.RISK, width: 0.75, dashType: "dash" });
    T(s, Math.round(cut * 100) + "%", x0 + w + 0.05, yCut - 0.1, 0.5, 0.2, { fontSize: 8, bold: true, color: C.RISK });
    T(s, "100%", x0 + w + 0.05, top - 0.1, 0.5, 0.2, { fontSize: 8, color: C.MID });
    r.forEach((d, i) => {
      const before = cum / tot; cum += d.value; const pc = cum / tot, inCore = !reached; if (pc >= cut - 1e-9) reached = true;
      const bh = (d.value / max) * h * 0.92, bx = x0 + i * slot + slot * 0.15;
      box(s, bx, bot - bh, slot * 0.7, bh, inCore ? C.P : C.G);
      T(s, fmt(d.value), bx - 0.1, bot - bh - 0.2, slot * 0.7 + 0.2, 0.18, { fontSize: 8, align: "center", color: inCore ? C.P : C.MID, bold: inCore });
      T(s, d.label, x0 + i * slot, bot + 0.04, slot, 0.38, { fontSize: 7.5, align: "center", valign: "top" });
      const pt = [x0 + i * slot + slot / 2, bot - pc * h];
      if (prev) seg(s, prev[0], prev[1], pt[0], pt[1], { color: C.INK, width: 1.25 });
      dot(s, pt[0], pt[1], 0.08, C.INK); prev = pt; void before;
    });
  }

  // #78 Sankey (two-stage). d: {left: [labels], right: [labels], flows: [{from, to, value, hi}]}; o: {fmt}
  function sankey(s, d, o = {}) {
    const a = AREA(o.area), fmt = o.fmt || (v => v), nodeW = 0.16, gapN = 0.1, labelW = 1.9;
    const lx = a.x + labelW, rx = a.x + a.w - labelW - nodeW;
    const tot = d.flows.reduce((t, f) => t + f.value, 0);
    const sum = (key, i) => d.flows.filter(f => f[key] === i).reduce((t, f) => t + f.value, 0);
    const layout = (labels, key) => {
      const k = (a.h - 0.1 - gapN * (labels.length - 1)) / tot; let y = a.y;
      return labels.map((l, i) => { const h = sum(key, i) * k; const n = { y, h, off: 0, k }; y += h + gapN; return n; });
    };
    const L = layout(d.left, "from"), R = layout(d.right, "to"), hiAny = anyHi(d.flows);
    const ordL = [...d.flows].sort((p, q) => p.from - q.from || p.to - q.to), ordR = [...d.flows].sort((p, q) => p.to - q.to || p.from - q.from);
    ordL.forEach(f => { f._y0 = L[f.from].y + L[f.from].off; L[f.from].off += f.value * L[f.from].k; });
    ordR.forEach(f => { f._y1 = R[f.to].y + R[f.to].off; R[f.to].off += f.value * R[f.to].k; });
    const W = rx - (lx + nodeW);
    d.flows.forEach(f => {
      const t = f.value * L[f.from].k, y0 = f._y0, y1 = f._y1, top = Math.min(y0, y1), H = Math.max(y0, y1) + t - top;
      const p0 = y0 - top, p1 = y1 - top;
      s.addShape(pptx.shapes.CUSTOM_GEOMETRY, { x: lx + nodeW, y: top, w: W, h: H, fill: { color: hiAny ? (f.hi ? C.P : C.G) : C.T2, transparency: f.hi ? 25 : 55 }, line: NOLINE,
        points: [{ x: 0, y: p0 }, { x: W, y: p1, curve: { type: "cubic", x1: W / 2, y1: p0, x2: W / 2, y2: p1 } }, { x: W, y: p1 + t },
          { x: 0, y: p0 + t, curve: { type: "cubic", x1: W / 2, y1: p1 + t, x2: W / 2, y2: p0 + t } }, { close: true }] });
    });
    L.forEach((n, i) => { box(s, lx, n.y, nodeW, n.h, C.P); T(s, `${d.left[i]}  ${fmt(sum("from", i))}`, a.x, n.y, labelW - 0.08, Math.max(n.h, 0.2), { fontSize: 8.5, align: "right", bold: true }); });
    R.forEach((n, i) => { box(s, rx, n.y, nodeW, n.h, C.P); T(s, `${fmt(sum("to", i))}  ${d.right[i]}`, rx + nodeW + 0.08, n.y, labelW - 0.08, Math.max(n.h, 0.2), { fontSize: 8.5, bold: true }); });
  }

  // #75 Tile map — equal-size tiles on a grid, shaded by value. tiles: [{label, col, row, value}]
  // o: {x, y, size, max, fmt, legend}
  function tileMap(s, tiles, o = {}) {
    const a = AREA(o.area), size = o.size || 0.42, x = o.x != null ? o.x : a.x, y = o.y != null ? o.y : a.y, fmt = o.fmt || (v => v);
    const max = o.max || Math.max(...tiles.map(t => t.value)), min = o.min != null ? o.min : 0;
    tiles.forEach(t => {
      const k = (t.value - min) / (max - min || 1), fill = tint(C.P, 0.9 * (1 - k)), dark = k > 0.5;
      const tx = x + t.col * size, ty = y + t.row * size;
      s.addShape(pptx.shapes.RECTANGLE, { x: tx, y: ty, w: size * 0.94, h: size * 0.94, fill: { color: fill }, line: NOLINE });
      T(s, t.label, tx, ty + 0.02, size * 0.94, size * 0.5, { fontSize: 7.5, bold: true, align: "center", color: dark ? C.WHITE : C.INK });
      T(s, fmt(t.value), tx, ty + size * 0.45, size * 0.94, size * 0.42, { fontSize: 6.5, align: "center", color: dark ? C.WHITE : C.INK });
    });
    if (o.legend !== false) {
      const ly = y + (Math.max(...tiles.map(t => t.row)) + 1) * size + 0.1;
      for (let i = 0; i < 5; i++) box(s, x + i * 0.35, ly, 0.33, 0.12, tint(C.P, 0.9 * (1 - i / 4)));
      T(s, `${fmt(min)} → ${fmt(max)}`, x + 1.85, ly - 0.04, 1.6, 0.2, { fontSize: 7.5, color: C.MID });
    }
  }

  // #71 Box plot (horizontal). rows: [{label, min, q1, median, q3, max, hi}]; o: {min, max, ticks, fmt}
  function boxPlot(s, rows, o = {}) {
    const a = AREA(o.area), labelW = o.labelW || 2.0, fmt = o.fmt || (v => v);
    const min = o.min != null ? o.min : Math.min(...rows.map(r => r.min)), max = o.max != null ? o.max : Math.max(...rows.map(r => r.max));
    const x0 = a.x + labelW + 0.15, w = a.w - labelW - 0.5, rowH = Math.min(0.5, (a.h - 0.3) / rows.length), X = scaleOf(min, max, x0, w);
    rows.forEach((r, i) => {
      const cy = a.y + i * rowH + rowH / 2, bh = rowH * 0.5, col = hiCol(r, rows, C.T2);
      T(s, r.label, a.x, cy - rowH / 2, labelW, rowH, { align: "right", bold: !!r.hi });
      seg(s, X(r.min), cy, X(r.q1), cy, { color: C.MID, width: 1 });
      seg(s, X(r.q3), cy, X(r.max), cy, { color: C.MID, width: 1 });
      seg(s, X(r.min), cy - bh / 3, X(r.min), cy + bh / 3, { color: C.MID, width: 1 });
      seg(s, X(r.max), cy - bh / 3, X(r.max), cy + bh / 3, { color: C.MID, width: 1 });
      box(s, X(r.q1), cy - bh / 2, X(r.q3) - X(r.q1), bh, col === C.P ? C.T2 : C.T4);
      box(s, X(r.median) - 0.02, cy - bh / 2 - 0.03, 0.04, bh + 0.06, col === C.G ? C.MID : C.P);
    });
    const ticks = o.ticks || [min, (min + max) / 2, max], ay = a.y + rows.length * rowH + 0.02;
    seg(s, x0, ay, x0 + w, ay, { color: C.LIGHT, width: 0.75 });
    axisTicks(s, X, ticks, ay + 0.03, fmt);
  }

  // =====================================================================================
  // Full-arsenal helpers (added 2026-11-08 so every one of the 80 chart types is buildable).
  // =====================================================================================
  // Free-form path in slide inches. pts: [{x, y}, {x, y, c: [x1, y1, x2, y2]} (cubic), {x, y, q: [x1, y1]} (quadratic)]
  function path(s, pts, { fill, line, close = true } = {}) {
    const xs = [], ys = [];
    pts.forEach(p => { xs.push(p.x); ys.push(p.y); if (p.c) { xs.push(p.c[0], p.c[2]); ys.push(p.c[1], p.c[3]); } if (p.q) { xs.push(p.q[0]); ys.push(p.q[1]); } });
    const x0 = Math.min(...xs), y0 = Math.min(...ys), w = Math.max(Math.max(...xs) - x0, 0.01), h = Math.max(Math.max(...ys) - y0, 0.01);
    const points = pts.map(p => {
      const b = { x: p.x - x0, y: p.y - y0 };
      if (p.c) b.curve = { type: "cubic", x1: p.c[0] - x0, y1: p.c[1] - y0, x2: p.c[2] - x0, y2: p.c[3] - y0 };
      if (p.q) b.curve = { type: "quadratic", x1: p.q[0] - x0, y1: p.q[1] - y0 };
      return b;
    });
    if (close) points.push({ close: true });
    s.addShape(pptx.shapes.CUSTOM_GEOMETRY, Object.assign({ x: x0, y: y0, w, h, points, line: line || NOLINE },
      fill ? { fill: typeof fill === "string" ? { color: fill } : fill } : {}));
  }
  const rad = d => (d * Math.PI) / 180;
  const polar = (cx, cy, r, deg) => [cx + r * Math.cos(rad(deg)), cy + r * Math.sin(rad(deg))]; // 0° = 3 o'clock, clockwise
  // Ring segment (block arc) from angle a0 to a1 (clockwise, degrees), outer radius ro, inner ri.
  function ring(s, cx, cy, ro, ri, a0, a1, fill, line) {
    if (a1 - a0 >= 359.9) a1 = a0 + 359.9;
    s.addShape(pptx.shapes.BLOCK_ARC, { x: cx - ro, y: cy - ro, w: 2 * ro, h: 2 * ro, fill: { color: fill }, line: line || NOLINE,
      angleRange: [((a0 % 360) + 360) % 360, ((a1 % 360) + 360) % 360], arcThicknessRatio: Math.min((ro - ri) / ro, 1) });
  }
  function wedge(s, cx, cy, r, a0, a1, fill, line) {
    s.addShape(pptx.shapes.PIE, { x: cx - r, y: cy - r, w: 2 * r, h: 2 * r, fill: { color: fill }, line: line || NOLINE,
      angleRange: [((a0 % 360) + 360) % 360, ((a1 % 360) + 360) % 360] });
  }
  const shade = k => tint(C.P, 0.88 * (1 - Math.max(0, Math.min(1, k)))); // 0 → palest tint, 1 → brand
  const darkOn = k => k > 0.55;
  const seq = [C.P, C.T1, C.T2, C.T3, C.MID, C.G, C.T4];
  function rng(seed = 7) { return () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function kde(values, xs, bw) {
    const n = values.length, mean = values.reduce((a, b) => a + b, 0) / n;
    const sd = Math.sqrt(values.reduce((a, b) => a + (b - mean) ** 2, 0) / n) || 1, h = bw || 1.06 * sd * Math.pow(n, -0.2);
    return xs.map(x => values.reduce((t, v) => t + Math.exp(-0.5 * ((x - v) / h) ** 2), 0) / (n * h * Math.sqrt(2 * Math.PI)));
  }
  const quant = (v, q) => { const a = [...v].sort((p, r) => p - r), i = (a.length - 1) * q, lo = Math.floor(i); return a[lo] + (a[Math.ceil(i)] - a[lo]) * (i - lo); };
  function legend(s, items, x, y, o = {}) {
    let cx = x;
    items.forEach(it => { box(s, cx, y + 0.05, 0.14, 0.1, it.color); T(s, it.label, cx + 0.19, y, 1.6, 0.2, { fontSize: 8, color: C.MID }); cx += 0.3 + Math.min(1.6, it.label.length * 0.065); });
  }
  function xAxis(s, X, ticks, y, x0, x1, fmt) { seg(s, x0, y, x1, y, { color: C.LIGHT, width: 0.75 }); axisTicks(s, X, ticks, y + 0.03, fmt); }

  // #7 Dot plot — several series per row. rows: [{label, values: [..], hi}]; o: {series: [names], min, max, fmt}
  function dotPlot(s, rows, o = {}) {
    const a = AREA(o.area), labelW = o.labelW || 2.0, fmt = o.fmt || (v => v), cols = [C.T2, C.P, C.MID, C.RISK];
    const vals = rows.flatMap(r => r.values), min = o.min != null ? o.min : Math.min(...vals), max = o.max != null ? o.max : Math.max(...vals);
    const x0 = a.x + labelW + 0.2, w = a.w - labelW - 0.5, X = scaleOf(min, max, x0, w), top = a.y + 0.3, rowH = Math.min(0.42, (a.h - 0.6) / rows.length);
    legend(s, (o.series || []).map((n, i) => ({ label: n, color: cols[i] })), x0, a.y);
    rows.forEach((r, i) => {
      const cy = top + i * rowH + rowH / 2;
      T(s, r.label, a.x, cy - rowH / 2, labelW, rowH, { align: "right", bold: !!r.hi });
      seg(s, x0, cy, x0 + w, cy, { color: C.PALE, width: 0.75 });
      r.values.forEach((v, k) => dot(s, X(v), cy, 0.14, cols[k]));
    });
    xAxis(s, X, o.ticks || [min, (min + max) / 2, max], top + rows.length * rowH + 0.02, x0, x0 + w, fmt);
  }

  // #9 Pictogram — one count made tangible. o: {icon, per (units per icon), cols, size, x, y, label, of}
  function pictogram(s, value, o = {}) {
    const a = AREA(o.area), per = o.per || 1, n = Math.round(value / per), cols = o.cols || 10, size = o.size || 0.3, gap = size * 0.25;
    const total = o.of ? Math.round(o.of / per) : n;
    for (let i = 0; i < total; i++) icon(s, o.icon || "user", a.x + (i % cols) * (size + gap), a.y + Math.floor(i / cols) * (size + gap), size, i < n ? C.P : C.LIGHT);
    const tx = a.x + cols * (size + gap) + 0.3;
    T(s, o.big || String(value), tx, a.y, 3, 0.6, { fontSize: 30, bold: true, color: C.P });
    if (o.label) T(s, o.label, tx, a.y + 0.62, 3, 0.8, { valign: "top" });
    T(s, `Each icon = ${per} ${o.unit || ""}`.trim(), tx, a.y + 1.45, 3, 0.2, { fontSize: 7.5, color: C.MID });
  }

  // #10 Icon chart — small counts by category. rows: [{label, value, icon, hi}]; o: {per, size}
  function iconChart(s, rows, o = {}) {
    const a = AREA(o.area), labelW = o.labelW || 1.8, per = o.per || 1, size = o.size || 0.26, rowH = Math.min(0.5, a.h / rows.length);
    rows.forEach((r, i) => {
      const ry = a.y + i * rowH, n = Math.round(r.value / per), col = r.hi || !anyHi(rows) ? C.P : C.G;
      T(s, r.label, a.x, ry, labelW, rowH, { align: "right", bold: !!r.hi });
      for (let k = 0; k < n; k++) icon(s, r.icon || o.icon || "package", a.x + labelW + 0.15 + k * size * 1.2, ry + (rowH - size) / 2, size, col);
      T(s, r.value, a.x + labelW + 0.2 + n * size * 1.2, ry, 0.8, rowH, { bold: true, color: col === C.P ? C.P : C.MID });
    });
    T(s, `Each icon = ${per} ${o.unit || ""}`.trim(), a.x + labelW + 0.15, a.y + rows.length * rowH + 0.02, 3, 0.2, { fontSize: 7.5, color: C.MID });
  }

  // #34 Icon array — n of total. o: {icon, cols, size, label}
  function iconArray(s, n, total, o = {}) {
    const a = AREA(o.area), cols = o.cols || 10, size = o.size || 0.32, g = size * 0.3;
    for (let i = 0; i < total; i++) icon(s, o.icon || "user", a.x + (i % cols) * (size + g), a.y + Math.floor(i / cols) * (size + g), size, i < n ? C.P : C.LIGHT);
    const tx = a.x + cols * (size + g) + 0.3;
    T(s, `${n} in ${total}`, tx, a.y, 3, 0.6, { fontSize: 28, bold: true, color: C.P });
    if (o.label) T(s, o.label, tx, a.y + 0.62, 3, 0.9, { valign: "top" });
  }

  // #12 Radial bar — concentric 270° tracks. rows: [{label, value, hi}]; o: {max, cx, cy, r, fmt}
  function radialBar(s, rows, o = {}) {
    const a = AREA(o.area), fmt = o.fmt || (v => v), max = o.max || Math.max(...rows.map(r => r.value));
    const r0 = o.r || Math.min(a.h / 2, 1.7), cx = o.cx || a.x + a.w / 2 + 0.6, cy = o.cy || a.y + a.h / 2, t = (r0 * 0.8) / rows.length;
    rows.forEach((r, i) => {
      const ro = r0 - i * t, ri = ro - t * 0.7, col = hiCol(r, rows, C.T1);
      ring(s, cx, cy, ro, ri, 270, 180, C.PALE);
      ring(s, cx, cy, ro, ri, 270, 270 + Math.max((270 * r.value) / max, 2), col);
      T(s, `${r.label}  ${fmt(r.value)}`, cx - 3.2, cy - ro, 3.12, t * 0.7, { fontSize: 8.5, align: "right", bold: !!r.hi, color: r.hi ? C.P : C.INK });
    });
  }

  // #13 Parallel coordinates. items: [{label, values: [..], hi}]; o: {axes: [names], mins, maxs, fmt}
  function parallel(s, items, o = {}) {
    const a = AREA(o.area), axes = o.axes, n = axes.length, x0 = a.x + 0.5, w = a.w - 2.2, top = a.y + 0.3, bot = a.y + a.h - 0.25;
    const mins = o.mins || axes.map((_, k) => Math.min(...items.map(it => it.values[k]))), maxs = o.maxs || axes.map((_, k) => Math.max(...items.map(it => it.values[k])));
    const X = k => x0 + (k / (n - 1)) * w, Y = (k, v) => bot - ((v - mins[k]) / (maxs[k] - mins[k] || 1)) * (bot - top);
    axes.forEach((ax, k) => {
      seg(s, X(k), top, X(k), bot, { color: C.MID, width: 0.75 });
      T(s, ax, X(k) - 0.7, a.y, 1.4, 0.22, { fontSize: 8.5, bold: true, align: "center", color: C.MID });
      T(s, mins[k], X(k) - 0.4, bot + 0.03, 0.8, 0.18, { fontSize: 7.5, align: "center", color: C.MID });
    });
    [...items].sort((p, q) => !!p.hi - !!q.hi).forEach(it => {
      const col = hiCol(it, items, C.T2);
      for (let k = 1; k < n; k++) seg(s, X(k - 1), Y(k - 1, it.values[k - 1]), X(k), Y(k, it.values[k]), { color: col, width: it.hi ? 2.25 : 1.25 });
      T(s, it.label, X(n - 1) + 0.1, Y(n - 1, it.values[n - 1]) - 0.1, 1.5, 0.2, { fontSize: 8.5, bold: !!it.hi, color: it.hi ? C.P : C.MID });
    });
  }

  // #15 Nightingale rose / #66 radial histogram. rows: [{label, value, hi}]; o: {cx, cy, r, inner (0 = rose)}
  function nightingale(s, rows, o = {}) {
    const a = AREA(o.area), max = o.max || Math.max(...rows.map(r => r.value)), R = o.r || Math.min(a.h / 2 - 0.2, 1.55);
    const cx = o.cx || a.x + a.w / 2, cy = o.cy || a.y + a.h / 2, n = rows.length, sw = 360 / n, r0 = o.inner || 0;
    if (r0) s.addShape(pptx.shapes.OVAL, { x: cx - r0, y: cy - r0, w: 2 * r0, h: 2 * r0, fill: { color: C.WHITE }, line: { color: C.LIGHT, width: 0.5 } });
    rows.forEach((r, i) => {
      const a0 = 270 + i * sw, a1 = a0 + sw, rr = r0 ? r0 + ((R - r0) * r.value) / max : R * Math.sqrt(r.value / max), col = hiCol(r, rows, C.T1);
      if (r0) ring(s, cx, cy, rr, r0, a0 + 1, a1 - 1, col); else wedge(s, cx, cy, rr, a0, a1, col, { color: C.WHITE, width: 1 });
      const [lx, ly] = polar(cx, cy, R + 0.22, a0 + sw / 2);
      T(s, r.label, lx - 0.4, ly - 0.1, 0.8, 0.2, { fontSize: 7.5, align: "center", color: r.hi ? C.P : C.MID, bold: !!r.hi });
    });
  }

  // #17 Matrix / #24 Heatmap / #69 one-row heat strip. d: {rows: [..], cols: [..], values: [[..]]}; o: {fmt, min, max, hiCell: [r, c]}
  function heatmap(s, d, o = {}) {
    const a = AREA(o.area), fmt = o.fmt || (v => v), labelW = o.labelW || 1.6, vals = d.values.flat();
    const min = o.min != null ? o.min : Math.min(...vals), max = o.max != null ? o.max : Math.max(...vals);
    const cw = (a.w - labelW) / d.cols.length, ch = Math.min(o.cellH || 0.42, (a.h - 0.3) / d.rows.length), top = a.y + 0.28;
    d.cols.forEach((c, j) => T(s, c, a.x + labelW + j * cw, a.y, cw, 0.24, { fontSize: 8, align: "center", color: C.MID, bold: true }));
    d.rows.forEach((r, i) => {
      T(s, r, a.x, top + i * ch, labelW - 0.08, ch, { fontSize: 8.5, align: "right" });
      d.values[i].forEach((v, j) => {
        const k = (v - min) / (max - min || 1), x = a.x + labelW + j * cw, y = top + i * ch;
        s.addShape(pptx.shapes.RECTANGLE, { x, y, w: cw, h: ch, fill: { color: shade(k) }, line: { color: C.WHITE, width: 1 } });
        if (o.values !== false) T(s, fmt(v), x, y, cw, ch, { fontSize: cw < 0.45 ? 7 : 8.5, align: "center", color: darkOn(k) ? C.WHITE : C.INK });
      });
    });
    if (o.hiCell) s.addShape(pptx.shapes.RECTANGLE, { x: a.x + labelW + o.hiCell[1] * cw, y: top + o.hiCell[0] * ch, w: cw, h: ch, fill: { type: "none" }, line: { color: C.RISK, width: 2 } });
  }

  // #18 Small multiples — the same native chart per panel, same scale. panels: [{title, series}]; o: {type, cols, chartOpts}
  function smallMultiples(s, panels, o = {}) {
    const a = AREA(o.area), cols = o.cols || 3, rowsN = Math.ceil(panels.length / cols), pw = a.w / cols, ph = a.h / rowsN;
    panels.forEach((p, i) => {
      const x = a.x + (i % cols) * pw, y = a.y + Math.floor(i / cols) * ph;
      T(s, p.title, x + 0.05, y, pw - 0.1, 0.22, { fontSize: 9, bold: true, color: p.hi ? C.P : C.INK });
      chart(s, o.type || "line", p.series, Object.assign({ x, y: y + 0.2, w: pw - 0.1, h: ph - 0.25, showValue: false, chartColors: [p.hi ? C.P : C.T2],
        valAxisHidden: false, valAxisLabelFontSize: 7, catAxisLabelFontSize: 7, valAxisMinVal: o.min, valAxisMaxVal: o.max, lineDataSymbol: "none" }, o.chartOpts));
    });
  }

  // #19 Word cloud — themes sized by frequency (use only with coded counts; a bar is usually better).
  function wordCloud(s, words, o = {}) {
    const a = AREA(o.area), ws = [...words].sort((p, q) => q.weight - p.weight), max = ws[0].weight, min = ws[ws.length - 1].weight;
    const fs = w => 10 + ((w - min) / (max - min || 1)) * 26, wid = (t, f) => t.length * f * 0.0085 + 0.15;
    const lines = []; let cur = [], cw = 0;
    // centre-out ordering: biggest words land in the middle line
    ws.forEach(wd => { const f = fs(wd.weight), w = wid(wd.text, f); if (cw + w > a.w - 0.4 && cur.length) { lines.push(cur); cur = []; cw = 0; } cur.push({ ...wd, f, w }); cw += w; });
    if (cur.length) lines.push(cur);
    const order = []; lines.forEach((l, i) => (i % 2 ? order.push(l) : order.unshift(l)));
    const lh = order.map(l => Math.max(...l.map(w => w.f)) / 72 * 1.25), totH = lh.reduce((p, q) => p + q, 0);
    let y = a.y + (a.h - totH) / 2;
    order.forEach((l, li) => {
      const lw = l.reduce((p, q) => p + q.w, 0); let x = a.x + (a.w - lw) / 2;
      l.forEach((wd, k) => { T(s, wd.text, x, y, wd.w, lh[li], { fontSize: wd.f, bold: wd.f > 20, align: "center", color: wd.hi ? C.P : [C.T1, C.T2, C.MID][k % 3] }); x += wd.w; });
      y += lh[li];
    });
  }

  // #22 categorical scatter / #67 strip / #68 jitter / #70 beeswarm.
  // groups: [{label, values, hi}]; o: {mode: "strip"|"jitter"|"beeswarm", vertical, min, max, fmt, d (dot size)}
  function stripPlot(s, groups, o = {}) {
    const a = AREA(o.area), fmt = o.fmt || (v => v), mode = o.mode || "strip", d = o.d || (mode === "beeswarm" ? 0.1 : 0.11), rnd = rng(11);
    const vals = groups.flatMap(g => g.values), min = o.min != null ? o.min : Math.min(...vals), max = o.max != null ? o.max : Math.max(...vals);
    const V = !!o.vertical, labelW = V ? 0 : o.labelW || 1.6, band = V ? (a.w - 0.5) / groups.length : (a.h - 0.35) / groups.length;
    const vx0 = V ? a.y + a.h - 0.35 : a.x + labelW + 0.2, vlen = V ? a.h - 0.55 : a.w - labelW - 0.5;
    const P = v => (V ? vx0 - ((v - min) / (max - min || 1)) * vlen : vx0 + ((v - min) / (max - min || 1)) * vlen);
    groups.forEach((g, i) => {
      const c0 = V ? a.x + 0.5 + i * band + band / 2 : a.y + i * band + band / 2, col = hiCol(g, groups, C.T1);
      if (V) T(s, g.label, c0 - band / 2, a.y + a.h - 0.3, band, 0.25, { fontSize: 8.5, align: "center", bold: !!g.hi });
      else T(s, g.label, a.x, c0 - band / 2, labelW, band, { align: "right", bold: !!g.hi });
      const placed = [];
      [...g.values].sort((p, q) => p - q).forEach(v => {
        const p = P(v); let off = 0;
        if (mode === "jitter") off = (rnd() - 0.5) * band * 0.6;
        if (mode === "beeswarm") {
          for (let k = 0; k < 60; k++) { const cand = (k % 2 ? 1 : -1) * Math.ceil(k / 2) * d * 0.9; if (placed.every(q => Math.hypot(q[0] - p, q[1] - cand) >= d * 0.98)) { off = cand; break; } }
          placed.push([p, off]);
        }
        const [x, y] = V ? [c0 + off, p] : [p, c0 + off];
        s.addShape(pptx.shapes.OVAL, { x: x - d / 2, y: y - d / 2, w: d, h: d, fill: { color: col, transparency: mode === "strip" ? 45 : 15 }, line: NOLINE });
      });
      const m = quant(g.values, 0.5);
      if (V) seg(s, c0 - band * 0.35, P(m), c0 + band * 0.35, P(m), { color: C.INK, width: 1.5 });
      else seg(s, P(m), c0 - band * 0.35, P(m), c0 + band * 0.35, { color: C.INK, width: 1.5 });
    });
    const ticks = o.ticks || [min, (min + max) / 2, max];
    if (V) ticks.forEach(t => T(s, fmt(t), a.x, P(t) - 0.09, 0.4, 0.18, { fontSize: 7.5, color: C.MID, align: "right" }));
    else xAxis(s, P, ticks, a.y + groups.length * band + 0.02, vx0, vx0 + vlen, fmt);
    T(s, "— median", V ? a.x + a.w - 1 : vx0 + vlen - 0.8, V ? a.y - 0.05 : a.y + a.h - 0.2, 1, 0.18, { fontSize: 7.5, color: C.MID });
  }

  // #28 Hexagonal binning. pts: [{x, y}]; o: {xMin, xMax, yMin, yMax, hex (width in), xLabel, yLabel}
  function hexbin(s, pts, o = {}) {
    const a = AREA(o.area), hw = o.hex || 0.26, hh = hw * 0.866, px = a.x + 0.5, py = a.y, pw = a.w - 0.7, ph = a.h - 0.35;
    const xMin = o.xMin, xMax = o.xMax, yMin = o.yMin, yMax = o.yMax;
    const X = v => px + ((v - xMin) / (xMax - xMin)) * pw, Y = v => py + ph - ((v - yMin) / (yMax - yMin)) * ph;
    const cells = new Map(), colW = hw * 0.75;
    pts.forEach(p => {
      const x = X(p.x), y = Y(p.y); let best, bd = 1e9;
      const c0 = Math.round((x - px) / colW);
      for (let c = c0 - 1; c <= c0 + 1; c++) {
        const off = c % 2 ? hh / 2 : 0, r0 = Math.round((y - py - off) / hh);
        for (let r = r0 - 1; r <= r0 + 1; r++) { const cx = px + c * colW, cy = py + off + r * hh, dd = (cx - x) ** 2 + (cy - y) ** 2; if (dd < bd) { bd = dd; best = [c, r, cx, cy]; } }
      }
      const k = best[0] + "," + best[1]; const e = cells.get(k) || { n: 0, cx: best[2], cy: best[3] }; e.n++; cells.set(k, e);
    });
    const mx = Math.max(...[...cells.values()].map(e => e.n));
    cells.forEach(e => { if (e.cx - hw / 2 < px - 0.01 || e.cx + hw / 2 > px + pw + 0.01 || e.cy - hh / 2 < py - 0.01 || e.cy + hh / 2 > py + ph + 0.01) return;
      s.addShape(pptx.shapes.HEXAGON, { x: e.cx - hw / 2, y: e.cy - hh / 2, w: hw, h: hh, fill: { color: shade(0.15 + 0.85 * (e.n / mx)) }, line: { color: C.WHITE, width: 0.5 } }); });
    s.addShape(pptx.shapes.RECTANGLE, { x: px, y: py, w: pw, h: ph, fill: { type: "none" }, line: { color: C.LIGHT, width: 0.75 } });
    T(s, (o.xLabel || "x") + "  →", px, py + ph + 0.06, pw, 0.22, { align: "center", color: C.MID, bold: true });
    T(s, (o.yLabel || "y") + "  →", a.x - ph / 2 + 0.12, py + ph / 2 - 0.11, ph, 0.22, { align: "center", color: C.MID, bold: true, rotate: 270 });
    T(s, "Darker = more observations", px + pw - 2, py + ph + 0.06, 2, 0.22, { fontSize: 7.5, color: C.MID, align: "right" });
  }

  // #29 Contour (filled density bands). pts: [{x, y}]; o: as hexbin + {levels: 5, grid: [nx, ny]}
  function contour(s, pts, o = {}) {
    const a = AREA(o.area), px = a.x + 0.5, py = a.y, pw = a.w - 0.7, ph = a.h - 0.35, [nx, ny] = o.grid || [46, 24], L = o.levels || 5;
    const sx = (o.xMax - o.xMin) / 9, sy = (o.yMax - o.yMin) / 9, cw = pw / nx, ch = ph / ny, dens = [];
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const gx = o.xMin + ((i + 0.5) / nx) * (o.xMax - o.xMin), gy = o.yMax - ((j + 0.5) / ny) * (o.yMax - o.yMin);
      dens.push(pts.reduce((t, p) => t + Math.exp(-0.5 * (((p.x - gx) / sx) ** 2 + ((p.y - gy) / sy) ** 2)), 0));
    }
    const mx = Math.max(...dens);
    dens.forEach((d, k) => { const lev = Math.floor((d / mx) * L); if (!lev) return;
      box(s, px + (k % nx) * cw, py + Math.floor(k / nx) * ch, cw + 0.005, ch + 0.005, shade(lev / L)); });
    s.addShape(pptx.shapes.RECTANGLE, { x: px, y: py, w: pw, h: ph, fill: { type: "none" }, line: { color: C.LIGHT, width: 0.75 } });
    T(s, (o.xLabel || "x") + "  →", px, py + ph + 0.06, pw, 0.22, { align: "center", color: C.MID, bold: true });
    T(s, (o.yLabel || "y") + "  →", a.x - ph / 2 + 0.12, py + ph / 2 - 0.11, ph, 0.22, { align: "center", color: C.MID, bold: true, rotate: 270 });
    T(s, `Bands = ${L} density levels`, px + pw - 2, py + ph + 0.06, 2, 0.22, { fontSize: 7.5, color: C.MID, align: "right" });
  }

  // #32 Diverging bars / #33 population pyramid. rows: [{label, left, right, hi}]
  // o: {leftName, rightName, max, fmt, center: true (labels in the middle = pyramid)}
  function divergingBars(s, rows, o = {}) {
    const a = AREA(o.area), fmt = o.fmt || (v => v), mid = o.center ? 0.9 : 0, labelW = o.center ? 0 : 1.6;
    const max = o.max || Math.max(...rows.flatMap(r => [r.left, r.right])), top = a.y + 0.28, rowH = Math.min(0.42, (a.h - 0.3) / rows.length);
    const cx = a.x + labelW + (a.w - labelW) / 2, half = (a.w - labelW - mid) / 2 - 0.5;
    T(s, o.leftName || "Left", cx - mid / 2 - half, a.y, half, 0.22, { fontSize: 8.5, bold: true, color: C.T1 });
    T(s, o.rightName || "Right", cx + mid / 2, a.y, half, 0.22, { fontSize: 8.5, bold: true, color: C.P, align: "right" });
    rows.forEach((r, i) => {
      const ry = top + i * rowH, bh = rowH * 0.7, lw = (r.left / max) * half, rw = (r.right / max) * half, dim = anyHi(rows) && !r.hi;
      if (o.center) T(s, r.label, cx - mid / 2, ry, mid, rowH, { fontSize: 8, align: "center", bold: !!r.hi });
      else T(s, r.label, a.x, ry, labelW - 0.1, rowH, { align: "right", bold: !!r.hi });
      box(s, cx - mid / 2 - lw, ry + (rowH - bh) / 2, lw, bh, dim ? C.LIGHT : C.T2);
      box(s, cx + mid / 2, ry + (rowH - bh) / 2, rw, bh, dim ? C.G : C.P);
      T(s, fmt(r.left), cx - mid / 2 - lw - 0.62, ry, 0.58, rowH, { fontSize: 8, align: "right", color: C.MID });
      T(s, fmt(r.right), cx + mid / 2 + rw + 0.04, ry, 0.58, rowH, { fontSize: 8, color: dim ? C.MID : C.P, bold: !dim });
    });
    if (!o.center) seg(s, cx, top - 0.03, cx, top + rows.length * rowH, { color: C.MID, width: 0.75 });
  }

  // #38 Semicircle donut. pct 0–100; o: {cx, cy, r, label}
  function semiDonut(s, pct, o = {}) {
    const a = AREA(o.area), r = o.r || 1.5, cx = o.cx || a.x + a.w / 2, cy = o.cy || a.y + a.h - 0.6;
    ring(s, cx, cy, r, r * 0.62, 180, 360, C.T4);
    ring(s, cx, cy, r, r * 0.62, 180, 180 + 1.8 * Math.max(pct, 0.5), o.color || C.P);
    T(s, Math.round(pct) + "%", cx - 1, cy - 0.55, 2, 0.5, { fontSize: 26, bold: true, color: C.P, align: "center" });
    if (o.label) T(s, o.label, cx - 1.8, cy + 0.08, 3.6, 0.4, { align: "center", valign: "top" });
  }

  // #46 Gauge — one KPI against bands and target. o: {min, max, target, bands: [{to, color}], label, fmt}
  function gauge(s, value, o = {}) {
    const a = AREA(o.area), min = o.min || 0, max = o.max || 100, fmt = o.fmt || (v => v), r = o.r || 1.5;
    const cx = o.cx || a.x + a.w / 2, cy = o.cy || a.y + a.h - 0.9, ang = v => 180 + (180 * (v - min)) / (max - min);
    let from = min;
    (o.bands || [{ to: max * 0.6, color: C.PALE }, { to: max * 0.85, color: C.LIGHT }, { to: max, color: C.G }]).forEach(b => { ring(s, cx, cy, r, r * 0.75, ang(from), ang(b.to), b.color); from = b.to; });
    ring(s, cx, cy, r * 0.73, r * 0.6, 180, ang(value), C.P);
    const [nx, ny] = polar(cx, cy, r * 0.9, ang(value)); seg(s, cx, cy, nx, ny, { color: C.INK, width: 2 }); dot(s, cx, cy, 0.14, C.INK);
    if (o.target != null) { const [t1x, t1y] = polar(cx, cy, r * 1.02, ang(o.target)), [t2x, t2y] = polar(cx, cy, r * 0.7, ang(o.target)); seg(s, t1x, t1y, t2x, t2y, { color: C.RISK, width: 2 });
      const [lx, ly] = polar(cx, cy, r + 0.2, ang(o.target)); T(s, "Target " + fmt(o.target), lx - 0.6, ly - 0.1, 1.2, 0.2, { fontSize: 8, bold: true, color: C.RISK, align: "center" }); }
    T(s, fmt(value), cx - 1, cy + 0.1, 2, 0.4, { fontSize: 22, bold: true, color: C.P, align: "center" });
    if (o.label) T(s, o.label, cx - 1.5, cy + 0.5, 3, 0.25, { align: "center", color: C.MID });
    T(s, fmt(min), cx - r - 0.3, cy + 0.03, 0.6, 0.18, { fontSize: 7.5, color: C.MID, align: "center" });
    T(s, fmt(max), cx + r - 0.3, cy + 0.03, 0.6, 0.18, { fontSize: 7.5, color: C.MID, align: "center" });
  }

  // Squarified treemap layout (values sorted desc).
  function squarify(vals, rect) {
    const out = []; let { x, y, w, h } = rect, row = [], i = 0;
    const worst = (r, side) => { const sm = r.reduce((p, q) => p + q, 0), mx = Math.max(...r), mn = Math.min(...r); return Math.max((side * side * mx) / (sm * sm), (sm * sm) / (side * side * mn)); };
    const lay = r => { const sm = r.reduce((p, q) => p + q, 0);
      if (w >= h) { const rw = sm / h; let yy = y; r.forEach(v => { out.push({ x, y: yy, w: rw, h: v / rw }); yy += v / rw; }); x += rw; w -= rw; }
      else { const rh = sm / w; let xx = x; r.forEach(v => { out.push({ x: xx, y, w: v / rh, h: rh }); xx += v / rh; }); y += rh; h -= rh; } };
    while (i < vals.length) { const side = Math.min(w, h); if (!row.length || worst(row.concat(vals[i]), side) <= worst(row, side)) row.push(vals[i++]); else { lay(row); row = []; } }
    if (row.length) lay(row);
    return out;
  }
  // #40 Treemap (rounded: true = soft-corner variant; true #42 is convexTreemap). items: [{label, value, hi}]; o: {fmt, rounded}
  function treemap(s, items, o = {}) {
    const a = AREA(o.area), fmt = o.fmt || (v => v), it = [...items].sort((p, q) => q.value - p.value), tot = it.reduce((t, v) => t + v.value, 0);
    const rects = squarify(it.map(v => (v.value / tot) * a.w * a.h), { x: a.x, y: a.y, w: a.w, h: a.h });
    it.forEach((v, i) => {
      const r = rects[i], fill = anyHi(items) ? (v.hi ? C.P : i % 2 ? C.LIGHT : C.PALE) : shade(1 - i / it.length), dark = fill === C.P || (!anyHi(items) && i < it.length / 2);
      s.addShape(o.rounded ? pptx.shapes.ROUNDED_RECTANGLE : pptx.shapes.RECTANGLE, Object.assign({ x: r.x, y: r.y, w: r.w, h: r.h, fill: { color: fill }, line: { color: C.WHITE, width: 2 } }, o.rounded ? { rectRadius: Math.min(r.w, r.h, 0.9) * 0.18 } : {}));
      const pad = o.rounded ? 0.14 : 0.08;
      if (r.w > 0.5 && r.h > 0.3) T(s, [{ text: v.label, options: { bold: true, breakLine: true } }, { text: `${fmt(v.value)} · ${Math.round((v.value / tot) * 100)}%` }], r.x + pad, r.y + pad - 0.03, r.w - 0.16, Math.min(r.h - 0.1, 0.5), { fontSize: r.w > 1.2 ? 9 : 7.5, valign: "top", color: dark ? C.WHITE : C.INK });
    });
  }

  // #41 Circular treemap (one-level circle packing). items: [{label, value, hi}]
  function circlePack(s, items, o = {}) {
    const a = AREA(o.area), fmt = o.fmt || (v => v), it = [...items].sort((p, q) => q.value - p.value), pad = 0.04, placed = [];
    it.forEach(v => {
      const r = Math.sqrt(v.value);
      if (!placed.length) { placed.push({ v, r, x: 0, y: 0 }); return; }
      for (let t = 0; ; t += 0.04) { const x = 0.35 * t * Math.cos(t * 2), y = 0.35 * t * Math.sin(t * 2) * 0.62;
        if (placed.every(p => Math.hypot(p.x - x, p.y - y) >= p.r + r + pad * Math.sqrt(it[0].value))) { placed.push({ v, r, x, y }); break; } }
    });
    const minX = Math.min(...placed.map(p => p.x - p.r)), maxX = Math.max(...placed.map(p => p.x + p.r)), minY = Math.min(...placed.map(p => p.y - p.r)), maxY = Math.max(...placed.map(p => p.y + p.r));
    const k = Math.min(a.w / (maxX - minX), a.h / (maxY - minY)), ox = a.x + (a.w - (maxX - minX) * k) / 2 - minX * k, oy = a.y + (a.h - (maxY - minY) * k) / 2 - minY * k;
    placed.forEach((p, i) => {
      const R = p.r * k, cx = ox + p.x * k, cy = oy + p.y * k, fill = anyHi(items) ? (p.v.hi ? C.P : C.LIGHT) : shade(1 - i / it.length);
      dot(s, cx, cy, 2 * R, fill);
      if (R > 0.28) T(s, [{ text: p.v.label, options: { bold: true, breakLine: true } }, { text: fmt(p.v.value) }], cx - R, cy - 0.2, 2 * R, 0.4, { fontSize: R > 0.6 ? 9 : 7.5, align: "center", color: fill === C.P || (!anyHi(items) && i < it.length / 2) ? C.WHITE : C.INK });
    });
  }

  // #43 Dendrogram / F14 issue tree (left to right). root: {label, children: [...], hi}
  function tree(s, root, o = {}) {
    const a = AREA(o.area), leaves = n => (n.children && n.children.length ? n.children.reduce((t, c) => t + leaves(c), 0) : 1);
    const depth = n => 1 + (n.children && n.children.length ? Math.max(...n.children.map(depth)) : 0), D = depth(root), L = leaves(root);
    const colW = a.w / D, bw = colW - 0.35, lh = a.h / L, bh = Math.min(0.5, lh * 0.82);
    const draw = (n, d, y0) => {
      const span = leaves(n) * lh, cy = y0 + span / 2, x = a.x + d * colW;
      s.addShape(pptx.shapes.RECTANGLE, { x, y: cy - bh / 2, w: bw, h: bh, fill: { color: n.hi ? C.P : d === 0 ? C.T1 : C.PALE }, line: NOLINE });
      T(s, n.label, x + 0.06, cy - bh / 2, bw - 0.12, bh, { fontSize: d === 0 ? 9 : 8, bold: d === 0 || !!n.hi, color: n.hi || d === 0 ? C.WHITE : C.INK });
      if (!n.children || !n.children.length) return cy;
      let yy = y0; const ys = n.children.map(c => { const cyc = draw(c, d + 1, yy); yy += leaves(c) * lh; return cyc; });
      const xm = x + bw + 0.17;
      seg(s, x + bw, cy, xm, cy, { color: C.MID, width: 0.75 }); seg(s, xm, ys[0], xm, ys[ys.length - 1], { color: C.MID, width: 0.75 });
      ys.forEach(yc => seg(s, xm, yc, x + colW, yc, { color: C.MID, width: 0.75 }));
      return cy;
    };
    draw(root, 0, a.y);
  }

  // #44 Venn (2–3 sets). sets: [{label, hi}]; o: {overlaps: {"AB": "text", "ABC": ...}, r}
  function venn(s, sets, o = {}) {
    const a = AREA(o.area), r = o.r || Math.min(a.h / 2.6, 1.25), cx = a.x + a.w / 2, cy = a.y + a.h / 2 + (sets.length === 3 ? 0.15 : 0), d = r * 0.65;
    const cs = sets.length === 2 ? [[cx - d / 1.3, cy], [cx + d / 1.3, cy]] : [[cx - d, cy - d * 0.55], [cx + d, cy - d * 0.55], [cx, cy + d * 0.95]];
    sets.forEach((st, i) => {
      s.addShape(pptx.shapes.OVAL, { x: cs[i][0] - r, y: cs[i][1] - r, w: 2 * r, h: 2 * r, fill: { color: st.hi ? C.P : [C.T1, C.T2, C.MID][i], transparency: 65 }, line: { color: C.WHITE, width: 1 } });
      const [lx, ly] = sets.length === 2 ? [cs[i][0] + (i ? 0.55 : -0.55) * r, cs[i][1]] : [cs[i][0] + (i === 2 ? 0 : i ? 0.5 : -0.5) * r, cs[i][1] + (i === 2 ? 0.55 : -0.45) * r];
      T(s, st.label, lx - 0.8, ly - 0.15, 1.6, 0.3, { fontSize: 9, bold: true, align: "center", color: C.INK });
    });
    const ov = o.overlaps || {}, mid = sets.length === 2 ? { AB: [cx, cy] } : { AB: [cx, cy - d * 0.9], AC: [cx - d * 0.75, cy + d * 0.35], BC: [cx + d * 0.75, cy + d * 0.35], ABC: [cx, cy - d * 0.05] };
    Object.entries(ov).forEach(([k, t]) => mid[k] && T(s, t, mid[k][0] - 0.55, mid[k][1] - 0.15, 1.1, 0.3, { fontSize: 8, bold: true, align: "center", color: C.P }));
  }

  // #45 Euler — proportional circles at given positions (0–1 within the area). circles: [{label, value, x, y, hi}]
  function euler(s, circles, o = {}) {
    const a = AREA(o.area), max = Math.max(...circles.map(c => c.value)), R = o.r || Math.min(a.h / 2.2, 1.4), fmt = o.fmt || (v => v);
    [...circles].sort((p, q) => q.value - p.value).forEach((c, i) => {
      const r = R * Math.sqrt(c.value / max), cx = a.x + c.x * a.w, cy = a.y + c.y * a.h;
      s.addShape(pptx.shapes.OVAL, { x: cx - r, y: cy - r, w: 2 * r, h: 2 * r, fill: { color: c.hi ? C.P : [C.T2, C.T3, C.G][i % 3], transparency: c.hi ? 35 : 55 }, line: { color: c.hi ? C.P : C.MID, width: 0.75 } });
      T(s, `${c.label} (${fmt(c.value)})`, cx - 1, cy - r + 0.05, 2, 0.22, { fontSize: 8.5, bold: true, align: "center", color: c.hi ? C.P : C.INK });
    });
  }

  // #47 Sunburst (2 levels). root: [{label, children: [{label, value}]}]; o: {cx, cy, r}
  function sunburst(s, root, o = {}) {
    const a = AREA(o.area), R = o.r || Math.min(a.h / 2, 1.65), cx = o.cx || a.x + a.w / 2 - 1, cy = o.cy || a.y + a.h / 2;
    const tot = root.reduce((t, g) => t + g.children.reduce((p, c) => p + c.value, 0), 0), r0 = R * 0.3, r1 = R * 0.66;
    let ang = 270;
    root.forEach((g, i) => {
      const gv = g.children.reduce((p, c) => p + c.value, 0), sw = (360 * gv) / tot, base = [C.P, C.T1, C.MID, C.T2][i % 4];
      ring(s, cx, cy, r1, r0, ang, ang + sw, base, { color: C.WHITE, width: 1.5 });
      let a2 = ang;
      g.children.forEach((c, j) => { const sw2 = (360 * c.value) / tot; ring(s, cx, cy, R, r1 + 0.03, a2, a2 + sw2, tint(base, 0.3 + 0.18 * (j % 3)), { color: C.WHITE, width: 1.5 });
        if (sw2 > 22) { const [lx, ly] = polar(cx, cy, (R + r1) / 2, a2 + sw2 / 2); T(s, c.label, lx - 0.4, ly - 0.1, 0.8, 0.2, { fontSize: 7, align: "center" }); }
        a2 += sw2; });
      if (sw > 30) { const [lx, ly] = polar(cx, cy, (r1 + r0) / 2, ang + sw / 2); T(s, g.label, lx - 0.45, ly - 0.1, 0.9, 0.2, { fontSize: 7.5, bold: true, align: "center", color: C.WHITE }); }
      T(s, `${g.label}  ${Math.round((gv / tot) * 100)}%`, cx + R + 0.4, a.y + 0.3 + i * 0.3, 2.5, 0.24, { fontSize: 9, bold: true, color: base === C.MID ? C.INK : base });
      ang += sw;
    });
  }

  // #48 Pyramid — tiered hierarchy. levels top → bottom: [{label, note, hi}]
  function pyramid(s, levels, o = {}) {
    const a = AREA(o.area), W = o.w || 3.6, h = a.h / levels.length, cx = a.x + W / 2 + 0.2, n = levels.length;
    levels.forEach((l, i) => {
      const yt = a.y + i * h, yb = yt + h - 0.04, wt = (W * i) / n, wb = (W * (i + 1)) / n - 0.01, col = hiCol(l, levels, shade(0.35 + 0.65 * (1 - i / n)));
      path(s, [{ x: cx - wt / 2, y: yt }, { x: cx + wt / 2, y: yt }, { x: cx + wb / 2, y: yb }, { x: cx - wb / 2, y: yb }], { fill: col });
      T(s, l.label, cx - wb / 2, yt + h * 0.3, wb, h * 0.65, { fontSize: 8.5, bold: true, align: "center", color: col === C.P || col === C.T1 || i < n / 2 && !anyHi(levels) ? C.WHITE : C.INK });
      if (l.note) { seg(s, cx + (wt + wb) / 4 + 0.08, yt + h / 2, a.x + W + 0.7, yt + h / 2, { color: C.LIGHT, width: 0.75 }); T(s, l.note, a.x + W + 0.8, yt, a.w - W - 0.9, h, { fontSize: 8.5 }); }
    });
  }

  // #52 Stream graph. series: [{label, values, hi}], cats: [..]
  function streamGraph(s, series, cats, o = {}) {
    const a = AREA(o.area), n = cats.length, x0 = a.x + 0.1, w = a.w - 1.8, top = a.y, h = a.h - 0.3, X = i => x0 + (i / (n - 1)) * w;
    const tots = cats.map((_, i) => series.reduce((t, sr) => t + sr.values[i], 0)), k = (h * 0.95) / Math.max(...tots), mid = top + h / 2;
    let base = cats.map((_, i) => mid - (tots[i] * k) / 2);
    series.forEach((sr, si) => {
      const lo = base, hi = base.map((b, i) => b + sr.values[i] * k), pts = [];
      for (let i = 0; i < n; i++) pts.push(i ? { x: X(i), y: lo[i], c: [(X(i - 1) + X(i)) / 2, lo[i - 1], (X(i - 1) + X(i)) / 2, lo[i]] } : { x: X(0), y: lo[0] });
      pts.push({ x: X(n - 1), y: hi[n - 1] });
      for (let i = n - 2; i >= 0; i--) pts.push({ x: X(i), y: hi[i], c: [(X(i + 1) + X(i)) / 2, hi[i + 1], (X(i + 1) + X(i)) / 2, hi[i]] });
      const col = anyHi(series) ? (sr.hi ? C.P : [C.LIGHT, C.G][si % 2]) : seq[si % seq.length];
      path(s, pts, { fill: col, line: { color: C.WHITE, width: 0.75 } });
      T(s, sr.label, X(n - 1) + 0.08, (lo[n - 1] + hi[n - 1]) / 2 - 0.1, 1.6, 0.2, { fontSize: 8.5, bold: !!sr.hi, color: sr.hi ? C.P : C.INK });
      base = hi;
    });
    cats.forEach((c, i) => (i % Math.ceil(n / 8) === 0 || i === n - 1) && T(s, c, X(i) - 0.3, top + h + 0.05, 0.6, 0.2, { fontSize: 7.5, color: C.MID, align: "center" }));
  }

  // #53 Bump chart — rank over periods. series: [{label, ranks: [1..n], hi}], periods: [..]
  function bump(s, series, periods, o = {}) {
    const a = AREA(o.area), n = periods.length, N = series.length, x0 = a.x + 1.7, w = a.w - 3.4, top = a.y + 0.35, h = a.h - 0.6;
    const X = i => x0 + (i / (n - 1)) * w, Y = r => top + ((r - 1) / Math.max(N - 1, 1)) * h;
    periods.forEach((p, i) => T(s, p, X(i) - 0.4, a.y, 0.8, 0.22, { fontSize: 8.5, bold: true, color: C.MID, align: "center" }));
    [...series].sort((p, q) => !!p.hi - !!q.hi).forEach(sr => {
      const col = hiCol(sr, series, C.T2);
      for (let i = 1; i < n; i++) seg(s, X(i - 1), Y(sr.ranks[i - 1]), X(i), Y(sr.ranks[i]), { color: col, width: sr.hi ? 3 : 1.75 });
      sr.ranks.forEach((r, i) => { dot(s, X(i), Y(r), 0.22, col); T(s, r, X(i) - 0.11, Y(r) - 0.11, 0.22, 0.22, { fontSize: 7.5, bold: true, align: "center", color: C.WHITE }); });
      T(s, sr.label, a.x, Y(sr.ranks[0]) - 0.11, 1.55, 0.22, { fontSize: 8.5, align: "right", bold: !!sr.hi, color: sr.hi ? C.P : C.INK });
      T(s, sr.label, X(n - 1) + 0.18, Y(sr.ranks[n - 1]) - 0.11, 1.55, 0.22, { fontSize: 8.5, bold: !!sr.hi, color: sr.hi ? C.P : C.INK });
    });
  }

  // #54 Bump area — ranked stacks per period, bands follow each series as it re-ranks. series: [{label, values, hi}]
  function bumpArea(s, series, periods, o = {}) {
    const a = AREA(o.area), n = periods.length, colW = 0.28, x0 = a.x + 0.2, w = a.w - 1.9 - colW, top = a.y + 0.3, h = a.h - 0.35, gap = 0.04;
    const X = i => x0 + (i / (n - 1)) * w, k = (h - gap * (series.length - 1)) / Math.max(...periods.map((_, i) => series.reduce((t, sr) => t + sr.values[i], 0)));
    const pos = periods.map((_, i) => { const ord = series.map((sr, j) => j).sort((p, q) => series[q].values[i] - series[p].values[i]); let y = top; const m = {}; ord.forEach(j => { m[j] = [y, y + series[j].values[i] * k]; y += series[j].values[i] * k + gap; }); return m; });
    series.forEach((sr, j) => {
      const col = anyHi(series) ? (sr.hi ? C.P : C.LIGHT) : seq[j % seq.length];
      for (let i = 0; i < n; i++) {
        box(s, X(i), pos[i][j][0], colW, pos[i][j][1] - pos[i][j][0], col);
        if (i < n - 1) { const xa = X(i) + colW, xb = X(i + 1), xm = (xa + xb) / 2, [a0, a1] = pos[i][j], [b0, b1] = pos[i + 1][j];
          path(s, [{ x: xa, y: a0 }, { x: xb, y: b0, c: [xm, a0, xm, b0] }, { x: xb, y: b1 }, { x: xa, y: a1, c: [xm, b1, xm, a1] }], { fill: { color: col, transparency: 45 } }); }
      }
      T(s, sr.label, X(n - 1) + colW + 0.08, (pos[n - 1][j][0] + pos[n - 1][j][1]) / 2 - 0.1, 1.5, 0.2, { fontSize: 8.5, bold: !!sr.hi, color: sr.hi ? C.P : C.INK });
    });
    periods.forEach((p, i) => T(s, p, X(i) - 0.3 + colW / 2, a.y, 0.6, 0.22, { fontSize: 8.5, bold: true, color: C.MID, align: "center" }));
  }

  // #57 Step line. series: [{label, values, hi}], cats; o: {min, max, fmt}
  function stepLine(s, series, cats, o = {}) {
    const a = AREA(o.area), fmt = o.fmt || (v => v), n = cats.length, x0 = a.x + 0.6, w = a.w - 2.4, top = a.y + 0.1, h = a.h - 0.4;
    const vals = series.flatMap(sr => sr.values), min = o.min != null ? o.min : 0, max = o.max != null ? o.max : Math.max(...vals) * 1.1;
    const X = i => x0 + (i / n) * w, Y = v => top + h - ((v - min) / (max - min)) * h;
    [min, (min + max) / 2, max].forEach(t => { seg(s, x0, Y(t), x0 + w, Y(t), { color: C.PALE, width: 0.75 }); T(s, fmt(t), a.x, Y(t) - 0.09, 0.52, 0.18, { fontSize: 7.5, color: C.MID, align: "right" }); });
    const ends = series.map((sr, i) => ({ i, y: Y(sr.values[n - 1]) })).sort((p, q) => p.y - q.y);
    for (let k = 1; k < ends.length; k++) if (ends[k].y - ends[k - 1].y < 0.2) ends[k].y = ends[k - 1].y + 0.2;
    const ly = []; ends.forEach(e => (ly[e.i] = e.y));
    series.forEach((sr, si) => {
      const col = hiCol(sr, series, C.P), lw = sr.hi ? 2.5 : 1.5;
      sr.values.forEach((v, i) => { seg(s, X(i), Y(v), X(i + 1), Y(v), { color: col, width: lw }); if (i) seg(s, X(i), Y(sr.values[i - 1]), X(i), Y(v), { color: col, width: lw }); });
      T(s, `${sr.label}  ${fmt(sr.values[n - 1])}`, X(n) + 0.08, ly[si] - 0.1, 1.7, 0.2, { fontSize: 8.5, bold: !!sr.hi, color: sr.hi ? C.P : C.MID });
    });
    cats.forEach((c, i) => T(s, c, X(i), top + h + 0.05, w / n, 0.2, { fontSize: 7.5, color: C.MID, align: "center" }));
  }

  // #58 Candlestick / #61 OHLC. rows: [{label, open, high, low, close}]; o: {mode: "candle"|"ohlc", min, max, fmt}
  function candles(s, rows, o = {}) {
    const a = AREA(o.area), fmt = o.fmt || (v => Math.round(v * 10) / 10), n = rows.length, x0 = a.x + 0.6, w = a.w - 0.8, top = a.y + 0.1, h = a.h - 0.4, slot = w / n;
    const min = o.min != null ? o.min : Math.min(...rows.map(r => r.low)), max = o.max != null ? o.max : Math.max(...rows.map(r => r.high));
    const Y = v => top + h - ((v - min) / (max - min)) * h;
    [min, (min + max) / 2, max].forEach(t => { seg(s, x0, Y(t), x0 + w, Y(t), { color: C.PALE, width: 0.75 }); T(s, fmt(t), a.x, Y(t) - 0.09, 0.52, 0.18, { fontSize: 7.5, color: C.MID, align: "right" }); });
    rows.forEach((r, i) => {
      const cx = x0 + i * slot + slot / 2, up = r.close >= r.open, col = up ? C.P : C.RISK, bw = slot * 0.55;
      seg(s, cx, Y(r.high), cx, Y(r.low), { color: col, width: 1 });
      if (o.mode === "ohlc") { seg(s, cx - bw / 2, Y(r.open), cx, Y(r.open), { color: col, width: 1.5 }); seg(s, cx, Y(r.close), cx + bw / 2, Y(r.close), { color: col, width: 1.5 }); }
      else s.addShape(pptx.shapes.RECTANGLE, { x: cx - bw / 2, y: Y(Math.max(r.open, r.close)), w: bw, h: Math.max(Math.abs(Y(r.open) - Y(r.close)), 0.015), fill: { color: up ? C.WHITE : C.RISK }, line: { color: col, width: 1 } });
      if (i % Math.ceil(n / 10) === 0) T(s, r.label, cx - 0.4, top + h + 0.05, 0.8, 0.2, { fontSize: 7.5, color: C.MID, align: "center" });
    });
    legend(s, [{ label: "Close ≥ open", color: C.P }, { label: "Close < open", color: C.RISK }], x0 + w - 2.6, a.y - 0.2);
  }

  // #60 Barcode — events in time. rows: [{label, events: [..], hi}]; o: {min, max, ticks, fmt}
  function barcode(s, rows, o = {}) {
    const a = AREA(o.area), fmt = o.fmt || (v => v), labelW = o.labelW || 1.6, x0 = a.x + labelW + 0.15, w = a.w - labelW - 0.4;
    const ev = rows.flatMap(r => r.events), min = o.min != null ? o.min : Math.min(...ev), max = o.max != null ? o.max : Math.max(...ev), X = scaleOf(min, max, x0, w);
    const rowH = Math.min(0.5, (a.h - 0.3) / rows.length);
    rows.forEach((r, i) => {
      const ry = a.y + i * rowH, col = hiCol(r, rows, C.P);
      T(s, r.label, a.x, ry, labelW, rowH, { align: "right", bold: !!r.hi });
      box(s, x0, ry + rowH * 0.15, w, rowH * 0.7, C.PALE);
      r.events.forEach(e => box(s, X(e) - 0.008, ry + rowH * 0.15, 0.016, rowH * 0.7, col));
    });
    xAxis(s, X, o.ticks || [min, (min + max) / 2, max], a.y + rows.length * rowH + 0.02, x0, x0 + w, fmt);
  }

  // #62 Density plot (KDE). values: [..]; o: {min, max, fmt, label, markers: true (P10/P50/P90)}
  function density(s, values, o = {}) {
    const a = AREA(o.area), fmt = o.fmt || (v => v), min = o.min != null ? o.min : Math.min(...values), max = o.max != null ? o.max : Math.max(...values);
    const x0 = a.x + 0.3, w = a.w - 0.6, top = a.y + 0.3, h = a.h - 0.65, N = 80, xs = Array.from({ length: N }, (_, i) => min + (i / (N - 1)) * (max - min));
    const d = kde(values, xs, o.bw), dm = Math.max(...d), X = scaleOf(min, max, x0, w), Y = v => top + h - (v / dm) * h;
    path(s, [{ x: X(min), y: top + h }, ...xs.map((x, i) => ({ x: X(x), y: Y(d[i]) })), { x: X(max), y: top + h }], { fill: C.T3, line: { color: C.P, width: 1.25 } });
    if (o.markers !== false) [[0.1, "P10"], [0.5, "P50"], [0.9, "P90"]].forEach(([q, l]) => { const v = quant(values, q); seg(s, X(v), top - 0.05, X(v), top + h, { color: q === 0.5 ? C.P : C.MID, width: q === 0.5 ? 1.5 : 0.75, dashType: q === 0.5 ? "solid" : "dash" });
      T(s, `${l} ${fmt(Math.round(v * 10) / 10)}`, X(v) - 0.5, top - 0.26, 1, 0.2, { fontSize: 8, bold: q === 0.5, align: "center", color: q === 0.5 ? C.P : C.MID }); });
    xAxis(s, X, o.ticks || [min, (min + max) / 2, max], top + h + 0.02, x0, x0 + w, fmt);
  }

  // #63 Ridgeline. groups: [{label, values, hi}]; o: {min, max, fmt, overlap}
  function ridgeline(s, groups, o = {}) {
    const a = AREA(o.area), fmt = o.fmt || (v => v), labelW = 1.4, all = groups.flatMap(g => g.values);
    const min = o.min != null ? o.min : Math.min(...all), max = o.max != null ? o.max : Math.max(...all), x0 = a.x + labelW + 0.1, w = a.w - labelW - 0.3;
    const rowH = (a.h - 0.5) / groups.length, peak = rowH * (o.overlap || 1.7), N = 70, xs = Array.from({ length: N }, (_, i) => min + (i / (N - 1)) * (max - min)), X = scaleOf(min, max, x0, w);
    const ds = groups.map(g => kde(g.values, xs)), dm = Math.max(...ds.flat());
    groups.forEach((g, i) => {
      const base = a.y + 0.35 + (i + 1) * rowH, col = hiCol(g, groups, C.T2);
      path(s, [{ x: X(min), y: base }, ...xs.map((x, k) => ({ x: X(x), y: base - (ds[i][k] / dm) * peak })), { x: X(max), y: base }], { fill: col, line: { color: C.WHITE, width: 1.25 } });
      T(s, g.label, a.x, base - rowH * 0.7, labelW, rowH * 0.7, { align: "right", bold: !!g.hi });
    });
    xAxis(s, X, o.ticks || [min, (min + max) / 2, max], a.y + 0.35 + groups.length * rowH + 0.02, x0, x0 + w, fmt);
  }

  // #64 Horizon chart — long series folded into bands. series: [{label, values}]; o: {bands: 3, max}
  function horizon(s, series, o = {}) {
    const a = AREA(o.area), B = o.bands || 3, labelW = 1.4, x0 = a.x + labelW + 0.1, w = a.w - labelW - 0.2, rowH = Math.min(0.5, (a.h - 0.35) / series.length);
    const max = o.max || Math.max(...series.flatMap(sr => sr.values)), bh = max / B;
    series.forEach((sr, i) => {
      const n = sr.values.length, X = k => x0 + (k / (n - 1)) * w, base = a.y + (i + 1) * rowH - 0.04, H = rowH - 0.08;
      box(s, x0, base - H, w, H, C.PALE);
      for (let b = 0; b < B; b++) {
        const pts = [{ x: X(0), y: base }, ...sr.values.map((v, k) => ({ x: X(k), y: base - (Math.max(0, Math.min(v - b * bh, bh)) / bh) * H })), { x: X(n - 1), y: base }];
        path(s, pts, { fill: shade(0.3 + (0.7 * (b + 1)) / B) });
      }
      T(s, sr.label, a.x, base - H, labelW, H, { align: "right" });
    });
    T(s, `Each row folds the series into ${B} bands; darker = higher`, x0, a.y + series.length * rowH + 0.05, w, 0.2, { fontSize: 7.5, color: C.MID });
  }

  // #65 Histogram (native, editable). values: [..]; o: {bins, min, max, fmt, hiBin}
  function histogram(s, values, o = {}) {
    const a = AREA(o.area), fmt = o.fmt || (v => v), nb = o.bins || 10, min = o.min != null ? o.min : Math.min(...values), max = o.max != null ? o.max : Math.max(...values);
    const bw = (max - min) / nb, counts = Array(nb).fill(0); values.forEach(v => counts[Math.min(nb - 1, Math.floor((v - min) / bw))]++);
    const labels = counts.map((_, i) => `${fmt(Math.round((min + i * bw) * 10) / 10)}–${fmt(Math.round((min + (i + 1) * bw) * 10) / 10)}`);
    chart(s, "col", [{ name: "Count", labels, values: counts }], { x: a.x, y: a.y, w: a.w, h: a.h, barGapWidthPct: 4, catAxisLabelFontSize: 7.5, chartColors: [C.T2] });
  }

  // #72 Violin. groups: [{label, values, hi}]; o: {min, max, fmt}
  function violin(s, groups, o = {}) {
    const a = AREA(o.area), fmt = o.fmt || (v => v), all = groups.flatMap(g => g.values), min = o.min != null ? o.min : Math.min(...all), max = o.max != null ? o.max : Math.max(...all);
    const top = a.y + 0.1, h = a.h - 0.45, x0 = a.x + 0.6, slot = (a.w - 0.6) / groups.length, N = 60, ys = Array.from({ length: N }, (_, i) => min + (i / (N - 1)) * (max - min));
    const Y = v => top + h - ((v - min) / (max - min)) * h, ds = groups.map(g => kde(g.values, ys)), dm = Math.max(...ds.flat()), half = slot * 0.42;
    [min, (min + max) / 2, max].forEach(t => T(s, fmt(t), a.x, Y(t) - 0.09, 0.5, 0.18, { fontSize: 7.5, color: C.MID, align: "right" }));
    groups.forEach((g, i) => {
      const cx = x0 + i * slot + slot / 2, col = hiCol(g, groups, C.T2), right = ys.map((y, k) => ({ x: cx + (ds[i][k] / dm) * half, y: Y(y) })), left = ys.map((y, k) => ({ x: cx - (ds[i][k] / dm) * half, y: Y(y) })).reverse();
      path(s, [...right, ...left], { fill: col === C.P ? C.T2 : C.T4, line: { color: col === C.G ? C.G : C.P, width: 1 } });
      box(s, cx - 0.03, Y(quant(g.values, 0.75)), 0.06, Y(quant(g.values, 0.25)) - Y(quant(g.values, 0.75)), C.INK);
      dot(s, cx, Y(quant(g.values, 0.5)), 0.09, C.WHITE, C.INK);
      T(s, g.label, cx - slot / 2, top + h + 0.08, slot, 0.22, { fontSize: 8.5, align: "center", bold: !!g.hi });
    });
  }

  // Equirectangular projection for map helpers. bbox: [minLon, minLat, maxLon, maxLat]
  function projector(bbox, a) {
    const [x1, y1, x2, y2] = bbox, k = Math.min(a.w / (x2 - x1), a.h / (y2 - y1)), ox = a.x + (a.w - (x2 - x1) * k) / 2, oy = a.y + (a.h - (y2 - y1) * k) / 2;
    return (lon, lat) => [ox + (lon - x1) * k, oy + (y2 - lat) * k];
  }
  // #73 Geographic heatmap — weighted points by lat/lon (optional basemap image). pts: [{label, lon, lat, value, hi}]
  // o: {bbox, basemap: "path.png" (must cover bbox exactly), labelTop: 5, fmt}
  function geoDots(s, pts, o = {}) {
    const a = AREA(o.area), fmt = o.fmt || (v => v), P = projector(o.bbox, a), max = Math.max(...pts.map(p => p.value));
    if (o.basemap) { const [bx, by] = P(o.bbox[0], o.bbox[3]), [ex, ey] = P(o.bbox[2], o.bbox[1]); s.addImage({ path: o.basemap, x: bx, y: by, w: ex - bx, h: ey - by }); }
    if (o.outline) path(s, o.outline.map(([lon, lat]) => { const [x, y] = P(lon, lat); return { x, y }; }), { fill: C.PALE, line: { color: C.LIGHT, width: 0.75 } });
    [...pts].sort((p, q) => q.value - p.value).forEach(p => { const [x, y] = P(p.lon, p.lat), r = 0.08 + 0.32 * Math.sqrt(p.value / max);
      s.addShape(pptx.shapes.OVAL, { x: x - r, y: y - r, w: 2 * r, h: 2 * r, fill: { color: shade(0.3 + 0.7 * (p.value / max)), transparency: 25 }, line: NOLINE }); });
    // Labels in a column to the right of the map, spread apart, with leader lines (no overlaps on dense clusters).
    const top = [...pts].sort((p, q) => q.value - p.value).slice(0, o.labelTop || 5).map(p => { const [x, y] = P(p.lon, p.lat); return { p, x, y, ly: y }; }).sort((u, v) => u.y - v.y);
    for (let k = 1; k < top.length; k++) if (top[k].ly - top[k - 1].ly < 0.24) top[k].ly = top[k - 1].ly + 0.24;
    const [ex] = P(o.bbox[2], o.bbox[1]), lx = Math.min(ex + 0.3, a.x + a.w - 1.7);
    top.forEach(t => { seg(s, t.x, t.y, lx - 0.05, t.ly, { color: C.MID, width: 0.5 }); T(s, `${t.p.label}  ${fmt(t.p.value)}`, lx, t.ly - 0.1, 1.7, 0.2, { fontSize: 8, bold: !!t.p.hi || t === top[0] }); });
  }
  // ---- Voronoi (power-diagram) treemap engine for #42. Pure JS, no dependencies. ----
  const polyArea = p => { let a = 0; for (let i = 0, j = p.length - 1; i < p.length; j = i++) a += (p[j][0] + p[i][0]) * (p[j][1] - p[i][1]); return Math.abs(a) / 2; };
  const polyCentroid = p => { let a = 0, cx = 0, cy = 0;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const f = p[j][0] * p[i][1] - p[i][0] * p[j][1]; a += f; cx += (p[j][0] + p[i][0]) * f; cy += (p[j][1] + p[i][1]) * f; }
    return a ? [cx / (3 * a), cy / (3 * a)] : p[0]; };
  // Keep the side of polygon p where a·x <= b (Sutherland–Hodgman on one half-plane).
  const clipHalf = (p, ax, ay, b) => { const out = [], f = q => ax * q[0] + ay * q[1] - b;
    for (let i = 0; i < p.length; i++) { const P = p[i], Q = p[(i + 1) % p.length], fp = f(P), fq = f(Q);
      if (fp <= 0) out.push(P);
      if ((fp < 0 && fq > 0) || (fp > 0 && fq < 0)) { const t = fp / (fp - fq); out.push([P[0] + t * (Q[0] - P[0]), P[1] + t * (Q[1] - P[1])]); } }
    return out; };
  const powerCells = (S, W, clip) => S.map((pi, i) => { let c = clip;
    for (let j = 0; j < S.length && c.length > 2; j++) if (j !== i) { const pj = S[j];
      c = clipHalf(c, 2 * (pj[0] - pi[0]), 2 * (pj[1] - pi[1]), pj[0] ** 2 + pj[1] ** 2 - pi[0] ** 2 - pi[1] ** 2 - W[j] + W[i]); }
    return c.length > 2 ? c : []; });
  const inConvex = (p, q) => { let sg = 0; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length], cr = (b[0] - a[0]) * (q[1] - a[1]) - (b[1] - a[1]) * (q[0] - a[0]);
    if (cr) { if (sg && Math.sign(cr) !== sg) return false; sg = Math.sign(cr); } } return true; };
  // Split convex polygon `clip` into cells whose areas are proportional to `vals`. Returns [polygon] in input order.
  function voronoiMap(clip, vals, iters = 2000, seed0 = 7) {
    const n = vals.length, A = polyArea(clip), tot = vals.reduce((t, v) => t + v, 0), target = vals.map(v => (v / tot) * A);
    if (n === 1) return [clip];
    let sd = seed0; const rnd = () => { sd = (sd * 16807) % 2147483647; return (sd - 1) / 2147483646; };
    const xs = clip.map(p => p[0]), ys = clip.map(p => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    let S = vals.map(() => { for (;;) { const q = [x0 + rnd() * (x1 - x0), y0 + rnd() * (y1 - y0)]; if (inConvex(clip, q)) return q; } });
    let W = target.map(t => t / Math.PI * 0.2), cells = [], best = null, bestErr = Infinity;
    for (let it = 0; it < iters; it++) {
      cells = powerCells(S, W, clip);
      const areas = cells.map(c => (c.length ? polyArea(c) : 0)), err = areas.reduce((t, a, i) => t + Math.abs(a - target[i]), 0) / (2 * A);
      if (err < bestErr) { bestErr = err; best = cells; }
      if (err < 0.001) break;
      S = S.map((s, i) => (cells[i].length ? polyCentroid(cells[i]) : s));
      W = W.map((w, i) => { const r = Math.sqrt(Math.max(w, 1e-12)) * Math.sqrt(target[i] / Math.max(areas[i], target[i] * 0.05)); return r * r; });
      // Cap weights so no site swallows a neighbour (keeps every site inside its own cell).
      W = W.map((w, i) => { let m = Infinity; S.forEach((t, j) => { if (j !== i) m = Math.min(m, (S[i][0] - t[0]) ** 2 + (S[i][1] - t[1]) ** 2 + W[j]); }); return Math.min(w, m * 0.999); });
    }
    voronoiMap.lastError = bestErr;
    return best;
  }

  // #42 Convex (Voronoi) treemap — true power-diagram cells inside a circle (or rectangle).
  // items: [{label, value, hi}] or nested groups [{label, children: [{label, value, hi}]}]; o: {fmt, shape: "circle"|"rect", legend}
  function convexTreemap(s, items, o = {}) {
    const a = AREA(o.area), fmt = o.fmt || (v => v), nested = items.some(v => v.children), legendW = nested && o.legend !== false ? 2.1 : 0;
    const sum = v => (v.children ? v.children.reduce((t, c) => t + c.value, 0) : v.value), tot = items.reduce((t, v) => t + sum(v), 0);
    const D = Math.min(a.w - legendW, a.h), cx = a.x + (a.w - legendW) / 2, cy = a.y + a.h / 2;
    const clip = o.shape === "rect" ? [[a.x, a.y], [a.x + a.w - legendW, a.y], [a.x + a.w - legendW, a.y + a.h], [a.x, a.y + a.h]]
      : Array.from({ length: 72 }, (_, i) => [cx + (D / 2) * Math.cos((2 * Math.PI * i) / 72), cy + (D / 2) * Math.sin((2 * Math.PI * i) / 72)]);
    const groups = nested ? items : [{ label: "", children: items }], gCells = nested ? voronoiMap(clip, groups.map(sum)) : [clip];
    const gCol = [C.P, C.T1, C.T2, C.T3, C.MID, C.G], hiAny = groups.some(g => g.children.some(c => c.hi)), leaves = [];
    groups.forEach((g, gi) => {
      const ord = g.children.map((c, i) => i).sort((p, q) => g.children[q].value - g.children[p].value);
      const cells = voronoiMap(gCells[gi], g.children.map(c => c.value), 2000, 11 + gi);
      g.children.forEach((c, ci) => leaves.push({ c, cell: cells[ci],
        fill: hiAny ? (c.hi ? C.P : C.LIGHT) : nested ? gCol[gi % gCol.length] : shade(1 - ord.indexOf(ci) / g.children.length),
        dark: hiAny ? !!c.hi : nested ? [C.P, C.T1, C.MID].includes(gCol[gi % gCol.length]) : darkOn(1 - ord.indexOf(ci) / g.children.length) }));
    });
    const toPts = p => p.map(([x, y]) => ({ x, y }));
    leaves.forEach(l => l.cell.length && path(s, toPts(l.cell), { fill: l.fill, line: { color: C.WHITE, width: 1.25 } }));
    if (nested) gCells.forEach(g => g.length && path(s, toPts(g), { line: { color: C.WHITE, width: 4 } }));
    leaves.forEach(l => { if (!l.cell.length) return; const ar = polyArea(l.cell), [lx, ly] = polyCentroid(l.cell), w = Math.sqrt(ar) * 1.1;
      if (ar < 0.12) return;
      T(s, [{ text: l.c.label, options: { bold: true, breakLine: true } }, { text: `${fmt(l.c.value)} · ${Math.round((l.c.value / tot) * 100)}%` }], lx - w / 2, ly - 0.18, w, 0.36,
        { fontSize: ar > 0.6 ? 9 : 7.5, align: "center", color: l.dark ? C.WHITE : C.INK }); });
    if (legendW) groups.forEach((g, gi) => { const y = a.y + 0.2 + gi * 0.42;
      box(s, a.x + a.w - legendW + 0.2, y + 0.04, 0.2, 0.2, hiAny ? C.LIGHT : gCol[gi % gCol.length]);
      T(s, [{ text: g.label, options: { bold: true, breakLine: true } }, { text: `${fmt(sum(g))} · ${Math.round((sum(g) / tot) * 100)}%`, options: { color: C.MID } }], a.x + a.w - legendW + 0.5, y - 0.02, legendW - 0.5, 0.4, { fontSize: 8.5, valign: "top" }); });
  }

  // ---- Country / region maps for #74 (and #73 outlines). TopoJSON decoded here, no dependencies. ----
  // loadMap("VNM") → first-level regions (provinces/states) of one country, from geoBoundaries (public domain, any ISO3 code).
  // loadMap("VNM", {level: "ADM2"}) → districts. loadMap("world") → countries (world-atlas). o.url → your own GeoJSON/TopoJSON.
  // ASYNC: `const vn = await kit.loadMap("VNM")`. Cached in references/maps/ after the first fetch.
  // Returns {code, year, features: [{name, id, polys}], bbox}. ALWAYS show kit.mapPreview to the user first: boundaries may be outdated
  // (e.g. Vietnam merged 63 provinces into 34 in July 2025; geoBoundaries VNM represents 2008) — roll up with choropleth o.groups.
  async function loadMap(code, o = {}) {
    const fs = require("fs"), pth = require("path"), dir = pth.join(__dirname, "maps"), lvl = o.level || "ADM1";
    const world = code.toLowerCase() === "world", file = pth.join(dir, world ? "world.topo.json" : `${code.toUpperCase()}-${lvl}.geojson`);
    const get = async u => { const r = await fetch(u); if (!r.ok) throw new Error(`loadMap: ${r.status} ${u}`); return r.json(); };
    let data;
    if (!o.url && fs.existsSync(file)) data = JSON.parse(fs.readFileSync(file, "utf8"));
    else {
      if (o.url) data = await get(o.url);
      else if (world) data = await get("https://cdn.jsdelivr.net/npm/world-atlas@2/countries-50m.json");
      else { const meta = await get(`https://www.geoboundaries.org/api/current/gbOpen/${code.toUpperCase()}/${lvl}/`);
        data = await get(meta.simplifiedGeometryGeoJSON); data._year = meta.boundaryYearRepresented; data._source = "geoBoundaries " + meta.boundaryID; }
      if (!o.url) { fs.mkdirSync(dir, { recursive: true }); fs.writeFileSync(file, JSON.stringify(data)); }
    }
    const m = data.type === "Topology" ? mapFromTopo(data, code) : mapFromGeoJSON(data, o.nameKey || (data.features[0].properties.shapeName != null ? "shapeName" : "name"), code);
    m.year = data._year || o.year || "unknown"; m.source = data._source || o.url || "world-atlas"; return m;
  }
  function mapFromTopo(topo, code) {
    const tr = topo.transform, arcs = topo.arcs.map(arc => { let x = 0, y = 0; return arc.map(p => tr ? (x += p[0], y += p[1], [x * tr.scale[0] + tr.translate[0], y * tr.scale[1] + tr.translate[1]]) : p); });
    const ring = ids => { const out = []; ids.forEach((id, k) => { const a = id < 0 ? arcs[~id].slice().reverse() : arcs[id]; out.push(...(k ? a.slice(1) : a)); }); return out; };
    const keys = Object.keys(topo.objects), obj = topo.objects[keys.find(k => k === "countries") || keys.find(k => k !== "land") || keys[0]];
    const features = obj.geometries.filter(g => g.arcs).map(g => ({ name: (g.properties && g.properties.name) || null, id: g.id,
      polys: g.type === "Polygon" ? [ring(g.arcs[0])] : g.arcs.map(p => ring(p[0])) }));
    return withBbox({ code, features });
  }
  // GeoJSON FeatureCollection → same shape (use for current boundaries the CDN map lacks). nameKey: property holding the region name.
  function mapFromGeoJSON(gj, nameKey = "name", code = "custom") {
    const features = gj.features.map(f => ({ name: f.properties[nameKey] == null ? null : String(f.properties[nameKey]).trim(), id: f.id, polys: !f.geometry ? [] : f.geometry.type === "Polygon" ? [f.geometry.coordinates[0]] : f.geometry.coordinates.map(p => p[0]) }));
    return withBbox({ code, features });
  }
  function withBbox(m) { let x1 = Infinity, y1 = Infinity, x2 = -Infinity, y2 = -Infinity;
    m.features.forEach(f => f.polys.forEach(r => r.forEach(([x, y]) => { x1 = Math.min(x1, x); x2 = Math.max(x2, x); y1 = Math.min(y1, y); y2 = Math.max(y2, y); })));
    m.bbox = [x1, y1, x2, y2]; return m; }
  // Keep only some features (e.g. world → ASEAN): subsetMap(world, ["Vietnam", "Thailand", ...])
  const subsetMap = (m, names) => { const want = new Set(names.map(n => normName(n))); return withBbox({ code: m.code, features: m.features.filter(f => want.has(normName(f.name))) }); };
  const normName = t => String(t || "").normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[đĐ]/g, "d").toLowerCase().replace(/[^a-z0-9]/g, "");
  // Equirectangular with cos(mid-latitude) correction so countries keep their shape.
  function projectorGeo(bbox, a) {
    const [x1, y1, x2, y2] = bbox, kx = Math.cos(rad((y1 + y2) / 2)), k = Math.min(a.w / ((x2 - x1) * kx), a.h / (y2 - y1));
    const ox = a.x + (a.w - (x2 - x1) * kx * k) / 2, oy = a.y + (a.h - (y2 - y1) * k) / 2;
    return (lon, lat) => [ox + (lon - x1) * kx * k, oy + (y2 - lat) * k];
  }
  // Draw every feature. fillOf(f) → hex or null (null = PALE). Returns label anchors {name: [x, y]} (centroid of largest polygon).
  function drawMap(s, map, a, fillOf, o = {}) {
    const P = projectorGeo(o.bbox || map.bbox, a), cent = {};
    map.features.forEach(f => {
      const fill = fillOf(f) || C.PALE; let big = null, bigA = 0;
      f.polys.forEach(r => { const pts = r.map(([lon, lat]) => P(lon, lat)), ar = polyArea(pts);
        if (ar < (o.minArea || 0.0004)) return; if (ar > bigA) { bigA = ar; big = pts; }
        path(s, pts.map(([x, y]) => ({ x, y })), { fill, line: o.lineOf ? o.lineOf(f, fill) : { color: C.WHITE, width: 0.5 } }); });
      if (big && f.name) cent[f.name] = polyCentroid(big);
    });
    return cent;
  }
  // "Country map first" step: the map with numbered regions and the full name list, so the user confirms the
  // boundaries are the ones they mean before any analysis. o: {columns}
  function mapPreview(s, map, o = {}) {
    const a = AREA(o.area), named = map.features.filter(f => f.name).sort((p, q) => p.name.localeCompare(q.name, "vi")), mw = Math.min(3.4, a.w * 0.4);
    const cent = drawMap(s, map, { x: a.x, y: a.y, w: mw, h: a.h }, f => (f.name ? C.T3 : C.PALE));
    named.forEach((f, i) => { const c = cent[f.name]; if (c) T(s, String(i + 1), c[0] - 0.15, c[1] - 0.06, 0.3, 0.12, { fontSize: 5, align: "center", color: C.P }); });
    const cols = o.columns || Math.max(1, Math.ceil(named.length / 16)), lx = a.x + mw + 0.3, cw = (a.x + a.w - lx) / cols, rows = Math.ceil(named.length / cols), rh = Math.min(0.2, (a.h - 0.3) / rows);
    named.forEach((f, i) => T(s, `${i + 1}  ${f.name}`, lx + Math.floor(i / rows) * cw, a.y + (i % rows) * rh, cw - 0.05, rh, { fontSize: rh < 0.17 ? 6.5 : 8 }));
    T(s, `${named.length} regions · ${map.source || map.code} · boundaries as of ${map.year || "unknown"}. Confirm these match the boundaries you mean before analysis.`, lx, a.y + a.h - 0.22, a.x + a.w - lx, 0.2, { fontSize: 7.5, color: C.RISK, italic: true });
  }

  // #74 Choropleth. Two modes:
  // (a) Real map (preferred): regions: [{name, value, hi}], o.map = await kit.loadMap("vnm") (or mapFromGeoJSON).
  //     name matches a feature name (accents/case ignored) or a key of o.groups, e.g. groups: {"Ho Chi Minh City": ["Hồ Chí Minh", "Bình Dương", "Bà Rịa - Vũng Tàu"]}
  //     to roll old units into merged ones. o: {map, groups, fmt, labelTop: 6, bbox (zoom)}
  // (b) Legacy: regions: [{label, value, ring: [[lon, lat], ...], hi}]; o: {bbox, fmt, labels}
  function choropleth(s, regions, o = {}) {
    const fmt = o.fmt || (v => v), vals = regions.map(r => r.value), min = Math.min(...vals), max = Math.max(...vals), kOf = v => (v - min) / (max - min || 1);
    if (!o.map) {
      const a = AREA(Object.assign({ w: BODY.w - 2.2 }, o.area)), P = projector(o.bbox, a);
      regions.forEach(r => {
        const k = kOf(r.value), pts = r.ring.map(([lon, lat]) => { const [x, y] = P(lon, lat); return { x, y }; });
        path(s, pts, { fill: shade(0.1 + 0.9 * k), line: { color: r.hi ? C.RISK : C.WHITE, width: r.hi ? 2 : 1 } });
        if (o.labels !== false) { const cx = pts.reduce((t, p) => t + p.x, 0) / pts.length, cy = pts.reduce((t, p) => t + p.y, 0) / pts.length; T(s, `${r.label}\n${fmt(r.value)}`, cx - 0.5, cy - 0.17, 1, 0.34, { fontSize: 7.5, align: "center", color: darkOn(0.1 + 0.9 * k) ? C.WHITE : C.INK }); }
      });
      const lx = a.x + a.w + 0.3; for (let i = 0; i < 5; i++) box(s, lx, a.y + 0.3 + i * 0.25, 0.25, 0.22, shade(0.1 + 0.9 * (1 - i / 4)));
      T(s, fmt(max), lx + 0.32, a.y + 0.3, 1, 0.22, { fontSize: 8, color: C.MID }); T(s, fmt(min), lx + 0.32, a.y + 1.3, 1, 0.22, { fontSize: 8, color: C.MID });
      return;
    }
    const a = AREA(o.area), groups = o.groups || {}, byKey = {}, groupOf = {};
    regions.forEach(r => (byKey[normName(r.name || r.label)] = r));
    Object.entries(groups).forEach(([g, members]) => members.forEach(m => (groupOf[normName(m)] = normName(g))));
    const regionOf = f => { const n = normName(f.name); return byKey[groupOf[n] || n]; };
    const used = new Set(o.map.features.map(f => groupOf[normName(f.name)] || normName(f.name)));
    const missing = regions.filter(r => !used.has(normName(r.name || r.label)));
    if (missing.length) console.warn("choropleth: no map region for", missing.map(r => r.name || r.label).join(", "), "— check names or o.groups");
    const ratio = (() => { const [x1, y1, x2, y2] = o.bbox || o.map.bbox; return ((x2 - x1) * Math.cos(rad((y1 + y2) / 2))) / (y2 - y1); })();
    const mw = Math.min(a.w - 3.2, a.h * ratio), ma = { x: a.x, y: a.y, w: mw, h: a.h };
    const cent = drawMap(s, o.map, ma, f => { const r = regionOf(f); return r ? shade(0.1 + 0.9 * kOf(r.value)) : null; }, {
      bbox: o.bbox,
      lineOf: (f, fill) => { const r = regionOf(f), grp = groupOf[normName(f.name)]; return grp ? { color: fill, width: 0.5 } : r && r.hi ? { color: C.RISK, width: 1.5 } : { color: C.WHITE, width: 0.5 }; } });
    // Label anchor per region: centroid of the first member feature that was drawn.
    const anchor = r => { const n = normName(r.name || r.label), f = o.map.features.find(f => f.name && cent[f.name] && (normName(f.name) === n || groupOf[normName(f.name)] === n)); return f && cent[f.name]; };
    const top = [...regions].sort((p, q) => q.value - p.value).slice(0, o.labelTop == null ? 6 : o.labelTop).map(r => ({ r, at: anchor(r) })).filter(t => t.at)
      .map(t => ({ ...t, ly: t.at[1] })).sort((u, v) => u.ly - v.ly);
    for (let k = 1; k < top.length; k++) if (top[k].ly - top[k - 1].ly < 0.26) top[k].ly = top[k - 1].ly + 0.26;
    const over = top.length ? top[top.length - 1].ly - (a.y + a.h - 0.15) : 0; if (over > 0) top.forEach(t => (t.ly -= over));
    const lx = ma.x + mw + 0.35;
    top.forEach(t => { seg(s, t.at[0], t.at[1], lx - 0.05, t.ly, { color: C.MID, width: 0.5 }); dot(s, t.at[0], t.at[1], 0.06, C.INK);
      T(s, `${t.r.label || t.r.name}  ${fmt(t.r.value)}`, lx, t.ly - 0.1, 2, 0.2, { fontSize: 8, bold: !!t.r.hi || t.r.value === max, color: t.r.hi ? C.RISK : C.INK }); });
    const gx = Math.min(lx + 2.4, a.x + a.w - 0.75); for (let i = 0; i < 5; i++) box(s, gx, a.y + 0.3 + i * 0.25, 0.25, 0.22, shade(0.1 + 0.9 * (1 - i / 4)));
    T(s, fmt(max), gx + 0.3, a.y + 0.3, 0.6, 0.22, { fontSize: 8, color: C.MID }); T(s, fmt(min), gx + 0.3, a.y + 1.3, 0.6, 0.22, { fontSize: 8, color: C.MID });
    box(s, gx, a.y + 1.7, 0.25, 0.22, C.PALE); T(s, "No data", gx + 0.3, a.y + 1.7, 0.6, 0.22, { fontSize: 8, color: C.MID });
  }

  // #76 Chord diagram. d: {labels: [..], flows: [{a, b, value, hi}]}; o: {cx, cy, r, fmt}
  function chord(s, d, o = {}) {
    const a = AREA(o.area), R = o.r || Math.min(a.h / 2 - 0.25, 1.5), cx = o.cx || a.x + a.w / 2, cy = o.cy || a.y + a.h / 2, gapD = 3;
    const tot = d.labels.map((_, i) => d.flows.reduce((t, f) => t + (f.a === i ? f.value : 0) + (f.b === i ? f.value : 0), 0)), T0 = tot.reduce((p, q) => p + q, 0);
    const span = 360 - gapD * d.labels.length; let ang = 270; const start = [], cur = [];
    d.labels.forEach((l, i) => { start[i] = ang; cur[i] = ang; const sw = (span * tot[i]) / T0, col = seq[i % 4];
      ring(s, cx, cy, R + 0.14, R + 0.02, ang, ang + sw, col);
      const [lx, ly] = polar(cx, cy, R + 0.38, ang + sw / 2); T(s, l, lx - 0.6, ly - 0.1, 1.2, 0.2, { fontSize: 8.5, bold: true, align: "center", color: col === C.MID ? C.INK : col });
      ang += sw + gapD; });
    d.flows.forEach(f => {
      const sw = v => (span * v) / T0, a0 = cur[f.a], a1 = a0 + sw(f.value); cur[f.a] = a1; const b0 = cur[f.b], b1 = b0 + sw(f.value); cur[f.b] = b1;
      const [p1x, p1y] = polar(cx, cy, R, a0), [p2x, p2y] = polar(cx, cy, R, a1), [q1x, q1y] = polar(cx, cy, R, b0), [q2x, q2y] = polar(cx, cy, R, b1);
      path(s, [{ x: p1x, y: p1y }, { x: p2x, y: p2y }, { x: q1x, y: q1y, q: [cx, cy] }, { x: q2x, y: q2y }, { x: p1x, y: p1y, q: [cx, cy] }],
        { fill: { color: anyHi(d.flows) ? (f.hi ? C.P : C.G) : seq[f.a % 4], transparency: f.hi ? 25 : 55 } });
    });
  }

  // #77 Arc diagram. nodes: [labels], links: [{a, b, value, hi}]
  function arcDiagram(s, nodes, links, o = {}) {
    const a = AREA(o.area), n = nodes.length, base = a.y + a.h - 0.45, X = i => a.x + 0.4 + (i / (n - 1)) * (a.w - 0.8), max = Math.max(...links.map(l => l.value));
    const maxSpan = Math.max(...links.map(l => Math.abs(l.b - l.a)));
    links.forEach(l => { const xa = X(l.a), xb = X(l.b), hgt = (Math.abs(l.b - l.a) / maxSpan) * (a.h - 0.6) * 1.3;
      path(s, [{ x: xa, y: base }, { x: xb, y: base, c: [xa, base - hgt, xb, base - hgt] }], { close: false, line: { color: hiCol(l, links, C.T2), width: 0.75 + 4 * (l.value / max), transparency: l.hi ? 0 : 30 } }); });
    nodes.forEach((nd, i) => { dot(s, X(i), base, 0.16, C.P); T(s, nd, X(i) - 0.5, base + 0.12, 1, 0.3, { fontSize: 8, align: "center", valign: "top" }); });
  }

  // #79 Network. nodes: [{id, label, x?, y? (0–1), size?, hi}], edges: [{a, b, w}] (ids)
  function network(s, nodes, edges, o = {}) {
    const a = AREA(o.area), pos = {}, cx = a.x + a.w / 2, cy = a.y + a.h / 2, n = nodes.length;
    nodes.forEach((nd, i) => { pos[nd.id] = nd.x != null ? [a.x + nd.x * a.w, a.y + nd.y * a.h] : polar(cx, cy, Math.min(a.w, a.h) / 2 - 0.3, 270 + (360 * i) / n); });
    const wm = Math.max(...edges.map(e => e.w || 1));
    edges.forEach(e => seg(s, pos[e.a][0], pos[e.a][1], pos[e.b][0], pos[e.b][1], { color: e.hi ? C.P : C.G, width: 0.75 + 3 * ((e.w || 1) / wm) }));
    nodes.forEach(nd => { const d = nd.size || 0.3, [x, y] = pos[nd.id]; dot(s, x, y, d, hiCol(nd, nodes, C.T1), C.WHITE);
      T(s, nd.label, x - 0.8, y + d / 2 + 0.02, 1.6, 0.2, { fontSize: 8, bold: !!nd.hi, align: "center" }); });
  }

  // #80 Flowchart. nodes: [{id, label, type: "start"|"end"|"process"|"decision", col, row, hi}], edges: [{from, to, label}]
  // o: {cols, rows, nodeW, nodeH}
  function flowchart(s, nodes, edges, o = {}) {
    const a = AREA(o.area), cols = o.cols || Math.max(...nodes.map(n => n.col)) + 1, rows = o.rows || Math.max(...nodes.map(n => n.row)) + 1;
    const cw = a.w / cols, rh = a.h / rows, nw = o.nodeW || Math.min(cw - 0.4, 1.7), nh = o.nodeH || Math.min(rh - 0.25, 0.5), P = {};
    nodes.forEach(n => (P[n.id] = { n, cx: a.x + n.col * cw + cw / 2, cy: a.y + n.row * rh + rh / 2 }));
    const arrow = { color: C.MID, width: 1, endArrowType: "triangle" };
    edges.forEach(e => {
      const A = P[e.from], B = P[e.to], hwA = A.n.type === "decision" ? nw * 0.55 : nw / 2, hhA = A.n.type === "decision" ? nh * 0.6 : nh / 2, hwB = B.n.type === "decision" ? nw * 0.55 : nw / 2, hhB = B.n.type === "decision" ? nh * 0.6 : nh / 2;
      let lx, ly;
      if (Math.abs(A.cy - B.cy) < 0.01) { const dir = B.cx > A.cx ? 1 : -1; seg(s, A.cx + dir * hwA, A.cy, B.cx - dir * hwB, B.cy, arrow); [lx, ly] = [(A.cx + B.cx) / 2, A.cy - 0.2]; }
      else if (Math.abs(A.cx - B.cx) < 0.01) { const dir = B.cy > A.cy ? 1 : -1; seg(s, A.cx, A.cy + dir * hhA, B.cx, B.cy - dir * hhB, arrow); [lx, ly] = [A.cx + 0.3, (A.cy + B.cy) / 2 - 0.1]; }
      else { const dir = B.cx > A.cx ? 1 : -1, vdir = B.cy > A.cy ? 1 : -1; seg(s, A.cx + dir * hwA, A.cy, B.cx, A.cy, { color: C.MID, width: 1 }); seg(s, B.cx, A.cy, B.cx, B.cy - vdir * hhB, arrow); [lx, ly] = [(A.cx + B.cx) / 2, A.cy - 0.2]; }
      if (e.label) T(s, e.label, lx - 0.4, ly, 0.8, 0.18, { fontSize: 7.5, bold: true, align: "center", color: C.MID });
    });
    nodes.forEach(n => {
      const { cx, cy } = P[n.id], fill = n.hi ? C.P : n.type === "start" || n.type === "end" ? C.T1 : n.type === "decision" ? C.T4 : C.WHITE, dark = fill === C.P || fill === C.T1;
      const shp = n.type === "decision" ? pptx.shapes.DIAMOND : n.type === "start" || n.type === "end" ? pptx.shapes.ROUNDED_RECTANGLE : pptx.shapes.RECTANGLE;
      const w = n.type === "decision" ? nw * 1.1 : nw, h = n.type === "decision" ? nh * 1.2 : nh;
      s.addShape(shp, Object.assign({ x: cx - w / 2, y: cy - h / 2, w, h, fill: { color: fill }, line: { color: dark ? fill : C.P, width: 0.75 } }, shp === pptx.shapes.ROUNDED_RECTANGLE ? { rectRadius: h / 2 } : {}));
      T(s, n.label, cx - w / 2 + 0.06, cy - h / 2, w - 0.12, h, { fontSize: 8, align: "center", bold: !!n.hi, color: dark ? C.WHITE : C.INK });
    });
  }

  // Call after adding a custom slide with pptx.addSlide() so later page numbers stay right.
  const countPage = () => { page++; };

  const save = fileName => pptx.writeFile({ fileName }).then(f => console.log("wrote", f));

  return { pptx, C, F, NOLINE, BODY, tint, slide, titleSlide, box, band, table, rangeBars, waterfall, hbars, callout, chart, icon,
    text: T, seg, dot, lollipop, dumbbell, bullet, slope, quadrant, mekko, funnel, gantt, waffle, kpiTile, harvey, harveyGrid,
    fiveForces, valueChain, pareto, sankey, tileMap, boxPlot,
    path, ring, wedge, dotPlot, pictogram, iconChart, iconArray, radialBar, parallel, nightingale, heatmap, smallMultiples, wordCloud,
    stripPlot, hexbin, contour, divergingBars, semiDonut, gauge, treemap, circlePack, tree, venn, euler, sunburst, pyramid,
    streamGraph, bump, bumpArea, stepLine, candles, barcode, density, ridgeline, horizon, histogram, violin, geoDots, choropleth,
    convexTreemap, voronoiMap, loadMap, mapFromTopo, mapFromGeoJSON, subsetMap, drawMap, mapPreview,
    chord, arcDiagram, network, flowchart, countPage, save };
};
