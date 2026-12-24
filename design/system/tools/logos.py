"""Build the logo files from the round-4 C2 masters.

The three existing names keep the round-4 geometry exactly. The Verifiable History
wordmark is new: it reuses the C2 letters and adds r, f, a, l, s, t and y drawn with
the same 10.5-unit stroke and the same bowl.
"""
import pathlib, re
import xml.etree.ElementTree as ET

here = pathlib.Path(__file__).resolve().parent.parent
masters = here / 'tools/c2-source'  # copied unchanged from round 4, family C2
out = here / 'assets/Logos'

INK, NAVY, GREEN, LIME, DEEP, LEAF, COLON = '#131b2c', '#112f49', '#009779', '#a7e439', '#008675', '#8dd633', '#137263'
ON_DARK = {INK: '#ffffff', NAVY: '#ffffff', COLON: LIME}
WHITE = {INK: '#ffffff'}

def recolour(svg, table):
    return re.sub('#[0-9a-f]{6}', lambda m: table.get(m[0], m[0]), svg)

def wrap(name, box, body):
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{box}" role="img" aria-label="{name}">\n<title>{name}</title>\n{body}\n</svg>\n'

def save(filename, svg):
    ET.fromstring(svg)
    (out / filename).write_text(svg)

def variants(stem, colour, ink):
    save(f'{stem}.svg', colour)
    save(f'{stem}-on-dark.svg', recolour(colour, ON_DARK))
    save(f'{stem}-ink.svg', ink)
    save(f'{stem}-white.svg', recolour(ink, WHITE))

# --- Lettering -------------------------------------------------------------
BOWL = 'M40 44.5A17.5 16.5 0 1 1 5 44.5A17.5 16.5 0 1 1 40 44.5Z'
def line(d): return f'<path fill="none" stroke="{INK}" stroke-width="10.5" stroke-linejoin="round" d="{d}"/>'
def fill(d): return f'<path fill="{INK}" d="{d}"/>'

# letter: (advance, drawing). V, H, e, i, b and o are the C2 letters.
LETTERS = {
    'V': (54, fill('M0 6H13L29.5 51L46 6H59L36 65H23Z')),
    'H': (69, fill('M4 6H16V29H44V6H56V65H44V40H16V65H4Z')),
    'e': (52, line('M38 56C28 66 5 63 5 44C5 22 40 22 40 45H6')),
    'i': (19, f'<circle cx="5" cy="10" r="6.5" fill="{INK}"/>' + line('M5 24V65')),
    'b': (54, line(BOWL + 'M5 3V65')),
    'o': (52, line(BOWL)),
    'r': (29, line('M5 24V65M5 46C5 32 13 26.5 26 28.5')),
    'f': (30, line('M24.5 8.4C15.5 6.5 11 11 11 20V65M0 29.25H24')),
    'a': (55, line(BOWL + 'M40 24V65')),
    'l': (19, line('M5 3V65')),
    's': (41, line('M33 34C28.5 26 7.5 25.5 7.5 35.5C7.5 46.5 32.5 41.5 32.5 52.5C32.5 63 8.5 63.5 3 53.5')),
    't': (31, line('M11 11V49C11 59 17 61.5 26 59M0 29.25H25')),
    'y': (46, fill('M-1 24H11L22.5 52L33 24H45L26.5 69C21.5 81.5 14 87 2 84V74C9 75.5 13 73 15.5 67L16.5 64.5Z')),
}

def word(text, x, y):
    parts = []
    for c in text:
        advance, art = LETTERS[c]
        parts.append(f'<g transform="translate({x:g} {y:g})">{art}</g>')
        x += advance
    return '\n'.join(parts), x

def bookmark(source):
    return re.search(r'<g id="face".*?</g>', source, re.S)[0]

def at(face, x, y, scale=1):
    return re.sub(r'transform="[^"]*"', f'transform="translate({x:g} {y:g})' + (f' scale({scale:g})' if scale != 1 else '') + '"', face, count=1)

def build():
    out.mkdir(parents=True, exist_ok=True)
    for old in out.glob('*.svg'):
        old.unlink()
    for stem in ('vh-log', 'did-vh', 'did-webvh'):
        colour, ink = ((masters / mode / f'{stem}.svg').read_text().replace('Leaf · ', '') for mode in ('colour', 'ink'))
        variants(stem, colour, ink)

    faces = [bookmark((masters / mode / 'vh-log.svg').read_text()) for mode in ('colour', 'ink')]
    name = 'Verifiable History'

    first, x = word('Verifiable', 88, 12)
    second, x = word('History', x + 21, 12)
    variants('verifiable-history', *(wrap(name, f'0 0 {x + 6:g} 104', at(f, 10, 6) + '\n' + first + '\n' + second) for f in faces))

    first, x = word('Verifiable', 110, 4)
    second, _ = word('History', 108, 84)
    variants('verifiable-history-stacked', *(wrap(name, f'0 0 {x + 6:g} 176', at(f, 8, 10, 1.56) + '\n' + first + '\n' + second) for f in faces))

    variants('mark', *(wrap(name, '0 0 72 100', at(f, 10, 5.5)) for f in faces))

    # Favicon and app icon: one lime band, because the two bands merge below 24 px.
    simple = f'<path fill="{{face}}" d="M9 2H23Q25 2 25 4V30L16 24L7 30V4Q7 2 9 2Z"/><path fill="{{band}}" d="M7 17L25 8V14L7 23Z"/>'
    save('favicon.svg', wrap(name, '0 0 32 32', '<style>.f{fill:#112f49}.b{fill:#5fb52c}@media(prefers-color-scheme:dark){.f{fill:#fff}}</style>\n' + simple.replace('fill="{face}"', 'class="f"').replace('fill="{band}"', 'class="b"')))
    save('app-icon.svg', wrap(name, '0 0 180 180', f'<path fill="{NAVY}" d="M0 0H180V180H0Z"/>\n' + recolour(at(faces[0], 53, 27, 1.42), ON_DARK)))

if __name__ == '__main__':
    build()
