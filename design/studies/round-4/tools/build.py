"""Build an offline review. Each image is self-contained, including gradient references."""
from draw import root, src, names, files, families, variants
from base64 import b64encode
from html import escape
from pathlib import Path

titles={k:v[0] for k,v in variants.items()}
titles.update({k:v.title() for k,v in families.items()})
tints=['#e2e5ff','#f7ded8','#ffe7cf','#def0d4','#d2eeeb','#f9dcec']
swatches=dict(zip(variants,tints))
descriptions={
'A1':'Five reflective bands and a continuous violet spine',
'A2':'Three wide plum, raspberry and burnt orange bands',
'C1':'An ember-coloured bookmark with a folded tail',
'C2':'A navy bookmark with lime trim and fanned leaves',
'D1':'A solid blue v paired with a three-part teal h',
'D2':'A continuous folded vh in magenta and tangerine',
'A':'The original five slices with upright H','C':'The original teal bookmark with its written name','D':'The original striped violet vh with rounded lettering'}
themes={
'A':('Strata','How much detail can the H carry?',
     'Both versions keep the left stroke intact. The H keeps two verticals while the dot and globe occupy the same opening.',
     'Glacier gives each layer a cut edge. The violet spine catches the same light from top to bottom. At small sizes the reflections merge with the pale infill.',
     'Signal cuts the slice count from five to three. An open V and thicker bar keep the initials clear in one ink. The larger gaps trade some of the original sense of continuity.',
     'IBM’s 8-bar lettering','https://www.ibm.com/design/language/ibm-logos/8-bar/',
     'IBM adjusts stripe weight for optical balance. Signal uses wider gaps to protect the H. Glacier keeps the finer rhythm for larger settings.'),
'C':('Ribbon','Can a fold do the work of an icon?',
     'The full names stay legible independently of the symbol. Each method adds a visible change to the same bookmark.',
     'Ember turns the original diagonal into an amber fold over a plum backing. Count the bands from one to three. A cut-paper version carries the idea into single-colour printing.',
     'Leaf keeps the front bookmark fixed. A second and third leaf open behind it. The lime edge gives the small front face a distinctive accent, although the fan narrows quickly at small sizes.',
     'Firefox’s family palette','https://blog.mozilla.org/press-uk/2019/06/11/firefox-the-evolution-of-a-brand/',
     'Firefox connects several products with shared colours and shapes. Here the changing folds carry the relationship. Ember uses light to show the turn. Leaf relies on its outline.'),
'D':('Syntax','Can the ending carry the family?',
     'The prefixes retain the round letterforms from Round 3. The same vh ends each name, so changes in the lettering do not alter the spelling.',
     'Current keeps the v solid and moves the slices to the h. The blue colon leads the eye to the ending. This is the easiest version to place in a narrow document header.',
     'Sunset folds the rising arm of the v into the h. The diagonal produces depth without a drop shadow. The central join can read as a capital V beside a lowercase h.',
     'Mozilla’s Protocol exploration','https://blog.mozilla.org/opendesign/route-one-protocol-2-0/',
     'Mozilla used web punctuation inside its name. Syntax keeps the actual DID punctuation and places the distinctive gesture in the letters both methods share.')}
def image(key,j,mode='colour',width=0):
    if len(key)==1:
        file=src/families[key]/('grayscale' if mode=='gray' else 'colour')/(files[j]+'.svg')
    else:file=root/'assets'/key/mode/(files[j]+'.svg')
    data=b64encode(file.read_bytes()).decode()
    attr=f' style="width:{width}px"' if width else ''
    return f'<img{attr} alt="{names[j]}. {descriptions[key]}." src="data:image/svg+xml;base64,{data}">'
def heading():
    return '<div class="row columns"><span></span>'+''.join(f'<strong>{n}</strong>' for n in names)+'</div>'
def row(key,interactive=False,mono=False):
    name=titles[key]
    label='Round 3' if len(key)==1 else key
    title=f'<small>{label}</small><span>{name}</span>'
    if interactive:title=f'<a href="#{key[0]}">{title}</a>'
    else:title='<div class="tag">'+title+'</div>'
    cards=''
    for j in range(3):
        modes=['ink'] if mono else ['colour','gray','ink'] if interactive else ['colour']
        cards+=f'<div class="sample" data-key="{key}" data-n="{j}" data-name="{name}" data-role="{names[j]}">'+''.join(f'<div class="art {mode}">{image(key,j,mode)}</div>' for mode in modes)+'</div>'
    return f'<div class="row series-{key[0]}" style="--tint:{swatches.get(key,"#e8e7e2")}">{title}{cards}</div>'
