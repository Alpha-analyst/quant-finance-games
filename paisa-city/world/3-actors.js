/* Paisa City world, part 3: vehicles, handling, traffic and people.
   Every vehicle is modelled for this game (see tools/vehicles.py); people and their movements come from Microsoft Rocketbox (MIT). See licences.txt. */
{
const S = W.S, M = W.M, clamp = W.clamp;

/* ---------- vehicles: size, handling, price. wheel = [radius, front axle, rear axle, half track, width] ---------- */
const TYPES = {
  taxi: { name: 'Yellow taxi', len: 4.45, wid: 1.72, max: 34, acc: 7.2, grip: 1, cg: .5, roof: 1.62, eye: 1.28, lampY: .74, lampX: .6, livery: 1, col: '#f0a806' },
  hatch: { name: 'Small hatchback', len: 3.5, wid: 1.62, max: 38, acc: 7.4, grip: 1.08, cg: .52, roof: 1.56, eye: 1.2, lampY: .7, lampX: .5 },
  sedan: { name: 'Family sedan', len: 4.52, wid: 1.8, max: 44, acc: 7.5, grip: 1.12, cg: .52, roof: 1.53, eye: 1.18, lampY: .67, lampX: .62, alloy: 1 },
  suv: { name: 'Big SUV', len: 4.8, wid: 1.94, max: 43, acc: 7.5, grip: 1.05, cg: .5, roof: 1.8, eye: 1.42, lampY: .86, lampX: .62, alloy: 1 },
  jeep: { name: 'Luxury SUV', len: 4.6, wid: 1.98, max: 52, acc: 7.8, grip: 1.16, cg: .5, roof: 1.58, eye: 1.32, lampY: .8, lampX: .67, alloy: 1 },
  sport: { name: 'Fast saloon', len: 5, wid: 1.92, max: 60, acc: 10.4, grip: 1.3, cg: .52, roof: 1.47, eye: 1.14, lampY: .6, lampX: .64, alloy: 1 },
  bus: { name: 'City bus', len: 9.9, wid: 2.6, max: 23, acc: 3.6, grip: .82, cg: .45, roof: 3.4, eye: 2.2, lampY: 1.0, lampX: .95, bus: 1, livery: 3, col: '#174a9a' },
  scooter: { name: 'Scooter', len: 1.95, wid: .72, max: 25, acc: 6.8, grip: 1.05, cg: .5, roof: 1.75, eye: 1.62, lampY: .98, lampX: 0, two: 1 },
  auto: { name: 'Auto-rickshaw', len: 2.65, wid: 1.34, max: 18, acc: 5, grip: .9, cg: .48, roof: 1.72, eye: 1.36, lampY: .76, lampX: 0, three: 1, col: '#0f6b34' }
};
W.TYPES = TYPES;
/* what each part of a vehicle is made of: colour, metal, roughness */
const MATS = [['#ffffff', .15, .26], ['#cfd2d4', 1, .14], ['#0a0a0b', 0, .55], ['#dfe8ee', .2, .08], ['#7a0606', 0, .12], ['#f2dc9a', 0, .4], ['#d8c84a', 0, .5], ['#2244ff', 0, .2], ['#4c4e50', .9, .35], ['#060809', .5, .05], ['#040404', 0, .9], ['#d06014', 0, .16], ['#7a4a30', 0, .6], ['#c9c2b0', 0, .85], ['#262c3a', 0, .85], ['#74777a', .85, .38], ['#8a8d90', .3, .35], ['#33201a', 0, .6], ['#d99a10', 0, .8], ['#0b0b0b', 0, .88], ['#0a1c48', .15, .3], ['#e6e4dc', 0, .4]].map(([c, m, r]) => [new THREE.Color(c), m, r]);
const MCOL = { value: MATS.map(m => new THREE.Vector4(m[0].r, m[0].g, m[0].b, m[2])) }, MMET = { value: MATS.map(m => m[1]) };
const CARV = 'attribute vec2 aM;attribute vec4 iC;attribute vec4 iS;uniform vec4 uMC[22];uniform float uMM[22];varying vec4 vB,vO;varying vec4 vQ;varying vec3 vNo;';
W.mat.car = W.make('car', { head: CARV, uniforms: { uMC: MCOL, uMM: MMET }, vert: 'int m=int(aM.x+.5);vB=uMC[m];if(m==0)vB.rgb=iC.rgb;if(m==0||m==9)vB.a=min(vB.a,.3);vO=vec4(position,float(m));vNo=normal;vQ=vec4(uMM[m],aM.y/255.,iS.x,iS.y);if(m==18&&iC.a>3.5&&iC.a<4.5)vB.rgb=vec3(.70,.42,.02);if(m==16&&iC.a>4.5)vB.rgb=iC.rgb;vNo.x=abs(vNo.x)+iC.a*2.;',
  fhead: 'varying vec4 vB,vO,vQ;varying vec3 vNo;',
  frag: `vec3 N=normalize(vWN),a=vB.rgb,e=vec3(0.),p=vO.xyz;float m=floor(vO.w+.5),r=vB.a,mt=vQ.x,ao=mix(.25,1.,vQ.y),lv=floor(vNo.x*.5+.01),side=step(.55,vNo.x-lv*2.),w=fwidth(p.y)+.002;
#define BAND(Y,H) (1.-smoothstep(H,H+w,abs(p.y-(Y))))
if(m<.5){if(lv>.5&&lv<1.5)a=mix(a,vec3(.012,.025,.10),side*BAND(.835,.032));
 else if(lv>1.5&&lv<2.5){a=mix(a,vec3(.01,.05,.32),side*BAND(.93,.14));a=mix(a,vec3(.5,.01,.01),side*BAND(.76,.018));}
 else if(lv>2.5&&lv<3.5){a=mix(a,vec3(.80,.52,.05),smoothstep(-w,w,p.y-1.42));a=mix(a,vec3(.75,.70,.58),smoothstep(-w,w,p.y-2.72));a=mix(a,vec3(.5,.02,.02),side*BAND(1.42,.045));}
 float d=smoothstep(.95,.25,p.y)*.55+.10*max(vWN.y,0.);d*=.35+.65*vn(p.zy*7.+p.x*5.);a=mix(a,vec3(.16,.125,.085),d*.8);r=mix(r,.72,d);}
else if(m>2.5&&m<3.5)e=vec3(1.,.93,.78)*(.12+4.*uNight)*vQ.w;
else if(m>3.5&&m<4.5)e=vec3(1.,.03,.015)*(.06+.8*uNight*vQ.w+3.2*vQ.z);
else if(m>4.5&&m<5.5)e=vec3(1.,.72,.2)*(.1+1.8*uNight);
else if(m>6.5&&m<7.5){float f=step(.5,fract(uTime*2.6+step(0.,p.x)*.5));vec3 c=p.x>0.?vec3(1.,.05,.03):vec3(.05,.2,1.);a=c*.3;e=c*(.2+6.*f*max(vQ.w-1.,0.));}
else if(m>8.5&&m<9.5){a=vec3(.008,.011,.012)+.02*step(vn(p.zy*vec2(3.,2.)+3.),.4);if(lv>2.5&&lv<3.5)e=vec3(1.,.8,.5)*uNight*.35*step(1.3,p.y);}
rainy(a,r,N);FINISH(shade(a,r,mt,N,ao,vWP,N)+e)` });
W.mat.wheel = W.make('wheel', { head: 'attribute vec2 aM;uniform vec4 uMC[22];uniform float uMM[22];varying vec4 vB;varying vec2 vQ;', uniforms: { uMC: MCOL, uMM: MMET }, vert: 'int m=int(aM.x+.5);vB=uMC[m];vQ=vec2(uMM[m],aM.y/255.);', fhead: 'varying vec4 vB;varying vec2 vQ;', frag: 'vec3 N=normalize(vWN);FINISH(shade(vB.rgb,vB.a,vQ.x,N,mix(.25,1.,vQ.y),vWP,N))' });

const raw = (s, T) => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return new T(u.buffer); };
const geoOf = q => { const n = q.n, p = raw(q.p, Int16Array), m = raw(q.m, Uint8Array), P = new Float32Array(n * 3), N = new Int8Array(n * 4), A = new Uint8Array(n * 4), g = new THREE.BufferGeometry(); for (let i = 0; i < n; i++) { for (let k = 0; k < 3; k++) { P[i * 3 + k] = p[i * 3 + k] * q.s; N[i * 4 + k] = m[i * 5 + k] << 24 >> 24; } A[i * 4] = m[i * 5 + 3]; A[i * 4 + 1] = m[i * 5 + 4]; }
  const ib = (a, s, norm) => new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(a, 4), s, 0, norm); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', ib(N, 3, true)); g.setAttribute('aM', ib(A, 2, false)); g.setIndex(new THREE.BufferAttribute(raw(q.i, Uint16Array), 1)); return g; };
