/* Paisa City world, part 1: the street grid, geometry helpers, and every surface (walls, road, water, sky). */
const W = {};
{
THREE.ColorManagement.legacyMode = false;

/* ---------- small maths ---------- */
W.rng = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
W.clamp = (x, a, b) => Math.max(a, Math.min(b, x));
W.lerp = (a, b, t) => a + (b - a) * t;
W.pick = (a, R = Math.random) => a[Math.floor(R() * a.length)];
W.angle = a => Math.atan2(Math.sin(a), Math.cos(a));

/* ---------- street grid: x runs east, z runs south, the river lies between rows 1 and 2 ---------- */
W.RW = 8;                                   // half the width of a road
W.xs = [...Array(8)].map((_, i) => i * 84);
W.zs = [0, 84, 234, 318, 402, 486, 570];
W.BRIDGES = [2, 6];
W.NX = W.xs.length; W.NZ = W.zs.length;
W.node = (i, j) => j * W.NX + i;
W.ni = n => n % W.NX; W.nj = n => Math.floor(n / W.NX);
W.np = n => ({ x: W.xs[W.ni(n)], z: W.zs[W.nj(n)] });
W.links = [...Array(W.NX * W.NZ)].map((_, n) => {
  const i = W.ni(n), j = W.nj(n), o = [];
  if (i > 0) o.push(n - 1); if (i < W.NX - 1) o.push(n + 1);
  if (j > 0 && (j !== 2 || W.BRIDGES.includes(i))) o.push(n - W.NX);
  if (j < W.NZ - 1 && (j !== 1 || W.BRIDGES.includes(i))) o.push(n + W.NX);
  return o;
});
W.streetsV = ['Canal Street', 'Cycle Lane', 'Old Bridge Road', 'Ledger Avenue', 'Exchange Road', 'Festival Street', 'New Bridge Road', 'East Dock Road'];
W.streetsH = ['North Bank Road', 'Strand North', 'River Strand', 'Tram Avenue', 'Jute Street', 'Lamp Lane', 'South Circular'];
W.inRiver = z => z > 92.5 && z < 225.5;

/* ---------- colliders, kept in a grid so lookups are cheap ---------- */
const CELL = 14, grid = new Map();
const put = (o, x0, x1, z0, z1) => { for (let a = Math.floor(x0 / CELL); a <= Math.floor(x1 / CELL); a++) for (let b = Math.floor(z0 / CELL); b <= Math.floor(z1 / CELL); b++) { const k = a * 4096 + b; if (!grid.has(k)) grid.set(k, []); grid.get(k).push(o); } };
W.solidBox = (x0, x1, z0, z1, h = 50) => { const o = { x0, x1, z0, z1, h }; put(o, x0 - 2, x1 + 2, z0 - 2, z1 + 2); return o; };
W.solidPost = (x, z, r, h = 5) => { const o = { x, z, r, h }; put(o, x - r - 2, x + r + 2, z - r - 2, z + r + 2); return o; };
const NONE = [];
W.near = (x, z) => grid.get(Math.floor(x / CELL) * 4096 + Math.floor(z / CELL)) || NONE;
/* push a circle out of whatever it touches: returns [normal x, normal z, depth] or null */
W.hit = (x, z, r) => {
  let best = null;
  for (const o of W.near(x, z)) {
    if (o.off) continue;
    let nx, nz, d;
    if (o.r) { nx = x - o.x; nz = z - o.z; const l = Math.hypot(nx, nz) || 1e-4; d = r + o.r - l; nx /= l; nz /= l; }
    else {
      const cx = W.clamp(x, o.x0, o.x1), cz = W.clamp(z, o.z0, o.z1); nx = x - cx; nz = z - cz; const l = Math.hypot(nx, nz);
      if (l < 1e-6) { const a = [x - o.x0, o.x1 - x, z - o.z0, o.z1 - z], m = Math.min(...a), k = a.indexOf(m); nx = [-1, 1, 0, 0][k]; nz = [0, 0, -1, 1][k]; d = m + r; }
      else { d = r - l; nx /= l; nz /= l; }
    }
    if (d > 0 && (!best || d > best[2])) best = [nx, nz, d, o];
  }
  return best;
};
W.blocked = (x, y, z) => W.near(x, z).some(o => !o.r && o.h > y && x > o.x0 - .3 && x < o.x1 + .3 && z > o.z0 - .3 && z < o.z1 + .3);

/* ---------- geometry ---------- */
/* loft: stack rounded cross-sections along z. Each section is [z, centre y, half width, half height, squareness] */
W.loft = (secs, N = 24) => {
  const pos = [], idx = [], sp = (v, p) => Math.sign(v) * Math.abs(v) ** p;
  for (const [z, cy, hw, hh, n = 2] of secs) for (let k = 0; k < N; k++) { const a = k / N * Math.PI * 2; pos.push(hw * sp(Math.cos(a), 2 / n), cy + hh * sp(Math.sin(a), 2 / n), z); }
  for (let s = 0; s < secs.length - 1; s++) for (let k = 0; k < N; k++) { const a = s * N + k, b = s * N + (k + 1) % N, c = a + N, d = b + N; idx.push(a, b, c, b, d, c); }
  for (const e of [0, secs.length - 1]) { const c = pos.length / 3; pos.push(0, secs[e][1], secs[e][0]); for (let k = 0; k < N; k++) { const a = e * N + k, b = e * N + (k + 1) % N; e ? idx.push(c, a, b) : idx.push(c, b, a); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
};
/* smooth a short list of sections into a longer one */
W.smooth = (secs, steps = 4) => {
  const o = [], c = (a, b, c, d, t) => { const m0 = (c - a) / 2, m1 = (d - b) / 2, t2 = t * t, t3 = t2 * t; return (2 * t3 - 3 * t2 + 1) * b + (t3 - 2 * t2 + t) * m0 + (-2 * t3 + 3 * t2) * c + (t3 - t2) * m1; };
  for (let i = 0; i < secs.length - 1; i++) for (let k = 0; k < steps; k++) { const A = secs[Math.max(0, i - 1)], B = secs[i], C = secs[i + 1], D = secs[Math.min(secs.length - 1, i + 2)]; o.push(B.map((_, q) => q ? c(A[q], B[q], C[q], D[q], k / steps) : B[0] + (C[0] - B[0]) * k / steps)); }
  o.push(secs[secs.length - 1]); return o;
};
/* join plain geometries; every part carries extra per-vertex values */
W.join = (parts, extra = {}) => {
  const P = [], N = [], I = [], X = Object.fromEntries(Object.keys(extra).map(k => [k, []])), v = new THREE.Vector3(), nm = new THREE.Matrix3(); let base = 0;
  for (const { g, m, ...x } of parts) {
    const p = g.attributes.position, n = g.attributes.normal; if (m) nm.getNormalMatrix(m);
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); if (m) v.applyMatrix4(m); P.push(v.x, v.y, v.z); v.fromBufferAttribute(n, i); if (m) v.applyMatrix3(nm).normalize(); N.push(v.x, v.y, v.z); for (const k in X) X[k].push(...[].concat(x[k] ?? 0)); }
    if (g.index) for (let i = 0; i < g.index.count; i++) I.push(base + g.index.getX(i)); else for (let i = 0; i < p.count; i++) I.push(base + i);
    base += p.count;
  }
  const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); o.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
  for (const k in X) o.setAttribute(k, new THREE.Float32BufferAttribute(X[k], extra[k])); o.setIndex(I); return o;
};
W.M = (x = 0, y = 0, z = 0, ry = 0, s = 1, rx = 0, rz = 0) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ')), Array.isArray(s) ? new THREE.Vector3(...s) : new THREE.Vector3(s, s, s));

