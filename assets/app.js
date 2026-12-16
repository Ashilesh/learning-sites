/* Home page renderer. Reads window.SITE_CONFIG / CATEGORIES / SITES from
 * assets/sites.js. You should not need to edit this file to add a site.
 * To add a category icon: add an SVG path string to ICONS, then use its key
 * as `icon` in CATEGORIES. To add a category colour: add --c-<id> on :root in
 * style.css (one value, used in both themes); otherwise --c-default is used.
 *
 * The hero bookcase draws every site as a book spine: thickness grows with
 * `minutes`, animations are short flipbooks, NEW sites carry a yellow flag.
 * Spine text is `spine` if a site sets it, else its title minus "The",
 * "Sketchbook", "in Two Minutes" and ", Explained". */
(function () {
  "use strict";

  var CONFIG = window.SITE_CONFIG || {};
  var CATS = window.CATEGORIES || [];
  var SITES = (window.SITES || []).slice();

  // 24x24 stroke icons (inner markup only).
  var ICONS = {
    lock: '<rect x="4.5" y="10.5" width="15" height="10" rx="2"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/><path d="M12 14.5v2.5"/>',
    network: '<circle cx="12" cy="5" r="2.2"/><circle cx="5" cy="18" r="2.2"/><circle cx="19" cy="18" r="2.2"/><path d="M11 7l-5 9M13 7l5 9M7.2 18h9.6"/>',
    iot: '<rect x="4.5" y="11.5" width="15" height="9" rx="2"/><circle cx="9" cy="16" r="1.4"/><path d="M13.5 16h2.5M12 11.5V8.5M8.6 6.6a4.8 4.8 0 0 1 6.8 0M6 4a8.5 8.5 0 0 1 12 0"/>',
    chip: '<rect x="6" y="6" width="12" height="12" rx="2"/><rect x="9.5" y="9.5" width="5" height="5" rx="1"/><path d="M9 3v3M15 3v3M9 18v3M15 18v3M3 9h3M3 15h3M18 9h3M18 15h3"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z"/>',
    db: '<ellipse cx="12" cy="5.5" rx="7" ry="2.8"/><path d="M5 5.5v13c0 1.5 3.1 2.8 7 2.8s7-1.3 7-2.8v-13M5 12c0 1.5 3.1 2.8 7 2.8s7-1.3 7-2.8"/>',
    spark: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M18.5 15.5l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8z"/>',
    cloud: '<path d="M7 18.5a4.5 4.5 0 0 1-.6-8.96A6 6 0 0 1 18 9.5a4.5 4.5 0 0 1-.5 9z"/>',
    tree: '<circle cx="12" cy="4.5" r="2"/><circle cx="6" cy="12" r="2"/><circle cx="18" cy="12" r="2"/><circle cx="3.5" cy="19.5" r="2"/><circle cx="8.5" cy="19.5" r="2"/><path d="M10.6 6l-3.2 4.5M13.4 6l3.2 4.5M5.2 13.8l-1 3.8M6.8 13.8l1 3.8"/>',
    code: '<path d="M8 7l-5 5 5 5M16 7l5 5-5 5M14 4l-4 16"/>',
    prism: '<path d="M12 3L3 19h18z"/><path d="M1 13l7.5-1.5M15.5 10.5L23 8M15.5 10.5L23 12M15.5 10.5L23 16"/>',
    palette: '<path d="M12 3a9 9 0 1 0 0 18c1.6 0 2.2-1 1.8-2.2-.5-1.5.3-2.8 2-2.8H18a3 3 0 0 0 3-3C21 7 17 3 12 3z"/><circle cx="7.6" cy="11.5" r="1.1"/><circle cx="10.5" cy="7.4" r="1.1"/><circle cx="15.4" cy="8.2" r="1.1"/>',
    atom: '<circle cx="12" cy="12" r="1.8"/><ellipse cx="12" cy="12" rx="9.5" ry="3.8"/><ellipse cx="12" cy="12" rx="9.5" ry="3.8" transform="rotate(60 12 12)"/><ellipse cx="12" cy="12" rx="9.5" ry="3.8" transform="rotate(-60 12 12)"/>',
    clipboard: '<rect x="5" y="4.5" width="14" height="17" rx="2"/><rect x="9" y="2.5" width="6" height="4" rx="1"/><path d="M8.5 11l1.5 1.5 2.5-2.5M8.5 16.5l1.5 1.5 2.5-2.5M14.5 11.5h2M14.5 17h2"/>',
    blocks: '<rect x="3" y="3" width="7" height="6" rx="1.5"/><rect x="14" y="3" width="7" height="6" rx="1.5"/><rect x="8.5" y="15" width="7" height="6" rx="1.5"/><path d="M6.5 9v3h11V9M12 12v3"/>',
  };

  // Pencil cup that stands at the end of the bottom shelf.
  var CUP = '<svg class="cup" viewBox="0 0 56 120" aria-hidden="true"><g stroke="currentColor" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round">' +
    '<path d="M27 66V6h10v60" fill="#8fd3ff"/><path d="M27 14h4M27 22h6M27 30h4M27 38h6M27 46h4M27 54h6" fill="none"/>' +
    '<path d="M12 66L8 27l5-12 5 11 4 40z" fill="#ffd24d"/><path d="M8 27l5-12 5 11z" fill="#f4d7ae"/><path d="M11.4 19.2L13 15l1.8 4z" fill="currentColor"/>' +
    '<path d="M38 66l6-36 6-8 2 10-4 34z" fill="#ff8b7b"/><path d="M44 30l6-8 2 10z" fill="#f4d7ae"/>' +
    '<path d="M5 62h46l-4 54H9z" fill="var(--cup)"/><path d="M7 76h42" fill="none"/></g></svg>';

  // Test hook: index.html?stress=100 pads the catalog with copies of the real sites up to
  // 100 books (every 7th copy in a made-up category with no colour), to check the home page
  // still works for a big catalog. Only that URL is affected; normal visits never are.
  var stress = /[?&]stress=(\d+)/.exec(location.search);
  if (stress && SITES.length) {
    var originals = SITES.slice(), want = Math.min(+stress[1], 500);
    CATS.push({ id: "stress-test", name: "Stress test", icon: "code", blurb: "Made-up category from ?stress, to check the automatic colour." });
    for (var n = 0; SITES.length < want; n++) {
      var copy = {}, o = originals[n % originals.length];
      for (var key in o) copy[key] = o[key];
      copy.id = o.id + "-copy" + n;
      copy.featured = false;
      if (n % 7 === 3) copy.category = "stress-test";
      SITES.push(copy);
    }
  }

  var catById = {};
  CATS.forEach(function (c) { catById[c.id] = c; });
  // Sites whose category is missing still show up, under "Other".
  SITES.forEach(function (s) {
    if (!catById[s.category]) {
      if (!catById.other) { catById.other = { id: "other", name: "Other", icon: "code", blurb: "" }; CATS.push(catById.other); }
      s.category = "other";
    }
  });
  SITES.sort(function (a, b) { return (b.added || "").localeCompare(a.added || "") || a.title.localeCompare(b.title); });
  var siteById = {};
  SITES.forEach(function (s) { siteById[s.id] = s; });

  var $ = function (id) { return document.getElementById(id); };
  var esc = function (s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (ch) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch];
    });
  };
  // Stable 0..1 number per string, so each book keeps its height between visits.
  var seed = function (str) {
    var h = 2166136261;
    for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
    return (h >>> 0) / 4294967296;
  };
  // Category colour: --c-<id> from style.css if it exists, else a pastel picked from the id,
  // so a new category never turns grey. "other" (sites with an unknown category) stays grey.
  var catVar = function (id) {
    var auto = id === "other" ? "var(--c-default)" : "hsl(" + Math.round(seed("cat:" + id) * 360) + ", 85%, 76%)";
    return "--cat: var(--c-" + id + ", " + auto + ")";
  };
  var icon = function (key) { return '<svg viewBox="0 0 24 24" aria-hidden="true">' + (ICONS[key] || ICONS.code) + "</svg>"; };
  var isNew = function (s) {
    if (!s.added) return false;
    var days = (Date.now() - new Date(s.added + "T00:00:00").getTime()) / 864e5;
    return days >= 0 && days <= (CONFIG.newBadgeDays || 14);
  };
  var isAnim = function (s) { return /animation/i.test(s.format || ""); };
  var fmtDate = function (d) {
    try { return new Date(d + "T00:00:00").toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" }); }
    catch (e) { return d; }
  };
  // 25 -> "~25 min", 256 -> "~4.5 h"
  var fmtLen = function (m) {
    if (!m) return "";
    return m < 90 ? "~" + m + " min" : "~" + Math.round(m / 30) / 2 + " h";
  };
  var spineLabel = function (s) {
    return s.spine || s.title.replace(/^The /, "").replace(/ Sketchbook$| in Two Minutes$|, Explained$/, "");
  };

  /* ---------- static bits ---------- */
  document.querySelectorAll("[data-config]").forEach(function (el) {
    var v = CONFIG[el.getAttribute("data-config")];
    if (v) el.textContent = v;
  });
  if (CONFIG.title) document.title = CONFIG.title;

  var usedCats = CATS.filter(function (c) { return SITES.some(function (s) { return s.category === c.id; }); });
  var latest = SITES.reduce(function (m, s) { return s.added > m ? s.added : m; }, "");
  if (latest) $("updated").textContent = "Last updated " + fmtDate(latest) + ".";

  var totalMin = SITES.reduce(function (t, s) { return t + (s.minutes || 0); }, 0);
  var caption = SITES.length + " books on " + usedCats.length + " subjects, about " +
    Math.round(totalMin / 60) + " hours of reading. A thicker spine is a longer read, yellow flags are new.";
  $("stats").textContent = caption;

  /* ---------- "start here" note ---------- */
  var featured = SITES.filter(function (s) { return s.featured; });
  if (featured.length) {
    $("startNote").hidden = false;
    $("featured").innerHTML = featured.map(function (s) {
      return '<li><a href="' + esc(s.path) + '" style="' + catVar(s.category) + '">' +
        '<span class="dot" aria-hidden="true"></span><span class="ft">' + esc(s.title) + "</span>" +
        '<span class="fm">' + esc(fmtLen(s.minutes)) + "</span></a></li>";
    }).join("");
  } else {
    document.querySelector(".hero").classList.add("no-note");
  }

  /* ---------- bookcase ---------- */
  var catIndex = {};
  CATS.forEach(function (c, i) { catIndex[c.id] = i; });
  // Shelf order: by category (so colours cluster), then topic, guides before flipbooks.
  var books = SITES.slice().sort(function (a, b) {
    return catIndex[a.category] - catIndex[b.category] ||
      (a.topic || "").localeCompare(b.topic || "") ||
      isAnim(a) - isAnim(b) || (a.added || "").localeCompare(b.added || "");
  });
  books.forEach(function (s) {
    var r = seed(s.id);
    s._w = 24 + 2.7 * Math.sqrt(s.minutes || 45);           // base thickness, px
    s._h = isAnim(s) ? 66 + r * 6 : /tool/i.test(s.format || "") ? 76 : 80 + r * 18; // % of shelf height
  });

  function spine(s) {
    var c = catById[s.category];
    var meta = [s.format, fmtLen(s.minutes)].filter(Boolean).join(", ");
    return '<a class="spine' + (isAnim(s) ? " flip" : "") + (isNew(s) ? " fresh" : "") + '" href="' + esc(s.path) +
      '" data-id="' + esc(s.id) + '" aria-label="' + esc(s.title + (meta ? ", " + meta : "")) +
      '" style="' + catVar(c.id) + ";--w:" + s._w.toFixed(1) + ";--h:" + s._h.toFixed(1) + '%">' +
      '<span class="sp-t" aria-hidden="true">' + esc(spineLabel(s)) + "</span>" +
      '<span class="sp-mark" aria-hidden="true">' + (isAnim(s) ? "&#9654;" : icon(c.icon)) + "</span></a>";
  }

  var caseEl = $("case"), shelfEl = $("shelf"), peek = $("peek"), shelfKey = "", matchIds = null;
  var boxEl = caseEl.parentNode, prevBtn = $("shelfPrev"), nextBtn = $("shelfNext");

  // How the bookcase grows (see "Home page: growing without breaking" in CLAUDE.md):
  // use the fewest shelves (1 to MAX_SHELVES) on which no book is squeezed below 80% of its
  // size, split the books so the shelves are about equally full, and let flexbox stretch or
  // squeeze the spines to fill each one. Shelves get shorter as there are more of them.
  // Past MAX_SHELVES the case scrolls sideways, with arrow buttons and a fade.
  var MAX_SHELVES = 4;
  function layoutShelf() {
    var outer = caseEl.clientWidth;
    if (!outer) return;
    var small = outer < 560, k = small ? 0.75 : 1, GAP = 3, CUPW = 58, avail = outer - 28;
    var total = books.reduce(function (t, s) { return t + s._w * k + GAP; }, CUPW);
    var rows = 1;
    while (rows < MAX_SHELVES && total / rows > avail * 1.25) rows++;
    var per = total / rows;
    var width = per > avail * 1.25 ? Math.ceil(per * 0.85) + 28 : 0;
    var rowH = small ? (rows >= 4 ? 150 : 166) : (rows >= 4 ? 170 : rows === 3 ? 184 : 214);
    var key = rows + "|" + k + "|" + width + "|" + rowH;
    if (key === shelfKey) { updateNav(); return; }
    shelfKey = key;

    var lines = [];
    for (var r = 0; r < rows; r++) lines.push([]);
    var cum = 0;
    books.forEach(function (s) {
      var w = s._w * k + GAP;
      lines[Math.min(rows - 1, Math.floor((cum + w / 2) / per))].push(s);
      cum += w;
    });
    caseEl.style.setProperty("--row", rowH + "px");
    shelfEl.style.width = width ? width + "px" : "";
    shelfEl.innerHTML = lines.map(function (ln, i) {
      return '<div class="row">' + ln.map(spine).join("") + (i === rows - 1 ? CUP : "") + "</div>";
    }).join("");
    $("stats").textContent = caption + (width ? " Swipe the shelf or use the arrows to see them all." : "");
    fitLabels();
    dimShelf();
    updateNav();
  }

  // Arrow buttons and edge fades, shown only on a side the shelf can still scroll to.
  function updateNav() {
    var max = caseEl.scrollWidth - caseEl.clientWidth;
    var canPrev = caseEl.scrollLeft > 4, canNext = caseEl.scrollLeft < max - 4;
    prevBtn.hidden = !canPrev;
    nextBtn.hidden = !canNext;
    boxEl.classList.toggle("can-prev", canPrev);
    boxEl.classList.toggle("can-next", canNext);
  }
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function scrollShelf(left) {
    if (caseEl.scrollTo) caseEl.scrollTo({ left: left, behavior: reduceMotion ? "auto" : "smooth" });
    else caseEl.scrollLeft = left;
  }
  prevBtn.addEventListener("click", function () { scrollShelf(caseEl.scrollLeft - caseEl.clientWidth * 0.8); });
  nextBtn.addEventListener("click", function () { scrollShelf(caseEl.scrollLeft + caseEl.clientWidth * 0.8); });
  caseEl.addEventListener("scroll", updateNav, { passive: true });

  // Shrink a spine's lettering until its whole label fits (down to 12px, then "…").
  // The label's natural length is measured on a hidden meter at 100px, because an
  // ellipsis hides the overflow from scrollHeight.
  var meter = document.createElement("span");
  meter.setAttribute("aria-hidden", "true");
  meter.style.cssText = "position:absolute;left:-9999px;top:0;visibility:hidden;white-space:nowrap;font-size:100px";
  document.body.appendChild(meter);
  function fitLabels() {
    shelfEl.querySelectorAll(".sp-t").forEach(function (t) {
      t.style.fontSize = "";
      var cs = getComputedStyle(t);
      meter.style.fontFamily = cs.fontFamily;
      meter.style.fontWeight = cs.fontWeight;
      meter.textContent = t.textContent;
      var room = t.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom) - 2;
      var fit = Math.floor(room / meter.offsetWidth * 100);
      if (fit < parseFloat(cs.fontSize)) t.style.fontSize = Math.max(12, fit) + "px";
    });
  }

  function dimShelf() {
    var first = null;
    shelfEl.querySelectorAll(".spine").forEach(function (a) {
      var dim = !!matchIds && !matchIds[a.getAttribute("data-id")];
      a.classList.toggle("dim", dim);
      if (matchIds && !dim && (!first || a.offsetLeft < first.offsetLeft)) first = a;
    });
    // On a shelf that scrolls, bring the leftmost match into view if it is hidden.
    if (first && caseEl.scrollWidth > caseEl.clientWidth &&
        (first.offsetLeft < caseEl.scrollLeft || first.offsetLeft + first.offsetWidth > caseEl.scrollLeft + caseEl.clientWidth)) {
      scrollShelf(Math.max(0, first.offsetLeft - 60));
    }
  }

  function showPeek(a) {
    var s = siteById[a.getAttribute("data-id")];
    if (!s) return;
    var line = [s.format, fmtLen(s.minutes)].filter(Boolean).join(", ") + (isNew(s) ? " (new)" : "");
    peek.innerHTML = "<b>" + esc(s.title) + "</b>" + esc(line);
    peek.hidden = false;
    var wrap = peek.parentNode.getBoundingClientRect(), r = a.getBoundingClientRect();
    var x = r.left - wrap.left + r.width / 2, half = peek.offsetWidth / 2;
    var left = Math.max(half + 2, Math.min(wrap.width - half - 2, x));
    peek.style.left = left + "px";
    peek.style.top = (r.top - wrap.top) + "px";
    peek.style.setProperty("--ax", (x - left + half) + "px");
  }
  var hidePeek = function () { peek.hidden = true; };
  shelfEl.addEventListener("pointerover", function (e) { var a = e.target.closest(".spine"); if (a) showPeek(a); });
  shelfEl.addEventListener("pointerleave", hidePeek);
  shelfEl.addEventListener("focusin", function (e) { var a = e.target.closest(".spine"); if (a) showPeek(a); });
  shelfEl.addEventListener("focusout", hidePeek);
  caseEl.addEventListener("scroll", hidePeek, { passive: true });

  layoutShelf();
  if (window.ResizeObserver) new ResizeObserver(layoutShelf).observe(caseEl);
  else window.addEventListener("resize", layoutShelf);
  // Caveat may arrive after the first layout: refit the spine labels when it does.
  if (document.fonts && document.fonts.load) {
    document.fonts.load('700 20px "Caveat"').then(fitLabels, function () {});
    document.fonts.addEventListener("loadingdone", fitLabels);
  }

  /* ---------- filter state ---------- */
  var state = { cat: "all", q: "" };
  var readHash = function () {
    var m = /cat=([\w-]+)/.exec(location.hash);
    state.cat = m && catById[m[1]] ? m[1] : "all";
  };

  function renderChips() {
    var all = [{ id: "all", name: "All", n: SITES.length }].concat(usedCats.map(function (c) {
      return { id: c.id, name: c.name, n: SITES.filter(function (s) { return s.category === c.id; }).length };
    }));
    $("chips").innerHTML = all.map(function (c) {
      return '<button class="chip" role="tab" type="button" data-cat="' + c.id + '" aria-selected="' + (state.cat === c.id) + '"' +
        (c.id === "all" ? "" : ' style="' + catVar(c.id) + '"') + ">" +
        (c.id === "all" ? "" : '<span class="dot" aria-hidden="true"></span>') +
        esc(c.name) + ' <span class="n">' + c.n + "</span></button>";
    }).join("");
    // Keep the selected chip visible in the sideways-scrolling strip (e.g. after a #cat= link).
    var strip = $("chips"), sel = strip.querySelector('[aria-selected="true"]');
    if (sel && sel.offsetLeft - strip.offsetLeft + sel.offsetWidth > strip.clientWidth) {
      strip.scrollLeft = sel.offsetLeft - strip.offsetLeft - 8;
    }
  }

  function hl(text, q) {
    var t = esc(text);
    if (!q) return t;
    var rx = new RegExp("(" + q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + ")", "ig");
    return t.replace(rx, "<mark>$1</mark>");
  }

  function matches(s, q) {
    if (!q) return true;
    var c = catById[s.category];
    var hay = [s.title, s.description, s.topic, s.format, c && c.name].concat(s.tags || []).join(" ").toLowerCase();
    return q.split(/\s+/).every(function (w) { return hay.indexOf(w) !== -1; });
  }

  function card(s, q) {
    var c = catById[s.category];
    return '<article class="card" style="' + catVar(c.id) + '">' +
      '<div class="card-top">' +
        (s.topic ? '<span class="topic">' + esc(s.topic) + "</span>" : "") +
        '<span class="format">' + esc(s.format || "") + "</span>" +
        (isNew(s) ? '<span class="new">new!</span>' : "") +
      "</div>" +
      '<h3><a href="' + esc(s.path) + '">' + hl(s.title, q) + "</a></h3>" +
      "<p>" + hl(s.description, q) + "</p>" +
      '<div class="card-foot">' +
        '<div class="tags">' + (s.tags || []).slice(0, 4).map(function (t) { return "<span>#" + hl(t, q) + "</span>"; }).join("") + "</div>" +
        '<span class="meta">' + esc(fmtLen(s.minutes)) + '<span class="go" aria-hidden="true">&rarr;</span></span>' +
      "</div></article>";
  }

  function render() {
    var q = state.q.trim().toLowerCase();
    var html = "";
    var shown = 0;
    var ids = {};
    usedCats.forEach(function (c) {
      if (state.cat !== "all" && state.cat !== c.id) return;
      var list = SITES.filter(function (s) { return s.category === c.id && matches(s, q); });
      if (!list.length) return;
      shown += list.length;
      list.forEach(function (s) { ids[s.id] = 1; });
      html += '<section class="cat" id="cat-' + c.id + '" style="' + catVar(c.id) + '">' +
        '<div class="cat-head"><span class="glyph">' + icon(c.icon) + "</span>" +
        "<div><h2>" + esc(c.name) + "</h2>" + (c.blurb ? "<p>" + esc(c.blurb) + "</p>" : "") + "</div>" +
        '<span class="count">' + list.length + (list.length === 1 ? " book" : " books") + "</span></div>" +
        '<div class="grid">' + list.map(function (s) { return card(s, q); }).join("") + "</div></section>";
    });
    $("sections").innerHTML = html;
    $("empty").hidden = shown > 0;
    // While filtering, books that don't match fade back on the shelf.
    matchIds = q || state.cat !== "all" ? ids : null;
    dimShelf();
  }

  /* ---------- events ---------- */
  $("chips").addEventListener("click", function (e) {
    var b = e.target.closest(".chip");
    if (!b) return;
    state.cat = b.getAttribute("data-cat");
    history.replaceState(null, "", state.cat === "all" ? location.pathname + location.search : "#cat=" + state.cat);
    renderChips(); render();
  });
  $("q").addEventListener("input", function (e) { state.q = e.target.value; render(); });
  document.addEventListener("keydown", function (e) {
    if (e.key === "/" && document.activeElement !== $("q") && !/input|textarea/i.test(document.activeElement.tagName)) {
      e.preventDefault(); $("q").focus();
    } else if (e.key === "Escape" && document.activeElement === $("q")) {
      $("q").value = ""; state.q = ""; render(); $("q").blur();
    }
  });
  window.addEventListener("hashchange", function () { readHash(); renderChips(); render(); });

  $("themeBtn").addEventListener("click", function () {
    var root = document.documentElement;
    var cur = root.getAttribute("data-theme") ||
      (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
    var next = cur === "dark" ? "light" : "dark";
    root.setAttribute("data-theme", next);
    try { localStorage.setItem("theme", next); } catch (e) {}
  });

  readHash(); renderChips(); render();
})();
