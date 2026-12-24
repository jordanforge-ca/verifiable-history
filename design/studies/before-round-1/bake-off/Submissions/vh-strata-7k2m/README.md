# Submission vh-strata-7k2m — revision r1

Specification: DESIGN-SPECIFICATION.md v0.1 (2026-12-06).

## Design rationale

**Concept.** The mark reads as a ledger: five horizontal states stacked from genesis (top) to the latest entry (bottom), as a DID log is appended. One solid spine, the SCID, runs through every state unchanged.

**Geometry.** Three diagonal strokes share one perpendicular width, W = 84. The V's right stroke is also the H's left stem, giving an integrated, forward-leaning ligature inside one trapezoidal envelope. Key edges fall on the band grid: the H crossbar is exactly the middle band, and the V vertex sits on a separator centreline with the crossbar's lower edge. Corners have small fillets (10 outside, 5 at counters, 3 at the V tip).

**SCID.** The anchor is the outer half of the existing left stroke (W/2 = 42). It is one fill from top to bottom, with no separators, gradient or outline. Nothing is added, so the silhouette is unchanged.

**Continuity.** Each band runs from the anchor's inner edge to the H's outer edge. Within a band, the letterform takes the stronger tone and every enclosed space a lighter tint of the same hue, including both top-band gaps. Separators are background-coloured gaps that stop at the anchor, so they adapt to any background.

**Colour.** The bands move from violet through indigo and blue to teal. They were tuned in OKLCH so that lightness, not hue, carries the letterform/infill contrast in every band. The anchor and all enclosures and labels use one constant near-black indigo ink. On dark backgrounds only that ink switches to a pale constant.

**Enclosures.** did:vh uses an identifier tag with an eyelet; its chevron edges run parallel to the anchor and the forward strokes. did:webvh uses a simplified globe whose lines stop short of the monogram. The labels are original monoline lettering, at the enclosures' line weight.

---

*The sections below are not part of the 300-word rationale.*

## Files

| Path | Content |
|---|---|
| `vh.svg`, `did-vh.svg`, `did-webvh.svg` | Full-size marks, full colour, editable SVG |
| `vh-grayscale.svg` | Standalone VH in grayscale |
| `previews/comparison-sheet.png` | All three marks at comparable size on white |
| `previews/grayscale-sheet.png` | Family in grayscale |
| `previews/cvd-simulation.png` | Normal, grayscale, protanopia, deuteranopia, tritanopia |
| `previews/small-sizes.png` | 32, 24 and 16 px renders (1x and 8x enlarged) |
| `previews/one-ink.png`, `variants/vh-one-ink.svg` | One-ink treatment (dot-screen infill) |
| `previews/dark-background-sheet.png`, `variants/*-on-dark.svg` | Dark-background treatment |
| `variants/did-*-grayscale.svg` | Grayscale enclosures |
| `small/*.svg` | Small-format marks (3 bands, pixel-aligned rows) |
| `construction/vh-construction.svg`, `previews/construction.png` | Construction drawing with measured widths |
| `MEASUREMENTS.md` | Stroke widths, anchor ratio, palette, accessibility checks, deviations |
| `PROVENANCE.md` | Tools, assets, rights and licensing |
| `source/` | Generator, verification scripts and their JSON output |

## SVG structure (all three full-size marks)

```
<clipPath id="*-envelope">        rounded trapezoid: the only outer silhouette
<clipPath id="*-counters">        V counter, upper and lower H counters
<g id="*-monogram" clip-path=envelope>
  <g id="*-letterform-bands">       5 band rows, stronger colour
  <g id="*-tinted-negative-space"   5 band rows, lighter tint, clipped to counters
  <path id="*-scid-anchor">         one solid fill, outer half of the left stroke
```

To recolour, change the five `fill` values in each band group and the single anchor fill. To regenerate everything, run `python3 source/build.py .` from this folder.
