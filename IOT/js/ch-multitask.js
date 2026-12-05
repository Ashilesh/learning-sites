/* Extra chapter: Doing many things at once — millis(), interrupts, FreeRTOS, watchdog */
(function () {
  IOT.add({
    id: 'c26', n: 10.7, color: 'blue', level: 'Intermediate', short: 'Many things at once', title: 'Doing many things at once: millis(), interrupts and tasks',
    sub: 'why delay() freezes everything, and four ways to fix it — up to FreeRTOS and the watchdog', tag: 'one CPU, many jobs',
    html: `
${IOT.kid('A board is a <b>chef with many pans</b>. If the chef stares at one pan for a whole minute (<code>delay()</code>), the others burn and nobody opens the door. A good chef <b>glances at the clock</b> and checks each pan in turn (<code>millis()</code>). The <b>doorbell</b> (an interrupt) makes the chef run to the door at once. A big kitchen hires <b>helpers</b> (tasks).')}
<div data-stage></div>
<h3>Feel the difference</h3>
<div class="two">
  <div class="widget" style="--c:var(--blue)"><h4>Two LEDs and a button</h4>
    <div class="pill-row" id="mtMode"><button class="pill on" type="button" data-m="delay">delay() code</button><button class="pill" type="button" data-m="millis">millis() code</button></div>
    <p style="display:flex;gap:18px;align-items:center;flex-wrap:wrap"><span id="mtA" style="width:26px;height:26px;border-radius:50%;border:2.5px solid var(--ink);display:inline-block"></span><span class="small">LED A (1 s)</span>
      <span id="mtB" style="width:26px;height:26px;border-radius:50%;border:2.5px solid var(--ink);display:inline-block"></span><span class="small">LED B (0.3 s)</span></p>
    <p><button class="btn" type="button" id="mtBtn">Press the button</button></p>
    <p><span class="readout" id="mtOut">0 / 0</span> <span class="small">presses noticed</span></p>
    <p class="small" id="mtCpu"></p>
  </div>
  <div>
    <p class="small">In <b>delay()</b> mode the code blinks A, waits 1 s, blinks B, waits 0.3 s, and only then looks at the button. LED B can’t keep its rhythm and quick presses fall into the gaps. In <b>millis()</b> mode the loop never waits: it checks the clock thousands of times a second and does whatever is due.</p>
    ${IOT.tabs([
      { t: 'delay() — freezes', h: IOT.code('blocking.ino', `<span class="k">void</span> <span class="f">loop</span>() {
  <span class="f">toggle</span>(LED_A); <span class="f">delay</span>(<span class="n">1000</span>);   <span class="c">// CPU does NOTHING for 1 s</span>
  <span class="f">toggle</span>(LED_B); <span class="f">delay</span>(<span class="n">300</span>);
  <span class="k">if</span> (<span class="f">digitalRead</span>(BTN) == LOW) <span class="f">beep</span>();  <span class="c">// checked once per 1.3 s!</span>
}`) },
      { t: 'millis() — never waits', h: IOT.code('non_blocking.ino', `<span class="k">unsigned long</span> lastA = <span class="n">0</span>, lastB = <span class="n">0</span>;
<span class="k">void</span> <span class="f">loop</span>() {
  <span class="k">unsigned long</span> now = <span class="f">millis</span>();          <span class="c">// ms since power-on</span>
  <span class="k">if</span> (now - lastA >= <span class="n">1000</span>) { lastA = now; <span class="f">toggle</span>(LED_A); }
  <span class="k">if</span> (now - lastB >= <span class="n">300</span>)  { lastB = now; <span class="f">toggle</span>(LED_B); }
  <span class="k">if</span> (<span class="f">digitalRead</span>(BTN) == LOW) <span class="f">beep</span>();  <span class="c">// checked ~100,000×/s</span>
}`) },
      { t: 'Interrupt', h: IOT.code('interrupt.ino', `<span class="k">volatile bool</span> pressed = <span class="k">false</span>;           <span class="c">// shared with the ISR</span>
<span class="k">void</span> IRAM_ATTR <span class="f">onPress</span>() { pressed = <span class="k">true</span>; }  <span class="c">// tiny and fast!</span>

<span class="k">void</span> <span class="f">setup</span>() {
  <span class="f">pinMode</span>(BTN, INPUT_PULLUP);
  <span class="f">attachInterrupt</span>(BTN, onPress, FALLING);  <span class="c">// HIGH→LOW edge</span>
}
<span class="k">void</span> <span class="f">loop</span>() {
  <span class="k">if</span> (pressed) { pressed = <span class="k">false</span>; <span class="f">beep</span>(); }   <span class="c">// do the real work here</span>
}`) },
      { t: 'FreeRTOS tasks', h: IOT.code('tasks.ino — ESP32', `<span class="k">void</span> <span class="f">blinkTask</span>(<span class="k">void</span>*) {
  <span class="k">for</span> (;;) { <span class="f">toggle</span>(LED_A); <span class="f">vTaskDelay</span>(<span class="f">pdMS_TO_TICKS</span>(<span class="n">1000</span>)); }  <span class="c">// sleeps only THIS task</span>
}
<span class="k">void</span> <span class="f">sensorTask</span>(<span class="k">void</span>*) {
  <span class="k">for</span> (;;) { <span class="f">publish</span>(<span class="f">readTemp</span>()); <span class="f">vTaskDelay</span>(<span class="f">pdMS_TO_TICKS</span>(<span class="n">5000</span>)); }
}
<span class="k">void</span> <span class="f">setup</span>() {
  <span class="f">xTaskCreatePinnedToCore</span>(blinkTask,  <span class="s">"blink"</span>,  <span class="n">2048</span>, NULL, <span class="n">1</span>, NULL, <span class="n">1</span>);
  <span class="f">xTaskCreatePinnedToCore</span>(sensorTask, <span class="s">"sensor"</span>, <span class="n">4096</span>, NULL, <span class="n">1</span>, NULL, <span class="n">0</span>);
}
<span class="k">void</span> <span class="f">loop</span>() { <span class="f">vTaskDelay</span>(<span class="n">1</span>); }`) }
    ])}
  </div>
</div>
<h3>Which technique when?</h3>
<div class="tbl scroll"><table class="stack"><thead><tr><th>Technique</th><th>Good for</th><th>Watch out</th></tr></thead><tbody>
  <tr><td data-l="Technique"><b>delay()</b></td><td data-l="Good for">Tiny tests that do one thing</td><td data-l="Watch out">Freezes everything else: buttons, Wi-Fi reconnects, MQTT keep-alives</td></tr>
  <tr><td data-l="Technique"><b>millis() timers</b></td><td data-l="Good for">Most projects: blink, read, send on separate schedules</td><td data-l="Watch out">Use <code>now - last &gt;= interval</code> so it survives the 49-day rollover</td></tr>
  <tr><td data-l="Technique"><b>Interrupts</b></td><td data-l="Good for">Very short or very important events: pulses, counters, wake-up</td><td data-l="Watch out">Keep the ISR tiny: no <code>Serial</code>, <code>delay</code> or Wi-Fi inside; mark shared variables <code>volatile</code></td></tr>
  <tr><td data-l="Technique"><b>State machine</b></td><td data-l="Good for">Things with modes: IDLE → MEASURE → WATERING → WAIT</td><td data-l="Watch out">Draw the states on paper first; every state needs a way out</td></tr>
  <tr><td data-l="Technique"><b>FreeRTOS tasks</b></td><td data-l="Good for">Bigger ESP32 projects: Wi-Fi, display and sensors at once, on two cores</td><td data-l="Watch out">Share data through queues or mutexes; give each task enough stack</td></tr>
</tbody></table></div>
<div class="grid g4">
  <div class="sticky" style="--s:var(--blue-s)"><h4>Debounce</h4>A button “bounces” for ~5–20 ms. Ignore changes that come faster than ~30 ms.</div>
  <div class="sticky" style="--s:var(--green-s)"><h4>State machine</h4>A <code>switch (state)</code> in <code>loop()</code> that moves between named modes. Simple, readable, testable.</div>
  <div class="sticky" style="--s:var(--pink-s)"><h4>Watchdog</h4>A timer that reboots the board if your code stops “feeding” it — rescues devices stuck far away.</div>
  <div class="sticky" style="--s:var(--yellow-s)"><h4>Measure it</h4>Print <code>micros()</code> before and after a slow call to find what blocks your loop.</div>
</div>
${IOT.quiz([
  { q: 'Your loop has delay(5000) and the button feels “broken”. Best fix?', o: ['Use millis() timers so the loop never waits', 'Press the button harder', 'Add another delay'], a: 0, why: 'With non-blocking timing the loop checks the button thousands of times a second.' },
  { q: 'What should an interrupt handler (ISR) do?', o: ['Set a flag or count something, then return quickly', 'Connect to Wi-Fi and send an email', 'Wait for the button to be released'], a: 0, why: 'Long work inside an ISR blocks everything else and can crash the ESP32. Do the work in loop().' },
  { q: 'A sensor library hangs forever 1 day in 30. The board is on a roof. What saves you?', o: ['A watchdog timer that reboots the board', 'A bigger battery', 'A longer delay'], a: 0, why: 'Feed the watchdog in your loop. If the loop freezes, the watchdog resets the chip automatically.' }
])}`,
    init(sec) {
      const q = (s) => sec.querySelector(s);
      let mode = 'delay', a = false, b = false, pressedAt = -1, total = 0, seen = 0, gen = 0;
      const paint = () => { q('#mtA').style.background = a ? 'var(--red)' : 'transparent'; q('#mtB').style.background = b ? 'var(--green)' : 'transparent'; };
      const wait = (ms, g) => new Promise((r) => setTimeout(() => r(g === gen), ms));
      const check = () => { if (pressedAt > 0 && performance.now() - pressedAt < 150) { seen++; pressedAt = -1; q('#mtBtn').textContent = 'Beep! noticed'; setTimeout(() => (q('#mtBtn').textContent = 'Press the button'), 500); } q('#mtOut').textContent = `${seen} / ${total}`; };
      const cpu = (t) => (q('#mtCpu').innerHTML = t);
      async function runDelay(g) {
        while (g === gen) {
          a = !a; paint(); cpu('CPU: <b>waiting in delay(1000)…</b> not looking at anything');
          if (!(await wait(1000, g))) return;
          b = !b; paint(); cpu('CPU: <b>waiting in delay(300)…</b>');
          if (!(await wait(300, g))) return;
          cpu('CPU: checking the button (for a split second)'); check();
          if (!(await wait(40, g))) return;
        }
      }
      function runMillis(g) {
        let lastA = performance.now(), lastB = lastA;
        cpu('CPU: looping thousands of times a second — <b>never waiting</b>');
        const tick = () => {
          if (g !== gen) return;
          const now = performance.now();
          if (now - lastA >= 1000) { lastA = now; a = !a; paint(); }
          if (now - lastB >= 300) { lastB = now; b = !b; paint(); }
          check(); setTimeout(tick, 10);
        };
        tick();
      }
      const start = () => { gen++; seen = 0; total = 0; check(); (mode === 'delay' ? runDelay : runMillis)(gen); };
      let running = false;
      new IntersectionObserver((e) => { const vis = e[0].isIntersecting; if (vis && !running) { running = true; start(); } else if (!vis && running) { running = false; gen++; } }).observe(q('#mtBtn'));
      q('#mtBtn').addEventListener('click', () => { total++; pressedAt = performance.now(); check(); });
      q('#mtMode').addEventListener('click', (e) => { const p = e.target.closest('.pill'); if (!p) return; mode = p.dataset.m; q('#mtMode').querySelectorAll('.pill').forEach((x) => x.classList.toggle('on', x === p)); if (running) start(); });
      paint();
    },
    scene(ctx) {
      const { C, THREE } = ctx;
      ctx.cyl(5.2, 5.4, 0.3, 0xfff3dc, { y: 0.15, seg: 56 });
      ctx.cyl(1.25, 1.35, 0.3, C.dark, { y: 0.45 });
      ctx.chip(1.5, 1.5, 'CPU', { y: 0.6, h: 0.35, size: 44 });
      const R = 3.5, names = ['LED A', 'LED B', 'button', 'sensor', 'Wi-Fi'], cols = [C.red, C.green, C.orange, C.purple, C.teal];
      const ang = (i) => Math.PI / 2 + i * (Math.PI * 2 / 5);
      const posOf = (i, y = 0.3) => new THREE.Vector3(Math.cos(ang(i)) * R, y, -Math.sin(ang(i)) * R);
      const pads = [], items = [];
      names.forEach((n, i) => {
        const p = posOf(i);
        pads.push(ctx.cyl(0.85, 0.85, 0.1, cols[i], { x: p.x, y: 0.35, z: p.z, mo: { emissive: 0 } }));
      });
      const ledA = ctx.led(C.red, { ...xz(0), y: 0.4, r: 0.32 }), ledB = ctx.led(C.green, { ...xz(1), y: 0.4, r: 0.32 });
      const btn = ctx.group({ ...xz(2), y: 0.4, s: 1.8 }); ctx.button({ parent: btn });
      const finger = ctx.cyl(0.16, 0.16, 1.2, 0xf1c27d, { ...xz(2), y: 2.2 });
      const ball = ctx.sphere(0.22, C.red, { ...xz(2), y: 1.25, glow: true });
      const bell = ctx.cone(0.35, 0.5, C.yellow, { x: posOf(2).x + 0.9, y: 1.4, z: posOf(2).z + 0.3 });
      const sens = KIT.module(ctx, { ...xz(3), y: 0.4, part: 'dht', pcb: C.purple, w: 1.0, d: 0.9, pins: 3 });
      ctx.cyl(0.05, 0.05, 1.0, C.dark, { ...xz(4), y: 0.9 });
      const waves = ctx.antennaWaves({ ...xz(4), y: 1.4, color: C.teal });
      function xz(i) { const p = posOf(i); return { x: p.x, z: p.z }; }
      const hour = ctx.group({ ...xz(0), y: 2.0 });
      ctx.cone(0.32, 0.5, C.yellow, { parent: hour, y: 0.25, rx: Math.PI }); ctx.cone(0.32, 0.5, C.yellow, { parent: hour, y: -0.25 });
      const nameL = names.map((n, i) => ctx.label(posOf(i, 1.4), `<b>${n}</b>`, { color: ['var(--red)', 'var(--green)', 'var(--orange)', 'var(--purple)', 'var(--teal)'][i] }));
      /* CPU pointers (core 1 always; core 0 only for FreeRTOS) */
      const mkPtr = (col) => { const g = ctx.group({ y: 1.05 }); ctx.box(2.0, 0.14, 0.22, col, { parent: g, x: 1.0 }); ctx.cone(0.22, 0.45, col, { parent: g, x: 2.2, rz: -Math.PI / 2 }); ctx.sphere(0.24, col, { parent: g }); return g; };
      const p1 = mkPtr(C.blue), p0 = mkPtr(C.pink); p0.position.y = 1.35;
      /* watchdog: 24 ticks around the rim */
      const ticks = []; for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2; ticks.push(ctx.box(0.16, 0.12, 0.45, C.red, { x: Math.cos(a) * 4.85, y: 0.36, z: Math.sin(a) * 4.85, ry: -a, edges: false, glow: true })); }
      const wdL = ctx.label([0, 2.6, 0], '', { cls: 'big', color: 'var(--red)', hidden: true });
      const info = ctx.label([0, 0.4, 4.4], '', { color: 'var(--blue)', hidden: true });
      const pressL = ctx.label(ball, '', { dy: 0.4, color: 'var(--orange)', hidden: true });
      /* timeline */
      const N = 150, hist = [];
      ctx.box(7.0, 2.6, 0.12, C.ink, { x: 0, y: 3.0, z: -6.4 });
      const tl = ctx.canvasPlane(6.75, 2.35, 680, 236, (g, W, H) => {
        g.fillStyle = '#10131f'; g.fillRect(0, 0, W, H);
        const lane = (i) => 18 + i * 42;
        g.font = '600 20px JetBrains Mono, monospace'; g.textAlign = 'left';
        names.forEach((n, i) => { g.fillStyle = '#5c6386'; g.fillText(n, 10, lane(i) + 27); g.fillStyle = '#1a1f33'; g.fillRect(120, lane(i) + 6, W - 130, 30); });
        const colw = (W - 130) / N, hexs = ['#e5383b', '#19c37d', '#ff7a1a', '#7c4dff', '#0fb5c9'];
        hist.forEach((s, k) => {
          const x = 120 + (k + N - hist.length) * colw;
          s.forEach(([i, core, waiting]) => { g.fillStyle = waiting ? '#4a4f6a' : core ? '#ff3d7f' : hexs[i]; g.fillRect(x, lane(i) + 8, colw + 0.6, 26); });
        });
      }, { x: 0, y: 3.0, z: -6.33 });
      const tlL = ctx.label([0, 4.55, -6.4], '<b>what the CPU did, moment by moment</b><small>grey = stuck waiting</small>', { color: 'var(--ink)' });
      /* scheduler */
      const st = { mode: 'millis', at: [0, 3], dwell: 0, idx: 0, idx0: 3, ledA: false, ledB: false, tA: 0, tB: 0, press: 0, pressT: 0, nextP: 2, pending: false, res: '', resT: 0, wd: 1, frozen: 0, flash: 0, got: 0, miss: 0, irq: false };
      const plan = { delay: [[0, 1.0, true], [1, 0.45, true], [2, 0.08], [3, 0.3], [4, 0.35]] };
      const turn = (ptr, i, k, dt) => { const goal = ang(i); let d = goal - ptr.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); ptr.rotation.y += d * Math.min(1, dt * k); };
      let smp = 0, drw = 0;
      ctx.update((dt, t) => {
        const m = st.mode, sample = [];
        // button presses: the finger comes down every ~2–3.4 s for 0.35 s
        st.pressT += dt;
        if (st.pressT > st.nextP) { st.pressT = 0; st.nextP = 1.8 + Math.random() * 1.6; st.press = 0.35; st.pending = true; ball.visible = true; ball.material.color.setHex(C.red); if (m === 'irq' || m === 'rtos') st.irq = true; }
        if (st.press > 0) st.press -= dt;
        finger.position.y = st.press > 0 ? 1.5 : 2.2;
        bell.rotation.z = st.irq ? Math.sin(t * 40) * 0.4 : 0;
        if (st.pending && st.press <= 0) { st.pending = false; st.res = 'missed!'; st.resT = 1.2; st.miss++; ball.material.color.setHex(C.gray); }
        const handle = () => { if (st.pending && st.press > 0) { st.pending = false; st.got++; st.res = m === 'irq' ? 'interrupt: handled at once ⚡' : 'noticed ✓'; st.resT = 1.2; ball.material.color.setHex(C.green); } st.irq = false; };
        // core 1 (and the single core in other modes)
        let cur = st.idx, waiting = false;
        if (m === 'delay') {
          const [i, d, w] = plan.delay[st.idx]; cur = i; waiting = !!w;
          st.dwell += dt;
          if (st.dwell >= d) { st.dwell = 0; if (i === 0) st.ledA = !st.ledA; if (i === 1) st.ledB = !st.ledB; st.idx = (st.idx + 1) % 5; }
          if (i === 2) handle();
          turn(p1, i, 12, dt);
        } else if (m === 'wdt' && st.frozen > 0) {
          cur = 3; waiting = true; p1.rotation.y = ang(3) + Math.sin(t * 30) * 0.06;
        } else {
          const list = m === 'rtos' ? [0, 1, 2] : [0, 1, 2, 3, 4];
          if (st.irq && m !== 'delay') { cur = 2; turn(p1, 2, 30, dt); if (Math.abs(Math.atan2(Math.sin(ang(2) - p1.rotation.y), Math.cos(ang(2) - p1.rotation.y))) < 0.15) handle(); }
          else {
            st.dwell += dt;
            if (st.dwell > 0.06) { st.dwell = 0; st.idx = (list.indexOf(st.idx) + 1) % list.length; st.idx = list[st.idx]; if (st.idx === 2 && m !== 'irq') handle(); }
            cur = st.idx; turn(p1, cur, 22, dt);
          }
          st.tA += dt; st.tB += dt;
          if (st.tA > 1.0) { st.tA = 0; st.ledA = !st.ledA; }
          if (st.tB > 0.3) { st.tB = 0; st.ledB = !st.ledB; }
        }
        sample.push([cur, 0, waiting]);
        // core 0 (FreeRTOS): sensor + Wi-Fi tasks
        p0.visible = m === 'rtos';
        if (m === 'rtos') { st.dwell0 = (st.dwell0 || 0) + dt; if (st.dwell0 > 0.35) { st.dwell0 = 0; st.idx0 = st.idx0 === 3 ? 4 : 3; } turn(p0, st.idx0, 18, dt); sample.push([st.idx0, 1, false]); }
        // watchdog
        if (m === 'wdt') {
          if (st.frozen > 0) { st.wd -= dt / 2.2; if (st.wd <= 0) { st.frozen = 0; st.wd = 1; st.flash = 0.6; st.idx = 0; p1.rotation.y = ang(0); wdL.set('WATCHDOG RESET → reboot!').show(true); setTimeout(() => wdL.show(false), 1400); } }
          else { st.wd = 1; st.run = (st.run || 0) + dt; if (st.run > 3) { st.run = 0; st.frozen = 1; } }
          ticks.forEach((k, i) => (k.visible = i / 24 < st.wd));
          info.set(st.frozen ? '<b>sensor library stuck!</b><small>loop() can’t feed the watchdog</small>' : '<b>loop() feeds the watchdog</b><small>every pass resets the timer</small>');
        } else ticks.forEach((k) => (k.visible = false));
        st.flash = Math.max(0, st.flash - dt);
        pads.forEach((p, i) => p.material.emissive.setHex(st.flash > 0 ? 0xffffff : sample.some((s) => s[0] === i) ? (waiting && i === cur ? 0x333333 : 0x222244) : 0));
        hour.visible = m === 'delay' && waiting; hour.rotation.z = waiting ? (t * 2) % Math.PI : 0;
        hour.position.set(posOf(cur).x, 2.0, posOf(cur).z);
        ledA.set(st.ledA); ledB.set(st.ledB);
        waves.userData.off = !sample.some((s) => s[0] === 4);
        st.resT -= dt; pressL.show(st.resT > 0 || st.pending).set(st.pending ? '<b>pressed!</b>' : `<b>${st.res}</b>`);
        if (st.resT < -0.6 && !st.pending) ball.visible = false;
        if (m === 'delay') info.set(`<b>caught ${st.got} · missed ${st.miss}</b><small>${waiting ? 'stuck in delay()…' : 'quickly checking'}</small>`);
        if (m === 'millis' || m === 'irq') info.set(`<b>caught ${st.got} · missed ${st.miss}</b><small>${m === 'irq' ? 'the button rings a bell' : 'glances at every job, all the time'}</small>`);
        if (m === 'rtos') info.set('<b>core 1: LEDs + button · core 0: sensor + Wi-Fi</b><small>the scheduler switches tasks every 1 ms</small>');
        smp += dt; if (smp > 0.05) { smp = 0; hist.push(sample); if (hist.length > N) hist.shift(); }
        drw += dt; if (drw > 0.07) { drw = 0; tl.redraw(); }
      });
      const go = (m) => { st.mode = m; st.idx = 0; st.dwell = 0; st.got = 0; st.miss = 0; st.frozen = 0; st.wd = 1; st.run = 0; st.irq = false; hist.length = 0; info.show(true); };
      ctx.onPick(btn, () => ctx.goStep(3)); ctx.onPick(p1, () => ctx.goStep(2));
      return {
        view: { target: [0, 1.6, -1.4], dist: 16, theta: 0, phi: 0.95 }, narrowK: 1.3,
        steps: [
          { t: 'One CPU, many jobs', chip: 'The jobs', d: 'A single CPU core (blue arrow) can only do <b>one thing at a time</b>: blink LED A, blink LED B, check the button, read a sensor, talk Wi-Fi. The trick is switching between them so fast that it looks simultaneous.', on() { go('millis'); }, dur: 6.5 },
          { t: 'delay(): stuck waiting', chip: 'delay()', d: 'With <code>delay(1000)</code> the CPU <b>stares at LED A</b> doing nothing (hourglass, grey in the timeline). The finger presses the button, lets go… and nobody was looking. <b>Missed!</b>', on() { go('delay'); }, view: { target: [0, 0.9, 0.3], dist: 13.5, theta: 0, phi: 0.95 }, dur: 9 },
          { t: 'millis(): glance at the clock', chip: 'millis()', d: 'Now the loop never waits. Each pass it asks “is it time yet?” for every job, thousands of times a second. LEDs keep their own rhythm and <b>every press is caught</b>.', on() { go('millis'); }, view: { target: [0, 0.9, 0.3], dist: 13.5, theta: 0, phi: 0.95 }, dur: 8 },
          { t: 'Interrupt: the doorbell', chip: 'Interrupt', d: 'The button pin is wired to an <b>interrupt</b>. The moment it changes, the hardware rings a bell and the CPU <b>drops everything</b>, runs a tiny handler, then carries on.', on() { go('irq'); }, view: { target: [1.4, 1.0, 0.2], dist: 9.5, theta: 0.5, phi: 0.85 }, dur: 8 },
          { t: 'FreeRTOS: two cores, many tasks', chip: 'FreeRTOS', d: 'The ESP32 has <b>two cores</b> and runs <b>FreeRTOS</b>. Each job becomes a task; core 0 (pink) handles Wi-Fi and the sensor while core 1 (blue) runs your LEDs and button.', on() { go('rtos'); }, dur: 8 },
          { t: 'Watchdog: the safety timer', chip: 'Watchdog', d: 'Every pass of <code>loop()</code> “feeds” the <b>watchdog</b> (red ring). If a buggy library hangs, the ring runs out and the watchdog <b>reboots</b> the chip — the device heals itself.', on() { go('wdt'); }, dur: 10 }
        ]
      };
    }
  });
})();
