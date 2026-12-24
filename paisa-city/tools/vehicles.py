"""The other vehicles of Paisa City, all modelled here from nothing: no scans, no real car brands.
x forward, y left, z up, metres. Run: python vehicles.py NAME  ->  out/NAME.npz (three levels of detail)"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *
from taxi import panel, quadpatch
HERE = os.path.dirname(os.path.abspath(__file__))
ln = lambda a, b, n=12: [(a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n) for k in range(n + 1)]

SPEC = {
 'hatch': dict(R=.287, ax=(1.275, -1.275), track=(.70, .68), hw=.80,
   body=[(-1.7, 0, .66, .62, .30, 3.4), (-1.62, 0, .64, .74, .37, 4.5), (-1.2, 0, .61, .79, .385, 6), (0, 0, .6, .80, .375, 6), (.75, 0, .6, .795, .365, 6), (1.2, 0, .565, .775, .325, 5), (1.55, 0, .51, .70, .25, 3.8), (1.72, 0, .47, .56, .17, 3)],
   zb=.95, zt=1.455, top=1.555, xb=(-1.6, 1.02), xt=(-1.4, .1), wb=.735, wt=.57, side=[(.5, 1), (.1, .5)], solid=(0, .1),
   lamp=(.50, .70, .135, .075, 2.6, .10), grille=[(0, .56, .30, .035, 4, GRILLE)], low=(0, .37, .42, .055, 5), tail=(.56, .84, .07, .15, 3, 0), wheel='steel', plate=(.47, .70)),
 'sedan': dict(R=.317, ax=(1.4, -1.4), track=(.80, .80), hw=.90,
   body=[(-2.2, 0, .63, .68, .24, 3.2), (-2.1, 0, .625, .82, .335, 4), (-1.7, 0, .6, .885, .385, 5), (-1.0, 0, .585, .90, .385, 6), (.2, 0, .575, .90, .375, 6), (.9, 0, .565, .895, .365, 6), (1.5, 0, .535, .885, .325, 5), (1.95, 0, .505, .83, .27, 4), (2.18, 0, .485, .70, .215, 3.2), (2.26, 0, .47, .55, .15, 3)],
   zb=.93, zt=1.42, top=1.53, xb=(-1.6, 1.05), xt=(-.98, .18), wb=.81, wt=.59, side=[(.5, 1), (.13, .5)], solid=(0, .13),
   lamp=(.62, .665, .17, .055, 3, .10), grille=[(0, .60, .34, .06, 5, GRILLE)], low=(0, .36, .5, .055, 6), tail=(.64, .80, .18, .06, 3, -.05), wheel='alloy', plate=(.44, .66), chrome=1),
 'suv': dict(R=.374, ax=(1.497, -1.497), track=(.86, .86), hw=.955,
   body=[(-2.43, 0, .78, .74, .34, 3.6), (-2.33, 0, .77, .87, .42, 4.6), (-1.6, 0, .75, .94, .43, 6), (0, 0, .74, .955, .425, 6), (1.0, 0, .735, .95, .42, 6), (1.7, 0, .70, .93, .37, 5), (2.15, 0, .655, .86, .305, 4), (2.32, 0, .62, .70, .23, 3.2)],
   zb=1.13, zt=1.665, top=1.785, xb=(-2.27, 1.25), xt=(-1.98, .38), wb=.86, wt=.68, side=[(.6, 1), (.28, .6), (.05, .28)], solid=(0, .05),
   lamp=(.62, .865, .17, .065, 3, .06), grille=[(0, .80, .36, .10, 5, GRILLE)], low=(0, .47, .55, .07, 6), tail=(.70, 1.0, .11, .13, 3, -.1), wheel='alloy', plate=(.55, .82), clad=1, rails=1, chrome=1),
 'jeep': dict(R=.358, ax=(1.355, -1.355), track=(.87, .87), hw=.955,
   body=[(-2.35, 0, .72, .82, .34, 5), (-2.28, 0, .70, .90, .385, 7), (-1.2, 0, .68, .955, .39, 8), (.9, 0, .675, .955, .385, 8), (1.7, 0, .665, .94, .36, 7), (2.05, 0, .645, .885, .32, 6), (2.16, 0, .62, .78, .25, 5)],
   zb=1.04, zt=1.52, top=1.62, xb=(-2.22, .98), xt=(-2.02, .2), wb=.875, wt=.745, side=[(.6, 1), (.28, .6), (.04, .28)], solid=(0, .04),
   lamp=(.67, .80, .13, .075, 6, 0), grille=[(0, .80, .46, .06, 8, GRILLE)], low=(0, .47, .6, .06, 8), tail=(.74, .86, .075, .15, 6, 0), wheel='alloy', plate=(.55, .72), clad=1, chrome=0, fog=1),
 'sport': dict(R=.358, ax=(1.47, -1.47), track=(.86, .86), hw=.925,
   body=[(-2.48, 0, .66, .68, .22, 3.2), (-2.36, 0, .635, .85, .315, 4.2), (-1.6, 0, .585, .925, .365, 5), (-.3, 0, .56, .915, .355, 6), (.8, 0, .55, .92, .35, 6), (1.5, 0, .525, .915, .315, 5), (2.0, 0, .485, .84, .25, 4), (2.3, 0, .45, .70, .185, 3.3), (2.44, 0, .43, .5, .12, 3)],
   zb=.895, zt=1.365, top=1.465, xb=(-1.95, .92), xt=(-1.0, -.02), wb=.815, wt=.575, side=[(.5, 1), (.2, .5)], solid=(0, .2),
   lamp=(.64, .60, .17, .035, 3, .16), grille=[(0, .46, .42, .075, 4, GRILLE)], low=(0, .31, .55, .035, 6), tail=(.0, .79, .74, .03, 9, 0), wheel='alloy', plate=(.42, .60), lip=1),
}

def car(p):
    parts = []; add = lambda *o: parts.extend(o); hw, R = p['hw'], p['R']; zb, zt = p['zb'], p['zt']; (xb0, xb1), (xt0, xt1) = p['xb'], p['xt']; nose, tail = p['body'][-1][0], p['body'][0][0]
    # body: one long volume with four soft wheel swells, melted together
    L = [loft(smooth(p['body'], 6), 56)]
    for s in (-1, 1):
        for a in p['ax']:
            z = R + .20; y = s * (hw - .085); f, g = min(.62, nose - .22 - a), min(.62, a - tail - .22); inn = lambda d: s * (.10 if d < .5 else 0); L.append(loft(smooth([(a - g, y - inn(g), z, .03, .08, 2), (a - g * .58, y - inn(g) * .35, z + .02, .085, .19, 2.3), (a, y, z + .03, .112, .245, 2.4), (a + f * .58, y - inn(f) * .35, z + .02, .085, .19, 2.3), (a + f, y - inn(f), z, .03, .08, 2)]), 28))
    if p.get('lip'): L.append(loft(smooth([(-2.46, 0, .955, .62, .014, 3), (-2.40, 0, .95, .72, .024, 3.4), (-2.24, 0, .925, .76, .04, 4), (-2.0, 0, .88, .74, .05, 4)]), 32))
    b = union(L, .02, 6, 11000)
    for s in (-1, 1):
        for a in p['ax']: cut(b, cyl((a, s * hw, R), R + .045, .56, 'y', PAINT, 44))
    b['m'] = PAINT; b['ang'] = 46; bm = bmesh.new(); bm.from_mesh(b.data); ml = bm.faces.layers.int.new('mat'); sill = min(q[2] - q[4] for q in p['body'])
    for f in bm.faces:
        c = f.calc_center_median(); d = min(math.hypot(c.x - a, c.z - R) for a in p['ax']); well = d < R + .052 and (abs(f.normal.y) < .5 or abs(c.y) < hw - .2)
        if well or c.z < sill + .05: f[ml] = DARK
        elif p.get('clad') and abs(c.y) > hw * .55 and c.z < sill + .1: f[ml] = BLACK
        elif xb0 + .10 < c.x < xb1 - .16 and abs(c.y) < p['wb'] - .13 and c.z > zb - .06 and f.normal.z > .6: f[ml] = DARK
    for v in bm.verts:
        if v.co.z > zb - .06 and all(f[ml] == DARK for f in v.link_faces): v.co.z -= .16
    bm.to_mesh(b.data); bm.free(); add(b)
    # cabin: panels with sunk glass between the waist line and the roof line
    wb, wt = p['wb'], p['wt']
    def rail(u, t, s):
        x = (xb0 + u * (xb1 - xb0)) * (1 - t) + (xt0 + u * (xt1 - xt0)) * t; w = wb * (1 - t) + wt * t - .045 * (2 * u - 1) ** 2 * (1 - t * .2) + .02 * math.sin(math.pi * t); return x, s * w, zb + (zt - zb) * t
    side = lambda a, c, s: (lambda u, v: rail(a + (c - a) * u, v, s)) if s < 0 else (lambda u, v: rail(a + (c - a) * (1 - u), v, s))
    for s in (-1, 1):
        fl = lambda w: w if s < 0 else (1 - w[1], 1 - w[0], *w[2:])
        for k, (a, c) in enumerate(p['side']): g = .028 / (c - a); add(panel(side(a, c, s), fl((g, 1 - (g if k else g * 2.2), .06, .91, 7)), 48, m=PAINT))
        add(quadpatch(side(*p['solid'], s), 3, 6, PAINT))
    def screen(front):
        def f(u, t):
            y = (u - .5) * 2 if front else (.5 - u) * 2; e = rail(1 if front else 0, t, 1); bulge = (.20 * (1 - t) + .15 * t) * (1 if front else -.55); return e[0] + bulge * (1 - abs(y) ** 2.3), y * e[1], zb + (zt - zb) * t + .035 * (1 - y * y) * t
        return f
    add(panel(screen(1), (.045, .955, .05, .93, 9), 56), panel(screen(0), (.09, .91, .14, .90, 7), 56))
    edge = [rail(k / 16, 1, -1) for k in range(17)] + [screen(1)(k / 16, 1) for k in range(1, 16)] + [rail(1 - k / 16, 1, 1) for k in range(17)] + [screen(0)(k / 16, 1) for k in range(1, 16)]
    cx = (xt0 + xt1) / 2; E = len(edge); V = []; F = []
    for r in range(9):
        q = r / 8; k = math.cos(q * math.pi / 2) ** .7 if r < 8 else 0
        for e in edge: V.append((cx + (e[0] - cx) * k, e[1] * k, e[2] + (p['top'] - e[2]) * math.sin(q * math.pi / 2) ** .8))
    for r in range(8):
        for k in range(E): a = r * E + k; c = r * E + (k + 1) % E; F.append((a, c, c + E, a + E))
    rf = obj('roof', V, F, PAINT); rf['ang'] = 60; add(rf)
    if p.get('rails'):
        for s in (-1, 1): add(tube([(xt0 + .1, s * (wt - .04), zt + .03), (xt0 + .22, s * (wt - .05), zt + .125), (xt1 - .1, s * (wt - .05), zt + .125), (xt1 + .05, s * (wt - .04), zt + .03)], .014, CHROME, 7))
    # things that lie on the skin
    bv = BVHTree.FromObject(b, bpy.context.evaluated_depsgraph_get())
    def skin(x, z, s, off):
        h = bv.ray_cast(Vector((x, s * 3, z)), Vector((0, -s, 0))); return h[0] + h[1] * off if h[0] else None
    def ribbon(path, w, m, s, off=.0025):
        V = []; F = []
        for i, (x, z) in enumerate(path):
            a = path[max(0, i - 1)]; c = path[min(len(path) - 1, i + 1)]; d = Vector((c[0] - a[0], c[1] - a[1])).normalized(); n = Vector((-d.y, d.x)) * w / 2; P_, Q_ = skin(x + n.x, z + n.y, s, off), skin(x - n.x, z - n.y, s, off)
            if P_ is None or Q_ is None: continue
            V += [P_, Q_]
        for i in range(len(V) // 2 - 1): F.append((2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2) if s < 0 else (2 * i + 1, 2 * i, 2 * i + 2, 2 * i + 3))
        return obj('rib', V, F, m)
    def decal(d, cy, cz, hy, hz, n, m, off=.004, sl=0, nu=16, nv=8):
        """a shape pressed on to the nose (d=1) or the tail (d=-1)"""
        V = []; F = []; ok = []
        for j in range(nv + 1):
            for i in range(nu + 1):
                a, c = i / nu * 2 - 1, j / nv * 2 - 1; r = max(abs(a), abs(c)); l = (abs(a) ** n + abs(c) ** n) ** (1 / n) or 1; a, c = a * r / l, c * r / l; y = cy + a * hy; z = cz + c * hz + sl * (abs(y) - abs(cy)); h = bv.ray_cast(Vector((d * 5, y, z)), Vector((-d, 0, 0))); ok.append(h[0] is not None and d * h[1].x > .05); V.append(h[0] + h[1] * off if h[0] else Vector((0, y, z)))
        for j in range(nv):
            for i in range(nu):
                a = j * (nu + 1) + i; q = (a, a + 1, a + nu + 2, a + nu + 1)
                if all(ok[k] for k in q): F.append(q if d > 0 else q[::-1])
        o = obj('decal', V, F, m); o['ang'] = 50; return o
    front = lambda y, z: bv.ray_cast(Vector((5, y, z)), Vector((-1, 0, 0)))[0].x
    back = lambda y, z: bv.ray_cast(Vector((-5, y, z)), Vector((1, 0, 0)))[0].x
    ly, lz, lh, lv, lnn, lsl = p['lamp']; ty, tz, th, tv, tn, tsl = p['tail']
    for y, z, h, v, n, m in p['grille']:
        add(decal(1, y, z, h + .018, v + .018, n, CHROME if p.get('chrome') else BLACK, .003, 0, 28, 8), decal(1, y, z, h, v, n, BLACK, .007, 0, 28, 8))
        for k in range(1, 5): zz = z - v + 2 * v * k / 5; add(decal(1, y, zz, h * .96, .006, 8, m, .012, 0, 28, 1))
    y, z, h, v, n = p['low']; add(decal(1, y, z, h, v, n, BLACK, .004, 0, 28, 6))
    for s in (-1, 1):
        add(decal(1, s * ly, lz, lh + .012, lv + .012, lnn, BLACK, .004, lsl), decal(1, s * ly, lz, lh, lv, lnn, HEAD, .009, lsl), decal(1, s * (ly + lh * .1), lz - lv - .035, lh * .55, .011, 6, INDI, .008, lsl, 10, 2))
        add(ball((front(s * (ly - lh * .3), lz) - .012, s * (ly - lh * .3), lz), (.03, lv * .62, lv * .62), CHROME, 14, 8))
        if p.get('fog'): add(ball((front(s * .68, .5) - .005, s * .68, .5), (.03, .05, .05), HEAD, 14, 8))
        if ty: add(decal(-1, s * ty, tz, th + .01, tv + .01, tn, BLACK, .004, tsl), decal(-1, s * ty, tz, th, tv, tn, TAIL, .009, tsl), decal(-1, s * ty, tz - tv * .55, th * .7, tv * .18, 6, INDI, .013, tsl, 8, 2))
        else: add(decal(-1, s * .62, tz - .06, .10, .014, 6, INDI, .009, 0, 8, 2), cyl((back(s * .5, .4) + .02, s * .5, .37), .045, .14, 'x', CHROME, 18, .04, .006))
        # shut lines, handles, mirrors
        cuts = [xb0 + a * (xb1 - xb0) for a, _ in p['side'][:2]]; x1 = xb1 - .13; lo = sill + .13; af, ar = p['ax']
        add(ribbon(ln((x1, zb - .03), (x1 - .02, lo + .1)) + ln((x1 - .03, lo + .05), (x1 - .1, lo), 3), .009, DARK, s), ribbon(ln((x1 - .1, lo), (cuts[0] + .02, lo), 10), .009, DARK, s), ribbon(ln((cuts[0], zb - .03), (cuts[0], lo)), .009, DARK, s))
        xr = max(cuts[1] + .02, ar - .02); add(ribbon(ln((cuts[0], lo), (ar + R + .17, lo), 8) + ln((ar + R + .1, lo + .06), (xr, R * 2 + .13), 8) + ln((xr, R * 2 + .16), (xr, zb - .03), 4), .009, DARK, s))
        for x in (cuts[0] + .13, xr + .14):
            q = skin(x, zb - .11, s, .012)
            if q: add(box(q, (.16, .018, .024), CHROME if p.get('chrome') else PAINT, .007))
        if p.get('clad'):
            for a in p['ax']: add(ribbon([(a + (R + .085) * math.cos(t), R + (R + .085) * math.sin(t)) for t in [math.radians(-12 + 204 * k / 40) for k in range(41)]], .075, BLACK, s, .012))
            add(ribbon(ln((af - R - .1, sill + .11), (ar + R + .1, sill + .11), 24), .15, BLACK, s, .010))
        if p.get('chrome'): add(ribbon(ln((xb1 - .1, zb - .012), (xb0 + .12, zb - .012), 30), .012, CHROME, s, .004))
        mx = xb1 - .27; e = rail((mx - xb0) / (xb1 - xb0), .08, s); add(tube([(mx, e[1], e[2]), (mx + .01, e[1] + s * .08, e[2] + .03)], .016, BLACK, 6), ball((mx + .01, e[1] + s * .155, e[2] + .065), (.062, .095, .066), PAINT, 18, 12), box((mx - .05, e[1] + s * .155, e[2] + .065), (.012, .145, .088), CHROME, .005))
        add(tube([(xb1 + .1, s * .08 + .1, zb + .045), (xb1 - .02, s * .28 + .1, zb + .1), (xb1 - .1, s * .5 + .1, zb + .13)], .006, BLACK, 5))
    if not ty: add(decal(-1, 0, tz, th + .01, tv + .012, tn, BLACK, .004, 0, 40, 4), decal(-1, 0, tz, th, tv, tn, TAIL, .009, 0, 40, 4))
    pf, pr = p['plate']; add(box((front(0, pf) + .012, 0, pf), (.014, .46, .10), PLATE), box((back(0, pr) - .012, 0, pr), (.014, .46, .10), PLATE)); add(decal(-1, 0, sill + .13, hw * .62, .06, 6, BLACK, .004, 0, 24, 4))
    return parts

def bus(_=None):
    """a city bus with open barred windows, a split windscreen and a ladder up the back"""
    parts = []; add = lambda *o: parts.extend(o); H = 1.27; R = .5
    b = loft([(-5.25, 0, 1.92, 1.16, 1.36, 9), (-5.2, 0, 1.92, 1.23, 1.42, 11), (-5.08, 0, 1.92, H, 1.45, 14), (-2, 0, 1.92, H, 1.45, 14), (2, 0, 1.92, H, 1.45, 14), (4.45, 0, 1.92, H, 1.45, 14), (4.6, 0, 1.91, 1.23, 1.43, 11), (4.68, 0, 1.9, 1.15, 1.37, 9)], 72)
    for s in (-1, 1):
        for a in (2.55, -2.45): cut(b, cyl((a, s * H, .5), R + .1, .9, 'y', PAINT, 36))
    b['ang'] = 34; bm = bmesh.new(); bm.from_mesh(b.data); ml = bm.faces.layers.int.new('mat')
    for f in bm.faces:
        c = f.calc_center_median(); d = min(math.hypot(c.x - a, c.z - .5) for a in (2.55, -2.45))
        if d < R + .11 and (abs(f.normal.y) < .5 or abs(c.y) < 1.1) or f.normal.z < -.8: f[ml] = DARK
    bm.to_mesh(b.data); bm.free(); add(b)
    for s in (-1, 1):
        y = s * (H + .002); doors = [(3.35, 4.25), (-4.55, -3.7)] if s > 0 else []
        x = -4.85
        for k in range(9):
            a, c = -4.9 + k * 1.02, -4.9 + k * 1.02 + .9
            if any(a < d1 and c > d0 for d0, d1 in doors): continue
            add(box(((a + c) / 2, y, 2.12), (.9, .02, .86), BLACK, .008), box(((a + c) / 2, y + s * .008, 2.12), (.82, .02, .78), GLASS))
            for z in (1.92, 2.08, 2.24): add(box(((a + c) / 2, y + s * .035, z), (.86, .016, .018), CHROME))
        for d0, d1 in doors:
            m = (d0 + d1) / 2; add(box((m, y, 1.72), (d1 - d0, .024, 2.3), BLACK, .01)); [add(box((m + q * (d1 - d0) / 4, y + .012, 2.05), ((d1 - d0) / 2 - .07, .02, 1.3), GLASS)) for q in (-1, 1)]; add(tube([(d1 - .03, y + .05, 1.0), (d1 - .03, y + .06, 2.2)], .016, CHROME, 6), box((m, y + .03, .56), (d1 - d0, .12, .04), STEEL))
        add(box((-.1, y, 1.42), (9.2, .03, .045), CHROME)); add(box((-.1, y, 2.72), (9.4, .026, .03), CHROME))
        # nose
        add(cyl((4.68, s * .93, .98), .125, .07, 'x', CHROME, 26, .118, .008), ball((4.705, s * .93, .98), (.05, .1, .1), HEAD, 20, 12), ball((4.70, s * .68, .98), (.03, .052, .052), INDI, 14, 8), ball((4.66, s * 1.05, 2.98), (.03, .05, .035), INDI, 10, 6))
        w = box((4.70, s * .565, 2.12), (.02, 1.08, 1.06), GLASS, .008); add(box((4.688, s * .565, 2.12), (.02, 1.13, 1.12), BLACK, .008), w)
        add(tube([(4.6, s * 1.2, 2.75), (4.85, s * 1.38, 2.7), (4.88, s * 1.4, 2.45)], .014, BLACK, 6), box((4.87, s * 1.4, 2.22), (.05, .17, .42), BLACK, .02), box((4.845, s * 1.4, 2.22), (.012, .14, .38), CHROME))
        add(tube([(4.72, s * .2, 1.6), (4.725, s * .62, 2.25)], .009, BLACK, 5))
        # tail
        add(box((-5.26, s * .95, 1.02), (.03, .17, .34), BLACK, .008), box((-5.275, s * .95, 1.09), (.02, .13, .17), TAIL, .006), box((-5.275, s * .95, .92), (.02, .13, .09), INDI, .006)); add(tube([(-5.3, s * .17 - .6, .8), (-5.32, s * .17 - .6, 3.2), (-5.15, s * .17 - .6, 3.42), (-4.8, s * .17 - .6, 3.42)], .016, CHROME, 6))
    for k in range(9): add(tube([(-5.315, -.77, .95 + k * .27), (-5.315, -.43, .95 + k * .27)], .012, CHROME, 5))
    add(box((4.72, 0, 1.2), (.02, .95, .30), BLACK, .008)); [add(box((4.735, 0, 1.08 + k * .06), (.014, .9, .016), CHROME)) for k in range(5)]
    add(box((4.70, 0, 3.02), (.04, 1.55, .27), BLACK, .01), box((4.725, 0, 3.02), (.01, 1.46, .2), SIGN), box((4.75, 0, .6), (.16, 2.36, .2), BLACK, .04), box((-5.3, 0, .6), (.14, 2.36, .2), BLACK, .04), box((4.84, 0, .6), (.012, .5, .11), PLATE), box((-5.375, 0, .6), (.012, .5, .11), PLATE))
    add(box((-5.26, .32, 2.2), (.02, 1.1, .7), BLACK, .008), box((-5.268, .32, 2.2), (.02, 1.02, .62), GLASS), box((-5.265, .1, 1.05), (.02, .9, .4), BLACK, .006)); [add(box((-5.28, .1, .9 + k * .075), (.012, .84, .02), STEEL)) for k in range(5)]
    for x in (-3.4, -.6, 2.2): add(box((x, 0, 3.40), (.8, .8, .09), PAINT, .03))
    return parts

def limb(P, W, m, seg=12):
    """a soft tube with its own width at every point: arms, legs, a body"""
    P = [Vector(p) for p in P]; V = []; F = []; n = len(P)
    for i, p in enumerate(P):
        d = (P[min(n - 1, i + 1)] - P[max(0, i - 1)]).normalized(); s = d.cross(Vector((1, 0, 0) if abs(d.x) < .8 else (0, 0, 1))).normalized(); u = s.cross(d); a, c = W[i] if hasattr(W[i], '__len__') else (W[i], W[i])
        for k in range(seg): t = 2 * math.pi * k / seg; V.append(p + s * math.cos(t) * a + u * math.sin(t) * c)
    for i in range(n - 1):
        for k in range(seg): a = i * seg + k; c = i * seg + (k + 1) % seg; F.append((a, a + seg, c + seg, c))
    F.append(list(range(seg))); F.append([(n - 1) * seg + k for k in range(seg)][::-1]); o = obj('limb', V, F, m); bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(o.data); bm.free(); o['ang'] = 70; return o

def scooter(_=None):
    parts = []; add = lambda *o: parts.extend(o); T = lambda a: Matrix.Rotation(math.radians(a), 3, 'Y')
    # rear body and seat tub, front shield, floor
    b = union([loft(smooth([(-1.0, 0, .66, .05, .06, 2.2), (-.92, 0, .64, .13, .12, 2.4), (-.7, 0, .58, .205, .19, 2.8), (-.42, 0, .54, .20, .2, 3), (-.2, 0, .5, .16, .19, 3.2), (-.12, 0, .46, .13, .16, 3)]), 36), box((.12, 0, .315), (.72, .36, .07), PAINT, .03)], .018, 6, 4200); b['ang'] = 50
    f = union([box((.50, 0, .60), (.06, .43, .62), PAINT, .03, T(-14)), loft(smooth([(.40, 0, .92, .10, .06, 2.4), (.47, 0, .97, .17, .09, 2.4), (.545, 0, .98, .13, .085, 2.2), (.59, 0, .98, .08, .06, 2)]), 28), loft(smooth([(.42, 0, .62, .10, .2, 2.4), (.56, 0, .58, .12, .2, 2.4), (.62, 0, .55, .06, .14, 2)]), 24)], .018, 6, 3600); f['ang'] = 50
    for q in (-1, 1): cut(b, cyl((-.70, 0, .24), .285, .17, 'y', PAINT, 30)) if q > 0 else None
    add(b, f); g = loft(smooth([(.40, 0, .43, .055, .03, 2.4), (.55, 0, .52, .075, .045, 2.6), (.72, 0, .53, .078, .045, 2.6), (.90, 0, .47, .07, .04, 2.6), (1.0, 0, .36, .05, .03, 2.4)]), 24); add(g)
    add(loft(smooth([(-.86, 0, .80, .09, .035, 2.4), (-.7, 0, .80, .14, .055, 2.6), (-.35, 0, .775, .145, .055, 2.6), (-.12, 0, .76, .10, .045, 2.6), (-.06, 0, .755, .05, .03, 2.4)]), 28, SEAT), box((.12, 0, .356), (.6, .30, .014), BLACK, .004))
    # fork, steering, lamps
    add(tube([(.46, 0, .86), (.36, 0, 1.03)], .02, STEEL, 8), tube([(.31, -.33, 1.04), (.38, -.2, 1.055), (.40, 0, 1.03), (.38, .2, 1.055), (.31, .33, 1.04)], .013, CHROME, 8))
    for s in (-1, 1):
        add(tube([(.70, s * .075, .24), (.60, s * .07, .56)], .017, STEEL, 8), cyl((.345, s * .265, 1.047), .02, .13, 'y', BLACK, 12), tube([(.39, s * .17, 1.06), (.40, s * .27, 1.2)], .006, CHROME, 5), ball((.395, s * .285, 1.235), (.014, .055, .04), CHROME, 14, 8), ball((.585, s * .155, .80), (.035, .04, .03), INDI, 12, 8), ball((-.955, s * .13, .70), (.03, .035, .03), INDI, 12, 8))
    add(ball((.585, 0, .985), (.035, .075, .06), HEAD, 20, 10), ball((-.985, 0, .735), (.03, .075, .035), TAIL, 14, 8), box((-1.02, 0, .56), (.012, .2, .13), PLATE), tube([(-.97, -.1, .84), (-1.0, -.1, .87), (-1.0, .1, .87), (-.97, .1, .84)], .012, CHROME, 7), cyl((-.70, -.15, .30), .05, .42, 'x', STEEL, 16, .042, .008), box((-.55, .12, .27), (.44, .07, .13), STEEL, .03), tube([(-.74, .13, .3), (-.62, .15, .62)], .022, CHROME, 8))
    # rider: helmet in the scooter's colour
    add(limb([(-.33, 0, .82), (-.33, 0, .92), (-.30, 0, 1.08), (-.24, 0, 1.24), (-.20, 0, 1.36), (-.185, 0, 1.43)], [(.155, .12), (.165, .125), (.165, .115), (.19, .115), (.165, .09), (.07, .06)], SHIRT, 20), limb([(-.185, 0, 1.40), (-.165, 0, 1.52)], [.055, .05], SKIN, 12), ball((-.14, 0, 1.575), (.095, .078, .10), SKIN, 16, 12))
    h = ball((-.155, 0, 1.61), (.142, .125, .14), PAINT2, 24, 16); cut(h, box((-.0, 0, 1.55), (.16, .19, .14), PAINT2, .02)); add(h, ball((-.135, 0, 1.585), (.135, .112, .085), GLASS, 18, 10))
    for s in (-1, 1):
        add(limb([(-.22, s * .165, 1.35), (-.20, s * .225, 1.27), (-.10, s * .275, 1.13)], [.055, .06, .052], SHIRT, 12), limb([(-.10, s * .275, 1.13), (.08, s * .285, 1.06), (.28, s * .27, 1.055)], [.045, .042, .032], SKIN, 12), ball((.325, s * .265, 1.055), (.045, .05, .038), SKIN, 12, 8))
        add(limb([(-.34, s * .09, .86), (-.12, s * .125, .87), (.12, s * .16, .85)], [.10, .092, .07], PANTS, 14), ball((.13, s * .16, .845), (.07, .068, .07), PANTS, 14, 8), limb([(.14, s * .16, .84), (.17, s * .15, .62), (.12, s * .14, .43)], [.066, .062, .045], PANTS, 14), ball((.165, s * .14, .40), (.125, .048, .042), BLACK, 14, 8))
    return parts

WHEELS = {k: [[v['ax'][0], v['track'][0], v['R'], .8 if k == 'hatch' else .9], [v['ax'][1], v['track'][1], v['R'], .8 if k == 'hatch' else .9]] for k, v in SPEC.items()} | {'bus': [[2.55, 1.1, .5, .75], [-2.45, 1.1, .5, .75]], 'scooter': [[.70, 0, .24, .6], [-.70, 0, .24, .6]]}
BUDGET = {'bus': (9000, 1500, 400), 'scooter': (9000, 2200, 600), 'taxi': (99999, 3200, 700), 'auto': (99999, 2600, 600)}

def build(name):
    if name in ('taxi', 'auto'): m = __import__(name); WHEELS[name] = m.WHEELS; return m.build()   # these two have a file of their own
    return car(SPEC[name]) if name in SPEC else {'bus': bus, 'scooter': scooter}[name]()
if __name__ == '__main__':
    name = sys.argv[1]; quick = 'quick' in sys.argv; sys.argv = ['x']; reset(); P, N, M, I = weld(*soup(build(name), 38 if name in ('taxi', 'auto') else 40)); n0 = len(I) // 3; print(name, 'tris', n0, 'box', P.min(0).round(2), P.max(0).round(2)); os.makedirs(HERE + '/out', exist_ok=True)
    if quick:
        from look import withwheels
        d = withwheels((P, N, M, I), [(x, s * y, r, w) for x, y, r, w in WHEELS[name] for s in ((1, -1) if y else (1,))], SPEC.get(name, {}).get('wheel', 'steel')); big = 2.3 if name == 'bus' else .8 if name == 'scooter' else 1.18
        col = {'hatch': (.55, .04, .03), 'sedan': (.25, .27, .3), 'suv': (.03, .09, .25), 'jeep': (.75, .77, .78), 'sport': (.7, .7, .66), 'bus': (.02, .08, .32), 'scooter': (.45, .03, .03)}[name]; tz = 1.7 if name == 'bus' else .9 if name == 'scooter' else .72
        for k, c in {'a': (5.2, -4.6, 1.9), 'b': (-5.4, 3.6, 2.4)}.items(): render(HERE + f'/out/{name}_{k}.png', *d, cam=(c[0] * big, c[1] * big, c[2] * (1.5 if name == 'bus' else 1.2)), tgt=(0, 0, tz), paint=col, samples=8, res=(480, 300))
        sys.exit()
    def lod(ratio):
        clearall(); k = np.round(P * 1500).astype(np.int64); _, i, inv = np.unique(k, axis=0, return_index=True, return_inverse=True); T = inv.reshape(-1)[I].reshape(-1, 3); mt = M[I.reshape(-1, 3)[:, 0]]; good = (T[:, 0] != T[:, 1]) & (T[:, 1] != T[:, 2]) & (T[:, 0] != T[:, 2]); T = T[good]; mt = mt[good]
        me = bpy.data.meshes.new('l'); me.from_pydata([tuple(map(float, p)) for p in P[i]], [], [tuple(map(int, t)) for t in T])
        for q in range(22): me.materials.append(bpy.data.materials.new('m'))
        me.polygons.foreach_set('material_index', mt.astype(np.int32)); me.validate(); o = bpy.data.objects.new('l', me); bpy.context.collection.objects.link(o); o['m'] = 0; mod(o, 'DECIMATE', ratio=ratio); bm = bmesh.new(); bm.from_mesh(o.data); ml = bm.faces.layers.int.new('mat')
        for f in bm.faces: f[ml] = f.material_index
        bm.to_mesh(o.data); bm.free(); return weld(*soup([o], 52))
    out = {}
    for l, b in enumerate(BUDGET.get(name, (11000, 2600, 650))):
        d = (P, N, M, I) if b >= n0 else lod(b / n0); a = ao(d[0], d[1], d[3], rays=40 if l < 2 else 24, dist=1.1, ground=0); p, n = d[0], d[1]
        out |= {'P%d' % l: p[:, [1, 2, 0]], 'N%d' % l: n[:, [1, 2, 0]], 'M%d' % l: d[2], 'A%d' % l: a, 'I%d' % l: d[3]}; print('  level', l, len(d[3]) // 3, 'tris', len(p), 'points')
    out['W'] = np.array(WHEELS[name], np.float32); np.savez(HERE + f'/out/{name}.npz', **out)
