/* The AI Sketchbook: one 3D model per chapter.
   A single shared WebGL renderer draws whichever stages are on screen, then copies
   the pixels into each stage's own 2D canvas. Cel-shaded "toon" materials plus
   inverted-hull ink outlines give the hand-drawn sketchbook look. */
(function () {
'use strict';
const stages = Array.from(document.querySelectorAll('.stage[data-scene]'));
const api = window.AIScenes = { wheel: {}, trophy: {} };
function fallback(msg) { stages.forEach(s => { if (s.querySelector('.fb')) return; const d = document.createElement('div'); d.className = 'fb'; d.textContent = msg; s.appendChild(d); }); }
if (!window.THREE) { fallback('The 3D model needs an internet connection to load. Everything else on this page still works.'); return; }
const T = THREE;
let R;
try { R = new T.WebGLRenderer({ antialias: true, alpha: true }); }
catch (e) { fallback('3D graphics (WebGL) are switched off in this browser, so the model can\'t be shown. Everything else still works.'); return; }
R.setPixelRatio(1); R.setClearColor(0x000000, 0);

const DPR = Math.min(window.devicePixelRatio || 1, 2);
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const C = { pink: 0xff3d8b, yellow: 0xffc928, cyan: 0x22b8f0, green: 0x22c97a, orange: 0xff7a2a, violet: 0x7d5cff, red: 0xef4b4e, white: 0xfbf8f0, dark: 0x34304a, gold: 0xffbf2e, wood: 0xc9773b, grey: 0xc9c4d6 };
const RAIN = [C.pink, C.orange, C.yellow, C.green, C.cyan, C.violet];
const HEX = n => '#' + n.toString(16).padStart(6, '0');
const pastel = n => '#' + new T.Color(n).lerp(new T.Color(0xffffff), 0.62).getHexString();
let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;

/* ---------- materials ---------- */
const gm = new T.DataTexture(new Uint8Array([105, 105, 105, 255, 182, 182, 182, 255, 255, 255, 255, 255]), 3, 1, T.RGBAFormat);
gm.minFilter = gm.magFilter = T.NearestFilter; gm.needsUpdate = true;
const mats = {};
const toon = (c, o) => { const k = c + (o ? JSON.stringify(o) : ''); return mats[k] || (mats[k] = new T.MeshToonMaterial(Object.assign({ color: c, gradientMap: gm }, o))); };
const glow = (c, o) => { const k = 'g' + c + (o ? JSON.stringify(o) : ''); return mats[k] || (mats[k] = new T.MeshBasicMaterial(Object.assign({ color: c }, o))); };
const inkMat = new T.MeshBasicMaterial({ color: 0x1e1b2e, side: T.BackSide });
const inkFront = new T.MeshBasicMaterial({ color: 0x1e1b2e });
const lineMat = new T.LineBasicMaterial({ color: 0x1e1b2e, transparent: true, opacity: 0.32 });
const probe = document.createElement('i'); probe.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden;color:var(--ink)'; document.body.appendChild(probe);
function applyTheme() { const ink = getComputedStyle(probe).color; [inkMat, inkFront, lineMat].forEach(m => m.color.setStyle(ink)); }
applyTheme();
new MutationObserver(applyTheme).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
try { matchMedia('(prefers-color-scheme: dark)').addEventListener('change', applyTheme); } catch (e) { }

/* ---------- mesh helpers ---------- */
function outline(m, t) {
  const g = m.geometry; g.computeBoundingBox();
  const b = g.boundingBox, s = new T.Vector3(), c = new T.Vector3(); b.getSize(s); b.getCenter(c);
  const o = new T.Mesh(g, inkMat), k = v => v > 1e-4 ? (v + 2 * t) / v : 1;
  o.scale.set(k(s.x), k(s.y), k(s.z));
  o.position.set(c.x * (1 - o.scale.x), c.y * (1 - o.scale.y), c.z * (1 - o.scale.z));
  m.add(o); return m;
}
function M(geo, c, ol = 0.035, o) { const m = new T.Mesh(geo, typeof c === 'number' ? toon(c, o) : c); if (ol) outline(m, ol); return m; }
const box = (w, h, d, c, ol) => M(new T.BoxGeometry(w, h, d), c, ol);
const cyl = (rt, rb, h, c, ol, seg = 32) => M(new T.CylinderGeometry(rt, rb, h, seg), c, ol);
const sph = (r, c, ol, seg = 24) => M(new T.SphereGeometry(r, seg, Math.max(8, seg * 0.66 | 0)), c, ol);
const at = (o, x, y, z) => { o.position.set(x, y, z); return o; };

function rr(x, X, Y, W, H, r) { x.beginPath(); x.moveTo(X + r, Y); x.arcTo(X + W, Y, X + W, Y + H, r); x.arcTo(X + W, Y + H, X, Y + H, r); x.arcTo(X, Y + H, X, Y, r); x.arcTo(X, Y, X + W, Y, r); x.closePath(); }
const FONT = '700 64px Caveat, "Comic Sans MS", cursive';
/* sticker label that always faces the camera */
function lab(text, o = {}) {
  const h = (o.h || 0.4) * 1.25, bg = o.bg || '#ffffff', fg = o.fg || '#1e1b2e';
  const c = document.createElement('canvas'), x = c.getContext('2d');
  x.font = FONT; const W = Math.ceil(x.measureText(text).width) + 54, H = 92;
  c.width = W; c.height = H; x.font = FONT;
  x.fillStyle = bg; x.strokeStyle = '#1e1b2e'; x.lineWidth = 6; rr(x, 3, 3, W - 6, H - 6, 26); x.fill(); x.stroke();
  x.fillStyle = fg; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, W / 2, H / 2 + 4);
  const tex = new T.CanvasTexture(c); tex.minFilter = T.LinearFilter; tex.generateMipmaps = false;
  const s = new T.Sprite(new T.SpriteMaterial({ map: tex, depthTest: false, transparent: true }));
  s.scale.set(h * W / H, h, 1); s.renderOrder = 20; return s;
}
/* text painted on a box face */
function faceTex(text, bg, sub, wpx = 160, hpx = 128) {
  const c = document.createElement('canvas'); c.width = wpx; c.height = hpx; const x = c.getContext('2d');
  x.fillStyle = bg; x.fillRect(0, 0, wpx, hpx);
  x.fillStyle = '#1e1b2e'; x.textAlign = 'center'; x.textBaseline = 'middle';
  let fs = sub ? 54 : 60; x.font = `700 ${fs}px Caveat, cursive`;
  while (x.measureText(text).width > wpx - 14 && fs > 18) { fs -= 2; x.font = `700 ${fs}px Caveat, cursive`; }
  x.fillText(text, wpx / 2, sub ? hpx * 0.4 : hpx / 2 + 3);
  if (sub) { x.font = '700 26px ui-monospace, Menlo, monospace'; x.fillText(sub, wpx / 2, hpx * 0.78); }
  const t = new T.CanvasTexture(c); t.minFilter = T.LinearFilter; t.generateMipmaps = false; return t;
}

/* ---------- scene scaffolding ---------- */
function stageBase(o = {}) {
  const scene = new T.Scene();
  scene.add(new T.HemisphereLight(0xffffff, 0x9a94b8, 0.85));
  const d = new T.DirectionalLight(0xffffff, 0.75); d.position.set(4, 7, 6); scene.add(d);
  const cam = new T.PerspectiveCamera(o.fov || 36, 1.3, 0.1, 100);
  const tilt = new T.Group(), root = new T.Group(); tilt.add(root); scene.add(tilt);
  return { scene, cam, tilt, root, camPos: new T.Vector3(...(o.cam || [0, 1, 9])), target: new T.Vector3(...(o.look || [0, 0, 0])), auto: o.auto == null ? 0.25 : o.auto, swing: o.swing || 0, yaw0: o.yaw || 0, pitch0: o.pitch || 0, update: null };
}
const B = {};

/* Hero: Sketchy the robot */
const ptr = { x: 0, y: 0 };
B.hero = () => {
  const S = stageBase({ cam: [0, 0.5, 9.4], look: [0, -0.15, 0], auto: 0, swing: 0.3 }), r = S.root;
  const head = new T.Group(); head.position.y = 0.78; r.add(head);
  head.add(box(1.9, 1.35, 1.3, C.cyan, 0.05));
  head.add(at(box(1.55, 0.95, 0.06, 0x23263a, 0), 0, 0, 0.66));
  const eyeG = new T.SphereGeometry(0.15, 20, 14);
  const eyes = [-0.36, 0.36].map(x => { const e = new T.Mesh(eyeG, glow(0x8ff7ff)); e.position.set(x, 0.1, 0.7); head.add(e); return e; });
  const smile = new T.Mesh(new T.TorusGeometry(0.22, 0.045, 8, 24, Math.PI), glow(0x8ff7ff)); smile.position.set(0, -0.1, 0.7); smile.rotation.z = Math.PI; head.add(smile);
  [-1, 1].forEach(s => { const e = cyl(0.22, 0.22, 0.2, C.orange, 0.03); e.rotation.z = Math.PI / 2; e.position.x = s * 1.03; head.add(e); });
  head.add(at(cyl(0.04, 0.04, 0.6, C.dark, 0), 0, 0.97, 0));
  const bulb = at(sph(0.17, C.pink, 0.03), 0, 1.32, 0); head.add(bulb);
  r.add(at(cyl(0.28, 0.32, 0.3, C.grey, 0.03), 0, -0.04, 0));
  r.add(at(box(1.5, 1.25, 1.0, C.yellow, 0.05), 0, -0.82, 0));
  const heart = at(cyl(0.26, 0.26, 0.08, C.pink, 0.02), 0, -0.72, 0.52); heart.rotation.x = Math.PI / 2; r.add(heart);
  [-0.45, 0.45].forEach((x, i) => r.add(at(sph(0.08, i ? C.green : C.cyan, 0.02), x, -1.18, 0.52)));
  const arms = [-1, 1].map(s => { const p = new T.Group(); p.position.set(s * 0.9, -0.42, 0); p.add(at(cyl(0.12, 0.12, 0.85, C.violet, 0.03), 0, -0.42, 0), at(sph(0.19, C.orange, 0.03), 0, -0.9, 0)); r.add(p); return p; });
  [-0.4, 0.4].forEach(x => { r.add(at(cyl(0.14, 0.14, 0.55, C.violet, 0.03), x, -1.72, 0)); r.add(at(box(0.44, 0.18, 0.62, C.pink, 0.03), x, -2.05, 0.08)); });
  const sh = new T.Mesh(new T.CircleGeometry(1.4, 32), new T.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.1 })); sh.rotation.x = -Math.PI / 2; sh.position.y = -2.16; r.add(sh);
  const geos = [new T.BoxGeometry(0.32, 0.32, 0.32), new T.OctahedronGeometry(0.23), new T.TorusGeometry(0.16, 0.06, 8, 18), new T.TetrahedronGeometry(0.26), new T.SphereGeometry(0.17, 16, 12), new T.BoxGeometry(0.26, 0.26, 0.26)];
  const bits = geos.map((g, i) => { const m = M(g, RAIN[i], 0.025); r.add(m); return { m, a: i / geos.length * Math.PI * 2, y: (i % 3 - 1) * 0.9 }; });
  const words = ['learn', 'tokens', 'predict', 'attention'].map((w, i) => { const s = lab(w, { h: 0.34, bg: pastel(RAIN[(i * 2 + 1) % 6]) }); r.add(s); return { s, a: i / 4 * Math.PI * 2 + 0.4, y: 1.9 - (i % 2) * 0.35 }; });
  let blink = 2;
  S.update = (t, dt) => {
    const k = Math.min(1, dt * 5);
    head.rotation.y += (ptr.x * 0.7 - head.rotation.y) * k;
    head.rotation.x += (ptr.y * 0.35 - head.rotation.x) * k;
    bulb.position.y = 1.32 + Math.sin(t * 4) * 0.05;
    arms[1].rotation.z = 2.5 + Math.sin(t * 6) * 0.35;
    arms[0].rotation.z = -0.12 + Math.sin(t * 2) * 0.08;
    blink -= dt; eyes.forEach(e => e.scale.y = blink < 0.13 ? 0.15 : 1); if (blink < 0) blink = 2 + Math.random() * 3;
    bits.forEach((b, i) => { const a = b.a + t * 0.5; b.m.position.set(Math.cos(a) * 2.7, b.y + Math.sin(t + i) * 0.15, Math.sin(a) * 2.7); b.m.rotation.x = t + i; b.m.rotation.y = t * 1.3; });
    words.forEach(w => { const a = w.a - t * 0.3; w.s.position.set(Math.cos(a) * 2.6, w.y, Math.sin(a) * 1.8); });
    r.position.y = Math.sin(t * 1.5) * 0.05;
  };
  return S;
};

