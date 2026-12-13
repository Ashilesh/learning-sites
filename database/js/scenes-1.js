/* =========================================================
   3D scenes (1/4): shared builders + hero + parts 1-2 (welcome, sql)
   Each scene: Kit.register("<chapter-id>", (x) => { ... }), see kit.js for the x API.
   The builders live on Kit and are used by scenes-2/3/4 too.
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
  Kit.acorn = function (x, o = {}) {
    const g = x.group({ x: o.x, y: o.y, z: o.z, s: o.s, parent: o.parent });
    const b = x.ball(0.2, o.color ?? 0xd9914a, { parent: g, y: 0.2 }); b.scale.set(0.9, 1.15, 0.9);
    const c = x.ball(0.22, 0x8a5a3b, { parent: g, y: 0.33 }); c.scale.set(1, 0.6, 1);
    x.cyl(0.025, 0.03, 0.12, 0x6b4630, { parent: g, y: 0.5, outline: false });
    return { g, b };
  };
  /** the classic "database" drum: stacked discs, with a little face */
  Kit.db = function (x, o = {}) {
    const g = x.group({ x: o.x, y: o.y || 0, z: o.z, s: o.s, parent: o.parent });
    const r = o.r || 0.85, n = o.n || 3, h = o.h || 0.52, col = o.color ?? C.orange;
    const discs = [];
    for (let i = 0; i < n; i++) {
      const d = x.cyl(r, r, h, i % 2 ? (o.color2 ?? 0xffc078) : col, { parent: g, y: 0.06 + h / 2 + i * (h + 0.07) });
      x.ball(0.055, C.lime, { parent: d, x: r * 0.55, z: r * 0.84 });
      discs.push(d);
    }
    const H = n * (h + 0.07);
    if (o.face !== false) {
      const f = x.group({ parent: g, y: H - h * 0.45, z: r * 0.98 });
      [-0.2, 0.2].forEach((ex) => { x.ball(0.085, 0xffffff, { parent: f, x: ex }); x.ball(0.048, 0x1b1726, { parent: f, x: ex, z: 0.06 }); });
      x.mesh(new x.T.TorusGeometry(0.1, 0.02, 6, 12, Math.PI), 0x1b1726, { parent: f, y: -0.08, z: 0.04, rz: Math.PI, outline: false });
    }
    const lab = o.label ? x.label(o.label, { parent: g, y: H + 0.42, size: o.ls || 0.36, bg: o.bg || "#fffaf0" }) : null;
    return { g, discs, lab, H, r, col,
      wobble: () => Promise.all(discs.map((d, i) => x.wait(i * 70).then(() => Kit.hop(x, d, 0.14)))),
      paint: (c) => discs.forEach((d, i) => x.setColor(d, c ?? (i % 2 ? (o.color2 ?? 0xffc078) : col))) };
  };
  /** a server tower with window lights */
  Kit.tower = function (x, o = {}) {
    const g = x.group({ x: o.x, y: o.y || 0, z: o.z, parent: o.parent });
    const h = o.h || 2, w = o.w || 1.4, d = w * 0.8, col = o.color ?? C.steel;
    x.box(w + 0.2, 0.14, d + 0.2, 0x6b6880, { parent: g, y: 0.07 });
    const body = x.box(w, h - 0.14, d, col, { parent: g, y: 0.14 + (h - 0.14) / 2 });
    x.box(w + 0.16, 0.18, d + 0.16, o.roof ?? C.orange, { parent: g, y: h + 0.09 });
    const lights = [];
    const rows = Math.max(1, Math.floor((h - 0.5) / 0.42));
    for (let i = 0; i < rows; i++) for (const c of [-1, 1]) lights.push(x.box(w * 0.3, 0.16, 0.05, C.yellow, { parent: g, x: c * w * 0.2, y: 0.5 + i * 0.42, z: d / 2 + 0.01, outline: false }));
    const lab = o.label ? x.label(o.label, { parent: g, y: o.ly ?? h + 0.6, size: o.ls || 0.32, bg: o.bg || "#fffaf0" }) : null;
    return { g, body, lights, lab, h, w, col, dead: false };
  };
  Kit.dieTower = (x, t) => { t.dead = true; x.setColor(t.body, 0x6b6880); t.lights.forEach((l) => x.setColor(l, 0x3b3857)); return x.spin(t.g, { z: 0.12 }, 0.3); };
  Kit.reviveTower = (x, t) => { t.dead = false; x.setColor(t.body, t.col); t.lights.forEach((l) => x.setColor(l, C.yellow)); return x.spin(t.g, { z: 0 }, 0.3); };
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

  /* ---------- the animals ---------- */
  const SP = {
    squirrel: { c: 0xc8692e, b: 0xffe1bd }, bear: { c: 0x8a5a3b, b: 0xd8b08c }, fox: { c: 0xff7a2e, b: 0xfff3e0 },
    tortoise: { c: 0xa5d45f, b: 0xe9f5bd }, magpie: { c: 0x2c2a44, b: 0xfffaf0 }, hedgehog: { c: 0xc99a6c, b: 0xffe1bd },
    owl: { c: 0x9a6a43, b: 0xffe9b8 }, rabbit: { c: 0xe6def5, b: 0xffffff }, goat: { c: 0xf3ead9, b: 0xffffff }, mouse: { c: 0xb9b6c8, b: 0xeeeaf8 },
  };
  Kit.animal = function (x, kind, o = {}) {
    const T = x.T, p = SP[kind] || SP.squirrel;
    const g = x.group({ x: o.x, y: o.y, z: o.z, s: o.s, ry: o.ry, parent: o.parent });
    const inner = x.group({ parent: g });
    const col = o.color ?? p.c;
    [-0.15, 0.15].forEach((fx) => { const f = x.ball(0.12, kind === "magpie" ? C.orange : col, { parent: inner, x: fx, y: 0.07, z: 0.1 }); f.scale.set(1, 0.6, 1.4); });
    const body = x.ball(0.38, col, { parent: inner, y: 0.45 }); body.scale.set(1, 1.12, 0.9);
    const belly = x.ball(0.28, p.b, { parent: inner, y: 0.42, z: 0.15 }); belly.scale.set(0.95, 1.15, 0.8);
    const arms = [-1, 1].map((sd) => {
      const a = x.group({ parent: inner, x: sd * 0.33, y: 0.62, rz: sd * 0.5 });
      const m = x.ball(0.1, col, { parent: a, y: -0.14 }); m.scale.set(0.9, 2, 0.9);
      return a;
    });
    const head = x.ball(0.32, col, { parent: inner, y: 1.06 });
    const eyeR = kind === "owl" ? 0.11 : 0.05;
    [-0.12, 0.12].forEach((ex) => {
      if (kind === "owl") x.ball(eyeR, 0xffffff, { parent: head, x: ex, y: 0.04, z: 0.23 });
      x.ball(0.052, 0x1b1726, { parent: head, x: ex, y: 0.04, z: kind === "owl" ? 0.31 : 0.28 });
    });
    [-0.2, 0.2].forEach((ex) => x.ball(0.055, 0xff8fa8, { parent: head, x: ex, y: -0.08, z: 0.23 }));
    const beak = kind === "magpie" || kind === "owl";
    if (beak) x.cone(0.07, kind === "magpie" ? 0.3 : 0.16, C.orange, { parent: head, y: -0.04, z: kind === "magpie" ? 0.42 : 0.34, rx: Math.PI / 2, outline: false, seg: 8 });
    else { const m = x.ball(0.13, p.b, { parent: head, y: -0.08, z: 0.24 }); m.scale.set(1.1, 0.8, 0.9); x.ball(0.045, 0x1b1726, { parent: head, y: -0.03, z: 0.36 }); }
    const ear = (dx, y, r, h, c, rz) => x.cone(r, h, c, { parent: head, x: dx, y, rz, outline: false, seg: 10 });
    if (kind === "fox" || kind === "squirrel") [-1, 1].forEach((s) => ear(s * 0.19, 0.31, 0.1, 0.24, col, -s * 0.25));
    if (kind === "bear" || kind === "mouse") [-1, 1].forEach((s) => x.ball(kind === "mouse" ? 0.15 : 0.11, col, { parent: head, x: s * 0.23, y: 0.25 }));
    if (kind === "rabbit") [-1, 1].forEach((s) => { const e = x.ball(0.1, col, { parent: head, x: s * 0.12, y: 0.48, rz: -s * 0.12 }); e.scale.set(0.8, 2.6, 0.6); });
    if (kind === "goat") [-1, 1].forEach((s) => { ear(s * 0.12, 0.36, 0.06, 0.3, 0xb08d62, -s * 0.3); const e = x.ball(0.08, col, { parent: head, x: s * 0.34, y: 0.06 }); e.scale.set(1.6, 0.7, 0.6); });
    if (kind === "squirrel" || kind === "fox") {
      const t = x.ball(0.24, kind === "fox" ? col : 0xe08a45, { parent: inner, y: kind === "fox" ? 0.3 : 0.66, z: -0.42 });
      t.scale.set(0.85, kind === "fox" ? 0.9 : 1.9, 0.8);
      const tip = x.ball(0.16, kind === "fox" ? 0xffffff : 0xe08a45, { parent: inner, y: kind === "fox" ? 0.4 : 1.12, z: kind === "fox" ? -0.66 : -0.52 });
      x.tick((dt, tt) => { t.rotation.x = Math.sin(tt * 2.4 + o.x || 0) * 0.08; tip.position.x = Math.sin(tt * 2.4) * 0.05; });
    }
    if (kind === "tortoise") { const s = x.ball(0.46, 0x5f9b3a, { parent: inner, y: 0.5, z: -0.16 }); s.scale.set(1, 1.05, 0.75); }
    if (kind === "hedgehog") for (let i = 0; i < 16; i++) { const a = (i % 8) / 8 * Math.PI - 0.1, r = i < 8 ? 0.36 : 0.28; x.cone(0.07, 0.26, 0x6b4630, { parent: inner, x: Math.cos(a) * r, y: 0.42 + Math.sin(a) * r + (i < 8 ? 0 : 0.25), z: -0.3, rx: -1.1, outline: false, seg: 6 }); }
    if (kind === "magpie") { x.cone(0.14, 0.7, col, { parent: inner, y: 0.28, z: -0.5, rx: -2, outline: false, seg: 8 }); }
    if (o.scarf) x.torus(0.25, 0.06, o.scarf, { parent: inner, y: 0.82, rx: Math.PI / 2 });
    const tag = o.tag ? x.label(o.tag, { parent: g, y: o.ty || 1.78, size: o.ts || 0.32, bg: o.bg || "#fffaf0" }) : null;
    const ph = Math.random() * 6;
    const a = { g, inner, head, tag, arms, kind };
    x.tick((dt, t) => {
      inner.position.y = Math.abs(Math.sin(t * 2.1 + ph)) * 0.05;
      arms[0].rotation.x = Math.sin(t * 2.1 + ph) * 0.25;
      arms[1].rotation.x = -Math.sin(t * 2.1 + ph) * 0.25;
    });
    return a;
  };
  /** speech bubble above an object for a moment */
  Kit.say = async function (x, obj, text, ms = 1100, o = {}) {
    const l = x.label(text, { parent: obj, y: o.y ?? 2.3, size: o.size || 0.36, bg: o.bg || "#ffffff" });
    await Kit.pop2(x, l);
    await x.wait(ms);
    Kit.kill(l);
  };
  Kit.pop2 = (x, sp) => { const s = sp.scale.clone(); sp.scale.set(0.01, 0.01, 1); return x.anim(0.25, (k) => sp.scale.set(s.x * k, s.y * k, 1), { ease: "out" }); };
  Kit.hazel = (x, o = {}) => Kit.animal(x, "squirrel", { scarf: C.red, ...o });

  /* ================= HERO: the Acorn Shop ================= */
  R("hero", (x) => {
    x.cam(0, 5, 13, 1.2);
    x.fit = 12.5;
    x.sway = 0.12;
    Kit.ground(x, 12.4, 6.6);
    const db = Kit.db(x, { x: 3.1, z: -0.4, r: 1.25, h: 0.66, label: "the database" });
    // shop counter with a striped roof
    const shop = x.group({ x: -0.6, z: -0.5 });
    x.box(2.6, 0.9, 0.9, C.wood, { parent: shop, y: 0.45, z: 0.5 });
    [-1.2, 1.2].forEach((px) => x.cyl(0.06, 0.06, 2.6, 0x8a5a3b, { parent: shop, x: px, y: 1.3, z: 0.5 }));
    for (let i = 0; i < 6; i++) x.box(0.48, 0.12, 1.5, i % 2 ? 0xfffaf0 : C.red, { parent: shop, x: -1.2 + i * 0.48, y: 2.65, z: 0.45, rx: 0.25 });
    x.label("🌰 Acorn Shop", { parent: shop, y: 3.25, z: 0.6, size: 0.46, bg: "#ffe08a" });
    const hz = Kit.hazel(x, { x: -0.6, y: 0.12, z: -0.65, s: 1.05 });
    for (let i = 0; i < 3; i++) Kit.acorn(x, { x: -1.4 + i * 0.4, y: 0.9, z: 0.1, s: 0.8 });
    const q = [Kit.animal(x, "bear", { x: -3.1, z: 1.1, s: 1.1, ry: 0.5 }), Kit.animal(x, "fox", { x: -4.3, z: 1.7, ry: 0.5 }), Kit.animal(x, "hedgehog", { x: -5.4, z: 1.1, s: 0.85, ry: 0.5 })];
    const asks = [["Where is my honey?", "🍯 shelf 4"], ["Price of pie?", "🥧 7 acorns"], ["My last order?", "🧾 #10: 6 cookies"], ["Any tea left?", "🍵 200 cups"]];
    let n = 0;
    const ask = async () => {
      const [a, b] = asks[n++ % asks.length];
      x.caption(`❓ “${a}” Hazel doesn't search the shelves. She <b>asks the database</b>.`);
      await Kit.say(x, q[0].g, a, 700);
      await Kit.send(x, "❓", [-0.4, 1.9, 0.3], [3.1, 2.4, 0.6], 0.6);
      await db.wobble();
      await Kit.send(x, b, [3.1, 2.4, 0.8], [-3.1, 2.2, 1.1], 0.9, { bg: "#c9f7d8" });
      Kit.hop(x, q[0].g, 0.35);
      const f = q.shift();
      await x.move(f.g, { x: -6.4, z: 2.4 }, 0.5);
      q.push(f);
      await Promise.all(q.map((a, i) => x.move(a.g, { x: -3.1 - i * 1.15, z: i % 2 ? 1.7 : 1.1 }, 0.4)));
      x.caption("✅ Answered in a blink, however many shelves there are.");
    };
    x.caption("Hazel's shop has thousands of things to remember. Press a button and see who remembers them.");
    x.btn("❓ Ask", ask, "orange");
    x.btn("💾 Save an order", async () => {
      x.caption("💾 A new order is written down <b>once</b>, and never forgotten, not even when the lights go out.");
      const c = Kit.blk(x, "🧾 order #11", C.yellow, [-0.6, 1.7, 0.6], [1.5, 0.6, 0.12], { ls: 0.28 });
      await Kit.pop(x, c.g);
      await x.move(c.g, { x: 3.1, y: 3, z: 0.2 }, 0.8, { arc: 1 });
      await Promise.all([x.move(c.g, { y: 1 }, 0.35), x.scaleTo(c.g, 0.05, 0.35)]);
      Kit.kill(c.g);
      await db.wobble();
    }, "green");
    x.btn("🐦‍⬛ Mags!", async () => {
      x.caption("🐦‍⬛ Mags the magpie loves shiny data…");
      const m = Kit.animal(x, "magpie", { x: 7, y: 3.2, z: 1.4, ry: -0.8 });
      await x.move(m.g, { x: 4.5, y: 2.4, z: 0.9 }, 0.7);
      const sh = x.ball(1.95, C.teal, { x: 3.1, y: 1.1, z: -0.4, opacity: 0.35 });
      await Kit.pop(x, sh);
      x.caption("🛡️ …but this database has locks, rules and guards. <b>Off you go, Mags!</b>");
      await Promise.all([x.move(m.g, { x: 8.5, y: 4.2 }, 0.6, { arc: 0.8 }), x.spin(m.g, { z: -6 }, 0.6)]);
      Kit.kill(m.g);
      await x.fade(sh, 0, 0.5);
      Kit.kill(sh);
    }, "purple");
  });

  /* ================= what-is: the acorn library ================= */
  R("what-is", (x) => {
    x.cam(0, 4.6, 11.5, 1.5);
    x.fit = 10.5;
    Kit.ground(x, 10.5, 5.6);
    const sh = x.group({ x: 1.7, z: -0.9 });
    const COL = [C.pink, C.yellow, C.teal, C.purple, C.orange, C.lime];
    x.box(5.3, 3.5, 0.12, 0x8a5a3b, { parent: sh, y: 1.75, z: -0.36 });
    for (let r = 0; r < 4; r++) x.box(5.4, 0.12, 0.85, C.wood, { parent: sh, y: 0.1 + r * 1.1 });
    const drawers = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 5; c++) {
      const g = x.group({ parent: sh, x: -2.08 + c * 1.04, y: 0.68 + r * 1.1 });
      const b = x.box(0.92, 0.88, 0.7, COL[(r * 2 + c) % 6], { parent: g });
      x.ball(0.06, INK, { parent: g, y: -0.18, z: 0.38 });
      x.label(String.fromCharCode(65 + r * 5 + c), { parent: g, y: 0.14, z: 0.4, size: 0.3, bg: "#fffaf0" });
      drawers.push({ g, b, full: r * 5 + c });
    }
    const hz = Kit.hazel(x, { x: -3.2, z: 0.9, s: 1.15, ry: 0.5, tag: "Hazel" });
    let k = 0;
    const items = [["🍪 Cookie", 2], ["🍯 Honey", 7], ["🥧 Pie", 14], ["🍵 Tea", 11], ["🥜 Nuts", 13]].map(([t, i]) => [t, i]);
    const pull = (d, on) => x.move(d.g, { z: on ? 0.75 : 0 }, 0.35);
    const pos = (d) => [1.7 + d.g.position.x, d.g.position.y + 0.5, 0.2];
    let saved = null;
    x.caption("A database is a shelf with a <b>clever system</b>, plus a librarian who knows it by heart.");
    x.btn("💾 Put away", async () => {
      const [t] = items[k % items.length];
      const L = t.split(" ")[1][0];
      const d = drawers[L.charCodeAt(0) - 65] || drawers[0];
      x.caption(`💾 ${t}? It starts with <b>${L}</b>, so it belongs in drawer ${L}. Everything has <b>one</b> right place.`);
      const l = await Kit.send(x, t, [-3.2, 2.4, 1.1], [pos(d)[0], pos(d)[1] + 0.5, 1.2], 0.8, { keep: true });
      await pull(d, true);
      await x.move(l, { y: pos(d)[1] - 0.3 }, 0.3);
      Kit.kill(l);
      await pull(d, false);
      saved = [t, d, L]; k++;
    }, "green");
    x.btn("🔍 Find", async () => {
      const [t, d, L] = saved || ["🍪 Cookie", drawers[2], "C"];
      x.caption(`🔍 “${t}, please!” Hazel goes <b>straight</b> to drawer ${L}. No rummaging.`);
      await x.move(hz.g, { x: -1.8, z: 1.4 }, 0.4, { arc: 0.4 });
      await pull(d, true);
      await Kit.send(x, t, pos(d), [-1.8, 2.5, 1.5], 0.7, { bg: "#c9f7d8" });
      await pull(d, false);
      await x.move(hz.g, { x: -3.2, z: 0.9 }, 0.4, { arc: 0.4 });
    }, "orange");
    x.btn("😵 Without a system", async () => {
      x.caption("😵 Same things, no system: open <b>every</b> drawer until you get lucky…");
      for (const d of drawers.slice(0, 13)) { pull(d, true).then(() => pull(d, false)); await x.wait(170); }
      await Kit.say(x, hz.g, "phew… found it", 700);
    }, "red");
  });

  /* ================= why-not-files ================= */
  R("why-not-files", (x) => {
    x.cam(0, 4.6, 11, 1.1);
    x.fit = 10;
    Kit.ground(x, 10, 5.4);
    const table = x.group({});
    x.box(3.6, 0.16, 2, C.wood, { parent: table, y: 0.8 });
    [[-1.6, -0.8], [1.6, -0.8], [-1.6, 0.8], [1.6, 0.8]].forEach(([a, b]) => x.cyl(0.08, 0.08, 0.75, 0x8a5a3b, { parent: table, x: a, y: 0.38, z: b }));
    const book = x.group({ y: 0.95 });
    const pages = [-1, 1].map((s) => x.box(1.05, 0.1, 1.35, 0xfffaf0, { parent: book, x: s * 0.54, rz: s * 0.06 }));
    x.box(2.25, 0.05, 1.45, C.red, { parent: book, y: -0.07 });
    const num = x.label("🍯 honey: 8", { y: 2.05, size: 0.46, bg: "#fff6c9" });
    const A = Kit.animal(x, "bear", { x: -3.4, z: 0.4, ry: 0.9, s: 1.1, tag: "Bruno" });
    const B = Kit.animal(x, "fox", { x: 3.4, z: 0.4, ry: -0.9, s: 1.05, tag: "Fern" });
    const reset = () => { num.setText("🍯 honey: 8"); pages.forEach((p) => x.setColor(p, 0xfffaf0)); book.position.set(0, 0.95, 0); book.rotation.set(0, 0, 0); book.scale.setScalar(1); };
    x.caption("One notebook, two writers. What could go wrong? Press a button!");
    x.btn("✍️ Both write", async () => {
      reset();
      x.caption("👀 Bruno and Fern both read: <b>8 jars</b>.");
      await Promise.all([Kit.say(x, A.g, "8 − 3 = 5", 900), Kit.say(x, B.g, "8 − 2 = 6", 900)]);
      await x.move(A.g, { x: -2.3 }, 0.3); num.setText("🍯 honey: 5"); await x.move(A.g, { x: -3.4 }, 0.3);
      await x.move(B.g, { x: 2.3 }, 0.3); num.setText("🍯 honey: 6 ❌"); await x.move(B.g, { x: 3.4 }, 0.3);
      x.caption("😱 5 jars were sold, but the book says 6. Bruno's change is gone: a <b>lost update</b>.");
    }, "pink");
    x.btn("💥 Crash mid-write", async () => {
      reset();
      x.caption("✍️ Hazel is copying the whole file…");
      await x.wait(500);
      x.setColor(pages[1], 0x9a8f8a);
      num.setText("🍯 hon▒▒");
      await Kit.shake(x, book, 0.2);
      x.caption("💥 Lights out in the middle! <b>Half a file</b>: neither the old one nor the new one.");
    }, "red");
    x.btn("📚 A million lines", async () => {
      reset();
      x.caption("📚 The book grows and grows…");
      await x.scaleTo(book, { x: 1, y: 14, z: 1 }, 0.9);
      await x.move(num, { y: 3 }, 0.2);
      num.setText("where is Fern??");
      await Kit.say(x, B.g, "reading line 734,112…", 1100);
      await x.move(num, { y: 2.05 }, 0.2);
      reset();
      x.caption("🐢 Without an index, every question means reading <b>everything</b>.");
    }, "orange");
    x.btn("🗄️ Use a database", async () => {
      reset();
      await x.scaleTo(book, 0.05, 0.3);
      const db = Kit.db(x, { y: 0.88, r: 0.7, h: 0.34 });
      num.setText("🍯 honey: 8");
      await Kit.pop(x, db.g);
      x.caption("🗄️ Bruno first, Fern waits a <b>millisecond</b>…");
      await Kit.flyKill(x, C.brown, [-3, 1.2, 0.4], [0, 1.8, 0], 0.4); num.setText("🍯 honey: 5"); await db.wobble();
      await Kit.flyKill(x, C.orange, [3, 1.2, 0.4], [0, 1.8, 0], 0.4); num.setText("🍯 honey: 3 ✅"); await db.wobble();
      x.caption("✅ 8 − 3 − 2 = <b>3</b>. Correct, safe and quick. That's the job of a database.");
      await x.wait(1500);
      await x.scaleTo(db.g, 0.01, 0.3); Kit.kill(db.g);
      await x.scaleTo(book, 1, 0.3);
    }, "green");
  });

  /* ================= family: islands ================= */
  R("family", (x) => {
    x.cam(0, 8, 13.5, 0.3);
    x.fit = 13.5;
    x.world = { trees: 0 };
    const sea = x.cyl(8, 8, 0.2, x.isDark() ? 0x24467a : 0x6ccbf5, { y: -0.25, seg: 48, outline: false });
    const I = [
      ["📋 Relational", C.yellow, -4.6, -2.3, "Tables with rows and columns. Rules, joins, SQL. <b>Postgres, MySQL, SQLite</b>."],
      ["📁 Document", C.green, 0, -2.9, "Whole folders of nested data (JSON). <b>MongoDB, Firestore</b>."],
      ["🗝️ Key-value", C.red, 4.6, -2.3, "One key, one value, wow so fast. <b>Redis, DynamoDB, Aerospike</b>."],
      ["🧱 Wide-column", C.purple, -5, 1.3, "Sorted rows inside huge partitions; loves writes. <b>ScyllaDB, Cassandra</b>."],
      ["🕸️ Graph", C.pink, -1.8, 2.2, "Dots and lines: who knows whom. <b>Neo4j</b>."],
      ["📈 Time-series", C.orange, 1.8, 2.2, "Heartbeats and temperatures over time. <b>InfluxDB, TimescaleDB</b>."],
      ["🧲 Search & vector", C.teal, 5, 1.3, "Find by words or by meaning. <b>Elasticsearch, Qdrant</b>."],
    ];
    const isl = I.map(([t, c, ix, iz, d], i) => {
      const g = x.group({ x: ix, z: iz });
      x.cyl(1.15, 1.4, 0.4, x.isDark() ? 0x8a7a55 : 0xffe1a1, { parent: g, seg: 9 });
      x.cyl(0.95, 1.1, 0.16, x.isDark() ? 0x4d7a45 : 0xa8dc72, { parent: g, y: 0.26, seg: 9 });
      const m = x.group({ parent: g, y: 0.34 });
      if (i === 0) for (let r = 0; r < 3; r++) for (let k = 0; k < 3; k++) x.box(0.34, 0.22, 0.2, r === 2 ? C.orange : c, { parent: m, x: -0.36 + k * 0.36, y: 0.15 + r * 0.25 });
      if (i === 1) for (let k = 0; k < 3; k++) x.box(0.8, 0.6, 0.1, [c, C.mint, C.lime][k], { parent: m, y: 0.32 + k * 0.08, z: 0.3 - k * 0.25 });
      if (i === 2) { Kit.key(x, C.gold, { parent: m, x: -0.4, y: 0.7, s: 1.1 }); x.box(0.7, 0.4, 0.5, c, { parent: m, y: 0.2 }); }
      if (i === 3) for (let k = 0; k < 4; k++) x.box(0.3 + k * 0.28, 0.18, 0.4, k % 2 ? 0xc8a8ff : c, { parent: m, x: -0.45 + (0.3 + k * 0.28) / 2, y: 0.12 + (3 - k) * 0.21 });
      if (i === 4) { const P = [[-0.5, 0.3, 0], [0.45, 0.4, 0.2], [0, 0.95, 0], [0.1, 0.25, -0.5]]; P.forEach((p) => x.ball(0.14, c, { parent: m, x: p[0], y: p[1], z: p[2] })); [[0, 1], [0, 2], [1, 2], [2, 3], [1, 3]].forEach(([a, b]) => x.line([P[a], P[b]], INK, { parent: m })); }
      if (i === 5) [0.3, 0.6, 0.4, 0.85, 0.65].forEach((h, k) => x.box(0.2, h, 0.2, k === 3 ? C.red : c, { parent: m, x: -0.5 + k * 0.25, y: h / 2 }));
      if (i === 6) { x.torus(0.3, 0.07, c, { parent: m, y: 0.72 }); x.box(0.1, 0.5, 0.1, 0x8a5a3b, { parent: m, x: 0.32, y: 0.3, rz: 0.75 }); }
      const l = x.label(t, { parent: g, y: 1.75, size: 0.36 });
      const o = { g, m, d, t };
      x.click(g, () => go(o));
      x.tick((dt, tt) => { g.position.y = Math.sin(tt * 1.2 + i) * 0.05; });
      return o;
    });
    const boat = x.group({ x: 0, z: 0.1 });
    const hull = x.ball(0.5, 0x8a5a3b, { parent: boat, y: 0.05 }); hull.scale.set(1.3, 0.5, 0.7);
    Kit.hazel(x, { parent: boat, y: 0.15, s: 0.6 });
    let cur = 0, sailing = false;
    async function go(o) {
      if (sailing) return; sailing = true;
      cur = isl.indexOf(o);
      const p = o.g.position, l = Math.hypot(p.x, p.z) || 1;
      await x.move(boat, { x: p.x - (p.x / l) * 1.7, z: p.z - (p.z / l) * 1.5 }, 0.8);
      x.caption(`${o.t}: ${o.d}`);
      await x.spin(o.m, { y: o.m.rotation.y + Math.PI * 2 }, 0.8);
      sailing = false;
    }
    x.caption("⛵ Seven islands, one family. <b>Tap an island</b>, or sail to the next one.");
    x.btn("⛵ Next island", () => go(isl[(cur + 1) % 7]), "blue");
  });

  /* ================= query-life: six rooms ================= */
  R("query-life", (x) => {
    x.cam(0, 6, 13.5, 0.8);
    x.fit = 13.5;
    Kit.ground(x, 13.4, 5.6);
    const S = [
      ["🚪 Door", C.pink, "🚪 <b>Connection</b>: who are you, and may you come in? Password checked, seat given."],
      ["📖 Parser", C.yellow, "📖 <b>Parser</b>: is this proper SQL? Do those tables exist? The text becomes a tree."],
      ["🧭 Planner", C.teal, "🧭 <b>Planner</b>: twenty ways to answer. Which is cheapest? Takes the index!"],
      ["⚙️ Executor", C.orange, "⚙️ <b>Executor</b>: follows the plan step by step: “page 12, please.”"],
      ["🧠 Memory", C.purple, "🧠 <b>Buffer pool</b>: is page 12 already in RAM? If yes: 100 nanoseconds. Not today…"],
      ["💽 Disk", C.blue, "💽 <b>Disk</b>: fetch the page. A thousand times slower than RAM, so we keep a copy in memory."],
    ];
    const rooms = S.map(([t, c, d], i) => {
      const sx = -5.2 + i * 2.1;
      const g = x.group({ x: sx, z: -0.7 });
      x.box(1.8, 1.7, 0.12, c, { parent: g, y: 0.85, z: -0.8 });
      x.box(0.12, 1.2, 1.5, c, { parent: g, x: -0.9, y: 0.6, z: -0.05 });
      x.box(1.8, 0.06, 1.6, 0xfffaf0, { parent: g, y: 0.03 });
      x.label(t, { parent: g, y: 2.1, z: -0.7, size: 0.33 });
      return { g, d, c, sx };
    });
    x.box(0.7, 0.5, 0.4, C.lime, { x: -5.1, y: 0.3, z: -0.9 });
    x.box(0.9, 0.7, 0.2, 0xfffaf0, { x: -3.1, y: 0.5, z: -1.1 });
    const comp = x.group({ x: -1, y: 0.6, z: -1 }); x.torus(0.34, 0.07, C.gold, { parent: comp }); const needle = x.box(0.08, 0.55, 0.06, C.red, { parent: comp });
    const gear = x.cyl(0.4, 0.4, 0.2, 0x6b6880, { x: 1.1, y: 0.6, z: -1, rx: Math.PI / 2, seg: 8 });
    for (let i = 0; i < 4; i++) x.box(0.3, 0.3, 0.1, i === 2 ? C.lime : 0xc8a8ff, { x: 3 + (i % 2) * 0.4, y: 0.4 + Math.floor(i / 2) * 0.4, z: -1 });
    const disk = Kit.db(x, { x: 5.35, z: -0.9, r: 0.5, h: 0.28, color: C.blue, color2: 0x9cc4ff });
    x.tick((dt, t) => { needle.rotation.z = Math.sin(t * 1.5) * 1.2; gear.rotation.y += dt * 0.8; });
    let hot = false;
    const go = async () => {
      const q = Kit.blk(x, "SELECT … 🍯", C.cream, [-6.6, 0.9, 1], [1.35, 0.5, 0.12], { ls: 0.24 });
      for (let i = 0; i < 6; i++) {
        const r = rooms[i];
        if (hot && i === 4) x.caption("🧠 <b>Buffer pool</b>: page 12 is still here from last time! No trip to the disk.");
        else x.caption(r.d);
        await x.move(q.g, { x: r.sx }, 0.55, { arc: 0.5 });
        if (i === 3) await x.spin(gear, { y: gear.rotation.y }, 0.2);
        if (hot && i === 4) { await Kit.hop(x, q.g, 0.4); break; }
        if (i === 5) await disk.wobble();
        await x.wait(950);
      }
      q.l.setText("🍯 9 acorns ✅"); x.setColor(q.b, C.lime);
      x.caption(hot ? "⚡ The second time, the answer came <b>from memory</b>." : "🎁 The answer travels back. All this in about <b>a millisecond</b>.");
      await x.move(q.g, { x: -6.6 }, 1.2, { arc: 1.2 });
      Kit.kill(q.g);
      hot = true;
    };
    x.caption("Follow one question through the six rooms of a database.");
    x.btn("▶ Send a question", go, "orange");
    x.btn("🧹 Empty the memory", async () => { hot = false; x.caption("🧹 Memory is cold again (like after a restart). The next question must go to the disk."); }, "blue");
  });

  /* ================= tables ================= */
  R("tables", (x) => {
    x.cam(0, 4.8, 12.5, 2);
    x.fit = 11.5;
    Kit.ground(x, 11.4, 4.6);
    const W = [1, 1.5, 1.6, 1.8];
    const mk = (cells, y, cols, dx = -1.7) => Kit.row(x, cells.map((t, i) => [t, W[i], cols[i]]), [dx, y, 0], { ls: 0.27 });
    const head = mk(["🔑 id", "name", "species", "town"], 3.1, [C.gold, C.orange, C.orange, C.orange]);
    const data = [["1", "Bruno", "bear", "Oakville"], ["2", "Fern", "fox", "Pinewood"], ["3", "Pip", "hedgehog", "Oakville"]];
    const rows = data.map((d, i) => mk(d, 2.5 - i * 0.58, [C.yellow, 0xfffaf0, 0xfffaf0, 0xfffaf0]));
    x.label("animals", { x: -1.7, y: 3.75, size: 0.4, bg: "#ffd9b0" });
    const ord = Kit.row(x, [["order 7", 1.3, C.teal], ["animal_id = 1", 1.8, C.yellow]], [3.9, 1.2, 0.4], { ls: 0.26 });
    x.label("orders", { x: 3.9, y: 1.8, z: 0.4, size: 0.34, bg: "#c2f0f2" });
    let extra = null;
    const drop = async (cells, bad, why) => {
      const r = mk(cells, 5.4, [C.yellow, 0xfffaf0, 0xfffaf0, 0xfffaf0]);
      await x.move(r.g, { y: 0.78 }, 0.6, { ease: "in" });
      if (bad) {
        Kit.paint(x, r, C.red);
        await Kit.shake(x, r.g, 0.2);
        x.caption(why);
        await x.move(r.g, { y: 1.6, z: 6, x: 3 }, 0.6, { arc: 1.5 });
        Kit.kill(r.g);
      }
      return r;
    };
    x.caption("A <b>table</b> is like a grid: each <b>row</b> is one animal, each <b>column</b> one kind of fact. 🔑 marks the primary key.");
    x.btn("➕ Good row", async () => {
      if (extra) { await x.fade(extra.g, 0, 0.2); Kit.kill(extra.g); extra = null; }
      extra = await drop(["4", "Tilda", "tortoise", "Riverside"]);
      x.caption("➕ <code>INSERT</code>: a new animal with its own number. It fits every rule, so it stays.");
    }, "green");
    x.btn("👯 Same id", async () => { x.caption("👯 Another number 1?"); await drop(["1", "Bob", "bear", "Oakville"], true, "🚫 <b>Primary key</b>: number 1 is taken. Two animals never share a key."); }, "red");
    x.btn("👻 No name", async () => { x.caption("👻 An animal without a name?"); await drop(["5", "NULL", "cat", "Oakville"], true, "🚫 <b>NOT NULL</b>: a name is required here."); }, "purple");
    x.btn("🔗 Follow the link", async () => {
      x.caption("🔗 The order doesn't copy Bruno's details. It stores his <b>number</b>: a <b>foreign key</b>.");
      const l = x.tube([[3.2, 1.5, 0.6], [2.4, 2.6, 1], [0.9, 2.5, 0.3]], 0.05, C.red);
      await Kit.flyKill(x, C.red, [3.9, 1.5, 0.6], [0.6, 2.5, 0.4], 0.8, 0.8);
      Kit.paint(x, rows[0], C.lime);
      x.caption("➡️ animal_id = 1 leads to <b>Bruno, bear, Oakville</b>. If he moves house, we change <b>one</b> row.");
      await x.wait(1800);
      Kit.paint(x, rows[0]); Kit.kill(l);
    }, "teal");
  });

  /* ================= sql: the sieve machine ================= */
  R("sql", (x) => {
    x.cam(0, 5, 12, 1.5);
    x.fit = 11.5;
    Kit.ground(x, 11.6, 4.8);
    const D = [["🍪", 3, "sweet"], ["🥧", 7, "sweet"], ["🍲", 5, "savoury"], ["🍯", 9, "sweet"], ["🥜", 4, "savoury"], ["🍵", 2, "drink"]];
    const COL = { sweet: C.pink, savoury: C.orange, drink: C.teal };
    const gate = (px, t, c) => { const g = x.group({ x: px }); [-1, 1].forEach((s) => x.cyl(0.09, 0.09, 2.4, 0x8a5a3b, { parent: g, z: s * 1.05, y: 1.2 })); const b = x.box(0.35, 0.45, 2.5, c, { parent: g, y: 2.4 }); const l = x.label(t, { parent: g, y: 3, size: 0.34 }); return { g, b, l }; };
    x.box(10.6, 0.16, 1.5, 0x6b6880, { y: 0.1 });
    const g1 = gate(-1.9, "FROM snacks", C.yellow), g2 = gate(0.5, "WHERE", C.green), g3 = gate(2.8, "ORDER / LIMIT", C.blue);
    let items = [];
    const reset = () => { items.forEach((i) => Kit.kill(i.g)); items = D.map(([e, p, k], i) => { const b = Kit.blk(x, e, COL[k], [-5.2 + (i % 3) * 0.95, 0.6, i < 3 ? -0.4 : 0.4], [0.8, 0.8, 0.66], { ls: 0.42 }); x.label(String(p), { parent: b.g, y: 0.62, size: 0.26, bg: "#fff6c9" }); return Object.assign(b, { p, k, e }); }); };
    reset();
    const run = async (sql, test, sort, lim, w, o) => {
      reset();
      g2.l.setText(w); g3.l.setText(o);
      x.caption(`<code>${sql}</code>`);
      await x.wait(700);
      const keep = items.filter(test), out = items.filter((i) => !test(i));
      await Promise.all(items.map((it, i) => x.move(it.g, { x: -0.7 - (i % 3) * 0.0 - Math.floor(i / 3) * 0.95 + 0.1, z: -0.6 + (i % 3) * 0.6 }, 0.8)));
      await Promise.all(out.map((it, i) => x.wait(i * 90).then(() => x.move(it.g, { y: -3, z: 3 }, 0.6, { ease: "in" }))));
      if (sort) keep.sort(sort);
      const fin = keep.slice(0, lim || 9), cut = keep.slice(lim || 9);
      await Promise.all(fin.map((it, i) => x.move(it.g, { x: 5 - i * 0.92, z: 0 }, 0.9, { arc: 0.7 })));
      await Promise.all(cut.map((it) => x.move(it.g, { x: 2.4, y: -3, z: 3 }, 0.6, { ease: "in" })));
      x.caption(`✅ ${fin.length} snack${fin.length === 1 ? "" : "s"} left. You said <b>what</b> you want; the database worked out <b>how</b>.`);
    };
    x.caption("SQL is a machine with sieves: rows go in, only the ones you asked for come out.");
    x.btn("price &lt; 5", () => run("SELECT * FROM snacks WHERE price &lt; 5", (i) => i.p < 5, null, 0, "WHERE price < 5", "–"), "green");
    x.btn("sweet, dearest first", () => run("… WHERE kind = 'sweet' ORDER BY price DESC", (i) => i.k === "sweet", (a, b) => b.p - a.p, 0, "kind = 'sweet'", "ORDER BY price ↓"), "pink");
    x.btn("top 2 cheapest", () => run("… ORDER BY price LIMIT 2", () => true, (a, b) => a.p - b.p, 2, "(no WHERE)", "LIMIT 2"), "blue");
  });

  /* ================= joins: puzzle match ================= */
  R("joins", (x) => {
    x.cam(0, 5, 12.5, 1.9);
    x.fit = 11.5;
    Kit.ground(x, 11.6, 5.8);
    const A = [["1 🐻 Bruno", C.orange], ["2 🦊 Fern", C.yellow], ["3 🦔 Pip", C.lime], ["6 🐰 Ziggy", C.pink]];
    const B = [["→1 🍯 honey", 0], ["→2 🍪 cookie", 1], ["→1 🥧 pie", 0], ["→? 🥜 nuts", -1]];
    x.label("animals", { x: -4.2, y: 3.8, size: 0.4, bg: "#ffd9b0" });
    x.label("orders", { x: 4.2, y: 3.8, size: 0.4, bg: "#c2f0f2" });
    const L = A.map(([t, c], i) => { const b = Kit.blk(x, t, c, [-4.2, 3 - i * 0.72, 0], [1.9, 0.58, 0.4], { ls: 0.28 }); x.ball(0.14, c, { parent: b.g, x: 1.0 }); return b; });
    const Rr = B.map(([t], i) => Kit.blk(x, t, C.teal, [4.2, 3 - i * 0.72, 0], [1.9, 0.58, 0.4], { ls: 0.28 }));
    let out = [];
    const run = async (kind, text) => {
      out.forEach((o) => Kit.kill(o)); out = [];
      [...L, ...Rr].forEach((b) => x.setColor(b.b, b.color));
      x.caption(text);
      const pairs = [];
      B.forEach(([, a], j) => { if (a >= 0) pairs.push([a, j]); });
      const list = kind === "anti" ? [] : pairs.slice();
      if (kind === "left" || kind === "full" || kind === "anti") A.forEach((_, i) => { if (!pairs.some((p) => p[0] === i)) list.push([i, -1]); });
      if (kind === "full") B.forEach((_, j) => { if (!pairs.some((p) => p[1] === j)) list.push([-1, j]); });
      list.sort((a, b) => (a[0] < 0 ? 9 : a[0]) - (b[0] < 0 ? 9 : b[0]));
      for (let k = 0; k < list.length; k++) {
        const [a, j] = list[k], y = 3 - k * 0.66;
        const g = x.group({ x: 0, y, z: 0.6 });
        const l = Kit.blk(x, a >= 0 ? A[a][0].slice(2) : "NULL", a >= 0 ? A[a][1] : C.grey, [-4.2, 0, 0], [1.45, 0.54, 0.36], { ls: 0.27, parent: g });
        const r = Kit.blk(x, j >= 0 ? B[j][0].slice(3) : "NULL", j >= 0 ? C.teal : C.grey, [4.2, 0, 0], [1.45, 0.54, 0.36], { ls: 0.27, parent: g });
        out.push(g);
        await Promise.all([x.move(l.g, { x: -0.74 }, 0.4), x.move(r.g, { x: 0.74 }, 0.4)]);
      }
    };
    x.caption("Two lists, one shared number. A <b>join</b> clicks matching pieces together. Pick one!");
    x.btn("INNER", () => run("inner", "🧩 <b>INNER JOIN</b>: only pairs that match. Pip, Ziggy and the lonely nuts are left out. Bruno appears <b>twice</b>."), "green");
    x.btn("LEFT", () => run("left", "⬅️ <b>LEFT JOIN</b>: every animal, even without orders. Missing pieces become <b>NULL</b>."), "orange");
    x.btn("FULL", () => run("full", "↔️ <b>FULL JOIN</b>: everybody from both sides, matched or not."), "blue");
    x.btn("Who has none?", () => run("anti", "🕵️ <b>LEFT JOIN … WHERE order IS NULL</b>: animals that never ordered. Send them a coupon!"), "pink");
  });

  /* ================= power-sql: sorting into piles ================= */
  R("power-sql", (x) => {
    x.cam(0, 5.4, 12.5, 1.1);
    x.fit = 11.5;
    Kit.ground(x, 11.6, 6);
    const K = [["sweet", C.pink], ["savoury", C.orange], ["drink", C.teal]];
    const D = [[0, 3], [0, 7], [1, 5], [0, 9], [1, 4], [2, 2], [0, 4], [2, 3], [1, 6]];
    const tray = K.map(([n, c], i) => { const g = x.group({ x: -3.6 + i * 3.6, z: -0.6 }); x.box(2.4, 0.16, 1.8, c, { parent: g, y: 0.1 }); const l = x.label(n, { parent: g, y: 0.3, z: 1.15, size: 0.36 }); return { g, l }; });
    let items = [], tags = [];
    const clean = () => { tags.forEach((t) => Kit.kill(t)); tags = []; };
    const spread = async (now) => {
      clean();
      if (!items.length) items = D.map(([k, p], i) => { const b = Kit.blk(x, String(p), K[k][1], [0, 0.4, 2], [0.66, 0.62, 0.6], { ls: 0.38 }); return Object.assign(b, { k, p }); });
      if (now) items.forEach((b, i) => b.g.position.set(-4.4 + i * 1.1, 0.35, 2.1)); // tweens only run once the scene is mounted
      else await Promise.all(items.map((b, i) => x.move(b.g, { x: -4.4 + i * 1.1, y: 0.35, z: 2.1 }, 0.4)));
    };
    spread(true);
    const group = async () => {
      const n = [0, 0, 0];
      await Promise.all(items.map((b, i) => { const s = n[b.k]++; return x.wait(i * 60).then(() => x.move(b.g, { x: tray[b.k].g.position.x - 0.7 + (s % 2) * 0.75 + 0.3, y: 0.5 + Math.floor(s / 2) * 0.64, z: -0.6 }, 0.45, { arc: 1.2 })); }));
      return n;
    };
    const tag = (i, t, bg) => { const l = x.label(t, { x: tray[i].g.position.x, y: 2.5, z: -0.4, size: 0.4, bg: bg || "#fff6c9" }); Kit.pop2(x, l); tags.push(l); };
    x.caption("Nine orders on the table, each with its price. What can we learn from them?");
    x.btn("GROUP BY kind", async () => {
      await spread(); x.caption("🧺 <b>GROUP BY kind</b>: sort them into piles…");
      await group();
      [0, 1, 2].forEach((i) => { const a = items.filter((b) => b.k === i); tag(i, `count ${a.length} · sum ${a.reduce((s, b) => s + b.p, 0)}`); });
      x.caption("🧮 …then squash each pile into <b>one line</b>: count, sum, average.");
    }, "pink");
    x.btn("HAVING sum &gt; 10", async () => {
      await spread(); await group();
      [0, 1, 2].forEach((i) => { const s = items.filter((b) => b.k === i).reduce((s, b) => s + b.p, 0); tag(i, s > 10 ? `sum ${s} ✅` : `sum ${s} ✗`, s > 10 ? "#c9f7d8" : "#ffc9cf"); });
      x.caption("🚦 <b>HAVING</b> filters whole piles, after the adding. (WHERE filters single rows, before.)");
    }, "green");
    x.btn("rank() OVER", async () => {
      await spread(); x.caption("🏅 <b>Window function</b>: rank inside each kind, but keep <b>every row</b>.");
      await x.wait(400);
      for (const i of [0, 1, 2]) {
        const a = items.filter((b) => b.k === i).sort((p, q) => q.p - p.p);
        await Promise.all(a.map((b, r) => x.move(b.g, { x: tray[i].g.position.x - 0.85 + r * 0.6 * (a.length > 3 ? 0.95 : 1.2), y: 0.5, z: -0.6 }, 0.5, { arc: 0.8 })));
        a.forEach((b, r) => { const l = x.label(["🥇", "🥈", "🥉", "4"][r], { x: b.g.position.x, y: 1.15, z: -0.6, size: 0.34 }); tags.push(l); });
      }
    }, "blue");
    x.btn("↺", () => spread(), "");
  });

  /* ================= modelling: untangle ================= */
  R("modelling", (x) => {
    x.cam(0, 5, 12.5, 1.5);
    x.fit = 12;
    Kit.ground(x, 12, 5.6);
    const cols = [["order", C.teal, 1], ["animal", C.orange, 1.2], ["town", C.orange, 1.4], ["snack", C.pink, 1.2], ["price", C.pink, 0.9]];
    const D = [["1", "Bruno", "Oakville", "honey", "9"], ["2", "Fern", "Pinewood", "cookie", "3"], ["3", "Bruno", "Oakville", "pie", "7"], ["4", "Bruno", "Oakvile", "honey", "9"]];
    let G = null;
    const mess = () => { if (G) Kit.kill(G); G = x.group({}); [cols.map((c) => c[0]), ...D].forEach((r, i) => { const rr = Kit.row(x, r.map((t, j) => [t, cols[j][2] * 1.15, i ? (i === 4 && j === 2 ? C.red : 0xfffaf0) : cols[j][1]]), [0, 3.1 - i * 0.58, 0], { parent: G, ls: 0.27 }); }); };
    const tidy = async () => {
      Kit.kill(G); G = x.group({});
      const mk = (t, bg, px, pz, head, rows, hc, w) => { const g = x.group({ parent: G, x: px, z: pz }); x.label(t, { parent: g, y: 3, size: 0.36, bg }); [head, ...rows].forEach((r, i) => Kit.row(x, r.map((c, j) => [c, w[j], i ? (j === 0 || String(c).startsWith("→") ? C.yellow : 0xfffaf0) : hc]), [0, 2.45 - i * 0.52, 0], { parent: g, ls: 0.24, h: 0.45 })); return g; };
      const gs = [
        mk("🐻 animals", "#ffd9b0", -4.2, -0.3, ["id", "name", "town"], [["1", "Bruno", "Oakville"], ["2", "Fern", "Pinewood"]], C.orange, [0.55, 1, 1.25]),
        mk("🧾 orders", "#c2f0f2", 0, 0.5, ["id", "animal", "snack"], [["1", "→1", "→4"], ["2", "→2", "→1"], ["3", "→1", "→2"], ["4", "→1", "→4"]], C.teal, [0.6, 1.05, 1]),
        mk("🍯 snacks", "#ffc8df", 4.1, -0.3, ["id", "name", "price"], [["1", "cookie", "3"], ["2", "pie", "7"], ["4", "honey", "9"]], C.pink, [0.55, 1.05, 0.9]),
      ];
      await Promise.all(gs.map((g, i) => x.wait(i * 200).then(() => Kit.pop(x, g))));
      x.tube([[-1.4, 1.9, 0.6], [-2, 2.2, 0.6], [-2.7, 1.95, 0]], 0.04, C.red, { parent: G });
      x.tube([[1.4, 1.9, 0.6], [2, 2.2, 0.6], [2.7, 1.95, 0]], 0.04, C.red, { parent: G });
    };
    mess();
    let tidyOn = false;
    x.caption("😵 Everything in one table: Bruno's town is written 3 times, and once it's <b>misspelled</b> (red).");
    x.btn("🏠 Bruno moves", async () => {
      if (tidyOn) {
        const m = x.label("✏️ 1 change", { x: -4.2, y: 1.2, z: 0.8, size: 0.42, bg: "#c9f7d8" }); await Kit.pop2(x, m);
        x.caption("🏠 Tidy version: his town lives in <b>one</b> place. One change, always right."); await x.wait(1500); Kit.kill(m);
      } else {
        for (const i of [1, 3, 4]) { const m = x.label("✏️", { x: 0, y: 3.1 - i * 0.58, z: 0.8, size: 0.4 }); await Kit.pop2(x, m); await x.wait(350); Kit.kill(m); }
        x.caption("🏠 Messy version: <b>three</b> places to change. Forget one, and the table contradicts itself.");
      }
    }, "orange");
    x.btn("✨ Normalise", async () => { if (tidyOn) return; tidyOn = true; x.caption("✂️ Split by topic: animals, snacks, orders…"); await tidy(); x.caption("✨ <b>Each fact in exactly one place</b>, connected by numbers (keys). That's normalisation."); }, "green");
    x.btn("↺ Mess it up", async () => { tidyOn = false; mess(); x.caption("😵 Back to one big messy table."); }, "red");
  });
})();
