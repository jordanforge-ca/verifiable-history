# Round 2 review checks

The project retains the first gallery’s Python SVG embedding, offline HTML, keyboard controls and Playwright PDF workflow. This round adds family comparisons and a native dialog. All artwork remains visible if scripts are disabled.

## Verified locally

- On the Mac, Chromium 159.0.8154.6 rendered the six first-pass rows, the four developed families, their grayscale counterparts and reduction strips. The smaller Strata sample uses a separate three-layer drawing at 16, 24 and 32 CSS pixels. Syntax tests 32 through 128 px. For actual pixel comparisons use the HTML at 100% zoom or the PNG at native size.
- At 320×680, 390×844, 744×1133, 768×1024, 820×1180, 1024×768, 1180×820 and 1366×1024, the page fit horizontally and every visible navigation or zoom target measured at least 44 CSS pixels high.
- Tested keyboard mode selection, link navigation, the enlarged view, next member, grayscale switch and Escape. Axe-core 4.14.1 reported no automated violations at 820×1180 in colour, grayscale or the open dialog.
- The six-page tagged PDF was rasterised with Poppler and inspected. PyMuPDF found five links from the first page and one return link on each other page. The PDF reader may scale the small examples.
- All 18 early SVGs and 30 developed SVGs parse. The 15 grayscale versions match their colour counterparts in geometry. Strata uses an adjusted grayscale ramp to separate the two bottom rows. Remaining grays follow sRGB relative luminance. Against white the primary inks exceed 4.25 to 1. Strata’s pale infill has low contrast with white and is decorative. Within each band its minimum contrast against the letter shape is 3.36 to 1 in colour and 3.11 to 1 in gray.
- Physical iPad, Safari, VoiceOver, print stock and human recognition remain untested. Automated tests do not establish accessibility conformance. The drawings are prepared for light backgrounds.

## Regeneration

Run from this directory using Python 3.9+ and Node with Playwright, its Chromium binary and axe-core available. Poppler is only for PDF inspection. The SVGs are editable directly. Running the generators overwrites their outputs, so preserve manual artwork changes in the generator before rebuilding.

```sh
python3 tools/draw.py
node tools/sheet.cjs
python3 tools/families.py
python3 tools/verify.py
python3 tools/build.py
node tools/check.cjs
pdfinfo VH-families.pdf
pdftoppm -png -scale-to 900 VH-families.pdf /tmp/round-two
```

The scripts create no deployment or analytics connections.
