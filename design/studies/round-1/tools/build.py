"""Build the offline gallery from editable drawings. Python 3.9+, no dependencies."""
from pathlib import Path
import re
from html import escape
root = Path(__file__).resolve().parents[1]
items = [
    ('A','Folio','03','#d4ebe1','#005744','64%',
     'A page turns. The binding stays in place.',
     'The right side of the V turns into the first upright of the H. Its rising bar picks up the movement of a page lifting away from the binding.',
     'The first V looked like a pair of leaves beside a separate H. Moving the cut to the foot and giving both letters one upright made the fold easier to see.',
     'The clearest silhouette at small sizes. Below 24 px the fold can close, and the curve can suggest a sprout.'),
    ('B','Register','04','#e0e3fb','#303b99','70%',
     'Two lines leave the same point. One becomes the bar of the H.',
     'Follow the foot of the V upward. One line takes the shortest route. The other bends through the H, like a later telling that still traces back to the same source.',
     'The first drawing pinched at the base. I opened the fork, deepened the serifs and matched the upright strokes so the fine curve has two solid supports.',
     'The most formal choice. The small triangle between the lines fades first. Allow 48 px to see the split clearly.'),
    ('C','Quill','01','#f9dfcb','#963524','65%',
     'One pen stroke writes both letters without lifting.',
     'The upward stroke of a lowercase v loops back to draw the stem of an h. The direction changes twice, but you can follow the same line from the first touch to the last.',
     'The original loop filled with ink. I tilted the stem, drew a wider loop and thinned the exit stroke. The arch now sits further right, clear of the crossing.',
     'The most personal choice. At 16 px it can look like a single h. Use at least 32 px to keep the loop visible.')
]

def svg(file, hidden=False):
    source = file.read_text()
    box = re.search(r'viewBox="([^"]+)"',source)[1]
    desc = re.search('<desc.*?>(.+)</desc>',source)[1]
    shapes = re.sub(r' id="[^"]+"','',source[source.index('<g '):source.index('</svg>')])
    shapes = re.sub(r'#[a-f0-9]{6}', 'currentColor',shapes)
    a11y = 'aria-hidden="true"' if hidden else f'role="img" aria-label="{escape(desc)}"'
    return f'<svg viewBox="{box}" {a11y} focusable="false">{shapes}</svg>'

cards = pages = ''
for key,name,number,paper,ink,size,intro,idea,change,limit in items:
    slug=name.lower()
    path=root/'finalists'/f'{key}-{slug}.svg'
    first=next((root/'studies').glob(number+'-*.svg'))
    style=f'--paper:{paper};--ink:{ink};--size:{size}'
    cards+=f"""
    <article style="{style}">
      <a href="#{slug}" aria-label="Inspect {key}, {name}">
        <div class="plate"><span class="letter">{key}</span>{svg(path,True)}<span class="go" aria-hidden="true">↘</span></div>
        <h3>{name}</h3>
      </a>
      <p>{intro}</p>
    </article>"""
    sizes=''.join(f'<div><span style="width:{px}px">{svg(path,True)}</span>{px}</div>' for px in (16,24,32,48,64))
    pages+=f"""
    <section class="detail" id="{slug}" style="{style}" aria-labelledby="{slug}-title" tabindex="-1">
      <div class="ruler"><span>Verifiable History &nbsp; / &nbsp; {key}</span><a href="#compare">↑ &nbsp; All finalists</a></div>
      <div class="intro"><h2 id="{slug}-title">{name}</h2><p>{idea}</p></div>
      <div class="spread">
        <div class="plate">{svg(path)}</div>
        <div class="pair" aria-hidden="true"><div class="plate mono">{svg(path,True)}</div><div class="plate dark">{svg(path,True)}</div></div>
      </div>
      <div class="notes">
        <div><h3>First drawing</h3><div class="draft">{svg(first)}</div></div>
        <div><h3>What changed</h3><p>{change}</p></div>
        <div><h3>At small sizes</h3><p>{limit}</p></div>
      </div>
      <div class="scale"><span>Width in pixels</span><div class="sizes" aria-label="Size comparison at 16, 24, 32, 48 and 64 pixels" role="img">{sizes}</div></div>
    </section>"""
template = Path(__file__).with_name('layout.html').read_text()
(root/'index.html').write_text(template.replace('<!--cards-->',cards).replace('<!--pages-->',pages))
