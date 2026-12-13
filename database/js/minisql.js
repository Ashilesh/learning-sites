/* =========================================================
   MiniSQL: a tiny, real SQL engine for the playground (about a school-desk-sized Postgres).
   const db = MiniSQL.create(); db.run("SELECT ...; INSERT ...") -> [{cols, rows, msg}] (throws Error)
   Supports: SELECT [DISTINCT] (expressions, aliases, aggregates, window row_number/rank/sum/avg/count),
   FROM with INNER/LEFT/RIGHT/FULL/CROSS JOIN and subqueries, WHERE, GROUP BY, HAVING, ORDER BY, LIMIT/OFFSET,
   WITH (CTE), UNION [ALL], INTERSECT, EXCEPT, IN/EXISTS/scalar subqueries (correlated too), CASE, LIKE/ILIKE, BETWEEN, IS NULL,
   INSERT, UPDATE, DELETE, CREATE TABLE, DROP TABLE, BEGIN/COMMIT/ROLLBACK.
   Works in Node too (for tests).
   ========================================================= */
(function (root) {
  const KW = new Set("select distinct from where group by having order limit offset as on and or not in is null like ilike between exists case when then else end join inner left right full outer cross union all asc desc insert into values update set delete create table drop if with over partition begin commit rollback true false primary key references unique default check nulls first last recursive returning intersect except".split(" "));
  const AGG = new Set(["count", "sum", "avg", "min", "max", "string_agg"]);
  const WINF = new Set(["row_number", "rank", "dense_rank", "lag", "lead"]);

  function lex(src) {
    const out = [];
    const re = /\s+|--[^\n]*|('(?:[^']|'')*')|("[^"]+")|(\d+(?:\.\d+)?)|([A-Za-z_]\w*)|(<>|!=|<=|>=|\|\||::|[-+*\/%=<>(),.;])|(.)/g;
    let m;
    while ((m = re.exec(src))) {
      if (m[1]) out.push({ t: "str", v: m[1].slice(1, -1).replace(/''/g, "'") });
      else if (m[2]) out.push({ t: "id", v: m[2].slice(1, -1) });
      else if (m[3]) out.push({ t: "num", v: +m[3] });
      else if (m[4]) { const l = m[4].toLowerCase(); out.push(KW.has(l) ? { t: "kw", v: l } : { t: "id", v: l }); }
      else if (m[5]) out.push({ t: "op", v: m[5] });
      else if (m[6]) throw new Error(m[6] === "'" ? "a text starts with ' but never ends: did you forget the closing quote?" : `I don't understand the character “${m[6]}”`);
    }
    return out;
  }

  function parse(toks) {
    let i = 0;
    const pk = (k = 0) => toks[i + k] || { t: "end", v: "the end" };
    const is = (v, k = 0) => { const p = pk(k); return (p.t === "kw" || p.t === "op") && p.v === v; };
    const eat = (v) => (is(v) ? (i++, true) : false);
    const need = (v) => { if (!eat(v)) throw new Error(`expected ${v.toUpperCase()} but found “${pk().v}”`); };
    const ident = () => { const p = pk(); if (p.t !== "id") throw new Error(`expected a name but found “${p.v}”`); i++; return p.v; };

    function expr() { return or(); }
    function or() { let a = and(); while (eat("or")) a = { k: "bin", op: "or", a, b: and() }; return a; }
    function and() { let a = not(); while (eat("and")) a = { k: "bin", op: "and", a, b: not() }; return a; }
    function not() { return eat("not") ? { k: "not", a: not() } : cmp(); }
    function cmp() {
      const a = add();
      for (const op of ["=", "<>", "!=", "<=", ">=", "<", ">"]) if (eat(op)) return { k: "bin", op: op === "!=" ? "<>" : op, a, b: add() };
      if (eat("is")) { const n = eat("not"); need("null"); return { k: "isnull", a, n }; }
      const n = is("not") && (is("in", 1) || is("like", 1) || is("ilike", 1) || is("between", 1)) ? (i++, true) : false;
      if (eat("in")) {
        need("(");
        if (is("select") || is("with")) { const q = select(); need(")"); return { k: "inq", a, q, n }; }
        const l = [expr()]; while (eat(",")) l.push(expr()); need(")");
        return { k: "in", a, l, n };
      }
      if (is("like") || is("ilike")) { const ci = pk().v === "ilike"; i++; return { k: "like", a, b: add(), ci, n }; }
      if (eat("between")) { const lo = add(); need("and"); return { k: "between", a, lo, hi: add(), n }; }
      return a;
    }
    function add() { let a = mul(); for (;;) { const op = ["+", "-", "||"].find((o) => is(o)); if (!op) return a; i++; a = { k: "bin", op, a, b: mul() }; } }
    function mul() { let a = un(); for (;;) { const op = ["*", "/", "%"].find((o) => is(o)); if (!op) return a; i++; a = { k: "bin", op, a, b: un() }; } }
    function un() { if (eat("-")) return { k: "neg", a: un() }; let a = prim(); while (eat("::")) { a = { k: "cast", a, to: ident() }; } return a; }
    function prim() {
      const p = pk();
      if (p.t === "num" || p.t === "str") { i++; return { k: "lit", v: p.v }; }
      if (eat("null")) return { k: "lit", v: null };
      if (eat("true")) return { k: "lit", v: true };
      if (eat("false")) return { k: "lit", v: false };
      if (eat("exists")) { need("("); const q = select(); need(")"); return { k: "exists", q }; }
      if (eat("case")) {
        const base = is("when") ? null : expr(), w = [];
        while (eat("when")) { const c = expr(); need("then"); w.push([base ? { k: "bin", op: "=", a: base, b: c } : c, expr()]); }
        const e = eat("else") ? expr() : { k: "lit", v: null }; need("end");
        return { k: "case", w, e };
      }
      if (eat("(")) {
        if (is("select") || is("with")) { const q = select(); need(")"); return { k: "scalar", q }; }
        const e = expr(); need(")"); return e;
      }
      if (p.t === "id" || (p.t === "kw" && (p.v === "left" || p.v === "right") && is("(", 1))) {
        i++;
        if (eat("(")) {
          const f = { k: "fn", f: p.v, args: [], star: false, d: false };
          if (eat("*")) f.star = true;
          else if (!is(")")) { f.d = eat("distinct"); f.args.push(expr()); while (eat(",")) f.args.push(expr()); }
          need(")");
          if (eat("over")) {
            need("("); f.over = { p: [], o: [] };
            if (eat("partition")) { need("by"); f.over.p.push(expr()); while (eat(",")) f.over.p.push(expr()); }
            if (eat("order")) { need("by"); f.over.o = orders(); }
            need(")");
          } else if (WINF.has(f.f)) throw new Error(`${f.f}() is a window function: it needs OVER (…)`);
          return f;
        }
        if (eat(".")) { if (eat("*")) return { k: "star", t: p.v }; return { k: "col", t: p.v, c: ident() }; }
        return { k: "col", c: p.v };
      }
      throw new Error(`I got stuck at “${p.v}”`);
    }
    function orders() {
      const l = [];
      do { const e = expr(); const desc = eat("desc") ? true : (eat("asc"), false); let nf = null; if (eat("nulls")) nf = eat("first") ? true : (need("last"), false); l.push({ e, desc, nf }); } while (eat(","));
      return l;
    }
    function tableRef() {
      let r;
      if (eat("(")) { const q = select(); need(")"); r = { q }; } else r = { t: ident() };
      eat("as");
      r.a = pk().t === "id" ? ident() : r.t;
      if (!r.a) throw new Error("a subquery in FROM needs a name, like (SELECT …) AS x");
      return r;
    }
    function core() {
      need("select");
      const q = { d: eat("distinct"), cols: [], joins: [], group: [], from: null };
      do {
        if (eat("*")) { q.cols.push({ e: { k: "star" } }); continue; }
        const e = expr(); let a = null;
        if (eat("as")) a = ident(); else if (pk().t === "id") a = ident();
        q.cols.push({ e, a });
      } while (eat(","));
      if (eat("from")) {
        q.from = tableRef();
        for (;;) {
          let ty = null;
          if (eat(",")) ty = "cross";
          else if (is("join") || is("inner")) { eat("inner"); need("join"); ty = "inner"; }
          else if (is("left") || is("right") || is("full")) { ty = pk().v; i++; eat("outer"); need("join"); }
          else if (eat("cross")) { need("join"); ty = "cross"; }
          if (!ty) break;
          const r = tableRef(); let on = null;
          if (ty !== "cross") { need("on"); on = expr(); }
          q.joins.push({ ty, r, on });
        }
      }
      if (eat("where")) q.where = expr();
      if (eat("group")) { need("by"); do q.group.push(expr()); while (eat(",")); }
      if (eat("having")) q.having = expr();
      return q;
    }
    function select() {
      const ctes = [];
      if (eat("with")) { if (eat("recursive")) throw new Error("WITH RECURSIVE is too big for this tiny playground. Try it in real Postgres!"); do { const n = ident(); need("as"); need("("); ctes.push([n, select()]); need(")"); } while (eat(",")); }
      const s = { k: "select", ctes, parts: [core()], un: [], order: [] };
      for (;;) { const op = ["union", "intersect", "except"].find((w) => is(w)); if (!op) break; i++; s.un.push({ op, all: eat("all") }); s.parts.push(core()); }
      if (eat("order")) { need("by"); s.order = orders(); }
      if (eat("limit")) s.limit = expr();
      if (eat("offset")) s.offset = expr();
      return s;
    }
    function stmt() {
      if (is("select") || is("with")) return select();
      if (eat("insert")) {
        need("into"); const t = ident(); let cols = null;
        if (eat("(")) { cols = [ident()]; while (eat(",")) cols.push(ident()); need(")"); }
        if (is("select")) return { k: "insert", t, cols, q: select(), ret: ret() };
        need("values"); const rows = [];
        do { need("("); const r = [expr()]; while (eat(",")) r.push(expr()); need(")"); rows.push(r); } while (eat(","));
        return { k: "insert", t, cols, rows, ret: ret() };
      }
      if (eat("update")) { const t = ident(); need("set"); const set = []; do { const c = ident(); need("="); set.push([c, expr()]); } while (eat(",")); return { k: "update", t, set, where: eat("where") ? expr() : null, ret: ret() }; }
      if (eat("delete")) { need("from"); const t = ident(); return { k: "delete", t, where: eat("where") ? expr() : null, ret: ret() }; }
      if (eat("create")) {
        need("table"); if (eat("if")) { need("not"); need("exists"); }
        const t = ident(); need("("); const cols = [];
        let depth = 0, start = true;
        while (!(depth === 0 && is(")"))) {
          if (pk().t === "end") throw new Error("CREATE TABLE is missing its closing )");
          if (start && pk().t === "id") { const c = { n: pk().v, nn: false, u: false }; cols.push(c); }
          const c = cols[cols.length - 1];
          start = false;
          if (is("(")) depth++;
          if (is(")")) depth--;
          if (is("not") && is("null", 1) && c) c.nn = true;
          if (is("primary") && c) c.u = c.nn = true;
          if (is("unique") && c) c.u = true;
          if (is(",") && depth === 0) start = true;
          i++;
        }
        need(")");
        return { k: "create", t, cols };
      }
      if (eat("drop")) { need("table"); if (eat("if")) need("exists"); return { k: "drop", t: ident() }; }
      for (const w of ["begin", "commit", "rollback"]) if (eat(w)) return { k: w };
      throw new Error(`I don't know how to “${pk().v}”. Try SELECT, INSERT, UPDATE or DELETE.`);
    }
    function ret() { if (!eat("returning")) return null; const c = []; do { if (eat("*")) c.push({ e: { k: "star" } }); else { const e = expr(); c.push({ e, a: eat("as") ? ident() : null }); } } while (eat(",")); return c; }
    const out = [];
    while (pk().t !== "end") { if (eat(";")) continue; out.push(stmt()); if (pk().t !== "end") need(";"); }
    return out;
  }

  /* ---------- running ---------- */
  const name = (e) => (e.k === "col" ? e.c : e.k === "fn" ? e.f : e.k === "case" ? "case" : e.k === "cast" ? name(e.a) : "?column?");
  const hasAgg = (e) => !!e && typeof e === "object" && ((e.k === "fn" && AGG.has(e.f) && !e.over) || (e.k !== "scalar" && e.k !== "exists" && e.k !== "inq" && Object.values(e).some((v) => (Array.isArray(v) ? v.flat(2).some(hasAgg) : hasAgg(v)))) || (e.k === "inq" && hasAgg(e.a)));
  const cmpv = (a, b) => (a === b ? 0 : typeof a === "number" && typeof b === "number" ? a - b : String(a) < String(b) ? -1 : 1);
  const key = (v) => JSON.stringify(v);

  function create(seed) {
    const st = { tables: {}, snap: null, scanned: 0 };
    if (seed) for (const [t, d] of Object.entries(seed)) st.tables[t] = { cols: d.cols.map((c) => (typeof c === "string" ? { n: c } : c)), rows: d.rows.map((r) => r.slice()) };

    function relation(ref, env) {
      // → {cols:[{t,c}], rows:[[…]]}
      if (ref.q) { const r = runSelect(ref.q, env); return { cols: r.cols.map((c) => ({ t: ref.a, c })), rows: r.rows }; }
      const ct = env.ctes && env.ctes[ref.t];
      if (ct) return { cols: ct.cols.map((c) => ({ t: ref.a, c })), rows: ct.rows };
      const t = st.tables[ref.t];
      if (!t) throw new Error(`there is no table called “${ref.t}”. Tables: ${Object.keys(st.tables).join(", ")}`);
      st.scanned += t.rows.length;
      return { cols: t.cols.map((c) => ({ t: ref.a, c: c.n })), rows: t.rows };
    }
    function lookup(e, env) {
      for (let s = env; s; s = s.up) {
        if (!s.cols) continue;
        const hit = [];
        s.cols.forEach((c, i) => { if (c.c === e.c && (!e.t || c.t === e.t)) hit.push(i); });
        if (hit.length > 1) throw new Error(`“${e.c}” is in more than one table: say which, like ${s.cols[hit[0]].t}.${e.c}`);
        if (hit.length) return s.row ? s.row[hit[0]] : null;
      }
      throw new Error(`there is no column called “${e.t ? e.t + "." : ""}${e.c}”`);
    }
    function ev(e, env) {
      switch (e.k) {
        case "lit": return e.v;
        case "col": return lookup(e, env);
        case "neg": { const v = ev(e.a, env); return v === null ? null : -v; }
        case "not": { const v = ev(e.a, env); return v === null ? null : !v; }
        case "isnull": return (ev(e.a, env) === null) !== e.n;
        case "cast": { const v = ev(e.a, env); return v === null ? null : /int/.test(e.to) ? Math.round(+v) : /num|float|double|real|dec/.test(e.to) ? +v : String(v); }
        case "bin": {
          const a = ev(e.a, env);
          if (e.op === "and") { if (a === false) return false; const b = ev(e.b, env); return b === false ? false : a === null || b === null ? null : true; }
          if (e.op === "or") { if (a === true) return true; const b = ev(e.b, env); return b === true ? true : a === null || b === null ? null : false; }
          const b = ev(e.b, env);
          if (a === null || b === null) return null;
          switch (e.op) {
            case "=": return cmpv(a, b) === 0; case "<>": return cmpv(a, b) !== 0;
            case "<": return cmpv(a, b) < 0; case ">": return cmpv(a, b) > 0; case "<=": return cmpv(a, b) <= 0; case ">=": return cmpv(a, b) >= 0;
            case "+": return +a + +b; case "-": return a - b; case "*": return a * b; case "||": return String(a) + String(b);
            case "/": if (+b === 0) throw new Error("division by zero"); return Number.isInteger(a) && Number.isInteger(b) ? Math.trunc(a / b) : a / b;
            case "%": return a % b;
          }
          break;
        }
        case "in": { const a = ev(e.a, env); if (a === null) return null; return e.l.some((x) => cmpv(ev(x, env), a) === 0) !== e.n; }
        case "inq": { const a = ev(e.a, env); if (a === null) return null; const r = runSelect(e.q, env); const hit = r.rows.some((x) => x[0] !== null && cmpv(x[0], a) === 0); if (!hit && r.rows.some((x) => x[0] === null)) return null; return hit !== e.n; }
        case "exists": return runSelect(e.q, env).rows.length > 0;
        case "scalar": { const r = runSelect(e.q, env); if (r.rows.length > 1) throw new Error("that subquery gave more than one row, but I needed exactly one value"); return r.rows.length ? r.rows[0][0] : null; }
        case "between": { const a = ev(e.a, env), lo = ev(e.lo, env), hi = ev(e.hi, env); return a === null || lo === null || hi === null ? null : (cmpv(a, lo) >= 0 && cmpv(a, hi) <= 0) !== e.n; }
        case "like": { const a = ev(e.a, env), b = ev(e.b, env); if (a === null || b === null) return null; const re = new RegExp("^" + String(b).replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/%/g, "[\\s\\S]*").replace(/_/g, "[\\s\\S]") + "$", e.ci ? "i" : ""); return re.test(String(a)) !== e.n; }
        case "case": { for (const [c, v] of e.w) if (ev(c, env) === true) return ev(v, env); return ev(e.e, env); }
        case "fn": return fn(e, env);
        case "star": throw new Error("* can only stand alone in SELECT, or inside count(*)");
      }
      throw new Error("I can't work that out");
    }
    function fn(e, env) {
      if (e.over) { const m = env.win && env.win.get(e); if (!m) throw new Error("window functions only work in SELECT and ORDER BY"); return m.get(env.row); }
      if (AGG.has(e.f)) { if (!env.grp) throw new Error(`${e.f}() adds up many rows, so it can't be used in WHERE. Use HAVING instead.`); return agg(e, env.grp, env); }
      const a = e.args.map((x) => ev(x, env));
      if (e.f === "coalesce") { const v = a.find((x) => x !== null); return v === undefined ? null : v; }
      if (e.f === "concat") return a.map((x) => (x === null ? "" : x)).join("");
      if (e.f === "nullif") return cmpv(a[0], a[1]) === 0 ? null : a[0];
      if (a[0] === null) return null;
      switch (e.f) {
        case "upper": return String(a[0]).toUpperCase(); case "lower": return String(a[0]).toLowerCase();
        case "length": return String(a[0]).length; case "abs": return Math.abs(a[0]);
        case "round": { const p = 10 ** (a[1] || 0); return Math.round(a[0] * p) / p; }
        case "floor": return Math.floor(a[0]); case "ceil": return Math.ceil(a[0]);
        case "left": return String(a[0]).slice(0, a[1]); case "right": return String(a[0]).slice(-a[1]);
        case "substr": return String(a[0]).substr(a[1] - 1, a[2]); case "replace": return String(a[0]).split(a[1]).join(a[2]);
      }
      throw new Error(`I don't know the function ${e.f}()`);
    }
    function agg(e, rows, env) {
      if (e.star) return rows.length;
      let v = rows.map((r) => ev(e.args[0], { ...env, row: r, grp: null })).filter((x) => x !== null);
      if (e.d) { const s = new Set(); v = v.filter((x) => !s.has(key(x)) && s.add(key(x))); }
      if (e.f === "count") return v.length;
      if (!v.length) return null;
      if (e.f === "sum") return v.reduce((a, b) => a + +b, 0);
      if (e.f === "avg") return Math.round((v.reduce((a, b) => a + +b, 0) / v.length) * 100) / 100;
      if (e.f === "string_agg") return v.join(e.args[1] ? ev(e.args[1], env) : ",");
      return v.reduce((a, b) => ((e.f === "min" ? cmpv(b, a) < 0 : cmpv(b, a) > 0) ? b : a));
    }
    const sorter = (ks) => (x, y) => { for (let j = 0; j < ks.length; j++) { const a = x.k[j], b = y.k[j]; const o = ks[j]; const nf = o.nf ?? o.desc; if (a === null && b === null) continue; if (a === null) return nf ? -1 : 1; if (b === null) return nf ? 1 : -1; const c = cmpv(a, b); if (c) return o.desc ? -c : c; } return 0; };

    function windows(list, rel, env) {
      const win = new Map(), found = [];
      const walk = (e) => { if (!e || typeof e !== "object") return; if (e.k === "fn" && e.over) found.push(e); else Object.values(e).forEach((v) => (Array.isArray(v) ? v.flat(2).forEach(walk) : walk(v))); };
      list.forEach(walk);
      found.forEach((e) => {
        const parts = new Map(), res = new Map();
        rel.rows.forEach((r) => { const k = key(e.over.p.map((p) => ev(p, { ...env, row: r }))); if (!parts.has(k)) parts.set(k, []); parts.get(k).push(r); });
        parts.forEach((rows) => {
          const o = e.over.o, s = rows.map((r) => ({ r, k: o.map((q) => ev(q.e, { ...env, row: r })) }));
          if (o.length) s.sort(sorter(o));
          let rank = 0, dense = 0;
          s.forEach((x, n) => {
            const same = n && o.length && sorter(o)(s[n - 1], x) === 0;
            if (!same) { rank = n + 1; dense++; }
            let v;
            if (e.f === "row_number") v = n + 1;
            else if (e.f === "rank") v = rank;
            else if (e.f === "dense_rank") v = dense;
            else if (e.f === "lag" || e.f === "lead") { const q = s[n + (e.f === "lag" ? -1 : 1) * (e.args[1] ? ev(e.args[1], env) : 1)]; v = q ? ev(e.args[0], { ...env, row: q.r }) : null; }
            else v = agg({ ...e, over: null }, (o.length ? s.filter((y, m) => m <= n || sorter(o)(y, x) === 0) : s).map((y) => y.r), env);
            res.set(x.r, v);
          });
        });
        win.set(e, res);
      });
      return win;
    }

    function runCore(q, up, order) {
      let rel = q.from ? relation(q.from, up) : { cols: [], rows: [[]] };
      q.joins.forEach((j) => {
        const b = relation(j.r, up), cols = rel.cols.concat(b.cols), rows = [], usedB = new Set();
        rel.rows.forEach((ra) => {
          let hit = false;
          b.rows.forEach((rb, bi) => { const row = ra.concat(rb); if (!j.on || ev(j.on, { cols, row, up, ctes: up.ctes }) === true) { hit = true; usedB.add(bi); rows.push(row); } });
          if (!hit && (j.ty === "left" || j.ty === "full")) rows.push(ra.concat(b.cols.map(() => null)));
        });
        if (j.ty === "right" || j.ty === "full") b.rows.forEach((rb, bi) => { if (!usedB.has(bi)) rows.push(rel.cols.map(() => null).concat(rb)); });
        rel = { cols, rows };
      });
      const base = { cols: rel.cols, up, ctes: up.ctes };
      if (q.where) { if (hasAgg(q.where)) throw new Error("WHERE looks at single rows, so it can't use count/sum/avg. Use HAVING after GROUP BY."); rel = { cols: rel.cols, rows: rel.rows.filter((row) => ev(q.where, { ...base, row }) === true) }; }
      else rel = { cols: rel.cols, rows: rel.rows.slice() };
      // expand *
      const cols = [];
      q.cols.forEach((c) => {
        if (c.e.k === "star") { const m = rel.cols.map((x, i) => [x, i]).filter(([x]) => !c.e.t || x.t === c.e.t); if (!m.length) throw new Error("SELECT * needs a FROM"); m.forEach(([x, i]) => cols.push({ e: { k: "at", i }, n: x.c })); }
        else cols.push({ e: c.e, n: c.a || name(c.e), a: c.a });
      });
      const alias = (e) => { if (e.k === "lit" && typeof e.v === "number" && cols[e.v - 1]) return cols[e.v - 1].e; if (e.k === "col" && !e.t) { const c = cols.find((x) => x.a === e.c); if (c) return c.e; } return e; };
      const ord = order.map((o) => ({ ...o, e: alias(o.e) }));
      const grouped = q.group.length || q.having || cols.some((c) => hasAgg(c.e)) || ord.some((o) => hasAgg(o.e));
      let envs;
      if (grouped) {
        const g = new Map(), ge = q.group.map(alias);
        rel.rows.forEach((row) => { const k = key(ge.map((e) => ev(e, { ...base, row }))); if (!g.has(k)) g.set(k, []); g.get(k).push(row); });
        if (!q.group.length && !g.size) g.set("", []);
        // a plain column must be in GROUP BY
        const ok = (e) => !e || typeof e !== "object" || ge.some((x) => key(x) === key(e)) || (e.k === "fn" && AGG.has(e.f) && !e.over) || ["lit", "scalar", "exists"].includes(e.k) ||
          (e.k === "col" ? ge.some((x) => x.k === "col" && x.c === e.c) || pkGrouped(e, ge, rel) || bad(e) : e.k === "at" ? ge.some((x) => x.k === "col" && x.c === rel.cols[e.i].c) || bad({ c: rel.cols[e.i].c }) : Object.values(e).every((v) => (Array.isArray(v) ? v.flat(2).every(ok) : ok(v))));
        cols.forEach((c) => ok(c.e));
        envs = [...g.values()].map((rows) => ({ ...base, row: rows[0] || null, grp: rows }));
        if (q.having) envs = envs.filter((e) => ev(q.having, e) === true);
        const wr = { rows: envs.map((e) => e.row) };
        const list = cols.map((c) => c.e).concat(ord.map((o) => o.e));
        const byRow = new Map(envs.map((e) => [e.row, e]));
        const win = windowsG(list, wr, base, byRow);
        envs.forEach((e) => (e.win = win));
      } else {
        const win = windows(cols.map((c) => c.e).concat(ord.map((o) => o.e)), rel, base);
        envs = rel.rows.map((row) => ({ ...base, row, win }));
      }
      const val = (e, env) => (e.k === "at" ? (env.row ? env.row[e.i] : null) : ev(e, env));
      let out = envs.map((env) => ({ v: cols.map((c) => val(c.e, env)), k: ord.map((o) => val(o.e, env)) }));
      if (q.d) { const s = new Set(); out = out.filter((o) => !s.has(key(o.v)) && s.add(key(o.v))); }
      if (ord.length) out.sort(sorter(ord));
      return { cols: cols.map((c) => c.n), rows: out.map((o) => o.v) };
    }
    const bad = (e) => { throw new Error(`“${e.c}” must be in GROUP BY, or inside count/sum/avg/min/max. (Which row's value should I show for the whole group?)`); };
    // Postgres lets you select any column of a table whose primary key (here: id) is in GROUP BY
    const pkGrouped = (e, ge, rel) => { const own = rel.cols.find((c) => c.c === e.c && (!e.t || c.t === e.t)); return !!own && ge.some((x) => x.k === "col" && x.c === "id" && (x.t || own.t) === own.t); };
    function windowsG(list, rel, base, byRow) {
      const win = new Map(), found = [];
      const walk = (e) => { if (!e || typeof e !== "object") return; if (e.k === "fn" && e.over) found.push(e); else Object.values(e).forEach((v) => (Array.isArray(v) ? v.flat(2).forEach(walk) : walk(v))); };
      list.forEach(walk);
      found.forEach((e) => {
        const res = new Map(), parts = new Map();
        rel.rows.forEach((r) => { const k = key(e.over.p.map((p) => ev(p, byRow.get(r)))); if (!parts.has(k)) parts.set(k, []); parts.get(k).push(r); });
        parts.forEach((rows) => {
          const o = e.over.o, s = rows.map((r) => ({ r, k: o.map((q) => ev(q.e, byRow.get(r))) }));
          if (o.length) s.sort(sorter(o));
          let rank = 0, dense = 0;
          s.forEach((x, n) => { if (!n || !o.length || sorter(o)(s[n - 1], x) !== 0) { rank = n + 1; dense++; } if (!["row_number", "rank", "dense_rank"].includes(e.f)) throw new Error(`with GROUP BY, this playground's window functions are row_number, rank and dense_rank`); res.set(x.r, e.f === "row_number" ? n + 1 : e.f === "rank" ? rank : dense); });
        });
        win.set(e, res);
      });
      return win;
    }
    function runSelect(s, up) {
      up = up || {};
      if (s.ctes.length) { const ctes = { ...(up.ctes || {}) }; s.ctes.forEach(([n, q]) => { ctes[n] = runSelect(q, { ...up, ctes }); }); up = { ...up, ctes }; }
      const solo = s.parts.length === 1;
      let r = runCore(s.parts[0], up, solo ? s.order : []);
      if (!solo) {
        const rs = [r], ops = s.un.slice();
        for (let i = 1; i < s.parts.length; i++) rs.push(runCore(s.parts[i], up, []));
        const uniq = (rows) => { const q = new Set(); return rows.filter((x) => !q.has(key(x)) && q.add(key(x))); };
        const join = (a, b, o) => {
          if (a.cols.length !== b.cols.length) throw new Error(`both sides of ${o.op.toUpperCase()} need the same number of columns`);
          if (o.op === "union") { const rows = a.rows.concat(b.rows); return { cols: a.cols, rows: o.all ? rows : uniq(rows) }; }
          if (o.all) throw new Error(`${o.op.toUpperCase()} ALL is too big for this tiny playground. Try it without ALL.`);
          const has = new Set(b.rows.map((x) => key(x)));
          return { cols: a.cols, rows: uniq(a.rows).filter((x) => has.has(key(x)) === (o.op === "intersect")) };
        };
        for (let i = 0; i < ops.length; ) { if (ops[i].op === "intersect") { rs.splice(i, 2, join(rs[i], rs[i + 1], ops[i])); ops.splice(i, 1); } else i++; } // INTERSECT binds tighter
        while (ops.length) rs.splice(0, 2, join(rs[0], rs[1], ops.shift()));
        r = rs[0];
      }
      if (!solo && s.order.length) { const cs = r.cols.map((c) => ({ c })); r.rows = r.rows.map((v) => ({ v, k: s.order.map((o) => (o.e.k === "lit" ? v[o.e.v - 1] : ev(o.e, { cols: cs, row: v }))) })).sort(sorter(s.order)).map((x) => x.v); }
      const off = s.offset ? ev(s.offset, up) : 0;
      if (s.limit || off) r.rows = r.rows.slice(off, s.limit ? off + ev(s.limit, up) : undefined);
      return r;
    }
    const tbl = (t) => { const x = st.tables[t]; if (!x) throw new Error(`there is no table called “${t}”`); return x; };
    const check = (T, t, rows) => T.cols.forEach((c, i) => {
      if (c.nn && rows.some((r) => r[i] === null || r[i] === undefined)) throw new Error(`“${c.n}” in ${t} must not be empty (NOT NULL)`);
      if (c.u) { const s = new Set(); rows.forEach((r) => { if (r[i] === null) return; if (s.has(key(r[i]))) throw new Error(`duplicate key: ${t}.${c.n} = ${r[i]} already exists`); s.add(key(r[i])); }); }
      if (c.fk) rows.forEach((r) => { if (r[i] !== null && !tbl(c.fk).rows.some((x) => x[0] === r[i])) throw new Error(`foreign key: there is no ${c.fk} with id ${r[i]}`); });
    });
    const copy = () => JSON.parse(JSON.stringify(st.tables));
    function exec(s) {
      if (s.k === "select") { const r = runSelect(s); return { ...r, msg: `${r.rows.length} row${r.rows.length === 1 ? "" : "s"}` }; }
      if (s.k === "begin") { if (st.snap) throw new Error("you are already inside a transaction"); st.snap = copy(); return { msg: "BEGIN: from now on, all or nothing" }; }
      if (s.k === "commit") { const had = st.snap; st.snap = null; return { msg: had ? "COMMIT: saved for good" : "COMMIT: (there was no transaction)" }; }
      if (s.k === "rollback") { if (st.snap) { st.tables = st.snap; st.snap = null; return { msg: "ROLLBACK: everything since BEGIN is undone" }; } return { msg: "ROLLBACK: (there was no transaction)" }; }
      if (s.k === "create") { if (st.tables[s.t]) throw new Error(`table “${s.t}” already exists`); st.tables[s.t] = { cols: s.cols, rows: [] }; return { msg: `CREATE TABLE ${s.t} (${s.cols.map((c) => c.n).join(", ")})` }; }
      if (s.k === "drop") { tbl(s.t); delete st.tables[s.t]; return { msg: `DROP TABLE ${s.t}` }; }
      const T = tbl(s.t), cols = T.cols.map((c) => ({ t: s.t, c: c.n }));
      const ix = (c) => { const i = T.cols.findIndex((x) => x.n === c); if (i < 0) throw new Error(`${s.t} has no column “${c}”`); return i; };
      const back = (rows) => { if (!s.ret) return {}; const o = []; s.ret.forEach((c) => (c.e.k === "star" ? cols.forEach((x) => o.push({ n: x.c, e: { k: "col", c: x.c } })) : o.push({ n: c.a || name(c.e), e: c.e }))); return { cols: o.map((x) => x.n), rows: rows.map((row) => o.map((x) => ev(x.e, { cols, row }))) }; };
      if (s.k === "insert") {
        const names = s.cols || T.cols.map((c) => c.n), src = s.q ? runSelect(s.q).rows : s.rows.map((r) => r.map((e) => ev(e, {})));
        const add = src.map((r) => {
          if (r.length !== names.length) throw new Error(`you gave ${r.length} values for ${names.length} columns (${names.join(", ")})`);
          const row = T.cols.map(() => null); names.forEach((n, i) => (row[ix(n)] = r[i]));
          return row;
        });
        let next = Math.max(0, ...T.rows.map((r) => +r[0] || 0));
        if (T.cols[0].n === "id") add.forEach((r) => { if (r[0] === null) r[0] = ++next; else next = Math.max(next, +r[0] || 0); });
        const rows = T.rows.concat(add); check(T, s.t, rows); T.rows = rows;
        return { msg: `INSERT ${add.length}`, ...back(add) };
      }
      if (s.k === "update") {
        const hit = []; const rows = T.rows.map((row) => { if (s.where && ev(s.where, { cols, row }) !== true) return row; const n = row.slice(); s.set.forEach(([c, e]) => (n[ix(c)] = ev(e, { cols, row }))); hit.push(n); return n; });
        check(T, s.t, rows); T.rows = rows;
        return { msg: `UPDATE ${hit.length}${s.where ? "" : " (no WHERE, so every row changed!)"}`, ...back(hit) };
      }
      if (s.k === "delete") {
        const gone = T.rows.filter((row) => !s.where || ev(s.where, { cols, row }) === true);
        for (const [n, o] of Object.entries(st.tables)) o.cols.forEach((c, i) => { if (c.fk === s.t) { const r = o.rows.find((x) => gone.some((g) => g[0] === x[i])); if (r) throw new Error(`foreign key: ${n} still points at ${s.t} id ${r[i]}, so it can't be deleted`); } });
        T.rows = T.rows.filter((r) => !gone.includes(r));
        return { msg: `DELETE ${gone.length}${s.where ? "" : " (no WHERE, so the whole table is empty now!)"}`, ...back(gone) };
      }
    }
    return { run(src) { const p = parse(lex(src)); if (!p.length) throw new Error("type a query first"); st.scanned = 0; return p.map(exec); }, st, inTxn: () => !!st.snap };
  }

  /* the Acorn Shop */
  const shop = () => ({
    animals: { cols: [{ n: "id", nn: 1, u: 1 }, { n: "name", nn: 1 }, { n: "species" }, { n: "town" }], rows: [[1, "Bruno", "bear", "Oakville"], [2, "Fern", "fox", "Pinewood"], [3, "Pip", "hedgehog", "Oakville"], [4, "Tilda", "tortoise", "Riverside"], [5, "Olaf", "owl", "Pinewood"], [6, "Ziggy", "rabbit", null]] },
    snacks: { cols: [{ n: "id", nn: 1, u: 1 }, { n: "name", nn: 1, u: 1 }, { n: "kind" }, { n: "price" }, { n: "stock" }], rows: [[1, "acorn cookie", "sweet", 3, 120], [2, "berry pie", "sweet", 7, 15], [3, "mushroom soup", "savoury", 5, 30], [4, "honey jar", "sweet", 9, 8], [5, "nut mix", "savoury", 4, 60], [6, "pine tea", "drink", 2, 200]] },
    orders: { cols: [{ n: "id", nn: 1, u: 1 }, { n: "animal_id", fk: "animals" }, { n: "snack_id", fk: "snacks" }, { n: "qty" }, { n: "day" }], rows: [[1, 1, 4, 3, "2026-11-01"], [2, 2, 1, 2, "2026-11-01"], [3, 1, 2, 1, "2026-11-02"], [4, 3, 1, 5, "2026-11-02"], [5, 4, 3, 1, "2026-11-03"], [6, 2, 2, 2, "2026-11-04"], [7, 1, 4, 2, "2026-11-05"], [8, 5, 5, 4, "2026-11-05"], [9, 3, 5, 1, "2026-11-06"], [10, 2, 1, 6, "2026-11-07"]] },
  });
  root.MiniSQL = { create: (seed) => create(seed === undefined ? shop() : seed), shop, lex, parse };
})(typeof window !== "undefined" ? window : globalThis);
