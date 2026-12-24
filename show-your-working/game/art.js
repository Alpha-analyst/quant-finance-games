/* Show your working, part 3: the drawings. Light always comes from the window on the left. */
const Art = (() => {
  const CAST = {
    meera: { name: 'Meera Sanyal', skin: '#b67a50', hair: '#3b3238', style: 'bun', coat: '#1f5a4c', coat2: '#174439', shirt: '#f3e6cf', lapel: 1, glasses: 1, brow: 1.5, mouth: 'dry', streak: 1 },
    vikram: { name: 'Vikram Malhotra', skin: '#cf9566', hair: '#17141c', style: 'slick', coat: '#2b3350', coat2: '#1e2439', shirt: '#ffffff', lapel: 1, tie: '#b3132f', square: 1, brow: -3, mouth: 'smirk', stripe: 1 },
    farida: { name: 'Farida', skin: '#a56a42', hair: '#1f1719', style: 'pony', coat: '#b99a5b', coat2: '#9a7e45', shirt: '#b99a5b', collar: 1, brow: 1, mouth: 'smile' },
    bose: { name: 'Mr Bose', skin: '#c18c62', hair: '#e9e4dc', style: 'bald', coat: '#8a4b2a', coat2: '#6f3a1f', shirt: '#dfe7ea', vee: 1, round: 1, tache: '#e9e4dc', brow: 2, mouth: 'smile' },
    ila: { name: 'Ila Dutta', skin: '#8f5b3b', hair: '#241a1c', style: 'long', coat: '#177a86', coat2: '#0f5d67', shirt: '#177a86', scarf: '#f2b632', brow: 1, mouth: 'smile' },
    joseph: { name: 'Joseph', skin: '#7a4a2f', hair: '#1a1312', style: 'cap', coat: '#f4f0e8', coat2: '#d8d0c2', shirt: '#f4f0e8', collar: 1, beard: '#1a1312', brow: 1.5, mouth: 'smile' },
    imran: { name: 'Imran', skin: '#b27b50', hair: '#241b18', style: 'crop', coat: '#3f6fa8', coat2: '#31588a', shirt: '#3f6fa8', collar: 1, beard: '#241b18', brow: 2.5, mouth: 'flat', stripe: 1 },
    savitri: { name: 'Savitri', skin: '#88522f', hair: '#1c1416', style: 'part', coat: '#e0662a', coat2: '#b94d1a', shirt: '#7a1f4a', sari: '#f0b429', bindi: 1, brow: 1, mouth: 'smile' },
    anita: { name: 'Anita D’Souza', skin: '#c68f68', hair: '#6d6468', style: 'bob', coat: '#6b2145', coat2: '#511634', shirt: '#f0dfe4', lapel: 1, pearls: 1, brow: 2.5, mouth: 'flat' }
  };
  const dark = (h, k = .82) => '#' + [1, 3, 5].map(i => Math.round(parseInt(h.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('');
  let uid = 0;
  function bust(k, mood) {
    const c = CAST[k], id = 'b' + uid++, sk2 = dark(c.skin, .84), mouth = mood || c.mouth; let o = '';
    const hairBack = { bun: `<circle cx="120" cy="42" r="27"/><path d="M68 118Q60 50 120 48T172 118Q176 150 164 160H76Q64 150 68 118Z"/>`, pony: `<path d="M150 70Q206 76 196 150Q192 196 176 214Q182 160 158 130Z"/><path d="M68 112Q62 50 120 48T172 112L164 140H76Z"/>`, long: `<path d="M64 120Q54 44 120 42T176 120Q184 190 198 226Q170 236 158 214H82Q68 238 42 224Q58 188 64 120Z"/>`, bob: `<path d="M62 122Q54 44 120 42T178 122Q184 164 170 182H150V120H90V182H70Q56 164 62 122Z"/>`, part: `<path d="M66 118Q60 48 120 46T174 118Q178 158 160 172Q188 210 178 262Q160 262 158 214L150 160H80Q62 150 66 118Z"/>` }[c.style] || '';
    o += `<g fill="${c.hair}">${hairBack}</g>`;
    /* body */
    o += `<clipPath id="${id}"><path d="M18 320Q18 232 76 214L104 200H136L164 214Q222 232 222 320Z"/></clipPath><path d="M18 320Q18 232 76 214L104 200H136L164 214Q222 232 222 320Z" fill="${c.coat}"/><g clip-path="url(#${id})">`;
    if (c.stripe) o += Array.from({ length: 13 }, (_, i) => `<path d="M${20 + i * 17} 200V320" stroke="#fff" stroke-opacity=".16" stroke-width="1.6"/>`).join('');
    o += `<path d="M150 200Q196 240 184 320H230V200Z" fill="${c.coat2}" opacity=".75"/>`;
    if (c.lapel || c.vee) o += `<path d="M96 200L120 286L144 200Z" fill="${c.shirt}"/>`;
    if (c.tie) o += `<path d="M112 214H128L133 262L120 292L107 262Z" fill="${c.tie}"/><path d="M110 206H130L126 220H114Z" fill="${dark(c.tie)}"/>`;
    if (c.lapel) o += `<path d="M98 198L78 226L96 236L88 246L118 306L122 292Z" fill="${dark(c.coat, 1.14 > 1 ? .9 : 1)}"/><path d="M142 198L162 226L144 236L152 246L122 306L120 292Z" fill="${c.coat2}"/>`;
    if (c.square) o += `<path d="M168 252L176 240L184 250L190 242L192 260H168Z" fill="#fbeea0"/>`;
    if (c.collar) o += `<path d="M100 200L88 226L118 236L120 214Z" fill="${dark(c.coat, .93)}"/><path d="M140 200L152 226L122 236L120 214Z" fill="${c.coat2}"/><path d="M120 236V320" stroke="${c.coat2}" stroke-width="3"/>`;
    if (c.scarf) o += `<path d="M78 208Q120 246 164 208L172 228Q122 268 70 228Z" fill="${c.scarf}"/><path d="M96 238L84 320H112L118 246Z" fill="${dark(c.scarf, .9)}"/>`;
    if (c.sari) o += `<path d="M40 216L170 320H20Z" fill="${c.sari}"/><path d="M58 210L190 320H168L46 218Z" fill="${dark(c.sari, .86)}"/>`;
    if (c.pearls) o += [...Array(9)].map((_, i) => `<circle cx="${94 + i * 6.5}" cy="${(212 + Math.sin(i / 8 * Math.PI) * 18).toFixed(1)}" r="3.6" fill="#fff"/>`).join('');
    o += '</g>';
    /* neck, head, shade */
    o += `<path d="M102 164H138V204Q120 224 102 204Z" fill="${sk2}"/><path d="M102 176Q120 194 138 176V186Q120 204 102 186Z" fill="${dark(c.skin, .7)}"/>`;
    o += `<ellipse cx="72" cy="126" rx="8" ry="12" fill="${c.skin}"/><ellipse cx="168" cy="126" rx="8" ry="12" fill="${sk2}"/>`;
    const head = 'M72 108Q72 58 120 58T168 108Q168 150 148 170Q134 184 120 184T92 170Q72 150 72 108Z';
    o += `<clipPath id="${id}h"><path d="${head}"/></clipPath><path d="${head}" fill="${c.skin}"/><g clip-path="url(#${id}h)"><path d="M146 50Q158 120 132 190H180V50Z" fill="${sk2}"/>${c.beard ? `<path d="M70 128Q82 142 96 144Q120 134 144 144Q158 142 170 128V190H70Z" fill="${c.beard}"/>` : ''}</g>`;
    /* face */
    const by = 104 - Math.abs(c.brow) * .4, tilt = c.brow;
    o += `<g stroke="${c.style === 'bald' ? '#cfc7bb' : c.hair}" stroke-width="4.5" stroke-linecap="round" fill="none"><path d="M88 ${by + (tilt < 0 ? 0 : tilt)}Q98 ${by - 5} 109 ${by - (tilt < 0 ? tilt : 0)}"/><path d="M131 ${by - (tilt < 0 ? tilt : 0)}Q142 ${by - 5} 152 ${by + (tilt < 0 ? 0 : tilt)}"/></g>`;
    o += `<g fill="#1b1416"><ellipse cx="99" cy="119" rx="4.6" ry="5.6"/><ellipse cx="141" cy="119" rx="4.6" ry="5.6"/></g><g fill="#fff"><circle cx="97.5" cy="117" r="1.6"/><circle cx="139.500" cy="117" r="1.6"/></g>`;
    o += `<path d="M120 118Q126 134 122 138Q117 140 113 137" fill="none" stroke="${dark(c.skin, .62)}" stroke-width="3" stroke-linecap="round"/>`;
    if (c.tache) o += `<path d="M98 150Q120 136 142 150Q132 154 120 149Q108 154 98 150Z" fill="${c.tache}"/>`;
    const lip = c.beard ? '#e9b9a0' : '#5a2320';
    o += ({ smile: `<path d="M105 155Q120 168 136 154" />`, dry: `<path d="M106 157Q122 162 136 154"/>`, flat: `<path d="M107 158H134"/>`, smirk: `<path d="M106 159Q124 162 138 150"/>`, upset: `<path d="M106 161Q120 151 135 160"/>` }[mouth]).replace('/>', ` fill="none" stroke="${lip}" stroke-width="4" stroke-linecap="round"/>`);
    if (c.bindi) o += '<circle cx="120" cy="96" r="4.500" fill="#c8102e"/>';
    if (c.glasses) o += '<g fill="#ffffff" fill-opacity=".16" stroke="#221a1d" stroke-width="3.6"><rect x="82" y="107" width="32" height="24" rx="8"/><rect x="126" y="107" width="32" height="24" rx="8"/><path d="M114 116Q120 112 126 116" fill="none"/></g>';
    if (c.round) o += '<g fill="#ffffff" fill-opacity=".18" stroke="#6b4a2a" stroke-width="3.4"><circle cx="99" cy="119" r="15"/><circle cx="141" cy="119" r="15"/><path d="M114 118Q120 113 126 118" fill="none"/></g>';
    /* hair in front */
    const front = { bun: '<path d="M70 114Q66 54 120 52T170 114Q160 84 134 76Q100 78 84 92Q74 100 70 114Z"/>', pony: '<path d="M70 112Q66 54 120 52T170 112Q160 82 140 76Q92 74 70 112Z"/>', long: '<path d="M70 116Q64 50 120 50T170 116Q164 86 122 74Q88 84 70 116Z"/>', bob: '<path d="M68 122Q60 48 120 48T172 122Q166 92 150 82Q110 92 84 84Q72 98 68 122Z"/>', part: '<path d="M70 118Q64 50 120 50T170 118Q164 84 120 66Q76 84 70 118Z"/>', slick: '<path d="M70 108Q58 48 118 44Q178 42 171 108Q166 86 152 76Q112 82 88 74Q74 86 70 108Z"/><path d="M86 66Q120 50 156 64" fill="none" stroke="#4a4458" stroke-width="3"/>', crop: '<path d="M70 106Q64 50 120 48T170 106Q164 84 152 78H88Q76 86 70 106Z"/>', bald: '<path d="M70 124Q58 104 72 88Q78 98 78 126Z"/><path d="M170 124Q182 104 168 88Q162 98 162 126Z"/>', cap: '' }[c.style];
    o += `<g fill="${c.hair}">${front}</g>`;
    if (c.streak) o += '<path d="M118 53Q98 60 84 90Q104 72 128 70Z" fill="#cfc6c4"/>';
    if (c.style === 'cap') o += `<path d="M72 92Q52 74 66 52Q74 34 98 38Q120 18 144 38Q170 34 174 56Q186 76 168 92Z" fill="#fffdf6"/><path d="M144 38Q170 34 174 56Q186 76 168 92H146Q160 66 144 38Z" fill="#dcd4c4"/><path d="M71 90H169V102H71Z" fill="#e8e0d0"/>`;
    return o;
  }
  const portrait = (k, mood) => `<svg viewBox="0 20 240 300" role="img" aria-label="${CAST[k].name}">${bust(k, mood)}</svg>`;

  /* the city behind the glass; three layers, far ones paler */
  const sky = (() => { const r = K.rng(5), rowOf = (y, h, w, fill, lit) => { let o = '', x = -20; while (x < 1220) { const ww = w * (.6 + r()), hh = h * (.35 + r() * .8); o += `<path d="M${x.toFixed(0)} 790V${(y - hh).toFixed(0)}h${ww.toFixed(0)}V790Z" fill="${fill}"/>`; if (lit) for (let a = x + 7; a < x + ww - 9; a += 14) for (let b = y - hh + 12; b < y + 230; b += 19) if (r() < .34) o += `<path d="M${a.toFixed(0)} ${b.toFixed(0)}h6v9h-6z" fill="${lit}"/>`; x += ww + 4 * r(); } return o; }; return rowOf(330, 120, 80, '#c9707a') + rowOf(380, 170, 74, '#93455f', '#f6b98a') + rowOf(450, 190, 92, '#5c2747', '#fbe08c'); })();
  const defs = '<linearGradient id="dusk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6d3763"/><stop offset=".5" stop-color="#d9707a"/><stop offset="1" stop-color="#f8b98a"/></linearGradient>';

  /* the office: gets better as cases close (0 to 8) */
  function office(n) {
    const has = k => n >= k; let o = `<defs>${defs}</defs><rect x="-3000" y="-1000" width="4200" height="1620" fill="#4a1a2b"/>`;
    o += Array.from({ length: 128 }, (_, i) => `<path d="M${1200 - i * 25} -600V520" stroke="#fff" stroke-opacity=".05" stroke-width="2"/>`).join('');
    o += `<svg x="560" y="46" width="600" height="352" viewBox="0 60 1180 690" preserveAspectRatio="xMidYMid slice"><rect width="1200" height="760" fill="url(#dusk)"/><circle cx="300" cy="300" r="58" fill="#fde3ae"/>${sky}</svg>`;
    o += '<g fill="none" stroke="#2b0d18" stroke-width="12"><rect x="560" y="46" width="600" height="352"/><path d="M760 46V398M960 46V398"/></g><path d="M548 398H1172V414H548Z" fill="#6d2c40"/>';
    if (has(5)) o += '<g fill="#f7e98a">' + Array.from({ length: 7 }, (_, i) => `<path d="M560 ${52 + i * 13}H1160V${59 + i * 13}H560Z" opacity=".5"/>`).join('') + '</g>';
    if (has(4)) o += '<g><rect x="392" y="120" width="130" height="284" fill="#2f101b"/>' + [0, 1, 2, 3].map(i => `<path d="M392 ${188 + i * 70}H522" stroke="#7d3a4e" stroke-width="8"/>` + ['#fbeea0', '#1f5a4c', '#d8d0c2', '#b3132f', '#3f6fa8', '#e0662a', '#fbeea0'].map((c, j) => `<rect x="${400 + j * 16}" y="${134 + i * 70 + (j * 7 + i * 5) % 11}" width="13" height="${50 - (j * 7 + i * 5) % 11}" fill="${c}"/>`).join('')).join('') + '</g>';
    if (has(7)) o += '<g transform="translate(395 40)"><rect width="126" height="66" fill="#fbeea0"/><path d="M12 50L40 34L62 42L114 14" fill="none" stroke="#1e55c4" stroke-width="5"/></g>';
    o += '<path d="M-3000 520H1200V620H-3000Z" fill="#30101c"/>';
    if (has(6)) o += '<g><rect x="1010" y="428" width="190" height="96" rx="18" fill="#1f5a4c"/><rect x="996" y="462" width="40" height="70" rx="14" fill="#174439"/><rect x="1030" y="456" width="170" height="34" rx="12" fill="#2a7464"/></g>';
    /* desk, lamp, meera */
    o += `<g transform="translate(652 176) scale(1.16)">${bust('meera')}</g>`;
    if (has(2)) o += '<g><path d="M540 474V382" stroke="#d8a53a" stroke-width="7"/><path d="M500 388Q540 326 580 388Z" fill="#fbeea0"/><path d="M500 388H580L606 474H474Z" fill="#fbeea0" opacity=".18"/><rect x="516" y="468" width="48" height="9" rx="4" fill="#d8a53a"/></g>';
    o += '<path d="M470 476H1070V500H470Z" fill="#a4553f"/><path d="M490 500H1050V600H490Z" fill="#7c3a2f"/><path d="M860 500H1050V600H860Z" fill="#673027"/>';
    o += '<g transform="translate(610 452) rotate(-3)"><rect width="120" height="25" fill="#fbeea0"/><rect width="120" height="6" fill="#7c2338"/><path d="M14 13H88M14 19H70" stroke="#1e55c4" stroke-width="2.500"/></g><g transform="translate(925 440)"><path d="M0 0H30L27 36H3Z" fill="#fff"/><path d="M30 8Q44 8 40 22L28 24" fill="none" stroke="#fff" stroke-width="5"/><path d="M4 5H26L25 12H5Z" fill="#8a4b2a"/></g>';
    if (has(1)) o += '<g><path d="M1092 520V430" stroke="#1f5a4c" stroke-width="6"/>' + [[-46, 20], [-26, -20], [0, -38], [28, -18], [46, 22]].map(([x, y]) => `<path d="M1092 446Q${1092 + x * .4} ${420 + y} ${1092 + x} ${430 + y}Q${1092 + x * .8} ${448 + y * .4} 1092 446Z" fill="#2f8a5f"/>`).join('') + '<path d="M1068 488H1116L1110 540H1074Z" fill="#e0662a"/></g>';
    if (has(3)) o += `<g transform="translate(772 478)"><rect width="140" height="20" rx="3" fill="#d8a53a"/><text x="70" y="15" text-anchor="middle" font-family="Hind,sans-serif" font-weight="600" font-size="13" fill="#30101c">${has(8) ? 'Sanyal and Partner' : 'Meera Sanyal'}</text></g>`;
    return o;
  }
  const glass = `<svg class="glass" viewBox="180 40 620 640" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs>${defs.replace('dusk', 'dusk2')}</defs><rect width="1200" height="760" fill="url(#dusk2)"/><circle cx="420" cy="190" r="48" fill="#fde3ae"/>${sky}<g stroke="#2b0d18" stroke-width="10"><path d="M388 0V760M612 0V760"/></g></svg>`;
  return { CAST, portrait, office, glass };
})();
if (typeof module !== 'undefined') module.exports = { Art };
