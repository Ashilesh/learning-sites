/* =========================================================
   DB: chapter registry, helpers for chapter files, router and widgets.
   Chapter files call DB.add({...}); index.html calls DB.boot() last.
   Routes: #/  (home)   #/<chapter-id>
   ========================================================= */
(function () {
  const DB = (window.DB = { chapters: [], W: {} });
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = (DB.esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])));
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} },
  };
  let uid = 0;
  const nid = (p) => p + ++uid;

  DB.PARTS = [
    { id: "welcome", name: "Welcome", color: "var(--n-yellow)", blurb: "What a database is, why a file is not enough, the whole family, and the journey of one question." },
    { id: "sql", name: "Talking SQL", color: "var(--n-pink)", blurb: "Tables, keys, SELECT, joins, power tricks and tidy designs. With a live SQL playground." },
    { id: "inside", name: "Under the hood", color: "var(--n-blue)", blurb: "Pages, indexes, B+trees, LSM trees, the planner, transactions, locks and the crash diary." },
    { id: "scale", name: "Growing big", color: "var(--n-green)", blurb: "Caching, partitioning, sharding, replication, CAP, quorums and consensus." },
    { id: "nosql", name: "NoSQL & four deep dives", color: "var(--n-orange)", blurb: "SQL vs NoSQL, then PostgreSQL, MongoDB, Aerospike and ScyllaDB, inside out." },
    { id: "zoo", name: "The rest of the zoo", color: "var(--n-teal)", blurb: "MySQL, SQLite, Redis, DynamoDB, graph, search, vector, warehouses, how to choose, and how to try them for real." },
    { id: "safe", name: "Keeping it safe", color: "var(--n-red)", blurb: "What security means for data: who gets in, secret writing, SQL injection and leaks." },
    { id: "pro", name: "Pro skills", color: "var(--n-purple)", blurb: "Design decisions, sizing, tuning, migrations, backups, operations, patterns, real stories, golden rules." },
    { id: "bonus", name: "Bonus", color: "var(--n-pink)", blurb: "Cheat sheet, glossary and the big quiz." },
  ];
  const LEVELS = ["", "Beginner", "Explorer", "Advanced", "Expert"];
  DB.add = (ch) => DB.chapters.push(ch);
  const partOf = (ch) => DB.PARTS.find((p) => p.id === ch.part) || DB.PARTS[0];

  /* ---------- multi-language highlighter ---------- */
  const words = (s) => new Set(s.split(/\s+/));
  const LANG = {
    java: { title: "code", com: "//", kw: words("abstract boolean break byte case catch char class continue default do double else enum extends final finally float for if implements import instanceof int interface long new null package private protected public return short static super switch this throw throws try var void while true false record") },
    py: { title: "app.py", com: "#", kw: words("and as assert async await break class continue def del elif else except False finally for from global if import in is lambda None nonlocal not or pass raise return True try while with yield") },
    sql: { title: "SQL", com: "--", ci: true, kw: words("select from where group by order having join left right inner outer full cross on as create table with insert into values partition key and or not null case when then else end limit offset distinct begin commit rollback savepoint update set delete drop alter add column index unique primary foreign references check default using gin gist brin hash btree explain analyze buffers view materialized refresh concurrently returning conflict do nothing over rows between unbounded preceding following current row union all except intersect exists in is like ilike desc asc grant revoke to role user password login policy for enable row level security range list of include isolation transaction serializable repeatable read committed skip locked nowait trigger function returns language execute procedure after before each new old if recursive lateral keyspace replication clustering ttl token allow filtering consistency apply batch interval constraint generated always identity stored vacuum freeze cluster temp temporary declare cursor fetch call copy filter atomic keyspaces no action cascade restrict valid validate extension publication subscription only wait lsn reset show") },
    sh: { title: "terminal", com: "#", flags: true, kw: words("docker compose exec run export echo cd curl cat sudo kubectl helm") },
    mongo: { title: "mongosh", com: "//", kw: words("const let var function return if else for while await async new true false null undefined") },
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
  DB.dedent = dedent;
  DB.hl = (src, lang = "java") => src.split("\n").map((l, i) => `<span class="ln" data-n="${i + 1}">${hlLine(l, lang) || " "}</span>`).join("");
  const raw = (strings, vals) => String.raw({ raw: strings.raw }, ...vals);
  const TITLES = { props: "config.properties", json: "data.json", yaml: "config.yaml", text: "notes" };
  function codeBox(src, o = {}) {
    src = dedent(src);
    const lang = o.lang || "java";
    const id = nid("cb");
    DB.W[id] = src;
    const title = o.title || (LANG[lang] && LANG[lang].title) || TITLES[lang] || lang;
    return `<div class="codebox lang-${lang}" data-cb="${id}"><div class="bar"><span class="dots"><i></i><i></i><i></i></span><span class="ttl">${esc(title)}</span><button type="button" class="copy">📋 Copy</button></div><pre class="cd">${DB.hl(src, lang)}</pre></div>` +
      (o.out ? `<div class="out">${esc(dedent(o.out))}</div>` : "");
  }
  DB.codeBox = codeBox;
  ["java", "py", "sh", "props", "json", "sql", "yaml", "js", "mongo"].forEach((lang) => {
    window[lang] = (s, ...v) => codeBox(raw(s, v), { lang });
  });
  /** code({lang, title, out})`code` */
  window.code = (o = {}) => (s, ...v) => codeBox(raw(s, v), o);

  /* ---------- small HTML helpers ---------- */
  DB.stage = (id, tag, hint = "↔ drag to spin") =>
    `<div class="stage" data-scene="${id}"><div class="stage-view"><span class="stage-tag">3D · ${tag}</span><span class="stage-hint">${hint}</span><div class="loading">✏️ sketching in 3D…</div><div class="stage-caption"></div></div><div class="stage-ui"></div></div>`;
  DB.eli5 = (html, who = "🧒", title = "Explain it like I'm 5") => `<div class="eli5"><span class="who">${who}</span><div><b class="t">${title}</b>${html}</div></div>`;
  DB.flips = (items, cls = "g3") => `<div class="grid ${cls}">${items.map((f) => `<div class="flip"><div class="flip-in"><div class="face" style="background:${f.c || "var(--n-yellow)"}"><span class="e">${f.e || ""}</span><h4>${f.t}</h4><small>${f.s || "tap to flip"}</small></div><div class="face back">${f.back}</div></div></div>`).join("")}</div>`;
  DB.tabs = (items) => {
    const id = nid("tb");
    return `<div class="tabs" id="${id}"><div class="tab-btns" role="tablist">${items.map((t, i) => `<button type="button" class="${i ? "" : "on"}" data-i="${i}">${t.label}</button>`).join("")}</div>${items.map((t, i) => `<div class="pane" data-i="${i}" ${i ? "hidden" : ""}>${t.html}</div>`).join("")}</div>`;
  };
  DB.bars = (rows, note) => `<div class="bars">${rows.map((r) => `<div class="row"><b>${r.label}</b><div class="track"><div class="fill" style="--w:${r.v}%;background:${r.c || "var(--accent)"}">${r.text || ""}</div></div></div>`).join("")}</div>${note ? `<p class="muted hand" style="margin-top:6px">${note}</p>` : ""}`;
  DB.table = (head, rows) => `<div class="tbl-wrap"><table class="t"><thead><tr>${head.map((h) => `<th>${h}</th>`).join("")}</tr></thead><tbody>${rows.map((r) => `<tr${r.cls ? ` class="${r.cls}"` : ""}>${(r.cells || r).map((c) => (typeof c === "object" && c ? `<td class="${c.c}">${c.t}</td>` : `<td>${c}</td>`)).join("")}</tr>`).join("")}</tbody></table></div>`;
  /** quiz: [{q, code, opts:[...], ok, why}] */
  DB.quiz = (items, o = {}) => {
    const id = nid("qz");
    return `<div class="quiz" data-out="#${id}">${o.title === false ? "" : `<div class="quiz-top"><span class="score" id="${id}"></span>${items.length > 3 ? '<button type="button" class="btn ghost quiz-reset">↺ Try again</button>' : ""}</div>`}${items.map((it, n) => `<div class="q"><p>${o.numbered === false ? "" : n + 1 + ". "}${it.q}</p>${it.code || ""}<div class="opts${it.row ? " row" : ""}">${it.opts.map((op, i) => `<button type="button"${i === it.ok ? " data-ok" : ""}>${op}</button>`).join("")}</div><div class="why">${it.why || ""}</div></div>`).join("")}</div>`;
  };
  /** links to the other books in this library */
  DB.deeper = (items) => `<div class="deeper"><b>📚 Go deeper:</b> ${items.map(([t, h]) => `<a href="${h}">${t}</a>`).join("")}</div>`;
  /** a comic strip: [{e: "🦝 🫙", say, t, bg}] */
  DB.comic = (items) => `<div class="comic">${items.map((p, i) => `<figure style="--c:${p.bg || ["var(--n-yellow)", "var(--n-blue)", "var(--n-pink)", "var(--n-green)", "var(--n-purple)", "var(--n-orange)"][i % 6]}"><div class="pic">${p.say ? `<span class="say">${p.say}</span>` : ""}<span class="em">${p.e}</span></div><figcaption><b>${i + 1}</b> ${p.t}</figcaption></figure>`).join("")}</div>`;
  /** boxes joined by arrows: [{e, t, s, c}] */
  DB.flow = (items, cap) => `<figure class="flow"><div>${items.map((n, i) => `${i ? `<i class="ar">${n.a || ""}</i>` : ""}<span class="nd" style="--c:${n.c || "var(--n-yellow)"}"><em>${n.e || ""}</em><b>${n.t}</b>${n.s ? `<small>${n.s}</small>` : ""}</span>`).join("")}</div>${cap ? `<figcaption>${cap}</figcaption>` : ""}</figure>`;
  /** hand-drawn SVG */
  DB.sketch = (w, h, inner, cap, o = {}) => `<figure class="sketch-box scroll-x"><svg class="sketch${o.narrow ? " narrow" : ""}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc((cap || "sketch").replace(/<[^>]+>/g, ""))}">${inner}</svg>${cap ? `<figcaption>${cap}</figcaption>` : ""}</figure>`;
  /** rows of labelled cells (a page, a record, a disk block…): [{label, cells:[str | {v, c, w, dim, s}]}] */
  DB.cells = (rows, cap) => `<figure class="cells"><div class="scroll-x">${rows.map((r) => `<div class="cr">${r.label ? `<b>${r.label}</b>` : ""}${r.cells.map((c) => { const o = typeof c === "object" ? c : { v: c }; return `<span class="${o.dim ? "dim" : ""}" style="background:${o.c || "var(--card)"};${o.c ? "color:var(--n-ink);" : ""}flex:${o.w || 1} 0 auto">${o.v}${o.s ? `<small>${o.s}</small>` : ""}</span>`; }).join("")}</div>`).join("")}</div>${cap ? `<figcaption>${cap}</figcaption>` : ""}</figure>`;
  /** a hands-on lab (js/labs.js) */
  DB.labs = {};
  DB.lab = (id, title, sub = "") => `<div class="lab" data-lab="${id}"><div class="lab-top"><b>🧪 ${title}</b>${sub ? `<span>${sub}</span>` : ""}</div><div class="lab-body"></div></div>`;
  /** tap-through sequence diagram: {title, actors: [{e, n, c}], steps: [{f, t, l, n, c} | {at, l, n, c}]}
      f/t = from/to actor index, at = something happening inside one actor, l = label, n = explanation, c = css colour */
  DB.seq = (spec) => {
    const id = nid("sq"), n = spec.actors.length;
    DB.W[id] = spec;
    const rows = spec.steps.map((s, i) => {
      if (s.at != null) return `<li class="sr self" data-i="${i}" style="--l:${((s.at + 0.5) / n) * 100}%;--mc:${s.c || "var(--ink)"}"><span class="box">${s.l}</span></li>`;
      const a = Math.min(s.f, s.t), d = Math.abs(s.f - s.t);
      return `<li class="sr ${s.t > s.f ? "r" : "l"}" data-i="${i}" style="--l:${((a + 0.5) / n) * 100}%;--w:${(d / n) * 100}%;--mc:${s.c || "var(--accent)"}"><div class="msg"><span class="lb">${s.l}</span><i></i></div></li>`;
    }).join("");
    return `<div class="seq" data-sq="${id}"><div class="st-top"><b>👣 ${spec.title}</b><button type="button" class="prev">◀ Back</button><span class="count"></span><button type="button" class="next">Next ▶</button><button type="button" class="all">Show all</button></div>
      <div class="sq-view"><div class="sq-act">${spec.actors.map((a) => `<span style="--c:${a.c || "var(--n-yellow)"}"><em>${a.e}</em>${a.n}</span>`).join("")}</div><div class="sq-body"><div class="sq-lines">${spec.actors.map((a, i) => `<i style="left:${((i + 0.5) / n) * 100}%"></i>`).join("")}</div><ol>${rows}</ol></div></div><div class="sq-note" aria-live="polite"></div></div>`;
  };
  function initSeq(el) {
    const sp = DB.W[el.dataset.sq], rows = $$(".sr", el);
    let i = 0;
    const show = () => {
      rows.forEach((r, k) => { r.classList.toggle("on", k <= i); r.classList.toggle("cur", k === i); });
      $(".sq-note", el).innerHTML = `<b>${Math.min(i, rows.length - 1) + 1}.</b> ${sp.steps[Math.min(i, rows.length - 1)].n || ""}`;
      $(".count", el).textContent = `${i + 1} / ${rows.length}`;
      $(".prev", el).disabled = i === 0;
      $(".next", el).disabled = i >= rows.length - 1;
    };
    $(".prev", el).addEventListener("click", () => { if (i > 0) i--; show(); });
    $(".next", el).addEventListener("click", () => { if (i < rows.length - 1) i++; show(); });
    $(".all", el).addEventListener("click", () => { i = rows.length - 1; show(); });
    rows.forEach((r, k) => r.addEventListener("click", () => { i = k; show(); }));
    show();
  }
  DB.recap = (items) => `<div class="recap"><h4>📝 Chapter in a nutshell</h4><ul>${items.map((i) => `<li>${i}</li>`).join("")}</ul></div>`;
  DB.checklist = (key, items) => `<ul class="check" data-key="database-check-${key}" data-out="#ck-${key}">${items.map((i) => `<li>${i}</li>`).join("")}</ul><p class="score" id="ck-${key}"></p>`;
  DB.term = (pairs) => `<div class="terms">${pairs.map(([t, d, c]) => `<div class="term" style="--c:${c || "var(--n-yellow)"}"><b>${t}</b><span>${d}</span></div>`).join("")}</div>`;
  DB.steps = (items) => `<ol class="steps">${items.map((s, i) => `<li><span class="sn">${i + 1}</span><div>${s}</div></li>`).join("")}</ol>`;
  DB.dodont = (dos, donts) => `<div class="grid g2"><div class="card do"><h4>✅ Do</h4><ul>${dos.map((d) => `<li>${d}</li>`).join("")}</ul></div><div class="card dont"><h4>🚫 Don't</h4><ul>${donts.map((d) => `<li>${d}</li>`).join("")}</ul></div></div>`;

  /** stepper: {title, lang, code, steps:[{line|lines, note, log, html}]} */
  DB.stepper = (spec) => {
    const id = nid("sp");
    DB.W[id] = { ...spec, code: dedent(spec.code || "") };
    const hasCode = !!spec.code;
    return `<div class="stepper${hasCode ? "" : " no-code"}" data-sp="${id}"><div class="st-top"><b>👣 ${esc(spec.title || "Step through it")}</b><button type="button" class="prev">◀ Back</button><span class="count"></span><button type="button" class="next">Next ▶</button><button type="button" class="reset" aria-label="Start again">↺</button></div><div class="st-body">${hasCode ? `<div class="st-code"><pre class="cd">${DB.hl(dedent(spec.code), spec.lang || "java")}</pre></div>` : ""}<div class="st-state"><div class="st-note"></div><div class="st-mem"></div></div></div></div>`;
  };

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
      const paint = () => { const n = items.filter((li) => li.classList.contains("on")).length; if (out) out.textContent = `${n} / ${items.length}` + (n === items.length ? " 🏆 All done!" : ""); };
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
      const sp = DB.W[el.dataset.sp];
      let i = 0;
      const lines = $$(".ln", el);
      const show = () => {
        const s = sp.steps[i];
        const hot = [].concat(s.lines || s.line || []);
        lines.forEach((l, n) => l.classList.toggle("hot", hot.includes(n + 1)));
        $(".st-note", el).innerHTML = s.note || "";
        $(".st-mem", el).innerHTML = (s.html || "");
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
    $$(".seq", root).forEach(initSeq);
    $$(".lab[data-lab]", root).forEach((el) => {
      const fn = DB.labs[el.dataset.lab];
      if (!fn) { console.error("no lab", el.dataset.lab); return; }
      try { fn($(".lab-body", el)); } catch (e) { console.error("lab " + el.dataset.lab, e); }
    });
    if (DB.onRender) DB.onRender.forEach((f) => { try { f(root); } catch (e) { console.error(e); } });
  }
  DB.onRender = [];

  // copy buttons (delegated)
  document.addEventListener("click", (e) => {
    const b = e.target.closest(".codebox .copy");
    if (!b) return;
    const src = DB.W[b.closest(".codebox").dataset.cb];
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
  DB.confetti = confetti;

  /* ---------- views ---------- */
  const doneList = () => store.get("database-done", []);
  const chapterNo = (ch) => (ch.num != null ? ch.num : "★");
  const partLabel = (p) => (p.id === "bonus" ? "Bonus" : "Part " + (DB.PARTS.indexOf(p) + 1) + " · " + p.name);

  function homeView() {
    const done = doneList();
    const parts = DB.PARTS.map((p, pi) => {
      const chs = DB.chapters.filter((c) => c.part === p.id);
      if (!chs.length) return "";
      return `<div class="part-h" id="part-${p.id}"><span class="pill">${p.id === "bonus" ? "Bonus" : "Part " + (pi + 1)}</span><h3>${p.name}</h3><span class="muted">${p.blurb}</span></div>
      <div class="ch-grid">${chs.map((c) => `<a class="ch-card reveal${done.includes(c.id) ? " done" : ""}" href="#/${c.id}"><span class="done-star">⭐</span><span class="n" style="background:${p.color}">${chapterNo(c)}</span><span><h4>${c.title}</h4><p>${c.tag}</p></span></a>`).join("")}</div>`;
    }).join("");
    const first = DB.chapters[0];
    const n3d = DB.chapters.filter((c) => c.part !== "bonus").length;
    return `<section class="hero"><div class="wrap">
      <div class="hero-grid">
        <div>
          <p class="kid">a sketchbook guide for absolutely everyone ✏️</p>
          <h1><span class="w w1">The</span> <span class="w w2">Database</span> <span class="w w3">Sketchbook</span></h1>
          <p class="sub">A database is a <span class="hl">super-organised memory</span>: it <b>keeps</b> your things safe, <b>finds</b> them in a blink, and lets <b>thousands of people</b> use them at once without making a mess. Learn it with a nut-hiding squirrel, 3D toys, drawings and labs you can poke, from your first table to planet-sized clusters.</p>
          <div class="badges">
            <span class="badge" style="background:var(--n-green)">🧒 Kid-friendly words</span>
            <span class="badge" style="background:var(--n-yellow)">🎮 A 3D model per chapter</span>
            <span class="badge" style="background:var(--n-pink)">🧪 Hands-on labs</span>
            <span class="badge" style="background:var(--n-blue)">🚀 Zero → expert topics</span>
          </div>
          <div class="cta-row">
            <a class="btn accent" href="#/${first ? first.id : ""}">Start chapter 1 →</a>
            <button type="button" class="btn ghost" data-find>🔎 Search</button>
            <a class="btn ghost" href="#/sql">🎮 SQL playground</a>
            <a class="btn ghost" href="#/postgres">🐘 Postgres</a>
            <a class="btn ghost" href="#/mongodb">🍃 MongoDB</a>
            <a class="btn ghost" href="#/aerospike">🚀 Aerospike</a>
            <a class="btn ghost" href="#/scylladb">🐙 ScyllaDB</a>
          </div>
        </div>
        ${DB.stage("hero", "The Acorn Shop", "↔ drag · press a button")}
      </div>
      <div class="block">
        <h3 class="block-title">🎭 Meet the cast</h3>
        <div class="cast">
          <div style="--c:var(--n-orange)"><span>🐿️</span><b>Hazel</b><p>Runs the Acorn Shop. Hides thousands of nuts and must find every one again.</p></div>
          <div style="--c:var(--n-yellow)"><span>🐻</span><b>Bruno</b><p>Customer with a giant appetite. 400 honey jars? One order.</p></div>
          <div style="--c:var(--n-blue)"><span>🐢</span><b>Tilda</b><p>Very sweet, very slow. She is every slow disk and every slow query.</p></div>
          <div style="--c:var(--n-purple)"><span>🐦‍⬛</span><b>Mags</b><p>A magpie who loves shiny things that aren't hers. Our data thief.</p></div>
        </div>
      </div>
      <div class="grid g3 block">
        <div class="note reveal"><h4>💡 Databases in one sentence</h4><p>A database is <b>an organised collection of data</b>, looked after by software that can store it, find it, change it safely and protect it, for many users at the same time.</p></div>
        <div class="note pink reveal"><h4>🧒 Explain it like I'm 5</h4><p>A squirrel hides <b>1,000 nuts</b>. Without a plan she digs up the whole forest to find one. With a <b>little map</b> of which nut is where, she finds it in one hop. The nuts are <b>data</b>, the map is the <b>database's magic</b>.</p></div>
        <div class="note blue reveal"><h4>🗺️ How to use this book</h4><p>Go in order, or jump around with <b>📚 Chapters</b> and its <b>🔎 search</b> (or press <kbd>/</kbd>). Spin every 3D model, press every button, break things in the <b>🧪 labs</b> (they're safe toys), and mark chapters ⭐ done.</p></div>
      </div>
      <div class="block">
        <h3 class="block-title">🗺️ Your learning map</h3>
        <div class="map">${DB.PARTS.map((p, pi) => { const chs = DB.chapters.filter((c) => c.part === p.id); if (!chs.length) return ""; return `<a href="#/${chs[0].id}" style="background:${p.color}"><b>${p.id === "bonus" ? "🎁 Bonus" : "Part " + (pi + 1) + " · " + p.name}</b><span>${p.blurb}</span></a>`; }).join("")}</div>
      </div>
      <div class="block" id="all">
        <h3 class="block-title">📚 All chapters</h3>
        <p class="muted" id="homeDone"></p>
        ${parts}
      </div>
    </div></section>`;
  }

  function chapterView(ch) {
    const i = DB.chapters.indexOf(ch);
    const prev = DB.chapters[i - 1], next = DB.chapters[i + 1];
    const p = partOf(ch);
    const html = DB.links(typeof ch.html === "function" ? ch.html() : ch.html);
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
    const ch = DB.chapters.find((c) => c.id === id);
    const key = ch ? ch.id : "home";
    if (key === current) return;
    current = key;
    if (window.Kit && Kit.clear) Kit.clear();
    app().innerHTML = ch ? chapterView(ch) : homeView();
    document.title = ch ? `${ch.title} · The Database Sketchbook` : "The Database Sketchbook";
    window.scrollTo(0, 0);
    if (window.Kit && Kit.scan) Kit.scan(app());
    initWidgets(app());
    reveal(app());
    paintDone();
    $$("#toc a").forEach((a) => a.classList.toggle("active", a.dataset.id === key));
    jumpTo();
  }
  DB.route = route;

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
    const n = DB.chapters.filter((c) => done.includes(c.id)).length;
    const txt = `⭐ ${n} / ${DB.chapters.length} chapters done`;
    $("#doneCount").textContent = txt;
    const hd = $("#homeDone");
    if (hd) hd.textContent = n ? txt + (n === DB.chapters.length ? " · you are a database pro! 🏆" : "") : "Tap any chapter to open it. Your progress is saved on this device.";
  }

  /* ---------- boot ---------- */
  /* chapters are numbered by position (part order, then file order); text refers to
     another chapter as {{ch:<id>}} → "chapter N" link */
  DB.number = () => {
    let n = 0;
    const order = (c) => DB.PARTS.findIndex((p) => p.id === c.part);
    DB.chapters = DB.chapters.map((c, i) => [c, i]).sort((a, b) => order(a[0]) - order(b[0]) || a[1] - b[1]).map((x) => x[0]);
    DB.chapters.forEach((c) => { if (c.num !== null) c.num = ++n; });
  };
  DB.no = (id) => { const c = DB.chapters.find((x) => x.id === id); return c ? c.num : "?"; };
  DB.links = (h) => h.replace(/\{\{ch:([a-z0-9-]+)\}\}/g, (_, id) => `<a href="#/${id}">chapter ${DB.no(id)}</a>`);

  /* ---------- search over every chapter ----------
     The index is built once, the first time somebody searches: each chapter is cut at its h3 headings,
     and text hidden in steppers and sequence diagrams (DB.W) is added to the chapter's first piece. */
  let index = null;
  const norm = (t) => t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  function textOf(html) {
    const d = new DOMParser().parseFromString(html.replace(/<(svg|style|script)[\s\S]*?<\/\1>/g, " ").replace(/></g, "> <"), "text/html");
    return d.body.textContent.replace(/\s+/g, " ").trim();
  }
  function buildIndex() {
    index = [];
    DB.chapters.forEach((ch) => {
      const before = new Set(Object.keys(DB.W));
      const html = DB.links(typeof ch.html === "function" ? ch.html() : ch.html);
      let extra = "";
      Object.keys(DB.W).forEach((k) => {
        if (before.has(k)) return;
        const w = DB.W[k];
        if (w && w.steps) extra += " " + [w.title || "", ...w.steps.map((s) => `${s.l || ""} ${s.n || ""} ${s.note || ""} ${s.html || ""}`)].join(" ");
        delete DB.W[k]; // only the index needed it
      });
      html.split(/(?=<h3)/).forEach((part, i) => {
        const m = part.match(/^<h3[^>]*>([\s\S]*?)<\/h3>/);
        const head = m ? textOf(m[1]) : "", text = textOf((m ? part.slice(m[0].length) : part) + (i === 0 ? extra : ""));
        index.push({ ch, i: m ? i : 0, head, text, nHead: norm(head), nText: norm(text), nTitle: i === 0 ? norm(ch.title + " " + ch.tag) : "" });
      });
    });
  }
  DB.search = function (q) {
    if (!index) buildIndex();
    const ws = norm(q).split(/\s+/).filter(Boolean);
    if (!ws.length) return [];
    const safe = ws.map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
    const start = safe.map((w) => new RegExp("(^|[^a-z0-9])" + w)), whole = safe.map((w) => new RegExp("(^|[^a-z0-9])" + w + "s?(?![a-z0-9])", "g")); // "wal" should find WAL before walls
    return index.map((s) => {
      let score = 0;
      for (let k = 0; k < ws.length; k++) {
        const w = ws[k], t = s.nTitle.includes(w), h = s.nHead.includes(w), b = s.nText.includes(w);
        if (!t && !h && !b) return null;
        const hit = (x) => (x.match(whole[k]) || []).length;
        score += (hit(s.nTitle) ? 14 : t ? 3 : 0) + (hit(s.nHead) ? 12 : h ? 3 : 0) + Math.min(8, hit(s.nText)) + (start[k].test(s.nTitle + " " + s.nHead + " " + s.nText) ? 4 : 0);
      }
      if (ws.length > 1 && (s.nTitle + " " + s.nHead + " " + s.nText).includes(ws.join(" "))) score += 8;
      if (s.ch.part === "bonus") score -= 4;
      return { s, score };
    }).filter(Boolean).sort((a, b) => b.score - a.score);
  };
  function snippet(s, q) {
    const ws = norm(q).split(/\s+/).filter(Boolean), src = s.text || s.ch.tag;
    const rx = ws.map((w) => esc(w).replace(/[.*+?^${}()|[\]\\]/g, "\\$&")), pre = "(^|[^\\p{L}\\d])";
    // show the place with the whole phrase if there is one, else the first word that starts with what was typed
    const pos = (r) => { const m = src.match(new RegExp(pre + r, "iu")); return m ? m.index : 1e9; };
    let at = pos(rx.join("\\s+"));
    if (at > 1e8) at = Math.min(...rx.map(pos));
    const from = at > 1e8 ? 0 : Math.max(0, at - 45), cut = (from ? "…" : "") + src.slice(from, from + 150) + (from + 150 < src.length ? "…" : "");
    const re = new RegExp(pre + "(" + rx.join("|") + ")", "giu");
    return esc(cut).replace(/&[a-z0-9#]+;|[^&]+/gi, (x) => (x[0] === "&" ? x : x.replace(re, "$1<mark>$2</mark>")));
  }
  let jump = null; // section to scroll to after the next route()
  function jumpTo() {
    if (!jump) return;
    const n = jump.i, h = n ? $$("#app article h3")[n - 1] : null;
    jump = null;
    if (!h) { window.scrollTo(0, 0); return; }
    h.scrollIntoView({ block: "start", behavior: "instant" });
    h.classList.add("spot");
    setTimeout(() => h.classList.remove("spot"), 2300);
  }
  function initFind(openDrawer) {
    const inp = $("#findIn"), list = $("#found"), msg = $("#findMsg"), toc = $("#toc");
    let hits = [], timer = 0;
    const show = () => {
      const q = inp.value.trim(), on = q.length > 1;
      toc.hidden = on; list.hidden = msg.hidden = !on;
      if (!on) { list.innerHTML = ""; return; }
      const all = DB.search(q);
      hits = all.slice(0, 30).map((x) => x.s);
      msg.textContent = all.length ? `${all.length} ${all.length === 1 ? "place" : "places"} found${all.length > 30 ? ", the best 30:" : ":"}` : `Nothing about “${q}”. Try one shorter word.`;
      list.innerHTML = hits.map((s, i) => `<li><a href="#/${s.ch.id}" data-h="${i}" style="--c:${partOf(s.ch).color}"><b>${s.ch.num != null ? s.ch.num + " · " : "★ "}${s.ch.title}${s.head ? " › " + esc(s.head) : ""}</b><small>${snippet(s, q)}</small></a></li>`).join("");
    };
    inp.addEventListener("input", () => { clearTimeout(timer); timer = setTimeout(show, 120); });
    inp.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); clearTimeout(timer); show(); const a = $("a", list); if (a) a.click(); } });
    list.addEventListener("click", (e) => {
      const a = e.target.closest("a[data-h]");
      if (!a) return;
      const s = hits[+a.dataset.h];
      jump = { i: s.i };
      openDrawer(false);
      if (current === s.ch.id) { e.preventDefault(); jumpTo(); } // already on that page: no hashchange will come
    });
    DB.find = () => { openDrawer(true); inp.focus(); inp.select(); };
    document.addEventListener("click", (e) => { if (e.target.closest("[data-find]")) DB.find(); });
    document.addEventListener("keydown", (e) => {
      if (e.key !== "/" || e.ctrlKey || e.metaKey || e.altKey || /^(input|textarea|select)$/i.test(e.target.tagName || "") || e.target.isContentEditable) return;
      e.preventDefault(); DB.find();
    });
  }

  DB.boot = function () {
    DB.number();
    const root = document.documentElement;
    const paintTheme = () => {
      const dark = root.dataset.theme === "dark";
      $("#themeIco").textContent = dark ? "☀️" : "🌙";
      $("#themeLbl").textContent = dark ? "Day" : "Night";
    };
    $("#themeBtn").addEventListener("click", () => {
      root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
      try { localStorage.setItem("database-theme", root.dataset.theme); } catch (e) {}
      paintTheme();
      if (window.Kit && Kit.refreshTheme) Kit.refreshTheme();
    });
    paintTheme();

    const toc = $("#toc");
    let lastPart = "";
    toc.innerHTML = `<li><a href="#/" data-id="home"><span class="n" style="background:var(--n-purple)">🏠</span><span class="t">Home &amp; learning map</span></a></li>`;
    DB.chapters.forEach((ch) => {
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
    initFind(openDrawer);
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") openDrawer(false); });

    document.addEventListener("click", (e) => {
      const b = e.target.closest(".mark-done");
      if (!b) return;
      let done = doneList();
      const id = b.dataset.ch;
      if (done.includes(id)) done = done.filter((d) => d !== id);
      else { done.push(id); confetti(40); }
      store.set("database-done", done);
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