/* what a wall is made of; the numbers are read by the shader below */
W.S = { colonial: 0, flats: 1, glass: 2, brick: 3, roof: 9, plain: 10, neon: 11, metal: 12, paving: 13, kerb: 14, blink: 15, grass: 16, stone: 17 };
const _c = new THREE.Color();
W.Builder = class {
  constructor() { this.p = []; this.n = []; this.c = []; this.t = []; this.i = []; }
  quad(a, b, c, d, n, col, st, u, v, seed) { const k = this.p.length / 3; this.p.push(...a, ...b, ...c, ...d); for (let q = 0; q < 4; q++) { this.n.push(...n); this.c.push(col.r, col.g, col.b); } this.t.push(u[0], v[0], st, seed, u[1], v[0], st, seed, u[1], v[1], st, seed, u[0], v[1], st, seed); this.i.push(k, k + 1, k + 2, k, k + 2, k + 3); }
  /* walls get whole windows: u counts window bays, v is metres above the base */
  box(x0, x1, y0, y1, z0, z1, color, st = 10, seed = 0, top = st < 4 ? 9 : st, bay = [3, 3.4, 3, 3.2][st] || 1) {
    const c = _c.set(color).clone(), h = [y0, y1], base = st < 4 ? [0, y1 - y0] : h, nx = st < 4 ? Math.max(1, Math.round((x1 - x0) / bay)) : x1 - x0, nz = st < 4 ? Math.max(1, Math.round((z1 - z0) / bay)) : z1 - z0;
    this.quad([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], [0, 0, 1], c, st, [0, nx], base, seed);
    this.quad([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], [0, 0, -1], c, st, [0, nx], base, seed + .13);
    this.quad([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [1, 0, 0], c, st, [0, nz], base, seed + .29);
    this.quad([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], [-1, 0, 0], c, st, [0, nz], base, seed + .41);
    this.quad([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], [0, 1, 0], c, top, [x0, x1], [z1, z0], seed);
    if (y0 > .5) this.quad([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], [0, -1, 0], c, st < 4 ? 10 : st, [x0, x1], [z0, z1], seed);
    return this;
  }
  geo(g, m, color, st = 10, seed = 0) {
    const c = _c.set(color).clone(), k = this.p.length / 3, p = g.attributes.position, n = g.attributes.normal, v = new THREE.Vector3(), nm = new THREE.Matrix3().getNormalMatrix(m);
    for (let q = 0; q < p.count; q++) { v.fromBufferAttribute(p, q).applyMatrix4(m); this.p.push(v.x, v.y, v.z); this.t.push(v.x + v.z, v.y, st, seed); v.fromBufferAttribute(n, q).applyMatrix3(nm).normalize(); this.n.push(v.x, v.y, v.z); this.c.push(c.r, c.g, c.b); }
    if (g.index) for (let q = 0; q < g.index.count; q++) this.i.push(k + g.index.getX(q)); else for (let q = 0; q < p.count; q++) this.i.push(k + q); return this;
  }
  cyl(x, y0, y1, z, r0, r1, color, st = 10, seg = 12, seed = 0) { return this.geo(new THREE.CylinderGeometry(r1, r0, y1 - y0, seg), W.M(x, (y0 + y1) / 2, z), color, st, seed); }
  beam(a, b, w, color, st = 12, seed = 0) { const A = new THREE.Vector3(...a), d = new THREE.Vector3(...b).sub(A), L = d.length(), m = new THREE.Matrix4().compose(A.clone().addScaledVector(d, .5), new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()), new THREE.Vector3(w, L, w)); return this.geo(UNIT, m, color, st, seed); }
  mesh() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.BufferAttribute(Int8Array.from(this.n, v => Math.round(v * 127)), 3, true)); g.setAttribute('color', new THREE.BufferAttribute(Uint8Array.from(this.c, v => Math.min(255, Math.round(v * 255))), 3, true)); g.setAttribute('aT', new THREE.Float32BufferAttribute(this.t, 4)); g.setIndex(this.i); const m = new THREE.Mesh(g, W.mat.city); m.matrixAutoUpdate = false; return m; }
};
const UNIT = new THREE.BoxGeometry(1, 1, 1);

/* ---------- shared shader values: one sun, one sky, one shadow map, used by every surface ---------- */
const V3 = (x = 0, y = 0, z = 0) => ({ value: new THREE.Vector3(x, y, z) }), C3 = () => ({ value: new THREE.Color() });
W.U = { uNight: { value: 0 }, uWet: { value: 0 }, uRain: { value: 0 }, uTime: { value: 0 }, uRefl: { value: null }, uReflM: { value: new THREE.Matrix4() }, uReflOn: { value: 0 },
  uSunD: V3(0, 1, 0), uSunC: C3(), uTop: C3(), uHor: C3(), uGnd: C3(), uGlow: C3(), uFogD: { value: .0012 }, uSh: { value: null }, uShM: { value: new THREE.Matrix4() }, uShPx: { value: 1 / 2048 }, uSoft: { value: 1 }, uShB: { value: .07 }, uHeadP: V3(), uHeadD: V3(0, 0, 1), uHeadI: { value: 0 }, uCol: { value: null }, uDat: { value: null }, uPeep: { value: null }, uCl: { value: null } };

