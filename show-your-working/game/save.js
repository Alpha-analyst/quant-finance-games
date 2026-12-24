/* Show your working: what the player has done.
   Kept in this browser straight away, and also in the game's own private store when the page has one,
   so a phone and a computer share the same progress. Nothing is written to the store before it has been read. */
const Save = (() => {
  const KEY = 'show-your-working-v1', now = () => Date.now();
  const blank = () => ({ done: {}, note: {}, nt: {}, at: '1.1', code: '', run: null, ts: 0, wipe: 0 });
  const D = blank();
  let doc = null, heard = false, works = false, timer = 0, busy = false, again = false, sent = '', tries = 0, news = () => { };

  /* older saves had no times in them: count what they hold as done now */
  const upgrade = d => { const o = { ...blank(), ...d }, t = now(); o.done = { ...o.done }; o.nt = { ...o.nt }; for (const k in o.done) if (o.done[k] === 1) o.done[k] = t; for (const k in o.note) o.nt[k] ||= t; return o; };
  /* two devices: keep every finished scene and the newest wording of each note; a later "clear" beats both */
  const merge = (a, b) => {
    const wipe = Math.max(a.wipe, b.wipe), top = b.ts > a.ts ? b : a, o = { ...blank(), ...(top.ts > wipe ? top : {}), wipe, ts: top.ts, done: {}, note: {}, nt: {} };
    for (const x of [a, b]) {
      for (const k in x.done) if (x.done[k] > wipe) o.done[k] = Math.min(o.done[k] || Infinity, x.done[k]);
      for (const k in x.nt) if (x.nt[k] > wipe && x.nt[k] > (o.nt[k] || 0)) { o.nt[k] = x.nt[k]; o.note[k] = x.note[k] || ''; }
    }
    return o;
  };
  const mark = d => JSON.stringify([d.ts, d.wipe, Object.entries(d.done).sort(), Object.entries(d.nt).sort()]);
  const local = () => { try { localStorage.setItem(KEY, JSON.stringify(D)); } catch { } };
  const pack = () => { const t = JSON.stringify(D); return t.length < 2e5 ? t : JSON.stringify({ ...D, run: null }); };

  const send = async () => {
    clearTimeout(timer); timer = 0;
    if (!doc || !heard) return;
    if (busy) { again = true; return; }
    const json = pack(); if (json === sent) return;
    busy = true;
    try { await doc.set({ json }); sent = json; works = true; tries = 0; }
    catch (e) { if (e?.code !== 'invalid_argument' && tries++ < 2) timer = setTimeout(send, 3000 + Math.random() * 3000); else works = false; }
    busy = false;
    if (again) { again = false; later(); }
  };
  const later = () => { if (!doc || !heard) return; clearTimeout(timer); timer = setTimeout(send, 1200); };

  try { const d = JSON.parse(localStorage.getItem(KEY)); if (d) Object.assign(D, upgrade(d)); } catch { }
  /* leaving the app on a phone may close the page without warning */
  addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden' && timer) send(); });

  (async () => {
    const c = self.claude; if (!c?.use) return;
    const [db, user] = await Promise.all([c.use('db'), c.use('user')]), id = db && user && await user.id(); if (!id) return;
    doc = db.doc(`data/users/${id}/progress`);
    doc.onSnapshot(s => {
      if (s.metadata.hasPendingWrites) return;
      let theirs = null; try { if (s.exists) theirs = upgrade(JSON.parse(s.data().json)); } catch { }
      const was = mark(D), wasOn = works;
      if (theirs) { Object.assign(D, merge(D, theirs)); if (mark(D) !== was) local(); }
      if (!s.metadata.fromCache) { heard = works = true; if (D.ts && (!theirs || mark(D) !== mark(theirs))) later(); }
      if (mark(D) !== was || works !== wasOn) news(mark(D) !== was);
    }, () => { doc = null; works = false; news(false); });
  })().catch(() => { });

  return {
    D,
    save() { D.ts = now(); local(); later(); },
    note(id, t) { D.note[id] = t; D.nt[id] = now(); this.save(); },
    wipe() { Object.assign(D, blank(), { wipe: now(), ts: now() }); local(); later(); },
    onNews(f) { news = f; },
    get shared() { return works; }
  };
})();
