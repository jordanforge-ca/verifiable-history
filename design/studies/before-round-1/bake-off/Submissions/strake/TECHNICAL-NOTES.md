# Strake: technical notes

These notes are separate from the design rationale and are not counted in its 300-word limit. Every value here comes from the construction parameters or from re-measuring the delivered SVG files (`geometry-verification.json`). Nothing here is estimated from a raster.

## 1. File inventory

| File | Purpose |
|---|---|
| `vh.svg`, `did-vh.svg`, `did-webvh.svg` | Editable full-size full-colour masters (transparent background) |
| `vh-grayscale.svg` | Grayscale standalone VH (each colour mapped to its own relative luminance) |
| `comparison-sheet.png` | All three marks at comparable size on white |
| `small-size-previews.png`, `small/` | 16, 24 and 32 px small-format masters (SVG and PNG), light and dark |
| `svg/` | Variants: `*-on-dark`, `*-grayscale`, `*-one-ink` (hatched infill), `vh-one-ink-knockout`, and `*-nolabel` enclosures |
| `png/` | 1600 px renders of each variant, plus the construction diagram |
| `construction.svg` | Annotated construction diagram (widths, angles, bands, anchor) |
| `accessibility-evidence.png` | Grayscale and colour-vision simulations, the contrast table, reduced sizes and one-ink |
| `board.png` | Presentation board, 3840 × 2160 |
| `geometry-verification.json` | Machine-readable measurements and checks |

SVG structure: in each mark, `g#vh-monogram` contains `g#historical-bands`, which holds `g#band-1` to `g#band-6`. Each band group has a `path#band-n-infill` (lighter) and a `path#band-n-letterform` (stronger). `path#scid-anchor` comes last. Enclosures are in `g#enclosure` (`tag-outline`, `tag-eyelet`, `globe-outline`, `globe-graticule`). Labels are in `g#label` (`label-prefix` "did:" and `label-method`). Every shape is a filled path with absolute coordinates in monogram units. There are no strokes, raster images, filters, masks, gradients, transparency effects or embedded fonts; labels are outlined. Each band's colour can be changed by editing one `fill` attribute.

## 2. Construction (units: nominal stroke width w = 100)

| Parameter | Value |
|---|---|
| Mark height | 300 (3w), six bands of 45 with 5 separators of 6 |
| Left stroke (V) angle | 10.000° from vertical, leaning back |
| Shared V/H stroke and H right stem | 20.489° from vertical, leaning forward (parallel) |
| Perpendicular width, all three diagonals | 100.000 |
| Horizontal widths | left 101.543; forward strokes 106.754 |
| SCID anchor | outer half of the left stroke: perpendicular 50.000, horizontal 50.771 |
| V notch width at the top edge | 138.600 |
| H counter | 106.754 horizontal, 100.000 perpendicular |
| Inner V vertex | y = 252, the centre line of separator 5/6 |
| Crossbar | y = 99–201, i.e. bands 3–4 (its edges fall on separator centre lines) |
| Envelope | top width 560.403, bottom width 395.403, corner radius 12 |
| Top-band cross-section (x) | anchor 0–50.8 · stronger 50.8–101.5 · lighter 101.5–240.1 · stronger 240.1–346.9 · lighter 346.9–453.6 · stronger 453.6–560.4 |

The order of construction was: (1) three strokes as parallelograms of equal perpendicular width; (2) the anchor, cut from the outer half of the left stroke; (3) the crossbar between the H stems; (4) the envelope from the left stroke's outer edge to the H's outer right edge; (5) the infill, which is the envelope minus the anchor minus the letterforms; (6) each band, which is the letterform and infill intersected with that band's rectangle. The geometry was checked in grayscale before any colour work.

## 3. Measurements taken from the delivered SVG

These were taken by parsing `vh.svg` independently of the construction code. Edge lines were fitted at y = 35 (band 1) and y = 90 (band 2), outside the corner-fillet zone.

