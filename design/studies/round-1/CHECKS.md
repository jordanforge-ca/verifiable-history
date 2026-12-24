# Review checks

## Results

Local arm64 Mac, headless Chromium 159.0.8154.6 with Playwright, axe-core 4.14.1.

- Inspected all eight originals and all three finalists in one ink and reverse. The proof sheets show canvas widths of 16, 24, 32, 48 and 64 CSS pixels. Display size is optically balanced. Inspect the PNG files at native size for the reduction tests.
- Checked horizontal fit and a minimum height of 44 CSS pixels for links and mode labels at 320×680, 390×844, 744×1133, 768×1024, 820×1180, 1024×768, 1180×820 and 1366×1024. All passed. Inspected portrait, landscape and narrow screenshots.
- Tab reached the colour group. Arrow keys changed the rendering. Tab and Enter opened Folio. All three links and return links worked. No automated axe violations in any of the three states at 820×1180.
- Confirmed a tagged four-page PDF with selectable text. Inspected all four Poppler renders and checked all six internal link destinations with PyMuPDF. The PDF scales with the reader. Use HTML at 100% zoom for CSS pixel comparisons.
- Physical iPad, Safari, VoiceOver and live reader recognition remain untested. Automated checks do not establish full accessibility conformance.

### Review contrast

Ratios use relative luminance from sRGB values. The drawing and its meaning remain intact in one ink.

| Treatment | Ink | Ground | Ratio |
|---|---|---|---|
| Folio | #005744 | #D4EBE1 | 6.85:1 |
| Register | #303B99 | #E0E3FB | 7.48:1 |
| Quill | #963524 | #F9DFCB | 5.81:1 |
| Black | #131313 | #FFFFFF | 18.58:1 |
| Reverse | #FFFFFF | #191C1C | 17.15:1 |
| Secondary text | #525853 | #F8F7F2 | 6.80:1 |

## Rebuild

Edit the drawings in `studies/` or `finalists/`. Edit the gallery copy and test inks in `tools/build.py` and layout in `tools/layout.html`. Run these from this directory. The gallery itself needs no dependencies.

```sh
python3 tools/build.py
# For the optional browser proofs, use Node with playwright and axe-core installed
# and a Playwright Chromium browser available.
node tools/prove.cjs
node tools/check.cjs
pdfinfo VH-review.pdf
pdftoppm -png -scale-to 900 VH-review.pdf /tmp/vh-check
```

The first script embeds the SVG paths into the offline HTML file. The proof script writes both sheets. The check script verifies layout, controls and links, runs axe, and exports the PDF and comparison image. Browser and font differences can change line breaks, so check the PDF pages when regenerating.
