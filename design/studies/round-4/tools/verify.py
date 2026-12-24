"""Verify all exports and review links. Run after check.cjs."""
import re
from xml.etree import ElementTree as ET
import fitz
from draw import root, files, variants

arts=root/'assets'
assert len(list(arts.rglob('*.svg')))==54
for key in variants:
    for name in files:
        source={}
        for mode in ['colour','gray','ink']:
            path=arts/key/mode/(name+'.svg')
            source[mode]=data=path.read_text()
            svg=ET.fromstring(data)
            ids=[element.attrib['id'] for element in svg.iter() if 'id' in element.attrib]
            assert len(set(ids))==len(ids)
            assert all(ref in ids for ref in re.findall(r'url\(#(.*?)\)',data))
            assert 'href=' not in data and '<text' not in data and '<image' not in data
            assert svg.get('aria-label')
            colors=set(re.findall('#([a-f0-9]{6})',data))
            if mode=='gray':assert all(c[:2]==c[2:4]==c[4:] for c in colors)
            if mode=='ink':assert colors=={'131b2c'} and 'opacity' not in data
        def shapes(mode):return re.sub('#[a-f0-9]{6}','',source[mode])
        assert shapes('colour')==shapes('gray')
with fitz.open(root/'VH-round-4.pdf') as doc:
    assert len(doc)==7
    links=[link for page in doc for link in page.get_links()]
    assert sum('uri' in link for link in links)==3
    assert [link.get('page') for link in links if 'page' in link]==[4,5,6,1,1,2,2,3,3]+6*[0]
print('54 SVGs, 18 matched grayscale pairs, 18 one-ink drawings, 7 pages and 18 links verified.')
