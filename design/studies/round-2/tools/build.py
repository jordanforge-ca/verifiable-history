"""Adapt the first review's inline SVG gallery to compare complete families."""
from pathlib import Path
from html import escape
import re
from draw import roles, files, ROOT

directions=[
 ('Strata','Layered monogram','Lead direction',
  'The left edge stays solid through five changing layers. Follow the H to see where identity enters the picture.',
  ['One diagonal anchors every state. Pale infill carries the bands through the spaces in the letters.',
   'A dot replaces the upper right stroke to signal an identifier. The bar beneath it suggests shoulders.',
   'A tilted equator and meridian cut through the dot. The web cue takes up the same space.'],
  'The reference used six slices and two enclosing icons. Five thicker slices leave more room for the V. I moved the distinction between methods inside the H so the family keeps one outline.',
  'The dot interrupts the H. At small sizes the globe can close up. Below 48 px, the compact drawing uses three bands and a single cut through the web dot. Keep the method name visible at 16 px.'),
 ('Horizon','Abstract symbol','Strongest alternative',
  'One shoreline runs through the whole family. Read the bands as layers of history, or as a landscape seen from a distance.',
  ['Three bands bend around the same low point. Each traces the edge left by the one above.',
   'A disc rises above the crest. The curve underneath can read as a shoulder or a horizon.',
   'An arc and a short meridian turn that same figure into a view of a world.'],
  'The first symmetrical stack looked like rank insignia. I offset the crests, tapered the ends and opened the channels to give the mark movement and a softer silhouette.',
  'The family changes clearly in silhouette. On its own the log could suggest water or an environmental organisation. Use the names until the association is familiar.'),
 ('Bloom','Radial symbol','Exploratory',
  'A page turns through the same angle each time. The empty space between the pages is as important as the pages themselves.',
  ['Three curved pages turn around an implied centre. The first, darkest page stays fixed.',
   'A fourth page opens and the centre becomes visible. The point belongs to the entire sequence.',
   'The pages meet around that centre. The open fan becomes a connected whole.'],
  'Rounded petals looked botanical. Cutting the edges from a common circle and opening the gaps made each turn easier to follow, even in gray.',
  'The closed fan is compact and reduces well. It can also resemble an aperture. The web connection is the most abstract of the four and needs a label.'),
 ('Syntax','Drawn lettering','For wide spaces',
  'The coloured ending stays intact as the name grows. A solid entry stroke connects the idea to the layered reference.',
  ['The v starts with an unbroken stroke. Horizontal slices continue into the h.',
   'A custom lowercase prefix and colon introduce the identifier in its written form.',
   'The word web enters after the colon. The prefix and the sliced ending stay in place.'],
  'Two bare slashes in the first pass made an ambiguous prefix. I drew the complete names from shared bowls and terminals. The coloured vh keeps its proportions in all three.',
  'The most explicit option works across a masthead. The longest name needs width. At 64 px its fine gaps start to disappear. Allow at least 128 px for the web method and provide a text label.')
]
stages=[
 ('Strata','Retain the continuous edge. Make the globe cuts wider.'),
 ('Horizon','Break the military rhythm with asymmetric waves.'),
 ('Bloom','Trade the flower silhouette for a rotating fan.'),
 ('Contour','Set aside. The fingerprint implies biometric identity.'),
 ('Syntax','Replace ambiguous punctuation with complete names.'),
 ('Fold','Set aside. The socket and rings look like an eye.')]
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
        widths=[16,24,32,48,64] if name!='Syntax' else [32,48,64,96,128]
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
    <div class="notes"><div><h3>What changed</h3><p>{edit}</p></div><div><h3>Trade-off</h3><p>{limit}</p></div></div>
    <div class="tests"><div><h3>Grayscale</h3><div class="grays">{row(name,'grayscale')}</div></div>
    <div><h3>Width in pixels</h3>{sizes(name)}</div></div></section>"""
first=ruler('Sketchbook &nbsp; / &nbsp; First pass')+'<h2>Six starting points</h2><div class="rough head"><span></span>'+columns+'</div>'
for i,(name,evaluation) in enumerate(stages,1):
    art=''.join('<div class="art">'+image(ROOT/'studies'/f'{i}-{name.lower()}-{file}.svg',True)+'</div>' for file in files)
    first+=f'<div class="rough"><div><h3>{name}</h3><p>{evaluation}</p></div>{art}</div>'
template=Path(__file__).with_name('layout.html').read_text()
(ROOT/'index.html').write_text(template.replace('<!--grid-->',grid).replace('<!--pages-->',pages).replace('<!--first-->',first))
