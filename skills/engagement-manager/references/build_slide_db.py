"""Build catalog/slides.md — the grep-able reference-slide database (one row per slide, 2019+).

Columns: id | year | comp | client | industry | place | p | title | exhibit | layout | data | q
- title, data: from the PDF text (this script, no model)
- exhibit, layout, q: from the one-time Haiku visual tagging pass, read from catalog/tags/<sheet>.tsv
  (tab-separated: page, exhibit, layout, quality). Missing tags show as "?".

Usage: py -I build_slide_db.py "<...>/reference-decks/CBS Case Competition" [min_year=2019]
"""
import collections, json, os, re, sys
import pymupdf

ROOT = sys.argv[1]
MIN_YEAR = int(sys.argv[2]) if len(sys.argv) > 2 else 2019
CAT = os.path.join(ROOT, "catalog")

# data / metric vocabulary: if a slide's text contains one of these, it is listed in "data"
METRICS = ["GDP", "CAGR", "inflation", "interest rate", "population", "market size", "market share",
           "TAM", "SAM", "SOM", "revenue", "sales", "EBIT", "EBITDA", "margin", "profit", "NPV", "IRR",
           "ROI", "payback", "valuation", "cost", "capex", "opex", "price", "pricing", "willingness to pay",
           "customers", "users", "survey", "respondents", "NPS", "churn", "retention", "conversion",
           "penetration", "adoption", "growth", "forecast", "scenario", "sensitivity", "segment",
           "emissions", "CO2", "MW", "GW", "capacity", "subscribers", "employees", "headcount",
           "market", "competitor", "benchmark", "KPI", "timeline", "risk", "investment", "funding"]
STOP = set("""the and for with that this from are our will can have has their they was were been which into
over more than also what when where how its per not but all each other such these those your you new based
across through within about only most must should would could while both them then there here between""".split())

def data_terms(text):
    low = text.lower()
    hits = [m for m in METRICS if re.search(r"\b" + re.escape(m.lower()) + r"\b", low)]
    words = [w for w in re.findall(r"[A-Za-zÆØÅæøåé]{4,}", text) if w.lower() not in STOP]
    common = [w for w, _ in collections.Counter(w.lower() for w in words).most_common(6)]
    nums = "numbers" if re.search(r"\d[\d.,]*\s?(%|bn|m|mn|k|x|EUR|DKK|USD|€|\$)", text) else ""
    terms = hits + [c for c in common if c not in [h.lower() for h in hits]] + ([nums] if nums else [])
    return ", ".join(terms[:12])

def load_tags():
    tags = {}
    tdir = os.path.join(CAT, "tags")
    if not os.path.isdir(tdir):
        return tags
    for f in os.listdir(tdir):
        m = re.match(r"(.+)_(\d+)\.tsv$", f)
        if not m:
            continue
        for line in open(os.path.join(tdir, f), encoding="utf-8"):
            parts = line.rstrip("\n").split("\t")
            if len(parts) >= 4 and parts[0].strip().lstrip("p").isdigit():
                tags[(m.group(1), int(parts[0].strip().lstrip("p")))] = [p.strip().replace("|", "/") for p in parts[1:4]]
    return tags

rows = [json.loads(l) for l in open(os.path.join(CAT, "pages.jsonl"), encoding="utf-8")]
rows = [r for r in rows if int(r["year"]) >= MIN_YEAR]
tags = load_tags()
docs = {}
out = ["# Reference slide database (CBS Case Competition, %d+)" % MIN_YEAR, "",
       "One row per slide. Grep it — never read it whole. `id` = <deck id>:p<page>; full page via render_pages.py.",
       "exhibit/layout/q come from a visual pass (q: 3 = clean, exec-ready, reusable · 2 = fine · 1 = dense/divider/photo).", "",
       "| id | year | comp | client | industry | place | p | title | exhibit | layout | data | q |",
       "|---|---|---|---|---|---|---|---|---|---|---|---|"]
tagged = 0
for r in rows:
    if r["file"] not in docs:
        docs[r["file"]] = pymupdf.open(os.path.join(ROOT, r["file"]))
    text = docs[r["file"]][r["page"] - 1].get_text()
    ex, lay, q = tags.get((r["deck"], r["page"]), ["?", "?", "?"])
    tagged += ex != "?"
    title = (r["title"] or "").replace("|", "/")[:120]
    out.append(f"| {r['deck']}:p{r['page']} | {r['year']} | {r['comp']} | {r['client']} | {r['industry']} | "
               f"{r['place']} | {r['page']} | {title} | {ex} | {lay} | {data_terms(text)} | {q} |")
open(os.path.join(CAT, "slides.md"), "w", encoding="utf-8").write("\n".join(out) + "\n")
print("rows", len(rows), "tagged", tagged)
