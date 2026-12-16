/* =========================================================
   Shared 3D builders for all scenes (loaded before scenes-1…4.js). See kit.js for the x API.
   Cast:   Kit.penny (pig) · rooty (tortoise, .sleep/.wake) · izzy (beaver) · sniff (dog) · acme (robot) · faker (fox) · cat
   Props:  Kit.cert (a passport: .seal() stamps it, .bad(), .ok()) · Kit.key · Kit.vault (.open/.shut) · Kit.gate (.open/.shut/.lamp)
           Kit.shop (a house) · Kit.stamper (.hit) · Kit.sheet (paper with lines) · Kit.thing (server, db, wall, tree, box …)
   Motion: Kit.mail, send, flow, hop, shake, build, boom, puff, say, pop2 · Kit.set(x, width, depth, cam) first in every scene
   Tweens only run once a scene is mounted: set start positions directly.
   ========================================================= */
(function () {
  const C = Kit.C;
  const INK = 0x10302c;

  /* ---------- small helpers ---------- */
  Kit.ground = (x, w, d, o = {}) => {
    x.box(w + 0.4, 0.26, d + 0.4, x.isDark() ? 0x14302a : 0xd9a86a, { y: -0.3, ...o });
    return x.box(w, 0.3, d, x.isDark() ? 0x23473e : o.color ?? C.cream, { y: -0.15, ...o });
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
    const l = x.label(text, { size: o.ls || 0.32, z: size[2] / 2 + 0.05, y: o.ly || 0, parent: g, bg: o.bg || "none", fg: o.fg || "#10302c" });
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

  /* ---------- shared by the characters ---------- */
  function idle(x, g, inner, arms) {
    const ph = Math.random() * 6;
    x.tick((dt, t) => { inner.position.y = Math.abs(Math.sin(t * 2.1 + ph)) * 0.05; arms.forEach((a, i) => (a.rotation.x = Math.sin(t * 2.1 + ph) * (i ? -0.22 : 0.22))); });
  }
  const tagOf = (x, g, o, y) => (o.tag ? x.label(o.tag, { parent: g, y: o.ty || y, size: o.ts || 0.32, bg: o.bg || "#fffaf0" }) : null);
  /** a customer */
  Kit.cat = function (x, o = {}) {
    const g = x.group({ x: o.x, y: o.y, z: o.z, s: o.s, ry: o.ry, parent: o.parent }), inner = x.group({ parent: g }), col = o.color ?? 0xffa54d;
    const b = x.ball(0.27, col, { parent: inner, y: 0.34 }); b.scale.set(1, 1.2, 0.9);
    const head = x.ball(0.27, col, { parent: inner, y: 0.86 });
    [-1, 1].forEach((s) => { x.cone(0.1, 0.2, col, { parent: head, x: s * 0.16, y: 0.25, rz: -s * 0.2, outline: false, seg: 8 }); x.ball(0.042, 0x1b1726, { parent: head, x: s * 0.1, y: 0.04, z: 0.24 }); });
    x.ball(0.035, 0xff6f91, { parent: head, y: -0.04, z: 0.27 });
    const t = x.tube([[0, 0.2, -0.2], [0.1, 0.25, -0.45], [0.16, 0.6, -0.5]], 0.045, col, { parent: inner });
    const tag = tagOf(x, g, o, 1.5), ph = Math.random() * 6; x.tick((dt, tt) => { inner.position.y = Math.abs(Math.sin(tt * 2.3 + ph)) * 0.05; t.rotation.y = Math.sin(tt * 2 + ph) * 0.3; });
    return { g, inner, head, b, tag, paint: (c) => { x.setColor(b, c); x.setColor(head, c); } };
  };


  /* ---------- the cast ---------- */
  const eyes = (x, head, dx, y, z, r = 0.045) => [-1, 1].map((s) => x.ball(r, 0x1b1726, { parent: head, x: s * dx, y, z }));
  const armsOf = (x, inner, col, w = 0.32, y = 0.72) => [-1, 1].map((sd) => { const a = x.group({ parent: inner, x: sd * w, y, rz: sd * 0.5 }); x.ball(0.09, col, { parent: a, y: -0.15 }).scale.set(0.9, 2, 0.9); return a; });
  const start = (x, o) => { const g = x.group({ x: o.x, y: o.y, z: o.z, s: o.s, ry: o.ry, parent: o.parent }); return [g, x.group({ parent: g })]; };
  const feet = (x, inner, col) => [-0.15, 0.15].forEach((fx) => x.ball(0.12, col, { parent: inner, x: fx, y: 0.07, z: 0.1 }).scale.set(1, 0.6, 1.4));
  /** Penny the pig, with a baker's hat */
  Kit.penny = function (x, o = {}) {
    const [g, inner] = start(x, o), col = 0xffa3bd, deep = 0xf27a9d; feet(x, inner, deep);
    x.ball(0.38, col, { parent: inner, y: 0.5 }).scale.set(1, 1.15, 0.95); x.box(0.44, 0.46, 0.06, 0xfffaf0, { parent: inner, y: 0.46, z: 0.34, outline: false });
    const arms = armsOf(x, inner, col, 0.36), head = x.ball(0.34, col, { parent: inner, y: 1.16 });
    x.cyl(0.13, 0.13, 0.12, deep, { parent: head, y: -0.04, z: 0.33, rx: Math.PI / 2 }); [-0.045, 0.045].forEach((nx) => x.ball(0.024, 0x8a3a55, { parent: head, x: nx, y: -0.04, z: 0.4 }));
    eyes(x, head, 0.14, 0.08, 0.3); [-1, 1].forEach((s) => x.cone(0.1, 0.2, deep, { parent: head, x: s * 0.22, y: 0.27, rz: -s * 0.5, outline: false, seg: 8 }));
    if (o.hat !== false) { x.cyl(0.21, 0.19, 0.16, 0xffffff, { parent: head, y: 0.37 }); [[-0.13, 0], [0.13, 0], [0, 0.1], [0, -0.1]].forEach(([a, b]) => x.ball(0.15, 0xffffff, { parent: head, x: a, y: 0.52, z: b })); }
    x.torus(0.07, 0.022, deep, { parent: inner, y: 0.5, z: -0.4 });
    const tag = tagOf(x, g, o, 2.15); idle(x, g, inner, arms); return { g, inner, head, arms, tag };
  };
  /** Rooty the tortoise. sleeps until .wake() */
  Kit.rooty = function (x, o = {}) {
    const [g, inner] = start(x, o), skin = 0x9fd08a, shell = 0x3f8f5c;
    const dome = x.mesh(new x.T.SphereGeometry(0.62, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), shell, { parent: inner, y: 0.26, outline: false }); dome.scale.set(1.1, 0.95, 1);
    x.cyl(0.7, 0.72, 0.1, 0xd9c98a, { parent: inner, y: 0.24 }); [[0, 0.82, 0], [-0.34, 0.62, 0.22], [0.3, 0.64, 0.25], [0, 0.5, 0.5], [-0.3, 0.6, -0.28], [0.32, 0.6, -0.26]].forEach(([a, b, c]) => x.ball(0.13, 0x6fbf7c, { parent: inner, x: a, y: b, z: c }).scale.set(1, 0.6, 1));
    [[-0.42, 0.4], [0.42, 0.4], [-0.42, -0.4], [0.42, -0.4]].forEach(([a, b]) => x.ball(0.15, skin, { parent: inner, x: a, y: 0.1, z: b }).scale.set(1, 0.7, 1.2));
    const neck = x.group({ parent: inner, y: 0.3, z: 0.62 }), head = x.ball(0.24, skin, { parent: neck, y: 0.14, z: 0.1 });
    const open = eyes(x, head, 0.1, 0.06, 0.2, 0.04), shut = [-1, 1].map((s) => x.box(0.09, 0.02, 0.02, 0x1b1726, { parent: head, x: s * 0.1, y: 0.05, z: 0.225, outline: false }));
    [-1, 1].forEach((s) => x.torus(0.075, 0.014, C.gold, { parent: head, x: s * 0.1, y: 0.055, z: 0.225 }));
    const z = x.label("💤", { parent: g, y: 1.35, size: 0.42, bg: "none" }), tag = tagOf(x, g, o, 1.75);
    let asleep = true, ph = 0; const put = () => { open.forEach((e) => (e.visible = !asleep)); shut.forEach((e) => (e.visible = asleep)); z.visible = asleep; neck.position.y = asleep ? 0.18 : 0.34; };
    x.tick((dt, t) => { ph += dt; dome.scale.y = 0.95 + Math.sin(ph * (asleep ? 1.1 : 2.2)) * 0.02; z.position.y = 1.35 + Math.sin(t * 1.4) * 0.1; });
    put(); if (o.awake) { asleep = false; put(); }
    return { g, inner, head, tag, wake: () => { asleep = false; put(); return Kit.hop(x, g, 0.2); }, sleep: () => { asleep = true; put(); } };
  };
  /** Izzy the beaver, with a clerk's cap */
  Kit.izzy = function (x, o = {}) {
    const [g, inner] = start(x, o), col = 0x9a6a44, pale = 0xe6c9a0; feet(x, inner, 0x6d4830);
    x.ball(0.36, col, { parent: inner, y: 0.5 }).scale.set(1, 1.2, 0.95); x.ball(0.26, pale, { parent: inner, y: 0.46, z: 0.16 }).scale.set(0.95, 1.2, 0.8);
    const tail = x.box(0.34, 0.07, 0.62, 0x5d3d28, { parent: inner, y: 0.14, z: -0.56 }), arms = armsOf(x, inner, col), head = x.ball(0.32, col, { parent: inner, y: 1.15 });
    [-1, 1].forEach((s) => { x.ball(0.08, col, { parent: head, x: s * 0.25, y: 0.2 }); x.ball(0.12, pale, { parent: head, x: s * 0.08, y: -0.07, z: 0.24 }); }); eyes(x, head, 0.12, 0.08, 0.28);
    x.ball(0.06, 0x1b1726, { parent: head, y: 0.02, z: 0.34 }); x.box(0.12, 0.13, 0.03, 0xffffff, { parent: head, y: -0.19, z: 0.3, outline: false });
    x.cyl(0.25, 0.27, 0.13, o.cap ?? 0x0a7558, { parent: head, y: 0.28 }); x.box(0.32, 0.035, 0.2, 0x0b4a3a, { parent: head, y: 0.23, z: 0.26 });
    const tag = tagOf(x, g, o, 1.95); idle(x, g, inner, arms); x.tick((dt, t) => { tail.rotation.x = Math.max(0, Math.sin(t * 2.6)) * 0.25; }); return { g, inner, head, arms, tag };
  };
  /** Sniff the dog, a border guard */
  Kit.sniff = function (x, o = {}) {
    const [g, inner] = start(x, o), col = 0xf0dfc4, ear = 0x8a6a50; feet(x, inner, col);
    x.ball(0.35, 0x3d66c4, { parent: inner, y: 0.5 }).scale.set(1, 1.2, 0.95); [0.62, 0.46].forEach((y) => x.ball(0.035, C.gold, { parent: inner, y, z: 0.34 }));
    const arms = armsOf(x, inner, 0x3d66c4), head = x.ball(0.32, col, { parent: inner, y: 1.15 });
    x.ball(0.17, 0xffffff, { parent: head, y: -0.08, z: 0.25 }).scale.set(1.1, 0.8, 1); x.ball(0.065, 0x1b1726, { parent: head, y: -0.01, z: 0.42 }); eyes(x, head, 0.13, 0.1, 0.28);
    [-1, 1].forEach((s) => { const e = x.ball(0.13, ear, { parent: head, x: s * 0.31, y: 0.02, rz: s * 0.25 }); e.scale.set(0.6, 1.5, 0.9); });
    x.cyl(0.3, 0.26, 0.13, 0x22376e, { parent: head, y: 0.28 }); x.box(0.36, 0.035, 0.2, 0x16254d, { parent: head, y: 0.21, z: 0.27 }); x.ball(0.05, C.gold, { parent: head, y: 0.3, z: 0.29 });
    const tag = tagOf(x, g, o, 1.95); idle(x, g, inner, arms); return { g, inner, head, arms, tag };
  };
  /** Acme the robot */
  Kit.acme = function (x, o = {}) {
    const [g, inner] = start(x, o), col = o.color ?? 0xa78bfa; [-0.22, 0.22].forEach((wx) => x.cyl(0.16, 0.16, 0.14, 0x3b3857, { parent: inner, x: wx, y: 0.16, rz: Math.PI / 2 }));
    x.box(0.62, 0.62, 0.46, col, { parent: inner, y: 0.6 }); x.box(0.34, 0.24, 0.03, 0x101c33, { parent: inner, y: 0.62, z: 0.24, outline: false }); const heart = x.ball(0.05, C.green, { parent: inner, y: 0.62, z: 0.27 });
    const head = x.box(0.56, 0.4, 0.42, 0xd9ccff, { parent: inner, y: 1.16 }); eyes(x, head, 0.13, 0.03, 0.22, 0.06); x.box(0.2, 0.03, 0.02, 0x1b1726, { parent: head, y: -0.11, z: 0.22, outline: false });
    x.cyl(0.018, 0.018, 0.24, 0x3b3857, { parent: head, y: 0.3, outline: false }); const bulb = x.ball(0.07, C.yellow, { parent: head, y: 0.44 });
    const arms = [-1, 1].map((sd) => { const a = x.group({ parent: inner, x: sd * 0.36, y: 0.78, rz: sd * 0.4 }); x.cyl(0.045, 0.045, 0.34, 0x3b3857, { parent: a, y: -0.17, outline: false }); x.ball(0.08, col, { parent: a, y: -0.36 }); return a; });
    const tag = tagOf(x, g, o, 2.05), ph = Math.random() * 6; x.tick((dt, t) => { bulb.scale.setScalar(1 + Math.sin(t * 5 + ph) * 0.2); inner.position.y = Math.sin(t * 2 + ph) * 0.02; heart.scale.setScalar(1 + Math.max(0, Math.sin(t * 3 + ph)) * 0.35); }); return { g, inner, head, arms, tag };
  };
  /** Faker the fox */
  Kit.faker = function (x, o = {}) {
    const [g, inner] = start(x, o), col = 0xf07a2a, pale = 0xfff3e2; feet(x, inner, 0x3b2a22);
    x.ball(0.32, col, { parent: inner, y: 0.5 }).scale.set(0.95, 1.25, 0.9); x.ball(0.22, pale, { parent: inner, y: 0.5, z: 0.15 }).scale.set(0.9, 1.3, 0.8);
    const tail = x.group({ parent: inner, y: 0.28, z: -0.28, rx: -0.7 }); x.ball(0.2, col, { parent: tail, y: 0.35 }).scale.set(0.9, 2, 0.9); x.ball(0.13, pale, { parent: tail, y: 0.74 });
    const arms = armsOf(x, inner, col, 0.29), head = x.ball(0.31, col, { parent: inner, y: 1.14 }); x.cone(0.14, 0.34, pale, { parent: head, y: -0.07, z: 0.34, rx: Math.PI / 2, outline: false }); x.ball(0.05, 0x1b1726, { parent: head, y: -0.07, z: 0.52 }); eyes(x, head, 0.13, 0.07, 0.27);
    [-1, 1].forEach((s) => x.cone(0.11, 0.3, col, { parent: head, x: s * 0.18, y: 0.32, rz: -s * 0.2, outline: false, seg: 8 }));
    const hat = x.group({ parent: head, y: 0.26 }); x.cyl(0.21, 0.19, 0.16, 0xffffff, { parent: hat, y: 0.1 }); [[-0.13, 0], [0.13, 0], [0, 0.1]].forEach(([a, b]) => x.ball(0.14, 0xffffff, { parent: hat, x: a, y: 0.25, z: b })); hat.visible = !!o.disguise;
    const tag = tagOf(x, g, o, 1.95); idle(x, g, inner, arms); x.tick((dt, t) => { tail.rotation.z = Math.sin(t * 2.4) * 0.3; }); return { g, inner, head, arms, tag, disguise: (on) => (hat.visible = on) };
  };

  /* ---------- props ---------- */
  /** a passport. o: {name, by, color, w} */
  Kit.cert = function (x, o = {}) {
    const g = x.group({ x: o.x, y: o.y ?? 1, z: o.z, s: o.s, ry: o.ry, rx: o.rx, parent: o.parent }), w = o.w || 1.5, h = o.h || 1, col = o.color ?? C.pink;
    const b = x.box(w, h, 0.09, col, { parent: g }), page = x.box(w - 0.14, h - 0.14, 0.02, 0xfffaf0, { parent: g, z: 0.05, outline: false });
    const photo = x.group({ parent: g, x: -w / 2 + 0.3, y: -0.06, z: 0.08, s: 0.42 }); keyShape(x, photo, o.key ?? C.green);
    const name = x.label(o.name ?? "bakery.example", { parent: g, y: h / 2 - 0.23, z: 0.1, size: o.ls || 0.22, bg: "none", fg: "#10302c" }), by = x.label(o.by ?? "", { parent: g, x: 0.16, y: -0.02, z: 0.1, size: 0.17, bg: "none", fg: "#4a635e" });
    const seal = x.group({ parent: g, x: w / 2 - 0.3, y: -h / 2 + 0.28, z: 0.09 }); const disc = x.cyl(0.17, 0.17, 0.04, o.sealColor ?? C.red, { parent: seal, rx: Math.PI / 2 }), star = x.label("★", { parent: seal, z: 0.05, size: 0.2, bg: "none", fg: "#ffffff" }); seal.visible = !!o.sealed;
    const mark = x.label("", { parent: g, z: 0.16, size: 0.7, bg: "none" }); mark.visible = false;
    const c = { g, b, page, name, by, seal, disc, col };
    c.seal1 = async (color) => { if (color != null) x.setColor(disc, color); seal.visible = true; seal.scale.setScalar(2.4); await x.scaleTo(seal, 1, 0.22, { ease: "in" }); };
    c.unseal = () => (seal.visible = false); c.setBy = (t) => by.setText(t); c.setName = (t) => name.setText(t);
    c.mark = async (t) => { if (!t) { mark.visible = false; return; } mark.setText(t); mark.visible = true; await Kit.pop2(x, mark); };
    c.bad = async () => { x.setColor(b, 0xd92b3c); await c.mark("❌"); }; c.ok = async () => { x.setColor(b, C.green); await c.mark("✅"); }; c.reset = () => { x.setColor(b, col); mark.visible = false; };
    return c;
  };
  function keyShape(x, g, col) {
    x.torus(0.24, 0.08, col, { parent: g, x: -0.34 }); x.cyl(0.07, 0.07, 0.8, col, { parent: g, x: 0.28, rz: Math.PI / 2, outline: false });
    [0.4, 0.6].forEach((kx) => x.box(0.09, 0.22, 0.09, col, { parent: g, x: kx, y: -0.13, outline: false }));
  }
  Kit.key = (x, color = C.red, o = {}) => { const g = x.group({ ...o }); keyShape(x, g, color); if (o.tag) x.label(o.tag, { parent: g, y: 0.55, size: o.ts || 0.36 }); return g; };
  /** the vault: a steel block with a round door */
  Kit.vault = function (x, o = {}) {
    const g = x.group({ x: o.x, y: o.y, z: o.z, s: o.s, ry: o.ry, parent: o.parent }), steel = x.isDark() ? 0x6d7a94 : 0x9aa7bd;
    x.box(2.5, 0.2, 1.7, steel, { parent: g, y: 0.1 }); x.box(2.5, 0.2, 1.7, steel, { parent: g, y: 2.1 }); [-1.15, 1.15].forEach((sx) => x.box(0.2, 1.8, 1.7, steel, { parent: g, x: sx, y: 1.1 })); x.box(2.5, 2.2, 0.14, 0x46506a, { parent: g, y: 1.1, z: -0.8 });
    const hinge = x.group({ parent: g, x: -1.05, y: 1.1, z: 0.88 }), d = x.group({ parent: hinge, x: 1.05 }); x.cyl(0.98, 0.98, 0.16, 0xc3cddd, { parent: d, rx: Math.PI / 2 }); x.torus(0.72, 0.05, 0x6b7690, { parent: d, z: 0.09 });
    const wheel = x.group({ parent: d, z: 0.16 }); x.torus(0.27, 0.045, C.gold, { parent: wheel }); [0, 1.05, 2.1].forEach((a) => x.box(0.54, 0.05, 0.05, C.gold, { parent: wheel, rz: a, outline: false }));
    if (o.name) x.label(o.name, { parent: g, y: 2.5, size: o.ls || 0.34 });
    const v = { g, hinge, wheel }; v.open = async (a = 1) => { await x.spin(wheel, { z: wheel.rotation.z + 4 }, 0.6); await x.spin(hinge, { y: -1.9 * a }, 0.7); }; v.shut = async () => { await x.spin(hinge, { y: 0 }, 0.6); await x.spin(wheel, { z: wheel.rotation.z - 4 }, 0.5); }; if (o.open) hinge.rotation.y = -1.9; return v;
  };
  /** a border gate with a boom */
  Kit.gate = function (x, o = {}) {
    const g = x.group({ x: o.x, y: o.y, z: o.z, s: o.s, ry: o.ry, parent: o.parent }); x.box(0.34, 1.1, 0.34, 0x3b3857, { parent: g, y: 0.55 }); const lamp = x.ball(0.15, 0xffcf1f, { parent: g, y: 1.28 }), arm = x.group({ parent: g, y: 0.95, z: 0.2 }), L = o.len || 2;
    for (let i = 0; i < 5; i++) x.box(L / 5, 0.14, 0.09, i % 2 ? 0xfffaf0 : 0xe8344e, { parent: arm, x: (i + 0.5) * (L / 5) });
    x.box(0.14, 0.75, 0.14, 0x3b3857, { parent: g, x: L, y: 0.38, z: 0.2 });
    return { g, lamp, open: async () => { x.setColor(lamp, C.green); await x.spin(arm, { z: 1.25 }, 0.45); }, shut: async () => { x.setColor(lamp, 0xffcf1f); await x.spin(arm, { z: 0 }, 0.35); }, red: () => x.setColor(lamp, 0xd92b3c) };
  };
  /** a shop. at = where mail arrives */
  Kit.shop = function (x, name, o = {}) {
    const g = x.group({ x: o.x, y: o.y, z: o.z, s: o.s, ry: o.ry, parent: o.parent }), col = o.color ?? 0xffc6d6, w = o.w || 1.7, b = x.box(w, 1.2, 1.2, col, { parent: g, y: 0.6 });
    x.mesh(new x.T.ConeGeometry(w * 0.78, 0.6, 4), o.roof ?? 0xb4475f, { parent: g, y: 1.5, ry: Math.PI / 4 }); x.box(0.38, 0.66, 0.05, 0x8a5a3b, { parent: g, x: -w * 0.24, y: 0.33, z: 0.61 }); const win = x.box(0.56, 0.4, 0.05, 0xfff3a6, { parent: g, x: w * 0.2, y: 0.62, z: 0.61 });
    for (let i = 0; i < 5; i++) x.box(w / 5, 0.1, 0.34, i % 2 ? 0xffffff : o.roof ?? 0xe8577a, { parent: g, x: -w / 2 + (i + 0.5) * (w / 5), y: 1.02, z: 0.72, rx: 0.35, outline: false });
    const lab = name ? x.label(name, { parent: g, y: o.ly ?? 2.1, size: o.ls || 0.32, bg: o.bg || "#fffaf0" }) : null, s = o.s || 1;
    return { g, b, win, lab, col, at: [o.x || 0, (o.y || 0) + 0.9 * s, (o.z || 0) + 0.9 * s], paint: (c) => x.setColor(b, c ?? col), dark: (on) => x.setColor(win, on ? 0x3b3857 : 0xfff3a6) };
  };
  /** a rubber stamp; hit(pos) bangs it down there */
  Kit.stamper = function (x, o = {}) {
    const g = x.group({ x: o.x, y: o.y ?? 2, z: o.z, s: o.s, parent: o.parent }); x.ball(0.15, 0x8a5a3b, { parent: g, y: 0.5 }); x.cyl(0.07, 0.1, 0.36, 0x8a5a3b, { parent: g, y: 0.26 }); x.cyl(0.24, 0.24, 0.12, o.color ?? C.red, { parent: g, y: 0.04 });
    const home = g.position.clone(); return { g, hit: async (p, d = 0.22) => { await x.move(g, { x: p[0], y: p[1] + 0.8, z: p[2] }, d); await x.move(g, { y: p[1] }, 0.1, { ease: "in" }); await x.wait(60); await x.move(g, { x: home.x, y: home.y, z: home.z }, d); } };
  };
  /** a little flag with a word on it, planted at pos */
  Kit.pennant = function (x, pos, text, color = C.yellow) { const g = x.group({ x: pos[0], y: pos[1], z: pos[2] }); x.cyl(0.03, 0.03, 1.1, INK, { parent: g, y: 0.2, outline: false }); x.label(text, { parent: g, x: 0.1, y: 0.78, z: 0.05, size: 0.3, bg: "#" + color.toString(16).padStart(6, "0") }); return g; };
  /** an open book on a stand */
  Kit.book = function (x, o = {}) {
    const g = x.group({ x: o.x, y: o.y ?? 0.9, z: o.z, s: o.s, ry: o.ry, rx: o.rx ?? -0.35, parent: o.parent }); x.box(2.3, 1.45, 0.1, o.color ?? 0x7a4b2e, { parent: g }); [-0.56, 0.56].forEach((px, i) => x.box(1.06, 1.3, 0.08, 0xfffaf0, { parent: g, x: px, z: 0.08, ry: i ? -0.06 : 0.06 }));
    if (o.stand !== false) x.cyl(0.12, 0.3, 0.9, 0x6d4830, { parent: g, y: -0.8, z: -0.35, rx: 0.35 }); if (o.name) x.label(o.name, { parent: g, y: 1.05, size: o.ls || 0.34 }); return { g };
  };
  /** lay an object along a little trip: [[x,y,z], …] */
  Kit.trip = async (x, g, pts, d = 0.5, arc = 0) => { for (const p of pts) await x.move(g, { x: p[0], y: p[1] ?? g.position.y, z: p[2] ?? g.position.z }, d, { arc }); };

  /** an envelope */
  Kit.letter = function (x, color, o = {}) {
    const g = x.group({ ...o }); x.box(0.46, 0.3, 0.06, color ?? 0xfffaf0, { parent: g });
    const l = new x.T.Group(); g.add(l); x.line([[-0.22, 0.14, 0.04], [0, -0.02, 0.04], [0.22, 0.14, 0.04]], INK, { parent: l });
    return g;
  };
  /** an envelope flies from a to b. o.keep leaves it there */
  Kit.mail = async function (x, color, a, b, d = 0.55, o = {}) {
    const l = Kit.letter(x, color, { x: a[0], y: a[1], z: a[2], s: o.s || 1 });
    await x.move(l, { x: b[0], y: b[1], z: b[2] }, d, { arc: o.arc ?? 0.7 });
    if (o.keep) return l;
    Kit.kill(l);
  };
  /** a board with bars. s.set([0..1, …]) moves them */
  Kit.screen = function (x, o = {}) {
    const W = o.w || 2, H = o.h || 1.2, n = o.n || 8, g = x.group({ x: o.x, y: o.y ?? H / 2 + 0.3, z: o.z, ry: o.ry, parent: o.parent, s: o.s });
    const frame = x.box(W + 0.14, H + 0.14, 0.1, 0x24213a, { parent: g }), face = x.box(W, H, 0.04, 0x101c33, { parent: g, z: 0.06, outline: false });
    const bw = (W - 0.2) / n, bars = [...Array(n)].map((_, i) => { const b = x.box(bw * 0.72, 1, 0.05, o.color ?? C.teal, { parent: g, x: -W / 2 + 0.1 + bw * (i + 0.5), z: 0.11, outline: false }); b.scale.y = 0.02; b.position.y = -H / 2 + 0.08; return b; });
    const lab = o.name ? x.label(o.name, { parent: g, y: H / 2 + 0.25, size: o.ls || 0.3 }) : null;
    let cur = Array(n).fill(0.02); const put = (v) => bars.forEach((b, i) => { const h = Math.max(0.02, v[i]) * (H - 0.2); b.scale.y = h; b.position.y = -H / 2 + 0.08 + h / 2; });
    const s = { g, frame, face, bars, lab, now: put, set: (v, d = 0.5) => { const a = cur; cur = v; return x.anim(d, (k) => put(v.map((q, i) => a[i] + (q - a[i]) * k))); }, color: (c, i) => (i == null ? bars : [bars[i]]).forEach((b) => x.setColor(b, c)) };
    if (o.v) { cur = o.v; put(o.v); }
    return s;
  };
  /** a sheet of paper with lines of text. lines = short texts */
  Kit.sheet = function (x, lines, o = {}) {
    const w = o.w || 1.9, h = o.h || 0.36 * lines.length + 0.34, g = x.group({ x: o.x, y: o.y ?? h / 2 + 0.2, z: o.z, ry: o.ry, rx: o.rx ?? -0.08, s: o.s, parent: o.parent });
    const b = x.box(w, h, 0.07, o.color ?? 0x3a6bff, { parent: g });
    x.box(w - 0.14, h - 0.14, 0.02, o.in ?? 0x5a8bff, { parent: g, z: 0.035, outline: false });
    const ls = lines.map((t, i) => x.label(t, { parent: g, y: h / 2 - 0.34 - i * 0.36, z: 0.09, size: o.ls || 0.28, bg: "none", fg: o.fg || "#ffffff" }));
    return { g, b, ls, w, h, set: (i, t) => ls[i].setText(t) };
  };
  /* ---------- things that live in a cloud ----------
     Kit.thing(x, "server" | "bucket" | "db" | "net" | "lb" | "wall" | "fn" | "box" | "tree" | "tv", {x, z, color, name, ghost}) */
  const DEF = { server: 0x8fb4ff, bucket: C.orange, db: 0xb58cff, net: 0x7fd8ff, lb: C.yellow, wall: 0xff7a6b, fn: C.yellow, box: 0x3aa9ff, tree: 0x4fc46a, tv: 0x3b3857 };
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
    else if (type === "tree") { x.cyl(0.07, 0.1, 0.5, 0x8a5a3b, { ...P, y: 0.25 }); [[0, 0.85, 0.4], [-0.22, 0.65, 0.28], [0.22, 0.66, 0.28]].forEach(([a, c, r]) => main.push(x.ball(r, col, { ...P, x: a, y: c }))); }
    else if (type === "tv") { main.push(x.box(1.3, 0.85, 0.12, col, { ...P, y: 0.75 })); x.box(0.1, 0.4, 0.1, 0x6b6880, { ...P, y: 0.2 }); }
    const tall = { server: 1.75, bucket: 1.65, db: 1.65, net: 0.5, lb: 1.5, wall: 1.1, fn: 1.35, box: 1.1, tree: 1.6, tv: 1.6 }[type];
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
  Kit.set = (x, w = 10.6, d = 5.4, cam = [0, 4.6, 11.2, 1.15], floor = true) => { x.cam(...cam); x.fit = w * 1.1; if (floor) Kit.ground(x, w - 0.2, d); };

  /** speech bubble above an object for a moment */
  Kit.say = async function (x, obj, text, ms = 1100, o = {}) {
    const l = x.label(text, { parent: obj, y: o.y ?? 2.3, size: o.size || 0.36, bg: o.bg || "#ffffff" });
    await Kit.pop2(x, l);
    await x.wait(ms);
    Kit.kill(l);
  };
  Kit.pop2 = (x, sp) => { const s = sp.scale.clone(); sp.scale.set(0.01, 0.01, 1); return x.anim(0.25, (k) => sp.scale.set(s.x * k, s.y * k, 1), { ease: "out" }); };
})();