const Pool = W.Pool;
const pools = {}, wheels = {}, darks = {}; let blobs, beams, glow, blobN = 0, glowN = 0, carDB; const NB = 90, NG = 700;
W.lod = { car: [15, 52], man: [9, 28], shadowMan: 42 }; const lods = [0, 1, 2];
W.loadCars = async () => { carDB = await (await fetch('world/cars.json')).json(); for (const k in TYPES) { const w = carDB[k].w; TYPES[k].wheel = [w[0][2], w[0][0], w[1][0], Math.max(w[0][1], w[1][1]) * (k === 'taxi' ? .95 : 1), w[0][3]]; } };
W.initCars = scene => {
  for (const k in TYPES) { const G = carDB[k].l.map(geoOf); pools[k] = lods.map(l => new Pool(G[l], W.mat.car, l ? 40 : 14, scene, { iC: 4, iS: 4 })); darks[k] = new Pool(G[2].clone(), W.mat.dark, 40, W.shadow.scene); }
  for (const k in carDB._wheel) { const G = carDB._wheel[k].map(geoOf); wheels[k] = lods.map(l => new Pool(G[l], W.mat.wheel, [60, 170, 200][l], scene)); }
  const bar = new THREE.BoxGeometry(1.15, .13, .26), n = bar.attributes.position.count; bar.setAttribute('aM', new THREE.BufferAttribute(new Uint8Array(n * 2).map((_, i) => i % 2 ? 255 : 7), 2)); pools._bar = [new Pool(bar, W.mat.car, 8, scene, { iC: 4, iS: 4 })];
  const soft = (w, h, f) => W.canvas(w, h, c => { const im = c.createImageData(w, h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) im.data.set(f(x / w, y / h), (y * w + x) * 4); c.putImageData(im, 0, 0); });
  const bt = soft(64, 128, (x, y) => { const dx = Math.max(0, Math.abs(x - .5) * 2 - .42) / .58, dy = Math.max(0, Math.abs(y - .5) * 2 - .7) / .3, v = Math.max(0, 1 - Math.hypot(dx, dy)); return [0, 0, 0, 225 * v * v * (3 - 2 * v)]; }), pg = new THREE.PlaneGeometry(1, 1); pg.rotateX(-Math.PI / 2);
  blobs = new THREE.InstancedMesh(pg, new THREE.MeshBasicMaterial({ map: bt, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }), NB); blobs.frustumCulled = false; blobs.renderOrder = 1; scene.add(blobs);
  const ht = soft(64, 128, (x, y) => { const t = 1 - y, s = (x - .5) / (.13 + .37 * t), v = Math.exp(-s * s * 2.6) * Math.min(1, t * 6) * (1 - t) ** 1.4 * Math.max(0, 1 - Math.abs(x - .5) * 2) ** .4; return [255, 236, 200, v * 255]; });
  beams = new THREE.InstancedMesh(pg.clone(), new THREE.MeshBasicMaterial({ map: ht, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -3 }), NB); beams.material.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <encodings_fragment>', '#include <encodings_fragment>\n#ifdef TONE_MAPPING\nvec4 z0=linearToOutputTexel(vec4(CustomToneMapping(vec3(0.)),1.));gl_FragColor.rgb=max(gl_FragColor.rgb-z0.rgb,0.);\n#endif'); }; beams.frustumCulled = false; beams.renderOrder = 2; scene.add(beams);
  /* soft halos round every lamp at night */
  const g = new THREE.BufferGeometry(); for (const [k, s] of [['position', 3], ['aC', 4]]) { const a = new THREE.BufferAttribute(new Float32Array(NG * s), s); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, a); }
  glow = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { h: W.glowH, n: W.U.uNight }, vertexShader: 'attribute vec4 aC;varying vec3 c;uniform float h;void main(){c=aC.rgb;vec4 p=modelViewMatrix*vec4(position,1.);p.z+=.25;gl_PointSize=clamp(aC.a*h/-p.z,0.,220.);gl_Position=projectionMatrix*p;c*=exp(p.z*.006);}', fragmentShader: 'varying vec3 c;uniform float n;void main(){vec2 u=gl_PointCoord-.5;float r=length(u)*2.;if(r>1.)discard;float a=(1.-r)*(1.-r);gl_FragColor=vec4(c*n,1.);\n#include <tonemapping_fragment>\n#include <encodings_fragment>\ngl_FragColor.rgb*=a*a*.9+a*.12;}' })); glow.frustumCulled = false; glow.renderOrder = 5; scene.add(glow);
};
W.glowH = { value: 500 };
W.glow = (x, y, z, r, g, b, s) => { if (glowN >= NG) return; const A = glow.geometry.attributes; A.position.array.set([x, y, z], glowN * 3); A.aC.array.set([r, g, b, s], glowN++ * 4); };

