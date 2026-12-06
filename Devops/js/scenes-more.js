/* =========================================================
   3D models for the extra chapters:
   3 Linux & networking · 11 Data · 15 Scaling · 17 GitOps & platforms · 18 FinOps
   ========================================================= */
(function () {
  const R = Kit.register;
  const GROUND = 0xfff1c9;

  // Move an object through a list of points at a steady speed
  function travel(x, obj, pts, speed, onDone) {
    let i = 0;
    const step = () => {
      if (!obj.parent) return;
      if (i >= pts.length) { if (onDone) onDone(); return; }
      const p = pts[i++];
      const d = obj.position.distanceTo(p);
      x.tween(obj.position, { x: p.x, y: p.y, z: p.z }, Math.max(0.05, d / speed), { ease: "lin", onDone: step });
    };
    step();
  }
  // An arc from a to b (for things that "fly")
  function arc(k, a, b, h) {
    const pts = [];
    for (let i = 1; i <= 8; i++) {
      const t = i / 8;
      pts.push(k.v(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t + Math.sin(Math.PI * t) * h, a.z + (b.z - a.z) * t));
    }
    return pts;
  }
  const money = (n) => "$" + Math.round(n).toLocaleString("en-US");

  /* ---------------- CH3: Linux & networking — a click's journey ---------------- */
  R("net", (x) => {
    const { k, C } = x;
    x.cam([0.4, 8.6, 15.5], [0.4, 1, 0], 1.8);
    x.turn(0.32);
    x.swayAmount(0.06);
    k.ground(8.4, GROUND);

    // the private network (VPC)
    k.box(8.4, 0.08, 8, 0xbfe9ff, 3.4, 0.04, 0);
    k.label("🏠 VPC — your private network", { x: 3.4, y: 0.25, z: 4.4, size: 0.42 });

    // you
    const you = k.person(C.pink, -6.6, 0, 1.6);
    k.box(0.7, 0.45, 0.08, C.dark, -6.0, 1.0, 1.9);
    k.label("📱 You", { x: -6.4, y: 2.2, z: 1.6, size: 0.48 });

    // DNS phonebook
    k.box(1.2, 1, 1, C.wood, -4.3, 0.5, -2.6);
    k.box(1.7, 0.22, 1.2, C.yellow, -4.3, 1.11, -2.6);
    k.box(1.55, 0.12, 1.05, C.white, -4.3, 1.27, -2.6);
    k.label("📖 DNS phonebook\nshop.com → 10.0.4.2", { x: -4.3, y: 2.35, z: -2.6, size: 0.4 });

    // firewall wall with one open gate (port 443)
    const bricks = [-3.1, -1.55, 1.55, 3.1].map((z) => k.box(0.5, 1.5, 1.45, C.brick, -1.0, 0.75, z));
    k.box(0.6, 2, 0.28, C.dark, -1.0, 1.0, -0.75);
    k.box(0.6, 2, 0.28, C.dark, -1.0, 1.0, 0.75);
    k.label("🚪 443 ✅", { x: -1.0, y: 2.35, z: 0, size: 0.36, bg: "#d8ffe4" });
    k.label("🧱 Firewall", { x: -1.0, y: 2.15, z: -3.1, size: 0.42 });

    // load balancer
    k.cyl(0.95, 1.05, 0.7, C.orange, 1.7, 0.35, 0, { seg: 6 });
    k.label("⚖️ Load balancer", { x: 1.7, y: 1.45, z: 0.4, size: 0.42 });

    // Linux servers
    const SZ = [-2.5, 0, 2.5];
    const S = SZ.map((z, i) => {
      const g = k.server(C.blue, 5.4, 0, z);
      const lab = k.label(`#${i + 1} · 0 👋`, { x: 5.4, y: 2.35, z, size: 0.36 });
      return { g, lab, z, hits: 0, down: false };
    });
    k.label("🐧 Linux app servers", { x: 6.9, y: 3.2, z: -2.5, size: 0.42 });

    function envelope(seal) {
      const g = k.group();
      k.box(0.56, 0.36, 0.07, C.white, 0, 0, 0, { parent: g });
      const s = k.ball(0.09, seal, 0, 0, 0.06, { parent: g });
      g.userData.seal = s;
      return g;
    }
    const P = {
      you: k.v(-6.2, 1.4, 1.6), dns: k.v(-4.3, 1.7, -2.6), pre: k.v(-2.6, 1.0, 0.3),
      gate: k.v(-1.0, 1.0, 0), lb: k.v(1.7, 1.0, 0), srv: (i) => k.v(4.75, 1.1, SZ[i]),
    };
    let rr = 0;
    function pick() {
      for (let n = 0; n < 3; n++) { const i = rr++ % 3; if (!S[i].down) return i; }
      return -1;
    }
    function blink(s) {
      s.g.userData.lights.forEach((l) => l.material.color.setHex(C.yellow));
      x.after(0.35, () => s.g.userData.lights.forEach((l) => l.material.color.setHex(s.down ? C.red : C.green)));
    }
    function visit(quiet) {
      const m = envelope(C.red);
      m.position.copy(P.you);
      const toGate = () => travel(x, m, [P.pre, P.gate], 8, () => {
        m.userData.seal.material.color.setHex(C.green);
        if (!quiet) x.say("🧱 Firewall: port <b>443</b>? ✅ allowed. 🔒 TLS handshake — the message is now sealed so nobody can read it.");
        travel(x, m, [P.lb], 8, () => {
          const i = pick();
          if (i < 0) { x.remove(m); return x.say("😱 Every server is down — nobody can answer!"); }
          if (!quiet) x.say(`⚖️ The load balancer sends it to <b>server #${i + 1}</b> (the next healthy one).`);
          travel(x, m, [P.srv(i)], 8, () => {
            x.remove(m);
            const s = S[i];
            s.hits++; k.setLabel(s.lab, `#${i + 1} · ${s.hits} 👋`); blink(s);
            const r = envelope(C.green);
            r.position.copy(P.srv(i));
            travel(x, r, [P.lb, P.gate, P.pre, P.you], 10, () => {
              x.remove(r);
              x.tween(you.position, { y: 0.4 }, 0.15, { onDone: () => x.tween(you.position, { y: 0 }, 0.2) });
              if (!quiet) x.say("📥 <b>200 OK</b> — the page arrives! In real life all of that takes about a tenth of a second ⚡");
            });
          });
        });
      });
      if (quiet) toGate();
      else {
        x.say("📖 Step 1: ask <b>DNS</b> — “where does shop.com live?”");
        travel(x, m, [P.dns], 8, () => {
          x.say("📖 DNS answers <b>10.0.4.2</b>. Step 2: knock on door <b>443</b> (HTTPS)…");
          x.after(0.3, toGate);
        });
      }
    }
    x.button("visit", "🌐 Visit shop.com", () => visit(false), "blue");
    x.button("rush", "👥 Lots of visitors", () => {
      for (let i = 0; i < 9; i++) x.after(i * 0.35, () => visit(true));
      x.say("👥 Many visitors at once (DNS answer is <b>cached</b> now, so they skip the phonebook). Watch the load balancer share them out: #1 → #2 → #3 → #1…");
    }, "green");
    x.button("ssh", "🚪 Try port 22 from the internet", () => {
      const m = envelope(C.red);
      m.position.copy(P.you);
      x.say("🕵️ Someone on the internet tries <b>port 22 (SSH)</b> to log in to a server…");
      const hit = k.v(-1.35, 1.0, -1.55);
      travel(x, m, [k.v(-3, 1.0, -0.6), hit], 8, () => {
        const b = bricks[1];
        b.material.color.setHex(C.red);
        x.after(0.6, () => b.material.color.setHex(C.brick));
        x.say("⛔ <b>Blocked!</b> The firewall only opens the doors you choose. Servers live in a private network with no door to the internet.");
        x.tween(m.position, { x: -2.6, y: 0.2, z: -0.8 }, 0.7, { ease: "out", onDone: () => x.remove(m) });
        x.tween(m.rotation, { z: 3 }, 0.7);
      });
    }, "pink");
    x.button("crash", "💥 Crash server #2", (b) => {
      const s = S[1];
      s.down = !s.down;
      s.g.userData.body.material.color.setHex(s.down ? C.red : C.blue);
      s.g.userData.lights.forEach((l) => l.material.color.setHex(s.down ? C.red : C.green));
      x.tween(s.g.rotation, { z: s.down ? 0.25 : 0 }, 0.3);
      b.innerHTML = s.down ? "🩹 Fix server #2" : "💥 Crash server #2";
      x.say(s.down ? "💥 Server #2 crashed! The load balancer's <b>health check</b> notices and stops sending visitors there. Try “Lots of visitors”."
                   : "🩹 Server #2 is healthy again, so the load balancer adds it back into the rotation.");
    }, "orange");
    x.say("🌐 Your click's trip: phonebook (DNS) → firewall door → load balancer → a Linux server → back. Press <b>Visit shop.com</b>!");
    return {};
  });

  /* ---------------- CH11: Data — replicas & backups ---------------- */
  R("data", (x) => {
    const { k, C } = x;
    x.cam([0.4, 8.6, 15.2], [0.4, 1, 0], 1.8);
    x.swayAmount(0.06);
    k.ground(8.4, GROUND);

    const apps = [k.server(C.blue, -6, 0, -1.3), k.server(C.blue, -6, 0, 1.3)];
    k.label("🐄 App servers\n(stateless)", { x: -6, y: 2.9, z: 0, size: 0.4 });

    function db(px, pz) {
      const g = k.group(px, 0, pz);
      const body = k.cyl(0.95, 0.95, 1.8, C.teal, 0, 0.9, 0, { parent: g });
      [0.55, 1.15].forEach((yy) => k.cyl(0.97, 0.97, 0.07, 0x26262f, 0, yy, 0, { parent: g, edges: false }));
      const lab = k.label(" ", { x: px, y: 2.9, z: pz, size: 0.4 });
      return { g, body, lab, n: 1200, role: "replica", dead: false, pos: k.v(px, 1.1, pz) };
    }
    const N = [db(-1.6, 0), db(2.6, -2.5), db(2.6, 2.5)];
    N[0].role = "primary";
    function paint(d) {
      if (d.dead) { d.body.material.color.setHex(C.red); k.setLabel(d.lab, "💀 crashed"); return; }
      d.body.material.color.setHex(d.role === "primary" ? C.green : C.teal);
      k.setLabel(d.lab, `${d.role === "primary" ? "👑 Primary (writes)" : "📗 Replica (copy)"}\n📒 ${d.n.toLocaleString("en-US")} orders`);
      x.tween(d.g.scale, d.role === "primary" ? { x: 1.12, y: 1.12, z: 1.12 } : { x: 0.85, y: 0.85, z: 0.85 }, 0.4, { ease: "back" });
    }
    N.forEach(paint);

    // backup vault in "another region"
    k.box(2.6, 0.16, 2.6, 0x9aa0b4, 6.6, 0.08, 0);
    k.box(1.6, 1.6, 1.4, C.dark, 6.6, 0.96, 0);
    const dial = k.cyl(0.42, 0.42, 0.1, C.gold, 6.6, 1.0, 0.72);
    dial.rotation.x = Math.PI / 2;
    const vaultL = k.label("🔐 Backup vault\n(another region)\nno backups yet", { x: 6.6, y: 3.0, z: 0, size: 0.38 });
    const backups = [];

    let paused = false, failing = false, oops = false;
    const primary = () => N.find((d) => d.role === "primary" && !d.dead);
    function replicate(from, value, bad) {
      N.filter((d) => d !== from && !d.dead).forEach((d) => {
        const m = k.ball(0.14, bad ? C.red : C.yellow, from.pos.x, from.pos.y, from.pos.z, { seg: 8 });
        travel(x, m, [d.pos], 5, () => { x.remove(m); if (!d.dead && d.role !== "primary") { d.n = value; paint(d); } });
      });
    }
    x.every(0.8, () => {
      const p = primary();
      if (paused || !p) return;
      const a = x.pick(apps);
      const m = k.ball(0.14, 0xffffff, a.position.x + 0.6, 1.2, a.position.z, { seg: 8 });
      travel(x, m, [p.pos], 6, () => {
        x.remove(m);
        if (p.dead || paused) return;
        p.n++; paint(p);
        replicate(p, p.n);
      });
    });

    x.button("backup", "📸 Take a backup", () => {
      const p = primary();
      if (!p) return x.say("⏳ Wait for a primary first…");
      const snap = p.n;
      const c = k.box(0.45, 0.45, 0.45, C.gold, p.pos.x, p.pos.y + 0.8, p.pos.z);
      travel(x, c, arc(k, c.position.clone(), k.v(6.6, 1.2, 0), 2.2), 7, () => {
        x.remove(c);
        backups.push(snap);
        k.setLabel(vaultL, `🔐 Backup vault\n(another region)\nlast: 📒 ${snap.toLocaleString("en-US")} orders`);
      });
      x.say(`📸 A backup of <b>${snap.toLocaleString("en-US")} orders</b> is on its way to another region. Backups are a time machine 🕰️`);
    }, "green");
    x.button("kill", "💥 Primary crashes", () => {
      const p = primary();
      if (!p || failing) return;
      failing = true;
      p.dead = true; paint(p);
      x.tween(p.g.rotation, { z: 0.35 }, 0.4);
      x.say("💥 The primary database crashed! New orders can't be saved… 😱");
      x.after(1.8, () => {
        const best = N.filter((d) => !d.dead).sort((a, b) => b.n - a.n)[0];
        best.role = "primary"; paint(best);
        x.say("🔁 <b>Failover!</b> The most up-to-date replica is promoted to primary within seconds. Orders flow again ✅");
        x.after(4, () => {
          p.dead = false; p.role = "replica"; p.n = best.n;
          x.tween(p.g.rotation, { z: 0 }, 0.4);
          paint(p);
          failing = false;
          x.say("🧰 The broken machine was rebuilt and rejoined as a <b>replica</b>. Always 3 copies again.");
        });
      });
    }, "orange");
    x.button("oops", "🙈 Oops: DELETE all orders", () => {
      const p = primary();
      if (!p || oops) return;
      oops = true; paused = true;
      p.n = 0; paint(p);
      replicate(p, 0, true);
      x.say("🙈 A bad command deleted every order… and the replicas <b>faithfully copied the mistake!</b> Replicas protect against crashes, not mistakes. Now what? ➡️ Restore");
    }, "pink");
    x.button("restore", "♻️ Restore from backup", () => {
      const p = primary();
      if (!p) return;
      if (!oops) return x.say("🙂 Nothing to restore — the data is fine. (Try the <b>Oops</b> button first!)");
      if (!backups.length) return x.say("😱 <b>There is no backup!</b> The orders are gone forever. That's why rule #1 is: take backups — and practise restoring them. (Take one now, then try again.)");
      const v = backups[backups.length - 1];
      const c = k.box(0.45, 0.45, 0.45, C.gold, 6.6, 1.2, 0);
      travel(x, c, arc(k, c.position.clone(), p.pos.clone().setY(1.9), 2.2), 7, () => {
        x.remove(c);
        p.n = v; paint(p);
        replicate(p, v);
        oops = false; paused = false;
        x.say(`♻️ Restored to <b>${v.toLocaleString("en-US")} orders</b> from the last backup. Orders made after it are lost — that gap is your <b>RPO</b>. Back in business! 🎉`);
      });
    }, "purple");
    x.say("💾 White dots = new orders written to the <b>primary</b>. Yellow dots = copies sent to the <b>replicas</b>. Take a backup, then try to break things!");
    return {};
  });

  /* ---------------- CH15: Scaling — autoscaling & cache ---------------- */
  R("scale", (x) => {
    const { k, C } = x;
    x.cam([0.2, 8.8, 15.5], [0.2, 1, 0], 1.8);
    x.turn(0.22);
    x.swayAmount(0.05);
    k.ground(8.6, GROUND);

    const LB = k.v(-3.4, 0.9, 0);
    k.cyl(0.85, 0.95, 0.6, C.orange, LB.x, 0.3, 0, { seg: 6 });
    k.label("⚖️ Load balancer", { x: LB.x, y: 1.4, z: 0.6, size: 0.38 });

    // zig-zag slots so servers never hide behind each other
    const SL = [[-0.2, -1.0], [1.8, 0.3], [-0.2, 1.6], [1.8, -2.3], [-0.2, -3.4]];
    const SV = SL.map(([sx, z]) => {
      const g = k.server(C.blue, sx, 0, z);
      g.scale.setScalar(0.01); g.visible = false;
      return { g, x: sx, z, on: false };
    });
    const status = k.label(" ", { x: 0.8, y: 3.4, z: -1.0, size: 0.42, bg: "#fff3a3" });

    const cacheM = k.box(1.3, 0.9, 1.1, C.yellow, 4.1, 0.45, -2.3);
    cacheM.visible = false;
    const cacheL = k.label("⚡ Cache", { x: 4.1, y: 1.5, z: -2.3, size: 0.38 });
    cacheL.visible = false;
    const dbM = k.cyl(0.85, 0.85, 1.5, C.green, 4.6, 0.75, 1.4);
    const dbL = k.label(" ", { x: 4.6, y: 2.3, z: 1.4, size: 0.38 });

    const crowd = [];
    const CR = [C.pink, C.yellow, C.teal, C.purple, C.orange, C.red];
    function setCrowd(nn) {
      while (crowd.length < nn) {
        const i = crowd.length;
        const p = k.person(CR[i % CR.length], -6.4 - (i % 3) * 0.75, 0, -3 + (Math.floor(i / 3) % 5) * 1.5 + (i % 2) * 0.3);
        p.scale.setScalar(0.01);
        x.tween(p.scale, { x: 0.8, y: 0.8, z: 0.8 }, 0.4, { ease: "back", delay: (crowd.length % 5) * 0.06 });
        crowd.push(p);
      }
      while (crowd.length > nn) x.remove(crowd.pop());
    }

    const CAP = 5;           // requests/sec one server handles at 100%
    let rate = 3, n = 0, auto = true, cache = false, dropping = false;
    let dbCount = 0, dbRate = 0, hits = 0, rr = 0;
    function addServer() {
      const s = SV.find((s) => !s.on);
      if (!s) return false;
      s.on = true; s.g.visible = true; n++;
      x.tween(s.g.scale, { x: 1, y: 1, z: 1 }, 0.6, { ease: "back" });
      return true;
    }
    function removeServer() {
      const s = SV.slice().reverse().find((s) => s.on);
      if (!s || n <= 1) return false;
      s.on = false; n--;
      x.tween(s.g.scale, { x: 0.01, y: 0.01, z: 0.01 }, 0.4, { onDone: () => { if (!s.on) s.g.visible = false; } });
      return true;
    }
    addServer(); addServer();
    setCrowd(4);

    const cpu = () => Math.min(100, Math.round((rate / (n * CAP)) * 100));
    function paintStatus() {
      const c = cpu();
      k.setLabel(status, `🤖 Autoscaler ${auto ? "ON" : "OFF"} · ${n} server${n > 1 ? "s" : ""} · CPU ${c}%`);
      const col = c < 65 ? C.blue : c < 90 ? C.orange : C.red;
      SV.forEach((s) => s.on && s.g.userData.body.material.color.setHex(col));
      const bars = Math.max(0, Math.min(5, Math.round(dbRate / 2)));
      k.setLabel(dbL, `🗄️ Database\nload ${"▮".repeat(bars)}${"▯".repeat(5 - bars)}`);
      dbM.material.color.setHex(bars >= 4 ? C.red : bars >= 3 ? C.orange : C.green);
    }
    let lastMsg = 0;
    x.every(1.1, () => {
      dbRate = dbCount / 1.1; dbCount = 0;
      if (auto) {
        const want = Math.max(2, Math.min(5, Math.ceil(rate / (CAP * 0.6))));
        if (want > n && addServer()) x.say(`🤖 CPU is high → the autoscaler adds <b>server #${n}</b>. More cashiers for the crowd!`);
        else if (want < n && x.stage.t - lastMsg > 1.5 && removeServer()) { lastMsg = x.stage.t; x.say("🌙 Traffic dropped → the autoscaler removes a server to <b>save money</b> 💸"); }
      }
      const over = rate > n * CAP;
      if (over && !dropping) x.say("🔥 Servers are at 100% — some requests <b>fail</b> (red) 😱 Turn the autoscaler back on!");
      dropping = over;
      paintStatus();
    });

    const reqs = [];
    let acc = 0;
    function spawn() {
      const on = SV.filter((s) => s.on && s.g.scale.x > 0.5);
      if (!on.length) return;
      const s = on[rr++ % on.length];
      const z0 = x.rand(-3, 3);
      const m = k.ball(0.13, 0xffffff, -5.8, 1.0, z0, { seg: 8 });
      const load = rate / (n * CAP);
      const drop = load > 1 && Math.random() > 1 / load;
      const toCache = cache && Math.random() < 0.8;
      const pts = [LB.clone(), k.v(s.x - 0.65, 1.0, s.z)];
      reqs.push({ m, pts, i: 0, drop, s, toCache });
    }
    x.button("sale", "🔥 Flash sale! (6× visitors)", () => {
      rate = 18; setCrowd(14);
      x.say("🔥 Flash sale! Six times more visitors arrive. Watch the CPU climb… and the autoscaler react.");
    }, "pink");
    x.button("night", "🌙 Quiet night", () => {
      rate = 2; setCrowd(3);
      x.say("🌙 Night time: few visitors. Fewer servers needed…");
    }, "blue");
    x.button("auto", "🤖 Autoscaler: ON", (b) => {
      auto = !auto;
      b.innerHTML = `🤖 Autoscaler: ${auto ? "ON" : "OFF"}`;
      x.say(auto ? "🤖 Autoscaler back on — it adds or removes servers to keep CPU around 60%." : "✋ Autoscaler off — the number of servers is now fixed. Try a flash sale!");
      paintStatus();
    }, "purple");
    x.button("cache", "⚡ Add a cache", (b) => {
      cache = !cache;
      cacheM.visible = cacheL.visible = cache;
      if (cache) { cacheM.scale.setScalar(0.01); x.tween(cacheM.scale, { x: 1, y: 1, z: 1 }, 0.5, { ease: "back" }); }
      b.innerHTML = cache ? "🧹 Remove the cache" : "⚡ Add a cache";
      x.say(cache ? "⚡ Cache added: ~80% of questions are answered from fast memory (yellow). The database finally relaxes 😌"
                  : "🧹 No cache: every request asks the database (green) — it gets busy during a sale.");
    }, "orange");
    paintStatus();
    x.say("📈 White dots are visitors' requests. The load balancer shares them between servers. Try a <b>flash sale</b>!");

    return {
      update(dt) {
        acc += dt * Math.min(14, rate * 0.9);
        while (acc >= 1) { acc -= 1; spawn(); }
        for (const r of reqs.slice()) {
          if (r.dying) continue;
          const tgt = r.pts[r.i];
          const d = r.m.position.distanceTo(tgt);
          const stepLen = dt * 9;
          if (d > stepLen) { r.m.position.lerp(tgt, stepLen / d); continue; }
          r.m.position.copy(tgt);
          r.i++;
          if (r.i === 2) {
            // reached a server
            if (r.drop) {
              r.dying = true;
              r.m.material.color.setHex(C.red);
              x.tween(r.m.position, { y: 0.1, x: r.m.position.x - 0.8 }, 0.5, { ease: "in", onDone: () => { x.remove(r.m); reqs.splice(reqs.indexOf(r), 1); } });
              continue;
            }
            r.pts.push(r.toCache ? k.v(3.6, 0.9, -2.3) : k.v(4.0, 1.0, 1.4));
          } else if (r.i >= r.pts.length) {
            if (r.toCache) { hits++; k.setLabel(cacheL, `⚡ Cache · ${hits} hits`); } else dbCount++;
            x.remove(r.m); reqs.splice(reqs.indexOf(r), 1);
          }
        }
      },
    };
  });

  /* ---------------- CH17: GitOps & platform engineering ---------------- */
  R("platform", (x) => {
    const { k, C } = x;
    x.cam([0.2, 8.6, 15.4], [0.2, 1, 0], 1.8);
    x.swayAmount(0.06);
    k.ground(8.6, GROUND);

    // Git repo = the magic notebook
    k.box(2.6, 0.5, 2.0, C.green, -5.6, 0.25, -0.8);
    k.box(2.4, 0.18, 1.8, C.white, -5.6, 0.59, -0.8);
    k.box(0.08, 0.2, 1.8, C.dark, -5.6, 0.7, -0.8, { edges: false });
    const repoL = k.label(" ", { x: -5.6, y: 2.0, z: -0.8, size: 0.4 });
    const REPO = k.v(-5.6, 1.0, -0.8);

    // the GitOps robot
    const bot = k.group(-1.3, 0, 0);
    k.box(1.2, 1.2, 0.9, C.orange, 0, 0.75, 0, { parent: bot });
    const head = k.group(0, 1.65, 0, bot);
    k.box(0.95, 0.62, 0.75, C.white, 0, 0.3, 0, { parent: head });
    [-0.2, 0.2].forEach((ex) => k.ball(0.09, 0x26262f, ex, 0.34, 0.39, { parent: head }));
    k.rod(k.v(0, 0.6, 0), k.v(0, 0.95, 0), 0.04, C.dark, { parent: head });
    const bulb = k.ball(0.11, C.green, 0, 1.0, 0, { parent: head, matOpts: { emissive: 0x115522 } });
    k.label("🤖 GitOps agent (Argo CD)", { x: -1.3, y: 3.35, z: 0, size: 0.4 });
    const BOT = k.v(-1.3, 1.9, 0);

    // the cluster
    const CX = 4.3;
    k.box(5.2, 0.24, 4.8, C.purple, CX, 0.12, 0);
    k.label("☸️ Cluster — what is actually running", { x: CX, y: 0.35, z: 2.9, size: 0.4 });
    const status = k.label(" ", { x: CX, y: 2.6, z: -2.3, size: 0.46 });
    const SLOTS = [];
    [-1.5, -0.1].forEach((z) => [-1.5, 0, 1.5].forEach((dx) => SLOTS.push(k.v(CX + dx, 0.7, z))));
    const VCOL = { "v1.4": C.blue, "v1.5": C.green };
    const pods = []; // {m, ver, slot}
    function addPod(ver) {
      const used = pods.map((p) => p.slot);
      const slot = SLOTS.findIndex((_, i) => !used.includes(i));
      if (slot < 0) return;
      const p = SLOTS[slot];
      const m = k.box(0.85, 0.85, 0.85, VCOL[ver] || C.red, p.x, p.y, p.z);
      m.scale.setScalar(0.01);
      x.tween(m.scale, { x: 1, y: 1, z: 1 }, 0.4, { ease: "back" });
      pods.push({ m, ver, slot });
    }
    function killPod(p) {
      pods.splice(pods.indexOf(p), 1);
      x.tween(p.m.scale, { x: 0.01, y: 0.01, z: 0.01 }, 0.3, { onDone: () => x.remove(p.m) });
    }
    const history = [{ ver: "v1.4", count: 3 }];
    let desired = history[0], commit = 1, syncing = false, portal = false;
    const paintRepo = () => k.setLabel(repoL, `📒 Git repo — desired state\nshop: ${desired.ver} × ${desired.count}${portal ? "\nreviews: v1.0 × 2 ✨" : ""}\ncommit #${commit}`);
    const setStatus = (s) => k.setLabel(status, s);
    for (let i = 0; i < 3; i++) addPod("v1.4");
    paintRepo(); setStatus("✅ Synced");

    const inSync = () => pods.length === desired.count && pods.every((p) => p.ver === desired.ver);
    function reconcile(quiet) {
      if (syncing) return;
      if (inSync()) { setStatus("✅ Synced"); return; }
      syncing = true;
      setStatus("🔄 Syncing…");
      bulb.material.color.setHex(C.yellow);
      const steps = [];
      pods.filter((p) => p.ver !== desired.ver).forEach((p) => steps.push(() => { p.ver = desired.ver; p.m.material.color.setHex(VCOL[desired.ver]); x.tween(p.m.rotation, { y: p.m.rotation.y + Math.PI / 2 }, 0.3); }));
      const extra = pods.length - desired.count;
      for (let i = 0; i < extra; i++) steps.push(() => killPod(pods[pods.length - 1]));
      for (let i = 0; i < -extra; i++) steps.push(() => addPod(desired.ver));
      steps.forEach((f, i) => x.after(0.35 + i * 0.35, f));
      x.after(0.5 + steps.length * 0.35, () => {
        syncing = false;
        bulb.material.color.setHex(C.green);
        setStatus("✅ Synced");
        if (!quiet) x.say("✅ Reality matches Git again. The robot will keep checking — forever ♻️");
      });
    }
    function paper(from, to, col, then) {
      const m = k.box(0.5, 0.06, 0.65, col, from.x, from.y, from.z);
      travel(x, m, arc(k, from, to, 1.6), 7, () => { x.remove(m); then && then(); });
    }
    // the robot keeps watching
    x.every(3, () => { if (!syncing && !inSync()) { setStatus("⚠️ Out of sync"); x.after(0.6, () => reconcile()); } });

    x.button("pr", "📝 Merge PR: v1.5 × 5", () => {
      if (syncing) return;
      if (desired.ver === "v1.5") return x.say("🙂 Git already says v1.5 × 5. Try <b>git revert</b> to roll back!");
      desired = { ver: "v1.5", count: 5 }; history.push(desired); commit++;
      paintRepo();
      x.say("📝 A reviewed pull request changed Git: <b>v1.5, 5 copies</b>. The robot <b>pulls</b> the change…");
      paper(REPO, BOT, C.white, () => { setStatus("⚠️ Out of sync"); x.after(0.4, () => reconcile()); });
    }, "green");
    x.button("hand", "👻 Change the cluster by hand", () => {
      if (syncing || pods.length < 2) return;
      killPod(pods[pods.length - 1]);
      const p = pods[0];
      p.ver = "hotfix"; p.m.material.color.setHex(C.red);
      setStatus("⚠️ Out of sync");
      x.say("👻 Someone used <code>kubectl</code> by hand: deleted a pod and swapped in a “quick hotfix”. Git didn't change… so the robot will <b>undo it</b> 👀");
    }, "pink");
    x.button("revert", "⏪ git revert", () => {
      if (syncing) return;
      if (history.length < 2) return x.say("🙂 Nothing to revert yet — merge a PR first.");
      history.pop(); desired = history[history.length - 1]; commit++;
      paintRepo();
      x.say(`⏪ Rollback = just another commit. Git now says <b>${desired.ver} × ${desired.count}</b> and the robot makes it so.`);
      paper(REPO, BOT, C.white, () => reconcile());
    }, "orange");

    // developer portal (golden path)
    k.box(1.1, 1.5, 0.8, C.pink, -3.4, 0.75, 3.1);
    k.box(0.85, 0.6, 0.06, C.sky, -3.4, 1.15, 3.52, { edges: false });
    k.person(C.teal, -4.6, 0, 3.4);
    k.label("🛣️ Developer portal", { x: -3.4, y: 2.2, z: 3.1, size: 0.38 });
    x.button("gold", "🧩 New service (golden path)", () => {
      if (portal) return x.say("✨ The <b>reviews</b> service already exists — built from the template in minutes.");
      portal = true;
      x.say("🧩 A developer clicks “New service” on the portal. The template creates the repo, pipeline, deploy config, dashboards & alerts…");
      paper(k.v(-3.4, 1.6, 3.1), REPO, C.pink, () => {
        commit++; paintRepo();
        paper(REPO, BOT, C.pink, () => {
          [0, 1].forEach((i) => x.after(0.3 + i * 0.3, () => {
            const m = k.box(0.65, 0.65, 0.65, C.pink, CX - 1.2 + i * 1.1, 0.58, 1.3);
            m.scale.setScalar(0.01); x.tween(m.scale, { x: 1, y: 1, z: 1 }, 0.4, { ease: "back" });
          }));
          const tag = k.label("🔭 dashboard + 🔔 alerts ready", { x: CX + 1.4, y: 1.55, z: 1.4, size: 0.32, bg: "#ffe0ef" });
          tag.scale.multiplyScalar(0.01);
          const s0 = tag.scale.clone().multiplyScalar(100);
          x.tween(tag.scale, { x: s0.x, y: s0.y }, 0.4, { ease: "back", delay: 0.6 });
          x.say("🚀 <b>reviews</b> is live — with CI/CD, monitoring and security built in. First deploy in minutes, not weeks. That's a <b>golden path</b>!");
        });
      });
    }, "purple");
    x.say("📒 Git holds the <b>desired state</b>. The robot keeps the cluster matching it. Merge a PR — or try changing things by hand 👻");
    return {
      update(dt, t) {
        head.rotation.y = Math.sin(t * 1.3) * 0.7;
      },
    };
  });

  /* ---------------- CH18: FinOps — shrink the bill ---------------- */
  R("cost", (x) => {
    const { k, C } = x;
    x.cam([0.2, 8.6, 15.4], [0.2, 1.2, 0], 1.8);
    x.swayAmount(0.05);
    k.ground(8.6, GROUND);

    const items = [];
    // production servers (two are oversized)
    [-6.0, -4.4, -2.8, -1.2].forEach((px, i) => {
      const big = i === 0 || i === 2;
      const g = k.server(C.blue, px, 0, -2.0);
      if (big) g.scale.setScalar(1.35);
      items.push({ g, kind: "prod", big, cost: big ? 600 : 300, on: true });
    });
    k.label("🏭 production", { x: -3.6, y: 3.4, z: -2.0, size: 0.42 });
    // dev & test servers
    [-6.0, -4.4].forEach((px) => {
      const g = k.server(C.teal, px, 0, 1.4);
      items.push({ g, kind: "dev", cost: 250, on: true });
    });
    const devL = k.label("🧪 dev & test (on 24/7)", { x: -5.2, y: 2.4, z: 1.4, size: 0.38 });
    // zombies
    const z1 = k.group(-2.6, 0, 1.4); k.cyl(0.55, 0.55, 0.3, C.grey, 0, 0.15, 0, { parent: z1 });
    const z2 = k.group(-1.3, 0, 2.0); [0, 1, 2].forEach((j) => k.box(0.8, 0.22, 0.6, C.grey, 0, 0.11 + j * 0.24, 0, { parent: z2 }));
    const z3 = k.group(-0.3, 0, 0.6); k.cyl(0.6, 0.66, 0.45, C.grey, 0, 0.22, 0, { parent: z3, seg: 6 });
    [[z1, "unused disk", 120], [z2, "old snapshots", 180], [z3, "idle load balancer", 150]].forEach(([g, name, cost]) => items.push({ g, kind: "zombie", name, cost, on: true }));

    // the bill: a coin tower
    const TX = 4.6;
    const geo = new x.T.CylinderGeometry(1.1, 1.1, 1, 28);
    geo.translate(0, 0.5, 0);
    const tower = k.mesh(geo, C.gold, TX, 0, -0.6);
    const billL = k.label(" ", { x: TX, y: 4, z: -0.6, size: 0.46, bg: "#fff3a3" });
    // piggy bank
    const pig = k.group(2.0, 0, 2.6);
    k.ball(0.7, 0xffa6c9, 0, 0.75, 0, { parent: pig, seg: 16 });
    const sn = k.cyl(0.24, 0.24, 0.22, 0xff8fb8, 0.72, 0.78, 0, { parent: pig });
    sn.rotation.z = Math.PI / 2;
    [[-0.3, -0.3], [-0.3, 0.3], [0.3, -0.3], [0.3, 0.3]].forEach(([a, b]) => k.cyl(0.1, 0.1, 0.3, 0xff8fb8, a, 0.15, b, { parent: pig }));
    [-0.22, 0.22].forEach((b) => k.cone(0.14, 0.25, 0xff8fb8, 0.35, 1.35, b, { parent: pig }));
    pig.rotation.y = -0.5;
    const pigL = k.label("🐷 Saved: $0 / month", { x: 2.0, y: 1.95, z: 2.6, size: 0.38 });

    const START = items.reduce((s, it) => s + it.cost, 0);
    const bill = () => items.reduce((s, it) => s + (it.on ? it.cost : 0), 0);
    function paintBill() {
      const b = bill();
      k.setLabel(billL, `💸 Cloud bill\n${money(b)} / month`);
      const h = Math.max(0.3, b / 750);
      x.tween(tower.scale, { y: h }, 0.6, { ease: "out" });
      x.tween(billL.position, { y: h + 1.1 }, 0.6, { ease: "out" });
      const saved = START - b;
      k.setLabel(pigL, `🐷 Saved: ${money(saved)} / month${saved ? ` (−${Math.round((saved / START) * 100)}%)` : ""}`);
      if (saved) x.tween(pig.scale, { x: 1.15, y: 1.15, z: 1.15 }, 0.15, { onDone: () => x.tween(pig.scale, { x: 1, y: 1, z: 1 }, 0.2) });
    }
    tower.scale.y = START / 750;
    paintBill();

    // coins fly from everything that costs money
    x.every(0.22, () => {
      const live = items.filter((it) => it.on);
      const total = live.reduce((s, it) => s + it.cost, 0);
      if (!total) return;
      let r = Math.random() * total, it = live[0];
      for (const l of live) { r -= l.cost; if (r <= 0) { it = l; break; } }
      const p = it.g.position;
      const c = k.cyl(0.16, 0.16, 0.05, C.gold, p.x, 1.6, p.z, { edges: false });
      c.rotation.x = Math.PI / 2;
      travel(x, c, arc(k, c.position.clone(), k.v(TX, tower.scale.y + 0.2, -0.6), 2), 9, () => x.remove(c));
    });

    const done = new Set();
    function finish(key) {
      done.add(key);
      paintBill();
      if (done.size === 4) x.after(1.2, () => x.say(`🎉 Same app, same users, same speed — and the bill is <b>${Math.round(((START - bill()) / START) * 100)}% smaller</b>. That's FinOps!`));
    }
    x.button("zombies", "🏷️ Tag it & find zombies", () => {
      if (done.has("z")) return x.say("👻 The zombies are already gone!");
      const zs = items.filter((it) => it.kind === "zombie");
      zs.forEach((it, i) => {
        const p = it.g.position;
        const l = k.label(`👻 ${it.name}`, { x: p.x, y: 1.2 + (i % 2) * 0.5, z: p.z, size: 0.32, bg: "#ffd6d6" });
        it.g.traverse((o) => o.material && o.material.color && o.material.type === "MeshToonMaterial" && o.material.color.setHex(C.red));
        x.after(2.2 + i * 0.3, () => {
          it.on = false;
          x.remove(l);
          x.tween(it.g.scale, { x: 0.01, y: 0.01, z: 0.01 }, 0.4, { onDone: () => (it.g.visible = false) });
          if (i === zs.length - 1) finish("z");
        });
      });
      x.say("🏷️ Tags show who owns what… and these three belong to <b>nobody</b>: a disk from a deleted server, years of snapshots, an idle load balancer. Deleting zombies…");
    }, "pink");
    x.button("size", "📏 Right-size big servers", () => {
      if (done.has("s")) return x.say("📏 Already right-sized!");
      items.filter((it) => it.big).forEach((it) => { it.cost = 300; it.big = false; x.tween(it.g.scale, { x: 1, y: 1, z: 1 }, 0.6, { ease: "back" }); });
      x.say("📏 Monitoring showed the two big servers using only ~15% CPU. Swapped for half-size ones — users notice nothing.");
      finish("s");
    }, "blue");
    x.button("night", "🌙 Dev off at night", () => {
      if (done.has("n")) return x.say("😴 Dev is already on a schedule.");
      items.filter((it) => it.kind === "dev").forEach((it) => {
        it.cost = 80;
        it.g.userData.body.material.color.setHex(0x6b7a8f);
        it.g.userData.lights.forEach((l) => l.material.color.setHex(0x444444));
        x.tween(it.g.scale, { y: 0.55 }, 0.5);
      });
      k.setLabel(devL, "😴 dev: off 7pm–7am & weekends");
      x.say("🌙 Nobody tests at 3 AM or on Sundays. Dev & test now sleep outside working hours: about <b>70% cheaper</b>.");
      finish("n");
    }, "purple");
    x.button("plan", "📅 Savings plan for prod", () => {
      if (done.has("p")) return x.say("📅 Production is already on a savings plan.");
      items.filter((it) => it.kind === "prod").forEach((it) => {
        it.cost = Math.round(it.cost * 0.6);
        const p = it.g.position;
        k.label("−40%", { x: p.x, y: 2.6, z: p.z + 0.4, size: 0.3, bg: "#d8ffe4" });
      });
      x.say("📅 Production runs 24/7 anyway, so the team <b>commits for a year</b> in exchange for a big discount (~40%).");
      finish("p");
    }, "green");
    x.say("💸 Every coin is money flying out of your account. Same app, same users — can you <b>shrink the bill</b> without hurting anyone?");
    return {};
  });
})();
