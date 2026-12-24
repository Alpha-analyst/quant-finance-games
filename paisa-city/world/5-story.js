/* Paisa City world, part 5: the story. Jobs, the garage, shops you can own and the loan.
   Every job lets you play one finance idea first and names it afterwards. */
{
const G = W.g, D = G.D, $ = q => document.querySelector(q), clamp = W.clamp, rs = G.rupee, pick = W.pick;
const dot2 = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), rnd = (a, b) => a + Math.random() * (b - a), gauss = () => Math.sqrt(-2 * Math.log(Math.random() || 1e-9)) * Math.cos(6.2832 * Math.random());
/* a stop beside street row j, d metres past avenue i; side n or s of the street */
const at = (j, i, d, side) => { const s = side === 'n' ? -1 : 1, x = W.xs[i] + d, z = W.zs[j]; return { x, z: z + s * 5.4, sx: x, sz: z + s * 9.9, h: s < 0 ? 0 : Math.PI, st: W.streetsH[j] }; };
const DIDI = { w: 1, av: 9, tint: [1.05, .75, .5], s: .95, o: 0 }, HAL = { av: 7, tint: [1, 1, 1], s: 1, o: 5 }, GHOSH = { av: 5, tint: [1, 1, 1], s: .95, o: 9 };

/* ---------- running a job: each one is a script that waits for things to happen ---------- */
let run = null, picked = null, props = [], circle = null, label = '', press = null, skip = null, shown = {};
const S = W.story = { busy: false };
const obj = (a = '', b = '') => { if (shown.a !== a || shown.b !== b) { shown = { a, b }; $('#obj').hidden = !a; $('#obj b').textContent = a; $('#obj span').textContent = b; } };
const fail = m => { throw { fail: m }; };
const wait = t => dt => (t -= dt) <= 0 ? true : undefined;
const until = f => dt => f(dt) || undefined;
const talk = lines => { let i = -1, t = 0; obj('Listen', G.touch ? 'Tap here to skip' : 'E to skip'); skip = () => { t = 0; }; return dt => { t -= dt; if (t > 0) return; if (++i >= lines.length) { skip = null; obj(); return true; } const [who, text] = lines[i]; t = Math.min(6.5, 1.5 + text.length * .052); G.say(who, text, t + .1); }; };
const goTo = (p, name, o = {}) => { G.goal = { x: p.x, z: p.z, name, big: o.big }; const r = o.r || 6; return dt => { if (o.each) o.each(dt); const q = G.pos; if (dot2(q, p) < (G.me.foot ? 4.5 : r) && (o.fly || (q.speed || 0) < 1.6)) { G.goal = null; return true; } }; };
const ask = (title, text, opts, cls = '') => { let got; const e = $('#ask'); e.className = cls; e.innerHTML = ''; const box = document.createElement('div'), h = document.createElement('h2'); h.textContent = title; box.append(h); for (const t of [].concat(text)) { const p = document.createElement('p'); p.innerHTML = t; box.append(p); } const row = document.createElement('div'); row.className = 'opts'; opts.forEach((t, i) => { const b = document.createElement('button'), [a, c] = [].concat(t); b.innerHTML = `<b>${a}</b>${c ? `<span>${c}</span>` : ''}`; b.onclick = () => { got = i; e.hidden = true; W.pause(false); $('#gl').focus({ preventScroll: true }); if (S.after) { const f = S.after; S.after = null; f(i); } }; row.append(b); }); box.append(row); e.append(box); e.hidden = false; G.release(); W.pause(true); row.firstChild.focus({ preventScroll: true }); return () => got; };
const clear = () => { G.goal = null; props = []; circle = null; label = ''; press = skip = null; G.actors = []; obj(); if (G.heat > 0 || G.cops.length) { G.heat = 0; G.cops = []; } };
const next = v => { const r = run.gen.next(v); if (r.done) win(r.value); else run.wait = r.value; };
const win = (o = {}) => { const j = run.job, first = !D.done.includes(j.id), pay = Math.round((o.pay ?? j.pay) * (first || o.raw ? 1 : .5)); clear(); run = null; S.busy = false; D.cash = Math.max(0, D.cash + pay); if (first) D.done.push(j.id); picked = null; if (first && j.prize) j.prize(); G.save(); G.hud(true); G.sfx.cash(); const n = JOBS.find(q => !D.done.includes(q.id)); ask(o.title || 'Job done', [pay >= 0 ? `<span class="pay">+${rs(pay)}</span>` : `<span class="pay bad">${rs(pay)}</span>`, ...(o.text || []), `<b>${j.idea}.</b> ${j.lesson}`], ['Back to the street']); if (first && n) S.after = () => G.toast('New job', `${n.name}. Follow the purple ring on your map.`, 7); };
const lose = m => { const j = run.job; clear(); run = null; S.busy = false; picked = j.id; ask('Job failed', [m, 'No fine. Go back to the purple ring to try again.'], ['Back to the street']); };
const begin = j => { if (run || G.ride) return; if (j.car && (G.me.foot || !G.car.mine)) { G.toast('Bring one of your own cars', 'Your phone can send it to you, in the Garage tab.', 4); return; } run = { job: j, t: 0, bumps: 0 }; S.busy = true; G.goal = null; G.sfx.door(); run.gen = j.go(); try { next(); } catch (e) { if (e.fail) lose(e.fail); else throw e; } };
S.tick = dt => { if (!run) return; run.t += dt; try { if (run.each) run.each(dt); const v = run.wait(dt); if (v !== undefined && run) next(v); } catch (e) { if (e && e.fail) lose(e.fail); else throw e; } };
S.stop = () => { if (run) { run = null; S.busy = false; clear(); } };
S.bump = v => { if (run) { run.bumps++; if (run.hit) run.hit(v); } };
S.bust = () => { if (!run || !run.caught) return false; run.caught(); return true; };

