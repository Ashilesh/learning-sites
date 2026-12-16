/* =========================================================
   UX: chapter registry, helpers for chapter files, router and widgets.
   Chapter files call UX.add({...}); index.html calls UX.boot() last.
   Routes: #/  (home)   #/<chapter-id>
   Every chapter has its own hue (hueOf): the book walks once round the color wheel.
   ========================================================= */
(function () {
  const UX = (window.UX = { chapters: [], W: {} });
  const $ = (UX.$ = (s, r = document) => r.querySelector(s));
  const $$ = (UX.$$ = (s, r = document) => Array.from(r.querySelectorAll(s)));
  const esc = (UX.esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])));
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} },
  };
  let uid = 0;
  const nid = (p) => p + ++uid;

  // color of a part: filled in by UX.number() from the hues of its chapters
  UX.PARTS = [
    { id: "hello", name: "Hello, design", icon: "👋", blurb: "What UX is, what color theory is, who does what, and how a good idea becomes a good product." },
    { id: "people", name: "Know your people", icon: "🐘", blurb: "Ask, watch and listen. Then use how brains really work, instead of fighting them." },
    { id: "bones", name: "Build the bones", icon: "🦴", blurb: "Doors that explain themselves, tidy shelves, sketches, grids, grouping, big and small, and letters." },
    { id: "light", name: "How color works", icon: "🌈", blurb: "Light, eyes, mixing, the wheel, the three knobs of every color, color codes and tricks your brain plays." },
    { id: "color", name: "Using color", icon: "🎨", blurb: "Harmony, feelings, palettes, contrast, color blindness, dark mode, charts, gradients and brands." },
    { id: "craft", name: "Details people feel", icon: "✨", blurb: "Buttons, forms, errors, words, motion, icons, phones, patterns, and design that leaves nobody out." },
    { id: "pro", name: "Go pro", icon: "🚀", blurb: "Testing, measuring, honesty, design systems, teams, AI, a whole redesign, big decisions and golden rules." },
    { id: "bonus", name: "Bonus", icon: "🎁", blurb: "Cheat sheet, color stories, the museum of good and bad design, glossary and the big quiz." },
  ];
  const LEVELS = ["", "Beginner", "Explorer", "Advanced", "Expert"];
  UX.add = (ch) => UX.chapters.push(ch);
  const partOf = (ch) => UX.PARTS.find((p) => p.id === ch.part) || UX.PARTS[0];

  /* ---------- a small highlighter: css, html, js, json, text ---------- */
  const span = (c, t) => (t ? `<span class="${c}">${esc(t)}</span>` : "");
  const val = (v) => esc(v).replace(/(#[0-9a-fA-F]{3,8}\b)|(\b\d[\d.]*(?:px|rem|em|ms|s|%|deg|ch|vw)?)|(&quot;.*?&quot;)|(var|oklch|rgb|hsl|color-mix|light-dark|clamp|min|max|cubic-bezier|linear-gradient)(?=\()/g,
    (m, hex, n, s, f) => hex ? `<i class="dot" style="background:${hex}"></i><span class="t-num">${hex}</span>` : n ? `<span class="t-num">${n}</span>` : s ? `<span class="t-str">${s}</span>` : `<span class="t-fn">${f}</span>`);
  const JSKW = /\b(const|let|var|function|return|if|else|for|of|in|new|await|async|true|false|null)\b/g;
  function hlLine(line, lang) {
    if (lang === "text") return esc(line);
    const c = line.match(lang === "html" ? /^(\s*<!--.*-->\s*)$/ : lang === "js" ? /^(\s*\/\/.*)$/ : /^(\s*\/\*.*\*\/\s*)$/);
    if (c) return span("t-com", line);
    if (lang === "css") {
      const k = line.match(/^(.*?)(\s*\/\*.*\*\/\s*)$/), tail = k ? span("t-com", k[2]) : "";
      if (k) line = k[1];
      const m = line.match(/^(\s*)(--?[\w-]+|[a-z-]+)(\s*:\s*)([^{]*?)(;?)$/);
      return (m ? esc(m[1]) + span("t-ty", m[2]) + esc(m[3]) + val(m[4]) + esc(m[5]) : span("t-kw", line)) + tail;
    }
    if (lang === "html") return esc(line).replace(/(&lt;\/?)([\w-]+)/g, '$1<span class="t-kw">$2</span>').replace(/\s([\w-]+)=(&quot;.*?&quot;)/g, ' <span class="t-ty">$1</span>=<span class="t-str">$2</span>');
    if (lang === "json") return esc(line).replace(/(&quot;[^&]*&quot;)(\s*:)?/g, (_, s, k) => (k ? `<span class="t-ty">${s}</span>${k}` : `<span class="t-str">${s}</span>`)).replace(/(:\s*)(-?\d[\d.]*)/g, '$1<span class="t-num">$2</span>');
    const p = line.match(/^(.*?)(\s*\/\/ .*)?$/);
    return esc(p[1]).replace(/(&quot;.*?&quot;)/g, '<span class="t-str">$1</span>').replace(JSKW, '<span class="t-kw">$1</span>') + span("t-com", p[2] || "");
  }
  function dedent(src) {
    src = src.replace(/\\`/g, "`").replace(/\\\$\{/g, "${").replace(/^\s*\n/, "").replace(/\s+$/, "");
    const lines = src.split("\n");
    const ind = Math.min(...lines.filter((l) => l.trim()).map((l) => l.match(/^ */)[0].length));
    return lines.map((l) => l.slice(ind)).join("\n");
  }
  UX.dedent = dedent;
  UX.hl = (src, lang = "js") => src.split("\n").map((l, i) => `<span class="ln" data-n="${i + 1}">${hlLine(l, lang) || " "}</span>`).join("");
  const raw = (strings, vals) => String.raw({ raw: strings.raw }, ...vals);
  const TITLES = { css: "style.css", html: "page.html", js: "app.js", json: "tokens.json", text: "notes" };
  function codeBox(src, o = {}) {
    src = dedent(src);
    const lang = o.lang || "css", id = nid("cb");
    UX.W[id] = src;
    return `<div class="codebox lang-${lang}" data-cb="${id}"><div class="bar"><span class="dots"><i></i><i></i><i></i></span><span class="ttl">${esc(o.title || TITLES[lang] || lang)}</span><button type="button" class="copy">📋 Copy</button></div><pre class="cd" tabindex="0">${UX.hl(src, lang)}</pre></div>`;
  }
  UX.codeBox = codeBox;
  ["css", "html", "js", "json"].forEach((lang) => { window["$" + lang] = (s, ...v) => codeBox(raw(s, v), { lang }); });
  /** code({lang, title, out})`code` */
  window.code = (o = {}) => (s, ...v) => codeBox(raw(s, v), o);

  /* ---------- small HTML helpers ---------- */
  UX.stage = (id, tag, hint = "↔ drag to spin") =>
    `<div class="stage" data-scene="${id}"><div class="stage-view"><span class="stage-tag">3D · ${tag}</span><span class="stage-hint">${hint}</span><div class="loading">✏️ sketching in 3D…</div><div class="stage-caption" aria-live="polite"></div></div><div class="stage-ui"></div></div>`;
  UX.eli5 = (html, who = "🧒", title = "Explain it like I'm 5") => `<div class="eli5"><span class="who">${who}</span><div><b class="t">${title}</b>${html}</div></div>`;
  UX.flips = (items, cls = "g3") => `<div class="grid ${cls}">${items.map((f) => `<div class="flip"><div class="flip-in"><div class="face" style="background:${f.c || "var(--n-yellow)"}"><span class="e">${f.e || ""}</span><h4>${f.t}</h4><small>${f.s || "tap to flip"}</small></div><div class="face back">${f.back}</div></div></div>`).join("")}</div>`;
  UX.tabs = (items) => {
    const id = nid("tb");
    return `<div class="tabs" id="${id}"><div class="tab-btns" role="tablist">${items.map((t, i) => `<button type="button" role="tab" id="${id}t${i}" aria-controls="${id}p${i}" aria-selected="${!i}" tabindex="${i ? -1 : 0}" class="${i ? "" : "on"}" data-i="${i}">${t.label}</button>`).join("")}</div>${items.map((t, i) => `<div class="pane" role="tabpanel" id="${id}p${i}" aria-labelledby="${id}t${i}" data-i="${i}" ${i ? "hidden" : ""}>${t.html}</div>`).join("")}</div>`;
  };
  UX.bars = (rows, note) => `<div class="bars">${rows.map((r) => `<div class="row"><b>${r.label}</b><div class="track"><div class="fill" style="--w:${r.v}%;background:${r.c || "var(--accent)"}">${r.text || ""}</div></div></div>`).join("")}</div>${note ? `<p class="muted hand" style="margin-top:6px">${note}</p>` : ""}`;
  UX.table = (head, rows) => `<div class="tbl-wrap"><table class="t"><thead><tr>${head.map((h) => `<th>${h}</th>`).join("")}</tr></thead><tbody>${rows.map((r) => `<tr${r.cls ? ` class="${r.cls}"` : ""}>${(r.cells || r).map((c) => (typeof c === "object" && c ? `<td class="${c.c}">${c.t}</td>` : `<td>${c}</td>`)).join("")}</tr>`).join("")}</tbody></table></div>`;
  /** quiz: [{q, code, opts:[...], ok, why}]; options are shuffled on every render */
  UX.quiz = (items, o = {}) => {
    const id = nid("qz");
    return `<div class="quiz" data-out="#${id}">${o.title === false ? "" : `<div class="quiz-top"><span class="score" id="${id}"></span>${items.length > 3 ? '<button type="button" class="btn ghost quiz-reset">↺ Try again</button>' : ""}</div>`}${items.map((it, n) => `<div class="q"><p>${o.numbered === false ? "" : n + 1 + ". "}${it.q}</p>${it.code || ""}<div class="opts${it.row ? " row" : ""}">${it.opts.map((op, i) => [Math.random(), `<button type="button"${i === it.ok ? " data-ok" : ""}>${op}</button>`]).sort((a, b) => a[0] - b[0]).map((o) => o[1]).join("")}</div><div class="why" role="status">${it.why || ""}</div></div>`).join("")}</div>`;
  };
  /** links to the other books in this library */
  UX.deeper = (items) => `<div class="deeper"><b>📚 Go deeper:</b> ${items.map(([t, h]) => `<a href="${h}">${t}</a>`).join("")}</div>`;
  /** a comic strip: [{e: "🦝 🫙", say, t, bg}] */
  UX.comic = (items) => `<div class="comic">${items.map((p, i) => `<figure style="--c:${p.bg || ["var(--n-yellow)", "var(--n-blue)", "var(--n-pink)", "var(--n-green)", "var(--n-purple)", "var(--n-orange)"][i % 6]}"><div class="pic">${p.say ? `<span class="say">${p.say}</span>` : ""}<span class="em">${p.e}</span></div><figcaption><b>${i + 1}</b> ${p.t}</figcaption></figure>`).join("")}</div>`;
  /** boxes joined by arrows: [{e, t, s, c}] */
  UX.flow = (items, cap) => `<figure class="flow"><div>${items.map((n, i) => `${i ? `<i class="ar">${n.a || ""}</i>` : ""}<span class="nd" style="--c:${n.c || "var(--n-yellow)"}"><em>${n.e || ""}</em><b>${n.t}</b>${n.s ? `<small>${n.s}</small>` : ""}</span>`).join("")}</div>${cap ? `<figcaption>${cap}</figcaption>` : ""}</figure>`;
  /** hand-drawn SVG */
  UX.sketch = (w, h, inner, cap, o = {}) => `<figure class="sketch-box scroll-x"><svg class="sketch${o.narrow ? " narrow" : ""}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc((cap || "sketch").replace(/<[^>]+>/g, ""))}">${inner}</svg>${cap ? `<figcaption>${cap}</figcaption>` : ""}</figure>`;
  /** rows of labelled cells (a page, a record, a disk block…): [{label, cells:[str | {v, c, w, dim, s}]}] */
  UX.cells = (rows, cap) => `<figure class="cells"><div class="scroll-x">${rows.map((r) => `<div class="cr">${r.label ? `<b>${r.label}</b>` : ""}${r.cells.map((c) => { const o = typeof c === "object" ? c : { v: c }; return `<span class="${o.dim ? "dim" : ""}" style="background:${o.c || "var(--card)"};${o.c ? "color:var(--n-ink);" : ""}flex:${o.w || 1} 0 auto">${o.v}${o.s ? `<small>${o.s}</small>` : ""}</span>`; }).join("")}</div>`).join("")}</div>${cap ? `<figcaption>${cap}</figcaption>` : ""}</figure>`;
  /** a hands-on lab (js/labs.js) */
  UX.labs = {};
  UX.lab = (id, title, sub = "") => `<div class="lab" data-lab="${id}"><div class="lab-top"><b>🧪 ${title}</b>${sub ? `<span>${sub}</span>` : ""}</div><div class="lab-body"></div></div>`;
  /** tap-through sequence diagram: {title, actors: [{e, n, c}], steps: [{f, t, l, n, c} | {at, l, n, c}]}
      f/t = from/to actor index, at = something happening inside one actor, l = label, n = explanation, c = css colour */
  UX.seq = (spec) => {
    const id = nid("sq"), n = spec.actors.length;
    UX.W[id] = spec;
    const rows = spec.steps.map((s, i) => {
      if (s.at != null) return `<li class="sr self" data-i="${i}" style="--l:${((s.at + 0.5) / n) * 100}%;--mc:${s.c || "var(--ink)"}"><span class="box">${s.l}</span></li>`;
      const a = Math.min(s.f, s.t), d = Math.abs(s.f - s.t);
      return `<li class="sr ${s.t > s.f ? "r" : "l"}" data-i="${i}" style="--l:${((a + 0.5) / n) * 100}%;--w:${(d / n) * 100}%;--mc:${s.c || "var(--accent)"}"><div class="msg"><span class="lb">${s.l}</span><i></i></div></li>`;
    }).join("");
    return `<div class="seq" data-sq="${id}"><div class="st-top"><b>👣 ${spec.title}</b><button type="button" class="prev">◀ Back</button><span class="count"></span><button type="button" class="next">Next ▶</button><button type="button" class="all">Show all</button></div>
      <div class="sq-view"><div class="sq-act">${spec.actors.map((a) => `<span style="--c:${a.c || "var(--n-yellow)"}"><em>${a.e}</em>${a.n}</span>`).join("")}</div><div class="sq-body"><div class="sq-lines">${spec.actors.map((a, i) => `<i style="left:${((i + 0.5) / n) * 100}%"></i>`).join("")}</div><ol>${rows}</ol></div></div><div class="sq-note" aria-live="polite"></div></div>`;
  };
  function initSeq(el) {
    const sp = UX.W[el.dataset.sq], rows = $$(".sr", el);
    let i = 0;
    const show = () => {
      rows.forEach((r, k) => { r.classList.toggle("on", k <= i); r.classList.toggle("cur", k === i); });
      $(".sq-note", el).innerHTML = `<b>${Math.min(i, rows.length - 1) + 1}.</b> ${UX.links(sp.steps[Math.min(i, rows.length - 1)].n || "")}`;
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
  UX.recap = (items) => `<div class="recap"><h4>📝 Chapter in a nutshell</h4><ul>${items.map((i) => `<li>${i}</li>`).join("")}</ul></div>`;
  UX.checklist = (key, items) => `<ul class="check" data-key="uxcolor-check-${key}" data-out="#ck-${key}">${items.map((i) => `<li>${i}</li>`).join("")}</ul><p class="score" id="ck-${key}"></p>`;
  UX.term = (pairs) => `<div class="terms">${pairs.map(([t, d, c]) => `<div class="term" style="--c:${c || "var(--n-yellow)"}"><b>${t}</b><span>${d}</span></div>`).join("")}</div>`;
  UX.steps = (items) => `<ol class="steps">${items.map((s, i) => `<li><span class="sn">${i + 1}</span><div>${Array.isArray(s) ? `<b>${s[0]}</b><br>${s[1]}` : s}</div></li>`).join("")}</ol>`;
  UX.dodont = (dos, donts) => `<div class="grid g2"><div class="card do"><h4>✅ Do</h4><ul>${dos.map((d) => `<li>${d}</li>`).join("")}</ul></div><div class="card dont"><h4>🚫 Don't</h4><ul>${donts.map((d) => `<li>${d}</li>`).join("")}</ul></div></div>`;

  /** stepper: {title, lang, code, steps:[{line|lines, note, log, html}]} */
  UX.stepper = (spec) => {
    const id = nid("sp");
    UX.W[id] = { ...spec, code: dedent(spec.code || "") };
    const hasCode = !!spec.code;
    return `<div class="stepper${hasCode ? "" : " no-code"}" data-sp="${id}"><div class="st-top"><b>👣 ${esc(spec.title || "Step through it")}</b><button type="button" class="prev">◀ Back</button><span class="count"></span><button type="button" class="next">Next ▶</button><button type="button" class="reset" aria-label="Start again">↺</button></div><div class="st-body">${hasCode ? `<div class="st-code"><pre class="cd">${UX.hl(dedent(spec.code), spec.lang || "css")}</pre></div>` : ""}<div class="st-state"><div class="st-note"></div><div class="st-mem"></div></div></div></div>`;
  };

  /* ---------- widgets made for this book ---------- */
  /** a phone frame; inside it use the mini UI kit (.u-* classes in style.css) */
  UX.phone = (html, o = {}) => `<div class="ph ${o.cls || ""}"${o.st ? ` style="${o.st}"` : ""}><div class="ph-top"><span>9:41</span><b>${o.t || ""}</b><span>📶🔋</span></div><div class="ph-scr">${html}</div></div>`;
  /** phones next to each other: [{h, cap, ok}] (ok: true good, false bad, undefined neutral) */
  UX.phones = (items) => `<div class="phs">${items.map((p) => `<figure>${UX.phone(p.h, p)}<figcaption>${p.ok === undefined ? "" : p.ok ? '<b class="ok">✔ good</b> ' : '<b class="no">✘ not good</b> '}${p.cap || ""}</figcaption></figure>`).join("")}</div>`;
  /** before/after: drag the slider and the bad screen turns into the good one */
  UX.ba = (o) => {
    const id = nid("ba");
    return `<div class="ba" style="--x:100%"><div class="ba-ph">${o.wide ? "" : `<div class="ph-top"><span>9:41</span><b>${o.app || "Scoops"}</b><span>📶🔋</span></div>`}<div class="ba-st"><div class="ph-scr bad ${o.badCls || ""}" style="${o.badSt || ""}">${o.bad}</div><div class="ph-scr good ${o.goodCls || ""}" style="${o.goodSt || ""}" aria-hidden="true">${o.good}</div><i class="ba-line"></i></div></div>
      <div class="ba-side"><h4>${o.t}</h4><div class="seg" role="group" aria-label="Show the screen before or after the fix"><button type="button" class="on" data-x="100" aria-pressed="true">😖 Before</button><button type="button" data-x="0" aria-pressed="false">😃 After</button></div>
      <label for="${id}">…or drag to compare</label><input type="range" id="${id}" min="0" max="100" value="100" style="direction:rtl"><ul class="ba-why">${(o.why || []).map((w) => `<li>${w}</li>`).join("")}</ul></div></div>`;
  };
  function initBa(el) {
    const r = $("input", el), bs = $$(".seg button", el), good = $(".good", el), bad = $(".bad", el);
    const set = (v) => { el.style.setProperty("--x", v + "%"); r.value = v; bs.forEach((b) => { const on = +b.dataset.x === +v; b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); }); good.setAttribute("aria-hidden", v > 50); bad.setAttribute("aria-hidden", v <= 50); };
    let raf = 0;
    bs.forEach((b) => b.addEventListener("click", () => { cancelAnimationFrame(raf); const to = +b.dataset.x; let v = +r.value; const go = () => { v += (to - v) * 0.22; if (Math.abs(to - v) < 1) return set(to); set(v); raf = requestAnimationFrame(go); }; matchMedia("(prefers-reduced-motion: reduce)").matches ? set(to) : go(); }));
    r.addEventListener("input", () => set(+r.value));
  }
  /** color swatches you can tap to copy: [[hex, name, note]] */
  UX.swatches = (items, cls = "") => `<div class="sws ${cls}">${items.map(([h, n, t]) => `<button type="button" class="sw" data-hex="${h}" style="background:${h};color:${Hue.ink(h, "#000000")}"><b>${n || Hue.name(h)}</b><code>${h}</code>${t ? `<span>${t}</span>` : ""}</button>`).join("")}</div>`;
  /** "tap everything that's wrong": in the html, data-h="why it is wrong" marks a mistake, data-h="" something that is fine */
  UX.hunt = (o) => `<div class="hunt"><div class="hunt-ph">${UX.phone(o.html, { t: o.app || "Scoops", cls: o.cls })}</div><div class="hunt-side"><h4>🔍 ${o.t}</h4><p class="muted">${o.sub || "Tap everything in the phone that makes life hard for people."}</p><p class="score hunt-n" aria-live="polite"></p><ol class="hunt-li"></ol><button type="button" class="btn ghost sm hunt-show">🙈 Show me the rest</button></div></div>`;
  function initHunt(el) {
    const all = $$("[data-h]", el), wrong = all.filter((x) => x.dataset.h), list = $(".hunt-li", el), n = $(".hunt-n", el);
    let found = 0;
    const paint = (extra = "") => { n.textContent = `${found} / ${wrong.length} found${found === wrong.length ? " 🏆" : ""}${extra}`; };
    const hit = (x, show) => {
      if (x.classList.contains("hit")) return;
      if (!x.dataset.h) { x.classList.remove("fine"); void x.offsetWidth; x.classList.add("fine"); paint(" · that one is fine 🙂"); return; }
      x.classList.add("hit"); found++;
      list.insertAdjacentHTML("beforeend", `<li>${x.dataset.h}</li>`); paint();
      if (found === wrong.length) { $(".hunt-show", el).hidden = true; if (!show) confetti(50); }
    };
    all.forEach((x) => {
      x.tabIndex = 0; x.setAttribute("role", "button");
      x.addEventListener("click", (e) => { e.stopPropagation(); hit(x); });
      x.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); e.stopPropagation(); hit(x); } });
    });
    $(".hunt-show", el).addEventListener("click", () => wrong.forEach((x) => hit(x, true)));
    paint();
  }
  /** one range slider for labs */
  UX.range = (id, label, min, max, v, o = {}) => `<div class="rg"><label>${label} <output data-o="${id}">${v}${o.u || ""}</output><input type="range" data-r="${id}" min="${min}" max="${max}" step="${o.step || 1}" value="${v}"${o.cls ? ` class="${o.cls}"` : ""}></label></div>`;
  UX.chips = (key, items, on = 0) => `<div class="chips" data-chips="${key}">${items.map(([v, t], i) => `<button type="button" data-v="${esc(v)}" class="${i === on ? "on" : ""}" aria-pressed="${i === on}">${t}</button>`).join("")}</div>`;
  /** wires every range and chip row inside a lab: calls fn(state) at the start and on every change */
  UX.state = (el, fn, init = {}) => {
    const s = { ...init }, units = {};
    $$("[data-r]", el).forEach((r) => {
      const k = r.dataset.r, o = $(`[data-o="${k}"]`, el); s[k] = +r.value; units[k] = o ? o.textContent.replace(/^-?[\d.]+/, "") : "";
      r.addEventListener("input", () => { s[k] = +r.value; if (o) o.textContent = r.value + units[k]; fn(s, k); });
    });
    $$("[data-chips]", el).forEach((c) => {
      const k = c.dataset.chips, on = $(".on", c); s[k] = on ? on.dataset.v : null;
      c.addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b) return; $$("button", c).forEach((x) => { x.classList.toggle("on", x === b); x.setAttribute("aria-pressed", x === b); }); s[k] = b.dataset.v; fn(s, k); });
    });
    s.set = (k, v) => { const r = $(`[data-r="${k}"]`, el); if (r) { r.value = v; s[k] = +r.value; const o = $(`[data-o="${k}"]`, el); if (o) o.textContent = r.value + units[k]; } };
    fn(s); return s;
  };

  /* ---------- widgets (run after every render) ---------- */
  function initWidgets(root) {
    $$(".flip", root).forEach((f) => {
      f.tabIndex = 0;
      f.setAttribute("role", "button"); f.setAttribute("aria-pressed", "false");
      const t = () => f.setAttribute("aria-pressed", f.classList.toggle("on"));
      f.addEventListener("click", t);
      f.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); t(); } });
    });
    $$(".tabs", root).forEach((tb) => {
      const btns = $$(":scope > .tab-btns button", tb), panes = $$(":scope > .pane", tb);
      btns.forEach((b) => b.addEventListener("click", () => {
        btns.forEach((x) => { x.classList.toggle("on", x === b); x.setAttribute("aria-selected", x === b); x.tabIndex = x === b ? 0 : -1; });
        panes.forEach((p) => (p.hidden = p.dataset.i !== b.dataset.i));
      }));
      tb.firstElementChild.addEventListener("keydown", (e) => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!d) return; const i = (btns.indexOf(document.activeElement) + d + btns.length) % btns.length; btns[i].focus(); btns[i].click(); });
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
        li.tabIndex = 0; li.setAttribute("role", "checkbox");
        if (saved.includes(i)) li.classList.add("on");
        li.setAttribute("aria-checked", saved.includes(i));
        const t = () => {
          li.setAttribute("aria-checked", li.classList.toggle("on"));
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
      const sp = UX.W[el.dataset.sp];
      let i = 0;
      const lines = $$(".ln", el);
      const show = () => {
        const s = sp.steps[i];
        const hot = [].concat(s.lines || s.line || []);
        lines.forEach((l, n) => l.classList.toggle("hot", hot.includes(n + 1)));
        $(".st-note", el).innerHTML = UX.links(s.note || "");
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
    $$(".ba", root).forEach(initBa);
    $$(".hunt", root).forEach(initHunt);
    $$(".lab[data-lab]", root).forEach((el) => {
      const fn = UX.labs[el.dataset.lab];
      if (!fn) { console.error("no lab", el.dataset.lab); return; }
      try { fn($(".lab-body", el)); } catch (e) { console.error("lab " + el.dataset.lab, e); }
    });
    if (UX.onRender) UX.onRender.forEach((f) => { try { f(root); } catch (e) { console.error(e); } });
  }
  UX.onRender = [];

  // tap a swatch to copy its code
  document.addEventListener("click", (e) => {
    const b = e.target.closest(".sw[data-hex]"), c = b && $("code", b);
    if (!c || !navigator.clipboard) return;
    navigator.clipboard.writeText(b.dataset.hex).then(() => { c.textContent = "copied ✔"; setTimeout(() => (c.textContent = b.dataset.hex), 1200); }, () => {});
  });

  // copy buttons (delegated)
  document.addEventListener("click", (e) => {
    const b = e.target.closest(".codebox .copy");
    if (!b) return;
    const src = UX.W[b.closest(".codebox").dataset.cb];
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
  UX.confetti = confetti;

  /* ---------- views ---------- */
  const doneList = () => store.get("uxcolor-done", []);
  const chapterNo = (ch) => (ch.num != null ? ch.num : "★");
  const partLabel = (p) => (p.id === "bonus" ? "Bonus" : "Part " + (UX.PARTS.indexOf(p) + 1) + " · " + p.name);

  /* the chapters as a color wheel: one slice per chapter, in that chapter's own hue */
  function wheelNav(done) {
    const cs = UX.chapters.filter((c) => c.num != null), n = cs.length, R = 196, r = 132;
    const pt = (a, q) => `${(200 + Math.sin(a) * q).toFixed(1)},${(200 - Math.cos(a) * q).toFixed(1)}`;
    const arc = (i, j, r1, r2) => { const a = (i / n) * 6.28319, b = (j / n) * 6.28319, big = b - a > Math.PI ? 1 : 0; return `M${pt(a, r1)} L${pt(a, r2)} A${r2},${r2} 0 ${big} 1 ${pt(b, r2)} L${pt(b, r1)} A${r1},${r1} 0 ${big} 0 ${pt(a, r1)}Z`; };
    const slices = cs.map((c, i) => `<path class="ws${done.includes(c.id) ? " done" : ""}" data-i="${i}" d="${arc(i, i + 1, r, R)}" fill="${Hue.oklch(0.76, 0.17, c.hue)}"/>`).join("");
    const parts = UX.PARTS.filter((p) => p.id !== "bonus").map((p) => { const a = cs.findIndex((c) => c.part === p.id), k = cs.filter((c) => c.part === p.id).length, m = ((a + k / 2) / n) * 6.28319, [tx, ty] = pt(m, 116).split(","); return `<path class="wp" data-i="${a}" d="${arc(a, a + k, 103, 129)}" fill="${Hue.oklch(0.9, 0.08, cs[a + (k >> 1)].hue)}"/><text x="${tx}" y="${ty}" text-anchor="middle" dominant-baseline="central" font-size="17">${p.icon}</text>`; }).join("");
    return `<div class="cwheel"><svg viewBox="0 0 400 400" id="cwheel" tabindex="0" role="slider" aria-label="Chapter wheel" aria-valuemin="1" aria-valuemax="${n}" aria-valuenow="1">${slices}${parts}<path id="cwNeedle" d=""/></svg><div class="cw-mid" id="cwMid"></div></div>`;
  }
  function initWheelNav() {
    const svg = $("#cwheel"); if (!svg) return;
    const cs = UX.chapters.filter((c) => c.num != null), n = cs.length, mid = $("#cwMid"), nd = $("#cwNeedle"), sl = $$(".ws", svg), done = doneList();
    let cur = -1;
    const pick = (i) => {
      i = (i + n) % n; if (i === cur) return; cur = i; const c = cs[i], p = partOf(c), a = ((i + 0.5) / n) * 6.28319;
      sl.forEach((s, k) => s.classList.toggle("on", k === i));
      nd.setAttribute("d", `M${200 + Math.sin(a) * 101},${200 - Math.cos(a) * 101} l${-Math.sin(a - 0.5) * 12},${Math.cos(a - 0.5) * 12} l${Math.sin(a) * 0.1 + Math.cos(a) * -11.5},${-Math.sin(a) * 11.5}Z`);
      mid.style.setProperty("--c", Hue.oklch(0.88, 0.1, c.hue));
      mid.innerHTML = `<small>${p.icon} ${p.name}</small><b>${c.num}. ${c.title}</b><a class="btn sm" href="#/${c.id}" style="background:${Hue.oklch(0.78, 0.17, c.hue)}">${done.includes(c.id) ? "⭐ Again" : "Open ▸"}</a>`;
      svg.setAttribute("aria-valuenow", i + 1); svg.setAttribute("aria-valuetext", `Chapter ${c.num}: ${c.title}`);
    };
    const at = (e) => { const b = svg.getBoundingClientRect(), x = e.clientX - b.left - b.width / 2, y = e.clientY - b.top - b.height / 2, d = Math.hypot(x, y) / (b.width / 2); if (d < 0.5 || d > 1.06) return -1; return Math.floor((((Math.atan2(x, -y) / 6.28319) + 1) % 1) * n); };
    let down = false, moved = 0;
    svg.addEventListener("pointermove", (e) => { if (e.pointerType === "mouse" || down) { const i = at(e); if (i >= 0) { if (i !== cur) moved++; pick(i); } } });
    svg.addEventListener("pointerdown", (e) => { down = true; moved = 0; const i = at(e); if (i >= 0) pick(i); if (e.pointerType !== "mouse") svg.setPointerCapture(e.pointerId); });
    ["pointerup", "pointercancel"].forEach((t) => svg.addEventListener(t, () => (down = false)));
    svg.addEventListener("click", (e) => { if (e.pointerType === "mouse" && moved < 2 && at(e) >= 0) location.hash = "#/" + cs[cur].id; });
    svg.addEventListener("keydown", (e) => { const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (d) { e.preventDefault(); pick(cur + d); } else if (e.key === "Enter") location.hash = "#/" + cs[cur].id; });
    const next = cs.findIndex((c) => !done.includes(c.id)); pick(next < 0 ? 0 : next);
  }

  function homeView() {
    const done = doneList();
    const main = UX.chapters.filter((c) => c.num != null).length;
    const parts = UX.PARTS.map((p, pi) => {
      const chs = UX.chapters.filter((c) => c.part === p.id);
      if (!chs.length) return "";
      return `<div class="part-h" id="part-${p.id}"><span class="pill">${p.id === "bonus" ? "Bonus" : "Part " + (pi + 1)}</span><h3>${p.icon} ${p.name}</h3><span class="muted">${p.blurb}</span></div>
      <div class="ch-grid">${chs.map((c) => `<a class="ch-card reveal${done.includes(c.id) ? " done" : ""}" style="--h:${c.hue}" href="#/${c.id}"><span class="done-star">⭐</span><span class="n">${chapterNo(c)}</span><span><h4>${c.title}</h4><p>${c.tag}</p></span></a>`).join("")}</div>`;
    }).join("");
    const word = (w, a, b) => `<span class="w" aria-hidden="true">${[...w].map((c, i) => `<i style="--k:${a + (i / Math.max(1, w.length - 1)) * (b - a)};--d:${i * 0.04}s">${c}</i>`).join("")}</span>`;
    return `<section class="hero"><div class="wrap">
      <div class="hero-grid">
        <div>
          <p class="kid">a paint-splashed guide for curious people of every age 🖍️</p>
          <h1 aria-label="The UX and Color Sketchbook">${word("UX", 20, 50)} ${word("&", 70, 70)} ${word("Color", 110, 300)} <span class="w3" aria-hidden="true">Sketchbook</span></h1>
          <p class="sub"><b>UX</b> is how it <span class="hl">feels to use</span> something. <b>Color theory</b> is how colors <span class="hl">work together</span> and what they do to us. Learn both with a penguin, a chameleon, a very honest elephant, 3D toys and labs you can play with. You don't need to be able to draw!</p>
          <div class="cta-row">
            <a class="btn accent" href="#/${UX.chapters[0] ? UX.chapters[0].id : ""}">▶ Start at chapter 1</a>
            <a class="btn" href="#/wheel">🌈 Spin the color wheel</a>
            <a class="btn ghost" href="#/project">🍦 Fix an ugly app</a>
            <button type="button" class="btn ghost" data-find>🔎 Search</button>
            <a class="btn ghost" href="#/cheatsheet">📋 Cheat sheet</a>
          </div>
        </div>
        ${UX.stage("hero", "the Scoops shop", "↔ drag · press a button")}
      </div>
      <div class="block">
        <h3 class="block-title">🎭 Who's in this book</h3>
        <div class="cast">
          <div style="--h:230"><span>🐧</span><b>Pip</b><p>Owns <b>Scoops</b>, an ice-cream shop, and is making an app for it. Version 1 is a mess. Pip is you!</p></div>
          <div style="--h:145"><span>🦎</span><b>Cami</b><p>A chameleon. Knows everything about color, and changes her own whenever she gets excited.</p></div>
          <div style="--h:60"><span>🐘</span><b>Ella</b><p>The customer. Big thumbs, weak eyes, no patience. If Ella can order ice cream, everybody can.</p></div>
          <div style="--h:310"><span>🌀</span><b>Muddle</b><p>A gray tangle. Moves in wherever a design makes people stop and think “huh?”. We'll tidy it away.</p></div>
        </div>
      </div>
      <div class="block map-grid">
        <div><h3 class="block-title">🎡 Pick a chapter from the wheel</h3>
          <p>This book walks <b>once round the color wheel</b>. Each of its ${main} chapters is painted in its own color, from red at chapter 1 all the way round to pink. Slide round the ring, then tap <b>Open</b>.</p>
          <div class="note reveal"><h4>💡 In one sentence</h4><p>Good UX means people <b>don't have to think about your design</b>, and good color quietly shows them <b>where to look, what belongs together and how to feel</b>.</p></div>
          <p class="muted" style="margin-top:16px">Rather have a plain list? <a href="#all" data-jump="all">All chapters in words</a> are just below.</p></div>
        ${wheelNav(done)}
      </div>
      <div class="block">${UX.lab("paint", "Paint this book", "Don't like our colors? Pick your own. The whole book follows, and everything stays readable.")}</div>
      <div class="block" id="all">
        <h3 class="block-title">📚 All chapters, in words</h3>
        <p class="muted" id="homeDone"></p>
        ${parts}
      </div>
    </div></section>`;
  }

  function chapterView(ch) {
    const i = UX.chapters.indexOf(ch);
    const prev = UX.chapters[i - 1], next = UX.chapters[i + 1];
    const p = partOf(ch);
    const html = UX.links(typeof ch.html === "function" ? ch.html() : ch.html);
    return `<article class="chapter" data-id="${ch.id}"><div class="wrap">
      <header class="ch-head">
        <div class="ch-num">${chapterNo(ch)}</div>
        <div><div class="kicker"><span>${p.icon} ${partLabel(p)}</span>${ch.level ? `<span class="lvl">${"●".repeat(ch.level)}${"○".repeat(4 - ch.level)} ${LEVELS[ch.level]}</span>` : ""}${ch.minutes ? `<span>⏱ ${ch.minutes} min</span>` : ""}</div>
        <h2 tabindex="-1">${ch.title}</h2><p class="tag">${ch.tag}</p></div>
      </header>
      ${html}
      <div class="ch-foot">
        <button type="button" class="btn mark-done" data-ch="${ch.id}"></button>
        <p class="hue-note"><i></i> This chapter is painted with hue ${Math.round(UX.hue())}°. <a href="#/oklch">How does that work?</a></p>
        <nav class="pn" aria-label="Previous and next chapter">
          ${prev ? `<a class="prev" style="--h:${prev.hue}" href="#/${prev.id}"><small>← previous</small><b>${prev.title}</b></a>` : `<a class="prev" href="#/"><small>← back to</small><b>All chapters</b></a>`}
          ${next ? `<a class="next" style="--h:${next.hue}" href="#/${next.id}"><small>next →</small><b>${next.title}</b></a>` : `<a class="next" href="#/"><small>you finished! 🎉</small><b>Back to the start</b></a>`}
        </nav>
      </div>
    </div></article>`;
  }

  /* ---------- the hue of the page ---------- */
  let current = null;
  const HOME_HUE = 300;
  UX.hue = () => { const mine = store.get("uxcolor-hue", null); if (mine != null) return mine; const c = UX.chapters.find((x) => x.id === current); return c ? c.hue : HOME_HUE; };
  UX.paintPage = () => document.documentElement.style.setProperty("--h", UX.hue());
  /** v = 0..360, or null for "every chapter its own" */
  UX.setHue = (v) => { if (v == null) { try { localStorage.removeItem("uxcolor-hue"); } catch (e) {} } else store.set("uxcolor-hue", v); UX.paintPage(); };

  /* ---------- router ---------- */
  const app = () => $("#app");
  function route() {
    const id = (location.hash || "").replace(/^#\/?/, "");
    const ch = UX.chapters.find((c) => c.id === id);
    const key = ch ? ch.id : "home";
    if (key === current) return;
    const first = current === null;
    current = key;
    UX.paintPage();
    if (window.Kit && Kit.clear) Kit.clear();
    app().innerHTML = ch ? chapterView(ch) : homeView();
    document.title = ch ? `${ch.title} · The UX & Color Sketchbook` : "The UX & Color Sketchbook";
    window.scrollTo(0, 0);
    if (window.Kit && Kit.scan) Kit.scan(app());
    initWidgets(app());
    if (!ch) initWheelNav();
    reveal(app());
    paintDone();
    $$("#toc a").forEach((a) => a.classList.toggle("active", a.dataset.id === key));
    jumpTo();
    const h2 = $(".ch-head h2"); if (h2 && !first) h2.focus({ preventScroll: true }); // screen readers hear the new page
  }
  UX.route = route;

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
    const n = UX.chapters.filter((c) => done.includes(c.id)).length;
    const txt = `⭐ ${n} / ${UX.chapters.length} stars collected`;
    $("#doneCount").textContent = txt;
    const hd = $("#homeDone");
    if (hd) hd.textContent = n ? txt + (n === UX.chapters.length ? " · you are a UX & color wizard! 🏆" : "") : "Tap any chapter to open it. Your stars are saved on this device.";
  }
  /* ---------- boot ---------- */
  /* chapters are numbered by position (part order, then file order); text refers to
     another chapter as {{ch:<id>}} → "chapter N" link */
  UX.number = () => {
    let n = 0;
    const order = (c) => UX.PARTS.findIndex((p) => p.id === c.part);
    UX.chapters = UX.chapters.map((c, i) => [c, i]).sort((a, b) => order(a[0]) - order(b[0]) || a[1] - b[1]).map((x) => x[0]);
    UX.chapters.forEach((c) => { if (c.num !== null) c.num = ++n; });
    // once round the wheel: chapter 1 is red (20°), the last one pink; bonus pages are spread over it again
    const bonus = UX.chapters.filter((c) => c.num == null);
    UX.chapters.forEach((c) => (c.hue = Math.round(c.num != null ? (20 + ((c.num - 1) / n) * 345) % 360 : (40 + (bonus.indexOf(c) / Math.max(1, bonus.length)) * 360) % 360)));
    UX.PARTS.forEach((p) => { const cs = UX.chapters.filter((c) => c.part === p.id), m = cs[cs.length >> 1]; p.hue = p.id === "bonus" || !m ? 300 : m.hue; p.color = `oklch(0.84 0.14 ${p.hue})`; });
  };
  UX.no = (id) => { const c = UX.chapters.find((x) => x.id === id); return c ? c.num : "?"; };
  UX.links = (h) => h.replace(/\{\{ch:([a-z0-9-]+)\}\}/g, (_, id) => `<a href="#/${id}">chapter ${UX.no(id)}</a>`);

  /* ---------- search over every chapter ----------
     The index is built once, the first time somebody searches: each chapter is cut at its h3 headings,
     and text hidden in steppers and sequence diagrams (UX.W) is added to the chapter's first piece. */
  let index = null;
  const norm = (t) => t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  function textOf(html) {
    const d = new DOMParser().parseFromString(html.replace(/<(svg|style|script)[\s\S]*?<\/\1>/g, " ").replace(/></g, "> <"), "text/html");
    return d.body.textContent.replace(/\s+/g, " ").trim();
  }
  function buildIndex() {
    index = [];
    UX.chapters.forEach((ch) => {
      const before = new Set(Object.keys(UX.W));
      const html = UX.links(typeof ch.html === "function" ? ch.html() : ch.html);
      let extra = "";
      Object.keys(UX.W).forEach((k) => {
        if (before.has(k)) return;
        const w = UX.W[k];
        if (w && w.steps) extra += " " + [w.title || "", ...w.steps.map((s) => `${s.l || ""} ${s.n || ""} ${s.note || ""} ${s.html || ""}`)].join(" ");
        delete UX.W[k]; // only the index needed it
      });
      html.split(/(?=<h3)/).forEach((part, i) => {
        const m = part.match(/^<h3[^>]*>([\s\S]*?)<\/h3>/);
        const head = m ? textOf(m[1]) : "", text = textOf((m ? part.slice(m[0].length) : part) + (i === 0 ? extra : ""));
        index.push({ ch, i: m ? i : 0, head, text, nHead: norm(head), nText: norm(text), nTitle: i === 0 ? norm(ch.title + " " + ch.tag) : "" });
      });
    });
  }
  UX.search = function (q) {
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
      const all = UX.search(q);
      hits = all.slice(0, 30).map((x) => x.s);
      msg.textContent = all.length ? `${all.length} ${all.length === 1 ? "place" : "places"} found${all.length > 30 ? ", the best 30:" : ":"}` : `Nothing about “${q}”. Try one shorter word.`;
      list.innerHTML = hits.map((s, i) => `<li><a href="#/${s.ch.id}" data-h="${i}" style="--c:oklch(0.78 0.17 ${s.ch.hue})"><b>${s.ch.num != null ? s.ch.num + " · " : "★ "}${s.ch.title}${s.head ? " › " + esc(s.head) : ""}</b><small>${snippet(s, q)}</small></a></li>`).join("");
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
    UX.find = () => { openDrawer(true); inp.focus(); inp.select(); };
    document.addEventListener("click", (e) => { if (e.target.closest("[data-find]")) UX.find(); });
    document.addEventListener("keydown", (e) => {
      if (e.key !== "/" || e.ctrlKey || e.metaKey || e.altKey || /^(input|textarea|select)$/i.test(e.target.tagName || "") || e.target.isContentEditable) return;
      e.preventDefault(); UX.find();
    });
  }

  UX.boot = function () {
    UX.number();
    const root = document.documentElement;
    const paintTheme = () => {
      const dark = root.dataset.theme === "dark";
      $("#themeIco").textContent = dark ? "☀️" : "🌙";
      $("#themeLbl").textContent = dark ? "Day" : "Night";
    };
    $("#themeBtn").addEventListener("click", () => {
      root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
      try { localStorage.setItem("uxcolor-theme", root.dataset.theme); } catch (e) {}
      paintTheme();
      document.dispatchEvent(new Event("uxtheme"));
      if (window.Kit && Kit.refreshTheme) Kit.refreshTheme();
    });
    paintTheme();

    const toc = $("#toc");
    let lastPart = "";
    toc.innerHTML = `<li><a href="#/" data-id="home"><span class="n" style="background:var(--card);color:var(--ink)">🏠</span><span class="t">Home &amp; learning map</span></a></li>`;
    UX.chapters.forEach((ch) => {
      const p = partOf(ch);
      if (p.id !== lastPart) {
        lastPart = p.id;
        toc.insertAdjacentHTML("beforeend", `<li class="part">${p.id === "bonus" ? "🎁 Bonus" : p.icon + " " + partLabel(p)}</li>`);
      }
      toc.insertAdjacentHTML("beforeend", `<li><a href="#/${ch.id}" data-id="${ch.id}"><span class="n" style="background:oklch(0.84 0.14 ${ch.hue})">${chapterNo(ch)}</span><span class="t">${ch.title}</span><span class="star">⭐</span></a></li>`);
    });
    const openDrawer = (on) => {
      const was = document.body.classList.contains("drawer-open"), inside = $("#drawer").contains(document.activeElement);
      document.body.classList.toggle("drawer-open", on);
      $("#drawer").inert = !on; $("#menuBtn").setAttribute("aria-expanded", on);
      if (on && !was) $("#closeDrawer").focus(); else if (!on && was && inside) $("#menuBtn").focus({ preventScroll: true });
      if (on) { const a = $("#toc a.active"); if (a) a.scrollIntoView({ block: "center" }); }
    };
    $("#drawer").inert = true;
    $("#menuBtn").addEventListener("click", () => openDrawer(true));
    document.addEventListener("click", (e) => { const j = e.target.closest("[data-jump]"); if (j) { e.preventDefault(); const t = document.getElementById(j.dataset.jump); if (t) t.scrollIntoView(); } });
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
      store.set("uxcolor-done", done);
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
