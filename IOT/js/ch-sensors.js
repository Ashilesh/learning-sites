/* Extra chapter: Sensors up close — how they really work inside */
(function () {
  const rows = [
    ['Ultrasonic (HC-SR04)', 'distance', 'Chirps 40 kHz sound, times the echo', 'a pulse: its length = echo time', '5 V part: put a 1k/2k divider on ECHO, or use the 3.3 V “HC-SR04P”'],
    ['PIR (HC-SR501, AM312)', 'moving people & pets', 'Two heat-sensing halves behind a bumpy (Fresnel) lens compare each other', 'digital HIGH for a few seconds', 'Needs ~30 s to settle after power-on; can’t see someone standing still'],
    ['LDR (photoresistor)', 'light', 'Resistance falls when light hits it', 'analog voltage via a divider', 'Slow and not exact — great for “is it dark?”'],
    ['NTC thermistor / DS18B20', 'temperature', 'Resistance changes with heat / a digital chip measures it', 'analog / 1-Wire digital', 'DS18B20 comes waterproof for soil, tanks and pools'],
    ['DHT22 / BME280 / SHT31', 'temperature + humidity (+ pressure)', 'A tiny chip senses moisture and heat', 'one-wire pulses / I²C', 'BME280 and SHT31 are more accurate than DHT22'],
    ['Accelerometer (MPU6050, LIS3DH)', 'tilt, shake, steps', 'A microscopic mass on springs moves; capacitor gaps change', 'I²C / SPI numbers in g', 'Gravity is always 1 g — that’s how it knows which way is down'],
    ['Capacitive soil probe', 'soil moisture', 'Water changes the capacitance around the probe', 'analog voltage', 'Avoid the cheap two-fork resistive probes — they corrode in weeks'],
    ['Gas (MQ-2, MQ-135)', 'smoke, gas', 'A heated element changes resistance', 'analog voltage', 'Heater draws ~150 mA and needs minutes to warm up'],
    ['Load cell + HX711', 'weight', 'A metal bar bends a tiny bit; a strain gauge stretches', '24-bit digital', 'Calibrate with a known weight'],
    ['Hall sensor', 'magnets', 'Magnetic field pushes electrons sideways → a voltage', 'digital or analog', 'Door sensors, wheel speed, water meters']
  ];
  IOT.add({
    id: 'c24', n: 10.2, color: 'pink', level: 'Intermediate', short: 'Sensors up close', title: 'Sensors up close: how they really work',
    sub: 'ultrasonic, motion, tilt, soil and light sensors opened up — plus datasheets, calibration and noisy readings', tag: 'five sensors, opened up',
    html: `
${IOT.kid('Sensors are the board’s <b>eyes, ears and skin</b>. Each one has a clever trick that turns something in the world — heat, light, distance, wobble — into a <b>voltage</b> or a <b>number</b>. Once you know the trick, you know how to wire it and why it sometimes lies.')}
<div data-stage></div>
<h3>How each sensor turns the world into numbers</h3>
<div class="tbl scroll"><table class="stack"><thead><tr><th>Sensor</th><th>Senses</th><th>The trick inside</th><th>Gives the board</th><th>Watch out</th></tr></thead><tbody>
${rows.map(([a, b, c, d, e]) => `<tr><td data-l="Sensor"><b>${a}</b></td><td data-l="Senses">${b}</td><td data-l="Trick">${c}</td><td data-l="Output">${d}</td><td data-l="Watch out">${e}</td></tr>`).join('')}</tbody></table></div>
<h3>Ultrasonic: distance from an echo</h3>
<div class="two">
  <div class="widget" style="--c:var(--pink)"><h4>Echo calculator</h4>
    <div class="ctl"><label for="usD">Distance</label><input type="range" id="usD" min="2" max="400" value="100"><output id="usDo"></output></div>
    <div class="ctl"><label for="usT">Air temp</label><input type="range" id="usT" min="-10" max="40" value="20"><output id="usTo"></output></div>
    <p><span class="readout" id="usOut"></span></p>
    <p class="small" id="usNote"></p>
  </div>
  <div class="figure"><svg id="usSvg" viewBox="0 0 380 170" style="width:100%" role="img" aria-label="Sound pulse travelling to a wall and back"></svg>
  <p class="small"><code>distance = echo time × speed of sound ÷ 2</code> — divide by 2 because the sound went <b>there and back</b>. Sound travels ~343 m/s at 20 °C, a little slower in the cold.</p></div>
</div>
<h3>Real sensors are noisy — smooth them</h3>
<div class="two">
  <div class="widget" style="--c:var(--green)"><h4>Smoothing lab</h4>
    <div class="ctl"><label for="smN">Noise</label><input type="range" id="smN" min="0" max="10" value="5"><output id="smNo"></output></div>
    <div class="ctl"><label for="smA">Smoothing α</label><input type="range" id="smA" min="0.05" max="1" step="0.05" value="0.2"><output id="smAo"></output></div>
    <p class="small" id="smOut"></p>
  </div>
  <div class="figure"><svg id="smSvg" viewBox="0 0 400 190" style="width:100%" role="img" aria-label="Noisy readings and a smoothed line"></svg>
  <p class="small">Exponential smoothing: <code>smooth = α·new + (1−α)·smooth</code>. Small α = calm but slow to react; α = 1 = no smoothing at all. Other tricks: take the <b>median of 5</b> readings (kills single spikes) or average 10–64 ADC samples.</p></div>
</div>
<h3>Reading a sensor’s datasheet</h3>
<div class="grid g4">
  <div class="sticky" style="--s:var(--pink-s)"><h4>Supply voltage</h4>3.3 V or 5 V? A 5 V-only part may need a level shifter for its output.</div>
  <div class="sticky" style="--s:var(--blue-s)"><h4>Interface</h4>Analog, digital, I²C (and its address), SPI, UART or one-wire pulses.</div>
  <div class="sticky" style="--s:var(--green-s)"><h4>Range &amp; accuracy</h4>“−40…85 °C, ±0.5 °C” — accuracy is not the same as resolution (number of digits).</div>
  <div class="sticky" style="--s:var(--yellow-s)"><h4>Speed &amp; current</h4>How often can you read it? How much current does it eat, and does it have a sleep mode?</div>
</div>
<div class="two">
  <div class="card" style="--c:var(--purple)"><h4>Two-point calibration</h4><p class="small">Measure two known situations, then draw a straight line between them. Soil probe: in dry air it reads <b>3200</b>, in a glass of water <b>1400</b>. Then <code>percent = (3200 − raw) × 100 ÷ (3200 − 1400)</code>. In Arduino: <code>map(raw, 3200, 1400, 0, 100)</code>.</p></div>
  <div class="card" style="--c:var(--orange)"><h4>Sensors lie when…</h4><p class="small">they sit next to the warm ESP32 or regulator (+2–5 °C!), are read too fast, share a noisy power line with a motor, or have long unshielded wires. Mount temperature sensors away from the board and out of the sun.</p></div>
</div>
${IOT.code('ultrasonic_smooth.ino — HC-SR04 on an ESP32', `<span class="k">const int</span> TRIG = <span class="n">5</span>, ECHO = <span class="n">18</span>;      <span class="c">// ECHO through a 1k/2k divider (5 V → 3.3 V)</span>
<span class="k">float</span> smooth = <span class="n">0</span>;

<span class="k">void</span> <span class="f">setup</span>() {
  Serial.<span class="f">begin</span>(<span class="n">115200</span>);
  <span class="f">pinMode</span>(TRIG, OUTPUT);  <span class="f">pinMode</span>(ECHO, INPUT);
}
<span class="k">void</span> <span class="f">loop</span>() {
  <span class="f">digitalWrite</span>(TRIG, HIGH); <span class="f">delayMicroseconds</span>(<span class="n">10</span>);  <span class="c">// a 10 µs "ping!"</span>
  <span class="f">digitalWrite</span>(TRIG, LOW);
  <span class="k">long</span> us = <span class="f">pulseIn</span>(ECHO, HIGH, <span class="n">30000</span>);   <span class="c">// echo time; give up after 30 ms</span>
  <span class="k">if</span> (us == <span class="n">0</span>) <span class="k">return</span>;                      <span class="c">// nothing came back</span>
  <span class="k">float</span> cm = us * <span class="n">0.0343</span> / <span class="n">2</span>;              <span class="c">// there and back</span>
  smooth = <span class="n">0.2</span> * cm + <span class="n">0.8</span> * smooth;         <span class="c">// exponential smoothing</span>
  Serial.<span class="f">printf</span>(<span class="s">"raw %.1f cm  smooth %.1f cm\\n"</span>, cm, smooth);
  <span class="f">delay</span>(<span class="n">60</span>);                                <span class="c">// let old echoes die away</span>
}`)}
${IOT.quiz([
  { q: 'An ultrasonic echo comes back after 2,000 µs. How far is the wall?', o: ['About 34 cm', 'About 69 cm', 'About 2 m'], a: 0, why: '2,000 µs × 0.0343 cm/µs = 68.6 cm for the round trip, so the wall is half that: ~34 cm.' },
  { q: 'Why doesn’t a PIR sensor notice a person standing perfectly still?', o: ['It only reacts to heat moving between its zones', 'It needs Wi-Fi', 'People are too cold'], a: 0, why: 'A PIR compares two halves of its sensor. Movement makes one half warmer than the other; a still person warms both equally.' },
  { q: 'A soil probe reads 3200 in dry air and 1400 in water. Now it reads 2300. Moisture?', o: ['About 50%', 'About 23%', 'About 72%'], a: 0, why: '(3200 − 2300) ÷ (3200 − 1400) = 900 ÷ 1800 = 0.5 → 50%.' }
])}`,
    init(sec) {
      const q = (s) => sec.querySelector(s);
      const drawUS = () => {
        const d = +q('#usD').value, T = +q('#usT').value, v = 331.3 + 0.606 * T, us = (2 * d / 100) / v * 1e6;
        const wrong = us * 343.4 / 2 / 1e4;
        q('#usDo').textContent = d + ' cm'; q('#usTo').textContent = T + ' °C';
        q('#usOut').innerHTML = `${Math.round(us).toLocaleString()} µs <small>echo · sound at ${v.toFixed(1)} m/s</small>`;
        q('#usNote').innerHTML = Math.abs(wrong - d) < 0.5 ? 'At 20 °C the usual formula is spot on.' : `If the code assumes 20 °C, it would say <b>${wrong.toFixed(1)} cm</b> — off by ${Math.abs(wrong - d).toFixed(1)} cm. Add a temperature sensor for precise work.`;
        const wx = 70 + (d / 400) * 280;
        const arcs = [0, 1, 2].map((i) => `<path d="M${70 + i * 14} 62 q 10 23 0 46" fill="none" stroke="var(--pink)" stroke-width="3"><animateTransform attributeName="transform" type="translate" values="0 0;${wx - 90} 0" dur="1.6s" begin="${i * 0.15}s" repeatCount="indefinite"/><animate attributeName="opacity" values="1;1;0" dur="1.6s" begin="${i * 0.15}s" repeatCount="indefinite"/></path>`).join('');
        q('#usSvg').innerHTML = `<rect x="14" y="52" width="40" height="66" rx="6" fill="var(--blue)" stroke="currentColor" stroke-width="2.5"/>
          <circle cx="44" cy="70" r="10" fill="#d7dbe4" stroke="currentColor" stroke-width="2"/><circle cx="44" cy="100" r="10" fill="#d7dbe4" stroke="currentColor" stroke-width="2"/>
          ${arcs}<rect x="${wx}" y="30" width="16" height="110" fill="var(--yellow)" stroke="currentColor" stroke-width="2.5"/>
          <path d="M54 150 H${wx}" stroke="currentColor" stroke-width="1.5" stroke-dasharray="5 4"/><text x="${(54 + wx) / 2 - 22}" y="166" font-size="15">${d} cm</text>`;
      };
      ['#usD', '#usT'].forEach((s) => q(s).addEventListener('input', drawUS)); drawUS();
      const drawSM = () => {
        const n = +q('#smN').value, a = +q('#smA').value;
        q('#smNo').textContent = n; q('#smAo').textContent = a.toFixed(2);
        let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647) - 0.5;
        const N = 80, raw = [], sm = []; let s = 20;
        for (let i = 0; i < N; i++) { const truth = i < 40 ? 20 : 30; const r = truth + rnd() * n * 2 + (i === 22 ? n * 2.5 : 0); raw.push(r); s = i ? a * r + (1 - a) * s : r; sm.push(s); }
        const X = (i) => 20 + i * 4.7, Y = (v) => 170 - (v - 5) * 4.2;
        const pl = (arr) => arr.map((v, i) => `${X(i).toFixed(1)},${Y(v).toFixed(1)}`).join(' ');
        q('#smSvg').innerHTML = `<path d="M20 ${Y(20)} H${X(40)} V${Y(30)} H${X(79)}" stroke="var(--muted)" stroke-width="2" stroke-dasharray="6 5" fill="none"/>
          <polyline points="${pl(raw)}" fill="none" stroke="var(--orange)" stroke-width="2"/>
          <polyline points="${pl(sm)}" fill="none" stroke="var(--green)" stroke-width="4"/>
          <text x="24" y="18" font-size="14" fill="var(--orange)">raw</text><text x="64" y="18" font-size="14" fill="var(--green)">smoothed</text><text x="146" y="18" font-size="14" fill="var(--muted)">truth (20 → 30)</text>`;
        const lag = a >= 1 ? 0 : Math.ceil(Math.log(0.1) / Math.log(1 - a));
        q('#smOut').innerHTML = a >= 1 ? 'α = 1: no smoothing, every bump shows.' : `After a real change it takes about <b>${lag} readings</b> to get 90% of the way there.`;
      };
      ['#smN', '#smA'].forEach((s) => q(s).addEventListener('input', drawSM)); drawSM();
    },
    scene(ctx) {
      const { C, THREE } = ctx;
      ctx.box(21, 0.2, 11, C.cream, { y: -0.1 });
      const esp = KIT.esp32(ctx, { x: 0, z: -3.3, s: 0.8 });
      /* the chip's-eye graph */
      const N = 140, raw = [], sm = [];
      const G = { title: '', min: 0, max: 1, fmt: (v) => v.toFixed(1), smooth: false, ema: null, kind: -2 };
      ctx.box(6.0, 2.6, 0.12, C.ink, { x: 0, y: 2.35, z: -4.72 });
      [-2.6, 2.6].forEach((x) => ctx.box(0.14, 1.1, 0.14, C.dark, { x, y: 0.55, z: -4.72 }));
      const graph = ctx.canvasPlane(5.7, 2.35, 620, 256, (g, W, H) => {
        g.fillStyle = '#10131f'; g.fillRect(0, 0, W, H);
        g.strokeStyle = '#263055'; g.lineWidth = 1;
        for (let i = 0; i <= 5; i++) { const y = 54 + (H - 76) * i / 5; g.beginPath(); g.moveTo(10, y); g.lineTo(W - 10, y); g.stroke(); }
        g.fillStyle = '#cfd5ff'; g.font = '600 25px JetBrains Mono, monospace'; g.textAlign = 'left'; g.fillText(G.title, 14, 34);
        const Y = (v) => H - 22 - Math.min(1, Math.max(0, (v - G.min) / (G.max - G.min))) * (H - 76);
        const X = (i) => 12 + i * (W - 24) / (N - 1);
        const line = (arr, col, w) => { if (arr.length < 2) return; g.strokeStyle = col; g.lineWidth = w; g.beginPath(); const o = N - arr.length; arr.forEach((v, i) => (i ? g.lineTo(X(i + o), Y(v)) : g.moveTo(X(i + o), Y(v)))); g.stroke(); };
        line(raw, G.smooth ? '#7a81a8' : '#ffc928', 3); if (G.smooth) line(sm, '#35e094', 6);
        const arr = G.smooth ? sm : raw;
        if (arr.length) { g.textAlign = 'right'; g.fillStyle = G.smooth ? '#35e094' : '#ffc928'; g.font = '700 30px JetBrains Mono, monospace'; g.fillText(G.fmt(arr[arr.length - 1]), W - 16, 36); }
        if (G.smooth) { g.textAlign = 'left'; g.font = '600 20px JetBrains Mono, monospace'; g.fillStyle = '#7a81a8'; g.fillText('raw', 20, H - 30); g.fillStyle = '#35e094'; g.fillText('smoothed', 80, H - 30); }
      }, { x: 0, y: 2.35, z: -4.65 });
      const graphL = ctx.label([0, 3.75, -4.7], '<b>what the chip sees</b>', { color: 'var(--ink)' });

      /* 1. ultrasonic, facing a moving wall */
      const us = ctx.group({ x: -6.0, z: 1.4 });
      ctx.box(0.1, 1.0, 2.0, C.pcbBlue, { parent: us, y: 0.62 });
      [-0.5, 0.5].forEach((z) => { ctx.cyl(0.36, 0.36, 0.42, C.silver, { parent: us, x: -0.25, y: 0.62, z, rz: Math.PI / 2 }); ctx.cyl(0.28, 0.28, 0.02, C.dark, { parent: us, x: -0.47, y: 0.62, z, rz: Math.PI / 2, edges: false }); });
      ctx.box(0.5, 0.12, 0.5, C.dark, { parent: us, y: 0.06 });
      const wall = ctx.box(0.3, 2.2, 2.6, C.wood, { x: -8.5, y: 1.1, z: 1.4 });
      const rings = [0, 1, 2].map(() => { const m = new THREE.Mesh(new THREE.RingGeometry(0.22, 0.3, 36), new THREE.MeshBasicMaterial({ color: C.yellow, transparent: true, opacity: 0.9, side: THREE.DoubleSide, depthWrite: false })); m.rotation.y = Math.PI / 2; m.position.set(-6.5, 0.62, 1.4); ctx.scene.add(m); return m; });
      const usL = ctx.label([-7.4, 2.2, 1.4], '', { color: 'var(--pink)', hidden: true });

      /* 2. PIR with detection zones and a walking person */
      ctx.cyl(0.08, 0.1, 0.9, C.dark, { x: -2.6, y: 0.45, z: 0.3 });
      const pir = KIT.module(ctx, { x: -2.6, y: 1.0, z: 0.55, rx: Math.PI / 2, part: 'pir', pcb: C.green, w: 1.3, d: 1.2, pins: 3 });
      const pirLed = ctx.led(C.red, { x: -1.7, z: 0.3, r: 0.1 });
      const Z0 = Math.PI + 0.6, ZL = (Math.PI - 1.2) / 13;
      const zones = [];
      for (let i = 0; i < 7; i++) {
        const m = new THREE.Mesh(new THREE.RingGeometry(0.45, 3.4, 20, 1, Z0 + 2 * i * ZL, ZL), new THREE.MeshBasicMaterial({ color: C.pink, transparent: true, opacity: 0.16, side: THREE.DoubleSide, depthWrite: false }));
        m.rotation.x = -Math.PI / 2; m.position.set(-2.6, 0.03, 0.55); ctx.scene.add(m); zones.push(m);
      }
      const kid = ctx.group({ x: -2.6, z: 3.0 });
      ctx.cyl(0.24, 0.3, 0.9, C.blue, { parent: kid, y: 0.72 });
      ctx.sphere(0.24, 0xf1c27d, { parent: kid, y: 1.42 });
      const legs = [-0.12, 0.12].map((x) => ctx.box(0.14, 0.32, 0.14, C.ink, { parent: kid, x, y: 0.16 }));
      const pirL = ctx.label(pirLed, '', { dy: 0.55, color: 'var(--red)', hidden: true });

      /* 3. accelerometer on a tilting platform + x-ray of the MEMS mass */
      const tilt = ctx.group({ x: 1.4, y: 0.55, z: 1.4 });
      ctx.cone(0.35, 0.55, C.dark, { x: 1.4, y: 0.27, z: 1.4, seg: 3 });
      ctx.box(2.4, 0.12, 1.5, C.wood, { parent: tilt });
      KIT.module(ctx, { parent: tilt, y: 0.06, pcb: C.purple, w: 1.1, d: 1.0, pins: 0, part: 'chip', label: 'MPU6050' });
      const xr = ctx.group({ x: 1.4, y: 3.0, z: 1.4 });
      ctx.box(2.6, 0.9, 0.9, C.sky, { parent: xr, mo: { transparent: true, opacity: 0.16, depthWrite: false } });
      const mass = ctx.box(0.6, 0.5, 0.5, C.orange, { parent: xr });
      const helix = []; for (let i = 0; i <= 90; i++) { const u = i / 90; helix.push([u, 0.15 * Math.cos(u * Math.PI * 14), 0.15 * Math.sin(u * Math.PI * 14)]); }
      const springs = [0, 1].map(() => { const sg = ctx.group({ parent: xr }); ctx.wire(helix, C.silver, { r: 0.025, parent: sg, seg: 180 }); return sg; });
      const accL = ctx.label(xr, '', { dy: 0.75, color: 'var(--purple)', hidden: true });

      /* 4. soil moisture: pot, plant, probe and a rain cloud */
      ctx.cyl(0.9, 0.65, 1.2, 0xc8643b, { x: 4.8, y: 0.6, z: 1.4 });
      const soil = ctx.cyl(0.86, 0.86, 0.06, 0xc89a5b, { x: 4.8, y: 1.18, z: 1.4, edges: false });
      ctx.cyl(0.05, 0.05, 1.3, C.green, { x: 5.0, y: 1.8, z: 1.4, edges: false });
      [[-0.25, 2.1, 0.5], [0.3, 1.8, -0.4], [0.05, 2.45, 0]].forEach(([x, y, r]) => { const l = ctx.sphere(0.32, 0x2fd48b, { x: 5.0 + x, y, z: 1.4 }); l.scale.set(1.2, 0.35, 0.7); l.rotation.y = r; });
      const probe = ctx.group({ x: 4.35, y: 1.45, z: 1.5 });
      ctx.box(0.32, 1.5, 0.05, C.black, { parent: probe });
      ctx.box(0.22, 0.25, 0.08, C.dark, { parent: probe, y: 0.55 });
      const cloud = ctx.cloud({ x: 4.8, y: 3.9, z: 1.4, s: 0.55, color: 0xbcd7ef });
      const drops = [0, 1, 2, 3, 4, 5].map((i) => ctx.sphere(0.07, C.blue, { x: 4.8, y: 3.4, z: 1.4, glow: true }));
      const soilL = ctx.label(probe, '', { dy: 1.05, color: 'var(--blue)', hidden: true });

      /* 5. light: desk lamp shining on an LDR */
      ctx.cyl(0.5, 0.6, 0.15, C.dark, { x: 9.0, y: 0.08, z: 1.1 });
      ctx.box(0.12, 2.6, 0.12, C.dark, { x: 9.0, y: 1.35, z: 1.1 });
      ctx.box(0.9, 0.12, 0.12, C.dark, { x: 8.6, y: 2.62, z: 1.1 });
      ctx.cone(0.55, 0.55, C.teal, { x: 8.15, y: 2.5, z: 1.1 });
      const bulb = ctx.sphere(0.24, C.yellow, { x: 8.15, y: 2.22, z: 1.1, mo: { emissive: 0x000000 } });
      const beam = ctx.cone(1.0, 2.0, C.yellow, { x: 8.15, y: 1.2, z: 1.1, glow: true, edges: false, mo: { transparent: true, opacity: 0.15, depthWrite: false } });
      const ldr = ctx.group({ x: 8.15, z: 1.3 });
      ctx.pcb(1.1, 0.8, C.pcbBlue, { parent: ldr, y: 0.06 });
      ctx.cyl(0.22, 0.22, 0.08, 0xd2691e, { parent: ldr, y: 0.16 });
      [-0.08, 0, 0.08].forEach((z) => ctx.box(0.28, 0.02, 0.03, C.ink, { parent: ldr, y: 0.205, z, edges: false }));
      ctx.resistor({ parent: ldr, x: 0.1, y: 0.18, z: 0.3, s: 0.5 });
      const ldrL = ctx.label(ldr, '', { dy: 0.6, color: 'var(--orange)', hidden: true });

      /* names + data wires (sensor → chip) */
      const names = [['ultrasonic', -6.0, 1.6], ['PIR motion', -2.6, 1.7], ['accelerometer', 1.4, 1.5], ['soil moisture', 4.8, 4.5], ['light (LDR)', 8.6, 3.1]];
      const nameL = names.map(([t, x, y], i) => ctx.label([x, y, 1.4], `<b>${t}</b>`, { color: ['var(--pink)', 'var(--red)', 'var(--purple)', 'var(--blue)', 'var(--orange)'][i] }));
      const ends = [[-6.0, 0.15, 0.4], [-2.6, 0.15, 0.05], [1.4, 0.2, 0.55], [4.4, 0.2, 0.8], [7.6, 0.15, 1.0]];
      const flows = ends.map((e, i) => {
        const s = [-1.2 + i * 0.6, 0.2, -2.15], cv = ctx.curve([s, [(s[0] + e[0]) / 2, 0.5, (s[2] + e[2]) / 2], e]);
        ctx.wire(cv, [C.pink, C.red, C.purple, C.blue, C.orange][i], { r: 0.035 });
        return ctx.flow(cv, { color: C.yellow, n: 4, speed: 0.45, size: 0.08, reverse: true }).set(false);
      });

      /* state + animation */
      const st = { focus: -1, kind: 0, gt: 0, val: [0, 0, 0, 0, 0], moist: 30, wet: 0, b: 0.5, pirOut: 0, zone: -1 };
      const kinds = [
        { title: 'distance (cm)', min: 0, max: 200, fmt: (v) => v.toFixed(0) + ' cm', noise: 2 },
        { title: 'PIR output', min: -0.2, max: 1.2, fmt: (v) => (v > 0.5 ? 'HIGH' : 'LOW'), noise: 0 },
        { title: 'tilt: accel X (g)', min: -0.7, max: 0.7, fmt: (v) => v.toFixed(2) + ' g', noise: 0.03 },
        { title: 'soil moisture (%)', min: 0, max: 100, fmt: (v) => v.toFixed(0) + '%', noise: 1.5 },
        { title: 'light sensor (volts)', min: 0, max: 3.3, fmt: (v) => v.toFixed(2) + ' V', noise: 0.04 },
        { title: 'light, noisy wire (volts)', min: 0, max: 3.3, fmt: (v) => v.toFixed(2) + ' V', noise: 0.35 }
      ];
      const setKind = (k) => { if (G.kind === k) return; G.kind = k; Object.assign(G, kinds[k]); G.smooth = k === 5; raw.length = 0; sm.length = 0; G.ema = null; };
      const focus = (i) => {
        st.focus = i;
        flows.forEach((f, k) => f.set(i === -1 || k === Math.min(i, 4)));
        nameL.forEach((l, k) => l.show(i === -1 || k === i));
        usL.show(i === 0); pirL.show(i === 1); accL.show(i === 2); soilL.show(i === 3); ldrL.show(i === 4 || i === 5);
        graphL.show(i === -1 || i === 5); xr.visible = i !== 5;
        if (i >= 0) setKind(i);
      };
      let pingT = 0, sampT = 0, drawT = 0, cyc = 0;
      ctx.update((dt, t) => {
        // ultrasonic: wall drifts, rings fly out and back
        const wx = -8.6 + 1.1 * Math.sin(t * 0.35); wall.position.x = wx;
        const face = -6.48, wallFace = wx + 0.15, dist = face - wallFace, cm = dist * 50;
        pingT = (pingT + dt / 1.8) % 1;
        rings.forEach((r, k) => {
          const p = pingT - k * 0.05; r.visible = p > 0;
          if (p <= 0) return;
          if (p < 0.5) { const u = p / 0.5; r.position.x = face - u * dist; r.scale.setScalar(1 + u * 1.6); r.material.color.setHex(C.yellow); }
          else { const u = Math.min(1, (p - 0.5) / 0.5); r.position.x = wallFace + u * dist; r.scale.setScalar(2.6 - u * 0.8); r.material.color.setHex(C.pink); r.material.opacity = 0.9 - u * 0.4; }
          if (p < 0.5) r.material.opacity = 0.9;
        });
        st.val[0] = cm;
        if (st.focus === 0) usL.set(`<b>echo ${Math.round((2 * cm / 100) / 343 * 1e6).toLocaleString()} µs</b><small>→ ${cm.toFixed(0)} cm</small>`);
        // PIR: person walks across the zones
        const px = -2.6 + 2.3 * Math.sin(t * 0.45);
        kid.position.x = px; kid.rotation.y = Math.cos(t * 0.45) > 0 ? Math.PI / 2 : -Math.PI / 2;
        legs.forEach((l, k) => (l.position.z = Math.sin(t * 9 + k * Math.PI) * 0.12));
        let th = Math.atan2(-(3.0 - 0.55), px + 2.6); if (th < 0) th += Math.PI * 2;
        const zi = Math.floor((th - Z0) / ZL), zone = zi >= 0 && zi < 13 && zi % 2 === 0 ? zi / 2 : -1;
        zones.forEach((z, k) => { z.material.opacity = k === zone ? 0.55 : 0.14; z.material.color.setHex(k === zone ? C.yellow : C.pink); });
        if (zone >= 0 && zone !== st.zone) st.pirOut = 1.2;
        if (zone >= 0) st.zone = zone;
        st.pirOut = Math.max(0, st.pirOut - dt); pirLed.set(st.pirOut > 0);
        st.val[1] = st.pirOut > 0 ? 1 : 0;
        if (st.focus === 1) pirL.set(st.pirOut > 0 ? '<b>OUT = HIGH</b><small>heat moved between zones!</small>' : '<b>OUT = LOW</b>');
        // accelerometer
        const a = 0.42 * Math.sin(t * 0.8); tilt.rotation.z = a;
        const mx = Math.max(-0.55, Math.min(0.55, -Math.sin(a) * 1.3)); mass.position.x = mx;
        springs[0].position.x = -1.3; springs[0].scale.x = mx - 0.3 + 1.3;
        springs[1].position.x = mx + 0.3; springs[1].scale.x = 1.3 - (mx + 0.3);
        st.val[2] = -Math.sin(a);
        if (st.focus === 2) accL.set(`<b>tilt ${Math.round(a * 57.3)}° → ${(-Math.sin(a)).toFixed(2)} g</b><small>the mass slides, a capacitor gap changes</small>`);
        // soil: rain for 3 s every 11 s, then it dries
        const rain = (t % 11) < 3.2;
        drops.forEach((d, k) => { d.visible = rain; if (!rain) return; d.position.y -= dt * 3.2; if (d.position.y < 1.2) { d.position.set(4.8 + (Math.random() - 0.5) * 1.2, 3.5 + Math.random() * 0.3, 1.4 + (Math.random() - 0.5) * 1.0); } });
        st.moist = rain ? Math.min(78, st.moist + dt * 15) : Math.max(22, st.moist - dt * 5.5);
        const w = (st.moist - 22) / 56; soil.material.color.setRGB(0.78 - w * 0.43, 0.6 - w * 0.37, 0.36 - w * 0.23);
        st.val[3] = st.moist;
        if (st.focus === 3) { const rawAdc = Math.round(3200 - st.moist * 18); soilL.set(`<b>ADC ${rawAdc} → ${Math.round(st.moist)}%</b><small>${st.moist < 35 ? 'dry — water me!' : 'nice and damp'}</small>`); }
        // light: lamp brightness drifts
        st.b = 0.55 + 0.45 * Math.sin(t * 0.6);
        bulb.material.emissive.setRGB(st.b, st.b * 0.8, st.b * 0.25); beam.material.opacity = 0.04 + st.b * 0.22;
        const R = 1.5 + 40 * Math.pow(1 - st.b, 2), V = 3.3 * 10 / (R + 10);
        st.val[4] = V;
        if (st.focus === 4 || st.focus === 5) ldrL.set(`<b>LDR ${R.toFixed(1)} kΩ → ${V.toFixed(2)} V</b><small>${st.b > 0.5 ? 'bright: low resistance' : 'dim: high resistance'}</small>`);
        // overview cycles the graph through each sensor
        if (st.focus === -1) { const k = Math.floor(t / 4) % 5; if (k !== cyc || G.kind < 0) { cyc = k; setKind(k); } }
        // sample + draw the graph
        sampT += dt;
        if (sampT > 0.05) {
          sampT = 0;
          const k = G.kind, base = st.val[Math.min(k, 4)], v = base + (Math.random() - 0.5) * 2 * G.noise + (k === 5 && Math.random() < 0.04 ? 0.8 : 0);
          raw.push(v); G.ema = G.ema == null ? v : 0.15 * v + 0.85 * G.ema; sm.push(G.ema);
          if (raw.length > N) { raw.shift(); sm.shift(); }
        }
        drawT += dt; if (drawT > 0.06) { drawT = 0; graph.redraw(); }
      });
      [[wall, 0], [kid, 1], [pir, 1], [tilt, 2], [xr, 2], [probe, 3], [soil, 3], [ldr, 4], [bulb, 4]].forEach(([o, k]) => ctx.onPick(o, () => ctx.goStep(k + 1)));
      return {
        view: { target: [1, 1.0, -0.2], dist: 21, theta: 0, phi: 0.95 }, narrowK: 1.5,
        steps: [
          { t: 'Five senses for one board', chip: 'Overview', d: 'Five sensors, five tricks: <b>sound echoes</b>, <b>body heat</b>, a <b>mass on springs</b>, <b>capacitance</b> and a <b>light-sensitive resistor</b>. The screen at the back shows what the chip actually receives. Tap any sensor.', on() { focus(-1); }, dur: 8 },
          { t: 'Ultrasonic: timing an echo', chip: 'Ultrasonic', d: 'One “ear” <b>chirps</b> 40 kHz sound (too high for us to hear), the other listens for the <b>echo</b>. The board times the trip: <code>cm = µs × 0.0343 ÷ 2</code>. Works from ~2 cm to ~4 m; soft things like curtains swallow the echo.', on() { focus(0); }, view: { target: [-7.2, 0.9, 1.4], dist: 7.5, theta: -0.75, phi: 1.05 }, dur: 7 },
          { t: 'PIR: feeling body heat move', chip: 'PIR', d: 'Everyone glows in invisible <b>infrared</b>. The bumpy lens splits the room into <b>zones</b>. When warm you moves from one zone to the next, the two sensor halves disagree — <b>OUT goes HIGH</b>.', on() { focus(1); }, view: { target: [-2.6, 0.8, 2.0], dist: 9, theta: 0, phi: 0.75 }, dur: 7.5 },
          { t: 'Accelerometer: a mass on springs', chip: 'Tilt', d: 'Inside the chip (zoomed ~10,000×) a tiny silicon <b>mass</b> hangs on springs. Tilt it and gravity pulls the mass sideways; the gap of a tiny capacitor changes and becomes a number in <b>g</b>.', on() { focus(2); }, view: { target: [1.4, 2.2, 1.4], dist: 8.5, theta: 0.1, phi: 1.12 }, dur: 7.5 },
          { t: 'Soil: water changes capacitance', chip: 'Soil', d: 'The probe is one big capacitor. Wet soil stores more charge, so the reading <b>drops</b> (≈3200 dry → 1400 wet). Calibrate both ends and convert to a percentage.', on() { focus(3); }, view: { target: [4.8, 2.0, 1.4], dist: 7.5, theta: 0.1, phi: 1.05 }, dur: 8 },
          { t: 'Light: a resistor that sees', chip: 'Light', d: 'An <b>LDR</b> has lots of resistance in the dark and little in bright light. Put it in a <b>voltage divider</b> with a 10 kΩ resistor and the ADC reads the light as a voltage.', on() { focus(4); }, view: { target: [8.5, 1.3, 1.3], dist: 7, theta: -0.15, phi: 1.0 }, dur: 7 },
          { t: 'Noise and smoothing', chip: 'Smoothing', d: 'Long wires and motors add <b>noise</b> and the odd spike (yellow-grey). Exponential smoothing (green) gives a calm line you can trust before deciding to switch something on.', on() { focus(5); }, view: { target: [0, 2.3, -4.6], dist: 6.2, theta: 0, phi: 1.4 }, dur: 8 }
        ]
      };
    }
  });
})();
