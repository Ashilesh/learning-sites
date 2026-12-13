/* =========================================================
   3D scenes (1/4): shared builders + hero + part 1 (welcome)
   Each scene: Kit.register("<chapter-id>", (x) => { ... }), see kit.js for the x API.
   The builders live on Kit and are used by scenes-2/3/4 too:
   Kit.otto / colly / shelly / oops / cat (characters), Kit.svc (a service house), Kit.mail (a flying envelope),
   Kit.fall (a 3D waterfall of spans), Kit.screen (a board with bars), Kit.scope (telescope),
   Kit.thing / build / boom, Kit.sheet (a paper), Kit.say (speech bubble), Kit.send (a flying label).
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

  /* ---------- characters ---------- */
  function idle(x, g, inner, arms) {
    const ph = Math.random() * 6;
    x.tick((dt, t) => { inner.position.y = Math.abs(Math.sin(t * 2.1 + ph)) * 0.05; arms.forEach((a, i) => (a.rotation.x = Math.sin(t * 2.1 + ph) * (i ? -0.22 : 0.22))); });
  }
  const tagOf = (x, g, o, y) => (o.tag ? x.label(o.tag, { parent: g, y: o.ty || y, size: o.ts || 0.32, bg: o.bg || "#fffaf0" }) : null);
  /** Otto the otter, with a detective hat and a magnifying glass */
  Kit.otto = function (x, o = {}) {
    const g = x.group({ x: o.x, y: o.y, z: o.z, s: o.s, ry: o.ry, parent: o.parent }), inner = x.group({ parent: g }), col = 0x8f6242, pale = 0xf1d9b8;
    [-0.15, 0.15].forEach((fx) => x.ball(0.12, 0x6d4830, { parent: inner, x: fx, y: 0.07, z: 0.12 }).scale.set(1, 0.6, 1.5));
    x.ball(0.36, col, { parent: inner, y: 0.5 }).scale.set(1, 1.3, 0.9);
    x.ball(0.27, pale, { parent: inner, y: 0.48, z: 0.14 }).scale.set(0.95, 1.35, 0.8);
    const tail = x.ball(0.16, col, { parent: inner, y: 0.18, z: -0.48 }); tail.scale.set(0.9, 0.6, 2.4);
    const arms = [-1, 1].map((sd) => { const a = x.group({ parent: inner, x: sd * 0.32, y: 0.74, rz: sd * 0.5 }); x.ball(0.09, col, { parent: a, y: -0.15 }).scale.set(0.9, 2.1, 0.9); return a; });
    const head = x.ball(0.32, col, { parent: inner, y: 1.2 }); head.scale.set(1.08, 0.92, 1);
    [-1, 1].forEach((s) => { x.ball(0.075, col, { parent: head, x: s * 0.27, y: 0.15 }); x.ball(0.052, 0x1b1726, { parent: head, x: s * 0.12, y: 0.06, z: 0.28 }); x.ball(0.12, pale, { parent: head, x: s * 0.08, y: -0.08, z: 0.24 }); });
    x.ball(0.06, 0x1b1726, { parent: head, y: 0, z: 0.35 }).scale.set(1.2, 0.8, 0.8);
    if (o.hat !== false) { x.ball(0.27, 0xb98a4e, { parent: head, y: 0.2 }).scale.set(1.05, 0.7, 1.05); x.cyl(0.36, 0.36, 0.04, 0xa57a42, { parent: head, y: 0.2, z: 0.03 }); x.ball(0.05, C.red, { parent: head, y: 0.4 }); }
    const lens = x.group({ parent: arms[1], y: -0.36, z: 0.14, rz: -0.5 });
    if (o.lens !== false) { x.torus(0.17, 0.03, C.gold, { parent: lens, y: 0.24 }); x.cyl(0.15, 0.15, 0.015, 0xbfeaff, { parent: lens, y: 0.24, rx: Math.PI / 2, opacity: 0.55, outline: false }); x.cyl(0.025, 0.03, 0.2, 0x6d4830, { parent: lens, y: -0.02, outline: false }); }
    const tag = tagOf(x, g, o, 2); idle(x, g, inner, arms);
    x.tick((dt, t) => { tail.rotation.y = Math.sin(t * 3) * 0.25; });
    return { g, inner, head, arms, tag };
  };
  /** Colly the Collector: a letter box with a face */
  Kit.colly = function (x, o = {}) {
    const g = x.group({ x: o.x, y: o.y, z: o.z, s: o.s, ry: o.ry, parent: o.parent }), inner = x.group({ parent: g }), col = o.color ?? C.yellow;
    [-0.18, 0.18].forEach((fx) => x.box(0.14, 0.3, 0.14, 0x3b3857, { parent: inner, x: fx, y: 0.15 }));
    const body = x.box(0.82, 0.86, 0.58, col, { parent: inner, y: 0.72 });
    const top = x.mesh(new x.T.CylinderGeometry(0.41, 0.41, 0.58, 24, 1, false, 0, Math.PI), col, { parent: inner, y: 1.15 }); top.rotation.set(Math.PI / 2, 0, Math.PI / 2, "ZYX");
    x.box(0.56, 0.08, 0.05, 0x24213a, { parent: inner, y: 0.86, z: 0.3, outline: false });
    const eyes = [-0.15, 0.15].map((ex) => { x.ball(0.1, 0xffffff, { parent: inner, x: ex, y: 1.12, z: 0.27 }); return x.ball(0.05, 0x1b1726, { parent: inner, x: ex, y: 1.12, z: 0.36 }); });
    x.box(0.3, 0.16, 0.03, 0xfffaf0, { parent: inner, y: 0.56, z: 0.3 });
    x.cyl(0.26, 0.3, 0.16, 0x2a62ec, { parent: inner, y: 1.6 }); x.box(0.36, 0.04, 0.2, 0x1c2f66, { parent: inner, y: 1.53, z: 0.26 });
    const arms = [-1, 1].map((sd) => { const a = x.group({ parent: inner, x: sd * 0.46, y: 0.9, rz: sd * 0.45 }); x.cyl(0.05, 0.05, 0.36, 0x3b3857, { parent: a, y: -0.18 }); x.ball(0.1, 0xfffaf0, { parent: a, y: -0.4 }); return a; });
    const tag = tagOf(x, g, o, 2.05); idle(x, g, inner, arms); const ph = Math.random() * 5;
    x.tick((dt, t) => { const k = (t + ph) % 3.6 < 0.12 ? 0.1 : 1; eyes.forEach((e) => (e.scale.y = k)); });
    const r = { g, inner, body, tag, arms };
    r.work = async (n = 1) => { for (let i = 0; i < n; i++) { await Kit.hop(x, g, 0.18); } };
    return r;
  };
  /** Shelly the snail: whatever is slow */
  Kit.shelly = function (x, o = {}) {
    const g = x.group({ x: o.x, y: o.y, z: o.z, s: o.s, ry: o.ry, parent: o.parent }), inner = x.group({ parent: g });
    const foot = x.ball(0.24, 0xe9c48f, { parent: inner, y: 0.13 }); foot.scale.set(2.3, 0.6, 0.95);
    const shell = x.group({ parent: inner, x: -0.12, y: 0.48 }); x.ball(0.36, 0xe06aa3, { parent: shell }).scale.set(1, 1, 0.72); [0.25, 0.16, 0.07].forEach((r, i) => x.torus(r, 0.028, i % 2 ? 0xfff0f6 : 0xb83e7c, { parent: shell, z: 0.2 + (2 - i) * 0.02 + i * 0.05 }));
    const neck = x.group({ parent: inner, x: 0.42, y: 0.2 }); x.cyl(0.1, 0.14, 0.36, 0xe9c48f, { parent: neck, y: 0.12, outline: false }); x.ball(0.14, 0xe9c48f, { parent: neck, y: 0.32 });
    [-0.07, 0.07].forEach((z) => { x.cyl(0.015, 0.015, 0.22, 0xc99a60, { parent: neck, x: 0.05, y: 0.5, z, outline: false }); x.ball(0.045, 0x1b1726, { parent: neck, x: 0.05, y: 0.62, z }); });
    const tag = tagOf(x, g, o, 1.25), ph = Math.random() * 6;
    x.tick((dt, t) => { neck.rotation.z = Math.sin(t * 1.1 + ph) * 0.1; foot.scale.x = 2.3 + Math.sin(t * 1.6 + ph) * 0.12; });
    return { g, inner, shell, tag };
  };
  /** Oops, the little gremlin: whatever goes wrong */
  Kit.oops = function (x, o = {}) {
    const g = x.group({ x: o.x, y: o.y, z: o.z, s: o.s, ry: o.ry, parent: o.parent }), inner = x.group({ parent: g }), col = o.color ?? 0x8a3ffc;
    const b = x.ball(0.36, col, { parent: inner, y: 0.44 }); b.scale.set(1, 1.05, 0.9);
    [-0.14, 0.14].forEach((fx) => x.ball(0.1, col, { parent: inner, x: fx, y: 0.07, z: 0.08 }));
    [-1, 1].forEach((s) => { x.cone(0.08, 0.26, 0xff8a1f, { parent: inner, x: s * 0.2, y: 0.84, rz: -s * 0.35, outline: false, seg: 8 }); x.ball(0.11, 0xffffff, { parent: inner, x: s * 0.13, y: 0.52, z: 0.27 }); x.ball(0.05, 0x1b1726, { parent: inner, x: s * 0.12, y: 0.52, z: 0.37 }); });
    x.box(0.24, 0.05, 0.03, 0x1b1726, { parent: inner, y: 0.31, z: 0.33, outline: false }); x.box(0.05, 0.07, 0.03, 0xffffff, { parent: inner, x: 0.05, y: 0.3, z: 0.35, outline: false });
    const arms = [-1, 1].map((sd) => { const a = x.group({ parent: inner, x: sd * 0.33, y: 0.5, rz: sd * 1.1 }); x.ball(0.07, col, { parent: a, y: -0.12 }).scale.set(0.9, 2, 0.9); return a; });
    const tag = tagOf(x, g, o, 1.35); idle(x, g, inner, arms);
    return { g, inner, b, tag };
  };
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

  /* ---------- props ---------- */
  Kit.COL = { web: 0xffd21f, gateway: 0xff8a1f, orders: 0x3a7bff, payments: 0xff3d8b, kitchen: 0x22c983, couriers: 0x12c2c9, postgres: 0x8a6cf0 };
  const ICON = { web: "🌐", gateway: "🚪", orders: "📝", payments: "💳", kitchen: "🍕", couriers: "🛵", postgres: "🗄️" };
  /** a service: a little house with its name. .at = a point above it where mail arrives */
  Kit.svc = function (x, name, o = {}) {
    const g = x.group({ x: o.x, y: o.y || 0, z: o.z || 0, s: o.s, parent: o.parent }), col = o.color ?? Kit.COL[name] ?? C.blue, w = o.w || 1.15;
    const b = x.box(w, 0.85, 0.95, col, { parent: g, y: 0.43 });
    const roof = x.mesh(new x.T.ConeGeometry(w * 0.82, 0.5, 4), 0x3b3857, { parent: g, y: 1.1, ry: Math.PI / 4 });
    x.box(0.3, 0.46, 0.04, 0xfffaf0, { parent: g, y: 0.24, z: 0.49 });
    const win = [-0.38, 0.38].map((wx) => x.box(0.2, 0.2, 0.04, 0xfff3a6, { parent: g, x: wx * (w / 1.15), y: 0.56, z: 0.49 }));
    const lab = o.label === false ? null : x.label(`${ICON[name] || ""} ${o.text || name}`.trim(), { parent: g, y: o.ly ?? 1.65, size: o.ls || 0.32 });
    const s = o.s || 1;
    return { g, b, roof, win, lab, col, at: [(o.x || 0), (o.y || 0) + 1.25 * s, (o.z || 0) + 0.3], paint: (c) => x.setColor(b, c ?? col), bad: () => x.setColor(b, 0xd92b3c), dark: (on) => win.forEach((k) => x.setColor(k, on ? 0x3b3857 : 0xfff3a6)) };
  };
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
  /** a board with a 3D waterfall. fall.add(name, start 0..1, length 0..1, color, level) */
  Kit.fall = function (x, o = {}) {
    const W = o.w || 4.2, H = o.h || 2.4, g = x.group({ x: o.x, y: o.y ?? H / 2 + 0.35, z: o.z ?? -1.5, ry: o.ry, parent: o.parent, s: o.s });
    x.box(W + 0.16, H + 0.16, 0.12, 0x24213a, { parent: g }); const face = x.box(W, H, 0.04, x.isDark() ? 0x24304d : 0xf4f8ff, { parent: g, z: 0.07, outline: false });
    if (o.legs !== false) [-1, 1].forEach((s) => x.box(0.12, 0.6, 0.12, 0x3b3857, { parent: g, x: s * W * 0.36, y: -H / 2 - 0.3 }));
    if (o.title) x.label(o.title, { parent: g, y: H / 2 + 0.28, size: o.ts || 0.34, bg: "#cfe3ff" });
    const rows = [], rh = o.rh || 0.36, ls = o.ls || 0.24;
    const f = { g, face, rows };
    f.add = async (name, s, w, color, d = 0.4) => {
      const i = rows.length, full = (W - 0.3) * w, gg = x.group({ parent: g, x: -W / 2 + 0.15 + (W - 0.3) * s, y: H / 2 - 0.3 - i * rh, z: 0.14 });
      const bar = x.box(1, rh * 0.62, 0.12, color, { parent: gg }); bar.scale.x = 0.01; const end = s + w, tw = name.length * ls * 0.44;
      const lx = full > tw + 0.15 ? full / 2 : end < 0.62 ? full + tw / 2 + 0.16 : -tw / 2 - 0.12;
      const lab = x.label(name, { parent: gg, x: lx, z: 0.12, size: ls, bg: "none", fg: full > tw + 0.15 ? "#ffffff" : x.isDark() ? "#eaf1ff" : "#14233f" });
      const r = { gg, bar, lab, full, color }; rows.push(r);
      await x.anim(d, (k) => { bar.scale.x = Math.max(0.01, full * k); bar.position.x = (full * k) / 2; });
      return r;
    };
    f.clear = () => { rows.splice(0).forEach((r) => Kit.kill(r.gg)); };
    return f;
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
  /** a telescope on three legs */
  Kit.scope = function (x, o = {}) {
    const g = x.group({ x: o.x, y: o.y, z: o.z, s: o.s, ry: o.ry, parent: o.parent }); [0, 2.1, 4.2].forEach((a) => { const l = x.group({ parent: g, y: 1.05, ry: a }); x.cyl(0.04, 0.04, 1.15, C.wood, { parent: l, y: -0.52, z: 0.24, rx: -0.42, outline: false }); });
    const t = x.group({ parent: g, y: 1.15, rx: o.tilt ?? -0.7 }); x.cyl(0.2, 0.16, 1.1, 0x2a62ec, { parent: t, z: 0.2, rx: Math.PI / 2 }); x.cyl(0.24, 0.24, 0.14, C.gold, { parent: t, z: 0.75, rx: Math.PI / 2 }); x.cyl(0.09, 0.09, 0.3, 0x3b3857, { parent: t, z: -0.45, rx: Math.PI / 2 });
    return { g, t };
  };
  Kit.pizza = function (x, o = {}) {
    const g = x.group({ ...o }); x.cyl(0.34, 0.34, 0.07, 0xd98f4a, { parent: g }); x.cyl(0.29, 0.29, 0.02, 0xffd65c, { parent: g, y: 0.045, outline: false });
    [[0.1, 0.1], [-0.14, 0.05], [0.02, -0.15], [-0.08, 0.18]].forEach(([a, b]) => x.cyl(0.055, 0.055, 0.02, 0xd92b3c, { parent: g, x: a, z: b, y: 0.06, outline: false })); return g;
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


  /* ================= HERO ================= */
  R("hero", (x) => {
    x.cam(0, 5.2, 13, 1.5); x.fit = 12.8; x.sway = 0.12; Kit.ground(x, 12.4, 5.4);
    const N = ["web", "orders", "payments", "kitchen"], S = N.map((n, i) => Kit.svc(x, n, { x: -3.6 + i * 2.35, z: 0.2 }));
    const f = Kit.fall(x, { x: 0.6, z: -2.1, y: 3, w: 5.6, h: 1.95, title: "🧵 the trace", legs: false });
    Kit.otto(x, { x: 4.9, z: 1.7, s: 1.05, ry: -0.6, tag: "Otto" }); Kit.scope(x, { x: 5.2, z: -0.4, ry: -0.7 });
    const cat = Kit.cat(x, { x: -5.4, z: 1.4, ry: 0.7 }), sh = Kit.shelly(x, { x: 3.5, z: 1.9, s: 0.8, ry: Math.PI, tag: "Shelly" }), op = Kit.oops(x, { x: -2.5, z: 1.9, s: 0.8, tag: "Oops" });
    const run = async (slow, bad) => {
      f.clear(); S.forEach((s) => s.paint());
      const T = slow ? [[0, 1], [0.05, 0.93], [0.1, 0.12], [0.24, 0.72]] : bad ? [[0, 0.62], [0.06, 0.54], [0.2, 0.38]] : [[0, 0.5], [0.05, 0.43], [0.1, 0.16], [0.28, 0.18]];
      let from = [-5.2, 1.2, 1.4];
      for (let i = 0; i < T.length; i++) {
        await Kit.mail(x, 0xfffaf0, from, S[i].at, 0.4); from = S[i].at; const b = bad && i === 2, sl = slow && i === 3;
        if (b) { S[i].bad(); await Kit.shake(x, S[i].g); } if (sl) { await x.move(sh.g, { x: 3.4, z: 1.35 }, 0.5); await Kit.shake(x, S[i].g, 0.05); }
        await f.add(N[i] + (b ? " ✖" : sl ? " 4.6 s" : ""), T[i][0], T[i][1], b ? 0xd92b3c : Kit.COL[N[i]], sl ? 1.1 : 0.35);
      }
    };
    x.caption("One pizza order travels through <b>four services</b>. Press a button, and watch the board!");
    x.btn("🍕 Order a pizza", async () => { x.caption("Every service writes down its own part: <b>one span each</b>."); await run(); await Kit.hop(x, cat.g); x.caption("🎉 Done! All four bars belong to the <b>same trace</b>."); }, "green");
    x.btn("🐌 A slow one", async () => { x.caption("Shelly is sleeping in front of the kitchen…"); await run(true); x.move(sh.g, { x: 3.5, z: 1.9 }, 0.4); x.caption("🐌 One look, and you know <b>where</b> the time went: the long green bar."); }, "pink");
    x.btn("👾 Oops!", async () => { await x.move(op.g, { x: 1.1, z: 1.3 }, 0.6, { arc: 0.8 }); x.caption("Oops has pulled a plug at <code>payments</code>…"); await run(false, true); x.move(op.g, { x: -2.5, z: 1.9 }, 0.6, { arc: 0.8 }); x.caption("👾 The <b>red</b> bar shows who failed. The kitchen never even heard of the order."); }, "purple");
  });

  /* ================= PART 1: WELCOME ================= */
  R("what-is", (x) => {
    Kit.set(x, 10.4); const fac = x.group({ y: 0 }), col = x.isDark() ? 0x55607c : 0x8d97ad;
    const walls = [x.box(5.2, 2.3, 0.14, col, { y: 1.15, z: 1 }), x.box(5.2, 2.3, 0.14, col, { y: 1.15, z: -1.4 }), x.box(0.14, 2.3, 2.4, col, { x: -2.6, y: 1.15, z: -0.2 }), x.box(0.14, 2.3, 2.4, col, { x: 2.6, y: 1.15, z: -0.2 })], roof = x.box(5.5, 0.2, 2.8, 0x3b3857, { y: 2.4, z: -0.2 });
    const gears = [-1.5, 0, 1.5].map((gx, i) => { const g = x.group({ parent: fac, x: gx, y: 1.1, z: -0.2 }); const d = x.cyl(0.55, 0.55, 0.22, [C.teal, C.yellow, C.lime][i], { parent: g, rx: Math.PI / 2 }); for (let k = 0; k < 8; k++) x.box(0.18, 0.18, 0.22, 0x3b3857, { parent: g, x: Math.cos(k * 0.785) * 0.62, y: Math.sin(k * 0.785) * 0.62, rz: k * 0.785 }); g.d = d; return g; });
    let bad = false, open = false; x.tick((dt) => gears.forEach((g, i) => (g.rotation.z += dt * (i % 2 ? -1 : 1) * (bad && i === 1 ? 0.12 : 1.4))));
    const otto = Kit.otto(x, { x: 4.1, z: 1.3, ry: -0.6 }), q = x.label("❓", { y: 3.1, size: 0.8, bg: "none" });
    const see = async (on) => { open = on; walls[0].visible = true; await x.anim(0.6, (k) => { const a = on ? 1 - 0.88 * k : 0.12 + 0.88 * k; x.setOpacity(walls[0], a); roof.position.y = on ? 2.4 + k * 1.1 : 3.5 - k * 1.1; x.setOpacity(roof, on ? 1 - 0.75 * k : 0.25 + 0.75 * k); }); q.setText(on ? (bad ? "💡" : "👀") : "❓"); };
    x.caption("A factory without windows. It's humming. Is everything all right in there?");
    x.btn("👾 Something breaks", async () => { bad = true; x.setColor(gears[1].d, 0xd92b3c); Kit.puff(x, [0, 2.7, 0.4], 0x8f8ba8, 8); q.setText(open ? "💡" : "💨"); x.caption(open ? "With open walls you see it at once: the <b>middle wheel</b> is jammed." : "Smoke! But which part is it? From outside you can <b>only guess</b>."); await Kit.hop(x, otto.g); }, "red");
    x.btn("👀 Open the walls", async () => { await see(true); x.caption(bad ? "🔴 There! The middle wheel hardly turns. That's <b>observability</b>: working out from outside what's wrong inside." : "Now we can see how it works, even while everything's fine."); }, "green");
    x.btn("🧰 Repair, close", async () => { bad = false; x.setColor(gears[1].d, C.yellow); await see(false); x.caption("All good again. But closed walls make the next problem a mystery again."); }, "blue");
  });

  R("monitoring", (x) => {
    Kit.set(x, 11.2); const L = ["CPU", "memory", "disk"].map((n, i) => { const g = x.group({ x: -4.4 + i * 1.15, z: -1 }); x.box(0.9, 1.5, 0.3, 0x3b3857, { parent: g, y: 0.9 }); const b = x.ball(0.27, C.green, { parent: g, y: 1.2, z: 0.16 }); x.label(n, { parent: g, y: 0.55, z: 0.2, size: 0.28 }); return b; });
    x.label("✅ the checklist", { x: -3.25, y: 2.15, z: -1, size: 0.34 });
    const R0 = [2, 9, 13], cats = [...Array(15)].map((_, i) => { const c = Kit.cat(x, { x: 0.2 + (i % 5) * 1.05, z: -1.4 + Math.floor(i / 5) * 1.25, s: 0.72, color: 0xffc27a }); c.bad = R0.includes(i); c.home = c.g.position.clone(); if (c.bad) x.label("💤", { parent: c.g, y: 1.6, size: 0.42, bg: "none" }); return c; });
    const otto = Kit.otto(x, { x: -1.5, z: 1.4, ry: 0.5 });
    const home = () => Promise.all(cats.map((c) => { c.paint(0xffc27a); return x.move(c.g, { x: c.home.x, z: c.home.z }, 0.4); }));
    x.caption("Three cats are waiting forever (💤). The lamps on the left know nothing about it.");
    x.btn("✅ Check the list", async () => { await home(); for (const b of L) { await x.scaleTo(b, 1.4, 0.2); await x.scaleTo(b, 1, 0.2); } x.caption("CPU green. Memory green. Disk green. <b>“Everything's fine!”</b> And three cats are still waiting."); }, "blue");
    x.btn("🔍 Ask a new question", async () => {
      await home(); await Kit.hop(x, otto.g); x.caption("🔍 “Who's waiting? And what do they have <b>in common</b>?”"); await x.wait(700);
      await Promise.all(cats.map((c, i) => (c.bad ? x.move(c.g, { x: 1.2 + R0.indexOf(i) * 1.3, z: 1.5 }, 0.6, { arc: 0.6 }) : x.move(c.g, { z: c.home.z * 0.5 - 1.1 }, 0.6)))); cats.filter((c) => c.bad).forEach((c) => c.paint(0xff3d8b));
      x.caption("All three have a <b>pink coupon</b>! Nobody had a lamp for that. <b>Observability</b> answers questions you've only just thought of.");
    }, "green");
  });

  R("the-shop", (x) => {
    Kit.set(x, 12.2, 6, [0, 6.4, 12.4, 0.7]);
    const P = { web: [-4.9, 1.2], gateway: [-2.6, -0.4], orders: [-0.2, 0.9], payments: [1.9, -1.4], kitchen: [2.5, 1.3], couriers: [4.9, 0.1], postgres: [-0.4, -1.9] }, S = {};
    Object.entries(P).forEach(([n, [a, b]]) => (S[n] = Kit.svc(x, n, { x: a, z: b, s: 0.85 })));
    const pipe = (a, b, c = 0xb9b3d3) => x.tube([[P[a][0], 0.06, P[a][1]], [(P[a][0] + P[b][0]) / 2, 0.06, (P[a][1] + P[b][1]) / 2], [P[b][0], 0.06, P[b][1]]], 0.05, c);
    [["web", "gateway"], ["gateway", "orders"], ["orders", "payments"], ["orders", "postgres"], ["orders", "kitchen"]].forEach(([a, b]) => pipe(a, b)); pipe("kitchen", "couriers", C.teal); x.label("📬 queue", { x: 3.9, y: 0.45, z: 1.5, size: 0.28 });
    const W = { web: "The website. A cat taps “Order”.", gateway: "The front door: checks who's there and shows the way.", orders: "The brain. It talks to nearly everybody.", payments: "Calls the bank. The bank takes its time.", kitchen: "Reserves oven and ingredients.", couriers: "Reads orders from a queue and sends a scooter.", postgres: "The memory of the shop: all orders are in here." };
    Object.entries(S).forEach(([n, s]) => x.click(s.g, () => x.run(async () => { x.caption(`<b>${n}</b>: ${W[n]}`); await Kit.hop(x, s.g, 0.3); })));
    const go = async (a, b) => { await Kit.mail(x, 0xfffaf0, S[a].at, S[b].at, 0.5); Kit.hop(x, S[b].g, 0.15); };
    x.caption("Our shop: six services, one database and a queue. <b>Tap a house!</b>");
    x.btn("🍕 Send an order", async () => { for (const [a, b] of [["web", "gateway"], ["gateway", "orders"], ["orders", "postgres"], ["postgres", "orders"], ["orders", "payments"], ["payments", "orders"], ["orders", "kitchen"]]) { x.caption(`<b>${a} → ${b}</b>: ${W[b]}`); await go(a, b); await x.wait(450); } x.caption("✅ “Thank you, cat!” The customer already has the answer…"); await x.wait(900); await go("kitchen", "couriers"); x.caption("…and only now the courier picks the order up from the queue. <b>Seven stops for one pizza!</b>"); }, "green");
    x.btn("🤔 Who's slow?", async () => { S.payments.paint(0xd92b3c); x.caption("The website says: “slow!” But it's <code>payments</code> that's dawdling, <b>three houses further on</b>. How would you find out without help?"); await Kit.shake(x, S.web.g); await x.wait(1400); S.payments.paint(); }, "orange");
  });

  R("signals", (x) => {
    Kit.set(x, 11.4); const X = [-4.1, -1.4, 1.4, 4.1], N = ["📈 metrics", "📜 logs", "🧵 traces", "🔥 profiles"], G = X.map((px, i) => { x.cyl(1.05, 1.15, 0.3, [0x12c2c9, 0xffd21f, 0x3a7bff, 0xff4757][i], { x: px, y: 0.15 }); const g = x.group({ x: px, y: 0.3 }); x.label(N[i], { x: px, y: 0.12, z: 1.35, size: 0.36 }); return g; });
    const sc = Kit.screen(x, { parent: G[0], w: 1.5, h: 1.1, n: 7, y: 0.95, v: [0.3, 0.4, 0.35, 0.5, 0.45, 0.6, 0.5] });
    const pages = [0, 1, 2, 3].map((i) => { const b = x.box(1.15, 0.1, 0.85, i % 2 ? 0xfffaf0 : 0xffe98a, { parent: G[1], y: 0.1 + i * 0.16, ry: i * 0.12 }); return b; });
    const bars = [[0, 1.6, C.orange], [0.1, 1.3, C.blue], [0.2, 0.5, C.green], [0.75, 0.6, C.pink]].map(([s, w, c], i) => x.box(w, 0.2, 0.2, c, { parent: G[2], x: -0.8 + s + w / 2, y: 1.5 - i * 0.36 }));
    const fl = [[1.5, C.yellow], [1.05, C.orange], [0.7, 0xff6a3d], [0.35, C.red]].map(([w, c], i) => x.box(w, 0.3, 0.5, c, { parent: G[3], x: -(1.5 - w) / 4, y: 0.2 + i * 0.33 }));
    const go = (i, cap, fn) => async () => { x.caption(cap); await Promise.all([Kit.hop(x, G[i], 0.4), fn()]); }; x.tick((dt, t) => fl.forEach((b, i) => (b.scale.y = 1 + Math.sin(t * 5 + i) * 0.08)));
    const A = [go(0, "📈 <b>Metrics</b>: “How much? How many? How fast?” Cheap, always on. They tell you <b>that</b> something's wrong.", () => sc.set([0.3, 0.4, 0.35, 0.5, 0.95, 0.9, 1], 0.7).then(() => x.wait(700)).then(() => sc.set([0.3, 0.4, 0.35, 0.5, 0.45, 0.6, 0.5]))), go(1, "📜 <b>Logs</b>: “What exactly happened?” The diary, with all the details.", async () => { for (const p of pages) await Kit.hop(x, p, 0.25); }), go(2, "🧵 <b>Traces</b>: “Where was the request, and how long?” One story through all services.", async () => { for (const b of bars) { await x.scaleTo(b, { x: 0.05, y: 1, z: 1 }, 0.1); } for (const b of bars) await x.scaleTo(b, 1, 0.3); }), go(3, "🔥 <b>Profiles</b>: “Which line of code eats the CPU?” The youngest signal.", async () => { for (const b of fl) await x.scaleTo(b, { x: 1.15, y: 1, z: 1.15 }, 0.15); for (const b of fl) await x.scaleTo(b, 1, 0.15); })];
    G.forEach((g, i) => x.click(g, () => x.run(A[i]))); x.caption("Four ways of looking at the <b>same</b> thing. Try each one!"); A.forEach((a, i) => x.btn(N[i], a, ["teal", "", "blue", "red"][i]));
  });

  R("what-is-otel", (x) => {
    Kit.set(x, 11, 5.8, [0, 5.6, 12, 0.9]); const A = ["orders", "payments", "kitchen"].map((n, i) => Kit.svc(x, n, { x: -4, z: -1.7 + i * 1.75, s: 0.8, ls: 0.36 }));
    const V = [["Tool A", C.red], ["Tool B", C.purple], ["Tool C", C.teal]].map(([n, c], i) => { const s = Kit.screen(x, { x: 4, z: -1.7 + i * 1.75, w: 1.3, h: 0.8, n: 5, name: n, ry: -0.35, color: c, v: [0.4, 0.6, 0.5, 0.8, 0.6] }); s.c = c; return s; });
    let P = [], hub = null; const clear = () => { P.forEach(Kit.kill); P = []; if (hub) { Kit.kill(hub.g); hub = null; } };
    const tube = async (a, b, c, r = 0.05, h = 0.7) => { const t = x.tube([a, [(a[0] + b[0]) / 2, h, (a[2] + b[2]) / 2 + x.rnd(-0.3, 0.3)], b], r, c); P.push(t); await x.wait(90); };
    const pa = (s, dx = 0.5) => [s.g.position.x + dx, 0.5, s.g.position.z];
    x.caption("Three services, three tools. Every tool wants <b>its own</b> cable.");
    const old = async () => { clear(); x.caption("Every service gets a special cable for every tool…"); for (const a of A) for (const v of V) await tube(pa(a), pa(v, -0.7), v.c, 0.045, 0.4 + Math.random() * 1.1); x.caption("🍝 <b>Nine cables</b> for three services. Want to change tool? Pull out all cables and start again."); };
    const neu = async () => { clear(); hub = Kit.colly(x, { x: 0, z: 0.05, s: 1.15, tag: "OpenTelemetry" }); await Kit.pop(x, hub.g, 1.15); for (const a of A) await tube(pa(a), [-0.5, 0.6, 0.05], C.yellow, 0.06, 0.5); await tube([0.5, 0.6, 0.05], pa(V[0], -0.7), C.yellow, 0.08, 0.6); await Kit.flow(x, pa(A[1]), pa(V[0], -0.7), C.orange, 5, 0.8); x.caption("🔌 One plug for everybody. The services don't even know <b>who's</b> at the other end."); };
    x.btn("🍝 The old way", old, "red"); x.btn("🔌 With OpenTelemetry", neu, "green");
    x.btn("🔁 Switch the tool", async () => { if (!hub) { x.caption("With the old way? Good luck: new code in <b>every single</b> service. Press “With OpenTelemetry” first."); return; } Kit.kill(P.pop()); x.caption("Unplug one cable, plug it in again…"); await x.wait(400); await tube([0.5, 0.6, 0.05], pa(V[2], -0.7), C.teal, 0.08, 0.6); await Kit.flow(x, [0.5, 0.6, 0], pa(V[2], -0.7), C.teal, 5); x.caption("✅ Done. Not one line changed in the three services."); }, "blue");
  });

  R("big-picture", (x) => {
    Kit.set(x, 11.8); const s = Kit.svc(x, "orders", { x: -4.6, z: -0.2 }), sdk = Kit.thing(x, "box", { x: -2.3, z: 0.1, color: C.pink, name: "🎒 SDK" }), col = Kit.colly(x, { x: 0.5, z: 0, s: 1.15, tag: "Collector" }), B = [["Metrics", C.teal, -1.5], ["Logs", C.yellow, 0], ["Traces", C.blue, 1.5]].map(([n, c, z]) => Kit.screen(x, { x: 4.2, z, w: 1.5, h: 0.75, n: 6, name: n, color: c, ry: -0.3, v: [0.1, 0.1, 0.1, 0.1, 0.1, 0.1] }));
    const otto = Kit.otto(x, { x: 2.5, z: 1.7, s: 0.85, ry: 0.6 }), wait = []; let fill = 0.1;
    x.caption("From left to right: your program, the SDK inside it, the Collector, the backend.");
    x.btn("📨 Make some telemetry", async () => {
      for (let i = 0; i < 4; i++) { if (wait.length >= 8) break; const c = [C.teal, C.yellow, C.blue][wait.length % 3]; const l = await Kit.mail(x, c, s.at, [-2.65 + (wait.length % 4) * 0.23, 0.95 + Math.floor(wait.length / 4) * 0.3, 0.2], 0.3, { keep: true, s: 0.5 }); l.col = c; wait.push(l); }
      x.caption(`🎒 ${wait.length} letters are waiting in the backpack. The SDK <b>never</b> walks for a single one.`);
    }, "orange");
    x.btn("🚚 Send the batch", async () => {
      if (!wait.length) { x.caption("The backpack is empty. Make some telemetry first!"); return; } const n = wait.length; x.caption("Off to the Collector, all together, in <b>OTLP</b>.");
      await Promise.all(wait.map((l, i) => x.move(l, { x: 0.5, y: 1.1, z: 0.4 }, 0.5 + i * 0.05, { arc: 0.6 }))); const cs = wait.map((l) => l.col); wait.splice(0).forEach(Kit.kill); await col.work(2); x.caption("📮 Colly sorts, tidies up, and sends everything to the right shelf.");
      await Promise.all(cs.map(async (c, i) => { await x.wait(i * 80); await Kit.mail(x, c, [0.8, 1.3, 0.2], [3.8, 0.8, [-1.5, 0, 1.5][i % 3]], 0.5, { s: 0.6 }); })); fill = Math.min(1, fill + 0.22); await Promise.all(B.map((b) => b.set([...Array(6)].map(() => fill * (0.6 + Math.random() * 0.4))))); await Kit.hop(x, otto.g); x.caption(`✅ ${n} letters stored. Now somebody can look at them.`);
    }, "green");
    x.btn("💥 Collector breaks", async () => { x.caption("📮💤 The Collector is asleep. Does the shop stop now?"); await x.spin(col.g, { z: 1.2 }, 0.4); await Kit.hop(x, s.g); x.caption("🍕 <b>No!</b> <code>orders</code> goes on baking. Telemetry may get lost, customers may not."); await x.wait(1600); await x.spin(col.g, { z: 0 }, 0.4); }, "red");
  });

  R("first-trace", (x) => {
    Kit.set(x, 10.8); const lap = x.group({ x: -3.4, z: 0.6, ry: 0.35 }); x.box(2.1, 0.1, 1.3, 0x8d97ad, { parent: lap, y: 0.06 }); const scr = x.group({ parent: lap, y: 0.1, z: -0.62, rx: -0.2 }); x.box(2.1, 1.35, 0.08, 0x3b3857, { parent: scr, y: 0.68 }); x.box(1.9, 1.15, 0.02, 0x101c33, { parent: scr, y: 0.68, z: 0.05, outline: false }); const out = x.label("$ _", { parent: scr, y: 0.7, z: 0.1, size: 0.3, bg: "none", fg: "#8ff0b4" });
    const f = Kit.fall(x, { x: 1.9, z: -1, w: 5, h: 2.2, y: 1.9, title: "🔭 Grafana" }), otto = Kit.otto(x, { x: 4.6, z: 1.4, s: 0.9, ry: -0.6 }); let on = false;
    x.caption("Your laptop, and next to it the telescope. Both are still off.");
    x.btn("▶️ Start", async () => { if (on) { x.caption("It's running already. Send a request!"); return; } out.setText("docker run …"); await x.wait(600); out.setText("opentelemetry-\ninstrument …"); await x.wait(700); out.setText("ready ✔"); on = true; await Kit.hop(x, otto.g); x.caption("✅ Both are running. And you haven't changed <b>one line</b> of your program."); }, "blue");
    x.btn("🍕 Send a request", async () => { if (!on) { x.caption("Press <b>Start</b> first."); return; } f.clear(); out.setText("curl …/order"); await Kit.mail(x, 0xfffaf0, [-3.3, 1.2, 0.6], [1.6, 2, -0.8], 0.8, { arc: 1.2 }); await f.add("GET /order", 0, 1, C.blue); await f.add("check stock", 0.05, 0.12, C.green); await f.add("bake", 0.2, 0.5, C.orange); await f.add("POST /charge", 0.72, 0.25, C.pink); out.setText("200 OK 🍕"); x.caption("🎉 <b>Your first trace!</b> Four spans, one story."); }, "green");
    x.btn("🐌 Find the snail", async () => { if (f.rows.length < 4) { x.caption("First we need a trace."); return; } const r = f.rows[2]; for (let i = 0; i < 3; i++) { x.setColor(r.bar, C.yellow); await x.wait(180); x.setColor(r.bar, C.orange); await x.wait(180); } x.caption("🐌 <code>bake</code> takes half of the time. That's where you'd start."); }, "pink");
  });
})();
