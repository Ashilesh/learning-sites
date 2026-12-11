/* =========================================================
   3D scenes: shared builders + hero + chapters 1-9 (welcome, core)
   Each scene: Kit.register("id", (x) => { ... }) — see kit.js for the x API.
   ========================================================= */
(function () {
  const C = Kit.C;
  const R = Kit.register;
  const INK = 0x24213a;

  /* ---------- shared builders (used by scenes-2/3 too) ---------- */
  Kit.KC = { pizza: 0xffb4a8, burger: 0xffe08a, taco: 0xb9f0a8, sushi: 0xa8d8ff, cake: 0xffc8ec, null: 0xe4dcff };
  Kit.EM = { pizza: "🍕", burger: "🍔", taco: "🌮", sushi: "🍣", cake: "🍰", null: "✉️" };
  Kit.KEYS = ["pizza", "burger", "taco", "sushi", "cake"];
  Kit.rk = () => Kit.KEYS[Math.floor(Math.random() * Kit.KEYS.length)];

  Kit.ground = (x, w, d, o = {}) => {
    // a paper-coloured plinth with a sandy rim, standing on the meadow
    x.box(w + 0.4, 0.26, d + 0.4, x.isDark() ? 0x241f42 : 0xd9b87a, { y: -0.3, ...o });
    return x.box(w, 0.3, d, x.isDark() ? 0x34305a : o.color ?? C.cream, { y: -0.15, ...o });
  };

  /** a message cube with an emoji/text on its front */
  Kit.msg = function (x, k, pos = [0, 0, 0], o = {}) {
    const g = x.group({ x: pos[0], y: pos[1], z: pos[2], parent: o.parent });
    const s = o.s || 0.44;
    const b = x.box(s, s, s, o.color ?? Kit.KC[k] ?? C.white, { parent: g });
    x.box(s + 0.05, s * 0.18, s + 0.05, 0xffffff, { parent: g, y: s / 2 - s * 0.07, opacity: 0.55, outline: false }); // parcel lid
    const l = x.label(o.text ?? Kit.EM[k] ?? String(k), { parent: g, z: s / 2 + 0.02, size: o.ls || 0.3, bg: "none", fg: "#24213a" });
    return { g, b, l, k };
  };

  /** dispose + remove an object */
  Kit.kill = function (obj) {
    if (!obj) return;
    obj.traverse((o) => {
      if (o.geometry) o.geometry.dispose();
      if (o.material) { if (o.material.map) o.material.map.dispose(); o.material.dispose(); }
    });
    if (obj.parent) obj.parent.remove(obj);
  };

  /** a partition drawn as a rail with n slots */
  Kit.rail = function (x, o = {}) {
    const n = o.n || 8, sp = o.sp || 0.6;
    const L = n * sp + 0.2;
    const cx = o.x || 0, cy = o.y || 0, cz = o.z || 0;
    const g = x.group({ x: cx, y: cy, z: cz, parent: o.parent });
    const base = x.box(L, 0.16, 0.78, o.color ?? C.purple, { y: -0.08, parent: g });
    for (let i = 1; i < n; i++) x.box(0.03, 0.05, 0.7, INK, { x: -L / 2 + 0.1 + sp * i, y: 0.01, outline: false, parent: g });
    const lab = o.label ? x.label(o.label, { x: -L / 2 - (o.lw || 0.55), y: 0.15, size: o.ls || 0.32, bg: o.bg || "#e9ddff", parent: g }) : null;
    const r = {
      n, sp, L, cx, cy, cz, g, base, lab, items: [], first: 0,
      slot: (i) => ({ x: r.cx - L / 2 + 0.1 + sp * (i + 0.5), y: r.cy + 0.25, z: r.cz }),
      edge: (i) => r.cx - L / 2 + 0.1 + sp * i,
    };
    return r;
  };
  /** append a message to a rail (drops the oldest when full) */
  Kit.push = async function (x, r, m, o = {}) {
    if (r.items.length >= r.n) {
      const old = r.items.shift();
      r.first++;
      x.fade(old.g, 0, 0.25).then(() => Kit.kill(old.g));
      r.items.forEach((it, i) => x.move(it.g, r.slot(i), 0.25));
      if (o.onShift) o.onShift();
    }
    r.items.push(m);
    await x.move(m.g, r.slot(r.items.length - 1), o.d || 0.55, { arc: o.arc ?? 1 });
    return r.first + r.items.length - 1;
  };
  Kit.clearRail = (r) => { r.items.forEach((it) => it && Kit.kill(it.g)); r.items = []; r.first = 0; };

  /** a little person (producer / consumer / worker) */
  const HAIR = [0x3b2a20, 0x8a5a3b, 0xffc23d, 0x24213a, 0xd2553f];
  let hairN = 0;
  Kit.person = function (x, o = {}) {
    const T = x.T;
    const g = x.group({ x: o.x, y: o.y, z: o.z, s: o.s, ry: o.ry, parent: o.parent });
    const inner = x.group({ parent: g }); // bobs gently; scenes move g
    const col = o.color ?? C.blue;
    [-0.13, 0.13].forEach((fx) => x.box(0.16, 0.1, 0.26, 0x3b3857, { parent: inner, x: fx, y: 0.05, z: 0.04 }));
    const body = x.cyl(0.26, 0.36, 0.8, col, { parent: inner, y: 0.45 });
    x.box(0.5, 0.06, 0.05, 0xffffff, { parent: inner, y: 0.62, z: 0.29, outline: false });
    const arms = [-1, 1].map((sd) => {
      const a = x.group({ parent: inner, x: sd * 0.3, y: 0.78, rz: sd * 0.35 });
      x.cyl(0.07, 0.07, 0.48, col, { parent: a, y: -0.22 });
      x.ball(0.08, C.peach, { parent: a, y: -0.48 });
      return a;
    });
    const head = x.ball(0.27, C.peach, { parent: inner, y: 1.1 });
    x.mesh(new T.SphereGeometry(0.29, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2.3), HAIR[hairN++ % HAIR.length], { parent: head, y: 0.02, rx: -0.25, outline: false });
    [-0.09, 0.09].forEach((ex) => x.ball(0.045, 0x1b1726, { parent: head, x: ex, y: 0.02, z: 0.24 }));
    [-0.16, 0.16].forEach((ex) => x.ball(0.05, 0xff8fa8, { parent: head, x: ex, y: -0.07, z: 0.2 }));
    x.mesh(new T.TorusGeometry(0.07, 0.016, 6, 10, Math.PI), 0x1b1726, { parent: head, y: -0.06, z: 0.25, rz: Math.PI, outline: false });
    const tag = o.tag ? x.label(o.tag, { parent: g, y: 1.8, size: o.ts || 0.32, bg: o.bg || "#fffaf0" }) : null;
    const ph = Math.random() * 6;
    x.tick((dt, t) => {
      inner.position.y = Math.abs(Math.sin(t * 2.2 + ph)) * 0.04;
      arms[0].rotation.x = Math.sin(t * 2.2 + ph) * 0.15;
      arms[1].rotation.x = -Math.sin(t * 2.2 + ph) * 0.15;
    });
    return { g, body, head, tag, arms };
  };

  /** a broker tower */
  Kit.tower = function (x, o = {}) {
    const g = x.group({ x: o.x, y: o.y || 0, z: o.z, parent: o.parent });
    const h = o.h || 2.2, w = o.w || 1.5;
    const col = o.color ?? C.steel;
    const d = w * 0.8;
    x.box(w + 0.22, 0.14, d + 0.22, 0x6b6880, { parent: g, y: 0.07 });
    const body = x.box(w, h - 0.14, d, col, { parent: g, y: 0.14 + (h - 0.14) / 2 });
    [-1, 1].forEach((sd) => x.box(0.08, h - 0.14, 0.08, 0xffffff, { parent: g, x: sd * (w / 2 - 0.02), y: 0.14 + (h - 0.14) / 2, z: d / 2, outline: false }));
    const roof = x.box(w + 0.2, 0.2, d + 0.2, o.roof ?? C.purple, { parent: g, y: h + 0.1 });
    x.box(w * 0.35, 0.22, d * 0.4, 0xc7cbd9, { parent: g, x: -w * 0.18, y: h + 0.31 });
    x.cyl(0.025, 0.025, 0.4, 0x6b6880, { parent: g, x: w * 0.28, y: h + 0.4, outline: false });
    const beacon = x.ball(0.07, C.red, { parent: g, x: w * 0.28, y: h + 0.62 });
    x.box(w * 0.3, 0.38, 0.04, 0x3b3857, { parent: g, y: 0.33, z: d / 2 + 0.01, outline: false });
    // windows: little server lights in two columns
    const lights = [];
    const rows = Math.max(1, Math.floor((h - 0.75) / 0.42));
    for (let i = 0; i < rows; i++) for (const c of [-1, 1]) lights.push(x.box(w * 0.3, 0.16, 0.05, i % 3 === 1 && c > 0 ? C.lime : C.yellow, { parent: g, x: c * w * 0.2, y: 0.78 + i * 0.42, z: d / 2 + 0.01, outline: false }));
    const lab = o.label ? x.label(o.label, { parent: g, y: o.ly ?? h + 0.95, size: o.ls || 0.32, bg: o.bg || "#fffaf0" }) : null;
    const t = { g, body, roof, lights, lab, h, w, col, dead: false, beacon };
    const ph = Math.random() * 6;
    x.tick((dt, tt) => { beacon.visible = !t.dead && Math.sin(tt * 3 + ph) > -0.2; });
    return t;
  };
  Kit.dieTower = (x, t) => { t.dead = true; x.setColor(t.body, 0x6b6880); t.lights.forEach((l) => x.setColor(l, 0x3b3857)); return x.spin(t.g, { z: 0.1 }, 0.3); };
  Kit.reviveTower = (x, t) => { t.dead = false; x.setColor(t.body, t.col); t.lights.forEach((l) => x.setColor(l, C.yellow)); return x.spin(t.g, { z: 0 }, 0.3); };

  /** a ball that flies from a to b; resolves with the ball (caller may Kit.kill it) */
  Kit.fly = async function (x, color, from, to, d = 0.6, arc = 1, r = 0.16) {
    const b = x.ball(r, color, { x: from[0], y: from[1], z: from[2] });
    await x.move(b, { x: to[0], y: to[1], z: to[2] }, d, { arc });
    return b;
  };
  Kit.flyKill = async (x, color, from, to, d, arc, r) => Kit.kill(await Kit.fly(x, color, from, to, d, arc, r));

  Kit.hop = async function (x, obj, h = 0.5) {
    const y = obj.position.y;
    await x.move(obj, { y: y + h }, 0.18, { ease: "out" });
    await x.move(obj, { y }, 0.18, { ease: "in" });
  };
  Kit.shake = async function (x, obj, amt = 0.2) {
    const px = obj.position.x;
    for (let i = 0; i < 3; i++) {
      await x.move(obj, { x: px + amt }, 0.05, { ease: "lin" });
      await x.move(obj, { x: px - amt }, 0.05, { ease: "lin" });
    }
    await x.move(obj, { x: px }, 0.05);
  };
  Kit.pop = async (x, obj, s = 1) => { obj.scale.setScalar(0.01); await x.scaleTo(obj, s, 0.4); };
  Kit.blk = function (x, text, color, pos, size = [1.6, 0.8, 0.6], o = {}) {
    const g = x.group({ x: pos[0], y: pos[1], z: pos[2] || 0, parent: o.parent });
    const b = x.box(size[0], size[1], size[2], color, { parent: g, opacity: o.opacity });
    const l = x.label(text, { size: o.ls || 0.32, z: size[2] / 2 + 0.05, parent: g, bg: o.bg || "none", fg: o.fg || "#24213a" });
    return { g, b, l };
  };
  /** a flag (bookmark) on a pole */
  Kit.flag = function (x, color, o = {}) {
    const g = x.group(o);
    x.cyl(0.03, 0.03, 1.0, INK, { parent: g, y: 0.5, outline: false });
    x.ball(0.06, C.gold, { parent: g, y: 1.03 });
    const f = x.box(0.42, 0.26, 0.04, color, { parent: g, x: 0.21, y: 0.88 });
    return { g, f };
  };

  /* ---------- the log demo (hero + chapter 1) ---------- */
  function logDemo(x, auto) {
    x.cam(0, 5, 13.5, 1);
    x.fit = 13;
    x.sway = 0.1;
    Kit.ground(x, 13.5, 6);
    const rail = Kit.rail(x, { n: 9, sp: 0.66, x: 0.3, y: 0.55, label: "orders", lw: 0.8 });
    const prod = Kit.person(x, { x: -5.6, z: 0.8, color: C.pink, tag: "✍️ producer", bg: "#ffc8df" });
    const readers = [];
    const flagX = (rd) => rail.edge(Math.min(rd.idx, rail.items.length));
    const placeFlag = (rd, now) => {
      const p = { x: flagX(rd), y: 0.5, z: rd.fz };
      if (now) rd.flag.g.position.set(p.x, p.y, p.z); else x.move(rd.flag.g, p, 0.3);
    };
    const mkReader = (name, color, bg, z, fz, speed) => {
      const p = Kit.person(x, { x: 5.7, z, color, tag: name, bg, s: 0.85 });
      const flag = Kit.flag(x, color);
      const rd = { p, flag, idx: 0, fz, speed, acc: 0, busy: false, name };
      readers.push(rd);
      placeFlag(rd, true);
      return rd;
    };
    mkReader("👩‍🍳 kitchen", C.green, "#c4f4d3", -1.3, -0.45, 1.1);
    mkReader("📊 analytics", C.teal, "#bff3f1", 1.5, 0.45, 0.55);
    const onShift = () => readers.forEach((rd) => { rd.idx = Math.max(0, rd.idx - 1); placeFlag(rd); });
    const write = async (k = Kit.rk()) => {
      await Kit.hop(x, prod.g, 0.3);
      const m = Kit.msg(x, k, [-5.2, 1.4, 0.6]);
      const off = await Kit.push(x, rail, m, { onShift });
      readers.forEach((rd) => placeFlag(rd));
      return off;
    };
    const read = async (rd) => {
      if (rd.busy || rd.idx >= rail.items.length) return false;
      rd.busy = true;
      const it = rail.items[rd.idx];
      const s = rail.slot(rd.idx);
      rd.idx++;
      placeFlag(rd);
      const pp = rd.p.g.position;
      await Kit.flyKill(x, Kit.KC[it.k] || C.white, [s.x, s.y + 0.4, s.z], [pp.x, 1.2, pp.z], 0.5, 0.8, 0.14);
      Kit.hop(x, rd.p.g, 0.2);
      rd.busy = false;
      return true;
    };
    ["pizza", "burger", "taco", "pizza"].forEach((k) => { const m = Kit.msg(x, k, [0, 0, 0]); rail.items.push(m); const s = rail.slot(rail.items.length - 1); m.g.position.set(s.x, s.y, s.z); });
    readers[0].idx = 2; readers[1].idx = 1;
    readers.forEach((rd) => placeFlag(rd, true));
    return { rail, prod, readers, write, read, mkReader, placeFlag };
  }

  /* ================= HERO ================= */
  R("hero", (x) => {
    const d = logDemo(x, true);
    let acc = 0, paused = false;
    x.tick((dt) => {
      acc += dt;
      if (acc > 1.8) { acc = 0; d.write(); }
      d.readers.forEach((rd) => {
        if (rd.paused) return;
        rd.acc += dt * rd.speed;
        if (rd.acc > 1.2) { rd.acc = 0; d.read(rd); }
      });
    });
    x.caption("The <b>producer</b> writes events at the end of the log. Each reader keeps its own <b>bookmark</b> 🚩 and reads at its own speed.");
    x.btn("📨 Burst!", async () => {
      x.caption("📨 A burst of orders: Kafka just appends them. Readers catch up when they can.");
      for (let i = 0; i < 4; i++) { d.write(); await x.wait(260); }
    }, "pink");
    x.btn("⏸ Pause kitchen", async (b) => {
      const k = d.readers[0];
      k.paused = !k.paused;
      b.innerHTML = k.paused ? "▶ Resume kitchen" : "⏸ Pause kitchen";
      x.caption(k.paused ? "⏸ The kitchen stopped. Its bookmark stays put; the events wait safely. That gap is called <b>lag</b>." : "▶ The kitchen is back and catches up from its bookmark. Nothing was lost.");
    }, "orange");
    const add = x.btn("➕ New reader", async () => {
      if (d.readers.length >= 3) { x.caption("Three readers is plenty for this little demo 🙂"); return; }
      const rd = d.mkReader("⭐ loyalty", C.yellow, "#fff0a0", 0.2, 0, 2.2);
      rd.idx = 0;
      d.placeFlag(rd, true);
      x.caption("➕ A brand-new reader starts at the <b>oldest</b> event and reads everything, without the producer noticing.");
    }, "blue");
  });

  /* ================= 1. What is Kafka ================= */
  R("whatis", (x) => {
    const d = logDemo(x, false);
    x.caption("Press the buttons: <b>write</b> events, then let each reader <b>read</b>. Watch the bookmarks 🚩.");
    x.btn("✍️ Write an event", async () => {
      const k = Kit.rk();
      const off = await d.write(k);
      x.caption(`✍️ ${Kit.EM[k]} appended at the end, offset <b>${off}</b>. Nothing before it changed.`);
    }, "pink");
    x.btn("👩‍🍳 Kitchen reads", async () => {
      const ok = await d.read(d.readers[0]);
      x.caption(ok ? "👩‍🍳 The kitchen read one event and moved its bookmark. The event is <b>still in the log</b>." : "👩‍🍳 The kitchen is up to date: nothing new to read.");
    }, "green");
    x.btn("📊 Analytics reads", async () => {
      const ok = await d.read(d.readers[1]);
      x.caption(ok ? "📊 Analytics reads at its own pace, with its own bookmark." : "📊 Analytics is up to date.");
    }, "teal");
  });

  /* ================= 2. Spaghetti vs hub ================= */
  R("spaghetti", (x) => {
    x.cam(0, 6.5, 12.5, 0.6);
    x.fit = 12;
    Kit.ground(x, 12, 7.5);
    const P = [], Q = [];
    ["🌐 web", "📱 app", "💳 pay", "📦 stock"].forEach((t, i) => P.push(Kit.blk(x, t, C.pink, [-4.6, 0.45, -2.4 + i * 1.6], [1.6, 0.9, 0.9], { ls: 0.3 })));
    ["🔍 search", "✉️ email", "📊 stats", "🕵️ fraud"].forEach((t, i) => Q.push(Kit.blk(x, t, C.sky, [4.6, 0.45, -2.4 + i * 1.6], [1.6, 0.9, 0.9], { ls: 0.3 })));
    let wires = x.group({});
    let hub = null;
    const clear = () => { Kit.kill(wires); wires = x.group({}); if (hub) { Kit.kill(hub.g); hub = null; } };
    const spaghetti = () => {
      clear();
      P.forEach((p) => Q.forEach((q) => {
        const a = p.g.position, b = q.g.position;
        x.tube([[a.x + 0.8, 0.5, a.z], [0, 0.9 + Math.random() * 0.8, (a.z + b.z) / 2 + (Math.random() - 0.5)], [b.x - 0.8, 0.5, b.z]], 0.04, C.red, { parent: wires });
      }));
    };
    const withHub = () => {
      clear();
      hub = Kit.blk(x, "📔 Kafka", C.yellow, [0, 0.7, 0], [1.8, 1.4, 1.6], { ls: 0.42 });
      Kit.pop(x, hub.g);
      [...P, ...Q].forEach((p) => {
        const a = p.g.position;
        x.tube([[a.x + (a.x < 0 ? 0.8 : -0.8), 0.5, a.z], [a.x * 0.5, 0.6, a.z * 0.5], [a.x < 0 ? -0.9 : 0.9, 0.7, 0]], 0.05, C.green, { parent: wires });
      });
    };
    let mode = "spag";
    spaghetti();
    x.caption("😵 <b>Point-to-point</b>: 4 producers × 4 consumers = <b>16</b> custom pipes.");
    x.btn("😵 Point-to-point", async () => { mode = "spag"; spaghetti(); x.caption("😵 Every producer wired to every consumer: <b>16</b> pipes to build, secure and fix."); }, "orange");
    x.btn("😌 With Kafka", async () => { mode = "hub"; withHub(); x.caption("😌 Everyone connects <b>once</b> to Kafka: 4 + 4 = <b>8</b> connections. New systems just plug in."); }, "green");
    x.btn("📨 Send data", async () => {
      const src = P[Math.floor(Math.random() * 4)].g.position;
      if (mode === "hub") {
        x.caption("📨 One write to Kafka… and every consumer reads it on its own.");
        await Kit.flyKill(x, C.pink, [src.x + 0.8, 0.6, src.z], [-0.9, 0.8, 0], 0.5, 0.6);
        await Promise.all(Q.map((q) => Kit.flyKill(x, C.yellow, [0.9, 0.8, 0], [q.g.position.x - 0.8, 0.6, q.g.position.z], 0.5, 0.6)));
      } else {
        x.caption("📨 The producer must send to <b>each</b> consumer itself, in its own format…");
        await Promise.all(Q.map((q, i) => Kit.flyKill(x, C.pink, [src.x + 0.8, 0.6, src.z], [q.g.position.x - 0.8, 0.6, q.g.position.z], 0.6 + i * 0.12, 1.2)));
      }
    }, "pink");
  });

  /* ================= 3. Envelope ================= */
  R("envelope", (x) => {
    x.cam(0, 4.2, 10.5, 1.2);
    x.fit = 9.5;
    x.floor(4.6, C.cream);
    const env = x.group({ y: 0.9 });
    const body = x.box(2.8, 1.8, 0.3, 0xfff3d6, { parent: env });
    const flapPivot = x.group({ parent: env, y: 0.9, z: 0.16 });
    const flap = x.mesh(new x.T.ConeGeometry(1.55, 1.0, 4, 1), 0xffe0a6, { parent: flapPivot, y: -0.5, rz: Math.PI, outline: true });
    flap.scale.set(1.28, 1, 0.12);
    flap.rotation.y = Math.PI / 4;
    const seal = x.ball(0.22, C.red, { parent: env, z: 0.2, y: 0.05 });
    const cards = [
      ["🔑 key: order-42", C.yellow, "#fff0a0", [-2.6, 2.9]],
      ["📦 value: {pizza, L}", C.green, "#c4f4d3", [2.6, 2.9]],
      ["⏰ 19:02:11", C.sky, "#c6ddff", [-2.6, 1.6]],
      ["🏷️ source=checkout", C.pink, "#ffc8df", [2.6, 1.6]],
    ].map(([t, c, bg, p]) => {
      const g = x.group({ y: 0.9 });
      x.box(2.3, 0.7, 0.08, c, { parent: g });
      x.label(t, { parent: g, z: 0.08, size: 0.3, bg: "none", fg: "#24213a" });
      g.visible = false;
      return { g, p };
    });
    let open = false;
    const openIt = async () => {
      if (open) return;
      open = true;
      x.caption("✉️ An event has 4 parts: <b>key</b> (who it's about), <b>value</b> (what happened), <b>timestamp</b>, and <b>headers</b>.");
      await x.spin(flapPivot, { x: -2.6 }, 0.5);
      for (const c of cards) {
        c.g.visible = true;
        c.g.position.set(0, 1.2, 0);
        x.move(c.g, { x: c.p[0], y: c.p[1], z: 0.4 }, 0.6, { arc: 0.8 });
        await x.wait(180);
      }
    };
    const closeIt = async () => {
      for (const c of cards) x.move(c.g, { x: 0, y: 1.2, z: 0 }, 0.4);
      await x.wait(420);
      cards.forEach((c) => (c.g.visible = false));
      await x.spin(flapPivot, { x: 0 }, 0.4);
      open = false;
    };
    x.tick((dt, t) => { seal.scale.setScalar(1 + Math.sin(t * 3) * 0.06); });
    x.caption("This envelope is one <b>event</b>. Tap it, or press ✉️ Open.");
    x.click(env, () => x.run(openIt));
    x.btn("✉️ Open", openIt, "pink");
    x.btn("📨 Send to Kafka", async () => {
      if (open) await closeIt();
      x.caption("📨 Off it goes to the topic <b>orders</b>. Kafka stores the bytes and gives it an <b>offset</b>. It will never be changed.");
      await x.move(env, { x: 0, y: 3.2, z: -3 }, 0.7, { arc: 1 });
      await x.scaleTo(env, 0.01, 0.3);
      env.position.set(0, 0.9, 0);
      await x.scaleTo(env, 1, 0.5);
      x.caption("A new event is a <b>new</b> envelope: \"cancelled\" is another event, not an edit of this one.");
    }, "purple");
  });

  /* ================= 4. Kafka town (big picture) ================= */
  R("town", (x) => {
    x.cam(0, 7, 14, 1.2);
    x.fit = 14;
    Kit.ground(x, 14.5, 8);
    const colors = [C.yellow, C.lime, C.sky];
    const towers = [-3, 0, 3].map((tx, i) => Kit.tower(x, { x: tx, z: -1.2, h: 2.4, label: `🖥️ broker ${i + 1}` }));
    // 3 partitions × 3 replicas; leader of Pi on broker i
    const slabs = towers.map((t, b) => [0, 1, 2].map((p) => {
      const s = x.box(1.2, 0.36, 0.5, colors[p], { x: t.g.position.x, y: 0.55 + p * 0.6, z: -0.38 });
      return s;
    }));
    const lead = [0, 1, 2];
    const stars = [0, 1, 2].map((p) => x.label("⭐", { x: towers[p].g.position.x + 0.85, y: 0.6 + p * 0.6, z: -0.3, size: 0.42, bg: "none" }));
    const ctrl = x.group({ x: 0, y: 3.2, z: -3.2 });
    x.cyl(1.3, 1.3, 0.2, C.purple, { parent: ctrl });
    x.label("🏛️ KRaft controllers", { parent: ctrl, y: 0.55, size: 0.32, bg: "#e2d0ff" });
    const prod = Kit.person(x, { x: -6, z: 2, color: C.pink, tag: "✍️ producer", bg: "#ffc8df", s: 0.9 });
    const cons = [Kit.person(x, { x: 5.2, z: 1.6, color: C.green, tag: "👷 #1", bg: "#c4f4d3", s: 0.8 }), Kit.person(x, { x: 6.4, z: 2.4, color: C.green, tag: "👷 #2", bg: "#c4f4d3", s: 0.8 })];
    const placeStars = () => stars.forEach((s, p) => x.move(s, { x: towers[lead[p]].g.position.x + 0.85, y: 0.6 + p * 0.6 }, 0.4));
    x.caption("3 brokers, topic <b>orders</b> with 3 partitions (colours), each copied 3 times. ⭐ = leader.");
    x.btn("📨 Produce", async () => {
      const p = Math.floor(Math.random() * 3);
      const L = towers[lead[p]];
      x.caption(`📨 Key hashed → partition <b>P${p}</b>. Sent straight to its leader on <b>broker ${lead[p] + 1}</b>, then followers copy it.`);
      await Kit.flyKill(x, colors[p], [-5.8, 1.6, 2], [L.g.position.x, 0.75 + p * 0.6, -0.2], 0.7, 1.4, 0.2);
      Kit.hop(x, slabs[lead[p]][p], 0.15);
      await Promise.all(towers.map((t, b) => (b === lead[p] || t.dead ? null : Kit.flyKill(x, colors[p], [L.g.position.x, 0.8 + p * 0.6, -0.2], [t.g.position.x, 0.8 + p * 0.6, -0.2], 0.5, 0.7, 0.14))));
      x.caption("✅ Enough copies exist → the leader sends an <b>ack</b> to the producer.");
    }, "pink");
    x.btn("📖 Consume", async () => {
      x.caption("📖 Each consumer in the group <b>pulls</b> from the leaders of its own partitions.");
      await Promise.all([0, 1, 2].map((p) => {
        const c = cons[p === 2 ? 1 : 0];
        const L = towers[lead[p]];
        return Kit.flyKill(x, colors[p], [L.g.position.x, 0.8 + p * 0.6, -0.2], [c.g.position.x, 1.2, c.g.position.z], 0.7, 1.2, 0.15);
      }));
    }, "green");
    x.btn("💥 Kill broker 1", async (b) => {
      const t = towers[0];
      if (t.dead) {
        await Kit.reviveTower(x, t);
        b.innerHTML = "💥 Kill broker 1";
        x.caption("🔁 Broker 1 is back as a follower and catches up. (Later, preferred-leader election gives it P0 back.)");
        return;
      }
      await Kit.dieTower(x, t);
      x.caption("💥 Broker 1 died! The <b>controller</b> notices and picks a new leader for P0 from the in-sync copies…");
      await Kit.hop(x, ctrl, 0.3);
      lead[0] = 1;
      placeStars();
      await x.wait(500);
      x.caption("⭐ P0 is now led by broker 2. Clients refresh their metadata and carry on. <b>No data lost.</b>");
      b.innerHTML = "🔁 Revive broker 1";
    }, "orange");
  });

  /* ================= 5. Lanes: key → partition ================= */
  R("lanes", (x) => {
    x.cam(0, 6.2, 12, 0.6);
    x.fit = 12;
    Kit.ground(x, 12, 7.5);
    let n = 3;
    const rails = [];
    const laneZ = (i, total) => (i - (total - 1) / 2) * 1.35;
    const mkRail = (i, total) => Kit.rail(x, { n: 7, sp: 0.62, x: 1.6, y: 0.4, z: laneZ(i, total), label: `P${i}`, lw: 0.55, color: i === 3 ? C.green : C.purple });
    for (let i = 0; i < n; i++) rails.push(mkRail(i, n));
    const hopper = x.group({ x: -3.6, y: 0.9 });
    x.cone(0.9, 1.3, C.orange, { parent: hopper, rx: Math.PI, y: 0.4 });
    x.label("🔀 hash(key) % N", { parent: hopper, y: 1.5, size: 0.3, bg: "#ffd7b3" });
    const relayout = async () => {
      await Promise.all(rails.map((r, i) => {
        const z = laneZ(i, rails.length);
        r.cz = z;
        return Promise.all([r.g, ...r.items.map((it) => it.g)].map((o) => x.move(o, { z }, 0.4)));
      }));
    };
    const send = async (k) => {
      const p = k ? KF.hashKey(k, rails.length) : Math.floor(Math.random() * rails.length);
      const r = rails[p];
      const m = Kit.msg(x, k || "null", [-3.6, 2.4, 0]);
      x.caption(k ? `key <b>"${k}"</b> → hash % ${rails.length} = <b>P${p}</b>. Same key → same lane, always.` : `No key → the sticky partitioner picks a lane: <b>P${p}</b> this time.`);
      await x.move(m.g, { y: 0.9 }, 0.25);
      if (r.items.length >= r.n) { Kit.clearRail(r); }
      await Kit.push(x, r, m, { d: 0.6, arc: 0.8 });
    };
    x.caption("Press a food to send an order with that <b>key</b>. Watch which lane (partition) it lands in.");
    ["pizza", "burger", "taco", "sushi"].forEach((k) => x.btn(`${Kit.EM[k]}`, () => send(k), "ghost"));
    x.btn("✉️ no key", () => send(null), "ghost");
    x.btn("➕ Partition", async (b) => {
      if (rails.length >= 4) { x.caption("🚫 You can add partitions, but never remove them. Four is enough for this demo."); return; }
      rails.push(mkRail(3, 4));
      await relayout();
      x.caption("➕ Now 4 partitions: <b>hash % 4</b> gives different answers than hash % 3, so some keys move to a new lane. Old messages stay where they were.");
      b.disabled = true;
    }, "green");
  });

  /* ================= 6. Notebook of segments ================= */
  R("notebook", (x) => {
    x.cam(0, 5.4, 11, 0.8);
    x.fit = 11;
    Kit.ground(x, 12, 6);
    const segs = [];
    let nextOff = 0;
    const mkSeg = (i, base) => {
      const g = x.group({ x: -3.6 + i * 2.5, y: 0.1 });
      const book = x.box(2.1, 0.25, 2.6, C.white, { parent: g, y: 0.12 });
      const spine = x.box(0.18, 0.3, 2.6, C.purple, { parent: g, x: -1.05, y: 0.15 });
      const lab = x.label(`${String(base).padStart(5, "0")}.log`, { parent: g, y: 1.4, z: -1, size: 0.3, bg: "#e2d0ff" });
      const s = { g, book, lab, lines: [], base, active: true };
      segs.push(s);
      return s;
    };
    const setActive = () => segs.forEach((s, i) => { s.active = i === segs.length - 1; x.setColor(s.book, s.active ? C.yellow : C.white); });
    const append = async () => {
      let s = segs[segs.length - 1];
      if (s.lines.length >= 4) {
        if (segs.length >= 4) { x.caption("📚 Notebook shelf full. Try 🗑️ Retention first."); return; }
        s = mkSeg(segs.length, nextOff);
        await Kit.pop(x, s.g);
        setActive();
        x.caption(`📕 The active segment was full, so Kafka <b>rolled</b> a new one starting at offset ${nextOff}. Older segments are now read-only.`);
      }
      const k = Kit.rk();
      const m = Kit.msg(x, k, [s.g.position.x, 2.4, 0], { s: 0.34, text: String(nextOff), ls: 0.24 });
      await x.move(m.g, { x: s.g.position.x + 0.2, y: 0.45, z: -0.85 + s.lines.length * 0.55 }, 0.5, { arc: 0.6 });
      s.lines.push(m);
      if (!/rolled/.test(x.stage.capEl.innerHTML)) x.caption(`✍️ Offset <b>${nextOff}</b> appended to the <b>active segment</b> (yellow).`);
      nextOff++;
    };
    const s0 = mkSeg(0, 0);
    setActive();
    x.caption("A partition is a folder of <b>segment</b> files. Only the newest (yellow) is written to.");
    x.btn("✍️ Append", append, "pink");
    x.btn("✍️×4", async () => { for (let i = 0; i < 4; i++) await append(); }, "orange");
    x.btn("🗑️ Retention", async () => {
      if (segs.length < 2) { x.caption("🗑️ Retention never deletes the <b>active</b> segment. Append more first."); return; }
      const old = segs.shift();
      x.caption(`🗑️ The oldest segment (offsets ${old.base}…) is past retention: the <b>whole file</b> is deleted at once. Cheap!`);
      await x.move(old.g, { y: -2, z: 3 }, 0.6, { arc: 1.5 });
      Kit.kill(old.g);
      await Promise.all(segs.map((s, i) => x.move(s.g, { x: -3.6 + i * 2.5 }, 0.4)));
      setActive();
    }, "blue");
  });

  /* ================= 7. Brokers ================= */
  R("brokers", (x) => {
    x.cam(0, 6, 13, 1.2);
    x.fit = 13;
    Kit.ground(x, 13.5, 7);
    const pal = [C.yellow, C.lime, C.sky, C.pink, C.orange, C.purple];
    const towers = [-3.6, -0.6, 2.4].map((tx, i) => Kit.tower(x, { x: tx, z: -0.8, label: `🖥️ broker ${i + 1}`, h: 2, ly: 3.75 }));
    const cubes = [];
    const place = (c, b, slot) => ({ x: towers[b].g.position.x - 0.45 + (slot % 3) * 0.45, y: 2.45 + Math.floor(slot / 3) * 0.45, z: -0.8 });
    const owner = [0, 1, 2, 0, 1, 2];
    const slots = [0, 0, 0, 0, 0, 0];
    const count = [0, 0, 0, 0];
    owner.forEach((b, p) => {
      const c = Kit.msg(x, p, [0, 0, 0], { color: pal[p], text: "P" + p, s: 0.4, ls: 0.24 });
      slots[p] = count[b]++;
      const pos = place(c, b, slots[p]);
      c.g.position.set(pos.x, pos.y, pos.z);
      cubes.push(c);
    });
    const client = Kit.person(x, { x: -5.8, z: 2.2, color: C.blue, tag: "📱 client", bg: "#c6ddff", s: 0.9 });
    towers.forEach((t, i) => x.click(t.g, () => x.caption(`🖥️ Broker ${i + 1} leads: <b>${owner.map((b, p) => (b === i ? "P" + p : null)).filter(Boolean).join(", ") || "nothing yet"}</b>.`)));
    x.caption("Partition leaders (cubes) are spread over the brokers. Tap a broker.");
    x.btn("📞 Find P4's leader", async () => {
      x.caption("① The client asks <b>any</b> bootstrap broker for metadata…");
      await Kit.flyKill(x, C.blue, [-5.6, 1.2, 2.2], [towers[0].g.position.x, 1.2, -0.3], 0.6, 1);
      x.caption("② …gets the map back: \"P4 is led by broker " + (owner[4] + 1) + "\"…");
      await Kit.flyKill(x, C.yellow, [towers[0].g.position.x, 1.2, -0.3], [-5.6, 1.2, 2.2], 0.6, 1);
      const T = towers[owner[4]];
      x.caption(`③ …and talks <b>directly</b> to broker ${owner[4] + 1}. No middleman.`);
      await Kit.flyKill(x, C.orange, [-5.6, 1.2, 2.2], [T.g.position.x, 1.2, -0.3], 0.7, 1.4);
    }, "blue");
    const add = x.btn("➕ Add broker 4", async (b) => {
      const t = Kit.tower(x, { x: 5.4, z: -0.8, label: "🖥️ broker 4", h: 2, color: C.mint, ly: 3.75 });
      towers.push(t);
      await Kit.pop(x, t.g);
      x.click(t.g, () => x.caption(`🖥️ Broker 4 leads: <b>${owner.map((o, p) => (o === 3 ? "P" + p : null)).filter(Boolean).join(", ") || "nothing yet"}</b>.`));
      x.caption("➕ Broker 4 joined… but it's <b>empty</b>. Existing partitions don't move by themselves. Press ⚖️ Reassign.");
      b.disabled = true;
    }, "green");
    x.btn("⚖️ Reassign", async () => {
      if (towers.length < 4) { x.caption("Add broker 4 first."); return; }
      if (owner[3] === 3) { x.caption("Already balanced 🙂"); return; }
      x.caption("⚖️ <code>kafka-reassign-partitions</code> (or Cruise Control) copies P3 and P4 to broker 4, throttled so real traffic isn't hurt.");
      [[3, 0], [4, 1]].forEach(([p, s]) => { owner[p] = 3; const pos = place(cubes[p], 3, s); x.move(cubes[p].g, pos, 0.9, { arc: 1.5 }); });
      await x.wait(1000);
      x.caption("✅ Load is now spread over 4 brokers.");
    }, "orange");
  });

  /* ================= 8. Replication ================= */
  R("replicas", (x) => {
    x.cam(0, 6, 12.5, 1.2);
    x.fit = 12.5;
    Kit.ground(x, 13, 7);
    const towers = [-3.5, 0, 3.5].map((tx, i) => Kit.tower(x, { x: tx, z: -1, label: `broker ${i + 1}`, h: 1.6 }));
    const logs = towers.map((t) => ({ items: [], x: t.g.position.x }));
    let leader = 0;
    const isr = [true, true, true];
    const star = x.label("⭐ leader", { x: towers[0].g.position.x, y: 3.1, z: -1, size: 0.34, bg: "#fff0a0" });
    const isrLab = towers.map((t) => x.label("in sync ✅", { x: t.g.position.x, y: 0.3, z: 0.6, size: 0.26, bg: "#c4f4d3" }));
    const prod = Kit.person(x, { x: -5.8, z: 2.2, color: C.pink, tag: "✍️ acks=all", bg: "#ffc8df", s: 0.85 });
    const cell = (b, i) => ({ x: logs[b].x - 0.5 + (i % 3) * 0.5, y: 1.95 + Math.floor(i / 3) * 0.5, z: -0.5 });
    const addTo = async (b, k, from) => {
      const m = Kit.msg(x, k, from, { s: 0.38, ls: 0.24 });
      const i = logs[b].items.length;
      if (i >= 6) { logs[b].items.forEach((it) => Kit.kill(it.g)); logs[b].items = []; }
      logs[b].items.push(m);
      await x.move(m.g, cell(b, logs[b].items.length - 1), 0.5, { arc: 0.8 });
    };
    const paintISR = () => isrLab.forEach((l, i) => { const dead = towers[i].dead; l.setText(dead ? "dead 💀" : isr[i] ? "in sync ✅" : "lagging 🐢"); l.setColors(dead ? "#ffc9cc" : isr[i] ? "#c4f4d3" : "#ffd7b3", "#24213a"); });
    x.caption("Every partition is stored on 3 brokers. The ⭐ leader takes writes; followers copy it.");
    x.btn("✍️ Write", async () => {
      const k = Kit.rk();
      const L = logs[leader];
      x.caption("✍️ The producer writes to the <b>leader</b>…");
      await addTo(leader, k, [-5.6, 1.3, 2.2]);
      const followers = [0, 1, 2].filter((b) => b !== leader && !towers[b].dead && isr[b]);
      x.caption("📠 …in-sync followers fetch and copy it…");
      await Promise.all(followers.map((b) => addTo(b, k, [L.x, 2.2, -0.5])));
      const n = followers.length + 1;
      if (n < 2) { x.caption(`❌ Only ${n} in-sync copy < <b>min.insync.replicas=2</b>. The write is <b>rejected</b> (NotEnoughReplicas). Safety first!`); Kit.shake(x, prod.g); return; }
      await Kit.flyKill(x, C.green, [L.x, 2.4, -0.5], [-5.6, 1.4, 2.2], 0.6, 1);
      x.caption(`✅ ${n} in-sync copies → high watermark moves → <b>ack</b> sent to the producer.`);
    }, "pink");
    x.btn("🐢 Slow follower", async () => {
      const b = [0, 1, 2].find((i) => i !== leader && !towers[i].dead && isr[i]);
      if (b === undefined) { x.caption("No healthy follower left to slow down."); return; }
      isr[b] = false; paintISR();
      x.caption(`🐢 Broker ${b + 1} fell behind for more than 30 s (<code>replica.lag.time.max.ms</code>): it's removed from the <b>ISR</b>. Writes now only wait for the others.`);
    }, "orange");
    x.btn("💥 Kill leader", async () => {
      const old = leader;
      await Kit.dieTower(x, towers[old]);
      paintISR();
      const next = [0, 1, 2].find((i) => i !== old && !towers[i].dead && isr[i]);
      if (next === undefined) { x.caption("💀 No in-sync replica is left. With unclean election off, the partition stays <b>offline</b> rather than lose data."); return; }
      leader = next;
      await x.move(star, { x: towers[next].g.position.x }, 0.6, { arc: 0.8 });
      x.caption(`⭐ The controller made <b>broker ${next + 1}</b> leader: it was in sync, so no acknowledged write is lost.`);
    }, "red");
    x.btn("🔁 Reset", async () => {
      towers.forEach((t) => t.dead && Kit.reviveTower(x, t));
      [0, 1, 2].forEach((i) => (isr[i] = true));
      leader = 0;
      x.move(star, { x: towers[0].g.position.x }, 0.4);
      logs.forEach((l) => { l.items.forEach((it) => Kit.kill(it.g)); l.items = []; });
      paintISR();
      x.caption("🔁 All three brokers healthy and in sync.");
    }, "ghost");
  });

  /* ================= 9. KRaft council ================= */
  R("kraft", (x) => {
    x.cam(0, 6.5, 11, 0.8);
    x.fit = 10.5;
    x.floor(5.2, C.cream);
    x.cyl(1.7, 1.7, 0.6, C.wood, { y: 0.3 });
    const book = x.box(1.2, 0.2, 0.9, C.purple, { y: 0.7 });
    x.label("📒 __cluster_metadata", { y: 1.25, size: 0.28, bg: "#e2d0ff" });
    const ctrls = [0, 1, 2].map((i) => {
      const a = (i / 3) * Math.PI * 2 + Math.PI / 2;
      return Kit.person(x, { x: Math.cos(a) * 2.6, z: Math.sin(a) * 2.6, color: C.purple, tag: `controller ${i + 1}`, bg: "#e2d0ff", s: 0.9 });
    });
    ctrls.forEach((c) => c.g.lookAt(0, 0, 0));
    const brokers = [-4, 4].map((bx, i) => Kit.tower(x, { x: bx, z: -2.6, h: 1.2, w: 1, label: `broker ${i + 1}`, ls: 0.26 }));
    let leader = 0;
    const alive = [true, true, true];
    const crown = x.label("👑", { size: 0.6, bg: "none" });
    const putCrown = () => { const p = ctrls[leader].g.position; return x.move(crown, { x: p.x, y: 2.4, z: p.z }, 0.5, { arc: 0.6 }); };
    crown.position.set(ctrls[0].g.position.x, 2.4, ctrls[0].g.position.z);
    x.tick((dt, t) => { crown.position.y = 2.4 + Math.sin(t * 2) * 0.08; });
    x.caption("Three <b>controllers</b> keep the cluster's metadata in a shared log, agreeing by <b>majority</b> (Raft). 👑 = active controller.");
    x.btn("📝 Metadata change", async () => {
      const L = ctrls[leader].g.position;
      x.caption("📝 \"Create topic <b>orders</b>\": the active controller appends it to the metadata log…");
      await Kit.flyKill(x, C.yellow, [L.x, 1.2, L.z], [0, 0.9, 0], 0.5, 0.6);
      const others = [0, 1, 2].filter((i) => i !== leader && alive[i]);
      await Promise.all(others.map((i) => Kit.flyKill(x, C.yellow, [0, 0.9, 0], [ctrls[i].g.position.x, 1.2, ctrls[i].g.position.z], 0.5, 0.6)));
      const votes = others.length + 1;
      if (votes < 2) { x.caption("❌ Only 1 of 3 controllers alive: no majority, so <b>no metadata changes</b> are possible until another one returns. (Brokers keep serving data.)"); return; }
      x.caption(`✅ ${votes} of 3 controllers have it: a <b>majority</b>. Committed! Brokers now pull the change…`);
      await Promise.all(brokers.map((b) => Kit.flyKill(x, C.purple, [0, 0.9, 0], [b.g.position.x, 1.4, b.g.position.z], 0.7, 1)));
    }, "purple");
    x.btn("💥 Active controller fails", async () => {
      if (alive.filter(Boolean).length <= 1) { x.caption("Only one controller left. Press 🔁 Reset."); return; }
      const dead = leader;
      alive[dead] = false;
      await x.spin(ctrls[dead].g, { x: -1.3 }, 0.4);
      x.setColor(ctrls[dead].body, 0x6b6880);
      x.caption("💥 The active controller is gone. The others notice missed heartbeats and hold an <b>election</b>…");
      await x.wait(700);
      leader = [0, 1, 2].find((i) => alive[i]);
      await putCrown();
      x.caption(`👑 Controller ${leader + 1} won. It already had the whole metadata log in memory, so failover is almost instant.`);
    }, "red");
    x.btn("🔁 Reset", async () => {
      [0, 1, 2].forEach((i) => { if (!alive[i]) { alive[i] = true; x.setColor(ctrls[i].body, C.purple); x.spin(ctrls[i].g, { x: 0 }, 0.3); } });
      x.caption("🔁 All three controllers back.");
    }, "ghost");
  });
})();
