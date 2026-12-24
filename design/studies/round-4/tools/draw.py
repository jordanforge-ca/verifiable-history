"""Draw Round 4 as portable editable SVG. Read the selected Round 3 originals unchanged."""
from pathlib import Path
import re
from xml.etree import ElementTree as ET
root=Path(__file__).resolve().parents[1]
src=root.parent/'round-3'/'assets'
names=['VH Log','did:vh','did:webvh']
files=['vh-log','did-vh','did-webvh']
families={'A':'strata','C':'ribbon','D':'syntax'}
def original(key,j):
    return (src/families[key]/'colour'/(files[j]+'.svg')).read_text()
def part(body):return body.split('</desc>')[1].split('</svg>')[0]
def box(body):return re.search('viewBox="(.*?)"',body)[1]
def p(d,c,attr=''):return f'<path fill="{c}" d="{d}"{attr}/>'
def g(id,*parts,t=''):
    attr=f' transform="{t}"' if t else ''
    return f'<g id="{id}"{attr}>\n'+'\n'.join(parts)+'\n</g>'
def dot(x,y,r,c):return f'<circle cx="{x}" cy="{y}" r="{r}" fill="{c}"/>'
def gradient(id,cs,axis='x'):
    attrs={'x':'','y':'x2="0" y2="1"','s':'x2="1" y2="1"','r':'x1="0" y1="1" x2="1" y2="0"'}[axis]
    return f'<linearGradient id="{id}" {attrs}>'+''.join(f'<stop offset="{i/(len(cs)-1):.3f}" stop-color="{c}"/>' for i,c in enumerate(cs))+'</linearGradient>'
def ref(id):return f'url(#{id})'
def method(j,c,x=167.5,y=22,s=1):
    if not j:return ''
    data=part(original('A',j)).split('<g id="method">')[1].rsplit('</g>',1)[0].replace('#09264b',c)
    return g('method',data,t=f'translate({x} {y}) scale({s}) translate(-167.5 -22)')
def strips(j):
    body=part(original('A',j)).split('<g id="method">')[0]
    return re.findall('<g id="(.*?)">(.*?)</g>',body,re.S)

def glass(j,mono):
    segments=strips(j)
    defs=[]; components=[]
    # The left diagonal is continuous. Indigo and cyan bands sit on individual polished edges.
    spectrum=[['#3921a3','#7551f3','#3926a9'],['#1f32bc','#347bf6','#2148c5'],['#1035a4','#008acb','#2f58cb','#00799e'],['#045797','#00a5af','#03658c'],['#006568','#00997a','#006768'],['#10124d','#293699','#102657']]
    for i,(label,body) in enumerate(segments):
        body=re.sub(r'<path fill="(#c5dcff|#addbf2|#a8e2e0|#b2e6cd)".*?/>','',body) if mono else body
        body=body.replace('#c5dcff','#dcdbff').replace('#a8e2e0','#b7e9ee')
        color=['#1c3687','#144db2','#0566ac','#007e89','#00835c','#09264b'][i]
        if mono:
            components.append(g(label,body.replace(color,'#131b2c')))
            continue
        if i==5:defs.append(gradient('band5',spectrum[5],'r'))
        else:
            y=25*i
            source=gradient('band'+str(i),spectrum[i])
            defs.append(source.replace(' >',f' gradientUnits="userSpaceOnUse" x1="45" y1="{y}" x2="205" y2="{y+25}">'))
        components.append(g(label,body.replace(color,ref('band'+str(i)))))
        plane=''.join(p(d,'#fff') for d in re.findall('fill="'+color+'" d="(.*?)"',body))
        defs.append(f'<clipPath id="cut{i}">'+plane+'</clipPath>')
        if i<5:
            y=i*25
            facets=p(f'M0 {y}H227V{y+2}H0Z','#ffffff',' opacity=".27"')+p(f'M0 {y+20}H227V{y+22}H0Z','#05164c',' opacity=".22"')
            facets+=p(f'M0 {y} H226 L215 {y+4} L160 {y+10} L62 {y+6} L0 {y+16} Z','#ffffff',' opacity=".085"')
        else:
            facets=p('M5 0 H20 L58 122 L11 22Z','#918bff',' opacity=".35"')+p('M18 0H21L59 122H56Z','#bdfbff',' opacity=".4"')
        components.append(f'<g clip-path="url(#cut{i})">{facets}</g>')
    if not mono and j:defs.append(gradient('orb',['#633ef1','#113d9e','#0e2064'],'s'))
    components.append(method(j,'#131b2c' if mono else ref('orb')))
    if j==1 and not mono:components.append(p('M155 19C160 3 177 8 180 15Q160 14 155 19Z','#fff',' opacity=".32"'))
    return '0 -2 227 126',defs,components

