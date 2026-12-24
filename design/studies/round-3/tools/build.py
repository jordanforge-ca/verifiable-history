"""Adapt the first review's inline SVG gallery to compare complete families."""
from pathlib import Path
from html import escape
import re
from draw import roles, files, ROOT

directions=[
 ('Strata','Revised','Layered VH',
  'The V has a deeper notch. The H now stands on two vertical strokes, with a level bar that stays visible in all three marks.',
  ['Five slices run through VH. The dark left edge holds the origin steady while the colours change.',
   'A dot sits above the crossbar. It signals the identifier and leaves both H stems intact.',
   'The dot becomes a globe. The space between the uprights keeps it clear of the letters.'],
  'In Round 2 the sloping H repeated the rhythm of the V. The two letters merged into a W at small sizes. I straightened the H and moved the method symbol inside it.',
  'Below 48 px the compact drawing joins the bands and removes the pale infill. At 16 px the initials carry more information than the tiny dot or globe. Pair them with the method name.'),
 ('Ledger','New','Pictorial option',
  'An open logbook makes the history visible. The left page stays fixed while the right page tells you how the record is used.',
  ['The V and H follow the curve of facing pages. The exposed leaves below suggest earlier entries.',
   'The second page becomes an ID portrait. The V and binding remain in place.',
   'A globe takes the portrait’s place on the same page, bringing the record onto the web.'],
  'I matched the tilt of the letters to the pages, deepened the crease and kept the lower leaves broad. The book stays recognisable even if the initials are hard to see.',
  'A portrait is familiar shorthand for identity. It can wrongly suggest that DIDs are limited to people. At small sizes the globe loses detail, so use a label.'),
 ('Ribbon','New','Symbol and name',
  'A folded bookmark sits beside the full name. One, two and three folds carry the progression through the family.',
  ['One pale fold crosses a dark, fixed spine. The name spells out VH Log.',
   'A second fold appears alongside the written method name.',
   'A third fold and the web prefix distinguish the web method.'],
  'The same cut at the bottom and the same dark edge hold the family together. I drew the letters for the longer names with open counters and gave the colon its own colour.',
  'The full name is the clearest cue. The thin folds start to merge below 96 px across the whole mark. Give the longest name at least 128 px.'),
 ('Syntax','Retained','Unchanged from Round 2',
  'The coloured ending stays intact as the name grows. A solid entry stroke connects the idea to the layered reference.',
  ['The v starts with an unbroken stroke. Horizontal slices continue into the h.',
   'A custom lowercase prefix and colon introduce the identifier in its written form.',
   'The word web enters after the colon. The prefix and the sliced ending stay in place.'],
  'All six colour and grayscale SVGs are identical to Round 2. The rounded prefix and layered ending make this the simplest lettering option.',
  'The most explicit option works across a masthead. The longest name needs width. At 64 px its fine gaps start to disappear. Allow at least 128 px for the web method and provide a text label.')
]
def image(file,hidden=False):
    source=file.read_text()
    box=re.search(r'viewBox="([^"]+)"',source)[1]
    desc=re.search('<desc.*?>(.+)</desc>',source)[1]
    shapes=re.sub(r' id="[^"]+"','',source.split('</desc>')[1].split('</svg>')[0])
    attr='aria-hidden="true"' if hidden else f'role="img" aria-label="{desc}"'
    return f'<svg viewBox="{box}" {attr} focusable="false">{shapes}</svg>'
def mark(name,j,tone='colour',small=False,hidden=False):
    folder=ROOT/'assets'/name.lower()
    if small:folder=folder/'small'
    return image(folder/tone/(files[j]+'.svg'),hidden)
def row(name,mode='both',captions=None):
    cells=''
    for j,role in enumerate(roles):
        artwork=''.join('<div class="art '+tone+'">'+mark(name,j,tone,hidden=False)+'</div>' for tone in (['colour','grayscale'] if mode=='both' else [mode]))
        cells+=f'<div class="slot" data-family="{name}" data-role="{role}">{artwork}'+(f'<h3>{role}</h3><p>{captions[j]}</p>' if captions else '')+'</div>'
    return cells
def ruler(text):
    return '<div class="ruler"><span>'+text+'</span><a href="#compare">↑ &nbsp; Compare families</a></div>'
def sizes(name):
    samples=''
    for j,role in enumerate(roles):
        widths=[16,24,32,48,64] if name not in ('Syntax','Ribbon') else [32,48,64,96,128]
        col=''
        for width in widths:
            shape=mark(name,j,small=name=='Strata' and width<48,hidden=True)
            col+=f'<span><i style="width:{width}px">{shape}</i>{width}</span>'
        samples+=f'<div class="sample"><strong>{role}</strong><div class="strip" role="img" aria-label="{role} in widths {", ".join(map(str,widths))} pixels">{col}</div></div>'
    return samples
columns=''.join('<strong>'+role+'</strong>' for role in roles)
grid=f'<div class="grid headings"><span></span>{columns}</div>'
pages=''
for idx,(name,kind,rank,idea,explain,edit,limit) in enumerate(directions):
    key='ABCD'[idx]; slug=name.lower()
    grid+=f'<div class="grid family {slug}"><a href="#{slug}"><small>{key} ↘</small><span>{name}</span></a>{row(name)}</div>'
    pages+=f"""<section class="detail {slug}" id="{slug}" tabindex="-1" aria-labelledby="{slug}-title">
    {ruler(key+' &nbsp; / &nbsp; '+kind)}
    <div class="intro"><div><small>{rank}</small><h2 id="{slug}-title">{name}</h2></div><p>{idea}</p></div>
    <div class="three">{row(name,'colour',explain)}</div>
    <div class="notes"><div><h3>Design decision</h3><p>{edit}</p></div><div><h3>Trade-off</h3><p>{limit}</p></div></div>
    <div class="tests"><div><h3>Grayscale</h3><div class="grays">{row(name,'grayscale')}</div></div>
    <div><h3>Width in pixels</h3>{sizes(name)}</div></div></section>"""
first=ruler('A &nbsp; / &nbsp; Small sizes')+'<h2>Does the H hold up?</h2><p>The original diagonal and the new upright H are shown at identical widths. At 16, 24 and 32 px each uses its own compact artwork.</p>'
first+='<div id="before"><div class="pairhead"><strong>Round 2</strong><strong>Round 3</strong></div>'
for j,role in enumerate(roles):
    first+='<h3>'+role+'</h3><div class="paired">'
    for folder in [ROOT.parent/'round-2', ROOT]:
        def drawing(width):
            asset=folder/'assets'/'strata'
            if width<48:asset=asset/'small'
            return image(asset/'colour'/(files[j]+'.svg'),width<100)
        strip=''.join(f'<span><i style="width:{w}px">{drawing(w)}</i>{w}</span>' for w in [16,24,32,48,64])
        first+='<div><div class="comparison">'+drawing(180)+'</div><div class="strip">'+strip+'</div></div>'
    first+='</div>'
first+='</div><p>Widths are in CSS pixels at 100% browser zoom. PDF readers scale the entire page.</p>'
template=Path(__file__).with_name('layout.html').read_text()
(ROOT/'index.html').write_text(template.replace('<!--grid-->',grid).replace('<!--pages-->',pages).replace('<!--first-->',first))