const GL = `
precision highp float;precision highp sampler2DShadow;precision highp sampler2DArray;
varying vec3 vWP,vWN;uniform float uNight,uWet,uRain,uTime,uFogD,uShPx,uSoft,uShB,uHeadI;uniform vec3 uSunD,uSunC,uTop,uHor,uGnd,uGlow,uHeadP,uHeadD;uniform sampler2DShadow uSh;uniform mat4 uShM;
float h21(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float dX(float x){float a=mod(x+42.,84.)-42.;return a;}
float dZ(float z){float a=z,b=z-84.,c=z-234.,d=z-318.,e=z-402.,f=z-486.,g=z-570.;float m=a;if(abs(b)<abs(m))m=b;if(abs(c)<abs(m))m=c;if(abs(d)<abs(m))m=d;if(abs(e)<abs(m))m=e;if(abs(f)<abs(m))m=f;if(abs(g)<abs(m))m=g;return m;}
float lampAt(float across,float along){along=abs(along);float l=min(min(abs(along-14.),abs(along-42.)),abs(along-75.)),a=abs(across)-6.;float q=a*a+l*l;return 1./(1.+q*.035)/(1.+q*.012);}
/* light that street lamps throw on any surface in the city */
vec3 lamps(vec3 p,vec3 n){if(uNight<.01)return vec3(0);float dx=dX(p.x),dz=dZ(p.z);float s=lampAt(dx,dz)*step(-9.,p.z)*step(p.z,579.)+lampAt(dz,dx)*step(-9.,p.x)*step(p.x,597.);
 return vec3(1.,.66,.36)*s*4.2*uNight*exp(-max(p.y-5.,0.)*.35)*(.5+.5*max(n.y,0.));}
vec3 head(vec3 p,vec3 n){if(uHeadI<.01)return vec3(0);vec3 d=p-uHeadP;float l=length(d);d/=l;float c=dot(d,uHeadD),s=smoothstep(.80,.985,c);return vec3(1.,.9,.72)*uHeadI*s*max(dot(n,-d),.06)*3.2/(1.+l*l*.012);}
float shadow(vec3 p,vec3 n){vec3 q=(uShM*vec4(p+n*uShB,1.)).xyz;vec2 e=abs(q.xy-.5)*2.;float f=smoothstep(.88,.99,max(e.x,e.y));if(f>=1.||q.z>=1.)return 1.;
 float s=texture(uSh,q);if(uSoft>.5){vec2 a=vec2(uShPx*1.15,uShPx*.45);s=(s+texture(uSh,vec3(q.xy+a,q.z))+texture(uSh,vec3(q.xy-a,q.z))+texture(uSh,vec3(q.xy+vec2(-a.y,a.x),q.z))+texture(uSh,vec3(q.xy+vec2(a.y,-a.x),q.z)))*.2;}
 return mix(s,1.,f);}
vec3 amb(vec3 n){float y=n.y;vec3 s=mix(uHor*.85,uTop*.62+uHor*.38,clamp(y,0.,1.));s=mix(s,vec3(dot(s,vec3(.3,.5,.2)))*vec3(1.04,1.,.96),.42);return mix(uGnd,s,smoothstep(-.75,.55,y))*1.95+uNight*vec3(.030,.036,.055)*(.7+.3*y);}
/* what a shiny surface sees: sky, sun glow and a rough skyline of buildings */
float gWin=1.;
vec3 skyC(vec3 d,float r){float y=d.y;vec3 c=mix(uHor,uTop,pow(max(y,0.),.45));float s=max(dot(d,uSunD),0.);c+=uGlow*(pow(s,6.)*.35+pow(s,60.)*.8);
 float a=d.x/(abs(d.x)+abs(d.z)+1e-4)*(d.z>0.?1.:-1.)*9.+(d.z>0.?0.:18.);float k=floor(a*1.6),h=.10+.26*h21(vec2(k,3.));float w=.02+r*.5;float b=smoothstep(h+w,h-w,y);
 vec3 t=mix(uGnd*1.1,uHor*.5,.35)*(.55+.5*h21(vec2(k,7.)));t+=uNight*vec3(1.,.62,.3)*mix(.12*smoothstep(.0,.05,y),step(.62,h21(vec2(floor(a*9.),floor(y*46.))))*.55*step(.03,y),gWin)*(1.-r);return mix(c,mix(t,uGnd*.55,smoothstep(.02+w,-.02-w,y)),b);}
vec3 shade(vec3 alb,float r,float m,vec3 N,float ao,vec3 P,vec3 G){vec3 V=normalize(cameraPosition-P);float nv=clamp(dot(N,V),.02,1.);vec3 F0=mix(vec3(.04),alb,m),dif=alb*(1.-m),o=vec3(0.);
 float nl=dot(N,uSunD);if(nl>0.){float s=shadow(P,G);if(s>0.){vec3 H=normalize(V+uSunD);float nh=max(dot(N,H),0.),lh=max(dot(uSunD,H),.1);float a=max(r*r,.003),a2=a*a,d=nh*nh*(a2-1.)+1.00001;o+=uSunC*s*nl*(dif+F0*min(a2/(d*d*max(.1,lh*lh)*(r*4.+2.)),40.));}}
 o+=dif*(amb(N)*ao+lamps(P,G)+head(P,N));vec3 F=F0+(max(vec3(1.-r),F0)-F0)*pow(1.-nv,5.);vec3 R=reflect(-V,N);gWin=1.-smoothstep(.5,.8,N.y);o+=F*(r<.62?skyC(R,r):amb(R)*.6)*mix(ao,1.,.3);return o;}
vec3 fogged(vec3 c,vec3 P){vec3 d=P-cameraPosition;float l=length(d),q=l*uFogD,s=max(dot(d/l,uSunD),0.);return mix(c,uHor*.92+uGlow*pow(s,8.)*.22,1.-exp(-q*q-q*.12));}
void rainy(inout vec3 a,inout float r,vec3 n){float u=smoothstep(.45,.9,n.y)*uWet;a*=1.-.42*u;r=mix(r,min(r,.32),u);}
#define FINISH(c) gl_FragColor=vec4(fogged(c,vWP),1.);
`;
const VERT = `varying vec3 vWP,vWN;`, PLACE = `{vec4 q=vec4(P,1.);vec3 n=N;
#ifdef USE_INSTANCING
q=instanceMatrix*q;n=mat3(instanceMatrix)*n;
#endif
q=modelMatrix*q;vWP=q.xyz;vWN=normalize(mat3(modelMatrix)*n);gl_Position=projectionMatrix*viewMatrix*q;}`;
W.GL = GL; W.PLACE = PLACE;
/* make(): a material from a few lines of shader. vert sets P and N, frag calls FINISH(colour) */
W.make = (name, { head = '', vert = '', fhead = '', frag, uniforms = {}, ...o }) => { const m = new THREE.ShaderMaterial({ uniforms: Object.assign({}, W.U, uniforms), vertexShader: `${VERT}${head}\nvoid main(){vec3 P=position,N=normal;${vert}\n${PLACE}}`, fragmentShader: `${GL}${fhead}\nvoid main(){${frag}\n#include <tonemapping_fragment>\n#include <encodings_fragment>\n}`, ...o }); m.name = name; return m; };

