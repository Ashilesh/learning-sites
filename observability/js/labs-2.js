/* Hands-on labs 2/2: ottl, sampling, slo, mystery, cost, advisor */
(function () {
  const L = OB.labs, esc = OB.esc, H = OB.H, { q, qa } = H;

  /* ---------- a small OTTL interpreter ----------
     understands: paths, "text", numbers, nil, true/false, == != < > <= >=, and / or / not, ( ),
     set, delete_key, delete_matching_keys, keep_keys, replace_pattern, IsMatch, Concat, ToUpperCase, ToLowerCase, Len */
  const Ottl = (OB.Ottl = (() => {
    function lex(s) {
      const out = [], re = /\s*(?:("(?:[^"\\]|\\.)*")|(-?\d+(?:\.\d+)?)|(==|!=|<=|>=|<|>)|([A-Za-z_][\w]*(?:\.[A-Za-z_]\w*)*)|([()[\],]))/y;
      let i = 0;
      while (i < s.length) {
        if (/^\s*$/.test(s.slice(i))) break;
        re.lastIndex = i;
        const m = re.exec(s);
        if (!m) throw new Error(`I don't understand “${s.slice(i).trim().slice(0, 12)}…”`);
        i = re.lastIndex;
        out.push(m[1] ? { k: "str", v: m[1].slice(1, -1).replace(/\\(["\\])/g, "$1") } : m[2] ? { k: "num", v: +m[2] } : m[3] ? { k: "op", v: m[3] } : m[4] ? { k: "id", v: m[4] } : { k: m[5], v: m[5] });
      }
      return out;
    }
    const CONST = { nil: null, true: true, false: false, STATUS_CODE_UNSET: "UNSET", STATUS_CODE_OK: "OK", STATUS_CODE_ERROR: "ERROR" };
    function parser(t) {
      let i = 0;
      const peek = () => t[i] || { k: "end", v: "the end" }, next = () => t[i++] || { k: "end", v: "the end" };
      const need = (k) => { const n = next(); if (n.k !== k) throw new Error(`Expected “${k}”, found “${n.v}”`); return n; };
      function value() {
        const n = next();
        if (n.k === "str" || n.k === "num") return { lit: n.v };
        if (n.k === "[") { const a = []; while (peek().k !== "]") { a.push(value()); if (peek().k === ",") next(); else break; } need("]"); return { arr: a }; }
        if (n.k !== "id") throw new Error(`Expected a value, found “${n.v}”`);
        if (n.v in CONST) return { lit: CONST[n.v] };
        if (peek().k === "(") { next(); const a = []; while (peek().k !== ")") { a.push(value()); if (peek().k === ",") next(); else break; } need(")"); return { fn: n.v, a }; }
        if (peek().k === "[") { next(); const key = need("str").v; need("]"); return { path: n.v, key }; }
        return { path: n.v };
      }
      const or = () => { let a = and(); while (peek().v === "or" && peek().k === "id") { next(); a = { or: [a, and()] }; } return a; };
      const and = () => { let a = not(); while (peek().v === "and" && peek().k === "id") { next(); a = { and: [a, not()] }; } return a; };
      function not() {
        if (peek().k === "id" && peek().v === "not") { next(); return { not: not() }; }
        if (peek().k === "(") { next(); const a = or(); need(")"); return a; }
        const a = value();
        if (peek().k === "op") { const o = next().v; return { cmp: o, a, b: value() }; }
        return a;
      }
      return { value, or, peek, next, done: () => { if (i < t.length) throw new Error(`“${t[i].v}” is in the wrong place`); } };
    }
    const bag = (e, s) => { if (e.path === "span.attributes") return s.attributes; if (e.path === "resource.attributes") return s.resource; return null; };
    const F = {
      IsMatch: (s, a) => new RegExp(a[1]).test(String(a[0] ?? "")), Concat: (s, a) => a[0].map((x) => (x == null ? "" : x)).join(a[1]), ToUpperCase: (s, a) => String(a[0]).toUpperCase(), ToLowerCase: (s, a) => String(a[0]).toLowerCase(), Len: (s, a) => (a[0] == null ? 0 : a[0].length),
    };
    function ev(e, s) {
      if ("lit" in e) return e.lit;
      if (e.arr) return e.arr.map((x) => ev(x, s));
      if (e.or) return !!(ev(e.or[0], s) || ev(e.or[1], s));
      if (e.and) return !!(ev(e.and[0], s) && ev(e.and[1], s));
      if (e.not) return !ev(e.not, s);
      if (e.cmp) { const a = ev(e.a, s), b = ev(e.b, s); switch (e.cmp) { case "==": return a === b; case "!=": return a !== b; } if (a == null || b == null || typeof a !== typeof b) return false; return e.cmp === "<" ? a < b : e.cmp === ">" ? a > b : e.cmp === "<=" ? a <= b : a >= b; }
      if (e.fn) { if (!F[e.fn]) throw new Error(`I don't know the function “${e.fn}”`); return F[e.fn](s, e.a.map((x) => ev(x, s))); }
      const b = bag(e, s);
      if (b) return e.key == null ? b : b[e.key];
      if (e.path === "span.name") return s.name; if (e.path === "span.status.code") return s.status;
      throw new Error(`I don't know the path “${e.path}”. Try span.name, span.attributes["…"], span.status.code or resource.attributes["…"]`);
    }
    function put(e, s, v) {
      const b = bag(e, s);
      if (b && e.key != null) { b[e.key] = v; return; }
      if (e.path === "span.name") { s.name = v; return; } if (e.path === "span.status.code") { s.status = v; return; }
      throw new Error("I can't write there");
    }
    /** one transform statement: function(…) [where condition] */
    function statement(src) {
      const p = parser(lex(src)), f = p.value();
      if (!f.fn) throw new Error("A rule starts with a function, such as set(…) or delete_key(…)");
      let w = null; if (p.peek().v === "where") { p.next(); w = p.or(); } p.done();
      const E = { set: 2, delete_key: 2, delete_matching_keys: 2, keep_keys: 2, replace_pattern: 3 };
      if (!(f.fn in E)) throw new Error(/^[A-Z]/.test(f.fn) ? `“${f.fn}” only calculates something. At the start you need a lower-case function such as set(…)` : `I don't know the function “${f.fn}”`);
      if (f.a.length !== E[f.fn]) throw new Error(`${f.fn} needs ${E[f.fn]} values, not ${f.a.length}`);
      return (s) => {
        if (w && !ev(w, s)) return false;
        if (f.fn === "set") { const v = ev(f.a[1], s); if (v != null) put(f.a[0], s, v); return true; }
        if (f.fn === "replace_pattern") { const v = ev(f.a[0], s); if (v == null) return false; put(f.a[0], s, String(v).replace(new RegExp(ev(f.a[1], s), "g"), ev(f.a[2], s).replace(/\$\$/g, "$"))); return true; }
        const b = bag(f.a[0], s); if (!b) throw new Error(`${f.fn} needs span.attributes or resource.attributes in first place`);
        const k = ev(f.a[1], s); if (f.fn === "delete_key") delete b[k]; else Object.keys(b).forEach((x) => { if (f.fn === "keep_keys" ? !k.includes(x) : new RegExp(k).test(x)) delete b[x]; }); return true;
      };
    }
    function condition(src) { const p = parser(lex(src)), c = p.or(); p.done(); return (s) => !!ev(c, s); }
    return { statement, condition };
  })());

  L.ottl = (el) => {
    const SP = [
      { name: "GET /healthz", status: "UNSET", attributes: { "url.path": "/healthz", "http.response.status_code": 200 }, resource: { "service.name": "orders" } },
      { name: "GET /orders/4711", status: "UNSET", attributes: { "url.path": "/orders/4711", "url.full": "https://pizza.example/orders/4711?card=4111111111111111", "customer.id": "cat-8123", "http.response.status_code": 200 }, resource: { "service.name": "orders", enviroment: "prod" } },
      { name: "POST /charge", status: "ERROR", attributes: { "url.path": "/charge", "http.response.status_code": 503, "customer.id": "cat-77" }, resource: { "service.name": "payments" } },
    ];
    const EX = [
      ["🗑️ Drop health checks", 'span.attributes["url.path"] == "/healthz"', ""],
      ["🖍️ Hide card numbers", "", 'replace_pattern(span.attributes["url.full"], "card=[0-9]+", "card=****")'],
      ["🏷️ Fix a typo", "", 'set(resource.attributes["deployment.environment.name"], resource.attributes["enviroment"]) where resource.attributes["enviroment"] != nil\ndelete_key(resource.attributes, "enviroment")'],
      ["🧹 Tidy up names", "", 'replace_pattern(span.name, "/orders/[0-9]+", "/orders/{id}")'],
      ["🧩 Everything", 'span.attributes["url.path"] == "/healthz"', 'replace_pattern(span.attributes["url.full"], "card=[0-9]+", "card=****")\nreplace_pattern(span.name, "/orders/[0-9]+", "/orders/{id}")\nset(span.attributes["alert.team"], "payments") where span.status.code == STATUS_CODE_ERROR\ndelete_key(span.attributes, "customer.id")'],
      ["🙃 The classic mistake", 'span.attributes["url.path"] != "/healthz"', ""],
    ];
    el.innerHTML = `<div class="chips">${EX.map((e, i) => `<button type="button" data-i="${i}">${e[0]}</button>`).join("")}</div><label for="ot1">🗑️ filter · trace_conditions (one per line, a match is <b>dropped</b>)</label><textarea id="ot1" spellcheck="false" style="min-height:52px" rows="2"></textarea><label for="ot2">✂️ transform · trace_statements (one per line)</label><textarea id="ot2" spellcheck="false" rows="4" style="min-height:104px"></textarea><div class="say"></div><div class="res"></div>`;
    const [f, t] = qa("textarea", el), say = q(".say", el), res = q(".res", el);
    const show = (a, b) => { const keys = [...new Set([...Object.keys(a), ...Object.keys(b)])]; return keys.map((k) => { const x = a[k], y = b[k]; return x === y ? `${esc(k)}: ${esc(JSON.stringify(x))}` : y === undefined ? `<span class="r">− ${esc(k)}: ${esc(JSON.stringify(x))}</span>` : x === undefined ? `<span class="g">+ ${esc(k)}: ${esc(JSON.stringify(y))}</span>` : `<span class="r">− ${esc(k)}: ${esc(JSON.stringify(x))}</span>\n<span class="g">+ ${esc(k)}: ${esc(JSON.stringify(y))}</span>`; }).join("\n"); };
    const run = () => {
      const lines = (x) => x.value.split("\n").map((l, i) => [l.trim().replace(/^- /, ""), i + 1]).filter((l) => l[0] && !l[0].startsWith("#"));
      let errs = []; const comp = (arr, fn, what) => arr.map(([s, n]) => { try { return fn(s); } catch (e) { errs.push(`<b>${what}, line ${n}:</b> ${esc(e.message)}`); return null; } }).filter(Boolean);
      const cs = comp(lines(f), Ottl.condition, "filter"), ss = comp(lines(t), Ottl.statement, "transform"); let drop = 0, touched = 0;
      res.innerHTML = SP.map((o) => {
        const s = JSON.parse(JSON.stringify(o)); let gone = false;
        try { gone = cs.some((c) => c(s)); if (!gone) ss.forEach((x) => { x(s); }); } catch (e) { errs.push(esc(e.message)); }
        if (gone) { drop++; return `<div class="mono" style="opacity:.55"><span class="r"><b>🗑️ dropped:</b> ${esc(o.name)}</span></div>`; }
        const flat = (z) => ({ name: z.name, "status.code": z.status, ...Object.fromEntries(Object.entries(z.resource).map(([k, v]) => ["resource · " + k, v])), ...z.attributes }), A = flat(o), B = flat(s);
        if (JSON.stringify(A) !== JSON.stringify(B)) touched++;
        return `<div class="mono">${show(A, B)}</div>`;
      }).join("");
      errs = [...new Set(errs)];
      say.className = "say " + (errs.length ? "bad" : drop === 2 && !cs.length ? "warn" : drop >= 2 ? "bad" : "good");
      say.innerHTML = errs.length ? errs.join("<br>") : drop >= 2 ? `😱 ${drop} of 3 spans thrown away, only the health check is left. <b>A match means drop!</b> Turn <code>!=</code> into <code>==</code>.` : `${drop} dropped, ${touched} changed, ${3 - drop - touched} untouched.`;
    };
    [f, t].forEach((x) => x.addEventListener("input", () => { qa(".chips button", el).forEach((b) => b.classList.remove("on")); run(); }));
    qa(".chips button", el).forEach((b) => b.addEventListener("click", () => { qa(".chips button", el).forEach((x) => x.classList.toggle("on", x === b)); const e = EX[+b.dataset.i]; f.value = e[1]; t.value = e[2]; run(); }));
    q(".chips button", el).click();
  };

  /* ---------- head against tail sampling ---------- */
  L.sampling = (el) => {
    const R = H.rnd(21), T = [...Array(400)].map(() => { const r = R(); return { k: r < 0.02 ? "e" : r < 0.06 ? "s" : "", dice: R() }; });
    el.innerHTML = `<div class="row"><button type="button" class="btn sm on" data-m="head">🎲 Head</button><button type="button" class="btn sm blue" data-m="tail">🔎 Tail</button></div><label for="sm1">Share of <span class="w">all</span> traces to keep: <b class="v"></b></label><input id="sm1" type="range" min="1" max="100" value="10"><div class="dots">${T.map((t) => `<i class="${t.k}"></i>`).join("")}</div><p class="muted hand">🟢 normal · 🔴 error · 🟠 slow · faded = thrown away</p><div class="kv"></div><div class="say"></div>`;
    let m = "head"; const r = q("input", el), dots = qa(".dots i", el), tot = { e: T.filter((t) => t.k === "e").length, s: T.filter((t) => t.k === "s").length };
    const paint = () => {
      const p = r.value / 100, keep = T.map((t) => t.dice < p || (m === "tail" && t.k)), n = keep.filter(Boolean).length, e = T.filter((t, i) => t.k === "e" && keep[i]).length, s = T.filter((t, i) => t.k === "s" && keep[i]).length;
      dots.forEach((d, i) => d.classList.toggle("x", !keep[i])); q(".v", el).textContent = r.value + " %"; q(".w", el).textContent = m === "head" ? "all" : "the normal";
      qa("[data-m]", el).forEach((b) => b.classList.toggle("on", b.dataset.m === m));
      q(".kv", el).innerHTML = [[`${n} / 400`, "kept", "blue"], [`${e} / ${tot.e}`, "errors found", e === tot.e ? "green" : "red"], [`${s} / ${tot.s}`, "slow ones found", s === tot.s ? "green" : "orange"], [m === "head" ? "≈ 0" : "all 400", "in the Collector's memory", m === "head" ? "green" : "yellow"]].map(([a, b, c]) => `<div style="--c:var(--n-${c})"><b>${a}</b><span>${b}</span></div>`).join("");
      const sy = q(".say", el); sy.className = "say " + (m === "tail" ? "good" : e < tot.e ? "bad" : "warn");
      sy.innerHTML = m === "tail" ? `Every error and every snail is there, plus a few normal ones to compare. The price: the Collector has to keep <b>all</b> traces for about 30 seconds.` : e < tot.e ? `The dice doesn't care what's interesting: ${tot.e - e} of ${tot.e} errors are gone for good.` : `At ${r.value} % you were lucky, or you're keeping nearly everything. That gets expensive.`;
    };
    qa("[data-m]", el).forEach((b) => b.addEventListener("click", () => { m = b.dataset.m; paint(); })); r.addEventListener("input", paint); paint();
  };

  /* ---------- error budget ---------- */
  L.slo = (el) => {
    const G = [99, 99.5, 99.9, 99.95, 99.99]; let g = 99.9, used = 0, day = 0, log = [];
    const DAYM = 1440, tot = () => (30 * DAYM * (100 - g)) / 100, t = (m) => (m >= 120 ? Math.floor(m / 60) + " h " + Math.round(m % 60) + " min" : m >= 10 ? m.toFixed(0) + " min" : m.toFixed(1) + " min");
    el.innerHTML = `<b class="hand">🎯 Our goal</b><div class="chips">${G.map((x) => `<button type="button" data-g="${x}">${x} %</button>`).join("")}</div><div class="kv"></div><div class="meter"><i></i></div><div class="row"><button type="button" class="btn sm" data-a="bug">🐛 Faulty release: 10 % errors for 1 h</button><button type="button" class="btn sm red" data-a="down">💥 Everything down for 20 min</button><button type="button" class="btn sm orange" data-a="slow">🐌 0.5 % errors for a day</button><button type="button" class="btn sm ghost" data-a="day">😌 Five quiet days</button><button type="button" class="btn sm ghost" data-a="new">↺ New month</button></div><div class="say"></div><div class="trk"></div>`;
    const E = { bug: [10, 60, "🐛 1 h × 10 %"], down: [100, 20, "💥 20 min × 100 %"], slow: [0.5, 1440, "🐌 1 day × 0.5 %"] };
    let last = "";
    const paint = () => {
      const T = tot(), left = 1 - used / T, burn = day ? (used / T) / (day / 30) : 0;
      qa("[data-g]", el).forEach((b) => b.classList.toggle("on", +b.dataset.g === g));
      q(".kv", el).innerHTML = [[t(T), "budget for 30 days", "blue"], [t(Math.max(0, T - used)), "still left", left > 0.5 ? "green" : left > 0 ? "yellow" : "red"], ["day " + Math.min(30, day.toFixed(0)), "of 30", "purple"], [burn.toFixed(1), "average burn rate", burn > 1 ? "red" : "green"]].map(([a, b, c]) => `<div style="--c:var(--n-${c})"><b>${a}</b><span>${b}</span></div>`).join("");
      const m = q(".meter i", el); m.style.width = Math.max(0, left * 100) + "%"; m.style.setProperty("--mc", left > 0.5 ? "var(--green)" : left > 0.2 ? "var(--yellow)" : "var(--red)");
      q(".trk", el).innerHTML = log.map((x) => `<span>${x}</span>`).join("") || `<span style="--c:var(--card);color:var(--ink)">no incidents yet</span>`;
      const s = q(".say", el); s.className = "say " + (left <= 0 ? "bad" : left < 0.4 ? "warn" : "good");
      s.innerHTML = last + (left <= 0 ? "<b>Budget used up!</b> As agreed: no new features, only repairs." : day >= 30 ? `<b>Month's over with ${(left * 100).toFixed(0)} % left.</b> ${left > 0.8 ? "Maybe you can be more daring." : "Just right!"}` : left < 0.4 ? "It's getting tight. Better small, careful releases now." : "Plenty left. Off you go, try something new!");
    };
    qa("[data-g]", el).forEach((b) => b.addEventListener("click", () => { g = +b.dataset.g; last = ""; paint(); }));
    qa("[data-a]", el).forEach((b) => b.addEventListener("click", () => {
      const a = b.dataset.a; last = "";
      if (a === "new") { used = day = 0; log = []; }
      else if (day >= 30) last = "The month is over. Start a new one. ";
      else if (a === "day") day = Math.min(30, day + 5);
      else { const [p, mins, n] = E[a], cost = (p / 100) * mins; used += cost; day = Math.min(30, day + Math.max(1, mins / 1440)); log.push(n); last = `That cost <b>${t(cost)}</b>. While it lasted, the burn rate was <b>${H.n(p / (100 - g))}</b>${p / (100 - g) >= 14.4 ? " → 📟 wakes somebody up" : p / (100 - g) >= 1 ? " → 🎫 a ticket, nobody has to get up" : " → no alarm"}. `; }
      paint();
    }));
    paint();
  };

  /* ---------- the detective game ---------- */
  L.mystery = (el) => {
    const V = (n) => `var(--n-${n})`;
    const CASES = [
      { t: "🥶 Case 1: the cold pizza", intro: "Friday, 19:40. “My order takes for ever!” But <b>not for everybody</b>.", truth: "coupon", clues: {
        metric: "p95 of <code>POST /orders</code>: 0.4 s → <b>4.8 s, since 19:30 on the dot</b>. p50 unchanged: 0.3 s. Errors: 0 %. So: few people, but badly hit.",
        changes: "18:05 new oven software (kitchen) · <b>19:30 coupon HAPPYHOUR switched on</b> (marketing) · 19:35 more couriers on duty",
        group: "By region: all the same. By version: all the same. By <code>pizza.coupon.code</code>: <b>97 % of the slow orders have HAPPYHOUR</b>, of the fast ones 4 %.",
        trace: { title: "A slow order", id: "9c1f0e7ab2d34c56a0b1c2d3e4f50617", spans: [{ n: "POST /orders", svc: "orders", s: 0, d: 4800, at: { "pizza.coupon.code": "HAPPYHOUR" } }, { n: "apply coupon", svc: "orders", s: 20, d: 4420, p: 0, at: { "coupon.rows_checked": "212,000" }, t: "Checks <b>every order ever placed</b> to see whether the coupon was used before." }, { n: "SELECT orders", svc: "postgres", s: 40, d: 4380, p: 1, at: { "db.query.text": "SELECT * FROM orders WHERE coupon = ?" } }, { n: "POST /charge", svc: "payments", s: 4450, d: 300, p: 0 }] },
        logs: "19:41:07 WARN orders “slow query” duration_ms=4380 db.query.summary=“SELECT orders” rows_examined=212000 trace_id=9c1f…" },
        sus: [["oven", "🔥 The new oven software"], ["coupon", "🎟️ The coupon"], ["bank", "🏦 The bank is slow"], ["traffic", "📈 Too many customers"]],
        why: "The coupon check had no index and read 212,000 rows per order. First aid: coupon off. Cure: an index on <code>coupon</code>.", no: { oven: "The oven software came at 18:05, but the trouble began at 19:30. And the kitchen isn't even in the long bar.", bank: "0.3 s, as always. Look at the trace.", traffic: "Then <b>everybody</b> would be slow. p50 hasn't moved." } },
      { t: "📢 Case 2: the loud gateway", intro: "Monday, 12:10. The alarm is shouting: “<b>gateway: 38 % errors!</b>” The gateway team swears it's innocent.", truth: "payments", clues: {
        metric: "Errors: gateway 38 %, orders 38 %, <b>payments 41 %</b>, kitchen 0 %, couriers 0 %. Since 12:02, rising slowly.",
        changes: "11:20 gateway: new logo · <b>12:00 payments 3.1.0</b> · 12:05 kitchen: new menu",
        group: "By <code>service.version</code> of payments: 3.0.9 → 0 % errors, <b>3.1.0 → 82 %</b>. Half of the pods are already new.",
        trace: { title: "A failed order", id: "7a083d5c9e1b4f62a8d7c6b5a4938271", spans: [{ n: "POST /pay", svc: "gateway", s: 0, d: 5040, err: true, at: { "error.type": "502" }, t: "Shouts loudest, but only passes the error on." }, { n: "pay order", svc: "orders", s: 10, d: 5020, p: 0, err: true }, { n: "POST /charge", svc: "payments", s: 20, d: 5000, p: 1, err: true, at: { "service.version": "3.1.0", "error.type": "pool_timeout" }, t: "Waits 5 s for a database connection and gives up." }] },
        logs: "12:09:51 ERROR payments “no free connection” error.type=pool_timeout <b>pool.size=2</b> pool.waiting=64 service.version=3.1.0" },
        sus: [["gateway", "🚪 The gateway"], ["payments", "💳 payments 3.1.0"], ["db", "🗄️ The database is dead"], ["kitchen", "🍕 The new menu"]],
        why: "Somebody had left <code>pool.size=2</code> in from testing. First aid: roll back to 3.0.9. The gateway was only the <b>loudest victim</b>.", no: { gateway: "It only passes on what it gets from below. Go down the trace.", db: "Version 3.0.9 uses the same database and has 0 % errors.", kitchen: "0 % errors, and not even in the trace." } },
      { t: "🌙 Case 3: the silence", intro: "Wednesday, 08:15. No alerts all night, the error chart is flat at zero. “What a lovely night!” says Otto. Really?", truth: "collector", clues: {
        metric: "Errors: 0. Requests: <b>also 0, since 02:14</b>. For every service, at exactly the same moment.",
        changes: "02:10 <b>automatic certificate renewal</b> · otherwise nothing",
        group: "By service: all at zero. By region: all at zero. There's nothing to group.",
        trace: null, traceTxt: "Last trace: 02:14:03. After that: nothing at all. But the till in the shop says: <b>211 pizzas sold since then</b>.",
        logs: "From the Collector's own log: 02:14:09 error “Exporting failed. Will retry” <b>x509: certificate signed by unknown authority</b> · 02:31:40 error “sending queue is full” dropped_items=8192" },
        sus: [["shop", "🏚️ The shop is down"], ["nobody", "😴 Nobody ordered"], ["collector", "📮 The Collector can't deliver"], ["hacker", "🦹 A hacker"]],
        why: "The new certificate came from an authority the Collector doesn't know. Data was dropped from 02:31 on. What was missing: an alert on “nothing's coming in any more” ({{ch:watch-watcher}}).", no: { shop: "The till has sold 211 pizzas. The shop's fine!", nobody: "211 sold pizzas disagree.", hacker: "No trace of one. Don't suspect people before you've read the logs." } },
    ];
    const ACT = [["metric", "📈 Look at the metrics", 2], ["changes", "🗓️ What has changed?", 2], ["group", "🔀 Group: who's affected?", 3], ["trace", "🧵 Open a trace", 3], ["logs", "📜 Read the logs of this trace", 4]];
    let c = 0, total = 0;
    const open = () => {
      const K = CASES[c], seen = new Set(); let min = 0, done = false;
      el.innerHTML = `<div class="chips">${CASES.map((x, i) => `<button type="button" class="${i === c ? "on" : ""}" data-c="${i}">${x.t}</button>`).join("")}</div><div class="say warn">${K.intro}</div><div class="kv"></div><b class="hand">🔍 Where do you look?</b><div class="row" style="margin-top:6px">${ACT.map(([k, n, m]) => `<button type="button" class="btn sm" data-k="${k}">${n} <small>· ${m} min</small></button>`).join("")}</div><div class="board"></div><b class="hand">👉 Who was it?</b><div class="pick" style="margin-top:6px">${K.sus.map(([k, n]) => `<button type="button" data-s="${k}">${n}</button>`).join("")}</div><div class="say res">Collect at least two clues before you accuse anybody.</div>`;
      const kv = () => (q(".kv", el).innerHTML = `<div style="--c:${V(min > 12 ? "red" : min > 7 ? "yellow" : "green")}"><b>${min} min</b><span>passed</span></div><div style="--c:${V("orange")}"><b>${H.n(min * 14)}</b><span>${c === 2 ? "minutes × pizzas nobody's watching" : "cats have waited"}</span></div><div style="--c:${V("blue")}"><b>${seen.size} / 5</b><span>clues</span></div>`);
      kv();
      qa("[data-c]", el).forEach((b) => b.addEventListener("click", () => { c = +b.dataset.c; open(); }));
      qa("[data-k]", el).forEach((b) => b.addEventListener("click", () => {
        const k = b.dataset.k; if (seen.has(k) || done) return; seen.add(k); b.disabled = true; min += ACT.find((a) => a[0] === k)[2]; kv();
        const d = document.createElement("div"), i = ACT.findIndex((a) => a[0] === k);
        if (k === "trace" && K.clues.trace) H.drawTrace(d, K.clues.trace);
        else { d.className = "clue"; d.style.setProperty("--c", `var(--${["blue", "pink", "purple", "teal", "orange"][i]})`); d.innerHTML = `<b>${ACT[i][1]}</b><br>${k === "trace" ? K.clues.traceTxt : K.clues[k]}`; }
        q(".board", el).append(d);
      }));
      qa("[data-s]", el).forEach((b) => b.addEventListener("click", () => {
        if (done) return; const r = q(".res", el), s = b.dataset.s;
        if (seen.size < 2) { r.className = "say res warn"; r.innerHTML = "Hold on! Accusing somebody after a single look is guessing. Collect at least two clues."; return; }
        if (s !== K.truth) { min += 6; kv(); b.disabled = true; r.className = "say res bad"; r.innerHTML = `❌ ${K.no[s]} <b>6 minutes lost.</b>`; return; }
        done = true; b.classList.add("on"); const stars = min <= 7 ? 3 : min <= 12 ? 2 : 1; total += stars;
        r.className = "say res good"; r.innerHTML = `${"⭐".repeat(stars)} <b>Case solved in ${min} minutes!</b><br>${OB.links(K.why)}${c < 2 ? `<br><button type="button" class="btn sm nx" style="margin-top:8px">Next case ▶</button>` : ""}`;
        OB.confetti(60); const nx = q(".nx", el); if (nx) nx.addEventListener("click", () => { c++; open(); });
      }));
    };
    open();
  };

  /* ---------- cost ---------- */
  L.cost = (el) => {
    const S = [["rps", "🍕 Requests per second", 10, 2000, 10, 300], ["spans", "🧵 Spans per request", 2, 60, 1, 18], ["samp", "🎲 Traces kept (%)", 1, 100, 1, 100], ["logs", "📜 Log lines per request", 0, 40, 1, 12], ["size", "📏 Bytes per log line", 100, 3000, 50, 700], ["series", "📈 Time series (thousands)", 1, 2000, 1, 150]];
    el.innerHTML = `<div class="cols"><div>${S.map(([k, n, a, b, s, v]) => `<label for="cs-${k}">${n}: <b data-v="${k}"></b></label><input id="cs-${k}" type="range" min="${a}" max="${b}" step="${s}" value="${v}" data-k="${k}">`).join("")}</div><div><div class="kv"></div><div class="res"></div><div class="row"><button type="button" class="btn sm green">✂️ Save sensibly</button><button type="button" class="btn sm ghost">↺ Back</button></div><div class="say"></div></div></div>`;
    const I = Object.fromEntries(qa("input", el).map((i) => [i.dataset.k, i])), P = { gb: 0.5, k: 4 }; let first = 0;
    const calc = () => {
      const v = Object.fromEntries(Object.entries(I).map(([k, i]) => [k, +i.value])); Object.entries(v).forEach(([k, x]) => (q(`[data-v="${k}"]`, el).textContent = H.n(x)));
      const sec = 86400 * 30, tr = (v.rps * v.spans * sec * 600 * v.samp) / 100 / 1e9, lo = (v.rps * v.logs * v.size * sec) / 1e9, c = [tr * P.gb, lo * P.gb, v.series * P.k], sum = c[0] + c[1] + c[2]; first = first || sum;
      const mx = Math.max(...c, 1);
      q(".kv", el).innerHTML = `<div style="--c:var(--n-${sum > first * 0.7 ? "red" : "green"})"><b>${H.n(sum)} 🪙</b><span>per month</span></div><div style="--c:var(--n-blue)"><b>${H.n(tr + lo)} GB</b><span>traces + logs</span></div>`;
      q(".res", el).innerHTML = OB.bars([["🧵 Traces", c[0], "var(--blue)"], ["📜 Logs", c[1], "var(--orange)"], ["📈 Metrics", c[2], "var(--teal)"]].map(([l, x, col]) => ({ label: l, v: (x / mx) * 100, text: H.n(x), c: col })));
      const s = q(".say", el), w = c.indexOf(mx); s.className = "say " + (sum < first * 0.5 ? "good" : "");
      s.innerHTML = (sum < first * 0.97 ? `<b>${Math.round((1 - sum / first) * 100)} % saved.</b> ` : "") + ["The biggest item is <b>traces</b>: sample the boring ones.", "The biggest item is <b>logs</b>: fewer lines, shorter lines.", "The biggest item is <b>metrics</b>: look for labels with too many values."][w < 0 ? 0 : w];
    };
    Object.values(I).forEach((i) => i.addEventListener("input", calc)); const [a, b] = qa(".row .btn", el);
    a.addEventListener("click", () => { I.samp.value = 8; I.logs.value = 3; I.size.value = 400; I.series.value = 60; calc(); });
    b.addEventListener("click", () => { S.forEach(([k, , , , , v]) => (I[k].value = v)); calc(); }); calc();
  };

  /* ---------- advisor ---------- */
  L.advisor = (el) => {
    const Q = [["size", "How many services do you have?", [["1", "one"], ["few", "2 to 20"], ["many", "more than 20"]]], ["where", "Where do they run?", [["vm", "virtual machines"], ["k8s", "Kubernetes"], ["fn", "functions (serverless)"]]], ["ops", "Who'll look after the tools?", [["nobody", "nobody has time"], ["team", "we have a platform team"]]], ["data", "May the data leave your own house?", [["yes", "yes"], ["no", "no, never"]]], ["pain", "What hurts most?", [["blind", "we see nothing at all"], ["slow", "we search for too long"], ["bill", "the bill"], ["noise", "too many alarms"]]]];
    const a = { size: "few", where: "k8s", ops: "nobody", data: "yes", pain: "blind" };
    el.innerHTML = Q.map(([k, t, o]) => `<b class="hand">${t}</b><div class="chips" data-q="${k}">${o.map(([v, n]) => `<button type="button" data-v="${v}">${n}</button>`).join("")}</div>`).join("") + `<div class="out"></div>`;
    const paint = () => {
      qa("[data-q]", el).forEach((g) => qa("button", g).forEach((b) => b.classList.toggle("on", a[g.dataset.q] === b.dataset.v)));
      const r = [];
      r.push(["🔔 Instrumentation", a.where === "k8s" ? "The <b>Operator</b> with automatic instrumentation: one annotation per app." : a.where === "fn" ? "The official <b>OTel Lambda layers</b> (or those of your cloud). Keep an eye on start-up time." : "The automatic agent for your language, started together with the app."]);
      r.push(["📮 Collector", a.where === "fn" ? "The small Collector layer inside the function" + (a.size === "many" ? ", plus a central gateway." : ".") : a.size === "1" ? "None, or one next to it as soon as you want to filter something. Send directly for now." : a.size === "few" ? (a.where === "k8s" ? "One gateway with 2 replicas, plus a DaemonSet for logs." : "One small agent per machine is enough.") : "Agent on every node + gateway, with its own layer for tail sampling."]);
      r.push(["🗄️ Backend", a.data === "no" ? (a.ops === "team" ? "Run it yourself: Prometheus/Mimir, Loki, Tempo, Grafana." : "Run it yourself, but as <b>one piece</b>: SigNoz or OpenObserve. And honestly: somebody has to look after it. Plan time for that.") : a.ops === "nobody" ? "Buy one. Most have a free tier for the beginning. Make sure it takes OTLP directly." : "Both are possible. Calculate it at five times today's data, including your working hours."]);
      r.push(["🩹 Start with", OB.links({ blind: "{{ch:zero-code}}: today! And one RED dashboard per service ({{ch:dashboards}}).", slow: "{{ch:correlation}}: trace_id into the logs. Then your own attributes ({{ch:by-hand}}).", bill: "{{ch:cost}}: measure the three loudest sources. Then {{ch:sampling}} and {{ch:cardinality}}.", noise: "{{ch:slo}}: one SLO for the most important thing. Then delete every alert nobody acts on ({{ch:alerts}})." }[a.pain])]);
      q(".out", el).innerHTML = `<div class="say good"><b>🦦 Otto suggests:</b></div>` + r.map(([t, x], i) => `<div class="clue" style="--c:var(--${["yellow", "green", "purple", "orange"][i]})"><b>${t}</b><br>${x}</div>`).join("") + (a.size === "many" && a.ops === "nobody" ? `<div class="say warn">More than 20 services and nobody with time? Then that's your real problem. Name one person who's responsible, at least one day a week.</div>` : "");
    };
    qa("[data-q] button", el).forEach((b) => b.addEventListener("click", () => { a[b.closest("[data-q]").dataset.q] = b.dataset.v; paint(); })); paint();
  };
})();
