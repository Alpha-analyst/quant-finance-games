/* Show your working, cases 1 and 2.
   A scene has: init (starting state), ctl (sliders and picks), draw (the pad), beats (the story in order).
   A beat is either a line of speech ['who', text, state changes] or something to do {ask, show, btn, ...}.
   who: m = Meera, v = Vikram, c = the client. */
const CASES = [];
const rows = s => s.d.map((x, i) => [i, x]);

{ /* ================= CASE 1: averages, swing, luck ================= */
  const NIGHT = [100, 100, 100, 100, 400], OFFICE = [140, 150, 160, 170, 180], WEEK = [900, 950, 1000, 1000, 1050, 1100, 7300];
  const below = s => s.rides.filter(x => x < s.plan).length;

  const line = {
    id: '1.1', title: 'The ₹160 promise', word: 'Average and median', fee: 800,
    plain: 'The average is the total shared out equally. The median is the middle number when you line them all up. One huge number drags the average, but hardly moves the median.',
    formula: 'average = total ÷ how many', real: 'Pay, house prices and trading profits all have a few giant numbers. Analysts look at both, and get suspicious when they are far apart.',
    py: 'fares = [100, 100, 100, 100, 400]\naverage = sum(fares) / len(fares)\nmiddle = sorted(fares)[len(fares) // 2]\nprint(average, middle)',
    init: () => ({ d: NIGHT, max: 500, plan: 160, mean: 0, med: 0, rides: null, t: 1, name: 'ride' }),
    ctl: { plan: { label: 'Plan on', min: 0, max: 300, step: 10, f: K.rs } },
    drag: 'plan',
    draw(s, g) {
      const F = P.frame(g, { x: [0, s.max], y: [0, 10], yf: null, xf: v => K.rs(v), bottom: 34 }), r = g.w < 480 ? 9 : 12; let o = F.s;
      const stack = {}; s.d.forEach((v, i) => { const k = Math.round(v / s.max * 30), n = stack[k] = (stack[k] || 0) + 1; o += P.dot(F.X(v), F.M - r - 3 - (n - 1) * (r * 2 + 2), r, s.med && [...s.d].sort((a, b) => a - b).indexOf(v) + n - 1 === (s.d.length - 1) / 2 ? 'fr' : 'fb'); });
      const mark = (v, y, t, k) => { const X = F.X(v), left = X > g.w * .62; return P.line(X, y + 6, X, F.M, k) + P.text(X + (left ? -6 : 6), y + 2, t, 'hand ' + k + 't', left ? 'end' : 'start'); };
      if (s.mean) o += mark(K.mean(s.d), 52, `average ${K.rs(K.mean(s.d))}`, 'b');
      if (s.med) o += mark(K.median(s.d), 82, `middle ${K.rs(K.median(s.d))}`, 'r');
      if (s.plan != null) o += mark(s.plan, 20, `your plan ${K.rs(s.plan)}`, 'k dash');
      if (s.rides) { const n = Math.round(30 * s.t), c = 10, q = g.w < 480 ? 13 : 18, x0 = F.R - c * q, y0 = 74; o += P.box(x0 - 8, y0 - 6, c * q + 12, 3 * q + 28, 'pad'); for (let i = 0; i < n; i++) o += P.box(x0 + i % c * q, y0 + Math.floor(i / c) * q, q - 4, q - 4, s.rides[i] < s.plan ? 'fr' : 'fb', 2); o += P.text(F.R + 6, y0 + 3 * q + 14, 'red: below the plan', 'tick', 'end'); }
      return o;
    },
    beats: [
      ['c', 'I am Farida. I drive a taxi. A company called RideKing says its drivers average ₹160 a ride at night. I must sign a car loan by Thursday.'],
      ['m', 'They sent five sample rides. Each blue dot on the pad is one ride. Do not calculate anything yet. Use your eyes.'],
      { ask: 'How much should Farida plan on earning per ride? Move the line.', show: ['plan'], btn: 'Send her out for 30 rides', ms: 1500, go: s => { const r = K.rng(4); s.rides = Array.from({ length: 30 }, () => NIGHT[Math.floor(r() * 5)]); } },
      ['m', s => { const n = below(s); return n > 6 ? `You planned on ${K.rs(s.plan)} a ride. ${n} of her 30 rides paid less than that. RideKing’s number is true, and it still misled you.` : `You planned on ${K.rs(s.plan)}. Only ${n} of 30 rides paid less. You looked at the dots and not at the promise. Good instinct. Now let us see why it works.`; }],
      ['m', 'First, where does 160 come from? Add the five rides: 100 + 100 + 100 + 100 + 400 = 800. Share it equally between 5 rides: 800 ÷ 5 = 160.', { rides: null, plan: null, mean: 1 }],
      ['m', 'That is all an average is: the total, shared out equally. But look at the dots. No ride ever paid 160. Four paid less, and one lucky ride paid a lot more.'],
      ['m', 'Now line the rides up from small to big and point at the middle one. 100, 100, 100, 100, 400. The middle is 100. We call it the median. It tells you what a normal ride looks like.', { med: 1 }],
      ['m', 'Imagine that lucky ride paid ₹4,000 instead. The average would jump to ₹880. The middle would still be ₹100. One giant number pulls the average, not the middle.'],
      { name: 1 },
      ['v', 'Vikram Malhotra, Malhotra Capital. We lend the money for the cars. Forget single rides. Here are seven full days from one of our drivers. The average is ₹1,900 a day. The loan costs only ₹1,200 a day.', { d: WEEK, max: 8000, mean: 1, med: 0, plan: null, name: 'day' }],
      ['m', 'He is good at this. Do the working on the pad and show him what a normal day pays.', { plan: 1900 }],
      { ask: 'Put the line where a normal day lands.', show: ['plan'], set: { plan: { min: 0, max: 3000, step: 50 } }, btn: 'Show your working', sol: { plan: 1000 },
        work: s => [[`In order: 900, 950, 1,000, 1,000, 1,050, 1,100, 7,300`, true], [`The middle day is ₹1,000. Your line: ${K.rs(s.plan)}`, Math.abs(s.plan - 1000) <= 100], [`Normal day − loan = 1,000 − 1,200 = −₹200`, true]],
        no: s => s.plan > 1100 ? `A normal day of ${K.rs(s.plan)}? Wonderful. Then she can afford my loan. Sign here.` : `${K.rs(s.plan)}? Six of the seven days paid more than that. You are being unfair to my drivers.`,
        hints: ['Ignore the average line. Which dots sit close together?', 'Line the seven days up and point at the fourth one. That is the middle.', 'The fourth day is ₹1,000. I have put the line there.'] },
      ['v', 'That one day was a wedding booking. It is still real money.', { med: 1 }],
      ['m', 'Real, and rare. On a normal day Farida earns ₹1,000 and pays you ₹1,200. She goes backwards by ₹200. She is not signing.'],
    ]
  };

  const swing = {
    id: '1.2', title: 'Same average, different life', word: 'Swing, or standard deviation', fee: 900,
    plain: 'It is the usual distance between one result and the average. Take each distance, square it, average the squares, then take the square root.',
    formula: 'swing = √( average of (each − average)² )', real: 'This is the most used number in quant finance. For share prices it is called volatility, and it is the everyday meaning of the word risk.',
    py: 'fares = [100, 100, 100, 100, 400]\navg = sum(fares) / len(fares)\nsquares = [(x - avg) ** 2 for x in fares]\nswing = (sum(squares) / len(fares)) ** 0.5\nprint(swing)',
    init: () => ({ d: NIGHT, max: 600, st: 0, band: 60, f: 100, on: 0 }),
    ctl: { band: { label: 'Usual distance from 160', min: 0, max: 250, step: 5, f: v => '± ' + K.rs(v) }, f: { label: 'Guaranteed fare per ride', min: 60, max: 160, step: 5, f: K.rs } },
    fix(s, k) { if (k === 'f') s.d = [s.f, s.f, s.f, s.f, 800 - 4 * s.f]; },
    draw(s, g) {
      const cols = s.st ? (g.w < 480 ? 118 : 190) : 14, F = P.frame(g, { x: [0, s.max], y: [5.4, -.4], yf: null, xf: v => K.rs(v), xt: [0, 200, 400, 600], top: 30, left: 18, right: cols, bottom: s.st > 2 ? 50 : 26 }), a = K.mean(s.d), X = F.X; let o = '';
      if (s.on) o += P.box(X(Math.max(0, a - s.band)), F.T, X(Math.min(s.max, a + s.band)) - X(Math.max(0, a - s.band)), F.M - F.T, 'wash');
      o += F.s + P.line(X(a), F.T - 6, X(a), F.M, 'b') + P.text(X(a), F.T - 12, `average ${K.rs(a)}`, 'hand bt');
      const c1 = F.R + (g.w < 480 ? 46 : 74), c2 = g.w - 6;
      if (s.st) o += P.text(c1, F.T - 12, 'distance', 'tick', 'end') + (s.st > 1 ? P.text(c2, F.T - 12, 'squared', 'tick', 'end') : '');
      rows(s).forEach(([i, v]) => { const y = F.Y(i + .5); o += P.line(X(a), y, X(v), y, 'r wide') + P.dot(X(v), y, 8, 'fb'); if (s.st) o += P.text(c1, y + 5, (v > a ? '+' : '') + K.num(v - a), 'hand rt', 'end') + (s.st > 1 ? P.text(c2, y + 5, K.num((v - a) ** 2), 'hand', 'end') : ''); });
      if (s.st > 2) o += P.text(c2, F.M + 42, `√${K.num(K.mean(s.d.map(x => (x - a) ** 2)))} = ${K.num(K.sd(s.d))}`, 'hand big', 'end');
      return o;
    },
    beats: [
      ['c', 'RideKing has two routes, the night route and the office route. Both average ₹160. The man says they are the same, so I should take the night one.'],
      ['m', 'Here is the night route, one ride per row. The red line is how far each ride landed from the average. We need one number that says how far a ride usually lands.'],
      { ask: 'Widen the band until it feels like the usual distance.', show: ['band'], btn: 'That is my number', on: { on: 1 } },
      ['m', s => `You said ₹${s.band}. There is no single perfect answer by eye. That is why people agreed on one recipe. Let us cook it together, using these same five rides.`, { on: 0, st: 1 }],
      ['m', 'Step one, the distances. Four rides landed 60 below the average. One landed 240 above. Now try adding them up: −60 −60 −60 −60 +240 = 0. They cancel. That always happens, so adding them is useless.'],
      ['m', 'Step two, a trick. Multiply each distance by itself. −60 × −60 = +3,600. The minus signs are gone, and nothing cancels. Big misses now count much more than small ones.', { st: 2 }],
      ['m', 'Step three, average the squares: 72,000 ÷ 5 = 14,400. Step four, undo the squaring with a square root: √14,400 = 120. So a night ride usually lands about ₹120 from the average.', { st: 3, band: 120, on: 1 }],
      ['m', 'Now the office route. The same average, 160. Follow the same recipe and the swing is only 14. One route is calm and one is a lottery, and the average could not tell you.', { d: OFFICE, band: 14 }],
      { name: 1 },
      ['v', 'Fine. I will write a guarantee. Four rides at a fixed fare, and the fifth pays whatever keeps the average at ₹160. Everyone is happy.', { d: NIGHT, f: 100, st: 1, on: 0 }],
      ['c', 'I can live with a swing of ₹40. More than that and I cannot pay rent in a bad week.'],
      { ask: 'Raise the guaranteed fare until the swing is ₹40 or less.', show: ['f'], btn: 'Show your working', sol: { f: 140 },
        work: s => { const h = s.f, q = 160 - h, sd = K.sd(s.d); return [[`Distances: −${q}, −${q}, −${q}, −${q}, +${4 * q}`, true], [`Squares, averaged: ${K.num(sd * sd)}`, true], [`Swing = √${K.num(sd * sd)} = ₹${K.num(sd)}   (she needs 40 or less)`, sd <= 40.01], [`Average stays at ₹160`, true]]; },
        no: s => `Your own working says a swing of ₹${K.num(K.sd(s.d))}. The lady said forty. Shall we stop here?`,
        hints: ['Bring the last ride closer to the rest. What has to happen to the other four?', 'If the four rides sit d below the average, the swing comes out as exactly 2 × d. So d must be 20.', '160 − 20 = 140. I have set the guarantee to ₹140.'] },
      ['v', 'A guarantee of ₹140? You are taking all the excitement out of driving.', { st: 3 }],
      ['c', 'I have two children. I have enough excitement.'],
    ]
  };

  const batch = (n, seed = 1) => { const r = K.rng(seed * 977 + n), a = []; for (let i = 0; i < 30; i++) { let t = 0; for (let k = 0; k < n; k++) t += r() < .2 ? 400 : 100; a.push(t / n); } return a; };
  const luck = {
    id: '1.3', title: 'Five lucky rides', word: 'Sample size and luck', fee: 1000,
    plain: 'A small sample can say almost anything. As you collect more results, their average settles near the truth. To halve the luck you need four times as many results.',
    formula: 'swing of an average = swing ÷ √how many', real: 'It is why a trader with one good month proves nothing. Quants call this number the standard error, and check it before trusting any result.',
    py: 'import random\nfares = [100, 100, 100, 100, 400]\nfor n in [5, 80, 2000]:\n    rides = [random.choice(fares) for i in range(n)]\n    print(n, "rides, average", round(sum(rides) / n))',
    init: () => ({ n: 5, sets: [], t: 1, band: 0 }),
    ctl: { n: { label: 'Rides to check', min: 5, max: 400, step: 5, f: v => K.num(v) } },
    read: s => [['Cost at ₹10 a ride', K.rs(s.n * 10)]],
    draw(s, g) {
      const F = P.frame(g, { x: [80, 360], y: [0, 1], yf: null, xf: v => K.rs(v), xl: 'average fare in each batch', top: 34 }); let o = '';
      const N = Math.max(1, s.sets.length), H = (F.M - F.T) / N;
      s.sets.forEach((q, i) => {
        const yb = F.T + H * (i + 1), sd = 120 / Math.sqrt(q.n), st = {}, r = g.w < 480 ? 4 : 5.5;
        if (s.band) o += P.box(F.X(160 - sd), yb - H + 4, F.X(160 + sd) - F.X(160 - sd), H - 6, 'wash');
        q.a.slice(0, Math.ceil(30 * (i === N - 1 ? s.t : 1))).forEach(v => { const k = Math.round(F.X(v) / (r * 2)), c = st[k] = (st[k] || 0) + 1; o += P.dot(F.X(v), yb - 6 - (c - 1) * Math.min(r * 2, (H - 26) / 9), r, 'fb soft'); });
        if (i) o += P.line(F.L, yb - H, F.R, yb - H, 'rule');
        o += P.text(F.R, yb - H + 18, `${q.n} rides a batch${s.band ? `, swing ₹${K.num(sd)}` : ''}`, 'hand', 'end');
      });
      return o + F.s + P.line(F.X(160), F.T - 8, F.X(160), F.M, 'r dash') + P.text(F.X(160), F.T - 14, 'the truth, ₹160', 'hand rt');
    },
    beats: [
      ['v', 'My driver did five night rides yesterday. The average was ₹280. Not 160. Two hundred and eighty. I have the receipts.'],
      ['m', 'I believe the receipts. I do not believe the conclusion. We can check more rides ourselves, but every ride costs this firm ₹10.'],
      { ask: 'How many rides would you check before trusting an average?', show: ['n'], btn: 'Check 30 batches of that size', ms: 1400, go: s => { s.sets = [{ n: s.n, a: batch(s.n) }]; } },
      ['m', s => { const a = s.sets[0].a; return `Each dot is one batch of ${s.n} rides, and its average. The same driver, the same route. Yet the averages ran from ${K.rs(Math.min(...a))} to ${K.rs(Math.max(...a))}. The gap is pure luck.`; }],
      ['m', 'Look at batches of five. They are all over the page. An average of 280 is not strange here. Vikram found a lucky batch and framed it.', { sets: [{ n: 5, a: batch(5) }], play: 900 }],
      ['m', 'Now 20 rides in each batch, four times as many. The dots pull in towards 160. The spread is about half.', { sets: [{ n: 5, a: batch(5) }, { n: 20, a: batch(20) }], play: 900 }],
      ['m', 'And 80 rides, four times again. Half once more. You never remove luck completely. You only shrink it, and each halving costs four times the work.', { sets: [5, 20, 80].map(n => ({ n, a: batch(n) })), play: 900 }],
      ['m', 'The rule is simple. Take the swing of one ride, 120, and divide by the square root of how many rides you checked. For 5 rides: 120 ÷ 2.24 = 54. For 80 rides: 120 ÷ 8.94 = 13.', { band: 1 }],
      { name: 1 },
      ['c', 'I need to know my average to within ₹10 or so. Can we do that?', { sets: [], band: 0, n: 5 }],
      ['m', 'We can spend ₹2,000 on this and not a rupee more. Pick the number of rides. The swing of one ride is 120.'],
      { ask: 'Get the luck down to ₹10 or less, for ₹2,000 or less.', show: ['n'], btn: 'Show your working', sol: { n: 150 },
        work: s => { const e = 120 / Math.sqrt(s.n); return [[`√${s.n} = ${K.num(Math.sqrt(s.n), 1)}`, true], [`120 ÷ ${K.num(Math.sqrt(s.n), 1)} = ₹${K.num(e, 1)}   (needs 10 or less)`, e <= 10.001], [`Cost: ${s.n} × ₹10 = ${K.rs(s.n * 10)}   (limit ₹2,000)`, s.n <= 200]]; },
        after: s => { s.sets = [{ n: s.n, a: batch(s.n, 3) }]; s.band = 1; },
        no: s => s.n > 200 ? 'And who pays for all those rides? Your little firm?' : `With ${s.n} rides your answer still wobbles by ₹${K.num(120 / Math.sqrt(s.n))}. So maybe I am right about 280.`,
        hints: ['Turn it around. 120 divided by what gives 10?', 'It is 12. So which number has 12 as its square root? 12 × 12.', '12 × 12 = 144 rides or more. I have set 150.'] },
      ['m', 'Every batch lands close to 160, and none comes near 280. Your five rides were luck, Vikram.'],
      ['v', 'You are new here. We will meet again.'],
    ]
  };
  CASES.push({ n: 1, title: 'The ₹160 promise', week: 'Probability and statistics', who: 'farida', name: 'Farida', job: 'taxi driver', blurb: 'A taxi driver must sign a loan because of one nice number.', scenes: [line, swing, luck] });
}

