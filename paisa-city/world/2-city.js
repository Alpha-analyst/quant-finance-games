/* Paisa City world, part 2: buildings, the eight places, bridges, river, trees and street furniture. */
{
const R = W.rng(77), S = W.S, M = W.M, r = (a, b) => a + (b - a) * R(), pick = a => W.pick(a, R);
const PLASTER = ['#d9b36a', '#c98a5a', '#b9574a', '#d8cbb0', '#9fb0a4', '#c7a08a', '#e0c98f', '#8fa3ad', '#caa1a0', '#b7b08a'], CONC = ['#c9c2b4', '#b5b9b8', '#d6c6a8', '#a9b5bb', '#cfae98', '#bcc4b0'], GLASS = ['#5d7f8c', '#4b6b86', '#6c8f8d', '#7d8796'];

/* the eight places: which block, and where you stop */
W.PLACES = { home: [1, 3], auction: [3, 2], factory: [0, 4], deck: [4, 3], deal: [2, 4], casino: [5, 2], kitchen: [5, 4], lab: [1, 0] };
for (const k in W.PLACES) { const [i, j] = W.PLACES[k]; W.PLACES[k] = { k, i, j, cx: (W.xs[i] + W.xs[i + 1]) / 2, x: (W.xs[i] + W.xs[i + 1]) / 2, z: W.zs[j + 1] - 5.6, front: W.zs[j + 1] - 11.6 }; }
const PARK = [3, 3], placeAt = (i, j) => Object.values(W.PLACES).find(p => p.i === i && p.j === j);
const SHOPS = ['Annapurna Sweets', 'Basu & Sons Books', 'New Light Tailors', 'Ganga Stores', 'City Medical Hall', 'Royal Biryani', 'Sen Electronics', 'Lucky Cycle Works', 'Mitra Opticals', 'Chai Junction', 'Monsoon Umbrellas', 'Star Cut Salon', 'Kabiraji Cabin', 'Saree Palace', 'Dutta Hardware', 'Fresh Fish Corner'], SC = [['#8c1f1f', '#ffe9b0'], ['#0d4d3a', '#ffffff'], ['#1c3d7a', '#ffd94d'], ['#f0b91e', '#3a1208'], ['#5b1f56', '#ffd9ec'], ['#e8e2d0', '#a32012'], ['#d2521b', '#fff6dc'], ['#103f52', '#c8f2f5']];

W.buildCity = scene => {
  const root = new THREE.Group(); scene.add(root);
  const signs = [], trees = [], lamps = [], poles = [];

  /* ground: north land, south land, and the bridge decks; the river shows through between them */
  const slab = (x0, x1, z0, z1, m = W.mat.road, y = 0) => { const g = new THREE.PlaneGeometry(x1 - x0, z1 - z0); g.rotateX(-Math.PI / 2); g.translate((x0 + x1) / 2, y, (z0 + z1) / 2); const q = new THREE.Mesh(g, m); q.renderOrder = 2; root.add(q); return q; };
  slab(-60, 648, -60, 92.5); slab(-60, 648, 225.5, 630);
  for (const i of W.BRIDGES) slab(W.xs[i] - 9.4, W.xs[i] + 9.4, 92.5, 225.5);
  slab(-1800, 2400, -1700, 91, W.mat.far, -.12); slab(-1800, 2400, 227, 2200, W.mat.far, -.12);
  W.water = slab(-1800, 2400, 88, 230, W.mat.water, -3.6); 

  /* one builder per block keeps drawing cheap: blocks behind you are skipped */
  const flush = (b, shade = true) => { const m = b.mesh(); root.add(m); if (shade) { const k = new THREE.Mesh(m.geometry, W.mat.dark); k.matrixAutoUpdate = false; W.casts(k); } return m; };

  const tower = (b, x0, x1, z0, z1, want, kind) => {
    const seed = R(), st = kind, fl = [3.9, 3.2, 3.2, 3.6][st], n = Math.max(1, Math.round((want - 4.2) / fl)), H = 4.2 + n * fl, col = st === 2 ? pick(GLASS) : st === 1 ? pick(CONC) : st === 3 ? '#8a4a36' : pick(PLASTER);
    b.box(x0, x1, 0, H, z0, z1, col, st, seed); W.solidBox(x0, x1, z0, z1, H);
    const w = x1 - x0, d = z1 - z0, t = .25, trim = st === 2 ? '#3c454b' : col;
    for (const [a, c, e, f] of [[x0 - .15, x1 + .15, z0 - .15, z0 + t], [x0 - .15, x1 + .15, z1 - t, z1 + .15], [x0 - .15, x0 + t, z0, z1], [x1 - t, x1 + .15, z0, z1]]) b.box(a, c, H - .15, H + .95, e, f, trim, 10, seed);
    if (st === 0) { b.box(x0 - .45, x1 + .45, H - .45, H - .15, z0 - .45, z1 + .45, '#e4d9c2', 10, seed); b.box(x0 - .3, x1 + .3, 4.05, 4.3, z0 - .3, z1 + .3, '#d9cdb5', 10, seed); }
    /* roof clutter */
    const rx = r(x0 + 2, x1 - 4), rz = r(z0 + 2, z1 - 4);
    if (st === 2) { b.box(rx, rx + 5, H, H + 3.2, rz, rz + 4, '#6d7478', 12, seed); b.beam([x0 + w * .5, H, z0 + d * .5], [x0 + w * .5, H + r(6, 14), z0 + d * .5], .14, '#8d8d8d'); }
    else { b.box(rx, rx + 2.6, H, H + 2.5, rz, rz + 2.6, trim, 10, seed); for (let k = 0; k < 2 + R() * 2; k++) { const tx = r(x0 + 1.4, x1 - 1.4), tz = r(z0 + 1.4, z1 - 1.4); b.cyl(tx, H + .5, H + 2, tz, .75, .72, pick(['#15171a', '#1c1f22', '#2b5a86', '#d9d6cc']), 10, 10, seed); b.box(tx - .8, tx + .8, H, H + .5, tz - .8, tz + .8, '#77706a', 10, seed); } }
    /* balconies on flats, chajja slabs on old houses */
    if (st === 1) { const nx = Math.max(1, Math.round(w / 3.4)), bw = w / nx; for (const [z, s] of [[z1, 1], [z0, -1]]) for (let c = 0; c < nx; c++) if (R() < .42) for (let f = 0; f < n; f++) { const y = 4.2 + f * fl, a = x0 + c * bw + .3, e = a + bw - .6, q0 = Math.min(z, z + s * 1.15), q1 = Math.max(z, z + s * 1.15); b.box(a, e, y, y + .14, q0, q1, trim, 10, seed); const g = z + s * 1.1; b.box(a, e, y + .92, y + .98, g - .025, g + .025, '#2c2f31', 12, seed); for (let k = 0; k <= 5; k++) b.box(a + (e - a) * k / 5 - .015, a + (e - a) * k / 5 + .015, y + .14, y + .94, g - .015, g + .015, '#2c2f31', 12, seed); if (R() < .22) b.box(a + .4, e - .5, y + .35, y + .95, g + .03, g + .05, pick(['#c94b3a', '#e8d9b0', '#3d7a9c', '#7aa653', '#e79a2f']), 10, seed); } }
    return H;
  };
  const shopRow = (x0, x1, z, s, x) => { /* awnings and signboards along a frontage */
    const b = shopRow.b, along = x === undefined, L = x1 - x0, n = Math.max(1, Math.round(L / 6.5)), w = L / n;
    for (let k = 0; k < n; k++) { const a = x0 + k * w + .25, e = a + w - .5, c = pick(['#a83226', '#2c6b57', '#355a86', '#c9962f', '#8b8579']);
      const lo = along ? [a, e, Math.min(z, z + s * 1.5), Math.max(z, z + s * 1.5)] : [Math.min(x, x + s * 1.5), Math.max(x, x + s * 1.5), a, e];
      if (R() < .75) { const m = along ? M((a + e) / 2, 3.05, z + s * .8, 0, [e - a, .06, 1.65], s * .3) : M(x + s * .8, 3.05, (a + e) / 2, 0, [1.65, .06, e - a], 0, -s * .3); b.geo(BX, m, c, 10, R()); }
      if (R() < .8) signs.push({ x: along ? (a + e) / 2 : x + s * .14, z: along ? z + s * .14 : (a + e) / 2, y: 3.85, w: Math.min(5.6, e - a), ry: along ? (s > 0 ? 0 : Math.PI) : s * Math.PI / 2, i: Math.floor(R() * 16) });
      void lo; }
  };
  const BX = new THREE.BoxGeometry(1, 1, 1);

  const fill = (b, x0, x1, z0, z1, i, j, open = 0) => { /* split a rectangle into plots */
    const nx = Math.max(1, Math.round((x1 - x0) / 17)), nz = Math.max(1, Math.round((z1 - z0) / 17)), w = (x1 - x0) / nx, d = (z1 - z0) / nz, down = Math.hypot(i - 4, (j - 3) * 1.1);
    for (let a = 0; a < nx; a++) for (let c = 0; c < nz; c++) {
      if (nx > 2 && nz > 2 && a > 0 && a < nx - 1 && c > 0 && c < nz - 1) continue;
      const g = r(.0, .5), X0 = x0 + a * w + (a ? g : 0), X1 = x0 + (a + 1) * w - (a < nx - 1 ? g : 0), Z0 = z0 + c * d + (c ? g : 0), Z1 = z0 + (c + 1) * d - (c < nz - 1 ? g : 0);
      const tall = down < 1.7 && j > 1, kind = tall ? (R() < .6 ? 2 : 1) : R() < .5 ? 0 : R() < .85 ? 1 : 3, h = tall ? (kind === 2 ? r(34, 88) : r(20, 40)) : kind === 0 ? r(9, 17) : kind === 1 ? r(12, 27) : r(8, 15);
      tower(b, X0, X1, Z0, Z1, h, kind); shopRow.b = b;
      if (kind !== 2) { if (c === nz - 1 && open !== 1) shopRow(X0, X1, Z1, 1); if (c === 0) shopRow(X0, X1, Z0, -1); if (a === 0) shopRow(Z0, Z1, 0, -1, X0); if (a === nx - 1) shopRow(Z0, Z1, 0, 1, X1); }
    }
  };

  /* ---------- blocks ---------- */
  for (let j = 0; j < W.NZ - 1; j++) for (let i = 0; i < W.NX - 1; i++) {
    if (j === 1) continue;
    const b = new W.Builder(), x0 = W.xs[i] + W.RW, x1 = W.xs[i + 1] - W.RW, z0 = W.zs[j] + W.RW, z1 = W.zs[j + 1] - W.RW, P = placeAt(i, j);
    b.box(x0, x1, -.2, .16, z0, z1, '#8d857a', S.kerb, 0, S.paving);
    const X0 = x0 + 3.6, X1 = x1 - 3.6, Z0 = z0 + 3.6, Z1 = z1 - 3.6;
    if (P) { const depth = { home: 25, auction: 34, factory: 38, deck: 36, deal: 32, casino: 34, kitchen: 24, lab: 34 }[P.k]; fill(b, X0, X1, Z0, Z1 - depth - 2, i, j, 1); LAND[P.k](b, P.cx, Z1 - depth, Z1, root, P); }
    else if (i === PARK[0] && j === PARK[1]) {
      b.box(X0, X1, .1, .24, Z0, Z1, '#4d6a2a', S.grass); for (let k = 0; k < 34; k++) trees.push([r(X0 + 2, X1 - 2), r(Z0 + 2, Z1 - 2), r(.9, 1.5)]);
      const cx = (X0 + X1) / 2, cz = (Z0 + Z1) / 2; b.box(cx - 2.4, cx + 2.4, .2, Z1 - Z0 > 1 ? .28 : .28, Z0, Z1, '#a08b6a', S.paving); b.box(X0, X1, .2, .285, cz - 2.4, cz + 2.4, '#a08b6a', S.paving);
      b.cyl(cx, .2, .9, cz, 5, 5, '#c9bda5', S.stone, 28); b.cyl(cx, .9, 3.4, cz, 1.1, .8, '#c9bda5', S.stone, 14); b.geo(new THREE.CylinderGeometry(2, .7, .5, 20), M(cx, 3.5, cz), '#c9bda5', S.stone); W.solidPost(cx, cz, 5, 3);
      for (const [a, c, e, f] of [[X0, cx - 4, Z0, Z0], [cx + 4, X1, Z0, Z0], [X0, cx - 4, Z1, Z1], [cx + 4, X1, Z1, Z1], [X0, X0, Z0, cz - 4], [X0, X0, cz + 4, Z1], [X1, X1, Z0, cz - 4], [X1, X1, cz + 4, Z1]]) { b.box(a - .12, c + .12, .16, .7, e - .12, f + .12, '#b8ad98', S.stone); b.box(a - .04, c + .04, 1.5, 1.56, e - .04, f + .04, '#1d3a2b', 12); const L = Math.max(c - a, f - e), n = Math.round(L / .5); for (let k = 0; k <= n; k++) { const px = a + (c - a) * k / n, pz = e + (f - e) * k / n; b.box(px - .02, px + .02, .7, 1.75, pz - .02, pz + .02, '#1d3a2b', 12); } W.solidBox(a - .1, c + .1, e - .1, f + .1, 1.7); }
      W.benches = [0, 1, 2, 3].map(k => [cx + (k % 2 ? 9 : -9), cz + (k < 2 ? 3.4 : -3.4)]); for (const [x, z] of W.benches) { b.box(x - .9, x + .9, .62, .69, z - .22, z + .22, '#6b4a2c'); b.box(x - .8, x - .7, .2, .62, z - .2, z + .2, '#2a2a2a', 12); b.box(x + .7, x + .8, .2, .62, z - .2, z + .2, '#2a2a2a', 12); }
    } else fill(b, X0, X1, Z0, Z1, i, j);
    flush(b);
    /* pavement trees; keep the front of each place clear */
    for (const d of [21, 28, 40, 54]) { if (R() < .55) trees.push([W.xs[i] + d + 2, z0 + 1, r(.75, 1.15)]); if (!P && R() < .55) trees.push([W.xs[i] + d + 2, z1 - 1, r(.75, 1.15)]); if (R() < .4) trees.push([x0 + 1, W.zs[j] + d + 2, r(.75, 1.1)]); if (R() < .4) trees.push([x1 - 1, W.zs[j] + d + 2, r(.75, 1.1)]); }
  }

  /* ---------- edge of the map: a wall of buildings, then hazy skyline ---------- */
  const edge = (x0, x1, z0, z1, alongX) => { const b = new W.Builder(), L = alongX ? x1 - x0 : z1 - z0, n = Math.round(L / 19); for (let k = 0; k < n; k++) { const a = (alongX ? x0 : z0) + L * k / n, e = a + L / n - .3; alongX ? tower(b, a, e, z0, z1, r(12, 34), R() < .5 ? 0 : 1) : tower(b, x0, x1, a, e, r(12, 34), R() < .5 ? 0 : 1); } flush(b); };
  const E0 = -12, E1 = 600, N0 = -12, N1 = 582; const kerb = new W.Builder();
  for (const q of [[E0, W.xs[7] + 8, -12, -8], [E0, W.xs[7] + 12, 578, 582], [-12, -8, -12, 92], [-12, -8, 226, 582], [596, 600, -12, 92], [596, 600, 226, 582]]) kerb.box(q[0], q[1], -.2, .16, q[2], q[3], '#8d857a', S.kerb, 0, S.paving);
  for (let k = 0; k < 6; k++) edge(-12 + k * 102, -12 + (k + 1) * 102, -29, -12, 1), edge(-12 + k * 102, -12 + (k + 1) * 102, 582, 599, 1);
  for (const [a, e] of [[-12, 88], [230, 350], [350, 470], [470, 582]]) edge(-29, -12, a, e), edge(600, 617, a, e);
  const far = new W.Builder(); for (let k = 0; k < 260; k++) { const a = r(0, 6.283), d = r(470, 1150), x = 294 + Math.cos(a) * d * 1.05, z = 285 + Math.sin(a) * d; if (z > 70 && z < 250 || (x > -45 && x < 634 && z > -45 && z < 616)) continue; const w = r(12, 26), h = r(12, 40) * (R() < .12 ? 2.4 : 1); far.box(x - w / 2, x + w / 2, 0, h, z - w / 2, z + w / 2, pick(CONC), R() < .2 ? 2 : 1, R()); }
  flush(far, false);

  /* ---------- river banks, steps, railings ---------- */
  const bank = new W.Builder();
  for (const [z, s] of [[92.5, 1], [225.5, -1]]) {
    bank.box(-1500, 2100, -6, .1, Math.min(z, z + s * .6), Math.max(z, z + s * .6), '#8c7f6c', S.stone);
    bank.box(-12, 600, .1, .16, Math.min(z - s * 4.5, z), Math.max(z - s * 4.5, z), '#8d857a', S.paving);
    let x = -12; for (const bx of [W.xs[2], W.xs[6], 624]) { const a = x, e = Math.min(600, bx - 9.4); bank.box(a, e, .1, .5, z - .2, z + .2, '#b9ab93', S.stone); bank.box(a, e, 1.02, 1.1, z - .05, z + .05, '#cfc6b4', 12); for (let q = a; q < e; q += 2.4) bank.box(q - .09, q + .09, .5, 1.15, z - .09, z + .09, '#cfc6b4', 12); W.solidBox(a, e, z - .3, z + .3, 1.1); x = bx + 9.4; }
  }
  for (const gx of [116, 382, 540]) for (let k = 0; k < 9; k++) bank.box(gx - 11, gx + 11, -6, -.1 - k * .42, 224.9 - (k + 1) * .7, 224.9 - k * .7, '#a4664a', S.stone);
  flush(bank);
  W.solidBox(-40, -11.5, 88, 230); W.solidBox(599.5, 640, 88, 230);

  /* ---------- Old Bridge: a steel cantilever, like the one Kolkata is famous for ---------- */
  const br = new W.Builder(), X = W.xs[2], za = 92.5, zb = 225.5, mid = 159, grey = '#8d959a', TW = [112, 206], top = z => { const t = z < mid ? (z < TW[0] ? (z - za) / (TW[0] - za) : 1 - (z - TW[0]) / (mid - TW[0])) : (z > TW[1] ? (zb - z) / (zb - TW[1]) : 1 - (TW[1] - z) / (TW[1] - mid)); return z < TW[0] || z > TW[1] ? 9 + 33 * t ** .8 : 15 + 27 * t ** 1.5; };
  const deckSides = (b, X, c) => { for (const s of [-1, 1]) { b.box(X + s * 9.4 - .25, X + s * 9.4 + .25, -1.6, .35, za, zb, c, 12); b.box(X + s * 8.9 - .04, X + s * 8.9 + .04, 1.05, 1.13, za, zb, c, 12); for (let z = za; z < zb; z += 2.2) b.box(X + s * 8.9 - .05, X + s * 8.9 + .05, 0, 1.1, z - .05, z + .05, c, 12); W.solidBox(X + s * 9.2 - .4, X + s * 9.2 + .4, za, zb, 1.2); } b.box(X - 9.4, X + 9.4, -1.7, -.25, za, zb, '#5d6266', 10); };
  deckSides(br, X, grey);
  const PN = 22, zk = k => za + (zb - za) * k / PN;
  for (const s of [-1, 1]) { const x = X + s * 9.4; for (let k = 0; k < PN; k++) { const a = zk(k), e = zk(k + 1); br.beam([x, top(a), a], [x, top(e), e], .95, grey); br.beam([x, .2, e], [x, top(e), e], .5, grey); k % 2 ? br.beam([x, .4, a], [x, top(e), e], .42, grey) : br.beam([x, top(a), a], [x, .4, e], .42, grey); W.solidPost(x, e, .4, 40); br.geo(new THREE.SphereGeometry(.22, 6, 5), M(x, top(a) + .7, a), pick(['#ffb35c', '#ffb35c', '#c86bff']), S.neon); } for (const t of TW) { br.beam([x, -6, t], [x, 45, t], 1.7, grey); br.box(x - 2, x + 2, -9, -1.5, t - 3, t + 3, '#8c7f6c', S.stone); } }
  for (let k = 1; k < PN; k++) { const z = zk(k), h = top(z); if (h > 9) br.beam([X - 9.4, h, z], [X + 9.4, h, z], .4, grey); if (h > 11 && k < PN - 1) br.beam([X - 9.4, h, z], [X + 9.4, top(zk(k + 1)), zk(k + 1)], .25, grey); }
  for (const t of TW) for (const h of [9, 20, 31, 43]) { br.beam([X - 9.4, h, t], [X + 9.4, h, t], .8, grey); if (h < 43) { br.beam([X - 9.4, h, t], [X + 9.4, h + 11, t], .45, grey); br.beam([X + 9.4, h, t], [X - 9.4, h + 11, t], .45, grey); } }
  /* ---------- New Bridge: cable-stayed ---------- */
  const Y = W.xs[6]; deckSides(br, Y, '#c9ccc9');
  for (const t of [122, 196]) { for (const s of [-1, 1]) { br.beam([Y + s * 11, -7, t], [Y + s * 9.8, 26, t], 1.5, '#d8d4c8', 10); br.beam([Y + s * 9.8, 26, t], [Y + s * 3, 52, t], 1.3, '#d8d4c8', 10); W.solidPost(Y + s * 10.4, t, 1, 40); for (let k = 1; k <= 9; k++) for (const q of [-1, 1]) { const z = t + q * k * 3.9; if (z > za - 1 && z < zb + 1) br.beam([Y + s * 3.4, 50 - k * .9, t], [Y + s * 9.3, .4, z], .09, '#e8e2c8'); } } br.beam([Y - 3, 52, t], [Y + 3, 52, t], 1.3, '#d8d4c8', 10); br.beam([Y - 9.6, 27, t], [Y + 9.6, 27, t], 1.2, '#d8d4c8', 10); br.geo(new THREE.SphereGeometry(.5, 8, 6), M(Y, 53.4, t), '#ff3b2a', S.blink, .3); }
  flush(br);

  /* ---------- street lamps, wires, traffic lights ---------- */
  for (let j = 0; j < W.NZ; j++) for (let i = 0; i < W.NX; i++) {
    if (i < W.NX - 1) for (const d of [14, 42, 70]) for (const s of [-1, 1]) lamps.push([W.xs[i] + d, W.zs[j] + s * 8.9, s > 0 ? Math.PI : 0]);
    if (j < W.NZ - 1 && (j !== 1 || W.BRIDGES.includes(i))) for (const d of j === 1 ? [14, 42, 75, 108, 136] : [14, 42, 70]) for (const s of [-1, 1]) lamps.push([W.xs[i] + s * (j === 1 && d > 9 && d < 141 ? 8.7 : 8.9), W.zs[j] + d, s > 0 ? -Math.PI / 2 : Math.PI / 2]);
  }
  const lp = new W.Builder(); lp.cyl(0, 0, .8, 0, .16, .11, '#1f3a34', 12, 8); lp.cyl(0, .8, 7.4, 0, .075, .05, '#2a4a42', 12, 8); lp.beam([0, 7.3, 0], [0, 7.7, 1.9], .07, '#2a4a42'); lp.box(-.16, .16, 7.6, 7.74, 1.5, 2.3, '#2a4a42', 12); lp.box(-.12, .12, 7.55, 7.6, 1.55, 2.25, '#ffb765', S.neon);
  const im = (g, n, mat = W.mat.city) => { const q = new THREE.InstancedMesh(g, mat, n); q.frustumCulled = false; root.add(q); return q; };
  const lg0 = lp.mesh().geometry; W.scatter(root, [[lg0, W.mat.city, 260]], lamps.map(([x, z, a]) => M(x, .14, z, a)), 5, { up: 4, dark: lg0.clone(), shade: 60 }); W.lampGlow = lamps.map(([x, z, a]) => [x + Math.sin(a) * 1.9, 7.6, z + Math.cos(a) * 1.9]); lamps.forEach(([x, z]) => { W.solidPost(x, z, .14, 7); });
  const wires = []; const byRow = {}; lamps.forEach(([x, z]) => { if (W.inRiver(z)) return; const v = Math.abs(((x % 84) + 84) % 84 - 42) > 32, k = v ? 'v' + x.toFixed(1) : 'h' + z.toFixed(1); (byRow[k] = byRow[k] || []).push([x, z]); });
  for (const k in byRow) { const q = byRow[k].sort((a, b) => a[0] + a[1] - b[0] - b[1]); for (let n = 0; n < q.length - 1; n++) { const [a, b] = [q[n], q[n + 1]]; if (Math.hypot(a[0] - b[0], a[1] - b[1]) > 32) continue; for (const o of [0, .35]) for (let t = 0; t < 6; t++) { const f = u => [W.lerp(a[0], b[0], u), 6.6 - o - Math.sin(u * Math.PI) * (.7 + o), W.lerp(a[1], b[1], u)]; wires.push(...f(t / 6), ...f((t + 1) / 6)); } } }
  const wg = new THREE.BufferGeometry(); wg.setAttribute('position', new THREE.Float32BufferAttribute(wires, 3)); root.add(new THREE.LineSegments(wg, new THREE.LineBasicMaterial({ color: '#0c0d0e' })));

  const tl = new W.Builder(); tl.cyl(0, 0, 4.4, 0, .07, .06, '#22282b', 12, 8); tl.box(-.18, .18, 3.35, 4.45, -.14, .14, '#101416', 10); const TL = [];
  for (let j = 0; j < W.NZ; j++) for (let i = 0; i < W.NX; i++) for (const [dx, dz, a, ax] of [[-8.7, -11.4, Math.PI, 1], [8.7, 11.4, 0, 1], [11.4, -8.7, Math.PI / 2, 0], [-11.4, 8.7, -Math.PI / 2, 0]]) { const x = W.xs[i] + dx, z = W.zs[j] + dz; if (W.inRiver(z)) continue; TL.push({ x, z, a, ax, n: W.node(i, j) }); W.solidPost(x, z, .12, 4); }
  W.scatter(root, [[tl.mesh().geometry, W.mat.city, 220]], TL.map(t => M(t.x, .14, t.z, t.a)), 3, { up: 2.4 });
  const bulbs = new THREE.InstancedMesh(new THREE.CircleGeometry(.12, 12), new THREE.MeshBasicMaterial({ fog: true }), TL.length * 3); bulbs.frustumCulled = false; root.add(bulbs);
  TL.forEach((t, k) => [0, 1, 2].forEach(q => bulbs.setMatrixAt(k * 3 + q, M(t.x + Math.sin(t.a) * .15, .14 + 4.25 - q * .33, t.z + Math.cos(t.a) * .15, t.a))));
  const dimC = [[.09, .01, .01], [.09, .06, .01], [.01, .08, .03]].map(c => new THREE.Color(...c)), litC = [[4, .25, .15], [4, 2, .2], [.25, 3.4, 1]].map(c => new THREE.Color(...c)); let lastSig = -1;
  /* signals: 24 second cycle; 0 = go, 1 = amber, 2 = stop, for north-south (axis 1) or east-west (axis 0) */
  W.signal = (n, axis, t) => { let p = (t + ((W.ni(n) + W.nj(n)) % 2) * 12) % 24; if (!axis) p = (p + 12) % 24; return p < 9.5 ? 0 : p < 11.5 ? 1 : 2; };
  W.updateSignals = t => { const k = Math.floor(t * 2); if (k === lastSig) return; lastSig = k; TL.forEach((q, i) => { const s = W.signal(q.n, q.ax, t); [2, 1, 0].forEach((v, b) => bulbs.setColorAt(i * 3 + b, v === s ? litC[b] : dimC[b])); }); bulbs.instanceColor.needsUpdate = true; };

  /* ---------- shop signs: one picture sheet, one draw call ---------- */
  const sheet = W.canvas(2048, 1024, (c, w, h) => SHOPS.forEach((s, k) => { const x = (k % 4) * w / 4, y = Math.floor(k / 4) * h / 4, [bg, fg] = SC[k % 8]; c.fillStyle = bg; c.fillRect(x, y, w / 4, h / 4); c.strokeStyle = fg; c.lineWidth = 5; c.strokeRect(x + 10, y + 12, w / 4 - 20, h / 4 - 24); c.fillStyle = fg; c.textAlign = 'center'; c.textBaseline = 'middle'; let f = 92; do { c.font = `800 ${f}px "Baloo 2",Hind,sans-serif`; f -= 4; } while (c.measureText(s).width > w / 4 - 60); c.fillText(s, x + w / 8, y + h / 8 - 14); c.font = '600 30px Hind,sans-serif'; c.globalAlpha = .8; c.fillText(['Since 1962', 'Open till 10', 'Best price', 'Trusted name'][k % 4], x + w / 8, y + h / 8 + 58); c.globalAlpha = 1; }));
  const sp = [], sn = [], su = [], si = []; for (const s of signs) { const hw = s.w / 2, hh = .42, c = Math.cos(s.ry), q = Math.sin(s.ry), k = sp.length / 3, u = (s.i % 4) / 4, v = 1 - Math.floor(s.i / 4) / 4; for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { sp.push(s.x + a * hw * c, s.y + b * hh, s.z - a * hw * q); sn.push(q, 0, c); su.push(u + (a > 0 ? .248 : .002), v - (b > 0 ? .004 : .246)); } si.push(k, k + 1, k + 2, k, k + 2, k + 3); }
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3)); sg.setAttribute('normal', new THREE.Float32BufferAttribute(sn, 3)); sg.setAttribute('uv', new THREE.Float32BufferAttribute(su, 2)); sg.setIndex(si);
  W.mat.shopSign = W.mat.board(sheet); root.add(new THREE.Mesh(sg, W.mat.shopSign));

  /* ---------- billboards: plain-language finance on the skyline ---------- */
  const ADS = [['Save first.|Spend what is left.', '#f5b81c', '#14262a'], ['Never bet money|you need next month.', '#14262a', '#ffd24a'], ['Risk is not a bad word.|Hidden risk is.', '#8c1f1f', '#ffe9b0'], ['One stock is a story.|Thirty is a plan.', '#0d4d3a', '#ffffff']];
  [[168 - 13, 318 + 14, 0, 0], [420 - 13, 402 + 14, 0, 1], [252 + 14, 234 - 13.5, Math.PI, 2], [336 - 14, 486 - 14, Math.PI, 3]].forEach(([x, z, a, k]) => { const [t, bg, fg] = ADS[k], b = new W.Builder(), y = 26; b.beam([x, 0, z], [x, y, z], .5, '#4a4f52'); b.box(x - 6.3, x + 6.3, y - 3.4, y + 3.4, z - .2, z + .2, '#3a3f42', 12); flush(b); const q = W.sign(t.split('|'), 12, 6.2, x, y, z + (a ? -.23 : .23), a, bg, fg, { size: .62, k: 1.4 }); root.add(q); W.solidPost(x, z, .4, 20); });

  /* ---------- trees: a trunk and drawn leaves on crossed cards (see tools/leaves.py) ---------- */
  const V = (x, y, z) => new THREE.Vector3(x, y, z), cards = L => { const P = [], N = [], U = [], I = []; for (const { p, A, B, q, n } of L) { const k = P.length / 3, u0 = (q % 2) / 2, v0 = q < 2 ? .5 : 0; for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const v = p.clone().addScaledVector(A, a).addScaledVector(B, b), m = n || v.clone().sub(V(0, 4.2, 0)).normalize(); P.push(v.x, v.y, v.z); N.push(m.x, m.y, m.z); U.push(u0 + (a + 1) / 4 * .99 + .0025, v0 + (b + 1) / 4 * .99 + .0025); } I.push(k, k + 1, k + 2, k, k + 2, k + 3); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); return g; };
  const tq = W.rng(9), crown = (n, size) => cards([...Array(n)].map((_, k) => { const a = k * 2.4 + tq() * .5, u = n < 4 ? .1 : (k + .5) / n * 1.7 - .72, s = Math.sqrt(Math.max(0, 1 - u * u)), rr = n < 4 ? 0 : .62 + tq() * .3, p = V(Math.cos(a) * s * 2.3 * rr, 5.25 + u * 1.55, Math.sin(a) * s * 2.3 * rr), f = n < 4 ? k * Math.PI / 3 : a + Math.PI / 2 + (tq() - .5) * 1.1, h = size * (.85 + tq() * .3), t = n < 4 ? 0 : (tq() - .5) * .9, A = V(Math.cos(f), 0, -Math.sin(f)).multiplyScalar(h), B = V(Math.sin(f) * Math.sin(t), Math.cos(t), Math.cos(f) * Math.sin(t)).multiplyScalar(h); return { p, A, B, q: k % 3 }; }));
  const palm = n => cards([...Array(n)].map((_, k) => { const a = k * 2.4, d = -.55 + 1.35 * (k / n), h = 1.05, out = V(Math.cos(a) * Math.cos(d), Math.sin(d), Math.sin(a) * Math.cos(d)), A = V(-Math.sin(a), 0, Math.cos(a)).multiplyScalar(h), p = V(0, 7.9, 0).addScaledVector(out, 1.35); return { p, A, B: out.clone().multiplyScalar(h), q: 3, n: V(Math.cos(a) * .45, .85, Math.sin(a) * .45).normalize() }; }));
  const trunk = f => { const b = new W.Builder(); f(b); return b.mesh().geometry; }, tb = trunk(b => { b.cyl(0, 0, 3.8, 0, .24, .14, '#5a4736', 10, 8); for (const e of [[1.2, 5.4, .5], [-1.1, 5.3, -.6], [.2, 5.9, -.9], [-.3, 5.6, 1.1]]) b.beam([0, 3.2, 0], e, .11, '#5a4736', 10); }), pt = trunk(b => { b.cyl(0, 0, 4, 0, .22, .16, '#6e6250', 10, 8); b.cyl(.0, 4, 7.9, 0, .16, .15, '#6e6250', 10, 8); });
  const tv = trees.filter(([x, z]) => !lamps.some(l => Math.hypot(l[0] - x, l[1] - z) < 1.6)).map(([x, z, s], k) => { W.solidPost(x, z, .3, 4); return { m: M(x, .1, z, k * 2.4, [s, s * r(.9, 1.15), s]), palm: k % 6 === 4 }; }), big = tv.filter(t => !t.palm).map(t => t.m), pal = tv.filter(t => t.palm).map(t => t.m);
  W.scatter(root, [[tb, W.mat.city, 150]], big, 5, { up: 2 }); W.scatter(root, [[crown(20, 1.5), W.mat.leaf, 42], [crown(9, 1.95), W.mat.leaf, 110], [crown(3, 2.75), W.mat.leaf, 420]], big, 5, { up: 4.6, dark: crown(9, 1.8), darkMat: W.mat.leafDark, shade: 90 });
  W.scatter(root, [[pt, W.mat.city, 260]], pal, 6, { up: 4, dark: pt.clone() }); W.scatter(root, [[palm(17), W.mat.leaf, 120], [palm(8), W.mat.leaf, 420]], pal, 4, { up: 7.5, dark: palm(9), darkMat: W.mat.leafDark, shade: 90 });

  /* ---------- things you can knock over ---------- */
  const mk = f => { const b = new W.Builder(); f(b); return b.mesh().geometry; };
  const KINDS = [mk(b => { b.cyl(0, 0, .06, 0, .3, .3, '#d8501c', 10, 4); b.cyl(0, .06, .3, 0, .2, .15, '#e2561d', 10, 12); b.cyl(0, .3, .46, 0, .15, .11, '#e8e4da', 10, 12); b.cyl(0, .46, .74, 0, .11, .04, '#e2561d', 10, 12); }), mk(b => { b.cyl(0, 0, .95, 0, .3, .34, '#2c6b4a', 10, 14); b.cyl(0, .95, 1.02, 0, .37, .37, '#1c4a33', 10, 14); }), mk(b => { b.box(-.75, .75, .55, .62, -.45, .45, '#7a5532'); for (const [x, z] of [[-.7, -.4], [.7, -.4], [-.7, .4], [.7, .4]]) b.box(x - .04, x + .04, 0, x < 0 ? 1.9 : 1.75, z - .04, z + .04, '#5a3d22'); b.box(-.95, .95, 1.8, 1.86, -.65, .65, '#c4402c'); for (let k = 0; k < 14; k++) b.geo(new THREE.SphereGeometry(.13, 7, 5), M(-.55 + (k % 5) * .26, .72 + (k > 9 ? .16 : 0), -.2 + Math.floor(k / 5) * .2), ['#e58a1f', '#d9b81e', '#7ea12f'][k % 3]); })];
  W.loose = []; const slots = KINDS.map(() => []);
  for (let j = 0; j < W.NZ - 1; j++) for (let i = 0; i < W.NX - 1; i++) { if (j === 1) continue; for (let k = 0; k < 3; k++) { const d = r(20, 62), side = pick([0, 1]), kind = k ? 1 : 2; const x = side ? W.xs[i] + d : W.xs[i] + 9.7, z = side ? W.zs[j] + 9.7 : W.zs[j] + d; if (kind === 2 && R() < .4) continue; slots[kind].push({ x, z, a: side ? 0 : Math.PI / 2 }); } }
  for (const [x, z] of [[205, 312], [214, 312], [223, 312], [370, 396], [379, 396], [388, 396], [496, 240], [505, 240], [70, 480], [79, 480]]) slots[0].push({ x, z, a: 0 });
  KINDS.forEach((g, k) => { const q = im(g, slots[k].length); slots[k].forEach((s, n) => { const o = { ...s, y: k ? .16 : .02, kind: k, vx: 0, vy: 0, vz: 0, rx: 0, rz: 0, w: 0, live: 0, q, n, r: [.25, .35, .8][k] }; o.y0 = o.y; q.setMatrixAt(n, M(o.x, o.y, o.z, o.a)); W.loose.push(o); }); });

  /* ---------- boats ---------- */
  const bg = new W.Builder(), hull = W.loft(W.smooth([[-4.4, 1.25, .1, .12, 2], [-3, .6, .75, .5, 2.4], [0, .35, 1.1, .55, 2.6], [3, .6, .75, .5, 2.4], [4.6, 1.5, .08, .12, 2]], 3), 14); bg.geo(hull, M(), '#4a2f1b', 10, .3); bg.geo(new THREE.CylinderGeometry(1, 1, 3.4, 14, 1, true, -Math.PI / 2, Math.PI), M(0, .85, -.6, 0, 1, Math.PI / 2), '#a98a55', 10, .6); bg.geo(new THREE.SphereGeometry(.13, 8, 6), M(0, 1.6, 1.4), '#ffb35c', S.neon);
  const BN = 9, boats = im(bg.mesh().geometry, BN); W.boats = [...Array(BN)].map((_, k) => ({ x: r(-60, 650), z: r(103, 215), v: r(.8, 2) * (k % 2 ? 1 : -1) }));
  W.updateBoats = (dt, t) => { W.boats.forEach((b, k) => { b.x += b.v * dt; if (b.x > 700) b.x = -120; if (b.x < -120) b.x = 700; boats.setMatrixAt(k, M(b.x, -3.75 + Math.sin(t * .8 + k) * .08, b.z, b.v > 0 ? Math.PI / 2 : -Math.PI / 2, 1, Math.sin(t * .7 + k) * .03, Math.sin(t + k) * .05)); }); boats.instanceMatrix.needsUpdate = true; };
  W.updateBoats(0, 0);

  root.traverse(o => { if (o.isMesh && !o.isInstancedMesh) { o.matrixAutoUpdate = false; o.updateMatrix(); } });
  return root;
};

