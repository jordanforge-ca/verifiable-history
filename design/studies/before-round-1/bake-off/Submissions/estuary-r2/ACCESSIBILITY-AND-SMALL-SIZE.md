# Accessibility and small-size behaviour

## Approach
- **Structure carries the meaning; colour reinforces it.** In every concept, the origin, history and continuity can be read from shape alone. Every concept has a one-colour and a reversed version that keep the full idea.
- **Grayscale first.** Each concept has its own grayscale palette, a tuned set of grey steps rather than an automatic desaturation, so the progression survives without colour.
- **A restrained progressive palette.** Colours were built in OKLCH, moving from deep navy (the origin) through blue to teal (later history). Lightness rises steadily with each layer, so the order holds up under protanopia, deuteranopia and tritanopia, and in grayscale. See the simulations on each board (Machado 2009 model, severity 100).
- **Contrast.** Every brand colour is at least 3:1 against white and against the dark ground, the WCAG 1.4.11 threshold for graphical objects. The deep navy origin is 14.6:1.

## Contrast table
Dark ground is `#0B1726`.

| Concept | Layer | Colour on white | :1 | On dark | :1 | Grayscale | :1 |
|---|---|---|---|---|---|---|---|
| Lamina | anchor | `#0E294A` | 14.64 | `#EDF7FC` | 16.58 | `#1C1C1C` | 17.04 |
| Lamina | band0 | `#295494` | 7.53 | `#6793D5` | 5.76 | `#424242` | 10.05 |
| Lamina | band1 | `#0A669C` | 6.19 | `#59A3DA` | 6.59 | `#545454` | 7.57 |
| Lamina | band2 | `#02769A` | 5.17 | `#4DB2DB` | 7.47 | `#666666` | 5.74 |
| Lamina | band3 | `#04869A` | 4.30 | `#47C0D7` | 8.40 | `#787878` | 4.42 |
| Lamina | band4 | `#03999D` | 3.47 | `#4ECDD1` | 9.42 | `#8A8A8A` | 3.45 |
| Heartwood | core | `#0E294A` | 14.64 | `#EDF7FC` | 16.58 | `#1C1C1C` | 17.04 |
| Heartwood | ring0 | `#236DAA` | 5.47 | `#64A4E0` | 6.81 | `#555555` | 7.46 |
| Heartwood | ring1 | `#239AA6` | 3.36 | `#6BC8D3` | 9.30 | `#8A8A8A` | 3.45 |
| Ledger | origin | `#0E294A` | 14.64 | `#EDF7FC` | 16.58 | `#1C1C1C` | 17.04 |
| Ledger | h | `#2266A4` | 5.99 | `#67A3E0` | 6.78 | `#4E4E4E` | 8.32 |
| Ledger | bar1 | `#0081A3` | 4.50 | `#60BBDE` | 8.29 | `#6C6C6C` | 5.25 |
| Ledger | bar2 | `#1C989E` | 3.48 | `#71D0D5` | 10.03 | `#8A8A8A` | 3.45 |

Ledger's `bar0` matches `h`. Labels: `did:` is `#586474` (6.02:1 on white) and the method name is navy (14.64:1).

Adjacent layers are always separated by a physical gap: 8 units in Lamina, 12 in Heartwood and 10 in Ledger, on a 300-unit cap height. So a viewer can tell neighbouring layers apart even when their colours are close, and the order never depends on hue alone.

## Small-size behaviour
Each concept has a separate **small-size master** (`small/`), drawn for 32 px and below, with raster tests at 16, 24 and 32 px on light and dark grounds.

| Concept | Primary mark | Small master | Result at 16 px |
|---|---|---|---|
| Lamina | 5 layers, 8-unit gaps | 3 layers, 16-unit gaps, rounder corners | Reads as an italic VH with a solid anchor stroke; the layering still shows as two notches |
| Heartwood | core plus 2 rings | thicker core plus 1 ring, wider gap | Bold outlined VH; at 16 px the ring reads as an outline |
| Ledger | 3 stacked crossbar bars | 1 solid crossbar | Clean upright VH; the navy origin diagonal stays visible |

Use the primary mark above about 48 px (or 12 mm in print) and the small master below that. For favicons and app icons at 16 px, use the one-colour small master when a background colour is uncertain.

## Known limitations
- In Lamina, the navy anchor and the first blue band differ by only 1.9:1. They are always separated by geometry (the anchor is a distinct stroke), but the boundary is subtler in grayscale.
- At 16 px, Heartwood's ring merges into an outline and no longer reads as several rings. This is intended: the small master is designed to read as an outlined VH.
- The simulations are models, not user testing.
