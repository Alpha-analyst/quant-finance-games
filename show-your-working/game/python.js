/* Show your working, part 2: a small Python.
   It runs the parts of Python the last case needs: numbers, lists, for, while, if, def, print, sum, len, range, random and math. Errors are in plain words. */
const Py = (() => {
  class Oops extends Error { constructor(m, line) { super(m); this.line = line; } }
  const KEY = new Set('if elif else for while in def return and or not True False None import from as break continue pass'.split(' '));

  function lex(src) {
    const out = [], stack = [0]; let depth = 0;
    src.replace(/\t/g, '    ').split('\n').forEach((raw, i) => {
      const line = i + 1; let s = raw, p = 0;
      if (!depth) {
        if (!s.trim() || s.trim()[0] === '#') return;
        const ind = s.match(/^ */)[0].length;
        if (ind > stack[stack.length - 1]) { stack.push(ind); out.push({ t: 'in', line }); }
        while (ind < stack[stack.length - 1]) { stack.pop(); out.push({ t: 'out', line }); }
        if (ind !== stack[stack.length - 1]) throw new Oops('The spaces at the start of this line do not match the lines above it.', line);
        p = ind;
      }
      while (p < s.length) {
        const r = s.slice(p); let m;
        if (m = r.match(/^\s+/)) { p += m[0].length; continue; }
        if (r[0] === '#') break;
        if (m = r.match(/^(\d[\d_]*\.?\d*(e[-+]?\d+)?|\.\d+)/i)) out.push({ t: 'num', v: parseFloat(m[0].replace(/_/g, '')), line });
        else if (m = r.match(/^f?("([^"\\]|\\.)*"|'([^'\\]|\\.)*')/)) { const f = m[0][0] === 'f'; out.push({ t: f ? 'fstr' : 'str', v: m[0].slice(f ? 2 : 1, -1).replace(/\\n/g, '\n').replace(/\\(.)/g, '$1'), line }); }
        else if (m = r.match(/^[A-Za-z_]\w*/)) out.push({ t: KEY.has(m[0]) ? m[0] : 'name', v: m[0], line });
        else if (m = r.match(/^(\*\*=|\/\/=|\*\*|\/\/|==|!=|<=|>=|\+=|-=|\*=|\/=|[-+*\/%<>=()[\]{},:.])/)) { if ('([{'.includes(m[0])) depth++; if (')]}'.includes(m[0])) depth = Math.max(0, depth - 1); out.push({ t: m[0], line }); }
        else throw new Oops(r[0] === '?' ? 'The question mark is a gap. Put your own code there.' : `Python does not know the sign ${r[0]} here.`, line);
        p += m[0].length;
      }
      if (!depth) out.push({ t: 'nl', line });
    });
    if (depth) throw new Oops('A bracket was opened and never closed.', src.split('\n').length);
    while (stack.length > 1) { stack.pop(); out.push({ t: 'out', line: src.split('\n').length }); }
    out.push({ t: 'end', line: src.split('\n').length }); return out;
  }

  function parse(src) {
    const T = lex(src); let i = 0;
    const at = (...t) => t.includes(T[i].t), eat = t => at(t) ? T[i++] : null;
    const name = t => ({ nl: 'the end of the line', in: 'extra spaces', out: 'the end of the block', end: 'the end' }[t.t] || t.v || t.t);
    const need = (t, why) => eat(t) || bad(why || `Python expected ${t} here but found ${name(T[i])}.`);
    const bad = m => { throw new Oops(m, T[i].line); };
    const block = () => { need(':', 'This line needs a colon : at its end.'); if (!eat('nl')) { const s = stmt(); return [s]; } need('in', 'The line after the colon must start with four spaces.'); const b = []; while (!at('out', 'end')) b.push(stmt()); eat('out'); return b; };
    function stmt() {
      const line = T[i].line;
      if (at('in')) bad('This line has extra spaces at the start.');
      if (eat('if')) { const c = [[expr(), block()]]; let e = null; while (eat('elif')) c.push([expr(), block()]); if (eat('else')) e = block(); return { k: 'if', c, e, line }; }
      if (eat('while')) return { k: 'while', c: expr(), b: block(), line };
      if (eat('for')) { const v = [need('name').v]; while (eat(',')) v.push(need('name').v); need('in'); return { k: 'for', v, it: expr(), b: block(), line }; }
      if (eat('def')) { const n = need('name').v, a = []; need('('); while (!at(')')) { a.push(need('name').v); if (!eat(',')) break; } need(')'); return { k: 'def', n, a, b: block(), line }; }
      let s;
      if (eat('return')) s = { k: 'ret', e: at('nl') ? null : expr() };
      else if (eat('import')) { do { need('name'); if (eat('as')) need('name'); } while (eat(',')); s = { k: 'pass' }; }
      else if (eat('from')) { bad('Write "import random" instead of "from ... import".'); }
      else if (eat('break')) s = { k: 'break' }; else if (eat('continue')) s = { k: 'cont' }; else if (eat('pass')) s = { k: 'pass' };
      else {
        const e = expr();
        if (eat('=')) { if (!['name', 'idx'].includes(e.k)) bad('Only a name can go on the left of the = sign.'); s = { k: 'set', to: e, e: expr() }; }
        else if (at('+=', '-=', '*=', '/=', '//=', '**=')) { const o = T[i++].t.slice(0, -1); s = { k: 'set', to: e, e: { k: 'bin', o, a: e, b: expr(), line } }; }
        else s = { k: 'do', e };
      }
      s.line = line; if (!at('end', 'out')) need('nl', `Python expected the line to end, but found ${name(T[i])}.`); return s;
    }
    const expr = () => { const a = or(); if (at('if')) { i++; const c = or(); need('else'); return { k: 'tern', a, c, b: expr() }; } return a; };
    const left = (next, ...ops) => () => { let a = next(); while (at(...ops)) { const t = T[i++]; a = { k: 'bin', o: t.t, a, b: next(), line: t.line }; } return a; };
    const pow = () => { const a = post(); if (at('**')) { const line = T[i++].line; return { k: 'bin', o: '**', a, b: un(), line }; } return a; };
    const un = () => at('-') ? (i++, { k: 'neg', a: un() }) : at('+') ? (i++, un()) : pow();
    const mul = left(un, '*', '/', '//', '%'), add = left(mul, '+', '-');
    const cmp = () => { let a = add(), r = null; while (at('<', '>', '<=', '>=', '==', '!=', 'in')) { const t = T[i++], b = add(), c = { k: 'bin', o: t.t, a, b, line: t.line }; r = r ? { k: 'and', a: r, b: c } : c; a = b; } return r || a; };
    const not = () => eat('not') ? { k: 'not', a: not() } : cmp();
    const and = () => { let a = not(); while (eat('and')) a = { k: 'and', a, b: not() }; return a; };
    const or = () => { let a = and(); while (eat('or')) a = { k: 'or', a, b: and() }; return a; };
    function post() {
      let a = atom();
      for (;;) {
        const line = T[i].line;
        if (eat('(')) { const g = []; while (!at(')')) { const e = expr(); if (at('for')) { g.push(comp(e)); break; } g.push(e); if (!eat(',')) break; } need(')', 'A bracket ) is missing.'); a = { k: 'call', f: a, g, line }; }
        else if (eat('[')) { let b = at(':') ? null : expr(); if (eat(':')) { const c = at(']') ? null : expr(); need(']'); a = { k: 'cut', a, b, c, line }; } else { need(']', 'A square bracket ] is missing.'); a = { k: 'idx', a, b, line }; } }
        else if (eat('.')) a = { k: 'dot', a, n: need('name').v, line };
        else return a;
      }
    }
    const comp = e => { need('for'); const v = [need('name').v]; while (eat(',')) v.push(need('name').v); need('in'); const it = or(); let c = null; if (eat('if')) c = or(); return { k: 'comp', e, v, it, c, line: T[i].line }; };
    function atom() {
      const t = T[i];
      if (eat('num') || eat('str')) return { k: 'lit', v: t.v };
      if (eat('fstr')) { const parts = []; let last = 0; t.v.replace(/\{([^{}:]+)(?::([^{}]*))?\}/g, (m, e, f, p) => { parts.push(t.v.slice(last, p), { e: parse(e.trim())[0].e, f }); last = p + m.length; }); parts.push(t.v.slice(last)); return { k: 'fstr', parts, line: t.line }; }
      if (eat('True')) return { k: 'lit', v: true }; if (eat('False')) return { k: 'lit', v: false }; if (eat('None')) return { k: 'lit', v: null };
      if (eat('name')) return { k: 'name', v: t.v, line: t.line };
      if (eat('(')) { const e = expr(); need(')', 'A bracket ) is missing.'); return e; }
      if (eat('[')) { const a = []; while (!at(']')) { const e = expr(); if (at('for')) { const c = comp(e); need(']'); return c; } a.push(e); if (!eat(',')) break; } need(']', 'A square bracket ] is missing.'); return { k: 'list', a }; }
      bad(`Something is missing before ${name(t)}.`);
    }
    const out = []; while (!at('end')) out.push(stmt()); return out;
  }

  const show = (v, q) => v === true ? 'True' : v === false ? 'False' : v == null ? 'None' : Array.isArray(v) ? '[' + v.map(x => show(x, 1)).join(', ') + ']' : typeof v === 'string' ? (q ? `'${v}'` : v) : typeof v === 'function' || v.def ? '<function>' : typeof v === 'object' ? '<module>' : Number.isInteger(v) && Math.abs(v) < 1e16 ? String(v) : String(+v.toPrecision(16)).length > 17 ? String(+v.toPrecision(16)) : String(v);
  const kind = v => Array.isArray(v) ? 'a list' : typeof v === 'string' ? 'text' : typeof v === 'number' ? 'a number' : v == null ? 'nothing (None)' : typeof v === 'boolean' ? 'True or False' : 'a function';

  function run(src, seed = 7, vars = {}) {
    const out = [], G = Object.assign(Object.create(null), vars); let steps = 0, line = 1, deep = 0; const R = K.rng(seed);
    const die = m => { throw new Oops(m, line); }, B = {}, C = {}, stop = {};
    /* a list or text that keeps growing would use up the phone's memory long before the step limit is reached */
    const room = n => { if (n > 2e5) die('This has grown past 200,000 items. Is there a loop that never ends?'); steps += n >> 3; };
    const nums = (a, f) => (Array.isArray(a) || die(`${f} needs a list, but got ${kind(a)}.`), a.forEach(x => typeof x === 'number' || die(`${f} found ${kind(x)} inside the list. It needs numbers.`)), a);
    const one = (x, f) => typeof x === 'number' ? x : die(`${f} needs a number, but got ${kind(x)}.`);
    const lib = {
      print: (...a) => { if (out.length > 400) die('That printed more than 400 lines. Is print inside a loop by mistake?'); out.push(a.map(x => show(x)).join(' ')); return null; },
      sum: a => K.sum(nums(a, 'sum')), len: a => a?.length ?? die(`len needs a list, but got ${kind(a)}.`),
      range: (a, b, s = 1) => { if (b === undefined) { b = a; a = 0; } const o = []; if (Math.abs((b - a) / s) > 1e6) die('That range is too long for this page.'); for (let x = a; s > 0 ? x < b : x > b; x += s) o.push(x); return o; },
      round: (x, d = 0) => { const m = 10 ** d; return Math.round((one(x, 'round') + Number.EPSILON * x) * m) / m; }, abs: x => Math.abs(one(x, 'abs')),
      min: (...a) => Math.min(...nums(a.length > 1 ? a : a[0], 'min')), max: (...a) => Math.max(...nums(a.length > 1 ? a : a[0], 'max')),
      sorted: a => [...nums(a, 'sorted')].sort((x, y) => x - y), int: x => Math.trunc(+x), float: x => +x, str: x => show(x), list: a => [...a],
      zip: (...a) => Array.from({ length: Math.min(...a.map(x => x.length)) }, (_, i) => a.map(x => x[i])), enumerate: a => a.map((x, i) => [i, x])
    };
    const mod = {
      random: { random: () => R(), gauss: (m, s) => m + s * K.gauss(R), uniform: (a, b) => a + (b - a) * R(), choice: a => a[Math.floor(R() * a.length)], randint: (a, b) => a + Math.floor(R() * (b - a + 1)), seed: () => null },
      math: { sqrt: x => x < 0 ? die('You cannot take the square root of a negative number.') : Math.sqrt(x), exp: Math.exp, log: Math.log, pi: Math.PI }
    };
    const truth = v => Array.isArray(v) || typeof v === 'string' ? v.length > 0 : !!v;
    const get = (n, E) => { for (const S of [E, G, lib, mod]) if (S && n in S) return S[n]; die(`Python does not know the name "${n}". Check the spelling, or set it on an earlier line.`); };
    const bin = (o, a, b) => {
      if (o === '==') return show(a, 1) === show(b, 1); if (o === '!=') return show(a, 1) !== show(b, 1); if (o === 'in') return b.includes(a);
      if (o === '+' && Array.isArray(a) && Array.isArray(b)) { room(a.length + b.length); return a.concat(b); } if (o === '+' && typeof a === 'string' && typeof b === 'string') { room(a.length + b.length); return a + b; }
      if (o === '*' && typeof a === 'number' && (Array.isArray(b) || typeof b === 'string')) [a, b] = [b, a];
      if (o === '*' && typeof b === 'number' && (Array.isArray(a) || typeof a === 'string')) { const n = Math.max(0, Math.floor(b)); room(a.length * n); return typeof a === 'string' ? a.repeat(n) : Array.from({ length: n }, () => a).flat(1); }
      if (typeof a === 'boolean') a = +a; if (typeof b === 'boolean') b = +b;
      if (typeof a !== 'number' || typeof b !== 'number') die(`You cannot use ${o} between ${kind(a)} and ${kind(b)}.`);
      if (!b && ['/', '//', '%'].includes(o)) die('This divides by zero.');
      switch (o) { case '+': return a + b; case '-': return a - b; case '*': return a * b; case '/': return a / b; case '//': return Math.floor(a / b); case '%': return ((a % b) + b) % b; case '**': return a ** b; case '<': return a < b; case '>': return a > b; case '<=': return a <= b; case '>=': return a >= b; }
    };
    function ev(e, E) {
      if (++steps > 6e6) die('This is taking too long. Is there a loop that never ends?'); if (e.line) line = e.line;
      switch (e.k) {
        case 'lit': return e.v; case 'name': return get(e.v, E); case 'list': return e.a.map(x => ev(x, E));
        case 'neg': return -one(ev(e.a, E), 'The minus sign'); case 'not': return !truth(ev(e.a, E));
        case 'and': { const a = ev(e.a, E); return truth(a) ? ev(e.b, E) : a; } case 'or': { const a = ev(e.a, E); return truth(a) ? a : ev(e.b, E); }
        case 'tern': return truth(ev(e.c, E)) ? ev(e.a, E) : ev(e.b, E);
        case 'bin': { const a = ev(e.a, E), b = ev(e.b, E); line = e.line; return bin(e.o, a, b); }
        case 'fstr': return e.parts.map(p => { if (typeof p === 'string') return p; const v = ev(p.e, E), m = /^(,?)(?:\.(\d+))?([f%]?)$/.exec(p.f || ''); return p.f && m && typeof v === 'number' ? (m[3] === '%' ? (v * 100).toFixed(m[2] ?? 6) + '%' : m[1] ? v.toLocaleString('en-US', { minimumFractionDigits: +(m[2] || 0), maximumFractionDigits: +(m[2] || 0) }) : v.toFixed(m[2] ?? 6)) : show(v); }).join('');
        case 'comp': { const o = [], S = Object.create(E || null); for (const x of ev(e.it, E)) { if (e.v.length > 1) e.v.forEach((n, i) => S[n] = x[i]); else S[e.v[0]] = x; if (!e.c || truth(ev(e.c, S))) o.push(ev(e.e, S)); } return o; }
        case 'idx': { const a = ev(e.a, E), i = ev(e.b, E); line = e.line; if (!Array.isArray(a) && typeof a !== 'string') die(`You can only use [ ] on a list, not on ${kind(a)}.`); const j = i < 0 ? a.length + i : i; if (!(j in Object(a))) die(`The list has ${a.length} items, so there is no item number ${i}.`); return a[j]; }
        case 'cut': return ev(e.a, E).slice(e.b ? ev(e.b, E) : 0, e.c ? ev(e.c, E) : undefined);
        case 'dot': { const a = ev(e.a, E); line = e.line; if (Array.isArray(a)) { if (e.n === 'append') return x => { if (a.length >= 2e5) room(a.length + 1); a.push(x); return null; }; if (e.n === 'count') return x => a.filter(y => y === x).length; } if (a && typeof a === 'object' && e.n in a) return a[e.n]; die(`There is nothing called .${e.n} here.`); }
        case 'call': { const f = ev(e.f, E), g = e.g.map(x => ev(x, E)); line = e.line; if (typeof f === 'function') return f(...g); if (!f || !f.def) die(`This is ${kind(f)}, so it cannot be called with ( ).`); if (g.length !== f.a.length) die(`${f.n} needs ${f.a.length} value${f.a.length === 1 ? '' : 's'} in its brackets, but got ${g.length}.`); const S = Object.create(null); f.a.forEach((n, i) => S[n] = g[i]); if (++deep > 400) die(`${f.n} keeps calling itself and never stops.`); const r = body(f.b, S); deep--; return r && r.ret !== undefined ? r.ret : null; }
      }
    }
    function body(b, E) { for (const s of b) { const r = ex(s, E); if (r) return r; } }
    function loop(b, E) { const r = body(b, E); return r === B ? 'stop' : r === C || !r ? null : r; }
    function ex(s, E) {
      if (++steps > 6e6) die('This is taking too long. Is there a loop that never ends?'); line = s.line; const S = E || G;
      switch (s.k) {
        case 'do': ev(s.e, E); return; case 'pass': return; case 'break': return B; case 'cont': return C;
        case 'set': { const v = ev(s.e, E); if (s.to.k === 'name') S[s.to.v] = v; else { const a = ev(s.to.a, E), i = ev(s.to.b, E); a[i < 0 ? a.length + i : i] = v; } return; }
        case 'def': S[s.n] = { def: 1, n: s.n, a: s.a, b: s.b }; return; case 'ret': return { ret: s.e ? ev(s.e, E) : null };
        case 'if': for (const [c, b] of s.c) if (truth(ev(c, E))) return body(b, E); return s.e ? body(s.e, E) : undefined;
        case 'while': while (truth(ev(s.c, E))) { const r = loop(s.b, E); if (r === 'stop') break; if (r) return r; } return;
        case 'for': { const it = ev(s.it, E); line = s.line; if (!Array.isArray(it) && typeof it !== 'string') die(`for needs a list to walk through, but got ${kind(it)}.`); for (const x of it) { if (s.v.length > 1) s.v.forEach((n, i) => S[n] = x[i]); else S[s.v[0]] = x; const r = loop(s.b, E); if (r === 'stop') break; if (r) return r; } return; }
      }
    }
    try { body(parse(src), null); return { ok: true, out, env: G }; }
    catch (e) { if (e instanceof RangeError) return { ok: false, out, env: G, err: 'This got too big or went round too many times. Try smaller numbers.', line }; if (!(e instanceof Oops)) return { ok: false, out, env: G, err: 'Python got confused here. Check the line for typing slips.', line }; return { ok: false, out, env: G, err: e.message, line: e.line }; }
  }
  return { run, show };
})();
if (typeof module !== 'undefined') module.exports = { Py };
