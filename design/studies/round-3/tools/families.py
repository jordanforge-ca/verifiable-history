"""Round 3. The three new designs use editable paths. Syntax is copied unchanged."""
from draw import ROOT, files, group, disk, poly, svg, line, path
from tone import gray
import re

navy='#09264b'
blue=['#1c3687','#144db2','#0566ac','#007e89','#00835c']

def globe(x,y,r,c):
    half=path('M-26 -2.5 A26.12 26.12 0 0 1 -6.6 -25.27 Q-14 -15 -14 -2.5Z M-9 -2.5 Q-9 -16 0 -26 Q9 -16 9 -2.5Z M14 -2.5 Q14 -15 6.6 -25.27 A26.12 26.12 0 0 1 26 -2.5Z',c)
    return f'<g transform="translate({x} {y}) scale({r/26:.4f}) rotate(-19)">'+half+'<g transform="scale(1 -1)">'+half+'</g></g>'

def strata(j):
    parts=[]
    # Each slice contains the same full-height H. Its upper aperture carries the method.
    for i,c in enumerate(blue):
        y=25*i; z=y+22
        pieces=[]
        if i==1:pieces.append(path('M30 25H102V47H36Z','#c5dcff'))
        if i==2:pieces.append(path('M44 50H80L70 72H52Z','#addbf2'))
        if i in (1,3,4) and (i!=1 or not j):
            pieces.append(path(f'M137 {y}H197V{z}H137Z',['','#c5dcff','','#a8e2e0','#b2e6cd'][i]))
        if i==0:
            pieces.extend([path('M17 0H28 Q36 0 38.38 7L43.48 22H23Z',c),path('M79.52 22L84.62 7Q87 0 96 0H139Q143 0 143 4V22Z M192 22V4Q192 0 196 0H221Q225 0 225 4V22Z',c)])
        else:
            if i<3:
                pieces.extend([poly([(17+.31*y,y),(36+.34*y,y),(36+.34*z,z),(17+.31*z,z)],c),
                    poly([(87-.34*y,y),(122-.34*y,y),(122-.34*z,z),(87-.34*z,z)],c)])
            else:pieces.append(poly([(17+.31*y,y),(122-.34*y,y),(122-.34*z,z),(17+.31*z,z)],c))
            if i==2:pieces.append(path('M110 50H225V72H110Z',c))
            elif i==4:pieces.append(path('M110 100H143V118Q143 122 139 122H114Q110 122 110 118Z M192 100H225V118Q225 122 221 122H196Q192 122 192 118Z',c))
            else:pieces.append(path(f'M110 {y}H143V{z}H110Z M192 {y}H225V{z}H192Z',c))
        parts.append(group('state-'+str(i+1),*pieces))
    parts.append(group('origin',path('M5 0H21L58.82 122H45Q39 122 37 115L2.9 6Q1 0 5 0Z',navy)))
    if j:parts.append(group('method',disk(167.5,23,17,navy) if j==1 else globe(167.5,22,20,navy)))
    return '0 -2 227 126',parts

def compact(j):
    parts=[path('M0 0H3.2L5.4 7.6L7.6 0H13V4.5H19V0H22V12H19V7.5H13V12H10V2.1L7 12H3.8Z',navy)]
    parts.append(path('M10 4.5H22V7.5H10Z M6.298 4.5H9.31L8.388 7.5H5.43Z','#0566ac'))
    parts.append(path('M5.43 7.5H8.388L7 12H6.67L5.4 7.6Z M10 7.5H13V12H10Z M19 7.5H22V12H19Z','#007a67'))
    if j==1:parts.append(disk(16,1.7,1.55,'#007e89'))
    if j==2:parts.append(path('M14 1.95A2 2 0 0 1 17.5 .35ZM14.5 3A2 2 0 0 0 18 1.4Z','#007e89'))
    return '0 -1 22 13.5',parts

