# Provenance, tools and rights — vh-strata-7k2m r1

*This file is kept apart from the design rationale so that the comparison can stay blind.*

## Tools

- **Design and code**: an AI coding assistant, Anthropic Claude (model Claude Opus 5.5), working in Claude Code. It worked from the common specification and brief at the organiser's request.
- **Geometry and SVG**: hand-written Python 3.9 scripts in `source/`, using only the standard library. The scripts compute every coordinate. No drawing application, image generator or AI image model was used.
- **Rasterisation for previews and checks**: Google Chrome in headless mode on macOS (`source/render.py`).
- **Image composition, measurement and CVD simulation**: Python with Pillow 11 and NumPy 2 (`source/verify.py`, `source/sheets.py`).

## Third-party assets and fonts

- **The marks contain no fonts.** The `did:vh` and `did:webvh` labels are original monoline letterforms built from circles and straight lines in `source/glyphs.py`.
- **Preview sheets only**: the captions on the PNG preview sheets are set in the macOS system font (Helvetica) via Pillow. They are annotations and not part of any mark.
- **The construction drawing** names Helvetica/Arial in its annotation text, also not part of any mark.
- **The colour-deficiency simulation** uses the published matrices of Machado, Oliveira & Fernandes (2009), *A physiologically-based model for simulation of color vision deficiency*, IEEE TVCG 15(6). These are numerical coefficients, cited here.
- **The reference image** `Reference/closest-exploration.png` was viewed, as the brief permits, to understand the earlier exploration. No pixels, paths or measurements were taken from it.
- **No other participant's submission was consulted.**

## Rights and licensing

- The geometry, palette definitions, lettering and scripts were created for this exercise and do not reproduce third-party artwork.
- The organiser intends the result to be adapted, redistributed and used by an open technical standards community. This submission is offered for that purpose, under whatever licence the organiser chooses (for example CC BY 4.0 for the artwork and a permissive licence for the scripts).
- **No rights transfer, copyright registration or trademark clearance is claimed or established.** Using AI assistance may affect whether, and how far, copyright subsists in the output in some jurisdictions. The organiser should get their own advice before registering or enforcing any mark.
- Generic shapes such as a luggage-tag outline, a globe of meridians and parallels, and a striped monogram are common visual vocabulary. No search for similar existing marks was carried out.