/* ---------- the jobs ---------- */
const riders = ['Farida', 'Mr Iyer', 'Nisha', 'Captain Das', 'Joseph', 'Mitali'];
const spread = a => W.spread(a);
const JOBS = [
  { id: 'shift', wk: 'Week 1', name: 'First shift', who: 'Rina', L: DIDI, p: at(2, 3, 28, 's'), pay: 300, car: 1, tag: 'Three quick passengers', idea: 'Average and swing',
    lesson: 'The average says what a ride usually pays. The swing, called standard deviation, says how far a normal ride lands from it. You need both to know what a day will bring.',
    prize() { D.debt = 15000; },
    *go() {
      yield talk([['Rina', 'You have your uncle’s taxi now. You also have his loan: ₹15,000, owed to Haldar.'], ['Rina', 'So work. Three passengers, quick as you can. Write down every fare.']]);
      const f = []; for (let k = 0; k < 3; k++) {
        const a = G.spotAway(G.pos.x, G.pos.z, 50, 150), who = riders[(k + Math.floor(Math.random() * 6)) % 6], m = { L: W.look(), x: a.sx, z: a.sz, h: a.h, o: { wave: 1 } }; props.push(m); obj(`Passenger ${k + 1} of 3`, `Stop beside ${who}`); yield goTo(a, who); props = []; G.sfx.door();
        const b = G.spotAway(a.x, a.z, 110, 230), t0 = run.t; G.say(who, pick([`${b.st}. I am late!`, `${b.st}, please, and mind the potholes.`, `Quick, to ${b.st}!`]), 3.5); obj(`Passenger ${k + 1} of 3`, `Drop ${who} at ${b.st}`); yield goTo(b, b.st);
        const fare = Math.round([70, 170, 105][k] + rnd(-12, 12) + Math.max(0, 40 - (run.t - t0)) * 1.2); f.push(fare); G.sfx.cash(); G.toast(`${rs(fare)} from ${who}`, f.length > 1 ? `Average ${rs(spread(f).m)}. Usual swing ${rs(spread(f).sd)}.` : 'One fare tells you very little. Get another.', 4); D.cash += fare; yield wait(.6);
      }
      const s = spread(f); return { text: [`Your fares were ${f.map(rs).join(', ')}. The average is ${rs(s.m)} and the usual swing is ${rs(s.sd)}.`] };
    } },
  { id: 'parcels', wk: 'Week 1', name: 'Umbrella run', who: 'Rina', L: DIDI, p: at(4, 2, 35, 'n'), pay: 0, car: 1, tag: 'Ten parcels against the clock', idea: 'The law of large numbers',
    lesson: 'With ten tries, luck still shows. With thousands, the average settles where the odds say. Casinos and insurers live on that.',
    *go() {
      G.weather(1); yield talk([['Rina', 'Rain! Everyone wants umbrellas. Ten doors, no stopping, throw them as you pass.'], ['Rina', 'About six in ten people will pay ₹100. The rest will hide.']]);
      let left = 170, got = 0, p = G.pos, ang = rnd(0, 6.28); run.each = dt => { left -= dt; if (left <= 0) fail('Out of time. Half the umbrellas are still in your boot.'); };
      for (let k = 0; k < 10; k++) { const a = G.spotAway(p.x, p.z, 40, 95); obj(`Parcel ${k + 1} of 10`, ''); yield goTo(a, a.st, { fly: 1, r: 8, big: 1, each: () => obj(`Parcel ${k + 1} of 10`, `${Math.ceil(left)} s left${k ? ` · ${got} of ${k} paid, average ${rs(got * 100 / k)}` : ''}`) }); const paid = Math.random() < .6; if (paid) { got++; G.sfx.cash(); } else G.sfx.door(); G.toast(paid ? '+₹100' : 'Nobody paid', '', 1.6); p = a; }
      let n = 0; for (let i = 0; i < 5000; i++) if (Math.random() < .6) n++; const bonus = Math.round(left * 4);
      return { pay: got * 100 + bonus, raw: 1, text: [`${got} of 10 paid, so you made ${rs(got * 10)} a door. Your speed earned another ${rs(bonus)}.`, `I ran the same street 5,000 times on a computer just now. It came to ${rs(n * 100 / 5000)} a door, very near the ₹60 the odds promise.`] };
    } },
  { id: 'eggs', wk: 'Week 2', name: 'A dozen eggs, times ten', who: 'Mr Saha', L: { av: 6, tint: [1, 1, 1], s: 1, o: 2 }, p: at(3, 1, 49, 's'), pay: 0, car: 1, tag: 'Fast but smooth', idea: 'Return for each bump',
    lesson: 'Two drivers can earn the same, but the smoother one is worth more. Investors divide the extra return by the bumps. That is the Sharpe ratio.',
    *go() {
      yield talk([['Mr Saha', 'One hundred and twenty eggs for the Kitchen of Risk. Brake late and they fly. Turn hard and they fly.'], ['Mr Saha', 'I pay for eggs, not for excuses. And the cook will not wait.']]);
      let eggs = 120, left = 80, n = 0, sum = 0, was = null; const pl = G.PLACES.kitchen; run.hit = v => { eggs = Math.max(0, eggs - Math.round(Math.min(26, v * 2.2))); G.toast(`${eggs} eggs left`, 'That was a hard knock.', 2); };
      run.each = dt => { left -= dt; const c = G.car; if (was !== null && dt > .004) { const a = Math.hypot((c.vx - was[0]) / dt, (c.vz - was[1]) / dt); if (a < 60) { sum += Math.min(a, 25) * dt; n += dt; const over = a - 11.8; if (over > 0) { run.cr = (run.cr || 0) + over * dt * 2; while (run.cr > 1) { run.cr--; eggs = Math.max(0, eggs - 1); } } } } was = [c.vx, c.vz]; if (eggs <= 0) fail('Every egg is broken. The car smells of omelette.'); if (left <= 0) fail('Too slow. The cook bought eggs next door.'); obj(`${eggs} eggs`, `${Math.ceil(left)} s left`); };
      yield goTo({ x: pl.x, z: pl.z }, 'Kitchen of Risk'); const pay = eggs * 6, bump = sum / Math.max(1, n);
      return { pay, text: [`${eggs} of 120 eggs arrived. You earned ${rs(pay)} with an average shake of ${bump.toFixed(1)}, so ${rs(pay / Math.max(.5, bump))} for each point of shaking.`, eggs < 85 ? 'Brake earlier and turn wider next time, and that last number goes up.' : 'That is a very smooth drive.'] };
    } },
  { id: 'shops', wk: 'Week 3', name: 'Umbrellas and ice cream', who: 'Nisha', L: { w: 1, av: 12, tint: [1, 1, 1], s: .95, o: 7 }, p: at(4, 3, 63, 's'), pay: 150, car: 1, tag: 'Three days, two shops, one sky', idea: 'Diversification',
    lesson: 'Each shop alone is a gamble on the weather. Half in each earns the same on average with almost no swing, because one is up when the other is down. It would not work with two umbrella shops.',
    *go() {
      yield talk([['Nisha', 'My family has two shops. Umbrellas on River Strand, ice cream on Lamp Lane.'], ['Nisha', 'I give you ₹600 of stock each morning. You decide which shop gets it.']]);
      const U = at(2, 1, 35, 'n'), I = at(5, 3, 35, 's'), tot = []; let half = 0;
      for (let d = 1; d <= 3; d++) {
        const k = yield ask(`Day ${d}: where does the stock go?`, ['In rain, umbrellas gain 60% and ice cream loses 30%. In sun it is the other way round. Rain and sun are equally likely, and nobody knows which is coming.', tot.length ? `So far: ${tot.map(v => (v > 0 ? '+' : '−') + '₹' + Math.abs(v)).join(', ')}.` : ''].filter(Boolean), [['All umbrellas', 'One stop'], ['All ice cream', 'One stop'], ['Half in each', 'Two stops']]);
        { const w = G.spotAway(G.pos.x, G.pos.z, 50, 120); obj(`Day ${d} of 3`, 'Collect today’s stock'); yield goTo(w, 'Stock van'); G.sfx.door(); }
        const stops = k === 0 ? [U] : k === 1 ? [I] : dot2(G.pos, U) < dot2(G.pos, I) ? [U, I] : [I, U]; for (const s of stops) { obj(`Day ${d} of 3`, `Deliver to the ${s === U ? 'umbrella' : 'ice cream'} shop`); yield goTo(s, s === U ? 'Umbrella shop' : 'Ice cream shop'); G.sfx.door(); }
        const wet = Math.random() < .5, u = wet ? .6 : -.3, i = wet ? -.3 : .6, g = Math.round(600 * (k === 0 ? u : k === 1 ? i : (u + i) / 2)); tot.push(g); half += 90; G.weather(wet); G.say('Nisha', wet ? 'Rain today!' : 'Sun today!', 3); G.toast(`${g > 0 ? '+' : '−'}₹${Math.abs(g)}`, wet ? 'Rain. Umbrellas sold out.' : 'Sun. Ice cream sold out.', 4); if (g > 0) G.sfx.cash(); yield wait(3.4);
      }
      const T = tot.reduce((a, b) => a + b, 0); return { pay: Math.max(0, T) + 150, raw: 1, text: [`Your three days made ${rs(T)}${T < 0 ? '. Nisha covers the loss and still pays you ₹150' : ', plus ₹150 for driving'}. Half in each shop would have made exactly ${rs(half)}, whatever the sky did.`] };
    } },
  { id: 'tail', wk: 'Week 4', name: 'Follow the black car', who: 'Inspector Roy', L: { av: 8, tint: [1, 1, 1], s: 1, o: 3 }, p: at(5, 4, 49, 'n'), pay: 700, car: 1, tag: 'Stay close, but not too close', idea: 'Following a trend',
    lesson: 'Follow too closely and every twitch throws you. Follow too far back and you find out about each turn too late. A moving average has the same problem: a short one is jumpy, a long one is slow.',
    *go() {
      yield talk([['Inspector Roy', 'A black car belongs to Haldar’s bookkeeper. I want to know where it goes.'], ['Inspector Roy', 'Between 12 and 70 metres. Nearer and he sees you. Further and you lose him.']]);
      const p = G.pos, e = G.snap(p.x, p.z), A = W.np(e.a), B = W.np(e.b), L = Math.hypot(B.x - A.x, B.z - A.z), dx = (B.x - A.x) / L, dz = (B.z - A.z) / L, x = clamp(e.x + dx * 30, Math.min(A.x, B.x), Math.max(A.x, B.x)), z = clamp(e.z + dz * 30, Math.min(A.z, B.z), Math.max(A.z, B.z)); let path = [[x, z]], q = { x, z }; for (let k = 0; k < 5; k++) { const s = G.spotAway(q.x, q.z, 160, 420), r = W.route(q.x, q.z, s.x, s.z); path = path.concat(k ? r.slice(1, -1) : r.slice(1, -1)); q = { x: r[r.length - 2][0], z: r[r.length - 2][1] }; }
      const c = W.newCar('sedan', '#0c0d0f', x, z, Math.atan2(path[1][0] - x, path[1][1] - z), { path, vmax: 11.5, corner: 7, dot: '#ff5a4a' }); G.actors = [c]; let held = 0, near = 0, far = 0; const need = 75;
      yield until(dt => { const d = dot2(G.pos, c); near = d < 12 ? near + dt : Math.max(0, near - dt); far = d > 70 ? far + dt : Math.max(0, far - dt * 2); if (d >= 12 && d <= 70) held += dt; c.vmax = (11.5 + 3 * Math.sin(G.t * .35)) * clamp(1.75 - d / 52, .45, 1); if ((c.hits || 0) > 0 || near > 6) fail('He saw you in his mirror and drove off.'); if (far > 12) fail('You lost him in the traffic.'); obj(`Gap ${Math.round(d)} m`, near > .3 ? 'Too close! Drop back.' : far > .3 ? 'Too far! Catch up.' : `Hold it for ${Math.ceil(need - held)} s`); return held >= need; });
      G.say('Inspector Roy', 'Got the address. Well driven.', 4); return { text: ['You kept him in sight for 75 seconds and he never knew.'] };
    } },
  { id: 'walker', wk: 'Week 5', name: 'Old Mr Ghosh is missing', who: 'Mitali', L: { w: 1, av: 13, tint: [1, 1, 1], s: .95, o: 1 }, p: at(4, 5, 35, 's'), pay: 750, car: 1, tag: 'Search a circle that keeps growing', idea: 'The random walk',
    lesson: 'A person turning at random does not get far. In four times the time he gets only about twice as far. Prices spread out the same way: with the square root of time.',
    *go() {
      const i = pick([0, 1, 2]), j = pick([2, 3, 4]), s0 = rnd(0, 270), P = s => W.onLoop(i, j, s, 1.6), [x0, z0] = P(s0); let s = s0, dir = 1, turn = 0, t = 60, h = 0; const step = dt => { turn -= dt; if (turn <= 0) { turn = 5; dir = Math.random() < .5 ? -1 : 1; } s += dir * 1.25 * dt; t += dt; }; for (let k = 0; k < 600; k++) step(.1); t = 60;
      yield talk([['Mitali', 'My grandfather went for a walk an hour ago. He forgets where he is going, so he turns back and forth at every corner.'], ['Mitali', 'He started where I marked your map. The longer you take, the bigger the circle.']]);
      const m = { L: GHOSH, x: 0, z: 0, h: 0, k: 1, a: 0 }; props = [m]; const R = () => 10 + 2 * 6.25 * Math.sqrt(t / 5); G.goal = { x: x0, z: z0, name: 'Last seen here' };
      yield until(dt => { step(dt); const [x, z] = P(s), [x2, z2] = P(s + dir); m.h = Math.atan2(x2 - x, z2 - z); m.x = x; m.z = z; m.a += dt * 1.25 * W.stride(GHOSH); circle = { x: x0, z: z0, r: R() }; const d = dot2(G.pos, m); obj('Find Mr Ghosh', d < 40 ? 'White kurta and cap. He is very near!' : `He is probably within ${Math.round(R())} m of the mark`); if (dot2(G.pos, { x: x0, z: z0 }) < 14) G.goal = null; return d < 9 && (G.pos.speed || 0) < 2; });
      circle = null; props = []; G.sfx.door(); const far = Math.hypot(m.x - x0, m.z - z0), walked = t * 1.25; const w = JOBS.find(q => q.id === 'walker').p; obj('Take him home', ''); G.say('Mr Ghosh', 'Is this the 34 bus?', 4); yield goTo(w, 'Mitali');
      return { text: [`He had walked about ${Math.round(walked / 10) * 10} metres in all, yet you found him only ${Math.round(far)} metres from where he began.`] };
    } },
  { id: 'token', wk: 'Week 6', name: 'The token', who: 'Rehana', L: { w: 1, av: 10, tint: [1, 1, 1], s: .95, o: 4 }, p: at(2, 0, 49, 's'), pay: 0, car: 1, tag: 'Reach the showroom before it runs out', idea: 'A call option',
    lesson: 'You paid a small fixed price for the right to buy, not the duty. If the price rises you use it. If it falls you lose only the token. The wilder the price, the more that right is worth.',
    *go() {
      const n = D.cash >= 400 ? 1 : .25, prem = 400 * n, K = 5000; yield talk([['Rehana', 'A saloon car is on sale at the East Dock showroom. Today ₹5,000. In ninety seconds, who knows.']]);
      const k = yield ask('Buy the token?', [`The token costs ${rs(prem)}. It gives you the right to buy ${n < 1 ? 'a quarter share of ' : ''}the car at ₹5,000 for the next 95 seconds, whatever its price is then. You sell it on at once and keep the difference.`, 'You never have to use it. The most you can lose is the token.'], [['Pay for the token', rs(prem)], ['Not today', '']]); if (k) fail('No token, no deal. She will be here if you change your mind.');
      D.cash -= prem; G.hud(true); const Q = at(4, 6, 49, 'n'); let P = K, left = 95, c = 0, used = null, here = false; G.goal = { x: Q.x, z: Q.z, name: 'Showroom' };
      run.each = dt => { left -= dt; c += dt; if (c > 1) { c = 0; P = Math.max(3200, P * Math.exp(.021 * gauss())); } here = dot2(G.pos, Q) < 7; const v = Math.max(0, P - K) * n; label = here && v > 0 ? `Use the token now: +${rs(v)}` : ''; press = here && v > 0 ? () => { used = P; } : null; obj(`Car price ${rs(P)}`, `Your right: buy at ₹5,000 · ${Math.max(0, Math.ceil(left))} s${here ? v > 0 ? ' · use it or wait' : ' · below ₹5,000, so wait' : ''}`); };
      yield until(() => used !== null || left <= 0); if (used === null && here && P > K) used = P; const v = used ? Math.round((used - K) * n) : 0;
      return { pay: v + 250, raw: 1, title: v ? 'You used your right' : 'You let it lapse', text: [v ? `The price was ${rs(used)}, so buying at ₹5,000 made ${rs(v)}. After the ${rs(prem)} token you are ${v >= prem ? 'up' : 'down'} ${rs(Math.abs(v - prem))}.` : here ? `The price ended at ${rs(P)}, below ₹5,000. You walked away and lost only the ${rs(prem)} token.` : `You were not there in time. The token is worth nothing after its last day, even though the price was ${rs(P)}.`, 'Rehana adds ₹250 for your petrol.'] };
    } },
  { id: 'cash', wk: 'Week 7', name: 'Four bags of cash', who: 'Captain Das', L: { av: 7, tint: [1, 1, 1], s: 1.02, o: 8 }, p: at(5, 1, 63, 's'), pay: 0, car: 1, tag: 'Police behind, money in the boot', idea: 'The bad day',
    lesson: 'Ask two things about any plan: how much do I lose on a normal bad day, and what does the worst day look like? One big trip has the same average as two small ones, but it can take everything at once.',
    *go() {
      yield talk([['Captain Das', 'Four bags, ₹1,000 each, to the Auction House. My rival has told the police it is stolen.'], ['Captain Das', 'You keep a quarter of what arrives.']]);
      const k = yield ask('How will you carry it?', ['If the police stop you, they take every bag in the car. Hard knocks tear the bags too.'], [['One trip', 'All four bags at once'], ['Two trips', 'Two bags each time, and a drive back']]), A = JOBS.find(q => q.id === 'cash').p, Bp = G.PLACES.auction, B = { x: Bp.x, z: Bp.z }; let safe = 0, trips = k ? [2000, 2000] : [4000], lostAll = 0;
      for (let q = 0; q < trips.length; q++) { let load = trips[q], done = false; if (q) { run.hit = run.caught = null; obj('Go back for the last two bags', `${rs(safe)} is safe`); yield goTo(A, 'Captain Das'); G.sfx.door(); } G.heat = 2; run.caught = () => { load = 0; lostAll++; done = true; }; run.hit = v => { if (v > 4) { const c = Math.min(load, Math.round(v * 12)); load -= c; if (c) G.toast(`${rs(-c)}`, 'A bag tore open.', 2); } }; const g = goTo(B, 'Auction House', { r: 6.5 }); yield until(dt => { if (G.heat < 1.2) G.heat = 1.2; obj(`${rs(load)} in the car`, `Trip ${q + 1} of ${trips.length}${safe ? ` · ${rs(safe)} safe` : ''}`); return done || g(dt); }); G.heat = 0; G.cops = []; G.goal = null; safe += load; G.toast(load ? `${rs(load)} delivered` : 'The police took the bags', '', 3); }
      return { pay: safe / 4 + 100, raw: 1, title: safe ? 'Delivered' : 'A bad day', text: [`${rs(safe)} of ₹4,000 arrived. Your quarter is ${rs(safe / 4)}, plus ₹100 for petrol.`, lostAll ? k ? 'They caught you once, but half the money was not in the car.' : 'Everything was in one car, so one stop lost it all.' : 'Nobody stopped you this time. That does not mean the risk was not there.'] };
    } },
  { id: 'race', wk: 'Week 7', name: 'Midnight ring race', who: 'Kabir', L: { av: 3, tint: [1, 1, 1], s: 1, o: 6 }, p: at(2, 1, 63, 'n'), pay: 0, car: 1, tag: 'Three rivals, your own money', idea: 'How big a bet',
    lesson: 'Even a race you usually win can ruin you if you stake everything each time. The Kelly rule gives a size that grows fastest: with even money, twice your chance of winning, minus one. Win 60% of the time and it says 20%.',
    *go() {
      const cash = D.cash, F = [.1, .2, .5, 1], amt = F.map(f => Math.min(8000, Math.floor(cash * f))); yield talk([['Kabir', 'Once round the city. First one home doubles his stake. The rest lose theirs.']]);
      const k = yield ask('How much do you stake?', [`You have ${rs(cash)}.${D.races ? ` You have won ${D.wins || 0} of ${D.races} races.` : ' You have never raced these three.'}`], F.map((f, i) => [`${f * 100}%`, rs(amt[i])])), stake = amt[k]; D.cash -= stake; G.hud(true);
      const N = [[1, 2], [4, 2], [4, 3], [6, 3], [6, 5], [3, 5], [3, 4], [1, 4], [1, 2]].map(([i, j]) => [W.xs[i], W.zs[j]]), path = [[W.xs[1] + 14, W.zs[2]], ...N.slice(1)], c = G.car; Object.assign(c, { x: W.xs[1] + 16, z: W.zs[2] - 5.6, h: Math.PI / 2, vx: 0, vz: 0, w: 0 }); if (G.hour > 5 && G.hour < 19) G.hour = 21;
      const T = [['sedan', '#c21f1a', 21.2, 8.2], ['suv', '#1c62b8', 20.5, 7.8], ['sport', '#e9e9e4', 22.6, 8.5]].map(([t, col, v, corner], i) => W.newCar(t, col, W.xs[1] + 16 + (i + 1) * 7, W.zs[2] + (i % 2 ? -5.2 : -1.6), Math.PI / 2, { path, vmax: 0, corner, lane: 1.6 + i * 1.3, dot: '#ff5a4a', top: v })); G.actors = T; for (const o of W.traffic) if (o.z > 226 && o.z < 242 && o.x > 84 && o.x < 200) o.s = 0;
      for (const n of [3, 2, 1]) { G.toast(String(n), '', 1); G.sfx.horn(.12, 440); yield (() => { let t = .9; return dt => { c.vx = c.vz = 0; t -= dt; return t < 0 || undefined; }; })(); } G.toast('Go!', '', 1.2); G.sfx.horn(.4, 880);
      const prog = o => { const a = path[o.at - 1], b = path[o.at]; let s = 0; for (let q = 1; q < o.at; q++) s += Math.hypot(path[q][0] - path[q - 1][0], path[q][1] - path[q - 1][1]); return s + Math.hypot(b[0] - a[0], b[1] - a[1]) - Math.hypot(b[0] - o.x, b[1] - o.z); }; const my = { at: 1, get x() { return c.x; }, get z() { return c.z; } }; const home = () => T.filter(o => o.fin).length; let place = 0, out = false;
      for (let q = 1; q < path.length; q++) { my.at = q; const g = goTo({ x: path[q][0], z: path[q][1] }, q === path.length - 1 ? 'Finish' : 'Next corner', { fly: 1, r: 13, big: 1, each: () => { const m = prog(my); T.forEach(o => { const p = prog(o); if (o.at === path.length - 1 && Math.hypot(o.x - path[o.at][0], o.z - path[o.at][1]) < 14) { o.fin = o.fin || run.t; } o.vmax = o.fin ? 0 : o.top * clamp(1 + (m - p) / 320, .74, 1.12); }); place = 1 + T.filter(o => o.fin || prog(o) > m).length; obj(`${['1st', '2nd', '3rd', '4th'][place - 1]} of 4`, `${rs(stake)} staked`); if (home() === 3) out = true; } }); yield until(dt => g(dt) || out); if (out) { G.goal = null; break; } }
      D.races = (D.races || 0) + 1; const won = home() === 0; if (won) D.wins = (D.wins || 0) + 1; return { pay: won ? stake * 2 : 0, raw: 1, title: won ? 'You won!' : `You came ${['', '2nd', '3rd', '4th'][home()]}`, text: [won ? `You get your ${rs(stake)} back and ${rs(stake)} more.` : `Your ${rs(stake)} stake is gone. You still have ${rs(D.cash)}.`, k === 3 ? 'You staked everything. One more loss like that and there is no next race.' : `You staked ${F[k] * 100}% of your money, so ${won ? 'you grew' : 'you can come back'}.`] };
    } },
  { id: 'test', wk: 'Week 8', name: 'The practice run', who: 'Arjun', L: { av: 4, tint: [1, 1, 1], s: 1, o: 2 }, p: at(6, 5, 35, 'n'), pay: 900, car: 1, tag: 'Beat your own number on a new road', idea: 'Testing on unseen data',
    lesson: 'Anyone can do well on a road they already know. A trading rule is the same: build it on old prices, then test it once on prices it has never seen. Only the second result counts.',
    *go() {
      yield talk([['Arjun', 'My program guesses how fast you can drive. First I need data. Go as fast as you dare.']]); const len = r => r.reduce((a, q, i) => i ? a + Math.hypot(q[0] - r[i - 1][0], q[1] - r[i - 1][1]) : 0, 0);
      const leg = (lo, hi) => { const p = G.pos; let best; for (let k = 0; k < 12; k++) { const s = G.spotAway(p.x, p.z, lo, hi), L = len(W.route(p.x, p.z, s.x, s.z)); if (!best || Math.abs(L - 480) < Math.abs(best.L - 480)) best = { s, L }; } return best; };
      const a = leg(200, 420); let t = 0; yield goTo(a.s, a.s.st, { each: dt => { t += dt; obj('Practice run', `${t.toFixed(1)} s · ${Math.round(a.L)} m`); if (t > 150) fail('Arjun fell asleep waiting for data.'); } }); const v = a.L / t; yield talk([['Arjun', `${(v * 3.6).toFixed(0)} km/h on average. Now a road the program has never seen.`]]);
      const b = leg(200, 420), par = b.L / v * 1.1 + 3; t = 0; yield goTo(b.s, b.s.st, { each: dt => { t += dt; obj('The real test', `${Math.max(0, par - t).toFixed(1)} s to beat the forecast`); if (t > par) fail(`Your practice speed did not hold on the new road. The forecast, with some slack, was ${par.toFixed(0)} seconds. That is overfitting: good on known data, worse on new data.`); } });
      return { text: [`Practice: ${(v * 3.6).toFixed(0)} km/h. New road: ${(b.L / t * 3.6).toFixed(0)} km/h. Your speed was real, not luck.`] };
    } },
  { id: 'haldar', wk: 'The end', name: 'Haldar runs', who: 'Rina', L: DIDI, p: at(3, 3, 63, 'n'), pay: 3000, car: 1, tag: 'Clear the loan first', lock: () => D.debt > 0 && !D.done.includes('haldar') ? 'Pay off the whole loan to unlock this.' : '', idea: 'Compound interest',
    lesson: 'Haldar got rich on one idea: interest on interest. ₹100 at 10% a year becomes ₹110, then ₹121, and about ₹673 after twenty years. It works against you on a loan and for you on savings, so start early.',
    prize() { D.own.sport = D.own.sport || {}; },
    *go() {
      yield talk([['Rina', 'You paid every rupee, and he is still running off with the papers for your taxi!'], ['Rina', 'White car. Hit it hard, five times, before he reaches the airport road.']]);
      const p = G.pos, s0 = G.spotAway(p.x, p.z, 45, 90); let path = [[s0.x, s0.z]], q = s0; { const e = G.snap(s0.x, s0.z); path = [[e.x, e.z]]; q = { x: e.x, z: e.z }; } for (let k = 0; k < 9; k++) { const s = G.spotAway(q.x, q.z, 180, 460), r = W.route(q.x, q.z, s.x, s.z).slice(1, -1); path = path.concat(r); q = { x: r[r.length - 1][0], z: r[r.length - 1][1] }; }
      const c = W.newCar('sport', '#f2f2ee', path[0][0], path[0][1], Math.atan2(path[1][0] - path[0][0], path[1][1] - path[0][1]), { path, vmax: 15, corner: 7.6, dot: '#ff5a4a' }); G.actors = [c]; let left = 180, hits = 0, cool = 0; c.hard = 0;
      yield until(dt => { left -= dt; cool -= dt; if ((c.hard || 0) > 2.6 && cool <= 0) { hits++; cool = 1; G.toast(`Hit ${hits} of 5`, '', 1.5); G.say('Haldar', pick(['My bumper!', 'We can talk about this!', 'Do you know who I am?', 'Driver, faster!']), 2.4); } c.hard = 0; const d = dot2(G.pos, c); c.vmax = (15.5 - hits * 1.2) * clamp(1.5 - d / 90, .5, 1); obj(`Hit ${hits} of 5`, `${Math.ceil(left)} s left · ${Math.round(d)} m away`); if (left <= 0) fail('He reached the airport road and was gone.'); return hits >= 5; });
      G.say('Haldar', 'Fine! Take the papers. Take the car too!', 5); return { text: ['The taxi is yours for good, and so is Haldar’s fast saloon. It is in your garage.'] };
    } }
];
W.KEEP = JOBS.map(j => j.p).concat(G.MECH.map(m => ({ x: m[0], z: m[1] })));

