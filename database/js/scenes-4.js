/* =========================================================
   3D scenes (4/4): part 7 (keeping it safe) and part 8 (pro skills)
   Builders live at the top of scenes-1.js, mascots at the top of scenes-3.js.
   ========================================================= */
(function () {
  const C = Kit.C;
  const R = Kit.register;
  const INK = 0x24213a;

  /* ================= db-security: the castle ================= */
  R("db-security", (x) => {
    x.cam(0, 6.8, 13, 1);
    x.fit = 13;
    x.box(15, 0.1, 8.4, x.isDark() ? 0x31503a : 0xa8dc72, { y: -0.1, outline: false });
    const moat = x.torus(3.9, 0.45, x.isDark() ? 0x2c5a99 : 0x6ccbf5, { x: 1.2, y: 0, rx: Math.PI / 2 }); moat.scale.z = 0.2;
    const cs = x.group({ x: 1.2 });
    const W = 2.5, wc = 0xd8d2e6;
    [[0, -W, 5, 0.4], [-W, 0, 0.4, 5], [W, 0, 0.4, 5]].forEach(([a, b, w, d]) => x.box(w, 1.5, d, wc, { parent: cs, x: a, y: 0.75, z: b }));
    [-1.75, 1.75].forEach((a) => x.box(1.5, 1.5, 0.4, wc, { parent: cs, x: a, y: 0.75, z: W }));
    [[-W, -W], [W, -W], [-W, W], [W, W]].forEach(([a, b]) => { x.cyl(0.5, 0.55, 2.3, 0xc4bcd8, { parent: cs, x: a, y: 1.15, z: b }); x.cone(0.68, 0.8, C.red, { parent: cs, x: a, y: 2.7, z: b }); });
    const gate = x.box(1.9, 1.4, 0.2, 0x8a5a3b, { parent: cs, y: 0.7, z: W });
    const db = Kit.db(x, { parent: cs, x: 0, r: 0.95, h: 0.5, label: "💎 the data" });
    const guard = Kit.animal(x, "bear", { parent: cs, x: -0.95, z: 1.6, s: 0.75, tag: "roles", ts: 0.3 });
    const L = [
      ["🌫️ 1. The network", [-3.9, 0.6, 3.1], "🌫️ <b>Private network</b>: from outside there isn't even a door to see. Most attacks end right here.", C.sky],
      ["🪪 2. Who are you?", [-0.9, 1, 3.4], "🪪 <b>Authentication</b>: no passport, no entry. Stolen passwords? They melt after 15 minutes.", C.yellow],
      ["🗝️ 3. What may you do?", [0.6, 1, 1.9], "🗝️ <b>Least privilege</b>: this role may read snacks, but not salaries.", C.lime],
      ["🔐 4. Secret writing", [1.2, 2.4, 0.8], "🔐 <b>Encryption</b>: even if she grabs something, it's gibberish.", C.purple],
    ];
    const mags = Kit.animal(x, "magpie", { x: -6.4, y: 0.4, z: 3, ry: 0.9, s: 0.95, tag: "Mags" });
    const home = async () => { mags.g.rotation.z = 0; await x.move(mags.g, { x: -6.4, y: 0.4, z: 3 }, 0.7, { arc: 1.2 }); };
    let lvl = 0;
    x.caption("💎 The treasure is in the middle. Every ring is a wall. How far will Mags get?");
    x.btn("🐦‍⬛ Send Mags in", async () => {
      const n = lvl++ % 4;
      for (let i = 0; i <= n; i++) {
        const [t, p, d, c] = L[i];
        await x.move(mags.g, { x: p[0] - 0.5, y: p[1], z: p[2] }, 0.7, { arc: 1 });
        if (i < n) { x.caption(`😬 Suppose she gets past “${t.slice(5)}”. One wall <b>can</b> fall…`); await x.wait(700); continue; }
        x.caption(d);
        const s = x.mesh(new x.T.TorusGeometry(0.75, 0.12, 8, 24), c, { x: p[0] + 0.3, y: p[1] + 0.6, z: p[2], outline: false }); const l = x.label(t, { x: p[0] + 0.3, y: p[1] + 1.9, z: p[2], size: 0.36 });
        await Kit.pop(x, s); await Kit.shake(x, mags.g, 0.15); await x.wait(1500); Kit.kill(s); Kit.kill(l);
      }
      await home(); x.caption(`🏰 Stopped at wall ${n + 1}. Press again: she tries harder. <b>Many walls</b> beat one perfect wall.`);
    }, "purple");
    x.btn("🚪 Leave the gate open", async () => {
      x.caption("🚪 No password, open to the internet…");
      await x.spin(gate, { y: 1.4 }, 0.5); await x.move(mags.g, { x: 1.2, y: 0.6, z: 4 }, 0.8, { arc: 1 }); await x.move(mags.g, { y: 1.9, z: 1 }, 0.6, { arc: 0.6 });
      const loot = Kit.blk(x, "💎 1M users", C.teal, [1.2, 3.2, 1], [1.4, 0.6, 0.5], { ls: 0.28 }); await Kit.pop(x, loot.g);
      await Promise.all([x.move(mags.g, { x: -7.5, y: 4.4, z: 2 }, 1.1), x.move(loot.g, { x: -7.5, y: 5.4, z: 2 }, 1.1)]); Kit.kill(loot.g);
      x.caption("😱 …and it's all copied within minutes. Robots look for open databases <b>day and night</b>.");
      await x.spin(gate, { y: 0 }, 0.4); await home();
    }, "red");
  });

  /* ================= access: key rings ================= */
  R("access", (x) => {
    x.cam(0, 4.8, 12, 1.3);
    x.fit = 11.6;
    Kit.ground(x, 11.6, 5.8);
    const D = [["📖 read", C.teal], ["✍️ add", C.lime], ["✏️ change", C.yellow], ["💰 salaries", C.purple], ["💣 DROP", C.red]].map(([t, c], i) => { const g = x.group({ x: -4.4 + i * 2.2, z: -1.3 }); x.box(1.7, 2.5, 0.2, 0x8a5a3b, { parent: g, y: 1.25, z: -0.1 }); const p = x.group({ parent: g, x: -0.65, y: 1.15, z: 0.06 }); x.box(1.3, 2.2, 0.14, c, { parent: p, x: 0.65 }); x.ball(0.08, C.gold, { parent: p, x: 1.1, z: 0.12 }); const l = x.label(t, { parent: g, y: 2.95, size: 0.33 }); return { g, p, l, px: -4.4 + i * 2.2, c }; });
    const WHO = {
      app: ["squirrel", "shop_app", [1, 1, 0, 0, 0], "🐿️ The <b>shop app</b> reads snacks and adds orders. More it doesn't need."],
      ana: ["owl", "analyst", [1, 0, 0, 0, 0], "🦉 The <b>analyst</b> may look, but not touch."],
      sup: ["bear", "superuser", [1, 1, 1, 1, 1], "🐻 A <b>superuser</b> opens everything. If Mags steals <b>this</b> key ring, all is lost. No app should use it!"],
    };
    let me = null, keys = null;
    const go = async (k) => {
      if (me) Kit.kill(me.g);
      const [kind, name, r, text] = WHO[k];
      me = Kit.animal(x, kind, { x: -6.6, z: 1.3, ry: 0.4, tag: name });
      const ring = x.group({ parent: me.g, x: 0.5, y: 0.65, z: 0.35, s: 0.7 }); x.torus(0.22, 0.03, C.steel, { parent: ring }); D.forEach((d, i) => r[i] && Kit.key(x, d.c, { parent: ring, y: -0.25, rz: -1.57 + (i - 2) * 0.35, s: 0.9 }));
      x.caption(text);
      for (let i = 0; i < 5; i++) {
        await x.move(me.g, { x: D[i].px }, 0.4, { arc: 0.3 });
        if (r[i]) { await x.spin(D[i].p, { y: -1.3 }, 0.25); await x.wait(200); x.spin(D[i].p, { y: 0 }, 0.3); }
        else { const n = x.label("🚫", { x: D[i].px, y: 1.5, z: 0, size: 0.8, bg: "none" }); await Kit.shake(x, D[i].g, 0.06); Kit.kill(n); }
      }
      await x.move(me.g, { x: 0, z: 1.8 }, 0.5);
    };
    x.caption("Five doors, and everyone gets only the keys their <b>job</b> needs.");
    x.btn("🐿️ Shop app", () => go("app"), "orange");
    x.btn("🦉 Analyst", () => go("ana"), "teal");
    x.btn("🐻 Superuser", () => go("sup"), "red");
  });

  /* ================= encryption: truck, safe & key ================= */
  R("encryption", (x) => {
    x.cam(0, 5, 12.4, 1.2);
    x.fit = 12.4;
    Kit.ground(x, 12.4, 6, { color: 0xd9f2b0 });
    x.box(12.4, 0.04, 1.4, 0x6b6880, { y: 0.02, z: 1.7, outline: false }); for (let i = 0; i < 8; i++) x.box(0.7, 0.05, 0.08, 0xfffaf0, { x: -5.2 + i * 1.5, y: 0.04, z: 1.7, outline: false });
    const home = Kit.house(x, { x: -5, z: -0.9, label: "📱 app", color: C.peach });
    const safe = x.group({ x: 2.2, z: -1 }); x.box(2, 2, 1.4, 0x6b7a99, { parent: safe, y: 1 }); const door = x.group({ parent: safe, x: -0.85, y: 1, z: 0.72 }); x.box(1.7, 1.7, 0.14, 0x9fb0cf, { parent: door, x: 0.85 }); x.torus(0.28, 0.06, C.gold, { parent: door, x: 0.85, z: 0.12 }); x.label("🛏️ data at rest", { parent: safe, y: 2.5, size: 0.35, bg: "#cfe0ff" });
    const kms = x.group({ x: 5.4, z: -1 }); x.cyl(0.55, 0.65, 1.2, C.purple, { parent: kms, y: 0.6 }); x.label("🏦 KMS", { parent: kms, y: 2.2, size: 0.33, bg: "#e4d4ff" }); const key = Kit.key(x, C.gold, { parent: kms, x: -0.25, y: 1.5, s: 1.2 }); x.tick((dt) => { key.g.rotation.y += dt * 1.4; });
    const truck = x.group({ x: -4, y: 0.35, z: 1.7 }); const cargo = x.box(1.5, 0.9, 0.9, C.orange, { parent: truck, y: 0.35 }); x.box(0.6, 0.65, 0.85, C.red, { parent: truck, x: 1.1, y: 0.2 }); [[-0.5, 0.45], [0.9, 0.45], [-0.5, -0.45], [0.9, -0.45]].forEach(([a, b]) => x.cyl(0.18, 0.18, 0.1, INK, { parent: truck, x: a, y: -0.15, z: b, rx: Math.PI / 2 }));
    const tl = x.label("🚚 data in transit", { parent: truck, y: 1.35, size: 0.33, bg: "#ffd9b0" });
    const mags = Kit.animal(x, "magpie", { x: 0.2, y: 3.1, z: 2.2, s: 0.9 });
    x.caption("Data travels 🚚 and sleeps 🛏️. Mags tries both. What does she get?");
    const drive = (px, d) => x.move(truck, { x: px }, d, { ease: "lin" });
    const tap = async (text, c, after) => { await drive(-1.2, 0.7); await x.move(mags.g, { x: -1.2, y: 1.7, z: 1.9 }, 0.5); const l = x.label(text, { x: -1.2, y: 3.8, z: 2, size: 0.42, bg: c }); await Kit.pop2(x, l); x.caption(after); await x.wait(1900); Kit.kill(l); await x.move(mags.g, { x: 0.2, y: 3.1, z: 2.2 }, 0.4); await drive(3, 0.7); await x.wait(250); truck.position.x = -4; };
    x.btn("📬 No TLS", async () => { x.setColor(cargo, C.orange); tl.setText("📬 postcard"); await tap("Bruno, 12 Oak Lane 😱", "#ffc9cf", "📬 Without encryption it's a <b>postcard</b>: anyone along the way can read it, and change it."); tl.setText("🚚 data in transit"); }, "red");
    x.btn("🔒 With TLS", async () => { x.setColor(cargo, C.green); tl.setText("🔒 TLS"); await tap("8f#kQ…z1 🤨", "#c9f7d8", "🔒 With TLS: an armoured truck. She sees <b>that</b> something drives by, but not <b>what</b>."); x.setColor(cargo, C.orange); tl.setText("🚚 data in transit"); }, "green");
    x.btn("💽 Steal the disk", async () => {
      x.caption("💽 She steals the whole safe at night…"); await x.move(mags.g, { x: 2.2, y: 2.5, z: -0.6 }, 0.6);
      await Promise.all([x.move(safe, { y: 1.6 }, 0.6), x.move(mags.g, { y: 4.1 }, 0.6)]); await x.wait(400);
      const l = x.label("▒▓ 4d 1f ▓▒", { x: 2.2, y: 3.4, z: 1.4, size: 0.42, bg: "#e4d4ff" }); await Kit.pop2(x, l);
      x.caption("🔐 …and can't read a thing: the <b>key</b> is somewhere else, in the KMS. (With a stolen <b>password</b>, though, the database itself would open the safe for her!)");
      await x.wait(2600); Kit.kill(l); await Promise.all([x.move(safe, { y: 0 }, 0.4), x.move(mags.g, { x: 0.2, y: 3.1, z: 2.2 }, 0.6)]);
    }, "purple");
  });

  /* ================= injection: the forged order slip ================= */
  R("injection", (x) => {
    x.cam(0, 4.8, 12, 1.6);
    x.fit = 13;
    Kit.ground(x, 11.8, 5.6);
    const mags = Kit.animal(x, "magpie", { x: -5, z: 1, ry: 0.8, s: 1.05, tag: "Mags" });
    const cook = Kit.db(x, { x: 4.4, z: -0.4, r: 1, h: 0.52, label: "👩‍🍳 the database" });
    x.box(3.6, 0.9, 1, C.wood, { x: -0.6, y: 0.45, z: -0.5 });
    let slip = null;
    const build = async (parts) => { if (slip) Kit.kill(slip); slip = x.group({ x: -0.6, y: 2.6, z: 0.3 }); x.box(5.6, 1.3, 0.1, 0xfffaf0, { parent: slip }); let cx = -2.6; for (const [t, w, c] of parts) { const b = Kit.blk(x, t, c, [cx + w / 2, 0, 0.12], [w - 0.06, 0.62, 0.14], { parent: slip, ls: 0.27 }); cx += w; await Kit.pop(x, b.g); await x.wait(200); } };
    x.caption("A visitor fills in the search box. How does the waiter write the order slip?");
    x.btn("🍯 Honest guest", async () => { x.caption("🍯 She types <code>honey</code>. Glued together: a perfectly normal question."); await build([["… WHERE name = '", 2.6, C.sky], ["honey", 1.2, C.yellow], ["'", 0.4, C.sky]]); await cook.wobble(); await Kit.send(x, "🍯 1 row", [4.4, 2.2, 0.6], [-5, 2, 1.2], 0.8, { bg: "#c9f7d8" }); }, "orange");
    x.btn("💉 Glue + Mags", async () => {
      x.caption("💉 Mags types <code>x' OR '1'='1</code>, and the waiter simply <b>glues</b> it in…");
      await build([["WHERE name = '", 2.3, C.sky], ["x", 0.5, C.yellow], ["' OR '1'='1", 1.9, C.red], ["'", 0.4, C.sky]]);
      x.caption("😱 The red part has become <b>a command</b>: “…or if 1 = 1”. That's always true!"); cook.paint(C.red); await cook.wobble();
      await Promise.all(Array.from({ length: 12 }, (_, i) => x.wait(i * 80).then(() => Kit.flyKill(x, [C.pink, C.yellow, C.teal][i % 3], [4.4, 1.8, 0.4], [-5, 1.4, 1.2], 0.7, 1.4, 0.14))));
      cook.paint(); x.caption("💸 <b>All rows</b> fly to Mags. One careless line of code is enough.");
    }, "red");
    x.btn("🛡️ Parameter", async () => {
      x.caption("🛡️ With parameters there are <b>two envelopes</b>: the question, and separately the value.");
      await build([["WHERE name = $1", 2.9, C.lime]]); const v = Kit.blk(x, "$1 = “x' OR '1'='1”", C.yellow, [-0.6, 1.35, 1.1], [3.1, 0.55, 0.14], { ls: 0.28 }); await Kit.pop(x, v.g);
      await x.wait(700); await cook.wobble(); await Kit.send(x, "0 rows", [4.4, 2.2, 0.6], [-5, 2, 1.2], 0.8, { bg: "#c9f7d8" }); await Kit.say(x, mags.g, "grr!", 700);
      x.caption("✅ The database looks for a snack that's really <b>called</b> “x' OR '1'='1”. There isn't one. Case closed."); await x.wait(400); Kit.kill(v.g);
    }, "green");
  });

  /* ================= design: fork in the road ================= */
  R("design", (x) => {
    x.cam(0, 6, 12.4, 1);
    x.fit = 11.8;
    Kit.ground(x, 11.8, 7, { color: 0xd9f2b0 });
    const road = (pts) => { const t = x.tube(pts, 0.42, 0xe3c48d); t.scale.y = 0.12; return t; };
    road([[0, 0.2, 3.4], [0, 0.2, 2], [-1.2, 0.2, 0.4], [-3.4, 0.2, -1.4]]); road([[0, 0.2, 3.4], [0, 0.2, 2], [1.2, 0.2, 0.4], [3.4, 0.2, -1.4]]);
    x.cyl(0.08, 0.1, 2, 0x8a5a3b, { y: 1, z: 0.4 });
    const sg = [-1, 1].map((s) => { const b = Kit.blk(x, "?", s < 0 ? C.orange : C.teal, [s * 1.35, 1.9, 0.5], [2.4, 0.56, 0.14], { ls: 0.31 }); return b; });
    const ends = [-1, 1].map((s) => { const g = x.group({ x: s * 3.8, z: -1.9 }); x.cyl(1.3, 1.4, 0.3, s < 0 ? C.peach : C.mint, { parent: g, y: 0.15 }); const l = x.label("", { parent: g, y: 2.2, size: 0.36 }); const m = x.group({ parent: g, y: 0.3 }); return { g, l, m }; });
    const hz = Kit.hazel(x, { x: 0, z: 2.7 });
    const Q = [
      { q: "🪪 What should an id look like?", a: "🔢 1, 2, 3…", b: "🕐 UUIDv7", ra: "Small, simple, quick.\nPerfect for one database.", rb: "Any machine can make one,\nand it's still sorted.", c: "Inside one database: <b>bigint</b>. Ids made in many places: <b>UUIDv7</b>. Purely random UUIDv4 makes indexes messy." },
      { q: "🗑️ Really delete, or hide?", a: "🗑️ DELETE", b: "👻 deleted_at", ra: "Gone is gone.\nGood for privacy.", rb: "Can be undone,\nbut every query must filter.", c: "Delete for real unless you <b>need</b> an undo. Hidden personal data is still personal data." },
      { q: "📦 JSON or real columns?", a: "📋 columns", b: "📦 JSONB", ra: "Rules, speed,\nstatistics.", rb: "Different for\nevery row.", c: "Columns for what you <b>filter and join</b> by, JSONB for the colourful rest." },
      { q: "🏢 Many customers, one app?", a: "🏠 shared tables", b: "🏰 a DB each", ra: "Cheap, one migration.\nNeeds row security!", rb: "Best isolation,\nmost work.", c: "Thousands of small customers: <b>share</b> (with row-level security). A few giants: one <b>each</b>." },
    ];
    let k = -1;
    const ask = (i) => { const q = Q[i]; sg[0].l.setText(q.a); sg[1].l.setText(q.b); ends.forEach((e) => { e.l.visible = false; }); x.caption(`${q.q} Choose a path!`); };
    k = 0; ask(0);
    const walk = async (s) => {
      const q = Q[k], e = ends[s < 0 ? 0 : 1];
      await x.move(hz.g, { x: s * 1, z: 0.9 }, 0.6, { arc: 0.3 }); await x.move(hz.g, { x: s * 3.3, z: -0.7 }, 0.8, { arc: 0.3 });
      e.l.setText(s < 0 ? q.ra : q.rb); await Kit.pop2(x, e.l); x.caption("🧭 " + q.c); await Kit.hop(x, hz.g, 0.4); await x.wait(900); await x.move(hz.g, { x: 0, z: 2.7 }, 0.7, { arc: 1 });
    };
    x.btn("⬅️ Left", () => walk(-1), "orange"); x.btn("Right ➡️", () => walk(1), "teal"); x.btn("❓ Next question", async () => { k = (k + 1) % Q.length; ask(k); await Promise.all(sg.map((s) => Kit.pop(x, s.g))); }, "purple");
  });

  /* ================= performance: tortoise to rocket ================= */
  R("performance", (x) => {
    x.cam(0, 5.2, 12.6, 1.3);
    x.fit = 12.6;
    Kit.ground(x, 12.6, 5.8);
    x.box(12, 0.06, 1.6, 0x6b6880, { y: 0.03, z: 0.9, outline: false });
    for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) x.box(0.2, 0.07, 0.4, (i + j) % 2 ? INK : 0xfffaf0, { x: 5 + j * 0.2, y: 0.05, z: 0.3 + i * 0.4, outline: false });
    const run = x.group({ x: -5, y: 0.06, z: 0.9 });
    const tt = Kit.animal(x, "tortoise", { parent: run, ry: 1.3 });
    const acc = { wheels: x.group({ parent: run }), jet: x.group({ parent: run }), wing: x.group({ parent: run }) };
    [[-0.35, 0.35], [0.35, 0.35], [-0.35, -0.35], [0.35, -0.35]].forEach(([a, b]) => x.cyl(0.18, 0.18, 0.1, INK, { parent: acc.wheels, x: a, y: 0.1, z: b, rx: Math.PI / 2 })); x.box(1.1, 0.1, 0.7, C.red, { parent: acc.wheels, y: 0.2 });
    x.cyl(0.18, 0.22, 0.9, 0xfffaf0, { parent: acc.jet, x: -0.5, y: 0.75, rz: Math.PI / 2 }); const fl = x.cone(0.18, 0.7, C.orange, { parent: acc.jet, x: -1.25, y: 0.75, rz: Math.PI / 2, outline: false }); x.tick((dt, t) => { fl.scale.y = 0.8 + Math.sin(t * 25) * 0.3; });
    x.box(0.5, 0.06, 1.8, C.teal, { parent: acc.wing, y: 0.9, x: -0.1 });
    const list = ["wheels", "wing", "jet"]; list.forEach((k) => (acc[k].visible = false));
    const clock = x.label("⏱️ 4,200 ms", { y: 4, z: -1, size: 0.62, bg: "#fff6c9" });
    const bars = [["query", C.red], ["trips", C.orange], ["cache", C.teal]].map(([t, c], i) => { const b = x.box(0.8, 2, 0.6, c, { x: 2.8 + i * 1.1, y: 1, z: -1.8 }); x.label(t, { x: 2.8 + i * 1.1, y: 0.3, z: -1.4, size: 0.28 }); return b; });
    const set = (i, h) => Promise.all([x.scaleTo(bars[i], { x: 1, y: h, z: 1 }, 0.4, { ease: "io" }), x.move(bars[i], { y: h }, 0.4)]);
    const F = [
      ["wheels", "🗂️ An <b>index</b> instead of reading the whole table.", 310, 0, 0.12],
      ["wing", "🔁 One <b>JOIN</b> instead of 101 little trips (N+1).", 38, 1, 0.1],
      ["jet", "🧠 The hot data fits into <b>memory</b>, and only the columns we need.", 4, 2, 0.1],
    ];
    let k = 0, ms = 4200;
    const race = async () => { const d = Math.max(0.35, Math.log10(ms) * 1.25 - 0.4); await x.move(run, { x: 5.6 }, d, { ease: "lin" }); await x.wait(250); run.position.x = -5; };
    x.caption("🐢 “The page takes 4 seconds!” Don't guess. Find the biggest bar and fix <b>that</b> first.");
    x.btn("🏁 Run", async () => { x.caption(`🏁 ${ms.toLocaleString("en")} ms…`); await race(); }, "orange");
    x.btn("🔧 Next fix", async () => {
      if (k >= 3) { list.forEach((n) => (acc[n].visible = false)); k = 0; ms = 4200; clock.setText("⏱️ 4,200 ms"); await Promise.all([0, 1, 2].map((i) => set(i, 1))); x.caption("↺ Back to the poor old tortoise."); return; }
      const [n, t, m, b, h] = F[k++]; acc[n].visible = true; await Kit.pop(x, acc[n]); await set(b, h); ms = m; clock.setText(`⏱️ ${m} ms`); x.caption(`🔧 ${t} Now <b>${m} ms</b>. Measure again, then the next one.`); await race();
    }, "green");
  });

  /* ================= migrations: swap the bridge ================= */
  R("migrations", (x) => {
    x.cam(0, 5.8, 12.4, 0.9);
    x.fit = 12;
    const land = (px) => x.box(3.4, 0.8, 6, x.isDark() ? 0x4d7a45 : 0xa8dc72, { x: px, y: -0.1 }); land(-4.5); land(4.5);
    x.box(5.8, 0.1, 7, x.isDark() ? 0x24467a : 0x6ccbf5, { y: -0.45, outline: false });
    const br = (z, c, t) => { const g = x.group({ z }); for (let i = 0; i < 9; i++) x.box(0.62, 0.14, 1.2, c, { parent: g, x: -2.64 + i * 0.66, y: 0.36 }); [-0.58, 0.58].forEach((a) => x.box(6, 0.08, 0.06, 0x8a5a3b, { parent: g, y: 0.85, z: a })); x.label(t, { parent: g, y: 1.5, size: 0.34, bg: "#fffaf0" }); return g; };
    const old = br(-1.2, C.wood, "name"), neu = br(1.4, C.teal, "full_name"); neu.visible = false;
    let route = 0;
    const cols = [C.pink, C.orange, C.yellow, C.lime, C.purple];
    const ws = Array.from({ length: 5 }, (_, i) => { const a = Kit.animal(x, ["fox", "bear", "rabbit", "hedgehog", "owl"][i], { x: -6 + i * 2.6, y: 0.3, z: -1.2, s: 0.62, ry: 1.4 }); a.z = -1.2; return a; });
    x.tick((dt) => ws.forEach((w, i) => { const p = w.g.position; p.x += dt * 1.3; if (p.x > 6.2) { p.x = -6.2; w.z = route === 0 ? -1.2 : route === 2 ? 1.4 : i % 2 ? 1.4 : -1.2; } const on = Math.abs(p.x) < 3.4 ? w.z : w.z * 0.9; p.z += (on - p.z) * Math.min(1, dt * 4); p.y = Math.abs(p.x) < 2.9 ? 0.43 : 0.3; }));
    const S = [
      ["① <b>Expand</b>: build the new bridge beside the old one. Nobody is disturbed.", async () => { neu.visible = true; await Kit.pop(x, neu); }],
      ["② <b>Both</b>: the app now writes old <b>and</b> new column. Old rows are copied in small bites.", async () => { route = 1; for (let i = 0; i < 6; i++) await Kit.flyKill(x, cols[i % 5], [-2.5 + i, 0.8, -1.2], [-2.5 + i, 0.7, 1.4], 0.35, 1); }],
      ["③ <b>Switch</b>: everybody walks over the new one. Problem? The old one is still there!", async () => { route = 2; await x.wait(2600); }],
      ["④ <b>Contract</b>: days later, pull down the old bridge. Not for one second was the road closed.", async () => { ws.forEach((w) => (w.z = 1.4)); await x.wait(900); await x.move(old, { y: -2.5 }, 0.9, { ease: "in" }); old.visible = false; }],
    ];
    let k = 0;
    const reset = () => { k = 0; route = 0; old.visible = true; old.position.y = 0; neu.visible = false; ws.forEach((w) => (w.z = -1.2)); };
    x.caption("The column <code>name</code> should become <code>full_name</code>, while people keep walking. How?");
    x.btn("▶ Next step", async () => { if (k >= 4) { reset(); x.caption("↺ Once more from the start."); return; } const [t, f] = S[k++]; x.caption(t); await f(); }, "green");
    x.btn("💥 All at once", async () => {
      reset(); x.caption("💥 <code>ALTER TABLE … RENAME COLUMN</code> right now, while the old app version is still running…");
      const f = ws.filter((w) => Math.abs(w.g.position.x) < 4); await x.move(old, { y: -2 }, 0.4, { ease: "in" });
      await Promise.all(f.map((w) => Kit.say(x, w.g, "💦", 700))); x.caption("🌊 Splash! “column name does not exist”. Every request fails until the new version is everywhere."); await x.wait(1000); await x.move(old, { y: 0 }, 0.5);
    }, "red");
  });

  /* ================= backups: the time machine ================= */
  R("backups", (x) => {
    x.cam(0, 5, 12.4, 1.4);
    x.fit = 12.2;
    Kit.ground(x, 12.2, 5.8);
    const db = Kit.db(x, { x: -3.6, z: -0.6, r: 1.05, h: 0.55, label: "orders: 100" });
    const tm = x.group({ x: 0.6, z: -0.7 }); x.cyl(1.05, 1.15, 0.3, C.purple, { parent: tm, y: 0.15 }); const ring = x.torus(1, 0.12, C.teal, { parent: tm, y: 1.5 }); const r2 = x.torus(0.75, 0.07, C.yellow, { parent: tm, y: 1.5 }); const hand = x.group({ parent: tm, y: 1.5 }); x.box(0.07, 0.7, 0.07, C.red, { parent: hand, y: 0.3 }); x.label("⏳ time machine", { parent: tm, y: 3, size: 0.34, bg: "#e4d4ff" });
    let sp = 0.5; x.tick((dt) => { hand.rotation.z -= dt * sp; r2.rotation.y += dt * sp; ring.rotation.y -= dt * sp * 0.4; });
    const sf = x.group({ x: 4.4, z: -0.7 }); x.cyl(1.3, 1.45, 0.3, x.isDark() ? 0x8a7a55 : 0xffe1a1, { parent: sf, y: 0.1, seg: 9 }); x.label("🏝️ far away & locked", { parent: sf, y: 2.7, size: 0.32, bg: "#c9f7d8" }); Kit.lock(x, { parent: sf, x: 0.9, y: 0.6, z: 0.7, s: 0.8 });
    const tl = x.group({ z: 2 }); x.box(10.6, 0.08, 0.5, 0xfffaf0, { parent: tl, y: 0.05 }); const marks = [];
    let t = 0, snaps = [], rows = 100, base = -1;
    const tick1 = (c, h) => { const m = x.box(0.16, h, 0.3, c, { parent: tl, x: -5 + t * 0.42, y: 0.1 + h / 2 }); marks.push(m); t++; };
    const work = async (n) => { for (let i = 0; i < n; i++) { if (t > 22) clear(); rows++; db.lab.setText("orders: " + rows); tick1(C.yellow, 0.35); await x.wait(110); } };
    const clear = () => { marks.forEach(Kit.kill); marks.length = 0; t = 0; base = -1; };
    const snap = async () => { if (t > 18) clear(); const b = Kit.db(x, { x: -3.6, y: 0.4, z: 0.4, r: 0.42, h: 0.22, face: false, color: C.lime, color2: 0xd9f7b0 }); const k = snaps.length % 3; if (snaps[k]) Kit.kill(snaps[k].g); snaps[k] = b; await x.move(b.g, { x: 4 + (k - 1) * 0.7, y: 0.3, z: -0.6 + (k === 1 ? 0.5 : 0) }, 1, { arc: 2 }); base = rows; tick1(C.lime, 0.8); snaps = snaps.slice(0, 3); };
    x.caption("The yellow lines are the diary (WAL). A backup plus the diary = travel back to <b>any second</b>.");
    x.btn("📸 Back up", async () => { x.caption("📸 A full copy goes to a <b>far-away, locked</b> place. After that, every diary page is sent there too."); await snap(); await work(4); }, "green");
    x.btn("💥 DELETE, no WHERE", async () => {
      if (base < 0) { x.caption("📸 Let's quickly make a backup first. (In real life nobody reminds you…)"); await snap(); await work(4); }
      x.caption("💥 16:02: <code>DELETE FROM orders;</code> … oh no. And the replicas copied it at once!"); tick1(C.red, 0.8); db.paint(C.red); db.lab.setText("orders: 0 😱"); await Kit.shake(x, db.g, 0.2); await x.wait(1300);
      x.caption("⏪ Fetch the backup, replay the diary… and <b>stop one second before</b> the accident.");
      const s = snaps.filter(Boolean).pop(); const p = s.g.position.clone(); sp = -9; await x.move(s.g, { x: 0.6, y: 1.2, z: -0.3 }, 0.8, { arc: 1 });
      const n0 = base; for (let i = n0; i <= rows; i++) { db.lab.setText("orders: " + i); await x.wait(160); } await Kit.flyKill(x, C.lime, [0.6, 1.5, 0], [-3.6, 1.6, 0], 0.5, 0.6); db.paint(); sp = 0.5; await db.wobble(); await x.move(s.g, { x: p.x, y: p.y, z: p.z }, 0.6, { arc: 1 });
      x.caption(`✅ All ${rows} orders are back, as of 16:01:59. That's <b>point-in-time recovery</b>.`);
    }, "red");
    x.btn("🔥 The building burns", async () => { x.caption("🔥 Server, replica and the backup on the shelf beside it: all gone. Only the <b>island copy</b> survives. That's why “3-2-1”: one copy must be <b>elsewhere</b>."); const f = [0, 1, 2].map((i) => x.cone(0.5, 1.4, [C.orange, C.red, C.yellow][i], { x: -4.2 + i * 0.6, y: 0.7, z: 0.6, outline: false })); for (let i = 0; i < 5; i++) await Promise.all(f.map((c) => x.scaleTo(c, x.rnd(0.7, 1.3), 0.15))); f.forEach(Kit.kill); await Promise.all(snaps.filter(Boolean).map((s) => Kit.hop(x, s.g, 0.5))); }, "orange");
  });

  /* ================= operations: the cockpit ================= */
  R("operations", (x) => {
    x.cam(0, 4.4, 11.4, 1.6);
    x.fit = 11.2;
    Kit.ground(x, 11.2, 5);
    x.box(9.6, 3.2, 0.3, 0x3b3857, { y: 2, z: -1 }); x.box(9.8, 0.6, 1.4, 0x6b6880, { y: 0.3, z: -0.5 });
    const G = [["⏱️ latency", -3.4], ["🔋 CPU", -1.1], ["💾 disk", 1.2], ["👯 lag", 3.5]].map(([t, px]) => {
      const g = x.group({ x: px, y: 2.3, z: -0.8 }); x.cyl(0.95, 0.95, 0.1, 0xfffaf0, { parent: g, rx: Math.PI / 2 });
      [[C.green, 2.5], [C.yellow, 1.57], [C.red, 0.62]].forEach(([c, a]) => { const m = x.mesh(new x.T.TorusGeometry(0.74, 0.09, 6, 10, 0.9), c, { parent: g, z: 0.1, outline: false }); m.rotation.z = a - 0.45; });
      const n = x.group({ parent: g, z: 0.14 }); x.box(0.07, 0.65, 0.05, INK, { parent: n, y: 0.28 }); x.ball(0.1, C.red, { parent: g, z: 0.16 }); const l = x.label(t, { parent: g, y: -0.5, z: 0.2, size: 0.3 });
      const o = { g, n, v: 0.2, to: 0.2, l, t }; x.tick((dt, tt) => { o.v += (o.to - o.v) * Math.min(1, dt * 2.5); n.rotation.z = 1.35 - (o.v + Math.sin(tt * 3 + px) * 0.015) * 2.7; }); return o;
    });
    const bell = x.group({ x: 0, y: 4.05, z: -0.9 }); x.cone(0.3, 0.5, C.gold, { parent: bell }); x.ball(0.1, C.red, { parent: bell, y: -0.28 });
    const ow = Kit.animal(x, "owl", { x: -3.6, z: 1.3, s: 0.95, ry: 2.6, tag: "on call" });
    const calm = () => G.forEach((g) => (g.to = 0.2));
    const ring = async () => { for (let i = 0; i < 4; i++) { await x.spin(bell, { z: 0.5 }, 0.08); await x.spin(bell, { z: -0.5 }, 0.08); } await x.spin(bell, { z: 0 }, 0.08); };
    x.caption("A calm Tuesday: all needles in the green. Press a button and make it exciting.");
    x.btn("🛒 Black Friday", async () => { calm(); x.caption("🛒 Ten times the guests. CPU 75%, latency still fine: <b>no alarm</b>. That's what we have the machine for!"); G[1].to = 0.72; G[0].to = 0.38; await x.wait(2200); await Kit.say(x, ow.g, "all good 😴", 900); calm(); }, "orange");
    x.btn("🐢 Monster query", async () => { calm(); x.caption("🐢 Someone forgot an index. Latency jumps into the red: <b>users notice</b>. Ring!"); G[0].to = 0.95; G[1].to = 0.9; await x.wait(900); await ring(); x.caption("🔎 Look at the active queries → <code>pg_cancel_backend(…)</code> → peace. The index follows tomorrow, in daylight."); await Kit.say(x, ow.g, "found you!", 900); calm(); }, "red");
    x.btn("💾 Disk is filling", async () => { calm(); x.caption("💾 Slowly, slowly… a forgotten replication slot hoards WAL files."); for (let i = 0; i < 5; i++) { G[2].to = 0.3 + i * 0.12; await x.wait(380); } x.caption("🔔 “Full in <b>6 hours</b>”: a good alarm comes <b>before</b> the crash. Drop the slot, done."); await ring(); calm(); await x.wait(400); }, "purple");
  });

  /* ================= patterns: the outbox ================= */
  R("patterns", (x) => {
    x.cam(0, 5.2, 12.6, 1.2);
    x.fit = 13.8;
    Kit.ground(x, 12.8, 5.8);
    const hz = Kit.hazel(x, { x: -5.4, z: 1.2, ry: 0.8 });
    const dbx = x.group({ x: -1.7, z: -0.5 }); x.box(4.2, 0.14, 2.6, C.orange, { parent: dbx, y: 0.07 }); x.label("🗄️ one database, one transaction", { parent: dbx, y: 3, size: 0.32, bg: "#ffd9b0" });
    const t1 = Kit.blk(x, "🧾 orders", C.yellow, [-1, 0.75, -0.3], [1.7, 1.2, 1], { parent: dbx }), t2 = Kit.blk(x, "📤 outbox", C.pink, [1, 0.75, -0.3], [1.7, 1.2, 1], { parent: dbx });
    const post = Kit.animal(x, "rabbit", { x: 2, z: 1.6, s: 0.85, tag: "relay", ry: 0.5 });
    const kit = Kit.house(x, { x: 4.9, z: -0.6, color: C.mint, roof: C.green, label: "🍳 kitchen" });
    const cnt = x.label("orders 0 · pies 0", { y: 4, z: -1, size: 0.44, bg: "#c9f7d8" });
    let o = 0, p = 0; const show = () => { cnt.setColors(o === p ? "#c9f7d8" : "#ffc9cf"); cnt.setText(`orders ${o} · pies ${p}`); };
    const letter = () => x.box(0.5, 0.34, 0.08, 0xfffaf0, { x: -0.7, y: 1.7, z: -0.2 });
    const deliver = async (l) => { await x.move(post.g, { x: 0, z: 0.9 }, 0.5, { arc: 0.4 }); await x.move(l, { x: 0.35, y: 1.3, z: 1.2 }, 0.25); await Promise.all([x.move(post.g, { x: 3.8, z: 1 }, 0.8, { arc: 0.5 }), x.move(l, { x: 4.15, y: 1.3, z: 1.3 }, 0.8, { arc: 0.5 })]); await x.scaleTo(l, 0.01, 0.2); Kit.kill(l); };
    const back = () => x.move(post.g, { x: 2, z: 1.6 }, 0.4);
    const save = async () => { const a = x.ball(0.17, C.orange, { x: -5, y: 1.2, z: 1.2 }), b = x.ball(0.17, C.red, { x: -5, y: 1.2, z: 1.2 }); await Promise.all([x.move(a, { x: -2.7, y: 1.5, z: -0.3 }, 0.6, { arc: 1 }), x.move(b, { x: -0.7, y: 1.5, z: -0.3 }, 0.6, { arc: 1 })]); Kit.kill(a); Kit.kill(b); o++; show(); await Promise.all([Kit.hop(x, t1.g, 0.15), Kit.hop(x, t2.g, 0.15)]); return letter(); };
    show();
    x.caption("Save the order <b>and</b> tell the kitchen. Two systems, and a crash can come at any moment.");
    x.btn("😬 Without outbox", async () => {
      x.caption("😬 Save the order… then call the kitchen…"); await Kit.flyKill(x, C.orange, [-5, 1.2, 1.2], [-2.7, 1.5, -0.3], 0.6); o++; show(); await Kit.hop(x, t1.g, 0.15);
      const l = x.box(0.5, 0.34, 0.08, 0xfffaf0, { x: -5, y: 1.4, z: 1.4 }); await x.move(l, { x: -1, y: 3, z: 1.8 }, 0.4); x.caption("💥 <b>Crash!</b> The order exists, but the kitchen never heard of it. Bruno waits for his pie forever."); await x.move(l, { y: -2, z: 4 }, 0.5, { ease: "in" }); Kit.kill(l); await Kit.shake(x, hz.g); await x.wait(1600); o--; show();
    }, "red");
    x.btn("📤 With outbox", async () => { x.caption("📤 Order and message are saved in <b>the same transaction</b>: both or neither."); const l = await save(); await x.wait(600); x.caption("🐰 A relay picks up the messages and delivers them, at its leisure."); await deliver(l); p++; show(); await Kit.hop(x, kit.g, 0.2); await back(); }, "green");
    x.btn("💥 Relay crashes", async () => {
      const l = await save(); x.caption("💥 The relay delivers, but falls over before ticking it off…"); await deliver(l); p++; show(); await x.spin(post.g, { z: 1.4 }, 0.3); await x.wait(900); await x.spin(post.g, { z: 0 }, 0.3);
      x.caption("🔁 …so after waking up it delivers the same letter <b>again</b>."); await deliver(letter()); await Kit.say(x, kit.g, "#77? Got it already ✋", 1100, { y: 2.9 }); x.caption("✋ The kitchen knows number 77 and ignores it: <b>idempotent</b>. One pie, not two."); await back();
    }, "purple");
  });

  /* ================= case-study: the town grows ================= */
  R("case-study", (x) => {
    x.cam(0, 7.4, 13.6, 0.8);
    x.fit = 13.6;
    Kit.ground(x, 13.6, 8, { color: 0xc9eaa0 });
    const sign = x.label("🌱 100 a day", { y: 3.5, z: -2.8, size: 0.6, bg: "#fff0a0" });
    let things = [], s = 0;
    const add = (o, t) => { things.push(o); const k = o.scale.x; if (t) { o.scale.setScalar(0.01); return x.wait(t).then(() => Kit.pop(x, o, k)); } return Promise.resolve(o); };
    const app = (px, pz, t) => add(Kit.house(x, { x: px, z: pz, s: 0.75, color: [C.peach, C.cream, C.mint][things.length % 3], roof: [C.red, C.orange, C.pink][things.length % 3] }).g, t);
    const DB = (px, pz, r, label, c, c2, t) => add(Kit.db(x, { x: px, z: pz, r, h: r * 0.5, label, color: c, color2: c2, ls: 0.32 }).g, t);
    const ST = [
      ["🌱 100 a day", "🌱 One app, one Postgres, one backup. <b>Perfect.</b>", (n) => [app(-3, 1.2, n), DB(0, 0, 0.8, "🐘 Postgres", C.blue, 0x9cc4ff, n + 200)]],
      ["🌿 10,000 a day", "🌿 “The list is slow”: an index and one JOIN. Plus a <b>standby</b> that jumps in.", (n) => [app(-4.4, 0, n), app(-4.6, 2.4, n + 150), DB(2, -0.9, 0.6, "standby", C.teal, 0xa8f0f2, n + 300)]],
      ["🌳 1 million a day", "🌳 Everybody reads the same 500 snacks: a <b>cache</b> in front, and read replicas.", (n) => [DB(-1.7, 1.9, 0.5, "🟥 Redis", C.red, 0xff9aa2, n), DB(3.1, 0.2, 0.55, "replica", C.teal, 0xa8f0f2, n + 200), app(-6, 1.2, n + 350)]],
      ["🏙️ 10 million a day", "🏙️ Orders split by month. Search and reports move out and are fed by <b>CDC</b>.", (n) => [DB(0.5, 2.6, 0.5, "🔤 search", C.yellow, 0xfff0a0, n), DB(2.4, 2.4, 0.5, "📊 reports", C.orange, 0xffd09a, n + 200), app(-5.9, -0.9, n + 300)]],
      ["🌆 50 million a day", "🌆 Clicks → ScyllaDB, profiles → Aerospike. And then: <b>shards</b> by customer.", (n) => [0, 1, 2, 3].map((i) => DB(-1.6 + i * 1.1, -2.4, 0.42, i ? "" : "shards", C.blue, 0x9cc4ff, n + i * 120)).concat([DB(4.8, 1.6, 0.5, "🐙 clicks", C.purple, 0xd3b8ff, n + 400), DB(4.9, -0.6, 0.5, "🚀 profiles", C.red, 0xff9aa2, n + 550)])],
      ["🌍 100 million", "🌍 Three continents, each with a <b>home region</b>. Only very little is shared worldwide.", (n) => [(async () => { const gl = x.group({ x: 5.6, y: 3.4, z: -2.4 }); things.push(gl); const b = x.ball(0.8, C.blue, { parent: gl }); [[0.4, 0.3, 0.55], [-0.4, -0.1, 0.6], [0, -0.5, 0.5], [-0.5, 0.45, -0.4]].forEach((p) => { const l = x.ball(0.33, C.green, { parent: gl, x: p[0], y: p[1], z: p[2] }); l.scale.set(1, 0.8, 0.6); }); x.tick((dt) => { gl.rotation.y += dt * 0.6; }); await Kit.pop(x, gl); })()]],
    ];
    ST[0][2](0);
    const walkers = ["bear", "fox", "rabbit", "hedgehog", "owl", "mouse"].map((k, i) => { const a = Kit.animal(x, k, { x: -7 - i * 1.6, z: 3.3, s: 0.6, ry: 1.2 }); a.g.visible = i < 1; return a; });
    x.tick((dt) => walkers.forEach((w) => { w.g.position.x += dt * 1.2; if (w.g.position.x > 6.4) w.g.position.x = -6.6; }));
    x.caption(ST[0][1] + " Grow only when something really hurts.");
    x.btn("⏭️ Next stage", async () => {
      if (s >= 5) { things.forEach(Kit.kill); things = []; s = 0; ST[0][2](0); } else { s++; await Promise.all([Promise.all(ST[s][2](1)), x.wait(50)]); }
      walkers.forEach((w, i) => (w.g.visible = i <= s)); sign.setText(ST[s][0]); x.caption(ST[s][1]);
    }, "green");
    x.btn("🙋 Do I need all this?", async () => { x.caption("🙋 Almost certainly <b>not</b>. A single good Postgres server handles thousands of orders per second. Most shops live happily in stage 2 or 3."); await Kit.hop(x, things[1], 0.6); }, "orange");
  });

  /* ================= stories: the museum ================= */
  R("stories", (x) => {
    x.cam(0, 5, 12.4, 1.4);
    x.fit = 13.4;
    Kit.ground(x, 12.4, 5.6, { color: 0xe9dcf7 });
    for (let i = 0; i < 6; i++) { const px = -5.5 + i * 2.2; x.cyl(0.18, 0.2, 3.2, 0xfffaf0, { x: px, y: 1.6, z: -2.2 }); } x.box(12, 0.35, 0.6, 0xfffaf0, { y: 3.35, z: -2.2 });
    const E = [
      ["GitLab 2017", C.orange, "🦊 The wrong terminal: <code>rm</code> on the <b>primary</b>. Five backup methods, none worked as hoped. Lesson: <b>test your restores</b>.", (m) => { x.box(0.9, 0.6, 0.08, INK, { parent: m, y: 0.5 }); x.box(0.5, 0.06, 0.1, C.lime, { parent: m, x: -0.1, y: 0.6 }); x.box(0.3, 0.06, 0.1, C.red, { parent: m, x: -0.2, y: 0.45 }); x.box(0.3, 0.15, 0.2, C.steel, { parent: m, y: 0.1 }); }],
      ["GitHub 2018", C.blue, "🐙 A cable was cut for <b>43 seconds</b>. Two primaries, two truths, 24 hours of tidying. Lesson: automatic failover needs <b>rehearsal</b>.", (m) => { x.tube([[-0.6, 0.4, 0], [-0.3, 0.6, 0], [-0.08, 0.45, 0]], 0.06, C.red, { parent: m }); x.tube([[0.6, 0.4, 0], [0.3, 0.2, 0], [0.08, 0.42, 0]], 0.06, C.red, { parent: m }); x.ball(0.07, C.yellow, { parent: m, y: 0.46 }); }],
      ["MongoDB 2017", C.green, "🍃 Tens of thousands of databases open <b>without a password</b>. Robots emptied them. Lesson: never expose a database.", (m) => { const l = Kit.lock(x, { parent: m, y: 0.35, s: 1.2 }); l.sh.rotation.y = 0.9; l.sh.position.x = 0.1; }],
      ["Discord 2022", C.purple, "💬 <b>Trillions</b> of messages: from 177 Cassandra nodes to 72 ScyllaDB nodes. Lesson: tame hot partitions <b>before</b> the database.", (m) => { [[0, 0.25, C.pink, 0.9], [0.15, 0.6, C.sky, 0.8], [-0.1, 0.95, C.yellow, 0.7]].forEach(([a, b, c, w]) => x.box(w, 0.28, 0.14, c, { parent: m, x: a, y: b })); }],
      ["Basecamp 2018", C.red, "🔢 The id counter hit <b>2,147,483,647</b>, and the app was read-only for hours. Lesson: <b>bigint</b>!", (m) => { for (let i = 0; i < 3; i++) Kit.blk(x, "9", C.cream, [-0.38 + i * 0.38, 0.5, 0], [0.34, 0.6, 0.25], { parent: m, ls: 0.36 }); }],
    ].map(([t, c, d, f], i) => { const g = x.group({ x: -4.6 + i * 2.3, z: -0.2 }); x.cyl(0.62, 0.72, 0.9, c, { parent: g, y: 0.45 }); const m = x.group({ parent: g, y: 0.95 }); f(m); x.label(t, { parent: g, y: 0.45, z: 0.75, size: 0.27, bg: "#ffe9b8" }); x.tick((dt, tt) => { m.rotation.y = Math.sin(tt * 0.8 + i) * 0.5; }); const o = { g, m, d, t, px: -4.6 + i * 2.3 }; x.click(g, () => visit(o)); return o; });
    const ow = Kit.animal(x, "owl", { x: -5.6, z: 1.8, s: 0.9, tag: "guide", ry: 0.4 });
    let cur = -1, busy = false;
    async function visit(o) { if (busy) return; busy = true; cur = E.indexOf(o); await x.move(ow.g, { x: o.px + 0.2 }, 0.6, { arc: 0.5 }); x.caption(o.d); await Kit.hop(x, o.m, 0.4); busy = false; }
    x.caption("🏛️ The museum of famous nights without sleep. <b>Tap an exhibit</b>.");
    x.btn("➡️ Next exhibit", () => visit(E[(cur + 1) % E.length]), "orange");
  });

  /* ================= golden-rules: the trophy shelf ================= */
  R("golden-rules", (x) => {
    x.cam(0, 4.8, 12, 1.5);
    x.fit = 11.6;
    Kit.ground(x, 11.6, 5.4);
    x.box(3, 1, 2, C.gold, { y: 0.5, z: -0.8 }); x.box(3, 0.65, 2, C.steel, { x: -3.05, y: 0.33, z: -0.8 }); x.box(3, 0.4, 2, 0xd98e4f, { x: 3.05, y: 0.2, z: -0.8 });
    const cup = (px, py, c, s) => { const g = x.group({ x: px, y: py, z: -0.8, s }); x.cyl(0.35, 0.42, 0.18, INK, { parent: g, y: 0.09 }); x.cyl(0.08, 0.12, 0.5, c, { parent: g, y: 0.42 }); x.cyl(0.55, 0.25, 0.8, c, { parent: g, y: 1.05 }); [-1, 1].forEach((sd) => x.torus(0.24, 0.05, c, { parent: g, x: sd * 0.58, y: 1.1 })); x.ball(0.13, 0xffffff, { parent: g, y: 1.08, z: 0.45 }); return g; };
    const T = [
      ["🥇", cup(0, 1, C.gold, 1.15), 0, ["🔑 A primary key on every table, and real rules (NOT NULL, UNIQUE, foreign keys).", "🎒 A backup only counts once you've <b>restored</b> it.", "💉 Always parameters. Never glue text into SQL."]],
      ["🥈", cup(-3.05, 0.65, C.steel, 1), -3.05, ["🗂️ Index what you search, and check with EXPLAIN.", "⏳ Keep transactions short. Never wait for the internet inside one.", "🔐 Private network, TLS, minimal rights."]],
      ["🥉", cup(3.05, 0.4, 0xd98e4f, 1), 3.05, ["🪜 Climb slowly: query → index → cache → replica → partition → shard.", "📐 Model NoSQL by your <b>questions</b>.", "😴 Boring technology gives quiet nights."]],
    ].map(([t, g, px, r]) => { const o = { t, g, px, r, n: 0 }; x.click(g, () => go(o)); return o; });
    const hz = Kit.hazel(x, { x: -1.2, z: 1.5 }), br = Kit.animal(x, "bear", { x: 1.4, z: 1.6, s: 1.1 }); 
    const conf = async (px) => { const a = Array.from({ length: 26 }, (_, i) => x.box(0.14, 0.14, 0.03, [C.pink, C.yellow, C.teal, C.lime, C.purple, C.orange][i % 6], { x: px, y: 2.6, z: -0.4, outline: false })); await Promise.all(a.map((c) => Promise.all([x.move(c, { x: px + x.rnd(-2.6, 2.6), y: 0.1, z: x.rnd(-1, 2.4) }, x.rnd(0.9, 1.5), { arc: x.rnd(1, 2.2) }), x.spin(c, { x: x.rnd(3, 9), z: x.rnd(3, 9) }, 1.3)]))); await x.wait(250); a.forEach(Kit.kill); };
    let busy = false, k = -1;
    async function go(o) { if (busy) return; busy = true; k = T.indexOf(o); x.caption(`${o.t} ${o.r[o.n++ % 3]}`); await Promise.all([Kit.hop(x, o.g, 0.5), x.spin(o.g, { y: o.g.rotation.y + Math.PI * 2 }, 0.8)]); busy = false; }
    x.caption("🏆 You've come this far! Each cup holds three golden rules. <b>Tap them.</b>");
    x.btn("🏆 Next rule", () => go(T[(k + 1) % 3]), "orange");
    x.btn("🎉 Celebrate", async () => { x.caption("🎉 Hurray! You know how databases work, from the first acorn to a hundred million customers."); await Promise.all([conf(0), conf(-3), conf(3), Kit.hop(x, hz.g, 0.8), x.wait(200).then(() => Kit.hop(x, br.g, 0.7))]); }, "pink");
  });
})();
