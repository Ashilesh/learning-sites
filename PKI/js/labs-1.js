/* =========================================================
   Hands-on labs (1/2), parts 1-4. A lab is PK.labs.<id> = (el) => {…}; a chapter places it
   with PK.lab("<id>", title, sub). They run on js/minica.js, so keys, certificates and
   signatures are real. Shared helpers (also used by labs-2.js):
   PK.U.card (a certificate as a card), PK.U.chk (the validator's answers), PK.U.game (question after question),
   PK.U.world() (a ready-made root + issuer + bakery certificate), PK.U.save (download a text file)
   ========================================================= */
(function () {
  const L = PK.labs, M = window.MiniCA, esc = PK.esc, DAY = M.DAY;
  const $ = (s, r) => r.querySelector(s), $$ = (s, r) => Array.from(r.querySelectorAll(s));
  const U = (PK.U = {});
  const day = (U.day = (d) => new Date(d).toISOString().slice(0, 10));
  const short = (h, n = 24) => h.slice(0, n) + "…";

  /** run an async lab step; show a friendly message if something breaks */
  U.run = async (out, fn) => {
    try { await fn(); } catch (e) { out.innerHTML = `<div class="say bad">😕 ${esc(e.message || e)}</div>`; }
  };
  U.save = (name, text, type = "application/x-pem-file") => {
    const a = document.createElement("a"), url = URL.createObjectURL(new Blob([text], { type }));
    a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  };
  /** a certificate as a card. o: {e, c, sm, full, title} */
  U.card = (c, o = {}) => {
    const n = c.days, left = (+c.to - Date.now()) / DAY;
    const row = (k, v) => `<dt>${k}</dt><dd>${v}</dd>`;
    const names = c.san.length ? c.san.map((s) => `<span class="tagx">${s.t === "DNS" ? "" : s.t + " "}${esc(s.v)}</span>`).join("") : "<i>none</i>";
    let h = row("whose?", `<b>${esc(M.nameText(c.subject)) || "(empty)"}</b>`) + (c.ca && !c.san.length ? "" : row("names", names)) + row("signed by", c.self ? `${esc(M.nameText(c.issuer))} <span class="tagx">itself</span>` : esc(M.nameText(c.issuer)));
    h += row("valid", `${day(c.from)} → ${day(c.to)} <span class="tagx">${n >= 730 ? Math.round(n / 365) + " years" : n + " days"}</span>${left < 0 ? ' <span class="tagx crit">ran out</span>' : ""}`);
    h += row("key", `${esc(c.key.text)}`);
    if (!o.sm) h += row("may sign others?", c.ca ? `<b>yes</b>${c.pathLen != null ? `, ${c.pathLen} more CA levels` : ""}` : "no") + row("good for", esc((c.eku || []).join(", ") || (c.ca ? "signing certificates" : "not written down"))) + row("serial", short(c.serial, 40).replace(/…$/, c.serial.length > 40 ? "…" : ""));
    if (o.full) h += row("signature", `${esc(c.sigAlg)}<br>${short(M.hex(c.sig, ":"), 72)}`) + c.ext.map((e) => row(esc(e.name) + (e.critical ? ' <span class="tagx crit">critical</span>' : ""), esc(e.text || "").slice(0, 300))).join("") + (o.fp ? row("fingerprint", o.fp) : "");
    return `<div class="cert${o.sm ? " sm" : ""}" style="--c:${o.c || (c.ca ? (c.self ? "var(--n-green)" : "var(--n-orange)") : "var(--n-pink)")}"><div class="c-top"><em>${o.e || (c.ca ? (c.self ? "🐢" : "🦫") : "🪪")}</em><span>${o.title || esc(c.name)}</span>${o.right ? `<small>${o.right}</small>` : ""}</div><dl>${h}</dl></div>`;
  };
  U.chk = (r) => `<ul class="chk">${r.steps.map((s) => `<li class="${s.ok === true ? "ok" : s.ok === false ? "no" : "skip"}"><span><b>${esc(s.title)}</b><br>${esc(s.text)}</span></li>`).join("")}</ul>`;
  /** pills: [[value, label, bad?]] ; multi = several at once ; returns {get, el} */
  U.pills = (el, items, o = {}) => {
    const on = new Set([].concat(o.on ?? []));
    el.className = "pills";
    el.innerHTML = items.map(([v, l, bad]) => `<button type="button" data-v="${v}" class="${bad ? "bad " : ""}${on.has(v) ? "on" : ""}" aria-pressed="${on.has(v)}">${l}</button>`).join("");
    const paint = () => $$("button", el).forEach((b) => { const k = on.has(b.dataset.v); b.classList.toggle("on", k); b.setAttribute("aria-pressed", k); });
    el.addEventListener("click", (e) => {
      const b = e.target.closest("button"); if (!b) return;
      const v = b.dataset.v;
      if (o.multi) { on.has(v) ? on.delete(v) : on.add(v); } else { on.clear(); on.add(v); }
      paint(); if (o.change) o.change(o.multi ? on : v);
    });
    return { get: () => (o.multi ? on : [...on][0]), set: (vs) => { on.clear(); [].concat(vs).forEach((v) => on.add(v)); paint(); } };
  };
  /** one question after the other: [{q, opts, ok, why}] */
  U.game = (el, items, o = {}) => {
    let i = 0, right = 0;
    const show = () => {
      if (i >= items.length) {
        el.innerHTML = `<div class="say ${right === items.length ? "good" : "warn"}"><b>${right} of ${items.length} right.</b> ${right === items.length ? o.perfect || "Perfect! 🏆" : o.again || "Not bad! One more round?"}</div><button type="button" class="btn accent">↺ Again</button>`;
        $("button", el).onclick = () => { i = right = 0; show(); };
        if (right === items.length) PK.confetti(60);
        return;
      }
      const it = items[i], opts = (it.opts || o.opts).map((t, k) => [t, k]); if (!o.keep) opts.sort(() => Math.random() - 0.5);
      el.innerHTML = `<p class="muted hand" style="margin:0 0 6px">${o.word || "Question"} ${i + 1} of ${items.length} · ${right} right so far</p>${it.q}<div class="row">${opts.map(([t, k]) => `<button type="button" class="btn ghost" data-k="${k}">${t}</button>`).join("")}</div><div class="out"></div>`;
      el.querySelector(".out").className = "res";
      $$("button[data-k]", el).forEach((b) => (b.onclick = () => {
        if (el.dataset.lock) return;
        const ok = +b.dataset.k === it.ok; el.dataset.lock = 1; if (ok) right++;
        $$("button[data-k]", el).forEach((x) => { x.disabled = true; if (+x.dataset.k === it.ok) { x.classList.remove("ghost"); x.classList.add("green"); } else if (x === b) { x.classList.remove("ghost"); x.classList.add("red"); } });
        $(".res", el).innerHTML = `<div class="say ${ok ? "good" : "bad"}">${ok ? "✅ Right!" : "❌ Not quite."} ${it.why}</div><button type="button" class="btn accent">${i + 1 < items.length ? "Next ▶" : "Result ▶"}</button>`;
        $(".res button", el).onclick = () => { delete el.dataset.lock; i++; show(); };
      }));
    };
    show();
  };

  /** a ready-made PKI, made once per visit */
  let world = null;
  U.world = () => world || (world = (async () => {
    const [rk, ik, lk, fk] = await Promise.all([M.genKey(), M.genKey(), M.genKey(), M.genKey()]);
    const now = Date.now();
    const root = await M.makeCert({ subject: { O: "Stampville", CN: "Rooty Root 2026" }, key: rk, from: now - 300 * DAY, days: 3650, ca: true, ku: ["keyCertSign", "cRLSign"] });
    const RA = M.authority(root, rk);
    const int = await M.makeCert({ subject: { O: "Stampville", CN: "Izzy Issuing CA 1" }, spki: ik.spki, issuer: RA, from: now - 200 * DAY, days: 1095, ca: true, pathLen: 0, ku: ["keyCertSign", "cRLSign"], eku: ["serverAuth", "clientAuth"], crl: "http://pki.stampville.example/root.crl" });
    const IA = M.authority(int, ik);
    const leaf = await M.makeCert({ subject: { CN: "bakery.example" }, spki: lk.spki, issuer: IA, from: now - 3 * DAY, days: 45, ca: false, ku: ["digitalSignature"], eku: ["serverAuth"], san: ["bakery.example", "www.bakery.example"], policy: "domain validated (DV)", crl: "http://pki.stampville.example/izzy1.crl" });
    return { rk, ik, lk, fk, root, int, leaf, RA, IA };
  })());

  /* ---------- keys: sign a text, then cheat ---------- */
  L.sign = (el) => {
    el.innerHTML = `<label for="sg-t">Penny's letter</label><textarea id="sg-t" spellcheck="false">Dear customers, one loaf of bread costs 3 coins. Yours, Penny</textarea>
      <div class="row"><button type="button" class="btn accent" data-a="sign">✍️ Sign with the private key</button><button type="button" class="btn red" data-a="cheat">🦊 Change the price</button><button type="button" class="btn ghost" data-a="fake">🦊 Sign with Faker's key</button></div><div class="res"></div>`;
    const t = $("textarea", el), out = $(".res", el); let keys = null, sig = null, who = "";
    const paint = () => U.run(out, async () => {
      const data = M.utf8(t.value), h = M.hex(await M.sha256(data));
      let msg = `<div class="say">Nothing signed yet. Press <b>Sign</b>, then change something in the letter.</div>`;
      if (sig) {
        const ok = await M.verify(keys.p.spki, "ecdsa-with-SHA384", sig, data);
        msg = ok ? `<div class="say good">🐶 ✅ <b>The signature fits.</b> This is exactly the text that Penny signed.</div>` : who === "f" ? `<div class="say bad">🐶 ❌ <b>That isn't Penny's signature!</b> It was made with a different private key.</div>` : `<div class="say bad">🐶 ❌ <b>The signature doesn't fit any more.</b> Somebody has changed the letter. Even one space is enough!</div>`;
      }
      out.innerHTML = `<div class="mono"><b>fingerprint (SHA-256)</b>\n${h}\n\n<b>signature</b>\n${sig ? M.hex(sig) : "(none yet)"}\n\n<b>Penny's public key, for everybody</b>\n${M.hex(keys.p.spki.slice(-97))}</div>${msg}`;
    });
    el.onclick = (e) => {
      const a = e.target.dataset && e.target.dataset.a; if (!a || !keys) return;
      U.run(out, async () => {
        if (a === "cheat") t.value = /30000/.test(t.value) ? t.value.replace("30000", "3") : t.value.replace(/\b3\b/, "30000");
        else { who = a === "fake" ? "f" : "p"; sig = await M.sign(keys[who], M.utf8(t.value)); }
        await paint();
      });
    };
    t.addEventListener("input", paint);
    U.run(out, async () => { const [p, f] = await Promise.all([M.genKey(), M.genKey()]); keys = { p, f }; await paint(); });
  };

  /* ---------- first certificate ---------- */
  L.makecert = (el) => {
    el.innerHTML = `<div class="cols"><div><label for="mk-n">Names (with commas)</label><input id="mk-n" type="text" value="bakery.example, www.bakery.example" spellcheck="false" autocapitalize="off"></div>
      <div class="cols"><div><label for="mk-d">Days</label><input id="mk-d" type="number" min="1" max="3650" value="45"></div><div><label for="mk-k">Key</label><select id="mk-k"><option>P-384</option><option>P-256</option><option>RSA-2048</option></select></div></div></div>
      <div class="row"><button type="button" class="btn accent" data-a="go">🖨️ Print it!</button></div><div class="res"><div class="say">Choose a name and press the button. It takes less than a second.</div></div>`;
    const out = $(".res", el); let d = null;
    const go = () => U.run(out, async () => {
      const san = $("#mk-n", el).value.split(/[\s,]+/).filter(Boolean), days = Math.max(1, Math.min(3650, +$("#mk-d", el).value || 45));
      if (!san.length) throw new Error("It needs at least one name.");
      out.innerHTML = `<div class="say">🔑 Making keys…</div>`;
      const t0 = performance.now(), W = await U.world(), key = await M.genKey($("#mk-k", el).value);
      const leaf = await M.makeCert({ subject: { CN: san[0].replace(/^\*\./, "") }, spki: key.spki, issuer: W.IA, days, ca: false, ku: ["digitalSignature"], eku: ["serverAuth"], san });
      const ms = Math.round(performance.now() - t0), r = await M.validate(leaf, [W.int], [W.root], { host: san[0].replace("*", "shop") });
      d = { leaf, key, W };
      out.innerHTML = `<div class="say good">🎉 Done in ${ms} ms. Signed by Izzy, who was signed by Rooty.${days > 200 ? " <b>But:</b> a public CA may not give out more than 200 days any more." : ""}</div>
        ${U.card(leaf)}<div class="cols">${U.card(W.int, { sm: 1 })}${U.card(W.root, { sm: 1 })}</div>
        <p><b>And the guard says:</b></p>${U.chk(r)}
        <div class="row"><button type="button" class="btn green" data-s="chain">💾 fullchain.pem</button><button type="button" class="btn red" data-s="key">💾 key.pem (secret!)</button><button type="button" class="btn ghost" data-s="root">💾 root.crt</button></div>
        <div class="mono pem">${esc(M.pem(leaf.der))}</div>
        <p class="muted">Download all three and try it: <code>openssl verify -CAfile root.crt -untrusted fullchain.pem fullchain.pem</code>. It will say <b>OK</b>. The keys were only made for this visit; reload the page, and they're gone.</p>`;
    });
    el.onclick = async (e) => {
      const b = e.target.closest("button"); if (!b) return;
      if (b.dataset.a) go();
      if (b.dataset.s === "chain") U.save("fullchain.pem", M.pem(d.leaf.der) + M.pem(d.W.int.der));
      if (b.dataset.s === "root") U.save("root.crt", M.pem(d.W.root.der));
      if (b.dataset.s === "key") U.save("key.pem", await M.keyPem(d.key));
    };
  };

  /* ---------- the reader ---------- */
  const X2 = `-----BEGIN CERTIFICATE-----
MIICGzCCAaGgAwIBAgIQQdKd0XLq7qeAwSxs6S+HUjAKBggqhkjOPQQDAzBPMQsw
CQYDVQQGEwJVUzEpMCcGA1UEChMgSW50ZXJuZXQgU2VjdXJpdHkgUmVzZWFyY2gg
R3JvdXAxFTATBgNVBAMTDElTUkcgUm9vdCBYMjAeFw0yMDA5MDQwMDAwMDBaFw00
MDA5MTcxNjAwMDBaME8xCzAJBgNVBAYTAlVTMSkwJwYDVQQKEyBJbnRlcm5ldCBT
ZWN1cml0eSBSZXNlYXJjaCBHcm91cDEVMBMGA1UEAxMMSVNSRyBSb290IFgyMHYw
EAYHKoZIzj0CAQYFK4EEACIDYgAEzZvVn4CDCuwJSvMWSj5cz3es3mcFDR0HttwW
+1qLFNvicWDEukWVEYmO6gbf9yoWHKS5xcUy4APgHoIYOIvXRdgKam7mAHf7AlF9
ItgKbppbd9/w+kHsOdx1ymgHDB/qo0IwQDAOBgNVHQ8BAf8EBAMCAQYwDwYDVR0T
AQH/BAUwAwEB/zAdBgNVHQ4EFgQUfEKWrt5LSDv6kviejM9ti6lyN5UwCgYIKoZI
zj0EAwMDaAAwZQIwe3lORlCEwkSHRhtFcP9Ymd70/aTSVaYgLXTWNLxBo1BfASdW
tL4ndQavEi51mI38AjEAi/V3bNTIZargCyzuFJ0nN6T5U6VR5CmD1/iQMVtCnwr1
/q4AaOeMSQ+2b1tbFfLn
-----END CERTIFICATE-----`;
  L.reader = (el) => {
    el.innerHTML = `<div class="p"></div><textarea aria-label="Certificate text" spellcheck="false" class="pem" style="min-height:130px"></textarea><div class="res"></div>`;
    const ta = $("textarea", el), out = $(".res", el);
    const notes = (c) => {
      const n = [], now = Date.now(), t = (ok, s) => n.push(`<li class="${ok}"><span>${s}</span></li>`);
      if (c.ca && c.self) t("info", "<b>A root.</b> It signed itself. Being trusted doesn't come from the signature, but from standing in a trust store.");
      else if (c.ca) t("info", `<b>An issuing CA.</b> It may sign others${c.pathLen === 0 ? ", but not make any further CAs" : ""}.`);
      else if (c.self) t("no", "<b>Self-signed.</b> Nobody vouches for it. Fine for a test, not for a website.");
      if (now > +c.to) t("no", `It <b>ran out</b> on ${day(c.to)}.`); else if (now < +c.from) t("no", `It isn't valid <b>yet</b>. It starts on ${day(c.from)}.`); else t("ok", `Valid today, for another ${Math.floor((+c.to - now) / DAY)} days.`);
      if (!c.ca && !c.san.length) t("no", "There are <b>no names</b> in subjectAltName. Browsers will refuse it, even if a name stands in CN.");
      if (c.san.some((s) => s.v.startsWith("*."))) t("info", "There's a <b>wildcard</b> in it: the star stands for exactly one part.");
      if (!c.ca && c.days > 200 && +c.from > Date.UTC(2026, 2, 15)) t("info", `${c.days} days: a public CA wouldn't be allowed to do that any more (200 at most).`);
      if (!c.ca && c.days <= 7) t("ok", "<b>Short-lived</b>: it needs no revocation.");
      if (/sha1|md5/i.test(c.sigAlg)) t(c.self ? "info" : "no", "The signature uses an old, broken hash.");
      if (/P-256|Ed25519/.test(c.key.name)) t("info", "A 256-bit curve. Perfectly common, but since December 2026 the advice for new keys is P-384 or RSA 3072.");
      if (/ML-DSA/.test(c.key.name)) t("ok", "<b>Post-quantum!</b> An ML-DSA key.");
      const s = c.get("signedCertificateTimestamps"); if (s) t("ok", `It has ${s.count} receipts from public logs, so a public CA made it.`);
      return `<ul class="chk">${n.join("")}</ul>`;
    };
    const read = () => U.run(out, async () => {
      const txt = ta.value.trim(); if (!txt) { out.innerHTML = `<div class="say">Paste a certificate, or choose an example above.</div>`; return; }
      if (/PRIVATE KEY/.test(txt)) { ta.value = ""; out.innerHTML = `<div class="say bad">🔴 <b>Stop, that's a private key!</b> I've thrown it away without looking. It never left this page, but please don't paste private keys into websites. Not even nice ones.</div>`; return; }
      const blocks = M.unpem(txt); if (!blocks.length) throw new Error("I can't find “-----BEGIN CERTIFICATE-----”. Please paste the whole text, with the BEGIN and END lines.");
      let h = "";
      for (const b of blocks.slice(0, 6)) {
        if (/REQUEST/.test(b.label)) {
          const q = M.readCsr(b.der), ok = await M.verify(q.spki, q.sigAlg, q.sig, q.info);
          h += `<div class="cert" style="--c:var(--n-yellow)"><div class="c-top"><em>📝</em><span>An application (CSR)</span></div><dl><dt>whose?</dt><dd><b>${esc(M.nameText(q.subject)) || "(empty)"}</b></dd><dt>wished-for names</dt><dd>${q.san.map((s) => `<span class="tagx">${esc(s.v)}</span>`).join("") || "none"}</dd><dt>key</dt><dd>${esc(q.key.text)}</dd><dt>self-signature</dt><dd>${ok ? "✅ fits: the applicant has the private key" : "❌ doesn't fit (or an algorithm I can't check)"}</dd></dl></div>`;
        } else if (/CERTIFICATE/.test(b.label)) { const c = M.readCert(b.der); h += U.card(c, { full: 1, fp: await M.fingerprint(c), right: b.der.length.toLocaleString("en") + " bytes" }) + notes(c); }
        else if (/CRL/.test(b.label)) { const r = M.readCrl(b.der); h += `<div class="say">🚫 A revocation list from <b>${esc(M.nameText(r.issuer))}</b>, ${day(r.at)}, next one ${day(r.next)}: ${r.list.length} cancelled.</div>`; }
        else h += `<div class="say warn">A block called “${esc(b.label)}”. I can read certificates, applications and revocation lists.</div>`;
      }
      out.innerHTML = h;
    });
    const set = (v) => U.run(out, async () => {
      const W = await U.world();
      if (v === "leaf") ta.value = M.pem(W.leaf.der).trim();
      if (v === "chain") ta.value = (M.pem(W.leaf.der) + M.pem(W.int.der)).trim();
      if (v === "x2") ta.value = X2;
      if (v === "csr") ta.value = M.pem(await M.makeCsr({ subject: { CN: "shop.bakery.example" }, key: W.lk, san: ["shop.bakery.example"] }), "CERTIFICATE REQUEST").trim();
      if (v === "old") ta.value = M.pem((await M.makeCert({ subject: { O: "Penny's Cellar", CN: "printer" }, key: W.lk, from: Date.UTC(2014, 4, 1), days: 3650 })).der).trim();
      if (v === "own") ta.value = "";
      await read(); if (v === "own") ta.focus({ preventScroll: true });
    });
    U.pills($(".p", el), [["leaf", "🪪 The bakery"], ["chain", "🔗 A whole chain"], ["x2", "🌍 A real root (ISRG Root X2)"], ["csr", "📝 An application"], ["old", "🖨️ The printer in the cellar"], ["own", "✏️ My own…"]], { on: "leaf", change: set });
    ta.addEventListener("input", read);
    set("leaf");
  };

  /* ---------- byte explorer ---------- */
  L.der = (el) => {
    el.innerHTML = `<div class="cols"><div class="dtree" tabindex="-1"></div><div><div class="say" style="margin-top:0"></div><div class="bytes"></div></div></div>`;
    const tree = $(".dtree", el), by = $(".bytes", el), say = $(".say", el), rows = [];
    U.run(say, async () => {
      const W = await U.world(), b = W.leaf.der, dec = new TextDecoder();
      const LBL = { 0: "the whole certificate", 1: "TBS: the part that gets signed" };
      const hint = (n) => {
        if (n.num === 6 && n.cls === 0) { const o = M.oidOf(n); return (M.OID[o] || "") + " " + o; }
        if (n.cons) return `${n.children.length} inside`;
        if (n.cls === 0 && [12, 19, 22].includes(n.num)) return `“${dec.decode(n.value)}”`;
        if (n.cls === 0 && n.num === 23) return dec.decode(n.value);
        if (n.cls === 0 && n.num === 1) return n.value[0] ? "true" : "false";
        if (n.cls === 2 && (n.num === 2 || n.num === 6)) return `“${dec.decode(n.value)}”`;
        if (n.num === 2 && n.value.length < 4) return String([...n.value].reduce((a, x) => a * 256 + x, 0));
        return n.value.length + " bytes";
      };
      const walk = (n, d) => {
        rows.push({ n, d });
        if (n.children) n.children.forEach((c) => walk(c, d + 1));
        else if (n.num === 4 && n.cls === 0) { try { const c = M.parse(b, n.start + n.head, n.end); if (c.end === n.end) walk(c, d + 1); } catch (e) { /* plain bytes */ } }
      };
      walk(M.parse(b), 0);
      tree.innerHTML = rows.map((r, i) => `<button type="button" data-i="${i}" style="--d:${r.d}">${esc(r.n.name)} <small>${esc(hint(r.n)).slice(0, 60)}</small></button>`).join("");
      by.innerHTML = [...b].map((x) => `<i>${x.toString(16).padStart(2, "0")}</i>`).join(" ");
      const cells = $$("i", by);
      const pick = (i) => {
        const { n } = rows[i];
        $$("button", tree).forEach((x, k) => x.classList.toggle("on", k === i));
        cells.forEach((c, k) => { c.className = k < n.start || k >= n.end ? "" : k === n.start ? "tg" : k < n.start + n.head ? "ln" : "on"; });
        by.scrollTop = Math.max(0, cells[n.start].offsetTop - by.offsetTop - 30);
        say.innerHTML = `<b>${LBL[i] || esc(n.name)}</b><br>tag <code>${b[n.start].toString(16).padStart(2, "0")}</code> = ${esc(n.name)} · length <code>${n.end - n.start - n.head}</code> · ${esc(hint(n))}`;
      };
      tree.onclick = (e) => { const x = e.target.closest("button"); if (x) pick(+x.dataset.i); };
      pick(Math.max(0, rows.findIndex((r) => r.n.cls === 2 && r.n.num === 2 && !r.n.cons)));
      const on = $("button.on", tree); tree.scrollTop = Math.max(0, on.offsetTop - tree.offsetTop - 90);
    });
  };

  /* ---------- host names ---------- */
  L.match = (el) => {
    el.innerHTML = `<div class="p"></div><div class="cols"><div><label for="mt-n">Names on the certificate</label><input id="mt-n" type="text" spellcheck="false" autocapitalize="off" value="bakery.example, *.bakery.example"></div><div><label for="mt-h">Address in the browser</label><input id="mt-h" type="text" spellcheck="false" autocapitalize="off" value="shop.bakery.example"></div></div><div class="res"></div>`;
    const n = $("#mt-n", el), h = $("#mt-h", el), out = $(".res", el);
    const paint = () => {
      const host = h.value.trim().replace(/^https?:\/\//, "").replace(/[/:].*$/, ""), names = n.value.split(/[\s,]+/).filter(Boolean);
      if (!host || !names.length) { out.innerHTML = `<div class="say">Type at least one name and an address.</div>`; return; }
      const r = names.map((x) => ({ x, ...M.hostMatch(x, host) })), ok = r.some((x) => x.ok);
      out.innerHTML = `<ul class="chk">${r.map((x) => `<li class="${x.ok ? "ok" : "no"}"><span><code>${esc(x.x)}</code> ${esc(x.why)}</span></li>`).join("")}</ul><div class="say ${ok ? "good" : "bad"}">${ok ? `🐶 <b>${esc(host)}</b>: come in!` : `🐶 <b>${esc(host)}</b>: not on the list. One fitting name would have been enough.`}</div>`;
    };
    const P = { sub: ["*.bakery.example", "shop.bakery.example"], bare: ["*.bakery.example", "bakery.example"], two: ["*.bakery.example", "a.shop.bakery.example"], www: ["bakery.example", "www.bakery.example"], typo: ["bakkery.example", "bakery.example"], ip: ["192.0.2.7", "192.0.2.7"], tld: ["*.example", "bakery.example"] };
    U.pills($(".p", el), [["sub", "⭐ subdomain"], ["bare", "⭐ without anything"], ["two", "⭐ two levels"], ["www", "with and without www"], ["typo", "🦊 two k's"], ["ip", "🔢 IP address"], ["tld", "⭐ half a country"]], { change: (v) => { [n.value, h.value] = P[v]; paint(); } });
    [n, h].forEach((x) => x.addEventListener("input", paint)); paint();
  };

  /* ---------- permits ---------- */
  L.purpose = (el) => {
    const O = [["ca", "CA: <b>yes</b>"], ["p0", "path length 0"], ["kcs", "keyCertSign <small>(sign certificates)</small>"], ["ds", "digitalSignature <small>(prove who I am)</small>"], ["srv", "serverAuth"], ["cli", "clientAuth"], ["code", "codeSigning"], ["mail", "emailProtection"], ["san", "a DNS name in the SAN"]];
    const Q = [
      ["🐷 Penny's web shop", "“People should be able to visit <code>shop.bakery.example</code>.”", ["ds", "srv", "san"]],
      ["🦫 Izzy the second", "“I'm to sign server certificates for Rooty. But I shouldn't make any further bosses.”", ["ca", "p0", "kcs", "srv"]],
      ["🔥 The oven", "“I'm a program. I have to log in to the shop.”", ["ds", "cli"], ["san"]],
      ["💾 Penny's bread app", "“When people install it, they should see that it's from me.”", ["ds", "code"]],
      ["🐢 Baby Rooty", "“I'm a brand-new root. I'll sign CAs, and they'll sign CAs, and so on.”", ["ca", "kcs"]],
    ];
    let i = 0;
    const show = () => {
      const [who, say, need, may = []] = Q[i];
      el.innerHTML = `<p style="margin-top:0"><b style="font:1.35rem var(--f-hand)">${who}</b> <span class="muted">(${i + 1} of ${Q.length})</span><br>${say}</p><div class="opts2" style="grid-template-columns:repeat(auto-fit,minmax(200px,1fr))">${O.map(([v, t]) => `<label><input type="checkbox" value="${v}"><span>${t}</span></label>`).join("")}</div><div class="row"><button type="button" class="btn accent" data-a="ok">🖋️ Stamp it</button><button type="button" class="btn ghost" data-a="next">Next customer ▶</button></div><div class="res"></div>`;
      $("[data-a=next]", el).onclick = () => { i = (i + 1) % Q.length; show(); };
      $("[data-a=ok]", el).onclick = () => {
        const on = $$("input:checked", el).map((x) => x.value), nm = (v) => O.find((o) => o[0] === v)[1], miss = need.filter((v) => !on.includes(v)), much = on.filter((v) => !need.includes(v) && !may.includes(v));
        const danger = much.includes("ca") || much.includes("kcs");
        $(".res", el).innerHTML = !miss.length && !much.length ? `<div class="say good">✅ Exactly right: everything that's needed, and nothing more.</div>` : `<div class="say ${danger ? "bad" : "warn"}">${miss.length ? `<b>Missing:</b> ${miss.map(nm).join(", ")}. ` : ""}${much.length ? `<b>Too much:</b> ${much.map(nm).join(", ")}. ` : ""}${danger ? "<br>🦊 <i>“Oh, I may sign for others? How generous!”</i>" : ""}</div>`;
      };
    };
    show();
  };

  /* ---------- CSR ---------- */
  L.csr = (el) => {
    el.innerHTML = `<div class="cols"><div><label for="cs-n">Names I'd like</label><input id="cs-n" type="text" value="shop.bakery.example" spellcheck="false" autocapitalize="off">
      <div class="opts2"><label><input type="checkbox" value="ca"><span>🦊 “Please make me a <b>CA</b> too”</span></label><label><input type="checkbox" value="bank"><span>🦊 “…and put <code>bank.example</code> on it”</span></label><label><input type="checkbox" value="steal"><span>🦊 use somebody else's public key</span></label></div>
      <button type="button" class="btn accent">📮 Hand it in</button></div><div class="res"></div></div><div class="res2" style="margin-top:12px"></div>`;
    const out = $(".res", el), out2 = $(".res2", el);
    const go = () => U.run(out, async () => {
      const W = await U.world(), on = $$("input:checked", el).map((x) => x.value), mine = $("#cs-n", el).value.split(/[\s,]+/).filter(Boolean), key = await M.genKey();
      if (!mine.length) throw new Error("Write down at least one name.");
      const names = on.includes("bank") ? [...mine, "bank.example"] : mine;
      let der = await M.makeCsr({ subject: { CN: names[0] }, key, san: names, ca: on.includes("ca") ? true : undefined });
      if (on.includes("steal")) { const a = M.hex(key.spki), h = M.hex(der).replace(a, M.hex(W.fk.spki)); der = Uint8Array.from(h.match(/../g), (x) => parseInt(x, 16)); }
      const q = M.readCsr(der), pop = await M.verify(q.spki, q.sigAlg, q.sig, q.info), L2 = [];
      L2.push([pop ? "ok" : "no", pop ? "The form is signed with the key that's on it. So the applicant really has that key." : "The signature on the form doesn't fit the key on it. <b>The applicant doesn't have that private key!</b>"]);
      q.san.forEach((s) => { const own = /(^|\.)bakery\.example$/.test(s.v); L2.push([own ? "ok" : "no", own ? `<code>${esc(s.v)}</code>: domain proof passed.` : `<code>${esc(s.v)}</code>: couldn't prove that it's theirs.`]); });
      if (q.ext.some((e) => e.ca)) L2.push(["info", "“CA: yes” is on the wish list. I just ignore that. What's allowed is decided by <b>my</b> rules."]);
      const ok = L2.every((x) => x[0] !== "no");
      out.innerHTML = `<div class="cert" style="--c:var(--n-yellow)"><div class="c-top"><em>📝</em><span>Application</span></div><dl><dt>whose?</dt><dd><b>${esc(M.nameText(q.subject))}</b></dd><dt>names</dt><dd>${q.san.map((s) => `<span class="tagx">${esc(s.v)}</span>`).join("")}</dd><dt>key</dt><dd>${esc(q.key.text)}</dd><dt>more wishes</dt><dd>${q.ext.filter((e) => e.name !== "subjectAltName").map((e) => `${esc(e.name)}: ${esc(e.text)}`).join("<br>") || "none"}</dd></dl></div>`;
      out2.innerHTML = `<p><b>🦫 Izzy reads it:</b></p><ul class="chk">${L2.map(([c, t]) => `<li class="${c}"><span>${t}</span></li>`).join("")}</ul>` + (ok ? `<div class="say good">Stamped! Compare: only key and names were taken over. Everything else is from Izzy.</div>${U.card(await M.makeCert({ subject: { CN: names[0] }, spki: q.spki, issuer: W.IA, days: 45, ca: false, ku: ["digitalSignature"], eku: ["serverAuth"], san: names }))}` : `<div class="say bad">Refused. No certificate. One wrong point is enough for the whole application.</div>`);
    });
    $("button", el).onclick = go; go();
  };

  /* ---------- validator ---------- */
  L.validator = (el) => {
    el.innerHTML = `<p class="hand" style="margin:0 0 6px;font-size:1.1rem">Break something:</p><div class="p"></div><div class="row"><button type="button" class="btn ghost" data-a="fix">🧽 Repair everything</button></div><div class="res"></div>`;
    const out = $(".res", el); let no = 0;
    const B = [["miss", "🔗 forget the intermediate", 1], ["root", "📒 root not in the book", 1], ["byte", "✏️ change one byte", 1], ["old", "⏳ expired", 1], ["clock", "🕰️ clock set to 1970", 1], ["notca", "🪪 signer isn't a CA", 1], ["use", "✉️ for e-mail only", 1], ["host", "🏦 visit bank.example", 1], ["nc", "🚧 outside the fence", 1], ["rev", "🚫 cancelled", 1]];
    const paint = () => U.run(out, async () => {
      const my = ++no, W = await U.world(), on = pl.get(), has = (k) => on.has(k), now = Date.now();
      let int = W.int, IA = W.IA;
      if (has("notca") || has("nc")) { int = await M.makeCert({ subject: { O: "Stampville", CN: "Izzy Issuing CA 1" }, spki: W.ik.spki, issuer: W.RA, from: now - 200 * DAY, days: 1095, ca: !has("notca"), ...(has("notca") ? { ku: ["digitalSignature"] } : { pathLen: 0, ku: ["keyCertSign", "cRLSign"] }), permitted: has("nc") ? ["mill.example"] : undefined }); IA = M.authority(int, W.ik); }
      let leaf = await M.makeCert({ subject: { CN: "bakery.example" }, spki: W.lk.spki, issuer: IA, from: has("old") ? now - 60 * DAY : now - 3 * DAY, days: 45, ca: false, ku: ["digitalSignature"], eku: [has("use") ? "emailProtection" : "serverAuth"], san: ["bakery.example", "www.bakery.example"] });
      if (has("byte")) { const d = leaf.der.slice(), at = M.hex(d).indexOf(leaf.serial) / 2 + 5; d[at] ^= 1; leaf = M.readCert(d); }
      const crls = [M.readCrl(await M.makeCrl(IA, has("rev") ? [{ serial: leaf.serialBytes, when: now - 36e5, reason: "keyCompromise" }] : []))];
      const r = await M.validate(leaf, has("miss") ? [] : [int], has("root") ? [] : [W.root], { host: has("host") ? "bank.example" : "bakery.example", now: has("clock") ? 0 : now, crls });
      if (my !== no) return;
      const bad = r.steps.filter((s) => s.ok === false).length;
      out.innerHTML = `<div class="say ${r.ok ? "good" : "bad"}">${r.ok ? "🐶 <b>Welcome in!</b> All questions answered." : `🐶 <b>Stop!</b> ${bad === 1 ? "One question says" : bad + " questions say"} no.`}</div>${U.chk(r)}`;
    });
    const pl = U.pills($(".p", el), B, { multi: 1, change: paint });
    $("[data-a=fix]", el).onclick = () => { pl.set([]); paint(); };
    paint();
  };

  /* ---------- trust store ---------- */
  L.trust = (el) => {
    const R = [["rooty", "🐢 Rooty Root", "a public CA, audited every year"], ["oak", "🌳 Old Oak CA", "public, but its key is 17 years old"], ["corp", "🏢 Bakery internal root", "from your own company, added by the admin"], ["fox", "🦊 Free Airport Wi-Fi Root", "“please install for faster internet!”"]];
    const S = [["bakery.example", "rooty", "🐷 Penny's shop", 0], ["library.example", "oak", "📚 an old library", 0], ["wiki.bakery.internal", "corp", "📓 the company wiki", 0], ["bank.example", "rooty", "🏦 the real bank", 0], ["bank.example", "fox", "🦊 a copy of the bank", 1]];
    el.innerHTML = `<div class="cols"><div><p class="hand" style="margin:0 0 6px;font-size:1.15rem">📒 Your trust store</p><div class="opts2">${R.map(([id, n, d]) => `<label><input type="checkbox" value="${id}"${id === "rooty" || id === "oak" ? " checked" : ""}><span><b>${n}</b><br><small>${d}</small></span></label>`).join("")}</div></div><div><p class="hand" style="margin:0 0 6px;font-size:1.15rem">🚪 Who's at the door?</p><ul class="chk"></ul></div></div><div class="say"></div>`;
    const paint = () => {
      const on = $$("input:checked", el).map((x) => x.value), t = (id) => on.includes(id);
      $(".chk", el).innerHTML = S.map(([h, by, who, evil]) => `<li class="${t(by) ? (evil ? "no" : "ok") : "skip"}"><span><b>${who}</b> <code>${h}</code><br>${t(by) ? (evil ? "gets in! With a green lock!" : "gets in") : evil ? "stays outside, as it should" : "stays outside"}</span></li>`).join("");
      const s = $(".say", el);
      if (t("fox")) { s.className = "say bad"; s.innerHTML = "<b>Now the fox can be any website in the world</b>, your bank as well. A root isn't tied to one name: it can sign for <b>every</b> name. And you'd see no warning at all."; }
      else if (!t("rooty")) { s.className = "say warn"; s.innerHTML = "Without Rooty, a big part of the internet is closed for you. Throwing out a root always hurts somebody: that's why browsers do it step by step."; }
      else if (t("corp")) { s.className = "say good"; s.innerHTML = "The wiki works. But now your company could also sign for <code>bank.example</code>, unless its CA has <b>name constraints</b>."; }
      else if (t("oak")) { s.className = "say"; s.innerHTML = "Everything normal. The old oak will be thrown out soon, though: roots older than 15 years have to go. The library should look for a new CA."; }
      else { s.className = "say"; s.innerHTML = "The oak is gone, and so is the library, until it gets a certificate from somebody else. That's exactly what happens when a CA is thrown out."; }
    };
    el.onchange = paint; paint();
  };

  /* ---------- error doctor ---------- */
  L.doctor = (el) => {
    const pg = (url, code, text) => `<div class="errpage"><div class="url"><b>⚠️ Not secure</b> ${url}</div><h4>${text}</h4><p><code>${code}</code></p></div>`;
    const T = (s) => `<div class="mono">${s}</div>`;
    U.game(el, [
      { q: pg("https://bakery.example", "NET::ERR_CERT_DATE_INVALID", "Your connection is not private") + "<p>Since 9 o'clock this morning, for everybody. Yesterday it was fine.</p>", opts: ["Renew the certificate, and look at why the robot didn't", "Reinstall the browser", "Buy a longer key"], ok: 0, why: "It ran out. And the second half of the sentence is the important one: otherwise you'll be back here in 47 days." },
      { q: T("$ curl https://api.bakery.example\ncurl: (60) SSL certificate problem:\n<span class=\"r\">unable to get local issuer certificate</span>") + "<p>In Chrome the same address works.</p>", opts: ["Use <code>curl -k</code>", "Install the full chain on the server", "Turn curl off and on again"], ok: 1, why: "The intermediate is missing. Chrome already knew it from somewhere else." },
      { q: pg("https://www.bakery.example", "NET::ERR_CERT_COMMON_NAME_INVALID", "Your connection is not private") + "<p>Without <code>www</code> it works.</p>", opts: ["A certificate with both names", "Delete the DNS entry", "Wait for an hour"], ok: 0, why: "<code>bakery.example</code> and <code>www.bakery.example</code> are two names. Put both in the SAN." },
      { q: "<p>📺 A smart TV that spent two years in the cellar says <b>“no secure connection”</b> for every single app. The phone next to it is fine.</p>", opts: ["All the apps have expired", "Set the TV's clock, then update it", "The Wi-Fi is broken"], ok: 1, why: "Wrong clock: everything's “not yet valid” or “expired”. And after two years it may also lack new roots." },
      { q: T("$ curl https://shop.bakery.internal:8080\ncurl: (35) <span class=\"r\">wrong version number</span>"), opts: ["There's plain HTTP on that port, no TLS at all", "The certificate is too new", "OpenSSL is out of date"], ok: 0, why: "The program expected a TLS greeting, and got “HTTP/1.1 400”. Wrong port or wrong address." },
      { q: T("$ docker run bakery/orders\nx509: <span class=\"r\">certificate signed by unknown authority</span>") + "<p>On the laptop the same program works with the same address, a normal public website.</p>", opts: ["Switch the check off in the program", "Install <code>ca-certificates</code> in the image", "Copy the website's certificate into the code"], ok: 1, why: "The container has no trust store. The laptop does." },
      { q: pg("https://pay.bakery.example", "NET::ERR_CERT_REVOKED", "Your connection is not private") + "<p>The date is still good for weeks.</p>", opts: ["Set the clock back", "Find out why it was cancelled, then a new key and a new certificate", "Ignore it, it'll go away"], ok: 1, why: "Somebody cancelled it on purpose: you, a colleague, or the CA. Read your e-mails from the CA!" },
    ], { word: "Patient", perfect: "All cured! Doctor Certificate, M.D. 🩺🏆" });
  };

  /* ---------- revocation ---------- */
  L.revoke = (el) => {
    const W = { none: ["nobody looks", [40, 40], "That's how many programs in company networks work.", "The sites you visit stay your secret."], crl: ["📜 fetch the list", [2, 40], "The list is fetched once a day. Blocked? Then most programs shrug and carry on.", "The CA sees that you're there, but not where you go."], ocsp: ["☎️ ask (OCSP, soft fail)", [4, 40], "Answers stay good for several days. No answer = “it'll be fine”.", "👀 The CA gets to know every site you visit."], push: ["🎁 lists sent by the browser maker", [1, 1], "They come with browser updates, over any network, hours apart. Faker can't hold them up for long.", "Nobody is asked anything."], short: ["🥛 certificate lives 6 days", [3, 3], "On average half the life is left when it's stolen. No list needed, nothing to block.", "Nobody is asked anything."] };
    el.innerHTML = `<p style="margin-top:0">Penny's key is stolen today, and she cancels the certificate at once. It would still be valid for <b>40 days</b>. How long can Faker use it?</p><div class="p1"></div><div class="p2"></div><div class="tl" aria-hidden="true">${"<i></i>".repeat(40)}</div><div class="res"></div>`;
    const paint = () => {
      const [n, d, why, priv] = W[a.get()], bl = b.get() === "yes", k = d[bl ? 1 : 0];
      $$(".tl i", el).forEach((x, i) => x.style.setProperty("--c", i < k ? "var(--n-red)" : "var(--n-green)"));
      $(".res", el).innerHTML = `<div class="say ${k > 10 ? "bad" : k > 2 ? "warn" : "good"}"><b>About ${k} ${k === 1 ? "day" : "days"}.</b> ${why}</div><p class="muted">🕵️ Privacy: ${priv} (The numbers are rough. They show the principle.)</p>`;
    };
    const a = U.pills($(".p1", el), Object.entries(W).map(([k, v]) => [k, v[0]]), { on: "none", change: paint });
    const b = U.pills($(".p2", el), [["no", "🦊 Faker does nothing"], ["yes", "🦊 Faker blocks the questions", 1]], { on: "no", change: paint });
    paint();
  };

  /* ---------- Merkle log ---------- */
  L.ct = (el) => {
    const NAMES = ["bakery.example", "bank.example", "library.example", "mill.example", "school.example", "shop.bakery.example", "zoo.example", "museum.example"];
    let log = NAMES.slice(0, 5), sel = 1, noted = null, cheat = -1;
    el.innerHTML = `<div class="row"><button type="button" class="btn accent" data-a="add">➕ Add one</button><button type="button" class="btn ghost" data-a="note">📝 Note down the top</button><button type="button" class="btn red" data-a="cheat">🦊 Secretly change an old one</button><button type="button" class="btn ghost" data-a="reset">↺</button></div><div class="g" style="overflow-x:auto"></div><div class="res"></div>`;
    const g = $(".g", el), out = $(".res", el); let no = 0;
    const paint = () => U.run(out, async () => {
      const my = ++no, shown = log.map((n, i) => (i === cheat ? "bank.example (Faker)" : n)), h = await Promise.all(shown.map((n) => M.leafHash(M.utf8(n)))), root = await M.treeHash(h), pr = await M.proof(h, sel), up = await M.climb(h[sel], pr);
      const N = log.length, cw = 104, Wd = Math.max(N * cw, 420), nodes = [], edges = [];
      const lay = async (a, b) => { // positions of every node of the tree over [a, b)
        if (b - a === 1) { const n = { x: (a + 0.5) * (Wd / N), lv: 0, a, b, h: h[a] }; nodes.push(n); return n; }
        let k = 1; while (k * 2 < b - a) k *= 2;
        const l = await lay(a, a + k), r = await lay(a + k, b), n = { x: (l.x + r.x) / 2, lv: Math.max(l.lv, r.lv) + 1, a, b, h: await M.nodeHash(l.h, r.h) };
        nodes.push(n); edges.push([n, l], [n, r]); return n;
      };
      const top = await lay(0, N); if (my !== no) return;
      const H = top.lv * 58 + 96, y = (n) => H - 62 - n.lv * 58, isP = (n) => pr.some((p) => p.span[0] === n.a && p.span[1] === n.b), onPath = (n) => n.a <= sel && sel < n.b;
      g.innerHTML = `<svg viewBox="0 0 ${Wd} ${H}" style="min-width:${Math.min(Wd, 640)}px" role="img" aria-label="Merkle tree">${edges.map(([p, c]) => `<line x1="${p.x}" y1="${y(p)}" x2="${c.x}" y2="${y(c)}" stroke="var(--ink)" stroke-width="${onPath(c) ? 4 : 1.8}"/>`).join("")}${nodes.map((n) => { const f = n.lv === 0 && n.a === cheat ? "var(--n-red)" : isP(n) ? "var(--n-green)" : onPath(n) ? "var(--n-yellow)" : "var(--card)", p = isP(n) || onPath(n) || (n.lv === 0 && n.a === cheat); return `<g${n.lv ? "" : ` data-i="${n.a}" style="cursor:pointer"`}><rect x="${n.x - 40}" y="${y(n) - 15}" width="80" height="30" rx="9" fill="${f}" stroke="var(--ink)" stroke-width="2.5"/><text x="${n.x}" y="${y(n) + 5}" text-anchor="middle" font-size="15"${p ? ' class="n"' : ""} font-family="var(--f-code)">${M.hex(n.h).slice(0, 6)}</text>${n.lv ? "" : `<text x="${n.x}" y="${y(n) + 34}" text-anchor="middle" font-size="13.5">${shown[n.a].replace(".example", "").slice(0, 14)}</text><text x="${n.x}" y="${y(n) + 50}" text-anchor="middle" font-size="12" opacity=".7">#${n.a}</text>`}</g>`; }).join("")}</svg>`;
      const rh = M.hex(root);
      out.innerHTML = `<div class="mono"><b>the top (root hash)</b>\n${rh}${noted ? `\n<b>what I noted down</b> (${noted.n} entries)\n${noted.h}` : ""}</div>` + (noted && cheat >= 0 && noted.n === N ? `<div class="say bad">🚨 <b>Same number of entries, different top!</b> Somebody has changed the past. Everyone who noted down the top can see it.</div>` : `<div class="say">${noted && noted.n !== N ? "New entries may be added, so the top changes. A real log can prove that the old tree is still inside the new one. " : ""}<b>Proof for #${sel} (${esc(shown[sel])}):</b> with only <b>${pr.length}</b> green fingerprints you can calculate the top yourself. ${M.hex(up) === rh ? "✅ It fits." : "❌"} With a billion entries you'd need about 30.</div>`) + `<p class="muted">Tap a leaf at the bottom to see its proof.</p>`;
    });
    g.onclick = (e) => { const n = e.target.closest("[data-i]"); if (n) { sel = +n.dataset.i; paint(); } };
    el.addEventListener("click", (e) => {
      const a = e.target.dataset && e.target.dataset.a; if (!a) return;
      if (a === "add") { if (log.length < 8) log.push(NAMES[log.length]); cheat = -1; }
      if (a === "reset") { log = NAMES.slice(0, 5); sel = 1; noted = null; cheat = -1; }
      if (a === "cheat") { cheat = cheat < 0 ? 1 : -1; }
      if (a === "note") { U.run(out, async () => { const sh = log.map((n, i) => (i === cheat ? "bank.example (Faker)" : n)); noted = { n: log.length, h: M.hex(await M.treeHash(await Promise.all(sh.map((n) => M.leafHash(M.utf8(n)))))) }; await paint(); }); return; }
      if (a === "cheat" && cheat >= 0 && !noted) { // a guard who noted nothing can't notice anything: note it for the reader
        U.run(out, async () => { noted = { n: log.length, h: M.hex(await M.treeHash(await Promise.all(log.map((n) => M.leafHash(M.utf8(n)))))) }; await paint(); }); return;
      }
      paint();
    });
    paint();
  };

  /* ---------- domain proof ---------- */
  L.proof = (el) => U.game(el, [
    { q: "<p>🐷 One small web server, port 80 is open. One name: <code>bakery.example</code>.</p>", ok: 0, why: "The simplest way. Caddy and Certbot do it by themselves." },
    { q: "<p>⭐ Every customer gets a subdomain. You want <code>*.bakery.example</code>.</p>", ok: 1, why: "Stars need DNS. (The persistent DNS record could do it as well, where a CA offers it.)" },
    { q: "<p>🏠 <code>wiki.int.bakery.example</code> can only be reached inside the company. Your DNS has an API.</p>", ok: 1, why: "The CA never visits the server, only the DNS." },
    { q: "<p>🚧 Port 80 is closed, and will stay closed. You run a big load balancer on port 443 that you program yourself.</p>", ok: 2, why: "That's what it was made for. A special answer inside the TLS greeting." },
    { q: "<p>🔐 The security people say: “No robot gets write access to our DNS. Never.” Your CA offers everything there is.</p>", ok: 3, why: "One record, written once by a person. It names the CA and your account." },
    { q: "<p>🖥️🖥️🖥️ Three web servers behind one address. Any of them might answer. No load balancer tricks, but a DNS with an API.</p>", ok: 1, why: "With http-01 the file would have to be on all three at once. DNS is simpler." },
  ], { word: "Situation", keep: 1, opts: ["📄 http-01", "🌐 dns-01", "🔌 tls-alpn-01", "📌 dns-persist-01"], perfect: "You'd make a fine ACME robot! 🤖🏆" });

  /* ---------- MPIC ---------- */
  L.mpic = (el) => {
    const P = [["🗼 Tokyo", 4], ["🥨 Frankfurt", 1], ["🗽 New York", 2], ["🦁 Singapore", 4], ["🌴 São Paulo", 3], ["🦘 Sydney", 4], ["🌉 Oregon", 3], ["🦒 Johannesburg", 4]];
    el.innerHTML = `<div class="cols"><div><label>How far does Faker's false route reach?</label><div class="p"></div></div><div><label for="mp-n">Remote viewpoints: <b class="n">1</b></label><input id="mp-n" type="range" min="0" max="8" value="0"></div></div><div class="kv v" style="grid-template-columns:repeat(auto-fit,minmax(112px,1fr))"></div><div class="res"></div>`;
    const R = $("#mp-n", el);
    const paint = () => {
      const n = +R.value, reach = +pl.get(), v = [["🦫 the CA itself", 0], ...P.slice(0, n)], fooled = v.map(([, d]) => d <= reach), far = fooled.slice(1), see = far.filter((x) => !x).length, may = n >= 6 ? 2 : n >= 2 ? 1 : 0, gets = fooled[0] && see <= may;
      $(".n", el).textContent = n;
      $(".v", el).innerHTML = v.map(([c], i) => `<div style="--c:${fooled[i] ? "var(--n-red)" : "var(--n-green)"}"><span>${c}</span><b style="font-size:1.3rem">${fooled[i] ? "🦊" : "🐷"}</b><span>${fooled[i] ? "sees Faker's flag" : "sees Penny's house"}</span></div>`).join("");
      $(".res", el).innerHTML = `<div class="say ${gets ? "bad" : "good"}">${gets ? `<b>Faker gets a certificate for bakery.example!</b> ${n === 0 ? "Nobody looked from anywhere else. That's how it was for everyone until a few years ago." : `${see} of ${n} noticed something, but ${may === 0 ? "that's too few viewpoints" : "up to " + may + " may disagree"}.`}` : `<b>Refused.</b> ${see} of ${n} remote viewpoints see something different, and at most ${may} may. Faker would have to bend nearly the whole internet.`}</div><p class="muted">${n < 5 ? `Not allowed any more: since 15 December 2026 at least 5 remote viewpoints are required.` : "Enough for today's rules."}</p>`;
    };
    const pl = U.pills($(".p", el), [["0", "near the CA"], ["1", "+ Europe"], ["3", "+ America"], ["4", "the whole world", 1]], { on: "0", change: paint });
    R.addEventListener("input", paint); paint();
  };

  /* ---------- lifetimes ---------- */
  L.life = (el) => {
    el.innerHTML = `<div class="cols"><div><label for="lf-n">Certificates: <b class="a"></b></label><input id="lf-n" type="range" min="1" max="300" value="25"></div><div><label for="lf-m">Minutes by hand, for each one: <b class="b"></b></label><input id="lf-m" type="range" min="5" max="120" step="5" value="45"></div></div><div class="res"></div>`;
    const n = $("#lf-n", el), m = $("#lf-m", el);
    const paint = () => {
      const N = +n.value, Mi = +m.value; $(".a", el).textContent = N; $(".b", el).textContent = Mi;
      const rows = [["398 days (until March 2026)", 398, "var(--green)"], ["200 days (now)", 200, "var(--yellow)"], ["100 days (March 2027)", 100, "var(--orange)"], ["47 days (March 2029)", 47, "var(--red)"]].map(([l, d, c]) => { const ch = N * (365 / (d * 2 / 3)); return { l, c, ch, h: ch * Mi / 60 }; });
      const max = rows[3].h, hf = (h) => (h >= 160 ? (h / 160).toFixed(1) + " months of work" : h >= 10 ? Math.round(h) + " hours" : h.toFixed(1) + " hours");
      $(".res", el).innerHTML = `${PK.bars([...rows.map((r) => ({ label: r.l, v: Math.max(3, (r.h / max) * 100), text: "", c: r.c })), { label: "🤖 with a robot", v: 1.5, text: "", c: "var(--accent)" }])}<div class="kv">${rows.map((r) => `<div><b>${Math.round(r.ch)}×</b><span>${r.l.split(" (")[0]}: ${hf(r.h)} a year</span></div>`).join("")}</div><div class="say ${max > 80 ? "bad" : "warn"}">From 2029 somebody changes a certificate <b>${Math.round(rows[3].ch)} times a year</b>${rows[3].ch > 365 ? `, that's ${(rows[3].ch / 365).toFixed(1)} a day, weekends included` : ""}. And every single time is a chance to forget one. A robot does it in seconds, at 3 a.m., without complaining.</div><p class="muted">Counted with renewal at two thirds of the lifetime.</p>`;
      $$(".bars", el).forEach((b) => b.classList.add("in"));
    };
    [n, m].forEach((x) => x.addEventListener("input", paint)); paint();
  };

  /* ---------- CAA ---------- */
  L.caa = (el) => {
    el.innerHTML = `<label for="ca-z">DNS records</label><textarea id="ca-z" class="sq" spellcheck="false">bakery.example       CAA 0 issue "letsencrypt.org; accounturi=https://le/acct/123"
bakery.example       CAA 0 issuewild ";"
shop.bakery.example  CAA 0 issue "pki.goog"</textarea>
      <div class="cols c3"><div><label for="ca-h">Certificate for</label><input id="ca-h" type="text" spellcheck="false" autocapitalize="off" value="www.bakery.example"></div><div><label for="ca-c">Which CA is asked?</label><select id="ca-c"><option>letsencrypt.org</option><option>pki.goog</option><option>digicert.com</option></select></div><div><label for="ca-a">By which account?</label><select id="ca-a"><option value="123">Penny (123)</option><option value="666">Faker (666)</option></select></div></div><div class="res"></div>`;
    const z = $("#ca-z", el), h = $("#ca-h", el), c = $("#ca-c", el), a = $("#ca-a", el), out = $(".res", el);
    const paint = () => {
      const recs = [], bad = [];
      z.value.split("\n").forEach((l) => { if (!l.trim() || /^\s*[;#]/.test(l)) return; const m = l.match(/^\s*(\S+?)\.?\s+(?:\d+\s+)?(?:IN\s+)?CAA\s+(\d+)\s+(\w+)\s+"([^"]*)"\s*$/i); m ? recs.push({ n: m[1].toLowerCase(), tag: m[3].toLowerCase(), v: m[4] }) : bad.push(l.trim()); });
      const full = h.value.trim().toLowerCase().replace(/\.$/, ""), wild = full.startsWith("*."), parts = full.replace(/^\*\./, "").split(".").filter(Boolean), steps = [];
      if (parts.length < 2) { out.innerHTML = `<div class="say">Type a whole name, such as www.bakery.example.</div>`; return; }
      let set = null, at = "";
      for (let i = 0; i < parts.length; i++) { const n = parts.slice(i).join("."), r = recs.filter((x) => x.n === n); if (r.length) { set = r; at = n; steps.push(["ok", `<code>${esc(n)}</code>: here's a note! I stop climbing.`]); break; } steps.push(["info", `<code>${esc(n)}</code>: nothing here. One step up…`]); }
      let ok = true, why;
      if (!set) why = "No note anywhere. Then every public CA may.";
      else {
        let use = wild && set.some((x) => x.tag === "issuewild") ? "issuewild" : "issue"; const rs = set.filter((x) => x.tag === use);
        if (!rs.length) why = `The note says nothing about <code>${use}</code>. Then every CA may.`;
        else {
          const P = rs.map((x) => { const [d, ...p] = x.v.split(";").map((s) => s.trim()); return { d: d.toLowerCase(), p: Object.fromEntries(p.filter(Boolean).map((s) => s.split("=").map((q) => q.trim()))) }; }), mine = P.filter((x) => x.d === c.value);
          const fit = mine.find((x) => !x.p.accounturi || x.p.accounturi.endsWith("/" + a.value));
          ok = !!fit; why = ok ? `<code>${use}</code> names ${c.value}${fit.p.accounturi ? ", and the account fits" : ""}.` : mine.length ? `${c.value} is named, but only for another <b>account</b>.` : P.every((x) => !x.d) ? `<code>${use} ";"</code> means: <b>nobody</b>.` : `<code>${use}</code> at ${esc(at)} only names ${P.map((x) => esc(x.d || "nobody")).join(", ")}.`;
        }
      }
      out.innerHTML = `${bad.length ? `<div class="say warn">I don't understand this line: <code>${esc(bad[0])}</code></div>` : ""}<ul class="chk">${steps.map(([k, t]) => `<li class="${k}"><span>${t}</span></li>`).join("")}</ul><div class="say ${ok ? "good" : "bad"}">${ok ? "🖋️ <b>May issue.</b>" : "🛑 <b>May not issue.</b>"} ${why}</div>`;
    };
    [z, h, c, a].forEach((x) => x.addEventListener("input", paint)); paint();
  };
})();
