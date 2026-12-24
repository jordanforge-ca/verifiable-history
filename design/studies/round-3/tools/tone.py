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