const m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion(), eu = new THREE.Euler(0, 0, 0, 'YXZ'), v3 = new THREE.Vector3(), s3 = new THREE.Vector3(1, 1, 1), wm = new THREE.Matrix4(), col = new THREE.Color(), fr = new THREE.Frustum(), sph = new THREE.Sphere(), eye = new THREE.Vector3(); let night = 0;
W.drawBegin = (cam, n) => { night = n; eye.copy(cam.position); fr.setFromProjectionMatrix(wm.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)); for (const o of [pools, wheels]) for (const k in o) o[k].forEach(p => p.m.count = 0); for (const k in darks) darks[k].m.count = 0; blobN = glowN = 0; };
W.seen = (x, y, z, r) => fr.intersectsSphere(sph.set(v3.set(x, y, z), r));
const cache = {}, colour = c => cache[c] || (cache[c] = new THREE.Color(c));
/* add one vehicle to this frame */
W.drawCar = c => {
  const T = TYPES[c.type], d = Math.hypot(c.x - eye.x, c.z - eye.z), y = (c.y || 0); if (d > 330) return;
  eu.set((c.pitch || 0), c.h, (c.roll || 0)); m4.compose(v3.set(c.x, y + (c.bob || 0), c.z), q4.setFromEuler(eu), s3); if (d < 95) darks[c.type].add(m4);
  if (!W.seen(c.x, 1.2, c.z, T.len * .62 + 1)) return;
  const l = d < W.lod.car[0] * (T.bus ? 1.6 : 1) ? 0 : d < W.lod.car[1] ? 1 : 2; let P = pools[c.type][l]; if (P.m.count >= P.n) P = pools[c.type][Math.min(2, l + 1)]; const i = P.add(m4); if (i < 0) return;
  const k = colour(c.color), on = c.off ? 0 : 1; P.x[0].array.set([k.r, k.g, k.b, c.police ? 2 : c.type === 'auto' ? 4 : c.type === 'scooter' ? 5 : T.livery || 0], i * 4); P.x[1].array.set([c.brake && on ? 1 : 0, on, 0, 0], i * 4);
  if (c.police) { wm.makeTranslation(0, T.roof + .1, -.35).premultiply(m4); const B = pools._bar[0], j = B.add(wm); if (j >= 0) { B.x[0].array.set([1, 1, 1, 0], j * 4); B.x[1].array.set([0, c.siren ? 2 : 0, 0, 0], j * 4); } }
  const [r, zf, zr, wx, ww] = T.wheel, WP = wheels[T.alloy ? 'alloy' : 'steel'][l], st = c.steer || 0, list = T.two ? [[0, zf], [0, zr]] : T.three ? [[0, zf], [-wx, zr], [wx, zr]] : [[-wx, zf], [wx, zf], [-wx, zr], [wx, zr]];
  if (d < 150) { eu.set(0, c.h, T.two ? (c.roll || 0) : 0); m4.compose(v3.set(c.x, y, c.z), q4.setFromEuler(eu), s3); for (const [x, z] of list) { eu.set((c.spin || 0) * (x < 0 ? -1 : 1), (z > 0 ? st : 0) + (x < 0 ? Math.PI : 0), 0); wm.compose(v3.set(x, r, z), q4.setFromEuler(eu), s3.set(r * ww, r, r)); s3.set(1, 1, 1); WP.add(wm.premultiply(m4)); } }
  if (blobN < NB && d < 110) { eu.set(0, c.h, 0); m4.compose(v3.set(c.x, y + .035, c.z), q4.setFromEuler(eu), s3.set(T.wid + .9, 1, T.len + .8)); blobs.setMatrixAt(blobN, m4); const L = on ? 1 : 0; eu.set(0, c.h + Math.PI, 0); m4.compose(v3.set(c.x + Math.sin(c.h) * (T.len / 2 + 7.2), .05, c.z + Math.cos(c.h) * (T.len / 2 + 7.2)), q4.setFromEuler(eu), s3.set(9 * L, 1, 15 * L)); beams.setMatrixAt(blobN++, m4); s3.set(1, 1, 1); }
  if (T.three && d < 45 && !c.empty) W.drawPerson(DRIVER, c.x + Math.sin(c.h) * .02, y + .22, c.z + Math.cos(c.h) * .02, c.h, 0, 0, { sit: 1 });
  if (night > .1 && on) { const s = Math.sin(c.h), q = Math.cos(c.h), e = T.len / 2; for (const x of T.lampX ? [-T.lampX, T.lampX] : [0]) { const f = (eye.x - c.x) * s + (eye.z - c.z) * q > 0; if (f) W.glow(c.x + s * e + q * x, T.lampY, c.z + q * e - s * x, 1.5, 1.25, .9, 1.5); else W.glow(c.x - s * e + q * x, T.lampY, c.z - q * e - s * x, c.brake ? 1.6 : .55, .03, .02, c.brake ? 1.1 : .7); } if (c.siren) { const f = Math.floor(W.U.uTime.value * 5.2) % 2; W.glow(c.x, T.roof + .15, c.z, f ? 2 : .1, .15, f ? .1 : 2.4, 4); } }
};
W.drawEnd = () => {
  for (const o of [pools, wheels]) for (const k in o) o[k].forEach(p => p.end()); for (const k in darks) darks[k].end();
  blobs.count = blobN; blobs.instanceMatrix.needsUpdate = true; blobs.visible = blobN > 0; beams.count = blobN; beams.visible = night > .1 && blobN > 0; if (beams.visible) beams.instanceMatrix.needsUpdate = true; beams.material.opacity = night * .4;
  glow.visible = night > .1 && glowN > 0; if (glow.visible) { glow.geometry.setDrawRange(0, glowN); for (const k of ['position', 'aC']) glow.geometry.attributes[k].needsUpdate = true; }
};

