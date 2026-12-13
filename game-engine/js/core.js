/* =========================================================
   GE: chapter registry, helpers for chapter files, router and widgets.
   Chapter files call GE.add({...}); index.html calls GE.boot() last.
   Routes: #/  (home)   #/<chapter-id>
   ========================================================= */
(function () {
  const GE = (window.GE = { chapters: [], W: {} });
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = (GE.esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])));
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} },
  };
  let uid = 0;
  const nid = (p) => p + ++uid;

  GE.PARTS = [
    { id: "welcome", name: "Press start", color: "var(--n-yellow)", icon: "🕹️", blurb: "What a game engine is, who's who, the whole machine on one page, one frame of its life, and your first game." },
    { id: "heart", name: "The heartbeat", color: "var(--n-pink)", icon: "💓", blurb: "The loop, time, input, objects, components, ECS, scenes, scripts, events and state machines." },
    { id: "maths", name: "Magic maths", color: "var(--n-blue)", icon: "📐", blurb: "Arrows, moving and turning, smooth curves and useful luck. No exam, just toys." },
    { id: "paint", name: "Painting the picture", color: "var(--n-purple)", icon: "🎨", blurb: "Sprites, triangles, cameras, the pipeline, shaders, materials, light, ray tracing, particles and the GPU." },
    { id: "move", name: "Making it move", color: "var(--n-green)", icon: "🤸", blurb: "Physics, collisions, joints, the hero's jump, animation, inverse kinematics and juicy game feel." },
    { id: "sense", name: "Senses & brains", color: "var(--n-orange)", icon: "🧠", blurb: "Sound, menus, enemies that think, finding the way, huge worlds, saving and playing with friends." },
    { id: "shop", name: "The workshop", color: "var(--n-teal)", icon: "🛠️", blurb: "The editor, assets, memory, threads, architecture, speed and catching bugs." },
    { id: "pro", name: "Pick, build, ship", color: "var(--n-red)", icon: "🚀", blurb: "Unity, Unreal, Godot or your own? Platforms, stores, fair play, design decisions, golden rules and the finished game." },
    { id: "bonus", name: "Bonus level", color: "var(--n-yellow)", icon: "🎁", blurb: "Cheat sheet, the engine zoo, glossary and the final boss quiz." },
  ];
  const LEVELS = ["", "Beginner", "Explorer", "Advanced", "Expert"];
  GE.add = (ch) => GE.chapters.push(ch);
  const partOf = (ch) => GE.PARTS.find((p) => p.id === ch.part) || GE.PARTS[0];

  /* ---------- multi-language highlighter ---------- */
  const words = (s) => new Set(s.split(/\s+/));
  const LANG = {
    js: { title: "game.js", com: "//", kw: words("async await break case catch class const continue default delete do else export extends finally for from function if import in instanceof let new null of return static super switch this throw true false try typeof undefined var void while yield") },
    cs: { title: "Frog.cs · C#", com: "//", kw: words("abstract as async await base bool break case catch class const continue default delegate do double else enum event false float for foreach get if in int interface internal is long namespace new null object out override params private protected public readonly ref return sealed set static string struct switch this throw true try using var virtual void volatile where while yield partial") },
    gd: { title: "frog.gd · GDScript", com: "#", kw: words("and as assert await break class class_name const continue elif else enum export extends false for func if in is match not null onready or pass return self setget signal static super true var void while bool int float String") },
    cpp: { title: "engine.cpp · C++", com: "//", kw: words("alignas auto bool break case char class const constexpr continue default delete do double else enum explicit extern false float for friend if inline int long namespace new noexcept nullptr operator override private protected public return short signed sizeof static static_cast struct switch template this throw true try typename union unsigned using virtual void volatile while uint8_t uint16_t uint32_t uint64_t int32_t size_t") },
    rust: { title: "main.rs · Rust", com: "//", kw: words("as async await break const continue crate else enum extern false fn for if impl in let loop match mod move mut pub ref return self static struct super trait true type unsafe use where while u8 u16 u32 i32 f32 bool") },
    glsl: { title: "shader · GLSL", com: "//", kw: words("attribute uniform varying in out inout const float int bool vec2 vec3 vec4 mat2 mat3 mat4 sampler2D void if else for return discard true false precision mediump highp") },
    py: { title: "tool.py", com: "#", kw: words("and as assert break class continue def del elif else except False finally for from global if import in is lambda None not or pass raise return True try while with yield") },
    sh: { title: "terminal", com: "#", flags: true, kw: words("build run new add install init clone push pull export cook test") },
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
  /* C preprocessor lines get their own colour, block comments that sit on one line too */
  function hlC(line, lang) {
    if (/^\s*(\/\*|\*)/.test(line)) return `<span class="t-com">${esc(line)}</span>`;
    const m = lang === "cpp" && line.match(/^(\s*#\s*\w+)(.*)$/);
    if (m) return `<span class="t-mac">${esc(m[1])}</span>${hlGeneric(m[2], lang).replace(/&lt;([\w./]+)&gt;/, '<span class="t-str">&lt;$1&gt;</span>')}`;
    return hlGeneric(line, lang);
  }
  function hlLine(line, lang) {
    if (/^(cpp|rust|js|cs|glsl)$/.test(lang)) return hlC(line, lang);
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
    return hlGeneric(line, LANG[lang] ? lang : "js");
  }
  function dedent(src) {
    src = src.replace(/\\`/g, "`").replace(/\\\$\{/g, "${").replace(/^\s*\n/, "").replace(/\s+$/, "");
    const lines = src.split("\n");
    const ind = Math.min(...lines.filter((l) => l.trim()).map((l) => l.match(/^ */)[0].length));
    return lines.map((l) => l.slice(ind)).join("\n");
  }
  GE.dedent = dedent;
  GE.hl = (src, lang = "js") => src.split("\n").map((l, i) => `<span class="ln" data-n="${i + 1}">${hlLine(l, lang) || " "}</span>`).join("");
  const raw = (strings, vals) => String.raw({ raw: strings.raw }, ...vals);
  const TITLES = { json: "data.json", yaml: "pipeline.yml", text: "notes", props: "settings.ini" };
  function codeBox(src, o = {}) {
    src = dedent(src);
    const lang = o.lang || "js";
    const id = nid("cb");
    GE.W[id] = src;
    const title = o.title || (LANG[lang] && LANG[lang].title) || TITLES[lang] || lang;
    return `<div class="codebox lang-${lang}" data-cb="${id}"><div class="bar"><span class="dots"><i></i><i></i><i></i></span><span class="ttl">${esc(title)}</span><button type="button" class="copy">📋 Copy</button></div><pre class="cd">${GE.hl(src, lang)}</pre></div>` +
      (o.out ? `<div class="out">${esc(dedent(o.out))}</div>` : "");
  }
  GE.codeBox = codeBox;
  ["js", "cs", "gd", "cpp", "rust", "glsl", "py", "sh", "json", "yaml"].forEach((lang) => {
    window["$" + lang] = (s, ...v) => codeBox(raw(s, v), { lang });
  });
  /** code({lang, title, out})`code` */
  window.code = (o = {}) => (s, ...v) => codeBox(raw(s, v), o);

  /* ---------- small HTML helpers ---------- */
  GE.stage = (id, tag, hint = "↔ drag to spin") =>
    `<div class="stage" data-scene="${id}"><div class="stage-view"><span class="stage-tag">3D · ${tag}</span><span class="stage-hint">${hint}</span><div class="loading">✏️ sketching in 3D…</div><div class="stage-caption"></div></div><div class="stage-ui"></div></div>`;
  GE.eli5 = (html, who = "🧒", title = "Explain it like I'm 5") => `<div class="eli5"><span class="who">${who}</span><div><b class="t">${title}</b>${html}</div></div>`;
  GE.flips = (items, cls = "g3") => `<div class="grid ${cls}">${items.map((f) => `<div class="flip"><div class="flip-in"><div class="face" style="background:${f.c || "var(--n-yellow)"}"><span class="e">${f.e || ""}</span><h4>${f.t}</h4><small>${f.s || "tap to flip"}</small></div><div class="face back">${f.back}</div></div></div>`).join("")}</div>`;
  GE.tabs = (items) => {
    const id = nid("tb");
    return `<div class="tabs" id="${id}"><div class="tab-btns" role="tablist">${items.map((t, i) => `<button type="button" class="${i ? "" : "on"}" data-i="${i}">${t.label}</button>`).join("")}</div>${items.map((t, i) => `<div class="pane" data-i="${i}" ${i ? "hidden" : ""}>${t.html}</div>`).join("")}</div>`;
  };
  GE.bars = (rows, note) => `<div class="bars">${rows.map((r) => `<div class="row"><b>${r.label}</b><div class="track"><div class="fill" style="--w:${r.v}%;background:${r.c || "var(--accent)"}">${r.text || ""}</div></div></div>`).join("")}</div>${note ? `<p class="muted hand" style="margin-top:6px">${note}</p>` : ""}`;
  GE.table = (head, rows) => `<div class="tbl-wrap"><table class="t"><thead><tr>${head.map((h) => `<th>${h}</th>`).join("")}</tr></thead><tbody>${rows.map((r) => `<tr${r.cls ? ` class="${r.cls}"` : ""}>${(r.cells || r).map((c) => (typeof c === "object" && c ? `<td class="${c.c}">${c.t}</td>` : `<td>${c}</td>`)).join("")}</tr>`).join("")}</tbody></table></div>`;
  /** quiz: [{q, code, opts:[...], ok, why}]; options are shuffled on every render */
  GE.quiz = (items, o = {}) => {
    const id = nid("qz");
    return `<div class="quiz" data-out="#${id}">${o.title === false ? "" : `<div class="quiz-top"><span class="score" id="${id}"></span>${items.length > 3 ? '<button type="button" class="btn ghost quiz-reset">↺ Try again</button>' : ""}</div>`}${items.map((it, n) => `<div class="q"><p>${o.numbered === false ? "" : n + 1 + ". "}${it.q}</p>${it.code || ""}<div class="opts${it.row ? " row" : ""}">${it.opts.map((op, i) => [Math.random(), `<button type="button"${i === it.ok ? " data-ok" : ""}>${op}</button>`]).sort((a, b) => a[0] - b[0]).map((o) => o[1]).join("")}</div><div class="why">${it.why || ""}</div></div>`).join("")}</div>`;
  };
  /** links to the other books in this library */
  GE.deeper = (items) => `<div class="deeper"><b>📚 Go deeper:</b> ${items.map(([t, h]) => `<a href="${h}">${t}</a>`).join("")}</div>`;
  /** a comic strip: [{e: "🦝 🫙", say, t, bg}] */
  GE.comic = (items) => `<div class="comic">${items.map((p, i) => `<figure style="--c:${p.bg || ["var(--n-yellow)", "var(--n-blue)", "var(--n-pink)", "var(--n-green)", "var(--n-purple)", "var(--n-orange)"][i % 6]}"><div class="pic">${p.say ? `<span class="say">${p.say}</span>` : ""}<span class="em">${p.e}</span></div><figcaption><b>${i + 1}</b> ${p.t}</figcaption></figure>`).join("")}</div>`;
  /** boxes joined by arrows: [{e, t, s, c}] */
  GE.flow = (items, cap) => `<figure class="flow"><div>${items.map((n, i) => `${i ? `<i class="ar">${n.a || ""}</i>` : ""}<span class="nd" style="--c:${n.c || "var(--n-yellow)"}"><em>${n.e || ""}</em><b>${n.t}</b>${n.s ? `<small>${n.s}</small>` : ""}</span>`).join("")}</div>${cap ? `<figcaption>${cap}</figcaption>` : ""}</figure>`;
  /** hand-drawn SVG */
  GE.sketch = (w, h, inner, cap, o = {}) => `<figure class="sketch-box scroll-x"><svg class="sketch${o.narrow ? " narrow" : ""}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc((cap || "sketch").replace(/<[^>]+>/g, ""))}">${inner}</svg>${cap ? `<figcaption>${cap}</figcaption>` : ""}</figure>`;
  /** rows of labelled cells (a page, a record, a disk block…): [{label, cells:[str | {v, c, w, dim, s}]}] */
  GE.cells = (rows, cap) => `<figure class="cells"><div class="scroll-x">${rows.map((r) => `<div class="cr">${r.label ? `<b>${r.label}</b>` : ""}${r.cells.map((c) => { const o = typeof c === "object" ? c : { v: c }; return `<span class="${o.dim ? "dim" : ""}" style="background:${o.c || "var(--card)"};${o.c ? "color:var(--n-ink);" : ""}flex:${o.w || 1} 0 auto">${o.v}${o.s ? `<small>${o.s}</small>` : ""}</span>`; }).join("")}</div>`).join("")}</div>${cap ? `<figcaption>${cap}</figcaption>` : ""}</figure>`;
  /** a hands-on lab (js/labs.js) */
  GE.labs = {};
  GE.lab = (id, title, sub = "") => `<div class="lab" data-lab="${id}"><div class="lab-top"><b>🧪 ${title}</b>${sub ? `<span>${sub}</span>` : ""}</div><div class="lab-body"></div></div>`;
  /** tap-through sequence diagram: {title, actors: [{e, n, c}], steps: [{f, t, l, n, c} | {at, l, n, c}]}
      f/t = from/to actor index, at = something happening inside one actor, l = label, n = explanation, c = css colour */
  GE.seq = (spec) => {
    const id = nid("sq"), n = spec.actors.length;
    GE.W[id] = spec;
    const rows = spec.steps.map((s, i) => {
      if (s.at != null) return `<li class="sr self" data-i="${i}" style="--l:${((s.at + 0.5) / n) * 100}%;--mc:${s.c || "var(--ink)"}"><span class="box">${s.l}</span></li>`;
      const a = Math.min(s.f, s.t), d = Math.abs(s.f - s.t);
      return `<li class="sr ${s.t > s.f ? "r" : "l"}" data-i="${i}" style="--l:${((a + 0.5) / n) * 100}%;--w:${(d / n) * 100}%;--mc:${s.c || "var(--accent)"}"><div class="msg"><span class="lb">${s.l}</span><i></i></div></li>`;
    }).join("");
    return `<div class="seq" data-sq="${id}"><div class="st-top"><b>👣 ${spec.title}</b><button type="button" class="prev">◀ Back</button><span class="count"></span><button type="button" class="next">Next ▶</button><button type="button" class="all">Show all</button></div>
      <div class="sq-view"><div class="sq-act">${spec.actors.map((a) => `<span style="--c:${a.c || "var(--n-yellow)"}"><em>${a.e}</em>${a.n}</span>`).join("")}</div><div class="sq-body"><div class="sq-lines">${spec.actors.map((a, i) => `<i style="left:${((i + 0.5) / n) * 100}%"></i>`).join("")}</div><ol>${rows}</ol></div></div><div class="sq-note" aria-live="polite"></div></div>`;
  };
  function initSeq(el) {
    const sp = GE.W[el.dataset.sq], rows = $$(".sr", el);
    let i = 0;
    const show = () => {
      rows.forEach((r, k) => { r.classList.toggle("on", k <= i); r.classList.toggle("cur", k === i); });
      $(".sq-note", el).innerHTML = `<b>${Math.min(i, rows.length - 1) + 1}.</b> ${GE.links(sp.steps[Math.min(i, rows.length - 1)].n || "")}`;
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
  GE.recap = (items) => `<div class="recap"><h4>📝 Chapter in a nutshell</h4><ul>${items.map((i) => `<li>${i}</li>`).join("")}</ul></div>`;
  GE.checklist = (key, items) => `<ul class="check" data-key="gameengine-check-${key}" data-out="#ck-${key}">${items.map((i) => `<li>${i}</li>`).join("")}</ul><p class="score" id="ck-${key}"></p>`;
  GE.term = (pairs) => `<div class="terms">${pairs.map(([t, d, c]) => `<div class="term" style="--c:${c || "var(--n-yellow)"}"><b>${t}</b><span>${d}</span></div>`).join("")}</div>`;
  GE.steps = (items) => `<ol class="steps">${items.map((s, i) => `<li><span class="sn">${i + 1}</span><div>${Array.isArray(s) ? `<b>${s[0]}</b><br>${s[1]}` : s}</div></li>`).join("")}</ol>`;
  GE.dodont = (dos, donts) => `<div class="grid g2"><div class="card do"><h4>✅ Do</h4><ul>${dos.map((d) => `<li>${d}</li>`).join("")}</ul></div><div class="card dont"><h4>🚫 Don't</h4><ul>${donts.map((d) => `<li>${d}</li>`).join("")}</ul></div></div>`;

  /** stepper: {title, lang, code, steps:[{line|lines, note, log, html}]} */
  GE.stepper = (spec) => {
    const id = nid("sp");
    GE.W[id] = { ...spec, code: dedent(spec.code || "") };
    const hasCode = !!spec.code;
    return `<div class="stepper${hasCode ? "" : " no-code"}" data-sp="${id}"><div class="st-top"><b>👣 ${esc(spec.title || "Step through it")}</b><button type="button" class="prev">◀ Back</button><span class="count"></span><button type="button" class="next">Next ▶</button><button type="button" class="reset" aria-label="Start again">↺</button></div><div class="st-body">${hasCode ? `<div class="st-code"><pre class="cd">${GE.hl(dedent(spec.code), spec.lang || "js")}</pre></div>` : ""}<div class="st-state"><div class="st-note"></div><div class="st-mem"></div></div></div></div>`;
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
      const sp = GE.W[el.dataset.sp];
      let i = 0;
      const lines = $$(".ln", el);
      const show = () => {
        const s = sp.steps[i];
        const hot = [].concat(s.lines || s.line || []);
        lines.forEach((l, n) => l.classList.toggle("hot", hot.includes(n + 1)));
        $(".st-note", el).innerHTML = GE.links(s.note || "");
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
      const fn = GE.labs[el.dataset.lab];
      if (!fn) { console.error("no lab", el.dataset.lab); return; }
      try { fn($(".lab-body", el)); } catch (e) { console.error("lab " + el.dataset.lab, e); }
    });
    if (GE.onRender) GE.onRender.forEach((f) => { try { f(root); } catch (e) { console.error(e); } });
  }
  GE.onRender = [];

  // copy buttons (delegated)
  document.addEventListener("click", (e) => {
    const b = e.target.closest(".codebox .copy");
    if (!b) return;
    const src = GE.W[b.closest(".codebox").dataset.cb];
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
  GE.confetti = confetti;

  /* ---------- views ---------- */
  const doneList = () => store.get("gameengine-done", []);
  const chapterNo = (ch) => (ch.num != null ? ch.num : "★");
  const partLabel = (p) => (p.id === "bonus" ? "Bonus level" : "World " + (GE.PARTS.indexOf(p) + 1) + " · " + p.name);

  function homeView() {
    const done = doneList();
    const parts = GE.PARTS.map((p, pi) => {
      const chs = GE.chapters.filter((c) => c.part === p.id);
      if (!chs.length) return "";
      return `<div class="part-h" id="part-${p.id}"><span class="pill">${p.id === "bonus" ? "Bonus" : "World " + (pi + 1)}</span><h3>${p.name}</h3><span class="muted">${p.blurb}</span></div>
      <div class="ch-grid">${chs.map((c) => `<a class="ch-card reveal${done.includes(c.id) ? " done" : ""}" href="#/${c.id}"><span class="done-star">⭐</span><span class="n" style="background:${p.color}">${chapterNo(c)}</span><span><h4>${c.title}</h4><p>${c.tag}</p></span></a>`).join("")}</div>`;
    }).join("");
    const first = GE.chapters[0];
    const n3d = GE.chapters.filter((c) => c.part !== "bonus").length;
    const node = (c, p) => `<a href="#/${c.id}" class="${done.includes(c.id) ? "done" : ""}" style="--c:${p.color}"><i>${done.includes(c.id) ? "⭐" : chapterNo(c)}</i><span>${c.short || c.title}</span></a>`;
    const world = GE.PARTS.map((p, pi) => { const chs = GE.chapters.filter((c) => c.part === p.id); return chs.length ? `<div class="ow" style="--c:${p.color}"><div class="ow-h"><em>${p.icon}</em><div><small>${p.id === "bonus" ? "BONUS" : "WORLD " + (pi + 1)}</small><b>${p.name}</b></div></div><p>${p.blurb}</p><div class="ow-n">${chs.map((c) => node(c, p)).join("")}</div></div>` : ""; }).join("");
    return `<section class="hero"><div class="wrap">
      <div class="hero-grid">
        <div>
          <p class="kid">a sketchbook guide for players who want to peek behind the screen ✏️</p>
          <h1><span class="w w1">The</span> <span class="w w2">Game Engine</span> <span class="w w3">Sketchbook</span></h1>
          <p class="sub">A game engine is the <span class="hl">machine hidden inside every game</span>. Sixty times a second it listens to your thumbs, moves the world, checks what bumped into what, and paints a fresh picture. Learn how it all works with a panda, a frog, a tireless little robot, 3D toys, and <b>a real mini engine you can program right here</b> in your browser.</p>
          <div class="badges">
            <span class="badge" style="background:var(--n-green)">🧒 Kid-friendly words</span>
            <span class="badge" style="background:var(--n-yellow)">🧊 A 3D model per chapter</span>
            <span class="badge" style="background:var(--n-pink)">🧪 Hands-on labs</span>
            <span class="badge" style="background:var(--n-blue)">🎮 Games you can change</span>
          </div>
          <div class="cta-row">
            <a class="btn accent" href="#/${first ? first.id : ""}">▶ Press start</a>
            <a class="btn" href="#/project">🐸 Play Starfrog</a>
            <button type="button" class="btn ghost" data-find>🔎 Search</button>
            <a class="btn ghost" href="#/first-game">🎮 Make a game</a>
            <a class="btn ghost" href="#/choose">🤔 Which engine?</a>
            <a class="btn ghost" href="#/cheatsheet">📋 Cheat sheet</a>
          </div>
        </div>
        ${GE.stage("hero", "Starfrog, live", "↔ drag · press a button")}
      </div>
      <div class="block">
        <h3 class="block-title">🎭 Choose your character</h3>
        <div class="cast">
          <div style="--c:var(--n-pink)"><span>🐼</span><b>Mika</b><p>Makes a game called <b>Starfrog</b> for her little sister's birthday. Lots of ideas, zero experience. She is you!</p></div>
          <div style="--c:var(--n-green)"><span>🐸</span><b>Hopps</b><p>The hero of the game. All the stars fell out of the sky, and somebody has to collect them. On page one he can't even blink.</p></div>
          <div style="--c:var(--n-blue)"><span>⚙️</span><b>Turbo</b><p>The game engine. Runs 60 laps a second, carries everything, never gets bored. Does exactly what it's told.</p></div>
          <div style="--c:var(--n-purple)"><span>👾</span><b>Oops</b><p>Every bug, lag spike, falling-through-the-floor and cheater, rolled into one wobbly troublemaker.</p></div>
        </div>
      </div>
      <div class="grid g3 block">
        <div class="note reveal"><h4>💡 In one sentence</h4><p>A game engine is a <b>box of ready-made parts</b> (drawing, moving, bumping, sound, input) plus a <b>loop</b> that runs them all again and again, so you only have to make the part that is <i>your</i> game.</p></div>
        <div class="note pink reveal"><h4>🧒 Explain it like I'm 5</h4><p>A puppet theatre! The stage, lights, strings and music box are <b>the engine</b>. The puppets and the story are <b>the game</b>. With the same theatre you can play a hundred different stories.</p></div>
        <div class="note blue reveal"><h4>🎮 How to play this book</h4><p>Walk the map in order, or warp with <b>📚 Chapters</b> and its <b>🔎 search</b> (press <kbd>/</kbd>). Spin the 3D models, break things in the <b>🧪 labs</b>, change the code of the <b>🎮 games</b>, and collect a ⭐ per chapter.</p></div>
      </div>
      <div class="block">
        <h3 class="block-title">🗺️ The world map</h3>
        <div class="overworld">${world}</div>
      </div>
      <div class="block" id="all">
        <h3 class="block-title">📚 All chapters, in words</h3>
        <p class="muted" id="homeDone"></p>
        ${parts}
      </div>
    </div></section>`;
  }

  function chapterView(ch) {
    const i = GE.chapters.indexOf(ch);
    const prev = GE.chapters[i - 1], next = GE.chapters[i + 1];
    const p = partOf(ch);
    const html = GE.links(typeof ch.html === "function" ? ch.html() : ch.html);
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
    const ch = GE.chapters.find((c) => c.id === id);
    const key = ch ? ch.id : "home";
    if (key === current) return;
    current = key;
    if (window.Kit && Kit.clear) Kit.clear();
    app().innerHTML = ch ? chapterView(ch) : homeView();
    document.title = ch ? `${ch.title} · The Game Engine Sketchbook` : "The Game Engine Sketchbook";
    window.scrollTo(0, 0);
    if (window.Kit && Kit.scan) Kit.scan(app());
    initWidgets(app());
    reveal(app());
    paintDone();
    $$("#toc a").forEach((a) => a.classList.toggle("active", a.dataset.id === key));
    jumpTo();
  }
  GE.route = route;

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
      b.textContent = on ? "⭐ Star collected! (tap to undo)" : "☆ Collect this chapter's star";
    });
    $$("#toc a").forEach((a) => a.classList.toggle("done", done.includes(a.dataset.id)));
    const n = GE.chapters.filter((c) => done.includes(c.id)).length;
    const txt = `⭐ ${n} / ${GE.chapters.length} stars collected`;
    $("#doneCount").textContent = txt;
    const hd = $("#homeDone");
    if (hd) hd.textContent = n ? txt + (n === GE.chapters.length ? " · you are an engine wizard! 🏆" : "") : "Tap any chapter to open it. Your stars are saved on this device.";
  }

  /* ---------- boot ---------- */
  /* chapters are numbered by position (part order, then file order); text refers to
     another chapter as {{ch:<id>}} → "chapter N" link */
  GE.number = () => {
    let n = 0;
    const order = (c) => GE.PARTS.findIndex((p) => p.id === c.part);
    GE.chapters = GE.chapters.map((c, i) => [c, i]).sort((a, b) => order(a[0]) - order(b[0]) || a[1] - b[1]).map((x) => x[0]);
    GE.chapters.forEach((c) => { if (c.num !== null) c.num = ++n; });
  };
  GE.no = (id) => { const c = GE.chapters.find((x) => x.id === id); return c ? c.num : "?"; };
  GE.links = (h) => h.replace(/\{\{ch:([a-z0-9-]+)\}\}/g, (_, id) => `<a href="#/${id}">chapter ${GE.no(id)}</a>`);

  /* ---------- search over every chapter ----------
     The index is built once, the first time somebody searches: each chapter is cut at its h3 headings,
     and text hidden in steppers and sequence diagrams (GE.W) is added to the chapter's first piece. */
  let index = null;
  const norm = (t) => t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  function textOf(html) {
    const d = new DOMParser().parseFromString(html.replace(/<(svg|style|script)[\s\S]*?<\/\1>/g, " ").replace(/></g, "> <"), "text/html");
    return d.body.textContent.replace(/\s+/g, " ").trim();
  }
  function buildIndex() {
    index = [];
    GE.chapters.forEach((ch) => {
      const before = new Set(Object.keys(GE.W));
      const html = GE.links(typeof ch.html === "function" ? ch.html() : ch.html);
      let extra = "";
      Object.keys(GE.W).forEach((k) => {
        if (before.has(k)) return;
        const w = GE.W[k];
        if (w && w.steps) extra += " " + [w.title || "", ...w.steps.map((s) => `${s.l || ""} ${s.n || ""} ${s.note || ""} ${s.html || ""}`)].join(" ");
        delete GE.W[k]; // only the index needed it
      });
      html.split(/(?=<h3)/).forEach((part, i) => {
        const m = part.match(/^<h3[^>]*>([\s\S]*?)<\/h3>/);
        const head = m ? textOf(m[1]) : "", text = textOf((m ? part.slice(m[0].length) : part) + (i === 0 ? extra : ""));
        index.push({ ch, i: m ? i : 0, head, text, nHead: norm(head), nText: norm(text), nTitle: i === 0 ? norm(ch.title + " " + ch.tag) : "" });
      });
    });
  }
  GE.search = function (q) {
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
      const all = GE.search(q);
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
    GE.find = () => { openDrawer(true); inp.focus(); inp.select(); };
    document.addEventListener("click", (e) => { if (e.target.closest("[data-find]")) GE.find(); });
    document.addEventListener("keydown", (e) => {
      if (e.key !== "/" || e.ctrlKey || e.metaKey || e.altKey || /^(input|textarea|select)$/i.test(e.target.tagName || "") || e.target.isContentEditable) return;
      e.preventDefault(); GE.find();
    });
  }

  GE.boot = function () {
    GE.number();
    const root = document.documentElement;
    const paintTheme = () => {
      const dark = root.dataset.theme === "dark";
      $("#themeIco").textContent = dark ? "☀️" : "🌙";
      $("#themeLbl").textContent = dark ? "Day" : "Night";
    };
    $("#themeBtn").addEventListener("click", () => {
      root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
      try { localStorage.setItem("gameengine-theme", root.dataset.theme); } catch (e) {}
      paintTheme();
      if (window.Kit && Kit.refreshTheme) Kit.refreshTheme();
    });
    paintTheme();

    const toc = $("#toc");
    let lastPart = "";
    toc.innerHTML = `<li><a href="#/" data-id="home"><span class="n" style="background:var(--n-purple)">🏠</span><span class="t">Home &amp; learning map</span></a></li>`;
    GE.chapters.forEach((ch) => {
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
      store.set("gameengine-done", done);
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
