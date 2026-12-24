"""Independent checks on the delivered SVGs.

1. Raster measurement: render vh.svg at 4x with headless Chrome, classify each
   pixel to the nearest palette colour, and measure, row by row:
     - edge slopes (from the raster, not from the build parameters)
     - horizontal run widths -> perpendicular stroke widths
     - SCID anchor width, continuity through separator rows, constancy
     - band sequence (anchor | strong | tint | strong | tint | strong)
     - separators: background from the anchor's inner edge to the right edge
2. Vector identity: the monogram path data in vh.svg, did-vh.svg and
   did-webvh.svg must be byte-identical once the id prefix is removed.

    python3 verify.py <submission-dir> <scratch-dir>
"""
import json
import math
import os
import re
import sys

from PIL import Image

sys.path.insert(0, os.path.dirname(__file__))
from render import render  # noqa: E402
from color import hex_to_rgb  # noqa: E402

SUB, TMP = sys.argv[1], sys.argv[2]
meta = json.load(open(os.path.join(SUB, "source", "build-metadata.json")))
geo = meta["master"]
SCALE = 4
PAD = 24  # vh.svg viewBox padding


def classify_image(svg, pal, name):
    png = os.path.join(TMP, name + ".png")
    render(os.path.join(SUB, svg), png, SCALE)
    im = Image.open(png).convert("RGB")
    refs = {"bg": (255, 255, 255), "A": tuple(round(c * 255) for c in hex_to_rgb(pal["anchor"]))}
    for i, (s, t) in enumerate(zip(pal["strong"], pal["tint"])):
        refs[f"S{i}"] = tuple(round(c * 255) for c in hex_to_rgb(s))
        refs[f"T{i}"] = tuple(round(c * 255) for c in hex_to_rgb(t))
    W, H = im.size
    px = im.load()

    pitch, b, N = geo["pitch"], geo["band_height"], geo["bands"]

    def candidates(y):
        u = y / SCALE - PAD
        i = int(u // pitch)
        if 0 <= i < N and (u - i * pitch) < b:
            return ("bg", "A", f"S{i}", f"T{i}")
        return ("bg", "A")

    def cls(x, y):
        c = px[x, y]
        best, bd = None, 1e9
        for k in candidates(y):
            r = refs[k]
            d = sum((a - b_) ** 2 for a, b_ in zip(c, r))
            if d < bd:
                best, bd = k, d
        return best, bd

    return im, cls, W, H


def runs_in_row(cls, y, W, min_run=3):
    """Runs of classified colour along a pixel row. Runs narrower than min_run
    pixels are anti-aliasing at a boundary and are merged into the previous run."""
    raw = []
    cur, start = None, 0
    for x in range(W):
        k, d = cls(x, y)
        if k != cur:
            if cur is not None:
                raw.append([cur, start, x])
            cur, start = k, x
    raw.append([cur, start, W])
    out = []
    for r in raw:
        if out and (r[2] - r[1] < min_run or r[0] == out[-1][0]):
            out[-1][2] = r[2]
        else:
            out.append(r)
    # merge again in case removing a sliver made two equal neighbours adjacent
    merged = []
    for r in out:
        if merged and merged[-1][0] == r[0]:
            merged[-1][2] = r[2]
        else:
            merged.append(r)
    return merged


def to_units(px_):
    return px_ / SCALE


def main():
    pal = meta["palette"]
    im, cls, W, H = classify_image("vh.svg", pal, "verify-vh")
    yrow = lambda yu: int(round((yu + PAD) * SCALE))
    pitch, b, N = geo["pitch"], geo["band_height"], geo["bands"]
    report = {"rows": {}}

    # --- edge slopes from the raster (top-band centre vs a row lower down) ---
    def edges(yu):
        r = [x for x in runs_in_row(cls, yrow(yu), W) if x[0] != "bg"]
        return r

    ya, yb = b / 2, pitch + b / 2  # band 0 and band 1 centres (both above the V vertex)
    ra, rb = edges(ya), edges(yb)
    seq_a = [k[0][0] for k in ra]
    # boundaries: [outer-left, anchor-inner, left-inner, mid-left, mid-right, right-left, outer-right]
    def bounds(r):
        return [r[0][1], r[1][1], r[2][1], r[3][1], r[4][1], r[5][1], r[5][2]]
    ba, bb = bounds(ra), bounds(rb)
    dy = (yb - ya)
    slopes = [to_units(bb[i] - ba[i]) / dy for i in range(7)]
    m_meas = sum(slopes[0:3]) / 3
    k_meas = -sum(slopes[3:7]) / 4
    report["band0_sequence"] = seq_a
    report["slopes_measured"] = {"left_edges": [round(s, 4) for s in slopes[0:3]],
                                 "forward_edges": [round(-s, 4) for s in slopes[3:7]],
                                 "m": round(m_meas, 4), "k": round(k_meas, 4)}

    # --- perpendicular widths, averaged over the rows of bands 0 and 1 ---
    acc = {"left": [], "anchor": [], "mid": [], "right": [], "vgap": [], "hgap": []}
    for band in (0, 1):
        for yy in range(yrow(band * pitch + 3), yrow(band * pitch + b - 3)):
            r = [x for x in runs_in_row(cls, yy, W) if x[0] != "bg"]
            if len(r) != 6:
                continue
            bd = [r[0][1], r[1][1], r[2][1], r[3][1], r[4][1], r[5][1], r[5][2]]
            acc["anchor"].append(to_units(bd[1] - bd[0]))
            acc["left"].append(to_units(bd[2] - bd[0]))
            acc["vgap"].append(to_units(bd[3] - bd[2]))
            acc["mid"].append(to_units(bd[4] - bd[3]))
            acc["hgap"].append(to_units(bd[5] - bd[4]))
            acc["right"].append(to_units(bd[6] - bd[5]))
    avg = {k: sum(v) / len(v) for k, v in acc.items()}
    nm, nk = math.sqrt(1 + m_meas ** 2), math.sqrt(1 + k_meas ** 2)
    perp = {"left": avg["left"] / nm, "middle": avg["mid"] / nk, "right": avg["right"] / nk,
            "anchor": avg["anchor"] / nm}
    report["horizontal_widths_measured"] = {k: round(v, 3) for k, v in avg.items()}
    report["perpendicular_widths_measured"] = {k: round(v, 3) for k, v in perp.items()}
    report["anchor_ratio_measured"] = round(avg["anchor"] / avg["left"], 4)
    report["rows_used"] = len(acc["left"])

    # --- anchor continuity + separators, every pixel row of the mark ---
    y_top, y_bot = yrow(0), yrow(geo["height"])
    corner = int(12 * SCALE)  # skip rows inside the rounded outer corners
    anchor_w, gaps, sep_ok, sep_rows, inside_white = [], 0, 0, 0, 0
    sep_ranges = [(yrow(i * pitch + b) + 2, yrow((i + 1) * pitch) - 2) for i in range(N - 1)]
    for yy in range(y_top + corner, y_bot - corner):
        r = runs_in_row(cls, yy, W)
        nonbg = [x for x in r if x[0] != "bg"]
        if not nonbg or nonbg[0][0] != "A":
            gaps += 1
            continue
        anchor_w.append(to_units(nonbg[0][2] - nonbg[0][1]))
        in_sep = any(a <= yy <= c for a, c in sep_ranges)
        if in_sep:
            sep_rows += 1
            # after the anchor, the row should be background to the right edge
            after = [x for x in r if x[1] >= nonbg[0][2]]
            if after and after[0][0] == "bg" and all(x[0] == "bg" for x in after):
                sep_ok += 1
        else:
            # inside a band: no background between the anchor and the outer right edge
            last = nonbg[-1][2]
            inside_white += sum(1 for x in r if x[0] == "bg" and nonbg[0][1] < x[1] < last)
    # anchor width varies with y only through the slant; compare horizontal width
    report["anchor_rows_checked"] = len(anchor_w)
    report["anchor_rows_missing"] = gaps
    report["anchor_horizontal_min_max"] = [round(min(anchor_w), 3), round(max(anchor_w), 3)]
    report["separator_rows"] = sep_rows
    report["separator_rows_background_after_anchor"] = sep_ok
    report["white_runs_inside_bands"] = inside_white

    # anchor colour constancy: all pixels classified A have identical RGB except AA edges
    a_rgb = tuple(round(c * 255) for c in hex_to_rgb(pal["anchor"]))
    px = im.load()
    a_count = a_exact = 0
    for yy in range(y_top + corner, y_bot - corner, 2):
        r = runs_in_row(cls, yy, W)
        a = [x for x in r if x[0] == "A"][0]
        for x in range(a[1] + 2, a[2] - 2):
            a_count += 1
            a_exact += px[x, yy] == a_rgb
    report["anchor_pixels_sampled"] = a_count
    report["anchor_pixels_exact_colour"] = a_exact

    # --- band sequences, one row per band centre ---
    for i in range(N):
        yy = yrow(i * pitch + b / 2)
        r = [x[0] for x in runs_in_row(cls, yy, W) if x[0] != "bg"]
        report["rows"][f"band{i}"] = r

    # --- vector identity across the family ---
    def mono_paths(f):
        t = open(os.path.join(SUB, f)).read()
        m = re.search(r'<g id="[a-z0-9]+-monogram".*?-scid-anchor"[^>]*/>\s*</g>', t, re.S)
        clip = re.findall(r'<clipPath id="[a-z0-9]+-(envelope|counters)">(.*?)</clipPath>', t, re.S)
        body = m.group(0) + "".join(c[1] for c in clip)
        return re.sub(r'(id|clip-path|mask)="[^"]*"', "", re.sub(r'url\(#[a-z0-9]+-', "url(#", body))
    base = mono_paths("vh.svg")
    report["family_identical_monogram"] = {f: mono_paths(f) == base for f in ("did-vh.svg", "did-webvh.svg")}
    for f in ("did-vh.svg", "did-webvh.svg"):
        t = open(os.path.join(SUB, f)).read()
        report.setdefault("monogram_transform", {})[f] = "transform" in re.search(r'<g id="[a-z0-9]+-monogram"[^>]*>', t).group(0)
        report.setdefault("labels", {})[f] = re.findall(r'aria-label="([^"]+)"', t)

    json.dump(report, open(os.path.join(SUB, "source", "verification.json"), "w"), indent=2)
    print(json.dumps(report, indent=2))


if __name__ == "__main__":
    main()
