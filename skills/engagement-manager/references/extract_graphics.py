"""Extract every graphic from the reference decks into catalog/graphics/ (no model tokens).

Writes:
  graphics/images/<sha1-12>.png   every unique embedded image (deduped across all decks)
  graphics/assets.jsonl           one row per unique image: size, colours, alpha, bucket, where it appears
  graphics/palettes.md            per deck: brand colours (area-weighted fills) + text colours + neutrals
  graphics/palettes.json          same, machine-readable (for deck-kit brand options)
  graphics/sheets/<bucket>_N.png  contact sheets per bucket, 60 thumbnails each, labelled with asset id

Buckets are heuristic (size / colour count / alpha / aspect): icon, logo-or-wordmark, photo,
illustration, tiny, other. A later Haiku pass can correct them (headshots, logos vs icons).

Usage: py -I extract_graphics.py "<...>/reference-decks/CBS Case Competition"
"""
import collections, hashlib, json, os, re, sys
import pymupdf

ROOT = sys.argv[1]
G = os.path.join(ROOT, "catalog", "graphics")
for sub in ("images", "sheets"):
    os.makedirs(os.path.join(G, sub), exist_ok=True)

def hexc(rgb):
    return "%02X%02X%02X" % tuple(max(0, min(255, int(round(v * 255)))) for v in rgb[:3])

def is_neutral(h):
    r, g, b = int(h[:2], 16), int(h[2:4], 16), int(h[4:], 16)
    return max(r, g, b) - min(r, g, b) < 18  # greys, black, white

def pixmap_rgb(doc, xref, smask):
    pix = pymupdf.Pixmap(doc, xref)
    if pix.alpha:
        pix = pymupdf.Pixmap(pix, 0)
    if pix.n > 3:
        pix = pymupdf.Pixmap(pymupdf.csRGB, pix)
    has_alpha = False
    if smask:
        try:
            m = pymupdf.Pixmap(doc, smask)
            if m.alpha:
                m = pymupdf.Pixmap(m, 0)
            pix = pymupdf.Pixmap(pix, m)
            has_alpha = True
        except Exception:
            pass
    return pix, has_alpha

def colour_count(pix):
    # distinct colours on a coarse grid (photos have many, flat icons few)
    small = pymupdf.Pixmap(pix, 48, 48, None) if pix.width > 48 else pix
    s = small.samples
    step = small.n
    return len({s[i:i + 3] for i in range(0, len(s) - step + 1, step)})

def bucket(w, h, colours, alpha):
    big, ar = max(w, h), max(w, h) / max(1, min(w, h))
    if big < 24:
        return "tiny"
    if ar >= 2.2 and big <= 600 and colours < 400:
        return "logo-or-wordmark"
    if big <= 300 and (alpha or colours < 600):
        return "icon"
    if colours >= 1200 and big > 300:
        return "photo"
    if big <= 900:
        return "illustration"
    return "other"

assets, palettes = {}, {}
decks = sorted(p for p in (os.path.join(dp, f) for dp, _, fs in os.walk(ROOT) for f in fs)
               if p.endswith(".pdf") and "catalog" not in p)
