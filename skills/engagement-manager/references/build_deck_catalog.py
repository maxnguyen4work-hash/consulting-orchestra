"""Build a token-cheap catalog of the reference decks (run once, re-run when decks are added).

For every placed deck (01/01b/02/03, not case briefs) it writes, next to INDEX.md:
  catalog/pages.jsonl         one row per slide: deck, page, title, slide types
  catalog/decks.md            one line per deck: case, industry, pages, slide types present
  catalog/sheets/<id>.png     contact sheet, up to 20 thumbnails per image (5 x 4)

The deck-scout subagent greps pages.jsonl, looks at 1-2 contact sheets, and renders only
the few full pages it needs with render_pages.py. No model reads a whole PDF.

Usage: py -I build_deck_catalog.py "<...>/reference-decks/CBS Case Competition"
"""
import json, os, re, sys
import pymupdf

ROOT = sys.argv[1]
OUT = os.path.join(ROOT, "catalog")
SHEETS = os.path.join(OUT, "sheets")
os.makedirs(SHEETS, exist_ok=True)

INDUSTRY = {
    "L'Oréal": "beauty / FMCG", "Flatpay": "fintech / payments", "Nordea": "banking",
    "Airtox": "cleantech / industrial", "Boozt": "e-commerce / fashion retail", "Vestas": "wind energy",
    "Matas": "health & beauty retail", "Coop": "grocery retail", "Ramboll": "engineering consulting",
    "UNGC": "sustainability / NGO", "Maersk": "shipping / logistics", "Arla": "dairy / FMCG",
    "Grundfos": "industrial pumps", "TDC": "telecom", "DSB": "rail transport",
    "Copenhagen Zoo": "leisure / non-profit", "Toms": "confectionery / FMCG", "Dong": "energy utility",
    "H&M": "fashion retail", "Tivoli": "leisure / entertainment", "Schibsted": "media",
    "B&O": "consumer electronics", "Lego": "toys", "Danfoss": "industrial", "Sneider": "industrial",
    "Landis": "utilities metering", "European Energy": "renewables / battery storage",
    "Berlingske": "media / publishing", "Novo Nordisk": "pharma", "Ørsted": "renewable energy",
    "Pandora": "jewellery retail", "IKEA": "furniture retail", "Carlsberg": "beverages / FMCG",
}

# slide type -> keywords (lower-case, matched against the slide title + first text)
TYPES = {
    "exec-summary": ["executive summary", "summary", "our recommendation", "in short", "agenda"],
    "situation": ["situation", "current state", "background", "context", "today", "challenge", "problem"],
    "market": ["market", "tam", "sam", "som", "segment", "demand", "growth", "trend"],
    "customer": ["customer", "consumer", "persona", "user", "survey", "journey"],
    "competition": ["competitor", "competitive", "benchmark", "landscape", "peers", "positioning"],
    "options": ["option", "alternative", "scenario", "evaluation", "criteria", "assessment", "screening"],
    "recommendation": ["recommend", "solution", "strategy", "proposal", "we propose", "initiative"],
    "financials": ["npv", "revenue", "cost", "profit", "ebit", "financial", "investment", "roi", "payback", "business case", "dkk", "eur", "mn", "valuation"],
    "implementation": ["implementation", "roadmap", "timeline", "phase", "plan", "next steps", "milestone", "gantt"],
    "risk": ["risk", "mitigation", "sensitivity", "downside"],
    "kpi": ["kpi", "measure", "metric", "target", "success"],
    "framework": ["framework", "matrix", "swot", "pestel", "five forces", "value chain", "4p", "canvas"],
    "appendix": ["appendix", "backup", "sources", "assumption"],
}

def slide_title(page):
    h = page.rect.height
    spans = []
    for b in page.get_text("dict")["blocks"]:
        for l in b.get("lines", []):
            for s in l["spans"]:
                t = s["text"].strip()
                if len(t) > 2 and s["bbox"][1] < h * 0.35:
                    spans.append((round(s["size"]), s["bbox"][1], t))
    if not spans:
        return ""
    big = max(s[0] for s in spans)
    title = " ".join(t for size, y, t in sorted(spans, key=lambda x: x[1]) if size >= big - 1)
    return re.sub(r"\s+", " ", title)[:160]

