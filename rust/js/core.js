/* =========================================================
   RS: chapter registry, helpers for chapter files, router and widgets.
   Chapter files call RS.add({...}); index.html calls RS.boot() last.
   Routes: #/  (home)   #/<chapter-id>
   ========================================================= */
(function () {
  const RS = (window.RS = { chapters: [], W: {} });
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = (RS.esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])));
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} },
  };
  let uid = 0;
  const nid = (p) => p + ++uid;

  RS.PARTS = [
    { id: "welcome", name: "Welcome", color: "var(--n-orange)", strong: "var(--orange)", blurb: "What Rust is, how it's different, and getting it on your computer." },
    { id: "basics", name: "The basics", color: "var(--n-yellow)", strong: "var(--yellow)", blurb: "Cargo, variables, types, functions, loops and how memory is laid out." },
    { id: "ownership", name: "Ownership: the superpower", color: "var(--n-pink)", strong: "var(--pink)", blurb: "Owning, borrowing, slices, lifetimes and the borrow checker." },
    { id: "blocks", name: "Building blocks", color: "var(--n-green)", strong: "var(--green)", blurb: "Structs, enums, match, Option, Result, errors, collections, modules." },
    { id: "abstractions", name: "Abstractions", color: "var(--n-blue)", strong: "var(--blue)", blurb: "Generics, traits, dyn, closures, iterators, smart pointers, macros, and the advanced type tricks." },
    { id: "concurrency", name: "Many things at once", color: "var(--n-purple)", strong: "var(--purple)", blurb: "Threads, channels, locks, Send/Sync and async/await." },
    { id: "under", name: "Under the hood", color: "var(--n-teal)", strong: "var(--teal)", blurb: "Why Rust is fast, how memory really works, unsafe and talking to C." },
    { id: "real", name: "Rust in the real world", color: "var(--n-red)", strong: "var(--red)", blurb: "Files and CLI tools, testing, WebAssembly, systems programming and production services." },
    { id: "thinking", name: "Thinking in Rust", color: "var(--n-orange)", strong: "var(--rust)", blurb: "Best practices, design decisions, and reading any Rust code." },
    { id: "bonus", name: "Bonus", color: "var(--n-yellow)", strong: "var(--yellow)", blurb: "Cheat sheet, glossary, the big quiz and where to go next." },
  ];
  const LEVELS = ["", "Beginner", "Explorer", "Advanced", "Expert"];
  RS.add = (ch) => RS.chapters.push(ch);
  const partOf = (ch) => RS.PARTS.find((p) => p.id === ch.part) || RS.PARTS[0];

  /* ---------- Rust syntax highlighter ---------- */
  const KW = new Set("as async await break const continue crate dyn else enum extern fn for if impl in let loop match mod move mut pub ref return static struct super trait type unsafe use where while union macro_rules yield try".split(" "));
  const PRIM = new Set("i8 i16 i32 i64 i128 isize u8 u16 u32 u64 u128 usize f32 f64 bool char str".split(" "));
  const TOK = /(\/\/[^\n]*)|(r#*"[^"]*"#*)|(b?"(?:[^"\\]|\\.)*")|(b?'(?:[^'\\\n]|\\[^'\n]{1,10})')|('[a-zA-Z_]\w*)|(#!?\[[^\n]*?\](?=\s*$|\s*(?:pub|fn|struct|enum|mod|impl|use|let|async|#|\/\/)))|(\b0x[\da-fA-F_]+\b|\b\d[\d_]*(?:\.\d[\d_]*)?(?:[eE][+-]?\d+)?(?:_?(?:u8|u16|u32|u64|u128|usize|i8|i16|i32|i64|i128|isize|f32|f64))?\b)|(\b[a-zA-Z_]\w*!)|(\b[A-Za-z_]\w*\b)/g;
  function hlLine(line) {
    let out = "", last = 0, m;
    TOK.lastIndex = 0;
    while ((m = TOK.exec(line))) {
      out += esc(line.slice(last, m.index));
      const t = m[0];
      let cls = "";
      if (m[1]) cls = "t-com";
      else if (m[2] || m[3] || m[4]) cls = "t-str";
      else if (m[5]) cls = "t-life";
      else if (m[6]) cls = "t-attr";
      else if (m[7]) cls = "t-num";
      else if (m[8]) cls = "t-mac";
      else if (m[9]) {
        if (KW.has(t)) cls = "t-kw";
        else if (t === "self" || t === "Self") cls = "t-self";
        else if (t === "true" || t === "false") cls = "t-num";
        else if (PRIM.has(t) || /^[A-Z]/.test(t)) cls = "t-ty";
        else if (/^\s*(?:::<[^>]*>)?\(/.test(line.slice(m.index + t.length))) cls = "t-fn";
      }
      out += cls ? `<span class="${cls}">${esc(t)}</span>` : esc(t);
      last = m.index + t.length;
    }
    return out + esc(line.slice(last));
  }
  function dedent(src) {
    src = src.replace(/\\`/g, "`").replace(/^\s*\n/, "").replace(/\s+$/, "");
    const lines = src.split("\n");
    const ind = Math.min(...lines.filter((l) => l.trim()).map((l) => l.match(/^ */)[0].length));
    return lines.map((l) => l.slice(ind)).join("\n");
  }
  RS.dedent = dedent;
  RS.hl = (src) => src.split("\n").map((l, i) => `<span class="ln" data-n="${i + 1}">${hlLine(l) || " "}</span>`).join("");
  const raw = (strings, vals) => String.raw({ raw: strings.raw }, ...vals);
  const PLAY = "https://play.rust-lang.org/?version=stable&mode=debug&edition=2024&code=";
  function codeBox(src, o = {}) {
    src = dedent(src);
    const id = nid("cb");
    RS.W[id] = src;
    const run = o.run ? `<a href="${PLAY}${encodeURIComponent(src)}" target="_blank" rel="noopener">▶ Run it</a>` : "";
    return `<div class="codebox" data-cb="${id}"><div class="bar"><span class="dots"><i></i><i></i><i></i></span><span class="ttl">${esc(o.title || "main.rs")}</span>${run}<button type="button" class="copy">📋 Copy</button></div><pre class="rs">${RS.hl(src)}</pre></div>` +
      (o.out ? `<div class="out">${esc(dedent(o.out))}</div>` : "");
  }
  /** rs`code` : a Rust code box */
  window.rs = (s, ...v) => codeBox(raw(s, v));
  /** code({title, run, out})`code` */
  window.code = (o = {}) => (s, ...v) => codeBox(raw(s, v), o);
  /** run`code` : a code box with a "Run it" (Rust Playground) link */
  window.run = (s, ...v) => codeBox(raw(s, v), { run: true });
  /** sh`cmd` : a terminal box */
  window.sh = (s, ...v) => {
    const src = dedent(raw(s, v));
    const id = nid("cb");
    RS.W[id] = src;
    return `<div class="codebox" data-cb="${id}"><div class="bar"><span class="dots"><i></i><i></i><i></i></span><span class="ttl">terminal</span><button type="button" class="copy">📋 Copy</button></div><pre class="rs">${src.split("\n").map((l) => `<span class="ln">${/^\$ /.test(l) ? `<span class="t-com">$</span> <span class="t-fn">${esc(l.slice(2))}</span>` : /^#/.test(l) ? `<span class="t-com">${esc(l)}</span>` : esc(l) || " "}</span>`).join("")}</pre></div>`;
  };
  /** err`rustc output` : a compiler error box */
  window.err = (s, ...v) => {
    const src = dedent(raw(s, v));
    const body = src.split("\n").map((l) => {
      const e = esc(l);
      if (/^error/.test(l)) return `<span class="e1">${e}</span>`;
      if (/^warning/.test(l)) return `<span class="e3">${e}</span>`;
      if (/^\s*(help|= help)/.test(l)) return `<span class="e4">${e}</span>`;
      if (/-->|^\s*(= note|note)/.test(l)) return `<span class="e2">${e}</span>`;
      if (/^\s*\d*\s*\|.*[\^-]{2,}|^\s*\|\s*[\^-]/.test(l)) return `<span class="e3">${e}</span>`;
      return e;
    }).join("\n");
    return `<div class="err"><div class="bar">🦀 the compiler says…</div><pre>${body}</pre></div>`;
  };

  /* ---------- small HTML helpers ---------- */
  RS.stage = (id, tag, hint = "↔ drag to spin") =>
    `<div class="stage" data-scene="${id}"><div class="stage-view"><span class="stage-tag">3D · ${tag}</span><span class="stage-hint">${hint}</span><div class="loading">✏️ sketching in 3D…</div><div class="stage-caption"></div></div><div class="stage-ui"></div></div>`;
  RS.eli5 = (html, who = "🧒", title = "Explain it like I'm 5") => `<div class="eli5"><span class="who">${who}</span><div><b class="t">${title}</b>${html}</div></div>`;
  RS.flips = (items, cls = "g3") => `<div class="grid ${cls}">${items.map((f) => `<div class="flip"><div class="flip-in"><div class="face" style="background:${f.c || "var(--n-yellow)"}"><span class="e">${f.e || ""}</span><h4>${f.t}</h4><small>${f.s || "tap to flip"}</small></div><div class="face back">${f.back}</div></div></div>`).join("")}</div>`;
  RS.tabs = (items) => {
    const id = nid("tb");
    return `<div class="tabs" id="${id}"><div class="tab-btns" role="tablist">${items.map((t, i) => `<button type="button" class="${i ? "" : "on"}" data-i="${i}">${t.label}</button>`).join("")}</div>${items.map((t, i) => `<div class="pane" data-i="${i}" ${i ? "hidden" : ""}>${t.html}</div>`).join("")}</div>`;
  };
  RS.bars = (rows, note) => `<div class="bars">${rows.map((r) => `<div class="row"><b>${r.label}</b><div class="track"><div class="fill" style="--w:${r.v}%;background:${r.c || "var(--rust)"}">${r.text || ""}</div></div></div>`).join("")}</div>${note ? `<p class="muted hand" style="margin-top:6px">${note}</p>` : ""}`;
  RS.table = (head, rows, o = {}) => `<div class="tbl-wrap"><table class="t"><thead><tr>${head.map((h) => `<th>${h}</th>`).join("")}</tr></thead><tbody>${rows.map((r) => `<tr${r.cls ? ` class="${r.cls}"` : ""}>${(r.cells || r).map((c) => (typeof c === "object" && c ? `<td class="${c.c}">${c.t}</td>` : `<td>${c}</td>`)).join("")}</tr>`).join("")}</tbody></table></div>`;
  /** quiz: [{q, code, opts:[...], ok, why}] */
  RS.quiz = (items, o = {}) => {
    const id = nid("qz");
    return `<div class="quiz" data-out="#${id}">${o.title === false ? "" : `<div class="quiz-top"><span class="score" id="${id}"></span>${items.length > 3 ? '<button type="button" class="btn ghost quiz-reset">↺ Try again</button>' : ""}</div>`}${items.map((it, n) => `<div class="q"><p>${o.numbered === false ? "" : n + 1 + ". "}${it.q}</p>${it.code || ""}<div class="opts${it.row ? " row" : ""}">${it.opts.map((op, i) => `<button type="button"${i === it.ok ? " data-ok" : ""}>${op}</button>`).join("")}</div><div class="why">${it.why || ""}</div></div>`).join("")}</div>`;
  };
  /** compile-or-not game: [{code, ok:boolean, why}] */
  RS.compileGame = (items) => RS.quiz(items.map((it) => ({ q: it.q || "Does this compile?", code: it.code, opts: ["✅ Compiles", "❌ Compiler error"], ok: it.ok ? 0 : 1, why: it.why, row: true })));
  RS.recap = (items) => `<div class="recap"><h4>📝 Chapter in a nutshell</h4><ul>${items.map((i) => `<li>${i}</li>`).join("")}</ul></div>`;
  RS.checklist = (key, items) => `<ul class="check" data-key="rust-check-${key}" data-out="#ck-${key}">${items.map((i) => `<li>${i}</li>`).join("")}</ul><p class="score" id="ck-${key}"></p>`;

  /* ---------- memory sketch: stack on the left, heap on the right ----------
     spec = { stack: [{name, frame?, cells:[[key, value, toId?]], c?, gone?}],
              heap:  [{id, label?, cells:[ "v" | {v, to?} ], c?, gone?}], caption? } */
  RS.mem = (spec) => {
    const SX = 64, KW_ = 70, VW = 150, RH = 32, HX = 430;
    const stack = spec.stack || [], heap = spec.heap || [];
    const hasHeap = heap.length > 0;
    const W = hasHeap ? 800 : 360;
    let y = 58, svg = "", arrows = [];
    const pos = {};
    stack.forEach((v) => {
      if (v.frame) { svg += `<text x="${SX - 40}" y="${y + 10}" class="vname" style="fill:var(--ink-soft)">${esc(v.frame)}</text>`; y += 26; }
      const top = y + 8;
      svg += `<g class="${v.gone ? "gone" : ""}"><text x="${SX}" y="${y + 2}" class="vname">${esc(v.name)}</text>`;
      y += 10;
      v.cells.forEach((c, i) => {
        const cy = y + i * RH;
        svg += `<rect x="${SX}" y="${cy}" width="${KW_}" height="${RH}" class="cell" style="fill:#fffaf0"/><text x="${SX + 8}" y="${cy + 21}" class="k">${esc(c[0])}</text>`;
        svg += `<rect x="${SX + KW_}" y="${cy}" width="${VW}" height="${RH}" class="cell" style="fill:${v.c || "var(--n-orange)"}"/><text x="${SX + KW_ + 10}" y="${cy + 21}" class="v">${esc(c[1])}</text>`;
        if (c[2]) arrows.push({ x: SX + KW_ + VW - 14, y: cy + RH / 2, to: c[2], gone: v.gone, fromStack: true });
      });
      const h = v.cells.length * RH;
      if (v.gone) svg += `<line x1="${SX - 6}" y1="${top}" x2="${SX + KW_ + VW + 6}" y2="${top + h + 4}" class="xmark"/><line x1="${SX + KW_ + VW + 6}" y1="${top}" x2="${SX - 6}" y2="${top + h + 4}" class="xmark"/>`;
      svg += "</g>";
      pos["s:" + v.name] = { x: SX, y: top + h / 2 - 4, h };
      y += h + 30;
    });
    const stackH = y;
    let hy = 58;
    heap.forEach((b) => {
      const ws = b.cells.map((c) => { const v = typeof c === "object" ? c.v : c; return Math.max(42, String(v).length * 9.5 + 18); });
      const total = ws.reduce((a, b2) => a + b2, 0);
      svg += `<g class="${b.gone ? "gone" : ""}">`;
      if (b.label) svg += `<text x="${HX}" y="${hy + 2}" class="vname">${esc(b.label)}</text>`;
      const top = hy + 10;
      let cx = HX;
      b.cells.forEach((c, i) => {
        const v = typeof c === "object" ? c.v : c;
        svg += `<rect x="${cx}" y="${top}" width="${ws[i]}" height="40" class="cell" style="fill:${(typeof c === "object" && c.c) || b.c || "var(--n-green)"}"/><text x="${cx + ws[i] / 2}" y="${top + 26}" text-anchor="middle" class="v">${esc(v)}</text>`;
        if (typeof c === "object" && c.to) arrows.push({ x: cx + ws[i] / 2, y: top + 40, to: c.to, gone: b.gone, down: true });
        cx += ws[i];
      });
      if (b.gone) svg += `<line x1="${HX - 4}" y1="${top - 4}" x2="${cx + 4}" y2="${top + 44}" class="xmark"/>`;
      svg += "</g>";
      pos[b.id] = { x: HX, y: top + 20, w: total };
      hy = top + 40 + 34;
    });
    const H = Math.max(stackH, hy) + 6;
    arrows.forEach((a) => {
      const t = pos[a.to];
      if (!t) return;
      let d;
      if (a.to.startsWith("s:")) d = `M${a.x} ${a.y} C ${a.x + 60} ${a.y}, ${SX + KW_ + VW + 60} ${t.y}, ${SX + KW_ + VW + 6} ${t.y}`;
      else if (a.down) d = `M${a.x} ${a.y} C ${a.x} ${a.y + 40}, ${t.x - 50} ${t.y}, ${t.x - 4} ${t.y}`;
      else d = `M${a.x} ${a.y} C ${a.x + 90} ${a.y}, ${t.x - 90} ${t.y}, ${t.x - 4} ${t.y}`;
      svg += `<circle cx="${a.x}" cy="${a.y}" r="5" style="fill:var(--rust)" class="${a.gone ? "gone" : ""}"/><path d="${d}" class="arrow ${a.gone ? "gone" : ""}" marker-end="url(#mArr)"/>`;
    });
    const lanes = `<rect x="10" y="8" width="${hasHeap ? 360 : 340}" height="${H - 12}" rx="16" class="lane"/><text x="22" y="38" class="lane-t">Stack</text>` +
      (hasHeap ? `<rect x="${HX - 24}" y="8" width="${W - HX + 14}" height="${H - 12}" rx="16" class="lane"/><text x="${W - 22}" y="38" text-anchor="end" class="lane-t">Heap</text>` : "");
    return `<figure class="mem${hasHeap ? " scroll-x" : ""}"><svg viewBox="0 0 ${W} ${H}" style="${hasHeap ? "min-width:560px" : `max-width:${W}px;margin:auto`}" role="img" aria-label="${esc(spec.caption || "memory sketch")}"><defs><marker id="mArr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" style="fill:var(--rust)"/></marker></defs>${lanes}${svg}</svg>${spec.caption ? `<figcaption>${spec.caption}</figcaption>` : ""}</figure>`;
  };

  /** stepper: {title, code, steps:[{line|lines, note, mem}]} */
  RS.stepper = (spec) => {
    const id = nid("sp");
    RS.W[id] = { ...spec, code: dedent(spec.code) };
    return `<div class="stepper" data-sp="${id}"><div class="st-top"><b>👣 ${esc(spec.title || "Step through it")}</b><button type="button" class="prev">◀ Back</button><span class="count"></span><button type="button" class="next">Next ▶</button><button type="button" class="reset" aria-label="Start again">↺</button></div><div class="st-body"><div class="st-code"><pre class="rs">${RS.hl(dedent(spec.code))}</pre></div><div class="st-state"><div class="st-note"></div><div class="st-mem"></div></div></div></div>`;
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
      const btns = $$(".tab-btns button", tb), panes = $$(":scope > .pane", tb);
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
      const paint = () => { const n = items.filter((li) => li.classList.contains("on")).length; if (out) out.textContent = `${n} / ${items.length}` + (n === items.length ? " 🏆 Rustacean!" : ""); };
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
      const sp = RS.W[el.dataset.sp];
      let i = 0;
      const lines = $$(".ln", el);
      const show = () => {
        const s = sp.steps[i];
        const hot = [].concat(s.lines || s.line || []);
        lines.forEach((l, n) => { l.classList.toggle("hot", hot.includes(n + 1)); l.classList.toggle("dim", hot.length > 0 && !hot.includes(n + 1) && s.dim); });
        $(".st-note", el).innerHTML = s.note || "";
        $(".st-mem", el).innerHTML = s.mem ? RS.mem(s.mem) : "";
        $(".count", el).textContent = `${i + 1} / ${sp.steps.length}`;
        $(".prev", el).disabled = i === 0;
        $(".next", el).disabled = i === sp.steps.length - 1;
        const hotEl = lines[hot[0] - 1];
        const pre = $("pre", el);
        if (hotEl && pre.scrollHeight > pre.clientHeight) pre.scrollTop = hotEl.offsetTop - 40;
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
    $$(".sym-grid", root).forEach((g) => {
      const out = $(g.dataset.out, root);
      $$("button", g).forEach((b) => b.addEventListener("click", () => {
        $$("button", g).forEach((x) => x.classList.toggle("on", x === b));
        out.innerHTML = $(`template[data-sym="${b.dataset.sym}"]`, root).innerHTML;
      }));
      const first = $("button", g);
      if (first) first.click();
    });
    if (RS.onRender) RS.onRender.forEach((f) => { try { f(root); } catch (e) { console.error(e); } });
  }
  RS.onRender = [];

  // copy buttons (delegated)
  document.addEventListener("click", (e) => {
    const b = e.target.closest(".codebox .copy");
    if (!b) return;
    const src = RS.W[b.closest(".codebox").dataset.cb];
    const done = () => { b.textContent = "✅ Copied"; setTimeout(() => (b.textContent = "📋 Copy"), 1400); };
    if (navigator.clipboard) navigator.clipboard.writeText(src).then(done, () => {});
  });

  function confetti(n = 60) {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const cols = ["#f74c00", "#ff3d8b", "#ffcf1f", "#8ee03c", "#10bfc6", "#3a7bff", "#8a3ffc"];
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
  RS.confetti = confetti;

  /* ---------- views ---------- */
  const doneList = () => store.get("rust-done", []);
  function chapterNo(ch) { return ch.num != null ? ch.num : "★"; }

  function homeView() {
    const done = doneList();
    const parts = RS.PARTS.map((p, pi) => {
      const chs = RS.chapters.filter((c) => c.part === p.id);
      if (!chs.length) return "";
      return `<div class="part-h" id="part-${p.id}"><span class="pill">${p.id === "bonus" ? "Bonus" : "Part " + (pi + 1)}</span><h3>${p.name}</h3><span class="muted">${p.blurb}</span></div>
      <div class="ch-grid">${chs.map((c) => `<a class="ch-card reveal${done.includes(c.id) ? " done" : ""}" href="#/${c.id}"><span class="done-star">⭐</span><span class="n" style="background:${p.color}">${chapterNo(c)}</span><span><h4>${c.title}</h4><p>${c.tag}</p></span></a>`).join("")}</div>`;
    }).join("");
    const first = RS.chapters[0];
    return `<section class="hero"><div class="wrap">
      <div class="hero-grid">
        <div>
          <p class="kid">a sketchbook guide for absolutely everyone ✏️</p>
          <h1><span class="w w1">The</span> <span class="w w2">Rust</span> <span class="w w3">Sketchbook</span></h1>
          <p class="sub">Rust is a programming language that is <span class="hl">as fast as C</span>, but it <b>refuses to let you make whole families of memory bugs</b>. Learn it here with drawings, 3D toys, real code you can run, and a crab called <b>Ferris</b> 🦀.</p>
          <div class="badges">
            <span class="badge" style="background:var(--n-green)">🧒 Kid-friendly words</span>
            <span class="badge" style="background:var(--n-yellow)">🎮 ${RS.chapters.length - 4}+ 3D models</span>
            <span class="badge" style="background:var(--n-pink)">▶ Runnable examples</span>
            <span class="badge" style="background:var(--n-blue)">🚀 Zero → expert</span>
          </div>
          <div class="cta-row">
            <a class="btn rust" href="#/${first ? first.id : ""}">Start Chapter 1 →</a>
            <a class="btn ghost" href="#/reading-rust">🔍 Rust symbol decoder</a>
          </div>
        </div>
        ${RS.stage("hero", "Meet Ferris", "↔ drag · tap Ferris")}
      </div>
      <div class="grid g3 block">
        <div class="note reveal"><h4>💡 Rust in one sentence</h4><p>Rust is a <b>fast, compiled language</b> that checks your program for memory and threading mistakes <b>before it ever runs</b>, without needing a garbage collector.</p></div>
        <div class="note pink reveal"><h4>🧒 Explain it like I'm 5</h4><p>Imagine a toy box with one strict rule: <b>every toy has exactly one owner</b>, and you must ask before you borrow. Nobody fights, nothing gets lost, and the room is tidied the moment you're done. That's Rust.</p></div>
        <div class="note blue reveal"><h4>🗺️ How to use this book</h4><p>Go in order, or jump around with <b>📚 Chapters</b>. Spin every 3D model, press every button, hit <b>▶ Run it</b> on code, and mark chapters ⭐ done.</p></div>
      </div>
      <div class="block">
        <h3 class="block-title">🗺️ Your learning map</h3>
        <div class="map">${RS.PARTS.map((p, pi) => { const chs = RS.chapters.filter((c) => c.part === p.id); if (!chs.length) return ""; return `<a href="#/${chs[0].id}" style="background:${p.color}"><b>${p.id === "bonus" ? "🎁 Bonus" : "Part " + (pi + 1) + " · " + p.name}</b><span>${p.blurb}</span></a>`; }).join("")}</div>
      </div>
      <div class="block" id="all">
        <h3 class="block-title">📚 All chapters</h3>
        <p class="muted" id="homeDone"></p>
        ${parts}
      </div>
    </div></section>`;
  }

  function chapterView(ch) {
    const i = RS.chapters.indexOf(ch);
    const prev = RS.chapters[i - 1], next = RS.chapters[i + 1];
    const p = partOf(ch);
    const pi = RS.PARTS.indexOf(p);
    const html = RS.links(typeof ch.html === "function" ? ch.html() : ch.html);
    return `<article class="chapter" data-id="${ch.id}"><div class="wrap">
      <header class="ch-head">
        <div class="ch-num" style="background:${p.color}">${chapterNo(ch)}</div>
        <div><div class="kicker"><span>${p.id === "bonus" ? "Bonus" : "Part " + (pi + 1) + " · " + p.name}</span>${ch.level ? `<span class="lvl lvl-${ch.level}">${LEVELS[ch.level]}</span>` : ""}${ch.minutes ? `<span>⏱ ${ch.minutes} min</span>` : ""}</div>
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
    const ch = RS.chapters.find((c) => c.id === id);
    const key = ch ? ch.id : "home";
    if (key === current) return;
    current = key;
    if (window.Kit && Kit.clear) Kit.clear();
    app().innerHTML = ch ? chapterView(ch) : homeView();
    document.title = ch ? `${ch.title} · The Rust Sketchbook` : "The Rust Sketchbook";
    window.scrollTo(0, 0);
    if (window.Kit && Kit.scan) Kit.scan(app());
    initWidgets(app());
    reveal(app());
    paintDone();
    $$("#toc a").forEach((a) => a.classList.toggle("active", a.dataset.id === key));
  }
  RS.route = route;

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
    const n = RS.chapters.filter((c) => done.includes(c.id)).length;
    const txt = `⭐ ${n} / ${RS.chapters.length} chapters done`;
    $("#doneCount").textContent = txt;
    const hd = $("#homeDone");
    if (hd) hd.textContent = n ? txt + (n === RS.chapters.length ? " · you are a Rustacean! 🦀" : "") : "Tap any chapter to open it. Your progress is saved on this device.";
  }

  /* ---------- boot ---------- */
  /* chapters are numbered by position (part order, then file order), so new chapters can be
     inserted anywhere; text refers to another chapter as {{ch:<id>}} → "chapter N" link */
  RS.number = () => {
    let n = 0;
    const order = (c) => RS.PARTS.findIndex((p) => p.id === c.part);
    RS.chapters = RS.chapters.map((c, i) => [c, i]).sort((a, b) => order(a[0]) - order(b[0]) || a[1] - b[1]).map((x) => x[0]);
    RS.chapters.forEach((c) => { if (c.num !== null) c.num = ++n; });
  };
  RS.no = (id) => { const c = RS.chapters.find((x) => x.id === id); return c ? c.num : "?"; };
  RS.links = (h) => h.replace(/\{\{ch:([a-z0-9-]+)\}\}/g, (_, id) => `<a href="#/${id}">chapter ${RS.no(id)}</a>`);

  RS.boot = function () {
    RS.number();
    const root = document.documentElement;
    const paintTheme = () => {
      const dark = root.dataset.theme === "dark";
      $("#themeIco").textContent = dark ? "☀️" : "🌙";
      $("#themeLbl").textContent = dark ? "Day" : "Night";
    };
    $("#themeBtn").addEventListener("click", () => {
      root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
      try { localStorage.setItem("rust-theme", root.dataset.theme); } catch (e) {}
      paintTheme();
      if (window.Kit && Kit.refreshTheme) Kit.refreshTheme();
    });
    paintTheme();

    // drawer
    const toc = $("#toc");
    let lastPart = "";
    toc.innerHTML = `<li><a href="#/" data-id="home"><span class="n" style="background:var(--n-orange)">🏠</span><span class="t">Home &amp; learning map</span></a></li>`;
    RS.chapters.forEach((ch) => {
      const p = partOf(ch);
      if (p.id !== lastPart) {
        lastPart = p.id;
        const pi = RS.PARTS.indexOf(p);
        toc.insertAdjacentHTML("beforeend", `<li class="part">${p.id === "bonus" ? "🎁 Bonus" : "Part " + (pi + 1) + " · " + p.name}</li>`);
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

    // mark done (delegated)
    document.addEventListener("click", (e) => {
      const b = e.target.closest(".mark-done");
      if (!b) return;
      let done = doneList();
      const id = b.dataset.ch;
      if (done.includes(id)) done = done.filter((d) => d !== id);
      else { done.push(id); confetti(40); }
      store.set("rust-done", done);
      paintDone();
    });

    // progress + back to top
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