/* ---------- where the next job waits ---------- */
const giver = () => { if (run) return null; if (picked) return JOBS.find(j => j.id === picked); const j = JOBS.find(q => !D.done.includes(q.id)); return j && !(j.lock && j.lock()) ? j : null; };
const atGiver = () => { const j = giver(); return j && !G.ride && dot2(G.pos, j.p) < 6 && (G.pos.speed || 0) < 5 ? j : null; };
S.near = () => { if (label) return label; const j = atGiver(); return j ? `Talk to ${j.who}` : ''; };
$('#obj').onclick = () => skip && skip();
S.act = () => { if (skip) { skip(); return true; } if (press) { press(); return true; } const j = atGiver(); if (!j) return false; begin(j); return true; };
S.draw = () => { const j = giver(); if (j) W.drawPerson(j.L, j.p.sx, .16, j.p.sz, j.p.h, 0, 0, { wave: dot2(G.pos, j.p) < 30 }); for (const m of props) W.drawPerson(m.L, m.x, .16, m.z, m.h, m.a || 0, m.k || 0, m.o || {}); };
let purple; S.rings = on => { const j = on && giver(); if (!purple) purple = G.ring(0, 0, '#b98cff', 3.2); purple.visible = !!j; if (j) purple.position.set(j.p.x, 1.22, j.p.z); };
S.map = (c, dot, s) => { if (circle) { c.strokeStyle = '#ffd24a'; c.fillStyle = 'rgba(255,210,74,.18)'; c.lineWidth = 3 / s; c.beginPath(); c.arc(circle.x, circle.z, circle.r, 0, 7); c.fill(); c.stroke(); } const j = giver(); if (j && !G.ride) dot(j.p.x, j.p.z, '#b98cff', 9, 1); };

