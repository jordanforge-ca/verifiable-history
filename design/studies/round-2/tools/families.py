"""Export the review masters. Edit the path coordinates here or work in the individual SVGs."""
from draw import ROOT, roles, files, n, group, disk, poly, svg, line, path, cos, sin, pi
import re

def strata(j):
    parts=[]
    # Vertical cuts stop against the unbroken outside diagonal. The infill sits underneath.
    for k,c in enumerate(['#1c3687','#144db2','#0566ac','#007e89','#00835c']):
        y=25*k; b=y+22
        def bar(x,s,w):
            return poly([(x+s*y,y),(x+w+s*y,y),(x+w+s*b,b),(x+s*b,b)],c,1.6)
        seg=[]
        if k==1:
            seg.append(poly([(30,25),(142-10,25),(142-18.8,47),(38,47)],'#c5dcff'))
            if not j:seg.append(poly([(118,25),(215,25),(205,47),(108,47)],'#c5dcff'))
        if k>=3:
            seg.append(poly([(115-.4*y,y),(209-.4*y,y),(209-.4*b,b),(115-.4*b,b)],['#a8e2e0','#b2e6cd'][k-3]))
        if k==0:
            seg+=[path('M18 0H37Q45 0 48 8L53.25 22H26Z',c),path('M92.2 22L98 8Q101 0 109 0H142L133.2 22Z',c)]
            if not j:seg.append(path('M184.2 22L190 8Q193 0 201 0H229Q235 0 232.6 6L226.2 22Z',c))
        elif k==2:
            seg+=[path('M38 50H215L206.2 72H46Z',c),path('M63.75 50H81L73 72Z','#addbf2')]
        else:
            if k==1:seg+=[bar(18,.375,27),bar(101,-.4,41)]
            else:seg.append(poly([(18+.375*y,y),(142-.4*y,y),(142-.4*b,b),(18+.375*b,b)],c,1.5))
            if k>2 or not j:seg.append(bar(193,-.4,42))
        parts.append(group('layer-'+str(k+1),*seg))
    parts.append(group('origin',path('M6 0H23L68.75 122H54Q46 122 43 114L2.5 6Q.2 0 6 0Z','#09264b')))
    if j==1:parts.append(group('identifier',disk(205,21,23,'#173f98')))
    if j==2:
        # Leave clear paper between six spherical segments.
        half=path('M-26 -2.4 A26.11 26.11 0 0 1 -6.6 -25.27 Q-14 -15 -14 -2.4Z M-9 -2.4 Q-9 -16 0 -26 Q9 -16 9 -2.4Z M14 -2.4 Q14 -15 6.6 -25.27 A26.11 26.11 0 0 1 26 -2.4Z','#173f98')
        parts.append(group('web','<g transform="translate(205 19) rotate(-19)">',half,'<g transform="scale(1 -1)">'+half+'</g>','</g>'))
    return '0 -11 236 136',parts

def horizon(j):
    # One invariant shoreline. Each white channel is open to the background.
    parts=[group('tide',
        path('M3 88 C36 38 101 42 175 73 C137 69 130 97 80 81 C51 71 31 71 3 88Z','#a02b32'),
        path('M3 98 C63 58 88 130 177 81 C172 90 167 100 158 108 C102 133 54 89 13 118 Q7 110 3 98Z','#c44421'),
        path('M20 126 C58 99 96 139 148 118 C119 154 54 159 20 126Z','#cb550a'))]
    if j:parts.append(group('identifier',disk(80,18,23,'#702247')))
    if j==2:parts.append(group('meridian',line('M10 60 C26 -55 149 -60 170 51','#702247',14),line('M97 -25 Q128 0 130 47','#702247',10)))
    return ['0 48 180 104','0 -9 180 163','0 -41 180 195'][j],parts

def bloom(j):
    parts=[]
    colors=['#112b55','#174799','#0564b2','#007e8c','#08845e','#5c8229']
    for k in range([3,4,6][j]):
        parts.append(f'  <g id="page-{k+1}" transform="rotate({k*60-60} 100 100)">'+path('M85 81 Q43 51 63 10 C84 3 107 1 130 9 Q98 21 85 81Z',colors[k])+'</g>')
    if j:parts.append(group('identifier',disk(100,100,16,'#102b4f')))
    return ['-2 0 204 144','-2 0 204 188','-2 0 204 200'][j],parts