/* ---------- the eight places ----------
   each gets: builder, centre x, back z, front z, the scene group and its record */
W.movers = [];
const LAND = {
  home(b, x, z0, z1, g) { /* yellow flats with laundry and a rooftop tank */
    const a = z0 + 2, e = z1 - 5, H = 4.2 + 5 * 3.2; b.box(x - 15, x + 15, 0, H, a, e, '#e3a92b', S.flats, .37); W.solidBox(x - 15, x + 15, a, e, H);
    b.box(x - 15.4, x + 15.4, H, H + .35, a - .4, e + .4, '#f2e6c6'); for (const [p, q, u, v] of [[x - 15, x + 15, e - .2, e], [x - 15, x - 14.8, a, e], [x + 14.8, x + 15, a, e]]) b.box(p, q, H + .35, H + 1.3, u, v, '#e3a92b');
    for (let c = 0; c < 4; c++) for (let f = 0; f < 5; f++) { const y = 4.2 + f * 3.2, p = x - 13.2 + c * 7.1, C = ['#c94b3a', '#e8e0cc', '#3d7a9c', '#7aa653', '#e79a2f', '#8a4a86']; b.box(p, p + 5, y, y + .15, e, e + 1.5, '#f2e6c6'); b.box(p, p + 5, y + .95, y + 1.02, e + 1.42, e + 1.5, '#7a3b1c', 12); for (let k = 0; k <= 10; k++) b.box(p + k * .5 - .02, p + k * .5 + .02, y + .15, y + .98, e + 1.44, e + 1.48, '#7a3b1c', 12); if ((c + f) % 2) for (let k = 0; k < 3; k++) b.box(p + .5 + k * 1.4, p + 1.5 + k * 1.4, y + .3, y + 1.35, e + 1.52, e + 1.55, C[(c * 3 + f + k) % 6]); b.cyl(p + 4.6, y + .15, y + .5, e + 1.1, .16, .2, '#a5502f', 10, 8); b.geo(new THREE.IcosahedronGeometry(.32, 1), W.M(p + 4.6, y + .72, e + 1.1), '#3f6b28'); }
    b.box(x - 2, x + 2, 0, 3.4, e - .05, e + .12, '#5a2c14'); b.box(x - 2.6, x + 2.6, 3.4, 3.7, e, e + 1.8, '#f2e6c6'); b.box(x - 9, x - 5, H, H + 3, a + 2, a + 6, '#e3a92b'); b.cyl(x + 7, H + 1.2, H + 4.2, a + 4, 1.6, 1.6, '#17191c', 10, 18); b.box(x + 5.2, x + 8.8, H, H + 1.2, a + 2.2, a + 5.8, '#a59a88');
    g.add(W.sign('Home', 7, 1.7, x, 5.1, e + 1.95, 0, '#7a2b14', '#ffe3a3', { size: .72 }));
  },
  auction(b, x, z0, z1, g) { /* stone temple front */
    const a = z0 + 2, e = z1 - 9, H = 12.6; b.box(x - 20, x + 20, 0, H, a, e, '#c9b796', S.stone, .2); W.solidBox(x - 20.5, x + 20.5, a, e + 6, H); for (let k = 0; k < 5; k++) b.box(x - 21 - k * .4, x + 21 + k * .4, 0, 1.5 - k * .3, e, e + 6 + k * .55, '#d6c8ac', S.stone);
    for (let k = 0; k < 8; k++) { const p = x - 17.5 + k * 5; b.cyl(p, 1.5, 10.6, e + 4.6, .82, .68, '#e2d6bd', S.stone, 20); b.box(p - 1, p + 1, 10.6, 11.2, e + 3.6, e + 5.6, '#e2d6bd'); b.box(p - 1, p + 1, 1.5, 1.95, e + 3.6, e + 5.6, '#e2d6bd'); }
    b.box(x - 20, x + 20, 11.2, 13.6, e - 1, e + 5.8, '#e2d6bd', S.stone); b.box(x - 20.6, x + 20.6, 13.6, 14.1, e - 1.2, e + 6.4, '#ece2cc'); const tri = new THREE.Shape([[-20.6, 0], [20.6, 0], [0, 6.4]].map(p => new THREE.Vector2(...p))), tg = new THREE.ExtrudeGeometry(tri, { depth: 7, bevelEnabled: false }); b.geo(tg, W.M(x, 14.1, e - .8), '#e2d6bd', S.stone); const roof = new THREE.ExtrudeGeometry(new THREE.Shape([[-20, 0], [20, 0], [0, 6]].map(p => new THREE.Vector2(...p))), { depth: e - a, bevelEnabled: false }); b.geo(roof, W.M(x, H, a), '#93402c', 10);
    for (const p of [-10, 0, 10]) { b.box(x + p - 1.7, x + p + 1.7, 1.5, 7.5, e, e + .15, '#3b1d10'); b.box(x + p - 2, x + p + 2, 7.5, 7.9, e, e + .3, '#ece2cc'); b.geo(new THREE.SphereGeometry(.35, 10, 8), W.M(x + p + 2.9, 5.4, e + .5), '#ffc061', S.neon); }
    const clock = W.canvas(256, 256, c => { c.fillStyle = '#fffaf0'; c.beginPath(); c.arc(128, 128, 124, 0, 7); c.fill(); c.strokeStyle = '#2a1a10'; c.lineWidth = 9; c.stroke(); c.lineWidth = 7; for (let k = 0; k < 12; k++) { c.save(); c.translate(128, 128); c.rotate(k * Math.PI / 6); c.beginPath(); c.moveTo(0, -112); c.lineTo(0, -94); c.stroke(); c.restore(); } c.lineWidth = 11; c.beginPath(); c.moveTo(128, 60); c.lineTo(128, 128); c.lineTo(172, 150); c.stroke(); }); const q = new THREE.Mesh(new THREE.CircleGeometry(1.7, 32), new THREE.MeshBasicMaterial({ map: clock })); q.position.set(x, 16.4, e + 6.25); q.userData.k = 1; W.glowSigns.push(q); g.add(q);
    g.add(W.sign('Auction House', 17, 1.7, x, 12.4, e + 5.86, 0, '#dccfb4', '#5b1a0c', { size: .8, k: 1.1 }));
  },
  factory(b, x, z0, z1, g) { /* saw-tooth roof, brick, chimneys that smoke */
    const a = z0 + 2, e = z1 - 7, H = 9; b.box(x - 25, x + 25, 0, 7.8, a, e, '#8f4a34', S.brick, .61); W.solidBox(x - 25, x + 25, a, e, H); const D = e - a;
    for (let k = 0; k < 5; k++) { const p = x - 25 + k * 10, s = new THREE.Shape([[0, 0], [10, 0], [10, 5]].map(q => new THREE.Vector2(...q))); b.geo(new THREE.ExtrudeGeometry(s, { depth: D, bevelEnabled: false }), W.M(p, 7.8, a), '#3b6167', 12); b.box(p + 9.98, p + 10.06, 8.4, 12.3, a + .5, e - .5, '#bfe6e0', S.neon, .5); }
    for (const [p, h] of [[-19, 27], [-13, 22]]) { b.cyl(x + p, 0, h, a + 5, 1.7, 1.15, '#8f4a34', S.brick, 18); b.cyl(x + p, h - 1.8, h - .9, a + 5, 1.28, 1.26, '#ece2cc', 10, 18); (W.smoke = W.smoke || []).push([x + p, h, a + 5]); }
    b.cyl(x + 20, 0, 13, e + 1.4, 1.5, 1.5, '#9aa3a5', 12, 18); W.solidPost(x + 20, e + 1.4, 1.6, 13); b.cyl(x + 16, 0, 11, e + 1.4, 1.5, 1.5, '#9aa3a5', 12, 18); W.solidPost(x + 16, e + 1.4, 1.6, 11); b.beam([x + 16, 10, e + 1.4], [x + 20, 12, e + 1.4], .5, '#d0a22b'); b.box(x - 3.4, x + 3.4, 0, 5, e, e + .2, '#26383c', 12); b.box(x - 4, x + 4, 5, 5.4, e, e + 2.4, '#d0a22b', 12);
    /* a belt of bars that rise and fall like a chart */
    const bars = []; for (let k = 0; k < 9; k++) { const m = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1, .3), new THREE.MeshBasicMaterial({ color: k % 3 ? '#ffb01f' : '#38d6b4' })); m.position.set(x - 21 + k * 1.6, 6, e + .3); m.userData.k = 1.4; W.glowSigns.push(m); g.add(m); bars.push(m); } W.movers.push(t => bars.forEach((m, k) => { const h = 1.2 + 1.1 * Math.sin(t * 1.3 + k * .9) + .9 * Math.sin(t * .7 + k * 2); m.scale.y = Math.max(.3, h); m.position.y = 1.4 + m.scale.y / 2; m.updateMatrix(); }));
    g.add(W.sign('Signal Factory', 15, 2.2, x + 1, 6.6, e + .5, 0, '#143b41', '#ffd24a', { size: .7 }));
  },
  deck(b, x, z0, z1, g) { /* glass tower with a running price ticker */
    const a = z0 + 4, e = z1 - 8; b.box(x - 13, x + 13, 0, 4.2 + 32 * 3.2, a, e, '#3f5b8c', S.glass, .83); W.solidBox(x - 18, x + 18, a - 2, e + 2, 110); b.box(x - 18, x + 18, 0, 11, a - 2, e + 2, '#33456f', S.glass, .2); b.box(x - 18.4, x + 18.4, 11, 11.7, a - 2.4, e + 2.4, '#20283b', 12); const H = 4.2 + 32 * 3.2;
    for (const s of [-1, 1]) b.box(x + s * 13.2 - .35, x + s * 13.2 + .35, 0, H + 5, e - 1, e + .9, '#cfd6dd', 12); b.box(x - 9, x + 9, H, H + 5, a + 4, e - 4, '#33456f', S.glass, .3); b.beam([x, H + 5, a + 9], [x, H + 26, a + 9], .4, '#cfd6dd'); b.geo(new THREE.SphereGeometry(.55, 8, 6), W.M(x, H + 26, a + 9), '#ff3b2a', S.blink, .1);
    const cv = document.createElement('canvas'); cv.width = 2048; cv.height = 96; const tx = new THREE.CanvasTexture(cv); tx.encoding = THREE.sRGBEncoding; tx.wrapS = THREE.RepeatWrapping; W.ticker = s => { const c = cv.getContext('2d'); c.fillStyle = '#04070c'; c.fillRect(0, 0, 2048, 96); c.font = '700 66px "Baloo 2",Hind,sans-serif'; c.textBaseline = 'middle'; let p = 20; for (const [t, up] of s) { c.fillStyle = up ? '#4dffb0' : '#ff6a55'; c.fillText(t, p, 52); p += c.measureText(t).width + 70; } tx.needsUpdate = true; };
    const mt = new THREE.MeshBasicMaterial({ map: tx }); for (const [w, X, Z, ry] of [[36, x, e + 2.45, 0], [e - a + 4, x + 18.45, (a + e) / 2, Math.PI / 2], [e - a + 4, x - 18.45, (a + e) / 2, -Math.PI / 2]]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, 1.7), mt); m.position.set(X, 9.6, Z); m.rotation.y = ry; m.userData.k = 2; W.glowSigns.push(m); g.add(m); } W.movers.push(t => { tx.offset.x = t * .035 % 1; });
    b.box(x - 4, x + 4, 0, 4, e + 2, e + 2.1, '#0e1420', S.glass, .9); g.add(W.sign('Trading Deck', 15, 2.4, x, 14, e + 1, 0, '#0c1330', '#8fd8ff', { size: .75 })); b.box(x - 7.6, x + 7.6, 12.7, 15.3, e + .3, e + .9, '#20283b', 12);
  },
  deal(b, x, z0, z1, g) { /* pink heritage mansion with a dome */
    const a = z0 + 2, e = z1 - 7, C = '#d9959c', T = '#f3e4da'; b.box(x - 18, x + 18, 0, 4.2 + 3 * 3.9, a, e, C, S.colonial, .47); W.solidBox(x - 18, x + 18, a, e + 2.5, 16); const H = 15.9; b.box(x - 18.7, x + 18.7, H - .5, H + .1, a - .7, e + .7, T); for (let k = 0; k <= 24; k++) { b.cyl(x - 18 + k * 1.5, H + .1, H + 1, e + .1, .13, .13, T, 10, 8); } b.box(x - 18.4, x + 18.4, H + 1, H + 1.25, e - .2, e + .4, T);
    for (const p of [-6, -3, 3, 6]) { b.cyl(x + p, .5, 11.5, e + 2, .48, .4, T, 10, 16); b.box(x + p - .65, x + p + .65, 11.5, 12, e + 1.35, e + 2.65, T); } b.box(x - 7.4, x + 7.4, 12, 13.2, e, e + 2.9, T); b.box(x - 7.4, x + 7.4, 0, .5, e, e + 3.6, T, S.stone); b.box(x - 1.8, x + 1.8, .5, 4.6, e, e + .12, '#5d1f2b');
    b.cyl(x, H, H + 5, a + 11, 6.4, 6.4, T, 10, 32); for (let k = 0; k < 14; k++) { const q = k / 14 * 6.283; b.cyl(x + Math.cos(q) * 6.6, H + .3, H + 4.6, a + 11 + Math.sin(q) * 6.6, .3, .26, '#fff3ea', 10, 10); } b.geo(new THREE.SphereGeometry(6.5, 32, 14, 0, 6.2832, 0, Math.PI / 2), W.M(x, H + 5, a + 11), '#6fa391', 12, .3); b.cyl(x, H + 11.3, H + 13.4, a + 11, .9, .7, T, 10, 14); b.geo(new THREE.ConeGeometry(.9, 2, 14), W.M(x, H + 14.4, a + 11), '#d5ab45', 12);
    for (const s of [-1, 1]) { b.cyl(x + s * 16, H, H + 3.4, e - 2, 1.9, 1.9, C, 10, 16); b.geo(new THREE.SphereGeometry(2, 18, 9, 0, 6.2832, 0, Math.PI / 2), W.M(x + s * 16, H + 3.4, e - 2), '#6fa391', 12); }
    g.add(W.sign('Deal House', 11, 1.05, x, 12.6, e + 2.96, 0, '#f3e4da', '#7d2c40', { size: .9, k: 1.1 }));
  },
  casino(b, x, z0, z1, g) { /* curved purple hall, gold bulbs, and a turning wheel */
    const a = z0 + 2, e = z1 - 9, m = (a + e) / 2 + 2; b.box(x - 21, x + 21, 0, 12, a, m, '#4a1b40', 10, .2); W.solidBox(x - 21, x + 21, a, m + 1, 14); W.solidPost(x, m, 14.6, 14); b.cyl(x, 0, 13, m, 14, 14, '#6d2a5b', 10, 48, .4); b.cyl(x, 12.6, 14.2, m, 15, 15, '#d9a21f', 12, 48); b.cyl(x, 4.4, 5.1, m, 15.8, 15.8, '#d9a21f', 12, 48);
    for (let k = 0; k < 40; k++) { const q = (k / 39 - .5) * 3.3 + Math.PI / 2; for (const [R0, y] of [[15.9, 4.75], [15.1, 13.4]]) b.geo(new THREE.SphereGeometry(.17, 8, 6), W.M(x + Math.cos(q) * R0, y, m + Math.sin(q) * R0), '#ffc94d', S.blink, k * .13); } for (let k = 0; k < 11; k++) { const q = (k / 10 - .5) * 2.7 + Math.PI / 2; b.geo(new THREE.BoxGeometry(.28, 6.4, .12), W.M(x + Math.cos(q) * 14.1, 8.8, m + Math.sin(q) * 14.1, Math.PI / 2 - q), k % 2 ? '#ff4fa3' : '#ffb01f', S.neon); }
    b.box(x - 2.4, x + 2.4, 0, 3.8, m + 13.7, m + 14.15, '#ffcf7a', S.neon); b.cyl(x - 8, 0, 4.4, m + 13.6, .5, .5, '#d9a21f', 12, 14); b.cyl(x + 8, 0, 4.4, m + 13.6, .5, .5, '#d9a21f', 12, 14); b.beam([x - 4, 14, m], [x, 27, m], .7, '#d9a21f'); b.beam([x + 4, 14, m], [x, 27, m], .7, '#d9a21f');
    const wt = W.canvas(512, 512, c => { for (let k = 0; k < 24; k++) { c.fillStyle = k ? (k % 2 ? '#c62828' : '#121212') : '#1c9a50'; c.beginPath(); c.moveTo(256, 256); c.arc(256, 256, 250, k / 24 * 6.2832, (k + 1) / 24 * 6.2832); c.fill(); c.save(); c.translate(256, 256); c.rotate((k + .5) / 24 * 6.2832); c.fillStyle = '#fff'; c.font = '700 30px "Baloo 2",sans-serif'; c.fillText(k, 200, 10); c.restore(); } c.fillStyle = '#e0ac2f'; c.beginPath(); c.arc(256, 256, 150, 0, 7); c.fill(); c.fillStyle = '#6d2a5b'; c.beginPath(); c.arc(256, 256, 128, 0, 7); c.fill(); c.strokeStyle = '#e0ac2f'; c.lineWidth = 14; c.beginPath(); c.arc(256, 256, 246, 0, 7); c.stroke(); for (let k = 0; k < 4; k++) { c.beginPath(); c.moveTo(256, 256); c.lineTo(256 + 125 * Math.cos(k * 1.571), 256 + 125 * Math.sin(k * 1.571)); c.stroke(); } });
    const wh = new THREE.Mesh(new THREE.CylinderGeometry(7.4, 7.4, .8, 48), [new THREE.MeshBasicMaterial({ color: '#d9a21f' }), new THREE.MeshBasicMaterial({ map: wt }), new THREE.MeshBasicMaterial({ map: wt })]); wh.rotation.x = Math.PI / 2; wh.position.set(x, 27, m + .9); wh.userData.k = 1.5; W.glowSigns.push(wh); g.add(wh); W.movers.push(t => { wh.rotation.y = t * .35; wh.updateMatrix(); });
    g.add(W.sign('Probability Casino', 15, 2.2, x, 6.4, m + 16, 0, '#2c0d24', '#ff7cc0', { size: .62, k: 2.6, edge: 1 })); b.box(x - 7.6, x + 7.6, 5.1, 7.6, m + 14.5, m + 15.9, '#2c0d24');
  },
  kitchen(b, x, z0, z1, g) { /* two-storey restaurant with striped awning and tables outside */
    const a = z0 + 1, e = z1 - 8.5; b.box(x - 14, x + 14, 0, 4.2 + 2 * 3.9, a, e, '#d9693f', S.colonial, .72); W.solidBox(x - 14, x + 14, a, e, 12); b.box(x - 14.6, x + 14.6, 11.8, 12.5, a - .6, e + .6, '#fff1df');
    for (let k = 0; k < 14; k++) b.geo(new THREE.BoxGeometry(2, .08, 3.4), W.M(x - 13 + k * 2, 3.6, e + 1.5, 0, 1, .3), k % 2 ? '#fff6ea' : '#b8321f');
    for (let k = 0; k < 5; k++) { const p = x - 11 + k * 5.5, z = e + 5.4; b.cyl(p, .75, .8, z, .65, .65, '#f7efe2', 10, 18); b.cyl(p, .16, .75, z, .05, .05, '#26282a', 12, 8); b.cyl(p, .8, 2.6, z, .03, .03, '#e8dcc4', 12, 6); b.geo(new THREE.ConeGeometry(1.7, .65, 8), W.M(p, 2.75, z), k % 2 ? '#e9b13a' : '#b8321f'); for (const s of [-1, 1]) { b.box(p + s * 1 - .22, p + s * 1 + .22, .55, .6, z - .22, z + .22, '#6b3c1c'); b.box(p + s * 1.2 - .03, p + s * 1.2 + .03, .55, 1.1, z - .22, z + .22, '#6b3c1c'); b.box(p + s - .18, p + s + .18, .16, .55, z - .02, z + .02, '#26282a', 12); } W.solidPost(p, z, .7, 2); }
    for (let k = 0; k < 23; k++) b.geo(new THREE.SphereGeometry(.1, 7, 5), W.M(x - 14 + k * 1.27, 5.1 - Math.abs(Math.sin(k / 22 * Math.PI * 3)) * .55, e + 4.5), '#ffc061', S.neon); b.cyl(x - 14, 0, 5.2, e + 4.5, .06, .06, '#2a2a2a', 12, 6); b.cyl(x + 14, 0, 5.2, e + 4.5, .06, .06, '#2a2a2a', 12, 6); b.cyl(x + 9, 12.5, 16, a + 4, .7, .7, '#9aa3a5', 12, 14); (W.smoke = W.smoke || []).push([x + 9, 16, a + 4]);
    /* pot on the roof */
    b.cyl(x, 12.5, 15.8, e - 4, 3, 3.3, '#5c7479', 12, 28); b.geo(new THREE.TorusGeometry(3.35, .2, 8, 28), W.M(x, 15.8, e - 4, 0, 1, Math.PI / 2), '#b8c4c6', 12); b.cyl(x, 15.5, 15.75, e - 4, 3.2, 3.2, '#ff9b45', S.neon, 28);
    g.add(W.sign('Portfolio Kitchen', 14, 1.9, x, 5.9, e + .25, 0, '#fff1df', '#a32012', { size: .75, k: 1.4 }));
  },
  lab(b, x, z0, z1, g) { /* white lab, glass dome, giant flask */
    const a = z0 + 2, e = z1 - 8, H = 4.2 + 3 * 3.2; b.box(x - 19, x + 19, 0, H, a, e, '#cfe0ea', S.glass, .15); W.solidBox(x - 19, x + 19, a, e, H); for (let f = 0; f < 4; f++) b.box(x - 19.6, x + 19.6, 4 + f * 3.2, 4.5 + f * 3.2, a - .6, e + .6, '#f4f6f5'); b.box(x - 3, x + 3, 0, 4, e, e + .15, '#20303a', S.glass, .4);
    b.cyl(x - 12, H, H + 1.6, a + 8, 4.6, 4.6, '#f4f6f5', 10, 28); b.geo(new THREE.SphereGeometry(4.6, 28, 12, 0, 6.2832, 0, Math.PI / 2), W.M(x - 12, H + 1.6, a + 8), '#8fc3dd', 12); b.geo(new THREE.SphereGeometry(2.6, 24, 8, 0, 6.2832, 0, .95), W.M(x + 14, H + 3.4, a + 6, .6, 1, Math.PI + .8), '#eef1f0', 10); b.beam([x + 14, H, a + 6], [x + 14, H + 2.2, a + 6], .3, '#9aa3a5');
    const pts = [[0, 0], [3.4, 0], [3.6, .5], [3.2, 1.6], [1, 6], [1, 8.4], [1.35, 8.5], [1.35, 8.9], [.8, 8.9]].map(p => new THREE.Vector2(...p)); const fl = new THREE.Mesh(new THREE.LatheGeometry(pts, 36), W.mat.flask); fl.position.set(x, H + .3, e - 6); g.add(fl); const lq = new THREE.Mesh(new THREE.LatheGeometry([[0, .15], [3.2, .15], [3.35, .6], [3, 1.6], [2.2, 3.3], [0, 3.3]].map(p => new THREE.Vector2(...p)), 36), new THREE.MeshBasicMaterial({ color: '#ff5a34' })); lq.position.copy(fl.position); lq.userData.k = 1.3; W.glowSigns.push(lq); g.add(lq);
    const bub = [...Array(9)].map((_, k) => { const m = new THREE.Mesh(new THREE.SphereGeometry(.16 + k % 3 * .09, 10, 8), new THREE.MeshBasicMaterial({ color: '#ffd0a0' })); m.userData.k = 1.6; W.glowSigns.push(m); g.add(m); return m; }); W.movers.push(t => bub.forEach((m, k) => { const y = (t * .6 + k * .37) % 3; m.position.set(x + Math.sin(k * 2.4) * (1.6 - y * .4), H + .7 + y, e - 6 + Math.cos(k * 2.4) * (1.6 - y * .4)); m.updateMatrix(); }));
    g.add(W.sign('Options Lab', 11, 1.9, x, 6.4, e + .75, 0, '#f4f6f5', '#1f5f8b', { size: .78, k: 1.5 }));
  }
};
}
