// Shared toolkit for the bright 3D typing games: scene, characters, scenery, sound and interface.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
export { THREE };

export const $ = id => document.getElementById(id);
export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const rnd = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.random() * a.length | 0];
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
export const damp = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt));
export const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export const setH = (el, s) => { if (el._h !== s) { el._h = s; el.innerHTML = s; } };
export const show = (el, on) => el.classList.toggle('hidden', !on);
export const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
export const HOME = 'https://reubenask.github.io/emerald-hills/platform.html';
export const store = {
  get: (k, d) => { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch { return d; } },
  set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} },
  del: k => { try { localStorage.removeItem(k); } catch {} },
};

// ---------- scene ----------
export function makeStage({ top = '#2f8fe8', bottom = '#c9efff', fog = [60, 190], sun = [-14, 26, 16], shadow = 26, fov = 45, sunI = 2.6, hemiI = 1.7, groundTint = '#dfe6cf' } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas: $('gl'), antialias: true, powerPreference: 'high-performance' });
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(fov, 1, .1, 900);
  scene.fog = new THREE.Fog(bottom, ...fog);
  const U = { a: { value: new THREE.Color(top) }, b: { value: new THREE.Color(bottom) }, t: { value: 0 }, s: { value: V(...sun).normalize() } };
  const sky = new THREE.Mesh(new THREE.SphereGeometry(600, 32, 20), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: U,
    vertexShader: 'varying vec3 p; void main(){ p=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `varying vec3 p; uniform vec3 a,b,s; uniform float t; void main(){ vec3 d=normalize(p); vec3 c=mix(b,a,smoothstep(-.02,.6,d.y));
      float g=max(dot(d,s),0.); c+=vec3(1.,.9,.6)*(pow(g,6.)*.14+smoothstep(.9965,.9975,g)*.8); gl_FragColor=vec4(c,1.);
#include <colorspace_fragment>

    }` }));
  sky.renderOrder = -1; sky.frustumCulled = false; scene.add(sky);
  const hemi = new THREE.HemisphereLight('#ffffff', groundTint, hemiI), dir = new THREE.DirectionalLight('#fff3d6', sunI), off = V(...sun).normalize().multiplyScalar(60);
  dir.castShadow = true; dir.shadow.mapSize.set(2048, 2048); dir.shadow.bias = -.0005; dir.shadow.normalBias = .05; Object.assign(dir.shadow.camera, { left: -shadow, right: shadow, top: shadow, bottom: -shadow, near: 1, far: 160 });
  scene.add(hemi, dir, dir.target);
  let ratio = Math.min(2, devicePixelRatio || 1), slow = 0, drops = 0;
  const st = { renderer, scene, camera, hemi, sun: dir, sky, baseFov: fov,
    setSky(t2, b2) { U.a.value.set(t2); U.b.value.set(b2); scene.fog.color.set(b2); },
    focus(v) { dir.target.position.copy(v); dir.position.copy(v).add(off); },
    resize() { const w = innerWidth, h = innerHeight; if (!w || !h) return; camera.aspect = w / h; camera.fov = w < h ? st.baseFov * 1.35 : st.baseFov; camera.updateProjectionMatrix(); renderer.setPixelRatio(ratio); renderer.setSize(w, h, false); },
    run(tick) {
      let last = performance.now(); st.tick = tick;
      const f = now => { requestAnimationFrame(f); const raw = (now - last) / 1000; last = now; const dt = Math.min(.05, raw); U.t.value += dt; tick(dt); sky.position.copy(camera.position); renderer.render(scene, camera);
        if (raw < .2 && !document.hidden) { slow = raw > .027 ? slow + 1 : Math.max(0, slow - .6); if (slow > 60 && drops < 3) { slow = 0; ratio = [Math.min(ratio, 1.25), .95, .75][drops++]; st.resize(); } } };
      requestAnimationFrame(f);
    } };
  addEventListener('resize', st.resize); st.resize(); return st;
}

// ---------- materials and shapes ----------
const mc = new Map();
export function mat(color, o = {}) { const k = color + JSON.stringify(o); if (!mc.has(k)) mc.set(k, new THREE.MeshStandardMaterial({ color, roughness: o.r ?? .75, metalness: o.m ?? 0, emissive: o.e ?? '#000', emissiveIntensity: o.ei ?? 1, side: o.two ? THREE.DoubleSide : THREE.FrontSide, transparent: !!o.o, opacity: o.o ?? 1, flatShading: !!o.flat })); return mc.get(k); }
export const flat = (color, o = {}) => new THREE.MeshBasicMaterial({ color, ...o });
const gc = new Map(), geo = (k, f) => { if (!gc.has(k)) gc.set(k, f()); return gc.get(k); };
export const G = {
  ball: (r = 1) => geo('b' + r, () => new THREE.SphereGeometry(r, 24, 18)), box: (w, h, d, r = .08) => geo('x' + [w, h, d, r], () => new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.05, h / 2.05, d / 2.05))),
  cyl: (a, b, h, n = 20) => geo('c' + [a, b, h, n], () => new THREE.CylinderGeometry(a, b, h, n)), cone: (r, h, n = 20) => geo('n' + [r, h, n], () => new THREE.ConeGeometry(r, h, n)),
  cap: (r, l) => geo('p' + [r, l], () => new THREE.CapsuleGeometry(r, l, 6, 14)), tor: (r, t, a = Math.PI * 2) => geo('t' + [r, t, a], () => new THREE.TorusGeometry(r, t, 10, 32, a)),
};
export function mk(g, m, x = 0, y = 0, z = 0, par = null, sh = true) { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = sh; if (par) par.add(o); return o; }
export const grp = (par, x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); if (par) par.add(g); return g; };
export function canvasTex(w, h, paint, rep) { const c = document.createElement('canvas'); c.width = w; c.height = h; paint(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); } return t; }
export function grassTex(base, specks, rep) { return canvasTex(512, 512, (g, w) => { g.fillStyle = base; g.fillRect(0, 0, w, w); for (let i = 0; i < 1500; i++) { g.strokeStyle = pick(specks); g.lineWidth = rnd(2, 4); const x = rnd(0, w), y = rnd(0, w); g.beginPath(); g.moveTo(x, y); g.lineTo(x + rnd(-5, 5), y - rnd(5, 13)); g.stroke(); } }, rep); }

// ---------- people ----------
export function person(o = {}) {
  const c = { skin: '#f3c19a', shirt: '#ff7a3d', pants: '#2f63c9', hair: '#4a2c1a', shoe: '#ffffff', hat: null, ...o }, g = new THREE.Group(), J = { root: g }, sk = mat(c.skin, { r: .6 }), sh = mat(c.shirt), pt = mat(c.pants), hr = mat(c.hair), ink = mat('#2a211d', { r: .3 });
  const hip = J.hip = grp(g, 0, .78, 0), sp = J.spine = grp(hip, 0, .05, 0); mk(G.cap(.2, .26), sh, 0, .26, 0, sp).scale.set(1.08, 1, .82); mk(G.cap(.18, .06), pt, 0, .02, 0, hip).scale.set(1.08, .8, .86);
  const hd = J.head = grp(sp, 0, .64, 0); mk(G.ball(.36), sk, 0, .27, 0, hd).scale.set(1, .98, .95); mk(G.cyl(.09, .1, .14), sk, 0, -.04, 0, hd);
  for (const x of [-1, 1]) { mk(G.ball(.052), ink, x * .125, .27, .318, hd, false).scale.set(.9, 1.35, .5); mk(G.ball(.017), flat('#fff'), x * .125 + .014, .3, .345, hd, false); mk(G.ball(.06), mat('#ff9a86'), x * .215, .185, .275, hd, false).scale.set(1, .6, .35); mk(G.ball(.075), sk, x * .355, .25, 0, hd); }
  const sm = mk(G.tor(.06, .012, Math.PI), mat('#a8483c'), 0, .15, .33, hd, false); sm.rotation.z = Math.PI; sm.rotation.x = .15; mk(G.ball(.035), sk, 0, .22, .35, hd, false);
  const cap = mk(geo('hair', () => new THREE.SphereGeometry(.385, 24, 14, 0, Math.PI * 2, 0, 1.45)), hr, 0, .29, -.03, hd); cap.rotation.x = -.35; if (c.long) for (const x of [-1, 1]) mk(G.cap(.09, .28), hr, x * .31, .05, -.12, hd);
  if (c.hat) { const h = mat(c.hat); const d = mk(geo('hat', () => new THREE.SphereGeometry(.4, 24, 12, 0, Math.PI * 2, 0, 1.35)), h, 0, .33, -.02, hd); d.rotation.x = -.12; const b = mk(G.cyl(.27, .27, .035, 24), h, 0, .43, .3, hd); b.scale.set(1, 1, .85); mk(G.ball(.045), h, 0, .74, -.06, hd); }
  for (const s of [-1, 1]) {
    const k = s < 0 ? 'L' : 'R', a = J['sh' + k] = grp(sp, s * .27, .43, 0); mk(G.cap(.075, .17), sh, 0, -.11, 0, a); const e = J['el' + k] = grp(a, 0, -.25, 0); mk(G.cap(.062, .15), sk, 0, -.1, 0, e); mk(G.ball(.085), sk, 0, -.25, 0, e);
    const l = J['hip' + k] = grp(hip, s * .11, -.04, 0); mk(G.cap(.095, .2), pt, 0, -.14, 0, l); const n = J['kn' + k] = grp(l, 0, -.34, 0); mk(G.cap(.075, .18), c.shorts ? sk : pt, 0, -.13, 0, n); mk(G.box(.17, .13, .32, .06), mat(c.shoe), 0, -.33, .06, n); mk(G.box(.175, .04, .325, .02), mat(c.sole ?? c.shirt), 0, -.385, .06, n);
  }
  if (c.pack) { mk(G.box(.34, .4, .2, .08), mat(c.pack), 0, .28, -.25, sp); mk(G.box(.24, .16, .08, .04), mat('#ffd34d'), 0, .2, -.36, sp); }
  g.userData = J; return g;
}
const setJ = (J, p, k) => { for (const n in p) { const r = J[n]?.rotation; if (r) { r.x = lerp(r.x, p[n][0], k); r.z = lerp(r.z, p[n][1] || 0, k); } } };
export function pose(g, name, t, dt, sp = 1) {
  const J = g.userData, k = 1 - Math.exp(-16 * dt); let y = .78, P;
  if (name === 'run') { const s = Math.sin(t), c = Math.cos(t); y = .8 + Math.abs(c) * .09 * sp; P = { spine: [.16 * sp], head: [-.08], shL: [-s * 1.1 * sp, -.12], shR: [s * 1.1 * sp, .12], elL: [-1.5], elR: [-1.5], hipL: [s * 1.05 * sp - .15], hipR: [-s * 1.05 * sp - .15], knL: [Math.max(0, c) * 1.6 * sp + .12], knR: [Math.max(0, -c) * 1.6 * sp + .12] }; }
  else if (name === 'jump') P = { spine: [.12], head: [-.1], shL: [-2.7, -.3], shR: [-2.7, .3], elL: [-.3], elR: [-.3], hipL: [-1.35], hipR: [.5], knL: [1.2], knR: [.9] };
  else if (name === 'cheer') { const s = Math.sin(t * 1.6); y = .78 + Math.abs(s) * .16; P = { spine: [0], head: [-.12], shL: [-2.9, -.35 + s * .2], shR: [-2.9, .35 - s * .2], elL: [-.2], elR: [-.2], hipL: [0], hipR: [0], knL: [.1], knR: [.1] }; }
  else if (name === 'sit') { y = .55; P = { spine: [-.05], head: [0], shL: [-1.1, .1], shR: [-1.1, -.1], elL: [-.5], elR: [-.5], hipL: [-1.45, -.12], hipR: [-1.45, .12], knL: [1.2], knR: [1.2] }; }
  else if (name === 'wave') { const s = Math.sin(t * 1.5); P = { spine: [0, s * .03], head: [0, s * .06], shL: [.05, -.12], shR: [-2.8, .35 + s * .25], elL: [-.2], elR: [-.35], hipL: [0], hipR: [0], knL: [.03], knR: [.03] }; }
  else if (name === 'fall') P = { spine: [.7], head: [.2], shL: [-1.8, -.7], shR: [-1.8, .7], elL: [-.6], elR: [-.6], hipL: [-.5], hipR: [.4], knL: [.8], knR: [1] };
  else { const s = Math.sin(t * .35); y = .78 + s * .008; P = { spine: [.02 + s * .015], head: [s * .03, Math.sin(t * .13) * .05], shL: [.04, -.12], shR: [.04, .12], elL: [-.22], elR: [-.22], hipL: [0], hipR: [0], knL: [.02], knR: [.02] }; }
  J.hip.position.y = lerp(J.hip.position.y, y, k); setJ(J, P, k);
}

// ---------- scenery ----------
export const Tree = {
  round(s = 1, c = pick(['#4fb554', '#6cc650', '#3fa565'])) { const g = new THREE.Group(), l = mat(c, { r: .9 }); mk(G.cyl(.16, .25, 1.6, 10), mat('#8a5a36', { r: 1 }), 0, .8, 0, g); for (const [x, y, z, r] of [[0, 2.3, 0, 1], [.7, 1.9, .2, .7], [-.65, 1.95, -.1, .72], [.1, 1.8, .65, .62], [0, 3, -.1, .65]]) mk(G.ball(1), l, x, y, z, g).scale.setScalar(r); g.scale.setScalar(s); return g; },
  pine(s = 1, c = '#2f9a68', snow = false) { const g = new THREE.Group(); mk(G.cyl(.15, .2, .9, 10), mat('#7d5033', { r: 1 }), 0, .45, 0, g); [[1.15, 1.5, 1.3], [.92, 1.4, 2.15], [.65, 1.25, 2.95]].forEach(([r, h, y]) => { mk(G.cone(r, h, 14), mat(c, { r: .9 }), 0, y, 0, g); if (snow) mk(G.cone(r * .72, h * .62, 14), mat('#ffffff'), 0, y + h * .21, 0, g); }); g.scale.setScalar(s); return g; },
  palm(s = 1) { const g = new THREE.Group(), t = mat('#b0804e', { r: 1 }), l = mat('#46b35a', { two: true }); let x = 0; for (let i = 0; i < 7; i++) { mk(G.cyl(.15 - i * .01, .19 - i * .01, .62, 10), t, x, .3 + i * .56, 0, g).rotation.z = -.1; x += .05 + i * .014; }
    const lf = geo('palmleaf', () => { const h = new THREE.PlaneGeometry(.62, 2.3, 4, 8).translate(0, 1.15, 0), p = h.attributes.position; for (let i = 0; i < p.count; i++) { const v = p.getY(i) / 2.3, u = p.getX(i); p.setXYZ(i, u * Math.sin(Math.min(1, v * 1.15 + .12) * Math.PI) * 1.5, -Math.abs(u) * .5 + v * .75 - v * v * 1.75, v * 2.1); } h.computeVertexNormals(); return h; });
    for (let i = 0; i < 9; i++) mk(lf, l, x, 4.05, 0, g).rotation.y = i * .7; for (let i = 0; i < 3; i++) mk(G.ball(.15), mat('#7a4a2a'), x + Math.cos(i * 2.1) * .2, 3.9, Math.sin(i * 2.1) * .2, g); g.scale.setScalar(s); return g; },
  bush(s = 1, c = pick(['#5cc05a', '#7bcf57'])) { const g = new THREE.Group(), l = mat(c, { r: .9 }); for (const [x, y, z, r] of [[0, .35, 0, .55], [.5, .25, .1, .4], [-.5, .28, 0, .42]]) mk(G.ball(1), l, x, y, z, g).scale.setScalar(r); g.scale.setScalar(s); return g; },
};
export function flower(c = pick(['#ff6f91', '#ffd34d', '#ffffff', '#b48cff', '#ff9a4d'])) { const g = new THREE.Group(); mk(G.cyl(.02, .025, .4, 6), mat('#4aa84a'), 0, .2, 0, g, false); for (let i = 0; i < 5; i++) mk(G.ball(.075), mat(c), Math.cos(i * 1.257) * .09, .42, Math.sin(i * 1.257) * .09, g, false).scale.y = .5; mk(G.ball(.055), mat(c === '#ffd34d' ? '#ff9a3d' : '#ffd34d'), 0, .44, 0, g, false); return g; }
export function cloud(s = 1) { const g = new THREE.Group(), m = mat('#ffffff', { r: 1, e: '#dcecff', ei: .35 }); for (const [x, y, z, r] of [[0, 0, 0, 1.2], [1.2, -.2, .1, .9], [-1.25, -.2, 0, .95], [2.1, -.45, 0, .6], [-2.15, -.45, 0, .62], [.4, .5, -.1, .85]]) mk(G.ball(1), m, x, y, z, g, false).scale.set(r, r * .8, r); g.scale.setScalar(s); return g; }
export function house(wall = '#fff1dc', roof = '#e8604c', s = 1) { const g = new THREE.Group(); mk(G.box(2.4, 2, 2.2, .1), mat(wall), 0, 1, 0, g); const r = mk(G.cone(2.1, 1.5, 4), mat(roof), 0, 2.7, 0, g); r.rotation.y = Math.PI / 4; mk(G.box(.6, 1.15, .1, .05), mat('#8a5a36'), 0, .6, 1.1, g); for (const x of [-.75, .75]) { mk(G.box(.5, .5, .08, .04), mat('#7fd3ff', { r: .2 }), x, 1.25, 1.1, g); mk(G.box(.6, .08, .16, .03), mat('#fff'), x, .95, 1.13, g); } mk(G.box(.3, .8, .3, .04), mat('#c98a6a'), .7, 3, -.3, g); g.scale.setScalar(s); return g; }
export function balloon(c, s = 1) { const g = new THREE.Group(), m = mat(c, { r: .25 }); mk(G.ball(1), m, 0, 0, 0, g).scale.set(.95, 1.12, .95); mk(G.cone(.14, .2, 12), m, 0, -1.17, 0, g); mk(G.ball(.16), flat('#fff', { transparent: true, opacity: .6 }), -.38, .5, .7, g, false).scale.set(.7, 1.2, .3); const l = mk(G.cyl(.012, .012, 1.3, 5), mat('#ffffff'), 0, -1.85, 0, g, false); g.userData.string = l; g.scale.setScalar(s); return g; }
export function coin(s = 1) { const g = new THREE.Group(); mk(G.cyl(.42, .42, .1, 28), mat('#ffc928', { r: .25, m: .35, e: '#a86a00', ei: .35 }), 0, 0, 0, g).rotation.x = Math.PI / 2; mk(G.tor(.36, .035), mat('#ffe58a', { r: .3 }), 0, 0, .05, g, false); mk(G.tor(.36, .035), mat('#ffe58a', { r: .3 }), 0, 0, -.05, g, false); g.scale.setScalar(s); return g; }
export function starGeo(r = .5, d = .16) { return geo('s' + [r, d], () => { const s = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 + Math.PI / 2, q = i % 2 ? r * .5 : r; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * q, Math.sin(a) * q); } return new THREE.ExtrudeGeometry(s, { depth: d, bevelSize: .05, bevelThickness: .05, bevelSegments: 3 }).center(); }); }
export function water(size = 600, deep = '#1f9fd0', light = '#7fe3e6') {
  const U = { t: { value: 0 }, a: { value: new THREE.Color(deep) }, b: { value: new THREE.Color(light) }, f: { value: new THREE.Color('#c9efff') } };
  const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ uniforms: U, vertexShader: 'varying vec3 w; void main(){ vec4 q=modelMatrix*vec4(position,1.); w=q.xyz; gl_Position=projectionMatrix*viewMatrix*q; }',
    fragmentShader: `varying vec3 w; uniform float t; uniform vec3 a,b,f; vec2 h(vec2 p){ return fract(sin(vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3))))*43758.5); }
      float vo(vec2 p){ vec2 i=floor(p),q=fract(p); float d=1.,e=1.; for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ vec2 g=vec2(x,y),o=.5+.4*sin(t*.8+6.28*h(i+g)); float r=length(g+o-q); if(r<d){e=d;d=r;}else if(r<e)e=r; } return e-d; }
      void main(){ float d=length(cameraPosition-w); float k=exp(-d*.018); float l=1.-smoothstep(.02,.09,vo(w.xz*.35)); float s=sin(w.x*.2+t)*sin(w.z*.17-t*.8)*.5+.5; vec3 c=mix(a,b,.25+.3*s+.35*exp(-d*.03)); c=mix(c,vec3(1.),l*.42*k); c=mix(c,f,smoothstep(50.,230.,d)); gl_FragColor=vec4(c,1.);
#include <colorspace_fragment>

      }` })); m.userData.u = U; return m;
}

// ---------- effects ----------
const parts = [];
export const CONF = ['#ff5d73', '#ffd34d', '#4cc9f0', '#80ed99', '#b48cff', '#ff9f1c'];
export function fx(scene, o, life, step) { scene.add(o); parts.push({ scene, o, life, t: 0, step }); return o; }
export function confetti(scene, p, n = 18, sp = 6, cols = CONF) { for (let i = 0; i < n; i++) { const m = mk(geo('cf', () => new THREE.BoxGeometry(.2, .2, .035)), mat(pick(cols), { r: .5 }), p.x, p.y, p.z, null, false), v = V(rnd(-1, 1), rnd(-.1, 1.3), rnd(-1, 1)).multiplyScalar(sp * rnd(.4, 1)), w = V(rnd(-9, 9), rnd(-9, 9), rnd(-9, 9)); fx(scene, m, rnd(.7, 1.3), (o, k, dt) => { v.y -= 9 * dt; v.multiplyScalar(1 - 1.2 * dt); o.position.addScaledVector(v, dt); o.rotation.x += w.x * dt; o.rotation.y += w.y * dt; o.scale.setScalar(1 - k * k); }); } }
export function puff(scene, p, n = 6, col = '#ffffff', s = .3) { for (let i = 0; i < n; i++) { const m = mk(G.ball(1), new THREE.MeshStandardMaterial({ color: col, roughness: 1, transparent: true, opacity: .45, depthWrite: false }), p.x + rnd(-.2, .2), p.y, p.z + rnd(-.2, .2), null, false), v = V(rnd(-1.4, 1.4), rnd(.2, 1.4), rnd(-1.4, 1.4)); fx(scene, m, rnd(.35, .6), (o, k, dt) => { o.position.addScaledVector(v, dt); o.material.opacity = .45 * (1 - k); o.scale.setScalar(s * (.45 + k * .75)); }); } }
export function stepFx(dt) { for (let i = parts.length - 1; i >= 0; i--) { const f = parts[i]; f.t += dt; if (f.t >= f.life) { f.scene.remove(f.o); parts.splice(i, 1); f.end?.(); } else f.step(f.o, f.t / f.life, dt); } }

// ---------- sound ----------
export const midi = m => 440 * 2 ** ((m - 69) / 12);
export const snd = { ac: null, music: store.get('typingMusic', true), sfx: store.get('typingSfx', true), song: null, step: 0, next: 0, hot: false, hold: false };
export function audio() {
  if (!snd.ac) try { const a = snd.ac = new (window.AudioContext || window.webkitAudioContext)(), c = a.createDynamicsCompressor(); c.connect(a.destination); snd.sb = a.createGain(); snd.mb = a.createGain(); snd.sb.connect(c); snd.mb.connect(c); snd.sb.gain.value = snd.sfx ? 1 : 0; snd.mb.gain.value = snd.music ? 1 : 0; snd.nb = a.createBuffer(1, a.sampleRate, a.sampleRate); const d = snd.nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; snd.next = a.currentTime + .1; setInterval(sched, 40); } catch { snd.ac = null; }
  if (snd.ac?.state === 'suspended') snd.ac.resume();
}
export function tone(f0, f1, dur, type = 'sine', vol = .1, dl = 0, bus = snd.sb, at) { const a = snd.ac; if (!a) return; const t = at ?? a.currentTime + dl, o = a.createOscillator(), g = a.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); if (f1) o.frequency.exponentialRampToValueAtTime(f1, t + dur); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol, t + .006); g.gain.exponentialRampToValueAtTime(.0001, t + dur); o.connect(g).connect(bus); o.start(t); o.stop(t + dur + .03); }
export function noise(dur, vol, f, type = 'lowpass', dl = 0, f1 = 0, bus = snd.sb, at) { const a = snd.ac; if (!a) return; const t = at ?? a.currentTime + dl, s = a.createBufferSource(), b = a.createBiquadFilter(), g = a.createGain(); s.buffer = snd.nb; b.type = type; b.frequency.setValueAtTime(f, t); if (f1) b.frequency.exponentialRampToValueAtTime(f1, t + dur); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur); s.connect(b).connect(g).connect(bus); s.start(t, Math.random() * .5); s.stop(t + dur + .02); }
const PENTA = [72, 74, 76, 79, 81, 84, 86, 88, 91, 93];
export const sfx = {
  key: (k = 0) => tone(midi(PENTA[clamp(k * PENTA.length | 0, 0, 9)]), 0, .11, 'triangle', .1), bad: () => tone(190, 120, .14, 'triangle', .13),
  good: (n = 0) => [0, 4, 7, 12].forEach((m, i) => tone(midi(76 + Math.min(n, 8) + m), 0, .16, 'triangle', .1, i * .055)), pop: () => { noise(.08, .35, 2400, 'bandpass'); tone(700, 240, .09, 'sine', .18); },
  coin: () => { tone(midi(88), 0, .08, 'square', .035); tone(midi(93), 0, .28, 'square', .035, .07); }, jump: () => tone(300, 760, .2, 'sine', .13), hurt: () => { tone(300, 110, .3, 'sawtooth', .06); noise(.18, .2, 700); }, whoosh: () => noise(.4, .22, 500, 'bandpass', 0, 2600), splash: () => noise(.5, .25, 1600, 'lowpass', 0, 300),
  tick: go => tone(go ? 880 : 520, 0, go ? .4 : .14, 'triangle', .16), win: () => [60, 64, 67, 72, 76, 79, 84].forEach((m, i) => { tone(midi(m + 12), 0, .35, 'triangle', .12, i * .09); tone(midi(m), 0, .4, 'sine', .09, i * .09); }), lose: () => [67, 64, 60, 55].forEach((m, i) => tone(midi(m), 0, .35, 'triangle', .13, i * .18)),
};
export const SONGS = {
  sky: { bpm: 100, ch: [[60, 64, 67, 71], [57, 60, 64, 67], [53, 57, 60, 64], [55, 59, 62, 65]], mel: [79, 0, 76, 0, 83, 0, 79, 76, 81, 0, 76, 0, 72, 0, 74, 76, 77, 0, 81, 0, 84, 0, 81, 77, 79, 0, 74, 0, 83, 79, 74, 0] },
  run: { bpm: 138, ch: [[60, 64, 67], [65, 69, 72], [67, 71, 74], [60, 64, 67]], mel: [76, 0, 79, 76, 84, 0, 79, 0, 77, 0, 81, 77, 84, 0, 81, 0, 79, 0, 83, 79, 86, 0, 83, 0, 84, 83, 79, 76, 72, 0, 0, 0] },
  race: { bpm: 146, ch: [[57, 60, 64], [53, 57, 60], [60, 64, 67], [55, 59, 62]], mel: [81, 81, 0, 84, 0, 81, 79, 0, 77, 77, 0, 81, 0, 77, 76, 0, 79, 79, 0, 84, 0, 88, 86, 84, 83, 0, 86, 0, 83, 0, 79, 0] },
  hop: { bpm: 128, ch: [[60, 64, 67], [57, 60, 64], [65, 69, 72], [67, 71, 74]], mel: [72, 0, 76, 79, 0, 76, 84, 0, 81, 0, 76, 72, 0, 76, 81, 0, 77, 0, 81, 84, 0, 89, 88, 84, 83, 86, 83, 79, 74, 0, 79, 0] },
  sea: { bpm: 112, ch: [[62, 65, 69], [60, 64, 67], [58, 62, 65], [57, 61, 64]], mel: [74, 0, 77, 74, 81, 0, 77, 0, 76, 0, 72, 76, 79, 0, 76, 0, 74, 0, 70, 74, 77, 0, 82, 81, 79, 77, 76, 73, 69, 0, 0, 0] },
};
function sched() { const a = snd.ac, s = snd.song; if (!a) return; if (a.state !== 'running' || !s || snd.hold) { snd.next = a.currentTime + .1; return; } if (snd.next < a.currentTime - .4) snd.next = a.currentTime + .05; const q = 60 / s.bpm / 2;
  while (snd.next < a.currentTime + .16) { const i = snd.step++ % 64, bar = (i >> 3) % 4, c = s.ch[bar], t = snd.next, b = snd.mb; if (i % 4 === 0) tone(midi(c[0] - 24 + (i % 8 ? 7 : 0)), 0, q * 3, 'triangle', .13, 0, b, t); tone(midi(c[i % c.length]), 0, q * 1.2, 'sine', .035, 0, b, t); if (i % 2) for (const n of c) tone(midi(n), 0, q * .6, 'triangle', .012, 0, b, t); const m = s.mel[i % 32]; if (m && (i < 32 || snd.hot || i % 4 === 0)) tone(midi(m), 0, q * 1.5, 'triangle', .05, 0, b, t); if (i % 2) noise(.03, .03, 7000, 'highpass', 0, 0, b, t); if (i % 4 === 0) tone(120, 45, .12, 'sine', .14, 0, b, t); if (i % 4 === 2) noise(.07, .05, 1800, 'bandpass', 0, 0, b, t); snd.next += q; } }

// ---------- interface ----------
const CSS = `@import url('https://fonts.googleapis.com/css2?family=Baloo+2:wght@600;800&family=Lexend:wght@500;700&display=swap');
:root{color-scheme:light;--ink:#17324d;--soft:#4b6680;--card:#fff;--acc:#ff7a3d;--accInk:#fff;--ok:#12875a;--bad:#d42f4b;--disp:'Baloo 2','Arial Rounded MT Bold',system-ui,sans-serif;--read:'Lexend',Verdana,system-ui,sans-serif}
*{box-sizing:border-box}html,body{margin:0;height:100%;overflow:hidden;background:#c9efff;color:var(--ink);font-family:var(--read)}#gl{position:fixed;inset:0;width:100%;height:100%;display:block}.hidden{display:none!important}
#kb{position:fixed;left:50%;bottom:0;width:1px;height:1px;opacity:0;border:0;padding:0;font-size:16px}
.k-lay{position:fixed;inset:0;pointer-events:none;overflow:hidden}
.k-bar{position:fixed;top:12px;right:12px;display:flex;gap:7px;z-index:30}.k-bar button,.k-bar a{font:700 14px/1 var(--read);color:var(--ink);background:#fff;border:0;border-radius:12px;padding:11px 13px;cursor:pointer;text-decoration:none;box-shadow:0 3px 0 rgba(23,50,77,.18);white-space:nowrap}.k-bar button:hover,.k-bar a:hover{background:#fff4c9}.k-bar .off{color:#6c7f90;text-decoration:line-through}
button:focus-visible,a:focus-visible,select:focus-visible,textarea:focus-visible{outline:3px solid #1565c0;outline-offset:2px}
.k-menu{position:fixed;inset:0;z-index:20;overflow:auto;display:flex;padding:64px 20px 24px}.k-card{margin:auto;background:var(--card);border-radius:28px;padding:26px clamp(20px,4vw,40px) 28px;width:min(620px,100%);box-shadow:0 8px 0 rgba(23,50,77,.16),0 24px 60px rgba(23,50,77,.22)}.k-menu.left .k-card{margin-left:clamp(0px,5vw,80px)}
.k-card h1{font:800 clamp(46px,8vw,78px)/.9 var(--disp);margin:0 0 10px;color:var(--ink)}.k-card h1 b{color:var(--acc)}.k-card h2{font:800 clamp(36px,6vw,54px)/1 var(--disp);margin:0 0 8px}.k-card p{font-size:17px;line-height:1.5;margin:0 0 16px;color:var(--soft)}
.k-row{display:flex;gap:10px 14px;align-items:center;margin:0 0 11px;flex-wrap:wrap}.k-row>span{width:88px;font-weight:700;font-size:15px}.k-seg{display:flex;flex-wrap:wrap;gap:6px}.k-seg button{font:700 15px/1 var(--read);border:0;border-radius:12px;padding:11px 14px;cursor:pointer;background:#e8f1f7;color:var(--ink)}.k-seg button:hover{background:#d6e6f1}.k-seg button[aria-pressed=true]{background:var(--ink);color:#fff}
.k-go{font:800 25px/1 var(--disp);color:var(--accInk);background:var(--acc);border:0;border-radius:18px;padding:16px 34px 13px;cursor:pointer;box-shadow:0 5px 0 color-mix(in srgb,var(--acc),#000 28%);margin:8px 10px 6px 0}.k-go:hover{filter:brightness(1.07)}.k-go:active{transform:translateY(4px);box-shadow:none}.k-go.alt{background:#e8f1f7;color:var(--ink);box-shadow:0 5px 0 #c4d6e3;font-size:20px;padding:16px 22px 14px}
.k-how{display:grid;grid-template-columns:auto 1fr;gap:7px 13px;font-size:15px;line-height:1.4;margin:16px 0 0;color:var(--soft)}.k-how dt{font-weight:700;color:var(--ink)}.k-how dd{margin:0}
.k-res{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin:14px 0}.k-res div{background:#eef5fa;border-radius:16px;padding:11px 14px;font-size:14px;color:var(--soft)}.k-res b{display:block;font:800 29px/1.1 var(--disp);color:var(--ink)}
.k-tab{width:100%;border-collapse:collapse;font-size:14px;margin:8px 0 14px}.k-tab th{text-align:left;color:var(--soft);padding:6px}.k-tab td{padding:7px 6px;border-top:1px solid #dfeaf2;font-variant-numeric:tabular-nums}
.k-hud{position:absolute;left:12px;top:12px;display:flex;gap:8px;flex-wrap:wrap;max-width:calc(100vw - 580px)}.k-hud div{background:#fff;border-radius:14px;padding:7px 14px 5px;font-size:12px;line-height:1.2;color:var(--soft);box-shadow:0 3px 0 rgba(23,50,77,.18);font-weight:500}.k-hud b{display:block;font:800 24px/1.05 var(--disp);color:var(--ink);font-variant-numeric:tabular-nums;white-space:nowrap}
.k-word{position:absolute;left:50%;bottom:24px;transform:translateX(-50%);background:#fff;border-radius:24px;padding:13px 28px 15px;box-shadow:0 6px 0 rgba(23,50,77,.18);text-align:center;max-width:min(94vw,980px);font:700 clamp(28px,4.4vw,50px)/1.25 var(--read);color:var(--ink)}.k-word.err{animation:kshake .22s;background:#ffe3e6}.k-word small{display:block;font:500 15px/1.4 var(--read);color:var(--soft)}
.d{color:var(--ok)}.c{border-bottom:4px solid var(--acc);border-radius:2px}.x{color:var(--bad)}
.k-lab{position:absolute;left:0;top:0;background:#fff;border-radius:14px;padding:6px 13px 8px;font:700 clamp(19px,2vw,25px)/1.1 var(--read);color:var(--ink);white-space:nowrap;box-shadow:0 3px 0 rgba(23,50,77,.2);will-change:transform}.k-lab.lock{box-shadow:0 0 0 4px var(--acc),0 3px 0 4px rgba(23,50,77,.2);z-index:5}.k-lab.gold{background:#ffe27a}.k-lab.warn{background:#ffd3d0}
.k-pop{position:absolute;font:800 28px/1 var(--disp);color:#fff;-webkit-text-stroke:6px var(--ink);paint-order:stroke fill;animation:kpop 1s ease-out both;white-space:nowrap}@keyframes kpop{0%{transform:translate(-50%,0) scale(.6)}15%{transform:translate(-50%,-6px) scale(1.12)}70%{opacity:1}100%{transform:translate(-50%,-56px);opacity:0}}
.k-big{position:absolute;left:50%;top:27%;transform:translate(-50%,-50%);font:800 clamp(48px,9vw,118px)/1 var(--disp);color:#fff;-webkit-text-stroke:14px var(--ink);paint-order:stroke fill;opacity:0;white-space:nowrap}.k-big.on{animation:kbig 1.5s both}@keyframes kbig{0%{opacity:0;transform:translate(-50%,-50%) scale(1.6)}14%,72%{opacity:1;transform:translate(-50%,-50%) scale(1)}100%{opacity:0}}
@keyframes kshake{25%{transform:translateX(calc(-50% - 7px))}75%{transform:translateX(calc(-50% + 7px))}}
.k-prog{height:14px;border-radius:9px;background:rgba(255,255,255,.75);overflow:hidden}.k-prog i{display:block;height:100%;background:var(--acc);border-radius:9px;width:0}
@media(max-width:820px){.k-bar a{font-size:0;padding:11px 12px}.k-bar a::after{content:'← Games';font-size:14px}.k-bar .mus,.k-bar .sfx{display:none}.k-hud{top:62px;max-width:calc(100vw - 24px);gap:6px}.k-hud div{padding:5px 10px 3px}.k-hud b{font-size:19px}.k-res{grid-template-columns:repeat(2,1fr)}.k-row>span{width:100%}}
@media(max-height:760px){.k-menu{padding-top:58px}.k-card{padding:18px 32px 20px}.k-card h1{font-size:54px}.k-card p{font-size:15px;margin-bottom:11px}.k-how{font-size:14px;gap:4px 12px;margin-top:10px}.k-row{margin-bottom:8px}}
@media(prefers-reduced-motion:reduce){.k-word.err{animation:none}.k-pop,.k-big.on{animation-timing-function:step-end}}`;
export function makeUI({ accent = '#ff7a3d', accInk = '#fff', song = null, onChar, onEnter, onBack, onPause, playing }) {
  const s = document.createElement('style'); s.textContent = CSS; document.head.prepend(s); document.documentElement.style.setProperty('--acc', accent); document.documentElement.style.setProperty('--accInk', accInk);
  document.body.insertAdjacentHTML('beforeend', `<div class="k-lay" id="kLabs"></div><div class="k-lay hidden" id="kHud"><div class="k-hud" id="kStats"></div><div class="k-word hidden" id="kWord"></div></div><div class="k-lay" id="kFx" style="z-index:6"><div class="k-big" id="kBig"></div></div><div class="k-menu" id="kMenu"></div><div class="k-bar"><a href="${HOME}">← Typing Centre</a><button class="mus">Music</button><button class="sfx">Sound</button><button class="pau hidden">Pause</button></div><input id="kb" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" aria-label="Typing input">`);
  const bar = document.querySelector('.k-bar'), bm = bar.querySelector('.mus'), bs = bar.querySelector('.sfx'), bp = bar.querySelector('.pau'), kb = $('kb'), sync = () => { bm.classList.toggle('off', !snd.music); bs.classList.toggle('off', !snd.sfx); }; sync(); snd.song = song;
  bm.onclick = () => { audio(); snd.music = !snd.music; store.set('typingMusic', snd.music); if (snd.mb) snd.mb.gain.value = snd.music ? 1 : 0; sync(); bm.blur(); }; bs.onclick = () => { audio(); snd.sfx = !snd.sfx; store.set('typingSfx', snd.sfx); if (snd.sb) snd.sb.gain.value = snd.sfx ? 1 : 0; sync(); bs.blur(); }; bp.onclick = () => { ui.pause(!ui.paused); bp.blur(); };
  let acts = {}; const live = () => playing() && !ui.paused;
  const ui = { paused: false, labels: $('kLabs'), kb,
    menu(html, a = {}, left = false) { const m = $('kMenu'); acts = a; m.className = 'k-menu' + (left ? ' left' : ''); m.innerHTML = `<div class="k-card">${html}</div>`; m.scrollTop = 0; }, close() { $('kMenu').className = 'k-menu hidden'; kb.focus({ preventScroll: true }); }, hud(on) { show($('kHud'), on); show(bp, on); },
    stats(list) { setH($('kStats'), list.map(([k, v]) => `<div>${k}<b>${v}</b></div>`).join('')); },
    seg: (k, opts, cur) => `<div class="k-seg">${opts.map(([v, n]) => `<button data-seg="${k}" data-v="${v}" aria-pressed="${String(v) === String(cur)}">${n}</button>`).join('')}</div>`,
    res: list => `<div class="k-res">${list.map(([k, v]) => `<div>${k}<b>${v}</b></div>`).join('')}</div>`,
    word(w, pos, note = '') { const e = $('kWord'); show(e, w !== null); if (w !== null) setH(e, ui.spell(w, pos) + (note ? `<small>${note}</small>` : '')); },
    spell: (w, n, cur = true) => `<span class="d">${esc(w.slice(0, n))}</span>${cur && n < w.length ? `<span class="c">${w[n] === ' ' ? '&nbsp;' : esc(w[n])}</span>${esc(w.slice(n + 1))}` : esc(w.slice(n))}`,
    err() { const e = $('kWord'); e.classList.remove('err'); void e.offsetWidth; e.classList.add('err'); setTimeout(() => e.classList.remove('err'), 230); },
    big(t) { const b = $('kBig'); b.textContent = t; b.classList.remove('on'); void b.offsetWidth; b.classList.add('on'); },
    pop(t, x, y, col) { const e = document.createElement('div'); e.className = 'k-pop'; e.textContent = t; if (col) e.style.color = col; e.style.left = clamp(x, 60, innerWidth - 60) + 'px'; e.style.top = clamp(y, 80, innerHeight - 60) + 'px'; $('kFx').append(e); setTimeout(() => e.remove(), 1000); },
    label(cls = '') { const e = document.createElement('div'); e.className = 'k-lab ' + cls; $('kLabs').append(e); return e; },
    pause(on) { if (!playing() || ui.paused === on) return; ui.paused = snd.hold = on; bp.textContent = on ? 'Resume' : 'Pause'; onPause?.(on); }, reset() { ui.paused = snd.hold = false; bp.textContent = 'Pause'; } };
  $('kMenu').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; audio(); if (b.dataset.seg) acts.seg?.(b.dataset.seg, b.dataset.v); else acts[b.dataset.a]?.(); });
  addEventListener('keydown', e => { if (e.metaKey || e.ctrlKey || e.altKey) return; const k = e.key, inField = e.target.closest?.('textarea,select,input:not(#kb)'); if (inField) return; audio(); if (k === 'Escape') { ui.pause(!ui.paused); return e.preventDefault(); } if (k === 'Enter' && !e.target.closest?.('button,a')) { e.preventDefault(); if (e.repeat) return; if (ui.paused) return ui.pause(false); if (!$('kMenu').classList.contains('hidden')) return acts.main?.(); return onEnter?.(); } if (!live()) return; if (k === 'Backspace' || k === 'Tab') { e.preventDefault(); return onBack?.(k); } if (k.length === 1) { e.preventDefault(); if (!e.repeat) onChar(k); } });
  kb.addEventListener('input', () => { const v = kb.value; kb.value = ''; if (live()) for (const c of v) onChar(c); }); addEventListener('pointerdown', e => { if (live() && !e.target.closest('button,a,textarea,select')) { e.preventDefault(); kb.focus({ preventScroll: true }); } });
  document.addEventListener('visibilitychange', () => { if (document.hidden) { ui.pause(true); snd.hold = true; } else if (!ui.paused) snd.hold = false; }); return ui;
}
const pv = V();
export function toScreen(p, cam) { pv.copy(p).project(cam); return [(pv.x * .5 + .5) * innerWidth, (-pv.y * .5 + .5) * innerHeight, pv.z < 1]; }
// items: [{ el, pos, html, lock, on }]. Keeps every label on screen and stops them overlapping.
export function placeLabels(items, cam, topY = 74, botY = 130) {
  const done = []; for (const t of [...items].sort((a, b) => (b.lock ? 1 : 0) - (a.lock ? 1 : 0))) {
    t.el.style.display = t.on === false ? 'none' : ''; if (t.on === false) continue; if (t.el._h !== t.html) { setH(t.el, t.html); t.el._w = t.el.offsetWidth; t.el._t = t.el.offsetHeight; } t.el.classList.toggle('lock', !!t.lock); const w = t.el._w, h = t.el._t; let [x, y] = toScreen(t.pos, cam); x = clamp(x - w / 2, 8, innerWidth - w - 8); y = clamp(y - h / 2, topY, innerHeight - botY - h);
    for (let k = 0; k < 8; k++) { const o = done.find(o => x < o.x + o.w + 8 && x + w + 8 > o.x && y < o.y + o.h + 7 && y + h + 7 > o.y); if (!o) break; y = o.y - h - 8; if (y < topY) { y = o.y + o.h + 8; x = clamp(x + (x >= o.x ? 1 : -1) * w * .6, 8, innerWidth - w - 8); } }
    done.push({ x, y, w, h }); t.el.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; }
}
export const wpmOf = s => s.time > 2 ? Math.round(s.ok / 5 / (s.time / 60)) : 0, accOf = s => s.ok + s.bad ? Math.round(100 * s.ok / (s.ok + s.bad)) : 100;
export const debug = o => { if (location.hostname === 'localhost') window.__g = o; };