/* ---------- picture layers for walls and ground ---------- */
W.pic = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error('Could not load ' + src)); i.src = src; });
W.layers = async (n, size, draw) => { /* draw(ctx, layer) paints one square; returns a stacked texture */
  const d = new Uint8Array(size * size * 4 * n), c = document.createElement('canvas'); c.width = c.height = size; const g = c.getContext('2d', { willReadFrequently: true }); g.imageSmoothingQuality = 'high';
  for (let k = 0; k < n; k++) { await draw(g, k, d, k * size * size * 4); if (k % 4 === 3) await new Promise(r => setTimeout(r)); }
  const t = new THREE.DataArrayTexture(d, size, size, n); t.format = THREE.RGBAFormat; t.type = THREE.UnsignedByteType; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.unpackAlignment = 4; t.needsUpdate = true; return t;
};
W.loadWalls = async (size, aniso) => {
  const [a, b, c, e, d, p] = await Promise.all(['walls0', 'walls1', 'walls2', 'walls3', 'wallsd', 'wallsp'].map(n => W.pic(`world/${n}.webp`))), im = [a, b, c, e];
  const col = await W.layers(16, size, (g, k, out, at) => { const q = k % 4; g.drawImage(im[k >> 2], (q % 2) * 1024, (q >> 1) * 1024, 1024, 1024, 0, 0, size, size); out.set(g.getImageData(0, 0, size, size).data, at); });
  const s = size / 2, dat = await W.layers(16, s, (g, k, out, at) => { const x = (k % 4) * 512, y = (k >> 2) * 512; g.drawImage(d, x, y, 512, 512, 0, 0, s, s); const A = g.getImageData(0, 0, s, s).data; g.drawImage(p, x, y, 512, 512, 0, 0, s, s); const B = g.getImageData(0, 0, s, s).data; for (let i = 0; i < A.length; i += 4) A[i + 3] = B[i]; out.set(A, at); });
  col.anisotropy = aniso; dat.anisotropy = Math.min(4, aniso); W.U.uCol.value = col; W.U.uDat.value = dat;
};

/* ---------- walls and everything built from blocks ---------- */
W.mat = {};
W.mat.city = W.make('city', {
  head: 'attribute vec3 color;attribute vec4 aT;varying vec3 vC;varying vec2 vT;flat varying vec2 vK;', vert: 'vC=color;vT=aT.xy;vK=aT.zw;',
  fhead: `varying vec3 vC;varying vec2 vT;flat varying vec2 vK;uniform sampler2DArray uCol,uDat;`,
  frag: `float st=floor(vK.x+.5),seed=vK.y;vec3 N=normalize(vWN),G=N,alb=vC,emi=vec3(0.);float rg=.86,mt=0.,ao=1.;vec3 px=dFdx(vWP),py=dFdy(vWP);
if(st<3.5){
 float fl=st<.5?3.9:st<2.5?3.2:3.6,nf=st>1.5&&st<2.5?4.:3.,v=vT.y,s1=h21(vec2(seed*91.7,3.)),s2=h21(vec2(seed*57.3,9.)),o=floor(s1*4.);bool gf=v<4.2&&(st<1.5||st>2.5);
 vec2 dx=vec2(dFdx(vT.x)*.25,dFdx(v)),dy=vec2(dFdy(vT.x)*.25,dFdy(v)),uv;float ly,sc;
 if(gf){uv=vec2((vT.x+o)*.25,v/4.2);sc=1./4.2;ly=st<.5?9.:s2<.5?7.:8.;}else{sc=1./(fl*nf);uv=vec2((vT.x+o)*.25,(v-4.2)*sc+floor(s2*3.)/nf);ly=st<.5?(s2<.5?0.:1.):st<1.5?(s1<.45?2.:3.):st<2.5?(s2<.6?4.:5.):6.;}
 dx.y*=-sc;dy.y*=-sc;uv.y=1.-uv.y;vec3 raw=textureGrad(uCol,vec3(uv,ly),dx,dy).rgb;vec4 d=textureGrad(uDat,vec3(uv,ly),dx,dy);
 vec3 T=normalize(cross(vec3(0.,1.,0.),N));vec2 nn=d.xy*2.-1.;N=normalize(N+T*nn.x*1.3+vec3(0.,nn.y*1.3,0.));
 vec3 t=raw*raw;float g=smoothstep(.86,.96,d.z),lit=smoothstep(.35,.7,d.z);alb=mix(t,t*vC*1.55,d.a);
 float dirt=1.-.28*smoothstep(3.2,0.,v)*(.4+.6*vn(vec2(vT.x*1.7,v*1.3)));alb*=dirt;ao=mix(.62,1.,smoothstep(0.,1.6,v));
 vec2 id=vec2(floor((vT.x)*(st>1.5&&st<2.5?2.:1.)),gf?-1.:floor((v-4.2)/fl));float r1=h21(id+seed*91.7),r2=h21(id*1.7+seed*13.1+4.);
 float on=gf?1.:step(r1,st>1.5&&st<2.5?.40:.52);vec3 lc=mix(vec3(1.,.70,.40),mix(vec3(.80,.92,1.),vec3(1.,.84,.6),step(.45,r1)),step(.4,r2));
 emi=lit*on*lc*(raw*1.7+.2)*uNight*(gf?1.5:1.25);alb*=1.+lit*(1.-g)*.6;
 if(st>1.5&&st<2.5&&ly<4.5){alb=mix(alb,alb*.5,g);mt=.72*g;alb=mix(alb,vC*.62,g*.75);N=normalize(N+g*vec3(h21(id*3.)-.5,h21(id*5.)-.5,h21(id*7.)-.5)*.03);}
 rg=mix(rg,.07,g);alb=mix(alb,alb*.85,g);
}else if(st<10.5||st>16.5||st>12.5&&st<13.5||st>15.5){
 float ly=st<9.5?11.:st<10.5?10.:st<13.5?13.:st<16.5?14.:10.,k=st<9.5?.125:st<10.5?.18:st<13.5?.333:st<16.5?.25:.2;vec3 a=abs(N);
 vec2 q,dx,dy;if(a.y>.6){q=vWP.xz;dx=px.xz;dy=py.xz;}else if(a.x>a.z){q=vec2(vWP.z,-vWP.y);dx=vec2(px.z,-px.y);dy=vec2(py.z,-py.y);}else{q=vec2(vWP.x,-vWP.y);dx=vec2(px.x,-px.y);dy=vec2(py.x,-py.y);}
 q+=seed*7.;vec3 t=textureGrad(uCol,vec3(q*k,ly),dx*k,dy*k).rgb;vec2 nn=textureGrad(uDat,vec3(q*k,ly),dx*k,dy*k).xy*2.-1.;t*=t;
 if(a.y>.6)N=normalize(N+vec3(nn.x,0.,-nn.y)*.7);
 if(st<9.5)alb=t*1.15;else if(st<10.5||st>16.5){alb=vC*t*1.5;if(st>16.5&&a.y<.6){vec2 b=q*vec2(1./1.4,1./.7);b.x+=.5*mod(floor(b.y),2.);vec2 e=min(fract(b),1.-fract(b));float w=(abs(dx.x)+abs(dy.x)+abs(dx.y)+abs(dy.y))+.01;alb*=mix(.62,1.,max(smoothstep(0.,.03+w,min(e.x,e.y)),smoothstep(.15,.6,w)));}}
 else if(st<13.5){float big=vn(vWP.xz*.23)*.6+vn(vWP.xz*1.9)*.4;alb=t*vec3(1.12,1.04,.95)*(.72+.5*big);rg=.8;}else alb=t*1.5*(.7+.6*vn(vWP.xz*.21));
 if(a.y<.6)ao=mix(.7,1.,smoothstep(0.,1.4,vWP.y));
}else if(st<11.5){emi=vC*mix(.35,2.6,uNight);rg=.5;}
else if(st<12.5){mt=.4;rg=.45;alb*=.75+.3*vn(vWP.xz*3.+vWP.y*2.);}
else if(st<14.5){float s=step(.5,fract((vWP.x+vWP.z)*.5));alb=mix(vec3(.03,.10,.30),vec3(.55),s)*(.55+.5*vn(vWP.xz*2.+vWP.y*5.));rg=.7;}
else{float b=.35+.65*step(.3,fract(uTime*1.4+seed));emi=vC*b*mix(.5,3.2,uNight);}
rainy(alb,rg,G);FINISH(shade(alb,rg,mt,N,ao,vWP,G)+emi)` });

