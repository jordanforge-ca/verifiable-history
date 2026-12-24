"""VH monogram geometry: one parametric construction shared by every asset.

Coordinate system: SVG user units, y grows downward, origin at the top-left
corner of the monogram's outer envelope (before corner rounding).

Construction (see MEASUREMENTS.md):
  * Three principal diagonal strokes, all of perpendicular width W.
      - V left stroke   ("\\"), slope m  (x grows m per unit of y downward)
      - shared V-right / H-left stroke ("/"), slope -k
      - H right stroke  ("/"), slope -k
  * Horizontal width of a stroke with slope s is W*sqrt(1+s^2), so the
    perpendicular widths are identical by construction even if m != k.
  * SCID anchor = outer half of the left stroke: the strip between the
    outer edge x = m*y and the parallel line x = m*y + WL/2.
  * N evenly spaced bands of height b separated by gaps of height s.
    Letterform features (H crossbar, V vertex) sit on separator centrelines,
    so the 6-band master and the 3-band small variant share one letterform.
"""
import math
from dataclasses import dataclass, field


def _fmt(v):
    s = f"{v:.3f}".rstrip("0").rstrip(".")
    return "0" if s in ("-0", "") else s


def P(x, y):
    return f"{_fmt(x)},{_fmt(y)}"


def fillet_path(pts, radii):
    """Closed polygon path with circular fillets of the given radius at each
    vertex (0 = sharp). Arcs are tangent to both adjacent edges."""
    n = len(pts)
    corners = []
    for i in range(n):
        px, py = pts[i]
        ax, ay = pts[i - 1]
        bx, by = pts[(i + 1) % n]
        r = radii[i]
        if r <= 0:
            corners.append(((px, py), (px, py), None))
            continue
        u1 = (ax - px, ay - py)
        u2 = (bx - px, by - py)
        l1 = math.hypot(*u1)
        l2 = math.hypot(*u2)
        u1 = (u1[0] / l1, u1[1] / l1)
        u2 = (u2[0] / l2, u2[1] / l2)
        ang = math.acos(max(-1.0, min(1.0, u1[0] * u2[0] + u1[1] * u2[1])))
        d = r / math.tan(ang / 2)
        assert d < min(l1, l2) * 0.5 + 1e-9, "fillet too large for edge"
        t1 = (px + u1[0] * d, py + u1[1] * d)
        t2 = (px + u2[0] * d, py + u2[1] * d)
        cross = (px - ax) * (by - py) - (py - ay) * (bx - px)
        sweep = 1 if cross > 0 else 0
        corners.append((t1, t2, (r, sweep)))
    out = [f"M{P(*corners[0][1])}"]
    for i in range(1, n + 1):
        t1, t2, arc = corners[i % n]
        out.append(f"L{P(*t1)}")
        if arc:
            r, sw = arc
            out.append(f"A{_fmt(r)},{_fmt(r)} 0 0 {sw} {P(*t2)}")
    out.append("Z")
    return " ".join(out)


def poly_path(pts):
    return "M" + " L".join(P(*p) for p in pts) + " Z"