def signal(j,mono):
    ink='#131b2c'; plum,red,orange,edge=[ink]*4 if mono else ['#64174b','#ba2547','#ce4f18','#371637']
    # A wide opening at the top leaves room for a larger identifier.
    pieces=[]
    if not mono:
        pieces.append(g('paper',p('M31 40H91L78 74H42Z','#ffd3bf'),p('M133 80H215V120H133Z','#ffe0bb')))
    pieces.append(g('top',p('M18 0H31Q38 0 40 7L48 34H26Z M79 34L87 7Q89 0 96 0H146V34H113L111 26L108 34Z M204 0H239V34H204Z',plum)))
    pieces.append(g('bar',p('M29 40H50L63.5 74L77 40H107L95 74H42Z M113 40H239V74H113Z',red)))
    pieces.append(g('foot',p('M43 80H93L82 114Q80 120 72 120H53Z M113 80H146V120H113Z M204 80H239V120H204Z',orange)))
    pieces.append(g('spine',p('M1 0H23L61 120H46Q39 120 37 112Z',edge)))
    pieces.append(method(j,edge,175,15,0.96))
    return '0 -9 241 131',[],pieces

def ribbon(j,mono,fan=False):
    body=original('C',j)
    word='<g id="lettering"'+part(body).split('<g id="lettering"')[1]
    dark='#131b2c'
    word=word.replace('#162d38',dark).replace('#007770',dark if mono else ('#137263' if fan else '#bd3827'))
    defs=[]; art=[]
    if not fan:
        defs.extend([gradient('front',['#c22740','#ff6733','#e44115'],'s'),gradient('back',['#421051','#91103f'],'y'),gradient('fold',['#ffbe47','#f36014'],'s')])
        art.append(p('M9 14Q9 3 22 3H68Q81 3 81 16V96L49 71L9 91Z',ref('back')))
        art.append(p('M2 15Q2 3 16 3H68Q54 3 54 18V68L2 96Z',ref('front')))
        art.append(p('M2 96L2 68L81 26V53Z',ref('fold')))
        art.append(p('M48.5 70.7L81 53V96Z','#460e36',' opacity=".6"'))
        for k in range(j):
            y=58-13*k
            art.append(p(f'M2 {y}L54 {y-28}V{y-20}L2 {y+8}Z','#ffda7a'))
        if mono:
            shape='M2 14Q2 3 16 3H68Q81 3 81 16V52L2 95Z'
            for k in range(j+1):
                y=68-13*k
                shape+=f'M2 {y}L54 {y-28}V{y-22}L2 {y+6}Z'
            art=[p(shape,dark,' fill-rule="evenodd"'),p('M54 74L81 60V95Z',dark)]
    else:
        # Fan additional leaves about a common binding. Gaps replace colour in one ink.
        angles=[[0],[16,0],[31,16,0]][j]
        palette=['#112f49','#008675','#8dd633']
        x=[10,6,1][j]
        for idx,angle in enumerate(angles):
            D='M0 9Q0 0 9 0H44Q52 0 52 9V89L26 71L0 89Z'
            if mono and angle:
                D='M39 5H44Q52 5 52 13V53L39 5Z'
            if angle:
                if not mono:D='M7 5H44Q52 5 52 13V65L30 57L9 55Z'
                art.append(g('leaf'+str(idx),p(D,dark if mono else palette[j-idx]),t=f'translate({x} 6) rotate({angle} 6 86)'))
            else:
                if mono:
                    D+=' M0 47L52 20V30L0 57Z'
                    art.append(g('face',p(D,dark,' fill-rule="evenodd"'),t=f'translate({x} 6)'))
                else:
                    art.append(g('face',p(D,palette[0]),p('M0 47L52 20V46L0 74Z','#009779'),p('M0 47L52 20V31L0 59Z','#a7e439'),t=f'translate({x} 6)'))
    return box(body),defs if not mono else [],[g('bookmark',*art),word]