/* the AI layer cake */
B.cake = () => {
  const S = stageBase({ cam: [0, 2.7, 8.8], look: [0, 0.35, 0], auto: 0.3 }), r = S.root;
  r.add(at(cyl(2.75, 2.6, 0.14, C.white, 0.03, 48), 0, -1.35, 0));
  const tiers = [[2.2, 0.75, C.pink, 'AI'], [1.62, 0.68, C.orange, 'Machine learning'], [1.08, 0.62, C.violet, 'Deep learning'], [0.6, 0.56, C.cyan, 'Generative AI']];
  let y = -1.28; const drop = new T.SphereGeometry(0.12, 12, 8);
  const parts = tiers.map(([rad, h, c, name]) => {
    const g = new T.Group(); g.add(cyl(rad, rad, h, c, 0.03, 48));
    const n = Math.round(rad * 9);
    for (let k = 0; k < n; k++) { const a = k / n * Math.PI * 2, d = new T.Mesh(drop, toon(C.white)); d.scale.set(1, 1.4 + (k % 3) * 0.35, 1); d.position.set(Math.cos(a) * rad, h / 2 - 0.08, Math.sin(a) * rad); g.add(d); }
    g.add(at(cyl(rad + 0.02, rad + 0.02, 0.06, C.white, 0, 48), 0, h / 2, 0));
    y += h / 2; g.userData.y = y; g.position.y = y; y += h / 2; r.add(g);
    const L = lab(name, { h: 0.4 }); S.tilt.add(L);
    return { g, L, rad };
  });
  const candle = new T.Group(); candle.add(cyl(0.08, 0.08, 0.6, C.white, 0.02));
  const flame = at(new T.Mesh(new T.ConeGeometry(0.1, 0.3, 12), glow(C.yellow)), 0, 0.45, 0); candle.add(flame); r.add(candle);
  const cl = lab('LLMs live here', { h: 0.34, bg: '#fff1a0' }); S.tilt.add(cl);
  S.update = t => {
    const lift = (Math.sin(t * 1.2) * 0.5 + 0.5) * 0.18;
    parts.forEach((p, i) => { p.g.position.y = p.g.userData.y + lift * i; p.L.position.set(0, p.g.position.y, p.rad + 0.25); });
    candle.position.y = y + 0.3 + lift * 4;
    flame.scale.set(1 + Math.sin(t * 20) * 0.1, 1 + Math.sin(t * 13) * 0.18, 1);
    cl.position.set(1.15, candle.position.y + 0.4, 0);
  };
  return S;
};

/* the valley of mistakes (gradient descent) */
B.valley = () => {
  const S = stageBase({ cam: [0, 5.6, 8.8], look: [0, -0.1, 0], auto: 0.16 }), r = S.root;
  const f = (x, z) => 0.11 * (x * x + z * z) - 1.3 * Math.exp(-((x - 0.9) ** 2 + (z + 0.6) ** 2) / 0.9) - 0.7 * Math.exp(-((x + 1.3) ** 2 + (z - 1.1) ** 2) / 0.5) + 0.12 * Math.sin(1.7 * x) * Math.cos(1.3 * z);
  const N = 64, size = 5.8, g = new T.PlaneGeometry(size, size, N, N); g.rotateX(-Math.PI / 2);
  const pos = g.attributes.position, cols = [], cA = new T.Color(C.green), cB = new T.Color(C.yellow), cC = new T.Color(C.pink), tmp = new T.Color();
  let lo = 1e9, hi = -1e9;
  for (let i = 0; i < pos.count; i++) { const v = f(pos.getX(i), pos.getZ(i)); pos.setY(i, v); lo = Math.min(lo, v); hi = Math.max(hi, v); }
  for (let i = 0; i < pos.count; i++) { const k = (pos.getY(i) - lo) / (hi - lo); if (k < 0.5) tmp.copy(cA).lerp(cB, k * 2); else tmp.copy(cB).lerp(cC, (k - 0.5) * 2); cols.push(tmp.r, tmp.g, tmp.b); }
  g.setAttribute('color', new T.Float32BufferAttribute(cols, 3)); g.computeVertexNormals();
  r.add(new T.Mesh(g, new T.MeshToonMaterial({ vertexColors: true, gradientMap: gm, side: T.DoubleSide })));
  const wg = new T.PlaneGeometry(size, size, 22, 22); wg.rotateX(-Math.PI / 2); const wp = wg.attributes.position;
  for (let i = 0; i < wp.count; i++) wp.setY(i, f(wp.getX(i), wp.getZ(i)) + 0.012);
  r.add(new T.Mesh(wg, new T.MeshBasicMaterial({ color: 0x1e1b2e, wireframe: true, transparent: true, opacity: 0.2 })));
  let mx = 0, mz = 0, mv = 1e9; for (let x = -2.8; x <= 2.8; x += 0.05) for (let z = -2.8; z <= 2.8; z += 0.05) { const v = f(x, z); if (v < mv) { mv = v; mx = x; mz = z; } }
  const flag = new T.Group(); flag.add(at(cyl(0.025, 0.025, 0.9, C.dark, 0), 0, 0.45, 0), at(box(0.46, 0.28, 0.03, C.green, 0.015), 0.24, 0.76, 0)); flag.position.set(mx, mv, mz); r.add(flag);
  const L1 = lab('lowest error', { h: 0.34, bg: '#d9ffe9' }); L1.position.set(mx, mv + 1.3, mz); r.add(L1);
  const L2 = lab('high error', { h: 0.34, bg: '#ffe0ec' }); L2.position.set(-2.4, f(-2.4, -2.4) + 0.5, -2.4); r.add(L2);
  const ball = sph(0.2, C.violet, 0.035); r.add(ball);
  const TN = 160, tp = new Float32Array(TN * 3), tg = new T.BufferGeometry(); tg.setAttribute('position', new T.BufferAttribute(tp, 3));
  const trail = new T.Line(tg, new T.LineBasicMaterial({ color: C.violet })); r.add(trail);
  let bx, bz, n, rest;
  const reset = () => { const a = Math.random() * Math.PI * 2; bx = Math.cos(a) * 2.5; bz = Math.sin(a) * 2.5; n = 0; rest = 0; tg.setDrawRange(0, 0); };
  reset();
  const grad = (x, z) => { const e = 1e-3; return [(f(x + e, z) - f(x - e, z)) / (2 * e), (f(x, z + e) - f(x, z - e)) / (2 * e)]; };
  function step() {
    const [gx, gz] = grad(bx, bz);
    if (Math.hypot(gx, gz) < 0.03 || n >= TN - 1) { rest += 0.05; if (rest > 1.8) reset(); return; }
    bx = clamp(bx - 0.12 * gx, -2.85, 2.85); bz = clamp(bz - 0.12 * gz, -2.85, 2.85);
    tp[n * 3] = bx; tp[n * 3 + 1] = f(bx, bz) + 0.06; tp[n * 3 + 2] = bz; n++;
    tg.attributes.position.needsUpdate = true; tg.setDrawRange(0, n);
  }
  let acc = 0;
  S.update = (t, dt) => { acc += dt; while (acc > 0.05) { acc -= 0.05; step(); } ball.position.set(bx, f(bx, bz) + 0.2, bz); };
  return S;
};

/* neural network with forward and backward sparks */
B.network = () => {
  const S = stageBase({ cam: [0, 0.9, 9.0], look: [0, -0.2, 0], auto: 0.22 }), r = S.root;
  const shape = [[2, 2], [2, 3], [2, 3], [1, 3]], cols = [C.yellow, C.violet, C.cyan, C.pink];
  const nodes = shape.map(([a, b], li) => { const arr = []; for (let i = 0; i < a; i++) for (let j = 0; j < b; j++) { const m = sph(0.23, cols[li], 0.035); m.position.set(-3.3 + li * 2.2, (j - (b - 1) / 2) * 0.9, (i - (a - 1) / 2) * 1.0); r.add(m); arr.push(m); } return arr; });
  const lp = []; for (let l = 0; l < 3; l++) for (const a of nodes[l]) for (const b of nodes[l + 1]) lp.push(a.position.x, a.position.y, a.position.z, b.position.x, b.position.y, b.position.z);
  const lg = new T.BufferGeometry(); lg.setAttribute('position', new T.Float32BufferAttribute(lp, 3)); r.add(new T.LineSegments(lg, lineMat));
  [['inputs', -3.3], ['hidden layers', 0], ['output', 3.3]].forEach(([w, x]) => { const L = lab(w, { h: 0.34 }); L.position.set(x, -1.85, 0); r.add(L); });
  const pg = new T.SphereGeometry(0.085, 10, 8), fw = glow(0xffd447), bw = glow(C.red), pulses = [];
  const pick = l => nodes[l][Math.random() * nodes[l].length | 0];
  function spawn(l, from, back) { const nl = back ? l - 1 : l + 1, m = new T.Mesh(pg, back ? bw : fw); r.add(m); pulses.push({ m, a: from, b: pick(nl), l: nl, u: 0, back }); }
  let ft = 0, bt = 1.5;
  S.update = (t, dt) => {
    ft -= dt; if (ft < 0) { ft = 0.32; spawn(0, pick(0), false); }
    bt -= dt; if (bt < 0) { bt = 2; spawn(3, pick(3), true); }
    for (let i = pulses.length - 1; i >= 0; i--) {
      const p = pulses[i]; p.u += dt * 1.6; p.m.position.lerpVectors(p.a.position, p.b.position, Math.min(1, p.u));
      if (p.u >= 1) { p.b.userData.k = 1; r.remove(p.m); pulses.splice(i, 1); if (!p.back && p.l < 3 && Math.random() < 0.9) spawn(p.l, p.b, false); else if (p.back && p.l > 0 && Math.random() < 0.9) spawn(p.l, p.b, true); }
    }
    nodes.forEach(arr => arr.forEach(n => { const k = n.userData.k || 0; n.scale.setScalar(1 + k * 0.35); n.userData.k = Math.max(0, k - dt * 2.5); }));
  };
  return S;
};

/* matrix factory, C = A x B */
B.matrix = () => {
  const S = stageBase({ cam: [0, 1.2, 10.4], look: [-0.5, 0.35, 0], auto: 0, swing: 0.5, yaw: -0.4, pitch: 0.12 }), r = S.root;
  const g = new T.BoxGeometry(0.5, 0.5, 1), sp = 0.62, Am = [], Bm = [], Cm = [];
  const mk = (c, x, y, arr) => { const m = M(g, c, 0.03); m.position.set(x, y, 0); r.add(m); arr.push(m); };
  for (let i = 0; i < 3; i++) for (let k = 0; k < 3; k++) mk(C.pink, -2.7 + k * sp, -i * sp, Am);
  for (let k = 0; k < 3; k++) for (let j = 0; j < 3; j++) mk(C.cyan, j * sp, 2.25 - k * sp, Bm);
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) mk(C.green, j * sp, -i * sp, Cm);
  [['A: inputs', -2.08, 0.75], ['B: weights', 2.6, 1.63], ['C = A × B', 2.6, -0.62]].forEach(([w, x, y]) => { const L = lab(w, { h: 0.34 }); L.position.set(x, y, 0.2); r.add(L); });
  const setH = (m, v, s) => { const d = Math.max(0.04, v * s); m.scale.z = d; m.position.z = d / 2; };
  const ri = () => 1 + (Math.random() * 3 | 0);
  let a = [], b = [], c = [];
  function fresh() { a = Am.map(ri); b = Bm.map(ri); c = []; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { let s = 0; for (let k = 0; k < 3; k++) s += a[i * 3 + k] * b[k * 3 + j]; c.push(s); } Am.forEach((m, i) => setH(m, a[i], 0.32)); Bm.forEach((m, i) => setH(m, b[i], 0.32)); Cm.forEach(m => { setH(m, 0, 0.08); m.visible = false; }); }
  fresh();
  const sparks = Array.from({ length: 6 }, () => { const m = new T.Mesh(new T.SphereGeometry(0.09, 10, 8), glow(0xffd447)); m.visible = false; r.add(m); return m; });
  let cell = 0, u = 0, pause = 0;
  const calm = () => { Am.forEach(m => m.material = toon(C.pink)); Bm.forEach(m => m.material = toon(C.cyan)); sparks.forEach(s => s.visible = false); };
  S.update = (t, dt) => {
    if (pause > 0) { pause -= dt; if (pause <= 0) { fresh(); cell = 0; u = 0; } return; }
    u += dt; const i = cell / 3 | 0, j = cell % 3, tgt = Cm[cell];
    Am.forEach((m, n) => m.material = toon((n / 3 | 0) === i ? C.yellow : C.pink));
    Bm.forEach((m, n) => m.material = toon(n % 3 === j ? C.yellow : C.cyan));
    const p = Math.min(1, u / 0.7);
    sparks.forEach((s, n) => { const src = n < 3 ? Am[i * 3 + n] : Bm[(n - 3) * 3 + j]; s.visible = p < 1; s.position.lerpVectors(src.position, tgt.position, p); s.position.z = 0.6; });
    if (u > 0.7) { tgt.visible = true; setH(tgt, c[cell] * Math.min(1, (u - 0.7) / 0.4), 0.08); }
    if (u > 1.3) { cell++; u = 0; if (cell === 9) { cell = 0; pause = 2.4; calm(); } }
  };
  return S;
};

