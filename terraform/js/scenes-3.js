/* 3D scenes (3/4): part 5 (AWS, Azure, Google Cloud) and part 6 (keeping it safe). Builders: top of scenes-1.js */
(function () {
  const C = Kit.C, R = Kit.register, TT = Kit.TINT;

  /* ================= PART 5 ================= */
  R("cloud-map", (x) => {
    Kit.set(x, 12, 5, [0, 5, 12.4, 0.9], false);
    const I = [["🟠 AWS", -4.1, TT.aws], ["🔵 Azure", 0, TT.az], ["🟢 Google Cloud", 4.1, TT.gcp]].map(([n, a, c]) => Kit.isle(x, { x: a, r: 1.75, color: c, label: n })); let on = [];
    const W = [["🪣 Files", "bucket", ["aws_s3_bucket", "azurerm_storage_account", "google_storage_bucket"]], ["🖥️ Computer", "server", ["aws_instance", "azurerm_linux_virtual_machine", "google_compute_instance"]], ["🌐 Network", "net", ["aws_vpc", "azurerm_virtual_network", "google_compute_network"]], ["⚡ Function", "fn", ["aws_lambda_function", "azurerm_linux_function_app", "google_cloudfunctions2_function"]]];
    const show = (w) => async () => { on.forEach((o) => Kit.kill(o.g)); x.caption(`${w[0]}: the same thing on every island. Only the <b>sign</b> on it is different.`); on = I.map((i, j) => Kit.thing(x, w[1], { parent: i.g, w: 2.2, d: 1.6, s: w[1] === "net" ? 1 : 1.15, name: w[2][j], ny: 2.1 + (j % 2) * 0.45, ls: 0.34 })); await Promise.all(on.map((o, j) => x.wait(j * 160).then(() => Kit.build(x, o)))); };
    I.forEach((i, j) => x.click(i.g, () => x.run(async () => { x.caption(["🟠 The biggest shop of all. Everything is made of small parts.", "🔵 Likes order: everything belongs in a resource group.", "🟢 Networks around the globe, and containers in a blink."][j]); await Kit.hop(x, i.top, 0.12); })));
    x.caption("Three islands, three dialects. What do you need?"); W.forEach((w, i) => x.btn(w[0], show(w), ["orange", "blue", "green", "purple"][i]));
  });

  /** an island that grows layer by layer; L = [[button-caption, fn(parent) → thing]] */
  function layers(x, isle, L, extra) {
    let n = 0, made = [];
    x.btn("👣 Next layer", async () => { if (n === L.length) { made.splice(0).reverse().forEach((o) => o && Kit.kill(o.g || o)); n = 0; x.caption("🧹 The island is empty again. Once more?"); return; } x.caption(L[n][0]); const r = [].concat(L[n++][1](isle.g)); made.push(...r); for (const o of r) { const g = o.g || o, s = g.scale.x; g.scale.setScalar(0.01); await x.scaleTo(g, s, 0.4); } }, "green");
    x.btn("⏩ Everything", async () => { while (n < L.length) { x.caption(L[n][0]); const r = [].concat(L[n++][1](isle.g)); made.push(...r); await Promise.all(r.map((o) => { const g = o.g || o, s = g.scale.x; g.scale.setScalar(0.01); return x.scaleTo(g, s, 0.4); })); await x.wait(420); } if (extra) x.caption(extra); }, "orange");
    return { has: (k) => n > k };
  }
  const visit = (x, isle, path, okAt, need, cap) => async () => { if (!okAt()) { x.caption(need); return; } x.caption(cap); const b = x.label("🙋", { x: -5.6, y: 1.6, z: 2, size: 0.7, bg: "none" }); for (const p of path) await x.move(b, { x: p[0], y: p[1], z: p[2] }, 0.5, { arc: 0.3 }); await x.wait(400); Kit.kill(b); };

  R("aws", (x) => {
    Kit.set(x, 10.8, 5, [0, 5.8, 11.4, 0.7], false); const i = Kit.isle(x, { r: 3.9, color: TT.aws, label: "🟠 eu-west-1", ls: 0.42, lx: -3.6, ly: 1.5, lz: -1.4, bob: false });
    const L = layers(x, i, [
      ["🌐 <code>aws_vpc</code>: your own fenced-off meadow.", (p) => Kit.thing(x, "net", { parent: p, w: 6, d: 3.6, color: 0xffd9a8 })],
      ["🧱 <code>aws_subnet</code> ×2: each one stands in <b>another building</b> (availability zone). One burns down? The other goes on.", (p) => [-1.4, 1.4].map((a, j) => Kit.thing(x, "net", { parent: p, x: a, y: 0.08, w: 2.5, d: 3, color: [C.sky, C.mint][j], name: "zone " + "ab"[j], ny: 0.35 }))],
      ["🚪 <code>aws_internet_gateway</code>: the gate to the outside, with a signpost (route table).", (p) => { const g = x.group({ parent: p, x: -3.1, z: 1.3 }); [-0.35, 0.35].forEach((d) => x.cyl(0.07, 0.07, 1.2, C.purple, { parent: g, z: d, y: 0.6 })); x.box(0.2, 0.18, 1, C.purple, { parent: g, y: 1.25 }); return g; }],
      ["🧱 <code>aws_security_group</code>: the doorman. Only port 443 may come in.", (p) => Kit.thing(x, "wall", { parent: p, x: -2.2, y: 0.1, z: 1.2, ry: Math.PI / 2, s: 0.8 })],
      ["🖥️ <code>aws_instance</code> ×2: the shop, once per zone.", (p) => [-1.4, 1.4].map((a) => Kit.thing(x, "server", { parent: p, x: a, y: 0.15, z: 0.7, s: 0.9 }))],
      ["🗄️ <code>aws_db_instance</code>: at the very back, without a door to the street.", (p) => Kit.thing(x, "db", { parent: p, x: 0, y: 0.15, z: -1, s: 0.95, name: "orders" })],
    ], "🟠 Done! Twelve little resources, one working shop.");
    x.btn("🙋 A visitor", visit(x, i, [[-3.1, 0.9, 1.3], [-2.2, 1.4, 1.2], [-1.4, 1.7, 0.9], [0, 1.9, -0.8], [-1.4, 1.7, 0.9]], () => L.has(5), "🙋 “Hello? Nobody here yet.” Build all the layers first.", "🙋 Through the gate, past the doorman, to the server, and the server asks the database. <b>Never the visitor directly.</b>"), "purple");
    x.caption("An empty orange island. Build it up, from the ground to the roof.");
  });

  R("azure", (x) => {
    Kit.set(x, 10.8, 5, [0, 5.6, 11.4, 0.9], false); const i = Kit.isle(x, { r: 3.9, color: TT.az, label: "🔵 westeurope", ls: 0.42, lx: -3.6, ly: 1.5, lz: -1.4, bob: false });
    const L = layers(x, i, [
      ["📁 <code>azurerm_resource_group</code>: first the <b>box</b>. Without it, nothing works in Azure.", (p) => { const g = x.group({ parent: p }); x.box(6, 2.7, 3.7, 0x9fd0ff, { parent: g, y: 1.36, opacity: 0.16 }); x.label("📁 rg-pie", { parent: g, y: 2.95, size: 0.42, bg: "#cfe6ff" }); return g; }],
      ["🌐 <code>azurerm_virtual_network</code> with a <code>subnet</code>.", (p) => Kit.thing(x, "net", { parent: p, w: 5.2, d: 3, color: C.sky })],
      ["💳 <code>azurerm_network_interface</code>: the network card is an <b>own part</b>. Only in Azure!", (p) => { const g = x.group({ parent: p, x: -1.6, y: 0.14, z: 1 }); x.box(0.9, 0.12, 0.5, C.green, { parent: g, y: 0.1 }); x.box(0.2, 0.1, 0.2, C.gold, { parent: g, x: 0.2, y: 0.2 }); return g; }],
      ["🖥️ <code>azurerm_linux_virtual_machine</code> is plugged onto it.", (p) => Kit.thing(x, "server", { parent: p, x: -1.6, y: 0.1, z: 0, name: "vm-web" })],
      ["🪣 <code>azurerm_storage_account</code> with a container. The cupboard and its drawer.", (p) => Kit.thing(x, "bucket", { parent: p, x: 0.5, y: 0.1, z: 0.3, name: "photos", color: C.teal })],
      ["🪪 <code>managed identity</code>: the machine gets a badge. Now it may read the photos, <b>without a password</b>.", (p) => { const g = x.group({ parent: p, x: -1.6, y: 1, z: 0.55 }); x.box(0.5, 0.36, 0.04, 0xfffaf0, { parent: g }); x.label("🪪", { parent: g, z: 0.06, size: 0.32, bg: "none" }); return g; }],
    ], "🔵 Everything neatly in one box.");
    x.btn("🗑️ Delete the box", async () => { if (!L.has(0)) return x.caption("There's no box yet."); x.caption("🗑️ Delete the resource group, and <b>everything in it</b> goes too. Wonderful for tests. Terrible on the wrong one!"); await Kit.shake(x, i.g, 0.25); }, "red");
    x.caption("An empty blue island. What does Azure want first? A box!");
  });

  R("gcp", (x) => {
    Kit.set(x, 10.8, 5, [0, 5.6, 11.4, 0.8], false); const i = Kit.isle(x, { r: 3.9, color: TT.gcp, label: "🟢 project pie-lodge-dev", ls: 0.4, lx: -2.6, ly: 2.2, lz: -1.6, bob: false });
    const L = layers(x, i, [
      ["🔌 <code>google_project_service</code>: first flip the switches. Every service is <b>off</b> in the beginning.", (p) => { const g = x.group({ parent: p, x: -2.8, z: 0.4, ry: 0.4 }); x.box(1.1, 1.3, 0.16, 0xfffaf0, { parent: g, y: 0.75 }); ["run", "sql", "vm"].forEach((n, j) => { x.box(0.28, 0.16, 0.1, C.green, { parent: g, x: 0.25, y: 1.15 - j * 0.38, z: 0.12 }); x.label(n, { parent: g, x: -0.22, y: 1.15 - j * 0.38, z: 0.14, size: 0.26, bg: "none" }); }); return g; }],
      ["🌍 <code>google_compute_network</code>: one network for the <b>whole world</b>. Only the subnets have a region.", (p) => { const g = x.group({ parent: p, x: 0.6 }); x.torus(2.2, 0.06, C.blue, { parent: g, y: 0.1, rx: Math.PI / 2 }); [["europe", -1.1, 0.3, C.sky], ["america", 1.2, 0.3, C.yellow]].forEach(([n, a, b, c]) => { x.box(1.8, 0.08, 1.7, c, { parent: g, x: a, y: 0.06, z: b }); x.label(n, { parent: g, x: a, y: 0.2, z: b + 1, size: 0.3, bg: "none" }); }); return g; }],
      ["🪣 <code>google_storage_bucket</code>: all settings in <b>one</b> resource.", (p) => Kit.thing(x, "bucket", { parent: p, x: 0.6, y: 0.1, z: -1.2, name: "photos" })],
      ["🏃 <code>google_cloud_run_v2_service</code>: here's my container, give me an address. Done.", (p) => Kit.thing(x, "box", { parent: p, x: -0.5, y: 0.1, z: 0.3, name: "shop 🌐 https://…", color: C.green })],
    ], "🟢 Four steps to a website. Short!");
    let ex = []; x.btn("👥 Many visitors", async () => { if (!L.has(3)) return x.caption("First we need Cloud Run. Build the layers!"); x.caption("👥 It's getting full! Cloud Run puts up more containers by itself…"); for (let k = 0; k < 4; k++) { const o = Kit.thing(x, "box", { parent: i.g, x: -0.5 + (k % 2 ? 0 : 1.35), y: 0.1 + Math.ceil(k / 2) * 0.68, z: 0.3, color: C.lime }); ex.push(o); await Kit.build(x, o, 0.25); } await x.wait(900); x.caption("🌙 …and at night it goes down to zero. Nobody there, nothing to pay."); for (const o of ex.splice(0).reverse()) await Kit.boom(x, o); }, "purple");
    x.caption("An empty green island. First: the switches.");
  });

  R("beyond", (x) => {
    Kit.set(x, 10.8, 5.6, [0, 6, 11.4, 0.8]);
    const t = Kit.terra(x, { s: 1.3 }); const P = [["☁️ AWS", C.orange, "lb"], ["🧡 Cloudflare", 0xffa64d, "tv"], ["🐙 GitHub", C.purple, "house"], ["🐶 Datadog", C.pink, "tv"], ["☸️ Kubernetes", C.blue, "box"], ["🔐 Vault", C.yellow, "db"]].map(([n, c, k], i) => { const a = (i / 6) * 6.283, px = Math.cos(a) * 4.1, pz = Math.sin(a) * 1.9; x.tube([[0, 0.3, 0], [px * 0.5, 0.12, pz * 0.5], [px, 0.1, pz]], 0.05, c); const o = Kit.thing(x, k, { x: px, z: pz, s: 0.75, color: c, name: n, ls: 0.4 }); o.p = [px, 1, pz]; x.click(o.g, () => x.run(async () => { await Kit.flow(x, [0, 1, 0], o.p, c, 3, 0.4); x.caption(`${n}: one more plug in the same project.`); await Kit.hop(x, o.g, 0.3); })); return o; });
    x.caption("Not only clouds. Everything with an API can be a plug.");
    x.btn("🔗 One value travels", async () => { const S = [[0, "⚖️ AWS builds a load balancer. Its address: <b>lb-7.aws</b>"], [1, "🧡 Cloudflare makes <b>shop.pies.example</b> point to it"], [3, "🐶 Datadog watches that very address"], [2, "🐙 and GitHub learns where to deliver"]]; for (const [k, c] of S) { x.caption(c + "."); await Kit.send(x, "🔗 address", [0, 2.2, 0.4], [P[k].p[0], 1.9, P[k].p[2]], 0.7); await Kit.hop(x, P[k].g, 0.3); await x.wait(500); } x.caption("🎉 Four companies, <b>one</b> apply. No copying, no typos."); }, "green");
    x.btn("🥚 Chicken & egg", async () => { x.caption("🥚 “Build a cluster <b>and</b> put something in it at once.” – “In what? It isn't there yet!”"); await Kit.shake(x, P[4].g, 0.25); await Kit.say(x, t.g, "Two states, please 🙏", 1300, { y: 2.6 }); x.caption("✂️ First state: the cluster. Second state: what goes into it. Peace."); }, "orange");
  });

  R("project", (x) => {
    Kit.set(x, 12, 5.6, [0, 6, 12.4, 0.8]);
    const S = [
      ["🌐 <b>network.tf</b>: the ground, with a public front and a private back.", () => [Kit.thing(x, "net", { w: 10.6, d: 4.8, color: 0xd5c8ff }), Kit.thing(x, "net", { x: -3.6, y: 0.08, w: 2.8, d: 4.2, color: C.yellow, name: "public", ny: 0.4 }), Kit.thing(x, "net", { x: 1.6, y: 0.08, w: 6.8, d: 4.2, color: C.mint, name: "private 🔒", ny: 0.4 })]],
      ["🗄️ <b>database.tf</b>: at the very back. AWS makes the password itself.", () => [Kit.thing(x, "db", { x: 3.9, y: 0.15, z: -0.6, name: "orders", s: 1.15 })]],
      ["🪪 <b>iam.tf</b>: a badge for the app. It opens exactly one drawer.", () => { const k = Kit.key(x, C.gold, { x: 2.4, y: 1.5, z: 1.4, s: 1.2 }); return [{ g: k.g }]; }],
      ["🐳 <b>app.tf</b>: the containers. Three in production.", () => [-1.1, 0, 1.1].map((z) => Kit.thing(x, "box", { x: 0.4, y: 0.15, z: z * 1.15, color: [C.blue, C.teal, C.sky][z + 1.1 | 0] || C.blue }))],
      ["⚖️ <b>app.tf</b>: the load balancer shares out the visitors. The only thing facing the street.", () => [Kit.thing(x, "lb", { x: -3.6, y: 0.15, name: "pies.example", s: 1.15 })]],
    ]; let n = 0, made = [];
    const next = async () => { if (n === S.length) { made.splice(0).forEach((o) => Kit.kill(o.g)); n = 0; x.caption("🧹 Empty site. Once more, from the beginning?"); return; } x.caption(S[n][0]); const r = S[n++][1](); made.push(...r); for (const o of r) await Kit.build(x, o, 0.3); };
    x.caption("An empty building site. Five files, and the shop stands.");
    x.btn("👣 Next file", next, "green");
    x.btn("🥧 Order a pie", async () => { if (n < S.length) { x.caption("🥧 “Closed.” Build all five files first."); return; } const Z = [-1.26, 0, 1.26]; for (let i = 0; i < 3; i++) { x.caption(`🥧 Order ${i + 1}: balancer → container ${i + 1} → database.`); await Kit.flyKill(x, C.pink, [-5.8, 0.6, 1.5], [-3.6, 1.3, 0], 0.35); await Kit.flyKill(x, C.pink, [-3.6, 1.3, 0], [0.4, 0.9, Z[i]], 0.4); await Kit.flyKill(x, C.pink, [0.4, 0.9, Z[i]], [3.9, 1.2, -0.6], 0.4); await Kit.hop(x, made[3].g, 0.15); } TF.confetti && TF.confetti(); x.caption("🎉 The Pie Lodge is open! You could rebuild all of it with one command."); }, "orange");
    x.btn("🕵️ Try the back door", async () => { if (n < 2) return x.caption("Nothing to break into yet."); const b = x.label("🕵️", { x: 6.4, y: 1.4, z: 1, size: 0.8, bg: "none" }); await x.move(b, { x: 5.2 }, 0.5); const w = Kit.thing(x, "wall", { x: 4.9, z: 0.6, y: 0.1, ry: Math.PI / 2, s: 1.3 }); await Kit.build(x, w, 0.2); await x.move(b, { x: 7.5, y: 2.5 }, 0.5, { arc: 1 }); x.caption("🕵️ No way in: private subnet, and the firewall only knows the app."); await x.wait(800); Kit.kill(b); Kit.kill(w.g); }, "purple");
  });

  /* ================= PART 6 ================= */
  R("secrets", (x) => {
    Kit.set(x, 11.4);
    Kit.thing(x, "db", { x: 4.2, z: -0.4, name: "database", s: 1.1 }); const safe = x.group({ x: -4.2, z: -0.4 }); x.box(1.6, 1.6, 1.3, 0x6b6880, { parent: safe, y: 0.8 }); x.torus(0.3, 0.06, C.gold, { parent: safe, y: 0.8, z: 0.7 }); x.label("🔐 secret", { parent: safe, y: 2, size: 0.36 });
    x.tube([[-3.3, 1, 0.2], [-1.2, 1, 0.4], [1.2, 1, 0.4], [3.5, 1, 0]], 0.2, C.teal);
    const H = [["📝 code", -2.1], ["🖥️ screen", 0], ["📒 state", 2.1]].map(([n, a]) => { const g = x.group({ x: a, y: 1, z: 0.45 }); x.ball(0.14, 0x24213a, { parent: g, y: -0.12, z: 0.12 }); x.label(n, { parent: g, y: 0.65, size: 0.34 }); const p = x.cyl(0.6, 0.6, 0.04, C.sky, { x: a, y: 0.02, z: 1.1 }); p.scale.setScalar(0.01); const patch = x.box(0.6, 0.5, 0.1, C.yellow, { parent: g, z: 0.25, y: -0.05 }); patch.visible = false; return { a, p, patch }; }); let lv = 0;
    const run = async () => { for (const [i, h] of H.entries()) { if (i < lv) h.p.scale.setScalar(0.01); } for (const [i, h] of H.entries()) { await Kit.flyKill(x, C.pink, [i ? H[i - 1].a : -3.3, 1, 0.75], [h.a, 1, 0.75], 0.3, 0, 0.13); if (i >= lv) { for (let k = 0; k < 3; k++) { Kit.flyKill(x, C.pink, [h.a, 0.85, 0.7], [h.a + (k - 1) * 0.2, 0.05, 1.1], 0.35, 0, 0.09); await x.wait(90); } await x.scaleTo(h.p, { x: 1, y: 1, z: 1 }, 0.3); } } await Kit.flyKill(x, C.pink, [2.1, 1, 0.75], [4, 1.2, 0], 0.35, 0, 0.13); };
    const L = ["💧 <code>password = \"pie123\"</code>: it drips in <b>three</b> places.", "🩹 A variable from outside: the code is dry. Two leaks left.", "🩹 <code>sensitive = true</code>: the screen is dry. But look at the notebook!", "🫥 <code>ephemeral</code> + <code>password_wo</code>: <b>everything dry.</b> The secret arrives, and nobody wrote it down."];
    x.caption("A password runs through the pipe to the database. Watch the holes.");
    x.btn("💧 Let it run", async () => { x.caption(L[lv]); await run(); }, "pink");
    x.btn("🩹 Next patch", async () => { if (lv === 3) { lv = 0; H.forEach((h) => { h.patch.visible = false; }); x.caption("↺ All patches off."); return; } H[lv].patch.visible = true; lv++; x.caption(L[lv]); await run(); }, "green");
  });

  R("security", (x) => {
    Kit.set(x, 11, 5.6, [0, 5.6, 11.6, 1]);
    const t = Kit.terra(x, { s: 1.15 }); Kit.book(x, { x: 1, z: 0.5, s: 0.7, label: false });
    const W = [["🪪 OIDC", C.yellow, 1.7], ["🧤 small roles", C.orange, 2.2], ["🔐 locked state", C.teal, 2.7], ["🔏 checked plugins", C.purple, 3.2], ["🔍 scanner", C.pink, 3.7]], T = []; let n = 0;
    const wall = (i) => { const [l, c, r] = W[i], g = x.group(); for (let k = 0; k < 26; k++) { const a = (k / 26) * 6.283; if (Math.sin(a) > 0.82) continue; x.box(0.5, 0.45 + (k % 2) * 0.16, 0.16, c, { parent: g, x: Math.cos(a) * r, z: Math.sin(a) * r * 0.62, y: 0.25, ry: -a + Math.PI / 2, outline: false }); } x.label(l, { parent: g, x: (i % 2 ? 1 : -1) * r * 0.9, y: 0.9 + i * 0.34, z: -r * 0.2, size: 0.34 }); return g; };
    x.caption("Terra has the keys to <b>everything</b>. And she's standing in an open field.");
    x.btn("🧱 Another wall", async () => { if (n === 5) { T.splice(0).forEach((g) => Kit.kill(g)); n = 0; x.caption("↺ All walls down."); return; } const g = wall(n); T.push(g); x.caption(["🪪 No permanent keys: an ID card, and a key that melts after an hour.", "🧤 Plans may only look. Only the main branch may build.", "🔐 The notebook: encrypted, locked, only a few people.", "🔏 Plugins with a fingerprint. No swapped tools.", "🔍 A machine reads every change and shouts if a door is open."][n]); n++; g.position.y = -1; await x.move(g, { y: 0 }, 0.45, { ease: "out" }); }, "green");
    x.btn("🕵️ Thief!", async () => { const b = x.label("🕵️", { x: 5.8, y: 1, z: 1.6, size: 0.8, bg: "none" }); if (!n) { await x.move(b, { x: 0.9, y: 1.4, z: 0.6 }, 0.7, { arc: 0.4 }); x.caption("😱 Straight in, and now the thief holds the keys to the whole cloud."); await Kit.shake(x, t.g, 0.2); } else { const r = W[n - 1][2]; await x.move(b, { x: r + 0.5, y: 0.8, z: 1 }, 0.5); await x.move(b, { x: r + 1, y: 2 }, 0.2); await x.move(b, { x: 7, y: 0.6 }, 0.5, { arc: 0.6 }); x.caption(n > 3 ? "🛡️ No chance. The thief looks for an easier castle." : `🛡️ Bounced off! ${n} wall${n > 1 ? "s" : ""}. Better one more, in case that one breaks.`); } await x.wait(500); Kit.kill(b); }, "red");
  });

  R("policy", (x) => {
    Kit.set(x, 11.4);
    x.box(10.6, 0.1, 1.2, 0x8f8bb0, { y: 0.05, z: 0.6 }); const gate = x.group({ x: 0.8, z: 0.6 }); [-0.9, 0.9].forEach((d) => x.box(0.35, 2, 0.35, C.purple, { parent: gate, y: 1, z: d })); const lampR = x.ball(0.15, 0x5b3340, { parent: gate, y: 2.25, z: 0.9 }), lampG = x.ball(0.15, 0x2f5540, { parent: gate, y: 2.25, z: 0.55 }); const bar = x.group({ parent: gate, y: 1, z: 0.9 }); x.box(0.12, 0.14, 1.9, C.red, { parent: bar, z: -0.95 });
    Kit.olive(x, { x: 1.9, z: -1, ry: -0.3, s: 1.1 }); Kit.sheet(x, ["📏 rules", "no public", "owner tag"], { x: 3.9, z: -1.2, w: 1.8, color: C.teal, in: 0x57d5da });
    const send = (n, c, ok, cap) => async () => { const p = Kit.blk(x, n, c, [-5, 0.6, 0.6], [1.7, 0.7, 0.8], { ls: 0.28 }); x.caption(`📝 A plan arrives: <b>${n}</b>`); await x.move(p.g, { x: -0.6 }, 0.8, { ease: "out" }); await x.wait(400); if (ok) { x.setColor(lampG, C.green); await x.spin(bar, { x: -1.3 }, 0.35); x.caption(cap); await x.move(p.g, { x: 5 }, 0.8, { ease: "in" }); await x.spin(bar, { x: 0 }, 0.3); x.setColor(lampG, 0x2f5540); } else { x.setColor(lampR, C.red); await Kit.shake(x, bar, 0.1); x.caption(cap); await x.wait(700); await x.move(p.g, { x: -5.6 }, 0.6); x.setColor(lampR, 0x5b3340); } Kit.kill(p.g); };
    x.caption("Between plan and apply stands a gate. It never sleeps and never gets tired.");
    x.btn("🪣 Private bucket", send("🪣 private", C.mint, true, "✅ Not public, has an owner. Barrier up!"), "green");
    x.btn("📢 Public bucket", send("📢 public", C.orange, false, "⛔ “<b>No public buckets.</b> Set block_public_acls = true.” A good message says how to fix it."), "red");
    x.btn("👻 No owner", send("👻 no tag", C.grey, false, "⛔ “Every bucket needs an <b>Owner</b> tag.” Two minutes of work, and off it goes again."), "orange");
  });

  R("testing", (x) => {
    Kit.set(x, 10.6, 5.2, [0, 4.8, 11.4, 1.5]);
    const L = [["fmt · validate", C.green, 4.6, "1 s", "🧹 Ground floor: is it spelled right? <b>1 second.</b>"], ["tflint · scanner", C.teal, 3.7, "5 s", "🔍 First floor: is it sensible and safe? <b>5 seconds.</b>"], ["test + mocks", C.yellow, 2.8, "10 s", "🎭 Second floor: does my module decide correctly? In a <b>pretend cloud</b>, for free."], ["real test", C.orange, 1.9, "5 min", "🌍 Right at the top: really build it, knock, tear it down. <b>Rare</b>, but honest."]]; let T = [];
    const add = async () => { const i = T.length, [n, c, w, t] = L[i], g = x.group({ x: -0.6, y: 5 }); x.box(w, 0.7, 1.8 - i * 0.2, c, { parent: g }); x.label(n, { parent: g, z: 1, size: 0.36, bg: "none" }); x.label("⏱️ " + t, { parent: g, x: w / 2 + 0.7, size: 0.32 }); T.push(g); await x.move(g, { y: 0.37 + i * 0.74 }, 0.4, { ease: "in" }); };
    x.caption("Tests come in floors. Start at the bottom!");
    x.btn("🧱 Next floor", async () => { if (T.length === 4) { T.splice(0).forEach((g) => Kit.kill(g)); x.caption("↺ Once more from the ground."); return; } x.caption(L[T.length][4]); await add(); }, "green");
    x.btn("🐞 Drop a bug", async () => { if (!T.length) return x.caption("🐞 Without tests the bug walks straight into production."); const k = Math.floor(Math.random() * T.length), b = x.label("🐞", { x: -0.6, y: 5.6, z: 1.4, size: 0.7, bg: "none" }); x.caption("🐞 Here comes a bug…"); for (let i = T.length - 1; i > k; i--) { } await x.move(b, { x: 3.6, y: 0.4 }, 0.6, { arc: 0.5 }); for (let i = 0; i <= k; i++) await x.move(b, { x: 2.4, y: 0.5 + i * 0.74 }, 0.25); await Kit.hop(x, T[k], 0.12); Kit.puff(x, [2.4, 0.5 + k * 0.74, 1.4], C.lime); Kit.kill(b); x.caption(`✅ Caught by <b>${L[k][0]}</b> after ${L[k][3]}. The further down, the cheaper.`); }, "red");
    x.btn("🙃 Upside down", async () => { if (T.length < 4) return x.caption("Stack all four floors first."); x.caption("🙃 Only real tests, hardly any quick ones? Slow, expensive and wobbly."); await Promise.all(T.map((g, i) => x.move(g, { y: 0.37 + (3 - i) * 0.74 }, 0.5))); for (const g of T) Kit.shake(x, g, 0.2); await x.wait(1100); await Promise.all(T.map((g, i) => x.move(g, { y: 0.37 + i * 0.74 }, 0.5))); }, "purple");
  });
})();