/* ---------- road: photo asphalt, lane marks, crossings, puddles and mirror reflections ---------- */
W.mat.road = W.make('road', { fhead: 'uniform sampler2DArray uCol,uDat;uniform sampler2D uRefl;uniform mat4 uReflM;uniform float uReflOn;',
  frag: `vec2 p=vWP.xz;float x=dX(p.x),z=dZ(p.y);bool v=abs(x)<8.2,h=abs(z)<8.2;float aa=fwidth(p.x)+fwidth(p.y)+.01;
vec3 c=texture(uCol,vec3(p*.135,12.)).rgb,c2=texture(uCol,vec3(p.yx*.047+.3,12.)).rgb;c=c*c*c2*c2*9.5;float n=vn(p*.21);vec2 nn=(texture(uDat,vec3(p*.27,12.)).xy*2.-1.)*(1.-smoothstep(.02,.25,aa));
float pt=step(.8,vn(floor(p/vec2(5.,3.))*3.7));c*=(.78+.4*n)*(1.-.22*pt);
float a=v?x:z,l=v?z:x,mark=0.,rg=.88;vec3 mc=vec3(.62,.6,.55);float mt=0.;
#define LN(d,w) (1.-smoothstep(w,w+aa,abs(d)))
if(v!=h){float L=abs(l);
 if(L>13.4){if(!v&&abs(p.y-318.)<20.){float rail=LN(abs(a)-.72,.05);c=mix(c,vec3(.075,.072,.068)*(.7+.6*n),step(abs(a),1.5));c=mix(c,vec3(.45),rail);mt=.9*rail;rg=mix(rg,.25,rail);}else{mark=LN(abs(a)-.14,.06);mc=vec3(.72,.42,.04);}
  float e=LN(abs(a)-5.4,.06)*step(fract(l/6.),.5);if(e>mark){mark=e;mc=vec3(.62,.6,.55);}float ed=LN(abs(a)-7.6,.05);if(ed>mark){mark=ed;mc=vec3(.6);}}
 if(L>9.2&&L<12.2){float s=smoothstep(.25-aa,.25,abs(fract(a/1.1)-.5));mark=max(mark,s);mc=vec3(.66);}
 float side=(v?(l<0.?1.:-1.):(l<0.?-1.:1.))*a;if(L>12.9&&L<13.35&&side>0.)mark=1.;}
float ty=LN(abs(abs(a)-2.9)-.8,.28)*step(8.2,abs(l)),gut=smoothstep(6.8,8.,abs(a))*step(8.2,abs(l));
mark*=.42+.55*smoothstep(.3,.55,vn(p*3.)*.7+.3*n+.12);c=mix(c,mc,mark*.88);c*=(1.-.2*ty)*(1.-.4*gut);
vec3 N=normalize(vec3(nn.x*.5,1.,-nn.y*.5)),ex=vec3(0.);
if(uWet>.01){float pud=smoothstep(.55,.68,vn(p*.33+3.)*.65+vn(p*.9)*.35+.12*gut+.05*ty),k=uWet*mix(.45,1.,pud);rg=mix(rg,mix(.32,.04,pud),uWet);c*=1.-.5*k;vec2 rp=vec2(0.);
 if(uRain>.01&&aa<.12){vec2 g=p*1.6,gi=floor(g);float t=fract(uTime*1.3+h21(gi));vec2 o=fract(g)-.5-(vec2(h21(gi+3.),h21(gi+9.))-.5)*.5;float d=length(o);rp=normalize(o+1e-4)*sin((d-t*.5)*42.)*smoothstep(.09,.0,abs(d-t*.5))*(1.-t)*uRain*(1.-smoothstep(.02,.12,aa));}
 N=normalize(mix(N,vec3(0.,1.,0.),pud*uWet)+vec3(rp.x,0.,rp.y)*.4);
 if(uReflOn>.5){vec4 q=uReflM*vec4(vWP,1.);vec2 s=q.xy/q.w,j=(vec2(vn(p*3.),vn(p*3.+5.))-.5)*mix(.03,.006,pud)+rp*.02;vec3 rf=vec3(0.);float ws=0.;for(int i=0;i<5;i++){float f=float(i)*.25,w=1.-f*.7;rf+=min(texture2D(uRefl,s+j*(1.+f)-vec2(0.,f*mix(.09,.012,pud))).rgb,vec3(6.))*w;ws+=w;}
  float fr=.03+.97*pow(1.-max(normalize(cameraPosition-vWP).y,0.),4.);ex=rf/ws*fr*k*.95;rg=max(rg,.65);}
 else if(uNight>.05){vec3 V=normalize(vWP-cameraPosition);vec2 w=p+normalize(V.xz)*7.;ex=lamps(vec3(w.x,0.,w.y),vec3(0.,1.,0.))*k*.12*pow(1.-max(-V.y,0.),3.);}}
FINISH(shade(c,rg,mt,N,1.,vWP,vec3(0.,1.,0.))+ex)` });
W.mat.far = W.make('far', { frag: 'vec3 c=vec3(.13,.12,.075)*(.6+.8*vn(vWP.xz*.03));FINISH(shade(c,1.,0.,vec3(0.,1.,0.),1.,vWP,vec3(0.,1.,0.)))' });
W.mat.water = W.make('water', { fhead: 'uniform sampler2D uCl;', frag: `vec2 p=vWP.xz;float d=length(cameraPosition-vWP),a=exp(-d*.006);vec2 q=p*.22+uTime*vec2(.12,.03),r=p*.75-uTime*vec2(.1,.16);vec2 g=(texture2D(uCl,q*.045).ba+texture2D(uCl,r*.06).ba-1.)*1.5+(texture2D(uCl,p*.16+uTime*.02).ba-.5)*.7;vec3 N=normalize(vec3(-g.x,1.,-g.y)*vec3(.25+.75*a,1.,.25+.75*a));
vec3 c=vec3(.055,.065,.045)*(.8+.4*vn(p*.02));float gl=pow(vn(p*vec2(.5,.09)+uTime*vec2(.3,.1)),5.);vec3 em=uNight*gl*exp(-min(p.y-92.,226.-p.y)*.05)*vec3(1.,.6,.25)*1.1;FINISH(shade(c,.09,0.,N,1.,vWP,vec3(0.,1.,0.))+em)` });
/* leaves: light passes through them a little, and they sway */
const leafU = { leaf: { value: null } }, SWAY = 'P.xz+=sin(uT*1.6+position.y*.7+position.x)*.035*max(position.y-3.,0.)*.5;';
W.loadLeaves = async () => { const t = new THREE.Texture(await W.pic('world/leaves.webp')); t.anisotropy = 4; t.needsUpdate = true; leafU.leaf.value = t; };
W.mat.leaf = W.make('leaf', { side: THREE.DoubleSide, head: 'varying vec2 vU;uniform float uT;', vert: 'vU=uv;' + SWAY, uniforms: { ...leafU, uT: W.U.uTime }, fhead: 'varying vec2 vU;uniform sampler2D leaf;', frag: 'vec4 t=texture2D(leaf,vU);vec2 px=vU*1024.;float lod=max(0.,.5*log2(max(dot(dFdx(px),dFdx(px)),dot(dFdy(px),dFdy(px)))));if(t.a*(1.+lod*.22)<.5)discard;vec3 a=t.rgb*t.rgb*(.75+.5*vn(floor(vWP.xz*.12)*3.));vec3 N=normalize(vWN);float back=pow(max(dot(normalize(vWP-cameraPosition),uSunD),0.),3.);FINISH(shade(a,.8,0.,N,.55+.45*smoothstep(-.6,.8,N.y),vWP,N)+a*uSunC*back*.35)' });
W.mat.leafDark = new THREE.ShaderMaterial({ side: THREE.DoubleSide, colorWrite: false, uniforms: leafU, vertexShader: 'varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*viewMatrix*instanceMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 vU;uniform sampler2D leaf;void main(){if(texture2D(leaf,vU).a<.45)discard;gl_FragColor=vec4(1.);}' });
W.mat.flask = W.make('flask', { transparent: true, side: THREE.DoubleSide, depthWrite: false, frag: 'vec3 N=normalize(vWN);FINISH(shade(vec3(.3,.4,.42),.05,0.,N,1.,vWP,N)*1.6);gl_FragColor.a=.3;' });
/* a flat picture that still sits in the scene's light: shop boards */
W.mat.board = map => W.make('board', { head: 'varying vec2 vU;', vert: 'vU=uv;', fhead: 'varying vec2 vU;uniform sampler2D map;', uniforms: { map: { value: map } }, frag: 'vec3 t=texture2D(map,vU).rgb;t*=t;FINISH(shade(t*.9,.5,0.,normalize(vWN),1.,vWP,normalize(vWN))+t*uNight*1.1)' });