/* tokenizer conveyor belt */
B.tokens = () => {
  const S = stageBase({ cam: [0, 3.9, 12.4], look: [0, 0.35, 0], auto: 0, swing: 0.4 }), r = S.root;
  r.add(at(box(11.4, 0.22, 1.6, C.dark, 0.03), 0, -0.11, 0));
  const sc = document.createElement('canvas'); sc.width = 64; sc.height = 16; const sx = sc.getContext('2d'); sx.fillStyle = '#4a4563'; sx.fillRect(0, 0, 64, 16); sx.fillStyle = '#5d5878'; sx.fillRect(0, 0, 32, 16);
  const stex = new T.CanvasTexture(sc); stex.wrapS = T.RepeatWrapping; stex.repeat.set(22, 1);
  const top = new T.Mesh(new T.PlaneGeometry(11.4, 1.5), new T.MeshBasicMaterial({ map: stex })); top.rotation.x = -Math.PI / 2; top.position.y = 0.006; r.add(top);
  [-5.7, 5.7].forEach(x => { const rl = cyl(0.2, 0.2, 1.7, C.grey, 0.02); rl.rotation.x = Math.PI / 2; rl.position.set(x, -0.12, 0); r.add(rl); r.add(at(box(0.25, 1.2, 0.25, C.dark, 0.02), x * 0.85, -0.8, 0)); });
  r.add(at(box(0.26, 2.0, 0.26, C.green, 0.03), 0, 1.0, -0.95), at(box(0.26, 2.0, 0.26, C.green, 0.03), 0, 1.0, 0.95), at(box(0.4, 0.34, 2.3, C.green, 0.03), 0, 2.05, 0));
  const gl = lab('tokenizer', { h: 0.4, bg: '#d9ffe9' }); gl.position.set(0, 2.6, 0); r.add(gl);
  const l1 = lab('text in', { h: 0.34 }); l1.position.set(-4.3, 1.4, 0); r.add(l1);
  const l2 = lab('token IDs out', { h: 0.34 }); l2.position.set(4.2, 1.4, 0); r.add(l2);
  const toks = [['The', 464], [' un', 653], ['believ', 31141], ['able', 481], [' robot', 12305], [' learn', 3049], ['ed', 276], ['!', 0]];
  let off = 0; const side = toon(C.white);
  const blocks = toks.map(([txt, id], i) => {
    const shown = txt.replace(/^ /, '·'), w = 0.3 + shown.length * 0.17, geo = new T.BoxGeometry(w, 0.62, 0.9);
    const col = RAIN[i % 6], wp = Math.round(w * 170);
    const bf = new T.MeshBasicMaterial({ map: faceTex(shown, '#fbf8f0', null, wp, 105) }), af = new T.MeshBasicMaterial({ map: faceTex(shown, HEX(col), '#' + id, wp, 105) });
    const m = new T.Mesh(geo, [side, side, side, side, bf, side]); outline(m, 0.02); r.add(m);
    const o = { m, w, off, bf, af, side, cs: toon(col), done: false }; off += w; return o;
  });
  const total = off, L = total * 1.4 + 12;
  S.update = (t, dt) => {
    stex.offset.x -= dt * 0.55 * 22 / 11.4;
    const base = (t * 0.9) % L - (total + 5.8);
    blocks.forEach(b => {
      const px = base + b.off + b.w / 2, after = px > 0, x = after ? px * 1.4 : px;
      b.m.position.set(x, 0.32 + (after && px < 0.6 ? Math.sin(px / 0.6 * Math.PI) * 0.35 : 0), 0);
      b.m.visible = Math.abs(x) < 5.6;
      if (after !== b.done) { b.done = after; const s = after ? b.cs : b.side; b.m.material = [s, s, s, s, after ? b.af : b.bf, s]; b.m.children[0].visible = after; }
    });
  };
  blocks.forEach(b => b.m.children[0].visible = false);
  return S;
};

/* word galaxy (embeddings) */
B.galaxy = () => {
  const S = stageBase({ cam: [0, 0.6, 9.0], look: [0, 0.1, 0], auto: 0.16 }), r = S.root;
  seed = 11;
  const groups = [
    [C.orange, [-2.7, -0.3, 0.9], ['cat', 'dog', 'puppy', 'lion', 'horse']],
    [C.green, [2.6, 0.9, 0.3], ['pizza', 'apple', 'bread', 'mango', 'cheese']],
    [C.cyan, [1.5, -1.9, 1.3], ['car', 'bus', 'train', 'bike', 'plane']],
    [C.pink, [-1.9, -2.0, -1.0], ['happy', 'joyful', 'sad', 'angry', 'calm']]
  ];
  const dotG = new T.SphereGeometry(0.07, 10, 8), dust = [], dcol = [];
  const word = (w, c, x, y, z) => { const d = new T.Mesh(dotG, glow(c)); d.position.set(x, y, z); r.add(d); const L = lab(w, { h: 0.27, bg: pastel(c) }); L.position.set(x, y + 0.26, z); r.add(L); };
  groups.forEach(([c, [cx, cy, cz], ws]) => {
    ws.forEach((w, i) => { const a = i / ws.length * Math.PI * 2 + rnd(); word(w, c, cx + Math.cos(a) * 0.62, cy + (rnd() - 0.5) * 0.7, cz + Math.sin(a) * 0.62); });
    const col = new T.Color(c); for (let k = 0; k < 55; k++) { dust.push(cx + (rnd() - 0.5) * 2.2, cy + (rnd() - 0.5) * 1.6, cz + (rnd() - 0.5) * 2.2); dcol.push(col.r, col.g, col.b); }
  });
  const P = { man: [-1.0, 2.2, -1.3], woman: [0.2, 2.2, -1.3], king: [-1.0, 0.7, -1.3], queen: [0.2, 0.7, -1.3] };
  Object.entries(P).forEach(([w, p]) => word(w, C.violet, ...p));
  const arrow = (a, b, c) => { const A = new T.Vector3(...P[a]), Bv = new T.Vector3(...P[b]), d = Bv.clone().sub(A), len = d.length(); r.add(new T.ArrowHelper(d.normalize(), A, len - 0.1, c, 0.22, 0.13)); };
  arrow('man', 'woman', C.pink); arrow('king', 'queen', C.pink); arrow('man', 'king', 0x8a86a3);
  for (let k = 0; k < 80; k++) { dust.push((rnd() - 0.5) * 8, (rnd() - 0.5) * 5.5, (rnd() - 0.5) * 6); dcol.push(0.75, 0.72, 0.85); }
  const dg = new T.BufferGeometry(); dg.setAttribute('position', new T.Float32BufferAttribute(dust, 3)); dg.setAttribute('color', new T.Float32BufferAttribute(dcol, 3));
  r.add(new T.Points(dg, new T.PointsMaterial({ size: 0.06, vertexColors: true, transparent: true, opacity: 0.85 })));
  const ax = new T.BufferGeometry().setFromPoints([new T.Vector3(-3.6, -2.7, -2.4), new T.Vector3(-1.8, -2.7, -2.4), new T.Vector3(-3.6, -2.7, -2.4), new T.Vector3(-3.6, -0.9, -2.4), new T.Vector3(-3.6, -2.7, -2.4), new T.Vector3(-3.6, -2.7, -0.6)]);
  r.add(new T.LineSegments(ax, lineMat));
  S.update = () => { };
  return S;
};

/* transformer tower with attention arcs */
B.tower = () => {
  const S = stageBase({ cam: [0, 0.9, 9.9], look: [0, 0.25, 0], auto: 0, swing: 0.6, yaw: -0.3, pitch: 0.1 }), r = S.root;
  const words = ['The', 'cat', 'sat', 'on', 'the'], X = words.map((_, i) => (i - 2) * 1.1), NL = 5, Y = l => -1.75 + l * 0.85;
  const slabs = []; for (let l = 0; l < NL; l++) { const m = box(6.0, 0.1, 1.6, l % 2 ? C.violet : C.cyan, 0.02); m.position.y = Y(l); m.userData.c = l % 2 ? C.violet : C.cyan; r.add(m); slabs.push(m); }
  const topY = Y(NL - 1) + 0.5;
  X.forEach((x, i) => { r.add(at(cyl(0.09, 0.09, topY + 2.3, C.yellow, 0.02, 12), x, (topY - 2.3) / 2, 0)); const L = lab(words[i], { h: 0.34 }); L.position.set(x, -2.45, 0.6); r.add(L); });
  const pairs = [[[1, 0], [4, 3], [2, 1]], [[4, 1], [3, 2], [2, 0]], [[4, 2], [1, 0], [3, 1]], [[4, 1], [4, 3], [2, 1]], [[4, 1], [4, 2], [3, 0]]];
  const arcMats = pairs.map((ps, l) => {
    const mat = new T.MeshBasicMaterial({ color: C.pink, transparent: true, opacity: 0.15 });
    ps.forEach(([a, b]) => { const y = Y(l) + 0.08, p0 = new T.Vector3(X[a], y, 0.12), p2 = new T.Vector3(X[b], y, 0.12), p1 = new T.Vector3((X[a] + X[b]) / 2, y + 0.3 + 0.16 * Math.abs(a - b), 0.4); r.add(new T.Mesh(new T.TubeGeometry(new T.QuadraticBezierCurve3(p0, p1, p2), 24, 0.04, 6), mat)); });
    return mat;
  });
  const out = lab('next token: mat', { h: 0.42, bg: '#ffe0ec' }); out.position.set(X[4], topY + 0.55, 0); r.add(out);
  const l1 = lab('layer 1', { h: 0.3 }); l1.position.set(-2.75, Y(0) + 0.05, 0.95); r.add(l1);
  const l5 = lab('layer N', { h: 0.3 }); l5.position.set(-2.75, Y(NL - 1) + 0.05, 0.95); r.add(l5);
  S.update = t => {
    const ph = (t * 1.1) % (NL + 2.5), act = Math.floor(ph);
    arcMats.forEach((m, l) => m.opacity = l === act ? 1 : l < act ? 0.35 : 0.1);
    slabs.forEach((s, l) => s.material = toon(l === act ? C.yellow : s.userData.c));
    const k = clamp((ph - NL) * 3, 0, 1); out.visible = k > 0; out.scale.set(out.userData.w || (out.userData.w = out.scale.x), out.userData.h || (out.userData.h = out.scale.y), 1); out.scale.multiplyScalar(0.4 + 0.6 * k);
  };
  return S;
};

/* next-token probability wheel (driven by the story widget) */
B.wheel = st => {
  const S = stageBase({ cam: [0, 0.3, 9.4], look: [0, 0.05, 0], auto: 0, swing: 0.28 }), r = S.root;
  r.add(at(box(0.3, 2.4, 0.3, C.dark, 0.03), 0, -1.6, -0.45), at(box(2.6, 0.3, 1.3, C.dark, 0.03), 0, -2.8, -0.35));
  const wheel = new T.Group(); wheel.position.y = 0.15; r.add(wheel);
  const hub = at(cyl(0.38, 0.38, 0.5, C.white, 0.03), 0, 0, 0.12); hub.rotation.x = Math.PI / 2; wheel.add(hub);
  const rim = new T.Mesh(new T.TorusGeometry(2.22, 0.06, 8, 80), inkFront); rim.position.z = 0.22; wheel.add(rim);
  const pt = M(new T.ConeGeometry(0.24, 0.6, 3), C.red, 0.03); pt.rotation.z = Math.PI; pt.position.set(0, 2.72, 0.3); r.add(pt);
  let slices = new T.Group(), cum = [], spin = null; wheel.add(slices);
  function set(list) {
    wheel.remove(slices); slices.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material && o.material.map) { o.material.map.dispose(); o.material.dispose(); } });
    slices = new T.Group(); wheel.add(slices); cum = []; let a = 0;
    list.forEach((d, i) => {
      const th = Math.max(0.0001, d.p * Math.PI * 2), sh = new T.Shape(); sh.moveTo(0, 0); sh.absarc(0, 0, 2.2, a, a + th, false); sh.lineTo(0, 0);
      slices.add(new T.Mesh(new T.ExtrudeGeometry(sh, { depth: 0.22, bevelEnabled: false, curveSegments: Math.max(2, Math.ceil(th * 14)) }), toon(RAIN[i % 6])));
      const sep = new T.Mesh(new T.BoxGeometry(2.2, 0.045, 0.02), inkFront); sep.position.set(Math.cos(a) * 1.1, Math.sin(a) * 1.1, 0.235); sep.rotation.z = a; slices.add(sep);
      const mid = a + th / 2; cum.push(mid);
      if (d.p > 0.04) { const L = lab(d.t.trim() || '·', { h: 0.3 + Math.min(0.16, d.p * 0.4) }); L.position.set(Math.cos(mid) * 1.42, Math.sin(mid) * 1.42, 0.45); slices.add(L); }
      a += th;
    });
  }
  const toTop = (cur, mid) => { let tgt = Math.PI / 2 - mid; while (tgt < cur + Math.PI * 4) tgt += Math.PI * 2; return tgt; };
  api.wheel.set = list => set(list);
  api.wheel.spin = (idx, cb) => {
    if (cum[idx] == null) { cb && cb(); return; }
    if (!st.vis) { wheel.rotation.z = Math.PI / 2 - cum[idx]; cb && cb(); return; }
    spin = { from: wheel.rotation.z, to: toTop(wheel.rotation.z, cum[idx]), u: 0, dur: reduce ? 0.25 : 1.6, cb };
  };
  if (api.wheel.pending) set(api.wheel.pending);
  S.update = (t, dt) => {
    if (!spin) return;
    spin.u += dt / spin.dur; const e = 1 - Math.pow(1 - Math.min(1, spin.u), 3);
    wheel.rotation.z = spin.from + (spin.to - spin.from) * e;
    if (spin.u >= 1) { const cb = spin.cb; spin = null; wheel.rotation.z %= Math.PI * 2; cb && cb(); }
  };
  return S;
};

