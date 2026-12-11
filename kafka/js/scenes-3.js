/* =========================================================
   3D scenes: chapters 22-32 (production, thinking like an architect)
   Uses the shared builders defined in scenes-1.js.
   ========================================================= */
(function () {
  const C = Kit.C;
  const R = Kit.register;

  /* ================= 22. Event-driven microservice town ================= */
  R("microtown", (x) => {
    x.cam(0, 8, 11, 0);
    x.fit = 12;
    x.floor(5.8, C.cream);
    const rail = Kit.rail(x, { n: 6, sp: 0.6, x: 0, y: 0.35, label: "orders", lw: 0.7 });
    const shop = Kit.tower(x, { x: -4.4, z: 0, h: 1.6, color: C.pink, roof: C.red, label: "🛒 shop", bg: "#ffc8df" });
    const svc = [["💳 payments", C.green, "#c4f4d3", 2.4, -2.6], ["📧 email", C.sky, "#c6ddff", 4.4, -0.2], ["📦 stock", C.orange, "#ffd7b3", 3.4, 2.4], ["📊 analytics", C.purple, "#e2d0ff", -0.6, 3]].map(([t, c, bg, sx, sz]) => ({ t, ...Kit.tower(x, { x: sx, z: sz, h: 1.4, w: 1.2, color: c, roof: C.yellow, label: t, bg, ls: 0.28 }), sx, sz, backlog: 0, badge: null }));
    const email = svc[1];
    let n = 0;
    const deliver = (s, k) => Kit.flyKill(x, Kit.KC[k], [rail.cx + 1.5, 0.8, 0], [s.sx, 1.3, s.sz], 0.6, 1.2, 0.15).then(() => Kit.hop(x, s.g, 0.15));
    x.caption("The shop doesn't call anyone. It just announces <b>OrderPlaced</b>; each service listens on its own.");
    x.btn("🛒 Place order", async () => {
      const k = Kit.rk();
      n++;
      await Kit.hop(x, shop.g, 0.2);
      const m = Kit.msg(x, k, [-4.4, 1.8, 0], { s: 0.4 });
      await Kit.push(x, rail, m, { arc: 0.7 });
      await Promise.all(svc.map((s) => {
        if (s.dead) { s.backlog++; s.badge.setText(`😴 ${s.backlog} waiting`); return null; }
        return deliver(s, k);
      }));
      x.caption(email.dead ? "🛒 Order #" + n + " done! Email is down, but the shop didn't notice. Its events simply wait in the topic." : `🛒 Order #${n}: one event, four services react. The shop knows none of them.`);
    }, "pink");
    x.btn("💥 Email down", async (b) => {
      if (email.dead) return;
      await Kit.dieTower(x, email);
      email.badge = x.label("😴 0 waiting", { x: email.sx, y: 2.7, z: email.sz, size: 0.26, bg: "#ffc9cc" });
      x.caption("💥 The email service crashed. Keep placing orders!");
    }, "red");
    x.btn("🔁 Email back", async () => {
      if (!email.dead) { x.caption("Email is fine."); return; }
      await Kit.reviveTower(x, email);
      const k = email.backlog;
      email.backlog = 0;
      for (let i = 0; i < k; i++) { deliver(email, Kit.rk()); await x.wait(220); }
      Kit.kill(email.badge); email.badge = null;
      x.caption(k ? `🔁 Back up: it resumes from its committed offset and sends all ${k} missed emails. Nothing lost.` : "🔁 Back up. Nothing was missed.");
    }, "green");
  });

  /* ================= 23. Hot partition ================= */
  R("hotpart", (x) => {
    x.cam(0, 6, 11.5, 1.2);
    x.fit = 11;
    Kit.ground(x, 12, 6);
    const NP = 4;
    const cols = [];
    for (let p = 0; p < NP; p++) {
      const g = x.group({ x: -3 + p * 2, z: 0 });
      x.box(1.3, 0.1, 1.3, C.purple, { parent: g, y: 0.05 });
      x.label(`P${p}`, { parent: g, y: 0.4, z: 0.9, size: 0.3, bg: "#e9ddff" });
      cols.push({ g, stack: [], cx: -3 + p * 2 });
    }
    const bar = x.box(9, 0.05, 0.05, C.red, { y: 3.3, outline: false });
    x.label("💥 too much!", { x: 4.6, y: 3.5, size: 0.26, bg: "#ffc9cc" });
    let salted = false;
    const clear = () => cols.forEach((c) => { c.stack.forEach((m) => Kit.kill(m)); c.stack = []; });
    const drop = async (p, color) => {
      const c = cols[p];
      const h = c.stack.length;
      if (h >= 13) { Kit.shake(x, c.g, 0.1); return; }
      const b = x.box(1, 0.22, 1, color, { x: c.cx, y: 5, z: 0 });
      c.stack.push(b);
      await x.move(b, { y: 0.22 + h * 0.24 }, 0.45, { ease: "in" });
    };
    x.caption("Keys pick partitions. What if one key is <b>way</b> more popular than the others?");
    x.btn("🌶️ Black Friday", async () => {
      clear();
      x.caption(salted ? "🧂 Hot key <code>store-42</code> is now <code>store-42#0…3</code>: its load spreads over all partitions." : "🌶️ Every order uses key <code>store-42</code> (the mega store) → all of them hash to <b>one</b> partition.");
      for (let i = 0; i < 26; i++) {
        const hot = Math.random() < 0.75;
        const p = hot ? (salted ? i % NP : 2) : Math.floor(Math.random() * NP);
        drop(p, hot ? C.red : C.sky);
        await x.wait(90);
      }
      await x.wait(500);
      if (!salted) x.caption("🔥 P2 overflows: its broker and its one consumer can't keep up, while the others are idle. That's a <b>hot partition</b>.");
    }, "red");
    x.btn("🧂 Salt the key", async (b) => {
      salted = !salted;
      b.innerHTML = salted ? "🧂 Salted ✓" : "🧂 Salt the key";
      x.caption(salted ? "🧂 Key = <code>store-42#</code> + random 0-3. Load spreads out, <b>but</b> per-key order is lost across the 4 sub-keys. Only do it when order doesn't matter (or re-merge later)." : "Salt removed: one key → one partition again.");
    }, "orange");
    x.btn("🧹 Clear", async () => { clear(); x.caption("🧹 Cleared."); }, "ghost");
    void bar;
  });

  /* ================= 24. Failover ================= */
  R("failover", (x) => {
    x.cam(0, 7.5, 11, 0.6);
    x.fit = 12;
    const zones = [["🅰️ zone a", -3.8, 0xffe6f1], ["🅱️ zone b", 0, 0xe2f0ff], ["🅲 zone c", 3.8, 0xe3f9e9]].map(([t, zx, col]) => {
      x.box(3.4, 0.2, 4.2, x.isDark() ? 0x34305a : col, { x: zx, y: -0.1 });
      x.label(t, { x: zx, y: 0.2, z: 2.3, size: 0.3, bg: "#fffaf0" });
      return { zx };
    });
    const towers = zones.map((z, i) => Kit.tower(x, { x: z.zx, z: -0.4, label: `broker ${i + 1}`, h: 2 }));
    // leader crowns per partition: P0 on b1, P1 on b2, P2 on b3; replicas everywhere (RF=3)
    let leaders = [0, 1, 2];
    const crowns = [0, 1, 2].map((p) => x.label(`👑 P${p}`, { size: 0.26, bg: "#fff0a0" }));
    const place = (now) => crowns.forEach((c, p) => {
      const t = towers[leaders[p]];
      const k = leaders.slice(0, p).filter((l) => l === leaders[p]).length;
      const pos = { x: t.g.position.x - 0.5 + k * 0.6, y: 3.55 + k * 0.3, z: -0.4 };
      now ? c.position.set(pos.x, pos.y, pos.z) : x.move(c, pos, 0.6, { arc: 0.8 });
    });
    place(true);
    const app = Kit.person(x, { x: 0, z: 2.6, color: C.pink, tag: "📱 app", bg: "#ffc8df", s: 0.8 });
    const reelect = async () => {
      const alive = towers.map((t, i) => (t.dead ? -1 : i)).filter((i) => i >= 0);
      if (!alive.length) return false;
      leaders = leaders.map((l, p) => (towers[l].dead ? alive[p % alive.length] : l));
      place();
      return true;
    };
    x.caption("3 brokers in 3 zones, every partition copied 3 times (RF=3, min.insync.replicas=2).");
    x.btn("💥 Kill broker 1", async () => {
      if (towers[0].dead) return;
      await Kit.dieTower(x, towers[0]);
      await x.wait(300);
      await reelect();
      x.caption("💥 Broker 1 died. The controller makes an in-sync follower the new 👑 leader in about a second. Clients retry and carry on.");
    }, "red");
    x.btn("🌪️ Lose zone b", async () => {
      if (towers[1].dead) return;
      await Kit.dieTower(x, towers[1]);
      await x.wait(300);
      const ok = await reelect();
      const live = towers.filter((t) => !t.dead).length;
      x.caption(live >= 2 ? "🌪️ A whole zone is gone… 2 replicas remain, so writes with <code>acks=all</code> still succeed." : ok ? "⚠️ Only one broker left: reads work, but <code>acks=all</code> writes are <b>refused</b> (fewer than min.insync.replicas = 2). Safety over availability." : "Everything is down!");
    }, "orange");
    x.btn("📨 Write", async () => {
      const live = towers.filter((t) => !t.dead);
      if (!live.length) { x.caption("Nobody home."); return; }
      const lead = towers[leaders[0]];
      await Kit.flyKill(x, C.pink, [0, 1.3, 2.6], [lead.g.position.x, 1.4, -0.4], 0.6, 1);
      if (live.length < 2) {
        await Kit.shake(x, lead.g, 0.12);
        x.caption("❌ <code>NotEnoughReplicas</code>: the leader won't confirm a write it can't copy. The producer retries until a broker returns.");
        return;
      }
      await Promise.all(live.filter((t) => t !== lead).map((t) => Kit.flyKill(x, C.yellow, [lead.g.position.x, 1.4, -0.4], [t.g.position.x, 1.4, -0.4], 0.5, 0.8, 0.12)));
      await Kit.flyKill(x, C.green, [lead.g.position.x, 1.4, -0.4], [0, 1.3, 2.6], 0.5, 1, 0.13);
      await Kit.hop(x, app.g, 0.3);
      x.caption(`✅ Written to ${live.length} replicas and acked.`);
    }, "pink");
    x.btn("🔁 Heal", async () => {
      for (const t of towers) if (t.dead) await Kit.reviveTower(x, t);
      leaders = [0, 1, 2];
      place();
      x.caption("🔁 Brokers back. They catch up as followers, then <b>preferred leader election</b> rebalances the 👑s.");
    }, "green");
  });

  /* ================= 25. Mixing desk ================= */
  R("mixer", (x) => {
    x.cam(0, 7.5, 10, 0.6);
    x.fit = 11;
    x.box(9.4, 0.4, 4.6, 0x3b3857, { y: 0.2 });
    const knobs = [
      ["linger.ms", "⏱", [0, 5, 20]],
      ["batch.size", "📦", ["16K", "64K", "256K"]],
      ["compression", "🗜️", ["none", "lz4", "zstd"]],
      ["acks", "✅", ["0", "1", "all"]],
    ];
    const st = [1, 0, 0, 2];
    const sliders = knobs.map(([name, em, vals], i) => {
      const sx = -4 + i * 1.5;
      x.box(0.2, 0.06, 2.6, 0x1d1a2c, { x: sx, y: 0.43, z: -0.2, outline: false });
      const k = x.box(0.6, 0.3, 0.4, C.yellow, { x: sx, y: 0.55, z: 0 });
      const lab = x.label(`${em} ${name}`, { x: sx, y: 0.6, z: 1.7, size: 0.22, bg: "#fffaf0" });
      const v = x.label(String(vals[st[i]]), { x: sx, y: 1.2, z: -1.6, size: 0.24, bg: "#fff0a0" });
      return { k, v, sx, vals, lab };
    });
    x.label("🚀 speed · 🐢 delay · 🛡️ safety", { x: 2.8, y: 2.9, z: -1.6, size: 0.24, bg: "#fffaf0" });
    const meters = [["🚀", C.green], ["🐢", C.orange], ["🛡️", C.sky]].map(([t, c], i) => {
      const mx = 1.85 + i * 0.95;
      const b = x.box(0.6, 1, 0.6, c, { x: mx, y: 0.9, z: -0.8 });
      x.label(t, { x: mx, y: 0.75, z: 0.2, size: 0.34, bg: "none" });
      return b;
    });
    const score = () => {
      const [l, b, c, a] = st;
      const thr = 1 + l * 0.6 + b * 0.6 + c * 0.7 - (a === 2 ? 0.3 : 0);
      const lat = 0.6 + l * 0.8 + (a === 2 ? 0.6 : a === 1 ? 0.3 : 0) + c * 0.1;
      const saf = a === 0 ? 0.3 : a === 1 ? 1.2 : 2.6;
      return [thr, lat, saf];
    };
    const paint = () => {
      const s = score();
      sliders.forEach((sl, i) => { x.move(sl.k, { z: 0.9 - st[i] * 1.1 }, 0.3); sl.v.setText(String(sl.vals[st[i]])); });
      meters.forEach((m, i) => { const h = Math.max(0.2, s[i] * 0.6); m.scale.y = h; m.position.y = 0.4 + h / 2; });
    };
    sliders.forEach((sl, i) => x.click(sl.k, () => { st[i] = (st[i] + 1) % 3; paint(); x.caption(`🎚️ <code>${knobs[i][0]}=${sl.vals[st[i]]}</code>`); }));
    paint();
    x.caption("Every setting is a trade-off. Tap a yellow slider (or use the presets) and watch the meters.");
    x.btn("🚀 Max throughput", async () => { st.splice(0, 4, 2, 2, 2, 1); paint(); x.caption("🚀 Long linger, big batches, zstd: huge throughput, a little more latency. (acks=1 risks losing a few records if a leader dies.)"); }, "green");
    x.btn("⚡ Low latency", async () => { st.splice(0, 4, 0, 0, 0, 1); paint(); x.caption("⚡ No waiting, small batches: every record goes right away. More requests, less throughput."); }, "orange");
    x.btn("🛡️ Safe default", async () => { st.splice(0, 4, 1, 1, 1, 2); paint(); x.caption("🛡️ The modern default: acks=all + idempotence, linger 5 ms, lz4. Safe and still fast. Start here."); }, "blue");
  });

  /* ================= 26. Gauges ================= */
  R("gauges", (x) => {
    x.cam(0, 4.5, 10, 1.4);
    x.fit = 10.5;
    Kit.ground(x, 11, 4);
    const names = [["🧬 Under-replicated", "#ffc8df"], ["⏳ Consumer lag", "#c6ddff"], ["💽 Disk used", "#ffd7b3"], ["🧠 Active controller", "#c4f4d3"]];
    const gs = names.map(([t, bg], i) => {
      const g = x.group({ x: -3.9 + i * 2.6, y: 1.6 });
      x.cyl(1, 1, 0.2, C.white, { parent: g, rx: Math.PI / 2 });
      [C.green, C.yellow, C.red].forEach((c, j) => { const a = Math.PI * (0.85 - j * 0.35); x.box(0.18, 0.08, 0.05, c, { parent: g, x: Math.cos(a) * 0.78, y: Math.sin(a) * 0.78, z: 0.12, rz: a, outline: false }); });
      const needle = x.group({ parent: g, z: 0.14 });
      x.box(0.06, 0.75, 0.04, 0x24213a, { parent: needle, y: 0.37, outline: false });
      x.ball(0.08, 0x24213a, { parent: g, z: 0.15 });
      x.label(t, { parent: g, y: -1.4, size: 0.24, bg });
      const v = x.label("0", { parent: g, y: -0.5, z: 0.2, size: 0.26, bg: "none" });
      return { g, needle, v };
    });
    const set = (i, frac, text) => { gs[i].target = Math.PI * 0.5 - frac * Math.PI; gs[i].v.setText(text); };
    x.tick((dt) => gs.forEach((g) => { if (g.target !== undefined) g.needle.rotation.z += (g.target - g.needle.rotation.z) * Math.min(1, dt * 6); }));
    const healthy = () => { set(0, 0.05, "0"); set(1, 0.1, "12"); set(2, 0.3, "38%"); set(3, 0.5, "1 ✓"); };
    gs.forEach((g) => (g.needle.rotation.z = Math.PI * 0.5));
    healthy();
    x.caption("The four dials every Kafka on-call watches. Try the scenarios.");
    x.btn("💥 Broker down", async () => { healthy(); set(0, 0.9, "48"); x.caption("💥 <b>Under-replicated partitions &gt; 0</b>: some copies are missing. Page someone if it lasts more than a few minutes."); }, "red");
    x.btn("🐌 Slow consumer", async () => { healthy(); for (let i = 0; i < 4; i++) { set(1, 0.3 + i * 0.2, `${(i + 1) * 9}k`); await x.wait(450); } x.caption("🐌 <b>Lag keeps growing</b>: consumers fall behind. Scale them (up to #partitions) or speed up processing. Alert on lag <i>trend</i> / time-lag."); }, "orange");
    x.btn("💽 Disk filling", async () => { healthy(); set(2, 0.92, "91%"); x.caption("💽 Disk at 91%: when it's full the broker stops. Shorten retention, add brokers, or use tiered storage <b>before</b> 85%."); }, "purple");
    x.btn("🧠 Split brain?", async () => { healthy(); set(3, 0.95, "0 ❌"); x.caption("🧠 Active controller count must be exactly <b>1</b> across the cluster. 0 means no one can elect leaders."); }, "teal");
    x.btn("✅ Healthy", async () => { healthy(); x.caption("✅ All calm."); }, "green");
  });

  /* ================= 27. Security castle ================= */
  R("castle", (x) => {
    x.cam(0, 6.5, 11.5, 0.8);
    x.fit = 12;
    Kit.ground(x, 13, 7);
    const castle = x.group({ x: 3.2 });
    x.box(3.4, 2, 3, C.steel, { parent: castle, y: 1 });
    [[-1.6, -1.4], [1.6, -1.4], [-1.6, 1.4], [1.6, 1.4]].forEach(([a, b]) => { x.cyl(0.4, 0.4, 2.8, C.steel, { parent: castle, x: a, y: 1.4, z: b }); x.cone(0.55, 0.7, C.red, { parent: castle, x: a, y: 3.15, z: b }); });
    x.label("🏰 Kafka cluster", { parent: castle, y: 3.6, size: 0.32, bg: "#fffaf0" });
    const gate = x.box(0.1, 1.3, 1.2, C.wood, { parent: castle, x: -1.72, y: 0.65 });
    const rooms = [["orders", C.lime, -0.8], ["payments", C.pink, 0.8]].map(([t, c, z]) => { const b = x.box(0.8, 0.5, 0.8, c, { parent: castle, x: 0.4, y: 2.25, z }); x.label("🔒 " + t, { parent: castle, x: 0.4, y: 2.8, z, size: 0.22, bg: "#fffaf0" }); return b; });
    const hero = Kit.person(x, { x: -5, z: 0, color: C.blue, tag: "📱 app", bg: "#c6ddff", s: 0.8 });
    const spy = Kit.person(x, { x: -5, z: 2.2, color: C.dark, tag: "🕵️ spy", bg: "#ddd", s: 0.7 });
    let tls = false, auth = false, acl = false;
    let tunnel = null;
    x.caption("Three locks: 🔐 <b>encrypt</b> the road (TLS), 🪪 <b>prove who you are</b> (SASL/mTLS), 🚪 <b>allow only some rooms</b> (ACLs).");
    x.btn("🔐 TLS", async (b) => {
      if (tls) return;
      tls = true;
      tunnel = x.cyl(0.6, 0.6, 6.2, C.sky, { x: -1.9, y: 0.6, z: 0, rz: Math.PI / 2, opacity: 0.35 });
      await Kit.pop(x, tunnel);
      x.caption("🔐 The road is now a sealed tunnel: the 🕵️ can't read or change anything on the wire.");
      b.disabled = true;
    }, "blue");
    x.btn("🪪 Authenticate", async (b) => {
      if (auth) return;
      auth = true;
      const id = x.label("🪪 user: orders-app", { parent: hero.g, y: 2.3, size: 0.36, bg: "#fff0a0" });
      await Kit.pop(x, id);
      x.caption("🪪 The app shows an ID card (SCRAM password, mTLS certificate or OAuth token). Strangers are turned away at the gate.");
      b.disabled = true;
    }, "orange");
    x.btn("🚪 ACLs", async (b) => {
      if (acl) return;
      acl = true;
      x.setColor(rooms[1], C.red);
      x.caption("🚪 ACL: <code>orders-app</code> may WRITE <code>orders</code>. Nothing else. The payments room stays locked to it.");
      b.disabled = true;
    }, "purple");
    x.btn("▶ Try it", async () => {
      const spyRead = !tls;
      const p1 = x.move(hero.g, { x: 1.2 }, 1, { ease: "io" });
      const p2 = x.move(spy.g, { x: -1.6, z: tls ? 1.6 : 0.8 }, 1, { ease: "io" });
      await Promise.all([p1, p2]);
      if (spyRead) x.label("👀 reading!", { parent: spy.g, y: 2.4, size: 0.3, bg: "#ffc9cc" });
      if (auth) {
        await x.spin(gate, { y: -1.2 }, 0.4);
        await Kit.flyKill(x, C.lime, [1.5, 1.3, 0], [3.6, 2.3, -0.8], 0.5, 0.6, 0.14);
        if (acl) { await Kit.flyKill(x, C.red, [1.5, 1.3, 0], [3.6, 2.3, 0.8], 0.5, 0.6, 0.14); await Kit.shake(x, rooms[1], 0.08); }
        await x.spin(gate, { y: 0 }, 0.4);
      } else {
        await Kit.shake(x, hero.g, 0.1);
      }
      const msgs = [];
      msgs.push(tls ? "🔐 nobody could snoop" : "👀 the spy read your data on the wire");
      msgs.push(auth ? "🪪 the gate knew who you were" : "🪪 the gate couldn't tell who you are (anyone can connect!)");
      msgs.push(acl ? "🚪 and you only reached the room you're allowed in" : "🚪 and once inside you could touch every topic");
      x.caption(msgs.join(", ") + ".");
      await x.wait(1200);
      spy.g.children.filter((c) => c.isSprite && c !== spy.tag).forEach((c) => Kit.kill(c));
      await Promise.all([x.move(hero.g, { x: -5 }, 0.6), x.move(spy.g, { x: -5, z: 2.2 }, 0.6)]);
    }, "green");
  });

  /* ================= 28. Where Kafka lives ================= */
  R("clouds", (x) => {
    x.cam(0, 7, 11, 0.6);
    x.fit = 12;
    const isl = [
      ["🖥️ your own VMs", C.wood, -4, "You run everything: install, patch, upgrade, monitor, rebalance. Full control, full pager duty."],
      ["☸️ Kubernetes + Strimzi", C.sky, 0, "An <b>operator</b> runs Kafka for you inside K8s: StatefulSets, persistent volumes, rolling upgrades as YAML."],
      ["☁️ managed (MSK, Confluent, Aiven…)", C.lime, 4, "Someone else runs the brokers; you get an endpoint and a bill. Least work, least control. Serverless flavours scale for you."],
    ].map(([t, c, ix, d], i) => {
      const g = x.group({ x: ix, z: 0 });
      x.cyl(1.7, 1.3, 0.6, x.isDark() ? 0x34305a : C.cream, { parent: g, y: -0.3 });
      for (let b = 0; b < 3; b++) x.box(0.5, 1, 0.5, c, { parent: g, x: -0.7 + b * 0.7, y: 0.5, z: 0.1 * (b - 1) });
      if (i === 1) { x.torus(1.4, 0.06, C.blue, { parent: g, y: 1.3, rx: Math.PI / 2 }); }
      if (i === 2) { [-0.8, 0, 0.8].forEach((cx) => x.ball(0.55, C.white, { parent: g, x: cx, y: 2, z: -0.2 })); }
      const hand = x.label(i === 0 ? "🧑‍🔧🧑‍🔧🧑‍🔧" : i === 1 ? "🧑‍🔧🤖" : "🧑‍💻", { parent: g, y: i === 2 ? 2.8 : 1.9, size: 0.34, bg: "none" });
      x.label(t, { parent: g, y: -0.9, z: 1.5, size: 0.26, bg: "#fffaf0" });
      x.click(g, () => { x.caption(d); Kit.hop(x, g, 0.25); });
      return { g, hand };
    });
    x.caption("Three places to run Kafka. Tap an island. The 🧑‍🔧 count is how much work is yours.");
    x.btn("👉 Compare", async () => {
      for (const [i, s] of isl.entries()) { await Kit.hop(x, s.g, 0.3); x.caption(["🖥️ Most control, most work.", "☸️ Operator automates the boring parts; you still own the cluster.", "☁️ Least work: you own topics, clients and the bill."][i]); await x.wait(900); }
    }, "blue");
  });

  /* ================= 29. Food delivery city ================= */
  R("deliverycity", (x) => {
    x.cam(0, 8.5, 11, 0);
    x.fit = 12.5;
    x.floor(6, C.cream);
    const hub = Kit.blk(x, "📔 Kafka", C.yellow, [0, 0.7, 0], [1.6, 1.4, 1.4], { ls: 0.36 });
    const P = [
      ["📱 app", C.pink, -4.6, -1.4],
      ["🍳 restaurant", C.orange, -2.8, 3],
      ["💳 payments", C.green, -4.4, 2],
      ["🛵 rider GPS", C.teal, 4.6, -1.6],
      ["🗺️ ETA (Flink)", C.purple, 4.4, 1.6],
      ["🔔 notifications", C.sky, 1.2, 3.6],
      ["📊 lake / ML", C.lime, 1.4, -3.6],
    ].map(([t, c, px, pz]) => ({ t, ...Kit.tower(x, { x: px, z: pz, h: 1.2, w: 1.1, color: c, roof: C.white, label: t, ls: 0.24 }), px, pz }));
    const by = (s) => P.find((p) => p.t.includes(s));
    const to = (s, c) => Kit.flyKill(x, c, [by(s).px, 1.2, by(s).pz], [0, 1.2, 0], 0.55, 1.2, 0.15).then(() => Kit.hop(x, hub.g, 0.1));
    const from = (s, c) => Kit.flyKill(x, c, [0, 1.2, 0], [by(s).px, 1.2, by(s).pz], 0.55, 1.2, 0.15).then(() => Kit.hop(x, by(s).g, 0.12));
    const rider = x.group({ x: -2.8, z: 2.2 });
    x.box(0.5, 0.3, 0.3, C.red, { parent: rider, y: 0.35 });
    x.label("🛵", { parent: rider, y: 0.9, size: 0.4, bg: "none" });
    x.caption("Yumm, a food delivery app, runs on Kafka. Press ▶ to follow one order.");
    x.btn("▶ Order dinner", async () => {
      x.caption("1️⃣ <code>OrderPlaced</code> → topic <b>orders</b> (key = order id).");
      await to("app", C.pink);
      x.caption("2️⃣ Payments and the restaurant both read it, independently.");
      await Promise.all([from("payments", C.pink), from("restaurant", C.pink)]);
      x.caption("3️⃣ <code>PaymentCaptured</code> and <code>OrderAccepted</code> go back to Kafka.");
      await Promise.all([to("payments", C.green), to("restaurant", C.orange)]);
      x.caption("4️⃣ The rider streams GPS pings every few seconds (key = rider id, compacted <i>latest location</i> topic too).");
      const path = [[-2.8, 2.2], [-1, 2.6], [1, 2.4], [2.6, 0.6], [3.2, -1.2]];
      const rideP = (async () => { for (const [px, pz] of path) await x.move(rider, { x: px, z: pz }, 0.5, { ease: "lin" }); })();
      for (let i = 0; i < 4; i++) { await to("rider", C.teal); }
      await rideP;
      x.caption("5️⃣ Flink joins pings with orders → <code>EtaUpdated</code>, notifications push it to your phone.");
      await from("ETA", C.teal); await to("ETA", C.purple); await from("notifications", C.purple);
      x.caption("6️⃣ Everything also lands in the data lake (via Connect) for analytics and ML. 🍕 Delivered!");
      await from("lake", C.yellow);
      await x.move(rider, { x: -2.8, z: 2.2 }, 0.6);
    }, "pink");
  });

  /* ================= 30. Good vs bad ================= */
  R("goodbad", (x) => {
    x.cam(0, 6.5, 11.5, 0.4);
    x.fit = 12;
    Kit.ground(x, 13, 7);
    x.label("😬 bad habits", { x: -3.2, y: 3.2, size: 0.34, bg: "#ffc9cc" });
    x.label("😎 good habits", { x: 3.2, y: 3.2, size: 0.34, bg: "#c4f4d3" });
    x.box(0.08, 0.1, 6.5, 0x24213a, { y: 0.05, outline: false });
    const pairs = [
      ["acks=0", "acks=all + idempotence"],
      ["auto-create topics", "topics as code (Terraform / GitOps)"],
      ["1 partition forever", "partitions sized for peak"],
      ["JSON with no schema", "Avro/Protobuf + registry"],
      ["giant 20 MB messages", "store blob, send a link"],
      ["no lag alerts", "alert on lag & URP"],
    ];
    const rows = pairs.map(([b, g], i) => {
      const z = -2.4 + i * 0.95;
      const bad = Kit.blk(x, b, C.red, [-3.2, 0.3, z], [4.6, 0.5, 0.6], { ls: 0.22 });
      const good = Kit.blk(x, g, C.green, [3.2, 0.3, z], [4.6, 0.5, 0.6], { ls: 0.22 });
      good.g.scale.setScalar(0.01);
      return { bad, good };
    });
    let i = 0;
    x.caption("Every Kafka team learns these the hard way. Fix them one by one.");
    x.btn("🔧 Fix next", async () => {
      if (i >= rows.length) { x.caption("🏆 All fixed! See the checklist below."); return; }
      const r = rows[i++];
      await Kit.shake(x, r.bad.g, 0.08);
      await x.move(r.bad.g, { x: 0, y: 0.6 }, 0.4, { arc: 0.4 });
      await x.scaleTo(r.bad.g, 0.01, 0.2);
      r.good.g.position.x = 0;
      await x.scaleTo(r.good.g, 1, 0.2);
      await x.move(r.good.g, { x: 3.2 }, 0.4, { arc: 0.4 });
      x.caption(`✅ <b>${pairs[i - 1][0]}</b> → <b>${pairs[i - 1][1]}</b>`);
    }, "green");
    x.btn("🔁 Reset", async () => { rows.forEach((r) => { r.bad.g.scale.setScalar(1); r.bad.g.position.set(-3.2, 0.3, r.bad.g.position.z); r.good.g.scale.setScalar(0.01); }); i = 0; x.caption("🔁 Back to the bad old days."); }, "ghost");
  });

  /* ================= 31. Balance scale ================= */
  R("scale", (x) => {
    x.cam(0, 4.5, 9.5, 1.6);
    x.fit = 9;
    Kit.ground(x, 10, 4.5);
    x.cyl(0.15, 0.3, 2.6, C.brown, { y: 1.3 });
    const beam = x.group({ y: 2.7 });
    x.box(6, 0.16, 0.25, C.wood, { parent: beam });
    const pans = [-2.8, 2.8].map((px) => {
      const g = x.group({ parent: beam, x: px });
      x.cyl(0.02, 0.02, 1, 0x24213a, { parent: g, y: -0.5, outline: false });
      x.cyl(0.9, 0.7, 0.15, C.gold, { parent: g, y: -1.05 });
      const l = x.label("", { parent: g, y: -0.4, size: 0.28, bg: "#fffaf0" });
      return { g, l };
    });
    const D = [
      ["more partitions", "fewer partitions", 0.25, "More partitions = more parallel consumers, but more files, slower failover and rebalances. Size for peak throughput ÷ per-consumer throughput, with headroom."],
      ["acks=all", "acks=1", -0.2, "acks=all waits for all in-sync replicas: a few ms slower, but no data loss when a leader dies. Almost always worth it."],
      ["long retention", "short retention", 0.1, "Long retention lets you replay and add new consumers later, but costs disk. Tiered storage makes long retention cheap."],
      ["one big topic", "topic per event type", -0.15, "One topic per entity keeps related events in order (same key → same partition). Many tiny topics are easier to secure and evolve. Group by what must stay ordered."],
      ["Kafka", "a simple queue", 0.3, "Kafka: replay, many readers, huge scale, but more to run. A queue (SQS) is simpler for plain 'do this job once'. Pick the smallest tool that fits."],
    ];
    let i = -1;
    const show = async () => {
      const [a, b, tilt, why] = D[i];
      pans[0].l.setText(a); pans[1].l.setText(b);
      await x.spin(beam, { z: tilt }, 0.7);
      pans.forEach((p) => (p.g.rotation.z = -tilt));
      x.caption(`⚖️ ${why}`);
    };
    x.caption("Every design decision is a trade-off. Press ⚖️ to weigh them.");
    x.btn("⚖️ Next decision", async () => { i = (i + 1) % D.length; await show(); }, "purple");
  });

  /* ================= 32. Inside a broker ================= */
  R("brokerinside", (x) => {
    x.cam(0, 7.5, 11, 0.2);
    x.fit = 12.5;
    Kit.ground(x, 13.5, 7);
    const st = [
      ["🌐 network threads", C.sky, -5, -1.6],
      ["📥 request queue", C.yellow, -2.6, -1.6],
      ["⚙️ I/O threads", C.orange, -0.2, -1.6],
      ["📼 page cache → disk", C.purple, 2.4, -1.6],
      ["⏳ purgatory", C.pink, 4.8, 0.6],
      ["👥 followers fetch", C.teal, 2.4, 2],
      ["📤 response queue", C.lime, -2.6, 2],
    ].map(([t, c, sx, sz]) => ({ t, ...Kit.blk(x, t, c, [sx, 0.45, sz], [2, 0.9, 1.1], { ls: 0.22 }), sx, sz }));
    const ball = (c) => x.ball(0.2, c, { x: -6.4, y: 1.2, z: -1.6 });
    const go = (b, s, d = 0.45) => x.move(b, { x: st[s].sx, y: 1.2, z: st[s].sz }, d, { arc: 0.5 });
    x.caption("What happens inside one broker when a produce request arrives? Press ▶ to follow it.");
    x.btn("▶ Produce request", async () => {
      const b = ball(C.red);
      x.caption("🌐 A <b>network thread</b> reads the bytes off the socket…");
      await go(b, 0);
      x.caption("📥 …and puts the request in the <b>request queue</b>.");
      await go(b, 1);
      x.caption("⚙️ An <b>I/O thread</b> validates it and appends the batch to the log…");
      await go(b, 2);
      x.caption("📼 …which goes into the OS <b>page cache</b> (written to disk later, in the background).");
      await go(b, 3);
      x.caption("⏳ With <code>acks=all</code>, the request waits in <b>purgatory</b> until the followers have copied it.");
      await go(b, 4, 0.6);
      await Kit.hop(x, st[4].g, 0.15);
      const f = x.ball(0.15, C.teal, { x: st[3].sx, y: 1.2, z: st[3].sz });
      await x.move(f, { x: st[5].sx, z: st[5].sz }, 0.5, { arc: 0.5 });
      x.caption("👥 Followers <b>fetch</b> the new data (they pull, the leader doesn't push) and the high-watermark moves up.");
      await Kit.hop(x, st[5].g, 0.15);
      Kit.kill(f);
      x.caption("📤 Done! The response goes to the <b>response queue</b>, and a network thread sends it back.");
      await go(b, 6, 0.7);
      await x.move(b, { x: -6.4, z: 2 }, 0.5);
      Kit.kill(b);
    }, "red");
    x.btn("📖 Fetch (zero-copy)", async () => {
      const b = ball(C.sky);
      x.caption("📖 A consumer fetch also arrives via the network thread and request queue…");
      await go(b, 0); await go(b, 1); await go(b, 2);
      x.caption("🚀 …and the bytes go straight from the page cache to the socket with <b>sendfile</b> (zero-copy): no trip through the JVM.");
      await go(b, 3);
      await x.move(b, { x: -6.4, z: 2 }, 0.9, { arc: 1.5 });
      Kit.kill(b);
    }, "blue");
  });
})();
