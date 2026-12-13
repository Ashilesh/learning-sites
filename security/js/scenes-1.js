/* =========================================================
   3D scenes 1/3: shared props (window.Props = P) + hero + parts 1-2.
   Scene id = chapter id. Kit.register("id", (x) => { ... }); see kit.js for the x API.
   ========================================================= */
(function () {
  const C = Kit.C, R = Kit.register, INK = 0x24213a;
  const P = (window.Props = {});

  /* ---------- generic helpers ---------- */
  Kit.ground = (x, w, d, o = {}) => {
    x.box(w + 0.4, 0.26, d + 0.4, x.isDark() ? 0x1a2650 : 0xd9b87a, { y: -0.3, ...o });
    return x.box(w, 0.3, d, x.isDark() ? 0x2a3a78 : o.color ?? 0xffdd9c, { y: -0.15, ...o });
  };
  Kit.kill = function (obj) {
    if (!obj) return;
    obj = obj.g || obj;
    obj.traverse((o) => {
      if (o.geometry) o.geometry.dispose();
      if (o.material) { if (o.material.map && !o.material.map.shared) o.material.map.dispose(); o.material.dispose(); }
    });
    if (obj.parent) obj.parent.remove(obj);
  };
  Kit.hop = async (x, o, h = 0.5) => { o = o.g || o; const y = o.position.y; await x.move(o, { y: y + h }, 0.18, { ease: "out" }); await x.move(o, { y }, 0.18, { ease: "in" }); };
  Kit.shake = async (x, o, a = 0.2) => {
    o = o.g || o; const px = o.position.x;
    for (let i = 0; i < 3; i++) { await x.move(o, { x: px + a }, 0.05, { ease: "lin" }); await x.move(o, { x: px - a }, 0.05, { ease: "lin" }); }
    await x.move(o, { x: px }, 0.05);
  };
  Kit.pop = async (x, o, s = 1) => { o = o.g || o; o.scale.setScalar(0.01); await x.scaleTo(o, s, 0.4); };
  Kit.blk = (x, text, color, pos, size = [1.6, 0.8, 0.6], o = {}) => {
    const g = x.group({ x: pos[0], y: pos[1], z: pos[2] || 0, parent: o.parent });
    const b = x.box(size[0], size[1], size[2], color, { parent: g, opacity: o.opacity });
    const l = x.label(text, { size: o.ls || 0.32, z: size[2] / 2 + 0.05, parent: g, bg: o.bg || "none", fg: o.fg || "#24213a" });
    return { g, b, l };
  };
  /** things made during a story; clear() removes them all */
  P.bag = () => { const a = []; return { add: (o) => (a.push(o), o), clear: () => a.splice(0).forEach((o) => Kit.kill(o)) }; };
  P.at = (o) => (o.g || o).position;
  P.go = (x, o, to, d = 0.7, arc = 0) => x.move(o.g || o, { x: to[0], y: to[1], z: to[2] }, d, { arc });

  /* ---------- the cast ---------- */
  const KIND = {
    rabbit: { fur: 0xfff3f6, shirt: 0xff5f9e, bg: "#ffc2da", e: "🐰" },
    bear: { fur: 0xc98649, shirt: 0xff8a1f, bg: "#ffd1a6", e: "🐻" },
    raccoon: { fur: 0x9aa0b8, shirt: 0x3b3857, bg: "#ffc3c5", e: "🦝" },
    owl: { fur: 0x6f86ff, shirt: 0x3f57d8, bg: "#bfdbff", e: "🦉" },
    robot: { fur: 0xc7cbd9, shirt: 0x12c2c9, bg: "#b0f0ec", e: "🤖" },
  };
  P.critter = function (x, o = {}) {
    const k = KIND[o.kind || "bear"], T = x.T;
    const g = x.group({ x: o.x, y: o.y, z: o.z, s: o.s, ry: o.ry, parent: o.parent });
    const inner = x.group({ parent: g });
    const fur = o.fur ?? k.fur, shirt = o.shirt ?? k.shirt;
    [-0.15, 0.15].forEach((fx) => x.ball(0.13, fur, { parent: inner, x: fx, y: 0.08, z: 0.1, outline: false }));
    const body = x.cyl(0.24, 0.38, 0.78, shirt, { parent: inner, y: 0.46 });
    x.ball(0.2, o.kind === "owl" ? 0xd8e0ff : 0xffffff, { parent: inner, y: 0.42, z: 0.22, outline: false }).scale.set(0.9, 1.1, 0.75);
    const arms = [-1, 1].map((sd) => {
      const a = x.group({ parent: inner, x: sd * 0.29, y: 0.76, rz: sd * 0.45 });
      if (o.kind === "owl") x.ball(0.2, fur, { parent: a, y: -0.26, outline: false }).scale.set(0.45, 1.7, 1);
      else { x.cyl(0.07, 0.08, 0.42, shirt, { parent: a, y: -0.2, outline: false }); x.ball(0.1, fur, { parent: a, y: -0.44 }); }
      return a;
    });
    const head = x.group({ parent: inner, y: 1.14 });
    const skull = o.kind === "robot" ? x.box(0.66, 0.54, 0.54, fur, { parent: head }) : x.ball(0.36, fur, { parent: head });
    const ball = (r, c, px, py, pz, sx = 1, sy = 1, sz = 1) => { const b = x.ball(r, c, { parent: head, x: px, y: py, z: pz }); b.scale.set(sx, sy, sz); return b; };
    const eye = (px, r = 0.05) => ball(r, 0x15121f, px, 0.05, 0.33);
    if (o.kind === "rabbit") {
      [-1, 1].forEach((s) => { const e = x.group({ parent: head, x: s * 0.15, y: 0.5, rz: -s * 0.16 }); x.ball(0.11, fur, { parent: e }).scale.set(1, 2.9, 0.6); x.ball(0.07, 0xff9dbd, { parent: e, z: 0.045 }).scale.set(1, 3, 0.4); });
      eye(-0.13); eye(0.13); ball(0.05, 0xff7fa8, 0, -0.05, 0.35); ball(0.08, 0xffb3cb, -0.22, -0.07, 0.26, 1, 0.7, 0.4); ball(0.08, 0xffb3cb, 0.22, -0.07, 0.26, 1, 0.7, 0.4);
      x.ball(0.13, 0xffffff, { parent: inner, y: 0.3, z: -0.38 });
    } else if (o.kind === "raccoon") {
      [-1, 1].forEach((s) => { x.cone(0.14, 0.26, fur, { parent: head, x: s * 0.23, y: 0.34, rz: -s * 0.35, seg: 8 }); x.cone(0.08, 0.16, 0x3b3857, { parent: head, x: s * 0.23, y: 0.33, z: 0.08, rz: -s * 0.35, seg: 8, outline: false }); });
      [-1, 1].forEach((s) => ball(0.15, 0x2b2740, s * 0.15, 0.05, 0.23, 1.15, 0.75, 0.75));
      [-1, 1].forEach((s) => { ball(0.062, 0xffffff, s * 0.14, 0.06, 0.345); ball(0.034, 0x15121f, s * 0.13, 0.06, 0.4); });
      ball(0.15, 0xffffff, 0, -0.1, 0.25, 1, 0.75, 0.9); ball(0.055, 0x15121f, 0, -0.05, 0.4);
      const tail = x.group({ parent: inner, y: 0.28, z: -0.32, rx: -0.75 });
      for (let i = 0; i < 5; i++) x.cyl(0.13 - Math.abs(i - 1.5) * 0.015, 0.13, 0.15, i % 2 ? 0x2b2740 : fur, { parent: tail, y: 0.1 + i * 0.15, outline: false });
      const t0 = Math.random() * 6; x.tick((dt, t) => (tail.rotation.z = Math.sin(t * 3 + t0) * 0.3));
    } else if (o.kind === "owl") {
      [-1, 1].forEach((s) => { x.cone(0.1, 0.24, fur, { parent: head, x: s * 0.22, y: 0.34, rz: -s * 0.5, seg: 6 }); ball(0.16, 0xfff6d8, s * 0.14, 0.05, 0.24, 1, 1, 0.6); ball(0.1, 0xffc915, s * 0.14, 0.05, 0.31, 1, 1, 0.5); ball(0.055, 0x15121f, s * 0.14, 0.05, 0.355, 1, 1, 0.6); });
      x.cone(0.07, 0.16, 0xff8a1f, { parent: head, y: -0.08, z: 0.37, rx: Math.PI * 0.85, seg: 6, outline: false });
      x.cyl(0.25, 0.28, 0.13, 0x24306b, { parent: head, y: 0.34 }); x.box(0.12, 0.1, 0.04, C.gold, { parent: head, y: 0.36, z: 0.27 });
    } else if (o.kind === "robot") {
      [-1, 1].forEach((s) => ball(0.09, 0x35dccf, s * 0.15, 0.04, 0.27)); x.box(0.3, 0.05, 0.03, 0x24213a, { parent: head, y: -0.15, z: 0.28, outline: false });
      x.cyl(0.02, 0.02, 0.26, 0x6b6880, { parent: head, y: 0.38, outline: false }); ball(0.07, C.red, 0, 0.53, 0);
    } else {
      [-1, 1].forEach((s) => { ball(0.13, fur, s * 0.27, 0.27, 0); ball(0.075, 0xffc08a, s * 0.27, 0.27, 0.08); });
      ball(0.16, 0xffe0b8, 0, -0.08, 0.25, 1, 0.75, 0.8); eye(-0.14); eye(0.14); ball(0.06, 0x3b2a20, 0, -0.03, 0.385, 1.2, 0.8, 0.8);
    }
    const tag = o.tag ? x.label(o.tag, { parent: g, y: o.ty || (o.kind === "rabbit" ? 2.45 : 2.0), size: o.ts || 0.38, bg: o.bg || k.bg }) : null;
    const ph = Math.random() * 6;
    x.tick((dt, t) => {
      inner.position.y = Math.abs(Math.sin(t * 2.2 + ph)) * 0.04;
      head.rotation.y = Math.sin(t * 0.9 + ph) * 0.18;
      arms[0].rotation.x = Math.sin(t * 2.2 + ph) * 0.15; arms[1].rotation.x = -Math.sin(t * 2.2 + ph) * 0.15;
    });
    return { g, inner, head, body, arms, tag, skull };
  };
  P.alice = (x, o = {}) => P.critter(x, { kind: "rabbit", tag: "Alice", ...o });
  P.bob = (x, o = {}) => P.critter(x, { kind: "bear", tag: "Bob", ...o });
  P.rocky = (x, o = {}) => P.critter(x, { kind: "raccoon", tag: "Rocky", ...o });
  P.olive = (x, o = {}) => P.critter(x, { kind: "owl", tag: "Olive", ...o });
  /** walk with little hops, facing the way it goes; then face the viewer again */
  P.walk = async function (x, c, to, d = 0.9, o = {}) {
    const p = c.g.position, dx = (to[0] ?? p.x) - p.x, dz = (to[2] ?? p.z) - p.z;
    if (Math.abs(dx) + Math.abs(dz) > 0.1) x.spin(c.g, { y: Math.atan2(dx, dz) }, 0.15);
    const y0 = p.y, y1 = to[1] ?? p.y, f = p.clone(), n = Math.max(1, Math.round(d / 0.25));
    await x.anim(d, (k) => p.set(f.x + dx * k, y0 + (y1 - y0) * k + Math.abs(Math.sin(k * Math.PI * n)) * 0.14, f.z + dz * k), { ease: "lin" });
    if (o.face !== false) await x.spin(c.g, { y: o.ry ?? 0 }, 0.2);
  };

  /* ---------- props ---------- */
  P.cookie = (x, o = {}) => {
    const g = x.group(o);
    x.cyl(0.2, 0.2, 0.08, 0xd9954a, { parent: g, seg: 14 });
    [[0.06, 0.05], [-0.08, 0.02], [0, -0.09], [0.1, -0.06]].forEach(([a, b]) => x.ball(0.03, 0x5a3420, { parent: g, x: a, y: 0.05, z: b }));
    return { g };
  };
  P.jar = (x, o = {}) => {
    const g = x.group(o), cookies = [];
    for (let i = 0; i < 6; i++) { const c = P.cookie(x, { parent: g, x: [0.14, -0.15, 0.02][i % 3], y: 0.14 + Math.floor(i / 3) * 0.28 + (i % 3) * 0.08, z: [0.08, 0.05, -0.16][i % 3], rx: 0.5 - (i % 3) * 0.4, rz: (i % 2) * 0.5 }); cookies.push(c); }
    x.cyl(0.5, 0.46, 0.95, 0x9fe8f5, { parent: g, y: 0.48, opacity: 0.38 });
    const lid = x.group({ parent: g, y: 1.02 });
    x.cyl(0.46, 0.5, 0.14, 0xf72c79, { parent: lid }); x.ball(0.1, C.gold, { parent: lid, y: 0.14 });
    return { g, lid, cookies };
  };
  P.safe = (x, o = {}) => {
    const g = x.group(o), w = 1.5, col = o.color ?? 0x7b8bb5;
    x.box(w, 1.4, 0.1, col, { parent: g, y: 0.75, z: -0.55 }); x.box(w, 0.12, 1.1, col, { parent: g, y: 0.1 }); x.box(w, 0.12, 1.1, col, { parent: g, y: 1.4 });
    [-1, 1].forEach((s) => x.box(0.12, 1.4, 1.1, col, { parent: g, x: s * (w / 2 - 0.06), y: 0.75 }));
    const door = x.group({ parent: g, x: -w / 2 + 0.06, y: 0.75, z: 0.56 });
    x.box(w - 0.12, 1.26, 0.12, o.door ?? 0x9fb0dc, { parent: door, x: w / 2 - 0.06 });
    const dial = x.group({ parent: door, x: w / 2 - 0.06, z: 0.1 });
    x.cyl(0.26, 0.26, 0.08, C.gold, { parent: dial, rx: Math.PI / 2 }); for (let i = 0; i < 3; i++) x.box(0.6, 0.06, 0.05, 0x3b3857, { parent: dial, z: 0.05, rz: (i * Math.PI) / 3, outline: false });
    return { g, door, dial, open: async () => { await x.spin(dial, { z: dial.rotation.z + 4 }, 0.6); await x.spin(door, { y: -1.9 }, 0.5); }, close: () => x.spin(door, { y: 0 }, 0.4) };
  };
  P.lock = (x, o = {}) => {
    const g = x.group(o), col = o.color ?? C.gold;
    const sh = x.group({ parent: g, x: -0.2, y: 0.22 });
    x.mesh(new x.T.TorusGeometry(0.2, 0.055, 8, 16, Math.PI), 0xc7cbd9, { parent: sh, x: 0.2, y: 0.1, outline: false });
    [0, 0.4].forEach((q) => x.cyl(0.055, 0.055, 0.2, 0xc7cbd9, { parent: sh, x: q, outline: false }));
    const body = x.box(0.66, 0.52, 0.28, col, { parent: g, y: 0 });
    x.cyl(0.07, 0.07, 0.03, INK, { parent: g, y: 0.04, z: 0.15, rx: Math.PI / 2, outline: false }); x.box(0.06, 0.16, 0.03, INK, { parent: g, y: -0.07, z: 0.15, outline: false });
    if (o.text) x.label(o.text, { parent: g, y: o.ly ?? -0.5, size: o.ls || 0.24 });
    return { g, body, open: () => x.spin(sh, { y: -1.3 }, 0.3), close: () => x.spin(sh, { y: 0 }, 0.25) };
  };
  P.key = (x, o = {}) => {
    const g = x.group(o), col = o.color ?? C.gold;
    x.torus(0.17, 0.06, col, { parent: g, x: -0.3 }); x.box(0.6, 0.09, 0.09, col, { parent: g, x: 0.15 });
    x.box(0.08, 0.17, 0.08, col, { parent: g, x: 0.4, y: -0.1 }); x.box(0.08, 0.13, 0.08, col, { parent: g, x: 0.22, y: -0.08 });
    if (o.text) x.label(o.text, { parent: g, y: 0.42, size: o.ls || 0.24 });
    return { g };
  };
  P.letter = (x, o = {}) => {
    const g = x.group(o), w = 0.95, h = 0.6;
    const b = x.box(w, h, 0.1, o.color ?? 0xfffdf5, { parent: g });
    x.line([[-w / 2, h / 2, 0.06], [0, -0.04, 0.06], [w / 2, h / 2, 0.06]], INK, { parent: g });
    const l = x.label(o.text ?? "💌", { parent: g, z: 0.12, y: -0.02, size: o.ls || 0.26, bg: "none", fg: "#24213a" });
    return { g, b, l };
  };
  P.laptop = (x, o = {}) => {
    const g = x.group(o);
    x.box(1.4, 0.1, 0.9, 0xc7cbd9, { parent: g, y: 0.05 }); x.box(1.1, 0.02, 0.4, 0x6b6880, { parent: g, y: 0.11, z: -0.05, outline: false });
    const s = x.group({ parent: g, y: 0.1, z: -0.42, rx: -0.2 });
    x.box(1.4, 0.95, 0.07, 0x3b3857, { parent: s, y: 0.48 }); const scr = x.box(1.26, 0.8, 0.02, o.screen ?? 0x9fe3ff, { parent: s, y: 0.48, z: 0.045, outline: false });
    const l = x.label(o.text ?? "🌐", { parent: s, y: 0.48, z: 0.1, size: o.ls || 0.3, bg: "none", fg: "#24213a" });
    return { g, scr, l };
  };
  P.phone = (x, o = {}) => {
    const g = x.group(o);
    x.box(0.72, 1.3, 0.1, 0x2b2740, { parent: g, y: 0.65 }); const scr = x.box(0.62, 1.1, 0.02, o.screen ?? 0xd6f5ff, { parent: g, y: 0.67, z: 0.055, outline: false });
    const l = x.label(o.text ?? "📱", { parent: g, y: 0.7, z: 0.1, size: o.ls || 0.3, bg: "none", fg: "#24213a" });
    return { g, scr, l };
  };
  P.rack = (x, o = {}) => {
    const g = x.group(o), h = o.h || 1.8, n = Math.floor((h - 0.2) / 0.34), lights = [];
    const body = x.box(1.15, h, 0.9, o.color ?? 0x4a5590, { parent: g, y: h / 2 });
    for (let i = 0; i < n; i++) { x.box(0.95, 0.24, 0.04, 0x24306b, { parent: g, y: 0.28 + i * 0.34, z: 0.46, outline: false }); [-0.32, -0.16].forEach((q) => lights.push(x.ball(0.045, C.lime, { parent: g, x: q, y: 0.28 + i * 0.34, z: 0.5 }))); }
    const lab = o.text ? x.label(o.text, { parent: g, y: h + 0.38, size: o.ls || 0.36, bg: o.bg || "#bfdbff" }) : null;
    const ph = Math.random() * 9; x.tick((dt, t) => lights.forEach((l, i) => (l.visible = Math.sin(t * 5 + i * 2.1 + ph) > -0.6)));
    return { g, body, lab, lights, bad: (on = true) => { lights.forEach((l) => x.setColor(l, on ? C.red : C.lime)); x.setColor(body, on ? 0x8a2f4a : o.color ?? 0x4a5590); } };
  };
  P.house = (x, o = {}) => {
    const g = x.group(o), w = 1.4;
    const body = x.box(w, 1.1, 1.2, o.color ?? 0xffe9b8, { parent: g, y: 0.55 });
    x.cone(1.2, 0.8, o.roof ?? 0xf72c79, { parent: g, y: 1.5, seg: 4, ry: Math.PI / 4 });
    const door = x.group({ parent: g, x: -0.19, y: 0.36, z: 0.62 });
    x.box(0.38, 0.72, 0.06, o.door ?? 0x8a5a3b, { parent: door, x: 0.19 });
    [-0.45, 0.45].forEach((q) => x.box(0.24, 0.24, 0.04, 0x9fe3ff, { parent: g, x: q, y: 0.72, z: 0.61 }));
    if (o.text) x.label(o.text, { parent: g, y: 2.2, size: o.ls || 0.28 });
    return { g, body, door, open: () => x.spin(door, { y: -1.7 }, 0.3), close: () => x.spin(door, { y: 0 }, 0.3) };
  };
  P.wall = (x, w, o = {}) => {
    const g = x.group(o), h = o.h || 1.2, col = o.color ?? 0xb8bedb;
    const b = x.box(w, h, 0.35, col, { parent: g, y: h / 2 });
    const n = Math.max(2, Math.round(w / 0.5)); for (let i = 0; i < n; i++) if (i % 2 === 0) x.box(w / n, 0.22, 0.37, col, { parent: g, x: -w / 2 + (i + 0.5) * (w / n), y: h + 0.11 });
    return { g, b };
  };
  P.shield = (x, o = {}) => {
    const g = x.group(o), s = new x.T.Shape();
    s.moveTo(0, 0.55); s.quadraticCurveTo(0.3, 0.45, 0.48, 0.45); s.quadraticCurveTo(0.5, -0.2, 0, -0.6); s.quadraticCurveTo(-0.5, -0.2, -0.48, 0.45); s.quadraticCurveTo(-0.3, 0.45, 0, 0.55);
    const b = x.mesh(new x.T.ExtrudeGeometry(s, { depth: 0.12, bevelEnabled: false, curveSegments: 8 }), o.color ?? C.teal, { parent: g });
    const l = x.label(o.text ?? "✔", { parent: g, z: 0.18, size: o.ls || 0.36, bg: "none", fg: "#ffffff" });
    return { g, b, l };
  };
  P.card = (x, text, o = {}) => {
    const g = x.group(o); const b = x.box(o.w || 1, o.h || 0.62, 0.06, o.color ?? 0xfffdf5, { parent: g });
    const l = x.label(text, { parent: g, z: 0.08, size: o.ls || 0.26, bg: "none", fg: o.fg || "#24213a" });
    return { g, b, l };
  };
  P.stand = (x, o = {}) => x.cyl(o.r || 0.6, (o.r || 0.6) + 0.12, o.h || 0.5, o.color ?? 0xc8b6ff, { ...o, y: (o.y || 0) + (o.h || 0.5) / 2 });
  P.path = (x, pts, o = {}) => x.tube(pts, o.r || 0.05, o.color ?? 0x6b7bb8, o);
  P.sign = (x, text, o = {}) => x.label(text, { size: 0.3, ...o });
  P.burst = async (x, pos, color = C.yellow, n = 8) => {
    const bs = Array.from({ length: n }, () => x.ball(0.07, color, { x: pos[0], y: pos[1], z: pos[2] || 0 }));
    await Promise.all(bs.map((b, i) => { const a = (i / n) * Math.PI * 2; return x.move(b, { x: pos[0] + Math.cos(a) * 0.9, y: pos[1] + Math.sin(a) * 0.9 }, 0.45, { ease: "out" }); }));
    bs.forEach(Kit.kill);
  };
  P.fly = async (x, color, a, b, d = 0.6, arc = 0.8, r = 0.13) => { const o = x.ball(r, color, { x: a[0], y: a[1], z: a[2] || 0 }); await x.move(o, { x: b[0], y: b[1], z: b[2] || 0 }, d, { arc }); Kit.kill(o); };

  /* ================= HERO ================= */
  R("hero", (x) => {
    x.cam(0, 6.4, 13.5, 1.1); x.fit = 13; x.sway = 0.2;
    x.floor(5.6, 0xbdeb9a);
    P.stand(x, { r: 0.8, h: 0.5 });
    const jar = P.jar(x, { y: 0.5 });
    const ring = x.group();
    for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2 + Math.PI / 8; if (i === 1) continue; P.wall(x, 1.75, { parent: ring, x: Math.cos(a) * 2.45, z: Math.sin(a) * 2.45, ry: Math.PI / 2 - a, h: 0.8 }); }
    const gate = x.box(1.5, 0.9, 0.2, C.wood, { x: Math.cos(Math.PI * 0.375) * 2.45, z: Math.sin(Math.PI * 0.375) * 2.45, y: 0.45, ry: Math.PI / 2 - Math.PI * 0.375 });
    P.house(x, { x: -4.1, z: -1.6, s: 0.75, ry: 0.5, roof: C.teal }); P.house(x, { x: 4.2, z: -1.4, s: 0.75, ry: -0.5, roof: C.purple, color: 0xffd9e8 });
    x.cyl(0.4, 0.5, 2.1, 0xb8bedb, { x: 0, y: 1.05, z: -2.9 }); x.cone(0.65, 0.6, C.blue, { x: 0, y: 4.35, z: -3.1 }); [-0.4, 0.4].forEach((q) => x.cyl(0.04, 0.04, 1.9, INK, { x: q, y: 3.1, z: -3.1, outline: false })); x.cyl(0.6, 0.6, 0.14, C.wood, { y: 2.15, z: -2.9 });
    const owl = P.olive(x, { y: 2.2, z: -2.8, s: 0.8, tag: null });
    const alice = P.alice(x, { x: -1.0, z: 1.1, s: 0.7, tag: null }), bob = P.bob(x, { x: 1.0, z: 0.9, s: 0.7, tag: null });
    const rocky = P.rocky(x, { x: 4.2, z: 1.4, s: 0.85, tag: null });
    let a = 0.3, free = true;
    x.tick((dt) => { if (!free) return; a += dt * 0.28; rocky.g.position.set(Math.cos(a) * 4.5, 0, Math.sin(a) * 4.1); rocky.g.rotation.y = -a; });
    const run = (fn) => async () => { free = false; await fn(); const p = rocky.g.position; a = Math.atan2(p.z / 4.1, p.x / 4.5); free = true; };
    x.caption("Welcome to <b>Pawville</b>! 🐰 Alice and 🐻 Bob have a cookie jar. 🦝 Rocky wants it. 🦉 Olive keeps watch.");
    x.btn("🚪 Rocky tries the gate", run(async () => {
      await P.walk(x, rocky, [1.6, 0, 3.6], 1.1, { ry: Math.PI });
      x.caption("🔒 Locked! A <b>lock</b> stops the lazy attack. That's <b>prevention</b>."); await Kit.shake(x, gate, 0.06); await Kit.hop(x, rocky.g, 0.3); await x.wait(1500);
    }), "pink");
    x.btn("🧗 …climbs the wall", run(async () => {
      await P.walk(x, rocky, [3.4, 0, 0.4], 0.9); x.caption("🧗 Over the wall! One defence is never enough…"); await P.walk(x, rocky, [2.4, 1.0, 0.3], 0.6); await x.wait(400);
      await x.move(owl.g, { x: 1.6, y: 2.4, z: 0.2 }, 0.6, { arc: 0.6 }); x.caption("🦉 …so Olive is watching. That's <b>detection and response</b>."); await P.walk(x, rocky, [4.4, 0, 1.2], 0.5); await x.wait(700); await x.move(owl.g, { x: 0, y: 2.2, z: -2.8 }, 0.8, { arc: 0.5 });
    }), "orange");
    x.btn("🎭 …sweet-talks Bob", run(async () => {
      await P.walk(x, rocky, [1.7, 0, 3.4], 1.0, { ry: Math.PI }); x.caption("🎭 \"Hi, I'm the cookie inspector. Open up, quick!\" Tricking people is called <b>social engineering</b>."); await P.walk(x, bob, [1.2, 0, 1.6], 0.6); await x.wait(1600);
      x.caption("🐻 \"Hmm. Let me call the inspector's office first.\" The best defence here is a <b>calm check</b>."); await Kit.hop(x, bob.g, 0.3); await x.wait(1500); await P.walk(x, bob, [1.0, 0, 0.9], 0.5);
    }), "blue");
  });

  /* ================= 1 what ================= */
  R("what", (x) => {
    x.cam(0, 4.6, 12, 1); x.fit = 11.5; Kit.ground(x, 11, 5.5);
    P.stand(x, { x: 0, r: 0.75, h: 0.55 });
    let jar = P.jar(x, { y: 0.55 });
    P.sign(x, "asset: the thing worth protecting", { y: 2.7, bg: "#ffeb8f" });
    const rocky = P.rocky(x, { x: -4.4, z: 0.6, tag: "Rocky = threat" });
    const olive = P.olive(x, { x: 4.4, z: -0.4, tag: "Olive" });
    const D = { lock: null, fence: null, bell: null }; let left = 6;
    const say = x.caption;
    say("The jar has no protection at all. Press <b>Rocky attacks</b>, then add controls and try again.");
    x.btn("🦝 Rocky attacks!", async () => {
      const home = [-4.4, 0, 0.6];
      if (D.fence) { await P.walk(x, rocky, [-2.6, 0, 0.6], 0.7, { ry: 1.5 }); await Kit.shake(x, D.fence.g, 0.05); if (Math.random() < 0.6) { say("🚧 The fence was enough tonight. A cheap control that <b>deters</b>: Rocky goes to an easier house."); await P.walk(x, rocky, home, 0.8); return; } say("🧗 He climbed the fence. Good thing there are more layers…"); await P.walk(x, rocky, [-1.9, 0.9, 0.6], 0.5, { ry: 1.5 }); }
      await P.walk(x, rocky, [-1.1, 0, 0.6], 0.7, { ry: 1.5 });
      if (D.bell) { for (let i = 0; i < 3; i++) await x.spin(D.bell, { z: i % 2 ? -0.5 : 0.5 }, 0.12); x.spin(D.bell, { z: 0 }, 0.2); say("🔔 DING! The alarm <b>detects</b> him, and Olive <b>responds</b>."); await P.walk(x, olive, [1.4, 0, 0.4], 0.5, { ry: -1.5 }); await P.walk(x, rocky, home, 0.5); await P.walk(x, olive, [4.4, 0, -0.4], 0.7); return; }
      if (D.lock) { await Kit.shake(x, D.lock.g, 0.06); say("🔒 The lock <b>prevents</b> it. Rocky would need a key, or a lot more time."); await P.walk(x, rocky, home, 0.8); return; }
      if (!left) { say("Empty jar. There's nothing left to steal. Refilling…"); Kit.kill(jar); jar = P.jar(x, { y: 0.55 }); left = 6; await P.walk(x, rocky, home, 0.6); return; }
      await x.move(jar.lid, { x: 0.8, y: 1.2 }, 0.25); const c = jar.cookies[--left]; await x.move(c.g, { x: -1.1, y: 1.4, z: 0.6 }, 0.4, { arc: 0.4 }); Kit.kill(c.g); await x.move(jar.lid, { x: 0, y: 1.02 }, 0.25);
      say(`😱 A cookie is gone (${left} left). An open jar is a <b>vulnerability</b>; grabbing from it is the <b>exploit</b>.`); await P.walk(x, rocky, home, 0.7);
    }, "pink");
    const toggle = (name, label, off, make, msg) => x.btn(label, async (b) => {
      if (D[name]) { const o = D[name]; D[name] = null; Kit.kill(o); b.innerHTML = label; say("Removed. Fewer controls, more risk."); }
      else { D[name] = make(); await Kit.pop(x, D[name]); b.innerHTML = off; say(msg); }
    }, "ghost");
    toggle("lock", "🔒 Add a lock", "🔒 Remove lock", () => P.lock(x, { y: 1.0, z: 0.62 }), "🔒 A <b>preventive</b> control: it makes the attack harder.");
    toggle("fence", "🚧 Add a fence", "🚧 Remove fence", () => P.wall(x, 4, { x: -1.9, ry: Math.PI / 2, h: 0.7, color: C.wood }), "🚧 A <b>deterrent</b> control: it makes other jars look easier.");
    toggle("bell", "🔔 Add an alarm", "🔔 Remove alarm", () => { const g = x.group({ x: 0.9, y: 2 }); x.cone(0.3, 0.45, C.gold, { parent: g, y: -0.2 }); x.ball(0.08, C.red, { parent: g, y: -0.46 }); return g; }, "🔔 A <b>detective</b> control: it doesn't stop Rocky, it tells you he's here.");
  });

  /* ================= 2 cia ================= */
  R("cia", (x) => {
    x.cam(0, 4.8, 12, 1.5); x.fit = 10; x.floor(4.2, 0xffbcd6);
    const top = x.group({ y: 2.1 }); x.cyl(1.7, 1.7, 0.25, C.wood, { parent: top }); const jar = P.jar(x, { parent: top, y: 0.12, s: 1.15 });
    const L = [["🤫 Confidentiality", 0xff5f9e, Math.PI * 0.8, "#ffc2da"], ["✍️ Integrity", 0xffc915, Math.PI * 0.2, "#ffeb8f"], ["⏰ Availability", 0x18bf77, -Math.PI / 2, "#bdf3cd"]].map(([n, c, a, bg]) => {
      const g = x.group({ x: Math.cos(a) * 1.25, z: Math.sin(a) * 1.25 }); const m = x.cyl(0.17, 0.24, 2.0, c, { parent: g, y: 1 });
      x.label(n, { parent: g, x: Math.cos(a) * 1.5, y: 1.1, z: Math.sin(a) * 0.5, size: 0.32, bg }); return { g, m, a };
    });
    const rocky = P.rocky(x, { x: -3.2, z: 1.8, s: 0.8, tag: null }), bob = P.bob(x, { x: 3.1, z: 1.6, s: 0.8, tag: null });
    x.caption("Security stands on <b>three legs</b>. Kick any one of them and the cookies end up on the floor.");
    const kick = (i, story, end) => async () => {
      const l = L[i]; x.caption(story); await P.walk(x, rocky, [Math.cos(l.a) * 2.3, 0, Math.sin(l.a) * 2.3 + 0.2], 0.7);
      await x.move(l.g, { x: Math.cos(l.a) * 2.6, y: -0.1 }, 0.35); const dx = Math.cos(l.a), dz = Math.sin(l.a);
      await Promise.all([x.spin(top, { z: -dx * 0.5, x: dz * 0.5 }, 0.4), x.move(top, { y: 1.65 }, 0.4)]); x.caption(end); await x.wait(2400);
      await P.walk(x, rocky, [-3.2, 0, 1.8], 0.6); await x.move(l.g, { x: Math.cos(l.a) * 1.25, y: 0 }, 0.3); await Promise.all([x.spin(top, { x: 0, z: 0 }, 0.4), x.move(top, { y: 2.1 }, 0.4)]);
    };
    x.btn("👀 Break confidentiality", kick(0, "👀 Rocky reads Alice's diary over her shoulder…", "🤫💥 <b>Confidentiality</b> is gone: someone who shouldn't know, knows. You can't un-read a diary."), "pink");
    x.btn("🪨 Break integrity", kick(1, "🪨 Rocky swaps cookies for painted rocks…", "✍️💥 <b>Integrity</b> is gone: the jar is there, but you can't trust what's in it. Crunch."), "orange");
    x.btn("⛔ Break availability", kick(2, "⛔ Rocky glues the lid shut…", "⏰💥 <b>Availability</b> is gone: nothing stolen, nothing changed, but Bob can't have a cookie when he needs one."), "green");
  });

  /* ================= 3 attackers: the kill chain ================= */
  R("attackers", (x) => {
    x.cam(0, 6.4, 13.5, 0.4); x.fit = 14; x.sway = 0.06; Kit.ground(x, 14, 5.5);
    const S = [["🔭\nscout", -5.6, 1.2], ["🛠️\nprepare", -3.7, -0.9], ["📨\ndeliver", -1.9, 1.2], ["💥\nexploit", 0, -0.9], ["🪤\ninstall", 1.9, 1.2], ["📡\ncontrol", 3.7, -0.9], ["🍪\nsteal", 5.5, 1.2]];
    const cols = [0xbfdbff, 0xdccdff, 0xffd1a6, 0xffc3c5, 0xffc2da, 0xb0f0ec, 0xffeb8f];
    P.path(x, S.map((s) => [s[1], 0.06, s[2]]), { color: 0xe0557f, r: 0.07 });
    S.forEach((s, i) => { x.cyl(0.62, 0.7, 0.22, cols[i], { x: s[1], y: 0.11, z: s[2] }); x.label(s[0], { x: s[1], y: 0.75, z: s[2] - 0.75, size: 0.25 }); });
    const rocky = P.rocky(x, { x: S[0][1], y: 0.2, z: S[0][2], s: 0.8, tag: null });
    const cuts = [null, null, "📧 the mail filter binned the booby-trapped letter", "🩹 the hole was patched last week", "🛡️ only approved apps may be installed here", "🧱 the firewall blocked the call home", "🔐 the cookies were encrypted, so he stole mush"];
    let cut = 0, sh = null;
    x.caption("Every break-in is a <b>chain of steps</b>. Rocky needs <b>all</b> of them. Olive only has to cut <b>one</b>.");
    const go = async (stop) => {
      rocky.g.position.set(S[0][1], 0.2, S[0][2]);
      const txt = ["🔭 <b>Scouting</b>: who works here? what doors are there?", "🛠️ <b>Preparing</b>: building the trick", "📨 <b>Delivering</b>: a fake invoice by email", "💥 <b>Exploiting</b>: Bob clicks, the hole is used", "🪤 <b>Installing</b>: a secret back door for later", "📡 <b>Controlling</b>: the back door phones home", "🍪 <b>Acting</b>: cookies out the window"];
      for (let i = 0; i < 7; i++) {
        if (i) { if (stop === i) { await Kit.shake(x, rocky.g, 0.1); x.caption(`✂️ Chain cut at step ${i + 1}: ${cuts[i]}. Steps ${i + 1}-7 never happen.`); await P.burst(x, [S[i][1], 1, S[i][2]], C.lime); return; } await P.walk(x, rocky, [S[i][1], 0.2, S[i][2]], 0.45); }
        x.caption(txt[i]); await x.wait(700);
      }
      x.caption("🍪 All seven steps worked, so the cookies are gone. Now cut the chain!");
    };
    x.btn("▶ Run the attack", async () => { if (sh) { Kit.kill(sh); sh = null; } await go(0); }, "pink");
    x.btn("✂️ Cut a random link", async () => { cut = 2 + (cut + 1 + Math.floor(Math.random() * 3)) % 5; if (sh) Kit.kill(sh); sh = P.shield(x, { x: S[cut][1], y: 1.1, z: S[cut][2] + 0.75, color: C.green }); await Kit.pop(x, sh); await go(cut); }, "green");
  });

  /* ================= 4 risk landscape ================= */
  R("risk", (x) => {
    x.cam(5.5, 7.2, 11, 0.8); x.fit = 11; x.sway = 0.16; Kit.ground(x, 7.4, 7.4);
    const col = (v) => (v >= 6 ? 0xff5a66 : v >= 3 ? 0xffc23d : 0x5fd98f);
    const bars = [];
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { const v = (i + 1) * (j + 1), h = 0.2 + v * 0.22; const g = x.group({ x: (i - 1) * 2, z: (1 - j) * 2 }); bars.push({ b: x.box(1.75, h, 1.75, col(v), { parent: g, y: h / 2 }), l: x.label(String(v), { parent: g, y: h + 0.15, size: 0.26, bg: "none", fg: "#24213a" }), v, h, g, i, j }); }
    x.label("how likely? →", { y: 0.15, z: 4.2, size: 0.36, bg: "#bfdbff" }); x.label("how bad? ↗", { x: 4.4, y: 0.4, z: -0.4, size: 0.36, bg: "#ffc2da" });
    const bag = P.bag(); let p = null, cell = null;
    const drop = async (txt, i, j, cap) => { bag.clear(); const b = bars.find((q) => q.i === i && q.j === j); cell = b; p = bag.add(P.card(x, txt, { x: b.g.position.x, y: 5, z: b.g.position.z, w: 1.5, h: 0.75, ls: 0.28, color: 0xffffff })); await x.move(p.g, { y: b.h + 0.75 }, 0.6); Kit.hop(x, b.g, 0.12); x.caption(`${cap} Likelihood ${i + 1} × impact ${j + 1} = <b>risk ${b.v}</b>.`); };
    x.caption("Risk = <b>how likely × how bad</b>. Tall and red: fix first. Short and green: maybe just live with it.");
    x.btn("🎣 Phishing email", () => drop("🎣", 2, 2, "🎣 Happens every day and can open the whole house."), "pink");
    x.btn("☄️ Meteor hits office", () => drop("☄️", 0, 2, "☄️ Terrible, but very rare. Keep a backup elsewhere, then sleep well."), "purple");
    x.btn("✏️ Stolen pencil", () => drop("✏️", 2, 0, "✏️ Happens all the time, who cares?"), "ghost");
    x.btn("🛡️ Treat the risk", async () => {
      if (!p) { x.caption("Drop a risk on the map first."); return; }
      const i = Math.max(0, cell.i - 1), j = Math.max(0, cell.j - (cell.i === 0 ? 1 : 0)), b = bars.find((q) => q.i === i && q.j === j);
      await P.go(x, p, [b.g.position.x, b.h + 0.75, b.g.position.z], 0.6, 0.8); const was = cell.v; cell = b; x.caption(was === b.v ? "It's already as low as it goes. What's left is called <b>residual risk</b>: accept it knowingly." : `🛡️ A control (MFA, a backup, a lock) moved it from <b>${was}</b> to <b>${b.v}</b>. Controls rarely make risk zero; they make it <b>smaller</b>.`);
    }, "green");
  });

  /* ================= 5 principles: the onion castle ================= */
  R("principles", (x) => {
    x.cam(0, 7, 12.5, 0.5); x.fit = 12; x.floor(5.4, 0xbdeb9a);
    const jar = P.jar(x, { y: 0.1, s: 0.8 });
    const names = ["🔐 encryption", "🪪 login + MFA", "🧱 wall", "💧 moat"], rad = [1.2, 2.2, 3.3, 4.5], cols = [0xffc915, 0x7d8cff, 0xb8bedb, 0x35c4f0], rings = [];
    rad.forEach((r, i) => { const m = x.torus(r, i === 3 ? 0.3 : 0.16, cols[i], { y: 0.12, rx: Math.PI / 2 }); if (i < 3) m.scale.z = 3 - i * 0.2; const l = x.label(names[i], { y: 0.7, x: [-1.5, 1.9, -2.5, 2.7][i], z: [1.1, 1.6, 2.5, 3.7][i], size: 0.34, bg: ["#ffeb8f", "#dccdff", "#e7eaf6", "#b0f0ec"][i] }); rings.push({ m, l, on: true }); });
    const rocky = P.rocky(x, { x: -5.4, z: 2, s: 0.75, tag: null });
    x.caption("<b>Defence in depth</b>: layers like an onion. Peel some away and see how far Rocky gets.");
    x.btn("🦝 Attack!", async () => {
      rocky.g.position.set(-5.4, 0, 2); let stopped = -1;
      for (let i = 3; i >= 0; i--) { const r = rad[i]; await P.walk(x, rocky, [-(r + 0.35) * 0.93, 0, (r + 0.35) * 0.36], 0.45, { ry: 1.5 }); if (rings[i].on && Math.random() < 0.55) { stopped = i; break; } if (rings[i].on) { x.caption(`😬 He got past the ${names[i]}. Next layer, please!`); await x.wait(700); } }
      if (stopped >= 0) { await Kit.shake(x, rings[stopped].m, 0.08); x.caption(`🛑 Stopped by the <b>${names[stopped]}</b>. Any single layer can fail; it's rare that <b>all</b> fail together.`); }
      else { await P.walk(x, rocky, [-0.8, 0, 0.5], 0.4, { ry: 1.5 }); x.caption("🍪 He reached the cookies! With few layers, one lucky night is enough."); await Kit.shake(x, jar.g, 0.08); }
      await x.wait(1300); await P.walk(x, rocky, [-5.4, 0, 2], 0.8);
    }, "pink");
    const set = async (r, on) => { r.on = on; r.l.visible = on; if (on) r.m.visible = true; await x.move(r.m, { y: on ? 0.12 : -1.5 }, 0.3); r.m.visible = on; };
    x.btn("🧅 Peel a layer", async () => { const r = rings.filter((q) => q.on).pop(); if (!r) { x.caption("No layers left. Just a jar and a prayer."); return; } await set(r, false); x.caption("One layer fewer. Try the attack a few times now."); }, "orange");
    x.btn("🧱 Restore layers", async () => { for (const r of rings) await set(r, true); x.caption("All four layers are back: each one covers for the others' bad days."); }, "green");
  });

  /* ================= 6 codes: the cipher wheel ================= */
  R("codes", (x) => {
    x.cam(0, 3.5, 16.5, 2.7); x.fit = 8.5; x.sway = 0.2; x.floor(3.8, 0xffd98a);
    const A = "ABCDEFGHIJKLMNOPQRSTUVWXYZ", g = x.group({ y: 2.6 });
    x.cyl(0.25, 0.3, 1.2, C.wood, { y: 0.4, z: -0.2 });
    x.cyl(2.35, 2.35, 0.2, 0xf72c79, { parent: g, rx: Math.PI / 2, seg: 52 });
    const inn = x.group({ parent: g, z: 0.16 }); x.cyl(1.65, 1.65, 0.2, 0xffeb8f, { parent: inn, rx: Math.PI / 2, seg: 52 });
    for (let i = 0; i < 26; i++) { const a = Math.PI / 2 - (i / 26) * Math.PI * 2; x.label(A[i], { parent: g, x: Math.cos(a) * 2.02, y: Math.sin(a) * 2.02, z: 0.14, size: 0.3, bg: "none", fg: "#ffffff" }); x.label(A[i], { parent: inn, x: Math.cos(a) * 1.35, y: Math.sin(a) * 1.35, z: 0.14, size: 0.26, bg: "none", fg: "#24213a" }); }
    x.ball(0.16, C.gold, { parent: g, z: 0.36 }); x.cone(0.16, 0.35, C.teal, { parent: g, y: 2.65, z: 0.1, rx: Math.PI });
    let k = 0; const enc = (s, n) => s.replace(/[A-Z]/g, (c) => A[(A.indexOf(c) + n + 26) % 26]);
    const out = x.label("COOKIE → COOKIE", { y: 5.75, size: 0.46, bg: "#b0f0ec" });
    const turn = async (n) => { k = (n + 26) % 26; await x.spin(inn, { z: (k / 26) * Math.PI * 2 }, 0.5); out.setText(`COOKIE → ${enc("COOKIE", k)}`); };
    x.caption("Outer ring: the real letter. Inner ring: the secret one. The <b>key</b> is how far you turned the wheel.");
    x.btn("↻ Turn the wheel +1", async () => { await turn(k + 1); x.caption(`Key = <b>${k}</b>. The secret word is <b>${enc("COOKIE", k)}</b>. Only someone who knows the key can turn it back.`); }, "pink");
    x.btn("🎲 Random key", async () => { await turn(1 + Math.floor(Math.random() * 25)); x.caption(`Key = <b>${k}</b>. But there are only <b>25</b> possible keys…`); }, "blue");
    x.btn("🦝 Rocky tries every key", async () => { const c = enc("COOKIE", k || 7); for (let t = 1; t < 26; t++) { const w = enc(c, -t); out.setText(`key ${t}: ${w}`); inn.rotation.z = (t / 26) * Math.PI * 2; await x.wait(130); if (w === "COOKIE") break; } x.caption("🦝 Cracked in seconds! <b>Brute force</b> = try every key. Modern ciphers have 2<sup>128</sup> keys or more, so trying them all would take far longer than the age of the universe."); await P.burst(x, [0, 2.6, 0.8]); }, "orange");
  });

  /* ================= 7 symmetric ================= */
  R("symmetric", (x) => {
    x.cam(0, 4.6, 12.5, 1); x.fit = 12.5; Kit.ground(x, 12.5, 5);
    const alice = P.alice(x, { x: -5, z: 0.4 }), bob = P.bob(x, { x: 5, z: 0.4 }), rocky = P.rocky(x, { x: 0, z: -1.7, s: 0.9 });
    const k1 = P.key(x, { x: -4.1, y: 1.5, z: 0.8, color: C.teal }), k2 = P.key(x, { x: 4.1, y: 1.5, z: 0.8, color: C.teal, ry: Math.PI });
    x.tick((dt, t) => { k1.g.position.y = 1.5 + Math.sin(t * 2) * 0.08; k2.g.position.y = 1.5 + Math.cos(t * 2) * 0.08; });
    P.path(x, [[-4, 0.04, 0.9], [0, 0.04, 0.9], [4, 0.04, 0.9]]);
    const bag = P.bag();
    const send = async (locked, tamper) => {
      bag.clear(); const m = bag.add(P.letter(x, { x: -4, y: 1, z: 0.9, text: "hi Bob" })); await x.wait(400); let L = null;
      if (locked) { L = P.lock(x, { parent: m.g, y: 0, z: 0.25, s: 0.9, color: C.teal }); await L.close(); m.l.setText("x7#q!"); x.caption("🔐 Alice locks the letter with the <b>shared key</b>. Now it's noise."); await x.wait(700); }
      await P.go(x, m, [0, 1, 0.9], 0.8); await P.walk(x, rocky, [0, 0, -0.2], 0.4); await x.wait(500);
      if (tamper) { x.setColor(m.b, 0xffb3b8); Kit.shake(x, m.g, 0.1); x.caption("🦝 He can't read it, so he flips some bits out of spite…"); await x.wait(1100); }
      else x.caption(locked ? "🦝 \"x7#q!? What's that supposed to mean?\" He can look, but not understand." : "🦝 \"hi Bob\". He reads it like a postcard. <b>No encryption = a postcard.</b>");
      await x.wait(1100); P.walk(x, rocky, [0, 0, -1.7], 0.5); await P.go(x, m, [4, 1, 0.9], 0.8);
      if (tamper) { x.caption("🚨 Bob's lock has an <b>authentication tag</b> (AES-GCM). The tag doesn't match, so he <b>rejects</b> the letter without even reading it."); await Kit.shake(x, bob.g, 0.08); return; }
      if (locked) { await L.open(); await x.wait(200); Kit.kill(L); m.l.setText("hi Bob"); x.caption("🔓 Bob has the <b>same key</b>, so he can open it. One key locks <b>and</b> unlocks: that's <b>symmetric</b>."); }
      Kit.hop(x, bob.g, 0.3);
    };
    x.caption("Alice and Bob each hold a copy of the <b>same</b> key. Send a letter with and without the lock.");
    x.btn("📬 Send a postcard", () => send(false), "orange"); x.btn("🔐 Send it encrypted", () => send(true), "green"); x.btn("🦝 …and Rocky meddles", () => send(true, true), "pink");
  });

  /* ================= 8 hashing: the blender ================= */
  R("hashing", (x) => {
    x.cam(0, 4.2, 11, 1.8); x.fit = 10; Kit.ground(x, 10, 5);
    const g = x.group({}); x.cyl(0.75, 0.9, 0.7, 0x7436ea, { parent: g, y: 0.35 }); x.ball(0.1, C.lime, { parent: g, y: 0.35, z: 0.85 });
    x.cyl(0.95, 0.65, 1.7, 0x9fe8f5, { parent: g, y: 1.6, opacity: 0.35 }); const lid = x.cyl(0.97, 0.97, 0.15, 0xf72c79, { parent: g, y: 2.5 });
    const bl = x.group({ parent: g, y: 0.95 }); [0, 1, 2].forEach((i) => x.box(1.0, 0.05, 0.14, C.steel, { parent: bl, ry: (i * Math.PI) / 3, rz: 0.2 })); let sp = 0.6; x.tick((dt) => (bl.rotation.y += dt * sp * 8));
    const bag = P.bag(); x.label("anything goes in", { x: -3.4, y: 2.7, size: 0.3, bg: "#ffeb8f" }); x.label("always 256 bits out", { x: 3.3, y: 2.7, size: 0.3, bg: "#b0f0ec" });
    const blend = async (txt) => {
      bag.clear(); const c = bag.add(P.card(x, txt, { x: -3.4, y: 1.4, z: 0.4, w: 1.9, ls: 0.28 })); await x.wait(350); await x.move(lid, { y: 3.4, x: 0.9 }, 0.25); await P.go(x, c, [0, 2, 0], 0.6, 1.4); x.scaleTo(c.g, 0.15, 0.4, { ease: "in" }); await x.move(lid, { y: 2.5, x: 0 }, 0.25); sp = 5; await Kit.shake(x, g, 0.04); await x.wait(450); sp = 0.6; Kit.kill(c);
      const h = Crypt.hex(Crypt.sha256(txt)); const o = bag.add(P.card(x, h.slice(0, 12) + "…", { x: 0.9, y: 0.6, z: 0.9, w: 2.5, ls: 0.28, color: 0xb0f0ec })); await P.go(x, o, [3.3, 1.4, 0.4], 0.6, 0.5); return h;
    };
    x.caption("A <b>hash</b> is a blender: drop anything in, get a short fingerprint. Same thing in → same smoothie out.");
    x.btn("🍪 Blend \"cookie\"", async () => { const h = await blend("cookie"); x.caption(`Real SHA-256 of <code>cookie</code>: <code>${h.slice(0, 16)}…</code> Every time. Everywhere.`); }, "pink");
    x.btn("🍪 Blend \"Cookie\"", async () => { const h = await blend("Cookie"); x.caption(`One capital letter and it's <b>completely</b> different: <code>${h.slice(0, 16)}…</code> That's the <b>avalanche effect</b>.`); }, "orange");
    x.btn("↩️ Un-blend it?", async () => { sp = -5; await Kit.shake(x, g, 0.06); await x.wait(500); sp = 0.6; x.caption("🙅 You can't turn a smoothie back into fruit. Hashes are <b>one-way</b>: the only thing left is to guess inputs and blend each guess."); }, "blue");
  });

  /* ================= 9 public key: paint mixing ================= */
  R("publickey", (x) => {
    x.cam(0, 4.8, 12.5, 1.2); x.fit = 12.5; Kit.ground(x, 12.5, 5.4);
    const alice = P.alice(x, { x: -5.1, z: -0.6 }), bob = P.bob(x, { x: 5.1, z: -0.6 }), rocky = P.rocky(x, { x: 0, z: -1.9, s: 0.85 }); const bag = P.bag();
    const bucket = (col, px, py, pz, t) => { const g = x.group({ x: px, y: py, z: pz }); x.cyl(0.42, 0.34, 0.6, 0xe7eaf6, { parent: g, y: 0.3 }); const p = x.cyl(0.38, 0.38, 0.05, col, { parent: g, y: 0.6 }); const r = x.cyl(0.43, 0.43, 0.16, col, { parent: g, y: 0.46 }); const l = t ? x.label(t, { parent: g, y: 1.0, size: 0.24 }) : null; return bag.add({ g, l, set: (c) => { x.setColor(p, c); x.setColor(r, c); } }); };
    const mix = (...cs) => { let r = 0, g = 0, b = 0; cs.forEach((c) => { r += (c >> 16) & 255; g += (c >> 8) & 255; b += c & 255; }); const n = cs.length; return ((r / n) << 16) | ((g / n) << 8) | (b / n); };
    const Y = 0xffe21a, a = 0xff2c6d, b = 0x1f6bff; let busy = 0;
    x.caption("How can two friends agree on a secret while Rocky hears <b>every word</b>? With paint!");
    x.btn("🎨 Mix a shared secret", async () => {
      bag.clear(); const pa = bucket(Y, -3, 0, 1, "public yellow"), pb = bucket(Y, 3, 0, 1, "public yellow"); await x.wait(400); x.caption("1. Both start with the same <b>public yellow</b>. Rocky sees it too, no problem."); await x.wait(1700);
      const sa = bucket(a, -4.3, 0, 1.6, "Alice's secret"), sb = bucket(b, 4.3, 0, 1.6, "Bob's secret"); x.caption("2. Each picks a <b>secret colour</b> and never shows it to anyone."); await x.wait(1700);
      const A = mix(Y, a), B = mix(Y, b); await Promise.all([P.go(x, sa, [-3, 0.9, 1.2], 0.5), P.go(x, sb, [3, 0.9, 1.2], 0.5)]); pa.set(A); pb.set(B); pa.l.setText("yellow + secret"); pb.l.setText("yellow + secret"); await Promise.all([P.go(x, sa, [-4.3, 0, 1.6], 0.4), P.go(x, sb, [4.3, 0, 1.6], 0.4)]);
      x.caption("3. They mix and <b>swap the mixtures</b> in the open. Un-mixing paint is (practically) impossible."); await x.wait(900); await Promise.all([P.go(x, pa, [3, 0, 1], 1.4, 1.2), P.go(x, pb, [-3, 0, 1], 1.4, 0.4)]); Kit.hop(x, rocky.g, 0.2); await x.wait(1100);
      x.caption("4. Each adds their own secret to the other's mixture…"); await Promise.all([P.go(x, sa, [-3, 0.9, 1.2], 0.5), P.go(x, sb, [3, 0.9, 1.2], 0.5)]); const Z = mix(Y, a, b); pa.set(Z); pb.set(Z); pa.l.setText("SAME secret!"); pb.l.setText("SAME secret!"); await Promise.all([P.burst(x, [-3, 1, 1.3]), P.burst(x, [3, 1, 1.3])]);
      x.caption("🎉 Both now have <b>exactly the same colour</b>, and it was never sent. That's <b>Diffie-Hellman</b>: it runs every time you open a website.");
    }, "pink");
    x.btn("🔓 Public padlocks", async () => {
      bag.clear(); x.caption("Other idea: Bob hands out <b>open padlocks</b> (his <b>public key</b>) to everyone. Only he has the key that opens them (his <b>private key</b>)."); const L = bag.add(P.lock(x, { x: 4, y: 0.6, z: 1, s: 1.3 })); L.open(); await x.wait(1500); await P.go(x, L, [-3.2, 0.9, 1], 1, 1); const m = bag.add(P.letter(x, { x: -3.9, y: 0.8, z: 0.8, text: "💌" })); await x.wait(400);
      await P.go(x, m, [-3.2, 0.8, 0.6], 0.3); await L.close(); x.caption("🔒 Alice snaps Bob's padlock on. Now even <b>Alice</b> can't open it again!"); await x.wait(1500); await Promise.all([P.go(x, L, [3.6, 0.9, 1], 1.2, 0.6), P.go(x, m, [3.6, 0.8, 0.6], 1.2, 0.6)]);
      const k = bag.add(P.key(x, { x: 4.6, y: 1.4, z: 1.2, ry: Math.PI })); await P.go(x, k, [3.9, 0.9, 1.4], 0.5); await L.open(); x.caption("🔑 Only Bob's private key opens it. No secret meeting needed first: that's <b>public-key encryption</b>.");
    }, "blue");
  });

  /* ================= 10 certificates ================= */
  R("certificates", (x) => {
    x.cam(0, 4.8, 12.5, 1.7); x.fit = 12; Kit.ground(x, 12, 5);
    const owl = P.olive(x, { x: -4.4, y: 0, z: -0.4, tag: "Root CA", s: 1.1 }), bear = P.bob(x, { x: -0.9, tag: "Intermediate CA", kind: "bear", shirt: C.purple }), site = P.rack(x, { x: 2.5, text: "cookies.example", h: 1.4 }), al = P.alice(x, { x: 5, z: 1 });
    const bag = P.bag(); let ok = false;
    const cert = (txt, px, c) => bag.add(P.card(x, txt, { x: px, y: 2.9, z: 0.6, w: 1.9, h: 0.85, ls: 0.24, color: c }));
    const seal = async (c, from) => { const s = x.cyl(0.18, 0.18, 0.06, C.red, { x: from, y: 1.2, z: 1.1, rx: Math.PI / 2 }); await x.move(s, { x: c.g.position.x + 0.65, y: 2.6, z: 0.75 }, 0.5, { arc: 0.6 }); bag.add(s); };
    x.caption("How does Alice know this really is <b>cookies.example</b>? Someone she trusts <b>vouches</b> for it, with a signature.");
    x.btn("📜 Issue the certificates", async () => {
      bag.clear(); ok = true; const r = cert("I am ROOT\n(self-signed)", -4.4, 0xffeb8f); r.g.position.y = 3.2; await Kit.pop(x, r); await seal(r, -4.4); x.caption("1. The <b>root</b> certificate is already inside Alice's device. Its private key lives offline in a vault."); await x.wait(1900);
      const i = cert("Intermediate\nsigned by ROOT", -0.9, 0xdccdff); await Kit.pop(x, i); await seal(i, -4.4); x.caption("2. The root signs an <b>intermediate</b>, which does the everyday work."); await x.wait(1900);
      const s = cert("cookies.example\nsigned by Interm.", 2.5, 0xb0f0ec); await Kit.pop(x, s); await seal(s, -0.9); x.caption("3. The website proves it controls the name, and the intermediate signs its <b>public key + name</b>.");
    }, "pink");
    x.btn("🐰 Alice checks the chain", async () => { if (!ok) { x.caption("No certificates yet. Issue them first!"); return; } for (const [px, t] of [[2.5, "Is it signed by the intermediate? ✔ Name and date right? ✔"], [-0.9, "Is the intermediate signed by the root? ✔"], [-4.4, "Is that root in my trust store? ✔"]]) { const b = x.ball(0.18, C.lime, { x: 5, y: 2, z: 1.2 }); await x.move(b, { x: px, y: 2.9, z: 0.9 }, 0.6, { arc: 0.6 }); await P.burst(x, [px, 2.9, 0.9], C.lime); Kit.kill(b); x.caption("🔍 " + t); await x.wait(1100); } x.caption("✅ The chain reaches a root she already trusts, so the padlock appears."); await Kit.hop(x, al.g, 0.3); }, "green");
    x.btn("🦝 Rocky's homemade certificate", async () => { bag.clear(); ok = false; const rk = bag.add(P.rocky(x, { x: 2.6, z: 1.8, s: 0.9, tag: null })); const c = cert("cookies.example\nsigned by… me! 🦝", 2.6, 0xffc3c5); await Kit.pop(x, c); await x.wait(900); const b = x.ball(0.18, C.red, { x: 5, y: 2, z: 1.2 }); await x.move(b, { x: 2.6, y: 2.9, z: 0.9 }, 0.5); Kit.kill(b); await Kit.shake(x, c.g, 0.12); x.caption("🚫 Anyone can <b>write</b> a certificate. But \"Rocky\" isn't in Alice's trust store, so the browser shows the big scary warning."); }, "orange");
  });

  /* ================= 11 tls ================= */
  R("tls", (x) => {
    x.cam(0, 4.6, 13, 1.1); x.fit = 13; Kit.ground(x, 13, 5);
    const lap = P.laptop(x, { x: -4.9, text: "🐰", s: 1.15 }), srv = P.rack(x, { x: 4.9, text: "cookies.example" }), rocky = P.rocky(x, { x: 0, z: 1.9, s: 0.85, ry: Math.PI * 0.95 });
    x.tube([[-4, 0.9, 0], [0, 0.9, 0], [4, 0.9, 0]], 0.03, 0x6b7bb8); const tun = x.cyl(0.62, 0.62, 7.4, 0x35dccf, { x: 0, y: 0.9, rz: Math.PI / 2, opacity: 0.01, seg: 14 }); let on = false;
    const setTun = (v) => { on = v; return x.fade(tun, v ? 0.45 : 0.01, 0.5); };
    const send = async (t, l2r, c = 0xfffdf5) => { const m = P.card(x, t, { x: l2r ? -3.9 : 3.9, y: 0.9, w: 1.5, h: 0.55, ls: 0.25, color: c }); await P.go(x, m, [l2r ? 3.9 : -3.9, 0.9, 0], 0.9); Kit.kill(m); };
    x.caption("Right now this is plain <b>HTTP</b>: an open pipe with a raccoon beside it.");
    x.btn("📮 Log in over HTTP", async () => { await setTun(false); const m = P.card(x, "pw: honey123", { x: -3.9, y: 0.9, w: 1.9, h: 0.55, ls: 0.26 }); await P.go(x, m, [0, 0.9, 0], 0.7); Kit.hop(x, rocky.g, 0.3); x.caption("🦝 \"honey123, how sweet!\" On plain HTTP, anyone on the path (Wi-Fi, router, ISP) can <b>read and change</b> everything."); await x.wait(1600); await P.go(x, m, [3.9, 0.9, 0], 0.7); Kit.kill(m); }, "orange");
    x.btn("🤝 TLS handshake", async () => { await setTun(false); x.caption("👋 <b>Client hello</b>: \"These are the ciphers I speak, and here's my half of the paint.\""); await send("hello + 🎨", true, 0xffc2da); x.caption("👋 <b>Server hello</b>: \"Here's my half.\" Both now mix the same secret key. Everything after this is encrypted."); await send("hello + 🎨", false, 0xbfdbff); setTun(true); x.caption("📜 The server shows its <b>certificate</b> and signs the conversation, proving it owns the name."); await send("📜 + ✍️", false, 0xffeb8f); x.caption("✅ <b>Finished</b>. One round trip, and the pipe is now an armoured tunnel."); await send("finished ✔", true, 0xbdf3cd); }, "green");
    x.btn("📮 Log in over HTTPS", async () => { if (!on) { x.caption("Do the handshake first: no tunnel yet!"); return; } const m = P.card(x, "▒▓▒░▓", { x: -3.9, y: 0.9, w: 1.5, h: 0.5, ls: 0.28, color: 0x9debe7 }); await P.go(x, m, [0, 0.9, 0], 0.7); await Kit.shake(x, rocky.g, 0.1); x.caption("🦝 \"…static?!\" He can see <b>that</b> you talk to this server and roughly <b>how much</b>, but not what you say. And if he changes a bit, it's noticed."); await x.wait(1400); await P.go(x, m, [3.9, 0.9, 0], 0.7); Kit.kill(m); }, "blue");
  });

  /* ================= 12 keys: envelope encryption ================= */
  R("keys", (x) => {
    x.cam(0, 4.8, 12.5, 1.2); x.fit = 12.5; Kit.ground(x, 12.5, 5);
    const hsm = P.safe(x, { x: -4.5, z: -0.4, s: 1.25, door: 0xffc915 }); x.label("🏛️ KMS / HSM\nmaster key never leaves", { x: -4.5, y: 2.7, size: 0.26, bg: "#ffeb8f" });
    const mk = P.key(x, { x: -4.5, y: 0.9, z: -0.4, color: C.red }); const app = P.rack(x, { x: 0, text: "photo app" }), db = x.cyl(0.85, 0.85, 1.3, 0x7aa7ff, { x: 4.3, y: 0.65 }); x.label("storage", { x: 4.3, y: 2.6, size: 0.28, bg: "#bfdbff" });
    const bag = P.bag(); let stored = false;
    x.caption("Big question: you encrypted the photos, but <b>where do you keep the key?</b> Under the doormat?");
    x.btn("🔐 Save a photo", async () => {
      bag.clear(); x.caption("1. The app asks the key service: \"Give me a fresh <b>data key</b>, please.\""); await P.fly(x, C.teal, [0, 1.8, 0.5], [-4, 1.4, 0.7]); await hsm.open(); const k = bag.add(P.key(x, { x: -4.3, y: 1, z: 0.7, color: C.teal })), w = bag.add(P.key(x, { x: -4.3, y: 0.5, z: 0.7, color: C.teal })); const bx = P.lock(x, { parent: w.g, z: 0.2, s: 0.7, color: C.red }); await Promise.all([P.go(x, k, [-0.9, 2.5, 0.9], 0.8, 0.6), P.go(x, w, [0.9, 2.5, 0.9], 0.8, 0.6)]); await hsm.close(); x.caption("2. It gets <b>two copies</b>: one plain, one locked with the master key. The red master key never left the safe."); await x.wait(2100);
      const ph = bag.add(P.card(x, "🖼️", { x: 0, y: 1.3, z: 1.2, w: 0.8, h: 0.8, ls: 0.4 })); await P.go(x, k, [-0.3, 1.5, 1.5], 0.4); ph.l.setText("▓▒░"); x.setColor(ph.b, 0x35dccf); x.caption("3. The plain key locks the photo and is then <b>forgotten</b>."); await x.wait(900); await P.burst(x, [-0.3, 1.5, 1.6], C.teal); Kit.kill(k); await x.wait(600);
      await Promise.all([P.go(x, ph, [4.0, 1.75, 0.6], 0.8, 0.8), P.go(x, w, [4.9, 1.75, 0.6], 0.8, 0.8)]); x.caption("4. The locked photo and the <b>locked key</b> are stored side by side. That's <b>envelope encryption</b>."); stored = true;
    }, "green");
    x.btn("🦝 Steal the disk", async () => { if (!stored) { x.caption("Nothing stored yet. Save a photo first."); return; } const r = bag.add(P.rocky(x, { x: 6, z: 1.8, s: 0.85, tag: null })); await P.walk(x, r, [4.3, 0, 1.8], 0.5, { ry: Math.PI }); await Kit.hop(x, r.g, 0.3); x.caption("🦝 He has the photo <b>and</b> its key… but the key is itself locked, and the thing that opens it sits in the vault, which checks ID and writes every use in a log."); }, "pink");
    x.btn("🔄 Rotate the master key", async () => { await hsm.open(); await x.spin(mk.g, { x: Math.PI * 2 }, 0.6); mk.g.rotation.x = 0; mk.g.traverse((o) => { if (o.isMesh) x.setColor(o, [C.purple, C.orange, C.red, C.green][Math.floor(Math.random() * 4)]); }); await hsm.close(); x.caption("🔄 New master key. You only re-lock the tiny <b>data keys</b>, not terabytes of photos. Cheap rotation is why envelopes are everywhere."); }, "blue");
  });

  /* ================= 13 zkp: the cave ================= */
  R("zkp", (x) => {
    x.cam(0, 8.2, 11.5, 0); x.fit = 11.5; x.sway = 0.08; Kit.ground(x, 11, 7.4);
    const T = x.T, sh = new T.Shape(); sh.absarc(0, 0, 2.9, 0, Math.PI * 2); const h = new T.Path(); h.absarc(0, 0, 1.3, 0, Math.PI * 2); sh.holes.push(h);
    x.mesh(new T.RingGeometry(1.45, 2.75, 40), 0xffe9b8, { rx: -Math.PI / 2, y: 0.03, z: -0.7, outline: false });
    const wl = (r, a0, a1) => { const n = 18; for (let i = 0; i < n; i++) { const a = a0 + ((i + 0.5) / n) * (a1 - a0); x.box(((a1 - a0) / n) * r + 0.06, 0.9, 0.3, 0xa08fc8, { x: Math.cos(a) * r, z: Math.sin(a) * r - 0.7, y: 0.45, ry: Math.PI / 2 - a, outline: false }); } };
    wl(1.3, 0, Math.PI * 2); wl(2.95, Math.PI * 0.62, Math.PI * 2.38);
    const door = x.box(1.45, 1.3, 0.22, C.red, { x: 0, y: 0.65, z: -0.7 - 2.1, ry: Math.PI / 2 }); x.label("magic door", { y: 1.9, z: -2.9, size: 0.28, bg: "#ffc3c5" });
    x.label("path A", { x: -3.6, y: 0.9, z: 0.4, size: 0.32, bg: "#bfdbff" }); x.label("path B", { x: 3.6, y: 0.9, z: 0.4, size: 0.32, bg: "#bdf3cd" });
    const bob = P.bob(x, { x: 2.0, z: 2.9, s: 0.8, tag: "Bob checks" }), bag = P.bag(); let streak = 0;
    const pos = (a) => [Math.cos(a) * 2.1, 0, Math.sin(a) * 2.1 - 0.7];
    const ent = Math.PI / 2;
    const round = async (honest) => {
      bag.clear(); const who = bag.add(honest ? P.alice(x, { x: 0, z: 2.9, s: 0.75, tag: "knows the word", ts: 0.26 }) : P.rocky(x, { x: 0, z: 2.9, s: 0.75, tag: "is bluffing", ts: 0.26 })); await P.walk(x, bob, [2.6, 0, 3.1], 0.3, { ry: 0 });
      const side = Math.random() < 0.5 ? 1 : -1; await P.walk(x, who, pos(ent), 0.5, { face: false });
      const walkArc = async (a0, a1, d) => { await x.anim(d, (k) => { const a = a0 + (a1 - a0) * k, p = pos(a); who.g.position.set(p[0], Math.abs(Math.sin(k * 12)) * 0.1, p[2]); }, { ease: "lin" }); };
      // side 1 = B (right, angle decreasing to -PI/2), side -1 = A (left, angle increasing to 3PI/2)
      const deep = side === 1 ? -Math.PI / 2 + 0.35 : Math.PI * 1.5 - 0.35; x.caption("🫣 Bob looks away while the prover picks a path at random…"); await walkArc(ent, deep, 1.1);
      const ask = Math.random() < 0.5 ? 1 : -1; await P.walk(x, bob, [1.0, 0, 2.5], 0.4, { ry: Math.PI }); x.caption(`📣 Bob shouts: "Come out of path <b>${ask === 1 ? "B" : "A"}</b>!"`); await x.wait(1000);
      if (ask === side) { await walkArc(deep, ent, 1.0); }
      else if (honest) { await x.move(door, { y: 2.0 }, 0.3); const other = side === 1 ? -Math.PI / 2 - 0.35 : Math.PI * 1.5 + 0.35; await walkArc(deep, other, 0.5); x.move(door, { y: 0.65 }, 0.3); await walkArc(other, side === 1 ? -Math.PI * 1.5 : Math.PI * 2.5, 1.1); }
      else { await Kit.shake(x, who.g, 0.12); await walkArc(deep, ent, 1.0); streak = 0; x.caption("🚨 Wrong side! He was on the other path and couldn't open the door. <b>Caught.</b>"); await P.burst(x, [0, 1, 1.6], C.red); return false; }
      streak++; const odds = Math.pow(2, streak); x.caption(`✅ Right side! That's ${streak} in a row. A bluffer would manage this only <b>1 time in ${odds.toLocaleString("en-US")}</b>. Bob still has no idea what the magic word is.`); return true;
    };
    x.caption("Alice says she knows the magic word for the door. Can she <b>prove</b> it without <b>telling</b> it?");
    x.btn("🐰 One honest round", () => { return round(true); }, "pink"); x.btn("🦝 A bluffer tries", async () => { streak = 0; await round(false); }, "orange");
    x.btn("🔄 Reset the count", async () => { streak = 0; bag.clear(); x.caption("Count reset. Each honest round halves Bob's doubt: ½, ¼, ⅛, …"); }, "ghost");
  });

  /* ================= 14 privacytech: onion routing ================= */
  R("privacytech", (x) => {
    x.cam(0, 5, 13.5, 1.2); x.fit = 13.5; Kit.ground(x, 13.6, 5.4);
    const al = P.alice(x, { x: -5.8, z: 0.6 }), R3 = [["guard", -2.8, C.pink, "#ffc2da"], ["middle", 0, C.yellow, "#ffeb8f"], ["exit", 2.8, C.teal, "#b0f0ec"]].map(([n, px, c, bg]) => ({ c, px, r: P.rack(x, { x: px, z: -0.6, h: 1.3, text: n, bg, ls: 0.3, color: 0x4a5590 }) })), web = P.laptop(x, { x: 5.8, z: 0.4, text: "📰" }); x.label("website", { x: 5.8, y: 1.9, size: 0.28 });
    const bag = P.bag();
    x.caption("<b>Onion routing</b> (how Tor works): wrap the message in three locked layers. Each relay peels exactly one.");
    x.btn("🧅 Send an onion", async () => {
      bag.clear(); const g = bag.add(x.group({ x: -5, y: 1.3, z: 1 })); x.ball(0.2, 0xfffaf0, { parent: g }); const sh = [0.34, 0.48, 0.62].map((r, i) => x.ball(r, R3[2 - i].c, { parent: g, opacity: 0.5 })); for (const s of sh) { s.scale.setScalar(0.01); await x.scaleTo(s, 1, 0.3); } x.caption("🐰 Alice wraps it: a layer for the exit, then the middle, then the guard."); await x.wait(1200);
      const t = ["🩷 The <b>guard</b> knows it's from Alice, but not where it's going.", "💛 The <b>middle</b> knows neither who sent it nor what it is.", "🩵 The <b>exit</b> sees the destination, but not Alice."];
      for (let i = 0; i < 3; i++) { await x.move(g, { x: R3[i].px, y: 1.7, z: 0.6 }, 0.7, { arc: 0.8 }); const s = sh[2 - i]; await x.scaleTo(s, 1.5, 0.2); await x.fade(s, 0, 0.25); x.caption(t[i]); await x.wait(1600); }
      await x.move(g, { x: 5.6, y: 1.2, z: 0.9 }, 0.7, { arc: 0.6 }); x.caption("📰 The website sees a visitor from the <b>exit relay</b>. No single relay knows both ends. (Use HTTPS too: the exit can read plain HTTP.)");
    }, "pink");
    x.btn("🦝 Spy on one relay", async () => { bag.clear(); const r = bag.add(P.rocky(x, { x: 0, z: 2.2, s: 0.85, tag: null })); await P.walk(x, r, [0, 0, 1], 0.5, { ry: Math.PI }); x.caption("🦝 He runs the middle relay: \"Something came from somewhere, going… somewhere else.\" Useless! He'd need to watch <b>both ends</b> at once and match the timing."); await Kit.shake(x, r.g, 0.08); }, "orange");
  });
})();
