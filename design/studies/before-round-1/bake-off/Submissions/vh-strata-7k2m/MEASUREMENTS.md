# Measurements, palette, accessibility and deviations — vh-strata-7k2m r1

Units are SVG user units in the monogram's own coordinate system, which is the same in all three full-size files. In that system the outer envelope is 236 tall, and y grows downward.

## 1. Construction (by design)

| Parameter | Value |
|---|---|
| Bands | 5 visible bands of 44, with separators of 4 (pitch 48). Total height 236 |
| Principal stroke width, measured perpendicular to each stroke | **W = 84** for all three strokes. That is 1.75 × the band pitch |
| V left stroke (`\`) | slope 0.32 (17.745° from vertical); horizontal width W·√(1+0.32²) = 88.196 |
| Shared V-right / H-left stroke (`/`) | slope 0.28 (15.642°); horizontal width W·√(1+0.28²) = 87.231 |
| H right stroke (`/`) | slope 0.28 (15.642°); horizontal width 87.231 |
| SCID anchor | strip between the outer edge x = 0.32·y and the parallel line x = 0.32·y + 44.098. Perpendicular width **42 = W/2**. Ratio **0.500** |
| H counter | horizontal width 87.231, equal to the horizontal stroke width |
| H crossbar | y = 94 → 142. These are separator centrelines 1 and 2, so the crossbar is exactly the middle band |
| V vertex | y = 142, on separator centreline 2 |
| Overall | 435.1 × 236 before corner rounding, measured on the envelope polygon |
| Corner radii | outer envelope 10; H counter corners 5; V counter tip 3 |
| Lower-counter clearance | the lower H counter's left edge stays 0.354 × 87.231 = 30.9 units to the right of the V-left stroke's inner edge at the baseline, so it never cuts the left stroke. The generator asserts this (alpha = 0.647 < 1) |

The anchor is not a separate stroke. The left stroke's full width exists in the letterform layer, and the anchor is painted over its outer half inside the same envelope clip. The outer silhouette is therefore the envelope alone.

The H's left leg below the V vertex merges with the V-left stroke. The shared stroke's left edge in that area is internal: both sides are letterform, so no edge is visible. This is the only place where two principal strokes overlap.

## 2. Measured from the rendered SVG (actually performed)

`source/verify.py` renders `vh.svg` at 4× with headless Google Chrome. It assigns every pixel to the nearest palette colour, restricted to that row's band colours plus anchor and background, and then measures runs. Results are in `source/verification.json`.

| Check | Result |
|---|---|
| Edge slopes measured from the raster (band 0 vs band 1 centre rows) | left edges 0.3229 / 0.3177 / 0.3177 (mean 0.3194); forward edges 0.2812 / 0.2812 / 0.2760 / 0.2812 (mean 0.2799) |
| Perpendicular widths (304 pixel rows in bands 1–2, mean) | left **83.74**, middle **83.99**, right **83.88**. Design value 84. The spread of 0.25 equals one pixel at 4× |
| Anchor perpendicular width | **41.74**. Measured anchor/left-stroke ratio **0.498**. Design 0.500 |
| Anchor present in every pixel row (corner rows excluded) | 848 / 848 rows; 0 missing |
| Anchor horizontal width over the full height | 44.00 – 44.25 (design 44.098) |
| Anchor colour constancy | 73 035 / 73 035 sampled interior anchor pixels are exactly #13122C |
| Separators stop at the anchor | 52 / 52 separator pixel rows are background from the anchor's inner edge to the right edge, and anchor-coloured before it |
| Background inside any band | 0 runs |
| Band cross-sections (centre row of each band) | 1: A·S·T·S·T·S — 2: A·S·T·S·T·S — 3: A·S·T(V tip)·S — 4: A·S·T·S — 5: A·S·T·S |
| Family geometry | The monogram group and clip-path data in `did-vh.svg` and `did-webvh.svg` are byte-identical to `vh.svg` once id prefixes are removed. No transform is applied to the monogram in any of the three |
| Labels | `did:vh` and `did:webvh`, lowercase (aria-label checked) |

Rounded corners: the outer fillet (r = 10) trims the anchor and the right stroke only at the four envelope corners. This is the "subtly rounded corners" requirement, and it is the same silhouette rounding the full stroke would have.

## 3. Palette

Defined in OKLCH in `source/build.py` and converted to sRGB. Gamut clipping, where needed, reduces chroma only.

| Element | OKLCH (L, C, h) | sRGB |
|---|---|---|
| SCID anchor, enclosure lines, labels | 0.20, 0.05, 282 | `#13122C` |
| Band 1 (genesis), stronger / lighter | 0.46, 0.165, 300 / 0.94, 0.048, 300 | `#6839A4` / `#EEE7FE` |
| Band 2 | 0.475, 0.165, 280 / 0.94, 0.048, 280 | `#4E4AB5` / `#E7EAFE` |
| Band 3 | 0.49, 0.155, 259 / 0.94, 0.048, 259 | `#215CB6` / `#E0ECFE` |
| Band 4 | 0.505, 0.14, 238 / 0.94, 0.048, 238 | `#006C9D` / `#D8EFFF` |
| Band 5 (latest) | 0.52, 0.125, 217 / 0.94, 0.048, 217 | `#09758B` / `#CBF3FF` |
| Dark background (preview) | 0.20, 0.03, 275 | `#121524` |
| Anchor and ink on dark | 0.97, 0.012, 282 | `#F3F4FD` |
| Grayscale | anchor `#161616`; stronger `#525252` `#585858` `#5D5D5D` `#636363` `#696969`; lighter `#E8E8E8` | |
| One-ink | `#1A1A2E`, with the infill as a 2-dot / 8-unit screen (about 24 % coverage) | |

Small formats use bands 1, 3 and 5 of the same palette.

## 4. Accessibility checks (actually performed)

**Contrast between the stronger and lighter tones within each band.** This is the WCAG 2.x contrast-ratio formula, computed from the hex values. Simulated values come from the same CVD transforms as the image sheet.

| Band | Normal | Grayscale (luminance) | Protanopia | Deuteranopia | Tritanopia | Stronger vs anchor |
|---|---|---|---|---|---|---|
| 1 | 6.46 | 6.39 | 6.32 | 6.39 | 6.22 | 2.36 |
| 2 | 5.92 | 5.97 | 5.44 | 5.99 | 5.70 | 2.58 |
| 3 | 5.38 | 5.36 | 4.87 | 5.72 | 4.76 | 2.84 |
| 4 | 4.88 | 4.86 | 4.50 | 5.17 | 4.46 | 3.16 |
| 5 | 4.53 | 4.51 | 4.27 | 4.71 | 4.24 | 3.41 |

- In the grayscale palette the stronger/lighter contrast runs from 6.38 to 4.48 and the stronger/anchor contrast from 2.32 to 3.30.
- The anchor against white is 18.25:1. The pale anchor against the dark preview background is 16.55:1.
- The anchor against the band 1 stronger tone stays at 2.36–2.45 under every simulation. This is the weakest pair, and it is the one where the anchor meets the top band. The anchor is also told apart by the separators stopping at it.
- The lighter tints against white are only about 1.24:1. On a white background the envelope's top edge above the counters is therefore implied rather than drawn. The letterforms do not depend on that edge.

**Image simulation** (`previews/cvd-simulation.png`). This uses the Machado, Oliveira & Fernandes (2009) matrices for protanopia, deuteranopia and tritanopia at severity 1.0, applied in linear sRGB to Chrome renders of the three marks. Grayscale uses WCAG relative luminance. My visual assessment of the sheet:

- The VH letterforms, the V counter, both H counters, the anchor and the separators stay distinguishable in all five renderings.
- Under protan and deutan simulation, bands 1–3 collapse to similar blues. The top-to-bottom sequence then reads as a lightness/saturation step rather than a hue progression.
- Under tritan simulation, band 1 becomes a muted mauve-grey and bands 2–5 teal.

**Limitations.**

- Simulations approximate dichromacy on a standard display. They were not validated with people who have colour-vision deficiencies.
- No print proofs were made.
- The contrast figures are reported as evidence. They are not claims of compliance with a WCAG threshold, which the specification says does not strictly apply to logo parts.

## 5. Reduced sizes (actually rendered; see `previews/small-sizes.png`)

The small formats keep the same slopes, the same 1 : 1 stroke-to-counter proportions and the half-width anchor. They reduce the band count to 3: the middle band is the H crossbar and the V vertex sits on the lower separator. Band rows and separators are whole pixels. The diagonals cannot be hinted.

| Size | Monogram | Anchor | Observation (Chrome, 1×) |
|---|---|---|---|
| 32 px | 31.9 × 17 px, bands 5 px, separators 1 px, W = 6 | 3 px | Spine, three bands, V counter and both H counters are visible. The VH reads once the mark is known |
| 24 px | 21.2 × 11 px, bands 3 px, W = 4 | 2 px | Spine and bands are clear. The counters show as light cells and the V tip is about 1 px |
| 16 px | 15.8 × 8 px, bands 2 px, W = 3 | 1.5 px | Recognisable as the identity: a striped trapezoid with a dark spine. **The VH letters are not reliably legible** |

At 32 and 24 px the did:vh and did:webvh small marks keep a recognisable tag or globe; the globe is simplified to an outline plus two parallels. At 16 px the enclosed monogram is about 10 px wide and reduces to coloured stripes. **I do not recommend the enclosed marks at 16 px**; use the standalone VH there.

## 6. One-ink

`variants/vh-one-ink.svg` keeps the geometry. The letterform and anchor are solid ink, the intervening space is a dot screen, and the separators are knocked out.

Limitation: the anchor and the letterform share one ink. The anchor is identified only because it is unbroken: the separators begin at its inner edge, and that is what marks its width. I did not test the dot screen at small sizes or in print. A fine screen is likely to fill in at small sizes or on coarse print, and there a version with blank (unscreened) counters would be needed. That version would break the "no white gaps" rule by necessity, and it is not supplied.

## 7. Deviations and unverified items

- **Separators** are background-coloured gaps, not drawn white lines. On white they look white. On dark backgrounds they show the background, which I chose deliberately.
- **Dark-background variant** changes the anchor and ink to a pale constant (`#F3F4FD`). Within that variant the anchor is still one constant colour, independent of the band progression.
- **Small formats** use 3 bands rather than 5. They have their own pixel-aligned geometry with the same slopes and proportions, not a scaled copy of the master.
- **Optical adjustments: none.** Junctions and terminals are purely geometric, apart from the fillets listed above.
- **Not verified**: rendering in Illustrator, Inkscape or Figma. Only Chrome (headless, macOS) was used. Clip-path rendering in other tools is expected to match but was not tested.
- **Not verified**: print reproduction and reproduction at very large sizes.
