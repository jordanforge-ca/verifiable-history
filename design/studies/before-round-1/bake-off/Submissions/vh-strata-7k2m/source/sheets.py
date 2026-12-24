"""Preview sheets: full-colour comparison, CVD simulation, small sizes, variants.

    python3 sheets.py <submission-dir> <scratch-dir>
"""
import json
import os
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFont

sys.path.insert(0, os.path.dirname(__file__))
from render import render  # noqa: E402
from color import MACHADO, contrast, simulate, oklab_L  # noqa: E402

SUB, TMP = sys.argv[1], sys.argv[2]
PRE = os.path.join(SUB, "previews")
os.makedirs(PRE, exist_ok=True)
meta = json.load(open(os.path.join(SUB, "source", "build-metadata.json")))


def font(sz):
    for p in ("/System/Library/Fonts/Helvetica.ttc", "/System/Library/Fonts/Supplemental/Arial.ttf"):
        if os.path.exists(p):
            return ImageFont.truetype(p, sz)
    return ImageFont.load_default()


def rend(svg, scale=2, bg="FFFFFFFF"):
    out = os.path.join(TMP, os.path.basename(svg).replace(".svg", f"@{scale}.png"))
    render(os.path.join(SUB, svg), out, scale, bg)
    return Image.open(out).convert("RGBA")


def fit(im, box_w, box_h):
    r = min(box_w / im.width, box_h / im.height)
    return im.resize((max(1, round(im.width * r)), max(1, round(im.height * r))), Image.LANCZOS)


# ---------------------------------------------------------------------------
def comparison(files, out, title, bg=(255, 255, 255), fg=(40, 40, 40), bghex="FFFFFFFF", caption=None):
    ims = [rend(f, 3, bghex) for f in files]
    BW, BH, M = 620, 620, 70
    sheet = Image.new("RGB", (M + len(ims) * (BW + M), BH + 2 * M + 90), bg)
    d = ImageDraw.Draw(sheet)
    d.text((M, 26), title, fill=fg, font=font(26))
    for i, im in enumerate(ims):
        f = fit(im, BW, BH)
        x = M + i * (BW + M) + (BW - f.width) // 2
        y = M + 30 + (BH - f.height) // 2
        sheet.paste(f, (x, y), f)
        d.text((M + i * (BW + M), BH + M + 50), caption[i] if caption else files[i], fill=fg, font=font(20))
    sheet.save(os.path.join(PRE, out))


# ---------------------------------------------------------------------------
def to_lin(a):
    a = a / 255.0
    return np.where(a <= 0.04045, a / 12.92, ((a + 0.055) / 1.055) ** 2.4)


def to_srgb(a):
    a = np.clip(a, 0, 1)
    return np.where(a <= 0.0031308, 12.92 * a, 1.055 * a ** (1 / 2.4) - 0.055) * 255


def sim_image(im, kind):
    arr = np.asarray(im.convert("RGB")).astype(float)
    lin = to_lin(arr)
    if kind == "grayscale":
        y = lin @ np.array([0.2126, 0.7152, 0.0722])
        out = np.stack([y, y, y], -1)
    else:
        out = lin @ np.array(MACHADO[kind]).T
    return Image.fromarray(to_srgb(out).round().astype(np.uint8))