/* ---------- handling: front and rear tyres each grip, then slide. Shared by you and the police ---------- */
W.newCar = (type, color, x, z, h, o = {}) => ({ type, color, x, z, h, vx: 0, vz: 0, w: 0, spin: 0, steer: 0, roll: 0, pitch: 0, pv: 0, rv: 0, bob: 0, bv: 0, slip: 0, ...o });
W.speed = c => c.vx * Math.sin(c.h) + c.vz * Math.cos(c.h);
const tyre = a => Math.sin(1.42 * Math.atan(7.5 * a)) / .995; /* grip builds with slip angle, peaks, then fades a little */
W.drive = (c, inp, dt, onHit) => {
  const T = TYPES[c.type], up = c.up || {}, wet = 1 - .27 * W.U.uWet.value, mu = 14.2 * T.grip * (up.grip || 1) * wet, max = T.max * (up.max || 1) * (c.boost || 1), acc = T.acc * (up.acc || 1) * (c.boost || 1), R = T.wheel[0], a = T.wheel[1], b = -T.wheel[2], base = a + b, steps = Math.max(1, Math.ceil(dt * 110)), t = dt / steps; let ax = 0, al = 0;
  for (let n = 0; n < steps; n++) {
    const s = Math.sin(c.h), q = Math.cos(c.h); let vf = c.vx * s + c.vz * q, vs = c.vx * q - c.vz * s; const v = Math.abs(vf);
    /* the faster you go, the less the wheels turn: just past what the tyres can hold */
    const lim = Math.min(.6, Math.atan(base * mu * 1.02 / Math.max(6, v * v)) + .055); c.steer += clamp(inp.steer * lim - c.steer, -4.2 * t, 4.2 * t);
    let F = 0, use = 0; if (inp.gas > 0) { F = vf < -.5 ? 13 * wet : acc * inp.gas * Math.max(0, 1 - (v / max) ** 2.2) * (v < 9 ? 1.18 : 1); use = Math.min(.55, F / mu * .6); } else if (inp.gas < 0) { F = vf > .6 ? -Math.min(mu * .95, 12.5 * -inp.gas) : vf > -8.5 ? -5 * -inp.gas : 0; use = vf > .6 ? .3 : 0; } if (inp.hand) F -= Math.sign(vf) * Math.min(v / t, 6.2);
    F -= vf * (.022 + .0011 * v) + (inp.gas ? 0 : Math.sign(vf) * Math.min(v / t, .9)); if (!inp.gas && v < .3) { F = -vf / t * .2; }
    const k = clamp((v - 1.2) / 4, 0, 1), fw = Math.max(v, 2.2), gf = mu * (b / base), gr = mu * (a / base) * (inp.hand ? .36 : 1.1) * Math.sqrt(1 - use * use);
    const af = Math.atan2(vs + c.w * a, fw) - c.steer * (vf < 0 ? -1 : 1), ar = Math.atan2(vs - c.w * b, fw), ff = -gf * tyre(af), fr2 = -gr * tyre(ar);
    let sl = (ff * Math.cos(c.steer) + fr2) * k; const dw = (a * ff - b * fr2) / (a * b * 1.05) * k; F -= Math.abs(ff * Math.sin(c.steer)) * .55 * k * Math.sign(vf);
    c.w += dw * t; c.w -= c.w * (inp.hand ? .5 : 1.5) * t; /* slow: roll without sliding */
    const kin = vf * Math.tan(c.steer) / base; c.w += (kin - c.w) * Math.min(1, (1 - k) * 22 * t); vs += sl * t; vs -= vs * Math.min(1, (1 - k) * 14 * t); vf += F * t; c.w = clamp(c.w, -3.2, 3.2);
    c.vx = s * vf + q * vs; c.vz = q * vf - s * vs; c.h += c.w * t; c.x += c.vx * t; c.z += c.vz * t; ax += F / steps; al += sl / steps; c.spin += (inp.hand && v > 2 ? 0 : vf / R) * t; c.slip = Math.abs(vs) + (inp.gas > 0 && v < 6 && acc > 9 ? 1.5 : 0);
    hitWalls(c, T, onHit);
  }
  /* body leans and dips on its springs */
  const pt = clamp(-ax * .0042, -.05, .06), rt = clamp(al * (T.two ? -.045 : .0062), T.two ? -.6 : -.08, T.two ? .6 : .08), K = T.bus ? 40 : 75, C = T.bus ? 7 : 9.5, e = Math.min(dt, .04); c.pv += ((pt - c.pitch) * K - c.pv * C) * e; c.pitch += c.pv * e; c.rv += ((rt - c.roll) * K - c.rv * C) * e; c.roll += c.rv * e;
  const kb = W.onKerb && W.onKerb(c.x, c.z) ? .15 : 0; if (kb !== c.kerb) { if (c.kerb !== undefined) { c.bv += (kb ? 1 : -.4) * Math.min(1.1, .25 + Math.abs(W.speed(c)) * .05); c.pv += (kb ? -.35 : .25) * Math.min(1, Math.abs(W.speed(c)) * .08); c.bump = 1; } c.kerb = kb; } c.y = (c.y || 0) + (kb - (c.y || 0)) * Math.min(1, dt * 16); c.bv += (-c.bob * 190 - c.bv * 11) * e; c.bob = clamp(c.bob + c.bv * e, -.09, .12);
  c.speed = Math.hypot(c.vx, c.vz); c.brake = inp.gas < 0 && W.speed(c) > .5 || !!inp.hand;
};
const hitWalls = (c, T, onHit) => { const L = T.len / 2 - T.wid / 2, hw = T.wid / 2, s = Math.sin(c.h), q = Math.cos(c.h); for (const o of T.bus ? [-L, -L / 2, 0, L / 2, L] : [-L, 0, L]) { const px = c.x + s * o, pz = c.z + q * o, h = W.hit(px, pz, hw); if (!h) continue; const [nx, nz, d] = h; c.x += nx * d; c.z += nz * d; const vn = c.vx * nx + c.vz * nz; if (vn < 0) { const tx = c.vx - nx * vn, tz = c.vz - nz * vn, k = 1 - Math.min(.3, -vn * .012); c.vx = tx * k - nx * vn * .16; c.vz = tz * k - nz * vn * .16; c.w = c.w * .7 + clamp((nx * q - nz * s) * o * -vn * .16, -1.6, 1.6); if (onHit) onHit(-vn, px - nx * hw, pz - nz * hw); } } };

