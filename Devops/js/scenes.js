/* =========================================================
   One interactive 3D model per chapter
   ========================================================= */
(function () {
  const R = Kit.register;
  const D2R = Math.PI / 180;
  const groundCol = () => 0xfff1c9;

  function burst(x, pos, n = 16, spread = 2.5) {
    const { k, C } = x;
    const cols = [C.pink, C.yellow, C.green, C.blue, C.purple, C.orange];
    for (let i = 0; i < n; i++) {
      const m = k.box(0.16, 0.16, 0.05, x.pick(cols), pos.x, pos.y, pos.z, { edges: false });
      x.tween(m.position, { x: pos.x + x.rand(-spread, spread), y: pos.y + x.rand(0.5, 2.5), z: pos.z + x.rand(-spread, spread) }, 0.6, {
        ease: "out",
        onDone: () => x.tween(m.position, { y: -0.5 }, 0.9, { ease: "in", onDone: () => x.remove(m) }),
      });
      x.tween(m.rotation, { x: x.rand(0, 6), y: x.rand(0, 6) }, 1.5);
    }
  }

  /* ---------------- HERO: laptop → rocket → cloud ---------------- */
  R("hero", (x) => {
    const { k, C, T } = x;
    x.cam([0, 5, 16.5], [0, 2.2, 0]);
    k.ground(8.5, groundCol(x));
    const lap = k.group(-4.6, 0, 0.6);
    k.box(3.2, 0.2, 2.1, C.dark, 0, 0.1, 0, { parent: lap });
    const scr = k.group(0, 0.2, -1.0, lap);
    scr.rotation.x = -0.22;
    k.box(3.2, 2.1, 0.14, C.dark, 0, 1.05, 0, { parent: scr });
    k.box(2.85, 1.75, 0.04, C.blue, 0, 1.05, 0.08, { parent: scr, edges: false });
    k.label("</> code", { parent: scr, y: 1.05, z: 0.2, size: 0.6, bg: null, fg: "#ffffff" });
    k.person(C.pink, -6.7, 0, 1.3);
    k.label("👩‍💻 Developer's laptop", { x: -4.6, y: 3.7, size: 0.62 });

    const cloud = k.cloud(4.6, 4.3, -0.6, 1.15);
    k.label("☁️ Production (the cloud)", { x: 4.6, y: 6.1, size: 0.62 });
    [[3.2, 1.8, C.yellow], [4.6, 2.4, C.teal], [6, 1.6, C.purple], [5.3, 0.4, C.orange]].forEach(([a, b, c]) => k.person(c, a, 0, b));
    k.label("😀 Happy users", { x: 4.7, y: 2.3, z: 2.6, size: 0.5 });

    const gear = (r, c, px, py, pz) => {
      const g = k.group(px, py, pz);
      k.mesh(new T.TorusGeometry(r, r * 0.28, 8, 28), c, 0, 0, 0, { parent: g, thr: 40 });
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2;
        const t = k.box(r * 0.35, r * 0.35, r * 0.3, c, Math.cos(a) * r * 1.25, Math.sin(a) * r * 1.25, 0, { parent: g });
        t.rotation.z = a;
      }
      return g;
    };
    const g1 = gear(0.7, C.orange, -1.2, 1.2, -2.6), g2 = gear(0.5, C.purple, 0.28, 1.98, -2.6);

    const curve = new T.QuadraticBezierCurve3(k.v(-4.6, 2.8, 0.2), k.v(0, 9.2, 0), k.v(4.6, 3.9, -0.6));
    k.line(curve.getPoints(50), 0x9999aa, { dashed: true });
    const counter = k.label("🚀 Deploys today: 0", { x: 0, y: 7.6, size: 0.6, bg: "#ffd23f" });
    const rockets = [], trail = [];
    let deploys = 0, trailT = 0;
    function rocket() {
      const g = k.group();
      const inner = k.group(0, 0, 0, g);
      inner.rotation.x = Math.PI / 2;
      k.cyl(0.26, 0.26, 1.0, C.white, 0, 0, 0, { parent: inner });
      k.cone(0.26, 0.55, C.red, 0, 0.77, 0, { parent: inner });
      k.ball(0.11, C.blue, 0, 0.15, 0.24, { parent: inner });
      for (let i = 0; i < 3; i++) {
        const a = i * 2.094;
        const f = k.box(0.06, 0.4, 0.35, C.red, Math.sin(a) * 0.3, -0.35, Math.cos(a) * 0.3, { parent: inner });
        f.rotation.y = a;
      }
      const flame = k.cone(0.2, 0.6, C.orange, 0, -0.8, 0, { parent: inner, edges: false });
      flame.rotation.x = Math.PI;
      g.scale.setScalar(0.9);
      rockets.push({ g, p: 0, flame });
    }
    x.every(2.8, rocket, 0.3);
    x.button("ship", "🚀 Ship a feature!", rocket, "pink");
    x.button("rush", "⚡ Rush hour", () => { for (let i = 0; i < 5; i++) x.after(i * 0.25, rocket); }, "blue");
    x.say("Developer writes code 👩‍💻 → DevOps builds, tests & ships it 🚀 → users get it ☁️. <b>Drag to spin!</b>");

    return {
      update(dt, t) {
        g1.rotation.z += dt * 1.2;
        g2.rotation.z -= dt * 1.7;
        cloud.position.y = 4.3 + Math.sin(t * 1.3) * 0.12;
        trailT += dt;
        const drop = trailT > 0.05;
        if (drop) trailT = 0;
        for (const r of rockets.slice()) {
          r.p += dt * 0.42;
          if (r.p >= 1) {
            x.remove(r.g); rockets.splice(rockets.indexOf(r), 1);
            deploys++; k.setLabel(counter, `🚀 Deploys today: ${deploys}`);
            cloud.scale.setScalar(1.15); x.tween(cloud.scale, { x: 1, y: 1, z: 1 }, 0.4, { ease: "out" });
            continue;
          }
          const pos = curve.getPoint(r.p), tan = curve.getTangent(r.p);
          r.g.position.copy(pos); r.g.lookAt(pos.clone().add(tan));
          r.flame.scale.y = 0.8 + Math.random() * 0.5;
          if (drop) trail.push({ b: k.ball(0.12, x.pick([C.pink, C.yellow, C.orange, C.teal]), pos.x, pos.y, pos.z, { seg: 6 }), life: 0.7 });
        }
        for (const tr of trail.slice()) {
          tr.life -= dt;
          tr.b.scale.setScalar(Math.max(0.01, tr.life / 0.7));
          if (tr.life <= 0) { x.remove(tr.b); trail.splice(trail.indexOf(tr), 1); }
        }
      },
    };
  });

  /* ---------------- CH1: The wall of confusion ---------------- */
  R("wall", (x) => {
    const { k, C } = x;
    x.cam([0, 6.5, 15.5], [0, 1.3, 0]);
    k.ground(3.6, 0x9ff0c0, 0, { x: -4.8 });
    k.ground(3.6, 0x9fcfff, 0, { x: 4.8 });
    const wall = k.box(0.8, 3.6, 7, C.brick, 0, 1.8, 0);
    for (let y = -1.5; y <= 1.5; y += 0.5) k.box(0.84, 0.05, 7.02, 0x8a3324, 0, y, 0, { parent: wall, edges: false });
    const wallLbl = k.label("🧱 Wall of Confusion", { y: 4.3, size: 0.75, bg: "#ffad3b" });
    k.label("👩‍💻 DEV team\n“Ship new stuff fast!”", { x: -4.8, y: 3.4, size: 0.6, bg: "#c8f7d8" });
    k.label("🛠️ OPS team\n“Don't break anything!”", { x: 4.8, y: 3.4, size: 0.6, bg: "#c6e2ff" });
    const devs = [k.person(C.pink, -6, 0, 1), k.person(C.orange, -4.2, 0, -1.2)];
    const ops = [k.person(C.blue, 6, 0, 1), k.person(C.purple, 4.3, 0, -1.2)];
    const bridge = k.box(7, 0.25, 1.6, C.yellow, 0, 0.55, 0.6);
    bridge.scale.x = 0.001; bridge.visible = false;
    let walled = true;
    const pkgs = [];
    const sayWall = () => x.say("Before DevOps: Devs toss code <b>over the wall</b> 📦➡️🧱. Ops catch it with no idea how it works… and things catch fire 🔥");

    function throwPkg() {
      const z0 = walled ? x.rand(-1.5, 1.5) : 0.6;
      const m = k.box(0.6, 0.6, 0.6, C.yellow, -3, 1.3, z0);
      pkgs.push({ m, p: 0, z0, z1: walled ? x.rand(-1.5, 1.5) : 0.6, walled, landed: false });
    }
    function land(p) {
      let lbl;
      if (p.walled) {
        const bad = Math.random() < 0.65;
        if (bad) {
          p.m.material.color.setHex(C.red);
          lbl = k.label(x.pick(["🔥 It broke in prod!", "😱 “Works on MY machine!”", "❓ No docs, no idea", "🕑 Fixing it at 3 AM"]), { x: 3.6, y: 2.2, z: p.z1, size: 0.48, bg: "#ffc9de" });
          const o = x.pick(ops);
          x.tween(o.position, { y: 0.6 }, 0.15, { onDone: () => x.tween(o.position, { y: 0 }, 0.25) });
        } else lbl = k.label("😐 …it runs. For now.", { x: 3.6, y: 2.2, z: p.z1, size: 0.45 });
      } else {
        p.m.material.color.setHex(C.green);
        lbl = k.label("✅ Smooth!", { x: 3.2, y: 2.0, z: 0.6, size: 0.45, bg: "#c8f7d8" });
      }
      x.after(1.8, () => { x.remove(p.m); x.remove(lbl); pkgs.splice(pkgs.indexOf(p), 1); });
    }
    x.every(2.3, throwPkg, 0.5);
    x.button("throw", "📦 Throw code over", throwPkg, "orange");
    x.button("wall", "🔨 Tear down the wall", (b) => {
      walled = !walled;
      if (!walled) {
        x.tween(wall.scale, { y: 0.01 }, 0.9, { ease: "in" });
        x.tween(wall.position, { y: 0 }, 0.9, { ease: "in" });
        x.tween(wallLbl.position, { y: 2.7 }, 0.9);
        bridge.visible = true;
        x.tween(bridge.scale, { x: 1 }, 0.8, { delay: 0.6, ease: "back" });
        devs.forEach((d, i) => x.tween(d.position, { x: -2.4 - i * 1.1 }, 1, { delay: 0.4 }));
        ops.forEach((o, i) => x.tween(o.position, { x: 2.4 + i * 1.1 }, 1, { delay: 0.4 }));
        k.setLabel(wallLbl, "🤝 ONE TEAM = DevOps!");
        b.innerHTML = "🧱 Rebuild the wall";
        x.say("With DevOps: <b>one team</b>, one shared conveyor belt 🛝. Code flows smoothly and everyone owns it together ✅");
      } else {
        x.tween(wall.scale, { y: 1 }, 0.8, { ease: "back" });
        x.tween(wall.position, { y: 1.8 }, 0.8);
        x.tween(wallLbl.position, { y: 4.3 }, 0.8);
        x.tween(bridge.scale, { x: 0.001 }, 0.4, { onDone: () => (bridge.visible = false) });
        devs.forEach((d, i) => x.tween(d.position, { x: [-6, -4.2][i] }, 1));
        ops.forEach((o, i) => x.tween(o.position, { x: [6, 4.3][i] }, 1));
        k.setLabel(wallLbl, "🧱 Wall of Confusion");
        b.innerHTML = "🔨 Tear down the wall";
        sayWall();
      }
    }, "pink");
    sayWall();

    return {
      update(dt) {
        for (const p of pkgs) {
          if (p.landed) continue;
          p.p = Math.min(1, p.p + dt / (p.walled ? 1.3 : 1.8));
          const xx = -3 + 6.2 * p.p;
          let y;
          if (p.walled) { y = 1.3 + (0.35 - 1.3) * p.p + Math.sin(p.p * Math.PI) * 4.4; p.m.rotation.x += dt * 6; p.m.rotation.z += dt * 4; }
          else y = 1.0;
          p.m.position.set(xx, y, p.z0 + (p.z1 - p.z0) * p.p);
          if (p.p >= 1) { p.landed = true; land(p); }
        }
      },
    };
  });

  /* ---------------- CH2: The infinity loop ---------------- */
  R("loop", (x) => {
    const { k, C, T } = x;
    x.cam([0, 10.5, 10.5], [0, 0, 0.4]);
    x.swayAmount(0.08);
    x.flat(0.62);
    const A = 5.4;
    const P = (t) => { const s = Math.sin(t), c = Math.cos(t), d = 1 + s * s; return k.v((A * c) / d, 0, ((A * s * c) / d) * 1.5); };
    const ST = [
      ["📝 Plan", C.pink, "📝 <b>Plan</b>: decide what to build next — like drawing a treasure map before the adventure."],
      ["💻 Code", C.orange, "💻 <b>Code</b>: developers write the instructions and save them in Git."],
      ["🔨 Build", C.yellow, "🔨 <b>Build</b>: a robot turns code into a runnable package (like baking dough into bread)."],
      ["🧪 Test", C.green, "🧪 <b>Test</b>: robots run thousands of checks in minutes to catch bugs early."],
      ["📦 Release", C.teal, "📦 <b>Release</b>: the tested package gets a version number and is ready to ship."],
      ["🚀 Deploy", C.blue, "🚀 <b>Deploy</b>: the new version goes live — automatically and safely."],
      ["⚙️ Operate", C.purple, "⚙️ <b>Operate</b>: keep it running smoothly: scaling, backups, fixing problems."],
      ["👀 Monitor", C.red, "👀 <b>Monitor</b>: watch dashboards & user feedback… which feeds the next <b>Plan</b>! ♾️"],
    ];
    const pads = [];
    ST.forEach(([name, col], i) => {
      const t0 = Math.PI / 2 + (i * Math.PI) / 4;
      const pts = [];
      for (let j = 0; j <= 14; j++) pts.push(P(t0 + (j / 14) * (Math.PI / 4)));
      k.tube(new T.CatmullRomCurve3(pts), 0.3, col, { seg: 30 });
      const mid = P(t0 + Math.PI / 8);
      pads.push(k.cyl(0.62, 0.62, 0.2, col, mid.x, 0.1, mid.z));
      k.label(name, { x: mid.x * 1.08, y: 1.4, z: mid.z * 1.15, size: 0.62 });
    });
    k.label("DEV 👩‍💻", { x: -3.3, y: 0.3, z: 0, size: 1.0, bg: "#ff4f8b", fg: "#ffffff" });
    k.label("OPS 🛠️", { x: 3.3, y: 0.3, z: 0, size: 1.0, bg: "#3a86ff", fg: "#ffffff" });
    const ball = k.ball(0.45, 0xffffff, 0, 0.55, 0, { matOpts: { emissive: 0x666666 } });
    let tt = Math.PI / 2 + 0.01, speed = 0.55, paused = false, cur = -1;
    x.button("fast", "⏩ Faster", (b) => { speed = speed > 1 ? 0.55 : 1.7; b.innerHTML = speed > 1 ? "🐢 Slower" : "⏩ Faster"; }, "blue");
    x.button("pause", "⏸ Pause", (b) => { paused = !paused; b.innerHTML = paused ? "▶️ Play" : "⏸ Pause"; }, "ghost");
    return {
      update(dt) {
        if (!paused) tt += dt * speed;
        const p = P(tt);
        ball.position.set(p.x, 0.6, p.z);
        const idx = Math.floor((((tt - Math.PI / 2) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI) / (Math.PI / 4)) % 8;
        if (idx !== cur) { cur = idx; x.say(ST[idx][2]); }
        pads.forEach((pd, i) => {
          const s = i === cur ? 1.5 : 1;
          pd.scale.x += (s - pd.scale.x) * 0.15; pd.scale.z = pd.scale.x;
          pd.position.y += ((i === cur ? 0.3 : 0.1) - pd.position.y) * 0.15;
        });
      },
    };
  });

  /* ---------------- CH4: Git branches ---------------- */
  R("git", (x) => {
    const { k, C } = x;
    x.cam([0, 3.5, 13.5], [0, 1.2, 0]);
    x.swayAmount(0.06);
    x.env({ y: -0.65 });
    const board = k.group();
    const MY = 0, FY = 2.6, STEP = 1.6;
    let mainX = -7, featX = 0, active = false, featCount = 0, pr = 1, bi = 0;
    let lastMain = null, lastFeat = null, base = null;
    const items = [];
    const names = ["feature/dark-mode", "feature/login", "fix/typo-bug", "feature/cart"];
    const hash = () => Math.random().toString(16).slice(2, 7);
    const track = (o, px) => { o.userData.x = px; items.push(o); return o; };
    function node(px, py, color, r = 0.4) {
      const n = k.ball(r, color, px, py, 0, { parent: board });
      n.scale.setScalar(0.01);
      x.tween(n.scale, { x: 1, y: 1, z: 1 }, 0.5, { ease: "back" });
      track(k.label(hash(), { parent: board, x: px, y: py - 0.78, size: 0.32, bg: null, fg: "#26262f" }), px);
      return track(n, px);
    }
    function link(a, b, color = 0x9aa0b4) { track(k.rod(a.position, b.position, 0.09, color, { parent: board }), Math.min(a.position.x, b.position.x)); }
    function follow() {
      const head = Math.max(mainX, active ? featX : -99);
      x.tween(board.position, { x: Math.min(0, 4 - head) }, 0.6);
      for (const it of items.slice()) if (it.userData.x < head - 22) { x.remove(it); items.splice(items.indexOf(it), 1); }
    }
    function commitMain() { const n = node((mainX += STEP), MY, C.blue); if (lastMain) link(lastMain, n); lastMain = n; follow(); }
    track(k.label("🌳 main", { parent: board, x: -7.2, y: 0, size: 0.6, bg: "#c6e2ff" }), -7.2);
    for (let i = 0; i < 3; i++) commitMain();

    x.button("br", "🌿 New branch", () => {
      if (active) return x.say("You're already on a branch 🌿 — add commits or merge it!");
      active = true; featCount = 0; featX = mainX; lastFeat = null; base = lastMain;
      track(k.label("🌿 " + names[bi++ % names.length], { parent: board, x: featX + 1.6, y: FY + 0.95, size: 0.45, bg: "#ffc9de" }), featX);
      x.say("🌿 Branch created! A <b>safe copy</b> where you can experiment without breaking <b>main</b>.");
      follow();
    }, "green");
    x.button("cf", "✏️ Commit on branch", () => {
      if (!active) return x.say("Make a branch first 🌿 (never experiment directly on main!)");
      const n = node((featX += STEP), FY, C.pink);
      link(featCount === 0 ? base : lastFeat, n, C.pink);
      lastFeat = n; featCount++;
      x.say(`✏️ Commit #${featCount} saved on the branch. Each commit is a <b>save point</b> you can go back to 💾`);
      follow();
    }, "pink");
    x.button("mg", "🔀 Merge (Pull Request)", () => {
      if (!active || !featCount) return x.say("Nothing to merge yet — make a branch and some commits first!");
      mainX = Math.max(mainX, featX) + STEP;
      const n = node(mainX, MY, C.gold, 0.55);
      link(lastMain, n); link(lastFeat, n, C.pink);
      lastMain = n; active = false;
      track(k.label(`✅ PR #${pr++} merged`, { parent: board, x: mainX, y: 1.25, size: 0.45, bg: "#c8f7d8" }), mainX);
      x.say("🔀 <b>Pull Request</b>: teammates reviewed 👀 + robot tests passed 🤖 → merged into main ✅");
      follow();
    }, "orange");
    x.button("cm", "📌 Teammate commits to main", () => { commitMain(); x.say("📌 A teammate's work landed on main. Main keeps moving while you work!"); }, "blue");
    x.say("🌳 This is <b>main</b> — the official history. Each ball is a <b>commit</b> (a save point). Try the buttons!");
    return {};
  });

  /* ---------------- CH5: CI factory ---------------- */
  R("ci", (x) => {
    const { k, C } = x;
    x.cam([0.8, 7.5, 17.5], [0.8, 0.9, 0], 1.9);
    x.swayAmount(0.07);
    const BY = 0.6, TOP = BY + 0.175, IY = TOP + 0.31;
    k.box(15.5, 0.35, 1.8, C.dark, 0.5, BY, 0);
    [-6, -2, 2, 6].forEach((lx) => [0.6, -0.6].forEach((lz) => k.box(0.3, BY - 0.17, 0.3, C.grey, lx, (BY - 0.17) / 2, lz)));
    const stripes = [];
    for (let i = 0; i < 10; i++) stripes.push(k.box(0.12, 0.03, 1.7, 0x6b6f8a, -7 + i * 1.55, TOP + 0.01, 0, { edges: false }));
    const ST = [{ x: -3.5, n: "🔨 Build", c: C.orange }, { x: 0.6, n: "🧪 Test", c: C.purple }, { x: 4.6, n: "🔍 Security scan", c: C.teal }];
    ST.forEach((s) => {
      k.box(0.3, 2.4, 0.3, s.c, s.x, 1.2, 1.15);
      k.box(0.3, 2.4, 0.3, s.c, s.x, 1.2, -1.15);
      k.box(0.45, 0.4, 2.75, s.c, s.x, 2.55, 0);
      s.light = k.ball(0.25, C.grey, s.x, 3.0, 0, { matOpts: { emissive: 0x000000 } });
      k.label(s.n, { x: s.x, y: 3.75, size: 0.55 });
    });
    const fun = k.cone(0.9, 1.3, C.pink, -7, 2.7, 0);
    fun.rotation.x = Math.PI;
    k.label("📥 git push", { x: -7, y: 3.9, size: 0.5 });
    k.box(2, 0.25, 2, C.wood, 9, 0.12, 0);
    k.label("📦 Artifact registry", { x: 9, y: 3.6, size: 0.5 });

    const items = [];
    let stack = [], ok = 0, bad = 0;
    function push(isBad) {
      const m = k.box(0.62, 0.62, 0.62, C.grey, -7, 2.4, 0);
      const it = { m, x: -7, bad: isBad, state: "drop", hit: [false, false, false] };
      items.push(it);
      x.tween(m.position, { y: IY }, 0.45, { ease: "in", onDone: () => (it.state = "move") });
    }
    function flash(s, col) {
      s.light.material.color.setHex(col); s.light.material.emissive.setHex(col); s.light.material.emissiveIntensity = 0.45;
      x.after(0.6, () => { s.light.material.color.setHex(C.grey); s.light.material.emissive.setHex(0); });
    }
    function fail(it, s) {
      it.state = "fail"; bad++;
      it.m.material.color.setHex(C.red); flash(s, C.red);
      const l = k.label("❌ 2 tests failed!", { x: it.x, y: IY + 1.1, size: 0.5, bg: "#ffc9de" });
      x.say(`🐛 Bug caught by the robot in seconds! The developer gets a message: “test_login failed”. <b>Bad code never reaches users.</b> (✅ ${ok} · ❌ ${bad})`);
      x.after(0.7, () => { x.tween(it.m.position, { z: 2.6, y: -2 }, 0.8, { ease: "in" }); x.tween(it.m.rotation, { x: 3, z: 2 }, 0.8); });
      x.after(1.7, () => { x.remove(it.m); x.remove(l); items.splice(items.indexOf(it), 1); });
    }
    function done(it) {
      it.state = "done"; ok++;
      if (stack.length >= 4) { stack.forEach((m) => x.tween(m.scale, { x: 0.01, y: 0.01, z: 0.01 }, 0.3, { onDone: () => x.remove(m) })); stack = []; }
      const ty = 0.25 + 0.31 + stack.length * 0.64;
      stack.push(it.m);
      it.m.material.color.setHex(C.green);
      x.tween(it.m.position, { x: 9, y: ty }, 0.5, { ease: "out" });
      items.splice(items.indexOf(it), 1);
      x.say(`✅ Built + tested + scanned → stored as a ready-to-ship <b>artifact</b> 📦 (✅ ${ok} · ❌ ${bad})`);
    }
    x.every(3.2, () => push(Math.random() < 0.25), 0.4);
    x.button("good", "✅ Push good code", () => push(false), "green");
    x.button("bad", "🐛 Push buggy code", () => push(true), "pink");
    x.say("🏭 The CI robot factory: every <b>git push</b> is built 🔨, tested 🧪 and scanned 🔍 automatically.");
    return {
      update(dt) {
        stripes.forEach((s) => { s.position.x += dt * 1.6; if (s.position.x > 8.1) s.position.x -= 15.5; });
        for (const it of items.slice()) {
          if (it.state !== "move") continue;
          it.x += dt * 1.6; it.m.position.x = it.x;
          ST.forEach((s, i) => {
            if (it.state !== "move" || it.hit[i] || it.x < s.x) return;
            it.hit[i] = true;
            if (i === 0) { it.m.material.color.setHex(C.blue); flash(s, C.orange); }
            if (i === 1) { if (it.bad) fail(it, s); else flash(s, C.green); }
            if (i === 2) flash(s, C.teal);
          });
          if (it.state === "move" && it.x >= 8.1) done(it);
        }
      },
    };
  });

  /* ---------------- CH6: CD train ---------------- */
  R("cd", (x) => {
    const { k, C, T } = x;
    x.cam([0, 6.5, 15.5], [0, 1.3, -0.5]);
    x.swayAmount(0.07);
    [-0.45, 0.45].forEach((z) => k.box(19, 0.1, 0.1, C.grey, 0, 0.2, z, { edges: false }));
    for (let i = -9; i <= 9; i += 0.8) k.box(0.22, 0.08, 1.3, C.wood, i, 0.1, 0, { edges: false });
    const VC = [C.blue, C.purple, C.orange, C.teal, C.pink, C.green];
    const ENV = [
      { x: -6, n: "🧪 Dev", c: 0x9ff0c0, h: [1.3] },
      { x: 0, n: "🎭 Staging\n(dress rehearsal)", c: 0xffe680, h: [1.8] },
      { x: 6, n: "🌍 Production\n(real users!)", c: 0xffa8c9, h: [2.4, 3.4, 1.9] },
    ];
    ENV.forEach((e) => {
      k.box(3.6, 0.3, 2.2, e.c, e.x, 0.15, -2.2);
      e.b = e.h.map((h, i) => { const g = new T.BoxGeometry(0.9, h, 0.9); g.translate(0, h / 2, 0); const m = k.mesh(g, VC[0], e.x + (i - (e.h.length - 1) / 2) * 1.1, 0.3, -2.4); return m; });
      k.label(e.n, { x: e.x, y: Math.max(...e.h) + 1.3, z: -2.2, size: 0.52 });
    });
    k.box(0.3, 1.8, 0.3, C.red, 3, 0.9, 1.3);
    const arm = k.group(3, 1.6, 1.3);
    k.box(0.14, 0.14, 2.6, 0xffffff, 0, 0, -1.3, { parent: arm });
    for (let i = 0; i < 3; i++) k.box(0.16, 0.16, 0.35, C.red, 0, 0, -0.4 - i * 0.8, { parent: arm, edges: false });
    k.label("✋ Approval gate", { x: 3, y: 2.6, z: 1.3, size: 0.48 });

    let train = null, busy = false, waiting = false, auto = false, ver = 0, moving = false;
    function mkTrain(v) {
      const g = k.group(-10, 0, 0);
      k.box(1.8, 0.9, 1.0, VC[v % 6], 0, 0.75, 0, { parent: g });
      k.box(0.6, 0.5, 0.9, C.dark, -0.6, 1.45, 0, { parent: g });
      [-0.55, 0.55].forEach((wx) => [-0.5, 0.5].forEach((wz) => { const w = k.cyl(0.22, 0.22, 0.12, C.dark, wx, 0.3, wz, { parent: g }); w.rotation.x = Math.PI / 2; }));
      k.label(`📦 v1.${v}`, { parent: g, y: 2.3, size: 0.5, bg: "#fff3a3" });
      return g;
    }
    function move(toX, cb) {
      const d = Math.abs(toX - train.position.x);
      moving = true;
      x.tween(train.position, { x: toX }, d / 3.4, { onDone: () => { moving = false; cb && cb(); } });
    }
    function paint(e, v) { e.b.forEach((b, i) => { b.material.color.setHex(VC[v % 6]); b.scale.y = 0.01; x.tween(b.scale, { y: 1 }, 0.6, { ease: "back", delay: i * 0.12 }); }); }
    function openGate() {
      waiting = false;
      x.tween(arm.rotation, { x: Math.PI / 2 }, 0.6, { onDone: () => move(6, arrive) });
    }
    function arrive() {
      paint(ENV[2], ver);
      burst(x, k.v(6, 3.6, -2.2), 22);
      x.say(`🎉 <b>v1.${ver}</b> is LIVE for real users! Small, frequent releases = small, easy-to-fix risks.`);
      x.after(1.2, () => { x.tween(arm.rotation, { x: 0 }, 0.6); move(10.5, () => { x.remove(train); train = null; busy = false; }); });
    }
    function release() {
      if (busy) return x.say("🚦 One release on the track at a time!");
      busy = true;
      const v = ++ver;
      train = mkTrain(v);
      x.say(`🚂 Version <b>v1.${v}</b> leaves the CI factory…`);
      move(-6, () => {
        paint(ENV[0], v);
        x.say(`🧪 <b>Dev</b>: v1.${v} deployed automatically. Developers poke at it.`);
        x.after(1.2, () => move(0, () => {
          paint(ENV[1], v);
          x.say("🎭 <b>Staging</b>: a copy of production. Automated tests: ✅ ✅ ✅");
          x.after(1.6, () => move(1.9, () => {
            if (auto) { x.say("🤖 Continuous <b>Deployment</b>: all checks passed → the gate opens by itself!"); openGate(); }
            else { waiting = true; x.say("⏳ Continuous <b>Delivery</b>: ready to ship — waiting for a human to press <b>✋ Approve</b>"); }
          }));
        }));
      });
    }
    x.button("go", "🚂 Ship new version", release, "blue");
    x.button("ok", "✋ Approve", () => (waiting ? openGate() : x.say("Nothing is waiting for approval right now 🙂")), "green");
    x.button("mode", "🔁 Mode: Delivery (human approves)", (b) => {
      auto = !auto;
      b.innerHTML = auto ? "🤖 Mode: Deployment (automatic)" : "🔁 Mode: Delivery (human approves)";
      x.say(auto ? "🤖 Continuous <b>Deployment</b>: if every test passes, it goes live with no human click." : "🔁 Continuous <b>Delivery</b>: always ready to ship; a human decides <i>when</i>.");
      if (auto && waiting) openGate();
    }, "purple");
    x.say("🚂 The CD railway: one tested package rides from <b>Dev</b> → <b>Staging</b> → <b>Production</b>. Press <b>Ship</b>!");
    return { update(dt, t) { if (train) train.position.y = moving ? Math.abs(Math.sin(t * 18)) * 0.05 : 0; } };
  });

  /* ---------------- CH7: Containers ---------------- */
  R("docker", (x) => {
    const { k, C, T } = x;
    x.cam([0, 6.8, 15], [0.6, 1.1, 0]);
    x.swayAmount(0.08);
    k.cyl(1.3, 1.5, 0.6, C.purple, -6, 0.3, 0);
    const imgMat = new T.MeshBasicMaterial({ color: C.blue, transparent: true, opacity: 0.25, depthWrite: false });
    const img = k.mesh(new T.BoxGeometry(1.7, 1.1, 1.1), null, -6, 1.6, 0, { material: imgMat });
    k.label("📜 Image\n(the recipe)", { x: -6, y: 3.4, size: 0.6, bg: "#c6e2ff" });
    const PL = [{ x: -1.6, n: "💻 My laptop", c: 0x9ff0c0 }, { x: 2.6, n: "🧪 Test server", c: 0xffe680 }, { x: 6.8, n: "☁️ Cloud server", c: 0x9fcfff }];
    PL.forEach((p) => { k.box(3.4, 0.35, 2.4, p.c, p.x, 0.17, 0); k.label(p.n, { x: p.x, y: -0.3, z: 1.7, size: 0.48 }); p.slots = []; });
    const APPS = [["🌐 web", C.blue], ["🗄️ db", C.green], ["⚡ cache", C.orange], ["📬 queue", C.pink]];
    let ai = 0, pi = 0, imgV = 1;
    function container(app) {
      const g = k.group(-6, 1.6, 0);
      k.box(1.4, 0.85, 0.9, app[1], 0, 0, 0, { parent: g });
      for (let i = -2; i <= 2; i++) k.box(0.05, 0.7, 0.04, 0x26262f, i * 0.26, 0, 0.46, { parent: g, edges: false });
      k.label(app[0], { parent: g, y: 0.75, size: 0.36 });
      return g;
    }
    function run() {
      let tries = 0;
      while (PL[pi % 3].slots.length >= 4 && tries < 3) { pi++; tries++; }
      const p = PL[pi % 3];
      if (p.slots.length >= 4) return x.say("🙈 All machines are full! In real life <b>Kubernetes</b> finds room for containers (next chapter 😉)");
      pi++;
      const app = APPS[ai++ % APPS.length];
      const s = p.slots.length;
      const g = container(app);
      p.slots.push(g);
      const tx = p.x - 0.78 + (s % 2) * 1.56, ty = 0.35 + 0.43 + Math.floor(s / 2) * 0.88;
      const from = g.position.clone();
      g.scale.setScalar(0.3);
      x.tween({ p: 0 }, { p: 1 }, 0.9, {
        onUpdate: (e) => { g.position.set(from.x + (tx - from.x) * e, from.y + (ty - from.y) * e + Math.sin(e * Math.PI) * 3, 0); g.scale.setScalar(0.3 + 0.7 * e); },
        onDone: () => x.say(`✅ <b>${app[0]}</b> container runs exactly the same on <b>${p.n}</b>. No more “works on my machine” 🎉`),
      });
      img.scale.setScalar(1.2); x.tween(img.scale, { x: 1, y: 1, z: 1 }, 0.3);
    }
    x.button("run", "📦 docker run", run, "blue");
    x.button("build", "🔨 docker build", () => {
      imgV++;
      imgMat.color.setHex(x.pick([C.pink, C.teal, C.orange, C.purple, C.blue]));
      img.scale.setScalar(0.3); x.tween(img.scale, { x: 1, y: 1, z: 1 }, 0.6, { ease: "back" });
      x.say(`🔨 <code>docker build</code> → baked a new image <b>my-app:v${imgV}</b> from the Dockerfile recipe 📜`);
    }, "orange");
    x.button("stop", "🧹 Stop all", () => {
      PL.forEach((p) => { p.slots.forEach((g) => x.tween(g.scale, { x: 0.01, y: 0.01, z: 0.01 }, 0.3, { onDone: () => x.remove(g) })); p.slots = []; });
      x.say("🧹 Containers stopped & gone in a blink. They're disposable — the <b>image</b> can make new ones anytime.");
    }, "ghost");
    x.say("📜 One <b>image</b> (the recipe) → many identical <b>containers</b>, on any machine. Press <b>docker run</b>!");
    x.after(0.6, run);
    x.after(1.5, run);
    x.after(2.4, run);
    return { update(dt) { img.rotation.y += dt * 0.6; } };
  });

  /* ---------------- CH8: Kubernetes ---------------- */
  R("k8s", (x) => {
    const { k, C, T } = x;
    x.cam([0, 8.8, 14], [0, 0.9, -0.3]);
    x.swayAmount(0.08);
    k.cyl(1, 1.25, 2.6, C.purple, 0, 1.3, -4.2);
    const wheel = k.group(0, 3.25, -4.2);
    k.mesh(new T.TorusGeometry(0.95, 0.12, 8, 32), C.gold, 0, 0, 0, { parent: wheel, edges: false });
    for (let i = 0; i < 4; i++) { const s = k.box(0.1, 2.5, 0.1, C.gold, 0, 0, 0, { parent: wheel, edges: false }); s.rotation.z = (i / 4) * Math.PI; }
    k.ball(0.25, C.gold, 0, 0, 0, { parent: wheel });
    k.label("🧠 Control plane", { x: 0, y: 4.7, z: -4.2, size: 0.55 });
    const status = k.label(" ", { x: 3.6, y: 3.3, z: -4.2, size: 0.55, bg: "#fff3a3" });
    const NODES = [-4.4, 0, 4.4].map((nx, i) => {
      const p = k.box(3.7, 0.35, 2.7, 0x9ff0e0, nx, 0.17, 1.3);
      k.label(`🖥️ Node ${i + 1}`, { x: nx, y: 0.1, z: 3.1, size: 0.45 });
      k.rod(k.v(0, 1.2, -3.2), k.v(nx, 0.4, 0), 0.04, 0x9aa0b4);
      return { p, x: nx, up: true, slots: Array(6).fill(null) };
    });
    const SLOT = (n, s) => k.v(n.x - 1.15 + (s % 3) * 1.15, 0.75, 0.7 + Math.floor(s / 3) * 1.2);
    let desired = 6, pending = false;
    const pods = [];
    function spawn() {
      const cands = NODES.filter((n) => n.up && n.slots.includes(null)).sort((a, b) => a.slots.filter(Boolean).length - b.slots.filter(Boolean).length);
      if (!cands.length) return false;
      const n = cands[0], s = n.slots.indexOf(null);
      const m = k.cyl(0.38, 0.38, 0.8, C.blue, 0, 3, -4.2);
      k.ball(0.1, 0xffffff, -0.13, 0.15, 0.36, { parent: m });
      k.ball(0.1, 0xffffff, 0.13, 0.15, 0.36, { parent: m });
      const pod = { m, n, s, state: "spawn" };
      n.slots[s] = pod; pods.push(pod);
      const to = SLOT(n, s), from = m.position.clone();
      m.scale.setScalar(0.4);
      x.tween({ p: 0 }, { p: 1 }, 0.8, {
        onUpdate: (e) => { if (pod.state !== "spawn") return; m.position.lerpVectors(from, to, e); m.position.y += Math.sin(e * Math.PI) * 2; m.scale.setScalar(0.4 + 0.6 * e); },
        onDone: () => { if (pod.state === "spawn") pod.state = "run"; },
      });
      return true;
    }
    function kill(pod) {
      if (pod.state === "dying") return;
      pod.state = "dying";
      pod.m.material.color.setHex(C.red);
      x.tween(pod.m.rotation, { z: 2 }, 0.7);
      x.tween(pod.m.scale, { x: 0.01, y: 0.01, z: 0.01 }, 0.7, { ease: "in", onDone: () => { x.remove(pod.m); pod.n.slots[pod.s] = null; pods.splice(pods.indexOf(pod), 1); } });
    }
    function status_() {
      const run = pods.filter((p) => p.state === "run").length;
      k.setLabel(status, `🎯 want ${desired} · 🏃 have ${run}`);
    }
    x.every(0.5, () => {
      const alive = pods.filter((p) => p.state !== "dying");
      if (alive.length < desired) {
        const ok = spawn();
        if (!ok && !pending) x.say(`⏳ Want ${desired} pods but there's no room! Real clusters add nodes automatically (cluster autoscaler).`);
        pending = !ok;
      } else if (alive.length > desired) { const p = alive.filter((q) => q.state === "run").pop(); if (p) kill(p); pending = false; }
      else pending = false;
      status_();
    }, 0.3);
    x.button("up", "➕ Scale up", () => { desired = Math.min(16, desired + 2); x.say(`📈 You said: “I want <b>${desired}</b> copies”. The control plane makes it so — you never place pods by hand.`); }, "green");
    x.button("down", "➖ Scale down", () => { desired = Math.max(2, desired - 2); x.say(`📉 Desired = ${desired}. Extra pods are gently removed to save money 💸`); }, "ghost");
    x.button("kill", "💥 Kill a pod", () => {
      const run = pods.filter((p) => p.state === "run");
      if (!run.length) return;
      kill(x.pick(run));
      x.say("💥 A pod crashed! Kubernetes notices one is missing and starts a new one — <b>self-healing</b> 🩹");
    }, "pink");
    x.button("node", "🔌 Unplug a node", (b) => {
      const down = NODES.find((n) => !n.up);
      if (down) {
        down.up = true; down.p.material.color.setHex(0x9ff0e0); x.tween(down.p.rotation, { z: 0 }, 0.4);
        b.innerHTML = "🔌 Unplug a node";
        x.say("🔧 Node repaired — the scheduler can place pods there again.");
      } else {
        const n = NODES[1];
        n.up = false; n.p.material.color.setHex(0x666a80); x.tween(n.p.rotation, { z: 0.1 }, 0.4);
        n.slots.forEach((p) => p && kill(p));
        b.innerHTML = "🔧 Repair node";
        x.say("🔌 Node 2 died! Its pods are re-created on healthy nodes. Users don't even notice 😎");
      }
    }, "orange");
    x.say("☸️ You tell Kubernetes <b>what you want</b> (“6 copies”). It figures out <b>where</b> and keeps it that way forever.");
    return { update(dt) { wheel.rotation.z += dt * 0.8; } };
  });

  /* ---------------- CH9: Infrastructure as Code ---------------- */
  R("iac", (x) => {
    const { k, C, T } = x;
    x.cam([0, 10, 12.5], [0, 0.4, 0.3]);
    x.swayAmount(0.06);
    const RES = [
      { id: "load_balancer.web", geo: () => new T.BoxGeometry(3.4, 0.5, 0.8), c: C.orange, p: [0, -1.6] },
      { id: "server.app[0]", geo: () => new T.BoxGeometry(0.9, 1.5, 0.9), c: C.blue, p: [-1.4, 0] },
      { id: "server.app[1]", geo: () => new T.BoxGeometry(0.9, 1.5, 0.9), c: C.blue, p: [0, 0] },
      { id: "server.app[2]", geo: () => new T.BoxGeometry(0.9, 1.5, 0.9), c: C.blue, p: [1.4, 0] },
      { id: "database.main", geo: () => new T.CylinderGeometry(0.75, 0.75, 1.1, 24), c: C.green, p: [0, 1.6] },
    ];
    function env(cx, name) {
      const E = { res: [] };
      k.box(6.2, 0.12, 5.2, 0x2a5db0, cx, 0, 0);
      for (let i = -3; i <= 3.01; i += 0.5) k.line([k.v(cx + i, 0.07, -2.6), k.v(cx + i, 0.07, 2.6)], 0x9cc3ff, { opacity: 0.5 });
      for (let j = -2.5; j <= 2.51; j += 0.5) k.line([k.v(cx - 3.1, 0.07, j), k.v(cx + 3.1, 0.07, j)], 0x9cc3ff, { opacity: 0.5 });
      k.label(name, { x: cx, y: 0.1, z: 3.2, size: 0.5 });
      RES.forEach((r) => {
        const g1 = r.geo(); g1.computeBoundingBox(); g1.translate(0, -g1.boundingBox.min.y, 0);
        k.mesh(g1, null, cx + r.p[0], 0.07, r.p[1], { material: new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.12, depthWrite: false }) });
        const real = k.mesh(g1.clone(), r.c, cx + r.p[0], 0.07, r.p[1]);
        real.visible = false; real.scale.y = 0.01;
        E.res.push({ r, real, up: false });
      });
      return E;
    }
    const prod = env(-3.6, "🏭 production"), stg = env(3.6, "🧪 staging");
    k.label("📜 main.tf — the blueprint, written as code", { x: 0, y: 3.4, z: -2.6, size: 0.5, bg: "#c6e2ff" });
    function apply(E, label) {
      const todo = E.res.filter((r) => !r.up);
      if (!todo.length) return x.say(`✅ ${label}: <b>No changes.</b> The real world already matches the code 😌`);
      const lines = [];
      todo.forEach((r, i) => x.after(i * 0.4, () => {
        r.up = true; r.real.visible = true;
        r.real.material.color.setHex(r.r.c); r.real.rotation.set(0, 0, 0);
        r.real.scale.y = 0.01;
        x.tween(r.real.scale, { y: 1 }, 0.5, { ease: "back" });
        lines.push(`<span style="color:#1a9e55">+ ${r.r.id}</span>`);
        x.say(`<code>terraform apply</code> → ${label}<br>${lines.slice(-3).join("<br>")}${i === todo.length - 1 ? `<br><b>✅ ${todo.length} created</b>` : ""}`);
      }));
    }
    x.button("apply", "▶️ terraform apply", () => apply(prod, "production"), "green");
    x.button("stg", "🧬 Same code → staging", () => apply(stg, "staging (identical twin!)"), "blue");
    x.button("drift", "👻 Cause drift", () => {
      const ups = prod.res.filter((r) => r.up && r.r.id.startsWith("server"));
      if (!ups.length) return x.say("Nothing to break yet — run <b>apply</b> first!");
      const r = x.pick(ups);
      r.up = false;
      r.real.material.color.setHex(C.red);
      x.tween(r.real.rotation, { z: 1.4 }, 0.5, { ease: "in" });
      x.after(1.1, () => x.tween(r.real.scale, { y: 0.01 }, 0.3, { onDone: () => (r.real.visible = false) }));
      x.say("👻 Someone deleted a server <b>by hand</b> in the cloud console! Reality ≠ code (that's <b>drift</b>). Press <b>apply</b> to heal it.");
    }, "orange");
    x.button("destroy", "💣 terraform destroy", () => {
      [prod, stg].forEach((E) => E.res.filter((r) => r.up).forEach((r, i) => x.after(i * 0.12, () => { r.up = false; x.tween(r.real.scale, { y: 0.01 }, 0.4, { onDone: () => (r.real.visible = false) }); })));
      x.say("💣 <code>terraform destroy</code>: everything removed cleanly — no forgotten servers costing money.");
    }, "pink");
    x.say("📜 Infrastructure written as <b>code</b>. The see-through ghosts are the plan. Press <b>apply</b> and watch it get built!");
    return {};
  });

  /* ---------------- CH10: Monolith vs microservices ---------------- */
  R("micro", (x) => {
    const { k, C } = x;
    x.cam([0, 9.5, 13], [0, 0.7, 0]);
    x.swayAmount(0.1);
    k.ground(6.8, groundCol(x));
    const mono = k.box(3, 3, 3, C.orange, 0, 1.5, 0);
    const monoL = k.label("🏰 Monolith\n(one giant app)", { x: 0, y: 3.9, size: 0.6 });
    const gw = k.cyl(1, 1, 0.7, C.purple, 0, 0.35, 0, { seg: 6 });
    gw.scale.setScalar(0.01); gw.visible = false;
    const gwL = k.label("🚪 API Gateway", { x: 0, y: 1.4, size: 0.48 });
    gwL.visible = false;
    const SV = [["👤 Users", C.blue], ["🛒 Cart", C.pink], ["📦 Orders", C.teal], ["💳 Payments", C.green], ["🔎 Search", C.yellow], ["📣 Notify", C.red]].map(([n, c], i) => {
      const a = (i / 6) * Math.PI * 2 + Math.PI / 6, Rr = 4.3;
      const pos = k.v(Math.cos(a) * Rr, 0, Math.sin(a) * Rr);
      const g = k.group();
      const body = k.box(1.3, 1.1, 1.3, c, 0, 0.55, 0, { parent: g });
      k.label(n, { parent: g, y: 1.7, size: 0.48 });
      g.scale.setScalar(0.01); g.visible = false;
      const rod = k.rod(k.v(0, 0.3, 0), k.v(pos.x, 0.3, pos.z), 0.06, 0x9aa0b4);
      rod.visible = false;
      return { n, c, a, pos, g, body, rod, down: false, clones: [] };
    });
    let micro = false, monoDown = false;
    const parts = [];
    function spawnPart() {
      if (!micro) {
        const a = x.rand(0, Math.PI * 2);
        const from = k.v(Math.cos(a) * 6.5, 1.2, Math.sin(a) * 6.5);
        parts.push({ m: k.ball(0.14, 0xffffff, from.x, from.y, from.z, { seg: 8 }), from, to: k.v(0, 1.5, 0), p: 0, down: () => monoDown });
      } else {
        const s = x.pick(SV);
        const tgt = s.clones.length && Math.random() < 0.6 ? x.pick(s.clones).position.clone().setY(0.6) : s.pos.clone().setY(0.6);
        parts.push({ m: k.ball(0.14, 0xffffff, 0, 0.6, 0, { seg: 8 }), from: k.v(0, 0.6, 0), to: tgt, p: 0, down: () => s.down });
      }
    }
    x.every(0.16, spawnPart);
    function split(b) {
      micro = true;
      x.tween(mono.scale, { x: 0.01, y: 0.01, z: 0.01 }, 0.5, { onDone: () => (mono.visible = false) });
      monoL.visible = false;
      gw.visible = true; gwL.visible = true;
      x.tween(gw.scale, { x: 1, y: 1, z: 1 }, 0.5, { delay: 0.3, ease: "back" });
      SV.forEach((s, i) => {
        s.g.visible = true; s.g.position.set(0, 1, 0);
        x.tween(s.g.position, { x: s.pos.x, y: 0, z: s.pos.z }, 0.8, { delay: 0.3 + i * 0.08, ease: "out" });
        x.tween(s.g.scale, { x: 1, y: 1, z: 1 }, 0.8, { delay: 0.3 + i * 0.08, ease: "back", onDone: () => (s.rod.visible = true) });
      });
      b.innerHTML = "🧱 Back to monolith";
      x.say("✂️ Split into <b>microservices</b>: small apps, each with one job, talking through an API gateway. Each team owns one!");
    }
    function merge(b) {
      micro = false;
      SV.forEach((s) => {
        s.rod.visible = false;
        s.clones.forEach((c) => x.remove(c)); s.clones = [];
        x.tween(s.g.position, { x: 0, y: 1, z: 0 }, 0.5);
        x.tween(s.g.scale, { x: 0.01, y: 0.01, z: 0.01 }, 0.5, { onDone: () => (s.g.visible = false) });
      });
      x.tween(gw.scale, { x: 0.01, y: 0.01, z: 0.01 }, 0.4, { onDone: () => (gw.visible = false) });
      gwL.visible = false;
      mono.visible = true; monoL.visible = true;
      x.tween(mono.scale, { x: 1, y: 1, z: 1 }, 0.6, { delay: 0.4, ease: "back" });
      b.innerHTML = "✂️ Split into microservices";
      x.say("🏰 A <b>monolith</b>: everything in one big app. Simple to start… but one bug can take down everything.");
    }
    x.button("split", "✂️ Split into microservices", (b) => (micro ? merge(b) : split(b)), "purple");
    x.button("crash", "💥 Crash the payments code", () => {
      if (micro) {
        const s = SV[3];
        if (s.down) return;
        s.down = true; s.body.material.color.setHex(C.red);
        x.tween(s.g.rotation, { z: 0.3 }, 0.3);
        x.say("💥 Payments crashed… but Users, Cart, Search & friends <b>keep working</b>! Damage is contained 🧯");
        x.after(4, () => { s.down = false; s.body.material.color.setHex(s.c); x.tween(s.g.rotation, { z: 0 }, 0.3); x.say("🩹 Payments restarted on its own. Nobody else even noticed."); });
      } else {
        if (monoDown) return;
        monoDown = true; mono.material.color.setHex(C.red);
        x.say("💥 One bug in the payments code… and the <b>whole</b> monolith is down. Every user sees an error 😱");
        x.after(4, () => { monoDown = false; mono.material.color.setHex(C.orange); x.say("🩹 Monolith restarted. Everything was offline for a while."); });
      }
    }, "pink");
    x.button("scale", "📈 Scale Orders (sale day!)", () => {
      if (!micro) return x.say("🏰 To scale a monolith you must copy the <b>whole giant app</b> 💸. Split it first to scale just one part!");
      const s = SV[2];
      if (s.clones.length >= 2) return x.say("📦 Orders already has 3 copies — plenty for this sale!");
      const sign = s.clones.length ? -1 : 1;
      const t = k.v(-Math.sin(s.a), 0, Math.cos(s.a)).multiplyScalar(1.6 * sign);
      const c = k.box(1.1, 0.95, 1.1, C.teal, s.pos.x + t.x, 0.48, s.pos.z + t.z);
      c.scale.setScalar(0.01); x.tween(c.scale, { x: 1, y: 1, z: 1 }, 0.5, { ease: "back" });
      s.clones.push(c);
      x.say("📈 Only <b>Orders</b> got extra copies for the sale — cheap & targeted 💸");
    }, "teal");
    x.say("🏰 A <b>monolith</b>: everything in one big app. White dots are user requests. Try crashing it!");
    return {
      update(dt) {
        for (const p of parts.slice()) {
          p.p += dt * (p.back ? 1.6 : 1.1);
          if (p.p >= 1) {
            if (!p.back && p.down()) { p.back = true; p.p = 0; const f = p.from; p.from = p.to; p.to = f; p.m.material.color.setHex(C.red); continue; }
            x.remove(p.m); parts.splice(parts.indexOf(p), 1); continue;
          }
          p.m.position.lerpVectors(p.from, p.to, p.p);
        }
      },
    };
  });

  /* ---------------- CH12: Observability ---------------- */
  R("observe", (x) => {
    const { k, C, T } = x;
    x.cam([0, 5, 14], [0, 2.4, 0]);
    x.swayAmount(0.07);
    k.ground(6.5, groundCol(x));
    const SX = [-3.3, -1.1, 1.1, 3.3];
    const servers = SX.map((sx, i) => { const s = k.server(C.dark, sx, 0, 1.2); if (i === 3) { s.scale.setScalar(0.01); s.visible = false; } return s; });
    let n = 3;
    k.box(8, 4.1, 0.2, C.dark, 0, 4.9, -2.2);
    k.box(0.25, 2.9, 0.25, C.grey, -3, 1.45, -2.2);
    k.box(0.25, 2.9, 0.25, C.grey, 3, 1.45, -2.2);
    const cv = document.createElement("canvas"); cv.width = 768; cv.height = 384;
    const g = cv.getContext("2d");
    const tex = new T.CanvasTexture(cv);
    const screen = new T.Mesh(new T.PlaneGeometry(7.6, 3.8), new T.MeshBasicMaterial({ map: tex }));
    screen.position.set(0, 4.9, -2.08); x.root.add(screen);
    const siren = k.cyl(0.22, 0.28, 0.4, 0x992233, 1.1, 2.0, 1.2, { matOpts: { emissive: 0x000000 } });
    const pager = k.box(0.6, 1, 0.12, C.dark, 5.2, 0.8, 2);
    k.box(0.48, 0.62, 0.02, C.sky, 0, 0.08, 0.07, { parent: pager, edges: false });
    k.label("📟 On-call phone", { x: 5.2, y: 1.85, z: 2, size: 0.4 });
    k.label("🔵 metrics   🟡 logs   🩷 traces", { x: 0, y: 0.25, z: 3.4, size: 0.42 });

    const N = 90, cpu = Array(N).fill(35), err = Array(N).fill(1);
    let cT = 35, eT = 1, alert = false, overT = 0;
    const Y = (v) => 340 - v * 2.8;
    function draw() {
      g.fillStyle = "#fffdf3"; g.fillRect(0, 0, 768, 384);
      g.strokeStyle = "#e3dccb"; g.lineWidth = 2;
      for (let i = 0; i <= 4; i++) { const y = 60 + i * 70; g.beginPath(); g.moveTo(40, y); g.lineTo(750, y); g.stroke(); }
      g.font = '36px "Patrick Hand", cursive'; g.fillStyle = "#26262f"; g.fillText("📊 Live dashboard", 40, 44);
      g.font = '28px "Patrick Hand", cursive';
      g.fillStyle = "#3a86ff"; g.fillText("— CPU %", 420, 44);
      g.fillStyle = "#ef476f"; g.fillText("— errors", 560, 44);
      g.setLineDash([10, 8]); g.strokeStyle = "#ff9f1c"; g.lineWidth = 3;
      g.beginPath(); g.moveTo(40, Y(80)); g.lineTo(750, Y(80)); g.stroke(); g.setLineDash([]);
      g.fillStyle = "#e08600"; g.font = '24px "Patrick Hand", cursive'; g.fillText("alert line", 640, Y(80) - 8);
      const plot = (arr, col, sc) => {
        g.strokeStyle = col; g.lineWidth = 6; g.lineJoin = "round"; g.beginPath();
        arr.forEach((v, i) => { const px = 40 + (i / (N - 1)) * 710, py = Y(Math.min(100, v * sc)); i ? g.lineTo(px, py) : g.moveTo(px, py); });
        g.stroke();
      };
      plot(cpu, "#3a86ff", 1); plot(err, "#ef476f", 5.5);
      if (alert) {
        g.fillStyle = "rgba(239,71,111,.92)"; g.fillRect(214, 150, 340, 80);
        g.fillStyle = "#fff"; g.font = '44px "Patrick Hand", cursive'; g.fillText("🚨 ALERT FIRING", 240, 205);
      }
      tex.needsUpdate = true;
    }
    x.every(0.1, () => {
      cpu.shift(); const lc = cpu[N - 2]; cpu.push(Math.max(2, lc + (cT - lc) * 0.08 + x.rand(-3, 3)));
      err.shift(); const le = err[N - 2]; err.push(Math.max(0, le + (eT - le) * 0.1 + x.rand(-0.4, 0.4)));
      const c = cpu[N - 1], e = err[N - 1];
      const bad = c > 80 || e > 5;
      overT = bad ? overT + 0.1 : 0;
      if (!alert && overT > 0.8) { alert = true; x.say(`🚨 <b>Alert!</b> ${c > 80 ? "CPU above 80%" : "Error rate above 5%"} for too long → the on-call engineer's phone buzzes 📟`); }
      if (alert && !bad) { alert = false; x.say("✅ Back to normal. The alert resolves and the team writes a short, blameless <b>postmortem</b> 📝"); }
      draw();
      const col = e > 5 || c > 85 ? C.red : c > 65 ? C.orange : C.green;
      servers.forEach((s) => s.userData.lights.forEach((l) => l.material.color.setHex(col)));
    });
    draw();
    const parts = [];
    x.every(0.14, () => {
      const s = servers[Math.floor(Math.random() * n)];
      const kind = x.pick([C.blue, C.yellow, C.pink]);
      const from = s.position.clone().setY(1.9);
      parts.push({ m: k.ball(0.09, kind, from.x, from.y, from.z, { seg: 6 }), from, to: k.v(x.rand(-3, 3), 3.1, -1.9), p: 0 });
    });
    x.button("spike", "📈 Traffic spike", () => { cT = 96; x.say("📈 Everyone's shopping at once! CPU is climbing… watch the blue line."); }, "orange");
    x.button("bug", "🐞 Bad deploy", () => { eT = 14; x.say("🐞 A buggy release went out. The error rate (red line) is jumping…"); }, "pink");
    x.button("fix", "🩹 Fix it", () => {
      const msg = [];
      if (eT > 5) { eT = 1; msg.push("⏪ Rolled back the bad release → errors drop"); }
      if (cT > 80) {
        cT = 48;
        if (n < 4) { const s = servers[3]; s.visible = true; x.tween(s.scale, { x: 1, y: 1, z: 1 }, 0.6, { ease: "back" }); n = 4; }
        msg.push("🤖 Auto-scaled: more servers share the load → CPU calms down");
      }
      x.say(msg.length ? msg.join("<br>") : "😎 Everything is green. Nothing to fix!");
    }, "green");
    x.say("👀 Every server constantly reports <b>metrics</b> 🔵, <b>logs</b> 🟡 and <b>traces</b> 🩷 to the dashboard. Try breaking something!");
    return {
      update(dt, t) {
        for (const p of parts.slice()) {
          p.p += dt * 1.2;
          if (p.p >= 1) { x.remove(p.m); parts.splice(parts.indexOf(p), 1); continue; }
          p.m.position.lerpVectors(p.from, p.to, p.p);
          p.m.position.y += Math.sin(p.p * Math.PI) * 0.6;
        }
        siren.material.emissive.setHex(alert && Math.sin(t * 14) > 0 ? 0xff2244 : 0x000000);
        pager.position.x = 5.2 + (alert ? Math.sin(t * 70) * 0.05 : 0);
      },
    };
  });

  /* ---------------- CH13: DevSecOps ---------------- */
  R("secops", (x) => {
    const { k, C, T } = x;
    x.cam([0, 6.2, 15], [0.3, 1.3, 0]);
    x.swayAmount(0.07);
    k.box(14.5, 0.2, 2, C.dark, -0.7, 0.1, 0);
    k.person(C.pink, -8.3, 0, -0.4);
    k.label("👩‍💻 git push", { x: -8.3, y: 2.1, size: 0.45 });
    const G = [
      { x: -4.2, n: "🔑 Secrets scan", c: C.yellow, m: "🚫 A password was hidden in the code!" },
      { x: -1, n: "📚 Dependency scan", c: C.orange, m: "🚫 An old library with a known security hole (CVE)!" },
      { x: 2.2, n: "🐳 Image scan", c: C.teal, m: "🚫 The container runs as all-powerful “root”!" },
    ];
    G.forEach((gt) => {
      gt.ring = k.mesh(new T.TorusGeometry(1.35, 0.17, 10, 36), gt.c, gt.x, 1.45, 0, { edges: false });
      gt.ring.rotation.y = Math.PI / 2;
      gt.lbl = k.label(gt.n, { x: gt.x, y: 3.3, size: 0.48 });
    });
    const CX = 6.4;
    const keep = k.box(2.4, 1.7, 2.4, 0xe8dfc8, CX, 0.85, 0);
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => { k.cyl(0.42, 0.42, 2.5, 0xe8dfc8, CX + a * 1.2, 1.25, b * 1.2); k.cone(0.55, 0.8, C.red, CX + a * 1.2, 2.9, b * 1.2); });
    k.cyl(0.04, 0.04, 1.2, C.dark, CX, 2.3, 0);
    k.box(0.6, 0.35, 0.03, C.pink, CX + 0.3, 2.7, 0);
    const shield = k.mesh(new T.SphereGeometry(2.6, 28, 16, 0, Math.PI * 2, 0, Math.PI / 2), null, CX, 0.1, 0, { edges: false, material: new T.MeshBasicMaterial({ color: C.sky, transparent: true, opacity: 0.2, depthWrite: false }) });
    k.label("🏰 Production", { x: CX, y: 4.1, size: 0.52 });

    const pk = [];
    let on = true, caught = 0, lastSay = 0, now = 0;
    const say = (h) => { lastSay = now; x.say(h); };
    function send(bad) {
      const m = bad ? k.mesh(new T.IcosahedronGeometry(0.42, 0), C.purple, -7.6, 0.8, 0) : k.box(0.55, 0.55, 0.55, C.blue, -7.6, 0.5, 0);
      pk.push({ m, bad, gi: Math.floor(Math.random() * 3), x: -7.6, st: "move" });
    }
    function drop(p) { const i = pk.indexOf(p); if (i >= 0) pk.splice(i, 1); }
    function catchIt(p, gt) {
      p.st = "caught"; caught++;
      gt.ring.material.color.setHex(C.red);
      x.after(0.8, () => gt.ring.material.color.setHex(on ? gt.c : C.grey));
      x.tween(p.m.scale, { x: 1.8, y: 1.8, z: 1.8 }, 0.25, { onDone: () => x.tween(p.m.scale, { x: 0.01, y: 0.01, z: 0.01 }, 0.25, { onDone: () => { x.remove(p.m); drop(p); } }) });
      burst(x, p.m.position.clone(), 10, 1.2);
      say(`${gt.m} <b>Caught early</b> at the ${gt.n} gate → a 5-minute fix instead of a disaster 👍 (caught so far: ${caught})`);
    }
    function arrive(p) {
      p.st = "in";
      if (p.bad) {
        keep.material.color.setHex(C.red);
        x.after(1.2, () => keep.material.color.setHex(0xe8dfc8));
        shield.scale.setScalar(1.25); x.tween(shield.scale, { x: 1, y: 1, z: 1 }, 0.6, { ease: "back" });
        say("😱 Security checks were OFF — the vulnerability reached <b>production</b>! Now it's an emergency (and ~100× costlier to fix)");
      } else if (now - lastSay > 4) say("✅ Clean code passed all 3 security gates and entered production 🏰");
      x.tween(p.m.scale, { x: 0.01, y: 0.01, z: 0.01 }, 0.3, { onDone: () => { x.remove(p.m); drop(p); } });
    }
    x.every(2.3, () => send(Math.random() < 0.35), 0.4);
    x.button("safe", "📦 Send safe code", () => send(false), "blue");
    x.button("vuln", "🦠 Sneak in a vulnerability", () => send(true), "purple");
    x.button("tog", "🛡️ Security checks: ON", (b) => {
      on = !on;
      G.forEach((gt) => {
        x.tween(gt.ring.scale, on ? { x: 1, y: 1, z: 1 } : { x: 0.45, y: 0.45, z: 0.45 }, 0.4);
        gt.ring.material.color.setHex(on ? gt.c : C.grey);
        k.setLabel(gt.lbl, on ? gt.n : gt.n + " (OFF)");
      });
      b.innerHTML = on ? "🛡️ Security checks: ON" : "⚠️ Security checks: OFF";
      say(on ? "🛡️ Guards back on duty: every change is scanned automatically." : "⚠️ Checks OFF (the old way: security only at the very end…). Watch what sneaks through 🦠");
    }, "green");
    say("🛡️ <b>DevSecOps</b> = security guards <b>inside</b> the pipeline. Every change walks through 3 scanners before production. 🦠 = vulnerability");
    return {
      update(dt, t) {
        now = t;
        for (const p of pk.slice()) {
          if (p.st !== "move") continue;
          p.x += dt * 2.3; p.m.position.x = p.x;
          if (p.bad) { p.m.rotation.x += dt * 3; p.m.rotation.y += dt * 2; p.m.position.y = 0.8 + Math.sin(t * 6) * 0.1; }
          if (p.bad && on) { const gt = G[p.gi]; if (p.x >= gt.x - 0.1) catchIt(p, gt); continue; }
          if (p.x >= CX - 1.4) arrive(p);
        }
      },
    };
  });

  /* ---------------- CH14: Deployment strategies ---------------- */
  R("deploy", (x) => {
    const { k, C } = x;
    x.cam([0, 9, 13], [0.4, 0.3, 0.2]);
    x.swayAmount(0.07);
    k.ground(7.6, groundCol(x));
    [[-7.4, -1], [-7.7, 0.4], [-7.1, 1.5]].forEach(([a, b], i) => k.person([C.pink, C.yellow, C.purple][i], a, 0, b));
    k.label("😀 Users", { x: -7.4, y: 2.2, size: 0.45 });
    k.cyl(0.9, 1, 0.9, C.orange, -4, 0.45, 0);
    k.label("⚖️ Load balancer", { x: -4, y: 1.7, size: 0.45 });
    const POS = [[1.5, -1.4], [3.6, -1.4], [5.7, -1.4], [1.5, 1.4], [3.6, 1.4], [5.7, 1.4]];
    const SV = POS.map(([sx, sz]) => ({ g: k.server(C.blue, sx, 0, sz), ver: 1, active: true }));
    const live = k.label(" ", { x: 3.6, y: 3.7, size: 0.5, bg: "#fff3a3" });
    function set(i, ver, active) {
      const s = SV[i]; s.ver = ver; s.active = active;
      const m = s.g.userData.body.material;
      m.color.setHex(ver === 0 ? C.grey : ver === 1 ? C.blue : C.green);
      m.transparent = !active; m.opacity = active ? 1 : 0.35; m.needsUpdate = true;
      s.g.userData.lights.forEach((l) => (l.visible = active));
    }
    let mode = "none", canaryP = 0, script = [];
    const parts = [], hist = [];
    function pickServer() {
      const act = SV.filter((s) => s.active);
      if (!act.length) return null;
      const g2 = act.filter((s) => s.ver === 2), b1 = act.filter((s) => s.ver === 1);
      if (mode === "canary" && g2.length && b1.length) return Math.random() < canaryP ? x.pick(g2) : x.pick(b1);
      return x.pick(act);
    }
    x.every(0.1, () => {
      const s = pickServer(); if (!s) return;
      const z0 = x.rand(-1.2, 1.2);
      parts.push({ m: k.ball(0.13, 0xffffff, -7, 0.6, z0, { seg: 8 }), a: k.v(-7, 0.6, z0), b: k.v(-4, 1.0, 0), c: s.g.position.clone().setY(1.95), s, p: 0 });
      hist.push(s.ver); if (hist.length > 60) hist.shift();
    });
    const clear = () => { script.forEach((tm) => x.cancel(tm)); script = []; };
    const at = (s, fn) => script.push(x.after(s, fn));
    const all = (v) => SV.forEach((_, i) => set(i, v, true));
    x.button("bg", "🔵🟢 Blue / Green", () => {
      clear(); mode = "bg";
      [0, 1, 2].forEach((i) => set(i, 1, true)); [3, 4, 5].forEach((i) => set(i, 2, false));
      x.say("🔵 <b>Blue</b> (v1, back row) serves everyone. 🟢 <b>Green</b> (v2, front row) is installed & tested quietly on the side…");
      at(3, () => { [0, 1, 2].forEach((i) => set(i, 1, false)); [3, 4, 5].forEach((i) => set(i, 2, true)); x.say("🔀 <b>Flip!</b> All traffic jumps to Green instantly. Blue waits on standby as an instant undo button ⏪"); });
    }, "blue");
    x.button("canary", "🐤 Canary", () => {
      clear(); mode = "canary"; all(1); canaryP = 0;
      x.say("🐤 Canary: first we send just a <b>few</b> users to v2…");
      at(1.2, () => { set(5, 2, true); canaryP = 0.1; x.say("🐤 <b>10%</b> of users get v2 (the canary in the coal mine). Watching errors & speed… 👀"); });
      at(5.5, () => { set(3, 2, true); set(4, 2, true); canaryP = 0.5; x.say("📊 The canary is healthy → <b>50%</b> of users"); });
      at(9.5, () => { all(2); x.say("🎉 <b>100% on v2</b>. If metrics had looked bad, we'd have stopped at 10% and only a few users would notice."); });
    }, "yellow orange");
    x.button("roll", "🔄 Rolling", () => {
      clear(); mode = "rolling"; all(1);
      x.say("🔄 Rolling update: replace servers <b>one at a time</b>…");
      for (let i = 0; i < 6; i++) {
        at(0.8 + i * 1.3, () => { set(i, 0, false); x.say(`🔄 Updating server ${i + 1} of 6… the other 5 keep serving users`); });
        at(0.8 + i * 1.3 + 0.9, () => set(i, 2, true));
      }
      at(0.8 + 6 * 1.3 + 0.4, () => x.say("✅ Rolling update done — zero downtime, no extra servers needed."));
    }, "teal");
    x.button("back", "⏪ Rollback", () => { clear(); mode = "none"; all(1); x.say("⏪ <b>Rollback!</b> Everyone's back on v1 in seconds. Bad releases are no big deal when undo is easy."); }, "pink");
    all(1);
    x.say("⚖️ Users → load balancer → servers. Pick a strategy to roll out <b>v2</b> 🟢 without scaring anyone!");
    return {
      update(dt) {
        for (const p of parts.slice()) {
          p.p += dt * 1.5;
          if (p.p < 1) p.m.position.lerpVectors(p.a, p.b, p.p);
          else if (p.p < 2) { p.m.position.lerpVectors(p.b, p.c, p.p - 1); if (!p.col) { p.col = 1; p.m.material.color.setHex(p.s.ver === 2 ? C.green : C.blue); } }
          else { x.remove(p.m); parts.splice(parts.indexOf(p), 1); }
        }
        const v2 = hist.filter((v) => v === 2).length / Math.max(1, hist.length);
        k.setLabel(live, `🔵 v1: ${Math.round((1 - v2) * 100)}%  ·  🟢 v2: ${Math.round(v2 * 100)}%`);
      },
    };
  });

  /* ---------------- CH16: SRE & chaos ---------------- */
  R("sre", (x) => {
    const { k, C, T } = x;
    x.cam([0, 8.5, 14], [0.5, 0.7, -0.2]);
    x.swayAmount(0.07);
    const zones = [k.box(4.8, 0.3, 2.8, 0xc6e2ff, -3.2, 0.15, -1.6), k.box(4.8, 0.3, 2.8, 0xc6e2ff, 3.2, 0.15, -1.6)];
    k.label("🅰️ Zone A (data center 1)", { x: -3.2, y: 0.3, z: 0.1, size: 0.4 });
    k.label("🅱️ Zone B (data center 2)", { x: 3.2, y: 0.3, z: 0.1, size: 0.4 });
    const SV = [-4.3, -2.1, 2.1, 4.3].map((sx, i) => ({ g: k.server(C.blue, sx, 0.3, -1.8), zone: i < 2 ? 0 : 1, up: true, known: true, x: sx }));
    k.cyl(0.8, 0.9, 0.7, C.orange, 0, 0.35, 2.4);
    k.label("⚖️ Load balancer", { x: 0, y: 1.5, z: 2.4, size: 0.42 });
    const bgeo = new T.BoxGeometry(0.55, 3, 0.55); bgeo.translate(0, 1.5, 0);
    const bar = k.mesh(bgeo, C.green, 7, 0, 0.6);
    k.mesh(new T.BoxGeometry(0.8, 3.1, 0.8).translate(0, 1.55, 0), null, 7, 0, 0.6, { material: new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.12, depthWrite: false }) });
    k.label("💰 Error\nbudget", { x: 7, y: 3.9, z: 0.6, size: 0.45 });
    const slo = k.label(" ", { x: 0, y: 4.0, z: -1.6, size: 0.55, bg: "#fff3a3" });
    const monkey = k.group(-4.6, 0, 3.2);
    k.ball(0.45, C.wood, 0, 0.45, 0, { parent: monkey });
    k.ball(0.18, C.wood, -0.42, 0.78, 0, { parent: monkey });
    k.ball(0.18, C.wood, 0.42, 0.78, 0, { parent: monkey });
    k.ball(0.28, 0xf2d4b0, 0, 0.4, 0.28, { parent: monkey });
    k.ball(0.06, 0x26262f, -0.12, 0.6, 0.4, { parent: monkey });
    k.ball(0.06, 0x26262f, 0.12, 0.6, 0.4, { parent: monkey });
    k.label("🐒 Chaos Monkey", { parent: monkey, y: 1.4, size: 0.4 });

    let budget = 1, total = 20000, good = 19995, warned = false, busy = false;
    const parts = [];
    x.every(0.9, () => SV.forEach((s) => (s.known = s.up)));
    x.every(0.12, () => {
      const from = k.v(x.rand(-1.5, 1.5), 0.5, 7.5);
      const known = SV.filter((s) => s.known);
      const s = known.length ? x.pick(known) : null;
      parts.push({ m: k.ball(0.12, 0xffffff, from.x, from.y, from.z, { seg: 8 }), a: from, b: k.v(0, 0.9, 2.4), c: s ? s.g.position.clone().setY(2.3) : k.v(0, -1, 2.4), s, p: 0 });
    });
    function knock(s) {
      if (!s.up) return;
      s.up = false;
      s.g.userData.body.material.color.setHex(C.red);
      s.g.userData.lights.forEach((l) => l.material.color.setHex(C.red));
      x.tween(s.g.rotation, { z: s.x < 0 ? 1.3 : -1.3 }, 0.5, { ease: "in" });
      x.after(4.5, () => heal(s));
    }
    function heal(s) {
      if (s.up) return;
      s.up = true;
      x.tween(s.g.rotation, { z: 0 }, 0.5, { ease: "back" });
      s.g.userData.body.material.color.setHex(C.blue);
      s.g.userData.lights.forEach((l) => l.material.color.setHex(C.green));
      zones.forEach((z) => z.material.color.setHex(0xc6e2ff));
    }
    x.button("monkey", "🐒 Release chaos monkey", () => {
      if (busy) return;
      const ups = SV.filter((s) => s.up);
      if (!ups.length) return;
      busy = true;
      const s = x.pick(ups), from = monkey.position.clone(), to = s.g.position.clone().setY(2.2);
      x.tween({ p: 0 }, { p: 1 }, 0.7, {
        onUpdate: (e) => { monkey.position.lerpVectors(from, to, e); monkey.position.y += Math.sin(e * Math.PI) * 2.5; },
        onDone: () => {
          knock(s);
          x.say("🐒 Chaos Monkey broke a server <b>on purpose</b>! The load balancer stops sending traffic there within ~1s → users barely notice 😎");
          x.after(0.4, () => x.tween({ p: 0 }, { p: 1 }, 0.7, { onUpdate: (e) => { monkey.position.lerpVectors(to, from, e); monkey.position.y += Math.sin(e * Math.PI) * 2.5; }, onDone: () => (busy = false) }));
        },
      });
    }, "orange");
    x.button("zone", "🌩️ Zone A power cut", () => {
      zones[0].material.color.setHex(0x555a70);
      SV.filter((s) => s.zone === 0).forEach(knock);
      x.say("🌩️ Zone A lost power! Zone B carries everyone. That's why production runs in <b>2+ zones</b>.");
    }, "purple");
    x.button("fix", "🛠️ Repair all", () => { SV.forEach(heal); x.say("🛠️ All healthy. (Usually automation does this for you — no 3 AM heroics.)"); }, "green");
    x.say("🎯 Goal (SLO): <b>99.9%</b> of requests succeed. The <b>error budget</b> 💰 is the 0.1% we're allowed to fail. Try breaking things!");
    return {
      update(dt) {
        for (const p of parts.slice()) {
          p.p += dt * 1.6;
          if (p.p < 1) { p.m.position.lerpVectors(p.a, p.b, p.p); continue; }
          if (p.p < 2) { p.m.position.lerpVectors(p.b, p.c, p.p - 1); continue; }
          if (!p.done) {
            p.done = true; total++;
            if (p.s && p.s.up) { good++; p.m.material.color.setHex(C.green); }
            else { p.m.material.color.setHex(C.red); budget = Math.max(0, budget - 0.035); }
          }
          if (p.p > 2.4) { x.remove(p.m); parts.splice(parts.indexOf(p), 1); }
        }
        budget = Math.min(1, budget + dt * 0.004);
        bar.scale.y = Math.max(0.02, budget);
        bar.material.color.setHex(budget > 0.5 ? C.green : budget > 0.25 ? C.orange : C.red);
        if (budget < 0.25 && !warned) { warned = true; x.say("⚠️ Error budget almost spent → pause risky releases and spend time on reliability. That's the SRE deal 🤝"); }
        if (budget > 0.6) warned = false;
        k.setLabel(slo, `🎯 SLO 99.9%  ·  measured: ${((good / total) * 100).toFixed(2)}%`);
      },
    };
  });

  /* ---------------- CH19: Global production ---------------- */
  R("prod", (x) => {
    const { k, C, T } = x;
    x.cam([0, 2.2, 12], [0, 0, 0], 1.3);
    x.swayAmount(0);
    x.env({ island: false, seaY: -4.5 });
    const W = k.group();
    W.rotation.x = 0.35;
    W.updateMatrixWorld();
    const R0 = 3;
    k.ball(R0, C.ocean, 0, 0, 0, { parent: W, seg: 40 });
    const ll = (lat, lon, r = R0) => { const phi = (90 - lat) * D2R, th = (lon + 180) * D2R; return k.v(-r * Math.sin(phi) * Math.cos(th), r * Math.cos(phi), r * Math.sin(phi) * Math.sin(th)); };
    [[48, -100], [55, -115], [38, -92], [20, -100], [-8, -62], [-25, -58], [50, 15], [45, 32], [8, 18], [-15, 25], [12, 0], [50, 90], [57, 62], [35, 105], [22, 78], [-25, 135], [63, 120], [30, 42], [68, -42]].forEach(([la, lo]) => {
      for (let i = 0; i < 4; i++) {
        const p = ll(la + x.rand(-9, 9), lo + x.rand(-12, 12), R0 * 0.985);
        const b = k.ball(x.rand(0.35, 0.7), C.green, p.x, p.y, p.z, { parent: W, seg: 10 });
        b.scale.z = 0.28; b.lookAt(W.localToWorld(k.v(0, 0, 0)));
      }
    });
    const RG = [{ n: "🇺🇸 us-east", la: 38, lo: -77, c: C.pink, hc: "#ff4f8b" }, { n: "🇪🇺 eu-west", la: 53, lo: -8, c: C.yellow, hc: "#ffd23f" }, { n: "🌏 ap-south", la: 19, lo: 73, c: C.purple, hc: "#8338ec" }].map((r) => {
      r.p = ll(r.la, r.lo, R0);
      const g = k.group(r.p.x, r.p.y, r.p.z, W);
      g.lookAt(W.localToWorld(r.p.clone().multiplyScalar(2)));
      r.tower = k.box(0.45, 0.45, 0.9, r.c, 0, 0, 0.45, { parent: g });
      k.ball(0.18, 0xffffff, 0, 0, 1.0, { parent: g });
      const lp = ll(r.la, r.lo, R0 + 1.5);
      r.lbl = k.label(r.n, { parent: W, x: lp.x, y: lp.y, z: lp.z, size: 0.45, depthTest: true });
      r.up = true;
      return r;
    });
    const arcs = [];
    let rate = 7, acc = 0;
    function req() {
      const p = ll(x.rand(-45, 65), x.rand(-170, 175), R0 * 1.01);
      const live = RG.filter((r) => r.up);
      if (!live.length) return;
      let best = live[0], bd = -2;
      const pn = p.clone().normalize();
      live.forEach((r) => { const d = r.p.clone().normalize().dot(pn); if (d > bd) { bd = d; best = r; } });
      const end = best.p.clone().multiplyScalar(1.03);
      const mid = p.clone().add(end).multiplyScalar(0.5);
      mid.setLength(R0 * (1.15 + (1 - bd) * 0.45));
      const curve = new T.QuadraticBezierCurve3(p, mid, end);
      arcs.push({ curve, line: k.line(curve.getPoints(24), best.c, { parent: W, opacity: 0.6 }), dot: k.ball(0.07, 0xffffff, p.x, p.y, p.z, { parent: W, seg: 6 }), p: 0 });
    }
    x.button("bf", "🛍️ Black Friday!", () => {
      rate = 28;
      RG.filter((r) => r.up).forEach((r) => { x.tween(r.tower.scale, { z: 2.2 }, 0.6, { ease: "back" }); k.setLabel(r.lbl, r.n + "\n🔥 4 → 16 servers"); });
      x.say("🛍️ <b>Black Friday!</b> Traffic ×4 → every region <b>auto-scales up</b> 📈 … and scales back down afterwards to save money 💸");
      x.after(7, () => { rate = 7; RG.forEach((r) => { if (r.up) { x.tween(r.tower.scale, { z: 1 }, 0.6); k.setLabel(r.lbl, r.n); } }); x.say("😌 Sale over → scaled back down. You only pay for what you use."); });
    }, "orange");
    x.button("out", "🌩️ Take eu-west down", (b) => {
      const r = RG[1];
      r.up = !r.up;
      r.tower.material.color.setHex(r.up ? r.c : C.red);
      x.tween(r.tower.scale, { z: r.up ? 1 : 0.3 }, 0.5);
      k.setLabel(r.lbl, r.up ? r.n : r.n + "\n❌ DOWN");
      b.innerHTML = r.up ? "🌩️ Take eu-west down" : "♻️ Restore eu-west";
      x.say(r.up ? "♻️ eu-west is back. European users go to their nearest region again." : "🌩️ eu-west is down! European users are automatically routed to the next-closest region — a bit slower, but <b>still online</b> 🎉");
    }, "pink");
    x.say("🌍 Real apps run in several <b>regions</b> around the world. Each user (white dot) is sent to the nearest healthy one.");
    return {
      update(dt) {
        W.rotation.y += dt * 0.15;
        acc += dt * rate;
        while (acc > 1) { acc--; req(); }
        for (const a of arcs.slice()) {
          a.p += dt * 1.1;
          if (a.p >= 1) { x.remove(a.line); x.remove(a.dot); arcs.splice(arcs.indexOf(a), 1); continue; }
          a.dot.position.copy(a.curve.getPoint(a.p));
        }
      },
    };
  });

  /* ---------------- CH20: Maturity staircase ---------------- */
  R("practices", (x) => {
    const { k, C, T } = x;
    x.cam([0, 6.8, 16], [0, 2.7, 0]);
    x.swayAmount(0.1);
    const L = [
      ["😵", "Manual", C.red, "Level 0 — 😵 Deploys by hand on Friday night, fingers crossed. Nobody knows what's really running."],
      ["🌳", "Git", C.orange, "Level 1 — 🌳 Everything in version control. You can see who changed what — and undo it."],
      ["🤖", "CI", C.yellow, "Level 2 — 🤖 Every change is built & tested automatically. Bugs caught in minutes, not months."],
      ["🚚", "CD", C.green, "Level 3 — 🚚 Push-button (or automatic) deploys, many times a day. Boring = good!"],
      ["📦", "IaC +\nContainers", C.teal, "Level 4 — 📦 Servers & environments are code. Rebuild anything, anywhere, in minutes."],
      ["🔭", "Observe", C.blue, "Level 5 — 🔭 Dashboards, alerts, tracing. You spot problems before users do."],
      ["🏆", "SRE +\nPlatform", C.purple, "Level 6 — 🏆 SLOs, error budgets, chaos tests, self-service platform. Elite team! 🎉"],
    ];
    const steps = L.map((l, i) => {
      const h = 0.5 + i * 0.75, sx = -6.6 + i * 2.2;
      const geo = new T.BoxGeometry(2.1, h, 2.4); geo.translate(0, h / 2, 0);
      k.mesh(geo, l[2], sx, 0, 0);
      k.label(`${l[0]} ${l[1]}`, { x: sx, y: Math.max(0.35, h * 0.5), z: 1.35, size: 0.42 });
      return { x: sx, h };
    });
    const top = steps[6];
    k.cyl(0.05, 0.05, 2, C.dark, top.x + 0.6, top.h + 1, -0.6);
    const flag = k.box(0.9, 0.55, 0.04, C.pink, top.x + 1.05, top.h + 1.7, -0.6);
    k.cyl(0.35, 0.15, 0.5, C.gold, top.x - 0.5, top.h + 0.25, -0.6);
    k.ball(0.35, C.gold, top.x - 0.5, top.h + 0.6, -0.6);
    let lvl = 0;
    const me = k.person(C.pink, steps[0].x, steps[0].h, 0.2);
    function go(to) {
      const a = { x: me.position.x, h: me.position.y }, b = steps[to];
      lvl = to;
      x.tween({ p: 0 }, { p: 1 }, 0.7, { onUpdate: (e) => { me.position.x = a.x + (b.x - a.x) * e; me.position.y = a.h + (b.h - a.h) * e + Math.sin(e * Math.PI) * 1.3; } });
      x.say(L[to][3]);
      if (to === 6) x.after(0.7, () => burst(x, k.v(top.x, top.h + 1.5, 0), 26));
    }
    x.button("up", "⬆️ Level up", () => (lvl < 6 ? go(lvl + 1) : x.say("🏆 Top of the mountain! In real life you keep improving — there's always a next step ♾️")), "green");
    x.button("reset", "🔁 Start over", () => go(0), "ghost");
    x.say(L[0][3]);
    return { update(dt, t) { flag.rotation.y = Math.sin(t * 3) * 0.25; } };
  });
})();