/* the training rocket */
B.rocket = () => {
  const S = stageBase({ cam: [0, 0.2, 10.4], look: [0.45, -0.05, 0], auto: 0.35 }), r = S.root;
  const rk = new T.Group(); r.add(rk);
  const defs = [[0.72, 1.3, C.orange, '1 Pre-training'], [0.62, 1.0, C.yellow, '2 Fine-tuning'], [0.52, 0.85, C.pink, '3 Feedback'], [0.44, 0.7, C.green, '4 Reasoning']];
  let y = -2.25;
  const parts = defs.map(([rad, h, c, name]) => { const m = cyl(rad * 0.92, rad, h, c, 0.03); y += h / 2; m.position.y = y; y += h / 2 + 0.05; rk.add(m); const L = lab(name, { h: 0.36 }); S.tilt.add(L); return { m, L }; });
  rk.add(at(M(new T.ConeGeometry(0.4, 0.9, 32), C.violet, 0.03), 0, y + 0.42, 0));
  const win = at(cyl(0.17, 0.17, 0.08, 0x9eeaff, 0.025), 0, parts[2].m.position.y, 0.5); win.rotation.x = Math.PI / 2; rk.add(win);
  for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2, f = box(0.55, 0.75, 0.08, C.violet, 0.02); f.position.set(Math.cos(a) * 0.85, -1.95, Math.sin(a) * 0.85); f.rotation.y = -a; rk.add(f); }
  const flame = new T.Group(); flame.position.y = -2.85; rk.add(flame);
  const f1 = new T.Mesh(new T.ConeGeometry(0.5, 1.2, 20), glow(C.orange)); f1.rotation.x = Math.PI; flame.add(f1);
  const f2 = new T.Mesh(new T.ConeGeometry(0.28, 0.8, 16), glow(0xffe066)); f2.rotation.x = Math.PI; f2.position.y = 0.12; flame.add(f2);
  const puffG = new T.SphereGeometry(0.3, 12, 10), puffs = Array.from({ length: 12 }, (_, i) => { const m = new T.Mesh(puffG, new T.MeshToonMaterial({ color: 0xf3f0ff, gradientMap: gm, transparent: true, opacity: 0.8 })); r.add(m); return { m, u: i / 12, a: Math.random() * 6.28 }; });
  const stars = []; seed = 5; for (let k = 0; k < 90; k++) { const a = rnd() * 6.28, b = rnd() * 3 - 1.5, d = 6 + rnd() * 3; stars.push(Math.cos(a) * d, b * 2.2, Math.sin(a) * d - 2); }
  const sg = new T.BufferGeometry(); sg.setAttribute('position', new T.Float32BufferAttribute(stars, 3)); S.scene.add(new T.Points(sg, new T.PointsMaterial({ color: C.yellow, size: 0.08 })));
  S.update = (t, dt) => {
    const bob = Math.sin(t * 1.3) * 0.1; rk.position.y = bob;
    const act = Math.floor(t / 1.6) % 4;
    parts.forEach((p, i) => { p.m.scale.setScalar(i === act ? 1.07 : 1); p.L.position.set(1.85, p.m.position.y + bob, 0); p.L.material.opacity = i === act ? 1 : 0.55; });
    flame.scale.set(1 + Math.sin(t * 25) * 0.08, 1 + Math.sin(t * 17) * 0.15, 1 + Math.cos(t * 21) * 0.08);
    puffs.forEach(p => { p.u += dt * 0.45; if (p.u > 1) { p.u = 0; p.a = Math.random() * 6.28; } const k = p.u; p.m.position.set(Math.cos(p.a) * k * 1.4, -3.2 - k * 0.6 + bob, Math.sin(p.a) * k * 1.4); p.m.scale.setScalar(0.5 + k * 1.3); p.m.material.opacity = 0.85 * (1 - k); });
  };
  return S;
};

/* prompt potion cauldron */
B.cauldron = () => {
  const S = stageBase({ cam: [0, 2.4, 8.8], look: [0, 0.5, 0], auto: 0.25 }), r = S.root;
  const prof = [[0.01, -1.0], [0.8, -0.95], [1.3, -0.7], [1.55, -0.3], [1.6, 0.1], [1.5, 0.5], [1.42, 0.66]].map(([x, y]) => new T.Vector2(x, y));
  r.add(M(new T.LatheGeometry(prof, 40), toon(0x4a4466, { side: T.DoubleSide }), 0.04));
  const lip = new T.Mesh(new T.TorusGeometry(1.44, 0.11, 10, 48), toon(0x5d577c)); lip.rotation.x = Math.PI / 2; lip.position.y = 0.66; r.add(lip);
  for (let k = 0; k < 3; k++) { const a = k * 2.094 + 0.5; r.add(at(cyl(0.09, 0.06, 0.7, C.dark, 0.02), Math.cos(a) * 1.0, -1.15, Math.sin(a) * 1.0)); }
  const liquid = new T.Mesh(new T.CircleGeometry(1.4, 40), glow(0x6dfcb0)); liquid.rotation.x = -Math.PI / 2; liquid.position.y = 0.5; r.add(liquid);
  const fires = [0, 1, 2, 3, 4].map(i => { const m = new T.Mesh(new T.ConeGeometry(0.22, 0.7, 10), glow(i % 2 ? C.orange : 0xffe066)); const a = i / 5 * 6.28; m.position.set(Math.cos(a) * 0.5, -1.35, Math.sin(a) * 0.5); r.add(m); return m; });
  const bubG = new T.SphereGeometry(0.09, 10, 8), bubs = Array.from({ length: 10 }, () => { const m = new T.Mesh(bubG, glow(0xb6ffd6)); r.add(m); return { m, u: Math.random(), x: (Math.random() - 0.5) * 2, z: (Math.random() - 0.5) * 2 }; });
  const names = ['Role', 'Context', 'Task', 'Examples', 'Format', 'Limits'], cubeG = new T.BoxGeometry(0.62, 0.62, 0.62);
  const items = names.map((n, i) => { const tm = new T.MeshBasicMaterial({ map: faceTex(n, pastel(RAIN[i]), null, 160, 160) }), m = new T.Mesh(cubeG, tm); outline(m, 0.025); m.visible = false; r.add(m); return { m, y: 0, v: 0, on: false }; });
  const ring = new T.Mesh(new T.TorusGeometry(0.3, 0.04, 8, 30), glow(0xffffff, { transparent: true })); ring.rotation.x = Math.PI / 2; ring.visible = false; r.add(ring);
  const star = new T.Mesh(new T.OctahedronGeometry(0.3), glow(C.yellow)); star.visible = false; r.add(star);
  const done = lab('great answer!', { h: 0.42, bg: '#fff1a0' }); done.visible = false; S.tilt.add(done);
  let clock = 0, next = 0, ringU = 1;
  S.update = (t, dt) => {
    clock += dt;
    fires.forEach((f, i) => f.scale.set(1, 0.8 + Math.abs(Math.sin(t * 9 + i)) * 0.5, 1));
    bubs.forEach(b => { b.u += dt * 0.7; if (b.u > 1) { b.u = 0; b.x = (Math.random() - 0.5) * 2; b.z = (Math.random() - 0.5) * 2; } b.m.position.set(b.x, 0.5 + b.u * 0.45, b.z); b.m.scale.setScalar(1 - b.u * 0.7); });
    if (next < items.length && clock > next * 1.0 + 0.4) { const it = items[next]; it.on = true; it.m.visible = true; it.y = 3.6; it.v = 0; it.m.position.set((Math.random() - 0.5) * 0.9, it.y, (Math.random() - 0.5) * 0.9); next++; }
    items.forEach(it => { if (!it.on) return; it.v += 6 * dt; it.y -= it.v * dt; it.m.position.y = it.y; it.m.rotation.x += dt * 2; it.m.rotation.y += dt * 1.5; if (it.y < 0.55) { it.on = false; it.m.visible = false; ring.visible = true; ringU = 0; ring.position.set(it.m.position.x, 0.52, it.m.position.z); } });
    if (ringU < 1) { ringU += dt * 2; ring.scale.setScalar(1 + ringU * 2.4); ring.material.opacity = 1 - ringU; } else ring.visible = false;
    const fin = items.length * 1.0 + 1.2;
    if (clock > fin) { const k = clock - fin; star.visible = done.visible = true; star.position.set(0, 0.9 + k * 0.8, 0); star.rotation.y = k * 4; done.position.set(0, 1.5 + k * 0.8, 0); done.material.opacity = Math.max(0, 1 - Math.max(0, k - 1.3)); if (k > 2.4) { clock = 0; next = 0; star.visible = done.visible = false; } }
  };
  return S;
};

/* RAG library */
B.library = () => {
  const S = stageBase({ cam: [0.5, 1.0, 10], look: [0.5, 0.1, 0], auto: 0, swing: 0.4, yaw: 0.15 }), r = S.root;
  const sx = -1.4, sw = 4.2;
  r.add(at(box(sw + 0.3, 3.6, 0.1, 0xe7a46b, 0.02), sx, 0.15, -0.55));
  [sx - sw / 2, sx + sw / 2].forEach(x => r.add(at(box(0.16, 3.6, 1.1, C.wood, 0.03), x, 0.15, 0)));
  const shelfY = [-1.55, -0.4, 0.75, 1.9]; shelfY.forEach(y => r.add(at(box(sw, 0.12, 1.1, C.wood, 0.03), sx, y, 0)));
  seed = 3; const books = [];
  for (let s = 0; s < 3; s++) { let x = sx - sw / 2 + 0.16; while (x < sx + sw / 2 - 0.32) { const w = 0.16 + rnd() * 0.14, h = 0.65 + rnd() * 0.35, c = RAIN[rnd() * 6 | 0]; const m = box(w, h, 0.75, c, 0.015); m.position.set(x + w / 2, shelfY[s] + 0.06 + h / 2, 0.05); r.add(m); books.push({ m, c }); x += w + 0.015; } }
  const llm = new T.Group(); llm.position.set(2.5, 0.0, 0.7); r.add(llm);
  llm.add(sph(0.78, C.pink, 0.04)); [-0.26, 0.26].forEach(x => llm.add(at(new T.Mesh(new T.SphereGeometry(0.11, 12, 10), glow(0xffffff)), x, 0.12, 0.7)));
  const L1 = lab('LLM', { h: 0.38 }); L1.position.set(2.5, -1.15, 0.7); r.add(L1);
  const L2 = lab('"When is sports day?"', { h: 0.34, bg: '#fff1a0' }); L2.position.set(2.4, 1.35, 0.7); r.add(L2);
  const L3 = lab('your documents', { h: 0.34 }); L3.position.set(sx, 2.35, 0); r.add(L3);
  const target = new T.Vector3(2.5, 0.0, 0.7);
  let fly = [], clock = 2.5;
  S.update = (t, dt) => {
    clock += dt;
    if (clock > 3.4) { clock = 0; fly.forEach(f => { r.remove(f.c); f.b.m.visible = true; }); fly = []; const used = new Set(); while (fly.length < 3) { const i = rnd() * books.length | 0; if (used.has(i)) continue; used.add(i); const b = books[i], c = b.m.clone(); c.material = toon(C.yellow); r.add(c); fly.push({ b, c, p0: b.m.position.clone() }); } }
    fly.forEach((f, i) => {
      const k = clamp((clock - 0.6 - i * 0.15) / 1.2, 0, 1);
      if (clock < 0.6) { f.c.position.copy(f.p0); f.c.position.z = f.p0.z + clock * 0.9; f.b.m.visible = false; return; }
      const p0 = f.p0.clone().setZ(f.p0.z + 0.54), mid = p0.clone().lerp(target, 0.5).add(new T.Vector3(0, 1.4, 1.2)), e = k * k * (3 - 2 * k);
      f.c.position.set((1 - e) ** 2 * p0.x + 2 * (1 - e) * e * mid.x + e * e * target.x, (1 - e) ** 2 * p0.y + 2 * (1 - e) * e * mid.y + e * e * target.y, (1 - e) ** 2 * p0.z + 2 * (1 - e) * e * mid.z + e * e * target.z);
      f.c.scale.setScalar(1 - e * 0.85); f.c.rotation.z = e * 3; f.c.visible = k < 1;
    });
    llm.scale.setScalar(1 + (clock > 1.8 && clock < 2.4 ? Math.sin((clock - 1.8) / 0.6 * Math.PI) * 0.12 : 0));
  };
  return S;
};

/* agent loop with orbiting tools */
B.agent = () => {
  const S = stageBase({ cam: [0, 3.4, 8.6], look: [0, -0.1, 0], auto: 0.2 }), r = S.root;
  const brain = sph(0.85, C.violet, 0.04); r.add(brain);
  [-0.28, 0.28].forEach(x => brain.add(at(new T.Mesh(new T.SphereGeometry(0.12, 12, 10), glow(0xffffff)), x, 0.15, 0.78)));
  const bl = lab('LLM brain', { h: 0.34 }); bl.position.set(0, 1.25, 0); r.add(bl);
  const ring = new T.Mesh(new T.TorusGeometry(2.0, 0.04, 8, 90), inkFront); ring.rotation.x = Math.PI / 2; r.add(ring);
  const marks = [['think', C.violet], ['act', C.orange], ['observe', C.cyan]].map(([n, c], i) => { const a = i / 3 * Math.PI * 2 - Math.PI / 2, m = sph(0.27, c, 0.03); m.position.set(Math.cos(a) * 2, 0, Math.sin(a) * 2); r.add(m); const L = lab(n, { h: 0.32, bg: pastel(c) }); L.position.set(m.position.x, 0.55, m.position.z); r.add(L); return { m, a }; });
  const pulse = new T.Mesh(new T.SphereGeometry(0.14, 12, 10), glow(0xffd447)); r.add(pulse);
  const orbit = new T.Group(); orbit.rotation.x = 0.32; r.add(orbit);
  const tool = (n, build) => { const g = new T.Group(); build(g); const L = lab(n, { h: 0.28 }); L.position.y = -0.55; g.add(L); orbit.add(g); return g; };
  const tools = [
    tool('search', g => { const t = new T.Mesh(new T.TorusGeometry(0.22, 0.06, 10, 24), toon(C.cyan)); outline(t, 0.02); g.add(t); const h = cyl(0.05, 0.05, 0.4, C.dark, 0.015); h.position.set(0.25, -0.25, 0); h.rotation.z = Math.PI / 4; g.add(h); }),
    tool('run code', g => { g.add(at(box(0.6, 0.42, 0.06, C.dark, 0.02), 0, 0, 0)); g.add(at(box(0.48, 0.3, 0.02, C.green, 0), 0, 0.01, 0.04)); }),
    tool('calculator', g => { g.add(box(0.42, 0.58, 0.12, C.green, 0.02)); g.add(at(box(0.32, 0.12, 0.02, 0x23263a, 0), 0, 0.17, 0.07)); for (let k = 0; k < 6; k++) g.add(at(box(0.08, 0.07, 0.03, C.white, 0), -0.1 + (k % 3) * 0.1, 0.0 - (k / 3 | 0) * 0.12, 0.07)); }),
    tool('web', g => { g.add(sph(0.28, C.cyan, 0.02)); g.add(new T.Mesh(new T.SphereGeometry(0.29, 10, 8), new T.MeshBasicMaterial({ color: 0x1e1b2e, wireframe: true, transparent: true, opacity: 0.4 }))); }),
    tool('memory', g => { g.add(box(0.42, 0.55, 0.1, C.orange, 0.02)); for (let k = 0; k < 4; k++) { const s = new T.Mesh(new T.TorusGeometry(0.05, 0.015, 6, 12), toon(C.grey)); s.position.set(-0.21, 0.18 - k * 0.12, 0); s.rotation.y = Math.PI / 2; g.add(s); } })
  ];
  S.update = t => {
    const a = (t * 1.1) % (Math.PI * 2) - Math.PI / 2; pulse.position.set(Math.cos(a) * 2, 0, Math.sin(a) * 2);
    marks.forEach(m => { const d = Math.abs(Math.atan2(Math.sin(a - m.a), Math.cos(a - m.a))); m.m.scale.setScalar(1 + Math.max(0, 0.45 - d) * 1.2); });
    tools.forEach((g, i) => { const b = i / tools.length * Math.PI * 2 + t * 0.22; g.position.set(Math.cos(b) * 3.35, Math.sin(t + i) * 0.15, Math.sin(b) * 3.35); g.rotation.y = -b + Math.PI / 2; });
    brain.scale.setScalar(1 + Math.sin(t * 2) * 0.03);
  };
  return S;
};