for path in decks:
    rel = os.path.relpath(path, ROOT).replace(os.sep, "/")
    comp, case, f = rel.split("/")
    deck_id = re.sub(r"[^A-Za-z0-9]+", "-", f"{comp[2:]}-{case}-{f[:2]}").strip("-")
    doc = pymupdf.open(path)
    fills, texts, seen = collections.Counter(), collections.Counter(), {}
    for pno, page in enumerate(doc, 1):
        area = page.rect.width * page.rect.height
        for d in page.get_drawings():
            if d.get("fill"):
                r = d["rect"]
                if r.width * r.height < area * 0.9:  # ignore full-page backgrounds
                    fills[hexc(d["fill"])] += r.width * r.height
        for b in page.get_text("dict")["blocks"]:
            for l in b.get("lines", []):
                for s in l["spans"]:
                    texts["%06X" % s["color"]] += len(s["text"].strip())
        for im in page.get_images(full=True):
            xref, smask = im[0], im[1]
            if xref in seen:
                seen[xref]["pages"].append(pno)
                continue
            try:
                pix, alpha = pixmap_rgb(doc, xref, smask)
            except Exception:
                continue
            h = hashlib.sha1(pix.samples).hexdigest()[:12]
            if h not in assets:
                out = os.path.join(G, "images", h + ".png")
                if not os.path.exists(out):
                    pix.save(out)
                cc = colour_count(pix)
                assets[h] = {"id": h, "w": pix.width, "h": pix.height, "alpha": alpha, "colours": cc,
                             "bucket": bucket(pix.width, pix.height, cc, alpha), "uses": []}
            use = {"deck": deck_id, "pages": [pno]}
            assets[h]["uses"].append(use)
            seen[xref] = use
    brand = [c for c, _ in fills.most_common(40) if not is_neutral(c)][:6]
    neutrals = [c for c, _ in fills.most_common(40) if is_neutral(c)][:4]
    text = [c for c, _ in texts.most_common(5)]
    palettes[deck_id] = {"file": rel, "brand": brand, "neutrals": neutrals, "text": text}
    print("ok", deck_id, len(seen), flush=True)

with open(os.path.join(G, "assets.jsonl"), "w", encoding="utf-8") as fh:
    for a in assets.values():
        a["decks"] = len({u["deck"] for u in a["uses"]})
        fh.write(json.dumps(a) + "\n")
json.dump(palettes, open(os.path.join(G, "palettes.json"), "w"), indent=1)

# palettes.md with inline swatch blocks (render as text codes; swatch sheet below)
lines = ["# Reference deck palettes", "", "Area-weighted fill colours (brand = non-grey), text colours, neutrals. "
         "Swatches: `sheets/palettes.png`.", "", "| Deck | Brand colours | Neutrals | Text |", "|---|---|---|---|"]
for d, p in sorted(palettes.items(), reverse=True):
    lines.append(f"| {d} | {' '.join(p['brand'])} | {' '.join(p['neutrals'])} | {' '.join(p['text'])} |")
open(os.path.join(G, "palettes.md"), "w", encoding="utf-8").write("\n".join(lines) + "\n")

# palette swatch sheet
sw = pymupdf.open(); rowh = 26
pg = sw.new_page(width=900, height=40 + rowh * len(palettes))
for i, (d, p) in enumerate(sorted(palettes.items(), reverse=True)):
    y = 20 + i * rowh
    pg.insert_text((10, y + 15), d[:44], fontsize=9)
    for j, c in enumerate(p["brand"] + ["FFFFFF"] + p["neutrals"]):
        rgb = tuple(int(c[k:k + 2], 16) / 255 for k in (0, 2, 4))
        r = pymupdf.Rect(330 + j * 52, y, 330 + j * 52 + 48, y + 20)
        pg.draw_rect(r, color=(0.8, 0.8, 0.8), fill=rgb)
        pg.insert_text((r.x0 + 2, r.y1 + 5), c, fontsize=5)
pg.get_pixmap(dpi=96).save(os.path.join(G, "sheets", "palettes.png"))

# contact sheets per bucket (60 per sheet, 10 x 6)
by = collections.defaultdict(list)
for a in sorted(assets.values(), key=lambda a: -a["decks"]):
    by[a["bucket"]].append(a)
for b, items in by.items():
    for k in range(0, len(items), 60):
        sd = pymupdf.open(); pg = sd.new_page(width=1000, height=660)
        for i, a in enumerate(items[k:k + 60]):
            r = pymupdf.Rect((i % 10) * 100 + 8, (i // 10) * 110 + 8, (i % 10) * 100 + 92, (i // 10) * 110 + 92)
            pg.insert_image(r, filename=os.path.join(G, "images", a["id"] + ".png"), keep_proportion=True)
            pg.insert_text((r.x0, r.y1 + 9), a["id"], fontsize=6.5)
        pg.get_pixmap(dpi=72).save(os.path.join(G, "sheets", f"{b}_{k // 60 + 1}.png"))
print("assets", len(assets), {b: len(v) for b, v in by.items()})
