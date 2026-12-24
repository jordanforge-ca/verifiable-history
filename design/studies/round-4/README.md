# Round 4 · Colour and depth

[Seven-page iPad review](VH-round-4.pdf) · [Downloadable interactive gallery](index.html) · [Examples in use](proofs/applications.png) · [Editable SVGs](assets)

![Six alternatives for VH Log, did:vh and did:webvh. Top to bottom, Glacier, Signal, Ember, Leaf, Current and Sunset.](proofs/colour.png)

Open the downloaded HTML in a browser to switch between colour, gray, one ink and reverse. Choose a variation name to see its Round 3 source alongside the two alternatives. Enlarge a drawing to step through the three family members. All artwork is embedded. Links to the design references are optional.

## Recommendation

**C1 Ember** gives the log an identifiable object and a readable name. A warm diagonal turns over a dark backing and gains a narrow band with each method. The shape has a direct one-ink translation. The web name needs about 128 px for a comfortable read.

For a compact standalone mark my choice is **A2 Signal**. The upright H survives reduction. At 16 px the globe can look like a dot, so keep the accessible method name available. **D1 Current** is the quietest option for a documentation header. Each row is an alternative family. The designs have no adoption or release status.

## What changed

| Variation | Colour and structure | Practical limit |
|---|---|---|
| [A1 Glacier](assets/A1) | Five glass-like layers with a violet edge and teal foot. The solid left diagonal remains the SCID anchor. | The highlights are most useful above 64 px. At small sizes they compete with the gaps. |
| [A2 Signal](assets/A2) | Three broader planes in plum, red and orange, with a clear opening at the top of the V. | Less sense of accumulated history. |
| [C1 Ember](assets/C1) | A curled bookmark with amber folds over a dark tail. The full log and method names stay explicit. | Fine bands merge before the lettering does. |
| [C2 Leaf](assets/C2) | Navy and lime page markers fan out from one binding. | Extra leaves are easier to distinguish at larger sizes. |
| [D1 Current](assets/D1) | Solid V stroke, three levels in the h and a blue colon. | The stripes are less evident in the smallest web name. |
| [D2 Sunset](assets/D2) | The rising v folds into an h. Magenta and orange separate its planes. | The join can look like a capital V. Test the reading without the caption. |

## Comparable work

- [IBM’s 8-bar guidance](https://www.ibm.com/design/language/ibm-logos/8-bar/) describes optical stripe adjustments for different grounds. I compared five reflective layers with three broad flat ones and checked both as white silhouettes.
- [Firefox’s family identity](https://blog.mozilla.org/press-uk/2019/06/11/firefox-the-evolution-of-a-brand/) shows how shared geometry and a wider palette can unite related products. Ember and Leaf use the same binding while the visible folds or page count change.
- [Mozilla’s Protocol concept](https://blog.mozilla.org/opendesign/route-one-protocol-2-0/) explores the role of web punctuation in a name. D keeps the exact colon and draws attention to the shared vh ending.
- [Pentagram’s MIT Media Lab project](https://www.pentagram.com/work/mit-media-lab) extends one grid across many identities. The Strata methods use a fixed opening within the H. The rest of the letter structure stays intact.

The references informed the comparisons. No third-party logos are embedded. The browser, cover and documentation examples are illustrative layouts.

## Production notes

Each family contains three transparent SVGs in each of colour, gray and ink. The colour masters use paths, gradients and vector clipping where useful. The gray masters preserve their geometry. The single-ink files remove highlights and use open cuts where the parts would otherwise merge. The [reverse proof](proofs/reverse.png) uses the same silhouettes in white. [Grayscale](proofs/gray.png) · [Ink](proofs/ink.png) · [Size tests](proofs/reductions.png)

Local Chromium 159 rendered eight viewport sizes from 320 to 1366 CSS pixels. Axe-core 4.14.1 found no automated violations in the four comparison modes and enlarged view. Keyboard navigation, visible target heights, horizontal fit and embedded image loading were checked. The seven PDF pages were inspected via Poppler. The SVGs were parsed and the PDF link destinations checked. Physical iPad, screen reader, print and independent audience testing remain open.

Run these from this directory with Python 3, PyMuPDF, Node, Playwright, Chromium and axe-core installed. The generator reads the Round 3 assets and overwrites the Round 4 exports. Preserve direct SVG edits before regenerating.

```sh
python3 tools/draw.py
python3 tools/build.py
node tools/check.cjs
python3 tools/verify.py
```
