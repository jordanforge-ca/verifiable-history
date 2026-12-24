"""Round 2. Draw transparent assets with explicit paths and no external dependencies."""
from pathlib import Path
from math import hypot, sin, cos, pi
from html import escape
import re

ROOT = Path(__file__).resolve().parents[1]
roles=['VH Log','did:vh','did:webvh']
files=['vh-log','did-vh','did-webvh']
def n(x):return f'{x:.2f}'.rstrip('0').rstrip('.')
def xy(p):return ' '.join(map(n,p))
def path(d,c,attr=''):
    return f'    <path fill="{c}" d="{d}"{attr}/>'
def disk(x,y,r,c):
    return f'    <circle cx="{x}" cy="{y}" r="{r}" fill="{c}"/>'
def line(d,c,w):
    return path(d,'none',f' stroke="{c}" stroke-width="{w}" stroke-linejoin="round" stroke-linecap="round"')
def poly(points,c,r=0):
    if not r:return path('M'+' L'.join(map(xy,points))+'Z',c)
    def offset(a,b):
        x,y=b[0]-a[0],b[1]-a[1]
        k=min(.45,r/max(.001,hypot(x,y)))
        return a[0]+x*k,a[1]+y*k
    d=''
    for i,p in enumerate(points):
        d+=('M' if i==0 else ' L')+xy(offset(p,points[i-1]))+' Q'+xy(p)+' '+xy(offset(p,points[(i+1)%len(points)]))
    return path(d+'Z',c)
def group(label,*parts):
    return '  <g id="'+label+'">\n'+'\n'.join(parts)+'\n  </g>'
def svg(name,j,box,parts,desc):
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{box}" role="img" aria-labelledby="title description">\n  <title id="title">{name} · {roles[j]}</title>\n  <desc id="description">{escape(desc)}</desc>\n'+'\n'.join(parts)+'\n</svg>\n'

blue=['#172c69','#2045a5','#0667b8','#007e91','#00876d']
def strata(j):
    parts=[]
    for i,c in enumerate(blue):
        y=24*i; b=y+21
        def piece(a,s,w):
            return poly([(a+s*y,y),(a+s*y+w,y),(a+s*b+w,b),(a+s*b,b)],c,2)
        right=231 if i>=2 or not j else 138
        if i:parts.append(poly([(20+.36*y,y),(right-.39*y,y),(right-.39*b,b),(20+.36*b,b)],['','#c4d7ff','#b2e2f0','#ade5dd','#b6ecdc'][i]))
        parts.append(piece(20,.36,23))
        parts.append(piece(98,-.39,133 if i==2 else 40))
        if not j or i>=3:parts.append(piece(191,-.39,40))
    parts.append(poly([(0,0),(22,0),(64.12,117),(42.12,117)],'#0b2044',4))
    if j:parts.append(disk(203,17,22,'#12489b'))
    if j==2:parts.extend([line('M182 17H224 M203 -4Q183 17 203 38 Q223 17 203 -4','#ffffff',3)])
    return '-3 -7 238 127',parts

def horizon(j):
    parts=[]
    for i,c in enumerate(['#b7392b','#cd5223','#e28229']):
        y=64+32*i
        parts.append(path(f'M5 {y} Q85 {y-51} 165 {y} V{y+24} Q85 {y-27} 5 {y+24} Z',c))
    if j:parts.append(disk(85,11,22,'#782351'))
    if j==2:parts.append(line('M25 41 Q85 -79 145 41','#782351',9))
    return '0 -27 170 182',parts

def bloom(j):
    parts=[]
    for k in range(3+j):
        angle=-90+k*60
        parts.append(f'  <g transform="rotate({angle} 90 90)">'+path('M90 84 Q30 36 83 4 Q133 27 90 84Z',['#003c41','#007267','#319265','#64851d','#bc651b'][k])+'</g>')
    if j:parts.append(disk(90,90,13,'#142f3b'))
    return '-2 -3 184 186',parts

def contour(j):
    parts=[]
    for k,c in enumerate(['#392166','#643aac','#9260c6']):
        r=28+k*25
        parts.append(line(f'M{90-r} 123 V88 A{r} {r} 0 0 1 {90+r} 88 V{118-k*13}',c,16))
    parts.append(line('M90 86 V151','#392166',16) if not j else line('M90 117 V151','#392166',16))
    if j:parts.append(disk(90,89,12,'#392166'))
    if j==2:parts.append(line('M35 150 C80 185 150 159 168 99','#643aac',15))
    return '0 -1 180 181',parts

def syntax(j):
    a=['#0b3643','#08786f','#227fb3']
    parts=[poly([(0,0),(34,0),(66,108),(32,108)],a[0],6)]
    for k,c in enumerate(a):
        y=k*38
        for x in ([94] if k==1 else [94,172]):
            w=112 if k==1 else 34
            parts.append(poly([(x-.53*y,y),(x+w-.53*y,y),(x+w-.53*(y+32),y+32),(x-.53*(y+32),y+32)],c,4))
    if j:parts.extend([disk(-17,35,12,a[1]),disk(-17,79,12,a[1])])
    if j==2:
        for x in [-92,-68]:parts.append(line(f'M{x} 98l25 -84',a[1],14))
    return ['-2 -2 211 112','-32 -2 241 112','-103 -2 312 112'][j],parts

def fold(j):
    parts=[]
    for k,c in enumerate(['#0b2638','#086380','#01917c']):
        y=71-32*k
        parts.append(poly([(3,y+34),(80,y),(157,y+34),(80,y+68)],c,9))
    if j:parts.append(disk(80,41,17,'#ffffff'))
    if j==2:parts.extend([line('M55 27 Q13 45 67 54 M103 55 Q144 37 93 27','#ffffff',6)])
    return '0 3 160 141',parts

def studies():
    for idx,f in enumerate([strata,horizon,bloom,contour,syntax,fold],1):
        for j in range(3):
            box,parts=f(j)
            (ROOT/'studies'/f'{idx}-{f.__name__}-{files[j]}.svg').write_text(svg(f.__name__.title(),j,box,parts,'First drawing for the family comparison.'))
if __name__=='__main__':studies()
