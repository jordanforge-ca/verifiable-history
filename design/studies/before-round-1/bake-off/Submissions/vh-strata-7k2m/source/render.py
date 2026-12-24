"""Render SVG files to PNG with headless Chrome. usage: render.py out.png in.svg [scale] [bg-hex8]"""
import re, subprocess, sys, os
CH = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
def size(svg):
    t = open(svg).read(4000)
    w = float(re.search(r'<svg[^>]*\swidth="([\d.]+)"', t).group(1))
    h = float(re.search(r'<svg[^>]*\sheight="([\d.]+)"', t).group(1))
    return w, h
def render(svg, png, scale=1, bg="FFFFFFFF"):
    w, h = size(svg)
    import math
    subprocess.run([CH, "--headless=new", "--disable-gpu", "--hide-scrollbars",
                    f"--default-background-color={bg}", f"--force-device-scale-factor={scale}",
                    f"--window-size={math.ceil(w)},{math.ceil(h)}", f"--screenshot={png}",
                    "file://" + os.path.abspath(svg)], capture_output=True, check=True)
if __name__ == "__main__":
    render(sys.argv[2], sys.argv[1], float(sys.argv[3]) if len(sys.argv) > 3 else 1,
           sys.argv[4] if len(sys.argv) > 4 else "FFFFFFFF")
