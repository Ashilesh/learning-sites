/* =========================================================
   3D scenes: chapters 10-21 (clients, storage, ecosystem, vs-queues)
   Uses the shared builders defined in scenes-1.js (Kit.rail, Kit.msg, Kit.person, …).
   ========================================================= */
(function () {
  const C = Kit.C;
  const R = Kit.register;
  const PAL = [C.pink, C.blue, C.green, C.orange, C.purple, C.teal, C.red];

  /* ================= 10. Laptop ================= */
  R("laptop", (x) => {
    x.cam(0, 5.5, 10, 1);
    x.fit = 9.5;
    x.floor(5, C.cream);
    x.box(6, 0.25, 3.6, C.steel, { y: 0.12 });
    x.box(5.2, 0.05, 2.4, 0x3b3857, { y: 0.27, z: 0.3, outline: false });
    const screen = x.group({ y: 0.25, z: -1.8 });
    x.box(6, 3.6, 0.2, C.steel, { parent: screen, y: 1.8, rx: -0.15 });
    x.box(5.5, 3.1, 0.05, 0x1d1a2c, { parent: screen, y: 1.85, z: 0.12, rx: -0.15, outline: false });
    const termP = Kit.blk(x, "✍️ producer", C.pink, [-1.7, 2.9, -1.4], [1.9, 0.7, 0.1], { ls: 0.28 });
    const termC = Kit.blk(x, "📖 consumer", C.sky, [1.7, 2.9, -1.4], [1.9, 0.7, 0.1], { ls: 0.28 });
    let termC2 = null;
    let box = null;
    const run = async () => {
      if (box) { x.caption("🐳 Kafka is already running."); return; }
      box = Kit.blk(x, "🐳 kafka", C.blue, [0, 4.5, 0.3], [1.6, 1, 1.2], { ls: 0.34 });
      await x.move(box.g, { y: 0.85 }, 0.6, { ease: "out" });
      await Kit.hop(x, box.g, 0.3);
      x.caption("🐳 <code>docker run -p 9092:9092 apache/kafka</code>: a one-node Kafka (broker + controller) is up on <b>localhost:9092</b>.");
    };
    let nMsg = 0;
    x.caption("Your laptop. Press ▶ to start Kafka in Docker.");
    x.btn("▶ docker run", run, "blue");
    x.btn("✍️ Produce", async () => {
      if (!box) await run();
      const k = Kit.rk();
      x.caption(`✍️ <code>&gt; ann:${k}</code> typed into the console producer…`);
      await Kit.flyKill(x, Kit.KC[k], [-1.7, 2.6, -1.3], [0, 1.4, 0.3], 0.6, 0.8, 0.18);
      nMsg++;
      await Kit.hop(x, box.g, 0.15);
    }, "pink");
    x.btn("📖 Consume", async () => {
      if (!box || !nMsg) { x.caption("Produce something first 🙂"); return; }
      const targets = termC2 ? [termC, termC2] : [termC];
      x.caption(termC2 ? "👥 Two consumers in the same group: the partitions are <b>shared</b> between them." : "📖 The console consumer prints what it reads.");
      await Promise.all(targets.map((t) => Kit.flyKill(x, C.yellow, [0, 1.4, 0.3], [t.g.position.x, 2.6, -1.3], 0.6, 0.8, 0.16)));
    }, "green");
    x.btn("👥 + consumer", async (b) => {
      termC2 = Kit.blk(x, "📖 consumer 2", C.mint, [1.7, 1.9, -1.4], [1.9, 0.6, 0.1], { ls: 0.26 });
      await Kit.pop(x, termC2.g);
      x.caption("👥 Same <code>--group kitchen</code> in a second terminal → a <b>rebalance</b> splits the partitions.");
      b.disabled = true;
    }, "teal");
  });

  /* ================= 11. Producer factory ================= */
  R("factory", (x) => {
    x.cam(0, 9.5, 9.5, 0);
    x.fit = 12.5;
    Kit.ground(x, 13.5, 7);
    x.box(5.4, 0.3, 1, 0x4b4766, { x: -3.6, y: 0.15 });
    const ser = x.group({ x: -4.4, y: 0.3 });
    x.torus(0.75, 0.1, C.yellow, { parent: ser, y: 0.1 });
    x.label("🔤 serialize", { parent: ser, y: 1.2, size: 0.28, bg: "#fff0a0" });
    const part = x.group({ x: -2.2, y: 0.3 });
    x.torus(0.75, 0.1, C.lime, { parent: part, y: 0.1 });
    x.label("🔀 partition", { parent: part, y: 1.2, size: 0.28, bg: "#c4f4d3" });
    const binZ = [-1.6, 0, 1.6];
    const bins = binZ.map((z, i) => {
      const g = x.group({ x: 0.6, z });
      x.box(1.4, 0.12, 1.1, C.sky, { parent: g, y: 0.06 });
      [-1, 1].forEach((s) => x.box(1.4, 0.5, 0.08, C.sky, { parent: g, y: 0.3, z: s * 0.5, outline: true }));
      x.label(`P${i}`, { parent: g, x: -0.95, y: 0.4, size: 0.26, bg: "#c6ddff" });
      return { g, items: [], z };
    });
    const tower = Kit.tower(x, { x: 5, z: 0, label: "🖥️ leaders", h: 2.2 });
    let threshold = 3, compress = false, shipping = false;
    const ship = async (bin, i) => {
      const items = bin.items.splice(0);
      const truck = x.group({ x: 0.6, y: 0, z: bin.z });
      x.box(1.2, 0.5, 0.9, C.orange, { parent: truck, y: 0.45 });
      [-0.4, 0.4].forEach((wx) => [-0.45, 0.45].forEach((wz) => x.cyl(0.18, 0.18, 0.12, 0x24213a, { parent: truck, x: wx, y: 0.18, z: wz, rx: Math.PI / 2, outline: false })));
      items.forEach((m, j) => { truck.add(m.g); m.g.position.set(-0.3 + (j % 3) * 0.3, 0.9 + Math.floor(j / 3) * 0.3, 0); if (compress) m.g.scale.setScalar(0.6); });
      x.caption(`🚚 Batch for P${i} leaves${compress ? ", compressed 🗜️" : ""}: the <b>sender thread</b> ships ${items.length} records in <b>one</b> request.`);
      await x.move(truck, { x: 4, z: 0 }, 0.9, { ease: "io" });
      await Kit.hop(x, tower.g, 0.15);
      Kit.kill(truck);
      await Kit.flyKill(x, C.green, [4.6, 2, 0], [-5.8, 1.2, 0], 0.8, 1.6, 0.16);
      x.caption("✅ Ack received → every record's <b>callback</b> fires.");
    };
    const send = async () => {
      const k = Kit.rk();
      const m = Kit.msg(x, k, [-6.4, 0.55, 0], { s: 0.34, ls: 0.24 });
      await x.move(m.g, { x: -4.4 }, 0.35, { ease: "lin" });
      m.l.setText("01");
      await x.move(m.g, { x: -2.2 }, 0.3, { ease: "lin" });
      const p = KF.hashKey(k, 3);
      const bin = bins[p];
      const j = bin.items.length;
      bin.items.push(m);
      await x.move(m.g, { x: 0.3 + (j % 3) * 0.32, y: 0.35 + Math.floor(j / 3) * 0.36, z: bin.z }, 0.45, { arc: 0.6 });
      if (bin.items.length >= threshold && !shipping) { shipping = true; await ship(bin, p); shipping = false; }
    };
    x.caption("<code>send()</code> just drops records into per-partition <b>batches</b>. A background thread ships full batches.");
    x.btn("📝 send() ×6", async () => {
      for (let i = 0; i < 6; i++) { send(); await x.wait(380); }
      await x.wait(1700);
      shipping = true;
      for (let i = 0; i < 3; i++) if (bins[i].items.length && x.alive()) { x.caption("⏱ <code>linger.ms</code> ran out: the partly-full batch leaves anyway."); await x.wait(500); await ship(bins[i], i); }
      shipping = false;
    }, "pink");
    x.btn("⏱ linger: short", async (b) => {
      threshold = threshold === 3 ? 6 : 3;
      b.innerHTML = threshold === 3 ? "⏱ linger: short" : "⏱ linger: long";
      x.caption(threshold === 6 ? "⏱ Longer <code>linger.ms</code> / bigger <code>batch.size</code>: fuller trucks, fewer trips, <b>more throughput</b>, a few ms more latency." : "⏱ Short linger: trucks leave half-empty, lower latency, more requests.");
    }, "orange");
    x.btn("🗜️ compression: off", async (b) => {
      compress = !compress;
      b.innerHTML = compress ? "🗜️ compression: zstd" : "🗜️ compression: off";
      x.caption(compress ? "🗜️ Whole batches are compressed: smaller on the network <b>and</b> on disk. The broker stores them still compressed." : "🗜️ Compression off.");
    }, "teal");
  });

  /* ================= 12. Consumer group workers ================= */
  R("workers", (x) => {
    x.cam(0, 7, 12.5, 0.4);
    x.fit = 12.5;
    Kit.ground(x, 13.5, 8);
    const NP = 4;
    const rails = [0, 1, 2, 3].map((i) => Kit.rail(x, { n: 7, sp: 0.62, x: -1.4, y: 0.35, z: (i - 1.5) * 1.5, label: `P${i}`, lw: 0.5 }));
    const endX = rails[0].edge(7) + 0.2;
    const ownerMarks = rails.map((r) => x.box(0.25, 0.6, 0.7, 0x6b6880, { x: endX, y: 0.3, z: r.cz }));
    const people = [];
    let m = 2, rebal = 0;
    const mkPerson = (i) => Kit.person(x, { x: 6, z: 3.6, color: PAL[i], tag: `#${i + 1}`, bg: "#fffaf0", s: 0.75, ts: 0.3 });
    const assign = () => rails.map((r, p) => (m ? p % m : -1));
    const layout = async () => {
      const a = assign();
      while (people.length < m) { const p = mkPerson(people.length); people.push(p); }
      const moves = people.map((p, i) => {
        if (i >= m) return x.move(p.g, { x: 6.2, z: 4.2 + (i - m) * 0.4, y: -3 }, 0.5);
        const mine = a.map((o, pi) => (o === i ? pi : -1)).filter((v) => v >= 0);
        if (!mine.length) { p.tag.setText(`#${i + 1} 😴 idle`); return x.move(p.g, { x: 5.8 + (i - NP) * 0.2, z: 3.6, y: 0 }, 0.5); }
        p.tag.setText(`#${i + 1}`);
        const z = mine.reduce((s, pi) => s + rails[pi].cz, 0) / mine.length;
        return x.move(p.g, { x: 4.4, z, y: 0 }, 0.6, { arc: 0.4 });
      });
      a.forEach((o, pi) => x.setColor(ownerMarks[pi], o >= 0 ? PAL[o] : 0x6b6880));
      await Promise.all(moves);
    };
    const flow = rails.map(() => []);
    let spawnAcc = 0;
    x.tick((dt) => {
      spawnAcc += dt;
      if (spawnAcc > 0.9) {
        spawnAcc = 0;
        const p = Math.floor(Math.random() * NP);
        if (flow[p].length < 7) {
          const c = x.box(0.34, 0.34, 0.34, Kit.KC[Kit.rk()], { x: rails[p].edge(0) + 0.2, y: 0.55, z: rails[p].cz });
          flow[p].push({ c, v: 1.3 });
        }
      }
      const a = assign();
      flow.forEach((list, p) => {
        list.forEach((it, j) => {
          const stopAt = endX - 0.45 - j * 0.4;
          if (it.c.position.x < stopAt) it.c.position.x = Math.min(stopAt, it.c.position.x + dt * it.v * 1.6);
        });
        const head = list[0];
        if (head && head.c.position.x >= endX - 0.46 && a[p] >= 0 && !rebal && !head.gone) {
          head.gone = true;
          list.shift();
          const who = people[a[p]].g.position;
          x.move(head.c, { x: who.x, y: 1.1, z: who.z }, 0.35, { arc: 0.5 }).then(() => Kit.kill(head.c));
        }
      });
      if (rebal > 0) rebal = Math.max(0, rebal - dt);
    });
    layout();
    x.caption("4 partitions, a group of 2 consumers: each partition belongs to <b>one</b> member. Colours show who owns which lane.");
    x.btn("➕ Consumer", async () => {
      if (m >= 6) { x.caption("That's plenty 🙂"); return; }
      m++;
      rebal = 0.9;
      x.caption(m > NP ? `➕ ${m} consumers but only ${NP} partitions: one stands <b>idle</b> 😴. More consumers than partitions doesn't help.` : `🔄 Rebalance! ${m} consumers now share ${NP} partitions.`);
      await layout();
    }, "green");
    x.btn("➖ Consumer", async () => {
      if (m <= 0) return;
      m--;
      rebal = 0.9;
      x.caption(m ? `🔄 A consumer left (or crashed). Its partitions move to the others, who resume from the <b>committed offsets</b>.` : "No consumers: messages pile up (that's <b>lag</b>) but nothing is lost.");
      await layout();
    }, "orange");
  });

  /* ================= 13. Bookmarks & commits ================= */
  R("bookmarks", (x) => {
    x.cam(0, 5.5, 12, 0.8);
    x.fit = 12;
    Kit.ground(x, 13, 6);
    const rail = Kit.rail(x, { n: 10, sp: 0.66, x: 0, y: 0.5, label: "P0", lw: 0.5 });
    for (let i = 0; i < 10; i++) {
      const m = Kit.msg(x, Kit.KEYS[i % 5], [0, 0, 0], { s: 0.4, text: String(i), ls: 0.26 });
      const s = rail.slot(i); m.g.position.set(s.x, s.y, s.z); rail.items.push(m);
    }
    const who = Kit.person(x, { x: -4.9, z: 2, color: C.green, tag: "👩‍🍳 consumer", bg: "#c4f4d3", s: 0.85 });
    let pos = 0, committed = 0;
    const posArrow = x.label("👇 reading", { size: 0.3, bg: "#c6ddff" });
    const flag = Kit.flag(x, C.pink);
    const flagLab = x.label("💾 committed", { size: 0.26, bg: "#ffc8df" });
    const paint = (now) => {
      const ax = rail.slot(Math.min(pos, 9)).x + (pos > 9 ? 0.66 : 0);
      const fx = rail.edge(committed);
      const mv = (o, p) => (now ? o.position.set(p.x, p.y, p.z) : x.move(o, p, 0.3));
      mv(posArrow, { x: ax, y: 1.5, z: 0 });
      mv(flag.g, { x: fx, y: 0.45, z: -0.45 });
      mv(flagLab, { x: fx + 0.3, y: 1.75, z: -0.45 });
      rail.items.forEach((m, i) => x.setColor(m.b, i < pos ? 0xb8f5d0 : Kit.KC[Kit.KEYS[i % 5]]));
    };
    paint(true);
    x.caption("The consumer reads forward (👇). Its <b>committed offset</b> (🚩) is only saved when it commits.");
    x.btn("📖 Process 1", async () => {
      if (pos >= 10) { x.caption("All caught up."); return; }
      const s = rail.slot(pos);
      await Kit.flyKill(x, C.yellow, [s.x, 0.9, 0], [-4.9, 1.2, 2], 0.45, 0.8, 0.14);
      pos++; paint();
      x.caption(`✅ Processed offset ${pos - 1}. Not committed yet: the bookmark 🚩 still says <b>${committed}</b>.`);
    }, "green");
    x.btn("💾 Commit", async () => {
      committed = pos; paint();
      x.caption(`💾 Committed <b>${committed}</b> = "next, read offset ${committed}". Saved in <code>__consumer_offsets</code>.`);
    }, "pink");
    x.btn("💥 Crash & restart", async () => {
      await x.spin(who.g, { z: 1.4 }, 0.3);
      x.caption("💥 Crash! Everything in memory is gone…");
      await x.wait(700);
      await x.spin(who.g, { z: 0 }, 0.3);
      const redo = pos - committed;
      pos = committed; paint();
      x.caption(redo ? `🔁 Restarted from the committed offset <b>${committed}</b>: ${redo} record(s) will be processed <b>again</b>. That's at-least-once, so make processing idempotent!` : "🔁 Restarted exactly where it left off, because it had committed everything. 👍");
    }, "red");
    x.btn("⏪ Rewind to 0", async () => {
      pos = 0; committed = 0; paint();
      x.caption("⏪ <code>--reset-offsets --to-earliest</code>: replay everything from the start (data is still in the log).");
    }, "ghost");
  });

  /* ================= 14. Delivery stamps ================= */
  R("stamps", (x) => {
    x.cam(0, 6.5, 12, 0.6);
    x.fit = 12;
    Kit.ground(x, 13, 7.5);
    const lanes = [["🙈 at-most-once", C.red, "#ffc9cc"], ["🔁 at-least-once", C.yellow, "#fff0a0"], ["🎯 exactly-once", C.green, "#c4f4d3"]].map(([t, c, bg], i) => {
      const z = (i - 1) * 2.1;
      x.box(7, 0.1, 0.9, 0xd8d2e8, { x: 0, y: 0.05, z });
      x.label(t, { x: -2.2, y: 1.6, z, size: 0.3, bg });
      const post = Kit.blk(x, "📮", c, [-4.2, 0.6, z], [0.9, 1.2, 0.8], { ls: 0.4 });
      const house = x.group({ x: 4.3, z });
      x.box(1.3, 1, 1, C.white, { parent: house, y: 0.5 });
      x.cone(1.05, 0.7, C.red, { parent: house, y: 1.35, seg: 4, ry: Math.PI / 4 });
      return { z, post, house, got: [] };
    });
    const clear = (L) => { L.got.forEach((g) => Kit.kill(g)); L.got = []; };
    const letter = (z, xx = -3.6) => { const g = x.group({ x: xx, y: 0.8, z }); x.box(0.6, 0.4, 0.06, 0xfff3d6, { parent: g }); x.label("💌", { parent: g, z: 0.06, size: 0.3, bg: "none" }); return g; };
    x.caption("Three ways to deliver a message when the network can fail. Press each lane's button.");
    x.btn("🙈 At-most-once", async () => {
      const L = lanes[0]; clear(L);
      const g = letter(L.z);
      x.caption("🙈 Commit first, then process. A crash at the wrong moment → the message is <b>lost</b>, never retried.");
      await x.move(g, { x: 0 }, 0.6);
      await x.move(g, { y: -1.5 }, 0.5, { ease: "in" });
      Kit.kill(g);
      Kit.shake(x, L.house, 0.12);
      x.caption("🙈 Lost. No duplicates… and no letter. OK for some metrics, bad for payments.");
    }, "red");
    x.btn("🔁 At-least-once", async () => {
      const L = lanes[1]; clear(L);
      const g1 = letter(L.z);
      x.caption("🔁 Sent… delivered… but the <b>ack got lost</b>, so the sender retries…");
      await x.move(g1, { x: 3.7 }, 0.7, { arc: 0.4 });
      L.got.push(g1);
      await x.wait(250);
      const g2 = letter(L.z);
      await x.move(g2, { x: 3.7, y: 1.3 }, 0.7, { arc: 0.4 });
      L.got.push(g2);
      x.caption("🔁 Two copies arrived. <b>Nothing lost</b>, but duplicates are possible: your consumer must cope.");
    }, "orange");
    x.btn("🎯 Exactly-once", async () => {
      const L = lanes[2]; clear(L);
      const g1 = letter(L.z), g2 = letter(L.z, -3.6);
      x.caption("🎯 The same retry happens… but every letter carries an <b>id</b> (producer id + sequence, or an event id)…");
      await x.move(g1, { x: 3.7 }, 0.7, { arc: 0.4 });
      L.got.push(g1);
      await x.move(g2, { x: 3.7, y: 1.3 }, 0.7, { arc: 0.4 });
      const no = x.label("❌ seen it", { x: 3.7, y: 2, z: L.z, size: 0.3, bg: "#ffc9cc" });
      await x.wait(500);
      await x.fade(g2, 0, 0.4); Kit.kill(g2); Kit.kill(no);
      x.caption("🎯 …so the duplicate is <b>recognised and dropped</b>. The effect happens exactly once: at-least-once + dedupe.");
    }, "green");
  });

  /* ================= 15. Schema translator ================= */
  R("translator", (x) => {
    x.cam(0, 6, 12, 1);
    x.fit = 12;
    Kit.ground(x, 13, 7);
    const prod = Kit.person(x, { x: -4.6, z: 1.6, color: C.pink, tag: "✍️ producer", bg: "#ffc8df" });
    const cons = Kit.person(x, { x: 4.6, z: 1.6, color: C.blue, tag: "📖 consumer", bg: "#c6ddff" });
    const reg = Kit.tower(x, { x: 0, z: -1.8, h: 1.8, w: 2.2, color: C.purple, roof: C.yellow, label: "📖 Schema Registry" });
    const shelf = x.label("orders-value: (empty)", { x: 0, y: 3.2, z: -1.8, size: 0.28, bg: "#e2d0ff" });
    let ver = 0, ids = [];
    x.caption("Producer and consumer agree on the data format through a shared <b>registry</b>.");
    x.btn("📘 Register v1", async () => {
      if (ver) { x.caption("v1 is already registered."); return; }
      await Kit.flyKill(x, C.purple, [-4.6, 1.3, 1.6], [0, 1.4, -1.2], 0.7, 1.2, 0.2);
      ver = 1; ids = [7]; shelf.setText("orders-value: v1 (id 7)");
      x.caption("📘 Schema <b>v1</b> registered and given id <b>7</b>.");
    }, "purple");
    x.btn("📨 Send", async () => {
      if (!ver) { x.caption("Register a schema first."); return; }
      const id = ids[ids.length - 1];
      const m = Kit.msg(x, "pizza", [-4.2, 1.2, 1.6], { text: `id ${id}`, ls: 0.24, s: 0.5 });
      x.caption(`📨 The message carries just <b>magic byte + id ${id}</b> + compact bytes, not the whole schema.`);
      await x.move(m.g, { x: 4.2 }, 1, { arc: 0.8 });
      Kit.kill(m.g);
      await Kit.flyKill(x, C.blue, [4.4, 1.3, 1.6], [0.6, 1.4, -1.2], 0.6, 1, 0.14);
      await Kit.flyKill(x, C.purple, [0.6, 1.4, -1.2], [4.4, 1.3, 1.6], 0.6, 1, 0.14);
      await Kit.hop(x, cons.g, 0.4);
      x.caption(`📖 The consumer asks "what is id ${id}?" once, caches it, and decodes. 🎉`);
    }, "pink");
    x.btn("🧬 Add field + default", async () => {
      if (!ver) { x.caption("Register v1 first."); return; }
      await Kit.flyKill(x, C.green, [-4.6, 1.3, 1.6], [0, 1.4, -1.2], 0.7, 1.2, 0.2);
      ver++; ids.push(6 + ver); shelf.setText(`orders-value: v1…v${ver} (id ${ids[ids.length - 1]})`);
      await Kit.hop(x, reg.g, 0.2);
      x.caption(`✅ Adding <code>coupon</code> <b>with a default</b> is BACKWARD compatible. Registered as v${ver}.`);
    }, "green");
    x.btn("💣 Rename a field", async () => {
      if (!ver) { x.caption("Register v1 first."); return; }
      await Kit.flyKill(x, C.red, [-4.6, 1.3, 1.6], [0, 1.4, -1.2], 0.7, 1.2, 0.2);
      x.setColor(reg.body, C.red);
      await Kit.shake(x, reg.g, 0.15);
      x.setColor(reg.body, C.purple);
      x.caption("🚫 409 Incompatible: renaming <code>total</code> → <code>amount</code> would break existing readers. The registry <b>refuses</b> it, before anything breaks in production.");
    }, "red");
  });

  /* ================= 16. Shredder vs compactor ================= */
  R("shredder", (x) => {
    x.cam(0, 6.2, 12, 0.6);
    x.fit = 12;
    Kit.ground(x, 13, 7);
    const top = Kit.rail(x, { n: 9, sp: 0.66, x: 0.6, y: 0.4, z: -1.5, label: "🗑️ delete", lw: 0.85, bg: "#ffc9cc" });
    const bot = Kit.rail(x, { n: 9, sp: 0.66, x: 0.6, y: 0.4, z: 1.6, label: "🗜️ compact", lw: 0.95, bg: "#c4f4d3" });
    const shred = x.group({ x: -4.6, z: -1.5 });
    x.box(1, 0.9, 1, 0x4b4766, { parent: shred, y: 0.45 });
    x.box(0.7, 0.06, 0.2, 0x111111, { parent: shred, y: 0.92, outline: false });
    let age = 0;
    const fillTop = () => { Kit.clearRail(top); for (let i = 0; i < 9; i++) { const m = Kit.msg(x, Kit.KEYS[i % 5], [0, 0, 0], { s: 0.4, text: `d${i}`, ls: 0.22 }); const s = top.slot(i); m.g.position.set(s.x, s.y, s.z); top.items.push(m); } };
    const keys = ["A", "B", "A", "C", "B", "A", "D", "C"];
    const kc = { A: C.pink, B: C.sky, C: C.lime, D: C.yellow };
    const fillBot = () => { Kit.clearRail(bot); keys.forEach((k, i) => { const m = Kit.msg(x, k, [0, 0, 0], { s: 0.42, color: kc[k], text: `${k}${i}`, ls: 0.22 }); m.key = k; const s = bot.slot(i); m.g.position.set(s.x, s.y, s.z); bot.items.push(m); }); };
    fillTop(); fillBot();
    x.caption("Top: <b>delete</b> policy (by age). Bottom: <b>compact</b> policy (latest value per key).");
    x.btn("⏰ Time passes", async () => {
      const seg = top.items.slice(0, 3);
      if (!seg.length) { fillTop(); x.caption("New data arrived."); return; }
      age++;
      x.caption("⏰ The oldest <b>segment</b> (3 records) is older than <code>retention.ms</code>, so the whole file goes into the shredder.");
      await Promise.all(seg.map((m, i) => x.move(m.g, { x: -4.6, y: 1.2, z: -1.5 }, 0.5 + i * 0.12, { arc: 0.6 })));
      await Promise.all(seg.map((m) => x.move(m.g, { y: 0.2 }, 0.25)));
      seg.forEach((m) => Kit.kill(m.g));
      top.items.splice(0, 3);
      Kit.shake(x, shred, 0.06);
    }, "red");
    x.btn("🗜️ Compact", async () => {
      const lastIdx = {};
      bot.items.forEach((m, i) => { if (m) lastIdx[m.key] = i; });
      const doomed = bot.items.filter((m, i) => m && lastIdx[m.key] !== i);
      if (!doomed.length) { x.caption("Already compact: one record per key."); return; }
      x.caption("🗜️ The log cleaner keeps only the <b>latest</b> record for each key. Survivors keep their offsets (gaps appear).");
      await Promise.all(doomed.map((m) => x.move(m.g, { y: -0.6 }, 0.5).then(() => Kit.kill(m.g))));
      bot.items = bot.items.map((m) => (doomed.includes(m) ? null : m));
    }, "green");
    x.btn("🪦 Delete key A", async () => {
      if (bot.items.length >= 9) { x.caption("Press 🔁 Reset first."); return; }
      const m = Kit.msg(x, "A", [-5, 1.5, 1.6], { s: 0.42, color: 0x9a96ad, text: "A🪦", ls: 0.22 });
      m.key = "A";
      bot.items.push(m);
      await x.move(m.g, bot.slot(bot.items.length - 1), 0.6, { arc: 0.8 });
      x.caption("🪦 A <b>tombstone</b> (key A, value null). Press 🗜️ Compact: all older A's go; the tombstone stays a while so readers notice, then it goes too.");
    }, "purple");
    x.btn("🔁 Reset", async () => { fillTop(); fillBot(); x.caption("🔁 Fresh logs."); }, "ghost");
  });

  /* ================= 17. Disk race ================= */
  R("race", (x) => {
    x.cam(0, 7, 11, 0);
    x.fit = 11.5;
    Kit.ground(x, 12.5, 7);
    const mkTrack = (z, label, bg) => {
      x.box(10, 0.08, 1.6, 0xd8d2e8, { y: 0.04, z });
      x.label(label, { x: -3.8, y: 1.3, z: z - 0.4, size: 0.3, bg });
      const spots = [];
      for (let i = 0; i < 10; i++) spots.push(x.box(0.6, 0.06, 0.6, 0xffffff, { x: -4.4 + i * 0.98, y: 0.1, z }));
      const head = x.group({ x: -4.4, z });
      x.cyl(0.3, 0.3, 0.5, C.blue, { parent: head, y: 0.35 });
      return { z, spots, head };
    };
    const seq = mkTrack(-1.6, "📼 sequential (Kafka)", "#c4f4d3");
    const rnd = mkTrack(1.6, "🎲 random access", "#ffc9cc");
    const tSeq = x.label("⏱ 0.0 s", { x: 4.6, y: 1.3, z: -1.6, size: 0.3, bg: "#fffaf0" });
    const tRnd = x.label("⏱ 0.0 s", { x: 4.6, y: 1.3, z: 1.6, size: 0.3, bg: "#fffaf0" });
    const reset = (t) => { t.spots.forEach((s) => x.setColor(s, 0xffffff)); t.head.position.x = -4.4; };
    x.caption("A disk head writing 10 records. Press 🏁 Race.");
    x.btn("🏁 Race!", async () => {
      reset(seq); reset(rnd); tSeq.setText("⏱ 0.0 s"); tRnd.setText("⏱ 0.0 s");
      const order = [3, 8, 1, 6, 0, 9, 4, 7, 2, 5];
      let ts = 0, tr = 0;
      const a = (async () => { for (let i = 0; i < 10; i++) { await x.move(seq.head, { x: -4.4 + i * 0.98 }, 0.12, { ease: "lin" }); x.setColor(seq.spots[i], C.lime); ts += 0.1; tSeq.setText(`⏱ ${ts.toFixed(1)} s ✅`); } })();
      const b = (async () => { for (const i of order) { await x.wait(220); await x.move(rnd.head, { x: -4.4 + i * 0.98 }, 0.35); x.setColor(rnd.spots[i], C.red); tr += 0.6; tRnd.setText(`⏱ ${tr.toFixed(1)} s`); } })();
      x.caption("📼 Appending moves the head straight along. 🎲 Random writes keep <b>seeking</b> back and forth (that pause is the seek).");
      await Promise.all([a, b]);
      x.caption("🏁 Sequential wins by miles. Kafka <b>only appends</b>, so even spinning disks stream hundreds of MB/s, and recent data is served from the page cache.");
    }, "green");
  });

  /* ================= 18. Connect plug board ================= */
  R("plugboard", (x) => {
    x.cam(0, 6, 12, 0.8);
    x.fit = 12.5;
    Kit.ground(x, 13.5, 7);
    const hub = Kit.blk(x, "📔 Kafka", C.yellow, [0, 0.8, 0], [1.8, 1.6, 1.6], { ls: 0.4 });
    const db = x.group({ x: -5, z: -1.4 });
    x.cyl(0.7, 0.7, 1.4, C.sky, { parent: db, y: 0.7 });
    x.label("🐘 Postgres", { parent: db, y: 1.9, size: 0.28, bg: "#c6ddff" });
    const sinks = [["🪣 S3 lake", C.orange, -1.8], ["🔍 search", C.pink, 0], ["❄️ warehouse", C.teal, 1.8]].map(([t, c, z]) => {
      const g = x.group({ x: 5, z });
      x.cyl(0.55, 0.42, 0.9, c, { parent: g, y: 0.45 });
      x.label(t, { parent: g, y: 1.4, size: 0.26, bg: "#fffaf0" });
      return { g, plugged: false, z, t };
    });
    let srcOn = false;
    const plug = async (from, to, label, color) => {
      const mid = [(from[0] + to[0]) / 2, 0.9, (from[2] + to[2]) / 2];
      x.tube([from, mid, to], 0.06, 0x6b6880);
      const c = Kit.blk(x, label, color, mid, [1.1, 0.5, 0.5], { ls: 0.22 });
      await Kit.pop(x, c.g);
    };
    x.caption("Connectors plug systems into Kafka with <b>config</b>, not code.");
    x.btn("🔌 Debezium source", async (b) => {
      if (srcOn) return;
      srcOn = true;
      await plug([-4.4, 0.7, -1.4], [-0.9, 0.8, -0.2], "🔌 CDC", C.lime);
      x.caption("🔌 Debezium reads Postgres's change log (WAL): every insert/update/delete becomes an event.");
      b.disabled = true;
    }, "green");
    x.btn("🔌 Add a sink", async () => {
      const s = sinks.find((k) => !k.plugged);
      if (!s) { x.caption("All sinks plugged in."); return; }
      s.plugged = true;
      await plug([0.9, 0.8, 0], [4.5, 0.6, s.z], "🔌 sink", C.orange);
      x.caption(`🔌 A sink connector now copies the topic into <b>${s.t}</b>. The source didn't change at all.`);
    }, "orange");
    x.btn("📨 UPDATE a row", async () => {
      if (!srcOn) { x.caption("Plug the Debezium source first."); return; }
      x.caption("📨 <code>UPDATE orders SET status='PAID'</code> → change event → Kafka → every plugged-in sink.");
      await Kit.flyKill(x, C.sky, [-5, 1.4, -1.4], [-0.6, 1.2, 0], 0.8, 1, 0.18);
      await Kit.hop(x, hub.g, 0.2);
      await Promise.all(sinks.filter((s) => s.plugged).map((s) => Kit.flyKill(x, C.yellow, [0.6, 1.2, 0], [5, 1, s.z], 0.7, 1, 0.16)));
    }, "pink");
  });

  /* ================= 19. Streams assembly line ================= */
  R("assembly", (x) => {
    x.cam(0, 6, 12.5, 0.6);
    x.fit = 12.5;
    Kit.ground(x, 13.5, 6.5);
    x.box(11, 0.3, 1, 0x4b4766, { y: 0.15 });
    const station = (sx, text, color, bg) => {
      const g = x.group({ x: sx });
      x.box(0.2, 1.6, 0.2, color, { parent: g, y: 0.8, z: -0.7 });
      x.box(0.9, 0.2, 0.2, color, { parent: g, y: 1.5, z: -0.3 });
      x.label(text, { parent: g, y: 2.2, z: -0.7, size: 0.28, bg });
      return g;
    };
    station(-2.8, "🧹 filter", C.red, "#ffc9cc");
    station(-0.2, "🎨 mapValues", C.blue, "#c6ddff");
    station(2.4, "🧮 count / 1 min", C.purple, "#e2d0ff");
    const board = x.label("🍕 0  🍔 0  🌮 0", { x: 2.4, y: 3, z: -0.7, size: 0.32, bg: "#fff0a0" });
    const out = Kit.rail(x, { n: 4, sp: 0.6, x: 4.6, y: 0.4, z: 1.9, label: "out", lw: 0.45 });
    let counts = { pizza: 0, burger: 0, taco: 0 };
    const paint = () => board.setText(`🍕 ${counts.pizza}  🍔 ${counts.burger}  🌮 ${counts.taco}`);
    const one = async () => {
      const k = ["pizza", "burger", "taco"][Math.floor(Math.random() * 3)];
      const bad = Math.random() < 0.3;
      const m = Kit.msg(x, k, [-5.3, 0.55, 0], { s: 0.42, color: bad ? 0x777388 : Kit.KC[k], text: bad ? "💔" : Kit.EM[k] });
      await x.move(m.g, { x: -2.8 }, 0.6, { ease: "lin" });
      if (bad) { await x.move(m.g, { z: 1.6, y: -0.4 }, 0.4, { arc: 0.5 }); Kit.kill(m.g); return; }
      await x.move(m.g, { x: -0.2 }, 0.5, { ease: "lin" });
      x.setColor(m.b, C.sky);
      await x.move(m.g, { x: 2.4 }, 0.5, { ease: "lin" });
      counts[k]++; paint();
      Kit.hop(x, board, 0.15);
      await x.scaleTo(m.g, 0.01, 0.2);
      Kit.kill(m.g);
    };
    x.caption("Kafka Streams works on each event <b>as it flows</b>: filter → transform → count in a time window.");
    x.btn("▶ Run 6 events", async () => {
      x.caption("▶ Broken events (💔) are filtered out; good ones are transformed and counted. State lives in a local store (+ changelog topic).");
      const ps = [];
      for (let i = 0; i < 6; i++) { ps.push(one()); await x.wait(420); }
      await Promise.all(ps);
    }, "green");
    x.btn("🪟 Close window", async () => {
      x.caption("🪟 The 1-minute window closes: its counts are emitted as a new event to the <b>output topic</b>, and a fresh window starts.");
      const m = Kit.msg(x, "null", [2.4, 2.6, -0.7], { s: 0.5, color: C.yellow, text: `${counts.pizza}/${counts.burger}/${counts.taco}`, ls: 0.2 });
      await Kit.push(x, out, m, { arc: 0.8 });
      counts = { pizza: 0, burger: 0, taco: 0 }; paint();
    }, "purple");
  });

  /* ================= 20. Kitchens ================= */
  R("kitchens", (x) => {
    x.cam(0, 7, 11, 0.5);
    x.fit = 11;
    x.floor(5.4, C.cream);
    const pantry = Kit.blk(x, "📔 Kafka", C.yellow, [0, 0.7, 0], [1.6, 1.4, 1.4], { ls: 0.36 });
    const ks = [
      ["☕ Kafka Streams", C.pink, "#ffc8df", "A <b>library</b> inside your own Java app. No extra cluster: scale by running more copies of the app."],
      ["🧾 ksqlDB", C.sky, "#c6ddff", "A <b>SQL server</b> for streams: write <code>CREATE TABLE … AS SELECT</code> and it runs Kafka Streams for you."],
      ["🐿️ Flink", C.lime, "#c4f4d3", "A separate <b>processing cluster</b>: many sources and sinks, big state, Flink SQL, event-time windows."],
    ].map(([t, c, bg, d], i) => {
      const a = (i / 3) * Math.PI * 2 - Math.PI / 2;
      const g = x.group({ x: Math.cos(a) * 3.5, z: Math.sin(a) * 3 });
      x.box(1.8, 1.2, 1.4, c, { parent: g, y: 0.6 });
      x.cone(1.4, 0.7, c, { parent: g, y: 1.55, seg: 4, ry: Math.PI / 4 });
      x.label(t, { parent: g, y: 2.3, size: 0.3, bg });
      x.click(g, () => x.caption(d));
      return g;
    });
    x.caption("Three kitchens cooking from the same pantry. Tap a kitchen to meet it.");
    x.btn("🍳 Cook!", async () => {
      x.caption("🍳 Each reads ingredients (events) from Kafka and writes the dish (results) back to Kafka.");
      await Promise.all(ks.map((g) => Kit.flyKill(x, C.yellow, [0, 1.2, 0], [g.position.x, 1.2, g.position.z], 0.7, 1)));
      await Promise.all(ks.map((g) => Kit.hop(x, g, 0.2)));
      await Promise.all(ks.map((g, i) => Kit.flyKill(x, [C.pink, C.sky, C.lime][i], [g.position.x, 1.2, g.position.z], [0, 1.2, 0], 0.7, 1)));
    }, "orange");
  });

  /* ================= 21. Queue vs log ================= */
  R("queuevslog", (x) => {
    x.cam(0, 6.5, 12.5, 0.6);
    x.fit = 12.5;
    Kit.ground(x, 13.5, 7);
    // queue (left)
    const tube = x.cyl(0.55, 0.55, 4.6, 0xd8f0ff, { x: -3.4, y: 0.7, z: -0.4, rz: Math.PI / 2, opacity: 0.35 });
    x.label("📬 queue (SQS / RabbitMQ)", { x: -3.4, y: 1.9, z: -0.4, size: 0.28, bg: "#ffd7b3" });
    const q = [];
    const qWorkers = [Kit.person(x, { x: -6.2, z: 0.6, color: C.orange, tag: "👷", bg: "#ffd7b3", s: 0.7 }), Kit.person(x, { x: -6.2, z: -1.4, color: C.orange, tag: "👷", bg: "#ffd7b3", s: 0.7 })];
    const qSlot = (i) => ({ x: -1.6 - i * 0.55, y: 0.7, z: -0.4 });
    // log (right)
    const rail = Kit.rail(x, { n: 7, sp: 0.6, x: 3.2, y: 0.4, z: -0.4, label: "📔 log", lw: 0.6 });
    x.label("📔 Kafka topic", { x: 3.2, y: 1.9, z: -0.4, size: 0.28, bg: "#e2d0ff" });
    const readers = [];
    const mkReader = (color, fz, tag) => { const f = Kit.flag(x, color, { x: rail.edge(0), y: 0.35, z: -0.4 + fz }); const p = Kit.person(x, { x: 6.2, z: fz * 3, color, tag, bg: "#fffaf0", s: 0.7 }); const r = { f, p, idx: 0, fz }; readers.push(r); return r; };
    mkReader(C.green, -0.42, "👩‍🍳");
    mkReader(C.teal, 0.42, "📊");
    const moveFlag = (r) => x.move(r.f.g, { x: rail.edge(Math.min(r.idx, rail.items.length)) }, 0.3);
    x.caption("Left: a <b>queue</b>. Right: a <b>log</b>. Send the same letters to both and compare.");
    x.btn("📨 Send to both", async () => {
      const k = Kit.rk();
      const a = Kit.msg(x, k, [-0.6, 2.4, -0.4], { s: 0.4 });
      const b = Kit.msg(x, k, [0.6, 2.4, -0.4], { s: 0.4 });
      if (q.length >= 5) { Kit.kill(a.g); } else { q.push(a); x.move(a.g, qSlot(q.length - 1), 0.5, { arc: 0.5 }); }
      if (rail.items.length >= rail.n) { Kit.kill(b.g); x.caption("The log demo is full: press 🔁 to reset."); return; }
      await Kit.push(x, rail, b, { arc: 0.5 });
    }, "pink");
    let wi = 0;
    x.btn("👷 Queue: work", async () => {
      const m = q.shift();
      if (!m) { x.caption("📬 The queue is empty: every message was taken and <b>deleted</b>. No replay possible."); return; }
      q.forEach((it, i) => x.move(it.g, qSlot(i), 0.3));
      const w = qWorkers[wi++ % 2];
      await x.move(m.g, { x: w.g.position.x, y: 1.2, z: w.g.position.z }, 0.5, { arc: 0.6 });
      await x.fade(m.g, 0, 0.3); Kit.kill(m.g);
      x.caption("👷 One worker took it, acked it… and it's <b>gone</b>. Each message goes to exactly one worker.");
    }, "orange");
    x.btn("📖 Log: read", async () => {
      let any = false;
      await Promise.all(readers.map(async (r) => {
        if (r.idx >= rail.items.length) return;
        any = true;
        const s = rail.slot(r.idx); r.idx++; moveFlag(r);
        await Kit.flyKill(x, C.yellow, [s.x, 0.9, s.z], [r.p.g.position.x, 1.1, r.p.g.position.z], 0.5, 0.6, 0.13);
      }));
      x.caption(any ? "📖 <b>Both</b> readers got the same message, and it's <b>still there</b>. Each just moved its bookmark." : "📖 Readers are caught up. Send more!");
    }, "green");
    x.btn("🔁", async () => { q.forEach((m) => Kit.kill(m.g)); q.length = 0; Kit.clearRail(rail); readers.forEach((r) => { r.idx = 0; moveFlag(r); }); x.caption("🔁 Reset."); }, "ghost");
  });
})();
