"""Render a few pages of one reference deck to PNG so a model looks at slides, not a whole PDF.

Usage: py -I render_pages.py "<deck.pdf>" 3,7,12 "<out dir>" [width_px=1100]
"""
import os, sys
import pymupdf

pdf, pages, out = sys.argv[1], [int(p) for p in sys.argv[2].split(",")], sys.argv[3]
width = int(sys.argv[4]) if len(sys.argv) > 4 else 1100
os.makedirs(out, exist_ok=True)
doc = pymupdf.open(pdf)
# include the case folder so pages from different decks never overwrite each other
case = os.path.basename(os.path.dirname(os.path.abspath(pdf)))
base = (case + "_" + os.path.splitext(os.path.basename(pdf))[0]).replace(" ", "_")
for p in pages[:6]:  # hard cap: 6 pages per call
    page = doc[p - 1]
    zoom = width / page.rect.width
    path = os.path.join(out, f"{base}_p{p}.png")
    page.get_pixmap(matrix=pymupdf.Matrix(zoom, zoom)).save(path)
    print(path)
