/* =========================================================
   K — a tiny 3D toolkit on top of three.js (r147)
   Two looks: "cartoon" (K.real: bright cel-shaded colours,
   rounded detailed devices, shadows, on a sunny island built
   by world.js) and "sketch" (toon shading + ink outlines).
   ========================================================= */
(function () {
  'use strict';
  const NET = (window.NET = window.NET || {});
  const T = window.THREE;
  const K = (NET.K = { ok: false, onTheme: [] });
  if (!T) return;
  K.ok = (function () {
    try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch (e) { return false; }
  })();

  // ---------- palette ----------
  const C = (K.C = {
    pink: 0xff5d8f, orange: 0xff9f1c, yellow: 0xffd23f, mint: 0x2fd6a0, teal: 0x00c2c7,
    blue: 0x3a86ff, purple: 0x8f5cff, red: 0xff4757, sky: 0x4cc9f0, lime: 0x9be15d,
    white: 0xfffdf6, cream: 0xf3ead7, grey: 0xb9bdd0, steel: 0x7d849f, dark: 0x3b3f58,
    ink: 0x26243a, screen: 0x1b2440, green: 0x4caf50, brown: 0xa0704a, water: 0x6ec6ff
  });
  K.css = n => (typeof n === 'string' ? n : '#' + (n >>> 0).toString(16).padStart(6, '0'));
  K.dark = false;

  // ---------- look: cartoon (default, flag K.real) or sketch ----------
  K.real = (function () { try { return localStorage.getItem('ns-style') !== 'sketch'; } catch (e) { return true; } })();
  K.onStyle = [];
  const colorMode = () => { if (T.ColorManagement) T.ColorManagement.legacyMode = !K.real; };
  colorMode();

  const V = (K.V = (x, y, z) => {
    if (Array.isArray(x)) return new T.Vector3(x[0], x[1], x[2]);
    if (x && x.isVector3) return x.clone();
    return new T.Vector3(x || 0, y || 0, z || 0);
  });
  K.E = {
    lin: p => p,
    inOut: p => (p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2),
    out: p => 1 - Math.pow(1 - p, 3),
    in: p => p * p * p,
    back: p => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(p - 1, 3) + c1 * Math.pow(p - 1, 2); }
  };

  // ---------- toon materials ----------
  // a toon ramp: how much of the sun reaches a face, from facing away (left) to facing it (right)
  const ramp = vals => {
    const t = new T.DataTexture(new Uint8Array(vals.flatMap(v => [v, v, v, 255])), vals.length, 1, T.RGBAFormat);
    t.minFilter = t.magFilter = T.NearestFilter; t.generateMipmaps = false; t.needsUpdate = true;
    return t;
  };
  const grad = ramp([105, 185, 255]);       // sketch: three hard bands
  const cgrad = ramp([70, 128, 200, 255]);   // cartoon: four friendly bands
  // cartoon rim light: a soft, sky-tinted glow along the edges of toon-shaded things. It only
  // switches on when a hemisphere light is in the scene, i.e. in the cartoon look.
  if (T.ShaderLib && T.ShaderLib.toon && T.ShaderLib.toon.fragmentShader.indexOf('#include <output_fragment>') >= 0) {
    T.ShaderLib.toon.fragmentShader = T.ShaderLib.toon.fragmentShader.replace('#include <output_fragment>', [
      '#if NUM_HEMI_LIGHTS > 0',
      '  float rimF = 1.0 - saturate( dot( normal, normalize( vViewPosition ) ) );',
      '  outgoingLight += hemisphereLights[ 0 ].skyColor * diffuseColor.rgb * smoothstep( 0.6, 0.95, rimF ) * 0.12;',
      '#endif',
      '#include <output_fragment>'].join('\n'));
  }
  K.toonMat = (o = {}) => {
    const m = new T.MeshToonMaterial({ color: o.color ?? 0xffffff, gradientMap: K.real ? cgrad : grad });
    if (o.map) m.map = o.map;
    if (o.emissive != null) { m.emissive = new T.Color(o.emissive); m.emissiveIntensity = o.ei ?? 1; }
    if (o.flat) m.flatShading = true;
    if (o.side) m.side = o.side;
    if (o.alphaTest) m.alphaTest = o.alphaTest;
    if (o.opacity != null && o.opacity < 1) { m.transparent = true; m.opacity = o.opacity; m.depthWrite = false; }
    return m;
  };

  K.envI = 0.5; // reflection strength for the few PBR materials chapters make themselves (globe, planets)

  // finishes still tune the colour a little in the cartoon look (metal reads lighter, glass bluer)
  const autoFin = c => (c === C.steel ? 'metal' : c === C.grey ? 'satin' : c === C.brown || c === C.green ? 'matte' : 'plastic');
  const mix = (a, b, k) => {
    const f = s => [(a >> s) & 255, (b >> s) & 255];
    const ch = s => { const [x, y] = f(s); return Math.round(x + (y - x) * k); };
    return (ch(16) << 16) | (ch(8) << 8) | ch(0);
  };
  // cartoon colour: a touch more saturated, and nothing near-black (darks lift towards a friendly slate)
  K.grade = c => {
    if (typeof c !== 'number') return c;
    const r = ((c >> 16) & 255) / 255, g = ((c >> 8) & 255) / 255, b = (c & 255) / 255;
    const mx = Math.max(r, g, b), mn = Math.min(r, g, b), L = (mx + mn) / 2, d = mx - mn;
    let h = 0, s = 0;
    if (d > 1e-6) {
      s = L > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
      h = (mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4) / 6;
    }
    s = Math.min(1, s * 1.12);
    const l = 0.17 + L * 0.83, q = l < 0.5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q;
    const f = t => { t = (t + 1) % 1; return t < 1 / 6 ? p + (q - p) * 6 * t : t < 1 / 2 ? q : t < 2 / 3 ? p + (q - p) * (2 / 3 - t) * 6 : p; };
    const to = v => Math.round(Math.min(1, Math.max(0, v)) * 255);
    return (to(f(h + 1 / 3)) << 16) | (to(f(h)) << 8) | to(f(h - 1 / 3));
  };
  const mcache = new Map();
  K.mat = (color, o = {}) => {
    const fin = K.real && !o.basic ? o.finish || autoFin(color) : '';
    const key = [K.real ? 'R' : 'T', color, o.opacity ?? 1, o.basic ? 'b' : 't', o.side || 0, fin, o.emissive ?? '', o.ei ?? ''].join('|');
    if (!o.fresh && mcache.has(key)) return mcache.get(key);
    let m;
    if (o.basic) { m = new T.MeshBasicMaterial({ color }); m.toneMapped = !K.real; }
    else if (K.real) {
      const col = K.grade(fin === 'metal' ? mix(color, 0xffffff, 0.22) : fin === 'glass' ? mix(color, 0x5b8fd9, 0.3) : color);
      m = K.toonMat({ color: col });
      if (o.emissive != null) { m.emissive = new T.Color(o.emissive === true ? col : o.emissive); m.emissiveIntensity = o.ei ?? 0.8; }
    } else m = new T.MeshToonMaterial({ color, gradientMap: grad });
    if (o.opacity != null && o.opacity < 1) { m.transparent = true; m.opacity = o.opacity; m.depthWrite = false; }
    if (o.side) m.side = o.side;
    if (!o.fresh) { m.userData.shared = true; mcache.set(key, m); }
    return m;
  };

  // ---------- shared geometry cache ----------
  const gcache = new Map();
  const G = (key, make) => {
    let g = gcache.get(key);
    if (!g) { g = make(); g.userData.shared = true; gcache.set(key, g); }
    return g;
  };
  K.geo = G;

  // ---------- ink outlines ----------
  K.inkMat = new T.LineBasicMaterial({ color: C.ink }); K.inkMat.userData.shared = true;
  K.hullMat = new T.MeshBasicMaterial({ color: C.ink, side: T.BackSide }); K.hullMat.userData.shared = true;
  const ecache = new Map();
  K.ink = (mesh, th = 25) => {
    if (K.real) return mesh;
    const geo = mesh.geometry;
    let eg;
    if (geo.userData.shared) {
      const k = geo.uuid + '|' + th;
      eg = ecache.get(k);
      if (!eg) { eg = new T.EdgesGeometry(geo, th); eg.userData.shared = true; ecache.set(k, eg); }
    } else eg = new T.EdgesGeometry(geo, th);
    const e = new T.LineSegments(eg, K.inkMat);
    e.raycast = () => {};
    mesh.add(e);
    return mesh;
  };
  K.hull = (mesh, k = 1.06) => {
    if (K.real) return mesh;
    const h = new T.Mesh(mesh.geometry, K.hullMat);
    h.scale.setScalar(k); h.raycast = () => {};
    mesh.add(h);
    return mesh;
  };
  K.setTheme = dark => {
    K.dark = !!dark;
    const ink = dark ? 0x070912 : C.ink;
    K.inkMat.color.setHex(ink); K.hullMat.color.setHex(ink);
    K.onTheme.forEach(f => { try { f(K.dark); } catch (e) { console.warn(e); } });
  };
  K.setStyle = real => {
    K.real = !!real;
    try { localStorage.setItem('ns-style', K.real ? 'real' : 'sketch'); } catch (e) {}
    colorMode();
    mcache.forEach(m => m.dispose()); mcache.clear();
    dmc.forEach(m => m.dispose()); dmc.clear();
    TX.forEach(t => t.dispose()); TX.clear();
    const ink = K.dark ? 0x070912 : C.ink;
    K.inkMat.color.setHex(ink); K.hullMat.color.setHex(ink);
    K.onStyle.forEach(f => { try { f(K.real); } catch (e) { console.warn(e); } });
  };

  // ---------- primitives ----------
  K.shadow = (m, o = {}) => {
    const mm = m.material, solid = mm && !mm.transparent && !mm.isMeshBasicMaterial && !mm.wireframe;
    m.castShadow = !!solid && o.shadow !== false; m.receiveShadow = !!solid;
    return m;
  };
  const mk = (geo, color, o = {}) => {
    const m = new T.Mesh(geo, o.mat || K.mat(color, o));
    if (K.real) K.shadow(m, o);
    else if (o.ink !== false) {
      if (o.hull) K.hull(m, o.hull === true ? 1.06 : o.hull);
      else K.ink(m, o.th || 25);
    }
    return m;
  };
  K.mesh = mk;
  const r2 = n => Math.round(n * 1000) / 1000;
  K.box = (w, h, d, color, o = {}) => {
    if (K.real && o.round !== false && T.RoundedBoxGeometry) {
      const mn = Math.min(w, h, d), r = Math.min(o.radius ?? Math.min(0.05, mn * 0.2), mn / 2);
      const seg = mn < 0.12 ? 1 : 2;
      if (r >= 0.004) return mk(G(`rb${r2(w)},${r2(h)},${r2(d)},${r2(r)},${seg}`, () => new T.RoundedBoxGeometry(w, h, d, seg, r)), color, o);
    }
    return mk(G(`b${r2(w)},${r2(h)},${r2(d)}`, () => new T.BoxGeometry(w, h, d)), color, o);
  };
  K.cyl = (rt, rb, h, color, o = {}) => {
    const seg = o.seg || 24;
    return mk(G(`c${r2(rt)},${r2(rb)},${r2(h)},${seg},${o.open ? 1 : 0}`, () => new T.CylinderGeometry(rt, rb, h, seg, 1, !!o.open)), color, o);
  };
  K.sphere = (r, color, o = {}) => {
    const seg = o.seg || 20;
    return mk(G(`s${r2(r)},${seg}`, () => new T.SphereGeometry(r, seg, Math.max(8, (seg * 0.7) | 0))), color, Object.assign({ hull: true }, o));
  };
  K.cone = (r, h, color, o = {}) => mk(G(`k${r2(r)},${r2(h)},${o.seg || 16}`, () => new T.ConeGeometry(r, h, o.seg || 16)), color, o);
  K.torus = (r, t, color, o = {}) => mk(G(`t${r2(r)},${r2(t)},${r2(o.arc || 6.2832)}`, () => new T.TorusGeometry(r, t, 10, 36, o.arc || Math.PI * 2)), color, Object.assign({ ink: false }, o));
  K.at = (obj, x, y, z) => { obj.position.set(x, y, z); return obj; };
  K.rot = (obj, x, y, z) => { obj.rotation.set(x || 0, y || 0, z || 0); return obj; };
  K.group = (...kids) => { const g = new T.Group(); kids.forEach(k => k && g.add(k)); return g; };

  // blinking LED helper (per-object, so they do not sync)
  const blink = (led, rate) => {
    const ph = Math.random() * 10, r = rate || 2 + Math.random() * 5;
    led.userData.tick = t => { led.visible = Math.sin(t * r + ph) > -0.4; };
    return led;
  };
  K.led = (color, x, y, z, s = 0.05) => blink(K.at(K.box(s, s, s * 0.6, color, { basic: true, ink: false, round: false }), x, y, z));

  // ---------- canvas helpers ----------
  const rr = (ctx, x, y, w, h, r) => {
    ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  };
  K.rr = rr;
  const FONT = '"Kalam", "Patrick Hand", "Comic Sans MS", cursive';
  // canvas texture in the right colour space for the current look
  K.ctex = cv => { const t = new T.CanvasTexture(cv); if (K.real) t.encoding = T.sRGBEncoding; return t; };

  // ---------- labels (always-on-top sprites) ----------
  K.label = (text, o = {}) => {
    const cv = document.createElement('canvas');
    const ctx = cv.getContext('2d');
    const mat = new T.SpriteMaterial({ transparent: true, depthTest: !!o.depthTest, depthWrite: false, toneMapped: false, fog: false });
    const sp = new T.Sprite(mat);
    sp.renderOrder = 30;
    sp.raycast = () => {};
    const opts = Object.assign({}, o);
    const draw = t => {
      const lines = String(t).split('\n');
      const fs = 50, pad = 20, lh = fs * 1.18;
      const font = `700 ${fs}px ${FONT}`;
      ctx.font = font;
      const w = Math.ceil(Math.max(...lines.map(l => ctx.measureText(l).width)) + pad * 2 + 8);
      const h = Math.ceil(lines.length * lh + pad + 8);
      cv.width = w; cv.height = h;
      ctx.font = font;
      const bg = opts.bg ?? '#fffdf6';
      if (bg !== 'none') {
        ctx.fillStyle = 'rgba(0,0,0,0.22)'; rr(ctx, 8, 9, w - 12, h - 12, 18); ctx.fill();
        ctx.fillStyle = K.css(bg); rr(ctx, 4, 4, w - 12, h - 12, 18); ctx.fill();
        ctx.lineWidth = 5; ctx.strokeStyle = K.css(opts.border ?? opts.color ?? '#26243a'); ctx.stroke();
      }
      ctx.fillStyle = K.css(opts.fg ?? '#26243a');
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      lines.forEach((l, i) => ctx.fillText(l, (w - 8) / 2, 4 + pad / 2 + lh * (i + 0.5) + 2));
      if (mat.map) mat.map.dispose();
      const tex = K.ctex(cv);
      tex.minFilter = T.LinearFilter; tex.generateMipmaps = false;
      mat.map = tex; mat.needsUpdate = true;
      const H = (opts.size ?? 0.4) * (h / (lh + pad + 8));
      sp.scale.set(H * w / h, H, 1);
      sp.userData.text = t;
    };
    sp.userData.set = (t, oo) => { if (oo) Object.assign(opts, oo); draw(t); };
    draw(text);
    if (opts.y != null) sp.position.y = opts.y;
    return sp;
  };
  // attach a label above an object
  K.tag = (obj, text, y = 1.6, o = {}) => {
    const l = K.label(text, o); l.position.set(o.x || 0, y, o.z || 0); obj.add(l); obj.userData.tag = l; return l;
  };

  // ---------- screens ----------
  const UI = 'system-ui, -apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
  const realScreen = (content, bg, fg) => {
    const W = 512, H = 336, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const c = cv.getContext('2d');
    const SR = T.SRGBColorSpace || 'srgb', hsl = {};
    new T.Color(K.css(bg ?? '#1b2440')).getHSL(hsl, SR);
    const tone = (dl, ds = 0) => '#' + new T.Color().setHSL(hsl.h, Math.min(1, hsl.s + ds), Math.min(0.95, Math.max(0.03, hsl.l + dl)), SR).getHexString();
    // wallpaper: soft diagonal gradient with two gentle glows
    const g = c.createLinearGradient(0, 0, W, H); g.addColorStop(0, tone(0.16, 0.1)); g.addColorStop(1, tone(-0.08)); c.fillStyle = g; c.fillRect(0, 0, W, H);
    [[W * 0.2, H * 0.15, 260, 'rgba(255,255,255,0.18)'], [W * 0.85, H * 0.95, 300, 'rgba(0,0,0,0.25)']].forEach(([x, y, r, col]) => {
      const rg = c.createRadialGradient(x, y, 0, x, y, r); rg.addColorStop(0, col); rg.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = rg; c.fillRect(0, 0, W, H);
    });
    // menu / status bar
    c.fillStyle = 'rgba(255,255,255,0.14)'; c.fillRect(0, 0, W, 30);
    c.fillStyle = 'rgba(255,255,255,0.85)'; c.font = `600 17px ${UI}`; c.textBaseline = 'middle'; c.textAlign = 'right'; c.fillText('9:41', W - 14, 16);
    c.fillRect(W - 92, 9, 26, 13); c.fillStyle = 'rgba(255,255,255,0.4)'; c.fillRect(W - 66, 12, 3, 7);
    ['#ff605c', '#ffbd44', '#00ca4e'].forEach((col, i) => { c.fillStyle = col; c.beginPath(); c.arc(18 + i * 20, 15, 6, 0, 7); c.fill(); });
    const lines = String(content ?? '').split('\n');
    const big = lines.length === 1 && [...lines[0]].length <= 3;
    c.textAlign = 'center'; c.textBaseline = 'middle';
    if (big) {
      // an app-style card with the picture in it
      c.fillStyle = 'rgba(255,255,255,0.16)'; rr(c, W / 2 - 92, 72, 184, 184, 40); c.fill();
      c.strokeStyle = 'rgba(255,255,255,0.28)'; c.lineWidth = 2; c.stroke();
      c.font = `150px ${UI}`; c.fillStyle = '#fff'; c.fillText(lines[0], W / 2, 172);
    } else {
      const fs = lines.length > 2 ? 52 : 66;
      c.fillStyle = 'rgba(0,0,0,0.22)'; rr(c, 26, 52, W - 52, H - 78, 22); c.fill();
      c.font = `700 ${fs}px ${UI}`; c.fillStyle = K.css(fg ?? '#ffffff');
      lines.forEach((l, i) => c.fillText(l, W / 2, 52 + (H - 78) / 2 + (i - (lines.length - 1) / 2) * fs * 1.18, W - 70));
    }
    // a faint vignette at the edges, like a real panel
    const vg = c.createRadialGradient(W / 2, H / 2, H * 0.4, W / 2, H / 2, W * 0.62); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,0.22)');
    c.fillStyle = vg; c.fillRect(0, 0, W, H);
    const tex = K.ctex(cv); tex.anisotropy = 4;
    return tex;
  };
  K.screenTex = (content, bg, fg) => {
    if (K.real) return realScreen(content, bg, fg);
    const cv = document.createElement('canvas'); cv.width = 256; cv.height = 168;
    const ctx = cv.getContext('2d');
    ctx.fillStyle = K.css(bg ?? '#1b2440'); ctx.fillRect(0, 0, 256, 168);
    ctx.fillStyle = 'rgba(255,255,255,0.08)'; ctx.fillRect(0, 0, 256, 22);
    ctx.fillStyle = '#ff5d8f'; ctx.beginPath(); ctx.arc(14, 11, 5, 0, 7); ctx.fill();
    ctx.fillStyle = '#ffd23f'; ctx.beginPath(); ctx.arc(30, 11, 5, 0, 7); ctx.fill();
    ctx.fillStyle = '#2fd6a0'; ctx.beginPath(); ctx.arc(46, 11, 5, 0, 7); ctx.fill();
    const lines = String(content ?? '').split('\n');
    const big = lines.length === 1 && [...lines[0]].length <= 3;
    const fs = big ? 86 : lines.length > 2 ? 30 : 38;
    ctx.font = `700 ${fs}px ${FONT}`; ctx.fillStyle = K.css(fg ?? '#ffffff');
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    lines.forEach((l, i) => ctx.fillText(l, 128, 95 + (i - (lines.length - 1) / 2) * fs * 1.15));
    const tex = K.ctex(cv); tex.minFilter = T.LinearFilter; tex.generateMipmaps = false;
    return tex;
  };
  const screen = (w, h, content, bg) => {
    const mat = K.real
      ? new T.MeshStandardMaterial({ color: 0x000000, emissive: 0xffffff, emissiveMap: K.screenTex(content, bg), emissiveIntensity: 1.12, roughness: 0.1, metalness: 0, envMapIntensity: 0.55 })
      : new T.MeshBasicMaterial({ color: 0xffffff, map: K.screenTex(content, bg), toneMapped: false });
    const m = new T.Mesh(new T.PlaneGeometry(w, h), mat);
    m.raycast = () => {};
    return m;
  };
  K.setScreen = (dev, content, bg, fg) => {
    const m = dev && dev.userData.screen; if (!m) return;
    const slot = m.material.emissiveMap ? 'emissiveMap' : 'map';
    if (m.material[slot]) m.material[slot].dispose();
    m.material[slot] = K.screenTex(content, bg, fg); m.material.needsUpdate = true;
  };

  // ---------- detail textures for the cartoon look (ports, vents, keys, drive bays, solar cells) ----------
  const TX = new Map();
  const canvas = (w, h) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; return [cv, cv.getContext('2d')]; };
  const MAKE = {
    keys() {
      const [cv, c] = canvas(512, 224), kh = 34, gap = 8;
      [14, 14, 13, 12].forEach((n, r) => {
        const off = r * 10, kw = (512 - off * 2 - gap * (n + 1)) / n;
        for (let i = 0; i < n; i++) {
          const x = off + gap + i * (kw + gap), y = gap + r * (kh + gap);
          c.fillStyle = '#1d2028'; rr(c, x, y, kw, kh, 6); c.fill();
          c.fillStyle = 'rgba(255,255,255,0.09)'; rr(c, x + 3, y + 3, kw - 6, kh * 0.42, 5); c.fill();
        }
      });
      const y = gap + 4 * (kh + gap);
      c.fillStyle = '#1d2028';
      [[18, 110], [138, 236], [384, 110]].forEach(([x, w]) => { rr(c, x, y, w, kh, 6); c.fill(); });
      return cv;
    },
    vents() {
      const [cv, c] = canvas(256, 256);
      for (let r = 0; r < 14; r++) { c.fillStyle = '#0c0e13'; rr(c, 14, 10 + r * 17.5, 228, 8, 4); c.fill(); }
      return cv;
    },
    ports() {
      const [cv, c] = canvas(1024, 64);
      c.fillStyle = '#1b1e26'; c.fillRect(0, 0, 1024, 64);
      for (let i = 0; i < 8; i++) {
        const x = i * 128 + 24;
        c.fillStyle = '#a7afc0'; rr(c, x, 8, 80, 48, 4); c.fill();
        c.fillStyle = '#07080b'; c.fillRect(x + 6, 14, 68, 36); c.fillRect(x + 28, 44, 24, 10);
        c.fillStyle = '#d4af37'; for (let k = 0; k < 8; k++) c.fillRect(x + 12 + k * 7.5, 16, 3, 9);
      }
      return cv;
    },
    drives() {
      const [cv, c] = canvas(512, 128);
      c.fillStyle = '#262a33'; c.fillRect(0, 0, 512, 128);
      for (let i = 0; i < 6; i++) {
        const x = 6 + i * 84;
        c.fillStyle = '#434a5a'; rr(c, x, 8, 78, 112, 5); c.fill();
        c.strokeStyle = '#6b7488'; c.lineWidth = 2; c.stroke();
        c.fillStyle = '#1a1d24'; for (let k = 0; k < 7; k++) c.fillRect(x + 10, 18 + k * 11, 58, 5);
        c.fillStyle = '#8f98ab'; rr(c, x + 8, 98, 62, 14, 4); c.fill();
        c.fillStyle = i % 3 ? '#38f28f' : '#4cc9f0'; c.beginPath(); c.arc(x + 66, 90, 3.5, 0, 7); c.fill();
      }
      return cv;
    },
    cells() {
      const [cv, c] = canvas(512, 256);
      const g = c.createLinearGradient(0, 0, 512, 256); g.addColorStop(0, '#13235a'); g.addColorStop(0.5, '#25408f'); g.addColorStop(1, '#13235a');
      c.fillStyle = g; c.fillRect(0, 0, 512, 256);
      c.strokeStyle = '#b9c6ea'; c.lineWidth = 3;
      for (let i = 0; i <= 8; i++) { c.beginPath(); c.moveTo(i * 64, 0); c.lineTo(i * 64, 256); c.stroke(); }
      for (let j = 0; j <= 4; j++) { c.beginPath(); c.moveTo(0, j * 64); c.lineTo(512, j * 64); c.stroke(); }
      return cv;
    },
    shingles() {
      const [cv, c] = canvas(256, 256);
      c.fillStyle = '#000'; c.fillRect(0, 0, 256, 256);
      for (let r = 0; r < 8; r++) for (let i = -1; i < 9; i++) {
        const x = i * 32 + (r % 2) * 16, y = r * 32;
        c.fillStyle = `rgba(255,255,255,${0.78 + ((i * 7 + r * 3) % 5) * 0.05})`; rr(c, x + 1, y + 1, 30, 30, 4); c.fill();
      }
      return cv;
    }
  };
  const tex = name => {
    let t = TX.get(name);
    if (!t) { t = K.ctex(MAKE[name]()); t.anisotropy = 4; TX.set(name, t); }
    return t;
  };
  const dmc = new Map();
  // a thin textured plane stuck onto a surface (does not get recoloured by s.color)
  const decal = (w, h, name, o = {}) => {
    const key = [name, o.alpha ? 1 : 0, o.rough ?? '', o.metal ?? ''].join('|');
    let mat = dmc.get(key);
    if (!mat) {
      mat = K.toonMat({ map: tex(name), alphaTest: o.alpha ? 0.5 : 0 });
      Object.assign(mat, { polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
      mat.userData.shared = true; dmc.set(key, mat);
    }
    const m = new T.Mesh(G(`pl${r2(w)},${r2(h)}`, () => new T.PlaneGeometry(w, h)), mat);
    m.raycast = () => {}; m.receiveShadow = true;
    return m;
  };
  const flat = m => { m.rotation.x = -Math.PI / 2; return m; };
  // a thin rod between two points (for lattice towers, arms, braces)
  K.rod = (a, b, r, color, o = {}) => {
    const A = V(a), B = V(b), d = B.clone().sub(A), len = d.length();
    const m = mk(G(`rod${o.seg || 6}`, () => new T.CylinderGeometry(1, 1, 1, o.seg || 6)), color, Object.assign({ ink: false }, o));
    m.scale.set(r, len, r); m.position.copy(A).addScaledVector(d, 0.5);
    m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize());
    return m;
  };
  const lathe = (key, pts, color, o) => mk(G(key, () => new T.LatheGeometry(pts.map(([x, y]) => new T.Vector2(x, y)), 40)), color, Object.assign({ ink: false, side: T.DoubleSide }, o));

  // ---------- devices ----------
  K.pc = (o = {}) => {
    const col = o.color ?? C.blue, g = new T.Group(), R = K.real;
    if (!R) {
      g.add(K.at(K.box(1.25, 0.84, 0.09, col), 0, 0.8, 0));
      g.add(K.at(K.box(0.1, 0.34, 0.08, C.grey), 0, 0.2, -0.02));
      g.add(K.at(K.box(0.56, 0.06, 0.34, C.grey), 0, 0.03, 0));
      g.add(K.at(K.box(0.95, 0.05, 0.3, C.white), 0, 0.025, 0.48));
      if (o.tower !== false) {
        g.add(K.at(K.box(0.36, 0.86, 0.8, col), 0.95, 0.43, -0.05));
        g.add(K.led(C.mint, 0.95, 0.72, 0.36));
      }
    } else {
      g.add(K.at(K.box(1.25, 0.84, 0.07, o.monitor ?? 0x34383f, { finish: 'satin', raw: true }), 0, 0.8, -0.012));
      g.add(K.at(K.box(0.3, 0.016, 0.03, col, { finish: 'satin', round: false }), 0, 0.395, 0.03));
      g.add(K.at(K.box(1.21, 0.8, 0.012, C.ink, { finish: 'glass', round: false }), 0, 0.8, 0.029));
      const neck = K.at(K.box(0.12, 0.44, 0.05, C.grey, { finish: 'metal' }), 0, 0.3, -0.1); neck.rotation.x = 0.12; g.add(neck);
      g.add(K.at(K.box(0.5, 0.025, 0.32, C.grey, { finish: 'metal' }), 0, 0.0125, -0.07));
      g.add(K.at(K.box(0.95, 0.025, 0.3, 0xd9dde6, { finish: 'satin' }), 0, 0.0125, 0.48));
      g.add(flat(K.at(decal(0.9, 0.27, 'keys', { alpha: true, rough: 0.45 }), 0, 0.026, 0.48)));
      const mouse = K.at(K.sphere(0.07, 0xe9ecf2, { finish: 'gloss' }), 0.66, 0.018, 0.5); mouse.scale.set(0.75, 0.4, 1.1); g.add(mouse);
      if (o.tower !== false) {
        g.add(K.at(K.box(0.36, 0.86, 0.8, col, { finish: 'satin' }), 0.95, 0.43, -0.05));
        g.add(K.at(K.box(0.32, 0.82, 0.012, 0x2c303a, { finish: 'satin', round: false }), 0.95, 0.43, 0.353));
        g.add(K.at(decal(0.24, 0.5, 'vents', { alpha: true }), 0.95, 0.36, 0.3605));
        g.add(K.led(C.mint, 0.95, 0.74, 0.362));
      }
    }
    const s = K.at(screen(1.1, 0.7, o.screen ?? '🙂', o.bg), 0, 0.8, R ? 0.037 : 0.047); g.add(s);
    g.userData.screen = s;
    return named(g, o, 1.65);
  };
  K.laptop = (o = {}) => {
    const col = o.color ?? C.purple, g = new T.Group(), R = K.real;
    const lid = new T.Group(); lid.position.set(0, 0.06, -0.25); lid.rotation.x = -0.22;
    if (!R) {
      g.add(K.at(K.box(1.05, 0.06, 0.72, col), 0, 0.03, 0.1));
      g.add(K.at(K.box(0.9, 0.012, 0.36, C.grey), 0, 0.066, 0.06));
      lid.add(K.at(K.box(1.05, 0.7, 0.05, col), 0, 0.35, 0));
    } else {
      lid.position.y = 0.05;
      g.add(K.at(K.box(1.05, 0.05, 0.72, col, { finish: 'satin' }), 0, 0.025, 0.1));
      g.add(flat(K.at(decal(0.9, 0.3, 'keys', { alpha: true, rough: 0.45 }), 0, 0.0505, -0.03)));
      g.add(K.at(K.box(0.36, 0.006, 0.18, C.grey, { finish: 'satin', round: false }), 0, 0.051, 0.3));
      lid.add(K.at(K.box(1.05, 0.7, 0.04, col, { finish: 'satin' }), 0, 0.35, 0));
      lid.add(K.at(K.box(1.01, 0.66, 0.008, C.ink, { finish: 'glass', round: false }), 0, 0.35, 0.021));
    }
    const s = K.at(screen(0.94, 0.6, o.screen ?? '😀', o.bg), 0, 0.36, R ? 0.0265 : 0.027); lid.add(s);
    g.add(lid);
    g.userData.screen = s;
    return named(g, o, 1.25);
  };
  K.phone = (o = {}) => {
    const col = o.color ?? C.pink, g = new T.Group(), R = K.real;
    const b = new T.Group(); b.rotation.x = -0.25; b.position.y = 0.04;
    if (!R) b.add(K.at(K.box(0.4, 0.78, 0.06, col), 0, 0.39, 0));
    else {
      b.add(K.at(K.box(0.4, 0.78, 0.06, col, { finish: 'satin', radius: 0.028 }), 0, 0.39, 0));
      b.add(K.at(K.box(0.384, 0.764, 0.006, C.ink, { finish: 'glass', radius: 0.003 }), 0, 0.39, 0.029));
      b.add(K.at(K.box(0.13, 0.13, 0.02, C.ink, { finish: 'glass' }), 0.09, 0.66, -0.035));
    }
    const s = K.at(screen(0.34, 0.66, o.screen ?? '📱', o.bg), 0, 0.4, R ? 0.0335 : 0.032); b.add(s);
    g.add(b);
    g.add(K.at(K.box(0.3, 0.05, 0.3, C.grey, R ? { finish: 'metal' } : {}), 0, 0.025, -0.08));
    g.userData.screen = s;
    return named(g, o, 1.15);
  };
  K.tv = (o = {}) => {
    const g = new T.Group(), R = K.real;
    g.add(K.at(K.box(1.6, 0.95, R ? 0.06 : 0.08, o.color ?? C.dark, R ? { finish: 'satin' } : {}), 0, 0.85, 0));
    if (R) g.add(K.at(K.box(1.57, 0.92, 0.01, C.ink, { finish: 'glass', round: false }), 0, 0.85, 0.031));
    const s = K.at(screen(1.48, 0.83, o.screen ?? '🎮', o.bg), 0, 0.85, R ? 0.037 : 0.045); g.add(s);
    g.add(K.at(K.box(0.08, 0.36, 0.08, C.grey, R ? { finish: 'metal' } : {}), 0, 0.2, 0));
    g.add(K.at(K.box(0.7, 0.05, 0.3, C.grey, R ? { finish: 'metal' } : {}), 0, 0.025, 0));
    g.userData.screen = s;
    return named(g, o, 1.65);
  };
  K.printer = (o = {}) => {
    const g = new T.Group();
    if (!K.real) {
      g.add(K.at(K.box(0.95, 0.42, 0.7, o.color ?? C.white), 0, 0.21, 0));
      g.add(K.at(K.box(0.7, 0.06, 0.25, C.grey), 0, 0.44, -0.18));
      g.add(K.at(K.box(0.6, 0.03, 0.4, C.white), 0, 0.2, 0.42));
    } else {
      g.add(K.at(K.box(0.95, 0.4, 0.7, o.color ?? C.white), 0, 0.2, 0));
      g.add(K.at(K.box(0.93, 0.05, 0.68, 0xdfe2e8, { finish: 'satin' }), 0, 0.425, 0));
      const tray = K.at(K.box(0.7, 0.26, 0.02, C.grey, { finish: 'satin' }), 0, 0.56, -0.33); tray.rotation.x = -0.35; g.add(tray);
      const sheet = K.at(K.box(0.6, 0.22, 0.006, 0xffffff, { finish: 'paper', round: false }), 0, 0.57, -0.315); sheet.rotation.x = -0.35; g.add(sheet);
      g.add(K.at(K.box(0.6, 0.015, 0.34, C.grey, { finish: 'satin' }), 0, 0.14, 0.45));
      g.add(K.at(K.box(0.5, 0.006, 0.28, 0xffffff, { finish: 'paper', round: false }), 0, 0.151, 0.46));
      const pan = K.at(K.box(0.26, 0.02, 0.1, C.ink, { finish: 'glass' }), 0.26, 0.455, 0.28); pan.rotation.x = 0.25; g.add(pan);
    }
    g.add(K.led(C.mint, 0.35, 0.36, 0.36));
    return named(g, o, 1.0);
  };
  K.server = (o = {}) => {
    const g = new T.Group(), h = o.h ?? 1.9, col = o.color ?? C.dark, R = K.real;
    g.add(K.at(K.box(0.95, h, 0.85, col, R ? { finish: 'satin' } : {}), 0, h / 2, 0));
    const n = Math.max(1, Math.floor((h - 0.1) / 0.32));
    for (let i = 0; i < n; i++) {
      const y = 0.2 + i * 0.32;
      g.add(K.at(K.box(0.8, 0.22, R ? 0.03 : 0.04, o.blade ?? C.steel, R ? { finish: 'metal' } : {}), 0, y, 0.43));
      if (R) g.add(K.at(decal(0.54, 0.17, 'drives', { rough: 0.5, metal: 0.3 }), -0.1, y, 0.4455));
      g.add(K.led(C.mint, 0.22, y, 0.46)); g.add(K.led(C.yellow, 0.3, y, 0.46)); g.add(K.led(C.sky, 0.38, y, 0.46));
    }
    if (o.stripe) g.add(K.at(K.box(0.97, 0.12, 0.87, o.stripe), 0, h - 0.12, 0));
    if (R) [-1, 1].forEach(sx => g.add(K.at(K.box(0.03, h - 0.06, 0.05, C.grey, { finish: 'metal' }), sx * 0.46, h / 2, 0.44)));
    return named(g, o, h + 0.45);
  };
  K.router = (o = {}) => {
    const g = new T.Group(), col = o.color ?? C.orange, R = K.real;
    if (!R) {
      g.add(K.at(K.box(1.0, 0.24, 0.66, col), 0, 0.12, 0));
      [-0.36, 0, 0.36].forEach((x, i) => {
        const a = K.at(K.cyl(0.03, 0.03, 0.6, C.dark, { seg: 8 }), x, 0.5, -0.26); a.rotation.z = (i - 1) * -0.3; g.add(a);
      });
    } else {
      g.add(K.at(K.box(1.0, 0.24, 0.66, col, { finish: 'gloss', radius: 0.07 }), 0, 0.12, 0));
      g.add(flat(K.at(decal(0.7, 0.34, 'vents', { alpha: true }), 0, 0.2405, -0.05)));
      g.add(K.at(K.box(0.86, 0.07, 0.012, C.ink, { finish: 'glass', round: false }), 0, 0.13, 0.333));
      [-0.36, 0, 0.36].forEach((x, i) => {
        const p = new T.Group(); p.position.set(x, 0.2, -0.27); p.rotation.z = (i - 1) * -0.3;
        p.add(K.sphere(0.045, C.ink, { finish: 'rubber' }));
        p.add(K.at(K.cyl(0.022, 0.032, 0.56, C.ink, { seg: 12, finish: 'rubber' }), 0, 0.3, 0));
        p.add(K.at(K.sphere(0.023, C.ink, { finish: 'rubber', seg: 10 }), 0, 0.58, 0));
        g.add(p);
      });
    }
    for (let i = 0; i < 5; i++) g.add(K.led(i % 2 ? C.mint : C.sky, -0.32 + i * 0.16, 0.14, R ? 0.342 : 0.34));
    return named(g, o, 1.25);
  };
  K.sw = (o = {}) => {
    const g = new T.Group(), R = K.real;
    g.add(K.at(K.box(1.4, 0.18, 0.55, o.color ?? C.teal, R ? { finish: 'satin' } : {}), 0, 0.09, 0));
    if (R) {
      g.add(K.at(K.box(1.34, 0.15, 0.01, 0x2a2e38, { finish: 'satin', round: false }), 0, 0.09, 0.276));
      g.add(K.at(decal(1.28, 0.08, 'ports', { rough: 0.6, metal: 0.3 }), 0, 0.068, 0.2815));
      [-1, 1].forEach(sx => g.add(K.at(K.box(0.05, 0.16, 0.06, C.grey, { finish: 'metal' }), sx * 0.725, 0.09, 0.25)));
    }
    for (let i = 0; i < 8; i++) {
      if (!R) g.add(K.at(K.box(0.1, 0.07, 0.03, C.dark), -0.56 + i * 0.16, 0.08, 0.28));
      g.add(K.led(C.lime, -0.56 + i * 0.16, R ? 0.135 : 0.145, R ? 0.284 : 0.28, R ? 0.03 : 0.035));
    }
    return named(g, o, 0.85);
  };
  K.modem = (o = {}) => {
    const g = new T.Group(), R = K.real;
    g.add(K.at(K.box(0.3, 0.8, 0.6, o.color ?? C.white, R ? { finish: 'gloss', radius: 0.06 } : {}), 0, 0.4, 0));
    if (R) g.add(flat(K.at(decal(0.2, 0.46, 'vents', { alpha: true }), 0, 0.8005, 0)));
    for (let i = 0; i < 4; i++) g.add(K.led(C.mint, 0.16, 0.6 - i * 0.12, 0.2, 0.04));
    return named(g, o, 1.3);
  };
  K.ap = (o = {}) => {
    const g = new T.Group();
    g.add(K.at(K.cyl(0.05, 0.05, 1.2, C.grey, { seg: 8, finish: 'metal' }), 0, 0.6, 0));
    if (!K.real) g.add(K.at(K.cyl(0.38, 0.42, 0.1, o.color ?? C.white), 0, 1.25, 0));
    else {
      g.add(K.at(lathe('apPuck', [[0, 0], [0.4, 0], [0.43, 0.025], [0.43, 0.07], [0.38, 0.105], [0, 0.11]], o.color ?? C.white, { finish: 'gloss' }), 0, 1.2, 0));
      const ring = K.at(K.torus(0.24, 0.012, C.sky, { basic: true }), 0, 1.312, 0); ring.rotation.x = Math.PI / 2; g.add(ring);
    }
    g.add(K.led(C.sky, 0, 1.31, 0, 0.07));
    return named(g, o, 1.8);
  };
  // a lumpy sphere (foliage), deterministic so every tree of a variant shares one geometry
  const blobGeo = v => G('blob' + v, () => {
    const geo = new T.SphereGeometry(1, 22, 16), p = geo.attributes.position, q = new T.Vector3();
    for (let i = 0; i < p.count; i++) {
      q.fromBufferAttribute(p, i);
      const n = Math.sin(q.x * 4.1 + v) * Math.sin(q.y * 3.7 + v * 1.7) * Math.sin(q.z * 4.3 + v * 2.3) * 0.17
        + Math.sin(q.x * 9.3 + q.z * 7.1 + v) * 0.05 + Math.sin(q.y * 11.0 + q.x * 5.0 + v * 3.0) * 0.04;
      q.multiplyScalar(1 + n); p.setXYZ(i, q.x, q.y, q.z);
    }
    geo.computeVertexNormals();
    return geo;
  });
  K.cloud = (o = {}) => {
    const g = new T.Group(), s = o.s ?? 1;
    if (K.real) {
      // fluffy cumulus: many soft puffs, a flatter bottom, and a little inner glow so it never looks grey
      const mat = K.mat(0xffffff, { finish: 'matte', emissive: 0x9fb4d8, ei: 0.4 });
      const inner = new T.Group(); inner.scale.set(1, 0.82, 0.9); g.add(inner);
      [[0, 0.05, 0, 0.82], [0.72, -0.12, 0.1, 0.62], [-0.78, -0.14, 0, 0.64], [0.34, 0.46, -0.1, 0.58], [-0.38, 0.4, 0.05, 0.54], [0.1, -0.08, 0.46, 0.6],
        [-0.3, -0.18, -0.4, 0.58], [1.24, -0.3, 0, 0.42], [-1.28, -0.28, 0.05, 0.44], [0.62, 0.16, 0.4, 0.46], [-0.62, 0.12, -0.36, 0.47], [0.02, 0.66, 0.1, 0.44],
        [0.96, 0.12, -0.3, 0.4], [-0.96, 0.06, 0.32, 0.42], [0.4, -0.3, -0.42, 0.42], [-0.45, -0.32, 0.42, 0.4]]
        .forEach(([x, y, z, r]) => { const m = mk(G('cpuff', () => new T.SphereGeometry(1, 24, 16)), 0, { mat, shadow: false }); m.scale.setScalar(r * s); m.position.set(x * s, y * s, z * s); inner.add(m); });
      return named(g, o, 1.4 * s);
    }
    [[0, 0, 0, 0.9], [0.9, -0.2, 0, 0.62], [-0.9, -0.2, 0, 0.66], [0.4, 0.45, -0.1, 0.62], [-0.42, 0.38, 0.05, 0.56], [0.1, -0.15, 0.4, 0.62], [-0.3, -0.25, -0.35, 0.6]]
      .forEach(([x, y, z, r]) => g.add(K.at(K.sphere(r * s, o.color ?? C.white, { hull: 1.05, finish: 'matte', seg: K.real ? 24 : 20 }), x * s, y * s, z * s)));
    return named(g, o, 1.4 * s);
  };
  K.buddy = (o = {}) => {
    const g = new T.Group(), col = o.color ?? C.mint, s = o.s ?? 1;
    const inner = new T.Group(); inner.scale.setScalar(s); g.add(inner);
    const body = mk(G('capsule', () => new T.CapsuleGeometry(0.32, 0.42, 8, 20)), col, { hull: 1.07, finish: 'gloss' });
    body.position.y = 0.55; inner.add(body);
    [-0.12, 0.12].forEach(x => {
      inner.add(K.at(K.sphere(0.1, 0xffffff, { hull: 1.12, finish: 'gloss' }), x, 0.72, 0.27));
      inner.add(K.at(K.sphere(0.05, C.ink, { ink: false, finish: 'gloss' }), x, 0.72, 0.36));
    });
    inner.add(K.at(K.box(0.14, 0.03, 0.02, C.ink, { ink: false }), 0, 0.55, 0.32));
    if (o.hat === 'spy') {
      inner.add(K.at(K.cyl(0.36, 0.36, 0.04, C.ink, { finish: 'matte' }), 0, 0.98, 0));
      inner.add(K.at(K.cyl(0.2, 0.24, 0.28, C.ink, { finish: 'matte' }), 0, 1.12, 0));
    } else if (o.hat === 'crown') {
      inner.add(K.at(K.cyl(0.2, 0.2, 0.18, C.yellow, { seg: 6, finish: 'metal', rough: 0.25 }), 0, 1.04, 0));
    } else if (o.hat === 'cap') {
      inner.add(K.at(K.sphere(0.25, o.hatColor ?? C.red, { seg: 14, finish: 'matte' }), 0, 0.95, 0));
      inner.add(K.at(K.box(0.3, 0.04, 0.25, o.hatColor ?? C.red, { finish: 'matte' }), 0, 0.92, 0.22));
    }
    if (o.bob !== false) {
      const ph = Math.random() * 6;
      inner.userData.tick = t => { inner.position.y = Math.abs(Math.sin(t * 3 + ph)) * 0.08; };
    }
    return named(g, o, 1.45 * s);
  };
  K.db = (o = {}) => {
    const g = new T.Group(), col = o.color ?? C.purple, R = K.real;
    for (let i = 0; i < 3; i++) {
      g.add(K.at(K.cyl(0.5, 0.5, 0.32, col, R ? { finish: 'satin', seg: 40 } : {}), 0, 0.18 + i * 0.36, 0));
      if (R) [0.16, -0.16].forEach(dy => { const t = K.at(K.torus(0.5, 0.016, C.grey, { finish: 'metal' }), 0, 0.18 + i * 0.36 + dy, 0); t.rotation.x = Math.PI / 2; g.add(t); });
      if (R) g.add(K.led(C.mint, 0.3, 0.18 + i * 0.36, 0.41, 0.045));
    }
    return named(g, o, 1.5);
  };
  K.firewall = (o = {}) => {
    const g = new T.Group(), w = o.w ?? 3, rows = o.rows ?? 4, R = K.real;
    const bw = 0.5, bh = 0.26;
    const tones = [C.red, 0xe8613c, 0xc8483b, 0xd65a3f];
    if (R) g.add(K.at(K.box(w - 0.04, rows * bh - 0.02, 0.3, 0xcfc6b8, { finish: 'matte', round: false }), 0, rows * bh / 2, 0));
    for (let r = 0; r < rows; r++) {
      const off = r % 2 ? bw / 2 : 0;
      for (let x = -w / 2 + bw / 2 + off; x <= w / 2 - bw / 2 + 0.01; x += bw) {
        const k = (r + Math.round(x * 2)) % 2, tone = R ? tones[(r * 3 + Math.round(x * 4)) & 3] : k ? C.red : 0xe8613c;
        g.add(K.at(K.box(bw - 0.03, bh - 0.03, 0.4, tone, R ? { finish: 'matte', radius: 0.02 } : {}), x, bh / 2 + r * bh, 0));
      }
    }
    if (o.flames !== false) {
      for (let x = -w / 2 + 0.3; x < w / 2; x += 0.6) {
        const f = K.at(K.cone(0.16, 0.45, C.orange, { seg: 8, basic: R }), x, rows * bh + 0.22, 0);
        const ph = Math.random() * 6;
        f.userData.tick = t => { f.scale.y = 0.8 + Math.sin(t * 9 + ph) * 0.25; };
        g.add(f);
        g.add(K.at(K.cone(0.08, 0.25, C.yellow, { seg: 8, ink: false, basic: R }), x, rows * bh + 0.14, 0.05));
      }
    }
    return named(g, o, rows * bh + 0.9);
  };
  K.lock = (o = {}) => {
    const g = new T.Group(), s = o.s ?? 1;
    g.add(K.at(K.box(0.32 * s, 0.26 * s, 0.12 * s, o.color ?? C.yellow, { finish: 'metal', rough: 0.3 }), 0, 0.13 * s, 0));
    const sh = K.torus(0.1 * s, 0.025 * s, C.steel, { arc: Math.PI, finish: 'metal' });
    sh.position.y = 0.26 * s; g.add(sh);
    return g;
  };
  K.house = (o = {}) => {
    const g = new T.Group(), w = o.w ?? 1.6, d = o.d ?? 1.4, h = o.h ?? 1.0, col = o.color ?? C.cream, R = K.real;
    g.add(K.at(K.box(w, h, d, col, R ? { finish: 'matte', radius: 0.02 } : {}), 0, h / 2, 0));
    const roof = mk(G(`roof${w},${d}`, () => {
      const s = new T.Shape(); s.moveTo(-w / 2 - 0.12, 0); s.lineTo(w / 2 + 0.12, 0); s.lineTo(0, 0.75); s.closePath();
      const geo = new T.ExtrudeGeometry(s, { depth: d + 0.2, bevelEnabled: false }); geo.translate(0, 0, -(d + 0.2) / 2); return geo;
    }), o.roof ?? C.red, R ? { finish: 'matte' } : {});
    roof.position.y = h; g.add(roof);
    if (!R) {
      g.add(K.at(K.box(0.3, 0.5, 0.04, C.brown), 0, 0.25, d / 2 + 0.01));
      g.add(K.at(K.box(0.3, 0.26, 0.04, C.sky), -w / 4 - 0.1, h * 0.6, d / 2 + 0.01));
      g.add(K.at(K.box(0.3, 0.26, 0.04, C.sky), w / 4 + 0.1, h * 0.6, d / 2 + 0.01));
    } else {
      g.add(K.at(K.box(0.32, 0.52, 0.04, 0x7a4b2a, { finish: 'matte' }), 0, 0.26, d / 2 + 0.01));
      g.add(K.at(K.sphere(0.022, C.yellow, { finish: 'metal', seg: 10 }), 0.1, 0.26, d / 2 + 0.04));
      g.add(K.at(K.box(0.46, 0.05, 0.16, C.grey, { finish: 'matte' }), 0, 0.025, d / 2 + 0.08));
      [-w / 4 - 0.1, w / 4 + 0.1].forEach(x => {
        g.add(K.at(K.box(0.36, 0.32, 0.03, 0xffffff, { finish: 'plastic' }), x, h * 0.6, d / 2 + 0.005));
        g.add(K.at(K.box(0.3, 0.26, 0.03, 0x2d4766, { finish: 'glass', metal: 0.6, round: false }), x, h * 0.6, d / 2 + 0.012));
        g.add(K.at(K.box(0.02, 0.26, 0.035, 0xffffff, { round: false }), x, h * 0.6, d / 2 + 0.014));
      });
      g.add(K.at(K.box(0.2, 0.55, 0.2, 0x9c4f3b, { finish: 'matte' }), w / 4, h + 0.42, -d / 5));
    }
    return named(g, o, h + 1.1);
  };
  K.building = (o = {}) => {
    const g = new T.Group(), w = o.w ?? 1.4, d = o.d ?? 1.2, h = o.h ?? 3, col = o.color ?? C.sky, R = K.real;
    g.add(K.at(K.box(w, h, d, col, R ? { finish: 'matte', radius: 0.02 } : {}), 0, h / 2, 0));
    const fl = Math.floor((h - 0.3) / 0.5);
    for (let i = 0; i < fl; i++) for (let j = -1; j <= 1; j++) {
      const lit = (i + j) % 3;
      if (!R) g.add(K.at(K.box(w / 5, 0.22, 0.03, lit ? C.yellow : C.white, { ink: false, basic: true }), j * w / 3.2, 0.45 + i * 0.5, d / 2 + 0.01));
      else g.add(K.at(K.box(w / 4.4, 0.26, 0.03, lit === 1 ? 0xffe8a3 : 0x22324f, lit === 1 ? { basic: true, round: false } : { finish: 'glass', metal: 0.7, round: false }), j * w / 3.2, 0.45 + i * 0.5, d / 2 + 0.01));
    }
    if (R) {
      g.add(K.at(K.box(w + 0.06, 0.1, d + 0.06, 0x8d93a3, { finish: 'satin' }), 0, h + 0.05, 0));
      g.add(K.at(K.box(w * 0.35, 0.18, d * 0.3, C.grey, { finish: 'metal' }), w * 0.2, h + 0.19, -d * 0.15));
    }
    return named(g, o, h + 0.5);
  };
  K.tower = (o = {}) => {
    const g = new T.Group(), h = o.h ?? 3.4, col = o.color ?? C.red;
    if (!K.real) {
      const lattice = new T.Mesh(G(`tw${h}`, () => new T.CylinderGeometry(0.08, 0.55, h, 4, 6, true)), new T.MeshBasicMaterial({ color: col, wireframe: true }));
      lattice.position.y = h / 2; g.add(lattice);
    } else {
      const sec = 6, corner = (k, y) => { const a = k * Math.PI / 2 + Math.PI / 4, r = 0.5 - (0.42 * y) / h; return [Math.cos(a) * r, y, Math.sin(a) * r]; };
      for (let k = 0; k < 4; k++) {
        g.add(K.rod(corner(k, 0), corner(k, h), 0.03, col, { finish: 'metal', rough: 0.45 }));
        for (let i = 0; i < sec; i++) {
          const y0 = (i * h) / sec, y1 = ((i + 1) * h) / sec;
          g.add(K.rod(corner(k, y0), corner(k + 1, y1), 0.012, i % 2 ? 0xffffff : col, { finish: 'metal', rough: 0.45 }));
          g.add(K.rod(corner(k + 1, y0), corner(k, y1), 0.012, i % 2 ? 0xffffff : col, { finish: 'metal', rough: 0.45 }));
          g.add(K.rod(corner(k, y1), corner(k + 1, y1), 0.014, C.steel, { finish: 'metal' }));
        }
      }
      g.add(K.at(K.box(1.2, 0.08, 1.2, 0x9a9ea8, { finish: 'matte' }), 0, 0.04, 0));
    }
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2;
      const p = K.at(K.box(0.14, 0.5, 0.06, C.white, K.real ? { finish: 'plastic' } : {}), Math.cos(a) * 0.18, h - 0.2, Math.sin(a) * 0.18); p.rotation.y = -a + Math.PI / 2; g.add(p);
    }
    g.add(K.led(C.red, 0, h + 0.08, 0, 0.1));
    return named(g, o, h + 0.6);
  };
  K.satellite = (o = {}) => {
    const g = new T.Group(), R = K.real;
    g.add(K.box(0.5, 0.4, 0.4, o.color ?? (R ? 0xd2a43a : C.grey), R ? { finish: 'metal', rough: 0.38 } : {}));
    [-1, 1].forEach(sx => {
      g.add(K.at(K.box(0.9, R ? 0.03 : 0.04, 0.42, R ? 0x1b2b66 : C.blue, R ? { finish: 'satin', round: false } : {}), sx * 0.72, 0, 0));
      if (R) {
        g.add(flat(K.at(decal(0.88, 0.4, 'cells', { rough: 0.25, metal: 0.5 }), sx * 0.72, 0.0155, 0)));
        g.add(K.rod([sx * 0.25, 0, 0], [sx * 0.28, 0, 0], 0.02, C.grey, { finish: 'metal' }));
      }
    });
    if (!R) g.add(K.at(K.cyl(0.18, 0.02, 0.1, C.white), 0, -0.26, 0));
    else {
      const d = K.at(lathe('satDish', [[0, 0], [0.06, 0.004], [0.12, 0.016], [0.18, 0.036], [0.2, 0.045]], C.white, { finish: 'satin' }), 0, -0.25, 0); d.rotation.x = Math.PI; g.add(d);
      g.add(K.rod([0, -0.2, 0], [0, -0.36, 0], 0.01, C.grey, { finish: 'metal' }));
    }
    return named(g, o, 0.7);
  };
  K.dish = (o = {}) => {
    const g = new T.Group(), R = K.real;
    g.add(K.at(K.cyl(0.04, 0.04, 0.8, C.grey, { seg: 8, finish: 'metal' }), 0, 0.4, 0));
    if (!R) { const d = K.at(K.cyl(0.4, 0.06, 0.16, o.color ?? C.white), 0, 0.85, 0); d.rotation.z = 0.6; g.add(d); }
    else {
      const p = new T.Group(); p.position.set(0, 0.85, 0); p.rotation.z = 0.6; g.add(p);
      p.add(lathe('dish', [[0, 0], [0.12, 0.01], [0.24, 0.04], [0.34, 0.08], [0.42, 0.13]], o.color ?? C.white, { finish: 'satin' }));
      p.add(K.rod([0, 0, 0], [0, 0.42, 0], 0.012, C.grey, { finish: 'metal' }));
      p.add(K.at(K.box(0.06, 0.08, 0.06, C.dark, { finish: 'plastic' }), 0, 0.44, 0));
    }
    return named(g, o, 1.5);
  };
  let treeN = 0;
  K.tree = (o = {}) => {
    const g = new T.Group(), s = o.s ?? 1, R = K.real, leaf = o.color ?? (R ? 0x3d8b4a : C.green);
    if (R) {
      // a cartoon tree: tapered trunk and lumpy leaf clusters (round, or a tall cypress every third tree)
      const v = treeN++ % 3, tall = (o.kind ?? (v === 2 ? 'tall' : 'round')) === 'tall';
      const greens = [0x4fbf4a, 0x5ccc52, 0x45b043, 0x6bd65c];
      const trunk = K.at(K.cyl(0.05 * s, 0.1 * s, (tall ? 0.7 : 0.95) * s, 0x8a5a36, { seg: 10, finish: 'matte' }), 0, (tall ? 0.35 : 0.475) * s, 0);
      g.add(trunk);
      const parts = tall ? [[0, 1.25, 0, 0.36, 0.95], [0.04, 1.95, 0.02, 0.24, 0.7]] : [[0, 1.3, 0, 0.56, 0.85], [0.3, 1.08, 0.14, 0.4, 0.8], [-0.28, 1.1, -0.12, 0.42, 0.8], [0.06, 1.6, -0.06, 0.38, 0.85], [-0.1, 1.15, 0.3, 0.34, 0.8]];
      parts.forEach(([x, y, z, r, sy], i) => {
        const m = mk(blobGeo((v * 5 + i) % 7), (o.color ?? greens[(i + v) % greens.length]), { finish: 'matte' });
        m.scale.set(r * s, r * s * (tall ? 2.2 : 1) * sy, r * s); m.position.set(x * s, y * s, z * s); m.rotation.y = i * 1.3 + v;
        g.add(m);
      });
      return g;
    }
    g.add(K.at(K.cyl(0.08 * s, 0.1 * s, 0.4 * s, R ? 0x6b4a32 : C.brown, { seg: 8, finish: 'matte' }), 0, 0.2 * s, 0));
    g.add(K.at(K.cone(0.45 * s, 0.9 * s, leaf, { seg: R ? 14 : 10, finish: 'matte' }), 0, 0.8 * s, 0));
    g.add(K.at(K.cone(0.34 * s, 0.7 * s, R ? 0x4a9e56 : leaf, { seg: R ? 14 : 10, finish: 'matte' }), 0, 1.15 * s, 0));
    if (R) g.add(K.at(K.cone(0.22 * s, 0.5 * s, 0x57ad62, { seg: 14, finish: 'matte' }), 0, 1.45 * s, 0));
    return g;
  };
  K.bulb = (o = {}) => {
    const g = new T.Group();
    g.add(K.at(K.cyl(0.14, 0.18, 0.2, C.grey, { finish: 'metal' }), 0, 0.1, 0));
    const b = K.at(K.sphere(0.24, o.color ?? C.yellow, { basic: true, seg: 24 }), 0, 0.42, 0); g.add(b);
    g.userData.bulb = b;
    return named(g, o, 1.0);
  };
  K.sensor = (o = {}) => {
    const g = new T.Group();
    g.add(K.at(K.cyl(0.08, 0.08, 0.9, C.white, { seg: 12, finish: 'glass', opacity: K.real ? 0.55 : 1 }), 0, 0.45, 0));
    g.add(K.at(K.sphere(0.15, o.color ?? C.red, { finish: 'gloss' }), 0, 0.08, 0));
    g.add(K.at(K.cyl(0.05, 0.05, 0.6, o.color ?? C.red, { seg: 8, ink: false, finish: 'gloss' }), 0, 0.4, 0.04));
    return named(g, o, 1.3);
  };
  K.headphones = (o = {}) => {
    const g = new T.Group();
    const band = K.torus(0.28, 0.04, o.color ?? C.purple, { arc: Math.PI, finish: 'satin' }); band.position.y = 0.3; g.add(band);
    [-1, 1].forEach(s => { const cup = K.at(K.cyl(0.12, 0.12, 0.1, o.color ?? C.purple, { finish: 'satin' }), s * 0.28, 0.28, 0); cup.rotation.z = Math.PI / 2; g.add(cup); });
    return named(g, o, 0.9);
  };
  K.car = (o = {}) => {
    const g = new T.Group(), col = o.color ?? C.yellow, R = K.real;
    if (!R) {
      g.add(K.at(K.box(1.2, 0.3, 0.6, col), 0, 0.3, 0));
      g.add(K.at(K.box(0.7, 0.28, 0.55, col), -0.05, 0.58, 0));
      g.add(K.at(K.box(0.66, 0.2, 0.57, C.sky, { ink: false }), -0.05, 0.6, 0));
    } else {
      g.add(K.at(K.box(1.2, 0.3, 0.6, col, { finish: 'gloss', radius: 0.1 }), 0, 0.3, 0));
      g.add(K.at(K.box(0.7, 0.28, 0.54, col, { finish: 'gloss', radius: 0.09 }), -0.05, 0.56, 0));
      g.add(K.at(K.box(0.72, 0.17, 0.555, 0x18202e, { finish: 'glass', metal: 0.6, radius: 0.06 }), -0.05, 0.6, 0));
      [-0.18, 0.18].forEach(z => {
        g.add(K.at(K.box(0.03, 0.06, 0.12, 0xfff6d5, { basic: true, round: false }), 0.6, 0.33, z));
        g.add(K.at(K.box(0.03, 0.05, 0.12, C.red, { basic: true, round: false }), -0.6, 0.35, z));
      });
    }
    [[-0.38, 0.3], [0.38, 0.3], [-0.38, -0.3], [0.38, -0.3]].forEach(([x, z]) => {
      const w = K.at(K.cyl(0.15, 0.15, 0.1, C.ink, { seg: R ? 20 : 12, finish: 'rubber' }), x, 0.15, z); w.rotation.x = Math.PI / 2; g.add(w);
      if (R) { const rim = K.at(K.cyl(0.085, 0.085, 0.104, 0xc9ced8, { seg: 16, finish: 'metal' }), x, 0.15, z); rim.rotation.x = Math.PI / 2; g.add(rim); }
    });
    return named(g, o, 1.2);
  };
  K.cert = (o = {}) => {
    const g = new T.Group();
    g.add(K.box(0.5, 0.36, 0.03, C.white, { finish: 'paper' }));
    g.add(K.at(K.box(0.34, 0.03, 0.035, C.grey, { ink: false, finish: 'paper' }), -0.03, 0.08, 0));
    g.add(K.at(K.box(0.3, 0.03, 0.035, C.grey, { ink: false, finish: 'paper' }), -0.05, 0.0, 0));
    const seal = K.at(K.cyl(0.07, 0.07, 0.04, o.color ?? C.red, { seg: 12, finish: 'gloss' }), 0.15, -0.1, 0.03);
    seal.rotation.x = Math.PI / 2; g.add(seal);
    return named(g, o, 0.6);
  };
  K.magnifier = (o = {}) => {
    const g = new T.Group();
    const ring = K.torus(0.45, 0.07, o.color ?? C.orange, { finish: 'satin' }); g.add(ring);
    const glass = new T.Mesh(G('magglass', () => new T.CircleGeometry(0.42, 28)), K.mat(C.sky, { opacity: 0.3, basic: true, side: T.DoubleSide }));
    g.add(glass);
    const h = K.at(K.cyl(0.07, 0.07, 0.7, C.brown, { seg: 8 }), 0, -0.8, 0); g.add(h);
    return g;
  };
  K.shield = (o = {}) => {
    const s = new T.Shape();
    s.moveTo(0, 1); s.quadraticCurveTo(0.6, 0.95, 0.8, 0.85); s.lineTo(0.75, 0.2); s.quadraticCurveTo(0.6, -0.5, 0, -0.85);
    s.quadraticCurveTo(-0.6, -0.5, -0.75, 0.2); s.lineTo(-0.8, 0.85); s.quadraticCurveTo(-0.6, 0.95, 0, 1);
    const m = mk(G('shield' + (K.real ? 'R' : ''), () => { const g = new T.ExtrudeGeometry(s, K.real ? { depth: 0.08, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 3 } : { depth: 0.12, bevelEnabled: false }); g.translate(0, 0, K.real ? -0.04 : -0.06); return g; }), o.color ?? C.blue, { th: 40, finish: 'satin' });
    return m;
  };

  // label helper for devices
  function named(g, o, y) {
    if (o.label) K.tag(g, o.label, o.labelY ?? y, Object.assign({ color: o.labelColor ?? o.color }, o.labelOpts));
    if (o.at) g.position.copy(V(o.at));
    if (o.ry) g.rotation.y = o.ry;
    if (o.scale) g.scale.setScalar(o.scale);
    return g;
  }

  // ---------- packets ----------
  K.packet = (o = {}) => {
    const g = new T.Group(), s = o.size ?? 0.34, col = o.color ?? C.yellow;
    const body = K.box(s, s * 0.72, s * 0.72, col, { finish: 'gloss' });
    g.add(body);
    g.add(K.box(s * 1.02, s * 0.74, s * 0.14, o.ribbon ?? C.white, { ink: false, finish: 'matte' }));
    g.add(K.box(s * 0.14, s * 0.74, s * 0.74, o.ribbon ?? C.white, { ink: false, finish: 'matte' }));
    if (o.lock) { const l = K.lock({ s: 0.8 }); l.position.y = s * 0.36; g.add(l); }
    if (o.label) { const l = K.label(o.label, Object.assign({ size: o.labelSize ?? 0.34, color: col }, o.labelOpts)); l.position.y = s * 0.5 + (o.labelSize ?? 0.34) * 0.9 + (o.lock ? 0.2 : 0); g.add(l); g.userData.tag = l; }
    g.userData.body = body;
    return g;
  };
  K.relabel = (obj, text, o) => { const l = obj.userData.tag; if (l) l.userData.set(text, o); };
  K.bit = (v, o = {}) => K.sphere(o.r ?? 0.08, v ? (o.on ?? C.yellow) : (o.off ?? C.sky), { seg: 10, hull: 1.15 });

  // ---------- cables & paths ----------
  K.curve = (a, b, o = {}) => {
    const A = V(a), B = V(b);
    if (o.points) return new T.CatmullRomCurve3([A, ...o.points.map(p => V(p)), B], false, 'catmullrom', o.tension ?? 0.3);
    const M = A.clone().lerp(B, 0.5); M.y += o.arc ?? 0;
    return new T.QuadraticBezierCurve3(A, M, B);
  };
  K.cable = (a, b, o = {}) => {
    const curve = a && typeof a.getPointAt === "function" ? a : K.curve(a, b, o);
    const geo = new T.TubeGeometry(curve, o.seg ?? 48, o.r ?? 0.045, 8, false);
    const m = new T.Mesh(geo, K.mat(o.color ?? C.dark, { fresh: !!o.fresh, opacity: o.opacity, finish: o.finish ?? 'rubber', rough: 0.55 }));
    if (K.real) K.shadow(m);
    m.userData.curve = curve;
    m.raycast = () => {};
    return m;
  };
  // a straight multi-point path on the ground
  K.path = pts => new T.CatmullRomCurve3(pts.map(p => V(p)), false, 'catmullrom', 0);
  K.line = (pts, color, o = {}) => {
    const g = new T.BufferGeometry().setFromPoints(pts.map(p => V(p)));
    const m = o.dashed ? new T.LineDashedMaterial({ color, dashSize: o.dash ?? 0.25, gapSize: o.gap ?? 0.18 }) : new T.LineBasicMaterial({ color });
    const l = new T.Line(g, m);
    if (o.dashed) l.computeLineDistances();
    return l;
  };

  // ---------- ground & zones ----------
  // the sketch look's paper ground (the cartoon look stands on world.js's island instead)
  const groundTex = () => {
    const cv = document.createElement('canvas'); cv.width = cv.height = 64;
    const ctx = cv.getContext('2d');
    ctx.fillStyle = K.dark ? '#1a2146' : '#fffaf0'; ctx.fillRect(0, 0, 64, 64);
    ctx.strokeStyle = K.dark ? '#2c3870' : '#c8dbff'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(0, 1); ctx.lineTo(64, 1); ctx.moveTo(1, 0); ctx.lineTo(1, 64); ctx.stroke();
    const t = new T.CanvasTexture(cv); t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 4;
    return t;
  };
  K.ground = (w = 18, d = 12) => {
    const tex = groundTex(); tex.repeat.set(w, d);
    const sideCol = () => (K.dark ? 0x2a3260 : 0xf1e4c4);
    const side = K.mat(sideCol(), { fresh: true, finish: 'matte' });
    const top = new T.MeshBasicMaterial({ map: tex });
    const m = new T.Mesh(new T.BoxGeometry(w, 0.2, d), [side, side, top, side, side, side]);
    m.position.y = -0.1;
    K.ink(m);
    m.userData.retheme = () => {
      top.map.dispose(); top.map = groundTex(); top.map.repeat.set(w, d); top.needsUpdate = true;
      side.color.setHex(sideCol());
    };
    return m;
  };
  // floor surfaces for rooms in the cartoon look: wood, tile, carpet, grass (one texture repeat = U units)
  const SURF = {
    wood: { U: 2, rough: 0.5, make(c, N, rnd) {
      const rows = 10, ph = N / rows;
      for (let r = 0; r < rows; r++) {
        let x = -rnd() * N * 0.5;
        while (x < N) {
          const len = N * (0.35 + rnd() * 0.4), v = (rnd() - 0.5) * 26;
          c.fillStyle = `rgb(${172 + v},${128 + v * 0.8},${84 + v * 0.6})`; c.fillRect(x, r * ph, len, ph);
          for (let k = 0; k < 7; k++) { // grain
            c.strokeStyle = `rgba(${rnd() < 0.5 ? '90,55,25' : '230,190,140'},${0.08 + rnd() * 0.1})`; c.lineWidth = 0.6 + rnd() * 1.2;
            const y0 = r * ph + rnd() * ph; c.beginPath(); c.moveTo(x, y0);
            for (let t = 0; t <= 1.001; t += 0.1) c.lineTo(x + len * t, y0 + Math.sin(t * 9 + k) * ph * 0.06);
            c.stroke();
          }
          c.fillStyle = 'rgba(60,35,15,0.55)'; c.fillRect(x, r * ph, 1.5, ph);
          x += len;
        }
        c.fillStyle = 'rgba(60,35,15,0.5)'; c.fillRect(0, r * ph, N, 1.5);
      }
    } },
    tile: { U: 2, rough: 0.28, make(c, N, rnd) {
      c.fillStyle = '#bdb8ae'; c.fillRect(0, 0, N, N);
      const n = 4, ts = N / n;
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
        const v = (rnd() - 0.5) * 10; c.fillStyle = `rgb(${226 + v},${223 + v},${216 + v})`; c.fillRect(i * ts + 2, j * ts + 2, ts - 4, ts - 4);
        for (let k = 0; k < 60; k++) { c.fillStyle = `rgba(120,110,100,${rnd() * 0.12})`; c.fillRect(i * ts + 4 + rnd() * (ts - 8), j * ts + 4 + rnd() * (ts - 8), 2, 2); }
      }
    } },
    carpet: { U: 1, rough: 1, make(c, N, rnd, col) {
      c.fillStyle = col || '#8792a8'; c.fillRect(0, 0, N, N);
      for (let k = 0; k < 9000; k++) { c.fillStyle = rnd() < 0.5 ? 'rgba(0,0,0,0.09)' : 'rgba(255,255,255,0.08)'; c.fillRect(rnd() * N, rnd() * N, 1, 1 + rnd() * 2); }
    } },
    office: { U: 1, rough: 1, make(c, N, rnd) {
      [[0, 0, 1], [1, 0, 0], [0, 1, 0], [1, 1, 1]].forEach(([i, j, dir]) => {
        const h = N / 2, v = (rnd() - 0.5) * 8; c.fillStyle = `rgb(${116 + v},${126 + v},${146 + v})`; c.fillRect(i * h, j * h, h, h);
        c.strokeStyle = 'rgba(0,0,0,0.12)'; c.lineWidth = 1;
        for (let k = 3; k < h; k += 5) { c.beginPath(); if (dir) { c.moveTo(i * h, j * h + k); c.lineTo(i * h + h, j * h + k); } else { c.moveTo(i * h + k, j * h); c.lineTo(i * h + k, j * h + h); } c.stroke(); }
        c.strokeStyle = 'rgba(0,0,0,0.3)'; c.strokeRect(i * h + 0.5, j * h + 0.5, h - 1, h - 1);
      });
    } },
    grass: { U: 2, rough: 1, make(c, N, rnd) {
      c.fillStyle = '#6cc64c'; c.fillRect(0, 0, N, N);
      for (let k = 0; k < 120; k++) { const x = rnd() * N, y = rnd() * N, r = 10 + rnd() * 40, gr = c.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, rnd() < 0.5 ? 'rgba(160,230,110,0.3)' : 'rgba(60,150,60,0.25)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = gr; c.fillRect(x - r, y - r, r * 2, r * 2); }
      for (let k = 0; k < 3000; k++) { c.strokeStyle = rnd() < 0.5 ? 'rgba(180,240,120,0.45)' : 'rgba(50,140,55,0.4)'; const x = rnd() * N, y = rnd() * N; c.lineWidth = 1.5; c.beginPath(); c.moveTo(x, y); c.lineTo(x + (rnd() - 0.5) * 3, y - 3 - rnd() * 5); c.stroke(); }
    } }
  };
  const surfTex = (kind, col) => {
    const key = 'surf:' + kind + (col || '');
    if (!TX.has(key)) {
      const N = 512, cv = document.createElement('canvas'); cv.width = cv.height = N;
      let seed = 3 + kind.length * 17; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
      SURF[kind].make(cv.getContext('2d'), N, rnd, col);
      const t = K.ctex(cv); t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8; t.userData.shared = true; TX.set(key, t);
    }
    return TX.get(key);
  };
  K.zone = (w, d, color, o = {}) => {
    const g = new T.Group();
    if (K.real) {
      let plate;
      if (o.floor && SURF[o.floor]) {
        const sf = SURF[o.floor], t = surfTex(o.floor, o.floorColor).clone(); t.needsUpdate = true; t.repeat.set(w / sf.U, d / sf.U);
        plate = new T.Mesh(new T.BoxGeometry(w, 0.01, d), K.toonMat({ map: t }));
        plate.position.y = 0.005; plate.receiveShadow = true;
      } else plate = K.at(K.box(w, 0.02, d, color, { opacity: o.opacity ?? 0.2, finish: 'gloss', radius: 0.01 }), 0, 0.012, 0);
      g.add(plate);
      const hw = w / 2, hd = d / 2, tw = 0.06;
      [[0, -hd, w, tw], [0, hd, w, tw], [-hw, 0, tw, d], [hw, 0, tw, d]].forEach(([x, z, a, b]) => g.add(K.at(K.box(a, 0.008, b, color, { finish: 'matte', round: false, shadow: false }), x, 0.026, z)));
      if (o.label) { const l = K.label(o.label, Object.assign({ size: 0.4, color, bg: o.labelBg }, o.labelOpts)); l.position.set(o.lx ?? 0, 0.45, o.lz ?? -hd + 0.1); g.add(l); g.userData.tag = l; }
      g.userData.plate = plate;
      return g;
    }
    const plate = new T.Mesh(G(`zone${w},${d}`, () => new T.BoxGeometry(w, 0.03, d)), K.mat(color, { opacity: o.opacity ?? 0.28 }));
    plate.position.y = 0.016; g.add(plate);
    const hw = w / 2, hd = d / 2;
    const border = K.line([[-hw, 0.04, -hd], [hw, 0.04, -hd], [hw, 0.04, hd], [-hw, 0.04, hd], [-hw, 0.04, -hd]], color, { dashed: true, dash: 0.3, gap: 0.2 });
    g.add(border);
    if (o.label) { const l = K.label(o.label, Object.assign({ size: 0.4, color, bg: o.labelBg }, o.labelOpts)); l.position.set(o.lx ?? 0, 0.45, o.lz ?? -hd + 0.1); g.add(l); g.userData.tag = l; }
    g.userData.plate = plate;
    return g;
  };
  K.water = (w, d) => {
    const m = new T.Mesh(G(`water${w},${d}`, () => new T.BoxGeometry(w, 0.05, d)), K.real ? K.mat(0x45c8ee, { opacity: 0.85 }) : K.mat(C.water, { opacity: 0.75 }));
    m.position.y = 0.03;
    return m;
  };

  // ---------- effects ----------
  K.waves = (o = {}) => {
    const g = new T.Group(), n = o.n ?? 3, col = o.color ?? C.sky;
    for (let i = 0; i < n; i++) {
      const r = new T.Mesh(G(`wave${o.arc || 0}`, () => new T.TorusGeometry(1, 0.03, 6, 48, o.arc || Math.PI * 2)), K.mat(col, { fresh: true, basic: true, opacity: 0.9 }));
      r.rotation.x = -Math.PI / 2;
      if (o.arc) r.rotation.z = o.dir ?? 0;
      g.add(r);
    }
    g.userData.speed = o.speed ?? 0.55; g.userData.max = o.max ?? 2.4; g.userData.min = o.min ?? 0.2;
    g.userData.tick = t => {
      const U = g.userData;
      g.children.forEach((r, i) => {
        const p = (t * U.speed + i / n) % 1;
        const s = U.min + p * U.max;
        r.scale.set(s, s, 1);
        r.material.opacity = (1 - p) * (o.opacity ?? 0.9);
      });
    };
    return g;
  };
  // vertical "radio" sphere shells
  K.burst = (o = {}) => {
    const m = new T.Mesh(G('burst', () => new T.SphereGeometry(1, 20, 14)), K.mat(o.color ?? C.yellow, { fresh: true, basic: true, opacity: 0.4 }));
    m.material.wireframe = !!o.wire;
    return m;
  };
  K.ring = (r, color, o = {}) => {
    const m = new T.Mesh(G(`ring${r}`, () => new T.RingGeometry(r - (o.w ?? 0.08), r, 64)), K.mat(color, { basic: true, side: T.DoubleSide, opacity: o.opacity ?? 0.9 }));
    m.rotation.x = -Math.PI / 2; m.position.y = 0.05;
    return m;
  };
  K.board = (rows, o = {}) => {
    const cv = document.createElement('canvas');
    const ctx = cv.getContext('2d');
    const W = o.w ?? 3.2;
    const mat = new T.SpriteMaterial({ transparent: true, depthTest: false, depthWrite: false, toneMapped: false, fog: false });
    const plane = new T.Sprite(mat);
    plane.renderOrder = 25; plane.raycast = () => {};
    const draw = rws => {
      const lh = 46, pad = 18, head = o.title ? 60 : 0;
      cv.width = 860; cv.height = Math.max(120, head + pad * 2 + Math.max(1, rws.length) * lh);
      ctx.fillStyle = K.dark ? '#1a2042' : '#fffdf6'; rr(ctx, 4, 4, cv.width - 8, cv.height - 8, 22); ctx.fill();
      ctx.lineWidth = 7; ctx.strokeStyle = K.css(o.color ?? C.ink); ctx.stroke();
      if (o.title) {
        ctx.fillStyle = K.css(o.color ?? C.ink); rr(ctx, 4, 4, cv.width - 8, head, 22); ctx.fill();
        ctx.fillStyle = '#fff'; ctx.font = `700 34px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(o.title, cv.width / 2, head / 2 + 6);
      }
      ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      rws.forEach((r, i) => {
        const y = head + pad + lh * (i + 0.5);
        const isObj = typeof r === 'object';
        ctx.fillStyle = isObj && r.c ? K.css(r.c) : (K.dark ? '#f3f1ff' : '#26243a');
        ctx.font = `${isObj && r.b ? 700 : 400} 30px ui-monospace, Menlo, monospace`;
        ctx.fillText(isObj ? r.t : r, 26, y);
      });
      if (mat.map) mat.map.dispose();
      mat.map = K.ctex(cv); mat.map.minFilter = T.LinearFilter; mat.needsUpdate = true;
      plane.scale.set(W, W * cv.height / cv.width, 1);
      plane.userData.rows = rws;
    };
    plane.userData.set = draw;
    plane.userData.retheme = () => draw(plane.userData.rows);
    draw(rows);
    return plane;
  };

  // a floating screen you can draw on (waveforms, dot maps, meters). Always faces the camera.
  // panel.userData.paint((ctx, x, y, w, h, look) => { ...draw inside the box... })
  K.panel = (o = {}) => {
    const PX = o.px ?? 640, PY = o.py ?? 340, W = o.w ?? 3.2, head = o.title ? 56 : 0;
    const cv = document.createElement('canvas'); cv.width = PX; cv.height = PY;
    const ctx = cv.getContext('2d');
    const mat = new T.SpriteMaterial({ transparent: true, depthTest: false, depthWrite: false, toneMapped: false, fog: false });
    mat.map = K.ctex(cv); mat.map.minFilter = T.LinearFilter; mat.map.generateMipmaps = false;
    const sp = new T.Sprite(mat);
    sp.renderOrder = 25; sp.raycast = () => {}; sp.scale.set(W, (W * PY) / PX, 1);
    const paint = fn => {
      sp.userData.last = fn;
      const look = { ink: K.dark ? '#f3f1ff' : '#26243a', bg: K.dark ? '#1a2042' : '#fffdf6', soft: K.dark ? 'rgba(255,255,255,0.12)' : 'rgba(38,36,58,0.1)', font: FONT, dark: K.dark };
      ctx.clearRect(0, 0, PX, PY);
      ctx.fillStyle = look.bg; rr(ctx, 4, 4, PX - 8, PY - 8, 22); ctx.fill();
      ctx.lineWidth = 6; ctx.strokeStyle = K.css(o.color ?? C.ink); ctx.stroke();
      if (o.title) {
        ctx.fillStyle = K.css(o.color ?? C.ink); rr(ctx, 4, 4, PX - 8, head, 22); ctx.fill();
        ctx.fillStyle = '#fff'; ctx.font = `700 32px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(sp.userData.title || o.title, PX / 2, head / 2 + 6);
      }
      ctx.save();
      try { fn(ctx, 22, head + 14, PX - 44, PY - head - 34, look); } catch (e) { console.warn(e); }
      ctx.restore();
      mat.map.needsUpdate = true;
    };
    sp.userData.paint = paint;
    sp.userData.retheme = () => sp.userData.last && paint(sp.userData.last);
    paint(() => {});
    return sp;
  };

  // drawing helpers for K.panel screens: K.plot.guides / stepWave / trace
  K.font = FONT;
  K.plot = (function () {
    // dashed level lines with labels on the left
    const guides = (c, x, y, w, h, lo, hi, L, names) => {
      c.save(); c.setLineDash([7, 9]); c.lineWidth = 2; c.strokeStyle = L.soft;
      c.font = `700 20px ${FONT}`; c.textAlign = 'right'; c.textBaseline = 'middle';
      for (let v = lo; v <= hi; v++) {
        const Y = y + h - ((v - lo) / (hi - lo || 1)) * h;
        c.beginPath(); c.moveTo(x, Y); c.lineTo(x + w, Y); c.stroke();
        if (names) { c.fillStyle = L.ink; c.fillText(names[v - lo], x - 8, Y); }
      }
      c.restore();
    };
    // a stepped (square) wave: one flat step per value
    const stepWave = (c, x, y, w, h, vals, o = {}) => {
      const lo = o.lo ?? 0, hi = o.hi ?? 1, n = o.n ?? vals.length, sw = w / n;
      const Y = v => y + h - ((v - lo) / (hi - lo || 1)) * h;
      c.strokeStyle = o.color || '#ff9f1c'; c.lineWidth = o.lw ?? 6; c.lineJoin = 'round'; c.lineCap = 'round';
      c.beginPath();
      vals.forEach((v, i) => { const X = x + i * sw; if (i) c.lineTo(X, Y(v)); else c.moveTo(X, Y(v)); c.lineTo(X + sw, Y(v)); });
      c.stroke();
      if (o.marks) {
        c.font = `700 24px ui-monospace, Menlo, monospace`; c.textAlign = 'center'; c.textBaseline = 'top';
        vals.forEach((v, i) => { c.fillStyle = o.markColor ? o.markColor(v) : '#888'; c.fillText(o.marks(v, i), x + (i + 0.5) * sw, y + h + 6); });
      }
    };
    // a smooth line from a function f(u) → value in [-1, 1]
    const trace = (c, x, y, w, h, f, color, lw = 5) => {
      c.strokeStyle = color; c.lineWidth = lw; c.lineJoin = 'round'; c.beginPath();
      for (let i = 0; i <= 180; i++) { const u = i / 180, X = x + u * w, Y = y + h / 2 - f(u) * h * 0.42; if (i) c.lineTo(X, Y); else c.moveTo(X, Y); }
      c.stroke();
    };
    return { guides, stepWave, trace };
  })();

  // ---------- disposal ----------
  K.dispose = obj => {
    obj.traverse(o => {
      if (o.isLight && o.dispose) o.dispose(); // frees a shadow-casting light's shadow map
      if (o.geometry && !o.geometry.userData.shared) o.geometry.dispose();
      const ms = o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : [];
      ms.forEach(m => {
        if (m.userData && m.userData.shared) return;
        if (m.map) m.map.dispose();
        if (m.emissiveMap) m.emissiveMap.dispose();
        m.dispose();
      });
    });
  };
})();