def syntax(j,mono,sunset=False):
    old=original('D',j)
    prefix=part(old).split('<g id="core"')[0]
    x=[0,184,374][j];ink='#131b2c'
    prefix=prefix.replace('#222346',ink).replace('#6143be',ink if mono else ('#bf2562' if sunset else '#2153cb'))
    defs=[]; a=[]
    if sunset:
        defs=[gradient('ray',['#5a1d96','#c21d69','#d73a27','#c65306'],'s'),
              gradient('face',['#ae175c','#e44827','#d04b15'],'y'),
              gradient('return',['#611755','#f3426e'],'r')]
        a=[p('M18 66L34 21Q37 12 46 12H58L35 78Q32 84 25 84H20Z',ref('ray')),
           p('M-3 41Q-6 33 3 33H9Q15 33 18 42L33 81Q31 84 26 84H20Q14 84 11 77Z',ref('return')),
           p('M44 84V12H61Q67 12 67 19V42C79 29 109 31 109 57V76Q109 84 101 84H89V59C89 47 67 50 67 64V84Z',ref('face')),
           p('M44 48V12H61Q67 12 67 19V42L44 68Z','#db205b'),
           p('M44 12L25.8 61L33 80L44 52Z','#40113f',' opacity=".32"')]
        if mono:a=[p('M-3 41Q-6 33 3 33H9Q15 33 18 42L32 81Q31 84 26 84H20Q14 84 11 77Z M23 43L33 19Q36 12 46 12H61Q67 12 67 19V42C79 29 109 31 109 57V76Q109 84 101 84H89V59C89 47 67 50 67 64V84H46V36L33 72Z',ink)]
    else:
        colors=[ink]*4 if mono else ['#102450','#213dc4','#1267cf','#007e7a']
        a=[p('M-3 39 Q-6 32 3 32H11Q16 32 18 39L31 78Q30 84 24 84H19Q13 84 11 78Z',colors[0]),
           p('M22 53L29 36Q30 32 36 32H48L32 78Q30 84 24 84Z',colors[1]),
           p('M53 27V16Q53 7 62 7H71V27Z',colors[1]),
           p('M53 32H71V39Q78 32 88 32Q104 32 109 49H53Z',colors[2]),
           p('M53 54H73Q71 57 71 63V84H62Q53 84 53 75Z M88 54H109Q110 56 110 61V75Q110 84 101 84H91V64Q91 57 88 54Z',colors[3])]
    return f'-7 4 {x+121} 84',defs if not mono else [],[prefix,g('core',*a,t=f'translate({x} 0)')]

variants={'A1':('Glacier',glass),'A2':('Signal',signal),'C1':('Ember',ribbon),'C2':('Leaf',lambda j,m:ribbon(j,m,True)),'D1':('Current',syntax),'D2':('Sunset',lambda j,m:syntax(j,m,True))}
def draw():
    for key,(title,func) in variants.items():
        for j,filename in enumerate(files):
            for mode in ('colour','ink','gray'):
                view,defs,art=func(j,mode=='ink')
                body='\n'.join(s.rstrip() for s in art)
                if defs:body='<defs>\n'+'\n'.join(defs)+'\n</defs>\n'+body
                if mode=='gray':
                    def grayscale(m):
                        rgb=[int(m[0][i:i+2],16)/255 for i in [1,3,5]]
                        y=sum(w*(x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4) for x,w in zip(rgb,[.2126,.7152,.0722]))
                        return '#'+('%02x'%round((1.055*y**(1/2.4)-.055)*255))*3
                    body=re.sub('#[0-9a-fA-F]{6}\\b',grayscale,body)
                folder=root/'assets'/key/mode
                folder.mkdir(parents=True,exist_ok=True)
                data=f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{view}" role="img" aria-label="{title} · {names[j]}">\n<title>{title} · {names[j]}</title>\n{body}\n</svg>\n'
                ET.fromstring(data)
                (folder/(filename+'.svg')).write_text("\n".join(line.rstrip() for line in data.splitlines())+"\n")
if __name__=='__main__':draw()
