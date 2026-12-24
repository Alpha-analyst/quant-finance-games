/* Show your working, cases 5 and 6. */
{ /* ================= CASE 5: random walks, drift against wobble, Monte Carlo ================= */
  const W = (() => { const r = K.rng(6); return Array.from({ length: 100 }, () => { let x = 0; return Array.from({ length: 225 }, () => x += r() < .5 ? 1 : -1); }); })();
  const inside = (T, k) => W.filter(w => Math.abs(w[T - 1]) <= k).length;
  const cache = {};
  const step = {
    id: '5.1', title: 'How far does luck walk?', word: 'Random walk and the √time rule', fee: 1800,
    plain: 'Add up many random steps and you drift away from the start, but slowly. Four times the days gives only twice the distance. The width grows with the square root of time.',
    formula: 'usual distance = size of one step × √number of steps', real: 'Banks use this every evening. They take one day of risk and multiply by √10 to get ten days of risk.',
    py: 'import random\nfor days in [25, 100, 400]:\n    total = 0\n    for walker in range(300):\n        place = 0\n        for d in range(days):\n            place = place + random.choice([-1, 1])\n        total = total + place ** 2\n    print(days, "days, usual distance", round((total / 300) ** 0.5, 1))',
    init: () => ({ T: 100, fence: 50, go: 0, t: 1, cur: 0 }),
    ctl: { fence: { label: 'Fence, either side of zero', min: 2, max: 100, step: 1, f: v => '± ' + K.rs(v * 1000) } },
    read: s => s.go ? [['Inside the fence', `${inside(s.T, s.fence)} of 100`]] : [],
    draw(s, g) {
      const M = s.T > 100 ? 60 : 50, top = Math.max(M, 50), F = P.frame(g, { x: [0, s.T], y: [-top, top], xl: 'days', yt: [-50, -25, 0, 25, 50], yf: v => v ? v + 'k' : '0' }); let o = F.s;
      if (s.go) { const n = Math.max(2, Math.floor(s.T * s.t)), key = [s.T, n, g.w, g.h].join(); if (cache.key !== key) { cache.key = key; cache.s = W.map(w => P.path([[F.X(0), F.Y(0)], ...w.slice(0, n).filter((_, i) => !(i % 2) || i === n - 1).map((v, i, a) => [F.X(i === a.length - 1 ? n : i * 2 + 1), F.Y(v)])], 'b hair')).join(''); } o += cache.s; if (s.t >= 1) for (const out of [0, 1]) o += P.dots(W.map(w => w[s.T - 1]).filter(v => Math.abs(v) > s.fence == out).map(v => [F.R, F.Y(K.clamp(v, -top, top))]), 3, out ? 'fr' : 'fb'); }
      if (s.cur) { const c = k => [...Array(41).keys()].map(i => [F.X(s.T * i / 40), F.Y(k * Math.sqrt(s.T * i / 40))]); o += P.path(c(2), 'gn wide') + P.path(c(-2), 'gn wide'); }
      const f = Math.min(s.fence, top); return o + P.line(F.L, F.Y(f), F.R, F.Y(f), 'r dash') + P.line(F.L, F.Y(-f), F.R, F.Y(-f), 'r dash') + P.text(F.L + 6, Math.max(26, F.Y(f) + 16), 'fence', 'hand rt', 'start');
    },
    beats: [
      ['c', 'I am Imran. I build boats. Every day some money comes in and some goes out. On a good day I am up ₹1,000, on a bad day down ₹1,000. It is like a coin. I want to know how far from today I could be in 100 days.'],
      ['m', 'Most people say a hundred bad days could mean ₹1,00,000 down. Possible, but let us see what really happens to a hundred boat builders.'],
      { ask: 'Set a fence that keeps about 95 of 100 builders inside after 100 days.', show: ['fence'], btn: 'Run 100 days', ms: 2200, on: { go: 1 } },
      ['m', s => { const n = inside(100, s.fence); return s.fence > 28 ? `All ${n} stayed inside, and most of your fence is empty. Luck does not walk that far. Good days and bad days keep cancelling.` : n >= 90 ? `${n} inside. That is a very good fence. Most people build it far too wide.` : `Only ${n} stayed inside. A little too tight, but you understood that luck does not walk far.`; }],
      ['m', 'After 100 days the usual distance is 10 steps, not 100. Ten is the square root of 100. That is the whole rule.', { fence: 10 }],
      ['m', 'About 7 out of 10 builders are within one usual distance. About 95 out of 100 are within two. So the honest fence is ± 2 × 10 = 20 steps, or ₹20,000.', { fence: 20 }],
      ['m', 'The green curve is that fence for every day. It opens fast at first, then slower and slower. After 25 days it is at 10. After 100 days it is at 20. Four times as long, only twice as wide.', { cur: 1 }],
      { name: 1 },
      ['v', 'The government pays boat builders in 225 days, not 100. My bank will assume the danger grows with the days. So your ₹20,000 becomes ₹45,000, and I charge for that.', { T: 225, go: 0, cur: 0, fence: 45 }],
      { ask: 'Set the correct 95-in-100 fence for 225 days.', show: ['fence'], btn: 'Show your working', sol: { fence: 30 }, ms: 1600,
        work: s => [['√225 = 15 steps', true], [`Two usual distances: 2 × 15 = 30. Your fence: ${s.fence}`, Math.abs(s.fence - 30) <= 2], [`Inside your fence: ${inside(225, s.fence)} of 100`, true]],
        after: s => { s.go = 1; }, fail: s => { s.go = 1; },
        no: s => s.fence > 32 ? 'Yes, nice and wide. The wider you make it, the more I charge.' : 'Too narrow. Several of your builders are drowning outside it.',
        hints: ['Do not multiply by the days. Multiply by the root of the days.', '15 × 15 = 225. And the fence is two usual distances.', '2 × 15 = 30. I have set ₹30,000.'] },
      ['m', 'Thirty thousand, not forty-five. He was charging you for danger that does not exist.'],
    ]
  };

  const drift = {
    id: '5.2', title: 'The pull and the wobble', word: 'Drift and volatility', fee: 1900,
    plain: 'Every price has a slow pull (drift) and a daily wobble (volatility). The pull grows with time. The wobble grows only with √time. So wobble rules the short run, and pull rules the long run.',
    formula: 'after t days: pull = drift × t,  wobble = swing × √t', real: 'This pair is the engine inside most models of share prices. It is written dS = μS dt + σS dW, which says the same thing: a pull plus a wobble.',
    py: 'pull = 0.05\nwobble = 1.0\nfor days in [1, 25, 100, 400, 1600]:\n    print(days, "days: pull", pull * days, "wobble", wobble * days ** 0.5)',
    init: () => ({ mu: -2, sig: 10, day: 1, max: 120, stock: 0, hid: 0 }),
    ctl: { day: { label: 'Day', min: 1, max: 120, step: 1, f: v => 'day ' + K.num(v) } }, drag: 'day',
    read: s => s.hid ? [] : [['Pull', (s.stock ? K.pc(s.mu * s.day, 1) : K.rs(s.mu * s.day * 1000))], ['Wobble', '± ' + (s.stock ? K.pc(s.sig * Math.sqrt(s.day), 1) : K.rs(s.sig * Math.sqrt(s.day) * 1000))]],
    draw(s, g) {
      const m = s.max, e = Math.abs(s.mu * m) + s.sig * Math.sqrt(m), lo = s.mu < 0 ? -e : -s.sig * Math.sqrt(m) * .7, hi = s.mu < 0 ? s.sig * Math.sqrt(m) * .5 : e, F = P.frame(g, { x: [0, m], y: [lo, hi], xl: 'days from now', yf: v => v ? (s.stock ? K.num(v) + '%' : K.num(v) + 'k') : '0' }), pt = q => [...Array(61).keys()].map(i => { const t = m * i / 60; return [F.X(t), F.Y(K.clamp(s.mu * t + q * s.sig * Math.sqrt(t), lo, hi))]; });
      const a = pt(1), b = pt(-1), X = F.X(s.day), c = F.Y(s.mu * s.day), w = s.sig * Math.sqrt(s.day); let o = `<path d="${[...a, ...b.reverse()].map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('')}Z" class="wash"/>` + F.s + P.path(pt(0), 'k wide') + P.line(F.L, F.Y(0), F.R, F.Y(0), 'k dash');
      const l = X > g.w * .6, A = l ? 'end' : 'start', d = l ? -10 : 10;
      o += P.line(X, F.Y(K.clamp(s.mu * s.day + w, lo, hi)), X, F.Y(K.clamp(s.mu * s.day - w, lo, hi)), 'b wide') + P.line(X + 3, F.Y(0), X + 3, c, 'r wide') + P.dot(X, c, 7, 'fr');
      return o + P.text(X + d, F.T + 16, `day ${s.day}`, 'hand', A) + (s.hid ? '' : P.text(X + d, F.T + 36, w > Math.abs(s.mu * s.day) * 1.02 ? 'wobble is bigger' : w < Math.abs(s.mu * s.day) * .98 ? 'pull is bigger' : 'exactly equal', 'hand ' + (w > Math.abs(s.mu * s.day) ? 'bt' : 'rt'), A));
    },
    beats: [
      ['c', 'There is one more thing. My days are not a fair coin. Wages are due every week, so on average I lose ₹2,000 a day. But each day swings by about ₹10,000 up or down.'],
      ['m', 'So two forces push on your cash. A slow pull downwards, and a wild daily wobble. The red bar is the pull. The blue bar is the wobble.'],
      { ask: 'Slide through the days. On which day does the pull catch up with the wobble?', show: ['day'], btn: 'It is this day' },
      ['m', s => Math.abs(s.day - 25) <= 2 ? `Day ${s.day}. Exactly. On day 25 both are ₹50,000. Before that, luck is in charge. After that, the pull is.` : `You chose day ${s.day}. They meet on day 25, when both are ₹50,000. Before that, luck is in charge. After that, the pull is.`],
      ['m', 'On day 1 the pull is ₹2,000 and the wobble ₹10,000. Look at one day of Imran’s cash and you see only noise. You could not even tell whether he is losing money.', { day: 1 }],
      ['m', 'On day 100 the pull is 2,000 × 100 = ₹2,00,000. The wobble is 10,000 × √100 = ₹1,00,000. Now the direction is obvious.', { day: 100 }],
      ['m', 'The pull is multiplied by the days, and the wobble by the root of the days. That is why nobody can tell you about tomorrow, but we can say something about next year.'],
      { name: 1 },
      ['v', 'My new share went up four days in a row. Four! The trend is clear. Imran, put your cash there while you wait.', { mu: .05, sig: 1, max: 900, stock: 1, day: 4, hid: 1 }],
      ['m', 'A normal share: the pull is 0.05% a day, and the wobble 1% a day. How many days do we need to watch before the pull is as big as the wobble?'],
      { ask: 'Find the first day when the pull matches the wobble.', show: ['day'], set: { day: { min: 1, max: 900, step: 1 } }, btn: 'Show your working', sol: { day: 400 },
        work: s => { const a = .05 * s.day, b = Math.sqrt(s.day); return [[`Pull: 0.05 × ${s.day} = ${K.num(a, 1)}%`, true], [`Wobble: 1 × √${s.day} = ${K.num(b, 1)}%`, true], ['Pull has caught up, and only just', a >= b * .985 && s.day <= 450]]; },
        after: s => { s.hid = 0; },
        no: s => s.day < 390 ? `Day ${s.day}? By your own numbers that is still mostly luck. So is mine, but do not tell him.` : 'Much too late. It caught up long before that.',
        hints: ['Set them equal: 0.05 × days = √days.', 'Divide both sides by √days. Then 0.05 × √days = 1, so √days = 20.', '20 × 20 = 400 days. I have set it.'] },
      ['m', 'Four hundred trading days, more than a year and a half. And he offers you four. Four days of a share price is a rumour, not a trend.'],
      ['c', 'I will keep my cash in the boat.'],
    ]
  };

  const lows = K.lazy(() => { const r = K.rng(2); return Array.from({ length: 1000 }, () => { let x = 0, m = 0; const p = [0]; for (let d = 0; d < 60; d++) { x += -1 + 6 * K.gauss(r); m = Math.min(m, x); p.push(x); } return { m, p }; }); });
  const bust = (s, n = 1000) => lows().slice(0, n).filter(q => 40 + s.loan + q.m <= 0).length;
  const monte = {
    id: '5.3', title: 'A thousand Imrans', word: 'Monte Carlo simulation', fee: 2000,
    plain: 'When a question is too messy for a formula, let the computer live through it a thousand times. Then count how often each thing happened.',
    formula: 'chance ≈ times it happened ÷ times you tried', real: 'It is named after the casino. Banks run millions of these every night to price odd contracts and measure risk.',
    py: 'import random\nbust = 0\nfor life in range(1000):\n    cash = 140\n    for day in range(60):\n        cash = cash - 1 + random.gauss(0, 6)\n        if cash <= 0:\n            bust = bust + 1\n            break\nprint("ran out in", bust, "of 1000 lives")',
    init: () => ({ loan: 20, n: 0, t: 1, res: 0 }),
    ctl: { loan: { label: 'Emergency loan', min: 0, max: 200, step: 5, f: v => K.rs(v * 1000) } },
    read: s => [['Starting cash', K.rs((40 + s.loan) * 1000)], ...(s.res ? [['Ran out of cash', `${K.num(bust(s, s.n))} of ${K.num(s.n)}`]] : [])],
    draw(s, g) {
      const c = 40 + s.loan, F = P.frame(g, { x: [0, 60], y: [0, 300], xl: 'days until the payment', yf: v => v ? v + 'k' : '0', yl: 'cash, ₹' }); let o = F.s;
      const ln = { r: [], b: [] }, end = [];
      lows().slice(0, Math.min(s.n, 70)).forEach(q => { let k = q.p.findIndex(v => c + v <= 0); const n = Math.ceil(60 * s.t) + 1, dead = k >= 0 && k < n, a = q.p.slice(0, dead ? k + 1 : n).map((v, i) => [F.X(i), F.Y(K.clamp(c + v, 0, 300))]); ln[dead ? 'r' : 'b'].push(a); if (dead) end.push([a[a.length - 1][0], F.M]); });
      for (const k of ['b', 'r']) o += P.paths(ln[k], k + (s.n < 5 ? '' : ' thin')); o += P.dots(end, 4, 'fr');
      return o + P.dot(F.X(0), F.Y(c), 7, 'fk') + P.text(F.X(0) + 12, F.Y(c) - 10, 'today', 'hand', 'start');
    },
    beats: [
      ['c', 'The government pays me in 60 days. I have ₹40,000. I lose about ₹1,000 a day, give or take ₹6,000. If my cash touches zero, even once, my workers leave and I am finished.'],
      ['m', 'That “even once” makes it hard. No simple formula in your notebook answers it. So we will not use a formula.'],
      { ask: 'How big a loan should Imran take today?', show: ['loan'], btn: 'Live it 100 times', ms: 1800, go: s => { s.n = 100; s.res = 1; } },
      ['m', s => `In ${bust(s, 100)} of 100 lives, Imran ran out of cash. The red dots are the days it happened. ${bust(s, 100) > 15 ? 'Not good enough.' : 'Better. But did he borrow more than he needed?'}`],
      ['m', 'Let me show you how it works. One life: start with the cash, take away 1,000, add a random wobble, and do it 60 times. One life proves nothing. It is an anecdote.', { n: 1, res: 0, loan: 60, play: 900 }],
      ['m', 'Now a thousand lives, each with its own luck. Count the ones that hit zero and divide by a thousand. That is the chance. There is no algebra, only patience, and the computer has plenty.', { n: 1000, res: 1, play: 900 }],
      ['m', 'How exact is it? You know this already, from Farida’s rides. The luck in the count shrinks with the square root of the number of lives. A hundred lives give a rough idea. A thousand is good.'],
      { name: 1 },
      ['v', 'Take two lakh from me and sleep well. Only 4% interest. A month.', { loan: 200, res: 0, n: 0 }],
      ['c', 'I can accept 5 chances in 100. But I cannot carry a loan above ₹1,10,000.'],
      { ask: 'Run out in at most 50 of 1,000 lives, with a loan of ₹1,10,000 or less.', show: ['loan'], btn: 'Show your working', sol: { loan: 100 }, ms: 900,
        work: s => { const b = bust(s); return [[`1,000 lives, starting with ${K.rs((40 + s.loan) * 1000)}`, true], [`Ran out in ${b}. ${b} ÷ 1,000 = ${K.num(b / 10, 1)}%   (limit 5%)`, b <= 50], [`Loan: ${K.rs(s.loan * 1000)}   (limit ₹1,10,000)`, s.loan <= 110]]; },
        after: s => { s.n = 1000; s.res = 1; }, fail: s => { s.n = 1000; s.res = 1; },
        no: s => s.loan > 110 ? 'Excellent. Bigger is safer. Sign, sign.' : `In ${bust(s)} of your thousand lives he is finished. I would call that a gamble.`,
        hints: ['Too small and he runs out. Too big and he cannot carry it. The gap between is narrow.', 'Try just under his limit, and count again.', 'I have set ₹1,00,000. Run it.'] },
      ['m', 'One lakh, not two. And from the co-operative bank, at 1%.'],
      ['v', 'You are becoming expensive for me.'],
    ]
  };
  CASES.push({ n: 5, title: 'Sixty days to stay afloat', week: 'Stochastic processes', who: 'imran', name: 'Imran', job: 'boat builder', blurb: 'His cash moves like a coin toss, and it must not touch zero.', scenes: [step, drift, monte] });
}

