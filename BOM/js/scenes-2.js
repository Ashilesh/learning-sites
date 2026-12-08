/* =========================================================
   Scenes for chapters 10-20 (software and the xBOM family)
   ========================================================= */
(function () {
  const { C } = Kit;
  const R = Kit.register;

  /* ---------- CH10: the software tower ---------- */
  R("tower", (x) => {
    x.fit = 9;
    x.cam(0, 4.4, 14, 2.4);
    x.floor(5.5, C.cream);
    const blocks = [];
    const add = (name, w, color, px, py) => {
      const g = x.group({ x: px, y: py + 8 });
      const b = x.box(w, 0.9, 1.8, color, { parent: g });
      const l = x.label(name, { size: 0.36, z: 1.0, parent: g, bg: "none" });
      blocks.push({ g, b, l, y: py, name });
      x.setOpacity(g, 0);
      return blocks[blocks.length - 1];
    };
    add("🐧 Linux OS packages", 6.4, C.dark, 0, 0.45);
    add("☕ Java runtime", 6.0, C.blue, 0, 1.35);
    add("spring", 1.9, C.green, -2.05, 2.25);
    add("jackson", 1.9, C.teal, 0, 2.25);
    const log4j = add("log4j 2.14", 1.9, C.lime, 2.05, 2.25);
    add("netty", 1.9, C.purple, -1, 3.15);
    add("guava", 1.9, C.orange, 1, 3.15);
    add("⭐ your code", 2.4, C.pink, 0, 4.05);
    blocks[0].l.setColors("rgba(0,0,0,0)", "#fffaf0");
    const qs = [];
    for (let i = 0; i < 5; i++) { const q = x.label("❓", { x: x.rnd(-3.5, 3.5), y: x.rnd(1, 5.5), z: x.rnd(-1, 1.5), size: 0.6, bg: "none" }); x.setOpacity(q, 0); qs.push(q); }
    const finding = x.label("", { y: 5.5, z: 1, size: 0.4 });
    x.setOpacity(finding, 0);
    const scan = x.box(7.5, 0.05, 2.6, C.yellow, { y: 6, opacity: 0.0, outline: false });
    x.caption("🧱 Apps are built like towers: a little of <b>your code</b> on top of lots of <b>other people's code</b>.");
    x.btn("🧱 Build the app", async () => {
      for (const b of blocks) { x.fade(b.g, 1, 0.2); await x.move(b.g, { y: b.y }, 0.4, { ease: "out" }); }
      x.caption("Most of the tower is <b>open-source</b> libraries you didn't write. Each of them is a component, and many have their own dependencies.");
    }, "pink");
    x.btn("🔥 Log4Shell!", async () => {
      x.setColor(log4j.b, C.red);
      await x.anim(1, (k) => { blocks.forEach((b, i) => (b.g.rotation.z = Math.sin(k * 25 + i) * 0.03 * (1 - k))); });
      qs.forEach((q, i) => x.fade(q, 1, 0.3, { delay: i * 0.1 }));
      x.caption("Dec 2021: a huge hole is found in <b>log4j</b>. Every company asks: <b>“Do WE use it? Where?”</b> Without a list, teams searched for weeks.");
    }, "red");
    x.btn("🧾 Check the SBOM", async () => {
      qs.forEach((q) => x.fade(q, 0, 0.2));
      scan.material.opacity = 0.5;
      await x.move(scan, { y: 0.2 }, 1.2, { ease: "lin" });
      scan.material.opacity = 0;
      scan.position.y = 6;
      finding.setText("SBOM says: log4j-core 2.14.1 ✔ found");
      await x.fade(finding, 1, 0.3);
      await x.scaleTo(log4j.g, 1.2, 0.3); await x.scaleTo(log4j.g, 1, 0.3);
      x.caption("With an <b>SBOM</b> (software bill of materials) it's a lookup: “log4j-core 2.14.1, in these 3 apps”. Minutes, not weeks.");
    }, "blue");
    x.btn("🩹 Patch", async () => {
      x.setColor(log4j.b, C.green);
      log4j.l.setText("log4j 2.17.1");
      finding.setText("Patched ✔ and the SBOM is updated");
      await x.spin(log4j.g, { y: Math.PI * 2 }, 0.8); log4j.g.rotation.y = 0;
      x.caption("Patch, rebuild, and generate a fresh SBOM. The new list proves the fix shipped.");
    }, "green");
  });

  /* ---------- CH11: scanning a container image ---------- */
  R("scanner", (x) => {
    x.fit = 11;
    x.cam(0, 4.5, 14, 2);
    x.floor(6, C.cream);
    const layers = [["OS packages", C.dark, ["openssl", "zlib", "libc"]], ["Runtime", C.blue, ["python 3.12"]], ["Libraries", C.green, ["requests", "flask", "urllib3"]], ["Your app", C.pink, ["shop-api"]]];
    const L = layers.map((l, i) => {
      const g = x.group({ x: -2.2, y: 0.5 + i * 1.05 });
      x.box(3.6, 0.9, 2.4, l[1], { parent: g, opacity: 0.92 });
      x.label(l[0], { size: 0.36, z: 1.3, parent: g, bg: "none", fg: i === 0 ? "#fffaf0" : "#24213a" });
      return g;
    });
    const doc = x.group({ x: 3.6, y: 0.1 });
    x.box(2.4, 0.15, 3, C.white, { parent: doc });
    const docL = x.label("📄 SBOM\n(empty)", { y: 2.8, size: 0.4, parent: doc });
    const ring = x.torus(2.6, 0.1, C.yellow, { rx: Math.PI / 2, x: -2.2, y: 5.2 });
    x.setOpacity(ring, 0);
    let found = [];
    async function scan(which, msg) {
      found = [];
      docL.setText("📄 SBOM\n(scanning…)");
      x.fade(ring, 1, 0.2);
      for (let i = layers.length - 1; i >= 0; i--) {
        await x.move(ring, { y: 0.5 + i * 1.05 }, 0.45, { ease: "lin" });
        if (!which.includes(i)) { await x.anim(0.15, (k) => L[i].scale.setScalar(1 - 0.03 * Math.sin(k * Math.PI))); continue; }
        for (const name of layers[i][2]) {
          const c = x.box(0.35, 0.35, 0.35, layers[i][1], { x: -2.2, y: 0.5 + i * 1.05, z: 1.3 });
          await x.move(c, { x: 3.6, y: 0.3, z: x.rnd(-1, 1) }, 0.4, { arc: 1.5 });
          x.fade(c, 0, 0.2);
          found.push(name);
          docL.setText("📄 SBOM\n" + found.join(", ").replace(/(([^,]*,){3})/g, "$1\n"));
        }
      }
      await x.move(ring, { y: 5.2 }, 0.4);
      x.fade(ring, 0, 0.2);
      x.caption(msg);
    }
    x.caption("📦 A container image is a stack of layers. Where you <b>point the scanner</b> decides what ends up in the SBOM.");
    x.btn("📄 Source (lockfile)", () => scan([2], "A <b>source SBOM</b> reads lockfiles like <code>requirements.txt</code>: it sees your libraries, but not the OS or runtime underneath."), "green");
    x.btn("🔨 Build", () => scan([2, 3], "A <b>build SBOM</b> is made while compiling: exact versions of libraries plus your app, with hashes. The most accurate for your own code."), "blue");
    x.btn("📦 Image (analyzed)", () => scan([0, 1, 2, 3], "An <b>analyzed SBOM</b> scans the finished image: OS packages like <b>openssl</b> too. Catches things the lockfile never knew about."), "pink");
  });

  /* ---------- CH12: vulnerabilities and VEX ---------- */
  R("vex", (x) => {
    x.fit = 14;
    x.cam(0, 7.5, 12.5, 0.8);
    x.sway = 0.25;
    const app = x.ball(0.7, C.pink, { y: 1.5 });
    x.label("your app", { y: 2.7, size: 0.4 });
    const nodes = [];
    const names = ["web-fw", "json-lib", "img-lib", "auth", "http", "xml", "zip", "log", "yaml", "crypto", "regex", "date"];
    names.forEach((n, i) => {
      const direct = i < 5;
      const a = (i / (direct ? 5 : 7)) * Math.PI * 2 + (direct ? 0 : 0.4);
      const r = direct ? 3.2 : 6;
      const px = Math.cos(a) * r, pz = Math.sin(a) * r, py = direct ? 1.5 : 0.6;
      const b = x.ball(direct ? 0.42 : 0.32, direct ? C.blue : C.teal, { x: px, y: py, z: pz });
      const l = x.label(n, { x: px, y: py + 0.8, z: pz, size: 0.32 });
      const parent = direct ? { position: app.position } : nodes[(i - 5) % 5].b;
      x.line([[parent.position.x, parent.position.y, parent.position.z], [px, py, pz]], 0x8a86a8);
      nodes.push({ b, l, n, px, py, pz });
    });
    const cves = [5, 7, 8, 1, 9]; // indexes that get flagged
    const verdict = { 5: ["not_affected", "code not reachable"], 7: ["not_affected", "feature off"], 8: ["fixed", "backported"], 1: ["not_affected", "not present"], 9: ["affected", "patch now!"] };
    x.caption("🕸️ Your app and its <b>dependency graph</b>: 5 direct libraries (blue) and their transitive ones (teal).");
    x.btn("🚨 Scan for CVEs", async () => {
      for (const i of cves) { x.setColor(nodes[i].b, C.red); nodes[i].l.setText(nodes[i].n + " ⚠ CVE"); await x.scaleTo(nodes[i].b, 1.5, 0.2); await x.scaleTo(nodes[i].b, 1, 0.2); }
      x.caption("The scanner matches SBOM components against vulnerability databases: <b>5 alerts</b>. Panic? Not yet. Many may not matter for <b>this</b> app.");
    }, "red");
    x.btn("🧐 Apply VEX", async () => {
      for (const i of cves) {
        const [s, why] = verdict[i];
        x.setColor(nodes[i].b, s === "affected" ? C.red : s === "fixed" ? C.green : C.grey);
        nodes[i].l.setText(`${nodes[i].n}: ${s}\n(${why})`);
        await x.wait(250);
      }
      x.caption("A <b>VEX</b> document is the supplier's answer per CVE: <b>not_affected</b> (and why), <b>fixed</b>, <b>under_investigation</b> or <b>affected</b>. 5 alerts → <b>1 real job</b>.");
    }, "purple");
    x.btn("🩹 Patch", async () => {
      x.setColor(nodes[9].b, C.green); nodes[9].l.setText("crypto: fixed ✔");
      await x.spin(nodes[9].b, { y: Math.PI * 2 }, 0.6);
      x.caption("Fix the one that's real, ship, and publish an updated VEX saying <b>fixed</b>. Customers' scanners go quiet too.");
    }, "green");
  });

  /* ---------- CH13: the xBOM family carousel ---------- */
  R("family", (x) => {
    x.fit = 11;
    x.cam(0, 4.2, 14, 1.6);
    x.floor(6.3, C.cream);
    const ring = x.group();
    const kinds = [
      ["SBOM", "software parts: libraries, packages, versions", C.blue, (g) => { for (let i = 0; i < 3; i++) for (let j = 0; j <= i; j++) x.box(0.5, 0.5, 0.5, [C.blue, C.teal, C.pink][i], { x: (j - i / 2) * 0.55, y: 1.85 - i * 0.55, parent: g }); }],
      ["HBOM", "hardware: chips, boards, sensors", C.green, (g) => { x.box(1.4, 0.2, 1.4, C.green, { y: 0.6, parent: g }); x.box(0.6, 0.15, 0.6, C.dark, { y: 0.78, parent: g }); for (let i = 0; i < 4; i++) x.box(0.08, 0.05, 0.25, C.gold, { x: -0.6 + i * 0.4, y: 0.6, z: 0.8, parent: g }); }],
      ["CBOM", "cryptography: algorithms, keys, certificates", C.yellow, (g) => { x.box(1.1, 0.9, 0.5, C.yellow, { y: 0.8, parent: g }); x.torus(0.38, 0.1, C.steel, { y: 1.45, parent: g }); }],
      ["AI/ML-BOM", "AI models, datasets, training", C.pink, (g) => { x.ball(0.55, C.pink, { x: -0.25, y: 1, parent: g }); x.ball(0.55, 0xff7fb0, { x: 0.25, y: 1, parent: g }); }],
      ["SaaSBOM", "cloud services and data flows", C.sky, (g) => { [[-0.5, 1, 0.4], [0, 1.25, 0.55], [0.5, 1, 0.4]].forEach(([a, b, r]) => x.ball(r, C.white, { x: a, y: b, parent: g })); }],
      ["OBOM", "operations: OS, config, runtime setup", C.purple, (g) => { x.box(1, 1.6, 0.9, C.dark, { y: 0.9, parent: g }); for (let i = 0; i < 3; i++) x.box(0.7, 0.12, 0.05, C.lime, { y: 0.5 + i * 0.4, z: 0.47, parent: g }); }],
      ["MBOM", "how the product is made", C.orange, (g) => { x.box(1.3, 0.9, 1, C.orange, { y: 0.45, parent: g }); x.cyl(0.15, 0.15, 0.9, C.dark, { x: 0.4, y: 1.3, parent: g }); }],
      ["VEX / VDR", "which vulnerabilities really matter", C.red, (g) => { x.cyl(0.7, 0.7, 0.2, C.red, { y: 1, rx: Math.PI / 2, seg: 6, parent: g }); x.label("✔", { y: 1, z: 0.2, size: 0.6, parent: g, bg: "none", fg: "#fff" }); }],
    ];
    const n = kinds.length, R0 = 4.4;
    const items = kinds.map((k, i) => {
      const a = (i / n) * Math.PI * 2;
      const g = x.group({ x: Math.sin(a) * R0, z: Math.cos(a) * R0, parent: ring });
      x.cyl(0.9, 0.9, 0.15, k[2], { y: 0.07, parent: g });
      k[3](g);
      x.label(k[0], { y: 2.7, size: 0.42, parent: g });
      return g;
    });
    let cur = 0;
    async function go(i) {
      cur = (i + n) % n;
      const target = -(cur / n) * Math.PI * 2;
      let d = target - ring.rotation.y;
      d = ((d + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI;
      await x.spin(ring, { y: ring.rotation.y + d }, 0.6);
      items.forEach((g, j) => x.scaleTo(g, j === cur ? 1.25 : 0.9, 0.3));
      x.caption(`<b>${kinds[cur][0]}</b>: ${kinds[cur][1]}. Same idea every time: <b>an honest list of what's inside</b>.`);
    }
    items.forEach((g, i) => x.click(g, () => x.run(() => go(i))));
    go(0);
    x.btn("◀", () => go(cur - 1), "ghost");
    x.btn("Next ▶", () => go(cur + 1), "pink");
  });

  /* ---------- CH14: CBOM and the quantum threat ---------- */
  R("cbom", (x) => {
    x.fit = 15;
    x.cam(0, 5.5, 14, 0.6);
    x.floor(7.4, C.cream);
    const srv = x.box(1.6, 2, 1.2, C.dark, { y: 1 });
    x.label("🖥️ our app", { y: 2.6, size: 0.4 });
    const peers = [
      ["🌐 Browser", -6.2, 0.6, "TLS · ECDHE (key exchange)", "q", "ML-KEM-768 hybrid"],
      ["🗄️ Database", 6.2, 0.6, "AES-256-GCM", "ok", "AES-256-GCM"],
      ["🤝 Partner API", -3.4, -5, "RSA-2048 certificate", "q", "ML-DSA-65 certificate"],
      ["📦 Old service", 3.4, -5, "SHA-1 signatures", "bad", "SHA-256 + ML-DSA"],
    ];
    const locks = peers.map(([name, px, pz, alg, kind, fix]) => {
      x.box(1.4, 1, 1, C.blue, { x: px, y: 0.5, z: pz });
      x.label(name, { x: px, y: 1.6, z: pz, size: 0.36 });
      x.line([[0, 0.6, 0], [px, 0.6, pz]], 0x24213a, { dashed: true });
      const lg = x.group({ x: px / 2, y: 0.9, z: pz / 2 });
      const body = x.box(0.7, 0.55, 0.35, C.yellow, { parent: lg });
      const sh = x.torus(0.22, 0.07, C.steel, { y: 0.35, parent: lg });
      const l = x.label("?", { y: pz < -1 ? 1.5 : 0.95, z: 0.3, size: 0.3, parent: lg });
      return { lg, body, sh, l, alg, kind, fix };
    });
    x.caption("🔐 Every connection is protected by some <b>cryptography</b>. Do you know which algorithm guards which lock? A <b>CBOM</b> does.");
    x.btn("🔍 Make the CBOM", async () => {
      for (const k of locks) { k.l.setText(k.alg); await x.scaleTo(k.lg, 1.3, 0.2); await x.scaleTo(k.lg, 1, 0.2); }
      x.caption("The <b>CBOM</b> inventories each crypto asset: algorithm, key size, certificate, protocol, and <b>where</b> it's used.");
    }, "blue");
    x.btn("⚛️ Quantum arrives", async () => {
      for (const k of locks) {
        if (k.kind === "ok") { x.setColor(k.body, C.green); continue; }
        x.setColor(k.body, C.red);
        await Promise.all([x.move(k.sh, { y: 0.75, x: 0.3 }, 0.3), x.spin(k.sh, { z: -0.8 }, 0.3)]);
      }
      x.caption("A big enough quantum computer breaks <b>RSA and ECC</b>. SHA-1 was already broken. AES-256 survives. Thanks to the CBOM, you know <b>exactly</b> which 3 locks to change.");
    }, "red");
    x.btn("🛡️ Migrate to PQC", async () => {
      for (const k of locks) {
        x.setColor(k.body, C.green);
        await Promise.all([x.move(k.sh, { y: 0.35, x: 0 }, 0.3), x.spin(k.sh, { z: 0 }, 0.3)]);
        k.l.setText(k.fix);
      }
      x.caption("Swap to <b>post-quantum</b> algorithms (ML-KEM for key exchange, ML-DSA for signatures). Update the CBOM, and you can <b>prove</b> the migration is done.");
    }, "green");
  });

  /* ---------- CH15: CycloneDX as a filing cabinet ---------- */
  R("drawers", (x) => {
    x.fit = 7.5;
    x.cam(0, 4, 14, 2.8);
    x.floor(5, C.cream);
    const D = [
      ["metadata", "who made this BOM, when, with which tool, about which product"],
      ["components", "the parts: libraries, files, firmware, models, crypto assets…"],
      ["services", "external APIs and cloud services the product talks to"],
      ["dependencies", "who depends on whom: the tree, as bom-ref → bom-ref links"],
      ["compositions", "how complete the list is: complete, incomplete, unknown"],
      ["vulnerabilities", "known CVEs plus their analysis (VEX/VDR)"],
      ["formulation", "how it was built: the steps, tools and environment"],
      ["annotations", "notes and comments people or tools add to any part"],
      ["declarations", "claims and evidence for standards (attestations, 1.6+)"],
      ["citations", "where each piece of data came from (new in 1.7)"],
    ];
    const cab = x.box(5.2, 5.8, 2.6, C.blue, { y: 2.95 });
    const dr = D.map((d, i) => {
      const col = i % 2, row = Math.floor(i / 2);
      const g = x.group({ x: col ? 1.25 : -1.25, y: 5.2 - row * 1.1, z: 1.2 });
      x.box(2.3, 0.95, 0.4, [C.pink, C.orange, C.yellow, C.lime, C.teal, C.red, C.purple, C.sky, C.green, C.gold][i], { parent: g });
      x.box(0.6, 0.12, 0.12, C.steel, { y: -0.2, z: 0.25, parent: g });
      x.label(d[0], { y: 0.18, z: 0.25, size: 0.32, parent: g, bg: "none" });
      return g;
    });
    let open = -1;
    async function pick(i) {
      if (open >= 0) await x.move(dr[open], { z: 1.2 }, 0.25);
      open = (i + D.length) % D.length;
      await x.move(dr[open], { z: 2.6 }, 0.35, { ease: "back" });
      x.caption(`<b>${D[open][0]}</b>: ${D[open][1]}.`);
    }
    dr.forEach((g, i) => x.click(g, () => x.run(() => pick(i))));
    x.btn("◀", () => pick(open - 1), "ghost");
    x.btn("Open next drawer ▶", () => pick(open + 1), "pink");
    x.caption("🗄️ A CycloneDX BOM is a cabinet with labelled drawers. Tap a drawer to see what goes in it.");
  });

  /* ---------- CH16: the version staircase ---------- */
  R("stairs", (x) => {
    x.fit = 15;
    x.cam(0, 5, 13.5, 3.3);
    x.sway = 0.1;
    const V = [
      ["1.0", "2018", "the start: components + purl"], ["1.1", "2019", "pedigree: where parts came from"],
      ["1.2", "2020", "services + SWID tags"], ["1.3", "2021", "compositions: known unknowns"],
      ["1.4", "2022", "vulnerabilities + VEX"], ["1.5", "2023", "ML-BOM, formulation, MBOM, OBOM"],
      ["1.6", "2024", "CBOM + attestations, ECMA-424"], ["1.7", "2025", "citations, patents, crypto registry"],
      ["2.0", "2026*", "announced: file + API, provenance everywhere"],
    ];
    const cols = [C.pink, C.orange, C.yellow, C.lime, C.green, C.teal, C.blue, C.purple, C.red];
    const steps = V.map((v, i) => {
      const h = 0.4 + i * 0.5;
      const s = x.box(1.45, h, 2, cols[i], { x: -6 + i * 1.5, y: h / 2, opacity: i === 8 ? 0.55 : undefined });
      x.label(v[0], { x: -6 + i * 1.5, y: h + 0.45, z: 1.0, size: 0.4 });
      return { s, h };
    });
    const guy = x.group({ x: -6, y: steps[0].h });
    x.cyl(0.25, 0.32, 0.7, C.dark, { y: 0.35, parent: guy });
    x.ball(0.25, C.peach, { y: 0.92, parent: guy });
    let at = 0;
    const say = () => x.caption(`<b>CycloneDX ${V[at][0]}</b> (${V[at][1]}): ${V[at][2]}.` + (at === 8 ? " <i>*Announced Aug 2026; check cyclonedx.org for the final release.</i>" : ""));
    say();
    x.btn("⬆️ Next version", async () => {
      if (at >= V.length - 1) return;
      at++;
      await x.move(guy, { x: -6 + at * 1.5, y: steps[at].h + 0.02 }, 0.5, { arc: 0.9 });
      say();
    }, "pink");
    x.btn("⏮ Restart", async () => { at = 0; await x.move(guy, { x: -6, y: steps[0].h }, 0.6, { arc: 1 }); say(); }, "ghost");
  });

  /* ---------- CH17: converting between formats ---------- */
  R("convert", (x) => {
    x.fit = 12;
    x.cam(0, 5, 14, 1.4);
    x.floor(6.5, C.cream);
    x.cyl(2, 2, 0.6, C.blue, { x: -3.6, y: 0.3 });
    x.cyl(2, 2, 0.6, C.purple, { x: 3.6, y: 0.3 });
    x.label("CycloneDX", { x: -3.6, y: 3.6, size: 0.5 });
    x.label("SPDX", { x: 3.6, y: 3.6, size: 0.5 });
    const items = [["component", C.pink, 1], ["version", C.orange, 1], ["license", C.lime, 1], ["hash", C.teal, 1], ["depends-on", C.yellow, 1], ["service", C.sky, 0], ["crypto asset", C.gold, 0], ["formulation", C.green, 0]];
    const cubes = items.map((it, i) => {
      const g = x.group({ x: -4.6 + (i % 3) * 1, y: 0.95 + Math.floor(i / 3) * 0.9, z: 0 });
      x.box(0.7, 0.7, 0.7, it[1], { parent: g });
      x.label(it[0], { y: 0.65, size: 0.28, parent: g });
      return { g, it, home: g.position.clone() };
    });
    x.caption("🔁 Two popular SBOM formats. Moving data between them works well for the basics. But not everything has a twin on the other side.");
    x.btn("➡️ Convert", async () => {
      let k = 0;
      for (const c of cubes) {
        if (c.it[2]) {
          const i = k++;
          await x.move(c.g, { x: 2.6 + (i % 3) * 1, y: 0.95 + Math.floor(i / 3) * 0.9 }, 0.5, { arc: 1.8 });
        } else {
          await x.move(c.g, { x: 0, y: 2.2 }, 0.4, { arc: 1.2 });
          await Promise.all([x.move(c.g, { y: -2.5, z: 2 }, 0.5, { ease: "in" }), x.fade(c.g, 0, 0.5)]);
        }
      }
      x.caption("The core (name, version, license, hash, dependencies) maps cleanly. Things one format models richly, like <b>services</b>, <b>crypto assets</b> or <b>build formulation</b>, may <b>fall off</b> in translation. Pick one format and stick to it where you can.");
    }, "pink");
    x.btn("↩️ Reset", async () => { await Promise.all(cubes.map((c) => Promise.all([x.fade(c.g, 1, 0.3), x.move(c.g, { x: c.home.x, y: c.home.y, z: 0 }, 0.5)]))); x.caption("Back on the CycloneDX side."); }, "ghost");
  });

  /* ---------- CH18: the SBOM pipeline in production ---------- */
  R("pipeline", (x) => {
    x.fit = 15.5;
    x.cam(0, 6, 13.5, 0.9);
    x.sway = 0.07;
    x.box(15, 0.35, 2, C.dark, { y: 0.17 });
    const st = [["💻 Code", -6, C.pink], ["⚙️ Build", -3.6, C.orange], ["🧾 SBOM", -1.2, C.yellow], ["✍️ Sign", 1.2, C.lime], ["🗄️ Store", 3.6, C.teal], ["📡 Watch", 6, C.purple]];
    st.forEach(([n, px, c]) => { x.box(1.6, 1.4, 0.4, c, { x: px, y: 1.1, z: -1.2 }); x.label(n, { x: px, y: 2.3, z: -1.2, size: 0.38 }); });
    const radar = x.group({ x: 6, y: 1.9, z: 1.9 });
    x.cyl(0.1, 0.1, 1.2, C.steel, { y: -0.6, parent: radar });
    const dish = x.cone(0.6, 0.35, C.white, { rx: Math.PI, parent: radar });
    const shelfY = [0.7, 1.6];
    const shelf = x.group({ x: 3.6, z: 2.2 });
    x.box(2.4, 0.1, 1, C.wood, { y: 0.2, parent: shelf }); x.box(2.4, 0.1, 1, C.wood, { y: 1.1, parent: shelf });
    const old = [x.box(0.5, 0.5, 0.5, C.blue, { x: -0.7, y: 0.5, parent: shelf }), x.box(0.5, 0.5, 0.5, C.blue, { x: 0, y: 0.5, parent: shelf }), x.box(0.5, 0.5, 0.5, C.blue, { x: 0.7, y: 1.4, parent: shelf })];
    const alert = x.label("", { x: 3.6, y: 4.2, z: 2.2, size: 0.42, bg: "#ff4757", fg: "#fff" });
    x.setOpacity(alert, 0);
    let pkg = null;
    x.tick((dt) => (radar.rotation.y += dt * 0.8));
    x.caption("🏭 In production, SBOMs are made by <b>robots, on every build</b>, not by people with spreadsheets.");
    x.btn("▶️ Run pipeline", async () => {
      if (pkg) x.setOpacity(pkg, 0);
      pkg = x.group({ x: -6, y: 0.65 });
      x.box(0.7, 0.6, 0.7, C.blue, { parent: pkg });
      const paper = x.box(0.6, 0.04, 0.5, C.white, { y: 0.33, parent: pkg }); x.setOpacity(paper, 0);
      const seal = x.ball(0.14, C.red, { y: 0.4, z: 0.3, parent: pkg }); x.setOpacity(seal, 0);
      const msg = ["Developer pushes code.", "CI builds the app (and container image).", "A tool (Syft, Trivy, cdxgen…) writes a CycloneDX/SPDX <b>SBOM</b>, attached to the build.", "The SBOM is <b>signed</b> (e.g. Sigstore cosign) so nobody can swap it.", "Stored next to the artifact in a registry and sent to an SBOM platform (e.g. Dependency-Track)."];
      for (let i = 0; i < 5; i++) {
        await x.move(pkg, { x: st[i][1] }, 0.6);
        if (i === 2) await x.fade(paper, 1, 0.2);
        if (i === 3) await x.fade(seal, 1, 0.2);
        x.caption(msg[i]);
        await x.wait(500);
      }
      await x.move(pkg, { x: 2.9, y: 1.6, z: 2.2 }, 0.6, { arc: 1 });
      x.caption("Done: every release has a <b>signed, versioned SBOM</b> stored with it. Now the boring part becomes magic…");
    }, "pink");
    x.btn("📡 New CVE tomorrow", async () => {
      alert.setText("⚠ CVE-2027-0042 hits 2 releases!");
      x.fade(alert, 1, 0.3);
      for (const o of [old[0], old[2]]) { x.setColor(o, C.red); await x.scaleTo(o, 1.3, 0.2); await x.scaleTo(o, 1, 0.2); }
      x.caption("The platform <b>keeps re-checking stored SBOMs</b> against new vulnerability data. A brand-new CVE? It instantly knows which shipped releases are hit, even old ones nobody rebuilt.");
    }, "red");
  });

  /* ---------- CH19: messy vs tidy BOM ---------- */
  R("health", (x) => {
    x.fit = 10;
    x.cam(0, 4.5, 14, 2.2);
    x.floor(6.5, C.cream);
    x.label("😵 messy BOM", { x: -3.2, y: 5.8, size: 0.45 });
    x.label("😎 tidy BOM", { x: 3.2, y: 5.8, size: 0.45 });
    const tidy = [];
    for (let i = 0; i < 5; i++) tidy.push(x.box(2.2, 0.8, 1.4, [C.green, C.teal, C.blue, C.purple, C.pink][i], { x: 3.2, y: 0.4 + i * 0.85 }));
    const messy = [];
    const issues = [["dup", "PN-7 & PN-007?"], ["uom", "5 (box? each?)"], ["loop", "A needs B needs A"], ["id", "no ID / version"], ["stale", "last edit 2019"]];
    issues.forEach(([k, t], i) => {
      const g = x.group({ x: -3.2 + x.rnd(-0.5, 0.5), y: 0.4 + i * 0.85, ry: x.rnd(-0.4, 0.4) });
      const b = x.box(2.2, 0.8, 1.4, C.grey, { parent: g });
      const l = x.label(t, { z: 1.0, size: 0.3, parent: g, bg: "none" });
      messy.push({ g, b, l, k, fixed: false, i });
    });
    let left = issues.length;
    x.tick((dt, t) => { messy.forEach((m, i) => { if (!m.fixed) m.g.rotation.z = Math.sin(t * 3 + i) * 0.04 * (left / issues.length); else m.g.rotation.z *= 0.9; }); });
    async function fix(k, msg, color) {
      const m = messy.find((q) => q.k === k);
      if (m.fixed) { x.caption(msg); return; }
      m.fixed = true; left--;
      x.setColor(m.b, color);
      m.l.setText("✔ fixed");
      await Promise.all([x.move(m.g, { x: -3.2 }, 0.4), x.spin(m.g, { y: 0 }, 0.4)]);
      x.caption(msg + (left === 0 ? " 🎉 <b>The tower stands straight!</b>" : ""));
    }
    x.caption("👈 This BOM has 5 classic problems and wobbles. Fix them one by one.");
    x.btn("🔢 One part, one number", () => fix("dup", "<b>Duplicates</b>: the same screw had two part numbers, so stock and cost were split. Merge them; one item, one number.", C.green), "pink");
    x.btn("📏 Units", () => fix("uom", "<b>Unit of measure</b>: “5” what? Always store the unit (each, metre, litre, gram) with the quantity.", C.teal), "orange");
    x.btn("🔁 Break the loop", () => fix("loop", "<b>Circular reference</b>: A contains B contains A. MRP would loop forever. Tools must reject cycles.", C.blue), "blue");
    x.btn("🪪 IDs", () => fix("id", "<b>Identity</b>: every component needs a unique ID and version (part number + revision, or purl for software).", C.purple), "purple");
    x.btn("🕰️ Keep it fresh", () => fix("stale", "<b>Freshness</b>: a BOM nobody updates lies. Generate it automatically from the source of truth on every change.", C.pink), "green");
  });

  /* ---------- CH20: one robot, every BOM ---------- */
  R("robotall", (x) => {
    x.fit = 9.5;
    x.cam(0, 3.8, 10, 2.1);
    x.floor(5.5, C.cream);
    const rb = Kit.makeRobot(x);
    const all = rb.parts.map((p) => p.obj);
    const code = x.label("firmware 2.3.1\nlibc · lwIP · mbedTLS", { x: 2.8, y: 2.6, size: 0.36 });
    const lock = x.group({ x: 0.7, y: 4.1 });
    x.box(0.45, 0.35, 0.2, C.yellow, { parent: lock }); x.torus(0.14, 0.045, C.steel, { y: 0.22, parent: lock });
    const brain = x.label("🧠 voice model v3\n(trained on dataset D-12)", { x: -2.8, y: 3.4, size: 0.36 });
    const box = x.box(3.4, 4.6, 2.2, C.wood, { y: 2.3, opacity: 0.18 });
    const screws = x.group({ x: -2.6, z: 1.6 });
    for (let k = 0; k < 4; k++) x.cyl(0.07, 0.07, 0.4, C.steel, { x: k * 0.3, y: 0.2, parent: screws });
    const tag = x.label("", { y: 5.3, size: 0.46 });
    const extras = [code, lock, brain, box, screws];
    extras.forEach((e) => x.setOpacity(e, 0));
    async function lens(name, keep, show, msg, opacity = 0.12) {
      tag.setText(name);
      await Promise.all([
        ...all.map((o) => x.fade(o, keep === "all" || keep.includes(o) ? 1 : opacity, 0.3)),
        ...extras.map((e) => x.fade(e, show.includes(e) ? (e === box ? 0.18 : 1) : 0, 0.3)),
      ]);
      x.caption(msg);
    }
    x.caption("🤖 One product, many lists. Pick a lens to see which BOM answers which question.");
    x.btn("🔩 HBOM", () => lens("🔩 HBOM", "all", [], "<b>Hardware BOM</b>: every physical part, its maker and part number (motors, wheels, chip, battery)."), "green");
    x.btn("💾 SBOM", () => lens("💾 SBOM", [rb.chip], [code], "<b>SBOM</b>: the firmware on the chip and every library inside it, with versions."), "blue");
    x.btn("🔐 CBOM", () => lens("🔐 CBOM", [rb.chip, rb.ant], [lock], "<b>CBOM</b>: the Wi-Fi uses TLS; firmware updates are signed. Which algorithms, which keys, which certificates?"), "orange");
    x.btn("🧠 AI-BOM", () => lens("🧠 AI-BOM", [rb.chip, rb.head], [brain], "<b>AI/ML-BOM</b>: which voice model, which version, trained on which data, under which licence."), "pink");
    x.btn("🏭 MBOM", () => lens("🏭 MBOM", "all", [box, screws], "<b>Manufacturing BOM</b>: plus screws, packaging and the steps to put it together."), "purple");
    x.btn("🔧 Service", () => lens("🔧 Service", [rb.batt, ...rb.wheels], [], "<b>Service BOM</b>: the spare parts a repair shop keeps: battery and wheels."), "teal");
  });
})();
