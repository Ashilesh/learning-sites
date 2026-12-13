/* =========================================================
   3D scenes (5/5): chapters added later — try-it, sizing
   Shared builders (Kit.*) are in scenes-1.js, mascots in scenes-3.js.
   ========================================================= */
(function () {
  const C = Kit.C;
  const R = Kit.register;
  const INK = 0x24213a;

  /* ================= try-it: the container harbour ================= */
  R("try-it", (x) => {
    x.cam(0, 7.4, 12.6, 0.9);
    x.fit = 13.4;
    Kit.ground(x, 13, 7.4, { color: 0xd8cfc0 });
    x.box(13, 0.04, 1.1, 0x6b6880, { y: 0.02, z: 0.75, outline: false });
    for (let i = 0; i < 9; i++) x.box(0.7, 0.05, 0.09, 0xfffaf0, { x: -5.6 + i * 1.4, y: 0.03, z: 0.75, outline: false });
    // the laptop
    const lap = x.group({ x: 0, y: 0, z: 2.9 }); lap.scale.setScalar(0.85);
    x.box(2.6, 0.14, 1.3, C.steel, { parent: lap, y: 0.1 });
    x.box(2.2, 0.03, 0.6, INK, { parent: lap, y: 0.19, z: -0.1, outline: false });
    const scr = x.group({ parent: lap, y: 0.16, z: -0.65, rx: -0.22 });
    x.box(2.6, 1.35, 0.1, C.steel, { parent: scr, y: 0.68 }); x.box(2.35, 1.1, 0.04, 0x1d2240, { parent: scr, y: 0.7, z: 0.06, outline: false });
    const line = x.label("$ docker compose up", { parent: scr, y: 0.72, z: 0.12, size: 0.27, bg: "none", fg: "#8ff0b4" });
    const D = [
      { n: "🐘 postgres:19", port: "5432", c: C.blue, vol: "pgdata", make: (g) => Kit.elephant(x, { parent: g, s: 0.62 }) },
      { n: "🍃 mongo:9", port: "27017", c: C.green, vol: "mongodata", make: (g) => { const d = Kit.db(x, { parent: g, r: 0.6, h: 0.36, color: C.green, color2: 0x9af0b8 }); const l = x.ball(0.24, C.lime, { parent: g, x: 0.14, y: 1.5 }); l.scale.set(0.7, 1.5, 0.35); l.rotation.z = -0.5; return d; } },
      { n: "🚀 aerospike:8.2", port: "3000", c: C.red, make: (g) => Kit.rocket(x, { parent: g, y: 0.35, s: 1 }) },
      { n: "🐙 scylla:2026.1", port: "9042", c: C.purple, make: (g) => Kit.octopus(x, { parent: g, y: -0.2, s: 0.62 }) },
    ];
    D.forEach((d, i) => {
      d.x = -4.65 + i * 3.1; d.on = false; d.rows = 0;
      d.pad = x.box(2.3, 0.06, 1.9, 0xffe9b8, { x: d.x, y: 0.03, z: -1.9 });
      d.g = x.group({ x: d.x, y: 0, z: -1.9 });
      d.base = x.box(2, 0.16, 1.5, d.c, { parent: d.g, y: 0.14 });
      [-1, 1].forEach((s) => x.box(0.1, 1.5, 1.5, d.c, { parent: d.g, x: s * 0.97, y: 0.95 }));
      x.box(2, 1.5, 0.1, d.c, { parent: d.g, y: 0.95, z: -0.72 });
      d.door = x.box(1.9, 1.5, 0.1, d.c, { parent: d.g, y: 0.95, z: 0.74 });
      d.lid = x.box(2.1, 0.1, 1.6, d.c, { parent: d.g, y: 1.75 });
      d.pet = x.group({ parent: d.g, y: 0.24 }); d.make(d.pet); d.pet.visible = false;
      d.tag = x.label(d.n, { parent: d.g, y: 2.65, size: 0.32, bg: "#fffaf0" });
      d.port_ = x.label("🚪 " + d.port, { parent: d.g, y: 0.14, z: 0.95, size: 0.25, bg: "#fff6c9" }); d.port_.visible = false;
      d.g.visible = false;
      if (d.vol) { d.box = x.box(1.5, 0.42, 0.6, 0xd9a86a, { x: d.x, y: 0.21, z: -0.15 }); x.box(0.4, 0.07, 0.07, INK, { x: d.x, y: 0.22, z: 0.18, outline: false }); d.vl = x.label("🗄️ empty", { x: d.x, y: 0.62, z: 0.1, size: 0.26, bg: "#ffe3c2" }); }
    });
    const paint = (d) => { if (d.vl) d.vl.setText(d.rows ? `🗄️ ${d.rows} rows` : "🗄️ empty"); };
    const up = async (d) => {
      line.setText("$ up " + d.n.split(" ")[1].split(":")[0]);
      d.g.visible = true; d.on = true; d.g.position.y = 6.5; d.door.visible = d.lid.visible = true; d.pet.visible = false;
      const rope = x.box(0.05, 5, 0.05, INK, { parent: d.g, y: 4.3, outline: false });
      await x.move(d.g, { y: 0 }, 0.9); Kit.kill(rope); await Kit.shake(x, d.g, 0.05);
      await x.move(d.lid, { y: 3.2 }, 0.3); d.lid.visible = false; d.lid.position.y = 1.75; d.door.visible = false;
      d.pet.visible = true; await Kit.pop(x, d.pet); d.port_.visible = true;
    };
    const down = async () => { const on = D.filter((d) => d.on); await Promise.all(on.map(async (d, i) => { await x.wait(i * 120); d.port_.visible = false; await x.scaleTo(d.pet, 0.01, 0.2); d.pet.visible = false; d.pet.scale.setScalar(1); await x.move(d.g, { y: 7 }, 0.7, { ease: "in" }); d.g.visible = false; d.on = false; if (!d.vol) d.rows = 0; })); };
    x.caption("🍱 Each container is a lunchbox with a whole database inside. Start one!");
    x.btn("▶️ Up", async () => {
      const d = D.find((q) => !q.on);
      if (!d) { x.caption("🎉 All four are running. Ask them something, or tidy up."); return; }
      x.caption(`🏗️ <code>docker compose up -d</code>: here comes <b>${d.n}</b>…`); await up(d);
      x.caption(`✅ <b>${d.n}</b> is listening at door <b>${d.port}</b>.` + (d.vol ? (d.rows ? ` And look: its drawer still has <b>${d.rows} rows</b>!` : " The wooden drawer in front is its <b>volume</b>.") : " It has no drawer, so its data lives only as long as the box."));
    }, "green");
    x.btn("💬 Save & ask", async () => {
      const on = D.filter((d) => d.on);
      if (!on.length) { line.setText("connection refused"); x.caption("🚪 <b>connection refused</b>: nobody is home! Press ▶️ Up first."); await Kit.shake(x, lap, 0.08); return; }
      line.setText("INSERT … SELECT …"); x.caption("💬 Your program talks to each one through its <b>driver</b>, at host : port.");
      await Promise.all(on.map(async (d, i) => { await x.wait(i * 150); await Kit.send(x, "INSERT", [0, 1.6, 2.2], [d.x, 1.3, -1], 0.6, { size: 0.28 }); await Kit.hop(x, d.pet, 0.3); d.rows += 3; if (d.vol) { await Kit.flyKill(x, C.orange, [d.x, 1, -1], [d.x, 0.5, -0.15], 0.3, 0.3, 0.12); paint(d); } await Kit.send(x, `✅ ${d.rows} rows`, [d.x, 1.3, -1], [0, 1.6, 2.2], 0.6, { size: 0.28, bg: "#c9f7d8" }); }));
    }, "orange");
    x.btn("🧹 down", async () => {
      if (!D.some((d) => d.on)) { x.caption("Nothing is running."); return; }
      line.setText("$ docker compose down"); await down();
      x.caption("🧹 The boxes are gone, but the <b>drawers stayed</b>. Press ▶️ Up again: Postgres and MongoDB remember everything.");
    }, "teal");
    x.btn("🔥 down -v", async () => {
      line.setText("$ … down -v 🔥"); await down();
      await Promise.all(D.filter((d) => d.vol).map(async (d) => { await Promise.all(Array.from({ length: d.rows ? 5 : 0 }, () => Kit.flyKill(x, C.orange, [d.x, 0.5, -0.1], [d.x + x.rnd(-1.4, 1.4), 2.6, x.rnd(-1, 1)], 0.5, 0.8, 0.1))); d.rows = 0; paint(d); await Kit.shake(x, d.box, 0.08); }));
      x.caption("🔥 <code>-v</code> empties the drawers as well. Data gone, <b>no undo</b>. Good for a fresh start, awful by accident.");
    }, "red");
  });

  /* ================= sizing: the nut shed ================= */
  R("sizing", (x) => {
    x.cam(0, 6, 13, 1.5);
    x.fit = 13;
    Kit.ground(x, 12.8, 6.4, { color: 0xd9f2b0 });
    const UNIT = ["10 GB", "100 GB", "1 TB"], PEOPLE = ["100,000", "1 million", "10 million"], COL = { data: C.orange, idx: C.blue, free: C.mint };
    const st = { ten: 0, idx: 0, sheds: 1, free: false };
    const sheds = [-4.1, 0, 4.1].map((sx, i) => {
      const g = x.group({ x: sx, z: -1 });
      x.box(3.3, 0.16, 2.1, 0xb98350, { parent: g, y: 0.08 });
      [[-1.55, -0.95], [1.55, -0.95], [-1.55, 0.95], [1.55, 0.95]].forEach(([a, b]) => x.box(0.12, 3.1, 0.12, 0x8a5a3b, { parent: g, x: a, y: 1.65, z: b }));
      const roof = x.mesh(new x.T.ConeGeometry(2.55, 0.95, 4), [C.red, C.teal, C.purple][i], { parent: g, y: 3.65, ry: Math.PI / 4 }); roof.scale.z = 0.72;
      x.label(["📦 the original", "👯 copy 2", "👯 copy 3"][i], { parent: g, y: 4.45, size: 0.32, bg: ["#ffd9b0", "#b8f1ec", "#e4d4ff"][i] });
      g.visible = i === 0;
      return { g, crates: [], sx };
    });
    const sign = x.label("", { x: 0, y: 0.75, z: 2.1, size: 0.46, bg: "#fff6c9" });
    const hz = Kit.hazel(x, { x: -4.6, z: 1.9, ry: 0.4 });
    const spot = (n) => ({ x: -0.98 + (n % 3) * 0.98, y: 0.55 + Math.floor(n / 3) * 0.82, z: 0.1 });
    const kinds = () => [...Array(4).fill("data"), ...Array(st.idx).fill("idx"), ...Array(st.free ? 2 : 0).fill("free")];
    const crate = (s, k, n) => { const p = spot(n), g = x.group({ parent: s.g, ...p }); x.box(0.88, 0.72, 1.2, COL[k], { parent: g, opacity: k === "free" ? 0.45 : undefined }); x.label({ data: "🌰", idx: "🗂️", free: "💨" }[k], { parent: g, z: 0.64, size: 0.4, bg: "none" }); const c = { g, k }; s.crates.push(c); return c; };
    const total = () => { const n = kinds().length * st.sheds * 10 * 10 ** st.ten; return n >= 1000 ? +(n / 1000).toFixed(1) + " TB" : n + " GB"; };
    const paint = () => sign.setText(`🧮 ${total()}   (1 crate = ${UNIT[st.ten]})`);
    const fill = async () => { // bring every shed in line with the plan
      const want = kinds(); const jobs = [];
      sheds.slice(0, st.sheds).forEach((s) => { const same = s.crates.map((c) => c.k).join() === want.slice(0, s.crates.length).join(); if (!same) { s.crates.forEach((c) => Kit.kill(c.g)); s.crates = []; } want.slice(s.crates.length).forEach((k, i) => { const c = crate(s, k, s.crates.length); c.g.scale.setScalar(0.01); jobs.push(x.wait(i * 90).then(() => x.scaleTo(c.g, 1, 0.35))); }); });
      paint(); await Promise.all(jobs); await Kit.hop(x, hz.g, 0.3);
    };
    kinds().forEach((k, n) => crate(sheds[0], k, n)); paint();
    x.caption("🌰 Four crates of facts: 40 GB for 100,000 customers. That's all? Let's see…");
    x.btn("🗂️ + index", async () => { if (st.idx >= 3) { x.caption("🗂️ Three indexes already. Every one costs disk <b>and</b> makes each write slower."); await Kit.shake(x, sheds[0].g, 0.05); return; } st.idx++; x.caption(`🗂️ Index number ${st.idx}: another crate, in <b>every</b> shed.`); await fill(); }, "blue");
    x.btn("👯 + copy", async () => { if (st.sheds >= 3) { x.caption("👯 Three copies: one shed can burn down and nobody goes hungry."); return; } const s = sheds[st.sheds++]; s.g.visible = true; x.caption(`👯 Copy ${st.sheds}. Safety isn't free: everything counts <b>×${st.sheds}</b>.`); await Kit.pop(x, s.g); await fill(); }, "purple");
    x.btn("💨 Free space", async () => { st.free = !st.free; x.caption(st.free ? "💨 A full shed is a broken shed. Leave about <b>30% empty</b> for cleaning up and busy days." : "💨 No spare room. One busy weekend, and the disk is full…"); await fill(); }, "green");
    x.btn("👥 ×10", async () => { st.ten = (st.ten + 1) % 3; x.caption(st.ten ? `👥 <b>${PEOPLE[st.ten]}</b> customers! The sheds look the same, but now each crate is <b>${UNIT[st.ten]}</b>.` : "👥 Back to 100,000 customers."); paint(); await Promise.all(sheds.slice(0, st.sheds).flatMap((s) => s.crates.map((c, i) => x.wait(i * 50).then(() => Kit.hop(x, c.g, 0.18))))); }, "orange");
  });
})();
