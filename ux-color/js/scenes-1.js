/* =========================================================
   3D scenes (1/5): shared builders + hero + parts 1 and 2.
   Each scene: Kit.register("<chapter-id>", (x) => { ... }), see kit.js for the x API.
   Builders live on Kit and are used by scenes-2…5 too:
   Kit.pip / cami / ella / muddle / pal (characters), Kit.board (a painted 2D board), Kit.phone, Kit.cone (ice cream),
   Kit.house, Kit.slice / wheel (color wheel), Kit.lamp, Kit.knob, Kit.say (speech bubble), Kit.set (camera + floor; call it first).
   x.ok(L, C, hue) makes a color; x.vivid / x.pale / x.deep are the chapter's own colors. Tweens only run once a scene is mounted.
   ========================================================= */
(function () {
  const C = Kit.C, R = Kit.register, T = window.THREE, INK = 0x24213a;
  if (!T) return;
  const PI = Math.PI;

  /* ---------- small helpers ---------- */
  Kit.ground = (x, w, d, o = {}) => { x.box(w + 0.4, 0.26, d + 0.4, x.isDark() ? 0x1d1830 : x.ok(0.7, 0.1, x.hue), { y: -0.3 }); return x.box(w, 0.3, d, x.isDark() ? x.ok(0.46, 0.1, x.hue) : o.color ?? 0xfffaf2, { y: -0.15, ...o }); };
  /** camera + floor; keeps `w` units in view on narrow stages */
  Kit.set = (x, w = 10.6, d = 5.4, cam = [0, 4.6, 11.2, 1.15], floor = true) => { x.cam(...cam); x.fit = w * 1.1; if (floor) return Kit.ground(x, w - 0.2, d); };
  Kit.kill = (obj) => { if (!obj) return; obj.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.material) { if (o.material.map) o.material.map.dispose(); o.material.dispose(); } }); if (obj.parent) obj.parent.remove(obj); };
  Kit.hop = async (x, obj, h = 0.5) => { const y = obj.userData.y0 ?? (obj.userData.y0 = obj.position.y); await x.move(obj, { y: y + h }, 0.18, { ease: "out" }); await x.move(obj, { y }, 0.18, { ease: "in" }); delete obj.userData.y0; };
  Kit.shake = async (x, obj, amt = 0.14) => { const px = obj.position.x; for (let i = 0; i < 3; i++) { await x.move(obj, { x: px + amt }, 0.05, { ease: "lin" }); await x.move(obj, { x: px - amt }, 0.05, { ease: "lin" }); } await x.move(obj, { x: px }, 0.05); };
  Kit.pop = async (x, obj, s = 1) => { obj.visible = true; obj.scale.setScalar(0.01); await x.scaleTo(obj, s, 0.4); };
  Kit.pop2 = (x, sp) => { const s = sp.scale.clone(); sp.scale.set(0.01, 0.01, 1); return x.anim(0.25, (k) => sp.scale.set(s.x * k, s.y * k, 1), { ease: "out" }); };
  Kit.say = async (x, obj, text, ms = 1200, o = {}) => { const l = x.label(text, { parent: obj, y: o.y ?? 2.3, size: o.size || 0.36, bg: o.bg || "#ffffff" }); await Kit.pop2(x, l); await x.wait(ms); Kit.kill(l); };
  Kit.fly = async (x, color, a, b, d = 0.6, arc = 1, r = 0.16) => { const m = x.ball(r, color, { x: a[0], y: a[1], z: a[2] }); await x.move(m, { x: b[0], y: b[1], z: b[2] }, d, { arc }); return m; };
  Kit.puff = (x, p, color = 0xfffaf0, n = 8, parent) => { for (let i = 0; i < n; i++) { const a = (i / n) * 2 * PI, b = x.ball(0.14, color, { x: p[0], y: p[1], z: p[2], parent }); x.anim(0.5, (k) => { b.position.set(p[0] + Math.cos(a) * k * 0.9, p[1] + Math.sin(a) * k * 0.6 + k * 0.2, p[2] + 0.2); b.scale.setScalar(1.1 - k); }).then(() => Kit.kill(b)); } };
  /** smooth recolor: from the current color to another */
  Kit.tint = (x, mesh, to, d = 0.4) => { const a = mesh.material.color.clone(), b = new T.Color(to); return x.anim(d, (k) => mesh.material.color.copy(a).lerp(b, k)); };
  /** endless loop of small shows, started when the scene mounts */
  const idle = (x, inner, arms = [], k = 1) => { const ph = Math.random() * 6; x.tick((dt, t) => { inner.position.y = Math.abs(Math.sin(t * 2.1 + ph)) * 0.05 * k; arms.forEach((a, i) => (a.rotation.x = Math.sin(t * 2.1 + ph) * (i ? -0.22 : 0.22))); }); };
  const root = (x, o) => x.group({ x: o.x, y: o.y, z: o.z, s: o.s, ry: o.ry, parent: o.parent });
  const tagOf = (x, g, o, y) => (o.tag ? x.label(o.tag, { parent: g, y: o.ty || y, size: o.ts || 0.32, bg: o.bg || "#fffaf0" }) : null);
  const eye = (x, p, ex, y, z, r = 0.05) => x.ball(r, 0x1b1726, { parent: p, x: ex, y, z });

  /* ---------- characters ---------- */
  /** Pip the penguin, with a paper hat */
  Kit.pip = (x, o = {}) => {
    const g = root(x, o), inner = x.group({ parent: g }), col = 0x2f3a78;
    [-0.16, 0.16].forEach((fx) => x.ball(0.14, C.orange, { parent: inner, x: fx, y: 0.06, z: 0.14 }).scale.set(1, 0.45, 1.5));
    x.ball(0.42, col, { parent: inner, y: 0.56 }).scale.set(1, 1.25, 0.92); x.ball(0.34, 0xfffaf0, { parent: inner, y: 0.52, z: 0.13 }).scale.set(0.95, 1.2, 0.85);
    const arms = [-1, 1].map((s) => { const a = x.group({ parent: inner, x: s * 0.4, y: 0.8, rz: s * 0.42 }); x.ball(0.12, col, { parent: a, y: -0.2 }).scale.set(0.55, 2.1, 0.9); return a; });
    const head = x.ball(0.34, col, { parent: inner, y: 1.22 }); [-1, 1].forEach((s) => { x.ball(0.17, 0xfffaf0, { parent: head, x: s * 0.11, y: 0.01, z: 0.2 }); eye(x, head, s * 0.11, 0.05, 0.36, 0.045); });
    x.cone(0.09, 0.22, C.orange, { parent: head, y: -0.06, z: 0.42, rx: PI / 2, outline: false, seg: 10 });
    if (o.hat !== false) { x.cyl(0.25, 0.23, 0.22, 0xffffff, { parent: head, y: 0.36 }); x.cyl(0.255, 0.25, 0.07, C.pink, { parent: head, y: 0.29, outline: false }); }
    const tag = tagOf(x, g, o, 2.1); idle(x, inner, arms); return { g, inner, head, arms, tag };
  };
  /** Cami the chameleon. cami.paint(color) */
  Kit.cami = (x, o = {}) => {
    const g = root(x, o), inner = x.group({ parent: g }), col = o.color ?? x.vivid, P = [], b = (r, p, s) => { const m = x.ball(r, col, { parent: inner, ...p }); if (s) m.scale.set(...s); P.push(m); return m; };
    b(0.42, { y: 0.62 }, [1.35, 0.95, 0.75]); [[-0.32, 0.2], [0.3, 0.2], [-0.32, -0.2], [0.3, -0.2]].forEach(([a, z]) => { P.push(x.cyl(0.07, 0.06, 0.42, col, { parent: inner, x: a, y: 0.2, z, outline: false })); b(0.1, { x: a, y: 0.05, z: z + 0.04 }, [1.1, 0.5, 1.4]); });
    const head = x.group({ parent: inner, x: 0.62, y: 0.86 }), hm = x.ball(0.3, col, { parent: head }); hm.scale.set(1.15, 0.9, 0.85); P.push(hm);
    const crest = x.cone(0.2, 0.36, col, { parent: head, x: -0.14, y: 0.28, rz: 0.4, outline: false, seg: 8 }); P.push(crest);
    const eyes = [-1, 1].map((s) => { const e = x.group({ parent: head, x: 0.1, y: 0.08, z: s * 0.24 }); P.push(x.ball(0.15, col, { parent: e })); x.ball(0.1, 0xfffaf0, { parent: e, z: s * 0.08 }); const p = x.ball(0.05, 0x1b1726, { parent: e, z: s * 0.17 }); return { e, p, s }; });
    x.box(0.28, 0.025, 0.4, 0x5a2a3a, { parent: head, x: 0.2, y: -0.12, outline: false });
    const tail = x.mesh(new T.TorusGeometry(0.26, 0.08, 10, 26, PI * 1.75), col, { parent: inner, x: -0.78, y: 0.6, rz: -0.3, outline: false }); P.push(tail); const t2 = x.mesh(new T.TorusGeometry(0.11, 0.06, 8, 18, PI * 1.5), col, { parent: inner, x: -0.72, y: 0.58, outline: false }); P.push(t2);
    const tag = tagOf(x, g, o, 1.75), ph = Math.random() * 6; x.tick((dt, t) => { inner.position.y = Math.sin(t * 1.4 + ph) * 0.025; eyes.forEach(({ p, s }, i) => { p.position.x = Math.sin(t * (i ? 1.3 : 0.9) + i * 2) * 0.06; p.position.y = Math.cos(t * (i ? 0.8 : 1.5) + i) * 0.05; }); });
    return { g, inner, head, tag, parts: P, paint: (c, d = 0.35) => Promise.all(P.map((m) => (d ? Kit.tint(x, m, c, d) : x.setColor(m, c)))) };
  };
  /** Ella the elephant, with glasses and a flower */
  Kit.ella = (x, o = {}) => {
    const g = root(x, o), inner = x.group({ parent: g }), col = o.color ?? 0xa9a9d6, pale = 0xffc6dc;
    [-0.24, 0.24].forEach((fx) => x.cyl(0.19, 0.22, 0.3, col, { parent: inner, x: fx, y: 0.15 })); const body = x.ball(0.5, col, { parent: inner, y: 0.68 }); body.scale.set(1.05, 1.05, 0.95);
    const arms = [-1, 1].map((s) => { const a = x.group({ parent: inner, x: s * 0.48, y: 0.92, rz: s * 0.5 }); x.ball(0.14, col, { parent: a, y: -0.2 }).scale.set(0.9, 1.9, 0.9); return a; });
    const head = x.ball(0.44, col, { parent: inner, y: 1.42 }); const ears = [-1, 1].map((s) => { const e = x.group({ parent: head, x: s * 0.4, y: 0.06 }); x.ball(0.36, col, { parent: e, x: s * 0.2 }).scale.set(0.95, 1.1, 0.25); x.ball(0.25, pale, { parent: e, x: s * 0.2, z: 0.07 }).scale.set(0.9, 1.05, 0.15); return e; });
    const trunk = x.group({ parent: head, y: -0.1, z: 0.36 }); x.tube([[0, 0, 0], [0, -0.16, 0.2], [0, -0.4, 0.26], [0.04, -0.58, 0.36], [0.06, -0.6, 0.52]], 0.105, col, { parent: trunk });
    [-1, 1].forEach((s) => { eye(x, head, s * 0.17, 0.1, 0.4, 0.05); if (o.glasses !== false) x.torus(0.13, 0.022, 0xd81e6f, { parent: head, x: s * 0.17, y: 0.1, z: 0.43 }); });
    const fl = x.group({ parent: head, x: 0.24, y: 0.38, z: 0.14 }); for (let i = 0; i < 5; i++) x.ball(0.07, C.yellow, { parent: fl, x: Math.cos(i * 1.257) * 0.09, y: Math.sin(i * 1.257) * 0.09 }); x.ball(0.06, C.orange, { parent: fl, z: 0.04 });
    const tag = tagOf(x, g, o, 2.35); idle(x, inner, arms, 0.7); x.tick((dt, t) => { ears.forEach((e, i) => (e.rotation.y = (i ? 1 : -1) * (0.25 + Math.sin(t * 2.2) * 0.18))); trunk.rotation.z = Math.sin(t * 1.3) * 0.12; });
    return { g, inner, head, body, arms, tag };
  };
  /** Muddle, a gray tangle. muddle.color(c) */
  Kit.muddle = (x, o = {}) => {
    const g = root(x, o), inner = x.group({ parent: g, y: 0.55 }), rs = []; for (let i = 0; i < 8; i++) rs.push(x.torus(0.3 + (i % 3) * 0.06, 0.035, [0x8d8aa0, 0x6d6a82, 0xa6a3b8][i % 3], { parent: inner, rx: i * 0.9, ry: i * 1.7, rz: i * 0.5 }));
    x.ball(0.24, 0x5b586e, { parent: inner }); [-1, 1].forEach((s) => { x.ball(0.12, 0xffffff, { parent: inner, x: s * 0.14, y: 0.06, z: 0.28 }); eye(x, inner, s * 0.12, 0.06, 0.39, 0.052); });
    const tag = tagOf(x, g, o, 1.45), ph = Math.random() * 6; x.tick((dt, t) => { rs.forEach((r, i) => (r.rotation.z += dt * (i % 2 ? 0.8 : -0.6))); inner.position.y = 0.55 + Math.sin(t * 2 + ph) * 0.06; });
    return { g, inner, rs, tag };
  };
  /** other customers: kind = "bunny" | "cat" | "bear" | "duck" | "frog" */
  Kit.pal = (x, kind = "cat", o = {}) => {
    const D = { bunny: 0xf6eee6, cat: 0xffa54d, bear: 0xa8734a, duck: 0xffd84a, frog: 0x63c95b }, col = o.color ?? D[kind], g = root(x, o), inner = x.group({ parent: g }), P = [];
    const b = x.ball(0.28, col, { parent: inner, y: 0.34 }); b.scale.set(1, 1.2, 0.9); const h = x.ball(0.28, col, { parent: inner, y: 0.88 }); P.push(b, h); [-1, 1].forEach((s) => eye(x, h, s * 0.1, 0.05, 0.25, 0.042));
    [-1, 1].forEach((s) => { let e; if (kind === "bunny") { e = x.ball(0.08, col, { parent: h, x: s * 0.12, y: 0.4 }); e.scale.set(0.9, 2.8, 0.6); } else if (kind === "cat") e = x.cone(0.1, 0.2, col, { parent: h, x: s * 0.16, y: 0.26, rz: -s * 0.2, outline: false, seg: 8 }); else if (kind === "bear") e = x.ball(0.1, col, { parent: h, x: s * 0.2, y: 0.22 }); else if (kind === "frog") { e = x.ball(0.1, col, { parent: h, x: s * 0.13, y: 0.24 }); eye(x, e, 0, 0.02, 0.08, 0.045); } if (e) P.push(e); });
    if (kind === "duck") x.ball(0.1, C.orange, { parent: h, y: -0.05, z: 0.3 }).scale.set(1.2, 0.5, 1.3); else x.ball(0.035, kind === "bear" ? 0x3b2a20 : 0xff6f91, { parent: h, y: -0.04, z: 0.28 });
    const tag = tagOf(x, g, o, 1.6); idle(x, inner); return { g, inner, head: h, tag, parts: P, paint: (c) => P.forEach((m) => x.setColor(m, c)) };
  };

  /* ---------- things ---------- */
  /** a flat board painted with canvas 2D: draw(g, W, H). board.paint(fn) paints it again */
  Kit.board = (x, w, h, draw, o = {}) => {
    const S = o.px || 110, cv = document.createElement("canvas"); cv.width = w * S; cv.height = h * S; const tex = new T.CanvasTexture(cv); tex.minFilter = T.LinearFilter;
    const g = x.group({ x: o.x, y: o.y, z: o.z, rx: o.rx, ry: o.ry, rz: o.rz, s: o.s, parent: o.parent }), frame = o.frame === false ? null : x.box(w + 0.14, h + 0.14, o.d || 0.1, o.color ?? 0x24213a, { parent: g, z: -(o.d || 0.1) / 2 - 0.01 });
    const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: tex, transparent: true })); m.position.z = 0.01; g.add(m);
    const b = { g, m, frame, paint: (fn) => { const c = cv.getContext("2d"); c.save(); c.scale(S, S); c.clearRect(0, 0, w, h); c.textBaseline = "middle"; c.textAlign = "center"; fn(c, w, h); c.restore(); tex.needsUpdate = true; } };
    if (draw) b.paint(draw); return b;
  };
  /** canvas helpers: rounded box and text (sizes in scene units) */
  Kit.rr = (g, x, y, w, h, r, fill, stroke, lw = 0.03) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw; g.stroke(); } };
  // drawn 100x bigger and scaled back down: browsers skip emoji in fonts smaller than a pixel
  Kit.tx = (g, t, x, y, s = 0.2, c = "#1d1830", o = {}) => { g.save(); g.translate(x, y); g.scale(0.01, 0.01); g.font = `${o.b ? 800 : 500} ${s * 100}px ${o.f || '"Atkinson Hyperlegible Next", sans-serif'}`; g.fillStyle = c; g.textAlign = o.a || "center"; g.fillText(t, 0, 0); g.restore(); };
  /** a 3D phone; phone.paint((g, W, H) => …) draws its screen (1.5 × 2.9 units) */
  Kit.phone = (x, draw, o = {}) => { const g = x.group({ x: o.x, y: o.y ?? 1.75, z: o.z, rx: o.rx, ry: o.ry, rz: o.rz, s: o.s, parent: o.parent }); x.box(1.74, 3.2, 0.18, 0x1d1830, { parent: g }); const b = Kit.board(x, 1.5, 2.9, draw || ((c, w, h) => Kit.rr(c, 0, 0, w, h, 0.05, "#fff")), { parent: g, frame: false, z: 0.1, px: 150 }); if (o.name) x.label(o.name, { parent: g, y: 1.95, size: 0.32 }); return { g, paint: b.paint }; };
  /** a ready-made Scoops screen: s = {bg, fg, acc, list: [[color, name]], btn} */
  Kit.scoopsUI = (s = {}) => (g, w, h) => { const bg = s.bg || "#fff8f2", fg = s.fg || "#3a1530", ac = s.acc || "#c9185f"; Kit.rr(g, 0, 0, w, h, 0.04, bg); Kit.tx(g, s.title || "Scoops", 0.12, 0.28, 0.21, fg, { b: 1, a: "left" }); (s.list || [["#ff9fbd", "Cherry"], ["#ffc46b", "Mango"], ["#f2e86a", "Lemon"]]).forEach(([c, n], i) => { const y = 0.52 + i * 0.56; Kit.rr(g, 0.1, y, w - 0.2, 0.48, 0.1, s.card || "#ffffff", s.line || "#ecd9dd", 0.015); g.fillStyle = c; g.beginPath(); g.arc(0.36, y + 0.24, 0.16, 0, 7); g.fill(); Kit.tx(g, n, 0.62, y + 0.25, 0.16, fg, { a: "left" }); }); if (s.btn !== "") { Kit.rr(g, 0.1, h - 0.56, w - 0.2, 0.44, 0.12, ac); Kit.tx(g, s.btn || "Order", w / 2, h - 0.33, 0.19, s.on || "#ffffff", { b: 1 }); } };
  /** an ice cream: cone + n scoops */
  Kit.cone = (x, o = {}) => { const g = root(x, o), cols = o.colors || [o.color ?? C.pink]; x.cone(0.22, 0.6, 0xe0a35a, { parent: g, y: 0.3, rx: PI, seg: 12 }); const sc = cols.map((c, i) => x.ball(0.25 - i * 0.015, c, { parent: g, y: 0.68 + i * 0.3 })); if (o.cherry) x.ball(0.07, C.red, { parent: g, y: 0.68 + cols.length * 0.3 - 0.03 }); return { g, sc }; };
  Kit.cup = (x, o = {}) => { const g = root(x, o); x.cyl(0.32, 0.22, 0.34, o.cup ?? 0xfffaf0, { parent: g, y: 0.17 }); const sc = x.ball(0.27, o.color ?? C.pink, { parent: g, y: 0.42 }); return { g, sc }; };
  /** a small house / shop with a striped awning and a door that swings. house.door.rotation.y opens it */
  Kit.house = (x, o = {}) => {
    const g = root(x, o), w = o.w || 2.2, h = o.h || 1.9, wall = x.box(w, h, 1.6, o.color ?? 0xffe3c2, { parent: g, y: h / 2 }), roof = x.box(w + 0.24, 0.14, 1.84, 0x3b3857, { parent: g, y: h + 0.07 });
    const n = 6, aw = x.group({ parent: g, y: h - 0.34, z: 0.98, rx: 0.5 }), st = []; for (let i = 0; i < n; i++) st.push(x.box(w / n, 0.06, 0.56, i % 2 ? 0xffffff : o.awn ?? C.pink, { parent: aw, x: -w / 2 + (i + 0.5) * (w / n), outline: false }));
    x.box(0.78, 1.3, 0.03, 0x2b2742, { parent: g, x: o.dx || 0, y: 0.65, z: 0.81, outline: false }); const door = x.group({ parent: g, x: (o.dx || 0) - 0.37, z: 0.84 }), leaf = x.box(0.74, 1.26, 0.07, o.doorC ?? 0x2f7fe0, { parent: door, x: 0.37, y: 0.63 });
    const win = x.box(0.5, 0.5, 0.04, 0xbfeaff, { parent: g, x: o.wx ?? -w / 2 + 0.42, y: 0.95, z: 0.81 }); const lab = o.name ? x.label(o.name, { parent: g, y: h + 0.5, size: o.ls || 0.36 }) : null;
    return { g, wall, roof, door, leaf, st, win, lab };
  };
  /** one slice of a ring (a0…a1 in radians, clockwise from the top), lying in the xy plane */
  Kit.slice = (x, r0, r1, a0, a1, h, color, o = {}) => { const s = new T.Shape(), n = Math.max(2, Math.ceil((a1 - a0) / 0.16)); for (let i = 0; i <= n; i++) { const a = a0 + ((a1 - a0) * i) / n; s[i ? "lineTo" : "moveTo"](Math.sin(a) * r1, Math.cos(a) * r1); } for (let i = n; i >= 0; i--) { const a = a0 + ((a1 - a0) * i) / n; s.lineTo(Math.sin(a) * r0, Math.cos(a) * r0); } return x.mesh(new T.ExtrudeGeometry(s, { depth: h, bevelEnabled: false }), color, o); };
  /** a color wheel of n slices. wheel.s = slices, wheel.col(i, n) = color. Put it flat with rx: -PI / 2 */
  Kit.wheel = (x, o = {}) => { const g = x.group({ x: o.x, y: o.y, z: o.z, rx: o.rx, ry: o.ry, rz: o.rz, s: o.s, parent: o.parent }), n = o.n || 12, f = o.fn || ((i) => x.ok(0.73, 0.17, (i / n) * 360)), s = [...Array(n)].map((_, i) => Kit.slice(x, o.r0 ?? 0.7, o.r || 1.8, ((i - 0.5) / n) * 2 * PI, ((i + 0.5) / n) * 2 * PI, o.h || 0.22, f(i, n), { parent: g })); return { g, s, n, at: (i, r) => { const a = (i / n) * 2 * PI; return [Math.sin(a) * r, Math.cos(a) * r]; } }; };
  /** a spotlight: housing + see-through beam. lamp.on(a) */
  Kit.lamp = (x, color, o = {}) => { const g = x.group({ x: o.x, y: o.y ?? 3.4, z: o.z, rx: o.rx, rz: o.rz, ry: o.ry, s: o.s, parent: o.parent }), L = o.len || 3.2; x.cyl(0.2, 0.3, 0.5, 0x3b3857, { parent: g }); x.cyl(0.26, 0.26, 0.04, color, { parent: g, y: -0.27, outline: false }); const b = x.mesh(new T.ConeGeometry(o.r || 1, L, 26, 1, true), color, { parent: g, y: -0.28 - L / 2, opacity: 0.32, outline: false }); b.material.depthWrite = false; b.material.side = T.DoubleSide; return { g, beam: b, on: (a) => { b.material.opacity = 0.32 * a; b.visible = a > 0.02; } }; };
  /** a tall bar that can grow. bar.to(height) */
  Kit.bar = (x, color, o = {}) => { const g = x.group({ x: o.x, y: o.y, z: o.z, parent: o.parent }), b = x.box(o.w || 0.6, 1, o.d || 0.6, color, { parent: g }); const put = (h) => { b.scale.y = Math.max(0.02, h); b.position.y = Math.max(0.02, h) / 2; }; let cur = o.h ?? 0.05; put(cur); if (o.name) x.label(o.name, { parent: g, y: -0.02, z: (o.d || 0.6) / 2 + 0.35, size: o.ls || 0.28 }); return { g, b, to: (h, d = 0.6) => { const a = cur; cur = h; return x.anim(d, (k) => put(a + (h - a) * k)); }, get h() { return cur; } }; };
  Kit.block = (x, text, color, p, size = [1.6, 0.7, 0.6], o = {}) => { const g = x.group({ x: p[0], y: p[1], z: p[2] || 0, parent: o.parent, ry: o.ry }), b = x.box(...size, color, { parent: g }), l = x.label(text, { parent: g, z: size[2] / 2 + 0.05, size: o.ls || 0.3, bg: "none", fg: o.fg || "#1d1830" }); return { g, b, l }; };
  const FL = (Kit.FL = [0xff7fa8, 0xffb347, 0xf5e663, 0x9be06a, 0x7fd8ff, 0xc9a6ff, 0x8a5a3b, 0xfff3dc]);

  /* ================= HERO ================= */
  R("hero", (x) => {
    Kit.set(x, 12.4, 5.2, [0, 4.6, 12.4, 1.5]); x.sway = 0.12;
    const shop = Kit.house(x, { x: -2.6, z: -1.1, w: 3.4, h: 2.2, dx: 0.9, wx: -0.8, name: "🍦 Scoops" }), ph = Kit.phone(x, null, { x: 1.35, z: -0.5, ry: -0.12, y: 1.8 });
    const pip = Kit.pip(x, { x: -0.7, z: 1.2, ry: 0.2, tag: "Pip" }), ella = Kit.ella(x, { x: 4.1, z: 0.9, ry: -0.55, s: 0.95, tag: "Ella" }), cami = Kit.cami(x, { x: -4.2, z: 1.5, ry: -0.35, tag: "Cami" }), mud = Kit.muddle(x, { x: 1.4, y: 3.45, z: -0.4, s: 0.9, tag: "Muddle" });
    const bad = (g, w, h) => { Kit.rr(g, 0, 0, w, h, 0, "#8cff3b"); Kit.tx(g, "!!! WELCOME !!!", w / 2, 0.2, 0.17, "#ff0000", { b: 1 }); ["#00c2ff", "#ff00e1", "#ffe600", "#ff8800", "#2a2aff"].forEach((c, i) => { Kit.rr(g, 0.08 + (i % 2) * 0.12, 0.4 + i * 0.4, 1.2, 0.3, 0, c); Kit.tx(g, ["ITEM_041", "click here", "NEWS", "ITEM_042", "awards"][i], 0.75, 0.55 + i * 0.4, 0.14, ["#fff", "#ffe600", "#fff", "#ff0", "#f00"][i]); }); Kit.rr(g, 0.1, 2.5, 0.34, 0.16, 0, "#bbb"); Kit.tx(g, "ok", 0.27, 2.58, 0.1, "#888"); };
    ph.paint(bad); let good = false;
    x.caption("Pip's first app. Muddle has moved in, and Ella is lost. <b>Shall we tidy up?</b>");
    x.btn("🪄 Fix the app", async () => {
      if (good) { good = false; ph.paint(bad); mud.g.visible = true; await Kit.pop(x, mud.g, 0.9); x.caption("Oh no, version 1 is back!"); return; } good = true; await Kit.shake(x, mud.g); Kit.puff(x, [1.4, 3.9, -0.2], 0xa6a3b8, 12); await x.scaleTo(mud.g, 0.01, 0.3, { ease: "in" }); mud.g.visible = false; await x.spin(ph.g, { y: -0.12 + PI }, 0.35, { ease: "in" }); ph.paint(Kit.scoopsUI()); await x.spin(ph.g, { y: -0.12 + 2 * PI }, 0.4, { ease: "out" }); ph.g.rotation.y = -0.12; x.caption("Same shop, same ice cream. Now it has <b>space, order and one clear button</b>."); await Kit.hop(x, ella.g, 0.5); Kit.say(x, ella.g, "Cherry, please! 🍒", 1500, { y: 2.9 });
    }, "green");
    x.btn("🎨 Cami, show off!", async () => { x.caption("Same Cami, five moods. <b>Color changes how everything feels.</b>"); for (const h of [25, 90, 150, 230, 320]) { const c = x.ok(0.73, 0.18, h); cami.paint(c, 0.3); shop.st.forEach((s, i) => !(i % 2) && Kit.tint(x, s, c, 0.3)); Kit.tint(x, shop.leaf, x.ok(0.55, 0.15, h + 180), 0.3); await x.wait(620); } }, "pink");
    x.btn("🐘 Order something", async () => { if (!good) { x.caption("🐘 “ITEM_041? Click where? …I'll go next door.”"); await Kit.say(x, ella.g, "Huh?! 😕", 1100, { y: 2.9 }); await Kit.shake(x, ella.g, 0.08); return; } x.caption("One tap. Pip scoops. <b>That's UX.</b>"); await Kit.hop(x, pip.g); const c = Kit.cone(x, { x: -0.3, y: 1, z: 1.6, colors: [C.pink, 0xffb347], cherry: true, s: 1.2 }); await x.move(c.g, { x: 3.3, y: 1, z: 1.7 }, 0.9, { arc: 1.4 }); await Kit.hop(x, ella.g, 0.4); await x.wait(700); Kit.kill(c.g); }, "blue");
  });

  /* ================= PART 1 ================= */
  R("what-is-ux", (x) => {
    Kit.set(x, 11); const A = Kit.house(x, { x: -2.9, z: -1, name: "Shop A", color: 0xd9d6e8, awn: 0x8d8aa0, doorC: 0x6b6880 }), B = Kit.house(x, { x: 2.9, z: -1, name: "Shop B", awn: x.vivid, doorC: C.green });
    x.box(0.05, 0.5, 0.06, 0xffffff, { parent: A.door, x: 0.62, y: 0.65, z: 0.08 }); x.label("PUSH", { parent: A.door, x: 0.37, y: 1.05, z: 0.1, size: 0.16 }); x.box(0.18, 0.34, 0.03, 0xffffff, { parent: B.door, x: 0.6, y: 0.68, z: 0.05 });
    Kit.muddle(x, { x: -4.6, z: 0.5, s: 0.7 }); Kit.pip(x, { x: 4.75, z: 0.3, s: 0.8, ry: -0.5 }); const e = Kit.ella(x, { x: 0, z: 1.6, s: 0.85 });
    const home = () => x.move(e.g, { x: 0, z: 1.6 }, 0.6); x.caption("Both shops sell <b>exactly the same ice cream</b>. Send Ella to each of them.");
    x.btn("🚪 Shop A", async () => { await x.move(e.g, { x: -2.9, z: 0.75 }, 0.8); x.caption("The handle says “pull me”, but the sign says “PUSH”."); for (let i = 0; i < 2; i++) { await x.spin(A.door, { y: -0.14 }, 0.12); await x.spin(A.door, { y: 0 }, 0.1); await Kit.shake(x, e.g, 0.06); } await Kit.say(x, e.g, "Is it closed?", 900, { y: 2.8 }); await home(); x.caption("😖 She leaves. The ice cream was good. The <b>experience</b> wasn't."); }, "red");
    x.btn("🚪 Shop B", async () => { await x.move(e.g, { x: 2.9, z: 0.9 }, 0.8); x.spin(B.door, { y: 1.5 }, 0.4); await x.move(e.g, { z: 0.1 }, 0.4); x.scaleTo(e.g, 0.6, 0.2); await x.wait(500); const c = Kit.cone(x, { x: 3.7, y: 0.5, z: 1, colors: [C.pink], cherry: true }); x.scaleTo(e.g, 0.85, 0.2); await x.move(e.g, { z: 1.2 }, 0.4); x.spin(B.door, { y: 0 }, 0.4); await Kit.hop(x, e.g); await Kit.say(x, e.g, "That was easy! 😊", 1000, { y: 2.8 }); Kit.kill(c.g); await home(); x.caption("😊 A flat plate can only be pushed. No sign, no thinking. She'll <b>be back</b>."); }, "green");
  });

  R("what-is-color", (x) => {
    Kit.set(x, 11.2); const cami = Kit.cami(x, { x: 0, z: 0.2, s: 1.35, y: 0.12 }); x.cyl(1.25, 1.35, 0.16, 0xfffaf0, { y: 0.05, z: 0.2 });
    const pots = [...Array(12)].map((_, i) => { const a = (i / 12) * 2 * PI, c = x.ok(0.73, 0.18, i * 30), p = Kit.pot(x, { x: Math.sin(a) * 4.1, z: Math.cos(a) * 1.9 - 0.1, s: 0.82, color: c }); x.click(p, () => x.run(async () => { const d = await Kit.fly(x, c, [p.position.x, 0.8, p.position.z], [0, 1.4, 0.2], 0.45, 1.4); Kit.kill(d); Kit.puff(x, [0, 1.2, 0.3], c, 8); await cami.paint(c); x.caption(`<b>${Hue.name(Hue.oklch(0.73, 0.18, i * 30))}</b>! Tap another pot.`); })); return p; });
    const balls = [...Array(12)].map((_, i) => { const b = x.ball(0.24, 0xa4a2b8, { x: -2.6 + (i % 6) * 1.04, y: 3.5 - Math.floor(i / 6) * 0.75, z: -1.4 }); b.home = b.position.clone(); b.visible = false; return b; });
    const show = async (f) => { balls.forEach((b, i) => { b.visible = true; x.setColor(b, f(i)); x.move(b, b.home, 0.3); }); await x.wait(350); };
    x.caption("Tap a paint pot! Cami wears whatever color you throw at her.");
    x.btn("👀 Color grabs", async () => { await show((i) => (i === 8 ? 0xe6002e : 0xa4a2b8)); await Kit.hop(x, balls[8], 0.3); x.caption("You looked at the <b>red</b> one first, didn't you? You couldn't help it."); }, "red");
    x.btn("🤝 Color groups", async () => { const K = [0x3a7bff, 0xff8a1f, 0x22c983], g = (i) => [0, 1, 2, 1, 0, 2, 2, 0, 1, 0, 2, 1][i]; await show((i) => K[g(i)]); x.caption("A mix of 12 balls. Your brain has already sorted them into <b>three teams</b>."); await x.wait(900); const n = [0, 0, 0]; balls.forEach((b, i) => { const t = g(i), k = n[t]++; x.move(b, { x: -2.6 + t * 2.6 + (k % 2) * 0.55 - 0.1, y: 3.4 - Math.floor(k / 2) * 0.55 }, 0.6); }); await x.wait(700); }, "blue");
    x.btn("🌈 All of them!", async () => { balls.forEach((b) => (b.visible = false)); for (let i = 0; i < 12; i++) { cami.paint(x.ok(0.73, 0.18, i * 30), 0.15); Kit.hop(x, pots[i], 0.3); await x.wait(190); } x.caption("Once around the wheel, and back to the start."); }, "green");
  });

  R("ux-vs-ui", (x) => {
    Kit.set(x, 10.6, 5, [0, 4.8, 11, 1.9]); const N = ["1 Strategy: why?", "2 Scope: what?", "3 Structure: how?", "4 Skeleton: where?", "5 Surface: the look"], K = [0x9aa6c9, 0xb9a98e, 0xe0a35a, 0xffe3c2, x.vivid]; let L = [], n = 0;
    const pip = Kit.pip(x, { x: 3.6, z: 0.8, ry: -0.5 }), ella = Kit.ella(x, { x: -3.8, z: 0.8, ry: 0.5, s: 0.9 });
    const add = async (hollow) => { const i = n++, r = 1.75 - i * 0.2, g = x.group({ y: 5, x: 0 }); x.cyl(r, r, 0.56, K[i], { parent: g, opacity: hollow ? 0.25 : 1 }); if (i === 4) { x.torus(r * 0.8, 0.1, 0xffffff, { parent: g, y: 0.3, rx: PI / 2 }); x.ball(0.16, C.red, { parent: g, y: 0.42 }); } x.label(N[i], { parent: g, z: r + 0.05, size: 0.27, bg: i === 4 ? "#ffffff" : "#fffaf0" }); L.push(g); await x.move(g, { y: 0.28 + i * 0.58 }, 0.45, { ease: "in" }); await Kit.hop(x, g, 0.06); };
    const clear = () => { L.forEach(Kit.kill); L = []; n = 0; };
    x.caption("Build the cake <b>from the bottom up</b>. Ella will see only the top layer.");
    x.btn("🍰 Next layer", async () => { if (n >= 5) clear(); await add(); x.caption(["<b>Why</b> are we baking? For whom?", "<b>What</b> goes in, and what doesn't?", "<b>How</b> do the parts hang together?", "<b>Where</b> does everything sit on the screen?", "🎉 The icing: <b>colors, letters, pictures</b>. Now it looks delicious."][n - 1]); if (n === 5) Kit.hop(x, ella.g); }, "green");
    x.btn("🎂 Icing only", async () => { clear(); x.caption("“Just make it pretty!” So we start with the icing…"); n = 4; await add(); const g = L[0]; await x.move(g, { y: 0.28 }, 0.4, { ease: "in" }); await x.scaleTo(g, { x: 1.35, y: 0.35, z: 1.35 }, 0.25); Kit.puff(x, [0, 0.6, 0.6], 0xffffff, 10); await Kit.say(x, pip.g, "Oh.", 900); x.caption("💦 Splat. <b>UI without UX</b> has nothing to stand on."); n = 5; }, "pink");
    x.btn("🫳 Pull out layer 1", async () => { if (n < 3) { x.caption("Build at least three layers first."); return; } x.move(L[0], { x: -5.5, z: 2.5 }, 0.4); await x.wait(120); L.slice(1).forEach((g, i) => { x.spin(g, { z: (i % 2 ? 1 : -1) * (0.7 + i * 0.3) }, 0.6); x.move(g, { y: 0.5, x: (i % 2 ? 1 : -1) * (0.9 + i * 0.5) }, 0.6, { ease: "in" }); }); await x.wait(700); n = 5; x.caption("No strategy, no cake. It doesn't matter how pretty the top was."); }, "red");
  });

  R("good-bad", (x) => {
    Kit.set(x, 10); const s = x.group({ y: 0 }); x.box(5.4, 1.1, 3, 0xe6e8f2, { parent: s, y: 0.55 }); const P = [[-1, -0.7], [1, -0.7], [-1, 0.5], [1, 0.5]].map(([a, z]) => { const g = x.cyl(0.55, 0.55, 0.06, 0x3b3857, { parent: s, x: a - 0.75, y: 1.13, z }); return g; });
    let nice = false, order = [2, 0, 3, 1], on = -1; const flat = [0, 1, 2, 3].map((i) => [-1.5 + i, 0.62, 1.55]), map = [[1.55, 1.16, -0.35], [2.25, 1.16, -0.35], [1.55, 1.16, 0.25], [2.25, 1.16, 0.25]];
    const K = [0, 1, 2, 3].map((i) => { const g = x.group({ parent: s, x: flat[i][0], y: flat[i][1], z: flat[i][2] }); x.cyl(0.21, 0.21, 0.16, [C.yellow, C.blue, C.green, C.pink][i], { parent: g, rx: PI / 2 }); x.box(0.05, 0.2, 0.06, 0xffffff, { parent: g, y: 0.06, z: 0.1, outline: false }); x.click(g, () => x.run(() => turn(i))); return g; });
    const pip = Kit.pip(x, { x: 4, z: 1.2, ry: -0.6 });
    const turn = async (i) => { if (on >= 0) Kit.tint(x, P[on], 0x3b3857, 0.2); on = nice ? i : order[i]; await x.spin(K[i], { z: K[i].rotation.z - 1.6 }, 0.3); await Kit.tint(x, P[on], 0xff4a2a, 0.5); x.caption(nice ? "😌 Of course it's that one. The knobs <b>lie like the plates</b>." : "🤔 Was that the plate you expected? <b>Burned fingers</b> and burned soup!"); };
    x.caption("Pip wants to boil water on the <b>back left</b> plate. Tap the knob you'd use!");
    x.btn("🎲 Pip guesses", async () => { const i = Math.floor(Math.random() * 4); await turn(i); if (!nice) Kit.shake(x, pip.g, 0.07); });
    x.btn("🪄 Move the knobs", async () => { nice = !nice; if (on >= 0) { x.setColor(P[on], 0x3b3857); on = -1; } await Promise.all(K.map((k, i) => { const p = nice ? map[i] : flat[i]; x.spin(k, { x: nice ? -PI / 2 : 0 }, 0.6); return x.move(k, { x: p[0], y: p[1], z: p[2] }, 0.7, { arc: 0.7 }); })); P.forEach((p, i) => x.setColor(p, nice ? [0x8a7a2a, 0x2a4a8a, 0x2a7a4a, 0x8a2a5a][i] : 0x3b3857)); x.caption(nice ? "Now the knobs stand in the same pattern as the plates. Try them!" : "Back to the row. Good luck."); }, "green");
  });

  R("process", (x) => {
    Kit.set(x, 12, 4.6, [0, 5.4, 11.4, 1]); const d = (cx, c) => { const g = x.group({ x: cx, y: 0.05 }); const s = new T.Shape(); s.moveTo(-2.5, 0); s.lineTo(0, 1.75); s.lineTo(2.5, 0); s.lineTo(0, -1.75); x.mesh(new T.ExtrudeGeometry(s, { depth: 0.1, bevelEnabled: false }), c, { parent: g, rx: -PI / 2 }); return g; };
    d(-2.7, 0xbfdcff); d(2.7, 0xffc2dc); [["🔍 Discover", -4], ["🎯 Define", -1.5], ["💡 Develop", 1.5], ["🚀 Deliver", 4]].forEach(([t, a]) => x.label(t, { x: a, y: 0.3, z: 2.05, size: 0.34 }));
    const N = 13, b = [...Array(N)].map((_, i) => { const m = x.ball(0.17, x.ok(0.73, 0.17, i * 27), { x: -5.2, y: 0.35, z: 0 }); return m; }), pip = Kit.pip(x, { x: -5.2, z: -1.5, s: 0.85, ry: 0.4 }); let st = 0;
    const spread = (cx) => Promise.all(b.map((m, i) => x.move(m, { x: cx + Math.sin(i * 2.4) * 0.6, z: -1.35 + (i / (N - 1)) * 2.7, y: 0.35 }, 0.8, { arc: 0.5, delay: i * 0.02 }))), join = (cx) => Promise.all(b.map((m, i) => x.move(m, { x: cx, z: 0, y: 0.35 }, 0.7, { delay: i * 0.02 })));
    const S = [async () => { x.caption("<b>Discover.</b> Open up! Collect everything you can find out about Ella."); x.move(pip.g, { x: -2.7 }, 0.9); await spread(-2.7); }, async () => { x.caption("<b>Define.</b> Narrow down: “Ella needs to order <b>with one hand</b>.” That's the problem!"); x.move(pip.g, { x: 0 }, 0.8); await join(0); await Kit.hop(x, b[0], 0.4); }, async () => { x.caption("<b>Develop.</b> Open up again! Crazy ideas, please: voice, bell, drone, big button…"); x.move(pip.g, { x: 2.7 }, 0.8); await spread(2.7); }, async () => { x.caption("<b>Deliver.</b> Test, cross out, polish. <b>One</b> solution is left."); await join(5.1); x.move(pip.g, { x: 4.6 }, 0.6); const c = Kit.cone(x, { x: 5.1, y: 0.4, colors: [C.pink, 0xffb347], cherry: true, s: 0.01 }); await x.scaleTo(c.g, 1.5, 0.5); await x.wait(900); Kit.kill(c.g); }];
    x.caption("Every ball is an idea or a fact. Watch them spread out and come together, <b>twice</b>."); x.btn("▶ Next phase", async () => { if (st === 4) { st = 0; b.forEach((m) => m.position.set(-5.2, 0.35, 0)); pip.g.position.x = -5.2; x.caption("New problem, new round!"); return; } await S[st++](); }, "green");
    x.btn("🙈 Skip the first diamond", async () => { b.forEach((m) => m.position.set(0, 0.35, 0)); x.caption("“We already know what people want!” Straight to the solutions…"); await spread(2.7); await join(5.1); await Kit.say(x, pip.g, "A chat room for cones!", 1300); st = 4; x.caption("Well built, and <b>nobody needs it</b>. That's the most expensive mistake there is."); }, "red");
  });

  /* ================= PART 2 ================= */
  R("research", (x) => {
    Kit.set(x, 11); const say = Kit.bar(x, 0x6fcf6a, { x: -3.6, z: -1, name: "🥦 healthy", w: 0.9 }), does = Kit.bar(x, 0x8a5a3b, { x: -2.2, z: -1, name: "🍫 chocolate", w: 0.9 }); x.label("📊 votes", { x: -2.9, y: 3.5, z: -1, size: 0.36 });
    const shelf = x.group({ x: 2.6, z: -0.9 }); x.box(4, 0.9, 1, 0xffe3c2, { parent: shelf, y: 0.45 }); const tubs = [[0x6fcf6a, "🥦"], [0x8a5a3b, "🍫"]].map(([c, e], i) => { x.cyl(0.55, 0.5, 0.4, c, { parent: shelf, x: -1 + i * 2, y: 1.1 }); return x.label(e, { parent: shelf, x: -1 + i * 2, y: 1.75, size: 0.5, bg: "none" }); });
    const K = ["cat", "bunny", "bear", "duck"], ps = K.map((k, i) => Kit.pal(x, k, { x: -0.9 + i * 0.9, z: 1.5 })), pip = Kit.pip(x, { x: -4.6, z: 1, ry: 0.6 });
    x.caption("Pip wants to know which ice cream to make. First ask, then watch!");
    x.btn("🎤 Ask them", async () => { does.to(0.05, 0.2); say.to(0.05, 0.2); x.caption("“What would you like?”"); for (let i = 0; i < 4; i++) { Kit.hop(x, ps[i].g, 0.3); Kit.say(x, ps[i].g, "🥗", 700, { y: 1.8 }); await say.to((i + 1) * 0.62, 0.35); } x.caption("Four times “something healthy, please”. Pip orders a <b>truckload of broccoli</b>."); }, "blue");
    x.btn("👀 Watch them", async () => { does.to(0.05, 0.2); say.to(0.05, 0.2); x.caption("Pip says nothing. He just watches."); for (let i = 0; i < 4; i++) { const p = ps[i].g, h = p.position.x, t = i === 1 ? 1.6 : 3.6; await x.move(p, { x: t, z: 0.2 }, 0.45, { arc: 0.4 }); await Kit.hop(x, p, 0.2); (i === 1 ? say : does).to((i === 1 ? say : does).h + 0.62, 0.3); await x.move(p, { x: h, z: 1.5 }, 0.35); } x.caption("Three of them took <b>chocolate</b>. Nobody lied. What we say and what we do are simply <b>two different things</b>."); Kit.hop(x, pip.g); }, "green");
  });

  R("personas", (x) => {
    Kit.set(x, 10.4); const duck = Kit.pal(x, "duck", { x: -3, z: 0.3, s: 0.8, tag: "Dot" }), ella = Kit.ella(x, { x: 0, z: 0, tag: "Ella", ty: 2.9 }), bear = Kit.pal(x, "bear", { x: 3, z: 0.3, s: 1.5, tag: "Bo" }); [duck, bear].forEach((p) => p.tag && (p.tag.position.y = 2));
    const hat = (c, r, p) => { const g = x.group(p); x.cyl(r * 1.6, r * 1.6, 0.06, c, { parent: g }); x.cyl(r * 0.9, r, r * 1.2, c, { parent: g, y: r * 0.6 }); x.cyl(r * 1.01, r * 1.02, r * 0.3, 0xffffff, { parent: g, y: r * 0.2, outline: false }); return g; };
    let hs = []; const clear = () => { hs.forEach(Kit.kill); hs = []; }, heads = [[-3, 1.02, 0.3, 0.2], [0, 1.85, 0, 0.34], [3, 1.75, 0.3, 0.33]]; const pip = Kit.pip(x, { x: 4.4, z: 1.9, s: 0.75, ry: -0.6 });
    x.caption("Pip wants to sew hats for his customers.");
    x.btn("👒 One size for everybody", async () => { clear(); for (const [a, y, z] of heads) { const h = hat(0xa4a2b8, 0.3, { x: a, y: 4.2, z }); hs.push(h); await x.move(h, { y: a === -3 ? 0.62 : y }, 0.4, { ease: "in" }); if (a === 3) x.spin(h, { z: 0.5 }, 0.2); } await Kit.say(x, duck.g, "Who turned off the light?", 1200, { y: 2.2 }); x.caption("Too big for Dot, too small for Bo, and so-so for Ella. <b>For everyone means for no one.</b>"); }, "red");
    x.btn("🐘 A hat for Ella", async () => { clear(); x.caption("“Ella: big ears, a flower, and the sun in her eyes.” Now Pip knows what to do."); const h = hat(x.vivid, 0.34, { x: 0, y: 4.4 }); hs.push(h); x.cyl(0.75, 0.75, 0.04, x.vivid, { parent: h }); await x.move(h, { y: 1.86 }, 0.5, { ease: "in" }); await Kit.hop(x, ella.g, 0.3); h.position.y = 1.86; x.caption("💛 It fits. And a wide brim against the sun? <b>Bo wants one too.</b>"); const h2 = hat(x.vivid, 0.3, { x: 3, y: 4.4, z: 0.3, s: 1.2 }); hs.push(h2); await x.move(h2, { y: 1.72 }, 0.5, { ease: "in" }); Kit.hop(x, pip.g); }, "green");
  });

  R("journeys", (x) => {
    Kit.set(x, 12, 4.4, [0, 4.4, 12, 1.9]); let Y = [1.8, 2.4, 1.6, 0.55, 1.1, 3.1]; const X = (i) => -4.8 + i * 1.92, E = ["🚶", "📱", "🍨", "💳", "⏳", "🎉"]; let tr = null, sup = [], curve = null;
    const build = () => { Kit.kill(tr); sup.forEach(Kit.kill); sup = []; curve = new T.CatmullRomCurve3(Y.map((y, i) => new T.Vector3(X(i), y, 0))); tr = x.group({}); [-0.22, 0.22].forEach((z) => x.mesh(new T.TubeGeometry(curve, 60, 0.06, 8), x.vivid, { parent: tr, z, outline: false })); for (let i = 0; i <= 26; i++) { const p = curve.getPoint(i / 26); x.box(0.08, 0.05, 0.6, 0x3b3857, { parent: tr, x: p.x, y: p.y, outline: false }); } Y.forEach((y, i) => sup.push(x.cyl(0.06, 0.08, y, 0xfffaf0, { x: X(i), y: y / 2 - 0.04 }))); }; build();
    E.forEach((e, i) => x.label(e, { x: X(i), y: 0.35, z: 1.3, size: 0.5 })); const cart = x.group({}); x.box(0.9, 0.4, 0.62, C.yellow, { parent: cart, y: 0.28 }); const e = Kit.ella(x, { parent: cart, y: 0.2, s: 0.5 }); e.g.rotation.y = 0.5; const face = x.label("🙂", { parent: cart, y: 1.75, size: 0.6, bg: "none" }); const at = (k) => { const p = curve.getPoint(k), t = curve.getTangent(k); cart.position.set(p.x, p.y + 0.06, 0); cart.rotation.z = Math.atan2(t.y, t.x); face.setText(p.y < 0.9 ? "😡" : p.y < 1.5 ? "🙁" : p.y < 2.3 ? "🙂" : "🤩"); }; at(0);
    x.caption("High means happy, low means angry. All aboard!");
    x.btn("🎢 Ride along", async () => { await x.anim(4.2, (k) => at(k), { ease: "io" }); x.caption(Y[3] < 1 ? "Did you feel the <b>drop at paying</b>? That's where people jump out." : "A smooth ride with a <b>happy end</b>. That's what she'll tell her friends about."); }, "green");
    x.btn("🔧 Repair the valley", async () => { const fixed = Y[3] > 1; Y = fixed ? [1.8, 2.4, 1.6, 0.55, 1.1, 3.1] : [1.8, 2.4, 2.3, 2, 2.2, 3.4]; build(); at(0); Kit.puff(x, [X(3), Y[3], 0.4], 0xfffaf0, 10); x.caption(fixed ? "The valley is back." : "Plain words instead of “Error 51”, and a clear price. The valley is filled up. Ride again!"); }, "blue");
  });

  R("brain", (x) => {
    Kit.set(x, 10.4, 5.4, [0, 4.6, 11.4, 1.6]); const desk = x.group({ z: 0.1 }); x.box(5, 0.18, 1.7, C.wood, { parent: desk, y: 1.2 }); [[-2.3, -0.7], [2.3, -0.7], [-2.3, 0.7], [2.3, 0.7]].forEach(([a, z]) => x.box(0.16, 1.2, 0.16, C.brown, { parent: desk, x: a, y: 0.6, z })); const slot = (i) => -1.8 + i * 1.2; [0, 1, 2, 3].forEach((i) => x.cyl(0.42, 0.42, 0.02, 0xffe9b8, { parent: desk, x: slot(i), y: 1.3, outline: false })); x.label("🧠 working memory: 4 places", { y: 3.7, z: -0.8, size: 0.4 });
    let on = [], n = 0, fl = []; const cube = (t, c, big) => { const g = x.group({ x: 4.4, y: 3, z: 0.1 }); x.box(big ? 0.95 : 0.72, 0.72, 0.72, c, { parent: g }); x.label(t, { parent: g, z: 0.4, size: big ? 0.3 : 0.42, bg: "none" }); return g; }; const pip = Kit.pip(x, { x: -4.3, z: 1.2, ry: 0.5 }); const clear = () => { on.concat(fl).forEach(Kit.kill); on = []; fl = []; n = 0; };
    const put = async (t, big) => { const g = cube(t, x.ok(0.77, 0.16, n++ * 47), big); if (on.length === 4) { const o = on.shift(); fl.push(o); x.move(o, { x: -3.2, y: 0.4, z: 1.6 }, 0.6, { arc: 0.6 }); x.spin(o, { z: 2.4, x: 1 }, 0.6); on.forEach((m, i) => x.move(m, { x: slot(i) }, 0.3)); await x.wait(280); } on.push(g); await x.move(g, { x: slot(on.length - 1), y: 1.66 }, 0.4, { arc: 0.5 }); };
    x.caption("Pip is trying to remember a phone number. Watch the little desk.");
    x.btn("🔢 7 single digits", async () => { clear(); for (const d of "5550199") await put(d); x.caption("💥 Full after four. Every new digit pushes an old one <b>off the desk</b>."); await Kit.shake(x, pip.g, 0.08); }, "red");
    x.btn("🧩 In chunks", async () => { clear(); for (const d of ["555", "01", "99"]) await put(d, true); x.caption("The same number in <b>three packets</b>. It fits, and there's even a place left."); Kit.hop(x, pip.g); }, "green");
    x.btn("👀 Just show it", async () => { clear(); const b = Kit.board(x, 2.2, 0.8, (g, w, h) => { Kit.rr(g, 0, 0, w, h, 0.1, "#fffaf0"); Kit.tx(g, "555 01 99", w / 2, h / 2, 0.4, "#1d1830", { b: 1 }); }, { x: 0, y: 2.6, z: 0 }); fl.push(b.g); await Kit.pop(x, b.g); x.caption("Best of all: <b>the screen remembers</b>. The desk stays free for thinking."); }, "blue");
  });

  R("fitts-hick", (x) => {
    Kit.set(x, 11.4, 5.4, [0, 4.6, 11.4, 1.7]); const pip = Kit.pip(x, { x: -4.4, z: 0.8, ry: 1.2 }); const T1 = x.group({ x: 3.9, z: -1.1 }), T2 = x.group({ x: -0.9, z: 0.9 }); x.cyl(0.24, 0.2, 0.34, 0xc8283a, { parent: T1, y: 0.17 }); x.label("🐜 small + far", { parent: T1, y: 1, size: 0.34 }); x.cyl(0.95, 0.8, 0.6, C.green, { parent: T2, y: 0.3 }); x.label("🐘 big + near", { parent: T2, y: 1.35, size: 0.34 }); const sc = x.label("", { x: 0, y: 3.8, z: -1, size: 0.45 });
    let junk = []; const toss = async (t, r, big) => { junk.forEach(Kit.kill); junk = []; let h = 0; const t0 = big ? 0.4 : 0.85; for (let i = 0; i < 6; i++) { const ok = big || i === 4, a = Math.random() * 6.28, d = ok ? r * 0.3 * Math.random() : r + 0.35 + Math.random() * 0.8, to = [t.position.x + Math.cos(a) * d, ok ? 0.45 : 0.16, t.position.z + Math.sin(a) * d]; Kit.hop(x, pip.g, 0.12); const b = await Kit.fly(x, ok ? C.yellow : 0xa4a2b8, [-4, 1.3, 0.9], to, t0, big ? 0.9 : 1.9); junk.push(b); if (ok) { h++; Kit.puff(x, to, C.yellow, 6); } sc.setText(`${h} of ${i + 1}`); } };
    x.caption("Pip tosses six balls. Two buckets: which one is easier?");
    x.btn("🐜 Small + far", async () => { await toss(T1, 0.24, false); x.caption("One lucky hit, and it took <b>twice as long</b>. That's every tiny ✕ in the corner of a screen."); }, "red"); x.btn("🐘 Big + near", async () => { await toss(T2, 0.9, true); x.caption("Six of six, without aiming. <b>Make important buttons big and put them close.</b>"); }, "green");
    x.btn("🤯 Hick: 12 buckets", async () => { junk.forEach(Kit.kill); junk = []; sc.setText("🤔"); x.caption("“Throw it into… hmm. The blue one? Or the mint one? Or…”"); for (let i = 0; i < 12; i++) { const b = x.cyl(0.34, 0.28, 0.36, x.ok(0.75, 0.16, i * 30), { x: -2.6 + (i % 6) * 1.1, y: 0.18, z: 1.1 - Math.floor(i / 6) * 2.3 }); T2.visible = T1.visible = false; junk.push(b); Kit.pop(x, b); await x.wait(70); } for (const a of [0.6, 1.6, 0.8, 1.5]) { await x.spin(pip.g, { y: a }, 0.4); await x.wait(250); } await Kit.say(x, pip.g, "I can't decide!", 1100); junk.forEach(Kit.kill); junk = []; T1.visible = T2.visible = true; sc.setText(""); x.caption("Not one ball was thrown. <b>More choice costs more time.</b>"); }, "purple");
  });

  R("laws", (x) => {
    Kit.set(x, 11); const N = 9, b = [...Array(N)].map((_, i) => { const p = Kit.pal(x, "bunny", { x: -4 + i, z: i % 2 ? -0.7 : 0.2, s: 0.9, color: 0xd9d6e8 }); return p; }); const fl = x.group({ x: 4.4, z: 1.6 }); x.cyl(0.04, 0.04, 1.6, INK, { parent: fl, y: 0.8, outline: false }); x.box(0.6, 0.36, 0.04, C.yellow, { parent: fl, x: 0.3, y: 1.4 }); const pip = Kit.pip(x, { x: -4.6, z: 1.7, s: 0.8, ry: 1.2 });
    x.caption("Nine rabbits. Which one would you still remember tomorrow?");
    x.btn("🎈 One is different", async () => { b.forEach((p) => p.paint(0xd9d6e8)); b[5].paint(x.vivid); await Kit.hop(x, b[5].g, 0.6); x.caption("<b>Von Restorff effect</b>: the odd one out sticks in your head."); }, "pink");
    x.btn("🎉 All are special", async () => { b.forEach((p, i) => { p.paint(x.ok(0.74, 0.18, i * 40)); Kit.hop(x, p.g, 0.2 + (i % 3) * 0.2); }); await x.wait(500); x.caption("All colorful, all hopping… and <b>none</b> of them stands out anymore."); }, "purple");
    x.btn("🏁 Goal gradient", async () => { pip.g.position.x = -4.6; x.caption("Pip runs. Watch his speed!"); await x.move(pip.g, { x: 3.9 }, 3.2, { ease: "in" }); Kit.puff(x, [4.4, 1.6, 1.8], C.yellow, 12); await Kit.hop(x, pip.g, 0.6); x.caption("The nearer the goal, the faster he got. So <b>show people how close they are</b>."); x.move(pip.g, { x: -4.6 }, 0.9); }, "green");
  });

  R("emotion", (x) => {
    Kit.set(x, 11, 5.4, [0, 4.6, 11.2, 1.5]); const D = [["🪑 must-have", 0x9aa6c9, "bear"], ["🍰 more is better", C.orange, "cat"], ["🐴 surprise", C.pink, "bunny"]], P = D.map(([n, c, k], i) => { const g = x.group({ x: -3.4 + i * 3.4, y: 1.2 }); x.cyl(0.95, 0.95, 0.2, c, { parent: g }); const sp = [...Array(5)].map((_, j) => x.torus(0.42, 0.05, 0x6b6880, { x: -3.4 + i * 3.4, rx: PI / 2 })); const who = Kit.pal(x, k, { parent: g, y: 0.1, s: 1.1 }), f = x.label("😐", { parent: g, y: 2.2, size: 0.62, bg: "none" }); x.label(n, { x: -3.4 + i * 3.4, y: 0.15, z: 1.7, size: 0.32 }); x.tick(() => sp.forEach((s, j) => (s.position.y = 0.08 + (j / 5) * (g.position.y - 0.1)))); return { g, f, who }; });
    const to = async (hs, fs) => { await Promise.all(P.map((p, i) => { p.f.setText(fs[i]); return x.move(p.g, { y: hs[i] }, 0.8, { ease: "back" }); })); }; x.caption("High is happy, low is angry. What happens when something is missing?");
    x.btn("😶 Nothing done", async () => { await to([0.35, 0.6, 1.2], ["😡", "🙁", "😐"]); x.caption("Without <b>chairs</b> everybody's furious. Nobody misses the <b>pony</b>: they don't know it exists."); }, "red"); x.btn("🙂 Half done", async () => { await to([0.8, 1.2, 1.9], ["😕", "😐", "🙂"]); x.caption("A little more <b>cake</b> makes people a little happier. Even a small surprise works at once."); }, "blue"); x.btn("🤩 All done", async () => { await to([1.2, 2, 2.7], ["😐", "😃", "🤩"]); x.caption("Perfect chairs only get you to “fine”. The <b>pony</b> makes them scream with joy."); }, "green");
    x.btn("🐴 Pony without chairs", async () => { await to([0.35, 0.9, 2.7], ["😡", "😕", "🤩"]); await x.wait(500); await to([0.35, 0.7, 0.6], ["😡", "😡", "😒"]); x.caption("It's fun for a minute. Then everybody's feet hurt. <b>Must-haves first!</b>"); }, "orange");
  });
})();
