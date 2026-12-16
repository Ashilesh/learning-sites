/* =========================================================
   Hands-on labs (2/2), parts 5, 6 and the workshop: ceremony, mtls, monitor, incident, size, advisor, workshop.
   Helpers are in PK.U (labs-1.js).
   ========================================================= */
(function () {
  const L = PK.labs, M = window.MiniCA, U = PK.U, esc = PK.esc, DAY = M.DAY;
  const $ = (s, r) => r.querySelector(s), $$ = (s, r) => Array.from(r.querySelectorAll(s));

  /* ---------- key ceremony: real Shamir secret sharing over GF(256), 3 of 5 ---------- */
  const mul = (a, b) => { let p = 0; for (let i = 0; i < 8; i++) { if (b & 1) p ^= a; const h = a & 128; a = (a << 1) & 255; if (h) a ^= 27; b >>= 1; } return p; };
  const inv = (a) => { let r = 1; for (let i = 0; i < 254; i++) r = mul(r, a); return r; };
  PK.U.shamir = {
    split: (secret, k, n) => { const co = Array.from({ length: k - 1 }, () => M.random(secret.length)); return Array.from({ length: n }, (_, i) => { const x = i + 1; return { x, y: secret.map((s, j) => { let y = s, p = 1; co.forEach((c) => { p = mul(p, x); y ^= mul(c[j], p); }); return y; }) }; }); },
    join: (sh) => sh[0].y.map((_, j) => sh.reduce((acc, a) => { let c = 1; sh.forEach((b) => { if (b !== a) c = mul(c, mul(b.x, inv(b.x ^ a.x))); }); return acc ^ mul(a.y[j], c); }, 0)),
  };
  L.ceremony = (el) => {
    const WHO = ["🦉 Olga", "🐻 Bruno", "🐰 Hilda", "🦔 Igor", "🐧 Pia"];
    let key, sh;
    el.innerHTML = `<p style="margin-top:0">A secret of 16 bytes protects Rooty's key. It was cut into <b>five pieces</b>. Who's coming to the vault today?</p><div class="p"></div><div class="mono"></div><div class="say"></div><div class="row"><button type="button" class="btn ghost">🎲 New secret, new pieces</button></div>`;
    const paint = () => {
      const on = [...pl.get()].map(Number).sort(), got = on.length ? PK.U.shamir.join(on.map((i) => sh[i])) : null, ok = got && M.hex(got) === M.hex(key), s = $(".say", el);
      $(".mono", el).innerHTML = `${on.map((i) => `<b>${WHO[i]}</b>  ${M.hex(sh[i].y, " ")}`).join("\n") || "(nobody here yet)"}\n\n<span class="${ok ? "g" : "r"}">together:  ${got ? M.hex(got, " ") : "–"}</span>\n<span class="b">the lock:  ${ok ? M.hex(key, " ") : "?? ".repeat(16).trim()}</span>`;
      s.className = "say " + (ok ? "good" : on.length ? "bad" : "");
      s.innerHTML = ok ? `🔓 <b>Click!</b> ${on.length} pieces, the secret is back, byte for byte. Try three <b>other</b> people: it's the same result.` : on.length ? `🔒 ${on.length === 1 ? "One piece is" : "Two pieces are"} just noise. It's not “${on.length === 1 ? "a third" : "two thirds"} of the key”. They know <b>nothing at all</b> about it.` : "Tap somebody to call them in.";
    };
    const pl = U.pills($(".p", el), WHO.map((w, i) => [String(i), w]), { multi: 1, change: paint });
    const fresh = () => { key = M.random(16); sh = PK.U.shamir.split(key, 3, 5); paint(); };
    $(".btn", el).onclick = fresh; fresh();
  };

  /* ---------- mutual TLS ---------- */
  L.mtls = (el) => {
    el.innerHTML = `<p class="hand" style="margin:0 0 6px;font-size:1.1rem">The visitor brings…</p><div class="p"></div><p class="hand" style="margin:0 0 6px;font-size:1.1rem">…and wants to see</p><div class="q"></div><div class="res"></div>`;
    const out = $(".res", el); let no = 0;
    const paint = () => U.run(out, async () => {
      const my = ++no, W = await U.world(), v = pl.get(), path = ql.get(), now = Date.now(), mk = (cn, o = {}) => M.makeCert({ subject: { CN: cn }, spki: W.lk.spki, issuer: W.IA, from: now - DAY, days: 7, ca: false, ku: ["digitalSignature"], eku: ["clientAuth"], san: [cn], ...o });
      let c = null, steps = [], who = "", has = true;
      if (v === "self") c = await M.makeCert({ subject: { CN: "oven.bakery.internal" }, key: W.fk, days: 365, eku: ["clientAuth"], san: ["oven.bakery.internal"] });
      if (v === "srv") c = await mk("shop.bakery.internal", { eku: ["serverAuth"] });
      if (v === "oven") c = await mk("oven.bakery.internal");
      if (v === "old") c = await mk("oven.bakery.internal", { from: now - 10 * DAY });
      if (v === "van") c = await mk("van.bakery.internal");
      if (v === "copy") { c = await mk("oven.bakery.internal"); has = false; }
      if (my !== no) return;
      let ok = !!c;
      if (c) {
        const r = await M.validate(c, v === "self" ? [] : [W.int], [W.root], { usage: "clientAuth", now }); steps = r.steps; ok = r.ok; who = c.name;
        if (ok) { steps.push({ ok: has, title: "Do they have the private key for it?", text: has ? "Yes: the signature over this very conversation fits." : "No! The certificate is genuine, but only copied. The signature over the conversation is missing." }); ok = has; }
      } else steps.push({ ok: false, title: "Where's the passport?", text: "Nothing there. “certificate required”, and the line is cut." });
      const RULE = { "/recipes": ["oven", "van"], "/ovens": ["oven"], "/payroll": [] }, name = who.split(".")[0], may = ok && RULE[path].includes(name);
      if (ok) steps.push({ ok: may, title: `May “${name}” see ${path}?`, text: may ? "Yes, that's in the rules." : RULE[path].length ? `No. Only ${RULE[path].join(", ")} may.` : "No. No program at all may see that, only people from the office." });
      out.innerHTML = `${c ? U.card(c, { sm: 1, e: "🪪", c: "var(--n-orange)" }) : ""}${U.chk({ steps })}<div class="say ${may ? "good" : "bad"}">${may ? "🚪 <b>200 OK.</b> Come in!" : ok ? "🚫 <b>403 Forbidden.</b> I know who you are. But you may not do that." : "⛔ <b>Connection refused</b>, before the first question was even asked."}</div>`;
    });
    const pl = U.pills($(".p", el), [["none", "🤷 nothing"], ["oven", "🔥 the oven's passport"], ["van", "🚚 the van's passport"], ["self", "🦊 homemade", 1], ["copy", "🦊 a copy of the oven's", 1], ["srv", "🏪 a server's passport", 1], ["old", "⏳ an old one", 1]], { on: "oven", change: paint });
    const ql = U.pills($(".q", el), [["/recipes", "/recipes"], ["/ovens", "/ovens"], ["/payroll", "/payroll"]], { on: "/ovens", change: paint });
    paint();
  };

  /* ---------- a year in the watchtower ---------- */
  L.monitor = (el) => {
    const P = [["robot", "🤖 ACME robot for the websites"], ["reload", "🔁 server reloads after renewing"], ["watch", "🔭 checks from outside, with an alarm"], ["list", "📋 a list of <b>all</b> certificates"], ["ca", "📅 roots and intermediates are on it too"], ["logs", "📜 alarm on the public logs"]];
    const E = [
      ["January", "The web shop's certificate runs out.", (h) => (h("robot") ? [1, "The robot renewed it weeks ago."] : h("watch") ? [1, "The alarm rings, and somebody does it by hand. Phew."] : [0, "<b>The shop is down for 5 hours</b>, on a Saturday."])],
      ["March", "The robot has fetched a new one. But the server still shows the old one.", (h) => (!h("robot") ? [1, "There's no robot, so this can't happen. (Somebody changed it by hand again.)"] : h("reload") ? [1, "The server reloaded by itself. Nobody noticed a thing."] : h("watch") ? [1, "The outside check sees the old date and rings. One reload, done."] : [0, "<b>“But the robot said it was renewed!”</b> 3 hours of puzzling."])],
      ["May", "The printer in the cellar. Nobody remembers that it has a certificate.", (h) => (h("list") ? [1, "It's on the list, with an owner. Swapped in time."] : [0, "<b>No invoices for two days.</b> The colleague who'd set it up left in 2023."])],
      ["July", "The DNS company changes its interface. The robot has been failing quietly for weeks.", (h) => (!h("robot") ? [1, "No robot, no problem. Just a lot of handwork."] : h("watch") ? [1, "The alarm rings with a quarter of the life left. Plenty of time to fix it."] : [0, "<b>All websites down at once.</b> The log file had been full of red for weeks."])],
      ["September", "Somebody at another company gets a certificate for <code>login.bakery.example</code>.", (h) => (h("logs") ? [1, "Message after 10 minutes: “Was that you?” It wasn't. DNS account locked, certificate revoked."] : [0, "<b>Nobody notices for three weeks.</b> The customers tell you."])],
      ["November", "The issuing CA in your own PKI has been running for exactly three years.", (h) => (h("ca") ? [1, "Replaced last spring, quite relaxed."] : [0, "<b>All 400 internal services at once.</b> And Rooty has to be woken up at night."])],
    ];
    el.innerHTML = `<div class="opts2" style="grid-template-columns:repeat(auto-fit,minmax(230px,1fr))">${P.map(([v, t], i) => `<label><input type="checkbox" value="${v}"${i === 0 ? " checked" : ""}><span>${t}</span></label>`).join("")}</div><div class="row"><button type="button" class="btn accent">▶ Let a year go by</button></div><div class="res"></div>`;
    const out = $(".res", el); let run = 0;
    $(".btn", el).onclick = async () => {
      const my = ++run, on = $$("input:checked", el).map((x) => x.value), h = (v) => on.includes(v); let bad = 0;
      out.innerHTML = `<ul class="chk"></ul>`; const ul = $("ul", out);
      for (const [m, what, f] of E) {
        const [ok, t] = f(h); if (!ok) bad++;
        ul.insertAdjacentHTML("beforeend", `<li class="${ok ? "ok" : "no"}"><span><b>${m}.</b> ${what}<br>${t}</span></li>`);
        await new Promise((r) => setTimeout(r, 380)); if (my !== run || !el.isConnected) return;
      }
      out.insertAdjacentHTML("beforeend", `<div class="say ${bad === 0 ? "good" : bad < 3 ? "warn" : "bad"}">${bad === 0 ? "🏆 <b>A boring year.</b> That's the greatest compliment there is for a watchtower." : `<b>${bad} ${bad === 1 ? "outage" : "outages"}.</b> Which precaution would have caught the most? Tick it, and try again.`}</div>`);
      if (!bad) PK.confetti(60);
    };
  };

  /* ---------- incident ---------- */
  L.incident = (el) => {
    const S = [
      ["A message: “Your private key for <code>*.bakery.example</code> is on GitHub. I found it by chance.” What first?", [["🔍 Look: is it really our key?", 4, 0, "Good. Two minutes with <code>openssl pkey -pubout</code>, and the public key matches. It's real. Alarm!"], ["🗑️ Delete the file quickly and tell nobody", 10, 3, "The file is gone. The copies aren't. Robots had it within seconds. And now you're alone with it."], ["☕ Monday is another day", 3900, 5, "Faker says thank you for the weekend."]]],
      ["The key is real. Now?", [["🚫 Revoke the certificate at once", 2, 2, "It's cancelled. But all your servers are still showing it: <b>your own shop is closed</b>. Now hurry with the new one."], ["🔑 New key, new certificate", 3, 0, "The robot needs 40 seconds. A <b>new</b> key, of course."], ["📄 New certificate with the old key", 3, 4, "Looks good, does nothing. The leaked key is in the new one as well."]]],
      ["Where does it have to be installed?", [["🖥️ On the web server", 5, 2, "And the other four that use the same star? You find them an hour later, one after the other."], ["📋 Look at the list: five places", 15, 0, "Shop, wiki, mail, staging, and the old load balancer. All swapped, all checked from outside."]]],
      ["The new one is running everywhere. The old one?", [["🚫 Revoke it, reason: keyCompromise", 3, 0, "The CA confirms. Within 24 hours it's on the list, in Chrome and Firefox soon after."], ["⏳ Let it run out: only 60 days left", 0, 4, "For 60 days Faker can be every subdomain of yours. That's an invitation."]]],
      ["Now for the detective work.", [["📜 Server logs, public logs, where else was the key?", 45, 0, "It was in the repository for 11 days. No strange certificates in the logs. The same key was also in a backup bucket: cleaned up."], ["😮‍💨 Done! Weekend!", 0, 2, "On Tuesday you find the same key in the mail server's backup. Open to everybody."]]],
      ["And so that it doesn't happen again?", [["🧑‍⚖️ Find out who's to blame, and tell them off", 30, 2, "Next time nobody will say anything. That's worse than a leaked key."], ["🛠️ Secret scanning in Git, no more star, keys stay on the machine", 60, 0, "Three small changes. And a short report without blame, so that everyone can learn from it."]]],
    ];
    let i = 0, t = 0, d = 0;
    const clock = () => { const m = 16 * 60 + 47 + t, days = Math.floor(m / 1440), hh = String(Math.floor(m / 60) % 24).padStart(2, "0"); return `${["Friday", "Saturday", "Sunday", "Monday", "Tuesday"][days] || "much later"}, ${hh}:${String(m % 60).padStart(2, "0")}`; };
    const bar = () => `<div class="kv" style="max-width:420px"><div style="--c:var(--n-blue)"><b style="font-size:1.25rem">${clock()}</b><span>the clock</span></div><div style="--c:${d > 5 ? "var(--n-red)" : d ? "var(--n-yellow)" : "var(--n-green)"}"><b>${"🔥".repeat(Math.min(5, Math.ceil(d / 2))) || "🧯"}</b><span>damage</span></div></div>`;
    const show = () => {
      if (i >= S.length) {
        el.innerHTML = bar() + `<div class="say ${d === 0 ? "good" : d < 6 ? "warn" : "bad"}">${d === 0 ? "🏆 <b>Brilliant.</b> New key, installed, revoked, investigated, hole closed. Good evening!" : d < 6 ? "<b>Survived.</b> With a few burns. Once more, with what you know now?" : "<b>Ouch.</b> The newspapers have called. Luckily it was only a drill."}</div><button type="button" class="btn accent">↺ Play again</button>`;
        $("button", el).onclick = () => { i = t = d = 0; show(); }; if (d === 0) PK.confetti(70); return;
      }
      const [q, o] = S[i], opts = o.map((x) => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
      el.innerHTML = bar() + `<p><b>${i + 1}.</b> ${q}</p><div class="row" style="flex-direction:column;align-items:stretch">${opts.map((x, k) => `<button type="button" class="btn ghost" data-k="${k}" style="text-align:left;white-space:normal">${x[0]}</button>`).join("")}</div><div class="res"></div>`;
      let done = false;
      $$("[data-k]", el).forEach((b) => (b.onclick = () => {
        if (done) return; done = true; const x = opts[+b.dataset.k]; t += x[1]; d += x[2];
        $$("[data-k]", el).forEach((y) => (y.disabled = true)); b.classList.remove("ghost"); b.classList.add(x[2] ? "red" : "green");
        $(".kv", el).outerHTML = bar();
        $(".res", el).innerHTML = `<div class="say ${x[2] ? "bad" : "good"}">${x[3]}</div><button type="button" class="btn accent">Carry on ▶</button>`;
        $(".res button", el).onclick = () => { i++; show(); };
      }));
    };
    show();
  };

  /* ---------- how big is a handshake? ---------- */
  L.size = (el) => {
    const A = { "ECDSA P-256": [64, 64], "ECDSA P-384": [96, 96], "RSA 2048": [256, 256], "RSA 3072": [384, 384], "ML-DSA-44": [2420, 1312], "ML-DSA-65": [3309, 1952], "SLH-DSA-128s": [7856, 32] };
    const opt = (s) => Object.keys(A).map((k) => `<option${k === s ? " selected" : ""}>${k}</option>`).join("");
    el.innerHTML = `<div class="p"></div><div class="cols c3"><div><label for="sz-l">The server's key</label><select id="sz-l">${opt("ECDSA P-256")}</select></div><div><label for="sz-c">The CA's keys</label><select id="sz-c">${opt("RSA 2048")}</select></div><div><label for="sz-g">The logs' keys</label><select id="sz-g">${opt("ECDSA P-256")}</select></div></div><div class="res"></div>`;
    const l = $("#sz-l", el), c = $("#sz-c", el), g = $("#sz-g", el); let mtc = false;
    const paint = () => {
      const [ls, lp] = A[l.value], [cs, cp] = A[c.value], [gs] = A[g.value], k = (n) => (n >= 1000 ? (n / 1000).toFixed(1) + " KB" : n + " bytes");
      const parts = mtc ? [["✍️ the server's signature", ls, "var(--n-pink)"], ["🔑 the server's public key", lp, "var(--n-yellow)"], ["🌳 the way through the tree", 600, "var(--n-green)"]] : [["✍️ the server's signature", ls, "var(--n-pink)"], ["🔑 the server's public key", lp, "var(--n-yellow)"], ["🦫 the CA's signature on it", cs, "var(--n-orange)"], ["🔑 the intermediate's public key", cp, "var(--n-yellow)"], ["🐢 the root's signature on that", cs, "var(--n-green)"], ["📜 two log receipts", gs * 2, "var(--n-blue)"]];
      const sum = parts.reduce((s, p) => s + p[1], 0), scale = Math.max(sum, 14600);
      [c, g].forEach((x) => (x.disabled = mtc));
      $(".res", el).innerHTML = `<div class="kv">${parts.map((p) => `<div style="--c:${p[2]}"><b style="font-size:1.25rem">${k(p[1])}</b><span>${p[0]}</span></div>`).join("")}</div>
        <div style="position:relative;height:40px;border:2.5px solid var(--ink);border-radius:10px;overflow:hidden;display:flex;background:var(--paper-2)">${parts.map((p) => `<i style="width:${(p[1] / scale) * 100}%;background:${p[2]};border-right:1.5px solid var(--n-ink)"></i>`).join("")}<b style="position:absolute;top:0;bottom:0;left:${(14600 / scale) * 100}%;border-left:3px dashed var(--red)"></b></div>
        <div class="say ${sum < 5000 ? "good" : sum < 10000 ? "warn" : "bad"}"><b>${k(sum)}</b> just to prove who's there. ${sum < 3000 ? "Nobody notices that." : sum < 5000 ? "Quantum-safe, and still slim. That's the plan." : sum < 10000 ? "Already quite a suitcase." : "With the rest of the greeting, that goes past the dashed line: about 14.6 KB is what a server may usually send in one go. After that there's an extra wait, on <b>every</b> new connection."}</div><p class="muted">Only signatures and keys are counted. Names, dates and packaging come on top, about 1 KB.</p>`;
    };
    const P = { now: ["ECDSA P-256", "RSA 2048", "ECDSA P-256"], ec: ["ECDSA P-384", "ECDSA P-384", "ECDSA P-256"], pq: ["ML-DSA-44", "ML-DSA-44", "ML-DSA-44"], mtc: ["ML-DSA-44", "ML-DSA-44", "ML-DSA-44"], slh: ["ML-DSA-44", "SLH-DSA-128s", "ML-DSA-44"] };
    U.pills($(".p", el), [["now", "🙂 today, typical"], ["ec", "all P-384"], ["pq", "⚛️ simply swap everything"], ["slh", "⚛️ extra careful CA"], ["mtc", "🌳 Merkle Tree Certificate"]], { on: "now", change: (v) => { mtc = v === "mtc"; [l.value, c.value, g.value] = P[v]; paint(); } });
    [l, c, g].forEach((x) => x.addEventListener("input", paint)); paint();
  };

  /* ---------- adviser ---------- */
  L.advisor = (el) => {
    const Q = [["who", "Who has to trust the certificates?", [["all", "🌍 strangers on the internet"], ["own", "🏢 our own people and laptops"], ["prog", "⚙️ only our own programs"], ["dev", "💡 devices we build"]]], ["where", "Where does it run?", [["one", "🖥️ one or a few servers"], ["k8s", "☸️ Kubernetes"], ["cloud", "☁️ a cloud, its own services"], ["edge", "🏭 out there, sometimes offline"]]], ["old", "Are there very old clients?", [["no", "no"], ["yes", "👴 yes, sadly"]]], ["rule", "How strict are your rules?", [["norm", "normal"], ["hard", "🏦 auditors, banks, hospitals"]]]];
    el.innerHTML = Q.map(([id, q]) => `<p class="hand" style="margin:0 0 5px;font-size:1.12rem">${q}</p><div class="q-${id}"></div>`).join("") + `<div class="res"></div>`;
    const A = {}; const paint = () => {
      const v = Object.fromEntries(Object.entries(A).map(([k, p]) => [k, p.get()])), pub = v.who === "all", R = [];
      R.push(["🏛️ Which CA", pub ? "<b>A public one</b>, free, with ACME. Name a second one in your CAA record as a spare." : v.rule === "hard" ? "<b>Your own, with an HSM</b>: a cloud CA, or EJBCA if it has to be in your own building." : v.where === "cloud" ? "<b>Your cloud's private CA.</b> The least work." : v.where === "k8s" ? "<b>Your own:</b> step-ca or Vault, with cert-manager in front." : "<b>Your own:</b> step-ca is the friendliest start."]);
      if (!pub) R.push(["🐢 Structure", `Offline root (${v.who === "dev" ? "20 years, or longer than your devices will live" : "10 to 20 years"}), one issuing CA${v.who === "prog" ? " per cluster" : " per purpose"}, with <code>pathlen:0</code> and name constraints.`]);
      R.push(["🤖 Robot", v.where === "k8s" ? "<b>cert-manager</b>" + (v.who === "prog" ? ", or a service mesh that does mTLS by itself" : "") + "." : v.where === "cloud" ? "The cloud's load balancer does it itself. Leave its DNS record in place." : v.where === "edge" ? "The device renews by itself as soon as it's online, with its old certificate as identity card." : pub ? "<b>Caddy</b>, or Certbot with nginx." : v.who === "own" ? "Your device management (MDM) hands out root and certificates." : "An ACME client on every server, pointed at your own CA."]);
      R.push(["⏳ Lifetime", pub ? "What your CA gives: 90 or 45 days. Try <code>shortlived</code> once the robot has proved itself." : v.who === "prog" ? "<b>Hours</b>, 24 at most." : v.who === "dev" || v.where === "edge" ? "<b>1 to 2 years</b>, plus a fixed factory certificate that's only good for fetching new ones." : "Servers <b>90 days</b>, laptops up to <b>1 year</b> with a CRL that's really checked."]);
      R.push(["🔑 Key", v.old === "yes" ? "<b>RSA 3072.</b> And put the old clients on a list with an end date." : "<b>ECDSA P-384.</b>" + (!pub && v.who !== "own" ? " Try a parallel branch with <b>ML-DSA-65</b>." : "")]);
      if (pub) R.push(["🎯 Domain proof", v.where === "one" ? "http-01, completely automatic." : "dns-01, with an access key that may only change this one record. Or dns-persist-01, if your CA has it."]);
      if (v.who === "prog") R.push(["🪪 Names", "SPIFFE names: <code>spiffe://your.domain/ns/shop/sa/oven</code>."]);
      if (v.who === "dev") R.push(["⚛️ Mind the future", "The root has to be good for as long as the device lives. Build in a way to swap roots, and think of ML-DSA or SLH-DSA for updates."]);
      R.push(["🔭 Watch", pub ? "Check dates from outside, and set an alarm on the public logs." : "Check dates from outside, with the CAs themselves on the list too." + (v.rule === "hard" ? " Keep the film and the script of the key ceremony." : "")]);
      $(".res", el).innerHTML = `<div class="cert" style="--c:var(--n-teal)"><div class="c-top"><em>🧭</em><span>Your plan</span></div><dl>${R.map(([a, b]) => `<dt>${a}</dt><dd style="font:.95rem/1.5 var(--f-body)">${b}</dd>`).join("")}</dl></div>${pub && v.where === "edge" ? `<div class="say warn">Strangers <b>and</b> often offline? Then a certificate can run out without anyone being able to renew it. Let the devices talk to your server, not the visitors to the devices.</div>` : ""}<p class="muted">A starting point, not a law. Talk it over with your security people.</p>`;
    };
    Q.forEach(([id, , o], i) => (A[id] = U.pills($(".q-" + id, el), o, { on: o[0][0], change: () => paint() })));
    paint();
  };

  /* ---------- the workshop: a whole CA ---------- */
  L.workshop = (el) => {
    let W, list = [], cur = -1, off = 0, n = 0;
    el.innerHTML = `<div class="res0"><div class="say">🔑 Rooty and Izzy are waking up…</div></div>
      <div class="cols"><div>
        <p class="hand" style="font-size:1.25rem;margin:0 0 6px">🖋️ Issue a passport</p>
        <label for="ws-n">Names (with commas)</label><input id="ws-n" type="text" value="shop.bakery.example" spellcheck="false" autocapitalize="off">
        <div class="cols c3"><div><label for="ws-u">What for?</label><select id="ws-u"><option value="serverAuth">server</option><option value="clientAuth">client</option><option value="codeSigning">programs</option><option value="emailProtection">e-mail</option></select></div><div><label for="ws-d">Days</label><input id="ws-d" type="number" value="45" min="1" max="3650"></div><div><label for="ws-k">Key</label><select id="ws-k"><option>P-384</option><option>P-256</option><option>RSA-2048</option></select></div></div>
        <div class="row"><button type="button" class="btn accent" data-a="issue">🖋️ Stamp it</button><button type="button" class="btn ghost" data-a="root">💾 root.crt</button><button type="button" class="btn ghost" data-a="crl">💾 CRL</button></div>
        <p class="hand" style="font-size:1.25rem;margin:10px 0 6px">🗂️ Izzy's book</p><div class="dtree" style="max-height:220px"></div>
      </div><div>
        <p class="hand" style="font-size:1.25rem;margin:0 0 6px">🐶 The checkpoint</p>
        <div class="cols"><div><label for="ws-h">Address visited</label><input id="ws-h" type="text" value="shop.bakery.example" spellcheck="false" autocapitalize="off"></div><div><label for="ws-p">Checked as</label><select id="ws-p"><option value="serverAuth">server</option><option value="clientAuth">client</option><option value="codeSigning">program</option></select></div></div>
        <div class="opts2"><label><input type="checkbox" data-c="int" checked><span>The server sends the intermediate too</span></label><label><input type="checkbox" data-c="rev" checked><span>The guard looks at the revocation list</span></label><label><input type="checkbox" data-c="root" checked><span>Rooty is in the guard's trust store</span></label></div>
        <label for="ws-t">🕰️ Days from today: <b class="off">0</b></label><input id="ws-t" type="range" min="-10" max="400" value="0">
      </div></div><div class="res"></div>`;
    const out = $(".res", el), book = $(".dtree", el), now = () => Date.now() + off * DAY;
    const crlDer = () => M.makeCrl(W.IA, list.filter((x) => x.rev).map((x) => ({ serial: x.c.serialBytes, when: x.rev, reason: "keyCompromise" })), { number: ++n, days: 7 });
    const paintBook = () => { book.innerHTML = list.length ? list.map((x, i) => `<button type="button" data-i="${i}" style="--d:0" class="${i === cur ? "on" : ""}">${x.rev ? "🚫" : now() > +x.c.to ? "⏳" : "🪪"} ${esc(x.c.san.map((s) => s.v).join(", "))} <small>${(x.c.eku || []).join(", ")} · until ${U.day(x.c.to)}</small></button>`).join("") : `<p class="muted" style="margin:6px">Still empty.</p>`; };
    let no = 0;
    const paint = () => U.run(out, async () => {
      paintBook(); const x = list[cur]; if (!x) { out.innerHTML = ""; return; }
      const my = ++no, on = (k) => $(`[data-c=${k}]`, el).checked, use = $("#ws-p", el).value, host = use === "serverAuth" ? $("#ws-h", el).value.trim().toLowerCase() : "";
      const r = await M.validate(x.c, on("int") ? [W.int] : [], on("root") ? [W.root] : [], { host, usage: use, now: now(), crls: on("rev") ? [M.readCrl(await crlDer())] : undefined });
      if (my !== no) return;
      out.innerHTML = `<div class="say ${r.ok ? "good" : "bad"}" style="margin-top:14px">${r.ok ? "🐶 <b>All good, come in!</b>" : "🐶 <b>Stop!</b>"}${x.rev && !on("rev") && r.ok ? " <b>Although it has been cancelled!</b> Nobody looked at the list." : ""}</div><div class="cols"><div>${U.card(x.c)}<div class="row"><button type="button" class="btn red" data-a="rev">${x.rev ? "↩️ Un-cancel (only here!)" : "🚫 Cancel it"}</button><button type="button" class="btn green" data-a="chain">💾 fullchain.pem</button><button type="button" class="btn ghost" data-a="key">💾 key.pem</button></div></div><div>${U.chk(r)}</div></div>`;
    });
    const issue = async (names, use, days, alg) => {
      const key = await M.genKey(alg), c = await M.makeCert({ subject: { CN: names[0].replace(/^\*\./, "") }, spki: key.spki, issuer: W.IA, days, ca: false, ku: ["digitalSignature"], eku: [use], san: names, crl: "http://pki.stampville.example/izzy1.crl" });
      list.push({ c, key }); cur = list.length - 1;
    };
    el.addEventListener("click", (e) => {
      const b = e.target.closest("button"); if (!b || !W) return;
      if (b.dataset.i != null) { cur = +b.dataset.i; const s = list[cur].c.san[0]; if (s) $("#ws-h", el).value = s.v.replace("*", "shop"); paint(); return; }
      const a = b.dataset.a; if (!a) return;
      U.run(out, async () => {
        if (a === "issue") {
          const names = $("#ws-n", el).value.split(/[\s,]+/).filter(Boolean); if (!names.length) throw new Error("It needs at least one name.");
          const use = $("#ws-u", el).value; await issue(names, use, Math.max(1, Math.min(3650, +$("#ws-d", el).value || 45)), $("#ws-k", el).value);
          $("#ws-h", el).value = names[0].replace("*", "shop"); $("#ws-p", el).value = use === "clientAuth" || use === "codeSigning" ? use : "serverAuth"; await paint();
        }
        if (a === "root") U.save("root.crt", M.pem(W.root.der));
        if (a === "crl") U.save("izzy1.crl", M.pem(await crlDer(), "X509 CRL"));
        if (a === "rev") { list[cur].rev = list[cur].rev ? null : Date.now(); await paint(); }
        if (a === "chain") U.save("fullchain.pem", M.pem(list[cur].c.der) + M.pem(W.int.der));
        if (a === "key") U.save("key.pem", await M.keyPem(list[cur].key));
      });
    });
    el.addEventListener("input", (e) => {
      if (e.target.id === "ws-t") { off = +e.target.value; $(".off", el).textContent = off; }
      if (["ws-t", "ws-h", "ws-p"].includes(e.target.id) || e.target.dataset.c) paint();
    });
    U.run($(".res0", el), async () => {
      W = await U.world(); $(".res0", el).innerHTML = `<div class="cols">${U.card(W.root, { sm: 1 })}${U.card(W.int, { sm: 1 })}</div>`;
      await issue(["shop.bakery.example"], "serverAuth", 45, "P-384"); await paint();
    });
  };
})();