/* ---------- the shadow map: drawn by hand so only simple shapes go into it ---------- */
W.shadow = { scene: new THREE.Scene(), cam: new THREE.OrthographicCamera(-70, 70, 70, -70, 1, 460), rt: null, size: 0, half: 70, draw(ren, x, z, dir, size, half) {
  const c = this.cam; if (this.size !== size) { if (this.rt) this.rt.dispose(); this.rt = new THREE.WebGLRenderTarget(size, size, { depthBuffer: true, stencilBuffer: false, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }); const d = this.rt.depthTexture = new THREE.DepthTexture(size, size, THREE.UnsignedIntType); d.minFilter = d.magFilter = THREE.LinearFilter; this.size = size; this.fresh = 1; }
  const px = half * 2 / size, D = dir.clone(); if (D.y < .16) D.setY(.16).normalize(); c.left = c.bottom = -half; c.right = c.top = half; c.updateProjectionMatrix();
  /* move in whole pixels so edges do not crawl */
  c.position.copy(D); c.up.set(0, 0, 1); c.lookAt(0, 0, 0); c.updateMatrixWorld(); const inv = c.matrixWorldInverse, t = new THREE.Vector3(x, 0, z).applyMatrix4(inv); t.x = Math.round(t.x / px) * px; t.y = Math.round(t.y / px) * px; t.applyMatrix4(c.matrixWorld); c.position.copy(t).addScaledVector(D, 230); c.updateMatrixWorld();
  const was = ren.getRenderTarget(); ren.setRenderTarget(this.rt); ren.clear(); ren.render(this.scene, c); ren.setRenderTarget(was);
  if (this.fresh) { this.fresh = 0; const gl = ren.getContext(), T = ren.properties.get(this.rt.depthTexture).__webglTexture; ren.state.activeTexture(gl.TEXTURE0); ren.state.bindTexture(gl.TEXTURE_2D, T); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); }
  W.U.uSh.value = this.rt.depthTexture; W.U.uShPx.value = 1 / size; W.U.uShB.value = .03 + px * .9; W.U.uShM.value.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .4985, 0, 0, 0, 1).multiply(c.projectionMatrix).multiply(c.matrixWorldInverse);
} };
W.mat.dark = new THREE.ShaderMaterial({ side: THREE.DoubleSide, colorWrite: false, vertexShader: 'void main(){vec4 q=vec4(position,1.);\n#ifdef USE_INSTANCING\nq=instanceMatrix*q;\n#endif\ngl_Position=projectionMatrix*viewMatrix*modelMatrix*q;}', fragmentShader: 'void main(){gl_FragColor=vec4(1.);}' });
W.casts = o => { o.castShadow = o.receiveShadow = false; W.shadow.scene.add(o); return o; };