/* ---------- shops: each pays every evening, and each has its own good and bad days ---------- */
const BIZ = {
  umbrella: { n: 'Umbrella shop', cost: 1500, say: 'Busy in rain, empty in sun.', f: w => w ? 170 : 22 },
  ice: { n: 'Ice cream cart', cost: 1500, say: 'Busy in sun, empty in rain.', f: w => w ? 12 : 98 },
  tea: { n: 'Tea stall', cost: 2400, say: 'Steady. People always want tea.', f: () => 105 + gauss() * 14 },
  cinema: { n: 'Old cinema', cost: 5200, say: 'A hit film pays well. A flop pays nothing.', f: () => Math.random() < .35 ? 620 : 40 },
  flats: { n: 'Four flats to rent', cost: 8500, say: 'Rent comes in almost whatever happens.', f: () => 330 + gauss() * 18 },
  stand: { n: 'Taxi stand', cost: 12000, say: 'Three drivers work for you. Good days and bad days.', f: () => Math.max(0, 540 + gauss() * 190) }
};
S.payday = wet => { if (D.debt > 0) D.debt = Math.round(D.debt * 1.004); let sum = 0; const own = Object.keys(BIZ).filter(k => D.biz[k]); for (const k of own) { const v = Math.max(0, Math.round(BIZ[k].f(wet))); sum += v; const h = D.biz[k].h = (D.biz[k].h || []); h.push(v); if (h.length > 60) h.shift(); } if (own.length) { D.cash += sum; const h = D.shopDays = (D.shopDays || []); h.push(sum); if (h.length > 60) h.shift(); if (!run) G.toast(`+${rs(sum)}`, `${wet ? 'A rainy' : 'A dry'} day at your ${own.length > 1 ? `${own.length} shops` : BIZ[own[0]].n.toLowerCase()}.`, 3); } G.hud(true); };

