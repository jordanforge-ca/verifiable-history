"""Check grayscale structure, Round 2 continuity and PDF navigation."""
from pathlib import Path
import re
import xml.etree.ElementTree as ET
import fitz
from draw import ROOT
assets=ROOT/'assets'
colour=sorted(assets.rglob('colour/*.svg'))
assert len(colour)==15
for original in colour:
    gray=original.parent.parent/'grayscale'/original.name
    def geometry(p):
        svg=ET.parse(p).getroot()
        assert svg.get('viewBox') and svg.get('role')=='img'
        ids=[node.get('id') for node in svg.iter() if node.get('id')]
        assert len(ids)==len(set(ids))
        return re.sub('#[a-f0-9]{6}','',p.read_text())
    assert geometry(original)==geometry(gray)
    assert all(c[0:2]==c[2:4]==c[4:] for c in re.findall('#([a-f0-9]{6})',gray.read_text()))
syntax=list((assets/'syntax').rglob('*.svg'))
assert len(syntax)==6
for p in syntax:
    assert p.read_bytes()==(ROOT.parent/'round-2'/p.relative_to(ROOT)).read_bytes()
with fitz.open(ROOT/'VH-round-3.pdf') as pdf:
    assert len(pdf)==6
    assert [[link.get('page') for link in page.get_links()] for page in pdf]==[[5,1,2,3,4],[0],[0],[0],[0],[0]]
print('15 pairs checked. All six Syntax originals match. Six PDF pages and ten internal links verified.')
