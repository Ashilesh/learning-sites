/* 3D scenes (1/4): hero, part 1 (welcome), part 2 (inside). Builders: js/props.js. Scene id = chapter id. */
(function () {
  const C = Kit.C, R = Kit.register;

  /* ================= HERO ================= */
  R("hero", (x) => {
    x.cam(0, 5, 13, 1.6); x.fit = 13.8; x.sway = 0.12; Kit.ground(x, 12.2, 5.6);
    const v = Kit.vault(x, { x: -4.3, z: -1.2, s: 0.95, open: true }), rooty = Kit.rooty(x, { x: -4.3, z: 0.3, s: 0.95 });
    const izzy = Kit.izzy(x, { x: -1.5, z: -0.5, s: 1.1, tag: "Izzy" }), st = Kit.stamper(x, { x: -0.1, y: 1.5, z: 0.1 }); x.box(2, 0.7, 0.8, C.wood, { x: -0.6, y: 0.35, z: 0.1 });
    const penny = Kit.penny(x, { x: -2.3, z: 1.9, ry: 0.3, tag: "Penny" }), gate = Kit.gate(x, { x: 2.3, z: 0.9, len: 1.9 }), sniff = Kit.sniff(x, { x: 1.7, z: 0.2, ry: -0.3, tag: "Sniff" }), shop = Kit.shop(x, "🔒 bakery.example", { x: 4.5, z: -1.4, ls: 0.36 }), fox = Kit.faker(x, { x: 5.3, z: 1.9, ry: -0.8, tag: "Faker" });
    const c = Kit.cert(x, { x: -0.6, y: 1.05, z: 0.35, rx: -0.5, by: "", s: 0.85 }); void v; void shop;
    const reset = () => { c.reset(); c.unseal(); c.g.position.set(-0.6, 1.05, 0.35); c.g.rotation.x = -0.5; c.setName("bakery.example"); c.setBy(""); };
    x.caption("A pig, a sleepy tortoise, a busy beaver, a strict dog, and a fox. Press a button!");
    x.btn("🪪 A passport for Penny", async () => {
      reset(); await gate.shut(); await x.move(penny.g, { x: -1.9, z: 1.4 }, 0.4); x.caption("Izzy checks: is <code>bakery.example</code> really hers? Then…"); await Kit.hop(x, izzy.g); await st.hit([-0.2, 1.15, 0.4]); await c.seal1(C.red); c.setBy("signed: Izzy");
      await x.wait(400); await x.spin(c.g, { x: 0 }, 0.2); await x.move(c.g, { x: 1.9, y: 1.9, z: 1.2 }, 0.7, { arc: 0.5 }); x.caption("Sniff looks: real stamp, right name, still valid, and he knows who's behind it. <b>Come in!</b>"); await c.ok(); await gate.open();
    }, "green");
    x.btn("🦊 Faker tries it too", async () => {
      reset(); await gate.shut(); c.setName("bakery.example"); c.setBy("signed: me :)"); await x.spin(c.g, { x: 0 }, 0.1); c.g.position.set(5.1, 1.6, 2.1); x.setColor(c.disc, 0x8a3ffc); c.seal.visible = true; await Kit.say(x, fox.g, "I'm Penny!", 800); await x.move(c.g, { x: 2.9, y: 1.9, z: 1.5 }, 0.6, { arc: 0.5 });
      await c.bad(); gate.red(); await Kit.shake(x, sniff.g, 0.08); x.caption("The name's right, but <b>nobody he knows has signed it</b>. Homemade! Faker stays outside."); x.setColor(c.disc, C.red);
    }, "red");
    x.btn("🐢 Wake Rooty", async () => { await rooty.wake(); x.caption("🐢 “Is it 2029 already? No? Then good night.” Everybody trusts Rooty. That's why he <b>hardly ever</b> works."); await Kit.say(x, rooty.g, "Hm? What?", 1300, { y: 1.5 }); rooty.sleep(); }, "purple");
  });

  /* ================= PART 1 ================= */
  R("what-is", (x) => {
    Kit.set(x, 10.8); const A = Kit.shop(x, "bakery.example", { x: -2.7, z: -0.9, s: 1.15 }), B = Kit.shop(x, "bakery.example", { x: 2.7, z: -0.9, s: 1.15 }), p = Kit.penny(x, { x: -1.1, z: 0.4 }), f = Kit.faker(x, { x: 4.3, z: 0.4, disguise: true }), cat = Kit.cat(x, { x: 0, z: 2 });
    const a = Kit.cert(x, { x: -2.7, y: 3.45, z: 0, by: "signed: Izzy", sealed: true, s: 0.9 }), b = Kit.cert(x, { x: 2.7, y: 3.45, z: 0, by: "signed: Fox Ltd", sealed: true, sealColor: 0x8a3ffc, s: 0.9 }); a.g.visible = b.g.visible = false;
    const q = [x.label("?", { x: -2.7, y: 3.65, size: 0.8 }), x.label("?", { x: 2.7, y: 3.65, size: 0.8 })]; void A; void B; void p;
    x.caption("Two shops, the same sign, the same pig on it. Which one is <b>really</b> Penny's?");
    x.btn("👀 Just look", async () => { q.forEach((l) => (l.visible = true)); a.g.visible = b.g.visible = false; f.disguise(true); await x.move(cat.g, { x: -1.4 }, 0.5); await x.move(cat.g, { x: 1.4 }, 0.8); await x.move(cat.g, { x: 0 }, 0.5); await Kit.say(x, cat.g, "Exactly the same!", 1000, { y: 1.5 }); x.caption("Looking doesn't help. Anybody can copy a <b>picture</b>."); }, "yellow");
    x.btn("🪪 Ask for passports", async () => { q.forEach((l) => (l.visible = false)); for (const c of [a, b]) { c.reset(); c.g.visible = true; await Kit.pop(x, c.g, 0.9); } await x.wait(500); await a.ok(); await b.bad(); f.disguise(false); await Kit.shake(x, f.g); x.caption("Left: signed by <b>Izzy</b>, whom everyone knows. Right: signed by “Fox Ltd”. Never heard of them!"); }, "green");
  });

  R("problem", (x) => {
    Kit.set(x, 11); const cat = Kit.cat(x, { x: -4, z: 0.2, ry: 0.8, s: 1.1, tag: "customer" }), p = Kit.penny(x, { x: 4, z: 0.2, ry: -0.8, tag: "Penny" }), f = Kit.faker(x, { x: 0, z: -2, tag: "Faker" }), T = [];
    const tube = (pts, col) => { const t = x.tube(pts, 0.16, col, { opacity: 0.55 }); T.push(t); return t; }, clear = () => T.splice(0).forEach(Kit.kill), cert = Kit.cert(x, { x: 3, y: 2.6, z: 0.4, by: "signed: Izzy", sealed: true }); cert.g.visible = false;
    const home = async () => { clear(); cert.g.visible = false; cert.reset(); await x.move(f.g, { x: 0, z: -2 }, 0.35); };
    x.caption("The customer wants to tell Penny their card number. The line is encrypted. Is that enough?");
    x.btn("🔐 Without a certificate", async () => {
      await home(); await x.move(f.g, { z: 0.3 }, 0.5, { arc: 0.6 }); tube([[-3.6, 1.1, 0.3], [-2, 1.5, 0.4], [-0.5, 1.1, 0.4]], C.green); tube([[0.5, 1.1, 0.4], [2, 1.5, 0.4], [3.6, 1.1, 0.3]], C.green); x.caption("Two perfect secret lines. But both of them end at <b>Faker</b>!");
      await Kit.send(x, "💳 1234", [-3.6, 1.4, 0.5], [0, 1.7, 0.7], 0.9); await Kit.say(x, f.g, "Thanks! 😈", 800); await Kit.send(x, "💳 1234", [0, 1.7, 0.7], [3.6, 1.4, 0.5], 0.9); x.caption("He reads it, and passes it on. Nobody notices. <b>Encrypted, but with the wrong one.</b>");
    }, "red");
    x.btn("🪪 With a certificate", async () => {
      await home(); cert.g.visible = true; await Kit.pop(x, cert.g); await x.move(f.g, { z: 0.3 }, 0.5, { arc: 0.6 }); await x.move(cert.g, { x: -1.6, y: 2.7 }, 0.7); x.caption("Faker passes on Penny's passport. “Then sign this!” says the customer…"); await Kit.send(x, "✍️ please sign", [-3.6, 1.5, 0.5], [0, 1.6, 0.6], 0.8); await Kit.shake(x, f.g); await Kit.say(x, f.g, "Ehm… I can't.", 900);
      await cert.bad(); await x.move(f.g, { z: -2.1 }, 0.4, { arc: 0.8 }); x.caption("He doesn't have the <b>private key</b> that goes with it. Line cut!"); await x.wait(700); cert.reset(); tube([[-3.6, 1.1, 0.3], [0, 1.7, 0.4], [3.6, 1.1, 0.3]], C.teal); await cert.ok(); x.caption("Now <b>one</b> line, straight to the real Penny. 🎉");
    }, "green");
  });

  R("keys", (x) => {
    Kit.set(x, 10.8); const p = Kit.penny(x, { x: -4, z: 0.3, ry: 0.6 }), red = Kit.key(x, C.red, { x: -4, y: 2.75, z: 0.2, s: 0.8 }), L = x.label("private: stays at home", { x: -4, y: 3.35, size: 0.28 }), D = [[2.2, -1.2], [4, -0.2], [2.6, 1.2]].map(([a, b], i) => Kit.cat(x, { x: a, z: b, ry: -0.6, color: [0xffa54d, 0x9fc4ff, 0xb9e08a][i] })), G = D.map((d) => { const k = Kit.key(x, C.green, { parent: d.g, y: 1.65, s: 0.5 }); k.visible = false; return k; });
    const paper = Kit.sheet(x, ["Bread: 3 coins"], { x: -1.2, y: 1.2, z: 0.4, w: 1.9, color: 0xfffaf0, in: 0xffffff, fg: "#10302c" }), seal = x.group({ parent: paper.g, x: 0.65, y: -0.3, z: 0.12 }); x.cyl(0.2, 0.2, 0.05, C.red, { parent: seal, rx: Math.PI / 2 }); seal.visible = false; void L;
    const given = () => G.every((k) => k.visible), home = () => { paper.g.position.set(-1.2, 1.2, 0.4); x.setColor(paper.b, 0xfffaf0); }; let signed = false, changed = false;
    x.tick((dt, t) => { red.rotation.y = Math.sin(t) * 0.4; });
    x.caption("Penny has two keys that belong together. The <b>red</b> one is hers alone.");
    x.btn("🟢 Give the green ones away", async () => { for (let i = 0; i < 3; i++) { await Kit.flyKill(x, C.green, [-3.6, 1.8, 0.4], [D[i].g.position.x, 1.8, D[i].g.position.z], 0.4, 1); G[i].visible = true; await Kit.pop(x, G[i], 0.5); } x.caption("Everyone may have the <b>public</b> key. It can only <b>check</b>, not sign."); }, "green");
    x.btn("🔴 Sign", async () => { home(); changed = false; paper.set(0, "Bread: 3 coins"); await x.move(red, { x: -1.4, y: 2.1, z: 0.9 }, 0.5); seal.visible = true; await Kit.pop(x, seal); await x.move(red, { x: -4, y: 2.75, z: 0.2 }, 0.5); signed = true; await x.move(paper.g, { x: 0.9, y: 2.2 }, 0.6); if (!given()) { x.caption("Signed! But nobody can check it yet. <b>Give the green keys away</b> first."); return; } for (const d of D) await Kit.hop(x, d.g, 0.25); x.setColor(paper.b, C.green); x.caption("✅ All three check with the green key: <b>that's from Penny, and unchanged</b>."); }, "pink");
    x.btn("🦊 Change the price", async () => { if (!signed) { x.caption("There's nothing signed yet. Press 🔴 first."); return; } changed = !changed; paper.set(0, changed ? "Bread: 30 coins" : "Bread: 3 coins"); await Kit.shake(x, paper.g); x.setColor(paper.b, changed ? 0xd92b3c : C.green); x.caption(changed ? "❌ One little zero, and the stamp <b>no longer fits</b>. And Faker can't make a new one without the red key." : "✅ Back to the original, and it fits again."); }, "red");
    void p;
  });

  R("certificate", (x) => {
    Kit.set(x, 10.6); const p = Kit.penny(x, { x: -4.1, z: 0.6, ry: 0.5 }), iz = Kit.izzy(x, { x: 3.6, z: -0.4, ry: -0.4 }), st = Kit.stamper(x, { x: 2.6, y: 2.2, z: 0.6 }), c = Kit.cert(x, { x: 0, y: 1.9, z: 0, w: 3.5, h: 2.3, ls: 0.4, name: " ", by: " " }); c.name.position.y = 0.72; c.by.position.set(0.5, 0.22, 0.1);
    const photo = c.g.children.find((k) => k.isGroup), dates = x.label(" ", { parent: c.g, x: 0.5, y: -0.16, z: 0.1, size: 0.24, bg: "none" }), red = Kit.key(x, C.red, { x: -4.1, y: 2.75, z: 0.6, s: 0.6 }); photo.scale.setScalar(0.62); photo.position.set(-1.15, 0.02, 0.1); photo.visible = false; c.by.scale.multiplyScalar(1.5); let step = 0;
    const set = (s, t, z) => { s.setText(t); s.scale.multiplyScalar(z); };
    const S = [async () => { photo.visible = true; await Kit.flyKill(x, C.green, [-4, 2, 0.8], [-1.2, 2, 0.3], 0.5); await Kit.pop(x, photo, 0.62); x.caption("1. The <b>public key</b> goes where the photo would be. The red one stays with Penny."); }, async () => { c.setName("bakery.example"); await Kit.pop2(x, c.name); x.caption("2. The <b>name</b>: whose key is it?"); }, async () => { set(dates, "until 30 Jan 2027", 1); await Kit.pop2(x, dates); x.caption("3. The <b>dates</b>: how long does it count?"); }, async () => { set(c.by, "issuer: Izzy", 1.5); await Kit.hop(x, iz.g); await st.hit([1.45, 1.3, 0.3]); await c.seal1(); x.caption("4. Izzy <b>signs the whole page</b>. Done! 🎉 From now on nobody can change a single letter."); }];
    x.caption("An empty passport. What has to go in?");
    x.btn("➡️ Next step", async () => { if (step >= S.length) { x.caption("It's finished. Try to fake it!"); return; } await S[step++](); }, "green");
    x.btn("🦊 Fake the name", async () => { if (step < 4) { x.caption("Wait until it's signed. Before that, anybody can write anything."); return; } c.setName("bank.example"); await Kit.shake(x, c.g); await c.bad(); x.caption("❌ The signature was made for <b>the other text</b>. It shows at once."); await x.wait(1300); c.reset(); c.setName("bakery.example"); }, "red");
    x.btn("↺ Start again", async () => { step = 0; photo.visible = false; c.setName(" "); c.setBy(" "); dates.setText(" "); c.unseal(); c.reset(); x.caption("An empty passport. What has to go in?"); }, "ghost"); void p; void red;
  });

  R("chain", (x) => {
    Kit.set(x, 10.8, 5.4, [0, 4.8, 12, 2.1]); x.box(3.2, 2.4, 1.6, C.mint, { x: -3.4, y: 1.2, z: -1 }); x.box(2.6, 1.2, 1.6, C.peach, { x: -0.3, y: 0.6, z: -0.6 });
    const rooty = Kit.rooty(x, { x: -3.4, y: 2.4, z: -0.8, s: 0.95 }), iz = Kit.izzy(x, { x: -0.6, y: 1.2, z: -0.6 }), p = Kit.penny(x, { x: 2.1, z: -0.1 }), sn = Kit.sniff(x, { x: 4.4, z: 1, ry: -0.7 }), book = Kit.book(x, { x: 4.5, y: 2.7, z: -0.6, s: 0.62, name: "📒 I know: 🐢", stand: false, ls: 0.5 });
    const c = [Kit.cert(x, { x: 2.2, y: 2.75, z: 0.2, by: "by Izzy", sealed: true, s: 0.85 }), Kit.cert(x, { x: -0.5, y: 3.85, z: -0.4, name: "Izzy", by: "by Rooty", sealed: true, color: C.orange, s: 0.85 }), Kit.cert(x, { x: -3.4, y: 4.45, z: -0.6, name: "Rooty", by: "by Rooty", sealed: true, color: C.green, s: 0.85 })]; void p;
    const ln = [x.line([[1.6, 2.9, 0.2], [0.2, 3.7, -0.3]], 0x10302c), x.line([[-1.1, 4, -0.4], [-2.7, 4.5, -0.5]], 0x10302c)]; let gone = false;
    const reset = () => { c.forEach((k) => { k.reset(); k.g.visible = true; }); ln.forEach((l) => (l.visible = true)); gone = false; };
    x.caption("Three levels: 🪪 leaf, 🦫 intermediate, 🐢 root. Who vouches for whom?");
    x.btn("🐶 Check the chain", async () => { reset(); await c[0].ok(); x.caption("“bakery.example, signed by <b>Izzy</b>. And who's Izzy?”"); await x.wait(900); await c[1].ok(); x.caption("“Izzy, signed by <b>Rooty</b>. And who's Rooty?”"); await x.wait(900); await c[2].ok(); await Kit.hop(x, book.g, 0.2); await Kit.hop(x, sn.g); x.caption("“<b>He's in my book!</b> Then everything's fine.”"); }, "green");
    x.btn("🔗 Forget the intermediate", async () => { reset(); await x.scaleTo(c[1].g, 0.01, 0.3); c[1].g.visible = false; ln.forEach((l) => (l.visible = false)); await c[0].bad(); await Kit.say(x, sn.g, "Izzy? Who's that?", 1000); x.caption("❌ The server forgot to send Izzy's certificate. The path to Rooty <b>breaks off</b>, although everyone's honest."); c[1].g.scale.setScalar(0.85); gone = true; }, "red");
    x.btn("🦊 Steal Izzy's key", async () => { reset(); await x.scaleTo(iz.g, 1, 0.1); x.setColor(c[1].b, 0xd92b3c); await c[1].mark("🔑"); await Kit.shake(x, iz.g); x.caption("Bad! But Rooty wakes up, <b>cancels</b> Izzy, and appoints a new one…"); await rooty.wake(); await x.wait(700); Kit.puff(x, [-0.5, 3.85, 0], C.orange, 8); c[1].reset(); c[1].setName("Izzy 2"); await c[1].seal1(); rooty.sleep(); x.caption("…and no phone in the world has to learn anything new. <b>That's why there's a middle level.</b>"); await x.wait(1600); c[1].setName("Izzy"); }, "purple"); void gone;
  });

  R("first-cert", (x) => {
    Kit.set(x, 10.2); const m = x.group({ x: -1.6, z: -0.6 }); x.box(3, 1.7, 1.7, 0x5b7bd6, { parent: m, y: 0.85 }); x.box(2.2, 0.16, 0.5, 0x22376e, { parent: m, y: 0.75, z: 0.9 }); x.box(1.4, 0.5, 0.06, 0x101c33, { parent: m, y: 1.28, z: 0.87 }); const scr = x.label("ready", { parent: m, y: 1.28, z: 0.95, size: 0.28, bg: "none", fg: "#8ff0b4" }), gear = x.group({ parent: m, x: 1.75, y: 0.95 }); x.cyl(0.42, 0.42, 0.16, C.yellow, { parent: gear, rz: Math.PI / 2 }); for (let i = 0; i < 8; i++) x.box(0.14, 0.15, 0.15, C.yellow, { parent: gear, y: Math.cos(i * 0.785) * 0.48, z: Math.sin(i * 0.785) * 0.48, rx: i * 0.785 });
    const p = Kit.penny(x, { x: -4.2, z: 0.9, ry: 0.5 }), sn = Kit.sniff(x, { x: 4, z: 0.4, ry: -0.6 }); let on = 0, have = [], known = false; x.tick((dt) => (gear.rotation.x += dt * on));
    const bk = Kit.book(x, { x: 4.1, y: 2.65, z: -1, s: 0.55, name: "📒 nobody I know", stand: false, ls: 0.5 });
    const run = async () => { have.splice(0).forEach((c) => Kit.kill(c.g)); on = 7; for (const [i, [n, by, col]] of [["Rooty", "by Rooty", C.green], ["Izzy", "by Rooty", C.orange], ["localhost", "by Izzy", C.pink]].entries()) { scr.setText(["🔑 root…", "🔑 issuer…", "🔑 yours…"][i]); await x.wait(350); const c = Kit.cert(x, { x: -1.6, y: 0.8, z: 0.5, name: n, by, color: col, s: 0.2 }); have.push(c); x.scaleTo(c.g, 0.85, 0.4); await x.move(c.g, { x: 0.1 + i * 0.95, y: 1 + (2 - i) * 0.85, z: 1.5 }, 0.5, { arc: 0.4 }); await c.seal1(); } on = 0; scr.setText("done!"); };
    x.caption("A machine that prints three passports: root, issuer, and yours.");
    x.btn("🖨️ Print", async () => { await run(); x.caption("Three real certificates in a moment. Technically perfect!"); }, "green");
    x.btn("🐶 Show them to Sniff", async () => { if (!have.length) await run(); await x.wait(200); if (known) { await have[2].ok(); await Kit.hop(x, sn.g); x.caption("✅ Now he knows your Rooty. On <b>this</b> computer it works. On all the others it still doesn't."); } else { await have[2].bad(); await Kit.say(x, sn.g, "Never heard of him!", 1000); x.caption("❌ Everything's right with the maths. But <b>your</b> Rooty isn't in his book."); } }, "pink");
    x.btn("📒 Put Rooty in the book", async () => { known = !known; await Kit.hop(x, bk.g, 0.3); have.forEach((c) => c.reset()); bk.g.children.filter((k) => k.isSprite).forEach((s) => s.setText(known ? "📒 + your Rooty" : "📒 nobody I know")); x.caption(known ? "That's what <code>mkcert -install</code> does: it writes your root into <b>your own</b> trust store." : "Taken out again."); }, "blue"); void p;
  });

  /* ================= PART 2 ================= */
  R("fields", (x) => {
    Kit.set(x, 10.8, 5.2, [0, 4.4, 11.2, 1.7]); const F = [["Version 3", "Always 3. Written as <code>2</code>, because they count from 0.", C.sky], ["Serial number", "The <b>passport number</b>: random, so that nobody can guess the next one.", C.yellow], ["Issuer", "<b>Who signed it?</b> Must fit the name of the next certificate up, letter for letter.", C.orange], ["Validity", "<b>From when, until when.</b> In world time (UTC).", C.lime], ["Subject", "<b>Whose is it?</b> For websites nearly empty. Look at the names in the extensions!", C.pink], ["Public key", "The <b>photo</b>: the key itself, and which family it's from.", C.green], ["Extensions", "Everything else: <b>names</b>, what it's for, whether it may sign others.", C.teal], ["Signature", "The CA's <b>stamp</b> over everything above.", C.red]];
    const P = F.map(([n, , c], i) => { const g = x.group({ x: -3.3 + (i % 4) * 2.2, y: i < 4 ? 2.75 : 1.15, z: 0 }), b = x.box(1.95, 1.25, 0.16, c, { parent: g }); x.box(1.75, 1.05, 0.04, 0xfffaf0, { parent: g, z: 0.08, outline: false }); x.label(n, { parent: g, z: 0.16, size: 0.3, bg: "none", fg: "#10302c" }); return { g, b }; }); let cur = -1;
    const show = async (i) => { if (cur >= 0) x.move(P[cur].g, { z: 0 }, 0.25); if (cur >= 0) P[cur].g.scale.setScalar(1); cur = i; x.caption(`<b>${F[i][0]}.</b> ${F[i][1]}`); x.scaleTo(P[i].g, 1.12, 0.3); await x.move(P[i].g, { z: 1.2 }, 0.3); };
    P.forEach((p, i) => x.click(p.g, () => x.run(() => show(i)))); x.caption("Eight pages. <b>Tap one</b>, or turn them one after another.");
    x.btn("📖 Next page", () => show((cur + 1) % 8), "green");
    x.btn("🦊 Change a page", async () => { const i = 4; await show(i); x.setColor(P[i].b, 0xd92b3c); await Kit.shake(x, P[i].g); await x.wait(300); x.setColor(P[7].b, 0x3b3857); await Kit.shake(x, P[7].g); x.caption("Change <b>any</b> page, and the signature on the last one no longer fits."); await x.wait(1500); x.setColor(P[i].b, F[i][2]); x.setColor(P[7].b, F[7][2]); }, "red");
  });

  R("formats", (x) => {
    Kit.set(x, 10.6); const N = [["certificate", C.pink, 1.5], ["TBS", C.orange, 1.2], ["extensions", C.yellow, 0.92], ["SAN", C.green, 0.66], ["bakery.example", C.teal, 0.42]];
    const D = N.map(([n, c, s], i) => { const g = x.group({ x: -1.8, y: 0, z: 0 }), bot = x.group({ parent: g }), top = x.group({ parent: g, y: s * 0.75 }); x.cyl(s * 0.62, s * 0.5, s * 0.75, c, { parent: bot, y: s * 0.375 }); const t = x.ball(s * 0.62, c, { parent: top }); t.scale.set(1, 1.15, 1); x.ball(s * 0.34, 0xffe9d2, { parent: top, y: s * 0.25, z: s * 0.42 }); [-1, 1].forEach((k) => x.ball(s * 0.04, 0x1b1726, { parent: top, x: k * s * 0.12, y: s * 0.3, z: s * 0.75 })); const l = x.label(n, { parent: g, y: -0.02 + s * 0.35, z: s * 0.7, size: 0.28 }); l.visible = i === 0; g.visible = i === 0; return { g, top, l, s }; }); let open = 0;
    const letter = Kit.sheet(x, ["-----BEGIN CERT…", "MIIBtjCCATygAwIB", "AgIUE7Pb0Vh2k…", "-----END CERT…"], { x: 3.3, y: 1.5, z: 0.4, w: 2.9, color: 0xfffaf0, in: 0xffffff, fg: "#10302c" }); letter.g.visible = false;
    const pos = [[-4, -0.6], [-2, 0.3], [-0.2, -0.2], [1.3, 0.6], [2.5, 1.2]];
    x.caption("A certificate is a Russian doll. What's inside?");
    x.btn("🪆 Open one", async () => { letter.g.visible = false; if (open >= 4) { x.caption("That's the smallest one: the name itself. Below that there are only <b>letters</b>."); return; } const d = D[open], n = D[open + 1]; if (open === 0) await x.move(d.g, { x: pos[0][0], z: pos[0][1] }, 0.4); await x.move(d.top, { y: d.s * 0.75 + 1 }, 0.3); n.g.position.set(d.g.position.x, d.s * 0.4, d.g.position.z); n.g.visible = true; n.l.visible = true; await x.move(n.g, { x: pos[open + 1][0], y: 0, z: pos[open + 1][1] }, 0.5, { arc: 1.1 }); await x.move(d.top, { y: d.s * 0.75 }, 0.25); open++; x.caption(`Inside “${N[open - 1][0]}” there's <b>${N[open][0]}</b>. Each piece says: what am I, how long am I, and then the content.`); }, "green");
    x.btn("🪆 Put it together", async () => { for (let i = open; i > 0; i--) { await x.move(D[i].g, { x: D[i - 1].g.position.x, z: D[i - 1].g.position.z }, 0.25, { arc: 0.6 }); D[i].g.visible = false; } await x.move(D[0].g, { x: -1.8, z: 0 }, 0.3); open = 0; x.caption("All in one piece again. These are the raw bytes: <b>DER</b>."); }, "blue");
    x.btn("✉️ Write it as text", async () => { letter.g.visible = true; await Kit.pop(x, letter.g); x.caption("The same bytes as letters, with BEGIN and END: <b>PEM</b>. Survives every e-mail."); }, "pink");
  });

  R("names", (x) => {
    Kit.set(x, 10.8, 5.6); const H = [["bakery.example", 0, -1.5, "bare"], ["shop.bakery…", -3.6, 0.5, "one"], ["blog.bakery…", -1.2, 0.9, "one"], ["api.bakery…", 1.2, 0.9, "one"], ["a.shop.bakery…", 3.7, 0.6, "two"]].map(([n, a, b, k]) => ({ k, h: Kit.shop(x, n, { x: a, z: b, s: 0.72, ls: 0.4 }) }));
    const star = x.group({ x: 0, y: 4, z: 0 }); for (let i = 0; i < 5; i++) x.cone(0.17, 0.55, C.gold, { parent: star, x: Math.sin(i * 1.257) * 0.34, y: Math.cos(i * 1.257) * 0.34, rz: -i * 1.257, seg: 4, outline: false }); x.ball(0.28, C.gold, { parent: star }); x.tick((dt) => (star.rotation.y += dt * 0.8));
    const off = () => H.forEach((h) => h.h.paint()), go = async (ks, t) => { off(); for (const h of H) { const ok = ks(h); if (ok) await Kit.flyKill(x, C.gold, [0, 4, 0], [h.h.g.position.x, 1.6, h.h.g.position.z], 0.3, 0.3); h.h.paint(ok ? C.green : 0xd98a94); } x.caption(t); };
    x.caption("Five addresses. Which ones does the certificate cover?");
    x.btn("⭐ *.bakery.example", () => go((h) => h.k === "one", "The star reaches <b>exactly one level</b>: the three in front. Not the bare domain, and not <code>a.shop…</code>"), "green");
    x.btn("🏠 bakery.example", () => go((h) => h.k === "bare", "A plain name covers <b>only itself</b>. Not even <code>www</code>!"), "pink");
    x.btn("🏠 + ⭐ both", () => go((h) => h.k !== "two", "Both on the list: that's the usual combination. The two-level one needs <code>*.shop.bakery.example</code>."), "blue");
  });

  R("extensions", (x) => {
    Kit.set(x, 10.8); const Dr = [["🌐 server", "serverAuth"], ["🚪 visitor", "clientAuth"], ["💾 programs", "codeSigning"], ["🖋️ stamp others", "CA: yes"]].map(([n, k], i) => { const g = x.group({ x: -3.9 + i * 2.6, z: -1.2 }); x.box(1.7, 2.5, 0.2, 0x6b5a8c, { parent: g, y: 1.25 }); const h = x.group({ parent: g, x: -0.6, y: 1.05, z: 0.14 }), d = x.box(1.2, 2.05, 0.1, [C.green, C.blue, C.orange, C.red][i], { parent: h, x: 0.6 }); x.ball(0.07, C.gold, { parent: h, x: 1.03, z: 0.1 }); x.label(n, { parent: g, y: 2.85, size: 0.33 }); x.label(k, { parent: h, x: 0.6, y: 0.3, z: 0.1, size: 0.24 }); return { g, h, d }; });
    const p = Kit.penny(x, { x: 0, z: 1.5 }), c = Kit.cert(x, { parent: p.g, x: 0.85, y: 0.95, z: 0.35, s: 0.65, sealed: true, by: "serverAuth" });
    const tryAll = async (ok, t, end) => { Dr.forEach((d) => (d.h.rotation.y = 0)); c.setBy(t); for (let i = 0; i < 4; i++) { await x.move(p.g, { x: -3.9 + i * 2.6, z: 0.6 }, 0.4); if (ok.includes(i)) await x.spin(Dr[i].h, { y: -1.7 }, 0.4); else await Kit.shake(x, Dr[i].h, 0.06); } await x.move(p.g, { x: 0, z: 1.5 }, 0.4); x.caption(end); };
    x.caption("Four doors. Which one opens is written <b>inside</b> the certificate.");
    x.btn("🌐 Web server", () => tryAll([0], "serverAuth", "Opens <b>one</b> door: “I'm a server.” Just as it should be."), "green");
    x.btn("🔥 Program", () => tryAll([1], "clientAuth", "“I'm a visitor with a passport.” For mutual TLS."), "blue");
    x.btn("🦫 Issuing CA", () => tryAll([3], "CA: yes", "It may <b>stamp others</b>. It isn't a server itself, though. One certificate, one job."), "yellow");
    x.btn("🦊 Everything, please", async () => { c.setBy("all of it!"); await Kit.hop(x, p.g); await c.bad(); x.caption("🚨 If the key to <b>this</b> one gets stolen, every door is open. Never give more than is needed."); await x.wait(1400); c.reset(); c.setBy("serverAuth"); }, "red");
  });

  R("csr", (x) => {
    Kit.set(x, 10.8); const p = Kit.penny(x, { x: -4, z: 0.3, ry: 0.5 }), iz = Kit.izzy(x, { x: 3.9, z: -0.5, ry: -0.4 }); x.box(2.4, 0.8, 0.9, C.wood, { x: 3.3, y: 0.4, z: 0.6 }); const red = Kit.key(x, C.red, { x: -4.2, y: 2.75, z: 0.2, s: 0.65 }), st = Kit.stamper(x, { x: 2.5, y: 2.4, z: 0.6 });
    const safe = x.label("stays here!", { x: -4.2, y: 3.3, size: 0.28 }); void safe; let f = null;
    const form = (lines) => { if (f) Kit.kill(f.g); f = Kit.sheet(x, lines, { x: -2, y: 1.5, z: 0.7, w: 2.5, color: C.yellow, in: 0xfffaf0, fg: "#10302c", ls: 0.26 }); return Kit.pop(x, f.g); }, hand = async () => { await x.move(f.g, { x: 2.1, y: 1.9, z: 1.3 }, 0.6, { arc: 0.5 }); await Kit.hop(x, iz.g); };
    const finish = async () => { await st.hit([2.4, 1.8, 1.5]); const c = Kit.cert(x, { x: 2.1, y: 1.9, z: 1.5, by: "by Izzy", name: "shop.bakery…" }); Kit.kill(f.g); f = null; await c.seal1(); await x.move(c.g, { x: -2.3, y: 1.9, z: 1 }, 0.7, { arc: 0.6 }); await c.ok(); await x.wait(1100); Kit.kill(c.g); };
    x.caption("Penny would like a certificate. First she fills in a form.");
    x.btn("📝 A proper form", async () => { await form(["my public key 🟢", "shop.bakery.example", "signed: Penny ✍️"]); x.caption("Public key, name, and a signature with the <b>red</b> key as proof. The red key itself isn't on it."); await x.wait(1100); await hand(); x.caption("Izzy checks, stamps, and sends back a certificate."); await finish(); }, "green");
    x.btn("🦊 A cheeky form", async () => { await form(["my public key 🟢", "shop.bakery.example", "and make me a CA!"]); await x.wait(700); await hand(); f.set(2, "~~~~~~~~~~~~~~"); x.setColor(f.b, C.orange); await Kit.shake(x, f.g, 0.07); x.caption("🦫 “What you may do, <b>I</b> decide.” Crossed out. Only name and key are taken over."); await x.wait(900); await finish(); }, "pink");
    x.btn("🦊 Somebody else's key", async () => { await form(["Penny's key 🟢", "fox.example", "signed: ???"]); await x.wait(600); await hand(); x.setColor(f.b, 0xd92b3c); await Kit.shake(x, f.g); x.caption("❌ The signature doesn't fit the key. So the applicant <b>doesn't have</b> the private one. Into the bin!"); await x.wait(900); await x.scaleTo(f.g, 0.01, 0.3); Kit.kill(f.g); f = null; }, "red"); void p; void red;
  });

  R("algorithms", (x) => {
    Kit.set(x, 11, 5, [0, 4.4, 11.4, 1.5]); const K = [["RSA 3072", 384, C.yellow, "old-timer friendly"], ["P-256", 64, C.grey, "on the way out"], ["P-384", 96, C.green, "take this one"], ["ML-DSA-44", 2420, C.purple, "quantum-safe"]].map(([n, b, c, s], i) => { const g = x.group({ x: -4 + i * 2.65, z: 0 }); x.cyl(0.85, 0.95, 0.5, 0x8fa5a0, { parent: g, y: 0.25 }); const k = Kit.key(x, c, { parent: g, y: 1.25, s: 0.95, rz: 0.25 }); x.label(n, { parent: g, y: 2.15, size: 0.36 }); const sub = x.label(s, { parent: g, y: 0.25, z: 1.02, size: 0.22, bg: "#fffaf0", fg: "#10302c" }); return { g, k, b, c, sub, x: -4 + i * 2.65 }; });
    let bars = [], q = null; const clear = () => { bars.splice(0).forEach(Kit.kill); if (q) { Kit.kill(q); q = null; } K.forEach((k) => { k.k.visible = true; k.k.scale.setScalar(0.95); }); };
    x.tick((dt, t) => K.forEach((k, i) => (k.k.rotation.y = Math.sin(t * 0.9 + i) * 0.6)));
    x.caption("Four kinds of key in the shop. They all do the same job.");
    x.btn("📏 How big is a signature?", async () => { clear(); for (const k of K) { const h = Math.max(0.06, (k.b / 2420) * 3.1), b = x.box(0.5, h, 0.5, k.c, { x: k.x + 0.85, y: h / 2, z: 1.2 }); b.scale.y = 0.01; bars.push(b); const l = x.label(k.b.toLocaleString("en") + " B", { x: k.x + 0.85, y: h + 0.28, z: 1.2, size: 0.3 }); bars.push(l); x.anim(0.5, (v) => { b.scale.y = Math.max(0.01, v); b.position.y = (h * v) / 2; }); await x.wait(250); } x.caption("ML-DSA is safe from quantum computers. But its signature is <b>25 times</b> as big as P-384's."); }, "pink");
    x.btn("⚛️ A quantum computer comes", async () => { clear(); q = x.group({ x: 0, y: 3.9, z: 0.4 }); [0.75, 0.55, 0.35].forEach((r, i) => x.cyl(r, r, 0.08, C.gold, { parent: q, y: -i * 0.35 })); x.cyl(0.03, 0.03, 1, C.gold, { parent: q, y: -0.4 }); await Kit.pop(x, q); for (const k of K.slice(0, 3)) { await Kit.flyKill(x, C.teal, [0, 3, 0.4], [k.x, 1.3, 0.2], 0.35, 0.2); Kit.puff(x, [k.x, 1.3, 0.3], 0x3b3857, 6); k.k.visible = false; } await Kit.flyKill(x, C.teal, [0, 3, 0.4], [K[3].x, 1.3, 0.2], 0.35, 0.2); await Kit.hop(x, K[3].g, 0.2); x.caption("One day it'll crack the first three. <b>ML-DSA</b> stays. That day isn't here yet, but the swap takes years."); }, "purple");
    x.btn("✅ What today?", async () => { clear(); await x.scaleTo(K[2].k, 1.5, 0.3); await Kit.hop(x, K[2].g, 0.25); x.caption("December 2026: <b>P-384</b>, or RSA 3072 for old clients. And stay able to swap it."); }, "green");
  });
})();
