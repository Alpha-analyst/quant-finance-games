/* Show your working, cases 7 and 8. */
{ /* ================= CASE 7: value at risk, the tail, bet size ================= */
  const DAYS = (() => { const r = K.rng(2); return Array.from({ length: 200 }, () => .4 + 4 * K.gauss(r) * (r() < .08 ? 2.2 : 1)); })(), SORT = [...DAYS].sort((a, b) => a - b);
  const TAIL = [-7.5, -8, -9, -10, -12, -15, -22, -32, -46, -60];
  const BOOKB = (() => { const r = K.rng(31); return [...Array.from({ length: 190 }, () => Math.max(-7.2, 2.3 + 1.1 * K.gauss(r))), ...TAIL]; })();
  const hist = (g, box, data, line, o) => {
    const F = P.frame(g, { box, main: o.main, x: o.x, y: [0, o.top], yf: null, xf: v => K.num(v), xl: o.xl, top: 30, bottom: o.xl ? 44 : 26 }), bin = o.bin, c = {}; let s = '';
    data.forEach(v => { const k = Math.floor(v / bin); c[k] = (c[k] || 0) + 1; });
    for (const k in c) { if (k * bin < o.x[0] || k * bin >= o.x[1]) continue; const a = Math.max(o.x[0], k * bin), n = Math.min(c[k], o.top); const red = (+k + .5) * bin < line; if (red && F.M - F.Y(n) < 9) for (let q = 0; q < n; q++) s += P.dot(F.X(a + bin / 2), F.M - 6 - q * 9, 4, 'fr'); else s += P.box(F.X(a) + 1, F.Y(n), Math.max(2, F.X(a + bin) - F.X(a) - 2), F.M - F.Y(n), red ? 'fr' : 'fb'); }
    return { F, s: s + F.s + P.line(F.X(line), F.T - 4, F.X(line), F.M, 'r dash') };
  };
  const cnt = l => DAYS.filter(x => x < l).length;
  const vr = {
    id: '7.1', title: 'How bad is a bad day?', word: 'Value at Risk', fee: 2600,
    plain: 'Line up all your days from worst to best. Cut off the worst 5%. The loss at that cut is the Value at Risk. On 95 days out of 100 you lose less than that.',
    formula: '95% VaR = the loss that only 5 days in 100 go beyond', real: 'Banks report it to regulators. It became popular because the chairman of J.P. Morgan wanted one number for risk on his desk by 4.15 every afternoon.',
    py: 'import random\ndays = [random.gauss(0.4, 4) for i in range(200)]\ndays = sorted(days)\ncut = int(len(days) * 0.05)\nprint("worst day:", round(days[0], 1))\nprint("95% VaR:", round(-days[cut], 1), "lakh")',
    init: () => ({ line: -3, big: 0 }), ctl: { line: { label: 'A bad day loses more than', min: -14, max: 0, step: .1, f: v => K.rs(-v, 1) + ' lakh' } }, drag: 'line',
    read: s => s.big ? [['Days beyond the line', `${cnt(s.line)} of 200`]] : [],
    draw(s, g) { const h = hist(g, null, DAYS, s.line, { x: [-15, 19], top: 26, bin: 1, xl: 'profit or loss in one day, ₹ lakh' }); return h.s + P.text(Math.max(64, h.F.X(s.line) - 6), 18, 'bad days', 'hand rt', 'end') + P.text(Math.max(76, h.F.X(s.line) + 6), 18, 'normal days', 'hand bt', 'start'); },
    beats: [
      ['c', 'Anita D’Souza. I manage a co-operative bank with nine thousand small savers. Our trading desk was set up by Malhotra Capital. I ask them: how much can we lose? They say “do not worry”. I am worried.'],
      ['m', 'Then we ask the data. Here are 200 days of the desk. Each bar counts the days with that profit or loss. The left side is where the pain lives.'],
      { ask: 'Drag the line. Where does a normal day end and a bad day begin?', show: ['line'], btn: 'Count the bad days', on: { big: 1 } },
      ['m', s => `You put it at a loss of ${K.rs(-s.line, 1)} lakh. ${cnt(s.line)} of 200 days were worse. Another person would draw it somewhere else. So everyone agreed on the same share of days, not the same feeling.`],
      ['m', 'The usual choice is the worst 5%. Of 200 days, 5% is 10 days. So slide the line until exactly 10 days are red.', { line: -7.4 }],
      ['m', 'It sits near ₹7.4 lakh. Now you can say one clear sentence: “On 95 days out of 100, we lose less than ₹7.4 lakh.” That number is called Value at Risk, or VaR.'],
      ['m', 'Listen to what the sentence does not say. It says nothing about the other five days. Keep that in your pocket.'],
      { name: 1 },
      ['v', 'Mrs D’Souza, one bad day in twenty is for amateurs. Regulators ask for one day in a hundred. I say the desk loses ₹7 lakh on such a day.', { line: -7, big: 0 }],
      { ask: 'Set the line that only 1 day in 100 goes beyond.', show: ['line'], btn: 'Show your working', sol: { line: -10 },
        work: s => [['1% of 200 days = 2 days', true], [`Days worse than your line: ${cnt(s.line)}`, cnt(s.line) === 2], [`99% VaR = ${K.rs(-s.line, 1)} lakh`, true]], after: s => { s.big = 1; }, fail: s => { s.big = 1; },
        no: s => cnt(s.line) > 2 ? `By your line, ${cnt(s.line)} days were worse. One in a hundred, was it?` : 'You are frightening the lady. It was not that bad.',
        hints: ['How many days is 1% of 200?', 'Two days. Slide left until only two red ones remain.', 'I have set it at ₹10 lakh.'] },
      ['c', 'Ten lakh. He told me seven. Was that a mistake?'],
      ['m', 'No, Mrs D’Souza. That was a sales pitch.'],
    ]
  };

  const beyond = d => { const a = [...d].sort((x, y) => x - y).slice(0, 10); return -K.mean(a); }, ESA = beyond(DAYS), ESB = beyond(BOOKB), GAINB = K.mean(BOOKB);
  const tail = {
    id: '7.2', title: 'Behind the line', word: 'Expected shortfall', fee: 2800,
    plain: 'VaR tells you where the cliff starts. Expected shortfall tells you how far you fall. It is the average loss on the days beyond the line.',
    formula: 'expected shortfall = average of the losses worse than VaR', real: 'After the 2008 crisis, bank rules moved from VaR to expected shortfall for this exact reason.',
    py: 'quiet = [-7.5, -8, -9, -10, -12, -15, -22, -32, -46, -60]\nnormal = [-7.5, -7.6, -7.8, -8.3, -8.5, -8.8, -9, -9, -10.6, -12]\nprint("both start at", quiet[0])\nprint("normal desk, average bad day", sum(normal) / 10)\nprint("quiet desk, average bad day", sum(quiet) / 10)',
    init: () => ({ pick: 'b', av: 0, size: 100, zoom: 0, cut: 0 }), ctl: { pick: { label: 'Keep', opts: ['a', 'b'], f: k => k === 'a' ? 'Desk A' : 'Desk B' }, size: { label: 'Size of Desk B', min: 5, max: 100, step: 1, f: v => K.pc(v) } },
    read: s => s.cut ? [['Average daily profit, desk B', K.rs(GAINB * s.size / 100, 2) + ' lakh']] : [['VaR of both desks', '₹7.4 lakh']], h: () => 360,
    draw(s, g) {
      const x = s.zoom ? [-65, 19] : [-15, 19], k = s.cut ? s.size / 100 : 1, B = BOOKB.map(v => v * k), H = g.h / 2, bin = s.zoom ? 2 : 1, top = s.zoom ? 46 : 34; let o = '';
      [[DAYS, 'Desk A', ESA, 0], [B, 'Desk B', ESB * k, 1]].forEach(([d, n, e, i]) => { const l = i ? -7.4 * k : -7.4, h = hist(g, [0, i * H, g.w, H], d, l, { x, top: i ? top * 2 : top, bin, xl: i ? 'profit or loss in one day, ₹ lakh' : '', main: i }); o += h.s + P.text(h.F.L + 2, i * H + 18, n, 'hand', 'start'); if (s.av) o += P.line(h.F.X(-e), h.F.T + 16, h.F.X(-e), h.F.M, 'k wide') + P.text(h.F.X(-e), h.F.T + 10, `average bad day ${K.rs(e, 1)}`, 'hand', 'end'); });
      return o;
    },
    beats: [
      ['v', 'Two desks. The same VaR, ₹7.4 lakh. Desk B earns more and hardly ever moves. Close Desk A and give everything to B. Mathematics, madam.'],
      ['m', 'He is telling the truth about VaR. On both charts, 10 days of 200 are beyond the line.'],
      { ask: 'Which desk should the bank keep?', show: ['pick'], btn: 'Keep this desk' },
      ['m', s => s.pick === 'b' ? 'It does look calmer. But notice that the chart stops at −15. Someone chose where to stop. Let me show the whole page.' : 'You smelled something. Notice that the chart stops at −15. Someone chose where to stop. Let me show the whole page.'],
      ['m', 'There. Each red dot is one day. Desk B sells insurance against crashes. Most days it collects a small fee. A few days it loses 30, 46, 60 lakh. VaR did not see it, because VaR only marks where the bad days begin.', { zoom: 1 }],
      ['m', s => `So ask a second question. On the days beyond the line, how much do we lose on average? Desk A: ₹${K.num(ESA, 1)} lakh. Desk B: ₹${K.num(ESB, 1)} lakh. The same cliff edge, and a very different drop.`, { av: 1 }],
      ['m', 'This is called expected shortfall. When someone shows you a calm profit with a small VaR, ask what they are selling, and look behind the line.'],
      { name: 1 },
      ['v', 'Fine, fine. But B makes real money. You cannot simply kill it.', { cut: 1, size: 100 }],
      ['c', 'The board says the average bad day must be ₹10 lakh or less. But I still need Desk B to earn ₹0.3 lakh a day.'],
      { ask: 'Shrink Desk B until both rules hold.', show: ['size'], btn: 'Show your working', sol: { size: 38 },
        work: s => { const k = s.size / 100; return [[`Average bad day: ${s.size}% of ${K.num(ESB, 1)} = ${K.rs(ESB * k, 1)} lakh   (limit 10)`, ESB * k <= 10.001], [`Average profit: ${s.size}% of ${K.num(GAINB, 2)} = ${K.rs(GAINB * k, 2)} lakh a day   (needs 0.3)`, GAINB * k >= .2999]]; },
        no: s => ESB * s.size / 100 > 10 ? 'You kept it big! Good. Do not look at the left side.' : 'Now it is a toy. It does not even pay for its own chairs.',
        hints: ['If you halve the size, you halve both the profit and the bad day.', 'What share of 22 is 10? Work out 10 ÷ 22.15.'.replace('22', K.num(ESB)).replace('22.15', K.num(ESB, 1)), 'I have set 38%.'] },
      ['m', 'You did not need to forbid it. You only needed to know how big it could be before it hurts nine thousand people.'],
    ]
  };

  const G2 = (f, p, b) => p * Math.log(1 + b * f) + (1 - p) * Math.log(1 - f), CO = K.lazy(() => { const r = K.rng(77); return Array.from({ length: 200 }, () => Array.from({ length: 200 }, () => r())); }), last = {};
  const play = (s, n) => { const key = [s.f, s.p, s.b, n].join(); if (last.key !== key) { last.key = key; last.a = CO().map(c => { let m = 1, low = 1; const p = [1]; for (let i = 0; i < n; i++) { m *= c[i] < s.p ? 1 + s.b * s.f / 100 : 1 - s.f / 100; low = Math.min(low, m); p.push(m); } return { m, low, p }; }); } return last.a; };
  const mid = a => K.median(a.map(q => q.m)), half = a => a.filter(q => q.low <= .5).length / 2;
  const kelly = {
    id: '7.3', title: 'A good bet can ruin you', word: 'Bet size and the Kelly rule', fee: 3000,
    plain: 'Having a good bet is not enough. Bet too much of your money each time and you go broke anyway. There is a best size, and going over it hurts more than staying under it.',
    formula: 'best share = chance of winning − chance of losing ÷ payout', real: 'Found by John Kelly at Bell Labs in 1956. Careful traders bet half of it or less, because nobody knows their true chances exactly.',
    py: 'win = 0.6\nfor share in [0.05, 0.2, 0.4, 0.8]:\n    money = 100\n    for i in range(100):\n        if i % 5 < 3:\n            money = money * (1 + share)\n        else:\n            money = money * (1 - share)\n    print("bet", share, "ends with", round(money, 2))',
    init: () => ({ f: 50, p: .6, b: 1, n: 0, t: 1, cur: 0, big: 100 }), ctl: { f: { label: 'Share of money on each bet', min: 1, max: 99, step: 1, f: v => K.pc(v) } },
    read: s => s.n && !s.cur ? (a => [['Middle trader ends with', '₹' + (mid(a) * 100 < 1 ? 'less than 1' : K.num(mid(a) * 100))], ['Lost half at some point', K.pc(half(a))]])(play(s, s.big)) : [],
    draw(s, g) {
      if (s.cur) { const F = P.frame(g, { x: [0, 80], y: [-.06, .03], xl: 'share of money on each bet, %', yl: 'growth per bet', yt: [-.04, -.02, 0, .02], yf: v => K.pc(v * 100, 0) }), a = []; for (let f = 0; f <= 80; f++) { const y = G2(f / 100, s.p, s.b); if (y < -.06) break; a.push([F.X(f), F.Y(y)]); } const y = K.clamp(G2(s.f / 100, s.p, s.b), -.06, .03); return F.s + P.line(F.L, F.Y(0), F.R, F.Y(0), 'k dash') + P.path(a, 'b wide') + P.line(F.X(Math.min(80, s.f)), F.M, F.X(Math.min(80, s.f)), F.Y(y), 'r dash') + P.dot(F.X(Math.min(80, s.f)), F.Y(y), 9, 'fr') + P.text(F.R, F.Y(0) - 8, 'grows', 'hand gt', 'end') + P.text(F.R, F.Y(0) + 22, 'shrinks', 'hand rt', 'end'); }
      const lg = v => Math.log10(K.clamp(v * 100, .1, 1e6)), F = P.frame(g, { x: [0, s.big], y: [-1, 6], xl: 'bets made', yl: 'money, starting from ₹100', yt: [0, 2, 4, 6], yf: v => ({ 0: '₹1', 2: '₹100', 4: '10k', 6: '10 lakh' })[v], left: 58 }); let o = F.s + P.line(F.L, F.Y(2), F.R, F.Y(2), 'k dash');
      if (s.n) { const a = play(s, s.big), n = Math.ceil(s.big * s.t) + 1, m = mid(a); a.slice(0, 45).forEach(q => o += P.path(q.p.slice(0, n).map((v, i) => [F.X(i), F.Y(lg(v))]), (q.low <= .5 ? 'r' : 'b') + ' hair')); if (s.t >= 1) o += P.dot(F.R, F.Y(lg(m)), 8, 'fk') + P.text(F.R - 10, F.Y(lg(m)) - 12, 'middle trader', 'hand', 'end'); }
      return o;
    },
    beats: [
      ['v', 'Your bank is too timid, Mrs D’Souza. I have a bet for you. You win 60 times in 100. Win, and you gain what you staked. Lose, and you lose it. A gift! Bet big.'],
      ['m', 'It really is a good bet. The only question is how much of the bank’s money to put on each round. There will be 100 rounds.'],
      { ask: 'What share of the money would you put on every bet?', show: ['f'], btn: 'Play 100 rounds', ms: 1800, on: { n: 1 } },
      ['m', s => { const m = mid(play(s, 100)) * 100; return s.f > 40 ? `The middle trader started with ₹100 and ended with ${m < 1 ? 'less than ₹1' : K.rs(m)}. On a winning bet! You were right most of the time, and still broke.` : `The middle trader turned ₹100 into ${K.rs(m)}. You were careful with a good bet. That is rarer than you think.`; }],
      ['m', 'Why? Remember Mr Bose. Returns multiply. At 50%, one win and one loss gives 1.5 × 0.5 = 0.75. You are down a quarter after being right half the time.', { f: 50 }],
      ['m', 'Here is the growth for every bet size. It climbs, peaks at 20%, and falls. Beyond about 39% a winning bet becomes a losing plan.', { cur: 1, f: 20 }],
      { ask: 'Slide along the hill. Notice what happens on the far side.', show: ['f'], btn: 'I see it', free: 1 },
      ['m', 'The peak has a rule: chance of winning, minus chance of losing divided by the payout. 0.6 − 0.4 ÷ 1 = 0.2. Even at the peak the ride is terrible. So careful people bet half of that.', { f: 20 }],
      { name: 1 },
      ['v', 'A new bet. It wins only 4 times in 10, but it pays double your stake. 200 rounds. Put in 40% each time, I insist.', { cur: 0, p: .4, b: 2, n: 0, big: 200, f: 40 }],
      ['c', 'I want the middle outcome to at least double. And no more than 25 in 100 chance that we ever lose half.'],
      { ask: 'Choose the share for each bet.', show: ['f'], btn: 'Show your working', sol: { f: 5 }, ms: 1000,
        work: s => { const a = play(s, 200), m = mid(a), h = half(a); return [['Best share: 0.4 − 0.6 ÷ 2 = 0.10, so 10% is the peak', true], [`At ${s.f}%, the middle trader ends with ${m > .01 ? K.rs(m * 100) : 'almost nothing'}   (needs ₹200)`, m >= 2], [`Ever lost half: ${K.num(h)} in 100   (limit 25)`, h <= 25]]; },
        after: s => { s.n = 1; }, fail: s => { s.n = 1; },
        no: s => s.f > 7 ? 'A bold hand! I like it. Half your bank might not.' : 'At that speed you will double by the next century.',
        hints: ['Use the rule: 0.4 − 0.6 ÷ 2.', 'The peak is 10%. The ride at the peak is still rough. Take about half.', 'I have set 5%.'] },
      ['m', 'So the desk may take your bet, Vikram. At five per cent, not forty.'],
      ['v', 'You know what your problem is? You always count.'],
    ]
  };
  CASES.push({ n: 7, title: 'The calm desk', week: 'Risk management', who: 'anita', name: 'Mrs D’Souza', job: 'co-op bank manager', blurb: 'The trading desk never has a bad week. That is what worries her.', scenes: [vr, tail, kelly] });
}

