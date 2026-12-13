/* =========================================================
   The virtual board: a code editor, a pretend circuit board and a look inside the chip.
   FW.board("<example>", title, sub, { pick: ["blink", …] }) returns the HTML for a lab;
   FW.labs.board brings it to life with MiniMCU (js/minimcu.js).
   ========================================================= */
(function () {
  const esc = FW.esc, q = (s, r) => r.querySelector(s), qa = (s, r) => [...r.querySelectorAll(s)];

  /* ---------- example programs: id → [name, code] ---------- */
  const EX = (FW.EX = {
    blink: ["💡 Blink", String.raw`
      int main(void)
      {
          while (1) {          // forever…
              led_on(0);       // light on
              delay_ms(500);   // wait half a second
              led_off(0);      // light off
              delay_ms(500);
          }
      }`],
    cpu: ["🧠 Watch the CPU", String.raw`
      int apples = 3;
      int pears  = 4;
      int fruit;

      int main(void)
      {
          fruit = apples + pears;
          led_write(fruit);     // show it in binary
          while (1) { }
      }`],
    regs: ["🎚️ Bare registers", String.raw`
      #define LED0  BIT(0)
      #define LED5  BIT(5)

      int main(void)
      {
          GPIO_DIR = LED0 | LED5;     // these two pins are outputs
          GPIO_SET = LED0;            // LED 0 on, the others stay

          while (1) {
              GPIO_TGL = LED0 | LED5; // flip both at once
              delay_ms(400);
          }
      }`],
    chaser: ["🏃 Running light", String.raw`
      int main(void)
      {
          uint8_t pattern = 1;
          while (1) {
              led_write(pattern);
              delay_ms(90);
              pattern = (pattern << 1) | (pattern >> 7);   // rotate
          }
      }`],
    blocking: ["😴 Blocking", String.raw`
      int main(void)
      {
          while (1) {
              led_toggle(0);
              delay_ms(2000);               // Chip sleepwalks for 2 s…

              if (button_pressed(BTN_A)) {  // …and only then looks here
                  led_toggle(7);
                  print("button!");
              }
          }
      }`],
    nonblocking: ["🤹 Non-blocking", String.raw`
      int main(void)
      {
          uint32_t last_blink = 0;
          bool was_down = false;

          while (1) {
              if (millis() - last_blink >= 2000) {   // is it time yet?
                  last_blink += 2000;
                  led_toggle(0);
              }

              bool down = button_pressed(BTN_A);     // looked at all the time
              if (down && !was_down) {
                  led_toggle(7);
                  print("button!");
              }
              was_down = down;
          }
      }`],
    button: ["🔘 Button", String.raw`
      #define BUTTON BIT(BTN_A)     // pin 8

      int main(void)
      {
          GPIO_DIR  = BIT(0);       // pin 0 out, pin 8 in
          GPIO_PULL = BUTTON;       // try removing this line!

          while (1) {
              if (GPIO_IN & BUTTON)   // not pressed: pulled up to 1
                  GPIO_CLR = BIT(0);
              else                    // pressed: connected to 0
                  GPIO_SET = BIT(0);
          }
      }`],
    dimmer: ["🎛️ Dimmer", String.raw`
      int main(void)
      {
          while (1) {
              uint32_t knob = adc_read(KNOB);    // 0 … 4095 (12 bits)
              lamp(knob / 16);                   // 0 … 255  (8 bits)
              led_write((1 << (knob / 456)) - 1); // a bar of LEDs
              delay_ms(20);
          }
      }`],
    breathe: ["🌬️ Breathing lamp", String.raw`
      int main(void)
      {
          int level = 0, step = 5;
          lamp_color(120, 200, 255);

          while (1) {
              lamp(level * level / 255);  // eyes are not linear: square it
              level += step;
              if (level >= 255 || level <= 0)
                  step = -step;           // turn around
              delay_ms(20);
          }
      }`],
    timer: ["⏱️ Hardware timer", String.raw`
      int main(void)
      {
          GPIO_DIR    = 0xFF;
          TIMER_PRESC = 1000;           // 1 MHz / 1000 = 1 tick per ms
          TIMER_TOP   = 250;            // full after 250 ticks
          TIMER_CTRL  = TIMER_ENABLE;

          while (1) {
              if (TIMER_FLAG) {         // did it run over?
                  TIMER_FLAG = 0;       // clear the flag
                  GPIO_TGL = BIT(2);
              }
          }
      }`],
    irq: ["🔔 Interrupts", String.raw`
      volatile uint32_t seconds = 0;
      volatile bool     pressed = false;

      void TIMER_IRQHandler(void)      // rings every second
      {
          seconds++;
      }

      void BUTTON_IRQHandler(void)     // rings when A goes down
      {
          pressed = true;              // keep it short!
      }

      int main(void)
      {
          timer_start(1000);
          button_irq(BTN_A);

          while (1) {
              __WFI();                 // sleep until somebody rings
              led_write(seconds);
              if (pressed) {
                  pressed = false;
                  printf("pressed at second %d\n", seconds);
              }
          }
      }`],
    race: ["🏁 Race condition", String.raw`
      volatile int cookies = 0;
      volatile int rings   = 0;

      void TIMER_IRQHandler(void) { cookies++; rings++; }

      int main(void)
      {
          int mine = 0;
          timer_start(1);
          while (rings < 2000) {
              // __disable_irq();     // take away the // here…
              cookies++;              // read, add 1, write back
              // __enable_irq();      // …and here
              mine++;
          }
          __disable_irq();
          printf("should be %d\nreally is %d\n", mine + rings, cookies);
          while (1) { }
      }`],
    uart: ["💬 Talk to it", String.raw`
      int main(void)
      {
          print("Hi! Type a digit 0-7, or x");
          while (1) {
              int c = uart_getc();          // -1 = nothing arrived
              if (c >= '0' && c <= '7') {
                  led_toggle(c - '0');
                  printf("toggled LED %c\n", c);
              } else if (c == 'x') {
                  led_write(0);
                  print("all off");
              }
          }
      }`],
    traffic: ["🚦 State machine", String.raw`
      typedef enum { RED, RED_YELLOW, GREEN, YELLOW } state_t;

      const uint16_t how_long[] = { 2000, 600, 2000, 800 };
      const uint8_t  lights[]   = { 1, 3, 4, 2 };   // bit 0 red, 1 yellow, 2 green

      int main(void)
      {
          state_t  state = RED;
          uint32_t since = millis();

          while (1) {
              led_write(lights[state]);

              if (millis() - since >= how_long[state]) {
                  state = (state == YELLOW) ? RED : state + 1;
                  since = millis();
              }
          }
      }`],
    watchdog: ["🐶 Watchdog", String.raw`
      int main(void)
      {
          if (reset_cause() == RESET_WATCHDOG)
              print("Rex: I had to reset you. Woof!");
          else
              print("Good morning!");

          watchdog_start(1000);          // pat Rex at least every second

          while (1) {
              watchdog_feed();           // *pat pat*
              led_toggle(0);
              delay_ms(200);

              if (button_pressed(BTN_B)) {
                  print("Oops, stuck in a loop…");
                  while (1) { }          // hang: no more pats
              }
          }
      }`],
    nvm: ["💾 Remember me", String.raw`
      #define ADDR 0

      int main(void)
      {
          uint8_t starts = nvm_read(ADDR);
          if (starts == 0xFF) starts = 0;   // empty flash reads 0xFF
          starts++;
          nvm_write(ADDR, starts);

          printf("I woke up %d times\n", starts);
          led_write(starts);
          while (1) { __WFI(); }            // now press the power plug
      }`],
    sleepy: ["🛌 Awake or asleep", String.raw`
      void TIMER_IRQHandler(void) { }

      int main(void)
      {
          timer_start(500);

          while (1) {
              led_toggle(0);
              __WFI();           // asleep until the timer rings
              // delay_ms(500);  // awake and bored: swap it and
                                 // compare the battery meter
          }
      }`],
    tune: ["🎵 Little tune", String.raw`
      const uint16_t notes[] = { 262, 294, 330, 349, 392, 392, 440, 440, 392 };

      int main(void)
      {
          for (int i = 0; i < 9; i++) {
              led_write(1 << (i % 8));
              tone(notes[i]);
              delay_ms(220);
              tone(0);
              delay_ms(40);
          }
          led_write(0);
          while (1) { __WFI(); }
      }`],
    ring: ["🎡 Ring buffer", String.raw`
      #define SIZE 8                     // a power of two
      uint8_t buf[SIZE];
      volatile uint8_t head, tail;       // head: write here, tail: read here

      bool put(uint8_t v)
      {
          uint8_t next = (head + 1) & (SIZE - 1);
          if (next == tail) return false;     // full
          buf[head] = v;
          head = next;
          return true;
      }

      int get(void)
      {
          if (head == tail) return -1;        // empty
          uint8_t v = buf[tail];
          tail = (tail + 1) & (SIZE - 1);
          return v;
      }

      int main(void)
      {
          for (int i = 1; i <= 10; i++)
              printf("put %d: %s\n", i, put(i) ? "ok" : "FULL");
          int v;
          while ((v = get()) >= 0) printf("got %d\n", v);
          while (1) { }
      }`],
    crash: ["💥 Crash it", String.raw`
      int main(void)
      {
          int *p = NULL;        // points at nothing
          print("Here we go…");
          delay_ms(500);
          *p = 42;              // HardFault!
          print("never printed");
      }`],
    overflow: ["🥞 Stack overflow", String.raw`
      int dig(int depth)
      {
          int bucket[10];          // 40 bytes on the stack, every time
          bucket[0] = depth;
          if (depth % 25 == 0) printf("depth %d\n", depth);
          return dig(depth + 1) + bucket[0];   // never stops
      }

      int main(void)
      {
          return dig(1);
      }`],
    lumi: ["🏮 Lumi, complete", String.raw`
      /* Lumi the night light: touch = next mode, dark room = lamp on */
      typedef enum { OFF, GLOW, BREATHE, AUTO } mode_t;
      const char *names[] = { "off", "glow", "breathe", "auto" };

      #define ADDR_MODE  0
      #define DARK       1500
      #define BRIGHT     1900              // two limits: no flicker in between

      volatile bool touched = false;
      void BUTTON_IRQHandler(void) { touched = true; }
      void TIMER_IRQHandler(void)  { }     // just wakes us up

      /* move the lamp gently towards a target */
      void fade_to(int target)
      {
          static int now = 0;
          if (now < target) now += (target - now) / 8 + 1;
          if (now > target) now -= (now - target) / 8 + 1;
          lamp(now);
      }

      int breathe(uint32_t t)
      {
          int x = (t / 8) % 512;
          if (x > 255) x = 511 - x;
          return x * x / 255;
      }

      int main(void)
      {
          mode_t   mode = nvm_read(ADDR_MODE);   // what was it yesterday?
          bool     dark = false;
          uint32_t last_touch = 0;

          if (mode > AUTO) mode = AUTO;          // empty or broken? be safe
          if (reset_cause() == RESET_WATCHDOG) print("(Rex woke me)");
          printf("Lumi 1.0, mode %s\n", names[mode]);

          lamp_color(255, 190, 110);
          button_irq(BTN_A);
          timer_start(20);                       // 50 steps a second
          watchdog_start(500);

          while (1) {
              __WFI();                           // sleep between steps
              watchdog_feed();

              if (touched) {
                  touched = false;
                  if (millis() - last_touch > 150) {     // debounce
                      last_touch = millis();
                      mode = (mode + 1) % 4;
                      nvm_write(ADDR_MODE, mode);
                      printf("mode %s\n", names[mode]);
                  }
              }

              uint32_t light = adc_read(LIGHT);
              if (light < DARK)   dark = true;
              if (light > BRIGHT) dark = false;

              switch (mode) {
                  case OFF:     fade_to(0);                  break;
                  case GLOW:    fade_to(160);                break;
                  case BREATHE: fade_to(breathe(millis()));  break;
                  case AUTO:    fade_to(dark ? 160 : 0);     break;
              }
          }
      }`],
  });

  FW.board = (ex, title, sub = "", o = {}) => `<div class="lab mcu" data-lab="board" data-ex="${ex}" data-pick="${(o.pick || []).join(",")}" data-tab="${o.tab || "c"}" data-speed="${o.speed || 1}" data-show="${o.show || ""}"><div class="lab-top"><b>🔌 ${title}</b>${sub ? `<span>${sub}</span>` : ""}</div><div class="lab-body"></div></div>`;

  const lampSvg = `<svg viewBox="0 0 120 150" class="lumi" role="img" aria-label="Lumi the lamp"><defs><radialGradient id="GID"><stop offset="0" stop-color="var(--lc)" stop-opacity="1"/><stop offset="1" stop-color="var(--lc)" stop-opacity="0"/></radialGradient></defs><circle class="halo" cx="60" cy="72" r="60" fill="url(#GID)"/><path d="M46 26 Q60 2 74 26" fill="none" stroke="#e7d3a0" stroke-width="5"/><rect x="36" y="24" width="48" height="11" rx="5" fill="#d98a3a"/><rect class="glass" x="31" y="35" width="58" height="70" rx="18" fill="#17423b" stroke="#e7d3a0" stroke-width="4"/><rect class="glow" x="33" y="37" width="54" height="66" rx="16" fill="var(--lc)"/><rect x="28" y="104" width="64" height="15" rx="6" fill="#d98a3a"/><circle cx="50" cy="66" r="4.5" fill="#12302b"/><circle cx="70" cy="66" r="4.5" fill="#12302b"/><path d="M51 78 Q60 87 69 78" fill="none" stroke="#12302b" stroke-width="3.5" stroke-linecap="round"/></svg>`;
  const NAMES = ["power-on", "watchdog", "fault", "software"];
  let uid = 0;

  FW.labs.board = function (el) {
    const host = el.parentElement, ds = host.dataset, gid = "lg" + ++uid;
    const picks = ds.pick ? (ds.pick === "all" ? Object.keys(EX) : ds.pick.split(",")) : [];
    el.innerHTML = `${picks.length > 1 ? `<div class="chips ex">${picks.map((k) => `<button type="button" data-k="${k}">${EX[k][0]}</button>`).join("")}</div>` : ""}
    <div class="two mcu-g">
      <div>
        <div class="chips tabs2"><button type="button" data-t="c" class="on">📝 C code</button><button type="button" data-t="asm">🤖 What Chip reads</button><button type="button" data-t="mem">🔬 Inside the chip</button></div>
        <div class="pane-c"><div class="ed"><div class="scr"><pre aria-hidden="true"></pre><textarea spellcheck="false" autocomplete="off" autocapitalize="off" wrap="off" aria-label="Firmware source code in C"></textarea></div></div></div>
        <div class="pane-asm" hidden><div class="tty asm"></div></div>
        <div class="pane-mem" hidden></div>
        <div class="row"><button type="button" class="btn green run">⚡ Flash &amp; run</button><button type="button" class="btn ghost pause">⏸ Pause</button><button type="button" class="btn ghost step">👣 Step</button>
        <label class="spd">Speed <select><option value="1">real time</option><option value="0.1">10× slower</option><option value="0.002">slow motion</option></select></label></div>
        <div class="say msg" aria-live="polite">Press <b>Flash &amp; run</b>: the code is compiled, copied into the chip, and started.</div>
      </div>
      <div class="pcb">
        <div class="pcb-top"><span class="chipface"><i></i><i></i><b></b></span><span class="stat"></span><span class="rst"></span></div>
        <div class="leds">${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => `<span><i></i><small>${i}</small></span>`).join("")}</div>
        <div class="mid2">${lampSvg.replace(/GID/g, gid)}<div class="btns"><button type="button" class="pb" data-b="0">A</button><button type="button" class="pb" data-b="1">B</button><button type="button" class="plug" title="Pull the plug and put it back">🔌 power off / on</button><button type="button" class="snd" aria-pressed="false">🔇 <span class="hz">0 Hz</span></button></div></div>
        <div class="knobs"><label>🎛️ Knob <output></output><input type="range" min="0" max="4095" value="2048" data-i="knob"></label><label>☀️ Room light <output></output><input type="range" min="0" max="4095" value="3000" data-i="light"></label></div>
        <div class="wdt" hidden>🐶 <span class="meter"><i></i></span></div>
        <div class="serial"><div class="sh">💬 Serial monitor</div><pre></pre><form><input type="text" maxlength="40" placeholder="type to the chip, press Enter" aria-label="Send text to the chip"><button type="submit">Send</button></form></div>
      </div>
    </div>`;
    const ta = q(".ed textarea", el), pre = q(".ed pre", el), msg = q(".msg", el), ser = q(".serial pre", el), asmBox = q(".asm", el), mem = q(".pane-mem", el);
    let prog = null, m = null, on = false, tab = "c", speed = +ds.speed || 1, acc = 0, errLine = 0, text = "", hot = -1;
    const load = (k) => { ta.value = FW.dedent(EX[k][1]); paint(); qa(".ex button", el).forEach((b) => b.classList.toggle("on", b.dataset.k === k)); };
    const paint = () => { pre.innerHTML = FW.hl(ta.value + (ta.value.endsWith("\n") ? " " : ""), "c"); if (errLine) { const l = qa(".ln", pre)[errLine - 1]; if (l) l.classList.add("bad"); } hot = -1; };
    const say = (h, c = "") => { msg.className = "say msg " + c; msg.innerHTML = h; };
    ta.addEventListener("input", () => { errLine = 0; paint(); });
    ta.addEventListener("keydown", (e) => {
      if (e.key === "Tab" && !e.shiftKey && !ta.dataset.esc) { e.preventDefault(); ta.setRangeText("    ", ta.selectionStart, ta.selectionEnd, "end"); paint(); }
      else if (e.key === "Escape") { ta.dataset.esc = "1"; setTimeout(() => delete ta.dataset.esc, 3000); }
      else if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) { e.preventDefault(); flash(); }
      else if (e.key === "Enter") { const s = ta.value.slice(0, ta.selectionStart), ind = s.slice(s.lastIndexOf("\n") + 1).match(/^ */)[0] + (/\{\s*$/.test(s) ? "    " : ""); if (ind) { e.preventDefault(); ta.setRangeText("\n" + ind, ta.selectionStart, ta.selectionEnd, "end"); paint(); } }
    });
    const utf = (t) => { try { return decodeURIComponent(escape(t)); } catch (e) { return t; } };
    const put = (c) => { text += c; if (text.length > 4000) text = text.slice(-3000); ser.dataset.dirty = "1"; };
    function build() {
      const p = MiniMCU.compile(ta.value);
      if (!p.ok) { errLine = p.error.line; paint(); on = false; say(`🚫 <b>Line ${p.error.line}:</b> ${esc(p.error.msg)}`, "bad"); return null; }
      errLine = 0; paint();
      asmBox.innerHTML = p.asm.map((a) => (a.label ? `<span class="ln">${FW.hl(a.label + ":", "asm")}</span>` : `<span class="ln" data-a="${a.i}">${FW.hl("  " + a.addr.toString(16).padStart(4, "0") + ":  " + a.txt, "asm").replace(/^<span class="ln"[^>]*>|<\/span>$/g, "")}</span>`)).join("");
      return p;
    }
    function flash() {
      prog = build(); if (!prog) return;
      const keepNvm = m && m.nvm, old = m && m.in; text = ""; ser.textContent = "";
      m = new MiniMCU.Machine(prog, {
        onUart: put,
        onReset: (c) => { put(`\n--- reset: ${NAMES[c]} ---\n`); q(".rst", el).textContent = "↺ " + NAMES[c]; if (c === 1) { const f = q(".chipface", el); f.classList.remove("woof"); void f.offsetWidth; f.classList.add("woof"); } },
        onFault: (f) => { on = false; errLine = f.line; paint(); put("\n*** HardFault ***\n"); say(`💥 <b>HardFault at line ${f.line}:</b> ${esc(f.msg)}`, "bad"); },
      });
      if (keepNvm) { m.nvm = keepNvm; }
      if (old) m.in = old;
      qa("[data-i]", el).forEach((i) => (m.in[i.dataset.i] = +i.value));
      q(".rst", el).textContent = ""; on = true; acc = 0;
      say(`✅ Compiled: <b>${prog.flash}</b> bytes of flash, <b>${prog.ram}</b> bytes of RAM for variables. Running!`, "good");
      pauseLbl(); draw();
    }
    const pauseLbl = () => (q(".pause", el).textContent = on || !m ? "⏸ Pause" : "▶ Go on");
    function hotLine(force) {
      if (!m || (speed > 0.05 && on && !force)) { if (hot !== -1) { qa(".ln.hot", el).forEach((l) => l.classList.remove("hot")); hot = -1; } return; }
      if (hot === m.pc) return; hot = m.pc;
      qa(".ln.hot", el).forEach((l) => l.classList.remove("hot"));
      const l = qa(".ln", pre)[m.line() - 1]; if (l) { l.classList.add("hot"); const sc = q(".ed .scr", el), y = l.offsetTop; if (y < sc.scrollTop || y > sc.scrollTop + sc.clientHeight - 30) sc.scrollTop = y - 80; }
      const a = q(`[data-a="${m.pc}"]`, asmBox); if (a) { a.classList.add("hot"); const y = a.offsetTop; if (y < asmBox.scrollTop || y > asmBox.scrollTop + asmBox.clientHeight - 40) asmBox.scrollTop = y - 90; }
    }
    const hex = (v, n = 8) => "0x" + (v >>> 0).toString(16).padStart(n, "0");
    function drawMem() {
      if (tab !== "mem") return;
      if (!m) { mem.innerHTML = `<div class="say">Flash the chip first, then look inside.</div>`; return; }
      const U = { k: "int", size: 1, s: false }, vars = Object.entries(prog.globals).slice(0, 14).map(([n, g]) => {
        const t = g.ty, el1 = t.k === "arr" ? t.of : t, cnt = t.k === "arr" ? Math.min(8, t.n) : 1, o = [];
        if (el1.k === "struct" || el1.k === "arr") { for (let i = 0; i < Math.min(12, t.size); i++) o.push(m.ram[g.at - MiniMCU.RAM + i].toString(16).padStart(2, "0")); }
        else for (let i = 0; i < cnt; i++) { const i0 = g.at - MiniMCU.RAM + i * el1.size, sz = el1.size; o.push(sz === 1 ? (el1.s ? (m.ram[i0] << 24) >> 24 : m.ram[i0]) : sz === 2 ? (el1.s ? m.dv.getInt16(i0, true) : m.dv.getUint16(i0, true)) : el1.k === "ptr" ? hex(m.dv.getInt32(i0, true)) : el1.s ? m.dv.getInt32(i0, true) : m.dv.getUint32(i0, true)); }
        return `<tr><td>${esc(n)}</td><td>${hex(g.at)}</td><td><b>${o.join(" ")}${t.k === "arr" && t.n > cnt ? " …" : ""}</b></td></tr>`;
      }).join("");
      const stack = MiniMCU.RAM + MiniMCU.RAM_SIZE - m.r[13], smax = MiniMCU.RAM + MiniMCU.RAM_SIZE - m.minSp, p = m.p;
      mem.innerHTML = `<div class="regs">${[...m.r].slice(0, 13).map((v, i) => `<span><small>r${i}</small>${v > -100000 && v < 1000000 ? v : hex(v)}</span>`).join("")}<span class="s"><small>sp</small>${hex(m.r[13])}</span><span class="s"><small>pc</small>${hex(64 + m.pc * 4)}</span></div>
      <div class="per"><b>GPIO_OUT</b> <code>${(p.out & 1023).toString(2).padStart(10, "0")}</code> <b>GPIO_IN</b> <code>${((m.pins() >> 8) & 3).toString(2).padStart(2, "0")}</code> <b>PWM</b> <code>${p.duty}</code> <b>TIMER</b> <code>${m.perRead(0x4000300c)}</code></div>
      ${vars ? `<table class="vars"><tr><th>variable</th><th>address</th><th>value</th></tr>${vars}</table>` : `<p class="empty">No global variables. The local ones live on the stack.</p>`}
      <div class="gauge">🥞 Stack ${stack} bytes now, ${smax} at most<span class="meter"><i style="width:${Math.min(100, (smax / MiniMCU.RAM_SIZE) * 100)}%;--mc:var(--orange)"></i></span></div>
      <div class="gauge">📦 Flash ${prog.flash} of 65536 bytes<span class="meter"><i style="width:${Math.max(0.8, (prog.flash / 65536) * 100)}%;--mc:var(--purple)"></i></span></div>`;
    }
    const leds = qa(".leds i", el), lum = q(".lumi", el), stat = q(".stat", el), face = q(".chipface", el);
    let lastMem = 0, level = 0;
    function draw(t = performance.now()) {
      if (!m) return;
      const p = m.p, lit = p.out & p.dir;
      leds.forEach((l, i) => l.classList.toggle("on", !!(lit & (1 << i))));
      level += (p.duty / 255 - level) * 0.6; if (level < 0.004) level = 0;
      const rgb = p.rgb; lum.style.setProperty("--lc", `rgb(${rgb >> 16},${(rgb >> 8) & 255},${rgb & 255})`); lum.style.setProperty("--lv", level.toFixed(3));
      const st = m.fault ? "💥 crashed" : m.ended ? "🏁 main() ended" : !on ? "⏸ paused" : m.sleeping ? "😴 asleep" : m.wait !== null ? "⏳ waiting" : "🏃 working";
      const aw = m.cyc ? (m.awake / m.cyc) * 100 : 100;
      stat.innerHTML = `<b>${st}</b> ${(m.cyc / 1e6).toFixed(m.cyc < 1e5 ? 5 : 2)} s · 🔋 awake <b>${aw > 99.5 ? 100 : aw < 10 ? aw.toFixed(1) : aw.toFixed(0)}%</b>`;
      face.className = "chipface " + (m.fault ? "dead" : m.sleeping && on ? "zz" : "") + (face.classList.contains("woof") ? " woof" : "");
      const w = q(".wdt", el); w.hidden = !p.wdt; if (p.wdt) { const k = Math.max(0, 1 - (m.cyc - p.wdtAt) / (p.wdt * 1000)); const i = q("i", w); i.style.width = k * 100 + "%"; i.style.setProperty("--mc", k > 0.4 ? "var(--green)" : "var(--red)"); }
      if (ser.dataset.dirty) { delete ser.dataset.dirty; ser.textContent = utf(text); ser.scrollTop = 1e6; }
      q(".hz", el).textContent = p.tone + " Hz"; sound(p.tone);
      if (t - lastMem > 120) { lastMem = t; drawMem(); }
      hotLine();
      if (m.ended && on) { on = false; pauseLbl(); }
    }
    /* optional beeps */
    let ac = null, osc = null, gain = null, sndOn = false;
    function sound(hz) { if (!ac) return; gain.gain.value = sndOn && on && hz > 30 ? 0.05 : 0; if (hz > 30) osc.frequency.value = Math.min(6000, hz); }
    q(".snd", el).addEventListener("click", (e) => {
      sndOn = !sndOn; const b = e.currentTarget; b.setAttribute("aria-pressed", sndOn); b.firstChild.textContent = sndOn ? "🔊 " : "🔇 ";
      if (sndOn && !ac) { try { ac = new (window.AudioContext || window.webkitAudioContext)(); osc = ac.createOscillator(); osc.type = "square"; gain = ac.createGain(); gain.gain.value = 0; osc.connect(gain).connect(ac.destination); osc.start(); } catch (x) { ac = null; } }
    });
    let last = performance.now(), dead = false, vis = true;
    const io = new IntersectionObserver((en) => (vis = en[0].isIntersecting)); io.observe(el);
    (function loop(now) {
      if (!document.contains(el)) { dead = true; io.disconnect(); if (ac) ac.close(); return; }
      const dt = Math.min(50, now - last); last = now;
      if (m && on && vis) {
        if (speed < 0.05) { acc += dt; if (acc > 420) { acc = 0; m.wait !== null || m.sleeping ? m.run(60) : m.step(); } }
        else m.run(dt * speed);
        draw(now);
      } else if (ac) sound(0);
      requestAnimationFrame(loop);
    })(last);

    q(".run", el).addEventListener("click", flash);
    q(".pause", el).addEventListener("click", () => { if (!m) return flash(); if (m.fault || m.ended) return; on = !on; pauseLbl(); draw(); hotLine(true); });
    q(".step", el).addEventListener("click", () => { if (!m) { flash(); if (!m) return; } if (m.fault || m.ended) return; on = false; pauseLbl(); m.step(); draw(); hotLine(true); lastMem = 0; drawMem(); if (tab === "c" && !m.fault) say(`👣 One instruction done. Next: line <b>${m.line()}</b>. Look at <b>🤖 What Chip reads</b> or <b>🔬 Inside the chip</b> while stepping.`); });
    const sel = q(".spd select", el); sel.value = ds.speed && [...sel.options].some((o) => o.value === ds.speed) ? ds.speed : "1"; speed = +sel.value;
    sel.addEventListener("change", () => { speed = +sel.value; hotLine(); });
    const setTab = (t) => { tab = t; qa(".tabs2 button", el).forEach((b) => b.classList.toggle("on", b.dataset.t === t)); ["c", "asm", "mem"].forEach((k) => (q(".pane-" + k, el).hidden = k !== t)); if (t === "asm" && !prog) { prog = build(); } hot = -1; drawMem(); hotLine(!on); };
    qa(".tabs2 button", el).forEach((b) => b.addEventListener("click", () => setTab(b.dataset.t)));
    qa(".ex button", el).forEach((b) => b.addEventListener("click", () => { load(b.dataset.k); setTab("c"); flash(); }));
    qa(".pb", el).forEach((b) => {
      const i = +b.dataset.b, dn = (v) => { b.classList.toggle("down", v); if (m) m.press(i, v); };
      b.addEventListener("pointerdown", (e) => { b.setPointerCapture && b.setPointerCapture(e.pointerId); dn(true); });
      ["pointerup", "pointercancel", "lostpointercapture"].forEach((n) => b.addEventListener(n, () => dn(false)));
      b.addEventListener("keydown", (e) => { if ((e.key === " " || e.key === "Enter") && !e.repeat) { e.preventDefault(); dn(true); } });
      b.addEventListener("keyup", () => dn(false)); b.addEventListener("blur", () => dn(false)); b.addEventListener("contextmenu", (e) => e.preventDefault());
    });
    q(".plug", el).addEventListener("click", () => { if (!m) return flash(); const keep = m.in; m.reset(0); m.in = keep; errLine = 0; paint(); put("\n--- power-on ---\n"); on = true; pauseLbl(); say("🔌 Power gone, power back. RAM forgot everything; flash remembers."); });
    qa("[data-i]", el).forEach((i) => { const f = () => { i.parentElement.querySelector("output").textContent = i.value; if (m) m.in[i.dataset.i] = +i.value; }; i.addEventListener("input", f); f(); });
    q("form", el).addEventListener("submit", (e) => { e.preventDefault(); const i = q("form input", el); if (m && i.value) { const b = MiniMCU.utf8(i.value); m.type(b); put("> " + b + "\n"); } i.value = ""; draw(); });
    load(ds.ex); if (ds.tab !== "c") setTab(ds.tab);
  };
})();