def ledger(j):
    ink='#53213b'
    pieces=[path('M4 12Q4 4 12 4 Q54 4 87 27 V140 Q54 119 12 119 Q4 119 4 111Z',ink),
            path('M96 27 Q127 4 171 4 Q179 4 179 12 V111Q179 119 171 119 Q128 119 96 140Z','#ad3925'),
            path('M4 129 Q53 129 85 151 Q51 142 14 143 Q4 143 4 135Z M179 129V135 Q179 143 169 143 Q132 142 98 151 Q130 129 179 129Z','#d45b18')]
    pieces+=[path('M14 30Q23 30 32 32L46 83L60 39L77 46L54 108L36 102Z','#fff7ed')]
    if not j:
        pieces.append(path('M108 49L123 42V65L149 58V35L164 33V98L149 100V74L123 81V105L108 111Z','#fff7ed'))
    if j==1:
        pieces+=[disk(137,54,16,'#fff7ed'),path('M110 107 Q109 76 137 76 Q160 76 165 96 Q135 96 110 107Z','#fff7ed')]
    if j==2:pieces.append(globe(137,69,32,'#fff7ed'))
    return '0 0 183 155',pieces

def word(text):
    ink='#162d38'
    bowl='M40 44.5 A17.5 16.5 0 1 1 5 44.5 A17.5 16.5 0 1 1 40 44.5Z'
    glyphs={
        'V':(62,'M0 6H13L29.5 51L46 6H59L36 65H23Z'),
        'H':(60,'M4 6H16V29H44V6H56V65H44V40H16V65H4Z'),
        'L':(51,'M5 6H17V54H46V65H5Z'),
        'o':(51,bowl),'g':(51,bowl+' M40 24V64 C41 86 19 88 6 78'),
        'd':(55,bowl+' M40 3V65'),'b':(52,bowl+' M5 3V65'),
        'i':(19,'M5 24V65'),':':(23,''),' ':(21,''),
        'w':(66,'M-1 24H11L18 50L26 24H37L45 50L52 24H64L51 65H40L31.5 39L23 65H12Z'),
        'e':(52,'M38 56 C28 66 5 63 5 44 C5 22 40 22 40 45 H6'),
        'v':(49,'M-1 24H11L22 53L33 24H45L28 65H16Z'),
        'h':(52,'M5 3V65 M5 44C5 23 38 22 38 42V65')}
    x=0; parts=[]
    for ch in text:
        w,d=glyphs[ch]
        body=''
        if ch=='i':body=disk(5,10,6.5,ink)
        if ch==':':body=disk(6,32,6.5,'#007770')+disk(6,59,6.5,'#007770')
        if d:body+=path(d,ink) if ch in 'VHLwv' else path(d,'none',f' stroke="{ink}" stroke-width="10.5" stroke-linejoin="round"')
        parts.append(f'<g transform="translate({x} 0)">{body}</g>')
        x+=w
    return x,parts

def ribbon(j):
    ink='#064f57'
    parts=[group('marker',path('M3 15Q3 4 14 4H69Q79 4 79 15V93L41 70L3 93Z',ink),
       path('M3 15Q3 4 14 4H25V80L3 93Z','#002f41'),
       path('M25 4H69Q79 4 79 15V36L25 63Z','#008476'),
       path('M25 63L79 36V55L25 80Z','#85dfcd'))]
    if j:
        parts.append(path('M25 50L79 23V32L25 59Z','#85dfcd'))
    if j==2:
        parts.append(path('M25 37L76 11Q79 14 79 19L25 46Z','#85dfcd'))
    w,letters=word(['VH Log','did:vh','did:webvh'][j])
    parts.append('<g id="lettering" transform="translate(101 12)">'+''.join(letters)+'</g>')
    return f'0 0 {104+w} 100',parts

alts={'strata':['Five layers draw a V beside an upright H.','A dot sits above the crossbar of the layered VH.','A small globe sits above the crossbar of the layered VH.'],
'ledger':['An open book with one initial on each page.','The V faces an identification portrait.','The V faces a globe.'],
'ribbon':['A woven bookmark beside '+n+'.' for n in ['VH Log','did:vh','did:webvh']],
'compact':['Upright VH.','Upright VH with a dot.','Upright VH with a split dot.']}
if __name__=='__main__':
    for family in (strata,compact,ledger,ribbon):
        for j,filename in enumerate(files):
            box,shapes=family(j)
            key=family.__name__
            content=svg(key.title(),j,box,shapes,alts[key][j])
            for tone in ['colour','grayscale']:
                folder=ROOT/'assets'/('strata/small' if key=='compact' else key)/tone
                folder.mkdir(parents=True,exist_ok=True)
                (folder/(filename+'.svg')).write_text(content if tone=='colour' else re.sub('#[0-9a-f]{6}',gray,content))
