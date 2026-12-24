# Verifiable History — Visual Identity

**Design specification v0.1 | 2026-12-06**

## 1. Design intent

Create a simple, distinctive and enduring visual identity for Verifiable History (VH), did:vh and did:webvh. This fresh exploration is independent of the earlier logo competition.

Express a consistent self-certifying identifier (SCID), successive historical states and continuity. The logo is a conceptual metaphor, not a literal protocol diagram.

## 2. Base monogram geometry

- Construct a recognizable, integrated, forward-leaning VH with subtly rounded corners.
- All three principal diagonal letter strokes must have the same nominal width, measured perpendicular to their respective axes. Establish this geometry before adding the anchor or bands. Optical adjustments at junctions and terminals may be disclosed, but do not widen the left stroke for the anchor.
- Preserve recognizable V and H letterforms. Use evenly spaced horizontal bands representing historical states.

## 3. SCID anchor — mandatory

- The outer half of the left diagonal stroke of the V is a single constant solid fill from top to bottom.
- The inner half remains striped, using the same band colours as the other letter strokes.
- The SCID anchor occupies exactly 50% of the existing nominal left stroke width. It is **not an added stroke** and must not change the exterior silhouette or width of that stroke.
- No horizontal separator may interrupt the anchor. Do not use a gradient, multiple colours, transparency effects that vary its appearance by band, or an outline around the monogram in place of the solid anchor.

## 4. Historical bands and tinted negative space — mandatory

Every band begins at the inner edge of the constant SCID anchor and extends continuously to the outer right edge of the H. The letterforms are defined by the contrast between two tones within each band:

- Stronger colour wherever the band intersects the VH letterform geometry.
- Lighter tint of the same colour wherever the band intersects an internal negative space between the outer left and outer right boundaries of the mark.

For upper bands that intersect all three principal strokes, the cross-section reads:

`constant SCID | stronger | lighter | stronger | lighter | stronger`

For lower bands, apply the same letterform/intervening-space intersection rule wherever the V junction and H crossbar change the geometry. Fill **all** intervening negative spaces, including both gaps in the topmost band. The top band must not become a uniform solid cap.

Thin horizontal separators distinguish consecutive bands; these are separate from the tinted infill *within* a band. Separators must stop at the SCID anchor. Do not leave white gaps inside individual bands, use alternating light and dark whole rows, or fill outside the outer envelope. The resulting mark should feel like a single mosaic of connected historical elements while retaining a clearly recognizable VH.

## 5. Colour system and accessibility

Establish geometry first and demonstrate that it works in grayscale. Then develop a deliberate progressive top-to-bottom colour sequence. Each band's stronger and lighter sections should share a base hue. The anchor remains one constant colour independent of the progression. The previously explored blue-to-teal-to-green palette is not binding.

- Use luminance contrast, not hue alone, to distinguish letterforms from tinted infill.
- Evaluate grayscale, protanopia, deuteranopia and tritanopia; disclose the simulation method, results and limitations.
- Consider light and dark backgrounds, and a one-ink treatment using negative space or texture where necessary.
- Check reduced sizes and report actual legibility limitations rather than asserting untested compliance. The goal is accessible recognition; this is not a claim that every logo component is subject to a WCAG contrast threshold.

## 6. Visual identity family

- **VH:** standalone monogram without enclosure.
- **did:vh:** same monogram within a simple graphical form suggesting an identifier. The enclosure is open to exploration; it need not imply a physical identity card.
- **did:webvh:** same monogram within a recognizable representation of the World Wide Web, such as a simplified globe.

All full-size marks must reuse the same base monogram geometry. Use exact lowercase DID method labels. Small-format marks may simplify the band count or enclosures while preserving the recognizable identity.

## 7. Open design variables

Band count, precise angles, proportions, corner radii, separator thickness, colour values, enclosure designs and responsive variants remain open. Six bands is a possible starting point, not a requirement. Prefer elegance and clarity over unnecessary literalism.

## 8. Development sequence

1. Establish precise equal-width geometry and the embedded half-stroke anchor.
2. Add continuous bands with complete tinted infill.
3. Validate grayscale before refining the progressive colour palette.
4. Develop the identifier and web enclosures.
5. Test reduced-size and one-ink treatments.
6. Produce inspectable SVG assets and document deviations.

## 9. Acceptance checks

Equal principal stroke widths; constant uninterrupted half-width SCID; continuous bands; lighter infill in every internal gap including the top; progressive colour sequence; recognizable grayscale VH; shared geometry across the family; correct DID names. The written specification takes precedence over all illustrative reference images.
