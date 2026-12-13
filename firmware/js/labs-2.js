/* Hands-on labs, second half: scheduler, battery, flash, updates, security, debugging, pro skills */
(function () {
  const L = FW.labs, esc = FW.esc, H = FW.LH, { q, qa, nv, fmt } = H;
  const kv = (rows) => rows.map(([a, b, c]) => `<div style="--c:${nv(c)}"><b>${b}</b><span>${a}</span></div>`).join("");

  /* ---------- the scheduler ---------- */
  L.sched = (el) => {
    const T = [{ n: "🚨 airbag", per: 50, c: "red" }, { n: "🏮 light", per: 20, c: "yellow" }, { n: "📡 radio", per: 100, c: "blue" }];
    el.innerHTML = `${H.chips("m", ["important ones first (RTOS)", "one after the other (super-loop)"])}<div class="cols c3">${T.map((t, i) => `<div><b class="hand" style="font-size:1.15rem">${t.n} <small>every ${t.per} ms</small></b>${H.range("c" + i, "needs", 1, i === 2 ? 50 : 15, [5, 4, 30][i])}${H.range("p" + i, "priority", 1, 3, [3, 2, 1][i])}</div>`).join("")}</div><div style="overflow-x:auto"><svg viewBox="0 0 700 200" style="min-width:560px" role="img" aria-label="Timeline of the three tasks"></svg></div><div class="kv"></div><div class="say"></div>`;
    let mode = 0;
    const run = H.ranges(el, (r, out) => {
      const N = 400, jobs = [], rows = [[], [], []], miss = [0, 0, 0]; let cur = null, idle = 0;
      T.forEach((t, i) => { out("c" + i, r["c" + i] + " ms"); out("p" + i, r["p" + i]); });
      for (let t = 0; t < N; t++) {
        T.forEach((k, i) => { if (t % k.per === 0) { const old = jobs.find((j) => j.i === i && j.left > 0); if (old) { miss[i]++; old.late = true; old.left = 0; if (cur === old) cur = null; } jobs.push({ i, at: t, left: r["c" + i] }); } });
        const ready = jobs.filter((j) => j.left > 0);
        if (mode === 0) cur = ready.sort((a, b) => r["p" + b.i] - r["p" + a.i] || a.at - b.at)[0]; else if (!cur || cur.left <= 0) cur = ready.sort((a, b) => a.at - b.at || a.i - b.i)[0];
        if (cur) { rows[cur.i].push(t); cur.left--; } else idle++;
      }
      const V = 200, X = (t) => 78 + t * 3.05; let g = [0, 50, 100, 150, 200].map((t) => `<path d="M${X(t)} 8V170" stroke="var(--ink)" opacity=".18"/><text x="${X(t)}" y="190" font-size="13" text-anchor="middle">${t} ms</text>`).join("");
      T.forEach((k, i) => { const y = 14 + i * 52; g += `<text x="2" y="${y + 24}" font-size="15">${k.n}</text>`; for (let t = 0; t < V; t += k.per) g += `<path d="M${X(t)} ${y - 4}V${y + 38}" stroke="var(--pink)" stroke-width="2"/>`; let a = null, p = -9; rows[i].concat(1e9).forEach((t) => { if (t !== p + 1) { if (a !== null && a < V) g += `<rect x="${X(a)}" y="${y}" width="${(Math.min(p, V - 1) - a + 1) * 3.05}" height="34" rx="4" fill="var(--${k.c})" stroke="var(--ink)" stroke-width="1.5"/>`; a = t; } p = t; }); });
      q("svg", el).innerHTML = g;
      const load = T.reduce((a, t, i) => a + r["c" + i] / t.per, 0) * 100, bad = miss.reduce((a, b) => a + b, 0);
      q(".kv", el).innerHTML = kv([["CPU load wanted", fmt(load, 0) + " %", load > 100 ? "red" : "blue"], ...T.map((t, i) => [t.n + ": too late", miss[i] + "×", miss[i] ? "red" : "green"])]);
      H.say(q(".say", el), bad ? (miss[0] ? "bad" : "warn") : "good", load > 100 ? "Over 100 %: no scheduler in the world can do that. Somebody <b>has to</b> lose out. With priorities, at least you decide who." : miss[0] ? "🚨 The <b>airbag</b> comes too late! Give it the highest priority. In the super-loop, a long radio job can block everything." : bad ? "Too late once in a while. Rule of thumb: <b>the shortest period gets the highest priority</b>." : "Everyone on time! Notice how the long radio job is cut into pieces by the others. It doesn't even notice.");
    });
    H.onChips(el, "m", (i) => { mode = i; run(); });
  };

  /* ---------- battery calculator ---------- */
  L.battery = (el) => {
    el.innerHTML = `${H.chips("b", ["🪙 coin cell 220 mAh", "🔋 2 × AA 2,500 mAh", "📱 phone 4,000 mAh"])}<div class="cols"><div>${H.range("a", "🏃 Awake current", 0, 6, 3)}${H.range("t", "⏱️ Awake for", 0, 7, 4)}</div><div>${H.range("e", "🔁 Wakes up every", 0, 7, 3)}${H.range("s", "😴 Sleep current", 0, 7, 1)}</div></div><div class="kv"></div><b class="hand">Where do the electrons go?</b><div class="meter" style="--mc:var(--orange)"><i></i></div><div class="say"></div>`;
    const A = [1, 2, 5, 10, 25, 80, 200], TT = [1, 5, 20, 50, 100, 500, 2000, 10000], E = [1, 5, 10, 60, 600, 3600, 21600, 86400], S = [0.5, 2, 5, 20, 100, 500, 2000, 8000], cap = [220, 2500, 4000]; let b = 0;
    const ev = (s) => (s < 60 ? s + " s" : s < 3600 ? s / 60 + " min" : s / 3600 + " h");
    const run = H.ranges(el, (r, out) => {
      const a = A[r.a], t = TT[r.t] / 1000, e = E[r.e], s = S[r.s] / 1000, tt = Math.min(t, e); out("a", a + " mA"); out("t", t < 1 ? t * 1000 + " ms" : t + " s"); out("e", ev(e)); out("s", S[r.s] >= 1000 ? S[r.s] / 1000 + " mA" : S[r.s] + " µA");
      const wa = a * tt / e, ws = s * (e - tt) / e, avg = wa + ws, h = cap[b] * 0.85 / avg, share = wa / avg * 100;
      const life = h > 87600 ? "10+ years" : h > 8760 ? fmt(h / 8760) + " years" : h > 720 ? fmt(h / 730) + " months" : h > 48 ? fmt(h / 24) + " days" : fmt(h, 0) + " hours";
      q(".kv", el).innerHTML = kv([["lasts", life, h > 8760 ? "green" : h > 720 ? "yellow" : "red"], ["average", avg < 1 ? fmt(avg * 1000) + " µA" : fmt(avg) + " mA", "blue"], ["asleep", fmt(100 - tt / e * 100, 2) + " %", "purple"]]);
      q(".meter i", el).style.width = share + "%";
      H.say(q(".say", el), h > 8760 ? "good" : "", `<b>${fmt(share, 0)} %</b> goes into being awake, <b>${fmt(100 - share, 0)} %</b> into sleeping. ` + (share > 65 ? "So: wake up <b>less often</b>, or finish <b>sooner</b>. The sleep current hardly matters." : share < 35 ? "So: hunt down the <b>sleep current</b>! Pins, pull-ups, sensors. Faster code won't help at all now." : "Both matter about the same.") + (h > 87600 ? " (Above 10 years, the battery simply ages faster than you empty it.)" : ""));
    });
    H.onChips(el, "b", (i) => { b = i; run(); });
  };

  /* ---------- flash wear ---------- */
  L.wear = (el) => {
    el.innerHTML = `${H.chips("m", ["😬 always the same place", "😌 one below the other (log)"])}<div class="row"><button type="button" class="btn green" data-n="1">💾 Save once</button><button type="button" class="btn orange" data-n="1000">One day (1,000×)</button><button type="button" class="btn orange" data-n="30000">One month</button><button type="button" class="btn ghost" data-z>↺ New chip</button></div><div class="slot2"></div><div class="kv"></div><div class="say"></div>`;
    const LIM = 100000, PER = 256; let m = 0, saves = 0, er = [0, 0, 0, 0], pos = 0, blk = 0, dead = false;
    const paint = (first) => {
      q(".slot2", el).innerHTML = er.map((x, i) => `<div><b>block ${"ABCD"[i]}</b><div class="bar${x ? " lit" : ""}"><i style="width:${Math.min(100, x / LIM * 100)}%;background:${x >= LIM ? "var(--red)" : x > LIM * 0.6 ? "var(--orange)" : "var(--yellow)"}"></i><span>${x >= LIM ? "💀 worn out" : fmt(x, 0) + " erases"}${m && blk === i && !dead ? ` · ✏️ ${pos}/${PER}` : ""}</span></div></div>`).join("");
      const days = saves / 1000, life = m ? LIM * 4 * PER / 1000 : LIM / 1000;
      q(".kv", el).innerHTML = kv([["saved", fmt(saves, 0) + "×", "yellow"], ["that's", days >= 365 ? fmt(days / 365) + " years" : fmt(days) + " days", "blue"], ["expected life", life > 365 ? fmt(life / 365, 0) + " years" : fmt(life, 0) + " days", m ? "green" : "red"]]);
      H.say(q(".say", el), dead ? "bad" : m ? "good" : "", dead ? `💀 After <b>${fmt(saves, 0)}</b> saves, block A is dead. The other three are as good as new! What a waste.` : first ? "Each save costs something. Press a button." : m ? `Saving just writes the next line. Only when the block is full (${PER} entries) does the next one get erased. The wear is spread over all four.` : "For each save: erase the whole block, write it again. <b>One erase per save.</b>");
    };
    const save = (n) => { if (dead) return; for (let i = 0; i < n && !dead; i++) { saves++; if (!m) { if (++er[0] >= LIM) dead = true; } else if (++pos >= PER) { pos = 0; blk = (blk + 1) % 4; if (++er[blk] >= LIM) dead = true; } } paint(); };
    const zero = () => { saves = pos = blk = 0; er = [0, 0, 0, 0]; dead = false; paint(true); };
    el.addEventListener("click", (e) => { const b = e.target.closest("[data-n]"); if (b) save(+b.dataset.n); if (e.target.closest("[data-z]")) zero(); });
    H.onChips(el, "m", (i) => { m = i; zero(); }); zero();
  };

  /* ---------- OTA: pull the plug ---------- */
  L.ota = (el) => {
    el.innerHTML = `<div class="cols"><div><b class="hand">Strategy</b>${H.chips("m", ["😱 overwrite", "🅰️🅱️ two slots"])}</div><div><b class="hand">Version 1.5 is…</b>${H.chips("g", ["fine", "broken"])}</div></div><div class="slot2"></div><div class="row"><button type="button" class="btn green" data-u>📡 Start update</button><button type="button" class="btn orange" data-x>⚡ Pull the plug!</button><button type="button" class="btn ghost" data-z>↺ New Lumi</button></div><div class="say"></div>`;
    let m = 0, bad = 0, A, B, run, st, on, boot, tries; const sb = q(".slot2", el), say = q(".say", el);
    const zero = () => { A = { v: "1.4", p: 100, c: "green" }; B = { v: "", p: 0, c: "blue" }; run = "A"; st = "idle"; on = true; boot = 0; tries = 0; H.say(say, "", "Lumi runs version 1.4. Press <b>Start update</b>."); };
    const bar = (n, s) => `<div><b>${n}${run === n[n.length - 1] && on && st !== "brick" ? " 🏃" : ""}</b><div class="bar${s.p > 40 ? " lit" : ""}"><i style="width:${s.p}%;background:${s.p < 100 ? "var(--orange)" : nv(s.c)}"></i><span>${s.v ? `version ${s.v}${s.p < 100 ? ` · ${Math.floor(s.p)} %` : ""}${s.x ? " 💔" : ""}` : "empty"}</span></div></div>`;
    const paint = () => { sb.innerHTML = bar("slot A", A) + (m ? bar("slot B", B) : "") + `<div><b>Lumi</b><div class="bar${on && st !== "brick" ? " lit" : ""}" style="background:${st === "brick" ? "var(--n-red)" : on ? "var(--n-yellow)" : "#222b29"}"><span style="${st === "brick" ? "color:var(--n-ink)" : on ? "" : "color:#fff"}">${st === "brick" ? "🧱 a brick" : !on ? "🌑 no power" : st === "down" ? (m ? "💡 shining, and downloading on the side" : "⏳ updating, please don't touch…") : st === "boot" ? "🔄 restarting" : st === "test" ? "🧪 self-test of 1.5…" : "💡 shining"}</span></div></div>`; };
    const begin = () => { if (!on || st === "down" || st === "boot" || st === "test") return; if (st === "brick") return H.say(say, "bad", "Nobody's home. There's no program left that could load an update. You'd need a debug probe. Press ↺."); const T = m ? (run === "A" ? B : A) : A; if (m && (run === "A" ? A : B).v === "1.5") return H.say(say, "good", "Already on 1.5. Press ↺ to play again."); if (!m && A.v === "1.5") return H.say(say, "good", "Already on 1.5. Press ↺ to play again."); T.v = "1.5"; T.x = !!bad; T.p = 0; st = "down"; H.say(say, "", m ? "The new version trickles into the free slot. The old one keeps running." : "The old version was <b>deleted</b> first. Now the new one is being written in its place. Hold your breath."); };
    const fin = () => {
      if (!m) { if (A.p < 100) { st = "brick"; H.say(say, "bad", "🧱 <b>Bricked.</b> Half a program, and the old one is gone. 10,000 lamps, one thunderstorm: how many come back?"); } else if (A.x) { st = "brick"; H.say(say, "bad", "🧱 The broken version crashes at once. And there's no way back, because 1.4 was deleted."); } else { run = "A"; st = "idle"; H.say(say, "good", "Phew, it worked. This time."); } return; }
      const T = run === "A" ? B : A; if (T.v === "1.5" && T.p >= 100 && !T.tried) { st = "test"; boot = 1.6; T.tried = true; H.say(say, "", "The bootloader starts version 1.5 <b>on probation</b>."); } else if (T.v === "1.5" && T.p < 100) { st = "idle"; H.say(say, "good", "⚡ Power back. The new slot is incomplete, so the bootloader simply starts <b>1.4</b> again. Nobody noticed. Just continue the download."); } else st = "idle";
    };
    q("[data-u]", el).onclick = begin; q("[data-z]", el).onclick = zero;
    q("[data-x]", el).onclick = () => { if (!on) return; on = false; boot = 1.2; if (st === "test") { const T = run === "A" ? B : A; T.tried = true; st = "back"; } else if (st !== "brick") st = st === "down" ? "cut" : "idle"; H.say(say, "warn", "⚡ Dark! … the power comes back in a moment."); };
    H.onChips(el, "m", (i) => { m = i; zero(); }); H.onChips(el, "g", (i) => { bad = i; zero(); });
    H.loop(el, (dt) => {
      if (!on) { boot -= dt; if (boot <= 0) { on = true; if (st === "cut") fin(); else if (st === "back") { st = "idle"; H.say(say, "good", "⚡ Power cut in the middle of the self-test: not confirmed, so <b>back to 1.4</b>. Safe is safe."); } else if (st !== "brick") H.say(say, "good", "Power's back, Lumi shines on."); } }
      else if (st === "down") { const T = m ? (run === "A" ? B : A) : A; T.p = Math.min(100, T.p + dt * 24); if (T.p >= 100) { st = "boot"; boot = 1; H.say(say, "", "Complete, signature ok. Restart!"); } }
      else if (st === "boot") { boot -= dt; if (boot <= 0) fin(); }
      else if (st === "test") { boot -= dt; if (boot <= 0) { const T = run === "A" ? B : A; if (T.x) { st = "idle"; H.say(say, "good", "💔 The self-test failed. Rex barks, the bootloader goes <b>back to 1.4</b>. Lumi shines, and Hazel gets a message: “1.5 is broken!”"); } else { run = run === "A" ? "B" : "A"; st = "idle"; H.say(say, "good", "🎉 Self-test passed: version 1.5 says “keep me!”. And 1.4 stays in the other slot as a spare."); } } }
      paint();
    });
    zero();
  };

  /* ---------- a small "find the line" game: security + debugging ---------- */
  const lineGame = (el, cases, finish) => {
    let i = 0, score = 0, tried = false;
    const draw = () => {
      const c = cases[i];
      if (!c) { el.innerHTML = `<div class="say ${score > cases.length / 2 ? "good" : "warn"}"><b>${score} of ${cases.length}</b> at the first try. ${finish(score)}</div><button type="button" class="btn accent" data-again>↺ Again</button>`; return; }
      tried = false;
      el.innerHTML = `<div class="row" style="justify-content:space-between"><b class="hand" style="font-size:1.2rem">${c.t}</b><span class="hand">${i + 1} / ${cases.length}</span></div>${c.s ? `<div class="say warn">${c.s}</div>` : ""}<div class="lines">${FW.dedent(c.c).split("\n").map((l, k) => `<button type="button" data-l="${k + 1}">${FW.hl(l || " ", "c").replace(/^<span class="ln"[^>]*>|<\/span>$/g, "")}</button>`).join("")}</div><div class="say">Tap the suspicious line.</div>`;
    };
    el.addEventListener("click", (e) => {
      if (e.target.closest("[data-again]")) { i = score = 0; return draw(); } if (e.target.closest("[data-nx]")) { i++; return draw(); }
      const b = e.target.closest("[data-l]"); if (!b || q("[data-nx]", el)) return; const c = cases[i], says = qa(".say", el), s = says[says.length - 1];
      if (+b.dataset.l === c.l) { if (!tried) score++; b.classList.add("ok"); H.say(s, "good", "✅ " + c.w); s.insertAdjacentHTML("afterend", `<button type="button" class="btn accent" data-nx>Next case →</button>`); }
      else { tried = true; b.classList.add("no"); H.say(s, "bad", "That one's fine. " + (c.h || "Look again!")); }
    });
    draw();
  };
  L.hole = (el) => lineGame(el, [
    { t: "📡 The login", c: `
      bool login(const char *pw)
      {
          if (strcmp(pw, "admin") == 0)
              return true;
          return same_hash(pw, stored);
      }`, l: 3, w: "A <b>back door</b>: the same password in every device. Somebody thought it was practical for testing.", h: "What would work on every lamp in the world?" },
    { t: "🏷️ The device name", c: `
      char name[16];

      void on_rename(const char *text)
      {
          log_info("rename");
          strcpy(name, text);
          settings_save();
      }`, l: 6, w: "<b>No length check.</b> With 200 letters, everything behind <code>name</code> gets overwritten.", h: "What if the text is 200 letters long?" },
    { t: "📦 The update", c: `
      void on_update(image_t *img)
      {
          if (img->size > SLOT_SIZE) return;
          if (crc32(img) != img->crc) return;
          flash_write(SLOT_B, img);
          reboot();
      }`, l: 4, w: "A <b>CRC isn't a signature</b>. Anyone can calculate one that fits their fake.", h: "Who could have made this file?" },
    { t: "☁️ The cloud", c: `
      void connect(void)
      {
          tls_config_t cfg = defaults();
          cfg.verify_server = false;
          cfg.timeout_ms = 5000;
          tls_connect("api.lumi.example", &cfg);
      }`, l: 4, w: "Encrypted, but <b>with whom?</b> Without checking the certificate, anyone in between can pretend to be the server.", h: "It's encrypted. But who's at the other end?" },
    { t: "🔑 The key", c: `
      static const uint8_t KEY[16] =
          { 0x4c, 0x75, 0x6d, 0x69, /* … */ };

      void seal(msg_t *m)
      {
          random_bytes(m->nonce, 12);
          aes_gcm(KEY, m);
      }`, l: 1, w: "<b>One key for all</b>, right in the code. Open one lamp, own all of them. Each device needs its own.", h: "What's the same in all 100,000 lamps?" },
    { t: "📏 The packet", c: `
      void on_packet(uint8_t *p, int len)
      {
          if (len < 2) return;
          uint8_t n = p[1];
          uint8_t out[64];
          memcpy(out, &p[2], n);
          send(out, n);
      }`, l: 6, w: "The packet <b>says itself</b> how long it is, and the code believes it. With n = 255, secrets from memory get sent along. That's how “Heartbleed” worked in 2014.", h: "Who decides how large n is?" },
  ], (s) => (s === 6 ? "Glitch is crying. 🎉" : "Each one of these holes has existed in real products. Often."));
  L.bughunt = (el) => lineGame(el, [
    { t: "🕵️ Case 1: the deaf lamp", s: "“Works with -O0. With -O2, the button does nothing at all.”", c: `
      bool pressed = false;

      void BUTTON_IRQHandler(void) { pressed = true; }

      int main(void)
      {
          while (!pressed) { }
          lamp(255);
      }`, l: 1, w: "Missing <b>volatile</b>. The compiler sees: nobody changes it in this loop. So it looks once and never again. {{ch:registers}}", h: "Who writes, who reads, and does the compiler know?" },
    { t: "🕵️ Case 2: the 49-day bug", s: "“Runs for seven weeks. Then the light stays on forever.”", c: `
      uint32_t off_at;

      void on_touch(void)
      {
          lamp(200);
          off_at = millis() + 60000;
      }

      void loop(void)
      {
          if (millis() > off_at) lamp(0);
      }`, l: 11, w: "The millisecond counter <b>overflows</b> after 49.7 days. Compare distances: <code>millis() - start > 60000</code>. {{ch:timers}}", h: "What's the largest number that fits in 32 bits?" },
    { t: "🕵️ Case 3: the restless restarter", s: "“Restarts as soon as somebody opens the settings page.”", c: `
      void show_settings(void)
      {
          char page[4096];
          settings_t *s = settings_get();
          format_page(page, s);
          send(page, strlen(page));
      }`, l: 3, w: "4 KB on a stack that's perhaps only 2 KB: <b>stack overflow</b>. Make it <code>static</code>, or send it in pieces. {{ch:memory}}", h: "Where does this big thing live?" },
    { t: "🕵️ Case 4: the number that jumps", s: "“The counter is wrong about once an hour. Only ever by one.”", c: `
      volatile int count = 0;

      void SENSOR_IRQHandler(void) { count++; }

      void loop(void)
      {
          if (count >= 10) {
              count -= 10;
              give_cookie();
          }
      }`, l: 8, w: "<b>Race!</b> Read, subtract, write: if the interrupt comes in between, its step is lost. Briefly disable interrupts. {{ch:interrupts}}", h: "Reading, calculating, writing: three steps. What can come in between?" },
    { t: "🕵️ Case 5: the crash without a sensor", s: "“HardFault, but only on devices with a broken cable.”", c: `
      void log_temperature(void)
      {
          sensor_t *s = sensor_find(0x23);
          int t = s->temperature;
          if (t > 500) alarm();
          printf("%d\\n", t);
      }`, l: 4, w: "If nobody answers, <code>s</code> is <b>NULL</b>. Reading there = HardFault. Always check the answer first.", h: "What does sensor_find give you if there's nothing to find?" },
  ], (s) => (s >= 4 ? "Sherlock Hazel! 🎉" : "Real detectives need several tries, too."));

  /* ---------- sign & tamper: real SHA-256, toy RSA ---------- */
  const K = []; (() => { let n = 2; const p = (x) => { for (let i = 2; i * i <= x; i++) if (x % i === 0) return false; return true; }; while (K.length < 64) { if (p(n)) K.push((Math.cbrt(n) % 1) * 4294967296 >>> 0); n++; } })();
  const sha256 = (str) => {
    const b = [...new TextEncoder().encode(str)], l = b.length * 8; b.push(128); while (b.length % 64 !== 56) b.push(0); for (let i = 7; i >= 0; i--) b.push(Math.floor(l / 2 ** (8 * i)) & 255);
    let h = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19]; const rr = (x, n) => (x >>> n) | (x << (32 - n));
    for (let o = 0; o < b.length; o += 64) {
      const w = []; for (let i = 0; i < 64; i++) w[i] = i < 16 ? (b[o + i * 4] << 24) | (b[o + i * 4 + 1] << 16) | (b[o + i * 4 + 2] << 8) | b[o + i * 4 + 3] : (w[i - 16] + (rr(w[i - 15], 7) ^ rr(w[i - 15], 18) ^ (w[i - 15] >>> 3)) + w[i - 7] + (rr(w[i - 2], 17) ^ rr(w[i - 2], 19) ^ (w[i - 2] >>> 10))) | 0;
      let [a, c, d, e, f, g, i2, j] = h;
      for (let i = 0; i < 64; i++) { const t1 = (j + (rr(f, 6) ^ rr(f, 11) ^ rr(f, 25)) + ((f & g) ^ (~f & i2)) + K[i] + w[i]) | 0, t2 = ((rr(a, 2) ^ rr(a, 13) ^ rr(a, 22)) + ((a & c) ^ (a & d) ^ (c & d))) | 0; j = i2; i2 = g; g = f; f = (e + t1) | 0; e = d; d = c; c = a; a = (t1 + t2) | 0; }
      h = h.map((x, i) => (x + [a, c, d, e, f, g, i2, j][i]) | 0);
    }
    return h.map((x) => (x >>> 0).toString(16).padStart(8, "0")).join("");
  };
  FW.sha256 = sha256;
  const N = 3233n * 1n, E = 17n, D = 2753n; const pw = (b, e, m) => { let r = 1n; b %= m; while (e) { if (e & 1n) r = (r * b) % m; b = (b * b) % m; e >>= 1n; } return r; };
  const chunks = (h) => h.slice(0, 16).match(/../g).map((x) => BigInt("0x" + x));     // 8 bytes of the hash, one by one: a toy!
  L.sign = (el) => {
    const O = "if (dark) lamp(160);  // Lumi 1.5 by Hazel";
    el.innerHTML = `<label for="sg">📦 The firmware (change something!)</label><input type="text" id="sg" value="${esc(O)}" maxlength="80" autocomplete="off" spellcheck="false"><div class="row" style="margin-top:10px"><button type="button" class="btn green" data-a="sign">💍 Hazel signs it</button><button type="button" class="btn orange" data-a="evil">😈 Glitch changes it</button><button type="button" class="btn ghost" data-a="forge">😈 …and signs with Glitch's own key</button><button type="button" class="btn ghost" data-a="z">↺</button></div><b class="hand">🖐️ Fingerprint (SHA-256)</b><div class="mono h"></div><b class="hand">📜 Signature that came along</b><div class="mono s"></div><div class="say"></div>`;
    const inp = q("#sg", el); let sig = null, base = "";
    const sign = (d) => chunks(sha256(inp.value)).map((c) => pw(c, d, N));
    const paint = () => {
      const h = sha256(inp.value); if (!base) base = h;
      const diff = [...h].filter((c, i) => c !== base[i]).length;
      q(".h", el).innerHTML = [...h].map((c, i) => (c !== base[i] ? `<span class="r">${c}</span>` : c)).join(""); q(".s", el).textContent = sig ? sig.map((x) => x.toString(16).padStart(3, "0")).join(" ") : "(none)";
      const s = q(".say", el); if (!sig) return H.say(s, "warn", "🏮 Lumi: “No seal? <b>I won't start that.</b>”");
      const ok = chunks(h).every((c, i) => pw(sig[i], E, N) === c);
      H.say(s, ok ? "good" : "bad", ok ? "🏮 Lumi opens the seal with Hazel's <b>public</b> key and compares the fingerprints: <b>identical. I'll start it!</b>" : `🏮 Lumi: “The seal doesn't match. <b>Rejected!</b>” ${diff ? `(${diff} of 64 characters of the fingerprint are different, because of one little change.)` : ""}`);
    };
    el.addEventListener("click", (e) => {
      const b = e.target.closest("[data-a]"); if (!b) return; const a = b.dataset.a;
      if (a === "sign") { sig = sign(D); base = sha256(inp.value); } else if (a === "evil") inp.value = inp.value.includes("160") ? inp.value.replace("160", "255") : inp.value + "!"; else if (a === "forge") { if (inp.value === O) inp.value = O.replace("160", "255"); sig = sign(1019n); } else { inp.value = O; sig = null; base = ""; } paint();
    });
    inp.addEventListener("input", paint); paint();
  };

  /* ---------- fit the flash ---------- */
  L.fit = (el) => {
    const O = [["Compile with <code>-Os</code> instead of <code>-O0</code>", 14, "harder to step through while debugging", 0], ["<code>--gc-sections</code>: throw away unused functions", 6, "nothing. Simply do it", 0], ["Link-time optimisation <code>-flto</code>", 4, "slower builds", 0], ["<code>printf(\"%f\")</code> → whole tenths", 15, "ten minutes of work", 0], ["Pack the pictures (RLE)", 7, "a little CPU time when drawing", 0], ["Log texts as numbers (tokenised log)", 5, "you need a tool to read the log", 0], ["Leave out the disco mode", 6, "four users will be sad", 1], ["Remove the watchdog and the CRC", 2, "😱 devices hang and settings break", 2], ["Remove the signature check", 9, "😱 anyone can install anything", 2]];
    el.innerHTML = `<div class="slot2"><div><b>Flash</b><div class="bar lit"><i></i><span></span></div></div></div>${O.map((o, i) => `<label class="opt" data-k="${i}"><input type="checkbox"><span>${o[0]}<br><small>Price: ${o[2]}</small></span><b>−${o[1]} KB</b></label>`).join("")}<div class="say"></div>`;
    const paint = () => {
      const on = qa(".opt", el).map((l) => { const c = q("input", l).checked; l.classList.toggle("on", c); return c; }), s = O.reduce((a, o, i) => a + (on[i] ? o[1] : 0), 0), kb = 92 - s, bad = O.some((o, i) => on[i] && o[3] === 2), n = on.filter(Boolean).length;
      const b = q(".bar i", el); b.style.width = Math.min(100, kb / 92 * 100) + "%"; b.style.background = kb > 64 ? "var(--n-red)" : "var(--n-green)"; q(".bar span", el).textContent = `${kb} KB of 64 KB`;
      H.say(q(".say", el), kb > 64 ? (n ? "warn" : "bad") : bad ? "bad" : "good", kb > 64 ? `Still <b>${kb - 64} KB</b> too much. ${n ? "Go on!" : "<code>region FLASH overflowed by 28 KB</code>"}` : bad ? "It fits, but at what price? Never save on <b>safety and security</b>. Find it somewhere else!" : `🎉 It fits, with ${64 - kb} KB to spare${on[6] ? "" : ", and even the disco mode survived"}. (Numbers are an example. Yours: <code>arm-none-eabi-nm --size-sort</code>.)`);
    };
    el.addEventListener("change", paint); paint();
  };

  /* ---------- staged rollout ---------- */
  L.rollout = (el) => {
    const N = 200, STG = [1, 10, 25, 50, 100]; let upd, bad, sick, stage, ended, day;
    el.innerHTML = `<div class="people" aria-hidden="true">${"<i></i>".repeat(N)}</div><div class="kv"></div><div class="row"><button type="button" class="btn green" data-a="step"></button><button type="button" class="btn orange" data-a="all">🚀 Everyone at once</button><button type="button" class="btn ghost" data-a="stop">🛑 Stop and fix</button><button type="button" class="btn ghost" data-a="z">↺ New version</button></div><div class="say"></div>`;
    const cells = qa(".people i", el), say = q(".say", el), ord = [...Array(N).keys()].sort(() => Math.random() - 0.5);
    const zero = () => { upd = sick = stage = day = 0; ended = false; bad = Math.random() < 0.6 ? [0.06, 0.15, 0.4][Math.floor(Math.random() * 3)] : 0; cells.forEach((c) => (c.className = "")); H.say(say, "", "Version 1.5 is ready. The tests are green. Perhaps it's perfect. Perhaps not. <b>One square = 5,000 lamps.</b>"); paint(); };
    const roll = (pct) => { const to = Math.max(1, Math.round(N * pct / 100)); for (; upd < to; upd++) { const c = cells[ord[upd]], x = bad && (Math.random() < bad || (upd === 1 && bad > 0.1)); c.className = x ? "x" : "n"; if (x) sick++; } day += 2; };
    const paint = () => { q(".kv", el).innerHTML = kv([["updated", fmt(upd * 5000, 0), "green"], ["no longer report", fmt(sick * 5000, 0), sick ? "red" : "blue"], ["day", day, "yellow"]]); q('[data-a="step"]', el).textContent = stage < STG.length ? `▶ Next stage: ${STG[stage]} %` : "✅ everyone has it"; };
    el.addEventListener("click", (e) => {
      const b = e.target.closest("[data-a]"); if (!b) return; const a = b.dataset.a; if (a === "z") return zero(); if (ended) return H.say(say, "", "This one's over. Press ↺ for a new version, perhaps with a different surprise.");
      if (a === "stop") { ended = true; H.say(say, sick ? "good" : "warn", sick ? `🛑 Stopped in time. <b>${fmt(sick * 5000, 0)}</b> lamps need help, ${fmt((N - upd) * 5000, 0)} never noticed anything. You're a hero.` : upd ? (bad ? "Good instinct! There really was a hidden bug in it." : "Stopped, although everything was fine. Costs a few days, hurts nobody.") : "Nothing has been sent yet."); return; }
      if (a === "all") { roll(100); stage = STG.length; } else { if (stage >= STG.length) return; roll(STG[stage++]); } paint();
      const done = upd >= N; if (done) { ended = true; H.say(say, sick ? "bad" : "good", sick ? `😱 <b>${fmt(sick * 5000, 0)} broken lamps.</b> ${a === "all" ? "All in one night. Your phone's ringing." : "The red squares were there earlier. Did you look?"}` : a === "all" ? "Lucky you! This time there was no bug. Would you bet a million lamps on it again?" : "🎉 Everyone's on 1.5, nobody is angry, and you slept well."); } else H.say(say, sick ? "bad" : "good", sick ? `👀 ${fmt(sick * 5000, 0)} lamps have gone quiet. Keep going, or 🛑?` : `${STG[stage - 1]} % have it, all report in. But small groups don't show rare bugs yet…`);
    }); zero();
  };

  /* ---------- advisor ---------- */
  L.advisor = (el) => {
    const Q = [["🔋 Power", ["battery, years", "battery, days", "socket"]], ["📡 Connection", ["none", "Bluetooth / Thread", "Wi-Fi / internet"]], ["🖥️ Display / camera", ["none or LEDs", "small display", "big screen or camera"]], ["🏭 How many?", ["1–10", "hundreds", "100,000+"]], ["❤️ If it fails…", ["annoying", "expensive", "dangerous"]], ["🧑‍🎓 Your experience", ["beginner", "some", "a lot"]]], a = [0, 1, 0, 1, 0, 1];
    el.innerHTML = `<div class="cols">${Q.map((x, i) => `<div><b class="hand">${x[0]}</b>${H.chips("q" + i, x[1], a[i])}</div>`).join("")}</div><div class="pile" style="margin-top:6px"><b style="--c:var(--n-green)">🧭 My suggestion</b><div></div></div><div class="say"></div>`;
    const go = () => {
      const [p, c, d, n, r, x] = a, R = []; const linux = d === 2 || (c === 2 && p === 2 && d > 0 && x > 0);
      const chip = d === 2 ? ["Application processor with embedded Linux (Raspberry Pi CM, i.MX, STM32MP)", "a camera or a big screen needs lots of RAM and drivers"] : c === 2 ? ["ESP32-C3/C6/S3" + (linux ? ", or a small Linux module" : ""), "Wi-Fi on board, certified module, cheap"] : c === 1 ? ["nRF52/nRF54 or ESP32-C6/H2", p === 0 ? "the thriftiest Bluetooth chips there are" : "Bluetooth and Thread are built in"] : n === 2 && d === 0 ? ["a tiny MCU: PY32, CH32V003, STM32C0, PIC, AVR", "at this quantity, each cent counts"] : ["STM32G0/U0, RP2040/RP2350 or AVR", "simple, cheap, well documented"];
      R.push(["🧠 Chip", ...chip]);
      R.push(d === 2 ? ["🏗️ Base", "Yocto or Buildroot", "one image, the same everywhere, A/B updates"] : x === 0 ? ["🏗️ Base", "Arduino or MicroPython first, vendor kit later", "a quick success keeps you going"] : c === 2 ? ["🏗️ Base", "ESP-IDF (FreeRTOS inside)", "Wi-Fi, OTA and secure boot come with it"] : c === 1 ? ["🏗️ Base", "Zephyr / nRF Connect SDK", "Bluetooth, MCUboot and power saving fit together"] : r === 2 ? ["🏗️ Base", "a certified RTOS, or bare metal kept very simple", "fewer lines, easier to prove"] : ["🏗️ Base", "bare-metal super-loop", "without a radio, you don't need more"]);
      R.push(["✍️ Language", r === 2 ? "C with MISRA rules, or Ada/SPARK, or qualified Rust" : x === 0 ? "C++ (Arduino) or Python" : c === 2 && x === 2 ? "Rust or C" : "C", r === 2 ? "there are certified tools for it" : "the most examples and the best support"]);
      R.push(["🔄 Update", c === 0 ? "by cable or USB, with a rescue mode" : "signed, A/B with rollback", c === 0 ? "nobody can attack it from afar" : "if it has a radio, it needs updates"]);
      if (p === 0) R.push(["😴 Power", "deep sleep below 5 µA, wake up rarely", "measure with a power profiler before the first board is ordered"]);
      if (n === 2) R.push(["🏭 Quantity", "two sources for each part, test rig, optimise", "10 cents × 100,000 = 10,000 euros"]); else if (n === 0) R.push(["🛠️ Quantity", "ready-made dev board, 3D-printed case", "your time is the most expensive part"]);
      if (r === 2) R.push(["🛟 Safety", "second independent shutdown, hazard analysis, outside experts", "{{ch:safety}}. Please don't do it alone"]); else if (r === 1) R.push(["🛟 Robustness", "watchdog, brown-out, crash reports", "{{ch:watchdog}}"]);
      q(".pile > div", el).innerHTML = FW.links(R.map(([t, b, w]) => `<div class="rc"><b>${t}: ${b}</b>${w}</div>`).join(""));
      const s = q(".say", el); if (d === 2 && p === 0) H.say(s, "bad", "⚠️ A camera or a big screen <b>and</b> years on a battery: that contradicts itself. Consider e-paper, or wake the big processor only for seconds."); else if (c === 2 && p === 0) H.say(s, "warn", "⚠️ Wi-Fi and years on a battery is hard. Only possible if it sends a few times a day. Or: Bluetooth/Thread plus a small gateway at the socket."); else if (r === 2 && x === 0) H.say(s, "bad", "⚠️ Dangerous device + beginner: build the prototype, but get experts in before anybody uses it."); else H.say(s, "good", "Fits together well. It's a starting point, not a law: compare two or three candidates and build the riskiest bit first.");
    };
    Q.forEach((_, i) => H.onChips(el, "q" + i, (v) => { a[i] = v; go(); })); go();
  };
})();