/* a pool: many copies of one shape drawn in one go */
W.Pool = class { constructor(g, mat, n, scene, extra = {}) { this.m = new THREE.InstancedMesh(g, mat, n); this.m.frustumCulled = false; this.m.count = 0; this.n = n; this.x = Object.keys(extra).map(k => { const a = new THREE.InstancedBufferAttribute(new Float32Array(n * extra[k]), extra[k]); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, a); return a; }); this.m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); scene.add(this.m); }
  add(m4) { if (this.m.count >= this.n) return -1; m4.toArray(this.m.instanceMatrix.array, this.m.count * 16); return this.m.count++; }
  end() { const c = this.m.count; this.m.visible = c > 0; if (!c) return; for (const a of [this.m.instanceMatrix, ...this.x]) { a.updateRange.offset = 0; a.updateRange.count = c * a.itemSize; a.needsUpdate = true; } } };
/* things that never move: each frame only the ones you can see are drawn, with less detail far away.
   lods = [[shape, material, up to this many metres], ...] */
const fr = new THREE.Frustum(), pj = new THREE.Matrix4(), sph = new THREE.Sphere(), scat = [];
W.scatter = (scene, lods, list, r, o = {}) => { const n = list.length, c = list.map(m => new THREE.Vector3(m.elements[12], m.elements[13] + (o.up || 0), m.elements[14])), P = lods.map(([g, m]) => new W.Pool(g, m, n, scene)), K = o.dark ? new W.Pool(o.dark, o.darkMat || W.mat.dark, n, W.shadow.scene) : null; const S = { P, K, list, c, r, D: lods.map(l => l[2]), sh: o.shade || 85 }; scat.push(S); return S; };
W.far = 1; /* how far away small things are drawn, 1 = full */
W.updateScatter = cam => { fr.setFromProjectionMatrix(pj.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)); const p = cam.position; for (const S of scat) { S.P.forEach(q => q.m.count = 0); if (S.K) S.K.m.count = 0; for (let i = 0; i < S.c.length; i++) { const c = S.c[i], d = Math.hypot(c.x - p.x, c.z - p.z); if (S.K && d < S.sh) S.K.add(S.list[i]); let k = 0; while (k < S.D.length && d > S.D[k] * W.far) k++; if (k === S.D.length) continue; sph.center.copy(c); sph.radius = S.r; if (fr.intersectsSphere(sph)) S.P[k].add(S.list[i]); } S.P.forEach(q => q.end()); if (S.K) S.K.end(); } };

/* ---------- sky ---------- */
/* clouds come from a small picture made once: reading it is far cheaper than working out noise for every pixel */
const cloudPic = () => { const n = 256, d = new Uint8Array(n * n * 4), R = W.rng(12), oct = [4, 8, 16, 32, 64, 128].map(k => ({ k, g: Float32Array.from({ length: k * k }, R) })); const at = (o, x, y) => { const k = o.k, a = x * k, b = y * k, i = Math.floor(a), j = Math.floor(b); let u = a - i, v = b - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); const g = (p, q) => o.g[((q % k + k) % k) * k + (p % k + k) % k]; return W.lerp(W.lerp(g(i, j), g(i + 1, j), u), W.lerp(g(i, j + 1), g(i + 1, j + 1), u), v); }; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { let s = 0, a = .5, e = 0; oct.forEach((o, q) => { const v = at(o, x / n, y / n); s += a * v; if (q < 2) e += v * .5; a *= .5; }); d.set([s * 255, e * 255, 0, 255], (y * n + x) * 4); } /* blue and alpha hold its slope, for ripples on the river */ for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const v = (a, b) => d[(((b + n) % n) * n + (a + n) % n) * 4], i = (y * n + x) * 4; d[i + 2] = W.clamp(128 + (v(x + 1, y) - v(x - 1, y)) * 3.2, 0, 255); d[i + 3] = W.clamp(128 + (v(x, y + 1) - v(x, y - 1)) * 3.2, 0, 255); } const t = new THREE.DataTexture(d, n, n); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t; };
W.U.uCl.value = cloudPic();
W.sky = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 24), new THREE.ShaderMaterial({
  side: THREE.BackSide, depthWrite: false, fog: false,
  uniforms: { cl: W.U.uCl, top: { value: new THREE.Color() }, hor: { value: new THREE.Color() }, glow: { value: new THREE.Color() }, sun: { value: new THREE.Vector3(0, 1, 0) }, moon: { value: new THREE.Vector3(0, 1, 0) }, cover: { value: .4 }, night: { value: 0 }, t: { value: 0 }, disc: { value: 1 } },
  vertexShader: 'varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position*100.,1.);gl_Position=p.xyww;}',
  fragmentShader: `varying vec3 d;uniform vec3 top,hor,glow,sun,moon;uniform float cover,night,t,disc;uniform sampler2D cl;
  float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float fb(vec2 p){return texture2D(cl,p*.21).r;}
  void main(){vec3 v=normalize(d);float y=max(v.y,0.),s=max(dot(v,sun),0.);vec3 c=mix(hor,top,pow(y,.45));c+=glow*(pow(s,5.)*.35+pow(s,40.)*.6)*(1.-.5*cover);
  if(v.y>.0){vec2 sp=v.xz/(v.y+.35)*150.,g=floor(sp);float st=step(.993,h(g))*h(g+3.)*smoothstep(.34,.06,length(fract(sp)-.5));c+=smoothstep(.8,1.,night)*st*(1.-cover)*1.6*smoothstep(.05,.3,y);float m=dot(v,moon);c+=night*(smoothstep(.9994,.9996,m)*vec3(1.6,1.6,1.45)+pow(max(m,0.),220.)*vec3(.12,.14,.2));
   vec2 q=v.xz/(v.y+.12)*1.15+t*.006;float f=fb(q+fb(q*1.4)*.55),k=smoothstep(.72-cover*.55,1.02-cover*.42,f);float lit=fb(q+sun.xz*.12)-f;vec3 cc=mix(hor*1.05+glow*.18,top*.55+hor*.42,clamp(.5-lit*3.2,0.,1.));cc+=glow*pow(s,3.)*.5*(1.-k*.6);c=mix(c,mix(cc,hor*.62,cover*cover*.8),k*smoothstep(.0,.16,v.y)*.94);
   c+=disc*glow*smoothstep(.9993,.9997,s)*14.*(1.-k)*(1.-cover);}
  else c=mix(hor*.75,hor*.3+vec3(.012),smoothstep(0.,-.25,v.y));
  gl_FragColor=vec4(c,1.);
#include <tonemapping_fragment>
#include <encodings_fragment>
}` }));
W.sky.frustumCulled = false; W.sky.renderOrder = 9; /* last of the solid things, so only the visible part is worked out */

