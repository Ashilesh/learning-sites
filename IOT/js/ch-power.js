/* Extra chapter: Batteries, solar and deep sleep */
(function () {
  const bats = [
    ['3× AA alkaline', '4.5 V → 3.0 V', '~2500 mAh', 'Cheap, everywhere, not rechargeable', 'A low-dropout regulator or buck'],
    ['3× AA NiMH', '3.6 V', '~2000 mAh', 'Rechargeable and very safe', 'A low-dropout regulator'],
    ['Li-ion 18650', '3.7 V (4.2 full → 3.0 empty)', '2500–3500 mAh', 'Lots of energy; buy <b>protected</b> cells', 'Charger + low-dropout regulator (HT7333, ME6211)'],
    ['LiPo pouch', '3.7 V (4.2 → 3.0)', '100–5000 mAh', 'Thin and light; never puncture, bend or over-charge', 'TP4056 charger with protection + LDO'],
    ['LiFePO4', '3.2 V (3.6 full)', '600–1500 mAh', 'Safest lithium; can feed the 3V3 pin directly', 'Often no regulator at all'],
    ['CR2032 coin cell', '3.0 V', '~220 mAh', 'Tiny — can’t deliver Wi-Fi’s current peaks', 'BLE beacons and tiny sensors only'],
    ['USB power bank', '5 V', '5,000–20,000 mAh', 'Easy, but many switch <b>off</b> when the current is tiny (deep sleep!)', 'The board’s USB socket']
  ];
  const thieves = [
    ['led', 'Red power LED on the board', 2], ['ams', 'AMS1117 regulator (its own “idle” current)', 5], ['usb', 'USB-to-serial chip (CP2102 / CH340)', 2.5],
    ['pull', '10 kΩ pull-up held LOW by a switch', 0.33], ['sens', 'Sensor left powered (DHT22 + its LED)', 1.2]
  ];
  IOT.add({
    id: 'c25', n: 10.9, color: 'yellow', level: 'Intermediate', short: 'Batteries & sleep', title: 'Batteries, solar and deep sleep',
    sub: 'LiPo cells, chargers, regulators, solar panels — and the sleep tricks that make one battery last a year', tag: 'sun → battery → sleep',
    html: `
${IOT.kid('A battery is a <b>water tank</b> and your board is a <b>tap</b>. Wi-Fi opens the tap wide; <b>deep sleep</b> turns it to a tiny drip. A <b>solar panel</b> is rain that refills the tank in the daytime. Leave the tap dripping slowly and the tank lasts for months!')}
<div data-stage></div>
<h3>Pick a battery</h3>
<div class="tbl scroll"><table class="stack"><thead><tr><th>Battery</th><th>Voltage</th><th>Capacity</th><th>Good to know</th><th>Pair it with</th></tr></thead><tbody>
${bats.map(([a, b, c, d, e]) => `<tr><td data-l="Battery"><b>${a}</b></td><td data-l="Voltage">${b}</td><td data-l="Capacity">${c}</td><td data-l="Know">${d}</td><td data-l="Pair with">${e}</td></tr>`).join('')}</tbody></table></div>
<div class="callout" style="--c:var(--red)"><b>Lithium safety.</b> Never short, puncture, crush or charge a lithium cell below 0 °C. A <b>puffy</b> LiPo is finished — stop using it and recycle it. Charge on a hard, non-flammable surface and use cells or boards with <b>protection</b> (over-charge, over-discharge, short circuit).</div>
<h3>Regulators: squeeze the voltage down</h3>
<div class="two">
  <div class="widget" style="--c:var(--yellow)"><h4>Regulator lab</h4>
    <div class="pill-row" id="regType"><button class="pill on" type="button" data-r="ams">AMS1117 (LDO)</button><button class="pill" type="button" data-r="ht">HT7333 (low-dropout)</button><button class="pill" type="button" data-r="buck">Buck converter</button></div>
    <div class="ctl"><label for="rgV">Battery voltage</label><input type="range" id="rgV" min="3.0" max="12" step="0.1" value="4.2"><output id="rgVo"></output></div>
    <div class="ctl"><label for="rgI">Board current</label><input type="range" id="rgI" min="10" max="500" step="10" value="120"><output id="rgIo"></output></div>
    <p><span class="readout" id="rgOut"></span></p><p class="small" id="rgNote"></p>
  </div>
  <div class="grid" style="margin:0">
    <div class="card" style="--c:var(--orange)"><h4>LDO (linear)</h4><p class="small">Works like a smart tap: it burns the extra voltage as <b>heat</b>. Heat = (V<sub>in</sub> − 3.3 V) × current. Quiet and simple, efficient only when V<sub>in</sub> is close to 3.3 V. Needs a little headroom called <b>dropout</b>.</p></div>
    <div class="card" style="--c:var(--green)"><h4>Buck (switching)</h4><p class="small">Switches on and off very fast and stores energy in a coil. ~85–95% efficient even from 12 V. Slightly electrically noisy; a <b>buck-boost</b> also works when the battery drops below 3.3 V.</p></div>
  </div>
</div>
<h3>Deep sleep — and the sleep thieves</h3>
<div class="two">
  <div class="widget" style="--c:var(--purple)"><h4>Hunt the sleep thieves</h4>
    <p class="small">An ESP32 chip in deep sleep needs only ~<b>0.01 mA</b>. A typical dev board doesn’t get close. Untick each thief you remove. (2000 mAh battery, wakes every 10 min for 3 s at 120 mA.)</p>
    <div id="thief">${thieves.map(([k, t, mA]) => `<label class="small" style="display:flex;gap:8px;align-items:center;min-height:36px"><input type="checkbox" data-k="${k}" checked style="width:22px;height:22px"> ${t} <b style="margin-left:auto">${mA} mA</b></label>`).join('')}</div>
    <p><span class="readout" id="thOut"></span></p><p class="small" id="thNote"></p>
  </div>
  <div>
    <div class="grid g2" style="margin-top:0">
      <div class="sticky" style="--s:var(--purple-s)"><h4>Timer</h4>Wake after N seconds — weather stations, plant sensors.</div>
      <div class="sticky" style="--s:var(--blue-s)"><h4>Button / pin</h4><code>ext0</code> / <code>ext1</code> wake when an RTC pin changes — doorbells, door sensors.</div>
      <div class="sticky" style="--s:var(--green-s)"><h4>Touch</h4>A touch pin wakes the chip when a finger comes near.</div>
      <div class="sticky" style="--s:var(--yellow-s)"><h4>ULP helper</h4>A tiny co-processor keeps reading a sensor and wakes the big CPU only when needed.</div>
    </div>
    <p class="small">Deep sleep switches off the CPU and RAM. When it wakes, your program starts <b>from setup()</b> again. Variables marked <code>RTC_DATA_ATTR</code> live in a little memory that stays on.</p>
  </div>
</div>
${IOT.code('deep_sleep.ino — wake every 10 minutes or on a button', `<span class="k">#define</span> US_PER_MIN <span class="n">60000000ULL</span>
RTC_DATA_ATTR <span class="k">int</span> boots = <span class="n">0</span>;            <span class="c">// survives deep sleep (RTC memory)</span>

<span class="k">void</span> <span class="f">setup</span>() {
  Serial.<span class="f">begin</span>(<span class="n">115200</span>);
  boots++;
  <span class="k">float</span> t = <span class="f">readTemperature</span>();          <span class="c">// your sensor code</span>
  <span class="f">sendOverWiFi</span>(t);                       <span class="c">// connect, publish, done: aim for 2–3 s</span>
  Serial.<span class="f">printf</span>(<span class="s">"boot %d, going to sleep\\n"</span>, boots);
  <span class="f">esp_sleep_enable_timer_wakeup</span>(<span class="n">10</span> * US_PER_MIN);   <span class="c">// wake in 10 minutes…</span>
  <span class="f">esp_sleep_enable_ext0_wakeup</span>(GPIO_NUM_33, <span class="n">0</span>);     <span class="c">// …or when GPIO33 goes LOW</span>
  <span class="f">esp_deep_sleep_start</span>();                <span class="c">// never returns</span>
}
<span class="k">void</span> <span class="f">loop</span>() {}                          <span class="c">// never reached</span>`)}
<h3>Sizing a solar panel</h3>
<div class="grid g4">
  <div class="sticky" style="--s:var(--yellow-s)"><h4>Daily need</h4>Average current × 24 h. A board averaging 2 mA needs ~48 mAh a day.</div>
  <div class="sticky" style="--s:var(--orange-s)"><h4>Sun hours</h4>Count ~2–4 full-sun hours a day, and only ~1 in a cloudy winter.</div>
  <div class="sticky" style="--s:var(--green-s)"><h4>Rule of thumb</h4>Panel output on a bad day ≥ <b>2×</b> daily need. A 6 V 1 W panel gives ~150 mA in full sun.</div>
  <div class="sticky" style="--s:var(--blue-s)"><h4>Charger</h4>TP4056 for small panels; CN3791 is smarter with sun power. Keep the battery out of direct sun.</div>
</div>
${IOT.quiz([
  { q: 'The ESP32 chip sleeps at 0.01 mA, but your dev board measures 8 mA asleep. Why?', o: ['Extra parts on the board (power LED, regulator, USB chip) keep drawing current', 'Deep sleep is broken', 'The battery is too big'], a: 0, why: 'For long battery life, use a bare module or a board designed for low power, or remove the thieves.' },
  { q: 'An AMS1117 needs about 1.1 V of headroom. Fed from a LiPo (4.2 → 3.0 V), what happens?', o: ['Below ~4.4 V the output sags under 3.3 V and the board browns out', 'It works perfectly to the end', 'It doubles the voltage'], a: 0, why: 'Use a low-dropout regulator like HT7333/ME6211, or a buck-boost.' },
  { q: 'Your ESP32 wakes from deep sleep. Where does the program continue?', o: ['From setup() — it restarts; only RTC_DATA_ATTR variables survive', 'Exactly where it stopped', 'From loop()'], a: 0, why: 'Deep sleep powers off the CPU and normal RAM, so a wake-up is a fresh start.' }
])}`,
    init(sec) {
      const q = (s) => sec.querySelector(s);
      let reg = 'ams';
      const R = { ams: { drop: 1.1, iq: 5, name: 'AMS1117' }, ht: { drop: 0.1, iq: 0.004, name: 'HT7333' }, buck: { drop: 0.3, iq: 0.02, name: 'buck' } };
      const drawReg = () => {
        const V = +q('#rgV').value, I = +q('#rgI').value, r = R[reg];
        q('#rgVo').textContent = V.toFixed(1) + ' V'; q('#rgIo').textContent = I + ' mA';
        let eff, Iin, heat;
        if (reg === 'buck') { eff = 0.9; Iin = 3.3 * I / (V * eff) + r.iq; heat = V * Iin - 3.3 * I; }
        else { Iin = I + r.iq; heat = (V - 3.3) * I; eff = 3.3 * I / (V * Iin); }
        const out = Math.min(3.3, V - r.drop);
        q('#rgOut').innerHTML = `${Math.round(eff * 100)}% <small>efficient · ${Math.max(0, heat).toFixed(0)} mW of heat · ${Iin.toFixed(0)} mA from the battery</small>`;
        let note = '';
        if (out < 3.25) note = `<b style="color:var(--red)">Too little headroom!</b> Output sags to ~${Math.max(0, out).toFixed(2)} V — the ESP32 browns out below ~3.0 V and Wi-Fi gets flaky.`;
        else if (heat > 700) note = '<b style="color:var(--red)">Hot!</b> Over ~0.7 W a small regulator overheats. Use a buck converter.';
        else note = reg === 'ams' ? 'Fine on USB 5 V. On a LiPo it stops working early, and its 5 mA idle current drains batteries.' : reg === 'ht' ? 'Great for LiPo: tiny dropout and almost no idle current. Max ~250 mA, so add a big capacitor for Wi-Fi peaks.' : 'Best when the battery voltage is much higher than 3.3 V, e.g. 12 V or 2S LiPo.';
        q('#rgNote').innerHTML = note;
      };
      q('#regType').addEventListener('click', (e) => { const b = e.target.closest('.pill'); if (!b) return; reg = b.dataset.r; q('#regType').querySelectorAll('.pill').forEach((p) => p.classList.toggle('on', p === b)); drawReg(); });
      ['#rgV', '#rgI'].forEach((s) => q(s).addEventListener('input', drawReg)); drawReg();
      const drawTh = () => {
        let sleep = 0.01; q('#thief').querySelectorAll('input').forEach((c) => { if (c.checked) sleep += thieves.find((t) => t[0] === c.dataset.k)[2]; });
        const avg = (120 * 3 + sleep * 597) / 600, days = 2000 * 0.8 / avg / 24;
        q('#thOut').innerHTML = `${days < 60 ? days.toFixed(1) : Math.round(days)} days <small>· asleep ${sleep < 0.1 ? (sleep * 1000).toFixed(0) + ' µA' : sleep.toFixed(2) + ' mA'} · average ${avg.toFixed(2)} mA</small>`;
        q('#thNote').innerHTML = sleep < 0.1 ? 'All thieves caught! Now the 3 s awake spikes are what matters — make Wi-Fi connect faster (static IP, fewer wake-ups).' : 'The awake spikes are tiny next to a thief that drinks all night long.';
      };
      q('#thief').addEventListener('change', drawTh); drawTh();
    },
    scene(ctx) {
      const { C, THREE } = ctx;
      KIT.island(ctx, 8.6);
      /* sun + moon */
      const sun = ctx.sphere(0.75, C.yellow, { glow: true });
      const halo = ctx.ring(1.1, C.yellow, { w: 0.12, op: 0.5 }); halo.rotation.x = 0;
      const moon = ctx.sphere(0.45, 0xdfe3ee, { glow: true });
      const photons = [0, 1, 2, 3, 4, 5].map((i) => ({ m: ctx.sphere(0.09, C.yellow, { glow: true }), u: i / 6 }));
      /* 1. solar panel on a post */
      ctx.cyl(0.1, 0.12, 1.9, C.dark, { x: -6.6, y: 0.95, z: -0.2 });
      const panel = ctx.group({ x: -6.6, y: 2.0, z: -0.2, rx: 0.45 });
      ctx.box(2.6, 0.1, 1.7, C.silver, { parent: panel });
      const cells = ctx.canvasPlane(2.45, 1.55, 256, 160, (g, W, H) => {
        g.fillStyle = '#1b3c8c'; g.fillRect(0, 0, W, H); g.strokeStyle = '#9fb7ff'; g.lineWidth = 2;
        for (let x = 0; x <= 6; x++) { g.beginPath(); g.moveTo(x * W / 6, 0); g.lineTo(x * W / 6, H); g.stroke(); }
        for (let y = 0; y <= 4; y++) { g.beginPath(); g.moveTo(0, y * H / 4); g.lineTo(W, y * H / 4); g.stroke(); }
      }, { parent: panel, y: 0.056, rx: -Math.PI / 2 });
      /* 2. charger board */
      const chg = KIT.module(ctx, { x: -3.6, z: 0.3, pcb: C.pcbBlue, w: 1.4, d: 1.1, part: 'chip', label: 'TP4056', pins: 2 });
      const chgLed = ctx.led(C.red, { parent: chg, x: 0.45, y: 0.12, z: -0.3, r: 0.07 });
      const doneLed = ctx.led(C.blue, { parent: chg, x: 0.2, y: 0.12, z: -0.3, r: 0.07 });
      /* 3. LiPo pouch + level gauge */
      const bat = ctx.group({ x: -1.0, z: 0.4 });
      ctx.box(2.0, 0.34, 1.3, C.silver, { parent: bat, y: 0.17 });
      const blab = ctx.text('LiPo 3.7V\n2000mAh', { w: 1.6, h: 0.8, size: 34, pw: 256, ph: 128, color: '#1f2335', bg: '#ffc928' });
      blab.rotation.x = -Math.PI / 2; blab.position.y = 0.345; bat.add(blab);
      const gauge = ctx.group({ x: -1.0, z: -0.65 });
      ctx.box(0.6, 1.8, 0.4, C.sky, { parent: gauge, y: 0.9, mo: { transparent: true, opacity: 0.2, depthWrite: false } });
      const fill = ctx.box(0.5, 1, 0.3, C.green, { parent: gauge, y: 0.05, edges: false });
      /* 4. regulator */
      const reg = KIT.module(ctx, { x: 1.6, z: 0.4, pcb: C.purple, w: 1.2, d: 1.0, part: 'chip', label: 'LDO 3V3', pins: 3 });
      const regChip = reg.part;
      /* 5. ESP32 + sensor */
      const esp = KIT.esp32(ctx, { x: 4.8, z: 0.2, s: 0.72 });
      const bme = KIT.module(ctx, { x: 4.6, z: 2.2, pcb: C.purple, w: 1.1, d: 0.9, part: 'chip', label: 'BME280', pins: 4 });
      const waves = ctx.antennaWaves({ x: 3.3, y: 0.6, z: 0.2, color: C.teal });
      const zzz = ctx.label([4.8, 1.3, 0.2], '<b>z z z</b>', { color: 'var(--purple)', hidden: true });
      const thiefParts = [esp.getObjectByName('regulator'), esp.getObjectByName('usbchip')];
      /* graph of battery current */
      const N = 160, hist = [];
      ctx.box(5.6, 2.3, 0.12, C.ink, { x: 0.6, y: 2.75, z: -3.2 });
      [-2.2, 3.4].forEach((x) => ctx.box(0.14, 1.6, 0.14, C.dark, { x, y: 0.8, z: -3.2 }));
      const G = { title: 'battery current', cur: 0 };
      const graph = ctx.canvasPlane(5.35, 2.08, 600, 234, (g, W, H) => {
        g.fillStyle = '#10131f'; g.fillRect(0, 0, W, H);
        const Y = (mA) => H - 18 - ((Math.log10(Math.max(0.005, mA)) + 2.3) / 4.7) * (H - 66);
        g.font = '500 18px JetBrains Mono, monospace'; g.fillStyle = '#5c6386'; g.textAlign = 'left';
        [[200, '200 mA'], [10, '10 mA'], [0.5, '0.5 mA'], [0.01, '10 µA']].forEach(([v, t]) => { const y = Y(v); g.strokeStyle = '#263055'; g.beginPath(); g.moveTo(110, y); g.lineTo(W - 8, y); g.stroke(); g.fillText(t, 10, y + 6); });
        g.fillStyle = '#cfd5ff'; g.font = '600 24px JetBrains Mono, monospace'; g.fillText(G.title, 12, 32);
        if (hist.length > 1) { g.strokeStyle = '#ffc928'; g.lineWidth = 4; g.beginPath(); hist.forEach((v, i) => { const x = 112 + (i + N - hist.length) * (W - 122) / (N - 1); i ? g.lineTo(x, Y(v)) : g.moveTo(x, Y(v)); }); g.stroke(); }
        g.textAlign = 'right'; g.fillStyle = '#ffc928'; g.font = '700 28px JetBrains Mono, monospace';
        g.fillText(G.cur >= 1 ? G.cur.toFixed(0) + ' mA' : (G.cur * 1000).toFixed(0) + ' µA', W - 14, 34);
      }, { x: 0.6, y: 2.75, z: -3.13 });
      /* wires */
      const W = (pts, col) => ctx.wire(pts, col, { r: 0.045 });
      const cvSol = ctx.curve([[-6.3, 1.4, 0.2], [-5.6, 0.5, 0.6], [-4.3, 0.2, 0.6]]);
      const cvChg = ctx.curve([[-2.9, 0.2, 0.5], [-2.4, 0.3, 0.7], [-2.0, 0.25, 0.6]]);
      const cvBat = ctx.curve([[0.0, 0.25, 0.6], [0.5, 0.35, 0.8], [1.0, 0.2, 0.6]]);
      const cvReg = ctx.curve([[2.2, 0.2, 0.6], [2.7, 0.4, 1.0], [3.2, 0.3, 0.9]]);
      [cvSol, cvChg, cvBat, cvReg].forEach((c) => W(c, C.red));
      W([[4.6, 0.2, 1.75], [4.6, 0.35, 1.2], [4.4, 0.25, 0.9]], C.purple);
      const fSol = ctx.flow(cvSol, { color: C.yellow, n: 5, speed: 0.6, size: 0.09 }).set(false);
      const fChg = ctx.flow(cvChg, { color: C.yellow, n: 3, speed: 0.6, size: 0.09 }).set(false);
      const fOut = [cvBat, cvReg].map((c) => ctx.flow(c, { color: C.red, n: 4, speed: 0.5, size: 0.09 }));
      /* labels */
      const L = {
        panel: ctx.label(panel, '<b>solar panel</b><small>6 V · 1 W</small>', { dy: 0.9, color: 'var(--orange)' }),
        chg: ctx.label(chg, '<b>charger</b>', { dy: 0.7, color: 'var(--blue)' }),
        bat: ctx.label(gauge, '<b>LiPo</b>', { dy: 2.2, color: 'var(--green)' }),
        reg: ctx.label(reg, '<b>regulator</b>', { dy: 0.8, color: 'var(--purple)' }),
        esp: ctx.label(esp, '<b>ESP32</b>', { dy: 1.0, color: 'var(--teal)' }),
        heat: ctx.label(reg, '', { dy: 1.5, color: 'var(--red)', hidden: true }),
        th: thiefParts.map((p, i) => ctx.label(p, ['<b>regulator</b><small>~5 mA idle</small>', '<b>USB chip</b><small>~2.5 mA</small>'][i], { dy: 0.4, color: 'var(--red)', hidden: true })),
        led: ctx.label(esp.pwrLed, '<b>power LED</b><small>~2 mA</small>', { dy: 0.45, color: 'var(--red)', hidden: true }),
        graph: ctx.label([0.6, 4.15, -3.2], '<b>current from the battery</b><small>log scale</small>', { color: 'var(--ink)' })
      };
      /* simulation */
      const st = { mode: 'all', lvl: 0.55, sunA: 1.2, awake: false, cyc: 0, thieves: false, ldo: true };
      let smp = 0, drw = 0;
      const sunPos = new THREE.Vector3(), panelPos = new THREE.Vector3(-6.6, 2.1, -0.2);
      ctx.update((dt, t) => {
        // sun: cycles in "all"/"day-night", parked high otherwise
        if (st.mode === 'cycle') st.sunA = (st.sunA + dt * 0.35) % (Math.PI * 2);
        else st.sunA += (1.35 - st.sunA) * Math.min(1, dt * 2);
        sunPos.set(Math.cos(st.sunA) * -8, 1 + Math.sin(st.sunA) * 6.5, 1.5);
        sun.position.copy(sunPos); halo.position.copy(sunPos); halo.lookAt(sunPos.x, sunPos.y, 30);
        moon.position.set(Math.cos(st.sunA + Math.PI) * -8, 1 + Math.sin(st.sunA + Math.PI) * 6.5, 1.5);
        const day = Math.max(0, Math.sin(st.sunA)); sun.visible = halo.visible = sunPos.y > 0.3; moon.visible = moon.position.y > 0.3;
        halo.scale.setScalar(1 + Math.sin(t * 3) * 0.08);
        photons.forEach((p) => { p.m.visible = day > 0.25; p.u = (p.u + dt * 0.7) % 1; p.m.position.lerpVectors(sunPos, panelPos, p.u); });
        // awake / asleep cycle
        st.cyc = (st.cyc + dt) % 5;
        st.awake = st.mode !== 'sleep' && st.cyc < 1.4;
        esp.blueLed.set(st.awake); waves.userData.off = !st.awake; zzz.show(!st.awake && st.mode !== 'chain');
        const sleepmA = st.thieves ? 9.5 : 0.01, mA = st.awake ? 120 + Math.sin(t * 40) * 40 : sleepmA;
        G.cur = mA;
        fOut.forEach((f) => { f.speed = st.awake ? 0.7 : st.thieves ? 0.2 : 0.03; });
        // battery: solar in, board out
        const charge = day > 0.25 ? day * 0.05 : 0, drain = st.awake ? 0.035 : st.thieves ? 0.01 : 0.001;
        st.lvl = Math.min(0.98, Math.max(0.12, st.lvl + (charge - drain) * dt));
        fill.scale.y = st.lvl * 1.7; fill.position.y = 0.05 + st.lvl * 0.85; fill.material.color.setHex(st.lvl > 0.5 ? C.green : st.lvl > 0.25 ? C.yellow : C.red);
        const V = 3.0 + 1.2 * Math.pow(st.lvl, 0.7);
        L.bat.set(`<b>LiPo ${V.toFixed(2)} V</b><small>${Math.round(st.lvl * 100)}% full</small>`);
        fSol.set(charge > 0); fChg.set(charge > 0 && st.lvl < 0.97); chgLed.set(charge > 0 && st.lvl < 0.97); doneLed.set(st.lvl >= 0.97);
        L.panel.set(day > 0.25 ? `<b>solar panel</b><small>${Math.round(day * 150)} mA in</small>` : '<b>solar panel</b><small>night: 0 mA</small>');
        // regulator heat (LDO burns the difference)
        const heat = (V - 3.3) * (st.awake ? 120 : 0);
        regChip.material.emissive.setRGB(st.ldo ? Math.min(0.6, heat / 200) : 0, 0, 0);
        if (st.mode === 'reg') L.heat.set(st.awake ? `<b>${V.toFixed(1)} V → 3.3 V</b><small>${heat.toFixed(0)} mW turned into heat</small>` : `<b>${V.toFixed(1)} V → 3.3 V</b><small>asleep: almost no heat</small>`);
        smp += dt; if (smp > 0.04) { smp = 0; hist.push(mA); if (hist.length > N) hist.shift(); }
        drw += dt; if (drw > 0.06) { drw = 0; graph.redraw(); }
      });
      const focus = (mode, opts = {}) => {
        st.mode = mode; st.thieves = !!opts.thieves;
        L.heat.show(mode === 'reg');
        L.th.forEach((l) => l.show(st.thieves)); L.led.show(st.thieves);
        thiefParts.forEach((p) => p.material.emissive.setHex(st.thieves ? 0x8a1010 : 0));
        esp.pwrLed.set(st.thieves);
      };
      [[panel, 5], [chg, 5], [bat, 1], [gauge, 1], [reg, 2], [esp, 3]].forEach(([o, k]) => ctx.onPick(o, () => ctx.goStep(k)));
      return {
        view: { target: [-0.6, 1.3, 0], dist: 18, theta: 0, phi: 1.0 }, narrowK: 1.45,
        steps: [
          { t: 'The power chain', chip: 'Chain', d: '<b>Sun → panel → charger → battery → regulator → ESP32.</b> Energy flows left to right. The screen at the back shows how much current the battery gives the board.', on() { focus('chain'); }, dur: 7 },
          { t: 'LiPo: a tank of 3.0–4.2 V', chip: 'LiPo', d: 'A lithium cell is <b>4.2 V full</b>, ~3.7 V most of the time and <b>3.0 V empty</b>. The voltage tells you roughly how full it is. Its capacity in <b>mAh</b>: 2000 mAh ≈ 100 mA for 20 hours.', on() { focus('all'); }, view: { target: [-1.0, 0.9, 0.2], dist: 7, theta: 0.2, phi: 0.95 }, dur: 7 },
          { t: 'Regulator: 3.7 V → 3.3 V', chip: 'Regulator', d: 'The ESP32 wants a steady <b>3.3 V</b>. A linear regulator (LDO) burns the extra voltage as <b>heat</b> — it glows here when Wi-Fi is on. A buck converter wastes much less.', on() { focus('reg'); }, view: { target: [1.6, 0.9, 0.4], dist: 7, theta: 0.15, phi: 0.95 }, dur: 7.5 },
          { t: 'Awake vs deep sleep', chip: 'Sleep', d: 'Awake with Wi-Fi: <b>~120 mA</b> (spikes to 300+). Deep sleep: <b>~10 µA</b> — 10,000× less! So: wake up, measure, send, and go straight back to sleep. Watch the graph.', on() { focus('all'); }, view: { target: [2.4, 1.6, -1.0], dist: 10, theta: 0.1, phi: 1.05 }, dur: 8 },
          { t: 'Sleep thieves', chip: 'Thieves', d: 'On a dev board the <b>power LED</b>, the always-on <b>regulator</b> and the <b>USB chip</b> keep drinking ~10 mA while the chip sleeps. That turns months of battery into days. Use a low-power board or remove them.', on() { focus('all', { thieves: true }); }, view: { target: [4.6, 0.6, 0.3], dist: 6, theta: 0.1, phi: 0.85 }, dur: 8 },
          { t: 'Solar charging', chip: 'Solar', d: 'Sunlight makes the panel push current. The charger stops at <b>4.2 V</b> (blue LED) so the cell never over-charges. Size the panel to cover <b>at least twice</b> what the board uses per day.', on() { focus('all'); }, view: { target: [-4.5, 1.6, 0.2], dist: 9.5, theta: -0.15, phi: 0.95 }, dur: 7.5 },
          { t: 'Day and night', chip: 'Day + night', d: 'By day the panel refills the battery; by night the board lives on it. With deep sleep and no thieves the battery hardly moves overnight — a station like this can run <b>for years</b>.', on() { focus('cycle'); }, dur: 10 }
        ]
      };
    }
  });
})();
