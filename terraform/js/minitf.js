/* =========================================================
   MiniTF: a small, real HCL reader + planner for the playground.
   It understands a good part of the Terraform language (blocks, expressions, templates, for, splat, count,
   for_each, dynamic, lifecycle, moved, removed, import, data, output) and behaves like
   "terraform plan / apply" against a pretend cloud. It never talks to the network.

   const s = MiniTF.session();  s.plan(code, opts) → { text, changes, outputs }   s.apply(code) …
   s.state  = { resources: { "<address>": { type, name, key, id, attrs } }, outputs, serial }
   s.cloud  = { "<id>": { type, attrs } }          ← the "real world" (edit it to make drift)
   MiniTF.evalExpr("upper(\"hi\")", vars) → a value      MiniTF.show(value) → text like `terraform console`
   ========================================================= */
(function () {
  const M = (window.MiniTF = {});
  class TfError extends Error { constructor(title, detail, line) { super(title); this.title = title; this.detail = detail || ""; this.line = line; } }
  M.TfError = TfError;
  const fail = (t, d, l) => { throw new TfError(t, d, l); };

  /* ---------- special values ---------- */
  const UNK = { unknown: true, toString: () => "(known after apply)" };
  const isUnk = (v) => v === UNK;
  class Sens { constructor(v) { this.v = v; } }
  const bare = (v) => (v instanceof Sens ? bare(v.v) : v);
  class TfSet extends Array {}
  const mkSet = (a) => { const s = new TfSet(); const seen = new Set(); a.forEach((v) => { const k = JSON.stringify(v); if (!seen.has(k)) { seen.add(k); s.push(v); } }); return s.sort((x, y) => (String(x) < String(y) ? -1 : 1)); };
  const isObj = (v) => v && typeof v === "object" && !Array.isArray(v) && !isUnk(v) && !(v instanceof Sens);
  const hasUnk = (v) => { v = bare(v); return isUnk(v) || (Array.isArray(v) ? v.some(hasUnk) : isObj(v) ? Object.values(v).some(hasUnk) : false); };
  const eq = (a, b) => JSON.stringify(canon(a)) === JSON.stringify(canon(b));
  const canon = (v) => { v = bare(v); if (isUnk(v)) return "\u0000unknown"; if (Array.isArray(v)) return v.map(canon); if (isObj(v)) return Object.keys(v).sort().map((k) => [k, canon(v[k])]); if (typeof v === "number" || typeof v === "boolean") return String(v); return v; };

  /* ---------- tokens ---------- */
  function lex(src) {
    const T = [];
    let i = 0, line = 1, depth = 0;
    const push = (t, v) => T.push({ t, v, line });
    const readStr = () => { // after the opening quote; returns template parts
      const parts = []; let s = "";
      while (true) {
        if (i >= src.length || src[i] === "\n") fail("Unterminated string", "A string is missing its closing quote \" on this line.", line);
        const c = src[i];
        if (c === '"') { i++; break; }
        if (c === "\\") { const n = src[i + 1]; s += { n: "\n", t: "\t", '"': '"', "\\": "\\" }[n] ?? n; i += 2; continue; }
        if (c === "$" && src[i + 1] === "$" && src[i + 2] === "{") { s += "${"; i += 3; continue; }
        if (c === "$" && src[i + 1] === "{") { parts.push(s); s = ""; i += 2; parts.push(readInterp()); continue; }
        s += c; i++;
      }
      parts.push(s);
      return parts;
    };
    const readInterp = () => {
      let d = 1, st = i, inS = false;
      while (i < src.length) {
        const c = src[i];
        if (inS) { if (c === "\\") i++; else if (c === '"') inS = false; }
        else if (c === '"') inS = true;
        else if (c === "{") d++;
        else if (c === "}" && --d === 0) break;
        i++;
      }
      const e = src.slice(st, i); i++;
      return parseExprText(e, line);
    };
    const tplText = (text) => { // heredoc body
      const parts = []; let s = "", k = 0;
      const keep = [src, i];
      while (k < text.length) {
        if (text[k] === "$" && text[k + 1] === "{") { src = text; i = k + 2; parts.push(s); s = ""; parts.push(readInterp()); k = i; } else s += text[k++];
      }
      [src, i] = keep;
      parts.push(s);
      return parts;
    };
    while (i < src.length) {
      const c = src[i];
      if (c === "\n") { push("nl"); line++; i++; continue; }
      if (/\s/.test(c)) { i++; continue; }
      if (c === "#" || (c === "/" && src[i + 1] === "/")) { while (i < src.length && src[i] !== "\n") i++; continue; }
      if (c === "/" && src[i + 1] === "*") { while (i < src.length && !(src[i] === "*" && src[i + 1] === "/")) { if (src[i] === "\n") line++; i++; } i += 2; continue; }
      if (c === '"') { i++; const l = line; const p = readStr(); T.push({ t: "str", v: p, line: l }); continue; }
      if (c === "<" && src[i + 1] === "<") {
        const m = /^<<(-?)([A-Za-z_]\w*)[^\n]*\n/.exec(src.slice(i));
        if (m) {
          i += m[0].length; const l = line; line++;
          const lines = [];
          while (true) {
            if (i >= src.length) fail("Unterminated heredoc", `No closing ${m[2]} was found.`, l);
            let e = src.indexOf("\n", i); if (e < 0) e = src.length;
            const ln = src.slice(i, e);
            if (ln.trim() === m[2]) { i = e; break; }
            lines.push(ln); i = e + 1; line++;
          }
          const ind = m[1] ? Math.min(...lines.filter((x) => x.trim()).map((x) => x.match(/^\s*/)[0].length), 99) : 0;
          T.push({ t: "str", v: tplText(lines.map((x) => x.slice(ind)).join("\n") + "\n"), line: l });
          continue;
        }
      }
      const num = /^\d+(\.\d+)?/.exec(src.slice(i, i + 24));
      if (num) { push("num", +num[0]); i += num[0].length; continue; }
      const id = /^[A-Za-z_][\w-]*/.exec(src.slice(i, i + 80));
      if (id) { push("id", id[0]); i += id[0].length; continue; }
      const two = src.slice(i, i + 3) === "..." ? "..." : src.slice(i, i + 2);
      if (["...", "==", "!=", ">=", "<=", "&&", "||", "=>"].includes(two)) { push("op", two); i += two.length; continue; }
      if ("{}[]()=,.?:+-*/%<>!".includes(c)) { push("op", c); i++; continue; }
      if (c === "'") fail("Invalid character", "Single quotes are not valid. Use double quotes (\") to enclose strings.", line);
      fail("Invalid character", `This character is not used within the language: ${c}`, line);
    }
    push("eof");
    return T;
  }

  /* ---------- parser ---------- */
  class P {
    constructor(toks) { this.T = toks; this.i = 0; this.nlOk = 0; }
    peek(k = 0) { if (this.nlOk) while (this.T[this.i].t === "nl") this.i++; return this.T[this.i + k]; }
    next() { const t = this.peek(); this.i++; return t; }
    is(v) { const t = this.peek(); return t.t === "op" && t.v === v; }
    eat(v) { if (this.is(v)) { this.i++; return true; } return false; }
    want(v, what) { const t = this.peek(); if (!this.eat(v)) fail("Invalid expression", `Expected "${v}"${what ? " " + what : ""}, but found ${t.t === "eof" ? "the end of the file" : t.t === "nl" ? "a new line" : `"${Array.isArray(t.v) ? "a string" : t.v}"`}.`, t.line); }
    skipNl() { while (this.T[this.i].t === "nl") this.i++; }
    inside(fn) { this.nlOk++; const r = fn(); this.nlOk--; return r; }
    body(top) {
      const b = { attrs: {}, blocks: [], line: this.T[this.i].line };
      while (true) {
        this.skipNl();
        const t = this.T[this.i];
        if (t.t === "eof") { if (!top) fail("Unclosed configuration block", "There is no closing brace for this block before the end of the file.", b.line); return b; }
        if (t.t === "op" && t.v === "}") { if (top) fail("Argument or block definition required", "There is one closing brace } too many.", t.line); return b; }
        if (t.t !== "id") fail("Argument or block definition required", "An argument (name = value) or a block (name { … }) was expected here.", t.line);
        this.i++;
        if (this.is("=")) {
          this.i++;
          const e = this.expr();
          const n = this.T[this.i];
          if (n.t !== "nl" && n.t !== "eof" && !(n.t === "op" && n.v === "}")) fail("Missing newline after argument", "An argument definition must end with a newline.", n.line);
          if (t.v in b.attrs) fail("Attribute redefined", `The argument "${t.v}" was already set in this block.`, t.line);
          b.attrs[t.v] = { e, line: t.line };
          continue;
        }
        const labels = [];
        while (this.T[this.i].t === "str" || this.T[this.i].t === "id") { const l = this.T[this.i++]; labels.push(l.t === "str" ? l.v.join("") : l.v); }
        if (!this.eat("{")) fail("Invalid block definition", `Either a quoted string block label or an opening brace ("{") is expected after "${t.v}". If you meant an argument, write ${t.v} = …`, t.line);
        const keep = this.nlOk; this.nlOk = 0;
        const inner = this.body(false);
        this.nlOk = keep;
        this.i++; // }
        b.blocks.push({ type: t.v, labels, body: inner, line: t.line });
      }
    }
    expr() {
      const c = this.bin(0);
      if (this.is("?")) { this.i++; const a = this.inside(() => this.expr()); this.peek(); this.skipNlIf(); this.want(":", "in a conditional (test ? yes : no)"); const b = this.expr(); return { k: "cond", c, a, b }; }
      return c;
    }
    skipNlIf() { let j = this.i; while (this.T[j].t === "nl") j++; if (this.T[j].t === "op" && this.T[j].v === ":") this.i = j; }
    bin(lv) {
      const L = [["||"], ["&&"], ["==", "!="], ["<", ">", "<=", ">="], ["+", "-"], ["*", "/", "%"]];
      if (lv >= L.length) return this.un();
      let a = this.bin(lv + 1);
      while (this.peek().t === "op" && L[lv].includes(this.peek().v)) { const o = this.next().v; this.skipNlAfterOp(); a = { k: "bin", o, a, b: this.bin(lv + 1) }; }
      return a;
    }
    skipNlAfterOp() {}
    un() { if (this.eat("!")) return { k: "un", o: "!", a: this.un() }; if (this.eat("-")) return { k: "un", o: "-", a: this.un() }; return this.post(); }
    post() {
      let a = this.prim();
      while (true) {
        if (this.is(".")) {
          this.i++;
          const t = this.next();
          if (t.t === "op" && t.v === "*") { a = this.splat(a); continue; }
          if (t.t === "num") a = { k: "idx", a, i: { k: "lit", v: t.v }, line: t.line };
          else if (t.t === "id") a = { k: "get", a, n: t.v, line: t.line };
          else fail("Invalid attribute name", "An attribute name is required after a dot.", t.line);
          continue;
        }
        if (this.is("[")) {
          const line = this.peek().line; this.i++;
          if (this.is("*")) { this.i++; this.want("]"); a = this.splat(a); continue; }
          const i = this.inside(() => { const e = this.expr(); this.want("]"); return e; });
          a = { k: "idx", a, i, line };
          continue;
        }
        return a;
      }
    }
    splat(a) { const path = []; while (this.is(".")) { this.i++; path.push(this.next().v); } return { k: "splat", a, path }; }
    prim() {
      const t = this.next();
      if (t.t === "num") return { k: "lit", v: t.v };
      if (t.t === "str") return t.v.length === 1 ? { k: "lit", v: t.v[0] } : { k: "tpl", p: t.v };
      if (t.t === "id") {
        if (t.v === "true" || t.v === "false") return { k: "lit", v: t.v === "true" };
        if (t.v === "null") return { k: "lit", v: null };
        if (this.is("(")) {
          this.i++;
          const args = []; let spread = false;
          this.inside(() => { while (!this.is(")")) { args.push(this.expr()); if (this.eat("...")) spread = true; if (!this.eat(",")) break; } this.want(")", `to close ${t.v}(`); });
          return { k: "call", f: t.v, args, spread, line: t.line };
        }
        return { k: "var", n: t.v, line: t.line };
      }
      if (t.t === "op" && t.v === "(") return this.inside(() => { const e = this.expr(); this.want(")"); return e; });
      if (t.t === "op" && t.v === "[") return this.inside(() => {
        if (this.peek().t === "id" && this.peek().v === "for") return this.forX("]");
        const v = []; while (!this.is("]")) { v.push(this.expr()); if (!this.eat(",")) break; } this.want("]", "to close the list"); return { k: "list", v };
      });
      if (t.t === "op" && t.v === "{") return this.inside(() => {
        if (this.peek().t === "id" && this.peek().v === "for" && this.T[this.i + 1].t === "id") return this.forX("}");
        const v = [];
        while (!this.is("}")) {
          let k;
          const kt = this.peek();
          if (this.eat("(")) { k = this.expr(); this.want(")"); }
          else if (kt.t === "id") { this.i++; k = { k: "lit", v: kt.v }; }
          else k = this.prim();
          if (!this.eat("=") && !this.eat(":")) fail("Missing attribute value", "Expected an attribute value, introduced by an equals sign (\"=\").", kt.line);
          v.push([k, this.expr()]);
          this.eat(",");
        }
        this.want("}", "to close the map"); return { k: "obj", v };
      });
      fail("Invalid expression", t.t === "nl" || t.t === "eof" ? "Expected the start of an expression, but the line ended." : `Expected the start of an expression, but found "${t.v}".`, t.line);
    }
    forX(end) {
      const line = this.next().line; // for
      const a = this.next().v; let b = null;
      if (this.eat(",")) b = this.next().v;
      const kw = this.next(); if (kw.v !== "in") fail("Invalid 'for' expression", 'For expression requires the "in" keyword after its name declarations.', line);
      const src = this.expr(); this.want(":", "after the collection in a for expression");
      let key = null, val = this.expr(), group = false;
      if (this.eat("=>")) { key = val; val = this.expr(); if (this.eat("...")) group = true; }
      let cond = null;
      if (this.peek().t === "id" && this.peek().v === "if") { this.i++; cond = this.expr(); }
      this.want(end);
      return { k: "for", a, b, src, key, val, cond, group, obj: end === "}", line };
    }
  }
  function parseExprText(text, line = 1) {
    const toks = lex(text); toks.forEach((t) => (t.line += line - 1));
    const p = new P(toks); p.nlOk = 1;
    const e = p.expr();
    if (p.peek().t !== "eof") fail("Extra characters after expression", `An expression was successfully parsed, but extra characters were found after it: "${p.peek().v}".`, line);
    return e;
  }
  M.parse = (src) => new P(lex(src)).body(true);

  /* ---------- functions ---------- */
  const str = (v) => { v = bare(v); if (v === null) fail("Invalid template interpolation value", "The expression result is null. Cannot include a null value in a string template."); if (Array.isArray(v) || isObj(v)) fail("Invalid template interpolation value", `Cannot include ${Array.isArray(v) ? "a list" : "an object"} in a string template: a string is required. (Try join() or jsonencode().)`); return String(v); };
  const arr = (v, f) => { if (!Array.isArray(v)) fail("Invalid function argument", `${f}() needs a list here.`); return v; };
  const ip2n = (s) => s.split(".").reduce((a, b) => a * 256 + +b, 0), n2ip = (n) => [24, 16, 8, 0].map((s) => Math.floor(n / 2 ** s) % 256).join(".");
  const sha = (s) => { let h1 = 0x811c9dc5, h2 = 0x1b873593; for (const c of String(s)) { h1 = Math.imul(h1 ^ c.charCodeAt(0), 16777619); h2 = Math.imul(h2 ^ c.charCodeAt(0), 2246822519); } return [h1, h2, h1 ^ h2, h1 + h2].map((x) => (x >>> 0).toString(16).padStart(8, "0")).join(""); };
  const jsonOut = (v) => JSON.stringify(strip(v));
  const strip = (v) => { v = bare(v); if (Array.isArray(v)) return Array.from(v, strip); if (isObj(v)) { const o = {}; Object.keys(v).sort().forEach((k) => (o[k] = strip(v[k]))); return o; } return v; };
  const F = (M.fns = {
    upper: (s) => str(s).toUpperCase(), lower: (s) => str(s).toLowerCase(), title: (s) => str(s).replace(/\b\w/g, (c) => c.toUpperCase()),
    trimspace: (s) => str(s).trim(), trim: (s, c) => { let a = str(s); while (a && c.includes(a[0])) a = a.slice(1); while (a && c.includes(a[a.length - 1])) a = a.slice(0, -1); return a; },
    trimprefix: (s, p) => (s.startsWith(p) ? s.slice(p.length) : s), trimsuffix: (s, p) => (s.endsWith(p) ? s.slice(0, -p.length) : s),
    replace: (s, a, b) => (/^\/.*\/$/.test(a) ? str(s).replace(new RegExp(a.slice(1, -1), "g"), b) : str(s).split(a).join(b)),
    substr: (s, o, n) => (n < 0 ? str(s).slice(o) : str(s).substr(o, n)), split: (d, s) => str(s).split(d), join: (d, l) => arr(l, "join").map(str).join(d),
    startswith: (s, p) => str(s).startsWith(p), endswith: (s, p) => str(s).endsWith(p), strcontains: (s, p) => str(s).includes(p), strrev: (s) => [...str(s)].reverse().join(""),
    format: (f, ...a) => { let i = 0; return f.replace(/%(0?)(\d*)(?:\.(\d+))?([sdvfq%])/g, (_, z, w, p, t) => { if (t === "%") return "%"; let v = str(a[i++]); if (t === "f") v = (+v).toFixed(p ?? 6); if (t === "q") v = JSON.stringify(v); return v.padStart(+w || 0, z ? "0" : " "); }); },
    regex: (r, s) => { const m = new RegExp(r).exec(s); if (!m) fail("Error in function call", "Call to function \"regex\" failed: pattern did not match any part of the given string."); return m.length > 1 ? m.slice(1) : m[0]; },
    length: (v) => { if (typeof v === "string" || Array.isArray(v)) return [...v].length; if (isObj(v)) return Object.keys(v).length; fail("Invalid function argument", "length() needs a string, a list or a map."); },
    concat: (...l) => [].concat(...l.map((x) => Array.from(arr(x, "concat")))), element: (l, i) => l[((i % l.length) + l.length) % l.length], slice: (l, a, b) => Array.from(l).slice(a, b),
    contains: (l, v) => Array.from(l).some((x) => eq(x, v)), index: (l, v) => l.findIndex((x) => eq(x, v)), distinct: (l) => l.filter((x, i) => l.findIndex((y) => eq(x, y)) === i), compact: (l) => l.filter((x) => x !== null && x !== ""),
    flatten: (l) => { const f = (a) => a.reduce((o, x) => o.concat(Array.isArray(x) ? f(Array.from(x)) : [x]), []); return f(Array.from(l)); }, reverse: (l) => Array.from(l).reverse(), sort: (l) => Array.from(l).map(str).sort(), range: (a, b, s = 1) => { if (b === undefined) { b = a; a = 0; } const o = []; for (let i = a; s > 0 ? i < b : i > b; i += s) o.push(i); return o; },
    chunklist: (l, n) => { const o = []; for (let i = 0; i < l.length; i += n) o.push(l.slice(i, i + n)); return o; }, zipmap: (k, v) => Object.fromEntries(k.map((x, i) => [x, v[i]])), one: (l) => (l.length ? l[0] : null),
    keys: (m) => Object.keys(m).sort(), values: (m) => Object.keys(m).sort().map((k) => m[k]), merge: (...m) => Object.assign({}, ...m), lookup: (m, k, d) => (k in m ? m[k] : d !== undefined ? d : fail("Error in function call", `lookup failed to find key "${k}"`)),
    setproduct: (...s) => s.reduce((a, b) => a.flatMap((x) => Array.from(b).map((y) => [...x, y])), [[]]), setunion: (...s) => mkSet([].concat(...s.map((x) => Array.from(x)))), setintersection: (a, ...r) => mkSet(Array.from(a).filter((x) => r.every((s) => s.some((y) => eq(x, y))))), setsubtract: (a, b) => mkSet(Array.from(a).filter((x) => !b.some((y) => eq(x, y)))),
    toset: (l) => mkSet(Array.from(isObj(l) ? fail("Invalid function argument", "toset() needs a list.") : l)), tolist: (l) => Array.from(l), tomap: (m) => ({ ...m }), tostring: (v) => (v === null ? null : str(v)), tonumber: (v) => { if (v === null) return null; const n = +v; if (v === "" || isNaN(n)) fail("Error in function call", `cannot convert "${v}" to number`); return n; }, tobool: (v) => (v === "true" || v === true ? true : v === "false" || v === false ? false : fail("Error in function call", `cannot convert "${v}" to bool`)),
    coalesce: (...a) => { const r = a.find((x) => x !== null && x !== ""); return r === undefined ? fail("Error in function call", "no non-null, non-empty-string arguments") : r; },
    max: (...a) => Math.max(...a), min: (...a) => Math.min(...a), abs: Math.abs, ceil: Math.ceil, floor: Math.floor, pow: Math.pow, sum: (l) => Array.from(l).reduce((a, b) => a + +b, 0), alltrue: (l) => l.every((x) => x === true), anytrue: (l) => l.some((x) => x === true), parseint: (s, b) => parseInt(s, b),
    jsonencode: jsonOut, jsondecode: (s) => JSON.parse(s), base64encode: (s) => btoa(unescape(encodeURIComponent(s))), base64decode: (s) => decodeURIComponent(escape(atob(s))), md5: (s) => sha(s), sha256: (s) => sha(s) + sha(sha(s)), timestamp: () => UNK, type: (v) => fail("", typeOf(v)),
    cidrsubnet: (c, b, n) => { const [ip, p] = c.split("/"); const np = +p + b; if (np > 32) fail("Error in function call", `insufficient address space to extend prefix of ${p} by ${b}`); if (n >= 2 ** b) fail("Error in function call", `prefix extension of ${b} does not accommodate a subnet numbered ${n}`); const base = Math.floor(ip2n(ip) / 2 ** (32 - p)) * 2 ** (32 - p); return n2ip(base + n * 2 ** (32 - np)) + "/" + np; },
    cidrhost: (c, n) => { const [ip, p] = c.split("/"); const base = Math.floor(ip2n(ip) / 2 ** (32 - p)) * 2 ** (32 - p); return n2ip(n < 0 ? base + 2 ** (32 - p) + n : base + n); }, cidrnetmask: (c) => n2ip(2 ** 32 - 2 ** (32 - +c.split("/")[1])),
    sensitive: (v) => new Sens(v), nonsensitive: (v) => bare(v), file: (p) => `<contents of ${p}>`, templatefile: (p) => `<rendered ${p}>`, filebase64sha256: (p) => sha(p).slice(0, 16), abspath: (p) => "/work/" + p, basename: (p) => p.split("/").pop(), dirname: (p) => p.split("/").slice(0, -1).join("/") || ".",
  });
  const typeOf = (v) => { v = bare(v); return v === null ? "null" : v instanceof TfSet ? "set(…)" : Array.isArray(v) ? "tuple / list" : isObj(v) ? "object / map" : typeof v === "boolean" ? "bool" : typeof v; };

  /* ---------- evaluator ---------- */
  const did = (n, list) => { // "did you mean"
    const d = (a, b) => { const m = [...Array(a.length + 1)].map((_, i) => [i]); for (let j = 0; j <= b.length; j++) m[0][j] = j; for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) m[i][j] = Math.min(m[i - 1][j] + 1, m[i][j - 1] + 1, m[i - 1][j - 1] + (a[i - 1] !== b[j - 1])); return m[a.length][b.length]; };
    const best = list.map((x) => [d(n, x), x]).sort((a, b) => a[0] - b[0])[0];
    return best && best[0] <= 2 ? ` Did you mean "${best[1]}"?` : "";
  };
  function ev(e, S) {
    switch (e.k) {
      case "lit": return e.v;
      case "tpl": { let out = "", s = false, u = false; for (const p of e.p) { if (typeof p === "string") { out += p; continue; } let v = ev(p, S); if (v instanceof Sens) { s = true; v = bare(v); } if (isUnk(v)) u = true; else out += str(v); } const r = u ? UNK : out; return s ? new Sens(r) : r; }
      case "list": return e.v.map((x) => ev(x, S));
      case "obj": { const o = {}; e.v.forEach(([k, v]) => { o[str(ev(k, S))] = ev(v, S); }); return o; }
      case "var": {
        if (e.n in S.loc) return S.loc[e.n];
        return S.root(e.n, e.line);
      }
      case "get": {
        const a0 = ev(e.a, S), s = a0 instanceof Sens, a = bare(a0);
        if (isUnk(a)) return a0;
        let r;
        if (a && a.__ref) r = a.get(e.n, e.line);
        else if (isObj(a)) { if (!(e.n in a)) fail("Unsupported attribute", `This object does not have an attribute named "${e.n}".${did(e.n, Object.keys(a))}`, e.line); r = a[e.n]; }
        else if (Array.isArray(a)) fail("Unsupported attribute", `This is a list of objects, so pick one with [0] or [each.key], or use [*] for all of them, before asking for ".${e.n}".`, e.line);
        else fail("Unsupported attribute", a === null ? "Attempt to get attribute from null value." : "Can't access attributes on a primitive-typed value.", e.line);
        return s ? new Sens(bare(r)) : r;
      }
      case "idx": {
        const a0 = ev(e.a, S), a = bare(a0); let i = bare(ev(e.i, S));
        if (isUnk(a) || isUnk(i)) return UNK;
        if (Array.isArray(a)) { if (a instanceof TfSet) fail("Invalid index", "Elements of a set are identified only by their value and don't have any separate index or key.", e.line); if (typeof i === "string" && isNaN(+i)) fail("Invalid index", "The given key does not identify an element in this collection value: a number is required.", e.line); if (!(+i in a)) fail("Invalid index", `The given key does not identify an element in this collection value: the list has ${a.length} element${a.length === 1 ? "" : "s"}.`, e.line); return a[+i]; }
        if (isObj(a)) { if (!(String(i) in a)) fail("Invalid index", `The given key "${i}" does not identify an element in this collection value.${did(String(i), Object.keys(a))}`, e.line); return a[String(i)]; }
        fail("Invalid index", "This value does not have any indices.", e.line);
      }
      case "splat": { let a = bare(ev(e.a, S)); if (isUnk(a)) return UNK; if (a === null) return []; if (!Array.isArray(a)) a = [a]; return Array.from(a, (x) => e.path.reduce((v, n) => ev({ k: "get", a: { k: "lit", v }, n }, S), x)); }
      case "cond": { const c = bare(ev(e.c, S)); if (isUnk(c)) return UNK; if (c !== true && c !== false && c !== "true" && c !== "false") fail("Incorrect condition type", "The condition expression must be of type bool."); return ev(String(c) === "true" ? e.a : e.b, S); }
      case "un": { const v = bare(ev(e.a, S)); if (isUnk(v)) return UNK; return e.o === "!" ? !v : -v; }
      case "bin": {
        const a0 = ev(e.a, S), b0 = ev(e.b, S), a = bare(a0), b = bare(b0), s = a0 instanceof Sens || b0 instanceof Sens;
        if (e.o === "&&" && (a === false || b === false)) return false;
        if (e.o === "||" && (a === true || b === true)) return true;
        if (isUnk(a) || isUnk(b)) return UNK;
        const num = (x) => { if (x === null || typeof x === "boolean" || typeof x === "object" || isNaN(+x)) fail("Invalid operand", `Unsuitable value for operand of "${e.o}": a number is required.${e.o === "+" ? " To glue strings together use \"${a}${b}\"." : ""}`); return +x; };
        let r;
        switch (e.o) {
          case "==": r = typeof a === typeof b || a === null || b === null ? eq(a, b) : false; break;
          case "!=": r = !(typeof a === typeof b || a === null || b === null ? eq(a, b) : false); break;
          case "&&": r = a && b; break; case "||": r = a || b; break;
          case "+": r = num(a) + num(b); break; case "-": r = num(a) - num(b); break; case "*": r = num(a) * num(b); break;
          case "/": if (num(b) === 0) fail("Division by zero", "Divisor must not be zero."); r = num(a) / num(b); break; case "%": r = num(a) % num(b); break;
          case "<": r = num(a) < num(b); break; case ">": r = num(a) > num(b); break; case "<=": r = num(a) <= num(b); break; case ">=": r = num(a) >= num(b); break;
        }
        return s ? new Sens(r) : r;
      }
      case "for": {
        const src = bare(ev(e.src, S)); if (isUnk(src)) return UNK;
        if (src === null || (typeof src !== "object")) fail("Iteration over non-iterable value", "A value of this type cannot be used as the collection in a 'for' expression.", e.line);
        const ent = Array.isArray(src) ? Array.from(src, (v, i) => [src instanceof TfSet ? v : i, v]) : Object.keys(src).sort().map((k) => [k, src[k]]);
        const list = [], obj = {};
        for (const [k, v] of ent) {
          const loc = { ...S.loc }; if (e.b) { loc[e.a] = k; loc[e.b] = v; } else loc[e.a] = v;
          const S2 = { ...S, loc };
          if (e.cond && bare(ev(e.cond, S2)) !== true) continue;
          if (e.key) { const kk = str(ev(e.key, S2)), vv = ev(e.val, S2); if (e.group) (obj[kk] = obj[kk] || []).push(vv); else { if (kk in obj) fail("Duplicate object key", `Two different items produced the key "${kk}" in this 'for' expression. If duplicates are expected, use the ellipsis (...) after the value expression to enable grouping by key.`, e.line); obj[kk] = vv; } }
          else list.push(ev(e.val, S2));
        }
        return e.obj ? obj : list;
      }
      case "call": {
        if (e.f === "try") { for (const a of e.args) { try { return ev(a, S); } catch (x) { if (!(x instanceof TfError)) throw x; } } fail("Error in function call", "try: no expression succeeded", e.line); }
        if (e.f === "can") { try { ev(e.args[0], S); return true; } catch (x) { return false; } }
        if (!F[e.f]) fail("Call to unknown function", `There is no function named "${e.f}".${did(e.f, Object.keys(F))}`, e.line);
        let a = e.args.map((x) => ev(x, S));
        if (e.spread) a = [...a.slice(0, -1), ...Array.from(bare(a[a.length - 1]))];
        const s = a.some((x) => x instanceof Sens); a = a.map(bare);
        if (a.some(isUnk) || (!["length", "keys", "merge", "concat", "toset", "lookup", "tomap", "tolist", "compact", "zipmap"].includes(e.f) && a.some(hasUnk))) return s ? new Sens(UNK) : UNK;
        let r;
        try { r = F[e.f](...a); } catch (x) { if (x instanceof TfError) { x.line = x.line || e.line; throw x; } fail("Invalid function argument", `${e.f}() can't work with these values.`, e.line); }
        return s && e.f !== "nonsensitive" ? new Sens(r) : r;
      }
    }
  }
  M.evalExpr = (text, vars = {}) => {
    const root = (n, line) => { if (n === "var") return vars.var || {}; if (n === "local") return vars.local || {}; if (n === "path") return { module: ".", root: ".", cwd: "/work" }; if (n === "terraform") return { workspace: "default" }; if (n in vars) return vars[n]; fail("Invalid reference", `A reference to "${n}" is not known here. Known: ${Object.keys(vars).map((k) => k + "." + (Object.keys(vars[k])[0] || "")).join(", ")}`, line); };
    if (/^\s*type\((.*)\)\s*$/s.test(text)) return { __type: typeOf(ev(parseExprText(RegExp.$1), { loc: {}, root })) };
    return ev(parseExprText(text), { loc: {}, root });
  };

  /* ---------- printing ---------- */
  const q = (s) => (s.includes("\n") ? "<<-EOT\n" + s.replace(/\n$/, "") + "\nEOT" : JSON.stringify(s));
  function show(v, ind = "") {
    if (v && v.__type) return v.__type;
    if (v instanceof Sens) return "(sensitive value)";
    if (isUnk(v)) return "(known after apply)";
    if (v === null) return "null";
    if (typeof v === "string") return q(v);
    if (typeof v !== "object") return String(v);
    if (Array.isArray(v)) { if (!v.length) return v instanceof TfSet ? "toset([])" : "[]"; const b = "[\n" + Array.from(v, (x) => ind + "  " + show(x, ind + "  ") + ",\n").join("") + ind + "]"; return v instanceof TfSet ? `toset(${b})` : b; }
    const ks = Object.keys(v); if (!ks.length) return "{}";
    const kk = ks.sort().map((k) => (/^[A-Za-z_][\w-]*$/.test(k) ? `"${k}"` : JSON.stringify(k))), w = Math.max(...kk.map((k) => k.length));
    return "{\n" + ks.map((k, i) => `${ind}  ${kk[i].padEnd(w)} = ${show(v[k], ind + "  ")}\n`).join("") + ind + "}";
  }
  M.show = (v) => show(v);

  /* ---------- the pretend providers ----------
     force: changing it means destroy + create.  computed: made up by the cloud after create. */
  let seq = 0;
  const hex = (n) => { let s = ""; while (s.length < n) s += sha("x" + ++seq + Math.random()); return s.slice(0, n); };
  const PETS = ["brave-otter", "jolly-panda", "tidy-heron", "quick-badger", "lucky-moose", "sunny-gecko"];
  const ip = () => `3.${20 + (seq % 60)}.${(seq * 7) % 250}.${(seq * 13) % 250}`;
  const CAT = {
    aws_instance: { e: "🖥️", pre: "i-", force: ["ami", "subnet_id", "availability_zone", "key_name"], computed: { public_ip: () => ip(), private_ip: () => `10.0.1.${10 + (++seq % 200)}`, arn: (id) => `arn:aws:ec2:eu-west-1:123456789012:instance/${id}` }, req: ["ami", "instance_type"] },
    aws_vpc: { e: "🌐", pre: "vpc-", force: ["cidr_block"], computed: { arn: (id) => `arn:aws:ec2:eu-west-1:123456789012:vpc/${id}` } },
    aws_subnet: { e: "🧱", pre: "subnet-", force: ["vpc_id", "cidr_block", "availability_zone"], computed: {}, req: ["vpc_id"] },
    aws_security_group: { e: "🛡️", pre: "sg-", force: ["name", "description", "vpc_id"], computed: {} },
    aws_s3_bucket: { e: "🪣", id: (a) => a.bucket, force: ["bucket"], computed: { arn: (id) => `arn:aws:s3:::${id}` } },
    aws_db_instance: { e: "🗄️", pre: "db-", force: ["engine", "username", "storage_encrypted", "db_name"], computed: { endpoint: (id, a) => `${a.identifier || id}.c9x.eu-west-1.rds.amazonaws.com:5432` }, slow: true },
    aws_lb: { e: "⚖️", pre: "alb-", force: ["name", "load_balancer_type"], computed: { dns_name: (id, a) => `${a.name || id}-1234.eu-west-1.elb.amazonaws.com` } },
    aws_iam_user: { e: "👤", id: (a) => a.name, force: [], computed: { arn: (id) => `arn:aws:iam::123456789012:user/${id}` } },
    azurerm_resource_group: { e: "📁", id: (a) => `/subscriptions/0000/resourceGroups/${a.name}`, force: ["name", "location"], computed: {}, req: ["name", "location"] },
    azurerm_storage_account: { e: "🪣", id: (a) => `…/storageAccounts/${a.name}`, force: ["name", "location", "resource_group_name"], computed: { primary_blob_endpoint: (id, a) => `https://${a.name}.blob.core.windows.net/` } },
    google_storage_bucket: { e: "🪣", id: (a) => a.name, force: ["name", "location"], computed: { url: (id) => `gs://${id}` }, req: ["name", "location"] },
    google_compute_instance: { e: "🖥️", id: (a) => `projects/pie-lodge/zones/${a.zone}/instances/${a.name}`, force: ["name", "zone"], computed: { instance_id: () => String(4e18 + ++seq * 7919) } },
    random_pet: { e: "🐾", id: () => PETS[seq++ % PETS.length], force: ["length", "prefix", "keepers"], computed: {} },
    random_password: { e: "🔑", id: () => "none", force: ["length", "special"], computed: { result: () => new Sens(hex(16)) } },
    local_file: { e: "📄", id: (a) => sha(a.content || ""), force: ["filename", "content"], computed: {}, req: ["filename"] },
    terraform_data: { e: "🧷", pre: "", force: ["triggers_replace"], computed: { output: (id, a) => a.input ?? null } },
  };
  const cat = (t) => CAT[t] || { e: "📦", pre: t.split("_").slice(1).join("-").slice(0, 8) + "-", force: ["name"], computed: {} };
  M.catalog = CAT;
  M.icon = (t) => cat(t).e;
  const DATA = {
    aws_ami: () => ({ id: "ami-0abc1234ubuntu24", name: "ubuntu-noble-24.04", architecture: "x86_64" }), aws_region: () => ({ name: "eu-west-1", region: "eu-west-1" }), aws_caller_identity: () => ({ account_id: "123456789012" }),
    aws_availability_zones: () => ({ names: ["eu-west-1a", "eu-west-1b", "eu-west-1c"] }), aws_vpc: (a) => ({ id: "vpc-0shared", cidr_block: "10.9.0.0/16", ...a }),
  };
  const META = ["count", "for_each", "provider", "depends_on"];

  /* ---------- a session: code + state + cloud ---------- */
  M.session = function () {
    const s = { state: { serial: 0, resources: {}, outputs: {} }, cloud: {} };

    function load(code, vars) {
      const body = M.parse(code);
      const C = { res: {}, data: {}, vars: {}, locals: {}, outs: {}, moved: [], removed: [], imports: [], checks: [] };
      Object.keys(body.attrs).forEach((k) => fail("Unsupported argument", `An argument named "${k}" is not expected here. Top-level things are always blocks.`, body.attrs[k].line));
      body.blocks.forEach((b) => {
        const [a, n] = b.labels;
        const need = (c, what) => { if (b.labels.length !== c) fail(`Missing ${what} for ${b.type}`, `All ${b.type} blocks must have ${c} label${c === 1 ? "" : "s"} (${what}).`, b.line); };
        if (b.type === "resource") { need(2, "type, name"); const k = `${a}.${n}`; if (C.res[k]) fail("Duplicate resource", `A ${a} resource named "${n}" was already declared. Resource names must be unique per type in each module.`, b.line); C.res[k] = { b, type: a, name: n }; }
        else if (b.type === "data") { need(2, "type, name"); C.data[`${a}.${n}`] = { b, type: a, name: n }; }
        else if (b.type === "variable") { need(1, "name"); C.vars[a] = b; }
        else if (b.type === "output") { need(1, "name"); C.outs[a] = b; }
        else if (b.type === "locals") Object.assign(C.locals, b.body.attrs);
        else if (b.type === "moved" || b.type === "removed" || b.type === "import") (b.type === "import" ? C.imports : C[b.type]).push(b);
        else if (b.type === "terraform" || b.type === "provider" || b.type === "check") { /* accepted, not needed here */ }
        else if (b.type === "module") fail("Module blocks don't work in this toy", "The playground is a single folder. Everything else about your code is fine.", b.line);
        else fail("Unsupported block type", `Blocks of type "${b.type}" are not expected here.${did(b.type, ["resource", "variable", "output", "locals", "data", "provider", "terraform", "moved", "removed", "import"])}`, b.line);
      });
      return C;
    }
    const refText = (e) => (e.k === "var" ? e.n : e.k === "get" ? refText(e.a) + "." + e.n : e.k === "idx" ? `${refText(e.a)}[${e.i.k === "lit" ? (typeof e.i.v === "string" ? JSON.stringify(e.i.v) : e.i.v) : "?"}]` : "?");

    /* which resources does this block mention? */
    function deps(body, C, seen = new Set()) {
      const out = new Set();
      const walk = (e) => {
        if (!e || typeof e !== "object") return;
        if (Array.isArray(e)) return e.forEach(walk);
        if (e.k === "get" && e.a.k === "var") {
          const k = `${e.a.n}.${e.n}`;
          if (C.res[k]) out.add(k);
          if (e.a.n === "local" && C.locals[e.n] && !seen.has(k)) { seen.add(k); walk(C.locals[e.n].e); }
        }
        if (e.k === "get" && e.a.k === "get" && e.a.a.k === "var" && e.a.a.n === "data") { const d = C.data[`${e.a.n}.${e.n}`]; if (d && !seen.has(d)) { seen.add(d); deps(d.b.body, C, seen).forEach((x) => out.add(x)); } }
        Object.values(e).forEach(walk);
      };
      const bd = (b) => { Object.values(b.attrs).forEach((a) => walk(a.e)); b.blocks.forEach((x) => bd(x.body)); };
      bd(body);
      return out;
    }
    function order(C) {
      const g = {}; Object.keys(C.res).forEach((k) => { g[k] = deps(C.res[k].b.body, C); g[k].delete(k); });
      const done = [], st = {}, stack = [];
      const visit = (k) => { if (st[k] === 2) return; if (st[k] === 1) fail("Cycle: " + stack.slice(stack.indexOf(k)).concat(k).join(" → "), "These resources each need the other one to exist first, so there is no possible order.", C.res[k].b.line); st[k] = 1; stack.push(k); [...g[k]].sort().forEach(visit); stack.pop(); st[k] = 2; done.push(k); };
      Object.keys(C.res).sort().forEach(visit);
      return { order: done, graph: g };
    }
    s.graph = (code) => { const C = load(code, {}); const r = order(C); return { order: r.order, edges: Object.fromEntries(Object.entries(r.graph).map(([k, v]) => [k, [...v]])) }; };

    /* ---------- plan ---------- */
    s.refresh = function (st) { // compare notebook with the real world
      const notes = [];
      Object.entries(st.resources).forEach(([addr, r]) => {
        const real = s.cloud[r.id];
        if (!real) { notes.push({ addr, gone: true }); delete st.resources[addr]; return; }
        const ch = Object.keys(real.attrs).filter((k) => !eq(real.attrs[k], r.attrs[k]));
        if (ch.length) { notes.push({ addr, ch: ch.map((k) => [k, r.attrs[k], real.attrs[k]]) }); r.attrs = { ...r.attrs, ...real.attrs }; }
      });
      return notes;
    };

    function build(code, o) {
      const C = load(code, o.vars || {});
      const st = { serial: s.state.serial, resources: {}, outputs: { ...s.state.outputs } };
      Object.entries(s.state.resources).forEach(([k, v]) => (st.resources[k] = { ...v, attrs: { ...v.attrs } }));
      const drift = o.refresh === false ? [] : s.refresh(st);
      const done = {}; // address without index → {list|map|single of attrs}
      const changes = [];
      const varVal = {}, locVal = {}, busy = new Set();
      const scope = (loc = {}) => ({ loc, root: (n, line) => rootRef(n, line) });
      const conv = (v, t) => { const ty = t && (t.e.k === "var" ? t.e.n : t.e.k === "call" ? t.e.f : ""); if (v === null || isUnk(v)) return v; if (ty === "number") return F.tonumber(v); if (ty === "string") return F.tostring(v); if (ty === "bool") return F.tobool(v); if (ty === "set") return F.toset(v); if (ty === "list" && !Array.isArray(v)) fail("Invalid value for input variable", "list required."); if (ty === "map" && !isObj(v)) fail("Invalid value for input variable", "map required."); return v; };
      const rootRef = (n, line) => {
        if (n === "var") return { __ref: 1, get: (k, l) => {
          if (k in varVal) return varVal[k];
          const b = C.vars[k]; if (!b) fail("Reference to undeclared input variable", `An input variable with the name "${k}" has not been declared.${did(k, Object.keys(C.vars)) || ` This variable can be declared with a variable "${k}" {} block.`}`, l);
          let v;
          if (o.vars && k in o.vars) v = o.vars[k]; else if (b.body.attrs.default) v = ev(b.body.attrs.default.e, scope()); else fail("No value for required variable", `The root module input variable "${k}" is not set, and has no default value. Use a -var or -var-file command line option to provide a value for this variable.`, b.line);
          try { v = conv(v, b.body.attrs.type); } catch (x) { x.title = "Invalid value for input variable"; x.detail = `The given value is not suitable for var.${k} declared here: ${x.detail}`; x.line = b.line; throw x; }
          const sens = b.body.attrs.sensitive && ev(b.body.attrs.sensitive.e, scope()) === true;
          varVal[k] = sens ? new Sens(v) : v;
          b.body.blocks.filter((x) => x.type === "validation").forEach((x) => { if (bare(ev(x.body.attrs.condition.e, scope())) !== true) fail("Invalid value for variable", `${str(ev(x.body.attrs.error_message.e, scope()))}\n\nThis was checked by the validation rule at line ${x.line}.`, b.line); });
          return varVal[k];
        } };
        if (n === "local") return { __ref: 1, get: (k, l) => {
          if (k in locVal) return locVal[k];
          if (!C.locals[k]) fail("Reference to undeclared local value", `A local value with the name "${k}" has not been declared.${did(k, Object.keys(C.locals))}`, l);
          if (busy.has(k)) fail("Self-referencing local value", `Local value local.${k} cannot use its own result as part of its expression.`, l);
          busy.add(k); return (locVal[k] = ev(C.locals[k].e, scope()));
        } };
        if (n === "data") return { __ref: 1, get: (t) => ({ __ref: 1, get: (nm, l) => {
          const d = C.data[`${t}.${nm}`]; if (!d) fail("Reference to undeclared resource", `A data resource "${t}" "${nm}" has not been declared in the root module.`, l);
          const a = evalBody(d.b.body, {}); return { id: `${t}-found`, ...a, ...(DATA[t] ? DATA[t](a) : {}) };
        } }) };
        if (n === "path") return { module: ".", root: ".", cwd: "/work" };
        if (n === "terraform") return { workspace: o.workspace || "default" };
        if (n === "each" || n === "count" || n === "self") fail(`Reference to "${n}" in non-repeating context`, n === "each" ? 'The "each" object can be used only in blocks with the "for_each" argument set.' : n === "count" ? 'The "count" object can only be used in blocks when the "count" argument is set.' : "self can only be used in provisioners and postconditions.", line);
        return { __ref: 1, get: (nm, l) => {
          const k = `${n}.${nm}`;
          if (!C.res[k]) fail(n.includes("_") ? "Reference to undeclared resource" : "Invalid reference", n.includes("_") ? `A managed resource "${n}" "${nm}" has not been declared in the root module.${did(k, Object.keys(C.res))}` : `A reference to a resource type must be followed by at least one attribute access. "${n}" is not var, local, data or a resource type. Did you forget the quotes around a string?`, l);
          if (!(k in done)) fail("Cycle", `${k} is needed before it can exist.`, l);
          return done[k];
        } };
      };
      const evalBody = (b, loc, skip = []) => {
        const S = scope(loc), out = {};
        Object.entries(b.attrs).forEach(([k, a]) => { if (skip.includes(k)) return; try { out[k] = ev(a.e, S); } catch (x) { if (x instanceof TfError && !x.line) x.line = a.line; throw x; } });
        b.blocks.forEach((x) => {
          if (["lifecycle", "provisioner", "connection", "timeouts"].includes(x.type)) return;
          if (x.type === "dynamic") {
            const it = x.labels[0], coll = bare(ev(x.body.attrs.for_each.e, S)); const cont = x.body.blocks.find((c) => c.type === "content");
            if (!cont) fail("Missing content block", 'A dynamic block needs a nested content { … } block.', x.line);
            if (isUnk(coll)) { out[it] = UNK; return; }
            (Array.isArray(coll) ? Array.from(coll, (v, i) => [coll instanceof TfSet ? v : i, v]) : Object.entries(coll)).forEach(([k, v]) => (out[it] = out[it] || []).push(evalBody(cont.body, { ...loc, [it]: { key: k, value: v } })));
            return;
          }
          (out[x.type] = out[x.type] || []).push(evalBody(x.body, loc));
        });
        return out;
      };

      // moved / removed / import
      const strRef = (a) => refText(a.e);
      C.moved.forEach((b) => {
        const f = strRef(b.body.attrs.from), t = strRef(b.body.attrs.to);
        Object.keys(st.resources).forEach((a) => {
          if (a === f || a.startsWith(f + "[")) { const na = t + a.slice(f.length); if (!st.resources[na]) { st.resources[na] = { ...st.resources[a], name: na.replace(/\[.*/, "").split(".").pop(), movedFrom: a }; delete st.resources[a]; } }
        });
      });
      const forget = {};
      C.removed.forEach((b) => { const f = strRef(b.body.attrs.from); const lc = b.body.blocks.find((x) => x.type === "lifecycle"); const d = lc && lc.body.attrs.destroy ? ev(lc.body.attrs.destroy.e, scope()) : true; if (C.res[f]) fail("Removed resource still exists", `This statement declares that ${f} was removed, but it is still declared in configuration.`, b.line); if (d === false) forget[f] = 1; });

      const { order: ord, graph } = order(C);
      const want = {};
      for (const key of ord) {
        const r = C.res[key], { type, name, b } = r, K = cat(type), at = b.body.attrs;
        const lcb = b.body.blocks.find((x) => x.type === "lifecycle"), lc = { cbd: false, pd: false, ign: [], keep: false };
        if (lcb) {
          const la = lcb.body.attrs;
          if (la.create_before_destroy) lc.cbd = ev(la.create_before_destroy.e, scope()) === true;
          if (la.prevent_destroy) lc.pd = ev(la.prevent_destroy.e, scope()) === true;
          if (la.destroy) lc.keep = ev(la.destroy.e, scope()) === false;
          if (la.ignore_changes) lc.ign = la.ignore_changes.e.k === "var" ? "all" : la.ignore_changes.e.v.map(refText);
        }
        (K.req || []).forEach((q) => { if (!at[q]) fail("Missing required argument", `The argument "${q}" is required, but no definition was found.`, b.line); });
        Object.keys(K.computed).concat("id").forEach((c) => { if (at[c] && c !== "id") fail("Value for unconfigurable attribute", `Can't configure a value for "${c}": its value will be decided automatically based on the result of applying this configuration.`, at[c].line); });
        let inst;
        if (at.count && at.for_each) fail('Invalid combination of "count" and "for_each"', 'The "count" and "for_each" meta-arguments are mutually-exclusive.', at.count.line);
        if (at.count) {
          const n = bare(ev(at.count.e, scope())); if (isUnk(n)) fail("Invalid count argument", 'The "count" value depends on resource attributes that cannot be determined until apply, so Terraform cannot predict how many instances will be created.', at.count.line);
          const nn = typeof n === "boolean" ? fail("Invalid count argument", "A number is required. Use a conditional: count = var.on ? 1 : 0", at.count.line) : +n;
          inst = Array.from({ length: nn }, (_, i) => [i, { count: { index: i } }, `[${i}]`]);
        } else if (at.for_each) {
          const m = bare(ev(at.for_each.e, scope()));
          if (isUnk(m)) fail("Invalid for_each argument", 'The "for_each" map includes keys derived from resource attributes that cannot be determined until apply, and so Terraform cannot determine the full set of keys that will identify the instances of this resource.', at.for_each.line);
          if (Array.isArray(m) && !(m instanceof TfSet)) fail("Invalid for_each argument", 'The given "for_each" argument value is unsuitable: it must be a map, or set of strings, and you have provided a value of type tuple. (Wrap the list: toset([...]))', at.for_each.line);
          inst = (m instanceof TfSet ? Array.from(m, (v) => [v, v]) : Object.entries(m || {})).map(([k, v]) => [k, { each: { key: k, value: v } }, `["${k}"]`]);
        } else inst = [[null, {}, ""]];
        const bag = at.count ? [] : at.for_each ? {} : null;
        // a resource that gained or lost count/for_each: Terraform moves x ↔ x[0] by itself
        if (at.count && st.resources[key] && !st.resources[key + "[0]"]) { st.resources[key + "[0]"] = { ...st.resources[key], movedFrom: key }; delete st.resources[key]; }
        if (!at.count && !at.for_each && !st.resources[key] && st.resources[key + "[0]"]) { st.resources[key] = { ...st.resources[key + "[0]"], movedFrom: key + "[0]" }; delete st.resources[key + "[0]"]; }
        inst.forEach(([ik, loc, suf]) => {
          const addr = key + suf, conf = evalBody(b.body, loc, META);
          Object.keys(conf).forEach((k) => conf[k] === null && delete conf[k]);
          want[addr] = 1;
          let old = st.resources[addr];
          const imp = C.imports.find((x) => strRef(x.body.attrs.to) === addr);
          if (imp && !old) { const id = ev(imp.body.attrs.id.e, scope()); const real = s.cloud[id]; if (!real) fail("Cannot import non-existent remote object", `While attempting to import an existing object to "${addr}", the provider detected that no object exists with the given id.`, imp.line); old = { type, name, id, attrs: { ...real.attrs }, imported: true }; st.resources[addr] = old; }
          const repl = (o.replace || []).includes(addr);
          if (!old) {
            const a = { ...conf }; Object.keys(K.computed).forEach((c) => (a[c] = UNK)); a.id = UNK;
            changes.push({ act: "create", addr, type, name, after: a, conf, lc, deps: [...graph[key]] });
            put(a);
          } else {
            const diff = []; let force = repl;
            new Set([...Object.keys(conf), ...Object.keys(old.conf || {})]).forEach((k) => {
              if (lc.ign === "all" || lc.ign.some((x) => x === k || x.startsWith(k + ".") || x.startsWith(k + "["))) return;
              const nv = k in conf ? conf[k] : null, ov = old.attrs[k] ?? null;
              if (!eq(nv, ov)) { const f = K.force.includes(k); if (f) force = true; diff.push({ k, ov, nv, f }); }
            });
            if (lc.ign === "all" || lc.ign.length) (lc.ign === "all" ? Object.keys(conf) : lc.ign).forEach((k) => { if (k in old.attrs && k in conf) conf[k] = old.attrs[k]; });
            if (!diff.length && !force) { if (old.movedFrom || old.imported) changes.push({ act: old.imported ? "import" : "move", addr, type, name, from: old.movedFrom, id: old.id, after: old.attrs, conf, lc }); put({ ...old.attrs, id: old.id }); }
            else {
              if (force && lc.pd) fail("Instance cannot be destroyed", `Resource ${key} has lifecycle.prevent_destroy set, but the plan calls for this resource to be destroyed. To avoid this error and continue with the plan, either disable lifecycle.prevent_destroy or reduce the scope of the plan using the -target option.`, b.line);
              const a = { ...old.attrs, ...conf, id: old.id }; if (force) { a.id = UNK; Object.keys(K.computed).forEach((c) => (a[c] = UNK)); }
              changes.push({ act: force ? "replace" : "update", addr, type, name, diff, before: old.attrs, id: old.id, after: a, conf, lc, from: old.movedFrom, repl, imported: old.imported, deps: [...graph[key]] });
              put(a);
            }
          }
          function put(a) { if (bag === null) done[key] = a; else bag[ik] = a; }
        });
        if (bag !== null) done[key] = bag;
      }
      // in the notebook but no longer in the code → destroy (or forget)
      Object.keys(st.resources).forEach((addr) => {
        if (want[addr]) return;
        const r = st.resources[addr], base = addr.replace(/\[.*$/, "");
        if (forget[base] || (r.keep)) changes.push({ act: "forget", addr, type: r.type, name: r.name, id: r.id, before: r.attrs });
        else changes.push({ act: "delete", addr, type: r.type, name: r.name, id: r.id, before: r.attrs, why: C.res[base] ? (/\["/.test(addr) ? `because key ${addr.match(/\[.*\]/)[0]} is not in for_each map` : `because index ${addr.match(/\[.*\]/)?.[0]} is out of range for count`) : `because ${base} is not in configuration` });
      });
      // create_before_destroy is contagious: whatever such a resource stands on must also be created first
      for (let more = true; more; ) { more = false; changes.forEach((c) => { if (c.act !== "replace" || !c.lc.cbd) return; changes.forEach((d) => { if (d.act === "replace" && !d.lc.cbd && c.deps.includes(d.addr.replace(/\[.*/, ""))) { d.lc.cbd = true; more = true; } }); }); }
      const outs = {};
      Object.entries(C.outs).forEach(([k, b]) => {
        if (!b.body.attrs.value) fail("Missing required argument", 'The argument "value" is required, but no definition was found.', b.line);
        const v = ev(b.body.attrs.value.e, scope()), se = b.body.attrs.sensitive && ev(b.body.attrs.sensitive.e, scope()) === true;
        if (v instanceof Sens && !se) fail("Output refers to sensitive values", "To reduce the risk of accidentally exporting sensitive data that was intended to be only internal, Terraform requires that any root module output containing sensitive data be explicitly marked as sensitive, to confirm your intent.\n\nIf you do intend to export this data, annotate the output value as sensitive by adding the following argument:\n    sensitive = true", b.line);
        outs[k] = se ? new Sens(bare(v)) : v;
      });
      return { C, st, changes, drift, outs, evalWith: (e) => ev(e, scope()), evalOuts: (final) => { Object.keys(done).forEach((k) => delete done[k]); Object.assign(done, final); Object.keys(locVal).forEach((k) => delete locVal[k]); busy.clear(); const r = {}; Object.entries(C.outs).forEach(([k, b]) => { const v = ev(b.body.attrs.value.e, scope()); r[k] = b.body.attrs.sensitive ? new Sens(bare(v)) : v; }); return r; }, reEval: (key, loc) => evalBody(C.res[key].b.body, loc, META), done };
    }

    /* ---------- text like the real CLI ---------- */
    const SYM = { create: "+", update: "~", replace: "-/+", delete: "-" };
    const nest = (v, sy, ind) => show(v, ind).split("\n").map((l, i) => { const m = i && l.match(/^(\s*)(\S.*)$/); return m && !/^[}\]]/.test(m[2]) ? `${m[1]}${sy} ${m[2]}` : l; }).join("\n");
    function render(p) {
      const L = [];
      const real = p.drift.filter((d) => p.st);
      if (real.length) {
        L.push("Note: Objects have changed outside of Terraform", "");
        real.forEach((d) => { if (d.gone) L.push(`  # ${d.addr} has been deleted`); else { L.push(`  # ${d.addr} has changed`); d.ch.forEach(([k, a, b]) => L.push(`      ~ ${k} = ${show(a, "        ")} -> ${show(b, "        ")}`)); } });
        L.push("", "─────────────────────────────────────────────", "");
      }
      const ch = p.changes;
      const n = { add: 0, chg: 0, del: 0, imp: 0, fg: 0 };
      ch.forEach((c) => { if (c.act === "create") n.add++; if (c.act === "update") n.chg++; if (c.act === "replace") { n.add++; n.del++; } if (c.act === "delete") n.del++; if (c.act === "import" || c.imported) n.imp++; if (c.act === "forget") n.fg++; });
      const real2 = ch.filter((c) => c.act !== "move");
      const outCh = Object.keys({ ...s.state.outputs, ...p.outs }).filter((k) => !eq(p.outs[k] ?? null, s.state.outputs[k] ?? null));
      if (!real2.length && !ch.length && !outCh.length) { L.push("No changes. Your infrastructure matches the configuration.", "", "Terraform has compared your real infrastructure against your configuration", "and found no differences, so no changes are needed."); return { text: L.join("\n"), n, empty: true }; }
      const used = new Set(ch.map((c) => c.act));
      if (["create", "update", "replace", "delete"].some((u) => used.has(u))) {
        L.push("Resource actions are indicated with the following symbols:");
        if (used.has("create")) L.push("  + create"); if (used.has("update")) L.push("  ~ update in-place"); if (used.has("delete")) L.push("  - destroy");
        if (used.has("replace")) L.push(ch.some((c) => c.act === "replace" && c.lc.cbd) ? "+/- create replacement and then destroy" : "-/+ destroy and then create replacement");
        L.push("", "Terraform will perform the following actions:", "");
      }
      ch.slice().sort((a, b) => (a.addr < b.addr ? -1 : 1)).forEach((c) => {
        const head = { create: "will be created", update: "will be updated in-place", replace: c.repl ? "will be replaced, as requested" : "must be replaced", delete: "will be destroyed", move: `has moved to ${c.addr}`, import: "will be imported", forget: "will no longer be managed by Terraform, but will not be destroyed" }[c.act];
        if (c.act === "move") { L.push(`  # ${c.from} ${head}`, ""); return; }
        L.push(`  # ${c.addr} ${head}`);
        if (c.why) L.push(`  # (${c.why})`);
        if (c.from) L.push(`  # (moved from ${c.from})`);
        if (c.act === "import" || c.act === "forget") { L.push(`    resource "${c.type}" "${c.name}" {`, `        id = ${show(c.id)}`, "    }", ""); return; }
        const sy = c.act === "replace" && c.lc.cbd ? "+/-" : SYM[c.act];
        L.push(`${sy.padStart(3)} resource "${c.type}" "${c.name}" {`);
        const row = (m, k, w, t) => L.push(`      ${m} ${k.padEnd(w)} = ${t}`);
        if (c.act === "create" || c.act === "delete") {
          const a = c.act === "create" ? c.after : { ...c.before, id: c.id }, ks = Object.keys(a).sort(), w = Math.max(...ks.map((k) => k.length)), m = sy;
          ks.forEach((k) => row(m, k, w, nest(a[k], m, "        ") + (c.act === "delete" ? " -> null" : "")));
        } else {
          const extra = c.act === "replace" ? Object.keys(c.after).filter((k) => isUnk(c.after[k]) && !c.diff.some((d) => d.k === k)).map((k) => ({ k, ov: k === "id" ? c.id : c.before[k], nv: UNK })) : [];
          const ds = c.diff.concat(extra).sort((a, b) => (a.k < b.k ? -1 : 1)), w = Math.max(...ds.map((d) => d.k.length), 2);
          ds.forEach((d) => {
            const m = d.ov === null ? "+" : d.nv === null ? "-" : "~";
            if (isObj(bare(d.ov)) && isObj(bare(d.nv))) { const o1 = bare(d.ov), n1 = bare(d.nv); L.push(`      ~ ${d.k.padEnd(w)} = {`); const ks = [...new Set([...Object.keys(o1), ...Object.keys(n1)])].sort(), w2 = Math.max(...ks.map((k) => k.length + 2)); ks.forEach((k) => { if (eq(o1[k], n1[k])) return; L.push(!(k in o1) ? `          + ${`"${k}"`.padEnd(w2)} = ${show(n1[k], "            ")}` : !(k in n1) ? `          - ${`"${k}"`.padEnd(w2)} = ${show(o1[k], "            ")} -> null` : `          ~ ${`"${k}"`.padEnd(w2)} = ${show(o1[k], "            ")} -> ${show(n1[k], "            ")}`); }); L.push("        }" + (d.f ? " # forces replacement" : "")); }
            else row(m, d.k, w, (d.ov === null ? show(d.nv, "        ") : `${show(d.ov, "        ")} -> ${show(d.nv, "        ")}`) + (d.f ? " # forces replacement" : ""));
          });
          const same = Object.keys(c.before).filter((k) => !ds.some((d) => d.k === k)).length;
          if (same) L.push(`        # (${same} unchanged attribute${same > 1 ? "s" : ""} hidden)`);
        }
        L.push("    }", "");
      });
      L.push(`Plan: ${n.imp ? n.imp + " to import, " : ""}${n.add} to add, ${n.chg} to change, ${n.del} to destroy.${n.fg ? ` ${n.fg} to forget.` : ""}`);
      if (outCh.length) { L.push("", "Changes to Outputs:"); const w = Math.max(...outCh.map((k) => k.length)); outCh.forEach((k) => { const a = s.state.outputs[k], b = p.outs[k]; L.push(a === undefined ? `  + ${k.padEnd(w)} = ${show(b, "    ")}` : b === undefined ? `  - ${k.padEnd(w)} = ${show(a, "    ")} -> null` : `  ~ ${k.padEnd(w)} = ${show(a, "    ")} -> ${show(b, "    ")}`); }); }
      return { text: L.join("\n"), n, empty: false };
    }
    M.errText = (e) => `╷\n│ Error: ${e.title}\n│\n${e.line ? `│   on main.tf line ${e.line}:\n│\n` : ""}${String(e.detail).split("\n").map((l) => wrap(l).map((x) => `│ ${x}`).join("\n")).join("\n")}\n╵`;
    const wrap = (l) => { const o = []; let c = ""; l.split(" ").forEach((w) => { if ((c + " " + w).length > 74 && c) { o.push(c); c = w; } else c = c ? c + " " + w : w; }); o.push(c); return o; };

    s.plan = (code, o = {}) => { const p = build(code, o); const r = render(p); return { ...r, changes: p.changes, drift: p.drift, outs: p.outs, p }; };

    s.apply = (code, o = {}) => {
      const p0 = s.plan(code, o), { p } = p0;
      const L = [], st = p.st, n = { add: 0, chg: 0, del: 0, imp: 0 };
      const final = { ...p.done };
      const fin = (addr, a) => { const m = addr.match(/^([^\[]+)(?:\[(.+)\])?$/); if (!m[2]) final[m[1]] = a; else { const k = JSON.parse(m[2]); final[m[1]][k] = a; } };
      const mk = (c) => {
        const K = cat(c.type), m = c.addr.match(/^([^\[]+)(?:\[(.+)\])?$/), k = m[2] !== undefined ? JSON.parse(m[2]) : null;
        Object.assign(p.done, final);
        const loc = k === null ? {} : typeof k === "number" ? { count: { index: k } } : {};
        let conf;
        try { conf = p.reEval(m[1], typeof k === "string" ? { each: { key: k, value: eachVal(p, m[1], k) } } : loc); } catch (x) { conf = c.conf; }
        Object.keys(conf).forEach((q) => conf[q] === null && delete conf[q]);
        const clean = { ...conf };
        const ign = c.lc && c.lc.ign; if (ign && c.before) (ign === "all" ? Object.keys(clean) : ign).forEach((q) => { if (q in c.before) clean[q] = c.before[q]; });
        return { K, conf: clean };
      };
      const eachVal = (p, key, k) => { const fe = p.C.res[key].b.body.attrs.for_each.e; const v = bare(p.evalWith(fe)); return v instanceof TfSet || Array.isArray(v) ? k : v[k]; };
      const t = (c) => (cat(c.type).slow ? "4m12s" : 1 + (c.addr.length % 3) + "s");
      const del = (c) => { L.push(`${c.addr}: Destroying... [id=${c.id}]`); delete s.cloud[c.id]; delete st.resources[c.addr]; L.push(`${c.addr}: Destruction complete after ${t(c)}`); n.del++; };
      const create = (c) => {
        L.push(`${c.addr}: Creating...`);
        const { K, conf } = mk(c);
        const id = K.id ? K.id(conf) : K.pre + hex(8);
        if (K.id && c.type.includes("bucket") && s.cloud[id] && s.cloud[id].owner !== c.addr) { const e = new TfError(`creating ${c.type.startsWith("aws") ? "S3 Bucket" : "bucket"} (${id}): already exists`, `An object with this name already exists in the cloud, but it is not in the state. Import it, or pick another name.`, p.C.res[c.addr.replace(/\[.*/, "")].b.line); e.partial = L; commit(); throw e; }
        const attrs = { ...conf }; Object.entries(K.computed).forEach(([k, f]) => (attrs[k] = f(id, conf)));
        s.cloud[id] = { type: c.type, attrs: { ...attrs }, owner: c.addr };
        st.resources[c.addr] = { type: c.type, name: c.name, id, attrs, conf, keep: c.lc.keep };
        fin(c.addr, { ...attrs, id });
        L.push(`${c.addr}: Creation complete after ${t(c)} [id=${id}]`); n.add++;
      };
      const commit = () => { st.serial = s.state.serial + 1; Object.values(st.resources).forEach((r) => { delete r.movedFrom; delete r.imported; }); s.state = st; };
      p.changes.filter((c) => c.act === "forget").forEach((c) => { delete st.resources[c.addr]; if (s.cloud[c.id]) s.cloud[c.id].owner = null; L.push(`${c.addr}: Forgotten (still running in the cloud) [id=${c.id}]`); });
      // things to destroy go first, the ones that depend on others before what they depend on
      p.changes.filter((c) => c.act === "delete").reverse().forEach(del);
      p.changes.filter((c) => c.act === "replace" && !c.lc.cbd).slice().reverse().forEach((c) => { del(c); });
      const deposed = [];
      p.changes.forEach((c) => {
        if (c.act === "create") create(c);
        else if (c.act === "replace") {
          if (c.lc.cbd) { const oldId = c.id; create(c); deposed.unshift(() => { L.push(`${c.addr} (deposed object ${hex(8)}): Destroying... [id=${oldId}]`); if (st.resources[c.addr].id !== oldId) delete s.cloud[oldId]; L.push(`${c.addr}: Destruction complete after ${t(c)}`); n.del++; }); } else create(c);
        } else if (c.act === "update") {
          L.push(`${c.addr}: Modifying... [id=${c.id}]`);
          const { K, conf } = mk(c), r = st.resources[c.addr];
          const attrs = { ...r.attrs, ...conf }; c.diff.forEach((d) => { if (d.nv === null) delete attrs[d.k]; });
          if (K.computed.output) attrs.output = attrs.input;
          r.attrs = attrs; r.conf = conf; r.keep = c.lc.keep; s.cloud[c.id] = { type: c.type, attrs: { ...attrs }, owner: c.addr };
          fin(c.addr, { ...attrs, id: c.id });
          L.push(`${c.addr}: Modifications complete after ${t(c)} [id=${c.id}]`); n.chg++;
          if (c.imported) n.imp++;
        } else if (c.act === "import") { const r = st.resources[c.addr]; r.conf = c.conf; s.cloud[c.id].owner = c.addr; n.imp++; L.push(`${c.addr}: Importing... [id=${c.id}]`, `${c.addr}: Import complete [id=${c.id}]`); }
      });
      deposed.forEach((f) => f());
      commit();
      s.state.outputs = p.evalOuts(final);
      L.push("", p0.empty ? "Apply complete! Resources: 0 added, 0 changed, 0 destroyed." : `Apply complete! Resources: ${n.imp ? n.imp + " imported, " : ""}${n.add} added, ${n.chg} changed, ${n.del} destroyed.`);
      const ok = Object.keys(s.state.outputs);
      if (ok.length) { const w = Math.max(...ok.map((k) => k.length)); L.push("", "Outputs:", ""); ok.forEach((k) => { const v = s.state.outputs[k]; L.push(`${k.padEnd(w)} = ${v instanceof Sens ? "<sensitive>" : show(v)}`); }); }
      return { text: L.join("\n"), plan: p0.text, empty: p0.empty, n };
    };
    s.destroy = () => {
      const L = [], ks = Object.keys(s.state.resources).reverse();
      ks.forEach((k) => { const r = s.state.resources[k]; if (s.cloud[r.id]) { L.push(`${k}: Destroying... [id=${r.id}]`, `${k}: Destruction complete after 1s`); delete s.cloud[r.id]; } });
      s.state = { serial: s.state.serial + 1, resources: {}, outputs: {} };
      L.push("", `Destroy complete! Resources: ${ks.length} destroyed.`);
      return { text: L.join("\n") };
    };
    return s;
  };
})();
