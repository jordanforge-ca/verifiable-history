"""Check exported paths, grayscale geometry and contrast on white."""
import re
from xml.etree import ElementTree as ET
from families import ROOT, luminance
assets=sorted((ROOT/'assets').rglob('*.svg'))
assert len(assets)==30
for source in list((ROOT/'studies').glob('*.svg'))+assets:
    root=ET.parse(source).getroot()
    assert root.get('viewBox')
    assert all(node.tag.split('}')[-1] in ['svg','path','g','circle','title','desc'] for node in root.iter())
    ids=[node.get('id') for node in root.iter() if node.get('id')]
    assert len(ids)==len(set(ids))
def ratio(a,b='#ffffff'):
    x,y=sorted([luminance(a),luminance(b)])
    return (y+.05)/(x+.05)
def inks(text):
    return re.findall('#[a-f0-9]{6}',text)
for file in assets:
    if file.parent.name!='colour':continue
    colour=file.read_text()
    gray=(file.parent.parent/'grayscale'/file.name).read_text()
    assert re.sub('#[a-f0-9]{6}','',colour)==re.sub('#[a-f0-9]{6}','',gray)
    assert all(c[1:3]==c[3:5]==c[5:] for c in inks(gray))
    for drawing in (colour,gray):
        for c in inks(drawing):
            if luminance(c)>.56:
                assert file.parent.parent.name=='strata'
            else:
                assert ratio(c)>=4.25
    if file.parent.parent.name=='strata':
        for drawing in (colour,gray):
            contrasts=[]
            for section in drawing.split('id="layer-')[1:]:
                colours=inks(section.split('</g>')[0])
                values=[ratio(c,d) for c in colours if luminance(c)>.56 for d in colours if luminance(d)<.56]
                contrasts.extend(values)
            assert min(contrasts)>=3
            print(file.stem,round(min(contrasts),2))
print('All 15 colour / grayscale pairs match. All SVGs parse.')
