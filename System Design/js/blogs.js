/* Chapter — Tech Blog Stories
   Real engineering stories (from public blog posts, papers and post-mortems), each retold as a
   step-by-step 3D tabletop scene built with SD.diorama (js/diorama.js).
   Every step: { text, cam?, pre?(d), run?(d, alive), loop? }.
   - pre(d) sets up the scene for that step. Steps are rebuilt from scratch, replaying every
     earlier step's pre with d.instant = true, so a pre must also undo what earlier steps did
     if the story moves on (e.g. clear a "warn" state).
   - run(d, alive) animates it. `d` stops working once the step is left, so scripts just halt. */
(function () {
  const { $, $$ } = SD;
  const stage = $("#stage");
  const sleep = SD.sleep;
  let D = null, S = {};
  let seed = 1; const reseed = (s) => (seed = s); const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const range = (p, n, from = 0) => Array.from({ length: n }, (_, i) => p + (i + from));

  /* ===================================================================== */
  const DISCORD = {
    id: "discord", kind: "built", em: "💬", t: "Discord", sub: "trillions of messages",
    cam: { pos: [-2, 32, 40], target: [-2, 0, 4] },
    build(d) {
      d.node("u1", "people", -27, -2, null, { c: "blue" }); d.node("u2", "people", -27, 6, null, { c: "pink" }); d.node("u3", "people", -27, 14, null, { c: "green" });
      d.tag("👥 people chatting", [-27, 4.4, 6]);
      d.node("api", "server", -17, 6, "🔌 API", { c: "blue" });
      ["u1", "u2", "u3"].forEach((u) => d.wire(u, "api"));
      [-2, 6, 14].forEach((z, i) => d.node("ds" + (i + 1), "server", -7, z, "🦀 data service", { c: "orange", h: 2.6, hidden: true }));
      for (let i = 0; i < 30; i++) d.node("c" + i, "mini", 4 + (i % 6) * 4, -2 + Math.floor(i / 6) * 4, null, { c: "purple", hidden: i >= 12 });
      S.cTag = d.tag("🗄️ Cassandra · 12 nodes (2017)", [14, 5.2, -3]);
      for (let i = 0; i < 14; i++) d.node("s" + i, "mini", 2.5 + (i % 7) * 3.8, -15 + Math.floor(i / 7) * 4, null, { c: "teal", h: 2.8, hidden: true });
      S.sTag = d.tag("🗄️ ScyllaDB · 72 nodes", [14, 6.4, -16], { hidden: true });
    },
    steps: [
      { text: "Discord keeps chat messages in a cluster of database machines. Messages are grouped by <b>channel</b> and a <b>time window</b>, so a channel's recent messages sit together. In 2017 that was <b>12 Cassandra nodes</b> holding billions of messages.",
        loop: true, run: async (d, al) => { for (let i = 0; i < 5 && al(); i++) { d.route([pick(["u1", "u2", "u3"]), "api", "c" + Math.floor(Math.random() * 12)], { color: "purple", dur: 0.8 }); await sleep(450); } await sleep(900); } },
      { text: "Discord grew fast. By early 2022 the cluster had <b>177 nodes</b> holding <b>trillions</b> of messages. (We drew 30: imagine six times more!)",
        pre: (d) => { d.show(range("c", 18, 12)); S.cTag.userData.set("🗄️ Cassandra · 177 nodes (2022)"); },
        loop: true, run: async (d, al) => { for (let i = 0; i < 6 && al(); i++) { d.route([pick(["u1", "u2", "u3"]), "api", "c" + Math.floor(Math.random() * 30)], { color: "purple", dur: 0.8 }); await sleep(380); } await sleep(800); } },
      { text: "Problem: <b>hot partitions</b>. When a huge server's channel gets busy, everyone reads the <b>same</b> channel, so all those reads pile onto the same few nodes. 🥵",
        pre: (d) => d.state("c8", "warn"),
        loop: true, run: async (d, al) => { for (let i = 0; i < 8 && al(); i++) { d.route([pick(["u1", "u2", "u3"]), "api", "c8"], { color: "red", dur: 0.7 }); await sleep(220); } d.pop("c8", "🥵 too busy!", { bg: "#ffc9c9" }); await sleep(1200); } },
      { text: "One slow node slows everyone: requests wait on it, and latency jumps across the whole cluster. Database chores (compaction, Java garbage-collection pauses) made it worse, and on-call engineers got paged a lot. 📟",
        pre: (d) => d.state(["c2", "c7", "c14", "c21"], "warn"),
        loop: true, run: async (d, al) => {
          d.pop("c7", "⏸️ GC pause", { bg: "#ffc9c9" }); d.route(["u1", "api", "c14"], { color: "red", dur: 2.2 }); await sleep(900); if (!al()) return;
          d.pop("c21", "🧹 compaction", { bg: "#ffc9c9" }); d.route(["u3", "api", "c2"], { color: "red", dur: 2.2 }); await sleep(900); if (!al()) return;
          d.pop("api", "📟 page the on-call!", { bg: "#ffc9c9" }); await sleep(1400);
        } },
      { text: "Fix #1: <b>data services</b> written in Rust, sitting between the API and the database. Their trick is <b>request coalescing</b>: if lots of people ask for the same messages at once, the service asks the database <b>once</b> and shares the answer.",
        pre: (d) => { d.state(["c2", "c7", "c8", "c14", "c21"], null); d.show(["ds1", "ds2", "ds3"]); },
        loop: true, run: async (d, al) => {
          for (let i = 0; i < 6; i++) d.route([["u1", "u2", "u3"][i % 3], "api", "ds2"], { color: "yellow", delay: i * 0.12, dur: 0.8 });
          await sleep(2000); if (!al()) return;
          d.pop("ds2", "🤝 6 asks → 1 query", { bg: "#d3f9d8" });
          await d.send("ds2", "c8", { color: "green", label: "1 query" }); await d.send("c8", "ds2", { color: "green", label: "📨" });
          for (let i = 0; i < 3; i++) d.route(["ds2", "api", ["u1", "u2", "u3"][i]], { color: "green", dur: 0.8 });
          await sleep(2200);
        } },
      { text: "Fix #2: <b>consistent hashing</b> by channel. Every request for the same channel goes to the <b>same</b> data service, so it can spot (and merge) more duplicate requests.",
        pre: (d) => { d.setLabel("ds1", "🦀 #art lives here"); d.setLabel("ds2", "🦀 #gaming lives here"); d.setLabel("ds3", "🦀 #help lives here"); },
        loop: true, run: async (d, al) => {
          const ch = [["ds1", "pink", "c3"], ["ds2", "yellow", "c8"], ["ds3", "teal", "c16"]];
          for (let i = 0; i < 6 && al(); i++) { const [ds, col, c] = pick(ch); d.route([pick(["u1", "u2", "u3"]), "api", ds, c], { color: col, dur: 0.75 }); await sleep(420); }
          await sleep(900);
        } },
      { text: "Fix #3: a new database, <b>ScyllaDB</b>. It speaks Cassandra's language but is written in C++, with no garbage-collection pauses. A migrator rewritten in Rust copied up to <b>3.2 million messages a second</b>: about 9 days instead of the 3 months first planned. The switch happened in May 2022.",
        cam: { pos: [6, 30, 30], target: [10, 0, -5] },
        pre: (d) => { d.show(range("s", 14)); S.sTag.userData.show(true); },
        loop: true, run: async (d, al) => { for (let i = 0; i < 10 && al(); i++) { d.send("c" + Math.floor(Math.random() * 30), "s" + Math.floor(Math.random() * 14), { color: "teal", dur: 0.9, arc: 3 }); await sleep(160); } await sleep(900); } },
      { text: "After: <b>72</b> ScyllaDB nodes instead of 177, and reading old messages got much faster (p99: 40–125 ms → 15 ms). At the World Cup final in late 2022, every goal made a spike of messages, and the database stayed calm. ⚽",
        cam: { pos: [-2, 32, 36], target: [-2, 0, -2] },
        pre: (d) => { d.show(range("c", 30), false); S.cTag.userData.show(false); d.state(range("s", 14), "good"); },
        loop: true, run: async (d, al) => {
          d.pop("api", "⚽ GOAL!", { bg: "#d3f9d8" });
          for (let i = 0; i < 9 && al(); i++) { d.route([pick(["u1", "u2", "u3"]), "api", pick(["ds1", "ds2", "ds3"]), "s" + Math.floor(Math.random() * 14)], { color: "green", dur: 0.7 }); await sleep(120); }
          await sleep(2200);
        } },
    ],
    card: {
      title: "How Discord stores trillions of messages",
      problem: "One giant Cassandra cluster held every message. Busy channels created hot spots, maintenance caused pauses, and engineers were paged often.",
      built: ["Data services in Rust between the API and the database", "Request coalescing: many identical reads become one database query", "Consistent-hash routing, so one channel always hits the same service instance", "A move to ScyllaDB (Cassandra-compatible, no garbage collector)", "A fast migrator written in Rust, with automated read comparisons before switching"],
      nums: [["Cassandra nodes (2017)", "12"], ["Cassandra nodes (early 2022)", "177"], ["ScyllaDB nodes after", "72"], ["Disk per node", "~4 TB → 9 TB"], ["p99 read old messages", "40–125 ms → 15 ms"], ["p99 insert", "5–70 ms → 5 ms"], ["Migration speed", "up to 3.2M msgs/s"], ["Migration time", "~3 months → 9 days"]],
      lesson: "A faster database alone wasn't the whole fix. A thin protective layer in front of it (coalescing duplicate reads and routing by channel) is what tamed the hot spots.",
      src: [["How Discord Stores Trillions of Messages", "https://discord.com/blog/how-discord-stores-trillions-of-messages", "Discord blog · March 2023"]],
      links: [["💬 Textbook chat app", "cases.html#chat"], ["🗄️ Sharding & hot keys", "data.html"]],
    },
  };

  /* ===================================================================== */
  const HOMES = ["h1", "h2", "h3", "h4", "h5", "h6"], ISP_OF = { h1: 1, h2: 1, h3: 2, h4: 2, h5: 3, h6: 3 };
  const NETFLIX = {
    id: "netflix", kind: "built", em: "🍿", t: "Netflix", sub: "Open Connect",
    cam: { pos: [0, 32, 40], target: [0, 0, 1] },
    build(d) {
      d.node("aws", "cloud", -24, -11, "☁️ AWS: sign in, browse, recommend", { c: "white" });
      d.node("src", "db", -24, 9, "🎞️ Netflix's copies", { c: "red" });
      d.node("ix", "building", -9, 0, "🔀 Exchange point (IXP)", { c: "purple", h: 4 });
      d.node("ixo", "appliance", -9, 4.5, "📦 OCA", { c: "red", hidden: true });
      [[-12, "blue", 5, "A"], [0, "teal", 4, "B"], [12, "orange", 4.5, "C"]].forEach(([z, c, h, n], i) => {
        d.node("isp" + (i + 1), "building", 6, z, "🏢 ISP " + n, { c, h });
        d.node("o" + (i + 1), "appliance", 11, z, "📦 OCA", { c: "red", hidden: true });
      });
      HOMES.forEach((h, i) => { d.node(h, "house", 23 + (i % 2) * 2, -15 + i * 6, null, { c: ["red", "blue", "green", "orange", "purple", "pink"][i], s: 0.85 }); d.wire(h, "isp" + ISP_OF[h]); });
      d.tag("🏠 viewers at home", [24, 4.6, -18.5]);
      ["isp1", "isp2", "isp3"].forEach((i) => d.wire(i, "ix")); d.wire("ix", "src");
    },
    steps: [
      { text: "Before you press Play, everything happens in the cloud (AWS): signing in, browsing, recommendations. Netflix's 2016 post says everything up to the Play button runs there.",
        loop: true, run: async (d, al) => { await d.send("h3", "aws", { color: "blue", label: "🍿 what's on?", dur: 1.4 }); await d.send("aws", "h3", { color: "blue", label: "📋 shows for you", dur: 1.4 }); await sleep(900); } },
      { text: "Press Play ▶ and the video comes from somewhere else. Video is <b>huge</b>: sending every movie the long way, across busy links between networks, costs internet providers (ISPs) a lot and can get congested.",
        pre: (d) => d.state("ix", "warn"),
        loop: true, run: async (d, al) => { for (let i = 0; i < 3 && al(); i++) { d.route(["src", "ix", "isp" + (i + 1), HOMES[i * 2]], { color: "red", label: "🎬", dur: 1.6, size: 1.3 }); await sleep(700); } await sleep(2500); } },
      { text: "So Netflix built its own delivery network, <b>Open Connect</b> (work started in 2011). It ships its own servers, <b>Open Connect Appliances (OCAs)</b>, to ISPs, free for ISPs that qualify, and puts more at exchange points where networks meet.",
        pre: (d) => { d.state("ix", null); d.show(["o1", "o2", "o3", "ixo"]); },
        run: async (d) => { for (const o of ["o1", "o2", "o3", "ixo"]) { d.pop(o, "📦 delivered!", { bg: "#d3f9d8" }); await sleep(350); } } },
      { text: "🌙 At night, while few people watch, Netflix predicts what will be popular and <b>fills</b> the boxes ahead of time: copies go to the region first, then into the boxes inside each ISP.",
        pre: (d) => d.night(true),
        loop: true, run: async (d, al) => { await d.send("src", "ixo", { color: "yellow", label: "🎞️ fill", dur: 1 }); for (const o of ["o1", "o2", "o3"]) d.send("ixo", o, { color: "yellow", dur: 1.2 }); await sleep(1700); } },
      { text: "🌇 Evening: everyone presses Play at once. Each home streams from the box <b>inside its own ISP</b>. The traffic stays local, so the ISP needs less long-distance capacity.",
        pre: (d) => { d.night(null); d.state(["o1", "o2", "o3"], "good"); },
        loop: true, run: async (d, al) => { for (let i = 0; i < 8 && al(); i++) { const h = pick(HOMES); d.send("o" + ISP_OF[h], h, { color: "green", dur: 0.7, arc: 1.5 }); await sleep(230); } await sleep(500); } },
      { text: "💥 If an ISP's box fails, its viewers are sent to another OCA, such as the one at the exchange point. The show keeps playing.",
        pre: (d) => { d.state(["o1", "o3"], "good"); d.state("o2", "down"); },
        loop: true, run: async (d, al) => { d.pop("o2", "💥 down", { bg: "#ff8787" }); for (let i = 0; i < 4 && al(); i++) { d.route(["ixo", "isp2", i % 2 ? "h3" : "h4"], { color: "orange", dur: 0.8 }); await sleep(450); } await sleep(1000); } },
      { text: "By 2016, Open Connect delivered <b>100%</b> of Netflix's video, about 90% of it over direct links with home ISPs, from appliances in about <b>1,000 locations</b>. One server went from 8 Gbps (2012) to over 90 Gbps (2016).",
        pre: (d) => d.state(["o1", "o2", "o3", "ixo"], "good"),
        loop: true, run: async (d, al) => { for (let i = 0; i < 10 && al(); i++) { const h = pick(HOMES); d.send("o" + ISP_OF[h], h, { color: "green", dur: 0.6, arc: 1.5 }); await sleep(160); } await sleep(600); } },
    ],
    card: {
      title: "Netflix Open Connect",
      problem: "Video made up a big share of internet traffic. Sending it all through third-party networks and busy links between networks was expensive for ISPs and could get congested.",
      built: ["Everything before Play (apps, browsing, recommendations) runs in AWS", "Its own CDN, Open Connect, started in 2011", "Open Connect Appliances placed inside ISPs (free for qualifying ISPs) and at exchange points", "Nightly fills: popularity predictions decide which files go to which boxes, during quiet hours", "If a box fails, viewers are re-routed to another OCA"],
      nums: [["Video served by Open Connect (2016)", "100%"], ["Over direct ISP links (2016)", "~90%"], ["Locations (2016)", "~1,000"], ["Throughput per server", "8 Gbps (2012) → 90+ Gbps (2016)"], ["Viewing per day (2016)", "125M hours"], ["Partner ISPs (today)", "over 1,000"]],
      lesson: "Move big, popular things close to people <b>before</b> they ask, while the network is quiet. Teaming up with ISPs made it cheaper for everyone.",
      src: [["How Netflix works with ISPs around the globe", "https://about.netflix.com/en/news/how-netflix-works-with-isps-around-the-globe-to-deliver-a-great-viewing-experience", "Netflix newsroom · March 2016"], ["Open Connect (partner site)", "https://openconnect.netflix.com/en/", "Netflix"]],
      links: [["🎬 Textbook video streaming", "cases.html#video"], ["🌐 CDNs & caching", "scaling.html"]],
    },
  };

  /* ===================================================================== */
  const hexDist = (a, b) => (Math.abs(a.q - b.q) + Math.abs(a.r - b.r) + Math.abs(a.q + a.r - b.q - b.r)) / 2;
  const PLAIN = 0xe9ecef;
  function ratioColor(d, v) { // 0 → green, 1 → yellow, 2+ → red
    const a = d.C(0x51cf66), b = d.C(0xffd43b), c = d.C(0xff6b6b);
    return v < 1 ? a.clone().lerp(b, v) : b.clone().lerp(c, Math.min(1, v - 1));
  }
  function setCell(d, c, h, col) { c.h = h; if (d.instant) c.m.scale.y = h; if (col != null) c.m.material.color.copy(typeof col === "number" ? d.C(col) : col); }
  const UBER = {
    id: "uber", kind: "built", em: "🚕", t: "Uber", sub: "H3 hexagons",
    cam: { pos: [0, 30, 30], target: [0, 0, 0] },
    build(d) {
      reseed(5); S.cells = []; S.sq = []; S.marks = [];
      const r = 2.3;
      for (let q = -4; q <= 4; q++) for (let rr = Math.max(-4, -q - 4); rr <= Math.min(4, -q + 4); rr++) {
        const x = Math.sqrt(3) * r * (q + rr / 2), z = 1.5 * r * rr;
        const m = d.part(d.hexCol(r * 0.93), PLAIN, d.root, [x, 0, z], { scale: [1, 0.3, 1] }); m.visible = false;
        S.cells.push({ q, r: rr, x, z, m, h: 0.3 });
      }
      const hot1 = { q: 2, r: -1 }, hot2 = { q: -2, r: 2 };
      S.cells.forEach((c) => {
        c.rid = Math.round(rnd() * 1.2 + 5 * Math.exp(-(hexDist(c, hot1) ** 2) / 2.5) + 2.5 * Math.exp(-(hexDist(c, hot2) ** 2) / 2));
        c.drv = Math.round(rnd() * 2.2 + 0.2);
        const mark = (kind) => {
          const a = rnd() * Math.PI * 2, rad = 0.45 + rnd() * 1.05, pos = [c.x + Math.cos(a) * rad, 0, c.z + Math.sin(a) * rad];
          const m = kind === "r" ? d.part(d.sph(0.32, 10, 8), 0xf06595, d.root, pos) : d.part(d.box(0.9, 0.42, 0.55), 0xfcc419, d.root, pos, { rot: [0, rnd() * 3, 0] });
          m.visible = false; S.marks.push({ m, c, kind });
        };
        for (let i = 0; i < Math.min(c.rid, 5); i++) mark("r");
        for (let i = 0; i < Math.min(c.drv, 3); i++) mark("d");
      });
      for (let i = 0; i < 9; i++) for (let j = 0; j < 9; j++) S.sq.push({ i, j, m: d.part(d.boxCol(3.3), PLAIN, d.root, [(i - 4) * 3.6, 0, (j - 4) * 3.6], { scale: [1, 0.3, 1] }) });
      // zoom levels: 1 parent hexagon, 7 children (rotated ~19°, like H3's aperture-7 grid)
      S.zoom = new d.THREE.Group(); d.root.add(S.zoom); S.zoom.visible = false;
      const P = 7, rc = P / Math.sqrt(7), ang = Math.atan(Math.sqrt(3) / 5);
      d.part(d.hexCol(P), 0xffd43b, S.zoom, [0, 0.2, 0], { opacity: 0.4, scale: [1, 0.6, 1] });
      S.kids = [];
      for (let k = 0; k < 7; k++) {
        const a = k ? (k - 1) * Math.PI / 3 + ang : 0, dd = k ? Math.sqrt(3) * rc : 0;
        S.kids.push(d.part(d.hexCol(rc * 0.94), k ? 0x3bc9db : 0xf06595, S.zoom, [Math.cos(a) * dd, 0.3, Math.sin(a) * dd], { rot: [0, -ang, 0] }));
      }
      S.tCity = d.tag("🏙️ one city, cut into tiles", [0, 3.5, -17]);
      S.t1 = d.tag("side neighbor: 1 step", [3.6, 2.4, 0], { hidden: true });
      S.t2 = d.tag("corner neighbor: 1.41 steps", [3.6, 2.4, 3.6], { hidden: true });
      S.t3 = d.tag("all 6 neighbors: same distance", [0, 3, 0], { hidden: true });
      S.t4 = d.tag("🟨 1 parent cell → 🟦 7 children, each ≈ 1/7 the area", [0, 5.5, -8], { hidden: true });
      S.tKey = d.tag("🙋 rider   🚕 driver", [0, 3.5, -17], { hidden: true });
      d.onFrame((dt, t) => {
        const k = Math.min(1, dt * 4);
        S.cells.forEach((c) => (c.m.scale.y += (c.h - c.m.scale.y) * k));
        S.marks.forEach((mk) => (mk.m.position.y = mk.c.m.scale.y + (mk.kind === "r" ? 0.32 : 0.21)));
        if (S.zoom.visible) S.kids.forEach((m, i) => (m.scale.y = 0.8 + Math.max(0, Math.sin(t * 2 - i * 0.7)) * 1.4));
      });
    },
    steps: [
      { text: "Uber needs to know, for every part of a city, how many people want a ride and how many drivers are near. That drives prices and dispatch. Zip codes and hand-drawn zones have odd shapes and keep changing, so Uber wanted one even grid of tiles.",
        loop: true, run: async (d, al) => { for (let i = 0; i < 4 && al(); i++) { const s = pick(S.sq); d.pop([s.m.position.x, 0.6, s.m.position.z], pick(["🙋 +1", "🚕 +1"])); await sleep(500); } await sleep(600); } },
      { text: "Squares have a catch. The 4 side neighbors are 1 step away, but the 4 corner neighbors are about <b>1.41</b> steps away. Two different distances make “what's near me?” lumpy. (Triangles are worse: three different distances.)",
        pre: (d) => { S.sq.forEach((s) => { const di = Math.abs(s.i - 4), dj = Math.abs(s.j - 4); s.m.material.color.copy(d.C(!di && !dj ? 0xffd43b : di + dj === 1 ? 0x3bc9db : di === 1 && dj === 1 ? 0xffa94d : PLAIN)); }); S.t1.userData.show(true); S.t2.userData.show(true); } },
      { text: "Hexagons fix it: all <b>6 neighbors are exactly the same distance</b> away. “Me + my neighbors + their neighbors” makes neat rings, almost a circle. Uber's hexagon grid is called <b>H3</b>.",
        cam: { pos: [0, 30, 26], target: [0, 0, 0] },
        pre: (d) => {
          S.sq.forEach((s) => (s.m.visible = false)); S.cells.forEach((c) => (c.m.visible = true));
          S.t1.userData.show(false); S.t2.userData.show(false); S.t3.userData.show(true);
          S.cells.forEach((c) => { const k = hexDist(c, { q: 0, r: 0 }); setCell(d, c, k === 0 ? 1.2 : k === 1 ? 0.8 : k === 2 ? 0.5 : 0.3, k === 0 ? 0xffd43b : k === 1 ? 0x3bc9db : k === 2 ? 0x99e9f2 : PLAIN); });
        } },
      { text: "Every ride request 🙋 and every driver 🚕 drops into the hexagon it's in. Each cell has a <b>64-bit ID</b>, so counting is just “add 1 to this cell”.",
        pre: (d) => { S.t3.userData.show(false); S.tCity.userData.show(false); S.tKey.userData.show(true); S.cells.forEach((c) => setCell(d, c, 0.3, PLAIN)); S.marks.forEach((m) => (m.m.visible = true)); },
        loop: true, run: async (d, al) => { for (let i = 0; i < 5 && al(); i++) { const c = pick(S.cells); d.pop([c.x, 0.8, c.z], c.rid ? "🙋 +1" : "🚕 +1"); await sleep(450); } await sleep(500); } },
      { text: "Now compare riders to drivers in each cell. Tall red cells have lots of riders and few drivers. That's where <b>surge pricing</b> kicks in, and where drivers are nudged to go.",
        cam: { pos: [-16, 22, 30], target: [0, 1, 0] },
        pre: (d) => S.cells.forEach((c) => { const v = c.rid / (c.drv + 1); setCell(d, c, 0.3 + Math.min(8, v * 1.5), ratioColor(d, v)); }) },
      { text: "Raw cells are noisy: one block surges, the next doesn't. Averaging each cell with its ring of neighbors smooths the map. Easy, because every neighbor is the same distance away.",
        pre: (d) => S.cells.forEach((c) => { const ring = S.cells.filter((o) => hexDist(o, c) <= 1), v = ring.reduce((s, o) => s + o.rid / (o.drv + 1), 0) / ring.length; setCell(d, c, 0.3 + Math.min(8, v * 1.5), ratioColor(d, v)); }) },
      { text: "Zoom levels: H3 has <b>16 resolutions</b>, and each finer hexagon covers about <b>1/7</b> of its parent's area. The whole Earth starts as 122 base cells, and 12 of them have to be pentagons. Uber open-sourced H3 in 2018.",
        cam: { pos: [0, 20, 22], target: [0, 0, 0] },
        pre: (d) => { S.cells.forEach((c) => setCell(d, c, 0.15, PLAIN)); S.marks.forEach((m) => (m.m.visible = false)); S.tKey.userData.show(false); S.zoom.visible = true; S.t4.userData.show(true); } },
    ],
    card: {
      title: "H3: Uber's hexagonal grid",
      problem: "To price and dispatch rides, Uber measures supply and demand area by area. Zip codes and hand-drawn zones have odd shapes and change often, so numbers were hard to compare.",
      built: ["A worldwide grid of hexagons laid on the faces of an icosahedron (a 20-sided solid)", "16 resolutions, each about 7 times finer than the last", "A 64-bit ID per cell, with fast conversion from latitude/longitude", "Ride requests and drivers are counted per cell, feeding surge pricing", "Neighbor rings for smoothing and “nearby” searches"],
      nums: [["Resolutions", "16 (0–15)"], ["Finer cell area", "≈ 1/7 of parent"], ["Base cells", "122 (12 pentagons)"], ["Cell ID", "64-bit number"], ["Neighbor distances", "hex 1 · square 2 · triangle 3"], ["Same area, compact vs. full", "901 vs. 10,633 cells"], ["Open-sourced", "2018"]],
      lesson: "The shape of your buckets matters. One stable grid makes every city's numbers comparable, and hexagons make “near me” simple.",
      src: [["H3: Uber's Hexagonal Hierarchical Spatial Index", "https://www.uber.com/blog/h3/", "Uber Engineering · June 2018"]],
      links: [["🚕 Textbook ride sharing", "cases.html#ride"]],
    },
  };

  /* ===================================================================== */
  const BIT0 = -23.6, BITW = 0.75, bitX = (i) => BIT0 + i * BITW;
  const FOL = ["f1", "f2", "f3", "f4", "f5"], RED = ["r1", "r2", "r3"];
  const ACT1 = { pos: [0, 22, 18], target: [0, 0, -10] }, ACT2 = { pos: [-4, 30, 38], target: [-3, 0, 10] };
  const TWITTER = {
    id: "twitter", kind: "built", em: "🐦", t: "Twitter", sub: "IDs & timelines",
    cam: ACT1,
    build(d) {
      S.bits = [];
      for (let i = 0; i < 64; i++) S.bits.push(d.part(d.box(0.62, 0.62, 0.9), PLAIN, d.root, [bitX(i), 0.32, -13]));
      S.bt = [d.tag("⏱️ 41 bits: time in ms (≈ 69 years)", [bitX(21), 2.4, -13], { hidden: true }), d.tag("🖥️ 10 bits: machine", [bitX(46.5), 3.6, -13], { hidden: true }), d.tag("🔢 12 bits: counter", [bitX(57.5), 2.4, -13], { hidden: true })];
      S.bTag = d.tag("🆔 one 64-bit ID", [0, 2.2, -16.5]);
      [-14, 0, 14].forEach((x, i) => d.node("sf" + (i + 1), "server", x, -4, "❄️ ID machine " + (i + 1), { c: "teal", h: 2.6 }));
      d.node("au", "person", -26, 10, "✍️ you tweet", { c: "blue" });
      d.node("fo", "server", -16, 10, "📣 fan-out", { c: "orange" });
      RED.forEach((id, i) => d.node(id, "db", -4, 3.5 + i * 6.5, "⚡ Redis", { c: "red", s: 0.8 }));
      d.node("tl", "server", 7, 10, "📜 timeline service", { c: "teal" });
      FOL.forEach((f, i) => { d.node(f, "house", 20, 2 + i * 4, null, { c: ["red", "blue", "green", "orange", "purple"][i], s: 0.8 }); d.wire(f, "tl"); });
      d.tag("🏠 followers", [20, 4.2, -1]);
      d.node("ce", "person", -26, 18, "⭐ 31M followers", { c: "purple", hidden: true });
      d.node("ts", "db", -16, 18.5, "🗄️ star tweets", { c: "green", s: 0.8, hidden: true });
      d.wire("au", "fo"); RED.forEach((r) => { d.wire("fo", r); d.wire(r, "tl"); });
    },
    steps: [
      { text: "2010: Twitter was moving tweets from MySQL to Cassandra, which can't hand out “next number” IDs. They needed IDs that are unique across many machines <b>without the machines asking each other</b>, fit in 64 bits, and roughly sort by time.",
        loop: true, run: async (d, al) => { for (const m of ["sf1", "sf2", "sf3"]) { if (!al()) return; d.pop(m, "🆔 which number is next?"); await sleep(700); } await sleep(700); } },
      { text: "Their answer, <b>Snowflake</b>, packs three things into one number: <b>41 bits</b> of time (milliseconds since a chosen start date, enough for about 69 years), <b>10 bits</b> of machine ID (up to 1,024 machines) and a <b>12-bit</b> counter (4,096 IDs per millisecond on each machine).",
        pre: (d) => { S.bits.forEach((m, i) => m.material.color.copy(d.C(i === 0 ? 0xadb5bd : i <= 41 ? 0xffd43b : i <= 51 ? 0xf783ac : 0x3bc9db))); S.bt.forEach((t) => t.userData.show(true)); },
        loop: true, run: async (d, al) => { for (const [a, b] of [[1, 42], [42, 52], [52, 64]]) { for (let i = a; i < b; i++) S.bits[i].position.y = 0.9; await sleep(700); if (!al()) return; for (let i = a; i < b; i++) S.bits[i].position.y = 0.32; } await sleep(500); } },
      { text: "Each machine builds IDs on its own: no meetings, no waiting. Time comes first, so newer IDs are bigger numbers, and sorting by ID ≈ sorting by time (within about a second). If a machine's clock jumps backwards, it refuses to make IDs.",
        loop: true, run: async (d, al) => { for (let i = 0; i < 6 && al(); i++) { const m = pick(["sf1", "sf2", "sf3"]); d.send(m, [bitX(10 + Math.random() * 44), 1, -13], { color: "teal", label: "🆔", dur: 0.9 }); await sleep(380); } await sleep(700); } },
      { text: "Now timelines (from a 2013 talk). Tweets arrived at about <b>5,000 per second</b> (12,000+ in big moments), but timelines were read about <b>300,000 times per second</b>. Far more reading than writing, so do the hard work when a tweet is <b>written</b>!",
        cam: ACT2,
        loop: true, run: async (d, al) => { d.send("au", "fo", { color: "blue", label: "1 tweet", dur: 1.2 }); for (let i = 0; i < 10 && al(); i++) { d.route([pick(FOL), "tl"], { color: "green", dur: 0.6 }); await sleep(150); } await sleep(800); } },
      { text: "<b>Fan-out on write</b>: when you tweet, its ID is pushed into the home-timeline list of <b>every follower</b>, kept in memory in Redis (up to 800 entries per list, 3 copies of each).",
        loop: true, run: async (d, al) => { await d.send("au", "fo", { color: "blue", label: "new tweet", dur: 1 }); for (const r of RED) d.send("fo", r, { color: "blue", label: "ID → lists", dur: 0.9 }); await sleep(1000); if (!al()) return; RED.forEach((r) => d.pop(r, "+1 per follower")); await sleep(1500); } },
      { text: "Reading is now easy: the timeline service grabs one ready-made list from Redis. A typical read took about <b>5 ms</b>.",
        loop: true, run: async (d, al) => { const f = pick(FOL), r = pick(RED); await d.send(f, "tl", { color: "green", dur: 0.6 }); await d.send("tl", r, { color: "green", dur: 0.5 }); await d.send(r, "tl", { color: "green", label: "📜 list", dur: 0.5 }); await d.send("tl", f, { color: "green", dur: 0.6 }); await sleep(300); } },
      { text: "Trouble: a pop star with <b>31 million</b> followers means 31 million list inserts for every tweet. Reaching everyone could take minutes, and a reply could even show up before the tweet it answers. 😬",
        pre: (d) => { d.show("ce"); d.state("fo", "warn"); },
        loop: true, run: async (d, al) => { await d.send("ce", "fo", { color: "purple", label: "⭐ tweet", dur: 1 }); d.pop("fo", "31M inserts…", { bg: "#ffc9c9", life: 2.2 }); for (let i = 0; i < 12 && al(); i++) { d.send("fo", pick(RED), { color: "purple", dur: 1.8 }); await sleep(140); } await sleep(1600); } },
      { text: "The fix described in the talk: <b>don't fan out</b> the giant accounts. Keep their tweets apart and <b>merge them in when you read</b>. Most accounts: push. A few huge ones: pull. A hybrid!",
        pre: (d) => { d.state("fo", null); d.show("ts"); },
        loop: true, run: async (d, al) => {
          await d.send("ce", "ts", { color: "purple", label: "⭐ stored once", dur: 1 }); if (!al()) return;
          const f = pick(FOL); await d.send(f, "tl", { color: "green", dur: 0.6 });
          d.send("tl", pick(RED), { color: "green", label: "📜", dur: 0.7 }); await d.send("tl", "ts", { color: "purple", label: "⭐", dur: 0.9 });
          d.pop("tl", "🔀 merged!", { bg: "#d3f9d8" }); await d.send("tl", f, { color: "green", dur: 0.6 }); await sleep(700);
        } },
    ],
    card: {
      title: "Snowflake IDs and timelines at Twitter",
      problem: "Tweets needed unique, roughly time-ordered IDs without a central counter. And timelines were read far more often than tweets were written, so reads had to be cheap.",
      built: ["Snowflake: time + machine + counter packed into one 64-bit ID", "Each ID machine works alone; IDs sort roughly by time", "Fan-out on write: each new tweet ID goes into every follower's home timeline in Redis", "Timelines capped at 800 entries, kept 3 times, for active users", "For huge accounts, the 2013 talk described merging their tweets in at read time instead"],
      nums: [["ID layout", "41 time · 10 machine · 12 counter"], ["IDs per ms per machine", "4,096"], ["Machines", "up to 1,024"], ["Tweets in (2013)", "~5K/s avg · 12K+/s peaks"], ["Timeline reads (2013)", "~300K/s"], ["Home timeline", "800 entries × 3 copies"], ["Read time (p50)", "~5 ms"], ["Fan-out to 1M followers", "~3.5 s median"]],
      lesson: "Look at your read/write ratio. If reads win by 50×, precompute at write time, but watch for the few cases (huge accounts) where precomputing explodes.",
      src: [["Snowflake (archived source and README)", "https://github.com/twitter-archive/snowflake/tree/snowflake-2010", "Twitter · 2010"], ["Timelines at Scale (talk)", "https://www.infoq.com/presentations/Twitter-Timeline-Scalability/", "Raffi Krikorian, InfoQ · 2013"], ["The architecture Twitter uses to deal with 150M active users (talk write-up)", "https://highscalability.com/the-architecture-twitter-uses-to-deal-with-150m-active-users/", "High Scalability · July 2013"]],
      links: [["📰 Textbook news feed", "cases.html#feed"], ["🗄️ IDs, sharding & more", "data.html"]],
    },
  };

  /* ===================================================================== */
  const WEB = ["w1", "w2", "w3", "w4"], MC = ["m1", "m2", "m3", "m4"];
  const META = {
    id: "meta", kind: "built", em: "⚡", t: "Meta", sub: "memcache at scale",
    cam: { pos: [-6, 32, 36], target: [-4, 0, 2] },
    build(d) {
      d.node("us", "people", -27, 2, "👥 users", { c: "blue" });
      [-9, -3, 3, 9].forEach((z, i) => { d.node(WEB[i], "server", -15, z, null, { c: "blue", h: 2.8 }); d.node(MC[i], "server", -3, z, null, { c: "red", h: 2.4 }); d.wire("us", WEB[i]); });
      d.tag("🌐 web servers", [-15, 5, -12.5]); d.tag("⚡ memcache", [-3, 4.6, -12.5]);
      d.node("db", "db", 12, 0, "🗄️ MySQL database", { c: "green", s: 1.3 });
      d.node("gu", "server", -3, 16, "🕳️ Gutter pool", { c: "orange", h: 2, hidden: true });
      d.node("sq", "server", 12, 12, "📜 mcsqueal", { c: "purple", h: 2.4, hidden: true });
    },
    steps: [
      { text: "Facebook's memcache (from a 2013 paper) is a <b>look-aside cache</b>. A web server asks memcache first. On a miss it reads the database, then puts the answer in the cache for next time. The whole system handled billions of requests per second.",
        loop: true, run: async (d, al) => {
          await d.route(["us", "w2", "m2"], { color: "yellow", dur: 0.7 }); d.pop("m2", "❌ miss"); await d.send("m2", "w2", { color: "red", dur: 0.6 });
          await d.send("w2", "db", { color: "green", label: "SELECT", dur: 0.9 }); await d.send("db", "w2", { color: "green", dur: 0.9 }); await d.send("w2", "m2", { color: "green", label: "set", dur: 0.6 });
          await d.route(["us", "w3", "m2"], { color: "yellow", dur: 0.6 }); d.pop("m2", "✅ hit!", { bg: "#d3f9d8" }); await sleep(1200);
        } },
      { text: "Writes go to the database, and then the web server <b>deletes</b> the cached copy instead of updating it. A delete is safe to repeat, and the next reader refills the cache.",
        loop: true, run: async (d, al) => { await d.send("w1", "db", { color: "orange", label: "UPDATE", dur: 1 }); await d.send("w1", "m2", { color: "orange", label: "DELETE key", dur: 0.8 }); d.pop("m2", "🗑️ gone"); await sleep(1600); } },
      { text: "<b>Thundering herd</b>: a very popular key gets deleted. Hundreds of web servers miss at the same moment, and they <b>all</b> run to the database together. 🐘💥",
        pre: (d) => d.state("db", "warn"),
        loop: true, run: async (d, al) => { WEB.forEach((w, i) => d.send(w, "m2", { color: "red", dur: 0.6, delay: i * 0.1 })); await sleep(900); if (!al()) return; for (let i = 0; i < 12; i++) d.send(WEB[i % 4], "db", { color: "red", dur: 1, delay: i * 0.08 }); await sleep(1600); d.pop("db", "🥵 overloaded", { bg: "#ffc9c9" }); await sleep(1200); } },
      { text: "Fix: <b>leases</b>. On a miss, memcache hands out a 64-bit <b>lease token</b>, but only one per key every 10 seconds. Everyone else hears: “wait a moment and try again.”",
        pre: (d) => d.state("db", null),
        loop: true, run: async (d, al) => {
          WEB.forEach((w, i) => d.send(w, "m2", { color: "yellow", dur: 0.6, delay: i * 0.1 })); await sleep(1000); if (!al()) return;
          d.send("m2", "w1", { color: "yellow", label: "🎟️ token", dur: 0.7 }); ["w2", "w3", "w4"].forEach((w) => d.pop(w, "⏳ wait")); await sleep(800);
          await d.send("w1", "db", { color: "green", dur: 0.8 }); await d.send("db", "w1", { color: "green", dur: 0.8 }); await d.send("w1", "m2", { color: "green", label: "set + 🎟️", dur: 0.7 });
          ["w2", "w3", "w4"].forEach((w, i) => d.send(w, "m2", { color: "green", dur: 0.5, delay: i * 0.1 })); await sleep(800); d.pop("m2", "✅ hits!", { bg: "#d3f9d8" }); await sleep(1400);
        } },
      { text: "The token holder usually refills the cache within milliseconds, so the waiters' retries hit. Facebook watched hot keys for a week: peak database queries fell from <b>17,000/s to 1,300/s</b>.",
        pre: (d) => d.state("db", "good"),
        loop: true, run: async (d, al) => { for (let i = 0; i < 8 && al(); i++) { d.route(["us", pick(WEB), pick(MC)], { color: "green", dur: 0.6 }); await sleep(230); } d.pop("db", "17K/s → 1.3K/s 😌", { bg: "#d3f9d8" }); await sleep(1300); } },
      { text: "Leases also stop <b>stale sets</b>. If the data changes while someone is still refilling, the delete cancels their token, and their old value is rejected instead of being cached.",
        pre: (d) => d.state("db", null),
        loop: true, run: async (d, al) => {
          await d.send("m2", "w3", { color: "yellow", label: "🎟️ token", dur: 0.7 }); d.send("w3", "db", { color: "gray", label: "slow read…", dur: 2.6 });
          await d.send("w1", "db", { color: "orange", label: "UPDATE", dur: 0.8 }); await d.send("w1", "m2", { color: "orange", label: "DELETE", dur: 0.7 }); d.pop("m2", "🚫 token cancelled", { bg: "#ffc9c9" });
          await sleep(1100); if (!al()) return; await d.send("w3", "m2", { color: "gray", label: "set old value", dur: 0.8 }); d.pop("m2", "❌ rejected", { bg: "#ffc9c9" }); await sleep(1500);
        } },
      { text: "If a memcache server dies, clients retry on a small spare <b>Gutter</b> pool (about 1% of the servers) instead of hammering the database. It cut the errors users see by 99%.",
        pre: (d) => { d.state("m3", "down"); d.show("gu"); },
        loop: true, run: async (d, al) => {
          await d.send("w3", "m3", { color: "red", dur: 0.6 }); d.pop("m3", "… no reply", { bg: "#ff8787" }); await sleep(500); if (!al()) return;
          await d.send("w3", "gu", { color: "orange", dur: 0.8 }); d.pop("gu", "❌ miss"); await d.send("w3", "db", { color: "green", dur: 0.8 }); await d.send("w3", "gu", { color: "green", label: "set (expires soon)", dur: 0.8 });
          await d.send("w4", "gu", { color: "green", dur: 0.7 }); d.pop("gu", "✅ hit", { bg: "#d3f9d8" }); await sleep(1400);
        } },
      { text: "Who sends all those deletes after a write? A daemon called <b>mcsqueal</b> reads the database's commit log and sends the deletes to the memcache servers, in batches, even across regions.",
        pre: (d) => { d.state("m3", null); d.show("sq"); },
        loop: true, run: async (d, al) => { await d.send("w1", "db", { color: "orange", label: "UPDATE", dur: 0.9 }); await d.send("db", "sq", { color: "purple", label: "📜 commit log", dur: 0.9 }); MC.forEach((m, i) => d.send("sq", m, { color: "purple", label: i ? null : "DELETE", dur: 1.1, delay: i * 0.1 })); await sleep(2400); } },
    ],
    card: {
      title: "Scaling Memcache at Facebook",
      problem: "A read-heavy site with a huge fan-out: one page needs many cached items. Popular keys that changed often caused thundering herds and stale data in the cache.",
      built: ["A demand-filled look-aside cache: read memcache, fall back to the database", "Delete-on-write instead of update-on-write", "Leases: one 64-bit refill token per key every 10 s, so the rest wait instead of stampeding", "Gutter pool: spare servers that take over for failed ones", "mcsqueal: invalidations taken from the database commit log", "mcrouter: a proxy that routes memcache requests"],
      nums: [["Scale (2013)", "billions of requests/s · trillions of items"], ["Lease token", "64-bit, per key"], ["Tokens per key", "1 every 10 s"], ["Peak DB queries for hot keys", "17K/s → 1.3K/s"], ["Gutter pool size", "~1% of a cluster"], ["Errors users see (Gutter)", "−99%"]],
      lesson: "A cache can hurt the database it protects: when many readers miss at the same moment, they all stampede it. Make one reader refill the cache while the others wait.",
      src: [["Scaling Memcache at Facebook (NSDI '13 paper)", "https://www.usenix.org/system/files/conference/nsdi13/nsdi13-final170_update.pdf", "USENIX NSDI · 2013"]],
      links: [["⚡ Caching basics", "scaling.html"], ["🛡️ Failures & retries", "reliability.html"]],
    },
  };

  /* ===================================================================== */
  const SHARDS = ["sh1", "sh2", "sh3", "sh4"];
  const MP = { pos: [-18, 24, 26], target: [-16, 0, 0] }, DBZ = { pos: [14, 32, 34], target: [13, 0, 3] };
  function rectTo(d, o) { if (o.c != null) S.rect.material.color.copy(d.C(o.c)); if (o.x != null) { S.rx = o.x; if (d.instant) S.rect.position.x = o.x; } }
  const FIGMA = {
    id: "figma", kind: "built", em: "🎨", t: "Figma", sub: "multiplayer & sharding",
    cam: MP,
    build(d) {
      d.node("u1", "laptop", -27, -9, "🧑‍🎨 Ana", { c: "pink" });
      d.node("u2", "laptop", -27, 4, "🧑‍💻 Bo", { c: "blue" });
      d.node("mp", "server", -14, -3, "🧠 1 process per open file", { c: "purple" });
      d.wire("u1", "mp"); d.wire("u2", "mp");
      d.part(d.box(11, 0.2, 6), 0xffffff, d.root, [-15, 0.1, 10]);
      S.rect = d.part(d.rbox(3, 0.6, 2, 0.12), 0xadb5bd, d.root, [-17, 0.5, 10]); S.rx = -17;
      d.tag("🖼️ the shared file", [-15, 2.6, 13.6]);
      d.onFrame((dt) => (S.rect.position.x += (S.rx - S.rect.position.x) * Math.min(1, dt * 4)));
      d.node("app", "server", -3, 4, "🖥️ app servers", { c: "blue" });
      d.node("px", "server", 5, 4, "🧭 DBProxy", { c: "teal", h: 2.6, hidden: true });
      d.node("pg", "db", 14, 4, "🐘 Postgres", { c: "blue", s: 1.3 });
      d.node("v1", "db", 14, -8, "🐘 more tables", { c: "blue", hidden: true });
      d.node("v2", "db", 14, 16, "🐘 more tables", { c: "blue", hidden: true });
      SHARDS.forEach((s, i) => d.node(s, "db", 26, -9 + i * 7, "🍕 shard " + (i + 1), { c: "purple", s: 0.8, hidden: true }));
    },
    steps: [
      { text: "When you open a Figma file, your browser connects to a server over a <b>WebSocket</b>. Each open file gets its <b>own server process</b>, and everyone editing that file talks to the same one.",
        loop: true, run: async (d, al) => { d.send("u1", "mp", { color: "pink", dur: 0.8 }); await d.send("u2", "mp", { color: "blue", dur: 0.8, delay: 0.3 }); d.send("mp", "u1", { color: "purple", dur: 0.8 }); await d.send("mp", "u2", { color: "purple", dur: 0.8 }); await sleep(600); } },
      { text: "Every object is a bag of <b>properties</b>: x, y, color, text… The server remembers the latest value of each property and passes every change on to everyone else.",
        loop: true, run: async (d, al) => { await d.send("u1", "mp", { color: "pink", label: "x = 12", dur: 0.9 }); rectTo(d, { x: -13 }); await d.send("mp", "u2", { color: "purple", label: "x = 12", dur: 0.9 }); await sleep(900); if (!al()) return; await d.send("u1", "mp", { color: "pink", label: "x = 8", dur: 0.9 }); rectTo(d, { x: -17 }); await d.send("mp", "u2", { color: "purple", label: "x = 8", dur: 0.9 }); await sleep(900); } },
      { text: "Ana makes the box pink and Bo makes it blue at almost the same moment. Same object, same property: the <b>last change to reach the server wins</b>. Everyone ends up seeing blue.",
        loop: true, run: async (d, al) => {
          rectTo(d, { c: 0xadb5bd });
          d.send("u1", "mp", { color: "pink", label: "color = pink", dur: 1, onArrive: () => rectTo(d, { c: 0xf783ac }) });
          await d.send("u2", "mp", { color: "blue", label: "color = blue", dur: 1, delay: 0.45, onArrive: () => rectTo(d, { c: 0x4dabf7 }) });
          d.pop("mp", "🏁 blue arrived last: blue wins"); d.send("mp", "u1", { color: "blue", dur: 0.9 }); await d.send("mp", "u2", { color: "blue", dur: 0.9 }); await sleep(1500);
        } },
      { text: "Change <b>different</b> properties and both changes survive: Ana moves the box while Bo recolors it.",
        loop: true, run: async (d, al) => {
          rectTo(d, { c: 0x4dabf7, x: -17 }); await sleep(500); if (!al()) return;
          d.send("u1", "mp", { color: "pink", label: "x = 12", dur: 1, onArrive: () => rectTo(d, { x: -13 }) });
          await d.send("u2", "mp", { color: "blue", label: "color = yellow", dur: 1, delay: 0.3, onArrive: () => rectTo(d, { c: 0xffd43b }) });
          d.pop("mp", "✅ both kept", { bg: "#d3f9d8" }); await sleep(1800);
        } },
      { text: "Your own edits show up instantly. Until the server confirms them, your screen ignores older clashing changes, so nothing flickers. The design was <b>inspired by CRDTs</b>, but because the server is the referee, it can stay simpler.",
        loop: true, run: async (d, al) => {
          rectTo(d, { c: 0xf783ac }); d.pop("u1", "✨ instant", { bg: "#d3f9d8" });
          d.send("u1", "mp", { color: "pink", label: "color = pink", dur: 1.4 }); await d.send("mp", "u1", { color: "gray", label: "older: blue", dur: 0.8 }); d.pop("u1", "🙈 ignored (not confirmed yet)");
          await sleep(900); if (!al()) return; await d.send("mp", "u1", { color: "green", label: "✅ confirmed", dur: 0.8 }); await sleep(1300);
        } },
      { text: "Files are saved in databases. From 2020, Figma's database stack grew about <b>100×</b>. It started as one Postgres on AWS's biggest machine. Step one: <b>vertical partitioning</b>, moving groups of tables to their own databases (about a dozen by the end of 2022).",
        cam: DBZ,
        pre: (d) => d.show(["v1", "v2"]),
        loop: true, run: async (d, al) => { for (let i = 0; i < 6 && al(); i++) { d.send("app", ["pg", "v1", "v2"][i % 3], { color: "blue", dur: 0.8 }); await sleep(350); } await sleep(700); } },
      { text: "Some single tables reached several terabytes and billions of rows, and one table can't be split vertically. So in late 2022: <b>horizontal sharding</b>. Rows are split by a shard key (like a user, file or org ID), hashed so rows spread evenly instead of piling onto one shard.",
        pre: (d) => d.show(SHARDS),
        loop: true, run: async (d, al) => { d.pop("pg", "🐘 one table is too big!", { bg: "#ffc9c9" }); for (let i = 0; i < 8 && al(); i++) { d.send("pg", SHARDS[i % 4], { color: "purple", label: i < 4 ? "rows" : null, dur: 0.9 }); await sleep(260); } await sleep(1000); } },
      { text: "A new service, <b>DBProxy</b>, reads each SQL query and sends it to the right shard. A query without a shard key goes to <b>every</b> shard, and the answers are merged. The first sharded table shipped in September 2023, after about 9 months of work.",
        pre: (d) => d.show("px"),
        loop: true, run: async (d, al) => {
          await d.send("app", "px", { color: "teal", label: "file 42?", dur: 0.7 }); await d.send("px", "sh2", { color: "teal", dur: 0.7 }); await d.send("sh2", "px", { color: "green", dur: 0.7 }); await d.send("px", "app", { color: "green", dur: 0.7 });
          await sleep(500); if (!al()) return;
          await d.send("app", "px", { color: "orange", label: "no shard key", dur: 0.7 }); d.pop("px", "📣 ask every shard");
          SHARDS.forEach((s) => d.send("px", s, { color: "orange", dur: 0.7 })); await sleep(900); if (!al()) return;
          SHARDS.forEach((s) => d.send(s, "px", { color: "green", dur: 0.7 })); await sleep(900); d.pop("px", "🧺 merged", { bg: "#d3f9d8" }); await sleep(1200);
        } },
    ],
    card: {
      title: "Figma multiplayer and Postgres sharding",
      problem: "Many people edit one design at the same time, live. Later, the databases behind every file grew about 100× in four years, until single tables were too big for one machine.",
      built: ["One server process per open file; browsers connect over WebSockets", "Per-property “last writer wins”, with the server deciding the order", "Instant local edits; unconfirmed clashes are ignored to avoid flicker", "Vertical partitioning first, then horizontal sharding by user, file or org ID", "Logical sharding (views, quick rollback) before moving data physically", "DBProxy: parses SQL, routes to shards, scatters and gathers when needed"],
      nums: [["Database growth since 2020", "~100×"], ["Vertical splits (end 2022)", "~a dozen databases"], ["Largest tables", "several TB, billions of rows"], ["First sharded table", "Sept 2023 (~9 months)"], ["Common queries the proxy supports", "~90%"], ["Overhead of the view layer (load tests)", "under 10%"]],
      lesson: "Pick the simplest model that works for <b>your</b> shape. A central referee made a full CRDT unnecessary, and splitting databases in small, reversible steps made a scary migration safe.",
      src: [["How Figma's multiplayer technology works", "https://www.figma.com/blog/how-figmas-multiplayer-technology-works/", "Figma blog · October 2019"], ["How Figma's databases team lived to tell the scale", "https://www.figma.com/blog/how-figmas-databases-team-lived-to-tell-the-scale/", "Figma blog · March 2024"]],
      links: [["🔬 CRDTs & clocks", "deep.html"], ["🗄️ Sharding", "data.html"]],
    },
  };

  /* ===================================================================== */
  /* Magic Pocket: Dropbox's own block storage */
  const OSD = ["o1", "o2", "o3", "o4", "o5", "o6"];
  const DROPBOX = {
    id: "dropbox", kind: "built", em: "📦", t: "Dropbox", sub: "Magic Pocket",
    cam: { pos: [0, 32, 40], target: [0, 0, 1] },
    build(d) {
      d.node("you", "laptop", -29, -4, "💻 your files", { c: "blue" });
      d.node("s3", "cloud", -15, -13, "☁️ Amazon S3", { c: "white" });
      d.node("fe", "server", -14, 3, "🚪 Frontend", { c: "blue" });
      d.node("bi", "db", -3, -14, "📇 Block Index (MySQL)", { c: "purple", s: 0.85 });
      d.wire("you", "fe"); d.wire("fe", "s3");
      S.plates = [d.part(d.box(21, 0.1, 26), 0xffd43b, d.root, [13, 0.06, -1.5], { opacity: 0.35, shadow: false }), d.part(d.box(7, 0.1, 18), 0x99e9f2, d.root, [30, 0.06, -1], { opacity: 0.45, shadow: false })];
      S.plates.forEach((m) => (m.visible = false));
      OSD.forEach((id, i) => d.node(id, "server", 6 + (i % 3) * 7, -2 + Math.floor(i / 3) * 9, null, { c: "gray", h: 2.6, hidden: true }));
      d.node("rt", "db", 6, -11, "🗂️ Replication Table", { c: "teal", s: 0.65, hidden: true });
      d.node("ms", "mini", 20, -11, "👷 Master", { c: "orange", hidden: true });
      S.tCell = d.tag("🧱 one cell (~50 PB) · 🗄️ OSDs", [13, 4.6, 12], { hidden: true });
      d.node("z2a", "server", 30, -6, null, { c: "gray", h: 2.2, hidden: true });
      d.node("z2b", "server", 30, 4, null, { c: "gray", h: 2.2, hidden: true });
      S.tZone = d.tag("🗺️ a second zone", [30, 4.2, -10], { hidden: true });
      S.file = d.part(d.rbox(4.4, 0.6, 3, 0.15), 0x4dabf7, d.root, [-22, 0.3, 13]);
      S.blks = [0xf783ac, 0xffd43b, 0x3bc9db, 0x9775fa].map((c, i) => { const m = d.part(d.rbox(1.3, 1.3, 1.3, 0.12), c, d.root, [-25.6 + i * 2.4, 0.65, 13]); m.visible = false; return m; });
      S.tBlk = d.tag("🧩 blocks of up to 4 MB, each named by its hash", [-22, 3.4, 10.4], { hidden: true });
    },
    steps: [
      { text: "Dropbox kept file data on <b>Amazon S3</b> and metadata in its own data centers. By 2016 it had over 500 million signups and <b>500 PB</b> of user data (it was 40 PB in 2012). For speed and cost at that scale, it built its own storage system: <b>Magic Pocket</b>.",
        loop: true, run: async (d, al) => { await d.route(["you", "fe", "s3"], { color: "blue", label: "📄", dur: 0.8 }); await d.send("s3", "fe", { color: "blue", dur: 0.8 }); await sleep(700); } },
      { text: "Work started in summer 2013. On Feb 27, 2015 Dropbox first served files purely from its own machines, then raced to install racks in three regions, moving data at over half a terabit per second. <b>90%</b> was in-house by Oct 7, 2015, three weeks ahead of the goal.",
        pre: (d) => { S.plates[0].visible = true; d.show([...OSD, "rt", "ms"]); S.tCell.userData.show(true); },
        loop: true, run: async (d, al) => { for (let i = 0; i < 10 && al(); i++) { d.send("s3", pick(OSD), { color: "yellow", dur: 1.1, label: i === 0 ? "🚚 moving out" : null }); await sleep(170); } await sleep(900); } },
      { text: "How it works: files are cut into <b>blocks</b> of up to 4 MB, compressed, encrypted and named by their <b>SHA-256 hash</b>. Same content, same name: before storing a block, Dropbox checks whether it already has it.",
        cam: { pos: [-20, 17, 31], target: [-19, 0, 9] },
        pre: (d) => { S.file.visible = false; S.blks.forEach((m) => (m.visible = true)); S.tBlk.userData.show(true); },
        loop: true, run: async (d, al) => { const names = ["🔑 9f2c…", "🔑 a07e…", "🔑 3b1d…", "🔑 e44a…"]; for (let i = 0; i < 4 && al(); i++) { d.pop([-25.6 + i * 2.4, 1.4, 13], names[i]); await sleep(450); } if (!al()) return; await d.send([-22, 1.4, 13], "fe", { color: "teal", label: "blocks", dur: 1 }); await sleep(900); } },
      { text: "Blocks are packed into 1 GB <b>buckets</b>, and each bucket is kept as a <b>volume</b> on several <b>OSDs</b>: storage boxes holding over a petabyte each (8+ PB per rack). A <b>cell</b> holds about 50 PB. To grow, add another cell.",
        run: async (d, al) => { for (const o of OSD) { if (!al()) return; d.pop(o, "💽 1 PB+"); d.pulse(o); await sleep(300); } } },
      { text: "A write: the Frontend asks the <b>Block Index</b> “do we have this block?”, picks an open volume, asks the <b>Replication Table</b> which OSDs hold it, and writes to <b>all</b> of them. Each OSD saves to disk before saying yes. Last, the Block Index records hash → cell, bucket.",
        loop: true, run: async (d, al) => {
          await d.send("you", "fe", { color: "blue", label: "📦 block", dur: 0.7 }); await d.send("fe", "bi", { color: "purple", label: "have it?", dur: 0.7 }); await d.send("bi", "fe", { color: "purple", label: "no", dur: 0.6 });
          await d.send("fe", "rt", { color: "teal", label: "which OSDs?", dur: 0.7 }); await d.send("rt", "fe", { color: "teal", dur: 0.6 });
          d.send("fe", "o1", { color: "blue", dur: 0.8 }); d.send("fe", "o3", { color: "blue", dur: 0.8 }); await d.send("fe", "o5", { color: "blue", dur: 0.8 }); if (!al()) return;
          ["o1", "o3", "o5"].forEach((o) => d.pop(o, "💾 saved")); await sleep(700);
          await d.send("fe", "bi", { color: "green", label: "hash → cell, bucket", dur: 0.8 }); await sleep(900);
        } },
      { text: "Every block is kept in at least <b>two zones</b> (Dropbox had clusters in the western, central and eastern US) and copied to the other zone within about a second. New blocks are simply copied; later, data is <b>erasure-coded</b>, which protects it with much less extra space.",
        pre: (d) => { S.plates[1].visible = true; d.show(["z2a", "z2b"]); S.tZone.userData.show(true); },
        loop: true, run: async (d, al) => { await d.send("fe", "o2", { color: "blue", dur: 0.8 }); await d.send("o2", pick(["z2a", "z2b"]), { color: "teal", label: "copy < 1 s", dur: 1 }); await sleep(600); } },
      { text: "Disks die every day. If an OSD is offline for <b>15 minutes</b>, the cell's <b>Master</b> closes its volumes and plans a repair: the copies come from hundreds of OSDs at once, so recovery is quick. The Master isn't in the data path, so reads keep working even while it's down.",
        pre: (d) => d.state("o4", "down"),
        loop: true, run: async (d, al) => { d.pop("o4", "💀 offline 15 min", { bg: "#ff8787" }); await sleep(800); if (!al()) return; d.pop("ms", "📋 repair plan", { bg: "#d3f9d8" }); await sleep(600); const ok = OSD.filter((o) => o !== "o4"); for (let i = 0; i < 8 && al(); i++) { const a = pick(ok); d.send(a, pick(ok.filter((o) => o !== a)), { color: "purple", dur: 0.8, arc: 2 }); await sleep(160); } await sleep(1200); } },
      { text: "The target: over <b>99.9999999999%</b> durability per year (twelve nines) and over 99.99% availability. The team's lesson was to keep it simple: one Master per cell, plain sharded MySQL instead of a fancy distributed hash table, and retries instead of quorum protocols.",
        pre: (d) => { d.state("o4", null); d.state(OSD, "good"); },
        loop: true, run: async (d, al) => { for (let i = 0; i < 6 && al(); i++) { d.route(["you", "fe", pick(OSD)], { color: "green", dur: 0.6 }); await sleep(300); } await sleep(900); } },
    ],
    card: {
      title: "Magic Pocket: Dropbox's own exabyte storage",
      problem: "Dropbox stored hundreds of petabytes of file content on Amazon S3. At that scale it wanted full control of performance and better costs, so it built its own block store and moved the data over without losing any.",
      built: ["Immutable blocks (up to 4 MB) named by their SHA-256 hash", "Block Index: a big sharded MySQL cluster mapping hash → cell, bucket", "Cells of ~50 PB, each with storage boxes (OSDs), a Replication Table and one Master", "Writes go to every OSD in a volume; if one fails, retry somewhere else", "At least two zones per block, copied within a second; erasure coding for older data", "Automatic repair, spread over hundreds of OSDs"],
      nums: [["User data (2016)", "500 PB (40 PB in 2012)"], ["Signups (2016)", "500M+"], ["Served in-house", "90% by Oct 7, 2015"], ["Migration peak", "> 0.5 Tbps"], ["Block", "up to 4 MB"], ["Bucket", "1 GB"], ["Cell", "~50 PB raw"], ["One OSD", "> 1 PB (8+ PB per rack)"], ["Repair starts after", "15 min offline"], ["Durability target", "> 99.9999999999% / year"]],
      lesson: "At huge scale, simple can beat clever: one coordinator per cell and boring MySQL were easier to trust than a fully distributed protocol.",
      src: [["Scaling to exabytes and beyond", "https://dropbox.tech/infrastructure/magic-pocket-infrastructure", "Dropbox Tech · March 2016"], ["Inside the Magic Pocket", "https://dropbox.tech/infrastructure/inside-the-magic-pocket", "Dropbox Tech · May 2016"]],
      links: [["🗄️ Replication", "data.html#repl"], ["🗄️ Sharding", "data.html#shard"]],
    },
  };

  /* ===================================================================== */
  /* Stripe: four kinds of rate limiters */
  const WK = ["w1", "w2", "w3", "w4", "w5", "w6"], W5 = WK.slice(0, 5);
  function tokenBucket(d, x, z) {
    const b = { n: 8, t: 0, meshes: [] };
    b.meshes.push(d.part(d.cyl(1.5, 1.2, 2.3, 20), 0x3bc9db, d.root, [x, 1.15, z], { opacity: 0.35, shadow: false }));
    b.coins = []; for (let i = 0; i < 8; i++) b.coins.push(d.part(d.cyl(0.65, 0.65, 0.2, 16), 0xfcc419, d.root, [x, 0.15 + i * 0.26, z], { em: 0xfcc419, ei: 0.25 }));
    b.meshes.push(...b.coins); b.meshes.forEach((m) => (m.visible = false));
    return b;
  }
  const take = (k) => { const b = S.tok[k]; if (b.n > 0) { b.n--; return true; } return false; };
  const STRIPE = {
    id: "stripe", kind: "built", em: "🚦", t: "Stripe", sub: "rate limiters",
    cam: { pos: [-5, 32, 39], target: [-4, 0, 2] },
    build(d) {
      d.node("a", "laptop", -29, -10, "🛍️ shop A", { c: "blue" });
      d.node("b", "laptop", -29, 2, "🤖 runaway test script", { c: "red" });
      d.node("c", "laptop", -29, 14, "🛍️ shop B", { c: "green" });
      d.node("rl", "server", -12, 2, "🚦 limiters", { c: "orange" });
      d.node("redis", "db", -12, -11, "⚡ Redis", { c: "red", s: 0.75 });
      WK.forEach((w, i) => d.node(w, "server", 3 + (i % 3) * 8, -4 + Math.floor(i / 3) * 10, null, { c: "blue", h: 2.6 }));
      d.tag("🧰 API servers", [11, 4.6, -8]);
      d.node("pay", "db", 29, 1, "💳 payments", { c: "green" });
      ["a", "b", "c"].forEach((x) => d.wire(x, "rl")); d.wire("rl", "redis"); WK.forEach((w) => { d.wire("rl", w); d.wire(w, "pay"); });
      S.tok = { a: tokenBucket(d, -21, -10), b: tokenBucket(d, -21, 2) };
      S.tTok = d.tag("🪣 a token bucket per user", [-21, 4, -2.5], { hidden: true });
      d.onFrame((dt) => { if (!S.tokOn) return; Object.values(S.tok).forEach((b) => { b.t += dt; if (b.t > 0.8) { b.t = 0; b.n = Math.min(8, b.n + 1); } b.coins.forEach((m, i) => (m.visible = i < b.n)); }); });
      S.used = 0; S.slots = [];
      for (let i = 0; i < 20; i++) { const m = d.part(d.rbox(0.9, 0.5, 0.9, 0.08), 0xdee2e6, d.root, [3.5 + (i % 10) * 1.65, 0.25, -12.4 + Math.floor(i / 10) * 1.4]); m.visible = false; S.slots.push(m); }
      S.tSlots = d.tag("🎟️ 20 slots: requests in progress", [11, 2.4, -15], { hidden: true });
      d.onFrame(() => { if (S.slots[0].visible) S.slots.forEach((m, i) => m.material.color.copy(d.C(i < S.used ? 0xff6b6b : 0xdee2e6))); });
      S.tRes = d.tag("🛡️ kept for critical calls", [19, 4.4, 9.5], { hidden: true });
    },
    steps: [
      { text: "Stripe's API takes payments for many businesses. Sometimes one user's script runs wild (often in test mode) and floods the API. Without limits, <b>everyone</b> slows down. 🐢",
        pre: (d) => d.state(W5.concat("w6"), "warn"),
        loop: true, run: async (d, al) => { for (let i = 0; i < 14 && al(); i++) { d.route(["b", "rl", pick(WK)], { color: "red", dur: 0.5 }); await sleep(110); } if (!al()) return; await d.route(["a", "rl", pick(WK)], { color: "blue", label: "🐢 slow…", dur: 1.5 }); await sleep(600); } },
      { text: "Limiter #1, the most important: the <b>request rate limiter</b> (N requests per second per user, short bursts allowed). It works like a <b>token bucket</b>: each request takes a token, tokens drip back in at a steady rate, and an empty bucket means “429: Too Many Requests”. In one month it turned away <b>millions</b> of requests.",
        pre: (d) => { d.state(WK, null); S.tokOn = true; Object.values(S.tok).forEach((b) => b.meshes.forEach((m) => (m.visible = true))); S.tTok.userData.show(true); },
        loop: true, run: async (d, al) => {
          for (let i = 0; i < 14 && al(); i++) {
            const who = i % 5 === 4 ? "a" : "b";
            d.send(who, "rl", { color: who === "a" ? "blue" : "red", dur: 0.45, onArrive: () => { if (!al()) return; if (take(who)) d.send("rl", pick(WK), { color: "green", dur: 0.6 }); else { d.pop("rl", "🚫 429", { bg: "#ffc9c9", life: 1 }); d.send("rl", who, { color: "red", dur: 0.45 }); } } });
            await sleep(170);
          }
          await sleep(900);
        } },
      { text: "Limiter #2, the <b>concurrent requests limiter</b>: not “1,000 per second” but “only <b>20</b> in progress at once”. It protects slow, expensive endpoints, where waiting users retry and make the pile even bigger. That month it turned away about 12,000 requests.",
        pre: () => { S.slots.forEach((m) => (m.visible = true)); S.tSlots.userData.show(true); },
        loop: true, run: async (d, al) => {
          S.used = 0;
          for (let i = 0; i < 25 && al(); i++) {
            await d.send(pick(["a", "c"]), "rl", { color: "orange", dur: 0.3 }); if (!al()) return;
            if (S.used < 20) { S.used++; d.send("rl", "w1", { color: "orange", dur: 0.5 }); } else { d.pop("rl", "⏳ 20 in progress: try later", { bg: "#ffc9c9", life: 1.2 }); d.send("rl", "a", { color: "red", dur: 0.45 }); }
          }
          await sleep(1000);
          for (let i = 0; i < 20 && al(); i++) { S.used = Math.max(0, S.used - 1); await sleep(80); }
          await sleep(500);
        } },
      { text: "Load shedder #1, <b>fleet usage</b>: requests are critical (create a charge) or not (list charges). A share of the servers, say 20%, is always kept for critical calls. Non-critical traffic beyond its 80% gets “503”.",
        pre: (d) => { S.slots.forEach((m) => (m.visible = false)); S.tSlots.userData.show(false); d.state("w6", "info"); S.tRes.userData.show(true); },
        loop: true, run: async (d, al) => {
          for (let i = 0; i < 8 && al(); i++) { if (i % 3 === 0) d.route(["c", "rl", "w6"], { color: "green", label: "💳 charge", dur: 0.5 }); else d.route(["a", "rl", pick(W5)], { color: "gray", label: i === 1 ? "📋 list" : null, dur: 0.5 }); await sleep(320); }
          if (!al()) return; await d.send("b", "rl", { color: "gray", label: "📋 list", dur: 0.5 }); d.pop("rl", "503: non-critical is full", { bg: "#ffc9c9" }); await d.send("rl", "b", { color: "red", dur: 0.5 }); await sleep(800);
        } },
      { text: "Load shedder #2, the last line of defense: <b>worker utilization</b>. Traffic has 4 levels: critical, POSTs, GETs and test mode. When servers get too busy they shed <b>test mode</b> first, then more if needed, and bring traffic back slowly so it doesn't flap. That month: only 100 rejections.",
        pre: (d) => { d.state("w6", null); S.tRes.userData.show(false); d.state(WK, "warn"); },
        loop: true, run: async (d, al) => {
          const kinds = [["green", "critical"], ["blue", "POST"], ["yellow", "GET"], ["gray", "test"]];
          for (let i = 0; i < 10 && al(); i++) {
            const [c, k] = kinds[i % 4];
            d.send(pick(["a", "b", "c"]), "rl", { color: c, label: i < 4 ? k : null, dur: 0.5, onArrive: () => { if (!al()) return; if (k === "test") d.pop("rl", "🗑️ test mode shed first"); else d.send("rl", pick(WK), { color: c, dur: 0.6 }); } });
            await sleep(330);
          }
          await sleep(900);
        } },
      { text: "Rolling limiters out safely: if the limiter or Redis breaks, <b>fail open</b> and let requests through. Return clear 429/503 errors, keep kill switches, and <b>dark-launch</b> each limiter first: watch what it <i>would</i> have blocked before it blocks anything.",
        pre: (d) => { d.state(WK, null); d.state("redis", "down"); },
        loop: true, run: async (d, al) => { await d.send("a", "rl", { color: "blue", dur: 0.6 }); await d.send("rl", "redis", { color: "red", label: "tokens?", dur: 0.6 }); d.pop("redis", "💤 no answer", { bg: "#ff8787" }); await sleep(700); if (!al()) return; d.pop("rl", "🟢 fail open", { bg: "#d3f9d8" }); await d.send("rl", pick(WK), { color: "green", dur: 0.6 }); await d.send(pick(WK), "pay", { color: "green", dur: 0.7 }); await sleep(800); } },
    ],
    card: {
      title: "Stripe's rate limiters and load shedders",
      problem: "An API used by many businesses has to stay up for everyone, even when one user's script runs wild or part of the system is struggling.",
      built: ["Request rate limiter: N requests per second per user, with short bursts", "Concurrent requests limiter: a cap on requests in progress at once", "Fleet usage load shedder: part of the fleet kept for critical requests", "Worker utilization load shedder: drops the lowest priority (test mode) first", "Token buckets, kept in Redis", "Fail open, clear errors, kill switches and dark launches"],
      nums: [["Limiter types in production", "4"], ["Request limiter rejections", "millions / month"], ["Concurrent limit (their example)", "20 in progress"], ["Concurrent limiter rejections", "~12,000 / month"], ["Fleet kept for critical (example)", "20%"], ["Worker shedder rejections", "~100 / month"], ["Error codes", "429 · 503"]],
      lesson: "Start with a simple per-user request limit, and add load shedders for bad days. Make the safety net itself safe: if the limiter breaks, let traffic through.",
      src: [["Scaling your API with rate limiters", "https://stripe.com/blog/rate-limiters", "Stripe blog · March 2017"]],
      links: [["🪣 Rate limits & token buckets", "reliability.html#rl"], ["📈 Rate limiting at scale", "scaling.html#rate"]],
    },
  };

  /* ===================================================================== */
  /* 💥 When it broke: Amazon S3, 2017 */
  const IDX = range("ix", 12), PLC = range("pl", 6), BILL = ["b0", "b1", "b2"], STO = ["st1", "st2", "st3"];
  const S3 = {
    id: "s3", kind: "broke", em: "🪣", t: "AWS S3", sub: "one typo, 2017",
    cam: { pos: [0, 32, 40], target: [0, 0, 1] },
    build(d) {
      d.node("u1", "people", -28, -6, null, { c: "blue" }); d.node("u2", "people", -28, 6, null, { c: "orange" });
      d.tag("🌐 websites & apps", [-28, 4.4, -10]);
      d.node("api", "server", -17, 0, "🪣 S3 front door", { c: "orange" });
      d.wire("u1", "api"); d.wire("u2", "api");
      IDX.forEach((id, i) => d.node(id, "mini", -6 + (i % 6) * 3.4, -14 + Math.floor(i / 6) * 3.4, null, { c: "blue" }));
      S.tIdx = d.tag("📇 index: where every object lives", [2.5, 3.8, -17]);
      PLC.forEach((id, i) => d.node(id, "mini", -6 + i * 3.4, -3, null, { c: "orange" }));
      d.tag("📦 placement: room for new objects", [18, 2.2, -3]);
      BILL.forEach((id, i) => d.node(id, "mini", -6 + i * 3.4, 6, null, { c: "green", h: 1.4 }));
      d.tag("💵 billing", [-2.6, 2.8, 3.8]);
      STO.forEach((id, i) => d.node(id, "db", 25, -12 + i * 9, null, { c: "orange", s: 0.9 }));
      d.tag("🗄️ the stored objects", [25, 4.6, -16]);
      d.node("eng", "laptop", 6, 15, "🧑‍💻 engineer + playbook", { c: "teal" });
      d.node("ec2", "server", -17, 15, "🖥️ EC2 · Lambda · EBS", { c: "purple", h: 2.4 });
      d.node("shd", "appliance", 19, 16, "🚦 status dashboard", { c: "white" });
      d.node("tw", "person", 28, 16, "🐦 updates on Twitter", { c: "blue", hidden: true });
      S.cells = [-4.3, 2.5, 9.3].map((x) => { const m = d.part(d.box(6.3, 0.1, 7.4), 0xffd43b, d.root, [x, 0.06, -12.3], { opacity: 0.5, shadow: false }); m.visible = false; return m; });
    },
    steps: [
      { text: "Amazon S3 stores files (“objects”) for a big part of the web. In the Northern Virginia region (us-east-1), every request first asks the <b>index subsystem</b> where an object lives. Uploads also ask the <b>placement subsystem</b> for free space.",
        loop: true, run: async (d, al) => {
          const ix = pick(IDX); await d.route([pick(["u1", "u2"]), "api", ix], { color: "blue", label: "GET", dur: 0.6 }); await d.send(ix, "api", { color: "blue", label: "📍 here", dur: 0.6 }); await d.send("api", pick(STO), { color: "green", dur: 0.8 });
          if (!al()) return; await d.route([pick(["u1", "u2"]), "api", pick(PLC)], { color: "orange", label: "PUT", dur: 0.6 }); await sleep(700);
        } },
      { text: "Feb 28, 2017, 9:37 AM (Pacific). The S3 billing system was running slowly. Following an established playbook, an engineer ran a command to remove <b>a small number of servers</b> from a billing subsystem.",
        pre: (d) => d.state(BILL, "warn"),
        run: async (d) => { d.pop("eng", "⌨️ remove a few billing servers"); await d.send("eng", "b1", { color: "teal", label: "remove", dur: 1.2 }); } },
      { text: "One input was <b>typed wrong</b>. The command removed far more servers, including big parts of the <b>index</b> and <b>placement</b> subsystems. With that much capacity gone, both needed a <b>full restart</b>, and S3 couldn't answer anything meanwhile.",
        pre: (d) => { const gone = [...IDX.filter((_, i) => i % 2), ...PLC.filter((_, i) => i % 2), "b1", "b2"]; d.state(BILL, null); d.show(gone, false); d.state([...IDX, ...PLC].filter((x) => !gone.includes(x)), "down"); S.gone = gone; },
        run: async (d, al) => { d.pop("eng", "😱 typo!", { bg: "#ffc9c9" }); for (const id of S.gone) { if (!al()) return; d.pop(id, "🗑️"); await sleep(120); } } },
      { text: "S3 in the region could not serve GET, LIST, PUT or DELETE. Other AWS services there that keep data in S3 broke too: the S3 console, launching new EC2 servers, EBS volumes restored from snapshots, Lambda… and many websites.",
        pre: (d) => d.state(["api", "ec2"], "warn"),
        loop: true, run: async (d, al) => { await d.send(pick(["u1", "u2"]), "api", { color: "red", dur: 0.6 }); d.pop("api", "❌ can't answer", { bg: "#ffc9c9" }); await d.send("ec2", "api", { color: "red", label: "need S3", dur: 0.8 }); d.pop("ec2", "❌ stuck", { bg: "#ffc9c9" }); await sleep(900); } },
      { text: "Even the AWS status dashboard got stuck: its admin console depended on S3! Until 11:37 AM, AWS posted updates on Twitter and in a banner instead.",
        pre: (d) => { d.show("tw"); d.state("shd", "warn"); },
        loop: true, run: async (d, al) => { await d.send("eng", "shd", { color: "red", label: "update status", dur: 0.9 }); d.pop("shd", "❌ needs S3", { bg: "#ffc9c9" }); await sleep(500); if (!al()) return; await d.send("eng", "tw", { color: "blue", label: "📣 post update", dur: 1 }); await sleep(900); } },
      { text: "The restart was slow. These subsystems hadn't been fully restarted in the big regions <b>for many years</b>, and S3 had grown enormously since. Servers came back one by one while safety checks validated all the metadata.",
        cam: { pos: [2, 22, 20], target: [2, 0, -8] },
        pre: (d) => { d.show([...IDX, ...PLC]); d.state([...IDX, ...PLC], "down"); },
        run: async (d, al) => { for (const ix of IDX) { if (!al()) return; d.state(ix, "info"); d.pop(ix, "🔍 checking"); await sleep(420); } } },
      { text: "12:26 PM: the index could answer GET, LIST and DELETE again, fully by 1:18 PM. Uploads (PUT) also need placement, which came back last, at <b>1:54 PM</b>: about 4 hours 17 minutes after the typo.",
        cam: { pos: [0, 32, 40], target: [0, 0, 1] },
        pre: (d) => { d.state(IDX, "good"); d.state("api", null); },
        run: async (d, al) => {
          for (let i = 0; i < 2; i++) { const ix = pick(IDX); await d.route([pick(["u1", "u2"]), "api", ix], { color: "green", label: "GET", dur: 0.6 }); await d.send(ix, "api", { color: "green", dur: 0.6 }); }
          await d.route(["u1", "api", "pl0"], { color: "orange", label: "PUT", dur: 0.6 }); d.pop("pl0", "⏳ still restarting"); await sleep(1600); if (!al()) return;
          d.state(PLC, "good"); d.state("ec2", null); d.pop("api", "✅ 1:54 PM: all back", { bg: "#d3f9d8" }); await d.route(["u2", "api", "pl2"], { color: "green", label: "PUT", dur: 0.6 });
        } },
      { text: "The fixes: the tool now removes capacity <b>more slowly</b> and <b>refuses</b> to take any subsystem below its minimum. Other tools got the same check. The index was split further into smaller <b>cells</b>, so restarting one is quicker, and the dashboard now runs across several regions.",
        pre: (d) => { d.state(PLC, "good"); d.state(["ec2", "shd", "api"], null); d.show(BILL); S.cells.forEach((m) => (m.visible = true)); S.tIdx.userData.set("📇 index, split into smaller cells"); },
        loop: true, run: async (d, al) => { await d.send("eng", "b1", { color: "teal", label: "remove 2", dur: 1 }); d.pop("b1", "✅ ok", { bg: "#d3f9d8" }); await sleep(700); if (!al()) return; await d.send("eng", "ix8", { color: "orange", label: "remove LOTS", dur: 1.1 }); d.pop("ix8", "🛑 below minimum: refused", { bg: "#ffc9c9" }); await sleep(1500); } },
    ],
    card: {
      title: "The Amazon S3 outage of 2017",
      problem: "A routine command, with one input typed wrong, removed far more servers than intended from S3 in us-east-1. Two core subsystems had to restart from scratch, and a big part of the web went down with them.",
      built: ["The capacity-removal tool now removes capacity more slowly", "It refuses to take any subsystem below its minimum required capacity", "Other operational tools were audited for the same kind of check", "The index is being split into smaller cells, to shrink the blast radius and speed up recovery", "The status dashboard's admin console now runs across several regions"],
      nums: [["Date", "Feb 28, 2017"], ["Wrong command", "9:37 AM PST"], ["Dashboard stuck until", "11:37 AM"], ["GET / LIST / DELETE start working", "12:26 PM"], ["Index fully back", "1:18 PM"], ["PUT works again", "1:54 PM (~4 h 17 min)"]],
      lesson: "A tool that can delete a lot should refuse to delete too much. And practise rare, scary operations like a full restart: growth quietly makes them slower.",
      src: [["Summary of the Amazon S3 Service Disruption in the Northern Virginia (US-EAST-1) Region", "https://aws.amazon.com/message/41926/", "AWS · 2017"]],
      links: [["🛡️ Failures & disaster recovery", "reliability.html#dr"], ["🗄️ Replication", "data.html#repl"]],
    },
  };

  /* ===================================================================== */
  /* 💥 When it broke: GitHub, October 2018 */
  const REPL = ["r1", "r2", "r3"];
  const GITHUB = {
    id: "github", kind: "broke", em: "🐙", t: "GitHub", sub: "43 seconds, 2018",
    cam: { pos: [0, 34, 40], target: [0, 0, 1] },
    build(d) {
      d.node("u", "people", -29, 0, "👩‍💻 developers", { c: "blue" });
      d.node("hub", "building", -18, 0, "🔀 East network hub", { c: "gray", h: 3 });
      d.part(d.box(21, 0.1, 18), 0x74c0fc, d.root, [1, 0.06, -1], { opacity: 0.3, shadow: false });
      d.part(d.box(10, 0.1, 18), 0xffa94d, d.root, [28, 0.06, -1], { opacity: 0.3, shadow: false });
      d.tag("🏢 East Coast data center", [1, 4.6, -11.5]); d.tag("🏢 West Coast data center", [28, 4.6, -11.5]);
      d.node("app", "server", -6, -5, "🖥️ app servers", { c: "blue" });
      d.node("dbE", "db", 4, -5, "👑 MySQL primary", { c: "blue" });
      REPL.forEach((r, i) => d.node(r, "mini", 9.5, -9 + i * 4, null, { c: "blue", h: 1.4, hidden: true }));
      d.node("oE", "mini", 4, 5, "🗳️ Orchestrator", { c: "purple" });
      d.node("dbW", "db", 28, -5, "🐬 MySQL copy", { c: "orange" });
      d.node("oW", "mini", 28, 5, "🗳️ Orchestrator", { c: "purple" });
      d.node("pc", "cloud", -3, 15, "☁️ East public cloud", { c: "white" });
      d.node("oC", "mini", 6, 16, "🗳️ Orchestrator", { c: "purple" });
      d.node("q", "server", -18, 14, "📬 webhooks & Pages builds", { c: "purple", h: 2.4 });
      d.node("bk", "db", 17, 15, "💾 backups (cloud storage)", { c: "gray", s: 0.8, hidden: true });
      d.wire("u", "hub"); S.cut = d.wire("hub", "app"); d.wire("app", "dbE"); d.wire("dbE", "dbW", 0x868e96); d.wire("app", "q");
      S.tCut = d.tag("✂️ link down for 43 s", [-12, 2.6, -4], { hidden: true, bg: "#ffc9c9" });
    },
    steps: [
      { text: "GitHub keeps issues, pull requests, logins and more in <b>MySQL</b> clusters (up to nearly 5 TB each, with up to dozens of read copies). Each cluster's <b>primary</b>, which takes the writes, sat in the East Coast data center next to the app servers. A tool called <b>Orchestrator</b> handles failover, deciding by vote (Raft).",
        loop: true, run: async (d, al) => { await d.route(["u", "hub", "app", "dbE"], { color: "green", label: "write", dur: 0.6 }); await d.send("dbE", "dbW", { color: "yellow", label: "copy", dur: 1.2 }); await sleep(600); } },
      { text: "Oct 21, 2018, 22:52 UTC. During planned work to replace failing 100G optical equipment, the link between the East Coast network hub and the main East data center dropped for <b>43 seconds</b>.",
        pre: (d) => { S.cut.visible = false; S.tCut.userData.show(true); },
        loop: true, run: async (d, al) => { await d.send("u", "hub", { color: "blue", dur: 0.7 }); d.pop("hub", "🔌 can't reach the data center", { bg: "#ffc9c9" }); await sleep(1500); } },
      { text: "In those 43 seconds, the Orchestrator nodes in the West and in the East public cloud could still talk. They had a majority, decided the East primary was gone, and <b>promoted the West Coast databases</b> to primary.",
        pre: (d) => { d.state("oE", "down"); d.setLabel("dbW", "👑 new primary (West)"); d.setLabel("dbE", "🐬 old primary"); },
        loop: true, run: async (d, al) => { d.send("oW", "oC", { color: "purple", label: "vote", dur: 0.9 }); await d.send("oC", "oW", { color: "purple", label: "vote", dur: 0.9 }); if (!al()) return; d.pop("oW", "🗳️ 2 of 3: promote the West!"); d.pulse("dbW"); await sleep(1600); } },
      { text: "The link came back, and the app servers, still in the East, now sent every write <b>across the country</b>, which most of the app wasn't built for. Worse, a few seconds of East writes had never reached the West, and the West quickly gathered writes the East didn't have. Neither copy was complete.",
        pre: (d) => { S.cut.visible = true; S.tCut.userData.show(false); d.state("oE", null); d.state(["dbE", "dbW"], "warn"); },
        loop: true, run: async (d, al) => { await d.route(["u", "hub", "app"], { color: "blue", dur: 0.5 }); await d.send("app", "dbW", { color: "orange", label: "write (cross-country)", dur: 2.2 }); d.pop("dbE", "⚠️ seconds of writes the West never got"); await sleep(900); if (!al()) return; d.pop("dbW", "⚠️ writes the East doesn't have"); await sleep(1200); } },
      { text: "23:07 UTC: deploys locked. 23:13: status red. Their rule was <b>protect user data first</b>, even if the site stays worse for longer. So webhooks and GitHub Pages builds were paused and left to queue up.",
        pre: (d) => d.state("q", "warn"),
        loop: true, run: async (d, al) => { for (let i = 0; i < 4 && al(); i++) { d.send("app", "q", { color: "purple", dur: 0.7 }); await sleep(250); } d.pop("q", "⏸️ queued", { bg: "#fff3bf" }); await sleep(1200); } },
      { text: "The plan: rebuild the East databases from <b>backups</b> (taken every 4 hours, kept in a public cloud), then let them catch up. Moving and unpacking many terabytes (download, decompress, checksum, load) took <b>hours</b>.",
        pre: (d) => d.show("bk"),
        loop: true, run: async (d, al) => { await d.send("bk", "dbE", { color: "gray", label: "💾 terabytes…", dur: 2.6, size: 1.3 }); d.pop("dbE", "📦 decompress · checksum · load"); await sleep(1300); } },
      { text: "Oct 22, 11:12 UTC: all primaries were back in the East, and the site got fast. But dozens of read copies were <b>hours behind</b>, so people saw stale pages, and catching up slowed as Europe and the US woke up. More read copies helped; at 16:24 the original layout was back.",
        pre: (d) => { d.state(["dbE", "dbW"], null); d.state("dbE", "good"); d.setLabel("dbE", "👑 MySQL primary"); d.setLabel("dbW", "🐬 MySQL copy"); d.show(REPL); d.state(REPL, "warn"); },
        run: async (d, al) => { for (const r of REPL) { if (!al()) return; d.pop(r, "⏳ hours behind"); await sleep(500); } await d.route(["u", "hub", "app", "dbE"], { color: "green", dur: 0.6 }); for (const r of REPL) d.send("dbE", r, { color: "yellow", dur: 0.9 }); await sleep(1600); if (!al()) return; d.state(REPL, "good"); d.pop("r2", "✅ caught up", { bg: "#d3f9d8" }); } },
      { text: "Then the backlog: over <b>5 million</b> webhook events and <b>80,000</b> Pages builds. About 200,000 webhook payloads had waited past their time limit and were dropped. Status went green at 23:03 UTC: <b>24 hours 11 minutes</b> after the 43-second blip.",
        pre: (d) => { d.state(REPL, "good"); d.state("q", "good"); },
        loop: true, run: async (d, al) => { for (let i = 0; i < 8 && al(); i++) { d.send("q", "u", { color: "purple", dur: 0.8, label: i === 0 ? "📬 catching up" : null }); await sleep(200); } await sleep(900); } },
    ],
    card: {
      title: "GitHub's 43-second network cut (2018)",
      problem: "A 43-second network cut let the failover tool move the database primaries to the other side of the country. Each side then held writes the other lacked, and restoring things without losing data took a full day.",
      built: ["Orchestrator configured to never promote a primary across regions", "A status page that shows each part of GitHub, not just green, yellow or red", "Faster work on serving from several data centers at once (active/active/active)", "Fault injection and chaos engineering to test failure scenarios early", "Careful reconciliation of the few writes that were never copied"],
      nums: [["Network cut", "43 seconds"], ["Service degraded", "24 h 11 min"], ["West-only writes before the decision", "~40 min"], ["Unreplicated writes (busiest cluster)", "954"], ["MySQL cluster size", "up to ~5 TB"], ["Backups", "every 4 hours"], ["Queued work", "5M+ webhooks · 80K Pages builds"], ["Webhook payloads dropped", "~200,000"]],
      lesson: "Automatic failover is only safe if the app can live with the result. Moving the primary across the country was allowed by the tool, but the app couldn't cope, and two half-complete copies can't simply be merged.",
      src: [["October 21 post-incident analysis", "https://github.blog/news-insights/company-news/oct21-post-incident-analysis/", "GitHub blog · October 2018"]],
      links: [["🗳️ Consensus & Raft", "patterns.html#raft"], ["🗄️ Replication", "data.html#repl"], ["🛡️ Failover", "reliability.html#failover"]],
    },
  };

  /* ===================================================================== */
  /* 💥 When it broke: Cloudflare, July 2019 */
  const POPS = range("p", 9), VIS = ["v0", "v1", "v2"];
  const CF_BARS = { pos: [-21, 17, 36], target: [-21, 4.5, 6] };
  const CLOUDFLARE = {
    id: "cloudflare", kind: "broke", em: "🛡️", t: "Cloudflare", sub: "one regex, 2019",
    cam: { pos: [-2, 34, 40], target: [-2, 0, 1] },
    build(d) {
      d.node("dev", "laptop", -28, -13, "🧑‍💻 rule author", { c: "teal" });
      d.node("ci", "server", -18, -13, "✅ CI tests", { c: "green", h: 2.6 });
      d.node("qs", "server", -8, -13, "⚡ Quicksilver", { c: "yellow" });
      d.wire("dev", "ci"); d.wire("ci", "qs");
      POPS.forEach((p, i) => d.node(p, "server", 8 + (i % 3) * 9.5, -12 + Math.floor(i / 3) * 9, null, { c: "orange", h: 2.4 }));
      d.tag("🌍 data centers in 180+ cities", [17.5, 4.8, -16]);
      VIS.forEach((v, i) => { d.node(v, "house", 8 + i * 9.5, 16, null, { c: ["red", "blue", "green"][i], s: 0.85 }); d.wire(v, "p" + (6 + i)); });
      d.tag("🏠 visitors", [17.5, 3.8, 19]);
      S.stage = [d.tag("🐶 DOG (staff only)", [8, 4.4, -12], { hidden: true }), d.tag("🐷 PIG (some free traffic)", [17.5, 4.4, -12], { hidden: true }), d.tag("🐤 canary", [27, 4.4, -12], { hidden: true })];
      d.node("eng", "person", -28, -1, "🧑‍🚒 SRE team", { c: "red", hidden: true });
      d.node("acc", "mini", -18, -1, "🔐 internal login", { c: "gray", hidden: true });
      S.bh = [0.01, 0.01, 0.01];
      S.bars = [[-28, 0xffd43b], [-21, 0xffa94d], [-14, 0xff6b6b]].map(([x, c]) => { const m = d.part(d.boxCol(3), c, d.root, [x, 0, 9], { scale: [1, 0.01, 1] }); m.visible = false; return m; });
      S.bt = [d.tag("x=x → 23 steps", [-28, 1.8, 11.5], { hidden: true }), d.tag("x= + 20 x's → 555", [-21, 3, 11.5], { hidden: true }), d.tag("20 x's, no = → 4,067", [-14, 11.4, 9], { hidden: true })];
      S.tLin = d.tag("📏 linear-time engine: no blow-up", [-21, 3, 11.5], { hidden: true });
      d.onFrame((dt) => S.bars.forEach((m, i) => (m.scale.y += (S.bh[i] - m.scale.y) * Math.min(1, dt * 3))));
    },
    steps: [
      { text: "Cloudflare sits in front of millions of websites, with data centers in 180+ cities (in 2019). Every web request passes its <b>WAF</b> (web application firewall), which checks it against thousands of rules. Many rules are <b>regular expressions</b>.",
        loop: true, run: async (d, al) => { for (let i = 0; i < 3 && al(); i++) { const v = VIS[i]; await d.send(v, "p" + (6 + i), { color: "green", dur: 0.6 }); d.pop("p" + (6 + i), "✅ checked"); } await sleep(800); } },
      { text: "Rules ship fast on purpose, because new attacks spread fast: 476 rule changes in 60 days, about one every 3 hours. They go out through <b>Quicksilver</b>, a key-value store that reaches every machine in the world in about <b>2.3 seconds</b> (p99).",
        loop: true, run: async (d, al) => { await d.route(["dev", "ci", "qs"], { color: "yellow", label: "rule", dur: 0.6 }); POPS.forEach((p) => d.send("qs", p, { color: "yellow", dur: 0.8 })); await sleep(1500); } },
      { text: "July 2, 2019, 13:42 UTC: a small rule change to catch cross-site scripting. It was in “simulate” mode (log only, block nothing), but simulated rules still <b>run</b>. The tests checked what gets blocked, not how much CPU a rule uses, so they passed. Seconds later it was everywhere.",
        run: async (d, al) => { await d.send("dev", "ci", { color: "teal", label: "XSS rule", dur: 0.8 }); d.pop("ci", "✅ tests pass", { bg: "#d3f9d8" }); await sleep(700); await d.send("ci", "qs", { color: "teal", dur: 0.6 }); POPS.forEach((p) => d.send("qs", p, { color: "red", dur: 0.8 })); } },
      { text: "The rule's regex contained <code>.*(?:.*=.*)</code>. A backtracking engine tries every way to split the text between the <code>.*</code> parts. Cloudflare counted the steps: 23 for <code>x=x</code>, 555 with 20 x's after the =, and <b>4,067</b> for 20 x's with no = at all. It blows up fast.",
        cam: CF_BARS,
        pre: (d) => { S.bars.forEach((m) => (m.visible = true)); S.bh = [0.35, 1.4, 10.2]; if (d.instant) S.bars.forEach((m, i) => (m.scale.y = S.bh[i])); S.bt.forEach((t) => t.userData.show(true)); } },
      { text: "That regex ran on <b>every CPU core</b> serving web traffic, in every city, and they all hit ~100%. Visitors everywhere got <b>502 errors</b>, and Cloudflare lost about 80% of its traffic. At first the team suspected a brand-new kind of attack.",
        cam: { pos: [-2, 34, 40], target: [-2, 0, 1] },
        pre: (d) => { S.bars.forEach((m) => (m.visible = false)); S.bt.forEach((t) => t.userData.show(false)); d.state(POPS, "warn"); },
        loop: true, run: async (d, al) => { for (let i = 0; i < 3 && al(); i++) { const p = "p" + (6 + i); await d.send(VIS[i], p, { color: "red", dur: 0.5 }); d.pop(p, "502 🔥", { bg: "#ffc9c9" }); } await sleep(900); } },
      { text: "14:00: the WAF was found to be the cause. 14:02: “global terminate” it! But Cloudflare's own login service was down too, so engineers couldn't reach their control panel (some credentials had even expired) and had to use a rarely used bypass. 14:07: WAF off everywhere. By 14:09 traffic and CPU were back to normal.",
        pre: (d) => d.show(["eng", "acc"]),
        run: async (d, al) => {
          await d.send("eng", "acc", { color: "red", dur: 0.8 }); d.pop("acc", "🔒 can't log in", { bg: "#ffc9c9" }); await sleep(1200);
          await d.send("eng", "qs", { color: "orange", label: "bypass → 🛑 kill WAF", dur: 1.4 }); POPS.forEach((p) => d.send("qs", p, { color: "green", dur: 0.8 })); await sleep(900); if (!al()) return;
          d.state(POPS, "good"); d.pop("p4", "😮‍💨 back to normal", { bg: "#d3f9d8" });
        } },
      { text: "27 minutes of outage. Fixes: put back the CPU guard for regexes (removed by mistake weeks earlier), check all 3,868 rules, add CPU profiling to the tests, and switch to a regex engine with run-time guarantees (re2 or Rust's), whose time grows only <b>linearly</b> with the input.",
        cam: CF_BARS,
        pre: (d) => { d.state(POPS, null); d.show(["eng", "acc"], false); S.bars.forEach((m) => (m.visible = true)); S.bh = [0.35, 0.8, 0.8]; if (d.instant) S.bars.forEach((m, i) => (m.scale.y = S.bh[i])); S.tLin.userData.show(true); } },
      { text: "And rule changes now roll out in <b>stages</b>, like Cloudflare's other software: a staff-only site (DOG), then some free traffic (PIG), then canary sites, then the world. Emergency global pushes stay possible for active attacks.",
        cam: { pos: [-2, 34, 40], target: [-2, 0, 1] },
        pre: () => { S.bars.forEach((m) => (m.visible = false)); S.tLin.userData.show(false); S.stage.forEach((t) => t.userData.show(true)); },
        loop: true, run: async (d, al) => {
          for (const p of ["p0", "p1", "p2"]) { await d.send("qs", p, { color: "yellow", dur: 0.8 }); d.pop(p, "✅ fine"); await sleep(500); if (!al()) return; }
          POPS.slice(3).forEach((p) => d.send("qs", p, { color: "green", dur: 0.9 })); await sleep(1600);
        } },
    ],
    card: {
      title: "The Cloudflare regex outage (2019)",
      problem: "One new firewall rule contained a regular expression that could backtrack enormously. Pushed worldwide in seconds, it pinned every CPU serving web traffic, and sites behind Cloudflare showed errors for 27 minutes.",
      built: ["The CPU guard for runaway regexes was put back (a refactor had removed it)", "All 3,868 managed rules were checked for heavy backtracking", "CPU profiling for every rule in the test suite", "A move to a regex engine with run-time guarantees (re2 or Rust regex)", "Staged rollouts for rule changes, keeping emergency global pushes for active attacks", "A way to run the dashboard and API without Cloudflare's own edge in an emergency"],
      nums: [["Outage", "27 min (13:42–14:09 UTC)"], ["Traffic lost at worst", "~80%"], ["CPU on web-serving cores", "~100%"], ["Quicksilver push (p99)", "~2.3 s worldwide"], ["Rule changes in 60 days", "476"], ["Rules checked after", "3,868"], ["Steps: x=x / 20 x's / no =", "23 / 555 / 4,067"]],
      lesson: "Fast global deploys make fast global outages. Even urgent changes need a canary, and code that runs on every request needs a limit on how much work it may do.",
      src: [["Details of the Cloudflare outage on July 2, 2019", "https://blog.cloudflare.com/details-of-the-cloudflare-outage-on-july-2-2019/", "Cloudflare blog · July 2019"]],
      links: [["🚀 Safe deploys", "reliability.html#deploy"], ["🔧 CI/CD", "cloud.html#cicd"]],
    },
  };

  /* ===================================================================== */
  /* 💥 When it broke: Facebook, October 2021 */
  const FB_DC = { pos: [16, 22, 30], target: [20, 0, 4] };
  const FACEBOOK = {
    id: "facebook", kind: "broke", em: "📵", t: "Facebook", sub: "gone for 6 hours, 2021",
    cam: { pos: [0, 32, 40], target: [0, 0, 2] },
    build(d) {
      d.node("u1", "people", -29, -4, null, { c: "blue" }); d.node("u2", "people", -29, 8, null, { c: "pink" });
      d.tag("📱 people opening the apps", [-29, 4.4, 2]);
      d.node("res", "server", -17, 10, "🔎 DNS resolvers (1.1.1.1, 8.8.8.8…)", { c: "gray", h: 2.6 });
      d.node("net", "cloud", -16, -9, "🌐 internet routes (BGP)", { c: "white" });
      d.node("e1", "building", -5, -10, "🏢 edge site", { c: "teal", h: 3 }); d.node("e2", "building", -5, 8, "🏢 edge site", { c: "teal", h: 3 });
      d.node("dn1", "server", 1.5, -10, "📒 DNS", { c: "yellow", h: 2.2 }); d.node("dn2", "server", 1.5, 8, "📒 DNS", { c: "yellow", h: 2.2 });
      d.node("dc1", "building", 24, -9, "🏭 data center", { c: "blue", h: 6 }); d.node("dc2", "building", 24, 8, "🏭 data center", { c: "blue", h: 6 });
      S.bb = [["e1", "dc1"], ["e1", "dc2"], ["e2", "dc1"], ["e2", "dc2"], ["dc1", "dc2"]].map(([a, b]) => d.wire(a, b, 0xffa94d));
      S.tBB = d.tag("🧵 the backbone: Facebook's own fiber", [12, 2.4, -1]);
      d.node("eng", "laptop", 12, 17, "🧑‍💻 maintenance job", { c: "teal" });
      d.node("aud", "mini", 3, 17, "🧐 audit tool", { c: "purple" });
      d.node("tech", "person", 30, 16, "🧑‍🔧 engineers on site", { c: "orange", hidden: true });
    },
    steps: [
      { text: "Opening Facebook, Instagram or WhatsApp starts with DNS: “what's the address of facebook.com?” The answer comes from Facebook's own DNS servers at its smaller edge sites. Then your request rides Facebook's <b>backbone</b>, its own fiber network, to a big data center.",
        loop: true, run: async (d, al) => { await d.route(["u1", "res", "dn1"], { color: "yellow", label: "facebook.com?", dur: 0.7 }); await d.route(["dn1", "res", "u1"], { color: "yellow", label: "📍 address", dur: 0.7 }); if (!al()) return; await d.route(["u1", "e1", "dc1"], { color: "green", dur: 0.8 }); await sleep(600); } },
      { text: "To be found, the DNS servers' addresses are <b>announced</b> to the rest of the internet with BGP: “reach these addresses through me”. A safety rule: if a DNS site can't reach the data centers, it assumes something is wrong with it and <b>stops announcing</b>, so traffic goes to a healthy site.",
        loop: true, run: async (d, al) => { d.send("dn1", "net", { color: "teal", label: "📢 reach me here", dur: 1 }); await d.send("dn2", "net", { color: "teal", dur: 1, delay: 0.3 }); await sleep(1100); } },
      { text: "Oct 4, 2021, routine maintenance: a command was run to <b>check</b> how much backbone capacity was available. By mistake it took down <b>every</b> backbone connection. An audit tool is supposed to stop commands like that, but a bug let it through.",
        run: async (d, al) => {
          await d.send("eng", "aud", { color: "teal", label: "📝 check capacity", dur: 1 }); d.pop("aud", "🐞 looks fine…"); await sleep(800);
          await d.send("aud", "dc2", { color: "red", dur: 1 }); if (!al()) return;
          S.bb.forEach((m) => (m.visible = false)); S.tBB.userData.set("✂️ the whole backbone is down"); d.pop("dc1", "✂️ disconnected", { bg: "#ffc9c9" }); d.pop("dc2", "✂️ disconnected", { bg: "#ffc9c9" });
        } },
      { text: "Every DNS site now saw no data centers, decided it was unhealthy, and <b>withdrew</b> its BGP routes. The DNS servers were still running, but nobody could reach them. From outside, Facebook simply vanished (Cloudflare saw it start around 15:40 UTC).",
        pre: (d) => { S.bb.forEach((m) => (m.visible = false)); S.tBB.userData.set("✂️ the whole backbone is down"); d.state(["dn1", "dn2"], "warn"); },
        loop: true, run: async (d, al) => { d.send("dn1", "net", { color: "gray", label: "🙈 withdraw", dur: 1 }); await d.send("dn2", "net", { color: "gray", dur: 1, delay: 0.3 }); d.pop("net", "❓ no route to Facebook", { bg: "#ffc9c9" }); await sleep(1300); } },
      { text: "Resolvers like 1.1.1.1 and 8.8.8.8 could only answer <b>SERVFAIL</b>. Apps retried and people kept refreshing: Cloudflare's resolver saw about <b>30×</b> its usual number of queries.",
        pre: (d) => d.state("res", "warn"),
        loop: true, run: async (d, al) => { for (let i = 0; i < 8 && al(); i++) { const u = pick(["u1", "u2"]); d.send(u, "res", { color: "red", dur: 0.5, onArrive: () => al() && d.send("res", u, { color: "red", dur: 0.5 }) }); await sleep(150); } d.pop("res", "SERVFAIL ×30", { bg: "#ffc9c9" }); await sleep(900); } },
      { text: "Inside, the same cut broke the tools engineers normally use, and remote access too. So people had to go to the data centers <b>in person</b>. Those buildings and their routers are designed to be hard to get into and hard to change, which slowed the fix down.",
        cam: FB_DC,
        pre: (d) => d.show("tech"),
        run: async (d, al) => { for (const [t, w] of [["🪪 badge in", 900], ["🔐 secure access", 1100], ["🛠️ fix the routers", 1100]]) { if (!al()) return; d.pop("tech", t); await sleep(w); } } },
      { text: "Around 21:00 UTC the routes came back, and facebook.com worked again by about 21:20: almost <b>six hours</b> later. Services were switched back on <b>gradually</b>: power use had dropped by tens of megawatts per data center, and a sudden surge could hurt power systems and caches. Their regular “storm” drills paid off.",
        cam: { pos: [0, 32, 40], target: [0, 0, 2] },
        pre: (d) => { S.bb.forEach((m) => (m.visible = true)); S.tBB.userData.set("🧵 the backbone: back up"); d.state(["dn1", "dn2", "res"], null); },
        run: async (d, al) => {
          d.send("dn1", "net", { color: "teal", label: "📢 we're back", dur: 1 }); await d.send("dn2", "net", { color: "teal", dur: 1 });
          for (const dc of ["dc1", "dc2"]) { if (!al()) return; d.pop(dc, "⚡ load up, slowly"); for (let i = 0; i < 3; i++) { d.route([pick(["u1", "u2"]), pick(["e1", "e2"]), dc], { color: "green", dur: 0.7 }); await sleep(500); } d.state(dc, "good"); }
        } },
    ],
    card: {
      title: "The day Facebook disappeared (2021)",
      problem: "A maintenance command cut Facebook's entire backbone. Its DNS servers then withdrew themselves from the internet, as designed, so Facebook, Instagram and WhatsApp couldn't be found for almost six hours, and the tools to fix it were down too.",
      built: ["A command meant to check capacity took down every backbone link, and a bug in the audit tool let it through", "DNS sites withdrew their routes when they couldn't reach a data center: right for one site, a blackout when all fail together", "Remote access was down, so engineers went onsite; security made that slower, a trade-off Meta says is worth it", "Services came back gradually to protect power systems and caches, as practised in “storm” drills", "Next: stronger testing and drills, including a backbone-down scenario"],
      nums: [["Date", "Oct 4, 2021"], ["Routing changes spike", "~15:40 UTC"], ["facebook.com unresolvable (1.1.1.1)", "~15:50 → 21:20 UTC"], ["Down for", "almost 6 hours"], ["Queries at a big resolver", "~30× normal"], ["Power dip per data center", "tens of megawatts"]],
      lesson: "A safety rule that's right for one machine can be wrong for all of them at once. And keep a way in that doesn't depend on the thing that's broken.",
      src: [["More details about the October 4 outage", "https://engineering.fb.com/2021/10/05/networking-traffic/outage-details/", "Engineering at Meta · October 2021"], ["Understanding how Facebook disappeared from the Internet", "https://blog.cloudflare.com/october-2021-facebook-outage/", "Cloudflare blog · October 2021"]],
      links: [["🌐 DNS deep dive", "cloud.html#dns"], ["🛡️ When things fail", "reliability.html#fail"]],
    },
  };

  /* ===================================================================== */
  /* Slack: real-time messaging */
  const CSV = range("cs", 6), CS_AT = (i) => [6 + Math.cos(i / 6 * Math.PI * 2) * 6.5, -2 + Math.sin(i / 6 * Math.PI * 2) * 6.5];
  const SLACK = {
    id: "slack", kind: "built", em: "📣", t: "Slack", sub: "real-time messages",
    cam: { pos: [0, 32, 40], target: [0, 0, 2] },
    build(d) {
      d.node("cA", "laptop", -29, -6, "🧑 Ana", { c: "pink" }); d.node("cB", "laptop", -29, 5, "🧑 Ben", { c: "blue" });
      d.node("cC", "laptop", 26, 16, "🧑 Chen (far away)", { c: "green" });
      d.node("web", "server", -18, -14, "🌐 Webapp (API)", { c: "gray", h: 2.6 });
      d.node("as", "server", -6, -14, "🧭 Admin Server", { c: "teal", h: 2.6 });
      d.node("gw1", "server", -17, 2, "🚪 Gateway · region 1", { c: "orange" });
      d.node("gw2", "server", 15, 15, "🚪 Gateway · region 2", { c: "orange" });
      d.part(new d.THREE.TorusGeometry(6.5, 0.14, 8, 72), 0x9775fa, d.root, [6, 0.12, -2], { rot: [Math.PI / 2, 0, 0], shadow: false });
      CSV.forEach((id, i) => { const [x, z] = CS_AT(i); d.node(id, "server", x, z, null, { c: "purple", h: 2.3 }); });
      S.tRing = d.tag("💍 Channel Servers on a hash ring", [6, 4.6, -10.8]);
      d.node("charm", "mini", 22, -12, "💍 CHARM (ring manager)", { c: "purple" });
      d.wire("cA", "gw1"); d.wire("cB", "gw1"); d.wire("cC", "gw2");
    },
    steps: [
      { text: "Every Slack app keeps one <b>WebSocket</b> open to a <b>Gateway Server</b> in its nearest region. The gateway knows your channels and <b>subscribes</b> to the Channel Servers that hold them.",
        loop: true, run: async (d, al) => { await d.send("cB", "gw1", { color: "blue", label: "🔌 WebSocket", dur: 0.9 }); for (const c of ["cs1", "cs3", "cs5"]) d.send("gw1", c, { color: "orange", label: c === "cs1" ? "subscribe" : null, dur: 0.9 }); await sleep(1300); } },
      { text: "Channels are spread over <b>Channel Servers</b> with <b>consistent hashing</b>: hash the channel ID, land on one server. A “channel” can also be a DM, a team, a file or a huddle. At peak, one server handles about <b>16 million</b> channels.",
        run: async (d, al) => { const names = ["#general", "#design", "DM 👋", "#random", "📄 file", "🎧 huddle"]; for (let i = 0; i < 6; i++) { if (!al()) return; d.pop("cs" + i, names[i]); d.pulse("cs" + i); await sleep(380); } } },
      { text: "Ana sends a message: the app calls the <b>Webapp</b>, which hands it to an <b>Admin Server</b>. That finds the channel's server on the ring, which sends it to <b>every gateway in the world</b> subscribed to the channel, and each gateway pushes it to its connected people.",
        loop: true, run: async (d, al) => {
          await d.route(["cA", "web", "as"], { color: "pink", label: "💬 hi team", dur: 0.7 }); await d.send("as", "cs4", { color: "purple", label: "#design → server 5", dur: 0.8 }); if (!al()) return;
          d.send("cs4", "gw1", { color: "pink", dur: 0.8 }); await d.send("cs4", "gw2", { color: "pink", dur: 1 }); d.send("gw1", "cB", { color: "pink", dur: 0.6 }); await d.send("gw2", "cC", { color: "pink", dur: 0.6 }); d.pop("cC", "💬 hi team"); await sleep(900);
        } },
      { text: "Typing indicators are <b>transient events</b>: they're never saved, so they skip the Webapp and database. App → gateway → channel server → every subscribed gateway → apps.",
        loop: true, run: async (d, al) => { d.pop("cA", "✍️ typing…"); await d.send("cA", "gw1", { color: "yellow", dur: 0.6 }); await d.send("gw1", "cs4", { color: "yellow", dur: 0.7 }); d.send("cs4", "gw1", { color: "yellow", dur: 0.7 }); await d.send("cs4", "gw2", { color: "yellow", dur: 0.9 }); d.send("gw1", "cB", { color: "yellow", dur: 0.5 }); await d.send("gw2", "cC", { color: "yellow", dur: 0.5 }); d.pop("cC", "Ana is typing…"); await sleep(800); } },
      { text: "If a channel server dies, <b>CHARM</b> (the ring manager) swaps in a fresh one, ready in <b>under 20 seconds</b>. Each team's channels are spread over all the servers, so only a few teams notice a short delay.",
        pre: (d) => d.state("cs2", "down"),
        loop: true, run: async (d, al) => { d.pop("cs2", "💥 unhealthy", { bg: "#ff8787" }); await sleep(700); if (!al()) return; await d.send("charm", "cs2", { color: "purple", label: "♻️ replace", dur: 1.1 }); d.state("cs2", "good"); d.pop("cs2", "✅ back in < 20 s", { bg: "#d3f9d8" }); await sleep(1600); if (!al()) return; d.state("cs2", "down"); } },
      { text: "Gateways run in many regions, so people connect close to home, and a bad region can be drained to the next good one. Result: tens of millions of channels per server, tens of millions of connected apps, and messages delivered across the world in about <b>500 ms</b>.",
        pre: (d) => { d.state("cs2", null); d.state(CSV, "good"); },
        loop: true, run: async (d, al) => { for (let i = 0; i < 6 && al(); i++) { const c = pick(CSV); d.send(c, pick(["gw1", "gw2"]), { color: "green", dur: 0.7 }); await sleep(200); } d.send("gw1", pick(["cA", "cB"]), { color: "green", dur: 0.5 }); await d.send("gw2", "cC", { color: "green", dur: 0.5 }); await sleep(700); } },
    ],
    card: {
      title: "How Slack sends messages in real time",
      problem: "Millions of channels, people online around the clock in every time zone, and every message has to reach everyone online in that channel right away.",
      built: ["One WebSocket per app, to a Gateway Server in the nearest region", "Channel Servers: in-memory, each owning a slice of channels by consistent hashing", "Admin Servers route messages from the Webapp to the right Channel Server", "Channel Servers fan out to every subscribed gateway worldwide", "CHARM manages the hash ring and replaces sick servers in under 20 s", "Presence Servers power the green “online” dots"],
      nums: [["Channels per server (peak)", "~16 million"], ["Replace a channel server", "< 20 s"], ["Delivery across the world", "~500 ms"], ["Connected apps", "tens of millions"], ["Busiest times", "around 11 am and 2 pm local"]],
      lesson: "Give each piece of work one owner (one channel → one server, by hashing), keep the hot data in memory, and push to people over connections that stay open.",
      src: [["Real-time Messaging", "https://slack.engineering/real-time-messaging/", "Slack Engineering · April 2023"]],
      links: [["💍 Consistent hashing", "data.html#ring"], ["⚡ Real-time & WebSockets", "toolbox.html#realtime"], ["💬 Textbook chat app", "cases.html#chat"]],
    },
  };

  /* ===================================================================== */
  /* Shopify: pods */
  const PODZ = [-12, 0, 12], POD_C = [0x9775fa, 0x3bc9db, 0xffa94d], PDB = ["pdb0", "pdb1", "pdb2"];
  const SHOPIFY = {
    id: "shopify", kind: "built", em: "🛍️", t: "Shopify", sub: "pods",
    cam: { pos: [0, 32, 40], target: [0, 0, 1] },
    build(d) {
      d.node("s1", "people", -29, -6, null, { c: "green" }); d.node("s2", "people", -29, 8, null, { c: "orange" });
      d.tag("🛒 shoppers", [-29, 4.4, 1]);
      d.node("sh", "server", -18, 1, "🎩 Sorting Hat", { c: "purple" });
      d.node("a1", "server", -7, -4, null, { c: "blue", h: 2.6 }); d.node("a2", "server", -7, 6, null, { c: "blue", h: 2.6 });
      d.tag("🖥️ shared app servers & workers", [-7, 4.6, -8.5]);
      d.node("big", "db", 10, 0, "🗄️ one huge MySQL", { c: "gray", s: 1.6 });
      S.plates = PODZ.map((z, k) => { const m = d.part(d.box(11, 0.1, 10), POD_C[k], d.root, [10.5, 0.06, z], { opacity: 0.35, shadow: false }); m.visible = false; return m; });
      PDB.forEach((id, k) => { d.node(id, "db", 8, PODZ[k], "🗄️ shard " + (k + 1), { c: "blue", s: 0.85, hidden: true }); d.node("pr" + k, "mini", 13.5, PODZ[k], null, { c: "red", hidden: true }); });
      S.dcA = d.tag("🏢 data center A", [10.5, 5.6, -18], { hidden: true });
      S.plateB = d.part(d.box(8, 0.1, 10), 0x3bc9db, d.root, [27, 0.06, 0], { opacity: 0.2, shadow: false }); S.plateB.visible = false;
      d.node("rdb", "db", 27, 0, "🗄️ pod 2's standby", { c: "gray", s: 0.85, hidden: true });
      S.dcB = d.tag("🏢 recovery data center B", [27, 4.4, -6.5], { hidden: true });
      d.wire("s1", "sh"); d.wire("s2", "sh"); d.wire("sh", "a1"); d.wire("sh", "a2");
    },
    steps: [
      { text: "Shopify runs millions of online shops on one platform. By 2015 it couldn't keep buying a <b>bigger</b> database server: one huge MySQL had hit its limits.",
        pre: (d) => d.state("big", "warn"),
        loop: true, run: async (d, al) => { for (let i = 0; i < 6 && al(); i++) { d.route([pick(["s1", "s2"]), "sh", pick(["a1", "a2"]), "big"], { color: "orange", dur: 0.6 }); await sleep(300); } d.pop("big", "🥵 no bigger box to buy", { bg: "#ffc9c9" }); await sleep(900); } },
      { text: "So they <b>sharded</b>: shops were split across several databases. That solved growth, but code like <code>with_each_shard</code> touched <b>every</b> shard, so if any shard went down, that feature broke for <b>all</b> shops.",
        pre: (d) => { d.state("big", null); d.show("big", false); d.show(PDB); d.state("pdb1", "down"); },
        loop: true, run: async (d, al) => { for (const p of PDB) d.send("a1", p, { color: p === "pdb1" ? "red" : "blue", label: p === "pdb0" ? "each shard…" : null, dur: 0.9 }); await sleep(1000); if (!al()) return; d.pop("a1", "❌ shard 2 down → fails for everyone", { bg: "#ffc9c9" }); await sleep(1500); } },
      { text: "2016: <b>pods</b>. A pod is a group of shops with its <b>own, fully isolated</b> databases and other datastores. App servers, job workers and load balancers are shared, but they only ever talk to <b>one pod at a time</b>. Nothing reaches across pods.",
        pre: (d) => { d.state("pdb1", null); S.plates.forEach((m) => (m.visible = true)); PDB.forEach((p, k) => d.setLabel(p, "🗄️ pod " + (k + 1))); d.show(["pr0", "pr1", "pr2"]); S.dcA.userData.show(true); },
        loop: true, run: async (d, al) => { for (let k = 0; k < 3 && al(); k++) { await d.route([pick(["s1", "s2"]), "sh", pick(["a1", "a2"]), PDB[k]], { color: ["purple", "teal", "orange"][k], dur: 0.55 }); } await sleep(700); } },
      { text: "Every web request and background job belongs to exactly <b>one</b> pod. The <b>Sorting Hat</b>, inside the load balancers, matches each request to its pod and adds a header. App servers read the header and connect only to that pod's datastores.",
        loop: true, run: async (d, al) => { const k = Math.floor(Math.random() * 3); await d.send(pick(["s1", "s2"]), "sh", { color: "gray", dur: 0.7 }); d.pop("sh", "🎩 pod " + (k + 1) + "!"); await sleep(500); if (!al()) return; await d.send("sh", pick(["a1", "a2"]), { color: ["purple", "teal", "orange"][k], label: "header: pod " + (k + 1), dur: 0.8 }); await d.send(pick(["a1", "a2"]), PDB[k], { color: ["purple", "teal", "orange"][k], dur: 0.7 }); await sleep(600); } },
      { text: "Now when a pod's database breaks, <b>only that pod's shops</b> are affected. Every other shop keeps selling: a failure can't spread into a platform-wide outage.",
        pre: (d) => d.state("pdb1", "down"),
        loop: true, run: async (d, al) => { for (let i = 0; i < 6 && al(); i++) { const k = i % 3; d.route([pick(["s1", "s2"]), "sh", pick(["a1", "a2"]), PDB[k]], { color: k === 1 ? "red" : "green", dur: 0.55 }); await sleep(380); } d.pop("pdb1", "❌ only pod 2", { bg: "#ffc9c9" }); await sleep(1000); } },
      { text: "Each pod has a pair of data centers: one active, one for recovery. The <b>Pod Mover</b> shifts a pod to its recovery data center in about <b>a minute</b>, without dropping requests or jobs. Emptying a whole data center is just moving its pods one by one.",
        cam: { pos: [10, 30, 36], target: [12, 0, 0] },
        pre: (d) => { d.state("pdb1", null); S.plateB.visible = true; d.show("rdb"); S.dcB.userData.show(true); },
        loop: true, run: async (d, al) => { d.state("rdb", null); d.setLabel("rdb", "🗄️ pod 2's standby"); await d.send("pdb1", "rdb", { color: "teal", label: "🚚 Pod Mover", dur: 1.6, size: 1.3 }); if (!al()) return; d.state("rdb", "good"); d.setLabel("rdb", "🗄️ pod 2 (active)"); d.pop("rdb", "✅ moved in ~1 min", { bg: "#d3f9d8" }); await d.route(["s2", "sh", "a2", "rdb"], { color: "teal", dur: 0.6 }); await sleep(1500); } },
    ],
    card: {
      title: "Shopify's pods",
      problem: "Sharding the database let Shopify grow, but code that touched every shard meant one bad shard could break a feature for every shop on the platform.",
      built: ["Pods: groups of shops, each with fully isolated datastores", "Shared app servers, workers and load balancers that only talk to one pod at a time", "Every request and job assigned to a single pod", "Sorting Hat: load-balancer rules that tag each request with its pod", "A pair of data centers per pod, and a Pod Mover to switch between them"],
      nums: [["Database sharded", "2015"], ["Pods designed", "2016"], ["Move a pod to its recovery site", "~1 minute"], ["Data centers per pod", "2 (active + recovery)"], ["Cross-pod requests allowed", "none"]],
      lesson: "Sharding spreads the load; isolation contains the damage. Make each unit of work depend on just one small, self-contained piece.",
      src: [["A Pods Architecture To Allow Shopify To Scale", "https://shopify.engineering/a-pods-architecture-to-allow-shopify-to-scale", "Shopify Engineering · March 2018"]],
      links: [["🗄️ Sharding", "data.html#shard"], ["🛡️ Failures & recovery", "reliability.html#dr"]],
    },
  };

  /* ===================================================================== */
  /* LinkedIn: Kafka */
  const PZ = [-9, 0, 9], LOGX = (i) => -15 + i * 1.75, LOGMAX = 14, BRK = ["k1", "k2", "k3"];
  function logAppend(d, p, c) {
    if (S.logs[p].length >= LOGMAX) logTrim(d, p, 6);
    const m = d.part(d.rbox(1.45, 1, 1.7, 0.1), c, d.root, [LOGX(S.logs[p].length), 0.5, PZ[p]]);
    m.userData.x = m.position.x; if (!d.instant) m.scale.setScalar(0.05);
    S.logs[p].push(m);
  }
  function logTrim(d, p, k) {
    S.logs[p].splice(0, k).forEach((m) => d.root.remove(m));
    S.logs[p].forEach((m, i) => (m.userData.x = LOGX(i)));
    if (p === 0) Object.keys(S.off).forEach((c) => (S.off[c] = Math.max(0, S.off[c] - k)));
  }
  const LINKEDIN = {
    id: "linkedin", kind: "built", em: "🪵", t: "LinkedIn", sub: "Kafka, 7 trillion a day",
    cam: { pos: [-2, 30, 37], target: [-1.5, 0, 1] },
    build(d) {
      d.node("p1", "server", -28, -6, "📱 app: page views", { c: "blue", h: 2.4 }); d.node("p2", "server", -28, 6, "📱 app: metrics", { c: "teal", h: 2.4 });
      S.logs = [[], [], []]; S.off = { a: 0, b: 0 };
      PZ.forEach((z, p) => { d.part(d.box(25.5, 0.08, 2.4), 0xf1f3f5, d.root, [LOGX(6.5), 0.04, z], { shadow: false }); d.tag("partition " + p, [-18.8, 1.6, z]); });
      BRK.forEach((b, p) => d.node(b, "server", 13, PZ[p], "🗄️ broker " + (p + 1), { c: "orange", h: 2.6 }));
      d.node("ca", "laptop", 27, -9, "📊 analytics", { c: "yellow" }); d.node("cb", "laptop", 27, 6, "🔔 notifications", { c: "pink" });
      const cone = new d.THREE.ConeGeometry(0.55, 1.1, 14);
      S.mk = { a: d.part(cone, 0xfcc419, d.root, [LOGX(0), 2.2, PZ[0] - 0.4], { rot: [Math.PI, 0, 0] }), b: d.part(cone, 0xf06595, d.root, [LOGX(0), 2.2, PZ[0] + 0.5], { rot: [Math.PI, 0, 0] }) };
      Object.values(S.mk).forEach((m) => (m.visible = false));
      d.node("ctl", "mini", 13, 17, "🧠 controller", { c: "purple", hidden: true });
      d.onFrame((dt) => {
        const k = Math.min(1, dt * 5);
        S.logs.forEach((row) => row.forEach((m) => { m.position.x += (m.userData.x - m.position.x) * k; if (m.scale.x < 1) m.scale.setScalar(Math.min(1, m.scale.x + dt * 4)); }));
        Object.entries(S.mk).forEach(([c, m]) => (m.position.x += (LOGX(S.off[c]) - m.position.x) * k));
      });
    },
    steps: [
      { text: "LinkedIn built <b>Kafka</b> in-house as a stream-processing platform and open-sourced it. Apps write <b>events</b> to it (page views, metrics, messages between services) and other systems read them. Kafka sits in the middle, so writers and readers never need to know about each other.",
        loop: true, run: async (d, al) => { for (let i = 0; i < 4 && al(); i++) { const p = Math.floor(Math.random() * 3); await d.send(pick(["p1", "p2"]), [LOGX(S.logs[p].length), 1, PZ[p]], { color: "blue", dur: 0.6 }); if (!al()) return; logAppend(d, p, 0x74c0fc); } await sleep(500); } },
      { text: "How Kafka works: a <b>topic</b> is split into <b>partitions</b>. Each partition is an <b>append-only log</b>: new messages only ever go on the end, and each gets the next number, its <b>offset</b>. Partitions are spread across servers called <b>brokers</b>.",
        pre: (d) => { for (let p = 0; p < 3; p++) while (S.logs[p].length < 5 + p) logAppend(d, p, 0x74c0fc); },
        loop: true, run: async (d, al) => { const p = Math.floor(Math.random() * 3), n = S.logs[p].length; await d.send(pick(["p1", "p2"]), [LOGX(n), 1, PZ[p]], { color: "yellow", label: "offset " + n, dur: 0.8 }); if (!al()) return; logAppend(d, p, 0xffd43b); await sleep(600); } },
      { text: "Readers (<b>consumers</b>) each remember their own offset and read at their own speed. Analytics can be far behind while notifications keep up, and neither slows the other or the writers.",
        pre: (d) => { Object.values(S.mk).forEach((m) => (m.visible = true)); S.off.a = 1; S.off.b = Math.max(0, S.logs[0].length - 1); },
        loop: true, run: async (d, al) => {
          logAppend(d, 0, 0x74c0fc); S.off.b = S.logs[0].length - 1; d.send([LOGX(S.off.b), 1, PZ[0]], "cb", { color: "pink", dur: 0.7 }); await sleep(500); if (!al()) return;
          if (S.off.a < S.logs[0].length - 1) { S.off.a++; d.send([LOGX(S.off.a), 1, PZ[0]], "ca", { color: "yellow", dur: 0.9 }); }
          await sleep(800);
        } },
      { text: "Each partition is <b>copied</b> to other brokers, so losing one broker loses no data. A <b>controller</b> keeps track of who leads what. LinkedIn's biggest clusters had over 140 brokers and a million replicas, which overloaded controllers until LinkedIn patched them to use less memory.",
        pre: (d) => d.show("ctl"),
        loop: true, run: async (d, al) => { for (const [a, b] of [["k1", "k2"], ["k2", "k3"], ["k3", "k1"]]) { if (!al()) return; d.send(a, b, { color: "orange", label: "📑 copy", dur: 0.9 }); await sleep(450); } d.send("ctl", pick(BRK), { color: "purple", dur: 0.8 }); await sleep(1100); } },
      { text: "Running it is the hard part. To stay available, only <b>one broker at a time</b> can be restarted, so slow restarts made deploys crawl, and LinkedIn sped them up. Its <b>maintenance mode</b> stops new partitions landing on a broker, so engineers can empty it and remove it cleanly.",
        pre: (d) => { d.state("k3", "info"); d.setLabel("k3", "🛠️ broker 3: maintenance"); },
        loop: true, run: async (d, al) => { d.pop("k3", "🚫 no new partitions"); await d.send("k3", "k1", { color: "orange", label: "move replicas out", dur: 1.1 }); await d.send("k3", "k2", { color: "orange", dur: 1 }); await sleep(1100); } },
      { text: "Scale in 2019: over <b>100 clusters</b>, 4,000+ brokers, 100,000+ topics and 7 million partitions, handling more than <b>7 trillion messages a day</b>. Around it: Brooklin mirrors data between clusters, and Cruise Control rebalances and self-heals clusters.",
        pre: (d) => { d.state("k3", null); d.setLabel("k3", "🗄️ broker 3"); d.state(BRK, "good"); },
        loop: true, run: async (d, al) => { for (let i = 0; i < 6 && al(); i++) { const p = Math.floor(Math.random() * 3); d.send(pick(["p1", "p2"]), [LOGX(S.logs[p].length), 1, PZ[p]], { color: "green", dur: 0.5, onArrive: () => al() && logAppend(d, p, 0x8ce99a) }); await sleep(220); } S.off.b = S.logs[0].length - 1; if (S.off.a < S.off.b) S.off.a++; await sleep(700); } },
    ],
    card: {
      title: "Kafka at LinkedIn",
      problem: "Many apps produce streams of events, and many systems need to read them. Wiring each writer to each reader doesn't scale, so LinkedIn built one shared, durable log in the middle and grew it to trillions of messages a day.",
      built: ["Kafka: topics split into partitions, each an append-only log", "Consumers track their own offsets, so they read at their own pace", "Partitions copied across brokers; a controller coordinates", "Patches for huge clusters: lighter controllers, faster broker restarts", "Maintenance mode for draining brokers; Cruise Control for rebalancing", "LinkedIn's own release branches, kept close to Apache Kafka"],
      nums: [["Messages per day (2019)", "> 7 trillion"], ["Clusters", "100+"], ["Brokers", "4,000+"], ["Topics", "100,000+"], ["Partitions", "7 million"], ["Biggest clusters", "140+ brokers · 1M replicas"]],
      lesson: "A shared log in the middle decouples writers from readers: each side can grow, lag or restart on its own. At scale, the day-to-day operating tools matter as much as the design.",
      src: [["How LinkedIn customizes Apache Kafka for 7 trillion messages per day", "https://engineering.linkedin.com/blog/2019/apache-kafka-trillion-messages", "LinkedIn Engineering · October 2019"]],
      links: [["📬 Queues & pub/sub", "patterns.html#queue"], ["📣 Pub/sub", "patterns.html#pubsub"]],
    },
  };

  /* ===================================================================== */
  /* 💥 When it broke: Roblox, October 2021 */
  const SVC = range("sv", 9), VOT = range("vt", 5), VT_AT = (i) => [12 + Math.cos(i / 5 * Math.PI * 2 - 1.57) * 4.5, -3 + Math.sin(i / 5 * Math.PI * 2 - 1.57) * 4.5];
  const ROBLOX = {
    id: "roblox", kind: "broke", em: "🧱", t: "Roblox", sub: "73 hours down, 2021",
    cam: { pos: [0, 32, 40], target: [0, 0, 1] },
    build(d) {
      d.node("pl1", "people", -29, -6, null, { c: "red" }); d.node("pl2", "people", -29, 6, null, { c: "blue" });
      d.tag("🎮 players", [-29, 4.4, 0]);
      d.node("gate", "server", -21, 0, "🚦 DNS steering", { c: "yellow", h: 2.4, hidden: true });
      SVC.forEach((id, i) => d.node(id, "server", -16 + (i % 3) * 6.5, -10 + Math.floor(i / 3) * 9, null, { c: "blue", h: 2.2 }));
      d.tag("🧩 hundreds of services", [-9.5, 4.4, -14.5]);
      VOT.forEach((id, i) => { const [x, z] = VT_AT(i); d.node(id, "mini", x, z, i === 0 ? "👑 leader" : null, { c: "purple" }); });
      d.tag("🗳️ Consul: 5 voters (+5 read-only)", [12, 3.8, -10.5]);
      d.node("nomad", "server", 27, -12, "📅 Nomad (scheduler)", { c: "teal", h: 2.4 });
      d.node("vault", "server", 27, 4, "🔐 Vault (secrets)", { c: "gray", h: 2.4 });
      d.node("mon", "laptop", 27, 15, "📈 monitoring", { c: "green" });
      d.node("cache", "server", -9.5, 17, "⚡ caches (~1B requests/s)", { c: "orange", h: 2.4 });
      ["nomad", "vault", "mon"].forEach((n) => d.wire(n, "vt0", 0xadb5bd));
      S.bolt = [d.part(d.box(8, 0.5, 1.4), 0xadb5bd, d.root, [12, 0.25, 9.5]), d.part(d.box(0.93, 0.6, 1.5), 0x51cf66, d.root, [8.47, 0.3, 9.5])];
      S.bolt.forEach((m) => (m.visible = false));
      S.tBolt = d.tag("💾 leader's BoltDB file: 4.2 GB, only 489 MB real data", [12, 2.2, 12], { hidden: true });
    },
    steps: [
      { text: "Roblox (2021): about 50 million players a day, on its own hardware: 18,000+ servers running 170,000 containers. Services find each other through <b>Consul</b> (“where is the chat service?”), and the scheduler (Nomad) and secrets store (Vault) depend on it too. Consul's 5 voters agree on changes using Raft.",
        loop: true, run: async (d, al) => { const s = pick(SVC); await d.send(s, pick(VOT), { color: "purple", label: "where is X?", dur: 0.8 }); await d.send(pick(VOT), s, { color: "purple", dur: 0.7 }); d.send(s, pick(SVC), { color: "blue", dur: 0.6 }); d.route([pick(["pl1", "pl2"]), pick(SVC)], { color: "green", dur: 0.8 }); await sleep(600); } },
      { text: "Oct 28, 13:37 (Pacific): Vault was slow and one Consul server had high CPU. Writes that normally took under 300 ms now took <b>2 seconds</b>. Suspecting bad hardware, the team replaced a server, then <b>all</b> of them with 128-core machines. It didn't help.",
        pre: (d) => d.state(VOT, "warn"),
        loop: true, run: async (d, al) => { d.pop("vt0", "🐌 writes: 2 s (normally < 300 ms)", { bg: "#ffc9c9" }); await sleep(900); if (!al()) return; d.pop("vt2", "🔁 new hardware…"); await sleep(1300); } },
      { text: "16:35: players dropped to half, then <b>everything</b> stopped. With Consul sick, services couldn't find each other, Nomad couldn't schedule containers, and Vault couldn't hand out secrets. Consul was a <b>single point of failure</b>.",
        pre: (d) => d.state([...SVC, "nomad", "vault"], "warn"),
        loop: true, run: async (d, al) => { for (let i = 0; i < 4 && al(); i++) { const s = pick(SVC); d.send(s, pick(VOT), { color: "red", dur: 0.8 }); d.pop(s, "❓ where is…?"); await sleep(400); } d.send(pick(["pl1", "pl2"]), pick(SVC), { color: "red", dur: 0.8 }); await sleep(900); } },
      { text: "Worse, the <b>monitoring</b> that would have explained the problem also depended on Consul. Flying half-blind, the team tried resetting Consul from a snapshot, blocking traffic, cutting services to single digits and checking health every 10 minutes instead of every 60 seconds. Consul kept falling over.",
        pre: (d) => d.state("mon", "warn"),
        loop: true, run: async (d, al) => { await d.send("mon", "vt0", { color: "red", label: "metrics?", dur: 0.9 }); d.pop("mon", "📉 no data", { bg: "#ffc9c9" }); await sleep(900); if (!al()) return; d.pop("vt0", "🔄 reset… still slow"); await sleep(1300); } },
      { text: "Root cause #1 (found 54 hours in): a new Consul <b>streaming</b> feature, switched on the day before for the traffic-routing service. Under very heavy reads <b>and</b> writes, it piled contention onto a single Go channel and writes blocked. Turning streaming off brought writes back to ~300 ms.",
        run: async (d, al) => {
          for (let i = 0; i < 12 && al(); i++) { d.send(pick(SVC), "vt0", { color: "red", dur: 0.7 }); await sleep(110); }
          d.pop("vt0", "🔒 contention", { bg: "#ffc9c9" }); await sleep(1500); if (!al()) return;
          d.pop("vt0", "🔕 streaming OFF", { bg: "#d3f9d8" }); d.state(VOT, "good"); await sleep(400);
        } },
      { text: "Root cause #2: some leaders were still slow. Consul keeps its Raft log in <b>BoltDB</b>. That file had grown to 4.2 GB with only 489 MB of real data, and its free-page list (7.8 MB) was rewritten on every append of 16 kB or less. The fix: keep those servers from staying leader, then compact the file.",
        cam: { pos: [12, 18, 26], target: [12, 0, 4] },
        pre: (d) => { d.state(VOT, "good"); d.state("vt0", "warn"); S.bolt.forEach((m) => (m.visible = true)); S.tBolt.userData.show(true); },
        loop: true, run: async (d, al) => { await d.send(pick(SVC), "vt0", { color: "purple", label: "16 kB write", dur: 0.8 }); d.pop([12, 1, 9.5], "✍️ + 7.8 MB freelist rewrite", { bg: "#ffc9c9" }); await sleep(1500); } },
      { text: "Coming back slowly: caches (normally ~1 billion requests a second) were rebuilt from scratch. Then players were let in through <b>DNS steering</b>, about 10% more at a time, while the team watched databases and caches. Oct 31, 16:45: everyone was back, <b>73 hours</b> after it started.",
        cam: { pos: [0, 32, 40], target: [0, 0, 1] },
        pre: (d) => { d.state([...SVC, "nomad", "vault", "mon", ...VOT], null); d.state(VOT, "good"); S.bolt.forEach((m) => (m.visible = false)); S.tBolt.userData.show(false); d.show("gate"); },
        loop: true, run: async (d, al) => { for (let pct = 10; pct <= 100 && al(); pct += 30) { d.pop("gate", "🎟️ " + pct + "% of players"); for (let i = 0; i < pct / 20; i++) d.route([pick(["pl1", "pl2"]), "gate", pick(SVC)], { color: "green", dur: 0.6 }); d.send(pick(SVC), "cache", { color: "orange", dur: 0.7 }); await sleep(1100); } } },
    ],
    card: {
      title: "Roblox's 73-hour outage (2021)",
      problem: "Consul, the service directory almost everything depended on, slowed to a crawl. Two hidden problems deep inside it, plus monitoring that depended on it too, kept Roblox offline for three days.",
      built: ["Consul streaming turned off; HashiCorp reworked it for heavy load", "BoltDB compacted, then replaced by bbolt, which doesn't have the freelist problem", "Telemetry no longer depends on the systems it monitors", "Critical services moved to their own Consul clusters", "A second, geographically separate data center, and multiple availability zones", "Faster tools for restarting and warming caches from scratch"],
      nums: [["Outage", "73 hours (Oct 28–31, 2021)"], ["Daily players", "~50 million"], ["Servers · containers", "18,000+ · 170,000"], ["Consul write time", "< 300 ms → 2 s"], ["BoltDB file vs. real data", "4.2 GB vs. 489 MB"], ["Freelist written per append", "7.8 MB (for ≤ 16 kB of data)"], ["Players let back in", "~10% at a time"]],
      lesson: "Watch for hidden single points of failure, and never let your monitoring depend on the thing it monitors.",
      src: [["Roblox Return to Service 10/28–10/31, 2021", "https://about.roblox.com/newsroom/2022/01/roblox-return-to-service-10-28-10-31-2021", "Roblox · January 2022"]],
      links: [["🗳️ Consensus & Raft", "patterns.html#raft"], ["🔭 Observability", "reliability.html#obs"]],
    },
  };

  /* ===================================================================== */
  /* 💥 When it broke: CrowdStrike, July 2024 */
  const PCS = range("pc", 12), PC_AT = (i) => [4 + (i % 4) * 7.3, -13 + Math.floor(i / 4) * 8.5];
  const CS_ARR = { pos: [-11, 10, 25.5], target: [-11, 0.8, 14.5] };
  const CROWDSTRIKE = {
    id: "crowdstrike", kind: "broke", em: "🟦", t: "CrowdStrike", sub: "one config file, 2024",
    cam: { pos: [0, 32, 40], target: [0, 0, 1] },
    build(d) {
      d.node("cloud", "cloud", -25, -12, "☁️ CrowdStrike cloud", { c: "white" });
      d.node("val", "mini", -25, 3, "✅ Content Validator", { c: "green" });
      PCS.forEach((id, i) => { const [x, z] = PC_AT(i); d.node(id, "laptop", x, z, null, { c: "blue", s: 0.9 }); });
      d.tag("🖥️ Windows PCs running the Falcon sensor", [15, 3.6, -17]);
      d.tag("✈️ airlines · 🏥 hospitals · 🏦 banks · 📺 TV…", [15, 2.6, 8.5]);
      S.inp = []; for (let i = 0; i < 21; i++) { const m = d.part(d.rbox(0.75, 0.75, 0.75, 0.08), i < 20 ? 0x74c0fc : 0xff6b6b, d.root, [-20 + i * 0.9, 0.4, 14], i < 20 ? {} : { opacity: 0.35 }); m.visible = false; S.inp.push(m); }
      S.tInp = [d.tag("20 values the code supplies", [-11.5, 2.4, 14], { hidden: true }), d.tag("the 21st the rule expects", [-2, 1.7, 14.6], { hidden: true, bg: "#ffc9c9" })];
      d.node("it", "person", -10, 20, "🧑‍🔧 IT staff, machine by machine", { c: "orange", hidden: true });
      S.rings = d.tag("🐤 canary → ring 1 → ring 2 → everyone", [15, 3.6, -17], { hidden: true });
    },
    steps: [
      { text: "CrowdStrike's <b>Falcon</b> security sensor runs on millions of Windows PCs. Part of it is a <b>kernel driver</b>, loaded early at boot so it can stop malware before anything else starts. Several times a day it receives new detection content in “Channel Files”: configuration data, not code.",
        loop: true, run: async (d, al) => { for (const pc of PCS) d.send("cloud", pc, { color: "teal", dur: 1.2, delay: Math.random() * 0.6 }); await sleep(2000); } },
      { text: "Feb 2024: sensor 7.11 added a new template for spotting attacks over Windows <b>named pipes</b>. The template defined <b>21</b> input fields, but the code that fed it supplied only <b>20</b> values. Every test and early rule used a <b>wildcard</b> for field 21 (“match anything”), so it was never actually read.",
        cam: CS_ARR,
        pre: () => { S.inp.forEach((m) => (m.visible = true)); S.tInp.forEach((t) => t.userData.show(true)); },
        loop: true, run: async (d, al) => { d.pop([-2, 1, 14], "✳️ wildcard: not read", { bg: "#fff3bf" }); await sleep(1800); } },
      { text: "July 19, 2024, 04:09 UTC: a new Channel File <b>291</b> went out with two new rules. One of them actually checked field 21. The Content Validator passed it, because it also assumed 21 inputs. Every online Windows sensor (version 7.11 and up) downloaded it.",
        cam: { pos: [0, 32, 40], target: [0, 0, 1] },
        pre: () => { S.inp.forEach((m) => (m.visible = false)); S.tInp.forEach((t) => t.userData.show(false)); },
        run: async (d, al) => { await d.send("cloud", "val", { color: "red", label: "file 291", dur: 0.9 }); d.pop("val", "✅ looks fine (expects 21)", { bg: "#d3f9d8" }); await sleep(900); if (!al()) return; await d.send("val", "cloud", { color: "red", dur: 0.7 }); PCS.forEach((pc) => d.send("cloud", pc, { color: "red", dur: 1.2, delay: Math.random() * 0.5 })); } },
      { text: "Reading value 21 went <b>past the end</b> of a 20-value list: an out-of-bounds memory read, inside the kernel. Windows can't safely continue after that, so it <b>crashed</b>: blue screen. 🟦",
        cam: CS_ARR,
        pre: (d) => { S.inp.forEach((m) => (m.visible = true)); S.tInp.forEach((t) => t.userData.show(true)); },
        loop: true, run: async (d, al) => { for (let i = 0; i < 21 && al(); i++) { S.inp[i].position.y = 1.1; await sleep(70); S.inp[i].position.y = 0.4; } if (!al()) return; d.pop([-2, 1, 14], "💥 read past the end!", { bg: "#ff8787" }); await sleep(1600); } },
      { text: "05:27 UTC, 78 minutes later, a fixed file went out. But PCs that had already crashed needed help to recover. Microsoft estimated <b>8.5 million</b> Windows devices were hit, under 1% of all Windows machines, many at airlines, hospitals and banks. Microsoft published manual repair steps and scripts and sent hundreds of engineers to help.",
        cam: { pos: [0, 32, 40], target: [0, 0, 1] },
        pre: (d) => { S.inp.forEach((m) => (m.visible = false)); S.tInp.forEach((t) => t.userData.show(false)); d.state(PCS, "down"); d.show("it"); },
        run: async (d, al) => { PCS.slice(0, 4).forEach((pc) => d.pop(pc, "🟦")); await sleep(1000); for (const pc of PCS) { if (!al()) return; await d.send("it", pc, { color: "orange", dur: 0.5 }); d.state(pc, "good"); await sleep(250); } } },
      { text: "The fixes: check the input count when the sensor is built, add a <b>bounds check</b> at run time, make the Validator compare against the real number of inputs, test non-wildcard rules, and ship content in <b>stages</b> (a canary first, then wider rings, with time to watch in between). Customers can now choose when content updates arrive.",
        pre: (d) => { d.state(PCS, null); d.show("it", false); S.rings.userData.show(true); },
        loop: true, run: async (d, al) => {
          const rings = [["pc0"], ["pc1", "pc4", "pc5"], PCS.filter((p) => !["pc0", "pc1", "pc4", "pc5"].includes(p))];
          for (const r of rings) { if (!al()) return; r.forEach((pc) => d.send("cloud", pc, { color: "green", dur: 1 })); await sleep(1100); d.state(r, "good"); d.pop(r[0], r.length === 1 ? "🐤 canary ok" : "✅ ring ok"); await sleep(700); }
          await sleep(900); if (al()) d.state(PCS, null);
        } },
    ],
    card: {
      title: "The CrowdStrike Channel File 291 crash (2024)",
      problem: "A routine detection-content update made a security sensor's kernel component read past the end of a list. Every Windows PC that received it crashed, and many needed hands-on repair.",
      built: ["The new template expected 21 inputs, but the code supplied 20; tests had used wildcards for the 21st", "The Content Validator shared the same wrong assumption, so it passed the file", "Fix: input count checked at build time, plus a runtime bounds check", "More validator checks and tests for non-wildcard rules", "Staged rollouts: canary first, then wider rings with bake time", "Customers can control when content updates are deployed"],
      nums: [["Bad file live", "04:09–05:27 UTC (78 min)"], ["Devices hit (Microsoft's estimate)", "8.5 million"], ["Share of all Windows PCs", "< 1%"], ["Inputs: defined vs. supplied", "21 vs. 20"], ["Affected sensors", "Windows 7.11 and up"], ["Linux and macOS", "not affected"]],
      lesson: "Config can crash you just like code. Validate against what the code really does, check bounds at run time, and roll everything out in stages, especially anything that runs in the kernel.",
      src: [["External Technical Root Cause Analysis: Channel File 291", "https://www.crowdstrike.com/wp-content/uploads/2024/08/Channel-File-291-Incident-Root-Cause-Analysis-08.06.2024.pdf", "CrowdStrike · August 2024"], ["Technical Details: Falcon Content Update for Windows Hosts", "https://www.crowdstrike.com/en-us/blog/falcon-update-for-windows-hosts-technical-details/", "CrowdStrike · July 2024"], ["Helping our customers through the CrowdStrike outage", "https://blogs.microsoft.com/blog/2024/07/20/helping-our-customers-through-the-crowdstrike-outage/", "Microsoft · July 2024"]],
      links: [["🚀 Safe deploys", "reliability.html#deploy"], ["🛡️ When things fail", "reliability.html#fail"]],
    },
  };

  /* ===================================================================== */
  /* 💥 When it broke: AWS us-east-1, October 2025 */
  const ENA = ["en1", "en2", "en3"], LBS = ["lb1", "lb2", "lb3"], DRP = range("dr", 6);
  const AWS25 = {
    id: "dynamodb", kind: "broke", em: "🌀", t: "AWS DynamoDB", sub: "a DNS race, 2025",
    cam: { pos: [0, 32, 40], target: [0, 0, 1] },
    build(d) {
      d.node("plan", "server", -27, -8, "🗺️ DNS Planner", { c: "teal" });
      ENA.forEach((e, i) => d.node(e, "mini", -15, -15 + i * 7, "🛠️ Enactor · zone " + (i + 1), { c: "orange" }));
      d.node("r53", "db", -1, -8, "📒 DNS: plan #145", { c: "yellow", s: 0.9 });
      LBS.forEach((l, i) => d.node(l, "server", 13, -15 + i * 6.5, null, { c: "blue", h: 2.2 }));
      d.tag("⚖️ load balancers", [13, 3.6, -18.5]);
      d.node("ddb", "db", 27, -8, "🗄️ DynamoDB", { c: "purple" });
      d.node("apps", "people", -27, 12, "📱 apps & AWS services", { c: "green" });
      d.node("dw", "server", 1, 13, "🧑‍✈️ DWFM (EC2 server manager)", { c: "gray", h: 2.6 });
      DRP.forEach((id, i) => d.node(id, "mini", 14 + (i % 3) * 6, 11 + Math.floor(i / 3) * 6, null, { c: "teal", h: 1.6 }));
      d.tag("🖥️ droplets: EC2's physical servers", [20, 3, 7.5]);
      ENA.forEach((e) => { d.wire("plan", e); d.wire(e, "r53"); }); LBS.forEach((l) => d.wire(l, "ddb"));
    },
    steps: [
      { text: "DynamoDB's address in us-east-1 points at a large fleet of <b>load balancers</b>, and automation keeps those DNS records current. A <b>Planner</b> writes plans (which load balancers, with what weights). Three independent <b>Enactors</b>, one per availability zone, apply the newest plan to Route 53.",
        loop: true, run: async (d, al) => { await d.send("plan", pick(ENA), { color: "teal", label: "plan #145", dur: 0.8 }); await d.send(pick(ENA), "r53", { color: "orange", dur: 0.7 }); if (!al()) return; await d.send("apps", "r53", { color: "yellow", label: "DynamoDB address?", dur: 0.9 }); await d.send("r53", "apps", { color: "yellow", dur: 0.7 }); await d.route(["apps", pick(LBS), "ddb"], { color: "green", dur: 0.7 }); await sleep(500); } },
      { text: "Oct 19, 2025, just before 11:48 PM (Pacific): Enactor 1 hit unusual delays, retrying endpoint after endpoint. It had checked <b>once</b>, at the start, that its plan was newer. Meanwhile the Planner kept writing newer plans, and Enactor 2 applied the newest one quickly.",
        pre: (d) => d.state("en1", "warn"),
        loop: true, run: async (d, al) => { d.send("en1", "r53", { color: "gray", label: "old plan, retrying…", dur: 3 }); for (let i = 0; i < 3 && al(); i++) { await d.send("plan", "en2", { color: "teal", dur: 0.5 }); } if (!al()) return; await d.send("en2", "r53", { color: "orange", label: "newest plan", dur: 0.8 }); await sleep(900); } },
      { text: "The race: Enactor 2 finished and began <b>deleting old plans</b>. At that very moment, slow Enactor 1 wrote its <b>much older</b> plan over the new one; its “is it newer?” check was stale by then. The clean-up then deleted that old plan, which was now the active one. The record went <b>empty</b>, and the system couldn't repair itself.",
        run: async (d, al) => {
          d.send("en2", "r53", { color: "red", label: "🗑️ delete old plans", dur: 1.4 }); await d.send("en1", "r53", { color: "gray", label: "plan #100 (old)", dur: 1.1 }); if (!al()) return;
          d.setLabel("r53", "📒 DNS: plan #100 (old)"); await sleep(600); if (!al()) return;
          d.setLabel("r53", "📒 DNS: (empty!)"); d.state("r53", "warn"); d.pop("r53", "🕳️ no addresses", { bg: "#ff8787" });
        } },
      { text: "11:48 PM: everything that looked up DynamoDB in the region got DNS failures, including AWS's own services. The cause was found by 12:38 AM, the DNS record was fixed by hand by 2:25 AM, and connections recovered by 2:40 AM as cached answers expired.",
        pre: (d) => { d.state("en1", null); d.setLabel("r53", "📒 DNS: (empty!)"); d.state("r53", "warn"); },
        loop: true, run: async (d, al) => { for (let i = 0; i < 3 && al(); i++) { await d.send(pick(["apps", "dw"]), "r53", { color: "red", label: i ? null : "address?", dur: 0.7 }); d.pop("r53", "❓ nothing"); } await sleep(900); } },
      { text: "The knock-on: EC2's <b>DWFM</b> manages the physical servers (“droplets”) through <b>leases</b> it renews every few minutes, and renewing needs DynamoDB. Leases timed out. When DynamoDB came back there were so many to redo that they timed out again before finishing: <b>congestive collapse</b>. New EC2 launches failed with “insufficient capacity”.",
        pre: (d) => { d.state("r53", null); d.setLabel("r53", "📒 DNS: fixed"); d.state(DRP, "warn"); d.state("dw", "warn"); },
        loop: true, run: async (d, al) => { for (let i = 0; i < 8 && al(); i++) { d.send("dw", pick(DRP), { color: "red", dur: 1.2 }); await sleep(150); } d.pop("dw", "📚 backlog → ⌛ timeouts", { bg: "#ffc9c9" }); await sleep(1500); } },
      { text: "4:14 AM: engineers <b>throttled</b> incoming work and restarted DWFM hosts, clearing the queues. Leases were back by 5:28 AM. A networking backlog then delayed new instances until 10:36 AM, and load balancer health checks misfired until 2:09 PM. All EC2 was normal at 1:50 PM, and the event ended at 2:20 PM.",
        pre: (d) => d.state("dw", null),
        run: async (d, al) => { d.pop("dw", "🚦 throttle + restart"); await sleep(900); for (const dr of DRP) { if (!al()) return; await d.send("dw", dr, { color: "green", dur: 0.6 }); d.state(dr, "good"); } } },
      { text: "The fixes: the DNS Planner and Enactor automation was <b>switched off worldwide</b> until the race is fixed and extra protections stop wrong plans being applied. Load balancers got a <b>speed limit</b> on how much capacity a health-check failover can remove, EC2 got recovery tests, and throttling now depends on queue size.",
        pre: (d) => { d.state(DRP, "good"); d.setLabel("r53", "📒 DNS: plan #146"); d.state(ENA, "info"); },
        loop: true, run: async (d, al) => { await d.send("en1", "r53", { color: "gray", label: "old plan", dur: 1 }); d.pop("r53", "🛑 older plan: refused", { bg: "#ffc9c9" }); await sleep(1500); } },
    ],
    card: {
      title: "The AWS us-east-1 DynamoDB outage (2025)",
      problem: "A rare race between two copies of DynamoDB's DNS automation left its regional address empty. Everything that needed DynamoDB lost it, including EC2's own server management, which then took hours to dig out of its backlog.",
      built: ["A delayed Enactor applied an old plan after its one-time “is it newer?” check had gone stale", "Another Enactor's clean-up deleted that old plan, emptying the DNS record", "The automation is disabled worldwide until the race is fixed and wrong plans are blocked", "Network Load Balancers get a limit on how much capacity one failover may remove", "New EC2 recovery tests, and throttling based on queue size"],
      nums: [["Start", "11:48 PM PDT, Oct 19"], ["Cause found", "12:38 AM"], ["DNS restored", "2:25 AM"], ["DynamoDB connections back", "2:40 AM"], ["EC2 server leases back", "5:28 AM"], ["EC2 fully normal", "1:50 PM"], ["Event over", "2:20 PM, Oct 20"], ["Enactors", "3 (one per zone)"]],
      lesson: "Checking “am I still newest?” once, then acting much later, is a classic race. And a recovering system needs a brake: too much catch-up work at once can stop recovery altogether.",
      src: [["Summary of the Amazon DynamoDB Service Disruption in the Northern Virginia (US-EAST-1) Region", "https://aws.amazon.com/message/101925/", "AWS · October 2025"]],
      links: [["🔬 Race conditions", "deep.html"], ["🌐 DNS deep dive", "cloud.html#dns"], ["🛡️ Failures & retries", "reliability.html#retry"]],
    },
  };

  /* ===================================================================== */
  /* 🛠️ How they built it: Stack Overflow, 2016 */
  const SO_WEB = range("w", 9), SO_AT = (i) => [-11 + (i % 3) * 5, -8 + Math.floor(i / 3) * 8];
  const SO_LB = range("lb", 4), SO_SITES = ["stackoverflow.com", "superuser.com", "serverfault.com", "askubuntu.com"];
  const STACKOVERFLOW = {
    id: "stackoverflow", kind: "built", em: "📚", t: "Stack Overflow", sub: "a few big servers",
    cam: { pos: [0, 32, 40], target: [0, 0, 1] },
    build(d) {
      d.node("u", "people", -29, 0, "🧑‍💻 developers", { c: "orange" });
      SO_LB.forEach((id, i) => d.node(id, "mini", -20, -7.5 + i * 5, i === 0 ? "⚖️ HAProxy ×4" : null, { c: "teal", h: 1.6 }));
      SO_WEB.forEach((id, i) => { const [x, z] = SO_AT(i); d.node(id, "server", x, z, i === 1 ? "🖥️ 9 web servers" : null, { c: "blue", h: 2.4 }); });
      d.node("redis", "server", 7, -10, "⚡ Redis (L2 cache)", { c: "red", h: 2.2 });
      d.node("tagx", "server", 7, 0, "🏷️ tag engine ×3", { c: "purple", h: 2.2 });
      d.node("es", "server", 7, 10, "🔎 Elasticsearch ×3", { c: "yellow", h: 2.2 });
      d.node("sql", "db", 19, -3, "🗄️ SQL Server (primary)", { c: "green" });
      d.node("sqlr", "db", 19, 9, "🗄️ replica (New York)", { c: "green" });
      d.node("co", "building", 29, -10, "🏔️ Colorado (2nd data center)", { c: "gray", h: 3.6 });
      d.wire("sql", "sqlr", 0xadb5bd); d.wire("sql", "co", 0xadb5bd);
    },
    steps: [
      { text: "Stack Overflow, one day in February 2016: <b>209 million</b> HTTP requests, 66 million page loads and 505 million SQL queries. You might picture thousands of servers. It was a few racks in New York, plus a copy in Colorado.",
        loop: true, run: async (d) => { const w = pick(SO_WEB); await d.route(["u", pick(SO_LB), w], { color: "orange", dur: 0.6 }); await d.send(w, "sql", { color: "green", dur: 0.6 }); await d.send("sql", w, { color: "green", dur: 0.5 }); d.send(w, "u", { color: "orange", dur: 0.7 }); await sleep(250); } },
      { text: "Everything is doubled: 4 internet providers, 2 networks, 2 power feeds per server, and a twin of every service in the Colorado data center. Traffic enters through <b>HAProxy</b> load balancers, which end the TLS encryption (with 64 GB+ of RAM to remember TLS sessions) and send each request on by its site name.",
        loop: true, run: async (d) => { const lb = pick(SO_LB); d.pulse(lb); await d.send("u", lb, { color: "orange", label: "🔐 TLS", dur: 0.7 }); d.pop(lb, "host: " + pick(SO_SITES)); await d.send(lb, pick(SO_WEB), { color: "orange", dur: 0.6 }); await sleep(500); } },
      { text: "The Q&A app is <b>multi-tenant</b>: one app serves Stack Overflow, Super User, Server Fault and every other Q&A site. Thanks to fast code and new hardware, the whole network can run on <b>a single web server</b>. They had tested that by accident a few times: it works, but they don't recommend it. The other 8 are for rolling deploys, headroom and redundancy.",
        pre: (d) => d.state(SO_WEB.slice(1), "down"),
        loop: true, run: async (d) => { const s = pick(SO_SITES); await d.route(["u", pick(SO_LB), "w0"], { color: "orange", label: s, dur: 0.6 }); d.pulse("w0"); await sleep(350); } },
      { text: "Two levels of cache: <b>L1</b> is memory inside each web server, <b>L2</b> is Redis. If both miss, the server asks SQL Server and stores the answer in both, so the next server finds it in Redis. Redis pub/sub also tells every server to drop a stale L1 copy. That day: 5.8 billion Redis hits, with Redis CPU under 2%.",
        pre: (d) => d.state(SO_WEB, null),
        loop: true, run: async (d, al) => {
          d.pop("w3", "L1: miss"); await d.send("w3", "redis", { color: "red", label: "get", dur: 0.7 }); d.pop("redis", "L2: miss");
          await d.send("w3", "sql", { color: "green", dur: 0.8 }); await d.send("sql", "w3", { color: "green", dur: 0.7 });
          d.pop("w3", "💾 store in L1 + L2"); await d.send("w3", "redis", { color: "red", label: "set", dur: 0.7 }); await sleep(400); if (!al()) return;
          d.pop("w7", "L1: miss"); await d.send("w7", "redis", { color: "red", dur: 0.7 }); d.pop("redis", "✅ L2 hit", { bg: "#d3f9d8" }); await d.send("redis", "w7", { color: "red", dur: 0.6 });
          await sleep(500); if (!al()) return;
          d.pop("redis", "📣 pub/sub: drop key"); ["w0", "w4", "w8", "w2"].forEach((w) => d.send("redis", w, { color: "purple", dur: 0.7 })); await sleep(1500);
        } },
      { text: "Behind the web servers: a <b>tag engine</b> (3 servers) answers “questions tagged java”. It reloads from SQL every couple of minutes, so that heavy job runs 3 times, not 9. <b>Elasticsearch</b> powers search and related questions. And about <b>500,000 WebSockets</b> stay open to push new votes, answers and notifications, far cheaper than polling.",
        loop: true, run: async (d) => {
          d.send("sql", "tagx", { color: "purple", dur: 0.8 }); d.send("sql", "es", { color: "yellow", dur: 0.9 });
          const w = pick(SO_WEB); await d.route(["u", pick(SO_LB), w], { color: "orange", dur: 0.55 }); await d.send(w, pick(["tagx", "es"]), { color: "purple", label: pick(["[java]", "search: regex"]), dur: 0.7 });
          d.send(pick(SO_WEB), "u", { color: "yellow", label: pick(["🔔 +1 vote", "💬 new answer", "📥 1 new"]), dur: 0.9 }); await sleep(600);
        } },
      { text: "<b>SQL Server is the single source of truth</b>: everything in Redis and Elasticsearch comes from it. Two clusters, each with a primary doing almost all the work, a replica in New York and one in Colorado, on machines with 384–768 GB of RAM. Queries stay simple, through their own tiny library, Dapper. A question page renders in about <b>23 ms</b> on average.",
        loop: true, run: async (d) => { const w = pick(SO_WEB); await d.send(w, "sql", { color: "green", label: "SELECT", dur: 0.7 }); d.pulse("sql"); d.send("sql", "sqlr", { color: "purple", dur: 0.8 }); await d.send("sql", "co", { color: "purple", label: "async copy", dur: 1.1 }); await sleep(400); } },
    ],
    card: {
      title: "Stack Overflow's architecture (2016)",
      problem: "Serve hundreds of millions of requests a day for Stack Overflow and every other Q&A site in the network, fast, on hardware a small team runs itself.",
      built: ["One multi-tenant app that serves every Q&A site", "9 web servers, though 1 can carry the load", "L1 (in-memory) + L2 (Redis) caching, with pub/sub to clear stale copies", "A separate tag engine and Elasticsearch, both fed from SQL Server", "~500,000 open WebSockets for live updates instead of polling", "SQL Server as the one source of truth, copied to a second data center", "Their own fast libraries, open-sourced: Dapper, StackExchange.Redis, MiniProfiler"],
      nums: [["HTTP requests (Feb 9, 2016)", "209 million"], ["Page loads", "66 million"], ["SQL queries", "505 million"], ["Redis hits", "5.8 billion"], ["Web servers", "9 (+2 for meta/dev)"], ["Open WebSockets at peak", "~500,000"], ["Question page render", "22.71 ms average"]],
      lesson: "Measure, tune and cache before adding machines. Performance is a feature, and a few strong servers can go a very long way.",
      src: [["Stack Overflow: The Architecture – 2016 Edition", "https://nickcraver.com/blog/2016/02/17/stack-overflow-the-architecture-2016-edition/", "Nick Craver · February 2016"]],
      links: [["📈 Scale up vs. scale out", "scaling.html#vh"], ["⚡ Caching", "scaling.html#cache"], ["⚡ Real-time & WebSockets", "toolbox.html#realtime"]],
    },
  };

  /* ===================================================================== */
  /* 🛠️ How they built it: Spotify event delivery, 2016 */
  const SP_H = range("h", 4), SP_BK = 6, SP_B = (b) => [15 + b * 3, 1.4, -13];
  function spFill(b, h) { const m = S.fill[b]; m.scale.y = Math.max(0.02, h); m.position.y = Math.max(0.02, h) / 2; }
  const SPOTIFY = {
    id: "spotify", kind: "built", em: "🎧", t: "Spotify", sub: "event delivery",
    cam: { pos: [0, 32, 40], target: [0, 0, 1] },
    build(d) {
      d.node("u", "people", -29, 0, "🎧 listeners", { c: "green" });
      SP_H.forEach((id, i) => d.node(id, "mini", -17, -10.5 + i * 7, i === 0 ? "🖥️ gateways & servers (log files)" : null, { c: "blue" }));
      d.node("k07", "server", -3, 6, "🧱 Kafka 0.7 + Groupers", { c: "orange", h: 2.6 });
      d.node("mm", "server", -3, -6, "🪞 Kafka 0.8 + Mirror Maker", { c: "purple", h: 2.6, hidden: true });
      d.node("es", "server", -6, -6, "📮 Event Delivery Service", { c: "teal", h: 2.4, hidden: true });
      d.node("ps", "cloud", 9, -5, "☁️ Cloud Pub/Sub", { c: "white", hidden: true });
      d.part(d.box(4, 0.05, 40), 0x4dabf7, d.root, [9, 0.03, 0], { opacity: 0.45, shadow: false });
      d.tag("🌊 another continent →", [9, 1.2, 16.5]);
      d.node("hdfs", "building", 24, 3, "🐘 central Hadoop", { c: "yellow", h: 4 });
      d.node("etl", "server", 17, 13, "⚙️ hourly ETL (text → Avro)", { c: "gray", h: 2.4 });
      S.fill = []; S.tray = [];
      for (let b = 0; b < SP_BK; b++) {
        const [x, , z] = SP_B(b);
        S.tray.push(d.part(d.box(2.6, 0.2, 2.6), 0xced4da, d.root, [x, 0.1, z]));
        S.fill.push(d.part(d.box(2.2, 1, 2.2), 0x3bc9db, d.root, [x, 0.5, z]));
      }
      [...S.tray, ...S.fill].forEach((m) => (m.visible = false));
      S.tBk = d.tag("🪣 hourly buckets", [22.5, 4, -16], { hidden: true });
    },
    steps: [
      { text: "Every play, skip and search in the Spotify app sends a small <b>event</b>. Events drive A/B tests, Discover Weekly, Year in Music and even Billboard charts. In 2016 that meant up to <b>700,000 events a second</b>, from data centers on two continents into one central Hadoop cluster, stored in <b>hourly buckets</b>.",
        loop: true, run: async (d) => { const h = pick(SP_H); await d.send("u", h, { color: pick(["green", "pink", "yellow"]), label: pick(["▶️ play", "⏭️ skip", "🔎 search"]), dur: 0.7 }); await d.route([h, "k07", "hdfs"], { color: "blue", dur: 0.8 }); await sleep(200); } },
      { text: "The old system, built on Kafka 0.7: a producer on every server reads its log files and sends the lines toward Hadoop, then <b>waits for an ACK</b> that they are safely written there, an ocean away. If Hadoop is down, everything stalls, and events pile up on local disks until it comes back.",
        run: async (d, al) => {
          await d.route(["h1", "k07", "hdfs"], { color: "blue", dur: 0.8 }); d.pop("hdfs", "💾 written"); await d.send("hdfs", "h1", { color: "green", label: "ACK", dur: 1.6 }); d.pop("h1", "✅ send the next lines");
          await sleep(1000); if (!al()) return;
          d.state("hdfs", "warn"); d.pop("hdfs", "💥 Hadoop down", { bg: "#ffc9c9" });
          for (let k = 0; k < 4 && al(); k++) { SP_H.forEach((x) => d.pop(x, "⏸️ waiting… disk filling")); await sleep(1400); }
        } },
      { text: "Knowing when an hour was <b>complete</b> was hard. Each server sent an end-of-file marker once its file for that hour was safely in Hadoop, and the ETL job waited for a marker from every server that had been alive. A server that died never sent one, so the hour waited <b>forever</b> until a person stepped in. Converting plain text to Avro added another ~30 minutes.",
        pre: (d) => d.state("h3", "down"),
        loop: true, run: async (d, al) => {
          ["h0", "h1", "h2"].forEach((h, i) => d.send(h, "etl", { color: "green", label: "EOF ✓", delay: i * 0.3, dur: 1.2 }));
          await sleep(1800); if (!al()) return; d.pop("etl", "⏳ waiting for the 4th server…", { bg: "#ffc9c9" }); d.pop("h3", "💀 never sends EOF"); await sleep(1800);
        } },
      { text: "First plan: <b>Kafka 0.8</b>, whose brokers store data reliably, with Mirror Maker copying data between data centers. In testing, Mirror Maker only copied on a best-effort basis: when the far side had trouble it <b>dropped data</b> while reporting success, and sometimes mirroring just stopped. Getting it production-ready would take a lot of work.",
        pre: (d) => { d.state("h3", null); d.show("mm"); },
        loop: true, run: async (d, al) => {
          await d.send(pick(SP_H), "mm", { color: "purple", dur: 0.7 }); await d.send("mm", [9, 1, -6], { color: "purple", dur: 0.8 });
          if (!al()) return; d.pop([9, 1, -6], "💨 dropped", { bg: "#ffc9c9" }); d.pop("mm", "“✅ mirrored!”"); await sleep(1500);
        } },
      { text: "Then they tested Google's <b>Cloud Pub/Sub</b>: servers hand events to a nearby Event Delivery Service, which publishes them to a managed queue that keeps unread data for 7 days and expects an ACK for each message. Test 1: <b>2 million events a second</b> from one data center (29 machines, using their own batching client), with almost no errors. Test 2: 5 days at ~800,000 a second, ~20 s median latency, <b>no lost messages</b>.",
        pre: (d) => { d.show("mm", false); d.show(["es", "ps"]); d.state("k07", "down"); d.setLabel("k07", "🧱 Kafka 0.7 (to retire)"); },
        loop: true, run: async (d) => {
          for (let i = 0; i < 5; i++) { const h = pick(SP_H); d.route([h, "es", "ps"], { color: pick(["green", "pink", "yellow"]), dur: 0.6, delay: i * 0.12 }); }
          await sleep(500); d.pop("es", "✅ ACK in ms (close by)", { bg: "#d3f9d8" }); await d.send("ps", "hdfs", { color: "teal", dur: 0.9 }); await sleep(300);
        } },
      { text: "Last piece: a streaming <b>Dataflow</b> job per event type (each type now gets its own topic). It sorts events into hourly windows by when they <i>happened</i>. A <b>watermark</b> estimates when an hour is complete, and then that bucket is closed. Late events go into the hour that is still open; events more than a day late are dropped.",
        cam: { pos: [16, 25, 25], target: [17, 0, -1] },
        pre: (d) => { d.setLabel("etl", "🌊 Dataflow (streaming ETL)"); d.state("etl", "info"); [...S.tray, ...S.fill].forEach((m) => (m.visible = true)); S.tBk.userData.show(true); for (let b = 0; b < SP_BK; b++) spFill(b, 0); },
        loop: true, run: async (d, al) => {
          for (let b = 0; b < SP_BK; b++) { spFill(b, 0); S.fill[b].material.color.copy(d.C(0x3bc9db)); }
          for (let b = 0; b < SP_BK && al(); b++) {
            for (let k = 0; k < 3 && al(); k++) {
              await d.send("ps", "etl", { color: pick(["green", "pink", "yellow"]), dur: 0.5 }); await d.send("etl", SP_B(b), { color: "teal", dur: 0.5 });
              if (!al()) return; spFill(b, (k + 1) * 0.6);
            }
            if (!al()) return; S.fill[b].material.color.copy(d.C(0x51cf66)); d.pop(SP_B(b), "💧 watermark: hour closed", { bg: "#d3f9d8" });
            if (b === 2) { await d.send("etl", SP_B(3), { color: "orange", label: "late event", dur: 0.8 }); d.pop(SP_B(3), "↪️ into the open hour"); }
            await sleep(300);
          }
          await sleep(1200);
        } },
    ],
    card: {
      title: "Spotify's event delivery, moved to the cloud (2016)",
      problem: "Move 700,000+ events a second from servers on two continents to one place, complete and on time, when the old pipeline stalled whenever Hadoop or one server misbehaved.",
      built: ["Hand-off close to home: servers give events to a nearby Event Delivery Service, not to far-away Hadoop", "Cloud Pub/Sub as the reliable queue (7-day retention, per-message ACKs, at-least-once)", "One topic per event type, in a structured format (Avro) from the start", "Their own fast Pub/Sub client with batching and compression", "A streaming Dataflow ETL with hourly event-time windows and watermarks", "Late events written into the open hour; more than a day late are dropped"],
      nums: [["Peak events (2016)", "~700,000 / s"], ["Load test", "2M events/s from one data center"], ["Machines in that test", "29"], ["Long test", "5 days at ~800K/s"], ["Median end-to-end latency", "~20 s"], ["Lost messages in tests", "0"], ["Old ETL delay", "~30 min"]],
      lesson: "Hand data off as close as possible to where it is made, and let a durable queue handle the long, unreliable trip.",
      src: [["Spotify's Event Delivery – The Road to the Cloud (Part I)", "https://engineering.atspotify.com/2016/02/spotifys-event-delivery-the-road-to-the-cloud-part-i", "Spotify Engineering · February 2016"], ["Part II: choosing Cloud Pub/Sub", "https://engineering.atspotify.com/2016/03/spotifys-event-delivery-the-road-to-the-cloud-part-ii", "Spotify Engineering · March 2016"], ["Part III: Dataflow and hourly buckets", "https://engineering.atspotify.com/2016/03/spotifys-event-delivery-the-road-to-the-cloud-part-iii", "Spotify Engineering · March 2016"]],
      links: [["📬 Queues & pub/sub", "patterns.html#queue"], ["📦 Batching", "patterns.html#batch"]],
    },
  };

  /* ===================================================================== */
  /* 🛠️ How they built it: Cloudflare Pingora, 2022 */
  const PG_W = range("wk", 4), PG_O = range("or", 3), PG_Z = (i) => -10.5 + i * 7, PG_TRAY = (i) => [-4.5, 0.4, PG_Z(i)];
  const PG_OC = [0xff6b6b, 0x51cf66, 0x4dabf7];
  function pgBars(d, a, b) { S.bars[0].scale.y = a; S.bars[0].position.y = a / 2; S.bars[1].scale.y = b; S.bars[1].position.y = b / 2; }
  const PINGORA = {
    id: "pingora", kind: "built", em: "🦀", t: "Cloudflare", sub: "Pingora proxy",
    cam: { pos: [-2, 32, 40], target: [-1, 0, 1] },
    build(d) {
      d.node("eye", "people", -29, 0, "👀 visitors", { c: "orange" });
      d.part(d.box(10, 0.3, 30), 0xe9ecef, d.root, [-8.5, 0.15, 0]);
      d.tag("🔶 one Cloudflare server", [-8.5, 1.2, -16.5]);
      PG_W.forEach((id, i) => d.node(id, "server", -11, PG_Z(i), i === 0 ? "⚙️ NGINX workers (processes)" : null, { c: "orange", h: 2.2 }));
      S.tray = PG_W.map((_, i) => d.part(d.box(2, 0.3, 2.6), 0x9775fa, d.root, [-4.5, 0.45, PG_Z(i)]));
      S.tTray = d.tag("🔗 each worker's own pool", [-4.5, 1.6, 14.2]);
      PG_O.forEach((id, i) => d.node(id, "server", 24, -10 + i * 10, "🏠 origin " + "ABC"[i], { c: PG_OC[i], h: 2.6 }));
      d.node("pool", "appliance", 2, 0, "🔗 one shared pool", { c: "purple", hidden: true });
      S.bars = [d.part(d.box(1.6, 1, 1.6), 0xff6b6b, d.root, [9, 0.5, 15]), d.part(d.box(1.6, 1, 1.6), 0x51cf66, d.root, [12, 0.5, 15])];
      S.bars.forEach((m) => (m.visible = false));
      S.tBars = d.tag("📊", [10.5, 8.5, 15], { hidden: true });
    },
    steps: [
      { text: "Cloudflare sits between visitors and customers' own servers (<b>origins</b>). On a cache miss it fetches from the origin over TCP + TLS. Setting up a new connection takes several round trips (handshakes), so a proxy keeps finished connections open in a <b>pool</b> and reuses them.",
        loop: true, run: async (d, al) => {
          const w = pick(PG_W), o = pick(PG_O); await d.send("eye", w, { color: "orange", dur: 0.6 });
          d.pop(w, "🤝 handshake…", { bg: "#ffc9c9" }); await d.send(w, o, { color: "red", dur: 1.4 }); await d.send(o, w, { color: "red", dur: 1.0 });
          d.pop(w, "♻️ keep it open", { bg: "#d3f9d8" }); await d.send(w, o, { color: "green", label: "GET", dur: 0.9 }); await sleep(400);
        } },
      { text: "The problem with NGINX: each request is stuck to one <b>worker process</b>, and each worker has its <b>own private pool</b>. A request on worker 3 can't use a connection worker 1 already opened, so it does a fresh handshake. Add more workers and the pools split further, so reuse gets <i>worse</i>. One heavy request also slows everything else on its worker.",
        loop: true, run: async (d, al) => {
          if (!S.have) S.have = PG_W.map(() => [0, 0, 0]);
          const wi = Math.floor(Math.random() * 4), oi = Math.floor(Math.random() * 3), w = PG_W[wi], o = PG_O[oi];
          await d.send("eye", w, { color: "orange", dur: 0.5 });
          if (S.have[wi][oi]) { d.pop(PG_TRAY(wi), "♻️ reuse", { bg: "#d3f9d8" }); await d.send(PG_TRAY(wi), o, { color: "green", dur: 0.8 }); }
          else {
            d.pop(PG_TRAY(wi), "🤝 new handshake", { bg: "#ffc9c9" }); await d.send(PG_TRAY(wi), o, { color: "red", dur: 1.3 });
            if (!al()) return; S.have[wi][oi] = 1; d.wire(PG_TRAY(wi), o, PG_OC[oi]);
          }
          await sleep(250);
        } },
      { text: "Other limits: some features (like retrying a <i>different</i> origin with different headers) didn't fit NGINX's design, C is not memory-safe, and the Lua code around it was slower and had no types. For years, every quarter, they weighed three options: keep patching (or fork) NGINX, move to another proxy such as Envoy, or <b>build their own</b>. In the end, building won.",
        loop: true, run: async (d, al) => {
          const msgs = [["wk0", "🧩 feature won't fit"], ["wk1", "⚠️ C: memory bugs"], ["wk2", "🐢 Lua: slower, no types"], ["wk3", "🤔 fork? Envoy? build?"]];
          for (const [n, m] of msgs) { if (!al()) return; d.pop(n, m); await sleep(900); }
          await sleep(600);
        } },
      { text: "<b>Pingora</b>, written in Rust: as fast as C, but memory-safe. It uses <b>threads instead of processes</b>, with work stealing so busy threads get help, and <b>one connection pool shared by every thread</b>. They also wrote their own HTTP library, to cope with the Internet's odd traffic (like status codes above 599).",
        pre: (d) => { d.setLabel("wk0", "🧵 Rust threads (work stealing)"); d.state(PG_W, "info"); S.tray.forEach((m) => (m.visible = false)); S.tTray.userData.show(false); d.show("pool"); },
        loop: true, run: async (d, al) => {
          if (!S.have) S.have = [0, 0, 0];
          const oi = Math.floor(Math.random() * 3), o = PG_O[oi];
          await d.send("eye", pick(PG_W), { color: "orange", dur: 0.5 }); await d.send(pick(PG_W), "pool", { color: "orange", dur: 0.5 });
          if (S.have[oi]) { d.pop("pool", "♻️ reuse", { bg: "#d3f9d8" }); await d.send("pool", o, { color: "green", dur: 0.8 }); }
          else {
            d.pop("pool", "🤝 handshake (once)", { bg: "#ffc9c9" }); await d.send("pool", o, { color: "red", dur: 1.3 });
            if (!al()) return; S.have[oi] = 1; d.wire("pool", o, PG_OC[oi]);
          }
          await sleep(200);
        } },
      { text: "Results: Pingora opens only <b>a third as many</b> new connections. For one big customer, connection reuse rose from 87.1% to <b>99.92%</b>: 160× fewer new connections to their servers. Median time-to-first-byte fell 5 ms, and the 95th percentile 80 ms. Across all traffic, that saves <b>434 years of handshakes every day</b>.",
        pre: (d) => { PG_O.forEach((o, i) => d.wire("pool", o, PG_OC[i])); S.bars.forEach((m) => (m.visible = true)); pgBars(d, 6, 2); S.tBars.userData.set("🤝 new connections/s: NGINX vs Pingora (⅓)"); S.tBars.userData.show(true); },
        loop: true, run: async (d) => {
          for (let i = 0; i < 4; i++) d.route(["eye", pick(PG_W), "pool", pick(PG_O)], { color: "green", dur: 0.45, delay: i * 0.25 });
          await sleep(1300); d.pop("pool", "♻️ 99.92% reused", { bg: "#d3f9d8" }); await sleep(500);
        } },
      { text: "And cheaper: about <b>70% less CPU</b> and <b>67% less memory</b> for the same traffic, thanks to Rust, sharing data directly between threads, and far fewer TLS handshakes. Pingora handles over <b>1 trillion requests a day</b>, and in a few hundred trillion requests it hadn't crashed once because of its own code.",
        pre: (d) => { pgBars(d, 6, 1.8); S.tBars.userData.set("🔥 CPU: NGINX vs Pingora (−70%)"); },
        loop: true, run: async (d) => {
          for (let i = 0; i < 6; i++) d.route(["eye", pick(PG_W), "pool", pick(PG_O)], { color: "green", dur: 0.4, delay: i * 0.18 });
          await sleep(1500); d.pop(pick(PG_W), "😎 −70% CPU · −67% RAM", { bg: "#d3f9d8" }); await sleep(500);
        } },
    ],
    card: {
      title: "Cloudflare's Pingora proxy (2022)",
      problem: "NGINX's one-pool-per-worker design wasted connections to customers' servers, and its C and Lua made new features slow and risky to build.",
      built: ["Pingora: a new HTTP proxy written in Rust", "Threads instead of processes, with work stealing (on the Tokio runtime)", "One connection pool shared by every thread", "Their own permissive HTTP library for the Internet's odd traffic", "“Life of a request” hooks (like request filters), familiar to NGINX/OpenResty developers"],
      nums: [["Requests a day", "1 trillion+"], ["New connections", "⅓ of before"], ["Reuse (one big customer)", "87.1% → 99.92%"], ["Median / p95 time-to-first-byte", "−5 ms / −80 ms"], ["CPU · memory", "−70% · −67%"], ["Handshake time saved", "434 years a day"]],
      lesson: "How you share resources (here, open connections) can matter more than how fast your code runs.",
      src: [["How we built Pingora, the proxy that connects Cloudflare to the Internet", "https://blog.cloudflare.com/how-we-built-pingora-the-proxy-that-connects-cloudflare-to-the-internet/", "Cloudflare · September 2022"]],
      links: [["🔁 Proxies", "toolbox.html#proxy"], ["⚖️ Load balancers", "scaling.html#lb"]],
    },
  };

  /* ===================================================================== */
  /* 💥 When it broke: GitLab.com, January 2017 */
  const GL_CLOSE = { pos: [-9, 15, 27], target: [-7, 0, 3] };
  const GITLAB = {
    id: "gitlab", kind: "broke", em: "🦊", t: "GitLab", sub: "the wrong server, 2017",
    cam: { pos: [0, 32, 40], target: [0, 0, 1] },
    build(d) {
      d.node("u", "people", -29, 0, "🧑‍💻 users", { c: "orange" });
      d.node("app", "server", -19, 0, "🦊 GitLab.com app", { c: "orange", h: 2.6 });
      d.node("git", "server", -19, -12, "📁 Git repos (stored apart)", { c: "gray", h: 2.2 });
      d.node("db1", "db", -5, -7, "db1 · primary", { c: "blue" });
      d.node("db2", "db", -5, 8, "db2 · standby", { c: "teal" });
      d.node("eng", "person", -15, 13, null, { c: "purple" });
      d.node("term", "laptop", -12, 12.5, "💻 a terminal per server", { c: "dark" });
      d.wire("app", "db1", 0xadb5bd); d.wire("db1", "db2", 0xadb5bd);
      d.node("s3", "cloud", 11, -13, "🪣 pg_dump → S3 (daily)", { c: "white" });
      d.node("mail", "appliance", 23, -13, "📧 backup error emails", { c: "yellow" });
      d.node("az", "server", 11, -1, "📸 Azure disk snapshots", { c: "blue", h: 2.2 });
      d.node("lvm", "server", 11, 10, "📦 LVM snapshot (for staging)", { c: "purple", h: 2.2 });
      d.node("stg", "db", 24, 10, "🧪 staging DB (slow disks)", { c: "gray" });
      d.tag("🛟 the safety nets", [18, 4.5, 3]);
    },
    steps: [
      { text: "GitLab.com, January 2017: one PostgreSQL <b>primary</b> (db1) handled all the load, and one <b>standby</b> (db2) copied it, ready for failover. Around them, safety nets: daily pg_dump backups to S3, disk snapshots, and a daily LVM snapshot used to refresh the staging database.",
        loop: true, run: async (d) => { await d.route(["u", "app", "db1"], { color: "orange", dur: 0.6 }); d.send("db1", "db2", { color: "purple", label: "WAL copy", dur: 0.9 }); await d.send("db1", "app", { color: "green", dur: 0.6 }); await sleep(400); } },
      { text: "Jan 31, ~17:20 UTC: an engineer copied a fresh LVM snapshot of production into staging, to test load balancing. ~19:00: database load spiked, from spam plus a background job hard-deleting a GitLab employee whom a troll had reported for abuse. Many users couldn't post comments.",
        pre: (d) => d.state("db1", "warn"),
        run: async (d, al) => {
          await d.route(["db1", "lvm", "stg"], { color: "purple", label: "📦 17:20 snapshot", dur: 0.9 });
          while (al()) { for (let i = 0; i < 4; i++) d.route(["u", "app", "db1"], { color: "red", label: i === 0 ? "spam" : null, dur: 0.5, delay: i * 0.15 }); d.send("app", "db1", { color: "orange", label: "delete user…", dur: 0.9 }); d.pop("db1", "🔥 load"); await sleep(1500); }
        } },
      { text: "~23:00: under that load, db2 fell too far behind. The log segments it needed were already deleted on db1, so replication broke. The fix: wipe db2's data folder and copy everything again with pg_basebackup. It just hung with no output (it waits silently, which no runbook said). The team changed settings (max_wal_senders 3 → 32, max_connections 8000 → 2000) and kept trying.",
        pre: (d) => d.state("db2", "warn"),
        loop: true, run: async (d, al) => { await d.send("db1", "db2", { color: "red", label: "WAL gone ✗", dur: 1 }); d.pop("db2", "❌ replication broken", { bg: "#ffc9c9" }); await sleep(700); if (!al()) return; d.pop("term", "$ pg_basebackup …  (silence)"); await sleep(1800); } },
      { text: "~23:30: thinking the stuck copy had left files behind, an engineer ran the command to wipe the data folder again, but in the terminal connected to <b>db1, the primary</b>. They stopped it a second or two later. About <b>300 GB</b> of production data was already gone, and GitLab.com went down.",
        cam: GL_CLOSE,
        run: async (d, al) => {
          d.pop("term", "$ wipe data folder…"); await sleep(700); await d.send("term", "db1", { color: "red", label: "🗑️ wipe", dur: 1 });
          d.state("db1", "down"); d.pop("db1", "😱 ~300 GB deleted", { bg: "#ffc9c9", life: 3 }); await sleep(900); if (!al()) return; d.pop("term", "⛔ Ctrl-C… too late", { life: 2.5 }); d.state("app", "warn");
        } },
      { text: "Time to restore. Of the safety nets, only one helped. pg_dump backups had been failing quietly (the tool was PostgreSQL 9.2, the database 9.6), so the S3 bucket was empty. The failure emails were rejected by the mail server. Disk snapshots weren't turned on for databases. The standby had just been wiped. What was left: the LVM snapshot from 17:20, <b>about 6 hours old</b>.",
        cam: { pos: [6, 30, 36], target: [6, 0, 0] },
        pre: (d) => { d.state(["db1", "db2"], "down"); d.state("app", "warn"); },
        run: async (d, al) => {
          const checks = [["s3", "🫙 empty (9.2 ≠ 9.6)"], ["mail", "📭 rejected (DMARC)"], ["az", "🚫 not on for DBs"], ["db2", "🧹 just wiped"]];
          for (const [n, m] of checks) { if (!al()) return; await d.send("eng", n, { color: "yellow", dur: 0.8 }); d.state(n, "warn"); d.pop(n, m, { bg: "#ffc9c9", life: 2.4 }); await sleep(800); }
          if (!al()) return; await d.send("eng", "lvm", { color: "yellow", dur: 0.8 }); d.state(["lvm", "stg"], "good"); d.pop("stg", "✅ 6-hour-old copy", { bg: "#d3f9d8", life: 3 });
        } },
      { text: "The restore: copy staging's data back to production. Staging ran on cheap, throttled disks (~60 Mbps), so the copy took about <b>18 hours</b>, streamed live on YouTube (up to ~5,000 viewers). Feb 1, ~18:00 UTC: back online. About 6 hours of database changes were lost: ~5,000 projects, ~5,000 comments and ~700 new accounts. Git repos and wikis were safe.",
        pre: (d) => { d.state(["s3", "mail", "az"], "warn"); d.state(["lvm", "stg"], "good"); },
        loop: true, run: async (d) => { d.pop("stg", "🐢 ~60 Mbps…"); await d.send("stg", "db1", { color: "green", label: "copying…", dur: 3.2, arc: 4 }); d.pop("git", "✅ repos safe", { bg: "#d3f9d8" }); await sleep(500); } },
      { text: "What changed: someone now <b>owns data durability</b>; backups are monitored and <b>restores are tested automatically</b>; production snapshots are taken hourly instead of daily; point-in-time recovery came next; and shell prompts now make it obvious which server and environment you're on.",
        pre: (d) => { d.state(["db1", "db2", "app", "stg", "mail"], null); d.state(["s3", "az", "lvm"], "good"); },
        loop: true, run: async (d) => {
          await d.route(["u", "app", "db1"], { color: "orange", dur: 0.5 }); d.send("db1", "db2", { color: "purple", dur: 0.8 });
          await d.send("db1", "lvm", { color: "purple", label: "⏰ hourly", dur: 0.9 }); await d.send("lvm", "stg", { color: "green", label: "restore test ✅", dur: 0.9 });
          d.pop("term", "🔴 PRODUCTION · db1 $"); await sleep(700);
        } },
    ],
    card: {
      title: "GitLab.com's database outage (2017)",
      problem: "While fixing broken replication late at night, an engineer deleted the production database's data instead of the standby's. Then the backups turned out to be broken or missing.",
      built: ["Load from spam plus an accidental user deletion broke replication to the standby", "The data folder was wiped on db1 (primary) instead of db2: ~300 GB gone", "pg_dump backups had been failing silently (version mismatch, rejected alert emails)", "Restored from a 6-hour-old staging snapshot over slow disks: ~18 hours", "Now: an owner for data durability, monitored backups, automated restore tests", "Hourly snapshots, and prompts that clearly show which server you're on"],
      nums: [["Down for", "~18 hours"], ["Data deleted", "~300 GB in 1–2 seconds"], ["Usable backup", "1 staging snapshot, ~6 h old"], ["Data lost", "~5,000 projects, ~5,000 comments, ~700 users"], ["Restore copy speed", "~60 Mbps"], ["Live-stream viewers", "~5,000 at peak"]],
      lesson: "A backup you have never restored is not a backup. Test restores regularly, and make someone own them.",
      src: [["Postmortem of database outage of January 31", "https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/", "GitLab · February 2017"]],
      links: [["🗄️ Replication", "data.html#repl"], ["🛡️ Failures & disaster recovery", "reliability.html#dr"]],
    },
  };

  /* ===================================================================== */
  /* 💥 When it broke: Atlassian, April 2022 */
  const AT_S = range("st", 18), AT_AT = (i) => [2 + (i % 6) * 5, -10 + Math.floor(i / 6) * 9];
  const atApp = (i) => { const [x, z] = AT_AT(i); return [x + 1.5, 1, z + 1.4]; };
  const ATLASSIAN = {
    id: "atlassian", kind: "broke", em: "🗑️", t: "Atlassian", sub: "883 sites deleted, 2022",
    cam: { pos: [0, 32, 40], target: [0, 0, 1] },
    build(d) {
      d.node("tA", "people", -28, -9, "📋 team A: “remove Insight”", { c: "teal" });
      d.node("tB", "people", -28, 7, "🛠️ team B: runs the script", { c: "purple" });
      d.node("scr", "laptop", -19, 0, "📜 deletion script", { c: "dark" });
      d.node("api", "server", -9, 0, "🔌 delete API", { c: "gray", h: 2.6 });
      d.node("bk", "db", -9, 13, "💾 backups (point-in-time)", { c: "green" });
      AT_S.forEach((id, i) => { const [x, z] = AT_AT(i); d.node(id, "house", x, z, null, { c: "blue" }); });
      S.app = AT_S.map((_, i) => { const [x, , z] = atApp(i); return d.part(d.box(0.8, 0.8, 0.8), 0x9775fa, d.root, [x, 0.4, z]); });
      d.tag("🏠 customer sites (🟪 = old Insight app)", [14.5, 4.6, -15]);
    },
    steps: [
      { text: "2021: Atlassian built its “Insight – Asset Management” app right into Jira Service Management. The old standalone app (🟪) now had to be <b>removed</b> from every customer site that still had it. The team reused an existing script and process to do it.",
        loop: true, run: async (d) => { await d.send("tA", "tB", { color: "teal", label: "please remove Insight", dur: 1 }); const i = Math.floor(Math.random() * 18); d.pop(atApp(i), "🟪 Insight"); d.pulse(AT_S[i]); await sleep(900); } },
      { text: "The miscommunication: team A sent the IDs to delete, but the list held the IDs of <b>whole sites</b>, not of the app. The delete API accepted either kind and trusted its input: no “you're about to delete a whole site” warning. Review checked the endpoint, not the IDs, and the staging test passed because those IDs didn't exist in staging.",
        loop: true, run: async (d) => { await d.send("tA", "tB", { color: "red", label: "📋 IDs (site IDs ⚠️)", dur: 1.1 }); await d.send("tB", "scr", { color: "red", dur: 0.6 }); d.pop("api", "🤷 site ID? app ID? either is fine"); await sleep(1300); } },
      { text: "The first production run, on 30 sites, used an older list with the correct app IDs. It removed the Insight app and nothing else. ✅",
        run: async (d, al) => {
          await d.route(["tB", "scr", "api"], { color: "purple", label: "run 1: app IDs", dur: 0.7 });
          for (let i = 0; i < 6 && al(); i++) { await d.send("api", AT_S[i], { color: "purple", dur: 0.6 }); if (!al()) return; S.app[i].visible = false; d.pop(atApp(i), "🟪 removed"); }
        } },
      { text: "April 5, 2022, 07:38 UTC: the second run used the list of site IDs. One after another, until 08:01, <b>883 sites were deleted</b>, belonging to 775 customers, along with every product on them. Monitoring saw nothing odd (to it, this was a normal delete); the first customer ticket arrived at 07:46.",
        pre: () => { for (let i = 0; i < 6; i++) S.app[i].visible = false; },
        run: async (d, al) => {
          await d.route(["tB", "scr", "api"], { color: "red", label: "run 2: 07:38", dur: 0.7 });
          for (let i = 6; i < 18 && al(); i++) { await d.send("api", AT_S[i], { color: "red", dur: 0.45 }); if (!al()) return; d.state(AT_S[i], "down"); S.app[i].visible = false; d.pop(AT_S[i], "🗑️"); }
          if (!al()) return; d.pop("tB", "📨 07:46 “our site is gone!”", { bg: "#ffc9c9", life: 3 });
        } },
      { text: "Atlassian could restore <b>one</b> site from backups, but had never restored hundreds at once. Restoration 1: create a brand-new site, then have every product and service restore its data into it. New sites meant new IDs, which had to be rewritten everywhere, even in third-party apps. ~48 hours per batch: 112 sites (53% of affected users) by April 14.",
        pre: (d) => { for (let i = 6; i < 18; i++) { d.state(AT_S[i], "down"); S.app[i].visible = false; } },
        run: async (d, al) => {
          for (let i = 6; i < 9 && al(); i++) { await d.send("bk", AT_S[i], { color: "green", label: "new site, new IDs", dur: 2.2 }); d.state(AT_S[i], "good"); d.pop(AT_S[i], "🐢 48 h a batch"); }
        } },
      { text: "From April 9, <b>Restoration 2</b>: un-delete the records and <b>reuse the original IDs</b>, which cut over half the steps. Its 30+ steps ran mostly in parallel, ~12 hours per site: 771 sites (47% of users) came back April 14–17. Data was restored to 5 minutes before deletion. The last sites returned April 18: up to <b>14 days</b> down.",
        pre: (d) => { for (let i = 6; i < 9; i++) d.state(AT_S[i], "good"); },
        run: async (d) => {
          AT_S.slice(9).forEach((id, k) => d.send("bk", id, { color: "green", delay: k * 0.2, dur: 1.4 }).then(() => { d.state(id, "good"); d.pop(id, "✅"); }));
          await sleep(3800); d.pop("bk", "⏪ to 5 min before deletion", { bg: "#d3f9d8", life: 2.5 });
        } },
      { text: "What changed: <b>soft deletes</b> everywhere, so deleted data can be brought back, and real deletes need extra checks and a staged rollout. Automated disaster recovery for many sites at once, practised regularly, and a better playbook for huge incidents. No customer lost more than 5 minutes of data, and over 99.6% of customers were never affected.",
        pre: (d) => d.state(AT_S, null),
        loop: true, run: async (d, al) => {
          const id = pick(AT_S.slice(6)); await d.route(["tB", "scr", "api"], { color: "purple", label: "soft delete", dur: 0.6 }); await d.send("api", id, { color: "yellow", dur: 0.7 });
          d.state(id, "warn"); d.pop(id, "🗃️ in the recycle bin"); await sleep(1100); if (!al()) return;
          await d.send("bk", id, { color: "green", label: "↩️ undo", dur: 0.9 }); d.state(id, null); await sleep(500);
        } },
    ],
    card: {
      title: "Atlassian's 14-day outage (2022)",
      problem: "A cleanup script meant to remove one old app was given the IDs of whole customer sites. 883 sites vanished in 23 minutes, and restoring that many at once had never been practised.",
      built: ["A request to remove an app came with site IDs instead of app IDs", "The delete API accepted either kind of ID and gave no warning", "883 sites (775 customers) deleted between 07:38 and 08:01 UTC", "Restoration 1 (new sites, new IDs): ~48 h per batch; Restoration 2 (original IDs, in parallel): ~12 h per site", "Now: universal soft deletes, automated multi-site disaster recovery, regular drills"],
      nums: [["Sites deleted", "883 (775 customers)"], ["Time to delete them", "23 minutes"], ["Longest outage", "up to 14 days (Apr 5–18)"], ["Restoration 1", "~48 h per batch · 112 sites"], ["Restoration 2", "~12 h per site · 771 sites"], ["Data lost", "at most 5 minutes"]],
      lesson: "Make destructive actions reversible (soft delete), check what an ID really points to before deleting, and practise restoring at scale.",
      src: [["Post-Incident Review on the Atlassian April 2022 outage", "https://www.atlassian.com/engineering/post-incident-review-april-2022-outage", "Atlassian · April 2022"]],
      links: [["🛡️ Failures & disaster recovery", "reliability.html#dr"], ["🚀 Safe deploys", "reliability.html#deploy"]],
    },
  };

  /* ===================================================================== */
  /* 💥 When it broke: Google Cloud, June 2025 */
  const GC_R = [["us-central1", -18], ["europe-west1", -6], ["asia-east1", 6], ["…40+ more", 18]];
  const GC_SC = range("sc", 4), GC_SP = range("sp", 4);
  const GCP = {
    id: "gcp", kind: "broke", em: "🕳️", t: "Google Cloud", sub: "a blank field, 2025",
    cam: { pos: [0, 32, 40], target: [0, 0, 1] },
    build(d) {
      d.node("cust", "people", -29, 9, "🧑‍💻 apps calling Cloud APIs", { c: "orange" });
      d.node("pol", "laptop", -29, -9, "📝 quota policy change", { c: "dark" });
      GC_R.forEach(([name, x], i) => {
        d.node(GC_SC[i], "server", x, 0, i === 0 ? "🛂 Service Control" : null, { c: "blue", h: 2.6, s: i === 0 ? 1.2 : 1 });
        d.node(GC_SP[i], "mini", x, -9, i === 0 ? "🗂️ policy table (Spanner)" : null, { c: "purple" });
        d.tag("🌍 " + name, [x, 0.8, 4.2]);
        if (i) d.wire(GC_SP[i - 1], GC_SP[i], 0x9775fa);
      });
      d.node("api", "building", 6, 13, "☁️ BigQuery, IAM, Storage…", { c: "teal", h: 3.6 });
      d.node("sre", "person", 28, 8, "🚨 SREs", { c: "red" });
      d.node("btn", "appliance", 28, -3, "🔴 red button", { c: "red", hidden: true });
    },
    steps: [
      { text: "Every Google Cloud API call first passes <b>Service Control</b> in its region: is this caller allowed, and within quota? Service Control reads quota policies from a regional Spanner table, and policy data is <b>copied to every region within seconds</b>.",
        loop: true, run: async (d) => { const i = Math.floor(Math.random() * 4); d.send(GC_SC[i], GC_SP[i], { color: "purple", dur: 0.6 }); await d.route(["cust", GC_SC[i], "api"], { color: "green", dur: 0.7 }); d.pop(GC_SC[i], "✅ allowed"); await sleep(300); } },
      { text: "May 29, 2025: new code for extra quota checks shipped region by region, a careful rollout. But the new code only ran when a policy used the new feature, so the rollout <b>never exercised it</b>. It had no error handling and no feature flag, only a “red button” to switch that code path off.",
        loop: true, run: async (d, al) => { for (let i = 0; i < 4 && al(); i++) { d.pulse(GC_SC[i]); d.pop(GC_SC[i], "🆕 new code ✅"); await sleep(700); } if (!al()) return; d.pop("sc0", "💤 new path never ran"); await sleep(1500); } },
      { text: "June 12, ~10:45 PDT: a policy change with <b>unintended blank fields</b> was written to the policy table. Quota data is global, so it reached every region within seconds.",
        loop: true, run: async (d, al) => {
          await d.send("pol", "sp0", { color: "yellow", label: "{ limit: ␣ }", dur: 1 }); d.pop("sp0", "📥 saved");
          for (let i = 1; i < 4; i++) d.send(GC_SP[i - 1], GC_SP[i], { color: "yellow", dur: 0.5, delay: (i - 1) * 0.45 });
          await sleep(1500); if (!al()) return; GC_SP.forEach((s) => d.pop(s, "📥")); await sleep(1300);
        } },
      { text: "Each region's Service Control read the blank fields, hit a <b>null pointer</b> and crashed, restarted, and crashed again: a crash loop, everywhere at once. API calls across Google Cloud and Workspace failed with <b>503 errors</b>.",
        pre: (d) => d.state([...GC_SC, ...GC_SP], "warn"),
        loop: true, run: async (d) => { const i = Math.floor(Math.random() * 4); d.pop(GC_SC[i], "💥 null pointer → restart", { bg: "#ffc9c9" }); await d.send("cust", GC_SC[i], { color: "red", dur: 0.7 }); await d.send(GC_SC[i], "cust", { color: "red", label: "503", dur: 0.7 }); await sleep(300); } },
      { text: "SREs were on it within 2 minutes and found the cause within 10. The red button was ready at ~25 minutes and fully rolled out at ~40, and regions began to recover, smaller ones first.",
        pre: (d) => { d.show("btn"); d.state(GC_SP, null); },
        run: async (d, al) => {
          await d.send("sre", "btn", { color: "red", label: "⏱️ +10 min: found it", dur: 1 }); d.pulse("btn"); d.pop("btn", "🔴 path OFF (~40 min)");
          for (const i of [3, 2, 1]) { await d.send("btn", GC_SC[i], { color: "green", dur: 0.8 }); if (!al()) return; d.state(GC_SC[i], "good"); d.pop(GC_SC[i], "✅ back"); }
          await d.send("btn", "sc0", { color: "green", dur: 0.8 }); d.pop("sc0", "😰 still struggling…", { bg: "#ffc9c9", life: 3 });
        } },
      { text: "But in the big <b>us-central1</b> region, all the restarting tasks hit the Spanner table at the same moment (a thundering herd), because Service Control had no <b>randomized exponential backoff</b>. It took up to ~2 h 40 min there: the team throttled restarts and sent load to multi-region databases. Core APIs were back after ~3 hours; some products took longer.",
        cam: { pos: [-12, 18, 26], target: [-14, 0, -3] },
        pre: (d) => { d.state(["sc1", "sc2", "sc3"], "good"); d.state("sc0", "warn"); d.state("sp0", "warn"); },
        loop: true, run: async (d, al) => {
          for (let i = 0; i < 14; i++) d.send("sc0", "sp0", { color: "red", dur: 0.6, delay: i * 0.03, arc: 1 + (i % 4) });
          await sleep(900); if (!al()) return; d.pop("sp0", "🔥 overloaded", { bg: "#ffc9c9" }); await sleep(1200); if (!al()) return;
          d.pop("sc0", "🐢 throttled restarts");
          for (let i = 0; i < 3 && al(); i++) { await d.send("sc0", "sp0", { color: "green", dur: 0.7 }); await sleep(500 * (i + 1)); }
          await sleep(800);
        } },
      { text: "What Google is changing: Service Control will <b>fail open</b> (if a check breaks, still serve the call); globally replicated data will roll out gradually, with time to validate; every change to critical binaries goes behind a <b>feature flag, off by default</b>; randomized exponential backoff everywhere; and status and monitoring that stay up when Google Cloud is down (the first public update came ~1 hour in).",
        cam: { pos: [0, 32, 40], target: [0, 0, 1] },
        pre: (d) => { d.state([...GC_SC, ...GC_SP], null); },
        loop: true, run: async (d, al) => {
          await d.send("pol", "sp0", { color: "yellow", label: "policy change", dur: 0.9 }); d.pop("sp0", "🔎 validate");
          for (let i = 1; i < 4 && al(); i++) { await sleep(600); await d.send(GC_SP[i - 1], GC_SP[i], { color: "yellow", dur: 0.7 }); d.pop(GC_SP[i], "⏳ region by region"); }
          if (!al()) return; await d.send("cust", "sc2", { color: "green", dur: 0.7 }); d.pop("sc2", "⚠️ check failed → fail open"); await d.send("sc2", "api", { color: "green", dur: 0.7 }); await sleep(600);
        } },
    ],
    card: {
      title: "Google Cloud's API outage (2025)",
      problem: "A policy record with blank fields spread to every region in seconds and crashed the service that checks every API call. Untested new code, no feature flag and no backoff turned one bad record into hours of 503s.",
      built: ["New quota-check code (May 29) had no error handling and no feature flag", "A policy with blank fields replicated worldwide in seconds (June 12)", "Service Control crash-looped in every region: 503s across Google Cloud", "Red button out in ~40 min; us-central1 took ~2 h 40 min (thundering herd)", "Now: fail open, flags off by default, gradual rollout of global data, randomized backoff"],
      nums: [["Incident start", "~10:49 PDT, June 12, 2025"], ["Root cause found", "~10 min"], ["Red button rolled out", "~40 min"], ["us-central1 recovery", "up to ~2 h 40 min"], ["Core APIs restored", "~3 hours (13:49 PDT)"], ["First public update", "~1 hour (status page was hit too)"]],
      lesson: "Treat config and data like code: put it behind flags, roll it out slowly, handle bad input, and retry with randomized backoff.",
      src: [["Google Cloud incident report: multiple GCP products (June 12, 2025)", "https://status.cloud.google.com/incidents/ow5i3PPK96RduMcb1SsW", "Google Cloud · June 2025"]],
      links: [["🛡️ Failures & retries", "reliability.html#retry"], ["🚀 Safe deploys", "reliability.html#deploy"]],
    },
  };

  const STORIES = [DISCORD, NETFLIX, UBER, TWITTER, META, FIGMA, DROPBOX, STRIPE, SLACK, SHOPIFY, LINKEDIN, STACKOVERFLOW, SPOTIFY, PINGORA, GITLAB, S3, GITHUB, CLOUDFLARE, FACEBOOK, ROBLOX, ATLASSIAN, CROWDSTRIKE, GCP, AWS25];
  const GROUPS = [["built", "🛠️ How they built it"], ["broke", "💥 When it broke"]];

  /* ===================================================================== */
  /* story card under the stage */
  function renderCard() {
    const s = story, c = s.card;
    $("#storyCard").innerHTML = `
      <div class="story-head"><span class="emoji-xl">${s.em}</span><div><h2 class="mb0">${c.title}</h2><p class="lead mb0">${c.problem}</p></div></div>
      <div class="story-cols mt">
        <div class="card"><h3>${s.kind === "broke" ? "🔍 What happened, and what changed" : "🛠️ What they built"}</h3><ol>${c.built.map((x) => `<li>${x}</li>`).join("")}</ol></div>
        <div class="card"><h3>🧮 The numbers</h3><div class="num-list">${c.nums.map(([k, v]) => `<div><span>${k}</span><b>${v}</b></div>`).join("")}</div><p class="muted small mt mb0">As reported in the sources below, at their dates.</p></div>
      </div>
      <div class="callout good mt"><span class="lbl">💡 The lesson</span><p>${c.lesson}</p></div>
      <div class="story-cols mt">
        <div class="card"><h3>📚 Read the original</h3><ul class="src-list">${c.src.map(([t, u, by]) => `<li><a href="${u}" target="_blank" rel="noopener">${t}</a> <small>· ${by}</small></li>`).join("")}</ul></div>
        <div class="card"><h3>🔁 The textbook version</h3><p class="mb0">${s.kind === "broke" ? "The ideas behind it, from earlier chapters:" : "Compare it with the classic design from earlier chapters:"}</p><div class="link-row">${c.links.map(([t, h]) => `<a class="btn sm" href="${h}">${t}</a>`).join("")}</div></div>
      </div>`;
  }

  /* ===================================================================== */
  /* step engine */
  let story = null, step = 0, auto = false, autoTimer = 0, GEN = 0, camKey = "";
  /* d for one step: once the step is left, every call is a no-op that never resolves, so old scripts just stop */
  function scoped(alive) {
    const p = Object.create(D);
    ["send", "route", "pop", "state", "show", "setLabel", "pulse", "night"].forEach((k) => (p[k] = (...a) => (alive() ? D[k](...a) : new Promise(() => {}))));
    Object.defineProperty(p, "instant", { get: () => D.instant });
    return p;
  }
  function camFor(i) { let c = story.cam; for (let k = 0; k <= i; k++) if (story.steps[k].cam) c = story.steps[k].cam; return c; }
  function renderNarr() {
    const n = story.steps.length;
    $("#narrMeta").textContent = `${story.em} ${story.t} · step ${step + 1} of ${n}`;
    $("#narrTxt").innerHTML = story.steps[step].text;
    $("#stepDots").innerHTML = story.steps.map((_, i) => `<i class="${i === step ? "on" : i < step ? "done" : ""}" data-i="${i}" title="Step ${i + 1}"></i>`).join("");
    $("#prevStep").disabled = step === 0;
    $("#nextStep").textContent = step === n - 1 ? "Next story ⏭" : "Next ⏭";
    $("#fsTxt").innerHTML = `<b>${story.t} · ${step + 1}/${n}</b><br>${story.steps[step].text}`;
    $("#storyBadge").textContent = `${story.em} ${story.card.title}`;
  }
  async function goStep(i) {
    const g = ++GEN, alive = () => g === GEN; clearTimeout(autoTimer);
    step = i; renderNarr();
    const s = story.steps[i];
    if (!D) { if (auto) autoTimer = setTimeout(() => alive() && auto && next(), 7000); return; }
    const d = scoped(alive);
    try {
      D.clear(); S = {}; story.build(D);
      D.instant = true; for (let k = 0; k < i; k++) story.steps[k].pre && story.steps[k].pre(D);
      D.instant = false; s.pre && s.pre(D);
    } catch (e) { console.error(e); SD.errors && SD.errors.push("blogs build: " + e.message); }
    const c = camFor(i), key = JSON.stringify(c);
    if (key !== camKey) { camKey = key; D.flyTo(c.pos, c.target); }
    if (s.loop && auto) autoTimer = setTimeout(() => { if (alive() && auto) next(); }, 8000);
    try {
      if (s.run) do { await s.run(d, alive); if (!alive()) return; await sleep(s.loop ? 300 : 0); } while (s.loop && alive());
    } catch (e) { console.error(e); return; }
    if (auto && alive() && !s.loop) { await sleep(s.run ? 2200 : 5000); if (alive() && auto) next(); }
  }
  function setStory(id) {
    story = STORIES.find((s) => s.id === id) || STORIES[0];
    $$("#storyBar .chip").forEach((b) => b.setAttribute("aria-selected", b.dataset.id === story.id ? "true" : "false"));
    const chip = $(`#storyBar [data-id="${story.id}"]`), row = chip && chip.parentElement; // phones: scroll that shelf sideways only, never the page
    if (row && row.scrollWidth > row.clientWidth) { const l = chip.offsetLeft - row.offsetLeft, r = l + chip.offsetWidth; if (l < row.scrollLeft) row.scrollLeft = l - 8; else if (r > row.scrollLeft + row.clientWidth) row.scrollLeft = r - row.clientWidth + 8; }
    if (history.replaceState) history.replaceState(null, "", "#" + story.id);
    renderCard(); camKey = "";
    goStep(0);
  }
  function next() {
    if (step < story.steps.length - 1) goStep(step + 1);
    else setStory(STORIES[(STORIES.indexOf(story) + 1) % STORIES.length].id);
  }

  /* chips stay short (name + year for outages); the full subtitle is the tooltip, and the stage badge names the chosen story */
  const chip = (s) => { const yr = s.kind === "broke" && (s.sub.match(/\d{4}$/) || [])[0]; return `<button class="chip" role="tab" data-id="${s.id}" title="${s.t} · ${s.sub}">${s.em} ${s.t}${yr ? ` <small>${yr}</small>` : ""}</button>`; };
  $("#storyBar").innerHTML = GROUPS.map(([k, label]) => { const list = STORIES.filter((s) => s.kind === k); return `<div class="bar-group" role="presentation"><span class="bar-lbl">${label}<small>${list.length} stories</small></span><div class="bar-chips" role="presentation">${list.map(chip).join("")}</div></div>`; }).join("");
  $("#storyBar").addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) setStory(b.dataset.id); });
  $("#nextStep").addEventListener("click", next);
  $("#prevStep").addEventListener("click", () => step > 0 && goStep(step - 1));
  $("#stepDots").addEventListener("click", (e) => { const t = e.target.closest("i"); if (t) goStep(+t.dataset.i); });
  $("#autoBtn").addEventListener("click", (e) => { auto = !auto; e.currentTarget.textContent = auto ? "⏸ Pause auto" : "▶ Auto-play"; e.currentTarget.classList.toggle("on", auto); if (auto) goStep(step); });
  $("#fsPrev").addEventListener("click", () => step > 0 && goStep(step - 1));
  $("#fsNext").addEventListener("click", next);
  document.addEventListener("keydown", (e) => {
    if (!story || /input|textarea|select/i.test(e.target.tagName) || e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key === "ArrowRight") { e.preventDefault(); next(); }
    else if (e.key === "ArrowLeft") { e.preventDefault(); if (step > 0) goStep(step - 1); }
  });
  window.addEventListener("hashchange", () => { const id = location.hash.slice(1); if (STORIES.some((s) => s.id === id) && (!story || story.id !== id)) setStory(id); });

  SD.blogs = { get D() { return D; }, get story() { return story; }, get step() { return step; } }; // for debugging in the console

  (async function boot() {
    try { if (document.fonts) await Promise.race([document.fonts.load('44px "Patrick Hand"'), sleep(2500)]); } catch (e) {}
    try { D = SD.diorama(stage); } catch (e) { console.error(e); SD.errors && SD.errors.push("3D: " + e.message); D = null; }
    $("#loading3d").remove();
    if (!D) stage.classList.add("fail");
    else {
      let labels = true;
      $("#btnLabels").addEventListener("click", (e) => { labels = !labels; D.labels(labels); e.currentTarget.classList.toggle("on", !labels); });
      $("#btnSpin").addEventListener("click", (e) => { const on = !e.currentTarget.classList.contains("on"); D.spin(on); e.currentTarget.classList.toggle("on", on); });
      $("#btnView").addEventListener("click", () => { const c = camFor(step); D.flyTo(c.pos, c.target); });
      const fsEl = () => document.fullscreenElement || document.webkitFullscreenElement;
      if (!(stage.requestFullscreen || stage.webkitRequestFullscreen)) $("#btnFull").hidden = true;
      $("#btnFull").addEventListener("click", () => { if (fsEl()) (document.exitFullscreen || document.webkitExitFullscreen).call(document); else (stage.requestFullscreen || stage.webkitRequestFullscreen).call(stage); });
    }
    const id = location.hash.slice(1);
    setStory(STORIES.some((s) => s.id === id) ? id : "discord");
  })();
})();