/* ---------- garage ---------- */
const PRICE = { scooter: 900, auto: 1200, hatch: 2500, sedan: 5000, suv: 8000, jeep: 14000, sport: 22000 };
const UP = [['e', 'Engine', 3, 700, 'Faster and stronger'], ['t', 'Tyres', 3, 500, 'More grip in corners and rain'], ['a', 'Bumpers', 3, 400, 'Less damage in a crash'], ['b', 'Turbo', 1, 1800, G.touch ? 'Hold Turbo to use it' : 'Hold Shift to use it']], PAINT = ['#f0a806', '#d9dcde', '#17181a', '#a5120f', '#123f7d', '#0d5c3c', '#5b1f6b', '#d8662a'];
const bar = (v, m) => `<i class="lv">${'●'.repeat(v)}${'○'.repeat(m - v)}</i>`, btn = (act, text, on = true, cls = '') => `<button data-act="${act}" class="${cls}" ${on ? '' : 'disabled'}>${text}</button>`;
const draw = {
  jobs() { const nx = JOBS.find(j => !D.done.includes(j.id)); $('#jlist').innerHTML = JOBS.map(j => { const done = D.done.includes(j.id), lk = j.lock && j.lock(), open = done || j === nx && !lk; return `<article class="${open ? '' : 'off'}"><small>${j.wk}${done ? ' · done' : ''}</small><h3>${j.name}</h3><p>${lk && j === nx ? lk : j.tag + '.'}</p>${open ? btn('job:' + j.id, done ? 'Play again for half pay' : 'Show me the way', !run && !G.ride && G.ready, done ? 'alt' : 'go') : ''}${done ? `<p class="less"><b>${j.idea}.</b> ${j.lesson}</p>` : ''}</article>`; }).join(''); $('#jnow').innerHTML = run ? `<p>You are on a job: <b>${run.job.name}</b>.</p>${btn('quit', 'Give up this job', true, 'alt')}` : G.ride ? '<p>You have a passenger. Finish the ride to start a job.</p>' : ''; },
  garage() { const k = G.car.mine || D.cur, u = D.own[k], T = W.TYPES[k], d = Math.round(G.car.mine ? G.car.dmg || 0 : 0), busy = !!run || !!G.ride; $('#gnow').innerHTML = `<h2>${T.name}</h2><p>${d > 2 ? `Damage ${d}%. Stop in an orange ring to have it fixed for ${rs(d * 4)}.` : 'No damage.'}</p><div class="ups">${UP.map(([q, n, m, c, t]) => { const v = u[q] || 0, cost = c * (v + 1) * (v ? 1.4 : 1); return `<div><b>${n}</b> ${bar(v, m)}<span>${t}</span>${v < m ? btn(`up:${k}:${q}`, rs(cost), D.cash >= cost) : '<em>Best fitted</em>'}</div>`; }).join('')}</div><h3>Paint, ₹150</h3><div class="paint">${PAINT.map(c => `<button data-act="col:${k}:${c}" style="background:${c}" aria-label="Paint ${c}" ${D.cash >= 150 ? '' : 'disabled'}></button>`).join('')}</div>`;
    $('#gins').innerHTML = `<h2>Insurance</h2><p>Pay ₹250 now and the next three repairs are free. You have ${D.ins} claim${D.ins === 1 ? '' : 's'} left. The insurer collects from many careful drivers and pays the few who crash, so on average it earns and you pay a little for calm.</p>${btn('ins', 'Buy three claims, ₹250', D.cash >= 250 && D.ins < 3)}`;
    $('#glist').innerHTML = Object.keys(PRICE).concat('taxi').sort((a, b) => (PRICE[a] || 0) - (PRICE[b] || 0)).map(q => { const own = D.own[q], X = W.TYPES[q], here = q === G.car.mine && !G.me.foot; return `<article><h3>${X.name}</h3><p>Top speed ${Math.round(X.max * 3.6)} km/h. ${{ scooter: 'Slips through any gap. No passengers.', auto: 'Turns on a coin. Fares pay 30% less.', taxi: 'Your uncle’s.', hatch: 'Fares pay 15% more.', sedan: 'Fares pay 40% more.', suv: 'Heavy. Fares pay 60% more.', jeep: 'Fares pay double.', sport: 'Fares pay 2.3 times as much.' }[q]}</p>${own ? here ? '<em>You are in it</em>' : btn('get:' + q, 'Bring it here', !busy && G.ready, 'alt') : btn('buy:' + q, `Buy for ${rs(PRICE[q])}`, D.cash >= PRICE[q], 'go')}</article>`; }).join(''); },
  shops() { $('#debt').innerHTML = D.debt > 0 ? `<h2>Haldar’s loan</h2><p>You owe <b>${rs(D.debt)}</b>. It grows 0.4% every city day, and tomorrow’s interest is charged on today’s interest too.</p><div class="seg2">${[500, 2000].map(v => btn('pay:' + v, `Pay ${rs(v)}`, D.cash >= Math.min(v, D.debt))).join('')}${btn('pay:all', 'Pay all I can', D.cash > 0)}</div>` : D.done.includes('shift') ? '<h2>No debt</h2><p>The loan is paid. Haldar is not happy about it.</p>' : '<p>Finish your first job to see what your uncle left behind.</p>';
    const own = Object.keys(BIZ).filter(k => D.biz[k]), H = own.map(k => D.biz[k].h || []), n = Math.min(...H.map(h => h.length), 60);
    $('#slist').innerHTML = Object.entries(BIZ).map(([k, b]) => { const o = D.biz[k], h = o && o.h || [], q = h.length > 2 ? spread(h) : null; return `<article><h3>${b.n}</h3><p>${b.say}</p>${o ? `<p>${q ? `Average <b>${rs(q.m)}</b> a day, usual swing <b>${rs(q.sd)}</b>` : 'Yours. It needs three days before the averages mean anything.'}</p>` : btn('biz:' + k, `Buy for ${rs(b.cost)}`, D.cash >= b.cost, 'go')}</article>`; }).join('');
    if (own.length > 1 && n > 4) { const last = H.map(h => h.slice(-n)), sum = last[0].map((_, i) => last.reduce((a, h) => a + h[i], 0)), s = spread(sum), add = last.reduce((a, h) => a + spread(h).sd, 0); $('#smix').innerHTML = `<h2>All your shops together</h2><p>Over the last ${n} days they made <b>${rs(s.m)}</b> a day with a swing of <b>${rs(s.sd)}</b>. If every shop had its bad day at the same time, the swing would be ${rs(add)}. The difference is what spreading your money did for you.</p>`; } else $('#smix').innerHTML = own.length ? '<p>Own two shops and this page will compare their swing alone and together.</p>' : ''; }
};
S.tab = t => { if (draw[t]) draw[t](); };
$('#pbody').addEventListener('click', e => { const b = e.target.closest('[data-act]'); if (!b) return; const [a, k, q] = b.dataset.act.split(':'); let t = 'garage'; const spend = c => { if (D.cash < c) return false; D.cash -= c; G.sfx.cash(); return true; };
  if (a === 'job') { picked = k; const j = JOBS.find(x => x.id === k); G.goal = { x: j.p.x, z: j.p.z, name: j.who }; G.phone(false); G.toast(j.name, `Follow the blue line to ${j.who} and stop in the purple ring.`, 5); return; }
  if (a === 'quit') { S.stop(); t = 'jobs'; }
  if (a === 'up') { const u = UP.find(x => x[0] === q), v = D.own[k][q] || 0; if (v < u[2] && spend(u[3] * (v + 1) * (v ? 1.4 : 1))) D.own[k][q] = v + 1; }
  if (a === 'col' && PAINT.includes(q) && spend(150)) D.own[k].c = q;
  if (a === 'ins' && D.ins < 3 && spend(250)) D.ins = 3;
  if (a === 'buy' && !D.own[k] && spend(PRICE[k])) D.own[k] = {};
  if (a === 'get') { G.myTaxi(k); G.phone(false); return; }
  if (a === 'biz') { t = 'shops'; if (!D.biz[k] && spend(BIZ[k].cost)) D.biz[k] = { h: [] }; }
  if (a === 'pay') { t = 'shops'; const v = Math.min(D.debt, D.cash, k === 'all' ? 1e9 : +k); D.cash = Math.round(D.cash - v); D.debt = Math.max(0, Math.round(D.debt - v)); G.sfx.cash(); if (D.debt <= 0) G.toast('The loan is gone', 'Haldar will hate this. Look at your jobs.', 6); }
  if (G.car.mine) G.fit(G.car); G.save(); G.hud(true); draw[t](); });
S.test = { JOBS, begin, get run() { return run; }, get people() { return props; }, BIZ };
}
