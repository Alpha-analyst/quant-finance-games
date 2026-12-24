/* Show your working, cases 3 and 4. */
{ /* ================= CASE 3: mixing, correlation, the frontier ================= */
  const U = [4, 5, 6, 8, 12, 24, 28, 26, 20, 10, 5, 4], I = [14, 17, 21, 24, 22, 8, 4, 5, 7, 13, 16, 14], MON = 'JFMAMJJASOND';
  const mixed = w => U.map((u, i) => w / 100 * u + (1 - w / 100) * I[i]);
  const mix = {
    id: '3.1', title: 'Umbrellas and ice cream', word: 'Diversification', fee: 1300,
    plain: 'Put two things together that do badly at different times, and the bad months get covered. The return is an average of the two. The swing is less than the average of the two.',
    formula: 'return of a mix = average of the returns. Swing of a mix ≤ average of the swings', real: 'It is sometimes called the only free lunch in finance. Every pension fund is built on it.',
    py: 'umbrella = [4, 5, 6, 8, 12, 24, 28, 26, 20, 10, 5, 4]\nice = [14, 17, 21, 24, 22, 8, 4, 5, 7, 13, 16, 14]\nmix = [0.4 * u + 0.6 * i for u, i in zip(umbrella, ice)]\nprint("worst umbrella month", min(umbrella))\nprint("worst mixed month", min(mix))',
    init: () => ({ w: 100, me: 0, both: 1, num: 0 }),
    ctl: { w: { label: 'Loan money into umbrellas', min: 0, max: 100, step: 1, f: v => K.pc(v) } },
    read: s => s.num ? [['Average month', K.rs(K.mean(mixed(s.w)) * 1000)], ['Swing', K.rs(K.sd(mixed(s.w)) * 1000)], ['Worst month', K.rs(Math.min(...mixed(s.w)) * 1000)]] : [['Rest into ice cream', K.pc(100 - s.w)]],
    draw(s, g) {
      const F = P.frame(g, { x: [0, 11], y: [0, 30], xt: [...Array(12).keys()], xf: v => MON[v], yf: v => v ? v + 'k' : '0', yl: 'profit each month, ₹', yt: [0, 10, 20, 30] }), l = (a, k) => P.path(a.map((v, i) => [F.X(i), F.Y(v)]), k); let o = F.s;
      o += l(U, 'b' + (s.me ? ' thin' : '')) + l(I, 'r' + (s.me ? ' thin' : '')) + P.text(F.X(6), F.Y(28) - 8, 'umbrellas', 'hand bt') + P.text(F.X(3), F.Y(24) - 8, 'ice cream', 'hand rt');
      if (s.me) { const m = mixed(s.w); o += l(m, 'k wide'); m.forEach((v, i) => o += P.dot(F.X(i), F.Y(v), 4, 'fk')); }
      return o;
    },
    beats: [
      ['c', 'I am Ila Dutta. My sister sells ice cream and I sell umbrellas, in the same shop. Every year one of us is rich and the other is borrowing. Now we have a loan to share, and we are fighting over it.'],
      ['m', 'Twelve months of profit. Umbrellas do well in the monsoon. Ice cream does well in the heat. On average, both earn about the same.'],
      { ask: 'Split the loan money between the two sisters.', show: ['w'], btn: 'Run the year', on: { me: 1, num: 1 } },
      ['m', s => `The black line is the shop with your split. Average month ${K.rs(K.mean(mixed(s.w)) * 1000)}, swing ${K.rs(K.sd(mixed(s.w)) * 1000)}. Slide it and look for the calmest black line.`],
      { ask: 'Find the split that makes the black line calmest.', show: ['w'], btn: 'This is the calmest', free: 1 },
      ['m', s => `You stopped at ${s.w}%. The calmest point is near 40% umbrellas. Alone, umbrellas swing by about ₹8,800 and ice cream by ₹6,400. Mixed, only about ₹2,500.`, { w: 40 }],
      ['m', 'Think about what you did not lose. The average month hardly changed. It is still about ₹13,000. Return is shared out simply. Swing is not. It shrinks, because one sister’s bad month is the other’s good month.'],
      ['m', 'So nobody should ask which sister is better. The mix is better than both.'],
      { name: 1 },
      ['v', 'The bank listens to me, ladies. Put everything in ice cream. It has the higher average. Simple.', { w: 0 }],
      ['m', 'The bank manager told me her two rules. The worst month must be ₹9,500 or more, and the swing ₹2,600 or less.', { num: 0 }],
      { ask: 'Worst month ₹9,500 or more. Swing ₹2,600 or less.', show: ['w'], btn: 'Show your working', sol: { w: 40 },
        work: s => { const m = mixed(s.w), a = Math.min(...m) * 1000, b = K.sd(m) * 1000, i = m.indexOf(Math.min(...m)); return [[`Worst month, ${['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'][i]}: ${s.w}% × ${U[i]}k + ${100 - s.w}% × ${I[i]}k = ${K.rs(a)}`, a >= 9499.9], [`Swing of the mix: ${K.rs(b)}   (limit ₹2,600)`, b <= 2600]]; },
        no: s => s.w > 46 ? 'All those umbrellas, and then it is January. Who buys an umbrella in January?' : 'And when the monsoon comes, who buys ice cream? Your worst month fails the bank.',
        hints: ['Watch the lowest point of the black line. Lift it as high as it will go.', 'The calmest mix was a little less than half umbrellas.', 'I have set 40% umbrellas.'] },
      ['c', 'So we do not have to choose who wins. We just have to share.'],
    ]
  };

  /* pairs of monthly surprises with an exact correlation */
  const pairs = (() => { const r = K.rng(12), n = 60, z = () => { const a = Array.from({ length: n }, () => K.gauss(r)), m = K.mean(a), s = K.sd(a); return a.map(x => (x - m) / s); }; const a = z(); let b = z(); const c = K.corr(a, b); b = b.map((x, i) => (x - c * a[i]) / Math.sqrt(1 - c * c)); return p => a.map((x, i) => [x, p * x + Math.sqrt(1 - p * p) * b[i]]); })();
  const SHOP = { rain: ['Raincoats', 14, 20, .9], tea: ['Tea stall', 11, 12, 0], ice: ['Ice cream', 12, 20, -.8] };
  const both = s => { const [, r, d, p] = SHOP[s.pick], w = s.w / 100, v = (w * 20) ** 2 + ((1 - w) * d) ** 2 + 2 * w * (1 - w) * p * 20 * d; return { r: w * 14 + (1 - w) * r, sd: Math.sqrt(v), a: (w * 20) ** 2, b: ((1 - w) * d) ** 2, c: 2 * w * (1 - w) * p * 20 * d }; };
  const corr = {
    id: '3.2', title: 'Do they move together?', word: 'Correlation', fee: 1400,
    plain: 'Correlation is a number from −1 to +1. At +1 two things always move together. At 0 one tells you nothing about the other. At −1 they always move opposite ways.',
    formula: 'mix variance = (share₁ × swing₁)² + (share₂ × swing₂)² + 2 × share₁ × share₂ × correlation × swing₁ × swing₂', real: 'Quants keep a big table of correlations between everything they own. In a crash many of them jump towards +1, exactly when you need them low.',
    py: 'a, b = 20, 20\nfor corr in [0.9, 0, -0.8]:\n    v = (0.5*a)**2 + (0.5*b)**2 + 2*0.5*0.5*corr*a*b\n    print("correlation", corr, "swing", round(v ** 0.5, 1))'.replace('a, b = 20, 20', 'a = 20\nb = 20'),
    init: () => ({ pick: 'rain', w: 50, bar: 0 }),
    ctl: { pick: { label: 'Second shop', opts: ['rain', 'tea', 'ice'], f: k => SHOP[k][0] }, w: { label: 'Share in umbrellas', min: 0, max: 100, step: 5, f: v => K.pc(v) } },
    read: s => [['Correlation', K.num(SHOP[s.pick][3], 1)], ...(s.bar ? [['Return', K.pc(both(s).r, 1)]] : [])],
    draw(s, g) {
      const wide = g.w > 560, st = wide ? 58 : g.h < 330 ? 25 : 36, F = P.frame(g, { box: [0, 0, s.bar && wide ? g.w * .55 : g.w, s.bar && !wide ? g.h - st * 3 - 24 : g.h], x: [-3, 3], y: [-3, 3], xf: null, yf: null, xl: 'umbrella month: bad to good', bottom: 28, top: 30, left: 24 }); let o = F.s;
      o += P.line(F.X(0), F.T, F.X(0), F.M, 'rule') + P.line(F.L, F.Y(0), F.R, F.Y(0), 'rule') + P.text(F.L + 2, 18, `${SHOP[s.pick][0]}: bad to good, going up`, 'hand', 'start');
      for (const [a, b] of pairs(SHOP[s.pick][3])) o += P.dot(F.X(K.clamp(a, -3, 3)), F.Y(K.clamp(b, -3, 3)), 5, 'fb soft');
      if (s.bar) { const q = both(s), B = wide ? [g.w * .6, 46, g.w * .38, 0] : [8, g.h - st * 3 + 2, g.w - 16, 0], U = [['Umbrellas alone', 20, 'fb'], [`${SHOP[s.pick][0]} alone`, SHOP[s.pick][2], 'fb'], ['The mix', q.sd, 'fr']]; U.forEach(([n, v, k], i) => { const y = B[1] + i * st; o += wide ? P.text(B[0], y - 5, n, 'tick', 'start') + P.box(B[0], y, (B[2] - 44) * v / 20, 20, k) + P.text(B[0] + (B[2] - 44) * v / 20 + 6, y + 16, K.num(v, 1), 'hand', 'start') : P.text(B[0], y + 13, n, 'tick', 'start') + P.box(B[0] + 118, y, (B[2] - 160) * v / 20, 18, k) + P.text(B[0] + 124 + (B[2] - 160) * v / 20, y + 15, K.num(v, 1), 'hand', 'start'); }); o += P.text(B[0], B[1] - (wide ? 26 : 10), 'swing', 'hand', 'start'); }
      return o;
    },
    h: (s, w) => s.bar && w <= 560 ? 390 : 0,
    beats: [
      ['v', 'I like this mixing idea. Umbrellas average 14%. I will rent them the next shop too, and they can sell raincoats. Also 14%. Two shops, so half the risk. Diversified!'],
      ['m', 'Each dot is one month. Left to right is umbrellas. Bottom to top is the second shop. Look at the shape before you answer.'],
      { ask: 'Tap each second shop. Which one would protect the sisters best?', show: ['pick'], btn: 'Choose this shop' },
      ['m', s => ({ rain: 'Raincoats? Look again. The dots climb together. When umbrellas have a bad month, raincoats do too. That is the same bet twice.', tea: 'The tea stall is a round cloud. It goes its own way. That helps. But one shop does even better.', ice: 'Ice cream. The dots slope down: when umbrellas are weak, ice cream is strong. That is real protection.' })[s.pick]],
      ['m', 'Raincoats: the dots climb in a tight line. The number for this is +0.9. Put half in each, and the swing falls from 20 to only 19.5. Two shops, one bet.', { pick: 'rain', bar: 1, w: 50 }],
      ['m', 'Tea stall: a round cloud, correlation 0. Knowing one tells you nothing about the other. The luck partly cancels, and the mix swings 11.7.', { pick: 'tea' }],
      ['m', 'Ice cream: the dots slope down, −0.8. The mix swings only 6.3, though each shop alone swings 20. The names on the doors do not matter. How they move together does.', { pick: 'ice' }],
      { name: 1 },
      ['v', 'Then give me one plan the bank would like. It wants 12.5% return or more, and a swing of 8% or less. I say it cannot be done.', { pick: 'rain', w: 50, bar: 0 }],
      { ask: 'Return 12.5% or more. Swing 8% or less.', show: ['pick', 'w'], btn: 'Show your working', sol: { pick: 'ice', w: 50 },
        work: s => { const q = both(s), [n, r, d, p] = SHOP[s.pick], a = s.w, b = 100 - a; return [[`Return: ${a}% × 14 + ${b}% × ${r} = ${K.num(q.r, 1)}%   (needs 12.5)`, q.r >= 12.499], [`(${K.num(a * .2, 1)})² + (${K.num(b * d / 100, 1)})² ${q.c < 0 ? '−' : '+'} ${K.num(Math.abs(q.c))} = ${K.num(q.sd ** 2)}`, true], [`Swing: √${K.num(q.sd ** 2)} = ${K.num(q.sd, 1)}%   (limit 8)`, q.sd <= 8]]; },
        after: s => { s.bar = 1; }, fail: s => { s.bar = 1; },
        no: s => s.pick === 'rain' ? 'You like my raincoats! But the bank will not like that swing.' : s.pick === 'tea' ? 'Tea is calm and cheap. Too cheap. The return is not enough.' : 'Right shop, wrong split. Close, though.',
        hints: ['Which shop had dots sloping down?', 'Ice cream. Now keep the two shares near equal so they can cancel.', 'I have set ice cream, half and half.'] },
      ['m', 'Next time someone says “diversified”, do not count the names. Ask how they move together.'],
    ]
  };

  const MU = [14, 9, 7], SD = [20, 15, 5], R = [[1, -.1, .1], [-.1, 1, .1], [.1, .1, 1]];
  const port = (a, b) => { const w = [a / 100, b / 100, 1 - (a + b) / 100]; let v = 0; w.forEach((x, i) => w.forEach((y, j) => v += x * y * SD[i] * SD[j] * R[i][j])); return [K.sum(w.map((x, i) => x * MU[i])), Math.sqrt(v)]; };
  const cloud = K.lazy(() => { const r = K.rng(5); return Array.from({ length: 420 }, () => { const x = r() ** 1.4, y = r() ** 1.4, z = r() ** 1.4, t = x + y + z; return port(x / t * 100, y / t * 100); }); });
  const edge = K.lazy(() => { const o = []; for (let T = 7.6; T <= 14; T += .2) { let b = 99; for (let i = 0; i <= 50; i++) for (let j = 0; i + j <= 50; j++) { const p = port(i * 2, j * 2); if (p[0] >= T - .01 && p[1] < b) b = p[1]; } o.push([T, b]); } return o; });
  const front = {
    id: '3.3', title: 'The edge of the cloud', word: 'Efficient frontier', fee: 1500,
    plain: 'Out of every possible mix, a few give the least swing for their return. They form the left edge of the cloud. Any mix inside the cloud is wasting something.',
    formula: 'for each return, choose the shares with the smallest swing', real: 'Harry Markowitz published this in 1952 and later shared the economics Nobel for it. Robo-advisers still run a version of it today.',
    py: 'import random\nbest = 99\nfor i in range(3000):\n    a = random.random()\n    g = random.random() * (1 - a)\n    b = 1 - a - g\n    ret = 14*a + 9*g + 7*b\n    var = (20*a)**2 + (15*g)**2 + (5*b)**2 - 60*a*g + 20*a*b + 15*g*b\n    if ret >= 10 and var ** 0.5 < best:\n        best = var ** 0.5\n        print("shares", round(a*100), "gold", round(g*100), "swing", round(best, 2))',
    init: () => ({ a: 60, b: 20, cl: 0, ed: 0, vik: 0 }),
    ctl: { a: { label: 'Shares', min: 0, max: 100, step: 1, f: v => K.pc(v) }, b: { label: 'Gold', min: 0, max: 100, step: 1, f: v => K.pc(v) } },
    fix(s, k) { if (s.a + s.b > 100) { if (k === 'a') s.b = 100 - s.a; else s.a = 100 - s.b; } },
    read: s => { const p = port(s.a, s.b); return [['Bonds (the rest)', K.pc(100 - s.a - s.b)], ['Return', K.pc(p[0], 1)], ['Swing', K.pc(p[1], 1)]]; },
    draw(s, g) {
      const F = P.frame(g, { x: [0, 22], y: [6, 15], xl: 'swing (risk) %', yl: 'return a year %', yt: [6, 8, 10, 12, 14] }), X = F.X, Y = F.Y; let o = F.s;
      if (s.cl) o += P.dots(cloud().map(([r, d]) => [X(d), Y(r)]), 2.5, 'fb soft');
      if (s.ed) o += P.path(edge().map(([r, d]) => [X(d), Y(r)]), 'gn wide');
      [['shares', 14, 20], ['gold', 9, 15], ['bonds', 7, 5]].forEach(([n, r, d]) => o += P.dot(X(d), Y(r), 6, 'fk') + P.text(X(d) + (n === 'shares' ? -10 : 10), Y(r) + 5, n, 'hand', n === 'shares' ? 'end' : 'start'));
      if (s.vik) o += P.line(F.L, Y(10), F.R, Y(10), 'k dash') + P.dot(X(14), Y(10), 8, 'fr') + P.text(X(14) + 12, Y(10) - 8, 'Vikram’s plan', 'hand rt', 'start');
      const p = port(s.a, s.b); return o + P.dot(X(p[1]), Y(p[0]), 10, 'ring') + P.text(X(p[1]), Y(p[0]) - 15, 'you', 'hand');
    },
    beats: [
      ['c', 'The shop works now! We even have savings. The bank offers three things: shares, gold and bonds. How much of each?'],
      ['m', 'Shares earn 14% and swing 20. Gold earns 9% and swings 15. Bonds earn 7% and swing 5. The ring on the chart is your mix. Move it around.'],
      { ask: 'Aim for about 10% return. Get as far left as you can.', show: ['a', 'b'], btn: 'This is my best mix' },
      ['m', s => { const p = port(s.a, s.b); return `Return ${K.pc(p[0], 1)}, swing ${K.pc(p[1], 1)}. To know if that is good, we need to see every other mix. Here come 420 of them.`; }, { cl: 1 }],
      ['m', 'Each small dot is one way to split the money. Find any height on the chart, say 10%. Many mixes pay 10%. Some swing by 14 and some by 8. Same reward, very different nights.'],
      ['m', 'The green line is the left edge. These mixes have the least swing for their return. Nobody should accept a mix to the right of it, because the edge pays the same for less worry.', { ed: 1 }],
      ['m', 'The edge does not tell you where on it to stand. That depends on how much swing you can live with. Mathematics gives you the menu. You still have to order.'],
      { name: 1 },
      ['v', 'I built them a plan already. 10% return, 14% swing. Professionally selected. Here, the red dot.', { vik: 1, cl: 0, ed: 0, a: 60, b: 0 }],
      { ask: 'Match his 10% return with a swing of 9% or less.', show: ['a', 'b'], btn: 'Show your working', sol: { a: 36, b: 24 },
        work: s => { const p = port(s.a, s.b), c = 100 - s.a - s.b; return [[`Return: ${s.a}% × 14 + ${s.b}% × 9 + ${c}% × 7 = ${K.num(p[0], 1)}%   (needs 10)`, p[0] >= 9.995], [`Swing of the mix: ${K.num(p[1], 1)}%   (needs 9 or less)`, p[1] <= 9.0001]]; },
        after: s => { s.cl = 1; s.ed = 1; },
        no: s => port(s.a, s.b)[0] < 9.995 ? 'Calm, yes. But it pays less than mine. The bank likes money.' : 'So it also swings. We are the same, you and I.',
        hints: ['You need all three. Each one cancels some of the others’ luck.', 'About a third in shares gives most of the return. Then add gold until the swing stops falling.', 'I have set 36% shares, 24% gold and 40% bonds.'] },
      ['m', s => `The same return as yours, Vikram, with a swing of ${K.pc(port(s.a, s.b)[1], 1)} against your 14. Your plan was paying for risk and getting nothing back.`],
      ['v', 'Sisters. Always sharing.'],
    ]
  };
  CASES.push({ n: 3, title: 'Two sisters, one shop', week: 'Portfolio theory', who: 'ila', name: 'Ila', job: 'umbrella seller', blurb: 'One sister needs rain, the other needs sun, and there is one loan.', scenes: [mix, corr, front] });
}