/* ---------- traffic ---------- */
const LANE = 2.95, PAINT = ['#d9dcde', '#d9dcde', '#aeb3b7', '#8d1a16', '#16304f', '#e6e2d8', '#17181a', '#5b6166', '#0f4a4a', '#6b5a3c', '#3c0f14'];
W.traffic = [];
const ends = (a, b) => { const A = W.np(a), B = W.np(b), L = Math.hypot(B.x - A.x, B.z - A.z), dx = (B.x - A.x) / L, dz = (B.z - A.z) / L; return { dx, dz, x0: A.x + dx * 13.6 + dz * LANE, z0: A.z + dz * 13.6 - dx * LANE, x1: B.x - dx * 13.6 + dz * LANE, z1: B.z - dz * 13.6 - dx * LANE, len: L - 27.2, h: Math.atan2(dx, dz) }; };
W.edge = ends;
W.initTraffic = n => {
  const R = W.rng(21), kinds = ['taxi', 'taxi', 'taxi', 'hatch', 'hatch', 'sedan', 'sedan', 'suv', 'auto', 'auto', 'auto', 'bus', 'scooter', 'scooter', 'jeep', 'sport'];
  for (let k = 0; k < n; k++) { let a, b, s, tries = 0; do { a = Math.floor(R() * W.links.length); b = W.pick(W.links[a], R); s = R() * (ends(a, b).len - 6) + 3; tries++; } while (tries < 40 && W.traffic.some(c => c.a === a && c.b === b && Math.abs(c.s - s) < 12)); spawn(W.pick(kinds, R), a, b, s, R); }
};
const spawn = (type, a, b, s, R = Math.random) => W.traffic.push({ type, color: TYPES[type].col || W.pick(PAINT, R), a, b, s, v: 6, cruise: (type === 'auto' ? 7 : type === 'bus' ? 8 : 9.5) + R() * 3, spin: 0, x: 0, z: 0, h: 0, ox: 0, oz: 0, oh: 0, ovx: 0, ovz: 0, stuck: 0, turn: null });
W.addTraffic = spawn;
/* keep the streets near you busy: whoever is far away moves to a street just out of sight */
const farOff = (x, z, p, look, lo, hi) => { const dx = x - p.x, dz = z - p.z, d = Math.hypot(dx, dz); return d < hi && (d > lo || d > 28 && (dx * look.x + dz * look.z) / d < -.35); };
W.recycle = (p, look) => {
  for (const c of W.traffic) if (!c.turn && Math.hypot(c.x - p.x, c.z - p.z) > 235) for (let k = 0; k < 12; k++) { const a = Math.floor(Math.random() * W.links.length), b = W.pick(W.links[a]), e = ends(a, b), s = 4 + Math.random() * (e.len - 30), x = e.x0 + e.dx * s, z = e.z0 + e.dz * s; if (farOff(x, z, p, look, 125, 215) && !W.traffic.some(o => o !== c && Math.hypot(o.x - x, o.z - z) < 14)) { Object.assign(c, { a, b, s, x, z, h: e.h, e: null, ox: 0, oz: 0, oh: 0, v: 7, pass: 0, shift: 0, stuck: 0 }); break; } }
  for (const w of W.walkers) if (Math.hypot(w.x - p.x, w.z - p.z) > 125) for (let k = 0; k < 12; k++) { const i = Math.floor(Math.random() * (W.NX - 1)), j = Math.floor(Math.random() * (W.NZ - 1)), s = Math.random() * 270; if (j === 1) continue; const [x, z] = W.onLoop(i, j, s, w.off); if (farOff(x, z, p, look, 62, 118)) { Object.assign(w, { i, j, s, x, z, px: 0, pz: 0 }); break; } }
};
const nextOf = (a, b) => { const o = W.links[b].filter(n => n !== a); return o.length ? W.pick(o) : a; };
W.updateTraffic = (dt, t, others) => {
  const all = W.traffic, obs = others.concat(all);
  for (const c of all) {
    const T = TYPES[c.type]; let want = c.cruise, e;
    if (!c.turn) { e = c.e && c.ea === c.a && c.eb === c.b ? c.e : (c.ea = c.a, c.eb = c.b, c.e = ends(c.a, c.b)); const left = e.len - c.s; if (left < 26) { const sg = W.signal(c.b, Math.abs(e.dz) > .5 ? 1 : 0, t); if (sg && !(sg === 1 && left < 5)) want = Math.min(want, Math.max(0, (left - T.len / 2 - .5) * .75)); else if (left < 12) want = Math.min(want, 7); } }
    else want = Math.min(want, 6.2);
    /* leave room for whatever is ahead */
    const sx = Math.sin(c.h), cz = Math.cos(c.h); let ahead = 99, by = null;
    for (let q = 0; q < obs.length; q++) { const o = obs[q], still = q < others.length && !o.wide; if (o === c || still && c.pass > 0) continue; const dx = o.x - c.x, dz = o.z - c.z; if (Math.abs(dx) + Math.abs(dz) > 34) continue; const f = dx * sx + dz * cz, l = Math.abs(dx * cz - dz * sx); if (f > 0 && l < 1.75 + (o.wide || 0)) { const same = Math.cos(W.angle((o.h || 0) - c.h)); if (same < -.4 && !o.solid || !still && !o.wide && c.stuck > 3 && same < .7) continue; const room = f - (T.len + (o.len || TYPES[o.type]?.len || 1)) / 2; if (room < ahead) { ahead = room; by = still ? o : null; } } }
    /* something is standing in the lane: wait a moment, then pull out and pass it */
    if (by && ahead < 4 && c.v < 1 && !c.turn) { c.wait = (c.wait || 0) + dt; if (c.wait > 1.8) { c.wait = 0; c.pass = 5; } } c.pass = Math.max(0, (c.pass || 0) - dt); c.shift = (c.shift || 0) + W.clamp((c.pass > 0 ? 2.9 : 0) - (c.shift || 0), -2 * dt, 2.4 * dt); if (c.pass > 0) want = Math.min(want, c.shift < 2.2 ? 1.6 : 6);
    if (ahead < 16) want = Math.min(want, Math.max(0, (ahead - 1.6) * .8));
    if (c.v < .3 && want < .4 && ahead < 3) { c.stuck += dt; if (c.stuck > 14) { want = 3; if (c.stuck > 17) c.stuck = 0; } } else c.stuck = Math.max(0, c.stuck - dt);
    c.brake = want < c.v - .6 || c.v < .2; c.v += W.clamp(want - c.v, -11 * dt, 3.4 * dt); c.v = Math.max(0, c.v); c.s += c.v * dt; let x, z, h;
    if (!c.turn) { if (c.s >= e.len) { const n = nextOf(c.a, c.b), q = ends(c.b, n), k = Math.abs(e.dx * q.dx + e.dz * q.dz); const P0 = [e.x1, e.z1], P2 = [q.x0, q.z0], P1 = k > .5 ? [(P0[0] + P2[0]) / 2, (P0[1] + P2[1]) / 2] : Math.abs(e.dx) > .5 ? [P2[0], P0[1]] : [P0[0], P2[1]]; c.turn = { n, P0, P1, P2, len: Math.max(4, k > .5 ? Math.hypot(P2[0] - P0[0], P2[1] - P0[1]) : Math.hypot(P2[0] - P0[0], P2[1] - P0[1]) * 1.1) }; c.s -= e.len; } else { x = e.x0 + e.dx * c.s; z = e.z0 + e.dz * c.s; h = e.h; c.steer = 0; } }
    if (c.turn) { const q = c.turn, u = Math.min(1, c.s / q.len), i = 1 - u; x = i * i * q.P0[0] + 2 * i * u * q.P1[0] + u * u * q.P2[0]; z = i * i * q.P0[1] + 2 * i * u * q.P1[1] + u * u * q.P2[1]; const tx = i * (q.P1[0] - q.P0[0]) + u * (q.P2[0] - q.P1[0]), tz = i * (q.P1[1] - q.P0[1]) + u * (q.P2[1] - q.P1[1]); h = Math.atan2(tx, tz); c.steer = W.clamp(W.angle(h - c.h) * 6, -.5, .5); if (u >= 1) { c.a = c.b; c.b = q.n; c.s = 0; c.turn = null; } }
    /* knocked cars slide off, then ease back into lane */
    c.ox += c.ovx * dt; c.oz += c.ovz * dt; const k = Math.exp(-2.2 * dt); c.ovx *= k; c.ovz *= k; if (Math.hypot(c.ovx, c.ovz) < .6) { const b = Math.exp(-.7 * dt); c.ox *= b; c.oz *= b; c.oh *= b; } c.x = x + c.ox - Math.cos(h) * c.shift; c.z = z + c.oz + Math.sin(h) * c.shift; c.h = h + c.oh; c.spin += c.v / T.wheel[0] * dt;
  }
};