{ /* ================= CASE 2: returns, volatility, Sharpe ================= */
  const L = 100000;
  const passbook = {
    id: '2.1', title: 'The brochure that did not lie', word: 'Compound return', fee: 1000,
    plain: 'Yearly returns multiply. They do not add. A loss is taken from a bigger pot than the gain was, so gains and losses of the same size leave you poorer.',
    formula: 'end = start × (1 + first year) × (1 + second year)', real: 'Fund reports must show the compound yearly return for this reason. Quants often use logarithms, which turn the multiplying into adding.',
    py: 'money = 100000\nfor r in [0.50, -0.40]:\n    money = money * (1 + r)\n    print(money)\nprint("needed to recover:", 100000 / money - 1)',
    init: () => ({ r1: 50, r2: -40, guess: 110000, up: 0, t: 1, x: 0 }),
    ctl: { guess: { label: 'He ends with', min: 60000, max: 160000, step: 1000, f: K.rs }, r1: { label: 'Year one', min: -60, max: 60, step: 5, f: v => K.pc(v) }, r2: { label: 'Year two', min: -60, max: 150, step: 5, f: v => (v > 0 ? '+' : '') + K.pc(v) } },
    draw(s, g) {
      const a = L, b = a * (1 + s.r1 / 100), c = b * (1 + s.r2 / 100), F = P.frame(g, { x: [0, 3], y: [0, 200000], xf: v => ['Start', 'After year one', 'After year two'][Math.floor(v)] || '', xt: [.5, 1.5, 2.5], yt: [0, 50000, 100000, 150000, 200000], yf: v => v ? (v / 1000) + 'k' : '0', top: 22 }); let o = F.s;
      const w = (F.R - F.L) / 3 * .5, bar = (i, v, k) => { const h = Math.min(v, 200000), y = F.Y(h); o += P.box(F.X(i + .5) - w / 2, y, w, F.M - y, k) + P.text(F.X(i + .5), y - 8, K.rs(v), 'hand'); };
      bar(0, a, 'fb'); if (s.up > 0) bar(1, s.up === 1 ? a + (b - a) * s.t : b, 'fb'); if (s.up > 1) bar(2, b + (c - b) * s.t, c < a - 1 ? 'fr' : 'fb');
      if (s.up > 1) o += P.line(F.X(.5), F.Y(L), F.R, F.Y(L), 'k dash');
      if (s.x) { o += P.text(F.X(1), F.M - 14, `× ${K.num(1 + s.r1 / 100, 2)}`, 'hand bt'); if (s.up > 1) o += P.text(F.X(2), F.M - 14, `× ${K.num(1 + s.r2 / 100, 2)}`, 'hand rt'); }
      if (s.guess) o += P.line(F.X(2.05), F.Y(s.guess), F.R, F.Y(s.guess), 'k dash') + P.text(F.X(2.5), F.Y(s.guess) + (s.guess > 150000 ? 20 : -26), 'your guess', 'tick');
      return o;
    },
    beats: [
      ['c', 'I am Bose. I ran a post office for thirty-one years. This brochure from Malhotra Growth Fund says: up 50% one year, down 40% the next, average return +5% a year. Five is better than my bank.'],
      ['m', 'Check the brochure: 50 minus 40 is 10. Divide by two years, and you get 5. Every word is true. Mr Bose, how much did you put in?'],
      ['c', 'One lakh. ₹1,00,000.'],
      { ask: 'Year one: +50%. Year two: −40%. What does he end with?', show: ['guess'], btn: 'Open the passbook', ms: 1200, on: { up: 2 } },
      ['m', s => Math.abs(s.guess - 90000) < 2500 ? 'You got it. ₹90,000. He lost ten thousand rupees while the brochure said +5% a year.' : `You said ${K.rs(s.guess)}. The passbook says ₹90,000. He lost ten thousand rupees while the brochure said +5% a year.`],
      ['m', 'Go slowly. Year one adds half: 1,00,000 × 1.50 = 1,50,000.', { guess: null, up: 1, x: 1, play: 700 }],
      ['m', 'Year two takes 40%. But 40% of what? Not of his one lakh. Of the bigger pot, 1,50,000. That is ₹60,000 gone. 1,50,000 × 0.60 = 90,000.', { up: 2, play: 700 }],
      ['m', 'So returns multiply. 1.50 × 0.60 = 0.90. He has 90% of his money. Adding percentages was the mistake, and the brochure invited him to make it.'],
      ['m', 'What steady return would do the same damage? It is about −5% a year: 0.95 × 0.95 is roughly 0.90. That is the honest number. The brochure said +5.'],
      { name: 1 },
      ['v', 'Old story. My other fund fell 50% once, then rose 50%. So those investors are back where they started. No harm done.', { r1: -50, r2: 50, up: 1, x: 1 }],
      ['m', 'Is that so? Show him what year two must be before those people get their money back.'],
      { ask: 'Set the year two gain that brings ₹1,00,000 back.', show: ['r2'], set: { r2: { min: 0, max: 150, step: 5 } }, btn: 'Show your working', sol: { r2: 100 },
        work: s => { const e = L * .5 * (1 + s.r2 / 100); return [['After year one: 1,00,000 × 0.50 = 50,000', true], [`After year two: 50,000 × ${K.num(1 + s.r2 / 100, 2)} = ${K.num(e)}`, Math.abs(e - L) < 1]]; }, after: s => { s.up = 2; },
        no: s => s.r2 < 100 ? `So they end with ${K.rs(L * .5 * (1 + s.r2 / 100))}. Close enough to one lakh, surely?` : 'Now you have made them rich. If only I could.',
        fail: s => { s.up = 2; },
        hints: ['After the fall they hold ₹50,000. How many times bigger is ₹1,00,000?', 'It must double. What percentage gain is a doubling?', 'Doubling is +100%. I have set it.'] },
      ['m', 'Fall by half, and you must double to recover. That is why we hate big losses more than we love big gains.'],
      ['v', 'Most people never do that sum.'],
      ['m', 'I know. That is your business model.'],
    ]
  };

  /* 100 savers with evenly spread luck, so the counts are the real chances */
  const Z = (() => { const r = K.rng(21), z = Array.from({ length: 100 }, (_, i) => K.inv((i + .5) / 100)); for (let i = 99; i; i--) { const j = Math.floor(r() * (i + 1)); [z[i], z[j]] = [z[j], z[i]]; } return z.map(q => { const w = [0]; for (let k = 1; k <= 30; k++) w.push(w[k - 1] + K.gauss(r) * Math.sqrt(1 / 6)); return w.map((x, k) => x + (q * Math.sqrt(5) - w[30]) * k / 30); }); })();
  const grow = (s, w, t) => L * Math.exp((s.mu / 100 - (s.v / 100) ** 2 / 2) * t + s.v / 100 * w), ends = s => Z.map(w => grow(s, w[30], 5));
  const fan = {
    id: '2.2', title: 'One hundred Mr Boses', word: 'Volatility', fee: 1100,
    plain: 'Volatility is the swing of returns over a year. It tells you how wide the possible futures are. The average tells you where the middle is.',
    formula: 'swing after some years ≈ yearly swing × √years', real: 'When someone says a share has 25% volatility, they mean this. In about two years out of three, the return lands within one swing of its average.',
    py: 'import random\nends = []\nfor person in range(1000):\n    money = 100000\n    for year in range(5):\n        money = money * (1 + random.gauss(0.10, 0.20))\n    ends.append(money)\npoorer = len([m for m in ends if m < 100000])\nprint("ended poorer:", poorer, "of 1000")',
    init: () => ({ v: 30, mu: 10, link: 0, show: 0, t: 1, cnt: 0, goal: 0 }),
    ctl: { v: { label: 'Yearly swing', min: 2, max: 40, step: 1, f: v => K.pc(v) } },
    fix(s) { s.mu = s.link ? 5 + .3 * s.v : 10; if (s.link) s.cnt = 0; },
    read: s => [['Average return', K.pc(s.mu, 1)], ...(s.cnt ? [['Ended poorer', `${ends(s).filter(x => x < L).length} of 100`]] : [])],
    draw(s, g) {
      const F = P.frame(g, { x: [0, 5], y: [0, 300000], xf: v => 'year ' + v, xt: g.w < 480 ? [1, 3, 5] : [1, 2, 3, 4, 5], yf: v => v ? v / 1000 + 'k' : '0', yt: [0, 100000, 200000, 300000], right: g.w < 480 ? 34 : 56 }), top = v => F.Y(Math.min(v, 300000)); let o = F.s;
      if (s.show) {
        const ln = { r: [], b: [] }, dt = { fr: [], fg: [], fb: [] };
        Z.forEach((w, i) => { const e = grow(s, w[30], 5), bad = s.cnt && e < L; if (i < 45) ln[bad ? 'r' : 'b'].push(w.slice(0, Math.ceil(30 * s.t) + 1).map((q, k) => [F.X(k / 6), top(grow(s, q, k / 6))])); if (s.t >= 1) dt[bad ? 'fr' : s.goal && s.cnt && e >= s.goal ? 'fg' : 'fb'].push([F.R + 6 + i % 4 * (g.w < 480 ? 6 : 10), top(e)]); });
        for (const k in ln) o += P.paths(ln[k], k + ' thin'); for (const k in dt) o += P.dots(dt[k], 3, k);
      }
      o += P.line(F.L, F.Y(L), F.R, F.Y(L), 'k dash'); if (s.goal) o += P.line(F.L, F.Y(s.goal), F.R, F.Y(s.goal), 'gn dash') + P.text(F.L + 6, F.Y(s.goal) - 7, 'college fee', 'hand gt', 'start');
      return o + P.text(F.L + 6, F.Y(L) + 18, 'what he put in', 'hand', 'start');
    },
    beats: [
      ['c', 'The money is for my granddaughter’s college, five years from now. Mr Malhotra offers me many funds. They all average 10% a year. So they are all the same?'],
      ['m', 'You learned about swing with Farida’s rides. A fund has a swing too. I will show you a hundred Mr Boses, all with the same fund and different luck.'],
      { ask: 'Same average, 10%. Choose how much yearly swing he should take.', show: ['v'], btn: 'Run 100 futures', ms: 1500, on: { show: 1, cnt: 1 } },
      ['m', s => `With a swing of ${s.v}%, ${ends(s).filter(x => x < L).length} of the hundred ended with less than they put in. Those are the red ones. Move the slider and watch. The average stays at 10% the whole time.`],
      { ask: 'Try a small swing and a big one. Watch how wide the paths spread.', show: ['v'], btn: 'I see it', free: 1 },
      ['m', 'This is a swing of 20%. In about two years out of three, the return lands within one swing of the average: from 10 − 20 = −10% up to 10 + 20 = +30%.', { v: 20 }],
      ['m', 'Time widens the paths, but slowly. After five years the swing is not 5 times bigger. It is √5 times, about 2.2. It is the same square root you met when you counted rides.'],
      ['m', 'When the thing that swings is a price or a fund, people call its yearly swing volatility. A new word for something you already know.'],
      { name: 1 },
      ['v', 'Safety is boring. My menu is honest: the more swing you take, the more I pay. It starts at 5% a year, plus 0.3% for every 1% of swing. College costs ₹1,40,000. Low swing will never get you there.', { link: 1, v: 2, mu: 5.6, cnt: 0, goal: 140000 }],
      ['c', 'He is right that I need ₹1,40,000. But if more than ten of those hundred Boses end poorer, I cannot sleep.'],
      { ask: 'At least 55 of 100 reach the fee. At most 10 end poorer.', show: ['v'], btn: 'Show your working', sol: { v: 12 }, quiet: 0,
        work: s => { const e = ends(s), a = e.filter(x => x >= 140000).length, b = e.filter(x => x < L).length; return [[`Average return: 5 + 0.3 × ${s.v} = ${K.num(5 + .3 * s.v, 1)}%`, true], [`Reach the fee: ${a} of 100   (needs 55)`, a >= 55], [`End poorer: ${b} of 100   (limit 10)`, b <= 10]]; },
        after: s => { s.cnt = 1; }, fail: s => { s.cnt = 1; },
        no: s => s.v < 10 ? 'Too shy. Most of your Boses never pay the college.' : 'Many winners, yes. And how many crying in my office?',
        hints: ['Very small swing earns too little. Very big swing ruins too many. Look in between.', 'Try somewhere near 10%, and read both counts.', 'I have set 12%. Check both counts.'] },
      ['m', 'You did not remove the risk. You chose how much of it he could carry. That is the whole job.'],
    ]
  };

  const FUNDS = { deposit: ['Bank deposit', 6, 0], gold: ['Gold', 9, 15], bal: ['Postal Balanced', 11, 10], index: ['Index fund', 14, 14], mal: ['Malhotra Growth', 18, 30] };
  const slope = k => (FUNDS[k][1] - 6) / FUNDS[k][2];
  const sharpe = {
    id: '2.3', title: 'Eighteen is bigger than fourteen', word: 'Sharpe ratio', fee: 1200,
    plain: 'It is the extra return you get for each unit of swing. Extra means above what a safe deposit pays. A steep line beats a high dot.',
    formula: 'Sharpe = (return − safe return) ÷ swing', real: 'Every fund manager is ranked on it. About 0.5 is decent for shares over long periods. When someone claims 3, year after year, quants ask hard questions.',
    py: 'safe = 6\nfunds = [["Index", 14, 14], ["Malhotra", 18, 30], ["Gold", 9, 15]]\nfor name, ret, swing in funds:\n    print(name, (ret - safe) / swing)',
    init: () => ({ pick: 'mal', w: 100, ray: 0, mix: 0, num: 0 }),
    ctl: { pick: { label: 'Fund', opts: ['gold', 'bal', 'index', 'mal'], f: k => FUNDS[k][0] }, w: { label: 'Share of his money in the fund', min: 0, max: 100, step: 1, f: v => K.pc(v) } },
    read: s => s.mix ? [['Rest in deposit', K.pc(100 - s.w)]] : [['Return', K.pc(FUNDS[s.pick][1])], ['Swing', K.pc(FUNDS[s.pick][2])]],
    draw(s, g) {
      const F = P.frame(g, { x: [0, 36], y: [0, 20], xl: 'swing (risk) %', yl: 'return a year %' }); let o = F.s; const X = F.X, Y = F.Y, low = F.M - F.T < 165 && !s.num; /* low: a short phone picture, so short names */
      const ray = (k, c) => { const e = Math.min(36, 14 / slope(k)); return P.line(X(0), Y(6), X(e), Y(6 + slope(k) * e), c); };
      if (s.ray === 1) o += ray(s.pick, 'b'); if (s.ray === 2) for (const k of ['gold', 'bal', 'mal', 'index']) o += ray(k, k === 'index' ? 'gn wide' : 'rule');
      if (s.lim) o += P.line(X(s.lim), F.T, X(s.lim), F.M, 'r dash') + P.text(X(s.lim) + 6, low ? F.T + 8 : F.M - 10, 'his limit', 'hand rt', 'start');
      for (const [k, [n, r, w]] of Object.entries(FUNDS)) o += P.dot(X(w), Y(r), k === s.pick ? 10 : 7, k === s.pick ? 'fr' : 'fb') + P.text(k === 'mal' ? F.R : low && k === 'bal' ? X(w) - 12 : X(w) + 12, Y(r) + (k === 'mal' ? (low ? -11 : -14) : k === 'deposit' ? (low ? 16 : 20) : k === 'gold' ? 13 : k === 'index' ? 0 : low ? 0 : 3), low ? { deposit: 'Deposit', bal: 'Postal', index: 'Index', mal: 'Malhotra' }[k] || n : n + (s.num && w ? ` ${K.num(slope(k), 2)}` : ''), 'hand', k === 'mal' || low && k === 'bal' ? 'end' : 'start');
      if (s.mix) { const [, r, w] = FUNDS[s.pick], q = s.w / 100; o += P.line(X(0), Y(6), X(w), Y(r), 'k dash') + P.dot(X(w * q), Y(6 + (r - 6) * q), 8, 'ring'); }
      return o;
    },
    beats: [
      ['v', 'Look at the last row of any table, Mr Bose. My fund: 18% a year. The index fund: 14%. Eighteen is bigger than fourteen. Even a postmaster can see it.'],
      ['m', 'On this chart, up is good: more return. Right is bad: more swing. The bank deposit sits at the left edge. It pays 6% and never moves.'],
      { ask: 'Tap through the funds. Which one gives the most for the risk it takes?', show: ['pick'], btn: 'Give him this one' },
      ['m', s => s.pick === 'index' ? 'The index fund. Good eye. Now let us prove it, because “I like it” does not work in a meeting.' : `${FUNDS[s.pick][0]}. A fair guess, but there is a better one, and we can prove which. “I like it” does not work in a meeting.`],
      ['m', 'Start from the deposit. It pays 6% for no risk at all. So nobody deserves praise for the first 6%. Only count what a fund earns above it. Malhotra Growth: 18 − 6 = 12 extra.', { pick: 'mal', ray: 1 }],
      ['m', 'Now ask what that extra cost in swing. 12 ÷ 30 = 0.40. The index fund: 14 − 6 = 8 extra, and 8 ÷ 14 = 0.57. The index pays more for each unit of risk.', { pick: 'index', num: 1 }],
      ['m', 'On the chart this number is the steepness of the line from the deposit to the fund. The steepest line wins. It is not the highest dot.', { ray: 2 }],
      ['m', 'And you can slide along the line. Put half the money in the index and half in the deposit. The return is 10% and the swing only 7%. You choose how much risk, and keep the best price for it.', { ray: 0, mix: 1, w: 50 }],
      { name: 1 },
      ['c', 'I have thought about it. I can stand a swing of 10% a year. No more. My heart is old.'],
      ['v', 'Then put a third in my fund and keep the rest in the bank. You still own a piece of the best.', { pick: 'mal', w: 33, lim: 10, num: 0 }],
      { ask: 'Swing 10% or less, and a return of at least 11.2%.', show: ['pick', 'w'], btn: 'Show your working', sol: { pick: 'index', w: 70 },
        work: s => { const [n, r, w] = FUNDS[s.pick], a = w * s.w / 100, b = 6 + (r - 6) * s.w / 100; return [[`${n}: (${r} − 6) ÷ ${w} = ${K.num(slope(s.pick), 2)}`, true], [`Swing: ${s.w}% of ${w} = ${K.num(a, 1)}%   (limit 10)`, a <= 10.001], [`Return: 6 + ${s.w}% of ${r - 6} = ${K.num(b, 1)}%   (needs 11.2)`, b >= 11.199]]; },
        no: s => FUNDS[s.pick][2] * s.w / 100 > 10 ? 'That swings too much for his old heart. You said so yourselves.' : s.pick === 'mal' ? 'Ten per cent a year with my name on it. What more could he want?' : 'Too little return. My brochure looks better than that.',
        hints: ['First choose the fund with the steepest line. Then choose how much of it.', 'The index swings 14. What share of 14 is just under 10?', '10 ÷ 14 is about 71%. I have put 70% in the index fund.'] },
      ['m', 'Same sleep, more money. With your fund he gets 10% a year. With ours, 11.6%.'],
      ['v', 'You are sharp. You should see Evergreen, my quiet fund. Four years, and it has never had a bad quarter.'],
      ['m', 'He left. Remember that name, Evergreen. A fund with almost no swing. I have wondered about it since the day it opened.'],
    ]
  };
  CASES.push({ n: 2, title: 'The honest brochure', week: 'Returns and risk', who: 'bose', name: 'Mr Bose', job: 'retired postmaster', blurb: 'Every word in the brochure is true, and his money still shrank.', scenes: [passbook, fan, sharpe] });
}
