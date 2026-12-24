/* Show your working, last part: the office, the scenes, the notebook and the Python desk. */
{
  const $ = (q, r = document) => r.querySelector(q), app = $('#app'), calm = matchMedia('(prefers-reduced-motion: reduce)');
  const esc = t => String(t).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  const SCENES = CASES.flatMap(c => c.scenes.map(s => (s.case = c, s))), byId = Object.fromEntries(SCENES.map(s => [s.id, s]));
  const D = Save.D, save = () => Save.save();
  /* phone: every scene is one screen that never scrolls away from the controls */
  const phone = matchMedia('(max-width:860px),(max-height:500px)'), ph = () => phone.matches;
  const closed = c => c.scenes.every(s => D.done[s.id]), shut = () => CASES.filter(closed).length, money = () => SCENES.reduce((t, s) => t + (D.done[s.id] ? s.fee : 0), 0);
  const nextUp = () => SCENES.find(s => !D.done[s.id]);
  const PLACE = ['Two rooms over a tea stall', 'We bought a plant', 'A proper lamp', 'A brass nameplate', 'Real bookshelves', 'Blinds that work', 'A sofa for clients', 'A chart we are proud of', 'Sanyal and Partner. The partner is you.'];
  let off = () => { };
  let at = location.hash.slice(1);
  const go = h => { at = h; route(); location.hash = h; if (!calm.matches) app.animate?.([{ opacity: .3 }, { opacity: 1 }], { duration: 160, easing: 'ease-out' }); };

  const ic = d => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
  const I = { back: 'M15 5l-7 7 7 7', cases: 'M3 7h7l2 3h9v10H3zM3 7V5h6', book: 'M6 3h13v18H6zM10 3v18M3 7h5M3 12h5M3 17h5', code: 'M8 7l-5 5 5 5M16 7l5 5-5 5M13.5 5l-3 14' };
  const tabs = on => `<nav class="tabs" aria-label="Main">${[['office', 'Cases', I.cases], ['notebook', 'Notebook', I.book], ['python', 'Python', I.code]].map(([k, t, d]) => `<button data-tab="${k}"${k === on ? ' aria-current="page"' : ''}>${ic(d)}<span>${t}</span></button>`).join('')}</nav>`;
  const wireTabs = () => app.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => b.hasAttribute('aria-current') ? scrollTo({ top: 0, behavior: calm.matches ? 'auto' : 'smooth' }) : go(b.dataset.tab));

  /* ---------- office ---------- */
  const kept = () => Save.shared ? 'Your progress is saved with the game, so you can carry on from another phone or computer.' : 'Progress is kept in this browser only.';
  function office() {
    const n = shut(), up = nextUp(), any = Object.keys(D.done).length;
    app.innerHTML = `<header class="hero"><svg viewBox="0 0 1200 620" preserveAspectRatio="xMaxYMax meet" role="img" aria-label="Meera at her desk, with the city at dusk behind her">${Art.office(n)}</svg>
      <div class="sign"><h1>Show your working</h1><p>${any ? (up ? 'Meera left the next file on your desk.' : 'Every case is closed. Pick any file to replay it.') : 'A numbers drama in eight cases. You start knowing nothing about finance.'}</p>
      ${up ? `<button class="go" id="start">${any ? `Continue: ${up.title}` : 'Open the first case'}</button>` : ''}</div></header>
      <div class="wrap"><div class="firm"><span>${PLACE[n]}</span><span>Firm’s account <b>${K.rs(money())}</b></span><span><button class="ghost" id="nb">Notebook</button> <button class="ghost" id="pd">Python desk</button></span></div>
      <div class="files cloth">${CASES.map(c => `<button class="file${up?.case === c ? ' now' : ''}" data-c="${c.n}"><span class="peek">${Art.portrait(c.who)}</span><span class="front"><span class="tab">Case ${c.n}</span><h3>${c.title}</h3><span class="wk">Week ${c.n}: ${c.week}</span><p>${c.blurb}</p><span class="dots">${c.scenes.map(s => `<i class="${D.done[s.id] ? 'on' : ''}"></i>`).join('')}<span>${c.scenes.filter(s => D.done[s.id]).length} of 3</span></span>${closed(c) ? '<span class="stamp">Closed</span>' : ''}</span></button>`).join('')}</div>
      <p class="foot">The cases build on each other, so go in order the first time. Each scene takes about five to ten minutes. <span id="saved">${kept()}</span> All people, funds and prices here are invented, and none of it is investment advice.</p>${any ? '<button class="link" id="wipe">Clear my progress</button>' : ''}</div>${tabs('office')}`; wireTabs();
    $('#wipe')?.addEventListener('click', e => { if (e.target.dataset.sure) { Save.wipe(); route(); } else { e.target.dataset.sure = 1; e.target.textContent = Save.shared ? 'This deletes your notes too, on every device. Tap again to clear.' : 'This deletes your notes too. Tap again to clear.'; } });
    $('#start')?.addEventListener('click', () => go('scene-' + up.id.replace('.', '-')));
    $('#nb').onclick = () => go('notebook'); $('#pd').onclick = () => go('python');
    app.querySelectorAll('.file').forEach(b => b.onclick = () => { const c = CASES[b.dataset.c - 1], s = c.scenes.find(s => !D.done[s.id]) || c.scenes[0]; go('scene-' + s.id.replace('.', '-')); });
  }

  /* ---------- one scene ---------- */
  function scene(S) {
    const C = S.case; D.at = S.id; save();
    let s = S.init(), i = 0, snaps = [], tries = 0, hint = 0, line = null, work = null, won = false, busy = 0, dead = false, words = null;
    if (S.code) s.vars = C.data();
    /* closed the page halfway? carry on at the same step, with the same numbers */
    const r = D.run; if (r && r.id === S.id && r.i > 0 && r.i < S.beats.length && r.snaps?.length > r.i) { snaps = r.snaps.slice(0, r.i + 1).map(x => ({ ...x, vars: s.vars })); i = r.i; s = { ...snaps[i] }; }
    const nameAt = S.beats.findIndex(b => b.name), firstDo = S.beats.findIndex(b => b.ask);
    app.innerHTML = `<div class="top"><button class="link" id="home" aria-label="Office">${ic(I.back)}<span>Office</span></button><h2>${C.title}</h2><div class="steps">${['The problem', 'Your try', 'Understand', 'The meeting'].map(x => `<span>${x}</span>`).join('')}</div><button class="link" id="nb" aria-label="Notebook">${ic(I.book)}<span>Notebook</span></button></div>
      <div class="room"><section class="stage">${Art.glass}<div class="say" aria-live="polite"></div><div class="who"></div></section><section class="desk"><div class="pad${S.code ? ' has-code' : ''}"></div></section></div>`;
    $('#home').onclick = () => go('office'); $('#nb').onclick = () => go('notebook');
    const pad = $('.pad'), say = $('.say'), who = $('.who'), stage = $('.stage');
    const copy = () => { const { env, vars, ...r } = s; return { ...structuredClone(r), vars }; };
    const face = { m: 'meera', v: 'vikram', c: C.who };
    let lastWho = '';
    const speak = (w, t, mood) => { stage.classList.remove('quiet'); const k = face[w]; say.innerHTML = `<b>${Art.CAST[k].name}</b>${esc(t)}`; if (!calm.matches) say.animate?.([{ opacity: .2, transform: 'translateY(5px)' }, { opacity: 1, transform: 'none' }], { duration: 160, easing: 'ease-out' }); if (lastWho !== k + mood) { who.innerHTML = Art.portrait(k, mood); lastWho = k + mood; } };
    const keep = () => { D.run = i < S.beats.length ? { id: S.id, i, snaps: snaps.slice(0, i + 1).map(({ vars, ...x }) => x) } : null; save(); };
    const val = t => typeof t === 'function' ? t(s) : t;
    /* phone: give speech the same room on every talking step, so the picture stays still while people talk */
    let talkKey = '', talkH = 0;
    const steady = () => {
      const on = ph() && innerHeight > 500 && Array.isArray(S.beats[i]); if (!on) { stage.style.minHeight = ''; return; }
      const key = innerWidth + 'x' + innerHeight;
      if (key !== talkKey) {
        talkKey = key; const g = document.createElement('div'); g.className = 'gauge';
        g.innerHTML = S.beats.filter(Array.isArray).map(b => { let t = ''; try { t = val(b[1]); } catch { } return `<div class="say"><b>M</b>${esc(t)}</div>`; }).join('');
        stage.append(g); talkH = Math.max(0, ...[...g.children].map(e => e.offsetHeight)) + 26; g.remove();
      }
      stage.style.minHeight = Math.round(Math.min(talkH, innerHeight * .32)) + 'px';
    };
    if (document.fonts?.status === 'loading') document.fonts.ready.then(() => { if (!dead) { talkKey = ''; steady(); } });
    /* when the pad moves to make room, its words glide the last bit instead of jumping */
    const glide = y => { if (calm.matches || !ph()) return; const d = y - pad.getBoundingClientRect().top; if (Math.abs(d) < 5) return; for (const e of pad.children) if (!e.matches('.bar')) e.animate?.([{ transform: `translateY(${Math.round(d * .35)}px)`, opacity: .25 }, { transform: 'none', opacity: 1 }], { duration: 190, easing: 'cubic-bezier(.2,.8,.2,1)' }); };
    const pyRun = () => { const r = Py.run(s.src, 7, s.vars); s.out = r.out; s.env = r.env; s.err = r.err; s.line = r.line; };
    const fixUp = k => S.fix && S.fix(s, k);

    /* words can wrap late, when a font arrives: redraw whenever the room for the picture changes */
    const size = b => { const n = [b.clientWidth, b.clientHeight, innerHeight], same = b.size && b.size[0] === n[0] && b.size[2] === n[2] && (b.size[1] === n[1] || !ph()); b.size = n; return same; };
    const ro = new ResizeObserver(() => { steady(); const b = $('.plot', pad); if (b && !size(b)) paint(); }), watch = () => { const b = $('.plot', pad); if (b) ro.observe(b); };
    /* fingers send several moves in one frame: draw once per frame, with the newest number */
    let frame = 0; const soon = () => { frame ||= requestAnimationFrame(() => { frame = 0; dead || paint(); }); };
    const paint = () => {
      const box = $('.plot', pad); if (!box) return;
      const facts = S.read ? S.read(s) : [], rd = $('.read', pad), rt = facts.map(([a, b]) => `<span>${esc(a)} <b>${esc(b)}</b></span>`).join(''); if (rd && rd.was !== rt) { const bs = rd.querySelectorAll('b'), keys = facts.map(f => f[0]).join('|'); if (rd.keys === keys) bs.forEach((b, k) => { const t = String(facts[k][1]); if (b.textContent !== t) b.textContent = t; }); else { rd.innerHTML = rt; rd.keys = keys; } rd.was = rt; }
      const w = box.size ? box.size[0] : box.clientWidth; if (!w) return;
      const g = { w }, own = S.h && S.h(s, w);
      /* on a phone the picture takes whatever room the words and controls leave */
      if (ph()) { const low = S.code || innerHeight <= 500 ? 120 : own ? Math.round(own * .52) : 150; box.style.minHeight = low + 'px'; if (!box.size) size(box); g.h = K.clamp(box.size[1], low, Math.max(low, w * 1.1)); }
      else { box.style.minHeight = ''; if (!box.size) size(box); g.h = own || ( K.clamp(Math.min(w * .6, innerHeight - 430), 280, 460)); }
      let v = box.firstChild; if (!v) { box.innerHTML = '<svg role="img"><g></g><g></g></svg>'; v = box.firstChild; }
      const fit = `0 0 ${w} ${g.h}`; if (v.fit !== fit) { v.fit = fit; v.setAttribute('viewBox', fit); v.setAttribute('height', g.h); }
      v.setAttribute('aria-label', [S.title + '.', facts.map(r => r.join(': ')).join(', ')].join(' ')); const [ink, words] = lift(S.draw(s, g)); redraw(v.firstChild, ink); redraw(v.lastChild, words); box.g = g;
      S.beats[i]?.show?.forEach(k => { const o = $(`[data-o="${k}"]`, pad); if (o) { const d = def(k); o.textContent = ru(d.f(s[k])); const r = $(`#c-${k}`, pad); if (+r.value !== s[k]) r.value = s[k]; } pad.querySelectorAll(`[data-p="${k}"]`).forEach(b => b.setAttribute('aria-pressed', b.dataset.v === s[k])); });
    };
    const def = k => ({ ...S.ctl[k], ...(S.beats[i].set || {})[k] });
    const animate = (ms, then) => { if (calm.matches || !ms) { s.t = 1; paint(); return then && then(); } const id = ++busy, t0 = performance.now(); s.t = 0; const f = n => { if (dead || id !== busy) return; s.t = Math.min(1, (n - t0) / ms); paint(); s.t < 1 ? requestAnimationFrame(f) : then && then(); }; requestAnimationFrame(f); };

    /* a second tap that lands while the page is changing under the finger is not meant for the new button */
    let shownAt = 0, playing = false; const early = e => !!e?.isTrusted && performance.now() - shownAt < 300;
    const change = (k, v) => { if (playing || s[k] === v && !work) return; s[k] = v; fixUp(k); if (work) { work = null; pad.classList.remove('shown'); $('.work', pad)?.remove(); const b = $('.go', pad); won = false; if (b) b.textContent = S.beats[i].btn; } soon(); };
    const ctlHtml = b => (b.show || []).map(k => { const d = def(k); if (d.opts) return `<div class="pick" role="group" aria-label="${d.label}">${d.opts.map(o => `<button data-p="${k}" data-v="${o}">${d.f(o)}</button>`).join('')}</div>`; return `<div class="sl"><label for="c-${k}">${d.label}</label><output data-o="${k}">${ru(d.f(s[k]))}</output><div><button data-d="-1" data-k="${k}" aria-label="Less">−</button><input type="range" id="c-${k}" min="${d.min}" max="${d.max}" step="${d.step}" value="${s[k]}"><button data-d="1" data-k="${k}" aria-label="More">+</button></div></div>`; }).join('');
    const outHtml = () => s.out || s.err ? `<div class="out${s.err ? ' err' : ''}" aria-live="polite">${esc((s.out || []).join('\n'))}${s.err ? `${s.out?.length ? '\n' : ''}Line ${s.line}: ${esc(s.err)}` : ''}</div>` : '';
    const bar = (b, extra = '') => `<div class="bar">${i ? '<button class="ghost" id="back">Back</button>' : ''}${extra}<button class="go">${b}</button></div>`;
    const workHtml = () => work ? `<ul class="work">${work.map(([t, ok]) => `<li class="${ok ? '' : 'no'}">${ru(esc(t).replace(/−₹/g, '−\u2060₹'))}</li>`).join('')}</ul>` : '';

    function wire() {
      $('#back', pad)?.addEventListener('click', back);
      $('.go', pad).onclick = press;
      $('#help', pad)?.addEventListener('click', help);
      const b = S.beats[i]; if (!b || !b.ask) return;
      (b.show || []).forEach(k => { const d = def(k); if (d.opts) pad.querySelectorAll(`[data-p="${k}"]`).forEach(x => x.onclick = () => change(k, x.dataset.v)); else { $(`#c-${k}`, pad).oninput = e => change(k, +e.target.value); pad.querySelectorAll(`[data-k="${k}"]`).forEach(x => hold(x, () => change(k, +K.clamp(s[k] + x.dataset.d * d.step, d.min, d.max).toFixed(4)))); } });
      const box = $('.plot', pad), k = S.drag; if (box && b.show?.includes(k)) { box.classList.add('drag'); let from = null, live = false, x0 = 0;
        const d = def(k), rest = () => playing || won || work && ph(), mv = e => { const v = box.g.ix(e.clientX - x0); change(k, +K.clamp(Math.round((v - d.min) / d.step) * d.step + d.min, d.min, d.max).toFixed(4)); };
        /* a finger may only be scrolling: wait until it moves sideways, or lifts again as a tap */
        box.onpointerdown = e => { if (e.button || rest()) return; from = e.clientX; x0 = box.getBoundingClientRect().left; live = e.pointerType !== 'touch'; if (live) { box.setPointerCapture(e.pointerId); mv(e); } };
        box.onpointermove = e => { if (from === null || !live && Math.abs(e.clientX - from) < 6) return; live = true; mv(e); };
        box.onpointerup = e => { if (from !== null && !live) mv(e); from = null; }; box.onpointercancel = () => from = null; }
      const ta = $('textarea.code', pad); if (ta) { ta.oninput = () => { s.src = ta.value; grow(ta); }; ta.onkeydown = tabKey; ta.onbeforeinput = newLine; wireKeys(pad, ta); let pos = null; ta.onselect = ta.onblur = ta.onkeyup = ta.onclick = () => pos = [ta.selectionStart, ta.selectionEnd]; pad.querySelectorAll('.chips button').forEach(x => x.onclick = () => { insert(ta, x.textContent === ', ' ? ', ' : x.dataset.t, pos); pos = null; s.src = ta.value; }); }
    }
    const act = b => {
      shownAt = performance.now();
      stage.classList.add('small'); steady(); pad.classList.toggle('shown', !!work); pad.classList.add('acting');
      const code = S.code ? `<div class="type"><textarea class="code" id="code" spellcheck="false" autocapitalize="off" autocorrect="off" aria-label="Python code" rows="${s.src.split('\n').length + 1}"></textarea>${KEYS}</div><div class="chips">${(b.chips || []).map(c => `<button data-t="${esc(c)}">${esc(c)}</button>`).join('')}</div>${outHtml()}` : '';
      pad.innerHTML = `<p class="ask">${ru(esc(b.ask))}</p><div class="plot"></div><div class="read"></div>${S.code ? code : `<div class="ctl">${ctlHtml(b)}</div>`}${workHtml()}${bar(won ? 'Carry on' : work && ph() && !S.code ? 'Try again' : b.btn, b.work && !won ? '<button class="ghost" id="help">Ask Meera</button>' : '')}`;
      if (S.code) { const t = $('.code', pad); t.value = s.src; grow(t); } wire(); paint(); watch();
      if (work && !calm.matches) pad.querySelectorAll('.work li').forEach((l, k) => l.animate?.([{ opacity: 0, transform: 'translateY(5px)' }, { opacity: 1, transform: 'none' }], { duration: 170, delay: k * 80, easing: 'ease-out', fill: 'backwards' }));
    };

    /* the pad only moves when talking turns into doing, or back */
    const shape = () => stage.className + stage.style.minHeight;
    function show() { const was = shape(), y = pad.getBoundingClientRect().top; step(); if (shape() !== was) glide(y); }
    function step() {
      cancelAnimationFrame(frame); frame = 0; playing = false; shownAt = performance.now(); pad.inert = false;
      const b = S.beats[i]; stage.classList.remove('small'); steady(); pad.classList.remove('shown', 'acting'); snaps[i] = copy(); keep(); tries = hint = 0; work = null; won = false; busy++;
      const ph = !b ? 3 : b.name || (i < nameAt && i > firstDo && !b.ask) ? 2 : i > nameAt ? 3 : i < firstDo ? 0 : i === firstDo ? 1 : 2;
      app.querySelectorAll('.steps span').forEach((x, k) => x.className = k === ph ? 'on' : k < ph ? 'was' : '');
      if (!b) return end();
      if (b.name) { stage.classList.add('small'); steady(); speak('m', 'Write this one in your notebook. You have earned it.', 'smile'); pad.innerHTML = `<div class="term"><h2>${S.word}</h2><p>${esc(S.plain)}</p><p class="f">${esc(S.formula)}</p><p><b>In real life.</b> ${esc(S.real)}</p></div>${bar('Go to the meeting')}`; if (S.code || S.id === '3.3') $('.go', pad).textContent = 'Carry on'; return wire(); }
      if (Array.isArray(b)) {
        if (b[2]) { const { play, run, ...set } = b[2]; Object.assign(s, set); Object.keys(set).forEach(k => k in S.ctl && fixUp(k)); if (run) pyRun(); }
        speak(b[0], val(b[1]));
        pad.innerHTML = `<div class="plot"></div><div class="read"></div>${S.code ? `<pre class="code">${esc(s.src)}</pre>${outHtml()}` : ''}${bar(i ? 'Next' : 'Start')}`; wire(); b[2]?.play ? animate(b[2].play) : (s.t = 1, paint()); watch(); return;
      }
      for (const k of b.show || []) { const d = def(k); if (!d.opts && s[k] != null) s[k] = K.clamp(s[k], d.min, d.max); if (s[k] == null) s[k] = d.min; }
      if (b.work && !b.noM && i > nameAt) speak('m', words || 'Your turn. Show him the working.'); else if (!b.work && !S.code) speak('m', b.free ? 'Take your time. Play with it.' : 'No teaching yet. Just try. A wrong guess here is useful.');
      if (!lastWho) { const p = S.beats.slice(0, i).reverse().find(Array.isArray); speak(p ? p[0] : 'm', p ? val(p[1]) : 'Take your time.'); } /* the page was reopened on this very step */
      if (!words && !S.code) stage.classList.add('quiet'); /* only small talk: a short phone screen may leave it out */
      act(b);
    }
    const next = () => { i++; show(); scrollUp(); };
    const back = e => { if (!i || early(e)) return; i--; s = snaps[i]; S.beats[i].show?.forEach(fixUp); if (S.code && s.out && !s.env) { const o = [s.out, s.err, s.line]; pyRun(); [s.out, s.err, s.line] = o; } show(); scrollUp(); };
    const scrollUp = () => { if (ph()) pad.scrollTop = 0; };
    function press(e) {
      if (early(e)) return;
      const b = S.beats[i]; if (!b || !b.ask || won) return next(); if (work && ph() && !S.code) { work = null; act(b); return scrollUp(); } const btn = $('.go', pad), sn = snaps[i];
      (b.show || []).forEach(k => sn[k] = s[k]); if (S.code) sn.src = s.src; /* so Back brings the player's own numbers back */
      if (S.code) pyRun();
      if (!b.work) { if (b.on) Object.assign(s, b.on); if (b.go) b.go(s); if (b.free || !b.ms) return b.free && S.code ? (act(b), won = true, $('.go', pad).textContent = 'Carry on') : next(); btn.disabled = true; playing = true; const c = $('.ctl', pad); if (c) c.inert = true; return animate(b.ms, () => { const id = busy; setTimeout(() => dead || id !== busy || next(), calm.matches ? 0 : 450); }); }
      const r = b.work(s); work = r; won = r.every(x => x[1]); tries++;
      if (won) { if (b.after) b.after(s); const y = S.beats[i + 1]; speak('m', ['That holds. Every line of it.', 'Yes. Nobody can argue with that page.', 'Good. That is how it is done.'][SCENES.indexOf(S) % 3], 'smile'); void y; }
      else { if (b.fail) b.fail(s); const m = b.noM && b.noM(s); m ? speak('m', m) : speak('v', b.no(s)); }
      act(b); if (!S.code && b.ms) animate(b.ms); ($('.work', pad) || $('.out', pad))?.scrollIntoView({ block: 'nearest', behavior: calm.matches ? 'auto' : 'smooth' });
      if (!won && tries > 1) $('#help', pad)?.classList.add('go2');
    }
    function help(e) { if (early(e)) return; const b = S.beats[i], n = Math.min(hint, b.hints.length - 1); speak('m', b.hints[n]); if (n === b.hints.length - 1) { Object.assign(s, b.sol); Object.keys(b.sol).forEach(k => k in S.ctl && fixUp(k)); s.out = null; s.err = null; work = null; act(b); } else if (work && ph()) { work = null; act(b); } hint++; scrollUp(); }

    function end() {
      const first = !D.done[S.id], was = shut(); D.done[S.id] ||= Date.now(); const nx = SCENES[SCENES.indexOf(S) + 1]; if (nx) D.at = nx.id; save(); const fin = shut() > was && closed(C), all = shut() === 8;
      speak('m', all && fin ? 'Sit down, partner. I will make the tea.' : fin ? `Case closed. ${PLACE[shut()]}. You paid for that.` : 'Before you go. Say it back to me in your own words. If you can explain it, you own it.', 'smile');
      const them = Art.CAST[C.who].name.split(' ')[0] === 'Mr' ? 'Mr Bose' : Art.CAST[C.who].name.split(' ')[0];
      pad.innerHTML = `<div class="term"><h2>${fin ? 'Case closed' : S.title}</h2><p>${first ? `Fee paid to the firm: <b>${K.rs(S.fee)}</b>. ` : ''}You now know <b>${S.word.toLowerCase().replace('sharpe', 'Sharpe').replace('kelly', 'Kelly').replace('black–scholes', 'Black–Scholes').replace('monte carlo', 'Monte Carlo')}</b>.</p>
        <label for="note"><b>How would you explain it to ${them}, in one or two sentences?</b></label><textarea id="note" rows="3" enterkeyhint="done" placeholder="In your own words. Nobody marks this.">${esc(D.note[S.id] || '')}</textarea><p>Your words are kept in the notebook, next to Meera’s. ${all && fin ? 'You have finished the eight weeks. The next step is real Python on your own computer, with real prices.' : ''}</p></div>
        <div class="bar">${nx ? '<button class="ghost" id="off">Office</button>' : ''}<button class="go">${nx ? (fin ? `Open case ${nx.case.n}` : `Next: ${nx.title}`) : 'Back to the office'}</button></div>`;
      $('#note').oninput = e => Save.note(S.id, e.target.value); $('#off')?.addEventListener('click', () => go('office')); $('.go', pad).onclick = () => go(nx ? 'scene-' + nx.id.replace('.', '-') : 'office'); i = S.beats.length;
    }
    const key = e => { if (e.repeat || e.target.closest('textarea,input,button')) return; if (e.key === 'ArrowRight' || e.key === 'Enter') { const b = S.beats[i]; if (!b?.ask || won) $('.go', pad)?.click(); } if (e.key === 'ArrowLeft') $('#back', pad)?.click(); };
    addEventListener('keydown', key); ro.observe(pad); 
    off = () => { dead = true; removeEventListener('keydown', key); ro.disconnect(); };
    show(); W_test = { get s() { return s; }, get i() { return i; }, S, beat: () => S.beats[i], set: o => { Object.assign(s, o); Object.keys(o).forEach(k => k in S.ctl && fixUp(k)); const t = $('textarea.code', pad); if (t) t.value = s.src; paint(); } };
  }
  /* words are drawn last, so no line ever crosses them */
  /* the handwritten rupee sign is wide and would touch the next digit */
  const ru = t => t.replace(/₹/g, '₹\u202f');
  const lift = o => { const t = []; return [o.replace(/<text.*?<\/text>/g, m => (t.push((m.includes('"hand') ? ru(m) : m).replace(/>-(?=\d)/, '>−')), '')).match(/<[^>]+>/g) || [], t]; };
  /* change only the strokes and words that are different, so a phone has little to do while a finger moves */
  const sheet = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), make = list => { sheet.innerHTML = list.join(''); return [...sheet.childNodes]; };
  const parts = t => [...t.matchAll(/([\w-]+)="([^"]*)"/g)], inner = t => t.slice(t.indexOf('>') + 1, t.lastIndexOf('<'));
  const patch = (n, a, b) => {
    const p = parts(a), q = parts(b), txt = b[1] === 't'; if (a.slice(0, 5) !== b.slice(0, 5) || p.length !== q.length || p.some((x, i) => x[1] !== q[i][1]) || txt && b.includes('&')) return false;
    q.forEach((x, i) => x[2] !== p[i][2] && n.setAttribute(x[1], x[2])); if (txt && inner(a) !== inner(b)) n.textContent = inner(b); return true;
  };
  const redraw = (g, list) => {
    const old = g.list || [], nodes = g.nodes || []; let a = 0, z = 0; const m = Math.min(old.length, list.length);
    while (a < m && old[a] === list[a]) a++; while (z < m - a && old[old.length - 1 - z] === list[list.length - 1 - z]) z++;
    const from = old.length - z, to = list.length - z, next = nodes.slice(0, a); let k = a;
    for (; k < from && k < to; k++) { let n = nodes[k]; if (old[k] !== list[k] && !patch(n, old[k], list[k])) { const [f] = make([list[k]]); n.replaceWith(f); n = f; } next.push(n); }
    for (let i = k; i < from; i++) nodes[i].remove();
    if (k < to) { const f = make(list.slice(k, to)); const before = nodes[from] || null; g[before ? 'insertBefore' : 'appendChild'](((d = document.createDocumentFragment()) => (d.append(...f), d))(), before); next.push(...f); }
    g.nodes = next.concat(nodes.slice(from)); g.list = list;
  };
  const tabKey = e => { if (e.key !== 'Tab' || e.shiftKey) return; e.preventDefault(); insert(e.target, '    '); };
  /* Enter keeps the indent, and adds four spaces after a colon, so nobody has to type spaces on a phone */
  const newLine = e => { if (!/^insert(LineBreak|Paragraph)$/.test(e.inputType)) return; const t = e.target, l = t.value.slice(0, t.selectionStart).split('\n').pop(), pad = l.match(/^ */)[0] + (/:\s*$/.test(l) ? '    ' : ''); if (!pad) return; e.preventDefault(); put(t, '\n' + pad); };
  /* on a phone long lines wrap, so the box grows to show all of the code */
  const grow = t => { if (!ph()) { t.style.height = ''; return; } const p = t.closest('.pad'), y = p.scrollTop, Y = scrollY; t.style.height = ''; t.style.height = t.scrollHeight + 4 + 'px'; p.scrollTop = y; if (scrollY !== Y) scrollTo(0, Y); };
  /* the phone keyboard opened: keep the box being written in on the screen */
  addEventListener('resize', () => { const t = document.activeElement; if (ph() && t?.id === 'note') t.scrollIntoView({ block: 'nearest' }); });
  const put = (t, x) => { t.setRangeText(x, t.selectionStart, t.selectionEnd, 'end'); t.dispatchEvent(new Event('input')); };
  /* the signs Python needs are hard to reach on a phone keyboard; pressing one must not close the keyboard */
  const KEYS = `<div class="keys" role="group" aria-label="Python signs">${['    ', '(', ')', '[', ']', '=', '*', '/', ':', '"', '_', '%'].map(k => `<button data-key='${k}'${k === '    ' ? ' aria-label="Indent">⇥' : `>${k}`}</button>`).join('')}</div>`;
  const wireKeys = (r, t) => { t.onfocus = () => t.parentNode.classList.add('on'); /* the row then stays, or it would slip away from under the next tap */ r.querySelectorAll('[data-key]').forEach(b => { b.onpointerdown = b.onmousedown = e => e.preventDefault(); b.onclick = () => { put(t, b.dataset.key); t.focus({ preventScroll: true }); }; }); };
  /* press and hold a plus or minus button to keep it going */
  const hold = (b, f) => { let t = 0, ran = false; const stop = () => { clearTimeout(t); t = 0; }; b.onpointerdown = e => { ran = false; if (e.button) return; const go = () => { if (!b.isConnected) return stop(); ran = true; f(); t = setTimeout(go, 70); }; t = setTimeout(go, 420); }; b.onpointerup = b.onpointerleave = b.onpointercancel = stop; b.oncontextmenu = e => e.preventDefault(); b.onclick = () => { stop(); if (!ran) f(); ran = false; }; };
  /* a tapped chip replaces the next ? if there is one, otherwise it goes in where the cursor was */
  function insert(t, x, pos) { const q = t.value.indexOf('?'), [a, b] = pos || [t.selectionStart, t.selectionEnd]; if (q >= 0 && x.trim() && !(pos && a !== b)) { t.value = t.value.slice(0, q) + x + t.value.slice(q + 1); t.selectionStart = t.selectionEnd = q + x.length; } else { t.value = t.value.slice(0, a) + x + t.value.slice(b); t.selectionStart = t.selectionEnd = a + x.length; } t.dispatchEvent(new Event('input')); }

  /* ---------- notebook ---------- */
  const head = t => `<div class="top"><button class="link" id="home" aria-label="Office">${ic(I.back)}<span>Office</span></button><h2>${t}</h2></div>`;
  function notebook() {
    app.innerHTML = head('Notebook') + `<div class="book"><div class="pad"><p class="ask">Everything you have learned, in plain words. ${Object.keys(D.done).length} of ${SCENES.length} ideas so far.</p>${CASES.map(c => `<h3>${c.week}</h3>` + c.scenes.map(S => D.done[S.id] ? `<details><summary>${S.word}</summary><div><p>${esc(S.plain)}</p><p class="f">${esc(S.formula)}</p><p><b>In real life.</b> ${esc(S.real)}</p><label for="n${S.id}"><b>In your own words</b></label><textarea id="n${S.id}" data-n="${S.id}" rows="3">${esc(D.note[S.id] || '')}</textarea><pre class="code">${esc(S.py)}</pre><div class="chips"><button data-py="${S.id}">Run this at the Python desk</button><button data-re="${S.id}">Replay the scene</button></div></div></details>` : `<p class="locked">Still to learn: ${S.title}</p>`).join('')).join('')}</div></div>${tabs('notebook')}`; wireTabs();
    $('#home').onclick = () => go('office');
    app.querySelectorAll('[data-n]').forEach(t => t.oninput = () => Save.note(t.dataset.n, t.value));
    app.querySelectorAll('[data-py]').forEach(b => b.onclick = () => { D.code = byId[b.dataset.py].py; save(); go('python'); });
    app.querySelectorAll('[data-re]').forEach(b => b.onclick = () => go('scene-' + b.dataset.re.replace('.', '-')));
  }
  /* ---------- python desk ---------- */
  function desk() {
    const list = SCENES.filter(s => D.done[s.id]); if (!D.code) D.code = SCENES[0].py;
    app.innerHTML = head('Python desk') + `<div class="book"><div class="pad"><p class="ask">Change any number and run it again. You cannot break anything.</p><div class="type"><textarea class="code" id="code" rows="${ph() ? 5 : 14}" spellcheck="false" autocapitalize="off" autocorrect="off" aria-label="Python code"></textarea>${KEYS}</div><div><button class="go" id="run">Run</button></div><div class="out" id="out" aria-live="polite">The answer appears here.</div><p>This is a small Python that lives in this page. It knows numbers, lists, loops, if, def, print, random and math. The full Python on a computer writes 160.0 where this one writes 160. Evergreen’s and the market’s returns are ready as fund and market.</p>${list.length ? `<b>Examples from your cases</b><div class="chips">${list.map(s => `<button data-e="${s.id}">${s.word}</button>`).join('')}</div>` : ''}</div></div>${tabs('python')}`; wireTabs();
    const t = $('#code'), o = $('#out'); t.value = D.code; t.onkeydown = tabKey; t.onbeforeinput = newLine; wireKeys(app, t); t.oninput = () => { D.code = t.value; save(); grow(t); }; grow(t); $('#home').onclick = () => go('office');
    const run = () => { const r = Py.run(t.value, Math.floor(Math.random() * 1e9), CASES[7].data()); o.className = 'out' + (r.err ? ' err' : ''); o.textContent = r.out.join('\n') + (r.err ? `${r.out.length ? '\n' : ''}Line ${r.line}: ${r.err}` : r.out.length ? '' : 'It ran, but nothing was printed. Use print( ) to see an answer.'); };
    $('#run').onclick = run; app.querySelectorAll('[data-e]').forEach(b => b.onclick = () => { t.value = D.code = byId[b.dataset.e].py; save(); grow(t); run(); scrollTo(0, 0); });
  }

  function route() { off(); off = () => { }; scrollTo(0, 0); const h = at, m = h.match(/^scene-(\d)-(\d)$/), S = m && byId[`${m[1]}.${m[2]}`]; document.body.className = S ? 'in-scene' : 'in-list'; S ? scene(S) : h === 'notebook' ? notebook() : h === 'python' ? desk() : office(); }
  const moved = () => { const h = location.hash.slice(1); if (h !== at) { at = h; route(); } };
  addEventListener('hashchange', moved);
  /* progress arrived from another device: show it, unless someone is in the middle of something */
  Save.onNews(fresh => { const y = scrollY, book = at === 'notebook'; if (/^(scene|python)/.test(at)) return; if (!fresh) { const t = $('#saved'); if (t) t.textContent = kept(); return; } if (book && $('details[open]')) return; book ? notebook() : office(); scrollTo(0, y); });
  route();
  /* work out the big sums while nobody is touching anything, so that no tap has to wait for them */
  const idle = f => window.requestIdleCallback ? requestIdleCallback(f, { timeout: 4000 }) : setTimeout(f, 200), warm = () => { const f = K.later.shift(); if (f) { f(); idle(warm); } };
  setTimeout(() => idle(warm), 500);
}
var W_test;