def bar(text):
    return '<nav aria-label="'+text+'"><span>'+text+'</span><a href="#overview">↑ &nbsp; All six</a></nav>'
def detail(key):
    title,question,intro,left,right,source,url,note=themes[key]
    x,y=key+'1',key+'2'
    return f"""<section id="{key}" aria-label="{title} comparison" tabindex="-1">
    {bar(key+' &nbsp; / &nbsp; '+title)}
    <h2>{question}</h2><p class="intro">{intro}</p>
    <div class="group">{heading()}{row(key)}{row(x)}{row(y)}</div>
    <div class="notes"><article><h3>{x} &nbsp; {titles[x]}</h3><p>{left}</p></article>
    <article><h3>{y} &nbsp; {titles[y]}</h3><p>{right}</p></article></div>
    <aside><small>Design reference</small><div><a href="{url}">{source} ↗</a><p>{note}</p></div></aside></section>"""
def proof(k):
    sizes=[16,24,32,48,64] if k[0]=='A' else [48,72,96,128]
    def strip(j):
        return '<div class="strip">'+''.join(f'<span>{image(k,j,width=w)}<b>{w}</b></span>' for w in sizes)+'</div>'
    return f'<div class="test"><div><strong>{k} · {titles[k]}</strong>{strip(0)}</div><div><strong>did:webvh</strong>{strip(2)}</div></div>'
def use(k):
    label=f'<h3>{k} · {titles[k]}</h3>'
    if k[0]=='A':
        demo=f'<div class="browser"><div class="tab">{image(k,0,width=18)}VH Log <span>×</span></div><div class="spec">{image(k,0,width=72)}<div>Verifiable History<br><small>Log specification</small></div></div></div>'
    elif k[0]=='C':
        demo=f'<div class="jacket">{image(k,1,width=157)}<div>Identifier syntax</div><small>Method specification</small></div>'
    else:
        demo=f'<div class="doc"><div>{image(k,2,width=147)}<span aria-hidden="true">☰</span></div><div class="code"># Resolution</div><div class="rule"></div><div class="rule short"></div></div>'
    return '<article>'+label+demo+'</article>'
def practice():
    pairs=''
    for family,caption in zip(families,['Browser tab and log header','DID specification cover','Web method documentation']):
        pairs+='<div class="example"><small>'+caption+'</small><div class="demos">'+use(family+'1')+use(family+'2')+'</div></div>'
    return f"""<section id="use" aria-label="Application examples" tabindex="-1">{bar('Applications')}
    <h2>In use</h2><p class="intro">Each pair uses the same space and the same name. These are illustrative layouts for review.</p>
    <div id="applications">{pairs}</div></section>"""
def build():
    matrix=heading()+''.join(row(k,True) for k in variants)
    pages=''.join(detail(k) for k in families)+practice()
    pages+=f"""<section id="sizes" tabindex="-1" aria-label="Reduction tests">{bar('At small sizes')}
    <h2>Where detail disappears</h2><p class="intro">Each pair shows the log and the longer web method. Widths are in CSS pixels at 100% browser zoom. The PDF scales with the page.</p>
    <div id="reductions">{''.join(proof(k) for k in variants)}</div>
    <p>At 16 px treat A as a family sign. Keep a text label for the two methods. For C and D, compare the web names at 128 px before judging the fine detail.</p></section>
    <section id="print" tabindex="-1" aria-label="Single ink">{bar('Reproduction')}
    <h2>One ink</h2><p class="intro">Solid shapes and open cuts replace highlights, translucent edges and gradients. These marks can be recoloured with a single fill and stroke.</p>
    <div id="inks">{heading()}{''.join(row(k,mono=True) for k in variants)}</div></section>"""
    html=Path(__file__).with_name('layout.html').read_text().replace('<!--matrix-->',matrix).replace('<!--pages-->',pages)
    (root/'index.html').write_text(html)
if __name__=='__main__':build()
