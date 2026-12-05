/* Extra chapter: Seeing signals — oscilloscope and logic analyser */
(function () {
  /* ---- shared signal models (seconds → volts) ---- */
  const BIT = 1 / 9600, UP = 2e-3;
  const frame = (ch) => [0, ...[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (ch >> i) & 1), 1];
  const SIG = {
    pwm: (t, d) => ((((t * 1000) % 1) + 1) % 1 < d ? 3.3 : 0),
    sine: (t) => 1.65 + 1.5 * Math.sin(2 * Math.PI * 1000 * t),
    uart: (t, d, ch = 0x41) => { const tau = (((t % UP) + UP) % UP) - 0.3e-3; if (tau < 0) return 3.3; const k = Math.floor(tau / BIT); return k < 10 ? frame(ch)[k] * 3.3 : 3.3; },
    rail: (t) => {
      const P = 2.5e-3, tau = ((t % P) + P) % P, deep = 0.25 * (1 - Math.exp(-8));
      let v = 3.3 + 0.012 * Math.sin(t * 2 * Math.PI * 9000);
      if (tau > 0.5e-3 && tau < 0.9e-3) v -= 0.25 * (1 - Math.exp(-(tau - 0.5e-3) / 0.05e-3));
      else if (tau >= 0.9e-3) v -= deep * Math.exp(-(tau - 0.9e-3) / 0.15e-3);
      return v + (Math.random() - 0.5) * 0.02;
    }
  };
  const PERIOD = { pwm: 1e-3, sine: 1e-3, uart: UP, rail: 2.5e-3 };
  const meanOf = (k, d) => { let s = 0; for (let i = 0; i < 500; i++) s += SIG[k]((i / 500) * PERIOD[k], d); return s / 500; };
  /* I²C write: START, 0x3C+W, ACK, 0x00, ACK, 0xAF, ACK, STOP — in half-clock units */
  const I2C = (() => {
    const scl = [[0, 1]], sda = [[0, 1]], marks = [];
    const at = (a, x, v) => { if (a[a.length - 1][1] !== v) a.push([x, v]); };
    at(sda, 2, 0); marks.push([1.4, 2.9, 'S', '#19c37d']); at(scl, 3, 0);
    let x = 3;
    [[0x78, '0x3C', '#2f6df6'], [0x00, '0x00 ctrl', '#ff8a1f'], [0xaf, '0xAF = ON', '#ff3d7f']].forEach(([b, name, col], bi) => {
      const x0 = x;
      for (let i = 7; i >= -1; i--) { at(sda, x + 0.3, i < 0 ? 0 : (b >> i) & 1); at(scl, x + 1, 1); at(scl, x + 2, 0); x += 2; }
      if (bi === 0) { marks.push([x0, x0 + 14, name, col]); marks.push([x0 + 14, x0 + 16, 'W', '#8b5cf6']); } else marks.push([x0, x0 + 16, name, col]);
      marks.push([x - 2, x, 'A', '#19c37d']);
    });
    at(sda, x + 0.3, 0); at(scl, x + 1, 1); at(sda, x + 2, 1); marks.push([x + 1.4, x + 2.9, 'P', '#e5383b']);
    return { scl, sda, marks, end: x + 3.5 };
  })();
  /* draw a step signal [[x, v]…] given a mapper */
  const stepPath = (pts, X, Y, end) => { let d = `M${X(0)},${Y(pts[0][1])}`; for (let i = 1; i < pts.length; i++) d += `L${X(pts[i][0])},${Y(pts[i - 1][1])}L${X(pts[i][0])},${Y(pts[i][1])}`; return d + `L${X(end)},${Y(pts[pts.length - 1][1])}`; };
  const VD = [0.05, 0.1, 0.2, 0.5, 1, 2], TD = [50e-6, 100e-6, 200e-6, 500e-6, 1e-3, 2e-3];
  const fV = (v) => (v < 1 ? `${Math.round(v * 1000)} mV` : `${v} V`), fT = (s) => (s >= 1e-3 ? `${+(s * 1e3).toFixed(2)} ms` : `${Math.round(s * 1e6)} µs`);

  IOT.add({
    id: 'c34', n: 11.3, color: 'yellow', level: 'Explorer', short: 'Scope & logic analyser', title: 'Seeing signals: the oscilloscope and logic analyser',
    sub: 'when the multimeter isn’t fast enough: watch voltage dance and decode the bytes', tag: 'probe → screen',
    html: `
${IOT.kid('A multimeter is like a <b>photo</b>: one number, frozen. An oscilloscope is a <b>slow-motion video</b> of the voltage, so you can watch it jump up and down millions of times a second. A logic analyser is the <b>subtitle machine</b>: it only cares about 0s and 1s, and it writes down the words (bytes) the chips are saying to each other.')}
<div data-stage></div>
<h3>Which tool when?</h3>
<div class="tbl scroll"><table class="stack"><thead><tr><th>Tool</th><th>Shows</th><th>Great for</th><th>Price</th></tr></thead><tbody>
  <tr><td data-l="Tool"><b>Multimeter</b></td><td data-l="Shows">One steady number</td><td data-l="Great for">Battery voltage, continuity, resistance</td><td data-l="Price">$10–50</td></tr>
  <tr><td data-l="Tool"><b>Oscilloscope</b></td><td data-l="Shows">Voltage drawn over time (analog shape)</td><td data-l="Great for">PWM, noise, ripple, audio, “why does it reset?”</td><td data-l="Price">$30 kit – $400+</td></tr>
  <tr><td data-l="Tool"><b>Logic analyser</b></td><td data-l="Shows">8+ channels of 0/1, decoded to bytes</td><td data-l="Great for">I²C, SPI, UART, timing between pins</td><td data-l="Price">$10 – $500</td></tr>
</tbody></table></div>
<h3>Twist the knobs</h3>
<div class="two">
  <div class="widget" style="--c:var(--yellow)"><h4>Pocket oscilloscope</h4>
    <p class="pill-row" id="scSig"><button class="pill on" type="button" data-s="pwm" style="--c:var(--yellow)">PWM</button><button class="pill" type="button" data-s="sine" style="--c:var(--yellow)">Sine</button><button class="pill" type="button" data-s="uart" style="--c:var(--yellow)">UART ‘A’</button><button class="pill" type="button" data-s="rail" style="--c:var(--yellow)">3.3 V rail</button></p>
    <div class="ctl"><label for="scDuty">PWM duty</label><input type="range" id="scDuty" min="5" max="95" value="25"><output id="scDutyo"></output></div>
    <div class="ctl"><label for="scV">Volts / div</label><input type="range" id="scV" min="0" max="5" value="4"><output id="scVo"></output></div>
    <div class="ctl"><label for="scT">Time / div</label><input type="range" id="scT" min="0" max="5" value="3"><output id="scTo"></output></div>
    <div class="ctl"><label for="scL">Trigger level</label><input type="range" id="scL" min="-0.6" max="3.8" step="0.05" value="1.6"><output id="scLo"></output></div>
    <p class="pill-row" id="scOpt"><button class="pill on" type="button" data-e="1" style="--c:var(--green)">Trigger ↑</button><button class="pill" type="button" data-e="-1" style="--c:var(--green)">Trigger ↓</button><button class="pill" type="button" data-ac="1" style="--c:var(--blue)">AC coupling</button></p>
  </div>
  <div class="figure"><svg id="scSvg" viewBox="0 0 400 344" style="width:100%;background:#08160f;border-radius:10px" role="img" aria-label="Oscilloscope screen"></svg>
    <p><span class="readout" id="scMeas"></span></p><p class="small" id="scHint" aria-live="polite"></p></div>
</div>
<div class="grid g4">
  <div class="sticky" style="--s:var(--yellow-s)"><h4>Volts / div</h4>How many volts each grid square is tall. Turn it down to zoom in on small wiggles.</div>
  <div class="sticky" style="--s:var(--blue-s)"><h4>Time / div</h4>How much time each square is wide. Faster settings stretch quick signals out.</div>
  <div class="sticky" style="--s:var(--green-s)"><h4>Trigger</h4>“Start drawing when the signal crosses this level.” It makes a repeating wave stand still.</div>
  <div class="sticky" style="--s:var(--purple-s)"><h4>AC coupling</h4>Removes the steady DC part so you can zoom in on tiny ripple sitting on top of 3.3 V.</div>
</div>
<h3>Decode a real I²C message</h3>
<div class="figure"><svg id="i2cSvg" viewBox="0 0 640 200" style="width:100%" role="img" aria-label="I2C clock and data lines"></svg>
  <p><button class="btn small" type="button" id="i2cBtn">Decode it!</button> <span class="small" id="i2cSay">Clock (SCL) ticks; data (SDA) only changes while the clock is low. Can you spot the START?</span></p></div>
<h3>Probing safely</h3>
<ol class="steps-list">
  <li>Clip the probe’s <b>ground lead to your circuit’s GND</b> first. Only ever to ground!</li>
  <li>Use the <b>×10</b> setting on the probe; it disturbs the circuit less and handles higher voltages.</li>
  <li>Hook the probe to the scope’s <b>calibration square-wave</b> tab and twist the little screw until the corners are square.</li>
  <li>Never clip scope ground to anything connected to mains: the scope’s ground is the wall’s earth, so you’d make a short circuit.</li>
  <li>Press <b>Auto</b>, then fine-tune Volts/div, Time/div and the trigger.</li>
</ol>
<div class="grid g4">
  <div class="sticky" style="--s:var(--pink-s)"><h4>Bandwidth rule</h4>Choose a scope with bandwidth at least <b>5×</b> your signal’s frequency to see square edges properly.</div>
  <div class="sticky" style="--s:var(--green-s)"><h4>$10 analyser</h4>A cheap 8-channel 24 MHz USB logic analyser + free <b>PulseView</b> (sigrok) decodes I²C, SPI and UART.</div>
  <div class="sticky" style="--s:var(--blue-s)"><h4>Sample fast</h4>Sample at least 4–10× faster than the bus: 100 kHz I²C → 1 MHz+ sampling.</div>
  <div class="sticky" style="--s:var(--yellow-s)"><h4>Free “scope”</h4>No scope? Print values with <code>Serial.println</code> and open the Arduino <b>Serial Plotter</b>.</div>
</div>
${IOT.quiz([
  { q: 'The trace on your scope keeps sliding sideways. What do you fix?', o: ['The trigger level — put it between the signal’s low and high', 'Buy a new probe', 'Turn Volts/div up to 50 V'], a: 0, why: 'With a good trigger, every sweep starts at the same spot on the wave, so the picture stands still.' },
  { q: 'Your ESP32 resets when Wi-Fi starts. Which tool shows why?', o: ['A scope on the 3.3 V rail (it dips during Wi-Fi bursts)', 'A logic analyser on SDA', 'A ruler'], a: 0, why: 'Only a scope is fast enough to catch a short voltage dip. Fix it with a bigger capacitor or a stronger regulator.' },
  { q: 'What does a logic analyser give you that a scope usually doesn’t?', o: ['Many channels at once, decoded into bytes', 'The exact analog voltage', 'Wi-Fi'], a: 0, why: 'It only sees 0/1, but it watches lots of pins and turns them into readable messages.' }
])}`,
    init(sec) {
      const $ = (s) => sec.querySelector(s), svg = $('#scSvg');
      const st = { sig: 'pwm', edge: 1, ac: false };
      const W = 400, Hs = 320, top = 24, dx = W / 10, dy = Hs / 8;
      const draw = () => {
        const d = +$('#scDuty').value / 100, vd = VD[+$('#scV').value], td = TD[+$('#scT').value], L = +$('#scL').value;
        $('#scDutyo').textContent = `${Math.round(d * 100)}%`; $('#scVo').textContent = fV(vd); $('#scTo').textContent = fT(td); $('#scLo').textContent = `${L.toFixed(2)} V`;
        $('#scDuty').disabled = st.sig !== 'pwm';
        const mean = st.ac ? meanOf(st.sig, d) : 0, val = (t) => SIG[st.sig](t, d) - mean;
        const gy = top + (st.ac ? Hs / 2 : Hs - dy), Y = (v) => gy - (v / vd) * dy, span = td * 10, P = PERIOD[st.sig];
        let t0 = null; const step = Math.min(span / 800, P / 400);
        for (let t = td; t < td + Math.max(P * 2.2, span); t += step) { const a = val(t - step), b = val(t); if (st.edge > 0 ? a < L && b >= L : a > L && b <= L) { t0 = t; break; } }
        const trace = (start) => { let p = '', lo = 1e9, hi = -1e9; for (let i = 0; i <= 800; i++) { const v = val(start + (i / 800) * span); lo = Math.min(lo, v); hi = Math.max(hi, v); p += `${i ? 'L' : 'M'}${(i / 2).toFixed(1)},${Math.max(top - 4, Math.min(top + Hs + 4, Y(v))).toFixed(1)}`; } return { p, lo, hi }; };
        let grid = '';
        for (let i = 0; i <= 10; i++) grid += `<line x1="${i * dx}" y1="${top}" x2="${i * dx}" y2="${top + Hs}" stroke="rgba(120,220,160,${i === 5 ? 0.45 : 0.18})"/>`;
        for (let j = 0; j <= 8; j++) grid += `<line x1="0" y1="${top + j * dy}" x2="${W}" y2="${top + j * dy}" stroke="rgba(120,220,160,${j === 4 ? 0.45 : 0.18})"/>`;
        let traces = '', r;
        if (t0 !== null) { r = trace(t0 - td); traces = `<path d="${r.p}" fill="none" stroke="#ffd23f" stroke-width="2.2"/>`; }
        else for (let k = 0; k < 4; k++) { r = trace(Math.random() * P * 3); traces += `<path d="${r.p}" fill="none" stroke="#ffd23f" stroke-width="1.8" opacity=".45"/>`; }
        const trig = t0 !== null ? `<text x="${W - 6}" y="16" text-anchor="end" fill="#5be39a">T ${st.edge > 0 ? '↑' : '↓'} ${L.toFixed(2)} V · TRIG’D</text>` : `<text x="${W - 6}" y="16" text-anchor="end" fill="#ff6b6b">AUTO · no trigger</text>`;
        svg.innerHTML = `<g font-family="JetBrains Mono, monospace" font-size="12" font-weight="600">${grid}
          <text x="6" y="16" fill="#e8ffe8">CH1 ${fV(vd)}/div ${st.ac ? 'AC' : 'DC'} · ${fT(td)}/div</text>${trig}
          <path d="M0,${gy - 6}L8,${gy}L0,${gy + 6}Z" fill="#ffd23f"/><text x="10" y="${gy - 4}" fill="#ffd23f">0 V</text>
          <path d="M${W},${Y(L) - 6}L${W - 8},${Y(L)}L${W},${Y(L) + 6}Z" fill="#5be39a"/><path d="M${dx - 6},${top}L${dx},${top + 8}L${dx + 6},${top}Z" fill="#5be39a"/>
          ${traces}</g>`;
        const per = span / P, pp = r.hi - r.lo;
        const meas = { pwm: `f 1.00 kHz · high ${Math.round(d * 1000)} µs of 1000 µs · duty ${Math.round(d * 100)}% · Vpp 3.30 V · average ${(3.3 * d).toFixed(2)} V`, sine: 'f 1.00 kHz · Vpp 3.00 V · centred on 1.65 V', uart: '9600 baud → 1 bit = 104 µs · start 1 0 0 0 0 0 1 0 stop = 0x41 = ‘A’ (sent LSB first)', rail: 'mean 3.30 V · Wi-Fi bursts dip ≈ 0.25 V · fuzz ±15 mV' }[st.sig];
        $('#scMeas').textContent = meas;
        let hint = 'Nice and steady ✓';
        if (t0 === null) hint = `No trigger: the level never crosses the signal, so every sweep starts at a random spot. Move it ${st.ac ? 'close to 0 V' : 'between the low and the high'}.`;
        else if ((st.ac ? Math.max(Math.abs(r.hi), Math.abs(r.lo)) / vd > 4 : r.hi / vd > 7)) hint = 'The trace runs off the screen — turn Volts/div up.';
        else if (pp / vd < 0.8) hint = st.sig === 'rail' && !st.ac ? 'The 3.3 V line looks flat at this zoom. Try AC coupling + 100 mV/div, trigger ↓ near 0 V, to see the dips.' : 'The wave is tiny — turn Volts/div down to zoom in.';
        else if (per > 12) hint = 'Too squashed — choose a faster Time/div.';
        else if (per < 0.4) hint = 'You’re zoomed into less than one wave — choose a slower Time/div.';
        $('#scHint').textContent = hint;
        st.moving = t0 === null || st.sig === 'rail';
      };
      $('#scSig').addEventListener('click', (e) => { const b = e.target.closest('[data-s]'); if (!b) return; st.sig = b.dataset.s; $('#scSig').querySelectorAll('.pill').forEach((p) => p.classList.toggle('on', p === b)); const pre = { pwm: [4, 3, 1.6, 1], sine: [4, 3, 1.6, 1], uart: [4, 2, 1.6, -1], rail: [4, 3, 3.2, -1] }[st.sig]; $('#scV').value = pre[0]; $('#scT').value = pre[1]; $('#scL').value = pre[2]; st.edge = pre[3]; st.ac = false; syncOpt(); draw(); });
      const syncOpt = () => $('#scOpt').querySelectorAll('.pill').forEach((p) => p.classList.toggle('on', p.dataset.ac ? st.ac : +p.dataset.e === st.edge));
      $('#scOpt').addEventListener('click', (e) => { const b = e.target.closest('.pill'); if (!b) return; if (b.dataset.ac) st.ac = !st.ac; else st.edge = +b.dataset.e; syncOpt(); draw(); });
      ['#scDuty', '#scV', '#scT', '#scL'].forEach((s) => $(s).addEventListener('input', draw));
      draw();
      setInterval(() => { if (!st.moving) return; const b = svg.getBoundingClientRect(); if (b.bottom > 0 && b.top < innerHeight) draw(); }, 280);
      /* I²C picture */
      const isvg = $('#i2cSvg'); let shown = false;
      const drawI2C = () => {
        const X = (u) => 54 + (u / I2C.end) * 576, row = (y0) => (v) => y0 - v * 34;
        let m = '';
        if (shown) I2C.marks.forEach(([a, b, t, c]) => { m += `<rect x="${X(a)}" y="128" width="${X(b) - X(a) - 2}" height="26" rx="6" fill="${c}" opacity=".9"/><text x="${(X(a) + X(b)) / 2 - 1}" y="146" text-anchor="middle" fill="#fff" font-size="${b - a < 4 ? 12 : 13}">${t}</text><rect x="${X(a)}" y="8" width="${X(b) - X(a) - 2}" height="114" fill="${c}" opacity=".08"/>`; });
        let bits = '';
        if (shown) for (let x = 3; x < I2C.end - 4; x += 2) { const v = I2C.sda.filter((p) => p[0] <= x + 1.5).pop()[1]; bits += `<text x="${X(x + 1.5)}" y="176" text-anchor="middle" font-size="11" fill="currentColor">${v}</text>`; }
        isvg.innerHTML = `<g font-family="JetBrains Mono, monospace" font-weight="700">${m}
          <text x="4" y="42" font-size="13" fill="currentColor">SCL</text><text x="4" y="102" font-size="13" fill="currentColor">SDA</text>
          <path d="${stepPath(I2C.scl, X, row(50), I2C.end)}" fill="none" stroke="#e8b730" stroke-width="3"/>
          <path d="${stepPath(I2C.sda, X, row(110), I2C.end)}" fill="none" stroke="#2f6df6" stroke-width="3"/>${bits}
          ${shown ? `<text x="54" y="196" font-size="12" fill="currentColor">bits read on each rising clock edge ↑</text>` : ''}</g>`;
      };
      $('#i2cBtn').addEventListener('click', () => { shown = !shown; $('#i2cBtn').textContent = shown ? 'Hide decoding' : 'Decode it!'; $('#i2cSay').innerHTML = shown ? '<b>START</b> → address <b>0x3C</b> (the OLED) + <b>W</b>rite → <b>ACK</b> (“I’m here!”) → <b>0x00</b> (“a command follows”) → ACK → <b>0xAF</b> (“display ON”) → ACK → <b>STOP</b>.' : 'Clock (SCL) ticks; data (SDA) only changes while the clock is low. Can you spot the START?'; drawI2C(); });
      drawI2C();
    },
    scene(ctx) {
      const { C, THREE } = ctx;
      const S = { mode: 'bench', duty: 0.5, trig: true, acc: 0, mt: 0, chI: 0, log: '' };
      const MSG = 'Hi!';
      ctx.box(20, 0.2, 10.5, C.wood, { x: 1.2, y: -0.1 });
      /* ---------- oscilloscope ---------- */
      const sc = ctx.group({ x: -5.0, z: -2.1, ry: 0.22 });
      ctx.box(4.8, 3.0, 2.2, 0x3b6fd8, { parent: sc, y: 1.5 });
      ctx.box(3.25, 2.35, 0.08, C.ink, { parent: sc, x: -0.6, y: 1.62, z: 1.12 });
      const drawScope = (g, W, H) => {
        g.fillStyle = '#08160f'; g.fillRect(0, 0, W, H);
        const x0 = 10, y0 = 34, gw = W - 20, gh = H - 34 - 44, dx = gw / 10, dy = gh / 8;
        for (let i = 0; i <= 10; i++) { g.strokeStyle = `rgba(120,220,160,${i === 5 ? 0.45 : 0.2})`; g.beginPath(); g.moveTo(x0 + i * dx, y0); g.lineTo(x0 + i * dx, y0 + gh); g.stroke(); }
        for (let j = 0; j <= 8; j++) { g.strokeStyle = `rgba(120,220,160,${j === 4 ? 0.45 : 0.2})`; g.beginPath(); g.moveTo(x0, y0 + j * dy); g.lineTo(x0 + gw, y0 + j * dy); g.stroke(); }
        g.font = '600 17px JetBrains Mono, monospace'; g.textBaseline = 'middle';
        const m = S.mode, line = (col, w = 3) => { g.strokeStyle = col; g.lineWidth = w; g.lineJoin = 'round'; };
        const plot = (fn, vd, td, gy, start, col) => { line(col); g.beginPath(); for (let i = 0; i <= 400; i++) { const v = fn(start + (i / 400) * td * 10); const y = Math.max(y0, Math.min(y0 + gh, gy - (v / vd) * dy)); i ? g.lineTo(x0 + (i / 400) * gw, y) : g.moveTo(x0, y); } g.stroke(); g.lineWidth = 1; };
        let head = '', trigTxt = '', trigOk = true, foot = '';
        if (m === 'i2c') {
          head = 'CH1 SCL  CH2 SDA  2 V/div  30 µs/div';
          const X = (u) => x0 + (u / I2C.end) * gw;
          line('#ffd23f'); const p1 = new Path2D(stepPath(I2C.scl, X, (v) => y0 + gh * 0.38 - v * dy * 1.6, I2C.end)); g.stroke(p1);
          line('#4fd8ff'); g.stroke(new Path2D(stepPath(I2C.sda, X, (v) => y0 + gh * 0.88 - v * dy * 1.6, I2C.end)));
          trigTxt = 'T ↓ SDA'; foot = 'busy wires… but which bytes? → use a logic analyser';
        } else {
          const cfg = { bench: ['pwm', 1, 5e-4], pwm: ['pwm', 1, 5e-4], trig: ['pwm', 1, 5e-4], ripple: ['rail', 0.1, 5e-4], uart: ['uart', 1, 2e-4] }[m];
          const [k, vd, td] = cfg, ac = k === 'rail', ch = MSG.charCodeAt(S.chI);
          const mean = ac ? 3.25 : 0, fn = (t) => SIG[k](t, S.duty, ch) - mean, gy = y0 + (ac ? gh / 2 : gh - dy);
          let start = td * -1;
          if (k === 'pwm') start = -td; else if (k === 'uart') start = 0.3e-3 - td; else start = 0.5e-3 - 2 * td;
          if (m === 'trig' && !S.trig) { start += (ctx.t * 0.61e-3) % 1e-3; trigOk = false; }
          plot(fn, vd, td, gy, start, '#ffd23f');
          g.fillStyle = '#ffd23f'; g.beginPath(); g.moveTo(x0, gy - 7); g.lineTo(x0 + 10, gy); g.lineTo(x0, gy + 7); g.fill();
          head = `CH1 ${fV(vd)}/div ${ac ? 'AC' : 'DC'}  ${fT(td)}/div`;
          trigTxt = trigOk ? `T ${k === 'uart' ? '↓' : k === 'rail' ? '↓' : '↑'} TRIG'D` : 'AUTO  no trigger';
          if (k === 'pwm') foot = `f 1.00kHz  duty ${Math.round(S.duty * 100)}%  Vpp 3.30V`;
          if (k === 'rail') { foot = 'mean 3.30V  dip −0.25V'; g.fillStyle = '#ff6b6b'; g.font = '700 18px JetBrains Mono, monospace'; g.fillText('Wi-Fi burst!', x0 + 2.6 * dx, y0 + gh * 0.88); g.font = '600 17px JetBrains Mono, monospace'; }
          if (k === 'uart') {
            const bits = frame(ch), bw = (BIT / td) * dx;
            bits.forEach((b, i) => { g.fillStyle = i === 0 || i === 9 ? '#5be39a' : '#ffffff'; g.textAlign = 'center'; g.fillText(i === 0 ? 'S' : i === 9 ? 'P' : String(b), x0 + dx + (i + 0.5) * bw, y0 + gh - dy * 0.45); });
            g.textAlign = 'left'; foot = `0x${ch.toString(16).toUpperCase()} = '${MSG[S.chI]}'  9600 baud`;
          }
        }
        g.textAlign = 'left'; g.fillStyle = '#e8ffe8'; g.fillText(head, 12, 17);
        g.textAlign = 'right'; g.fillStyle = trigOk ? '#5be39a' : '#ff6b6b'; g.fillText(trigTxt, W - 12, 17);
        g.textAlign = 'left'; g.fillStyle = '#ffd23f'; g.fillText(foot, 12, H - 20);
      };
      const scr = ctx.canvasPlane(3.0, 2.1, 512, 358, drawScope, { parent: sc, x: -0.6, y: 1.62, z: 1.17 });
      [[1.45, 2.45, C.white], [2.05, 2.45, C.white], [1.45, 1.75, C.yellow], [2.05, 1.75, C.green]].forEach(([x, y, c]) => { const k = ctx.cyl(0.21, 0.21, 0.18, C.silver, { parent: sc, x, y, z: 1.2, rx: Math.PI / 2 }); ctx.box(0.05, 0.03, 0.16, c, { parent: k, y: 0.1, z: 0.0, edges: false }); });
      ctx.box(0.4, 0.22, 0.06, C.green, { parent: sc, x: 1.45, y: 1.1, z: 1.13 }); ctx.box(0.4, 0.22, 0.06, C.red, { parent: sc, x: 2.05, y: 1.1, z: 1.13 });
      ctx.cyl(0.13, 0.13, 0.25, C.silver, { parent: sc, x: 1.45, y: 0.5, z: 1.2, rx: Math.PI / 2 }); ctx.torus(0.15, 0.04, C.yellow, { parent: sc, x: 1.45, y: 0.5, z: 1.15 });
      ctx.cyl(0.13, 0.13, 0.25, C.silver, { parent: sc, x: 2.05, y: 0.5, z: 1.2, rx: Math.PI / 2 }); ctx.torus(0.15, 0.04, C.sky, { parent: sc, x: 2.05, y: 0.5, z: 1.15 });
      const brand = ctx.text('2-CH SCOPE · 100 MHz', { w: 2.6, h: 0.3, size: 28, color: '#ffffff', pw: 512, ph: 60 }); brand.position.set(-0.6, 2.97, 1.13); sc.add(brand);
      sc.updateMatrixWorld();
      const bnc = sc.localToWorld(new THREE.Vector3(1.45, 0.5, 1.35));
      /* ---------- breadboard, ESP32, LED ---------- */
      KIT.breadboard(ctx, { x: 0.8, z: 1.2, w: 6.4, d: 3.4 });
      const esp = KIT.esp32(ctx, { x: 0.4, y: 0.36, z: 1.0, s: 0.55 });
      const led = ctx.led(C.red, { x: 2.9, y: 0.36, z: 1.75, r: 0.17 });
      ctx.wire([[1.6, 0.48, 1.45], [2.2, 0.85, 1.65], [2.75, 0.4, 1.75]], C.green, { r: 0.04 });
      const waves = ctx.antennaWaves({ x: -1.2, y: 0.75, z: 1.0, color: C.teal }); waves.userData.off = true;
      /* ---------- probe + ground clip ---------- */
      const probe = ctx.group({});
      ctx.cone(0.05, 0.3, C.silver, { parent: probe, y: 0.15, rx: Math.PI });
      ctx.cyl(0.14, 0.14, 0.08, C.yellow, { parent: probe, y: 0.42, edges: false });
      ctx.cyl(0.1, 0.13, 1.0, C.dark, { parent: probe, y: 0.95 });
      probe.rotation.x = -0.35;
      const cable = new THREE.Mesh(new THREE.BufferGeometry(), ctx.mat(C.dark)); ctx.scene.add(cable);
      const gLead = new THREE.Mesh(new THREE.BufferGeometry(), ctx.mat(C.ink)); ctx.scene.add(gLead);
      const clip = ctx.box(0.14, 0.14, 0.34, C.ink, {});
      const PT = { pwm: [2.5, 0.36, 1.8], rail: [-1.2, 0.36, 2.76], tx: [-0.3, 0.36, 1.9] };
      const setProbe = (k) => {
        const p = PT[k]; probe.position.set(p[0], p[1], p[2]); probe.updateMatrixWorld();
        const tp = probe.localToWorld(new THREE.Vector3(0, 1.45, 0)), mid = probe.localToWorld(new THREE.Vector3(0, 0.6, 0));
        const cv = ctx.curve([bnc.toArray(), [bnc.x + 0.2, 0.35, bnc.z + 0.9], [(bnc.x + tp.x) / 2, 0.3, Math.max(bnc.z, tp.z) + 0.2], [tp.x, tp.y + 0.5, tp.z - 0.4], tp.toArray()]);
        cable.geometry.dispose(); cable.geometry = new THREE.TubeGeometry(cv, 70, 0.06, 8);
        const gp = [p[0] + 0.7, 0.42, k === 'rail' ? 2.66 : 2.66];
        gLead.geometry.dispose(); gLead.geometry = new THREE.TubeGeometry(ctx.curve([mid.toArray(), [mid.x + 0.4, mid.y + 0.1, mid.z + 0.3], [gp[0], gp[1] + 0.25, gp[2]], gp]), 30, 0.025, 6);
        clip.position.set(gp[0], gp[1], gp[2]);
      };
      setProbe('pwm');
      /* ---------- OLED + I²C wires ---------- */
      let oledTxt = '';
      const oled = KIT.oled(ctx, { x: 5.2, z: 1.6, s: 0.75, draw: (g, W, H) => { g.fillStyle = '#000'; g.fillRect(0, 0, W, H); g.fillStyle = '#9ff'; g.font = '700 44px JetBrains Mono, monospace'; g.textAlign = 'center'; g.fillText(oledTxt, W / 2, 78); } });
      const sclW = ctx.curve([[1.7, 0.48, 0.5], [3.4, 1.2, 0.25], [5.3, 0.32, 0.72]]), sdaW = ctx.curve([[1.7, 0.48, 0.7], [3.4, 1.05, 0.5], [5.5, 0.32, 0.72]]);
      ctx.wire(sclW, C.yellow, { r: 0.04 }); ctx.wire(sdaW, C.blue, { r: 0.04 });
      /* ---------- logic analyser ---------- */
      const la = ctx.group({ x: 5.8, z: -1.7 });
      ctx.box(1.7, 0.45, 1.1, C.dark, { parent: la, y: 0.225 });
      const laT = ctx.text('LOGIC 8ch', { w: 1.4, h: 0.32, size: 34, color: '#ffd23f', pw: 256, ph: 58 }); laT.rotation.x = -Math.PI / 2; laT.position.set(0, 0.455, 0); la.add(laT);
      const laLed = ctx.sphere(0.07, C.green, { parent: la, x: 0.65, y: 0.47, z: 0.38, mo: { emissive: 0 } });
      const LC = [C.ink, C.brown, C.red, C.orange, C.yellow, C.green, C.blue, C.purple];
      LC.forEach((c, i) => {
        const sx = 5.8 - 0.6 + i * 0.17, sz = -1.15;
        const end = i === 0 ? [5.3, 0.36, 0.72] : i === 1 ? [5.5, 0.36, 0.72] : [4.7 + i * 0.28, 0.05, -0.2 + (i % 2) * 0.25];
        ctx.wire([[sx, 0.2, sz], [sx, 0.35, sz + 0.5], [(sx + end[0]) / 2, 0.55, (sz + end[2]) / 2 + 0.2], end], c, { r: 0.025 });
      });
      ctx.wire([[6.65, 0.2, -1.7], [7.4, 0.08, -1.7], [7.9, 0.08, -1.2]], C.dark, { r: 0.05 });
      /* ---------- laptop with decoder software ---------- */
      const lap = ctx.group({ x: 8.9, z: -0.7, ry: -0.32 });
      ctx.box(3.4, 0.14, 2.2, C.dark, { parent: lap, y: 0.07 });
      const lid = ctx.group({ parent: lap, y: 0.14, z: -1.05, rx: -0.2 });
      ctx.box(3.4, 2.2, 0.1, C.dark, { parent: lid, y: 1.1 });
      const lapScr = ctx.canvasPlane(3.15, 1.98, 512, 322, (g, W, H) => {
        g.fillStyle = '#1e2230'; g.fillRect(0, 0, W, H); g.fillStyle = '#2b3044'; g.fillRect(0, 0, W, 34);
        g.fillStyle = '#cfd6ea'; g.font = '600 16px JetBrains Mono, monospace'; g.textBaseline = 'middle'; g.textAlign = 'left';
        g.fillText(S.mode === 'uart' ? 'Serial decode — 9600 8N1' : 'PulseView — logic analyser', 12, 18);
        const m = S.mode, L0 = 72, gw = W - L0 - 14;
        if (m === 'i2c') {
          const rev = Math.min(I2C.end, (ctx.t - S.mt) * 22 % (I2C.end + 30)), X = (u) => L0 + (u / I2C.end) * gw;
          g.save(); g.beginPath(); g.rect(L0, 40, X(rev) - L0, H); g.clip();
          g.lineWidth = 3; g.strokeStyle = '#e8b730'; g.stroke(new Path2D(stepPath(I2C.scl, X, (v) => 100 - v * 36, I2C.end)));
          g.strokeStyle = '#4f8bff'; g.stroke(new Path2D(stepPath(I2C.sda, X, (v) => 170 - v * 36, I2C.end)));
          I2C.marks.forEach(([a, b, t, c]) => { g.fillStyle = c; g.fillRect(X(a), 196, X(b) - X(a) - 2, 30); g.fillStyle = '#fff'; g.font = `700 ${b - a < 4 ? 13 : 14}px JetBrains Mono, monospace`; g.textAlign = 'center'; g.fillText(t, (X(a) + X(b)) / 2, 212); });
          g.restore(); g.textAlign = 'left'; g.font = '600 15px JetBrains Mono, monospace';
          [['D0 SCL', 82, '#e8b730'], ['D1 SDA', 152, '#4f8bff'], ['I²C', 211, '#cfd6ea']].forEach(([t, y, c]) => { g.fillStyle = c; g.fillText(t, 8, y); });
          if (rev >= I2C.end) { g.fillStyle = '#5be39a'; g.font = '700 18px JetBrains Mono, monospace'; g.fillText('Write to 0x3C (OLED): 00 AF', 16, 270); g.fillStyle = '#cfd6ea'; g.font = '500 15px JetBrains Mono, monospace'; g.fillText('= "command: display ON"', 16, 298); }
        } else if (m === 'uart') {
          const ch = MSG.charCodeAt(S.chI), bits = frame(ch), bw = gw / 13, X = (i) => L0 + bw * 1.5 + i * bw;
          g.lineWidth = 3; g.strokeStyle = '#ff8a1f'; g.beginPath(); g.moveTo(L0, 80); g.lineTo(X(0), 80); bits.forEach((b, i) => { const y = b ? 80 : 130; g.lineTo(X(i), y); g.lineTo(X(i + 1), y); }); g.lineTo(L0 + gw, 80); g.stroke();
          g.font = '700 14px JetBrains Mono, monospace'; g.textAlign = 'center';
          bits.forEach((b, i) => { g.fillStyle = i === 0 || i === 9 ? '#19c37d' : '#2f6df6'; g.fillRect(X(i) + 1, 146, bw - 2, 26); g.fillStyle = '#fff'; g.fillText(i === 0 ? 'S' : i === 9 ? 'P' : String(b), X(i) + bw / 2, 159); });
          g.textAlign = 'left'; g.fillStyle = '#ff8a1f'; g.fillText('D2 TX', 8, 105);
          g.fillStyle = '#5be39a'; g.font = '700 18px JetBrains Mono, monospace'; g.fillText(`0x${ch.toString(16).toUpperCase()} = '${MSG[S.chI]}'`, 16, 206);
          g.fillStyle = '#cfd6ea'; g.font = '600 16px JetBrains Mono, monospace'; g.fillText('text so far:', 16, 244); g.fillStyle = '#ffffff'; g.font = '700 24px JetBrains Mono, monospace'; g.fillText(S.log.slice(-22) + '▌', 16, 280);
        } else {
          g.font = '600 14px JetBrains Mono, monospace';
          for (let i = 0; i < 8; i++) { const y = 58 + i * 30; g.fillStyle = '#8b93ad'; g.fillText(`D${i}`, 12, y); g.strokeStyle = '#4a5270'; g.lineWidth = 2; g.beginPath(); g.moveTo(L0, y); g.lineTo(W - 14, y); g.stroke(); }
          g.fillStyle = '#ffd23f'; g.fillText('waiting for a capture…', L0, H - 18);
        }
      }, { parent: lid, y: 1.1, z: 0.06 });
      /* ---------- labels ---------- */
      const L = {
        scope: ctx.label(sc, '<b>oscilloscope</b><small>draws voltage over time</small>', { dy: 3.35, color: 'var(--blue)' }),
        probe: ctx.label(probe, '<b>probe + ground clip</b>', { dy: 1.45, color: 'var(--yellow)' }),
        la: ctx.label(la, '<b>logic analyser</b><small>8 channels of 0s and 1s</small>', { dy: 1.0, color: 'var(--purple)' }),
        lap: ctx.label(lap, '<b>decoder software</b><small>PulseView / Saleae</small>', { dy: 3.5, color: 'var(--green)' }),
        esp: ctx.label(esp, '<b>ESP32</b><small>making the signals</small>', { dy: 1.2, color: 'var(--pink)' }),
        info: ctx.label([-5.2, 3.35, -0.7], '', { color: 'var(--green)', hidden: true })
      };
      const pkPool = [];
      let nextPk = 0, nextCh = 0;
      ctx.update((dt, t) => {
        if (S.mode === 'pwm') S.duty = 0.5 + 0.4 * Math.sin(t * 0.9);
        led.set(true, 0.2 + S.duty);
        if (S.mode === 'trig') { const on = Math.floor((t - S.mt) / 3) % 2 === 1; if (on !== S.trig) { S.trig = on; L.info.set(on ? '<b>TRIGGER ON ↑ 1.6 V</b><small>every sweep starts at the same edge → still</small>' : '<b>trigger off</b><small>each sweep starts anywhere → picture slides</small>').el.style.setProperty('--lc', on ? 'var(--green)' : 'var(--red)'); } }
        waves.userData.off = S.mode !== 'ripple';
        if (S.mode === 'i2c' && t > nextPk) { nextPk = t + 0.7; [sclW, sdaW].forEach((cv, i) => ctx.send(cv, { color: i ? C.sky : C.yellow, dur: 0.9, size: 0.09, shape: 'ball' })); }
        laLed.material.emissive.setHex(S.mode === 'i2c' && Math.sin(t * 14) > 0 ? C.green : 0);
        if (S.mode === 'uart' && t > nextCh) { nextCh = t + 1.4; S.chI = (S.chI + 1) % MSG.length; S.log += MSG[S.chI]; }
        S.acc += dt; if (S.acc > 0.07) { S.acc = 0; scr.redraw(); lapScr.redraw(); }
      });
      const go = (m) => {
        S.mode = m; S.mt = ctx.t; S.trig = m !== 'trig'; nextPk = 0; nextCh = ctx.t + 0.6;
        if (m !== 'pwm') S.duty = m === 'trig' ? 0.3 : 0.5;
        if (m === 'uart') { S.chI = 0; S.log = 'H'; }
        setProbe(m === 'ripple' ? 'rail' : m === 'uart' ? 'tx' : 'pwm');
        oledTxt = m === 'i2c' ? 'Hi!' : ''; oled.screen.redraw();
        const all = m === 'bench';
        L.scope.show(all || m === 'pwm' || m === 'trig'); L.probe.show(all || m === 'pwm' || m === 'ripple' || m === 'uart');
        L.la.show(all || m === 'i2c'); L.lap.show(all || m === 'i2c' || m === 'uart'); L.esp.show(m === 'ripple');
        L.info.show(m === 'trig' || m === 'ripple');
        if (m === 'trig') { L.info.set('<b>trigger off</b><small>each sweep starts anywhere → picture slides</small>').el.style.setProperty('--lc', 'var(--red)'); }
        if (m === 'ripple') { L.info.set('<b>3.3 V rail, AC-coupled, 100 mV/div</b><small>dips when the Wi-Fi radio transmits</small>').el.style.setProperty('--lc', 'var(--orange)'); }
      };
      ctx.onPick(sc, () => ctx.goStep(1)); ctx.onPick(probe, () => ctx.goStep(3)); ctx.onPick(la, () => ctx.goStep(4)); ctx.onPick(lap, () => ctx.goStep(4));
      return {
        view: { target: [1.8, 1.0, 0], dist: 19, theta: 0, phi: 0.95 }, narrowK: 1.5,
        steps: [
          { t: 'The signal-seeing bench', chip: 'Bench', d: 'An ESP32 makes signals. The <b>oscilloscope</b> draws one or two of them as wiggly lines; its <b>probe</b> touches a pin and its <b>ground clip</b> holds GND. The <b>logic analyser</b> watches 8 pins at once and hands 0s and 1s to the laptop.', on() { go('bench'); }, dur: 7 },
          { t: 'PWM: watch the duty cycle', chip: 'PWM', d: 'The LED pin flicks on and off 1000 times a second. The scope shows <b>how long it stays high</b> each time (the duty cycle). Longer high time → brighter LED. A multimeter would only show the average.', on() { go('pwm'); }, view: { target: [-1.6, 1.4, 0.2], dist: 10.5, theta: 0.1, phi: 1.0 }, dur: 8 },
          { t: 'Trigger: freeze the picture', chip: 'Trigger', d: 'Without a <b>trigger</b> each sweep starts at a random moment, so the wave slides about. With the trigger set to “rising edge at 1.6 V”, every sweep starts at the same spot and the picture <b>stands still</b>.', on() { go('trig'); }, view: { target: [-5.3, 1.7, -0.9], dist: 6.4, theta: 0.22, phi: 1.1 }, dur: 9 },
          { t: 'Catching a sneaky dip', chip: 'Ripple', d: 'Probe moved to the <b>3.3 V rail</b>, AC coupling on, 100 mV/div. Every time Wi-Fi transmits, the rail <b>dips</b> for a moment. Too deep and the ESP32 resets — a big capacitor near the board fixes it.', on() { go('ripple'); }, view: { target: [-2.6, 1.4, 0.3], dist: 11, theta: 0.15, phi: 1.0 }, dur: 8 },
          { t: 'Logic analyser decodes I²C', chip: 'I²C', d: 'A scope shows two busy wires. The <b>logic analyser</b> records them and the software <b>decodes</b> the bytes: START, address <b>0x3C</b> (the OLED), write, data <b>00 AF</b> = “display on”, STOP.', on() { go('i2c'); }, view: { target: [7.0, 1.2, -0.4], dist: 9.5, theta: 0.05, phi: 1.0 }, dur: 10 },
          { t: 'Reading UART bytes', chip: 'UART', d: 'The probe on the <b>TX</b> pin: each letter is a start bit, 8 data bits (backwards: LSB first) and a stop bit. The decoder turns 0x48 0x69 0x21 into <b>“Hi!”</b>.', on() { go('uart'); }, view: { target: [2.0, 1.3, -0.4], dist: 15, theta: 0, phi: 0.95 }, dur: 9 }
        ]
      };
    }
  });
})();
