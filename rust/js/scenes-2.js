/* =========================================================
   3D scenes: chapters 14-26 (building blocks + abstractions)
   ========================================================= */
(function () {
  const C = Kit.C;
  const R = Kit.register;
  const blk = (...a) => Kit.blk(...a);

  /* ================= 14. Structs: blueprint stamps ================= */
  R("structs", (x) => {
    x.cam(0, 6, 13, 1.2);
    x.fit = 13;
    x.floor(6.5);
    const bp = blk(x, "struct Crab {\n  name, age, claws\n}", C.blue, [-4, 2.2, -1.5], [3.6, 2.2, 0.15], { ls: 0.34, fg: "#ffffff" });
    void bp;
    const crabs = [];
    const names = ["Ferris", "Corro", "Clawdia"];
    x.caption("A <b>struct</b> is a blueprint. Each value you build from it is an <b>instance</b>.");
    x.btn("🏗️ Crab { … }", async () => {
      if (crabs.length >= 3) { x.caption("Three crabs is a party already 🦀🦀🦀"); return; }
      const i = crabs.length;
      const f = Kit.ferris(x, { x: -4, y: 2, z: -1.2, s: 0.05 });
      const lab = x.label(`${names[i]} · age ${i + 3}`, { size: 0.34, y: 3.2, parent: f.g });
      const c = { f, lab, name: names[i], age: i + 3 };
      crabs.push(c);
      await Promise.all([x.scaleTo(f.g, 0.5, 0.5), x.move(f.g, { x: -0.5 + i * 2.6, y: 0, z: 1.2 }, 0.8, { arc: 1.5 })]);
      x.caption(`🦀 <code>Crab { name: "${names[i]}", age: ${i + 3}, claws: 2 }</code>: a new instance with its own data.`);
    }, "blue");
    x.btn("🎂 crab.birthday() (&mut self)", async () => {
      const c = crabs[crabs.length - 1];
      if (!c) { x.caption("Build a crab first! 🏗️"); return; }
      c.age++;
      c.lab.setText(`${c.name} · age ${c.age}`);
      await Kit.hop(x, c.f.g, 0.7);
      x.caption(`A <b>method</b> taking <code>&mut self</code> changed <b>this</b> crab's field: age is now ${c.age}. The others are untouched.`);
    }, "pink");
    x.btn("👋 crab.wave() (&self)", async () => {
      if (!crabs.length) { x.caption("Build a crab first! 🏗️"); return; }
      x.caption("A <code>&self</code> method only <b>reads</b> the crab. Every instance gets the same methods.");
      await Promise.all(crabs.map((c) => Kit.wave(x, c.f, 2)));
    }, "green");
  });

  /* ================= 15. Enums & match: sorting machine ================= */
  R("enums", (x) => {
    x.cam(0, 6.5, 13, 1.6);
    x.fit = 13;
    x.box(10, 0.3, 2.4, C.dark, { y: 0.15 });
    const slots = [["Circle", C.pink, -3.6], ["Rect", C.blue, -1.2], ["Dot", C.yellow, 1.2], ["Triangle", C.green, 3.6]];
    const bins = slots.map(([n, c, sx], i) => {
      const g = x.group({ x: sx, y: 0.75 });
      x.box(2, 0.9, 2, c, { parent: g, opacity: 0.6 });
      const l = x.label(`Shape::${n} =>`, { size: 0.32, y: 0.85, z: 1.1, parent: g });
      if (i === 3) x.setOpacity(g, 0);
      return { g, l, n };
    });
    const hopper = x.cone(1.1, 1.4, C.steel, { y: 5, rx: Math.PI });
    x.label("match shape { … }", { size: 0.42, y: 6.2, bg: "#fff1a1" });
    const make = (n) => {
      if (n === "Circle") return x.ball(0.45, C.pink, { y: 4.2 });
      if (n === "Rect") return x.box(0.9, 0.6, 0.6, C.blue, { y: 4.2 });
      if (n === "Dot") return x.ball(0.2, C.yellow, { y: 4.2 });
      return x.cone(0.5, 0.8, C.green, { y: 4.2 });
    };
    let hasTri = false, k = 0;
    const drop = async (n) => {
      const s = make(n);
      const bin = bins.find((b) => b.n === n);
      if (n === "Triangle" && !hasTri) {
        await x.move(s, { y: 2.6 }, 0.4, { ease: "in" });
        x.caption("❌ <b>E0004</b>: non-exhaustive patterns: <code>Shape::Triangle</code> not covered. The machine won't even start until every variant has a slot!");
        await Kit.shake(x, hopper, 0.2);
        await x.move(s, { y: 6 }, 0.4); s.visible = false;
        return;
      }
      x.caption(`🎯 <code>Shape::${n}</code> matches exactly one arm.`);
      await x.move(s, { x: bin.g.position.x, y: 1 }, 0.8, { arc: 0.5, ease: "in" });
      await Kit.hop(x, bin.l, 0.3);
      await x.fade(s, 0, 0.3); s.visible = false;
    };
    x.caption("An enum value is exactly <b>one</b> variant. <code>match</code> sorts each into its arm.");
    x.btn("🎲 drop a shape", () => drop(["Circle", "Rect", "Dot"][k++ % 3]), "pink");
    x.btn("🔺 new variant: Triangle", () => drop("Triangle"), "orange");
    x.btn("➕ add the Triangle arm", async () => {
      hasTri = true;
      bins[3].g.visible = true;
      await x.fade(bins[3].g, 1, 0.4);
      x.caption("✅ Added <code>Shape::Triangle =&gt; …</code>. Now every case is handled. Try the triangle again!");
    }, "green");
  });

  /* ================= 16. Option & Result: gift boxes ================= */
  R("option", (x) => {
    x.cam(0, 5.5, 12.5, 1);
    x.fit = 13;
    x.floor(6.5);
    const gift = (gx, c, label, inside) => {
      const g = x.group({ x: gx });
      x.box(1.6, 1.3, 1.6, c, { parent: g, y: 0.65 });
      x.box(0.25, 1.32, 1.62, C.gold, { parent: g, y: 0.65, outline: false });
      const lid = x.box(1.75, 0.35, 1.75, c, { parent: g, y: 1.48 });
      const l = x.label(label, { size: 0.42, y: -0.2, z: 1.1, parent: g, bg: "#fffaf0" });
      let item = null;
      if (inside) { item = x.label(inside, { size: 0.6, y: 0.8, parent: g, bg: "none" }); x.setOpacity(item, 0); }
      return { g, lid, l, item };
    };
    const A = gift(-4, C.pink, "Some(5)", "5 🎉"), B = gift(-1.3, C.purple, "None", null);
    const ok = gift(1.4, C.green, "Ok(📦)", "📦"), er = gift(4.1, C.red, "Err(\"lost\")", "📝 lost");
    const open = async (b, cap) => {
      await x.move(b.lid, { y: 3, x: 0.8 }, 0.45, { arc: 0.5 });
      if (b.item) { x.fade(b.item, 1, 0.2); await x.move(b.item, { y: 2.3 }, 0.4, { ease: "back" }); }
      x.caption(cap);
      await x.wait(1300);
      if (b.item) { await x.move(b.item, { y: 0.8 }, 0.3); x.setOpacity(b.item, 0); }
      await x.move(b.lid, { y: 1.48, x: 0 }, 0.35);
    };
    x.caption("Values that <b>might not be there</b> come in boxes. You must open and check!");
    x.btn("🎁 match Some(5)", () => open(A, "<code>Some(n) =&gt;</code> 🎉 there was a 5 inside!"), "pink");
    x.btn("🫥 match None", () => open(B, "<code>None =&gt;</code> the box is empty. No crash, because Rust made you handle this case."), "purple");
    x.btn("📦 Ok / Err", async () => { await open(ok, "<code>Ok(parcel)</code>: it worked ✅"); await open(er, "<code>Err(e)</code>: a note explaining what went wrong 📝"); }, "green");
    x.btn("❓ the ? operator", async () => {
      const note = x.label("📝 Err", { size: 0.5, x: 4.1, y: 1.5, bg: "#ffc9cc" });
      x.caption("<code>?</code> on an <code>Err</code>: the note is sent straight back to the <b>caller</b>…");
      await x.move(note, { x: 0, y: 4.5 }, 0.9, { arc: 1 });
      x.caption("…the function stops here and returns <code>Err</code>. On <code>Ok</code> it just unwraps the value and carries on.");
      await x.wait(1200); await x.fade(note, 0, 0.3);
    }, "orange");
  });

  /* ================= 17. Errors: two roads ================= */
  R("errors", (x) => {
    x.cam(0, 8, 12, 0.5);
    x.fit = 13;
    x.floor(6.5, C.mint);
    x.box(11, 0.08, 1.2, C.grey, { y: 0.05, z: 1.6, outline: false });
    x.tube([[-5.5, 0.06, -1.2], [-2, 0.06, -1.2], [0, 0.06, -3.2], [2, 0.06, -1.2], [5, 0.06, -1.2]], 0.5, C.grey, {});
    const wall = x.group({ x: 3.4, z: 1.6 });
    for (let i = 0; i < 6; i++) x.box(0.5, 0.5, 0.5, C.red, { parent: wall, y: 0.25 + Math.floor(i / 2) * 0.5, z: (i % 2) * 0.5 - 0.25 });
    x.label("🛑 panic!", { size: 0.5, x: 3.4, y: 2.2, z: 1.6, bg: "#ffc9cc" });
    x.label("✅ handled", { size: 0.5, x: 5, y: 1.5, z: -1.2, bg: "#c4f4d3" });
    x.label("Result road", { size: 0.4, x: -4.5, y: 0.8, z: -1.9 });
    const car = () => { const g = x.group({ x: -5.5, y: 0.35 }); x.box(0.9, 0.45, 0.55, C.blue, { parent: g }); x.box(0.45, 0.3, 0.5, C.sky, { parent: g, y: 0.35 }); return g; };
    x.caption("Two kinds of trouble, two roads.");
    x.btn("🧃 bad input → Result", async () => {
      const c = car(); c.position.z = -1.2;
      x.caption("🧃 <b>Recoverable</b>: return <code>Err</code>, the caller takes the detour and handles it.");
      const pts = [[-5.5, -1.2], [-2, -1.2], [0, -3.2], [2, -1.2], [5, -1.2]];
      for (let i = 1; i < pts.length; i++) await x.move(c, { x: pts[i][0], z: pts[i][1] }, 0.45, { ease: "lin" });
      x.caption("✅ Program keeps running. <code>match</code>, <code>?</code>, or a fallback value.");
      await x.wait(800); await x.fade(c, 0, 0.3);
    }, "green");
    x.btn("🔥 bug → panic!", async () => {
      const c = car(); c.position.z = 1.6;
      x.caption("🔥 <b>Unrecoverable</b>: a broken assumption (like index 99 of 3 items)…");
      await x.move(c, { x: 2.8 }, 0.9, { ease: "in" });
      await Promise.all(wall.children.filter((o) => o.isMesh).map((b, i) => x.move(b, { x: b.position.x + x.rnd(0.5, 1.6), y: x.rnd(0.2, 1.8), z: b.position.z + x.rnd(-1, 1) }, 0.4, { arc: 0.8 })));
      x.caption("💥 <code>panic!</code> stops this thread, <b>unwinds</b> (dropping everything cleanly) and prints the message.");
      await x.wait(1400);
      await x.fade(c, 0, 0.3);
      wall.children.filter((o) => o.isMesh).forEach((b, i) => b.position.set(0, 0.25 + Math.floor(i / 2) * 0.5, (i % 2) * 0.5 - 0.25));
    }, "rust");
  });

  /* ================= 18. Vec growth ================= */
  R("vec", (x) => {
    x.cam(0, 6, 13, 1);
    x.fit = 13;
    let cap = 2, items = [], row = null, rowZ = 1.5;
    const mkRow = (n, z) => { const g = x.group({ z }); for (let i = 0; i < n; i++) x.box(0.95, 0.15, 0.95, C.cream, { parent: g, x: -5 + i * 1.05 }); const l = x.label(`cap ${n}`, { size: 0.38, x: -6.3, y: 0.4, parent: g }); return { g, l }; };
    row = mkRow(cap, rowZ);
    const info = x.label("len 0 · cap 2", { size: 0.5, y: 3.6, bg: "#fff1a1" });
    const cols = [C.pink, C.orange, C.yellow, C.green, C.teal, C.blue, C.purple, C.red, C.lime];
    x.caption("A <code>Vec</code> reserves room (<b>capacity</b>) on the heap and fills it as you <code>push</code>.");
    x.btn("➕ push", async () => {
      if (items.length >= 9) { x.caption("That's plenty for this demo! Press ↺ to reset."); return; }
      if (items.length === cap) {
        const ncap = Math.min(cap * 2, 16);
        x.caption(`😮 Full! Allocate a new block with room for <b>${ncap}</b>, move every item, free the old block.`);
        rowZ = rowZ > 0 ? -1.2 : 1.5;
        const nr = mkRow(ncap, rowZ);
        nr.g.position.y = -0.01;
        for (const it of items) await x.move(it, { z: rowZ }, 0.25, { arc: 0.8 });
        await x.fade(row.g, 0, 0.3); row.g.visible = false;
        row = nr; cap = ncap;
      }
      const b = x.ball(0.4, cols[items.length], { x: -5 + items.length * 1.05, y: 3, z: rowZ });
      await x.move(b, { y: 0.5 }, 0.35, { ease: "out" });
      items.push(b);
      info.setText(`len ${items.length} · cap ${cap}`);
      if (items.length < cap) x.caption(`✅ push: fits in spare capacity (len ${items.length}, cap ${cap}). Super cheap.`);
    }, "rust");
    x.btn("➖ pop", async () => {
      const b = items.pop();
      if (!b) { x.caption("Empty: <code>pop()</code> returns <code>None</code>."); return; }
      await x.move(b, { y: 3 }, 0.3); b.visible = false;
      info.setText(`len ${items.length} · cap ${cap}`);
      x.caption("<code>pop()</code> returns <code>Some(last)</code>. Capacity stays, ready for the next push.");
    }, "blue");
    x.btn("↺ reset", async () => { items.forEach((b) => (b.visible = false)); items = []; row.g.visible = false; cap = 2; rowZ = 1.5; row = mkRow(cap, rowZ); info.setText("len 0 · cap 2"); x.caption("Fresh <code>Vec::with_capacity(2)</code>."); }, "ghost");
  });

  /* ================= 19. Modules: rooms ================= */
  R("modules", (x) => {
    x.cam(0, 7, 12, 0.6);
    x.fit = 12.5;
    const house = x.box(10, 0.2, 6.5, C.cream, { y: 0.1 });
    void house;
    x.label("🏠 crate", { size: 0.5, x: -4.2, y: 0.6, z: 3.4 });
    const room = (rx, rz, w, d, c, name) => { const g = x.group({ x: rx, z: rz }); x.box(w, 1.2, d, c, { parent: g, y: 0.8, opacity: 0.4 }); x.label(name, { size: 0.42, y: 1.9, parent: g }); return g; };
    room(-2, -0.5, 4.5, 4, C.orange, "mod kitchen");
    room(-1, -1.2, 1.8, 1.6, C.sky, "mod fridge");
    const cook = blk(x, "pub fn cook", C.green, [-3, 0.7, 0.8], [1.9, 0.6, 0.6], { ls: 0.3 });
    const chop = blk(x, "fn chop 🔒", C.pink, [-1, 0.7, 0.9], [1.7, 0.6, 0.6], { ls: 0.3 });
    room(3, 0, 3, 3.2, C.purple, "fn main");
    void cook; void chop;
    const visitor = () => { const g = x.group({ x: 3, y: 0.6 }); x.ball(0.35, C.yellow, { parent: g }); return g; };
    x.caption("Modules are rooms. Items are <b>private</b> 🔒 unless marked <code>pub</code>.");
    x.btn("✅ kitchen::cook()", async () => {
      const v = visitor();
      x.caption("<code>main</code> calls <code>kitchen::cook()</code>: it's <code>pub</code>, the door is open 🚪");
      await x.move(v, { x: -3, z: 0.8, y: 1.3 }, 1, { arc: 1 });
      await Kit.hop(x, cook.g, 0.4);
      x.caption("✅ 🍳 dinner! (and <code>cook</code> may call the private <code>chop</code>, since it's in the same room)");
      await x.wait(700); await x.fade(v, 0, 0.3);
    }, "green");
    x.btn("❌ kitchen::chop()", async () => {
      const v = visitor();
      await x.move(v, { x: -0.2, z: 0.9, y: 1.3 }, 0.8, { arc: 1 });
      await Kit.shake(x, chop.g, 0.15);
      x.caption("❌ <b>E0603</b>: function <code>chop</code> is private. Only code inside <code>kitchen</code> (and its children) can call it.");
      await x.move(v, { x: 3, z: 0, y: 0.6 }, 0.7, { arc: 1 }); await x.fade(v, 0, 0.3);
    }, "pink");
  });

  /* ================= 20. Generics: cookie cutter ================= */
  R("generics", (x) => {
    x.cam(0, 7, 12, 0.6);
    x.fit = 13;
    x.floor(6.5, C.peach);
    const star = new x.T.Shape();
    for (let i = 0; i < 10; i++) { const r = i % 2 ? 0.35 : 0.8, a = (i / 10) * Math.PI * 2 + Math.PI / 2; i ? star.lineTo(Math.cos(a) * r, Math.sin(a) * r) : star.moveTo(Math.cos(a) * r, Math.sin(a) * r); }
    const starGeo = (d) => new x.T.ExtrudeGeometry(star, { depth: d, bevelEnabled: false });
    const cutter = x.group({ y: 3.5, x: -5 });
    x.mesh(starGeo(0.6), C.steel, { parent: cutter, rx: Math.PI / 2 });
    x.label("largest<T>", { size: 0.42, y: 1.1, parent: cutter, bg: "#e2d0ff" });
    const doughs = [["i32", C.yellow, -3.2], ["char", C.blue, 0], ["f64", C.pink, 3.2]].map(([t, c, dx]) => {
      const g = x.group({ x: dx });
      x.box(2.4, 0.3, 2.4, c, { parent: g, y: 0.15, opacity: 0.8 });
      x.label(`&[${t}]`, { size: 0.4, y: -0.3, z: 1.5, parent: g, bg: "#fffaf0" });
      return { g, t, c, dx };
    });
    const cookies = [];
    x.caption("One generic function = one cookie cutter. Each type = a different dough.");
    x.btn("🍪 compile (monomorphize)", async () => {
      cookies.forEach((c) => (c.visible = false));
      for (const d of doughs) {
        await x.move(cutter, { x: d.dx, y: 2 }, 0.5);
        await x.move(cutter, { y: 0.9 }, 0.2, { ease: "in" });
        const ck = x.group({ x: d.dx, y: 0.5 });
        x.mesh(starGeo(0.25), d.c, { parent: ck, rx: -Math.PI / 2 });
        cookies.push(ck);
        await x.move(cutter, { y: 2 }, 0.2);
        await x.move(ck, { z: 3, y: 0.4 }, 0.5, { arc: 1 });
        x.label(`largest_${d.t}`, { size: 0.36, y: 0.9, parent: ck, bg: "#c4f4d3" });
        x.caption(`🍪 The compiler stamps out <code>largest::&lt;${d.t}&gt;</code>: a specialised, fully optimised copy for ${d.t}.`);
      }
      await x.move(cutter, { x: -5, y: 3.5 }, 0.5);
      x.caption("✅ Three real functions, zero runtime cost. The price: a little more compile time and binary size.");
    }, "rust");
  });

  /* ================= 21. Traits: plugs & sockets ================= */
  R("traits", (x) => {
    x.cam(0, 6.5, 12.5, 1);
    x.fit = 13;
    x.floor(6.5);
    const socket = x.group({ y: 0.4 });
    x.box(2.4, 0.8, 2.4, C.purple, { parent: socket });
    x.torus(0.55, 0.12, C.gold, { parent: socket, y: 0.42, rx: Math.PI / 2 });
    x.label("fn speak(a: &impl Speak)", { size: 0.4, y: 1.4, parent: socket, bg: "#e2d0ff" });
    const types = [["Crab 🦀", C.rust, true, "click click!"], ["Dog 🐶", C.orange, true, "Woof!"], ["Cat 🐱", C.teal, true, "Meow."], ["Rock 🪨", C.grey, false]];
    const items = types.map(([n, c, ok, snd], i) => {
      const g = x.group({ x: -4.5 + i * 3, z: 3 });
      x.box(1.2, 1, 1.2, c, { parent: g, y: 0.5 });
      if (ok) x.ball(0.4, C.gold, { parent: g, y: 1.25 }); else x.box(0.7, 0.5, 0.7, C.dark, { parent: g, y: 1.25 });
      x.label(n, { size: 0.36, y: 2, parent: g });
      return { g, n, ok, snd, home: g.position.clone() };
    });
    const plug = async (it) => {
      await x.move(it.g, { x: 0, z: 0, y: 2.5 }, 0.6, { arc: 1 });
      await x.spin(it.g, { x: Math.PI }, 0.3);
      if (it.ok) {
        await x.move(it.g, { y: 2.2 }, 0.2);
        x.caption(`✅ <code>impl Speak for ${it.n.split(" ")[0]}</code> exists, so it fits! It says: <b>${it.snd}</b>`);
      } else {
        await Kit.shake(x, it.g, 0.2);
        x.caption("❌ <b>E0277</b>: the trait bound <code>Rock: Speak</code> is not satisfied. No <code>impl Speak for Rock</code>, no plug.");
      }
      await x.wait(900);
      await x.spin(it.g, { x: 0 }, 0.3);
      await x.move(it.g, { x: it.home.x, y: 0, z: it.home.z }, 0.6, { arc: 1 });
    };
    x.caption("A <b>trait</b> is the socket's shape. Any type that implements it can plug in.");
    items.forEach((it) => x.btn(`plug ${it.n}`, () => plug(it), it.ok ? "green" : "pink"));
  });

  /* ================= 22. dyn: vtable lookup ================= */
  R("dyn", (x) => {
    x.cam(0, 5.5, 13, 1.4);
    x.fit = 13.5;
    const fat = x.group({ x: -4.5, y: 2 });
    const dataCell = blk(x, "data ptr", C.orange, [0, 0.5, 0], [2.2, 0.8, 0.6], { parent: fat, ls: 0.32 });
    const vtCell = blk(x, "vtable ptr", C.purple, [0, -0.4, 0], [2.2, 0.8, 0.6], { parent: fat, ls: 0.32, fg: "#fff" });
    x.label("Box<dyn Speak>", { size: 0.42, y: 1.5, parent: fat, bg: "#fff1a1" });
    void dataCell;
    const animals = [["Crab", C.rust, "click 🦀"], ["Dog", C.orange, "woof 🐶"], ["Cat", C.teal, "meow 🐱"]];
    let cur = 0;
    const dataBox = blk(x, "Crab { }", C.rust, [0.5, 4, -1], [2, 0.8, 0.8], { ls: 0.32, fg: "#fff" });
    const vt = x.group({ x: 0.5, y: 1.4 });
    const vtTitle = x.label("Crab's vtable", { size: 0.36, y: 1.3, parent: vt, bg: "#e2d0ff" });
    const slots = ["drop", "size / align", "sound()"].map((s, i) => blk(x, s, C.white, [0, 0.6 - i * 0.75, 0], [2.4, 0.7, 0.5], { parent: vt, ls: 0.3 }));
    const fnBox = blk(x, "Crab::sound", C.green, [4.8, 0, 0], [2.4, 0.8, 0.8], { ls: 0.32 });
    const l1 = x.line([[-3.4, 2.5, 0], [-0.5, 4, -1]], C.rust), l2 = x.line([[-3.4, 1.6, 0], [-0.7, 1.4, 0]], C.rust), l3 = x.line([[1.7, -0.1, 0], [3.6, 0, 0]], C.rust, { dashed: true });
    void l1; void l2; void l3;
    const dot = x.ball(0.18, C.red, { x: -4.5, y: 1.6, z: 0.4 });
    x.caption("A trait object is a <b>fat pointer</b>: one arrow to the data, one to a <b>vtable</b> of functions.");
    x.btn("📞 animal.sound()", async () => {
      dot.position.set(-4.5, 1.6, 0.4);
      x.caption("1️⃣ Follow the <b>vtable pointer</b>…");
      await x.move(dot, { x: 0.5, y: 1.4 }, 0.6);
      x.caption("2️⃣ …look up the <code>sound()</code> slot…");
      await x.move(dot, { y: -0.1 }, 0.4);
      x.setColor(slots[2].b, C.yellow);
      x.caption("3️⃣ …and jump to that type's function.");
      await x.move(dot, { x: 4.8, y: 0 }, 0.5);
      await Kit.hop(x, fnBox.g, 0.5);
      x.caption(`🔊 <b>${animals[cur][2]}</b>: chosen at <b>runtime</b>. That extra hop is the (small) cost of dynamic dispatch.`);
      x.setColor(slots[2].b, C.white);
    }, "purple");
    x.btn("🔁 next animal in the Vec", async () => {
      cur = (cur + 1) % animals.length;
      const [n, c] = animals[cur];
      dataBox.l.setText(`${n} { }`); x.setColor(dataBox.b, c);
      vtTitle.setText(`${n}'s vtable`); fnBox.l.setText(`${n}::sound`);
      await Kit.hop(x, vt, 0.4);
      x.caption(`Now it's a <b>${n}</b>: same fat pointer shape, different vtable.`);
    }, "blue");
  });

  /* ================= 23. Closures: backpack ================= */
  R("closures", (x) => {
    x.cam(0, 6, 12.5, 1);
    x.fit = 13;
    x.floor(6.5);
    const bot = x.group({ x: 0 });
    x.box(1.3, 1.6, 1, C.steel, { parent: bot, y: 0.8 });
    x.box(1, 0.8, 0.9, C.steel, { parent: bot, y: 2.1 });
    [-0.25, 0.25].forEach((e) => x.ball(0.12, C.sky, { parent: bot, x: e, y: 2.2, z: 0.46 }));
    const pack = x.box(1.1, 1.2, 0.6, C.orange, { parent: bot, y: 1, z: -0.8 });
    x.label("|| closure", { size: 0.42, y: 3.1, parent: bot, bg: "#fff1a1" });
    const env = [["name", C.yellow, -4, "📛"], ["count = 0", C.blue, 4, "🔢"], ["data", C.pink, -3, "📦", 3]].map(([n, c, ex, e, ez]) => {
      const g = x.group({ x: ex, z: ez || 0 });
      x.box(1, 1, 1, c, { parent: g, y: 0.5 });
      const l = x.label(`${e} ${n}`, { size: 0.36, y: 1.4, parent: g });
      return { g, l, n };
    });
    let strings = [], cnt = 0;
    const tether = (g) => { const p = g.position; const ln = x.line([[0, 1.2, -1.1], [p.x, 0.9, p.z]], C.rust, { dashed: true }); strings.push(ln); return ln; };
    x.caption("A closure grabs things from around it. How it grabs decides <code>Fn</code>, <code>FnMut</code> or <code>FnOnce</code>.");
    x.btn("👀 Fn: borrow name", async () => {
      tether(env[0].g);
      await Kit.hop(x, env[0].g, 0.4);
      x.caption("👀 <b>Fn</b>: <code>|| println!(\"{name}\")</code> only <b>reads</b> name through a borrow (the string). Call it as often as you like.");
    }, "green");
    x.btn("✍️ FnMut: count += 1", async () => {
      tether(env[1].g);
      cnt++; env[1].l.setText(`🔢 count = ${cnt}`);
      await Kit.hop(x, env[1].g, 0.4);
      x.caption(`✍️ <b>FnMut</b>: <code>|| count += 1</code> <b>changes</b> what it captured (a mutable borrow). count is ${cnt}.`);
    }, "orange");
    x.btn("🚚 move: take data", async () => {
      const d = env[2].g;
      x.caption("🚚 <code>move ||</code>: the closure <b>owns</b> data now (needed for threads). The outside can't use it any more.");
      await x.move(d, { x: 0, y: 1.2, z: -0.9 }, 0.8, { arc: 1.5 });
      await x.scaleTo(d, 0.45, 0.3);
    }, "purple");
    x.btn("🍽️ FnOnce: call → consume", async () => {
      x.caption("🍽️ <b>FnOnce</b>: a closure that <b>gives away</b> or drops what it owns can only run once.");
      await x.scaleTo(env[2].g, 0.01, 0.4, { ease: "in" });
      await Kit.hop(x, bot, 0.5);
      strings.forEach((s) => (s.visible = false)); strings = [];
    }, "pink");
    void pack;
  });

  /* ================= 24. Iterators: conveyor ================= */
  R("iter", (x) => {
    x.cam(0, 6.5, 13, 0.8);
    x.fit = 14;
    x.box(13, 0.25, 1.4, C.dark, { y: 0.12 });
    const filt = x.group({ x: -1.5 }); x.box(0.2, 2.2, 1.8, C.blue, { parent: filt, y: 1.1, z: -0.9, opacity: 0.5 }); x.label(".filter(even)", { size: 0.36, y: 2.6, parent: filt, bg: "#c6ddff" });
    const mapper = x.group({ x: 2 }); x.box(1.4, 1.6, 1.8, C.pink, { parent: mapper, y: 1.4, opacity: 0.45 }); x.label(".map(n * n)", { size: 0.36, y: 2.6, parent: mapper, bg: "#ffc8df" });
    const bin = x.group({ x: 5.6 }); x.box(1.6, 1, 1.6, C.green, { parent: bin, y: 0.5, opacity: 0.7 }); const binL = x.label(".sum() = 0", { size: 0.4, y: 1.6, parent: bin, bg: "#c4f4d3" });
    [filt, mapper, bin].forEach((g) => (g.visible = false));
    const src = x.label("(1..=10)", { size: 0.42, x: -5.8, y: 1.6, bg: "#fff1a1" });
    void src;
    x.caption("An iterator is a conveyor belt. Build a chain, then pull items through.");
    let built = false;
    x.btn("🔧 build the chain", async () => {
      for (const g of [filt, mapper, bin]) { g.visible = true; g.scale.setScalar(0.01); await x.scaleTo(g, 1, 0.35); }
      built = true;
      x.caption("😴 Chain built… and <b>nothing moves</b>. Iterators are <b>lazy</b>: no work until a consumer pulls.");
    }, "blue");
    x.btn("▶ .sum() pulls items", async () => {
      if (!built) { x.caption("Build the chain first 🔧"); return; }
      let total = 0; binL.setText(".sum() = 0");
      for (let n = 1; n <= 10; n++) {
        const g = x.group({ x: -5.8, y: 0.55 });
        const b = x.ball(0.3, n % 2 ? C.grey : C.yellow, { parent: g });
        const l = x.label(String(n), { size: 0.36, y: 0.55, parent: g, bg: "none" });
        await x.move(g, { x: -1.9 }, 0.25, { ease: "lin" });
        if (n % 2) { await x.move(g, { z: 2.2, y: -0.5 }, 0.25, { arc: 0.4 }); g.visible = false; continue; }
        await x.move(g, { x: 2 }, 0.25, { ease: "lin" });
        l.setText(String(n * n)); x.setColor(b, C.pink);
        await x.move(g, { x: 5.6, y: 1.1 }, 0.3, { arc: 0.6 });
        total += n * n; binL.setText(`.sum() = ${total}`);
        g.visible = false;
      }
      x.caption(`✅ One item at a time: odd numbers filtered out, evens squared and summed: <b>${total}</b>. Compiles to a single tight loop!`);
    }, "rust");
  });

  /* ================= 25. Rc counting ================= */
  R("rc", (x) => {
    x.cam(0, 6.5, 12, 0.8);
    x.floor(6);
    const val = x.group({ y: 0.9 });
    x.box(1.6, 1.4, 1.6, C.purple, { parent: val });
    x.label("🧸 shared toy", { size: 0.4, y: 1.2, parent: val });
    const cnt = x.label("strong_count = 1", { size: 0.5, y: 3.4, bg: "#fff1a1" });
    const owners = [];
    const names = ["a", "b", "c", "d", "e", "f"];
    const addOwner = () => {
      const i = owners.length, a = (i / 6) * Math.PI * 2 + 0.4;
      const p = [Math.cos(a) * 4, 0.5, Math.sin(a) * 3];
      const g = x.group({ x: p[0], z: p[2] });
      x.ball(0.45, [C.pink, C.blue, C.green, C.orange, C.teal, C.yellow][i], { parent: g, y: 0.5 });
      x.label(`Rc ${names[i]}`, { size: 0.36, y: 1.3, parent: g });
      const ln = x.line([[p[0], 0.9, p[2]], [0, 0.9, 0]], C.rust);
      owners.push({ g, ln });
    };
    addOwner();
    let alive = true;
    const paint = () => cnt.setText(`strong_count = ${owners.length}`);
    x.caption("<code>Rc</code> lets several owners share one value. It counts them.");
    x.btn("➕ Rc::clone(&a)", async () => {
      if (!alive) { x.caption("The toy was freed. Reset by leaving and coming back 🙂"); return; }
      if (owners.length >= 6) { x.caption("Six owners is plenty!"); return; }
      addOwner(); paint();
      await Kit.hop(x, cnt, 0.3);
      x.caption("➕ <code>Rc::clone</code> doesn't copy the toy: it adds an owner and bumps the counter.");
    }, "green");
    x.btn("➖ drop an owner", async () => {
      const o = owners.pop();
      if (!o) return;
      o.ln.visible = false; await x.fade(o.g, 0, 0.3); o.g.visible = false;
      paint();
      if (owners.length === 0) {
        alive = false;
        x.caption("🧹 Count hit <b>0</b>: the last owner is gone, so the toy is dropped and its memory freed.");
        await x.scaleTo(val, 0.01, 0.5, { ease: "in" });
      } else x.caption(`➖ One owner left the party. ${owners.length} still holding it, so it stays alive.`);
    }, "pink");
  });

  /* ================= 26. Macros: stamping machine ================= */
  R("macros", (x) => {
    x.cam(0, 6, 13, 1.2);
    x.fit = 14;
    x.box(12, 0.25, 1.6, C.dark, { y: 0.12 });
    const press = x.group({ y: 1.6 });
    x.box(2.6, 2.6, 2, C.purple, { parent: press, y: 0.6 });
    x.label("macro\nexpansion", { size: 0.4, y: 0.6, z: 1.05, parent: press, bg: "none", fg: "#fff" });
    const ram = x.box(1.6, 0.5, 1.2, C.steel, { y: 3.4, x: 0 });
    let out = [];
    const run = async (input, outputs, cap) => {
      out.forEach((o) => (o.g.visible = false)); out = [];
      const card = blk(x, input, C.yellow, [-5.5, 0.6, 0], [3, 0.6, 0.8], { ls: 0.32 });
      await x.move(card.g, { x: -1.8 }, 0.7, { ease: "lin" });
      await x.move(card.g, { x: 0 }, 0.3); card.g.visible = false;
      await x.move(ram, { y: 2.5 }, 0.15, { ease: "in" }); await x.move(ram, { y: 3.4 }, 0.2);
      for (let i = 0; i < outputs.length; i++) {
        const o = blk(x, outputs[i], C.green, [1.5, 0.6, 0], [3.8, 0.5, 0.6], { ls: 0.28 });
        out.push(o);
        await x.move(o.g, { x: 4.4, y: 0.4 + (outputs.length - 1 - i) * 0.62, z: 0.6 }, 0.35, { arc: 0.4 });
      }
      x.caption(cap);
    };
    x.caption("A macro is a machine that turns a short instruction into lots of real code, <b>while compiling</b>.");
    x.btn("📚 vec![1, 2, 3]", () => run("vec![1, 2, 3]", ["let mut v = Vec::new();", "v.push(1);", "v.push(2);", "v.push(3);", "v"], "📚 <code>vec!</code> accepts any number of items, something a normal function can't do. (Real std code is a bit smarter: it pre-sizes the Vec.)"), "rust");
    x.btn("🪄 #[derive(Debug)]", () => run("#[derive(Debug)] struct P", ["impl Debug for P {", "  fn fmt(&self, f) {", "    f.debug_struct(\"P\")…", "  }", "}"], "🪄 A <b>derive</b> proc macro writes a whole trait impl for you. Try <code>cargo expand</code> to see the real thing."), "purple");
  });
})();
