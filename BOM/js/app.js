/* =========================================================
   Page behaviour: theme, chapter drawer, progress, widgets, quiz
   ========================================================= */
(function () {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} },
  };
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  /* ---------- theme ---------- */
  const root = document.documentElement;
  function paintTheme() {
    const dark = root.dataset.theme === "dark";
    $("#themeIco").textContent = dark ? "☀️" : "🌙";
    $("#themeLbl").textContent = dark ? "Day" : "Night";
  }
  $("#themeBtn").addEventListener("click", () => {
    root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
    try { localStorage.setItem("bom-theme", root.dataset.theme); } catch (e) {}
    paintTheme();
    if (window.Kit && Kit.refreshTheme) Kit.refreshTheme();
  });
  paintTheme();

  /* ---------- chapters drawer ---------- */
  const chapters = $$("section.chapter[data-num]");
  const toc = $("#toc");
  let lastPart = "";
  chapters.forEach((ch) => {
    if (ch.dataset.part && ch.dataset.part !== lastPart) {
      lastPart = ch.dataset.part;
      const p = document.createElement("li");
      p.className = "part";
      p.textContent = lastPart;
      toc.appendChild(p);
    }
    const li = document.createElement("li");
    li.innerHTML = `<a href="#${ch.id}" data-id="${ch.id}"><span class="n" style="background:${ch.dataset.color}">${ch.dataset.num}</span><span class="t">${esc(ch.dataset.short)}</span><span class="star">⭐</span></a>`;
    toc.appendChild(li);
  });
  const extra = document.createElement("li");
  extra.innerHTML = `<a href="#bonus" data-id="bonus"><span class="n" style="background:var(--yellow)">🎁</span><span class="t">Cheat sheet, glossary &amp; quiz</span></a>`;
  toc.appendChild(extra);
  const openDrawer = (on) => document.body.classList.toggle("drawer-open", on);
  $("#menuBtn").addEventListener("click", () => openDrawer(true));
  $("#closeDrawer").addEventListener("click", () => openDrawer(false));
  $("#backdrop").addEventListener("click", () => openDrawer(false));
  toc.addEventListener("click", (e) => { if (e.target.closest("a")) openDrawer(false); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") openDrawer(false); });

  /* ---------- done tracking ---------- */
  let done = store.get("bom-done", []);
  function paintDone() {
    $$(".mark-done").forEach((b) => {
      const on = done.includes(b.dataset.ch);
      b.classList.toggle("is-done", on);
      b.textContent = on ? "✅ Chapter done! (tap to undo)" : "⭐ Mark chapter as done";
    });
    $$("#toc a").forEach((a) => a.classList.toggle("done", done.includes(a.dataset.id)));
    $("#doneCount").textContent = `⭐ ${done.length} / ${chapters.length} chapters done`;
  }
  $$(".mark-done").forEach((b) => b.addEventListener("click", () => {
    const id = b.dataset.ch;
    if (done.includes(id)) done = done.filter((d) => d !== id);
    else { done.push(id); confetti(40); }
    store.set("bom-done", done);
    paintDone();
  }));
  paintDone();

  /* ---------- progress bar, active chapter, back to top ---------- */
  const prog = $("#progress"), toTop = $("#toTop");
  function onScroll() {
    const h = document.documentElement.scrollHeight - innerHeight;
    prog.style.width = (h > 0 ? (scrollY / h) * 100 : 0) + "%";
    toTop.classList.toggle("show", scrollY > 900);
  }
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();
  toTop.addEventListener("click", () => scrollTo({ top: 0, behavior: "smooth" }));
  const activeIO = new IntersectionObserver((ents) => ents.forEach((en) => {
    if (en.isIntersecting) $$("#toc a").forEach((a) => a.classList.toggle("active", a.dataset.id === en.target.id));
  }), { rootMargin: "-45% 0px -50% 0px" });
  [...chapters, $("#bonus")].forEach((c) => c && activeIO.observe(c));

  const revIO = new IntersectionObserver((ents) => ents.forEach((en) => {
    if (en.isIntersecting) { en.target.classList.add("in"); revIO.unobserve(en.target); }
  }), { rootMargin: "0px 0px -8% 0px" });
  $$(".reveal").forEach((el) => revIO.observe(el));

  function confetti(n = 60) {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const cols = ["#ff3d8b", "#ff8a1f", "#ffd21f", "#8ee03c", "#12c2c9", "#3a7bff", "#8a3ffc"];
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

  /* ---------- flip cards ---------- */
  $$(".flip").forEach((f) => {
    f.tabIndex = 0;
    f.setAttribute("role", "button");
    const t = () => f.classList.toggle("on");
    f.addEventListener("click", t);
    f.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); t(); } });
  });

  /* ---------- checklists with a score ---------- */
  $$(".check").forEach((list) => {
    const key = list.dataset.key;
    const saved = key ? store.get(key, []) : [];
    const items = $$("li", list);
    const out = list.dataset.out ? $(list.dataset.out) : null;
    function paint() {
      const n = items.filter((li) => li.classList.contains("on")).length;
      if (out) out.textContent = `${n} / ${items.length}` + (n === items.length ? " 🏆 BOM pro!" : "");
    }
    items.forEach((li, i) => {
      li.tabIndex = 0;
      if (saved.includes(i)) li.classList.add("on");
      const t = () => {
        li.classList.toggle("on");
        if (key) store.set(key, items.map((x, j) => (x.classList.contains("on") ? j : -1)).filter((j) => j >= 0));
        paint();
        if (items.every((x) => x.classList.contains("on"))) confetti(50);
      };
      li.addEventListener("click", t);
      li.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); t(); } });
    });
    paint();
  });

  /* ---------- quizzes and pick-the-answer games ---------- */
  $$(".quiz").forEach((quiz) => {
    const qs = $$(".q", quiz);
    const out = quiz.dataset.out ? $(quiz.dataset.out) : null;
    let right = 0, answered = 0;
    qs.forEach((q) => {
      $$(".opts button", q).forEach((b) => b.addEventListener("click", () => {
        if (q.classList.contains("answered")) return;
        q.classList.add("answered");
        answered++;
        if (b.hasAttribute("data-ok")) { b.classList.add("right"); right++; }
        else { b.classList.add("wrong"); const ok = $(".opts button[data-ok]", q); if (ok) ok.classList.add("right"); }
        if (out) out.textContent = `${right} / ${qs.length}` + (answered === qs.length ? (right === qs.length ? " 🏆 Perfect!" : right >= qs.length * 0.7 ? " 🎉 Great job!" : " 📚 Have another look and retry!") : "");
        if (answered === qs.length && right >= qs.length * 0.7) confetti(80);
      }));
    });
    const reset = quiz.querySelector(".quiz-reset");
    if (reset) reset.addEventListener("click", () => {
      right = answered = 0;
      qs.forEach((q) => { q.classList.remove("answered"); $$(".opts button", q).forEach((b) => b.classList.remove("right", "wrong")); });
      if (out) out.textContent = `0 / ${qs.length}`;
    });
    if (out) out.textContent = `0 / ${qs.length}`;
  });

  /* ---------- CH3: indented BOM tree explorer ---------- */
  const BIKE = {
    n: "Bicycle", pn: "BK-100", q: 1, c: [
      { n: "Frame", pn: "FR-200", q: 1 },
      { n: "Wheel assembly", pn: "WH-300", q: 2, c: [
        { n: "Rim", pn: "RM-310", q: 1 }, { n: "Tire", pn: "TR-320", q: 1 }, { n: "Inner tube", pn: "TB-330", q: 1 },
        { n: "Spoke", pn: "SP-340", q: 32 }, { n: "Hub", pn: "HB-350", q: 1, c: [{ n: "Axle", pn: "AX-351", q: 1 }, { n: "Bearing", pn: "BR-352", q: 2 }] },
      ] },
      { n: "Handlebar", pn: "HB-400", q: 1 }, { n: "Seat", pn: "ST-500", q: 1 },
      { n: "Drivetrain", pn: "DT-600", q: 1, c: [{ n: "Chain", pn: "CH-610", q: 1 }, { n: "Crank", pn: "CR-620", q: 1 }, { n: "Pedal", pn: "PD-630", q: 2 }] },
    ],
  };
  const treeEl = $("#bikeTree");
  if (treeEl) {
    const build = (n, lvl) => {
      const li = document.createElement("li");
      const has = n.c && n.c.length;
      li.innerHTML = `<button type="button" class="node"><span class="tog">${has ? "▾" : "•"}</span><span class="lv lv${Math.min(lvl, 3)}">${lvl}</span><span>${esc(n.n)}</span><span class="q">×${n.q}</span><small class="muted">${esc(n.pn)}</small></button>`;
      if (has) {
        const ul = document.createElement("ul");
        n.c.forEach((c) => ul.appendChild(build(c, lvl + 1)));
        li.appendChild(ul);
        li.firstChild.addEventListener("click", () => { li.classList.toggle("closed"); li.querySelector(".tog").textContent = li.classList.contains("closed") ? "▸" : "▾"; });
      }
      return li;
    };
    treeEl.appendChild(build(BIKE, 0));
    // indented table + summarized table
    const rows = [], totals = {};
    const walk = (n, lvl, mult) => {
      rows.push(`<tr><td><span class="lv lv${Math.min(lvl, 3)}">${lvl}</span></td><td class="pn">${"·".repeat(lvl * 2)}${esc(n.pn)}</td><td class="ind${Math.min(lvl, 3)}">${esc(n.n)}</td><td class="num">${n.q}</td><td class="num">${n.q * mult}</td></tr>`);
      if (!n.c) totals[n.n] = (totals[n.n] || 0) + n.q * mult;
      (n.c || []).forEach((c) => walk(c, lvl + 1, n.q * mult));
    };
    walk(BIKE, 0, 1);
    const ind = $("#bikeIndented");
    if (ind) ind.innerHTML = `<table class="bom"><thead><tr><th>Level</th><th>Part #</th><th>Name</th><th>Qty per parent</th><th>Total for 1 bike</th></tr></thead><tbody>${rows.join("")}</tbody></table>`;
    const sum = $("#bikeSummary");
    if (sum) sum.innerHTML = `<table class="bom"><thead><tr><th>Raw part</th><th>Total for 1 bike</th></tr></thead><tbody>${Object.entries(totals).map(([k, v]) => `<tr><td>${esc(k)}</td><td class="num">${v}</td></tr>`).join("")}</tbody></table>`;
    const tv = $$("[data-treeview]");
    tv.forEach((b) => b.addEventListener("click", () => {
      tv.forEach((x) => x.classList.toggle("on", x === b));
      ["#bikeTree", "#bikeIndented", "#bikeSummary"].forEach((s) => ($(s).closest(".tv-pane").hidden = s !== b.dataset.treeview));
    }));
  }

  /* ---------- CH4: cost roll-up calculator ---------- */
  const calc = $("#rollCalc");
  if (calc) {
    const parts = [
      ["Frame", 1, 42.0], ["Wheel: rim", 2, 8.5], ["Wheel: tire", 2, 6.0], ["Wheel: spoke", 64, 0.12],
      ["Wheel: hub", 2, 5.5], ["Handlebar", 1, 9.0], ["Seat", 1, 7.5], ["Chain", 1, 6.0], ["Crank", 1, 11.0], ["Pedal", 2, 3.25],
    ];
    const n = $("#rcN"), s = $("#rcScrap"), nOut = $("#rcNv"), sOut = $("#rcSv");
    function paint() {
      const N = +n.value, S = +s.value / 100;
      nOut.textContent = N; sOut.textContent = s.value + "%";
      let total = 0;
      const body = parts.map(([name, q, cost]) => {
        const ext = Math.ceil(q * N * (1 + S));
        const line = ext * cost;
        total += line;
        return `<tr><td>${name}</td><td class="num">${q}</td><td class="num">${ext}</td><td class="num">$${cost.toFixed(2)}</td><td class="num">$${line.toFixed(2)}</td></tr>`;
      }).join("");
      $("#rcTable").innerHTML = `<table class="bom"><thead><tr><th>Part</th><th>Qty / bike</th><th>Extended qty</th><th>Unit cost</th><th>Line cost</th></tr></thead><tbody>${body}<tr class="total"><td colspan="4">Material cost for ${N} bike${N > 1 ? "s" : ""}</td><td class="num">$${total.toFixed(2)}</td></tr></tbody></table>`;
      $("#rcPer").textContent = "$" + (total / N).toFixed(2);
      $("#rcSpokes").textContent = Math.ceil(64 * N * (1 + S));
    }
    [n, s].forEach((i) => i.addEventListener("input", paint));
    paint();
  }

  /* ---------- CH15: CycloneDX JSON explorer ---------- */
  $$(".json-explorer").forEach((ex) => {
    const pre = $("pre", ex), out = $(".json-explain", ex);
    $$(".json-tabs .btn", ex).forEach((b) => b.addEventListener("click", () => {
      $$(".json-tabs .btn", ex).forEach((x) => x.classList.toggle("on", x === b));
      $$(".sec", pre).forEach((s) => s.classList.toggle("lit", s.dataset.sec === b.dataset.sec));
      out.innerHTML = b.dataset.explain;
      const first = $(`.sec[data-sec="${b.dataset.sec}"]`, pre);
      if (first) pre.scrollTo({ top: pre.scrollTop + first.getBoundingClientRect().top - pre.getBoundingClientRect().top - 16, behavior: "smooth" });
    }));
  });

  /* ---------- glossary filter ---------- */
  const gq = $("#glossQ");
  if (gq) gq.addEventListener("input", () => {
    const v = gq.value.trim().toLowerCase();
    $$("#gloss > div").forEach((d) => (d.hidden = v && !d.textContent.toLowerCase().includes(v)));
  });
})();