/* MCP hub */
B.hub = () => {
  const S = stageBase({ cam: [0, 3.6, 9], look: [0, -0.3, 0], auto: 0.18 }), r = S.root;
  const host = box(1.5, 1.0, 1.0, C.pink, 0.04); host.position.y = 0.2; r.add(host);
  host.add(at(box(1.2, 0.65, 0.04, 0x23263a, 0), 0, 0.03, 0.51));
  [-0.25, 0.25].forEach(x => host.add(at(new T.Mesh(new T.SphereGeometry(0.08, 10, 8), glow(0x8ff7ff)), x, 0.08, 0.54)));
  const port = new T.Mesh(new T.TorusGeometry(1.15, 0.09, 8, 40), toon(C.yellow)); outline(port, 0.02); port.rotation.x = Math.PI / 2; port.position.y = -0.4; r.add(port);
  const hl = lab('AI app (host)', { h: 0.36 }); hl.position.set(0, 1.15, 0); r.add(hl);
  const ml = lab('MCP', { h: 0.34, bg: '#fff1a0' }); ml.position.set(1.25, -0.4, 0.6); r.add(ml);
  const defs = [['Files', C.orange, 'box'], ['Calendar', C.white, 'cal'], ['Database', C.cyan, 'db'], ['Web search', C.green, 'web'], ['Code runner', C.violet, 'box']];
  const links = defs.map(([n, c, kind], i) => {
    const a = i / defs.length * Math.PI * 2 + 0.3, x = Math.cos(a) * 3.3, z = Math.sin(a) * 3.3, g = new T.Group(); g.position.set(x, -0.6, z); r.add(g);
    if (kind === 'db') { for (let k = 0; k < 3; k++) g.add(at(cyl(0.38, 0.38, 0.22, c, 0.02), 0, k * 0.26 - 0.2, 0)); }
    else if (kind === 'web') { g.add(sph(0.42, c, 0.03)); g.add(new T.Mesh(new T.SphereGeometry(0.43, 10, 8), new T.MeshBasicMaterial({ color: 0x1e1b2e, wireframe: true, transparent: true, opacity: 0.35 }))); }
    else if (kind === 'cal') { g.add(box(0.8, 0.7, 0.2, c, 0.03)); g.add(at(box(0.8, 0.2, 0.22, C.red, 0.02), 0, 0.3, 0)); }
    else g.add(box(0.85, 0.65, 0.6, c, 0.03));
    const L = lab(n, { h: 0.32 }); L.position.y = 0.75; g.add(L);
    const p0 = new T.Vector3(0, -0.4, 0).add(new T.Vector3(x, 0, z).normalize().multiplyScalar(1.15)), p2 = new T.Vector3(x, -0.6, z).sub(new T.Vector3(x, 0, z).normalize().multiplyScalar(0.45));
    const curve = new T.CatmullRomCurve3([p0, p0.clone().lerp(p2, 0.5).add(new T.Vector3(0, -0.6, 0)), p2]);
    r.add(new T.Mesh(new T.TubeGeometry(curve, 32, 0.035, 6), inkFront));
    const req = new T.Mesh(new T.SphereGeometry(0.1, 10, 8), glow(0xffd447)), res = new T.Mesh(new T.SphereGeometry(0.1, 10, 8), glow(0x6de0ff)); r.add(req, res);
    return { curve, req, res, o: i * 0.37 };
  });
  S.update = t => { links.forEach(l => { const u = (t * 0.45 + l.o) % 1; l.req.position.copy(l.curve.getPointAt(u)); l.res.position.copy(l.curve.getPointAt(1 - ((u + 0.5) % 1))); }); host.rotation.y = Math.sin(t) * 0.1; };
  return S;
};

/* the complexity staircase */
B.stairs = () => {
  const S = stageBase({ cam: [0, 2.1, 10], look: [0, 0.4, 0], auto: 0, swing: 0.5, yaw: -0.35, pitch: 0.04 }), r = S.root;
  const names = ['Prompt', 'Chain', 'RAG', 'Tools', 'Agent', 'Multi-agent'], tops = [];
  names.forEach((n, i) => { const h = 0.45 * (i + 1), x = -2.9 + i * 1.16, m = box(1.08, h, 1.6, RAIN[i], 0.03); m.position.set(x, -1.7 + h / 2, 0); r.add(m); tops.push(new T.Vector3(x, -1.7 + h, 0)); const L = lab(`${i + 1} ${n}`, { h: 0.28 }); L.position.set(x, -1.7 + h - 0.22, 0.95); r.add(L); });
  const flag = new T.Group(); flag.add(at(cyl(0.03, 0.03, 0.9, C.dark, 0), 0, 0.45, 0), at(box(0.5, 0.3, 0.03, C.pink, 0.015), 0.26, 0.74, 0)); flag.position.copy(tops[5]).add(new T.Vector3(0.3, 0, -0.4)); r.add(flag);
  const st = lab('start here', { h: 0.32, bg: '#fff1a0' }); st.position.set(-4.0, -0.7, 0.3); r.add(st);
  const ball = sph(0.22, C.white, 0.035); r.add(ball);
  const start = new T.Vector3(-4.1, -1.48, 0.2), path = [start, ...tops.map(p => p.clone().add(new T.Vector3(0, 0.22, 0.2)))];
  S.update = t => {
    const cyc = t % 6.6;
    if (cyc < 4.2) { const s = cyc / 0.7, k = Math.min(5, Math.floor(s)), u = s - k, a = path[k], b = path[k + 1]; ball.position.lerpVectors(a, b, u); ball.position.y += Math.sin(u * Math.PI) * 0.55; }
    else if (cyc < 5.4) ball.position.copy(path[6]).add(new T.Vector3(0, Math.abs(Math.sin((cyc - 4.2) * 8)) * 0.12, 0));
    else { const u = (cyc - 5.4) / 1.2; ball.position.lerpVectors(path[6], path[0], u); ball.position.y += Math.sin(u * Math.PI) * 1.4; }
  };
  return S;
};

/* balance scale */
B.scale = () => {
  const S = stageBase({ cam: [0, 0.6, 9.6], look: [0, 0.1, 0], auto: 0, swing: 0.5 }), r = S.root;
  r.add(at(cyl(1.0, 1.2, 0.3, C.dark, 0.03), 0, -2.3, 0), at(cyl(0.12, 0.12, 3.6, C.grey, 0.03), 0, -0.55, 0), at(sph(0.22, C.gold, 0.03), 0, 1.4, 0));
  const beam = new T.Group(); beam.position.y = 1.25; r.add(beam); beam.add(box(4.6, 0.14, 0.2, C.gold, 0.03));
  const strG = new T.BufferGeometry().setFromPoints([[0.85, 0], [-0.85, 0], [0, 0.85]].flatMap(([x, z]) => [new T.Vector3(x, 0.1, z), new T.Vector3(0, 1.6, 0)]));
  const pan = (items, name, bg) => { const g = new T.Group(); g.add(cyl(0.95, 0.7, 0.18, C.gold, 0.03)); g.add(new T.LineSegments(strG, lineMat)); items(g); const L = lab(name, { h: 0.4, bg }); L.position.set(0, 2.1, 0); g.add(L); r.add(g); return g; };
  const good = pan(g => { g.add(at(box(0.45, 0.45, 0.45, C.green, 0.025), -0.3, 0.32, 0.1)); g.add(at(M(new T.OctahedronGeometry(0.3), C.cyan, 0.025), 0.32, 0.38, -0.1)); g.add(at(sph(0.22, C.yellow, 0.025), 0, 0.78, 0)); }, 'benefits', '#d9ffe9');
  const bad = pan(g => { g.add(at(sph(0.3, C.red, 0.025), -0.3, 0.38, 0)); g.add(at(sph(0.26, 0x4a4466, 0.025), 0.32, 0.34, 0.1)); g.add(at(M(new T.TetrahedronGeometry(0.3), C.orange, 0.025), 0, 0.82, 0)); }, 'risks', '#ffe0ec');
  S.update = t => {
    const a = Math.sin(t * 0.7) * 0.12; beam.rotation.z = a;
    good.position.set(-2.2 * Math.cos(a), 1.25 - 2.2 * Math.sin(a) - 1.65, 0);
    bad.position.set(2.2 * Math.cos(a), 1.25 + 2.2 * Math.sin(a) - 1.65, 0);
  };
  return S;
};

/* graduation trophy (glows with the quiz score) */
B.trophy = () => {
  const S = stageBase({ cam: [0, 1.0, 7.6], look: [0, 0.35, 0], auto: 0.45 }), r = S.root;
  const prof = [[0.0, 0.0], [0.25, 0.02], [0.32, 0.15], [0.55, 0.45], [0.85, 0.95], [1.0, 1.6], [1.06, 1.78]].map(([x, y]) => new T.Vector2(x, y));
  const cup = M(new T.LatheGeometry(prof, 40), toon(C.gold, { side: T.DoubleSide }), 0.04); r.add(cup);
  [-1, 1].forEach(s => { const h = new T.Mesh(new T.TorusGeometry(0.4, 0.08, 10, 24, Math.PI), toon(C.gold)); outline(h, 0.02); h.position.set(s * 0.95, 1.15, 0); h.rotation.z = s * -Math.PI / 2; r.add(h); });
  r.add(at(cyl(0.14, 0.22, 0.6, C.gold, 0.03), 0, -0.28, 0), at(box(1.3, 0.3, 1.3, C.dark, 0.03), 0, -0.72, 0), at(box(1.6, 0.25, 1.6, C.wood, 0.03), 0, -1.0, 0));
  const star = new T.Mesh(new T.OctahedronGeometry(0.3), glow(C.yellow)); star.position.y = 2.35; r.add(star);
  const gems = RAIN.concat(RAIN, RAIN).slice(0, 17).map((c, i) => { const m = M(new T.OctahedronGeometry(0.14), c, 0.02); r.add(m); return m; });
  let score = 0, total = 17;
  api.trophy.setScore = (n, tot) => { score = n; if (tot) total = tot; };
  if (api.trophy.pending != null) score = api.trophy.pending;
  S.update = t => {
    gems.forEach((g, i) => { g.visible = i < score; const a = i / gems.length * Math.PI * 2 + t * 0.8; g.position.set(Math.cos(a) * 1.75, 0.6 + Math.sin(t * 2 + i) * 0.25, Math.sin(a) * 1.75); g.rotation.y = t * 2; });
    star.visible = score >= total; star.rotation.y = t * 3; star.scale.setScalar(1 + Math.sin(t * 5) * 0.15);
    cup.scale.setScalar(score >= total ? 1 + Math.sin(t * 4) * 0.03 : 1);
  };
  return S;
};

