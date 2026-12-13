/* =========================================================
   3D scenes (1/5): shared builders + hero + worlds 1-2
   Each scene: Kit.register("<chapter-id>", (x) => { ... }), see kit.js for the x API.
   The builders live on Kit and are used by scenes-2…5 too:
   characters Kit.hopps / mika / turbo / oops / slime / peg, props Kit.star / crate / tree / coin / cake / pad / tv / arrow / tiles,
   Kit.sheet (paper), Kit.screen (text screen), Kit.gear, Kit.blk, Kit.row, Kit.say (speech bubble), Kit.send (a flying label).
   Tweens only run once a scene is mounted: set start positions directly, start loops with Kit.auto(x, fn).
   ========================================================= */
(function () {
  const C = Kit.C;
  const R = Kit.register;
  const INK = 0x24213a;

  /* ---------- small helpers ---------- */
  Kit.ground = (x, w, d, o = {}) => {
    x.box(w + 0.4, 0.26, d + 0.4, x.isDark() ? 0x1a1140 : 0xc98a4a, { y: -0.3, ...o });
    return x.box(w, 0.3, d, x.isDark() ? 0x3a2c78 : o.color ?? 0xffe9c9, { y: -0.15, ...o });
  };
  Kit.kill = function (obj) {
    if (!obj) return;
    obj.traverse((o) => {
      if (o.geometry) o.geometry.dispose();
      if (o.material) { if (o.material.map) o.material.map.dispose(); o.material.dispose(); }
    });
    if (obj.parent) obj.parent.remove(obj);
  };
  Kit.fly = async function (x, color, from, to, d = 0.6, arc = 1, r = 0.16) {
    const b = x.ball(r, color, { x: from[0], y: from[1], z: from[2] });
    await x.move(b, { x: to[0], y: to[1], z: to[2] }, d, { arc });
    return b;
  };
  Kit.flyKill = async (x, color, from, to, d, arc, r) => Kit.kill(await Kit.fly(x, color, from, to, d, arc, r));
  /** a label that flies from a to b and disappears */
  Kit.send = async function (x, text, from, to, d = 0.8, o = {}) {
    const l = x.label(text, { x: from[0], y: from[1], z: from[2], size: o.size || 0.34, bg: o.bg || "#fff6c9" });
    await x.move(l, { x: to[0], y: to[1], z: to[2] }, d, { arc: o.arc ?? 0.8 });
    if (o.keep) return l;
    Kit.kill(l);
  };
  Kit.hop = async function (x, obj, h = 0.5) {
    const y = obj.userData.y0 ?? (obj.userData.y0 = obj.position.y);
    await x.move(obj, { y: y + h }, 0.18, { ease: "out" });
    await x.move(obj, { y }, 0.18, { ease: "in" });
    delete obj.userData.y0;
  };
  Kit.shake = async function (x, obj, amt = 0.15) {
    const px = obj.position.x;
    for (let i = 0; i < 3; i++) {
      await x.move(obj, { x: px + amt }, 0.05, { ease: "lin" });
      await x.move(obj, { x: px - amt }, 0.05, { ease: "lin" });
    }
    await x.move(obj, { x: px }, 0.05);
  };
  Kit.pop = async (x, obj, s = 1) => { obj.scale.setScalar(0.01); await x.scaleTo(obj, s, 0.4); };
  /** a block with text on its front */
  Kit.blk = function (x, text, color, pos, size = [1.6, 0.8, 0.6], o = {}) {
    const g = x.group({ x: pos[0], y: pos[1], z: pos[2] || 0, parent: o.parent });
    const b = x.box(size[0], size[1], size[2], color, { parent: g, opacity: o.opacity });
    const l = x.label(text, { size: o.ls || 0.32, z: size[2] / 2 + 0.05, y: o.ly || 0, parent: g, bg: o.bg || "none", fg: o.fg || "#24213a" });
    return { g, b, l, color };
  };
  /** flash a block in another colour */
  Kit.flash = async (x, b, color, ms = 350) => { const c = b.color; x.setColor(b.b, color); await x.wait(ms); x.setColor(b.b, c); };
  Kit.flag = function (x, color, o = {}) {
    const g = x.group(o);
    x.cyl(0.03, 0.03, 1.0, INK, { parent: g, y: 0.5, outline: false });
    x.ball(0.06, C.gold, { parent: g, y: 1.03 });
    const f = x.box(0.42, 0.26, 0.04, color, { parent: g, x: 0.21, y: 0.88 });
    return { g, f };
  };
  /** a table row: flat cells side by side; cells = [[text, width, color]] */
  Kit.row = function (x, cells, pos, o = {}) {
    const g = x.group({ x: pos[0], y: pos[1], z: pos[2] || 0, parent: o.parent });
    const W = cells.reduce((s, c) => s + c[1], 0);
    let cx = -W / 2;
    const cs = cells.map(([t, w, c]) => {
      const b = x.box(w - 0.06, o.h || 0.5, o.d || 0.34, c, { parent: g, x: cx + w / 2 });
      const l = x.label(t, { parent: g, x: cx + w / 2, z: (o.d || 0.34) / 2 + 0.04, size: o.ls || 0.27, bg: "none" });
      cx += w;
      return { b, l, color: c };
    });
    return { g, cells: cs, W };
  };
  Kit.paint = (x, row, color) => row.cells.forEach((c) => x.setColor(c.b, color ?? c.color));

  /* ---------- props ---------- */
  Kit.house = function (x, o = {}) {
    const g = x.group({ x: o.x, y: o.y || 0, z: o.z, s: o.s, parent: o.parent });
    const w = o.w || 1.5, h = o.h || 1.1, d = o.d || 1.2;
    const body = x.box(w, h, d, o.color ?? C.peach, { parent: g, y: h / 2 });
    const roof = x.mesh(new x.T.ConeGeometry(Math.max(w, d) * 0.82, 0.75, 4), o.roof ?? C.red, { parent: g, y: h + 0.37, ry: Math.PI / 4 });
    x.box(0.34, 0.6, 0.05, 0x8a5a3b, { parent: g, y: 0.3, z: d / 2 + 0.01 });
    [-1, 1].forEach((s) => x.box(0.24, 0.24, 0.05, C.yellow, { parent: g, x: s * w * 0.32, y: h * 0.62, z: d / 2 + 0.01 }));
    const lab = o.label ? x.label(o.label, { parent: g, y: h + 1.05, size: o.ls || 0.32, bg: o.bg || "#fffaf0" }) : null;
    return { g, body, roof, lab };
  };
  Kit.lock = function (x, o = {}) {
    const g = x.group({ x: o.x, y: o.y, z: o.z, s: o.s, parent: o.parent });
    const sh = x.mesh(new x.T.TorusGeometry(0.2, 0.055, 8, 18, Math.PI), C.steel, { parent: g, y: 0.2, outline: false });
    const b = x.box(0.58, 0.46, 0.22, o.color ?? C.gold, { parent: g });
    x.ball(0.06, INK, { parent: g, z: 0.12 });
    return { g, b, sh };
  };
  Kit.key = function (x, color, o = {}) {
    const g = x.group(o);
    x.torus(0.15, 0.045, color, { parent: g });
    x.box(0.42, 0.07, 0.07, color, { parent: g, x: 0.35, outline: false });
    x.box(0.07, 0.14, 0.07, color, { parent: g, x: 0.5, y: -0.08, outline: false });
    x.box(0.07, 0.1, 0.07, color, { parent: g, x: 0.38, y: -0.06, outline: false });
    return { g };
  };

  /* ---------- the characters ---------- */
  const spot = (o) => ({ x: o.x, y: o.y, z: o.z, s: o.s, ry: o.ry, parent: o.parent });
  const tagOf = (x, g, o, y) => (o.tag ? x.label(o.tag, { parent: g, y: o.ty || y, size: o.ts || 0.32, bg: o.bg || "#fffaf0" }) : null);
  /** run an endless story as soon as the scene is mounted */
  Kit.auto = (x, fn) => { let go = false; x.tick(() => { if (!go) { go = true; fn(); } }); };
  /** Hopps the frog. Looks to +z; face(1) = right, face(-1) = left, face(0) = at you */
  Kit.hopps = function (x, o = {}) {
    const g = x.group(spot(o)), inner = x.group({ parent: g }), gr = o.color ?? 0x5ed35f, dk = o.dark ?? 0x3fae4c, pale = 0xe6f9bd, P = { parent: inner }, mats = [];
    const b = (r, c, q, sc) => { const m = x.ball(r, c, q); if (sc) m.scale.set(...sc); mats.push(m); return m; };
    const legs = [-1, 1].map((s) => { const l = x.group({ ...P, x: s * 0.3, y: 0.2 }); b(0.2, gr, { parent: l, z: -0.06 }, [0.8, 1, 1.35]); b(0.14, dk, { parent: l, x: s * 0.04, y: -0.14, z: 0.2 }, [1.1, 0.42, 1.5]); return l; });
    b(0.36, gr, { ...P, y: 0.48 }, [1, 1.05, 0.9]); b(0.28, pale, { ...P, y: 0.45, z: 0.13 }, [0.95, 1.05, 0.8]);
    const arms = [-1, 1].map((s) => { const a = x.group({ ...P, x: s * 0.32, y: 0.64, rz: s * 0.45 }); b(0.085, gr, { parent: a, y: -0.15 }, [1, 2.1, 1]); return a; });
    const head = x.group({ ...P, y: 1.0 }); b(0.42, gr, { parent: head }, [1.18, 0.78, 0.98]); b(0.36, pale, { parent: head, y: -0.1, z: 0.09 }, [1.1, 0.55, 0.96]);
    const eyes = [-1, 1].map((s) => { b(0.18, gr, { parent: head, x: s * 0.25, y: 0.3, z: 0.02 }); const e = x.group({ parent: head, x: s * 0.25, y: 0.33, z: 0.13 }); b(0.12, 0xffffff, { parent: e }); b(0.065, 0x1b1726, { parent: e, z: 0.075 }); b(0.02, 0xffffff, { parent: e, x: 0.03, y: 0.035, z: 0.13 }); return e; });
    x.mesh(new x.T.TorusGeometry(0.17, 0.02, 6, 16, Math.PI), 0x24543a, { parent: head, y: -0.02, z: 0.42, rz: Math.PI, outline: false });
    [-0.34, 0.34].forEach((c) => b(0.065, 0xff8fa8, { parent: head, x: c, y: -0.04, z: 0.31 }));
    const sc = o.scarf ?? C.red; x.torus(0.27, 0.075, sc, { ...P, y: 0.76, rx: Math.PI / 2 }); const tail = x.group({ ...P, x: -0.12, y: 0.76, z: -0.26 }); x.box(0.17, 0.07, 0.5, sc, { parent: tail, z: -0.24, outline: false });
    const tag = tagOf(x, g, o, 1.85), ph = Math.random() * 6;
    const r = { g, inner, head, arms, legs, eyes, tag, mats, still: false,
      face: (d, t = 0.15) => x.spin(g, { y: d * 1.35 }, t),
      jump: async (h = 0.9, d = 0.5) => { await x.anim(0.09, (k) => inner.scale.set(1 + 0.18 * k, 1 - 0.25 * k, 1 + 0.18 * k)); const y = g.position.y; await x.anim(d, (k) => { g.position.y = y + Math.sin(k * Math.PI) * h; const s = Math.sin(k * Math.PI); inner.scale.set(1 - 0.12 * s, 1 + 0.18 * s, 1 - 0.12 * s); }, { ease: "lin" }); await x.anim(0.14, (k) => inner.scale.set(1 + 0.16 * (1 - k), 1 - 0.2 * (1 - k), 1 + 0.16 * (1 - k))); inner.scale.setScalar(1); },
      hop: async (to, d = 0.45, h = 0.6) => { const a = { ...g.position }, dx = (to.x ?? a.x) - a.x, dz = (to.z ?? a.z) - a.z; if (Math.abs(dx) + Math.abs(dz) > 0.05) g.rotation.y = Math.atan2(dx, dz); await x.move(g, to, d, { arc: h, ease: "lin" }); inner.scale.set(1.14, 0.84, 1.14); await x.scaleTo(inner, 1, 0.16, { ease: "out" }); },
      walk: async (to, n, d = 0.3, h = 0.28) => { const a = { ...g.position }, b2 = { x: to.x ?? a.x, y: to.y ?? a.y, z: to.z ?? a.z }; n = n || Math.max(1, Math.round(Math.hypot(b2.x - a.x, b2.z - a.z) / 0.8)); for (let i = 1; i <= n; i++) await r.hop({ x: a.x + ((b2.x - a.x) * i) / n, y: a.y + ((b2.y - a.y) * i) / n, z: a.z + ((b2.z - a.z) * i) / n }, d, h); },
    };
    x.tick((dt, t) => { if (r.still) return; inner.position.y = Math.abs(Math.sin(t * 2.2 + ph)) * 0.04; tail.rotation.x = 0.25 + Math.sin(t * 5 + ph) * 0.25; const k = (t + ph) % 3.4 < 0.12 ? 0.12 : 1; eyes.forEach((e) => (e.scale.y = k)); });
    return r;
  };
  /** Mika the panda: that's you */
  Kit.mika = function (x, o = {}) {
    const g = x.group(spot(o)), inner = x.group({ parent: g }), P = { parent: inner }, W = 0xfffdf5, K = 0x2e2a45;
    [-0.17, 0.17].forEach((s) => x.ball(0.17, K, { ...P, x: s, y: 0.13, z: 0.06 }).scale.set(0.95, 0.8, 1.3)); x.ball(0.4, W, { ...P, y: 0.52 }).scale.set(1, 1.05, 0.9); x.torus(0.3, 0.11, K, { ...P, y: 0.78, rx: Math.PI / 2 });
    const arms = [-1, 1].map((s) => { const a = x.group({ ...P, x: s * 0.36, y: 0.78, rz: s * 0.5 }); x.ball(0.115, K, { parent: a, y: -0.17 }).scale.set(1, 2, 1); return a; });
    const head = x.group({ ...P, y: 1.22 }); x.ball(0.43, W, { parent: head }).scale.set(1.08, 0.92, 0.95);
    [-1, 1].forEach((s) => { x.ball(0.14, K, { parent: head, x: s * 0.33, y: 0.33, z: -0.03 }); const p = x.ball(0.13, K, { parent: head, x: s * 0.17, y: 0.04, z: 0.31 }); p.scale.set(0.85, 1.15, 0.6); p.rotation.z = -s * 0.35; x.ball(0.05, 0xffffff, { parent: head, x: s * 0.16, y: 0.06, z: 0.39 }); x.ball(0.027, 0x1b1726, { parent: head, x: s * 0.155, y: 0.06, z: 0.435 }); x.ball(0.06, 0xffa5bd, { parent: head, x: s * 0.29, y: -0.12, z: 0.29 }); });
    x.ball(0.055, K, { parent: head, y: -0.07, z: 0.41 }).scale.set(1.3, 0.8, 0.8); x.mesh(new x.T.TorusGeometry(0.07, 0.015, 6, 12, Math.PI), K, { parent: head, y: -0.13, z: 0.4, rz: Math.PI, outline: false });
    const tag = tagOf(x, g, o, 2.0), ph = Math.random() * 6, r = { g, inner, head, arms, tag, work: async (n = 2) => { for (let i = 0; i < n; i++) { await x.anim(0.14, (k) => arms.forEach((a) => (a.rotation.x = -1.5 * k))); await x.anim(0.14, (k) => arms.forEach((a) => (a.rotation.x = -1.5 * (1 - k)))); } }, cheer: async () => { arms.forEach((a, i) => x.spin(a, { z: (i ? 1 : -1) * 2.7 }, 0.18)); await Kit.hop(x, g, 0.4); await Kit.hop(x, g, 0.3); arms.forEach((a, i) => x.spin(a, { z: (i ? 1 : -1) * 0.5 }, 0.2)); } };
    x.tick((dt, t) => { inner.position.y = Math.abs(Math.sin(t * 1.9 + ph)) * 0.04; head.rotation.z = Math.sin(t * 1.3 + ph) * 0.06; });
    return r;
  };
  /** Turbo the engine: a round robot with a gear for a heart. speed = how fast the heart turns */
  Kit.turbo = function (x, o = {}) {
    const g = x.group(spot(o)), inner = x.group({ parent: g }), P = { parent: inner }, B = o.color ?? 0x3f9dff;
    [-0.24, 0.24].forEach((s) => { x.cyl(0.09, 0.09, 0.2, 0x5a5480, { ...P, x: s, y: 0.16, outline: false }); x.ball(0.16, 0x5a5480, { ...P, x: s, y: 0.07, z: 0.06 }).scale.set(1, 0.5, 1.4); });
    const b = x.ball(0.58, B, { ...P, y: 0.78 }); x.torus(0.585, 0.045, 0xffd21f, { ...P, y: 0.78, rx: Math.PI / 2 });
    x.cyl(0.25, 0.25, 0.08, 0x1c1740, { ...P, y: 0.6, z: 0.5, rx: Math.PI / 2 - 0.1 }); const heart = x.group({ ...P, y: 0.6, z: 0.57, rx: -0.1 }); x.cyl(0.13, 0.13, 0.07, 0xff5d8f, { parent: heart, rx: Math.PI / 2, outline: false }); for (let i = 0; i < 8; i++) { const a = (i / 8) * 6.283; x.box(0.07, 0.07, 0.07, 0xff5d8f, { parent: heart, x: Math.cos(a) * 0.155, y: Math.sin(a) * 0.155, rz: a, outline: false }); } x.ball(0.04, 0xffe777, { parent: heart, z: 0.05 });
    const face = x.box(0.74, 0.34, 0.1, 0x1c1740, { ...P, y: 1.05, z: 0.43, rx: -0.3 }); const eyes = [-0.18, 0.18].map((e) => x.ball(0.085, 0x7df9ff, { parent: face, x: e, y: 0.02, z: 0.06 })); x.mesh(new x.T.TorusGeometry(0.08, 0.018, 6, 12, Math.PI), 0x7df9ff, { parent: face, y: -0.05, z: 0.07, rz: Math.PI, outline: false });
    x.cyl(0.03, 0.03, 0.3, 0x5a5480, { ...P, y: 1.48, outline: false }); const bulb = x.ball(0.085, 0xffd21f, { ...P, y: 1.66 });
    const arms = [-1, 1].map((s) => { const a = x.group({ ...P, x: s * 0.56, y: 0.86, rz: s * 0.5 }); x.cyl(0.06, 0.06, 0.4, 0x5a5480, { parent: a, y: -0.2, outline: false }); x.ball(0.12, 0xffd21f, { parent: a, y: -0.43 }); return a; });
    const tag = tagOf(x, g, o, 2.1), ph = Math.random() * 6;
    const r = { g, inner, b, heart, face, eyes, arms, bulb, tag, speed: o.speed ?? 2, off: false, set(on) { r.off = !on; [...eyes].forEach((e) => x.setColor(e, on ? 0x7df9ff : 0x4a4470)); x.setColor(bulb, on ? 0xffd21f : 0x5a5480); }, work: async (n = 2) => { for (let i = 0; i < n; i++) { await x.anim(0.13, (k) => arms.forEach((a) => (a.rotation.x = -1.6 * k))); await x.anim(0.13, (k) => arms.forEach((a) => (a.rotation.x = -1.6 * (1 - k)))); } } };
    x.tick((dt, t) => { if (r.off) return; heart.rotation.z -= dt * r.speed; inner.position.y = Math.abs(Math.sin(t * 2.6 + ph)) * 0.04; const k = (t + ph) % 3.7 < 0.12 ? 0.15 : 1; eyes.forEach((e) => (e.scale.y = k)); });
    return r;
  };
  /** Oops: a purple bug made of blocks */
  Kit.oops = function (x, o = {}) {
    const g = x.group(spot(o)), inner = x.group({ parent: g }), q = 0.17, col = o.color ?? 0x9b4dff, M = ["..#...#..", ".#######.", "##o###o##", "#########", "#.#####.#", "..##.##.."];
    M.forEach((row, j) => [...row].forEach((c, i) => { if (c === ".") return; const px = (i - 4) * q, py = (5.4 - j) * q + 0.02; x.box(q * 0.98, q * 0.98, q * 1.7, j === 0 ? 0xd9a6ff : col, { parent: inner, x: px, y: py, outline: false }); if (c === "o") { x.box(q * 0.9, q * 1.1, 0.04, 0xffffff, { parent: inner, x: px, y: py, z: q * 0.88, outline: false }); x.box(q * 0.45, q * 0.6, 0.04, 0x1b1726, { parent: inner, x: px + (i < 4 ? 0.02 : -0.02), y: py - 0.02, z: q * 1.05, outline: false }); } }));
    const tag = tagOf(x, g, o, 1.5), ph = Math.random() * 6, r = { g, inner, tag };
    x.tick((dt, t) => { const k = Math.floor((t + ph) * 5) % 2; inner.rotation.z = k ? 0.07 : -0.07; inner.position.y = k * 0.07; });
    return r;
  };
  /** a wobbly slime */
  Kit.slime = function (x, o = {}) {
    const g = x.group(spot(o)), inner = x.group({ parent: g }), b = x.mesh(new x.T.SphereGeometry(0.45, 22, 14, 0, 6.2832, 0, Math.PI / 2), o.color ?? 0xb06bff, { parent: inner, outline: false });
    [-0.15, 0.15].forEach((e) => { x.ball(0.1, 0xffffff, { parent: inner, x: e, y: 0.22, z: 0.33 }); x.ball(0.05, 0x1b1726, { parent: inner, x: e, y: 0.22, z: 0.41 }); }); x.ball(0.06, 0xffffff, { parent: inner, x: -0.2, y: 0.38, z: 0.14 });
    const tag = tagOf(x, g, o, 1.0), ph = Math.random() * 6; x.tick((dt, t) => { const s = Math.sin(t * 4 + ph) * 0.08; inner.scale.set(1 - s, 1 + s, 1 - s); });
    return { g, inner, b, tag };
  };

  /* ---------- props ---------- */
  const starShape = (x, R1, R2) => { const s = new x.T.Shape(); for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + (i / 10) * Math.PI * 2, r = i % 2 ? R2 : R1; s[i ? "lineTo" : "moveTo"](Math.cos(a) * r, Math.sin(a) * r); } s.closePath(); return s; };
  Kit.star = function (x, o = {}) {
    const g = x.group(spot(o)), i = x.group({ parent: g }), R1 = o.r || 0.34, geo = new x.T.ExtrudeGeometry(starShape(x, R1, R1 * 0.5), { depth: 0.12, bevelEnabled: false }); geo.translate(0, 0, -0.06);
    const b = x.mesh(geo, o.color ?? C.yellow, { parent: i }); if (o.face !== false) [-1, 1].forEach((s) => [-0.08, 0.08].forEach((e) => x.box(R1 * 0.13, R1 * 0.3, 0.02, INK, { parent: i, x: e * R1 * 2.4, y: R1 * 0.1, z: s * 0.07, outline: false })));
    const ph = Math.random() * 6; if (o.turn !== false) x.tick((dt, t) => { i.rotation.y = t * 1.6 + ph; i.position.y = Math.sin(t * 2 + ph) * 0.06; }); return { g, i, b };
  };
  Kit.getStar = async (x, s) => { if (!s || s.gone) return; s.gone = true; const p = s.g.position; Kit.puff(x, [p.x, p.y, p.z], C.yellow, 8, s.g.parent); await x.scaleTo(s.g, 0.01, 0.2, { ease: "in" }); s.g.visible = false; };
  Kit.backStar = (x, s) => { s.gone = false; s.g.visible = true; return x.scaleTo(s.g, 1, 0.3); };
  Kit.crate = function (x, o = {}) {
    const w = o.w || 0.8, g = x.group(spot(o)), b = x.box(w, w, w, o.color ?? 0xd99a52, { parent: g }); [-1, 1].forEach((s) => { x.box(w * 1.04, w * 0.13, w * 1.04, o.edge ?? 0xa86a30, { parent: g, y: s * w * 0.42, outline: false }); }); [1, -1].forEach((s) => x.box(w * 0.12, w * 0.95, 0.02, o.edge ?? 0xa86a30, { parent: g, z: s * w * 0.51, rz: 0.75, outline: false })); return { g, b, w };
  };
  Kit.tree = function (x, o = {}) { const g = x.group(spot(o)); x.cyl(0.1, 0.14, 0.6, 0x8a5a3b, { parent: g, y: 0.3, seg: 7 }); const c = o.color ?? 0x3fbf6b; x.cone(0.62, 0.9, c, { parent: g, y: 0.95, seg: 8 }); x.cone(0.46, 0.75, c, { parent: g, y: 1.45, seg: 8 }); return { g }; };
  Kit.coin = function (x, o = {}) { const g = x.group(spot(o)), i = x.cyl(o.r || 0.26, o.r || 0.26, 0.08, C.gold, { parent: g, rx: Math.PI / 2 }); const ph = Math.random() * 6; x.tick((dt, t) => { g.rotation.y = t * 2 + ph; }); return { g, i }; };
  Kit.cake = function (x, o = {}) {
    const g = x.group(spot(o)); x.cyl(0.8, 0.8, 0.08, 0xfffaf0, { parent: g, y: 0.04 }); x.cyl(0.62, 0.62, 0.42, 0xffb3cf, { parent: g, y: 0.29 }); x.cyl(0.42, 0.42, 0.34, 0xfff2d8, { parent: g, y: 0.67 }); for (let i = 0; i < 9; i++) { const a = (i / 9) * 6.283; x.ball(0.09, 0xff5d8f, { parent: g, x: Math.cos(a) * 0.56, y: 0.52, z: Math.sin(a) * 0.56 }); }
    const fl = []; for (let i = 0; i < (o.candles ?? 5); i++) { const a = (i / (o.candles ?? 5)) * 6.283; x.cyl(0.03, 0.03, 0.24, [C.blue, C.lime, C.yellow, C.pink, C.teal][i % 5], { parent: g, x: Math.cos(a) * 0.27, y: 0.95, z: Math.sin(a) * 0.27, outline: false }); const f = x.ball(0.055, 0xffb02e, { parent: g, x: Math.cos(a) * 0.27, y: 1.13, z: Math.sin(a) * 0.27 }); f.scale.y = 1.6; fl.push(f); }
    x.tick((dt, t) => fl.forEach((f, i) => (f.scale.x = 0.9 + Math.sin(t * 12 + i * 2) * 0.25))); return { g, fl };
  };
  /** a gamepad lying on the floor, tilted to you. keys: left right up down a b x y stick */
  Kit.pad = function (x, o = {}) {
    const g = x.group({ ...spot(o), rx: o.rx ?? 0.5 }), P = { parent: g }, c = o.color ?? 0xfffaf0; x.box(1.9, 0.3, 0.95, c, { ...P }); [-1, 1].forEach((s) => x.ball(0.46, c, { ...P, x: s * 0.92, y: -0.02, z: 0.2 }).scale.set(0.95, 0.55, 1.25)); const K = {};
    x.box(0.5, 0.06, 0.16, 0x2e2a45, { ...P, x: -0.85, y: 0.22, outline: false }); x.box(0.16, 0.06, 0.5, 0x2e2a45, { ...P, x: -0.85, y: 0.22, outline: false });
    K.left = x.box(0.15, 0.08, 0.14, 0x5a5480, { ...P, x: -1.01, y: 0.25, outline: false }); K.right = x.box(0.15, 0.08, 0.14, 0x5a5480, { ...P, x: -0.69, y: 0.25, outline: false });
    [["a", 0, 0.2, C.green], ["b", 0.2, 0, C.red], ["x", -0.2, 0, C.blue], ["y", 0, -0.2, C.yellow]].forEach(([n, a, b, cc]) => (K[n] = x.cyl(0.1, 0.1, 0.12, cc, { ...P, x: 0.85 + a, y: 0.24, z: b })));
    K.stick = x.group({ ...P, x: -0.32, y: 0.16, z: 0.24 }); x.cyl(0.05, 0.05, 0.22, 0x2e2a45, { parent: K.stick, y: 0.1, outline: false }); x.cyl(0.15, 0.15, 0.07, 0x5a5480, { parent: K.stick, y: 0.22 });
    return { g, K, press: async (n) => { const k = K[n], y = k.position.y; await x.move(k, { y: y - 0.07 }, 0.07); await x.wait(90); await x.move(k, { y }, 0.09); } };
  };
  /** a big picture frame. Put things into .in (a group in front of the glass, 0/0 = middle) */
  Kit.tv = function (x, o = {}) {
    const w = o.w || 3, h = o.h || 1.8, g = x.group({ ...spot(o), y: o.y ?? h / 2 + 0.35 }); x.box(w + 0.24, h + 0.24, 0.16, o.frame ?? 0x2b2350, { parent: g }); const glass = x.box(w, h, 0.04, o.glass ?? 0x8fd4ff, { parent: g, z: 0.08, outline: false }); if (o.foot !== false) { x.cyl(0.08, 0.1, 0.35, 0x2b2350, { parent: g, y: -h / 2 - 0.22, outline: false }); x.cyl(0.5, 0.55, 0.08, 0x2b2350, { parent: g, y: -h / 2 - 0.36 }); }
    const lab = o.name ? x.label(o.name, { parent: g, y: h / 2 + 0.45, size: o.ls || 0.32, bg: o.bg || "#fffaf0" }) : null; return { g, glass, w, h, lab, in: x.group({ parent: g, z: 0.14 }) };
  };
  /** an arrow from a to b; set(a, b) moves it */
  Kit.arrow = function (x, a, b, color, o = {}) {
    const g = x.group({ parent: o.parent }), r = o.r || 0.055, sh = x.cyl(r, r, 1, color, { parent: g, outline: false, seg: 10 }), hd = x.cone(r * 3, r * 6, color, { parent: g, outline: false, seg: 14 }), V = x.T.Vector3, up = new V(0, 1, 0);
    const lab = o.name ? x.label(o.name, { parent: g, size: o.ls || 0.3, bg: o.bg || "#fffaf0" }) : null;
    const A = { g, sh, hd, lab, a, b, set(p, q) { A.a = p; A.b = q; const d = new V(q[0] - p[0], q[1] - p[1], q[2] - p[2]), L = Math.max(0.001, d.length()), n = d.clone().normalize(), hl = Math.min(r * 6, L * 0.6); g.position.set(...p); sh.quaternion.setFromUnitVectors(up, n); hd.quaternion.copy(sh.quaternion); sh.scale.y = Math.max(0.001, L - hl); sh.position.copy(n).multiplyScalar((L - hl) / 2); hd.position.copy(n).multiplyScalar(L - hl / 2); if (lab) { lab.position.copy(n).multiplyScalar(L / 2); lab.position.y += o.ly ?? 0.35; } }, to: (p, q, d = 0.5) => { const p0 = A.a, q0 = A.b, m = (u, v, k) => u.map((e, i) => e + (v[i] - e) * k); return x.anim(d, (k) => A.set(m(p0, p, k), m(q0, q, k))); } };
    A.set(a, b); return A;
  };
  /** grass blocks: list of [x, y, z, w?, d?]; y = top of the block */
  Kit.tiles = (x, list, o = {}) => list.map(([a, b, c, w = 1, d = 1]) => { const g = x.group({ x: a, y: b, z: c, parent: o.parent }); const h = o.h || 0.5; x.box(w, h, d, o.soil ?? 0xb5713c, { parent: g, y: -h / 2 - 0.1 }); x.box(w * 1.02, 0.18, d * 1.02, o.grass ?? 0x62d44e, { parent: g, y: -0.09 }); return { g, x: a, y: b, z: c }; });
  /** make somebody see-through or solid again */
  Kit.ghost = (x, obj, a) => x.setOpacity(obj, a);
  /** a round plate on the floor */
  Kit.plate = (x, px, pz, r, color, name, o = {}) => { const p = x.cyl(r, r + 0.06, 0.12, color, { x: px, y: 0.06, z: pz }); const l = name ? x.label(name, { x: px, y: 0.3, z: pz + r + 0.12, size: o.ls || 0.32, bg: o.bg || "#fffaf0" }) : null; return { p, l }; };

  /* ---------- people, gears, screens ---------- */
  /** a little round person */
  Kit.peg = function (x, color, o = {}) {
    const g = x.group({ x: o.x, y: o.y, z: o.z, s: o.s, ry: o.ry, parent: o.parent }), i = x.group({ parent: g });
    const b = x.cyl(0.16, 0.3, 0.7, color, { parent: i, y: 0.35 }); x.ball(0.23, o.skin ?? 0xffd9b0, { parent: i, y: 0.88 });
    [-0.08, 0.08].forEach((e) => x.ball(0.035, 0x1b1726, { parent: i, x: e, y: 0.91, z: 0.2 })); const ph = Math.random() * 6;
    const tag = o.tag ? x.label(o.tag, { parent: g, y: o.ty || 1.42, size: o.ts || 0.3, bg: o.bg || "#fffaf0" }) : null;
    x.tick((dt, t) => { i.position.y = Math.abs(Math.sin(t * 2.4 + ph)) * 0.04; }); return { g, b, tag };
  };

  Kit.gear = function (x, r, color, o = {}) {
    const g = x.group({ x: o.x, y: o.y, z: o.z, parent: o.parent }), n = o.n || Math.round(r * 12), w = x.group({ parent: g }); x.cyl(r, r, 0.24, color, { parent: w, rx: Math.PI / 2 }); x.cyl(r * 0.25, r * 0.25, 0.3, INK, { parent: w, rx: Math.PI / 2, outline: false });
    for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2; x.box(0.2, 0.2, 0.24, color, { parent: w, x: Math.cos(a) * (r + 0.07), y: Math.sin(a) * (r + 0.07), rz: a }); } x.ball(0.09, 0xfffaf0, { parent: w, x: r * 0.65, z: 0.14 });
    const lab = o.name ? x.label(o.name, { parent: g, y: o.ly ?? -r - 0.45, z: 0.2, size: o.ls || 0.3, bg: o.bg || "#fffaf0" }) : null; return { g, w, lab, n };
  };
  /** a dark terminal screen on a foot */
  Kit.screen = function (x, lines, o = {}) {
    const w = o.w || 3, h = o.h || 0.38 * lines.length + 0.36, g = x.group({ x: o.x, y: o.y ?? h / 2 + 0.35, z: o.z, ry: o.ry, s: o.s, parent: o.parent }); x.box(w + 0.16, h + 0.16, 0.12, 0x2b2350, { parent: g }); x.box(w, h, 0.04, 0x0d0a24, { parent: g, z: 0.06, outline: false }); if (o.foot !== false) x.cyl(0.08, 0.28, 0.4, 0x2b2350, { parent: g, y: -h / 2 - 0.22 });
    const ls = lines.map((t, i) => x.label(t || " ", { parent: g, y: h / 2 - 0.36 - i * 0.38, z: 0.12, size: o.ls || 0.29, bg: "none", fg: o.fg || "#a8ffcf" })); return { g, ls, set: (i, t) => ls[i].setText(t || " ") };
  };
  Kit.cloud = function (x, o = {}) { const g = x.group({ x: o.x, y: o.y, z: o.z, s: o.s, parent: o.parent }); [[0, 0, 0.5], [-0.5, -0.1, 0.36], [0.5, -0.1, 0.38], [0.2, 0.22, 0.36], [-0.25, 0.18, 0.34]].forEach(([a, b, r]) => x.ball(r, o.color ?? 0xffffff, { parent: g, x: a, y: b })); const lab = o.name ? x.label(o.name, { parent: g, y: 0.95, size: 0.32, bg: "#b7dcff" }) : null; return { g, lab }; };
  /** keep a value between two ends */
  Kit.cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));

  /* ---------- papers and puffs ---------- */
  /** a sheet of paper with lines of text. lines = short texts */
  Kit.sheet = function (x, lines, o = {}) {
    const w = o.w || 1.9, h = o.h || 0.36 * lines.length + 0.34, g = x.group({ x: o.x, y: o.y ?? h / 2 + 0.2, z: o.z, ry: o.ry, rx: o.rx ?? -0.08, s: o.s, parent: o.parent });
    const b = x.box(w, h, 0.07, o.color ?? 0x5b3fc4, { parent: g });
    x.box(w - 0.14, h - 0.14, 0.02, o.in ?? 0x6d4fe0, { parent: g, z: 0.035, outline: false });
    const ls = lines.map((t, i) => x.label(t, { parent: g, y: h / 2 - 0.34 - i * 0.36, z: 0.09, size: o.ls || 0.28, bg: "none", fg: o.fg || "#ffffff" }));
    return { g, b, ls, w, h, set: (i, t) => ls[i].setText(t) };
  };
  /** grow out of the ground / vanish in a puff; things are {g} */
  Kit.build = async (x, t, d = 0.45) => { const s = t.g.scale.x || 1; t.g.scale.setScalar(0.01); await x.scaleTo(t.g, s, d); return t; };
  Kit.puff = (x, pos, color = 0xfffaf0, n = 7, parent) => { for (let i = 0; i < n; i++) { const a = (i / n) * 6.28, b = x.ball(0.14, color, { x: pos[0], y: pos[1], z: pos[2], parent }); x.anim(0.5, (k) => { b.position.set(pos[0] + Math.cos(a) * k * 0.9, pos[1] + Math.sin(a) * k * 0.6 + k * 0.2, pos[2] + 0.2); b.scale.setScalar(1.1 - k); }).then(() => Kit.kill(b)); } };
  Kit.boom = async (x, t, color) => { if (!t) return; Kit.puff(x, [t.g.position.x, t.g.position.y + 0.6, t.g.position.z], color, 7, t.g.parent); await x.scaleTo(t.g, 0.01, 0.28, { ease: "in" }); Kit.kill(t.g); };
  /** a small moving arrow of dots from a to b */
  Kit.flow = async (x, a, b, color = C.yellow, n = 4, d = 0.6) => { const ps = []; for (let i = 0; i < n; i++) { ps.push(Kit.flyKill(x, color, a, b, d, 0.5, 0.1)); await x.wait(90); } await Promise.all(ps); };
  /** standard stage: floor, camera, frame width */
  Kit.set = (x, w = 10.6, d = 5.4, cam = [0, 4.6, 11.2, 1.15], floor = true) => { x.cam(...cam); x.fit = w + 0.9; if (floor) Kit.ground(x, w - 0.2, d); };

  /** speech bubble above an object for a moment */
  Kit.say = async function (x, obj, text, ms = 1100, o = {}) {
    const l = x.label(text, { parent: obj, y: o.y ?? 2.3, size: o.size || 0.36, bg: o.bg || "#ffffff" });
    await Kit.pop2(x, l);
    await x.wait(ms);
    Kit.kill(l);
  };
  Kit.pop2 = (x, sp) => { const s = sp.scale.clone(); sp.scale.set(0.01, 0.01, 1); return x.anim(0.25, (k) => sp.scale.set(s.x * k, s.y * k, 1), { ease: "out" }); };

  /* ================= HERO ================= */
  R("hero", (x) => {
    x.cam(0, 4.8, 12.6, 1.5); x.fit = 12.6; x.sway = 0.12; Kit.ground(x, 11.8, 5.2, { color: 0xffe9c9 });
    const T = Kit.tiles(x, [[-2.3, 0.5, 0.9, 1.3, 1.2], [-0.9, 1.1, 0, 1.2, 1.2], [0.6, 1.7, -0.5, 1.2, 1.2], [2.1, 1.1, 0, 1.2, 1.2], [3.2, 0.5, 1, 1.3, 1.2]]), st = T.map((t) => Kit.star(x, { x: t.x, y: t.y + 1.75, z: t.z }));
    const f = Kit.hopps(x, { x: -2.3, y: 0.5, z: 0.9, s: 0.92, tag: "Hopps", ty: 1.8 }), tu = Kit.turbo(x, { x: -4.5, z: 0.7, ry: 0.5, s: 1.15, tag: "Turbo" }), mi = Kit.mika(x, { x: 4.85, z: 0.9, ry: -0.5, tag: "Mika = you" }); Kit.pad(x, { x: 4.4, y: 0.35, z: 2.0, s: 0.5, ry: -0.3 }); Kit.tree(x, { x: -2.9, z: -1.8 }); Kit.tree(x, { x: 3.4, z: -1.9, s: 1.2 }); Kit.slime(x, { x: 0.3, z: 1.6 });
    let on = true, i = 0, dir = 1, n = 0; const sc = x.label("⭐ 0", { x: 2.4, y: 3.9, z: -0.5, size: 0.5, bg: "#ffe777" });
    Kit.auto(x, async () => { for (;;) { await x.wait(on ? 260 : 150); if (!on) continue; if (i + dir > 4 || i + dir < 0) dir = -dir; i += dir; const t = T[i]; await f.hop({ x: t.x, y: t.y, z: t.z }, 0.5, 1); if (!st[i].gone) { n++; sc.setText("⭐ " + n); Kit.getStar(x, st[i]); const s = st[i]; setTimeout(() => x.alive() && Kit.backStar(x, s), 4200); } } });
    x.caption("This is <b>Starfrog</b>. A frog, some stars, and something underneath that keeps it all alive.");
    x.btn("⚙️ Switch Turbo off", async (b) => { on = !on; tu.set(on); f.still = !on; b.innerHTML = on ? "⚙️ Switch Turbo off" : "⚙️ Switch Turbo on"; x.caption(on ? "⚙️ And everything's moving again. <b>The engine</b> listens, calculates and draws, 60 times a second." : "🧊 Same frog, same stars. But without an engine it's only <b>a picture</b>."); if (on) await Kit.hop(x, tu.g, 0.4); }, "green");
    x.btn("🎮 Press jump", async () => { mi.work(1); if (!on) { x.caption("🎮 Click, click… nobody's listening. <b>The engine is off.</b>"); return x.wait(500); } await Kit.send(x, "jump!", [4.4, 1.4, 1.8], [-4.2, 1.8, 1], 0.6, { arc: 2 }); tu.work(1); x.caption("🎮 Your thumb → Turbo → Hopps. In a real game that takes <b>less than a tenth of a second</b>."); await Kit.hop(x, f.inner, 1.1); }, "blue");
    x.btn("👾 Send Oops", async () => { const o = Kit.oops(x, { x: 1.2, y: 4.6, z: 1.8, s: 0.9 }); await x.move(o.g, { y: 0 }, 0.5, { ease: "in" }); x.caption("👾 Oops is a <b>bug</b>: a mistake in the game. You'll meet often. And you'll learn to catch Oops."); Kit.say(x, o.g, "Hehe!", 900, { y: 1.5 }); await x.wait(1500); await Kit.boom(x, o, 0xc9a0ff); }, "orange");
  });

  /* ================= WORLD 1 ================= */
  R("what-is", (x) => {
    Kit.set(x, 10.4, 5, [0, 4.4, 11, 1.6]); const tv = Kit.tv(x, { w: 5, h: 2.5, y: 2.55, z: -0.6, foot: false }), tu = Kit.turbo(x, { x: 0, z: 1.2, s: 1.05 }); x.box(0.3, 1.1, 0.3, 0x2b2350, { y: 0.6, z: -0.6 });
    const H = [["🎨 draws", -3.6], ["🍎 gravity", -2], ["🔊 sound", 2], ["🎮 input", 3.6]].map(([t, px], i) => { const b = Kit.blk(x, t, [0xffb3cf, 0xb4f5c0, 0xffe777, 0xb7dcff][i], [px, 0.45, 1.2], [1.4, 0.6, 0.6], { ls: 0.28 }); return b; });
    const mk = { frog: (g) => { x.box(4.9, 0.4, 0.06, 0x62d44e, { parent: g, y: -1.03, outline: false }); const f = Kit.hopps(x, { parent: g, x: -1.2, y: -0.83, s: 0.75 }); f.g.scale.z = 0.35; [0.2, 1, 1.8].forEach((a, i) => { const s = Kit.star(x, { parent: g, x: a, y: i * 0.3 - 0.2, r: 0.22, turn: false }); }); x.tick((dt, t) => { f.g.position.x = -1.2 + Math.sin(t * 0.9) * 0.9; f.g.position.y = -0.83 + Math.abs(Math.sin(t * 3)) * 0.8; }); return 0x8fd4ff; },
      car: (g) => { x.box(4.9, 1.1, 0.04, 0x5a5480, { parent: g, y: -0.68, outline: false }); const ds = [0, 1, 2, 3].map((i) => x.box(0.6, 0.08, 0.05, 0xfffaf0, { parent: g, x: i * 1.3, y: -0.65, z: 0.02, outline: false })); const c = x.group({ parent: g, y: -0.45, z: 0.12 }); x.box(1.3, 0.35, 0.2, C.red, { parent: c }); x.box(0.6, 0.3, 0.18, 0xb7dcff, { parent: c, x: -0.05, y: 0.3 }); [-0.4, 0.4].forEach((a) => x.cyl(0.17, 0.17, 0.1, INK, { parent: c, x: a, y: -0.2, z: 0.08, rx: Math.PI / 2 })); x.tick((dt, t) => { ds.forEach((d, i) => (d.position.x = ((((i * 1.3 - t * 4) % 5.2) + 5.2) % 5.2) - 2.4)); c.position.y = -0.4 + Math.sin(t * 14) * 0.02; c.position.x = Math.sin(t * 0.8) * 1.2; }); return 0xffc98f; },
      ship: (g) => { for (let i = 0; i < 16; i++) x.ball(0.03, 0xffffff, { parent: g, x: -2.3 + ((i * 37) % 47) / 10, y: -1.1 + ((i * 53) % 23) / 10 }); const s = x.group({ parent: g, z: 0.1 }); x.cone(0.25, 0.9, 0xfffaf0, { parent: s, rz: -Math.PI / 2 }).scale.z = 0.4; x.box(0.35, 0.8, 0.06, C.pink, { parent: s, x: -0.3 }); const fl = x.cone(0.14, 0.5, C.orange, { parent: s, x: -0.7, rz: Math.PI / 2, outline: false }); const ro = [0, 1].map((i) => x.mesh(new x.T.DodecahedronGeometry(0.3, 0), 0xa8a2c8, { parent: g, x: 1 + i, y: i ? 0.6 : -0.5 })); x.tick((dt, t) => { s.position.set(-1 + Math.sin(t) * 0.4, Math.sin(t * 1.7) * 0.6, 0.1); fl.scale.y = 1 + Math.sin(t * 20) * 0.3; ro.forEach((r, i) => { r.rotation.set(t, t * 0.7, 0); r.position.x = 2.2 - ((t * 0.9 + i * 2.4) % 4.6); }); }); return 0x1a1250; } };
    const G = {}; Object.keys(mk).forEach((k, i) => { G[k] = x.group({ parent: tv.in }); G[k].bg = mk[k](G[k]); G[k].visible = i === 0; }); x.caption("On the screen: the <b>game</b>. Underneath: the <b>engine</b>. Change the game and watch what stays.");
    const show = async (k, t) => { tu.speed = 12; await x.scaleTo(tv.in, { x: 1, y: 0.02, z: 1 }, 0.2, { ease: "in" }); Object.keys(G).forEach((j) => (G[j].visible = j === k)); x.setColor(tv.glass, G[k].bg); await x.scaleTo(tv.in, 1, 0.25); for (const h of H) { await Kit.hop(x, h.g, 0.3); } tu.speed = 2; x.caption(t); };
    x.btn("🐸 Jump game", () => show("frog", "🐸 <b>Starfrog:</b> Turbo draws, pulls things down, beeps and listens to your thumbs."), "green"); x.btn("🏎️ Racing game", () => show("car", "🏎️ A totally different game! But down there: the <b>same four helpers</b>. Nobody had to rebuild them."), "orange"); x.btn("🚀 Space game", () => show("ship", "🚀 Gravity set to 0, done. The engine doesn't know what a spaceship is. It only knows <b>things that move and bump</b>."), "blue");
  });

  R("who-is-who", (x) => {
    Kit.set(x, 11.2, 5, [0, 4.6, 11.4, 1.3]); const N = [["📚 library", -3.7, 0xb7dcff], ["🧾 framework", 0, 0xffe777], ["⚙️ engine", 3.7, 0xb4f5c0]]; N.forEach(([t, a, c]) => Kit.plate(x, a, 0, 1.55, c, t, { ls: 0.36 }));
    const m = N.map(([, a]) => Kit.mika(x, { x: a - 0.65, z: 0.5, s: 0.75, ry: 0.5 })); const mixer = x.group({ x: -3.1, y: 0.12, z: -0.3 }); x.cyl(0.3, 0.36, 0.4, C.blue, { parent: mixer, y: 0.2 }); const jar = x.cyl(0.32, 0.24, 0.7, 0xdff6ff, { parent: mixer, y: 0.78, opacity: 0.6 }); const blade = x.box(0.4, 0.05, 0.08, C.steel, { parent: mixer, y: 0.55 });
    const sh = Kit.sheet(x, ["1. start", "2. ______", "3. end"], { x: 0.6, y: 1.05, z: -0.3, w: 1.4 }); const tu = Kit.turbo(x, { x: 4.3, y: 0.12, z: -0.3, s: 0.95 }), bell = x.group({ x: 3.5, y: 1.9, z: -0.8 }); x.cone(0.28, 0.4, C.gold, { parent: bell }); x.ball(0.08, C.red, { parent: bell, y: -0.22 }); x.caption("All three help you with code. The difference: <b>who calls whom?</b>");
    x.btn("📚 Library", async () => { await m[0].work(1); await Kit.send(x, "mix!", [-4.2, 1.8, 0.5], [-3.1, 1.3, -0.2], 0.5); await x.anim(0.9, (k) => { blade.rotation.y = k * 25; jar.rotation.y = -k; }); x.caption("📚 <b>You call it</b>, whenever you like. It works, gives you the result, and goes back to sleep. Like a mixer."); }, "blue");
    x.btn("🧾 Framework", async () => { for (let i = 0; i < 3; i++) { await Kit.pop2(x, sh.ls[i]); if (i === 1) { x.caption("🧾 “Number 2 is your part. Please write something!”"); await m[1].work(1); sh.set(1, "2. frog!"); await x.wait(500); } } x.caption("🧾 The steps are fixed. <b>It calls you</b> at the empty lines. “Don't call us, we'll call you!”"); await x.wait(700); sh.set(1, "2. ______"); }, "orange");
    x.btn("⚙️ Engine", async () => { x.caption("⚙️ The engine runs the whole restaurant. And rings the bell 60 times a second."); for (let i = 0; i < 4; i++) { await x.spin(bell, { z: 0.4 }, 0.08); await x.spin(bell, { z: -0.4 }, 0.08); Kit.send(x, "update!", [3.5, 1.7, -0.6], [3.1, 1.4, 0.5], 0.35); await m[2].work(1); } bell.rotation.z = 0; x.caption("⚙️ <b>It calls you, all the time</b>, and brings everything with it: ovens, cooks, plates, editor."); }, "green");
  });

  R("inside", (x) => {
    Kit.set(x, 11, 5.4, [0, 5, 11.4, 1.4]); const P = [["🎨 graphics", 0xffb3cf, "The painter. Turns numbers into <b>pictures</b>. Usually the hardest worker of all."], ["🍎 physics", 0xb4f5c0, "Makes things <b>fall, bounce and bump</b>."], ["🔊 audio", 0xffe777, "Plays music, and knows <b>where</b> a sound comes from."], ["🎮 input", 0xb7dcff, "The ears: buttons, sticks, fingers, mice."], ["🦴 animation", 0xffd0a3, "Bends <b>skeletons</b> so that frogs can dance."], ["🧠 AI", 0xd9c2ff, "Lets slimes <b>think</b>. Well: lets them look as if."], ["📜 scripts", 0xa6f0ea, "<b>Your</b> part! Here live the rules of the game."], ["🌐 network", 0xffc2c2, "Connects you with friends far away."]];
    const tu = Kit.turbo(x, { z: -0.2, s: 1.5, speed: 2 }); let open = false; const it = P.map(([t, c, d], i) => { const a = (i / 8) * Math.PI * 2 + 0.4, p = { x: Math.cos(a) * 3.9, y: 0.9 + Math.sin(a * 2) * 0.25 + (Math.sin(a) < 0 ? 1.3 : 0), z: Math.sin(a) * 1.75 }; const b = Kit.blk(x, t, c, [0, 1.1, 0], [1.65, 0.62, 0.5], { ls: 0.3 }); b.g.scale.setScalar(0.01); b.p = p; const ln = x.line([[0, 1.1, -0.2], [p.x, p.y, p.z]], x.isDark() ? 0xb9a6ff : 0x8a6fd8, { dashed: true }); ln.visible = false; b.ln = ln; x.click(b.g, () => x.run(async () => { x.caption(`<b>${t}</b>: ${d}`); await Kit.flow(x, [0, 1.2, 0], [p.x, p.y, p.z], c, 3, 0.35); await Kit.hop(x, b.g, 0.3); })); return b; });
    x.caption("One robot, eight departments. Open Turbo up!");
    x.btn("🔧 Open", async (b) => { open = !open; b.innerHTML = open ? "🔧 Close" : "🔧 Open"; if (open) { for (const k of it) { x.scaleTo(k.g, 1, 0.4); x.move(k.g, k.p, 0.5, { arc: 0.6 }).then(() => (k.ln.visible = true)); await x.wait(110); } await x.wait(500); x.caption("Every department is a <b>subsystem</b>. Tap one!"); } else { it.forEach((k) => { k.ln.visible = false; x.scaleTo(k.g, 0.01, 0.35, { ease: "in" }); x.move(k.g, { x: 0, y: 1.1, z: 0 }, 0.35); }); await x.wait(400); } }, "green");
    x.btn("💓 One heartbeat", async () => { if (!open) return x.caption("Open Turbo first, then you'll see it better."); tu.speed = 14; for (const i of [3, 6, 5, 4, 1, 2, 7, 0]) { Kit.flyKill(x, P[i][1], [0, 1.2, 0.3], [it[i].p.x, it[i].p.y, it[i].p.z], 0.22, 0.2, 0.13); await Kit.hop(x, it[i].g, 0.22); } tu.speed = 2; x.caption("💓 Listen → think → move → paint. All eight have had their turn. In a real engine that takes <b>16 milliseconds</b>."); }, "orange");
  });

  R("one-frame", (x) => {
    Kit.set(x, 12, 4.8, [0, 4.8, 11.8, 1.2]); const ST = [["🎮 listen", 0xb7dcff, "Which buttons are down? “Space! The frog should jump.”", "0.2"], ["📜 think", 0xa6f0ea, "Your rules run: touched a star? One more point!", "2.1"], ["🍎 move", 0xb4f5c0, "Gravity pulls, walls push, everyone gets a new place.", "2.6"], ["🎨 paint", 0xffb3cf, "The world becomes 2 million coloured dots.", "8.4"], ["📺 show", 0xffe777, "The picture's on the screen. And off we go again!", "0.3"]], X = (i) => -4.4 + i * 2.2;
    x.box(11.2, 0.3, 1.1, 0x5a5480, { y: 0.3, z: 0.9 }); const rollers = []; for (let i = 0; i < 22; i++) rollers.push(x.cyl(0.1, 0.1, 1.2, 0xc7cbd9, { x: -5.2 + i * 0.5, y: 0.5, z: 0.9, rx: Math.PI / 2, outline: false, seg: 8 }));
    const M = ST.map(([t, c], i) => { const g = x.group({ x: X(i), z: -0.9 }); x.box(1.5, 1.5, 1, c, { parent: g, y: 0.75 }); const arm = x.box(0.3, 0.9, 0.3, 0x5a5480, { parent: g, y: 1.7, z: 0.6 }); x.label(t, { parent: g, y: 2.65, size: 0.34, bg: "#fffaf0" }); return { g, arm }; });
    const ms = x.label("0.0 ms", { x: 0, y: 3.75, z: -0.9, size: 0.42, bg: "#1c1740", fg: "#7df9ff" }); x.tick((dt, t) => rollers.forEach((r) => (r.rotation.y = t * 2))); let no = 1;
    const go = async (fast) => { const g = x.group({ x: -5.3, y: 1.02, z: 0.9 }), c = x.box(0.95, 0.75, 0.1, 0xfffaf0, { parent: g }), l = x.label("frame " + no++, { parent: g, y: 0.7, size: 0.26 }); let s = 0; for (let i = 0; i < 5; i++) { await x.move(g, { x: X(i) }, fast ? 0.13 : 0.45, { ease: "lin" }); if (!fast) x.caption(`<b>${ST[i][0]}</b> ${ST[i][2]}`); await x.move(M[i].arm, { y: 1.35 }, fast ? 0.04 : 0.14); if (i === 0) x.ball(0.09, C.blue, { parent: g, x: -0.3, y: 0.2, z: 0.07 }); if (i === 1) x.ball(0.09, C.teal, { parent: g, x: -0.05, y: 0.2, z: 0.07 }); if (i === 2) x.ball(0.09, C.green, { parent: g, x: 0.2, y: 0.2, z: 0.07 }); if (i === 3) { x.setColor(c, 0x8fd4ff); x.box(0.9, 0.2, 0.03, 0x62d44e, { parent: g, y: -0.26, z: 0.06, outline: false }); x.ball(0.15, 0x5ed35f, { parent: g, y: -0.05, z: 0.07 }); Kit.star(x, { parent: g, x: 0.3, y: 0.12, z: 0.07, r: 0.11, turn: false, face: false }); } s += +ST[i][3]; ms.setText(s.toFixed(1) + " ms"); x.move(M[i].arm, { y: 1.7 }, 0.1); if (!fast) await x.wait(950); } await x.move(g, { x: 5.8, y: 1.2 }, 0.15); Kit.kill(g); };
    x.caption("A frame is one picture in the flip-book. Watch how it's made."); x.btn("▶ One frame, slowly", async () => { await go(false); x.caption("🎉 13.6 ms. We had 16.7 (for 60 pictures a second). <b>Done in time!</b>"); }, "green"); x.btn("⏩ Ten in a row", async () => { for (let i = 0; i < 10; i++) { go(true); await x.wait(260); } await x.wait(900); x.caption("⏩ And that's what a game is: the same five stations, <b>60 times a second</b>, for hours."); }, "orange");
  });

  R("history", (x) => {
    Kit.set(x, 12, 4.8, [0, 4.8, 11.8, 1.2]); x.box(11.6, 0.04, 0.9, x.isDark() ? 0x55439c : 0xe8c38a, { y: 0.02, z: 1.2, outline: false }); const H = [["1980s", "by hand", "Every game is written from scratch. Often by <b>one</b> person, in the language of one chip."], ["1993", "Doom", "id Software separates <b>engine</b> and game. New levels without touching the code: “mods” are born."], ["1998", "Unreal", "An engine with its own <b>editor</b>. Other studios buy it and build their games with it."], ["2005", "Unity", "Simple and affordable. Suddenly <b>small teams</b> and students can do 3D, too."], ["2014", "Godot", "Open source and <b>free for everyone</b>. Anybody can look inside and join in."]], X = (i) => -4.6 + i * 2.3;
    const mk = [(g) => { x.box(1.1, 0.2, 0.7, 0xcbb89a, { parent: g, y: 0.2 }); x.box(0.9, 0.75, 0.6, 0xcbb89a, { parent: g, y: 0.72, z: -0.05 }); x.box(0.7, 0.5, 0.04, 0x123a2a, { parent: g, y: 0.75, z: 0.26, outline: false }); [0, 1, 2].forEach((i) => x.box(0.4 - i * 0.08, 0.05, 0.03, 0x7dffa8, { parent: g, x: -0.08, y: 0.88 - i * 0.13, z: 0.29, outline: false })); }, (g) => { x.box(1.3, 1.1, 0.2, 0x8a4a3b, { parent: g, y: 0.65 }); x.box(0.45, 0.75, 0.06, 0x2a1220, { parent: g, y: 0.5, z: 0.11 }); [-0.42, 0.42].forEach((a) => { x.box(0.08, 0.3, 0.08, 0x6b432b, { parent: g, x: a, y: 0.7, z: 0.16, outline: false }); x.ball(0.1, C.orange, { parent: g, x: a, y: 0.92, z: 0.16 }); }); }, (g) => { x.cone(0.75, 1.2, 0xa8a2c8, { parent: g, y: 0.6, seg: 5 }); x.box(0.3, 0.5, 0.3, 0xd7d3ea, { parent: g, y: 1.3 }); x.cone(0.28, 0.35, C.blue, { parent: g, y: 1.72, seg: 4 }); }, (g) => { const b = x.box(0.85, 0.85, 0.85, 0xfffaf0, { parent: g, y: 0.75, rx: 0.5, ry: 0.78 }); x.tick((dt, t) => (b.rotation.y = t * 0.7)); }, (g) => { x.ball(0.5, 0x478cbf, { parent: g, y: 0.65 }).scale.set(1.1, 0.95, 0.9); [-0.2, 0.2].forEach((a) => { x.ball(0.14, 0xffffff, { parent: g, x: a, y: 0.72, z: 0.38 }); x.ball(0.07, INK, { parent: g, x: a, y: 0.72, z: 0.5 }); }); for (let i = 0; i < 5; i++) x.box(0.16, 0.2, 0.2, 0x478cbf, { parent: g, x: -0.4 + i * 0.2, y: 1.12, outline: false }); }];
    const it = H.map(([y, n], i) => { const g = x.group({ x: X(i), z: -0.8 }); mk[i](g); x.label(y, { parent: g, y: 2.3, size: 0.36, bg: "#ffe777" }); x.label(n, { parent: g, y: -0.02, z: 1.0, size: 0.28 }); return g; }); const f = Kit.hopps(x, { x: -5.2, z: 1.3, s: 0.8 }); let i = -1;
    const go = async (j) => { i = j; await f.walk({ x: X(i) }, null, 0.22); f.g.rotation.y = 0; x.caption(`<b>${H[i][0]}: ${H[i][1]}.</b> ${H[i][2]}`); await Kit.hop(x, it[i], 0.35); }; it.forEach((g, j) => x.click(g, () => x.run(() => go(j)))); x.caption("Forty years of road. Hopps walks, you read."); x.btn("🐸 Next stop", async () => { if (i === 4) { x.caption("🏁 And tomorrow? Engines that run in the browser, light like in real life, worlds made by AI. <b>You're next!</b>"); await f.walk({ x: 5.5 }, 2); await f.walk({ x: -5.2 }, 6, 0.16); i = -1; } else await go(i + 1); }, "green");
  });

  R("beyond", (x) => {
    Kit.set(x, 10.8, 5.2, [0, 5, 11.4, 1.35]); const J = [["🎬 film", 0xffb3cf, "“The Mandalorian”: the landscape behind the actors is an <b>engine on a giant LED wall</b>."], ["🏛️ houses", 0xffe777, "Walk through your new kitchen <b>before</b> anybody has laid a brick."], ["🩺 medicine", 0xb4f5c0, "Surgeons practise on a <b>virtual knee</b>. It says ouch, but doesn't mind."], ["✈️ training", 0xb7dcff, "Pilots crash a hundred times, <b>safely</b>."], ["🚗 cars", 0xffd0a3, "The displays in some cars run on a game engine. Really!"], ["🤖 robots", 0xd9c2ff, "Robots learn to walk in a <b>simulated world</b>, a thousand at once."]];
    const w = x.group({ y: 0.2, z: -0.1 }); x.cyl(3.6, 3.7, 0.2, 0x6d4fe0, { parent: w }); const mk = [(g) => { x.box(0.8, 0.5, 0.4, INK, { parent: g, y: 0.6 }); [-0.2, 0.2].forEach((a) => x.cyl(0.2, 0.2, 0.12, C.grey, { parent: g, x: a, y: 1.02, rx: Math.PI / 2 })); x.cyl(0.14, 0.18, 0.25, C.grey, { parent: g, y: 0.6, z: 0.3, rx: Math.PI / 2 }); }, (g) => Kit.house(x, { parent: g, s: 0.7 }), (g) => { x.box(0.9, 0.9, 0.3, 0xfffaf0, { parent: g, y: 0.6 }); x.box(0.6, 0.18, 0.05, C.red, { parent: g, y: 0.6, z: 0.17, outline: false }); x.box(0.18, 0.6, 0.05, C.red, { parent: g, y: 0.6, z: 0.17, outline: false }); }, (g) => { x.ball(0.2, 0xfffaf0, { parent: g, y: 0.75 }).scale.set(0.9, 0.9, 3.4); x.box(1.4, 0.06, 0.35, C.sky, { parent: g, y: 0.75 }); x.box(0.06, 0.35, 0.25, C.blue, { parent: g, y: 1.0, z: -0.55 }); }, (g) => { x.box(1.1, 0.35, 0.6, C.orange, { parent: g, y: 0.4 }); x.box(0.6, 0.3, 0.5, 0xdff6ff, { parent: g, y: 0.7 }); [-0.35, 0.35].forEach((a) => [-0.3, 0.3].forEach((b) => x.cyl(0.17, 0.17, 0.1, INK, { parent: g, x: a, y: 0.2, z: b, rx: Math.PI / 2 }))); }, (g) => Kit.turbo(x, { parent: g, s: 0.62, color: C.purple })];
    const it = J.map(([t], i) => { const a = (i / 6) * 6.283, g = x.group({ parent: w, x: Math.sin(a) * 2.6, y: 0.1, z: Math.cos(a) * 2.6, ry: a }); mk[i](g); x.cyl(0.75, 0.75, 0.05, J[i][1], { parent: g, y: 0.02 }); return g; }); Kit.turbo(x, { y: 0.3, z: -0.1, s: 1.05 }); const l = x.label("🎬 film", { y: 3.25, z: 0.6, size: 0.46, bg: "#ffb3cf" }); let i = 0;
    const turn = async (n = 1, d = 0.6) => { i += n; await x.spin(w, { y: -i * (6.28318 / 6) }, d); const k = i % 6; l.setColors("#" + J[k][1].toString(16).padStart(6, "0")); l.setText(J[k][0]); x.caption(`<b>${J[k][0]}</b>: ${J[k][2]}`); await Kit.hop(x, it[k], 0.35); }; x.caption("Games are only the beginning. <b>Turn the wheel!</b>"); x.btn("➡️ Next job", () => turn(1), "green"); x.btn("🎡 Spin it!", () => turn(7 + Math.floor(Math.random() * 6), 2), "orange");
  });

  R("first-game", (x) => {
    Kit.set(x, 10.8, 5, [0, 4.6, 11.4, 1.4]); Kit.tiles(x, [[1.6, 0.3, 0, 6.4, 2.2]], { h: 0.3 }); const K = [["🐸 a hero", 0xb4f5c0, "Somebody you can be."], ["🎯 a goal", 0xffe777, "Something you want."], ["🌵 trouble", 0xffb3cf, "Something in the way."]], jars = K.map(([t, c], i) => { const g = x.group({ x: [-4.3, -2.7, -3.5][i], y: 0.15, z: [-1.5, -1.1, 0.9][i] }); x.cyl(0.42, 0.42, 0.75, c, { parent: g, y: 0.35 }); x.cyl(0.46, 0.46, 0.12, 0x8a5a3b, { parent: g, y: 0.78 }); x.label(t, { parent: g, y: 1.25, size: 0.3 }); return g; });
    let h = null, s = null, o = []; const sum = () => { const n = !!h + !!s + !!o.length; x.caption(["Three ingredients. Pour them in one by one!", "One ingredient: a toy. But <b>not yet a game</b>.", h && s ? "🐸 + ⭐: He walks over and takes it. That's… a bit easy. <b>Something's missing.</b>" : "Two ingredients. Something's still missing.", "🎉 <b>Hero + goal + trouble = a game!</b> Press play."][n]); };
    const pour = async (i) => { await x.spin(jars[i], { z: -0.9 }, 0.2); for (let k = 0; k < 3; k++) { Kit.flyKill(x, K[i][1], [-3.3, 1.2, [-1.5, -1.1, 0.9][i]], [[-0.8, 4.2, 1.8][i], 0.8, 0], 0.35, 1.2); await x.wait(70); } x.spin(jars[i], { z: 0 }, 0.2); await x.wait(200); };
    const A = async () => { if (h) return; await pour(0); h = Kit.hopps(x, { x: -0.8, y: 0.3, z: 0, ry: 0.6 }); await Kit.build(x, h); sum(); }, B = async () => { if (s) return; await pour(1); s = Kit.star(x, { x: 4.2, y: 1.2, z: 0, r: 0.45 }); await Kit.build(x, s); sum(); }, D = async () => { if (o.length) return; await pour(2); for (const px of [1.1, 2.5]) { const g = x.group({ x: px, y: 0.3 }); [-0.22, 0, 0.22].forEach((a) => x.cone(0.14, 0.45, 0xc9c4e6, { parent: g, x: a, y: 0.22, seg: 6 })); const q = { g }; o.push(q); await Kit.build(x, q, 0.2); } sum(); };
    jars.forEach((g, i) => x.click(g, () => x.run([A, B, D][i]))); sum(); x.btn("🫙 Next ingredient", () => (!h ? A() : !s ? B() : D()), "orange");
    x.btn("▶ Play!", async () => { if (!h) return x.caption("🦗 An empty meadow. Nobody's playing."); if (!s) { await h.jump(); await h.jump(); return x.caption("🐸 He jumps. And jumps. <b>What for?</b> Nobody knows. A goal's missing."); } h.g.position.x = -0.8; if (s.gone) await Kit.backStar(x, s); if (!o.length) { await h.walk({ x: 4 }); await Kit.getStar(x, s); x.caption("⭐ Got it. Yawn. <b>Too easy</b> isn't fun."); } else { await h.walk({ x: 0.5 }, 2); await h.hop({ x: 1.8 }, 0.5, 1.3); await h.hop({ x: 3.2 }, 0.5, 1.3); await h.walk({ x: 4 }, 1); Kit.getStar(x, s); await h.jump(1); x.caption("🎉 Phew! <b>That</b> was exciting. That's all a game needs. Everything else in this book makes it nicer."); } await x.wait(500); await h.walk({ x: -0.8 }, 3, 0.2); h.g.rotation.y = 0.6; }, "green");
  });

  /* ================= WORLD 2 ================= */
  R("game-loop", (x) => {
    Kit.set(x, 10.6, 5.6, [0, 6.2, 10.8, 0.7]); const rx = 3.6, rz = 1.75, P = (a) => [Math.sin(a) * rx, Math.cos(a) * rz]; for (let i = 0; i < 40; i++) { const a = (i / 40) * 6.283, [px, pz] = P(a); x.box(0.5, 0.06, 0.36, i % 2 ? 0xff7aa8 : 0xffd0a3, { x: px, y: 0.03, z: pz, ry: Math.atan2(Math.cos(a) * rx, -Math.sin(a) * rz) - Math.PI / 2, outline: false }); }
    const S = [["👂 listen", 0.5, 0xb7dcff], ["🧠 think", 2.6, 0xb4f5c0], ["🎨 paint", 4.7, 0xffb3cf]].map(([t, a, c]) => { const [px, pz] = P(a), g = x.group({ x: px * 1.05, z: pz * 1.2 }); x.cyl(0.06, 0.06, 1.5, 0x5a5480, { parent: g, y: 0.75 }); const f = x.box(1.15, 0.5, 0.1, c, { parent: g, y: 1.5 }); x.label(t, { parent: g, y: 1.5, z: 0.1, size: 0.3, bg: "none" }); return { g, a, f }; });
    const tu = Kit.turbo(x, { s: 0.85 }), n = x.label("lap 0", { y: 1.1, z: -0.1, size: 0.5, bg: "#1c1740", fg: "#7df9ff" }), fps = x.label("60 FPS", { y: 0.55, z: 0.1, size: 0.34, bg: "#b4f5c0" }); let a = 0, v = 1.5, laps = 0, brake = 0, run = true; const pos = () => { const [px, pz] = P(a); tu.g.position.set(px, 0.06, pz); tu.g.rotation.y = Math.atan2(Math.cos(a) * rx, -Math.sin(a) * rz); }; pos();
    x.tick((dt) => { if (!run) return; let s = v; const m = a % 6.283; if (brake && m > 4.2 && m < 5.4) s = v * 0.16; a += dt * s; tu.speed = s * 4; const l = Math.floor(a / 6.283); if (l !== laps) { laps = l; n.setText("lap " + laps); Kit.puff(x, [0, 1.2, 0], C.yellow, 5); } pos(); });
    x.caption("Round and round: <b>listen, think, paint</b>. One lap = one frame."); x.btn("🐢 Very slowly", async () => { v = 0.7; x.caption("🐢 In slow motion. In real life Turbo does <b>60 laps in one second</b>."); }, "blue"); x.btn("🐇 Faster", async () => { v = 5; x.caption("🐇 And this is still 70 times slower than in a real game."); }, "green"); x.btn("🎨 Painting takes too long", async () => { brake = !brake; fps.setText(brake ? "22 FPS" : "60 FPS"); fps.setColors(brake ? "#ffb3b3" : "#b4f5c0"); x.caption(brake ? "🎨 One slow stop and <b>every</b> lap is slow. That's called stutter." : "😮‍💨 Better. Every stop has to be quick."); }, "orange"); x.btn("⏸", async () => { run = !run; tu.off = !run; x.caption(run ? "▶ And on." : "⏸ Stop the loop and the world is frozen. <b>No lap, no life.</b>"); });
  });

  R("delta-time", (x) => {
    Kit.set(x, 11.4, 5.6, [0, 6, 11.2, 0.8]); const L = [["🐢 15 FPS", 1 / 15, 0xffb3cf], ["🙂 30 FPS", 1 / 30, 0xffe777], ["🐇 120 FPS", 1 / 120, 0xb4f5c0]]; for (let i = 0; i < 2; i++) for (let k = 0; k < 16; k++) x.box(0.16, 0.03, 0.3, (k + i) % 2 ? 0xffffff : INK, { x: 4.2 + i * 0.16, y: 0.02, z: -2.25 + k * 0.3, outline: false });
    const F = L.map(([t, d, c], i) => { const z = -1.5 + i * 1.5; x.box(10, 0.03, 1.1, c, { y: 0.01, z, outline: false }); x.label(t, { x: -4.5, y: 0.2, z: z + 0.45, size: 0.3 }); const f = Kit.hopps(x, { x: -3.6, z, s: 0.72, ry: 1.35 }); return { f, d, z, p: -3.6, acc: 0, n: 0, marks: [] }; }); let run = false, useDt = false, done = null;
    x.tick((dt) => { if (!run) return; let all = true; F.forEach((o) => { if (o.p >= 4.2) return; all = false; o.acc += dt; while (o.acc >= o.d && o.p < 4.2) { o.acc -= o.d; o.n++; o.p += useDt ? 2.4 * o.d : 0.06; } o.f.g.position.x = o.p; o.f.g.position.y = Math.abs(Math.sin(o.p * 3)) * 0.25; }); if (F.some((o) => o.p >= 4.2) && !useDt && done) { run = false; done(); } if (all && done) { run = false; done(); } });
    const go = async (k) => { useDt = k; F.forEach((o) => { o.p = -3.6; o.acc = 0; o.n = 0; o.f.g.position.x = -3.6; }); x.caption("🚦 Ready… steady…"); await x.wait(600); x.caption(k ? "🟢 With dt: steps of different size." : "🟢 Without dt: everybody takes the same step per frame."); const p = new Promise((r) => (done = r)); run = true; await p; F.forEach((o) => (o.f.g.position.y = 0)); x.caption(k ? `🤝 <b>All there together!</b> 15 FPS needed ${F[0].n} big steps, 120 FPS ${F[2].n} tiny ones. Same way.` : "😱 The fast computer wins. Not because you play well, but because <b>the game runs faster</b> on it. Unfair!"); };
    x.caption("Three computers, the same game. Who's first?"); x.btn("🏁 Without dt", () => go(false), "orange"); x.btn("⏱️ With dt", () => go(true), "green");
  });

  R("input", (x) => {
    Kit.set(x, 10.8, 5.2, [0, 5, 11, 1.3]); const p = Kit.pad(x, { x: -1.8, y: 1.0, z: 0.6, s: 1.85, rx: 0.75 }), f = Kit.hopps(x, { x: 3.4, z: 0, s: 1.1 }), l = x.label("nobody's pressing", { x: 3.4, y: 3.3, size: 0.36, bg: "#1c1740", fg: "#7df9ff" }); Kit.plate(x, 3.4, 0, 1.5, 0xb4f5c0);
    const act = { a: ["“jump”", async () => { await f.jump(1.2); }], b: ["“duck”", async () => { await x.scaleTo(f.inner, { x: 1.3, y: 0.5, z: 1.3 }, 0.15); await x.wait(350); await x.scaleTo(f.inner, 1, 0.2); }], x: ["“turn”", () => x.spin(f.g, { y: f.g.rotation.y + 6.283 }, 0.5)], y: ["“wave”", async () => { for (let i = 0; i < 3; i++) { await x.spin(f.arms[1], { z: 2.6 }, 0.12); await x.spin(f.arms[1], { z: 2.1 }, 0.12); } await x.spin(f.arms[1], { z: 0.45 }, 0.15); }], left: ["“walk −1”", async () => { f.g.rotation.y = -1.35; await f.jump(0.2, 0.2); await x.move(f.g, { x: 2.7 }, 0.3); }], right: ["“walk +1”", async () => { f.g.rotation.y = 1.35; await f.jump(0.2, 0.2); await x.move(f.g, { x: 3.9 }, 0.3); }], stick: ["“walk 0.5”", async () => { await x.spin(p.K.stick, { z: -0.35 }, 0.2); f.g.rotation.y = 1.35; await x.move(f.g, { x: 3.8 }, 1); await x.spin(p.K.stick, { z: 0 }, 0.2); }] }; let map = false;
    const go = (k) => x.run(async () => { const kk = map && (k === "a" || k === "b") ? (k === "a" ? "b" : "a") : k; if (k !== "stick") p.press(k); await Kit.flyKill(x, C.yellow, [-0.5, 2, 0.8], [2.6, 1.4, 0.2], 0.35, 0.8); l.setText(`${k.toUpperCase()} → ${act[kk][0]}`); x.caption(k === "stick" ? "🕹️ A stick isn't on or off. It says <b>how much</b>: between −1 and +1." : `The button says only “${k.toUpperCase()} is down”. The game turns it into an <b>action</b>: ${act[kk][0]}.`); await act[kk][1](); if (f.g.position.x !== 3.4) await x.move(f.g, { x: 3.4 }, 0.3); f.g.rotation.y = 0; });
    Object.keys(act).forEach((k) => x.click(p.K[k], () => go(k))); x.caption("Tap the buttons on the pad! What does Hopps do?"); x.btn("🅰️ press A", async () => { x.busy = false; go("a"); await x.wait(50); }, "green"); x.btn("🕹️ half stick", async () => { x.busy = false; go("stick"); await x.wait(50); }, "blue"); x.btn("🔁 Swap A and B", async () => { map = !map; x.caption(map ? "🔁 Swapped. The frog code hasn't changed: it only knows “jump” and “duck”, not A and B." : "Back to normal."); await Kit.hop(x, p.g, 0.2); }, "orange");
  });

  R("objects", (x) => {
    Kit.set(x, 11, 5.2, [0, 4.8, 11.4, 1.4]); Kit.plate(x, 0.6, 0, 1.6, 0xd9c2ff, "game object"); const spot2 = x.group({ x: 0.6, y: 0.12 }), box = x.box(1.3, 1.9, 1.3, 0x8a6fd8, { parent: spot2, y: 0.95, opacity: 0.18 }); const Q = [["📍 Transform", 0xfffaf0, "Where is it, how big, which way round? Every object has one."], ["🎨 Sprite", 0xffb3cf, "Now you can see it!"], ["🍎 Body", 0xb4f5c0, "Now it's heavy and falls."], ["🧱 Collider", 0xb7dcff, "Now it stops at the floor and walls."], ["🎮 Jump script", 0xffe777, "Now it listens to you."], ["🔊 Sound", 0xffd0a3, "Boing! Now it's fun."]]; const has = [true];
    const f = Kit.hopps(x, { parent: spot2 }); f.g.visible = false; const it = Q.map(([t, c, d], i) => { const b = Kit.blk(x, t, c, [i ? -3.9 : 3.6, i ? 0.35 + (5 - i) * 0.62 : 3.15, i ? 0 : -0.6], [1.9, 0.52, 0.5], { ls: 0.29 }); x.click(b.g, () => x.run(() => tog(i))); return b; }); const wire = x.box(1.45, 2.05, 1.45, C.blue, { parent: spot2, y: 0.98, opacity: 0.12 }); wire.visible = false;
    const st = async () => { if (!has[1]) { x.caption("You've got an empty object. It's somewhere, but <b>nobody can see it</b>."); } else if (!has[2]) x.caption("🎨 It's visible. And hangs in the air like a poster."); else if (!has[3]) { x.caption("🍎 It falls! And falls… <b>through the floor.</b> Something's missing."); await x.move(f.g, { y: -2.4 }, 0.6, { ease: "in" }); await x.wait(500); f.g.position.y = 0; } else if (!has[4]) x.caption("🧱 It stands on the floor. But doesn't listen to anybody yet."); else x.caption(has[5] ? "🎉 <b>Boing!</b> Six small parts, one hero. Nobody wrote a “frog class”." : "🎮 It's a hero! Nobody wrote “frog”. You <b>plugged it together</b>."); };
    const tog = async (i) => { if (!i) return x.caption("📍 The Transform is always there. No object without a place."); has[i] = !has[i]; const b = it[i]; await x.move(b.g, has[i] ? { x: 3.6, y: 0.35 + (5 - i) * 0.56, z: -0.6 } : { x: -3.9, y: 0.35 + (5 - i) * 0.62, z: 0 }, 0.5, { arc: 1 }); if (i === 1) { f.g.visible = has[1]; if (has[1]) { f.g.scale.setScalar(0.01); await x.scaleTo(f.g, 1, 0.4); } } if (i === 3) wire.visible = has[3]; if (has[i]) x.caption(`<b>${Q[i][0]}</b>. ${Q[i][2]}`); await x.wait(has[i] ? 800 : 100); await st(); if (has[4] && has[1]) { await f.jump(1); if (has[5]) Kit.say(x, f.g, "Boing! 🔊", 600, { y: 2 }); } };
    st(); x.btn("🧩 Next component", async () => { const i = [1, 2, 3, 4, 5].find((k) => !has[k]); if (i) await tog(i); else { for (const k of [5, 4, 3, 2, 1]) { has[k] = false; x.move(it[k].g, { x: -3.9, y: 0.35 + (5 - k) * 0.62, z: 0 }, 0.4); } f.g.visible = wire.visible = false; await x.wait(450); st(); } }, "green"); x.btn("👥 Make it a slime", async () => { if (!has[1]) return x.caption("It can't be seen yet. Plug in a Sprite first."); f.g.visible = false; const s = Kit.slime(x, { parent: spot2, s: 1.4 }); await Kit.build(x, s); x.caption("👥 New Sprite, and the rest stays. <b>The same parts</b> make heroes, slimes and lamps."); await x.wait(1600); Kit.kill(s.g); f.g.visible = true; }, "orange");
  });

  R("ecs", (x) => {
    Kit.set(x, 11.4, 5.4, [0, 5.4, 11.4, 1]); const col = [C.pink, C.blue, C.lime, C.orange, C.purple, C.teal, C.yellow, C.red], SC = [[-5, -1.7], [-3.5, 0.6], [-1.6, -1.4], [-4.6, 1.8], [-0.9, 1.5], [-2.9, -0.5], [-1.9, 0.3], [-4.9, 0.2]]; Kit.plate(x, -3, 0, 0.01, 0xffffff); x.label("objects all over memory", { x: -3, y: 0.15, z: 2.75, size: 0.3 }); x.label("one tidy row: ECS", { x: 3, y: 0.15, z: 2.75, size: 0.3 });
    const H = SC.map(([a, b], i) => { const g = x.group({ x: a, z: b }); x.box(0.62, 0.5, 0.5, col[i], { parent: g, y: 0.25 }); x.mesh(new x.T.ConeGeometry(0.5, 0.35, 4), 0xfffaf0, { parent: g, y: 0.67, ry: 0.785 }); return g; }), B = col.map((c, i) => { const g = x.group({ x: 0.9 + i * 0.6, z: 0 }); x.box(0.54, 0.6, 0.7, c, { parent: g, y: 0.3 }); return g; }); x.box(5, 0.12, 1, 0x5a5480, { x: 3, y: 0.02, z: 0 }); const ml = () => Array.from({ length: 8 }, () => 0);
    const p1 = Kit.peg(x, C.blue, { x: -5.5, z: 2.1, s: 0.9 }), p2 = Kit.peg(x, C.green, { x: 0.4, z: 1.1, s: 0.9 }), t1 = x.label("0 ms", { x: -3, y: 2.6, z: -1.5, size: 0.42, bg: "#ffb3cf" }), t2 = x.label("0 ms", { x: 3, y: 2.6, z: -1.5, size: 0.42, bg: "#b4f5c0" });
    const way1 = async () => { let t = 0; for (let i = 0; i < 8; i++) { await x.move(p1.g, { x: SC[i][0] + 0.1, z: SC[i][1] + 0.5 }, 0.36); t += 12; t1.setText(t + " ms"); Kit.hop(x, H[i], 0.15); } x.move(p1.g, { x: -5.5, z: 2.1 }, 0.5); }, way2 = async () => { let t = 0; for (let i = 0; i < 8; i++) { await x.move(p2.g, { x: 0.9 + i * 0.6 }, 0.07, { ease: "lin" }); t += 1; t2.setText(t + " ms"); Kit.hop(x, B[i], 0.15); } x.move(p2.g, { x: 0.4 }, 0.5); };
    x.caption("Eight letters for eight slimes: “move one step!” Two postmen."); x.btn("📮 Race!", async () => { t1.setText("0 ms"); t2.setText("0 ms"); await Promise.all([way1(), way2()]); x.caption("📮 Same letters, same number. But the right one didn't have to <b>walk around</b>. The processor hates walking, too!"); }, "green"); x.btn("🏃 Only the left one", async () => { await way1(); x.caption("🏃 Most of the time he isn't delivering, he's <b>on the way</b>. For the CPU: waiting for memory."); }, "orange"); x.btn("🚶 Only the right one", async () => { await way2(); x.caption("⚡ Pik, pik, pik. All the data <b>next to each other</b>. That's the trick of ECS."); }, "blue"); ml();
  });

  R("scenes", (x) => {
    Kit.set(x, 10.8, 5.6, [0, 5.2, 11.2, 1.1]); const stamp = x.group({ x: -4, y: 0.1, z: -0.6 }); x.box(1.5, 0.25, 1.5, 0x8a5a3b, { parent: stamp, y: 0.12 }); x.label("📐 prefab: slime", { parent: stamp, y: 2.0, size: 0.34, bg: "#ffe777" }); const mas = Kit.slime(x, { parent: stamp, y: 0.25, s: 1.1 }); Kit.tiles(x, [[1.5, 0.2, 0, 7, 4.2]], { h: 0.2 }); const P = []; for (let j = 0; j < 3; j++) for (let i = 0; i < 4; i++) P.push([-0.9 + i * 1.6, -1.35 + j * 1.35]); const cp = []; let hat = false, col = 0; const CC = [0xb06bff, 0xff7aa8, 0x3fd0c9, 0xffb02e];
    const mkHat = (s) => { const h = x.group({ parent: s.inner, y: 0.44 }); x.cyl(0.26, 0.26, 0.04, INK, { parent: h }); x.cyl(0.17, 0.17, 0.26, INK, { parent: h, y: 0.14 }); return h; }; const add = async () => { if (cp.length >= 12) return false; const [a, b] = P[cp.length]; const s = Kit.slime(x, { x: a, y: 1.6, z: b, s: 0.85, color: CC[col] }); s.own = false; if (hat) s.hat = mkHat(s); cp.push(s); x.click(s.g, () => x.run(async () => { s.own = true; x.setColor(s.b, C.gold); await Kit.hop(x, s.g, 0.4); x.caption("✍️ This one's gold now: an <b>override</b>. It keeps its own colour, but still gets everything else from the prefab."); })); await x.move(s.g, { y: 0.2 }, 0.25, { ease: "in" }); return true; };
    x.caption("One stamp, many slimes. The original is the <b>prefab</b>, the prints are <b>instances</b>."); x.btn("🖨️ Stamp three", async () => { let ok = true; for (let i = 0; i < 3 && ok; i++) ok = await add(); x.caption(ok ? `🖨️ ${cp.length} slimes. Nobody drew ${cp.length} slimes. (Tap one to colour only that one.)` : "The meadow is full. Now <b>change the original</b>!"); }, "green"); x.btn("🎨 Recolour the original", async () => { col = (col + 1) % 4; x.setColor(mas.b, CC[col]); await Kit.hop(x, stamp, 0.2); for (const s of cp) if (!s.own) { x.setColor(s.b, CC[col]); Kit.hop(x, s.g, 0.3); await x.wait(50); } x.caption(cp.length ? "🎨 Changed <b>once</b>, and all of them follow. (Except the gold ones, they have their own will.)" : "Original changed. Now stamp some!"); }, "blue"); x.btn("🎩 Hats for all", async () => { if (hat) return x.caption("They've all got one already. Very elegant."); hat = true; mas.hat = mkHat(mas); for (const s of cp) { s.hat = mkHat(s); Kit.pop(x, s.hat); await x.wait(50); } x.caption("🎩 One hat on the prefab = a hat on <b>everybody</b>."); }, "orange");
  });

  R("scripting", (x) => {
    Kit.set(x, 11.2, 5, [0, 4.7, 11.4, 1.4]); const mi = Kit.mika(x, { x: -4.6, z: 0.6, ry: 0.5, tag: "Mika: script" }), f = Kit.hopps(x, { x: 4.4, z: 0.3, s: 1 }); Kit.plate(x, 4.4, 0.3, 1.1, 0xb4f5c0); const m = x.group({ z: -0.2 }); x.box(3.2, 1.7, 1.2, 0x6d4fe0, { parent: m, y: 1 }); x.cone(0.45, 0.7, 0xffd21f, { parent: m, x: -1.9, y: 1.1, rz: Math.PI / 2, outline: false }); x.cone(0.45, 0.7, 0xffd21f, { parent: m, x: 1.9, y: 1.1, rz: Math.PI / 2, outline: false }); x.label("the translator (binding)", { parent: m, y: 2.3, size: 0.32 }); const sc = x.label("…", { parent: m, y: 1.1, z: 0.65, size: 0.3, bg: "#0d0a24", fg: "#a8ffcf" }), gs = [-0.9, 0.9].map((a) => Kit.gear(x, 0.3, C.pink, { parent: m, x: a, y: 0.5, z: 0.66 })); let sp = 0; x.tick((dt) => gs.forEach((g, i) => (g.w.rotation.z += dt * sp * (i ? -1 : 1))));
    const O = [["frog.jump()", "addForce(0, 9.2, 0)", async () => { await f.jump(1.3); }, "“Jump!” is one word for you. For the engine it's a <b>force, upwards, in C++</b>."], ["frog.size = 2", "scaleMatrix(2, 2, 2)", async () => { await x.scaleTo(f.g, 1.7, 0.4); await x.wait(500); await x.scaleTo(f.g, 1, 0.3); }, "You write “2”. The engine recalculates <b>4,000 corners</b>."], ["sound.play(\"boing\")", "mixer.queue(48000 Hz)", async () => { Kit.say(x, f.g, "🎵 boing", 700, { y: 1.9 }); await Kit.hop(x, f.g, 0.4); }, "One line. Behind it: 48,000 little numbers a second."]]; let i = 0;
    x.caption("Mika speaks “script”. The engine speaks “machine”. In between: a translator."); x.btn("📜 Give an order", async () => { const [a, b, fn, t] = O[i++ % 3]; mi.work(1); await Kit.send(x, a, [-4.4, 2.4, 0.8], [-1.7, 1.5, 0.2], 0.8, { size: 0.36, arc: 0.4 }); sp = 8; sc.setText(b); await x.wait(800); sp = 0; await Kit.flyKill(x, C.yellow, [1.8, 1.2, 0], [4.2, 1, 0.3], 0.35, 0.4); sc.setText("…"); await fn(); x.caption("📜 " + t); }, "green"); x.btn("🤯 Order it to think too much", async () => { mi.work(2); await Kit.send(x, "for 1,000,000 stars …", [-4.4, 2.4, 0.8], [-1.7, 1.5, 0.2], 0.8, { arc: 0.4 }); sp = 1; sc.setText("uff… please wait"); await Kit.shake(x, m, 0.1); await x.wait(900); sp = 0; sc.setText("…"); x.caption("🤯 A million little conversations across the border are slow. <b>Heavy maths belongs inside the engine</b>, decisions belong in the script."); }, "orange");
  });

  R("events", (x) => {
    Kit.set(x, 11, 5.2, [0, 5, 11.2, 1.3]); const s = Kit.star(x, { x: -3.6, y: 1.35, z: 0.2, r: 0.6 }), f = Kit.hopps(x, { x: -5, z: 1, s: 0.85, ry: 1.2 }); Kit.plate(x, -3.6, 0.2, 0.9, 0xffe777, "📣 sender"); const L = [["🔢 score", 1.2, -1.5, 0xb7dcff], ["🔊 sound", 3.6, -0.9, 0xffb3cf], ["✨ sparkles", 3.6, 0.9, 0xb4f5c0], ["🚪 door", 1.2, 1.6, 0xffd0a3]], it = L.map(([t, a, b, c]) => { const p = Kit.peg(x, c, { x: a, z: b, tag: t }); const ear = x.torus(0.2, 0.05, C.yellow, { x: a, y: 0.5, z: b + 0.4 }); const ln = x.line([[-2.7, 0.9, 0.2], [a - 0.4, 0.7, b]], x.isDark() ? 0xffe777 : 0x8a6fd8, { dashed: true }); return { p, ear, ln, on: true, n: 0, t, a, b }; }); let pts = 0;
    it.forEach((o) => x.click(o.p.g, () => x.run(async () => { o.on = !o.on; o.ear.visible = o.ln.visible = o.on; await Kit.hop(x, o.p.g, 0.3); x.caption(o.on ? `👂 <b>${o.t}</b> is listening again (subscribe).` : `🙉 <b>${o.t}</b> doesn't listen any more (unsubscribe). The star doesn't notice!`); }))); x.caption("The star doesn't know who's listening. Touch it!");
    const hit = async () => { await f.hop({ x: -3.9, z: 0.5 }, 0.4, 0.9); Kit.say(x, s.g, "I was collected!", 900, { y: 1.1 }); await Kit.getStar(x, s); const w = it.filter((o) => o.on); w.forEach((o) => Kit.flyKill(x, C.yellow, [-3.2, 1.2, 0.2], [o.a, 1, o.b], 0.45, 0.7)); await x.wait(450); await Promise.all(w.map((o) => Kit.hop(x, o.p.g, 0.5))); if (w[0] && it[0].on) { pts++; it[0].p.tag.setText("🔢 " + pts); } if (it[1].on) Kit.say(x, it[1].p.g, "pling!", 500, { y: 1.9 }); if (it[2].on) Kit.puff(x, [3.6, 1.6, 0.9], C.lime, 9); if (it[3].on) Kit.say(x, it[3].p.g, pts >= 3 ? "open!" : "not yet", 600, { y: 1.9 }); await x.wait(700); x.caption(`📣 One shout, <b>${w.length} listener${w.length === 1 ? "" : "s"}</b>. The star's code is one line: <code>emit("collected")</code>. (Tap a listener to switch it off.)`); await f.walk({ x: -5, z: 1 }, 1); f.g.rotation.y = 1.2; await Kit.backStar(x, s); }; x.click(s.g, () => x.run(hit)); x.btn("⭐ Touch the star", hit, "green"); let ex = null;
    x.btn("➕ A new listener", async () => { if (ex) return x.caption("The achievement is listening already."); const p = Kit.peg(x, 0xd9c2ff, { x: -0.6, z: -1.9, tag: "🏆 achievements" }); ex = { p, on: true, t: "🏆 achievements", a: -0.6, b: -1.9, ear: x.torus(0.2, 0.05, C.yellow, { x: -0.6, y: 0.5, z: -1.5 }), ln: x.line([[-2.7, 0.9, 0.2], [-1, 0.7, -1.9]], x.isDark() ? 0xffe777 : 0x8a6fd8, { dashed: true }) }; it.push(ex); await Kit.build(x, p); x.caption("🏆 Added without changing <b>a single line</b> of the star. That's the beauty of it."); }, "blue");
  });

  R("state-machines", (x) => {
    Kit.set(x, 11, 5.4, [0, 5.4, 11.2, 1]); const S = { idle: ["😴 idle", -3.4, -0.9, 0xb7dcff], run: ["🏃 run", 0, -0.9, 0xb4f5c0], jump: ["🦘 jump", 3.4, -0.9, 0xffe777], fall: ["🍂 fall", 1.8, 1.5, 0xffb3cf] }, T = [["idle", "run", "→ key"], ["run", "idle", "key released"], ["run", "jump", "space"], ["jump", "fall", "highest point"], ["fall", "idle", "floor!"]]; const R0 = {}; Object.entries(S).forEach(([k, [t, a, b, c]]) => { const p = x.cyl(1.15, 1.2, 0.14, c, { x: a, y: 0.07, z: b }); const l = x.label(t, { x: a, y: 0.25, z: b + 1.05, size: 0.34 }); R0[k] = { p, l, c }; });
    T.forEach(([a, b], i) => { const A = S[a], B = S[b], dx = B[1] - A[1], dz = B[2] - A[2], L = Math.hypot(dx, dz), o = i === 0 ? -0.3 : i === 1 ? 0.3 : 0; Kit.arrow(x, [A[1] + (dx / L) * 1.2, 0.2, A[2] + (dz / L) * 1.2 + o], [B[1] - (dx / L) * 1.2, 0.2, B[2] - (dz / L) * 1.2 + o], x.isDark() ? 0xffe777 : 0x8a6fd8, { r: 0.05 }); }); const f = Kit.hopps(x, { x: -3.4, y: 0.14, z: -0.9 }); let cur = "idle";
    const act = { idle: async () => { await x.scaleTo(f.inner, { x: 1.06, y: 0.9, z: 1.06 }, 0.3); await x.scaleTo(f.inner, 1, 0.3); }, run: async () => { f.g.rotation.y = 1.35; for (let i = 0; i < 4; i++) await Kit.hop(x, f.inner, 0.15); f.g.rotation.y = 0; }, jump: () => f.jump(1.4), fall: async () => { await Kit.shake(x, f.g, 0.1); } }; const glow = () => Object.entries(R0).forEach(([k, r]) => { x.setColor(r.p, k === cur ? 0xffffff : r.c); r.p.scale.setScalar(k === cur ? 1.06 : 1); }); glow();
    const go = async (to) => { const t = T.find((q) => q[0] === cur && q[1] === to); if (!t) { await Kit.shake(x, f.g, 0.15); Kit.say(x, f.g, "no door there!", 900, { y: 2 }); x.caption(`🚫 From <b>${S[cur][0]}</b> there's no door to <b>${S[to][0]}</b>. That's why he can't jump in mid-air.`); return; } x.caption(`🚪 <b>${t[2]}</b>: ${S[cur][0]} → ${S[to][0]}`); cur = to; await f.hop({ x: S[to][1], z: S[to][2] }, 0.5, 0.8); f.g.rotation.y = 0; glow(); await act[to](); };
    x.caption("Four rooms, one frog. He can only be in <b>one</b> at a time. Tap a room!"); Object.keys(S).forEach((k) => x.click(R0[k].p, () => x.run(() => go(k)))); x.btn("▶ key", () => go("run"), "green"); x.btn("🦘 space", () => go("jump"), "orange"); x.btn("⏱️ time passes", async () => { const n = { jump: "fall", fall: "idle", run: "idle" }[cur]; if (n) await go(n); else x.caption("😴 Nothing happens. “Idle” waits for a key."); }, "blue");
  });
})();
