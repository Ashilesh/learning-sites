/* =========================================================
   World — the cartoon look's island diorama. Every 3D scene
   stands on a grassy island with a sandy beach, in a sea with
   lapping foam, under a sky with a smiling sun and clouds.
   Little islands, a lighthouse, a sailboat, gulls, a dolphin
   and a hot-air balloon keep it lively.
   Light theme = sunny day, dark theme = sunset.
   Built by the stage (K.world) for the cartoon look only.
   ========================================================= */
(function () {
  'use strict';
  const NET = (window.NET = window.NET || {});
  const K = NET.K, T = window.THREE;
  if (!K || !T || !K.ok) return;
  const G = K.geo, C = K.C;
  const coarse = window.matchMedia && matchMedia('(hover: none) and (pointer: coarse)').matches;

  const BEACH_Y = -0.95, SEA_Y = -1.12;

  // ---------- two moods ----------
  const MOOD = {
    day: {
      zenith: 0x3d8ff5, sky: 0x86c9ff, horizon: 0xdcf2ff,
      deep: 0x2a8de8, mid: 0x3ab6f2, shallow: 0x5fe3dc, foam: 0xffffff,
      cloud: 0xffffff, cloudShade: 0x97b8e6, halo: 0xfff1b8,
      hemiSky: 0xd9eeff, hemiGround: 0xcde9a6, hemiI: 0.6,
      lawnGlow: 0x2f8a1c, lawnGlowI: 0.24, // keeps grass in shade green, never black
      key: 0xfff3dc, keyI: 0.62,
      sun: [0.52, 0.36, -0.78], dusk: false
    },
    dusk: {
      zenith: 0x34388f, sky: 0xc86aa6, horizon: 0xffbd8a,
      deep: 0x3b57b9, mid: 0x4688d6, shallow: 0x55cbd5, foam: 0xffe9dc,
      cloud: 0xffdbe4, cloudShade: 0x9a7bd0, halo: 0xffa77a,
      hemiSky: 0xcbb9ff, hemiGround: 0xffc8a0, hemiI: 0.58,
      lawnGlow: 0x37a020, lawnGlowI: 0.42, // the warm sunset light turns green olive, so the glow does more
      key: 0xffc391, keyI: 0.6,
      sun: [0.55, 0.1, -0.83], dusk: true
    }
  };

  // ---------- helpers ----------
  // a colour whose *displayed* value is the hex (for shaders that skip the sRGB step, and for fog,
  // which three r147 mixes in after encoding)
  const srgb = (hex, c) => c.setRGB(((hex >> 16) & 255) / 255, ((hex >> 8) & 255) / 255, (hex & 255) / 255);
  let seed = 1;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  const TRS = (x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) =>
    new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz)), new T.Vector3(sx, sy, sz));
  const sdRR = (x, z, bx, bz, r) => {
    const qx = Math.abs(x) - bx + r, qz = Math.abs(z) - bz + r;
    return Math.hypot(Math.max(qx, 0), Math.max(qz, 0)) + Math.min(Math.max(qx, qz), 0) - r;
  };
  const noRay = o => { o.raycast = () => {}; return o; };

  // merge many (geometry, matrix) pairs into one geometry: one draw call per material
  const merge = (list, withUV) => {
    let nv = 0, ni = 0;
    list.forEach(([g]) => { nv += g.attributes.position.count; ni += g.index ? g.index.count : g.attributes.position.count; });
    const P = new Float32Array(nv * 3), N = new Float32Array(nv * 3), U = withUV ? new Float32Array(nv * 2) : null;
    const I = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni);
    const v = new T.Vector3(), nm = new T.Matrix3();
    let vo = 0, io = 0;
    list.forEach(([g, m]) => {
      const p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv;
      nm.getNormalMatrix(m);
      for (let i = 0; i < p.count; i++) {
        const k = (vo + i) * 3;
        v.fromBufferAttribute(p, i).applyMatrix4(m); P[k] = v.x; P[k + 1] = v.y; P[k + 2] = v.z;
        v.fromBufferAttribute(n, i).applyMatrix3(nm).normalize(); N[k] = v.x; N[k + 1] = v.y; N[k + 2] = v.z;
        if (U && u) { U[(vo + i) * 2] = u.getX(i); U[(vo + i) * 2 + 1] = u.getY(i); }
      }
      if (g.index) for (let i = 0; i < g.index.count; i++) I[io + i] = g.index.getX(i) + vo;
      else for (let i = 0; i < p.count; i++) I[io + i] = vo + i;
      io += g.index ? g.index.count : p.count; vo += p.count;
    });
    const out = new T.BufferGeometry();
    out.setAttribute('position', new T.BufferAttribute(P, 3));
    out.setAttribute('normal', new T.BufferAttribute(N, 3));
    if (U) out.setAttribute('uv', new T.BufferAttribute(U, 2));
    out.setIndex(new T.BufferAttribute(I, 1));
    out.computeBoundingSphere();
    return out;
  };
  const batch = () => {
    const parts = new Map();
    const b = {
      add(geo, mat, m) { if (!parts.has(mat)) parts.set(mat, []); parts.get(mat).push([geo, m]); return b; },
      build(o = {}) {
        const g = new T.Group();
        parts.forEach((list, mat) => {
          const mesh = noRay(new T.Mesh(merge(list, !!mat.map), mat));
          mesh.castShadow = !!o.cast; mesh.receiveShadow = !!o.receive;
          g.add(mesh);
        });
        return g;
      }
    };
    return b;
  };

  // ---------- canvas textures ----------
  const canvas = (w, h) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; return [cv, cv.getContext('2d')]; };
  // draw something that may cross the edges of a tiling texture
  const wrap = (N, x, y, r, fn) => { for (let dx = -N; dx <= N; dx += N) for (let dy = -N; dy <= N; dy += N) if (x + dx > -r && x + dx < N + r && y + dy > -r && y + dy < N + r) fn(x + dx, y + dy); };
  const TEX = {
    grass() { // a clean cartoon lawn: soft, low-contrast patches and sparse little blade marks, tiled large
      const N = 512, [cv, c] = canvas(N, N); seed = 5;
      c.fillStyle = '#76da48'; c.fillRect(0, 0, N, N);
      for (let i = 0; i < 12; i++) {
        const x = rnd() * N, y = rnd() * N, r = 110 + rnd() * 150, lt = i % 2 === 0;
        wrap(N, x, y, r, (X, Y) => {
          const g = c.createRadialGradient(X, Y, 0, X, Y, r);
          g.addColorStop(0, lt ? 'rgba(160,242,104,0.3)' : 'rgba(86,200,58,0.22)'); g.addColorStop(1, 'rgba(0,0,0,0)');
          c.fillStyle = g; c.fillRect(X - r, Y - r, r * 2, r * 2);
        });
      }
      // blade marks, spaced out so they never clump into noise
      const pts = [];
      for (let k = 0; k < 900 && pts.length < 95; k++) {
        const x = rnd() * N, y = rnd() * N;
        if (pts.every(([px, py]) => { const dx = Math.min(Math.abs(px - x), N - Math.abs(px - x)), dy = Math.min(Math.abs(py - y), N - Math.abs(py - y)); return dx * dx + dy * dy > 40 * 40; })) pts.push([x, y]);
      }
      c.lineCap = 'round';
      pts.forEach(([x, y], i) => {
        const dark = i % 3 !== 0, s = 0.8 + rnd() * 0.5;
        c.strokeStyle = dark ? 'rgba(54,168,44,0.45)' : 'rgba(178,250,124,0.7)'; c.lineWidth = 3;
        wrap(N, x, y, 16, (X, Y) => {
          c.beginPath();
          c.moveTo(X - 3 * s, Y); c.lineTo(X - 7 * s, Y - 9 * s);
          c.moveTo(X, Y); c.lineTo(X, Y - 12 * s);
          c.moveTo(X + 3 * s, Y); c.lineTo(X + 7 * s, Y - 9 * s);
          c.stroke();
        });
      });
      return cv;
    },
    sand() {
      const N = 256, [cv, c] = canvas(N, N); seed = 9;
      c.fillStyle = '#ffe3a8'; c.fillRect(0, 0, N, N);
      for (let i = 0; i < 30; i++) {
        const x = rnd() * N, y = rnd() * N, r = 16 + rnd() * 34, lt = rnd() < 0.5;
        wrap(N, x, y, r, (X, Y) => {
          const g = c.createRadialGradient(X, Y, 0, X, Y, r);
          g.addColorStop(0, lt ? 'rgba(255,245,215,0.55)' : 'rgba(236,196,128,0.35)'); g.addColorStop(1, 'rgba(0,0,0,0)');
          c.fillStyle = g; c.fillRect(X - r, Y - r, r * 2, r * 2);
        });
      }
      for (let i = 0; i < 900; i++) { c.fillStyle = rnd() < 0.55 ? 'rgba(206,158,92,0.5)' : 'rgba(255,255,240,0.8)'; c.fillRect(rnd() * N, rnd() * N, 1.5, 1.5); }
      return cv;
    },
    cliff() {
      const [cv, c] = canvas(128, 128); seed = 13;
      const bands = ['#c98d58', '#b47a4b', '#d8a066', '#a96f45', '#c58955', '#b07448'];
      let y = 0, i = 0;
      while (y < 128) { const h = 14 + rnd() * 16; c.fillStyle = bands[i++ % bands.length]; c.fillRect(0, y, 128, h + 1); y += h; }
      for (let k = 0; k < 40; k++) { c.fillStyle = rnd() < 0.5 ? 'rgba(120,78,46,0.55)' : 'rgba(236,190,140,0.55)'; c.beginPath(); c.ellipse(rnd() * 128, rnd() * 128, 2 + rnd() * 4, 1.5 + rnd() * 2.5, 0, 0, 7); c.fill(); }
      return cv;
    },
    stripes(cols, vertical, n) {
      const [cv, c] = canvas(vertical ? 256 : 8, vertical ? 8 : 256);
      for (let i = 0; i < n; i++) {
        c.fillStyle = cols[i % cols.length];
        if (vertical) c.fillRect((i * 256) / n, 0, 256 / n + 1, 8); else c.fillRect(0, (i * 256) / n, 8, 256 / n + 1);
      }
      return cv;
    },
    sun(dusk) {
      const N = 256, [cv, c] = canvas(N, N), cx = N / 2, R = N * 0.44;
      const g = c.createRadialGradient(cx - R * 0.25, cx - R * 0.3, R * 0.1, cx, cx, R);
      if (dusk) { g.addColorStop(0, '#ffe4a0'); g.addColorStop(1, '#ff8a5c'); } else { g.addColorStop(0, '#fffbd0'); g.addColorStop(1, '#ffc93c'); }
      c.fillStyle = g; c.beginPath(); c.arc(cx, cx, R, 0, 7); c.fill();
      c.lineWidth = 7; c.strokeStyle = dusk ? '#f2626b' : '#ffa62b'; c.stroke();
      const ink = dusk ? '#6b2f3a' : '#6b4214';
      c.fillStyle = ink; c.strokeStyle = ink; c.lineCap = 'round';
      if (dusk) { // sleepy eyes
        c.lineWidth = 7; [-1, 1].forEach(s => { c.beginPath(); c.arc(cx + s * R * 0.33, cx - R * 0.14, R * 0.12, 0.15 * Math.PI, 0.85 * Math.PI); c.stroke(); });
      } else {
        [-1, 1].forEach(s => { c.beginPath(); c.ellipse(cx + s * R * 0.32, cx - R * 0.12, R * 0.075, R * 0.12, 0, 0, 7); c.fill(); });
        c.fillStyle = '#ffffff'; [-1, 1].forEach(s => { c.beginPath(); c.arc(cx + s * R * 0.32 + R * 0.025, cx - R * 0.17, R * 0.03, 0, 7); c.fill(); });
      }
      c.fillStyle = 'rgba(255,110,120,0.45)'; [-1, 1].forEach(s => { c.beginPath(); c.arc(cx + s * R * 0.52, cx + R * 0.13, R * 0.12, 0, 7); c.fill(); });
      c.lineWidth = 8; c.beginPath(); c.arc(cx, cx + R * 0.04, R * 0.3, 0.18 * Math.PI, 0.82 * Math.PI); c.stroke();
      return cv;
    },
    rays() {
      const N = 256, [cv, c] = canvas(N, N), cx = N / 2;
      for (let i = 0; i < 14; i++) {
        const a = (i / 14) * Math.PI * 2, long = i % 2 === 0, r0 = N * 0.29, r1 = N * (long ? 0.49 : 0.42), w = long ? 0.13 : 0.1;
        c.fillStyle = long ? '#ffcf4a' : '#ffe27a';
        c.beginPath(); c.moveTo(cx + Math.cos(a - w) * r0, cx + Math.sin(a - w) * r0); c.lineTo(cx + Math.cos(a) * r1, cx + Math.sin(a) * r1); c.lineTo(cx + Math.cos(a + w) * r0, cx + Math.sin(a + w) * r0); c.closePath(); c.fill();
      }
      return cv;
    },
    halo() {
      const N = 128, [cv, c] = canvas(N, N), g = c.createRadialGradient(N / 2, N / 2, 0, N / 2, N / 2, N / 2);
      g.addColorStop(0, 'rgba(255,255,255,0.75)'); g.addColorStop(0.35, 'rgba(255,255,255,0.28)'); g.addColorStop(1, 'rgba(255,255,255,0)');
      c.fillStyle = g; c.fillRect(0, 0, N, N);
      return cv;
    }
  };
  const tex = (cv, rx = 1, ry = rx) => {
    const t = K.ctex(cv); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 8;
    return t;
  };

  // ---------- shaders ----------
  const SKY_V = 'varying vec3 vDir;\nvoid main() { vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }';
  // colours are given as display values, so no sRGB step here (keeps the horizon equal to the fog colour)
  const SKY_F = [
    'uniform vec3 uTop; uniform vec3 uMid; uniform vec3 uBot;',
    'varying vec3 vDir;',
    'void main() {',
    '  float h = vDir.y;',
    '  vec3 c = mix(uBot, uMid, smoothstep(0.0, 0.22, h));',
    '  c = mix(c, uTop, smoothstep(0.22, 0.8, h));',
    '  gl_FragColor = vec4(c, 1.0);',
    '}'].join('\n');
  const SEA_V = [
    'varying vec3 vW;',
    '#include <fog_pars_vertex>',
    'void main() {',
    '  vec4 wp = modelMatrix * vec4(position, 1.0);',
    '  vW = wp.xyz;',
    '  vec4 mvPosition = viewMatrix * wp;',
    '  gl_Position = projectionMatrix * mvPosition;',
    '  #include <fog_vertex>',
    '}'].join('\n');
  const SEA_F = [
    'uniform float uTime;',
    'uniform vec3 uDeep; uniform vec3 uMid; uniform vec3 uShallow; uniform vec3 uFoam;',
    'uniform vec4 uIsland;', // half x, half z, corner radius, 1 = there is an island
    'uniform vec3 uIslets[8];', // x, z, shore radius
    'varying vec3 vW;',
    '#include <fog_pars_fragment>',
    'float sdRR(vec2 p, vec2 b, float r) { vec2 q = abs(p) - b + r; return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r; }',
    'float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }',
    // little cartoon wave marks (short arcs) that grow and shrink
    'float ripples(vec2 p, float t) {',
    '  vec2 q = p * 0.24;',
    '  q += vec2(sin(q.y * 1.3 + t * 0.3), cos(q.x * 1.1 - t * 0.25)) * 0.35;',
    '  vec2 cell = floor(q), f = fract(q) - 0.5;',
    '  float h = hash(cell), h2 = hash(cell + 7.3), h3 = hash(cell + 3.1);',
    '  vec2 l = f - (vec2(h, h2) - 0.5) * 0.4;',
    '  float life = sin(t * 0.7 + h * 6.283) * 0.5 + 0.5;',
    '  float R = 0.26, w = 0.2 * life;',
    '  float arc = abs(length(l - vec2(0.0, R)) - R);',
    '  float m = (1.0 - smoothstep(0.018, 0.032, arc)) * (1.0 - smoothstep(w - 0.03, w, abs(l.x))) * step(l.y, R * 0.6);',
    '  return m * step(0.35, h3);',
    '}',
    'void main() {',
    '  vec2 p = vW.xz;',
    '  float d = uIsland.w > 0.5 ? sdRR(p, uIsland.xy, uIsland.z) : 1e4;',
    '  for (int i = 0; i < 8; i++) d = min(d, length(p - uIslets[i].xy) - uIslets[i].z);',
    '  vec3 col = mix(uShallow, uMid, smoothstep(2.2, 2.7, d));',
    '  col = mix(col, uDeep, smoothstep(7.5, 8.5, d));',
    '  float lap = 0.3 + 0.22 * sin(uTime * 1.3);',
    '  float foam = 1.0 - smoothstep(lap, lap + 0.1, d);',
    '  float ph = fract(uTime * 0.2);',
    '  float ring = 0.75 + ph * 2.4;',
    '  foam = max(foam, (1.0 - smoothstep(0.05, 0.12, abs(d - ring))) * (1.0 - ph) * 0.85);',
    '  float rip = ripples(p, uTime) * smoothstep(1.2, 3.2, d) * 0.85;',
    '  col = mix(col, uFoam, clamp(max(foam, rip), 0.0, 1.0));',
    '  gl_FragColor = vec4(col, 1.0);',
    '  #include <encodings_fragment>',
    '  #include <fog_fragment>',
    '}'].join('\n');

  // ---------- shared materials and textures (made once, kept between scenes) ----------
  let M = null;
  const mats = () => {
    if (M) return M;
    const sh = m => { m.userData.shared = true; return m; };
    const toon = (color, o = {}) => sh(K.toonMat(Object.assign({ color }, o)));
    const sprite = map => sh(new T.SpriteMaterial({ map, transparent: true, depthWrite: false, fog: false, toneMapped: false }));
    M = {
      grass: toon(0xffffff, { map: tex(TEX.grass(), 1 / 7) }),
      grassSide: toon(0x5cc844),
      cliffTop: toon(0xb47a4b),
      cliff: toon(0xffffff, { map: tex(TEX.cliff(), 0.5, 1) }),
      sand: toon(0xffffff, { map: tex(TEX.sand(), 1 / 3) }),
      wetSand: toon(0xf2cf8e),
      trunk: toon(0xc98f57),
      frond: toon(0x3ccb5a),
      nut: toon(0x8a5a2e),
      bush: toon(0x4cc25a, { flat: true }),
      mound: toon(0x73d65a, { flat: true }),
      rock: toon(0xa9b4c8, { flat: true }),
      star: toon(0xff8a4c),
      white: toon(0xfffdf6),
      pole: toon(0xf4f4f4),
      red: toon(0xff5d5d),
      yellow: toon(0xffd23f),
      pink: toon(0xff7eb6),
      tuftDark: toon(0x4cc63a, { flat: true }),
      tuftLight: toon(0x8aea52, { flat: true }),
      stem: toon(0x48c03c),
      lilac: toon(0xb99cff),
      petalBlue: toon(0x7cc8ff),
      deck: toon(0xf3d9b1),
      dark: toon(0x4a5068),
      basket: toon(0xb9824f),
      dolphin: toon(0x5ea9e8),
      belly: toon(0xd8ecff),
      beak: toon(0xffa23a),
      tip: toon(0x6b7389),
      canopy: toon(0xffffff, { map: tex(TEX.stripes(['#ff5d6c', '#ffffff'], true, 8)), side: T.DoubleSide }),
      towel: toon(0xffffff, { map: tex(TEX.stripes(['#4cc9f0', '#ffffff', '#ff7eb6', '#ffffff'], true, 8)) }),
      ball: toon(0xffffff, { map: tex(TEX.stripes(['#ff5d6c', '#ffd23f', '#3a86ff', '#ffffff', '#2fd6a0', '#ff9f1c'], true, 6)) }),
      lightTower: toon(0xffffff, { map: tex(TEX.stripes(['#ff5d5d', '#ffffff'], false, 6)) }),
      balloon: toon(0xffffff, { map: tex(TEX.stripes(['#ff5d8f', '#ffd23f', '#3a86ff', '#2fd6a0'], true, 8)) }),
      sail: toon(0xfffdf6, { side: T.DoubleSide }),
      jib: toon(0xffd23f, { side: T.DoubleSide }),
      lamp: sh(new T.MeshBasicMaterial({ color: 0xfff6c8 })),
      beam: sh(new T.MeshBasicMaterial({ color: 0xffe9a0, transparent: true, opacity: 0.08, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide })),
      splash: sh(new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.9, depthWrite: false })),
      sunDay: sprite(K.ctex(TEX.sun(false))),
      sunDusk: sprite(K.ctex(TEX.sun(true))),
      rays: sprite(K.ctex(TEX.rays())),
      halo: sprite(K.ctex(TEX.halo())),
      glow: sprite(K.ctex(TEX.halo())),
      stars: sh(new T.PointsMaterial({ color: 0xfff6d8, size: 2.2, sizeAttenuation: false, transparent: true, opacity: 0.9, depthWrite: false, fog: false })),
      sky: sh(new T.ShaderMaterial({
        uniforms: { uTop: { value: new T.Color() }, uMid: { value: new T.Color() }, uBot: { value: new T.Color() } },
        vertexShader: SKY_V, fragmentShader: SKY_F, side: T.BackSide, depthWrite: false, fog: false
      })),
      sea: sh(new T.ShaderMaterial({
        uniforms: T.UniformsUtils.merge([T.UniformsLib.fog, {
          uTime: { value: 0 }, uDeep: { value: new T.Color() }, uMid: { value: new T.Color() }, uShallow: { value: new T.Color() }, uFoam: { value: new T.Color() },
          uIsland: { value: new T.Vector4() }, uIslets: { value: Array.from({ length: 8 }, () => new T.Vector3(1e5, 1e5, 0)) }
        }]),
        vertexShader: SEA_V, fragmentShader: SEA_F, fog: true
      })),
      clouds: []
    };
    M.beam.toneMapped = false; M.lamp.toneMapped = false;
    for (let i = 0; i < 14; i++) {
      const m = toon(0xffffff, { emissive: 0x97b8e6, ei: 0.38 }); m.transparent = true; M.clouds.push(m);
    }
    return M;
  };

  // ---------- shared geometry ----------
  const rrect = (hw, hd, r) => {
    const s = new T.Shape();
    s.moveTo(-hw + r, -hd);
    s.lineTo(hw - r, -hd); s.absarc(hw - r, -hd + r, r, -Math.PI / 2, 0, false);
    s.lineTo(hw, hd - r); s.absarc(hw - r, hd - r, r, 0, Math.PI / 2, false);
    s.lineTo(-hw + r, hd); s.absarc(-hw + r, hd - r, r, Math.PI / 2, Math.PI, false);
    s.lineTo(-hw, -hd + r); s.absarc(-hw + r, -hd + r, r, Math.PI, Math.PI * 1.5, false);
    return s;
  };
  // a rounded slab whose top face sits at y = 0
  const slab = (hw, hd, r, depth, bt, bs, segs) => G(`wSlab${[hw, hd, r, depth, bt, bs, segs].map(n => n.toFixed(2))}`, () => {
    const g = new T.ExtrudeGeometry(rrect(hw, hd, r), { depth, bevelEnabled: bt > 0, bevelThickness: bt, bevelSize: bs, bevelSegments: segs || 1, curveSegments: 12 });
    g.rotateX(-Math.PI / 2); g.translate(0, -(depth + bt), 0);
    return g;
  });
  const PUFFS = [
    [[0, 0, 0, 1], [0.95, -0.18, 0.1, 0.72], [-1.0, -0.22, 0, 0.7], [0.38, 0.5, -0.05, 0.68], [-0.42, 0.38, 0.12, 0.6], [1.75, -0.4, 0, 0.46], [-1.75, -0.42, 0.05, 0.42]],
    [[0, 0, 0, 0.9], [0.8, 0.1, 0, 0.76], [-0.72, -0.1, 0.1, 0.7], [1.5, -0.25, 0, 0.5], [-1.42, -0.3, 0, 0.5], [0.2, 0.55, 0, 0.56]],
    [[0, 0, 0, 0.86], [0.75, -0.1, 0.2, 0.66], [-0.8, -0.15, -0.1, 0.62], [0.1, 0.46, 0.1, 0.56], [1.4, -0.3, 0.1, 0.42]]
  ];
  const cloudGeo = v => G('wCloud' + v, () => {
    const puff = new T.SphereGeometry(1, 16, 11);
    return merge(PUFFS[v].map(([x, y, z, r]) => [puff, TRS(x, y, z, 0, 0, 0, r, r * 0.86, r)]), false);
  });
  // a palm tree, leaning towards +x, as [geometry, local matrix, material name]
  const PALM = (() => {
    const parts = [], N = 7, H = 2.45, lean = 0.55;
    const at = t => new T.Vector3(lean * t * t, H * t, 0);
    for (let i = 0; i < N; i++) {
      const a = at(i / N), b = at((i + 1) / N), d = b.clone().sub(a), len = d.length();
      const g = G(`wPalmSeg${i}`, () => new T.CylinderGeometry(0.1 - i * 0.007, 0.135 - i * 0.007, len * 1.1, 8));
      parts.push([g, new T.Matrix4().compose(a.clone().lerp(b, 0.5), new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize()), new T.Vector3(1, 1, 1)), 'trunk']);
    }
    const top = at(1), crown = new T.Matrix4().makeTranslation(top.x, top.y, top.z);
    const leaf = G('wLeaf', () => new T.SphereGeometry(1, 10, 6));
    for (let k = 0; k < 7; k++) {
      const yaw = (k / 7) * Math.PI * 2 + 0.4, dr = 0.12 * Math.sin(k * 2.1), l1 = 0.72, p1 = 0.34 + dr, l2 = 0.82;
      const base = crown.clone().multiply(new T.Matrix4().makeRotationY(yaw)).multiply(new T.Matrix4().makeRotationZ(p1));
      parts.push([leaf, base.clone().multiply(new T.Matrix4().makeTranslation(l1 / 2, 0, 0)).multiply(new T.Matrix4().makeScale(l1 / 2, 0.035, 0.19)), 'frond']);
      const outer = base.clone().multiply(new T.Matrix4().makeTranslation(l1 * 0.9, 0, 0)).multiply(new T.Matrix4().makeRotationZ(-0.8 + dr - p1));
      parts.push([leaf, outer.multiply(new T.Matrix4().makeTranslation(l2 / 2, 0, 0)).multiply(new T.Matrix4().makeScale(l2 / 2, 0.03, 0.15)), 'frond']);
    }
    const nut = G('wNut', () => new T.SphereGeometry(1, 8, 6));
    [[0.08, -0.13, 0.06], [-0.07, -0.14, 0.05], [0.0, -0.12, -0.09]].forEach(([x, y, z]) => parts.push([nut, crown.clone().multiply(TRS(x, y, z, 0, 0, 0, 0.095)), 'nut']));
    return parts;
  })();
  const addPalm = (B, mt, m) => PALM.forEach(([g, l, k]) => B.add(g, mt[k], m.clone().multiply(l)));

  // ---------- the world ----------
  K.world = (sc, def) => {
    const mt = mats();
    const W = new T.Group(); W.name = 'world';
    const fx = { group: W, ground: null };
    const gd = Array.isArray(def.ground) ? def.ground : [20, 12];
    const hasIsland = def.ground !== false;
    const gx = gd[0] / 2 + 0.9, gz = gd[1] / 2 + 0.9, cr = Math.min(2.4, Math.min(gx, gz) * 0.45);

    // lights: sky/ground fill plus one warm sun that casts the shadows
    const hemi = new T.HemisphereLight(0xffffff, 0xffffff, 1);
    const key = new T.DirectionalLight(0xffffff, 1);
    key.position.set(7, 14, 6); key.castShadow = true;
    const S = Math.max(gx, gz) + 3.4;
    Object.assign(key.shadow.camera, { left: -S, right: S, top: S, bottom: -S, near: 1, far: 70 });
    key.shadow.camera.updateProjectionMatrix();
    const ms = coarse ? 1024 : 2048; key.shadow.mapSize.set(ms, ms);
    key.shadow.bias = -0.0004; key.shadow.normalBias = 0.03;
    sc.add(hemi, key);
    sc.fog = new T.Fog(0xffffff, 30, 140);

    // sky dome, sun and stars follow the camera so they always look infinitely far away
    const sky = new T.Group(); sky.name = 'sky';
    const dome = noRay(new T.Mesh(G('wDome', () => new T.SphereGeometry(1, 32, 18)), mt.sky));
    dome.scale.setScalar(240); dome.renderOrder = -1000; dome.frustumCulled = false;
    sky.add(dome);
    const sun = new T.Group();
    const halo = noRay(new T.Sprite(mt.halo)); halo.scale.setScalar(130); halo.renderOrder = -30;
    const rays = noRay(new T.Sprite(mt.rays)); rays.scale.setScalar(66); rays.renderOrder = -29;
    const face = noRay(new T.Sprite(mt.sunDay)); face.scale.setScalar(42); face.renderOrder = -28;
    sun.add(halo, rays, face); sky.add(sun);
    const stars = noRay(new T.Points(G('wStars', () => {
      seed = 21; const p = [];
      for (let i = 0; i < 170; i++) {
        const a = rnd() * Math.PI * 2, y = 0.18 + rnd() * 0.82, r = Math.sqrt(1 - y * y);
        p.push(Math.cos(a) * r * 220, y * 220, Math.sin(a) * r * 220);
      }
      return new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(p, 3));
    }), mt.stars));
    stars.frustumCulled = false; stars.renderOrder = -40; sky.add(stars);
    W.add(sky);

    // the sea: one big plane that follows the camera; the shader draws depth bands, foam and ripples
    const sea = noRay(new T.Mesh(G('wSea', () => new T.PlaneGeometry(900, 900).rotateX(-Math.PI / 2)), mt.sea));
    sea.position.y = SEA_Y; sea.frustumCulled = false; sea.renderOrder = -500;
    W.add(sea);
    const shore = 2.45; // how far past the grass the beach meets the water
    mt.sea.uniforms.uIsland.value.set(gx + shore, gz + shore, cr + shore, hasIsland ? 1 : 0);

    // ---- the island: grass on top, a layered cliff, and a beach sloping into the sea ----
    const rim = (deg, o) => { // a point on the beach, o units out from the grass edge, plus the outward direction
      const a = (deg * Math.PI) / 180, dx = Math.cos(a), dz = Math.sin(a);
      let lo = 0, hi = 80;
      for (let i = 0; i < 28; i++) { const mid = (lo + hi) / 2; if (sdRR(dx * mid, dz * mid, gx, gz, cr) < o) lo = mid; else hi = mid; }
      const x = dx * lo, z = dz * lo, e = 0.01;
      const nx = sdRR(x + e, z, gx, gz, cr) - sdRR(x - e, z, gx, gz, cr), nz = sdRR(x, z + e, gx, gz, cr) - sdRR(x, z - e, gx, gz, cr), nl = Math.hypot(nx, nz) || 1;
      return { x, z, nx: nx / nl, nz: nz / nl, y: o <= 1.5 ? BEACH_Y : BEACH_Y - Math.min(0.3, ((o - 1.5) / 1.1) * 0.3) };
    };
    const yawOut = (p, j = 0) => Math.atan2(-p.nz, p.nx) + j;
    if (hasIsland) {
      const grass = noRay(new T.Mesh(slab(gx, gz, cr, 0.14, 0.1, 0.1, 2), [mt.grass, mt.grassSide]));
      grass.receiveShadow = true;
      const cliff = noRay(new T.Mesh(slab(gx - 0.03, gz - 0.03, cr, 0.95, 0, 0, 0), [mt.cliffTop, mt.cliff]));
      cliff.position.y = -0.2; cliff.receiveShadow = true;
      const beach = noRay(new T.Mesh(slab(gx + 1.5, gz + 1.5, cr + 1.5, 0.1, 0.3, 1.1, 3), [mt.sand, mt.wetSand]));
      beach.position.y = BEACH_Y; beach.receiveShadow = true;
      W.add(grass, cliff, beach);
      fx.ground = grass;

      // beach things, merged so the whole beach costs a handful of draw calls
      seed = 7;
      const B = batch();
      [[214, 0.85, 1.15], [326, 0.9, 1.0], [258, 0.7, 0.78], [182, 0.95, 0.95], [358, 0.85, 1.05], [146, 0.9, 1.1], [36, 0.85, 0.95], [96, 0.95, 0.85]]
        .forEach(([deg, o, s]) => { const p = rim(deg, o); addPalm(B, mt, TRS(p.x, p.y, p.z, 0, yawOut(p, (rnd() - 0.5) * 0.7), 0, s)); });
      // bushes hugging the bottom of the cliff
      [196, 206, 228, 240, 268, 284, 300, 312, 336, 168, 12, 350].forEach(deg => {
        const p = rim(deg + (rnd() - 0.5) * 4, 0.28), s = 0.32 + rnd() * 0.18;
        B.add(G('wBush', () => new T.IcosahedronGeometry(1, 1)), mt.bush, TRS(p.x, p.y + s * 0.35, p.z, rnd(), rnd() * 6, 0, s * 1.2, s, s * 1.2));
      });
      // rocks, some on the sand and some in the shallows
      [[200, 1.9], [332, 2.3], [160, 1.7], [8, 2.1], [276, 2.5], [120, 2.2], [60, 1.9]].forEach(([deg, o]) => {
        const p = rim(deg, o), s = 0.22 + rnd() * 0.2;
        B.add(G('wRock', () => new T.IcosahedronGeometry(1, 0)), mt.rock, TRS(p.x, p.y + s * 0.2, p.z, rnd() * 3, rnd() * 3, rnd() * 3, s * 1.3, s, s));
      });
      // starfish
      const starGeo = G('wStarfish', () => {
        const s = new T.Shape();
        for (let i = 0; i <= 10; i++) { const a = (i / 10) * Math.PI * 2 + Math.PI / 2, r = i % 2 ? 0.07 : 0.17; i ? s.lineTo(Math.cos(a) * r, Math.sin(a) * r) : s.moveTo(Math.cos(a) * r, Math.sin(a) * r); }
        const g = new T.ExtrudeGeometry(s, { depth: 0.02, bevelEnabled: true, bevelThickness: 0.015, bevelSize: 0.015, bevelSegments: 1 }); g.rotateX(-Math.PI / 2); return g;
      });
      [[232, 1.35], [72, 1.25], [18, 1.2], [300, 1.3]].forEach(([deg, o]) => { const p = rim(deg, o); B.add(starGeo, mt.star, TRS(p.x, p.y + 0.02, p.z, 0, rnd() * 6, 0)); });
      // a beach umbrella with a towel, a beach ball and a sandcastle
      {
        const p = rim(242, 0.75), ry = yawOut(p);
        const base = TRS(p.x, p.y, p.z, 0, ry, 0);
        B.add(G('wPole', () => new T.CylinderGeometry(0.025, 0.025, 1.45, 6)), mt.pole, base.clone().multiply(TRS(0, 0.72, 0)));
        B.add(G('wCanopy', () => new T.ConeGeometry(0.85, 0.32, 16, 1, true)), mt.canopy, base.clone().multiply(TRS(0, 1.5, 0, 0, 0, 0.12)));
        B.add(G('wTowel', () => new T.BoxGeometry(0.62, 0.02, 1.12)), mt.towel, base.clone().multiply(TRS(-0.2, 0.012, 0.75, 0, 0.25, 0)));
        const q = rim(292, 0.95);
        B.add(G('wBall', () => new T.SphereGeometry(0.2, 18, 12)), mt.ball, TRS(q.x, q.y + 0.2, q.z, 0.4, 0.6, 0.2));
        const c = rim(118, 0.8), cb = TRS(c.x, c.y, c.z, 0, yawOut(c), 0);
        B.add(G('wBox', () => new T.BoxGeometry(1, 1, 1)), mt.wetSand, cb.clone().multiply(TRS(0, 0.09, 0, 0, 0, 0, 0.7, 0.18, 0.52)));
        [[-0.27, -0.18], [0.27, -0.18], [-0.27, 0.18], [0.27, 0.18], [0, 0]].forEach(([x, z], i) => {
          const h = i === 4 ? 0.44 : 0.3;
          B.add(G(`wTurret${h}`, () => new T.CylinderGeometry(0.11, 0.13, h, 10)), mt.wetSand, cb.clone().multiply(TRS(x, 0.18 + h / 2, z)));
          B.add(G('wTurretTop', () => new T.ConeGeometry(0.14, 0.16, 10)), mt.wetSand, cb.clone().multiply(TRS(x, 0.18 + h + 0.08, z)));
        });
        B.add(G('wFlag', () => new T.BoxGeometry(0.16, 0.1, 0.01)), mt.red, cb.clone().multiply(TRS(0.08, 0.18 + 0.44 + 0.3, 0)));
        B.add(G('wFlagPole', () => new T.CylinderGeometry(0.008, 0.008, 0.24, 4)), mt.pole, cb.clone().multiply(TRS(0, 0.18 + 0.44 + 0.22, 0)));
      }
      W.add(B.build({ cast: true, receive: true }));

      // 3D grass tufts and flowers on the open lawn. The stage calls this once the chapter has built
      // its scene, so they can keep clear of every device standing on the grass (hidden ones too).
      fx.decorate = scene => {
        const cell = 0.25, ox = -gx, oz = -gz, nx = Math.ceil((2 * gx) / cell), nz = Math.ceil((2 * gz) / cell);
        const busy = new Uint8Array(nx * nz), box = new T.Box3(), pad = 0.32, big = [];
        scene.updateMatrixWorld(true);
        scene.children.forEach(top => {
          if (top === W) return;
          top.traverse(o => {
            if (!(o.isMesh || o.isLine || o.isPoints) || o.isSprite) return;
            const g = o.geometry; if (!g || !g.attributes || !g.attributes.position) return;
            if (!g.boundingBox) g.computeBoundingBox();
            box.copy(g.boundingBox).applyMatrix4(o.matrixWorld);
            if (box.isEmpty() || box.min.y > 0.8 || box.max.y < -0.3) return; // floating, or below the lawn
            // a big thing (a floor, a ring of ripples) only blocks where it really covers the grass: rays test it below
            if ((box.max.x - box.min.x) * (box.max.z - box.min.z) > 40) { if (o.isMesh) big.push(o); return; }
            const i0 = Math.max(0, Math.floor((box.min.x - pad - ox) / cell)), i1 = Math.min(nx - 1, Math.floor((box.max.x + pad - ox) / cell));
            const k0 = Math.max(0, Math.floor((box.min.z - pad - oz) / cell)), k1 = Math.min(nz - 1, Math.floor((box.max.z + pad - oz) / cell));
            for (let k = k0; k <= k1; k++) for (let i = i0; i <= i1; i++) busy[k * nx + i] = 1;
          });
        });
        const ray = new T.Raycaster(), down = new T.Vector3(0, -1, 0), from = new T.Vector3();
        ray.far = 5.3;
        const covered = (x, z) => big.length > 0 && [[0, 0], [0.16, 0], [-0.16, 0], [0, 0.16], [0, -0.16]].some(([dx, dz]) => {
          ray.set(from.set(x + dx, 5, z + dz), down);
          return ray.intersectObjects(big, false).length > 0;
        });
        const free = (x, z) => {
          const i = Math.floor((x - ox) / cell), k = Math.floor((z - oz) / cell);
          return i >= 0 && k >= 0 && i < nx && k < nz && !busy[k * nx + i] && sdRR(x, z, gx, gz, cr) < -0.3 && !covered(x, z);
        };
        const placed = [], far = (x, z, d) => placed.every(([px, pz]) => (px - x) * (px - x) + (pz - z) * (pz - z) > d * d);
        const tuftGeo = G('wTuft', () => {
          const blade = new T.ConeGeometry(0.045, 1, 4, 1, true); blade.translate(0, 0.5, 0);
          return merge([[0.27, 0.05, 0], [0.21, 0.42, 0.3], [0.2, 0.46, 2.4], [0.17, 0.5, 4.3], [0.15, 0.56, 5.5]]
            .map(([h, tilt, yaw]) => [blade, new T.Matrix4().makeRotationY(yaw).multiply(TRS(0.025, 0, 0, 0, 0, -tilt, 1, h, 1))]), false);
        });
        const petalGeo = G('wPetals', () => {
          const sp = new T.SphereGeometry(1, 8, 5);
          return merge(Array.from({ length: 5 }, (_, i) => { const a = (i / 5) * Math.PI * 2; return [sp, TRS(Math.cos(a) * 0.042, 0, Math.sin(a) * 0.042, 0, -a, 0, 0.04, 0.014, 0.026)]; }), false);
        });
        const eyeGeo = G('wFlowerEye', () => new T.SphereGeometry(0.026, 8, 6));
        const stemGeo = G('wStem', () => new T.CylinderGeometry(0.009, 0.011, 0.2, 5, 1, true));
        const leafGeo = G('wFlowerLeaf', () => new T.SphereGeometry(1, 6, 4));
        seed = 77;
        const D = batch(), span = () => rnd() * 2 - 1;
        // tufts come in little clumps of one to three
        for (let n = 0, k = 0, max = coarse ? 60 : 120; k < 2000 && n < max; k++) {
          const x = span() * gx, z = span() * gz;
          if (!free(x, z) || !far(x, z, 0.85)) continue;
          placed.push([x, z]);
          for (let j = 0, m = 1 + Math.floor(rnd() * 3); j < m; j++) {
            const tx = x + (j ? (rnd() - 0.5) * 0.55 : 0), tz = z + (j ? (rnd() - 0.5) * 0.55 : 0);
            if (j && !free(tx, tz)) continue;
            D.add(tuftGeo, rnd() < 0.55 ? mt.tuftDark : mt.tuftLight, TRS(tx, 0, tz, 0, rnd() * 6.28, 0, 0.75 + rnd() * 0.5)); n++;
          }
        }
        // flowers, one colour each
        const petals = [mt.white, mt.pink, mt.lilac, mt.yellow, mt.petalBlue, mt.white];
        for (let n = 0, k = 0, max = coarse ? 18 : 36; k < 2000 && n < max; k++) {
          const x = span() * gx, z = span() * gz;
          if (!free(x, z) || !far(x, z, 0.5)) continue;
          placed.push([x, z]);
          const pm = petals[Math.floor(rnd() * petals.length)], h = 0.12 + rnd() * 0.06;
          const base = TRS(x, 0, z, (rnd() - 0.5) * 0.3, rnd() * 6.28, (rnd() - 0.5) * 0.3, 1.7 + rnd() * 0.5);
          D.add(stemGeo, mt.stem, base.clone().multiply(TRS(0, h / 2, 0, 0, 0, 0, 1, h / 0.2, 1)));
          D.add(leafGeo, mt.stem, base.clone().multiply(TRS(0.03, h * 0.35, 0, 0, 0, 0.5, 0.04, 0.012, 0.02)));
          D.add(petalGeo, pm, base.clone().multiply(TRS(0, h, 0)));
          D.add(eyeGeo, pm === mt.yellow ? mt.star : mt.yellow, base.clone().multiply(TRS(0, h + 0.008, 0)));
          n++;
        }
        const lawn = D.build({ cast: true }); lawn.name = 'lawn'; W.add(lawn);
      };
    }

    // ---- little islands out at sea ----
    const islets = [
      { x: -17, z: -25, r: 3.0, kind: 'lighthouse' },
      { x: 19, z: -28, r: 4.0, palms: 2 },
      { x: 2, z: -43, r: 5.4, kind: 'house' },
      { x: -41, z: -9, r: 4.0, palms: 1 },
      { x: 42, z: -6, r: 3.6, palms: 2 },
      { x: -34, z: 31, r: 3.8, palms: 2 },
      { x: 34, z: 32, r: 4.4, palms: 1 }
    ];
    seed = 31;
    const IB = batch();
    let lighthouse = null;
    islets.forEach((it, i) => {
      const top = SEA_Y + 0.22, mh = it.r * 0.42;
      IB.add(G('wIsletSand', () => new T.CylinderGeometry(1, 1.2, 0.5, 22)), mt.sand, TRS(it.x, top - 0.25, it.z, 0, 0, 0, it.r, 1, it.r));
      IB.add(G('wMound', () => new T.SphereGeometry(1, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2)), mt.mound, TRS(it.x, top - 0.02, it.z, 0, rnd() * 6, 0, it.r * 0.74, mh, it.r * 0.74));
      for (let k = 0; k < (it.palms || 0); k++) {
        const a = rnd() * 6.28, d = it.r * (0.3 + rnd() * 0.25);
        addPalm(IB, mt, TRS(it.x + Math.cos(a) * d, top + mh * 0.55, it.z + Math.sin(a) * d, 0, -a + (rnd() - 0.5), 0, 1.35 + rnd() * 0.3));
      }
      for (let k = 0; k < 3; k++) {
        const a = rnd() * 6.28, d = it.r * 0.95, s = 0.3 + rnd() * 0.3;
        IB.add(G('wRock', () => new T.IcosahedronGeometry(1, 0)), mt.rock, TRS(it.x + Math.cos(a) * d, top - 0.05, it.z + Math.sin(a) * d, rnd() * 3, rnd() * 3, 0, s * 1.3, s, s));
      }
      mt.sea.uniforms.uIslets.value[i].set(it.x, it.z, it.r * 1.09);
      if (it.kind === 'house') {
        const h = K.house({ w: 1.6, d: 1.3, h: 0.95, color: C.cream, roof: C.red, at: [it.x, top + mh - 0.12, it.z], ry: 0.5 });
        h.scale.setScalar(1.25); W.add(h);
        addPalm(IB, mt, TRS(it.x + 2.1, top + mh * 0.5, it.z + 0.6, 0, 0.3, 0, 1.4));
        addPalm(IB, mt, TRS(it.x - 2.2, top + mh * 0.45, it.z - 0.4, 0, 2.8, 0, 1.2));
      }
      if (it.kind === 'lighthouse') {
        const g = new T.Group(); g.position.set(it.x, top + mh - 0.15, it.z);
        g.add(noRay(K.at(new T.Mesh(G('wLtTower', () => new T.CylinderGeometry(0.42, 0.62, 3.0, 18)), mt.lightTower), 0, 1.5, 0)));
        g.add(noRay(K.at(new T.Mesh(G('wLtGallery', () => new T.CylinderGeometry(0.64, 0.64, 0.12, 18)), mt.dark), 0, 3.05, 0)));
        g.add(noRay(K.at(new T.Mesh(G('wLtLamp', () => new T.CylinderGeometry(0.3, 0.3, 0.44, 12)), mt.lamp), 0, 3.33, 0)));
        g.add(noRay(K.at(new T.Mesh(G('wLtRoof', () => new T.ConeGeometry(0.48, 0.5, 18)), mt.red), 0, 3.8, 0)));
        const pivot = new T.Group(); pivot.position.y = 3.33; g.add(pivot);
        const beamGeo = G('wBeam', () => { const c = new T.ConeGeometry(1.1, 14, 20, 1, true); c.translate(0, -7, 0); c.rotateZ(Math.PI / 2); return c; });
        pivot.add(noRay(new T.Mesh(beamGeo, mt.beam)), noRay(K.rot(new T.Mesh(beamGeo, mt.beam), 0, Math.PI, 0)));
        const glow = noRay(new T.Sprite(mt.glow)); glow.scale.setScalar(4.5); glow.position.y = 3.33; g.add(glow);
        lighthouse = { g, pivot, glow };
        W.add(g);
      }
    });
    W.add(IB.build());

    // ---- clouds: low ones sit on the horizon, high ones for when you look up ----
    const clouds = [], cloudRing = new T.Group(); W.add(cloudRing);
    [
      [205, 35, 2.6, 1.6], [238, 44, 3.6, 2.1], [266, 33, 2.2, 1.35], [298, 47, 4.2, 2.3], [330, 37, 2.8, 1.6],
      [18, 45, 3.6, 2.0], [82, 42, 3.0, 1.8], [142, 50, 4.2, 2.2],
      [250, 75, 17, 3.6], [312, 88, 23, 4.2], [188, 82, 21, 3.8], [40, 78, 19, 3.5], [112, 92, 26, 4.4], [276, 110, 30, 5]
    ].forEach(([deg, r, y, s], i) => {
      if (coarse && i >= 12) return;
      const a = (deg * Math.PI) / 180, c = noRay(new T.Mesh(cloudGeo(i % 3), mt.clouds[i]));
      c.position.set(Math.cos(a) * r, y, Math.sin(a) * r); c.scale.setScalar(s); c.rotation.y = -a + Math.PI / 2;
      c.userData = { y, ph: i * 1.7 };
      cloudRing.add(c); clouds.push(c);
    });

    // ---- a sailboat going round the island ----
    const boat = new T.Group();
    {
      const hull = new T.Shape();
      hull.moveTo(-0.95, -0.36); hull.lineTo(0.45, -0.36); hull.quadraticCurveTo(1.05, -0.3, 1.32, 0); hull.quadraticCurveTo(1.05, 0.3, 0.45, 0.36);
      hull.lineTo(-0.95, 0.36); hull.quadraticCurveTo(-1.08, 0, -0.95, -0.36);
      boat.add(noRay(new T.Mesh(G('wHull', () => { const g = new T.ExtrudeGeometry(hull, { depth: 0.3, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.05, bevelSegments: 2, curveSegments: 8 }); g.rotateX(-Math.PI / 2); return g; }), mt.red)));
      boat.add(noRay(K.at(new T.Mesh(G('wDeck', () => new T.ShapeGeometry(hull, 8).rotateX(-Math.PI / 2).scale(0.9, 1, 0.84)), mt.deck), 0, 0.356, 0)));
      boat.add(noRay(K.at(new T.Mesh(G('wMast', () => new T.CylinderGeometry(0.035, 0.035, 1.95, 6)), mt.white), 0.1, 1.33, 0)));
      const tri = (key, pts) => G(key, () => { const s = new T.Shape(); s.moveTo(...pts[0]); s.lineTo(...pts[1]); s.lineTo(...pts[2]); s.closePath(); return new T.ShapeGeometry(s); });
      boat.add(noRay(new T.Mesh(tri('wSail', [[0.05, 0.5], [0.05, 2.25], [-0.88, 0.5]]), mt.sail)));
      boat.add(noRay(new T.Mesh(tri('wJib', [[0.16, 0.55], [0.16, 2.0], [0.98, 0.55]]), mt.jib)));
      boat.add(noRay(new T.Mesh(tri('wPennant', [[0.12, 2.32], [0.12, 2.12], [-0.3, 2.22]]), mt.pink)));
    }
    W.add(boat);
    const BA = gx + 6.5, BB = gz + 7.5;

    // ---- gulls ----
    const gullGeo = { body: G('wGullBody', () => new T.SphereGeometry(1, 10, 8)), wing: G('wGullWing', () => new T.BoxGeometry(0.24, 0.025, 0.56)), tip: G('wGullTip', () => new T.BoxGeometry(0.2, 0.03, 0.16)), beak: G('wGullBeak', () => new T.ConeGeometry(0.035, 0.12, 6).rotateZ(-Math.PI / 2)) };
    const gulls = [
      { c: [0, -gz - 9], r: 6.5, y: 4.2, w: 0.42 },
      { c: [-2, -gz - 11], r: 8.5, y: 5.4, w: -0.3 },
      { c: [3, -gz - 8], r: 4.5, y: 3.6, w: 0.55 },
      { c: [-gx - 8, -2], r: 6, y: 4.6, w: -0.38 }
    ].map((o, i) => {
      const g = new T.Group(), wings = [];
      const body = noRay(new T.Mesh(gullGeo.body, mt.white)); body.scale.set(0.3, 0.12, 0.12);
      const head = noRay(K.at(new T.Mesh(gullGeo.body, mt.white), 0.27, 0.06, 0)); head.scale.setScalar(0.1);
      g.add(body, head);
      g.add(noRay(K.at(new T.Mesh(gullGeo.beak, mt.beak), 0.41, 0.05, 0)));
      [-1, 1].forEach(sd => {
        const p = new T.Group(); p.position.set(0.02, 0.04, sd * 0.06);
        p.add(noRay(K.at(new T.Mesh(gullGeo.wing, mt.white), 0, 0, sd * 0.3)), noRay(K.at(new T.Mesh(gullGeo.tip, mt.tip), -0.01, 0, sd * 0.62)));
        g.add(p); wings.push([p, sd]);
      });
      g.scale.setScalar(1.35);
      W.add(g);
      return Object.assign({ g, wings, ph: i * 1.9 }, o);
    });

    // ---- a dolphin that jumps now and then (on the far side, so you can see it) ----
    const dolphin = new T.Group();
    {
      const body = noRay(new T.Mesh(G('wDolBody', () => new T.CapsuleGeometry(0.22, 0.9, 6, 14).rotateZ(Math.PI / 2)), mt.dolphin));
      const belly = noRay(K.at(new T.Mesh(G('wDolBelly', () => new T.CapsuleGeometry(0.15, 0.7, 6, 12).rotateZ(Math.PI / 2)), mt.belly), 0.05, -0.08, 0));
      const nose = noRay(K.at(new T.Mesh(G('wDolNose', () => new T.CapsuleGeometry(0.07, 0.18, 4, 8).rotateZ(Math.PI / 2)), mt.dolphin), 0.72, -0.04, 0));
      const fin = noRay(K.at(new T.Mesh(G('wDolFin', () => new T.ConeGeometry(0.1, 0.32, 6)), mt.dolphin), -0.1, 0.27, 0)); fin.rotation.z = 0.5;
      const tail = noRay(K.at(new T.Mesh(G('wDolTail', () => new T.BoxGeometry(0.16, 0.04, 0.5)), mt.dolphin), -0.74, 0.02, 0));
      const eye = noRay(K.at(new T.Mesh(G('wDolEye', () => new T.SphereGeometry(0.035, 8, 6)), mt.dark), 0.5, 0.06, 0.15));
      const eye2 = noRay(K.at(new T.Mesh(G('wDolEye', () => new T.SphereGeometry(0.035, 8, 6)), mt.dark), 0.5, 0.06, -0.15));
      dolphin.add(body, belly, nose, fin, tail, eye, eye2);
      dolphin.rotation.order = 'YXZ'; dolphin.visible = false; dolphin.scale.setScalar(1.2);
    }
    W.add(dolphin);
    const splashes = [0, 1].map(() => { const s = noRay(new T.Mesh(G('wSplash', () => new T.TorusGeometry(1, 0.07, 6, 28).rotateX(Math.PI / 2)), mt.splash.clone())); s.visible = false; s.position.y = SEA_Y + 0.02; W.add(s); return { s, t0: -9 }; });
    const dol = { next: 2.5, t0: -1, from: new T.Vector3(), dir: new T.Vector3(), si: 0 };
    const splash = (x, z, t) => { const sp = splashes[dol.si++ % 2]; sp.s.position.x = x; sp.s.position.z = z; sp.t0 = t; sp.s.visible = true; };

    // ---- a hot-air balloon, for anyone who looks up ----
    const balloon = new T.Group();
    const envelope = noRay(K.at(new T.Mesh(G('wEnvelope', () => new T.SphereGeometry(1, 20, 14)), mt.balloon), 0, 1.6, 0)); envelope.scale.set(1.25, 1.4, 1.25);
    balloon.add(envelope);
    balloon.add(noRay(K.at(new T.Mesh(G('wEnvBottom', () => new T.ConeGeometry(0.62, 0.9, 20, 1, true).rotateX(Math.PI)), mt.balloon), 0, 0.12, 0)));
    const basket = noRay(K.at(new T.Mesh(G('wBox', () => new T.BoxGeometry(1, 1, 1)), mt.basket), 0, -0.55, 0)); basket.scale.set(0.45, 0.32, 0.45);
    balloon.add(basket);
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([x, z]) => balloon.add(noRay(K.rod([x * 0.2, -0.4, z * 0.2], [x * 0.45, 0.2, z * 0.45], 0.012, 0x8a5a2e))));
    balloon.scale.setScalar(1.3);
    W.add(balloon);

    sc.add(W);

    // ---- day / sunset ----
    fx.mood = dark => {
      const P = dark ? MOOD.dusk : MOOD.day, u = mt.sky.uniforms, s = mt.sea.uniforms;
      srgb(P.zenith, u.uTop.value); srgb(P.sky, u.uMid.value); srgb(P.horizon, u.uBot.value);
      srgb(P.horizon, sc.fog.color);
      s.uDeep.value.setHex(P.deep); s.uMid.value.setHex(P.mid); s.uShallow.value.setHex(P.shallow); s.uFoam.value.setHex(P.foam);
      hemi.color.setHex(P.hemiSky); hemi.groundColor.setHex(P.hemiGround); hemi.intensity = P.hemiI;
      key.color.setHex(P.key); key.intensity = P.keyI;
      sun.position.fromArray(P.sun).normalize().multiplyScalar(200);
      face.material = P.dusk ? mt.sunDusk : mt.sunDay;
      mt.halo.color.setHex(P.halo); mt.halo.opacity = P.dusk ? 0.9 : 0.75;
      rays.visible = !P.dusk; stars.visible = P.dusk;
      mt.clouds.forEach(m => { m.color.setHex(P.cloud); m.emissive.setHex(P.cloudShade); });
      if (lighthouse) { lighthouse.pivot.visible = P.dusk; lighthouse.glow.visible = P.dusk; mt.glow.color.setHex(0xfff0a0); }
      mt.lamp.color.setHex(P.dusk ? 0xfff3a0 : 0xfff6dc);
      [mt.grass, mt.grassSide, mt.tuftDark, mt.tuftLight, mt.stem, mt.bush, mt.mound].forEach(m => { m.emissive.setHex(P.lawnGlow); m.emissiveIntensity = P.lawnGlowI; });
    };
    fx.mood(K.dark);

    // ---- every frame ----
    const v = new T.Vector3(), camDir = new T.Vector3();
    fx.update = (t, dt, cam, target) => {
      sky.position.copy(cam.position);
      sea.position.x = cam.position.x; sea.position.z = cam.position.z;
      const cd = cam.position.distanceTo(target);
      sc.fog.near = cd + 16; sc.fog.far = cd + 125;
      mt.sea.uniforms.uTime.value = t;
      mt.rays.rotation = t * 0.06;
      // clouds drift slowly round, bob a little, and fade out if they float between you and the island
      cloudRing.rotation.y = t * 0.006;
      clouds.forEach(c => {
        c.position.y = c.userData.y + Math.sin(t * 0.3 + c.userData.ph) * 0.25;
        c.getWorldPosition(v);
        const o = smooth(cd * 0.75, cd + 4, cam.position.distanceTo(v));
        c.material.opacity = o; c.visible = o > 0.02;
      });
      // boat
      const th = t * 0.045 + 1.2, bx = BA * Math.cos(th), bz = BB * Math.sin(th);
      boat.position.set(bx, SEA_Y - 0.1 + Math.sin(t * 1.6) * 0.05, bz);
      boat.rotation.set(Math.sin(t * 1.1) * 0.05, Math.atan2(-BB * Math.cos(th), -BA * Math.sin(th)), Math.sin(t * 1.4) * 0.06);
      // gulls
      gulls.forEach(gl => {
        const a = t * gl.w + gl.ph;
        gl.g.position.set(gl.c[0] + Math.cos(a) * gl.r, gl.y + Math.sin(t * 0.7 + gl.ph) * 0.3, gl.c[1] + Math.sin(a) * gl.r);
        gl.g.rotation.set(0, gl.w > 0 ? -a - Math.PI / 2 : -a + Math.PI / 2, (gl.w > 0 ? 1 : -1) * 0.25);
        const f = Math.sin(t * 6 + gl.ph * 3) * 0.5;
        gl.wings.forEach(([p, sd]) => { p.rotation.x = sd * f; });
      });
      // balloon
      balloon.position.set(-26 + Math.cos(t * 0.03) * 5, 13 + Math.sin(t * 0.4) * 0.5, -30 + Math.sin(t * 0.03) * 4);
      balloon.rotation.y = t * 0.05;
      // lighthouse
      if (lighthouse && lighthouse.pivot.visible) { lighthouse.pivot.rotation.y = t * 0.7; lighthouse.glow.scale.setScalar(4.2 + Math.sin(t * 3) * 0.4); }
      // dolphin: pick a spot on the far side of the island from the camera and jump across it
      if (dol.t0 < 0 && t > dol.next && hasIsland) {
        camDir.set(cam.position.x - target.x, 0, cam.position.z - target.z).normalize();
        for (let k = 0; k < 6; k++) {
          const ang = Math.atan2(-camDir.z, -camDir.x) + (Math.random() - 0.5) * 1.3, R = 14 + Math.random() * 8;
          const x = Math.cos(ang) * R, z = Math.sin(ang) * R;
          if (sdRR(x, z, gx + shore, gz + shore, cr + shore) > 3 && islets.every(it => Math.hypot(x - it.x, z - it.z) > it.r + 3)) {
            dol.dir.set(-camDir.z, 0, camDir.x).multiplyScalar(Math.random() < 0.5 ? 1 : -1);
            dol.from.set(x, 0, z); dol.t0 = t; dolphin.visible = true;
            splash(x - dol.dir.x * 1.8, z - dol.dir.z * 1.8, t);
            break;
          }
        }
        if (dol.t0 < 0) dol.next = t + 2;
      }
      if (dol.t0 >= 0) {
        const p = (t - dol.t0) / 1.7;
        if (p >= 1) {
          dolphin.visible = false; dol.t0 = -1; dol.next = t + 5 + Math.random() * 6;
          splash(dol.from.x + dol.dir.x * 1.8, dol.from.z + dol.dir.z * 1.8, t);
        } else {
          const s = (p - 0.5) * 3.6;
          dolphin.position.set(dol.from.x + dol.dir.x * s, SEA_Y - 0.35 + Math.sin(Math.PI * p) * 1.9, dol.from.z + dol.dir.z * s);
          dolphin.rotation.set(0, Math.atan2(-dol.dir.z, dol.dir.x), Math.atan2(1.9 * Math.PI * Math.cos(Math.PI * p), 3.6));
        }
      }
      splashes.forEach(sp => {
        if (!sp.s.visible) return;
        const p = (t - sp.t0) / 0.9;
        if (p >= 1) { sp.s.visible = false; return; }
        sp.s.scale.setScalar(0.3 + p * 1.4); sp.s.material.opacity = (1 - p) * 0.9;
      });
    };
    return fx;
  };
})();
