/* Cloud Sketchbook – 3D worlds around every chapter model.
   Each scene floats on its own island diorama (or sits in the sea, or in space) under a day or night sky:
   hills, trees, flowers, water, roads with cars, houses, weather and little animals.
   Built once per scene + theme with a seeded random, so replaying a story never reshuffles it. */
(function () {
  'use strict';
  const T = window.THREE, Lab = window.Lab;
  if (!T || !Lab || !Lab.shared) return;
  const S = window.SCENES || {};

  /* which world each chapter lives in */
  const MAP = {
    city: 'sea', cloud: 'farm', global: { kind: 'space', isle: [26, 0, 13.5] }, compute: 'meadow', storage: 'snow',
    database: 'autumn', network: 'town', scaling: 'city', security: 'forest', messaging: 'meadow', serverless: 'wind',
    devops: 'industrial', monitoring: 'autumn', data: 'lake', ai: 'blossom', iot: 'farm', cost: 'city', migration: 'desert',
    wellarch: 'grove', production: 'city', evolution: 'farm'
  };
  Object.keys(S).forEach(k => { S[k]._id = k; if (S[k].env === undefined && MAP[k]) S[k].env = MAP[k]; });

  const GR = {
    green: [0x8edb5b, 0x7fcf50, 0x9fe46c, 0x86d556], deep: [0x66c25a, 0x5ab452, 0x72cc62, 0x60bb57],
    gold: [0xb3c869, 0xa6bd5e, 0xbfd072, 0xadc364], snow: [0xf3f8ff, 0xe7f0fc, 0xffffff, 0xedf4fe],
    dry: [0xa8d66e, 0x9ccc63, 0xb4dd7a, 0xa2d168], lawn: [0x95dd63, 0x88d258, 0xa3e472, 0x8ed85e],
    sand: [0xf1d39a, 0xe9c88a, 0xf6dca6, 0xecce95]
  };
  const PRE = {
    meadow: { grass: GR.green, round: 22, pine: 6, bush: 18, flowers: 12, tufts: 90, rocks: 8, pond: 1, ducks: 2, hills: 2.4, butterflies: 6 },
    farm: { grass: GR.lawn, round: 14, pine: 4, bush: 12, flowers: 8, tufts: 70, rocks: 6, barn: 1, windmill: 1, hay: 6, sheep: 5, pond: 1, ducks: 1, hills: 2, butterflies: 4 },
    wind: { grass: GR.green, round: 12, pine: 6, bush: 12, flowers: 10, tufts: 80, rocks: 8, turbines: 4, hills: 2.8, butterflies: 4 },
    autumn: { grass: GR.gold, autumn: 26, bush: 14, tufts: 60, rocks: 10, pumpkins: 8, leaves: 40, mushrooms: 6, hills: 2.4, pond: 1 },
    forest: { grass: GR.deep, pine: 46, round: 10, bush: 16, tufts: 70, rocks: 16, mushrooms: 14, logs: 4, tower: 1, hills: 3 },
    snow: { grass: GR.snow, snowy: 1, pine: 38, rocks: 12, snowmen: 2, snowfall: 1, hills: 3, pond: 1, ice: 1 },
    town: { grass: GR.lawn, road: 1, houses: 10, cars: 4, round: 14, bush: 16, flowers: 6, tufts: 40, hills: 1.6 },
    city: { grass: GR.lawn, road: 1, towers: 12, cars: 6, taxi: 1, round: 10, bush: 10, tufts: 30, hills: 1.2 },
    industrial: { grass: GR.dry, road: 1, yards: 3, chimneys: 2, sheds: 3, crane: 1, cars: 2, trucks: 2, round: 8, bush: 8, tufts: 40, rocks: 8, hills: 1.6 },
    lake: { grass: GR.green, lake: 1, pine: 16, round: 12, bush: 12, flowers: 7, tufts: 60, rocks: 12, ducks: 2, mountains: 1, hills: 2.6, butterflies: 3 },
    grove: { grass: GR.dry, cypress: 14, olive: 14, bush: 10, flowers: 6, tufts: 50, rocks: 10, ruins: 2, hills: 2.6, butterflies: 3 },
    blossom: { grass: GR.lawn, blossom: 20, round: 5, bush: 12, flowers: 14, tufts: 70, rocks: 8, pond: 1, ducks: 2, petals: 46, hills: 2.2, butterflies: 8, lanterns: 6 },
    desert: { grass: GR.sand, sandy: 1, cacti: 18, mesas: 5, rocks: 18, pond: 1, oasis: 1, road: 1, trucks: 3, cars: 1, tufts: 40, hills: 1.8 }
  };

  /* ---------- small utils ---------- */
  const TAU = Math.PI * 2, noop = () => { };
  const col = new T.Color(), NIGHT = new T.Color(0x1c2a5e), dummy = new T.Object3D();
  const smooth = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function hashS(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  const shadeHex = (hex, k) => { col.set(hex).multiplyScalar(k); col.r = Math.min(1, col.r); col.g = Math.min(1, col.g); col.b = Math.min(1, col.b); return col.getHex(); };
  function M(x, y, z, sx, sy, sz, ry, rx, rz) {
    return new T.Matrix4().compose(new T.Vector3(x || 0, y || 0, z || 0), new T.Quaternion().setFromEuler(new T.Euler(rx || 0, ry || 0, rz || 0)),
      new T.Vector3(sx ?? 1, sy ?? sx ?? 1, sz ?? sx ?? 1));
  }
  function paint(g, hex) {
    col.set(hex); const n = g.attributes.position.count, a = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { a[i * 3] = col.r; a[i * 3 + 1] = col.g; a[i * 3 + 2] = col.b; }
    g.setAttribute('color', new T.BufferAttribute(a, 3));
  }
  function concat(list, withColor) {
    let n = 0; list.forEach(g => { n += g.attributes.position.count; });
    const P = new Float32Array(n * 3), N = new Float32Array(n * 3), C = withColor ? new Float32Array(n * 3) : null; let o = 0;
    list.forEach(g => { P.set(g.attributes.position.array, o * 3); N.set(g.attributes.normal.array, o * 3); if (C) C.set(g.attributes.color.array, o * 3); o += g.attributes.position.count; g.dispose(); });
    const out = new T.BufferGeometry();
    out.setAttribute('position', new T.BufferAttribute(P, 3)); out.setAttribute('normal', new T.BufferAttribute(N, 3));
    if (C) out.setAttribute('color', new T.BufferAttribute(C, 3));
    out.computeBoundingSphere(); return out;
  }
  /* a "kit" = several coloured parts merged into one low-poly geometry, plus a puffed-out copy for the ink outline */
  function kit(parts, ot) {
    const g = [], o = [], c = new T.Vector3(), s = new T.Vector3();
    parts.forEach(([geo, hex, m]) => {
      const n = geo.index ? geo.toNonIndexed() : geo.clone(); geo.dispose();
      if (m) n.applyMatrix4(m);
      n.computeVertexNormals(); paint(n, hex); g.push(n);
      if (ot) {
        n.computeBoundingBox(); n.boundingBox.getCenter(c); n.boundingBox.getSize(s);
        const q = n.clone(), p = q.attributes.position;
        const fx = s.x > 1e-3 ? (s.x + 2 * ot) / s.x : 1, fy = s.y > 1e-3 ? (s.y + 2 * ot) / s.y : 1, fz = s.z > 1e-3 ? (s.z + 2 * ot) / s.z : 1;
        for (let i = 0; i < p.count; i++) p.setXYZ(i, c.x + (p.getX(i) - c.x) * fx, c.y + (p.getY(i) - c.y) * fy, c.z + (p.getZ(i) - c.z) * fz);
        o.push(q);
      }
    });
    return { geo: concat(g, true), ol: ot ? concat(o, false) : null };
  }
  function jitter(g, amt) {
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); const f = 1 + amt * Math.sin(x * 9.1 + y * 4.3) * Math.cos(z * 7.7 - y * 2.1); p.setXYZ(i, x * f, y * f, z * f); }
    return g;
  }
  function prism(w, h, d) { // gable roof: triangle in x-y, ridge along z
    const a = [-w / 2, 0, d / 2], b = [w / 2, 0, d / 2], t1 = [0, h, d / 2], e = [-w / 2, 0, -d / 2], f = [w / 2, 0, -d / 2], t0 = [0, h, -d / 2];
    const tri = [a, b, t1, e, t0, f, e, a, t1, e, t1, t0, f, t1, b, f, t0, t1];
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(tri.flat(), 3)); return g;
  }
  function tex(w, h, draw) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'), w, h); return new T.CanvasTexture(cv); }
  function setM(it) {
    dummy.position.set(it.x, it.y, it.z); dummy.rotation.set(it.rx || 0, it.ry || 0, it.rz || 0);
    const s = it.s ?? 1; dummy.scale.set(s * (it.sx ?? 1), s * (it.sy ?? 1), s * (it.sz ?? 1)); dummy.updateMatrix();
  }
  function dispose(o) {
    const OL = Lab.shared().OL;
    o.traverse(n => {
      if (n.geometry) n.geometry.dispose();
      const ms = n.material ? (Array.isArray(n.material) ? n.material : [n.material]) : [];
      ms.forEach(m => { if (m === OL) return; if (m.map) m.map.dispose(); m.dispose(); });
    });
  }

  /* ---------- the world context ---------- */
  function ctx(L, W, o, dark, seed) {
    const { GM, OL } = Lab.shared();
    const c = {
      L, W, o, dark, rnd: rng(seed), occ: [], ex: [], shadows: [], bags: new Map(), GM, OL,
      nc(hex) { if (!dark) return hex; col.set(hex).multiplyScalar(0.62).lerp(NIGHT, 0.32); return col.getHex(); },
      r(a, b) { return a + (b - a) * c.rnd(); },
      pick(arr) { return arr[Math.floor(c.rnd() * arr.length)]; },
      tick(fn) { L.wticks.push(fn); },
      mat(opt) { const m = new T.MeshToonMaterial({ color: 0xffffff, gradientMap: GM, vertexColors: true }); if (opt) Object.assign(m, opt); return m; },
      toon(hex, opt) { const m = new T.MeshToonMaterial({ color: hex, gradientMap: GM }); if (opt) Object.assign(m, opt); return m; },
      add(m, parent) { m.raycast = noop; (parent || W).add(m); return m; },
      /* one movable mesh from a kit (with its outline as a child) */
      mesh(k, parent, x, y, z, ry, s) {
        const m = new T.Mesh(k.geo, c.mat()); m.position.set(x || 0, y || 0, z || 0); m.rotation.y = ry || 0; if (s) m.scale.setScalar(s);
        if (k.ol) { const ol = new T.Mesh(k.ol, OL); ol.raycast = noop; m.add(ol); }
        return c.add(m, parent);
      },
      inst(k, items, opt) {
        opt = opt || {}; if (!items.length) return null;
        const im = new T.InstancedMesh(k.geo, opt.material || c.mat(), items.length);
        const om = k.ol && !opt.noOutline ? new T.InstancedMesh(k.ol, OL, items.length) : null;
        items.forEach((it, i) => {
          setM(it); im.setMatrixAt(i, dummy.matrix); if (om) om.setMatrixAt(i, dummy.matrix);
          col.set(it.c ?? 0xffffff); if (it.b) col.multiplyScalar(it.b); im.setColorAt(i, col);
        });
        im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true;
        im.frustumCulled = false; c.add(im); if (om) { om.frustumCulled = false; c.add(om); }
        return { im, om, items };
      },
      /* collect instances by kit, flush at the end as one InstancedMesh each */
      bag(key, make) { if (!c.bags.has(key)) c.bags.set(key, { make, items: [] }); return c.bags.get(key).items; },
      flush() {
        c.bags.forEach(b => { if (b.items.length) c.inst(b.make(), b.items); });
        c.bags.clear();
        if (c.shadows.length) {
          const g = new T.CircleGeometry(1, 18); g.rotateX(-Math.PI / 2);
          const m = new T.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: dark ? 0.26 : 0.14, depthWrite: false });
          c.inst({ geo: g, ol: null }, c.shadows, { material: m }); c.shadows = [];
        }
      },
      shadow(x, y, z, r) { c.shadows.push({ x, y: y + 0.025, z, s: r, sz: 0.85 }); },
      glowTex() { if (!c.gt) c.gt = tex(128, 128, (x) => { const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.28, 'rgba(255,255,255,.5)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); }); return c.gt; },
      glow(x, y, z, s, hex, op, normal) {
        const sp = new T.Sprite(new T.SpriteMaterial({ map: c.glowTex(), color: hex, transparent: true, opacity: op ?? 0.8, blending: normal ? T.NormalBlending : T.AdditiveBlending, depthWrite: false, fog: false }));
        sp.position.set(x, y, z); sp.scale.setScalar(s); W.add(sp); return sp;
      }
    };
    return c;
  }

  /* ---------- sky, sun, moon, stars ---------- */
  function sky(c, top, hor, bot) {
    const R = 390, g = new T.SphereGeometry(R, 32, 20), p = g.attributes.position, a = new Float32Array(p.count * 3);
    const t = new T.Color(), A = new T.Color(top), H = new T.Color(hor), B = new T.Color(bot);
    for (let i = 0; i < p.count; i++) { const y = p.getY(i) / R; if (y >= 0) t.copy(H).lerp(A, Math.pow(y, 0.55)); else t.copy(H).lerp(B, Math.pow(-y, 0.6)); a[i * 3] = t.r; a[i * 3 + 1] = t.g; a[i * 3 + 2] = t.b; }
    g.setAttribute('color', new T.BufferAttribute(a, 3));
    const m = c.add(new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true, side: T.BackSide, depthWrite: false, fog: false })));
    m.renderOrder = -10; m.frustumCulled = false;
  }
  function stars(c, n, r, upper, size) {
    const P = new Float32Array(n * 3), C = new Float32Array(n * 3), tints = [0xffffff, 0xfff4cf, 0xcfe0ff, 0xffd9f2];
    for (let i = 0; i < n; i++) {
      let x, y, z; do { x = c.rnd() * 2 - 1; y = c.rnd() * 2 - 1; z = c.rnd() * 2 - 1; } while (x * x + y * y + z * z > 1 || (upper && y < 0.04));
      const l = Math.hypot(x, y, z) || 1; P.set([x / l * r, y / l * r, z / l * r], i * 3); col.set(c.pick(tints)); C.set([col.r, col.g, col.b], i * 3);
    }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('color', new T.BufferAttribute(C, 3));
    const pts = c.add(new T.Points(g, new T.PointsMaterial({ size: size || 4 * Math.min(2, window.devicePixelRatio || 1), sizeAttenuation: false, map: c.glowTex(), vertexColors: true, transparent: true, depthWrite: false, fog: false })));
    pts.frustumCulled = false; return pts;
  }
  function celestial(c) {
    const d = new T.Vector3(-0.5, 0.3, -0.81).normalize().multiplyScalar(330);
    if (!c.dark) {
      c.add(new T.Mesh(new T.SphereGeometry(13, 24, 16), new T.MeshBasicMaterial({ color: 0xfff1a8, fog: false }))).position.copy(d);
      c.glow(d.x, d.y, d.z, 110, 0xffe38a, 0.7, true);
    } else {
      const moon = c.add(new T.Mesh(new T.SphereGeometry(10, 24, 16), new T.MeshBasicMaterial({ color: 0xf4f1dc, fog: false }))); moon.position.copy(d);
      [[3, 2, 1.8], [-4, -1, 1.4], [1, -4.5, 1.1]].forEach(([x, y, r]) => { const cr = new T.Mesh(new T.CircleGeometry(r, 12), new T.MeshBasicMaterial({ color: 0xd9d4b8, fog: false })); cr.position.set(x, y, Math.sqrt(100 - x * x - y * y) + 0.05); cr.lookAt(x * 3, y * 3, 40); moon.add(cr); });
      moon.lookAt(0, 0, 0);
      c.glow(d.x, d.y, d.z, 70, 0x9fb7ff, 0.55);
      stars(c, 900, 370, true);
    }
  }

  /* ---------- island terrain (top with hills + rocky underside) ---------- */
  function island(c, cx, cz, R, hills, grass, flatFn) {
    const r = c.rnd, a1 = r() * 6, a2 = r() * 6, a3 = r() * 6, h1 = r() * 6, h2 = r() * 6, s1 = r() * 9, s2 = r() * 9, s3 = r() * 9;
    const rim = th => R * (1 + 0.05 * Math.sin(5 * th + a1) + 0.035 * Math.sin(11 * th + a2) + 0.018 * Math.sin(19 * th + a3));
    const hn = th => Math.max(0, Math.min(1, 0.5 + 0.35 * Math.sin(3 * th + h1) + 0.25 * Math.sin(5 * th + h2)));
    const Y0 = -0.32;
    const height = (x, z) => {
      const dx = x - cx, dz = z - cz, d = Math.hypot(dx, dz), th = Math.atan2(dz, dx), rimD = rim(th) - d;
      if (rimD <= 0 || !hills) return Y0;
      const fd = flatFn(x, z); if (fd <= 0) return Y0;
      const u = fd / (fd + rimD);
      return Y0 + hills * Math.pow(Math.sin(Math.PI * u), 1.4) * (0.25 + 0.75 * hn(th)) * smooth(0, 3, fd);
    };
    const shade = (x, z) => 0.5 + 0.25 * Math.sin(x * 0.33 + s1) * Math.cos(z * 0.29 + s2) + 0.25 * Math.sin((x - z) * 0.19 + s3);
    const pos = [], cols = [];
    const face = (A, B, C, hex) => { pos.push(A[0], A[1], A[2], B[0], B[1], B[2], C[0], C[1], C[2]); col.set(hex); for (let k = 0; k < 3; k++) cols.push(col.r, col.g, col.b); };
    // top
    const N = 72, K = 16, V = [];
    for (let j = 0; j <= K; j++) for (let i = 0; i < N; i++) {
      const th = i / N * TAU, rr = rim(th) * j / K, x = cx + Math.cos(th) * rr, z = cz + Math.sin(th) * rr;
      V.push([x - cx, j === K ? Y0 : height(x, z), z - cz]);
    }
    const id = (j, i) => j * N + (i % N);
    for (let j = 0; j < K; j++) for (let i = 0; i < N; i++) {
      const A = V[id(j, i)], B = V[id(j, i + 1)], C = V[id(j + 1, i + 1)], D = V[id(j + 1, i)];
      const mx = (A[0] + C[0]) / 2 + cx, mz = (A[2] + C[2]) / 2 + cz, my = (A[1] + C[1]) / 2;
      const gi = Math.min(grass.length - 1, Math.floor(shade(mx, mz) * grass.length));
      const hex = c.nc(shadeHex(grass[gi], (j >= K - 1 ? 0.92 : 1) * (1 + Math.min(0.1, (my - Y0) * 0.035))));
      face(A, C, D, hex); if (j > 0) face(A, B, C, hex);
    }
    // underside
    const Dp = 6.5 + R * 0.14;
    const prof = [[1, 0], [1, -0.5], [0.965, -1.5], [0.9, -2.7], [0.78, -Dp * 0.45], [0.6, -Dp * 0.64], [0.36, -Dp * 0.83], [0, -Dp]];
    const snowy = grass === GR.snow;
    const bands = [snowy ? 0xe9f1fb : shadeHex(grass[1], 0.86), 0xc8935c, 0xb07a48, 0x93806f, 0x82725f, 0x716355, 0x63574e];
    const SV = [];
    prof.forEach(([k, y], j) => {
      const inner = j >= 2 && j < prof.length - 1;
      for (let i = 0; i < N; i++) {
        const th = i / N * TAU, rr = rim(th) * k * (inner ? 1 + (r() - 0.5) * 0.12 : 1);
        SV.push([Math.cos(th) * rr, Y0 + y + (inner ? (r() - 0.5) * 0.5 : 0), Math.sin(th) * rr]);
      }
    });
    const spos = [], scol = [];
    for (let j = 0; j < prof.length - 1; j++) for (let i = 0; i < N; i++) {
      const U = SV[id(j, i)], U1 = SV[id(j, i + 1)], Lo = SV[id(j + 1, i)], Lo1 = SV[id(j + 1, i + 1)];
      const hex = c.nc(shadeHex(bands[j], 0.92 + r() * 0.14));
      [[U, U1, Lo], [U1, Lo1, Lo]].forEach(t => { t.forEach(v => spos.push(v[0], v[1], v[2])); col.set(hex); for (let k = 0; k < 3; k++) scol.push(col.r, col.g, col.b); });
    }
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.Float32BufferAttribute(pos.concat(spos), 3)); geo.setAttribute('color', new T.Float32BufferAttribute(cols.concat(scol), 3));
    geo.computeVertexNormals();
    const m = c.add(new T.Mesh(geo, c.mat())); m.position.set(cx, 0, cz);
    const sg = new T.BufferGeometry(); sg.setAttribute('position', new T.Float32BufferAttribute(spos, 3));
    const ol = c.add(new T.Mesh(sg, c.OL)); ol.position.set(cx, 0, cz); ol.scale.set(1 + 0.16 / R, 1.004, 1 + 0.16 / R);
    // a few loose rocks floating under the rim
    for (let i = 0; i < 5; i++) {
      const th = r() * TAU, rr = rim(th) * (0.75 + r() * 0.3), y0 = Y0 - 2.5 - r() * 4;
      const rk = c.mesh(c.rockKit(), null, cx + Math.cos(th) * rr * 1.05, y0, cz + Math.sin(th) * rr * 1.05, r() * 6, 0.7 + r() * 0.9);
      const ph = r() * 6; c.tick((dt, t) => { rk.position.y = y0 + Math.sin(t * 0.6 + ph) * 0.35; rk.rotation.y += dt * 0.1; });
    }
    return { cx, cz, R, Y0, rim, height };
  }

  /* ---------- kits (built per world so they pick up the night palette) ---------- */
  function kits(c) {
    const nc = c.nc, cache = {};
    const once = (k, f) => () => cache[k] || (cache[k] = f());
    c.rockKit = once('rock', () => kit([[jitter(new T.DodecahedronGeometry(0.55, 0), 0.22), nc(0x9aa0ad), M(0, 0.25, 0, 1, 0.7, 0.9)]], 0.05));
    c.K = {
      round: hex => once('round' + hex, () => kit([[new T.CylinderGeometry(0.13, 0.2, 1.2, 6), nc(0x9a6a3f), M(0, 0.6, 0)], [new T.IcosahedronGeometry(0.9, 1), nc(hex), M(0, 1.75, 0, 1, 0.92, 1)], [new T.IcosahedronGeometry(0.6, 1), nc(hex), M(0.5, 1.4, 0.25)], [new T.IcosahedronGeometry(0.55, 1), nc(shadeHex(hex, 1.08)), M(-0.45, 1.55, -0.2)]], 0.07))(),
      pine: (hex, snowy) => once('pine' + hex + snowy, () => {
        const p = [[new T.CylinderGeometry(0.11, 0.16, 0.8, 6), nc(0x8a5a35), M(0, 0.4, 0)]];
        [[1.0, 1.3, 1.05], [0.78, 1.1, 1.7], [0.55, 0.95, 2.3]].forEach(([r, h, y]) => {
          p.push([new T.ConeGeometry(r, h, 7), nc(hex), M(0, y, 0)]);
          if (snowy) p.push([new T.ConeGeometry(r * 0.62, h * 0.5, 7), nc(0xffffff), M(0, y + h * 0.25 + 0.02, 0, 1.03)]);
        });
        return kit(p, 0.06);
      })(),
      cypress: once('cyp', () => kit([[new T.CylinderGeometry(0.1, 0.14, 0.6, 6), nc(0x8a5a35), M(0, 0.3, 0)], [new T.IcosahedronGeometry(0.5, 1), nc(0x2f7f4f), M(0, 2.0, 0, 1, 3.1, 1)]], 0.06)),
      olive: once('olive', () => kit([[new T.CylinderGeometry(0.12, 0.2, 1.0, 6), nc(0x7c5a3c), M(0, 0.5, 0, 1, 1, 1, 0, 0, 0.12)], [new T.IcosahedronGeometry(0.8, 1), nc(0x9cbf6c), M(0.1, 1.45, 0, 1.35, 0.72, 1.2)], [new T.IcosahedronGeometry(0.5, 1), nc(0x8aae5e), M(-0.6, 1.25, 0.2, 1.2, 0.7, 1)]], 0.06)),
      palm: once('palm', () => {
        const p = []; let x = 0;
        for (let i = 0; i < 5; i++) { p.push([new T.CylinderGeometry(0.12, 0.15, 0.62, 6), nc(i % 2 ? 0xb98b5a : 0xa77a4b), M(x, 0.31 + i * 0.58, 0, 1, 1, 1, 0, 0, -0.08 * i)]); x += 0.05 + i * 0.03; }
        const top = [x, 2.95, 0];
        for (let a = 0; a < 6; a++) { const ry = a / 6 * TAU, dx = Math.cos(ry) * 0.94 * 0.85, dz = -Math.sin(ry) * 0.94 * 0.85; p.push([new T.ConeGeometry(0.3, 1.7, 4), nc(a % 2 ? 0x2fae5a : 0x3cc068), M(top[0] + dx, top[1] - 0.3, top[2] + dz, 0.3, 1, 1, ry, 0, -Math.PI / 2 - 0.35)]); }
        p.push([new T.IcosahedronGeometry(0.16, 0), nc(0x6b4a2a), M(top[0], top[1] - 0.05, 0)]);
        return kit(p, 0.05);
      }),
      bush: hex => once('bush' + hex, () => kit([[new T.IcosahedronGeometry(0.5, 1), nc(hex), M(0, 0.35, 0)], [new T.IcosahedronGeometry(0.38, 1), nc(shadeHex(hex, 1.07)), M(0.42, 0.27, 0.1)], [new T.IcosahedronGeometry(0.36, 1), nc(shadeHex(hex, 0.94)), M(-0.38, 0.25, -0.05)]], 0.05))(),
      stem: once('stem', () => kit([[new T.CylinderGeometry(0.02, 0.02, 0.34, 4), nc(0x3a9d48), M(0, 0.17, 0)]], 0)),
      bloom: once('bloom', () => kit([[new T.OctahedronGeometry(0.13, 0), 0xffffff, M(0, 0.36, 0, 1, 0.45, 1)], [new T.IcosahedronGeometry(0.05, 0), 0xfff2a0, M(0, 0.4, 0)]], 0)),
      tuft: hex => once('tuft' + hex, () => kit([[new T.ConeGeometry(0.05, 0.42, 3), nc(hex), M(0, 0.2, 0, 1, 1, 1, 0, 0.2, 0.25)], [new T.ConeGeometry(0.05, 0.5, 3), nc(hex), M(0.07, 0.24, 0.03)], [new T.ConeGeometry(0.05, 0.38, 3), nc(hex), M(-0.06, 0.18, -0.04, 1, 1, 1, 0, -0.2, -0.3)]], 0))(),
      mushroom: once('mush', () => kit([[new T.CylinderGeometry(0.08, 0.1, 0.28, 6), nc(0xf5ecd7), M(0, 0.14, 0)], [new T.SphereGeometry(0.24, 8, 5, 0, TAU, 0, Math.PI / 2), nc(0xe8453c), M(0, 0.26, 0, 1, 0.8, 1)], [new T.IcosahedronGeometry(0.045, 0), nc(0xffffff), M(0.1, 0.4, 0.09)], [new T.IcosahedronGeometry(0.04, 0), nc(0xffffff), M(-0.11, 0.38, -0.04)], [new T.IcosahedronGeometry(0.04, 0), nc(0xffffff), M(0.01, 0.45, -0.1)]], 0.04)),
      pumpkin: once('pump', () => kit([[new T.IcosahedronGeometry(0.35, 1), nc(0xff8a1f), M(0, 0.26, 0, 1, 0.75, 1)], [new T.CylinderGeometry(0.04, 0.05, 0.18, 5), nc(0x3f8f3a), M(0, 0.56, 0)]], 0.05)),
      hay: once('hay', () => kit([[new T.CylinderGeometry(0.45, 0.45, 0.9, 10), nc(0xf1c65a), M(0, 0.45, 0, 1, 1, 1, 0, 0, Math.PI / 2)]], 0.05)),
      log: once('log', () => kit([[new T.CylinderGeometry(0.22, 0.25, 1.8, 7), nc(0x8a5a35), M(0, 0.22, 0, 1, 1, 1, 0, 0, Math.PI / 2)]], 0.05)),
      reed: once('reed', () => kit([[new T.CylinderGeometry(0.025, 0.03, 0.95, 4), nc(0x4f9e3f), M(0, 0.47, 0, 1, 1, 1, 0, 0, 0.1)], [new T.CylinderGeometry(0.025, 0.03, 0.8, 4), nc(0x5aab47), M(0.12, 0.4, 0.05, 1, 1, 1, 0, 0.12, -0.08)], [new T.CylinderGeometry(0.06, 0.06, 0.26, 6), nc(0x7a4a2a), M(-0.05, 0.95, 0)], [new T.CylinderGeometry(0.055, 0.055, 0.22, 6), nc(0x7a4a2a), M(0.18, 0.82, 0.05)]], 0)),
      snowman: once('snowman', () => kit([
        [new T.IcosahedronGeometry(0.55, 1), nc(0xffffff), M(0, 0.5, 0)], [new T.IcosahedronGeometry(0.4, 1), nc(0xffffff), M(0, 1.22, 0)], [new T.IcosahedronGeometry(0.28, 1), nc(0xffffff), M(0, 1.78, 0)],
        [new T.ConeGeometry(0.06, 0.32, 6), nc(0xff8a1f), M(0, 1.78, 0.38, 1, 1, 1, 0, Math.PI / 2)], [new T.IcosahedronGeometry(0.045, 0), 0x24243a, M(0.1, 1.86, 0.24)], [new T.IcosahedronGeometry(0.045, 0), 0x24243a, M(-0.1, 1.86, 0.24)],
        [new T.CylinderGeometry(0.3, 0.3, 0.1, 12), nc(0xff4d4d), M(0, 1.55, 0)], [new T.CylinderGeometry(0.31, 0.31, 0.04, 12), 0x2a2a3a, M(0, 2.02, 0)], [new T.CylinderGeometry(0.2, 0.2, 0.3, 12), 0x2a2a3a, M(0, 2.18, 0)],
        [new T.IcosahedronGeometry(0.05, 0), 0x24243a, M(0, 1.32, 0.39)], [new T.IcosahedronGeometry(0.05, 0), 0x24243a, M(0, 1.14, 0.39)]], 0.05)),
      sheep: once('sheep', () => kit([[new T.IcosahedronGeometry(0.45, 1), nc(0xfafafa), M(0, 0.62, 0, 1, 0.85, 1.25)], [new T.IcosahedronGeometry(0.2, 1), nc(0x3a3a48), M(0, 0.72, 0.58, 1, 1.1, 1.1)], [new T.CylinderGeometry(0.06, 0.06, 0.4, 5), nc(0x3a3a48), M(0.2, 0.2, 0.28)], [new T.CylinderGeometry(0.06, 0.06, 0.4, 5), nc(0x3a3a48), M(-0.2, 0.2, 0.28)], [new T.CylinderGeometry(0.06, 0.06, 0.4, 5), nc(0x3a3a48), M(0.2, 0.2, -0.28)], [new T.CylinderGeometry(0.06, 0.06, 0.4, 5), nc(0x3a3a48), M(-0.2, 0.2, -0.28)]], 0.04)),
      house: (body, roof) => once('house' + body + roof, () => kit([[new T.BoxGeometry(2, 1.5, 1.8), nc(body), M(0, 0.75, 0)], [prism(2.5, 1.05, 2.15), nc(roof), M(0, 1.5, 0, 1, 1, 1, Math.PI / 2)], [new T.BoxGeometry(0.46, 0.85, 0.06), nc(0x8a5a35), M(0, 0.43, 0.92)], [new T.BoxGeometry(0.28, 0.75, 0.28), nc(0xb5523b), M(0.55, 2.05, -0.35)]], 0.05))(),
      win: once('win', () => kit([[new T.BoxGeometry(1, 1, 1), 0xffffff, null]], 0)),
      car: (hex, taxi) => once('car' + hex + taxi, () => {
        const p = [[new T.BoxGeometry(0.72, 0.3, 1.35), nc(hex), M(0, 0.3, 0)], [new T.BoxGeometry(0.62, 0.3, 0.72), nc(shadeHex(hex, 0.94)), M(0, 0.58, -0.08)], [new T.BoxGeometry(0.64, 0.17, 0.74), nc(0xbfe6ff), M(0, 0.6, -0.08)],
          [new T.BoxGeometry(0.14, 0.08, 0.04), 0xfff4c2, M(0.22, 0.33, 0.68)], [new T.BoxGeometry(0.14, 0.08, 0.04), 0xfff4c2, M(-0.22, 0.33, 0.68)]];
        [[0.36, 0.42], [-0.36, 0.42], [0.36, -0.42], [-0.36, -0.42]].forEach(([x, z]) => p.push([new T.CylinderGeometry(0.15, 0.15, 0.12, 8), 0x2a2a3a, M(x, 0.15, z, 1, 1, 1, 0, 0, Math.PI / 2)]));
        if (taxi) p.push([new T.BoxGeometry(0.3, 0.1, 0.14), 0xfff8e0, M(0, 0.78, -0.08)]);
        return kit(p, 0.04);
      })(),
      truck: hex => once('truck' + hex, () => {
        const p = [[new T.BoxGeometry(0.8, 0.62, 0.7), nc(hex), M(0, 0.48, 0.85)], [new T.BoxGeometry(0.72, 0.22, 0.6), nc(0xbfe6ff), M(0, 0.62, 0.9)], [new T.BoxGeometry(0.84, 0.88, 1.9), nc(0xf4f1e8), M(0, 0.62, -0.45)]];
        [[0.4, 0.8], [-0.4, 0.8], [0.4, -0.2], [-0.4, -0.2], [0.4, -0.9], [-0.4, -0.9]].forEach(([x, z]) => p.push([new T.CylinderGeometry(0.17, 0.17, 0.12, 8), 0x2a2a3a, M(x, 0.17, z, 1, 1, 1, 0, 0, Math.PI / 2)]));
        return kit(p, 0.04);
      })(),
      lamp: once('lamp', () => kit([[new T.CylinderGeometry(0.05, 0.07, 2.4, 6), nc(0x3c4150), M(0, 1.2, 0)], [new T.BoxGeometry(0.5, 0.05, 0.05), nc(0x3c4150), M(0.22, 2.38, 0)], [new T.BoxGeometry(0.3, 0.12, 0.22), nc(0x3c4150), M(0.45, 2.33, 0)]], 0.03)),
      bulb: once('bulb', () => kit([[new T.IcosahedronGeometry(0.1, 0), 0xffffff, M(0.45, 2.24, 0)]], 0)),
      duck: hex => once('duck' + hex, () => kit([[new T.IcosahedronGeometry(0.3, 1), nc(hex), M(0, 0.16, 0, 0.75, 0.55, 1)], [new T.IcosahedronGeometry(0.15, 1), nc(hex), M(0, 0.4, 0.2)], [new T.ConeGeometry(0.06, 0.16, 5), nc(0xff8a1f), M(0, 0.38, 0.38, 1, 1, 1, 0, Math.PI / 2)], [new T.IcosahedronGeometry(0.03, 0), 0x24243a, M(0.08, 0.45, 0.3)], [new T.IcosahedronGeometry(0.03, 0), 0x24243a, M(-0.08, 0.45, 0.3)]], 0.035))(),
      cloud: v => once('cloud' + v, () => {
        const sets = [[[0, 0, 0, 1], [1.0, -0.15, 0.1, 0.75], [-0.95, -0.1, -0.1, 0.8], [0.4, 0.45, -0.2, 0.6], [-1.75, -0.32, 0, 0.5]], [[0, 0, 0, 0.9], [0.9, -0.1, 0, 0.7], [-0.8, -0.15, 0.1, 0.65], [1.6, -0.3, 0.1, 0.45]], [[0, 0, 0, 0.8], [0.75, -0.12, 0.2, 0.62], [-0.7, -0.1, -0.1, 0.6], [0.1, 0.4, 0, 0.5], [-1.3, -0.28, 0.1, 0.45], [1.4, -0.3, -0.1, 0.4]]];
        return kit(sets[v].map(([x, y, z, r]) => [new T.IcosahedronGeometry(r, 1), c.dark ? 0x4a5385 : 0xffffff, M(x, y, z, 1, 0.85, 1)]), 0.05);
      })(),
      cactus: v => once('cactus' + v, () => {
        const g = nc(v ? 0x4f9f52 : 0x5cae5a), p = [[new T.CylinderGeometry(0.24, 0.27, 2.1, 8), g, M(0, 1.05, 0)], [new T.SphereGeometry(0.24, 8, 5, 0, TAU, 0, Math.PI / 2), g, M(0, 2.1, 0)]];
        const arm = (sx, y, h) => { p.push([new T.CylinderGeometry(0.14, 0.14, 0.5, 7), g, M(sx * 0.4, y, 0, 1, 1, 1, 0, 0, Math.PI / 2)]); p.push([new T.CylinderGeometry(0.15, 0.15, h, 7), g, M(sx * 0.62, y + h / 2 - 0.05, 0)]); p.push([new T.SphereGeometry(0.15, 7, 4, 0, TAU, 0, Math.PI / 2), g, M(sx * 0.62, y + h - 0.05, 0)]); };
        arm(1, v ? 0.9 : 1.1, v ? 0.7 : 0.9); arm(-1, v ? 1.3 : 0.8, v ? 0.5 : 0.65);
        if (v) p.push([new T.IcosahedronGeometry(0.09, 0), nc(0xff5fa2), M(0, 2.3, 0)]);
        return kit(p, 0.05);
      })(),
      mesa: once('mesa', () => {
        const a = new T.CylinderGeometry(2.2, 2.9, 3.2, 7); jitter(a, 0.08); const b = new T.CylinderGeometry(1.7, 2.1, 2.4, 7); jitter(b, 0.08);
        return kit([[a, nc(0xd9894f), M(0, 1.6, 0)], [new T.CylinderGeometry(2.25, 2.25, 0.35, 7), nc(0xc06f3c), M(0, 2.2, 0)], [b, nc(0xe8a066), M(0.3, 4.4, 0.1)], [new T.CylinderGeometry(1.75, 1.75, 0.3, 7), nc(0xc97a45), M(0.3, 5.0, 0.1)]], 0.1);
      }),
      lantern: once('lantern', () => kit([[new T.CylinderGeometry(0.05, 0.06, 1.5, 6), nc(0x6b4a2a), M(0, 0.75, 0)], [new T.BoxGeometry(0.34, 0.06, 0.34), nc(0x6b4a2a), M(0, 1.52, 0)], [new T.CylinderGeometry(0.14, 0.14, 0.32, 8), nc(0xff6b6b), M(0, 1.72, 0)], [new T.ConeGeometry(0.24, 0.16, 4), nc(0x6b4a2a), M(0, 1.95, 0, 1, 1, 1, Math.PI / 4)]], 0.04)),
      box: once('box', () => kit([[new T.BoxGeometry(1, 1, 1), 0xffffff, M(0, 0.5, 0)]], 0.025)),
      column: once('col', () => kit([[new T.CylinderGeometry(0.32, 0.36, 1, 10), nc(0xf1ece0), M(0, 0.5, 0)]], 0.03)),
      container: once('cont', () => kit([[new T.BoxGeometry(2.4, 1.1, 1.1), 0xffffff, M(0, 0.55, 0)], [new T.BoxGeometry(0.06, 0.9, 0.9), 0xd6d6d6, M(1.21, 0.55, 0)]], 0.035))
    };
  }

  /* ---------- placement helpers ---------- */
  const rectD = (x, z, r) => Math.hypot(Math.max(r[0] - x, 0, x - r[2]), Math.max(r[1] - z, 0, z - r[3]));
  function exclusions(c) {
    const b = new T.Box3();
    c.L.root.children.forEach(ch => {
      if (ch.userData.ground) return;
      b.setFromObject(ch); if (b.isEmpty()) return;
      const sx = b.max.x - b.min.x, sz = b.max.z - b.min.z, sy = b.max.y - b.min.y;
      if (Math.max(sx, sz) > 24 || sy < 0.32) return;
      c.ex.push([b.min.x - 1, b.min.z - 1, b.max.x + 1, b.max.z + 1]);
    });
  }
  function placer(c, isl) {
    c.free = (x, z, rad) => {
      const dx = x - isl.cx, dz = z - isl.cz;
      if (Math.hypot(dx, dz) > isl.rim(Math.atan2(dz, dx)) - rad - 0.6) return false;
      for (const r of c.ex) if (rectD(x, z, r) < rad) return false;
      for (const o of c.occ) if (Math.hypot(x - o.x, z - o.z) < rad + o.r) return false;
      if (c.roadD && c.roadD(x, z) < 1.4 + rad) return false;
      if (c.waterD && c.waterD(x, z) < rad + 0.3) return false;
      return true;
    };
    c.spot = (rad, tMin, tMax, tries, keep) => {
      for (let k = 0; k < (tries || 60); k++) {
        const th = c.rnd() * TAU, t = Math.sqrt((tMin || 0) ** 2 + c.rnd() * ((tMax ?? 0.97) ** 2 - (tMin || 0) ** 2));
        const d = isl.rim(th) * t, x = isl.cx + Math.cos(th) * d, z = isl.cz + Math.sin(th) * d;
        if (c.free(x, z, rad)) { if (keep !== false) c.occ.push({ x, z, r: rad }); return { x, z, y: isl.height(x, z) }; }
      }
      return null;
    };
  }
  function rrect(hx, hz, rc, step) {
    const pts = [], ax = hx - rc, az = hz - rc;
    const seg = (x0, z0, x1, z1) => { const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, z1 - z0) / step)); for (let i = 0; i < n; i++) pts.push([x0 + (x1 - x0) * i / n, z0 + (z1 - z0) * i / n]); };
    const arc = (cx, cz, a0) => { for (let i = 0; i < 8; i++) { const a = a0 + i / 8 * Math.PI / 2; pts.push([cx + Math.cos(a) * rc, cz + Math.sin(a) * rc]); } };
    seg(hx, -az, hx, az); arc(ax, az, 0); seg(ax, hz, -ax, hz); arc(-ax, az, Math.PI / 2); seg(-hx, az, -hx, -az); arc(-ax, -az, Math.PI); seg(-ax, -hz, ax, -hz); arc(ax, -az, 1.5 * Math.PI);
    return pts;
  }
  function offsetPath(pts, d, closed) {
    const n = pts.length;
    return pts.map((p, i) => { const a = pts[closed ? (i - 1 + n) % n : Math.max(0, i - 1)], b = pts[closed ? (i + 1) % n : Math.min(n - 1, i + 1)]; const tx = b[0] - a[0], tz = b[1] - a[1], l = Math.hypot(tx, tz) || 1; return [p[0] - tz / l * d, p[1] + tx / l * d]; });
  }
  function ribbon(pts, w, y, closed, uv) {
    const n = pts.length, Lf = offsetPath(pts, w / 2, closed), Rt = offsetPath(pts, -w / 2, closed), pos = [], uvs = [];
    const yv = typeof y === 'function' ? y : () => y;
    let acc = 0;
    for (let i = 0; i < (closed ? n : n - 1); i++) {
      const j = (i + 1) % n, len = Math.hypot(pts[j][0] - pts[i][0], pts[j][1] - pts[i][1]);
      const A = [Lf[i][0], yv(i), Lf[i][1]], B = [Lf[j][0], yv(j), Lf[j][1]], C = [Rt[j][0], yv(j), Rt[j][1]], D = [Rt[i][0], yv(i), Rt[i][1]];
      const up = (p, q, r) => ((q[2] - p[2]) * (r[0] - p[0]) - (q[0] - p[0]) * (r[2] - p[2])) >= 0;
      const tri = (p, q, r, tp, tq, tr) => { if (up(p, q, r)) { pos.push(...p, ...q, ...r); uvs.push(...tp, ...tq, ...tr); } else { pos.push(...p, ...r, ...q); uvs.push(...tp, ...tr, ...tq); } };
      tri(A, B, C, [0, acc], [0, acc + len], [1, acc + len]); tri(A, C, D, [0, acc], [1, acc + len], [1, acc]);
      acc += len;
    }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); if (uv) g.setAttribute('uv', new T.Float32BufferAttribute(uvs, 2)); g.computeVertexNormals();
    return g;
  }
  function mover(pts, closed) {
    const n = pts.length, cum = [0];
    for (let i = 1; i <= (closed ? n : n - 1); i++) { const a = pts[i - 1], b = pts[i % n]; cum.push(cum[i - 1] + Math.hypot(b[0] - a[0], b[1] - a[1])); }
    const total = cum[cum.length - 1]; let last = 0;
    return {
      total, at(s, out) {
        s = ((s % total) + total) % total;
        if (cum[last] > s) last = 0;
        while (last < cum.length - 2 && cum[last + 1] < s) last++;
        const a = pts[last], b = pts[(last + 1) % n], k = (s - cum[last]) / ((cum[last + 1] - cum[last]) || 1);
        out.x = a[0] + (b[0] - a[0]) * k; out.z = a[1] + (b[1] - a[1]) * k; out.h = Math.atan2(b[0] - a[0], b[1] - a[1]); return out;
      }
    };
  }
  const segD = (x, z, a, b) => { const vx = b[0] - a[0], vz = b[1] - a[1], l2 = vx * vx + vz * vz || 1; const t = Math.max(0, Math.min(1, ((x - a[0]) * vx + (z - a[1]) * vz) / l2)); return Math.hypot(x - a[0] - vx * t, z - a[1] - vz * t); };
  const polyD = (x, z, pts) => { let m = Infinity; for (let i = 0; i < pts.length - 1; i++) m = Math.min(m, segD(x, z, pts[i], pts[i + 1])); return m; };

  /* ---------- water ---------- */
  function waterMat(c) { return c.toon(c.dark ? 0x2f5aa8 : 0x48b6ff, { emissive: new T.Color(c.dark ? 0x0d1d44 : 0x0e3d66), emissiveIntensity: 0.35 }); }
  function blob(R, n, rnd) { const pts = []; for (let i = 0; i < n; i++) { const a = i / n * TAU; const r = R * (0.88 + rnd() * 0.2); pts.push([Math.cos(a) * r, Math.sin(a) * r]); } return pts; }
  function fan(pts, y, k) { const pos = []; for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length]; pos.push(0, y, 0, b[0] * k, y, b[1] * k, a[0] * k, y, a[1] * k); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); return g; }
  function pool(c, x, z, R, Y, opt) {
    opt = opt || {};
    const shape = blob(R, 22, c.rnd), grp = c.add(new T.Group()); grp.position.set(x, 0, z);
    c.add(new T.Mesh(fan(shape, Y + 0.03, 1.13), c.toon(c.nc(opt.ice ? 0xffffff : 0xf0d9a0))), grp);
    c.add(new T.Mesh(fan(shape, Y + 0.07, 1), opt.ice ? c.toon(c.nc(0xc9ecff), { emissive: new T.Color(c.dark ? 0x10204a : 0x7fc8f0), emissiveIntensity: 0.25 }) : waterMat(c)), grp);
    if (!opt.ice) ripples(c, grp, R * 0.7, Y + 0.09, 3);
    // stones around the edge
    shape.forEach((p, i) => { if (i % 2 || c.rnd() < 0.35) return; const k = 1.13 + c.rnd() * 0.05; c.bag('rock', c.rockKit).push({ x: x + p[0] * k, y: Y - 0.12, z: z + p[1] * k, ry: c.rnd() * 6, s: 0.35 + c.rnd() * 0.35, b: 0.95 + c.rnd() * 0.15 }); });
    return grp;
  }
  function ripples(c, parent, R, y, n) {
    const g = new T.RingGeometry(0.86, 1, 28); g.rotateX(-Math.PI / 2);
    for (let i = 0; i < n; i++) {
      const m = c.add(new T.Mesh(g, new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false })), parent);
      const ph = i / n, cx = (c.rnd() - 0.5) * R, cz = (c.rnd() - 0.5) * R, sp = 0.22 + c.rnd() * 0.08;
      m.position.set(cx, y, cz);
      c.tick((dt, t) => { const k = (t * sp + ph) % 1; m.scale.setScalar(0.2 + k * R * 0.6); m.material.opacity = (1 - k) * (c.dark ? 0.35 : 0.6); });
    }
  }
  function ducks(c, x, z, R, Y, n) {
    for (let i = 0; i < n; i++) {
      const d = c.mesh(c.K.duck(i ? 0xffd23f : 0xffffff), null, x, Y, z), r = R * (0.3 + c.rnd() * 0.3), sp = (0.18 + c.rnd() * 0.12) * (c.rnd() < 0.5 ? 1 : -1), ph = c.rnd() * 6;
      c.tick((dt, t) => { const a = t * sp + ph; d.position.set(x + Math.cos(a) * r, Y + 0.02 + Math.sin(t * 2 + ph) * 0.03, z + Math.sin(a) * r); d.rotation.y = Math.atan2(-Math.sin(a) * sp, Math.cos(a) * sp); });
    }
  }
  function stripeTex(c) {
    const t = tex(64, 256, (x, w, h) => {
      const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, c.dark ? '#5d86d6' : '#9fe0ff'); g.addColorStop(1, c.dark ? '#3e63b5' : '#5cc3ff'); x.fillStyle = g; x.fillRect(0, 0, w, h);
      x.strokeStyle = 'rgba(255,255,255,.75)'; x.lineCap = 'round';
      for (let i = 0; i < 26; i++) { const px = Math.random() * w, py = Math.random() * h, l = 20 + Math.random() * 60; x.lineWidth = 2 + Math.random() * 4; x.beginPath(); x.moveTo(px, py); x.lineTo(px, py + l); x.stroke(); }
    });
    t.wrapS = t.wrapT = T.RepeatWrapping; return t;
  }

  /* ---------- life & weather ---------- */
  function birds(c, n, rMin, rMax, yMin, yMax) {
    const wingG = new T.BoxGeometry(0.75, 0.03, 0.26); wingG.translate(0.37, 0, 0);
    const bodyG = new T.IcosahedronGeometry(0.14, 0); bodyG.scale(1, 0.8, 1.9);
    const m = c.toon(0x2e3248);
    for (let i = 0; i < n; i++) {
      const g = c.add(new T.Group()), b = c.add(new T.Mesh(bodyG, m), g);
      const wl = c.add(new T.Mesh(wingG, m), g), wr = c.add(new T.Mesh(wingG, m), g); wl.rotation.y = Math.PI;
      const r = c.r(rMin, rMax), y = c.r(yMin, yMax), sp = c.r(0.22, 0.38) * (i % 2 ? 1 : -1), ph = c.rnd() * TAU, ox = c.r(-4, 4), oz = c.r(-4, 4);
      b.raycast = noop;
      c.tick((dt, t) => {
        const a = t * sp + ph; g.position.set(ox + Math.cos(a) * r, y + Math.sin(t * 0.7 + ph) * 0.8, oz + Math.sin(a) * r);
        g.rotation.y = Math.atan2(-Math.sin(a) * sp, Math.cos(a) * sp);
        const f = Math.sin(t * 9 + ph) * 0.55; wr.rotation.z = f; wl.rotation.z = -f;
      });
    }
  }
  function butterflies(c, isl, n) {
    const wg = new T.CircleGeometry(0.16, 8); wg.translate(0.14, 0, 0);
    for (let i = 0; i < n; i++) {
      const p = c.spot(0.3, 0.3, 0.9, 40, false); if (!p) continue;
      const g = c.add(new T.Group()), m = new T.MeshBasicMaterial({ color: c.pick([0xff5fa2, 0xffd23f, 0x8b5cf6, 0x2fd3ff, 0xff8a1f]), side: T.DoubleSide });
      const wl = c.add(new T.Mesh(wg, m), g), wr = c.add(new T.Mesh(wg, m), g); wl.rotation.y = Math.PI; wl.rotation.x = wr.rotation.x = -Math.PI / 2;
      const ph = c.rnd() * TAU, base = p.y + 0.8;
      c.tick((dt, t) => {
        g.position.set(p.x + Math.sin(t * 0.5 + ph) * 2.2, base + Math.sin(t * 1.7 + ph) * 0.4, p.z + Math.sin(t * 0.37 + ph * 2) * 2.2);
        g.rotation.y = t * 0.6 + ph; const f = Math.sin(t * 14 + ph) * 1.1; wr.rotation.z = f; wl.rotation.z = -f;
      });
    }
  }
  function points(c, n, size, hex, op, init) {
    const P = new Float32Array(n * 3); for (let i = 0; i < n; i++) init(i, P);
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3));
    const pts = c.add(new T.Points(g, new T.PointsMaterial({ size, map: c.glowTex(), color: hex, transparent: true, opacity: op, depthWrite: false, blending: hex === 0xffffff ? T.NormalBlending : T.AdditiveBlending })));
    pts.frustumCulled = false; return pts;
  }
  function fireflies(c, isl, n) {
    const seeds = []; for (let i = 0; i < n; i++) { const p = c.spot(0.1, 0.35, 0.95, 30, false); seeds.push(p || { x: 0, y: 0, z: 0 }); }
    const sets = [0, 1].map(k => points(c, Math.ceil(n / 2), 0.7, 0xd9ff6b, 0.9, (i, P) => { const s = seeds[i * 2 + k] || seeds[0]; P.set([s.x, s.y + 1, s.z], i * 3); }));
    c.tick((dt, t) => sets.forEach((pts, k) => {
      pts.material.opacity = 0.35 + 0.6 * Math.abs(Math.sin(t * 1.3 + k * 1.6));
      const P = pts.geometry.attributes.position;
      for (let i = 0; i < P.count; i++) { const s = seeds[i * 2 + k] || seeds[0]; P.setXYZ(i, s.x + Math.sin(t * 0.4 + i) * 0.9, s.y + 0.8 + Math.sin(t * 0.9 + i * 2) * 0.5, s.z + Math.cos(t * 0.35 + i) * 0.9); }
      P.needsUpdate = true;
    }));
  }
  function snowfall(c, isl) {
    const n = 650, R = isl.R * 0.95, sp = new Float32Array(n);
    const pts = points(c, n, 0.28, 0xffffff, 0.9, (i, P) => { const a = c.rnd() * TAU, r = Math.sqrt(c.rnd()) * R; P.set([Math.cos(a) * r, c.rnd() * 24 - 1, Math.sin(a) * r], i * 3); sp[i] = 0.8 + c.rnd() * 1.2; });
    c.tick((dt, t) => {
      const P = pts.geometry.attributes.position;
      for (let i = 0; i < n; i++) { let y = P.getY(i) - dt * sp[i]; if (y < isl.Y0) y += 24; P.setY(i, y); P.setX(i, P.getX(i) + Math.sin(t + i) * dt * 0.2); }
      P.needsUpdate = true;
    });
  }
  function leaves(c, isl, n, cols) {
    const g = new T.OctahedronGeometry(0.14, 0); g.scale(1, 0.15, 0.7);
    const items = [];
    for (let i = 0; i < n; i++) { const p = c.spot(0.1, 0.2, 0.95, 20, false) || { x: 0, y: 0, z: 0 }; items.push({ x: p.x, y: c.r(0, 7), z: p.z, c: c.nc(c.pick(cols || [0xff8a1f, 0xff5a3c, 0xffc531, 0xe0662f])), base: p, sp: c.r(0.5, 0.9) }); }
    const I = c.inst({ geo: g, ol: null }, items, { material: c.mat({ vertexColors: false }) });
    c.tick((dt, t) => {
      items.forEach((it, i) => { it.y -= dt * it.sp; if (it.y < it.base.y + 0.05) it.y = 7 + c.rnd() * 2; it.x = it.base.x + Math.sin(t * 0.8 + i) * 0.8; it.rx = t * 2 + i; it.rz = t * 1.3 + i; setM(it); I.im.setMatrixAt(i, dummy.matrix); });
      I.im.instanceMatrix.needsUpdate = true;
    });
  }
  function clouds(c, R, below) {
    const grp = c.add(new T.Group()), n = c.dark ? 10 : 16;
    for (let v = 0; v < 3; v++) {
      const items = [];
      for (let i = v; i < n; i += 3) {
        const far = i % 2 === 0, a = c.rnd() * TAU, r = far ? c.r(R + 45, R + 120) : c.r(R + 5, R + 30);
        const y = far ? c.r(-22, 26) : (below ? c.r(-15, -5) : c.r(-6, -2));
        items.push({ x: Math.cos(a) * r, y, z: Math.sin(a) * r, ry: c.rnd() * 6, s: far ? c.r(3, 6) : c.r(1.4, 2.8) });
      }
      const I = c.inst(c.K.cloud(v), items, {});
      if (I) { grp.add(I.im); if (I.om) grp.add(I.om); }
    }
    c.tick(dt => { grp.rotation.y += dt * 0.012; });
  }
  function miniIsland(c, x, y, z, r, opt) {
    const g = c.add(new T.Group()); g.position.set(x, y, z);
    const top = new T.CylinderGeometry(r, r * 0.94, 0.5, 9); jitter(top, 0.04);
    const und = new T.ConeGeometry(r * 0.92, r * 1.6, 9); und.rotateX(Math.PI); jitter(und, 0.08);
    const k = kit([[top, c.nc(opt.grass || 0x86d556), M(0, -0.25, 0)], [und, c.nc(0x8d7461), M(0, -0.5 - r * 0.8, 0)]], 0.08);
    c.mesh(k, g, 0, 0, 0);
    const tk = opt.tree; const nT = Math.max(1, Math.round(r / 1.6));
    for (let i = 0; i < nT && tk; i++) { const a = i / nT * TAU + c.rnd(), d = r * 0.5 * c.rnd(); c.mesh(tk(), g, Math.cos(a) * d, 0, Math.sin(a) * d, c.rnd() * 6, c.r(0.7, 1.1)); }
    if (opt.peak) {
      const pk = new T.ConeGeometry(r * 0.75, opt.peak, 8); jitter(pk, 0.05);
      const sc = new T.ConeGeometry(r * 0.75 * 0.36, opt.peak * 0.36, 8);
      c.mesh(kit([[pk, c.nc(0x8b93a7), M(0, opt.peak / 2, 0)], [sc, c.nc(0xffffff), M(0, opt.peak * 0.82 + 0.05, 0, 1.06)]], 0.1), g, 0, 0, 0);
    }
    const ph = c.rnd() * 6; c.tick((dt, t) => { g.position.y = y + Math.sin(t * 0.3 + ph) * 0.5; });
    return g;
  }

  /* ---------- builders for landmarks ---------- */
  function roads(c, isl, p) {
    const hx = c.hx + 3.3, hz = c.hz + 3.3, path = c.roadPath, Y = isl.Y0;
    c.add(new T.Mesh(ribbon(path, 2.9, Y + 0.02, true), c.toon(c.nc(0xd9d6cc))));
    c.add(new T.Mesh(ribbon(path, 2.2, Y + 0.045, true), c.toon(c.nc(0x5b6075))));
    const mv = mover(path, true), o = {}, dash = [];
    for (let s = 0; s < mv.total; s += 1.4) { mv.at(s, o); dash.push({ x: o.x, y: Y + 0.06, z: o.z, ry: o.h, sx: 0.1, sy: 0.02, sz: 0.6, c: c.nc(0xfff4c2) }); }
    c.inst(c.K.box(), dash, { noOutline: true });
    // street lamps on the outside of the road
    const lamps = [], bulbs = [];
    for (let s = 2; s < mv.total; s += 7.5) {
      mv.at(s, o); const ox = Math.sin(o.h + Math.PI / 2), oz = Math.cos(o.h + Math.PI / 2);
      const sgn = (o.x * ox + o.z * oz) > 0 ? 1 : -1, x = o.x + ox * 1.75 * sgn, z = o.z + oz * 1.75 * sgn;
      const ix = -ox * sgn, iz = -oz * sgn, ry = Math.atan2(-iz, ix);
      lamps.push({ x, y: Y, z, ry }); bulbs.push({ x, y: Y, z, ry, c: c.dark ? 0xffe28a : 0xfff8e0 });
      if (c.dark) c.glow(x + Math.cos(ry) * 0.45, Y + 2.2, z - Math.sin(ry) * 0.45, 2.6, 0xffd36b, 0.55);
    }
    c.inst(c.K.lamp(), lamps); c.inst(c.K.bulb(), bulbs, { material: new T.MeshBasicMaterial({ color: 0xffffff }) });
    // traffic
    const lanes = [offsetPath(path, 0.5, true), offsetPath(path, -0.5, true).reverse()].map(l => mover(l, true));
    const fleet = [];
    const cols = [0xff4d6d, 0x2f7bff, 0x17c37b, 0xff8a1f, 0x8b5cf6, 0xfafafa];
    for (let i = 0; i < (p.cars || 0); i++) fleet.push(c.K.car(p.taxi && i === 0 ? 0xffd23f : cols[i % cols.length], p.taxi && i === 0));
    for (let i = 0; i < (p.trucks || 0); i++) fleet.push(c.K.truck(c.pick([0x2f7bff, 0xff4d4d, 0x17c37b])));
    fleet.forEach((k, i) => {
      const m = c.mesh(k, null, 0, Y + 0.05, 0), lane = lanes[i % 2], sp = c.r(2.2, 3.4), off = i * lane.total / fleet.length, q = {};
      if (c.dark) { const hl = c.glow(0, 0.35, 0.95, 1.4, 0xfff0b0, 0.7); m.add(hl); }
      c.tick((dt, t) => { lane.at(off + t * sp, q); m.position.x = q.x; m.position.z = q.z; m.rotation.y = q.h; });
    });
  }
  function houses(c, isl, n) {
    const bodies = [0xfff1d6, 0xffd6e8, 0xd6ecff, 0xe6ffd6, 0xffe6b3], roofs = [0xff5a5f, 0x3d7bd9, 0x8b5cf6, 0x2fa37a, 0xff8a1f];
    const wins = [];
    for (let i = 0; i < n; i++) {
      const p = c.spot(1.8, 0.45, 0.93); if (!p) continue;
      const ry = Math.atan2(-(p.x - isl.cx), -(p.z - isl.cz)), s = c.r(0.85, 1.1), cs = Math.cos(ry), sn = Math.sin(ry);
      c.bag('house' + (i % 5), () => c.K.house(bodies[i % 5], roofs[(i + 2) % 5])).push({ x: p.x, y: p.y - 0.05, z: p.z, ry, s });
      [[-0.6, 0.95, 0.92, 0], [0.6, 0.95, 0.92, 0], [1.01, 0.9, 0, Math.PI / 2], [-1.01, 0.9, 0, Math.PI / 2]].forEach(([ox, oy, oz, rr]) => {
        wins.push({ x: p.x + (ox * cs + oz * sn) * s, y: p.y - 0.05 + oy * s, z: p.z + (-ox * sn + oz * cs) * s, ry: ry + rr, sx: 0.42 * s, sy: 0.4 * s, sz: 0.05, c: c.dark ? (c.rnd() < 0.75 ? 0xffd76a : 0x2b3560) : 0xbfe6ff });
      });
      c.shadow(p.x, p.y, p.z, 1.7 * s);
    }
    c.inst(c.K.win(), wins, { material: new T.MeshBasicMaterial({ color: 0xffffff }) });
  }
  function towers(c, isl, n) {
    const bodies = [0x9ec9ff, 0xc7d2e8, 0xa7e3d8, 0xf2d7a8, 0xd9c2f0, 0xbfe2ff], wins = [];
    for (let i = 0; i < n; i++) {
      const w = c.r(1.6, 2.6), d = c.r(1.6, 2.4); let h = c.r(4.5, 9);
      const p = c.spot(Math.max(w, d) / 2 + 0.9, 0.62, 0.93); if (!p) continue;
      if (p.z > isl.cz + 2) h *= 0.55; // keep the camera side low so towers never hide the model
      const ry = Math.atan2(-(p.x - isl.cx), -(p.z - isl.cz)), y = p.y - 0.1, body = bodies[i % bodies.length];
      c.mesh(kit([[new T.BoxGeometry(w, h, d), c.nc(body), M(0, h / 2, 0)], [new T.BoxGeometry(w * 0.4, 0.45, d * 0.4), c.nc(shadeHex(body, 0.8)), M(0, h + 0.22, 0)], ...(i % 3 === 0 ? [[new T.CylinderGeometry(0.04, 0.04, 1.4, 4), c.nc(0x5b6075), M(w * 0.15, h + 1.1, 0)]] : [])], 0.05), null, p.x, y, p.z, ry);
      const cs = Math.cos(ry), sn = Math.sin(ry);
      const face = (fw, ox, oz, rr) => {
        const cols = Math.max(1, Math.floor(fw / 0.55)), rows = Math.floor((h - 0.6) / 0.7);
        for (let rI = 0; rI < rows; rI++) for (let k = 0; k < cols; k++) {
          const lx = (k - (cols - 1) / 2) * (fw / cols), lyy = 0.6 + rI * 0.7;
          const lox = ox !== 0 ? ox : lx, loz = oz !== 0 ? oz : lx;
          const lit = c.dark ? (c.rnd() < 0.55 ? 0xffd76a : 0x26305a) : (c.rnd() < 0.2 ? 0xe8f6ff : 0x7fb6e8);
          wins.push({ x: p.x + lox * cs + loz * sn, y: y + lyy, z: p.z - lox * sn + loz * cs, ry: ry + rr, sx: fw / cols * 0.55, sy: 0.36, sz: 0.04, c: lit });
        }
      };
      face(w, 0, d / 2 + 0.02, 0); face(w, 0, -d / 2 - 0.02, 0); face(d, w / 2 + 0.02, 0, Math.PI / 2); face(d, -w / 2 - 0.02, 0, Math.PI / 2);
      c.shadow(p.x, p.y, p.z, Math.max(w, d) * 0.8);
    }
    c.inst(c.K.win(), wins, { material: new T.MeshBasicMaterial({ color: 0xffffff }) });
  }
  function farm(c, isl, p) {
    const b = c.spot(3.4, 0.55, 0.9); if (b) {
      const ry = Math.atan2(-(b.x - isl.cx), -(b.z - isl.cz));
      const k = kit([[new T.BoxGeometry(3.2, 2.2, 2.6), c.nc(0xd94a3d), M(0, 1.1, 0)], [prism(3.6, 1.3, 2.9), c.nc(0x7a3b33), M(0, 2.2, 0)], [new T.BoxGeometry(1.3, 1.5, 0.06), c.nc(0xa8352b), M(0, 0.75, 1.31)],
        [new T.BoxGeometry(1.9, 0.1, 0.05), c.nc(0xffffff), M(0, 0.75, 1.35, 1, 1, 1, 0, 0, 0.86)], [new T.BoxGeometry(1.9, 0.1, 0.05), c.nc(0xffffff), M(0, 0.75, 1.35, 1, 1, 1, 0, 0, -0.86)], [new T.BoxGeometry(0.5, 0.5, 0.05), c.nc(0xffffff), M(0, 2.6, 1.31)],
        [new T.CylinderGeometry(0.75, 0.75, 3.6, 12), c.nc(0xc9d3e0), M(2.6, 1.8, -0.4)], [new T.SphereGeometry(0.76, 12, 6, 0, TAU, 0, Math.PI / 2), c.nc(0x9fb0c7), M(2.6, 3.6, -0.4)]], 0.06);
      c.mesh(k, null, b.x, b.y - 0.05, b.z, ry); c.shadow(b.x, b.y, b.z, 2.6);
      // paddock with sheep and hay
      const pc = c.spot(3.2, 0.4, 0.92); if (pc) {
        const posts = [], rails = [], R = 2.8; let prev = null;
        for (let a = 0; a <= 14; a++) {
          const ang = a / 14 * TAU, x = pc.x + Math.cos(ang) * R, z = pc.z + Math.sin(ang) * R, y = isl.height(x, z);
          const cur = { x, y, z };
          if (a < 14) posts.push({ x, y, z, sx: 0.12, sy: 0.85, sz: 0.12, c: c.nc(0xe8d2b0) });
          if (prev) { const l = Math.hypot(x - prev.x, z - prev.z), ry2 = Math.atan2(-(z - prev.z), x - prev.x); [0.35, 0.65].forEach(h => rails.push({ x: (x + prev.x) / 2, y: (y + prev.y) / 2 + h, z: (z + prev.z) / 2, ry: ry2, sx: l, sy: 0.07, sz: 0.06, c: c.nc(0xe8d2b0) })); }
          prev = cur;
        }
        c.inst(c.K.box(), posts); c.inst(c.K.box(), rails, { noOutline: true });
        for (let i = 0; i < (p.sheep || 0); i++) { const a = c.rnd() * TAU, r = c.rnd() * 1.8, x = pc.x + Math.cos(a) * r, z = pc.z + Math.sin(a) * r; c.bag('sheep', c.K.sheep).push({ x, y: isl.height(x, z) - 0.05, z, ry: c.rnd() * 6, s: c.r(0.8, 1) }); c.shadow(x, isl.height(x, z), z, 0.5); }
      }
      for (let i = 0; i < (p.hay || 0); i++) { const h = c.spot(0.7, 0.4, 0.95); if (h) { c.bag('hay', c.K.hay).push({ x: h.x, y: h.y - 0.05, z: h.z, ry: c.rnd() * 6 }); c.shadow(h.x, h.y, h.z, 0.6); } }
    }
    if (p.windmill) {
      const w = c.spot(1.8, 0.6, 0.92); if (w) {
        const ry = Math.atan2(-(w.x - isl.cx), -(w.z - isl.cz));
        const g = c.add(new T.Group()); g.position.set(w.x, w.y - 0.05, w.z); g.rotation.y = ry;
        c.mesh(kit([[new T.CylinderGeometry(0.85, 1.25, 3.4, 8), c.nc(0xf3e3c3), M(0, 1.7, 0)], [new T.ConeGeometry(1.1, 1.1, 8), c.nc(0xa8563b), M(0, 3.95, 0)], [new T.BoxGeometry(0.5, 0.9, 0.08), c.nc(0x8a5a35), M(0, 0.45, 1.18, 1, 1, 1, 0, -0.12)], [new T.BoxGeometry(0.35, 0.35, 0.06), c.nc(0x7fc8ff), M(0, 2.2, 0.98, 1, 1, 1, 0, -0.1)]], 0.06), g, 0, 0, 0);
        const sails = c.add(new T.Group(), g); sails.position.set(0, 3.45, 1.12);
        const sp = [[new T.CylinderGeometry(0.14, 0.14, 0.3, 8), c.nc(0x8a5a35), M(0, 0, 0, 1, 1, 1, 0, Math.PI / 2)]];
        for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; sp.push([new T.BoxGeometry(0.55, 2.3, 0.05), c.nc(0xfff8ec), M(-Math.sin(a) * 1.3, Math.cos(a) * 1.3, 0.08, 1, 1, 1, 0, 0, a)]); }
        c.mesh(kit(sp, 0.04), sails, 0, 0, 0);
        c.tick(dt => { sails.rotation.z += dt * 0.7; });
        c.shadow(w.x, w.y, w.z, 1.5);
      }
    }
  }
  function turbines(c, isl, n) {
    const wind = c.rnd() * TAU;
    for (let i = 0; i < n; i++) {
      const p = c.spot(1.4, 0.7, 0.93); if (!p) continue;
      const g = c.add(new T.Group()); g.position.set(p.x, p.y - 0.05, p.z); g.rotation.y = wind;
      c.mesh(kit([[new T.CylinderGeometry(0.12, 0.24, 6.6, 8), c.nc(0xf7f8fb), M(0, 3.3, 0)], [new T.BoxGeometry(0.5, 0.45, 1.1), c.nc(0xf7f8fb), M(0, 6.7, 0)]], 0.04), g, 0, 0, 0);
      const rot = c.add(new T.Group(), g); rot.position.set(0, 6.7, 0.62);
      const bl = [[new T.IcosahedronGeometry(0.2, 0), c.nc(0xff5fa2), M(0, 0, 0.05)]];
      for (let k = 0; k < 3; k++) { const a = k * TAU / 3; bl.push([new T.BoxGeometry(0.17, 2.8, 0.05), c.nc(0xffffff), M(-Math.sin(a) * 1.45, Math.cos(a) * 1.45, 0, 1, 1, 1, 0, 0, a)]); }
      c.mesh(kit(bl, 0.03), rot, 0, 0, 0);
      const sp = c.r(0.9, 1.4); c.tick(dt => { rot.rotation.z += dt * sp; });
      c.shadow(p.x, p.y, p.z, 0.8);
      if (c.dark) { const red = c.glow(0, 7.0, 0, 0.9, 0xff4d4d, 0.9); g.add(red); c.tick((dt, t) => { red.material.opacity = Math.sin(t * 2 + i) > 0.3 ? 0.9 : 0.1; }); }
    }
  }
  function industry(c, isl, p) {
    const cols = [0xff4d4d, 0x2f7bff, 0xff8a1f, 0x17c37b, 0xffd23f, 0x8b5cf6, 0x00b8d9];
    for (let y = 0; y < (p.yards || 0); y++) {
      const s = c.spot(3.8, 0.45, 0.88); if (!s) continue;
      const ry = c.rnd() < 0.5 ? 0 : Math.PI / 2, cs = Math.cos(ry), sn = Math.sin(ry);
      for (let a = 0; a < 2; a++) for (let b = 0; b < 3; b++) {
        const lx = (a - 0.5) * 2.7, lz = (b - 1) * 1.3, x = s.x + lx * cs + lz * sn, z = s.z - lx * sn + lz * cs, hgt = 1 + Math.floor(c.rnd() * 3);
        for (let k = 0; k < hgt; k++) c.bag('cont', c.K.container).push({ x, y: s.y - 0.05 + k * 1.12, z, ry, c: c.nc(c.pick(cols)) });
      }
      c.shadow(s.x, s.y, s.z, 3.4);
    }
    for (let i = 0; i < (p.sheds || 0); i++) {
      const s = c.spot(2.4, 0.5, 0.9); if (!s) continue;
      const ry = Math.atan2(-(s.x - isl.cx), -(s.z - isl.cz)), body = c.pick([0xc7d2e8, 0xa7c4e0, 0xe0e4ec]);
      c.mesh(kit([[new T.BoxGeometry(3.2, 1.6, 2.4), c.nc(body), M(0, 0.8, 0)], [prism(3.5, 0.7, 2.6), c.nc(0x5b6075), M(0, 1.6, 0, 1, 1, 1, Math.PI / 2)], [new T.BoxGeometry(1.4, 1.2, 0.06), c.nc(shadeHex(body, 0.75)), M(0, 0.6, 1.22)]], 0.05), null, s.x, s.y - 0.05, s.z, ry);
      c.shadow(s.x, s.y, s.z, 2.2);
    }
    for (let i = 0; i < (p.chimneys || 0); i++) {
      const s = c.spot(1.4, 0.6, 0.9); if (!s) continue;
      const parts = [[new T.BoxGeometry(1.3, 0.6, 1.3), c.nc(0x8a8f9e), M(0, 0.3, 0)]];
      for (let k = 0; k < 6; k++) parts.push([new T.CylinderGeometry(0.5 - (k + 1) * 0.02, 0.5 - k * 0.02, 1.05, 12), c.nc(k % 2 ? 0xffffff : 0xff4d4d), M(0, 0.6 + 0.525 + k * 1.05, 0)]);
      c.mesh(kit(parts, 0.05), null, s.x, s.y - 0.05, s.z);
      const top = s.y + 6.9, puffG = new T.IcosahedronGeometry(0.45, 1), pm = c.toon(c.dark ? 0x6a7090 : 0xeef1f6);
      for (let k = 0; k < 7; k++) {
        const pf = c.add(new T.Mesh(puffG, pm)), ph = k / 7;
        c.tick((dt, t) => { const q = (t * 0.12 + ph) % 1; pf.position.set(s.x + q * 2.2 + Math.sin(t + k) * 0.2, top + q * 5, s.z + q * 0.8); pf.scale.setScalar(0.5 + q * 2.2 * (1 - q * 0.6)); });
      }
      c.shadow(s.x, s.y, s.z, 1);
    }
    if (p.crane) {
      const s = c.spot(1.6, 0.6, 0.9); if (s) {
        c.mesh(kit([[new T.BoxGeometry(1.2, 0.5, 1.2), c.nc(0x8a8f9e), M(0, 0.25, 0)], [new T.BoxGeometry(0.4, 8.4, 0.4), c.nc(0xffd23f), M(0, 4.6, 0)]], 0.04), null, s.x, s.y - 0.05, s.z);
        const jib = c.add(new T.Group()); jib.position.set(s.x, s.y + 8.8, s.z);
        c.mesh(kit([[new T.BoxGeometry(7.5, 0.3, 0.3), c.nc(0xffd23f), M(2.6, 0, 0)], [new T.BoxGeometry(2.4, 0.3, 0.3), c.nc(0xffd23f), M(-1.6, 0, 0)], [new T.BoxGeometry(0.8, 0.7, 0.6), c.nc(0x8a8f9e), M(-2.6, -0.1, 0)],
          [new T.BoxGeometry(0.7, 0.6, 0.6), c.nc(0x2f7bff), M(0.4, -0.5, 0)], [new T.CylinderGeometry(0.02, 0.02, 3.2, 4), 0x24243a, M(5.2, -1.6, 0)], [new T.BoxGeometry(0.3, 0.35, 0.3), c.nc(0xff4d4d), M(5.2, -3.3, 0)]], 0.04), jib, 0, 0, 0);
        c.tick((dt, t) => { jib.rotation.y = Math.sin(t * 0.15) * 1.2; });
      }
    }
  }
  function watchtower(c, isl) {
    const s = c.spot(1.6, 0.55, 0.9); if (!s) return;
    const p = [];
    [[0.6, 0.6], [-0.6, 0.6], [0.6, -0.6], [-0.6, -0.6]].forEach(([x, z]) => p.push([new T.CylinderGeometry(0.08, 0.11, 4.2, 6), c.nc(0x8a5a35), M(x, 2.1, z, 1, 1, 1, 0, -z * 0.08, x * 0.08)]));
    p.push([new T.BoxGeometry(1.9, 0.15, 1.9), c.nc(0xa77a4b), M(0, 4.2, 0)]);
    [[0.85, 0], [-0.85, 0], [0, 0.85], [0, -0.85]].forEach(([x, z]) => p.push([new T.BoxGeometry(x ? 0.06 : 1.8, 0.5, x ? 1.8 : 0.06), c.nc(0xa77a4b), M(x, 4.55, z)]));
    [[0.8, 0.8], [-0.8, 0.8], [0.8, -0.8], [-0.8, -0.8]].forEach(([x, z]) => p.push([new T.CylinderGeometry(0.05, 0.05, 1.3, 5), c.nc(0x8a5a35), M(x, 4.85, z)]));
    p.push([new T.ConeGeometry(1.5, 1.0, 4), c.nc(0x2fa37a), M(0, 5.95, 0, 1, 1, 1, Math.PI / 4)]);
    c.mesh(kit(p, 0.04), null, s.x, s.y - 0.05, s.z, c.rnd() * 6);
    if (c.dark) c.glow(s.x, s.y + 4.9, s.z, 2.5, 0xffc86b, 0.75);
    c.shadow(s.x, s.y, s.z, 1.4);
  }
  function ruins(c, isl, n) {
    for (let r = 0; r < n; r++) {
      const s = c.spot(3, 0.5, 0.9); if (!s) continue;
      const ry = c.rnd() * TAU, cs = Math.cos(ry), sn = Math.sin(ry);
      c.bag('slab', c.K.box).push({ x: s.x, y: s.y - 0.08, z: s.z, ry, sx: 4.6, sy: 0.25, sz: 3.2, c: c.nc(0xe6dfcf) });
      [[-1.7, -1.1], [-0.55, -1.1], [0.6, -1.1], [1.7, -1.1], [-1.7, 1.1], [1.7, 1.1]].forEach(([lx, lz], i) => {
        if (c.rnd() < 0.2) return;
        const h = c.rnd() < 0.45 ? 2.6 : c.r(0.6, 1.8), x = s.x + lx * cs + lz * sn, z = s.z - lx * sn + lz * cs;
        c.bag('col', c.K.column).push({ x, y: s.y + 0.15, z, sy: h });
        if (h > 2.4) c.bag('cap', c.K.box).push({ x, y: s.y + 0.15 + h, z, ry, sx: 0.9, sy: 0.22, sz: 0.9, c: c.nc(0xf1ece0) });
      });
      const fx = s.x + c.r(-3, 3), fz = s.z + c.r(-3, 3);
      if (c.free(fx, fz, 0.8)) c.bag('fallen', c.K.column).push({ x: fx, y: isl.height(fx, fz) + 0.3, z: fz, sy: 1.6, rz: Math.PI / 2, ry: c.rnd() * 6 });
    }
  }

  /* ---------- presets ---------- */
  function land(c, p) {
    const L = c.L;
    exclusions(c);
    let hx, hz;
    if (L.groundWD) { hx = L.groundWD[0] / 2; hz = L.groundWD[1] / 2; c.ex.push([-hx - 1.6, -hz - 1.6, hx + 1.6, hz + 1.6]); }
    else { const b = new T.Box3(); c.ex.forEach(r => { b.expandByPoint(new T.Vector3(r[0], 0, r[1])); b.expandByPoint(new T.Vector3(r[2], 0, r[3])); }); hx = Math.max(6, -b.min.x, b.max.x); hz = Math.max(6, -b.min.z, b.max.z); }
    c.hx = hx; c.hz = hz;
    const R = Math.hypot(hx, hz) + (p.road ? 12 : 9), k = Math.min(1.9, Math.max(0.8, (R / 26) ** 2));
    const flats = [];
    if (p.road) {
      const rx = hx + 3.3, rz = hz + 3.3, rc = 3.2;
      c.roadPath = rrect(rx, rz, rc, 0.6);
      c.roadD = (x, z) => { const qx = Math.abs(x) - (rx - rc), qz = Math.abs(z) - (rz - rc); return Math.abs(Math.hypot(Math.max(qx, 0), Math.max(qz, 0)) + Math.min(Math.max(qx, qz), 0) - rc); };
    }
    // provisional island shape for planning water (same seed draws as the real one)
    const seedState = c.rnd, planSeed = Math.floor(c.rnd() * 1e9), planR = rng(planSeed);
    c.rnd = planR;
    const plan = { cx: 0, cz: 0, Y0: -0.32, height: () => -0.32 };
    const a1 = planR() * 6, a2 = planR() * 6, a3 = planR() * 6;
    plan.rim = th => R * (1 + 0.05 * Math.sin(5 * th + a1) + 0.035 * Math.sin(11 * th + a2) + 0.018 * Math.sin(19 * th + a3));
    c.rnd = seedState;
    placer(c, plan);
    const waters = [];
    if (p.lake) {
      for (let tryA = 0; tryA < 14; tryA++) {
        const th = -Math.PI / 2 + (c.rnd() - 0.5) * 2.4, cs = Math.cos(th), sn = Math.sin(th);
        const edge = Math.min((hx + 1.6) / Math.max(1e-3, Math.abs(cs)), (hz + 1.6) / Math.max(1e-3, Math.abs(sn))), rim = plan.rim(th);
        const lr = Math.min(6.5, (rim - edge) / 2 - 1.4); if (lr < 2.6) continue;
        const d = (edge + rim) / 2 - 0.4, x = cs * d, z = sn * d;
        if (!c.free(x, z, lr + 0.6)) continue;
        c.occ.push({ x, z, r: lr + 0.9 });
        const side = c.rnd() < 0.5 ? 1 : -1, ang = th + side * 0.45, river = [];
        for (let s = lr * 0.7; ; s += 0.8) { const px = x + Math.cos(ang) * s + Math.cos(ang + Math.PI / 2) * Math.sin(s * 0.45) * 0.9, pz = z + Math.sin(ang) * s + Math.sin(ang + Math.PI / 2) * Math.sin(s * 0.45) * 0.9; const rr = plan.rim(Math.atan2(pz, px)); river.push([px, pz]); if (Math.hypot(px, pz) > rr - 0.15 || s > 40) break; }
        waters.push({ x, z, r: lr, river }); break;
      }
    }
    if (p.pond && !waters.length) { const s = c.spot(4.2, 0.1, 0.85); if (s) waters.push({ x: s.x, z: s.z, r: c.r(2.3, 3.1) }); }
    c.waterD = waters.length ? (x, z) => Math.min(...waters.map(w => Math.min(Math.hypot(x - w.x, z - w.z) - w.r * 1.15, w.river ? polyD(x, z, w.river) - 1.1 : Infinity))) : null;
    const flatFn = (x, z) => {
      let m = Infinity;
      for (const r of c.ex) m = Math.min(m, rectD(x, z, r));
      if (c.roadD) m = Math.min(m, c.roadD(x, z) - 1.6);
      if (c.waterD) m = Math.min(m, c.waterD(x, z) - 1.2);
      return m;
    };
    c.rnd = rng(planSeed); // same seed -> the real island gets exactly the planned rim
    const isl = island(c, 0, 0, R, p.hills ?? 2.4, p.grass, flatFn);
    c.rnd = seedState;
    c.isl = isl; placer(c, isl);
    // water
    waters.forEach(w => {
      pool(c, w.x, w.z, w.r, isl.Y0, { ice: p.ice });
      if (!p.ice && p.ducks) ducks(c, w.x, w.z, w.r, isl.Y0 + 0.07, p.ducks);
      if (p.oasis) for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + c.r(-0.3, 0.3), r = w.r * c.r(1.25, 1.5), x = w.x + Math.cos(a) * r, z = w.z + Math.sin(a) * r; c.bag('palm', c.K.palm).push({ x, y: isl.Y0, z, ry: c.rnd() * 6, s: c.r(0.7, 0.95) }); c.shadow(x, isl.Y0, z, 0.8); c.occ.push({ x, z, r: 0.8 }); }
      for (let i = 0; i < 10; i++) { const a = c.rnd() * TAU, r = w.r * c.r(1.02, 1.18), x = w.x + Math.cos(a) * r, z = w.z + Math.sin(a) * r; if (!p.ice) c.bag('reed', c.K.reed).push({ x, y: isl.Y0, z, ry: c.rnd() * 6, s: c.r(0.8, 1.2) }); }
      if (!p.ice) for (let i = 0; i < 4; i++) { const a = c.rnd() * TAU, r = w.r * c.r(0.3, 0.8); c.bag('lily', () => kit([[new T.CylinderGeometry(0.32, 0.32, 0.02, 10), c.nc(0x3fae54), M(0, 0, 0)], [new T.IcosahedronGeometry(0.08, 0), c.nc(0xff7ab8), M(0.08, 0.05, 0.05)]], 0)).push({ x: w.x + Math.cos(a) * r, y: isl.Y0 + 0.09, z: w.z + Math.sin(a) * r, ry: c.rnd() * 6 }); }
      if (w.river) {
        const rv = w.river;
        c.add(new T.Mesh(ribbon(rv, 2.3, isl.Y0 + 0.03, false), c.toon(c.nc(0xf0d9a0))));
        c.add(new T.Mesh(ribbon(rv, 1.5, isl.Y0 + 0.07, false), waterMat(c)));
        // waterfall off the edge
        const e = rv[rv.length - 1], e0 = rv[rv.length - 2], dx = e[0] - e0[0], dz = e[1] - e0[1], dl = Math.hypot(dx, dz) || 1, ox = dx / dl, oz = dz / dl;
        const fall = [], tw = 1.5;
        for (let k = 0; k <= 14; k++) { const s = k / 14; fall.push([e[0] + ox * (0.2 + 1.1 * Math.sqrt(s)), isl.Y0 + 0.07 - 15 * Math.pow(s, 1.5), e[1] + oz * (0.2 + 1.1 * Math.sqrt(s))]); }
        const pos = [], uv = [], px = -oz * tw / 2, pz = ox * tw / 2;
        for (let k = 0; k < fall.length - 1; k++) {
          const a = fall[k], b = fall[k + 1], v0 = k / 14 * 3, v1 = (k + 1) / 14 * 3;
          const A = [a[0] + px, a[1], a[2] + pz], B = [a[0] - px, a[1], a[2] - pz], C = [b[0] - px, b[1], b[2] - pz], D = [b[0] + px, b[1], b[2] + pz];
          pos.push(...A, ...B, ...C, ...A, ...C, ...D); uv.push(0, v0, 1, v0, 1, v1, 0, v0, 1, v1, 0, v1);
        }
        const fg = new T.BufferGeometry(); fg.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); fg.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
        const st = stripeTex(c), fm = new T.MeshBasicMaterial({ map: st, transparent: true, opacity: 0.93, side: T.DoubleSide, depthWrite: false });
        c.add(new T.Mesh(fg, fm)); c.tick(dt => { st.offset.y += dt * 1.1; });
        const bot = fall[fall.length - 1];
        for (let k = 0; k < 3; k++) { const g = c.glow(bot[0] + (c.rnd() - 0.5), bot[1] + k * 0.6, bot[2] + (c.rnd() - 0.5), 3 + k, 0xffffff, c.dark ? 0.25 : 0.5, true); const ph = c.rnd() * 6; c.tick((dt, t) => { g.material.opacity = (c.dark ? 0.2 : 0.4) + Math.sin(t * 2 + ph) * 0.12; }); }
        const top = c.add(new T.Mesh(new T.IcosahedronGeometry(0.28, 1), c.toon(0xffffff))); top.position.set(e[0] + ox * 0.3, isl.Y0 + 0.12, e[1] + oz * 0.3);
        c.tick((dt, t) => { top.scale.setScalar(0.9 + Math.sin(t * 5) * 0.15); });
      }
    });
    // landmarks
    if (p.road) roads(c, isl, p);
    if (p.barn) farm(c, isl, p);
    if (p.turbines) turbines(c, isl, p.turbines);
    if (p.houses) houses(c, isl, Math.round(p.houses * k));
    if (p.towers) towers(c, isl, Math.round(p.towers * k));
    if (p.yards || p.chimneys) industry(c, isl, p);
    if (p.tower) watchtower(c, isl);
    if (p.ruins) ruins(c, isl, p.ruins);
    if (p.snowmen) for (let i = 0; i < p.snowmen; i++) { const s = c.spot(1, 0.35, 0.9); if (s) { c.bag('snowman', c.K.snowman).push({ x: s.x, y: s.y - 0.1, z: s.z, ry: Math.atan2(-s.x, -s.z) + c.r(-0.4, 0.4) }); c.shadow(s.x, s.y, s.z, 0.7); } }
    // trees
    const tree = (n, key, make, rad, hgt, tMin) => {
      for (let i = 0; i < Math.round(n * k); i++) {
        const s = c.r(0.8, 1.3), q = c.spot(rad * s, tMin ?? 0, 0.96); if (!q) continue;
        const v = typeof key === 'function' ? key() : key;
        c.bag(v, () => make(v)).push({ x: q.x, y: q.y - 0.05, z: q.z, ry: c.rnd() * 6, s, sy: c.r(0.9, 1.15), b: c.r(0.92, 1.06) });
        c.shadow(q.x, q.y, q.z, 0.95 * s * hgt);
      }
    };
    const greens = [0x4cc05e, 0x3fae54, 0x63cf68, 0x8fd14f], aut = [0xff8a1f, 0xff5a3c, 0xffc531, 0xe8662f];
    if (p.round) tree(p.round, () => 'round' + c.pick(greens), v => c.K.round(+v.slice(5)), 0.95, 1);
    if (p.autumn) tree(p.autumn, () => 'round' + c.pick(aut.concat([0x8fd14f])), v => c.K.round(+v.slice(5)), 0.95, 1);
    if (p.pine) tree(p.pine, () => 'pine' + c.pick(p.snowy ? [0x2f9e5b, 0x2a8a52] : [0x2f9e5b, 0x268a4f, 0x3aa865]), v => c.K.pine(+v.slice(4), !!p.snowy), 0.9, 1);
    if (p.cypress) tree(p.cypress, 'cyp', () => c.K.cypress(), 0.55, 0.6);
    if (p.olive) tree(p.olive, 'olive', () => c.K.olive(), 1.1, 1.1);
    const pinks = [0xffa8cf, 0xff8fbf, 0xffc2dc, 0xf59ac4, 0xffffff];
    if (p.blossom) tree(p.blossom, () => 'round' + c.pick(pinks.slice(0, 4).concat(pinks)), v => c.K.round(+v.slice(5)), 0.95, 1);
    if (p.cacti) tree(p.cacti, () => 'cac' + (c.rnd() < 0.4 ? 1 : 0), v => c.K.cactus(+v.slice(3)), 0.6, 0.7);
    if (p.mesas) for (let i = 0; i < p.mesas; i++) { const q = c.spot(3.2, 0.78, 0.92, 60); if (!q) continue; const s = c.r(0.7, 1.05); c.bag('mesa', c.K.mesa).push({ x: q.x, y: q.y - 0.2, z: q.z, ry: c.rnd() * 6, s, sy: c.r(0.7, 1.1) }); c.shadow(q.x, q.y, q.z, 2.6 * s); }
    if (p.lanterns) for (let i = 0; i < p.lanterns; i++) { const q = c.spot(0.5, 0.2, 0.8); if (!q) continue; c.bag('lantern', c.K.lantern).push({ x: q.x, y: q.y - 0.05, z: q.z, ry: c.rnd() * 6 }); if (c.dark) c.glow(q.x, q.y + 1.72, q.z, 1.6, 0xff9a6b, 0.55); }
    // small things
    const scatter = (n, key, make, rad, opt) => {
      for (let i = 0; i < Math.round(n * k); i++) {
        const q = c.spot(rad, opt && opt.tMin || 0, 0.97, 30, !(opt && opt.soft)); if (!q) continue;
        c.bag(key, make).push(Object.assign({ x: q.x, y: q.y - (opt && opt.sink || 0), z: q.z, ry: c.rnd() * 6, s: c.r(0.8, 1.25), b: c.r(0.9, 1.08) }, opt && opt.extra ? opt.extra() : {}));
        if (opt && opt.shadow) c.shadow(q.x, q.y, q.z, opt.shadow);
      }
    };
    if (p.bush) scatter(p.bush, 'bush' + (p.snowy ? 1 : 0), () => c.K.bush(p.grass === GR.gold ? 0xb7a63f : 0x4cc05e), 0.6, { shadow: 0.7 });
    if (p.sandy) scatter(10, 'sage', () => c.K.bush(0x9aa35a), 0.5, { shadow: 0.55 });
    if (p.rocks) scatter(p.rocks, 'rock', c.rockKit, 0.5, { sink: 0.12, shadow: 0.55 });
    if (p.mushrooms) scatter(p.mushrooms, 'mush', c.K.mushroom, 0.25, {});
    if (p.pumpkins) scatter(p.pumpkins, 'pump', c.K.pumpkin, 0.4, { shadow: 0.4 });
    if (p.logs) scatter(p.logs, 'log', c.K.log, 1.0, { shadow: 0.8 });
    if (p.tufts) { const tk = shadeHex(p.grass[1], 0.82); scatter(p.tufts, 'tuft', () => c.K.tuft(tk), 0.2, { soft: true }); }
    if (p.flowers) {
      const fc = [0xff5fa2, 0xffd23f, 0xffffff, 0xa98bff, 0xff8a3d, 0x4fc3ff];
      for (let f = 0; f < Math.round(p.flowers * k); f++) {
        const ctr = c.spot(1.2, 0.15, 0.95, 30, false); if (!ctr) continue; const hue = c.pick(fc);
        for (let i = 0; i < 9; i++) {
          const x = ctr.x + c.r(-1.4, 1.4), z = ctr.z + c.r(-1.4, 1.4); if (!c.free(x, z, 0.12)) continue;
          const y = isl.height(x, z), s = c.r(0.8, 1.3);
          c.bag('stem', c.K.stem).push({ x, y, z, s }); c.bag('bloom', c.K.bloom).push({ x, y, z, s, ry: c.rnd() * 6, c: c.nc(i % 4 ? hue : c.pick(fc)) });
        }
      }
    }
    // life, weather, sky decoration
    if (!c.dark) { birds(c, 6, 10, 22, 8, 13); if (p.butterflies) butterflies(c, isl, p.butterflies); }
    else if (!p.snowfall && !p.towers && !p.yards) fireflies(c, isl, 44);
    if (p.snowfall) snowfall(c, isl);
    if (p.leaves) leaves(c, isl, p.leaves);
    if (p.petals) leaves(c, isl, p.petals, [0xffa8cf, 0xffc2dc, 0xff8fbf, 0xffffff]);
    clouds(c, R, true);
    const mk = p.snowy ? () => c.K.pine(0x2f9e5b, true) : p.cypress ? () => c.K.cypress() : p.cacti ? () => c.K.cactus(1) : p.blossom ? () => c.K.round(0xffa8cf) : () => c.K.round(0x4cc05e);
    for (let i = 0; i < 5; i++) { const a = c.rnd() * TAU, d = c.r(R + 16, R + 48), r = c.r(2, 4.5); miniIsland(c, Math.cos(a) * d, c.r(-12, -3), Math.sin(a) * d, r, { tree: mk, grass: p.grass[0] }); }
    if (p.mountains) for (let i = 0; i < 3; i++) { const a = -Math.PI / 2 + (i - 1) * 0.7 + c.r(-0.2, 0.2), d = c.r(R + 70, R + 110); miniIsland(c, Math.cos(a) * d, c.r(-14, -8), Math.sin(a) * d, c.r(9, 13), { peak: c.r(18, 26), tree: null, grass: p.grass[0] }); }
    c.flush();
  }

  function sea(c) {
    const L = c.L, Y = -0.72;
    exclusions(c);
    c.L.scene.fog = new T.Fog(c.dark ? 0x2c3d78 : 0xdff4ff, 120, 340);
    // ocean with a shallow-to-deep gradient
    const N = 72, K = 22, pos = [], cols = [], V = [], sh = new T.Color(c.nc(0x3cb8f5)), dp = new T.Color(c.nc(0x1f6fd1)), t = new T.Color();
    for (let j = 0; j <= K; j++) for (let i = 0; i < N; i++) { const r = 12 + 370 * Math.pow(j / K, 2.2), a = i / N * TAU; V.push([Math.cos(a) * r, Y, Math.sin(a) * r, r]); }
    for (let j = 0; j < K; j++) for (let i = 0; i < N; i++) {
      const A = V[j * N + i], B = V[j * N + (i + 1) % N], C = V[(j + 1) * N + (i + 1) % N], D = V[(j + 1) * N + i];
      [[A, C, D], [A, B, C]].forEach(tr => tr.forEach(v => { pos.push(v[0], v[1], v[2]); t.copy(sh).lerp(dp, smooth(18, 70, v[3])); cols.push(t.r, t.g, t.b); }));
    }
    const og = new T.BufferGeometry(); og.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); og.setAttribute('color', new T.Float32BufferAttribute(cols, 3)); og.computeVertexNormals();
    c.add(new T.Mesh(og, c.mat()));
    // foam around the city island + glints
    const fg = new T.RingGeometry(0.97, 1, 64); fg.rotateX(-Math.PI / 2);
    for (let i = 0; i < 3; i++) { const m = c.add(new T.Mesh(fg, new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false }))); m.position.y = Y + 0.03; c.tick((dt, tt) => { const q = (tt * 0.16 + i / 3) % 1; m.scale.setScalar(17.2 + q * 3.5); m.material.opacity = (1 - q) * (c.dark ? 0.3 : 0.65); }); }
    const gl = []; for (let i = 0; i < 70; i++) { const a = c.rnd() * TAU, r = c.r(19, 70); gl.push({ x: Math.cos(a) * r, y: Y + 0.03, z: Math.sin(a) * r, ry: c.rnd() * 6, s: 1, sx: 0.5, sy: 0.02, sz: 0.12, ph: c.rnd() * 6 }); }
    const G = c.inst(c.K.box(), gl, { noOutline: true, material: new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: c.dark ? 0.35 : 0.85 }) });
    c.tick((dt, tt) => { gl.forEach((it, i) => { it.s = Math.max(0.01, Math.sin(tt * 1.5 + it.ph)); setM(it); G.im.setMatrixAt(i, dummy.matrix); }); G.im.instanceMatrix.needsUpdate = true; });
    // palms and bushes on the city island's shore
    c.occ = []; placer(c, { cx: 0, cz: 0, Y0: 0, rim: () => 13.1, height: () => 0 });
    for (let i = 0; i < 22; i++) { const q = c.spot(0.7, 0.86, 0.97, 40); if (!q) continue; if (i % 3) c.bag('palm', c.K.palm).push({ x: q.x, y: 0, z: q.z, ry: c.rnd() * 6, s: c.r(0.7, 0.95) }); else c.bag('bush', () => c.K.bush(0x4cc05e)).push({ x: q.x, y: 0, z: q.z, s: c.r(0.7, 1) }); c.shadow(q.x, 0, q.z, 0.8); }
    // little islands, a lighthouse, sailboats
    for (let i = 0; i < 6; i++) {
      const a = i / 6 * TAU + c.r(-0.3, 0.3), d = c.r(32, 85), r = c.r(2.5, 6), x = Math.cos(a) * d, z = Math.sin(a) * d;
      c.mesh(kit([[new T.CylinderGeometry(r, r * 1.25, 1.0, 12), c.nc(0xf3dca5), M(0, -0.7, 0)], [new T.CylinderGeometry(r * 0.75, r * 0.85, 0.4, 12), c.nc(0x86d556), M(0, -0.05, 0)], ...(r > 4 ? [[new T.ConeGeometry(r * 0.55, r * 0.6, 8), c.nc(0x6cc35a), M(0, 0.15 + r * 0.3, 0)]] : [])], 0.08), null, x, 0, z);
      for (let k = 0; k < Math.round(r / 1.5); k++) { const aa = c.rnd() * TAU, dd = r * 0.6; c.bag('palm', c.K.palm).push({ x: x + Math.cos(aa) * dd, y: 0.1, z: z + Math.sin(aa) * dd, ry: c.rnd() * 6, s: c.r(0.8, 1.1) }); }
    }
    const la = c.rnd() * TAU, lx = Math.cos(la) * 23, lz = Math.sin(la) * 23;
    c.mesh(kit([[jitter(new T.DodecahedronGeometry(1.8, 0), 0.15), c.nc(0x9aa0ad), M(0, -0.6, 0, 1, 0.6, 1)], ...[0, 1, 2, 3, 4].map(k => [new T.CylinderGeometry(0.62 - (k + 1) * 0.05, 0.62 - k * 0.05, 0.8, 12), c.nc(k % 2 ? 0xffffff : 0xff4d4d), M(0, 0.4 + k * 0.8, 0)]), [new T.CylinderGeometry(0.42, 0.42, 0.55, 10), c.nc(0xfff2b0), M(0, 4.3, 0)], [new T.ConeGeometry(0.55, 0.6, 10), c.nc(0xff4d4d), M(0, 4.88, 0)]], 0.05), null, lx, 0, lz);
    if (c.dark) {
      c.glow(lx, 4.3, lz, 4, 0xfff0a0, 0.9);
      const beam = c.add(new T.Group()); beam.position.set(lx, 4.3, lz);
      const bg = new T.ConeGeometry(2.6, 16, 18, 1, true); bg.translate(0, -8, 0); bg.rotateZ(Math.PI / 2);
      c.add(new T.Mesh(bg, new T.MeshBasicMaterial({ color: 0xfff0a0, transparent: true, opacity: 0.16, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide })), beam);
      c.tick(dt => { beam.rotation.y += dt * 0.6; });
    }
    for (let i = 0; i < 3; i++) {
      const hull = c.pick([0xff4d6d, 0x2f7bff, 0xffd23f]);
      const g = c.add(new T.Group());
      c.mesh(kit([[new T.BoxGeometry(0.9, 0.4, 1.8), c.nc(hull), M(0, 0.15, 0)], [new T.ConeGeometry(0.45, 0.8, 4), c.nc(hull), M(0, 0.15, 1.28, 1, 0.9, 1, Math.PI / 4, Math.PI / 2)], [new T.CylinderGeometry(0.04, 0.04, 2.3, 5), c.nc(0x8a5a35), M(0, 1.45, 0.1)]], 0.04), g, 0, 0, 0);
      const sg = new T.BufferGeometry(); sg.setAttribute('position', new T.Float32BufferAttribute([0, 0.5, 0.15, 0, 2.5, 0.15, 0, 0.55, -1.1, 0, 2.45, 0.2, 0, 0.6, 1.0, 0, 0.55, 0.2], 3)); sg.computeVertexNormals();
      c.add(new T.Mesh(sg, c.toon(c.nc(0xfffaf0), { side: T.DoubleSide })), g);
      const r = c.r(20, 28), sp = c.r(0.05, 0.08) * (i % 2 ? 1 : -1), ph = c.rnd() * TAU;
      c.tick((dt, tt) => { const a = tt * sp + ph; g.position.set(Math.cos(a) * r, Y + Math.sin(tt * 1.6 + ph) * 0.08, Math.sin(a) * r); g.rotation.y = Math.atan2(-Math.sin(a) * sp, Math.cos(a) * sp); g.rotation.z = Math.sin(tt * 1.2 + ph) * 0.06; });
    }
    if (!c.dark) birds(c, 7, 10, 20, 9, 14);
    clouds(c, 30, false);
    c.flush();
  }

  function space(c) {
    const o = c.o;
    stars(c, 1300, 360, false);
    [[0xff6ad5, -120, 60, -260, 150], [0x6a8bff, 180, -40, -220, 170], [0x2fd3ff, -200, -80, 140, 140]].forEach(([h, x, y, z, s]) => c.glow(x, y, z, s, h, c.dark ? 0.22 : 0.3));
    c.add(new T.Mesh(new T.SphereGeometry(9, 24, 16), new T.MeshBasicMaterial({ color: 0xfff2b0, fog: false }))).position.set(-150, 40, -200);
    c.glow(-150, 40, -200, 120, 0xffc86b, 0.85);
    const planet = c.mesh(kit([[new T.IcosahedronGeometry(16, 2), c.nc(0xffb38a), null]], 0.4), null, 130, -25, -170);
    const ring = c.add(new T.Mesh(new T.RingGeometry(22, 32, 48), new T.MeshBasicMaterial({ color: 0xffe0b8, transparent: true, opacity: 0.75, side: T.DoubleSide })), planet);
    ring.rotation.x = Math.PI / 2.4;
    const moon = c.mesh(kit([[new T.IcosahedronGeometry(2.4, 1), 0xd8dbe6, null], [new T.IcosahedronGeometry(0.5, 0), 0xb9bdca, M(1.3, 1.2, 1.5)], [new T.IcosahedronGeometry(0.4, 0), 0xb9bdca, M(-1.5, 0.3, 1.6)]], 0.08), null, -20, 14, -16);
    c.tick(dt => { moon.rotation.y += dt * 0.1; planet.rotation.y += dt * 0.02; });
    const belt = c.add(new T.Group()); belt.position.y = 5;
    for (let i = 0; i < 16; i++) { const a = c.rnd() * TAU, r = c.r(26, 46); c.mesh(c.rockKit(), belt, Math.cos(a) * r, c.r(-14, -9), Math.sin(a) * r, c.rnd() * 6, c.r(0.8, 2.2)); }
    c.tick(dt => { belt.rotation.y += dt * 0.02; });
    // a tiny satellite orbiting the globe
    const sat = c.add(new T.Group()), orbit = c.add(new T.Group()); orbit.position.set(0, 5, 0); orbit.rotation.set(0.5, 0, 0.3); orbit.add(sat);
    c.mesh(kit([[new T.BoxGeometry(0.4, 0.4, 0.5), 0xffc531, null], [new T.BoxGeometry(1.4, 0.04, 0.4), 0x2f7bff, M(0.95, 0, 0)], [new T.BoxGeometry(1.4, 0.04, 0.4), 0x2f7bff, M(-0.95, 0, 0)]], 0.03), sat, 7.4, 0, 0);
    c.tick(dt => { sat.rotation.y += dt * 0.35; });
    // the region close-up floats on its own little island
    if (o.isle) {
      const [x, z, R] = o.isle;
      exclusions(c);
      const isl = island(c, x, z, R, 1.6, GR.green, (px, pz) => Math.min(...c.ex.map(r => rectD(px, pz, r)).concat([rectD(px, pz, [x - 9.5, z - 7.5, x + 9.5, z + 7.5])])));
      placer(c, isl); c.ex.push([x - 9.5, z - 7.5, x + 9.5, z + 7.5]);
      for (let i = 0; i < 14; i++) { const q = c.spot(0.8, 0.55, 0.95); if (!q) continue; const v = c.pick([0x4cc05e, 0x3fae54, 0x8fd14f]); c.bag('round' + v, () => c.K.round(v)).push({ x: q.x, y: q.y - 0.05, z: q.z, ry: c.rnd() * 6, s: c.r(0.7, 1) }); c.shadow(q.x, q.y, q.z, 0.8); }
      for (let i = 0; i < 10; i++) { const q = c.spot(0.4, 0.5, 0.95); if (q) c.bag('bush', () => c.K.bush(0x4cc05e)).push({ x: q.x, y: q.y, z: q.z, s: c.r(0.6, 1) }); }
    }
    c.flush();
  }

  /* ---------- entry points ---------- */
  Lab.buildWorld = function (force) {
    const def = this.def; if (!def || !this.scene) return;
    const dark = this.isDark(), key = (def._id || '?') + (dark ? ':night' : ':day');
    if (!force && this.world && this.worldKey === key) return;
    this.dropWorld(); this.worldKey = key;
    if (def.env === false) return;
    const o = typeof def.env === 'string' ? { kind: def.env } : Object.assign({ kind: 'meadow' }, def.env || {});
    const W = this.world = new T.Group(); this.scene.add(W); this.wticks = [];
    const c = ctx(this, W, o, dark, hashS(def._id || 'x'));
    kits(c);
    if (o.kind === 'space') {
      sky(c, dark ? 0x070b22 : 0x1f2f7a, dark ? 0x1a1847 : 0x4a3d8f, dark ? 0x05071a : 0x1a2160);
      space(c);
    } else {
      if (dark) sky(c, 0x0a1233, 0x2c3d78, 0x141c45); else sky(c, 0x56b4ff, 0xdff4ff, o.kind === 'sea' ? 0x9ccff7 : 0xb6dcff);
      celestial(c);
      if (o.kind === 'sea') sea(c); else land(c, Object.assign({}, PRE[o.kind] || PRE.meadow, o));
    }
  };
  Lab.dropWorld = function () {
    if (this.world) { this.scene.remove(this.world); dispose(this.world); }
    this.world = null; this.worldKey = null; this.wticks = [];
    if (this.scene) this.scene.fog = null;
  };
})();
