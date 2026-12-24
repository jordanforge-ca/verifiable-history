"""Render the VH monogram from a Geometry and a palette."""
from geometry import Geometry, P, _fmt


def monogram(g: Geometry, pal: dict, pid: str = "vh", knockout=False,
             tint_fill_override=None):
    """Return (defs, body) SVG fragments.

    pal keys: anchor, strong[list N], tint[list N]
    Layer order inside the envelope clip:
      1 strong band rows (full width)  -> letterform colour
      2 tint band rows clipped to the three counters -> negative-space tint
      3 SCID anchor, one solid fill, top to bottom, drawn last
    Separators are the gaps between band rows (they show the background) and
    are covered by the anchor, so they stop at the anchor's inner edge.
    """
    x0 = -g.ext
    x1 = g.width + g.ext
    defs = f"""
    <clipPath id="{pid}-envelope"><path d="{g.envelope()}"/></clipPath>
    <clipPath id="{pid}-counters">
      <path id="{pid}-counter-v" d="{g.counter_v()}"/>
      <path id="{pid}-counter-h-upper" d="{g.counter_hu()}"/>
      <path id="{pid}-counter-h-lower" d="{g.counter_hl()}"/>
    </clipPath>"""
    strong_attr = ""
    if knockout:  # letterform layer = envelope minus counters (needed when the infill is not opaque)
        defs += f"""
    <mask id="{pid}-letterform" maskUnits="userSpaceOnUse" x="{_fmt(x0)}" y="{_fmt(-g.ext)}" width="{_fmt(x1 - x0)}" height="{_fmt(g.H + 2 * g.ext)}">
      <rect x="{_fmt(x0)}" y="{_fmt(-g.ext)}" width="{_fmt(x1 - x0)}" height="{_fmt(g.H + 2 * g.ext)}" fill="#fff"/>
      <path d="{g.counter_v()}" fill="#000"/><path d="{g.counter_hu()}" fill="#000"/><path d="{g.counter_hl()}" fill="#000"/>
    </mask>"""
        strong_attr = f' mask="url(#{pid}-letterform)"'
    rows = g.band_rows()
    strong = "\n".join(
        f'        <rect x="{_fmt(x0)}" y="{_fmt(y0)}" width="{_fmt(x1 - x0)}" height="{_fmt(y1 - y0)}" fill="{pal["strong"][i]}"/>'
        for i, (y0, y1) in enumerate(rows))
    tints = "\n".join(
        f'        <rect x="{_fmt(x0)}" y="{_fmt(y0)}" width="{_fmt(x1 - x0)}" height="{_fmt(y1 - y0)}" fill="{tint_fill_override or pal["tint"][i]}"/>'
        for i, (y0, y1) in enumerate(rows))
    body = f"""
    <g id="{pid}-monogram" clip-path="url(#{pid}-envelope)">
      <g id="{pid}-letterform-bands"{strong_attr}>
{strong}
      </g>
      <g id="{pid}-tinted-negative-space" clip-path="url(#{pid}-counters)">
{tints}
      </g>
      <path id="{pid}-scid-anchor" d="{g.anchor()}" fill="{pal['anchor']}"/>
    </g>"""
    return defs, body


def standalone(g, pal, pad=24, pid="vh", title="VH — Verifiable History", extra_defs=""):
    d, b = monogram(g, pal, pid)
    W = g.width + 2 * pad
    H = g.H + 2 * pad
    return f"""<svg xmlns="http://www.w3.org/2000/svg" viewBox="{_fmt(-pad)} {_fmt(-pad)} {_fmt(W)} {_fmt(H)}" width="{_fmt(W)}" height="{_fmt(H)}">
  <title>{title}</title>
  <defs>{d}{extra_defs}
  </defs>{b}
</svg>
"""