{ /* ================= CASE 6: options, replication, Black-Scholes ================= */
  const fee = X => K.option('put', 100, X, .3, .5), F0 = s => s.fee === undefined ? fee(s.X) : s.fee;
  const pay = {
    id: '6.1', title: 'The right to say no', word: 'Option, strike and premium', fee: 2100,
    plain: 'An option is a right, not a duty. Pay a small fee today for the right to sell at a fixed price later. If the market is worse, use it. If the market is better, throw it away.',
    formula: 'she receives = the bigger of (market price, fixed price) − fee', real: 'The fixed price is called the strike and the fee is the premium. A right to sell is a put. A right to buy is a call.',
    py: 'strike = 90\nfee = 4\nfor market in [40, 70, 90, 110, 140]:\n    print("market", market, "she gets", max(market, strike) - fee)',
    init: () => ({ X: 90, have: 0, p: 100, nofee: 1, forw: 0 }),
    ctl: { p: { label: 'Mango price at harvest', min: 40, max: 160, step: 5, f: K.rs }, X: { label: 'Guaranteed price', min: 60, max: 110, step: 1, f: K.rs } }, drag: 'p',
    read: s => s.have ? [['Fee', s.nofee ? 'none yet' : K.rs(fee(s.X), 1)], ['She receives', K.rs(Math.max(s.p, s.X) - (s.nofee ? 0 : fee(s.X)), 1)]] : [['She receives', K.rs(s.p)]],
    draw(s, g) {
      const F = P.frame(g, { x: [40, 160], y: [20, 170], xl: 'market price at harvest, ₹ a crate', yl: 'what she receives, ₹', yt: [50, 100, 150], xt: [40, 70, 100, 130, 160] }), c = s.nofee ? 0 : fee(s.X), v = p => s.have ? Math.max(p, s.X) - c : p; let o = F.s;
      o += P.line(F.X(40), F.Y(40), F.X(160), F.Y(160), s.have ? 'b dash' : 'b wide') + P.text(F.X(150), F.Y(150) - 14, 'no contract', 'hand bt', 'end');
      /* the label sits above everything that passes under it: the floor, the rising line, Vikram's line */
      const end = Math.min(160, 42 + 150 / (F.X(160) - F.X(40)) * 120), low = Math.min(F.Y(v(end)), s.forw ? F.Y(80) : 999);
      if (s.have) o += P.path([[40, v(40)], [s.X, v(s.X)], [160, v(160)]].map(([a, b]) => [F.X(a), F.Y(b)]), 'r wide') + P.text(F.X(42), low - 10, `never below ${K.rs(s.X - c, c ? 1 : 0)}`, 'hand rt', 'start');
      if (s.forw) o += P.line(F.X(40), F.Y(80), F.X(160), F.Y(80), 'k dash') + P.text(F.X(158), F.Y(80) + 20, 'Vikram: always ₹80', 'hand', 'end');
      return o + P.line(F.X(s.p), F.M, F.X(s.p), F.Y(v(s.p)), 'k dash') + P.dot(F.X(s.p), F.Y(v(s.p)), 9, 'fk');
    },
    beats: [
      ['c', 'I am Savitri. I grow mangoes. Today a crate sells for ₹100. My harvest is six months away. Last year the price fell to ₹50, and I sold my scooter.'],
      ['m', 'Move the harvest price and watch what she receives. The line is simple. If the price falls, she falls with it.'],
      { ask: 'Slide the harvest price down, then up. See what it does to her.', show: ['p'], btn: 'I see it', free: 1 },
      ['m', 'Now give her a special paper. It says: “At harvest you may sell to me at ₹90, if you want to.” The words “if you want to” are everything.', { have: 1, p: 60 }],
      { ask: 'Try harvest prices below ₹90 and above ₹90 with the paper.', show: ['p'], btn: 'I see it', free: 1 },
      ['m', 'At ₹60 she uses the paper and gets 90. At ₹140 she throws it in the bin and sells in the market for 140. The bad half of the line is gone, and the good half stays.', { p: 140 }],
      ['m', 'Nobody gives that away for nothing. She pays a fee today, about ₹4 a crate here. The whole red line drops by 4. The worst case is 90 − 4 = 86. That is her floor.', { nofee: 0, p: 60 }],
      ['m', 'A higher guaranteed price costs a higher fee. It works like insurance: the more it covers, the more you pay.'],
      { name: 1 },
      ['v', 'I will make it simple. No fee at all! You must sell to me at ₹80, whatever the market does. Zero cost. Free!', { forw: 1, X: 75 }],
      ['m', 'Look at his flat line. If mangoes go to 150, she still gets 80. He is not giving her a right. He is taking hers away.'],
      { ask: 'Choose a paper with a fee of ₹5 or less and a floor of ₹86 or more.', show: ['X'], btn: 'Show your working', sol: { X: 91 },
        work: s => { const c = fee(s.X); return [[`Fee for a guarantee of ${K.rs(s.X)}: ${K.rs(c, 1)}   (limit ₹5)`, c <= 5], [`Floor: ${s.X} − ${K.num(c, 1)} = ${K.rs(s.X - c, 1)}   (needs 86)`, s.X - c >= 86], [`If mangoes go to 150, she keeps 150 − ${K.num(c, 1)} = ${K.rs(150 - c, 1)}`, true]]; },
        no: s => fee(s.X) > 5 ? 'Such an expensive paper. Mine is free, remember?' : 'Your floor is barely higher than my price. Take mine and save the fee.',
        hints: ['Raise the guarantee until the floor reaches 86, and watch the fee.', 'The answer is close to ₹90.', 'I have set ₹91.'] },
      ['c', 'So in a bad year I keep my scooter, and in a good year I buy a second one.'],
    ]
  };

  const NODE = { one: { S: 100, u: 120, d: 80, X: 100 }, two: { S: 200, u: 250, d: 170, X: 210 } };
  const ends = s => { const q = NODE[s.set]; return { q, cu: Math.max(0, q.u - q.X), cd: Math.max(0, q.d - q.X), a: s.del * q.u - s.bor, b: s.del * q.d - s.bor, cost: s.del * q.S - s.bor }; };
  const copy = {
    id: '6.2', title: 'Build it, do not guess it', word: 'Replication, or no free money', fee: 2300,
    plain: 'If you can build a copy of a contract from things with known prices, the contract must cost the same as the copy. Otherwise someone buys the cheap one, sells the dear one, and earns free money.',
    formula: 'fair price = cost of the copy', real: 'This idea started modern derivatives. Fischer Black, Myron Scholes and Robert Merton used it in 1973, with the copy adjusted all the time.',
    py: 'today, up, down, strike = 100, 120, 80, 100'.replace('today, up, down, strike = 100, 120, 80, 100', 'today = 100\nup = 120\ndown = 80\nstrike = 100') + '\npays_up = max(up - strike, 0)\npays_down = max(down - strike, 0)\ncrates = (pays_up - pays_down) / (up - down)\nborrow = crates * down - pays_down\nprint("crates", crates, "borrow", borrow)\nprint("fair fee", crates * today - borrow)',
    init: () => ({ set: 'one', del: 0, bor: 0, me: 0, g: 10, ch: 0 }),
    ctl: { g: { label: 'Fair fee', min: 0, max: 20, step: 1, f: K.rs }, del: { label: 'Crates in your copy', min: 0, max: 1, step: .05, f: v => K.num(v, 2) }, bor: { label: 'Cash you borrow', min: 0, max: 120, step: 5, f: K.rs } },
    read: s => s.me ? [['Your copy costs today', `${K.num(s.del, 2)} × ${NODE[s.set].S} − ${s.bor} = ${K.rs(ends(s).cost, 1)}`]] : [],
    h: () => 330,
    draw(s, g) {
      const { q, cu, cd, a, b } = ends(s), w = Math.min(g.w * .52, 330), L = g.w - w - 6, tight = g.h < 292, y1 = tight ? 3 : 18, y2 = g.h / 2 + (tight ? 4 : 12), hh = g.h / 2 - (tight ? 8 : 34), r = tight ? [21, 44, 67] : [24, 52, 80], my = g.h / 2, lw = Math.min(L - 40, 130); let o = '';
      o += P.box(6, my - 40, lw, 80, 'card', 6) + P.text(6 + lw / 2, my - 12, 'today', 'tick') + P.text(6 + lw / 2, my + 16, K.rs(q.S), 'hand big');
      o += P.line(10 + lw, my - 12, L - 6, y1 + hh / 2, 'k') + P.line(10 + lw, my + 12, L - 6, y2 + hh / 2, 'k');
      const node = (y, t, p, c, m, k) => { const ok = Math.abs(c - m) < .01; o += P.box(L, y, w, hh, 'card', 6) + P.text(L + 12, y + r[0], `${t}: price ${K.rs(p)}`, 'hand', 'start') + P.text(L + 12, y + r[1], 'contract pays', 'tick', 'start') + P.text(L + w - 12, y + r[1], K.rs(c), 'hand', 'end'); if (s.me) o += P.text(L + 12, y + r[2], tight ? (ok ? 'copy matches' : 'copy is off') : 'your copy pays', 'tick', 'start') + P.text(L + w - 12, y + r[2], K.rs(m, m % 1 ? 1 : 0), 'hand ' + (ok ? 'gt' : 'rt'), 'end') + (tight ? '' : P.text(L + w - 12, y + 104, ok ? 'matches' : 'does not match', 'tick', 'end')); };
      node(y1, 'Up', q.u, cu, a); node(y2, 'Down', q.d, cd, b); return o;
    },
    beats: [
      ['c', 'The juice maker wants the opposite paper from me: the right to buy my crates at ₹100. He asks how much I want for it. I have no idea what to say.'],
      ['m', 'Keep the world tiny. Today a crate costs ₹100. At harvest it is either 120 or 80, nothing else. At 120 his paper is worth 20. At 80 it is worth nothing. And people say up is more likely, about 70 in 100.'],
      { ask: 'What is a fair fee for his paper?', show: ['g'], btn: 'Say this price' },
      ['m', s => s.g === 10 ? 'Ten. Exactly right. If you calculated 70% of 20 you would have said 14, so I would like to know how you got there. Let me show you how I do.' : `You said ${K.rs(s.g)}. ${s.g === 14 ? 'I see how: 70% of 20 is 14. Everyone says 14.' : 'Most people take 70% of 20 and say 14.'} The right answer is 10, and the 70% does not matter at all. Watch.`],
      ['m', 'I will build a copy of his paper with things I can buy today. First, half a crate. At harvest it is worth 60 or 40.', { me: 1, del: .5, bor: 0 }],
      ['m', 'Now I also borrow ₹40, to pay back at harvest. 60 − 40 = 20. And 40 − 40 = 0. Look: 20 if up, 0 if down. That is exactly what his paper pays.', { bor: 40 }],
      ['m', 'What did my copy cost? Half a crate is ₹50, less the ₹40 I borrowed. I paid ₹10. The same payments must have the same price, so his paper is worth ₹10.'],
      ['m', 'If Savitri sold it for 14, someone would build the copy for 10 and pocket 4, with no risk at all. So the price cannot stay at 14. And notice that I never used the chance of up or down.'],
      { name: 1 },
      ['v', 'Cute, with small numbers. Here is mine. Saffron at ₹200. It goes to 250 or 170. The right to buy at 210. I charge ₹25. Take it or leave it.', { set: 'two', del: 0, bor: 0 }],
      { ask: 'Build a copy that matches both boxes.', show: ['del', 'bor'], btn: 'Show your working', sol: { del: .5, bor: 85 },
        work: s => { const e = ends(s); return [[`Up: ${K.num(s.del, 2)} × 250 − ${s.bor} = ${K.num(e.a, 1)}   (needs 40)`, Math.abs(e.a - 40) < .01], [`Down: ${K.num(s.del, 2)} × 170 − ${s.bor} = ${K.num(e.b, 1)}   (needs 0)`, Math.abs(e.b) < .01], [`Cost: ${K.num(s.del, 2)} × 200 − ${s.bor} = ${K.rs(e.cost, 1)}`, true]]; },
        no: s => 'Your copy does not copy. So my price stands. Twenty-five.',
        hints: ['First the gap. The contract pays 40 more in the up box. Saffron itself is 80 higher there. What share of saffron gives a gap of 40?', '40 ÷ 80 = 0.5. Then borrow enough to make the down box zero: half of 170.', '0.5, and borrow ₹85. I have set both.'] },
      ['m', 'The copy costs ₹15. You asked for ₹25, Vikram. The other ten was for the suit, I suppose.'],
    ]
  };

  const tree = [], fair = n => tree[n] ??= K.tree(100, 100, .25, .5, n);
  const bs = {
    id: '6.3', title: 'What the price is hiding', word: 'Black–Scholes and implied volatility', fee: 2500,
    plain: 'Split time into thousands of tiny up-or-down steps, and the copy trick becomes the Black–Scholes price. Everything in it is known except the swing. So an option’s price tells you what swing its seller believes in.',
    formula: 'call = S × N(d₁) − X × N(d₂): the crates you hold, minus the cash you owe', real: 'Traders quote options by this hidden swing. The famous fear index, the VIX, is exactly that: the swing hidden in option prices.',
    py: 'def price(swing, steps):\n    up = 2.718281828 ** (swing * (0.5 / steps) ** 0.5)\n    p = (1 - 1 / up) / (up - 1 / up)\n    pays = [max(0, 100 * up ** (2 * i - steps) - 100) for i in range(steps + 1)]\n    for n in range(steps):\n        pays = [p * pays[i + 1] + (1 - p) * pays[i] for i in range(len(pays) - 1)]\n    return pays[0]\nfor swing in [0.1, 0.25, 0.5]:\n    print("swing", swing, "fair fee", round(price(swing, 40), 2))',
    init: () => ({ mode: 'step', n: 1, v: 25, ch: 0, hist: 0 }),
    ctl: { n: { label: 'Steps until harvest', min: 1, max: 50, step: 1, f: v => K.num(v) }, v: { label: 'Yearly swing of the price', min: 5, max: 70, step: 1, f: v => K.pc(v) } },
    read: s => s.mode === 'step' ? [['Fair fee', K.rs(fair(s.n), 2)]] : [['Fair fee', K.rs(K.option('call', 100, 100, s.v / 100, .5), 2)]],
    draw(s, g) {
      if (s.mode === 'step') {
        const F = P.frame(g, { x: [0, 51], y: [5, 9.5], xl: 'steps in the tree', yl: 'fair fee, ₹', xt: [1, 10, 20, 30, 40, 50], yt: [5, 6, 7, 8, 9] }), t = K.option('call', 100, 100, .25, .5); let o = F.s + P.line(F.L, F.Y(t), F.R, F.Y(t), 'gn wide') + P.text(F.R, F.Y(t) - 40, 'it settles at ₹7.04', 'hand gt', 'end');
        const a = []; for (let i = 1; i <= s.n; i++) a.push([F.X(i), F.Y(fair(i))]); return o + P.path(a, 'b thin') + a.map((p, i) => P.dot(p[0], p[1], i === a.length - 1 ? 7 : 3.5, i === a.length - 1 ? 'fr' : 'fb')).join('');
      }
      const F = P.frame(g, { x: [0, 72], y: [0, 21], xl: 'yearly swing %', yl: 'fair fee, ₹' }), c = v => K.option('call', 100, 100, v / 100, .5); let o = F.s + P.path([...Array(73).keys()].map(v => [F.X(v), F.Y(c(v))]), 'b wide');
      if (s.ch) o += P.line(F.L, F.Y(14), F.R, F.Y(14), 'k dash') + P.text(F.L + 6, F.Y(14) - 8, 'Vikram charges ₹14', 'hand', 'start');
      if (s.hist) o += P.line(F.X(25), F.M, F.X(25), F.Y(c(25)), 'gn dash') + P.text(F.X(25) + 8, F.M - 10, 'real swing, 25%', 'hand gt', 'start');
      return o + P.line(F.X(s.v), F.M, F.X(s.v), F.Y(c(s.v)), 'r dash') + P.dot(F.X(s.v), F.Y(c(s.v)), 9, 'fr');
    },
    beats: [
      ['c', 'But my mangoes do not jump to 120 or 80 in one step. They move a little every day.'],
      ['m', 'Good objection. So we cut the six months into more steps. Each step is a small up or down, and we do the same copy trick at every step.'],
      { ask: 'Add more steps. Watch what happens to the fair fee.', show: ['n'], btn: 'It settles', free: 1 },
      ['m', 'With one step the fee is 8.82, then it jumps about, then it calms down at 7.04. With endless tiny steps there is a formula for that number. That is the famous one: Black–Scholes.', { n: 50 }],
      ['m', 'It needs five things: today’s price, the fixed price, the time left, the interest rate and the swing. Four of them are written down somewhere. Only the swing is an opinion.', { mode: 'vol', v: 25 }],
      { ask: 'Move the swing. See what it does to the fee.', show: ['v'], btn: 'I see it', free: 1 },
      ['m', 'More swing, higher fee. The buyer of a right loves a wild price. Big rises pay him, and big falls cost him nothing more than the fee.', { v: 25 }],
      ['m', 'Now turn it around. If someone tells you the fee, you can find the swing hidden inside it. That is called implied volatility. It is how you read a seller’s mind.'],
      { name: 1 },
      ['v', 'I sell this same mango paper for ₹14. My computers calculated it. You may not question the formula.', { ch: 1, v: 25 }],
      ['m', 'We do not question the formula. We question what he fed it. Find the swing that makes the fee ₹14.'],
      { ask: 'Find the swing hidden in his ₹14.', show: ['v'], btn: 'Show your working', sol: { v: 50 },
        work: s => { const c = K.option('call', 100, 100, s.v / 100, .5); return [[`Swing ${s.v}% gives a fee of ${K.rs(c, 2)}   (he charges 14.00)`, Math.abs(c - 14) <= .3], ['Real swing of mango prices, last ten years: 25%', true], [`Fair fee at 25%: ${K.rs(7.04, 2)}`, true]]; },
        after: s => { s.hist = 1; },
        no: s => s.v < 49 ? 'My price would be lower if I believed that number. I do not.' : 'Even I am not that greedy. Almost.',
        hints: ['Slide right until the red dot touches his dashed line.', 'The fee grows almost in step with the swing. 25% gives 7. So 14 needs about…', 'Twice as much, 50%. I have set it.'] },
      ['m', 'Your price only makes sense if mangoes swing by 50% a year. They swing by 25%. You are charging double, and hiding it inside a formula.'],
      ['v', 'Most people hear “Black–Scholes” and stop asking.'],
      ['c', 'I grow mangoes, sir. I ask about everything.'],
    ]
  };
  CASES.push({ n: 6, title: 'The mango papers', week: 'Derivatives pricing', who: 'savitri', name: 'Savitri', job: 'mango farmer', blurb: 'She wants a promise about the price. What is a promise worth?', scenes: [pay, copy, bs] });
}
