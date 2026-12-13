/* =========================================================
   MiniMCU: a pretend microcontroller that runs real C.
   - MiniMCU.compile(src) → { ok, error, asm, code, data, ram, flash, map, funcs }
       a small C compiler (ints, pointers, arrays, structs, enums, switch, #define…)
       that writes ARM-flavoured "Pip-32" assembly
   - new MiniMCU.Machine(prog) → an emulator: m.run(ms), m.step(), m.press(0, true)…
       flash 0x00000000 (64 KB) · SRAM 0x20000000 (8 KB) · peripherals 0x40000000
       1 instruction = 1 clock tick = 1 µs (1 MHz)
   No DOM in here: js/board.js draws the board. Simplified on purpose.
   ========================================================= */
(function () {
  const MiniMCU = {};
  const FLASH = 0, RAM = 0x20000000, RAM_SIZE = 8192, PER = 0x40000000, FLASH_SIZE = 65536;
  class CErr extends Error { constructor(msg, line) { super(msg); this.line = line; } }

  /* ---------- peripheral registers: name → address ---------- */
  const REGS = (MiniMCU.REGS = {
    GPIO_DIR: 0x40000000, GPIO_OUT: 0x40000004, GPIO_SET: 0x40000008, GPIO_CLR: 0x4000000c, GPIO_TGL: 0x40000010, GPIO_IN: 0x40000014, GPIO_PULL: 0x40000018, GPIO_IRQ: 0x4000001c,
    PWM_DUTY: 0x40001000, PWM_RGB: 0x40001004, PWM_TONE: 0x40001008,
    ADC_CHANNEL: 0x40002000, ADC_DATA: 0x40002004,
    TIMER_CTRL: 0x40003000, TIMER_PRESC: 0x40003004, TIMER_TOP: 0x40003008, TIMER_CNT: 0x4000300c, TIMER_FLAG: 0x40003010,
    UART_DATA: 0x40004000, UART_STATUS: 0x40004004, UART_CTRL: 0x40004008,
    WDT_TIMEOUT: 0x40005000, WDT_FEED: 0x40005004,
    SYS_MS: 0x40006000, SYS_CAUSE: 0x40006004, SYS_REBOOT: 0x40006008,
  });
  const REGNAME = Object.fromEntries(Object.entries(REGS).map(([k, v]) => [v, k]));
  MiniMCU.REGNAME = REGNAME;
  const CONSTS = { LOW: 0, HIGH: 1, OUTPUT: 1, INPUT: 0, BTN_A: 8, BTN_B: 9, KNOB: 0, LIGHT: 1, TEMP: 2, NULL: 0, true: 1, false: 0,
    TIMER_ENABLE: 1, TIMER_IRQ: 2, RESET_POWER: 0, RESET_WATCHDOG: 1, RESET_FAULT: 2, RESET_SOFTWARE: 3 };

  /* ---------- library functions the chip "already has" in ROM ---------- */
  const LIB = (MiniMCU.LIB = {
    delay_ms: [1], millis: [0], led_on: [1], led_off: [1], led_toggle: [1], led_write: [1], button_pressed: [1], lamp: [1], lamp_color: [3], tone: [1],
    adc_read: [1], print: [1], print_int: [1], printf: [-1], timer_start: [1], watchdog_start: [1], watchdog_feed: [0], nvm_read: [1], nvm_write: [2],
    reset_cause: [0], reboot: [0], uart_getc: [0], button_irq: [1], __WFI: [0], __enable_irq: [0], __disable_irq: [0], __NOP: [0],
  });

  const utf8 = (MiniMCU.utf8 = (s) => unescape(encodeURIComponent(s))); // text in flash is stored as UTF-8 bytes

  /* =====================================================  compiler  */
  const T = { int: { k: "int", size: 4, s: true }, uint: { k: "int", size: 4, s: false }, void: { k: "void", size: 0 } };
  const ptr = (to) => ({ k: "ptr", size: 4, to }), arr = (of, n) => ({ k: "arr", of, n, size: of.size * n });
  const BASE = {
    int8_t: { k: "int", size: 1, s: true }, uint8_t: { k: "int", size: 1, s: false }, int16_t: { k: "int", size: 2, s: true }, uint16_t: { k: "int", size: 2, s: false },
    int32_t: T.int, uint32_t: T.uint, size_t: T.uint, bool: { k: "int", size: 1, s: false, bool: true }, _Bool: { k: "int", size: 1, s: false, bool: true },
  };
  const TYPEKW = new Set(["int", "char", "short", "long", "unsigned", "signed", "void", "struct", "enum", "const", "volatile", "static", "extern", "float", "double", "register", "inline"]);

  function lex(src) {
    const out = [], macros = {};
    macros.BIT = { args: ["n"], body: [["p", "("], ["n", 1, true], ["p", "<<"], ["p", "("], ["i", "n"], ["p", ")"], ["p", ")"]].map(([t, v, u]) => ({ t, v, u })) };
    src = src.replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, " "));
    const RX = /\s+|\/\/.*|(0[xX][0-9a-fA-F]+|0[bB][01]+|\d+)([uUlL]*)(\.\d*f?)?|([A-Za-z_]\w*)|"((?:[^"\\]|\\.)*)"|'((?:[^'\\]|\\.)+)'|(<<=|>>=|->|\+\+|--|<<|>>|<=|>=|==|!=|&&|\|\||[-+*/%&|^]=|[-+*/%&|^~!<>=?:;,.(){}[\]])|(.)/y;
    const ESC = { n: "\n", t: "\t", r: "\r", 0: "\0", "\\": "\\", '"': '"', "'": "'" };
    const un = (s) => s.replace(/\\x([0-9a-fA-F]{2})|\\(.)/g, (_, h, c) => (h ? String.fromCharCode(parseInt(h, 16)) : ESC[c] ?? c));
    const toks = (line, n) => {
      const r = []; RX.lastIndex = 0; let m;
      while (RX.lastIndex < line.length && (m = RX.exec(line))) {
        if (m[1] !== undefined) { if (m[3]) throw new CErr("Numbers with a decimal point need a floating-point unit, and this tiny chip has none. Use whole numbers (millivolts instead of volts).", n); r.push({ t: "n", v: Number(m[1]), u: /u/i.test(m[2]) || Number(m[1]) > 0x7fffffff, line: n }); }
        else if (m[4]) r.push({ t: "i", v: m[4], line: n });
        else if (m[5] !== undefined) r.push({ t: "s", v: utf8(un(m[5])), line: n });
        else if (m[6] !== undefined) r.push({ t: "n", v: un(m[6]).charCodeAt(0), line: n });
        else if (m[7]) r.push({ t: "p", v: m[7], line: n });
        else if (m[8]) throw new CErr(`I don't understand the character “${m[8]}” here.`, n);
      }
      return r;
    };
    const expand = (ts, depth = 0) => {
      const r = [];
      if (depth > 20) return ts;
      for (let i = 0; i < ts.length; i++) {
        const t = ts[i], M = t.t === "i" && Object.prototype.hasOwnProperty.call(macros, t.v) && macros[t.v];
        if (!M) { r.push(t); continue; }
        if (!M.args) { r.push(...expand(M.body.map((b) => ({ ...b, line: t.line })), depth + 1)); continue; }
        if (!ts[i + 1] || ts[i + 1].v !== "(") { r.push(t); continue; }
        const as = [[]]; let d = 0; i++;
        for (; i < ts.length; i++) {
          const v = ts[i].t === "p" ? ts[i].v : "";
          if (v === "(") { if (d++) as[as.length - 1].push(ts[i]); }
          else if (v === ")") { if (!--d) break; as[as.length - 1].push(ts[i]); }
          else if (v === "," && d === 1) as.push([]);
          else as[as.length - 1].push(ts[i]);
        }
        r.push(...expand(M.body.flatMap((b) => { const k = b.t === "i" ? M.args.indexOf(b.v) : -1; return k >= 0 ? as[k] || [] : [{ ...b, line: t.line }]; }), depth + 1));
      }
      return r;
    };
    let plain = [];
    src.split("\n").forEach((line, i) => {
      const n = i + 1, pp = line.match(/^\s*#\s*(\w+)\s*(.*)$/);
      if (!pp) { plain.push(...toks(line, n)); return; }
      out.push(...expand(plain)); plain = [];
      if (pp[1] === "include" || pp[1] === "pragma") return;
      if (pp[1] !== "define") throw new CErr(`#${pp[1]} isn't supported on this little board. Only #define and #include are.`, n);
      const d = pp[2].match(/^(\w+)(\(([\w\s,]*)\))?\s*(.*)$/);
      if (!d) throw new CErr("That #define looks odd. Try: #define LED 3", n);
      macros[d[1]] = { args: d[2] ? d[3].split(",").map((s) => s.trim()).filter(Boolean) : null, body: toks(d[4], n) };
    });
    out.push(...expand(plain));
    out.push({ t: "e", v: "end of the file", line: src.split("\n").length });
    return out;
  }

  function parse(src) {
    const tk = lex(src); let p = 0;
    const typedefs = { ...BASE }, structs = {}, enums = {};
    const cur = () => tk[p], la = (n = 1) => tk[p + n] || tk[tk.length - 1];
    const is = (v) => cur().v === v && (cur().t === "p" || cur().t === "i");
    const eat = (v) => (is(v) ? (p++, true) : false);
    const need = (v) => {
      if (eat(v)) return;
      const prev = tk[p - 1] || cur();
      throw new CErr(v === ";" ? `A semicolon “;” is missing at the end of line ${prev.line}.` : `I expected “${v}” but found “${cur().v}”.`, v === ";" ? prev.line : cur().line);
    };
    const ident = () => { if (cur().t !== "i") throw new CErr(`I expected a name here, but found “${cur().v}”.`, cur().line); return tk[p++].v; };
    const isType = (t = cur()) => t.t === "i" && (TYPEKW.has(t.v) || Object.prototype.hasOwnProperty.call(typedefs, t.v));

    function baseType() {
      const line = cur().line; let st = {}, sign = null, kind = null, ty = null;
      while (isType()) {
        const v = cur().v;
        if (ty && !["const", "volatile", "static"].includes(v)) break;
        p++;
        if (v === "const") st.const = true; else if (v === "static") st.static = true; else if (v === "volatile") st.volatile = true; else if (v === "extern" || v === "register" || v === "inline") st[v] = true;
        else if (v === "unsigned") sign = false; else if (v === "signed") sign = true;
        else if (v === "float" || v === "double") throw new CErr(`“${v}” needs a floating-point unit, and this tiny chip has none. Use whole numbers: 235 tenths of a degree instead of 23.5.`, line);
        else if (v === "struct") ty = structType(line); else if (v === "enum") { enumType(); ty = T.int; }
        else if (v === "void") ty = T.void;
        else if (["int", "char", "short", "long"].includes(v)) kind = v === "int" && kind ? kind : v;
        else ty = typedefs[v];
      }
      if (!ty) { if (kind === null && sign === null) throw new CErr("I expected a type here, like int or uint8_t.", line); const size = kind === "char" ? 1 : kind === "short" ? 2 : 4; ty = { k: "int", size, s: sign ?? kind !== "char" }; if (size === 4) ty = ty.s ? T.int : T.uint; }
      return { ty, st };
    }
    function structType(line) {
      let name = cur().t === "i" ? ident() : null;
      if (!eat("{")) { if (!structs[name]) structs[name] = { k: "struct", name, size: 0, f: {} }; return structs[name]; }
      const S = (name && structs[name]) || { k: "struct", name, size: 0, f: {} }; if (name) structs[name] = S;
      let off = 0, al = 1;
      while (!eat("}")) {
        const { ty } = baseType();
        do { const d = declarator(ty), a = align(d.ty); off = Math.ceil(off / a) * a; S.f[d.name] = { ty: d.ty, off }; off += d.ty.size; al = Math.max(al, a); } while (eat(","));
        need(";");
      }
      S.size = Math.ceil(off / al) * al; S.al = al;
      return S;
    }
    function enumType() {
      if (cur().t === "i") ident();
      if (!eat("{")) return;
      let v = 0;
      while (!eat("}")) { const n = ident(); if (eat("=")) v = constOf(cond(), cur().line); enums[n] = v++; if (!eat(",")) { need("}"); break; } }
    }
    function declarator(ty) {
      while (eat("*")) { ty = ptr(ty); while (eat("const") || eat("volatile")); }
      const line = cur().line, name = ident(), dims = [];
      while (eat("[")) { dims.push(is("]") ? -1 : constOf(cond(), line)); need("]"); }
      dims.reverse().forEach((n) => (ty = arr(ty, n)));
      return { name, ty, line };
    }
    const constOf = (e, line) => { const c = fold(e); if (c.k !== "num") throw new CErr("This must be a number the compiler already knows.", line); return c.v | 0; };
    const castType = () => { let { ty } = baseType(); while (eat("*")) { ty = ptr(ty); while (eat("const") || eat("volatile")); } return ty; };

    /* expressions */
    const N = (k, o) => ({ k, line: cur().line, ...o });
    function primary() {
      const t = cur();
      if (t.t === "n") { p++; return { k: "num", v: t.v | 0, u: t.u, line: t.line }; }
      if (t.t === "s") { p++; let v = t.v; while (cur().t === "s") v += tk[p++].v; return { k: "str", v, line: t.line }; }
      if (eat("(")) { if (isType()) { const ty = castType(); need(")"); return { k: "cast", ty, e: unary(), line: t.line }; } const e = expr(); need(")"); return e; }
      if (t.t === "i") {
        if (t.v === "sizeof") { p++; need("("); let e; if (isType()) e = { k: "num", v: castType().size, u: true, line: t.line }; else e = { k: "sizeof", e: expr(), line: t.line }; need(")"); return e; }
        p++;
        if (is("(")) { p++; const args = []; if (!eat(")")) { do args.push(assign()); while (eat(",")); need(")"); } return { k: "call", fn: t.v, args, line: t.line }; }
        if (Object.prototype.hasOwnProperty.call(enums, t.v)) return { k: "num", v: enums[t.v], line: t.line };
        return { k: "var", n: t.v, line: t.line };
      }
      throw new CErr(t.t === "e" ? "The file ends too early. Is a closing “}” missing?" : `I didn't expect “${t.v}” here.`, t.line);
    }
    function postfix() {
      let e = primary();
      for (;;) {
        const line = cur().line;
        if (eat("[")) { const i = expr(); need("]"); e = { k: "deref", e: { k: "bin", op: "+", a: e, b: i, line }, line }; }
        else if (eat(".")) e = { k: "mem", e, f: ident(), line };
        else if (eat("->")) e = { k: "mem", e: { k: "deref", e, line }, f: ident(), line };
        else if (is("++") || is("--")) e = { k: "inc", post: true, d: tk[p++].v === "++" ? 1 : -1, e, line };
        else return e;
      }
    }
    function unary() {
      const t = cur();
      if (t.t === "p") {
        if (t.v === "(" && isType(la())) { p++; const ty = castType(); need(")"); return { k: "cast", ty, e: unary(), line: t.line }; }
        if ("-!~+".includes(t.v) && t.v.length === 1) { p++; const e = unary(); return t.v === "+" ? e : { k: "un", op: t.v, e, line: t.line }; }
        if (t.v === "*") { p++; return { k: "deref", e: unary(), line: t.line }; }
        if (t.v === "&") { p++; return { k: "addr", e: unary(), line: t.line }; }
        if (t.v === "++" || t.v === "--") { p++; return { k: "inc", d: t.v === "++" ? 1 : -1, e: unary(), line: t.line }; }
      }
      return postfix();
    }
    const PREC = { "*": 10, "/": 10, "%": 10, "+": 9, "-": 9, "<<": 8, ">>": 8, "<": 7, ">": 7, "<=": 7, ">=": 7, "==": 6, "!=": 6, "&": 5, "^": 4, "|": 3, "&&": 2, "||": 1 };
    function binary(min) {
      let a = unary();
      for (;;) { const t = cur(), q = t.t === "p" && PREC[t.v]; if (!q || q < min) return a; p++; const b = binary(q + 1); a = { k: t.v === "&&" || t.v === "||" ? "log" : "bin", op: t.v, a, b, line: t.line }; }
    }
    function cond() { const c = binary(1); if (!is("?")) return c; const line = cur().line; p++; const a = expr(); need(":"); return { k: "tern", c, a, b: cond(), line }; }
    function assign() {
      const a = cond(), t = cur();
      if (t.t === "p" && /^([-+*/%&|^]|<<|>>)?=$/.test(t.v)) { p++; const b = assign(); return { k: "asg", op: t.v.slice(0, -1), a, b, line: t.line }; }
      return a;
    }
    function expr() { let e = assign(); while (is(",")) { const line = cur().line; p++; e = { k: "comma", a: e, b: assign(), line }; } return e; }

    /* statements */
    const init = () => { if (eat("{")) { const l = []; while (!eat("}")) { if (eat(".")) { const f = ident(); need("="); l.push({ f, e: init() }); } else l.push(init()); if (!eat(",")) { need("}"); break; } } return { k: "list", l }; } return assign(); };
    function localDecl() {
      const line = cur().line, { ty, st } = baseType(), ds = [];
      if (is(";")) { p++; return { k: "block", b: [] }; }
      do { const d = declarator(ty); if (eat("=")) d.init = init(); d.st = st; ds.push(d); } while (eat(","));
      need(";");
      return { k: "decl", ds, line };
    }
    function block() { const b = [], line = cur().line; need("{"); while (!is("}")) { if (cur().t === "e") throw new CErr(`The “{” from line ${line} is never closed with “}”.`, line); b.push(stmt()); } const end = cur().line; p++; return { k: "block", b, line, end }; }
    function stmt() {
      const t = cur(), line = t.line;
      if (is("{")) return block();
      if (eat(";")) return { k: "block", b: [] };
      if (isType()) return localDecl();
      if (eat("if")) { need("("); const c = expr(); need(")"); const a = stmt(); return { k: "if", c, a, b: eat("else") ? stmt() : null, line }; }
      if (eat("while")) { need("("); const c = expr(); need(")"); return { k: "while", c, b: stmt(), line }; }
      if (eat("do")) { const b = stmt(); if (!eat("while")) throw new CErr("A do { … } needs while (…); at the end.", cur().line); need("("); const c = expr(); need(")"); need(";"); return { k: "dowhile", c, b, line }; }
      if (eat("for")) { need("("); const a = is(";") ? (p++, null) : isType() ? localDecl() : (() => { const e = expr(); need(";"); return { k: "expr", e, line }; })(); const c = is(";") ? null : expr(); need(";"); const s = is(")") ? null : expr(); need(")"); return { k: "for", a, c, s, b: stmt(), line }; }
      if (eat("switch")) { need("("); const e = expr(); need(")"); need("{"); const cs = []; while (!eat("}")) { const l = cur().line; if (eat("case")) { const v = constOf(cond(), l); need(":"); cs.push({ v, b: [], line: l }); } else if (eat("default")) { need(":"); cs.push({ d: true, b: [], line: l }); } else { if (!cs.length) throw new CErr("Inside a switch, start with “case …:”.", l); cs[cs.length - 1].b.push(stmt()); } } return { k: "switch", e, cs, line }; }
      if (eat("return")) { const e = is(";") ? null : expr(); need(";"); return { k: "ret", e, line }; }
      if (eat("break")) { need(";"); return { k: "break", line }; }
      if (eat("continue")) { need(";"); return { k: "cont", line }; }
      if (is("else")) throw new CErr("There's an “else” without an “if”. Is there an extra “;” or “}” above?", line);
      const e = expr(); need(";"); return { k: "expr", e, line };
    }
    const prog = { globals: [], funcs: [] };
    while (cur().t !== "e") {
      const line = cur().line;
      if (eat("typedef")) { const { ty } = baseType(); const d = declarator(ty); need(";"); typedefs[d.name] = d.ty; continue; }
      if (!isType()) throw new CErr(cur().v === "}" ? "There's one “}” too many here." : `Outside a function I expect a type, like “int” or “void”, but found “${cur().v}”.`, line);
      const { ty, st } = baseType();
      if (eat(";")) continue;
      let first = true;
      do {
        let t2 = ty; while (eat("*")) t2 = ptr(t2);
        if (first && cur().t === "i" && la().v === "(") {
          const name = ident(), params = []; need("(");
          if (!eat(")")) { if (is("void") && la().v === ")") p++; else do { const b = baseType(), d = declarator(b.ty); if (d.ty.k === "arr") d.ty = ptr(d.ty.of); params.push(d); } while (eat(",")); need(")"); }
          if (eat(";")) { first = null; break; }
          if (params.length > 4) throw new CErr("This little chip passes at most 4 parameters.", line);
          prog.funcs.push({ name, ret: t2, params, body: block(), line }); first = null; break;
        }
        const d = declarator(t2); if (eat("=")) d.init = init(); d.st = st; prog.globals.push(d); first = false;
      } while (eat(","));
      if (first !== null) need(";");
    }
    return prog;
  }
  const align = (t) => (t.k === "arr" ? align(t.of) : t.k === "struct" ? t.al || 4 : t.size || 1);

  /* constant folding */
  function fold(e) {
    if (!e || typeof e !== "object") return e;
    const num = (v, u, line) => ({ k: "num", v: v | 0, u, line });
    if (e.k === "var" && Object.prototype.hasOwnProperty.call(CONSTS, e.n)) return num(CONSTS[e.n], false, e.line);
    if (e.k === "un") { const a = fold(e.e); if (a.k === "num") return num(e.op === "-" ? -a.v : e.op === "~" ? ~a.v : a.v ? 0 : 1, e.op !== "!" && a.u, e.line); return { ...e, e: a }; }
    if (e.k === "cast") { const a = fold(e.e); if (a.k === "num" && e.ty.k === "int") return num(trunc(a.v, e.ty), !e.ty.s && e.ty.size === 4, e.line); return { ...e, e: a }; }
    if (e.k === "bin") { const a = fold(e.a), b = fold(e.b); if (a.k === "num" && b.k === "num") { const u = a.u || b.u; return num(alu(e.op, a.v, b.v, !u), u && !["<", ">", "<=", ">=", "==", "!="].includes(e.op), e.line); } return { ...e, a, b }; }
    return e;
  }
  function trunc(v, ty) { if (ty.bool) return v ? 1 : 0; if (ty.k !== "int" || ty.size === 4) return v | 0; const sh = 32 - ty.size * 8; return ty.s ? (v << sh) >> sh : (v << sh) >>> sh; }
  function alu(op, a, b, s) {
    switch (op) {
      case "+": return (a + b) | 0; case "-": return (a - b) | 0; case "*": return Math.imul(a, b);
      case "/": return !b ? 0 : s ? (a / b) | 0 : ((a >>> 0) / (b >>> 0)) | 0; case "%": return !b ? 0 : s ? a % b | 0 : ((a >>> 0) % (b >>> 0)) | 0;
      case "&": return a & b; case "|": return a | b; case "^": return a ^ b;
      case "<<": return (b >>> 0) > 31 ? 0 : a << b; case ">>": return s ? a >> Math.min(31, b >>> 0) : (b >>> 0) > 31 ? 0 : (a >>> b) | 0;
      case "==": return a === b ? 1 : 0; case "!=": return a !== b ? 1 : 0;
      case "<": return (s ? a < b : a >>> 0 < b >>> 0) ? 1 : 0; case ">": return (s ? a > b : a >>> 0 > b >>> 0) ? 1 : 0;
      case "<=": return (s ? a <= b : a >>> 0 <= b >>> 0) ? 1 : 0; case ">=": return (s ? a >= b : a >>> 0 >= b >>> 0) ? 1 : 0;
    }
  }
  const OPN = { "+": "add", "-": "sub", "*": "mul", "&": "and", "|": "orr", "^": "eor", "<<": "lsl" };
  const NEG = { "==": "!=", "!=": "==", "<": ">=", ">=": "<", ">": "<=", "<=": ">" };
  const CCS = { "==": "eq", "!=": "ne", "<": "lt", ">": "gt", "<=": "le", ">=": "ge" }, CCU = { "==": "eq", "!=": "ne", "<": "lo", ">": "hi", "<=": "ls", ">=": "hs" };

  MiniMCU.compile = function (src) {
    try { return codegen(parse(src)); }
    catch (e) { if (e instanceof CErr) return { ok: false, error: { msg: e.message, line: e.line } }; return { ok: false, error: { msg: "The compiler tripped over this one: " + e.message, line: 1 }, crash: e }; }
  };

  function codegen(prog) {
    const code = [], labels = {}, strs = [], globals = {}, funcs = {}; let ramTop = 0, lab = 0, line = 0;
    const init = []; // [addr, size, value]
    const emit = (op, a, b, c, txt, x) => { code.push({ op, a, b, c, txt, line, x }); return code.length - 1; };
    const L = () => ".L" + ++lab, mark = (l) => { labels[l] = code.length; };
    const H = (v) => (v >= 0 && v < 4096 ? "#" + v : v < 0 && v > -4096 ? "#" + v : "=0x" + (v >>> 0).toString(16));
    const R = (n) => "r" + n;
    const err = (m, e) => { throw new CErr(m, (e && e.line) || line); };
    const place = (ty) => { const a = align(ty); ramTop = Math.ceil(ramTop / a) * a; const at = RAM + ramTop; ramTop += ty.size; if (ramTop > RAM_SIZE - 512) err(`Out of RAM! Your variables need ${ramTop} bytes, and the chip has ${RAM_SIZE} for variables and stack together.`); return at; };
    const str = (s) => { let i = strs.findIndex((x) => x.s === s); if (i < 0) { i = strs.length; strs.push({ s }); } return i; };
    const li = (r, v) => emit("movi", r, v | 0, 0, `${v >= -4096 && v < 4096 ? "mov" : "ldr"}   ${R(r)}, ${H(v | 0)}`);
    const size0 = (d) => { if (d.ty.k === "arr" && d.ty.n < 0) { if (d.init && d.init.k === "list") d.ty = arr(d.ty.of, d.init.l.length); else if (d.init && d.init.k === "str") d.ty = arr(d.ty.of, d.init.v.length + 1); else err(`How long is the array “${d.name}”? Write a number between the [ ].`, d); } };
    const ginit = (at, ty, e) => {
      if (e.k === "list") { if (ty.k === "struct") { const fs = Object.values(ty.f); e.l.forEach((x, i) => { const f = x.f ? ty.f[x.f] : fs[i]; if (!f) err("This struct doesn't have that many fields."); ginit(at + f.off, f.ty, x.f ? x.e : x); }); } else e.l.forEach((x, i) => { if (i >= ty.n) err(`The array has room for ${ty.n}, but you gave it more.`); ginit(at + i * ty.of.size, ty.of, x); }); return; }
      if (e.k === "str" && ty.k === "arr") { [...e.v, "\0"].forEach((c, i) => init.push([at + i, 1, c.charCodeAt(0)])); return; }
      if (e.k === "str") { init.push([at, 4, { str: str(e.v) }]); return; }
      if (e.k === "addr" && e.e.k === "var" && globals[e.e.n]) { init.push([at, 4, globals[e.e.n].at]); return; }
      if (e.k === "var" && globals[e.n] && globals[e.n].ty.k === "arr") { init.push([at, 4, globals[e.n].at]); return; }
      const c = fold(e); if (c.k !== "num") err("A global variable can only start with a fixed number.", e); init.push([at, ty.size, trunc(c.v, ty)]);
    };
    prog.globals.forEach((d) => { line = d.line; size0(d); if (globals[d.name]) err(`“${d.name}” exists twice.`); if (d.ty.k === "void") err("A variable can't be void: void means “nothing”."); globals[d.name] = { ty: d.ty, at: place(d.ty), cst: d.st.const }; if (d.init) ginit(globals[d.name].at, d.ty, d.init); });
    prog.funcs.forEach((f) => { if (funcs[f.name]) { line = f.line; err(`The function “${f.name}” exists twice.`); } if (LIB[f.name]) { line = f.line; err(`“${f.name}” is already a built-in function. Pick another name.`); } funcs[f.name] = f; });
    if (!funcs.main) { line = 1; err("There's no main(). Every firmware needs a main() function: that's where Chip starts."); }

    let F = null; // the current function: { scopes, size, brk, cont }
    const find = (n) => { for (let i = F.scopes.length - 1; i >= 0; i--) if (F.scopes[i][n]) return F.scopes[i][n]; return globals[n] || null; };
    const D = (d, e) => { if (d > 8) err("This calculation is too long for one line. Split it in two.", e); return d; };

    /* load / store by type */
    const LD = (ty) => (ty.size === 1 ? (ty.s ? "ldrsb" : "ldrb") : ty.size === 2 ? (ty.s ? "ldrsh" : "ldrh") : "ldr"), ST = (ty) => (ty.size === 1 ? "strb" : ty.size === 2 ? "strh" : "str");
    const load = (d, base, off, ty, nm) => emit("ld", d, base, off, `${LD(ty).padEnd(5)} ${R(d)}, [${R(base)}${off ? ", #" + off : ""}]`, { ty, nm });
    const store = (s, base, off, ty, nm) => emit("st", s, base, off, `${ST(ty).padEnd(5)} ${R(s)}, [${R(base)}${off ? ", #" + off : ""}]`, { ty, nm });
    const FP = 11;

    /** an lvalue as { base, off, ty }: code for its address goes into register d if needed */
    function lval(e, d) {
      line = e.line || line;
      if (e.k === "var") {
        if (Object.prototype.hasOwnProperty.call(REGS, e.n)) { li(D(d, e), REGS[e.n]); code[code.length - 1].note = e.n; return { base: d, off: 0, ty: T.uint, nm: e.n }; }
        const v = find(e.n);
        if (!v) err(Object.prototype.hasOwnProperty.call(CONSTS, e.n) ? `“${e.n}” is a fixed number. You can't change it.` : funcs[e.n] || LIB[e.n] ? `“${e.n}” is a function. Did you forget the ( )?` : `I don't know “${e.n}”. Did you declare it, and spell it the same way?`, e);
        if (v.at !== undefined) { li(D(d, e), v.at); code[code.length - 1].note = e.n; return { base: d, off: 0, ty: v.ty, cst: v.cst, nm: e.n }; }
        return { base: FP, off: v.off, ty: v.ty, cst: v.cst, nm: e.n };
      }
      if (e.k === "deref") { const t = gen(e.e, d); const ty = t.k === "ptr" || t.k === "arr" ? t.to || t.of : err("Only a pointer or an array can be used with * or [ ].", e); return { base: d, off: 0, ty }; }
      if (e.k === "mem") { const l = lval(e.e, d); if (l.ty.k !== "struct") err(`“.${e.f}” only works on a struct.`, e); const f = l.ty.f[e.f]; if (!f) err(`This struct has no field called “${e.f}”.`, e); return { base: l.base, off: l.off + f.off, ty: f.ty, cst: l.cst, nm: e.f }; }
      err("You can't store something here. The left side must be a variable, a register or *pointer.", e);
    }
    const prom = (t) => (t.k === "int" && t.size < 4 ? T.int : t.k === "arr" ? ptr(t.of) : t);
    const op2 = (op, d, a, b, imm, sg) => {
      let n = OPN[op] || { "/": sg ? "sdiv" : "udiv", "%": sg ? "srem" : "urem", ">>": sg ? "asr" : "lsr" }[op];
      emit(imm ? "alui" : "alu", d, a, b, `${n.padEnd(5)} ${R(d)}, ${R(a)}, ${imm ? "#" + b : R(b)}`, { op, sg });
    };
    const conv = (d, from, to) => { // narrow a register to a small type
      if (to.k === "int" && (to.bool || to.size < 4) && !(from.k === "int" && from.size <= to.size && from.s === to.s && !to.bool)) emit("ext", d, d, 0, to.bool ? `cset  ${R(d)}, ne` : `${(to.s ? "sxt" : "uxt") + (to.size === 1 ? "b" : "h")}  ${R(d)}, ${R(d)}`, { ty: to });
    };
    /** compare and leave a condition for a branch: returns the condition name */
    function cmp(e, d) {
      const a = gen(e.a, d), bf = fold(e.b); let sg, tb;
      if (bf.k === "num") { tb = bf.u ? T.uint : T.int; sg = signed(a, tb); emit("cmpi", d, bf.v, 0, `cmp   ${R(d)}, ${H(bf.v)}`); }
      else { tb = gen(e.b, D(d + 1, e)); sg = signed(a, tb); emit("cmp", d, d + 1, 0, `cmp   ${R(d)}, ${R(d + 1)}`); }
      return sg;
    }
    const signed = (a, b) => { a = prom(a); b = prom(b); return a.k === "int" && b.k === "int" && a.s && b.s; };
    const hasFx = (e) => !!e && typeof e === "object" && (["inc", "call", "asg"].includes(e.k) || Object.keys(e).some((k) => k !== "ty" && e[k] && typeof e[k] === "object" && hasFx(e[k])));
    const CMP = new Set(["==", "!=", "<", ">", "<=", ">="]);
    /** jump to `to` when e is (want) */
    function jump(e, want, to, d) {
      e = fold(e);
      if (e.k === "num") { if (!!e.v === want) emit("b", to, 0, 0, `b     ${to}`); return; }
      if (e.k === "un" && e.op === "!") return jump(e.e, !want, to, d);
      if (e.k === "log") { const and = e.op === "&&"; if (and !== want) { jump(e.a, want, to, d); jump(e.b, want, to, d); } else { const l = L(); jump(e.a, !want, l, d); jump(e.b, want, to, d); mark(l); } return; }
      line = e.line || line;
      if (e.k === "bin" && CMP.has(e.op)) { const sg = cmp(e, d), op = want ? e.op : NEG[e.op]; emit("bc", to, op, sg, `b${(sg ? CCS : CCU)[op].padEnd(4)} ${to}`); return; }
      gen(e, d); emit("cmpi", d, 0, 0, `cmp   ${R(d)}, #0`); emit("bc", to, want ? "!=" : "==", true, `b${want ? "ne" : "eq"}   ${to}`);
    }
    /** value of e into register d; returns its type */
    function gen(e, d) {
      e = fold(e); line = e.line || line; D(d, e);
      switch (e.k) {
        case "num": li(d, e.v); return e.u ? T.uint : T.int;
        case "str": { const i = str(e.v); emit("lstr", d, i, 0, `ldr   ${R(d)}, =str_${i}`); return ptr(BASE.uint8_t); }
        case "var": case "deref": case "mem": {
          const l = lval(e, d);
          if (l.ty.k === "arr" || l.ty.k === "struct") { if (l.off || l.base !== d) emit("alui", d, l.base, l.off, `add   ${R(d)}, ${R(l.base)}, #${l.off}`, { op: "+" }); return l.ty.k === "arr" ? ptr(l.ty.of) : l.ty; }
          load(d, l.base, l.off, l.ty, l.nm); return l.ty;
        }
        case "sizeof": { const n = code.length, t = e.e.k === "var" ? lval(e.e, d).ty : gen(e.e, d); code.length = n; li(d, t.size); return T.uint; }
        case "addr": { const l = lval(e.e, d); emit("alui", d, l.base, l.off, `add   ${R(d)}, ${R(l.base)}, #${l.off}`, { op: "+" }); return ptr(l.ty); }
        case "cast": { const t = gen(e.e, d); if (e.ty.k === "int") conv(d, prom(t), e.ty); return e.ty; }
        case "un": {
          if (e.op === "!") return boolOf(e, d);
          const t = prom(gen(e.e, d)); emit("un", d, d, e.op, `${e.op === "-" ? "neg" : "mvn"}   ${R(d)}, ${R(d)}`); return t;
        }
        case "log": return boolOf(e, d);
        case "tern": { const no = L(), end = L(); jump(e.c, false, no, d); const t = gen(e.a, d); emit("b", end, 0, 0, `b     ${end}`); mark(no); gen(e.b, d); mark(end); return prom(t); }
        case "comma": gen(e.a, d); return gen(e.b, d);
        case "bin": {
          if (CMP.has(e.op)) { const sg = cmp(e, d); emit("cset", d, e.op, sg, `cset  ${R(d)}, ${(sg ? CCS : CCU)[e.op]}`); return T.int; }
          let a = prom(gen(e.a, d)); const b = e.b;
          if (a.k === "ptr" && (e.op === "+" || e.op === "-")) {
            const sz = a.to.size || 1;
            if (b.k === "num") { if (b.v) op2(e.op, d, d, b.v * sz, true, true); return a; }
            const t = prom(gen(b, D(d + 1, e)));
            if (t.k === "ptr") { op2("-", d, d, d + 1, false, true); if (sz > 1) op2("/", d, d, sz, true, true); return T.int; }
            if (sz > 1) op2("*", d + 1, d + 1, sz, true, true); op2(e.op, d, d, d + 1, false, true); return a;
          }
          if (a.k === "struct") err("You can't calculate with a whole struct. Pick one of its fields.", e);
          if (b.k === "num") { const sg = a.s && !b.u; if ((e.op === "/" || e.op === "%") && !b.v) err("Dividing by zero! No chip likes that.", e); op2(e.op, d, d, b.v, true, e.op === ">>" ? a.s : sg); return e.op === "<<" || e.op === ">>" ? a : sg ? T.int : T.uint; }
          const t = prom(gen(b, D(d + 1, e))); if (t.k === "ptr" && e.op === "+") { if ((t.to.size || 1) > 1) op2("*", d, d, t.to.size, true, true); op2("+", d, d, d + 1, false, true); return t; }
          const sg = signed(a, t); op2(e.op, d, d, d + 1, false, e.op === ">>" ? a.s : sg); return e.op === "<<" || e.op === ">>" ? a : sg ? T.int : T.uint;
        }
        case "asg": {
          const pk = e.a.k === "var" && !Object.prototype.hasOwnProperty.call(REGS, e.a.n) && find(e.a.n);
          if (e.op && hasFx(e.a)) { // a[i++] += 5: work out the address only once
            const l = lval(e.a, d); if (l.base === d && l.ty.k === "int") { load(D(d + 1, e), d, l.off, l.ty, l.nm); const t = prom(gen(e.b, D(d + 2, e))), sg = signed(l.ty, t); op2(e.op, d + 1, d + 1, d + 2, false, e.op === ">>" ? prom(l.ty).s : sg); store(d + 1, d, l.off, l.ty, l.nm); emit("mov", d, d + 1, 0, `mov   ${R(d)}, ${R(d + 1)}`); return l.ty; }
          }
          if (e.op) return gen({ ...e, op: "", b: { k: "bin", op: e.op, a: e.a, b: e.b, line: e.line } }, d);
          let t, l;
          if (pk && pk.at === undefined) { t = gen(e.b, d); l = lval(e.a, d + 1); }
          else { t = gen(e.b, d); l = lval(e.a, D(d + 1, e)); }
          if (l.cst) err(`“${l.nm}” is const: it's a promise never to change it.`, e);
          if (l.ty.k === "arr") err("You can't assign a whole array. Copy it element by element.", e);
          if (l.ty.k === "struct") { for (let o = 0; o < l.ty.size; o++) { const b1 = BASE.uint8_t; load(d + 2, d, o, b1); store(d + 2, l.base, l.off + o, b1); } return l.ty; }
          if (l.ty.bool) conv(d, t, l.ty);
          store(d, l.base, l.off, l.ty, l.nm);
          return l.ty;
        }
        case "inc": {
          const l = lval(e.e, D(d + 1, e)); if (l.cst) err(`“${l.nm}” is const: you can't change it.`, e);
          const st = l.ty.k === "ptr" ? l.ty.to.size || 1 : 1;
          load(d, l.base, l.off, l.ty, l.nm);
          const r = e.post ? d + 2 : d; D(r, e);
          op2(e.d > 0 ? "+" : "-", r, d, st, true, true); store(r, l.base, l.off, l.ty, l.nm); if (!e.post) conv(d, T.int, l.ty); return l.ty;
        }
        case "call": {
          const f = funcs[e.fn], lb = LIB[e.fn];
          if (!f && !lb) err(`I don't know a function called “${e.fn}”.`, e);
          const want = f ? f.params.length : lb[0];
          if (want >= 0 ? want !== e.args.length : e.args.length < 1 || e.args.length > 4) err(want >= 0 ? `“${e.fn}” wants ${want} ${want === 1 ? "value" : "values"} between the ( ), but got ${e.args.length}.` : "printf takes a text and up to 3 values.", e);
          if (d > 0) emit("push", [...Array(d).keys()], 0, 0, `push  {r0${d > 1 ? "-r" + (d - 1) : ""}}`);
          e.args.forEach((a, i) => gen(a, d + i));
          line = e.line;
          if (d > 0) e.args.forEach((a, i) => emit("mov", i, d + i, 0, `mov   ${R(i)}, ${R(d + i)}`));
          if (e.fn === "__WFI") emit("wfi", 0, 0, 0, "wfi"); else if (e.fn === "__NOP") emit("nop", 0, 0, 0, "nop");
          else if (e.fn === "__enable_irq") emit("cps", 1, 0, 0, "cpsie i"); else if (e.fn === "__disable_irq") emit("cps", 0, 0, 0, "cpsid i");
          else if (f) emit("bl", e.fn, 0, 0, `bl    ${e.fn}`); else emit("lib", e.fn, e.args.length, 0, `bl    ${e.fn}`);
          if (d > 0) { emit("mov", d, 0, 0, `mov   ${R(d)}, r0`); emit("pop", [...Array(d).keys()], 0, 0, `pop   {r0${d > 1 ? "-r" + (d - 1) : ""}}`); }
          return f ? f.ret : ["millis", "adc_read"].includes(e.fn) ? T.uint : T.int;
        }
      }
      err("I can't translate this.", e);
    }
    function boolOf(e, d) { const yes = L(), end = L(); jump(e, true, yes, d); li(d, 0); emit("b", end, 0, 0, `b     ${end}`); mark(yes); li(d, 1); mark(end); return T.int; }

    function local(d) {
      line = d.line; size0(d);
      const sc = F.scopes[F.scopes.length - 1];
      if (sc[d.name]) err(`“${d.name}” exists twice in the same { }.`);
      if (d.ty.k === "void") err("A variable can't be void: void means “nothing”.");
      if (d.st && d.st.static) { sc[d.name] = { ty: d.ty, at: place(d.ty), cst: d.st.const }; globals[`${F.name}.${d.name}`] = sc[d.name]; if (d.init) ginit(sc[d.name].at, d.ty, d.init); return; }
      const a = Math.max(4, align(d.ty)); F.size = Math.ceil(F.size / a) * a; const off = F.size; F.size += Math.max(4, d.ty.size); F.max = Math.max(F.max, F.size);
      sc[d.name] = { ty: d.ty, off, cst: d.st && d.st.const };
      const put = (o, ty, e) => {
        if (e.k === "list") { if (ty.k === "struct") { const fs = Object.values(ty.f); fs.forEach((f, i) => { const x = e.l.find((q) => q.f && ty.f[q.f] === f) || (e.l[i] && !e.l[i].f ? e.l[i] : null); put(o + f.off, f.ty, x ? (x.f ? x.e : x) : { k: "num", v: 0 }); }); } else { if (e.l.length > ty.n) err(`The array has room for ${ty.n}, but you gave it more.`); for (let i = 0; i < ty.n; i++) put(o + i * ty.of.size, ty.of, e.l[i] || (ty.of.k === "arr" || ty.of.k === "struct" ? { k: "list", l: [] } : { k: "num", v: 0 })); } return; }
        if (e.k === "str" && ty.k === "arr") { for (let i = 0; i < ty.n; i++) put(o + i, ty.of, { k: "num", v: i < e.v.length ? e.v.charCodeAt(i) : 0 }); return; }
        const t = gen(e, 0); if (ty.k === "struct") { for (let q = 0; q < ty.size; q++) { load(1, 0, q, BASE.uint8_t); store(1, FP, o + q, BASE.uint8_t); } return; }
        if (ty.bool) conv(0, t, ty); store(0, FP, o, ty, d.name);
      };
      if (d.init) put(off, d.ty, d.init);
    }
    function st(s) {
      line = s.line || line;
      switch (s.k) {
        case "block": { const keep = F.size; F.scopes.push({}); s.b.forEach(st); F.scopes.pop(); F.size = keep; break; }
        case "decl": s.ds.forEach(local); break;
        case "expr": gen(s.e, 0); break;
        case "if": { const no = L(); jump(s.c, false, no, 0); st(s.a); if (s.b) { const end = L(); emit("b", end, 0, 0, `b     ${end}`); mark(no); st(s.b); mark(end); } else mark(no); break; }
        case "while": { const top = L(), end = L(); mark(top); jump(s.c, false, end, 0); loop(s.b, end, top); line = s.line; emit("b", top, 0, 0, `b     ${top}`); mark(end); break; }
        case "dowhile": { const top = L(), end = L(), c = L(); mark(top); loop(s.b, end, c); mark(c); line = s.line; jump(s.c, true, top, 0); mark(end); break; }
        case "for": { const keep = F.size; F.scopes.push({}); if (s.a) st(s.a); const top = L(), end = L(), c = L(); mark(top); if (s.c) jump(s.c, false, end, 0); loop(s.b, end, c); mark(c); line = s.line; if (s.s) gen(s.s, 0); emit("b", top, 0, 0, `b     ${top}`); mark(end); F.scopes.pop(); F.size = keep; break; }
        case "switch": { const end = L(), ls = s.cs.map(L); gen(s.e, 0); s.cs.forEach((c, i) => { if (!c.d) { line = c.line; emit("cmpi", 0, c.v, 0, `cmp   r0, ${H(c.v)}`); emit("bc", ls[i], "==", true, `beq   ${ls[i]}`); } }); const di = s.cs.findIndex((c) => c.d); emit("b", di >= 0 ? ls[di] : end, 0, 0, `b     ${di >= 0 ? ls[di] : end}`); F.brk.push(end); F.scopes.push({}); s.cs.forEach((c, i) => { mark(ls[i]); c.b.forEach(st); }); F.scopes.pop(); F.brk.pop(); mark(end); break; }
        case "ret": if (s.e) { const t = gen(s.e, 0); if (F.ret.k === "int" && F.ret.size < 4) conv(0, t, F.ret); } emit("b", F.end, 0, 0, `b     ${F.end}`); break;
        case "break": if (!F.brk.length) err("“break” only works inside a loop or a switch."); emit("b", F.brk[F.brk.length - 1], 0, 0, `b     ${F.brk[F.brk.length - 1]}`); break;
        case "cont": if (!F.cont.length) err("“continue” only works inside a loop."); emit("b", F.cont[F.cont.length - 1], 0, 0, `b     ${F.cont[F.cont.length - 1]}`); break;
      }
    }
    const loop = (b, end, c) => { F.brk.push(end); F.cont.push(c); st(b); F.brk.pop(); F.cont.pop(); };

    prog.funcs.forEach((f) => {
      line = f.line; mark(f.name);
      F = { name: f.name, ret: f.ret, scopes: [{}], size: 0, max: 0, brk: [], cont: [], end: L() };
      const irq = /_IRQHandler$/.test(f.name);
      emit("push", irq ? [4, 5, 6, 7, 8, 9, 10, 11, 14] : [11, 14], 0, 0, irq ? "push  {r4-r11, lr}" : "push  {r11, lr}");
      const fr = emit("frame", 0, 0, 0, "");
      f.params.forEach((q, i) => { const off = F.size; F.size += 4; F.max = F.size; F.scopes[0][q.name] = { ty: q.ty, off }; store(i, FP, off, q.ty.size < 4 && q.ty.k === "int" ? q.ty : T.int, q.name); });
      st(f.body); line = f.body.end;
      mark(F.end);
      const n = Math.ceil(F.max / 8) * 8; code[fr].a = n; code[fr].txt = `sub   sp, sp, #${n}   ; room for local variables`;
      emit("unframe", n, 0, 0, `add   sp, sp, #${n}`);
      emit("pop", irq ? [4, 5, 6, 7, 8, 9, 10, 11, 15] : [11, 15], 0, 0, irq ? "pop   {r4-r11, pc}" : "pop   {r11, pc}");
    });
    // layout: 64 bytes of vector table, code (4 bytes each), then texts
    let at = 64 + code.length * 4; strs.forEach((s) => { s.at = at; at += s.s.length + 1; }); at = Math.ceil(at / 4) * 4;
    const initBytes = init.reduce((s, i) => s + i[1], 0);
    code.forEach((c, i) => { c.addr = 64 + i * 4; if (c.op === "b" || c.op === "bc" || c.op === "bl") c.to = labels[c.a]; if (c.op === "lstr") c.v = strs[c.b].at; });
    init.forEach((i) => { if (i[2] && i[2].str !== undefined) i[2] = strs[i[2].str].at; });
    const byIdx = {}; Object.entries(labels).forEach(([k, v]) => (byIdx[v] = byIdx[v] || []).push(k));
    const used = new Set(code.filter((c) => c.to !== undefined).map((c) => c.a));
    const asm = []; code.forEach((c, i) => { (byIdx[i] || []).forEach((l) => { if (funcs[l] || used.has(l)) asm.push({ label: l, line: c.line }); }); asm.push({ i, addr: c.addr, txt: c.txt + (c.note ? `   ; ${c.note}` : ""), line: c.line }); });
    return { ok: true, code, asm, labels, strs, init, globals, funcs: Object.keys(funcs), flash: at + initBytes, ram: ramTop, sizes: { code: code.length * 4, text: at - 64 - code.length * 4, init: initBytes, vectors: 64 } };
  }

  /* =====================================================  machine  */
  class Machine {
    constructor(prog, o = {}) {
      this.prog = prog; this.o = o;
      this.in = { btn: [false, false], knob: 2048, light: 3000, temp: 900 };
      this.nvm = new Uint8Array(64).fill(0xff); this.wear = new Uint32Array(64);
      this.flash = new Uint8Array(prog.flash + 4);
      prog.strs.forEach((s) => [...s.s].forEach((c, i) => (this.flash[s.at + i] = c.charCodeAt(0))));
      this.reset(0);
    }
    reset(cause) {
      this.ram = new Uint8Array(RAM_SIZE); this.dv = new DataView(this.ram.buffer);
      for (let i = 0; i < RAM_SIZE; i++) this.ram[i] = (i * 73 + 29) & 255; // real RAM wakes up with rubbish in it…
      this.ram.fill(0, 0, this.prog.ram); // …so the startup code clears .bss
      this.prog.init.forEach(([a, s, v]) => this._put(a - RAM, s, v)); // …and copies .data
      this.r = new Int32Array(16); this.r[13] = RAM + RAM_SIZE; this.r[14] = -1;
      this.pc = this.prog.labels.main; this.fl = [0, 0];
      this.cyc = 0; this.awake = 0; this.ms0 = 0; this.irqOff = false; this.ctx = []; this.wait = null; this.sleeping = false; this.halted = false; this.fault = null; this.cause = cause; this.minSp = this.r[13];
      this.p = { dir: 0, out: 0, pull: 0, girq: 0, duty: 0, rgb: 0xffd27a, tone: 0, ch: 0, tctrl: 0, presc: 1000, top: 1000, tcnt0: 0, tflag: 0, uctrl: 0, wdt: 0, wdtAt: 0 };
      this.pend = { TIMER: false, BUTTON: false, UART: false }; this.rx = []; this.counts = { TIMER: 0, BUTTON: 0, UART: 0 };
    }
    get ms() { return Math.floor(this.cyc / 1000); }
    _put(i, s, v) { if (s === 1) this.ram[i] = v; else if (s === 2) this.dv.setInt16(i, v, true); else this.dv.setInt32(i, v, true); }
    die(msg, addr) { const c = this.prog.code[this.pc] || {}; this.fault = { msg, addr, line: c.line, pc: c.addr }; this.halted = true; if (this.o.onFault) this.o.onFault(this.fault); }
    read(a, ty) {
      a = a >>> 0; const s = ty.size;
      if (a >= RAM && a + s <= RAM + RAM_SIZE) { const i = a - RAM; if (a % s) return this.die(`Reading ${s} bytes from 0x${a.toString(16)}: that address isn't a multiple of ${s} (unaligned).`, a), 0; return s === 1 ? (ty.s ? (this.ram[i] << 24) >> 24 : this.ram[i]) : s === 2 ? (ty.s ? this.dv.getInt16(i, true) : this.dv.getUint16(i, true)) : this.dv.getInt32(i, true); }
      if (a >= PER && a < PER + 0x10000) return this.perRead(a) | 0;
      if (a < this.flash.length) { if (a < 4) { this.die("Reading from address 0: that's a NULL pointer. It points at nothing!", a); return 0; } let v = 0; for (let i = s - 1; i >= 0; i--) v = (v << 8) | (this.flash[a + i] || 0); return ty.s && s === 1 ? (v << 24) >> 24 : v; }
      this.die(`Nothing lives at address 0x${a.toString(16)}.`, a); return 0;
    }
    write(a, v, ty) {
      a = a >>> 0; const s = ty.size;
      if (a >= RAM && a + s <= RAM + RAM_SIZE) { if (a % s) return this.die(`Writing ${s} bytes to 0x${a.toString(16)}: that address isn't a multiple of ${s} (unaligned).`, a); this._put(a - RAM, s, v); return; }
      if (a >= PER && a < PER + 0x10000) return this.perWrite(a, v >>> 0);
      this.die(a < 64 ? "Writing to address 0: that's a NULL pointer. It points at nothing!" : a < FLASH_SIZE ? `Writing to flash at 0x${a.toString(16)}. Flash can't be changed like RAM.` : `Nothing lives at address 0x${a.toString(16)}.`, a);
    }
    pins() { // what the input pins say right now
      let v = this.p.out & this.p.dir;
      for (let b = 0; b < 2; b++) { const bit = 1 << (8 + b); const down = this.in.btn[b]; if (down) continue; if (this.p.pull & bit || (this.cyc >> 9) % 7 > 3) v |= bit; } // no pull-up? the pin floats and says nonsense
      return v;
    }
    perRead(a) {
      const p = this.p;
      switch (REGNAME[a]) {
        case "GPIO_DIR": return p.dir; case "GPIO_OUT": return p.out; case "GPIO_IN": return this.pins(); case "GPIO_PULL": return p.pull; case "GPIO_IRQ": return p.girq;
        case "PWM_DUTY": return p.duty; case "PWM_RGB": return p.rgb; case "PWM_TONE": return p.tone; case "ADC_CHANNEL": return p.ch; case "ADC_DATA": return this.adc(p.ch);
        case "TIMER_CTRL": return p.tctrl; case "TIMER_PRESC": return p.presc; case "TIMER_TOP": return p.top; case "TIMER_CNT": return p.tctrl & 1 ? Math.floor((this.cyc - p.tcnt0) / p.presc) : 0; case "TIMER_FLAG": return p.tflag;
        case "UART_DATA": return this.rx.length ? this.rx.shift() : 0; case "UART_STATUS": return (this.rx.length ? 1 : 0) | 2; case "UART_CTRL": return p.uctrl;
        case "WDT_TIMEOUT": return p.wdt; case "SYS_MS": return this.ms; case "SYS_CAUSE": return this.cause; case "GPIO_SET": case "GPIO_CLR": case "GPIO_TGL": case "WDT_FEED": case "SYS_REBOOT": return 0;
      }
      this.die(`There's no register at 0x${a.toString(16)}. Check the datasheet!`, a); return 0;
    }
    perWrite(a, v) {
      const p = this.p;
      switch (REGNAME[a]) {
        case "GPIO_DIR": p.dir = v; return; case "GPIO_OUT": p.out = v; return; case "GPIO_SET": p.out |= v; return; case "GPIO_CLR": p.out &= ~v; return; case "GPIO_TGL": p.out ^= v; return; case "GPIO_PULL": p.pull = v; return; case "GPIO_IRQ": p.girq = v; return;
        case "PWM_DUTY": p.duty = Math.min(255, v); return; case "PWM_RGB": p.rgb = v & 0xffffff; return; case "PWM_TONE": p.tone = v; return; case "ADC_CHANNEL": p.ch = v; return;
        case "TIMER_CTRL": if (v & 1 && !(p.tctrl & 1)) p.tcnt0 = this.cyc; p.tctrl = v; return; case "TIMER_PRESC": p.presc = Math.max(1, v); return; case "TIMER_TOP": p.top = Math.max(1, v); return; case "TIMER_CNT": p.tcnt0 = this.cyc - v * p.presc; return; case "TIMER_FLAG": p.tflag = 0; return;
        case "UART_DATA": if (this.o.onUart) this.o.onUart(String.fromCharCode(v & 255)); return; case "UART_CTRL": p.uctrl = v; return;
        case "WDT_TIMEOUT": p.wdt = v; p.wdtAt = this.cyc; return; case "WDT_FEED": p.wdtAt = this.cyc; return; case "SYS_REBOOT": this.doReset(3); return; case "GPIO_IN": case "ADC_DATA": case "UART_STATUS": case "SYS_MS": case "SYS_CAUSE": return;
      }
      this.die(`There's no register at 0x${a.toString(16)}. Check the datasheet!`, a);
    }
    adc(ch) { const v = [this.in.knob, this.in.light, this.in.temp][ch]; return v === undefined ? 0 : Math.max(0, Math.min(4095, v + (((this.cyc * 2654435761) >>> 28) % 7) - 3)); }
    doReset(cause) { const keep = this.in; this.reset(cause); this.in = keep; this.justReset = true; if (this.o.onReset) this.o.onReset(cause); }
    press(b, down) { const was = this.in.btn[b]; this.in.btn[b] = down; if (down && !was && this.p.girq & (1 << (8 + b))) this.pend.BUTTON = true; }
    type(s) { [...s].forEach((c) => this.rx.push(c.charCodeAt(0))); if (this.p.uctrl & 1) this.pend.UART = true; }
    push(v) { this.r[13] -= 4; if (this.r[13] < RAM + this.prog.ram) return this.die("Stack overflow! The stack grew down into your variables. Too many nested calls, or too big local arrays.", this.r[13]); this.dv.setInt32(this.r[13] - RAM, v, true); if (this.r[13] < this.minSp) this.minSp = this.r[13]; }
    pop() { const v = this.dv.getInt32(this.r[13] - RAM, true); this.r[13] += 4; return v; }
    cstr(a) { let s = ""; a = a >>> 0; for (let i = 0; i < 400; i++) { const c = this.read(a + i, BASE.uint8_t); if (!c || this.halted) break; s += String.fromCharCode(c); } return s; }
    out(s) { if (this.o.onUart) for (const c of s) this.o.onUart(c); this.cyc += s.length * 10; this.awake += s.length * 10; } // sending takes time
    lib(fn) {
      const r = this.r, p = this.p, bit = 1 << (r[0] & 31); let v = 0;
      switch (fn) {
        case "delay_ms": this.wait = this.cyc + Math.max(0, r[0]) * 1000; break; case "millis": v = this.ms; break;
        case "led_on": p.dir |= bit; p.out |= bit; break; case "led_off": p.dir |= bit; p.out &= ~bit; break; case "led_toggle": p.dir |= bit; p.out ^= bit; break; case "led_write": p.dir |= 255; p.out = (p.out & ~255) | (r[0] & 255); break;
        case "button_pressed": { const b = r[0] >= 8 ? r[0] - 8 : r[0]; p.pull |= 1 << (8 + b); v = this.in.btn[b] ? 1 : 0; break; }
        case "button_irq": { const b = r[0] >= 8 ? r[0] - 8 : r[0]; p.pull |= 1 << (8 + b); p.girq |= 1 << (8 + b); break; }
        case "lamp": p.duty = Math.max(0, Math.min(255, r[0])); break; case "lamp_color": p.rgb = ((r[0] & 255) << 16) | ((r[1] & 255) << 8) | (r[2] & 255); break; case "tone": p.tone = Math.max(0, r[0]); break;
        case "adc_read": v = this.adc(r[0]); this.cyc += 20; break;
        case "print": this.out(this.cstr(r[0]) + "\n"); break; case "print_int": this.out(r[0] + "\n"); break;
        case "printf": { const f = this.cstr(r[0]); let k = 1; this.out(f.replace(/%(0?)(\d*)(l*)([duxXcs%])/g, (_, z, w, l, c) => { if (c === "%") return "%"; const a = r[k++]; const s = c === "d" ? String(a) : c === "u" ? String(a >>> 0) : c === "x" ? (a >>> 0).toString(16) : c === "X" ? (a >>> 0).toString(16).toUpperCase() : c === "c" ? String.fromCharCode(a & 255) : this.cstr(a); return s.padStart(+w || 0, z || " "); })); break; }
        case "timer_start": p.presc = 1000; p.top = Math.max(1, r[0]); p.tctrl = 3; p.tcnt0 = this.cyc; break;
        case "watchdog_start": p.wdt = r[0]; p.wdtAt = this.cyc; break; case "watchdog_feed": p.wdtAt = this.cyc; break;
        case "nvm_read": v = this.nvm[r[0] & 63]; break; case "nvm_write": { const i = r[0] & 63; if (this.nvm[i] !== (r[1] & 255)) this.wear[i]++; this.nvm[i] = r[1] & 255; this.cyc += 2000; this.awake += 2000; break; }
        case "reset_cause": v = this.cause; break; case "reboot": this.doReset(3); return; case "uart_getc": v = this.rx.length ? this.rx.shift() : -1; break;
      }
      r[0] = v;
    }
    /** time-driven hardware: timer, watchdog. Returns how many ticks until the next event */
    hw() {
      const p = this.p;
      if (p.tctrl & 1) { const per = p.presc * p.top; if (this.cyc - p.tcnt0 >= per) { p.tcnt0 += per * Math.floor((this.cyc - p.tcnt0) / per); p.tflag = 1; if (p.tctrl & 2) this.pend.TIMER = true; } }
      if (p.wdt && this.cyc - p.wdtAt > p.wdt * 1000) { this.doReset(1); }
    }
    next() { const p = this.p; let n = 1e9; if (p.tctrl & 1) n = Math.min(n, p.tcnt0 + p.presc * p.top - this.cyc); if (p.wdt) n = Math.min(n, p.wdtAt + p.wdt * 1000 + 1 - this.cyc); return Math.max(1, n); }
    irq() {
      if (this.irqOff || this.ctx.length) return false;
      for (const k of ["BUTTON", "UART", "TIMER"]) {
        if (!this.pend[k]) continue;
        this.pend[k] = false; const h = this.prog.labels[k + "_IRQHandler"];
        if (h === undefined) { this.die(`The ${k} interrupt rang, but there is no ${k}_IRQHandler() to answer it.`, 0); return true; }
        this.counts[k]++; this.ctx.push({ r: this.r.slice(), pc: this.pc, fl: this.fl.slice(), wait: this.wait });
        [this.pc, 0, this.r[14], this.r[12], this.r[3], this.r[2], this.r[1], this.r[0]].forEach((v) => this.push(v)); // the chip saves its place on the stack
        this.r[14] = -7; this.pc = h; this.wait = null; this.sleeping = false; this.cyc += 12; this.awake += 12; return true;
      }
      return false;
    }
    /** one instruction (or one slice of waiting, at most `max` ticks) */
    tick(max) {
      this.hw(); if (this.halted) return 1;
      if ((this.pend.BUTTON || this.pend.TIMER || this.pend.UART) && this.sleeping) this.sleeping = false;
      if (this.irq()) return 12;
      if (this.sleeping) { const n = Math.min(max, this.next()); this.cyc += n; return n; }
      if (this.wait !== null) { const n = Math.min(max, this.next(), Math.max(1, this.wait - this.cyc)); this.cyc += n; this.awake += n; if (this.cyc >= this.wait) this.wait = null; return n; }
      const c0 = this.cyc; this.exec(); this.cyc++; this.awake++; return Math.max(1, this.cyc - c0);
    }
    exec() {
      const c = this.prog.code[this.pc], r = this.r; let next = this.pc + 1;
      if (!c) { this.die("The program counter ran off the end of the program.", 0); return; }
      switch (c.op) {
        case "movi": r[c.a] = c.b; break; case "mov": r[c.a] = r[c.b]; break; case "lstr": r[c.a] = c.v; break;
        case "ld": r[c.a] = this.read(r[c.b] + c.c, c.x.ty); break; case "st": this.write(r[c.b] + c.c, r[c.a], c.x.ty); break;
        case "alu": r[c.a] = alu(c.x.op, r[c.b], r[c.c], c.x.sg !== false); break; case "alui": r[c.a] = alu(c.x.op, r[c.b], c.c, c.x.sg !== false); break;
        case "un": r[c.a] = c.c === "-" ? -r[c.b] : ~r[c.b]; break; case "ext": r[c.a] = trunc(r[c.b], c.x.ty); break;
        case "cmpi": this.fl = [r[c.a], c.b]; break; case "cmp": this.fl = [r[c.a], r[c.b]]; break;
        case "cset": r[c.a] = alu(c.b, this.fl[0], this.fl[1], c.c); break;
        case "b": next = c.to; break; case "bc": if (alu(c.b, this.fl[0], this.fl[1], c.c)) next = c.to; break;
        case "bl": r[14] = this.pc + 1; next = c.to; break;
        case "push": for (let i = c.a.length - 1; i >= 0; i--) this.push(r[c.a[i]]); break;
        case "pop": { let to = null; for (const i of c.a) { const v = this.pop(); if (i === 15) to = v; else r[i] = v; } if (to !== null) { if (to === -7 && this.ctx.length) { const x = this.ctx.pop(); this.r.set(x.r); this.pc = x.pc; this.fl = x.fl; this.wait = x.wait; return; } if (to === -1) { this.halted = true; this.ended = true; return; } next = to; } break; }
        case "frame": r[13] -= c.a; if (r[13] < RAM + this.prog.ram) { this.die("Stack overflow! The stack grew down into your variables. Too many nested calls, or too big local arrays.", r[13]); return; } r[11] = r[13]; if (r[13] < this.minSp) this.minSp = r[13]; break;
        case "unframe": r[13] += c.a; break;
        case "lib": { const id = this.justReset; this.justReset = false; this.lib(c.a); if (this.justReset) { this.justReset = false; return; } this.justReset = id; break; }
        case "wfi": this.sleeping = !(this.pend.BUTTON || this.pend.TIMER || this.pend.UART); break; case "cps": this.irqOff = !c.a; break;
      }
      if (this.justReset) { this.justReset = false; return; }
      if (!this.halted) this.pc = next;
    }
    run(ms) { const end = this.cyc + ms * 1000; let guard = 0; const r0 = this.prog; let left = ms * 1000; while (left > 0 && !this.halted && guard++ < ms * 1500 + 2000) left -= this.tick(left); return r0; }
    step() { this.tick(1e7); }
    line() { const c = this.prog.code[this.pc]; return c ? c.line : 0; }
  }
  MiniMCU.Machine = Machine;
  MiniMCU.RAM = RAM; MiniMCU.RAM_SIZE = RAM_SIZE;
  if (typeof window !== "undefined") window.MiniMCU = MiniMCU;
  if (typeof module !== "undefined") module.exports = MiniMCU;
})();