def syntax(j):
    ink='#222346'
    # Custom round lowercase. The open counters and ascenders are shared across the word.
    def glyph(ch,x):
        bowl='M43 59 A19.5 19.5 0 1 1 4 59 A19.5 19.5 0 1 1 43 59 Z'
        shape={
            'd':line(bowl+' M43 13V78',ink,13),
            'b':line(bowl+' M4 13V78',ink,13),
            'i':line('M7 40V78',ink,13)+disk(7,18,7.6,ink),
            ':':disk(9,43,8,'#6143be')+disk(9,75,8,'#6143be'),
            'w':line('M4 40L16 78L31 41L46 78L58 40',ink,13),
            'e':line('M40 73 C23 86 4 76 4 59 C4 34 41 31 42 58 H7',ink,12)
        }[ch]
        return f'    <g transform="translate({x} 0)">{shape}</g>'
    parts=[]
    x=0
    if j:
        for ch in ('did:' if j==1 else 'did:web'):
            parts.append(glyph(ch,x))
            x+={'d':61,'b':59,'e':58,'w':73,'i':28,':':34}[ch]
    parts.append(f'  <g id="core" transform="translate({x} 0)">')
    parts.extend([
        path('M27 47L30 38 Q32 33 37 33 H48 L43 47Z M53 28V15 Q53 7 61 7 Q69 7 69 15 V28Z','#5234a5'),
        path('M21 65L26 51 H42L37 65Z M53 32H69V38 C79 29 101 30 104 47H53Z','#753bbb'),
        path('M20 82L20 69H36L32 79Q30 84 25 84Z M53 51H70V65H53Z M88 51H105V65H88Z','#99369c'),
        path('M53 69H70V77Q70 84 62 84H61Q53 84 53 77Z M88 69H105V77Q105 84 97 84H96Q88 84 88 77Z','#bd2b67'),
        path('M-3 41 Q-6 33 2 33 H8 Q12 33 14 39 L29 83 Q27 84 24 84 H18 Q13 84 11 78Z','#302266')])
    parts.append('  </g>')
    return f'-7 4 {x+117} 84',parts


def compact(j):
    # Coarser drawing for reduction. Keep the notch, stem and a broad cut through the web dot.
    parts=[group('top',
          path('M2 0H5L7 5H4Z M10 0H15L13 5H8Z'+(' M19 0H24L22 5H17Z' if j==0 else ''),'#183f99')),
          group('middle',path('M4 6H22L20.4 10H5Z','#006ca8')),
          group('foot',path('M5 11H11L9.4 15H5Z M14.6 11H20L18.4 15H13Z','#00785d')),
          group('origin',path('M0 0H3L8 15H5Z','#09264b'))]
    if j==1:parts.append(disk(20.7,2,2.8,'#183f99'))
    if j==2:parts.append(path('M17.7 2.3 A3.2 3.2 0 0 1 23.3 .1Z M18.2 3.9 A3.2 3.2 0 0 0 23.9 1.7Z','#183f99'))
    return '-.2 -1.5 24.6 16.8',parts

descriptions={
'strata':['A dark diagonal holds five blue to green layers together. Lighter bands fill the spaces within VH.',
          'The upper right stroke of the H becomes a single dot over the five layers.',
          'A tilted meridian and equator cross the dot on the right of the layered VH.'],
'horizon':['Three curved bands follow the contour of one shoreline.',
           'A disc rises from the shoulder of the top band.',
           'A curved meridian and an arc turn the disc and shore into a small world.'],
'bloom':['Three successive blue pages fan out from one open centre.',
         'A fourth page turns around a newly visible dark centre.',
         'Six pages complete a circle around the same dark centre.'],
'syntax':['A lowercase vh with a solid entry stroke and violet to rose horizontal slices.',
          'Hand-drawn did, a colon and the layered vh in one continuous line of type.',
          'The letters web sit between the colon and the same layered vh.'],
'compact':['Three bands and an uninterrupted stroke form VH.','VH with a single dot.','VH with a diagonally divided dot.']}
def luminance(c):
    channels=[int(c[i:i+2],16)/255 for i in (1,3,5)]
    return sum(w*(x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4) for w,x in zip([.2126,.7152,.0722],channels))
# Separate the final two bands in grayscale even though their colour luminance is close.
steps={'#09264b':'#202020','#1c3687':'#333333','#144db2':'#474747','#0566ac':'#595959','#007e89':'#696969','#00835c':'#797979'}
def gray(m):
    if m[0] in steps:return steps[m[0]]
    y=luminance(m[0])
    value=round(255*(12.92*y if y<=.0031308 else 1.055*y**(1/2.4)-.055))
    return '#'+('%02x'%value)*3
def render():
    for f in [strata,horizon,bloom,syntax,compact]:
        for j in range(3):
            box,parts=f(j)
            name=f.__name__
            content=svg(name.title() if name!='compact' else 'Strata small',j,box,parts,descriptions[name][j])
            for treatment in ['colour','grayscale']:
                root=ROOT/'assets'/('strata/small' if name=='compact' else name)/treatment
                root.mkdir(parents=True,exist_ok=True)
                ink=content if treatment=='colour' else re.sub('#[0-9a-f]{6}',gray,content)
                (root/(files[j]+'.svg')).write_text(ink)
if __name__=='__main__':render()
