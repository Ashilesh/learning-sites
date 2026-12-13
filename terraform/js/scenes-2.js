/* 3D scenes (2/4): part 3 (plan, apply & state) and part 4 (modules & big projects). Builders: top of scenes-1.js */
(function () {
  const C = Kit.C, R = Kit.register;

  /* ================= PART 3 ================= */
  R("init", (x) => {
    Kit.set(x, 10.8);
    const t = Kit.terra(x, { x: 0, z: 0.9 }), fold = x.group({ x: 3.4, z: -0.4 }); x.box(2.2, 0.12, 1.5, C.yellow, { parent: fold, y: 0.1 }); x.box(2.2, 1.2, 0.1, C.yellow, { parent: fold, y: 0.7, z: -0.75, rx: -0.15 }); x.label("📁 .terraform/", { parent: fold, y: 1.75, size: 0.34 });
    const shop = Kit.house(x, { x: -3.6, z: -0.8, w: 1.8, h: 1.2, color: C.mint, label: "🏪 Registry" }); let got = [], lock = null;
    const P = [["🔌 aws 6.75", C.orange], ["🎲 random 3.9", C.pink]];
    x.caption("Before the first day of work, Terra unpacks her tools.");
    x.btn("📦 terraform init", async () => {
      if (got.length) { x.caption("😌 Everything's still there from last time. init may run as often as you like."); return Kit.say(x, t.g, "All set!", 700); }
      for (const [i, [n, c]] of P.entries()) { x.caption(`📦 “The project needs <b>${n}</b>.” Straight from the Registry.`); const b = Kit.blk(x, n, c, [-3.6, 1, 0.6], [1.5, 0.5, 0.5], { ls: 0.27 }); await x.move(b.g, { x: 3.4, y: 0.42 + i * 0.56, z: -0.3 }, 0.9, { arc: 1.6 }); got.push(b); }
      lock = Kit.sheet(x, ["🔏 lock file", "aws = 6.75.0", "random = 3.9.1"], { x: 0.1, y: 0.75, z: 2.2, w: 1.9, color: C.teal, in: 0x7fe0e6, fg: "#1f1838", rx: -0.5 }); await Kit.pop(x, lock.g); x.caption("🔏 And she writes down the <b>exact</b> versions, with a fingerprint. This file goes into Git.");
    }, "green");
    x.btn("👯 A colleague joins", async () => { if (!lock) { x.caption("First run init yourself, so that there's a lock file."); return; } const o = Kit.benny(x, { x: 6, z: 1.8, ry: -0.8 }); await x.move(o.g, { x: 1.9 }, 0.7, { arc: 0.3 }); await Kit.say(x, o.g, "Same versions as you? 👀", 900); await Kit.hop(x, lock.g, 0.3); x.caption("👯 With the lock file everybody gets <b>the same</b> plugins. No “but it works on my machine”."); await x.move(o.g, { x: 6.2 }, 0.5); Kit.kill(o.g); }, "orange");
    x.btn("🗑️ Delete the folder", async () => { if (!got.length) return x.caption("There's nothing in it yet."); for (const g of got) await Kit.boom(x, g); got = []; if (lock) Kit.kill(lock.g); lock = null; x.caption("🗑️ <code>.terraform/</code> is only a toolbox. Gone? Run init again. Nothing bad happens."); }, "red");
  });

  R("plan", (x) => {
    Kit.set(x, 11.2);
    const PX = [-3.6, -1.2, 1.2, 3.6]; let T = []; const reset = () => { T.forEach((o) => o && Kit.kill(o.g)); T = [Kit.thing(x, "bucket", { x: PX[0], name: "photos" }), Kit.thing(x, "server", { x: PX[1], name: "shop" }), Kit.thing(x, "db", { x: PX[2], name: "orders" }), null]; }; reset(); let tags = [], on = false;
    const tag = (i, t, bg) => tags.push(x.label(t, { x: PX[i], y: 2.5, z: 0.3, size: 0.46, bg })); const clear = () => { tags.splice(0).forEach((g) => Kit.kill(g)); };
    const plan = async () => { if (on) return; on = true; T[3] = Kit.thing(x, "lb", { x: PX[3], name: "balancer", ghost: true }); await Kit.build(x, T[3]); tag(3, "+", "#8ff0b4"); x.caption("👻 <b>+</b> will be built. Still a ghost."); await x.wait(900); tag(1, "~", "#ffe08a"); await Kit.hop(x, T[1].g, 0.25); x.caption("<b>~</b> changes in place: it only gets bigger."); await x.wait(900); tag(0, "-", "#ff9aa5"); Kit.ghost(x, T[0], 0.5); x.caption("<b>-</b> will be deleted. Do you <b>want</b> that?"); await x.wait(900); tag(2, "-/+", "#ffb56b"); await Kit.shake(x, T[2].g); x.caption("<b>-/+</b> deleted <b>and</b> built anew. A database! Stop, read, think."); };
    x.caption("A plan is a look into the future. Nothing is touched yet.");
    x.btn("🔮 Show the plan", plan, "purple");
    x.btn("👍 Apply it", async () => { if (!on) { x.caption("Never without looking first! Press <b>Show the plan</b>."); return; } x.caption("🏗️ And now for real. Exactly what the plan said."); await Kit.boom(x, T[0]); T[0] = null; await x.scaleTo(T[1].g, 1.3, 0.4); await Kit.boom(x, T[2], 0xff7a6b); T[2] = Kit.thing(x, "db", { x: PX[2], name: "orders (empty!)", color: C.sky }); await Kit.build(x, T[2]); await Kit.solid(x, T[3]); clear(); x.caption("😬 All done. Also the database… and <b>the new one is empty</b>. The plan had told us."); }, "orange");
    x.btn("✋ Stop, go back", async () => { clear(); reset(); on = false; x.caption("✋ Closing a plan costs nothing. Fix the code, plan again. <b>That's what it's for.</b>"); }, "green");
  });

  R("apply", (x) => {
    Kit.set(x, 11.2);
    const crane = (px, c) => { const g = x.group({ x: px, z: -1.5 }); x.cyl(0.1, 0.16, 3.4, c, { parent: g, y: 1.7 }); const a = x.group({ parent: g, y: 3.4 }); x.box(2.4, 0.14, 0.14, c, { parent: a, x: 0.8 }); x.box(0.4, 0.4, 0.4, 0x6b6880, { parent: a, x: -0.5 }); x.cyl(0.02, 0.02, 1.1, 0x3b3857, { parent: a, x: 1.6, y: -0.55, outline: false }); return a; };
    const cr = [crane(-3.6, C.orange), crane(0.8, C.yellow)]; let sp = 0; x.tick((dt, t) => cr.forEach((c, i) => (c.rotation.y = Math.sin(t * (0.5 + sp) + i * 2) * 0.5)));
    const K = [["wall", -3], ["server", -1.2], ["db", 0.8], ["bucket", 2.6], ["lb", 4.3]]; let T = []; const clear = async () => { for (const o of T.splice(0).reverse()) await Kit.boom(x, o); };
    const go = async (stop) => { sp = 2; for (let i = T.length; i < K.length; i++) { const o = Kit.thing(x, K[i][0], { x: K[i][1], z: 0.7 }); if (i === stop) { o.paint(C.red); await Kit.build(x, o); await Kit.shake(x, o.g, 0.2); await Kit.boom(x, o, C.red); sp = 0; return false; } T.push(o); await Kit.build(x, o); } sp = 0; return true; };
    x.caption("The plan is approved. The cranes start turning.");
    x.btn("🏗️ Apply", async () => { if (T.length === 5) { x.caption("😌 Apply again? “0 added, 0 changed, 0 destroyed.”"); return; } const h = T.length; x.caption(h ? `🏗️ ${h} are standing already. Only <b>the rest</b> is built.` : "🏗️ One after the other, as the graph says."); await go(-1); x.caption(`✅ <b>Apply complete!</b> ${5 - h} added, 0 changed, 0 destroyed.`); }, "green");
    x.btn("💥 Apply with an error", async () => { await clear(); x.caption("🏗️ Off we go…"); await go(3); x.caption("💥 The bucket name is taken! <b>What's built stays.</b> Terraform doesn't roll back. Fix the name and press Apply."); }, "orange");
    x.btn("💣 Destroy", async () => { x.caption("💣 Backwards: what was built last goes first."); await clear(); }, "red");
  });

  R("playground", (x) => {
    Kit.set(x, 10.8, 5.6, [0, 5, 11.6, 1.2]);
    const desk = x.group({ z: -0.6 }); x.box(6.6, 0.2, 1.5, C.wood, { parent: desk, y: 1 }); [-3, 3].forEach((a) => x.box(0.2, 1, 1.3, 0x8a5a3b, { parent: desk, x: a, y: 0.5 }));
    const S = [["📝\ncode", C.purple], ["📒\nstate", C.yellow], ["☁️\ncloud", C.green]].map(([t, c], i) => { const g = x.group({ x: -2.2 + i * 2.2, y: 2, z: -0.9, ry: (1 - i) * 0.22 }); const b = x.box(1.9, 1.5, 0.14, 0x2a2340, { parent: g }), s = x.box(1.7, 1.3, 0.04, c, { parent: g, z: 0.08 }); x.label(t, { parent: g, z: 0.14, size: 0.4, bg: "none" }); x.cyl(0.08, 0.2, 0.4, 0x6b6880, { parent: g, y: -0.85 }); return { g, s, c }; });
    const lever = x.group({ x: 0, y: 1.15, z: 0 }); x.ball(0.16, 0x3b3857, { parent: lever }); x.cyl(0.05, 0.05, 0.7, 0xc7cbd9, { parent: lever, y: 0.35 }); x.ball(0.16, C.red, { parent: lever, y: 0.75 });
    Kit.benny(x, { x: -1.3, z: 1.3, ry: Math.PI - 0.3 }); Kit.terra(x, { x: 1.4, z: 1.3, ry: Math.PI + 0.3 });
    const set = (a) => S.forEach((s, i) => x.setColor(s.s, a[i] ? s.c : 0x6b6880)); let m = [1, 0, 0]; set(m);
    const pull = async () => { await x.spin(lever, { x: 0.9 }, 0.2); await x.spin(lever, { x: 0 }, 0.3); };
    x.caption("Your control room: three screens. Scroll down, the <b>real</b> playground is right below!");
    x.btn("🏗️ Pull the lever", async () => { await pull(); await Kit.flow(x, [-2.2, 2, -0.6], [2.2, 2, -0.6], C.green); m = [1, 1, 1]; set(m); x.caption("🟢🟢🟢 Wish, notebook and reality agree. The goal of every apply."); }, "green");
    x.btn("🐒 Drift", async () => { m = [1, 1, 0]; set(m); await Kit.shake(x, S[2].g, 0.15); x.caption("🐒 The third screen goes dark: reality has changed. Pull the lever!"); }, "orange");
    x.btn("✂️ Delete code", async () => { m = [0, m[1], m[2]]; set(m); await Kit.shake(x, S[0].g, 0.15); x.caption("✂️ The wish is gone, the thing is still there. The next apply would <b>delete</b> it."); }, "red");
  });

  R("state", (x) => {
    Kit.set(x, 11.4, 5.2, [0, 5, 12, 1.2]);
    const sh = Kit.sheet(x, ["🪣 photos", "🖥️ shop"], { x: -4.2, z: -0.4, ry: 0.35, w: 1.8 }); x.label("📝 code", { x: -4.2, y: 2.2, z: -0.4, size: 0.34 });
    const bk = Kit.book(x, { x: 0, z: 1, s: 1.35, y: 0.65 }), isle = Kit.isle(x, { x: 4, y: 0.5, r: 1.7, label: "☁️ cloud" }), T = [Kit.thing(x, "bucket", { parent: isle.g, x: -0.7, z: 0.3, s: 0.8 }), Kit.thing(x, "server", { parent: isle.g, x: 0.6, z: -0.2, s: 0.8 })]; let threads = [];
    const str = () => { if (threads.length) return; threads = [[-3.3, 1.2, 0.1, 3.3, 1.2, 0.3, C.orange], [-3.3, 0.8, 0.1, 4.6, 1.2, -0.2, C.blue]].map(([a, b, c, d, e, f, col]) => x.tube([[a, b, c], [0, 1.2, 1], [d, e, f]], 0.04, col)); };
    str(); x.caption("The notebook ties <b>your name</b> for a thing to the <b>real</b> thing.");
    x.btn("🧵 Follow the thread", async () => { if (!threads.length) { x.caption("No notebook, no thread."); return; } for (const [t, a, b, o] of [["photos → pie-photos-7f3", 1.2, 3.3, T[0]], ["shop → i-0a91c4", 0.8, 4.6, T[1]]]) { x.caption(`📒 “<b>${t}</b>. That one belongs to us.”`); await Kit.flyKill(x, C.yellow, [-3.3, a, 0.1], [0, 1.3, 1], 0.5, 0.2, 0.12); await Kit.hop(x, bk.g, 0.12); await Kit.flyKill(x, C.yellow, [0, 1.3, 1], [b, 1.3, 0.2], 0.5, 0.2, 0.12); await Kit.hop(x, o.g, 0.25); } }, "green");
    x.btn("😱 Lose the notebook", async () => { if (!bk.g.visible) return; threads.splice(0).forEach((t) => Kit.kill(t)); await x.scaleTo(bk.g, 0.01, 0.4); bk.g.visible = false; x.caption("😱 The things are still there. But Terra doesn't know them any more. Apply would build <b>everything again</b>!"); await Kit.say(x, T[1].g, "Do you know me?", 1000); }, "red");
    x.btn("💾 Get the backup", async () => { bk.g.visible = true; await x.scaleTo(bk.g, 1.35, 0.4); str(); x.caption("💾 That's why the state lives in a bucket <b>with versions</b>. Yesterday's page saves the day."); }, "blue");
  });

  R("backends", (x) => {
    Kit.set(x, 11);
    const v = x.group({ x: 0, z: -0.8, s: 0.92 }); x.box(2.8, 2.5, 1.6, 0x8f8bb0, { parent: v, y: 1.25 }); const door = x.group({ parent: v, x: -0.95, y: 1.25, z: 0.82 }); x.cyl(0.95, 0.95, 0.16, C.steel, { parent: door, x: 0.95, rx: Math.PI / 2 }); const wheel = x.group({ parent: door, x: 0.95, z: 0.14 }); x.torus(0.36, 0.06, C.gold, { parent: wheel }); [0, 1, 2].forEach((i) => x.box(0.7, 0.06, 0.06, C.gold, { parent: wheel, rz: i * 1.05, outline: false })); x.label("🪣 remote state", { parent: v, y: 2.9, size: 0.38 });
    const bk = Kit.book(x, { x: 0, y: 0.9, z: -0.2, s: 0.6, label: false }); bk.g.visible = false;
    const A = [Kit.benny(x, { x: -4, z: 1.2, ry: 0.5, tag: "Benny" }), Kit.olive(x, { x: 4, z: 1.2, ry: -0.5, tag: "Olive", s: 1.1 })], key = Kit.key(x, C.gold, { x: -0.2, y: 3.45, z: 0.3, s: 1.2 });
    const turn = (o) => Promise.all([x.spin(wheel, { z: o ? 3 : 0 }, 0.4), x.spin(door, { y: o ? -1.5 : 0 }, 0.5)]);
    const use = async (a, n, px) => { await x.move(key.g, { x: px, y: 2.5, z: 1.4 }, 0.5, { arc: 0.3 }); x.caption(`🔑 <b>${n}</b> has the key. One key, one person.`); await turn(true); bk.g.visible = true; await x.move(bk.g, { z: 1.2 }, 0.4); await Kit.hop(x, bk.g, 0.2); await x.move(bk.g, { z: -0.2 }, 0.4); bk.g.visible = false; await turn(false); await x.move(key.g, { x: -0.2, y: 3.45, z: 0.3 }, 0.4); };
    x.caption("The notebook lives in a vault now. And there's only <b>one</b> key: the lock.");
    x.btn("🦫 Benny applies", () => use(A[0], "Benny", -4), "orange"); x.btn("🦉 Olive applies", () => use(A[1], "Olive", 4), "purple");
    x.btn("⚡ Both at once!", async () => { x.caption("⚡ Both reach for the key…"); await Promise.all(A.map((a) => Kit.hop(x, a.g, 0.5))); const w = Kit.say(x, A[1].g, "⏳ locked… I'll wait", 2600); await use(A[0], "Benny", -4); await w; await use(A[1], "Olive", 4); x.caption("✅ One after the other. Nobody wrote over anybody's page."); }, "green");
  });

  R("drift", (x) => {
    Kit.set(x, 11);
    const sh = Kit.sheet(x, ["🖥️ blue", "🧱 closed"], { x: -4.2, z: -0.5, ry: 0.35, w: 1.7 }), t = Kit.terra(x, { x: -2.6, z: 1.1, ry: 0.4 }); const s = Kit.thing(x, "server", { x: 0.9, z: -0.4, s: 1.25 }), w = Kit.thing(x, "wall", { x: 3.2, z: 0.2, s: 1.2 }); let d = false, seen = false;
    x.caption("In the code: blue server, closed wall. And in reality?");
    x.btn("🐒 Clicky at night", async () => { const m = Kit.clicky(x, { x: 6, z: 1.5, ry: -0.8 }); await x.move(m.g, { x: 2 }, 0.6, { arc: 0.4 }); s.paint(C.pink); await Kit.hop(x, s.g, 0.2); await x.move(m.g, { x: 4.4 }, 0.4, { arc: 0.4 }); await x.move(w.g, { y: -0.75 }, 0.4); await x.move(m.g, { x: 6.4 }, 0.5); Kit.kill(m.g); d = true; seen = false; x.caption("🐒 “Just quickly.” Painted the server, opened the wall. <b>The code knows nothing of it.</b>"); }, "orange");
    x.btn("🔍 Plan", async () => { await Kit.flyKill(x, C.yellow, [-2.4, 1.6, 1], [0.9, 1.4, 0], 0.5); await Kit.flyKill(x, C.yellow, [-2.4, 1.6, 1], [3.2, 1, 0.4], 0.5); if (!d) { x.caption("😌 No changes. Everything as written."); return; } seen = true; x.caption("🔍 “<b>~ 2 to change.</b> Somebody was here.” Now <b>you</b> decide."); await Kit.say(x, t.g, "Drift! 👀", 900); }, "purple");
    x.btn("🔧 Repair it", async () => { if (!d) return x.caption("Nothing to repair."); s.paint(); await Promise.all([Kit.hop(x, s.g, 0.25), x.move(w.g, { y: 0 }, 0.4)]); d = false; x.caption("🔧 <b>Apply:</b> the code wins. Blue again, closed again."); }, "green");
    x.btn("✏️ Keep it", async () => { if (!d) return x.caption("There's nothing new to keep."); sh.set(0, "🖥️ pink"); sh.set(1, "🧱 open"); await Kit.hop(x, sh.g, 0.3); x.caption("✏️ Was it a good idea? Then write it <b>into the code</b>. Now both agree again, and everybody can read it."); await x.wait(2200); sh.set(0, "🖥️ blue"); sh.set(1, "🧱 closed"); s.paint(); await x.move(w.g, { y: 0 }, 0.3); d = false; }, "pink");
  });

  R("import", (x) => {
    Kit.set(x, 11.4);
    const t = Kit.terra(x, { x: -4.2, z: 1, ry: 0.5 }), bk = Kit.book(x, { x: -4.2, z: -0.9, y: 0.6, label: "📒 empty" }); const H = [["house", -1.4, -0.5, "blog"], ["db", 1.2, 0.5, "customers"], ["bucket", 3.6, -0.4, "old-photos"]].map(([k, a, b, n]) => { const o = Kit.thing(x, k, { x: a, z: b, name: "❓", color: 0xb9b6c8, ls: 0.42 }); o.n = n; return o; }); let i = 0;
    x.caption("Three old things, once clicked together. They work. But nobody has written them down.");
    x.btn("🏷️ Import the next one", async () => { if (i >= H.length) { x.caption("✅ All three are in the notebook now, and in the code. Nothing was rebuilt!"); return; } const o = H[i++]; x.caption(`🏷️ <code>import { to = … id = "${o.n}" }</code> Not built anew: only <b>given a name tag</b>.`); await Kit.flyKill(x, C.yellow, [-4, 1.5, 1], [o.g.position.x, 1.9, o.g.position.z], 0.6); o.lab.setText("🏷️ " + o.n); o.paint({ house: C.peach, db: 0xb58cff, bucket: C.orange }[o.type]); await Kit.hop(x, o.g, 0.3); await Kit.flyKill(x, C.green, [o.g.position.x, 1.9, o.g.position.z], [-4.2, 1.1, -0.8], 0.6); bk.lab.setText(`📒 ${i} of 3`); }, "green");
    x.btn("🔭 terraform query", async () => { x.caption("🔭 “What else is there in this account?” Since 1.14 Terraform can go searching by itself."); for (const o of H) { await Kit.hop(x, o.g, 0.25); } }, "blue");
    x.btn("↺ Forget again", async () => { i = 0; H.forEach((o) => { o.paint(0xb9b6c8); o.lab.setText("❓"); }); bk.lab.setText("📒 empty"); x.caption("↺ Notebook empty. The things don't care: they run on."); }, "orange");
  });

  R("state-surgery", (x) => {
    Kit.set(x, 10.8, 5.4, [0, 5.2, 11.4, 1]);
    x.box(5.6, 0.2, 2.4, C.mint, { y: 0.9 }); [[-2.5, -0.9], [2.5, -0.9], [-2.5, 0.9], [2.5, 0.9]].forEach(([a, b]) => x.cyl(0.08, 0.08, 0.9, 0x6b6880, { x: a, z: b, y: 0.45 }));
    const lamp = x.group({ y: 3.3, z: -0.6 }); x.cyl(0.3, 0.8, 0.4, C.yellow, { parent: lamp }); Kit.terra(x, { x: -3.9, z: 0.9, ry: 0.8 }); Kit.olive(x, { x: 3.9, z: 0.9, ry: -0.8, s: 1.1 });
    const card = (t, a, c) => Kit.blk(x, t, c, [a, 1.28, 0.2], [1.9, 0.5, 0.9], { ls: 0.29 }); let K = []; const deal = () => { K.forEach((k) => k && Kit.kill(k.g)); K = [card("bucket.b", -1.7, C.orange), card("db.orders", 0.3, C.pink), card("vm.old", 2.1, C.sky)]; }; deal();
    x.caption("An operation on the notebook. The patients (the real things) don't feel a thing.");
    x.btn("🏷️ moved", async () => { deal(); await x.move(K[0].g, { y: 2.2 }, 0.3); K[0].l.setText("bucket.photos"); await x.move(K[0].g, { y: 1.28 }, 0.3); x.caption("🏷️ <b>moved</b>: new name, same thing. The plan says 0 to add, 0 to destroy."); }, "green");
    x.btn("🕊️ removed", async () => { deal(); x.caption("🕊️ <b>removed</b> with <code>destroy = false</code>: crossed out in the notebook. The real machine runs on, without Terra."); await x.move(K[2].g, { x: 5, y: 2.6 }, 0.7, { arc: 0.8 }); await x.scaleTo(K[2].g, 0.01, 0.3); Kit.kill(K[2].g); K[2] = null; }, "blue");
    x.btn("✂️ Split in two", async () => { deal(); x.caption("✂️ A state has grown too big? Cut it in two. One entry moves into a <b>second</b> notebook."); const b2 = Kit.book(x, { x: 0.3, y: 0.6, z: 2.3, s: 0.9, label: "📒 data" }); await Kit.pop(x, b2.g, 0.9); await x.move(K[1].g, { y: 2.4, z: 1.4 }, 0.4); await Promise.all([x.move(K[1].g, { y: 0.7, z: 2.3 }, 0.4), x.scaleTo(K[1].g, 0.4, 0.4)]); await Kit.hop(x, b2.g, 0.2); await x.wait(1300); Kit.kill(b2.g); deal(); }, "orange");
    x.btn("🔨 By hand", async () => { x.caption("🔨 Editing the file in a text editor? <b>Please don't.</b> One comma too few, and everything shakes."); await Promise.all(K.map((k) => k && Kit.shake(x, k.g, 0.2))); }, "red");
  });

  /* ================= PART 4 ================= */
  R("modules", (x) => {
    Kit.set(x, 11.2);
    const kit = x.group({ x: -4, z: -0.5 }); x.box(2, 1, 1.4, C.red, { parent: kit, y: 0.5 }); for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) x.cyl(0.18, 0.18, 0.14, C.red, { parent: kit, x: -0.6 + i * 0.6, z: -0.35 + j * 0.7, y: 1.06 }); x.label("📦 module “shop”", { parent: kit, y: 1.7, size: 0.36 });
    let n = 0; const made = [], COL = [C.mint, C.yellow, C.pink], NM = ["pies", "cakes", "bread"];
    x.caption("A kit with everything a shop needs: wall, server, database. Packed once.");
    x.btn("📦 module “…”", async () => {
      if (n === 3) { made.splice(0).forEach((g) => Kit.kill(g)); n = 0; } const a = -0.9 + n * 2.5, g = x.group({ x: a, z: 0 }); made.push(g); x.box(2.2, 0.12, 3, COL[n], { parent: g, y: 0.06 }); x.caption(`📦 <code>module "${NM[n]}" { source = "./shop" }</code>: one block, <b>three</b> things appear.`);
      await Kit.flyKill(x, C.red, [-4, 1.3, -0.4], [a, 0.6, 0], 0.5, 1.4, 0.3); x.label(NM[n], { parent: g, y: 2.6, z: -0.8, size: 0.4 }); for (const [k, b, c] of [["server", 0, -0.8], ["db", -0.45, 0.5], ["wall", 0.45, 1.2]]) await Kit.build(x, Kit.thing(x, k, { parent: g, x: b, z: c, s: 0.75 }), 0.3); n++;
    }, "green");
    x.btn("🔧 Improve the kit", async () => { if (!n) return x.caption("Build one from the kit first."); await Kit.hop(x, kit, 0.4); x.caption("🔧 A better lock in the <b>kit</b>, and every shop made from it gets it at the next apply."); for (const g of made) { const l = Kit.lock(x, { parent: g, x: 0.6, y: 1.9, z: 0.6, s: 0.9 }); await Kit.pop(x, l.g, 0.9); } }, "orange");
    x.btn("🧹 Clear", async () => { made.splice(0).forEach((g) => Kit.kill(g)); n = 0; x.caption("🧹 And once more."); }, "red");
  });

  R("good-modules", (x) => {
    Kit.set(x, 11, 5.2);
    const f = x.group({ z: -0.7 }); x.box(3.6, 1.9, 1.8, C.purple, { parent: f, y: 0.95 }); [-1, 0, 1].forEach((i) => x.cone(0.75, 0.8, 0xb894ff, { parent: f, x: i * 1.2, y: 2.3, seg: 4, ry: Math.PI / 4 })); x.cyl(0.2, 0.25, 1.4, 0x6b6880, { parent: f, x: 1.5, y: 2.7, z: -0.5 }); x.label("module", { parent: f, y: 1, z: 1, size: 0.5 });
    const knobs = []; const set = (n) => { knobs.splice(0).forEach((k) => Kit.kill(k)); for (let i = 0; i < n; i++) { const k = x.group({ x: -2.3, y: 0.3 + (i % 8) * 0.28, z: -1.4 + Math.floor(i / 8) * 0.42 }); x.cyl(0.09, 0.09, 0.4, [C.yellow, C.pink, C.teal][i % 3], { parent: k, rz: Math.PI / 2 }); knobs.push(k); } }; set(3); const b = Kit.benny(x, { x: -4, z: 1.2, ry: 0.5 });
    const out = async (bad) => { for (let i = 0; i < 3; i++) { const o = Kit.thing(x, "bucket", { x: 2, y: 0.1, z: -0.2, s: 0.75, color: bad ? [C.red, C.grey, C.orange][i] : C.green }); await Kit.build(x, o, 0.2); x.move(o.g, { x: 3 + i * 0.9, z: 0.8 }, 0.5, { arc: 0.6 }).then(() => x.wait(1800)).then(() => Kit.kill(o.g)); await x.wait(250); } };
    x.caption("A module is a little factory. What matters are its <b>knobs</b>.");
    x.btn("😌 3 knobs", async () => { set(3); x.caption("😌 Name, environment, size. Everything else is decided <b>well</b> inside. Anybody can use it."); await Kit.say(x, b.g, "Easy!", 700); await out(false); }, "green");
    x.btn("🤯 40 knobs", async () => { set(40); x.caption("🤯 Forty variables: now it's just as hard as without a module, only with more pages to read."); await Kit.say(x, b.g, "Which one is it??", 1000); await out(true); }, "red");
    x.btn("🏷️ v1 → v2", async () => { const a = x.label("v1.4", { x: 0, y: 3.5, size: 0.6, bg: "#ffe98a" }); await x.wait(600); a.setText("v2.0"); await Kit.hop(x, a, 0.3); x.caption("🏷️ Changed a knob? New <b>main version</b>. Who still wants 1.x stays there, and nothing breaks."); await x.wait(1200); Kit.kill(a); }, "orange");
  });

  R("environments", (x) => {
    Kit.set(x, 12, 5, [0, 5, 12.4, 0.9], false);
    const E = [["🧪 dev", -4.1, 0xb8f5d0, 1], ["🎭 staging", 0, 0xffe98a, 2], ["🏬 prod", 4.1, 0xffb3c7, 3]].map(([n, a, c, k]) => { const i = Kit.isle(x, { x: a, r: 1.7, color: c, label: n }); const T = []; for (let j = 0; j < k; j++) T.push(Kit.thing(x, "server", { parent: i.g, x: (j - (k - 1) / 2) * 0.95, z: j === 1 && k === 3 ? -0.5 : 0.2, s: 0.75 + k * 0.05 })); return { i, T, a }; });
    const tag = E.map((e) => x.label("v1.0", { x: e.a, y: 2.5, size: 0.4, bg: "#fffaf0" })); let v = 0;
    x.caption("Three islands, the <b>same blueprint</b>. Only size and number differ.");
    x.btn("🚢 Send v1." + 1, async (b) => { v++; const n = "v1." + v; for (const [i, e] of E.entries()) { x.caption([`🧪 ${n} goes to <b>dev</b> first. It may break here.`, `🎭 It worked! On to <b>staging</b>: same shape as the real one.`, `🏬 And now, with approval, to <b>prod</b>. No surprise left.`][i]); if (i) await Kit.send(x, "📦 " + n, [E[i - 1].a, 2, 0.8], [e.a, 2, 0.8], 0.7); tag[i].setText(n); e.T.forEach((t) => t.paint([0x8fb4ff, C.teal, C.orange, C.pink][v % 4])); await Promise.all(e.T.map((t) => Kit.hop(x, t.g, 0.25))); await x.wait(900); } b.innerHTML = "🚢 Send v1." + (v + 1); }, "green");
    x.btn("💥 Accident in dev", async () => { x.caption("💥 Boom in dev!"); await Promise.all(E[0].T.map((t) => x.scaleTo(t.g, 0.01, 0.25))); Kit.puff(x, [E[0].a, 0.8, 0.2], C.red, 10); await x.wait(700); x.caption("😌 …and prod doesn't notice a thing. Its own island, its own state, its own account."); await Kit.hop(x, E[2].T[1].g, 0.2); await Promise.all(E[0].T.map((t) => x.scaleTo(t.g, 0.8, 0.4))); }, "red");
  });

  R("structure", (x) => {
    Kit.set(x, 11.4, 5.8, [0, 6, 12, 0.6]);
    const K = [["net", -3.8, -1.2], ["db", -1.2, -1.2], ["lb", 1.4, -1.2], ["server", 3.9, -1.2], ["bucket", -3.8, 1.2], ["box", -1.2, 1.2], ["fn", 1.4, 1.2], ["house", 3.9, 1.2]].map(([t, a, b]) => { const o = Kit.thing(x, t, { x: a, z: b, s: 0.8, w: 1.8, d: 1.2 }); o.s = 0.8; return o; }); let walls = [], split = false;
    const mk = (big) => { walls.forEach((w) => Kit.kill(w)); walls = []; const bx = (a, b, w, d, c) => { [[a, b - d / 2, w, 0.1], [a, b + d / 2, w, 0.1], [a - w / 2, b, 0.1, d], [a + w / 2, b, 0.1, d]].forEach(([p, q, r, s]) => walls.push(x.box(r, 0.35, s, c, { x: p, z: q, y: 0.17 }))); }; if (big) bx(0, 0, 10.4, 5, C.orange); else [[-2.5, -1.2, 5], [2.65, -1.2, 5]].forEach(([a, b, w], i) => bx(a, b, w, 2.2, [C.blue, C.purple][i])) || [-3.8, -1.2, 1.4, 3.9].forEach((a, i) => bx(a, 1.25, 2.3, 2.2, [C.green, C.pink, C.yellow, C.teal][i])); };
    mk(true); x.caption("Eight things in <b>one</b> fence: one big state.");
    x.btn("✂️ Put up fences", async () => { split = !split; mk(!split); x.caption(split ? "✂️ Now there are six fences: network + data, platform, and a small one for every app." : "🎒 Back to one big fence."); }, "blue");
    x.btn("💥 Red button", async () => { const hit = split ? [7] : K.map((_, i) => i); x.caption("💥 Somebody applied the wrong thing to the little house…"); const o = x.ball(0.4, C.red, { x: 3.9, y: 0.6, z: 1.2, opacity: 0.5 }); await x.scaleTo(o, split ? 3 : 24, 0.7, { ease: "out" }); Kit.kill(o); await Promise.all(hit.map((i) => { Kit.puff(x, [K[i].g.position.x, 0.6, K[i].g.position.z], C.red, 5); return x.scaleTo(K[i].g, 0.01, 0.3); })); x.caption(split ? "😌 Only <b>one</b> fence was hit. The others drink their tea." : "😱 <b>Everything</b> was in the same fence. So everything was in danger."); await x.wait(1800); await Promise.all(hit.map((i) => x.scaleTo(K[i].g, K[i].s, 0.4))); }, "red");
  });

  R("stacks", (x) => {
    Kit.set(x, 11.6, 5.2, [0, 5.4, 12, 1.1]);
    const stk = x.group({ x: -4.1, z: 0 }), L = [["🌐 network", C.blue], ["🗄️ database", C.purple], ["🥧 app", C.orange]]; L.forEach(([n, c], i) => Kit.blk(x, n, c, [0, 0.35 + i * 0.7, 0], [2, 0.6, 1.4], { parent: stk, ls: 0.32 })); x.label("📚 the stack", { parent: stk, y: 2.8, size: 0.36 });
    const D = [["dev", -1.1], ["eu", 1.5], ["us", 3.9]]; let T = []; const tower = async (i) => { const g = x.group({ x: D[i][1], z: 0.2 }); T[i] = g; x.label(D[i][0], { parent: g, y: 2.5, size: 0.42 }); for (const [j, [, c]] of L.entries()) { const b = x.box(1.5, 0.5, 1.1, c, { parent: g, y: 4 }); await x.move(b, { y: 0.3 + j * 0.6 }, 0.3, { ease: "in" }); } };
    x.caption("Network, database and app belong together. A <b>stack</b> carries all three at once.");
    x.btn("📚 Roll it out", async () => { T.forEach((t) => t && Kit.kill(t)); T = []; for (let i = 0; i < 3; i++) { x.caption(`📚 <code>deployment "${D[i][0]}"</code>: the whole tower, in the right order.`); await tower(i); } x.caption("✅ One description, three towers. No copied folders."); }, "green");
    x.btn("🆕 New version", async () => { if (!T[2]) return x.caption("Roll it out first."); for (let i = 0; i < 3; i++) { x.caption(["🧪 First dev: changes there go through <b>automatically</b>.", "🇪🇺 Then Europe, after an OK.", "🇺🇸 And America last."][i]); const b = T[i].children.filter((c) => c.isMesh)[2]; x.setColor(b, C.lime); await Kit.hop(x, T[i], 0.3); await x.wait(700); } }, "orange");
  });
})();
