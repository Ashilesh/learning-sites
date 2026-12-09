/* =========================================================
   3D scenes: chapters 27-40 (advanced types, concurrency, under the hood, real world, thinking)
   ========================================================= */
(function () {
  const C = Kit.C;
  const R = Kit.register;
  const blk = (...a) => Kit.blk(...a);

  /* ================= 27. Threads & a Mutex ================= */
  R("threads", (x) => {
    x.cam(0, 7, 12, 0.6);
    x.floor(6.2);
    const box = x.group({ y: 0.7 });
    x.box(1.6, 1.4, 1.6, C.gold, { parent: box });
    const lock = Kit.padlock(x, { parent: box, y: 1.1, z: 0.6 });
    const val = x.label("count = 0", { size: 0.45, y: 2.2, parent: box, bg: "#fff1a1" });
    x.label("Arc<Mutex<i32>>", { size: 0.36, y: -0.6, z: 1, parent: box, bg: "#fffaf0" });
    const rx = blk(x, "rx (main)", C.blue, [4.6, 0.6, -2.4], [1.8, 1.2, 1.2], { ls: 0.34, fg: "#fff" });
    const workers = [];
    let count = 0;
    x.caption("Threads are workers running at the same time. Let's hire some!");
    x.btn("🧵 spawn 4 threads", async () => {
      if (workers.length) { x.caption("They're already here 🦀🦀🦀🦀"); return; }
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
        const f = Kit.ferris(x, { x: Math.cos(a) * 4, z: Math.sin(a) * 3, s: 0.01, ry: -a - Math.PI / 2 });
        x.label(`thread ${i}`, { size: 1.1, y: 3, parent: f.g });
        workers.push({ f, home: f.g.position.clone() });
        await x.scaleTo(f.g, 0.45, 0.3);
      }
      x.caption("4 threads spawned with <code>thread::spawn(move || …)</code>. Each owns its own clone of the <code>Arc</code>.");
    }, "blue");
    x.btn("🔐 each: *lock() += 1", async () => {
      if (!workers.length) { x.caption("Spawn threads first 🧵"); return; }
      for (const w of workers) {
        await x.move(w.f.g, { x: w.home.x * 0.45, z: w.home.z * 0.45 }, 0.4);
        x.setColor(lock.g.children[0], C.green);
        count++; val.setText(`count = ${count}`);
        x.caption(`🔑 One thread holds the lock, the others wait. count = ${count}`);
        await Kit.hop(x, box, 0.3);
        x.setColor(lock.g.children[0], C.gold);
        await x.move(w.f.g, { x: w.home.x, z: w.home.z }, 0.35);
      }
      x.caption("✅ No lost updates, ever. The data lives <b>inside</b> the Mutex, so you can't touch it without the key.");
    }, "green");
    x.btn("📬 send on a channel", async () => {
      if (!workers.length) { x.caption("Spawn threads first 🧵"); return; }
      x.caption("📬 Each thread <code>tx.send(msg)</code>: the message <b>moves</b> to the receiver.");
      await Promise.all(workers.map(async (w, i) => {
        const m = x.ball(0.22, [C.pink, C.orange, C.teal, C.purple][i], { x: w.home.x, y: 1.2, z: w.home.z });
        await x.move(m, { x: 4.6, y: 1, z: -2.4 }, 0.9, { arc: 2, delay: i * 0.2 });
        m.visible = false;
      }));
      await Kit.hop(x, rx.g, 0.4);
      x.caption("✅ <code>for msg in rx</code> received 4 messages.");
    }, "purple");
    x.btn("❌ share an Rc", async () => {
      x.caption("❌ <b>E0277</b>: <code>Rc&lt;i32&gt;</code> cannot be sent between threads safely (it's not <code>Send</code>). Use <code>Arc</code>. A data race caught at compile time!");
      await Kit.shake(x, box, 0.2);
    }, "pink");
  });

  /* ================= 28. Async: one chef, many pots ================= */
  R("async", (x) => {
    x.cam(0, 7, 12, 0.6);
    x.fit = 12;
    x.floor(6.2, C.cream);
    const chef = x.group({ z: 1.5 });
    x.cyl(0.45, 0.6, 1.3, C.white, { parent: chef, y: 0.65 });
    x.ball(0.4, C.peach, { parent: chef, y: 1.6 });
    x.cyl(0.35, 0.3, 0.5, C.white, { parent: chef, y: 2.15 });
    x.label("executor 👨‍🍳", { size: 0.4, y: 2.8, parent: chef });
    const pots = [-4.5, -1.5, 1.5, 4.5].map((px, i) => {
      const g = x.group({ x: px, z: -1.5 });
      x.cyl(0.75, 0.75, 0.4, C.dark, { parent: g, y: 0.2 });
      x.cyl(0.6, 0.55, 0.8, [C.pink, C.orange, C.teal, C.purple][i], { parent: g, y: 0.8 });
      const bar = x.box(1.4, 0.15, 0.15, C.green, { parent: g, y: 1.6 });
      bar.scale.x = 0.01;
      const l = x.label(["🍝 pasta", "🍵 tea", "🍞 toast", "🥚 eggs"][i], { size: 0.36, y: 2.1, parent: g });
      return { g, bar, l, dur: [2.2, 1.4, 1.8, 1.1][i] };
    });
    const clock = x.label("⏱ 0.0 s", { size: 0.5, x: 0, y: 4, bg: "#fff1a1" });
    let t0 = 0, timing = false;
    x.tick((dt) => { if (timing) { t0 += dt; clock.setText(`⏱ ${t0.toFixed(1)} s`); } });
    const reset = () => { pots.forEach((p) => (p.bar.scale.x = 0.01)); t0 = 0; chef.position.set(0, 0, 1.5); };
    x.caption("Four dishes that mostly <b>wait</b> (boiling, brewing). How should one chef cook them?");
    x.btn("😴 blocking: stare at each pot", async () => {
      reset(); timing = true;
      for (const p of pots) {
        await x.move(chef, { x: p.g.position.x, z: 0 }, 0.3);
        x.caption(`😴 Blocking: the chef stares at the ${p.l.text} until it's done. Everything else waits.`);
        await x.anim(p.dur, (k) => (p.bar.scale.x = Math.max(0.01, k)), { ease: "lin" });
      }
      timing = false;
      x.caption(`🐢 Done in <b>${t0.toFixed(1)} s</b>: the sum of all waits.`);
    }, "pink");
    x.btn("⚡ async: .await and juggle", async () => {
      reset(); timing = true;
      const runs = [];
      for (const p of pots) {
        await x.move(chef, { x: p.g.position.x, z: 0 }, 0.25);
        x.caption(`⚡ Start the ${p.l.text}, then <code>.await</code>: “wake me when it's ready”, and move on.`);
        runs.push(x.anim(p.dur, (k) => (p.bar.scale.x = Math.max(0.01, k)), { ease: "lin" }).then(() => Kit.hop(x, p.g, 0.3)));
      }
      await x.move(chef, { x: 0, z: 1.5 }, 0.3);
      await Promise.all(runs);
      timing = false;
      x.caption(`🚀 Done in <b>${t0.toFixed(1)} s</b>! One chef (one thread), many futures. Each <b>waker</b> rang when its dish was ready.`);
    }, "rust");
  });

  /* ================= 29. Compiler pipeline ================= */
  R("compiler", (x) => {
    x.cam(0, 6.5, 14, 0.8);
    x.fit = 15;
    x.box(14, 0.2, 1.6, C.dark, { y: 0.1 });
    const st = [["source", C.yellow], ["tokens", C.orange], ["AST", C.pink], ["HIR", C.purple], ["MIR 🛂", C.red], ["LLVM", C.blue], ["machine", C.green]];
    const stations = st.map(([n, c], i) => {
      const g = x.group({ x: -6 + i * 2 });
      x.box(1.3, 1.6, 1.8, c, { parent: g, y: 1, opacity: 0.55 });
      x.label(n, { size: 0.36, y: 2.2, parent: g });
      return g;
    });
    const shapes = (i, g) => {
      g.children.slice().forEach((o) => g.remove(o));
      const c = st[i][1];
      if (i === 0) x.box(0.8, 0.08, 0.6, C.white, { parent: g });
      else if (i === 1) [-0.3, 0, 0.3].forEach((k) => x.box(0.22, 0.22, 0.22, c, { parent: g, x: k }));
      else if (i === 2 || i === 3) { x.ball(0.16, c, { parent: g, y: 0.3 }); x.ball(0.13, c, { parent: g, x: -0.3 }); x.ball(0.13, c, { parent: g, x: 0.3 }); }
      else if (i === 4) x.box(0.5, 0.5, 0.5, c, { parent: g });
      else if (i === 5) x.cyl(0.3, 0.3, 0.5, c, { parent: g });
      else x.box(0.7, 0.18, 0.5, C.dark, { parent: g });
    };
    const notes = ["📄 your text", "🔤 lexer chops it into tokens", "🌳 parser builds a tree; macros expand", "🏷️ types checked, traits resolved", "🛂 borrow checker: ownership & lifetimes", "⚙️ monomorphized + optimised by LLVM", "💾 native code for your CPU"];
    const go = async (buggy) => {
      const g = x.group({ x: -6, y: 0.6 });
      shapes(0, g);
      for (let i = 0; i < st.length; i++) {
        await x.move(g, { x: -6 + i * 2 }, 0.45, { ease: "io" });
        shapes(i, g);
        x.caption(`${i + 1}. <b>${st[i][0]}</b>: ${notes[i]}`);
        await Kit.hop(x, stations[i], 0.15);
        if (buggy && i === 4) {
          await Kit.shake(x, g, 0.2);
          x.caption("🛂 ❌ The borrow checker found a <b>use after move</b>. Compilation stops: no program is produced. Fix and try again!");
          await x.move(g, { y: 3 }, 0.4); g.visible = false;
          return;
        }
        await x.wait(250);
      }
      x.caption("✅ Done! All the safety checks happened <b>before</b> this point, so they cost nothing when the program runs.");
      await x.wait(800); g.visible = false;
    };
    x.caption("Follow your code through the Rust compiler, <code>rustc</code>.");
    x.btn("▶ compile good code", () => go(false), "green");
    x.btn("🐛 compile buggy code", () => go(true), "pink");
  });

  /* ================= 30. Three towns ================= */
  R("towns", (x) => {
    x.cam(0, 8, 13, 0);
    x.fit = 14;
    const town = (tx, name, c) => {
      x.box(4, 0.3, 4.2, c, { x: tx, y: 0.15 });
      x.label(name, { size: 0.45, x: tx, y: 0.4, z: 2.6, bg: "#fffaf0" });
      return [-1.1, 0, 1.1].map((hz, i) => {
        const g = x.group({ x: tx - 0.9 + (i % 2) * 1.6, z: -1.3 + i * 1.3 });
        x.box(0.9, 0.8, 0.9, C.white, { parent: g, y: 0.7 });
        x.cone(0.75, 0.6, C.red, { parent: g, y: 1.4, seg: 4, ry: Math.PI / 4 });
        const trash = x.ball(0.22, C.brown, { parent: g, x: 0.7, y: 0.5 });
        trash.visible = false;
        return { g, trash };
      });
    };
    const Ct = town(-4.7, "C: manual", C.steel), G = town(0, "Java/Go: GC", C.sky), Rt = town(4.7, "Rust: ownership", C.peach);
    const showTrash = (arr) => Promise.all(arr.map((h) => { h.trash.visible = true; h.trash.scale.setScalar(0.01); return x.scaleTo(h.trash, 1, 0.3); }));
    x.caption("Every program makes “rubbish” (memory it's done with). Three towns, three ways to clean it up.");
    x.btn("✋ C town", async () => {
      await showTrash(Ct);
      x.caption("✋ In C, each house must call <code>free()</code> itself…");
      await x.scaleTo(Ct[0].trash, 0.01, 0.3);
      x.setColor(Ct[1].trash, C.red);
      x.caption("…house 2 <b>forgot</b>: a <b>leak</b> 💧. House 3 freed <b>twice</b>…");
      await x.scaleTo(Ct[2].trash, 0.01, 0.3);
      await Kit.shake(x, Ct[2].g, 0.25);
      x.caption("💥 Double free: corrupted memory, a crash or a security hole.");
    }, "ghost");
    x.btn("🧹 GC town", async () => {
      await showTrash(G);
      x.caption("🧹 In GC town, rubbish piles up until the collector comes…");
      const stop = x.label("⏸ STOP THE WORLD", { size: 0.45, x: 0, y: 3.2, bg: "#ffc9cc" });
      const truck = x.box(0.9, 0.6, 0.6, C.green, { x: -1.8, y: 0.6, z: 2 });
      await x.wait(500);
      for (const h of G) { await x.move(truck, { x: h.g.position.x + 0.7, z: h.g.position.z + 0.6 }, 0.35); await x.scaleTo(h.trash, 0.01, 0.2); }
      await x.move(truck, { x: 1.8, z: 2 }, 0.3);
      x.caption("✅ Safe! But it needs a runtime, extra memory, and everyone pauses ⏸ while it works.");
      await x.fade(stop, 0, 0.4); truck.visible = false;
    }, "blue");
    x.btn("🦀 Rust town", async () => {
      await showTrash(Rt);
      x.caption("🦀 In Rust, each house has one <b>owner</b>. When the owner leaves (end of scope)…");
      for (const h of Rt) {
        const p = x.ball(0.2, C.rust, { x: h.g.position.x, y: 0.5, z: h.g.position.z + 0.6 });
        await x.move(p, { z: h.g.position.z + 2.4 }, 0.35);
        p.visible = false;
        await x.scaleTo(h.trash, 0.01, 0.2);
      }
      x.caption("✅ …its rubbish is cleaned <b>immediately</b> (<code>drop</code>), decided at compile time. No leaks by forgetting, no double free, no pauses.");
    }, "rust");
  });

  /* ================= 31. Unsafe ================= */
  R("unsafe", (x) => {
    x.cam(0, 7, 12, 0.6);
    x.floor(6, C.mint);
    for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; x.cyl(0.08, 0.08, 1.2, C.yellow, { x: Math.cos(a) * 2, z: Math.sin(a) * 2, y: 0.6 }); }
    x.torus(2, 0.05, C.yellow, { rx: Math.PI / 2, y: 1 });
    x.torus(2, 0.05, C.dark, { rx: Math.PI / 2, y: 0.6 });
    x.label("🚧 unsafe { }", { size: 0.5, y: 2.2, z: 2.1, bg: "#fff1a1" });
    const core = x.ball(0.6, C.red, { y: 0.8 });
    x.label("*mut T", { size: 0.36, y: 1.6, bg: "none" });
    const shell = x.ball(3, C.green, { y: 0.6, opacity: 0.2 });
    shell.visible = false;
    const api = x.label("✅ safe API: split_at_mut()", { size: 0.42, y: 3.9, bg: "#c4f4d3" });
    x.setOpacity(api, 0);
    x.tick((dt, t) => core.scale.setScalar(1 + Math.sin(t * 4) * 0.08));
    x.caption("Inside the fence: raw pointers and other powers the compiler can't check.");
    x.btn("🔍 peek inside", async () => {
      x.caption("🔍 Raw pointers may be null or dangling. Here <b>you</b> promise the rules hold. Break them = undefined behaviour 💥");
      await Kit.hop(x, core, 0.6);
    }, "pink");
    x.btn("🫧 wrap in a safe API", async () => {
      shell.visible = true; shell.scale.setScalar(0.01);
      await x.scaleTo(shell, 1, 0.6);
      await x.fade(api, 1, 0.3);
      x.caption("🫧 Wrap the tiny unsafe core in a function whose checks (like <code>assert!(mid &lt;= len)</code>) make <b>every</b> call safe. That's how Vec and Mutex are built.");
    }, "green");
    x.btn("📞 call from safe code", async () => {
      if (!shell.visible) { x.caption("Wrap it first 🫧"); return; }
      const b = x.ball(0.25, C.blue, { x: -5.5, y: 0.6 });
      x.caption("📞 Safe code calls the API without ever writing <code>unsafe</code>…");
      await x.move(b, { x: 0 }, 0.8); await x.move(b, { x: 5.5 }, 0.8);
      x.caption("✅ …and gets the result. Safe outside, carefully-reviewed unsafe inside.");
      b.visible = false;
    }, "blue");
  });

  /* ================= 32. Testing lab ================= */
  R("tests", (x) => {
    x.cam(0, 5, 11, 1);
    x.box(9, 0.3, 2, C.wood, { y: 0.9 });
    const names = ["adds", "parses", "sorts", "handles_err", "doc: add"];
    const tubes = names.map((n, i) => {
      const g = x.group({ x: -3.6 + i * 1.8, y: 1.05 });
      x.cyl(0.4, 0.4, 2, C.sky, { parent: g, y: 1, opacity: 0.25 });
      const liq = x.cyl(0.36, 0.36, 1.8, C.green, { parent: g, y: 0.9, outline: false });
      liq.scale.y = 0.01; liq.position.y = 0;
      x.label(n, { size: 0.3, y: -0.5, z: 0.6, parent: g, bg: "#fffaf0" });
      const mark = x.label("", { size: 0.6, y: 2.6, parent: g, bg: "none" });
      return { g, liq, mark };
    });
    const fill = (t, ok) => { x.setColor(t.liq, ok ? C.green : C.red); return x.anim(0.4, (k) => { t.liq.scale.y = Math.max(0.01, k); t.liq.position.y = 0.9 * k; }).then(() => t.mark.setText(ok ? "✅" : "❌")); };
    const reset = () => tubes.forEach((t) => { t.liq.scale.y = 0.01; t.liq.position.y = 0; t.mark.setText(""); });
    x.caption("Every <code>#[test]</code> is a little experiment. Run them all!");
    x.btn("🧪 cargo test", async () => {
      reset();
      for (const t of tubes) await fill(t, true);
      x.caption("✅ <code>test result: ok. 5 passed; 0 failed</code>. Doc tests too!");
    }, "green");
    x.btn("🐛 break the code", async () => {
      reset();
      for (const [i, t] of tubes.entries()) await fill(t, i !== 2);
      x.caption("❌ <code>sorts</code> failed: <code>assertion `left == right` failed  left: [3, 1, 2]  right: [1, 2, 3]</code>. Tests catch the bug before users do.");
      await Kit.shake(x, tubes[2].g, 0.15);
    }, "pink");
  });

  /* ================= 33. WebAssembly ================= */
  R("wasm", (x) => {
    x.cam(0, 5.5, 13, 1.2);
    x.fit = 14;
    x.floor(7);
    const crate = Kit.wood(x, "lib.rs 🦀", [-5, 0.6, 0], 1.2);
    const press = blk(x, "wasm-pack", C.orange, [-1.6, 1.2, 0], [2.2, 2.4, 1.8], { ls: 0.4 });
    const win = x.group({ x: 4, y: 0.2 });
    x.box(4, 3, 0.2, C.white, { parent: win, y: 1.7 });
    x.box(4, 0.4, 0.25, C.blue, { parent: win, y: 3.2 });
    x.label("🌐 browser", { size: 0.34, y: 3.2, z: 0.2, parent: win, bg: "none", fg: "#fff" });
    const js = blk(x, "app.js", C.yellow, [-1, 1.4, 0], [1.4, 0.9, 0.3], { parent: win, ls: 0.32 });
    let wasm = null;
    x.caption("Rust can run inside a web page, compiled to <b>WebAssembly</b>.");
    x.btn("📦 wasm-pack build", async () => {
      if (wasm) wasm.g.visible = false;
      await x.move(crate.g, { x: -2.8 }, 0.6);
      crate.g.visible = false;
      await Kit.hop(x, press.g, 0.3);
      wasm = blk(x, ".wasm", C.purple, [-1.6, 0.5, 1], [1, 1, 1], { ls: 0.34, fg: "#fff" });
      x.caption("📦 rustc compiles to <code>wasm32-unknown-unknown</code>; wasm-bindgen adds JS glue and TypeScript types.");
      await x.move(wasm.g, { x: 5, y: 1.7, z: 0.4 }, 0.9, { arc: 1.5 });
      await x.scaleTo(wasm.g, 0.9, 0.2);
      crate.g.position.x = -5; crate.g.visible = true;
      x.caption("🌐 The .wasm module loads in the browser, next to your JavaScript, in the same sandbox.");
    }, "rust");
    x.btn("📞 JS calls fib(80)", async () => {
      if (!wasm) { x.caption("Build it first 📦"); return; }
      const b = x.ball(0.18, C.yellow, { x: 3, y: 1.6, z: 0.5 });
      await x.move(b, { x: 5, y: 1.7 }, 0.4);
      await Kit.hop(x, wasm.g, 0.3);
      x.setColor(b, C.purple);
      await x.move(b, { x: 3, y: 1.6 }, 0.4);
      b.visible = false;
      await Kit.hop(x, js.g, 0.2);
      x.caption("⚡ JS called <code>fib(80)</code> → Rust computed <b>23416728348467685</b> at near-native speed and handed it back.");
    }, "purple");
  });

  /* ================= 34. Rust city ================= */
  R("city", (x) => {
    x.cam(0, 8, 12.5, 0.4);
    x.fit = 13;
    x.floor(6.6, C.mint);
    const B = [
      ["🐧 Linux kernel", [-4, -1.5], C.dark, (g, c) => x.box(1.4, 3.2, 1.4, c, { parent: g, y: 1.6 }), "🐧 <b>Operating systems</b>: Rust drivers in Linux, parts of the Windows kernel, Android's Bluetooth and keystore."],
      ["🌐 browser", [-1.3, -2], C.blue, (g, c) => { x.cyl(0.5, 0.7, 1, C.steel, { parent: g, y: 0.5 }); x.ball(1, c, { parent: g, y: 1.9 }); }, "🌐 <b>Browsers</b>: Firefox's Stylo &amp; WebRender, font/image parsing in Chrome, the Servo engine."],
      ["🗄️ database", [1.5, -2], C.purple, (g, c) => [0, 1, 2].forEach((k) => x.cyl(0.9, 0.9, 0.7, c, { parent: g, y: 0.4 + k * 0.8 })), "🗄️ <b>Databases</b>: TiKV, Neon, Qdrant, SurrealDB, InfluxDB 3, Polars. No GC pauses = steady latency."],
      ["🛰️ network edge", [4.2, -1.2], C.orange, (g, c) => { x.box(1.2, 1.2, 1.2, c, { parent: g, y: 0.6 }); x.cyl(0.06, 0.06, 2, C.steel, { parent: g, y: 2.2 }); x.ball(0.2, C.red, { parent: g, y: 3.2 }); }, "🛰️ <b>Networking</b>: Cloudflare's Pingora proxy, AWS Firecracker, Linkerd, QUIC stacks."],
      ["🎮 game engine", [-3.3, 2], C.pink, (g, c) => { x.box(1.6, 1, 1.2, c, { parent: g, y: 0.5 }); x.cyl(0.1, 0.1, 0.8, C.dark, { parent: g, y: 1.3, x: 0.4 }); x.ball(0.2, C.red, { parent: g, y: 1.75, x: 0.4 }); }, "🎮 <b>Games</b>: the Bevy engine (ECS), wgpu graphics, game servers and tools."],
      ["🤖 microchip", [0, 2.2], C.green, (g, c) => { x.box(1.6, 0.25, 1.6, c, { parent: g, y: 0.15 }); x.box(0.7, 0.2, 0.7, C.dark, { parent: g, y: 0.38 }); }, "🤖 <b>Embedded</b>: <code>#![no_std]</code> on microcontrollers with Embassy and embedded-hal; even cars and satellites."],
      ["⌨️ CLI tools", [3.4, 2], C.yellow, (g, c) => { x.box(1.6, 1.1, 0.2, C.dark, { parent: g, y: 0.9 }); x.box(1.5, 0.95, 0.05, c, { parent: g, y: 0.9, z: 0.12, outline: false }); x.box(0.6, 0.3, 0.6, C.steel, { parent: g, y: 0.15 }); }, "⌨️ <b>Developer tools</b>: ripgrep, fd, bat, uv &amp; ruff, Biome, SWC, Deno, the Zed editor."],
    ];
    const bs = B.map(([n, p, c, build, info]) => {
      const g = x.group({ x: p[0], z: p[1] });
      build(g, c);
      x.label(n, { size: 0.34, y: 3.6, parent: g });
      const go = async () => { x.caption(info); await Kit.hop(x, g, 0.5); };
      x.click(g, () => x.run(go));
      return go;
    });
    x.caption("Welcome to Rust City. <b>Tap a building</b> or take the tour!");
    x.btn("🚌 take the tour", async () => { for (const go of bs) { await go(); await x.wait(1400); } x.caption("That's the tour! Rust really is everywhere from chips to clouds ☁️"); }, "rust");
  });

  /* ================= 35. Production service ================= */
  R("prod", (x) => {
    x.cam(0, 7, 13, 0.6);
    x.fit = 14;
    x.floor(7);
    const lb = blk(x, "load\nbalancer", C.blue, [-4.5, 1, 0], [1.6, 2, 1.6], { ls: 0.34, fg: "#fff" });
    const servers = [-2.2, 0, 2.2].map((sz) => {
      const g = x.group({ x: 1, z: sz });
      x.box(1.6, 2, 1.2, C.dark, { parent: g, y: 1 });
      for (let k = 0; k < 3; k++) x.box(1.3, 0.12, 0.05, C.green, { parent: g, y: 0.5 + k * 0.5, z: 0.62, outline: false });
      x.label("axum + tokio", { size: 0.3, y: 2.4, parent: g });
      return g;
    });
    const db = x.group({ x: 5, z: 0 });
    [0, 1].forEach((k) => x.cyl(0.8, 0.8, 0.7, C.purple, { parent: db, y: 0.4 + k * 0.8 }));
    x.label("Postgres (sqlx)", { size: 0.32, y: 2.2, parent: db });
    const stats = x.label("p99 latency: 3 ms · RAM: 40 MB", { size: 0.4, y: 4, bg: "#c4f4d3" });
    const req = async (i) => {
      const s = servers[i % 3];
      const b = x.ball(0.16, C.yellow, { x: -6.5, y: 1, z: 0 });
      await x.move(b, { x: -4.5 }, 0.25, { ease: "lin" });
      await x.move(b, { x: 1, z: s.position.z }, 0.3);
      if (i % 4 === 0) { await x.move(b, { x: 5, z: 0 }, 0.25); await x.move(b, { x: 1, z: s.position.z }, 0.25); }
      x.setColor(b, C.green);
      await x.move(b, { x: -6.5, z: 0 }, 0.5);
      b.visible = false;
    };
    x.caption("A Rust web service behind a load balancer. Send it some traffic!");
    x.btn("🌊 send 12 requests", async () => {
      const all = [];
      for (let i = 0; i < 12; i++) { all.push(req(i)); await x.wait(90); }
      await Promise.all(all);
      x.caption("✅ Each server juggles thousands of connections on a few threads (async). No GC pauses → steady latency.");
    }, "blue");
    x.btn("📈 traffic spike ×5", async () => {
      stats.setText("p99 latency: 4 ms · RAM: 55 MB");
      const all = [];
      for (let i = 0; i < 40; i++) { all.push(req(i)); await x.wait(30); }
      await Promise.all(all);
      x.caption("📈 Spike handled. Small memory footprint means more instances per machine, and a smaller cloud bill 💸");
      stats.setText("p99 latency: 3 ms · RAM: 40 MB");
    }, "orange");
    x.btn("🚢 deploy v2", async () => {
      const bin = blk(x, "api (12 MB)", C.rust, [1, 6, 0], [1.6, 0.6, 0.6], { ls: 0.3, fg: "#fff" });
      x.caption("🚢 One static binary in a tiny container. Rolling deploy: one server at a time, with graceful shutdown.");
      for (const s of servers) {
        await x.move(bin.g, { y: 3.2, z: s.position.z }, 0.4);
        await x.spin(s, { y: Math.PI * 2 }, 0.5); s.rotation.y = 0;
      }
      bin.g.visible = false;
      x.caption("✅ v2 is live. Starts in milliseconds, zero downtime.");
    }, "rust");
    void lb;
  });

  /* ================= 36. Typestate door ================= */
  R("typestate", (x) => {
    x.cam(0, 4.5, 11, 1.6);
    x.floor(5.5);
    x.box(0.3, 3.4, 0.4, C.wood, { x: -1.15, y: 1.7 });
    x.box(0.3, 3.4, 0.4, C.wood, { x: 1.15, y: 1.7 });
    x.box(2.6, 0.3, 0.4, C.wood, { y: 3.4 });
    const hinge = x.group({ x: -1, y: 0.05 });
    x.box(2, 3.2, 0.15, C.teal, { parent: hinge, x: 1, y: 1.6 });
    x.ball(0.1, C.gold, { parent: hinge, x: 1.75, y: 1.6, z: 0.12 });
    const lock = Kit.padlock(x, { x: 0.8, y: 1.6, z: 0.3, s: 0.5 });
    lock.g.visible = false;
    const st = x.label("Door<Closed>", { size: 0.55, y: 4.3, bg: "#fff1a1" });
    let state = "Closed";
    const err = async (m) => { x.caption(`❌ <b>compile error</b>: no method named <code>${m}</code> found for <code>Door&lt;${state}&gt;</code>. The wrong order can't even be written!`); await Kit.shake(x, hinge, 0.12); };
    const set = (s) => { state = s; st.setText(`Door<${s}>`); };
    x.caption("Typestate: the door's <b>state is part of its type</b>, so only legal moves compile.");
    x.btn("🚪 .open()", async () => { if (state !== "Closed") return err("open"); await x.spin(hinge, { y: -1.4 }, 0.5); set("Open"); x.caption("✅ <code>Door&lt;Closed&gt;::open(self) -&gt; Door&lt;Open&gt;</code>"); }, "green");
    x.btn("🚪 .close()", async () => { if (state !== "Open") return err("close"); await x.spin(hinge, { y: 0 }, 0.5); set("Closed"); x.caption("✅ <code>Door&lt;Open&gt;::close(self) -&gt; Door&lt;Closed&gt;</code>"); }, "blue");
    x.btn("🔒 .lock()", async () => { if (state !== "Closed") return err("lock"); lock.g.visible = true; await Kit.hop(x, lock.g, 0.3); set("Locked"); x.caption("✅ Locked. Now <code>open()</code> simply doesn't exist on this type."); }, "purple");
    x.btn("🔓 .unlock()", async () => { if (state !== "Locked") return err("unlock"); lock.g.visible = false; set("Closed"); x.caption("✅ <code>Door&lt;Locked&gt;::unlock(self) -&gt; Door&lt;Closed&gt;</code>"); }, "orange");
  });

  /* ================= 37. Balance scale ================= */
  R("scale", (x) => {
    x.cam(0, 5, 12, 2);
    x.floor(5.5);
    x.cyl(0.25, 0.4, 3, C.wood, { y: 1.5 });
    const beam = x.group({ y: 3.1 });
    x.box(7, 0.2, 0.4, C.brown, { parent: beam });
    const pan = (px, name, c) => { const g = x.group({ x: px, parent: beam }); x.cyl(1.3, 1.1, 0.15, c, { parent: g, y: -1 }); x.line([[0, 0, 0], [0, -1, 0]], 0x24213a, { parent: g }); x.label(name, { size: 0.4, y: -1.8, parent: g, bg: "#fffaf0" }); return g; };
    const L = pan(-3.2, "benefits", C.green), Rp = pan(3.2, "costs", C.pink);
    let lw = 0, rw = 0;
    const tilt = () => x.spin(beam, { z: Math.max(-0.35, Math.min(0.35, (lw - rw) * 0.07)) }, 0.5, { ease: "back" });
    const weight = async (p, txt, n, c) => {
      const g = x.group({ parent: p, y: 3 });
      x.box(1, 0.5, 0.8, c, { parent: g });
      x.label(txt, { size: 0.3, y: 0.55, parent: g });
      await x.move(g, { y: -0.65 + n * 0.55 }, 0.4, { ease: "in" });
    };
    const benefits = [["🛡️ memory safety", C.green], ["⚡ speed", C.yellow], ["🧵 no data races", C.blue], ["🔧 fine control", C.purple]];
    const costs = [["📈 learning curve", C.pink], ["⏳ compile time", C.orange]];
    let bi = 0, ci = 0;
    x.caption("Every design decision is a trade-off. Let's weigh Rust's.");
    x.btn("➕ add a benefit", async () => { if (bi >= benefits.length) { x.caption("That's all the big ones!"); return; } const [t, c] = benefits[bi]; await weight(L, t, bi++, c); lw++; await tilt(); x.caption(`➕ <b>${t}</b>`); }, "green");
    x.btn("➖ add a cost", async () => { if (ci >= costs.length) { x.caption("Those are the honest costs."); return; } const [t, c] = costs[ci]; await weight(Rp, t, ci++, c); rw++; await tilt(); x.caption(`➖ <b>${t}</b>: real, and worth knowing. For many projects the benefits win.`); }, "pink");
  });

  /* ================= 38. Magnifying glass over tokens ================= */
  R("lens", (x) => {
    x.cam(0, 4, 12.5, 1.4);
    x.fit = 13.5;
    const toks = [
      ["fn", C.pink, "<code>fn</code>: “here comes a function”"],
      ["longest", C.blue, "<code>longest</code>: the function's name (snake_case)"],
      ["<'a>", C.purple, "<code>&lt;'a&gt;</code>: a generic <b>lifetime</b> parameter named 'a"],
      ["(x: &'a str,", C.yellow, "<code>x: &'a str</code>: x borrows some text that lives at least as long as 'a"],
      ["y: &'a str)", C.yellow, "<code>y</code>: same lifetime 'a, so the result can come from either"],
      ["->", C.green, "<code>-&gt;</code>: “returns…”"],
      ["&'a str", C.orange, "<code>&'a str</code>: a borrowed string valid for 'a: the shorter of x and y"],
    ];
    let px = -6.4;
    const blocks = toks.map(([t, c, info]) => {
      const w = Math.max(0.9, t.length * 0.27);
      const b = blk(x, t, c, [px + w / 2, 1.2, 0], [w, 0.8, 0.5], { ls: 0.34 });
      px += w + 0.12;
      return { ...b, info, w };
    });
    const lensG = x.group({ y: 2.6, z: 1.4 });
    x.torus(0.75, 0.1, C.dark, { parent: lensG });
    x.ball(0.7, C.sky, { parent: lensG, opacity: 0.25 }).scale.z = 0.15;
    x.cyl(0.1, 0.12, 1.4, C.brown, { parent: lensG, x: 0.85, y: -0.9, rz: 0.7 });
    let i = -1;
    const look = async (k) => {
      i = k;
      const b = blocks[k];
      await x.move(lensG, { x: b.g.position.x, y: 1.3 }, 0.45);
      await Kit.hop(x, b.g, 0.35);
      x.caption(`🔍 ${b.info}`);
    };
    blocks.forEach((b, k) => x.click(b.g, () => x.run(() => look(k))));
    x.caption("A real signature: <code>fn longest&lt;'a&gt;(x: &'a str, y: &'a str) -&gt; &'a str</code>. Tap a token, or press next!");
    x.btn("🔍 next token ▶", () => look((i + 1) % blocks.length), "rust");
    x.btn("📖 read it all", async () => {
      x.caption("🗣️ “<b>longest</b> borrows two pieces of text and returns a borrow of one of them, valid only while <b>both</b> are alive.”");
      await Promise.all(blocks.map((b, k) => x.wait(k * 90).then(() => Kit.hop(x, b.g, 0.4))));
    }, "green");
  });

  /* ================= 27. The type zoo ================= */
  R("advtypes", (x) => {
    x.cam(0, 6, 12.5, 1);
    x.fit = 12.5;
    x.floor(6.2);
    // the size scale on the left
    const scale = x.group({ x: -2.6 });
    x.box(2.6, 0.5, 2, C.steel, { parent: scale, y: 0.25 });
    const pan = x.box(2.2, 0.12, 1.7, C.white, { parent: scale, y: 0.56 });
    const read = x.label("size_of = ?", { size: 0.42, y: 1.1, z: 1.2, parent: scale, bg: "#fff1a1" });
    x.label("📏 compile-time scale", { size: 0.32, y: -0.1, z: 1.4, parent: scale, bg: "none" });
    // the shelf on the right where Sized things can sit
    const shelf = x.group({ x: 3.2 });
    x.box(3, 0.2, 1.4, C.wood, { parent: shelf, y: 1.6 });
    [-1.4, 1.4].forEach((k) => x.box(0.15, 1.6, 1.4, C.brown, { parent: shelf, x: k, y: 0.8 }));
    x.label("stack shelf", { size: 0.32, y: 0.25, z: 0.9, parent: shelf, bg: "none" });
    let items = [];
    const clear = () => { items.forEach((o) => (o.visible = false)); items = []; read.setText("size_of = ?"); };
    const weigh = async (name, bytes, color, w) => {
      const g = blk(x, name, color, [-2.6, 4, 0], [w, 0.7, 0.9], { ls: 0.32 });
      items.push(g.g);
      await x.move(g.g, { y: 0.98 }, 0.5, { ease: "in" });
      read.setText(`size_of = ${bytes} byte${bytes === 1 ? "" : "s"}`);
      await Kit.hop(x, pan, 0.08);
      return g;
    };
    x.caption("Every type gets a <b>size sticker</b> at compile time… almost every type.");
    x.btn("📏 sized: u8, &str", async () => {
      clear();
      const a = await weigh("u8", 1, C.yellow, 0.6);
      x.caption("A <code>u8</code> is 1 byte, known before the program runs.");
      await x.move(a.g, { x: 2.4, y: 2.05 }, 0.6, { arc: 1 });
      const b = await weigh("&str = ptr│len", 16, C.blue, 2);
      x.caption("A <code>&str</code> is always 16 bytes (on 64-bit): an address plus a length. It's a <b>fat pointer</b>, and it's Sized!");
      await x.move(b.g, { x: 3.6, y: 2.05 }, 0.6, { arc: 1 });
      b.g.scale.setScalar(0.6);
    }, "green");
    x.btn("🌥️ unsized: str", async () => {
      clear();
      const cloud = x.group({ x: -2.6, y: 4 });
      [[0, 0, 0, 0.7], [0.7, 0.1, 0, 0.55], [-0.7, 0.05, 0, 0.55], [0.3, 0.45, 0, 0.5], [-0.35, 0.4, 0, 0.45]].forEach(([cx, cy, cz, r]) => x.ball(r, C.white, { parent: cloud, x: cx, y: cy, z: cz }));
      x.label("str: h e l l o … ?", { size: 0.36, y: 1.1, parent: cloud });
      items.push(cloud);
      await x.move(cloud, { y: 2.9 }, 0.5);
      read.setText("size_of = ??? 🤷");
      x.caption("<code>str</code> could be 5 bytes or 5 million. The scale can't weigh it, so it can't sit on the stack shelf directly…");
      await Kit.shake(x, cloud, 0.3);
      const ptr = blk(x, "&str", C.blue, [3.2, 2.05, 0], [1.4, 0.6, 0.8], { ls: 0.34 });
      items.push(ptr.g);
      const rope = x.line([[3.2, 2.1, 0], [-2.6, 2.9, 0]], 0x24213a, { dashed: true });
      items.push(rope);
      await Kit.hop(x, ptr.g, 0.4);
      read.setText("size_of::<&str> = 16");
      x.caption("…so we hold it <b>by a string</b>: <code>&str</code>, <code>Box&lt;str&gt;</code> or <code>String</code> live on the shelf and point at it. Same for <code>[T]</code> and <code>dyn Trait</code>.");
    }, "blue");
    x.btn("👻 zero-sized: ()", async () => {
      clear();
      const g = await weigh("() / PhantomData", 0, C.mint, 2.2);
      x.setOpacity(g.g, 0.35);
      read.setText("size_of = 0 bytes 👻");
      x.caption("A zero-sized type takes <b>no memory at all</b>. It exists only in the type checker, so it's free to use as a marker.");
      await x.spin(g.g, { y: Math.PI * 2 }, 0.8);
      g.g.rotation.y = 0;
    }, "purple");
    x.btn("🦄 never: !", async () => {
      clear();
      const u = x.group({ x: -2.6, y: 4.2 });
      x.ball(0.45, C.pink, { parent: u });
      x.cone(0.12, 0.6, C.gold, { parent: u, y: 0.6, rz: -0.3 });
      x.label("!", { size: 0.6, y: 0, z: 0.5, parent: u, bg: "none" });
      items.push(u);
      x.caption("<code>panic!()</code>, <code>loop {}</code>, <code>continue</code> have type <code>!</code>…");
      await x.move(u, { y: 2.4 }, 0.6, { ease: "in" });
      await x.fade(u, 0, 0.5);
      read.setText("never arrives 🦄");
      x.caption("…a value of type <code>!</code> <b>never arrives</b>. Since it never shows up, it can pretend to be any type, so a match arm that panics fits next to arms returning numbers.");
    }, "pink");
  });

  /* ================= 33. A CLI tool in a pipeline ================= */
  R("cli", (x) => {
    x.cam(0, 7, 13, 0.6);
    x.fit = 13.5;
    x.floor(6.8);
    const prog = x.group({ x: 0 });
    x.box(2.2, 1.6, 1.6, C.rust, { parent: prog, y: 0.8 });
    x.label("crabgrep", { size: 0.4, y: 0.9, z: 0.85, parent: prog, bg: "none", fg: "#fff" });
    const crab = Kit.ferris(x, { parent: prog, y: 1.6, s: 0.4 });
    const door = blk(x, "args / stdin", C.blue, [-4.8, 0.7, 0], [1.6, 1.4, 1.2], { ls: 0.32, fg: "#fff" });
    const cab = Kit.wood(x, "🗄️ notes.txt", [-2.2, 0.55, 2.3], 1.1);
    const out = x.group({ x: 4.6, z: -1 });
    x.box(2, 1.4, 0.2, C.dark, { parent: out, y: 1.1 });
    x.box(1.8, 1.2, 0.05, C.green, { parent: out, y: 1.1, z: 0.12, outline: false });
    x.label("stdout", { size: 0.34, y: 2.1, parent: out });
    const errB = x.group({ x: 4.2, z: 1.8 });
    x.box(1.4, 1, 0.2, C.dark, { parent: errB, y: 0.7 });
    x.box(1.25, 0.85, 0.05, C.pink, { parent: errB, y: 0.7, z: 0.12, outline: false });
    x.label("stderr", { size: 0.32, y: 1.5, parent: errB });
    const exit = x.label("exit code: –", { size: 0.45, y: 3.6, bg: "#fffaf0" });
    let tmp = [];
    const clean = () => { tmp.forEach((o) => (o.visible = false)); tmp = []; exit.setColors("#fffaf0"); exit.setText("exit code: –"); };
    const token = (t, c, from) => { const l = x.label(t, { size: 0.3, x: from[0], y: from[1], z: from[2], bg: c }); tmp.push(l); return l; };
    const lines = [["Rust is fast", false], ["crabs are cool", false], ["Ferris is the Rust mascot", true], ["see you, ferris!", true]];
    x.caption("Your program sits in the middle: input in, results out, a sign on the door when it's done.");
    x.btn("⌨️ crabgrep -i ferris notes.txt", async () => {
      clean();
      const a = token("-i ferris notes.txt", "#bfe0ff", [-4.8, 1.8, 0]);
      x.caption("⌨️ clap reads the arguments: pattern <code>ferris</code>, file <code>notes.txt</code>, ignore case.");
      await x.move(a, { x: 0, y: 2.8 }, 0.7, { arc: 0.6 });
      a.visible = false;
      await Kit.wave(x, crab, 1);
      x.caption("🗄️ <code>BufReader</code> reads the file one line at a time…");
      let hits = 0;
      for (const [t, hit] of lines) {
        const l = token(t, "#fffaf0", [-2.2, 1.4, 2.3]);
        await x.move(l, { x: 0, y: 1.9, z: 0.4 }, 0.45);
        if (hit) {
          hits++;
          l.setColors("#c4f4d3");
          await x.move(l, { x: 4.6, y: 1.5 - hits * 0.45, z: -0.8 }, 0.45);
          l.scale.multiplyScalar(0.75);
        } else {
          await x.fade(l, 0, 0.3);
        }
      }
      exit.setColors("#c4f4d3"); exit.setText("exit code: 0 ✅");
      x.caption("✅ Matching lines went to <b>stdout</b>, the file closed itself, and the program exited with <b>0</b> (success).");
    }, "rust");
    x.btn("🔁 echo … | crabgrep rust", async () => {
      clean();
      const a = token("hello rustacean", "#fffaf0", [-6.2, 1.6, 0]);
      x.caption("🔁 Another program's stdout is piped into our <b>stdin</b>.");
      await x.move(a, { x: -4.8 }, 0.4);
      await Kit.hop(x, door.g, 0.25);
      await x.move(a, { x: 0, y: 1.9, z: 0.4 }, 0.5);
      a.setColors("#c4f4d3");
      await x.move(a, { x: 4.6, y: 1.1, z: -0.8 }, 0.5);
      exit.setColors("#c4f4d3"); exit.setText("exit code: 0 ✅");
      x.caption("No files at all: read stdin, write stdout. That's how small tools snap together with <code>|</code>.");
    }, "blue");
    x.btn("❌ crabgrep crab missing.txt", async () => {
      clean();
      x.caption("🗄️ Trying to open <code>missing.txt</code>…");
      await Kit.shake(x, cab.g, 0.2);
      const e = token("can't open missing.txt", "#ffc9cc", [0, 1.9, 0.4]);
      await x.move(e, { x: 4.2, y: 0.75, z: 1.9 }, 0.6);
      e.scale.multiplyScalar(0.7);
      exit.setColors("#ffc9cc"); exit.setText("exit code: 2 ❌");
      x.caption("❌ <code>?</code> returned the error, it went to <b>stderr</b> (not mixed into the results), and the exit code says “failed” so scripts notice.");
    }, "pink");
  });
})();
