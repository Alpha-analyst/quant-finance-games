"""Draws world/leaves.webp: three tree crowns and one palm fan, leaf by leaf. No photos are used."""
import os, sys, math; import numpy as np; from PIL import Image, ImageDraw, ImageFilter
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, '..', 'world', 'leaves.webp'); S = 1536  # drawn three times too big, then shrunk
def leaf(d, x, y, l, w, a, c, rib):
    """one pointed leaf: a dark half, a light half"""
    ca, sa = math.cos(a), math.sin(a); P = lambda u, v: (x + ca * u * l - sa * v * w, y + sa * u * l + ca * v * w); top = [P(0, 0), P(.22, .34), P(.5, .5), P(.78, .3), P(1, 0)]; low = [P(0, 0), P(.22, -.34), P(.5, -.5), P(.78, -.3), P(1, 0)]
    d.polygon(top, fill=c); d.polygon(low, fill=rib)
def crown(seed, hue, size, gap):
    r = np.random.default_rng(seed); im = Image.new('RGBA', (S, S)); d = ImageDraw.Draw(im); cx, cy = S * .5, S * .5; ph = r.random(12) * 6.28
    edge = lambda a: S * .455 * min(1, .88 + sum(.07 / k ** .7 * math.sin(k * a + ph[k]) for k in range(2, 9)))
    clumps = []
    for _ in range(4000):
        a, q = r.random() * 6.28, r.random() ** .55; e = edge(a) - S * .07; x, y = cx + math.cos(a) * q * e, cy + math.sin(a) * q * e * .96
        if all((x - u) ** 2 + (y - v) ** 2 > (S * gap) ** 2 for u, v, _ in clumps): clumps.append((x, y, S * (.085 + .05 * r.random())))
    root = (cx + r.normal() * 30, cy + S * .40)
    for x, y, _ in clumps:                                       # branches first, so leaves sit in front of them
        n = 14; m = ((root[0] + x) / 2 + r.normal() * 60, (root[1] + y) / 2 + 60); pts = [((1 - t) ** 2 * root[0] + 2 * t * (1 - t) * m[0] + t * t * x, (1 - t) ** 2 * root[1] + 2 * t * (1 - t) * m[1] + t * t * y) for t in np.linspace(0, 1, n)]
        for k in range(n - 1): g = int(38 + 22 * r.random()); d.line([pts[k], pts[k + 1]], fill=(g + 14, g + 2, g - 12, 255), width=max(3, int(24 * (1 - k / n) ** 1.3)))
    clumps.sort(key=lambda c: c[1] * -.35 + r.random() * S * .7)
    for n, (x, y, R) in enumerate(clumps):
        depth = n / len(clumps)
        for q in sorted(r.random(330)):                          # the shaded inside first, the sunlit outside last
            a = r.random() * 6.28; f = (1 - q * .15) * math.sqrt(r.random()) * 1.12; lx, ly = x + math.cos(a) * f * R * 1.18, y + math.sin(a) * f * R * .92
            sun = -.55 * (ly - y) / R - .30 * (lx - x) / R; whole = -.40 * (ly - cy) / (S * .44); b = .34 + .22 * depth + .22 * q + .26 * sun + .20 * whole + r.normal() * .055; b = min(1.05, max(.13, b)); warm = r.normal() * .045 + .10 * max(0, b - .6)
            c = [(hue[0] + warm) * b, hue[1] * b, (hue[2] - warm * .3) * b]; c = [int(255 * max(0, min(1, v))) for v in c]; l = size * (.75 + .5 * r.random()); leaf(d, lx, ly, l, l * .46, r.random() * 6.28, (*c, 255), (*[int(v * .80) for v in c], 255))
    return im
def fan(seed=5):
    r = np.random.default_rng(seed); im = Image.new('RGBA', (S, S)); d = ImageDraw.Draw(im); cx, cy = S * .5, S * .69; n = 46; blades = []
    for k in range(n): t = k / (n - 1); a = math.radians(-90 + (t - .5) * 2 * 152); L = S * (.47 + .19 * math.cos((t - .5) * math.pi) ** 1.2) * (.93 + .09 * r.random()); dx, dy = math.cos(a), math.sin(a); L = min(L, .955 * min((S - cx if dx > 0 else cx) / max(1e-6, abs(dx)), (S - cy if dy > 0 else cy) / max(1e-6, abs(dy)))); blades.append((a + r.normal() * .012, L, t))
    for a, L, t in sorted(blades, key=lambda b: r.random()):
        w = S * .021; dx, dy = math.cos(a), math.sin(a); nx, ny = -dy, dx; bend = r.normal() * .03 * L; at = lambda u, v: (cx + dx * L * u + nx * (v * w + bend * u ** 3), cy + dy * L * u + ny * (v * w + bend * u ** 3)); prof = [(0, .1), (.2, .62), (.45, 1), (.62, .95), (.8, .6), (.92, .28), (1, 0)]; b = .80 + .16 * r.random() - .12 * abs(t - .5)
        for side, m in ((1, 1.0), (-1, .74)):
            for i in range(len(prof) - 1):
                (u0, v0), (u1, v1) = prof[i], prof[i + 1]; tip = (u0 + u1) / 2; q = b * m * (.82 + .25 * tip); c = (int(255 * q * (.36 + .16 * max(0, tip - .75) * 2)), int(255 * q * .52), int(255 * q * .20), 255); d.polygon([at(u0, 0), at(u0, side * v0), at(u1, side * v1), at(u1, 0)], fill=c)
        d.line([at(.02, 0), at(.9, 0)], fill=(int(150 * b), int(172 * b), int(84 * b), 255), width=3)
    d.ellipse([cx - 26, cy - 26, cx + 26, cy + 26], fill=(112, 132, 58, 255)); return im
def bleed(im):
    """spread the colour under the see-through pixels, so far-away leaves get no dark rim"""
    a = np.asarray(im.resize((512, 512), Image.LANCZOS)).astype(float); m = a[..., 3:] / 255; blur = lambda x, r: np.asarray(Image.fromarray(np.clip(x, 0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(r))).astype(float); acc = 0; ws = 0
    for r in (2, 6, 16, 40): k = 1 / r ** 2; acc = acc + blur(a[..., :3] * m, r) * k; ws = ws + blur(m[..., 0] * 255, r)[..., None] / 255 * k
    a[..., :3] = np.where(m > .5, a[..., :3], acc / np.maximum(ws, 1e-4)); return a
if __name__ == '__main__':
    out = np.zeros((1024, 1024, 4))
    for k, im in enumerate([crown(11, (.60, .74, .24), 50, .088), crown(24, (.42, .70, .25), 46, .092), crown(37, (.54, .68, .25), 48, .084), fan()]): out[k // 2 * 512:k // 2 * 512 + 512, k % 2 * 512:k % 2 * 512 + 512] = bleed(im)
    Image.fromarray(np.clip(out, 0, 255).astype(np.uint8)).save(OUT, quality=84, method=6, exact=True); print(OUT, os.path.getsize(OUT) // 1024, 'KB')
