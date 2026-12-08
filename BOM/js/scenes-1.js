/* =========================================================
   Scenes for the hero and chapters 1-9 (the physical world)
   ========================================================= */
(function () {
  const { C } = Kit;
  const R = Kit.register;

  /* ---------- shared builders ---------- */
  Kit.makeRobot = function (x, parent) {
    const g = x.group({ parent });
    const parts = [];
    const add = (obj, name, out, lbl) => { parts.push({ obj, name, home: obj.position.clone(), out: new x.T.Vector3(...out), lbl }); return obj; };
    const wl = x.cyl(0.55, 0.55, 0.35, C.dark, { x: -1.05, y: 0.55, rz: Math.PI / 2, parent: g });
    const wr = x.cyl(0.55, 0.55, 0.35, C.dark, { x: 1.05, y: 0.55, rz: Math.PI / 2, parent: g });
    add(wl, "wheel", [-3.4, 0.6, 1.2], "Wheel ×2");
    add(wr, "wheel", [3.4, 0.6, 1.2]);
    const body = add(x.box(1.8, 1.6, 1.2, C.blue, { y: 1.4, parent: g }), "body", [0, 1.2, -1.6], "Body ×1");
    const batt = add(x.box(0.8, 0.45, 0.16, C.yellow, { y: 1.05, z: 0.66, parent: g }), "battery", [-2.2, 0.4, 2.6], "Battery ×1");
    const chip = add(x.box(0.5, 0.36, 0.1, C.green, { y: 1.7, z: 0.66, parent: g }), "chip", [2.3, 1.1, 2.6], "Brain chip ×1");
    const al = add(x.cyl(0.15, 0.15, 1.2, C.orange, { x: -1.15, y: 1.55, rz: -0.35, parent: g }), "arm", [-3.3, 2.6, 0], "Arm ×2");
    const ar = add(x.cyl(0.15, 0.15, 1.2, C.orange, { x: 1.15, y: 1.55, rz: 0.35, parent: g }), "arm", [3.3, 2.6, 0]);
    const head = add(x.box(1.3, 1, 1, C.pink, { y: 2.75, parent: g }), "head", [0, 4.6, 0], "Head ×1");
    const el = add(x.ball(0.14, C.white, { x: -0.3, y: 2.82, z: 0.52, parent: g }), "eye", [-1.3, 4.0, 2.2], "Eye ×2");
    const er = add(x.ball(0.14, C.white, { x: 0.3, y: 2.82, z: 0.52, parent: g }), "eye", [-0.6, 4.0, 2.2]);
    const ant = x.group({ y: 3.55, parent: g });
    x.cyl(0.04, 0.04, 0.6, C.grey, { parent: ant });
    x.ball(0.13, C.red, { y: 0.35, parent: ant });
    add(ant, "antenna", [1.8, 5.0, 0], "Antenna ×1");
    parts.forEach((p) => {
      if (p.lbl) {
        p.label = x.label(p.lbl, { size: 0.42, parent: g });
        p.label.position.copy(p.out).add(new x.T.Vector3(0, 0.75, 0));
        x.setOpacity(p.label, 0);
      }
    });
    return { g, parts, body, head, chip, batt, wheels: [wl, wr], arms: [al, ar], eyes: [el, er], ant };
  };

  async function explode(x, rb, on, d = 0.9) {
    await Promise.all(rb.parts.map((p, i) => Promise.all([
      x.move(p.obj, on ? p.out : p.home, d, { delay: i * 0.03, arc: on ? 0.8 : 0.3 }),
      p.label ? x.fade(p.label, on ? 1 : 0, 0.4, { delay: on ? d * 0.7 : 0 }) : null,
    ])));
  }

  function node(x, text, color, pos, size = [1.5, 0.62, 0.5], ls = 0.36) {
    const g = x.group({ x: pos[0], y: pos[1], z: pos[2] || 0 });
    const b = x.box(size[0], size[1], size[2], color, { parent: g });
    const l = x.label(text, { size: ls, z: 0.4, parent: g, bg: "none" });
    return { g, b, l };
  }

  function smallWheel(x, r, o) {
    const g = x.group(o);
    x.torus(r, r * 0.22, C.dark, { parent: g });
    x.cyl(r * 0.25, r * 0.25, r * 0.3, C.steel, { rx: Math.PI / 2, parent: g });
    return g;
  }

  /* ---------- HERO: a toy robot and its parts list ---------- */
  R("hero", (x) => {
    x.fit = 9.5;
    x.cam(0, 3.8, 10.5, 2.1);
    x.floor(5.5, C.cream);
    const rb = Kit.makeRobot(x);
    let open = false;
    x.caption("👋 This is <b>Bolty</b> the robot. Press <b>💥 Explode</b> to see what Bolty is made of.");
    const ex = async () => {
      open = true;
      await explode(x, rb, true);
      x.caption("🧾 Every part, how many you need, and how they fit together: <b>that list is a Bill of Materials (BOM)</b>.");
    };
    x.btn("💥 Explode", ex, "pink");
    x.btn("🔧 Build", async () => { open = false; await explode(x, rb, false); x.caption("🤖 Same parts, put together: one finished robot."); }, "blue");
    x.btn("🧮 Count parts", async () => {
      if (!open) await explode(x, rb, true);
      for (const p of rb.parts) { await x.scaleTo(p.obj, 1.35, 0.15); await x.scaleTo(p.obj, 1, 0.15); }
      x.caption("8 kinds of part, <b>11 parts in total</b> (2 wheels, 2 arms, 2 eyes…). That's the robot's BOM!");
    }, "orange");
    x.wait(1400).then(() => { if (!x.busy && !open) x.run(ex); });
  });

  /* ---------- CH1: a sandwich is built from a recipe ---------- */
  R("sandwich", (x) => {
    x.fit = 9.5;
    x.cam(0, 4.6, 9.5, 1.0);
    x.cyl(2.3, 2.1, 0.15, C.white, { y: 0.07 });
    const layers = [
      { n: "bread slice", make: (y) => x.box(2.4, 0.32, 2.2, 0xf0c27a, { y }), h: 0.32 },
      { n: "lettuce leaf", make: (y) => x.cyl(1.35, 1.35, 0.1, C.lime, { y, seg: 9 }), h: 0.1 },
      { n: "tomato slice", make: (y) => { const g = x.group({ y }); x.cyl(0.6, 0.6, 0.14, C.red, { x: -0.55, parent: g }); x.cyl(0.6, 0.6, 0.14, C.red, { x: 0.6, z: 0.2, parent: g }); return g; }, h: 0.14, q: 2 },
      { n: "cheese slice", make: (y) => x.box(2.1, 0.1, 2.1, C.yellow, { y, ry: 0.5 }), h: 0.1 },
      { n: "ham slice", make: (y) => x.cyl(1.2, 1.2, 0.12, 0xff9fb6, { y }), h: 0.12 },
      { n: "bread slice", make: (y) => x.box(2.4, 0.32, 2.2, 0xf0c27a, { y }), h: 0.32 },
    ];
    const card = x.label("📝 Sandwich BOM\n(empty)", { x: 3.9, y: 2.6, size: 0.42 });
    let made = [], y = 0.15, mult = 1;
    const recipe = () => {
      const counts = {};
      made.forEach((m) => (counts[m.n] = (counts[m.n] || 0) + (m.q || 1)));
      const rows = Object.entries(counts).map(([n, q]) => `${q * mult} × ${n}`);
      card.setText("📝 " + (mult > 1 ? mult + " sandwiches" : "Sandwich") + " BOM\n" + (rows.join("\n") || "(empty)"));
    };
    x.caption("🥪 A sandwich is a tiny product. Tap <b>➕ Add</b> to build it one ingredient at a time.");
    x.btn("➕ Add ingredient", async () => {
      if (made.length >= layers.length) { x.caption("✅ Done! Every ingredient is on the card. That card is a <b>BOM</b>."); return; }
      const L = layers[made.length];
      const o = L.make(y + L.h / 2 + 3);
      made.push({ n: L.n, q: L.q, o });
      await x.move(o, { y: y + L.h / 2 }, 0.55, { ease: "out" });
      y += L.h;
      recipe();
      x.caption(made.length === layers.length ? "✅ Finished! The card lists <b>what</b> you need and <b>how many</b>. That's a Bill of Materials." : `Added <b>${L.q || 1} × ${L.n}</b>. Look how the card on the right grows.`);
    }, "pink");
    x.btn("✖️3 Make 3", async () => {
      if (made.length < layers.length) { x.caption("Finish the sandwich first (keep pressing ➕)."); return; }
      mult = mult === 1 ? 3 : 1; recipe();
      x.caption(mult === 3 ? "Making 3? Just <b>multiply</b> every line: 6 bread, 6 tomato slices… BOMs make shopping lists easy." : "Back to one sandwich.");
    }, "orange");
    x.btn("🔄 Start over", async () => {
      await Promise.all(made.map((m) => x.move(m.o, { y: m.o.position.y + 6 }, 0.5)));
      made.forEach((m) => x.setOpacity(m.o, 0));
      made = []; y = 0.15; mult = 1; recipe();
      x.caption("Plate is empty again. ➕ to build.");
    }, "ghost");
  });

  /* ---------- CH2: parts bins, one BOM row each ---------- */
  R("bins", (x) => {
    x.fit = 10.5;
    x.cam(0, 4.5, 13, 1.6);
    x.box(9.2, 0.25, 2.4, C.wood, { y: 0 });
    x.box(9.2, 0.25, 2.4, C.wood, { y: 2.2 });
    x.box(0.25, 4.6, 2.4, C.wood, { x: -4.6, y: 2 });
    x.box(0.25, 4.6, 2.4, C.wood, { x: 4.6, y: 2 });
    const rows = [
      ["PN 100-001", "M3 screw", 12, "each", "$0.02", "BoltBros", C.steel],
      ["PN 100-002", "Wheel", 2, "each", "$1.20", "RollerCo", C.dark],
      ["PN 200-010", "Battery AA", 2, "each", "$0.40", "ZapCell", C.yellow],
      ["PN 200-020", "Mini motor", 2, "each", "$2.10", "SpinWorks", C.orange],
      ["PN 300-001", "Brain chip", 1, "each", "$3.50", "ThinkSilicon", C.green],
      ["PN 400-001", "Paint", 0.05, "litre", "$9.00 /L", "ColorPop", C.pink],
    ];
    const bins = rows.map((r, i) => {
      const col = i % 3, row = Math.floor(i / 3);
      const g = x.group({ x: -3 + col * 3, y: row === 0 ? 2.35 : 0.15 });
      x.box(2.4, 1.2, 1.9, [C.pink, C.blue, C.teal, C.purple, C.orange, C.lime][i], { y: 0.6, parent: g, opacity: 0.95 });
      // the part peeking out
      const p = r[6];
      if (i === 0) for (let k = 0; k < 4; k++) x.cyl(0.08, 0.08, 0.5, p, { x: -0.6 + k * 0.4, y: 1.35, rz: 0.4, parent: g });
      if (i === 1) { smallWheel(x, 0.38, { x: -0.45, y: 1.4, parent: g }); smallWheel(x, 0.38, { x: 0.45, y: 1.4, parent: g }); }
      if (i === 2) { x.cyl(0.18, 0.18, 0.8, p, { x: -0.3, y: 1.45, parent: g }); x.cyl(0.18, 0.18, 0.8, p, { x: 0.3, y: 1.45, parent: g }); }
      if (i === 3) x.cyl(0.35, 0.35, 0.7, p, { y: 1.45, rz: Math.PI / 2, parent: g });
      if (i === 4) x.box(0.9, 0.15, 0.9, p, { y: 1.3, parent: g });
      if (i === 5) x.cyl(0.4, 0.4, 0.7, p, { y: 1.5, parent: g });
      const tag = x.label(r[1], { size: 0.34, y: 0.6, z: 1.05, parent: g });
      return { g, r, tag, home: g.position.clone() };
    });
    let cur = -1;
    const card = x.label("tap a bin", { y: 5.2, size: 0.46 });
    async function show(i) {
      if (cur >= 0) await x.move(bins[cur].g, { z: 0 }, 0.25);
      cur = (i + bins.length) % bins.length;
      const b = bins[cur], r = b.r;
      await x.move(b.g, { z: 1.4 }, 0.35, { ease: "back" });
      card.setText(`${r[0]} · ${r[1]} · Qty ${r[2]} ${r[3]} · ${r[4]} · ${r[5]}`);
      x.caption(`One bin = <b>one BOM line</b>: part number <b>${r[0]}</b>, name, <b>quantity ${r[2]}</b> per robot, unit <b>${r[3]}</b>, cost and supplier.` + (r[3] !== "each" ? " Paint isn't counted in pieces, so its <b>unit of measure</b> is litres." : ""));
    }
    bins.forEach((b, i) => x.click(b.g, () => x.run(() => show(i))));
    x.btn("◀ Prev bin", () => show(cur - 1), "ghost");
    x.btn("Next bin ▶", () => show(cur + 1), "pink");
    x.caption("🧺 A parts shelf for Bolty the robot. Tap a bin (or <b>Next</b>) to read its BOM line.");
  });

  /* ---------- CH3: the BOM tree (levels) ---------- */
  R("tree", (x) => {
    x.fit = 15.5;
    x.cam(0, 3.2, 13, 2.6);
    x.sway = 0.08;
    const N = {};
    const mk = (id, text, color, pos, parent, lvl) => { const n = node(x, text, color, pos, [1.85, 0.62, 0.5], 0.3); n.txt = text; n.lvl = lvl; n.parent = parent; n.home = new x.T.Vector3(...pos); N[id] = n; return n; };
    mk("bike", "🚲 Bicycle", C.pink, [0, 5.4, 0], null, 0);
    const L1 = [["frame", "Frame ×1", -5.5], ["wheel", "Wheel ×2", -3.1], ["bar", "Handlebar ×1", -0.9], ["seat", "Seat ×1", 1.2], ["drive", "Drivetrain ×1", 4.2]];
    L1.forEach(([id, t, xx]) => mk(id, t, C.orange, [xx, 3.4, 0], "bike", 1));
    const L2 = [["rim", "Rim ×1", -5.4, "wheel"], ["tire", "Tire ×1", -3.8, "wheel"], ["spoke", "Spoke ×32", -2.2, "wheel"], ["hub", "Hub ×1", -0.6, "wheel"],
      ["chain", "Chain ×1", 2.6, "drive"], ["crank", "Crank ×1", 4.2, "drive"], ["pedal", "Pedal ×2", 5.8, "drive"]];
    L2.forEach(([id, t, xx, p]) => mk(id, t, C.yellow, [xx, 1.2, 0.6], p, 2));
    const lines = {};
    Object.entries(N).forEach(([id, n]) => {
      if (!n.parent) return;
      const p = N[n.parent];
      lines[id] = x.line([[p.home.x, p.home.y - 0.32, p.home.z], [n.home.x, n.home.y + 0.32, n.home.z]], 0x24213a, { dashed: n.lvl === 2 });
    });
    const lvlTags = [x.label("Level 0", { x: -7.6, y: 5.4, size: 0.4, bg: "#ff3d8b", fg: "#fff" }), x.label("Level 1", { x: -7.6, y: 3.4, size: 0.4, bg: "#ff8a1f" }), x.label("Level 2", { x: -7.6, y: 1.2, size: 0.4, bg: "#ffd21f" })];
    const sum = x.label("", { y: 5.4, size: 0.36 });
    x.setOpacity(sum, 0);
    const vis = (pred) => Promise.all(Object.entries(N).map(([id, n]) => {
      const on = pred(n, id);
      return Promise.all([x.fade(n.g, on ? 1 : 0.06, 0.35), lines[id] ? x.fade(lines[id], on ? 1 : 0.05, 0.35) : null]);
    }));
    const home = () => { Object.values(N).forEach((n) => n.l.setText(n.txt)); lvlTags.forEach((t) => x.fade(t, 1, 0.3)); return Promise.all(Object.values(N).map((n) => x.move(n.g, { x: n.home.x, y: n.home.y, z: n.home.z }, 0.5))); };
    x.caption("🌳 A bicycle's BOM is a <b>tree</b>. The bike is the top (level 0); its parts hang underneath; their parts hang under them.");
    x.btn("🌱 Grow the tree", async () => {
      await home(); x.fade(sum, 0, 0.2);
      for (let l = 0; l <= 2; l++) {
        await vis((n) => n.lvl <= l);
        x.caption(["Level 0: the finished product.", "Level 1: what you bolt together to make a bike. A <b>wheel</b> and a <b>drivetrain</b> are <b>sub-assemblies</b>: they have their own parts.", "Level 2: the parts of the sub-assemblies. Spokes ×32 is <b>per wheel</b>!"][l]);
        await x.wait(1100);
      }
    }, "pink");
    x.btn("1️⃣ Single-level", async () => { await home(); x.fade(sum, 0, 0.2); await vis((n) => n.lvl <= 1); x.caption("A <b>single-level BOM</b> lists only the direct children of one item. The wheel's spokes live in the <b>wheel's own</b> single-level BOM."); }, "orange");
    x.btn("📑 Multi-level", async () => { await home(); x.fade(sum, 0, 0.2); await vis(() => true); x.caption("A <b>multi-level (indented) BOM</b> shows the whole tree at once, every level, with indentation."); }, "blue");
    x.btn("🧮 Summarized", async () => {
      const leaves = ["frame", "rim", "tire", "spoke", "hub", "bar", "seat", "chain", "crank", "pedal"];
      const qty = { frame: 1, rim: 2, tire: 2, spoke: 64, hub: 2, bar: 1, seat: 1, chain: 1, crank: 1, pedal: 2 };
      await vis((n, id) => leaves.includes(id));
      lvlTags.forEach((t) => x.fade(t, 0, 0.3));
      leaves.forEach((id) => N[id].l.setText(N[id].txt.replace(/×\d+/, '×' + qty[id])));
      await Promise.all(leaves.map((id, i) => x.move(N[id].g, { x: -6 + (i % 5) * 3, y: i < 5 ? 3.6 : 1.8, z: 0.6 }, 0.6)));
      sum.setText("🧮 Summarized: total raw parts for ONE bike");
      x.fade(sum, 1, 0.3);
      x.caption("A <b>summarized (flat) BOM</b> throws away the tree and just totals the raw parts: 2 wheels × 32 spokes = <b>64 spokes</b>. Great for shopping, bad for building.");
    }, "teal");
  });

  /* ---------- CH4: quantities roll up ---------- */
  R("rollup", (x) => {
    x.fit = 13;
    x.cam(0, 5, 15.5, 2.2);
    x.floor(7.2, C.cream);
    const items = [["Frame", 1, C.pink], ["Wheel", 2, C.dark], ["Spoke", 64, C.steel], ["Tire", 2, C.purple], ["Pedal", 2, C.orange], ["Chain", 1, C.teal]];
    let bikes = 1, scrap = false;
    const bars = items.map((it, i) => {
      const g = x.group({ x: -5 + i * 2, z: 0 });
      const b = x.box(1.3, 1, 1.3, it[2], { parent: g });
      const l = x.label("", { size: 0.38, parent: g });
      const n = x.label(it[0], { size: 0.36, y: -0.1, z: 1.1, parent: g });
      return { g, b, l, n, it };
    });
    const head = x.label("", { y: 6.4, size: 0.6, bg: "#ffd21f" });
    function upd(d = 0.4) {
      head.setText(`🚲 × ${bikes}${scrap ? "  (+5% scrap on spokes)" : ""}`);
      return Promise.all(bars.map((b) => {
        let q = b.it[1] * bikes;
        if (scrap && b.it[0] === "Spoke") q = Math.ceil(q * 1.05);
        const h = 0.4 + Math.log2(q + 1) * 0.45;
        b.l.setText(`${q}`);
        return Promise.all([x.anim(d, (k) => { const cur = b.b.scale.y; b.b.scale.y = cur + (h - cur) * k; b.b.position.y = (b.b.scale.y) / 2; }), x.move(b.l, { y: h + 0.5 }, d)]);
      }));
    }
    upd(0.01);
    const say = () => x.caption(`Quantity per bike × <b>${bikes}</b> bikes = <b>extended quantity</b>. Spokes: 32 per wheel × 2 wheels × ${bikes} = <b>${64 * bikes}</b>${scrap ? `, +5% scrap → <b>${Math.ceil(64 * bikes * 1.05)}</b>` : ""}.`);
    say();
    x.btn("➖ bike", async () => { bikes = Math.max(1, bikes - 1); await upd(); say(); }, "ghost");
    x.btn("➕ bike", async () => { bikes = Math.min(50, bikes + 1); await upd(); say(); }, "pink");
    x.btn("✖️10", async () => { bikes = bikes === 10 ? 1 : 10; await upd(); say(); }, "orange");
    x.btn("🗑️ Scrap 5%", async (b) => { scrap = !scrap; b.classList.toggle("on", scrap); await upd(); say(); }, "teal");
  });

  /* ---------- CH5: where-used ---------- */
  R("whereused", (x) => {
    x.fit = 14;
    x.cam(0, 6, 14, 1.4);
    x.floor(6.5, C.cream);
    // centre bolt
    const bolt = x.group({ y: 1.1 });
    x.cyl(0.55, 0.55, 0.35, C.steel, { y: 0.9, seg: 6, parent: bolt });
    x.cyl(0.22, 0.22, 1.6, C.steel, { parent: bolt });
    const bl = x.label("M5 bolt\nPN 100-005", { y: 2.4, size: 0.4 });
    const prods = [];
    const ring = [[-4.4, 0, 1.6, "🚲 Bike (×4)"], [4.4, 0, 1.6, "🛴 Scooter (×6)"], [0, 0, -4.2, "🛒 Wagon (×8)"]];
    ring.forEach(([px, , pz, name], i) => {
      const g = x.group({ x: px, z: pz });
      if (i === 0) { smallWheel(x, 0.7, { x: -0.9, y: 0.8, parent: g }); smallWheel(x, 0.7, { x: 0.9, y: 0.8, parent: g }); x.box(1.9, 0.14, 0.14, C.pink, { y: 1.3, parent: g }); x.box(0.14, 0.8, 0.14, C.pink, { x: 0.5, y: 1.7, parent: g }); }
      if (i === 1) { x.box(2, 0.15, 0.6, C.teal, { y: 0.45, parent: g }); smallWheel(x, 0.3, { x: -0.9, y: 0.3, parent: g }); smallWheel(x, 0.3, { x: 0.9, y: 0.3, parent: g }); x.box(0.12, 1.8, 0.12, C.teal, { x: 0.9, y: 1.3, parent: g }); }
      if (i === 2) { x.box(2.2, 0.8, 1.3, C.orange, { y: 0.85, parent: g }); [[-0.8, 0.6], [0.8, 0.6], [-0.8, -0.6], [0.8, -0.6]].forEach(([a, b]) => smallWheel(x, 0.3, { x: a, y: 0.3, z: b * 1.1, parent: g })); }
      const l = x.label(name, { y: 2.9, size: 0.4, parent: g });
      const line = x.line([[0, 1.2, 0], [px, 1.2, pz]], 0xff3d8b, { dashed: true });
      x.setOpacity(line, 0);
      prods.push({ g, l, line, name });
    });
    x.caption("🔩 One little bolt, three products. Which ones break if we run out of bolts? Ask the BOM <b>where it's used</b>.");
    x.btn("🔍 Where used?", async () => {
      for (const p of prods) { x.fade(p.line, 1, 0.3); await x.move(p.g, { y: 0.6 }, 0.25, { ease: "out" }); await x.move(p.g, { y: 0 }, 0.25); }
      x.caption("A <b>where-used</b> query reads the BOM backwards: from a part <b>up</b> to every product that contains it. Bike, scooter, wagon all use PN 100-005.");
    }, "pink");
    x.btn("⚠️ Supplier late!", async () => {
      x.setColor(bolt.children[0], C.red); x.setColor(bolt.children[1], C.red);
      prods.forEach((p) => p.l.setText(p.name + "\n😟 can't finish"));
      await x.anim(0.6, (k) => (bolt.rotation.z = Math.sin(k * 20) * 0.15 * (1 - k)));
      x.caption("The bolt supplier is late. Because we did a where-used check, we know <b>all three</b> lines are at risk before anyone is surprised.");
    }, "red");
    x.btn("🔁 Substitute", async () => {
      x.setColor(bolt.children[0], C.green); x.setColor(bolt.children[1], C.green);
      bl.setText("M5 bolt (alt)\nPN 100-005-B");
      prods.forEach((p) => p.l.setText(p.name + "\n🙂 ok"));
      await x.spin(bolt, { y: bolt.rotation.y + Math.PI * 2 }, 0.8);
      x.caption("An approved <b>substitute part</b> from a second supplier saves the day. Good BOMs list alternates ahead of time.");
    }, "green");
  });

  /* ---------- CH6: same lamp, four BOM views ---------- */
  R("views", (x) => {
    x.fit = 9.5;
    x.cam(0, 4.5, 13, 1.8);
    x.floor(5.8, C.cream);
    const L = {};
    L.base = x.cyl(1, 1.15, 0.3, C.blue, { y: 0.15 });
    L.arm1 = x.cyl(0.1, 0.1, 2, C.steel, { y: 1.3, x: -0.2, rz: 0.25 });
    L.arm2 = x.cyl(0.1, 0.1, 1.8, C.steel, { y: 2.85, x: 0.25, rz: -0.6 });
    L.shade = x.cone(0.85, 1, C.pink, { y: 3.5, x: 1.35, rz: -2.4 });
    L.bulb = x.ball(0.32, C.yellow, { y: 3.05, x: 1.7 });
    L.sw = x.box(0.35, 0.18, 0.25, C.orange, { y: 0.39, x: 0.5, z: 0.4 });
    L.cord = x.tube([[-1, 0.15, 0], [-1.8, 0.1, 0.6], [-2.6, 0.1, -0.2], [-3.4, 0.1, 0.4]], 0.06, C.dark);
    const mfg = {};
    mfg.box = x.box(4.2, 4.4, 2.8, C.wood, { y: 2.2, opacity: 0.18 });
    mfg.manual = x.box(1.2, 0.05, 1.6, C.white, { x: -2.9, y: 0.06, z: 1.8, ry: 0.3 });
    mfg.screws = x.group({ x: 2.7, z: 1.8 });
    for (let k = 0; k < 3; k++) x.cyl(0.07, 0.07, 0.4, C.steel, { x: k * 0.3, y: 0.2, parent: mfg.screws });
    mfg.glue = x.cyl(0.2, 0.25, 0.7, C.lime, { x: 3.4, y: 0.35, z: 0.6 });
    mfg.label = x.box(0.6, 0.4, 0.04, C.white, { x: -1.3, y: 1.2, z: 1.43 });
    const sales = {};
    sales.gift = x.box(1.2, 1, 1.2, C.purple, { x: -3.3, y: 0.5, z: 1.4 });
    sales.ribbon = x.box(1.24, 0.2, 0.25, C.yellow, { x: -3.3, y: 1.0, z: 1.4 });
    sales.bulb2 = x.ball(0.3, C.yellow, { x: -3.3, y: 1.4, z: 1.4 });
    const tag = x.label("", { y: 5.4, size: 0.46 });
    const all = [...Object.values(L), ...Object.values(mfg), ...Object.values(sales)];
    const setVis = (list, dim = []) => Promise.all(all.map((o) => x.fade(o, list.includes(o) ? (o === mfg.box ? 0.18 : 1) : dim.includes(o) ? 0.15 : 0, 0.35)));
    const lamp = Object.values(L);
    async function view(kind) {
      if (kind === "e") { await setVis(lamp); tag.setText("📐 EBOM: how it's DESIGNED"); x.caption("The <b>engineering BOM</b> lists the lamp exactly as designed in CAD: base, arm, shade, bulb, switch, cord."); }
      if (kind === "m") { await setVis([...lamp, ...Object.values(mfg)]); tag.setText("🏭 MBOM: how it's BUILT"); x.caption("The <b>manufacturing BOM</b> adds what the factory needs: screws, glue, the box, the label, the manual. Nobody draws glue in CAD!"); }
      if (kind === "s") { await setVis([L.bulb, L.shade, L.sw], lamp); tag.setText("🔧 Service BOM: what gets REPLACED"); x.caption("The <b>service BOM</b> only lists the spare parts a repair shop stocks: bulb, shade, switch."); }
      if (kind === "c") { await setVis([...lamp, ...Object.values(sales)]); tag.setText("🛒 Sales BOM: what the customer BUYS"); x.caption("The <b>sales BOM</b> is what's on the price tag: the lamp plus a spare bulb in a gift bundle. One order line, many items."); }
    }
    view("e");
    x.btn("📐 EBOM", () => view("e"), "blue");
    x.btn("🏭 MBOM", () => view("m"), "orange");
    x.btn("🔧 Service", () => view("s"), "green");
    x.btn("🛒 Sales", () => view("c"), "purple");
  });

  /* ---------- CH7: configurable (150%) BOM ---------- */
  R("config", (x) => {
    x.fit = 9.5;
    x.cam(0, 4.6, 12.5, 1.2);
    x.floor(5.2, C.cream);
    const colors = [[C.red, "RED"], [C.blue, "BLUE"], [C.yellow, "YELLOW"]];
    let ci = 0, sport = false, roof = false, spoiler = false, ghost = false;
    const body = x.box(4.2, 0.9, 1.9, C.red, { y: 1.0 });
    const cabin = x.box(2.3, 0.8, 1.7, C.red, { y: 1.85, x: -0.2 });
    const glass = x.box(2.34, 0.5, 1.74, C.sky, { y: 1.9, x: -0.2, opacity: 0.8, outline: false });
    const wheels = [], sports = [];
    [[-1.4, 1], [1.4, 1], [-1.4, -1], [1.4, -1]].forEach(([a, b]) => {
      wheels.push(x.cyl(0.5, 0.5, 0.35, C.dark, { x: a, y: 0.5, z: b, rx: Math.PI / 2 }));
      const s = x.group({ x: a, y: 0.5, z: b * 1.02 });
      x.cyl(0.55, 0.55, 0.38, C.dark, { rx: Math.PI / 2, parent: s });
      x.torus(0.3, 0.07, C.gold, { z: b * 0.2, parent: s });
      x.setOpacity(s, 0);
      sports.push(s);
    });
    const sun = x.box(1.2, 0.08, 1.2, C.sky, { y: 2.3, x: -0.2 });
    const wing = x.group({ x: 2.0, y: 1.7 });
    x.box(0.6, 0.08, 1.9, C.dark, { parent: wing }); x.box(0.1, 0.3, 0.1, C.dark, { y: -0.2, z: 0.6, parent: wing }); x.box(0.1, 0.3, 0.1, C.dark, { y: -0.2, z: -0.6, parent: wing });
    x.setOpacity(sun, 0); x.setOpacity(wing, 0);
    const tag = x.label("", { y: 4.4, size: 0.42 });
    function bomText() {
      if (ghost) return "150% BOM: body ×{RED|BLUE|YELLOW}\nwheel ×4 {STD|SPORT} · sunroof? · spoiler?";
      return `Body-${colors[ci][1]} · ${sport ? "Sport" : "Std"} wheel ×4` + (roof ? " · Sunroof" : "") + (spoiler ? " · Spoiler" : "");
    }
    async function apply() {
      [body, cabin].forEach((o) => x.setColor(o, colors[ci][0]));
      await Promise.all([
        ...wheels.map((w) => x.fade(w, ghost ? 0.35 : sport ? 0 : 1, 0.3)),
        ...sports.map((s) => x.fade(s, ghost ? 0.35 : sport ? 1 : 0, 0.3)),
        x.fade(sun, ghost ? 0.4 : roof ? 1 : 0, 0.3),
        x.fade(wing, ghost ? 0.4 : spoiler ? 1 : 0, 0.3),
      ]);
      tag.setText(bomText());
    }
    apply();
    x.caption("🚗 Build your own car! Every combination is a different <b>100% BOM</b>, picked out of one big <b>150% BOM</b>.");
    const pick = (fn, msg) => async () => { ghost = false; fn(); await apply(); x.caption(msg()); };
    x.btn("🎨 Colour", pick(() => (ci = (ci + 1) % 3), () => `Colour option → the BOM swaps in <b>Body-${colors[ci][1]}</b>. Same car, different part number.`), "pink");
    x.btn("🛞 Wheels", pick(() => (sport = !sport), () => sport ? "Sport wheels chosen: 4 × <b>Wheel-SPORT</b> replace 4 × Wheel-STD." : "Back to standard wheels."), "orange");
    x.btn("☀️ Sunroof", pick(() => (roof = !roof), () => roof ? "Sunroof adds a glass panel <b>and</b> a rule: it needs the stronger roof frame." : "No sunroof."), "teal");
    x.btn("🪽 Spoiler", pick(() => (spoiler = !spoiler), () => spoiler ? "Spoiler added. A rule could say: <b>spoiler only with sport wheels</b>." : "No spoiler."), "lime");
    x.btn("👻 150% BOM", async () => { ghost = true; await apply(); x.caption("The <b>150% BOM</b> holds every option at once (ghosted). Choices + rules pick the real 100% BOM for each order."); }, "purple");
  });

  /* ---------- CH8: engineering change ---------- */
  R("change", (x) => {
    x.fit = 11.5;
    x.cam(0, 5, 14.5, 1.4);
    x.floor(6.8, C.cream);
    function gear(color, teeth, thick) {
      const g = x.group({ x: -3.6, y: 1.4 });
      x.cyl(1, 1, thick, color, { rx: Math.PI / 2, parent: g, seg: 32 });
      for (let i = 0; i < teeth; i++) {
        const a = (i / teeth) * Math.PI * 2;
        x.box(0.3, 0.35, thick, color, { x: Math.cos(a) * 1.1, y: Math.sin(a) * 1.1, rz: a, parent: g });
      }
      x.cyl(0.25, 0.25, thick + 0.05, C.white, { rx: Math.PI / 2, parent: g });
      return g;
    }
    const gA = gear(C.orange, 10, 0.35);
    const gB = gear(C.green, 12, 0.6);
    x.setOpacity(gB, 0);
    const gl = x.label("Gear · Rev A", { x: -3.6, y: 3.2, size: 0.42 });
    // change board: three little people
    const board = x.group({ x: 2.6 });
    [-0.9, 0, 0.9].forEach((dx, i) => {
      x.cyl(0.3, 0.38, 1, [C.blue, C.purple, C.pink][i], { x: dx, y: 0.5, parent: board });
      x.ball(0.3, C.peach, { x: dx, y: 1.3, parent: board });
    });
    x.box(3.2, 0.9, 1, C.wood, { y: 0.45, z: 0.9, parent: board });
    x.label("Change board", { y: 2.3, size: 0.38, parent: board });
    const paper = x.box(0.7, 0.04, 0.9, C.white, { x: -3.6, y: 0.1, z: 1.8 });
    const pl = x.label("ECR", { x: -3.6, y: 0.6, z: 1.8, size: 0.36 });
    x.setOpacity(paper, 0); x.setOpacity(pl, 0);
    const stamp = x.group({ x: 2.6, y: 4, z: 0.9 });
    x.cyl(0.3, 0.3, 0.5, C.red, { parent: stamp }); x.cyl(0.08, 0.08, 0.6, C.wood, { y: 0.5, parent: stamp });
    x.setOpacity(stamp, 0);
    let step = 0;
    x.caption("⚙️ Our gear keeps cracking. How do you change a part without chaos? With a <b>controlled engineering change</b>.");
    x.btn("😟 Problem", async () => {
      step = 1;
      await x.anim(0.8, (k) => (gA.rotation.z = Math.sin(k * 30) * 0.1 * (1 - k)));
      x.setColor(gA.children[0], C.red);
      x.caption("Customers report cracked gears. Someone has an idea: make it <b>thicker</b> with <b>12 teeth</b>.");
    }, "red");
    x.btn("📝 Raise ECR", async () => {
      x.fade(paper, 1, 0.2); x.fade(pl, 1, 0.2);
      await Promise.all([x.move(paper, { x: 2.6, y: 1.0, z: 1.2 }, 1, { arc: 2 }), x.move(pl, { x: 2.6, y: 1.5, z: 1.2 }, 1, { arc: 2 })]);
      for (const p of board.children.filter((c) => c.geometry && c.geometry.type === "SphereGeometry")) await x.move(p, { y: 1.45 }, 0.15).then(() => x.move(p, { y: 1.3 }, 0.15));
      step = 2;
      x.caption("An <b>ECR</b> (change <b>request</b>) goes to the change board: what, why, cost, which products are hit (where-used!).");
    }, "orange");
    x.btn("✅ Approve ECO", async () => {
      x.fade(stamp, 1, 0.2);
      await x.move(stamp, { y: 1.3 }, 0.3, { ease: "in" });
      pl.setText("ECO ✅"); pl.setColors("#22c983", "#24213a");
      await x.move(stamp, { y: 4 }, 0.4);
      x.fade(stamp, 0, 0.2);
      step = 3;
      x.caption("Approved! It becomes an <b>ECO</b> (change <b>order</b>): the exact BOM edits, a new <b>revision</b>, and an <b>effective date</b>.");
    }, "blue");
    x.btn("🚀 Release Rev B", async () => {
      await x.fade(gA, 0, 0.4);
      await x.fade(gB, 1, 0.4);
      gl.setText("Gear · Rev B\neffective 2027-01-01");
      await x.spin(gB, { z: Math.PI * 2 }, 1.2);
      x.caption("<b>Rev B</b> is released. Old Rev A stock is used up first, then the BOM switches on the effective date. Everyone (ERP, factory, suppliers) gets an <b>ECN</b> notice.");
    }, "green");
    x.btn("↩︎", async () => { x.setColor(gA.children[0], C.orange); gB.rotation.z = 0; x.setOpacity(gB, 0); x.setOpacity(gA, 1); x.setOpacity(paper, 0); x.setOpacity(pl, 0); pl.setText("ECR"); pl.setColors("#fffaf0", "#24213a"); paper.position.set(-3.6, 0.1, 1.8); pl.position.set(-3.6, 0.6, 1.8); gl.setText("Gear · Rev A"); x.caption("Reset."); }, "ghost");
  });

  /* ---------- CH9: MRP and the factory ---------- */
  R("mrp", (x) => {
    x.fit = 15.5;
    x.cam(0, 7, 13.5, 0.8);
    x.sway = 0.08;
    x.box(15, 0.3, 9, x.isDark() ? 0x34305a : C.cream, { y: -0.15 });
    // MRP computer
    const pc = x.group({ x: -4.5, z: -2 });
    x.box(1.8, 1.3, 0.25, C.dark, { y: 1.6, parent: pc });
    x.box(1.5, 1.0, 0.05, C.sky, { y: 1.6, z: 0.14, parent: pc, outline: false });
    x.box(0.3, 0.8, 0.3, C.dark, { y: 0.5, parent: pc });
    x.label("🧠 MRP", { y: 2.75, size: 0.4, parent: pc });
    // warehouse shelf
    const shelf = x.group({ x: 3.6, z: -2.4 });
    x.box(3.6, 0.15, 1.2, C.wood, { y: 0.1, parent: shelf }); x.box(3.6, 0.15, 1.2, C.wood, { y: 1.4, parent: shelf });
    x.box(0.15, 2.8, 1.2, C.wood, { x: -1.8, y: 1.4, parent: shelf }); x.box(0.15, 2.8, 1.2, C.wood, { x: 1.8, y: 1.4, parent: shelf });
    x.label("🏬 Stock", { y: 3.2, size: 0.4, parent: shelf });
    const stock = [];
    for (let i = 0; i < 4; i++) stock.push(x.box(0.6, 0.5, 0.6, C.orange, { x: -1.2 + i * 0.8, y: 0.45, parent: shelf }));
    // conveyor
    const belt = x.box(10, 0.4, 1.4, C.dark, { y: 0.4, z: 2.4 });
    x.label("🏭 Assembly line", { x: -4.2, y: 1.4, z: 2.4, size: 0.38 });
    const order = x.group({ x: -7.5, y: 3, z: 0 });
    x.box(1, 0.7, 0.05, C.white, { parent: order });
    const ol = x.label("5 🚲", { z: 0.1, size: 0.36, parent: order, bg: "none" });
    x.setOpacity(order, 0);
    const info = x.label("", { x: 0.5, y: 3.4, z: 0.5, size: 0.36 });
    x.setOpacity(info, 0);
    let crates = [], bikes = [];
    x.caption("🏭 A tiny factory. Watch how the BOM turns <b>“5 bikes, please”</b> into a shopping list and a build plan.");
    x.btn("📦 Order 5 bikes", async () => {
      x.fade(order, 1, 0.2);
      await x.move(order, { x: -4.5, y: 1.6, z: -1.7 }, 1, { arc: 1 });
      x.fade(order, 0, 0.2);
      x.caption("A customer order arrives: <b>demand = 5 bikes</b>. MRP (Material Requirements Planning) wakes up.");
    }, "pink");
    x.btn("🧠 Run MRP", async () => {
      info.setText("Need 10 wheels = 5 bikes × 2\nIn stock 4 → buy 6\nOrder by Mon (lead time 3 days)");
      await x.fade(info, 1, 0.3);
      // trucks bring crates
      const truck = x.group({ x: 9, z: 0.2 });
      x.box(1.8, 1.1, 1.1, C.blue, { y: 0.85, parent: truck }); x.box(0.8, 0.8, 1.1, C.yellow, { x: -1.3, y: 0.7, parent: truck });
      [-1.2, 0.4].forEach((a) => { smallWheel(x, 0.25, { x: a, y: 0.28, z: 0.6, parent: truck }); smallWheel(x, 0.25, { x: a, y: 0.28, z: -0.6, parent: truck }); });
      await x.move(truck, { x: 3.6 }, 1.2, { ease: "out" });
      for (let i = 0; i < 6; i++) {
        const c = x.box(0.6, 0.5, 0.6, C.lime, { x: 3.6, y: 1.2, z: 0.2 });
        crates.push(c);
        await x.move(c, { x: 1.8 + (i % 3) * 0.8, y: 1.8, z: -2.4 }, 0.35, { arc: 0.6 });
      }
      await x.move(truck, { x: 14 }, 0.9, { ease: "in" });
      x.setOpacity(truck, 0);
      x.caption("MRP <b>explodes</b> the BOM (5 bikes → 10 wheels), subtracts stock, and plans purchases early enough for the <b>lead time</b>. The truck brings the missing 6.");
    }, "orange");
    x.btn("🔧 Build", async () => {
      const parts = [...stock, ...crates];
      for (let i = 0; i < 5; i++) {
        const b = x.group({ x: -4.6, y: 0.62, z: 2.4 });
        const p1 = parts[i * 2], p2 = parts[i * 2 + 1];
        if (p1) x.fade(p1, 0, 0.2); if (p2) x.fade(p2, 0, 0.2);
        smallWheel(x, 0.32, { x: -0.38, y: 0.32, parent: b }); smallWheel(x, 0.32, { x: 0.38, y: 0.32, parent: b });
        x.box(0.8, 0.08, 0.08, C.pink, { y: 0.55, parent: b });
        b.scale.setScalar(0.01);
        await x.scaleTo(b, 1.7, 0.25);
        x.move(b, { x: 4.2 - i * 1.7 }, 1.2, { ease: "out" });
        bikes.push(b);
        await x.wait(260);
      }
      x.caption("Kits of parts go to the line (<b>kitting</b>), bikes roll off, and the system <b>backflushes</b>: it subtracts the used parts from stock automatically, using the BOM.");
    }, "green");
  });
})();