/* the look of each hour: [hour, sky top, horizon, sunlight, sun strength, exposure, night] */
const HOURS = [[0, '#060a16', '#141a2b', '#7f97c9', .30, 1.25, 1], [4.6, '#0a1122', '#252a3c', '#7f97c9', .28, 1.2, 1], [5.6, '#2a4470', '#d8875c', '#ff9d5c', .9, 1.05, .6], [6.6, '#3f73ad', '#f1bd8a', '#ffc184', 2.6, 1, .05], [9, '#2f6db5', '#b9d3e4', '#fff0d6', 4, .52, 0], [13, '#2766b3', '#b5d2e6', '#fff7e8', 4.4, .48, 0], [16, '#3470b3', '#d6cfbc', '#ffdfa8', 4.4, .78, 0], [17.4, '#3b619c', '#f0ae72', '#ffb469', 4, 1.15, .05], [18.2, '#32466f', '#d98f66', '#ff9558', 1.7, 1.08, .6], [18.9, '#14203f', '#6f4a5a', '#8f9fd0', .35, 1.2, .95], [20, '#070c1a', '#1c2134', '#7f97c9', .30, 1.25, 1], [24, '#060a16', '#141a2b', '#7f97c9', .30, 1.25, 1]]
  .map(([h, a, b, c, i, e, n]) => ({ h, a: new THREE.Color(a), b: new THREE.Color(b), c: new THREE.Color(c), i, e, n }));
W.hourLook = h => { let k = 0; while (HOURS[k + 1].h < h) k++; const A = HOURS[k], B = HOURS[k + 1], t = W.clamp((h - A.h) / (B.h - A.h), 0, 1); return { top: A.a.clone().lerp(B.a, t), hor: A.b.clone().lerp(B.b, t), sun: A.c.clone().lerp(B.c, t), i: W.lerp(A.i, B.i, t), e: W.lerp(A.e, B.e, t), n: W.lerp(A.n, B.n, t) }; };

/* ---------- final picture: film curve, grade, speed blur ---------- */
const FILM = `vec3 aces(vec3 x){const mat3 a=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777),b=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602);x=a*x;x=(x*(x+.0245786)-.000090537)/(x*(.983729*x+.432951)+.238081);return clamp(b*x,0.,1.);}
  vec3 film(vec3 o){o=aces(o*1.25);o=mix(o,o*o*(3.-2.*o),.28);float l=dot(o,vec3(.2126,.7152,.0722));o=mix(vec3(l),o,1.08);return max(o+(1.-l)*vec3(-.006,.0,.012),0.);}`;
THREE.ShaderChunk.tonemapping_pars_fragment = THREE.ShaderChunk.tonemapping_pars_fragment.replace('vec3 CustomToneMapping( vec3 color ) { return color; }', FILM + '\nvec3 CustomToneMapping(vec3 color){return film(color*toneMappingExposure);}');
W.finalShader = { uniforms: { tDiffuse: { value: null }, exposure: { value: 1 }, blur: { value: 0 }, sat: { value: 1.06 }, t: { value: 0 }, dim: { value: 0 } }, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader: `varying vec2 u;uniform sampler2D tDiffuse;uniform float exposure,blur,sat,t,dim;
  ${FILM}
  void main(){vec2 c=u-vec2(.5,.48);float r=dot(c,c);vec3 o=vec3(0.);if(blur>.002){for(int i=0;i<7;i++)o+=texture2D(tDiffuse,u-c*r*blur*float(i)/6.).rgb;o/=7.;}else o=texture2D(tDiffuse,u).rgb;
  o=film(o*exposure);o*=1.-r*.62;
  o=mix(12.92*o,1.055*pow(max(o,vec3(.0031308)),vec3(1./2.4))-.055,step(.0031308,o));o+=(fract(sin(dot(u*931.+t,vec2(12.9898,78.233)))*43758.5453)-.5)*.018;gl_FragColor=vec4(o*(1.-dim),1.);}` };

/* ---------- drawn textures ---------- */
W.canvas = (w, h, f, o = {}) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; t.anisotropy = 8; if (o.repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
W.glowSigns = [];
/* a lit sign: brighter at night so it blooms */
W.sign = (text, w, h, x, y, z, ry, bg, fg, o = {}) => {
  const tex = W.canvas(1024, Math.round(1024 * h / w), (c, cw, ch) => { c.fillStyle = bg; c.fillRect(0, 0, cw, ch); if (o.edge) { c.strokeStyle = fg; c.lineWidth = ch * .05; c.strokeRect(ch * .07, ch * .07, cw - ch * .14, ch * .86); } c.fillStyle = fg; c.textAlign = 'center'; c.textBaseline = 'middle'; const L = [].concat(text); L.forEach((s, i) => { let f = ch * (o.size || .6) / L.length; do { c.font = `800 ${f}px "Baloo 2",Hind,sans-serif`; f *= .94; } while (c.measureText(s).width > cw * .9); c.fillText(s, cw / 2, ch * ((i + .5) / L.length * .86 + .1)); }); });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex })); m.position.set(x, y, z); m.rotation.y = ry; m.userData.k = o.k || 2.2; W.glowSigns.push(m); return m;
};
}
