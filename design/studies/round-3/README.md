# Round 3 · Reading VH at small sizes

[Six-page review](VH-round-3.pdf) · [Download the offline gallery](index.html) · [A before and after](proofs/before-after.png) · [Grayscale](proofs/gray.png) · [Size proofs](proofs/reductions.png)

![Four families in three columns for VH Log, did:vh and did:webvh. Strata uses an upright H, Ledger turns a page, Ribbon pairs a bookmark with each name and Syntax preserves the sliced ending.](proofs/colour.png)

Both DID methods share the VH Log. Every row keeps the origin visible as the identity and web cues change. Select a family name in the gallery to read about it, or a mark to enlarge it. The comparison on page six uses identical widths for the previous and revised A. For pixel comparisons use the HTML at 100% zoom.

## Design decisions

- **[A · Strata](assets/strata)** keeps the dark SCID edge, the five coloured slices and the pale infill. The old sloping H carried on the rhythm of the V and resembled a W when reduced. Two upright stems and a solid crossbar give the H a distinct silhouette. The identifier dot and globe now sit in its upper opening. Below 48 px, use the [compact drawings](assets/strata/small). Their colour bands meet directly to protect the counters. The two method cues remain difficult to distinguish at 16 px.
- **[B · Ledger](assets/ledger)** makes the record tangible. The V stays on the left while the right page carries an H, an ID portrait or a globe. The portrait can suggest a person too narrowly. The shape works best when the method name is close by.
- **[C · Ribbon](assets/ribbon)** spells out all three names. The bookmark has an invariant dark spine and gains one fold per column. This is the most literal approach in the set. The folds are secondary to the type and need space.
- **[D · Syntax](assets/syntax)** retains the Round 2 drawings exactly. The layered suffix is a strong visual link when the methods appear as names. It needs more width than A.

My shortlist is A for the compact mark and D for the written methods. These are separate alternatives. A single combined identity would need a decision about the contrast between uppercase and lowercase lettering.

## Files and checks

The transparent colour and grayscale SVGs contain paths and circles. The lettering needs no fonts. Both earlier rounds remain accessible from the [project index](../README.md).

Local Chromium 159 on the Mac rendered all marks. Axe-core 4.14.1 returned no automated violations in colour, grayscale or the zoom dialog. Keyboard controls, links and eight viewport sizes from 320 to 1366 CSS pixels passed the gallery checks. All 15 colour and grayscale pairs have matching geometry. Each of the six D files matches its Round 2 source byte for byte. I inspected six rendered PDF pages and checked ten link destinations. Physical iPad, VoiceOver and independent reader recognition have not been tested.

Run from this directory using Python 3, Node with Playwright, Chromium and axe-core, and PyMuPDF for PDF verification. Regeneration replaces A, B and C. Save manual source changes before running it. The gallery uses the previous round's A files for comparison.

```sh
python3 tools/families.py
python3 tools/build.py
node tools/check.cjs
python3 tools/verify.py
```
