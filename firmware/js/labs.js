/* Hands-on labs, first half. Each one is FW.labs.<id> = (el) => …, placed in a chapter with FW.lab("<id>", title, sub). */
(function () {
  const L = FW.labs, esc = FW.esc;
  const q = (s, r) => r.querySelector(s), qa = (s, r) => [...r.querySelectorAll(s)];
  const nv = (c) => `var(--n-${c})`;
  const fmt = (n, d = 1) => Number(n).toLocaleString("en-US", { maximumFractionDigits: d });
  /* helpers shared with labs-2.js */
  const H = (FW.LH = {
    q, qa, nv, fmt,
    range: (id, label, min, max, val, step = 1) => `<label>${label} <output data-o="${id}" style="float:right"></output><input type="range" data-r="${id}" min="${min}" max="${max}" step="${step}" value="${val}" aria-label="${label.replace(/<[^>]+>/g, "")}"></label>`,
    /** read all sliders and call back on every change */
    ranges(el, fn) {
      const get = () => Object.fromEntries(qa("[data-r]", el).map((i) => [i.dataset.r, +i.value]));
      const out = (k, t) => { const o = q(`[data-o="${k}"]`, el); if (o) o.textContent = t; };
      const run = () => fn(get(), out);
      qa("[data-r]", el).forEach((i) => i.addEventListener("input", run));
      run(); return run;
    },
    chips: (name, items, on = 0) => `<div class="chips" data-c="${name}">${items.map((t, i) => `<button type="button" data-i="${i}" class="${i === on ? "on" : ""}" aria-pressed="${i === on}">${t}</button>`).join("")}</div>`,
    onChips(el, name, fn) {
      const box = q(`[data-c="${name}"]`, el);
      box.addEventListener("click", (e) => {
        const b = e.target.closest("button"); if (!b) return;
        qa("button", box).forEach((x) => { x.classList.toggle("on", x === b); x.setAttribute("aria-pressed", x === b); });
        fn(+b.dataset.i);
      });
    },
    say: (el, cls, html) => { el.className = "say " + cls; el.innerHTML = FW.links(html); },
    path: (pts) => "M" + pts.map((p) => p.map((v) => Math.round(v * 10) / 10).join(" ")).join(" L"),
    /** animation loop that ends by itself when the chapter is left */
    loop(el, fn) { let last = performance.now(); const t = (now) => { if (!el.isConnected) return; const dt = Math.min(0.05, (now - last) / 1000); last = now; if (el.getClientRects().length) fn(dt, now / 1000); requestAnimationFrame(t); }; requestAnimationFrame(t); },
  });

  /* ---------- bits: eight switches ---------- */
  L.bits = (el) => {
    let v = 0x41;
    el.innerHTML = `<div class="sw8">${[7, 6, 5, 4, 3, 2, 1, 0].map((b) => `<button type="button" data-b="${b}"><small>${1 << b}</small><b></b><i>bit ${b}</i></button>`).join("")}</div>
      <div class="kv"></div>
      <div class="row">${[["+1", "add"], ["−1", "sub"], ["<< 1", "shl"], [">> 1", "shr"], ["~ flip all", "not"], ["& 0x0F", "and"], ["| 0x80", "or"], ["^ 0x20", "xor"], ["🎲", "rnd"]].map(([t, a]) => `<button type="button" class="btn ghost" data-a="${a}">${t.replace(/&/g, "&amp;").replace(/</g, "&lt;")}</button>`).join("")}</div><div class="say"></div>`;
    const say = q(".say", el);
    const paint = (msg) => {
      qa("[data-b]", el).forEach((b) => { const on = (v >> +b.dataset.b) & 1; b.classList.toggle("on", !!on); b.setAttribute("aria-pressed", !!on); q("b", b).textContent = on; });
      const s = v > 127 ? v - 256 : v, c = v >= 32 && v < 127 ? String.fromCharCode(v) : "–";
      const bin = v.toString(2).padStart(8, "0");
      q(".kv", el).innerHTML = [["decimal", v, "yellow"], ["binary", `<span style="font-size:1.05rem;font-family:var(--f-code)">${bin.slice(0, 4)} ${bin.slice(4)}</span>`, "blue"], ["hex", "0x" + v.toString(16).toUpperCase().padStart(2, "0"), "pink"], ["as a letter", esc(c === " " ? "space" : c), "green"], ["signed (int8_t)", s, "purple"]].map(([a, b, n]) => `<div style="--c:${nv(n)}"><b>${b}</b><span>${a}</span></div>`).join("");
      const on = [7, 6, 5, 4, 3, 2, 1, 0].filter((b) => (v >> b) & 1).map((b) => 1 << b);
      H.say(say, "", msg || (on.length ? on.join(" + ") + " = <b>" + v + "</b>" : "All off: <b>0</b>."));
    };
    const A = {
      add: () => { const o = v; v = (v + 1) & 255; return o === 255 ? "😱 <b>Overflow!</b> 255 + 1 = 0. There's no ninth switch, so the 1 falls off the edge." : ""; },
      sub: () => { const o = v; v = (v - 1) & 255; return o === 0 ? "😱 <b>Underflow!</b> 0 − 1 = 255. A classic when counting down." : ""; },
      shl: () => { const o = v; v = (v << 1) & 255; return o > 127 ? "Everything moves left. The leftmost 1 fell off!" : "Everything moves one to the left: <b>times 2</b>."; },
      shr: () => { v >>= 1; return "Everything moves one to the right: <b>divided by 2</b> (half of it gets lost if it was odd)."; },
      not: () => { v = ~v & 255; return "Each switch flipped."; },
      and: () => { v &= 15; return "A mask: only the right four may stay. The rest is wiped out."; },
      or: () => { v |= 128; return "Bit 7 is now definitely on. The others weren't touched."; },
      xor: () => { v ^= 32; return "Bit 5 flipped. With letters, that's the trick for capital ↔ small!"; },
      rnd: () => { v = Math.floor(Math.random() * 256); return ""; },
    };
    el.addEventListener("click", (e) => {
      const b = e.target.closest("[data-b]"), a = e.target.closest("[data-a]");
      if (b) { v ^= 1 << +b.dataset.b; paint(); } else if (a) paint(A[a.dataset.a]());
    });
    paint();
  };

  /* ---------- where: sort variables into memory ---------- */
  L.where = (el) => {
    const T = [
      ["const char logo[] = \"LUMI\";", 0, "It never changes, so it can stay in <b>flash</b>. That saves RAM."],
      ["int counter = 5;   // global", 1, "It starts with 5: the 5 lies in flash and is copied to RAM (<b>.data</b>) at start."],
      ["static int errors;   // global", 2, "No starting value → <b>.bss</b>. The startup code fills it with zeros. Costs no flash."],
      ["void f(void) { int i; }   // i", 3, "Local: lives on the <b>stack</b> only while f is running."],
      ["char *p = malloc(64);   // the 64 bytes", 4, "Borrowed at run time from the <b>heap</b>."],
      ["void blink(void) { … }   // the code", 0, "Program code lives in <b>flash</b> and is read from there."],
      ["void g(void) { static int n; }   // n", 2, "Trap! <code>static</code> inside a function: lives as long as a global → <b>.bss</b>."],
      ["uint8_t buffer[1024];   // global", 2, "1 KB of zeros. No flash, but 1 KB of RAM is gone → <b>.bss</b>."],
      ["void h(void) { char big[900]; }   // big", 3, "On the <b>stack</b>. With a 1 KB stack, that's nearly a crash!"],
    ];
    const N = ["📕 flash", "🅰️ .data (RAM)", "0️⃣ .bss (RAM)", "🥞 stack", "📦 heap"], C = ["blue", "yellow", "green", "pink", "purple"];
    let i = 0, ok = 0, done = false;
    const draw = () => {
      el.innerHTML = i < T.length ? `<div class="mono" style="font-size:1rem">${FW.hl(T[i][0], "c")}</div><div class="pick" style="grid-template-columns:repeat(auto-fit,minmax(125px,1fr))">${N.map((n, k) => `<button type="button" data-k="${k}" style="background:${nv(C[k])};color:var(--n-ink)"><b>${n}</b></button>`).join("")}</div><div class="say">Where does it live? <b>${i + 1} of ${T.length}</b></div>`
        : `<div class="say ${ok >= 7 ? "good" : "warn"}"><b>${ok} of ${T.length}</b> at the first try. ${ok >= 7 ? "You'd make a good linker! 🎉" : "The traps are <code>static</code> and “no starting value”."}</div><button type="button" class="btn accent" data-again>↺ Again</button>`;
      done = false;
    };
    el.addEventListener("click", (e) => {
      if (e.target.closest("[data-again]")) { i = ok = 0; return draw(); }
      if (e.target.closest("[data-nx]")) { i++; return draw(); }
      const b = e.target.closest("[data-k]"); if (!b || done) return;
      const right = +b.dataset.k === T[i][1]; if (right) ok++; done = true;
      qa("[data-k]", el).forEach((x) => { x.style.opacity = +x.dataset.k === T[i][1] ? 1 : 0.35; });
      const s = q(".say", el); H.say(s, right ? "good" : "bad", (right ? "✅ " : "❌ ") + T[i][2]);
      s.insertAdjacentHTML("afterend", `<button type="button" class="btn accent" data-nx>Next →</button>`);
    });
    draw();
  };

  /* ---------- clock mixer ---------- */
  L.clock = (el) => {
    el.innerHTML = `<div class="cols"><div><b class="hand">💎 Beat source</b>${H.chips("src", ["crystal 8 MHz", "RC inside 16 MHz", "watch crystal 32 kHz"])}
      ${H.range("mul", "⚙️ PLL: times…", 1, 16, 8)}${H.range("psc", "➗ Prescaler: divide by…", 1, 10000, 6400)}${H.range("top", "🔢 Timer counts to…", 100, 20000, 5000, 100)}</div>
      <div><div style="display:grid;place-items:center;min-height:120px"><i class="bulb"></i></div><div class="kv"></div></div></div><div class="say"></div>`;
    let src = 0, hz = 1; const S = [8e6, 16e6, 32768], bulb = q(".bulb", el); let ph = 0;
    const run = H.ranges(el, (r, out) => {
      const f = S[src] * r.mul, over = f > 64e6, t = f / r.psc, o = t / r.top; hz = over ? 0 : o;
      const mhz = (x) => (x >= 1e6 ? fmt(x / 1e6, 2) + " MHz" : x >= 1e3 ? fmt(x / 1e3, 1) + " kHz" : fmt(x, 2) + " Hz");
      out("mul", "× " + r.mul); out("psc", "÷ " + fmt(r.psc)); out("top", fmt(r.top));
      q(".kv", el).innerHTML = [["CPU clock", mhz(f), over ? "red" : "yellow"], ["timer clock", mhz(t), "blue"], ["LED changes", mhz(o), "pink"], ["current, about", fmt(0.4 + f / 1e6 * 0.1, 1) + " mA", "green"]].map(([a, b, c]) => `<div style="--c:${nv(c)}"><b style="font-size:1.3rem">${b}</b><span>${a}</span></div>`).join("");
      H.say(q(".say", el), over ? "bad" : src === 1 ? "warn" : src === 2 ? "good" : "", over ? `🔥 ${mhz(f)} is too fast for this chip (64 MHz at most). It would hang or make mistakes.`
        : src === 1 ? "The RC oscillator is free and starts at once, but can be about <b>1 % off</b>: 14 minutes a day! Fine for blinking, risky for UART and no good for USB."
          : src === 2 ? "Slow, but it needs hardly any power and is off by only ~2 seconds a day. That's the one that ticks while everything sleeps."
            : `clock ÷ prescaler ÷ top = ${mhz(f)} ÷ ${fmt(r.psc)} ÷ ${fmt(r.top)} = <b>${mhz(o)}</b>. ${o > 25 ? "Too fast for the eye: it looks always on." : ""}`);
    });
    H.onChips(el, "src", (i) => { src = i; run(); });
    H.loop(el, (dt) => { ph = (ph + dt * hz) % 2; bulb.style.setProperty("--v", hz > 25 ? 0.5 : ph < 1 && hz ? 1 : 0); });
  };

  /* ---------- LED resistor ---------- */
  L.resistor = (el) => {
    el.innerHTML = `<div class="cols"><div><b class="hand">💡 LED colour</b>${H.chips("led", ["🔴 red 1.9 V", "🟢 green 2.2 V", "🔵 blue 3.0 V"])}<b class="hand">🔌 Supply</b>${H.chips("sup", ["3.3 V", "5 V"])}${H.range("r", "〰️ Resistor", 0, 24, 11)}</div>
      <div><div style="display:grid;place-items:center;min-height:130px"><i class="bulb"></i></div><div class="kv"></div></div></div><div class="say"></div>`;
    const E = [0, 10, 22, 33, 47, 68, 82, 100, 120, 150, 180, 220, 270, 330, 390, 470, 560, 680, 1000, 1500, 2200, 3300, 4700, 10000, 47000];
    const V = [1.9, 2.2, 3.0], COL = ["#ff4d5e", "#3ee07d", "#5b8bff"]; let l = 0, s = 0;
    const run = H.ranges(el, (r, out) => {
      const R = E[r.r], vs = s ? 5 : 3.3, i = (vs - V[l]) / (R + 8) * 1000, dead = i > 30;
      out("r", R >= 1000 ? fmt(R / 1000) + " kΩ" : R + " Ω");
      const b = q(".bulb", el); b.style.setProperty("--l", dead ? "#5a5a5a" : COL[l]); b.style.setProperty("--v", dead ? 0.05 : Math.min(1, Math.pow(i / 12, 0.45))); b.textContent = dead ? "💥" : "";
      q(".kv", el).innerHTML = [["left over for the resistor", fmt(vs - V[l], 1) + " V", "blue"], ["current", fmt(i, i < 1 ? 2 : 1) + " mA", dead ? "red" : "yellow"]].map(([a, x, c]) => `<div style="--c:${nv(c)}"><b>${x}</b><span>${a}</span></div>`).join("");
      H.say(q(".say", el), dead ? "bad" : i > 12 ? "warn" : i < 0.5 ? "warn" : "good", dead ? "💥 Far too much current. The LED is dead, and perhaps the pin, too. <b>Never without a resistor!</b>" : i > 12 ? "It shines, but many chips only like about 8–12 mA per pin. Take a bigger resistor." : i < 0.5 ? "It only glimmers. Nice for a battery device, too dark for a lamp." : `Right! (${vs} V − ${V[l]} V) ÷ ${R} Ω ≈ ${fmt(i, 1)} mA. Bright enough, and everyone stays healthy.`);
    });
    H.onChips(el, "led", (i) => { l = i; run(); }); H.onChips(el, "sup", (i) => { s = i; run(); });
  };

  /* ---------- compiler explorer ---------- */
  L.compiler = (el) => {
    const EX = [["➕ Add", "int add(int a, int b)\n{\n    return a + b;\n}\n\nint main(void)\n{\n    return add(2, 3);\n}"], ["🔀 If", "int main(void)\n{\n    int light = 200;\n    int lamp = 0;\n    if (light < 300)\n        lamp = 1;\n    return lamp;\n}"], ["🔁 Loop", "int main(void)\n{\n    int sum = 0;\n    for (int i = 1; i <= 5; i++)\n        sum += i;\n    return sum;\n}"], ["✖️ ×8", "int main(void)\n{\n    int x = 5;\n    return x * 8;     // try 7 instead\n}"], ["💡 Pin", "int main(void)\n{\n    GPIO->SET = 1 << 3;\n    while (1) {}\n}"]];
    el.innerHTML = `${H.chips("ex", EX.map((e) => e[0]))}<div class="two"><div><div class="ed"><div class="scr"><pre aria-hidden="true"></pre><textarea spellcheck="false" autocomplete="off" autocapitalize="off" wrap="off" aria-label="C code"></textarea></div></div></div><div><div class="tty asm" style="max-height:330px"></div></div></div><div class="say"></div>`;
    const ta = q("textarea", el), pre = q("pre", el), tty = q(".tty", el), say = q(".say", el); let hot = 0;
    const go = () => {
      pre.innerHTML = FW.hl(ta.value + (ta.value.endsWith("\n") ? " " : ""), "c");
      const r = MiniMCU.compile(ta.value);
      if (!r.ok) { tty.textContent = ""; const l = q(`.ln[data-n="${r.error.line}"]`, pre); if (l) l.classList.add("bad"); return H.say(say, "bad", `🤨 Line ${r.error.line}: ${esc(r.error.msg)}`); }
      const n = r.asm.filter((a) => !a.label).length;
      tty.innerHTML = r.asm.map((a) => a.label ? `<span class="ln" style="color:#ffd84a">${esc(a.label)}:</span>` : `<span class="ln${a.line === hot ? " hot" : ""}" data-l="${a.line || 0}">  ${FW.hl(a.txt, "asm").replace(/^<span class="ln"[^>]*>|<\/span>$/g, "")}</span>`).join("");
      H.say(say, "", `${ta.value.split("\n").filter((x) => x.trim()).length} lines of C → <b>${n} instructions</b> = ${n * 4} bytes, plus ${r.flash - n * 4} bytes for the vector table and constants. Tap a line on the right to see where it came from.`);
    };
    tty.addEventListener("click", (e) => { const l = e.target.closest("[data-l]"); if (!l) return; hot = +l.dataset.l; go(); const s = q(`.ln[data-n="${hot}"]`, pre); if (s) s.classList.add("hot"); });
    ta.addEventListener("input", () => { hot = 0; go(); });
    const set = (i) => { ta.value = EX[i][1]; hot = 0; go(); };
    H.onChips(el, "ex", set); set(0);
  };

  /* ---------- finite state machine ---------- */
  L.fsm = (el) => {
    const P = { OFF: [130, 80], GLOW: [470, 80], BREATHE: [470, 240], AUTO: [130, 240] }, C = { OFF: "purple", GLOW: "yellow", BREATHE: "pink", AUTO: "green" };
    const T = { touch: { OFF: "GLOW", GLOW: "BREATHE", BREATHE: "AUTO", AUTO: "OFF" }, hour: { GLOW: "OFF", BREATHE: "OFF" } };
    el.innerHTML = `<svg viewBox="0 0 600 320" role="img" aria-label="State diagram"></svg><div class="row"><button type="button" class="btn green" data-e="touch">👆 touch</button><button type="button" class="btn orange" data-e="hour">⏰ an hour is over</button><button type="button" class="btn ghost" data-e="noise">🔊 a loud bang</button></div><div class="say"></div><div class="trk"></div>`;
    let st = "OFF", hot = ""; const hist = ["OFF"];
    const A = { "touch:OFF": ["M206 80 H390", 298, 70], "touch:GLOW": ["M470 118 V198", 512, 164], "touch:BREATHE": ["M394 240 H210", 302, 262], "touch:AUTO": ["M130 202 V122", 88, 164], "hour:GLOW": ["M410 56 C340 10 260 10 188 54", 300, 18], "hour:BREATHE": ["M405 214 L190 112", 306, 142] };
    const paint = (m, c = "") => {
      q("svg", el).innerHTML = `<defs><marker id="fa" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10z" fill="var(--ink)"/></marker></defs>` +
        Object.entries(A).map(([k, [d, x, y]]) => `<path d="${d}" fill="none" stroke="${k === hot ? "var(--pink)" : "var(--ink)"}" stroke-width="${k === hot ? 6 : 2.5}" marker-end="url(#fa)"/><text x="${x}" y="${y}" text-anchor="middle" font-size="17">${k.startsWith("touch") ? "👆" : "⏰"}</text>`).join("") +
        Object.entries(P).map(([n, [x, y]]) => `<g><rect x="${x - 74}" y="${y - 36}" width="148" height="72" rx="36" fill="${nv(C[n])}" stroke="var(--ink)" stroke-width="${n === st ? 7 : 2.5}"/><text class="n" x="${x}" y="${y + 8}" text-anchor="middle" font-size="25">${n === st ? "👉 " : ""}${n}</text></g>`).join("");
      H.say(q(".say", el), c, m); q(".trk", el).innerHTML = hist.slice(-9).map((h) => `<span style="--c:${nv(C[h])}">${h}</span>`).join("");
    };
    el.addEventListener("click", (e) => {
      const b = e.target.closest("[data-e]"); if (!b) return; const ev = b.dataset.e, to = (T[ev] || {})[st];
      if (!to) { hot = ""; return paint(`<b>${st}</b> has no arrow for this event. So nothing happens, and that's on purpose.`, "warn"); }
      hot = ev + ":" + st; const from = st; st = to; hist.push(st); paint(`${from} + ${b.textContent.trim()} → <b>${to}</b>`, "good");
    });
    paint("Lumi is <b>OFF</b>. Press an event.");
  };

  /* ---------- bounce microscope ---------- */
  L.bounce = (el) => {
    el.innerHTML = `<svg viewBox="0 0 620 230" role="img" aria-label="Voltage at the button pin over 30 milliseconds"></svg><div class="row"><button type="button" class="btn orange" data-p>👆 Press the button</button></div>${H.range("f", "🧹 Filter: must be quiet for…", 0, 12, 0)}<div class="kv"></div><div class="say"></div>`;
    let ev = [], n = 0;
    const press = () => { ev = [[4, 1]]; let t = 4, v = 1; const k = 2 + Math.floor(Math.random() * 4); for (let i = 0; i < k * 2; i++) { t += 0.3 + Math.random() * 1.1; v = 1 - v; ev.push([t, v]); } n++; };
    const run = H.ranges(el, (r, out) => {
      out("f", r.f ? r.f + " ms" : "off");
      const X = (t) => 60 + t * 18, at = (t) => { let v = 0; ev.forEach(([a, b]) => { if (a <= t) v = b; }); return v; };
      const raw = [[X(0), 80]]; let pv = 0; ev.forEach(([t, v]) => { raw.push([X(t), pv ? 30 : 80], [X(t), v ? 30 : 80]); pv = v; }); raw.push([X(30), pv ? 30 : 80]);
      let c = 0, last = 0, since = 0, p = 0; const f = [[X(0), 190]];
      for (let t = 0; t <= 30; t += 0.05) { const v = at(t); if (v !== last) { last = v; since = t; } if (v !== p && t - since >= r.f) { f.push([X(t), p ? 140 : 190], [X(t), v ? 140 : 190]); p = v; if (v) c++; } }
      f.push([X(30), p ? 140 : 190]);
      q("svg", el).innerHTML = `<text x="4" y="60" font-size="16">pin</text><text x="4" y="170" font-size="16">firmware</text>${[0, 5, 10, 15, 20, 25, 30].map((t) => `<path d="M${X(t)} 20V200" stroke="var(--ink)" opacity=".15"/><text x="${X(t)}" y="222" font-size="14" text-anchor="middle">${t} ms</text>`).join("")}<path d="${H.path(raw)}" fill="none" stroke="var(--pink)" stroke-width="4" stroke-linejoin="round"/><path d="${H.path(f)}" fill="none" stroke="var(--green)" stroke-width="4" stroke-linejoin="round"/>`;
      q(".kv", el).innerHTML = [["your presses", 1, "yellow"], ["counted by the firmware", c, c === 1 ? "green" : "red"], ["delay", (r.f ? "~" + r.f : 0) + " ms", "blue"]].map(([a, b, k]) => `<div style="--c:${nv(k)}"><b>${b}</b><span>${a}</span></div>`).join("");
      H.say(q(".say", el), c === 1 ? "good" : "bad", c === 1 ? "One press, counted once. ✅ Nobody notices a few milliseconds of delay (you'd feel about 50)." : `😵 <b>${c} presses</b> counted instead of one. The metal bounced like a ball. Move the filter slider to the right!`);
    });
    q("[data-p]", el).addEventListener("click", () => { press(); run(); }); press(); run();
  };

  /* ---------- ADC stairs ---------- */
  L.adc = (el) => {
    el.innerHTML = `<svg viewBox="0 0 620 240" role="img" aria-label="A wave and its samples"></svg><div class="cols">${H.range("b", "📏 Bits", 1, 8, 3)}${H.range("s", "📸 Samples", 3, 60, 24)}</div>${H.range("w", "🌊 Waves in the picture", 1, 12, 2)}<div class="say"></div>`;
    H.ranges(el, (r, out) => {
      out("b", `${r.b} bit = ${2 ** r.b} steps`); out("s", r.s); out("w", r.w);
      const X = (t) => 12 + t * 596, Y = (v) => 215 - v * 190, f = (t) => 0.5 + 0.46 * Math.sin(t * Math.PI * 2 * r.w + 0.6), L2 = 2 ** r.b - 1;
      const w = []; for (let i = 0; i <= 400; i++) w.push([X(i / 400), Y(f(i / 400))]);
      const p = [], st = []; for (let i = 0; i < r.s; i++) { const t = i / r.s, v = Math.round(f(t) * L2) / L2; p.push([X(t), Y(v)]); st.push([X(t), Y(v)], [X((i + 1) / r.s), Y(v)]); }
      const ghost = r.s < 2 * r.w;
      q("svg", el).innerHTML = (r.b < 6 ? Array.from({ length: L2 + 1 }, (_, i) => `<path d="M12 ${Y(i / L2)}H608" stroke="var(--ink)" opacity=".13"/>`).join("") : "") + `<path d="${H.path(w)}" fill="none" stroke="var(--blue)" stroke-width="3" opacity="${ghost ? 0.35 : 0.8}"/><path d="${H.path(ghost ? p : st)}" fill="none" stroke="var(--pink)" stroke-width="3.5" stroke-linejoin="round"/>` + p.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4.5" fill="var(--yellow)" stroke="var(--ink)" stroke-width="1.5"/>`).join("");
      const per = r.s / r.w;
      H.say(q(".say", el), ghost ? "bad" : per < 5 ? "warn" : "good", ghost ? "👻 <b>Ghost wave!</b> Fewer than two samples per wave: the pink line shows a slow wave that doesn't exist. That's called <b>aliasing</b>. It's also why wheels in films seem to turn backwards." : per < 5 ? `Only ${fmt(per)} samples per wave. You can just about see how fast it is, but not what it looks like. 5 to 10 would be nice.` : `${fmt(per)} samples per wave, one step = ${fmt(3300 / L2, L2 > 40 ? 0 : 0)} mV (at 3.3 V). ${r.b <= 2 ? "Try more bits: the stairs are very coarse." : "That looks like the original!"}`);
    });
  };

  /* ---------- PWM ---------- */
  L.pwm = (el) => {
    el.innerHTML = `<div class="cols"><div>${H.range("d", "🌓 Duty (how long on)", 0, 100, 30)}${H.range("f", "🏃 Frequency", 0, 8, 1)}<svg viewBox="0 0 400 120" role="img" aria-label="PWM signal"></svg></div><div style="display:grid;place-items:center;min-height:150px"><i class="bulb big"></i></div></div><div class="say"></div>`;
    const F = [1, 2, 5, 10, 25, 60, 200, 1000, 20000]; let d = 0, f = 1, ph = 0; const b = q(".bulb", el);
    H.ranges(el, (r, out) => {
      d = r.d / 100; f = F[r.f]; out("d", r.d + " %"); out("f", f >= 1000 ? f / 1000 + " kHz" : f + " Hz");
      const n = Math.min(8, 2 + r.f), p = [[10, 95]]; for (let i = 0; i < n; i++) { const x = 10 + i * 380 / n, w = 380 / n; if (d > 0) p.push([x, 95], [x, 25], [x + w * d, 25]); if (d < 1) p.push([x + w * d, 95], [x + w, 95]); }
      q("svg", el).innerHTML = `<path d="M10 ${95 - 70 * d}H390" stroke="var(--green)" stroke-width="3" stroke-dasharray="7 6"/><path d="${H.path(p)}" fill="none" stroke="var(--pink)" stroke-width="3.5" stroke-linejoin="round"/><text x="388" y="115" text-anchor="end" font-size="15">average ${fmt(3.3 * d, 2)} V</text>`;
      H.say(q(".say", el), f >= 200 ? "good" : "warn", f < 25 ? "You can see it blinking. Faster! Faster!" : f < 200 ? "Nearly calm, but if you move your eyes quickly (or film it), it still flickers. Some people get headaches from that." : f >= 20000 ? "Calm, and for motors perfect: 20 kHz is too high to hear. No whistling." : "Your eye only sees the average. The LED is never “half on”: it's fully on, but only part of the time.");
    });
    H.loop(el, (dt) => { ph = (ph + dt * f) % 1; b.style.setProperty("--v", f >= 25 ? Math.pow(d, 0.55) : ph < d ? 1 : 0); });
  };

  /* ---------- UART ---------- */
  L.uart = (el) => {
    el.innerHTML = `<div class="cols"><div><label for="ua">🔤 Text</label><input type="text" id="ua" maxlength="4" value="Hi" autocomplete="off"></div><div>${H.range("e", "🐢 The receiver's clock is off by…", -14, 14, 0, 0.5)}</div></div><div style="overflow-x:auto"><svg viewBox="0 0 620 170" role="img" aria-label="UART waveform" style="min-width:560px"></svg></div><div class="kv"></div><div class="say"></div>`;
    const run = H.ranges(el, (r, out) => {
      out("e", (r.e > 0 ? "+" : "") + r.e + " %");
      const t = [...q("#ua", el).value].map((c) => c.charCodeAt(0) & 255), bits = [1];
      t.forEach((c) => { bits.push(0); for (let i = 0; i < 8; i++) bits.push((c >> i) & 1); bits.push(1); }); bits.push(1);
      const N = Math.max(bits.length, 12), w = 600 / N, X = (b) => 10 + b * w, Y = (v) => (v ? 40 : 100), p = [[X(0), Y(1)]];
      bits.forEach((b, i) => p.push([X(i), Y(b)], [X(i + 1), Y(b)]));
      let g = "", got = []; t.forEach((c, k) => {
        const s = 1 + k * 10; g += `<rect x="${X(s)}" y="22" width="${w * 10}" height="96" fill="${nv(["yellow", "blue", "pink", "green"][k % 4])}" opacity=".4"/><text x="${X(s + 5)}" y="18" text-anchor="middle" font-size="17">“${esc(String.fromCharCode(c))}” = 0x${c.toString(16).toUpperCase()}</text>`;
        let v = 0, fr = true; for (let i = 0; i < 9; i++) { const at = s + (1.5 + i) * (1 + r.e / 100), b = bits[Math.floor(at)] ?? 1; if (i < 8) v |= b << i; else fr = !!b; const tb = Math.floor(at) === s + 1 + i; g += `<path d="M${X(at)} 108V126" stroke="${tb ? "var(--green)" : "var(--red)"}" stroke-width="3"/><text x="${X(at)}" y="143" text-anchor="middle" font-size="13">${b}</text>`; }
        g += `<text x="${X(s + 0.5)}" y="163" text-anchor="middle" font-size="12">start</text><text x="${X(s + 9.5)}" y="163" text-anchor="middle" font-size="12">stop</text>`;
        got.push(fr ? v : -1);
      });
      q("svg", el).innerHTML = g + `<path d="${H.path(p)}" fill="none" stroke="var(--ink)" stroke-width="3.5" stroke-linejoin="round"/>`;
      const rx = got.map((v) => (v < 0 ? "✖" : v >= 32 && v < 127 ? String.fromCharCode(v) : "�")).join(""), ok = t.every((c, i) => got[i] === c);
      q(".kv", el).innerHTML = [["sent", esc(q("#ua", el).value) || "–", "yellow"], ["received", esc(rx) || "–", ok ? "green" : "red"], ["bits on the wire", t.length * 10, "blue"]].map(([a, b, c]) => `<div style="--c:${nv(c)}"><b>${b}</b><span>${a}</span></div>`).join("");
      H.say(q(".say", el), ok ? "good" : "bad", !t.length ? "Type something!" : ok ? "The receiver looks in the <b>middle</b> of each bit (the little green marks). Notice: the smallest bit comes <b>first</b>." : "The marks slip into the neighbouring bit (red). With each bit the error grows. That's why the clocks may differ by at most about <b>4–5 %</b> in total, and the start bit sets them to zero again each time.");
    });
    q("#ua", el).addEventListener("input", run);
  };

  /* ---------- I2C / SPI on the wires ---------- */
  L.bus = (el) => {
    el.innerHTML = `<div class="cols"><div><b class="hand">🚌 Bus</b>${H.chips("bus", ["I²C", "SPI"])}</div><div><b class="hand">🙋 Who's there?</b>${H.chips("dev", ["sensor answers", "wrong address", "sensor unplugged"])}</div></div>${H.range("v", "🌡️ The sensor's answer", 0, 255, 23)}<div style="overflow-x:auto"><svg viewBox="0 0 660 190" role="img" aria-label="Signals on the wires" style="min-width:620px"></svg></div><div class="row"><button type="button" class="btn green" data-s>▶ Next clock tick</button><button type="button" class="btn ghost" data-a>⏭ All</button><button type="button" class="btn ghost" data-z>↺</button></div><div class="say"></div>`;
    let bus = 0, dev = 0, n = 99, val = 23;
    const seqOf = () => {
      const b8 = (v) => [7, 6, 5, 4, 3, 2, 1, 0].map((i) => (v >> i) & 1);
      if (bus) return b8(0x80).map((b, i) => ({ a: b, b: 0, t: "“register 0, please read!”", c: "yellow" })).concat(b8(dev === 2 ? 255 : val).map((b) => ({ a: 0, b, t: dev === 2 ? "Nobody's there: the wire stays high, and you read 255. <b>SPI doesn't notice!</b>" : `the sensor answers: <b>${val}</b>`, c: dev === 2 ? "red" : "green" })));
      const ad = dev === 1 ? 0x29 : 0x23, out = [{ t: "<b>START</b>: data falls while the clock is high. “Attention, everyone!”", c: "purple", a: 0, m: "S" }];
      b8((ad << 1) | 1).forEach((b, i) => out.push({ a: b, t: i < 7 ? `address 0x${ad.toString(16)}, bit by bit: “Who's number ${ad}?”` : "read (1) or write (0)?", c: i < 7 ? "yellow" : "orange" }));
      const ack = dev === 0; out.push({ a: ack ? 0 : 1, t: ack ? "<b>ACK</b>: the sensor pulls the wire down: “That's me!”" : "<b>NACK</b>: nobody pulls. The wire stays high: “…hello? Anyone?”", c: ack ? "green" : "red", m: ack ? "ACK" : "NACK" });
      if (ack) { b8(val).forEach((b) => out.push({ a: b, t: `now the sensor speaks: <b>${val}</b>`, c: "blue" })); out.push({ a: 1, t: "NACK from the master: “Thanks, that's enough.”", c: "orange", m: "N" }); }
      out.push({ a: 1, t: "<b>STOP</b>: the bus is free again.", c: "purple", m: "P" }); return out;
    };
    const paint = () => {
      const s = seqOf(), w = 600 / s.length, k = Math.min(n, s.length), X = (i) => 52 + i * w; let g = "", ck = [[X(0), bus ? 50 : 25]], da = [[X(0), bus ? 80 + 30 : 80]], mi = [[X(0), 170]];
      s.slice(0, k).forEach((x, i) => {
        g += `<rect x="${X(i)}" y="16" width="${w}" height="${bus ? 160 : 98}" fill="${nv(x.c)}" opacity=".5"/>`;
        const lo = 50, hi = 25; if (bus || !x.m || x.m.length > 2 || x.m === "N") ck.push([X(i), lo], [X(i) + w * 0.35, lo], [X(i) + w * 0.35, hi], [X(i) + w * 0.8, hi], [X(i) + w * 0.8, lo], [X(i + 1), lo]); else ck.push([X(i), hi], [X(i + 1), hi]);
        const y = x.a ? 80 : 110; da.push([X(i), y], [X(i + 1), y]); if (bus) { const z = x.b ? 140 : 170; mi.push([X(i), z], [X(i + 1), z]); }
        g += `<text class="n" x="${X(i) + w / 2}" y="${bus && i > 7 ? 160 : 100}" text-anchor="middle" font-size="14">${x.m || (bus && i > 7 ? x.b : x.a)}</text>`;
      });
      q("svg", el).innerHTML = g + `<text x="2" y="44" font-size="15">${bus ? "SCK" : "SCL"}</text><text x="2" y="102" font-size="15">${bus ? "MOSI" : "SDA"}</text>${bus ? '<text x="2" y="162" font-size="15">MISO</text>' : ""}<path d="${H.path(ck)}" fill="none" stroke="var(--purple)" stroke-width="3"/><path d="${H.path(da)}" fill="none" stroke="var(--pink)" stroke-width="3.5"/>${bus ? `<path d="${H.path(mi)}" fill="none" stroke="var(--blue)" stroke-width="3.5"/>` : ""}`;
      const last = s[Math.max(0, k - 1)], done = k >= s.length;
      H.say(q(".say", el), done ? (dev === 0 || (bus && dev < 2) ? "good" : "bad") : "", k === 0 ? "Everything's quiet. Press ▶." : done ? (bus ? (dev === 2 ? "255? Looks like a real value, but nobody is there. Always read the sensor's <b>ID register</b> first." : `16 clock ticks, answer <b>${val}</b>. Select by its own wire (CS), no addresses, no ACK: that's why SPI is fast.`) : dev === 0 ? `One start, an address, one answer: <b>${val}</b>. 20 ticks at 100 kHz = 0.2 ms.` : "<b>NACK.</b> That's good news: I²C notices at once that nobody's there. Check the address, then power and pull-ups.") : `Tick ${k}: ${last.t}`);
    };
    const rv = H.ranges(el, (r, out) => { val = r.v; out("v", val); paint(); });
    H.onChips(el, "bus", (i) => { bus = i; paint(); }); H.onChips(el, "dev", (i) => { dev = i; paint(); });
    q("[data-s]", el).onclick = () => { n = n >= seqOf().length ? 1 : n + 1; paint(); }; q("[data-a]", el).onclick = () => { n = 99; paint(); }; q("[data-z]", el).onclick = () => { n = 0; paint(); };
  };

  /* ---------- which connection? ---------- */
  L.link = (el) => {
    const D = [
      // name, emoji, metres, bits/s, power (1 tiny … 4 a lot), wired, note
      ["Bluetooth LE", "🔵", 50, 1e6, 1, 0, "phone nearby, years on a coin cell"], ["Wi-Fi", "📶", 50, 5e7, 4, 0, "fast, straight to the internet, hungry"], ["Thread / Zigbee", "🕸️", 100, 2e5, 1, 0, "devices pass messages on to each other (mesh)"], ["LoRaWAN", "🌾", 10000, 5e3, 1, 0, "kilometres with a tiny battery, but only a few bytes"], ["LTE-M / NB-IoT", "📡", 30000, 3e5, 2, 0, "mobile network, SIM card, monthly fee"], ["LTE / 5G", "🗼", 30000, 1e8, 4, 0, "films from anywhere, big battery"], ["NFC", "💳", 0.04, 4e5, 1, 0, "touch to pair, works without its own battery"],
      ["I²C / SPI", "🧵", 0.3, 1e7, 1, 1, "only on the circuit board"], ["USB", "🔌", 5, 4.8e8, 2, 1, "data and power in one cable"], ["CAN FD", "🚗", 40, 5e6, 2, 1, "robust, many nodes: cars and machines"], ["RS-485", "🏭", 1200, 1e5, 2, 1, "long cables through a noisy factory"], ["Ethernet", "🌐", 100, 1e9, 3, 1, "fast and reliable, can also carry power (PoE)"],
    ];
    el.innerHTML = `${H.chips("w", ["📡 wireless", "🧵 cable", "both"])}<div class="cols c3">${H.range("m", "📏 How far?", 0, 6, 2)}${H.range("b", "🚚 How much data?", 0, 5, 1)}${H.range("p", "🔋 Power", 0, 3, 0)}</div><div class="pick"></div><div class="say"></div>`;
    const M = [[0.03, "touching"], [0.2, "on the board"], [10, "one room"], [40, "a house"], [300, "a street"], [3000, "a village"], [20000, "anywhere"]], B = [[1e2, "a few numbers"], [1e4, "sensor, often"], [2e5, "sound"], [3e6, "pictures"], [2e7, "video"], [3e8, "big files"]], P = [[1, "coin cell, years"], [2, "battery, months"], [3, "charged often"], [4, "from the socket"]]; let w = 0;
    const run = H.ranges(el, (r, out) => {
      out("m", M[r.m][1]); out("b", B[r.b][1]); out("p", P[r.p][1]);
      const why = (d) => (w < 2 && d[5] !== w ? (w ? "no cable" : "needs a cable") : d[2] < M[r.m][0] ? "too short" : d[3] < B[r.b][0] ? "too slow" : d[4] > P[r.p][0] ? "too hungry" : "");
      const fit = D.filter((d) => !why(d));
      q(".pick", el).innerHTML = D.filter((d) => w === 2 || d[5] === w).sort((a, b) => !!why(a) - !!why(b)).map((d) => { const y = why(d); return `<button type="button" class="${y ? "" : "on"}" style="cursor:default;${y ? "opacity:.55" : ""}"><b>${d[1]} ${d[0]}</b><br>${y ? "❌ " + y : "✅ " + d[6]}</button>`; }).join("");
      H.say(q(".say", el), fit.length ? "good" : "bad", fit.length ? `<b>${fit.length}</b> left. ${r.m > 3 && r.b === 0 && !w ? "Far and little data: LoRa's favourite job." : ""}` : "Nothing fits. <b>Far, fast, frugal: pick two.</b> That's physics, not a lack of effort. Do you really have to send everything, or is the result enough?");
    });
    H.onChips(el, "w", (i) => { w = i; run(); });
  };

  /* ---------- PID drone ---------- */
  L.pid = (el) => {
    el.innerHTML = `${H.chips("pre", ["P only", "P + D", "P + I + D", "too wild"], 0)}<div class="cols"><div><svg viewBox="0 0 220 260" style="max-width:240px;margin:auto" role="img" aria-label="Drone"></svg></div><div><svg viewBox="0 0 400 260" role="img" aria-label="Height over time"></svg></div></div><div class="cols c3">${H.range("p", "P · now", 0, 12, 3, 0.1)}${H.range("i", "I · past", 0, 6, 0, 0.1)}${H.range("d", "D · brake", 0, 8, 0, 0.1)}</div><div class="row"><button type="button" class="btn orange" data-w>💨 Wind!</button><button type="button" class="btn ghost" data-r>↺ From the ground</button><button type="button" class="btn ghost" data-l>📦 Heavy parcel</button></div><div class="say"></div>`;
    const [s1, s2] = qa("svg", el), say = q(".say", el); let h = 0, v = 0, I = 0, k = {}, hist = [], t = 0, wind = 0, load = false, acc = 0, msgT = 0;
    const PR = [[3, 0, 0], [5, 0, 3], [5, 2, 3.4], [12, 5, 0.3]]; const reset = () => { h = v = I = t = 0; hist = []; };
    const set = H.ranges(el, (r, out) => { k = r; out("p", r.p); out("i", r.i); out("d", r.d); });
    const pre = (i) => { ["p", "i", "d"].forEach((c, j) => { q(`[data-r="${c}"]`, el).value = PR[i][j]; }); set(); reset(); };
    H.onChips(el, "pre", pre); q("[data-r].btn", el).onclick = reset; q("[data-w]", el).onclick = () => { wind = 1; };
    q("[data-l]", el).onclick = (e) => { load = !load; e.currentTarget.classList.toggle("accent", load); };
    H.loop(el, (dt) => {
      acc += dt; while (acc > 0.01) { acc -= 0.01; t += 0.01;
        const e = (100 - h) / 100; I = Math.max(-1.5, Math.min(1.5, I + e * 0.01)); let u = k.p * e + k.i * I - (k.d * v) / 100; u = Math.max(0, Math.min(5, u + 0.6));   // 1 = hovers; the firmware only guesses 0.6, so P alone stays too low
        const m = load ? 1.35 : 1; const a = (u / m - 1) * 160 - wind * 260 - v * 0.15; wind = Math.max(0, wind - 0.02); v += a * 0.01; h += v * 0.01; if (h < 0) { h = 0; v = Math.max(0, v) * 0.2; } if (h > 170) { h = 170; v = 0; } hist.push(h); if (hist.length > 1000) hist.shift(); }
      const y = 232 - h * 1.2; s1.innerHTML = `<path d="M20 112H200" stroke="var(--green)" stroke-width="3" stroke-dasharray="8 6"/><text x="200" y="105" text-anchor="end" font-size="16">100 cm</text><path d="M10 246H210" stroke="var(--ink)" stroke-width="4"/><g transform="translate(110 ${y})"><path d="M-44 -6H44" stroke="var(--ink)" stroke-width="5"/><ellipse cx="-44" cy="-12" rx="${20 + 4 * Math.sin(t * 60)}" ry="4" fill="var(--blue)"/><ellipse cx="44" cy="-12" rx="${20 + 4 * Math.cos(t * 60)}" ry="4" fill="var(--blue)"/><rect x="-18" y="-14" width="36" height="22" rx="8" fill="var(--yellow)" stroke="var(--ink)" stroke-width="3"/><circle cx="-6" cy="-4" r="2.5" fill="#12302b"/><circle cx="6" cy="-4" r="2.5" fill="#12302b"/>${load ? '<text x="0" y="28" font-size="20" text-anchor="middle">📦</text>' : ""}</g>${wind > 0.05 ? '<text x="110" y="40" font-size="30" text-anchor="middle">💨⬇️</text>' : ""}`;
      s2.innerHTML = `<path d="M10 112H390" stroke="var(--green)" stroke-width="3" stroke-dasharray="8 6"/><path d="M10 232H390M10 232V10" stroke="var(--ink)" stroke-width="2" opacity=".5"/><path d="${H.path(hist.length > 1 ? hist.filter((_, i) => i % 4 === 0).map((x, i) => [10 + i * 1.52, 232 - x * 1.2]) : [[10, 232]])}" fill="none" stroke="var(--pink)" stroke-width="3.5"/><text x="388" y="252" text-anchor="end" font-size="15">last 10 seconds</text>`;
      msgT += dt; if (msgT < 0.3) return; msgT = 0; const r = hist.slice(-250), mx = Math.max(...r), mn = Math.min(...r), avg = r.reduce((a, b) => a + b, 0) / (r.length || 1);
      if (t < 2.5) H.say(say, "", "Take-off…"); else if (mx - mn > 12) H.say(say, "warn", "🎢 It swings. Less P or I, or <b>more D</b> (the brake)."); else if (Math.abs(avg - 100) > 3) H.say(say, "warn", `It's hovering calmly at <b>${Math.round(avg)} cm</b>, not at 100. Something's always missing: that's what <b>I</b> is for.`); else H.say(say, "good", "🎯 Calm, and right at 100 cm. Now press wind, or load the parcel!");
    });
  };
})();
