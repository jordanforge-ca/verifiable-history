"""Build tokens.css, the component previews and index.html. Run after changing tokens.json, tools/examples or tools/guide.html."""
import json, pathlib, re, sys
import logos

root = logos.here
tokens = json.loads((root / 'tokens.json').read_text())
themes = [t['id'] for t in tokens['color']['themes']]

def value(token, theme):
    v = token['value']
    return v if isinstance(v, str) else v.get(theme, v[themes[0]])

# --- tokens.css ---
# The deep look belongs to a section, never the whole page, so a viewer that sets
# data-theme on <html> does not turn every layer navy.
def css():
    out = [f"/* {tokens['name']} — generated from tokens.json */"]
    for f in tokens['type']['fonts']:
        out.append(f"@font-face {{ font-family: \"{f['family']}\"; src: url(\"{f['file']}\") format(\"woff2\"); font-weight: {f['weight']}; font-style: {f.get('style', 'normal')}; font-display: swap; }}")
    themed = tokens['color']['tokens'] + tokens['shadow']['tokens']
    for i, theme in enumerate(themes):
        rows = [f"  --{t['name']}: {value(t, theme)};" for t in themed if i == 0 or not isinstance(t['value'], str)]
        head = f':root, [data-theme="{theme}"]' if i == 0 else f'[data-theme="{theme}"]:not(html)'
        out.append(head + ' {\n' + '\n'.join(rows) + '\n}')
    rows = [f"  --{t['name']}: {t['value']};" for k in ('spacing', 'radius', 'size') for t in tokens[k]['tokens']]
    rows += [f'  --font-{k}: {v};' for k, v in tokens['type']['families'].items()]
    out.append(':root {\n' + '\n'.join(rows) + '\n}')
    for g in tokens['type']['groups']:
        for s in g['styles']:
            spacing = f" letter-spacing: {s['letterSpacing']};" if 'letterSpacing' in s else ''
            out.append(f".{s['name']} {{ font-family: var(--font-{g['family']}); font-size: {s['fontSize']}; line-height: {s['lineHeight']}; font-weight: {s['fontWeight']};{spacing} }}")
    return '\n'.join(out) + '\n'

# --- Contrast ---
def luminance(h):
    c = [int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    c = [x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4 for x in c]
    return .2126 * c[0] + .7152 * c[1] + .0722 * c[2]

def ratio(a, b):
    a, b = sorted((luminance(a), luminance(b)), reverse=True)
    return (a + .05) / (b + .05)

PAIRS = [(4.5, text, ground) for text in ('ink', 'ink-soft', 'action', 'action-hover') for ground in ('ground', 'ground-tint', 'surface')]
PAIRS += [(4.5, 'on-action', g) for g in ('action', 'action-hover')]
PAIRS += [(4.5, t, s + '-tint') for s in ('current', 'replaced', 'mismatch', 'unknown') for t in (s, 'ink')]
PAIRS += [(3, e, g) for e in ('line-strong', 'focus') for g in ('ground', 'ground-tint', 'surface')]

def contrast():
    colour = {t['name']: t for t in tokens['color']['tokens']}
    failed = []
    for theme in themes:
        for need, a, b in PAIRS:
            r = ratio(value(colour[a], theme), value(colour[b], theme))
            if r < need:
                failed.append(f'{theme}: {a} on {b} is {r:.2f}, needs {need}')
    return failed

# --- Previews and guide ---
def icon(d): return f'<svg viewBox="0 0 32 32" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">{d}</svg>'
CIRCLE = '<circle cx="16" cy="16" r="13"/>'
ART = {
    'icon-current': icon(CIRCLE + '<path d="M10 16.5l4.5 4.5L22.5 12"/>'),
    'icon-replaced': icon(CIRCLE + '<path d="M16 9v7.5l5 3"/>'),
    'icon-mismatch': icon(CIRCLE + '<path d="M11 11l10 10M21 11L11 21"/>'),
    'icon-unknown': icon(CIRCLE.replace('/>', ' stroke-dasharray="5.2 5"/>') + '<path d="M11 16h10"/>'),
    # Three planes at the logo's angle, 27 across 52. From one layer (top) to a deeper one (below).
    'band': '<svg class="vh-band" viewBox="0 0 1200 190" preserveAspectRatio="none" aria-hidden="true"><path fill="var(--band-from, #ffffff)" d="M0 0H1200V20L0 110Z"/><path fill="#a7e439" d="M0 110L1200 20V52L0 142Z"/><path fill="#009779" d="M0 142L1200 52V100L0 190Z"/></svg>',
}

def fill(text):
    def sub(m):
        if m[1] in ART:
            return ART[m[1]]
        svg = (root / 'assets/Logos' / f'{m[1]}.svg').read_text().strip()
        return re.sub(r'\s+', ' ', re.sub(r' id="[^"]*"|<title>.*?</title>', '', svg)).replace('> <', '><')
    return re.sub(r'\{\{([a-z-]+)\}\}', sub, text)

NAMES = ['Header', 'Button', 'Tag', 'Document', 'History', 'Result', 'Pair', 'Identifier', 'Peel', 'Band', 'Cover']

def build():
    logos.build()
    failed = contrast()
    if failed:
        sys.exit('\n'.join(failed))
    (root / 'tokens.css').write_text(css())
    examples = {}
    for name in NAMES:
        marker, body = fill((root / 'tools/examples' / f'{name}.html').read_text()).split('\n', 1)
        folder = root / 'components' / name
        folder.mkdir(exist_ok=True)
        page = body if name == 'Cover' else f'<style>html,body{{margin:0;background:var(--ground)}}</style>\n<div class="vh" style="padding:12px">\n{body}</div>\n'
        (folder / 'preview.html').write_text(marker + '\n' + page)
        examples[name] = body.strip()
    guide = (root / 'tools/guide.html').read_text()
    guide = re.sub(r'\[\[([A-Za-z]+)\]\]', lambda m: examples[m[1]], guide)
    (root / 'index.html').write_text(fill(guide))
    print(f'{len(NAMES)} previews, {len(PAIRS) * len(themes)} contrast pairs pass')

if __name__ == '__main__':
    build()
