/* =========================================================
   3D scenes (1/4): shared builders + hero + parts 1-2 (welcome, chip)
   Each scene: Kit.register("<chapter-id>", (x) => { ... }), see kit.js for the x API.
   The builders live on Kit and are used by scenes-2/3/4 too:
   characters Kit.hazel / rex / glitch / chip / peg, electronics Kit.led / lamp / pcb / wire / battery / button / part / toggle,
   Kit.sheet (paper), Kit.screen (terminal), Kit.gear, Kit.blk, Kit.row, Kit.say (speech bubble), Kit.send (a flying label).
   ========================================================= */
(function () {
  const C = Kit.C;
  const R = Kit.register;
  const INK = 0x24213a;

  /* ---------- small helpers ---------- */
  Kit.ground = (x, w, d, o = {}) => {
    x.box(w + 0.4, 0.26, d + 0.4, x.isDark() ? 0x0c2f2a : 0xcfa15c, { y: -0.3, ...o });
    return x.box(w, 0.3, d, x.isDark() ? 0x17463d : o.color ?? C.cream, { y: -0.15, ...o });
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
  /** little animals: hedgehog (Hazel) and dog (Rex) */
  Kit.animal = function (x, kind, o = {}) {
    const dog = kind === "dog", col = dog ? 0xe09a45 : 0x8a5a3b, pale = dog ? 0xfff0d2 : 0xf6d9b0;
    const g = x.group({ x: o.x, y: o.y, z: o.z, s: o.s, ry: o.ry, parent: o.parent }), inner = x.group({ parent: g });
    [-0.15, 0.15].forEach((fx) => { x.ball(0.12, dog ? pale : 0xe0b27e, { parent: inner, x: fx, y: 0.07, z: 0.12 }).scale.set(1, 0.6, 1.4); });
    x.ball(0.38, dog ? col : 0x6b432b, { parent: inner, y: 0.45, z: dog ? 0 : -0.05 }).scale.set(1.04, 1.1, 0.95);
    x.ball(0.29, pale, { parent: inner, y: 0.42, z: 0.14 }).scale.set(0.95, 1.12, 0.85);
    const arms = [-1, 1].map((sd) => { const a = x.group({ parent: inner, x: sd * 0.33, y: 0.62, rz: sd * 0.5 }); x.ball(0.1, dog ? col : 0xe0b27e, { parent: a, y: -0.14 }).scale.set(0.9, 2, 0.9); return a; });
    const head = x.ball(0.32, dog ? col : pale, { parent: inner, y: 1.06, z: dog ? 0.04 : 0.05 });
    [-0.12, 0.12].forEach((ex) => { x.ball(0.055, 0x1b1726, { parent: head, x: ex, y: 0.05, z: 0.28 }); x.ball(0.018, 0xffffff, { parent: head, x: ex + 0.02, y: 0.075, z: 0.33 }); });
    [-0.2, 0.2].forEach((ex) => x.ball(0.055, 0xff8fa8, { parent: head, x: ex, y: -0.08, z: 0.23 }));
    let tail = null;
    if (dog) {
      x.ball(0.16, pale, { parent: head, y: -0.1, z: 0.25 }).scale.set(1.1, 0.8, 1); x.ball(0.06, 0x1b1726, { parent: head, y: -0.04, z: 0.41 });
      [-1, 1].forEach((s) => { x.ball(0.14, 0x9a5f28, { parent: head, x: s * 0.31, y: 0.04, z: -0.02 }).scale.set(0.5, 1.5, 0.8); });
      x.torus(0.25, 0.05, C.red, { parent: inner, y: 0.8, rx: Math.PI / 2 }); x.ball(0.065, C.gold, { parent: inner, y: 0.74, z: 0.28 });
      tail = x.group({ parent: inner, y: 0.3, z: -0.32 }); x.ball(0.07, col, { parent: tail, y: 0.16, z: -0.08 }).scale.set(1, 2.6, 1);
    } else {
      x.cone(0.13, 0.28, pale, { parent: head, y: -0.04, z: 0.32, rx: Math.PI / 2, outline: false, seg: 14 }); x.ball(0.06, 0x1b1726, { parent: head, y: -0.04, z: 0.47 });
      [-1, 1].forEach((s) => x.ball(0.1, 0xe0b27e, { parent: head, x: s * 0.24, y: 0.22, z: 0.02 }));
      const sp = (p, y0, r, n, rows) => { for (let k = 0; k < rows; k++) for (let i = 0; i < n; i++) { const a = Math.PI + (i / (n - 1)) * Math.PI, e = 0.1 + k * 0.42, dx = Math.cos(a) * Math.cos(e), dz = Math.sin(a) * Math.cos(e), dy = Math.sin(e); const c = x.cone(0.075, 0.3, k % 2 ? 0x8a5a3b : 0x5d3a24, { parent: p, x: dx * r, y: y0 + dy * r, z: dz * r - 0.04, outline: false, seg: 6 }); c.quaternion.setFromUnitVectors(new x.T.Vector3(0, 1, 0), new x.T.Vector3(dx, dy + 0.15, dz).normalize()); } };
      sp(head, 0.02, 0.33, 7, 4); sp(inner, 0.42, 0.4, 7, 3);
    }
    const tag = o.tag ? x.label(o.tag, { parent: g, y: o.ty || 1.85, size: o.ts || 0.32, bg: o.bg || "#fffaf0" }) : null, ph = Math.random() * 6;
    const r = { g, inner, head, tag, arms, kind, asleep: false };
    x.tick((dt, t) => { if (r.asleep) { inner.scale.y = 0.94 + Math.sin(t * 1.6) * 0.03; return; } inner.scale.y = 1; inner.position.y = Math.abs(Math.sin(t * 2.1 + ph)) * 0.05; arms[0].rotation.x = Math.sin(t * 2.1 + ph) * 0.25; arms[1].rotation.x = -Math.sin(t * 2.1 + ph) * 0.25; if (tail) tail.rotation.z = Math.sin(t * 9 + ph) * 0.5; });
    r.work = async (n = 2) => { for (let i = 0; i < n; i++) { await x.anim(0.15, (k) => { arms[0].rotation.x = arms[1].rotation.x = -1.6 * k; }); await x.anim(0.15, (k) => { arms[0].rotation.x = arms[1].rotation.x = -1.6 * (1 - k); }); } };
    return r;
  };
  Kit.hazel = (x, o) => Kit.animal(x, "hedgehog", o);
  Kit.rex = (x, o) => { const r = Kit.animal(x, "dog", o); r.woof = async (t = "WOOF!") => { Kit.say(x, r.g, t, 700); await Kit.hop(x, r.g, 0.5); await Kit.hop(x, r.g, 0.3); }; return r; };
  /** Glitch, the bug: six legs, mad eyes, always trembling */
  Kit.glitch = function (x, o = {}) {
    const g = x.group({ x: o.x, y: o.y, z: o.z, s: o.s, ry: o.ry, parent: o.parent }), inner = x.group({ parent: g }), col = o.color ?? 0xc22f86;
    x.ball(0.34, col, { parent: inner, y: 0.42, z: -0.12 }).scale.set(1, 0.85, 1.15); x.box(0.03, 0.03, 0.6, INK, { parent: inner, y: 0.7, z: -0.15, outline: false });
    [[-0.16, -0.2], [0.16, -0.1], [-0.1, -0.4], [0.14, -0.42]].forEach(([a, b]) => x.ball(0.07, 0x3b1245, { parent: inner, x: a, y: 0.65, z: b }));
    const head = x.ball(0.23, 0x3b1245, { parent: inner, y: 0.48, z: 0.3 });
    [-1, 1].forEach((s) => { x.ball(0.1, 0xf2ff5e, { parent: head, x: s * 0.1, y: 0.07, z: 0.17 }); x.ball(0.04, 0x1b1726, { parent: head, x: s * 0.09, y: 0.06, z: 0.26 }); x.tube([[s * 0.08, 0.18, 0.05], [s * 0.18, 0.4, 0.1], [s * 0.3, 0.42, 0.2]], 0.02, 0x3b1245, { parent: head }); x.ball(0.04, C.lime, { parent: head, x: s * 0.3, y: 0.42, z: 0.2 }); });
    const legs = []; [-1, 1].forEach((s) => [-0.3, 0, 0.22].forEach((z) => { const l = x.group({ parent: inner, x: s * 0.26, y: 0.36, z }); x.tube([[0, 0, 0], [s * 0.22, 0.1, 0], [s * 0.32, -0.34, 0.03]], 0.03, 0x3b1245, { parent: l }); legs.push(l); }));
    const tag = o.tag ? x.label(o.tag, { parent: g, y: 1.35, size: 0.32, bg: "#ffbfda" }) : null, ph = Math.random() * 5;
    x.tick((dt, t) => { legs.forEach((l, i) => (l.rotation.y = Math.sin(t * 14 + i * 2) * 0.22)); inner.rotation.z = Math.sin(t * 11 + ph) * 0.04; inner.position.y = Math.abs(Math.sin(t * 5 + ph)) * 0.05; });
    return { g, inner, head, tag };
  };
  /** Chip: a black square with silver legs and a screen face. o.flat lays it on a board, face up */
  Kit.chip = function (x, o = {}) {
    const g = x.group({ x: o.x, y: o.y ?? 0.75, z: o.z, s: o.s, ry: o.ry, rx: o.flat ? -Math.PI / 2 + 0.0001 : 0, parent: o.parent }), w = o.w || 1.1, n = o.n || 4, body = x.group({ parent: g });
    const b = x.box(w, w, 0.28, o.color ?? 0x22332f, { parent: body }); x.ball(0.05, 0x9fb5ae, { parent: body, x: -w / 2 + 0.14, y: w / 2 - 0.14, z: 0.14 });
    for (let i = 0; i < n; i++) { const p = -w / 2 + (w / n) * (i + 0.5); [-1, 1].forEach((s) => { x.box(0.16, 0.1, 0.08, C.steel, { parent: body, x: s * (w / 2 + 0.08), y: p, outline: false }); x.box(0.1, 0.16, 0.08, C.steel, { parent: body, x: p, y: s * (w / 2 + 0.08), outline: false }); }); }
    const eyes = [-1, 1].map((s) => x.ball(0.08, 0x7dffc8, { parent: body, x: s * w * 0.19, y: 0.09, z: 0.15 }));
    const mouth = x.mesh(new x.T.TorusGeometry(0.13, 0.025, 6, 14, Math.PI), 0x7dffc8, { parent: body, y: -0.1, z: 0.15, rz: Math.PI, outline: false });
    const lab = o.name ? x.label(o.name, { parent: g, y: o.ly ?? w / 2 + 0.45, size: o.ls || 0.32, bg: o.bg || "#b4f5c0" }) : null, ph = Math.random() * 6;
    const r = { g, b, body, eyes, mouth, lab, asleep: false, mood(m) { const c = m === "bad" ? 0xff6b78 : m === "hot" ? C.orange : 0x7dffc8; [...eyes, mouth].forEach((e) => x.setColor(e, c)); mouth.rotation.z = m === "bad" ? 0 : Math.PI; mouth.position.y = m === "bad" ? -0.22 : -0.1; }, work: async (k = 2) => { for (let i = 0; i < k; i++) { await x.spin(body, { z: 0.14 }, 0.09); await x.spin(body, { z: -0.14 }, 0.09); } await x.spin(body, { z: 0 }, 0.08); } };
    x.tick((dt, t) => { const k = r.asleep ? 0.12 : (t + ph) % 3.1 < 0.12 ? 0.1 : 1; eyes.forEach((e) => (e.scale.y = k)); });
    return r;
  };
  /** a little round person */
  Kit.peg = function (x, color, o = {}) {
    const g = x.group({ x: o.x, y: o.y, z: o.z, s: o.s, ry: o.ry, parent: o.parent }), i = x.group({ parent: g });
    const b = x.cyl(0.16, 0.3, 0.7, color, { parent: i, y: 0.35 }); x.ball(0.23, o.skin ?? 0xffd9b0, { parent: i, y: 0.88 });
    [-0.08, 0.08].forEach((e) => x.ball(0.035, 0x1b1726, { parent: i, x: e, y: 0.91, z: 0.2 })); const ph = Math.random() * 6;
    const tag = o.tag ? x.label(o.tag, { parent: g, y: o.ty || 1.42, size: o.ts || 0.3, bg: o.bg || "#fffaf0" }) : null;
    x.tick((dt, t) => { i.position.y = Math.abs(Math.sin(t * 2.4 + ph)) * 0.04; }); return { g, b, tag };
  };

  /* ---------- electronics ---------- */
  /** an LED on two legs. set(0…1) lights it */
  Kit.led = function (x, color, o = {}) {
    const g = x.group({ x: o.x, y: o.y || 0, z: o.z, s: o.s, parent: o.parent }), off = 0x8d9a96;
    [-0.09, 0.09].forEach((l) => x.cyl(0.025, 0.025, 0.42, C.steel, { parent: g, x: l, y: 0.21, outline: false }));
    x.cyl(0.25, 0.25, 0.09, color, { parent: g, y: 0.44 }); const b = x.cyl(0.21, 0.21, 0.26, off, { parent: g, y: 0.6, outline: false }), d = x.ball(0.21, off, { parent: g, y: 0.73 });
    const halo = x.ball(0.55, color, { parent: g, y: 0.7, opacity: 0.001 }); halo.visible = false;
    const lab = o.name ? x.label(o.name, { parent: g, y: o.ly ?? -0.02, z: 0.45, size: o.ls || 0.28, bg: o.bg || "#fffaf0" }) : null, a = new x.T.Color(off), c = new x.T.Color(color);
    const r = { g, v: 0, lab, set(v) { r.v = +v; [b, d].forEach((m) => m.material.color.copy(a).lerp(c, r.v)); halo.visible = r.v > 0.02; halo.material.opacity = 0.32 * r.v; halo.scale.setScalar(0.7 + 0.45 * r.v); } };
    return r;
  };
  /** Lumi the night light: a jar lamp with a face. set(0…1, colour) */
  Kit.lamp = function (x, o = {}) {
    const g = x.group({ x: o.x, y: o.y || 0, z: o.z, s: o.s, ry: o.ry, parent: o.parent }), off = new x.T.Color(0x2b5a50), on = new x.T.Color(o.color ?? 0xffcf5e);
    x.cyl(0.5, 0.58, 0.2, 0xd98a3a, { parent: g, y: 0.1 }); const jar = x.cyl(0.44, 0.44, 0.86, 0x2b5a50, { parent: g, y: 0.63, outline: false }); const top = x.ball(0.44, 0x2b5a50, { parent: g, y: 1.06 }); top.scale.y = 0.5;
    x.cyl(0.24, 0.3, 0.14, 0xd98a3a, { parent: g, y: 1.3 }); x.mesh(new x.T.TorusGeometry(0.24, 0.035, 8, 20, Math.PI), 0xe7d3a0, { parent: g, y: 1.36, outline: false });
    const eyes = [-0.15, 0.15].map((e) => x.ball(0.06, 0x12302b, { parent: g, x: e, y: 0.78, z: 0.41 })); x.mesh(new x.T.TorusGeometry(0.11, 0.022, 6, 12, Math.PI), 0x12302b, { parent: g, y: 0.62, z: 0.43, rz: Math.PI, outline: false });
    const halo = x.ball(1.0, 0xffe9a0, { parent: g, y: 0.75, opacity: 0.001 }); halo.visible = false;
    const tag = o.tag ? x.label(o.tag, { parent: g, y: o.ty || 2.0, size: 0.34, bg: o.bg || "#ffe777" }) : null, ph = Math.random() * 6;
    const r = { g, tag, v: 0, set(v, col) { r.v = v; if (col !== undefined) { on.setHex(col); halo.material.color.setHex(col); } [jar, top].forEach((m) => m.material.color.copy(off).lerp(on, v)); halo.visible = v > 0.02; halo.material.opacity = 0.34 * v; halo.scale.setScalar(0.75 + 0.45 * v); }, fade: (to, d = 0.5) => { const a = r.v; return x.anim(d, (k) => r.set(a + (to - a) * k)); } };
    x.tick((dt, t) => { const k = r.asleep || (t + ph) % 3.6 < 0.12 ? 0.12 : 1; eyes.forEach((e) => (e.scale.y = k)); });
    return r;
  };
  /** a circuit board lying on the floor (top at y = 0.12), with copper traces */
  Kit.pcb = function (x, w, d, o = {}) {
    const g = x.group({ x: o.x, y: o.y || 0, z: o.z, ry: o.ry, s: o.s, parent: o.parent });
    const b = x.box(w, 0.12, d, o.color ?? 0x0f8a68, { parent: g, y: 0.06 });
    if (o.traces !== false) for (let i = 0; i < 5; i++) { const z = -d / 2 + (d / 5) * (i + 0.5), a = -w / 2 + 0.2 + ((i * 37) % 10) / 10 * (w * 0.3), e = w / 2 - 0.2 - ((i * 53) % 10) / 10 * (w * 0.3); x.box(e - a, 0.012, 0.045, 0xffc879, { parent: g, x: (a + e) / 2, y: 0.127, z, outline: false }); [a, e].forEach((p) => x.cyl(0.07, 0.07, 0.02, 0xffc879, { parent: g, x: p, y: 0.128, z, outline: false, seg: 12 })); }
    [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([a, c]) => x.cyl(0.09, 0.09, 0.02, 0xfffaf0, { parent: g, x: a * (w / 2 - 0.18), y: 0.13, z: c * (d / 2 - 0.18), outline: false, seg: 14 }));
    return { g, b };
  };
  /** a wire from a to b; pulse() sends a glowing dot along it */
  Kit.wire = function (x, a, b, color = C.red, o = {}) {
    const s = o.sag ?? 0.35, m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + s, (a[2] + b[2]) / 2], cv = new x.T.CatmullRomCurve3([a, m, b].map((p) => new x.T.Vector3(...p)));
    const t = x.tube([a, m, b], o.r || 0.045, color, { parent: o.parent });
    return { t, pulse: async (c = C.yellow, d = 0.5, back = false) => { const p = x.ball(0.13, c, { parent: o.parent, x: a[0], y: a[1], z: a[2] }); await x.anim(d, (k) => p.position.copy(cv.getPoint(back ? 1 - k : k)), { ease: "lin" }); Kit.kill(p); } };
  };
  Kit.battery = function (x, o = {}) {
    const g = x.group({ x: o.x, y: o.y || 0, z: o.z, s: o.s, parent: o.parent }), H = 1.3; x.cyl(0.36, 0.36, H, 0x2b3b37, { parent: g, y: H / 2, opacity: 0.35 }); x.cyl(0.15, 0.15, 0.12, C.steel, { parent: g, y: H + 0.06 });
    const f = x.cyl(0.31, 0.31, H - 0.1, C.green, { parent: g, y: H / 2, outline: false }); const lab = o.name ? x.label(o.name, { parent: g, y: H + 0.45, size: 0.3, bg: "#fffaf0" }) : null;
    const r = { g, lab, v: 1, set(v) { r.v = Math.max(0.02, v); f.scale.y = r.v; f.position.y = 0.05 + (H - 0.1) * r.v / 2; x.setColor(f, v > 0.5 ? C.green : v > 0.2 ? C.yellow : C.red); } }; return r;
  };
  Kit.button = function (x, color, o = {}) {
    const g = x.group({ x: o.x, y: o.y || 0, z: o.z, s: o.s, parent: o.parent }); x.box(0.8, 0.22, 0.8, 0x2b3b37, { parent: g, y: 0.11 }); const c = x.cyl(0.27, 0.27, 0.24, color ?? C.red, { parent: g, y: 0.33 });
    const lab = o.name ? x.label(o.name, { parent: g, y: 0.85, size: o.ls || 0.3, bg: "#fffaf0" }) : null;
    return { g, c, lab, down: () => x.move(c, { y: 0.22 }, 0.08), up: () => x.move(c, { y: 0.33 }, 0.1), press: async () => { await x.move(c, { y: 0.22 }, 0.08); await x.wait(120); await x.move(c, { y: 0.33 }, 0.1); } };
  };
  /** small parts on a board: "res" | "cap" | "xtal" | "usb" | "ant" | "ic" | "sensor" */
  Kit.part = function (x, type, o = {}) {
    const g = x.group({ x: o.x, y: o.y || 0, z: o.z, ry: o.ry, s: o.s, parent: o.parent }), P = { parent: g };
    if (type === "res") { x.cyl(0.11, 0.11, 0.5, 0xe8c48e, { ...P, y: 0.16, rz: Math.PI / 2 }); [C.red, C.brown, C.gold].forEach((c, i) => x.cyl(0.117, 0.117, 0.06, c, { ...P, x: -0.13 + i * 0.13, y: 0.16, rz: Math.PI / 2, outline: false })); [-1, 1].forEach((s) => x.box(0.2, 0.03, 0.03, C.steel, { ...P, x: s * 0.33, y: 0.15, outline: false })); }
    else if (type === "cap") { x.cyl(0.19, 0.19, 0.46, o.color ?? 0x3f7bff, { ...P, y: 0.25 }); x.cyl(0.17, 0.17, 0.03, C.steel, { ...P, y: 0.49 }); }
    else if (type === "xtal") { x.box(0.52, 0.3, 0.24, 0xd7dfe4, { ...P, y: 0.2 }); x.label("8 MHz", { ...P, y: 0.2, z: 0.15, size: 0.16, bg: "none" }); }
    else if (type === "usb") { x.box(0.5, 0.2, 0.42, 0xd7dfe4, { ...P, y: 0.14 }); x.box(0.36, 0.09, 0.02, 0x2b3b37, { ...P, y: 0.14, z: 0.22, outline: false }); }
    else if (type === "ant") { x.cyl(0.035, 0.05, 0.9, 0x2b3b37, { ...P, y: 0.45 }); x.ball(0.07, C.red, { ...P, y: 0.92 }); }
    else if (type === "sensor") { x.box(0.5, 0.16, 0.5, 0x7d3cf8, { ...P, y: 0.1 }); x.ball(0.15, 0xdff6ff, { ...P, y: 0.2 }); }
    else { x.box(o.w || 0.62, 0.16, o.d || 0.5, 0x22332f, { ...P, y: 0.12 }); for (let i = 0; i < 4; i++) [-1, 1].forEach((s) => x.box(0.06, 0.05, 0.1, C.steel, { ...P, x: -0.22 + i * 0.15, y: 0.06, z: s * ((o.d || 0.5) / 2 + 0.04), outline: false })); }
    const lab = o.name ? x.label(o.name, { ...P, y: o.ly || 0.75, size: o.ls || 0.27, bg: o.bg || "#fffaf0" }) : null; return { g, lab };
  };
  /** a big lever switch. set(true) flips it up */
  Kit.toggle = function (x, o = {}) {
    const g = x.group({ x: o.x, y: o.y || 0, z: o.z, s: o.s, parent: o.parent }); const p = x.box(0.62, 1.0, 0.2, 0x2b3b37, { parent: g, y: 0.55 }), lv = x.group({ parent: g, y: 0.55, z: 0.1, rx: 0.6 });
    const k = x.box(0.22, 0.5, 0.2, 0xa5b5af, { parent: lv, z: 0.1 }), num = o.num !== false ? x.label("0", { parent: g, y: 1.36, size: 0.4, bg: "#fffaf0" }) : null, lab = o.name ? x.label(o.name, { parent: g, y: -0.02, z: 0.4, size: o.ls || 0.28, bg: o.bg || "#b7dcff" }) : null;
    const r = { g, on: false, num, lab, set: async (v, d = 0.14) => { r.on = !!v; x.setColor(k, v ? C.lime : 0xa5b5af); if (num) num.setText(v ? "1" : "0"); await x.spin(lv, { x: v ? -0.6 : 0.6 }, d); } }; x.click(g, () => o.fn && o.fn(r)); return r;
  };
  Kit.gear = function (x, r, color, o = {}) {
    const g = x.group({ x: o.x, y: o.y, z: o.z, parent: o.parent }), n = o.n || Math.round(r * 12), w = x.group({ parent: g }); x.cyl(r, r, 0.24, color, { parent: w, rx: Math.PI / 2 }); x.cyl(r * 0.25, r * 0.25, 0.3, INK, { parent: w, rx: Math.PI / 2, outline: false });
    for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2; x.box(0.2, 0.2, 0.24, color, { parent: w, x: Math.cos(a) * (r + 0.07), y: Math.sin(a) * (r + 0.07), rz: a }); } x.ball(0.09, 0xfffaf0, { parent: w, x: r * 0.65, z: 0.14 });
    const lab = o.name ? x.label(o.name, { parent: g, y: o.ly ?? -r - 0.45, z: 0.2, size: o.ls || 0.3, bg: o.bg || "#fffaf0" }) : null; return { g, w, lab, n };
  };
  /** a dark terminal screen on a foot */
  Kit.screen = function (x, lines, o = {}) {
    const w = o.w || 3, h = o.h || 0.38 * lines.length + 0.36, g = x.group({ x: o.x, y: o.y ?? h / 2 + 0.35, z: o.z, ry: o.ry, s: o.s, parent: o.parent }); x.box(w + 0.16, h + 0.16, 0.12, 0x2b3b37, { parent: g }); x.box(w, h, 0.04, 0x04140f, { parent: g, z: 0.06, outline: false }); if (o.foot !== false) x.cyl(0.08, 0.28, 0.4, 0x2b3b37, { parent: g, y: -h / 2 - 0.22 });
    const ls = lines.map((t, i) => x.label(t || " ", { parent: g, y: h / 2 - 0.36 - i * 0.38, z: 0.12, size: o.ls || 0.29, bg: "none", fg: o.fg || "#a8ffcf" })); return { g, ls, set: (i, t) => ls[i].setText(t || " ") };
  };
  Kit.cloud = function (x, o = {}) { const g = x.group({ x: o.x, y: o.y, z: o.z, s: o.s, parent: o.parent }); [[0, 0, 0.5], [-0.5, -0.1, 0.36], [0.5, -0.1, 0.38], [0.2, 0.22, 0.36], [-0.25, 0.18, 0.34]].forEach(([a, b, r]) => x.ball(r, o.color ?? 0xffffff, { parent: g, x: a, y: b })); const lab = o.name ? x.label(o.name, { parent: g, y: 0.95, size: 0.32, bg: "#b7dcff" }) : null; return { g, lab }; };
  /** keep a value between two ends */
  Kit.cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));

  /* ---------- papers and puffs ---------- */
  /** a sheet of paper with lines of text. lines = short texts */
  Kit.sheet = function (x, lines, o = {}) {
    const w = o.w || 1.9, h = o.h || 0.36 * lines.length + 0.34, g = x.group({ x: o.x, y: o.y ?? h / 2 + 0.2, z: o.z, ry: o.ry, rx: o.rx ?? -0.08, s: o.s, parent: o.parent });
    const b = x.box(w, h, 0.07, o.color ?? 0x0c7a5c, { parent: g });
    x.box(w - 0.14, h - 0.14, 0.02, o.in ?? 0x0f8f6c, { parent: g, z: 0.035, outline: false });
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
  Kit.set = (x, w = 10.6, d = 5.4, cam = [0, 4.6, 11.2, 1.15], floor = true) => { x.cam(...cam); x.fit = w; if (floor) Kit.ground(x, w - 0.2, d); };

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
    x.cam(0, 4.6, 12.4, 1.35); x.fit = 11.6; x.sway = 0.12; Kit.ground(x, 11.4, 5.2);
    Kit.pcb(x, 4.6, 2.6, { x: 0.1, z: -0.3 });
    const chip = Kit.chip(x, { x: -0.3, y: 0.92, z: -0.3, s: 1.15, name: "Chip" });
    Kit.part(x, "cap", { x: 1.3, y: 0.12, z: 0.5 }); Kit.part(x, "res", { x: 0.4, y: 0.12, z: 0.75 }); Kit.part(x, "xtal", { x: -1.6, y: 0.12, z: 0.5 });
    const lamp = Kit.lamp(x, { x: 3.7, z: 0.2, s: 1.35, tag: "Lumi" }), w = Kit.wire(x, [0.5, 0.9, -0.2], [3.1, 0.3, 0.1], C.orange, { sag: 0.5 });
    const hz = Kit.hazel(x, { x: -3.9, z: 0.9, ry: 0.5, s: 1.15, tag: "Hazel" }), rex = Kit.rex(x, { x: -2.5, z: 1.7, ry: 0.4, s: 0.85, tag: "Rex" });
    let has = false, gl = null;
    const wake = async () => { await chip.work(1); await w.pulse(); lamp.asleep = false; await lamp.fade(1, 0.5); };
    lamp.asleep = true; chip.asleep = true;
    x.caption("Everything is soldered, and nothing happens. Something's missing: <b>the firmware</b>.");
    x.btn("📜 Give it firmware", async () => {
      if (has) { x.caption("It has some already. Pull the plug: it's still there afterwards!"); return Kit.hop(x, lamp.g, 0.3); }
      await hz.work(1); await Kit.send(x, "📜 if dark → shine", [-3.6, 2.4, 1], [-0.3, 1.6, 0], 0.9); chip.asleep = false; has = true; await wake(); x.caption("💡 One little text, and the lamp knows what to do. <b>That's firmware.</b>");
    }, "green");
    x.btn("🔌 Off and on", async () => { chip.asleep = lamp.asleep = true; await lamp.fade(0, 0.2); x.caption("🌑 No power…"); await x.wait(700); if (!has) { x.caption("🔌 Power's back. But without firmware: <b>nothing</b>."); return; } chip.asleep = false; await wake(); x.caption("🔌 Back again, at once. The instructions were <b>still inside</b>: firmware survives without power."); }, "blue");
    x.btn("🐛 Glitch!", async () => {
      if (!has) { x.caption("🐛 “Boring. There's no program here I could break.”"); return; }
      gl = Kit.glitch(x, { x: 5, y: 2.4, z: 1.4, s: 0.9 }); await x.move(gl.g, { x: 0.8, y: 0.2, z: 1.3 }, 0.6); chip.mood("bad"); x.caption("🐛 Glitch has got into it. The chip is hanging!"); for (let i = 0; i < 3; i++) { lamp.set(0.2); await x.wait(90); lamp.set(1); await x.wait(90); } lamp.set(0.15);
      await rex.woof("WOOF! Reset!"); chip.asleep = true; lamp.set(0); Kit.boom(x, gl, C.pink); await x.wait(300); chip.mood("ok"); chip.asleep = false; await wake(); x.caption("🐶 Rex the <b>watchdog</b> noticed and restarted everything. One second, and all's well.");
    }, "orange");
  });

  /* ================= PART 1 ================= */
  R("what-is", (x) => {
    Kit.set(x, 10.4); const a = Kit.lamp(x, { x: -2.6, z: 0, s: 1.4, tag: "without firmware", ty: 2.1 }), b = Kit.lamp(x, { x: 2.6, z: 0, s: 1.4, tag: "with firmware", ty: 2.1, bg: "#b4f5c0" }); a.asleep = true; b.set(0.15);
    const ba = Kit.button(x, C.red, { x: -2.6, z: 1.7, s: 0.8 }), bb = Kit.button(x, C.red, { x: 2.6, z: 1.7, s: 0.8 }); let m = 0; const COL = [0xffcf5e, 0xff7ab8, 0x7fd0ff, 0x9bff8a];
    x.caption("Same glass, same wires, same parts. Only one of them has <b>instructions</b> inside.");
    const both = async () => { await Promise.all([ba.press(), bb.press()]); m = (m + 1) % 4; };
    x.btn("👆 Press both buttons", async () => { await both(); Kit.say(x, a.g, "…", 900, { y: 1.8 }); b.set(0.2, COL[m]); await b.fade(1, 0.4); x.caption(m % 2 ? "Left: the button closes a contact, and nobody cares. Right: “Ah, a press! That means: <b>next colour</b>.”" : "The button itself can't do anything. The firmware gives it a <b>meaning</b>."); }, "green");
    x.btn("📜 New version for Lumi", async () => { await Kit.send(x, "📦 version 2: disco!", [5, 3.4, 1], [2.6, 1.4, 0.4], 0.8); for (let i = 0; i < 8; i++) { b.set(1, COL[i % 4]); await x.wait(130); } x.caption("📦 Nobody touched a screwdriver. <b>New instructions, new abilities.</b>"); }, "blue");
    x.btn("🔧 Firmware for the left one", async () => { a.asleep = false; await Kit.send(x, "📜", [-5, 3, 1], [-2.6, 1.4, 0.4], 0.7, { size: 0.6 }); await a.fade(1, 0.5); x.caption("And now she's awake, too. 🎉 It was never broken. It just <b>didn't know anything</b>."); }, "orange");
  });

  R("everywhere", (x) => {
    Kit.set(x, 11.4, 5.6, [0, 5.6, 11.6, 0.9]); const T = [
      ["🧺 washing machine", -4.4, -1.1, 3, "Water, temperature, motor, and the time that's left"], ["📺 TV", -2.2, -1.5, 8, "A whole Linux computer, plus small chips for sound, picture and remote"], ["🪥 toothbrush", 0, -1.2, 1, "Counts two minutes, notices when you press too hard"], ["🧊 fridge", 2, -1.5, 3, "Temperature, defrosting, door alarm"], ["🎮 controller", -3.4, 1.2, 2, "Reads 16 buttons a thousand times a second"], ["🚪 doorbell", -1, 1.5, 4, "Camera, Wi-Fi, microphone"], ["🚗 car", 3.7, 1, 90, "Engine, brakes, airbag, windows… each has its own box"]]; let sum = 0, n = 0;
    const s = Kit.screen(x, ["chips found: 0"], { x: 4.4, z: -1.7, w: 2.3, y: 1.2, ry: -0.3 });
    const mk = [(g) => { x.box(1.1, 1.3, 1, 0xf4f7ff, { parent: g, y: 0.65 }); x.torus(0.34, 0.07, C.blue, { parent: g, y: 0.65, z: 0.52 }); }, (g) => { x.box(1.7, 1, 0.12, 0x2b3b37, { parent: g, y: 1 }); x.box(1.5, 0.8, 0.03, 0x4fa8ff, { parent: g, y: 1, z: 0.07, outline: false }); x.box(0.6, 0.45, 0.3, 0x2b3b37, { parent: g, y: 0.23 }); }, (g) => { x.cyl(0.12, 0.14, 1, C.teal, { parent: g, y: 0.5 }); x.box(0.16, 0.3, 0.2, 0xffffff, { parent: g, y: 1.2 }); x.box(0.14, 0.28, 0.1, C.sky, { parent: g, y: 1.2, z: 0.14 }); }, (g) => { x.box(1, 1.9, 0.9, 0xc8f0ff, { parent: g, y: 0.95 }); x.box(0.06, 0.5, 0.08, 0x2b3b37, { parent: g, x: -0.36, y: 1.1, z: 0.47 }); }, (g) => { x.box(1.1, 0.3, 0.6, C.purple, { parent: g, y: 0.25 }); [-0.55, 0.55].forEach((a) => x.ball(0.28, C.purple, { parent: g, x: a, y: 0.22, z: 0.14 })); [C.red, C.yellow, C.green].forEach((c, i) => x.ball(0.07, c, { parent: g, x: 0.2 + i * 0.16, y: 0.43 })); }, (g) => { x.box(0.5, 0.95, 0.2, 0x2b3b37, { parent: g, y: 0.5 }); x.ball(0.13, C.sky, { parent: g, y: 0.75, z: 0.1 }); x.cyl(0.13, 0.13, 0.08, C.yellow, { parent: g, y: 0.3, z: 0.12, rx: Math.PI / 2 }); }, (g) => { x.box(2, 0.5, 0.95, C.red, { parent: g, y: 0.48 }); x.box(1.1, 0.42, 0.85, 0xbfe9ff, { parent: g, y: 0.94 }); [[-0.6, 0.45], [0.6, 0.45], [-0.6, -0.45], [0.6, -0.45]].forEach(([a, b]) => x.cyl(0.24, 0.24, 0.18, 0x2b3b37, { parent: g, x: a, y: 0.24, z: b, rx: Math.PI / 2 })); }];
    const find = T.map(([t, px, pz, k, txt], i) => { const g = x.group({ x: px, z: pz }); mk[i](g); let done = false; const f = async () => { if (!done) { done = true; n++; sum += k; const c = Kit.chip(x, { x: px, y: 1.9, z: pz + 0.4, s: 0.45 }); Kit.build(x, c); s.set(0, `chips found: ${sum}${sum > 90 ? "+" : ""}`); } x.caption(`<b>${t}</b>: about ${k}${k > 50 ? "+" : ""} chip${k > 1 ? "s" : ""} with firmware. ${txt}.`); await Kit.hop(x, g, 0.25); if (n === T.length) x.caption(`🎉 All found! Over <b>${sum}</b> little computers in one house. Nobody had noticed.`); }; x.click(g, () => x.run(f)); return f; });
    x.caption("Tap the things! Which of them have a computer inside?"); x.btn("🔎 Find the next one", async () => { const i = n < T.length ? n : Math.floor(Math.random() * T.length); for (let k = 0; k < T.length; k++) { const j = (i + k) % T.length; const b = n; await find[j](); if (n > b || b === T.length) break; } }, "green");
  });

  R("layers", (x) => {
    Kit.set(x, 11.6, 5, [0, 4.6, 11.4, 1.35]); const L = [["⚙️ hardware", 0x7fa8ff, 2.5, "Copper, silicon, light. It only knows voltage, not wishes."], ["📜 firmware", 0x3ee0a0, 2.2, "Knows exactly which wire does what. Translates wishes into voltage."], ["🪟 operating system", 0xffd24a, 1.9, "Distributes the jobs, windows and files. Small gadgets don't have this layer."], ["📱 app", 0xff8fc0, 1.6, "Knows what people want. Hasn't got a clue about wires."]];
    const la = L.map(([t, c, r, txt], i) => { const g = x.group({ y: 0.35 + i * 0.74 }); const b = x.cyl(r, r, 0.62, c, { parent: g }); x.cyl(r + 0.06, r + 0.06, 0.12, 0xfffaf0, { parent: g, y: 0.31, outline: false }); x.label(t, { parent: g, z: r + 0.1, size: 0.36, bg: "#fffaf0" }); x.click(g, () => x.run(async () => { x.caption(`<b>${t}</b>: ${txt}`); await x.move(g, { z: 0.7 }, 0.2); await x.move(g, { z: 0 }, 0.25); })); return { b, g, c }; });
    const led = Kit.led(x, C.red, { x: 3.6, z: 0.4, s: 1.2, name: "LED" }); Kit.wire(x, [2.5, 0.3, 0.3], [3.4, 0.2, 0.4], C.orange, { sag: 0.1 }); x.caption("Every gadget is a layered cake. Who talks to whom?");
    const down = async (skip) => { const say = ["“Light on, please!”", "“Who's responsible? Ah, the lamp driver.”", "“Pin 5: 3.3 volts.”", "⚡"]; for (let i = 3; i >= 0; i--) { if (i === skip) { x.caption("🕳️ One layer is missing. The wish falls into a hole: “Light on?” “…<b>what's a light?</b>”"); return Kit.shake(x, la[0].g); } x.caption(`<b>${L[i][0]}</b>: ${say[3 - i]}`); await x.scaleTo(la[i].g, 1.08, 0.12); await x.scaleTo(la[i].g, 1, 0.18); await x.wait(450); } led.set(1); x.caption("💡 The wish has arrived. Each layer only knew its neighbour."); await x.wait(900); led.set(0); };
    x.btn("👆 Tap in the app", () => down(), "green"); x.btn("🕳️ Remove the firmware", async () => { const f = la[1].g; await x.move(f, { x: -3.4, y: 0.5 }, 0.5, { arc: 1 }); await down(1); await x.wait(900); await x.move(f, { x: 0, y: 1.09 }, 0.5, { arc: 1 }); x.caption("Back in its place. Firmware is the <b>glue</b> between things and wishes."); }, "orange");
  });

  R("how-it-works", (x) => {
    Kit.set(x, 10.6); const P = [[-3.4, 0.4], [0, -1.1], [3.4, 0.4]], A = [0, 1, 2].map((i) => x.cyl(1.05, 1.1, 0.14, [0xb7dcff, 0xffe777, 0xb4f5c0][i], { x: P[i][0], y: 0.07, z: P[i][1] }));
    Kit.part(x, "sensor", { x: -3.4, y: 0.14, z: 0.4, s: 1.5 }); const sun = x.ball(0.42, C.yellow, { x: -4.3, y: 2.9, z: -0.8 }); const c = Kit.chip(x, { x: 0, y: 0.95, z: -1.1, s: 1.1 }), lamp = Kit.lamp(x, { x: 3.4, y: 0.14, z: 0.4 }); x.label("1 · feel", { x: -3.4, y: 0.35, z: 1.7, size: 0.36 }); x.label("2 · think", { x: 0, y: 0.35, z: 0.25, size: 0.36 }); x.label("3 · act", { x: 3.4, y: 0.35, z: 1.7, size: 0.36 });
    let dark = false; const num = x.label("812", { x: -3.4, y: 1.25, z: 0.4, size: 0.4, bg: "#b7dcff" }), it = x.label("round 0", { x: 0, y: 2.7, z: -1.1, size: 0.34, bg: "#ffe777" }); let n = 0;
    const round = async (talk) => { const v = dark ? 90 + Math.floor(Math.random() * 30) : 780 + Math.floor(Math.random() * 60); num.setText(String(v)); await x.scaleTo(A[0], 1.1, 0.1); await Kit.flyKill(x, C.blue, [-3.1, 0.8, 0.4], [-0.5, 1, -0.9], talk ? 0.5 : 0.2, 0.8); A[0].scale.setScalar(1); if (talk) x.caption(`🧠 ${v} ${dark ? "&lt;" : "&gt;"} 300? So it's <b>${dark ? "dark → lamp on" : "bright → lamp off"}</b>.`); await c.work(talk ? 2 : 1); await Kit.flyKill(x, C.green, [0.5, 1, -0.9], [3.1, 1, 0.4], talk ? 0.5 : 0.2, 0.8); await lamp.fade(dark ? 1 : 0, talk ? 0.4 : 0.1); it.setText("round " + ++n); };
    x.caption("Nearly all firmware does just three things. Again and again, forever."); x.btn("🔁 One round, slowly", async () => { x.caption("👀 Feel: how bright is it?"); await round(true); }, "green"); x.btn("🌗 Day / night", async () => { dark = !dark; await x.move(sun, { y: dark ? 0.3 : 2.9, z: dark ? -3.4 : -0.8 }, 0.6); x.caption(dark ? "🌙 Sun's gone. The lamp doesn't know yet: only the <b>next round</b> will notice." : "☀️ Good morning!"); await round(false); }, "blue"); x.btn("⚡ 10 rounds", async () => { for (let i = 0; i < 10; i++) await round(false); x.caption("In reality, it's thousands of rounds per second. That's why it seems to react <b>immediately</b>."); }, "orange");
  });

  R("history", (x) => {
    Kit.set(x, 12, 4.6, [0, 4.8, 11.6, 1.1]); x.box(11.4, 0.04, 0.9, x.isDark() ? 0x2b5a50 : 0xe2c48e, { y: 0.02, z: 1.2, outline: false }); const H = [["1949", "wires", "The program is made of <b>cables</b>. New program = replug everything."], ["1967", "ROM", "Ascher Opler coins the word <b>firmware</b>: firmer than software, softer than hardware."], ["1971", "EPROM", "Memory with a little window. 20 minutes of UV light erases it. Then burn it anew."], ["1984", "flash", "Fujio Masuoka invents <b>flash</b>: erased in a flash, electrically, in blocks."], ["today", "by air", "Updates come <b>over the air</b>. At night, to a million devices."]];
    const X = (i) => -4.5 + i * 2.25, it = H.map(([y, n], i) => { const g = x.group({ x: X(i), z: -0.7 }); if (i === 0) { x.box(1.2, 1.1, 0.3, 0x8a5a3b, { parent: g, y: 0.6 }); [C.red, C.yellow, C.green, C.blue].forEach((c, k) => x.tube([[-0.45 + k * 0.25, 0.9, 0.16], [0, 0.6, 0.6], [0.4 - k * 0.2, 0.3, 0.16]], 0.035, c, { parent: g })); } else if (i === 1) { x.box(1.1, 0.35, 0.6, 0x3b3857, { parent: g, y: 0.4 }); for (let k = 0; k < 5; k++) x.box(0.06, 0.3, 0.06, C.gold, { parent: g, x: -0.4 + k * 0.2, y: 0.15, z: 0.3, outline: false }); } else if (i === 2) { x.box(1.1, 0.35, 0.6, 0x6b4a8a, { parent: g, y: 0.4 }); x.cyl(0.2, 0.2, 0.03, 0xbfe9ff, { parent: g, y: 0.59 }); } else if (i === 3) { Kit.chip(x, { parent: g, y: 0.75, s: 0.8 }); } else { Kit.cloud(x, { parent: g, y: 1.5, s: 0.7 }); Kit.lamp(x, { parent: g, s: 0.6 }).set(0.9); } x.label(y, { parent: g, y: 0.15, z: 0.9, size: 0.34, bg: "#ffe777" }); x.label(n, { parent: g, y: i === 4 ? 2.2 : 1.6, size: 0.3 }); x.click(g, () => x.run(() => go(i))); return g; });
    const hz = Kit.hazel(x, { x: X(0), z: 1.3, s: 0.85 }); let at = 0; const go = async (i) => { const d = Math.abs(i - at); at = i; if (d) await x.move(hz.g, { x: X(i) }, 0.35 + d * 0.25, { arc: 0.5 }); x.caption(`<b>${H[i][0]}:</b> ${H[i][2]}`); await Kit.hop(x, it[i], 0.3); if (i === 2) { const u = x.cone(0.5, 1.4, 0xb37dff, { x: X(2), y: 1.5, z: -0.7, opacity: 0.4, outline: false }); await x.wait(800); Kit.kill(u); } if (i === 4) await Kit.send(x, "📦", [X(4), 2, -0.6], [X(4), 0.8, -0.4], 0.6, { size: 0.5 }); };
    x.caption("How did the program get into the thing? Walk along the road."); x.btn("👣 Walk on", () => go((at + 1) % H.length), "green"); x.btn("⏪ Back to the start", () => go(0), "blue");
  });

  R("first-blink", (x) => {
    Kit.set(x, 10); Kit.pcb(x, 7.6, 3.2, { z: -0.2 }); const c = Kit.chip(x, { x: -2.2, y: 0.95, z: -0.3, s: 1.2, name: "GPIO 5" }), led = Kit.led(x, C.red, { x: 2.4, y: 0.12, z: -0.2, s: 1.8 }); Kit.part(x, "res", { x: 0.6, y: 0.12, z: 0.4, name: "resistor", s: 1.2 }); const w1 = Kit.wire(x, [-1.4, 0.8, -0.1], [0.2, 0.3, 0.4], C.red), w2 = Kit.wire(x, [1, 0.3, 0.4], [2.3, 0.3, -0.2], C.red, { sag: 0.1 }), w3 = Kit.wire(x, [2.6, 0.25, -0.2], [-1.4, 0.4, -0.9], 0x2b3b37, { sag: 0.1 }); const v = x.label("0 V", { x: -0.6, y: 1.7, size: 0.42, bg: "#b7dcff" }); let ms = 500;
    const set = async (on, slow) => { if (on) { v.setText("3.3 V"); v.setColors("#ffe777"); await w1.pulse(C.yellow, slow ? 0.5 : 0.1); await w2.pulse(C.yellow, slow ? 0.4 : 0.1); led.set(1); } else { v.setText("0 V"); v.setColors("#b7dcff"); led.set(0); } };
    x.caption("One pin, one resistor, one LED. The pin can do two things: <b>3.3 volts</b> or <b>0 volts</b>."); x.btn("▶ led_on()", async () => { await c.work(1); await set(true, true); await w3.pulse(C.sky, 0.5); x.caption("3.3 V on the pin. Electricity flows through resistor and LED, and <b>back to ground</b>. Always in a circle!"); }, "green"); x.btn("⏹ led_off()", async () => { await c.work(1); await set(false); x.caption("0 V. No difference in height, no flow, no light."); }, "blue"); x.btn("🔁 Blink 6×", async () => { x.caption(`on · wait ${ms} ms · off · wait ${ms} ms · and again…`); for (let i = 0; i < 6; i++) { await set(true); await x.wait(ms); await set(false); await x.wait(ms); } ms = ms === 500 ? 100 : 500; x.caption("🎉 That's the “Hello World” of firmware. Press again for a different tempo."); }, "orange");
  });

  /* ================= PART 2 ================= */
  R("mcu", (x) => {
    Kit.set(x, 10.6, 5.6, [0, 6.4, 10.2, 0.7]); x.box(7.6, 0.2, 4.4, 0x1d2b28, { y: 0.1 }); for (let i = 0; i < 9; i++) [-1, 1].forEach((s) => x.box(0.4, 0.1, 0.5, C.steel, { x: -3.4 + i * 0.85, y: 0.08, z: s * 2.4, outline: false }));
    const B = [["🧠 CPU", 0xff8fc0, -0.2, -0.4, 1.9, 1.5, "The only one who calculates. Reads one instruction after another."], ["📕 flash", 0x7fb4ff, -2.7, -1, 1.7, 1.1, "The book. Keeps the program, also without power."], ["📝 RAM", 0xffd24a, -2.7, 0.7, 1.7, 1.1, "The notepad. Fast, but empty without power."], ["⏱️ timers", 0x9be06b, 1.9, -1.3, 1.3, 0.8, "Count time in the background."], ["📨 UART I²C SPI", 0xffa64d, 2.5, -0.2, 1.9, 0.8, "The mouths and ears: talk to other chips."], ["📏 ADC", 0xb58cff, 1.9, 0.95, 1.3, 0.8, "Turns voltage into numbers."], ["🔌 GPIO", 0x5fe0d0, -0.2, 1.4, 1.9, 0.8, "The legs, individually switchable."]];
    const bl = B.map(([t, c, px, pz, w, d, txt]) => { const g = x.group({ x: px, y: 0.2, z: pz }); const b = x.box(w, 0.4, d, c, { parent: g, y: 0.2 }); x.label(t, { parent: g, y: 0.62, size: 0.3 }); x.click(g, () => x.run(async () => { x.caption(`<b>${t}</b>: ${txt}`); await Kit.hop(x, g, 0.4); })); return { g, b, c, txt, t }; });
    const lid = x.group({ y: 1.25 }); x.box(7.6, 0.25, 4.4, 0x22332f, { parent: lid }); x.label("MCU", { parent: lid, y: 0.3, size: 0.8, bg: "none", fg: "#eafff6" }); bl.forEach((b) => (b.g.visible = false)); let open = false;
    const op = async () => { if (open) return; open = true; bl.forEach((b) => (b.g.visible = true)); await x.move(lid, { y: 3.6, z: -4.4 }, 0.8); lid.visible = false; };
    x.caption("From outside: a black square. What's under the lid?"); x.btn("🔓 Lift the lid", async () => { await op(); x.caption("A whole computer: brain, book, notepad and lots of little helpers. <b>Tap them!</b>"); }, "green"); let i = 0; x.btn("👆 Next block", async () => { await op(); const b = bl[i++ % bl.length]; x.caption(`<b>${b.t}</b>: ${b.txt}`); await Kit.hop(x, b.g, 0.5); }, "blue"); x.btn("💡 A day in the chip", async () => { await op(); const go = async (a, b, t, c = C.yellow) => { x.caption(t); await Kit.flyKill(x, c, [B[a][2], 0.9, B[a][3]], [B[b][2], 0.9, B[b][3]], 0.6, 1); await Kit.hop(x, bl[b].g, 0.2); }; await go(5, 0, "📏 ADC: “It's 23 %  bright.”", C.purple); await go(1, 0, "📕 Flash: “Next instruction: compare with 30.”", C.blue); await go(0, 2, "🧠 CPU: “Less. I'll make a note of that.”"); await go(0, 6, "🔌 GPIO: “Lamp on!” <b>All in under a millionth of a second.</b>", C.green); }, "orange");
  });

  R("bits", (x) => {
    Kit.set(x, 10.4, 4.4, [0, 4.2, 10.8, 1.5]); let v = 0; const big = x.label("0", { y: 3.1, z: -0.8, size: 0.95, bg: "#ffe777" }), hex = x.label("0x00", { x: 3, y: 3, z: -0.8, size: 0.5, bg: "#b7dcff" }), pat = x.label("0000 0000", { x: -3.1, y: 3, z: -0.8, size: 0.42, bg: "#ffbfda" });
    const show = () => { big.setText(String(v)); hex.setText("0x" + v.toString(16).toUpperCase().padStart(2, "0")); const b = v.toString(2).padStart(8, "0"); pat.setText(b.slice(0, 4) + " " + b.slice(4)); };
    const T = [7, 6, 5, 4, 3, 2, 1, 0].map((b, i) => Kit.toggle(x, { x: -4.2 + i * 1.2, z: 0.4, s: 1.05, name: String(1 << b), fn: (t) => { t.set(!t.on); v ^= 1 << b; show(); x.caption(`The switch worth <b>${1 << b}</b> is now ${t.on ? "on" : "off"}. All together: <b>${v}</b>.`); } }));
    const to = async (n, d) => { v = n & 255; show(); await Promise.all(T.map((t, i) => { const w = (v >> (7 - i)) & 1; return !!w === t.on ? 0 : t.set(w, d); })); };
    x.caption("Eight switches = one <b>byte</b>. Each is worth twice as much as its right neighbour."); x.btn("➕ Count on", async () => { await to(v + 1); x.caption(v === 0 ? "😱 255 + 1 = <b>0</b>. Overflow!" : `${v}. See how the ones wander to the left?`); }, "green"); x.btn("🏃 Up to 255", async () => { for (let i = 0; i <= 255; i += i < 16 ? 1 : 13) { await to(i, 0.05); await x.wait(50); } await to(255, 0.08); x.caption("All on: <b>255</b>. More doesn't fit. Now press “Count on”…"); }, "orange"); x.btn("⬅️ × 2", async () => { const o = v; await to(v << 1); x.caption(`${o} × 2 = ${v}${o > 127 ? ", because one switch fell off the edge" : ". The chip simply moves everything one to the left"}.`); }, "blue");
  });

  R("cpu", (x) => {
    Kit.set(x, 11); const P = [["MOV r0, #2", "put a 2 into r0"], ["MOV r1, #3", "put a 3 into r1"], ["ADD r0, r0, r1", "r0 = r0 + r1"], ["STR r0, [LED]", "store r0 at the LED's address"], ["B start", "back to the beginning"]]; const ro = P.map((p, i) => Kit.blk(x, p[0], 0x8fc0ff, [-3.6, 2.75 - i * 0.58, -0.7], [2.5, 0.5, 0.3], { ls: 0.27 })); x.label("📕 flash", { x: -3.6, y: 3.45, z: -0.7, size: 0.32, bg: "#b7dcff" });
    const pc = x.cone(0.16, 0.4, C.red, { x: -2.1, y: 2.75, z: -0.6, rz: Math.PI / 2 }), pl = x.label("PC", { x: -1.75, y: 2.75, z: -0.6, size: 0.28, bg: "#ffc0bd" }); const c = Kit.chip(x, { x: 0.3, y: 1, z: 0.2, s: 1.5 }); const rg = ["r0 = 0", "r1 = 0"].map((t, i) => Kit.blk(x, t, 0xffe04a, [3.6, 2 - i * 0.8, -0.2], [1.6, 0.62, 0.5], { ls: 0.36 })); x.label("🖐️ registers", { x: 3.6, y: 2.75, z: -0.2, size: 0.32, bg: "#ffe777" }); const led = Kit.led(x, C.green, { x: 3.6, z: 1.5, s: 0.9 }); let i = 0, r = [0, 0];
    const step = async (q = 1) => { const y = 2.75 - i * 0.58; pc.position.y = pl.position.y = y; x.caption(`<b>Fetch:</b> what's at number ${i}?`); await Kit.send(x, P[i][0], [-2.6, y, -0.4], [0.3, 2.4, 0.4], 0.55 * q, { size: 0.28 }); x.caption(`<b>Decode:</b> “Aha: ${P[i][1]}.”`); await c.work(1); await x.wait(350 * q); x.caption(`<b>Execute:</b> ${P[i][1]}.`); if (i < 3) { if (i === 0) r[0] = 2; if (i === 1) r[1] = 3; if (i === 2) r[0] += r[1]; const k = i === 1 ? 1 : 0; await Kit.flyKill(x, C.yellow, [1.1, 1.2, 0.3], [3, 2 - k * 0.8, 0], 0.35, 0.6); rg[k].l.setText(`r${k} = ${r[k]}`); await Kit.flash(x, rg[k], C.lime, 250); } else if (i === 3) { await Kit.flyKill(x, C.green, [1.1, 1, 0.4], [3.6, 0.7, 1.5], 0.4, 0.6); led.set(1); } else { led.set(0); r = [0, 0]; rg.forEach((b, k) => b.l.setText(`r${k} = 0`)); } i = (i + 1) % P.length; pc.position.y = pl.position.y = 2.75 - i * 0.58; };
    x.caption("Chip can't see the whole program. It only ever sees <b>one line</b>: the one the red arrow (PC) points to."); x.btn("👣 One instruction", () => step(), "green"); x.btn("⏩ Once around", async () => { do { await step(0.5); } while (i); x.caption("Five steps. A real chip does that <b>20 million times a second</b>."); }, "orange");
  });

  R("memory", (x) => {
    Kit.set(x, 11.6, 5, [0, 5, 11.4, 1.55]); const H = [["📕 flash", 0x7fb4ff, -4.1, "64 KB"], [".data", 0xffd24a, -1.5, "5, 12, 7"], [".bss", 0x9be06b, 0.5, "0, 0, 0"], ["📦 heap", 0xc79bff, 2.4, ""], ["🥞 stack", 0xff8fc0, 4.5, ""]]; const hs = H.map(([t, c, px], i) => { const h = Kit.house(x, { x: px, z: -0.7, w: i ? 1.35 : 2, h: i ? 1 : 1.5, color: c, roof: i ? C.orange : C.blue, label: t }); return h; }); x.box(6.9, 0.03, 0.6, 0x9ad0c0, { x: 1.6, y: 0.02, z: 0.9, outline: false }); x.label("RAM: forgets everything", { x: 1.6, y: 0.12, z: 1.5, size: 0.3, bg: "#ffbfda" }); x.label("stays", { x: -4.1, y: 0.12, z: 1.2, size: 0.3, bg: "#b4f5c0" });
    const st = []; const plate = async (n) => { const p = Kit.blk(x, n, 0xffa6cc, [4.5, 4, 0.75], [1.2, 0.3, 0.5], { ls: 0.24 }); await x.move(p.g, { y: 0.17 + st.length * 0.34 }, 0.3, { ease: "in" }); st.push(p); }; const wash = async () => { const p = st.pop(); if (p) { await x.move(p.g, { y: 3.4 }, 0.2); Kit.kill(p.g); } };
    x.caption("One long street. Each house has numbers (addresses), and each thing in your program lives <b>somewhere</b>."); x.btn("🔌 Switch on", async () => { x.caption("🌅 The startup code carries the starting values from flash to <b>.data</b>…"); await Kit.send(x, "5, 12, 7", [-4.1, 1.2, 0.2], [-1.5, 1, 0.2], 0.8, { arc: 1.2 }); await Kit.hop(x, hs[1].g, 0.2); x.caption("…and sweeps <b>.bss</b> clean: all zeros. Only now may main() start."); await Kit.send(x, "🧹 0 0 0", [0.5, 2.6, 0.4], [0.5, 0.9, 0.4], 0.5); }, "green");
    x.btn("🥞 Call functions", async () => { for (const n of ["main", "loop", "draw", "pixel"]) { await plate(n); x.caption(`🥞 <b>${n}()</b> puts its notes on the pile.`); await x.wait(220); } await x.wait(500); x.caption("And back: last one on, first one off."); while (st.length) await wash(); }, "orange"); x.btn("💥 Too many plates", async () => { for (let i = 0; i < 10; i++) await plate("f()"); x.caption("💥 <b>Stack overflow!</b> A function that keeps calling itself. The pile falls over onto the neighbours."); await Promise.all(st.map((p, i) => x.move(p.g, { x: 4.5 - i * 0.45, y: 0.25 + (i % 3) * 0.2, z: 1 + (i % 2) * 0.5 }, 0.5))); await Kit.shake(x, hs[3].g); await x.wait(900); st.splice(0).forEach((p) => Kit.kill(p.g)); }, "red"); x.btn("🌑 Power off", async () => { x.caption("🌑 RAM forgets everything. Only <b>flash</b> still knows who you are."); await Promise.all(hs.slice(1).map((h) => x.fade(h.g, 0.15, 0.4))); await x.wait(1100); await Promise.all(hs.slice(1).map((h) => x.fade(h.g, 1, 0.4))); }, "blue");
  });

  R("registers", (x) => {
    Kit.set(x, 10.8, 4.8); x.box(8, 1.7, 0.3, 0x2b3b37, { x: 0.6, y: 1.1, z: -0.5 }); x.label("GPIO->OUT   at address 0x4001 0C0C", { x: 0.6, y: 2.4, z: -0.5, size: 0.36, bg: "#ffe777" }); let v = 0; const COL = [C.purple, C.blue, C.teal, C.green, C.lime, C.yellow, C.orange, C.red]; const led = COL.map((c, i) => Kit.led(x, c, { x: -2.9 + i, z: 1.2, s: 0.8 })), T = COL.map((c, i) => Kit.toggle(x, { x: -2.9 + i, y: 0.62, z: -0.25, s: 0.7, num: false, fn: (t) => x.run(() => to(v ^ (1 << (7 - i)))) })); COL.forEach((c, i) => Kit.wire(x, [-2.9 + i, 0.7, -0.2], [-2.9 + i, 0.15, 1.1], c, { sag: 0.1, r: 0.03 }));
    const hz = Kit.hazel(x, { x: -4.6, z: 0.6, ry: 0.5 }); const to = async (n) => { v = n & 255; await Promise.all(T.map((t, i) => { const b = (v >> (7 - i)) & 1; led[i].set(b); return !!b === t.on ? 0 : t.set(b); })); };
    x.caption("Not normal memory! Whoever writes a number <b>here</b> switches real wires. Magic? No, just wired that way."); const W = async (t) => { await hz.work(1); await Kit.send(x, t, [-4.3, 2, 0.7], [0, 1.6, 0], 0.5, { size: 0.3 }); }; x.btn("OUT |= 1 &lt;&lt; 3", async () => { await W("|= 0000 1000"); await to(v | 8); x.caption("<b>OR</b> switches bit 3 on. The others stay exactly as they were."); }, "green"); x.btn("OUT &amp;= ~(1 &lt;&lt; 3)", async () => { await W("&= 1111 0111"); await to(v & ~8); x.caption("<b>AND NOT</b> switches bit 3 off. The others stay."); }, "blue"); x.btn("OUT = 8", async () => { await W("= 0000 1000"); const o = v; await to(8); x.caption(o & ~8 ? "😱 With a plain <b>=</b>, all the others went out, too! Somebody else needed those." : "With a plain <b>=</b>, all eight get overwritten. Press “Random” first, then try again."); }, "red"); x.btn("🎲 Random", async () => { await to(Math.floor(Math.random() * 247) + 8); x.caption("Any pattern = any number: <b>" + v + "</b>."); });
  });

  R("clocks", (x) => {
    Kit.set(x, 11, 4.4, [0, 3.8, 11, 1.6]); const a = Kit.gear(x, 0.5, C.yellow, { x: -3.9, y: 1.7, n: 8, name: "💎 crystal 8 MHz", ly: -1.15 }), b = Kit.gear(x, 0.95, C.orange, { x: -1.9, y: 1.7, n: 14, name: "PLL × 8 = 64 MHz", ly: 1.5 }), c = Kit.gear(x, 1.2, C.green, { x: 0.9, y: 1.7, n: 18, name: "÷ 6,400 = 10 kHz", ly: -1.7 }), d = Kit.gear(x, 0.7, C.purple, { x: 3.2, y: 1.7, n: 10, name: "÷ 10,000 = 1 Hz", ly: 1.3 }), led = Kit.led(x, C.red, { x: 4.6, z: 0.8, s: 1.4 }); x.tube([[-3.5, 1.7, -0.2], [-2.8, 1.75, -0.2], [-2.2, 1.7, -0.2]], 0.06, INK); x.tube([[-1.2, 1.7, -0.2], [-0.6, 1.75, -0.2], [0, 1.7, -0.2]], 0.06, INK); x.tube([[1.9, 1.7, -0.2], [2.3, 1.75, -0.2], [2.8, 1.7, -0.2]], 0.06, INK); let sp = 1, wob = 0, ph = 0; x.tick((dt, t) => { const k = sp * (1 + wob * Math.sin(t * 5)); a.w.rotation.z += dt * 2 * k; b.w.rotation.z -= dt * 6 * k; c.w.rotation.z += dt * 1.4 * k; d.w.rotation.z -= dt * 0.6 * k; ph = (ph + dt * 0.9 * k) % 1; led.set(sp && ph < 0.5 ? 1 : 0); });
    x.caption("💎 The crystal trembles 8 million times a second. The gears turn that into <b>every beat you need</b>."); x.btn("🐢 Slower crystal", async () => { sp = 0.35; wob = 0; x.caption("🐢 Everything gets slower at once: CPU, timers, UART. Also <b>thriftier</b>: less beat, less current."); }, "blue"); x.btn("🐇 Faster", async () => { sp = 2.2; wob = 0; x.caption("🐇 Faster thinking, more hunger. And there's a limit in the datasheet."); }, "green"); x.btn("🌡️ Cheap RC clock", async () => { sp = 1; wob = 0.6; x.caption("🌡️ An RC oscillator costs nothing, but wobbles with temperature. For a clock: <b>minutes off each day</b>."); }, "orange"); x.btn("💎 Normal", async () => { sp = 1; wob = 0; x.caption("💎 Crystal: off by about 2 seconds a day. That's what watches use."); });
  });

  R("datasheet", (x) => {
    Kit.set(x, 10.8); const sh = Kit.sheet(x, ["🗺️ STM-something", "page 1 of 1,284", " ", " ", " "], { x: 0, z: -0.8, w: 4.6, h: 2.9, ls: 0.34, color: 0xa9743a, in: 0xffe9b8, fg: "#4a2f1a", rx: -0.1 }); const hz = Kit.hazel(x, { x: -4, z: 1, ry: 0.4, s: 1.1 }); const led = Kit.led(x, C.blue, { x: 3.9, z: 0.6, s: 1.5 });
    const P = [["⚠️ absolute maximum", "5 V on a 3.3 V pin = 💀", "page 42", "First look here: what <b>kills</b> the chip?"], ["📌 pinout", "pin 14 = PA5, UART, ADC…", "page 30", "Which leg can do what? Many can do <b>several</b> things, but only one at a time."], ["🧱 block diagram", "CPU – bus – timers – ADC", "page 12", "The whole chip in one picture. <b>Print it out.</b>"], ["🔢 register map", "0x4001 080C: output", "page 187", "The magic addresses from the last chapter: they're all listed here."], ["🐞 errata sheet", "“I²C hangs if …”", "extra PDF", "The maker's list of their own mistakes. <b>Saves you three days of despair.</b>"]]; let i = 0;
    x.caption("1,284 pages! Nobody reads it all. You only need to know <b>where the treasure is</b>."); x.btn("📖 Next treasure", async () => { const p = P[i++ % P.length]; await x.move(hz.g, { x: -3 + (i % 3) * 0.5 }, 0.3, { arc: 0.4 }); await x.spin(sh.g, { y: 0.25 }, 0.12); [p[0], p[2], p[1]].forEach((t, k) => sh.set(k, t)); await x.spin(sh.g, { y: 0 }, 0.15); x.caption(`<b>${p[0]}</b> (${p[2]}): ${p[3]}`); }, "green"); x.btn("💥 Skip reading", async () => { x.caption("“It'll be all right…” 12 volts on a 3 volt LED:"); await hz.work(1); led.set(1); await x.wait(400); Kit.puff(x, [3.9, 1.3, 0.6], 0x555555, 9); led.set(0); await Kit.shake(x, led.g); await x.wait(400); x.caption("💥 …and that was the blue smoke. <b>Page 42 would have told you.</b>"); }, "red");
  });
})();
