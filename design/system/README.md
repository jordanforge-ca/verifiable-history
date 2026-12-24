# Verifiable History design system

**Status: beta candidate, December 24, 2026.** Logo C2 is the current candidate for the visual identity, and this folder is the single source for how Verifiable History looks and feels. It isn't final and may still change.

C2 comes from [design round 4](../studies/round-4/README.md). [How the logo got here](../studies/before-round-1/README.md) starts with the first exploration. This system covers the website first, and the specifications can use the same parts.

To see it, download this folder and open `index.html` in a browser.

## The idea

The logo is a bookmark. It marks your place in a record, and the rising bands show that each change follows from the last. Everything else comes from those two shapes:

- **The bookmark means "this has a history".** It appears on documents and history lists that have one, and never as decoration.
- **The rising band is the step from one layer to the next.** It flattens when it runs across a page, but always rises to the right.
- **Pages behind the bookmark are earlier versions.** On the specification names they tell the family apart: none for VH Log, one for did:vh and two for did:webvh.

## Logo

Files are in `assets/Logos`. Each logo comes in four versions.

| Ending | Use it on |
|---|---|
| (none) | White or pale green |
| `-on-dark` | Navy |
| `-ink` | Any light colour, or one-colour printing |
| `-white` | Any dark colour or a dark photo |

- `verifiable-history` is for the website and the project as a whole. `verifiable-history-stacked` is for narrow or square spaces.
- `vh-log`, `did-vh` and `did-webvh` name one specification each.
- `mark` is the bookmark alone. Use it where the name is already nearby.
- `favicon` has a single band for sizes below 24px. `app-icon` is for home screens.

Leave half the bookmark's width clear on every side. Keep a wordmark at least 120px wide. Don't recolour the bands, tilt the bookmark or retype the name in a font.

The three specification logos have the round 4 geometry, unchanged. The Verifiable History wordmark is new: it reuses the C2 letters and adds r, f, a, l, s, t and y drawn with the same stroke. The on-dark versions are also new. There are no logos yet for whois-vh or doc-vh, so write those names in text.

## Colour

Navy `brand-navy` leads, green `brand-green` supports and lime `brand-lime` marks the newest thing. Logo green and lime are too light for text on white, so links and buttons use `action`, the green of the colon in did:vh.

The ground tells people how deep they are:

| Layer | Ground | How |
|---|---|---|
| Story | White | `ground` |
| Shared idea | Pale green | `ground-tint` |
| How it's done | Navy | `data-theme="dark"` on the section |

Because the ground carries that meaning, there is one look and no automatic dark mode. The deep colours apply to a section, and are ignored on the `html` element.

`current`, `replaced`, `mismatch` and `unknown` are only for the result of a check. Red never means anything else.

## Type

- **Outfit**, semibold, for headings. It is the closest open font to the wordmark.
- **Atkinson Hyperlegible Next** for all other text, at 18px.
- **Atkinson Hyperlegible Mono** for identifiers and code. 0 and O, and 1, l and I, all look different.

The fonts are included and use the SIL Open Font License, which allows them to be shared with the site. Keep the licence files in `fonts` next to them. The files cover Latin characters only.

## Words

Write for an experienced professional from another field. Start with the situation, then the idea, then the mechanism.

- Say "this copy matches the record", not "this document is true".
- Say "replaced by a newer version", not "invalid".
- Explain a term the first time, and leave it out of the story layer if you can.
- Use sentence case everywhere.

## Pictures and icons

Use documents, histories and links as the pictures, because they are the subject. Avoid padlocks, shields, chains and glowing networks, which suggest security products or blockchains. The four result icons are the only icons. They have 3px round strokes on a 32px square.

## Voice control

People use these pages by speaking: "tap Specifications", "open See how it's done", "scroll down". Every control has to answer to the words people can see on it.

- Use real links, buttons, `summary` and form fields. Never make a plain `div` or `span` clickable.
- Let the visible words be the name. Add `aria-label` only when there are none, and if a logo or picture shows words, start the label with those words.
- Give each control on a page its own words. With two panels, write "See how the notice is checked" and "See how the publisher is checked", not "See how it's done" twice.
- Put words on every control, not only an icon or a colour. Give every form field a visible `label`.
- When a control's words change, change its name with them. Show an on or off state with `aria-pressed` and leave the words alone.
- Never need hovering, dragging, swiping or a long press. Anything they do also has a button.
- Keep controls at least `target` high and don't cover them with anything.
- If something scrolls sideways, such as `vh-code`, give it `tabindex="0"`, `role="region"` and a name.

To check a page, turn on Voice Control on an iPhone or Mac and say "Show names". Each name should match the words on the control.

## Using it

```html
<link rel="stylesheet" href="tokens.css">
<link rel="stylesheet" href="components/bundle.css">
<body class="vh">
  <section class="vh-layer">…</section>
  <section class="vh-layer vh-layer-idea">…</section>
  <section class="vh-layer" data-theme="dark">…</section>
```

Copy the markup for each component from its `preview.html`. The type styles are classes: `display`, `heading-1` to `heading-3`, `lead`, `body`, `small`, `label` and `identifier`.

## Changing it

Edit `tokens.json`, `components/bundle.css`, `tools/examples` or `tools/guide.html`, then run `python3 tools/build.py`. It needs Python 3 and nothing else. It rebuilds the logos, `tokens.css`, the previews and `index.html`, and stops if a text or border colour falls below the WCAG AA contrast ratio.
