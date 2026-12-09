/* =========================================================
   3D scenes: hero + chapters 1-13 (welcome, basics, ownership)
   Each scene: Kit.register("id", (x) => { ... }) — see kit.js for the x API.
   ========================================================= */
(function () {
  const C = Kit.C;
  C.rust = 0xf74c00;
  C.shell = 0xff6a2b;
  const R = Kit.register;

  /* ---------- shared builders ---------- */
  Kit.ferris = function (x, o = {}) {
    const g = x.group(o);
    const body = x.ball(1, C.shell, { parent: g, y: 0.75 });
    body.scale.set(1.45, 0.72, 1.1);
    const eyes = [];
    [-0.38, 0.38].forEach((ex) => {
      x.cyl(0.06, 0.07, 0.55, C.shell, { parent: g, x: ex, y: 1.55, z: 0.35, outline: false });
      const e = x.ball(0.2, C.white, { parent: g, x: ex, y: 1.88, z: 0.38 });
      x.ball(0.09, 0x1b1726, { parent: e, z: 0.15, y: 0.02 });
      eyes.push(e);
    });
    const smile = x.mesh(new x.T.TorusGeometry(0.26, 0.045, 8, 18, Math.PI), 0x1b1726, { parent: g, y: 0.78, z: 1.08, rz: Math.PI, outline: false });
    const claw = (side) => {
      const arm = x.group({ parent: g, x: side * 1.35, y: 0.8, z: 0.45 });
      x.cyl(0.1, 0.1, 0.8, C.shell, { parent: arm, x: side * 0.32, y: 0.2, rz: -side * 0.9, outline: false });
      const hand = x.group({ parent: arm, x: side * 0.72, y: 0.55 });
      const a = x.ball(0.36, C.rust, { parent: hand });
      a.scale.set(1, 0.8, 0.8);
      x.cone(0.16, 0.45, C.rust, { parent: hand, y: 0.38, x: side * 0.08, rz: -side * 0.3, outline: false });
      return { arm, hand };
    };
    const L = claw(-1), Rr = claw(1);
    const legs = [];
    [-1, 1].forEach((side) => [-0.45, 0, 0.45].forEach((lz) => {
      legs.push(x.cyl(0.06, 0.05, 0.85, C.rust, { parent: g, x: side * 1.25, y: 0.25, z: lz, rz: side * 0.95, outline: false }));
    }));
    return { g, body, eyes, smile, clawL: L, clawR: Rr, legs };
  };

  Kit.wave = async function (x, f, times = 3) {
    for (let i = 0; i < times; i++) {
      await x.spin(f.clawR.arm, { z: 0.5 }, 0.16);
      await x.spin(f.clawR.arm, { z: -0.1 }, 0.16);
    }
    await x.spin(f.clawR.arm, { z: 0 }, 0.15);
  };
  Kit.hop = async function (x, obj, h = 1) {
    const y = obj.position.y;
    await x.move(obj, { y: y + h }, 0.22, { ease: "out" });
    await x.move(obj, { y }, 0.22, { ease: "in" });
  };
  Kit.shake = async function (x, obj, amt = 0.25) {
    const px = obj.position.x;
    for (let i = 0; i < 3; i++) {
      await x.move(obj, { x: px + amt }, 0.06, { ease: "lin" });
      await x.move(obj, { x: px - amt }, 0.06, { ease: "lin" });
    }
    await x.move(obj, { x: px }, 0.06);
  };
  /** a box with a text label on its front face */
  Kit.blk = function (x, text, color, pos, size = [1.6, 0.8, 0.6], o = {}) {
    const g = x.group({ x: pos[0], y: pos[1], z: pos[2] || 0, parent: o.parent });
    const b = x.box(size[0], size[1], size[2], color, { parent: g, opacity: o.opacity });
    const l = x.label(text, { size: o.ls || 0.38, z: size[2] / 2 + 0.05, parent: g, bg: o.bg || "none", fg: o.fg });
    return { g, b, l };
  };
  Kit.wood = function (x, text, pos, s = 0.9, o = {}) {
    const g = x.group({ x: pos[0], y: pos[1], z: pos[2] || 0, parent: o.parent });
    x.box(s, s, s, C.wood, { parent: g });
    [-1, 1].forEach((k) => x.box(s * 1.02, s * 0.12, s * 1.02, C.brown, { parent: g, y: k * s * 0.32, outline: false }));
    const l = x.label(text, { size: o.ls || 0.34, y: s * 0.85, parent: g });
    return { g, l };
  };
  Kit.padlock = function (x, o = {}) {
    const g = x.group(o);
    x.box(0.6, 0.5, 0.25, C.gold, { parent: g });
    const shackle = x.torus(0.2, 0.06, C.steel, { parent: g, y: 0.3 });
    return { g, shackle };
  };

  /* ================= HERO ================= */
  R("hero", (x) => {
    x.cam(0, 4.2, 12, 1.4);
    x.floor(5.2, C.cream);
    const f = Kit.ferris(x, { y: 0 });
    const words = [["⚡ fast", C.yellow, "#fff1a1"], ["🛡️ safe", C.green, "#c4f4d3"], ["🤝 friendly", C.pink, "#ffc8df"], ["🧵 concurrent", C.blue, "#c6ddff"]];
    const orbit = words.map(([t, c, bg], i) => ({ l: x.label(t, { size: 0.5, bg }), a: (i / words.length) * Math.PI * 2 }));
    const gears = [];
    [[-3.6, 2.6, -1.5, 0.7, C.purple], [3.7, 3.1, -1.2, 0.55, C.teal]].forEach(([gx, gy, gz, r, c]) => {
      const g = x.group({ x: gx, y: gy, z: gz });
      x.torus(r, 0.16, c, { parent: g });
      for (let k = 0; k < 8; k++) x.box(0.22, 0.3, 0.22, c, { parent: g, x: Math.cos((k / 8) * Math.PI * 2) * (r + 0.2), y: Math.sin((k / 8) * Math.PI * 2) * (r + 0.2), rz: (k / 8) * Math.PI * 2, outline: false });
      gears.push(g);
    });
    let speed = 1;
    x.tick((dt, t) => {
      orbit.forEach((o, i) => {
        o.a += dt * 0.5 * speed;
        o.l.position.set(Math.cos(o.a) * 3.6, 2.4 + Math.sin(t * 1.3 + i) * 0.25, Math.sin(o.a) * 2.2);
      });
      gears[0].rotation.z += dt * 0.8 * speed;
      gears[1].rotation.z -= dt * 1.1 * speed;
      f.eyes.forEach((e) => (e.scale.y = Math.sin(t * 2.3) > 0.985 ? 0.15 : 1));
      f.legs.forEach((l, i) => (l.rotation.x = Math.sin(t * 5 + i) * 0.12));
    });
    x.caption("Hi! I'm <b>Ferris</b> 🦀, Rust's unofficial mascot. Tap me, or press a button.");
    const wave = async () => { x.caption("👋 Welcome, future <b>Rustacean</b>!"); await Promise.all([Kit.wave(x, f), Kit.hop(x, f.g, 0.6)]); };
    x.click(f.g, () => x.run(wave));
    x.btn("👋 Wave", wave, "pink");
    x.btn("⚡ Speed up", async () => {
      speed = speed > 1 ? 1 : 4;
      x.caption(speed > 1 ? "⚡ <b>Fast</b>: Rust compiles to machine code, no garbage collector." : "Back to a calm crab pace 🦀");
    }, "orange");
    x.btn("🛡️ Shield", async () => {
      const sh = x.ball(2.4, C.sky, { y: 1, opacity: 0.25 });
      sh.scale.setScalar(0.01);
      x.caption("🛡️ <b>Safe</b>: the compiler blocks memory bugs before your program runs.");
      await x.scaleTo(sh, 1, 0.6);
      await x.wait(1400);
      await x.fade(sh, 0, 0.5);
      sh.visible = false;
    }, "green");
  });

  /* ================= 1. What is Rust ================= */
  R("what", (x) => {
    x.cam(0, 7, 14, 1);
    x.floor(6.2);
    const f = Kit.ferris(x, { s: 0.8 });
    const things = [["⌨️ CLI tools", C.yellow], ["🌐 web servers", C.blue], ["🧩 WebAssembly", C.purple], ["🎮 games", C.pink], ["🖥️ OS kernels", C.teal], ["🤖 robots", C.green], ["☁️ cloud", C.sky], ["🗄️ databases", C.orange]];
    const isl = things.map(([t, c], i) => {
      const a = (i / things.length) * Math.PI * 2;
      const g = x.group({ x: Math.cos(a) * 4.3, z: Math.sin(a) * 3.4, y: -2 });
      x.cyl(0.75, 0.55, 0.5, c, { parent: g });
      x.label(t, { size: 0.4, y: 0.95, parent: g });
      x.setOpacity(g, 0);
      return { g, t };
    });
    x.tick((dt, t) => isl.forEach((s, i) => { if (s.up) s.g.position.y = 0.4 + Math.sin(t * 1.5 + i) * 0.12; }));
    x.caption("Rust is one language for <b>many jobs</b>. Press the button!");
    x.btn("🧰 What can Rust build?", async () => {
      for (const s of isl) {
        s.g.visible = true;
        x.fade(s.g, 1, 0.3);
        x.caption("Rust builds <b>" + s.t.slice(3) + "</b>");
        await x.move(s.g, { y: 0.4 }, 0.35, { ease: "back" });
        s.up = true;
      }
      x.caption("…and lots more. One language, from tiny chips to giant clouds ☁️");
      await Kit.wave(x, f);
    }, "rust");
    x.btn("🦀 Hop", () => Kit.hop(x, f.g, 1), "ghost");
  });

  /* ================= 2. Why Rust: the triangle ================= */
  R("why", (x) => {
    x.cam(0, 9, 12, 0, 0, 0.5);
    x.fit = 13;
    const corners = { speed: [-5, 0, 3.2], safety: [5, 0, 3.2], ease: [0, 0, -4.2] };
    const cl = [["⚡ Speed", corners.speed, C.yellow, "#fff1a1"], ["🛡️ Safety", corners.safety, C.green, "#c4f4d3"], ["😊 Ease", corners.ease, C.pink, "#ffc8df"]];
    cl.forEach(([t, p, c, bg]) => { x.cyl(0.5, 0.6, 0.9, c, { x: p[0], y: 0.45, z: p[2] }); x.label(t, { size: 0.55, x: p[0], y: 1.6, z: p[2], bg }); });
    const P = (k) => corners[k];
    x.line([P("speed"), P("safety"), P("ease"), P("speed")].map((p) => [p[0], 0.05, p[2]]), 0x24213a);
    const langs = [["C", C.steel, [-4.1, 0, 2.5]], ["C++", C.blue, [-3.4, 0, 1.7]], ["Java", C.orange, [2.3, 0, -0.6]], ["Go", C.teal, [1.3, 0, -0.1]], ["Python", C.yellow, [0.1, 0, -3.1]], ["JS", C.lime, [-1, 0, -2.2]], ["Rust 🦀", C.rust, [0.2, 0, 2.3]]];
    const balls = langs.map(([t, c, to], i) => {
      const g = x.group({ x: -6 + i * 2, y: 0.4, z: 5.5 });
      x.ball(0.38, c, { parent: g });
      x.label(t, { size: 0.42, y: 0.75, parent: g });
      return { g, t, to };
    });
    x.caption("Every language sits somewhere between <b>speed</b>, <b>safety</b> and <b>ease</b>. Place them!");
    x.btn("📍 Place the languages", async () => {
      for (const b of balls.slice(0, 6)) {
        x.caption({ C: "C: blazing fast, but memory safety is all on you.", "C++": "C++: fast, safer tools, still easy to shoot your foot.", Java: "Java: safe thanks to a garbage collector, a bit heavier.", Go: "Go: simple and safe-ish, with a GC.", Python: "Python: super easy, much slower.", JS: "JavaScript: easy and everywhere, GC + JIT." }[b.t]);
        await x.move(b.g, { x: b.to[0], z: b.to[2] }, 0.7, { arc: 1.4 });
      }
      x.caption("Notice the empty corner between <b>speed</b> and <b>safety</b>… 🤔");
    }, "blue");
    x.btn("🦀 Where's Rust?", async () => {
      const r = balls[6];
      await x.move(r.g, { x: r.to[0], z: r.to[2] }, 0.9, { arc: 2 });
      await x.scaleTo(r.g, 1.4, 0.3);
      x.caption("🦀 Rust sits on the <b>speed + safety</b> edge: C-like speed, compile-time safety. The price: it's harder to learn (further from ease).");
    }, "rust");
  });

  /* ================= 3. Setup: toolbox ================= */
  R("setup", (x) => {
    x.cam(0, 5.5, 12.5, 1);
    x.floor(6);
    const tools = [];
    const mk = (name, c, xx, build, info) => { const g = x.group({ x: xx }); build(g, c); x.label(name, { size: 0.5, y: 2.6, parent: g }); tools.push({ g, info, name }); x.click(g, () => x.run(async () => { x.caption(info); await Kit.hop(x, g, 0.7); })); return g; };
    mk("rustup", C.blue, -4, (g, c) => { x.box(1.6, 1.2, 1.6, c, { parent: g, y: 0.6 }); x.cone(0.5, 0.8, C.yellow, { parent: g, y: 1.6 }); }, "🧰 <b>rustup</b> installs Rust and keeps it updated (stable, beta, nightly; extra targets like wasm).");
    const hammer = mk("rustc", C.rust, 0, (g, c) => { x.cyl(0.14, 0.14, 1.8, C.wood, { parent: g, y: 0.9 }); x.box(1.4, 0.6, 0.6, c, { parent: g, y: 1.9 }); }, "🔨 <b>rustc</b> is the compiler: it checks your code and turns it into a real program.");
    mk("cargo", C.wood, 4, (g) => { const w = Kit.wood(x, "", [0, 0.7, 0], 1.4, { parent: g }); return w; }, "📦 <b>cargo</b> builds, runs, tests, documents, and downloads crates. You'll use it all the time.");
    x.caption("Your Rust toolbox. Tap a tool, or build a program!");
    const paper = Kit.blk(x, "main.rs", C.white, [-6.5, 0.4, 2], [1.4, 0.1, 1], { ls: 0.34 });
    paper.l.position.set(0, 0.3, 0);
    x.btn("▶ cargo run", async () => {
      paper.g.position.set(-6.5, 0.4, 2); x.setOpacity(paper.g, 1);
      x.caption("📄 <code>main.rs</code> goes to <b>cargo</b>, which calls <b>rustc</b>…");
      await x.move(paper.g, { x: 0, y: 1, z: 1.2 }, 0.9, { arc: 1.5 });
      await x.spin(hammer, { z: 0.6 }, 0.15); await x.spin(hammer, { z: 0 }, 0.12);
      await x.spin(hammer, { z: 0.6 }, 0.15); await x.spin(hammer, { z: 0 }, 0.12);
      await x.fade(paper.g, 0, 0.2);
      const out = Kit.blk(x, "hello ✅", C.green, [0, 1, 1.2], [1.4, 0.9, 0.9], { ls: 0.34 });
      x.caption("✅ Compiled! A native program: <code>target/debug/hello</code>");
      await x.move(out.g, { x: 6, y: 0.5, z: 2.5 }, 0.8, { arc: 1 });
      x.caption("It prints <b>Hello, world!</b> 🎉");
      await x.wait(1200);
      await x.fade(out.g, 0, 0.3);
    }, "rust");
  });

  /* ================= 4. Cargo build conveyor ================= */
  R("cargo", (x) => {
    x.cam(0, 6.5, 13.5, 0.8);
    x.fit = 14;
    x.box(12, 0.3, 1.6, C.dark, { y: 0.15 });
    for (let i = -5.5; i <= 5.5; i += 1) x.cyl(0.16, 0.16, 1.7, C.steel, { x: i, y: 0.32, rx: Math.PI / 2, outline: false });
    const toml = Kit.blk(x, "Cargo.toml", C.yellow, [-5.3, 1.4, 0], [1.9, 1.6, 0.15], { ls: 0.36 });
    x.label("serde · rand · tokio", { size: 0.28, x: -5.3, y: 0.95, z: 0.2, bg: "none" });
    const cloud = x.group({ x: -1.5, y: 4.3, z: -0.5 });
    [[-0.7, 0, 0.6], [0, 0.25, 0.75], [0.8, 0, 0.6]].forEach(([a, b, r]) => x.ball(r, C.white, { parent: cloud, x: a, y: b }));
    x.label("crates.io", { size: 0.4, y: -0.1, z: 0.8, parent: cloud });
    const machine = Kit.blk(x, "rustc ⚙️", C.purple, [3, 1.3, 0], [2, 2, 1.8], { ls: 0.42, fg: "#fff" });
    let out = null;
    x.caption("<code>Cargo.toml</code> lists your dependencies. Press <b>cargo build</b>!");
    x.btn("📦 cargo build", async () => {
      if (out) { x.fade(out.g, 0, 0.2); out = null; }
      x.caption("1️⃣ Cargo reads <code>Cargo.toml</code> and fetches crates from <b>crates.io</b>…");
      await Kit.hop(x, toml.g, 0.4);
      const crates = ["serde", "rand", "tokio"].map((n, i) => Kit.wood(x, n, [-1.5 + (i - 1) * 0.8, 4, -0.5], 0.7));
      await Promise.all(crates.map((c, i) => x.move(c.g, { x: -3 + i * 1.1, y: 0.75, z: 0 }, 0.7, { delay: i * 0.15, ease: "out" })));
      x.caption("2️⃣ …writes exact versions to <code>Cargo.lock</code>, then compiles everything.");
      await Promise.all(crates.map((c, i) => x.move(c.g, { x: 3 }, 0.9, { delay: i * 0.2, ease: "lin" })));
      crates.forEach((c) => (c.g.visible = false));
      await x.spin(machine.g, { y: 0.3 }, 0.15); await x.spin(machine.g, { y: -0.3 }, 0.15); await x.spin(machine.g, { y: 0 }, 0.15);
      out = Kit.blk(x, "pet-shop", C.green, [3, 0.8, 0], [1.3, 0.9, 0.9], { ls: 0.32 });
      await x.move(out.g, { x: 5.6 }, 0.6);
      x.caption("3️⃣ Out comes your program in <code>target/debug/</code> ✅");
    }, "rust");
    x.btn("🏎️ --release", async () => {
      if (!out) { x.caption("Build first! 📦"); return; }
      x.caption("🏎️ <code>--release</code>: full optimisation. Slower to build, often 10-100× faster to run.");
      x.setColor(out.b, C.gold);
      await Promise.all([Kit.hop(x, out.g, 1.2), x.spin(out.g, { y: Math.PI * 2 }, 0.8)]);
      out.g.rotation.y = 0;
    }, "orange");
    x.btn("🧪 cargo test", async () => {
      x.caption("🧪 <code>cargo test</code> builds a test binary and runs every <code>#[test]</code>: ✅ ✅ ✅");
      const ticks = [0, 1, 2].map((i) => x.label("✅", { size: 0.6, x: 1.6 + i * 1.4, y: 3.6, bg: "none" }));
      await Promise.all(ticks.map((t, i) => Kit.hop(x, t, 0.5 + i * 0.1)));
      await x.wait(900); ticks.forEach((t) => x.fade(t, 0, 0.3));
    }, "green");
  });

  /* ================= 5. Variables ================= */
  R("vars", (x) => {
    x.cam(0, 5, 12, 1.2);
    x.floor(6);
    const glass = (xx, name, val, c) => {
      const g = x.group({ x: xx });
      const b = x.box(1.8, 1.8, 1.8, c, { parent: g, y: 0.9, opacity: 0.35 });
      const v = x.label(val, { size: 0.6, y: 0.9, parent: g });
      const n = x.label(name, { size: 0.45, y: 2.3, parent: g, bg: "#fff1a1" });
      return { g, b, v, n };
    };
    const xb = glass(-3, "let x", "5", C.sky);
    const lock = Kit.padlock(x, { x: -3, y: 1.1, z: 0.95 });
    const yb = glass(2.2, "let mut y", "5", C.lime);
    const key = x.group({ x: 2.2, y: 1, z: 1 });
    x.torus(0.18, 0.05, C.gold, { parent: key, x: -0.3 });
    x.box(0.5, 0.08, 0.08, C.gold, { parent: key, x: 0.05 });
    let shadow = null;
    x.caption("Two boxes: <code>x</code> is locked 🔒 (immutable), <code>y</code> has a key 🔑 (<code>mut</code>).");
    x.btn("x = 6 ❌", async () => {
      x.caption("❌ <b>error[E0384]</b>: cannot assign twice to immutable variable <code>x</code>");
      x.setColor(lock.g.children[0], C.red);
      await Kit.shake(x, xb.g, 0.2);
      x.setColor(lock.g.children[0], C.gold);
    }, "pink");
    x.btn("y += 1 ✅", async () => {
      await x.spin(key, { z: Math.PI / 2 }, 0.25); await x.spin(key, { z: 0 }, 0.2);
      const n = parseInt(yb.v.text, 10) + 1;
      yb.v.setText(String(n));
      await Kit.hop(x, yb.v, 0.4);
      x.caption(`✅ <code>y</code> is <code>mut</code>, so it can change: now ${n}`);
    }, "green");
    x.btn("let x = x * 2 (shadow)", async () => {
      if (shadow) { x.fade(shadow.g, 0, 0.2); }
      shadow = glass(-3, "let x (new!)", "10", C.purple);
      shadow.g.position.set(-3, 4, 1.4);
      x.caption("👥 <b>Shadowing</b>: a brand-new <code>x</code> box hides the old one. The old 5 is still there, just hidden.");
      await x.move(shadow.g, { y: 0 }, 0.6, { ease: "out" });
    }, "purple");
  });

  /* ================= 6. Types: byte stacks ================= */
  R("types", (x) => {
    x.cam(0, 6, 14, 1.8);
    x.fit = 13;
    x.floor(7);
    const types = [["u8", 1, C.yellow, "0..255"], ["u16", 2, C.orange, "0..65 535"], ["u32", 4, C.pink, "0..4.3 billion"], ["u64", 8, C.purple, "0..18 quintillion"], ["u128", 16, C.blue, "0..3.4×10³⁸"]];
    const s = 0.5;
    const cols = types.map(([n, bytes, c, range], i) => {
      const g = x.group({ x: -5 + i * 2.5 });
      const cubes = [];
      for (let k = 0; k < bytes; k++) {
        const cx = (k % 2) * s - (bytes > 1 ? s / 2 : 0), cy = Math.floor(k / 2) * s + s / 2;
        const cb = x.box(s * 0.94, s * 0.94, s * 0.94, c, { parent: g, x: cx, y: cy });
        cb.scale.setScalar(0.01);
        cubes.push(cb);
      }
      x.label(n, { size: 0.5, y: -0.1, z: 1, parent: g, bg: "#fffaf0" });
      const rl = x.label(`${bytes} byte${bytes > 1 ? "s" : ""}\n${range}`, { size: 0.3, y: Math.ceil(bytes / 2) * s + 0.7, parent: g, bg: "none", fg: isDark() ? "#f7eee2" : "#2a2136" });
      x.setOpacity(rl, 0);
      return { g, cubes, rl };
    });
    function isDark() { return document.documentElement.dataset.theme === "dark"; }
    x.caption("A type tells the computer how many <b>bytes</b> a value uses. Build them!");
    x.btn("🧱 Build u8 → u128", async () => {
      for (const c of cols) {
        await Promise.all(c.cubes.map((cb, i) => x.scaleTo(cb, 1, 0.25, { delay: i * 0.03 })));
        x.fade(c.rl, 1, 0.3);
      }
      x.caption("Each cube = 1 byte = 8 bits. Bigger box → bigger numbers, more memory.");
    }, "rust");
    const odo = x.label("u8 = 255", { size: 0.6, x: -5, y: 3.2, bg: "#fff1a1" });
    x.setOpacity(odo, 0);
    x.btn("💥 255u8 + 1", async () => {
      x.fade(odo, 1, 0.2);
      odo.setText("u8 = 255"); await x.wait(500);
      odo.setText("255 + 1 = ???"); await Kit.shake(x, odo, 0.2);
      odo.setColors("#ffc9cc", "#24213a");
      odo.setText("debug: panic! 💥");
      x.caption("In a <b>debug</b> build, overflow <b>panics</b>. In <b>release</b> it wraps to 0. Use <code>checked_add</code>, <code>wrapping_add</code> or <code>saturating_add</code> to choose.");
      await x.wait(1600);
      odo.setColors("#c4f4d3", "#24213a"); odo.setText("wrapping_add → 0 🔄");
      await x.wait(1400);
      odo.setColors("#fff1a1", "#24213a"); odo.setText("saturating_add → 255 🧱");
    }, "pink");
  });

  /* ================= 7. Control flow: train ================= */
  R("flow", (x) => {
    x.cam(0, 8.5, 11, 0);
    x.fit = 12;
    x.floor(6.2, C.mint);
    const RAD = 3.2;
    const ring = x.torus(RAD, 0.12, C.brown, { rx: Math.PI / 2, y: 0.12 });
    for (let k = 0; k < 24; k++) { const a = (k / 24) * Math.PI * 2; x.box(0.8, 0.08, 0.2, C.wood, { x: Math.cos(a) * RAD, z: Math.sin(a) * RAD, y: 0.05, ry: -a, outline: false }); }
    const train = x.group({ x: RAD, y: 0.45 });
    x.box(0.9, 0.6, 0.6, C.rust, { parent: train });
    x.box(0.4, 0.4, 0.5, C.yellow, { parent: train, y: 0.45, x: -0.15 });
    x.cyl(0.1, 0.12, 0.4, C.dark, { parent: train, y: 0.5, x: 0.3 });
    const counter = x.label("i = 0", { size: 0.6, y: 2.6, bg: "#fff1a1" });
    const signs = [x.label("🥵 hot", { size: 0.5, x: -5, y: 1.2, z: 2.5, bg: "#ffc9cc" }), x.label("😎 just right", { size: 0.5, x: 5, y: 1.2, z: 2.5, bg: "#c4f4d3" })];
    let ang = 0;
    const place = () => { train.position.set(Math.cos(ang) * RAD, 0.45, Math.sin(ang) * RAD); train.rotation.y = -ang - Math.PI / 2; };
    place();
    const lap = (d = 1.1) => { const a0 = ang; return x.anim(d, (k) => { ang = a0 + k * Math.PI * 2; place(); }, { ease: "lin" }); };
    x.caption("A train on a track. Each lap is one trip around a <b>loop</b>.");
    x.btn("🎯 for i in 1..=5", async () => {
      for (let i = 1; i <= 5; i++) { counter.setText(`i = ${i}`); x.caption(`<code>for i in 1..=5</code>: lap ${i} of 5`); await lap(); }
      x.caption("✅ <code>for</code> stopped by itself after 5. No index bugs!");
    }, "blue");
    x.btn("⏳ while n > 0", async () => {
      for (let n = 3; n > 0; n--) { counter.setText(`n = ${n}`); x.caption(`<code>while n > 0</code>: n is ${n}, keep going`); await lap(); }
      counter.setText("n = 0"); x.caption("n is 0: the condition is false, so <code>while</code> stops. 🚀 Liftoff!");
    }, "purple");
    x.btn("♾️ loop + break 4", async () => {
      let tries = 0;
      while (true) { tries++; counter.setText(`tries = ${tries}`); await lap(0.8); if (tries === 4) break; }
      x.caption("<code>break tries;</code> left the <code>loop</code> and handed back the value 4.");
    }, "orange");
    x.btn("🔀 if / else", async () => {
      const t = Math.round(Math.random() * 40);
      counter.setText(`temp = ${t}°`);
      const hot = t > 30;
      x.caption(`<code>if temp > 30</code> → ${hot ? "true: take the 🥵 branch" : "false: take the <code>else</code> branch 😎"}`);
      await x.move(train, { x: hot ? -4.5 : 4.5, z: 2.5 }, 0.8, { arc: 0.5 });
      await Kit.hop(x, signs[hot ? 0 : 1], 0.5);
      await x.wait(500);
      await x.move(train, { x: RAD, z: 0 }, 0.7);
      ang = 0; place();
    }, "pink");
    void ring;
  });

  /* ================= 8. Stack vs heap ================= */
  R("stackheap", (x) => {
    x.cam(0, 6.5, 14, 1.6);
    x.fit = 14;
    x.floor(7.2);
    x.label("🍽️ STACK", { size: 0.55, x: -4, y: 5.4 });
    x.label("🏭 HEAP", { size: 0.55, x: 3.5, y: 5.4 });
    x.cyl(1.3, 1.3, 0.1, C.steel, { x: -4, y: 0.05 });
    for (let i = 0; i < 9; i++) x.box(1.1, 0.06, 1.1, 0xd8d2c2, { x: 1.6 + (i % 3) * 1.4, z: -1.4 + Math.floor(i / 3) * 1.4, y: 0.03, outline: false });
    const frames = [], allocs = [];
    const names = ["main()", "load()", "parse()", "check()", "draw()"];
    const cols = [C.pink, C.yellow, C.green, C.blue, C.purple];
    x.caption("Functions stack up like plates. Big or growable data goes to the heap warehouse.");
    const push = async () => {
      if (frames.length >= 5) { x.caption("Whoa, that's deep enough! (Too deep = <b>stack overflow</b> 💥)"); return; }
      const i = frames.length;
      const g = x.group({ x: -4, y: 6 });
      x.cyl(1.2, 1.1, 0.45, cols[i], { parent: g });
      x.label(names[i], { size: 0.36, z: 1.25, parent: g, bg: "none" });
      frames.push({ g, alloc: null });
      x.caption(`📞 call <code>${names[i]}</code>: a new frame goes on <b>top</b>. Instant!`);
      await x.move(g, { y: 0.35 + i * 0.5 }, 0.45, { ease: "out" });
    };
    x.btn("📞 call fn", push, "blue");
    x.btn("📦 Box::new on heap", async () => {
      const top = frames[frames.length - 1];
      if (!top) { x.caption("Call a function first! 📞"); return; }
      if (top.alloc) { x.caption("This frame already owns a heap box. Call another function!"); return; }
      const slot = allocs.length % 9;
      const px = 1.6 + (slot % 3) * 1.4, pz = -1.4 + Math.floor(slot / 3) * 1.4;
      const b = Kit.wood(x, "data", [px, 4, pz], 0.9, { ls: 0.3 });
      await x.move(b.g, { y: 0.5 }, 0.45, { ease: "out" });
      const ln = x.line([[-2.9, top.g.position.y, 0.3], [px - 0.45, 0.6, pz]], C.rust);
      top.alloc = { b, ln };
      allocs.push(b);
      x.caption("📦 The frame keeps just a <b>pointer</b> 👉 to the heap box (any size, can grow).");
    }, "orange");
    x.btn("↩️ return", async () => {
      const top = frames.pop();
      if (!top) { x.caption("Nothing left on the stack."); return; }
      x.caption("↩️ The function returns: its plate is removed in one go." + (top.alloc ? " Its <b>owner</b> is gone, so Rust <b>drops</b> the heap box too 🧹" : ""));
      if (top.alloc) { top.alloc.ln.visible = false; await x.scaleTo(top.alloc.b.g, 0.01, 0.3, { ease: "in" }); top.alloc.b.g.visible = false; }
      await x.move(top.g, { y: 6 }, 0.4, { ease: "in" });
      top.g.visible = false;
    }, "pink");
  });

  /* ================= 9. Ownership ================= */
  R("own", (x) => {
    x.cam(0, 5.5, 12.5, 1);
    x.floor(6);
    const ped = (px, name, c) => { const g = x.group({ x: px }); x.cyl(0.9, 1, 0.8, c, { parent: g, y: 0.4 }); const l = x.label(name, { size: 0.5, y: -0.1, z: 1.2, parent: g, bg: "#fffaf0" }); return { g, l }; };
    const A = ped(-3.5, "let a", C.pink), B = ped(0, "let b", C.green), F = ped(3.5, "fn take()", C.blue);
    const mkBall = (px, txt) => { const g = x.group({ x: px, y: 1.5 }); x.ball(0.6, C.yellow, { parent: g }); x.label(txt, { size: 0.36, y: 0.95, parent: g }); return g; };
    let ball, copy, xMark;
    const reset = () => {
      [ball, copy, xMark].forEach((o) => o && (o.visible = false));
      ball = mkBall(-3.5, '"hi" (String)'); copy = null; xMark = null;
      A.l.setText("let a"); B.l.setText("let b");
    };
    reset();
    x.caption("The yellow ball is a <code>String</code>. Right now <code>a</code> owns it.");
    x.btn("➡️ let b = a (move)", async () => {
      if (ball.position.x !== -3.5) { reset(); await x.wait(200); }
      x.caption("➡️ <b>Move</b>: ownership goes to <code>b</code>…");
      await x.move(ball, { x: 0 }, 0.7, { arc: 1.2 });
      xMark = x.label("❌ moved", { size: 0.5, x: -3.5, y: 1.6, bg: "#ffc9cc" });
      x.caption("…and <code>a</code> can't be used any more (<b>E0382</b>). No copy was made, no double free possible.");
    }, "rust");
    x.btn("🐑 let b = a.clone()", async () => {
      reset();
      copy = mkBall(-3.5, '"hi" (copy)');
      x.caption("🐑 <b>Clone</b>: a full copy, heap data and all. Now there are two owners of two separate values.");
      await x.move(copy, { x: 0 }, 0.7, { arc: 1.2 });
    }, "green");
    x.btn("📮 take(a)", async () => {
      reset();
      x.caption("📮 Passing to a function <b>moves</b> the value in…");
      await x.move(ball, { x: 3.5 }, 0.8, { arc: 1.6 });
      xMark = x.label("❌ moved", { size: 0.5, x: -3.5, y: 1.6, bg: "#ffc9cc" });
      await x.wait(600);
      x.caption("…and when <code>take()</code> ends, its owner is gone, so the String is <b>dropped</b> 🧹");
      await x.scaleTo(ball, 0.01, 0.5, { ease: "in" });
    }, "blue");
    x.btn("🧹 end of scope", async () => {
      x.caption("🧹 At the closing <code>}</code>, every owner drops what it owns. Exactly once.");
      await Promise.all([ball, copy].filter(Boolean).map((b) => x.scaleTo(b, 0.01, 0.5, { ease: "in" })));
    }, "ghost");
  });

  /* ================= 10. Borrowing ================= */
  R("borrow", (x) => {
    x.cam(0, 6, 12, 0.8);
    x.floor(6);
    const book = x.group({ y: 0.6 });
    x.box(1.6, 0.4, 2.1, C.red, { parent: book });
    x.box(1.5, 0.32, 2, C.white, { parent: book, x: 0.06, outline: false });
    x.label("📕 v", { size: 0.5, y: 0.8, parent: book });
    const people = [];
    const person = (c, txt, a) => {
      const g = x.group({ x: Math.cos(a) * 7, z: Math.sin(a) * 7 });
      x.cyl(0.35, 0.5, 1.2, c, { parent: g, y: 0.6 });
      x.ball(0.35, C.peach, { parent: g, y: 1.5 });
      x.label(txt, { size: 0.42, y: 2.3, parent: g });
      people.push(g);
      return g;
    };
    const clear = async () => { await Promise.all(people.map((p) => x.fade(p, 0, 0.2))); people.forEach((p) => (p.visible = false)); people.length = 0; };
    const come = (g, a, r = 2.4) => x.move(g, { x: Math.cos(a) * r, z: Math.sin(a) * r }, 0.7, { ease: "out" });
    x.caption("📕 A value <code>v</code>. Let's lend it out!");
    x.btn("👀👀👀 three &v", async () => {
      await clear();
      const as = [Math.PI * 0.75, Math.PI * 0.5, Math.PI * 0.25];
      await Promise.all(as.map((a, i) => come(person(C.blue, "&v 👀", a + Math.PI), a + Math.PI)));
      x.caption("✅ Many <b>shared borrows</b> at once: everyone can read, nobody can change it.");
    }, "blue");
    x.btn("✍️ one &mut v", async () => {
      await clear();
      await come(person(C.pink, "&mut v ✍️", Math.PI * 1.5), Math.PI * 1.5);
      x.caption("✅ One <b>mutable borrow</b>, all alone: it may read and write.");
      await Kit.hop(x, book, 0.4);
    }, "pink");
    x.btn("👀 + ✍️ together?", async () => {
      await clear();
      await come(person(C.blue, "&v 👀", Math.PI * 1.2), Math.PI * 1.2);
      const w = person(C.pink, "&mut v ✍️", Math.PI * 1.8);
      await x.move(w, { x: Math.cos(Math.PI * 1.8) * 4, z: Math.sin(Math.PI * 1.8) * 4 }, 0.5);
      const no = x.label("⛔", { size: 1.2, y: 2.6, bg: "none" });
      await Kit.shake(x, w, 0.3);
      x.caption("❌ <b>E0502</b>: can't borrow <code>v</code> as mutable while it's borrowed as immutable. The reader would see the page change under its nose!");
      await x.wait(1500);
      await x.fade(no, 0, 0.3);
    }, "rust");
  });

  /* ================= 11. Slices ================= */
  R("slice", (x) => {
    x.cam(0, 5, 12, 0.8);
    x.fit = 13.5;
    const text = "HELLO WORLD";
    const W = 1.05;
    const x0 = -((text.length - 1) * W) / 2;
    [...text].forEach((ch, i) => {
      const g = x.group({ x: x0 + i * W, y: 0.6 });
      x.box(0.9, 0.9, 0.9, ch === " " ? C.grey : [C.pink, C.orange, C.yellow, C.green, C.blue, C.purple][i % 6], { parent: g });
      x.label(ch === " " ? "␣" : ch, { size: 0.5, z: 0.5, parent: g, bg: "none" });
      x.label(String(i), { size: 0.3, y: -0.8, z: 0.3, parent: g, bg: "none" });
    });
    x.label("s: String", { size: 0.45, x: x0 - 0.2, y: 2.2, bg: "#fff1a1" });
    const frame = x.box(1, 1.4, 1.4, C.sky, { y: 0.6, opacity: 0.35 });
    const tag = x.label("", { size: 0.45, y: 2.1, bg: "#c6ddff" });
    x.setOpacity(frame, 0); x.setOpacity(tag, 0);
    const show = async (a, b, txt, cap) => {
      x.fade(frame, 0.35, 0.2); x.fade(tag, 1, 0.2);
      const cx = x0 + ((a + b - 1) / 2) * W, w = (b - a) * W;
      tag.setText(txt);
      await Promise.all([x.move(frame, { x: cx }, 0.5), x.anim(0.5, (k) => (frame.scale.x = frame.scale.x + (w - frame.scale.x) * k)), x.move(tag, { x: cx }, 0.5)]);
      x.caption(cap);
    };
    x.caption("A <code>String</code> owns these letters. A <b>slice</b> is just a window onto some of them.");
    x.btn("&s[0..5]", () => show(0, 5, "&s[0..5] = \"HELLO\"", "🪟 <code>&s[0..5]</code>: start at 0, length 5. Nothing copied: it's a pointer + a length."), "blue");
    x.btn("&s[6..]", () => show(6, 11, "&s[6..] = \"WORLD\"", "🪟 <code>&s[6..]</code>: from 6 to the end."), "purple");
    x.btn("&s[..]", () => show(0, 11, "&s[..] = whole string", "🪟 <code>&s[..]</code>: a window over everything. That's what <code>&String → &str</code> gives you."), "green");
  });

  /* ================= 12. Lifetimes ================= */
  R("life", (x) => {
    x.cam(0, 6, 13, 1.4);
    x.fit = 13;
    const bar = (y, c, name, from, to) => {
      const g = x.group({ y });
      const b = x.box(1, 0.6, 0.6, c, { parent: g });
      const l = x.label(name, { size: 0.42, x: -6.3, parent: g, bg: "#fffaf0" });
      const set = (a, z) => { b.scale.x = Math.max(0.01, z - a); b.position.x = (a + z) / 2; };
      set(from, to);
      return { g, b, l, set, from, to };
    };
    x.label("time →", { size: 0.4, x: 4.8, y: -0.4 });
    x.line([[-5, 0, 0], [6, 0, 0]], 0x24213a);
    const s1 = bar(3.6, C.green, "s1 (owner)", -5, 5.5);
    const s2 = bar(2.6, C.yellow, "s2 (owner)", -2.5, 1.5);
    const r = bar(1.5, C.blue, "r = &s2", -1.5, 0.8);
    const cursor = x.box(0.08, 4.2, 0.08, C.rust, { x: -5, y: 2.3 });
    const drop = x.label("s2 dropped 🧹", { size: 0.36, x: 1.5, y: 3.4, bg: "#ffc9cc" });
    x.setOpacity(drop, 0);
    const play = async (end) => {
      x.setColor(r.b, C.blue); x.fade(drop, 0, 0.1);
      const from = r.to;
      await x.anim(0.5, (k) => r.set(-1.5, from + (end - from) * k));
      r.to = end;
      await x.anim(1.8, (k) => {
        const t = -5 + k * 10.5;
        cursor.position.x = t;
        if (t > 1.5 && drop.material.opacity < 0.5) { x.setOpacity(drop, 1); }
        if (t > 1.5 && end > 1.5) x.setColor(r.b, C.red);
      }, { ease: "lin" });
    };
    x.caption("Each bar is how long something lives. A borrow (blue) must fit <b>inside</b> its owner (yellow).");
    x.btn("✅ borrow fits", async () => { await play(0.8); x.caption("✅ <code>r</code> stops being used before <code>s2</code> is dropped. The compiler is happy."); }, "green");
    x.btn("❌ borrow outlives owner", async () => { await play(4); x.caption("❌ <b>E0597</b>: <code>s2</code> does not live long enough. <code>r</code> would point at freed memory (a dangling reference) after the drop."); }, "rust");
  });

  /* ================= 13. Borrow checker gate ================= */
  R("checker", (x) => {
    x.cam(0, 5.5, 13, 1);
    x.fit = 13;
    x.floor(6.5, C.mint);
    x.box(0.5, 3, 0.5, C.steel, { x: -1.6, y: 1.5 });
    x.box(0.5, 3, 0.5, C.steel, { x: 1.6, y: 1.5 });
    const gate = x.group({ x: -1.6, y: 2.2 });
    x.box(3.2, 0.3, 0.2, C.red, { parent: gate, x: 1.6 });
    const guard = Kit.ferris(x, { x: 3.2, z: 1.6, s: 0.55, ry: -0.6 });
    x.label("borrow checker", { size: 0.4, x: 3.2, y: 2, z: 1.6, bg: "#fff1a1" });
    const good = ["&v, &v ✅", "&mut v (alone) ✅", "move, then no use ✅"], bad = ["&v + &mut v", "use after move", "&mut × 2", "dangling &"];
    let gi = 0, bi = 0;
    const send = async (txt, ok) => {
      const c = Kit.blk(x, txt, ok ? C.green : C.pink, [-6.5, 0.5, 0], [2.4, 0.9, 0.9], { ls: 0.34 });
      await x.move(c.g, { x: -2.6 }, 0.7, { ease: "lin" });
      await Kit.wave(x, guard, 1);
      if (ok) {
        await x.spin(gate, { z: 1.3 }, 0.3);
        x.caption(`✅ <code>${txt.replace(" ✅", "")}</code> follows the rules. Welcome in! It compiles.`);
        await x.move(c.g, { x: 6 }, 0.9, { ease: "lin" });
        await x.spin(gate, { z: 0 }, 0.3);
      } else {
        x.caption(`❌ <code>${txt}</code> breaks a rule. Bounced, with a helpful error message 📝`);
        await Kit.shake(x, c.g, 0.25);
        await x.move(c.g, { x: -6.5 }, 0.6, { arc: 1.2 });
      }
      await x.fade(c.g, 0, 0.3);
      c.g.visible = false;
    };
    x.caption("Code has to get past the <b>borrow checker</b> before it becomes a program.");
    x.btn("✅ send good code", () => send(good[gi++ % good.length], true), "green");
    x.btn("❌ send buggy code", () => send(bad[bi++ % bad.length], false), "pink");
  });
})();
