/* =========================================================
   Hands-on labs: DB.labs.<id> = (el, arg) => …   placed with DB.lab("<id>", "title", "sub")
   ========================================================= */
(function () {
  const L = DB.labs;
  const esc = DB.esc;
  const $ = (s, r) => r.querySelector(s);
  const $$ = (s, r) => Array.from(r.querySelectorAll(s));
  const say = (el, html, cls = "") => { el.className = "say " + cls; el.innerHTML = html; };
  const hash = (s) => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995); return (h ^ (h >>> 15)) >>> 0; };
  const COL = ["var(--n-orange)", "var(--n-blue)", "var(--n-green)", "var(--n-pink)", "var(--n-purple)", "var(--n-teal)", "var(--n-yellow)", "var(--n-red)"];
  const btn = (act, label, cls = "ghost sm") => `<button type="button" class="btn ${cls}" data-a="${act}">${label}</button>`;

  /* ---------- SQL playground ---------- */
  const SETS = {
    basic: [
      ["📋 Everything", "SELECT * FROM snacks;"],
      ["🔍 WHERE", "SELECT name, price\nFROM snacks\nWHERE price < 5;"],
      ["🔃 ORDER + LIMIT", "SELECT name, price\nFROM snacks\nORDER BY price DESC\nLIMIT 3;"],
      ["🔤 LIKE", "SELECT name FROM snacks\nWHERE name LIKE '%pie%' OR name LIKE 'a%';"],
      ["❓ NULL", "-- who forgot to tell us their town?\nSELECT name FROM animals\nWHERE town IS NULL;"],
      ["➕ INSERT", "INSERT INTO animals (name, species, town)\nVALUES ('Mo', 'mole', 'Oakville');\nSELECT * FROM animals;"],
      ["✏️ UPDATE", "UPDATE snacks SET stock = stock - 1\nWHERE name = 'honey jar';\nSELECT name, stock FROM snacks;"],
      ["🗑️ DELETE", "DELETE FROM orders WHERE id = 10;\nSELECT count(*) AS orders_left FROM orders;"],
      ["↩️ ROLLBACK", "BEGIN;\nDELETE FROM orders;  -- oops!\nSELECT count(*) AS left_now FROM orders;\nROLLBACK;\nSELECT count(*) AS phew FROM orders;"],
      ["🚫 Break a rule", "-- animal 99 doesn't exist\nINSERT INTO orders (animal_id, snack_id, qty, day)\nVALUES (99, 1, 1, '2026-12-01');"],
    ],
    join: [
      ["🤝 JOIN two", "SELECT animals.name, orders.qty, orders.day\nFROM orders\nJOIN animals ON animals.id = orders.animal_id;"],
      ["🤝 JOIN three", "SELECT a.name, s.name AS snack, o.qty\nFROM orders o\nJOIN animals a ON a.id = o.animal_id\nJOIN snacks  s ON s.id = o.snack_id\nORDER BY o.id;"],
      ["👈 LEFT JOIN", "-- Ziggy never ordered, but still shows up\nSELECT a.name, o.id AS order_id\nFROM animals a\nLEFT JOIN orders o ON o.animal_id = a.id;"],
      ["🕵️ Who never ordered?", "SELECT a.name\nFROM animals a\nLEFT JOIN orders o ON o.animal_id = a.id\nWHERE o.id IS NULL;"],
      ["🪞 Self join", "-- pairs of neighbours\nSELECT a.name, b.name AS neighbour, a.town\nFROM animals a\nJOIN animals b ON a.town = b.town AND a.id < b.id;"],
    ],
    power: [
      ["🧺 GROUP BY", "SELECT kind, count(*) AS how_many, avg(price) AS avg_price\nFROM snacks\nGROUP BY kind;"],
      ["🏆 Top spenders", "SELECT a.name, sum(o.qty * s.price) AS spent\nFROM orders o\nJOIN animals a ON a.id = o.animal_id\nJOIN snacks  s ON s.id = o.snack_id\nGROUP BY a.name\nHAVING sum(o.qty * s.price) > 15\nORDER BY spent DESC;"],
      ["📜 CTE", "WITH totals AS (\n  SELECT animal_id, sum(qty) AS n\n  FROM orders GROUP BY animal_id\n)\nSELECT a.name, t.n\nFROM totals t JOIN animals a ON a.id = t.animal_id\nWHERE t.n > (SELECT avg(n) FROM totals);"],
      ["🥇 Rank in each kind", "SELECT kind, name, price,\n       rank() OVER (PARTITION BY kind ORDER BY price DESC) AS place\nFROM snacks;"],
      ["📈 Running total", "SELECT day, qty,\n       sum(qty) OVER (ORDER BY id) AS so_far\nFROM orders;"],
      ["⏮️ LAG", "SELECT id, qty,\n       qty - lag(qty) OVER (ORDER BY id) AS change\nFROM orders;"],
      ["🏷️ CASE", "SELECT name, CASE WHEN price >= 7 THEN '💎 fancy'\n                  WHEN price >= 4 THEN '🙂 normal'\n                  ELSE '🪙 cheap' END AS tag\nFROM snacks ORDER BY price DESC;"],
      ["➕ UNION", "-- one list from two questions\nSELECT town FROM animals WHERE species = 'bear'\nUNION\nSELECT town FROM animals WHERE species = 'owl';"],
      ["🤝 INTERSECT", "-- animals who bought BOTH cookies (1) and pie (2)\nSELECT animal_id FROM orders WHERE snack_id = 1\nINTERSECT\nSELECT animal_id FROM orders WHERE snack_id = 2;"],
      ["➖ EXCEPT", "-- snacks nobody ever ordered\nSELECT id FROM snacks\nEXCEPT\nSELECT snack_id FROM orders;"],
      ["🧮 Count with CASE", "-- two piles counted in one row\nSELECT day,\n       sum(CASE WHEN qty >= 3 THEN 1 ELSE 0 END) AS big_orders,\n       sum(CASE WHEN qty < 3 THEN 1 ELSE 0 END) AS small_orders\nFROM orders GROUP BY day ORDER BY day;"],
      ["🚫 NOT EXISTS", "SELECT name FROM snacks s\nWHERE NOT EXISTS (\n  SELECT 1 FROM orders o WHERE o.snack_id = s.id);"],
    ],
  };
  const resTable = (r) => `<div class="sqres"><table><thead><tr>${r.cols.map((c) => `<th>${esc(c)}</th>`).join("")}</tr></thead><tbody>${r.rows.slice(0, 60).map((x) => `<tr>${x.map((v) => (v === null ? '<td class="nul">NULL</td>' : `<td>${esc(v)}</td>`)).join("")}</tr>`).join("") || `<tr><td colspan="${r.cols.length}">(no rows)</td></tr>`}</tbody></table></div>`;
  const sqlLab = (set) => (el) => {
    let db = MiniSQL.create();
    const chips = SETS[set];
    el.innerHTML = `<div class="chips">${chips.map((c, i) => `<button type="button" data-i="${i}">${c[0]}</button>`).join("")}</div>
      <textarea class="sq" spellcheck="false" autocapitalize="off" autocomplete="off" aria-label="SQL query"></textarea>
      <div class="row">${btn("run", "▶ Run", "accent")}${btn("reset", "↺ Fresh shop")}${btn("show", "👀 Show all tables")}</div>
      <div class="say" aria-live="polite">Pick an example above, or write your own. Tables: <code>animals</code>, <code>snacks</code>, <code>orders</code>. Press ▶ Run (or Ctrl/⌘ + Enter).</div><div class="res"></div>`;
    const ta = $("textarea", el), out = $(".say", el), res = $(".res", el);
    const size = () => { ta.style.height = "auto"; ta.style.height = Math.max(112, ta.scrollHeight + 6) + "px"; };
    const run = () => {
      try {
        const r = db.run(ta.value);
        say(out, r.map((x) => esc(x.msg)).join(" · ") + (db.inTxn() ? " · ⏳ transaction still open" : ""), "good");
        res.innerHTML = r.filter((x) => x.cols).map(resTable).join("");
      } catch (e) { say(out, "🙈 " + esc(e.message), "bad"); res.innerHTML = ""; }
    };
    const pick = (i) => { ta.value = chips[i][1]; size(); $$(".chips button", el).forEach((b, j) => b.classList.toggle("on", j === i)); run(); };
    el.addEventListener("click", (e) => {
      const b = e.target.closest("button"); if (!b) return;
      if (b.dataset.i) pick(+b.dataset.i);
      if (b.dataset.a === "run") run();
      if (b.dataset.a === "reset") { db = MiniSQL.create(); say(out, "🧹 A fresh shop, as if nothing happened.", "good"); res.innerHTML = ""; }
      if (b.dataset.a === "show") { say(out, "Everything in the shop right now:"); res.innerHTML = Object.keys(db.st.tables).map((t) => `<b class="hand">${esc(t)}</b>` + resTable({ cols: db.st.tables[t].cols.map((c) => c.n), rows: db.st.tables[t].rows })).join(""); }
    });
    ta.addEventListener("input", size);
    ta.addEventListener("keydown", (e) => { if ((e.ctrlKey || e.metaKey) && e.key === "Enter") { e.preventDefault(); run(); } });
    setTimeout(() => pick(0), 0);
  };
  L.sql = sqlLab("basic"); L["sql-join"] = sqlLab("join"); L["sql-power"] = sqlLab("power");

  /* ---------- join explorer ---------- */
  L.joins = (el) => {
    const A = [[1, "Bruno 🐻"], [2, "Fern 🦊"], [6, "Ziggy 🐰"]], B = [["honey", 1], ["pie", 1], ["cookie", 2], ["mystery 👻", null]];
    const T = {
      inner: ["INNER JOIN", "Only pairs that match on <b>both</b> sides. Ziggy (no orders) and the mystery order (no animal) vanish."],
      left: ["LEFT JOIN", "<b>Everyone on the left</b> stays. No match? The right side is filled with NULL. Ziggy is back!"],
      right: ["RIGHT JOIN", "<b>Everything on the right</b> stays. The mystery order shows up with a NULL animal."],
      full: ["FULL OUTER JOIN", "<b>Nobody is left out</b>: matches, lonely lefts and lonely rights."],
      cross: ["CROSS JOIN", "<b>Every</b> left row with <b>every</b> right row: 3 × 4 = 12. Great for making calendars, terrible by accident."],
      anti: ["ANTI JOIN (NOT EXISTS)", "Lefts with <b>no</b> match: “who never ordered?”"],
      semi: ["SEMI JOIN (EXISTS)", "Lefts with <b>at least one</b> match, each shown <b>once</b>, even if they ordered twice."],
    };
    el.innerHTML = `<div class="chips">${Object.keys(T).map((k) => `<button type="button" data-k="${k}">${T[k][0]}</button>`).join("")}</div><div class="cols"><div class="pic"></div><div><div class="say"></div><div class="res"></div></div></div>`;
    const draw = (k) => {
      $$(".chips button", el).forEach((b) => b.classList.toggle("on", b.dataset.k === k));
      const pairs = [], l = new Set(), r = new Set();
      A.forEach((a, i) => B.forEach((b, j) => { if (k === "cross" || a[0] === b[1]) { pairs.push([i, j]); l.add(i); r.add(j); } }));
      let rows = pairs.map(([i, j]) => [A[i][1], B[j][0]]);
      let keepL = l, keepR = r;
      if (k === "left" || k === "full") { A.forEach((a, i) => { if (!l.has(i)) rows.push([a[1], null]); }); keepL = new Set([0, 1, 2]); }
      if (k === "right" || k === "full") { B.forEach((b, j) => { if (!r.has(j)) rows.push([null, b[0]]); }); keepR = new Set([0, 1, 2, 3]); }
      if (k === "anti") { rows = A.filter((a, i) => !l.has(i)).map((a) => [a[1]]); keepL = new Set([2]); keepR = new Set(); }
      if (k === "semi") { rows = A.filter((a, i) => l.has(i)).map((a) => [a[1]]); keepR = new Set(); }
      const ya = (i) => 46 + i * 62, yb = (j) => 30 + j * 52;
      $(".pic", el).innerHTML = `<svg viewBox="0 0 400 240"><text x="65" y="18" text-anchor="middle" font-size="17">animals</text><text x="330" y="18" text-anchor="middle" font-size="17">orders</text>
        ${k === "anti" ? "" : pairs.map(([i, j]) => `<path d="M128 ${ya(i) + 18} C 190 ${ya(i) + 18}, 200 ${yb(j) + 18}, 262 ${yb(j) + 18}" fill="none" stroke="var(--accent)" stroke-width="3"/>`).join("")}
        ${A.map((a, i) => `<g opacity="${keepL.has(i) ? 1 : 0.25}"><rect x="4" y="${ya(i)}" width="124" height="38" rx="10" style="fill:var(--n-orange)" stroke="var(--ink)" stroke-width="2.5"/><text class="n" x="66" y="${ya(i) + 25}" text-anchor="middle" font-size="17">${a[0]} · ${a[1]}</text></g>`).join("")}
        ${B.map((b, j) => `<g opacity="${keepR.has(j) ? 1 : 0.25}"><rect x="262" y="${yb(j)}" width="134" height="38" rx="10" style="fill:var(--n-blue)" stroke="var(--ink)" stroke-width="2.5"/><text class="n" x="329" y="${yb(j) + 25}" text-anchor="middle" font-size="16">${b[1] ?? "NULL"} · ${b[0]}</text></g>`).join("")}</svg>`;
      say($(".say", el), T[k][1]);
      $(".res", el).innerHTML = resTable({ cols: k === "anti" || k === "semi" ? ["animal"] : ["animal", "snack"], rows });
    };
    el.addEventListener("click", (e) => { const b = e.target.closest("[data-k]"); if (b) draw(b.dataset.k); });
    draw("inner");
  };

  /* ---------- B+tree builder ---------- */
  L.btree = (el) => {
    const MAX = 3; // keys per node
    let root, log, hot;
    const leaf = (k = []) => ({ leaf: true, k });
    const reset = () => { root = leaf(); hot = null; };
    const insert = (v) => {
      log = [];
      const go = (n) => {
        if (n.leaf) {
          if (n.k.includes(v)) { log.push(`${v} is already here.`); return null; }
          n.k.push(v); n.k.sort((a, b) => a - b); hot = n;
          if (n.k.length <= MAX) { log.push(`📥 ${v} fits into a leaf page.`); return null; }
          const m = Math.ceil(n.k.length / 2), r = leaf(n.k.splice(m));
          log.push(`✂️ The leaf was full, so it <b>split</b> in two, and a copy of <b>${r.k[0]}</b> went up as a signpost.`);
          return [r.k[0], r];
        }
        let i = 0; while (i < n.k.length && v >= n.k[i]) i++;
        const s = go(n.c[i]);
        if (!s) return null;
        n.k.splice(i, 0, s[0]); n.c.splice(i + 1, 0, s[1]);
        if (n.k.length <= MAX) return null;
        const m = Math.floor(n.k.length / 2), up = n.k[m];
        const r = { k: n.k.splice(m + 1), c: n.c.splice(m + 1) }; n.k.pop();
        log.push(`✂️ The signpost page was full too: it split, and <b>${up}</b> moved up.`);
        return [up, r];
      };
      const s = go(root);
      if (s) { root = { k: [s[0]], c: [root, s[1]] }; log.push("🌱 The old root split, so the tree grew <b>one level taller</b>. B-trees grow from the top: that's why every leaf is always equally deep."); }
    };
    el.innerHTML = `<div class="row"><input type="number" min="1" max="999" value="42" style="width:110px;margin:0" aria-label="number">${btn("add", "➕ Insert", "accent")}${btn("rnd", "🎲 Random")}${btn("seq", "🔢 Next in order")}${btn("find", "🔍 Find it")}${btn("reset", "↺")}</div><div class="scroll-x"><svg></svg></div><div class="say"></div><div class="kv"></div>`;
    const svg = $("svg", el), inp = $("input", el);
    const paint = (path = []) => {
      const levels = [];
      (function walk(n, d) { (levels[d] = levels[d] || []).push(n); if (!n.leaf) n.c.forEach((c) => walk(c, d + 1)); })(root, 0);
      const KW = 34, GAP = 20, H = 88;
      const leaves = levels[levels.length - 1];
      let x = 10; const pos = new Map();
      leaves.forEach((n) => { const w = Math.max(1, n.k.length) * KW + 8; pos.set(n, [x, w]); x += w + GAP; });
      for (let d = levels.length - 2; d >= 0; d--) levels[d].forEach((n) => { const a = pos.get(n.c[0]), b = pos.get(n.c[n.c.length - 1]); const w = n.k.length * KW + 8; pos.set(n, [(a[0] + b[0] + b[1]) / 2 - w / 2, w]); });
      const W = Math.max(360, x), HH = levels.length * H;
      let s = "";
      levels.forEach((row, d) => row.forEach((n) => { if (n.leaf) return; const [px] = pos.get(n); n.c.forEach((c, i) => { const [cx, cw] = pos.get(c); s += `<path d="M${px + 4 + i * KW} ${d * H + 44} L${cx + cw / 2} ${(d + 1) * H + 8}" stroke="${path.includes(c) ? "var(--accent)" : "var(--ink)"}" stroke-width="${path.includes(c) ? 4 : 2}" fill="none"/>`; }); }));
      leaves.forEach((n, i) => { if (i) { const [a, w] = pos.get(leaves[i - 1]), [b] = pos.get(n); const y = (levels.length - 1) * H + 27; s += `<path d="M${a + w} ${y} L${b} ${y}" stroke="var(--teal)" stroke-width="3" stroke-dasharray="4 3"/>`; } });
      levels.forEach((row, d) => row.forEach((n) => { const [px, w] = pos.get(n); s += `<rect x="${px}" y="${d * H + 8}" width="${w}" height="38" rx="9" style="fill:${path.includes(n) ? "var(--n-yellow)" : n.leaf ? "var(--n-green)" : "var(--n-purple)"}" stroke="${n === hot ? "var(--accent)" : "var(--ink)"}" stroke-width="${n === hot ? 4 : 2.5}"/>`; n.k.forEach((k, i) => { s += `<text class="n" x="${px + 4 + KW * (i + 0.5)}" y="${d * H + 33}" text-anchor="middle" font-size="17">${k}</text>`; }); }));
      svg.setAttribute("viewBox", `0 0 ${W} ${HH}`); svg.style.width = W > 640 ? W + "px" : "100%"; svg.style.maxWidth = W > 640 ? "none" : W * 1.3 + "px"; svg.innerHTML = s;
      const n = leaves.reduce((a, l) => a + l.k.length, 0);
      $(".kv", el).innerHTML = `<div><b>${n}</b><span>keys stored</span></div><div style="--c:var(--n-green)"><b>${leaves.length}</b><span>leaf pages</span></div><div style="--c:var(--n-purple)"><b>${levels.length}</b><span>levels = page reads per search</span></div>`;
    };
    const add = (v) => { insert(v); paint(); say($(".say", el), log.join(" "), log.length > 1 ? "warn" : ""); };
    const all = () => { const o = []; (function w(n) { n.leaf ? o.push(...n.k) : n.c.forEach(w); })(root); return o; };
    el.addEventListener("click", (e) => {
      const a = (e.target.closest("[data-a]") || {}).dataset; if (!a) return;
      const v = Math.max(1, Math.min(999, Math.round(+inp.value) || 1));
      if (all().length > 60 && a.a !== "reset" && a.a !== "find") { say($(".say", el), "That's a big tree for a small screen! Press ↺ to plant a new one.", "warn"); return; }
      if (a.a === "add") add(v);
      if (a.a === "rnd") { const r = 1 + Math.floor(Math.random() * 99); inp.value = r; add(r); }
      if (a.a === "seq") { const r = Math.max(0, ...all()) + 1; inp.value = r; add(r); }
      if (a.a === "reset") { reset(); paint(); say($(".say", el), "An empty tree. Plant some numbers!"); }
      if (a.a === "find") { const p = [root]; let n = root; while (!n.leaf) { let i = 0; while (i < n.k.length && v >= n.k[i]) i++; n = n.c[i]; p.push(n); } hot = null; paint(p); say($(".say", el), n.k.includes(v) ? `🎯 Found ${v} after opening just <b>${p.length}</b> page${p.length > 1 ? "s" : ""} of ${all().length} keys.` : `🤷 ${v} isn't here, and we only needed <b>${p.length}</b> page reads to be sure.`, n.k.includes(v) ? "good" : "warn"); }
    });
    reset(); [10, 20, 30, 40, 50, 60, 25].forEach(insert); hot = null; paint(); say($(".say", el), "Each box is a <b>page</b> that holds at most 3 keys (real ones hold hundreds). Purple = signposts, green = leaves with the data, joined left to right. Insert numbers until something <b>splits</b>!");
  };

  /* ---------- scan vs index ---------- */
  L.scan = (el) => {
    const sizes = [10, 100, 1000, 1e4, 1e5, 1e6, 1e7, 1e8, 1e9];
    el.innerHTML = `<label>Rows in the table: <b class="n"></b></label><input type="range" min="0" max="8" value="5"><div class="bars2"></div><div class="say"></div>`;
    const r = $("input", el);
    const t = (ms) => (ms < 1 ? `${Math.max(0.01, ms).toFixed(2)} ms` : ms < 1000 ? `${Math.round(ms)} ms` : ms < 6e4 ? `${(ms / 1000).toFixed(1)} s` : `${(ms / 6e4).toFixed(1)} min`);
    const draw = () => {
      const n = sizes[+r.value], pages = Math.ceil(n / 100), h = Math.max(1, Math.ceil(Math.log(n) / Math.log(300))), idx = h + 1;
      const a = pages * 0.01 + 0.02, b = idx * 0.1;
      $(".n", el).textContent = n.toLocaleString("en");
      const lg = (x) => Math.max(4, Math.min(100, (Math.log10(x * 100 + 1) / Math.log10(1e5 * 100)) * 100));
      $(".bars2", el).innerHTML = `<p class="hand" style="margin:4px 0">🐢 Full scan: opens <b>${pages.toLocaleString("en")}</b> pages ≈ ${t(a)}</p><div class="meter" style="--mc:var(--red)"><i style="width:${lg(a)}%"></i></div><p class="hand" style="margin:4px 0">🐿️ Index: opens <b>${idx}</b> pages ≈ ${t(b)}</p><div class="meter" style="--mc:var(--green)"><i style="width:${lg(b)}%"></i></div>`;
      say($(".say", el), n <= 1000 ? "Tiny table: reading the whole thing is just as quick (or quicker!). Databases know this and may <b>ignore your index</b>. That's clever, not broken." : `The index looks at <b>${Math.round(pages / idx).toLocaleString("en")}× fewer</b> pages. Grow the table ×10 and the scan gets ×10 slower, while the index adds one hop at most.`, n <= 1000 ? "warn" : "good");
    };
    r.addEventListener("input", draw); draw();
  };

  /* ---------- bloom filter ---------- */
  L.bloom = (el) => {
    const M = 32, K = 3; let bits, set;
    const hs = (w) => Array.from({ length: K }, (_, i) => hash(w + "#" + i) % M);
    el.innerHTML = `<div class="row"><input type="text" value="honey" style="width:150px;margin:0" maxlength="14" aria-label="word">${btn("add", "➕ Remember it", "accent")}${btn("ask", "❓ Is it in there?", "teal")}${btn("fill", "🎲 Add 4 random")}${btn("reset", "↺")}</div><div class="bits"></div><div class="say"></div><div class="trk"></div>`;
    const inp = $("input", el);
    const paint = (hot = []) => { $(".bits", el).innerHTML = bits.map((b, i) => `<i class="${hot.includes(i) ? "x" : b ? "o" : ""}"></i>`).join(""); $(".trk", el).innerHTML = [...set].map((w) => `<span>${esc(w)}</span>`).join("") || "<em>nothing remembered yet</em>"; };
    const add = (w) => { hs(w).forEach((i) => (bits[i] = 1)); set.add(w); };
    const reset = () => { bits = Array(M).fill(0); set = new Set(); };
    const words = "acorn berry mushroom tea nut pie soup cookie leaf twig moss plum pear fig date kiwi lime corn rice oat".split(" ");
    el.addEventListener("click", (e) => {
      const b = e.target.closest("[data-a]"); if (!b) return; const w = inp.value.trim().toLowerCase(); const o = $(".say", el);
      if (b.dataset.a === "add" && w) { add(w); paint(hs(w)); say(o, `“${esc(w)}” is hashed ${K} ways → lights ${hs(w).join(", ")} switched <b>on</b>. We store only lights, never the word!`); }
      if (b.dataset.a === "fill") { for (let i = 0; i < 4; i++) add(words[Math.floor(Math.random() * words.length)]); paint(); say(o, `${bits.filter(Boolean).length} of ${M} lights are on. The fuller it gets, the more “maybe” mistakes.`, "warn"); }
      if (b.dataset.a === "reset") { reset(); paint(); say(o, "All lights off."); }
      if (b.dataset.a === "ask" && w) { const h = hs(w), yes = h.every((i) => bits[i]); paint(h); say(o, !yes ? `💯 <b>Definitely not.</b> At least one of its lights (${h.join(", ")}) is off. No need to open the file on disk!` : set.has(w) ? `🤔 <b>Maybe</b>: all its lights are on. (And yes, it really is there.)` : `🙃 <b>Maybe</b>… but it was never added! Other words lit those lights by accident: a <b>false positive</b>. The only harm: one wasted disk look.`, !yes ? "good" : set.has(w) ? "" : "bad"); }
    });
    reset(); ["acorn", "berry", "tea"].forEach(add); paint(); say($(".say", el), "Three words are in. Ask about <b>honey</b>, or about <b>acorn</b>.");
  };

  /* ---------- LSM machine ---------- */
  L.lsm = (el) => {
    let mem, ss, wal, n;
    const keys = ["ant", "bee", "cat", "dog", "elk", "fox"];
    const reset = () => { mem = {}; ss = []; wal = []; n = 0; };
    el.innerHTML = `<div class="row">${btn("put", "✍️ Write 1", "accent")}${btn("put4", "✍️ Write 4")}${btn("del", "🪦 Delete “cat”")}${btn("flush", "💾 Flush")}${btn("comp", "🌀 Compact", "teal sm")}${btn("get", "🔍 Read “cat”")}${btn("reset", "↺")}</div>
      <p class="hand" style="margin:0">📓 Commit log (append only, on disk)</p><div class="trk w"></div><p class="hand" style="margin:0">🧠 Memtable (sorted, in RAM; flushes at 4 keys)</p><div class="trk m"></div><p class="hand" style="margin:0">💽 SSTables (sorted files, never edited; newest first)</p><div class="s"></div><div class="say"></div>`;
    const chip = (k, v, x) => `<span class="${x ? "x" : ""}" style="--c:${v === null ? "var(--n-red)" : COL[keys.indexOf(k) % 8]}">${k}=${v === null ? "🪦" : v}</span>`;
    const paint = () => {
      $(".w", el).innerHTML = wal.slice(-9).map(([k, v]) => chip(k, v)).join("") || "<em>empty</em>";
      $(".m", el).innerHTML = Object.keys(mem).sort().map((k) => chip(k, mem[k])).join("") || "<em>empty</em>";
      $(".s", el).innerHTML = ss.map((t, i) => { const newer = ss.slice(0, i); return `<div class="trk" style="border-style:solid">${Object.keys(t).sort().map((k) => chip(k, t[k], k in mem || newer.some((q) => k in q))).join("")}</div>`; }).join("") || '<div class="trk"><em>no files yet</em></div>';
    };
    const flush = () => { if (!Object.keys(mem).length) return false; ss.unshift(mem); mem = {}; wal = []; return true; };
    const put = (k, v) => { wal.push([k, v]); mem[k] = v; if (Object.keys(mem).length >= 4) { flush(); return true; } return false; };
    el.addEventListener("click", (e) => {
      const b = e.target.closest("[data-a]"); if (!b) return; const a = b.dataset.a, o = $(".say", el);
      if (a === "put") { const k = keys[Math.floor(Math.random() * keys.length)], f = put(k, ++n); say(o, f ? "The memtable was full, so it was <b>flushed</b>: written to disk in one fast, sorted sweep. The commit log can start fresh." : `<b>${k}=${n}</b> was added to the log (safe!) and to the memtable (fast!). No old file was touched.`); }
      if (a === "put4") { for (let i = 0; i < 4; i++) put(keys[(n * 5 + i) % keys.length], ++n); say(o, "Four writes, zero searching on disk. This is why LSM databases <b>love writes</b>."); }
      if (a === "del") { put("cat", null); say(o, "We can't rub “cat” out of old files (they never change), so we write a <b>tombstone</b> 🪦 that says “cat is gone”."); }
      if (a === "flush") say(o, flush() ? "Flushed to a new sorted file (SSTable)." : "Nothing to flush.", "");
      if (a === "comp") { if (ss.length < 2 && !(ss[0] && Object.values(ss[0]).includes(null))) say(o, "Need at least two files to merge.", "warn"); else { const before = ss.reduce((s, t) => s + Object.keys(t).length, 0); const m = {}; ss.slice().reverse().forEach((t) => Object.assign(m, t)); Object.keys(m).forEach((k) => m[k] === null && delete m[k]); ss = Object.keys(m).length ? [m] : []; say(o, `🌀 Merged all files like a zip: ${before} entries became ${Object.keys(m).length}. Old versions and tombstones are gone, and reads are quick again. (Real databases wait, e.g. 10 days, before dropping tombstones.)`, "good"); } }
      if (a === "get") { let looked = 1, v, where = "the memtable"; if ("cat" in mem) v = mem.cat; else for (let i = 0; i < ss.length; i++) { looked++; if ("cat" in ss[i]) { v = ss[i].cat; where = `file ${i + 1}`; break; } } say(o, v === undefined ? `Looked in ${looked} places: no “cat” anywhere. (A <b>bloom filter</b> per file would have saved those trips!)` : v === null ? `Found a 🪦 in ${where}: “cat” is deleted. Stop looking.` : `Found <b>cat=${v}</b> in ${where} after looking in ${looked} place${looked > 1 ? "s" : ""}. Newest first wins.`, "good"); }
      if (a === "reset") { reset(); say(o, "Fresh and empty."); }
      paint();
    });
    reset(); ["ant", "cat", "fox", "bee", "cat", "dog"].forEach((k) => put(k, ++n)); paint(); say($(".say", el), "Write things and watch them flow: log → memory → file. Struck-through values are <b>old versions</b> hidden by a newer one.");
  };

  /* ---------- planner: index or scan? ---------- */
  L.cost = (el) => {
    el.innerHTML = `<label>How much of the table matches your WHERE? <b class="n"></b></label><input type="range" min="0" max="100" value="20"><div class="pic"></div><div class="say"></div>`;
    const r = $("input", el), pct = () => Math.pow(+r.value / 100, 3) * 100;
    const PAGES = 10000, ROWS = 1e6;
    const seq = () => PAGES + ROWS * 0.01 + ROWS * 0.0025;
    const idx = (p) => { const n = (ROWS * p) / 100; return Math.min(n, PAGES * 8) * 1.1 + n * 0.0075 + 12; };
    const bmp = (p) => { const n = (ROWS * p) / 100, pg = PAGES * (1 - Math.exp(-n / PAGES)); return 40 + n * 0.02 + pg * (4 - 3 * Math.sqrt(pg / PAGES)) * 0.75 + n * 0.0025; };
    const draw = () => {
      const p = pct(), c = { "🔎 Index scan": idx(p), "🗺️ Bitmap scan": bmp(p), "🐢 Seq scan": seq() };
      const best = Object.keys(c).sort((a, b) => c[a] - c[b])[0], mx = seq() * 2;
      $(".n", el).textContent = (p < 1 ? p.toFixed(2) : p.toFixed(0)) + "%";
      $(".pic", el).innerHTML = Object.keys(c).map((k) => `<p class="hand" style="margin:2px 0">${k}${k === best ? " 👑 chosen" : ""} <span class="muted">cost ≈ ${Math.round(c[k]).toLocaleString("en")}</span></p><div class="meter" style="--mc:${k === best ? "var(--green)" : "var(--orange)"}"><i style="width:${Math.min(100, (c[k] / mx) * 100)}%"></i></div>`).join("");
      say($(".say", el), best.includes("Index") ? "Few matches: hop straight to each row with the index." : best.includes("Bitmap") ? "A medium crowd: first make a <b>map of pages</b> from the index, then read those pages in order, each once." : "Too many matches: hopping around costs more than simply reading everything in order. The planner <b>skips your index on purpose</b>.", best.includes("Index") ? "good" : best.includes("Bitmap") ? "" : "warn");
    };
    r.addEventListener("input", draw); draw();
  };

  /* ---------- isolation anomalies ---------- */
  L.anomaly = (el) => {
    const LV = ["Read Uncommitted", "Read Committed", "Repeatable Read", "Serializable"];
    // rows: [who, text, outcome per level|null]; bad = levels where the anomaly happens
    const A = {
      "💧 Dirty read": { bad: [0], start: "Bruno's purse holds 10 coins.", rows: [["a", "<code>UPDATE purse SET coins = 99</code> (not committed)"], ["b", "<code>SELECT coins</code>", (l) => (l < 1 ? ["bad", "sees 99 (a draft!)"] : ["ok", "sees 10"])], ["a", "<code>ROLLBACK</code>: it was a mistake"], ["b", "uses the number…", (l) => (l < 1 ? ["bad", "spent coins that never existed"] : ["ok", "all fine"])]], why: "Reading someone's unfinished draft. (Postgres never allows this: its Read Uncommitted behaves like Read Committed.)" },
      "🔁 Non-repeatable read": { bad: [0, 1], start: "Honey costs 9.", rows: [["a", "<code>SELECT price</code> → 9"], ["b", "<code>UPDATE price = 12; COMMIT</code>"], ["a", "<code>SELECT price</code> again", (l) => (l < 2 ? ["bad", "→ 12. Huh? It changed!"] : ["ok", "→ 9, same as before"])]], why: "The same question twice in one transaction gives two answers." },
      "👻 Phantom read": { bad: [0, 1, 2], start: "3 orders today.", rows: [["a", "<code>SELECT count(*) WHERE day = today</code> → 3"], ["b", "<code>INSERT</code> a new order; <code>COMMIT</code>"], ["a", "count again", (l) => (l < 3 ? ["bad", "→ 4. A ghost row appeared!"] : ["ok", "→ 3"])]], why: "New rows sneak into your range. The SQL standard permits this at Repeatable Read, but Postgres's snapshot already prevents it there (MySQL InnoDB mostly does too)." },
      "🕳️ Lost update": { bad: [0, 1], start: "Stock = 10. Two sellers each sell 1.", rows: [["a", "reads stock → 10"], ["b", "reads stock → 10"], ["a", "writes 10 − 1 = 9, <code>COMMIT</code>"], ["b", "writes 10 − 1 = 9, <code>COMMIT</code>", (l) => (l < 2 ? ["bad", "stock = 9, but 2 were sold!"] : ["ok", "❌ error: “could not serialize”, B retries → 8"])]], why: "Read, think, write back. The second write stomps on the first. Cures: <code>SET stock = stock - 1</code>, <code>SELECT … FOR UPDATE</code>, a version column, or a higher level." },
      "⚖️ Write skew": { bad: [0, 1, 2], start: "Rule: at least one guard on duty. Now: two.", rows: [["a", "“2 guards on duty? Then I can go home.”"], ["b", "“2 guards on duty? Then I can go home.”"], ["a", "sets <b>own</b> row: off duty, <code>COMMIT</code>"], ["b", "sets <b>own</b> row: off duty, <code>COMMIT</code>", (l) => (l < 3 ? ["bad", "0 guards! 🐦‍⬛ walks in"] : ["ok", "❌ error, B retries and sees only 1 guard"])]], why: "Each changed a <b>different</b> row, so nothing clashed, yet together they broke the rule. Only Serializable (or an explicit lock) catches it." },
    };
    let cur = Object.keys(A)[0], lv = 1;
    el.innerHTML = `<p class="hand" style="margin:0">1. Pick a mishap</p><div class="chips a">${Object.keys(A).map((k) => `<button type="button" data-k="${k}">${k}</button>`).join("")}</div><p class="hand" style="margin:0">2. Pick an isolation level</p><div class="chips l">${LV.map((k, i) => `<button type="button" data-l="${i}">${k}</button>`).join("")}</div><div class="tb"></div><div class="say"></div>`;
    const draw = () => {
      const s = A[cur];
      $$(".a button", el).forEach((b) => b.classList.toggle("on", b.dataset.k === cur));
      $$(".l button", el).forEach((b) => b.classList.toggle("on", +b.dataset.l === lv));
      $(".tb", el).innerHTML = `<p style="margin:0 0 6px">🎬 ${s.start}</p><table class="tl"><tr><th>🐿️ Transaction A</th><th>🦊 Transaction B</th></tr>${s.rows.map(([w, t, f]) => { const o = f ? f(lv) : null; const c = `<td class="on ${w} ${o ? o[0] : ""}">${t}${o ? `<br><b>${o[1]}</b>` : ""}</td>`; return `<tr>${w === "a" ? c + "<td></td>" : "<td></td>" + c}</tr>`; }).join("")}</table>`;
      const bad = s.bad.includes(lv);
      say($(".say", el), `${bad ? `😱 <b>It can happen</b> at ${LV[lv]}.` : `🛡️ <b>${LV[lv]}</b> prevents it.`} ${s.why}`, bad ? "bad" : "good");
    };
    el.addEventListener("click", (e) => { const b = e.target.closest(".chips button"); if (!b) return; if (b.dataset.k) cur = b.dataset.k; else lv = +b.dataset.l; draw(); });
    draw();
  };

  /* ---------- MVCC versions ---------- */
  L.mvcc = (el) => {
    let v, tx, snap;
    const reset = () => { v = [{ p: 9, a: 100, b: null }]; tx = 100; snap = null; };
    el.innerHTML = `<div class="row">${btn("upd", "✏️ Update the price", "accent")}${btn("open", "📸 Reader takes a snapshot", "teal sm")}${btn("read", "👀 Reader looks")}${btn("close", "👋 Reader leaves")}${btn("vac", "🧹 VACUUM")}${btn("reset", "↺")}</div><div class="tb"></div><div class="say"></div>`;
    const sees = (r) => snap !== null && r.a <= snap && (r.b === null || r.b > snap);
    const paint = () => { $(".tb", el).innerHTML = `<div class="sqres"><table><thead><tr><th>price</th><th>xmin (born in)</th><th>xmax (replaced in)</th><th>status</th></tr></thead><tbody>${v.map((r) => `<tr><td><b>${r.p}</b></td><td>${r.a}</td><td>${r.b ?? "–"}</td><td>${r.b === null ? "🟢 current" : sees(r) ? "👀 old, but the reader still needs it" : "⚰️ dead: vacuum may remove it"}</td></tr>`).join("")}</tbody></table></div><p class="hand">Next transaction: ${tx + 1} · Reader's snapshot: ${snap === null ? "none" : "sees everything up to " + snap}</p>`; };
    el.addEventListener("click", (e) => {
      const b = e.target.closest("[data-a]"); if (!b) return; const a = b.dataset.a, o = $(".say", el);
      if (a === "upd") { tx++; const c = v.find((r) => r.b === null); c.b = tx; v.push({ p: 5 + Math.floor(Math.random() * 15), a: tx, b: null }); say(o, `Transaction ${tx} did <b>not</b> erase the old row. It wrote a <b>new version</b> and stamped the old one “replaced in ${tx}”. Nobody had to wait.`); }
      if (a === "open") { snap = tx; say(o, `📸 The reader's world is frozen at transaction ${snap}. Update the price now and look again.`); }
      if (a === "read") { const r = v.find(sees); say(o, snap === null ? "Take a snapshot first." : `The reader sees <b>${r.p}</b>, the version that was true at moment ${snap}, however many updates happened since.`, snap === null ? "warn" : "good"); }
      if (a === "close") { snap = null; say(o, "The reader is done. Its old version isn't needed any more."); }
      if (a === "vac") { const n = v.length; v = v.filter((r) => r.b === null || sees(r)); say(o, n === v.length ? (snap !== null && v.length > 1 ? "Nothing could be removed: the open reader still needs the old version. <b>This is why long-open transactions cause bloat!</b>" : "Already tidy.") : `🧹 Swept away ${n - v.length} dead version${n - v.length > 1 ? "s" : ""}. The space can be reused.`, n === v.length ? "warn" : "good"); }
      if (a === "reset") { reset(); say(o, "One honey jar price, one version."); }
      paint();
    });
    reset(); paint(); say($(".say", el), "This is one row: the price of honey. Update it a few times, with and without a reader watching.");
  };

  /* ---------- LRU cache ---------- */
  L.lru = (el) => {
    const items = ["🍪", "🥧", "🍯", "🥜", "🍵", "🍲"]; let c, hit, miss;
    el.innerHTML = `<p class="hand" style="margin:0">Ask for a snack. The counter only has room for 3.</p><div class="chips" style="font-size:1.3rem">${items.map((i) => `<button type="button" data-i="${i}" style="font-size:1.35rem">${i}</button>`).join("")}${btn("reset", "↺")}</div><p class="hand" style="margin:0">⚡ On the counter (most recently used first)</p><div class="trk" style="font-size:1.4rem"></div><div class="say"></div><div class="kv"></div>`;
    const paint = () => { $(".trk", el).innerHTML = c.map((x, i) => `<span style="font-size:1.5rem;--c:${i === 2 ? "var(--n-red)" : "var(--n-green)"}">${x}</span>`).join("") || "<em>empty (a “cold” cache)</em>"; const t = hit + miss; $(".kv", el).innerHTML = `<div style="--c:var(--n-green)"><b>${hit}</b><span>hits (0.2 ms)</span></div><div style="--c:var(--n-red)"><b>${miss}</b><span>misses (20 ms)</span></div><div><b>${t ? Math.round((hit / t) * 100) : 0}%</b><span>hit rate</span></div><div style="--c:var(--n-blue)"><b>${t ? ((hit * 0.2 + miss * 20.2) / t).toFixed(1) : "–"}</b><span>average ms</span></div>`; };
    el.addEventListener("click", (e) => {
      const b = e.target.closest("button"); if (!b) return; const o = $(".say", el);
      if (b.dataset.a) { c = []; hit = miss = 0; paint(); say(o, "Empty counter."); return; }
      const x = b.dataset.i, i = c.indexOf(x);
      if (i >= 0) { hit++; c.splice(i, 1); c.unshift(x); say(o, `⚡ <b>Hit!</b> ${x} was on the counter. It moves to the front.`, "good"); }
      else { miss++; c.unshift(x); const out = c.length > 3 ? c.pop() : null; say(o, `🐢 <b>Miss.</b> Fetched ${x} from the cellar and kept a copy.${out ? ` No room: ${out} was used least recently, so it was <b>evicted</b>.` : ""}`, "warn"); }
      paint();
    });
    c = []; hit = miss = 0; paint(); say($(".say", el), "Try asking for the same two snacks again and again, then all six in a circle (the worst case!).");
  };

  /* ---------- shard key picker ---------- */
  L.shardkey = (el) => {
    const N = 4, rnd = (() => { let s = 7; return () => ((s = (s * 16807) % 2147483647) / 2147483647); })();
    const orders = Array.from({ length: 2000 }, (_, i) => { const u = rnd(); return { id: i, cust: u < 0.12 ? "bruno" : "c" + Math.floor(rnd() * 400), country: ["IN", "US", "BR", "FI"][rnd() < 0.62 ? 0 : 1 + Math.floor(rnd() * 3)], day: i < 600 ? 0 : i < 1100 ? 1 : i < 1600 ? 2 : 3 }; });
    const K = {
      "hash(order_id)": [(o) => hash(o.id) % N, "Perfectly even! But “show me all of Fern's orders” must now ask <b>every</b> shard (scatter-gather).", "good", "1 order: 1 shard · a customer's orders: 4 shards"],
      "hash(customer_id)": [(o) => hash(o.cust) % N, "Nicely even, and each customer's orders live <b>together</b>: one shard answers. One giant customer (Bruno, 12% of everything) still makes a warm spot. Usually the best choice for a shop.", "good", "a customer's orders: 1 shard"],
      "country": [(o) => ["IN", "US", "BR", "FI"].indexOf(o.country), "Only 4 values (<b>low cardinality</b>) and most customers are in one country: one shard melts, the others nap. And you can never grow past 4 shards.", "bad", "one country: 1 shard"],
      "order date (range)": [(o) => o.day, "Past days sit quietly, but <b>every new order today</b> goes to the last shard: a moving <b>hot spot</b>. Nice for “last week's orders”, painful for writes.", "bad", "one day: 1 shard · all new writes: 1 shard"],
      "hash(customer_id, month)": [(o) => hash(o.cust + (o.day % 2)) % N, "A compound key splits giant customers into smaller pieces (monthly buckets). Even, but a full history needs a few shards.", "good", "one month of a customer: 1 shard"],
    };
    el.innerHTML = `<p class="hand" style="margin:0">2,000 orders, 4 shards. Which shard key?</p><div class="chips">${Object.keys(K).map((k) => `<button type="button" data-k="${k}">${k}</button>`).join("")}</div><div class="pic"></div><div class="say"></div>`;
    const draw = (k) => {
      const [f, t, cls, q] = K[k], cnt = Array(N).fill(0), br = Array(N).fill(0);
      orders.forEach((o) => { const s = f(o); cnt[s]++; if (o.cust === "bruno") br[s]++; });
      $$(".chips button", el).forEach((b) => b.classList.toggle("on", b.dataset.k === k));
      $(".pic", el).innerHTML = cnt.map((c, i) => `<p class="hand" style="margin:2px 0">🗄️ Shard ${i + 1}: ${c} orders ${c > 800 ? "🔥" : c < 250 ? "😴" : ""}</p><div class="meter" style="--mc:${c > 800 ? "var(--red)" : c < 250 ? "var(--blue)" : "var(--green)"}"><i style="width:${(c / 1300) * 100}%"></i></div>`).join("") + `<p class="hand">🔎 ${q}</p>`;
      say($(".say", el), t, cls);
    };
    el.addEventListener("click", (e) => { const b = e.target.closest("[data-k]"); if (b) draw(b.dataset.k); });
    draw("country");
  };

  /* ---------- consistent hashing ring ---------- */
  L.ring = (el) => {
    let nodes, vn = 1, next;
    const keys = Array.from({ length: 60 }, (_, i) => "key" + i);
    const ang = (s) => (hash(s) / 4294967296) * 360;
    const pts = () => nodes.flatMap((n) => Array.from({ length: vn }, (_, i) => ({ n, a: ang(n + "/" + i + "x") }))).sort((a, b) => a.a - b.a);
    const own = (k, p) => { const a = ang(k); return (p.find((q) => q.a >= a) || p[0]).n; };
    const modOwn = (k) => nodes[hash(k) % nodes.length];
    const snap = () => { const p = pts(); return { r: keys.map((k) => own(k, p)), m: keys.map(modOwn) }; };
    el.innerHTML = `<div class="row">${btn("add", "➕ Add a server", "accent")}${btn("rm", "💥 Lose a server")}${btn("vn", "🪄 Virtual nodes: off")}${btn("reset", "↺")}</div><div class="cols"><svg viewBox="-125 -125 250 250" style="max-width:380px;margin:auto"></svg><div><div class="bal"></div><div class="say"></div></div></div>`;
    const C = { A: 0, B: 1, C: 2, D: 3, E: 4, F: 5, G: 6, H: 7 };
    const xy = (a, r) => [Math.cos(((a - 90) * Math.PI) / 180) * r, Math.sin(((a - 90) * Math.PI) / 180) * r];
    const paint = () => {
      const p = pts(); let s = "";
      p.forEach((q, i) => { const a0 = p[(i - 1 + p.length) % p.length].a, a1 = q.a, d = (a1 - a0 + 360) % 360 || 360; const [x0, y0] = xy(a0, 92), [x1, y1] = xy(a0 + d - 0.01, 92); s += `<path d="M${x0} ${y0} A92 92 0 ${d > 180 ? 1 : 0} 1 ${x1} ${y1}" fill="none" style="stroke:${COL[C[q.n]]}" stroke-width="17"/>`; });
      s += `<circle r="100.5" fill="none" stroke="var(--ink)" stroke-width="2"/><circle r="83.5" fill="none" stroke="var(--ink)" stroke-width="2"/>`;
      keys.forEach((k) => { const [x, y] = xy(ang(k), 72); s += `<circle cx="${x}" cy="${y}" r="3.6" style="fill:${COL[C[own(k, p)]]}" stroke="var(--ink)" stroke-width="1.2"/>`; });
      p.forEach((q) => { const [x, y] = xy(q.a, vn > 1 ? 92 : 92); s += `<circle cx="${x}" cy="${y}" r="${vn > 1 ? 6 : 13}" style="fill:${COL[C[q.n]]}" stroke="var(--ink)" stroke-width="2"/>` + (vn > 1 ? "" : `<text class="n" x="${x}" y="${y + 5.5}" text-anchor="middle" font-size="16">${q.n}</text>`); });
      s += `<text x="0" y="-4" text-anchor="middle" font-size="17">60 keys</text><text x="0" y="16" text-anchor="middle" font-size="14">walk clockwise ↻</text>`;
      $("svg", el).innerHTML = s;
      const cnt = {}; nodes.forEach((n) => (cnt[n] = 0)); keys.forEach((k) => cnt[own(k, p)]++);
      $(".bal", el).innerHTML = nodes.map((n) => `<div style="display:flex;gap:8px;align-items:center"><b class="hand">${n}</b><div class="meter" style="flex:1;margin:3px 0;--mc:${COL[C[n]]}"><i style="width:${(cnt[n] / 60) * 100 * 1.6}%"></i></div><span class="hand">${cnt[n]}</span></div>`).join("");
    };
    const moved = (a, b) => a.filter((x, i) => x !== b[i]).length;
    const change = (f, txt) => { const a = snap(); f(); const b = snap(); paint(); say($(".say", el), `${txt} With the ring, only <b>${moved(a.r, b.r)} of 60</b> keys moved. With plain <code>hash % servers</code>, <b>${moved(a.m, b.m)} of 60</b> would have moved!`, "good"); };
    const reset = () => { nodes = ["A", "B", "C"]; next = 3; vn = 1; $("[data-a=vn]", el).textContent = "🪄 Virtual nodes: off"; };
    el.addEventListener("click", (e) => {
      const b = e.target.closest("[data-a]"); if (!b) return; const o = $(".say", el);
      if (b.dataset.a === "add") { const free = "ABCDEFGH".split("").find((n) => !nodes.includes(n)); if (!free) return say(o, "Eight servers is plenty for this little ring.", "warn"); change(() => nodes.push(free), `Server <b>${free}</b> joined and took over only the arc just before it.`); }
      if (b.dataset.a === "rm") { if (nodes.length < 2) return say(o, "That's the last one! Somebody has to keep the keys.", "warn"); const gone = nodes[nodes.length - 1]; change(() => nodes.pop(), `Server <b>${gone}</b> is gone; ${vn > 1 ? "its little arcs are shared by everyone left" : "its clockwise neighbour inherits everything"}.`); }
      if (b.dataset.a === "vn") { vn = vn > 1 ? 1 : 16; b.textContent = `🪄 Virtual nodes: ${vn > 1 ? "16 each" : "off"}`; paint(); say(o, vn > 1 ? "Each server now stands at <b>16 spots</b> on the ring, so the arcs average out and the load is much more even." : "One spot per server: simple, but the arcs can be very unequal."); }
      if (b.dataset.a === "reset") { reset(); paint(); say(o, "Three servers on a clock face. Each key walks clockwise to the first server it meets."); }
    });
    reset(); paint(); say($(".say", el), "Three servers on a clock face. Each key walks clockwise to the first server it meets. Add a server and count the moves.");
  };

  /* ---------- quorum ---------- */
  L.quorum = (el) => {
    el.innerHTML = `<div class="cols c3"><div><label>Copies N = <b class="vn"></b></label><input type="range" class="n" min="1" max="5" value="3"></div><div><label>Write waits for W = <b class="vw"></b></label><input type="range" class="w" min="1" max="5" value="2"></div><div><label>Read asks R = <b class="vr"></b></label><input type="range" class="r" min="1" max="5" value="2"></div></div><div class="pic"></div><div class="say"></div>`;
    const draw = () => {
      const n = +$(".n", el).value; let w = Math.min(n, +$(".w", el).value), r = Math.min(n, +$(".r", el).value);
      $(".w", el).value = w; $(".r", el).value = r;
      $(".vn", el).textContent = n; $(".vw", el).textContent = w; $(".vr", el).textContent = r;
      const x = (i) => 200 + (i - (n - 1) / 2) * 76;
      $(".pic", el).innerHTML = `<svg viewBox="0 0 400 168" style="max-width:560px;margin:auto">${Array.from({ length: n }, (_, i) => { const W = i < w, R = i >= n - r; return `<rect x="${x(i) - 28}" y="52" width="56" height="62" rx="12" style="fill:${W && R ? "var(--n-green)" : W ? "var(--n-orange)" : R ? "var(--n-blue)" : "var(--card)"}" stroke="var(--ink)" stroke-width="2.5"/><text ${W || R ? 'class="n"' : ""} x="${x(i)}" y="80" text-anchor="middle" font-size="20">🗄️</text><text ${W || R ? 'class="n"' : ""} x="${x(i)}" y="104" text-anchor="middle" font-size="15">${W ? "new ✨" : "old"}</text>${W ? `<text x="${x(i)}" y="40" text-anchor="middle" font-size="16">✍️ W</text>` : ""}${R ? `<text x="${x(i)}" y="136" text-anchor="middle" font-size="16">👀 R</text>` : ""}`; }).join("")}<text x="200" y="160" text-anchor="middle" font-size="15">worst case: the reader asks the replicas the writer didn't wait for</text></svg>`;
      const strong = w + r > n;
      say($(".say", el), `<b>R + W = ${r + w} ${strong ? ">" : "≤"} N = ${n}.</b> ${strong ? "The two groups always overlap in at least one 🟩 replica, so a read <b>always meets the newest write</b>." : "The reader may ask only replicas that haven't heard the news: <b>stale reads</b> are possible (eventual consistency)."} Writes survive <b>${n - w}</b> dead replica${n - w === 1 ? "" : "s"}, reads survive <b>${n - r}</b>.`, strong ? "good" : "warn");
    };
    $$("input", el).forEach((i) => i.addEventListener("input", draw)); draw();
  };

  /* ---------- MongoDB find() ---------- */
  L.find = (el) => {
    const docs = [
      { _id: 1, name: "acorn cookie", price: 3, kind: "sweet", tags: ["crunchy", "kids"], stock: { shop: 20, cellar: 100 } },
      { _id: 2, name: "berry pie", price: 7, kind: "sweet", tags: ["fruity"], stock: { shop: 5, cellar: 10 }, slices: 8 },
      { _id: 3, name: "mushroom soup", price: 5, kind: "savoury", tags: ["warm"], stock: { shop: 30, cellar: 0 } },
      { _id: 4, name: "honey jar", price: 9, kind: "sweet", tags: ["sticky", "kids"], stock: { shop: 2, cellar: 6 }, bees: "Meadow Hill" },
      { _id: 5, name: "pine tea", price: 2, kind: "drink", tags: ["warm", "kids"], stock: { shop: 50, cellar: 150 } },
    ];
    const Q = [["all", "{}"], ["equals", '{ kind: "sweet" }'], ["$lt", "{ price: { $lt: 6 } }"], ["in an array", '{ tags: "kids" }'], ["nested field", '{ "stock.shop": { $lte: 5 } }'], ["$exists", "{ slices: { $exists: true } }"], ["$or", '{ $or: [ { price: { $gt: 8 } }, { kind: "drink" } ] }'], ["$in + AND", '{ kind: { $in: ["sweet", "drink"] }, tags: "kids" }']];
    const get = (d, p) => p.split(".").reduce((a, k) => (a == null ? undefined : a[k]), d);
    const ops = { $gt: (a, b) => a > b, $gte: (a, b) => a >= b, $lt: (a, b) => a < b, $lte: (a, b) => a <= b, $ne: (a, b) => !eq(a, b), $eq: (a, b) => eq(a, b), $in: (a, b) => b.some((x) => eq(a, x)), $nin: (a, b) => !b.some((x) => eq(a, x)), $exists: (a, b) => (a !== undefined) === b };
    const eq = (a, b) => (Array.isArray(a) && !Array.isArray(b) ? a.includes(b) : JSON.stringify(a) === JSON.stringify(b));
    const match = (d, q) => Object.entries(q).every(([k, c]) => {
      if (k === "$or") return c.some((x) => match(d, x));
      if (k === "$and") return c.every((x) => match(d, x));
      if (k[0] === "$") throw new Error(`I don't know ${k}`);
      const v = get(d, k);
      if (c && typeof c === "object" && !Array.isArray(c) && Object.keys(c).some((o) => o[0] === "$")) return Object.entries(c).every(([o, x]) => { if (!ops[o]) throw new Error(`I don't know ${o}. Try $gt, $lt, $in, $ne, $exists…`); return ops[o](v, x); });
      return eq(v, c);
    });
    // a relaxed JSON reader: quotes keys and $operators, then JSON.parse (nothing is ever executed)
    const read = (t) => JSON.parse(t.replace(/'/g, '"').replace(/([{,]\s*)([$A-Za-z_][\w.$]*)\s*:/g, '$1"$2":').replace(/,\s*([}\]])/g, "$1"));
    el.innerHTML = `<div class="chips">${Q.map((q, i) => `<button type="button" data-i="${i}">${q[0]}</button>`).join("")}</div><label>db.snacks.find( … )</label><textarea class="sq" style="min-height:58px" spellcheck="false" autocapitalize="off"></textarea><div class="row">${btn("run", "▶ Find", "accent")}</div><div class="say"></div><div class="res"></div>`;
    const ta = $("textarea", el), o = $(".say", el), res = $(".res", el);
    const run = () => { try { const q = read(ta.value || "{}"), r = docs.filter((d) => match(d, q)); say(o, `🍃 ${r.length} of ${docs.length} documents match.`, r.length ? "good" : "warn"); res.innerHTML = r.map((d) => `<div class="mono">${DB.hl(JSON.stringify(d).replace(/,"/g, ', "').replace(/":/g, '": '), "json")}</div>`).join(""); } catch (e) { res.innerHTML = ""; say(o, "🙈 I couldn't read that filter: " + esc(e.message), "bad"); } };
    el.addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b) return; if (b.dataset.i) { ta.value = Q[b.dataset.i][1]; $$(".chips button", el).forEach((x) => x.classList.toggle("on", x === b)); } run(); });
    ta.value = Q[0][1]; run();
  };

  /* ---------- Aerospike index memory ---------- */
  L.ram = (el) => {
    el.innerHTML = `<div class="cols"><div><label>Records: <b class="a"></b></label><input class="r" type="range" min="6" max="11" step="0.1" value="9"><label>Average record size: <b class="b"></b></label><input class="s" type="range" min="6" max="14" step="1" value="10"><label>Copies (replication factor): <b class="c"></b></label><input class="f" type="range" min="1" max="3" value="2"></div><div class="kv"></div></div><div class="say"></div>`;
    const fmt = (b) => { const u = ["B", "KB", "MB", "GB", "TB", "PB"]; let i = 0; while (b >= 1024 && i < 5) { b /= 1024; i++; } return (b >= 100 ? Math.round(b) : b.toFixed(1)) + " " + u[i]; };
    const draw = () => {
      const n = 10 ** +$(".r", el).value, s = 2 ** +$(".s", el).value, f = +$(".f", el).value;
      $(".a", el).textContent = n >= 1e9 ? (n / 1e9).toFixed(1) + " billion" : (n / 1e6).toFixed(n < 1e7 ? 1 : 0) + " million"; $(".b", el).textContent = fmt(s); $(".c", el).textContent = f;
      const idx = n * 64 * f, data = n * s * f;
      $(".kv", el).innerHTML = `<div style="--c:var(--n-pink)"><b>${fmt(idx)}</b><span>primary index in RAM (64 B each)</span></div><div style="--c:var(--n-blue)"><b>${fmt(data)}</b><span>data on SSD</span></div><div style="--c:var(--n-red)"><b>${fmt(idx + data)}</b><span>RAM if everything lived in memory</span></div>`;
      say($(".say", el), s <= 128 ? "Tiny records: the 64-byte index entry is nearly as big as the data itself! Group small things into one bigger record (with a map or list bin), or keep the index on flash." : `Hybrid memory needs about <b>${Math.max(1, Math.round((idx + data) / idx))}× less RAM</b> than an all-in-memory store, and every read is still: one index look-up in RAM + one SSD read.`, s <= 128 ? "warn" : "good");
    };
    $$("input", el).forEach((i) => i.addEventListener("input", draw)); draw();
  };

  /* ---------- how big will it get? ---------- */
  L.sizing = (el) => {
    const steps = [1e3, 3e3, 1e4, 3e4, 1e5, 3e5, 1e6, 3e6, 1e7, 3e7, 1e8, 3e8], row = [50, 100, 200, 500, 1000, 2000, 5000, 10000, 50000], mon = [1, 3, 6, 12, 24, 36, 60, 120];
    const S = [["u", "People using it every day", 0, 11, 6], ["a", "Things each one saves per day", 1, 50, 5], ["q", "Questions asked per thing saved", 1, 100, 10], ["r", "Size of one row", 0, 8, 2], ["m", "Keep it for", 0, 7, 4], ["i", "Indexes on the table", 0, 8, 2], ["c", "Copies (replicas)", 1, 5, 3]];
    const P = [["🏪 Village shop", { u: 0, a: 3, q: 20, r: 2, m: 6, i: 3, c: 2 }], ["🛒 National shop", { u: 6, a: 3, q: 20, r: 2, m: 6, i: 3, c: 3 }], ["💬 Chat app", { u: 9, a: 40, q: 4, r: 2, m: 5, i: 1, c: 3 }], ["🌡️ Sensors", { u: 7, a: 50, q: 1, r: 0, m: 3, i: 1, c: 3 }]];
    el.innerHTML = `<div class="chips">${P.map((p, i) => `<button type="button" data-p="${i}">${p[0]}</button>`).join("")}</div><div class="cols"><div>${S.map(([k, t, a, b, v]) => `<label>${t}: <b data-o="${k}"></b><input type="range" data-k="${k}" min="${a}" max="${b}" value="${v}" aria-label="${t}"></label>`).join("")}</div><div><div class="kv"></div><div class="bars in"></div></div></div><div class="say" aria-live="polite"></div>`;
    const big = (n) => (n >= 1e12 ? +(n / 1e12).toFixed(1) + " trillion" : n >= 1e9 ? +(n / 1e9).toFixed(1) + " billion" : n >= 1e6 ? +(n / 1e6).toFixed(1) + " million" : Math.round(n).toLocaleString("en-US"));
    const per = (n) => (n < 1 ? "less than 1" : n < 10 ? n.toFixed(1) : big(+n.toPrecision(2)));
    const size = (b) => { const u = ["B", "KB", "MB", "GB", "TB", "PB", "EB"]; let i = 0; while (b >= 1000 && i < 6) { b /= 1000; i++; } return (b >= 10 ? Math.round(b) : b.toFixed(1)) + " " + u[i]; };
    const draw = () => {
      const v = {}; $$("[data-k]", el).forEach((x) => (v[x.dataset.k] = +x.value));
      const users = steps[v.u], bytes = row[v.r], months = mon[v.m], out = { u: big(users), a: v.a, q: v.q, r: size(bytes), m: months < 12 ? months + (months === 1 ? " month" : " months") : months / 12 + (months === 12 ? " year" : " years"), i: v.i, c: v.c };
      $$("[data-o]", el).forEach((x) => (x.textContent = out[x.dataset.o]));
      const day = users * v.a, w = (day / 86400) * 5, r = w * v.q, rows = day * 30.4 * months, data = rows * (bytes + 28), idx = rows * v.i * 22, one = (data + idx) / 0.7, all = one * v.c;
      $(".kv", el).innerHTML = [["pink", per(w), "writes per second at the busy hour"], ["blue", per(r), "reads per second at the busy hour"], ["yellow", big(rows), "rows in the end"], ["orange", size(one), "disk per copy, 30% kept free"], ["purple", size(all), `disk in total (${v.c} ${v.c === 1 ? "copy" : "copies"})`]].map(([c, b, t]) => `<div style="--c:var(--n-${c})"><b>${b}</b><span>${t}</span></div>`).join("");
      const tot = one || 1, bar = (l, x, c) => `<div class="row"><b>${l}</b><div class="track"><div class="fill" style="--w:${Math.max(2, (x / tot) * 100)}%;background:${c}"></div></div></div>`;
      $(".bars", el).innerHTML = bar("Your facts", rows * bytes, "var(--orange)") + bar("Packaging", rows * 28, "var(--red)") + bar("Indexes", idx, "var(--blue)") + bar("Free space", one * 0.3, "var(--green)");
      const note = v.c === 1 ? " ⚠️ But only one copy: one broken disk and it's all gone." : "";
      if (one < 3e11 && w < 3000 && r < 2e4) say($(".say", el), `😌 <b>One ordinary server</b> does this with a smile. Postgres, good indexes, backups, done.${note}`, v.c === 1 ? "warn" : "good");
      else if (one < 1e13 && w < 2e4 && r < 2e5) say($(".say", el), `💪 <b>One strong server</b> is still possible. Partition by month, put a cache or replicas in front for the reads, and move old data out.${note}`, "warn");
      else say($(".say", el), `🌍 Now you're really big. <b>Split the data over many machines</b>: a sharded or distributed database, with a well-chosen key. First ask: do we need to keep everything that long?${note}`, "bad");
    };
    el.addEventListener("input", draw);
    el.addEventListener("click", (e) => { const b = e.target.closest("[data-p]"); if (!b) return; Object.entries(P[b.dataset.p][1]).forEach(([k, x]) => ($(`[data-k=${k}]`, el).value = x)); $$("[data-p]", el).forEach((x) => x.classList.toggle("on", x === b)); draw(); });
    draw();
  };

  /* ---------- Scylla: partition key ---------- */
  L.pkey = (el) => {
    const rows = []; ["tent", "river", "cave"].forEach((s, si) => ["Mon", "Tue"].forEach((d, di) => [9, 12].forEach((h) => rows.push({ s, d, h, t: 10 + si * 4 + di * 2 + (h - 9) }))));
    const K = {
      "PRIMARY KEY (sensor, ts)": { p: (r) => r.s, f: "WHERE sensor = 'tent' ORDER BY ts DESC LIMIT 1", q: "One partition per sensor, sorted by time. “Latest reading of the tent” = one node, one tiny read. ⚠️ But a partition that grows <b>forever</b> becomes huge.", c: "warn" },
      "PRIMARY KEY ((sensor, day), ts)": { p: (r) => r.s + " · " + r.d, f: "WHERE sensor = 'tent' AND day = 'Mon'", q: "⭐ The classic: a <b>time bucket</b> in the partition key. Partitions stay small, sorted inside, spread over all nodes.", c: "good" },
      "PRIMARY KEY (day, ts, sensor)": { p: (r) => r.d, f: "WHERE day = 'Mon'", q: "🔥 Every sensor writes to <b>today's</b> partition: one node (in fact one CPU core and its replicas) takes all the heat.", c: "bad" },
      "PRIMARY KEY (reading_id)": { p: (r) => "#" + (rows.indexOf(r) + 1), f: "WHERE sensor = 'tent'  -- ❌ needs ALLOW FILTERING", q: "Spread out perfectly, but nothing is together. “Readings of the tent” would have to search <b>every partition on every node</b>.", c: "bad" },
    };
    el.innerHTML = `<div class="chips">${Object.keys(K).map((k) => `<button type="button" data-k="${k}" style="font-family:var(--f-code);font-size:.82rem">${k}</button>`).join("")}</div><div class="mono q"></div><div class="cols c3"></div><div class="say"></div>`;
    const draw = (k) => {
      const d = K[k], parts = {}; rows.forEach((r) => (parts[d.p(r)] = parts[d.p(r)] || []).push(r));
      const nodes = [{}, {}, {}]; Object.keys(parts).forEach((p, i) => (nodes[Object.keys(parts).length <= 3 ? i % 3 : hash(p + "q") % 3][p] = parts[p]));
      $$(".chips button", el).forEach((b) => b.classList.toggle("on", b.dataset.k === k));
      $(".q", el).innerHTML = "SELECT * FROM readings " + esc(d.f);
      $(".cols", el).innerHTML = nodes.map((n, i) => `<div><p class="hand" style="margin:0">🐙 Node ${i + 1}</p>${Object.keys(n).map((p) => `<div class="trk" style="border-style:solid"><b class="hand" style="width:100%">🔑 ${p}</b>${n[p].map((r) => `<span style="--c:${{ tent: "var(--n-orange)", river: "var(--n-blue)", cave: "var(--n-purple)" }[r.s]}">${r.s} ${r.d} ${r.h}h ${r.t}°</span>`).join("")}</div>`).join("") || '<div class="trk"><em>idle 😴</em></div>'}</div>`).join("");
      say($(".say", el), d.q, d.c);
    };
    el.addEventListener("click", (e) => { const b = e.target.closest("[data-k]"); if (b) draw(b.dataset.k); });
    draw("PRIMARY KEY ((sensor, day), ts)");
  };

  /* ---------- database chooser ---------- */
  L.chooser = (el) => {
    const T = {
      start: ["What are you mostly storing?", [["🧾 Orders, users, money: things that relate", "rel"], ["📦 Self-contained documents with changing shapes", "doc"], ["🔑 Look up by key, must be lightning fast", "kv"], ["🌊 A flood of events, readings, messages", "ts"], ["🕸️ Connections are the point (friends of friends)", "=graph"], ["🔤 Text to search, or “find similar”", "search"], ["📊 Reports over billions of rows", "=olap"]]],
      rel: ["How big and how spread out?", [["🏠 Fits on one big server (most apps!)", "=pg"], ["📱 Inside a phone app, gadget or single program", "=sqlite"], ["🌍 Must accept writes in many regions, strictly consistent", "=newsql"]]],
      doc: ["Do you also need joins and strict rules between things?", [["Yes, quite a lot", "=pgj"], ["No: each document is read and written as a whole", "=mongo"]]],
      kv: ["How much data, and must it survive a power cut?", [["🧠 Fits in RAM, losing a second is OK (cache, sessions)", "=redis"], ["💽 Billions of keys, must be durable, under a millisecond", "=aero"], ["☁️ I don't want to run servers at all", "=dynamo"]]],
      ts: ["What do you do with the flood?", [["✍️ Write non-stop, read back by key + time, at any scale", "=scylla"], ["📈 Charts and averages over time, medium size", "=tsdb"], ["📊 Slice and dice billions of events", "=olap"]]],
      search: ["What kind of search?", [["🔤 Words, typos, filters, ranking", "=elastic"], ["🧲 Meaning: similar pictures or texts, RAG", "=vector"], ["🙂 A simple search box in my app", "=pgs"]]],
    };
    const R = {
      pg: ["🐘 PostgreSQL", "Rich SQL, rock-solid transactions, JSON, search and hundreds of extensions. The default answer.", "postgres"], sqlite: ["🪶 SQLite", "A whole SQL database in one file, no server. Already in your phone.", "classics"],
      newsql: ["🌍 Distributed SQL", "Spanner, CockroachDB, YugabyteDB or TiDB: SQL + transactions across machines. You pay with some latency.", "distributed"], pgj: ["🐘 PostgreSQL + JSONB", "Keep the solid parts in columns and the wobbly parts in a JSONB column.", "postgres"],
      mongo: ["🍃 MongoDB", "Documents map straight to your objects; sharding is built in.", "mongodb"], redis: ["🟥 Redis / Valkey", "In-memory structures: strings, hashes, sorted sets, streams.", "caching"], aero: ["🚀 Aerospike", "Index in RAM, data on SSD: huge key-value sets at sub-millisecond speed.", "aerospike"],
      dynamo: ["☁️ DynamoDB", "Serverless key-value/document. Design your keys around your queries.", "classics"], scylla: ["🐙 ScyllaDB (or Cassandra)", "Writes forever, scales by adding nodes. Model one table per query.", "scylladb"], tsdb: ["📈 TimescaleDB / InfluxDB", "Time buckets, compression and downsampling built in.", "special"],
      olap: ["📊 A column store", "ClickHouse, BigQuery, Snowflake, or DuckDB on your laptop. Feed it from your main database.", "analytics"], graph: ["🕸️ A graph database", "Neo4j or friends. (For 1-2 hops, plain SQL joins are fine.)", "special"], elastic: ["🔤 Elasticsearch / OpenSearch", "Inverted indexes with ranking. Keep the truth elsewhere and sync it.", "special"],
      vector: ["🧲 Vector search", "Start with pgvector or the vector search in your current database; go dedicated (Qdrant, Milvus…) when huge.", "special"], pgs: ["🐘 PostgreSQL full-text", "<code>tsvector</code> + GIN (and <code>pg_trgm</code> for typos) is plenty. One system less to run.", "index-types"],
    };
    const go = (k) => {
      if (k[0] === "=") { const [n, t, c] = R[k.slice(1)]; el.innerHTML = `<div class="say good"><b style="font:700 1.8rem var(--f-head)">${n}</b><br>${t}</div><div class="row"><a class="btn accent" href="#/${c}">Read that chapter →</a>${btn("start", "↺ Start again")}</div>`; return; }
      const [q, o] = T[k]; el.innerHTML = `<p style="font:700 1.7rem var(--f-head);margin:0 0 8px">${q}</p><div style="display:grid;gap:8px">${o.map(([l, t]) => `<button type="button" class="btn ghost" data-a="${t}" style="text-align:left">${l}</button>`).join("")}${k === "start" ? "" : btn("start", "↩ Back to the start")}</div>`;
    };
    el.addEventListener("click", (e) => { const b = e.target.closest("[data-a]"); if (b) go(b.dataset.a); });
    go("start");
  };

  /* ---------- roles ---------- */
  L.roles = (el) => {
    const R = { "🛒 shop_app": { animals: "SIU", snacks: "S", orders: "SI", payroll: "" }, "📊 analyst": { animals: "S", snacks: "S", orders: "S", payroll: "" }, "💰 accountant": { animals: "", snacks: "", orders: "S", payroll: "SU" }, "👑 superuser": { animals: "SIUD", snacks: "SIUD", orders: "SIUD", payroll: "SIUD" } };
    const A = { S: "SELECT", I: "INSERT", U: "UPDATE", D: "DELETE" }; let role = "🛒 shop_app";
    el.innerHTML = `<p class="hand" style="margin:0">Mags stole the password of…</p><div class="chips">${Object.keys(R).map((r) => `<button type="button" data-r="${r}">${r}</button>`).join("")}</div><p class="hand" style="margin:0">…and tries everything. Tap a cell:</p><div class="tb"></div><div class="say"></div>`;
    const paint = () => { $$(".chips button", el).forEach((b) => b.classList.toggle("on", b.dataset.r === role)); $(".tb", el).innerHTML = `<div class="sqres"><table><thead><tr><th>table</th>${Object.values(A).map((a) => `<th>${a}</th>`).join("")}</tr></thead><tbody>${Object.keys(R[role]).map((t) => `<tr><td><b>${t}</b></td>${Object.keys(A).map((a) => `<td><button type="button" class="btn sm ghost" data-t="${t}" data-p="${a}">${R[role][t].includes(a) ? "✅" : "🚫"}</button></td>`).join("")}</tr>`).join("")}</tbody></table></div>`; const n = Object.values(R[role]).join("").length; say($(".say", el), `<b>Blast radius: ${n} of 16</b> doors open. ${n > 12 ? "This is why apps must never log in as superuser." : "Least privilege: give each role only what its job needs."}`, n > 12 ? "bad" : "good"); };
    el.addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b) return; if (b.dataset.r) { role = b.dataset.r; paint(); return; } const ok = R[role][b.dataset.t].includes(b.dataset.p); say($(".say", el), ok ? `😬 Allowed: <code>${A[b.dataset.p]}</code> on <code>${b.dataset.t}</code>.` : `🛑 <code>ERROR: permission denied for table ${b.dataset.t}</code>. The thief is stuck, even with a valid password.`, ok ? "warn" : "good"); });
    paint();
  };

  /* ---------- SQL injection toy ---------- */
  L.inject = (el) => {
    const P = [["🙂 Normal", "berry pie"], ["🍀 O'Malley's", "O'Malley's mix"], ["🐦‍⬛ Mags's trick", "x' OR '1'='1"]]; let safe = false;
    el.innerHTML = `<div class="chips">${P.map((p, i) => `<button type="button" data-i="${i}">${p[0]}</button>`).join("")}</div><label>Search the toy shop for a snack</label><input type="text" maxlength="60" autocapitalize="off" spellcheck="false"><div class="row"><label style="margin:0"><input type="checkbox"> 🛡️ Use a parameter (the safe way)</label></div><p class="hand" style="margin:0">What the database receives:</p><div class="mono"></div><div class="say"></div><div class="res"></div>`;
    const inp = $("input[type=text]", el), ck = $("input[type=checkbox]", el);
    const go = () => {
      const v = inp.value, db = MiniSQL.create(), o = $(".say", el), res = $(".res", el); safe = ck.checked;
      const q = (x) => `SELECT name, price FROM snacks WHERE name = '${x}'`;
      $(".mono", el).innerHTML = safe ? `<span class="b">query:</span> SELECT name, price FROM snacks WHERE name = <b>$1</b>\n<span class="b">$1 =</span>    <b>${esc(JSON.stringify(v))}</b>   ← just a value, sent separately` : `SELECT name, price FROM snacks WHERE name = '<span class="r">${esc(v)}</span>'`;
      try { const r = db.run(q(safe ? v.replace(/'/g, "''") : v)); const last = r.find((x) => x.cols) || { cols: [], rows: [] }; res.innerHTML = last.cols.length ? resTable(last) : ""; const leak = !safe && /'/.test(v) && last.rows.length > 1; say(o, leak ? "😱 The visitor's text <b>became part of the question</b>. “Is the name x, <b>or is 1 = 1</b>?” is true for every row, so everything came out." : safe && /'/.test(v) ? "🛡️ The database looked for a snack literally called that. None exists. The trick is just a funny name now." : `${last.rows.length} row${last.rows.length === 1 ? "" : "s"}. ${/'/.test(v) ? "" : "An honest search works either way."}`, leak ? "bad" : "good"); }
      catch (e) { res.innerHTML = ""; say(o, `💥 Even an innocent apostrophe breaks glued-together SQL: ${esc(e.message)}. Turn on the shield!`, "bad"); }
    };
    el.addEventListener("click", (e) => { const b = e.target.closest("[data-i]"); if (b) { inp.value = P[b.dataset.i][1]; go(); } });
    inp.addEventListener("input", go); ck.addEventListener("change", go);
    inp.value = P[0][1]; go();
  };

  /* ---------- offset vs keyset paging ---------- */
  L.paging = (el) => {
    el.innerHTML = `<label>Jump to page <b class="n"></b> (20 rows per page)</label><input type="range" min="0" max="50" value="10"><div class="cols"><div><p class="hand" style="margin:0">🐢 OFFSET</p><div class="mono a"></div><div class="meter" style="--mc:var(--red)"><i class="ia"></i></div><p class="ta"></p></div><div><p class="hand" style="margin:0">🐿️ Keyset (“after the last one I saw”)</p><div class="mono b"></div><div class="meter" style="--mc:var(--green)"><i class="ib"></i></div><p class="tb2"></p></div></div>`;
    const r = $("input", el);
    const draw = () => { const p = Math.max(1, Math.round(10 ** (+r.value / 10))), off = (p - 1) * 20; $(".n", el).textContent = p.toLocaleString("en"); $(".a", el).textContent = `SELECT … ORDER BY id\nLIMIT 20 OFFSET ${off}`; $(".b", el).textContent = `SELECT … WHERE id > ${off}\nORDER BY id LIMIT 20`; $(".ia", el).style.width = Math.min(100, 2 + (Math.log10(off + 20) / 6.4) * 100 * (off ? 1 : 0.1)) + "%"; $(".ib", el).style.width = "3%"; $(".ta", el).innerHTML = `Reads <b>${(off + 20).toLocaleString("en")}</b> rows, throws away ${off.toLocaleString("en")}.`; $(".tb2", el).innerHTML = `Reads <b>20</b> rows. Always. Nothing skipped or doubled when new rows arrive.`; };
    r.addEventListener("input", draw); draw();
  };

  /* ---------- RPO / RTO ---------- */
  L.rpo = (el) => {
    const P = { "📅 Nightly dump": [24 * 60, 240, "Cheap and simple. Fine for a hobby, scary for a shop.", "bad"], "📅 Hourly snapshot": [60, 60, "Better. You still lose up to an hour of orders.", "warn"], "📜 Base backup + WAL archive (PITR)": [1, 90, "Rewind to <b>any second</b>, even to just before the bad DELETE. The gold standard for backups.", "good"], "👯 Async replica + PITR": [0.1, 1, "A standby takes over in about a minute; PITR covers human mistakes.", "good"], "👯 Sync replica + PITR": [0, 0.5, "No committed order is lost when one machine dies. Each write waits for a second copy.", "good"], "👯 Only a replica": [0, 0.5, "Looks great… until someone runs <code>DROP TABLE</code>. The replica obediently drops it too. <b>A replica is not a backup!</b>", "bad"] };
    const f = (m) => (m === 0 ? "0" : m < 1 ? Math.round(m * 60) + " s" : m < 60 ? Math.round(m) + " min" : Math.round(m / 60) + " h");
    el.innerHTML = `<div class="chips">${Object.keys(P).map((k) => `<button type="button" data-k="${k}">${k}</button>`).join("")}</div><div class="pic"></div><div class="say"></div>`;
    const draw = (k) => { const [a, b, t, c] = P[k]; const w = (m) => 8 + Math.min(142, Math.log10(1 + m * 10) * 34); $$(".chips button", el).forEach((x) => x.classList.toggle("on", x.dataset.k === k)); $(".pic", el).innerHTML = `<svg viewBox="0 0 400 130" style="max-width:640px;margin:auto"><line x1="10" y1="70" x2="390" y2="70" stroke="var(--ink)" stroke-width="3"/><rect x="${200 - w(a)}" y="52" width="${w(a)}" height="36" rx="6" style="fill:var(--n-red)" stroke="var(--ink)" stroke-width="2"/><rect x="200" y="52" width="${w(b)}" height="36" rx="6" style="fill:var(--n-blue)" stroke="var(--ink)" stroke-width="2"/><text x="200" y="40" text-anchor="middle" font-size="24">💥</text><text x="${200 - w(a) / 2}" y="112" text-anchor="middle" font-size="15">data lost (RPO): ${f(a)}</text><text x="${Math.max(290, 200 + w(b) / 2)}" y="128" text-anchor="middle" font-size="15">shop closed (RTO): ${f(b)}</text></svg>`; say($(".say", el), t, c); };
    el.addEventListener("click", (e) => { const b = e.target.closest("[data-k]"); if (b) draw(b.dataset.k); });
    draw(Object.keys(P)[0]);
  };
})();