def types_for(text):
    t = text.lower()
    return [k for k, kws in TYPES.items() if any(re.search(r"\b" + re.escape(w) + r"\b", t) for w in kws)]

def contact_sheet(doc, deck_id):
    cols, rows, tw = 5, 4, 320
    paths = []
    for start in range(0, len(doc), cols * rows):
        pages = list(range(start, min(start + cols * rows, len(doc))))
        r0 = doc[0].rect
        th = int(tw * r0.height / r0.width)
        sheet = pymupdf.open()
        sp = sheet.new_page(width=cols * tw, height=rows * (th + 18))
        for i, p in enumerate(pages):
            x, y = (i % cols) * tw, (i // cols) * (th + 18)
            sp.show_pdf_page(pymupdf.Rect(x + 2, y + 16, x + tw - 2, y + th + 16), doc, p)
            sp.insert_text((x + 4, y + 12), f"p{p + 1}", fontsize=11, color=(0.8, 0, 0))
        name = f"{deck_id}_{start // (cols * rows) + 1}.png"
        sp.get_pixmap(dpi=72).save(os.path.join(SHEETS, name))
        paths.append("catalog/sheets/" + name)
    return paths

rows, decks = [], []
for dirpath, _, files in os.walk(ROOT):
    if "catalog" in dirpath:
        continue
    for f in sorted(files):
        if not f.endswith(".pdf") or not re.match(r"0[123]b? ", f):
            continue
        rel = os.path.relpath(os.path.join(dirpath, f), ROOT).replace(os.sep, "/")
        comp, case = rel.split("/")[0][2:], rel.split("/")[1]
        place = f.split(" ")[1] + (" (open)" if f.startswith("01b") else "")
        year = case[:4]
        client = case.split(" - ", 1)[1]
        industry = next((v for k, v in INDUSTRY.items() if k in client), "")
        deck_id = re.sub(r"[^A-Za-z0-9]+", "-", f"{comp}-{case}-{f[:3]}").strip("-")
        doc = pymupdf.open(os.path.join(ROOT, rel))
        present = {}
        for i, page in enumerate(doc):
            title = slide_title(page)
            body = page.get_text()[:600]
            ty = types_for(title) or types_for(body)
            for t in ty:
                present.setdefault(t, []).append(i + 1)
            rows.append({"deck": deck_id, "file": rel, "year": year, "comp": comp, "client": client,
                         "industry": industry, "place": place, "page": i + 1, "title": title, "types": ty})
        sheets = contact_sheet(doc, deck_id)
        decks.append((year, comp, client, industry, place, len(doc), deck_id, rel, present, sheets))
        print("ok", deck_id, len(doc), flush=True)

with open(os.path.join(OUT, "pages.jsonl"), "w", encoding="utf-8") as fh:
    for r in rows:
        fh.write(json.dumps(r, ensure_ascii=False) + "\n")

lines = ["# Deck catalog — one line per placed deck (newest first)", "",
         "Columns: year · competition · client · industry · place · pages · deck id · slide types (pages). "
         "Contact sheets: catalog/sheets/<deck id>_N.png. Per-slide titles: catalog/pages.jsonl.", ""]
for year, comp, client, ind, place, n, did, rel, present, sheets in sorted(decks, key=lambda d: (d[0], d[1]), reverse=True):
    ty = "; ".join(f"{k} {','.join(map(str, v[:6]))}" for k, v in present.items())
    lines.append(f"- {year} · {comp} · {client} · {ind} · {place} · {n}p · `{did}` · {ty}")
open(os.path.join(OUT, "decks.md"), "w", encoding="utf-8").write("\n".join(lines) + "\n")
print("decks", len(decks), "pages", len(rows))
