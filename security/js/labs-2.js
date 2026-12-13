/* =========================================================
   Hands-on labs 2: for the chapters in ch-more.js. Same rules as labs.js:
   SK.labs.<id> = (el) => { … }; everything stays in the page.
   ========================================================= */
(function () {
  const L = SK.labs, esc = SK.esc, $ = (s, r) => r.querySelector(s), $$ = (s, r) => Array.from(r.querySelectorAll(s));
  const say = (el, html, cls = "") => { el.classList.remove("good", "bad", "warn"); el.classList.add("say"); if (cls) el.classList.add(cls); el.innerHTML = html; };
  const on = (el, ev, f) => el.addEventListener(ev, f);
  const H = (s) => Crypt.hex(Crypt.sha256(s));

  /* hide text in the lowest bit of every blue value */
  L.stego = (el) => {
    const W = 64, Hh = 40, MAX = 60;
    el.innerHTML = `<label>Your secret (up to ${MAX} letters)</label><input type="text" class="t" maxlength="${MAX}" value="Cookies at midnight" spellcheck="false" autocomplete="off"><div class="cols c3" style="margin-top:10px"><div class="pix"><canvas class="a" width="${W}" height="${Hh}"></canvas>the original</div><div class="pix"><canvas class="b" width="${W}" height="${Hh}"></canvas>with your secret inside</div><div class="pix"><canvas class="c" width="${W}" height="${Hh}"></canvas>only the last blue bit</div></div><div class="row" style="margin-top:10px"><button type="button" class="btn green rd">🔍 Read the secret from the picture</button><button type="button" class="btn orange jp">🗜️ Save as JPEG, then read</button></div><div class="verdict"></div>`;
    const px = new Uint8ClampedArray(W * Hh * 4);
    for (let y = 0; y < Hh; y++) for (let x = 0; x < W; x++) {
      const i = (y * W + x) * 4, sun = Math.hypot(x - 47, y - 11) < 6, hill = y > 27 + 4 * Math.sin(x / 7), mtn = y > 12 + Math.abs(x - 20) * 0.7, n = (x * 7 + y * 13) % 5;
      const c = sun ? [255, 208, 70] : hill ? [70 + n * 4, 170 - y + n * 5, 84] : mtn ? [118 + n * 3, 104, 178 + n * 3] : [255 - y * 3, 170 + y, 150 + y * 3];
      px[i] = c[0]; px[i + 1] = c[1]; px[i + 2] = c[2]; px[i + 3] = 255;
    }
    const put = (s, d) => $(s, el).getContext("2d").putImageData(new ImageData(new Uint8ClampedArray(d), W, Hh), 0, 0);
    const enc = (txt) => { const b = new TextEncoder().encode(txt).slice(0, 255), all = [b.length, ...b], d = new Uint8ClampedArray(px); all.forEach((v, k) => { for (let j = 0; j < 8; j++) { const i = (k * 8 + j) * 4 + 2; d[i] = (d[i] & 254) | ((v >> (7 - j)) & 1); } }); return { d, n: all.length * 8 }; };
    const dec = (d) => { const byte = (k) => { let v = 0; for (let j = 0; j < 8; j++) v = (v << 1) | (d[(k * 8 + j) * 4 + 2] & 1); return v; }; const n = Math.min(byte(0), 255); return new TextDecoder().decode(Uint8Array.from({ length: Math.min(n, (W * Hh) / 8 - 1) }, (_, k) => byte(k + 1))); };
    let cur; const out = $(".verdict", el);
    const up = () => { cur = enc($(".t", el).value); put(".a", px); put(".b", cur.d); const v = new Uint8ClampedArray(W * Hh * 4); for (let i = 0; i < W * Hh; i++) { const b = cur.d[i * 4 + 2] & 1; v[i * 4] = b ? 255 : 30; v[i * 4 + 1] = b ? 210 : 36; v[i * 4 + 2] = b ? 31 : 80; v[i * 4 + 3] = 255; } put(".c", v); let ch = 0; for (let i = 0; i < px.length; i++) if (px[i] !== cur.d[i]) ch++; say(out, `Your message uses <b>${cur.n}</b> pixels; <b>${ch}</b> of them changed, each by 1 step out of 255. Compare the first two pictures: can you tell?`); };
    on($(".t", el), "input", up);
    on($(".rd", el), "click", () => say(out, `🔍 From the pixels alone: <b>${esc(dec(cur.d))}</b>. It was never encrypted, only hidden! Whoever knows the trick reads along.`, "good"));
    on($(".jp", el), "click", () => { const im = new Image(); im.onload = () => { const c = document.createElement("canvas"); c.width = W; c.height = Hh; const g = c.getContext("2d"); g.drawImage(im, 0, 0); const t = dec(g.getImageData(0, 0, W, Hh).data).replace(/[^\x20-\x7e]/g, "▒"); say(out, `🗜️ After JPEG: <b>${esc(t.slice(0, 40)) || "(nothing)"}</b>. JPEG rounds away exactly the tiny details we hid things in. Tougher watermarks spread themselves over the whole picture instead.`, "bad"); }; im.src = $(".b", el).toDataURL("image/jpeg", 0.8); });
    up();
  };

  /* proof of work with real SHA-256 */
  L.mine = (el) => {
    el.innerHTML = `<label>What's written on the page?</label><input type="text" class="t" value="Alice pays Bob 2 cookies" maxlength="80" spellcheck="false" autocomplete="off"><label style="margin-top:8px">How many zeros must the fingerprint start with? <b class="dv"></b></label><input type="range" class="d" min="1" max="4" value="3" aria-label="Difficulty"><div class="row"><button type="button" class="btn green go">⛏️ Start digging</button><button type="button" class="btn ghost one">Check the result (1 hash)</button></div><div class="mono"></div><div class="verdict"></div>`;
    const m = $(".mono", el), out = $(".verdict", el); let job = 0, found = null;
    const line = (n, h, z) => { m.innerHTML = `page + number: <b>${esc($(".t", el).value)} #${n}</b>\nfingerprint:   <span class="g">${h.slice(0, z)}</span>${h.slice(z, 40)}…`; };
    const idle = () => { job++; found = null; $(".dv", el).textContent = $(".d", el).value; line(0, H($(".t", el).value + " #0"), 0); say(out, "Find a number that makes the fingerprint start with zeros. There's no trick: you can only try, try, try."); };
    on($(".t", el), "input", idle); on($(".d", el), "input", idle);
    on($(".go", el), "click", () => {
      const my = ++job, z = +$(".d", el).value, goal = "0".repeat(z), t = $(".t", el).value, t0 = performance.now(); let n = 0;
      const step = () => { if (my !== job || !el.isConnected) return; const end = performance.now() + 14; let h = ""; while (performance.now() < end) { h = H(t + " #" + n); if (h.startsWith(goal)) { found = n; line(n, h, z); say(out, `🎉 Number <b>${n.toLocaleString("en")}</b> works, after ${(n + 1).toLocaleString("en")} tries and ${((performance.now() - t0) / 1000).toFixed(1)} s. On average it takes ${(16 ** z).toLocaleString("en")}. Every extra zero makes it <b>16 times</b> harder.`, "good"); return; } n++; } line(n, h || "…", 0); say(out, `⛏️ ${n.toLocaleString("en")} tries…`); requestAnimationFrame(step); };
      step();
    });
    on($(".one", el), "click", () => { if (found == null) return say(out, "Dig first, then check.", "warn"); const h = H($(".t", el).value + " #" + found); line(found, h, +$(".d", el).value); say(out, "✅ Checked with a <b>single</b> hash. Hard to make, easy to check: that's the whole idea of proof of work. Now change one letter of the page: all the digging was for nothing.", "good"); });
    idle();
  };

  /* biometric threshold */
  L.biothresh = (el) => {
    el.innerHTML = `<p>Every dot of the curves is one attempt. Move the line: everybody <b>right</b> of it gets in.</p><div class="scroll-x"><svg viewBox="0 0 600 200" style="width:100%;min-width:300px;display:block" role="img" aria-label="Two hills: strangers on the left, the owner on the right"></svg></div><label>How similar must it be? <b class="v"></b></label><input type="range" min="20" max="95" value="50" aria-label="Threshold"><div class="cols"><div class="bars"></div><div class="verdict"></div></div><div class="row"><button type="button" class="btn ghost" data-t="42">🧸 Toy that greets you</button><button type="button" class="btn ghost" data-t="62">📱 Phone</button><button type="button" class="btn ghost" data-t="78">🏦 Vault</button></div>`;
    const I = { m: 38, s: 9 }, G = { m: 76, s: 8 }, g = (x, d) => Math.exp(-((x - d.m) ** 2) / (2 * d.s * d.s)), cdf = (z) => { const t = 1 / (1 + 0.2316419 * Math.abs(z)), p = 0.39894228 * Math.exp(-z * z / 2) * t * (0.31938153 + t * (-0.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429)))); return z > 0 ? 1 - p : p; };
    const path = (d, a, b) => { let s = `M${a * 6} 180`; for (let x = a; x <= b; x++) s += `L${x * 6} ${180 - 150 * g(x, d)}`; return s + `L${b * 6} 180Z`; };
    const up = () => {
      const t = +$("input", el).value, fa = 1 - cdf((t - I.m) / I.s), fr = cdf((t - G.m) / G.s);
      $(".v", el).textContent = t + " %";
      $("svg", el).innerHTML = `<path d="${path(I, 0, 100)}" fill="var(--n-red)" opacity=".55"/><path d="${path(G, 0, 100)}" fill="var(--n-green)" opacity=".75"/><path d="${path(I, t, 100)}" fill="var(--red)"/><path d="${path(G, 0, t)}" fill="var(--orange)"/><path d="M0 180H600" stroke="var(--ink)" stroke-width="3"/><path d="M${t * 6} 8V180" stroke="var(--ink)" stroke-width="4" stroke-dasharray="8 6"/><text x="${I.m * 6}" y="22" text-anchor="middle" fill="var(--ink)" style="font:18px var(--f-hand)">🦝 strangers</text><text x="${G.m * 6}" y="22" text-anchor="middle" fill="var(--ink)" style="font:18px var(--f-hand)">🐻 Bob himself</text>`;
      const pc = (v) => (v < 0.0001 ? "< 0.01" : (v * 100).toFixed(v < 0.01 ? 2 : 1)) + " %";
      $(".bars", el).innerHTML = `<p style="margin:4px 0"><b style="color:var(--red)">■</b> Strangers let in: <b>${pc(fa)}</b></p><p style="margin:4px 0"><b style="color:var(--orange)">■</b> Bob locked out: <b>${pc(fr)}</b></p>`;
      say($(".verdict", el), fa > 0.05 ? "😬 Very polite to raccoons. Fine for a talking teddy, terrible for a bank." : fr > 0.35 ? "😤 No raccoon gets in. But Bob stands at his own door again and again. He'll switch it off." : "⚖️ A compromise. You can push one mistake down, but the other goes up. That's why a PIN always waits as plan B.", fa > 0.05 ? "bad" : fr > 0.35 ? "warn" : "good");
    };
    on($("input", el), "input", up); $$("[data-t]", el).forEach((b) => on(b, "click", () => { $("input", el).value = b.dataset.t; up(); })); up();
  };

  /* selective disclosure with salted hashes (the idea behind SD-JWT) */
  L.disclose = (el) => {
    const F = [["name", "Alice Rabbit"], ["birthdate", "2012-04-02"], ["street", "Burrow 7"], ["age_over_12", "true"], ["library_no", "48151"]];
    let salts = F.map(() => Crypt.b64u(Crypt.random(9))), cheat = false;
    const line = (i) => JSON.stringify([salts[i], F[i][0], F[i][1]]);
    el.innerHTML = `<div class="cols"><div><p class="hand">🐰 What does Alice want to show?</p>${F.map((f, i) => `<label style="display:flex;gap:8px;align-items:center;min-height:34px"><input type="checkbox" data-i="${i}"${i === 3 ? " checked" : ""}> ${f[0]}: <b>${f[1]}</b></label>`).join("")}<div class="row" style="margin-top:8px"><button type="button" class="btn pink ch">✏️ Cheat: change a value</button></div></div><div><p class="hand">🏛️ What the town hall signed: only fingerprints</p><div class="mono s"></div><p class="hand">🎬 What the cinema receives</p><div class="mono r"></div></div></div><div class="verdict"></div>`;
    const D = () => F.map((_, i) => Crypt.b64u(Crypt.sha256(line(i)))).map((d) => d.slice(0, 16));
    const up = () => {
      const digs = D(), show = $$("[data-i]", el).filter((c) => c.checked).map((c) => +c.dataset.i);
      $(".s", el).innerHTML = digs.map((d, i) => `<span class="${show.includes(i) ? "g" : ""}">${d}…</span>`).join("\n") + "\n✍️ signature: town hall";
      let bad = false;
      $(".r", el).innerHTML = show.length ? show.map((i, k) => { let l = line(i); if (cheat && k === 0) l = JSON.stringify([salts[i], F[i][0], i === 3 ? "age_over_99" : "Queen of Pawville"]); const d = Crypt.b64u(Crypt.sha256(l)).slice(0, 16), ok = digs.includes(d); bad = bad || !ok; return `<b>${esc(l)}</b>\n → fingerprint ${d}… <span class="${ok ? "g" : "r"}">${ok ? "✔ on the signed list" : "✘ not on the list!"}</span>`; }).join("\n\n") : "(nothing)";
      const hid = F.length - show.length;
      say($(".verdict", el), !show.length ? "Nothing shown, nothing proven." : bad ? "🛑 The changed line has a different fingerprint, and the town hall never signed that one. Ticket refused." : `✅ Proven with the town hall's word. The cinema can see that <b>${hid}</b> more line${hid === 1 ? " exists" : "s exist"}, but not what ${hid === 1 ? "it says" : "they say"}. The random salt stops it from guessing birthdays until one fits.`, bad ? "bad" : show.length ? "good" : "");
    };
    $$("[data-i]", el).forEach((c) => on(c, "change", () => { cheat = false; up(); })); on($(".ch", el), "click", () => { cheat = !cheat; $(".ch", el).textContent = cheat ? "↺ Be honest again" : "✏️ Cheat: change a value"; up(); }); up();
  };

  /* fixed code vs rolling code */
  L.rolling = (el) => {
    const K = Crypt.random(16), code = (n) => Crypt.hex(Crypt.hmac(K, "open " + n)).slice(0, 8);
    let roll = false, key = 100, car = 100, rec = null;
    el.innerHTML = `<div class="row"><button type="button" class="btn ghost md"></button></div><div class="row"><button type="button" class="btn green k">🔑 Bob presses the key</button><button type="button" class="btn ghost far">🔑 …out of range (pocket press)</button><button type="button" class="btn pink rp">🦝 Rocky replays his recording</button></div><div class="mono"></div><div class="verdict"></div>`;
    const m = $(".mono", el), out = $(".verdict", el), draw = () => { $(".md", el).textContent = roll ? "Now: 🎲 rolling code (tap to change)" : "Now: 📻 fixed code (tap to change)"; m.innerHTML = roll ? `key's counter: <b>${key}</b>\ncar's counter: <b>${car}</b>\nrecorded by Rocky: <span class="r">${rec ? rec.c + "  (#" + rec.n + ")" : "nothing yet"}</span>` : `the one and only code: <b>7F3A 91C0</b>\nrecorded by Rocky: <span class="r">${rec ? rec.c : "nothing yet"}</span>`; };
    const reset = () => { key = car = 100; rec = null; draw(); say(out, "Press the key and watch what travels through the air."); };
    const car_ = (c) => { for (let n = car + 1; n <= car + 16; n++) if (code(n) === c) { car = n; return n; } return 0; };
    on($(".md", el), "click", () => { roll = !roll; reset(); });
    on($(".k", el), "click", () => { if (!roll) { rec = { c: "7F3A 91C0" }; draw(); return say(out, "🚗 Beep! Open. Rocky's little radio wrote down the code.", "good"); } key++; const c = code(key), was = car, n = car_(c); rec = { c, n: key }; draw(); say(out, n ? `🚗 Beep! Code #${key} = <code>${c}</code> is fresh.${n - was > 1 ? ` The car jumped over ${n - was - 1} press${n - was > 2 ? "es" : ""} it never heard.` : ""} It will never take it again.` : "🚗 Too many pocket presses: key and car lost each other. (Real keys have a trick to get back in step.)", n ? "good" : "warn"); });
    on($(".far", el), "click", () => { if (!roll) return say(out, "With a fixed code nothing changes. It's the same number every time, anyway."); key++; draw(); say(out, `The key counted on to #${key}, but the car heard nothing. It looks up to 16 numbers ahead, so that's fine.`); });
    on($(".rp", el), "click", () => { if (!rec) return say(out, "🦝 Nothing recorded yet. Let Bob press his key.", "warn"); if (!roll) return say(out, "😱 Beep! Open. The car can't tell a recording from the key. Old garage doors still work like this.", "bad"); const n = car_(rec.c); draw(); say(out, n ? "😱 That code was never used!" : `🛡️ #${rec.n} is old news: the car is already at #${car}. <b>A recording is worthless.</b> (But remember the relay attack: there the code is fresh, only the distance is a lie.)`, n ? "bad" : "good"); });
    reset();
  };

  /* attack graph: cut the climb */
  L.graph = (el) => {
    const N = { a: ["💻 Erin", 60, 130], b: ["💻 Tom", 210, 50], c: ["🖨️ print", 210, 210], d: ["🧑‍🔧 helpdesk", 370, 130], e: ["🗄️ backup", 370, 240], f: ["👑 crown", 540, 130] };
    /* from, to, why it works, fix that cuts it, label x, y, anchor */
    const E = [["a", "b", "same admin password", "laps", 130, 84, "end"], ["a", "c", "old software", "patch", 124, 188, "end"], ["b", "d", "helpdesk logged in here", "tier", 298, 82, "start"], ["c", "e", "weak robot password", "gmsa", 288, 278, "middle"], ["d", "f", "may manage it", "tier", 456, 103, "middle"], ["e", "f", "may read everything", "backup", 468, 204, "start"], ["c", "b", "same admin password", "laps", 218, 174, "start"]];
    const FX = [["laps", "🔑 Own admin password per laptop"], ["patch", "🩹 Update the print server"], ["tier", "🧱 Admins only on admin machines"], ["gmsa", "🤖 120-character robot passwords"], ["backup", "💾 Put the backup server on the crown's level"], ["train", "🎓 One more phishing training"], ["siem", "📺 A bigger dashboard"]];
    const sel = new Set();
    el.innerHTML = `<p>Olive has money for <b>two</b> fixes. Find a pair that cuts <b>every</b> way from Erin's laptop to the crown.</p><p class="muted hand narrow-only">👉 swipe the map: the crown is on the right</p><div class="scroll-x"><svg viewBox="0 0 600 290" style="width:100%;min-width:520px;display:block" role="img" aria-label="Map of ways from a laptop to the most important server"></svg></div><div class="row">${FX.map((f) => `<button type="button" class="btn ghost" data-f="${f[0]}" aria-pressed="false">${f[1]}</button>`).join("")}</div><div class="verdict"></div>`;
    const reach = () => { const seen = { a: null }, q = ["a"]; while (q.length) { const n = q.shift(); E.forEach(([u, v, , f]) => { if (u === n && !sel.has(f) && !(v in seen)) { seen[v] = n; q.push(v); } }); } return seen; };
    const up = () => {
      const seen = reach(), way = new Set(); if ("f" in seen) for (let n = "f"; seen[n]; n = seen[n]) way.add(seen[n] + n);
      $("svg", el).innerHTML = E.map(([u, v, t, f, lx, ly, an]) => { const [, x1, y1] = N[u], [, x2, y2] = N[v], cut = sel.has(f), w = way.has(u + v); return `<path d="M${x1} ${y1}L${x2} ${y2}" stroke="${cut ? "var(--green)" : w ? "var(--red)" : "var(--ink)"}" stroke-width="${w ? 6 : 3}" ${cut ? 'stroke-dasharray="4 10"' : ""} opacity="${cut ? 0.5 : 1}"/><text x="${lx}" y="${ly}" text-anchor="${an}" fill="var(--ink)" style="font:14px var(--f-hand)">${cut ? "✂️ cut" : t}</text>`; }).join("") + Object.entries(N).map(([k, [t, x, y]]) => `<rect x="${x - 52}" y="${y - 19}" width="104" height="38" rx="12" fill="${k in seen ? "var(--n-red)" : "var(--n-green)"}" stroke="var(--ink)" stroke-width="3"/><text x="${x}" y="${y + 6}" text-anchor="middle" fill="#24202e" style="font:700 16px var(--f-hand)">${t}</text>`).join("");
      $$("[data-f]", el).forEach((b) => { const o = sel.has(b.dataset.f); b.setAttribute("aria-pressed", o); b.style.background = o ? "var(--n-green)" : ""; b.style.color = o ? "#24202e" : ""; });
      const lost = "f" in seen, n = Object.keys(seen).length;
      say($(".verdict", el), lost ? `🦝 Red = he can get there. The crown is reachable in ${way.size} steps.${sel.size === 2 ? " These two fixes left a way open. Swap one!" : ""}` : `🎉 No way to the crown! He still holds ${n} machine${n > 1 ? "s" : ""}, but that's a bad day, not the end of the company. There are more pairs that work. Look where the paths <b>meet</b>: that's where one fix counts double.`, lost ? (sel.size === 2 ? "warn" : "bad") : "good");
      if (!lost && sel.size) SK.confetti(30);
    };
    $$("[data-f]", el).forEach((b) => on(b, "click", () => { const f = b.dataset.f; if (sel.has(f)) sel.delete(f); else if (sel.size < 2) sel.add(f); else return say($(".verdict", el), "💰 Only two! Take one back first.", "warn"); up(); })); up();
  };

  /* token bucket */
  L.bucket = (el) => {
    el.innerHTML = `<p>Every visitor has a <b>bucket of coins</b>. Each request costs one. The bucket refills slowly. Empty? Please wait (<code>429 Too Many Requests</code>).</p><div class="cols"><div><label>Bucket size: <b class="cv"></b></label><input type="range" class="c" min="1" max="20" value="8" aria-label="Bucket size"></div><div><label>New coins per second: <b class="rv"></b></label><input type="range" class="r" min="0.5" max="10" step="0.5" value="2" aria-label="Refill per second"></div></div><div class="coins" style="font-size:1.5rem;min-height:40px;line-height:1.5" aria-hidden="true"></div><div class="row"><button type="button" class="btn green h">🐰 Alice clicks (1)</button><button type="button" class="btn blue p">🐰 Alice opens a page (6 at once)</button><button type="button" class="btn pink b">🤖 Bot: 60 in 3 seconds</button></div><div class="dots" style="font-size:1rem;line-height:1.4;min-height:26px;overflow-wrap:anywhere"></div><div class="verdict"></div>`;
    let t = 8, last = performance.now(), run = 0; const cap = () => +$(".c", el).value, rate = () => +$(".r", el).value;
    const fill = () => { const n = performance.now(); t = Math.min(cap(), t + ((n - last) / 1000) * rate()); last = n; }, take = () => { fill(); if (t >= 1) { t--; return true; } return false; };
    const draw = () => { fill(); $(".coins", el).textContent = "🪙".repeat(Math.floor(t + 0.001)) + "·".repeat(Math.max(0, cap() - Math.floor(t + 0.001))); $(".cv", el).textContent = cap(); $(".rv", el).textContent = rate(); };
    const loop = () => { if (!el.isConnected) return; draw(); setTimeout(() => requestAnimationFrame(loop), 120); };
    const res = (a) => { $(".dots", el).textContent = a.map((x) => (x ? "🟢" : "🔴")).join(""); return a.filter(Boolean).length; };
    const burst = (n, txt) => { run++; const k = res(Array.from({ length: n }, take)); say($(".verdict", el), k === n ? txt : `😤 ${n - k} of ${n} refused, for a perfectly normal visitor! The bucket is too small.`, k === n ? "good" : "warn"); draw(); };
    on($(".h", el), "click", () => burst(1, "🐰 Fine, of course."));
    on($(".p", el), "click", () => burst(6, "🐰 A page with six pictures loads at once. That's why a bucket allows short <b>bursts</b>."));
    on($(".b", el), "click", () => { const my = ++run, a = []; const step = () => { if (my !== run || !el.isConnected) return; a.push(take()); const k = res(a); if (a.length < 60) return setTimeout(step, 50); say($(".verdict", el), `🤖 ${k} of 60 got through. Without the bucket: 60. ${k > 35 ? "Still quite generous…" : "At this speed guessing passwords takes forever."} But careful: a <b>botnet</b> brings 10,000 visitors with 10,000 buckets. So limit per <b>account</b> too, not only per address.`, k > 35 ? "warn" : "good"); }; say($(".verdict", el), "🤖 tak-tak-tak-tak…"); step(); });
    say($(".verdict", el), "Try all three buttons, then change the sliders. Can you stop the bot without annoying Alice?"); loop();
  };

  /* tap the bad lines in an app */
  L.appaudit = (el) => {
    const A = [
      ["📄 strings: \"Welcome to PawPics!\"", 0, "Harmless text."],
      ["📄 strings: PAYMENT_SECRET=sk_example_51…", 1, "A secret key inside the app. Everybody can unpack it. It belongs on the server."],
      ["📄 strings: MAPS_PUBLIC_KEY=pub_example…", 0, "A public key made for apps is fine, if it's locked to your app and limited."],
      ["⚙️ allow plain http:// to any address", 1, "Unencrypted traffic allowed. Leave it off (that's the default today)."],
      ["⚙️ backup: login token included", 1, "The token wanders into backups and onto other devices. Exclude it."],
      ["🔐 token stored in: Keystore / Keychain", 0, "Exactly right."],
      ["🙋 asks for: camera (when you take a photo)", 0, "Needed, and asked at the right moment."],
      ["🙋 asks for: contacts, location, microphone at first start", 1, "A photo filter doesn't need your address book."],
      ["🌐 web view: local file access on, loads any link", 1, "A strange web page could reach into the app. Only show your own pages there."],
      ["🔗 app link pawpics.example: verified", 0, "Only the real app opens these links. Good!"],
      ["📝 log: \"user=alice token=eyJhbGci…\"", 1, "Tokens in logs end up in crash reports and support e-mails."],
      ["🧮 hides the Premium button if user isn't paying", 1, "Only the app decides! Whoever changes the app gets Premium. The server must check."],
    ];
    el.innerHTML = `<p>You unpacked an app. Tap <b>every</b> line that worries you, then check.</p>${A.map((a, i) => `<button type="button" class="aud" data-i="${i}" aria-pressed="false" style="display:block;width:100%;text-align:left;font:.95rem var(--f-code);color:var(--ink);background:var(--paper-2);border:2px solid var(--ink);border-radius:10px;padding:8px 10px;margin:5px 0;min-height:42px;cursor:pointer;overflow-wrap:anywhere">${esc(a[0])}<small style="display:none;font:1rem var(--f-hand);margin-top:3px"></small></button>`).join("")}<div class="row" style="margin-top:10px"><button type="button" class="btn green ck">Check</button><button type="button" class="btn ghost rs">↺</button></div><div class="verdict"></div>`;
    const bs = $$(".aud", el), set = (b, c) => { b.style.background = c ? `var(${c})` : "var(--paper-2)"; b.style.color = c ? "var(--n-ink)" : "var(--ink)"; };
    const reset = () => { bs.forEach((b) => { b.setAttribute("aria-pressed", false); set(b); $("small", b).style.display = "none"; }); say($(".verdict", el), "There are 7 bad ones."); };
    bs.forEach((b) => on(b, "click", () => { const p = b.getAttribute("aria-pressed") !== "true"; b.setAttribute("aria-pressed", p); set(b, p && "--n-yellow"); }));
    on($(".ck", el), "click", () => { let ok = 0; bs.forEach((b, i) => { const p = b.getAttribute("aria-pressed") === "true", r = p === !!A[i][1]; ok += r; set(b, r ? "--n-green" : "--n-red"); const s = $("small", b); s.style.display = "block"; s.textContent = (A[i][1] ? "🚨 " : "👌 ") + A[i][2]; }); say($(".verdict", el), `${ok} of ${A.length} right. ${ok === A.length ? "🏆 You could do this for a living!" : "Read the notes: green = you were right, red = look again."}`, ok > 9 ? "good" : "warn"); if (ok === A.length) SK.confetti(60); });
    on($(".rs", el), "click", reset); reset();
  };

  /* which connection may enter the plant? */
  L.zones = (el) => {
    const Q = [
      ["📈 The boss wants to see production numbers in the office", 1, "Data goes <b>out</b> to a copy in the middle zone; the office reads the copy. Nobody reaches in."],
      ["🎛️ The control desk talks to the pump controller", 0, "That's its job. Same zone, known partners, known commands."],
      ["🔧 The pump maker wants to repair from afar, whenever it likes", 1, "Through a guarded jump station: switched on for one hour, with MFA, watched and recorded."],
      ["📧 A technician wants e-mail on the control computer", 2, "E-mail brings strangers' files right next to the pumps. Use another computer."],
      ["💾 A USB stick with the new pump program", 1, "Straight from a pocket? No. First through a scanning station, with a signature check."],
      ["🌍 The controller should be reachable from the internet, \"just for testing\"", 2, "Search engines for devices find it within hours. Never."],
      ["🛑 The emergency stop should run over the same network", 2, "The safety system must work even if everything else is hacked. Keep it separate."],
    ];
    let i = 0, ok = 0;
    const O = ["✅ Yes, directly", "🚪 Only through the middle zone", "🚫 No"];
    const show = () => { if (i >= Q.length) { el.innerHTML = `<div class="verdict"></div><div class="row"><button type="button" class="btn ghost rs">↺ Again</button></div>`; say($(".verdict", el), `You got ${ok} of ${Q.length}. ${ok > 5 ? "🏭 The town keeps its water!" : "Pumps are patient. Try again!"}`, ok > 5 ? "good" : "warn"); if (ok === Q.length) SK.confetti(60); return on($(".rs", el), "click", () => { i = ok = 0; show(); }); }
      el.innerHTML = `<p class="muted hand">Request ${i + 1} of ${Q.length}</p><p style="font-size:1.1rem"><b>${Q[i][0]}</b></p><div class="row">${O.map((o, k) => `<button type="button" class="btn ${["green", "blue", "pink"][k]}" data-k="${k}">${o}</button>`).join("")}</div><div class="verdict"></div>`;
      $$("[data-k]", el).forEach((b) => on(b, "click", () => { const r = +b.dataset.k === Q[i][1]; if (r) ok++; $$("[data-k]", el).forEach((z) => (z.disabled = true)); say($(".verdict", el), `${r ? "✅ Right." : "🤔 Better: <b>" + O[Q[i][1]] + "</b>."} ${Q[i][2]}`, r ? "good" : "warn"); const n = document.createElement("button"); n.type = "button"; n.className = "btn"; n.textContent = "Next ▶"; el.appendChild(n); on(n, "click", () => { i++; show(); }); n.focus({ preventScroll: true }); })); };
    show();
  };

  /* what does this very browser give away? nothing is sent or saved */
  L.fingerprint = (el) => {
    const n = navigator, s = screen, mq = (q) => matchMedia(q).matches, tz = (() => { try { return Intl.DateTimeFormat().resolvedOptions().timeZone; } catch (e) { return "?"; } })();
    const cv = (() => { try { const c = document.createElement("canvas"); c.width = 160; c.height = 30; const g = c.getContext("2d"); g.font = "16px Arial"; g.fillStyle = "#f60"; g.fillRect(60, 2, 50, 20); g.fillStyle = "#069"; g.fillText("Pawville 🐾 fp", 2, 18); return H(c.toDataURL()).slice(0, 10); } catch (e) { return "blocked 👍"; } })();
    const os = /iPhone|iPad/.test(n.userAgent) ? "iOS" : /Android/.test(n.userAgent) ? "Android" : /Mac/.test(n.userAgent) ? "macOS" : /Win/.test(n.userAgent) ? "Windows" : /Linux/.test(n.userAgent) ? "Linux" : "?", br = /Edg\//.test(n.userAgent) ? "Edge" : /Firefox/.test(n.userAgent) ? "Firefox" : /Chrome|CriOS/.test(n.userAgent) ? "Chrome family" : /Safari/.test(n.userAgent) ? "Safari" : "?";
    const T = [["🖥️ System & browser", `${os}, ${br}`, 8], ["🌍 Time zone", tz, 12], ["🗣️ Languages", (n.languages || [n.language]).join(", "), 10], ["📐 Screen", `${s.width} × ${s.height}, ×${+(window.devicePixelRatio || 1).toFixed(2)}`, 15], ["🧠 Processor cores", n.hardwareConcurrency || "hidden 👍", 4], ["💾 Memory", n.deviceMemory ? "≥ " + n.deviceMemory + " GB" : "hidden 👍", n.deviceMemory ? 3 : 1], ["👆 Touch points", n.maxTouchPoints ?? "?", 2], ["🌙 Dark mode", mq("(prefers-color-scheme: dark)") ? "yes" : "no", 2], ["🎨 How it draws a picture", cv, 30]];
    const sel = new Set(T.map((_, i) => i));
    el.innerHTML = `<p>This is what any website can ask <b>your</b> browser, without a question or a cookie. <span class="muted">(Read right here, sent nowhere, stored nowhere.)</span></p>${T.map((t, i) => `<label style="display:flex;gap:8px;align-items:baseline;min-height:34px"><input type="checkbox" data-i="${i}" checked style="flex:none"> <span>${t[0]}: <b style="overflow-wrap:anywhere">${esc(String(t[1]))}</b></span></label>`).join("")}<div class="verdict"></div><div class="mono"></div>`;
    const up = () => { let p = 1; sel.forEach((i) => (p *= T[i][2])); say($(".verdict", el), p < 50 ? `😌 About 1 in ${Math.max(1, p)}: you disappear in the crowd.` : `🫆 With my <b>rough guesses</b> that's about 1 in ${p.toLocaleString("en")}. ${p > 100000 ? "One of very few in a whole city, and no cookie was needed." : "Already quite special."} Untick lines to see how hiding things helps.`, p < 50 ? "good" : p > 100000 ? "bad" : "warn"); $(".mono", el).innerHTML = `your fingerprint: <b>${H([...sel].sort().map((i) => T[i][1]).join("|")).slice(0, 24)}…</b>`; };
    $$("[data-i]", el).forEach((c) => on(c, "change", () => { c.checked ? sel.add(+c.dataset.i) : sel.delete(+c.dataset.i); up(); })); up();
  };

  /* Luhn check digit */
  L.luhn = (el) => {
    el.innerHTML = `<p>The last digit of a card number is a <b>check digit</b>. Change a number and see what happens. <b>Please don't type a real card</b>; this one is a well-known test number.</p><div class="dg" style="display:grid;grid-template-columns:repeat(8,minmax(0,1fr));gap:5px;margin:10px 0"></div><div class="mono"></div><div class="row"><button type="button" class="btn orange ty">🤪 One typo</button><button type="button" class="btn blue sw">🔀 Swap two neighbours</button><button type="button" class="btn ghost rs">↺ Reset</button></div><div class="verdict"></div>`;
    const S = "4242424242424242"; let d = [...S].map(Number);
    const calc = () => d.map((v, i) => { if ((d.length - 1 - i) % 2 === 0) return v; const x = v * 2; return x > 9 ? x - 9 : x; });
    const draw = (hl = []) => { const c = calc(), sum = c.reduce((a, b) => a + b, 0), ok = sum % 10 === 0; $(".dg", el).innerHTML = d.map((v, i) => { const dbl = (d.length - 1 - i) % 2 === 1; return `<button type="button" data-i="${i}" aria-label="digit ${i + 1}: ${v}, tap to count up" style="cursor:pointer;border:2.5px solid var(--ink);border-radius:10px;padding:4px 0;min-height:56px;color:var(--n-ink);background:var(${hl.includes(i) ? "--n-red" : dbl ? "--n-yellow" : "--n-blue"});font:700 1.2rem var(--f-code)">${v}<br><small style="font:.85rem var(--f-hand)">${dbl ? "×2→" : "→"}${c[i]}</small></button>`; }).join(""); $(".mono", el).innerHTML = `${c.join("+")} = <b>${sum}</b> → <span class="${ok ? "g" : "r"}">${ok ? "divisible by 10 ✔" : "not divisible by 10 ✘"}</span>`; $$("[data-i]", el).forEach((b) => on(b, "click", () => { const i = +b.dataset.i; d[i] = (d[i] + 1) % 10; const o = draw([i]); note(o); $(`[data-i="${i}"]`, el).focus({ preventScroll: true }); })); return ok; };
    const note = (ok) => say($(".verdict", el), ok ? "✅ The number adds up. That doesn't mean the card exists! Anybody can work out such a number. It only catches <b>typos</b>." : "❌ The shop's page notices at once, without asking any bank.", ok ? "good" : "bad");
    on($(".ty", el), "click", () => { const i = Crypt.randInt(16); d = [...S].map(Number); d[i] = (d[i] + 1 + Crypt.randInt(9)) % 10; draw([i]); say($(".verdict", el), "❌ Caught! A single wrong digit is <b>always</b> noticed.", "bad"); });
    on($(".sw", el), "click", () => { const i = Crypt.randInt(15); d = [...S].map(Number); [d[i], d[i + 1]] = [d[i + 1], d[i]]; draw([i, i + 1]); say($(".verdict", el), "❌ Caught too. Because every second digit is doubled, the order matters. (Only 09 ↔ 90 slips through.)", "bad"); });
    on($(".rs", el), "click", () => { d = [...S].map(Number); note(draw()); }); note(draw());
  };

  /* green, yellow or red? */
  L.lights = (el) => {
    const Q = [
      ["A classmate asks for help with homework in the class chat.", 0, "Normal and nice."],
      ["A player you don't know offers free gems if you give your password.", 2, "Nobody ever needs your password. It's a trick to take your account."],
      ["An online friend you've never met asks for a photo of you in your room.", 2, "Stop, don't send anything, and tell someone you trust. Even if the friend seems really nice."],
      ["Somebody wants to move the chat to another app, \"more private\".", 1, "Careful! Often the first step to get you away from people who could notice."],
      ["The whole group makes fun of one child, and you're watching.", 1, "You can help: don't laugh along, write to that child, tell a grown-up. One friend makes a huge difference."],
      ["Someone says: \"Send more, or I'll show everyone the picture.\"", 2, "That's a crime, and it isn't your fault. Don't send, don't pay, keep the messages, tell someone today."],
      ["Grandma video-calls from her usual account at the usual time.", 0, "Have fun! (If she suddenly needs money: call her back on her normal number.)"],
      ["A game asks whether it may use your location all the time.", 1, "Why would it? Say \"no\" or ask at home. \"Only while using\" is the most it should get."],
      ["You clicked on something silly and now feel scared.", 1, "Tell someone straight away. It happens to grown-ups all the time, and early is easy to fix."],
    ];
    const O = [["🟢", "fine", "green"], ["🟡", "careful, ask", "orange"], ["🔴", "stop & tell", "pink"]]; let i = 0, ok = 0;
    const show = () => { if (i >= Q.length) { el.innerHTML = `<div class="verdict"></div><div class="row"><button type="button" class="btn ghost rs">↺ Again</button></div>`; say($(".verdict", el), `${ok} of ${Q.length} like Olive. There's often no perfect answer. The best rule: <b>a funny feeling in your tummy is a good reason to ask.</b>`, "good"); if (ok > 6) SK.confetti(50); return on($(".rs", el), "click", () => { i = ok = 0; show(); }); }
      el.innerHTML = `<p class="muted hand">${i + 1} of ${Q.length}</p><p style="font-size:1.15rem"><b>${Q[i][0]}</b></p><div class="row">${O.map((o, k) => `<button type="button" class="btn ${o[2]}" data-k="${k}">${o[0]} ${o[1]}</button>`).join("")}</div><div class="verdict"></div>`;
      $$("[data-k]", el).forEach((b) => on(b, "click", () => { const r = +b.dataset.k === Q[i][1]; if (r) ok++; $$("[data-k]", el).forEach((z) => (z.disabled = true)); say($(".verdict", el), `${r ? "✅" : "🦉 Olive would say " + O[Q[i][1]][0] + "."} ${Q[i][2]}`, r ? "good" : "warn"); const n = document.createElement("button"); n.type = "button"; n.className = "btn"; n.textContent = "Next ▶"; el.appendChild(n); on(n, "click", () => { i++; show(); }); n.focus({ preventScroll: true }); })); };
    show();
  };

  /* VPN & Tor: who sees what on which route */
  L.whosees = (el) => {
    const R = [["plain", "🚶 Nothing"], ["vpn", "🚇 VPN"], ["tor", "🧅 Tor"], ["onion", "🚪 Tor to a .onion"]], s = { r: "plain", https: true, login: false };
    const eyes = () => { const o = s.r === "onion", what = !s.https && !o, hi = what && s.login, site = ["📰 The website", s.login ? 2 : s.r === "plain" ? 1 : 0, 3, 2];
      if (s.r === "plain") return [["📶 Café Wi-Fi & provider", 2, 2, what ? 2 : 0], site];
      if (s.r === "vpn") return [["📶 Café Wi-Fi & provider", 2, 0, 0, "only sees \"uses a VPN\""], ["🚇 VPN company", 2, 2, what ? 2 : 0], site];
      const t = [["📶 Café Wi-Fi & provider", 2, 0, 0, "only sees \"uses Tor\""], ["🩷 Guard", 2, 0, 0], ["💛 Middle", 0, 0, 0]];
      return o ? [...t, ["🤝 Meeting point", 0, 0, 0], site] : [...t, ["🩵 Exit", hi ? 2 : 0, 2, what ? 2 : 0], site]; };
    el.innerHTML = `<p>Alice sits in a café and reads a page. <b>How does it travel?</b></p><div class="row">${R.map(([k, t]) => `<button type="button" class="btn ghost" data-r="${k}">${t}</button>`).join("")}</div><div class="row" style="margin:8px 0"><label style="display:flex;gap:8px;align-items:center;min-height:38px"><input type="checkbox" class="h" checked> 🔒 the site uses HTTPS</label><label style="display:flex;gap:8px;align-items:center;min-height:38px"><input type="checkbox" class="l"> 🙋 Alice logs in with her name</label></div><div class="tb"></div><div class="verdict"></div>`;
    const cell = (v, w) => `<td class="${["yes", "mid", "no", "mid"][v]}" style="text-align:center">${["🙈<br>no", "👣<br>her address", "👁️<br>yes", "📰<br>itself"][v]}<span class="sr"> ${w}</span></td>`;
    const draw = () => {
      $$("[data-r]", el).forEach((b) => { const a = b.dataset.r === s.r; b.className = "btn " + (a ? "green" : "ghost"); b.setAttribute("aria-pressed", a); });
      const h = $(".h", el); h.disabled = s.r === "onion";
      const E = eyes(), both = E.filter((e) => e[2] === 2 && e[1] === 2).map((e) => e[0].replace(/^\S+ /, ""));
      $(".tb", el).innerHTML = `<div class="tbl-wrap"><table class="t" style="min-width:0"><thead><tr><th>Who looks?</th>${["👤 who?", "📍 where?", "📄 what?"].map((h) => `<th style="text-align:center">${h}</th>`).join("")}</tr></thead><tbody>${E.map((e) => `<tr><td><b>${e[0]}</b>${e[4] ? `<br><small>${e[4]}</small>` : ""}</td>${cell(e[1], "who")}${cell(e[2], "where")}${cell(e[3], "what")}</tr>`).join("")}</tbody></table></div>`;
      const list = both.map((b) => `<b>${b}</b>`).join(" and "), plainText = !s.https && s.r !== "onion";
      say($(".verdict", el), `${both.length ? `👁️ On the way, ${list} can connect <b>Alice</b> with <b>this site</b>.` : "🎉 On the way, <b>nobody</b> can connect Alice with this site."}${plainText ? " 📬 Without HTTPS the page itself travels like a postcard" + (s.r === "plain" ? "." : " on the last stretch.") : ""}${s.login ? " 🙋 And the website knows her anyway: she told it her name." : ""}${s.r === "onion" ? " 🔒 A .onion connection is always encrypted end to end, so HTTPS isn't needed for that." : ""}`, both.length ? (s.r === "plain" || plainText ? "bad" : "warn") : s.login || plainText ? "warn" : "good");
    };
    $$("[data-r]", el).forEach((b) => on(b, "click", () => { s.r = b.dataset.r; draw(); }));
    on($(".h", el), "change", (e) => { s.https = e.target.checked; draw(); }); on($(".l", el), "change", (e) => { s.login = e.target.checked; draw(); }); draw();
  };
})();