/* ---------- people: real walking, waving and talking, recorded once and played back by the graphics card ---------- */
let PD, CL = {}, bones; const NA = 14; const PP = [], PDK = []; const MAXP = 26;
const PV = `attribute vec2 aU;attribute vec4 aB,aW;attribute vec4 iA;attribute vec4 iT;uniform sampler2D uBone;
mat4 bone(float b){int x=int(iA.y)+int(b)*3,y=int(iA.x);vec4 a=texelFetch(uBone,ivec2(x,y),0),c=texelFetch(uBone,ivec2(x+1,y),0),d=texelFetch(uBone,ivec2(x+2,y),0);return mat4(a.x,c.x,d.x,0.,a.y,c.y,d.y,0.,a.z,c.z,d.z,0.,a.w,c.w,d.w,1.);}`;
const POSE = 'mat4 B=bone(aB.x)*aW.x+bone(aB.y)*aW.y+bone(aB.z)*aW.z;';
W.loadPeople = async size => {
  const [d, im] = await Promise.all([fetch('world/people.json').then(r => r.json()), W.pic('world/people.webp')]); PD = d; d.clips.forEach(([k, at, n, dist, fps]) => CL[k] = { at, n, dist, fps });
  W.U.uPeep.value = await W.layers(28, size, (g, k, out, at) => { g.drawImage(im, (k % 4) * 512, (k >> 2) * 512, 512, 512, 0, 0, size, size); const A = g.getImageData(0, 0, size, size).data; for (let i = 0; i < A.length; i += 4) { const r = A[i], v = A[i + 1], b = A[i + 2], mx = Math.max(r, v, b), sat = mx ? (mx - Math.min(r, v, b)) / mx : 0; A[i + 3] = k % 2 || (r > v && v > b && sat > .3 && mx > 70) ? 0 : 255; } out.set(A, at); }); W.U.uPeep.value.anisotropy = 2;
  /* every body in every frame of every movement, worked out once */
  const q = raw(d.q, Int16Array), p = raw(d.p, Int16Array), nb = d.par.length, nf = d.nf, w = nb * 3 * 4, h = nf * Math.ceil(NA / 4), T = new Float32Array(w * h * 4), Q = new THREE.Quaternion(), Qr = new THREE.Quaternion(), v = new THREE.Vector3(), G = [...Array(nb)].map(() => new THREE.Quaternion()), P = [...Array(nb)].map(() => new THREE.Vector3()), mt = new THREE.Matrix4();
  d.av.forEach((A, a) => { const r = A.r, k = r[1] / (A.sex === 'm' ? .9 : .92); for (let f = 0; f < nf; f++) for (let b = 0; b < nb; b++) { const i = (f * nb + b) * 4; Q.set(q[i + 1], q[i + 2], q[i + 3], q[i]).normalize(); const e4 = A.rq, k4 = b * 4; Qr.set(e4[k4 + 1], e4[k4 + 2], e4[k4 + 3], e4[k4]).normalize().invert(); G[b].copy(Q).multiply(Qr); const j = d.par[b]; if (j < 0) P[b].set(p[f * 3] / 1e4, p[f * 3 + 1] / 1e4 * k, p[f * 3 + 2] / 1e4); else P[b].copy(P[j]).add(v.set(r[b * 3] - r[j * 3], r[b * 3 + 1] - r[j * 3 + 1], r[b * 3 + 2] - r[j * 3 + 2]).applyQuaternion(G[j])); mt.makeRotationFromQuaternion(G[b]); v.set(r[b * 3], r[b * 3 + 1], r[b * 3 + 2]).applyQuaternion(G[b]); const e = mt.elements, o = ((f + (a >> 2) * nf) * w + (a % 4) * nb * 3 + b * 3) * 4; T.set([e[0], e[4], e[8], P[b].x - v.x, e[1], e[5], e[9], P[b].y - v.y, e[2], e[6], e[10], P[b].z - v.z], o); } });
  bones = new THREE.DataTexture(T, w, h, THREE.RGBAFormat, THREE.FloatType); bones.needsUpdate = true; W.bw = nb * 3; W.bf = nf;
};
W.initPeople = scene => {
  const u = { uBone: { value: bones } }; W.mat.people = W.make('people', { head: PV + 'varying vec3 vU;varying vec4 vT;', uniforms: u, vert: POSE + 'P=(B*vec4(position,1.)).xyz;N=mat3(B)*normal;vU=vec3(aU,iA.z+aB.w);vT=iT;', fhead: 'varying vec3 vU;varying vec4 vT;uniform sampler2DArray uPeep;', frag: 'vec4 t=texture(uPeep,vec3(vU.xy,floor(vU.z+.5)));vec3 a=t.rgb*t.rgb;a=mix(a,min(a*vT.rgb,vec3(.9)),t.a);vec3 N=normalize(vWN);float r=.78;rainy(a,r,N*.5);FINISH(shade(a,r,0.,N,.75+.25*N.y,vWP,N)+a*.05*uSunC)' });
  const dk = new THREE.ShaderMaterial({ colorWrite: false, uniforms: u, vertexShader: PV + `void main(){${POSE}gl_Position=projectionMatrix*viewMatrix*instanceMatrix*B*vec4(position,1.);}`, fragmentShader: 'void main(){gl_FragColor=vec4(1.);}' });
  PD.av.forEach((A, a) => { const G = A.l.map(t => { const n = t.n, b = raw(t.v, Uint8Array), dv = new DataView(b.buffer), P = new Float32Array(n * 3), N = new Int8Array(n * 4), U = new Uint16Array(n * 2), X = new Uint8Array(n * 8); for (let i = 0; i < n; i++) { const o = i * 20; for (let k = 0; k < 3; k++) { P[i * 3 + k] = dv.getInt16(o + k * 2, true) / 1e4; N[i * 4 + k] = dv.getInt8(o + 6 + k); X[i * 8 + k] = b[o + 14 + k]; X[i * 8 + 4 + k] = b[o + 17 + k]; } X[i * 8 + 3] = b[o + 9]; U[i * 2] = dv.getUint16(o + 10, true); U[i * 2 + 1] = dv.getUint16(o + 12, true); }
    const g = new THREE.BufferGeometry(), xb = new THREE.InterleavedBuffer(X, 8); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(N, 4), 3, 0, true)); g.setAttribute('aU', new THREE.BufferAttribute(U, 2, true)); g.setAttribute('aB', new THREE.InterleavedBufferAttribute(xb, 4, 0, false)); g.setAttribute('aW', new THREE.InterleavedBufferAttribute(xb, 4, 4, true)); g.setIndex(new THREE.BufferAttribute(raw(t.i, Uint16Array), 1)); return g; });
    PP[a] = lods.map(l => new Pool(G[l], W.mat.people, l ? MAXP : 8, scene, { iA: 4, iT: 4 })); PDK[a] = new Pool(G[2].clone(), dk, MAXP, W.shadow.scene, { iA: 4, iT: 4 }); }); PD = null;
};
const HUE = [[1, 1, 1], [1, 1, 1], [.55, .72, 1.05], [1.05, .55, .45], [.55, .85, .62], [1.1, .85, .45], [.75, .55, .85], [.42, .44, .5], [1, .72, .78], [.5, .8, .82]];
W.look = (R = Math.random) => { const f = R() < .42, av = f ? W.pick([9, 9, 10, 11, 12, 13], R) : W.pick([1, 2, 3, 4, 5, 5, 6, 6, 7, 7], R), t = W.pick(HUE, R), dark = [2, 3, 11, 13].includes(av); return { w: f, av, tint: dark ? [1, 1, 1] : t.map(v => v * (.8 + R() * .3)), s: (f ? .94 : .97) * (.96 + R() * .08), o: R() * 60 }; };
const DRIVER = { av: 1, tint: [.95, .8, .55], s: .92, o: 3 };
W.peopleBegin = () => { for (const a of PP) a.forEach(p => p.m.count = 0); for (const p of PDK) p.m.count = 0; };
/* a = distance walked as an angle (one full stride = 6.283), k = 0 still, 1 walking, above 1 running */
W.stride = L => 6.2832 / (L && L.w ? 1.36 : 1.2);
W.drawPerson = (L, x, y, z, h, a, k, o = {}) => {
  const d = Math.hypot(x - eye.x, z - eye.z), t = W.U.uTime.value + (L.o || 0), sex = L.w ? 'f' : 'm', c = CL[o.sit ? 'sit' : o.dive ? 'run' : k > 1 ? 'run' : k > 0 ? 'walk' + sex : o.wave ? 'wave' : o.phone ? 'phone' : o.talk ? 'talk' : 'idle' + sex], u = k > 0 ? a / 6.2832 : t * c.fps / c.n, f = c.at + Math.floor((((u % 1) + 1) % 1) * c.n), i4 = [f + (L.av >> 2) * W.bf, (L.av % 4) * W.bw, L.av * 2, 0];
  eu.set((o.dive || 0) * .9, h, 0); wm.compose(v3.set(x, y - (o.dive || 0) * .15, z), q4.setFromEuler(eu), s3.set(L.s, L.s, L.s)); s3.set(1, 1, 1); if (d < W.lod.shadowMan) { const j = PDK[L.av].add(wm); if (j >= 0) PDK[L.av].x[0].array.set(i4, j * 4); }
  if (!W.seen(x, y + .9, z, 1.2)) return; let l = d < W.lod.man[0] ? 0 : d < W.lod.man[1] ? 1 : 2, P = PP[L.av][l]; if (P.m.count >= P.n) P = PP[L.av][Math.min(2, l + 1)]; const i = P.add(wm); if (i < 0) return; P.x[0].array.set(i4, i * 4); P.x[1].array.set([...L.tint, 1], i * 4);
};
W.peopleEnd = () => { for (const a of PP) a.forEach(p => p.end()); for (const p of PDK) p.end(); };

