"""Colour utilities: OKLCH -> sRGB, WCAG relative luminance / contrast,
and colour-vision-deficiency simulation (Machado, Oliveira & Fernandes 2009,
severity 1.0 matrices applied in linear sRGB)."""
import math


def _lin(c):
    return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4


def _gam(c):
    c = max(0.0, min(1.0, c))
    return 12.92 * c if c <= 0.0031308 else 1.055 * c ** (1 / 2.4) - 0.055


def oklch_to_linear(L, C, h):
    a = C * math.cos(math.radians(h))
    b = C * math.sin(math.radians(h))
    l_ = L + 0.3963377774 * a + 0.2158037573 * b
    m_ = L - 0.1055613458 * a - 0.0638541728 * b
    s_ = L - 0.0894841775 * a - 1.2914855480 * b
    l, m, s = l_ ** 3, m_ ** 3, s_ ** 3
    r = 4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s
    g = -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s
    bb = -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s
    return r, g, bb


def in_gamut(L, C, h, eps=1e-4):
    return all(-eps <= v <= 1 + eps for v in oklch_to_linear(L, C, h))


def oklch(L, C, h):
    """Hex for OKLCH, reducing chroma until it is inside sRGB."""
    while C > 0 and not in_gamut(L, C, h):
        C -= 0.002
    r, g, b = oklch_to_linear(L, max(C, 0), h)
    return "#" + "".join(f"{round(_gam(v) * 255):02X}" for v in (r, g, b))


def hex_to_rgb(hx):
    hx = hx.lstrip("#")
    return tuple(int(hx[i:i + 2], 16) / 255 for i in (0, 2, 4))


def rgb_to_hex(rgb):
    return "#" + "".join(f"{round(max(0, min(1, v)) * 255):02X}" for v in rgb)


def rel_lum(hx):
    r, g, b = (_lin(c) for c in hex_to_rgb(hx))
    return 0.2126 * r + 0.7152 * g + 0.0722 * b


def contrast(a, b):
    la, lb = rel_lum(a), rel_lum(b)
    hi, lo = max(la, lb), min(la, lb)
    return (hi + 0.05) / (lo + 0.05)


MACHADO = {
    "protanopia": [[0.152286, 1.052583, -0.204868],
                   [0.114503, 0.786281, 0.099216],
                   [-0.003882, -0.048116, 1.051998]],
    "deuteranopia": [[0.367322, 0.860646, -0.227968],
                     [0.280085, 0.672501, 0.047413],
                     [-0.011820, 0.042940, 0.968881]],
    "tritanopia": [[1.255528, -0.076749, -0.178779],
                   [-0.078411, 0.930809, 0.147602],
                   [0.004733, 0.691367, 0.303900]],
}


def simulate(hx, kind):
    if kind == "grayscale":
        y = rel_lum(hx)
        return rgb_to_hex((_gam(y),) * 3)
    M = MACHADO[kind]
    lin = [_lin(c) for c in hex_to_rgb(hx)]
    out = [sum(M[i][j] * lin[j] for j in range(3)) for i in range(3)]
    return rgb_to_hex(tuple(_gam(v) for v in out))


def oklab_L(hx):
    """OKLab lightness of a hex colour (perceptual lightness, 0..1)."""
    r, g, b = (_lin(c) for c in hex_to_rgb(hx))
    l = 0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b
    m = 0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b
    s = 0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b
    return 0.2104542553 * l ** (1 / 3) + 0.7936177850 * m ** (1 / 3) - 0.0040720453 * s ** (1 / 3)