@dataclass
class Geometry:
    bands: int = 6          # N
    b: float = 36.0         # visible band height
    s: float = 4.0          # separator height
    m: float = 0.34         # slope of V-left stroke (\)
    k: float = 0.30         # slope of the two forward-leaning strokes (/)
    w_bands: float = 2.0    # stroke width W = w_bands * band pitch
    g_ratio: float = 0.80   # H counter horizontal width / horizontal stroke width
    cross_top: int = 1      # crossbar top on separator centreline index (0-based)
    cross_bot: int = 3      # crossbar bottom on separator index; V vertex on same line
    r_out: float = 10.0     # outer envelope corner radius
    r_in: float = 5.0       # counter corner radius
    r_tip: float = 3.0      # V counter tip radius
    ext: float = 40.0       # how far construction shapes overrun the envelope

    def __post_init__(self):
        N, b, s = self.bands, self.b, self.s
        self.pitch = b + s
        self.H = N * b + (N - 1) * s
        self.W = self.w_bands * self.pitch
        self.WL = self.W * math.sqrt(1 + self.m ** 2)
        self.WK = self.W * math.sqrt(1 + self.k ** 2)
        self.G = self.g_ratio * self.WK
        sep = lambda j: (j + 1) * self.pitch - s / 2  # separator centreline j
        self.y1 = sep(self.cross_top)
        self.y2 = sep(self.cross_bot)
        self.yV = self.y2
        # x of the shared stroke's left edge at y = 0
        self.xm0 = self.xi(self.yV) + self.k * self.yV
        self.width = self.xr(0) + self.WK
        # integrity: lower H counter must not cut into the V-left stroke
        alpha = (self.m + self.k) * (self.H - self.yV) / self.WK
        assert alpha < 1, f"lower counter would cut the left stroke (alpha={alpha:.3f})"
        self.alpha = alpha

    # edge lines -----------------------------------------------------------
    def xo(self, y):   # outer edge of V-left stroke (= outer edge of anchor)
        return self.m * y

    def xa(self, y):   # inner edge of anchor (half the left stroke)
        return self.m * y + self.WL / 2

    def xi(self, y):   # inner edge of V-left stroke
        return self.m * y + self.WL

    def xm(self, y):   # left edge of shared V-right / H-left stroke
        return self.xm0 - self.k * y

    def xmr(self, y):  # right edge of shared stroke
        return self.xm(y) + self.WK

    def xr(self, y):   # left edge of H-right stroke
        return self.xmr(y) + self.G

    def xro(self, y):  # outer right edge
        return self.xr(y) + self.WK

    # band rows -------------------------------------------------------------
    def band_rows(self):
        return [(i * self.pitch, i * self.pitch + self.b) for i in range(self.bands)]

    # shapes ----------------------------------------------------------------
    def envelope_pts(self):
        H = self.H
        return [(self.xo(0), 0), (self.xro(0), 0), (self.xro(H), H), (self.xo(H), H)]

    def envelope(self):
        return fillet_path(self.envelope_pts(), [self.r_out] * 4)

    def envelope_offset(self, d):
        """Envelope grown outward by d (sharp corners, for masks)."""
        H = self.H
        cl = d * math.sqrt(1 + self.m ** 2)
        cr = d * math.sqrt(1 + self.k ** 2)
        # left edge x = m*y - cl ; right edge x = xro(y) + cr ; top -d ; bottom H+d
        return [(self.xo(-d) - cl, -d), (self.xro(-d) + cr, -d),
                (self.xro(H + d) + cr, H + d), (self.xo(H + d) - cl, H + d)]

    def counter_v(self):
        e = self.ext
        pts = [(self.xi(-e), -e), (self.xm(-e), -e), (self.xi(self.yV), self.yV)]
        return fillet_path(pts, [0, 0, self.r_tip])

    def counter_hu(self):
        e, y1 = self.ext, self.y1
        pts = [(self.xmr(-e), -e), (self.xr(-e), -e), (self.xr(y1), y1), (self.xmr(y1), y1)]
        return fillet_path(pts, [0, 0, self.r_in, self.r_in])

    def counter_hl(self):
        e, y2, H = self.ext, self.y2, self.H
        pts = [(self.xmr(y2), y2), (self.xr(y2), y2), (self.xr(H + e), H + e), (self.xmr(H + e), H + e)]
        return fillet_path(pts, [self.r_in, self.r_in, 0, 0])

    def anchor(self):
        e, H = self.ext, self.H
        pts = [(self.xo(-e) - e, -e), (self.xa(-e), -e), (self.xa(H + e), H + e), (self.xo(H + e) - e, H + e)]
        return poly_path(pts)

    def summary(self):
        return {
            "bands": self.bands, "band_height": self.b, "separator": self.s,
            "pitch": self.pitch, "height": self.H, "width": round(self.width, 3),
            "stroke_width_perpendicular": self.W,
            "slope_left": self.m, "slope_right": self.k,
            "angle_left_deg": round(math.degrees(math.atan(self.m)), 3),
            "angle_right_deg": round(math.degrees(math.atan(self.k)), 3),
            "horizontal_width_left": round(self.WL, 3),
            "horizontal_width_forward": round(self.WK, 3),
            "anchor_horizontal": round(self.WL / 2, 3),
            "anchor_perpendicular": self.W / 2,
            "H_counter_horizontal": round(self.G, 3),
            "crossbar_y": (self.y1, self.y2), "vertex_y": self.yV,
            "alpha": round(self.alpha, 4),
        }
