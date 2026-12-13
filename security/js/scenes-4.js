/* =========================================================
   3D scenes 4: the chapters in ch-more.js (hidden messages, blockchains, biometrics,
   digital ID, wireless, inside the castle, bots, phone apps, machines, tracking, money, family)
   ========================================================= */
(function () {
  const C = Kit.C, R = Kit.register, P = window.Props, INK = 0x24213a;

  /* ================= stego: the painting with a secret ================= */
  R("stego", (x) => {
    x.cam(0, 4.4, 12.5, 1.6); x.fit = 10.5; Kit.ground(x, 11, 5);
    const W = 13, H = 7, S = 0.36, easel = x.group({ y: 1.1, z: -0.4 }), tiles = [];
    const FONT = { O: ["111", "101", "101", "101", "111"], W: ["101", "101", "111", "111", "101"], L: ["100", "100", "100", "100", "111"] };
    const bit = (c, r) => { const i = Math.floor((c - 1) / 4), k = (c - 1) % 4, f = FONT["OWL"[i]]; return c > 0 && r > 0 && r < 6 && f && k < 3 ? +f[r - 1][k] : 0; };
    x.box(W * S + 0.4, H * S + 0.4, 0.14, 0xc98649, { parent: easel, y: (H * S) / 2, z: -0.1 });
    [-1.4, 1.4].forEach((q) => x.box(0.14, 3.2, 0.14, 0x8a5a3b, { x: q, y: 0.6, z: -0.7, rz: q * 0.06 }));
    const pic = (c, r) => { const d = Math.hypot(c - 10, r - 1.4); if (d < 1.5) return [255, 206, 60]; if (r > 4.6 + Math.sin(c / 2)) return [70 + r * 8, 190 - c * 3, 90]; if (r > 3 + Math.abs(c - 4) * 0.8) return [128, 110, 200]; return [120 + r * 14, 200 + r * 4, 250]; };
    const hex = (a) => (Math.min(255, a[0]) << 16) | (Math.min(255, a[1]) << 8) | Math.min(255, a[2]);
    for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) { const p = pic(c, r).map(Math.round); tiles.push({ c, r, p, m: x.box(S, S, 0.08, hex(p), { parent: easel, x: (c - (W - 1) / 2) * S, y: (H - 0.5 - r) * S, outline: false }) }); }
    const ol = P.olive(x, { x: -4, z: 1 }), ro = P.rocky(x, { x: 4, z: 1 }); let hid = false;
    const paint = (f) => tiles.forEach((t) => x.setColor(t.m, f(t)));
    const normal = () => paint((t) => hex(t.p.map((v, i) => (i === 2 && hid ? (Math.min(254, v) & ~1) | bit(t.c, t.r) : v))));
    x.caption("Just a pretty sunset. Or is it? Let Olive <b>hide a word</b> inside the colours.");
    x.btn("🤫 Hide a word", async () => { await P.walk(x, ol, [-2.9, 0, 1], 0.5, { ry: 2.4 }); for (let i = 0; i < 5; i++) await P.fly(x, C.yellow, [-2.6, 1.2, 1], [(i - 2) * 0.8, 2 + (i % 2), -0.2], 0.22); hid = true; normal(); x.caption("She changed each blue value by <b>at most 1 out of 255</b>. Look closely. See anything? Nobody does."); await P.walk(x, ol, [-4, 0, 1], 0.5); }, "green");
    x.btn("🔍 Only the last bits", async () => { paint((t) => (hid && bit(t.c, t.r) ? 0xff3d8b : 0x1c2350)); x.caption(hid ? "🔍 Throw the picture away and keep only the <b>last bit</b> of every tile: <b>OWL</b>! Rocky never even asked, because he saw no secret." : "Nothing hidden yet, so there's nothing to see."); await Kit.hop(x, hid ? ol.g : ro.g, 0.3); await x.wait(2600); normal(); }, "purple");
    x.btn("🗜️ Squeeze it as a JPEG", async () => { await x.scaleTo(easel, { x: 0.8, y: 0.9, z: 1 }, 0.3); await x.scaleTo(easel, 1, 0.3); const was = hid; hid = false; normal(); x.caption(was ? "🗜️ Chat apps shrink photos. The sunset still looks fine, but the tiny last bits are gone, and so is the message." : "Still a nice sunset."); }, "orange");
  });

  /* ================= blockchain ================= */
  R("blockchain", (x) => {
    x.cam(0, 4.8, 13, 1.4); x.fit = 13; Kit.ground(x, 13, 5.2);
    const H = (s) => Crypt.hex(Crypt.sha256(s)), N = 4, B = [];
    const D = ["Alice→Bob 2🍪", "Bob→Olive 1🍪", "Olive→Alice 3🍪", "Bob→Alice 1🍪"];
    for (let i = 0; i < N; i++) {
      const g = x.group({ x: -4.5 + i * 3, y: 0.1 }); const b = x.box(2.1, 1.9, 1.2, 0xbfdbff, { parent: g, y: 0.95 });
      B.push({ g, b, d: D[i], t: x.label(D[i], { parent: g, y: 1.5, z: 0.66, size: 0.3, bg: "none", fg: "#24213a" }), p: x.label("", { parent: g, y: 0.98, z: 0.66, size: 0.27, bg: "#fffaf0" }), h: x.label("", { parent: g, y: 0.42, z: 0.66, size: 0.27, bg: "#ffe08a" }) });
      if (i) B[i].link = [0, 1, 2].map((k) => x.torus(0.15, 0.05, C.steel, { x: -6 + i * 3 - 0.24 + k * 0.24, y: 0.9, z: 0, rx: k % 2 ? Math.PI / 2 : 0 }));
    }
    const mine = (i, prev) => { let n = 0, h; do h = H(prev + B[i].d + n++); while (h[0] !== "0"); B[i].prev = prev; B[i].n = n - 1; B[i].hash = h; };
    const show = () => { let bad = false; B.forEach((b, i) => { const h = H(b.prev + b.d + b.n), ok = h[0] === "0" && (!i || b.prev === B[i - 1].now); b.now = h; bad = bad || !ok; b.t.setText(b.d); b.p.setText("before: " + b.prev.slice(0, 5)); b.h.setText("print: " + h.slice(0, 5)); x.setColor(b.b, bad ? 0xffb0b0 : 0xbfe8cf); if (b.link) b.link.forEach((l) => x.setColor(l, bad ? C.red : C.steel)); }); };
    const build = () => { let p = "00000"; B.forEach((b, i) => { b.d = D[i]; mine(i, p); p = b.hash; }); show(); }; build();
    const ro = P.rocky(x, { x: -3, z: 2.3, s: 0.8, tag: null }), copies = [];
    x.caption("Each page of this notebook carries the <b>fingerprint of the page before</b>. These are real SHA-256 prints, shortened.");
    x.btn("🦝 Rewrite page 2", async () => { await Kit.hop(x, ro.g, 0.4); B[1].d = "Bob→Rocky 99🍪"; show(); await Kit.shake(x, B[1].g, 0.06); x.caption("😱 Page 2's print changed, so page 3 no longer points at it. Everything <b>after</b> the lie turns red."); }, "pink");
    x.btn("⛏️ Rocky redoes the work", async () => { for (let i = 1; i < N; i++) { await P.walk(x, ro, [-6 + i * 3, 0, 2.3], 0.5); await Kit.shake(x, B[i].g, 0.05); mine(i, B[i - 1].hash); show(); } x.caption("⛏️ He recomputed every page after his lie. With this toy that's quick. On a real proof-of-work chain it costs more electricity than everybody honest is spending."); await P.walk(x, ro, [-3, 0, 2.3], 0.6); }, "orange");
    x.btn("👥 Ask everybody else", async () => { const lie = B[1].d !== D[1]; const cs = ["🐰", "🐻", "🦉"].map((e, i) => P.card(x, e + " my copy: " + D[1], { x: -3.6 + i * 3.6, y: 5, z: 1, w: 3.2, color: 0xfffdf5, ls: 0.28 })); copies.push(...cs); await Promise.all(cs.map((c) => x.move(c.g, { y: 3 }, 0.6))); await x.wait(700); x.caption(lie ? "👥 Three honest copies against one. Rocky's version is thrown away. <b>That's</b> the trick: not one notebook, but thousands." : "👥 Everyone has the same notebook. Nothing to argue about."); await x.wait(1600); cs.forEach(Kit.kill); build(); }, "green");
  });

  /* ================= biometrics ================= */
  R("biometrics", (x) => {
    x.cam(0, 4.6, 12.5, 1.5); x.fit = 11.5; Kit.ground(x, 11.6, 5);
    const gate = x.group({ x: 0 }); x.box(0.5, 2.6, 0.5, 0x8a3ffc, { parent: gate, y: 1.3, z: -0.4 }); const cam = x.ball(0.2, 0x15121f, { parent: gate, y: 2.1, z: 0 }); const eye = x.ball(0.08, C.lime, { parent: gate, y: 2.1, z: 0.18 });
    const beam = x.cone(1.1, 2.6, 0x9fffe0, { x: -1.5, y: 1.55, z: 0.4, rz: -Math.PI / 2, opacity: 0.28, outline: false }); beam.visible = false;
    const chip = x.box(1.5, 1.1, 0.5, 0x3b3857, { x: 2.5, y: 1.2, z: 0 }); x.label("🔐 chip in the phone", { x: 2.5, y: 2.15, size: 0.32 }); const tpl = x.label("empty", { x: 2.5, y: 1.2, z: 0.4, size: 0.34, bg: "#ffe08a" });
    const safe = P.jar(x, { x: 4.9, z: 0.2 }); const bo = P.bob(x, { x: -4.9, z: 1 }), ro = P.rocky(x, { x: -4.9, z: -1.1 }); let enrolled = false, live = false;
    const dots = async (c) => { const ds = [[-0.2, 0.16], [0.2, 0.16], [0, 0], [-0.14, -0.18], [0.14, -0.18], [0, 0.34]].map(([a, b]) => x.ball(0.05, C.teal, { x: c.x + a * 0.9, y: 1.2 + b * 0.9, z: 0.95 })); for (const d of ds) { d.visible = true; await x.wait(70); } await Promise.all(ds.map((d, i) => x.move(d, { x: 0.1, y: 2.1 - i * 0.05, z: 0.3 }, 0.5))); ds.forEach(Kit.kill); };
    const scan = async (w) => { await P.walk(x, w, [-2.5, 0, 0.4], 0.7, { ry: 0.5 }); beam.visible = true; await dots(P.at(w)); beam.visible = false; };
    const back = (w, z) => P.walk(x, w, [-4.9, 0, z], 0.6);
    x.caption("First the phone must <b>learn</b> Bob's face. Press ① and watch what it keeps (and what it doesn't).");
    x.btn("① 🐻 Learn Bob's face", async () => { await scan(bo); tpl.setText("7.1 · 3.4 · 9.8"); enrolled = true; x.caption("🧮 It keeps <b>numbers</b> (distances, curves), not a photo. They stay locked in the chip and never travel to a website."); await back(bo, 1); }, "green");
    x.btn("🐻 Bob unlocks", async () => { await scan(bo); x.caption(enrolled ? "✅ Today: 7.0 · 3.5 · 9.8. Never exactly the same, but <b>close enough</b>. A password is yes or no; a face is \"97% similar\"." : "🤷 The phone knows nobody yet. Teach it first!"); if (enrolled) { await x.move(safe.lid, { y: 1.7 }, 0.3); await x.wait(900); await x.move(safe.lid, { y: 1.02 }, 0.3); } await back(bo, 1); }, "blue");
    x.btn("🦝 Rocky holds up a photo", async () => { const ph = P.card(x, "🐻", { w: 0.8, h: 0.9, ls: 0.6, parent: ro.g, y: 1.1, z: 0.6 }); await scan(ro); const ok = enrolled && !live; x.setColor(eye, ok ? C.lime : C.red); x.caption(!enrolled ? "Nothing to compare with yet." : ok ? "😱 A simple camera sees Bob's face and opens. A flat photo was enough!" : "🛡️ \"Flat as paper, no warmth, no depth.\" The <b>liveness check</b> says no."); if (ok) { await x.move(safe.lid, { y: 1.7 }, 0.3); await x.wait(900); await x.move(safe.lid, { y: 1.02 }, 0.3); } else await Kit.shake(x, gate, 0.07); Kit.kill(ph); await back(ro, -1.1); x.setColor(eye, C.lime); }, "pink");
    x.btn("🫀 Liveness check: on/off", async () => { live = !live; x.setColor(cam, live ? 0x22c983 : 0x15121f); x.caption(live ? "🫀 Now it measures <b>depth</b> too (infrared dots, like real phones)." : "Liveness is off: just a plain camera."); }, "purple");
  });

  /* ================= wallet: digital ID, only show what's needed ================= */
  R("wallet", (x) => {
    x.cam(0, 4.8, 13, 1.5); x.fit = 12.5; Kit.ground(x, 12.6, 5);
    const town = P.house(x, { x: -4.8, z: -0.8, s: 1.1, color: 0xbfdbff, roof: C.blue, text: "🏛️ town hall", ls: 0.36 }), bake = P.house(x, { x: 4.8, z: -0.8, s: 1.1, color: 0xffe08a, roof: C.teal, text: "🎬 cinema (12+)", ls: 0.36 });
    const al = P.alice(x, { x: -1.7, z: 1 }); const F = ["name: Alice", "born: 2012-04-02", "street: Burrow 7", "over 12: yes", "photo 🐰"]; let has = false; const cards = [];
    const G = x.group({ x: 1.1, y: 1.85, z: 0.2 }); G.visible = false; const bg = x.box(3.1, 2.9, 0.08, 0xfffaf0, { parent: G }); x.label("🪪 signed by 🏛️", { parent: G, y: 1.2, z: 0.1, size: 0.3, bg: "#bfdbff" });
    F.forEach((t, i) => { const y = 0.72 - i * 0.44, m = x.box(2.8, 0.38, 0.06, 0xffe08a, { parent: G, y, z: 0.06 }); const l = x.label(t, { parent: G, y, z: 0.14, size: 0.28, bg: "none", fg: "#24213a" }); cards.push({ m, l, t }); });
    const hide = (f) => cards.forEach((c, i) => { const h = f(i); x.setColor(c.m, h ? 0x3b3857 : 0xffe08a); c.l.setColors("none", h ? "#ffffff" : "#24213a"); c.l.setText(h ? "🔒 #" + Crypt.hex(Crypt.sha256(c.t)).slice(0, 6) : c.t); });
    const go = async (txt) => { if (!has) return x.caption("She has no digital ID yet. Press the first button."); await P.fly(x, C.yellow, [0.6, 1.2, 1], [4.8, 1, 0], 0.7, 1); x.caption(txt); await Kit.hop(x, bake.g, 0.12); };
    x.caption("The cinema only wants to know: <b>is Alice over 12?</b> What will she have to show?");
    x.btn("🏛️ Get a digital ID", async () => { await P.walk(x, al, [-3, 0, 1], 0.8, { ry: -1 }); await P.fly(x, C.blue, [-4.8, 1, 0], [-3, 1.2, 1]); has = true; G.visible = true; hide(() => false); await Kit.pop(x, G); x.caption("🪪 The town hall <b>signs</b> every line. From now on the card lives in Alice's phone; the town hall isn't asked again."); await P.walk(x, al, [-1.7, 0, 1], 0.8); }, "green");
    x.btn("😬 Show everything", async () => { hide(() => false); await go("😬 Like a plastic card: the cinema now knows her name, birthday and <b>street</b>. And writes it all down."); }, "pink");
    x.btn("🤏 Show one line", async () => { if (has) hide((i) => i !== 3); await go("🤏 Four lines stay sealed. The cinema sees \"over 12: yes\" plus the town hall's signature, and nothing else. That's <b>selective disclosure</b>."); }, "blue");
    x.btn("✏️ Cheat a little", async () => { if (!has) return x.caption("First get an ID."); hide((i) => i !== 3); cards[3].l.setText("over 18: yes ✏️"); x.setColor(cards[3].m, 0xffb0b0); await P.fly(x, C.red, [0.6, 1.2, 1], [4.8, 1, 0], 0.7, 1); await Kit.shake(x, bake.g, 0.06); x.caption("✏️ She scribbled on a line, and the signature no longer fits. The check fails within a blink."); await x.wait(1700); hide((i) => i !== 3); }, "orange");
  });

  /* ================= wireless: the relay attack on a car key ================= */
  R("wireless", (x) => {
    x.cam(0, 5.4, 13.5, 1.1); x.fit = 13; Kit.ground(x, 13, 5.4);
    P.house(x, { x: -4.6, z: -0.8, s: 1.3, color: 0xffc3a0, roof: C.red, text: "🐻 Bob, asleep", ls: 0.36 }); P.key(x, { x: -4.6, y: 0.9, z: 1.5, s: 1.1 });
    const car = x.group({ x: 4.4, z: 0 }); const body = x.box(2.4, 0.7, 1.2, C.blue, { parent: car, y: 0.6 }); x.box(1.3, 0.6, 1.1, 0x9fe3ff, { parent: car, y: 1.2, x: -0.1 }); [[-0.75, 0.6], [0.75, 0.6], [-0.75, -0.6], [0.75, -0.6]].forEach(([a, b]) => x.cyl(0.28, 0.28, 0.2, 0x2b2740, { parent: car, x: a, y: 0.3, z: b, rx: Math.PI / 2 })); const lamp = [-0.35, 0.35].map((z) => x.ball(0.1, 0xfff6c0, { parent: car, x: -1.2, y: 0.65, z }));
    const ro = P.rocky(x, { x: -1.6, z: 2.1, s: 0.85, tag: null }), r2 = P.rocky(x, { x: 1.9, z: 2.1, s: 0.85, tag: null, shirt: 0x7a2f5a }); const ants = [ro, r2].map((r) => { const a = x.group({ parent: r.g, x: 0.4, y: 1 }); x.cyl(0.03, 0.03, 0.8, INK, { parent: a, outline: false }); x.ball(0.1, C.yellow, { parent: a, y: 0.45 }); return a; }); ants.forEach((a) => (a.visible = false)); let tin = null;
    const wave = async (a, color, r = 1.6) => { const ts = [0, 1, 2].map(() => { const t = x.torus(0.4, 0.035, color, { x: a[0], y: a[1], z: a[2], rx: Math.PI / 2 }); t.scale.setScalar(0.1); return t; }); await Promise.all(ts.map((t, i) => x.scaleTo(t, r * 2, 0.8, { delay: i * 0.18, ease: "lin" }))); ts.forEach(Kit.kill); };
    const open = async (good) => { for (let i = 0; i < 3; i++) { lamp.forEach((l) => x.setColor(l, good ? C.lime : C.red)); await x.wait(130); lamp.forEach((l) => x.setColor(l, 0xfff6c0)); await x.wait(130); } };
    x.caption("This car opens when the key is <b>near</b>. The key whispers; only someone within two metres can hear it.");
    x.btn("🚗 Car calls the key", async () => { await wave([4.4, 1, 0], C.blue); x.caption("🚗 \"Key, are you there?\" The call fades long before Bob's house. The car stays locked."); await Kit.shake(x, body, 0.02); }, "green");
    x.btn("🦝🦝 Stretch the whisper", async () => { ants.forEach((a) => (a.visible = true)); await Promise.all([P.walk(x, ro, [-3, 0, 1.8], 0.7), P.walk(x, r2, [2.7, 0, 1.6], 0.7)]); await wave([4.4, 1, 0], C.blue, 1); await P.fly(x, C.blue, [3, 1.6, 1.6], [-2.6, 1.6, 1.8], 0.6, 0.6); await wave([-2.8, 1.4, 1.6], C.blue, 1); if (tin) { x.caption("🥫 The tin box swallows the radio waves. The key hears nothing, so it answers nothing. Rocky goes home."); await Kit.shake(x, tin, 0.05); } else { await wave([-4.6, 0.9, 1.5], C.pink, 1); await P.fly(x, C.pink, [-2.6, 1.6, 1.8], [3, 1.6, 1.6], 0.6, 0.6); await open(true); x.caption("😱 <b>Relay attack:</b> two raccoons with antennas just carry the whispers back and forth. No code was cracked! The car only believed the key was near."); await x.move(car, { x: 5.2 }, 0.5); await x.wait(700); await x.move(car, { x: 4.4 }, 0.4); } await Promise.all([P.walk(x, ro, [-1.6, 0, 2.1], 0.6), P.walk(x, r2, [1.9, 0, 2.1], 0.6)]); ants.forEach((a) => (a.visible = false)); }, "pink");
    x.btn("🥫 Key into a tin box", async () => { if (tin) { Kit.kill(tin); tin = null; x.caption("The key lies in the open again."); } else { tin = x.box(1.3, 0.9, 0.7, C.steel, { x: -4.6, y: 0.9, z: 1.5, opacity: 0.75 }); await Kit.pop(x, tin); x.caption("🥫 A metal box (or a key that sleeps when it doesn't move) stops the whispering."); } }, "blue");
    x.btn("⏱️ Measure the time", async () => { const t = x.label("⏱️ 0.000013 s… too slow!", { x: 4.4, y: 2.6, size: 0.4, bg: "#b8f5d0" }); await Kit.hop(x, car, 0.15); x.caption("⏱️ Newer keys (ultra-wideband) measure how long the radio trip takes. Nothing travels faster than light, so a detour <b>always</b> shows."); await x.wait(2200); Kit.kill(t); }, "purple");
  });

  /* ================= lateral: room by room to the crown ================= */
  R("lateral", (x) => {
    x.cam(0, 7.4, 12.5, 0.6); x.fit = 12.5; Kit.ground(x, 12.6, 6.6);
    const N = [["💻 Erin", -4.8, 1.6], ["💻 Tom", -2.2, 1.9], ["🖨️ print", -2.6, -1.2], ["🧑‍🔧 helpdesk", 0.4, 0.4], ["🗄️ files", 1.8, 2], ["👑 the boss server", 4.6, -0.6]]; const E = [[0, 1], [0, 2], [1, 3], [2, 3], [3, 4], [3, 5]];
    E.forEach(([a, b]) => P.path(x, [[N[a][1], 0.08, N[a][2]], [(N[a][1] + N[b][1]) / 2, 0.08, (N[a][2] + N[b][2]) / 2], [N[b][1], 0.08, N[b][2]]], { r: 0.07 }));
    const node = N.map(([t, a, b], i) => { const p = x.cyl(0.75, 0.85, 0.24, 0xbfe8cf, { x: a, y: 0.12, z: b }); if (i === 5) { x.cyl(0.4, 0.45, 0.5, C.gold, { x: a, y: 0.5, z: b }); for (let k = 0; k < 5; k++) x.cone(0.1, 0.32, C.gold, { x: a + Math.cos(k * 1.257) * 0.34, y: 0.9, z: b + Math.sin(k * 1.257) * 0.34, seg: 6 }); } else x.box(0.7, 0.5, 0.3, 0x3b3857, { x: a, y: 0.5, z: b }); x.label(t, { x: a, y: 1.4, z: b, size: 0.34 }); return p; });
    const ro = P.rocky(x, { x: -6, z: 2.6, s: 0.75, tag: null }); let tier = false, uniq = false; const keys = []; const wall = x.group({ x: 2.5, z: -0.1 }); [-1.4, -0.7, 0, 0.7].forEach((z) => x.box(0.25, 1, 0.6, C.red, { parent: wall, y: 0.5, z })); wall.visible = false;
    const reset = () => { node.forEach((n) => x.setColor(n, 0xbfe8cf)); keys.splice(0).forEach(Kit.kill); ro.g.position.set(-6, 0, 2.6); };
    const step = async (i, t) => { await P.walk(x, ro, [N[i][1] - 0.2, 0.2, N[i][2] + 0.65], 0.7); x.setColor(node[i], 0xffa0a0); x.caption(t); await x.wait(1500); };
    const grab = async (i) => { const k = P.key(x, { x: N[i][1], y: 0.8, z: N[i][2], s: 0.7 }); await x.move(k.g, { y: 2 }, 0.3); keys.push(k); await x.wait(250); k.g.visible = false; };
    x.caption("Erin clicked on one bad link. <b>One</b> laptop is lost. Is the whole company lost too?");
    x.btn("🦝 Let him wander", async () => { reset(); await step(0, "💻 He's on Erin's laptop. Boring! But every laptop remembers <b>keys</b> of people who logged in there…"); await grab(0); if (uniq) { await P.walk(x, ro, [N[1][1] - 0.2, 0.2, N[1][2] + 0.65], 0.7); await Kit.shake(x, node[1], 0.06); x.caption("🛑 Every laptop has its <b>own</b> admin password, so Erin's key opens nothing else. He's stuck, and Olive hears him rattling at doors."); return; } await step(1, "🔑 The same local admin password everywhere: Tom's laptop is open too."); await step(3, "🧑‍🔧 The helpdesk was logged in on Tom's laptop. Now Rocky <b>is</b> the helpdesk."); await grab(3); if (tier) { await P.walk(x, ro, [2, 0, 0.2], 0.6); await Kit.shake(x, wall, 0.08); x.caption("🧱 Helpdesk keys simply don't work on the boss server. <b>Tiers</b> stop the climb."); return; } await step(5, "👑 And the helpdesk was allowed into the boss server. Game over: <b>every</b> account in the company is his."); await P.burst(x, [4.6, 1.2, -0.6], C.red); }, "pink");
    x.btn("🔑 Own password per laptop", async () => { uniq = !uniq; reset(); x.caption(uniq ? "🔑 Windows LAPS gives each machine its own random admin password, and changes it by itself." : "Back to one password for all laptops (please don't)."); }, "green");
    x.btn("🧱 Tiers: on/off", async () => { tier = !tier; wall.visible = tier; reset(); x.caption(tier ? "🧱 The most powerful accounts may only log in on the most protected machines. <b>Never</b> on a normal laptop." : "No tiers: any admin can log in anywhere."); }, "blue");
  });

  /* ================= bots: fifty robots in the bakery queue ================= */
  R("bots", (x) => {
    x.cam(0, 5.6, 13.5, 1.1); x.fit = 13; Kit.ground(x, 13, 5.6);
    const bake = P.house(x, { x: 4.8, z: -0.6, s: 1.3, color: 0xffe08a, roof: C.teal, text: "🥐 only 6 golden buns!", ls: 0.4 }); const buns = Array.from({ length: 6 }, (_, i) => x.ball(0.17, C.gold, { x: 3.1 + (i % 3) * 0.4, y: 0.3 + Math.floor(i / 3) * 0.3, z: 1.6 })); x.box(1.6, 0.16, 0.7, 0xc98649, { x: 3.5, y: 0.08, z: 1.6 });
    const ol = P.olive(x, { x: 1.6, z: 0.4, tag: null }), bag = P.bag(); let limit = false, smart = false;
    const reset = () => { bag.clear(); buns.forEach((b) => (b.visible = true)); };
    const open = async () => {
      reset(); const q = []; for (let i = 0; i < 9; i++) { const robot = i % 3 !== 1; q.push({ robot, c: bag.add(P.critter(x, { kind: robot ? "robot" : i === 1 ? "rabbit" : i === 4 ? "bear" : "rabbit", x: -5.8 + (i % 3) * 1.1, z: -1.6 + Math.floor(i / 3) * 1.5, s: 0.7 })) }); }
      x.caption("🔔 Doors open! Alice, Bob and Alice's sister came to buy a bun. So did six of Rocky's robots."); await x.wait(900);
      let left = 6, kids = 0, bots = 0, fromRobots = 0; const order = [...q.filter((a) => a.robot), ...q.filter((a) => !a.robot)];
      for (const p of order) { await P.walk(x, p.c, [2.3, 0, 1.4], p.robot ? 0.25 : 0.45, { ry: 1.4 }); const stop = p.robot && (smart || (limit && fromRobots >= 2)); if (stop) { await Kit.shake(x, p.c.g, 0.08); x.move(p.c.g, { x: -6, y: 0 }, 0.4); continue; } const want = p.robot ? (limit ? 1 : 2) : 1; if (p.robot) fromRobots++; let got = 0; for (let k = 0; k < want && left > 0; k++) { buns[--left].visible = false; got++; } if (p.robot) bots += got; else kids += got; if (got) await Kit.hop(x, p.c.g, 0.25); else await Kit.shake(x, p.c.g, 0.06); x.move(p.c.g, { x: 6.4, z: 2.4 }, 0.3); }
      x.caption(`🥐 Robots: <b>${bots}</b> buns. Real customers: <b>${kids}</b>. ` + (smart ? "Olive looked at <i>how</i> they behave, not just how many there are." : limit ? "The limit helped: one each, and not many from the same address. But two still got through." : "Gone in two seconds, and for sale on Rocky's website for ten times the price."));
      void bake;
    };
    x.caption("The bakery sells six golden buns. Will any child get one?");
    x.btn("🔔 Open the shop", open, "green");
    x.btn("🚦 Limit per visitor", async () => { limit = !limit; reset(); await Kit.hop(x, ol.g, 0.3); x.caption(limit ? "🚦 <b>Rate limit:</b> one bun each, and no more than two visitors from the same address." : "No limits."); }, "blue");
    x.btn("🦉 Look at behaviour", async () => { smart = !smart; reset(); await Kit.hop(x, ol.g, 0.3); x.caption(smart ? "🦉 Brand-new account? Types 900 letters a minute? Came at 3:00:00.000 sharp? <b>Signals together</b> give the robots away." : "Olive looks away again."); }, "purple");
  });

  /* ================= mobile: what's inside an app? ================= */
  R("mobile", (x) => {
    x.cam(0, 6, 12.5, 0.9); x.fit = 11.5; Kit.ground(x, 12, 5.4);
    x.box(6.4, 0.3, 3.8, 0x2b2740, { y: 0.2, z: 0 }); x.box(5.9, 0.06, 3.4, 0x9fe3ff, { y: 0.38, z: 0 });
    const rooms = [["🐾 PawPics", -1.9, C.yellow], ["🔦 Torch", 0, C.pink]].map(([t, px, c]) => { const g = x.group({ x: px, y: 0.4 }); x.box(1.5, 0.12, 1.5, c, { parent: g, y: 0.06 }); [[0, -0.75, 1.5, 0.1], [0, 0.75, 1.5, 0.1], [-0.75, 0, 0.1, 1.5], [0.75, 0, 0.1, 1.5]].forEach(([a, b, w, d]) => x.box(w, 0.6, d, c, { parent: g, x: a, y: 0.4, z: b, opacity: 0.8 })); x.label(t, { parent: g, y: 1.35, size: 0.36 }); return g; });
    const chip = x.box(1.1, 0.7, 1.1, 0x8a3ffc, { x: 2, y: 0.75 }); x.label("🔐 keystore", { x: 2, y: 1.65, size: 0.36, bg: "#d9c8ff" }); const tok = P.key(x, { x: -1.9, y: 0.9, z: 0.2, s: 0.8, text: "login token" }); const api = P.key(x, { x: -1.6, y: 0.75, z: -0.35, s: 0.6, color: C.red }); api.g.visible = false;
    const srv = P.rack(x, { x: 4.9, z: -1, text: "☁️ server" }), ro = P.rocky(x, { x: -5, z: 1.4, tag: null }); let safe = false, moved = false;
    x.caption("Every app lives in its own <b>walled room</b>. But what did the builders leave lying on the floor?");
    x.btn("🦝 Unzip the app", async () => { await P.walk(x, ro, [-3.6, 0, 2.4], 0.6, { ry: 2 }); await x.spin(rooms[0], { z: 0.25 }, 0.25); await x.spin(rooms[0], { z: 0 }, 0.25); if (moved) x.caption("🦝 He unpacks it and reads every word… nothing. The secret lives on the <b>server</b>, where he can't look."); else { api.g.visible = true; await x.move(api.g, { y: 2.6 }, 0.5); x.caption("😱 A secret API key, right there in the app! <b>Anyone</b> can download and unpack an app. Inside an app nothing is secret."); await x.wait(1700); await x.move(api.g, { y: 0.75 }, 0.3); api.g.visible = false; } await P.walk(x, ro, [-5, 0, 1.4], 0.5); }, "pink");
    x.btn("☁️ Move the secret out", async () => { moved = !moved; if (moved) { api.g.visible = true; await x.move(api.g, { x: 4.9, y: 2, z: 0 }, 0.9, { arc: 1.5 }); api.g.visible = false; await Kit.hop(x, srv.g, 0.1); x.caption("☁️ The app now asks <b>your server</b>, and the server uses the key. The app only holds a short-lived token for one user."); } else { api.g.position.set(-1.6, 0.75, -0.35); x.caption("The API key is baked into the app again."); } }, "green");
    x.btn("📱 Phone gets stolen", async () => { await P.walk(x, ro, [-1.9, 0.2, 2.5], 0.8); if (safe) { await Kit.shake(x, chip, 0.08); x.caption("🔐 The token sits behind the <b>keystore</b> chip and only opens with Alice's finger. Rocky has a nice paperweight."); } else { await x.move(tok.g, { y: 2.4 }, 0.4); x.caption("😬 The login token lay in a plain text file. Rocky copies it and is Alice, on his own phone."); await x.wait(1300); await x.move(tok.g, { y: 0.9 }, 0.3); } await P.walk(x, ro, [-5, 0, 1.4], 0.7); }, "orange");
    x.btn("🔐 Use the keystore", async () => { safe = !safe; await x.move(tok.g, safe ? { x: 2, y: 1.2, z: 0.7 } : { x: -1.9, y: 0.9, z: 0.2 }, 0.7, { arc: 1 }); x.caption(safe ? "🔐 Moved into the keystore / Keychain: a little vault made of hardware." : "Back in a plain file."); }, "blue");
  });

  /* ================= ics: the water tower ================= */
  R("ics", (x) => {
    x.cam(0, 5, 13, 1.7); x.fit = 12.5; Kit.ground(x, 12.6, 5);
    const tx = -1.2; [[-0.8, -0.6], [0.8, -0.6], [-0.8, 0.6], [0.8, 0.6]].forEach(([a, b]) => x.cyl(0.09, 0.09, 1.4, 0x8a5a3b, { x: tx + a, y: 0.7, z: b })); x.cyl(1.25, 1.25, 2.2, 0xd6f5ff, { x: tx, y: 2.5, opacity: 0.35 }); const water = x.cyl(1.15, 1.15, 1, 0x2f9bff, { x: tx, y: 1.9, opacity: 0.8, outline: false });
    const pump = x.cyl(0.45, 0.5, 0.8, C.orange, { x: -4.4, y: 0.4, z: 0.4 }); x.label("pump", { x: -4.4, y: 1.2, z: 0.4, size: 0.34 }); P.path(x, [[-4, 0.5, 0.4], [-3, 0.5, 0.2], [-2.7, 2, 0], [-2.3, 3.2, 0]], { r: 0.11 });
    const scr = P.laptop(x, { x: 2.6, z: 0.6, s: 1.2, text: "50%", ls: 0.42 }); x.label("control room", { x: 2.6, y: 1.9, z: 0.4, size: 0.36 }); const ol = P.olive(x, { x: 4.2, z: 0.9, tag: null }), ro = P.rocky(x, { x: 5.4, z: -1, s: 0.85, tag: null }); const flo = x.group({ x: tx, y: 3.35 }); x.ball(0.22, C.red, { parent: flo }); x.box(0.06, 0.5, 0.06, INK, { parent: flo, y: 0.3, outline: false }); flo.visible = false;
    let lvl = 0.5, on = false, fake = false, float = false, spill = false, drain = 0.03; const drops = Array.from({ length: 10 }, (_, i) => { const d = x.ball(0.09, 0x2f9bff, { x: tx + (i % 2 ? 1.3 : -1.3), y: 3, z: 0.3 - (i % 5) * 0.15 }); d.visible = false; return d; });
    x.tick((dt, t) => { if (float && lvl > 0.93) on = false; if (!fake) { if (lvl < 0.35) on = true; if (lvl > 0.8) on = false; } lvl = Math.max(0.05, Math.min(1.02, lvl + (on ? 0.12 : -drain) * dt)); spill = lvl > 1; water.scale.y = lvl * 2.05; water.position.y = 1.42 + lvl * 1.02; pump.rotation.y += on ? dt * 8 : 0; x.setColor(pump, on ? C.lime : C.orange); const s = (fake ? 50 : Math.round(lvl * 100)) + "%"; if (scr.l.text !== s) { scr.l.setText(s); } x.setColor(scr.scr, !fake && lvl > 0.95 ? 0xffa0a0 : 0x9fe3ff); drops.forEach((d, i) => { d.visible = spill; if (spill) { const k = (t * 1.2 + i / 10) % 1; d.position.y = 3.5 - k * 3.4; } }); });
    x.caption("The computer reads the water level and switches the pump. Watch it for a moment: it works all by itself.");
    x.btn("🦝 Fake the gauge", async () => { if (!fake) { await Kit.hop(x, ro.g, 0.3); await P.fly(x, C.red, [5.4, 1.2, -1], [2.6, 1, 0.6], 0.5); fake = true; on = true; x.caption("🦝 The screen now <b>always</b> says 50%, while he leaves the pump running. Olive sees nothing wrong…"); await x.wait(5200); x.caption(float ? "🎈 The float rose, and a simple mechanical switch cut the pump. It doesn't care what any computer says." : "🌊 Flood! The computer said 50% all the time. In this world a hack gets your <b>feet</b> wet."); await Kit.hop(x, ol.g, 0.4); } }, "pink");
    x.btn("🎈 Add a float switch", async () => { float = !float; flo.visible = float; if (float) await Kit.pop(x, flo); x.caption(float ? "🎈 A ball on a lever. No Wi-Fi, no password, nothing to hack. That's called an <b>independent safety system</b>." : "The float is gone: only the computer protects the town."); }, "green");
    x.btn("↺ Clean up", async () => { fake = false; on = false; lvl = 0.5; x.caption("Mopped and reset. The gauge tells the truth again."); }, "blue");
  });

  /* ================= tracking: paw prints behind Alice ================= */
  R("tracking", (x) => {
    x.cam(0, 5.4, 13, 1.4); x.fit = 13; Kit.ground(x, 13, 5.4);
    const shops = [["👟 shoes", -4.2, C.pink, "likes red shoes"], ["🤧 chemist", -1.2, C.teal, "has a cold"], ["🎸 music", 1.8, C.purple, "wants a guitar"]].map(([t, px, c, f]) => { const h = P.house(x, { x: px, z: -1.2, roof: c, text: t, ls: 0.36 }); const e = x.ball(0.17, 0xffffff, { x: px + 0.85, y: 1.3, z: -0.4 }); x.ball(0.08, C.red, { parent: e, z: 0.13 }); return { h, e, f, px }; });
    const board = x.box(2.6, 3, 0.12, 0xfffaf0, { x: 5, y: 2, z: -0.6 }); x.label("📋 AdRaccoon Inc.", { x: 5, y: 3.8, z: -0.5, size: 0.34, bg: "#ffc3c5" }); const lines = [0, 1, 2, 3].map((i) => x.label("", { x: 5, y: 3.1 - i * 0.66, z: -0.45, size: 0.29, bg: "#ffe08a" })); lines.forEach((l) => (l.visible = false)); void board;
    const al = P.alice(x, { x: -6, z: 1.2, tag: null }), bag = P.bag(); let block = false, fp = false;
    x.caption("Alice goes for a stroll. Three shops that don't know each other… but the same <b>little eye</b> hangs on every wall.");
    x.btn("🚶 Take a stroll", async () => {
      bag.clear(); lines.forEach((l) => (l.visible = false)); al.g.position.set(-6, 0, 1.2); let n = 0;
      for (const s of shops) { await P.walk(x, al, [s.px, 0, 1.2], 0.9); bag.add(x.ball(0.1, 0xb98cff, { x: s.px - 0.6, y: 0.05, z: 1.6 })); const seen = !block || fp; if (seen) { x.setColor(s.e, 0xffe08a); await P.fly(x, C.red, [s.px + 0.85, 1.3, -0.3], [5, 3 - n * 0.6, -0.4], 0.5, 1); x.setColor(s.e, 0xffffff); lines[n].setText("🐰 " + s.f); lines[n].visible = true; n++; } else await x.wait(250); }
      await P.walk(x, al, [3.4, 0, 1.4], 0.6); if (n === 3) { lines[3].setText("→ show cold-medicine ad"); lines[3].visible = true; }
      x.caption(!n ? "🙈 The eyes saw three strangers, not one Alice. The board stays empty." : block ? "🫆 She blocked the cookies, and they <b>still</b> knew her: screen size, fonts and time zone together are rare enough to recognise her." : "👁️ No shop told anybody anything. The <b>shared eye</b> put the puzzle together, and even knows she's ill.");
    }, "green");
    x.btn("🛡️ Block trackers", async () => { block = !block; shops.forEach((s) => s.e.scale.setScalar(block ? 0.5 : 1)); x.caption(block ? "🛡️ Third-party cookies and known trackers are blocked. Stroll again!" : "Blocking is off."); }, "blue");
    x.btn("🫆 They use fingerprints", async () => { fp = !fp; shops.forEach((s) => x.setColor(s.h.body, fp ? 0xffd6dc : 0xffe9b8)); x.caption(fp ? "🫆 Now the eyes don't need cookies. They recognise Alice by <b>how her browser looks</b>." : "Back to plain cookies."); }, "pink");
  });

  /* ================= payments: tap! ================= */
  R("payments", (x) => {
    x.cam(0, 5, 13, 1.2); x.fit = 13; Kit.ground(x, 13, 5);
    const al = P.alice(x, { x: -5.2, z: 0.6, tag: null }); const term = x.group({ x: -2.2, z: 0.6 }); x.box(0.9, 1.1, 0.5, 0x3b3857, { parent: term, y: 0.75, rx: -0.2 }); const sc = x.box(0.7, 0.35, 0.05, 0xb8f5d0, { parent: term, y: 1.05, z: 0.24, rx: -0.2 }); x.label("🥐 bakery till", { parent: term, y: 1.8, size: 0.34 }); P.stand(x, { x: -2.2, z: 0.6, r: 0.5, h: 0.2 });
    const net = P.rack(x, { x: 1.2, z: -0.6, text: "🕸️ card network", h: 1.5, ls: 0.34 }), bank = P.house(x, { x: 4.8, z: -0.6, s: 1.2, color: 0xfff1c2, roof: C.gold, text: "🏦 Alice's bank", ls: 0.36 }); const ro = P.rocky(x, { x: -0.6, z: 2.1, s: 0.8, tag: null }); let loot = null, n = 41;
    const run = async (txt, color, from = [-5, 1.1, 0.9]) => { const c = P.card(x, txt, { x: from[0], y: from[1], z: from[2], w: 2, color, ls: 0.28 }); await x.move(c.g, { x: -2.2, y: 1.9, z: 0.9 }, 0.6); await x.move(c.g, { x: 1.2, y: 2.6, z: 0.2 }, 0.6, { arc: 0.5 }); await x.move(c.g, { x: 4.6, y: 1.4, z: 0.6 }, 0.6, { arc: 0.6 }); Kit.kill(c); };
    const light = async (c) => { x.setColor(sc, c); await x.wait(700); x.setColor(sc, 0xb8f5d0); };
    x.caption("Alice buys a bun. How does the bank know it's <b>really</b> her card, and not a copy?");
    x.btn("🧲 Old way: the stripe", async () => { await run("4000 …1234", 0xffc6a8); await light(C.lime); loot = "stripe"; await P.fly(x, C.red, [-2.2, 1.8, 0.9], [-0.6, 1.2, 2.1], 0.5); x.caption("🧲 The stripe always says the <b>same</b> thing. Paid! But Rocky's tiny reader copied it on the way."); await Kit.hop(x, ro.g, 0.3); }, "orange");
    x.btn("📲 Tap with chip or phone", async () => { n++; await run("token + code #" + n, 0xb8f5d0); await light(C.lime); loot = "chip"; await P.fly(x, C.red, [-2.2, 1.8, 0.9], [-0.6, 1.2, 2.1], 0.5); x.caption(`📲 A stand-in number (<b>token</b>) and a <b>one-time code</b> for payment #${n}. Rocky copied that too. Let's see what it's worth…`); }, "green");
    x.btn("🦝 Rocky pays with his copy", async () => { if (!loot) return x.caption("🦝 He hasn't copied anything yet. Pay first!"); await run(loot === "stripe" ? "4000 …1234" : "token + code #" + n, 0xffb0b0, [-0.6, 1.3, 2.1]); if (loot === "stripe") { await light(C.lime); x.caption("😱 The bank sees exactly what it always sees. Approved! That's why the stripe is being retired."); } else { await Kit.shake(x, bank.g, 0.06); await light(C.red); x.caption(`🛑 \"Code #${n} was already used.\" Worthless! <b>Same idea as passkeys:</b> prove you hold the secret, but never send it.`); } }, "pink");
    void al; void net;
  });

  /* ================= family: you're never alone with it ================= */
  R("family", (x) => {
    x.cam(0, 4.8, 12.5, 1.3); x.fit = 11.5; Kit.ground(x, 11.6, 5.2, { color: 0xcdeeb0 });
    const al = P.alice(x, { x: -1, z: 0.8, s: 1.1 }), bo = P.bob(x, { x: -4.8, z: -0.4, tag: "Bob" }), ol = P.olive(x, { x: -3, z: -1.8, tag: "Aunt Olive" }); P.phone(x, { x: 0.4, z: 1.2, s: 0.8, text: "💬", ls: 0.4 }); const fence = x.group({ x: 2, z: 0 }); [-2, -1.2, -0.4, 0.4, 1.2, 2].forEach((z) => { x.box(0.12, 0.9, 0.3, 0xffffff, { parent: fence, y: 0.45, z }); }); x.box(0.06, 0.12, 4.6, 0xffffff, { parent: fence, y: 0.6 });
    const st = P.rocky(x, { x: 4.6, z: 0.6, tag: null }); const mask = x.group({ parent: st.g, y: 1.2, z: 0.45 }); x.cyl(0.42, 0.42, 0.06, 0xfff3f6, { parent: mask, rx: Math.PI / 2 }); [-0.14, 0.14].forEach((q) => { x.ball(0.05, INK, { parent: mask, x: q, y: 0.06, z: 0.05 }); x.ball(0.12, 0xfff3f6, { parent: mask, x: q, y: 0.5 }).scale.set(0.8, 2.6, 0.5); }); const tag = x.label("BunnyMia_11", { x: 4.6, y: 2.5, z: 0.6, size: 0.36, bg: "#ffc2da" }); const bag = P.bag(); let told = false;
    const say = async (t, i) => { const c = bag.add(P.card(x, t, { x: 4, y: 1.8, z: 0.9, w: 3.1, color: 0xfffdf5, ls: 0.28 })); await x.move(c.g, { x: 1.7, y: 3.6 - i * 0.72, z: 0.9 }, 0.6); await x.wait(700); };
    x.caption("Alice plays online. Somebody new writes to her. A nice bunny, age 11… it says.");
    x.btn("💬 Read the messages", async () => { bag.clear(); told = false; mask.visible = true; tag.setText("BunnyMia_11"); await say("hi! i like your drawings 🥰", 0); await say("do your parents read this?", 1); await say("let's keep this our secret 🤫", 2); x.caption("🚩 Friendly, then nosy, then <b>\"our secret\"</b>. Good friends and good grown-ups never need a child to keep a chat secret."); await Kit.shake(x, al.g, 0.04); }, "orange");
    x.btn("🎭 Who is it really?", async () => { mask.visible = false; tag.setText("not an 11-year-old"); await Kit.hop(x, st.g, 0.2); x.caption("🎭 Online, anyone can wear any mask. You <b>can't</b> tell from a photo, a name or a voice. Falling for it is never your fault."); }, "purple");
    x.btn("🦉 Tell someone you trust", async () => { told = true; await Promise.all([P.walk(x, ol, [-2.2, 0, 0.2], 0.8, { ry: 0.6 }), P.walk(x, bo, [-2.2, 0, 1.6], 0.8, { ry: 0.6 })]); x.caption("🦉 \"Thank you for telling me. You did nothing wrong.\" Suddenly Alice isn't alone with it, and the trick <b>stops working</b>."); await Kit.hop(x, al.g, 0.4); await x.wait(1200); await Promise.all([P.walk(x, bo, [-4.8, 0, -0.4], 0.7), P.walk(x, ol, [-3, 0, -1.8], 0.7)]); }, "green");
    x.btn("🚫 Save, block, report", async () => { for (const t of ["📸", "🚫", "📣"]) { const l = x.label(t, { x: 0.4, y: 1.6, z: 1.2, size: 0.8, bg: "none" }); await x.move(l, { x: 2, y: 2.2 }, 0.4, { arc: 0.6 }); Kit.kill(l); } bag.clear(); await x.move(st.g, { x: 7.5 }, 0.6); tag.visible = false; x.caption("📸 Screenshot first (it's evidence), then 🚫 block, then 📣 report. " + (told ? "Done together. 💛" : "And please also tell someone you trust.")); await x.wait(1500); mask.visible = true; tag.visible = true; tag.setText("BunnyMia_11"); st.g.position.x = 4.6; }, "blue");
  });

  /* ================= vpntor: who knows what? ================= */
  R("vpntor", (x) => {
    x.cam(0, 5.6, 13.5, 1.5); x.fit = 13.6; Kit.ground(x, 13.8, 5.4);
    const al = P.alice(x, { x: -5.8, z: 0.8 }), web = P.laptop(x, { x: 5.8, z: 0.4, text: "📰" }); x.label("website", { x: 5.8, y: 1.9, size: 0.28 });
    const note = (px, y = 3) => { const l = x.label("", { x: px, y, z: -0.8, size: 0.3, bg: "#fffaf0" }); l.visible = false; return { set: (t) => { l.setText(t); l.visible = !!t; } }; };
    const wifi = P.rack(x, { x: -3.2, z: -0.8, h: 1.1, text: "📶 café & provider", ls: 0.28, color: 0x6b7bb8 }), nW = note(-3.2, 2.1), nS = note(5.8, 2.9);
    const vpn = P.house(x, { x: 1, z: -0.8, s: 1.15, color: 0xfff1c2, roof: C.gold, text: "🚇 Mr. Tunnel", ls: 0.32 }), nV = note(1, 3.25);
    const relays = [["🩷 guard", -0.9, C.pink, "#ffc2da"], ["💛 middle", 1.2, C.yellow, "#ffeb8f"], ["🩵 exit", 3.3, C.teal, "#b0f0ec"]].map(([n, px, c, bg]) => ({ px, c, r: P.rack(x, { x: px, z: -0.8, h: 1.1, text: n, bg, ls: 0.28 }), n: note(px, 2.1) }));
    const tube = x.tube([[-5.2, 0.95, 0.9], [-3, 1.15, 0.9], [0.6, 0.95, 0.5]], 0.42, 0xffd166, { opacity: 0.35, outline: false });
    const bag = P.bag(); let mode = "";
    const show = (m) => { mode = m; bag.clear(); vpn.g.visible = m === "vpn"; tube.visible = m === "vpn"; relays.forEach((q) => { q.r.g.visible = m === "tor"; q.n.set(""); }); [nW, nV, nS].forEach((n) => n.set("")); ro.g.visible = false; };
    const ro = P.rocky(x, { x: 0, z: 2.3, s: 0.85, tag: null });
    const parcel = (cols) => { const g = bag.add(x.group({ x: -5, y: 1, z: 0.9 })); x.ball(0.18, 0xfffaf0, { parent: g }); const sh = cols.map((c, i) => x.ball(0.32 + i * 0.14, c, { parent: g, opacity: 0.5 })); return { g, sh, peel: async () => { const s = sh.pop(); await x.scaleTo(s, 1.5, 0.2); await x.fade(s, 0, 0.2); } }; };
    const hop = (p, px, py = 1.5) => x.move(p.g, { x: px, y: py, z: 0.7 }, 0.7, { arc: 0.4 });
    show("");
    x.caption("Alice wants to read a page. Who on the way learns <b>who</b> she is (🐰) and <b>where</b> she's going (📰)? Pick a route.");
    x.btn("🚶 Just go", async () => { show("plain"); const p = parcel([]); await hop(p, -3.2); nW.set("🐰 → 📰"); x.caption("📶 The café and the provider read the address on the envelope: <b>Alice goes to 📰</b>. HTTPS hides only what's inside."); await x.wait(1500); await hop(p, 5.5, 1.2); nS.set("from: 🐰's address"); }, "orange");
    x.btn("🚇 Through a VPN", async () => { show("vpn"); const p = parcel([0xffd166]); await hop(p, -3.2, 1.2); nW.set("🐰 → 🚇 ?"); x.caption("🚇 The café sees only a tunnel. Where it leads after that: no idea."); await x.wait(1500); await hop(p, 1, 1); await p.peel(); nV.set("🐰 → 📰 !"); x.caption("📓 Mr. Tunnel opens the box and posts the letter. He now knows <b>both</b>: Alice and the site. You have to trust him."); await x.wait(1600); await hop(p, 5.5, 1.2); nS.set("from: 🚇"); }, "yellow");
    x.btn("🧅 Through Tor", async () => { show("tor"); const p = parcel([C.teal, C.yellow, C.pink]); await hop(p, -3.2); nW.set("🐰 → 🧅 ?"); await x.wait(500); const t = ["🐰 → 💛", "🩷 → 🩵", "💛 → 📰"], c = ["🩷 The guard knows Alice, but not the site.", "💛 The middle knows neither.", "🩵 The exit knows the site, but not Alice."]; for (let i = 0; i < 3; i++) { await hop(p, relays[i].px); await p.peel(); relays[i].n.set(t[i]); x.caption(c[i]); await x.wait(1300); } await hop(p, 5.5, 1.2); nS.set("from: 🩵"); x.caption("🎉 Read the notes: <b>none</b> of them has 🐰 and 📰 on the same line. The knowledge is split."); }, "purple");
    x.btn("🦝 Rocky wants the notes", async () => { if (!mode) return x.caption("🦝 Nobody has written anything down yet. Pick a route first!"); const px = mode === "plain" ? -3.2 : 1.1; ro.g.visible = true; ro.g.position.set(6.4, 0, 2.3); await P.walk(x, ro, [px, 0, 1.4], 0.9); if (mode === "tor") { await Kit.shake(x, ro.g, 0.08); x.caption("🦝 \"From pink to blue?! What am I supposed to do with that?\" He'd have to watch <b>both ends</b> at once and compare the timing."); } else { await Kit.hop(x, ro.g, 0.4); x.caption(mode === "vpn" ? "😱 <b>One</b> break-in, one court order or one bad boss at the VPN company, and everything is there. Unless it really wrote nothing down." : "😱 One look at the café's router, and he knows where everybody has been."); } }, "pink");
    void al; void web; void wifi;
  });
})();
