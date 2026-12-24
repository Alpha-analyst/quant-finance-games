/* Show your working, part 1: maths, random numbers and the chart pen.
   Every number the story uses is worked out here, never typed in by hand. */
const K = {
  rng(seed) { let a = seed >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; },
  gauss(r) { return Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r()); },
  sum: a => a.reduce((x, y) => x + y, 0),
  mean: a => K.sum(a) / a.length,
  sd(a) { const m = K.mean(a); return Math.sqrt(K.mean(a.map(x => (x - m) ** 2))); },
  median(a) { const b = [...a].sort((x, y) => x - y), n = b.length; return n % 2 ? b[(n - 1) / 2] : (b[n / 2 - 1] + b[n / 2]) / 2; },
  corr(a, b) { const p = K.mean(a), q = K.mean(b); return K.mean(a.map((x, i) => (x - p) * (b[i] - q))) / K.sd(a) / K.sd(b); },
  cdf(x) { const t = 1 / (1 + .2316419 * Math.abs(x)), d = .3989422804 * Math.exp(-x * x / 2), p = d * t * (.31938153 + t * (-.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429)))); return x > 0 ? 1 - p : p; },
  inv(p) { let a = -8, b = 8; for (let i = 0; i < 60; i++) { const m = (a + b) / 2; K.cdf(m) < p ? a = m : b = m; } return (a + b) / 2; },
  /* price of the right to buy (call) or sell (put), with no interest */
  option(kind, S, X, v, T) { if (v * T <= 0) return Math.max(0, kind === 'call' ? S - X : X - S); const q = v * Math.sqrt(T), a = Math.log(S / X) / q + q / 2, b = a - q; return kind === 'call' ? S * K.cdf(a) - X * K.cdf(b) : X * K.cdf(-b) - S * K.cdf(-a); },
  /* the same price from a tree of n up-or-down steps */
  tree(S, X, v, T, n) { const u = Math.exp(v * Math.sqrt(T / n)), d = 1 / u, p = (1 - d) / (u - d); let a = Array.from({ length: n + 1 }, (_, i) => Math.max(0, S * u ** i * d ** (n - i) - X)); for (let k = n; k > 0; k--) a = Array.from({ length: k }, (_, i) => p * a[i + 1] + (1 - p) * a[i]); return a[0]; },
  /* least-squares curve of a given bendiness; x should sit in -1..1 over the fitted part */
  fit(xs, ys, deg) {
    const T = x => { const a = [1, x]; for (let i = 2; i <= deg; i++) a.push(2 * x * a[i - 1] - a[i - 2]); return a.slice(0, deg + 1); };
    const R = xs.map(T), n = deg + 1, A = Array.from({ length: n }, (_, i) => Array.from({ length: n + 1 }, (_, j) => K.sum(R.map((r, k) => r[i] * (j < n ? r[j] : ys[k])))));
    for (let i = 0; i < n; i++) { let p = i; for (let k = i + 1; k < n; k++) if (Math.abs(A[k][i]) > Math.abs(A[p][i])) p = k; [A[i], A[p]] = [A[p], A[i]]; for (let k = 0; k < n; k++) if (k !== i) { const f = A[k][i] / A[i][i]; for (let j = i; j <= n; j++) A[k][j] -= f * A[i][j]; } }
    const c = A.map((r, i) => r[n] / r[i]); return x => K.sum(T(x).map((t, i) => t * c[i]));
  },
  /* work something out the first time it is needed, and keep it */
  lazy: f => { let v; const g = () => v ??= f(); K.later.push(g); return g; }, later: [],
  clamp: (x, a, b) => Math.max(a, Math.min(b, x)),
  num: (x, d = 0) => (Math.abs(x) < .5 * 10 ** -d ? 0 : x).toLocaleString('en-IN', { minimumFractionDigits: d, maximumFractionDigits: d }).replace('-', '−'),
  rs: (x, d = 0) => (x < -.5 * 10 ** -d ? '−' : '') + '₹' + K.num(Math.abs(x), d),
  pc: (x, d = 0) => K.num(x, d) + '%'
};