/* Three ways machines learn: answer cards, self-sorting groups, a robot earning a treat */
function cardTex(kind, bg) {
  const c = document.createElement('canvas'); c.width = 160; c.height = 200; const x = c.getContext('2d');
  x.fillStyle = bg; x.fillRect(0, 0, 160, 200); x.lineWidth = 5; x.strokeStyle = '#1e1b2e'; x.lineJoin = 'round';
  const fs = (f, s) => { x.fillStyle = f; x.fill(); if (s !== false) x.stroke(); };
  x.save(); x.translate(80, 80);
  if (kind === 'cat') {
    [-1, 1].forEach(s => { x.beginPath(); x.moveTo(s * 40, -16); x.lineTo(s * 34, -60); x.lineTo(s * 8, -40); x.closePath(); fs('#ffb066'); });
    x.beginPath(); x.arc(0, 0, 44, 0, Math.PI * 2); fs('#ffb066');
    x.beginPath(); x.moveTo(-6, 8); x.lineTo(6, 8); x.lineTo(0, 15); x.closePath(); fs('#ff3d8b');
    x.beginPath(); [[-1, 0], [1, 0]].forEach(([s]) => { x.moveTo(s * 12, 14); x.lineTo(s * 46, 8); x.moveTo(s * 12, 19); x.lineTo(s * 46, 22); }); x.stroke();
  } else if (kind === 'dog') {
    x.beginPath(); x.arc(0, 0, 42, 0, Math.PI * 2); fs('#f3d2a2');
    [-1, 1].forEach(s => { x.beginPath(); x.ellipse(s * 40, 2, 13, 30, s * 0.25, 0, Math.PI * 2); fs('#8a5a2b'); });
    x.beginPath(); x.ellipse(0, 14, 10, 7, 0, 0, Math.PI * 2); fs('#1e1b2e');
  } else {
    x.beginPath(); x.moveTo(0, -34); x.quadraticCurveTo(4, -50, 10, -58); x.stroke();
    x.beginPath(); x.ellipse(18, -46, 14, 7, -0.5, 0, Math.PI * 2); fs('#22c97a');
    x.beginPath(); x.arc(0, 6, 42, 0, Math.PI * 2); fs('#ef4b4e');
  }
  if (kind !== 'apple') { x.fillStyle = '#1e1b2e'; [-16, 16].forEach(ex => { x.beginPath(); x.arc(ex, -8, 5, 0, Math.PI * 2); x.fill(); }); }
  x.restore();
  x.fillStyle = '#1e1b2e'; x.font = '700 40px Caveat, cursive'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('"' + kind + '"', 80, 172);
  x.lineWidth = 8; x.strokeRect(4, 4, 152, 192);
  const t = new T.CanvasTexture(c); t.minFilter = T.LinearFilter; t.generateMipmaps = false; return t;
}
B.kinds = () => {
  const S = stageBase({ cam: [0, 4.0, 8.2], look: [0, -0.6, 0], auto: 0.2 }), r = S.root;
  r.add(at(cyl(3.6, 3.6, 0.22, C.white, 0.04, 60), 0, -1.25, 0));
  [Math.PI / 3, Math.PI, Math.PI * 5 / 3].forEach(a => { const w = box(0.07, 0.3, 3.5, C.dark, 0.015); w.position.set(Math.sin(a) * 1.8, -1.0, Math.cos(a) * 1.8); w.rotation.y = a; r.add(w); });
  const slice = (a, name, bg) => { const g = new T.Group(); g.rotation.y = a; r.add(g); const L = lab(name, { h: 0.34, bg }); L.position.set(0, 1.05, 2.1); g.add(L); return g; };
  /* learning from answers */
  const g1 = slice(0, 'learn from answers', '#ffe0ec');
  const cards = [['cat', '#fff1a0'], ['dog', '#d7f5ff'], ['apple', '#d9ffe9']].map(([k, bg], i) => {
    const side = toon(C.white), m = M(new T.BoxGeometry(0.8, 1.0, 0.06), [side, side, side, side, new T.MeshBasicMaterial({ map: cardTex(k, bg) }), side], 0.02);
    m.position.set((i - 1) * 0.95, -0.45, 2.3); g1.add(m); return m;
  });
  /* finding groups */
  const g2 = slice(Math.PI * 2 / 3, 'find groups', '#d7f5ff');
  const cc = [[-0.8, 1.9, C.pink], [0.8, 1.9, C.cyan], [0, 3.0, C.yellow]], grey = new T.Color(C.grey);
  seed = 11; const dots = [];
  cc.forEach(([cx, cz, c]) => { for (let k = 0; k < 5; k++) { const mat = new T.MeshToonMaterial({ color: C.grey, gradientMap: gm }), m = M(new T.SphereGeometry(0.13, 14, 10), mat, 0.02); g2.add(m); dots.push({ m, mat, c: new T.Color(c), a: new T.Vector3((rnd() - 0.5) * 2.4, -1.0, 1.3 + rnd() * 1.8), b: new T.Vector3(cx + (rnd() - 0.5) * 0.44, -1.0, cz + (rnd() - 0.5) * 0.44) }); } });
  const rings = cc.map(([cx, cz, c]) => { const m = new T.Mesh(new T.TorusGeometry(0.5, 0.035, 8, 40), toon(c)); m.rotation.x = Math.PI / 2; m.position.set(cx, -1.1, cz); g2.add(m); return m; });
  /* trial and reward */
  const g3 = slice(Math.PI * 4 / 3, 'trial & reward', '#d9ffe9');
  const TS = 0.62, tile = (i, j) => new T.Vector3((i - 1) * TS, -1.1, 2.15 + (j - 1) * TS);
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { const wet = i === 0 && j === 0, m = box(0.56, 0.08, 0.56, wet ? C.cyan : (i + j) % 2 ? C.green : 0x8fe3b0, 0.015); m.position.copy(tile(i, j)); g3.add(m); }
  const star = M(new T.OctahedronGeometry(0.2), C.yellow, 0.02); star.position.copy(tile(2, 0)).add(new T.Vector3(0, 0.75, 0)); g3.add(star);
  const bot = new T.Group(); bot.add(sph(0.2, C.orange, 0.025)); [-0.08, 0.08].forEach(x => bot.add(at(new T.Mesh(new T.SphereGeometry(0.045, 8, 6), glow(0xffffff)), x, 0.05, 0.18))); g3.add(bot);
  const oops = lab('splash! -1', { h: 0.26, bg: '#ffe0ec' }); oops.position.copy(tile(0, 0)).add(new T.Vector3(0, 0.75, 0)); g3.add(oops);
  const yay = lab('+10 treat!', { h: 0.26, bg: '#fff1a0' }); yay.position.copy(tile(2, 0)).add(new T.Vector3(0, 1.25, 0)); g3.add(yay);
  const P1 = [[0, 2], [0, 1], [0, 0]], P2 = [[0, 2], [1, 2], [2, 2], [2, 1], [2, 0]];
  const hop = (P, u) => { const k = Math.min(P.length - 2, Math.floor(u)), f = u - k, p = tile(...P[k]).lerp(tile(...P[k + 1]), f); p.y += 0.25 + Math.sin(f * Math.PI) * 0.3; return p; };
  const sm = v => v * v * (3 - 2 * v);
  S.update = t => {
    const ph = t % 3.6, ck = Math.floor(ph / 1.2), cu = clamp((ph - ck * 1.2) / 0.8, 0, 1);
    cards.forEach((m, i) => { m.position.y = -0.45 + Math.sin(t * 2 + i) * 0.05; m.rotation.y = i === ck ? sm(cu) * Math.PI * 2 : 0; });
    const c2 = t % 7, k = c2 < 1.2 ? 0 : c2 < 3.2 ? sm((c2 - 1.2) / 2) : c2 < 5.8 ? 1 : 1 - sm(Math.min(1, (c2 - 5.8) / 1.2));
    dots.forEach(d => { d.m.position.lerpVectors(d.a, d.b, k); d.mat.color.copy(grey).lerp(d.c, k); });
    rings.forEach(m => m.scale.setScalar(Math.max(0.001, clamp((k - 0.7) / 0.3, 0, 1))));
    const c3 = t % 9; bot.visible = true; bot.rotation.z = 0; oops.visible = false; yay.visible = false;
    if (c3 < 1.6) bot.position.copy(hop(P1, c3 / 0.8));
    else if (c3 < 2.6) { bot.position.copy(tile(0, 0)); bot.position.y += 0.25 - (c3 - 1.6) * 0.25; bot.rotation.z = Math.sin(c3 * 30) * 0.3; oops.visible = true; }
    else if (c3 < 3.0) bot.visible = false;
    else if (c3 < 6.2) bot.position.copy(hop(P2, (c3 - 3) / 0.8));
    else { bot.position.copy(tile(2, 0)); bot.position.y += 0.25 + Math.abs(Math.sin((c3 - 6.2) * 6)) * 0.2; yay.visible = true; }
    star.rotation.y = t * (c3 > 6.2 ? 6 : 1.5); star.scale.setScalar(c3 > 6.2 ? 1.35 : 1);
  };
  return S;
};

/* Thinking models: a ball explores a maze, hits a dead end, backs up, finds the answer */
B.maze = () => {
  const S = stageBase({ cam: [0, 7.4, 6.4], look: [0, -0.6, 0.2], auto: 0, swing: 0.35 }), r = S.root;
  const MAP = ['#######', '#S....#', '###.#.#', '#...#.#', '#.###.#', '#...#G#', '#######'], s = 0.74;
  const pos = (c, w, y = 0) => new T.Vector3((c - 3) * s, y, (w - 3) * s);
  r.add(at(box(7 * s + 0.2, 0.14, 7 * s + 0.2, C.white, 0.04), 0, -0.47, 0));
  MAP.forEach((row, w) => [...row].forEach((ch, c) => { if (ch !== '#') return; const m = box(s, 0.5, s, (c + w) % 2 ? C.cyan : C.violet, 0.02); m.position.copy(pos(c, w, -0.15)); r.add(m); }));
  const goal = M(new T.OctahedronGeometry(0.26), C.yellow, 0.025); goal.position.copy(pos(5, 5, 0.1)); r.add(goal);
  const wrong = [[3, 2], [3, 3], [2, 3], [1, 3], [1, 4], [1, 5], [2, 5], [3, 5]], right = [[1, 1], [2, 1], [3, 1], [4, 1], [5, 1], [5, 2], [5, 3], [5, 4], [5, 5]];
  const seq = [[1, 1], [2, 1], [3, 1], ...wrong, [3, 5], ...wrong.slice().reverse(), [3, 1], [4, 1], [5, 1], [5, 2], [5, 3], [5, 4], [5, 5]];
  const deadAt = 3 + wrong.length;
  const mY = new T.MeshToonMaterial({ color: C.yellow, gradientMap: gm }), mR = new T.MeshToonMaterial({ color: C.red, gradientMap: gm }), mG = new T.MeshToonMaterial({ color: C.green, gradientMap: gm });
  const cg = new T.SphereGeometry(0.1, 10, 8);
  const crumbs = wrong.map(([c, w]) => ({ m: at(new T.Mesh(cg, mY), ...pos(c, w, -0.28).toArray()), first: seq.findIndex(p => p[0] === c && p[1] === w), bad: true }))
    .concat(right.map(([c, w]) => ({ m: at(new T.Mesh(cg, mG), ...pos(c, w, -0.28).toArray()), first: seq.findIndex(p => p[0] === c && p[1] === w), bad: false })));
  crumbs.forEach(k => r.add(k.m));
  const ball = sph(0.22, C.pink, 0.03); r.add(ball);
  const L0 = lab('start', { h: 0.3 }); L0.position.copy(pos(1, 1, 0.75)); r.add(L0);
  const L1 = lab('dead end: back up!', { h: 0.3, bg: '#ffe0ec' }); L1.position.copy(pos(2.3, 5, 0.75)); r.add(L1);
  const L2 = lab('answer!', { h: 0.34, bg: '#fff1a0' }); L2.position.copy(pos(5, 5, 1.2)); r.add(L2);
  const STEP = 0.36, HOLD = 2.4, total = (seq.length - 1) * STEP + HOLD;
  S.update = t => {
    const c = t % total, u = Math.min(seq.length - 1, c / STEP), k = Math.min(seq.length - 2, Math.floor(u)), f = u - k;
    ball.position.copy(pos(...seq[k], -0.18)).lerp(pos(...seq[k + 1], -0.18), f); ball.position.y += Math.sin(f * Math.PI) * 0.12;
    crumbs.forEach(cb => { cb.m.visible = cb.first <= u; if (cb.bad) cb.m.material = u >= deadAt ? mR : mY; });
    L1.visible = u >= deadAt; L2.visible = u >= seq.length - 1.01;
    goal.rotation.y = t * (L2.visible ? 5 : 1.2); goal.scale.setScalar(L2.visible ? 1.3 + Math.sin(t * 8) * 0.1 : 1);
  };
  return S;
};

/* Pictures: a pixel picture appears out of noise (diffusion) */
B.paint = () => {
  const S = stageBase({ cam: [0, 0.4, 10.4], look: [0, 0, 0], auto: 0, swing: 0.45 }), r = S.root;
  const ART = ['sssssssssYYs', 'ssssssssYYYY', 'sssssRssYYYY', 'ssssRRRssYYs', 'sssRRRRRssss', 'ssRRRRRRRsss', 'sssOOOOOssss', 'sssOWOOOssss', 'sssOOODOssss', 'sssOOODOssss', 'GGGGGGGGGGGG', 'GGGGGGGGGGGG'];
  const PAL = { s: 0x9fdcff, Y: C.yellow, R: C.red, O: C.orange, W: 0xfbf8f0, D: C.violet, G: C.green };
  const P = 0.36, geo = new T.BoxGeometry(0.33, 0.33, 0.33); seed = 5; const px = [];
  ART.forEach((row, y) => [...row].forEach((ch, x) => {
    const mat = new T.MeshToonMaterial({ color: 0xffffff, gradientMap: gm }), m = new T.Mesh(geo, mat), base = new T.Vector3((x - 5.5) * P, (5.5 - y) * P, 0);
    m.position.copy(base); r.add(m); px.push({ m, mat, base, tc: new T.Color(PAL[ch]), nc: new T.Color(rnd(), rnd(), rnd()), nz: (rnd() - 0.5) * 1.1 });
  }));
  const fr = 12 * P / 2 + 0.16; [[0, fr, 12 * P + 0.5, 0.16], [0, -fr, 12 * P + 0.5, 0.16], [fr, 0, 0.16, 12 * P + 0.5], [-fr, 0, 0.16, 12 * P + 0.5]].forEach(([x, y, w, h]) => r.add(at(box(w, h, 0.4, C.wood, 0.03), x, y, 0)));
  const Lp = lab('"a little house on a sunny day"', { h: 0.34, bg: '#fff1a0' }); Lp.position.set(0, 2.85, 0.3); r.add(Lp);
  const La = lab('removing noise, step by step...', { h: 0.3 }), Lb = lab('done: a brand-new picture!', { h: 0.3, bg: '#d9ffe9' }), Lc = lab('training: add noise, learn to undo it', { h: 0.3, bg: '#ffe0ec' });
  [La, Lb, Lc].forEach(L => { L.position.set(0, -2.85, 0.3); r.add(L); });
  const tmp = new T.Color();
  S.update = t => {
    const c = t % 11; let k;
    if (c < 1) k = 0; else if (c < 6.5) k = Math.round((c - 1) / 5.5 * 25) / 25; else if (c < 9.2) k = 1; else k = 1 - (c - 9.2) / 1.8;
    La.visible = c < 6.5; Lb.visible = c >= 6.5 && c < 9.2; Lc.visible = c >= 9.2;
    px.forEach(p => { tmp.copy(p.nc).lerp(p.tc, k); p.mat.color.copy(tmp); p.m.position.set(p.base.x, p.base.y, p.nz * (1 - k) + (k === 1 ? Math.sin(t * 2 + p.base.x) * 0.03 : 0)); });
  };
  return S;
};

