"""Original monoline lowercase glyphs for the DID method labels.

Drawn here from circles and straight lines (no font file is used), so the
labels carry no third-party typeface licence. Units: x-height = 100,
ascender = 150, stroke = T, round caps and joins. y grows downward with the
baseline at y = 0 (letters extend into negative y).
"""
import math

X = 100.0
A = 150.0
T = 20.0
h = T / 2
R = (X - T) / 2          # bowl centreline radius
GAP = 24.0               # space between glyph extents


def _p(x, y):
    return f"{x:.2f},{-y:.2f}".replace(".00", "")


def _circle(cx, cy, r):
    return (f"M{_p(cx - r, cy)} A{r:.2f},{r:.2f} 0 1 0 {_p(cx + r, cy)} "
            f"A{r:.2f},{r:.2f} 0 1 0 {_p(cx - r, cy)}")


def g_d(x):
    cx = x + h + R
    return [_circle(cx, X / 2, R), f"M{_p(cx + R, h)} L{_p(cx + R, A - h)}"], [], 2 * R + T


def g_b(x):
    cx = x + h + R
    return [_circle(cx, X / 2, R), f"M{_p(x + h, h)} L{_p(x + h, A - h)}"], [], 2 * R + T


def g_i(x):
    return [f"M{_p(x + h, h)} L{_p(x + h, X - h)}"], [(x + h, X + 32, T * 0.62)], T


def g_colon(x):
    r = T * 0.62
    return [], [(x + r, r, r), (x + r, X - r, r)], 2 * r


def g_v(x, w=92):
    return [f"M{_p(x + h, X - h)} L{_p(x + w / 2, h)} L{_p(x + w - h, X - h)}"], [], w


def g_w(x, w=150):
    q = w / 4
    return [f"M{_p(x + h, X - h)} L{_p(x + q, h)} L{_p(x + 2 * q, X - h)} "
            f"L{_p(x + 3 * q, h)} L{_p(x + w - h, X - h)}"], [], w


def g_h(x):
    r2 = (X / 2 + 4) - h  # shoulder radius
    r2 = 38.0
    cy = X - h - r2
    x0 = x + h
    x1 = x0 + 2 * r2
    return [f"M{_p(x0, h)} L{_p(x0, A - h)}",
            f"M{_p(x0, cy)} A{r2:.2f},{r2:.2f} 0 0 1 {_p(x1, cy)} L{_p(x1, h)}"], [], 2 * r2 + T


def g_e(x):
    cx = x + h + R
    cy = X / 2
    a = math.radians(-42)
    ex, ey = cx + R * math.cos(a), cy + R * math.sin(a)
    # bar from left of bowl to right, then arc counter-clockwise (visually) round to lower right
    return [f"M{_p(cx - R, cy)} L{_p(cx + R, cy)} A{R:.2f},{R:.2f} 0 1 0 {_p(ex, ey)}"], [], 2 * R + T


GLYPHS = {"d": g_d, "b": g_b, "i": g_i, ":": g_colon, "v": g_v, "w": g_w, "h": g_h, "e": g_e}


def label(text):
    """Return (stroke_path_d, dots[(cx,cy,r)], width) in glyph units."""
    x = 0.0
    paths, dots = [], []
    for i, ch in enumerate(text):
        ps, ds, w = GLYPHS[ch](x)
        paths += ps
        dots += [(cx, -cy, r) for cx, cy, r in ds]
        x += w + (GAP if i < len(text) - 1 else 0)
        if ch == ":" or (i + 1 < len(text) and text[i + 1] == ":"):
            x += 6  # a little extra air around the colon
    return " ".join(paths), dots, x


def label_svg(text, colour, scale, x, y, pid):
    """SVG group: label with baseline at (x, y), x-height = 100*scale."""
    d, dots, w = label(text)
    dot_svg = "".join(f'<circle cx="{cx:.2f}" cy="{cy:.2f}" r="{r:.2f}"/>' for cx, cy, r in dots)
    return (f'<g id="{pid}" transform="translate({x:.3f},{y:.3f}) scale({scale:.5f})" aria-label="{text}">'
            f'<path d="{d}" fill="none" stroke="{colour}" stroke-width="{T}" stroke-linecap="round" stroke-linejoin="round"/>'
            f'<g fill="{colour}">{dot_svg}</g></g>'), w * scale