{ /* ================= CASE 4: trend and season, memory, overfitting ================= */
  const r0 = K.rng(9), noise = (() => { const a = Array.from({ length: 48 }, () => K.gauss(r0)); const m = K.mean(a), s = K.sd(a); return a.map(x => (x - m) / s * 4); })();
  const wave = t => Math.cos((t - 11) / 12 * 2 * Math.PI), sales = noise.map((e, t) => 100 + 2 * t + 20 * wave(t) + e);
  const rest = s => sales.slice(0, 36).map((y, t) => y - 100 - s.tr * t - s.se * wave(t)), rms = a => Math.sqrt(K.mean(a.map(x => x * x)));
  const peel = {
    id: '4.1', title: 'Peel the cake', word: 'Trend, season and noise', fee: 1500,
    plain: 'Most numbers that arrive over time are three things stacked up: a slow trend, a season that repeats, and noise that nobody can explain. Peel off the first two, and look at what is left.',
    formula: 'sales = trend + season + noise', real: 'Shops, airlines and power companies forecast this way. When the leftover still has a pattern, you missed something. When it looks like dust, stop.',
    py: 'last_year = [101, 98, 97, 101, 104, 103, 112, 118, 126, 133, 140, 143]\nthis_year = [125, 121, 122, 124, 127, 129, 135, 143, 149, 158, 163, 168]\ngrowth = [b - a for a, b in zip(last_year, this_year)]\nper_month = sum(growth) / 12 / 12\nprint("growth a month:", round(per_month, 1), "cakes")',
    init: () => ({ tr: 0, se: 0, left: 0, fut: 0, sm: 1 }),
    ctl: { tr: { label: 'Growth each month', min: 0, max: 4, step: .1, f: v => K.num(v, 1) + ' cakes' }, se: { label: 'Height of the season', min: 0, max: 40, step: 1, f: v => K.num(v) + ' cakes' } },
    read: s => s.left ? [['Usual miss', K.num(rms(rest(s)), 1) + ' cakes']] : [],
    h: () => 340,
    draw(s, g) {
      const N = s.fut ? 48 : 36, H = s.left ? g.h * .66 : g.h, F = P.frame(g, { box: [0, 0, g.w, H], x: [0, N - 1], y: [60, 220], yl: 'cakes a day', xt: [...Array(N / 12).keys()].map(y => y * 12), xf: v => 'year ' + (v / 12 + 1), yt: [100, 150, 200] }); let o = F.s;
      if (s.fut) o += P.box(F.X(35), F.T, F.X(47) - F.X(35), F.M - F.T, 'wash');
      sales.slice(0, N).forEach((y, t) => o += P.dot(F.X(t), F.Y(y), 4, t > 35 ? 'fr' : 'fb')); o += P.path(sales.slice(0, 36).map((y, t) => [F.X(t), F.Y(y)]), 'b thin');
      if (s.sm) o += P.path(Array.from({ length: N }, (_, t) => [F.X(t), F.Y(100 + s.tr * t + s.se * wave(t))]), 'k wide');
      if (s.left) { const G = P.frame(g, { box: [0, H, g.w, g.h - H], x: [0, N - 1], y: [-60, 60], xf: null, yt: g.h < 260 ? [0] : [-50, 0, 50], yl: 'what is left over', bottom: 8 }); o += G.s + rest(s).map((e, t) => P.line(G.X(t), G.Y(0), G.X(t), G.Y(K.clamp(e, -60, 60)), 'r wide')).join(''); }
      return o;
    },
    beats: [
      ['c', 'I am Joseph. I have four bakeries. A company called Malhotra Labs wants five lakh for a machine that predicts my cake sales. It says my sales are too complicated for a human.'],
      ['m', 'Three years of sales, one dot a month. The black line is your forecast. It is flat now, which is a bad forecast. Two sliders only: how fast sales grow, and how tall the December season is.'],
      { ask: 'Shape the black line until it follows the dots.', show: ['tr', 'se'], btn: 'That fits' },
      ['m', s => `Now the bottom strip shows what your line missed each month. The usual miss is ${K.num(rms(rest(s)), 1)} cakes. ${rms(rest(s)) < 6 ? 'That is excellent work by eye.' : 'We can shrink that.'} Let me peel it in order.`, { left: 1 }],
      ['m', 'Start with nothing but a flat line. The leftover climbs over time. That is a trend we have not taken out.', { tr: 0, se: 0 }],
      ['m', 'Take out growth of 2 cakes a month. The leftover stops climbing. But now you see a wave that comes back every twelve months.', { tr: 2, se: 0 }],
      ['m', 'Take out a season 20 cakes tall, highest in December. What is left has no shape. It is dust: weather, a wedding, a broken oven. We call it noise.', { tr: 2, se: 20 }],
      ['m', 'That is when you stop. You cannot forecast dust. You can only say how big it is: about 4 cakes. An honest forecast is a number and a plus-or-minus.'],
      { name: 1 },
      ['v', 'My machine has a simple rule: next month will be like this month. Our engineers are very proud.', { tr: 0, se: 0, left: 0 }],
      ['c', 'I must order flour for all of next year. If the usual miss is more than 5 cakes a day, I throw away money.'],
      { ask: 'Get the usual miss down to 5 cakes or less.', show: ['tr', 'se'], btn: 'Show your working', sol: { tr: 2, se: 20 },
        work: s => { const m = rms(rest(s)); return [[`Forecast = 100 + ${K.num(s.tr, 1)} × months + season of ${s.se}`, true], [`Usual miss over 36 months: ${K.num(m, 1)} cakes   (limit 5)`, m <= 5], [`Next December: 100 + ${K.num(s.tr, 1)} × 47 + ${s.se} = ${K.num(100 + s.tr * 47 + s.se)} cakes a day`, true]]; },
        after: s => { s.left = 1; s.fut = 1; }, fail: s => { s.left = 1; },
        no: s => 'There is still a pattern in your leftovers. Even I can see it.',
        hints: ['Look only at the red strip. Does it climb? Then change the growth.', 'If the strip makes a wave each year, change the season. You had 2 and 20 before.', 'I have set growth 2 and season 20.'] },
      ['m', 'The red dots are the next twelve months, as they really happened. Your line knew about them a year early. It cost a pencil, not five lakh.'],
    ]
  };

  const ar = (seed, f) => { const r = K.rng(seed), e = [0]; for (let i = 0; i < 120; i++) e.push(f * e[i] + K.gauss(r)); return e.slice(1); }, SER = { a: ['Chart A', ar(5, 0)], b: ['Chart B', ar(11, 0)], c: ['Chart C', ar(8, .6)] };
  const mem = k => { const e = SER[k][1]; return K.corr(e.slice(0, -1), e.slice(1)); };
  const walk = {
    id: '4.2', title: 'The chart that means nothing', word: 'Random walk and autocorrelation', fee: 1600,
    plain: 'A chart can look full of patterns and still be pure chance. The test is simple. Does today’s change tell you anything about tomorrow’s change? That number is the autocorrelation.',
    formula: 'autocorrelation = correlation of today’s change with tomorrow’s change', real: 'Daily share price changes are very close to zero on this test. That is why simple “the line is going up” rules rarely make money.',
    py: 'import random\nprice = 100\nchart = []\nfor day in range(20):\n    price = price + random.choice([-1, 1])\n    chart.append(price)\nprint(chart)\nprint("Only coin tosses.")',
    init: () => ({ pick: 'a', rep: 50, pt: 0, ln: 0 }),
    ctl: { rep: { label: 'How much repeats tomorrow', min: -50, max: 100, step: 5, f: v => K.pc(v) }, pick: { label: 'Chart', opts: ['a', 'b', 'c'], f: k => SER[k][0] } },
    h: (s, w) => s.pt && w <= 560 ? 420 : 0,
    draw(s, g) {
      const wide = g.w > 560, e = SER[s.pick][1]; let q = 0; const p = e.map(x => q += x), lo = Math.min(...p, 0) - 1, hi = Math.max(...p, 0) + 1;
      const F = P.frame(g, { box: s.pt ? (wide ? [0, 0, g.w * .52, g.h] : [0, 0, g.w, g.h * (g.h < 300 ? .4 : .44)]) : [0, 0, g.w, g.h], x: [0, 119], y: [lo, hi], xf: null, yf: null, bottom: g.h < 300 ? 8 : 28, xl: g.h < 300 ? '' : '120 days', yl: `${SER[s.pick][0]}: price` }); let o = F.s + P.path(p.map((v, i) => [F.X(i), F.Y(v)]), 'b');
      if (s.pt) { const G = P.frame(g, { box: wide ? [g.w * .54, 0, g.w * .46, g.h] : [0, g.h * (g.h < 300 ? .42 : .46), g.w, g.h * (g.h < 300 ? .58 : .54)], x: [-3.2, 3.2], y: [-3.2, 3.2], xf: null, yf: null, bottom: 28, xl: 'change today', yl: 'change tomorrow' }); o += G.s + P.line(G.X(0), G.T, G.X(0), G.M, 'rule') + P.line(G.L, G.Y(0), G.R, G.Y(0), 'rule'); for (let i = 0; i < 119; i++) o += P.dot(G.X(K.clamp(e[i], -3.2, 3.2)), G.Y(K.clamp(e[i + 1], -3.2, 3.2)), 3.5, 'fb soft'); if (s.ln) o += P.line(G.X(-3), G.Y(-3 * s.rep / 100), G.X(3), G.Y(3 * s.rep / 100), 'r wide'); }
      return o;
    },
    beats: [
      ['v', 'Cakes are for children. My machine also reads the price of wheat. Look at this chart: it falls, it climbs, it rests, it climbs. It is speaking to us.'],
      ['m', 'If the chart is speaking, then today’s move should tell us something about tomorrow’s. How strong is the message?'],
      { ask: 'If the price rises ₹10 today, how much of that rise repeats tomorrow?', show: ['rep'], btn: 'Test it', on: { pt: 1, ln: 1 } },
      ['m', s => `You bet ${K.pc(s.rep)}. That is your red line. Each dot is one pair of days. If you were right, the dots would hug the line. They do not hug anything.`],
      ['m', 'Let me confess. I made this chart with a coin and a pencil. Up on heads, down on tails, a bit more or less each time. There is no message. Our eyes invent one, because eyes love patterns.', { ln: 0 }],
      ['m', 'So never judge the line itself. Look at the changes. Plot today’s change against tomorrow’s. A round cloud means no memory: yesterday is no help at all.'],
      ['m', 'You already know the number for a cloud like this. It is correlation. Here we use it between a thing and its own next day, so it gets a longer name, autocorrelation. For Chart A it is about −0.1. Nothing.'],
      ['m', 'Real shares behave almost like this. It is called a random walk: each step forgets the one before.'],
      { name: 1 },
      ['v', 'Three charts, then. One of them is really predictable, and my machine knows which. Do you?', { pick: 'a', pt: 1, ln: 1, rep: 0 }],
      { ask: 'Find the chart with memory. Then match the red line to its cloud.', show: ['pick', 'rep'], btn: 'Show your working', sol: { pick: 'c', rep: 50 },
        work: s => { const m = mem(s.pick) * 100; return [[`${SER[s.pick][0]}: autocorrelation ${K.num(m / 100, 2)}   (needs to be clearly away from 0)`, m > 30], [`Your line says ${K.num(s.rep / 100, 2)}, the cloud says ${K.num(m / 100, 2)}`, Math.abs(m - s.rep) <= 12]]; },
        no: s => s.pick !== 'c' ? `${SER[s.pick][0]}? You are seeing faces in clouds. My favourite kind of customer.` : 'The right chart. But your line does not follow its cloud.',
        hints: ['Ignore the price charts. They are there to tempt you. Compare the three clouds.', 'One cloud leans to the right, like a rising oval. Tilt the red line until it runs through the middle of it.', 'Chart C, at about 50%. I have set it.'] },
      ['c', 'Chart C is my own dough price! The mill changes it slowly, a bit each day.'],
      ['m', 'Yes. That one has memory, and you can use it. The other two are coins. Your machine was selling Joseph coin tosses, Vikram.'],
    ]
  };

  const mk = (seed, fn, n, m, sg) => { const r = K.rng(seed), x = Array.from({ length: n + m }, (_, i) => -1 + 2 * i / (n - 1)); return { n, x, y: x.map(v => fn(v) + sg * K.gauss(r)) }; };
  const SET = { one: mk(3, x => 60 + 9 * x, 16, 5, 5), two: mk(14, x => 52 + 6 * x + 16 * x * x, 16, 4, 3.5) };
  const errs = s => { const D = SET[s.set], f = K.fit(D.x.slice(0, D.n), D.y.slice(0, D.n), s.deg), e = D.x.map((x, i) => D.y[i] - f(x)); return { f, D, past: rms(e.slice(0, D.n)), fut: rms(e.slice(D.n)) }; };
  const over = {
    id: '4.3', title: '95% accurate on the past', word: 'Overfitting and backtests', fee: 1700,
    plain: 'A bendy enough rule can fit any past perfectly, including the noise. It learns the dust and fails on new days. So hide some data, and judge the rule only on what it never saw.',
    formula: 'trust the miss on hidden data, not the miss on the data it studied', real: 'This kills more trading ideas than anything else. A serious backtest keeps data locked away and looks at it once.',
    py: 'import random\nbest = 0\nfor rule in range(500):\n    right = len([d for d in range(20) if random.random() < 0.5])\n    if right > best:\n        best = right\nprint("Best of 500 random rules:", best, "of 20 days right")\nprint("It knows nothing. It was just the luckiest.")',
    init: () => ({ set: 'one', deg: 1, fut: 0, me: 1 }),
    ctl: { deg: { label: 'Bends allowed', min: 1, max: 12, step: 1, f: v => v === 1 ? 'none, straight' : String(v - 1) } },
    read: s => { const e = errs(s); return [['Miss on the past', K.num(e.past, 1)], ...(s.fut ? [['Miss on the new months', e.fut > 999 ? 'over 999' : K.num(e.fut, 1)]] : [])]; },
    draw(s, g) {
      const { f, D } = errs(s), N = D.x.length, hi = D.x[N - 1], F = P.frame(g, { x: [-1.05, hi + .05], y: [20, 110], xf: null, bottom: 28, xl: 'months', yl: 'price of wheat', yt: [25, 50, 75, 100] }); let o = F.s;
      o += P.box(F.X(1.06), F.T, F.R - F.X(1.06), F.M - F.T, 'wash') + P.text((F.X(1.06) + F.R) / 2, F.T + 16, s.set === 'two' ? 'hidden' : 'new months', 'hand');
      const cv = []; for (let i = 0; i <= 160; i++) { const x = -1 + (hi + 1) * i / 160, y = f(x); cv.push([F.X(x), F.Y(K.clamp(y, 14, 118))]); if (x > 1 && (y < 14 || y > 118)) break; }
      o += P.path(cv, 'k wide'); D.x.forEach((x, i) => { if (i < D.n || s.fut) o += P.dot(F.X(x), F.Y(D.y[i]), 6, i < D.n ? 'fb' : 'fr'); }); return o;
    },
    beats: [
      ['v', 'Enough philosophy. My machine learned the wheat price of the last 16 months and it is 95% accurate. Show me a pencil that can do that.'],
      ['m', 'Here are his 16 months. The slider sets how many bends your line may have. More bends get closer to the dots.'],
      { ask: 'Choose the line you would trust to predict the next months.', show: ['deg'], btn: 'Let the new months arrive', on: { fut: 1 } },
      ['m', s => { const e = errs(s); return s.deg <= 2 ? `The new months are the red dots. Your miss on the past was ${K.num(e.past, 1)} and on the new months ${K.num(e.fut, 1)}. Close to each other. A line you can trust.` : `On the past you missed by ${K.num(e.past, 1)}. On the new months, by ${e.fut > 999 ? 'more than 999' : K.num(e.fut)}. The line ran off the page.`; }],
      { ask: 'Slide the bends up slowly. Watch both misses.', show: ['deg'], btn: 'I see it', free: 1 },
      ['m', 'With 11 bends the line chases every dot, so its miss on the past is the smallest. It looks like genius. But it did not learn wheat. It learned the dust: each little accident that will never happen again.', { deg: 12 }],
      ['m', 'A straight line misses more on the past, and much less on the future. The simple rule kept what repeats and ignored what does not.', { deg: 1 }],
      ['m', 'So how do you know before the future comes? You hide some of the past. Build the rule on one part, then test it once on the part it never saw. That test is called a backtest, done properly.'],
      { name: 1 },
      ['v', 'New data, then. And I will not make it a straight line for you.', { set: 'two', deg: 12, fut: 0 }],
      ['m', 'We have locked away the last four months. You see only the blue dots. Choose the simplest line that catches the real shape.'],
      { ask: 'Your line must miss the hidden months by 6 or less.', show: ['deg'], btn: 'Show your working', sol: { deg: 2 },
        work: s => { const e = errs(s); return [[`Miss on the months it studied: ${K.num(e.past, 1)}`, true], [`Miss on the hidden months: ${e.fut > 999 ? 'over 999' : K.num(e.fut, 1)}   (limit 6)`, e.fut <= 6]]; },
        after: s => { s.fut = 1; },
        no: s => s.deg > 2 ? 'Beautiful on the past! Just like mine. Shall we both pretend not to see the hidden months?' : 'A straight line through a curve. Even my machine is not that simple.',
        hints: ['Look at the blue dots. What is the simplest shape you would draw with your finger?', 'It dips and rises once. How many bends is that?', 'One bend. I have set it.'] },
      ['c', 'So I keep my five lakh.'],
      ['m', 'Buy a new oven, Joseph. That will predict better cakes.'],
    ]
  };
  CASES.push({ n: 4, title: 'The prediction machine', week: 'Time series', who: 'joseph', name: 'Joseph', job: 'baker', blurb: 'Five lakh for a machine that is 95% accurate about yesterday.', scenes: [peel, walk, over] });
}