/* pavement loops: each walker circles one block; a few stand and chat or check their phone */
W.walkers = [];
W.initWalkers = n => { const R = W.rng(303); for (let k = 0; k < n; k++) { let i, j; do { i = Math.floor(R() * (W.NX - 1)); j = Math.floor(R() * (W.NZ - 1)); } while (j === 1); W.walkers.push({ L: W.look(R), i, j, s: R() * 260, d: R() < .5 ? 1 : -1, v: 1.05 + R() * .6, off: .9 + R() * 1.7, a: R() * 6, idle: R() < .25, phone: R() < .35, dodge: 0, px: 0, pz: 0, x: 0, z: 0, h: 0 }); } };
W.onLoop = (i, j, s, off) => { const x0 = W.xs[i] + 8 + off, x1 = W.xs[i + 1] - 8 - off, z0 = W.zs[j] + 8 + off, z1 = W.zs[j + 1] - 8 - off, w = x1 - x0, d = z1 - z0, P = 2 * (w + d); s = ((s % P) + P) % P; if (s < w) return [x0 + s, z0, Math.PI / 2, 0, -1]; s -= w; if (s < d) return [x1, z0 + s, 0, 1, 0]; s -= d; if (s < w) return [x1 - s, z1, -Math.PI / 2, 0, 1]; s -= w; return [x0, z1 - s, Math.PI, -1, 0]; };
W.updateWalkers = (dt, danger) => {
  for (const w of W.walkers) {
    if (!w.idle && !w.dodge) w.s += w.d * w.v * dt; const [x, z, h, nx, nz] = W.onLoop(w.i, w.j, w.s, w.off);
    /* anyone near a fast car jumps clear, towards the wall */
    const dx = danger.x - (x + w.px), dz = danger.z - (z + w.pz), D = Math.hypot(dx, dz); if (danger.v > 3.5 && D < 2.6 + danger.v * .28 && !w.dodge) { const t = -(dx * danger.vx + dz * danger.vz); if (t > 0 || D < 2.2) { w.dodge = 1.5; if (danger.on) danger.on(w); } }
    if (w.dodge) { w.dodge = Math.max(0, w.dodge - dt); const k = w.dodge > 1.1 ? 1 : 0; w.px -= nx * 5.2 * k * dt; w.pz -= nz * 5.2 * k * dt; } else { const q = Math.exp(-1.2 * dt); w.px *= q; w.pz *= q; }
    w.x = x + w.px; w.z = z + w.pz; w.a += dt * w.v * W.stride(w.L); w.h = w.idle ? h + (w.d > 0 ? 1.57 : -1.57) + (w.phone ? 1 : 0) : h + (w.d > 0 ? 0 : Math.PI);
    w.nx = nx; w.nz = nz;
  }
};
W.drawWalkers = far => { for (const w of W.walkers)
    if (Math.hypot(w.x - eye.x, w.z - eye.z) < far) W.drawPerson(w.L, w.x, .16, w.z, w.dodge ? Math.atan2(-w.nx, -w.nz) : w.h, w.a, w.dodge ? 0 : w.idle ? 0 : 1, { phone: w.phone && !w.dodge, talk: !w.phone, dive: w.dodge > .3 ? Math.min(1, (w.dodge - .3) * 2, (1.5 - w.dodge) * 6) : 0 });
};
}
