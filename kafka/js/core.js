/* =========================================================
   KF: chapter registry, helpers for chapter files, router and widgets.
   Chapter files call KF.add({...}); index.html calls KF.boot() last.
   Routes: #/  (home)   #/<chapter-id>
   ========================================================= */
(function () {
  const KF = (window.KF = { chapters: [], W: {} });
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = (KF.esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])));
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} },
  };
  let uid = 0;
  const nid = (p) => p + ++uid;

  KF.PARTS = [
    { id: "welcome", name: "Welcome", color: "var(--n-purple)", blurb: "What Kafka is, the problem it solves, and how to think in events." },
    { id: "core", name: "Core concepts", color: "var(--n-yellow)", blurb: "Topics, partitions, the log, brokers, replication and the controller." },
    { id: "clients", name: "Producers & consumers", color: "var(--n-pink)", blurb: "Try it yourself, then writing, reading, bookmarks and delivery guarantees." },
    { id: "storage", name: "Data & storage", color: "var(--n-green)", blurb: "Schemas, retention, compaction, and why Kafka is so fast." },
    { id: "ecosystem", name: "The ecosystem", color: "var(--n-blue)", blurb: "Kafka Connect, Kafka Streams, ksqlDB and Flink." },
    { id: "versus", name: "Kafka vs the others", color: "var(--n-orange)", blurb: "RabbitMQ, SQS, Pulsar, Kinesis and friends: who is good at what." },
    { id: "production", name: "Kafka in production", color: "var(--n-teal)", blurb: "Patterns, topic design, reliability, speed, operations, security, cloud and real stories." },
    { id: "thinking", name: "Thinking in Kafka", color: "var(--n-red)", blurb: "Best practices, the big design decisions, and the insides of a broker." },
    { id: "bonus", name: "Bonus", color: "var(--n-yellow)", blurb: "Cheat sheet, glossary, the big quiz and where to go next." },
  ];
  const LEVELS = ["", "Beginner", "Explorer", "Advanced", "Expert"];
  KF.add = (ch) => KF.chapters.push(ch);
  const partOf = (ch) => KF.PARTS.find((p) => p.id === ch.part) || KF.PARTS[0];

  /* ---------- multi-language highlighter ---------- */
  const words = (s) => new Set(s.split(/\s+/));
  const LANG = {
    java: { title: "Main.java", com: "//", kw: words("abstract boolean break byte case catch char class continue default do double else enum extends final finally float for if implements import instanceof int interface long new null package private protected public return short static super switch this throw throws try var void while true false record") },
    py: { title: "app.py", com: "#", kw: words("and as assert async await break class continue def del elif else except False finally for from global if import in is lambda None nonlocal not or pass raise return True try while with yield") },
    sql: { title: "query.sql", com: "--", ci: true, kw: words("select from where group by order having join left right inner outer on as create stream table with emit changes insert into values window tumbling hopping session size advance partition key and or not null case when then else end limit distinct within grace period hours minutes seconds days latest_by_offset count sum avg min max") },
    sh: { title: "terminal", com: "#", flags: true, kw: words("docker compose exec run export echo cd curl cat sudo kubectl helm") },
    js: { title: "app.js", com: "//", kw: words("const let var function return if else for while await async new class import from export of in true false null undefined try catch") },
  };
  function tokRe(lang) {
    const L = LANG[lang];
    const com = L.com.replace(/[/]/g, "\\/");
    const word = L.flags ? "[A-Za-z_][\\w.\\-/]*" : "[A-Za-z_]\\w*";
    return new RegExp(`(${com}[^\\n]*)|("(?:[^"\\\\]|\\\\.)*"|'(?:[^'\\\\]|\\\\.)*')|(@[A-Za-z_]\\w*)|(\\b\\d[\\d_.]*[LlfF]?\\b)|${L.flags ? "((?:^|(?<=\\s))--?[A-Za-z][\\w.\\-]*)|" : "((?!x)x)|"}(${word})`, "g");
  }
  const RE = {};
  function hlGeneric(line, lang) {
    const L = LANG[lang];
    const re = RE[lang] || (RE[lang] = tokRe(lang));
    let out = "", last = 0, m;
    re.lastIndex = 0;
    while ((m = re.exec(line))) {
      if (!m[0]) { re.lastIndex++; continue; }
      out += esc(line.slice(last, m.index));
      const t = m[0];
      let cls = "";
      if (m[1]) cls = "t-com";
      else if (m[2]) cls = "t-str";
      else if (m[3]) cls = "t-mac";
      else if (m[4]) cls = "t-num";
      else if (m[5]) cls = "t-attr";
      else if (m[6]) {
        const k = L.ci ? t.toLowerCase() : t;
        if (L.kw.has(k)) cls = "t-kw";
        else if (/^(true|false|null|None|True|False)$/.test(t)) cls = "t-num";
        else if (lang !== "sh" && lang !== "sql" && /^[A-Z]/.test(t)) cls = "t-ty";
        else if (/^\s*\(/.test(line.slice(m.index + t.length))) cls = "t-fn";
      }
      out += cls ? `<span class="${cls}">${esc(t)}</span>` : esc(t);
      last = m.index + t.length;
    }
    return out + esc(line.slice(last));
  }
  function hlLine(line, lang) {
    if (lang === "props" || lang === "yaml") {
      if (/^\s*#/.test(line)) return `<span class="t-com">${esc(line)}</span>`;
      const m = lang === "props" ? line.match(/^(\s*)([\w.\-]+)(\s*=\s*)(.*)$/) : line.match(/^(\s*-?\s*)([\w.\-"]+)(\s*:\s?)(.*)$/);
      if (!m) return lang === "yaml" ? line.replace(/^(\s*-\s*)(.*)$/, (_, a, b) => esc(a) + `<span class="t-str">${esc(b)}</span>`) || esc(line) : esc(line);
      let val = m[4], com = "";
      const hash = val.search(/\s#/);
      if (hash >= 0) { com = val.slice(hash); val = val.slice(0, hash); }
      const vcls = /^-?\d[\d_.]*[a-z]*$/i.test(val.trim()) ? "t-num" : /^(true|false|null)$/.test(val.trim()) ? "t-kw" : "t-str";
      return `${esc(m[1])}<span class="t-fn">${esc(m[2])}</span>${esc(m[3])}${val ? `<span class="${vcls}">${esc(val)}</span>` : ""}${com ? `<span class="t-com">${esc(com)}</span>` : ""}`;
    }
    if (lang === "json") {
      return esc(line)
        .replace(/(&quot;(?:[^&]|&(?!quot;))*?&quot;)(\s*:)?/g, (_, s, c) => (c ? `<span class="t-fn">${s}</span>${c}` : `<span class="t-str">${s}</span>`))
        .replace(/(:\s*|\[\s*|,\s*)(-?\d[\d.]*)/g, (_, a, n) => `${a}<span class="t-num">${n}</span>`)
        .replace(/\b(true|false|null)\b/g, '<span class="t-kw">$1</span>');
    }
    if (lang === "sh") {
      if (/^\s*#/.test(line)) return `<span class="t-com">${esc(line)}</span>`;
      const p = line.match(/^(\$ |> )(.*)$/);
      if (p) {
        const rest = p[2];
        const first = rest.match(/^(\S+)(.*)$/) || ["", rest, ""];
        return `<span class="t-com">${esc(p[1])}</span><span class="t-fn">${esc(first[1])}</span>${hlGeneric(first[2], "sh")}`;
      }
      return `<span class="t-out">${esc(line)}</span>`;
    }
    if (lang === "text") return esc(line);
    return hlGeneric(line, LANG[lang] ? lang : "java");
  }
  function dedent(src) {
    src = src.replace(/\\`/g, "`").replace(/\\\$\{/g, "${").replace(/^\s*\n/, "").replace(/\s+$/, "");
    const lines = src.split("\n");
    const ind = Math.min(...lines.filter((l) => l.trim()).map((l) => l.match(/^ */)[0].length));
    return lines.map((l) => l.slice(ind)).join("\n");
  }
  KF.dedent = dedent;
  KF.hl = (src, lang = "java") => src.split("\n").map((l, i) => `<span class="ln" data-n="${i + 1}">${hlLine(l, lang) || " "}</span>`).join("");
  const raw = (strings, vals) => String.raw({ raw: strings.raw }, ...vals);
  const TITLES = { props: "config.properties", json: "event.json", yaml: "docker-compose.yml", text: "notes" };
  function codeBox(src, o = {}) {
    src = dedent(src);
    const lang = o.lang || "java";
    const id = nid("cb");
    KF.W[id] = src;
    const title = o.title || (LANG[lang] && LANG[lang].title) || TITLES[lang] || lang;
    return `<div class="codebox lang-${lang}" data-cb="${id}"><div class="bar"><span class="dots"><i></i><i></i><i></i></span><span class="ttl">${esc(title)}</span><button type="button" class="copy">📋 Copy</button></div><pre class="cd">${KF.hl(src, lang)}</pre></div>` +
      (o.out ? `<div class="out">${esc(dedent(o.out))}</div>` : "");
  }
  KF.codeBox = codeBox;
  ["java", "py", "sh", "props", "json", "sql", "yaml", "js"].forEach((lang) => {
    window[lang] = (s, ...v) => codeBox(raw(s, v), { lang });
  });
  /** code({lang, title, out})`code` */
  window.code = (o = {}) => (s, ...v) => codeBox(raw(s, v), o);

  /* ---------- small HTML helpers ---------- */
  KF.stage = (id, tag, hint = "↔ drag to spin") =>
    `<div class="stage" data-scene="${id}"><div class="stage-view"><span class="stage-tag">3D · ${tag}</span><span class="stage-hint">${hint}</span><div class="loading">✏️ sketching in 3D…</div><div class="stage-caption"></div></div><div class="stage-ui"></div></div>`;
  KF.eli5 = (html, who = "🧒", title = "Explain it like I'm 5") => `<div class="eli5"><span class="who">${who}</span><div><b class="t">${title}</b>${html}</div></div>`;
  KF.flips = (items, cls = "g3") => `<div class="grid ${cls}">${items.map((f) => `<div class="flip"><div class="flip-in"><div class="face" style="background:${f.c || "var(--n-yellow)"}"><span class="e">${f.e || ""}</span><h4>${f.t}</h4><small>${f.s || "tap to flip"}</small></div><div class="face back">${f.back}</div></div></div>`).join("")}</div>`;
  KF.tabs = (items) => {
    const id = nid("tb");
    return `<div class="tabs" id="${id}"><div class="tab-btns" role="tablist">${items.map((t, i) => `<button type="button" class="${i ? "" : "on"}" data-i="${i}">${t.label}</button>`).join("")}</div>${items.map((t, i) => `<div class="pane" data-i="${i}" ${i ? "hidden" : ""}>${t.html}</div>`).join("")}</div>`;
  };
  KF.bars = (rows, note) => `<div class="bars">${rows.map((r) => `<div class="row"><b>${r.label}</b><div class="track"><div class="fill" style="--w:${r.v}%;background:${r.c || "var(--accent)"}">${r.text || ""}</div></div></div>`).join("")}</div>${note ? `<p class="muted hand" style="margin-top:6px">${note}</p>` : ""}`;
  KF.table = (head, rows) => `<div class="tbl-wrap"><table class="t"><thead><tr>${head.map((h) => `<th>${h}</th>`).join("")}</tr></thead><tbody>${rows.map((r) => `<tr${r.cls ? ` class="${r.cls}"` : ""}>${(r.cells || r).map((c) => (typeof c === "object" && c ? `<td class="${c.c}">${c.t}</td>` : `<td>${c}</td>`)).join("")}</tr>`).join("")}</tbody></table></div>`;
  /** quiz: [{q, code, opts:[...], ok, why}] */
  KF.quiz = (items, o = {}) => {
    const id = nid("qz");
    return `<div class="quiz" data-out="#${id}">${o.title === false ? "" : `<div class="quiz-top"><span class="score" id="${id}"></span>${items.length > 3 ? '<button type="button" class="btn ghost quiz-reset">↺ Try again</button>' : ""}</div>`}${items.map((it, n) => `<div class="q"><p>${o.numbered === false ? "" : n + 1 + ". "}${it.q}</p>${it.code || ""}<div class="opts${it.row ? " row" : ""}">${it.opts.map((op, i) => `<button type="button"${i === it.ok ? " data-ok" : ""}>${op}</button>`).join("")}</div><div class="why">${it.why || ""}</div></div>`).join("")}</div>`;
  };
  KF.recap = (items) => `<div class="recap"><h4>📝 Chapter in a nutshell</h4><ul>${items.map((i) => `<li>${i}</li>`).join("")}</ul></div>`;
  KF.checklist = (key, items) => `<ul class="check" data-key="kafka-check-${key}" data-out="#ck-${key}">${items.map((i) => `<li>${i}</li>`).join("")}</ul><p class="score" id="ck-${key}"></p>`;
  KF.term = (pairs) => `<div class="terms">${pairs.map(([t, d, c]) => `<div class="term" style="--c:${c || "var(--n-yellow)"}"><b>${t}</b><span>${d}</span></div>`).join("")}</div>`;
  KF.steps = (items) => `<ol class="steps">${items.map((s, i) => `<li><span class="sn">${i + 1}</span><div>${s}</div></li>`).join("")}</ol>`;
  KF.dodont = (dos, donts) => `<div class="grid g2"><div class="card do"><h4>✅ Do</h4><ul>${dos.map((d) => `<li>${d}</li>`).join("")}</ul></div><div class="card dont"><h4>🚫 Don't</h4><ul>${donts.map((d) => `<li>${d}</li>`).join("")}</ul></div></div>`;

  /* ---------- key colours (shared by KF.log, the playground and 3D scenes) ---------- */
  KF.KEYS = {
    pizza: { e: "🍕", c: "#ffb4a8" }, burger: { e: "🍔", c: "#ffe08a" }, taco: { e: "🌮", c: "#b9f0a8" },
    sushi: { e: "🍣", c: "#a8d8ff" }, cake: { e: "🍰", c: "#ffc8ec" }, null: { e: "✉️", c: "#e4dcff" },
  };

  /* ---------- log sketch: partitions as rows of numbered cells ----------
     spec = { rows: [{ label, c?, cells: [v | {v, c, dim, x, hot}], marks: [{at, text, c, up}] , end? }],
              caption?, cw?, start? (first offset shown), arrow? (show "new writes →") } */
  KF.log = (spec) => {
    const cw = spec.cw || 52, ch = 44, LW = spec.lw || 92;
    const rows = spec.rows;
    const maxN = Math.max(...rows.map((r) => r.cells.length + (r.end ? 1 : 0)));
    const hasUp = rows.some((r) => (r.marks || []).some((m) => m.up));
    const top = hasUp ? 34 : 14;
    const rowH = ch + 64;
    const W = LW + maxN * cw + (spec.arrow === false ? 20 : 96);
    const H = top + rows.length * rowH;
    let svg = "";
    rows.forEach((r, ri) => {
      const y = top + ri * rowH + 18;
      svg += `<rect x="6" y="${y}" width="${LW - 16}" height="${ch}" rx="12" class="lg-lab" style="fill:${r.c || "var(--n-purple)"}"/><text x="${6 + (LW - 16) / 2}" y="${y + 28}" text-anchor="middle" class="lg-lt">${esc(r.label)}</text>`;
      r.cells.forEach((c, i) => {
        const o = typeof c === "object" && c !== null ? c : { v: c };
        const x = LW + i * cw;
        const key = o.k && KF.KEYS[o.k];
        const fill = o.c || (key ? key.c : "var(--card)");
        svg += `<g class="${o.dim ? "lg-dim" : ""}${o.hot ? " lg-hot" : ""}"><rect x="${x}" y="${y}" width="${cw - 4}" height="${ch}" rx="7" class="lg-cell" style="fill:${fill}"/>`;
        svg += `<text x="${x + (cw - 4) / 2}" y="${y + 28}" text-anchor="middle" class="lg-v">${esc(o.v != null ? o.v : key ? key.e : "")}</text>`;
        const off = o.off != null ? o.off : (spec.start || 0) + i;
        if (spec.offsets !== false) svg += `<text x="${x + (cw - 4) / 2}" y="${y - 5}" text-anchor="middle" class="lg-off">${off}</text>`;
        if (o.x) svg += `<line x1="${x + 4}" y1="${y + 4}" x2="${x + cw - 8}" y2="${y + ch - 4}" class="lg-x"/><line x1="${x + cw - 8}" y1="${y + 4}" x2="${x + 4}" y2="${y + ch - 4}" class="lg-x"/>`;
        svg += "</g>";
      });
      if (r.end) {
        const x = LW + r.cells.length * cw;
        svg += `<rect x="${x}" y="${y}" width="${cw - 4}" height="${ch}" rx="7" class="lg-next"/><text x="${x + (cw - 4) / 2}" y="${y + 28}" text-anchor="middle" class="lg-off">${esc(r.end === true ? "next" : r.end)}</text>`;
      }
      if (spec.arrow !== false) {
        const x = LW + (r.cells.length + (r.end ? 1 : 0)) * cw + 4;
        svg += `<path d="M${x} ${y + ch / 2} h44" class="lg-arrow" marker-end="url(#lgArr)"/><text x="${x + 4}" y="${y + ch / 2 - 8}" class="lg-small">new</text>`;
      }
      (r.marks || []).forEach((m, mi) => {
        const x = LW + m.at * cw + (m.mid ? 0 : (cw - 4) / 2) - (m.mid ? 2 : 0);
        const col = m.c || "var(--accent)";
        if (m.up) {
          svg += `<path d="M${x} ${y - 18} l-7 -10 h14 z" style="fill:${col}" class="lg-pin"/><text x="${x}" y="${y - 32}" text-anchor="middle" class="lg-mark" style="fill:${col}">${esc(m.text)}</text>`;
        } else {
          const yy = y + ch + 6 + (m.row || 0) * 22;
          svg += `<path d="M${x} ${yy} l-7 10 h14 z" style="fill:${col}" class="lg-pin"/><text x="${x}" y="${yy + 26}" text-anchor="middle" class="lg-mark" style="fill:${col}">${esc(m.text)}</text>`;
        }
      });
    });
    const minW = Math.min(W, spec.minW || 520);
    return `<figure class="lg scroll-x"><svg viewBox="0 0 ${W} ${H + (rows.some((r) => (r.marks || []).some((m) => m.row)) ? 22 : 0)}" style="min-width:${minW}px;max-width:${W * 1.15}px" role="img" aria-label="${esc(spec.caption || "log sketch")}"><defs><marker id="lgArr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" style="fill:var(--ink)"/></marker></defs>${svg}</svg>${spec.caption ? `<figcaption>${spec.caption}</figcaption>` : ""}</figure>`;
  };

  /** stepper: {title, lang, code, steps:[{line|lines, note, log, html}]} */
  KF.stepper = (spec) => {
    const id = nid("sp");
    KF.W[id] = { ...spec, code: dedent(spec.code || "") };
    const hasCode = !!spec.code;
    return `<div class="stepper${hasCode ? "" : " no-code"}" data-sp="${id}"><div class="st-top"><b>👣 ${esc(spec.title || "Step through it")}</b><button type="button" class="prev">◀ Back</button><span class="count"></span><button type="button" class="next">Next ▶</button><button type="button" class="reset" aria-label="Start again">↺</button></div><div class="st-body">${hasCode ? `<div class="st-code"><pre class="cd">${KF.hl(dedent(spec.code), spec.lang || "java")}</pre></div>` : ""}<div class="st-state"><div class="st-note"></div><div class="st-mem"></div></div></div></div>`;
  };

  /* ---------- the playground: a tiny 2D Kafka you can poke ---------- */
  KF.playground = (o = {}) => `<div class="pg" data-pg='${esc(JSON.stringify(o))}'>
    <div class="pg-top"><b>🎮 Kafka playground</b><span class="pg-status" aria-live="polite"></span></div>
    <div class="pg-ctrl">
      <div class="pg-box"><h5>✍️ Producer: send an order</h5><div class="pg-keys"></div>
        <div class="pg-row"><button type="button" class="btn ghost sm" data-act="burst">📦 Send 12 random</button><button type="button" class="btn ghost sm" data-act="nullkey">✉️ Send with no key</button></div></div>
      <div class="pg-box"><h5>🗂️ Topic <code>orders</code></h5>
        <div class="pg-row"><span>Partitions:</span><button type="button" class="btn ghost sm" data-act="p-">➖</button><b class="pg-pn">3</b><button type="button" class="btn ghost sm" data-act="p+">➕</button></div>
        <p class="pg-hint">Adding partitions re-shuffles which key goes where (try it!).</p></div>
      <div class="pg-box"><h5>👷 Consumer group <code>kitchen</code></h5>
        <div class="pg-row"><span>Consumers:</span><button type="button" class="btn ghost sm" data-act="c-">➖</button><b class="pg-cn">2</b><button type="button" class="btn ghost sm" data-act="c+">➕</button><button type="button" class="btn ghost sm" data-act="pause">⏸ Pause</button></div>
        <div class="pg-row"><label class="pg-tog"><input type="checkbox" data-act="g2"> Add a 2nd group <code>analytics</code> (fan-out)</label></div></div>
    </div>
    <div class="pg-hash" aria-live="polite">Pick a food above to send an order with that <b>key</b>.</div>
    <div class="pg-parts"></div>
    <div class="pg-groups"></div>
  </div>`;
  function hashKey(k, n) {
    // a tiny stable string hash, standing in for Kafka's murmur2
    let h = 7;
    for (const ch of k) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
    return h % n;
  }
  KF.hashKey = hashKey;
  const PG_COLORS = ["var(--pink)", "var(--blue)", "var(--green)", "var(--orange)", "var(--purple)", "var(--teal)", "var(--red)", "var(--yellow)"];
  function initPlayground(el) {
    const keys = ["pizza", "burger", "taco", "sushi", "cake"];
    const S = { n: 3, parts: [], groups: [{ name: "kitchen", m: 2, committed: [], paused: false, rebal: 0 }, { name: "analytics", m: 1, committed: [], paused: false, rebal: 0, off: true }], sticky: 0, stickyLeft: 0 };
    const reset = () => {
      S.parts = Array.from({ length: S.n }, () => []);
      S.groups.forEach((g) => (g.committed = Array(S.n).fill(0)));
    };
    reset();
    const keyBox = $(".pg-keys", el);
    keyBox.innerHTML = keys.map((k) => `<button type="button" class="pg-key" data-key="${k}" style="background:${KF.KEYS[k].c}">${KF.KEYS[k].e} ${k}</button>`).join("");
    let seq = 0;
    const hashEl = $(".pg-hash", el), status = $(".pg-status", el);
    const send = (k, quiet) => {
      let p;
      if (k) p = hashKey(k, S.n);
      else {
        if (S.stickyLeft <= 0) { S.sticky = Math.floor(Math.random() * S.n); S.stickyLeft = 4; }
        S.stickyLeft--; p = S.sticky;
      }
      const off = S.parts[p].length;
      S.parts[p].push({ k: k || "null", off, id: ++seq, fresh: true });
      if (!quiet) hashEl.innerHTML = k ? `key <b>"${k}"</b> → hash("${k}") % ${S.n} partitions = <b>partition ${p}</b>, saved at offset <b>${off}</b>. Same key → same partition, every time.` : `No key → the <b>sticky partitioner</b> fills one partition's batch, then moves on. This one went to <b>partition ${p}</b> (offset ${off}).`;
    };
    const assign = (g) => {
      // consumer i gets partitions i, i+m, i+2m … (round-robin), extra consumers sit idle
      const a = Array.from({ length: g.m }, () => []);
      if (g.m) for (let p = 0; p < S.n; p++) a[p % g.m].push(p);
      return a;
    };
    const rebalance = (g) => { g.rebal = 3; };
    const render = () => {
      $(".pg-pn", el).textContent = S.n;
      $(".pg-cn", el).textContent = S.groups[0].m;
      $("[data-act=pause]", el).textContent = S.groups[0].paused ? "▶ Resume" : "⏸ Pause";
      const groups = S.groups.filter((g) => !g.off);
      $(".pg-parts", el).innerHTML = S.parts.map((recs, p) => {
        const shown = recs.slice(-14);
        const first = recs.length - shown.length;
        const owner = (g) => { const a = assign(g); const i = a.findIndex((x) => x.includes(p)); return i; };
        const pins = groups.map((g, gi) => { const i = owner(g); return `<span class="pg-pin" style="--pc:${gi ? "var(--teal)" : "var(--pink)"}">${gi ? "📊" : "👷"} ${g.name}${i >= 0 ? " #" + (i + 1) : ""} @ ${g.committed[p]}</span>`; }).join("");
        return `<div class="pg-part"><div class="pg-pl">P${p}<small>${recs.length} msgs</small></div><div class="pg-cells">${first > 0 ? `<span class="pg-more">…${first}</span>` : ""}${shown.map((r) => {
          const readBy = groups.map((g) => r.off < g.committed[p]);
          return `<span class="pg-cell${r.fresh ? " fresh" : ""}${readBy[0] ? " read" : ""}" style="background:${KF.KEYS[r.k].c}" title="offset ${r.off}, key ${r.k}"><i>${r.off}</i>${KF.KEYS[r.k].e}</span>`;
        }).join("")}<span class="pg-cell next">⋯</span></div><div class="pg-pins">${pins}</div></div>`;
      }).join("");
      S.parts.forEach((r) => r.forEach((x) => (x.fresh = false)));
      $(".pg-groups", el).innerHTML = groups.map((g, gi) => {
        const a = assign(g);
        const lag = S.parts.reduce((s, recs, p) => s + (recs.length - g.committed[p]), 0);
        return `<div class="pg-group${g.rebal ? " rebal" : ""}"><div class="pg-gh"><b>${gi ? "📊" : "👷"} group <code>${g.name}</code></b><span class="pg-lag${lag > 8 ? " high" : ""}">lag: ${lag}</span>${g.rebal ? '<span class="pg-reb">🔄 rebalancing…</span>' : g.paused ? '<span class="pg-reb">⏸ paused</span>' : ""}</div><div class="pg-members">${a.map((ps, i) => `<span class="pg-mem${ps.length ? "" : " idle"}" style="--mc:${PG_COLORS[i % PG_COLORS.length]}">${gi ? "📊" : "👷"} #${i + 1} ${ps.length ? "reads " + ps.map((p) => "P" + p).join(", ") : "idle 😴 (no partition left)"}</span>`).join("") || '<span class="pg-mem idle">no consumers: messages wait safely in the log</span>'}</div></div>`;
      }).join("");
    };
    el.addEventListener("click", (e) => {
      const kb = e.target.closest(".pg-key");
      if (kb) { send(kb.dataset.key); render(); return; }
      const b = e.target.closest("[data-act]");
      if (!b || b.tagName === "INPUT") return;
      const act = b.dataset.act, g = S.groups[0];
      if (act === "burst") { for (let i = 0; i < 12; i++) send(keys[Math.floor(Math.random() * keys.length)], true); hashEl.innerHTML = "📦 12 orders sent. Notice: each food always lands in the <b>same</b> partition, so orders for one key stay <b>in order</b>."; }
      if (act === "nullkey") send(null);
      if (act === "p+" && S.n < 6) { S.n++; S.parts.push([]); S.groups.forEach((x) => { x.committed.push(0); rebalance(x); }); hashEl.innerHTML = `➕ Now ${S.n} partitions. <b>Careful:</b> hash % ${S.n} is different from hash % ${S.n - 1}, so some keys now go to a <b>new</b> partition. Old messages stay where they were: per-key order can break at this moment.`; }
      if (act === "p-") { hashEl.innerHTML = "🚫 Kafka can <b>never remove</b> partitions from a topic (the data in them would have nowhere to go). You'd create a new topic instead."; }
      if (act === "c+" && g.m < 7) { g.m++; rebalance(g); hashEl.innerHTML = g.m > S.n ? `➕ Consumer #${g.m} joined, but there are only ${S.n} partitions: one partition is read by <b>one</b> consumer of a group, so the extra one sits <b>idle</b>.` : `➕ Consumer #${g.m} joined. The group <b>rebalances</b>: partitions are shared out again.`; }
      if (act === "c-" && g.m > 0) { g.m--; rebalance(g); hashEl.innerHTML = g.m ? `➖ A consumer left (or crashed). Its partitions move to the others, who continue from the <b>committed offsets</b>: nothing is lost.` : "➖ No consumers left. Messages keep piling up safely; <b>lag</b> grows until someone comes back."; }
      if (act === "pause") { g.paused = !g.paused; hashEl.innerHTML = g.paused ? "⏸ The kitchen stopped reading. Keep sending: the log keeps everything and <b>lag</b> grows." : "▶ The kitchen is back and catches up from where it left off."; }
      render();
    });
    $("[data-act=g2]", el).addEventListener("change", (e) => {
      S.groups[1].off = !e.target.checked;
      if (e.target.checked) { S.groups[1].committed = Array(S.n).fill(0); hashEl.innerHTML = "📊 A second group reads the <b>same</b> messages from the start, with its own bookmarks. Reading doesn't delete anything: that's the big difference from a queue."; }
      render();
    });
    // seed
    ["pizza", "burger", "taco", "pizza", "sushi", "cake", "burger"].forEach((k) => send(k, true));
    render();
    status.textContent = "live";
    const timer = setInterval(() => {
      if (!el.isConnected) { clearInterval(timer); return; }
      let changed = false;
      S.groups.forEach((g) => {
        if (g.off) return;
        if (g.rebal) { g.rebal--; changed = true; return; }
        if (g.paused) return;
        assign(g).forEach((ps) => ps.forEach((p) => { if (g.committed[p] < S.parts[p].length) { g.committed[p]++; changed = true; } }));
      });
      if (changed) render();
    }, 900);
  }

  /* ---------- widgets (run after every render) ---------- */
  function initWidgets(root) {
    $$(".flip", root).forEach((f) => {
      f.tabIndex = 0;
      f.setAttribute("role", "button");
      const t = () => f.classList.toggle("on");
      f.addEventListener("click", t);
      f.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); t(); } });
    });
    $$(".tabs", root).forEach((tb) => {
      const btns = $$(":scope > .tab-btns button", tb), panes = $$(":scope > .pane", tb);
      btns.forEach((b) => b.addEventListener("click", () => {
        btns.forEach((x) => x.classList.toggle("on", x === b));
        panes.forEach((p) => (p.hidden = p.dataset.i !== b.dataset.i));
      }));
    });
    $$(".quiz", root).forEach((quiz) => {
      const qs = $$(".q", quiz);
      const out = quiz.dataset.out ? $(quiz.dataset.out, root) : null;
      let right = 0, answered = 0;
      const paint = () => { if (out) out.textContent = `Score: ${right} / ${qs.length}` + (answered === qs.length ? (right === qs.length ? " 🏆 Perfect!" : right >= qs.length * 0.7 ? " 🎉 Great job!" : " 📚 Have another look and retry!") : ""); };
      qs.forEach((q) => {
        $$(".opts button", q).forEach((b) => b.addEventListener("click", () => {
          if (q.classList.contains("answered")) return;
          q.classList.add("answered");
          answered++;
          if (b.hasAttribute("data-ok")) { b.classList.add("right"); right++; }
          else { b.classList.add("wrong"); const ok = $(".opts button[data-ok]", q); if (ok) ok.classList.add("right"); }
          paint();
          if (answered === qs.length && right >= qs.length * 0.7) confetti(70);
        }));
      });
      const reset = $(".quiz-reset", quiz);
      if (reset) reset.addEventListener("click", () => {
        right = answered = 0;
        qs.forEach((q) => { q.classList.remove("answered"); $$(".opts button", q).forEach((b) => b.classList.remove("right", "wrong")); });
        paint();
      });
      paint();
    });
    $$(".check", root).forEach((list) => {
      const key = list.dataset.key;
      const saved = store.get(key, []);
      const items = $$("li", list);
      const out = list.dataset.out ? $(list.dataset.out, root) : null;
      const paint = () => { const n = items.filter((li) => li.classList.contains("on")).length; if (out) out.textContent = `${n} / ${items.length}` + (n === items.length ? " 🏆 Production ready!" : ""); };
      items.forEach((li, i) => {
        li.tabIndex = 0;
        if (saved.includes(i)) li.classList.add("on");
        const t = () => {
          li.classList.toggle("on");
          store.set(key, items.map((x, j) => (x.classList.contains("on") ? j : -1)).filter((j) => j >= 0));
          paint();
          if (items.every((x) => x.classList.contains("on"))) confetti(50);
        };
        li.addEventListener("click", t);
        li.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); t(); } });
      });
      paint();
    });
    $$(".stepper", root).forEach((el) => {
      const sp = KF.W[el.dataset.sp];
      let i = 0;
      const lines = $$(".ln", el);
      const show = () => {
        const s = sp.steps[i];
        const hot = [].concat(s.lines || s.line || []);
        lines.forEach((l, n) => l.classList.toggle("hot", hot.includes(n + 1)));
        $(".st-note", el).innerHTML = s.note || "";
        $(".st-mem", el).innerHTML = (s.log ? KF.log(s.log) : "") + (s.html || "");
        $(".count", el).textContent = `${i + 1} / ${sp.steps.length}`;
        $(".prev", el).disabled = i === 0;
        $(".next", el).disabled = i === sp.steps.length - 1;
        const hotEl = lines[hot[0] - 1];
        const pre = $("pre", el);
        if (hotEl && pre && pre.scrollHeight > pre.clientHeight) pre.scrollTop = hotEl.offsetTop - 40;
      };
      $(".prev", el).addEventListener("click", () => { if (i > 0) { i--; show(); } });
      $(".next", el).addEventListener("click", () => { if (i < sp.steps.length - 1) { i++; show(); } });
      $(".reset", el).addEventListener("click", () => { i = 0; show(); });
      show();
    });
    $$("[data-search]", root).forEach((inp) => {
      const target = $(inp.dataset.search, root);
      inp.addEventListener("input", () => {
        const v = inp.value.trim().toLowerCase();
        $$(":scope > div", target).forEach((d) => (d.hidden = v && !d.textContent.toLowerCase().includes(v)));
      });
    });
    $$(".pg", root).forEach(initPlayground);
    if (KF.onRender) KF.onRender.forEach((f) => { try { f(root); } catch (e) { console.error(e); } });
  }
  KF.onRender = [];

  // copy buttons (delegated)
  document.addEventListener("click", (e) => {
    const b = e.target.closest(".codebox .copy");
    if (!b) return;
    const src = KF.W[b.closest(".codebox").dataset.cb];
    const done = () => { b.textContent = "✅ Copied"; setTimeout(() => (b.textContent = "📋 Copy"), 1400); };
    if (navigator.clipboard) navigator.clipboard.writeText(src).then(done, () => {});
  });

  function confetti(n = 60) {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const cols = ["#7c3aed", "#ff3d8b", "#ffcf1f", "#8ee03c", "#10bfc6", "#3a7bff", "#ff8a1f"];
    for (let i = 0; i < n; i++) {
      const c = document.createElement("i");
      c.className = "confetti";
      c.style.left = Math.random() * 100 + "vw";
      c.style.background = cols[i % cols.length];
      c.style.animationDuration = 1.6 + Math.random() * 1.6 + "s";
      c.style.animationDelay = Math.random() * 0.4 + "s";
      c.style.borderRadius = Math.random() > 0.5 ? "50%" : "2px";
      document.body.appendChild(c);
      setTimeout(() => c.remove(), 3800);
    }
  }
  KF.confetti = confetti;

  /* ---------- views ---------- */
  const doneList = () => store.get("kafka-done", []);
  const chapterNo = (ch) => (ch.num != null ? ch.num : "★");
  const partLabel = (p) => (p.id === "bonus" ? "Bonus" : "Part " + (KF.PARTS.indexOf(p) + 1) + " · " + p.name);

  function homeView() {
    const done = doneList();
    const parts = KF.PARTS.map((p, pi) => {
      const chs = KF.chapters.filter((c) => c.part === p.id);
      if (!chs.length) return "";
      return `<div class="part-h" id="part-${p.id}"><span class="pill">${p.id === "bonus" ? "Bonus" : "Part " + (pi + 1)}</span><h3>${p.name}</h3><span class="muted">${p.blurb}</span></div>
      <div class="ch-grid">${chs.map((c) => `<a class="ch-card reveal${done.includes(c.id) ? " done" : ""}" href="#/${c.id}"><span class="done-star">⭐</span><span class="n" style="background:${p.color}">${chapterNo(c)}</span><span><h4>${c.title}</h4><p>${c.tag}</p></span></a>`).join("")}</div>`;
    }).join("");
    const first = KF.chapters[0];
    const n3d = KF.chapters.filter((c) => c.part !== "bonus").length;
    return `<section class="hero"><div class="wrap">
      <div class="hero-grid">
        <div>
          <p class="kid">a sketchbook guide for absolutely everyone ✏️</p>
          <h1><span class="w w1">The</span> <span class="w w2">Kafka</span> <span class="w w3">Sketchbook</span></h1>
          <p class="sub">Apache Kafka is a <span class="hl">giant shared notebook</span> where apps <b>write down everything that happens</b>, and any other app can <b>read it, in order, at its own speed</b>, as many times as it likes. Learn it with drawings, 3D toys, a playground and real examples.</p>
          <div class="badges">
            <span class="badge" style="background:var(--n-green)">🧒 Kid-friendly words</span>
            <span class="badge" style="background:var(--n-yellow)">🎮 ${n3d}+ 3D models</span>
            <span class="badge" style="background:var(--n-pink)">🕹️ Live playground</span>
            <span class="badge" style="background:var(--n-blue)">🚀 Zero → production</span>
          </div>
          <div class="cta-row">
            <a class="btn accent" href="#/${first ? first.id : ""}">Start Chapter 1 →</a>
            <a class="btn ghost" href="#/big-picture">🎮 Play with Kafka</a>
            <a class="btn ghost" href="#/vs-queues">⚖️ Kafka vs SQS / RabbitMQ</a>
          </div>
        </div>
        ${KF.stage("hero", "Kafka town", "↔ drag · press a button")}
      </div>
      <div class="grid g3 block">
        <div class="note reveal"><h4>💡 Kafka in one sentence</h4><p>Kafka is a <b>distributed, replicated, append-only log</b>: a place where apps publish streams of events, store them durably, and let any number of other apps process them in real time or later.</p></div>
        <div class="note pink reveal"><h4>🧒 Explain it like I'm 5</h4><p>Your class has a <b>big diary</b> on the wall. Whenever anything happens ("Sam lost a tooth!"), someone writes it on the next line. Nobody ever rubs anything out. Each kid keeps a <b>bookmark</b> and reads the new lines whenever they like. That diary is Kafka.</p></div>
        <div class="note blue reveal"><h4>🗺️ How to use this book</h4><p>Go in order, or jump around with <b>📚 Chapters</b>. Spin every 3D model, press every button, play in the <b>🎮 playground</b>, take the quizzes, and mark chapters ⭐ done.</p></div>
      </div>
      <div class="block">
        <h3 class="block-title">🗺️ Your learning map</h3>
        <div class="map">${KF.PARTS.map((p, pi) => { const chs = KF.chapters.filter((c) => c.part === p.id); if (!chs.length) return ""; return `<a href="#/${chs[0].id}" style="background:${p.color}"><b>${p.id === "bonus" ? "🎁 Bonus" : "Part " + (pi + 1) + " · " + p.name}</b><span>${p.blurb}</span></a>`; }).join("")}</div>
      </div>
      <div class="block" id="all">
        <h3 class="block-title">📚 All chapters</h3>
        <p class="muted" id="homeDone"></p>
        ${parts}
      </div>
    </div></section>`;
  }

  function chapterView(ch) {
    const i = KF.chapters.indexOf(ch);
    const prev = KF.chapters[i - 1], next = KF.chapters[i + 1];
    const p = partOf(ch);
    const html = KF.links(typeof ch.html === "function" ? ch.html() : ch.html);
    return `<article class="chapter" data-id="${ch.id}"><div class="wrap">
      <header class="ch-head">
        <div class="ch-num" style="background:${p.color}">${chapterNo(ch)}</div>
        <div><div class="kicker"><span>${partLabel(p)}</span>${ch.level ? `<span class="lvl lvl-${ch.level}">${LEVELS[ch.level]}</span>` : ""}${ch.minutes ? `<span>⏱ ${ch.minutes} min</span>` : ""}</div>
        <h2>${ch.title}</h2><p class="tag">${ch.tag}</p></div>
      </header>
      ${html}
      <div class="ch-foot">
        <button type="button" class="btn mark-done" data-ch="${ch.id}"></button>
        <nav class="pn" aria-label="Previous and next chapter">
          ${prev ? `<a class="prev" href="#/${prev.id}"><small>← previous</small><b>${prev.title}</b></a>` : `<a class="prev" href="#/"><small>← back to</small><b>All chapters</b></a>`}
          ${next ? `<a class="next" href="#/${next.id}"><small>next →</small><b>${next.title}</b></a>` : `<a class="next" href="#/"><small>you finished! 🎉</small><b>Back to the start</b></a>`}
        </nav>
      </div>
    </div></article>`;
  }

  /* ---------- router ---------- */
  const app = () => $("#app");
  let current = null;
  function route() {
    const id = (location.hash || "").replace(/^#\/?/, "");
    const ch = KF.chapters.find((c) => c.id === id);
    const key = ch ? ch.id : "home";
    if (key === current) return;
    current = key;
    if (window.Kit && Kit.clear) Kit.clear();
    app().innerHTML = ch ? chapterView(ch) : homeView();
    document.title = ch ? `${ch.title} · The Kafka Sketchbook` : "The Kafka Sketchbook";
    window.scrollTo(0, 0);
    if (window.Kit && Kit.scan) Kit.scan(app());
    initWidgets(app());
    reveal(app());
    paintDone();
    $$("#toc a").forEach((a) => a.classList.toggle("active", a.dataset.id === key));
  }
  KF.route = route;

  function reveal(root) {
    const io = new IntersectionObserver((ents) => ents.forEach((en) => {
      if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
    }), { rootMargin: "0px 0px -6% 0px" });
    $$(".reveal, .bars", root).forEach((el) => io.observe(el));
  }

  function paintDone() {
    const done = doneList();
    $$(".mark-done").forEach((b) => {
      const on = done.includes(b.dataset.ch);
      b.classList.toggle("is-done", on);
      b.textContent = on ? "✅ Chapter done! (tap to undo)" : "⭐ Mark chapter as done";
    });
    $$("#toc a").forEach((a) => a.classList.toggle("done", done.includes(a.dataset.id)));
    const n = KF.chapters.filter((c) => done.includes(c.id)).length;
    const txt = `⭐ ${n} / ${KF.chapters.length} chapters done`;
    $("#doneCount").textContent = txt;
    const hd = $("#homeDone");
    if (hd) hd.textContent = n ? txt + (n === KF.chapters.length ? " · you are a Kafka pro! 🏆" : "") : "Tap any chapter to open it. Your progress is saved on this device.";
  }

  /* ---------- boot ---------- */
  /* chapters are numbered by position (part order, then file order); text refers to
     another chapter as {{ch:<id>}} → "chapter N" link */
  KF.number = () => {
    let n = 0;
    const order = (c) => KF.PARTS.findIndex((p) => p.id === c.part);
    KF.chapters = KF.chapters.map((c, i) => [c, i]).sort((a, b) => order(a[0]) - order(b[0]) || a[1] - b[1]).map((x) => x[0]);
    KF.chapters.forEach((c) => { if (c.num !== null) c.num = ++n; });
  };
  KF.no = (id) => { const c = KF.chapters.find((x) => x.id === id); return c ? c.num : "?"; };
  KF.links = (h) => h.replace(/\{\{ch:([a-z0-9-]+)\}\}/g, (_, id) => `<a href="#/${id}">chapter ${KF.no(id)}</a>`);

  KF.boot = function () {
    KF.number();
    const root = document.documentElement;
    const paintTheme = () => {
      const dark = root.dataset.theme === "dark";
      $("#themeIco").textContent = dark ? "☀️" : "🌙";
      $("#themeLbl").textContent = dark ? "Day" : "Night";
    };
    $("#themeBtn").addEventListener("click", () => {
      root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
      try { localStorage.setItem("kafka-theme", root.dataset.theme); } catch (e) {}
      paintTheme();
      if (window.Kit && Kit.refreshTheme) Kit.refreshTheme();
    });
    paintTheme();

    const toc = $("#toc");
    let lastPart = "";
    toc.innerHTML = `<li><a href="#/" data-id="home"><span class="n" style="background:var(--n-purple)">🏠</span><span class="t">Home &amp; learning map</span></a></li>`;
    KF.chapters.forEach((ch) => {
      const p = partOf(ch);
      if (p.id !== lastPart) {
        lastPart = p.id;
        toc.insertAdjacentHTML("beforeend", `<li class="part">${p.id === "bonus" ? "🎁 Bonus" : partLabel(p)}</li>`);
      }
      toc.insertAdjacentHTML("beforeend", `<li><a href="#/${ch.id}" data-id="${ch.id}"><span class="n" style="background:${p.color}">${chapterNo(ch)}</span><span class="t">${ch.title}</span><span class="star">⭐</span></a></li>`);
    });
    const openDrawer = (on) => {
      document.body.classList.toggle("drawer-open", on);
      if (on) { const a = $("#toc a.active"); if (a) a.scrollIntoView({ block: "center" }); }
    };
    $("#menuBtn").addEventListener("click", () => openDrawer(true));
    $("#closeDrawer").addEventListener("click", () => openDrawer(false));
    $("#backdrop").addEventListener("click", () => openDrawer(false));
    toc.addEventListener("click", (e) => { if (e.target.closest("a")) openDrawer(false); });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") openDrawer(false); });

    document.addEventListener("click", (e) => {
      const b = e.target.closest(".mark-done");
      if (!b) return;
      let done = doneList();
      const id = b.dataset.ch;
      if (done.includes(id)) done = done.filter((d) => d !== id);
      else { done.push(id); confetti(40); }
      store.set("kafka-done", done);
      paintDone();
    });

    const prog = $("#progress"), toTop = $("#toTop");
    const onScroll = () => {
      const h = document.documentElement.scrollHeight - innerHeight;
      prog.style.width = (h > 0 ? (scrollY / h) * 100 : 0) + "%";
      toTop.classList.toggle("show", scrollY > 900);
    };
    addEventListener("scroll", onScroll, { passive: true });
    toTop.addEventListener("click", () => scrollTo({ top: 0, behavior: "smooth" }));

    addEventListener("hashchange", route);
    const start = () => { route(); onScroll(); };
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(start, start); else start();
  };
})();
