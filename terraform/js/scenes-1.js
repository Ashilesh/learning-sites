/* =========================================================
   3D scenes (1/4): shared builders + hero + parts 1-2 (welcome, hcl)
   Each scene: Kit.register("<chapter-id>", (x) => { ... }), see kit.js for the x API.
   The builders live on Kit and are used by scenes-2/3/4 too:
   Kit.thing / build / boom / ghost (cloud things), Kit.isle, Kit.sheet (blueprint), Kit.book (state),
   Kit.benny / terra / clicky / olive / goat (characters), Kit.send (a flying label), Kit.say (speech bubble).
   ========================================================= */
(function () {
  const C = Kit.C;
  const R = Kit.register;
  const INK = 0x24213a;

  /* ---------- small helpers ---------- */
  Kit.ground = (x, w, d, o = {}) => {
    x.box(w + 0.4, 0.26, d + 0.4, x.isDark() ? 0x2c2036 : 0xd9a86a, { y: -0.3, ...o });
    return x.box(w, 0.3, d, x.isDark() ? 0x3c2f4e : o.color ?? C.cream, { y: -0.15, ...o });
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
  const SP = {
    beaver: { c: 0x9a5f38, b: 0xe8c49a }, monkey: { c: 0x8a5a3b, b: 0xf2cfa6 }, owl: { c: 0x8b6bb0, b: 0xffe9b8 }, goat: { c: 0xf3ead9, b: 0xffffff },
  };
  Kit.animal = function (x, kind, o = {}) {
    const p = SP[kind];
    const g = x.group({ x: o.x, y: o.y, z: o.z, s: o.s, ry: o.ry, parent: o.parent });
    const inner = x.group({ parent: g }), col = p.c;
    [-0.15, 0.15].forEach((fx) => { const f = x.ball(0.12, kind === "owl" ? C.orange : col, { parent: inner, x: fx, y: 0.07, z: 0.1 }); f.scale.set(1, 0.6, 1.4); });
    x.ball(0.38, col, { parent: inner, y: 0.45 }).scale.set(1, 1.12, 0.9);
    x.ball(0.28, p.b, { parent: inner, y: 0.42, z: 0.15 }).scale.set(0.95, 1.15, 0.8);
    const arms = [-1, 1].map((sd) => { const a = x.group({ parent: inner, x: sd * 0.33, y: 0.62, rz: sd * 0.5 }); x.ball(0.1, col, { parent: a, y: -0.14 }).scale.set(0.9, 2, 0.9); return a; });
    const head = x.ball(0.32, col, { parent: inner, y: 1.06 });
    if (kind === "monkey") x.ball(0.26, p.b, { parent: head, y: -0.02, z: 0.1 }).scale.set(1, 0.95, 0.9);
    [-0.12, 0.12].forEach((ex) => { if (kind === "owl") x.ball(0.12, 0xffffff, { parent: head, x: ex, y: 0.04, z: 0.22 }); x.ball(0.052, 0x1b1726, { parent: head, x: ex, y: 0.04, z: kind === "owl" ? 0.31 : kind === "monkey" ? 0.33 : 0.28 }); });
    [-0.2, 0.2].forEach((ex) => x.ball(0.055, 0xff8fa8, { parent: head, x: ex, y: -0.08, z: 0.23 }));
    if (kind === "owl") {
      x.cone(0.07, 0.16, C.orange, { parent: head, y: -0.05, z: 0.34, rx: Math.PI / 2, outline: false, seg: 8 });
      [-1, 1].forEach((s) => x.cone(0.09, 0.22, col, { parent: head, x: s * 0.2, y: 0.3, rz: -s * 0.3, outline: false, seg: 8 }));
      [-0.12, 0.12].forEach((ex) => x.torus(0.13, 0.018, INK, { parent: head, x: ex, y: 0.04, z: 0.3 }));
    } else {
      x.ball(0.13, p.b, { parent: head, y: -0.09, z: 0.24 }).scale.set(1.1, 0.8, 0.9);
      if (kind !== "monkey") x.ball(0.05, 0x1b1726, { parent: head, y: -0.03, z: 0.36 });
      [-1, 1].forEach((s) => { const e = x.ball(kind === "monkey" ? 0.13 : 0.09, kind === "monkey" ? p.b : col, { parent: head, x: s * (kind === "monkey" ? 0.33 : 0.23), y: kind === "monkey" ? 0.04 : 0.24 }); if (kind === "goat") { e.scale.set(1.6, 0.7, 0.6); x.cone(0.06, 0.3, 0xb08d62, { parent: head, x: s * 0.12, y: 0.36, rz: -s * 0.3, outline: false, seg: 8 }); } });
    }
    if (kind === "beaver") {
      x.box(0.11, 0.12, 0.03, 0xffffff, { parent: head, y: -0.2, z: 0.33 });
      const t = x.ball(0.26, 0x5d3a24, { parent: inner, y: 0.2, z: -0.5 }); t.scale.set(0.95, 0.28, 1.5);
      if (o.hat !== false) { x.ball(0.31, C.yellow, { parent: head, y: 0.12 }).scale.set(1.08, 0.9, 1.08); x.cyl(0.4, 0.4, 0.05, C.yellow, { parent: head, y: 0.13, z: 0.05 }); }
      x.tick((dt, tt) => { t.rotation.x = Math.sin(tt * 3) * 0.12; });
    }
    if (kind === "monkey") { x.tube([[0, 0.3, -0.3], [0.1, 0.25, -0.7], [0.15, 0.7, -0.85], [0.05, 1.0, -0.7]], 0.05, col, { parent: inner }); x.ball(0.2, C.red, { parent: head, y: 0.24 }).scale.set(1.2, 0.6, 1.2); }
    const tag = o.tag ? x.label(o.tag, { parent: g, y: o.ty || 1.85, size: o.ts || 0.32, bg: o.bg || "#fffaf0" }) : null;
    const ph = Math.random() * 6;
    x.tick((dt, t) => { inner.position.y = Math.abs(Math.sin(t * 2.1 + ph)) * 0.05; arms[0].rotation.x = Math.sin(t * 2.1 + ph) * 0.25; arms[1].rotation.x = -Math.sin(t * 2.1 + ph) * 0.25; });
    return { g, inner, head, tag, arms, kind };
  };
  Kit.benny = (x, o) => Kit.animal(x, "beaver", o);
  Kit.clicky = (x, o) => Kit.animal(x, "monkey", o);
  Kit.olive = (x, o) => Kit.animal(x, "owl", o);
  Kit.goat = (x, o) => Kit.animal(x, "goat", o);
  /** Terra the robot: square head with a screen face, one wheel, two claws */
  Kit.terra = function (x, o = {}) {
    const g = x.group({ x: o.x, y: o.y, z: o.z, s: o.s, ry: o.ry, parent: o.parent }), inner = x.group({ parent: g }), col = o.color ?? C.purple;
    x.cyl(0.22, 0.22, 0.34, 0x3b3857, { parent: inner, y: 0.22, rz: Math.PI / 2 });
    x.box(0.62, 0.56, 0.46, col, { parent: inner, y: 0.68 });
    x.ball(0.08, C.yellow, { parent: inner, y: 0.72, z: 0.24 });
    const head = x.group({ parent: inner, y: 1.24 });
    x.box(0.72, 0.5, 0.5, 0xb894ff, { parent: head });
    x.box(0.56, 0.34, 0.04, 0x1a1330, { parent: head, z: 0.26 });
    const eyes = [-0.13, 0.13].map((ex) => x.ball(0.055, 0x7dffc8, { parent: head, x: ex, y: 0.03, z: 0.29 }));
    x.box(0.16, 0.03, 0.02, 0x7dffc8, { parent: head, y: -0.09, z: 0.29, outline: false });
    x.cyl(0.02, 0.02, 0.24, INK, { parent: head, y: 0.36, outline: false });
    const bulb = x.ball(0.07, C.pink, { parent: head, y: 0.5 });
    const arms = [-1, 1].map((sd) => { const a = x.group({ parent: inner, x: sd * 0.38, y: 0.86, rz: sd * 0.45 }); x.cyl(0.05, 0.05, 0.4, 0x6b6880, { parent: a, y: -0.2 }); x.ball(0.1, C.orange, { parent: a, y: -0.42 }); return a; });
    const tag = o.tag ? x.label(o.tag, { parent: g, y: o.ty || 2.1, size: o.ts || 0.32, bg: o.bg || "#fffaf0" }) : null;
    const ph = Math.random() * 6;
    x.tick((dt, t) => { inner.position.y = Math.sin(t * 2 + ph) * 0.03 + 0.03; head.rotation.y = Math.sin(t * 0.9 + ph) * 0.18; const k = (t + ph) % 3.4 < 0.12 ? 0.1 : 1; eyes.forEach((e) => (e.scale.y = k)); bulb.scale.setScalar(1 + Math.sin(t * 4 + ph) * 0.15); });
    const r = { g, inner, head, arms, tag };
    r.work = async (n = 2) => { for (let i = 0; i < n; i++) { await x.anim(0.16, (k) => { arms[0].rotation.x = arms[1].rotation.x = -1.5 * k; }); await x.anim(0.16, (k) => { arms[0].rotation.x = arms[1].rotation.x = -1.5 * (1 - k); }); } };
    return r;
  };

  /* ---------- places and papers ---------- */
  /** a floating island: grass on top, rock below. Its things go into .g (top at y = 0) */
  Kit.isle = function (x, o = {}) {
    const g = x.group({ x: o.x, y: o.y || 0, z: o.z, s: o.s, parent: o.parent }), r = o.r || 1.8;
    const top = x.cyl(r, r * 0.94, 0.26, o.color ?? 0x9be06b, { parent: g, y: -0.13, seg: 26 });
    x.cyl(r * 0.92, r * 0.62, 0.4, 0xc99660, { parent: g, y: -0.46, seg: 12 });
    x.cone(r * 0.6, 0.9, 0xa97a4d, { parent: g, y: -1.1, rx: Math.PI, seg: 9 });
    const lab = o.label ? x.label(o.label, { parent: g, x: o.lx || 0, y: o.ly ?? -0.62, z: o.lz ?? r + 0.15, size: o.ls || 0.34, bg: o.bg || "#fffaf0" }) : null;
    const y0 = g.position.y, ph = Math.random() * 6;
    if (o.bob !== false) x.tick((dt, t) => { g.position.y = y0 + Math.sin(t * 1.1 + ph) * 0.05; });
    return { g, top, lab, r };
  };
  Kit.TINT = { aws: 0xffa64d, az: 0x6fb3ff, gcp: 0x7fe08d };
  /** a blueprint: blue paper with white lines. lines = short texts */
  Kit.sheet = function (x, lines, o = {}) {
    const w = o.w || 1.9, h = o.h || 0.36 * lines.length + 0.34, g = x.group({ x: o.x, y: o.y ?? h / 2 + 0.2, z: o.z, ry: o.ry, rx: o.rx ?? -0.08, s: o.s, parent: o.parent });
    const b = x.box(w, h, 0.07, o.color ?? 0x3a6bff, { parent: g });
    x.box(w - 0.14, h - 0.14, 0.02, o.in ?? 0x5a8bff, { parent: g, z: 0.035, outline: false });
    const ls = lines.map((t, i) => x.label(t, { parent: g, y: h / 2 - 0.34 - i * 0.36, z: 0.09, size: o.ls || 0.28, bg: "none", fg: o.fg || "#ffffff" }));
    return { g, b, ls, w, h, set: (i, t) => ls[i].setText(t) };
  };
  /** Terra's notebook (the state): yellow book, open */
  Kit.book = function (x, o = {}) {
    const g = x.group({ x: o.x, y: o.y ?? 0.5, z: o.z, ry: o.ry, s: o.s, parent: o.parent });
    x.cyl(0.07, 0.16, 0.5, C.wood, { parent: g, y: -0.24 });
    [-1, 1].forEach((s) => { const p = x.group({ parent: g, rz: s * 0.16, rx: 0.5 }); x.box(0.72, 0.07, 0.86, C.yellow, { parent: p, x: s * 0.37 }); x.box(0.64, 0.05, 0.78, 0xfffaf0, { parent: p, x: s * 0.36, y: 0.05 }); for (let i = 0; i < 4; i++) x.box(0.46, 0.012, 0.03, 0x9a94c0, { parent: p, x: s * 0.36, y: 0.08, z: -0.24 + i * 0.15, outline: false }); });
    const lab = o.label === false ? null : x.label(o.label || "📒 state", { parent: g, y: o.ly ?? 0.75, size: o.ls || 0.32, bg: "#ffe98a" });
    return { g, lab, write: async () => { await Kit.hop(x, g, 0.2); } };
  };

  /* ---------- things that live in a cloud ----------
     Kit.thing(x, "server" | "bucket" | "db" | "net" | "lb" | "wall" | "fn" | "box" | "house" | "tree" | "tv", {x, z, color, name, ghost}) */
  const DEF = { server: 0x8fb4ff, bucket: C.orange, db: 0xb58cff, net: 0x7fd8ff, lb: C.yellow, wall: 0xff7a6b, fn: C.yellow, box: 0x3aa9ff, house: C.peach, tree: 0x4fc46a, tv: 0x3b3857 };
  Kit.thing = function (x, type, o = {}) {
    const g = x.group({ x: o.x, y: o.y || 0, z: o.z, ry: o.ry, parent: o.parent }), b = x.group({ parent: g }), col = o.color ?? DEF[type];
    const P = { parent: b }, main = [];
    if (type === "server") { main.push(x.box(0.84, 1.2, 0.7, col, { ...P, y: 0.6 })); x.box(0.94, 0.1, 0.8, 0x3b3857, { ...P, y: 1.25 }); for (let i = 0; i < 3; i++) { x.box(0.62, 0.2, 0.03, 0x2a2745, { ...P, y: 0.28 + i * 0.32, z: 0.36, outline: false }); x.ball(0.045, [C.green, C.yellow, C.pink][i], { ...P, x: 0.2, y: 0.28 + i * 0.32, z: 0.39 }); } }
    else if (type === "bucket") { main.push(x.cyl(0.52, 0.36, 0.8, col, { ...P, y: 0.4 })); x.torus(0.52, 0.05, 0xfffaf0, { ...P, y: 0.8, rx: Math.PI / 2 }); x.mesh(new x.T.TorusGeometry(0.48, 0.03, 8, 20, Math.PI), 0x6b6880, { ...P, y: 0.8, outline: false }); }
    else if (type === "db") for (let i = 0; i < 3; i++) { main.push(x.cyl(0.52, 0.52, 0.34, col, { ...P, y: 0.19 + i * 0.4 })); x.ball(0.04, C.yellow, { ...P, x: 0.28, y: 0.19 + i * 0.4, z: 0.45 }); }
    else if (type === "net") { const w = o.w || 3.2, d = o.d || 2.2; main.push(x.box(w, 0.08, d, col, { ...P, y: 0.04, opacity: 0.85 })); [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([sx, sz]) => x.cyl(0.05, 0.05, 0.4, 0xfffaf0, { ...P, x: sx * w / 2, z: sz * d / 2, y: 0.2 })); }
    else if (type === "lb") { x.cyl(0.07, 0.2, 0.9, 0x6b6880, { ...P, y: 0.45 }); main.push(x.box(1.2, 0.09, 0.12, col, { ...P, y: 0.95 })); [-1, 1].forEach((s) => main.push(x.cyl(0.26, 0.16, 0.14, col, { ...P, x: s * 0.52, y: 0.66 }))); }
    else if (type === "wall") for (let r = 0; r < 3; r++) for (let i = 0; i < 3; i++) main.push(x.box(0.38, 0.22, 0.24, col, { ...P, x: (i - 1) * 0.4 + (r % 2 ? 0.1 : -0.1), y: 0.12 + r * 0.24 }));
    else if (type === "fn") { main.push(x.box(0.72, 0.72, 0.4, col, { ...P, y: 0.5 })); x.label("⚡", { ...P, y: 0.5, z: 0.24, size: 0.5, bg: "none" }); }
    else if (type === "box") { main.push(x.box(1.15, 0.66, 0.62, col, { ...P, y: 0.34 })); for (let i = 0; i < 5; i++) x.box(0.05, 0.56, 0.02, 0xfffaf0, { ...P, x: -0.42 + i * 0.21, y: 0.34, z: 0.32, outline: false }); }
    else if (type === "house") { const h = Kit.house(x, { ...P, w: 1, h: 0.75, d: 0.8, color: col, roof: o.roof }); main.push(h.body); }
    else if (type === "tree") { x.cyl(0.07, 0.1, 0.5, 0x8a5a3b, { ...P, y: 0.25 }); [[0, 0.85, 0.4], [-0.22, 0.65, 0.28], [0.22, 0.66, 0.28]].forEach(([a, c, r]) => main.push(x.ball(r, col, { ...P, x: a, y: c }))); }
    else if (type === "tv") { main.push(x.box(1.3, 0.85, 0.12, col, { ...P, y: 0.75 })); x.box(0.1, 0.4, 0.1, 0x6b6880, { ...P, y: 0.2 }); }
    const tall = { server: 1.75, bucket: 1.65, db: 1.65, net: 0.5, lb: 1.5, wall: 1.1, fn: 1.35, box: 1.1, house: 1.95, tree: 1.6, tv: 1.6 }[type];
    const lab = o.name ? x.label(o.name, { parent: g, y: o.ny ?? tall, size: o.ls || 0.3, bg: o.bg || "#fffaf0" }) : null;
    const t = { g, b, main, lab, type, col, tall, paint: (c) => main.forEach((m) => x.setColor(m, c ?? col)) };
    if (o.ghost) { x.setOpacity(b, 0.28); t.ghost = true; }
    if (o.s) g.scale.setScalar(o.s);
    return t;
  };
  Kit.solid = (x, t) => { t.ghost = false; return x.anim(0.4, (k) => x.setOpacity(t.b, 0.28 + 0.72 * k)); };
  Kit.ghost = (x, t, a = 0.28) => { t.ghost = true; return x.anim(0.4, (k) => x.setOpacity(t.b, 1 - (1 - a) * k)); };
  /** grow out of the ground / vanish in a puff */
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
    x.cam(0, 4.8, 12.6, 1.3); x.fit = 12.4; x.sway = 0.12;
    Kit.ground(x, 5.4, 5, { x: -3.6 });
    const sheet = Kit.sheet(x, ["🪣 bucket", "🖥️ server", "🗄️ database"], { x: -5, z: -0.9, ry: 0.35, w: 2 });
    Kit.benny(x, { x: -4.1, z: 1.1, s: 1.1, ry: 0.5, tag: "Benny" });
    const terra = Kit.terra(x, { x: -2, z: 0.6, s: 1.1, ry: 0.4, tag: "Terra" });
    const isle = Kit.isle(x, { x: 3.2, y: 0.5, r: 2.5, label: "☁️ your cloud" });
    const SPOT = [["bucket", -1.25, 0.5], ["server", 0.15, -0.5], ["db", 1.35, 0.5]];
    let built = [null, null, null], odd = false;
    Kit.thing(x, "tree", { x: -1.6, z: -1.1, parent: isle.g, s: 0.8 });
    const apply = async () => {
      const miss = SPOT.map((s, i) => i).filter((i) => !built[i]);
      if (odd) { x.caption("🔍 “The server is <b>pink</b>? The blueprint says blue.” One repair, nothing else."); await terra.work(2); built[1].paint(); odd = false; await Kit.hop(x, built[1].g); return; }
      if (!miss.length) { x.caption("🤖 “Blueprint and cloud already match. <b>Nothing to do.</b>”"); return Kit.say(x, terra.g, "No changes 😌", 900); }
      x.caption(`🏗️ Terra compares the blueprint with the cloud, and builds only what's <b>missing</b>: ${miss.length}.`);
      for (const i of miss) { await terra.work(1); await Kit.flyKill(x, C.yellow, [-1.6, 1.4, 0.7], [3.2 + SPOT[i][1], 1.3, SPOT[i][2]], 0.5, 1.2); built[i] = Kit.thing(x, SPOT[i][0], { x: SPOT[i][1], z: SPOT[i][2], parent: isle.g }); await Kit.build(x, built[i]); }
      x.caption("🎉 Everything on the blueprint is there. Press it again and see what happens!");
    };
    x.caption("Benny draws what he <b>wants</b>. Terra builds it. Press <b>Apply</b>!");
    x.btn("🏗️ Apply", apply, "green");
    x.btn("🐒 Clicky!", async () => {
      if (!built[1]) { x.caption("🐒 “Nothing here to play with yet…” Press <b>Apply</b> first."); return; }
      const m = Kit.clicky(x, { x: 2.5, y: -0.1, z: 1.4, parent: isle.g, ry: -0.8 }); await Kit.build(x, m);
      x.caption("🐒 Clicky paints the server by hand and throws the bucket away. Tells nobody. <b>Drift!</b>");
      await x.move(m.g, { x: 0.7, y: 0, z: 0.7 }, 0.5, { arc: 0.5 }); built[1].paint(C.pink); odd = true; await Kit.hop(x, built[1].g);
      await x.move(m.g, { x: 2.6, y: 0.2, z: 1.5 }, 0.5, { arc: 0.7 }); await x.scaleTo(m.g, 0.01, 0.2); Kit.kill(m.g);
    }, "orange");
    x.btn("💣 Destroy", async () => {
      x.caption("💣 One command, and everything from the blueprint is gone. The old tree stays: it was never Terra's.");
      await terra.work(1); for (let i = 2; i >= 0; i--) { await Kit.boom(x, built[i]); built[i] = null; } odd = false;
    }, "red");
  });

  /* ================= PART 1 ================= */
  R("what-is", (x) => {
    Kit.set(x, 10.8);
    Kit.sheet(x, ["🏠 house", "🌳 tree", "🖥️ server"], { x: -3.9, z: -0.7, ry: 0.3, w: 1.9 });
    const t = Kit.terra(x, { x: -1.7, z: 1, ry: 0.35, s: 1.1 });
    const K = [["house", 0.6, -0.8], ["tree", 2, 0.8], ["server", 3.5, -0.6]]; let on = [];
    x.caption("Left: a drawing. Right: an empty field. In between: <b>Terraform</b>.");
    x.btn("🏗️ Build the drawing", async () => {
      if (on.length) { x.caption("It's all there already. Take it away first, or look how calm Terra is."); return Kit.say(x, t.g, "Already done!", 800); }
      for (const [k, px, pz] of K) { await t.work(1); const o = Kit.thing(x, k, { x: px, z: pz }); on.push(o); await Kit.build(x, o); }
      x.caption("🏗️ <b>Infrastructure as Code:</b> the text became real things. Same text, same result, always.");
    }, "green");
    x.btn("🧹 Take it away", async () => { x.caption("🧹 Cleaning up is one command, too. Nothing gets forgotten."); for (const o of on.reverse()) await Kit.boom(x, o); on = []; }, "red");
  });

  R("why-iac", (x) => {
    Kit.set(x, 11.4, 5.4, [0, 4.9, 12, 1.1], false);
    const L = Kit.isle(x, { x: -3.2, r: 2.2, label: "🖱️ by hand", color: 0xffd08a }), Rr = Kit.isle(x, { x: 3.2, r: 2.2, label: "📘 from code" });
    let a = [], b = []; const clear = async (s) => { for (const o of s) Kit.kill(o.g); };
    const PX = [-1.3, 0, 1.3];
    x.caption("Benny needs the same server <b>three times</b>. Two ways to do it.");
    x.btn("🖱️ Click it together", async () => {
      await clear(a); a = []; const m = Kit.clicky(x, { x: -1.3, z: 1.3, parent: L.g }), C3 = [0x8fb4ff, C.pink, 0xffd21f], S = [1, 0.75, 1.2];
      for (let i = 0; i < 3; i++) { await x.move(m.g, { x: PX[i] }, 0.3, { arc: 0.3 }); x.caption(`🖱️ Click, click, click… server ${i + 1}. ${["Nice!", "Was it the small size?", "Which colour did I take last time?"][i]}`); const o = Kit.thing(x, "server", { x: PX[i], z: -0.3, parent: L.g, color: C3[i], s: S[i] }); a.push(o); await Kit.build(x, o); await x.wait(400); }
      Kit.kill(m.g); x.caption("🤷 Three servers, three <b>different</b> ones. And nobody wrote down how.");
    }, "orange");
    x.btn("📘 Use the blueprint", async () => {
      await clear(b); b = []; x.caption("📘 One description, stamped out three times…");
      for (let i = 0; i < 3; i++) b.push(Kit.thing(x, "server", { x: PX[i], z: -0.3, parent: Rr.g }));
      await Promise.all(b.map((o) => Kit.build(x, o))); x.caption("✅ Three <b>equal</b> servers, in seconds. And the description stays in Git.");
    }, "green");
    x.btn("🌊 A flood!", async () => {
      x.caption("🌊 Both islands lose everything…"); const had = b.length; await Promise.all([...a, ...b].map((o) => Kit.boom(x, o, 0x7fd8ff))); a = []; b = [];
      if (!had) { x.caption("🌊 All gone. Build with the blueprint first, and then try the flood again."); return; }
      await x.wait(500); for (let i = 0; i < 3; i++) b.push(Kit.thing(x, "server", { x: PX[i], z: -0.3, parent: Rr.g })); await Promise.all(b.map((o) => Kit.build(x, o)));
      x.caption("📘 The right one is back with one command. The left one… “What was on it again?”");
    }, "blue");
  });

  R("declarative", (x) => {
    Kit.set(x, 10);
    let want = 3, trees = {}; const px = (i) => -2.2 + (i % 5) * 1.35, pz = (i) => (i > 4 ? 1.2 : -0.6);
    const sign = Kit.sheet(x, ["I want:", "🌳 × 3"], { x: -4.1, z: -0.8, ry: 0.3, w: 1.5, ls: 0.34 }), t = Kit.terra(x, { x: -3.6, z: 1.2, ry: 0.4 });
    const apply = async () => {
      const have = Object.keys(trees).length, add = []; for (let i = 0; i < want; i++) if (!trees[i]) add.push(i); const del = Object.keys(trees).filter((i) => +i >= want);
      x.caption(`🤖 “You want ${want}, I see ${have}. ${add.length ? `I plant <b>${add.length}</b>.` : del.length ? `I remove <b>${del.length}</b>.` : "<b>Nothing to do!</b>"}”`);
      if (!add.length && !del.length) return Kit.say(x, t.g, "😌", 600);
      await t.work(1); for (const i of add) { trees[i] = Kit.thing(x, "tree", { x: px(i), z: pz(i) }); await Kit.build(x, trees[i], 0.35); } for (const i of del) { await Kit.boom(x, trees[i]); delete trees[i]; }
    };
    x.caption("The sign says how it <b>should</b> be. Not how to get there.");
    x.btn("▶ Apply", apply, "green");
    x.btn("🐐 Goat", async () => {
      const k = Object.keys(trees); if (!k.length) { x.caption("🐐 “Meh. No trees here.”"); return; }
      const i = k[Math.floor(k.length / 2)], g = Kit.goat(x, { x: 5.4, z: pz(i) + 0.5, ry: -1.2 }); await x.move(g.g, { x: px(i) + 0.6 }, 0.7, { arc: 0.3 }); await Kit.boom(x, trees[i], 0x4fc46a); delete trees[i]; await x.move(g.g, { x: 5.6 }, 0.6); Kit.kill(g.g);
      x.caption("🐐 Crunch. One tree less. The sign hasn't changed. Now press <b>Apply</b>.");
    }, "orange");
    x.btn("✏️ Change the wish", async () => { want = want === 3 ? 5 : want === 5 ? 1 : 3; sign.set(1, "🌳 × " + want); await Kit.hop(x, sign.g, 0.3); x.caption(`✏️ Now the sign says <b>${want}</b>. Nothing has happened yet. Apply!`); }, "purple");
  });

  R("how-it-works", (x) => {
    Kit.set(x, 13.2, 5.6, [0, 5.4, 12.2, 1.1]);
    const sheet = Kit.sheet(x, ["🪣 photos"], { x: -4.8, z: -0.6, ry: 0.35, w: 1.6, h: 1 }), book = Kit.book(x, { x: -2.6, z: 1.7 }), t = Kit.terra(x, { x: -2, z: -0.3, s: 1.15, tag: "core" });
    const plug = x.group({ x: 0.8, y: 0.9, z: 0.2 }); x.box(1.1, 0.8, 0.7, C.orange, { parent: plug }); [-0.2, 0.2].forEach((dy) => x.cyl(0.06, 0.06, 0.3, 0x3b3857, { parent: plug, x: 0.7, y: dy, rz: Math.PI / 2 })); x.label("🔌 AWS provider", { parent: plug, y: 0.85, size: 0.32 });
    const isle = Kit.isle(x, { x: 4.4, y: 0.7, r: 1.4, label: "☁️ AWS" }); let step = 0, bk = null;
    const S = [
      ["📝 <b>1.</b> Terra reads your blueprint: “one bucket, please.”", async () => { await Kit.hop(x, sheet.g); await Kit.send(x, "🪣 wish", [-4.6, 1.6, 0], [-2, 2.7, 0], 0.7); }],
      ["📒 <b>2.</b> She looks into her notebook: “Have I built that before? No.”", async () => { await Kit.hop(x, book.g, 0.25); await Kit.send(x, "nothing", [-2.6, 1.5, 1.8], [-2, 2.7, 0.2], 0.7); }],
      ["🔌 <b>3.</b> She asks the provider, and the provider asks the cloud: “What's there?”", async () => { await Kit.flow(x, [-1.4, 1.2, 0.2], [0.4, 1, 0.3]); await Kit.flow(x, [1.6, 1, 0.3], [4.2, 1.2, 0.2], C.sky); await Kit.send(x, "empty", [4.3, 2, 0.2], [-2, 2.7, 0.2], 0.9); }],
      ["⚖️ <b>4.</b> Wish minus reality = <b>the plan</b>: “+ 1 to add.” You say yes.", async () => { await Kit.say(x, t.g, "+ 1 to add", 1100, { y: 2.7, bg: "#c9f7d8" }); }],
      ["🏗️ <b>5.</b> The provider orders it from the cloud's API. The bucket gets built.", async () => { await Kit.flow(x, [-1.4, 1.2, 0.2], [0.4, 1, 0.3], C.green); await Kit.flow(x, [1.6, 1, 0.3], [4.2, 1.2, 0.2], C.green); bk = Kit.thing(x, "bucket", { parent: isle.g, name: "photos" }); await Kit.build(x, bk); }],
      ["📒 <b>6.</b> And Terra writes down its id. So next time she knows: that one is mine.", async () => { await Kit.send(x, "id: pie-photos", [4.3, 2.4, 0.2], [-2.6, 1.6, 1.8], 1); await Kit.hop(x, book.g, 0.25); }],
    ];
    x.caption("Five parts, one machine. Press <b>Next step</b>.");
    x.btn("👣 Next step", async () => { if (step === S.length) { Kit.kill(bk && bk.g); bk = null; step = 0; x.caption("↺ From the beginning: the cloud is empty again."); return; } x.caption(S[step][0]); await S[step++][1](); }, "green");
    x.btn("⏩ All at once", async () => { if (bk) { Kit.kill(bk.g); bk = null; } for (step = 0; step < S.length;) { x.caption(S[step][0]); await S[step++][1](); await x.wait(350); } }, "purple");
  });

  R("zoo", (x) => {
    Kit.set(x, 11.6, 5.6, [0, 5.2, 12, 0.9]);
    const T = [["🏗️ Terraform", C.purple, "Builds things in <b>any</b> cloud. The star of this book.", "build"], ["🌱 OpenTofu", C.yellow, "Terraform's open-source sister. Nearly the same language.", "build"], ["🐍 Pulumi", C.pink, "The same idea, but in Python, TypeScript or Go.", "build"], ["☁️ CloudFormation\nBicep", C.orange, "From the cloud makers themselves. Only for their own cloud.", "build"], ["🧰 Ansible", C.red, "Goes into machines that exist and sets them up.", "fill"], ["📦 Packer", C.blue, "Bakes ready-made machine images.", "bake"], ["⛵ Helm, Argo CD", C.teal, "Put apps into Kubernetes.", "fill"], ["🎛️ Crossplane", C.green, "Kubernetes builds the cloud, around the clock.", "build"]];
    const A = T.map(([n, c, d, k], i) => { const px = -4.2 + (i % 4) * 2.8, pz = i < 4 ? -1.1 : 1.4, g = x.group({ x: px, z: pz }); x.cyl(0.75, 0.85, 0.35, 0xfffaf0, { parent: g, y: 0.18 }); const m = x.group({ parent: g, y: 0.4 }); x.box(0.8, 0.6, 0.55, c, { parent: m, y: 0.3 }); x.mesh(new x.T.TorusGeometry(0.2, 0.05, 8, 16, Math.PI), 0x3b3857, { parent: m, y: 0.6, outline: false }); x.label(n, { parent: g, y: 1.65, size: 0.29 }); const r = { m, k, d, n }; x.click(g, () => x.run(async () => { x.caption(`<b>${n.replace("\n", " / ")}</b>: ${d}`); await Kit.hop(x, m, 0.6); })); return r; });
    const show = (k, t) => async () => { x.caption(t); await Promise.all(A.map((a) => (a.k === k ? Kit.hop(x, a.m, 0.7) : x.wait(1)))); };
    x.caption("Eight toolboxes. Tap one to hear what it's good at.");
    x.btn("🏗️ Who builds?", show("build", "🏗️ These create networks, servers, databases: the <b>infrastructure</b>."), "green");
    x.btn("🧰 Who fills?", show("fill", "🧰 These put <b>software</b> into something that's already there."), "orange");
    x.btn("🍞 Who bakes?", show("bake", "🍞 Packer bakes images. Terraform then starts a hundred of them."), "blue");
  });

  R("first-project", (x) => {
    Kit.set(x, 10.6);
    const tv = x.group({ x: -3.2, z: -0.5, ry: 0.25 }); x.box(2.6, 1.8, 0.16, 0x2a2340, { parent: tv, y: 1.4 }); x.cyl(0.12, 0.3, 0.5, 0x6b6880, { parent: tv, y: 0.25 }); const scr = x.label("$ _", { parent: tv, y: 1.4, z: 0.14, size: 0.4, bg: "none", fg: "#ffd84a" });
    Kit.benny(x, { x: -1.5, z: 1.3, ry: -0.4 }); const t = Kit.terra(x, { x: 0.4, z: 0.9, ry: 0.3 }); let th = [], plug = null, st = 0;
    const type = async (s) => { for (let i = 1; i <= s.length; i += 2) { scr.setText("$ " + s.slice(0, i)); await x.wait(45); } scr.setText("$ " + s); };
    const mk = (g) => { th = [["house", 2.4, -0.6, "hello.txt"], ["tree", 4, 0.6, "pet name"]].map(([k, a, b, n]) => Kit.thing(x, k, { x: a, z: b, name: n, ghost: g })); };
    x.caption("Four commands. No cloud account, no bill. Start with <b>init</b>.");
    x.btn("1 · init", async () => { await type("terraform init"); if (!plug) { plug = Kit.blk(x, "🔌 plugins", C.orange, [0.4, 4, 0.9], [1.3, 0.5, 0.4], { ls: 0.28 }); await x.move(plug.g, { x: 0.4, y: 0.25, z: 1.9 }, 0.6); } x.caption("🔌 <b>init</b> fetches the plugins this project needs. Only once, at the start."); st = Math.max(st, 1); }, "blue");
    x.btn("2 · plan", async () => { if (!st) { x.caption("🤖 “No plugins yet. Press <b>init</b> first.”"); return; } await type("terraform plan"); if (!th.length) { mk(true); x.caption("👻 <b>plan</b> shows what <i>would</i> be built. Look: see-through. Nothing is real yet."); await Promise.all(th.map((o) => Kit.hop(x, o.g, 0.3))); } else x.caption("👀 Nothing new to build."); }, "purple");
    x.btn("3 · apply", async () => { if (!st) { x.caption("🤖 “Press <b>init</b> first.”"); return; } await type("terraform apply"); if (!th.length) mk(true); if (!th[0].ghost) { x.caption("😌 “No changes.” It's all there."); return; } await t.work(2); for (const o of th) { await Kit.solid(x, o); await Kit.hop(x, o.g, 0.3); } x.caption("🏠 <b>apply</b> makes it real. Your first infrastructure!"); }, "green");
    x.btn("4 · destroy", async () => { await type("terraform destroy"); for (const o of th.reverse()) await Kit.boom(x, o); th = []; x.caption("🧹 <b>destroy</b> tidies everything up again."); }, "red");
  });

  /* ================= PART 2 · HCL ================= */
  R("hcl", (x) => {
    Kit.set(x, 10.4);
    const big = x.box(5.4, 2.9, 2, C.purple, { y: 1.5, opacity: 0.2 }), lb = x.label('resource "aws_s3_bucket" "photos"', { y: 3.3, size: 0.4, bg: "#e8dcff" });
    const args = [['bucket = "pie"', C.orange, -1.5, 2.1], ["tags = { … }", C.green, 1.4, 2.1]].map(([t, c, a, b]) => Kit.blk(x, t, c, [a, b, 0.2], [2.2, 0.6, 0.5], { ls: 0.28 }));
    const inner = x.group({ y: 0.85 }), ib = x.box(4, 0.95, 1.1, C.pink, { parent: inner, opacity: 0.35 }); x.label("lifecycle { }", { parent: inner, x: -1, z: 0.6, size: 0.28, bg: "#ffd9e8" }); const iv = Kit.blk(x, "prevent_destroy = true", C.yellow, [0.85, 0, 0.2], [2, 0.45, 0.5], { parent: inner, ls: 0.22 });
    Kit.benny(x, { x: -4, z: 1.2, ry: 0.5 });
    const A = async () => { x.caption("📦 The <b>block</b>: type, two labels, then braces. “Kind of box, which sort, my name for it.”"); await Kit.hop(x, lb, 0.3); }, B = async () => { x.caption("🧾 <b>Arguments</b>: name = value. Nothing else is in the box."); await Promise.all(args.map((a) => Kit.hop(x, a.g, 0.3))); }, D = async () => { x.caption("📦📦 A <b>nested block</b>: a box in a box. No equals sign!"); await Kit.hop(x, inner, 0.3); };
    x.click(big, () => x.run(A)); args.forEach((a) => x.click(a.g, () => x.run(B))); x.click(inner, () => x.run(D));
    x.caption("All of HCL is boxes and name = value. Tap around!");
    x.btn("📦 The box", A, "purple"); x.btn("🧾 The settings", B, "orange"); x.btn("🪆 Box in a box", D, "pink");
  });

  R("providers", (x) => {
    Kit.set(x, 11.4, 5.2, [0, 5, 12, 1.1]);
    const t = Kit.terra(x, { x: 0, z: 1.1, s: 1.15 }), sock = x.group({ x: 0, y: 0.6, z: 0 }); x.box(1, 1, 0.3, 0xfffaf0, { parent: sock }); [-0.17, 0.17].forEach((a) => x.ball(0.08, 0x24213a, { parent: sock, x: a, z: 0.15 }));
    const P = [["🟠 aws", Kit.TINT.aws, -4.2, 0.9, "server"], ["🔵 azurerm", Kit.TINT.az, -1.8, 1.7, "db"], ["🟢 google", Kit.TINT.gcp, 1.8, 1.7, "bucket"], ["🐙 github", 0xb58cff, 4.2, 0.9, "box"]];
    const I = P.map(([n, c, px, py, k]) => { const i = Kit.isle(x, { x: px, y: py, z: -1.4, r: 1, color: 0xb9b6c8, label: n, ls: 0.32 }), th = Kit.thing(x, k, { parent: i.g, s: 0.8, ghost: true }); return { i, th, c, px, py, on: false }; });
    x.caption("Terra herself knows <b>no cloud at all</b>. She has a socket. The plugs do the talking.");
    P.forEach(([n], j) => x.btn(n, async () => { const o = I[j]; if (!o.on) { o.on = true; const w = x.tube([[0, 0.6, 0.1], [o.px * 0.3, 0.25, 0.3], [o.px * 0.8, o.py * 0.5, -0.6], [o.px, o.py - 0.3, -1.2]], 0.06, o.c); x.setOpacity(w, 0); x.fade(w, 1, 0.5); x.setColor(o.i.top, o.c); await Kit.flow(x, [0, 0.8, 0.2], [o.px, o.py + 0.4, -1.2], o.c, 3); await Kit.solid(x, o.th); x.caption(`🔌 <b>${n}</b> plugged in. Now Terra can speak to that service. ${I.every((q) => q.on) ? "All four in <b>one</b> project: no problem!" : ""}`); } else { await Kit.flow(x, [0, 0.8, 0.2], [o.px, o.py + 0.4, -1.2], o.c, 5); await Kit.hop(x, o.th.g); } }, ["orange", "blue", "green", "purple"][j]));
  });

  R("resources", (x) => {
    Kit.set(x, 10.8);
    let s = Kit.thing(x, "server", { ghost: true, name: "aws_instance.shop" }); let built = false;
    const inn = [['ami = "ami-111"', C.orange, 1.9], ['type = "t3.micro"', C.yellow, 1.1]].map(([t, c, y]) => Kit.blk(x, t, c, [-3.6, y, 0.6], [2.1, 0.55, 0.4], { ls: 0.27 })), out = [["id = i-0a1", C.green, 1.9], ["ip = 3.8.1.9", C.teal, 1.1]].map(([t, c, y]) => { const b = Kit.blk(x, t, c, [0, 0.6, 0], [1.8, 0.55, 0.4], { ls: 0.27 }); b.g.scale.setScalar(0.01); b.y = y; return b; });
    const create = async () => { if (built) { x.caption("It's built already. Try a change!"); return; } x.caption("➡️ <b>Arguments</b> go in: what <i>you</i> decide…"); for (const b of inn) { const p = b.g.position.clone(); await x.move(b.g, { x: -0.5, y: 0.8, z: 0.3 }, 0.4, { arc: 0.4 }); await x.move(b.g, { x: p.x, y: p.y, z: p.z }, 0.3); } await Kit.solid(x, s); await Promise.all(out.map((b) => { b.g.scale.setScalar(1); return x.move(b.g, { x: 3.5, y: b.y, z: 0.6 }, 0.5, { arc: 0.5 }); })); built = true; x.caption("⬅️ …and <b>attributes</b> come out: what only the cloud knows, such as the id."); };
    x.caption("A resource is a machine with an entrance and an exit.");
    x.btn("🏗️ Create", create, "green");
    x.btn("~ Change the type", async () => { if (!built) await create(); x.caption("<b>~</b> Same server, new size. Same id. <b>Updated in place.</b>"); const big = s.b.scale.y < 1.2; await x.scaleTo(s.b, big ? { x: 1.15, y: 1.3, z: 1.15 } : 1, 0.5); }, "orange");
    x.btn("-/+ Change the ami", async () => { if (!built) await create(); x.caption("<b>-/+</b> Another image can't be swapped in a living server. Old one gone…"); await Kit.boom(x, s, 0xff7a6b); await x.wait(250); s = Kit.thing(x, "server", { name: "aws_instance.shop", color: [C.mint, 0x8fb4ff][+(s.col === C.mint)] }); await Kit.build(x, s); out[0].l.setText("id = i-" + Math.random().toString(16).slice(2, 5)); await Kit.hop(x, out[0].g, 0.3); x.caption("…new one there, with a <b>new id</b>. That's a replacement."); }, "red");
  });

  R("variables", (x) => {
    Kit.set(x, 10.8);
    const cut = x.group({ x: 0, y: 3, z: 0 }); x.box(1.8, 0.25, 1.4, C.teal, { parent: cut, y: 0.5 }); x.box(1.4, 0.6, 0.06, C.teal, { parent: cut, z: 0.5, y: 0.1 }); x.box(1.4, 0.6, 0.06, C.teal, { parent: cut, z: -0.5, y: 0.1 }); x.label("📘 one blueprint", { parent: cut, y: 1.1, size: 0.34 });
    const E = [["dev", 0.7, C.mint, -3.5, 1], ["staging", 0.9, C.yellow, 0, 1], ["prod", 1.35, C.pink, 3.5, 3]]; const made = {};
    x.caption("One cookie cutter, three kinds of dough. The variable is the <b>hole in the form</b>.");
    E.forEach(([n, s, c, px, k], i) => x.btn(`env = "${n}"`, async () => {
      (made[n] || []).forEach((o) => Kit.kill(o.g)); made[n] = []; x.caption(`🍪 <code>var.env = "${n}"</code> → ${k} house${k > 1 ? "s" : ""}, ${["small", "medium", "big"][i]}. The code is <b>the same</b>.`);
      await x.move(cut, { x: px }, 0.45); const l = await Kit.send(x, `"${n}"`, [px - 2, 4.4, 0.6], [px, 3.8, 0.4], 0.4, { keep: true }); await x.move(cut, { y: 0.5 }, 0.25, { ease: "in" }); Kit.puff(x, [px, 0.3, 0.6]);
      for (let j = 0; j < k; j++) { const o = Kit.thing(x, "house", { x: px + (k > 1 ? (j - 1) * 1.25 : 0), z: k > 1 && j === 1 ? -0.8 : 0.4, color: c, s: k > 1 ? s * 0.75 : s, name: j === (k > 1 ? 1 : 0) ? n : null }); made[n].push(o); } await Promise.all([x.move(cut, { y: 3 }, 0.4), ...made[n].map((o) => Kit.build(x, o))]); Kit.kill(l);
    }, ["green", "orange", "pink"][i]));
  });

  R("outputs-locals", (x) => {
    Kit.set(x, 11);
    const h = Kit.house(x, { x: -2.8, z: -0.6, w: 2, h: 1.4, d: 1.6, color: C.peach, label: "📦 module network" }), n = Kit.house(x, { x: 3.6, z: -0.6, w: 1.6, h: 1.1, d: 1.3, color: C.mint, label: "📦 module shop" });
    const mb = x.group({ x: -1, z: 1.1 }); x.cyl(0.06, 0.06, 0.9, 0x8a5a3b, { parent: mb, y: 0.45 }); x.box(0.7, 0.42, 0.42, C.red, { parent: mb, y: 1.05 }); x.label("📮 output", { parent: mb, y: 1.6, size: 0.3 });
    const st = Kit.blk(x, "📝 local.name = “pie”", C.yellow, [-3.4, 3.4, 0.8], [2.6, 0.6, 0.08], { ls: 0.3 }), th = [["server", -4.4], ["bucket", -3.1]].map(([k, a]) => Kit.thing(x, k, { x: a, z: 1.5, s: 0.7, name: "pie", ls: 0.36 })); let c = 0;
    x.caption("📮 An <b>output</b> is a mailbox to the outside. 📝 A <b>local</b> is a sticky note inside.");
    x.btn("📮 Post the output", async () => { x.caption("📮 The network hands out its id. The shop can read it, but <b>only</b> what's in the mailbox."); await Kit.hop(x, mb, 0.2); await Kit.send(x, "✉️ vpc_id", [-1, 1.8, 1.2], [3.6, 2, 0.4], 1.1, { arc: 1.2 }); await Kit.hop(x, n.g, 0.25); }, "orange");
    x.btn("📝 Change the sticky note", async () => { const nm = ["cake", "bread", "pie"][c++ % 3]; st.l.setText(`📝 local.name = “${nm}”`); await Kit.hop(x, st.g, 0.3); x.caption(`📝 Changed <b>once</b>, and everybody who looks at the note now says “${nm}”.`); for (const o of th) { await Kit.flyKill(x, C.yellow, [-3.4, 3, 0.9], [o.g.position.x, 1.6, 1.6], 0.3, 0.2, 0.1); o.lab.setText(nm); Kit.hop(x, o.g, 0.2); } }, "green");
  });

  R("data-sources", (x) => {
    Kit.set(x, 11.4, 5.2, [0, 5, 12, 1.2], false); Kit.ground(x, 5.4, 5, { x: -3 });
    const t = Kit.terra(x, { x: -3.8, z: 0.6, ry: 0.9 }), tel = x.group({ x: -2.5, y: 1.3, z: 0.5, rz: 0.22 }); x.cyl(0.2, 0.15, 1.3, C.orange, { parent: tel, rz: -Math.PI / 2 }); x.torus(0.2, 0.04, C.yellow, { parent: tel, x: 0.65, ry: Math.PI / 2 }); [-0.3, 0, 0.3].forEach((a) => x.cyl(0.03, 0.03, 1.4, 0x8a5a3b, { x: -2.5 + a, y: 0.6, z: 0.5 + Math.abs(a), rz: a * 0.9 }));
    const far = Kit.isle(x, { x: 3.6, y: 1.3, z: -1, r: 2, label: "built by another team" }), net = Kit.thing(x, "net", { parent: far.g, w: 2.4, d: 1.8, name: "network “main”" }); let srv = null, id = null;
    x.caption("That network belongs to somebody else. Terra may <b>look</b>, but not touch.");
    x.btn("🔭 Look it up", async () => { x.caption("🔭 <code>data \"aws_vpc\" \"main\"</code>: “Dear AWS, what's the id of the network called <b>main</b>?”"); const b = x.line([[-1.9, 1.5, 0.5], [3.5, 1.7, -0.8]], C.yellow, { dashed: true }); await Kit.hop(x, net.g, 0.15); await Kit.send(x, "vpc-0c4f", [3.5, 2.4, -0.6], [-3.8, 2.6, 0.8], 1, { bg: "#c9f7d8" }); Kit.kill(b); if (!id) id = x.label("🗒️ vpc-0c4f", { x: -3.8, y: 2.6, z: 0.8, size: 0.34, bg: "#c9f7d8" }); }, "orange");
    x.btn("🖥️ Use it", async () => { if (!id) { x.caption("First we need the id. Look it up!"); return; } if (srv) { x.caption("Your server is already standing there. And the network? Still theirs."); return; } srv = Kit.thing(x, "server", { parent: far.g, x: 0.3, y: 0.08, s: 0.8, name: "yours" }); await Kit.build(x, srv); x.caption("🖥️ <b>Your</b> server in <b>their</b> network. A destroy would only remove your server."); }, "green");
    x.btn("💣 Destroy", async () => { x.caption("💣 Only your own things go. What you merely <b>looked at</b> stays."); await t.work(1); if (srv) { await Kit.boom(x, srv); srv = null; } await Kit.hop(x, net.g, 0.15); }, "red");
  });

  R("types", (x) => {
    Kit.set(x, 11.4, 5.4, [0, 5, 12, 1]);
    const items = []; const clear = () => items.splice(0).forEach((g) => Kit.kill(g));
    const ball = (t, c, a, b, d = 0.3) => { const g = x.group({ x: a, y: b, z: d }); x.ball(0.4, c, { parent: g }); x.label(t, { parent: g, y: 0.68, size: 0.36 }); items.push(g); return g; };
    x.caption("The same pies, packed in four different ways.");
    x.btn("📋 list", async () => { clear(); x.caption("📋 <b>list</b>: a row with numbers, starting at <b>0</b>. The order counts. Doubles are fine."); for (const [i, t] of ["apple", "plum", "apple"].entries()) { const g = ball(t, [C.red, C.purple, C.red][i], -2.4 + i * 2.4, 0.9); x.label("[" + i + "]", { parent: g, y: -0.65, z: 0.4, size: 0.34, bg: "#fff6c9" }); await Kit.pop(x, g); } }, "orange");
    x.btn("🎨 set", async () => { clear(); x.caption("🎨 <b>set</b>: a bag. No order, and every thing <b>only once</b>."); const bag = Kit.thing(x, "bucket", { x: 0, z: 0, s: 2 }); items.push(bag.g); const bs = ["apple", "plum", "apple"].map((t, i) => ball(t, [C.red, C.purple, C.red][i], -2.6 + i * 2.6, 3.2)); await x.move(bs[0], { x: -0.4, y: 1.5 }, 0.4); await x.move(bs[1], { x: 0.4, y: 1.5 }, 0.4); await x.move(bs[2], { x: 0, y: 2 }, 0.35); await x.move(bs[2], { x: 4, y: 0.4 }, 0.5, { arc: 1 }); x.caption("🎨 The second apple bounces off: it's already in there."); }, "pink");
    x.btn("🗺️ map", async () => { clear(); x.caption("🗺️ <b>map</b>: drawers with names. You ask for “big”, not for number 2."); for (const [i, [k, v]] of [["small", "plum"], ["big", "apple"], ["xxl", "pumpkin"]].entries()) { const g = x.group({ x: -2.9 + i * 2.9, y: 0.8, z: 0 }); items.push(g); x.box(2.2, 1.3, 1, C.wood, { parent: g }); x.label(k, { parent: g, y: 0.95, z: 0.4, size: 0.34, bg: "#c9f7d8" }); x.label("“" + v + "”", { parent: g, y: 0, z: 0.6, size: 0.36 }); await Kit.pop(x, g); } }, "green");
    x.btn("🧾 object", async () => { clear(); x.caption("🧾 <b>object</b>: a form with fixed fields. Each field has its <b>own</b> type."); const s = Kit.sheet(x, ["name  = “apple”   ← text", "price = 4   ← number", "vegan = true   ← yes/no"], { w: 4.4, ls: 0.36, y: 1.4, color: C.orange, in: 0xfff3d0, fg: "#24213a" }); items.push(s.g); await Kit.pop(x, s.g); }, "blue");
  });

  R("expressions", (x) => {
    Kit.set(x, 11.6, 5, [0, 4.8, 12, 1.2]);
    x.box(10, 0.16, 1.1, 0x6b6880, { y: 0.6 }); for (let i = 0; i < 9; i++) x.cyl(0.14, 0.14, 1.2, 0x3b3857, { x: -4.6 + i * 1.15, y: 0.45, rx: Math.PI / 2 });
    const m = x.group({ y: 1.6 }); x.box(2.2, 1.7, 1.6, C.purple, { parent: m }); const lab = x.label("ƒ", { parent: m, z: 0.9, size: 0.6, bg: "#fff6c9" }); const wh = x.torus(0.35, 0.1, C.yellow, { parent: m, y: 1.2 }); let sp = 0.5; x.tick((dt) => (wh.rotation.z += dt * sp));
    const run = (title, cap, rows) => async () => { x.caption(cap); lab.setText(title); sp = 6; for (const [a, b] of rows) { const l = x.label(a, { x: -5, y: 1.2, z: 0.7, size: 0.4, bg: "#ffd9e8" }); await x.move(l, { x: -1 }, 0.55, { ease: "lin" }); Kit.kill(l); await Kit.hop(x, m, 0.08); if (b === null) { const t = x.label("🗑️ " + a, { x: 0, y: 1.6, z: 1, size: 0.36, bg: "#ffc9c9" }); await x.move(t, { y: 0.2, z: 2.6 }, 0.45); Kit.kill(t); } else { const r = x.label(b, { x: 1, y: 1.2, z: 0.7, size: 0.4, bg: "#c9f7d8" }); x.move(r, { x: 5 }, 1.4, { ease: "lin" }).then(() => x.move(r, { y: 0.2 }, 0.2)).then(() => Kit.kill(r)); } await x.wait(120); } sp = 0.5; await x.wait(900); };
    x.caption("Values go in on the left, pass through a machine, and come out changed.");
    x.btn("🔠 upper", run("upper( )", "<code>upper(\"pie\")</code>: a <b>function</b> takes a value and gives back a new one.", [["pie", "PIE"], ["cake", "CAKE"]]), "pink");
    x.btn("🔁 for", run("for s in …", "<code>[for s in shops : \"www.${s}\"]</code>: every item passes through once.", [["anna", "www.anna"], ["ben", "www.ben"], ["cleo", "www.cleo"]]), "green");
    x.btn("🧹 for … if", run("if open", "<code>[for s in shops : s if s.open]</code>: the machine throws out what doesn't fit.", [["anna 🟢", "anna"], ["ben 🔴", null], ["cleo 🟢", "cleo"]]), "orange");
    x.btn("❓ a ? b : c", run("prod ? 3 : 1", "<code>var.env == \"prod\" ? 3 : 1</code>: is it true? Then the first. If not, the second.", [["dev", "1"], ["prod", "3"]]), "blue");
  });

  R("loops", (x) => {
    Kit.set(x, 11.4, 5.4, [0, 4.8, 12, 1.1]);
    let S = [], mode = ""; const N = ["anna", "ben", "cleo", "dan"], CO = [C.pink, C.yellow, C.teal, C.orange], px = (i) => -3.9 + i * 2.6;
    const make = async (m) => { S.forEach((o) => o && Kit.kill(o.g)); mode = m; S = N.map((n, i) => { const o = Kit.thing(x, "server", { x: px(i), z: -0.2, name: m === "count" ? `[${i}]` : `["${n}"]`, color: CO[i], ls: 0.36 }); o.own = x.label(n, { parent: o.g, y: 0.75, z: 0.5, size: 0.32 }); return o; }); await Promise.all(S.map((o, i) => x.wait(i * 90).then(() => Kit.build(x, o)))); };
    x.caption("Four people, four servers. Numbers or names? It only matters when somebody leaves.");
    x.btn("🔢 count", async () => { await make("count"); x.caption("🔢 <b>count</b>: the servers have <b>numbers</b> [0] [1] [2] [3]. Looks fine. Now remove Ben."); }, "orange");
    x.btn("🗝️ for_each", async () => { await make("each"); x.caption("🗝️ <b>for_each</b>: every server has a <b>name</b>. Now remove Ben."); }, "green");
    x.btn("👋 Ben leaves", async () => {
      if (!mode || !S[1]) { x.caption("Build a fresh row first: count or for_each?"); return; }
      if (mode === "each") { await Kit.boom(x, S[1]); S[1] = null; x.caption("✅ Only <b>ben</b> is gone. Nobody else even looked up."); return; }
      x.caption("😱 The list gets shorter, so <b>everybody after Ben slips down</b> by one number…"); const nm = ["anna", "cleo", "dan"], cl = [0, 2, 3];
      for (let i = 1; i < 3; i++) { await Kit.shake(x, S[i].g); Kit.puff(x, [px(i), 0.7, 0.2], 0xff7a6b); S[i].own.setText(nm[i]); S[i].paint(CO[cl[i]]); await Kit.build(x, S[i], 0.3); } await Kit.boom(x, S[3], 0xff7a6b); S[1].gone = true; mode = ""; x.caption("💥 [1] and [2] were <b>rebuilt</b>, [3] was deleted. Cleo and Dan did nothing wrong!");
    }, "red");
  });

  R("graph", (x) => {
    Kit.set(x, 11.4, 5.6, [0, 5.6, 12, 1]);
    const N = { net: ["net", 0, -2, "network", 0], sub: ["wall", -2.6, -0.2, "firewall", 1], db: ["db", 2.6, -0.2, "database", 1], web: ["server", 0, 1.7, "server", 2], s3: ["bucket", 4.6, 1.4, "photos", 0] }, E = [["sub", "net"], ["db", "net"], ["web", "sub"], ["web", "db"]], T = {};
    E.forEach(([a, b]) => x.tube([[N[b][1], 0.1, N[b][2]], [(N[a][1] + N[b][1]) / 2, 0.12, (N[a][2] + N[b][2]) / 2], [N[a][1], 0.1, N[a][2]]], 0.06, C.purple));
    Object.entries(N).forEach(([k, [t, a, b, n]]) => (T[k] = Kit.thing(x, t, { x: a, z: b, name: n, ghost: true, w: 1.8, d: 1, ny: t === "net" ? 1 : undefined, s: t === "net" ? 1 : 0.85 })));
    const wave = (w) => Object.keys(N).filter((k) => N[k][4] === w);
    x.caption("An arrow means: “I need that one first.”");
    x.btn("🏗️ Build in waves", async () => { if (!T.net.ghost) { x.caption("Everything's built. Try destroying it!"); return; } for (let w = 0; w < 3; w++) { x.caption([`🌊 <b>Wave 1:</b> who needs nobody? The network and the photos. <b>At the same time!</b>`, "🌊 <b>Wave 2:</b> firewall and database. The network is there, so they can start.", "🌊 <b>Wave 3:</b> the server had to wait for both."][w]); await Promise.all(wave(w).map(async (k) => { await Kit.solid(x, T[k]); await Kit.hop(x, T[k].g); })); await x.wait(700); } }, "green");
    x.btn("💣 Destroy, backwards", async () => { if (T.net.ghost) { x.caption("Nothing to destroy yet."); return; } for (let w = 2; w >= 0; w--) { x.caption(["🔙 …and the network at the very end.", "🔙 Then firewall and database…", "🔙 Backwards: the server goes <b>first</b>."][w]); await Promise.all(wave(w).map((k) => Kit.ghost(x, T[k]))); await x.wait(600); } }, "red");
    x.btn("🌀 A cycle", async () => { x.caption("🌀 “I wait for you.” – “But I wait for <b>you</b>!” Terraform stops at once: <b>Error: Cycle</b>."); const a = x.tube([[-2.6, 0.7, 0], [0, 2.8, -0.6], [2.6, 0.7, 0]], 0.07, C.red), b = x.tube([[2.6, 0.5, 0.3], [0, 0.7, 2.6], [-2.6, 0.5, 0.3]], 0.07, C.red); await Promise.all([Kit.shake(x, T.sub.g, 0.2), Kit.shake(x, T.db.g, 0.2)]); await x.wait(1300); Kit.kill(a); Kit.kill(b); }, "purple");
  });

  R("lifecycle", (x) => {
    Kit.set(x, 11, 5, [0, 5.2, 11.8, 0.9], false);
    [-1, 1].forEach((s) => Kit.ground(x, 3, 4.4, { x: s * 3.9 })); x.box(4.9, 0.1, 4.4, 0x57b8ff, { y: -0.6 });
    const bridge = (c, z, n) => { const g = x.group({ y: 0.05, z }); x.box(5.2, 0.16, 1, c, { parent: g }); [-0.5, 0.5].forEach((d) => x.box(5.2, 0.07, 0.07, 0x8a5a3b, { parent: g, y: 0.5, z: d })); for (let i = 0; i < 6; i++) [-0.5, 0.5].forEach((d) => x.cyl(0.04, 0.04, 0.5, 0x8a5a3b, { parent: g, x: -2.5 + i, y: 0.25, z: d })); x.label(n, { parent: g, y: 1.1, size: 0.32 }); return g; };
    let cur = bridge(C.wood, 0, "bridge v1"), v = 1; const w = Kit.goat(x, { x: -3.6, y: 0, z: 0, ry: 1.2 });
    const next = (z) => bridge([C.wood, C.teal, C.orange, C.green][++v % 4], z, "bridge v" + v);
    x.caption("The bridge must be replaced. But the goat wants to cross, all day long.");
    x.btn("-/+ The normal way", async () => { x.caption("💥 Old bridge away <b>first</b>…"); await x.scaleTo(cur, 0.01, 0.3, { ease: "in" }); Kit.kill(cur); await x.move(w.g, { x: -2.6 }, 0.4); await Kit.say(x, w.g, "Hello?? 🐐", 900); cur = next(0); cur.scale.setScalar(0.01); await x.scaleTo(cur, 1, 0.5); await x.move(w.g, { x: 3.6 }, 0.9); x.caption("…then the new one. In between: <b>closed</b>. That's the default."); await x.move(w.g, { x: -3.6 }, 0.6, { arc: 1.5 }); }, "orange");
    x.btn("🌉 create_before_destroy", async () => { x.caption("🌉 The new bridge is built <b>next to</b> the old one…"); const n = next(-1.5); n.scale.setScalar(0.01); await x.scaleTo(n, 1, 0.5); await x.move(w.g, { z: -1.5 }, 0.3); await x.move(w.g, { x: 3.6 }, 0.9); await x.scaleTo(cur, 0.01, 0.3, { ease: "in" }); Kit.kill(cur); cur = n; x.caption("…everybody changes over, and only <b>then</b> the old one goes. Nobody noticed."); await Promise.all([x.move(n, { z: 0 }, 0.4), x.move(w.g, { x: -3.6, z: 0 }, 0.6, { arc: 1.5 })]); }, "green");
    x.btn("🛡️ prevent_destroy", async () => { x.caption("🛡️ “Tear it down!” – <b>“Error: Instance cannot be destroyed.”</b> The seat belt holds."); const l = Kit.lock(x, { x: 0, y: 1, z: 0.7, s: 1.6 }); await Kit.pop(x, l.g, 1.6); await Kit.shake(x, cur, 0.12); await x.wait(700); Kit.kill(l.g); }, "purple");
  });
})();