def cvd_sheet():
    files = ["vh.svg", "did-vh.svg", "did-webvh.svg"]
    ims = [Image.alpha_composite(Image.new("RGBA", i.size, "white"), i) for i in (rend(f, 2) for f in files)]
    kinds = ["normal", "grayscale", "protanopia", "deuteranopia", "tritanopia"]
    BW, BH, M = 330, 330, 30
    sheet = Image.new("RGB", (190 + len(files) * (BW + M), M + len(kinds) * (BH + M) + 40), "white")
    d = ImageDraw.Draw(sheet)
    for r, k in enumerate(kinds):
        d.text((20, M + r * (BH + M) + BH // 2 - 10), k, fill=(30, 30, 30), font=font(20))
        for c, im in enumerate(ims):
            s = im.convert("RGB") if k == "normal" else sim_image(im, k)
            f = fit(s, BW, BH)
            sheet.paste(f, (190 + c * (BW + M) + (BW - f.width) // 2, M + r * (BH + M) + (BH - f.height) // 2))
    d.text((20, sheet.height - 34), "Simulation: Machado, Oliveira & Fernandes (2009) severity-1.0 matrices in linear sRGB; "
           "grayscale = WCAG relative luminance. Applied to Chrome renders.", fill=(90, 90, 90), font=font(15))
    sheet.save(os.path.join(PRE, "cvd-simulation.png"))


def contrast_table():
    pal = meta["palette"]
    kinds = ["normal", "grayscale", "protanopia", "deuteranopia", "tritanopia"]
    rows = []
    for i, (s, t) in enumerate(zip(pal["strong"], pal["tint"])):
        row = {"band": i + 1, "strong": s, "tint": t}
        for k in kinds:
            ss = s if k == "normal" else simulate(s, k)
            tt = t if k == "normal" else simulate(t, k)
            row[k] = round(contrast(ss, tt), 2)
        row["strong_vs_anchor"] = round(contrast(s, pal["anchor"]), 2)
        row["tint_vs_white"] = round(contrast(t, "#FFFFFF"), 2)
        row["oklab_L_strong"] = round(oklab_L(s), 3)
        row["oklab_L_tint"] = round(oklab_L(t), 3)
        rows.append(row)
    g = meta["grayscale"]
    grows = [{"band": i + 1, "strong": s, "tint": t, "contrast": round(contrast(s, t), 2),
              "strong_vs_anchor": round(contrast(s, g["anchor"]), 2)} for i, (s, t) in enumerate(zip(g["strong"], g["tint"]))]
    dark = meta["dark"]
    extra = {"anchor_vs_white": round(contrast(pal["anchor"], "#FFFFFF"), 2),
             "dark_anchor_vs_dark_bg": round(contrast(dark["anchor"], dark["background"]), 2),
             "anchor_vs_band1_strong_by_sim": {k: round(contrast(pal["anchor"] if k == "normal" else simulate(pal["anchor"], k),
                                                                   pal["strong"][0] if k == "normal" else simulate(pal["strong"][0], k)), 2)
                                               for k in kinds}}
    res = {"colour": rows, "grayscale": grows, "other": extra}
    json.dump(res, open(os.path.join(SUB, "source", "contrast.json"), "w"), indent=2)
    return res


def small_sheet():
    S = 8
    sizes = (32, 24, 16)
    kinds = ("vh", "did-vh", "did-webvh")
    cell = 32 * S + 90
    sheet = Image.new("RGB", (60 + len(kinds) * cell, 70 + len(sizes) * (32 * S + 50)), "white")
    d = ImageDraw.Draw(sheet)
    d.text((20, 18), "Small formats rendered at 1x by Chrome (right of each pair) and enlarged 8x nearest-neighbour (left).",
           fill=(40, 40, 40), font=font(17))
    for r, px in enumerate(sizes):
        for c, k in enumerate(kinds):
            im = rend(f"small/{k}-{px}.svg", 1)
            im = Image.alpha_composite(Image.new("RGBA", im.size, "white"), im).convert("RGB").crop((0, 0, px, px))
            x = 40 + c * cell
            y = 60 + r * (32 * S + 50)
            sheet.paste(im.resize((px * S, px * S), Image.NEAREST), (x, y))
            d.rectangle((x - 1, y - 1, x + px * S, y + px * S), outline=(220, 220, 220))
            sheet.paste(im, (x + px * S + 12, y))
            d.text((x, y + px * S + 6), f"{k}-{px}", fill=(60, 60, 60), font=font(15))
    sheet.save(os.path.join(PRE, "small-sizes.png"))


def single(svg, out, scale=2, bghex="FFFFFFFF"):
    im = rend(svg, scale, bghex)
    bg = Image.new("RGBA", im.size, "#" + bghex[:6])
    Image.alpha_composite(bg, im).convert("RGB").save(os.path.join(PRE, out))


def main():
    comparison(["vh.svg", "did-vh.svg", "did-webvh.svg"], "comparison-sheet.png",
               "Verifiable History — VH, did:vh, did:webvh (full colour, white background)",
               caption=["vh.svg", "did-vh.svg", "did-webvh.svg"])
    comparison(["vh-grayscale.svg", "variants/did-vh-grayscale.svg", "variants/did-webvh-grayscale.svg"], "grayscale-sheet.png",
               "Grayscale construction (geometry before colour)",
               caption=["vh-grayscale.svg", "did-vh-grayscale.svg", "did-webvh-grayscale.svg"])
    dark = meta["dark"]["background"].lstrip("#")
    comparison(["variants/vh-on-dark.svg", "variants/did-vh-on-dark.svg", "variants/did-webvh-on-dark.svg"], "dark-background-sheet.png",
               "Dark background treatment (light constant anchor)", bg=tuple(int(dark[i:i + 2], 16) for i in (0, 2, 4)),
               fg=(235, 235, 245), bghex=dark + "FF",
               caption=["vh-on-dark.svg", "did-vh-on-dark.svg", "did-webvh-on-dark.svg"])
    single("variants/vh-one-ink.svg", "one-ink.png", 2)
    single("construction/vh-construction.svg", "construction.png", 2)
    cvd_sheet()
    small_sheet()
    print(json.dumps(contrast_table(), indent=1))


if __name__ == "__main__":
    main()