/* Choosing models: robots from tiny to giant, each with its cost stack */
B.garage = () => {
  const S = stageBase({ cam: [0, 1.5, 10.2], look: [0, -0.15, 0], auto: 0, swing: 0.35, yaw: 0 }), r = S.root;
  r.add(at(box(6.9, 0.2, 2.6, C.white, 0.04), 0, -1.7, 0));
  const defs = [[0.45, C.green, '1B · phone', 1], [0.7, C.cyan, '8B · laptop', 2], [1.0, C.violet, '70B · server', 4], [1.45, C.pink, '400B+ · data centre', 8]];
  let x = -2.625; const bots = defs.map(([s, c, name, coins]) => {
    const w = 1.0 * s; x += w / 2; const g = new T.Group(); g.position.set(x, -1.6, -0.2); r.add(g); const cx = x; x += w / 2 + 0.55;
    const body = box(0.95 * s, 0.85 * s, 0.7 * s, c, 0.03); body.position.y = 0.425 * s; g.add(body);
    const head = new T.Group(); head.position.y = 0.85 * s + 0.32 * s; g.add(head);
    head.add(box(0.8 * s, 0.6 * s, 0.6 * s, C.white, 0.03)); head.add(at(box(0.62 * s, 0.36 * s, 0.03, 0x23263a, 0), 0, 0, 0.3 * s));
    [-0.15, 0.15].forEach(ex => head.add(at(new T.Mesh(new T.SphereGeometry(0.06 * s, 10, 8), glow(0x8ff7ff)), ex * s, 0.02 * s, 0.32 * s)));
    head.add(at(cyl(0.025 * s, 0.025 * s, 0.3 * s, C.dark, 0), 0, 0.45 * s, 0), at(sph(0.07 * s + 0.02, C.yellow, 0.015), 0, 0.62 * s, 0));
    const L = lab(name, { h: 0.27 }); L.position.set(cx, -1.6 + 1.85 * s + 0.3, -0.2); r.add(L);
    for (let k = 0; k < coins; k++) r.add(at(cyl(0.17, 0.17, 0.07, C.gold, 0.012, 20), cx, -1.565 + k * 0.08, 0.85));
    return { g, s };
  });
  const cl = lab('coins = cost per answer', { h: 0.27, bg: '#fff1a0' }); cl.position.set(0, -2.2, 1.3); r.add(cl);
  S.update = t => bots.forEach(({ g, s }, i) => { const f = 7 / s; g.position.y = -1.6 + Math.abs(Math.sin(t * f + i)) * 0.1 * s; g.children[1].rotation.y = Math.sin(t * f * 0.25 + i) * 0.25; });
  return S;
};

/* AI and society: a little town with an AI cloud above it */
B.town = () => {
  const S = stageBase({ cam: [0, 4.6, 9.6], look: [0, -0.1, 0], auto: 0.15 }), r = S.root;
  r.add(at(cyl(3.7, 3.7, 0.22, 0x5fd39a, 0.04, 60), 0, -1.3, 0));
  const road = new T.Mesh(new T.TorusGeometry(2.05, 0.2, 6, 64), toon(C.grey)); road.rotation.x = Math.PI / 2; road.scale.z = 0.15; road.position.y = -1.18; r.add(road);
  const place = (g, a, R, name, ly = 0.75) => { g.position.set(Math.sin(a) * R, -1.19, Math.cos(a) * R); g.rotation.y = a; r.add(g); if (name) { const L = lab(name, { h: 0.3 }); L.position.set(Math.sin(a) * R, ly, Math.cos(a) * R); r.add(L); } return g; };
  const house = (c) => { const g = new T.Group(); g.add(at(box(0.55, 0.45, 0.55, c, 0.025), 0, 0.225, 0)); const roof = M(new T.ConeGeometry(0.47, 0.38, 4), C.red, 0.025); roof.rotation.y = Math.PI / 4; roof.position.y = 0.64; g.add(roof); g.add(at(box(0.14, 0.24, 0.02, C.dark, 0), 0, 0.12, 0.28)); return g; };
  const school = new T.Group(); school.add(at(box(1.3, 0.6, 0.7, C.yellow, 0.03), 0, 0.3, 0)); school.add(at(box(0.5, 0.35, 0.72, C.orange, 0.02), 0, 0.78, 0));
  school.add(at(cyl(0.025, 0.025, 0.8, C.dark, 0), 0.5, 1.0, 0)); school.add(at(box(0.32, 0.2, 0.02, C.pink, 0.01), 0.67, 1.28, 0));
  for (let k = 0; k < 3; k++) school.add(at(box(0.22, 0.18, 0.02, 0x8ff7ff, 0.01), -0.4 + k * 0.4, 0.32, 0.36));
  place(school, 0, 2.95, 'school', 0.45);
  const office = new T.Group(); office.add(at(box(0.62, 1.5, 0.62, C.cyan, 0.03), 0, 0.75, 0));
  for (let y = 0; y < 4; y++) for (let k = 0; k < 2; k++) office.add(at(box(0.16, 0.18, 0.02, 0xfbf8f0, 0.008), -0.13 + k * 0.26, 0.35 + y * 0.32, 0.32));
  place(office, Math.PI * 0.4, 2.95, 'jobs');
  const dc = new T.Group(); dc.add(at(box(1.1, 0.7, 0.8, C.dark, 0.03), 0, 0.35, 0)); const blinks = [];
  for (let y = 0; y < 3; y++) for (let k = 0; k < 5; k++) { const m = new T.Mesh(new T.BoxGeometry(0.1, 0.06, 0.02), glow(k % 2 ? C.green : 0x8ff7ff)); m.position.set(-0.4 + k * 0.2, 0.16 + y * 0.2, 0.41); dc.add(m); blinks.push(m); }
  place(dc, Math.PI * 0.8, 2.95, 'data centre', -0.05);
  const wind = new T.Group(); wind.add(at(cyl(0.05, 0.08, 1.8, C.white, 0.02), 0, 0.9, 0)); const hub = new T.Group(); hub.position.set(0, 1.8, 0.1); wind.add(hub);
  hub.add(sph(0.09, C.white, 0.015)); for (let k = 0; k < 3; k++) { const b = box(0.08, 0.75, 0.03, C.white, 0.012); b.geometry.translate(0, 0.38, 0); b.rotation.z = k * Math.PI * 2 / 3; hub.add(b); }
  place(wind, Math.PI * 1.2, 2.95, 'energy', 1.55);
  const homes = new T.Group(); homes.add(at(house(C.pink), -0.4, 0, 0), at(house(C.violet), 0.4, 0, 0.1)); place(homes, Math.PI * 1.6, 2.95, 'homes', 0.05);
  const tree = new T.Group(); tree.add(at(cyl(0.07, 0.09, 0.4, C.wood, 0.015), 0, 0.2, 0), at(M(new T.ConeGeometry(0.4, 0.8, 10), C.green, 0.02), 0, 0.75, 0)); place(tree, 0, 0, null);
  const cloud = new T.Group(); cloud.position.y = 1.75; r.add(cloud);
  [[0, 0, 0, 0.55], [0.55, -0.1, 0, 0.42], [-0.55, -0.1, 0, 0.42], [0.25, 0.25, -0.1, 0.4], [-0.25, 0.2, 0.1, 0.38]].forEach(([x, y, z, s]) => cloud.add(at(sph(s, C.white, 0.03), x, y, z)));
  const al = lab('AI', { h: 0.4, bg: '#d7f5ff' }); al.position.set(0, 2.6, 0); r.add(al);
  const ends = [0, 0.4, 0.8, 1.2, 1.6].map(a => new T.Vector3(Math.sin(a * Math.PI) * 2.95, -0.3, Math.cos(a * Math.PI) * 2.95));
  const lines = new T.BufferGeometry().setFromPoints(ends.flatMap(e => [new T.Vector3(0, 1.4, 0), e])); r.add(new T.LineSegments(lines, lineMat));
  const packs = ends.map((e, i) => { const m = new T.Mesh(new T.SphereGeometry(0.08, 10, 8), glow(RAIN[i])); r.add(m); return { m, e, o: i * 0.21 }; });
  const people = RAIN.map((c, i) => { const g = new T.Group(); g.add(at(cyl(0.08, 0.11, 0.26, c, 0.015, 12), 0, 0.13, 0), at(sph(0.08, 0xffd9b0, 0.012, 12), 0, 0.34, 0)); r.add(g); return g; });
  const from = new T.Vector3(0, 1.4, 0);
  S.update = t => {
    hub.rotation.z = -t * 2.2; cloud.position.y = 1.75 + Math.sin(t * 1.3) * 0.08;
    blinks.forEach((m, i) => { m.visible = Math.sin(t * 6 + i * 1.7) > -0.3; });
    packs.forEach(p => { const u = (t * 0.5 + p.o) % 1; p.m.position.lerpVectors(from, p.e, u); });
    people.forEach((g, i) => { const a = t * 0.25 * (i % 2 ? 1 : -1) + i * 1.05; g.position.set(Math.sin(a) * 2.05, -1.14 + Math.abs(Math.sin(t * 6 + i)) * 0.04, Math.cos(a) * 2.05); g.rotation.y = a + (i % 2 ? Math.PI / 2 : -Math.PI / 2); });
  };
  return S;
};

/* The harness: an LLM brain in a glass jar, held in a frame, wired to the modules around it.
   The context gauge fills up, then drops when the harness compacts. */
const glassMat = () => new T.MeshBasicMaterial({ color: 0x9fdcff, transparent: true, opacity: 0.22, depthWrite: false, side: T.DoubleSide });
B.harness = () => {
  const S = stageBase({ cam: [0, 3.3, 9.6], look: [0, -0.45, 0], auto: 0.2 }), r = S.root;
  r.add(at(cyl(3.0, 3.1, 0.25, C.white, 0.04, 48), 0, -1.75, 0));
  r.add(at(cyl(1.08, 1.12, 0.22, C.dark, 0.03), 0, -1.52, 0));
  r.add(at(new T.Mesh(new T.CylinderGeometry(0.95, 0.95, 1.9, 32, 1, true), glassMat()), 0, -0.47, 0));
  [-1.41, 0.47].forEach(y => { const g = new T.Mesh(new T.TorusGeometry(0.96, 0.03, 6, 40), inkFront); g.rotation.x = Math.PI / 2; g.position.y = y; r.add(g); });
  r.add(at(cyl(1.03, 1.03, 0.18, C.dark, 0.03), 0, 0.57, 0));
  const brain = sph(0.62, C.violet, 0.04); brain.position.y = -0.5; r.add(brain);
  [-0.22, 0.22].forEach(x => brain.add(at(new T.Mesh(new T.SphereGeometry(0.1, 12, 10), glow(0xffffff)), x, 0.12, 0.56)));
  for (let k = 0; k < 4; k++) { const a = k / 4 * Math.PI * 2 + Math.PI / 4; r.add(at(cyl(0.06, 0.06, 2.9, C.yellow, 0.02, 10), Math.cos(a) * 1.45, -0.2, Math.sin(a) * 1.45)); }
  [-1.3, 1.2].forEach(y => { const g = new T.Mesh(new T.TorusGeometry(1.45, 0.07, 8, 48), toon(C.yellow)); outline(g, 0.02); g.rotation.x = Math.PI / 2; g.position.y = y; r.add(g); });
  const ml = lab('model', { h: 0.32, bg: pastel(C.violet) }); ml.position.set(0, 0.95, 0); r.add(ml);
  const hl = lab('harness', { h: 0.34, bg: '#fff1a0' }); hl.position.set(1.55, 1.6, 0); r.add(hl);
  const mGreen = toon(C.green), mRed = toon(C.red);
  let fill = null, shackle = null;
  const mods = [
    ['tools', 0.75, g => { g.add(at(box(0.8, 0.42, 0.5, C.orange, 0.03), 0, 0.21, 0)); const h = new T.Mesh(new T.TorusGeometry(0.2, 0.05, 8, 16, Math.PI), toon(C.dark)); h.position.y = 0.42; g.add(h); }],
    ['memory', 0.8, g => { g.add(at(box(0.5, 0.66, 0.14, C.green, 0.03), 0, 0.33, 0)); for (let k = 0; k < 4; k++) { const s = new T.Mesh(new T.TorusGeometry(0.05, 0.015, 6, 12), toon(C.grey)); s.position.set(-0.25, 0.55 - k * 0.14, 0); s.rotation.y = Math.PI / 2; g.add(s); } }],
    ['rules', 0.85, g => { g.add(at(box(0.56, 0.72, 0.05, C.white, 0.025), 0, 0.36, 0)); [0.58, 0.46, 0.34, 0.22].forEach(y => g.add(at(box(0.38, 0.035, 0.02, C.dark, 0), 0, y, 0.035))); }],
    ['permissions', 0.85, g => { g.add(at(box(0.55, 0.45, 0.3, C.red, 0.03), 0, 0.22, 0)); shackle = new T.Mesh(new T.TorusGeometry(0.17, 0.055, 8, 18, Math.PI), toon(C.grey)); outline(shackle, 0.015); shackle.position.y = 0.45; g.add(shackle); }],
    ['context', 1.55, g => {
      const fg = new T.CylinderGeometry(0.2, 0.2, 1, 20); fg.translate(0, 0.5, 0); fill = new T.Mesh(fg, mGreen); fill.position.y = 0.07; g.add(fill);
      g.add(at(new T.Mesh(new T.CylinderGeometry(0.27, 0.27, 1.2, 24, 1, true), glassMat()), 0, 0.66, 0));
      g.add(at(cyl(0.3, 0.3, 0.08, C.dark, 0.02), 0, 0.04, 0), at(cyl(0.3, 0.3, 0.06, C.dark, 0.02), 0, 1.28, 0));
    }]
  ];
  const links = mods.map(([n, top, make], i) => {
    const a = i / mods.length * Math.PI * 2 + 0.95, x = Math.cos(a) * 2.35, z = Math.sin(a) * 2.35, g = new T.Group();
    g.position.set(x, -1.62, z); g.rotation.y = Math.PI / 2 - a; make(g); r.add(g);
    const L = lab(n, { h: 0.28 }); L.position.y = top + 0.32; g.add(L);
    const dir = new T.Vector3(x, 0, z).normalize(), p0 = dir.clone().multiplyScalar(1.12).setY(-1.6), p2 = dir.clone().multiplyScalar(1.95).setY(-1.6);
    const curve = new T.CatmullRomCurve3([p0, p0.clone().lerp(p2, 0.5).setY(-1.45), p2]);
    r.add(new T.Mesh(new T.TubeGeometry(curve, 16, 0.03, 6), inkFront));
    const req = new T.Mesh(new T.SphereGeometry(0.08, 10, 8), glow(0xffd447)), res = new T.Mesh(new T.SphereGeometry(0.08, 10, 8), glow(0x6de0ff)); r.add(req, res);
    return { curve, req, res, o: i * 0.29 };
  });
  const comp = lab('compact!', { h: 0.3, bg: '#c9f7dc' }); comp.visible = false; r.add(comp);
  const CYC = 9;
  S.update = t => {
    brain.scale.setScalar(1 + Math.sin(t * 2) * 0.035);
    links.forEach(l => { const u = (t * 0.4 + l.o) % 1; l.req.position.copy(l.curve.getPointAt(u)); l.res.position.copy(l.curve.getPointAt(1 - ((u + 0.5) % 1))); });
    const c = t % CYC, f = c < 7.6 ? 0.18 + c / 7.6 * 0.95 : 1.13 - (c - 7.6) / 1.4 * 0.85;
    if (fill) { fill.scale.y = Math.max(0.05, f); fill.material = f > 0.95 ? mRed : mGreen; comp.visible = c > 7.6; comp.position.copy(fill.parent.position).setY(0.6); }
    if (shackle) shackle.position.y = 0.45 + Math.max(0, Math.sin(t * 1.4)) * 0.12;
  };
  return S;
};

