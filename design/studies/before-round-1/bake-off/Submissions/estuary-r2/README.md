# Verifiable History (VH): Round 2 submission

This submission has three distinct concepts, one for each track in the v0.2 brief. Each track is a single primary concept, presented first as a standalone VH monogram. The did:vh and did:webvh family extensions follow, as optional additions built on the same mark.

| Track | Concept | Folder |
|---|---|---|
| 1 · Refinement | **Lamina** | `1-refinement-lamina/` |
| 2 · Reinterpretation | **Heartwood** | `2-reinterpretation-heartwood/` |
| 3 · Alternative | **Ledger** | `3-alternative-ledger/` |

`overview.png` compares all three concepts in colour, grayscale and on a dark ground. `preview-sheets.pdf` holds the overview and the three track boards. `ACCESSIBILITY-AND-SMALL-SIZE.md` covers contrast, colour-vision simulation and small-size behaviour. `RIGHTS-AND-LICENSING.md` covers fonts, licensing and provenance.

## Track 1 · Refinement: Lamina
Lamina is a softened, balanced descendant of the layered monogram. One solid deep-navy left stroke is the **origin**, or anchor, and it is never divided. The forward strokes are laid down in five horizontal layers that shift from blue to teal as they move downward, representing **history** accumulating. Every layer runs across both letters on the same line, and the H crossbar is simply the middle layer, so the layering itself creates the **continuity** between V and H. Compared with the earlier exploration, the V is symmetric, the H stems run parallel to the shared stroke, all outer corners are rounded, and there is no infill or envelope. The result is calmer and reads more clearly as VH.

## Track 2 · Reinterpretation: Heartwood
Heartwood treats history as growth rings. A single solid core line, the **origin**, draws the whole VH as one connected stroke. Rings grow outward around it, each one later than the last, to represent **history**. Each ring is a single unbroken loop that follows the entire mark, which gives **continuity** without implying any technical architecture. Rounded terminals and constant ring spacing keep it soft. At small sizes the rings reduce to one, and the mark becomes a bold outlined VH.

## Track 3 · Alternative: Ledger
Ledger is the simplest of the three: an upright VH ligature. The V diagonal, in the deepest tone, is the **origin**, and it joins the H at its foot so that the V and the H's left stem form one connected shape, giving **continuity**. The H crossbar is made of three stacked bars, successive recorded states, which give a quiet horizontal sense of **history**. At small sizes the three bars merge into one solid crossbar, leaving a clean VH.

## File structure (per track)
- `vh-<concept>-colour.svg`, `-grayscale.svg`, `-one-colour.svg`, `-on-dark.svg`, `-one-colour-reversed.svg`: the primary mark.
- `small/vh-<concept>-small-*.svg`: a dedicated small-size master, plus raster tests at 16, 24 and 32 px.
- `family/did-vh-<concept>-*.svg`, `family/did-webvh-<concept>-*.svg`: the optional family extensions, with outlined labels.
- `board-<concept>.png`: the preview sheet.

All SVGs are clean vector geometry. They use grouped, named layers (`g#vh-mark` with one path per layer, `g#enclosure`, `g#label`), and all text is outlined. They contain no raster images, filters or embedded fonts.

## Family extensions
- **did:vh** sets the mark inside a softly rounded tag with an eyelet, a quiet nod to a credential or identifier.
- **did:webvh** sets the mark inside a simple globe line for the web, with the graticule kept clear of the mark.
Both labels are set in outlined DM Mono, with `did:` in a muted tone and the method in the brand navy.