{ /* ================= CASE 8: Python and the fund that never loses ================= */
  const fix = (a, m, s) => { const p = K.mean(a), q = K.sd(a); return a.map(x => +((x - p) / q * s + m).toFixed(1)); };
  const market = fix((() => { const r = K.rng(40); return Array.from({ length: 48 }, () => K.gauss(r)); })(), 1, 4), fund = fix((() => { const r = K.rng(8); return Array.from({ length: 48 }, () => K.clamp(K.gauss(r), -1.6, 1.8)); })(), 1, .3); fund[29] = -.1;
  const vars = () => ({ fund: [...fund], market: [...market] });
  const bars = (s, g) => { const F = P.frame(g, { x: [0, 48], y: [-10, 11], xf: null, yt: [-10, 0, 10], yf: v => v + '%', bottom: 8, top: 24 }), w = (F.R - F.L) / 48; return F.s + market.map((v, i) => P.box(F.X(i), F.Y(Math.max(0, v)), w * .8, Math.abs(F.Y(v) - F.Y(0)), 'fb soft')).join('') + P.path(fund.map((v, i) => [F.X(i) + w * .4, F.Y(v)]), 'r wide') + P.text(F.L + 4, 15, 'market, month by month', 'hand bt', 'start') + P.text(F.R, 15, 'Evergreen', 'hand rt', 'end'); };
  const near = (a, b, e = .006) => typeof a === 'number' && Math.abs(a - b) < e, call = (s, n, d) => { const r = Py.run(s.src + `\n__r = ${n}(__d)`, 7, { ...vars(), __d: d }); return r.ok ? r.env.__r : null; };
  const code = { code: 1, h: () => 170, ctl: {} };

  const A1 = '# Farida\'s five fares, from your first case\nfares = [100, 100, 100, 100, 400]\n\ntotal = sum(fares)\naverage = total / ?\n\nprint(average)', A2 = '# fund and market are ready to use:\n# 48 monthly returns each, in percent\n\ndef average(data):\n    return ?\n\nprint("Evergreen", average(fund))\nprint("Market", average(market))';
  const py1 = {
    ...code, id: '8.1', title: 'Too many numbers for a pencil', word: 'Lists and functions', fee: 3200,
    plain: 'A list holds many numbers under one name. A function is a recipe you write once and use on any list. Together they do in a second what a pencil does in a day.',
    formula: 'def average(data): return sum(data) / len(data)', real: 'Python is the common language of quant teams. Most of the work is exactly this: load a list of numbers, and ask it simple questions.',
    py: 'def average(data):\n    return sum(data) / len(data)\n\nprint(average([100, 100, 100, 100, 400]))\nprint(average(fund), average(market))',
    init: () => ({ src: A1, plot: 1 }), draw: bars,
    beats: [
      ['c', 'It is me, Bose. After the brochure I warned everyone in my building about Malhotra Growth. So he sold them Evergreen instead. 1% a month, every month. My neighbours have put in their gratuity. Is it safe?'],
      ['m', 'The red line is Evergreen. The blue bars are the share market it says it invests in. 48 months, two lists, 96 numbers. We will not do this with a pencil. Today you learn Python.'],
      { ask: 'Run this code. Python will complain about the ?. Replace it, and run again.', btn: 'Run', chips: ['len(fares)', 'sum(fares)', '5'], sol: { src: A1.replace('?', 'len(fares)') },
        work: s => [['average is 160', near(s.env?.average, 160)]], no: () => 'Your computer is confused already?', who: 'm', noM: s => s.err ? `Read what it says: line ${s.line}. “${s.err}” An error is not a scolding. It is Python telling you where to look.` : `It printed ${s.out.join(', ') || 'nothing'}. We know the answer is 160. An average is the total divided by how many.`,
        hints: ['An average is the total ÷ how many. The total is there already.', 'len(fares) counts the items in the list. It is short for length.', 'I have put len(fares) in the gap. Press Run.'] },
      ['m', 'You just wrote Python. Read it like a sentence. “fares = [ … ]” puts five numbers in a box and writes “fares” on the box. The = sign means “put this in there”.', { src: 'fares = [100, 100, 100, 100, 400]\nprint(fares)', run: 1 }],
      ['m', 'sum adds up a list and len counts it. print shows you something. That is half of what you need for finance.', { src: 'fares = [100, 100, 100, 100, 400]\nprint(sum(fares))\nprint(len(fares))\nprint(sum(fares) / len(fares))', run: 1 }],
      ['m', 'You will need the average again and again. So write the recipe once, with def, and give it a name. The lines inside start with four spaces. “return” hands back the answer.', { src: 'def average(data):\n    return sum(data) / len(data)\n\nprint(average([100, 100, 100, 100, 400]))\nprint(average([140, 150, 160, 170, 180]))', run: 1 }],
      { name: 1 },
      ['v', 'Evergreen and the market. Compare them, please. I have nothing to hide.', { src: A2, out: null }],
      { ask: 'Finish the recipe. It must work for any list called data.', btn: 'Run', chips: ['sum(data)', ' / ', 'len(data)'], sol: { src: A2.replace('?', 'sum(data) / len(data)') },
        work: s => { const a = call(s, 'average', fund), b = call(s, 'average', market); return [[`Evergreen: ${a == null ? 'no answer yet' : K.num(a, 2) + '% a month'}`, near(a, K.mean(fund))], [`Market: ${b == null ? 'no answer yet' : K.num(b, 2) + '% a month'}`, near(b, K.mean(market))]]; },
        no: () => 'Shall I lend you a programmer?', noM: s => s.err ? `Line ${s.line}: “${s.err}”` : 'It runs, but the answer is not an average. Which two things do you divide?',
        hints: ['The same recipe as before, but now the list is called data.', 'Total of data, divided by the length of data.', 'I have written sum(data) / len(data). Press Run.'] },
      ['v', 'You see? About 1% a month, both of them. The same average. So what is your complaint?'],
      ['m', 'You have known what is wrong with that sentence since your very first case.'],
    ]
  };

  const B1 = 'def swing(data):\n    avg = sum(data) / len(data)\n    total = 0\n    for x in data:\n        gap = x - avg\n        total = total + gap\n    return total / len(data)\n\nprint("Evergreen", round(swing(fund), 3))\nprint("Market", round(swing(market), 3))',
    B2 = 'def swing(data):\n    avg = sum(data) / len(data)\n    total = 0\n    for x in data:\n        gap = x - avg\n        total = total + gap ** ?\n    square = total / len(data)\n    return square ** ?\n\ndef score(data):\n    avg = sum(data) / len(data)\n    return (avg - 0.5) / swing(data)\n\nprint(swing(fund), score(fund))\nprint(swing(market), score(market))';
  const py2 = {
    ...code, id: '8.2', title: 'The swing machine', word: 'Loops', fee: 3500,
    plain: 'A loop walks through a list and does the same small job for each item. “for x in data” means: take each number in turn, call it x, and do the lines below.',
    formula: 'for x in data:  total = total + (x − avg) ** 2', real: 'Quants compute swing, Sharpe and correlation for thousands of shares every day with loops, or with libraries such as NumPy that hide the loop.',
    py: 'def swing(data):\n    avg = sum(data) / len(data)\n    total = 0\n    for x in data:\n        gap = x - avg\n        total = total + gap ** 2\n    square = total / len(data)\n    return square ** 0.5\n\nprint("Evergreen", round(swing(fund), 2))\nprint("Market", round(swing(market), 2))',
    init: () => ({ src: B1, plot: 1 }), draw: bars,
    beats: [
      ['m', 'Same average. So we ask the second question: how far do the months land from the average? You know the recipe. Now teach it to Python with a loop.'],
      ['m', 'Look at “for x in data”. Python takes the first number and calls it x, runs the inside lines, then takes the next number. 48 times, without getting bored.'],
      { ask: 'Run this first version. Something will look wrong with both answers.', btn: 'Run', free: 1, run: 1 },
      ['m', 'Zero and zero. Remember Farida’s night rides? Distances above and below cancel out. That is why we square them. In Python, ** means “to the power of”. So ** 2 squares a number.', { run: 1 }],
      ['m', 'And at the end we undo the squaring. A square root is the power one half, so ** 0.5. That is the whole trick, the same four steps you did by hand.', { src: 'print(5 ** 2)\nprint(25 ** 0.5)\nprint((-60) ** 2)\nprint(14400 ** 0.5)', run: 1 }],
      { name: 1 },
      ['m', 'Now both gaps. I also added score. It is the Sharpe ratio from Mr Bose’s case: the extra return above a safe 0.5% a month, divided by the swing.', { src: B2, out: null }],
      { ask: 'Fill both gaps: square the distance, then undo it at the end.', btn: 'Run', chips: ['2', '0.5'], sol: { src: B2.replace('?', '2').replace('?', '0.5') },
        work: s => { const a = call(s, 'swing', fund), b = call(s, 'swing', market), t = x => x == null || typeof x !== 'number' ? 'no answer yet' : K.num(x, 2) + '% a month'; return [[`Evergreen: swing ${t(a)}${a ? `, score ${K.num((K.mean(fund) - .5) / a, 2)}` : ''}`, near(a, K.sd(fund))], [`Market: swing ${t(b)}${b ? `, score ${K.num((K.mean(market) - .5) / b, 2)}` : ''}`, near(b, K.sd(market))]]; },
        no: () => 'Take your time. My lawyers charge by the hour too.', noM: s => s.err ? `Line ${s.line}: “${s.err}”` : 'It runs, but the swing is wrong. The first gap squares. The second one undoes the square.',
        hints: ['Two gaps. The first squares the distance. The second takes the square root.', 'Square is ** 2. Square root is ** 0.5.', 'I have filled 2 and 0.5. Press Run.'] },
      ['m', s => `Evergreen says it buys the same shares as the market. The market swings ${K.num(K.sd(market), 1)}% a month. Evergreen swings ${K.num(K.sd(fund), 1)}%. It rides the same bus and never feels a bump.`],
      ['v', 'Because we are better drivers. Is it a crime to be good?'],
      ['m', 'No. So let us find out exactly how good you would have to be.'],
    ]
  };

  const C1 = 'down = 0\nfor x in market:\n    if x < 0:\n        down = down + 1\n\nprint("months that lost money:", down)',
    C2 = 'import random\n\nlucky = 0\nfor life in range(1000):\n    down = 0\n    for month in range(48):\n        x = random.gauss(?, ?)\n        if x < 0:\n            down = down + 1\n    if down <= 1:\n        lucky = lucky + 1\n\nprint("as calm as Evergreen:", lucky, "of 1000")',
    dm = market.filter(x => x < 0).length;
  const py3 = {
    ...code, id: '8.3', title: 'One thousand honest funds', word: 'Testing a claim by simulation', fee: 6000,
    plain: 'To test a claim, build a world where the claim is honest and run it many times. Then see how often it produces what you were shown. If the answer is never, the claim is in trouble.',
    formula: 'how surprising = times it happened by luck ÷ times you tried', real: 'In 1999 an analyst named Harry Markopolos was shown a fund that almost never lost. He tried to rebuild its returns with honest maths and could not. It was Bernie Madoff’s. It collapsed in 2008.',
    py: C2.replace('?', '1').replace('?', '4'),
    init: () => ({ src: C1, plot: 1 }), draw: bars,
    beats: [
      ['c', 'All my neighbours are outside. Mr Malhotra is here too. He brought two lawyers.'],
      ['m', 'Good. They can watch. First a simple count. How many months lost money? This code counts for the market. “if” runs the inside line only when the test is true.'],
      { ask: 'Run it for market. Then change market to fund, and run it again.', btn: 'Run', chips: ['market', 'fund'], sol: { src: C1.replace('market', 'fund') },
        work: s => [['Count the losing months of fund', near(s.env?.down, 1)]], noM: s => s.err ? `Line ${s.line}: “${s.err}”` : `The market lost money in ${dm} of 48 months. Now change the word market to fund, and run it again.`, no: () => '',
        hints: ['Look at line 2. It says which list to walk through.', 'Change “in market” to “in fund”.', 'I have changed it. Press Run.'] },
      ['m', s => `The market lost money in ${dm} of 48 months. Evergreen lost in 1, and only by 0.1%. He says that is skill. I say, let us see what luck can do.`],
      ['m', 'random.gauss(average, swing) makes one random month. With an average of 1 and a swing of 4, it behaves like the market. Run it a few times and you see the bumps.', { src: 'import random\n\nfor month in range(8):\n    print(round(random.gauss(1, 4), 1))', run: 1 }],
      ['m', 'So one honest fund is 48 of those months. And one honest fund is an anecdote, so we make a thousand, the way we made a thousand Imrans. Then count how many are as calm as Evergreen.'],
      { name: 1 },
      ['v', 'You have nothing. Calm is not a crime.', { src: C2, out: null }],
      { ask: 'Give the honest funds the market’s average, 1, and its swing, 4.', btn: 'Run', chips: ['1', '4', ', '], sol: { src: C2.replace('?', '1').replace('?', '4') },
        work: s => { const L = s.env?.lucky, m = /gauss\(\s*1(\.0)?\s*,\s*4(\.0)?\s*\)/.test(s.src); return [['Honest funds: average 1, swing 4', m], [`As calm as Evergreen: ${typeof L === 'number' ? `${L} of 1,000` : 'not counted yet'}`, m && L === 0]]; },
        no: () => 'Perhaps the computer is on my side.', noM: s => s.err ? `Line ${s.line}: “${s.err}”` : 'The honest funds must look like the market. Average first, then swing: 1, 4.',
        hints: ['Two numbers go inside gauss, with a comma between. Average first, then swing.', 'The market has an average of 1 and a swing of 4.', 'I have written random.gauss(1, 4). Press Run.'] },
      ['m', 'None. A thousand honest funds, and not one was as calm as yours. We ran the market. We gave you every bit of luck there is.'],
      ['m', 'This does not prove where the money went. Numbers alone cannot do that. But it proves the story cannot be true. That is enough for the regulator to open the books.'],
      ['v', '…I would like to speak to my lawyers.'],
      ['c', 'Two weeks later they opened the books. There were no shares. New savers’ money had been paying the old ones. My neighbours are getting most of theirs back.'],
      ['m', 'You walked in here not knowing what an average was. Look at the door on your way out. I had it repainted.'],
    ]
  };
  CASES.push({ n: 8, title: 'The fund that never loses', week: 'Python', who: 'bose', name: 'Mr Bose', job: 'and nine hundred neighbours', blurb: 'One per cent a month, every month. Everyone is delighted except Meera.', scenes: [py1, py2, py3], data: vars });
}
if (typeof module !== 'undefined') module.exports = { CASES };