| Stroke | Perpendicular width | Edge angles |
|---|---|---|
| V left stroke (anchor + striped half) | 100.000 | 10.000° / 10.000° |
| Shared V/H stroke | 100.000 | −20.489° / −20.489° |
| H right stroke | 100.000 | −20.489° / −20.489° |
| SCID anchor | 50.000 | — |
| Striped inner half | 50.000 | — |

- **Anchor ratio:** 0.5000. The anchor is a single contour from y = 0 to y = 300, with exactly one interval on every scanline. Its horizontal width is a constant 50.771, except inside the two 12-unit corner fillets. No band fill overlaps the anchor (overlap area 0.0000).
- **Band cross-sections at band mid-height:** bands 1, 2 and 5 read `SCID | stronger | lighter | stronger | lighter | stronger`. Bands 3, 4 and 6 read `SCID | stronger | lighter | stronger` (crossbar rows and the V junction row). The largest gap inside any band is 0.0005 units, which is a numerical artefact. Separators are 6.000 throughout.
- **Shared geometry:** the monogram path data, with fills ignored, has the same SHA-256 hash in `vh.svg`, `did-vh.svg`, `did-webvh.svg`, `vh-grayscale.svg` and the on-dark variants.

### Acceptance checks (self-assessment, with evidence)

| ID | Result | Evidence |
|---|---|---|
| A | Pass | 100.000 / 100.000 / 100.000 measured perpendicular widths |
| B | Pass | anchor 50.000 of 100.000, single contour, constant width, no separator, exterior silhouette unchanged |
| C | Pass | every band starts at the anchor's inner edge and ends on the H's outer edge; all internal gaps are tinted |
| D | Pass | the top band reads stronger/lighter/stronger/lighter/stronger after the SCID |
| E | Pass | separators are gaps in the band field only; the anchor is drawn as one path; the palette is a hue walk, not alternating light/dark rows |
| F | Pass | grayscale VH supplied; identical monogram geometry in all three marks; labels are exactly `did:vh` and `did:webvh` |

## 4. Palette

The colours were defined in OKLCH and converted to sRGB. The six bands step through hue in one direction (280° → 58°) while the lightness of the stronger tones rises slightly from top to bottom (L 0.47 → 0.54). Each lighter tint shares its band's hue (L 0.92, C 0.05).

| Band | Stronger | Lighter | On dark: stronger / lighter |
|---|---|---|---|
| 1 Indigo | `#4D47B6` | `#DFE2FE` | `#8D92F9` / `#2F3058` |
| 2 Violet | `#7B38A3` | `#EFDCFE` | `#BB82E3` / `#402A50` |
| 3 Magenta | `#9C2E7F` | `#FDD8EF` | `#DA76BB` / `#4D2641` |
| 4 Crimson | `#B02B53` | `#FFDADF` | `#EA728D` / `#53242E` |
| 5 Vermilion | `#B83621` | `#FEDCD4` | `#ED7761` / `#54261E` |
| 6 Ochre | `#A45803` | `#FEDDC6` | `#E2832D` / `#4F2B0A` |
| SCID anchor | `#0E172F` (light grounds) | — | `#F7F1E7` (dark grounds) |
| Label "did:" | `#5C6375` | — | `#9CA4B8` |
| Label method, enclosures | `#0E172F` | — | `#F7F1E7` |
| Dark ground used for testing | `#0A0F1D` | | |

## 5. Accessibility checks actually performed

