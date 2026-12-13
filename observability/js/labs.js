/* Trace viewer (OB.trace) and hands-on labs 1/2. A lab is OB.labs.<id> = (el) => …, placed in a chapter with OB.lab("<id>", title, sub). */
(function () {
  const L = OB.labs, esc = OB.esc;
  const q = (s, r) => r.querySelector(s), qa = (s, r) => [...r.querySelectorAll(s)];
  const H = (OB.H = { q, qa });
  H.svc = { web: "#ffd21f", gateway: "#ff8a1f", orders: "#3a7bff", payments: "#ff3d8b", kitchen: "#22c983", couriers: "#12c2c9", postgres: "#8a6cf0", assistant: "#ff8a1f", llm: "#8a6cf0" };
  H.ms = (v) => (v >= 10000 ? (v / 1000).toFixed(0) + " s" : v >= 1000 ? (v / 1000).toFixed(v % 1000 ? 2 : 0).replace(/0$/, "") + " s" : Math.round(v) + " ms");
  H.n = (v) => Math.round(v).toLocaleString("en-US");
  H.hex = (n) => { const a = new Uint8Array(n / 2); crypto.getRandomValues(a); return [...a].map((b) => b.toString(16).padStart(2, "0")).join(""); };
  /** seeded random numbers: the same "customers" on every visit */
  H.rnd = (s = 7) => () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };

  /* ---------- the trace viewer: {title, id, note, spans: [{n, svc, s, d, p, err, at, t}]} ---------- */
  function traceHtml(o, id) {
    const end = Math.max(...o.spans.map((s) => s.s + s.d)) || 1;
    const depth = (i) => (o.spans[i].p == null ? 0 : depth(o.spans[i].p) + 1);
    const rows = o.spans.map((s, i) => {
      const a = (s.s / end) * 100, w = (s.d / end) * 100, right = a + w < 74;
      return `<button type="button" class="sp${s.err ? " err" : ""}" data-i="${i}" style="--d:${Math.min(depth(i), 5)};--a:${a}%;--w:${w}%;--c:${H.svc[s.svc] || "var(--orange)"}"><span class="nm">${esc(s.n)}<small>${s.svc}</small></span><span class="tk"><i></i><b style="${right ? `left:calc(${a + w}% + 6px)` : a > 26 ? `right:calc(${100 - a}% + 6px)` : `left:calc(${a}% + 8px);color:#14233f`}">${H.ms(s.d)}${s.err ? " ✖" : ""}</b></span></button>`;
    }).join("");
    return `<div class="trace" data-tr="${id}"><div class="tr-top"><b>🧵 ${o.title}</b>${o.id ? `<small>trace ${o.id.slice(0, 8)}…${o.id.slice(-4)}</small>` : ""}</div><div class="tr-body"><div class="axis"><span>span</span><div><span>0</span><span>${H.ms(end / 2)}</span><span>${H.ms(end)}</span></div></div>${rows}</div><div class="tr-info" aria-live="polite">${OB.links(o.note || "👆 Tap a span to read its details.")}</div></div>`;
  }
  function wireTrace(el, o) {
    const info = q(".tr-info", el), btns = qa(".sp", el);
    btns.forEach((b) => b.addEventListener("click", () => {
      const s = o.spans[+b.dataset.i], was = b.classList.contains("on");
      btns.forEach((x) => x.classList.remove("on"));
      if (was) { info.innerHTML = OB.links(o.note || "👆 Tap a span to read its details."); return; }
      b.classList.add("on");
      const at = Object.entries({ "service.name": s.svc, ...(s.at || {}) });
      info.innerHTML = `<b>${esc(s.n)}</b> · starts at ${H.ms(s.s)}, takes ${H.ms(s.d)}${s.err ? " · <b>status ERROR</b>" : ""}${s.t ? `<br>${OB.links(s.t)}` : ""}<div class="at">${at.map(([k, v]) => `<code>${esc(k)} = ${esc(String(v))}</code>`).join("")}</div>`;
    }));
  }
  let tn = 0;
  OB.trace = (o) => { const id = "tr" + ++tn; OB.W[id] = o; return traceHtml(o, id); };
  OB.onRender.push((root) => qa(".trace[data-tr]", root).forEach((el) => { const o = OB.W[el.dataset.tr]; if (o) wireTrace(el, o); }));
  /** draw a trace inside a lab */
  H.drawTrace = (host, o) => { host.innerHTML = traceHtml(o, "lab"); wireTrace(q(".trace", host), o); };

  /* ---------- logs: search text, or search fields ---------- */
  L.logs = (el) => {
    const R = H.rnd(11), who = ["otto", "mia", "leo", "nala", "simba", "coco"], types = ["card_expired", "timeout", "declined"];
    const ev = [...Array(40)].map((_, i) => {
      const r = R(), t = `19:${String(20 + Math.floor((i * 13) / 60)).padStart(2, "0")}:${String((i * 13) % 60).padStart(2, "0")}`, cat = who[Math.floor(R() * 6)], ms = Math.round(40 + R() * 300);
      if (r < 0.3) { const et = types[Math.floor(R() * 3)], tries = 1 + Math.floor(R() * 4), d = et === "timeout" ? ms + 1400 : ms; return { t, sev: "ERROR", body: "payment failed", svc: "payments", at: { "error.type": et, "payment.tries": tries, duration_ms: d, cat }, txt: [`Payment failed for ${cat} after ${tries} tries!! (${et.replace("_", " ")}) took ${d}ms`, `could not charge ${cat}: ${et === "timeout" ? "bank did not answer" : et.replace("_", " ")}, attempt ${tries}`][i % 2] }; }
      if (r < 0.42) return { t, sev: "INFO", body: "page viewed", svc: "web", at: { path: "/help/payment-failed", cat }, txt: `${cat} opened /help/payment-failed` };
      return { t, sev: "INFO", body: "order created", svc: "orders", at: { size: ["S", "M", "L"][i % 3], duration_ms: ms, cat }, txt: `order for ${cat} created, all good, ${ms}ms` };
    });
    const bad = ev.filter((e) => e.sev === "ERROR");
    el.innerHTML = `<div class="cols"><div><label for="lg1">📦 Shoebox: search the text</label><input id="lg1" type="text" value="payment failed" autocomplete="off"><div class="logs" tabindex="0"></div><div class="say"></div></div>
      <div><b class="hand">📒 Album: choose fields</b><div class="row" style="margin-top:4px"><select aria-label="severity"><option value="">any severity</option><option>ERROR</option><option>INFO</option></select><select aria-label="error type"><option value="">any error.type</option>${types.map((t) => `<option>${t}</option>`).join("")}</select><select aria-label="group by"><option value="">no grouping</option><option value="error.type">count by error.type</option><option value="cat">count by cat</option></select></div><div class="logs" tabindex="0"></div><div class="say"></div></div></div>`;
    const [a, b] = qa(".cols > div", el), inp = q("input", a), [sv, ty, gr] = qa("select", b);
    const left = () => {
      const v = inp.value.trim().toLowerCase(), hit = ev.filter((e) => e.txt.toLowerCase().includes(v)), real = hit.filter((e) => e.sev === "ERROR").length;
      q(".logs", a).innerHTML = hit.map((e) => { const i = v ? e.txt.toLowerCase().indexOf(v) : -1; return `${e.t} ${i < 0 ? esc(e.txt) : esc(e.txt.slice(0, i)) + `<mark>${esc(e.txt.slice(i, i + v.length))}</mark>` + esc(e.txt.slice(i + v.length))}`; }).join("\n") || "nothing found";
      const s = q(".say", a); s.className = "say " + (real === bad.length && hit.length === real ? "good" : "warn");
      s.innerHTML = `${hit.length} lines. ${real} of the ${bad.length} failed payments are in there${hit.length > real ? `, plus ${hit.length - real} that have nothing to do with it` : ""}.${real < bad.length ? " Some were written with different words!" : ""}`;
    };
    const right = () => {
      const hit = ev.filter((e) => (!sv.value || e.sev === sv.value) && (!ty.value || e.at["error.type"] === ty.value)), box = q(".logs", b), s = q(".say", b);
      if (gr.value) {
        const m = {}; hit.forEach((e) => { const k = e.at[gr.value] ?? "(none)"; m[k] = (m[k] || 0) + 1; });
        box.innerHTML = Object.entries(m).sort((x, y) => y[1] - x[1]).map(([k, n]) => `${esc(k.padEnd(14))} ${"█".repeat(n)} ${n}`).join("\n") || "nothing found";
      } else box.innerHTML = hit.map((e) => `${e.t} <span class="${e.sev === "ERROR" ? "e" : ""}">${e.sev}</span> ${esc(e.body)} {${Object.entries(e.at).map(([k, v]) => `${k}=${v}`).join(", ")}}`).join("\n") || "nothing found";
      const ok = sv.value === "ERROR" && !ty.value; s.className = "say " + (ok ? "good" : "");
      s.innerHTML = ok ? `Exactly ${hit.length}. All of them, and nothing else. ${gr.value ? "And counted straight away!" : "Now count them by something."}` : `${hit.length} records. Choose <b>ERROR</b> to get all failed payments.`;
    };
    inp.addEventListener("input", left); [sv, ty, gr].forEach((x) => x.addEventListener("change", right)); left(); right();
  };

  /* ---------- percentile: add slow customers ---------- */
  L.percentile = (el) => {
    const R = H.rnd(5), base = [...Array(100)].map(() => 120 + R() * R() * 260);
    el.innerHTML = `<label for="pc1">🐌 Slow customers (3 to 9 seconds): <b class="v1"></b> of 100</label><input id="pc1" type="range" min="0" max="60" value="4"><label for="pc2">💥 One freak who waits: <b class="v2"></b></label><input id="pc2" type="range" min="0" max="60" value="0"><svg viewBox="0 0 640 190" role="img" aria-label="waiting times of 100 customers, sorted"></svg><div class="kv"></div><div class="say"></div>`;
    const [a, b] = qa("input", el), svg = q("svg", el);
    const draw = () => {
      const slow = +a.value, freak = +b.value;
      q(".v1", el).textContent = slow; q(".v2", el).textContent = freak ? freak + " s" : "nobody";
      const R2 = H.rnd(3), v = base.map((x, i) => (i >= 100 - slow ? 3000 + R2() * 6000 : x));
      if (freak) v[0] = freak * 1000;
      v.sort((x, y) => x - y);
      const p = (k) => v[Math.min(99, Math.ceil(k) - 1)], avg = v.reduce((s, x) => s + x, 0) / 100, max = Math.max(1000, v[99]), y = (ms) => 165 - Math.sqrt(ms / max) * 140;
      const line = (ms, name, c, dy = 0) => `<path d="M30 ${y(ms)} H620" stroke="${c}" stroke-width="2.5" stroke-dasharray="7 5"/><text x="34" y="${y(ms) - 5 + dy}" font-size="15" style="fill:${c === "#14ad6c" ? "var(--green)" : "var(--ink)"}">${name} ${H.ms(ms)}</text>`;
      svg.innerHTML = v.map((ms, i) => `<rect x="${31 + i * 5.9}" y="${y(ms)}" width="4.6" height="${165 - y(ms)}" fill="${ms > 2500 ? "#ff4757" : ms > 1000 ? "#ff8a1f" : "#22c983"}"/>`).join("") + `<path d="M30 165 H622" stroke="var(--ink)" stroke-width="2"/>` + line(avg, "average", "#e01f69") + `<text x="30" y="184" font-size="14">fastest</text><text x="622" y="184" font-size="14" text-anchor="end">slowest</text>`;
      q(".kv", el).innerHTML = [["average", avg, "pink"], ["p50", p(50), "green"], ["p95", p(95), "yellow"], ["p99", p(99), "orange"], ["max", v[99], "red"]].map(([n, x, c]) => `<div style="--c:var(--n-${c})"><b>${H.ms(x)}</b><span>${n}</span></div>`).join("");
      const near = v.filter((x) => Math.abs(x - avg) < avg * 0.2).length;
      const say = q(".say", el); say.className = "say " + (slow > 5 ? "bad" : slow || freak ? "warn" : "good");
      say.innerHTML = freak && !slow ? `One single customer moves the average, while p50 and p95 stay calm. Only <b>max</b> and the average notice.` : slow > 50 ? `Now even the <b>median</b> is slow. It took more than half of all customers for it to notice!` : slow >= 6 ? `<b>p95 raises the alarm</b> (from 6 slow ones on). p50 still thinks life is wonderful. And only ${near} of 100 really waited about ${H.ms(avg)}, the average.` : slow > 1 ? `p99 has noticed, p95 hasn't yet. Add a few more.` : slow ? `One slow customer. Only <b>max</b> sees it.` : `Everybody's happy. Average and p50 are close together.`;
    };
    [a, b].forEach((x) => x.addEventListener("input", draw)); draw();
  };

  /* ---------- flame graph ---------- */
  L.flame = (el) => {
    const F = { n: "main", c: [{ n: "handle_order", v: 92, c: [{ n: "check_stock", c: [{ n: "db.query", v: 8 }], v: 10 }, { n: "bake", v: 62, c: [{ n: "draw_label", v: 46, c: [{ n: "load_font", v: 41, c: [{ n: "read_file", v: 22 }, { n: "parse_font", v: 18 }] }] }, { n: "set_timer", v: 5 }, { n: "measure_heat", v: 9 }] }, { n: "to_json", v: 16, c: [{ n: "format_date", v: 11 }] }] }, { n: "garbage_collector", v: 7 }], v: 100 };
    const T = { main: "Everything starts here. 100 %, of course. No clue yet.", handle_order: "Wide, but only because of what's above it. Look up!", bake: "62 %. But itself it does almost nothing. Who's above?", draw_label: "Printing a sticker for the box takes 46 % of all the time?!", load_font: "🎯 <b>Found!</b> For every single pizza the font is loaded from disk and parsed again. Load it <b>once</b> at the start and keep it: 41 % less CPU.", read_file: "Reading the font file. Again. And again.", parse_font: "Understanding the font. Always with the same result.", check_stock: "10 %, fine.", "db.query": "Only the CPU part. <b>Waiting</b> for the database doesn't show up here: for that you need an off-CPU profile.", set_timer: "Tiny.", measure_heat: "9 %, that's OK.", to_json: "16 %, worth a look later.", format_date: "Formats the date over and over. Could be nicer, but isn't our big fish.", garbage_collector: "Tidying up memory: 7 %. Normal." };
    const rows = []; (function walk(n, d, gap) { (rows[d] = rows[d] || []).push({ ...n, at: gap }); let g = gap; (n.c || []).forEach((k) => { walk(k, d + 1, g); g += k.v; }); })(F, 0, 0);
    const col = ["--n-yellow", "--n-orange", "--n-pink", "--n-red", "--n-purple"];
    el.innerHTML = `<div class="flame">${rows.slice().reverse().map((r, k) => { let at = 0; const out = r.map((n, i) => { const pre = n.at > at ? `<i style="--w:${n.at - at}"></i>` : ""; at = n.at + n.v; return `${pre}<button type="button" data-n="${n.n}" style="--w:${n.v};--c:var(${col[(rows.length - k + i) % 5]})" title="${n.n} ${n.v} %">${n.n}</button>`; }).join(""); return `<div>${out}${at < 100 ? `<i style="--w:${100 - at}"></i>` : ""}</div>`; }).join("")}</div><p class="muted hand">↑ above: what was called · below: who called it · width: share of the CPU time</p><div class="say">Which function would you improve first? Don't tap the widest one, tap the widest one that's <b>worth it</b>.</div>`;
    const V = {}; rows.flat().forEach((n) => (V[n.n] = n.v));
    qa("button", el).forEach((b) => b.addEventListener("click", () => { qa("button", el).forEach((x) => x.classList.toggle("on", x === b)); const s = q(".say", el), n = b.dataset.n; s.className = "say" + (n === "load_font" ? " good" : ""); s.innerHTML = `<b>${n}</b> · ${V[n]} %<br>${T[n]}`; if (n === "load_font") OB.confetti(40); }));
  };

  /* ---------- cardinality calculator ---------- */
  L.cardinality = (el) => {
    const A = [["http.request.method", 5, 1], ["http.route", 20, 1], ["http.response.status_code", 8, 1], ["cloud.region", 3, 0], ["customer.plan", 3, 0], ["k8s.pod.name", 40, 0], ["url.path (with IDs)", 50000, 0], ["customer.id", 100000, 0]];
    el.innerHTML = `<div class="cols"><div class="opts2">${A.map((a, i) => `<label><input type="checkbox" data-i="${i}" ${a[2] ? "checked" : ""}><span><code>${a[0]}</code> · ${H.n(a[1])} values</span></label>`).join("")}<label><input type="checkbox" class="hist"><span>It's a <b>classic histogram</b> with 14 buckets (14 + sum + count = 16 series each)</span></label></div><div><div class="kv"></div><div class="meter"><i></i></div><div class="say"></div><div class="mono"></div></div></div>`;
    const calc = () => {
      const on = qa("input[data-i]:checked", el).map((c) => A[+c.dataset.i]), combos = on.reduce((p, a) => p * a[1], 1), n = combos * (q(".hist", el).checked ? 16 : 1);
      const big = n >= 1e12 ? (n / 1e12).toFixed(1) + " trillion" : n >= 1e9 ? (n / 1e9).toFixed(1) + " billion" : n >= 1e6 ? (n / 1e6).toFixed(1) + " million" : H.n(n);
      q(".kv", el).innerHTML = `<div style="--c:var(--n-${n > 1e5 ? "red" : n > 1e4 ? "orange" : "green"})"><b>${big}</b><span>time series at most</span></div>`;
      const m = q(".meter i", el); m.style.width = Math.min(100, (Math.log10(n + 1) / 8) * 100) + "%"; m.style.setProperty("--mc", n > 1e5 ? "var(--red)" : n > 1e4 ? "var(--orange)" : "var(--green)");
      q(".mono", el).innerHTML = (on.length ? on.map((a) => `<b>${H.n(a[1])}</b>`).join(" × ") : "<b>1</b>") + (q(".hist", el).checked ? " × <b>16</b>" : "") + ` = ${big}`;
      const s = q(".say", el); s.className = "say " + (n > 1e5 ? "bad" : n > 1e4 ? "warn" : "good");
      s.innerHTML = (n > 1e6 ? "🧟 <b>The monster has been fed.</b> Your metrics database is on fire." : n > 1e5 ? "😬 That's a lot for <b>one single</b> metric." : n > 1e4 ? "🤨 Doable, but do you really need all these labels?" : "😊 Nice and small.") + (combos > 2000 ? ` The SDK keeps 2,000 combinations per metric and throws the rest into the <code>otel.metric.overflow</code> pot.` : "") + " In reality not every combination turns up, so this is the worst case.";
    };
    qa("input", el).forEach((i) => i.addEventListener("change", calc)); calc();
  };

  /* ---------- traceparent: take it apart ---------- */
  L.traceparent = (el) => {
    el.innerHTML = `<label for="tp1">✉️ traceparent</label><input id="tp1" type="text" spellcheck="false" autocomplete="off" maxlength="80"><div class="row"><button type="button" class="btn sm" data-a="new">🎲 New trace</button><button type="button" class="btn sm blue" data-a="hop">➡️ Pass it on</button><button type="button" class="btn sm teal" data-a="flag">🏁 Flip the sampled flag</button><button type="button" class="btn sm ghost" data-a="break">🔨 Break it</button></div><div class="out"></div><div class="say"></div>`;
    const inp = q("input", el), say = q(".say", el); let msg = "", br = 0;
    const mk = () => `00-${H.hex(32)}-${H.hex(16)}-01`;
    const paint = () => {
      const v = inp.value.trim(), m = v.match(/^([0-9a-f]{2})-([0-9a-f]{32})-([0-9a-f]{16})-([0-9a-f]{2})$/);
      let err = "";
      if (!m) err = /[A-F]/.test(v) ? "Only lower-case letters are allowed." : v.split("-").length !== 4 ? "It needs exactly four parts, joined by hyphens." : "A part has the wrong length, or contains something other than 0–9 and a–f.";
      else if (m[1] === "ff") err = "Version ff is forbidden.";
      else if (/^0+$/.test(m[2])) err = "A trace ID of only zeros is invalid.";
      else if (/^0+$/.test(m[3])) err = "A parent ID of only zeros is invalid.";
      const f = m ? parseInt(m[4], 16) : 0;
      q(".out", el).innerHTML = err ? "" : OB.cells([{ label: "", cells: [{ v: m[1], c: "var(--n-yellow)", s: "version" }, { v: m[2].slice(0, 12) + "…" + m[2].slice(-6), c: "var(--n-blue)", s: "trace ID · 16 bytes", w: 3 }, { v: m[3], c: "var(--n-pink)", s: "parent span · 8 bytes", w: 2 }, { v: m[4], c: f & 1 ? "var(--n-green)" : "var(--n-red)", s: f & 1 ? "sampled: yes" : "sampled: no" }] }]);
      say.className = "say " + (err ? "bad" : msg ? "" : "good");
      say.innerHTML = err ? `<b>${err}</b> What does the next service do? It ignores the note and <b>starts a new trace</b>. Nothing crashes, but the thread is torn.` : msg || (f & 1 ? "Valid. The next service joins this trace and records it." : "Valid. The next service joins, but doesn't record: the decision was “no”.");
    };
    qa("[data-a]", el).forEach((b) => b.addEventListener("click", () => {
      const p = inp.value.trim().split("-"), a = b.dataset.a; msg = "";
      if (a === "new" || p.length !== 4) { inp.value = mk(); msg = "A new story with new numbers. 2¹²⁸ possibilities: you'll never meet the same one twice."; }
      else if (a === "hop") { p[2] = H.hex(16); inp.value = p.join("-"); msg = "The next service puts in <b>its own</b> span ID as parent. The trace ID stays the same."; }
      else if (a === "flag") { p[3] = (parseInt(p[3], 16) ^ 1 || 0).toString(16).padStart(2, "0"); inp.value = p.join("-"); }
      else { const i = br++ % 3; inp.value = i === 0 ? p.slice(0, 3).join("-") : i === 1 ? `00-${"0".repeat(32)}-${p[2]}-01` : `00-${p[1].slice(0, 20)}-${p[2]}-01`; }
      paint();
    }));
    inp.addEventListener("input", () => { msg = ""; paint(); }); inp.value = "00-4bf92f3577b34da6a3ce929d0e0e4736-00f067aa0ba902b7-01"; paint();
  };

  /* ---------- chain: who passes the note on? ---------- */
  L.chain = (el) => {
    const S = ["gateway", "orders", "payments", "bank-proxy"], D = [980, 900, 620, 480];
    el.innerHTML = `<div class="opts2" style="grid-template-columns:repeat(auto-fit,minmax(170px,1fr))">${S.slice(0, 3).map((s, i) => `<label><input type="checkbox" checked data-i="${i}"><span><b>${s}</b> passes <code>traceparent</code> on</span></label>`).join("")}</div><div class="say"></div><div class="out"></div>`;
    const paint = () => {
      const ok = qa("input", el).map((c) => c.checked), groups = [[0]];
      for (let i = 1; i < 4; i++) ok[i - 1] ? groups[groups.length - 1].push(i) : groups.push([i]);
      const ids = ["4bf92f3577b34da6a3ce929d0e0e4736", "9c1f0e7ab2d34c56a0b1c2d3e4f50617", "e7c0f2a4b6d84f0a9c1e3a5b7d9f1b3c", "0af7651916cd43dd8448eb211c80319c"];
      const s = q(".say", el); s.className = "say " + (groups.length === 1 ? "good" : "bad");
      s.innerHTML = groups.length === 1 ? "One request, one trace. Beautiful!" : `One request, but <b>${groups.length} traces</b>. Whoever looks at the first one sees “${S[groups[0][groups[0].length - 1]]} is slow” and never finds out why.`;
      const out = q(".out", el); out.innerHTML = "";
      groups.forEach((g, k) => { const h = document.createElement("div"); out.append(h); const t0 = g[0] * 30; H.drawTrace(h, { title: groups.length === 1 ? "The whole story" : `Piece ${k + 1}`, id: ids[k], note: groups.length === 1 ? "Now untick somebody." : k ? "A root span in the middle of nowhere: a typical sign of a torn thread." : "It ends suddenly, with a long bar that nothing explains.", spans: g.map((i, n) => ({ n: ["GET /pay", "pay order", "POST /charge", "call bank"][i], svc: S[i] === "bank-proxy" ? "kitchen" : S[i], s: i * 30 - t0, d: D[i], p: n ? n - 1 : null, at: S[i] === "bank-proxy" ? { "service.name": "bank-proxy" } : {} })) }); });
    };
    qa("input", el).forEach((i) => i.addEventListener("change", paint)); paint();
  };

  /* ---------- rate of a counter ---------- */
  L.rate = (el) => {
    el.innerHTML = `<div class="row"><label style="margin:0">🍕 Orders per second: <b class="v"></b></label><input type="range" min="0" max="20" value="6" aria-label="orders per second" style="flex:1 1 160px"></div><div class="row"><button type="button" class="btn sm" data-a="rush">📣 Rush hour!</button><button type="button" class="btn sm red" data-a="restart">🔄 Restart the server</button></div><div class="cols"><div><b class="hand">Raw counter: pizza_orders_total</b><svg viewBox="0 0 320 130" role="img" aria-label="counter chart"></svg></div><div><b class="hand">rate(pizza_orders_total[…])</b><svg viewBox="0 0 320 130" role="img" aria-label="rate chart"></svg></div></div><div class="say">Move the slider. The left line always goes up, but <b>how steeply</b>? The right one tells you at a glance.</div>`;
    const r = q("input", el), [s1, s2] = qa("svg", el), say = q(".say", el), N = 60, raw = [], ev = []; let c = 480, rush = 0;
    const v = () => { q(".v", el).textContent = r.value; };
    r.addEventListener("input", v); v();
    const step = () => { c += (+r.value + (rush > 0 ? 18 : 0)) * (0.8 + Math.random() * 0.4); if (rush > 0) rush--; raw.push(c); if (raw.length > N) { raw.shift(); ev.forEach((e, i) => (ev[i] = e - 1)); } };
    const path = (a, max) => a.map((y, i) => `${i ? "L" : "M"}${8 + i * 5.15} ${120 - (y / max) * 108}`).join(" ");
    const draw = () => {
      const rate = raw.map((_, i) => { const a = Math.max(0, i - 8); let inc = 0; for (let k = a + 1; k <= i; k++) inc += raw[k] >= raw[k - 1] ? raw[k] - raw[k - 1] : raw[k]; return i > a ? inc / (i - a) : 0; }).slice(1);
      const m1 = Math.max(10, ...raw) * 1.1, m2 = Math.max(12, ...rate) * 1.1, ax = `<path d="M8 8 V120 H314" fill="none" stroke="var(--ink)" stroke-width="2"/>`;
      s1.innerHTML = ax + ev.filter((e) => e > 0).map((e) => `<path d="M${8 + e * 5.15} 10 V120" stroke="#d92b3c" stroke-width="2" stroke-dasharray="4 4"/>`).join("") + `<path d="${path(raw, m1)}" fill="none" stroke="#3a7bff" stroke-width="3"/><text x="310" y="20" font-size="15" text-anchor="end">${H.n(raw[raw.length - 1])}</text>`;
      s2.innerHTML = ax + `<path d="${path(rate, m2)}" fill="none" stroke="#ff8a1f" stroke-width="3"/><text x="310" y="20" font-size="15" text-anchor="end">${(rate[rate.length - 1] || 0).toFixed(1)} /s</text>`;
    };
    for (let i = 0; i < 40; i++) step(); draw();
    qa("[data-a]", el).forEach((b) => b.addEventListener("click", () => { if (b.dataset.a === "rush") { rush = 12; say.innerHTML = "On the left you need good eyes. On the right it's a mountain."; } else { c = 0; ev.push(raw.length); say.innerHTML = "The counter falls to 0 (red line), and <code>rate()</code> simply carries on. It knows: a counter never goes down, so that must have been a restart."; } }));
    const t = setInterval(() => { if (!el.isConnected) return clearInterval(t); if (document.hidden) return; step(); draw(); }, 700);
  };

  /* ---------- pipeline builder ---------- */
  L.pipeline = (el) => {
    const P = { r: [["otlp", "📥", "apps knock here (4317, 4318)"], ["file_log", "📄", "reads log files"], ["host_metrics", "🖥️", "CPU, memory, disk of the machine"]], p: [["memory_limiter", "🛑", "emergency brake"], ["filter", "🗑️", "throws out health checks"], ["redaction", "🖍️", "blacks out card numbers"], ["tail_sampling", "🎲", "keeps errors and slow ones"]], e: [["otlp_http", "🔭", "to the backend"], ["otlp_http/new", "🆕", "to a second backend, to compare"], ["debug", "🖨️", "to the screen"]] };
    const st = { r: ["otlp"], p: ["memory_limiter"], e: ["otlp_http"] };
    const col = (k, t) => `<div><b class="hand">${t}</b><div class="pick" data-k="${k}" style="grid-template-columns:1fr;margin-top:4px">${P[k].map(([n, e, d]) => `<button type="button" data-n="${n}">${e} <b>${n}</b><br><small>${d}</small></button>`).join("")}</div></div>`;
    el.innerHTML = `<div class="cols c3">${col("r", "📥 Receivers")}${col("p", "🧹 Processors")}${col("e", "📤 Exporters")}</div><div class="cols"><pre class="tty" style="min-height:0"></pre><div><div class="row"><button type="button" class="btn accent go">📨 Send 100 traces through</button></div><div class="trk"></div><div class="say"></div></div></div>`;
    const y = (a) => "[" + a.join(", ") + "]";
    const paint = () => {
      qa(".pick", el).forEach((g) => qa("button", g).forEach((b) => b.classList.toggle("on", st[g.dataset.k].includes(b.dataset.n))));
      q(".tty", el).innerHTML = OB.hl(`service:\n  pipelines:\n    traces:\n      receivers: ${y(st.r)}\n      processors: ${y(st.p)}\n      exporters: ${y(st.e)}`, "yaml");
      q(".trk", el).innerHTML = ""; const s = q(".say", el); s.className = "say"; s.innerHTML = "Processors run in the order in which you tap them. Then send something through.";
    };
    qa(".pick button", el).forEach((b) => b.addEventListener("click", () => { const k = b.closest(".pick").dataset.k, n = b.dataset.n, i = st[k].indexOf(n); i >= 0 ? st[k].splice(i, 1) : st[k].push(n); paint(); }));
    q(".go", el).addEventListener("click", () => {
      const s = q(".say", el), t = q(".trk", el), out = (c, m) => { s.className = "say " + c; s.innerHTML = m; };
      t.innerHTML = "";
      if (!st.r.length) return out("bad", "Without a receiver the Collector won't even start: <code>must have at least one receiver</code>.");
      if (!st.e.length) return out("bad", "Without an exporter the Collector won't start: <code>must have at least one exporter</code>.");
      if (st.r.includes("file_log") || st.r.includes("host_metrics")) return out("bad", `This is a pipeline for <b>traces</b>. <code>${st.r.find((x) => x !== "otlp")}</code> only supplies ${st.r.includes("file_log") ? "logs" : "metrics"}, so the Collector refuses to start: <code>telemetry type is not supported</code>. It needs its own pipeline.`);
      let n = 100, health = 60, cards = 3, notes = []; const chip = (x, c) => (t.innerHTML += `<span style="--c:var(--n-${c})">${x}</span>`);
      chip("100 in", "blue");
      st.p.forEach((p) => { if (p === "filter") { n -= health; health = 0; chip("filter → " + n, "orange"); } else if (p === "tail_sampling") { if (health) notes.push("You let <code>tail_sampling</code> do work for health checks. Put <code>filter</code> in front of it."); n = 5 + Math.round((n - 5) * 0.1); chip("sampling → " + n, "purple"); health *= 0.1; } else if (p === "redaction") { cards = 0; chip("cards blacked out", "pink"); } else chip("limiter ok", "red"); });
      chip(`${n} × ${st.e.length} out`, "green");
      if (st.p.includes("memory_limiter") && st.p[0] !== "memory_limiter") notes.push("<code>memory_limiter</code> belongs in <b>first</b> place: it has to brake before the others do work.");
      if (!st.p.includes("memory_limiter")) notes.push("Without <code>memory_limiter</code> a flood of data will knock the Collector over.");
      if (cards) notes.push(`${cards} card numbers have just left the building! <code>redaction</code> would have helped.`);
      if (health > 1) notes.push("Over half of it is <code>GET /healthz</code>. Boring and expensive.");
      if (st.e.length > 1 && st.e.includes("otlp_http/new")) notes.push("Two backends at once: that's how you move house without stress.");
      if (st.e.length === 1 && st.e[0] === "debug") notes.push("It only goes to the screen. Nothing is stored.");
      const good = st.p[0] === "memory_limiter" && !cards && health < 1 && st.p.includes("tail_sampling") && st.e.some((x) => x !== "debug") && !notes.some((x) => x.includes("in front of it"));
      out(good ? "good" : "warn", (good ? "🏆 <b>A pipeline to be proud of.</b> " : "") + (notes.join("<br>") || "Runs!")); if (good) OB.confetti(60);
    });
    paint();
  };

  /* ---------- config doctor ---------- */
  L.doctor = (el) => {
    const C = [
      { s: "The filter does nothing. Health checks arrive anyway.", y: `receivers:
  otlp: { protocols: { grpc: { endpoint: 0.0.0.0:4317 } } }
processors:
  memory_limiter: { check_interval: 1s, limit_percentage: 80 }
  filter/health:
    trace_conditions: ['span.attributes["url.path"] == "/healthz"']
exporters:
  otlp_http: { endpoint: "https://backend.example:4318" }
service:
  pipelines:
    traces:
      receivers: [otlp]
      processors: [memory_limiter]
      exporters: [otlp_http]`, ok: 13, w: "<code>filter/health</code> is defined, but it's not on the duty roster. Right: <code>processors: [memory_limiter, filter/health]</code>." },
      { s: "Runs in Docker. All other containers get “connection refused”.", y: `receivers:
  otlp:
    protocols:
      grpc:
        endpoint: localhost:4317
      http:
        endpoint: 0.0.0.0:4318
exporters:
  debug: {}
service:
  pipelines:
    traces: { receivers: [otlp], exporters: [debug] }`, ok: 5, w: "<code>localhost</code> inside a container means “only me”. For the others: <code>0.0.0.0:4317</code>." },
      { s: "The exporter reports strange protocol errors.", y: `receivers:
  otlp: { protocols: { http: { endpoint: 0.0.0.0:4318 } } }
exporters:
  otlp_http:
    endpoint: http://lgtm:4317
    sending_queue:
      enabled: true
service:
  pipelines:
    traces: { receivers: [otlp], exporters: [otlp_http] }`, ok: 5, w: "HTTP at the gRPC door. <code>otlp_http</code> wants port <b>4318</b>. (Or use <code>otlp_grpc</code> with 4317.)" },
      { s: "Since yesterday half the traces have been incomplete. Three Collectors run behind an ordinary load balancer.", y: `receivers:
  otlp: { protocols: { grpc: { endpoint: 0.0.0.0:4317 } } }
processors:
  memory_limiter: { check_interval: 1s, limit_percentage: 80 }
  tail_sampling:
    decision_wait: 30s
    policies:
      - { name: errors, type: status_code, status_code: { status_codes: [ERROR] } }
exporters:
  otlp_http: { endpoint: "https://backend.example:4318" }
service:
  pipelines:
    traces: { receivers: [otlp], processors: [memory_limiter, tail_sampling], exporters: [otlp_http] }`, ok: 5, w: "<code>tail_sampling</code> needs <b>all</b> spans of a trace in one place. In front of it there has to be a layer with the <code>load_balancing</code> exporter, sorted by trace ID." },
      { s: "All customers have disappeared. Only health checks arrive.", y: `receivers:
  otlp: { protocols: { grpc: { endpoint: 0.0.0.0:4317 } } }
processors:
  filter/health:
    trace_conditions:
      - span.attributes["url.path"] != "/healthz"
exporters:
  otlp_http: { endpoint: "https://backend.example:4318" }
service:
  pipelines:
    traces: { receivers: [otlp], processors: [filter/health], exporters: [otlp_http] }`, ok: 6, w: "In <code>filter</code> a match means <b>drop</b>. With <code>!=</code> you throw away everything that is <b>not</b> a health check. Right: <code>==</code>." },
    ];
    let i = 0, score = 0, miss = 0;
    const show = () => {
      const c = C[i]; miss = 0;
      el.innerHTML = `<div class="say warn"><b>Patient ${i + 1} of ${C.length}:</b> ${c.s}</div><div class="ed"><div class="scr" style="min-height:0"><pre style="pointer-events:auto;cursor:pointer">${OB.hl(c.y, "yaml")}</pre></div></div><div class="say">👆 Tap the line that's wrong.</div><div class="row"><button type="button" class="btn sm nx" hidden>Next patient ▶</button><button type="button" class="btn sm ghost tip">💡 Show me</button></div>`;
      const say = qa(".say", el)[1], nx = q(".nx", el);
      const solve = (own) => { qa(".ln", el).forEach((l) => (l.style.outline = +l.dataset.n === c.ok ? "2px solid #8ff0b4" : "")); if (own) score++; say.className = "say good"; say.innerHTML = `${own ? "🩺 <b>Correct!</b> " : ""}${c.w}`; nx.hidden = false; q(".tip", el).hidden = true; nx.textContent = i < C.length - 1 ? "Next patient ▶" : "See the result"; };
      qa(".ln", el).forEach((l) => l.addEventListener("click", () => { if (!nx.hidden) return; if (+l.dataset.n === c.ok) solve(miss < 2); else { miss++; l.style.outline = "2px solid #ff8f9a"; say.className = "say bad"; say.innerHTML = "This line's healthy. Read the symptom once more."; } }));
      q(".tip", el).addEventListener("click", () => solve(false));
      nx.addEventListener("click", () => { i++; if (i < C.length) return show(); el.innerHTML = `<div class="say good"><b>${score} of ${C.length} healed.</b> ${score >= 4 ? "Doctor Otter is impressed! 🩺🏆" : "The others get well too, with practice."}</div><button type="button" class="btn sm">↺ Again</button>`; if (score >= 4) OB.confetti(60); q("button", el).addEventListener("click", () => { i = score = 0; show(); }); });
    };
    show();
  };
})();
