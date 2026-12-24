/* Runs every check of both games in a real browser.   node tests/run.js [story|city] [word in a test's name]
   Each test is its own program and prints what it did; this file serves the games, runs four tests at a time and reads the answers. */
const http = require('http'), fs = require('fs'), path = require('path'), { spawn } = require('child_process');
const ROOT = path.join(__dirname, '..'), TYPE = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', webp: 'image/webp', png: 'image/png', txt: 'text/plain' };
const T = [
  ['story', 'cases.js'], ['story', 'python.js'], ['story', 'bugs.js', 'half,back,slide,swipe,won,twice,type'], ['story', 'bugs.js', 'keyboard,loop,news,paints,frame,reopen,turn'], ...[0, 1, 2, 3].map(k => ['story', 'bugs.js', 'same', k + '/4']), ['story', 'use.js', '390x664'], ['story', 'use.js', '1280x800'], ['story', 'glass.js', '390x664'], ['story', 'glass.js', '780x360'], ['story', 'monkey.js', '1', '30'], ['story', 'monkey.js', '2', '30'],
  ...['390x664', '360x640', '1280x800'].flatMap(z => [0, 1, 2, 3].map(k => ['story', 'play.js', z, k + '/4'])),
  ['city', 'drive.js'], ['city', 'touch.js'], ['city', 'shop.js'], ['city', 'traffic.js', 'traffic'], ...['shift,parcels', 'eggs,shops', 'tail,walker', 'token,cash', 'race,test'].map(j => ['city', 'jobs.js', j]),
];
const BAD = /\bFAIL\b|CRASH|PAGEERR|^!!|^ERR\b|problems [1-9]|diffs [1-9]|did not start|NOT FINISHED|"overlapping":[1-9]|"nan":[1-9]|quit ok false/m;
const server = http.createServer((q, r) => {
  let f = path.join(ROOT, path.normalize(decodeURIComponent(q.url.split(/[?#]/)[0]))); if (!f.startsWith(ROOT)) return r.writeHead(403).end();
  if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, 'index.html');
  fs.readFile(f, (e, d) => e ? r.writeHead(404).end() : r.writeHead(200, { 'content-type': TYPE[path.extname(f).slice(1)] || 'application/octet-stream' }).end(d));
});
server.listen(+process.env.PORT || 0, '127.0.0.1', async () => {
  const at = `http://127.0.0.1:${server.address().port}`; if (process.argv[2] === 'serve') return console.log('Both games are at ' + at + '  (Ctrl+C to stop)');
  const [, , part, word] = process.argv, todo = T.filter(t => (!part || t[0] === part) && (!word || t.join(' ').includes(word))); let bad = 0, n = todo.length; fs.mkdirSync(path.join(__dirname, 'shots'), { recursive: true });
  const one = async () => {
    for (let t; t = todo.shift();) await new Promise(done => {
      const t0 = Date.now(), p = spawn(process.execPath, [path.join(__dirname, t[0], t[1]), ...t.slice(2)], { cwd: __dirname, env: { ...process.env, STORY: at + '/show-your-working/index.html', CITY: at + '/paisa-city/index.html' } }); let out = '';
      p.stdout.on('data', d => out += d); p.stderr.on('data', d => out += d); const stop = setTimeout(() => { out += '\nCRASH took too long'; p.kill(); }, 240000);
      p.on('close', c => { clearTimeout(stop); const no = c !== 0 || BAD.test(out) || !out.trim(); if (no) bad++; console.log((no ? 'FAIL ' : 'ok   ') + t.join(' ') + '  ' + ((Date.now() - t0) / 1000).toFixed(0) + 's'); if (no) console.log(out.trim().split('\n').filter(l => BAD.test(l)).slice(0, 6).join('\n') || out.slice(-600)); done(); });
    });
  };
  await Promise.all([1, 2, 3, 4].map(one)); console.log(bad ? `${bad} of ${n} tests failed` : `all ${n} tests passed`); process.exit(bad ? 1 : 0);
});
