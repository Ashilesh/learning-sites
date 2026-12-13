/* =========================================================
   3D scenes (2/4): part 3 (under the hood) and part 4 (growing big)
   Builders (Kit.ground, Kit.animal, Kit.db, Kit.row, …) live at the top of scenes-1.js.
   Note: tweens only run once the scene is mounted, so set start positions directly.
   ========================================================= */
(function () {
  const C = Kit.C;
  const R = Kit.register;
  const INK = 0x24213a;

  /* ================= storage: counter & cellar ================= */
  R("storage", (x) => {
    x.cam(0, 5, 12, 1.2);
    x.fit = 12.6;
    Kit.ground(x, 11.6, 5.6);
    const cnt = x.group({ x: -1.6 });
    x.box(4.4, 0.9, 1.5, C.wood, { parent: cnt, y: 0.45 });
    x.box(4.6, 0.12, 1.7, C.cream, { parent: cnt, y: 0.96 });
    x.label("🧠 RAM counter (3 places)", { x: -1.6, y: 2.75, z: 0, size: 0.36, bg: "#e4d4ff" });
    const disk = Kit.db(x, { x: 4.2, z: -0.5, r: 1.1, h: 0.55, color: C.blue, color2: 0x9cc4ff, label: "💽 disk" });
    const hz = Kit.hazel(x, { x: -5, z: 0.6, s: 1.1, ry: 0.9 });
    const slots = [null, null, null];
    let clock = 0, hits = 0, all = 0, last = 0;
    const PCOL = [C.pink, C.yellow, C.lime, C.teal, C.orange, C.peach, C.mint];
    const get = async (n) => {
      all++;
      let i = slots.findIndex((s) => s && s.n === n);
      if (i >= 0) {
        hits++;
        x.caption(`⚡ Page ${n} is on the counter: a <b>hit</b>. 100 nanoseconds. (${hits} of ${all} from RAM)`);
        await Kit.hop(x, slots[i].b.g, 0.5);
        slots[i].t = ++clock;
        return;
      }
      i = slots.indexOf(null);
      if (i < 0) {
        i = slots.reduce((m, s, k) => (s.t < slots[m].t ? k : m), 0);
        x.caption(`📤 Page ${n} isn't here, and the counter is full. Page ${slots[i].n} rested longest, so it goes.`);
        const old = slots[i].b.g;
        await x.move(old, { x: 4.2, y: 2.4, z: 0 }, 0.5, { arc: 0.8 }); Kit.kill(old);
      } else x.caption(`🐢 Page ${n} isn't on the counter: a <b>miss</b>. Down to the cellar…`);
      await disk.wobble();
      const b = Kit.blk(x, "page " + n, PCOL[n % 7], [4.2, 2.2, 0.2], [1.1, 0.95, 0.25], { ls: 0.28 });
      await x.move(b.g, { x: -3 + i * 1.4, y: 1.52, z: 0.1 }, 1.1, { arc: 1 });
      slots[i] = { n, b, t: ++clock };
    };
    x.caption("Databases read whole <b>pages</b> (8 KB), never single rows. Pages in use stay on the RAM counter.");
    x.btn("📄 Ask for a page", async () => { let n; do n = 1 + Math.floor(Math.random() * 6); while (n === last); last = n; await get(n); }, "orange");
    x.btn("⭐ Same page ×3", async () => { const n = slots.find((s) => s) ? slots.filter(Boolean).sort((a, b) => b.t - a.t)[0].n : 2; for (let i = 0; i < 3; i++) await get(n); }, "green");
    x.btn("🔌 Restart", async () => { x.caption("🔌 RAM forgets everything. The first questions after a restart are slow: a <b>cold cache</b>."); for (let i = 0; i < 3; i++) if (slots[i]) { const g = slots[i].b.g; slots[i] = null; x.scaleTo(g, 0.01, 0.3).then(() => Kit.kill(g)); } hits = all = 0; await x.wait(400); }, "purple");
  });

  /* ================= indexes: race ================= */
  R("indexes", (x) => {
    x.cam(0, 7.6, 12, 0.7);
    x.fit = 13;
    Kit.ground(x, 12, 6.4);
    const N = 14;
    const lane = (z, c) => { const a = []; for (let i = 0; i < N; i++) a.push(x.box(0.6, 0.62, 0.5, c, { x: -4.4 + i * 0.7, y: 0.33, z: z - 0.75 })); return a; };
    const top = lane(-1, 0xfffaf0), bot = lane(1.9, 0xfffaf0);
    x.label("📖 read every page", { x: -3, y: 1.75, z: -2.1, size: 0.32, bg: "#ffc9cf" });
    x.label("🗂️ use the index", { x: -3, y: 1.45, z: 1, size: 0.32, bg: "#c9f7d8" });
    const tt = Kit.animal(x, "tortoise", { x: -5.4, z: -0.9, ry: 1.4, s: 0.9 });
    const ff = Kit.animal(x, "fox", { x: -5.4, z: 2, ry: 1.4, s: 0.9 });
    const idx = Kit.blk(x, "A…Z", C.yellow, [-4.9, 0.6, 1.1], [0.7, 0.9, 0.3], { ls: 0.3 });
    let target = 11;
    const reset = () => { [...top, ...bot].forEach((b) => x.setColor(b, 0xfffaf0)); tt.g.position.x = ff.g.position.x = -5.4; };
    const race = async (t) => {
      reset(); target = t;
      x.setColor(top[t], C.orange); x.setColor(bot[t], C.orange);
      x.caption("🏁 Both look for the orange page. Ready, steady…");
      await x.wait(600);
      let reads = 0;
      const slow = (async () => { for (let i = 0; i <= t; i++) { await x.move(tt.g, { x: -4.4 + i * 0.7 }, 0.28, { ease: "lin" }); if (i < t) x.setColor(top[i], 0xd9d3e6); reads++; } await Kit.say(x, tt.g, `${reads} pages`, 500); })();
      const fast = (async () => { await Kit.hop(x, idx.g, 0.3); await x.move(ff.g, { x: -4.4 + t * 0.7 }, 0.55, { arc: 1.3 }); await Kit.say(x, ff.g, "got it! 🎉", 1100); })();
      await Promise.all([slow, fast]);
      x.caption(`🦊 Index: 3 little look-ups, then <b>1 page</b>. 🐢 Scan: <b>${reads}</b> pages. With 10 million rows that's milliseconds against seconds.`);
    };
    x.caption("Where is “Fern”? One reads the whole book, the other looks in the <b>index</b> at the back.");
    x.btn("🏁 Race!", () => race(6 + Math.floor(Math.random() * 8)), "orange");
    x.btn("➕ Add a row", async () => {
      x.caption("✍️ The price of an index: every insert must write <b>twice</b>, into the table and into the index.");
      await Promise.all([Kit.send(x, "new row", [0, 4, 1], [4.4, 1, 1.2], 0.7), Kit.send(x, "new entry", [0, 4, 1], [-4.9, 1.3, 1.2], 0.9, { bg: "#ffe08a" })]);
      await Kit.hop(x, idx.g, 0.3);
    }, "blue");
    x.btn("🌾 Want 80% of rows", async () => {
      reset(); bot.forEach((b, i) => i % 5 && x.setColor(b, C.orange));
      x.caption("🌾 You want nearly everything? Jumping back and forth 11 times…");
      for (let i = 0; i < N; i += 2) await x.move(ff.g, { x: -4.4 + ((i * 5) % N) * 0.7 }, 0.2, { arc: 0.5 });
      await Kit.say(x, ff.g, "dizzy 😵", 600);
      x.caption("…is <b>slower</b> than reading straight through. Then the database ignores the index, and it's right!");
    }, "purple");
  });

  /* ================= btree ================= */
  R("btree", (x) => {
    x.cam(0, 6, 13, 1.8);
    x.fit = 13;
    Kit.ground(x, 13, 5);
    const node = (keys, px, py, c, w) => { const g = x.group({ x: px, y: py }); const bs = keys.map((k, i) => { const b = x.box(w, 0.6, 0.6, c, { parent: g, x: (i - (keys.length - 1) / 2) * (w + 0.04) }); const l = x.label(String(k), { parent: g, x: (i - (keys.length - 1) / 2) * (w + 0.04), z: 0.34, size: 0.3, bg: "none" }); return { b, l, c, k }; }); return { g, bs, px, py, keys }; };
    const root = node([40, 70], 0, 4.1, C.red, 0.75);
    const mid = [node([15, 28], -4, 2.4, C.yellow, 0.7), node([50, 60], 0, 2.4, C.yellow, 0.7), node([80, 92], 4, 2.4, C.yellow, 0.7)];
    const lv = [[3, 9], [15, 21], [28, 34], [40, 44], [50, 57], [60, 66], [70, 75], [80, 88], [92, 97]];
    const leaves = lv.map((k, i) => node(k, -5.3 + i * 1.325, 0.45, C.lime, 0.56));
    mid.forEach((m) => x.line([[0, 3.8, 0], [m.px, 2.7, 0]], x.isDark() ? 0xffe9b8 : INK));
    leaves.forEach((l, i) => { const m = mid[Math.floor(i / 3)]; x.line([[m.px, 2.1, 0], [l.px, 0.75, 0]], x.isDark() ? 0xffe9b8 : INK); if (i) x.line([[l.px - 0.8, 0.45, 0], [l.px - 0.52, 0.45, 0]], C.red); });
    const clean = () => [root, ...mid, ...leaves].forEach((n) => n.bs.forEach((b) => x.setColor(b.b, b.c)));
    const bug = x.group({ y: 5.3, z: 0.6 }); x.ball(0.22, C.purple, { parent: bug }); x.ball(0.14, 0xfffaf0, { parent: bug, x: 0.12, y: 0.12, z: 0.14 });
    const path = async (v) => {
      clean(); bug.position.set(0, 5.3, 0.6);
      await x.move(bug, { y: 4.75 }, 0.3);
      const mi = v < 40 ? 0 : v < 70 ? 1 : 2, m = mid[mi];
      x.caption(`🔎 Looking for <b>${v}</b>. Root says: 40 | 70. ${["Smaller than 40: go left.", "Between them: middle.", "70 or more: go right."][mi]}`);
      await x.wait(1000);
      await x.move(bug, { x: m.px, y: 3.05 }, 0.6);
      const ki = v < m.keys[0] ? 0 : v < m.keys[1] ? 1 : 2;
      x.caption(`➡️ Next signpost: ${m.keys[0]} | ${m.keys[1]}. ${["Left branch.", "Middle branch.", "Right branch."][ki]}`);
      await x.wait(800);
      const lf = leaves[mi * 3 + ki];
      await x.move(bug, { x: lf.px, y: 1.1 }, 0.6);
      return mi * 3 + ki;
    };
    const ALL = lv.flat();
    x.caption("A <b>B+tree</b>: signposts on top, sorted leaves below, and the leaves are chained together.");
    x.btn("🔎 Find one", async () => { const v = ALL[Math.floor(Math.random() * ALL.length)]; const i = await path(v); const b = leaves[i].bs.find((b) => b.k === v); x.setColor(b.b, C.orange); x.caption(`🎯 Found ${v} in <b>3 steps</b>. Real nodes hold hundreds of keys, so even a billion rows need only about 4 steps.`); }, "orange");
    x.btn("📏 Range 28–60", async () => {
      const s = await path(28);
      x.caption("📏 Range search: go down <b>once</b>, then just walk along the chain of leaves.");
      for (let i = s; i <= 5; i++) { await x.move(bug, { x: leaves[i].px }, 0.3, { arc: 0.3 }); leaves[i].bs.forEach((b) => b.k >= 28 && b.k <= 60 && x.setColor(b.b, C.orange)); }
    }, "blue");
    x.btn("✂️ Leaf is full", async () => {
      clean();
      const l = leaves[4];
      x.caption("✂️ 53 must go between 50 and 57, but the page is full…");
      const n = Kit.blk(x, "53", C.pink, [l.px, 2, 0.8], [0.56, 0.6, 0.6]);
      await Kit.shake(x, l.g, 0.1);
      await Promise.all([x.move(l.bs[0].b, { x: -0.36, y: 0.12 }, 0.4), x.move(l.bs[1].b, { x: 0.36, y: 0.12 }, 0.4), x.move(l.bs[0].l, { x: -0.36, y: 0.12 }, 0.4), x.move(l.bs[1].l, { x: 0.36, y: 0.12 }, 0.4)]);
      await x.move(n.g, { y: 0.75, z: 0.5 }, 0.4);
      x.caption("…so it <b>splits</b> in two, and the parent gets one more signpost. The tree stays perfectly balanced.");
      await x.wait(1800);
      Kit.kill(n.g);
      l.bs.forEach((b, i) => { [b.b, b.l].forEach((o) => { o.position.x = (i - 0.5) * 0.6; o.position.y = 0; }); });
    }, "pink");
  });

  /* ================= index-types: toolbox ================= */
  R("index-types", (x) => {
    x.cam(0, 5, 12.5, 1.2);
    x.fit = 13;
    Kit.ground(x, 12, 5.8);
    const box = x.group({ z: -1.2 });
    x.box(8, 1.2, 1.4, C.red, { parent: box, y: 0.6 });
    x.box(8.2, 0.2, 1.6, 0xff8a95, { parent: box, y: 1.28 });
    x.mesh(new x.T.TorusGeometry(0.8, 0.1, 8, 20, Math.PI), C.steel, { parent: box, y: 1.36, outline: false });
    const T = [
      ["🌳 B-tree", C.lime, "The hammer. <code>=</code>, <code>&lt;</code>, <code>&gt;</code>, BETWEEN, ORDER BY. When unsure, take this one.", "=  <  >"],
      ["🎯 Hash", C.yellow, "Only “exactly equal”. Can't sort, can't do ranges.", "= only"],
      ["🔤 GIN", C.pink, "Many values in one cell: words in a text, tags, JSONB. Word → list of rows.", "honey → 3, 9"],
      ["🗺️ GiST", C.teal, "Shapes and overlaps: points on a map, time ranges.", "near me?"],
      ["📚 BRIN", C.orange, "A tiny note per 128 pages: “min 1 May, max 3 May”. For huge, naturally ordered tables.", "min…max"],
      ["🧲 HNSW", C.purple, "Nearest neighbours by meaning, for AI vectors.", "≈ similar"],
    ];
    const tools = T.map(([t, c, d, s], i) => {
      const px = -4.6 + i * 1.84;
      const g = x.group({ x: px, y: 0.1, z: 1.2 });
      const m = x.group({ parent: g, y: 0.75 });
      x.cyl(0.55, 0.62, 0.2, 0xfffaf0, { parent: g, y: 0.1 });
      if (i === 0) { x.ball(0.16, c, { parent: m, y: 0.5 }); [-0.35, 0, 0.35].forEach((a) => { x.box(0.26, 0.2, 0.2, c, { parent: m, x: a, y: -0.1 }); x.line([[0, 0.45, 0], [a, 0, 0]], INK, { parent: m }); }); }
      if (i === 1) { x.torus(0.38, 0.08, C.red, { parent: m, y: 0.15 }); x.torus(0.2, 0.07, 0xfffaf0, { parent: m, y: 0.15 }); x.ball(0.08, C.red, { parent: m, y: 0.15 }); }
      if (i === 2) for (let k = 0; k < 3; k++) x.box(0.75 - k * 0.15, 0.16, 0.3, k % 2 ? 0xffc8df : c, { parent: m, y: -0.1 + k * 0.24 });
      if (i === 3) { x.box(0.8, 0.8, 0.06, 0xbff3d0, { parent: m, y: 0.15 }); x.box(0.4, 0.35, 0.1, c, { parent: m, x: -0.1, y: 0.2 }); x.ball(0.07, C.red, { parent: m, x: 0.2, z: 0.1 }); }
      if (i === 4) for (let k = 0; k < 4; k++) x.box(0.5, 0.15, 0.4, k % 2 ? C.peach : c, { parent: m, y: -0.15 + k * 0.18 });
      if (i === 5) { const P = [[-0.3, 0, 0], [0.25, 0.1, 0.1], [0, 0.5, 0], [0.4, 0.5, -0.1], [-0.35, 0.45, 0.1]]; P.forEach((p) => x.ball(0.09, c, { parent: m, x: p[0], y: p[1], z: p[2] })); [[0, 1], [1, 2], [2, 3], [2, 4], [0, 4]].forEach(([a, b]) => x.line([P[a], P[b]], INK, { parent: m })); }
      x.label(t, { parent: g, y: 2, size: 0.32 });
      const o = { g, m, t, d, s };
      x.click(g, () => show(o));
      return o;
    });
    let cur = -1, busy = false;
    async function show(o) {
      if (busy) return; busy = true;
      cur = tools.indexOf(o);
      x.caption(`<b>${o.t}</b>: ${o.d}`);
      const l = x.label(o.s, { parent: o.g, y: 2.6, size: 0.36, bg: "#fff0a0" });
      Kit.pop2(x, l);
      await Promise.all([Kit.hop(x, o.g, 0.5), x.spin(o.m, { y: o.m.rotation.y + Math.PI * 2 }, 0.8)]);
      await x.wait(900); Kit.kill(l);
      busy = false;
    }
    x.caption("One toolbox, many indexes. <b>Tap a tool</b> to see what it's for.");
    x.btn("🧰 Next tool", () => show(tools[(cur + 1) % 6]), "orange");
  });

  /* ================= lsm ================= */
  R("lsm", (x) => {
    x.cam(0, 5.6, 12.5, 1.5);
    x.fit = 13.2;
    Kit.ground(x, 12, 5.8);
    x.box(3.2, 0.16, 1.3, C.yellow, { x: -3.3, y: 2.5, z: 0.4 });
    [[-4.7, -0.1], [-1.9, -0.1], [-4.7, 0.9], [-1.9, 0.9]].forEach(([a, b]) => x.cyl(0.05, 0.05, 2.4, 0x8a5a3b, { x: a, y: 1.2, z: b }));
    x.label("🧠 memtable (RAM, sorted)", { x: -3.3, y: 3.85, z: 0.4, size: 0.32, bg: "#fff0a0" });
    x.label("💽 SSTables (files, never changed)", { x: 2.7, y: 3.85, z: -0.4, size: 0.32, bg: "#cfe0ff" });
    const roll = x.cyl(0.35, 0.35, 1, 0xfffaf0, { x: -5.2, y: 0.4, z: 1.9, rx: Math.PI / 2 });
    x.label("📜 log", { x: -5.2, y: 1.05, z: 1.9, size: 0.3 });
    let mem = [], files = [], nm = 0;
    const AB = ["🍎 a", "🍌 b", "🍒 c", "🥚 e", "🍇 g", "🍯 h", "🍋 l", "🥜 n", "🍑 p", "🍵 t"];
    const slot = (i) => ({ x: -4.4 + i * 0.73, y: 2.92, z: 0.4 });
    const write = async (del) => {
      if (mem.length >= 4) await flush();
      const k = Math.floor(Math.random() * AB.length);
      const t = del ? "🪦" + AB[k].split(" ")[1] : AB[k];
      const b = Object.assign(Kit.blk(x, t, del ? C.grey : C.orange, [-6, 3.8, 1.6], [0.66, 0.66, 0.6], { ls: 0.25 }), { k: AB[k].split(" ")[1], del });
      x.spin(roll, { y: roll.rotation.y + 1 }, 0.3);
      mem.push(b); mem.sort((a, c) => (a.k < c.k ? -1 : 1));
      await Promise.all(mem.map((m, i) => x.move(m.g, slot(i), 0.4, { arc: m === b ? 0.7 : 0 })));
    };
    const fy = (i) => 0.45 + i * 0.82;
    const flush = async () => {
      if (!mem.length) return;
      if (files.length >= 4) await compact();
      x.caption("💾 The tray is full: write it out as <b>one sorted file</b>. One long, quick, sequential write.");
      const g = x.group({ x: 2.7, y: fy(files.length), z: -0.4 });
      const base = x.box(3.4, 0.7, 0.8, [C.blue, C.teal, C.purple, C.green][nm++ % 4], { parent: g });
      base.scale.y = 0.01;
      const ms = mem; mem = [];
      await Promise.all(ms.map((m, i) => x.move(m.g, { x: 2.7 - 1.1 + i * 0.75, y: fy(files.length), z: 0.05 }, 0.7, { arc: 1 })));
      base.scale.y = 1;
      files.push({ g, base, ms });
      await x.wait(200);
    };
    const compact = async () => {
      if (files.length < 2) { x.caption("Nothing to merge yet. Write some more."); return; }
      x.caption("🧹 <b>Compaction</b>: merge the files like a zipper. Newest version wins, gravestones 🪦 sweep old data away.");
      const all = files.flatMap((f) => f.ms);
      const best = new Map(); all.forEach((m) => best.set(m.k, m));
      const keep = [...best.values()].filter((m) => !m.del).sort((a, b) => (a.k < b.k ? -1 : 1)).slice(0, 7);
      const drop = all.filter((m) => !keep.includes(m));
      await Promise.all(files.map((f) => x.scaleTo(f.g, 0.01, 0.4)));
      files.forEach((f) => Kit.kill(f.g));
      drop.forEach((m) => x.move(m.g, { y: -2, z: 4 }, 0.6, { ease: "in" }).then(() => Kit.kill(m.g)));
      const g = x.group({ x: 2.7, y: fy(0), z: -0.4 });
      const base = x.box(Math.max(1, keep.length) * 0.74 + 0.4, 0.7, 0.8, C.green, { parent: g });
      await Promise.all(keep.map((m, i) => x.move(m.g, { x: 2.7 + (i - (keep.length - 1) / 2) * 0.74, y: fy(0), z: 0.05 }, 0.7, { arc: 1.2 })));
      files = [{ g, base, ms: keep }];
      x.caption(`✨ One tidy file with ${keep.length} keys. ${drop.length} old copies thrown away.`);
    };
    x.caption("An <b>LSM tree</b> never edits files. It collects in memory, then writes whole sorted files.");
    x.btn("✍️ Write ×4", async () => { x.caption("✍️ Each write: one line in the log, one entry on the sorted tray. Super fast!"); for (let i = 0; i < 4; i++) await write(false); }, "orange");
    x.btn("🪦 Delete", async () => { x.caption("🪦 Files can't be changed, so “delete” means writing a <b>gravestone</b> (tombstone)."); await write(true); }, "");
    x.btn("💾 Flush", flush, "blue");
    x.btn("🧹 Compact", compact, "green");
  });

  /* ================= planner: which road? ================= */
  R("planner", (x) => {
    x.cam(0, 7.5, 12.5, 0.6);
    x.fit = 13.2;
    Kit.ground(x, 12, 7, { color: 0xd9f2b0 });
    const RD = [
      { n: "🚜 Seq Scan", c: 0xc9b48a, z: -2.2, pts: [[-4.6, 0.06, 0], [-3, 0.06, -2.2], [0, 0.06, -2.4], [3, 0.06, -2.2], [4.6, 0.06, 0]] },
      { n: "🗺️ Bitmap Scan", c: 0x9fb6d9, z: 0, pts: [[-4.6, 0.06, 0], [-2, 0.06, 0.3], [2, 0.06, -0.3], [4.6, 0.06, 0]] },
      { n: "🏎️ Index Scan", c: 0xf0a24a, z: 2.2, pts: [[-4.6, 0.06, 0], [-3, 0.06, 2.1], [0, 0.06, 2.4], [3, 0.06, 2.1], [4.6, 0.06, 0]] },
    ];
    RD.forEach((r, i) => { r.t = x.tube(r.pts, 0.16, r.c); r.t.scale.y = 0.3; r.curve = new x.T.CatmullRomCurve3(r.pts.map((p) => new x.T.Vector3(...p))); r.l = x.label(r.n, { x: -1.1, y: 0.6, z: r.z, size: 0.36 }); r.cost = x.label("cost ?", { x: 1.3, y: 0.6, z: r.z, size: 0.38, bg: "#fff6c9" }); });
    const home = Kit.house(x, { x: -5.1, z: 0, s: 0.8, color: C.yellow, label: "question" });
    const goal = Kit.db(x, { x: 5.2, z: 0, r: 0.55, h: 0.3, label: "answer" });
    const car = x.group({ x: -4.6, y: 0.3, z: 0 });
    x.box(0.8, 0.3, 0.5, C.red, { parent: car }); x.box(0.42, 0.26, 0.42, 0xfffaf0, { parent: car, y: 0.27 });
    [[-0.25, 0.26], [0.25, 0.26], [-0.25, -0.26], [0.25, -0.26]].forEach(([a, b]) => x.cyl(0.11, 0.11, 0.08, INK, { parent: car, x: a, y: -0.14, z: b, rx: Math.PI / 2 }));
    const run = async (text, costs, best, after) => {
      RD.forEach((r) => { r.cost.setColors("#fff6c9"); r.cost.setText("cost ?"); });
      x.caption(text);
      await x.wait(900);
      for (let i = 0; i < 3; i++) { RD[i].cost.setText("cost " + costs[i]); await x.wait(380); }
      RD[best].cost.setColors("#a6f0be");
      await x.anim(1.5, (k) => { const p = RD[best].curve.getPoint(k), q = RD[best].curve.getPoint(Math.min(1, k + 0.01)); car.position.set(p.x, 0.3, p.z); if (k < 0.99) car.rotation.y = -Math.atan2(q.z - p.z, q.x - p.x); });
      await goal.wobble();
      x.caption(after);
      await x.wait(700);
      car.position.set(-4.6, 0.3, 0); car.rotation.y = 0;
    };
    x.caption("The planner is a <b>satnav</b>: it estimates the cost of each road and takes the cheapest.");
    x.btn("1 animal of a million", () => run("<code>WHERE id = 42</code>: statistics say <b>1 row</b>.", ["18,334", "12", "8"], 2, "🏎️ One row: the <b>index</b> is a motorway."), "orange");
    x.btn("3% of the rows", () => run("<code>WHERE town = 'Pinewood'</code>: about <b>30,000 rows</b>.", ["18,334", "7,900", "31,200"], 1, "🗺️ Medium: note all pages on a <b>bitmap</b> first, then fetch them in order."), "blue");
    x.btn("80% of the rows", () => run("<code>WHERE price &gt; 2</code>: nearly <b>everybody</b>.", ["18,334", "24,100", "812,000"], 0, "🚜 Most of the table: just drive straight through. A <b>Seq Scan</b> isn't bad here!"), "green");
  });

  /* ================= acid: two purses ================= */
  R("acid", (x) => {
    x.cam(0, 4.6, 11.5, 1.4);
    x.fit = 11.8;
    Kit.ground(x, 11, 5.4);
    const A = Kit.animal(x, "bear", { x: -4.4, z: 0.2, s: 1.15, ry: 0.5, tag: "Bruno" });
    const H = Kit.hazel(x, { x: 4.4, z: 0.2, s: 1.1, ry: -0.5, tag: "Hazel" });
    const jar = (px, c) => { const g = x.group({ x: px }); x.cyl(0.95, 0.8, 1.6, c, { parent: g, y: 0.8, opacity: 0.35 }); x.torus(0.95, 0.07, C.gold, { parent: g, y: 1.6, rx: Math.PI / 2 }); return g; };
    const j1 = jar(-2.2, C.sky), j2 = jar(2.2, C.sky);
    const la = x.label("50", { x: -2.2, y: 2.35, size: 0.5, bg: "#fff6c9" }), lb = x.label("10", { x: 2.2, y: 2.35, size: 0.5, bg: "#fff6c9" });
    let a = 50, b = 10, coins = [];
    const put = (px, n, arr) => { for (let i = 0; i < n; i++) { const c = x.cyl(0.24, 0.24, 0.1, C.gold, { x: px + ((i % 3) - 1) * 0.42, y: 0.15 + Math.floor(i / 3) * 0.2, z: ((i % 2) - 0.5) * 0.5 }); arr.push(c); } };
    const draw = () => { coins.forEach(Kit.kill); coins = []; put(-2.2, Math.round(a / 5), coins); put(2.2, Math.round(b / 5), coins); la.setText(String(a)); lb.setText(String(b)); };
    draw();
    const sum = x.label("together: 60 ✅", { y: 3.4, size: 0.42, bg: "#c9f7d8" });
    const reset = () => { a = 50; b = 10; draw(); sum.setColors("#c9f7d8"); sum.setText("together: 60 ✅"); };
    const fly = async (upto) => { const cs = coins.slice(0, 6).length ? coins.filter((c) => c.position.x < 0).slice(-4) : []; await Promise.all(cs.map((c, i) => x.wait(i * 80).then(() => x.move(c, upto ? { x: 2.2, y: 1.9 } : { x: 0, y: 2.6 }, 0.6, { arc: upto ? 1 : 0.4 })))); return cs; };
    x.caption("Bruno pays Hazel 20 acorns. That's <b>two</b> changes: −20 here, +20 there.");
    x.btn("✅ COMMIT", async () => {
      reset(); x.caption("✅ <code>BEGIN</code> … take 20, give 20 … <code>COMMIT</code>. Both changes appear <b>together</b>.");
      await fly(true); a = 30; b = 30; draw(); await Kit.hop(x, H.g, 0.4);
    }, "green");
    x.btn("💥 Crash, no transaction", async () => {
      reset(); x.caption("💥 20 taken from Bruno… and the power fails!");
      const cs = await fly(false);
      await Promise.all(cs.map((c) => x.move(c, { y: -3, z: 4 }, 0.5, { ease: "in" })));
      a = 30; draw(); sum.setColors("#ffc9cf"); sum.setText("together: 40 ❌");
      x.caption("😱 20 acorns have vanished into thin air. That's why banks need transactions.");
    }, "red");
    x.btn("↩️ Crash, with transaction", async () => {
      reset(); x.caption("💥 The same crash, but inside a transaction…");
      const cs = await fly(false);
      await x.wait(500);
      x.caption("↩️ …at restart the database sees “no COMMIT” and <b>rolls back</b>. As if nothing had happened.");
      await Promise.all(cs.map((c) => x.move(c, { x: -2.2, y: 1 }, 0.7, { arc: 0.4 })));
      reset();
    }, "blue");
  });

  /* ================= isolation: two painters ================= */
  R("isolation", (x) => {
    x.cam(0, 4.6, 11.5, 1.6);
    x.fit = 11;
    Kit.ground(x, 11, 5);
    const cv = x.group({ y: 1.9, z: -0.6 });
    x.box(4, 2.6, 0.14, 0xfffaf0, { parent: cv }); x.box(4.3, 0.16, 0.24, 0x8a5a3b, { parent: cv, y: 1.35 }); x.box(4.3, 0.16, 0.24, 0x8a5a3b, { parent: cv, y: -1.35 });
    [-1.6, 1.6].forEach((a) => x.cyl(0.07, 0.07, 1, 0x8a5a3b, { parent: cv, x: a, y: -1.6, z: -0.2 }));
    const blob = x.ball(0.75, C.yellow, { parent: cv, y: 0, z: 0.1 }); blob.scale.z = 0.12;
    const lab = x.label("🍯 8 jars", { parent: cv, z: 0.3, size: 0.44, bg: "none" });
    const A = Kit.animal(x, "bear", { x: -3.7, z: 0.8, s: 1.15, ry: 0.6, tag: "Bruno writes" });
    const B = Kit.animal(x, "fox", { x: 3.7, z: 0.8, s: 1.1, ry: -0.6, tag: "Fern reads" });
    const bubble = null;
    const glass = x.box(0.1, 3, 2.6, C.teal, { x: 2.3, y: 1.5, z: 0.6, opacity: 0.001 });
    glass.visible = false;
    const set = (t, c) => { lab.setText(t); x.setColor(blob, c); };
    const wall = async (on) => { if (on) glass.visible = true; await x.fade(glass, on ? 0.35 : 0, 0.3); };
    x.caption("Bruno changes a number while Fern is looking. How much of it may she see? Choose a level.");
    x.btn("🙈 Read Uncommitted", async () => {
      set("🍯 8 jars", C.yellow); await wall(false);
      await Kit.hop(x, A.g, 0.3); set("🍯 0 jars?", C.pink);
      await Kit.say(x, B.g, "sold out!", 900);
      x.caption("↩️ Bruno changes his mind: ROLLBACK."); set("🍯 8 jars", C.yellow);
      await x.wait(700);
      x.caption("🤥 Fern believed a number that <b>never existed</b>: a <b>dirty read</b>.");
    }, "red");
    x.btn("👓 Read Committed", async () => {
      set("🍯 8 jars", C.yellow); await wall(true);
      x.caption("👓 Only finished work is visible. Fern looks twice…");
      await Kit.say(x, B.g, "8", 700);
      await Kit.hop(x, A.g, 0.3); set("🍯 5 jars ✔", C.lime);
      await wall(false); await Kit.say(x, B.g, "now 5?!", 900);
      x.caption("🔀 No lies, but the second look differs: a <b>non-repeatable read</b>. Fine for most things.");
    }, "orange");
    x.btn("📸 Repeatable Read", async () => {
      set("🍯 8 jars", C.yellow);
      x.caption("📸 Fern takes a <b>snapshot</b> at the start and works with that.");
      const ph = Kit.blk(x, "📸 8", 0xfffaf0, [3.7, 3.1, 1], [0.9, 0.7, 0.08], { ls: 0.34 }); await Kit.pop(x, ph.g);
      await Kit.hop(x, A.g, 0.3); set("🍯 5 jars ✔", C.lime);
      await Kit.say(x, B.g, "still 8 for me", 1100, { y: 1.9 });
      x.caption("📸 Her world stands still until she's done. Great for reports.");
      await x.wait(900); Kit.kill(ph.g);
    }, "blue");
    x.btn("🚦 Serializable", async () => {
      set("🍯 8 jars", C.yellow); await wall(true);
      x.caption("🚦 As if they painted <b>one after another</b>. The database watches for conflicts…");
      await Kit.hop(x, A.g, 0.3); set("🍯 5 jars ✔", C.lime);
      await Kit.say(x, B.g, "⚠️ 40001: try again", 1000);
      await wall(false);
      await Kit.say(x, B.g, "5. Good!", 800);
      x.caption("🛡️ Safest of all. The price: sometimes one of them has to <b>start over</b>.");
    }, "green");
  });

  /* ================= locks-mvcc: goats on the bridge ================= */
  R("locks-mvcc", (x) => {
    x.cam(0, 5, 12, 1.2);
    x.fit = 11.5;
    x.sway = 0.08;
    const land = (px) => { x.box(3.4, 0.9, 3.8, x.isDark() ? 0x4d7a45 : 0xa8dc72, { x: px, y: 0.1 }); x.box(3.4, 0.5, 3.8, 0xb98a5e, { x: px, y: -0.5 }); };
    land(-4.1); land(4.1);
    const riv = x.box(4.8, 0.1, 5, x.isDark() ? 0x24467a : 0x6ccbf5, { y: -0.5, outline: false });
    x.tick((dt, t) => { riv.position.y = -0.5 + Math.sin(t * 1.6) * 0.04; });
    for (let i = 0; i < 8; i++) x.box(0.56, 0.12, 0.9, C.wood, { x: -2.1 + i * 0.6, y: 0.55 });
    const G1 = Kit.animal(x, "goat", { x: -3.6, y: 0.55, z: 0, ry: 1.3, tag: "T1" });
    const G2 = Kit.animal(x, "goat", { x: 3.6, y: 0.55, z: 0, ry: -1.3, tag: "T2", color: 0xd9c7a8 });
    const L1 = Kit.lock(x, { x: -0.55, y: 2.6, s: 0.9, color: C.yellow }), L2 = Kit.lock(x, { x: 0.55, y: 2.6, s: 0.9, color: C.teal });
    x.label("row A", { x: -0.8, y: 3.35, size: 0.3 }); x.label("row B", { x: 0.8, y: 3.35, size: 0.3 });
    const reset = () => { G1.g.position.set(-3.6, 0.55, 0); G2.g.position.set(3.6, 0.55, 0); L1.g.position.set(-0.55, 2.6, 0); L2.g.position.set(0.55, 2.6, 0); };
    x.caption("A narrow bridge: whoever holds the <b>lock</b> may cross. The other waits.");
    x.btn("🚶 One after another", async () => {
      reset();
      x.caption("🔒 T1 locks the row; T2 waits politely.");
      await x.move(L1.g, { x: -3.6, y: 2.9 }, 0.4); x.move(G1.g, { x: -1.9 }, 0.3);
      await Promise.all([x.move(G1.g, { x: 2.6, z: 1.1 }, 1.3), x.move(L1.g, { x: 2.6, y: 2.9, z: 1.1 }, 1.3), Kit.say(x, G2.g, "I'll wait", 900)]);
      x.caption("🔓 COMMIT releases the lock, and T2 goes. Keep transactions <b>short</b> and nobody waits long.");
      await x.move(G2.g, { x: -2.6, z: -0.2 }, 1.2);
      await x.wait(500); reset();
    }, "green");
    x.btn("💥 Deadlock!", async () => {
      reset();
      x.caption("T1 takes A and wants B. T2 takes B and wants A…");
      await Promise.all([x.move(L1.g, { x: -0.5, y: 2.9 }, 0.3), x.move(L2.g, { x: 0.5, y: 2.9 }, 0.3)]);
      await Promise.all([x.move(G1.g, { x: -0.5 }, 0.9), x.move(G2.g, { x: 0.5 }, 0.9)]);
      await Promise.all([Kit.shake(x, G1.g, 0.08), Kit.shake(x, G2.g, 0.08)]);
      x.caption("😤 Nobody moves, forever: a <b>deadlock</b>. After 1 second the database checks…");
      await x.wait(1100);
      x.caption("🧑‍⚖️ …and cancels one of them. It starts again; the other walks on. Tip: always lock in the <b>same order</b>.");
      await x.move(G2.g, { y: -0.6, z: 2.2 }, 0.6, { arc: 1 });
      await x.move(G1.g, { x: 2.8 }, 0.8);
      await x.move(G2.g, { x: 3.6, y: 0.55, z: 1 }, 0.7, { arc: 1 });
      await x.wait(500); reset();
    }, "red");
    x.btn("👻 MVCC", async () => {
      reset();
      x.caption("👻 <b>MVCC</b>: the writer makes a <b>new version</b>, the reader keeps looking at the old one…");
      const br = x.group({ z: 1.35, y: 0 }); for (let i = 0; i < 8; i++) x.box(0.56, 0.12, 0.9, 0xc8a8ff, { parent: br, x: -2.1 + i * 0.6, y: 0.55 });
      await Kit.pop(x, br);
      await Promise.all([x.move(G1.g, { x: 2.8, z: 0 }, 1.3), x.move(G2.g, { x: 2.4, z: 1.35 }, 0.2).then(() => x.move(G2.g, { x: -2.8 }, 1.2))]);
      x.caption("…so <b>readers never block writers</b>, and writers never block readers. Two bridges instead of one.");
      await x.wait(1300); Kit.kill(br); reset();
    }, "purple");
  });

  /* ================= wal ================= */
  R("wal", (x) => {
    x.cam(0, 5, 12.2, 1.3);
    x.fit = 13;
    Kit.ground(x, 11.8, 5.6);
    const ram = x.group({ x: 0.1, z: -0.8 });
    x.box(3.2, 0.14, 1.5, C.purple, { parent: ram, y: 1.6 }); [[-1.5, 0], [1.5, 0]].forEach(([a]) => x.cyl(0.06, 0.06, 1.55, 0x8a5a3b, { parent: ram, x: a, y: 0.8 }));
    x.label("🧠 pages in RAM", { x: 0.1, y: 3.5, z: -0.8, size: 0.33, bg: "#e4d4ff" });
    const disk = Kit.db(x, { x: 4.4, z: -0.6, r: 0.95, h: 0.5, color: C.blue, color2: 0x9cc4ff, label: "💽 data files" });
    const log = x.group({ x: -4.2, z: 0.7 });
    x.box(2, 0.12, 2.6, 0x8a5a3b, { parent: log, y: 0.06 });
    x.label("📜 WAL (diary on disk)", { x: -4.2, y: 3.1, z: 0.2, size: 0.33, bg: "#fff0a0" });
    let lines = [], pages = [], saved = 0, n = 0, dead = false;
    const COLS = [C.orange, C.yellow, C.lime, C.pink, C.teal];
    const addPage = (i, c) => { const b = Kit.blk(x, "#" + i, c, [-0.95 + (pages.length % 4) * 0.72, 2.05, -0.7], [0.62, 0.72, 0.2], { ls: 0.28 }); b.i = i; pages.push(b); return b; };
    const commit = async () => {
      if (pages.length >= 4) await check();
      n++;
      const c = COLS[n % 5];
      x.caption(`1️⃣ Change #${n} goes into the <b>diary first</b> (and really onto the disk: fsync).`);
      const b = x.box(1.7, 0.16, 0.5, c, { x: -4.2, y: 3.6, z: 0.7 });
      const k = lines.length; lines.push({ b, i: n, c });
      await x.move(b, { y: 0.22 + (k % 7) * 0.2, z: 0.7 }, 0.4);
      const p = addPage(n, c); await Kit.pop(x, p.g);
      x.caption(`2️⃣ “COMMIT ok!” The page is changed only <b>in RAM</b>; the big data files can wait.`);
      await x.wait(250);
    };
    const check = async () => {
      x.caption("🏁 <b>Checkpoint</b>: write all changed pages into the data files. Then old diary lines may go.");
      const ps = pages; pages = [];
      await Promise.all(ps.map((p, i) => x.wait(i * 120).then(() => x.move(p.g, { x: 4.4, y: 2.3, z: -0.4 }, 0.6, { arc: 1 })).then(() => Kit.kill(p.g))));
      await disk.wobble();
      lines.forEach((l) => Kit.kill(l.b)); lines = []; saved = n;
    };
    x.caption("Golden rule: <b>write it in the diary before you do it</b>. Try some changes, then pull the plug.");
    x.btn("✍️ Commit", commit, "orange");
    x.btn("🏁 Checkpoint", check, "blue");
    x.btn("🔌 Pull the plug!", async () => {
      if (!pages.length) { await commit(); await commit(); }
      x.caption("💥 Power cut! Everything in RAM is <b>gone</b>.");
      const lost = pages; pages = [];
      await Promise.all(lost.map((p) => x.spin(p.g, { z: 1.5 }, 0.3).then(() => x.scaleTo(p.g, 0.01, 0.3)).then(() => Kit.kill(p.g))));
      disk.paint(0x6b6880);
      await x.wait(900);
      disk.paint();
      x.caption("🔄 Restart: read the diary from the last checkpoint and <b>do it again</b>…");
      for (const l of lines.slice(-4)) { await x.move(l.b, { z: 1.3 }, 0.15); const p = addPage(l.i, l.c); await Kit.pop(x, p.g); await x.move(l.b, { z: 0.7 }, 0.1); }
      x.caption("✅ Every committed change is back. That's the <b>D</b> in ACID: durable.");
    }, "red");
  });

  /* ================= scaling: up or out ================= */
  R("scaling", (x) => {
    x.cam(0, 5.4, 13, 1.7);
    x.fit = 13;
    Kit.ground(x, 13, 6);
    let L = 1, ms = [], T1 = null;
    x.label("⬆️ scale up", { x: -3.6, y: 4.1, z: -1, size: 0.4, bg: "#ffd9b0" });
    x.label("↔️ scale out", { x: 3, y: 4.1, z: -1, size: 0.4, bg: "#c2f0f2" });
    const big = Kit.db(x, { x: -3.6, z: -0.8, r: 0.55, h: 0.36 });
    const price = x.label("💰", { x: -3.6, y: 0.5, z: 1.1, size: 0.36, bg: "#fff6c9" });
    const price2 = x.label("💰", { x: 3, y: 0.5, z: 1.5, size: 0.36, bg: "#fff6c9" });
    const spots = [[3, -0.8], [1.5, -0.8], [4.5, -0.8], [2.2, 0.5], [3.8, 0.5], [5.2, 0.5]];
    const add = async (now) => { const s = spots[ms.length]; if (!s) return; const d = Kit.db(x, { x: s[0], z: s[1], r: 0.5, h: 0.32, color: C.teal, color2: 0xa8f0f2 }); ms.push(d); if (!now) await Kit.pop(x, d.g); };
    add(true);
    const load = async (n) => {
      const jobs = [];
      for (let i = 0; i < n; i++) {
        const t = ms[i % ms.length].g.position;
        jobs.push(x.wait(i * 70).then(() => Promise.all([Kit.flyKill(x, C.pink, [-6, 1, 2.6], [-3.6, 1.2 * big.g.scale.x, -0.4], 0.6, 0.8, 0.11), Kit.flyKill(x, C.pink, [6, 1, 2.8], [t.x, 0.9, t.z], 0.6, 0.8, 0.11)])));
      }
      await Promise.all(jobs);
    };
    x.caption("More and more customers! Make the machine <b>bigger</b>, or get <b>more machines</b>?");
    x.btn("🐾 More customers", async () => {
      if (L >= 5) { x.caption("🏔️ The biggest machine on the market has been reached. Scaling up has a <b>ceiling</b>; scaling out doesn't (but it's harder)."); await load(16); return; }
      L++;
      x.caption(`🐾 Level ${L}: left one <b>bigger</b> box, right <b>more</b> small ones.`);
      await Promise.all([x.scaleTo(big.g, 1 + (L - 1) * 0.3, 0.5), add()]);
      price.setText("💰".repeat([1, 2, 3, 5, 8][L - 1]));
      price2.setText("💰".repeat(L) + (L > 1 ? " + 🧠" : ""));
      await load(4 + L * 2);
    }, "pink");
    x.btn("💥 One machine breaks", async () => {
      x.caption("💥 Left: the only one is down, <b>shop closed</b>. Right: one of many, the others carry on.");
      const v = ms[ms.length - 1];
      big.paint(0x6b6880); v.paint(0x6b6880);
      await Promise.all([Kit.shake(x, big.g), Kit.shake(x, v.g)]);
      await x.wait(1600);
      big.paint(); v.paint();
    }, "red");
    x.btn("↺", async () => { L = 1; ms.slice(1).forEach((m) => Kit.kill(m.g)); ms = ms.slice(0, 1); price.setText("💰"); price2.setText("💰"); await x.scaleTo(big.g, 1, 0.3); }, "");
  });

  /* ================= caching: counter vs cellar ================= */
  R("caching", (x) => {
    x.cam(0, 5, 12.2, 1.2);
    x.fit = 13;
    Kit.ground(x, 12, 5.8);
    const hz = Kit.hazel(x, { x: -1.4, z: -0.9, s: 1.05 });
    x.box(2.6, 0.95, 0.8, C.red, { x: -1.4, y: 0.48, z: 0.3 });
    x.label("🟥 cache", { x: -1.4, y: 2.7, z: -0.4, size: 0.36, bg: "#ffc9cf" });
    const db = Kit.db(x, { x: 4.3, z: -0.8, r: 1.05, h: 0.55, label: "🗄️ database" });
    const C1 = Kit.animal(x, "fox", { x: -4.7, z: 1.3, ry: 0.9 });
    const clock = x.label("⏱️ –", { x: -4.7, y: 2.4, z: 1.3, size: 0.4, bg: "#fff6c9" });
    const menu = ["🍪", "🍯", "🥧"];
    const cache = {}; let hit = 0, tot = 0;
    const show = (e, i) => { const l = x.label(e, { x: -2.2 + i * 0.8, y: 1.3, z: 0.5, size: 0.5, bg: "#fffaf0" }); cache[e] = l; return l; };
    const serve = async (e) => {
      tot++;
      await Kit.say(x, C1.g, e + "?", 350, { y: 1.8 });
      if (cache[e]) {
        hit++;
        await Kit.send(x, e, [-1.4, 1.6, 0.5], [-4.7, 1.6, 1.3], 0.25, { arc: 0.3 });
        clock.setText("⏱️ 0.2 ms");
        x.caption(`⚡ <b>Hit!</b> It was on the counter. (${hit} of ${tot} = ${Math.round((hit / tot) * 100)}%)`);
      } else {
        x.caption("🐢 <b>Miss.</b> Off to the database, and a copy goes on the counter for next time.");
        await x.move(hz.g, { x: 2.6, z: -0.2 }, 0.8, { arc: 0.5 }); await db.wobble(); await x.move(hz.g, { x: -1.4, z: -0.9 }, 0.8, { arc: 0.5 });
        Kit.pop2(x, show(e, menu.indexOf(e)));
        await Kit.send(x, e, [-1.4, 1.6, 0.5], [-4.7, 1.6, 1.3], 0.35, { arc: 0.3 });
        clock.setText("⏱️ 12 ms");
      }
      Kit.hop(x, C1.g, 0.3);
    };
    const clear = () => menu.forEach((m) => { if (cache[m]) { Kit.kill(cache[m]); delete cache[m]; } });
    let k = 0;
    x.caption("Popular snacks on the <b>counter</b>, everything else in the cellar. That's a cache.");
    x.btn("🛎️ Serve", async () => { await serve(menu[[0, 0, 1, 0, 2, 1][k++ % 6]]); }, "orange");
    x.btn("🏷️ Price changes", async () => {
      if (!cache["🍯"]) show("🍯", 1);
      db.paint(C.lime); x.caption("🏷️ Honey now costs 12 in the database. But the copy on the counter still says 9!");
      await Kit.shake(x, cache["🍯"], 0.1);
      await x.wait(1200);
      x.caption("🧽 So <b>throw the copy away</b> when the original changes, and give every copy a best-before time (TTL).");
      await x.move(cache["🍯"], { y: 4 }, 0.4); Kit.kill(cache["🍯"]); delete cache["🍯"]; db.paint();
    }, "pink");
    x.btn("🐘 Stampede", async () => {
      clear(); x.caption("🐘 The favourite snack's copy expires, and <b>everybody</b> runs to the cellar at once!");
      await Promise.all(Array.from({ length: 16 }, (_, i) => x.wait(i * 50).then(() => Kit.flyKill(x, [C.pink, C.yellow, C.teal][i % 3], [-5.5, 1, 1 + (i % 5) * 0.4], [4.3, 1.2, 0], 0.6, 1.4))));
      db.paint(C.red); await Kit.shake(x, db.g, 0.15); db.paint();
      x.caption("☝️ Cure: only <b>one</b> goes, the others wait for the result. And let copies expire at slightly different times.");
    }, "purple");
  });

  /* ================= partitioning: a drawer per month ================= */
  R("partitioning", (x) => {
    x.cam(0, 5, 12, 1.4);
    x.fit = 11.6;
    Kit.ground(x, 11.6, 5.2);
    const M = ["Aug", "Sep", "Oct", "Nov", "Dec", "Jan", "Feb", "Mar", "Apr", "May"];
    const COL = [C.pink, C.orange, C.yellow, C.lime, C.teal, C.purple, C.blue];
    let first = 0, D = [];
    const X = (i) => -4 + i * 2;
    const mk = (m) => { const g = x.group({ z: -0.5 }); x.box(1.7, 2.3, 1.3, COL[m % 7], { parent: g, y: 1.15 }); const dr = x.group({ parent: g, y: 1.1 }); x.box(1.45, 1.2, 1.1, 0xfffaf0, { parent: dr, z: 0.14 }); x.ball(0.08, INK, { parent: dr, y: -0.3, z: 0.75 }); x.label(M[m % 10], { parent: g, y: 1.35, z: 0.75, size: 0.42, bg: "none" }); return { g, dr, m }; };
    for (let i = 0; i < 5; i++) { const d = mk(i); d.g.position.x = X(i); D.push(d); }
    x.label("orders = 5 small tables", { y: 3.25, z: -0.5, size: 0.4, bg: "#ffd9b0" });
    const hz = Kit.hazel(x, { x: -5, z: 1.8, ry: 0.4 });
    x.caption("One giant table, cut by month. To your queries it still looks like <b>one</b>.");
    x.btn("🔎 Orders in this month", async () => {
      const i = 2 + Math.floor(Math.random() * 3);
      x.caption(`🔎 <code>WHERE placed_at</code> in <b>${M[D[i].m % 10]}</b>: only one drawer is opened. The others aren't touched (<b>pruning</b>).`);
      await x.move(hz.g, { x: X(i) }, 0.6, { arc: 0.5 });
      await x.move(D[i].dr, { z: 0.9 }, 0.35); await x.wait(700); await x.move(D[i].dr, { z: 0 }, 0.3);
    }, "orange");
    x.btn("🙈 No date given", async () => {
      x.caption("🙈 <code>WHERE animal = 'Bruno'</code>, without a date: <b>all</b> drawers must be opened. Always use the partition key!");
      for (const d of D) { x.move(hz.g, { x: d.g.position.x }, 0.2); await x.move(d.dr, { z: 0.9 }, 0.2); x.move(d.dr, { z: 0 }, 0.4); }
    }, "red");
    x.btn("📅 New month, drop oldest", async () => {
      x.caption("📅 Add an empty drawer, and throw away the oldest as a whole: <b>instant</b>. (Deleting millions of rows takes hours.)");
      const old = D.shift();
      await x.move(old.g, { y: 1.2 }, 0.25); await x.move(old.g, { x: -9, y: -2, z: 3 }, 0.6, { ease: "in" }); Kit.kill(old.g);
      const n = mk(++first + 4); n.g.position.set(8, 0, -0.5); D.push(n);
      await Promise.all(D.map((d, i) => x.move(d.g, { x: X(i) }, 0.6)));
    }, "green");
  });

  /* ================= sharding: which house? ================= */
  R("sharding", (x) => {
    x.cam(0, 5.8, 13, 1.1);
    x.fit = 13;
    Kit.ground(x, 13, 6.4);
    const H = [0, 1, 2, 3].map((i) => { const h = Kit.house(x, { x: -4.5 + i * 3, z: -1.2, color: [C.pink, C.yellow, C.mint, C.sky][i], roof: [C.red, C.orange, C.green, C.blue][i] }); h.n = 0; h.cnt = x.label("shard " + (i + 1) + ": 0", { parent: h.g, y: 2.15, size: 0.33 }); h.stack = []; return h; });
    const router = Kit.blk(x, "🧭 hash(key) % 4", C.purple, [0, 0.6, 1.9], [2.6, 0.8, 0.8], { fg: "#fffaf0", ls: 0.32 });
    const names = ["Bruno", "Fern", "Pip", "Tilda", "Olaf", "Ziggy", "Mo", "Ivy", "Kit", "Lou", "Nia", "Rex"];
    const hash = (s) => { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0; return (h >>> 3) % 4; };
    const put = async (name, i, color) => {
      const h = H[i];
      const b = x.box(0.36, 0.3, 0.3, color, { x: -6, y: 1, z: 1.9 });
      const l = x.label(name, { parent: b, y: 0.42, size: 0.28 });
      await x.move(b, { x: 0, y: 1.35 }, 0.35, { arc: 0.4 });
      const k = h.stack.length; h.stack.push(b);
      await x.move(b, { x: h.g.position.x - 0.55 + (k % 4) * 0.38, y: 0.16 + Math.floor(k / 4) * 0.31, z: 0 }, 0.5, { arc: 1 });
      Kit.kill(l); h.n++; h.cnt.setText("shard " + (i + 1) + ": " + h.n);
    };
    const reset = () => H.forEach((h, i) => { h.stack.forEach(Kit.kill); h.stack = []; h.n = 0; h.cnt.setText("shard " + (i + 1) + ": 0"); h.cnt.setColors("#fffaf0"); });
    let k = 0;
    x.caption("Four houses share all customers. A <b>hash of the shard key</b> decides who lives where.");
    x.btn("📦 Send 8 orders", async () => {
      if (H.some((h) => h.n > 12)) reset();
      x.caption("🧭 Key = customer. The hash mixes them nicely over all houses, and Fern always lands in the <b>same</b> one.");
      const js = []; for (let i = 0; i < 8; i++) { const n = names[k++ % 12]; js.push(x.wait(i * 220).then(() => put(n, hash(n + (k > 12 ? i : "")), C.orange))); } await Promise.all(js);
    }, "orange");
    x.btn("🔥 Bad key: the date", async () => {
      reset(); x.caption("🔥 Key = today's date. <b>Every</b> new order goes into the same house!");
      const js = []; for (let i = 0; i < 12; i++) js.push(x.wait(i * 120).then(() => put("today", 2, C.red))); await Promise.all(js);
      H[2].cnt.setColors("#ffc9cf"); await Kit.shake(x, H[2].g, 0.12);
      x.caption("🥵 A <b>hot shard</b>: one house on fire, three asleep. You paid for four.");
      await x.wait(1200); reset();
    }, "red");
    x.btn("📣 Ask everyone", async () => {
      x.caption("📣 “Total of all orders?” isn't about one customer, so <b>every</b> shard must be asked (scatter-gather). Slow, so keep it rare.");
      await Promise.all(H.map((h) => Kit.send(x, "sum?", [0, 1.4, 1.9], [h.g.position.x, 1.4, -0.4], 0.5)));
      await Promise.all(H.map((h, i) => x.wait(i * 150).then(() => Kit.send(x, "" + h.n, [h.g.position.x, 1.4, -0.4], [0, 1.6, 1.9], 0.6, { bg: "#c9f7d8" }))));
      await Kit.hop(x, router.g, 0.3);
    }, "blue");
  });

  /* ================= replication ================= */
  R("replication", (x) => {
    x.cam(0, 5.4, 12.5, 1.3);
    x.fit = 12;
    Kit.ground(x, 12, 6.2);
    const N = [[-0.2, -1.3], [-4, 0.9], [4, 0.9]].map(([a, b], i) => { const d = Kit.db(x, { x: a, z: b, r: 0.85, h: 0.45, color: i ? C.teal : C.orange, color2: i ? 0xa8f0f2 : 0xffc078, label: i ? "follower" : "👑 leader" }); d.v = x.label("v1", { parent: d.g, y: 0.75, z: 0.95, size: 0.4, bg: "#fff6c9" }); d.val = 1; return d; });
    let L = 0, v = 1, lag = false, dead = -1;
    const P = (i) => N[i].g.position;
    const setV = (i, n) => { N[i].val = n; N[i].v.setText("v" + n); };
    const write = async () => {
      v++;
      await Kit.send(x, "✍️ v" + v, [P(L).x, 4.8, 2.4], [P(L).x, 2.2, P(L).z + 0.5], 0.5);
      setV(L, v); await N[L].wobble();
      await Promise.all([0, 1, 2].filter((i) => i !== L && i !== dead).map(async (i) => { if (lag && i === 2) return; await Kit.flyKill(x, C.yellow, [P(L).x, 1.4, P(L).z + 0.6], [P(i).x, 1.2, P(i).z + 0.5], 0.7, 0.8, 0.18); setV(i, v); }));
    };
    x.caption("One <b>leader</b> takes the writes; the followers copy its diary and answer reads.");
    x.btn("✍️ Write", async () => { x.caption("✍️ Written to the leader, then streamed to the followers, a few milliseconds later."); await write(); }, "orange");
    x.btn("🐌 Lag", async () => {
      const f = [2, 1].find((i) => i !== L && i !== dead);
      x.caption("🐌 One follower is slow. You write…"); lag = f === 2; await write();
      if (f !== 2) setV(f, v - 1);
      await Kit.send(x, "read?", [P(f).x, 4, 3], [P(f).x, 1.8, P(f).z + 0.6], 0.4);
      x.caption(`…and read from the slow one: still <b>v${v - 1}</b>! “Where's my change?!” Replication <b>lag</b>. Cure: read your own writes from the leader.`);
      await x.wait(1900); lag = false; setV(f, v);
    }, "purple");
    x.btn("💥 Leader crashes", async (b) => {
      if (dead >= 0) { const d = dead; dead = -1; N[d].paint(); N[d].lab.setText("follower"); setV(d, v); b.innerHTML = "💥 Leader crashes"; x.caption("🩹 The old leader is back, now as a <b>follower</b>, and catches up."); return; }
      dead = L; N[L].paint(0x6b6880); N[L].lab.setText("💤");
      x.caption("💥 The leader is gone. The others notice that its heartbeat has stopped…");
      await Kit.shake(x, N[L].g); await x.wait(900);
      L = [0, 1, 2].filter((i) => i !== dead).sort((a, b) => N[b].val - N[a].val)[0];
      N[L].lab.setText("👑 leader"); await Kit.hop(x, N[L].g, 0.6);
      x.caption("👑 …and the most up-to-date follower is promoted: <b>failover</b>. The shop stays open.");
      b.innerHTML = "🩹 Repair it";
    }, "red");
  });

  /* ================= cap: the broken phone line ================= */
  R("cap", (x) => {
    x.cam(0, 5, 12.5, 1.3);
    x.fit = 12;
    const isl = (px) => { x.cyl(2.2, 2.5, 0.5, x.isDark() ? 0x8a7a55 : 0xffe1a1, { x: px, y: -0.25, seg: 10 }); x.cyl(2, 2.2, 0.16, x.isDark() ? 0x4d7a45 : 0xa8dc72, { x: px, y: 0.03, seg: 10 }); };
    x.box(14, 0.1, 7, x.isDark() ? 0x24467a : 0x6ccbf5, { y: -0.5, outline: false });
    isl(-3.9); isl(3.9);
    const A = Kit.db(x, { x: -3.9, y: 0.1, z: -0.5, r: 0.8, h: 0.45, label: "🏝️ West" }), B = Kit.db(x, { x: 3.9, y: 0.1, z: -0.5, r: 0.8, h: 0.45, label: "🏝️ East", color: C.teal, color2: 0xa8f0f2 });
    const va = x.label("stock 1", { parent: A.g, y: 0.75, z: 0.95, size: 0.36, bg: "#fff6c9" }), vb = x.label("stock 1", { parent: B.g, y: 0.75, z: 0.95, size: 0.36, bg: "#fff6c9" });
    const ca = Kit.animal(x, "bear", { x: -5, z: 1.2, y: 0.1, s: 0.8, ry: 0.4 }), cb = Kit.animal(x, "fox", { x: 5, z: 1.2, y: 0.1, s: 0.8, ry: -0.4 });
    const wire = [x.tube([[-3, 1.5, -0.4], [-1.5, 1.1, -0.2], [-0.15, 1, -0.2]], 0.06, C.red), x.tube([[3, 1.5, -0.4], [1.5, 1.1, -0.2], [0.15, 1, -0.2]], 0.06, C.red)];
    const mid = x.ball(0.16, C.gold, { y: 1, z: -0.2 });
    let cut = false;
    const setCut = async (c) => { cut = c; mid.visible = !c; await Promise.all(wire.map((w, i) => x.spin(w, { z: c ? (i ? -0.12 : 0.12) : 0 }, 0.3))); };
    const reset = () => { va.setText("stock 1"); vb.setText("stock 1"); [va, vb].forEach((l) => l.setColors("#fff6c9")); };
    x.caption("Two copies of the shop, joined by a phone line. One pie left. ☎️ Now the line breaks…");
    x.btn("☎️ Line works", async () => {
      reset(); await setCut(false);
      x.caption("☎️ Bruno buys the pie in the West; the East hears about it at once. Both say 0.");
      await Kit.say(x, ca.g, "🥧 please!", 500); va.setText("stock 0");
      await Kit.flyKill(x, C.gold, [-3, 1.5, -0.2], [3, 1.5, -0.2], 0.6, 0); vb.setText("stock 0");
    }, "green");
    x.btn("✂️ Cut: choose C", async () => {
      reset(); await setCut(true);
      x.caption("✂️ <b>Consistency</b> first: the East can't ask, so it says <b>“sorry, closed”</b>.");
      await Promise.all([Kit.say(x, ca.g, "🥧 please!", 900), Kit.say(x, cb.g, "🥧 please!", 900)]);
      va.setText("stock 0"); vb.setColors("#ffc9cf"); vb.setText("⛔ closed");
      x.caption("🏦 Never wrong, but one side is closed until the line is repaired. Right for <b>money</b>.");
    }, "blue");
    x.btn("✂️ Cut: choose A", async () => {
      reset(); await setCut(true);
      x.caption("✂️ <b>Availability</b> first: both keep selling with what they know…");
      await Promise.all([Kit.say(x, ca.g, "🥧 please!", 900), Kit.say(x, cb.g, "🥧 please!", 900)]);
      va.setText("stock 0"); vb.setText("stock 0");
      await Promise.all([Kit.hop(x, ca.g), Kit.hop(x, cb.g)]);
      await setCut(false); [va, vb].forEach((l) => { l.setColors("#ffc9cf"); l.setText("stock −1 😬"); });
      x.caption("🛒 Everyone was served, but <b>one pie was sold twice</b>. Tidy up later. Fine for <b>likes and baskets</b>.");
    }, "orange");
  });

  /* ================= distributed: Raft ================= */
  R("distributed", (x) => {
    x.cam(0, 6.8, 12, 0.8);
    x.fit = 11.5;
    x.floor(5.4, C.cream);
    const K = ["bear", "fox", "owl", "rabbit", "hedgehog"];
    const N = K.map((k, i) => { const a = -Math.PI / 2 + (i / 5) * Math.PI * 2; const px = Math.cos(a) * 3.8, pz = Math.sin(a) * 2.8; x.cyl(0.75, 0.85, 0.3, [C.orange, C.yellow, C.teal, C.pink, C.lime][i], { x: px, y: 0.15, z: pz }); const an = Kit.animal(x, k, { x: px, y: 0.3, z: pz, ry: -px * 0.15 }); const l = x.label("follower", { x: px, y: 2.5, z: pz, size: 0.3 }); return { an, l, px, pz, dead: false, log: [] }; });
    const crown = x.group({}); x.cyl(0.24, 0.2, 0.16, C.gold, { parent: crown }); for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2; x.cone(0.07, 0.2, C.gold, { parent: crown, x: Math.cos(a) * 0.18, y: 0.16, z: Math.sin(a) * 0.18, outline: false }); }
    let L = -1, term = 0, entries = 0;
    crown.visible = false;
    const tl = x.label("term 0", { y: 1.2, size: 0.42, bg: "#fff0a0" });
    const p = (n, y = 1.4) => [n.px, y, n.pz];
    const elect = async () => {
      const alive = N.filter((n) => !n.dead);
      const c = alive[Math.floor(Math.random() * alive.length)];
      term++; tl.setText("term " + term); crown.visible = false;
      N.forEach((n) => { if (!n.dead) { n.l.setColors("#fffaf0"); n.l.setText("follower"); } });
      c.l.setColors("#ffe08a"); c.l.setText("candidate");
      x.caption(`🙋 No heartbeat from a leader… one timer rings first: “Vote for me, <b>term ${term}</b>!”`);
      await Promise.all(alive.filter((n) => n !== c).map((n) => Kit.send(x, "vote?", p(c), p(n), 0.6, { size: 0.28 })));
      let votes = 1; c.l.setText("1 vote");
      await Promise.all(alive.filter((n) => n !== c).map((n, i) => x.wait(i * 200).then(() => Kit.send(x, "✅", p(n), p(c), 0.5, { size: 0.3, bg: "#c9f7d8" })).then(() => c.l.setText(++votes + " votes"))));
      if (votes < 3) { x.caption(`😟 Only ${votes} votes. No majority, so <b>no leader</b>: better closed than two bosses.`); c.l.setText("follower"); L = -1; return; }
      L = N.indexOf(c); c.l.setColors("#c9f7d8"); c.l.setText("👑 leader");
      crown.visible = true; crown.position.set(c.px, 4, c.pz); await x.move(crown, { y: 2.02 }, 0.4);
      x.caption(`👑 ${votes} of 5 is a <b>majority</b>. Two majorities always overlap, so there can never be two leaders in one term.`);
    };
    x.caption("Five animals must agree on one leader. Nobody is the boss by birth: they <b>vote</b> (Raft).");
    x.btn("🗳️ Election", async () => { if (L >= 0) x.caption("🗳️ New term, new vote."); await elect(); }, "orange");
    x.btn("📝 Write something", async () => {
      if (L < 0) await elect();
      if (L < 0) return;
      const l = N[L], al = N.filter((n) => !n.dead && n !== l);
      entries++;
      x.caption(`📝 The leader sends entry #${entries} to everyone…`);
      await Promise.all(al.map((n) => Kit.send(x, "#" + entries, p(l), p(n), 0.6, { size: 0.28 })));
      await Promise.all(al.map((n, i) => x.wait(i * 120).then(() => Kit.send(x, "👍", p(n), p(l), 0.4, { size: 0.28, bg: "#c9f7d8" }))));
      x.caption(`✅ Saved by ${al.length + 1} of 5: <b>committed</b>. Now it survives even if the leader breaks.`);
      await Kit.hop(x, l.an.g, 0.4);
    }, "green");
    x.btn("💥 Knock one out", async () => {
      const al = N.filter((n) => !n.dead);
      if (al.length <= 2) { N.forEach((n) => { n.dead = false; n.an.g.rotation.z = 0; n.l.setColors("#fffaf0"); n.l.setText("follower"); }); L = -1; crown.visible = false; x.caption("🩹 All five are awake again."); return; }
      const v = L >= 0 ? N[L] : al[0];
      v.dead = true; v.l.setColors("#d9d3e6"); v.l.setText("💤"); crown.visible = false; L = -1;
      await x.spin(v.an.g, { z: 1.45 }, 0.4);
      const left = al.length - 1;
      x.caption(left >= 3 ? `💥 One down, ${left} left: still a majority. They elect a new leader.` : `💥 Only ${left} left: <b>no majority</b>, the cluster stops taking writes. (Press again to wake everyone.)`);
      await x.wait(900);
      if (left >= 3) await elect();
    }, "red");
  });
})();
