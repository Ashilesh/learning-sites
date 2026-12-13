/* =========================================================
   3D scenes (3/4): part 5 (NoSQL + Postgres, MongoDB, Aerospike, ScyllaDB) and part 6 (the zoo)
   Builders live at the top of scenes-1.js; the mascots below are used by scenes-4 too.
   ========================================================= */
(function () {
  const C = Kit.C;
  const R = Kit.register;
  const INK = 0x24213a;

  /* ---------- mascots ---------- */
  Kit.elephant = function (x, o = {}) {
    const g = x.group({ x: o.x, y: o.y, z: o.z, s: o.s, ry: o.ry, parent: o.parent });
    const c = o.color ?? 0x5b8fd6;
    const body = x.ball(0.95, c, { parent: g, y: 1.25 }); body.scale.set(1.1, 0.95, 1.1);
    [[-0.5, 0.45], [0.5, 0.45], [-0.5, -0.45], [0.5, -0.45]].forEach(([a, b]) => x.cyl(0.24, 0.27, 0.7, c, { parent: g, x: a, y: 0.35, z: b }));
    const head = x.group({ parent: g, y: 1.85, z: 0.95 });
    x.ball(0.62, c, { parent: head });
    const ears = [-1, 1].map((s) => { const e = x.group({ parent: head, x: s * 0.5, y: 0.08 }); const b = x.ball(0.55, 0x7fabe6, { parent: e, x: s * 0.35 }); b.scale.set(0.95, 1.1, 0.2); return e; });
    [-0.22, 0.22].forEach((a) => { x.ball(0.1, 0xffffff, { parent: head, x: a, y: 0.14, z: 0.52 }); x.ball(0.055, 0x1b1726, { parent: head, x: a, y: 0.14, z: 0.6 }); });
    const trunk = x.group({ parent: head, y: -0.08, z: 0.5 });
    x.tube([[0, 0, 0], [0, -0.3, 0.3], [0, -0.75, 0.38], [0, -0.95, 0.62], [0, -0.8, 0.8]], 0.15, c, { parent: trunk });
    [-0.2, 0.2].forEach((a) => x.cone(0.06, 0.35, 0xfffaf0, { parent: head, x: a, y: -0.42, z: 0.5, rx: 2.4, outline: false }));
    x.tick((dt, t) => { ears[0].rotation.y = Math.sin(t * 2) * 0.25; ears[1].rotation.y = -Math.sin(t * 2) * 0.25; trunk.rotation.x = Math.sin(t * 1.3) * 0.1; });
    return { g, head, trunk };
  };
  Kit.rocket = function (x, o = {}) {
    const g = x.group({ x: o.x, y: o.y, z: o.z, s: o.s, parent: o.parent });
    x.cyl(0.3, 0.3, 0.9, 0xfffaf0, { parent: g, y: 0.6 });
    x.cone(0.3, 0.5, C.red, { parent: g, y: 1.3 });
    x.ball(0.13, C.sky, { parent: g, y: 0.75, z: 0.24 });
    for (let i = 0; i < 3; i++) { const a = (i / 3) * Math.PI * 2 + 0.5; x.box(0.06, 0.4, 0.3, C.red, { parent: g, x: Math.sin(a) * 0.35, y: 0.28, z: Math.cos(a) * 0.35, ry: a }); }
    const fire = x.cone(0.2, 0.6, C.orange, { parent: g, y: -0.15, rx: Math.PI, outline: false });
    x.tick((dt, t) => { fire.scale.y = 0.7 + Math.sin(t * 22) * 0.25; });
    return { g, fire };
  };
  Kit.octopus = function (x, o = {}) {
    const g = x.group({ x: o.x, y: o.y, z: o.z, s: o.s, parent: o.parent });
    const c = o.color ?? 0x8a5cf0;
    const head = x.ball(1, c, { parent: g, y: 1.5 }); head.scale.set(1, 1.15, 0.95);
    [-0.32, 0.32].forEach((a) => { x.ball(0.2, 0xffffff, { parent: g, x: a, y: 1.5, z: 0.85 }); x.ball(0.1, 0x1b1726, { parent: g, x: a, y: 1.48, z: 1.01 }); });
    x.mesh(new x.T.TorusGeometry(0.2, 0.03, 6, 14, Math.PI), 0x1b1726, { parent: g, y: 1.14, z: 0.92, rz: Math.PI, outline: false });
    return { g, head };
  };

  /* ================= nosql: lego & clay ================= */
  R("nosql", (x) => {
    x.cam(0, 5, 12, 1.2);
    x.fit = 12;
    Kit.ground(x, 12, 5.8);
    x.box(5, 0.14, 3.2, 0xd9ccf5, { x: -3, y: 0.07 }); x.box(5, 0.14, 3.2, 0xffdcc2, { x: 3, y: 0.07 });
    x.label("🧱 SQL: bricks that fit", { x: -3, y: 3.5, z: -1, size: 0.36, bg: "#e4d4ff" });
    x.label("🎨 NoSQL: soft clay", { x: 3, y: 3.5, z: -1, size: 0.36, bg: "#ffd9b0" });
    let L = [], Cl = [];
    const brick = (c, i, text) => { const g = x.group({ x: -4.3 + (i % 3) * 1.3, y: 4.2, z: 0 }); x.box(1.2, 0.5, 0.9, c, { parent: g }); [-0.35, 0, 0.35].forEach((a) => [-0.22, 0.22].forEach((b) => x.cyl(0.12, 0.12, 0.12, c, { parent: g, x: a, y: 0.3, z: b, outline: false }))); x.label(text, { parent: g, z: 0.5, size: 0.27, bg: "none" }); return g; };
    let n = 0;
    const cols = [["name", C.pink], ["kind", C.yellow], ["price", C.teal]];
    const build = async () => {
      if (n >= 4) { L.forEach(Kit.kill); Cl.forEach((c) => Kit.kill(c.g)); L = []; Cl = []; n = 0; }
      const y = 0.4 + n * 0.55;
      const shapes = [["🍪", C.orange, 0.45], ["🥧 + slices", C.pink, 0.55], ["🍵 + 85 °C", C.teal, 0.5], ["🥜 + allergens", C.lime, 0.55]][n];
      const c = x.group({ x: 1.6 + (n % 2) * 2.7, y: 4, z: n < 2 ? -0.4 : 0.9 });
      const b = x.ball(shapes[2], shapes[1], { parent: c }); b.scale.set(1.2, 0.8, 1);
      const bump = x.ball(shapes[2] * 0.5, shapes[1], { parent: c, x: 0.4, y: 0.25 });
      x.label(shapes[0], { parent: c, y: 0.85, size: 0.3 });
      Cl.push({ g: c, b, bump });
      x.move(c, { y: 0.5 }, 0.7, { ease: "in" }).then(() => x.alive() && x.scaleTo(c, { x: 1.1, y: 0.9, z: 1.1 }, 0.2));
      for (let i = 0; i < 3; i++) { const g = brick(cols[i][1], i, cols[i][0]); L.push(g); await x.move(g, { y }, 0.35, { ease: "in" }); }
      n++;
    };
    x.caption("Same snacks, two building styles. Neither is better; they're good at <b>different</b> things.");
    x.btn("➕ Add a snack", async () => { x.caption("🧱 Every brick row has the same columns, so anything can be combined (joins!). 🎨 Every clay lump may have its own shape."); await build(); }, "orange");
    x.btn("🆕 New field for one snack", async () => {
      if (!n) await build();
      x.caption("🎨 Clay: squeeze a bit on, done. 🧱 Bricks: a new column for <b>the whole wall</b> (<code>ALTER TABLE</code>).");
      const c = Cl[Cl.length - 1]; const h = x.ball(0.2, C.purple, { parent: c.g, y: 0.5, x: -0.3 }); Kit.pop(x, h);
      for (let r = 0; r < n; r++) { const g = brick(C.purple, 3, "new"); g.position.x = -0.95; g.scale.x = 0.55; L.push(g); x.move(g, { y: 0.4 + r * 0.55 }, 0.4 + r * 0.1, { ease: "in" }); }
      await x.wait(900);
    }, "purple");
    x.btn("🤔 Sort by price", async () => {
      if (!n) await build();
      x.caption("🧱 Bricks: easy, every one has a price in the same place. 🎨 Clay: hmm, where is the price in this one? And that one?");
      await Promise.all([...L.map((g, i) => x.wait((i % 3) * 60).then(() => Kit.hop(x, g, 0.12))), ...Cl.map((c) => Kit.shake(x, c.g, 0.14))]);
    }, "blue");
  });

  /* ================= postgres: the elephant's office ================= */
  R("postgres", (x) => {
    x.cam(0, 5.4, 12.8, 1.3);
    x.fit = 13;
    Kit.ground(x, 13, 6.4);
    const el = Kit.elephant(x, { x: -4.2, z: -0.9, s: 1, ry: 0.6 });
    x.label("🐘 postmaster", { x: -4.2, y: 3.6, z: -0.9, size: 0.34, bg: "#cfe0ff" });
    const sb = x.group({ x: 1, z: -1.4 });
    x.box(4, 0.16, 1.4, C.purple, { parent: sb, y: 1.5 }); [-1.8, 1.8].forEach((a) => x.cyl(0.07, 0.07, 1.45, 0x8a5a3b, { parent: sb, x: a, y: 0.73 }));
    x.label("🧠 shared buffers", { x: 1, y: 2.95, z: -1.4, size: 0.33, bg: "#e4d4ff" });
    const pages = [0, 1, 2, 3, 4].map((i) => x.box(0.55, 0.6, 0.14, i % 2 ? 0xfffaf0 : C.cream, { x: -0.4 + i * 0.7, y: 1.9, z: -1.2 }));
    const disk = Kit.db(x, { x: 5.2, z: -1.2, r: 0.75, h: 0.42, color: C.blue, color2: 0x9cc4ff, label: "💽" });
    const wal = Kit.blk(x, "📜 WAL", C.yellow, [5.1, 0.35, 1.5], [1.4, 0.6, 0.8]);
    const helpers = [["🧹 autovacuum", "mouse", -0.2], ["✍️ bg writer", "mouse", 1.6], ["🏁 checkpointer", "mouse", 3.3]].map(([t, k, px]) => Kit.animal(x, k, { x: px, z: -2.5, s: 0.01, tag: t }));
    helpers.forEach((h) => (h.g.visible = false));
    let workers = [];
    const client = async () => {
      if (workers.length >= 4) { x.caption("🚪 Too many guests! Each needs an own process (5-10 MB). That's why there's a <b>pooler</b> such as PgBouncer in front."); await Kit.shake(x, el.g, 0.08); await Promise.all(workers.map((w) => x.scaleTo(w.g, 0.01, 0.3).then(() => Kit.kill(w.g)))); workers = []; return; }
      const i = workers.length;
      const kinds = ["bear", "fox", "rabbit", "owl"];
      const c = Kit.animal(x, kinds[i], { x: -7.2, z: 2.4, ry: 0.7, s: 0.8 });
      await x.move(c.g, { x: -5 }, 0.5);
      x.caption("🐘 “Welcome!” The postmaster starts a <b>private helper process</b> (backend) for this guest.");
      await x.move(el.trunk, { z: 0.8 }, 0.2); await x.move(el.trunk, { z: 0.5 }, 0.2);
      const w = Kit.animal(x, "squirrel", { x: -2 + i * 1.5, z: 1.4, s: 0.75, color: [C.orange, C.teal, C.pink, C.lime][i], tag: "backend " + (i + 1), ts: 0.28 });
      workers.push(w); await Kit.pop(x, w.g, 0.75);
      const p = w.g.position;
      x.caption("🔎 The helper looks into the <b>shared buffers</b> (RAM that all helpers share). Not there? Then to the disk.");
      await Kit.flyKill(x, C.yellow, [p.x, 1.4, p.z], [-0.4 + i * 0.7, 2.2, -1.1], 0.5, 0.5);
      await Kit.hop(x, pages[i], 0.25);
      await Kit.flyKill(x, C.blue, [4.8, 1.6, -0.6], [-0.4 + i * 0.7, 2.2, -1.1], 0.5, 0.7); x.setColor(pages[i], [C.orange, C.teal, C.pink, C.lime][i]);
      await Kit.send(x, "🍯", [p.x, 1.6, p.z], [-5, 1.6, 2.4], 0.6, { bg: "#c9f7d8" });
      await x.move(c.g, { x: -8 }, 0.4); Kit.kill(c.g);
    };
    x.caption("Postgres is an office: a doorkeeper elephant, one helper per guest, and a shared desk.");
    x.btn("🚪 Client comes in", client, "orange");
    x.btn("✍️ Change something", async () => {
      x.caption("✍️ 1. A line in the WAL (diary). 2. The page in RAM is changed. 3. “COMMIT ok!”");
      await Kit.flyKill(x, C.red, [1, 1.4, 1.2], [5.1, 0.9, 1.5], 0.5, 0.7); await Kit.hop(x, wal.g, 0.2);
      x.setColor(pages[2], C.red); await Kit.hop(x, pages[2], 0.3);
      x.caption("🏁 Later, the <b>checkpointer</b> calmly carries the changed page to the disk.");
      await Kit.flyKill(x, C.red, [1, 2.1, -1], [5.2, 1.5, -1], 0.9, 0.7); x.setColor(pages[2], C.cream); await disk.wobble();
    }, "red");
    x.btn("🐭 Meet the helpers", async () => {
      x.caption("🐭 Night shift: <b>autovacuum</b> cleans dead rows, the <b>writer</b> and <b>checkpointer</b> save pages.");
      for (const h of helpers) { h.g.visible = true; await x.scaleTo(h.g, 0.9, 0.35); await x.move(h.g, { z: 0.4 }, 0.5, { arc: 1.8 }); }
      await x.wait(1800);
      await Promise.all(helpers.map((h) => x.move(h.g, { z: -2.5 }, 0.5, { arc: 1.8 }).then(() => x.scaleTo(h.g, 0.01, 0.2)).then(() => (h.g.visible = false))));
    }, "green");
  });

  /* ================= postgres-inside: dead rows & vacuum ================= */
  R("postgres-inside", (x) => {
    x.cam(0, 6, 12, 1);
    x.fit = 12.8;
    Kit.ground(x, 11.6, 6);
    const P = [[], [], []];
    const px = (p) => -3.7 + p * 3.7;
    for (let p = 0; p < 3; p++) { x.box(3.2, 0.12, 2.8, 0xfffaf0, { x: px(p), y: 0.06 }); x.label("page " + (p + 1), { x: px(p), y: 0.5, z: 1.75, size: 0.3 }); }
    const at = (p, i) => ({ x: px(p) - 1 + (i % 3) * 1, y: 0.4, z: -0.75 + Math.floor(i / 3) * 1.4 });
    const ROW = ["Bruno", "Fern", "Pip", "Tilda", "Olaf"];
    let rows = [], n = 0;
    const put = (name, v, p, i) => { const b = Kit.blk(x, name, C.lime, [0, 0, 0], [0.9, 0.55, 0.9], { ls: 0.27 }); const a = at(p, i); b.g.position.set(a.x, a.y, a.z); const t = x.label("v" + v, { parent: b.g, y: 0.5, size: 0.26, bg: "#fff6c9" }); const r = { ...b, t, name, v, p, i, live: true }; P[p][i] = r; rows.push(r); return r; };
    ROW.forEach((r, i) => put(r, 1, i < 4 ? 0 : 1, i < 4 ? i : 0));
    const free = () => { for (let p = 0; p < 3; p++) for (let i = 0; i < 6; i++) if (!P[p][i]) return [p, i]; return null; };
    const update = async () => {
      const f = free(); if (!f) { x.caption("🎈 All pages are full, mostly of dead rows: <b>bloat</b>. Time for the vacuum!"); return false; }
      const live = rows.filter((r) => r.live), o = live[n++ % live.length];
      o.live = false; x.setColor(o.b, C.grey); o.t.setText("👻"); 
      const r = put(o.name, o.v + 1, f[0], f[1]);
      const d = r.g.position.clone(); r.g.position.copy(o.g.position);
      await x.move(r.g, { x: d.x, y: d.y, z: d.z }, 0.45, { arc: 1 });
      return true;
    };
    const vac = x.group({ x: -7.4, y: 0.4, z: 0 });
    x.box(1.1, 0.6, 0.9, C.red, { parent: vac }); x.cyl(0.2, 0.2, 0.2, INK, { parent: vac, x: -0.3, y: -0.2, z: 0.5, rx: Math.PI / 2 }); x.tube([[0.4, 0.2, 0], [0.9, 0.9, 0], [1.3, 0.2, 0]], 0.09, 0x3b3857, { parent: vac }); x.box(0.2, 0.15, 1.6, INK, { parent: vac, x: 1.35, y: -0.05 });
    x.caption("In Postgres an UPDATE doesn't overwrite. It writes a <b>new version</b> and leaves the old one behind.");
    x.btn("✏️ Update ×3", async () => { x.caption("✏️ New version (green), old one becomes a <b>dead row</b> 👻. It stays in case an older transaction still looks at it."); for (let i = 0; i < 3; i++) if (!(await update())) break; }, "orange");
    x.btn("🧹 VACUUM", async () => {
      x.caption("🧹 The vacuum drives through: dead rows nobody can see any more are removed…");
      const dead = rows.filter((r) => !r.live);
      await Promise.all([x.move(vac, { x: 7.6 }, 2.4, { ease: "lin" }), ...dead.map((r) => x.wait(((r.g.position.x + 6) / 15) * 2400).then(() => x.scaleTo(r.g, 0.01, 0.25)).then(() => { P[r.p][r.i] = undefined; Kit.kill(r.g); }))]);
      rows = rows.filter((r) => r.live); vac.position.x = -7.4;
      x.caption(`✨ …and their places can be <b>used again</b>. (${dead.length} ghosts gone. The file itself doesn't shrink; that's REPACK's job.)`);
    }, "green");
    x.btn("😴 Long transaction", async () => {
      await update();
      const t = Kit.animal(x, "tortoise", { x: 4.6, z: 2, s: 0.9 }); await Kit.pop(x, t.g, 0.9);
      await Kit.say(x, t.g, "BEGIN … zzz 💤", 900);
      x.caption("😴 Someone opened a transaction and went for lunch. Vacuum must keep <b>every</b> ghost he might still want to see!");
      await x.move(vac, { x: -4.6 }, 0.8); await Kit.shake(x, vac, 0.15); await x.move(vac, { x: -7.4 }, 0.6);
      x.caption("🎈 The table swells and swells. Set <code>idle_in_transaction_session_timeout</code>!");
      await x.wait(900); await x.scaleTo(t.g, 0.01, 0.3); Kit.kill(t.g);
    }, "purple");
  });

  /* ================= mongodb: the folder cabinet ================= */
  R("mongodb", (x) => {
    x.cam(0, 5, 12, 1.4);
    x.fit = 11.6;
    Kit.ground(x, 11.6, 5.8);
    const leaf = x.group({ x: 4.6, y: 0, z: -1.2 });
    const lf = x.ball(0.7, C.green, { parent: leaf, y: 1.7 }); lf.scale.set(0.75, 1.6, 0.35); x.cyl(0.05, 0.07, 1.4, 0x3f8a3a, { parent: leaf, y: 0.6, outline: false });
    [-0.16, 0.16].forEach((a) => x.ball(0.07, 0x1b1726, { parent: leaf, x: a, y: 1.75, z: 0.25 }));
    x.box(3.6, 1.5, 1.5, 0x3f9a63, { x: -3, y: 0.75, z: -0.8 });
    x.label("📚 collection “orders”", { x: -3, y: 3.2, z: -0.8, size: 0.35, bg: "#c9f7d8" });
    const D = [["🐻 Bruno", C.orange, ["name", "address {…}", "items [3]", "total: 34"]], ["🦊 Fern", C.yellow, ["name", "gift note", "items [1]"]], ["🦔 Pip", C.pink, ["name", "coupon", "items [2]", "phone"]]];
    const F = D.map(([t, c, f], i) => { const g = x.group({ x: -4.1 + i * 1.1, y: 1.75, z: -0.8 }); x.box(0.95, 0.9, 0.22, c, { parent: g }); x.box(0.4, 0.18, 0.22, c, { parent: g, x: -0.25, y: 0.52 }); x.label(t, { parent: g, y: 0.1, z: 0.2, size: 0.25, bg: "#fffaf0" }); return { g, t, c, f, x0: g.position.x }; });
    let open = null, cards = [];
    const close = async () => { if (!open) return; await Promise.all(cards.map((c) => x.scaleTo(c.g, 0.01, 0.2).then(() => Kit.kill(c.g)))); cards = []; const o = open; open = null; await x.move(o.g, { x: o.x0, y: 1.75, z: -0.8 }, 0.4, { arc: 0.8 }); };
    let k = 0;
    const show = async (i) => {
      await close();
      open = F[i];
      await x.move(open.g, { x: 0.6, y: 2.2, z: 0.6 }, 0.6, { arc: 1 });
      open.f.forEach((t, j) => cards.push(Kit.blk(x, t, [C.sky, C.mint, C.peach, C.cream][j], [2.4, 3.2 - j * 0.68, 0.6], [1.9, 0.56, 0.2], { ls: 0.28 })));
      await Promise.all(cards.map((c, j) => x.wait(j * 120).then(() => Kit.pop(x, c.g))));
    };
    x.caption("MongoDB keeps <b>whole folders</b> (documents). Everything about one order sits inside, and folders may differ.");
    x.btn("📂 Open a folder", async () => { const i = k++ % 3; x.caption(`📂 One look-up brings <b>everything</b> about ${F[i].t.slice(3)}'s order: address, items, notes. No join needed.`); await show(i); }, "green");
    x.btn("➕ Add a field", async () => {
      if (!open) await show(0);
      if (cards.length >= 5) { x.caption("The folder is bulging. Maximum 16 MB, and smaller is better!"); await Kit.shake(x, open.g); return; }
      x.caption("➕ <code>$set: { gift: true }</code>: only this folder gets the new field. The others don't care.");
      const c = Kit.blk(x, "🎁 gift: true", C.purple, [2.4, 3.2 - cards.length * 0.68, 0.6], [1.9, 0.56, 0.2], { ls: 0.28, fg: "#fffaf0" }); cards.push(c); await Kit.pop(x, c.g);
    }, "purple");
    x.btn("🏠 Bruno moves", async () => {
      await close();
      x.caption("🏠 The downside of copies: Bruno's address is inside <b>every</b> order folder. For old orders that's right. For his profile, better <b>link</b> by id.");
      for (const f of F) { const m = x.label("✏️", { parent: f.g, y: 1, size: 0.4 }); await Kit.hop(x, f.g, 0.3); Kit.kill(m); }
    }, "orange");
  });

  /* ================= mongodb-inside: a sharded cluster ================= */
  R("mongodb-inside", (x) => {
    x.cam(0, 6.4, 13, 0.9);
    x.fit = 14.4;
    Kit.ground(x, 13, 7);
    const app = Kit.blk(x, "📱 app", C.pink, [-5.6, 0.5, 2.3], [1.3, 0.8, 0.8]);
    const rt = Kit.blk(x, "🧭 mongos", C.yellow, [-2.6, 0.5, 2.3], [1.7, 0.9, 0.9]);
    const cfg = Kit.blk(x, "🗺️ config", C.purple, [0.6, 0.4, 2.6], [1.5, 0.7, 0.7], { fg: "#fffaf0", ls: 0.28 });
    const S = [-4.2, 0, 4.2].map((sx, i) => {
      const g = x.group({ x: sx, z: -1.2 });
      x.box(3.6, 0.12, 2.6, [0xffd9b0, 0xbff3d0, 0xcfe0ff][i], { parent: g, y: 0.06 });
      x.label("shard " + "ABC"[i], { parent: g, y: 3, z: -0.8, size: 0.36, bg: ["#ffd9b0", "#c9f7d8", "#cfe0ff"][i] });
      const nodes = [[0, -0.5], [-1.1, 0.5], [1.1, 0.5]].map(([a, b], j) => { const d = Kit.db(x, { parent: g, x: a, z: b, r: 0.45, h: 0.28, color: j ? C.mint : C.green, color2: j ? 0xe3fbea : 0x9af0b8 }); d.l = x.label(j ? "S" : "👑 P", { parent: d.g, y: 1.4, size: 0.3 }); return d; });
      const ch = x.label("chunks: 4", { parent: g, y: 0.5, z: 1.3, size: 0.3, bg: "#fff6c9" });
      return { g, nodes, p: 0, ch, n: 4, sx };
    });
    const q = async (txt, targets) => {
      await Kit.send(x, txt, [-5.6, 1.4, 2.4], [-2.6, 1.5, 2.4], 0.5);
      await Promise.all([Kit.hop(x, rt.g, 0.2), Kit.flyKill(x, C.purple, [0.6, 1, 2.6], [-2.6, 1.3, 2.4], 0.4, 0.4, 0.1)]);
      await Promise.all(targets.map(async (i) => { const s = S[i], nd = s.nodes[s.p].g.position; await Kit.flyKill(x, C.orange, [-2.6, 1.3, 2.3], [s.sx + nd.x, 1, -1.2 + nd.z], 0.6, 0.9); await s.nodes[s.p].wobble(); await Kit.flyKill(x, C.lime, [s.sx + nd.x, 1, -1.2 + nd.z], [-2.6, 1.3, 2.3], 0.6, 0.9); }));
      await Kit.send(x, "✅", [-2.6, 1.5, 2.4], [-5.6, 1.4, 2.4], 0.4, { bg: "#c9f7d8" });
    };
    let k = 0;
    x.caption("Three shards; each is a <b>replica set</b> with a primary 👑 and two secondaries. The app only knows <b>mongos</b>.");
    x.btn("🎯 With shard key", async () => { const i = k++ % 3; x.caption(`🎯 <code>find({ customer: … })</code>: the map says shard ${"ABC"[i]}. Only <b>one</b> is asked.`); await q("Bruno?", [i]); }, "orange");
    x.btn("📣 Without", async () => { x.caption("📣 <code>find({ snack: \"honey\" })</code>: no shard key, so <b>all</b> shards must look (scatter-gather)."); await q("honey?", [0, 1, 2]); }, "red");
    x.btn("💥 Primary crashes", async () => {
      const s = S[1], o = s.p, nw = (o + 1) % 3;
      x.caption("💥 Shard B loses its primary. The other two hold an <b>election</b>…");
      s.nodes[o].paint(0x6b6880); s.nodes[o].l.setText("💤"); await Kit.shake(x, s.nodes[o].g); await x.wait(700);
      s.p = nw; s.nodes[nw].l.setText("👑 P"); await Kit.hop(x, s.nodes[nw].g, 0.5);
      x.caption("👑 …and after a few seconds there's a new one. With <code>w: \"majority\"</code>, nothing that was confirmed is lost.");
      await x.wait(1200); s.nodes[o].paint(); s.nodes[o].l.setText("S");
    }, "purple");
    x.btn("⚖️ Balance", async () => {
      S[0].n = 8; S[0].ch.setText("chunks: 8 😓"); S[0].ch.setColors("#ffc9cf");
      x.caption("⚖️ Shard A has grown too big. The <b>balancer</b> moves ranges to the others in the background.");
      await x.wait(700);
      for (let i = 0; i < 4; i++) { const t = 1 + (i % 2); await Kit.flyKill(x, C.yellow, [S[0].sx, 0.8, 0.1], [S[t].sx, 0.8, 0.1], 0.5, 1.2, 0.2); S[0].n--; S[t].n++; S[0].ch.setText("chunks: " + S[0].n); S[t].ch.setText("chunks: " + S[t].n); }
      S[0].ch.setColors("#fff6c9"); await x.wait(600); S.forEach((s) => { s.n = 4; s.ch.setText("chunks: 4"); });
    }, "green");
  });

  /* ================= aerospike: card index + warehouse ================= */
  R("aerospike", (x) => {
    x.cam(0, 5, 12.4, 1.3);
    x.fit = 13.8;
    Kit.ground(x, 12.2, 5.8);
    const cat = x.group({ x: -2, z: -0.9 });
    x.box(3, 2.2, 1, C.yellow, { parent: cat, y: 1.1 });
    const dr = []; for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) dr.push(x.box(0.62, 0.55, 0.1, C.cream, { parent: cat, x: -1.05 + c * 0.7, y: 0.45 + r * 0.66, z: 0.52 }));
    x.label("🧠 index in RAM (64 bytes each)", { x: -2, y: 3, z: -0.9, size: 0.32, bg: "#fff0a0" });
    const wh = x.group({ x: 3.5, z: -0.9 });
    const bx = []; for (let r = 0; r < 4; r++) for (let c = 0; c < 5; c++) bx.push(x.box(0.6, 0.5, 0.7, (r + c) % 2 ? C.blue : 0x9cc4ff, { parent: wh, x: -1.3 + c * 0.65, y: 0.3 + r * 0.55 }));
    x.label("💽 data on SSD", { x: 3.5, y: 3, z: -0.9, size: 0.32, bg: "#cfe0ff" });
    const pad = x.cyl(0.8, 0.9, 0.2, 0x6b6880, { x: -5.2, y: 0.1, z: 1.4 });
    const rk = Kit.rocket(x, { x: -5.2, y: 0.5, z: 1.4, s: 0.9 }); rk.fire.visible = false;
    const t = x.label("⏱️ ready", { x: -5.2, y: 2.7, z: 1.4, size: 0.36, bg: "#ffc9cf" });
    const back = async () => { await x.move(rk.g, { x: -5.2, y: 0.5, z: 1.4 }, 0.6, { arc: 1 }); rk.fire.visible = false; };
    const read = async () => {
      const i = Math.floor(Math.random() * 12), j = Math.floor(Math.random() * 20);
      t.setText("⏱️ go!"); rk.fire.visible = true;
      x.caption("🚀 Key “bruno” → hash → card in the <b>RAM index</b>. The card says: block 17, position 4.");
      const dw = dr[i]; await x.move(rk.g, { x: -2 + dw.position.x, y: 1.3 + dw.position.y * 0.5, z: 1.2 }, 0.6, { arc: 0.6 });
      await x.move(dw, { z: 0.95 }, 0.15); x.setColor(dw, C.orange); await x.wait(350); await x.move(dw, { z: 0.52 }, 0.15); x.setColor(dw, C.cream);
      x.caption("💽 Then <b>exactly one</b> read from the SSD. No searching, no second trip.");
      const b = bx[j]; await x.move(rk.g, { x: 3.5 + b.position.x, y: b.position.y + 0.3, z: 1.2 }, 0.45, { arc: 0.5 });
      const c = b.material.color.getHex(); x.setColor(b, C.lime); await Kit.hop(x, b, 0.15);
      await back(); x.setColor(b, c); t.setText("⏱️ 0.6 ms");
      x.caption("⚡ <b>Less than a millisecond</b>, whether there are a thousand records or ten billion.");
    };
    x.caption("Aerospike's trick: a tiny card index in fast RAM, the big data on (cheaper) flash.");
    x.btn("🚀 Read", read, "orange");
    x.btn("✍️ Write", async () => {
      x.caption("✍️ New records are collected in a <b>write block</b> in RAM and then written to the SSD in one piece.");
      const buf = Kit.blk(x, "write block", C.lime, [0.9, 0.8, 1.6], [1.6, 0.7, 0.7], { ls: 0.28 }); await Kit.pop(x, buf.g);
      for (let i = 0; i < 4; i++) await Kit.flyKill(x, C.orange, [-5.2, 1.2, 1.4], [0.9, 1, 1.6], 0.3, 0.6);
      await x.move(buf.g, { x: 3.5, y: 2.9, z: -0.3 }, 0.6, { arc: 0.6 }); await x.scaleTo(buf.g, 0.01, 0.25); Kit.kill(buf.g);
      x.caption("📇 The index card now points to the new place. The old copy is garbage; <b>defrag</b> tidies up later."); await Kit.shake(x, cat, 0.05);
    }, "green");
    x.btn("🔌 Restart", async () => {
      x.caption("🔌 Is the RAM index lost? On a normal restart no: it lives in <b>shared memory</b> and is back within seconds (“warm restart”).");
      dr.forEach((d) => x.setColor(d, C.grey)); await x.wait(900);
      for (const d of dr) { x.setColor(d, C.cream); await x.wait(60); }
      await x.wait(400); x.caption("❄️ After a power cut (“cold start”) it must be rebuilt by reading the whole drive. That can take hours, but the replicas answer meanwhile.");
    }, "purple");
  });

  /* ================= aerospike-inside: the partition wheel ================= */
  R("aerospike-inside", (x) => {
    x.cam(0, 5.2, 12.6, 2.1);
    x.fit = 12;
    Kit.ground(x, 12, 5.6);
    const wheel = x.group({ x: -2.3, y: 2.6, z: -0.6 });
    const COL = [C.orange, C.teal, C.purple, C.lime];
    const N = 24; const seg = [];
    for (let i = 0; i < N; i++) { const g = x.mesh(new x.T.TorusGeometry(1.75, 0.34, 8, 4, (Math.PI * 2) / N - 0.02), COL[i % 3], { parent: wheel, outline: false }); g.rotation.z = (i / N) * Math.PI * 2; seg.push(g); }
    x.cyl(0.35, 0.35, 0.5, C.gold, { parent: wheel, rx: Math.PI / 2 });
    x.box(0.3, 1, 0.3, 0x8a5a3b, { x: -2.3, y: 0.25, z: -0.6 });
    x.label("4,096 partitions (24 drawn)", { x: 2.4, y: 4, z: -0.6, size: 0.33, bg: "#fff0a0" });
    let nodes = [];
    const owner = Array.from({ length: N }, (_, i) => i % 3);
    const mk = (i) => { const t = Kit.tower(x, { x: 1.9 + (i % 4) * 1.35, z: i % 2 ? 0.9 : -0.7, h: 1.6, w: 0.95, color: COL[i], roof: COL[i], label: "node " + (i + 1) }); t.i = i; return t; };
    nodes = [0, 1, 2].map(mk);
    const paint = () => seg.forEach((s, i) => x.setColor(s, COL[owner[i]]));
    let spin = 0.15; x.tick((dt) => { wheel.rotation.z += dt * spin; });
    const re = async (to) => { const ch = []; for (let i = 0; i < N; i++) if (owner[i] !== to[i]) ch.push(i); for (const i of ch) { owner[i] = to[i]; x.setColor(seg[i], 0xffffff); await x.wait(55); x.setColor(seg[i], COL[to[i]]); } return ch.length; };
    x.caption("Every key is hashed to one of <b>4,096 partitions</b>. The colours show which node is the master.");
    x.btn("🔎 Find a key", async () => {
      const i = Math.floor(Math.random() * N), ks = ["bruno", "fern", "honey", "pip"], k = ks[i % 4], o = nodes.find((n) => n.i === owner[i]);
      x.caption(`🔎 “${k}” → RIPEMD-160 → 20 bytes → 12 of those bits = partition <b>${i * 170 + 37}</b>.`);
      await Kit.send(x, k, [-5.6, 1, 2.4], [-2.3, 2.6, 0.6], 0.7); spin = 1.5; await x.wait(600); spin = 0.15; x.setColor(seg[i], C.red); await x.wait(500);
      x.caption(`🗺️ The client has the map in its pocket: straight to <b>node ${o.i + 1}</b>, in one hop. No middleman.`);
      await Kit.flyKill(x, C.red, [-0.8, 2.6, 0], [o.g.position.x, 1.8, o.g.position.z], 0.6, 0.8); await Kit.hop(x, o.g, 0.3); paint();
    }, "orange");
    x.btn("➕ Add a node", async () => {
      if (nodes.length >= 4) { x.caption("Four nodes are enough for this little wheel."); return; }
      const i = [0, 1, 2, 3].find((k) => !nodes.some((n) => n.i === k));
      const t = mk(i); nodes.push(t); await Kit.pop(x, t.g);
      x.caption("➕ The nodes agree on a new map, and only the <b>necessary</b> partitions move (the white flashes).");
      const ids = nodes.map((n) => n.i), to = owner.slice(); const want = Math.floor(N / ids.length); let moved = 0;
      for (let k = 0; k < N && moved < want; k += Math.max(1, Math.floor(N / want))) { to[k] = i; moved++; }
      const c = await re(to); x.caption(`✅ ${c} of 24 moved, about a ${["", "", "half", "third", "quarter"][ids.length]}. The load is even again, with no one lifting a finger.`);
    }, "green");
    x.btn("💥 Lose a node", async () => {
      if (nodes.length <= 2) { x.caption("Two nodes left. Add one first!"); return; }
      const v = nodes.pop(); await Kit.dieTower(x, v);
      x.caption("💥 A node disappears. Its <b>replicas</b> on other nodes become masters at once…");
      const ids = nodes.map((n) => n.i); let r = 0; await re(owner.map((o) => (o === v.i ? ids[r++ % ids.length] : o)));
      x.caption("🩹 …then new second copies are made in the background. Clients refresh their map in about a second."); await x.scaleTo(v.g, 0.01, 0.4); Kit.kill(v.g);
    }, "red");
  });

  /* ================= scylladb: one tentacle per core ================= */
  R("scylladb", (x) => {
    x.cam(0, 5.6, 12.6, 1.2);
    x.fit = 12;
    x.box(13, 0.1, 7.4, x.isDark() ? 0x24467a : 0x6ccbf5, { y: -0.12, outline: false });
    x.box(12.4, 0.2, 0.2, 0x8a5a3b, { y: 0, z: 3.6 });
    const oc = Kit.octopus(x, { y: -0.2, z: -1.2, s: 1.05 });
    const N = 6, desks = [];
    const CL = [C.pink, C.orange, C.yellow, C.lime, C.teal, C.purple];
    for (let i = 0; i < N; i++) {
      const a = Math.PI * (0.06 + (i / (N - 1)) * 0.88); const px = -Math.cos(a) * 4.7, pz = Math.sin(a) * 2.7 - 0.5;
      x.tube([[px * 0.12, 0.7, -1], [px * 0.35, 0.2, pz * 0.3 - 0.4], [px * 0.7, 0.7, pz * 0.75], [px * 0.93, 0.95, pz * 0.97]], 0.16, 0x8a5cf0);
      const g = x.group({ x: px, z: pz }); x.box(1, 0.6, 0.8, CL[i], { parent: g, y: 0.3 });
      const l = x.label("core " + i, { parent: g, y: 1.55, size: 0.3 });
      const bars = []; desks.push({ g, l, px, pz, q: bars });
    }
    const h = (s) => { let v = 5; for (const c of String(s)) v = (v * 33 + c.charCodeAt(0)) >>> 0; return (v >>> 2) % N; };
    const job = async (i, c) => { const d = desks[i]; const b = x.box(0.3, 0.22, 0.3, c, { x: 0, y: 4.4, z: 2 }); const k = d.q.length; d.q.push(b); await x.move(b, { x: d.px - 0.3 + (k % 3) * 0.32, y: 0.75 + Math.floor(k / 3) * 0.24, z: d.pz }, 0.55, { arc: 0.6 }); };
    const drain = async (speed = 160) => { await Promise.all(desks.map(async (d) => { while (d.q.length) { const b = d.q.pop(); await x.scaleTo(b, 0.01, speed / 1000); Kit.kill(b); } })); };
    let n = 0;
    x.caption("ScyllaDB gives every CPU core its <b>own</b> slice of data, memory and disk queue. Nobody shares, so nobody waits.");
    x.btn("📦 Send 24 jobs", async () => {
      x.caption("📦 The hash of the partition key picks the node <b>and the core</b>. Each tentacle works off its own pile.");
      const js = []; for (let i = 0; i < 24; i++) js.push(x.wait(i * 45).then(() => job((h("k" + n++) + i) % N, C.orange))); await Promise.all(js); await drain();
      x.caption("⚡ All busy, no locks, no waiting. Twice the cores = about twice the work.");
    }, "orange");
    x.btn("🔥 Hot partition", async () => {
      x.caption("🔥 Everybody asks for <b>one</b> celebrity. One partition = one core…");
      const js = []; for (let i = 0; i < 18; i++) js.push(x.wait(i * 45).then(() => job(2, C.red))); await Promise.all(js);
      await Kit.say(x, desks[2].g, "help!! 🥵", 700); await Promise.all([drain(90), x.wait(500)]);
      x.caption("…and five tentacles are bored. Cure: split the key (<code>celebrity + day + bucket</code>) or put a cache in front.");
    }, "red");
    x.btn("🔒 The old way", async () => {
      x.caption("🔒 For comparison, one shared pile with a lock: the cores queue up to take <b>one</b> job each…");
      const lk = Kit.lock(x, { x: 0, y: 2.1, z: 2.4, s: 1.2, color: C.red }); await Kit.pop(x, lk.g, 1.2);
      for (let i = 0; i < 6; i++) { x.move(lk.g, { x: desks[i].px * 0.6, z: 1.4 + desks[i].pz * 0.5 }, 0.3); await Kit.hop(x, desks[i].g, 0.2); }
      Kit.kill(lk.g); x.caption("…so more cores mean more <b>waiting</b>. ScyllaDB's “shared nothing” design removes the lock.");
    }, "blue");
  });

  /* ================= scylla-inside: the write path ================= */
  R("scylla-inside", (x) => {
    x.cam(0, 5.4, 12.8, 1.3);
    x.fit = 14;
    Kit.ground(x, 12.8, 6.2);
    const co = Kit.blk(x, "🧭 coordinator", C.purple, [-4.8, 0.5, 1.8], [2, 0.8, 0.8], { fg: "#fffaf0", ls: 0.29 });
    const RP = [0, 1, 2].map((i) => {
      const g = x.group({ x: -2.2 + i * 3.5, z: -1 });
      x.box(3, 0.12, 2.4, [0xffd9b0, 0xbff3d0, 0xcfe0ff][i], { parent: g, y: 0.06 });
      const l = x.label("replica " + (i + 1), { parent: g, y: 3.2, z: -0.5, size: 0.33 });
      const log = x.box(0.55, 0.16, 1.4, C.yellow, { parent: g, x: -1.1, y: 0.2, z: 0.3 });
      const tray = x.box(1.7, 0.12, 0.9, C.orange, { parent: g, x: 0.45, y: 1.35, z: -0.4 });
      x.cyl(0.05, 0.05, 1.2, 0x8a5a3b, { parent: g, x: 0.45, y: 0.7, z: -0.4 });
      return { g, l, log, tray, mem: [], files: [], down: false, hints: 0, px: -2.2 + i * 3.5 };
    });
    x.label("📜 log", { x: -3.3, y: 0.75, z: 0.5, size: 0.26 }); x.label("🧠 memtable", { x: -1.75, y: 2.35, z: -1.4, size: 0.26 });
    let hint = 0;
    const hl = x.label("", { x: -4.8, y: 1.7, z: 1.8, size: 0.32, bg: "#ffc9cf" }); hl.visible = false;
    const flush = async (r) => {
      const ms = r.mem; r.mem = [];
      const f = x.box(0.01 + ms.length * 0.42, 0.3, 0.5, C.blue, { parent: r.g, x: 0.45, y: 0.3 + r.files.length * 0.34, z: 0.7 }); f.scale.set(0.01, 1, 1);
      await Promise.all(ms.map((m) => x.move(m, { x: 0.45, y: 0.3 + r.files.length * 0.34, z: 0.7 }, 0.4, { arc: 0.4 }).then(() => Kit.kill(m)))); r.files.push(f); await x.scaleTo(f, 1, 0.2);
    };
    const one = async (r, c) => {
      await Kit.flyKill(x, c, [-4.8, 1.1, 1.8], [r.px - 1.1, 0.5, -0.6], 0.6, 1);
      Kit.hop(x, r.log, 0.1);
      const m = x.box(0.34, 0.3, 0.4, c, { parent: r.g, x: -1.1, y: 0.5, z: 0.3 }); const k = r.mem.length; r.mem.push(m);
      await x.move(m, { x: -0.2 + k * 0.42, y: 1.57, z: -0.4 }, 0.35, { arc: 0.5 });
      if (r.mem.length >= 4) await flush(r);
    };
    const write = async (say = true) => {
      if (say) x.caption("✍️ The coordinator sends the write to <b>all three</b> replicas at once. Each: log + memtable, done.");
      const up = RP.filter((r) => !r.down);
      const js = up.map((r, i) => x.wait(i * 220).then(() => one(r, C.pink)));
      if (RP.some((r) => r.down)) { hint++; hl.visible = true; hl.setText("📝 hints: " + hint); }
      await Promise.all(js.slice(0, 2)); await Kit.send(x, "✅ 2 of 3 = quorum", [-4.8, 1.5, 1.8], [-5.4, 2.8, 2.4], 0.4, { bg: "#c9f7d8" }); await Promise.all(js);
    };
    x.caption("Follow one write in ScyllaDB: three replicas, and two “OK”s are enough (<b>QUORUM</b>).");
    x.btn("✍️ Write", () => write(), "orange");
    x.btn("🧹 Compact", async () => {
      if (RP[0].files.length < 2) { x.caption("✍️ Writing some more first, so there's something to merge…"); while (RP[0].files.length < 2) await write(false); }
      x.caption("🧹 <b>Compaction</b> merges small SSTables into one: newest value wins, reads get quicker.");
      await Promise.all(RP.filter((r) => r.files.length > 1).map(async (r) => { const fs = r.files; await Promise.all(fs.map((f) => x.move(f, { y: 0.5 }, 0.4))); fs.forEach(Kit.kill); const f = x.box(1.9, 0.4, 0.55, C.green, { parent: r.g, x: 0.45, y: 0.34, z: 0.7 }); r.files = [f]; await Kit.pop(x, f); }));
    }, "green");
    x.btn("💤 Replica asleep", async (b) => {
      const r = RP[2];
      if (!r.down) { r.down = true; r.l.setColors("#d9d3e6"); r.l.setText("💤"); await Kit.shake(x, r.g, 0.1); x.caption("💤 Replica 3 is down. Writes still work (2 of 3!), and the coordinator notes <b>hints</b> 📝 for later."); b.innerHTML = "⏰ Wake it up"; await write(false); return; }
      r.down = false; r.l.setColors("#fffaf0"); r.l.setText("replica 3"); b.innerHTML = "💤 Replica asleep"; x.caption("⏰ It's back: the hints are delivered, and it catches up. For longer absences there's <b>repair</b>.");
      for (let i = 0; i < Math.min(hint, 5); i++) await one(r, C.lime); hint = 0; hl.visible = false;
    }, "purple");
  });

  /* ================= classics: the database zoo ================= */
  R("classics", (x) => {
    x.cam(0, 6.2, 13, 0.9);
    x.fit = 13;
    Kit.ground(x, 13, 7, { color: 0xd9f2b0 });
    const Z = [
      ["🐬 MySQL", C.blue, "The web's workhorse. Rows live inside the primary-key tree (InnoDB)."],
      ["🪶 SQLite", C.sky, "A whole database in <b>one file</b>, no server. Lives in every phone."],
      ["🟥 Redis", C.red, "Lists, sets and counters in RAM. Answers in a fifth of a millisecond."],
      ["☁️ DynamoDB", C.orange, "Nothing to run: Amazon looks after it. Key in, item out."],
      ["👁️ Cassandra", C.purple, "Nobody is the boss. Swallows writes on many continents."],
      ["🧷 etcd", C.teal, "Small, careful, exact: the memory of Kubernetes."],
    ];
    const cages = Z.map(([t, c, d], i) => {
      const px = -4.4 + (i % 3) * 4.4, pz = i < 3 ? -1.7 : 1.5;
      const g = x.group({ x: px, z: pz });
      x.cyl(1.35, 1.45, 0.24, 0xb98a5e, { parent: g, y: 0.1, seg: 10 });
      for (let k = 0; k < 10; k++) { const a = (k / 10) * Math.PI * 2; if (Math.sin(a) < 0.5) x.cyl(0.035, 0.035, 1.1, 0x8a5a3b, { parent: g, x: Math.cos(a) * 1.28, y: 0.75, z: Math.sin(a) * 1.28, outline: false }); }
      const m = x.group({ parent: g, y: 0.25 });
      const eye = (px2, y, z, s = 1) => [-0.14, 0.14].forEach((e) => { x.ball(0.07 * s, 0xffffff, { parent: m, x: px2 + e * s, y, z }); x.ball(0.04 * s, 0x1b1726, { parent: m, x: px2 + e * s, y, z: z + 0.05 * s }); });
      if (i === 0) { const b = x.ball(0.42, c, { parent: m, y: 0.75, rz: 0.5 }); b.scale.set(1.8, 0.9, 0.8); x.cone(0.16, 0.4, c, { parent: m, x: -0.1, y: 1.2, outline: false }); x.cone(0.14, 0.35, 0xbfd8ff, { parent: m, x: 0.82, y: 1.08, rz: -1.1, outline: false }); x.ball(0.05, 0x1b1726, { parent: m, x: 0.45, y: 1, z: 0.3 }); }
      if (i === 1) { const f = x.ball(0.3, c, { parent: m, y: 0.75, rz: -0.5 }); f.scale.set(0.5, 2.3, 0.2); x.cyl(0.03, 0.02, 1.6, 0xfffaf0, { parent: m, y: 0.7, z: 0.06, rz: -0.5, outline: false }); x.box(0.7, 0.5, 0.1, 0xfffaf0, { parent: m, x: -0.5, y: 0.35, z: 0.3 }); }
      if (i === 2) { for (let k = 0; k < 3; k++) x.box(0.9 - k * 0.05, 0.26, 0.9 - k * 0.05, k % 2 ? 0xff9aa2 : c, { parent: m, y: 0.16 + k * 0.32 }); eye(0, 0.85, 0.46); }
      if (i === 3) { [[0, 0.8, 0.5], [-0.45, 0.7, 0.35], [0.45, 0.7, 0.38]].forEach(([a, b, r]) => x.ball(r, 0xffffff, { parent: m, x: a, y: b })); x.cyl(0.25, 0.25, 0.3, c, { parent: m, y: 0.25 }); eye(0, 0.85, 0.46); }
      if (i === 4) { x.ball(0.55, 0xffffff, { parent: m, y: 0.75 }); x.ball(0.3, c, { parent: m, y: 0.75, z: 0.35 }); x.ball(0.15, 0x1b1726, { parent: m, y: 0.75, z: 0.55 }); }
      if (i === 5) { [0, 1, 2].forEach((k) => { const a = (k / 3) * Math.PI * 2; x.cyl(0.22, 0.22, 0.5, c, { parent: m, x: Math.cos(a) * 0.4, y: 0.3, z: Math.sin(a) * 0.4 }); }); x.torus(0.42, 0.05, C.gold, { parent: m, y: 0.7, rx: Math.PI / 2 }); }
      x.label(t, { parent: g, y: 2.15, size: 0.34 });
      const o = { g, m, t, d, px, pz };
      x.click(g, () => visit(o));
      x.tick((dt, tt) => { m.position.y = 0.25 + Math.abs(Math.sin(tt * 1.6 + i)) * 0.08; });
      return o;
    });
    const hz = Kit.hazel(x, { x: 0, z: 3, s: 0.8 });
    let cur = -1, busy = false;
    async function visit(o) {
      if (busy) return; busy = true; cur = cages.indexOf(o);
      await x.move(hz.g, { x: o.px + 1.5, z: o.pz + 1.4 }, 0.6, { arc: 0.5 });
      x.caption(`<b>${o.t}</b>: ${o.d}`);
      await x.spin(o.m, { y: o.m.rotation.y + Math.PI * 2 }, 0.8); busy = false;
    }
    x.caption("🎟️ Welcome to the zoo! <b>Tap a cage</b> or follow Hazel.");
    x.btn("➡️ Next cage", () => visit(cages[(cur + 1) % 6]), "orange");
  });

  /* ================= special: web & meaning space ================= */
  R("special", (x) => {
    x.cam(0, 4.6, 11.5, 2);
    x.fit = 10.8;
    x.sway = 0.3;
    Kit.ground(x, 10.6, 5.4);
    const A = [["🐻", [-3, 1.2, 0.6]], ["🦊", [-1.2, 2.8, -0.5]], ["🦔", [0.4, 0.9, 1]], ["🦉", [1, 3.3, 0]], ["🐰", [2.9, 1.9, 0.5]], ["🐢", [-2.5, 3.4, -0.9]], ["🐐", [3.2, 3.4, -0.8]]];
    const V = [["🐶", [-3, 2.6, 0.4]], ["🐺", [-2.2, 3.2, -0.5]], ["🐕", [-2.3, 1.9, 0.7]], ["🍯", [2.3, 3.3, 0.2]], ["🥧", [3.2, 2.8, -0.4]], ["🚗", [1.6, 0.8, 0.9]], ["🚌", [2.5, 0.9, 0.1]]];
    const E = [[0, 1], [1, 3], [0, 2], [2, 4], [3, 4], [1, 5], [3, 6], [4, 6]];
    const dots = A.map(([e, p], i) => { const g = x.group({ x: p[0], y: p[1], z: p[2] }); const b = x.ball(0.34, [C.orange, C.pink, C.lime, C.yellow, C.teal, C.mint, C.peach][i], { parent: g }); const l = x.label(e, { parent: g, size: 0.5, bg: "none" }); return { g, b, l, c: b.material.color.getHex() }; });
    let lines = x.group({}), mode = "g";
    const link = () => { Kit.kill(lines); lines = x.group({}); E.forEach(([a, b]) => x.tube([A[a][1], A[a][1].map((v, i) => (v + A[b][1][i]) / 2), A[b][1]], 0.035, x.isDark() ? 0xd8ccff : 0x6b5a8a, { parent: lines })); };
    link();
    const set = async (m) => { if (mode === m) return; mode = m; Kit.kill(lines); lines = x.group({}); dots.forEach((d) => x.setColor(d.b, d.c)); await Promise.all(dots.map((d, i) => { d.l.setText((m === "g" ? A : V)[i][0]); const p = (m === "g" ? A : V)[i][1]; return x.move(d.g, { x: p[0], y: p[1], z: p[2] }, 0.8); })); if (m === "g") link(); };
    x.caption("🕸️ A <b>graph</b>: friends are connected by lines. Questions follow the lines.");
    x.btn("🕸️ Friends of friends", async () => {
      await set("g"); dots.forEach((d) => x.setColor(d.b, d.c));
      x.caption("🕸️ Start at Bruno 🐻 …"); x.setColor(dots[0].b, C.red); await x.wait(600);
      x.caption("…his friends (1 step)…"); await Promise.all([1, 2].map((i) => Kit.flyKill(x, C.red, A[0][1], A[i][1], 0.5, 0, 0.12).then(() => x.setColor(dots[i].b, C.orange)))); await x.wait(500);
      await Promise.all([[1, 3], [1, 5], [2, 4]].map(([a, i]) => Kit.flyKill(x, C.orange, A[a][1], A[i][1], 0.5, 0, 0.12).then(() => x.setColor(dots[i].b, C.yellow))));
      x.caption("…and <b>their</b> friends (2 steps). Each step just follows a line; no giant table is searched.");
    }, "pink");
    x.btn("🧲 Space of meaning", async () => {
      await set("v"); x.caption("🧲 A <b>vector</b> database: AI gives each thing a place. Similar things are neighbours: dogs, sweets, vehicles.");
      await x.wait(700);
      const q = x.label("“puppy?”", { x: 0, y: 5, z: 1, size: 0.4, bg: "#c2f0f2" }); await x.move(q, { x: -2.5, y: 2.6, z: 0.4 }, 0.8);
      const s = x.ball(0.1, C.teal, { x: -2.5, y: 2.6, z: 0.2, opacity: 0.3 }); await x.scaleTo(s, 11, 0.8);
      [0, 1, 2].forEach((i) => x.setColor(dots[i].b, C.lime)); x.caption("🔎 “puppy” lands among the dogs, and the <b>nearest neighbours</b> are the answer, though no word matches.");
      await x.wait(1800); Kit.kill(q); Kit.kill(s); dots.forEach((d) => x.setColor(d.b, d.c));
    }, "teal");
  });

  /* ================= analytics: rows vs columns ================= */
  R("analytics", (x) => {
    x.cam(0, 5.4, 12.6, 1.2);
    x.fit = 12.6;
    Kit.ground(x, 12.6, 5.8);
    const CC = [C.pink, C.yellow, C.lime, C.teal, C.purple]; const NM = ["id", "town", "kind", "price", "day"];
    const bl = [];
    for (let r = 0; r < 4; r++) for (let c = 0; c < 5; c++) { const b = x.box(0.72, 0.5, 0.7, CC[c], {}); bl.push({ b, r, c }); }
    const rowPos = ({ r, c }) => [-4.9 + c * 0.78, 0.35 + (3 - r) * 0.58, 0];
    const colPos = ({ r, c }) => [0.75 + c * 1.18, 0.35 + (3 - r) * 0.58, 0];
    const cp = bl.map((o) => { const p = rowPos(o); o.b.position.set(...p); const q = colPos(o); return { b: x.box(0.72, 0.5, 0.7, CC[o.c], { x: q[0], y: q[1], z: q[2] }), r: o.r, c: o.c }; });
    NM.forEach((n, c) => { x.label(n, { x: -4.9 + c * 0.78, y: 2.85, size: 0.25 }); x.label(n, { x: 0.75 + c * 1.18, y: 2.85, size: 0.25 }); });
    x.label("🥞 row store", { x: -3.35, y: 3.5, size: 0.4, bg: "#ffd9b0" }); x.label("🏛️ column store", { x: 3.1, y: 3.5, size: 0.4, bg: "#c2f0f2" });
    const s1 = x.label("", { x: -3.35, y: 0.5, z: 1.8, size: 0.38, bg: "#fff6c9" }), s2 = x.label("", { x: 3.1, y: 0.5, z: 1.8, size: 0.38, bg: "#fff6c9" }); s1.visible = s2.visible = false;
    const clean = () => { [...bl, ...cp].forEach((o) => { x.setColor(o.b, CC[o.c]); o.b.position.z = 0; o.b.scale.setScalar(1); }); s1.visible = s2.visible = false; };
    const touch = async (o) => { x.setColor(o.b, C.red); await x.move(o.b, { z: 0.35 }, 0.09); x.move(o.b, { z: 0 }, 0.2); };
    x.caption("The same table stored two ways. Left: row by row. Right: column by column.");
    x.btn("🧮 avg(price)", async () => {
      clean(); x.caption("🧮 Average price. Red = had to be read from the disk.");
      s1.visible = s2.visible = true; let a = 0, b = 0;
      await Promise.all([(async () => { for (const o of bl) { await touch(o); s1.setText(`read ${++a}`); } })(), (async () => { for (const o of cp.filter((o) => o.c === 3)) { await touch(o); s2.setText(`read ${++b}`); } })()]);
      x.caption("📊 Rows: all <b>20</b> boxes. Columns: only <b>4</b>. With 100 columns and a billion rows that's minutes against seconds.");
    }, "teal");
    x.btn("🧾 One whole order", async () => {
      clean(); x.caption("🧾 “Show me order 2, everything.”");
      s1.visible = s2.visible = true;
      await Promise.all([(async () => { await Promise.all(bl.filter((o) => o.r === 1).map(touch)); s1.setText("1 trip ✅"); })(), (async () => { let n = 0; for (const o of cp.filter((o) => o.r === 1)) { await touch(o); s2.setText(`${++n} trips`); await x.wait(220); } })()]);
      x.caption("🛒 Now the <b>row store</b> wins: everything sits together. So shops use rows (OLTP), reports use columns (OLAP).");
    }, "orange");
    x.btn("🗜️ Squeeze", async () => {
      clean(); x.caption("🗜️ In a column, neighbours look alike: “Oakville, Oakville, Oakville…” → “Oakville ×3”. So columns <b>compress</b> wonderfully.");
      await Promise.all(cp.map((o) => Promise.all([x.scaleTo(o.b, { x: 1, y: 0.28, z: 1 }, 0.7), x.move(o.b, { y: 0.15 + (3 - o.r) * 0.16 }, 0.7)])));
      await x.wait(1700); await Promise.all(cp.map((o) => Promise.all([x.scaleTo(o.b, 1, 0.4), x.move(o.b, { y: colPos(o)[1] }, 0.4)])));
    }, "green");
  });

  /* ================= choosing: the signpost ================= */
  R("choosing", (x) => {
    x.cam(0, 5, 12, 1.8);
    x.fit = 11.4;
    Kit.ground(x, 11.4, 6, { color: 0xd9f2b0 });
    x.cyl(0.13, 0.16, 4.2, 0x8a5a3b, { y: 2.1 }); x.ball(0.2, C.gold, { y: 4.3 });
    const S = [
      ["🐘 Postgres", C.blue, 1, 3.75, "Nearly everything. <b>Start here.</b>", "orders & money"],
      ["🍃 MongoDB", C.green, -1, 3.2, "Flexible objects that are read as a whole.", "product pages"],
      ["🚀 Aerospike", C.red, 1, 2.65, "Billions of keys, under a millisecond.", "ads, fraud checks"],
      ["🐙 ScyllaDB", C.purple, -1, 2.1, "Endless writes, always on, questions known in advance.", "chat, sensors"],
      ["📊 ClickHouse", C.orange, 1, 1.55, "Adding up billions of rows.", "reports"],
    ].map(([t, c, sd, y, d, j]) => { const g = x.group({ y }); x.box(2.5, 0.46, 0.16, c, { parent: g, x: sd * 1.25, z: 0.12 }); x.mesh(new x.T.ConeGeometry(0.33, 0.4, 4), c, { parent: g, x: sd * 2.68, z: 0.12, rz: -sd * Math.PI / 2, outline: false }); x.label(t, { parent: g, x: sd * 1.3, z: 0.26, size: 0.3 }); return { g, t, d, j, sd, c, y }; });
    const hz = Kit.hazel(x, { x: -1.4, z: 1.9, ry: 0.4 });
    let k = -1, busy = false;
    const go = async (s) => {
      if (busy) return; busy = true;
      await Kit.say(x, hz.g, s.j + "?", 800);
      await Promise.all(S.map((o) => x.spin(o.g, { y: o === s ? 0 : (o.sd * 0.5) }, 0.35)));
      await x.scaleTo(s.g, 1.15, 0.3); x.caption(`${s.t}: ${s.d}`);
      await x.move(hz.g, { x: s.sd * 3.4 }, 0.8, { arc: 0.5 }); await Kit.hop(x, hz.g, 0.4); await x.wait(700);
      await Promise.all([x.move(hz.g, { x: -1.4 }, 0.6), x.scaleTo(s.g, 1, 0.3), ...S.map((o) => x.spin(o.g, { y: 0 }, 0.35))]); busy = false;
    };
    S.forEach((s) => x.click(s.g, () => go(s)));
    x.caption("Which way? It depends on <b>what you're carrying</b>. Tap a sign or ask for a job.");
    x.btn("🧭 Next job", () => go(S[(k = (k + 1) % 5)]), "orange");
    x.btn("🤷 No idea yet", async () => { x.caption("🤷 Don't know yet? Then take the road with the fewest regrets: <b>Postgres</b>. You can always branch off later, with numbers in hand."); await x.scaleTo(S[0].g, 1.3, 0.3); await Kit.hop(x, hz.g, 0.5); await x.wait(700); await x.scaleTo(S[0].g, 1, 0.3); }, "blue");
  });
})();