1. **Luminance contrast, letterform vs infill** (WCAG 2 relative-luminance ratio). On light grounds: 5.69, 5.56, 5.22, 4.93, 4.57 and 4.12:1 for bands 1–6. On dark grounds: 4.37–4.52:1. These numbers are reported as evidence; they are not a claim that logo parts are subject to WCAG thresholds.
2. **Grayscale.** Every colour was mapped to its own relative luminance (`vh-grayscale.svg`, and row 2 of `accessibility-evidence.png`). Letterform and infill keep the contrast above, and the VH is recognisable.
3. **Colour-vision simulation.** Machado, Oliveira & Fernandes (2009) model at severity 100 (dichromat approximation) for protanopia, deuteranopia and tritanopia. It was applied to the rendered pixels of the whole family on light and dark grounds, and to the palette values. Minimum letterform/infill contrast after simulation: protan 4.65:1, deutan 3.86:1, tritan 4.07:1 (band 6 in each case). The progression stays ordered (blue to yellow-brown under protan/deutan). Limitations: these are simulations on an sRGB display model. The Machado tritan model is less well validated than the red-green models, and no observers with colour-vision deficiency were consulted.
4. **SCID distinctness.** The anchor-to-adjacent-stronger-tone ratio is 2.45–3.36:1 on light grounds and about 2.5:1 on dark. The anchor also differs in hue and is the only element not cut by separators. In one-ink it is separated by a knock-out seam (see 7).
5. **Reduced sizes** were rendered at 16, 24 and 32 px and inspected at actual pixels and at 8× (`small-size-previews.png`). Findings:
   - The VH stands alone legibly at 32 and 24 px.
   - At 16 px the VH silhouette and colour order survive, but the V notch is only about 1–2 px wide, so recognition is partial.
   - The enclosed marks at 16 px leave the monogram about 10 px wide, so the enclosure silhouette carries most of the recognition. The standalone VH is recommended below 24 px.
   - With full-size separators (6-band and 3-band versions), the V broke apart at 32 px and below, which is why the small-format masters drop them (see 7).
6. **Light and dark grounds**: there are dedicated on-dark variants. The plain light-ground master should not be placed on dark grounds, because its ink anchor would merge into the background.
7. **One-ink**: the infill becomes a forward-leaning hatch (line 4.5, pitch 14, about 32 % coverage) or is omitted (knockout variant). Separators remain gaps.

Not performed: print or press proofs, physical-size print legibility, user testing, or any automated legibility metric beyond those listed.

## 6. Deviations, optical adjustments and unverified items

- **Corner rounding:** the four envelope corners are filleted at radius 12, which slightly trims the extreme top-left and bottom-left corners of the anchor. The anchor's width is constant everywhere else.
- **Crossbar:** its visible thickness is 96, made of two bands plus one separator, with the edges hidden in separators, against the 100 diagonal width. The equal-width rule covers the three diagonals; the crossbar is horizontal.
- **Inner V vertex** lies on the centre line of separator 5/6. The notch tip in band 5 therefore narrows to about 1.6 units at the band's lower edge, which is the natural tip of the V.
- **Small-format masters (≤ 32 px):** these use 3 bands with no separators. The crossbar becomes the middle band (y 100–200), and the corner radius scales up to about 0.6 px. Enclosure line weights are set for the pixel size (1.0–1.6 px), the globe drops its elliptical meridians, and the tag eyelet becomes a dot. Band and anchor geometry (angles, widths, 50 % anchor) are otherwise identical to the master. Separators were dropped because they broke the V at these sizes in testing.
- **One-ink seam:** in the one-ink files only, a 6-unit knock-out runs along the field side of the anchor's inner edge. The striped half therefore shows 44 of its 50 units there, and the anchor itself is unchanged.
- **Infill on white:** the lightest tints are about 1.2–1.3:1 against white, so on white grounds the envelope edge is faint where it borders a counter. Recognition is carried by the letterforms (4.1–5.7:1). If a firmer silhouette is needed, the tints can be deepened by editing the fills; that version has not been tested.
- **Labels** are outlined from an OFL typeface (see `RIGHTS-AND-LICENSING.md`). There has been no optical kerning beyond the monospaced advances.
- **Not verified:** reproduction on physical media; behaviour in every third-party SVG editor (the files use only `path`, `g`, `rect`, `title` and `desc`, so broad compatibility is expected but untested).
