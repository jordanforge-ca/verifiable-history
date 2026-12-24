"""Round 3. Draw transparent assets with explicit paths and no external dependencies."""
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