/* ---------- the pen: small helpers that return SVG text ---------- */
const P = {
  line: (a, b, c, d, k = 'k') => `<line x1="${a.toFixed(1)}" y1="${b.toFixed(1)}" x2="${c.toFixed(1)}" y2="${d.toFixed(1)}" class="${k}"/>`,
  dot: (x, y, r = 6, k = 'fb') => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}" class="${k}"/>`,
  box: (x, y, w, h, k = 'fb', r = 0) => `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${Math.max(0, w).toFixed(1)}" height="${Math.max(0, h).toFixed(1)}" rx="${r}" class="${k}"/>`,
  text: (x, y, t, k = 'hand', a = 'middle') => `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="${a}" class="${k}">${t}</text>`,
  d: pts => pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(''),
  path: (pts, k = 'b') => `<path d="${P.d(pts)}" class="${k}"/>`,
  /* many lines or many dots as one shape: far less work for a phone */
  paths: (all, k = 'b') => all.length ? `<path d="${all.map(P.d).join('')}" class="${k}"/>` : '',
  dots: (pts, r, k = 'fb') => pts.length ? `<path d="${pts.map(p => `M${p[0].toFixed(1)} ${p[1].toFixed(1)}h.01`).join('')}" stroke-width="${r * 2}" class="spots ${k}"/>` : '',
  ticks(a, b, n) { const raw = (b - a) / n, m = 10 ** Math.floor(Math.log10(raw)), s = [1, 2, 2.5, 5, 10].find(q => q * m >= raw * .999) * m, o = []; for (let v = Math.ceil(a / s - 1e-9) * s; v <= b + s * 1e-6; v += s) o.push(Math.abs(v) < s * 1e-6 ? 0 : v); return o; },
  /* ruled chart area. o: x,y ranges; xl,yl titles; xf,yf tick text; box to use only part of the page */
  frame(g, o) {
    const B = o.box || [0, 0, g.w, g.h], small = g.w < 480, L = B[0] + (o.left ?? (o.yf === null ? 14 : small ? 46 : 58)), R = B[0] + B[2] - (o.right ?? 14), T = B[1] + (o.top ?? (o.yl ? 26 : 12)), M = B[1] + B[3] - (o.bottom ?? (o.xl ? 44 : 26));
    const X = v => L + (v - o.x[0]) / (o.x[1] - o.x[0]) * (R - L), Y = v => M - (v - o.y[0]) / (o.y[1] - o.y[0]) * (M - T);
    let s = '';
    if (o.yf !== null) for (const v of o.yt || P.ticks(o.y[0], o.y[1], 4)) s += P.line(L, Y(v), R, Y(v), 'rule') + P.text(L - 7, Y(v) + 5, (o.yf || K.num)(v), 'tick', 'end');
    if (o.xf !== null) for (const v of o.xt || P.ticks(o.x[0], o.x[1], small ? 4 : 6)) { const t = String((o.xf || K.num)(v)), half = t.length * 3.6, x = X(v), a = x + half > g.w - 2 ? 'end' : x - half < 2 ? 'start' : 'middle'; s += P.text(a === 'end' ? g.w - 3 : a === 'start' ? 3 : x, M + 18, t, 'tick', a); }
    s += P.line(L, M, R, M, 'base');
    if (o.xl) s += P.text((L + R) / 2, M + (o.xf === null ? 20 : 38), o.xl, 'tick');
    if (o.yl) s += P.text(B[0] + 4, B[1] + 15, o.yl, 'tick', 'start');
    if (!o.box || o.main) g.ix = px => K.clamp(o.x[0] + (px - L) / (R - L) * (o.x[1] - o.x[0]), o.x[0], o.x[1]);
    return { X, Y, L, R, T, M, s };
  }
};
if (typeof module !== 'undefined') module.exports = { K, P };