/* System 1: parcels ride a belt through a gate with a confidence dial. Sure ones drop into bins,
   unsure ones are lifted to a slow thinker (System 2). */
function dialTex(th) {
  const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d');
  const arc = (a, b, col) => { x.beginPath(); x.strokeStyle = col; x.lineWidth = 30; x.arc(128, 140, 92, Math.PI + a * Math.PI, Math.PI + b * Math.PI); x.stroke(); };
  arc(0, th, '#ef4b4e'); arc(th, 1, '#22c97a');
  x.beginPath(); x.strokeStyle = '#1e1b2e'; x.lineWidth = 5; x.arc(128, 140, 108, Math.PI, 2 * Math.PI); x.stroke();
  x.fillStyle = '#1e1b2e'; x.textAlign = 'center'; x.font = '700 44px Caveat, cursive'; x.fillText('how sure?', 128, 214);
  const t = new T.CanvasTexture(c); t.minFilter = T.LinearFilter; t.generateMipmaps = false; return t;
}
B.sorter = () => {
  const S = stageBase({ cam: [0, 5.6, 10.2], look: [0, -0.8, -0.4], auto: 0, swing: 0.3, yaw: -0.18 }), r = S.root;
  const X0 = -3.6, XG = 0.6, XB = 3.0, Y = -0.86, TH = 0.8;
  r.add(at(box(8.2, 0.2, 5.6, C.white, 0.04), -0.2, -1.95, -0.5));
  r.add(at(box(4.8, 0.24, 1.0, C.dark, 0.03), -1.5, -1.2, 0));
  [-3.6, 0.6].forEach(x => [-0.35, 0.35].forEach(z => r.add(at(cyl(0.06, 0.06, 0.55, C.grey, 0.015, 8), x, -1.6, z))));
  const stripes = Array.from({ length: 10 }, (_, k) => { const m = box(0.07, 0.02, 0.9, C.grey, 0); m.position.set(-3.85 + k * 0.48, -1.07, 0); r.add(m); return m; });
  [-0.62, 0.62].forEach(z => r.add(at(box(0.16, 1.6, 0.16, C.cyan, 0.025), XG, -0.42, z)));
  r.add(at(box(0.2, 0.22, 1.44, C.cyan, 0.025), XG, 0.46, 0));
  const disc = cyl(0.56, 0.56, 0.08, C.white, 0.025); disc.rotation.x = Math.PI / 2; disc.position.set(XG, 1.12, 0); r.add(disc);
  const face = new T.Mesh(new T.PlaneGeometry(1.08, 1.08), new T.MeshBasicMaterial({ map: dialTex(TH), transparent: true })); face.position.set(XG, 1.12, 0.05); r.add(face);
  const needle = new T.Group(); needle.position.set(XG, 1.16, 0.08); needle.add(at(box(0.05, 0.4, 0.03, C.dark, 0), 0, 0.2, 0), sph(0.06, C.dark, 0)); r.add(needle);
  const BINS = [['refund', C.pink, -1.4], ['bug', C.orange, 0], ['sales', C.green, 1.4]];
  BINS.forEach(([n, c, z]) => { r.add(at(box(1.0, 0.6, 1.0, c, 0.03), XB, -1.55, z)); r.add(at(box(0.84, 0.02, 0.84, 0x23263a, 0), XB, -1.24, z)); const L = lab(n, { h: 0.28, bg: pastel(c) }); L.position.set(XB, -0.62, z + 0.25); r.add(L); });
  const TX = -1.2, TZ = -2.4;
  r.add(at(cyl(0.45, 0.55, 1.6, C.grey, 0.03), TX, -1.05, TZ));
  const think = sph(0.5, C.violet, 0.035); think.position.set(TX, 0.3, TZ); r.add(think);
  [-0.18, 0.18].forEach(x => think.add(at(new T.Mesh(new T.SphereGeometry(0.08, 10, 8), glow(0xffffff)), x, 0.1, 0.46)));
  const dots = [0, 1, 2].map(() => { const d = new T.Mesh(new T.SphereGeometry(0.07, 8, 6), glow(0xffd447)); r.add(d); return d; });
  const L2 = lab('System 2: think slowly', { h: 0.3, bg: pastel(C.violet) }); L2.position.set(TX, 1.2, TZ); r.add(L2);
  const L1 = lab('System 1: fast lane', { h: 0.3, bg: '#c7ecff' }); L1.position.set(-2.2, -0.3, 0.9); r.add(L1);
  const OUT = [[0, 0.94], [1, 0.88], [-1, 0.42], [2, 0.91], [0, 0.97], [-1, 0.61], [2, 0.85], [1, 0.83]];
  const CYC = 4.4, N = 4, geo = new T.BoxGeometry(0.4, 0.4, 0.4);
  const parcels = Array.from({ length: N }, (_, i) => { const mat = new T.MeshToonMaterial({ color: C.wood, gradientMap: gm }), m = M(geo, mat, 0.025); r.add(m); return { m, mat, off: i * CYC / N }; });
  const gateP = new T.Vector3(XG, Y, 0), tmp = new T.Vector3();
  const arcTo = (a, b, u, h) => tmp.lerpVectors(a, b, u).setY(a.y + (b.y - a.y) * u + Math.sin(u * Math.PI) * h);
  let ang = Math.PI / 2;
  S.update = (t, dt) => {
    stripes.forEach(s => { s.position.x += dt * 1.875; if (s.position.x > 0.85) s.position.x -= 4.8; });
    let target = 0;
    parcels.forEach((p, i) => {
      const tt = t + p.off, c = tt % CYC, [k, conf] = OUT[(Math.floor(tt / CYC) * N + i) % OUT.length];
      const dest = k < 0 ? new T.Vector3(TX + 0.6, 0.15, TZ) : new T.Vector3(XB, -1.05, BINS[k][2]);
      let s = 1;
      if (c < 2.4) p.m.position.set(X0 + (XG - X0) * c / 2.4, Y, 0);
      else if (c < 2.9) { p.m.position.copy(gateP); target = conf; }
      else if (c < 3.8) p.m.position.copy(arcTo(gateP, dest, (c - 2.9) / 0.9, k < 0 ? 0.6 : 1.1));
      else { p.m.position.copy(dest); s = k < 0 ? Math.max(0, 1 - (c - 3.8) / 0.5) : Math.max(0, 1 - (c - 4.1) / 0.3); }
      p.m.scale.setScalar(Math.max(0.001, s));
      p.mat.color.setHex(c < 2.7 ? C.wood : k < 0 ? C.yellow : BINS[k][1]);
      p.m.rotation.y = c < 2.9 ? 0 : (c - 2.9) * 3;
    });
    const want = target ? (0.5 - target) * Math.PI : Math.PI / 2;
    ang += (want - ang) * Math.min(1, dt * 7); needle.rotation.z = ang;
    dots.forEach((d, i) => { const a = t * 2.2 + i * 2.1; d.position.set(TX + Math.cos(a) * 0.75, 0.55 + Math.sin(t * 3 + i) * 0.12, TZ + Math.sin(a) * 0.75); });
  };
  return S;
};

/* ---------- stage controller: lazy build, drag to rotate, render loop ---------- */
const states = stages.map(el => ({ el, name: el.dataset.scene, S: null, cv: null, ctx: null, vis: false, yaw: 0, pitch: 0, vy: 0, drag: null, t: 0, failed: false }));
let fontsOK = false, RW = 0, RH = 0;
function build(st) {
  if (st.S || st.failed || !B[st.name]) return;
  try {
    const cv = document.createElement('canvas'); cv.setAttribute('aria-hidden', 'true'); st.el.prepend(cv);
    st.cv = cv; st.ctx = cv.getContext('2d'); st.S = B[st.name](st);
  } catch (e) { console.error('scene', st.name, e); st.failed = true; const d = document.createElement('div'); d.className = 'fb'; d.textContent = 'This 3D model could not be drawn on this device.'; st.el.appendChild(d); }
}
states.forEach(st => {
  const el = st.el; el._st = st;
  el.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse' && e.button !== 0) return; st.drag = { x: e.clientX, y: e.clientY, id: e.pointerId }; st.vy = 0; });
  el.addEventListener('pointermove', e => {
    const d = st.drag; if (!d || d.id !== e.pointerId) return;
    const dx = e.clientX - d.x, dy = e.clientY - d.y;
    if (!d.cap && Math.abs(dx) > 3) { try { el.setPointerCapture(e.pointerId); } catch (_) { } d.cap = true; el.classList.add('drag'); }
    d.x = e.clientX; d.y = e.clientY; st.yaw += dx * 0.012; st.pitch = clamp(st.pitch + dy * 0.005, -0.45, 0.45); st.vy = clamp(dx * 0.7, -6, 6);
  });
  const up = () => { st.drag = null; el.classList.remove('drag'); };
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(n => el.addEventListener(n, up));
  el.addEventListener('keydown', e => { const k = { ArrowLeft: [-0.3, 0], ArrowRight: [0.3, 0], ArrowUp: [0, -0.1], ArrowDown: [0, 0.1] }[e.key]; if (!k) return; e.preventDefault(); st.yaw += k[0]; st.pitch = clamp(st.pitch + k[1], -0.45, 0.45); });
});
const io = new IntersectionObserver(es => es.forEach(e => { const st = e.target._st; st.vis = e.isIntersecting; if (st.vis && fontsOK) build(st); }), { rootMargin: '120px 0px' });
states.forEach(st => io.observe(st.el));
const heroEl = document.querySelector('[data-scene=hero]');
addEventListener('pointermove', e => { if (!heroEl) return; const b = heroEl.getBoundingClientRect(); ptr.x = clamp((e.clientX - (b.left + b.width / 2)) / b.width, -1, 1); ptr.y = clamp((e.clientY - (b.top + b.height * 0.35)) / b.height, -1, 1); }, { passive: true });
Promise.race([document.fonts ? document.fonts.load(FONT).then(() => document.fonts.ready) : Promise.resolve(), new Promise(res => setTimeout(res, 2500))]).catch(() => { }).then(() => { fontsOK = true; states.forEach(st => { if (st.vis) build(st); }); });

function draw(st, dt) {
  const S = st.S, cv = st.cv, w = Math.max(2, Math.round(cv.clientWidth * DPR)), h = Math.max(2, Math.round(cv.clientHeight * DPR));
  if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
  if (w > RW || h > RH) { RW = Math.max(RW, w); RH = Math.max(RH, h); R.setSize(RW, RH, false); }
  const a = w / h;
  if (S.cam.aspect !== a) { S.cam.aspect = a; S.cam.updateProjectionMatrix(); const k = a < 1.25 ? Math.pow(1.25 / a, 0.9) : 1; S.cam.position.copy(S.target).add(S.camPos.clone().sub(S.target).multiplyScalar(k)); S.cam.lookAt(S.target); }
  if (!st.drag) { st.yaw += st.vy * dt; st.vy *= Math.pow(0.04, dt); if (!reduce && !S.swing) st.yaw += S.auto * dt; }
  S.root.rotation.y = S.yaw0 + st.yaw + (S.swing && !reduce ? Math.sin(st.t * 0.4) * S.swing : 0);
  S.tilt.rotation.x = S.pitch0 + st.pitch;
  if (S.update) S.update(st.t, dt, st);
  R.setViewport(0, 0, w, h); R.setScissor(0, 0, w, h); R.setScissorTest(true);
  R.render(S.scene, S.cam);
  st.ctx.clearRect(0, 0, w, h);
  st.ctx.drawImage(R.domElement, 0, RH - h, w, h, 0, 0, w, h);
}
let last = 0;
function loop(now) {
  requestAnimationFrame(loop);
  const dt = Math.min(0.05, last ? (now - last) / 1000 : 0.016) * (reduce ? 0.35 : 1); last = now;
  if (document.hidden) return;
  for (const st of states) {
    if (!st.vis || !st.S || st.failed) continue;
    st.t += dt;
    try { draw(st, dt); } catch (e) { console.error('render', st.name, e); st.failed = true; }
  }
}
requestAnimationFrame(loop);
})();
