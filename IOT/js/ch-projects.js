/* Extra chapter: three guided builds — plant waterer, weather station, smart doorbell */
(function () {
  let api = null; // lets the HTML tabs steer the 3D model once it exists
  const proj = [
    { t: '🌱 Self-watering plant', c: 'green', kid: 'The plant can’t say “I’m thirsty”, so a probe in the soil says it instead. When the soil gets too dry, the board switches on a tiny pump for a few seconds and tells your phone.',
      parts: ['ESP32 board', 'Capacitive soil sensor (v1.2)', '5 V mini submersible pump + silicone tube', 'Logic-level MOSFET module (or relay) + flyback diode', '5 V 1 A USB supply', 'A water tank; optional float switch for “tank empty”'],
      wiring: [['Soil AOUT', 'GPIO 34 (analog in)'], ['MOSFET IN', 'GPIO 26'], ['Pump +', '5 V'], ['Pump −', 'MOSFET drain (OUT−)'], ['All GND', 'together']],
      flow: [['Measure', 'blue'], ['Too dry?', 'orange'], ['Pump 3 s', 'teal'], ['Wait 30 min', 'purple'], ['Report', 'pink']],
      code: `<span class="k">const int</span> SOIL = <span class="n">34</span>, PUMP = <span class="n">26</span>;
<span class="k">const int</span> DRY = <span class="n">3200</span>, WET = <span class="n">1400</span>;          <span class="c">// your own calibration</span>
<span class="k">unsigned long</span> lastCheck = <span class="n">0</span>, lastWater = <span class="n">0</span>;

<span class="k">void</span> <span class="f">loop</span>() {
  mqtt.<span class="f">loop</span>();
  <span class="k">if</span> (<span class="f">millis</span>() - lastCheck < <span class="n">60000</span>) <span class="k">return</span>;     <span class="c">// once a minute, never blocking</span>
  lastCheck = <span class="f">millis</span>();
  <span class="k">int</span> pct = <span class="f">constrain</span>(<span class="f">map</span>(<span class="f">analogRead</span>(SOIL), DRY, WET, <span class="n">0</span>, <span class="n">100</span>), <span class="n">0</span>, <span class="n">100</span>);
  mqtt.<span class="f">publish</span>(<span class="s">"home/plant/moisture"</span>, String(pct).<span class="f">c_str</span>());
  <span class="k">if</span> (pct < <span class="n">30</span> && <span class="f">millis</span>() - lastWater > <span class="n">30UL</span> * <span class="n">60</span> * <span class="n">1000</span>) {   <span class="c">// at most every 30 min</span>
    <span class="f">digitalWrite</span>(PUMP, HIGH); <span class="f">delay</span>(<span class="n">3000</span>); <span class="f">digitalWrite</span>(PUMP, LOW);    <span class="c">// a 3 s splash</span>
    lastWater = <span class="f">millis</span>();
  }
}`,
      better: ['Float switch: never run the pump dry', 'A max-pumps-per-day safety limit', 'Deep sleep between checks for a battery version', 'A Grafana chart of moisture over weeks'] },
    { t: '⛅ Solar weather station', c: 'blue', kid: 'A little robot lives on a pole in the garden. Every 10 minutes it wakes up, feels the temperature, counts how fast the wind cups spin, sends the numbers home and goes back to sleep. The sun recharges its battery.',
      parts: ['Low-power ESP32 board (e.g. FireBeetle, TinyPICO)', 'BME280 (temperature, humidity, pressure, I²C)', 'Anemometer with a reed or Hall switch', '18650 cell + TP4056 charger + 6 V 1 W solar panel', 'HT7333 low-dropout regulator', 'Radiation shield (louvered “Stevenson screen”) + IP65 box'],
      wiring: [['BME280 SDA / SCL', 'GPIO 21 / 22'], ['Anemometer', 'GPIO 27 + GND (internal pull-up)'], ['Solar +/−', 'TP4056 IN'], ['Battery', 'TP4056 B+/B−'], ['TP4056 OUT', 'HT7333 → 3V3']],
      flow: [['Wake', 'yellow'], ['Read sensors', 'blue'], ['Wi-Fi + MQTT', 'teal'], ['Publish', 'pink'], ['Deep sleep 10 min', 'purple']],
      code: `<span class="k">#include</span> <span class="s">&lt;Adafruit_BME280.h&gt;</span>
Adafruit_BME280 bme;
<span class="k">volatile</span> uint32_t spins = <span class="n">0</span>;
<span class="k">void</span> IRAM_ATTR <span class="f">onSpin</span>() { spins++; }           <span class="c">// a magnet passes the switch</span>

<span class="k">void</span> <span class="f">setup</span>() {
  bme.<span class="f">begin</span>(<span class="n">0x76</span>);
  <span class="f">pinMode</span>(<span class="n">27</span>, INPUT_PULLUP); <span class="f">attachInterrupt</span>(<span class="n">27</span>, onSpin, FALLING);
  <span class="f">delay</span>(<span class="n">5000</span>);                                   <span class="c">// count spins for 5 s</span>
  <span class="k">float</span> wind = spins / <span class="n">5.0</span> * <span class="n">2.4</span>;                <span class="c">// km/h per click/s (see its datasheet)</span>
  <span class="f">connectWiFiAndMQTT</span>();
  <span class="k">char</span> msg[<span class="n">96</span>];
  <span class="f">snprintf</span>(msg, <span class="k">sizeof</span> msg, <span class="s">"{\\"t\\":%.1f,\\"h\\":%.0f,\\"p\\":%.0f,\\"wind\\":%.1f}"</span>,
           bme.<span class="f">readTemperature</span>(), bme.<span class="f">readHumidity</span>(), bme.<span class="f">readPressure</span>() / <span class="n">100</span>, wind);
  mqtt.<span class="f">publish</span>(<span class="s">"garden/weather"</span>, msg);
  <span class="f">esp_deep_sleep</span>(<span class="n">10ULL</span> * <span class="n">60</span> * <span class="n">1000000</span>);          <span class="c">// see you in 10 minutes</span>
}
<span class="k">void</span> <span class="f">loop</span>() {}`,
      better: ['Rain gauge (tipping bucket = another counter)', 'Send battery voltage too, to spot a dying cell', 'Static IP for 1-second Wi-Fi connects', 'LoRa instead of Wi-Fi for far-away gardens'] },
    { t: '🔔 Smart doorbell', c: 'orange', kid: 'Someone presses the button. In less than a second the chime rings inside, your phone buzzes, and a little camera sends you a photo of who is there — even if you are at school.',
      parts: ['ESP32-CAM (camera + Wi-Fi) or an ESP32 + button', 'Weather-proof push button', '5 V USB supply (cameras are hungry: ~300 mA)', 'MQTT broker / Home Assistant on a Raspberry Pi', 'A second ESP32 with a buzzer as the indoor chime', 'Phone app for alerts (Home Assistant app or ntfy)'],
      wiring: [['Button', 'GPIO 13 ↔ GND (internal pull-up)'], ['5 V / GND', 'ESP32-CAM 5V / GND'], ['Chime buzzer', 'second ESP32, GPIO 25'], ['Camera', 'already on the ESP32-CAM']],
      flow: [['Press', 'orange'], ['Publish “ring”', 'pink'], ['Chime + phone', 'teal'], ['Snapshot', 'yellow'], ['Photo to phone', 'blue']],
      code: `<span class="k">const int</span> BELL = <span class="n">13</span>;
<span class="k">void</span> <span class="f">setup</span>() {
  <span class="f">pinMode</span>(BELL, INPUT_PULLUP);
  <span class="f">connectWiFiAndMQTT</span>();
}
<span class="k">void</span> <span class="f">loop</span>() {
  mqtt.<span class="f">loop</span>();
  <span class="k">static unsigned long</span> last = <span class="n">0</span>;
  <span class="k">if</span> (<span class="f">digitalRead</span>(BELL) == LOW && <span class="f">millis</span>() - last > <span class="n">3000</span>) {   <span class="c">// debounce + no spam</span>
    last = <span class="f">millis</span>();
    mqtt.<span class="f">publish</span>(<span class="s">"home/door/bell"</span>, <span class="s">"ring"</span>);                 <span class="c">// chime + phone listen to this</span>
    <span class="f">takePhotoAndUpload</span>();                                    <span class="c">// esp_camera_fb_get() → HTTP POST</span>
  }
}`,
      better: ['PIR wake-up so the camera sleeps most of the time', 'Two-way audio with an I²S mic + speaker', 'Only notify when nobody is home', 'Keep photos on your own server for privacy'] }
  ];
  const tab = (p) => `${IOT.kid(p.kid, 'In short')}
<div class="flow">${p.flow.map(([t, c], i) => `${i ? '<div class="arrow">→</div>' : ''}<div class="box" style="--c:var(--${c})"><b>${i + 1}</b>${t}</div>`).join('')}</div>
<div class="two"><div><h4>Shopping list</h4><ul class="checklist card" style="--c:var(--${p.c})">${p.parts.map((x) => `<li>${x}</li>`).join('')}</ul></div>
<div><h4>Wiring</h4><dl class="kv card" style="--c:var(--${p.c})">${p.wiring.map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join('')}</dl>
<h4 style="margin-top:14px">Make it better</h4><ul class="small">${p.better.map((x) => `<li>${x}</li>`).join('')}</ul></div></div>
${IOT.code('the heart of the code', p.code)}`;

  IOT.add({
    id: 'c29', n: 18.3, color: 'green', level: 'Project', short: 'Three more builds', title: 'Build it: plant waterer, weather station and smart doorbell',
    sub: 'three complete projects — parts, wiring, code and the whole data flow in 3D', tag: 'three builds',
    html: `
<p>Three projects that use almost everything in this sketchbook: sensors, actuators, power, deep sleep, Wi-Fi, MQTT and a phone. Each one is small enough for a weekend. Pick one with the buttons under the model, or the tabs below.</p>
<div data-stage></div>
${IOT.tabs(proj.map((p) => ({ t: p.t, h: tab(p) })))}
${IOT.quiz([
  { q: 'Why does the plant waterer wait 30 minutes between waterings?', o: ['Water takes time to soak in; without a pause it would flood the pot', 'To save Wi-Fi', 'Pumps need to cool for exactly 30 minutes'], a: 0, why: 'The probe reads “dry” until water reaches it. A pause (and a daily limit) stops floods.' },
  { q: 'What lets the weather station run for months on one battery?', o: ['Deep sleep between readings + a small solar panel', 'A very long USB cable', 'Sending data every second'], a: 0, why: 'Awake for ~3 s every 10 min means a tiny average current, and the sun tops it up.' },
  { q: 'How does one button press reach both the chime and your phone?', o: ['The doorbell publishes one MQTT message; both are subscribed to that topic', 'It calls each one separately by phone', 'The chime listens with a microphone'], a: 0, why: 'Publish/subscribe lets you add more listeners later without changing the doorbell.' }
])}`,
    init(sec) {
      sec.addEventListener('tab', (e) => { if (api && e.target.closest('.tabset')) api.go(e.detail); });
    },
    scene(ctx) {
      const { C, THREE } = ctx;
      ctx.box(20, 0.2, 11, C.cream, { y: -0.1 });
      const G = [ctx.group(), ctx.group(), ctx.group()], LBL = [[], [], []];
      const lab = (p, t, h, o) => { const l = ctx.label(t, h, o); LBL[p].push(l); l.base = !o || !o.hidden; return l; };
      const timers = []; let tok = 0;
      const after = (s, fn, my) => timers.push({ at: ctx.t + s, fn, my });
      const pool = [0, 1, 2, 3].map(() => ctx.label([0, 0, 0], '', { hidden: true }));
      let pi = 0;
      const pk = (cv, col, text, o = {}) => { const L = pool[pi++ % pool.length]; const m = ctx.send(cv, { color: col, dur: o.dur || 1.6, size: o.size || 0.16, reverse: o.back, onArrive: () => { L.show(false); o.done && o.done(); } }); L.target = m; L.el.style.setProperty('--lc', o.lc || 'var(--pink)'); L.set(`<b>${text}</b>`).show(true); };
      const anim = [];

      /* ===== 1. self-watering plant ===== */
      const P = G[0], pS = { m: 45, level: 0.8, pump: false };
      const tank = ctx.group({ parent: P, x: -3.8, z: -0.8 });
      ctx.box(1.8, 2.4, 1.6, C.sky, { parent: tank, y: 1.2, mo: { transparent: true, opacity: 0.22, depthWrite: false } });
      const water = ctx.box(1.7, 1, 1.5, C.blue, { parent: tank, y: 0.5, edges: false, mo: { transparent: true, opacity: 0.55, depthWrite: false } });
      ctx.cyl(0.25, 0.25, 0.5, C.black, { parent: tank, y: 0.3 });
      const tubeCv = ctx.curve([[-3.8, 0.5, -0.8], [-3.8, 2.9, -0.8], [-0.5, 3.4, -0.6], [2.1, 2.6, -0.4], [2.35, 1.75, -0.35]]);
      ctx.wire(tubeCv, 0xbfe3ff, { r: 0.07, parent: P });
      const wFlow = ctx.flow(tubeCv, { parent: P, color: C.blue, n: 10, speed: 0.6, size: 0.08 }).set(false);
      ctx.cyl(1.1, 0.8, 1.4, 0xc8643b, { parent: P, x: 2.6, y: 0.7, z: -0.4 });
      const soil = ctx.cyl(1.05, 1.05, 0.06, 0xc89a5b, { parent: P, x: 2.6, y: 1.38, z: -0.4, edges: false });
      ctx.cyl(0.06, 0.06, 1.6, C.green, { parent: P, x: 2.8, y: 2.1, z: -0.4, edges: false });
      const leaves = [[-0.35, 2.3, 0.4], [0.35, 2.0, -0.5], [0.0, 2.85, 0.1], [0.3, 2.6, 1.2]].map(([x, y, r]) => { const l = ctx.sphere(0.4, 0x2fd48b, { parent: P, x: 2.8 + x, y, z: -0.4 }); l.scale.set(1.2, 0.35, 0.7); l.rotation.y = r; return l; });
      const probe = ctx.box(0.3, 1.4, 0.05, C.black, { parent: P, x: 2.0, y: 1.6, z: 0.0 });
      const drops = [0, 1, 2, 3].map(() => ctx.sphere(0.07, C.blue, { parent: P, x: 2.35, y: 1.7, z: -0.35, glow: true }));
      const espP = KIT.esp32(ctx, { parent: P, x: -0.3, z: 2.7, s: 0.62 });
      const mos = KIT.module(ctx, { parent: P, x: -2.9, z: 2.6, pcb: C.red, w: 1.2, d: 1.0, part: 'chip', label: 'MOSFET', pins: 3 });
      const mosLed = ctx.led(C.red, { parent: mos, x: 0.4, y: 0.12, z: -0.3, r: 0.07 });
      ctx.wire([[-1.5, 0.2, 2.4], [-2.0, 0.4, 2.3], [-2.4, 0.2, 2.3]], C.orange, { r: 0.035, parent: P });
      ctx.wire([[-3.2, 0.2, 2.1], [-3.8, 0.6, 1.2], [-3.8, 0.5, 0.0]], C.red, { r: 0.04, parent: P });
      const probeCv = ctx.curve([[2.0, 0.9, 0.05], [1.6, 0.3, 1.4], [0.6, 0.2, 2.2]]);
      ctx.wire(probeCv, C.purple, { r: 0.035, parent: P });
      const pPhone = ctx.phone({ parent: P, x: 6.6, z: 1.6, ry: -0.45, s: 1.35, draw: (g, W, H) => {
        g.fillStyle = '#10131f'; g.fillRect(0, 0, W, H); g.fillStyle = '#cfd5ff'; g.font = '700 15px Patrick Hand'; g.fillText('My plant', 10, 22);
        g.fillStyle = pS.m < 30 ? '#ffc928' : '#35e094'; g.font = '700 40px JetBrains Mono, monospace'; g.fillText(Math.round(pS.m) + '%', 10, 80);
        g.fillStyle = '#7a81a8'; g.font = '12px JetBrains Mono'; g.fillText('soil moisture', 10, 100);
        if (pS.note) { g.fillStyle = '#2b3152'; g.fillRect(6, 150, W - 12, 60); g.fillStyle = '#ffffff'; g.font = '600 13px Patrick Hand'; g.fillText(pS.note, 12, 176); g.fillText('just now', 12, 198); }
      } });
      const pCloud = ctx.cloud({ parent: P, x: 4.6, y: 4.4, z: -2.6, s: 0.75 });
      const pUp = ctx.curve([[-0.3, 0.6, 2.4], [1.8, 4.0, 0.4], [4.4, 4.3, -2.4]]), pDown = ctx.curve([[4.8, 4.1, -2.4], [6.8, 4.0, -0.4], [6.5, 1.6, 1.5]]);
      lab(0, tank, '<b>water tank + pump</b>', { dy: 2.8, color: 'var(--blue)' });
      lab(0, pCloud, '<b>MQTT broker</b>', { dy: 1.0, color: 'var(--purple)' });
      const pProbeL = lab(0, probe, '', { dy: 1.0, color: 'var(--green)' });
      const pMosL = lab(0, mos, '<b>MOSFET switch</b>', { dy: 0.7, color: 'var(--red)' });
      lab(0, espP, '<b>ESP32</b>', { dy: 0.9, color: 'var(--teal)' });
      anim.push((dt, t) => {
        if (!P.visible) return;
        if (pS.pump) { pS.m = Math.min(68, pS.m + dt * 9); pS.level = Math.max(0.25, pS.level - dt * 0.02); }
        else if (pS.mode === 'dry') pS.m = Math.max(24, pS.m - dt * 4);
        const w = (pS.m - 20) / 50; soil.material.color.setRGB(0.78 - w * 0.43, 0.6 - w * 0.37, 0.36 - w * 0.23);
        leaves.forEach((l, i) => (l.rotation.z = (pS.m < 30 ? -0.35 : 0) + Math.sin(t * 1.5 + i) * 0.04));
        water.scale.y = pS.level * 2.2; water.position.y = pS.level * 1.1;
        wFlow.set(pS.pump); mosLed.set(pS.pump);
        drops.forEach((d, i) => { d.visible = pS.pump; if (!pS.pump) return; d.position.y -= dt * 2.5; if (d.position.y < 1.4) d.position.set(2.35 + (Math.random() - 0.5) * 0.3, 1.75 + i * 0.05, -0.35 + (Math.random() - 0.5) * 0.3); });
        pProbeL.set(`<b>soil ${Math.round(pS.m)}%</b><small>${pS.m < 30 ? 'too dry!' : 'happy plant'}</small>`);
      });

      /* ===== 2. solar weather station ===== */
      const Wg = G[1], wS = { awake: false, t: 21.4, hist: [20.1, 20.4, 20.9, 21.0, 21.3, 21.2] };
      ctx.cyl(0.12, 0.14, 4.6, C.gray, { parent: Wg, x: -2.4, y: 2.3, z: -0.6 });
      const shield = ctx.group({ parent: Wg, x: -2.4, y: 2.4, z: -0.05 });
      for (let i = 0; i < 6; i++) ctx.cyl(0.62 - i * 0.02, 0.7 - i * 0.02, 0.12, C.white, { parent: shield, y: i * 0.2 });
      const ane = ctx.group({ parent: Wg, x: -2.4, y: 4.75, z: -0.6 });
      ctx.cyl(0.05, 0.05, 0.4, C.dark, { parent: ane, y: -0.1 });
      for (let i = 0; i < 3; i++) { const a = i * Math.PI * 2 / 3; ctx.box(0.9, 0.05, 0.05, C.dark, { parent: ane, x: Math.cos(a) * 0.45, z: Math.sin(a) * 0.45, ry: -a, edges: false }); ctx.mesh(new THREE.SphereGeometry(0.2, 14, 8, 0, Math.PI), C.orange, { parent: ane, x: Math.cos(a) * 0.9, z: Math.sin(a) * 0.9, ry: -a, edges: false, mo: { side: THREE.DoubleSide } }); }
      const wPanel = ctx.group({ parent: Wg, x: -1.4, y: 3.7, z: -0.6, rz: -0.5 });
      ctx.box(1.6, 0.08, 1.1, C.pcbBlue, { parent: wPanel });
      const box = ctx.group({ parent: Wg, x: -2.4, y: 1.2, z: -0.15 });
      ctx.box(1.3, 1.0, 0.7, 0x9aa0b4, { parent: box, mo: { transparent: true, opacity: 0.45, depthWrite: false } });
      const wEsp = KIT.esp32(ctx, { parent: box, s: 0.2, rx: Math.PI / 2, z: 0.1 });
      const wLed = ctx.sphere(0.08, C.blue, { parent: box, x: 0.4, y: 0.3, z: 0.36, glow: true });
      const sun = ctx.sphere(0.8, C.yellow, { parent: Wg, x: -7, y: 6, z: -3.5, glow: true });
      const house = KIT.house(ctx, { parent: Wg, x: 3.6, z: -2.6, s: 0.8 });
      const router = KIT.router(ctx, { parent: Wg, x: 2.0, z: -0.6 });
      const mon = ctx.group({ parent: Wg, x: 5.6, z: 1.4, ry: -0.35 });
      ctx.box(0.3, 1.2, 0.3, C.dark, { parent: mon, y: 0.6 }); ctx.box(3.4, 2.2, 0.14, C.ink, { parent: mon, y: 2.2 });
      const dash = ctx.canvasPlane(3.2, 2.0, 480, 300, (g, W, H) => {
        g.fillStyle = '#10131f'; g.fillRect(0, 0, W, H); g.fillStyle = '#cfd5ff'; g.font = '600 24px JetBrains Mono, monospace'; g.fillText('garden/weather', 14, 32);
        g.fillStyle = '#ffc928'; g.font = '700 44px JetBrains Mono, monospace'; g.fillText(wS.t.toFixed(1) + '°C', 14, 86);
        g.fillStyle = '#7a81a8'; g.font = '500 18px JetBrains Mono, monospace'; g.fillText('58%  1013 hPa  12 km/h', 14, 116);
        const h = wS.hist, X = (i) => 20 + i * (W - 40) / 9, Y = (v) => H - 20 - (v - 19.5) * 50;
        g.strokeStyle = '#35e094'; g.lineWidth = 4; g.beginPath(); h.forEach((v, i) => (i ? g.lineTo(X(i), Y(v)) : g.moveTo(X(i), Y(v)))); g.stroke();
        g.fillStyle = '#35e094'; h.forEach((v, i) => { g.beginPath(); g.arc(X(i), Y(v), 6, 0, 7); g.fill(); });
      }, { parent: mon, y: 2.2, z: 0.075 });
      const wUp = ctx.curve([[-2.0, 1.3, 0.3], [0.2, 2.4, 0.2], [2.0, 0.8, -0.5]]), wOn = ctx.curve([[2.1, 0.8, -0.5], [4.2, 2.6, 0.6], [5.5, 2.3, 1.5]]);
      const zzz = lab(1, box, '<b>z z z</b><small>10 µA</small>', { dy: 0.9, color: 'var(--purple)', hidden: true });
      const wRead = lab(1, shield, '', { dy: 1.5, color: 'var(--blue)', hidden: true });
      lab(1, ane, '<b>anemometer</b>', { dy: 0.5, color: 'var(--orange)' });
      lab(1, router, '<b>home Wi-Fi</b>', { dy: 1.2, color: 'var(--ink)' });
      lab(1, mon, '<b>dashboard</b>', { dy: 3.6, color: 'var(--green)' });
      const photons = [0, 1, 2, 3].map((i) => ({ m: ctx.sphere(0.08, C.yellow, { parent: Wg, glow: true }), u: i / 4 }));
      anim.push((dt, t) => {
        if (!Wg.visible) return;
        ane.rotation.y -= dt * (wS.awake ? 6 : 3.5);
        wLed.visible = wS.awake && Math.sin(t * 10) > 0;
        photons.forEach((p) => { p.u = (p.u + dt * 0.6) % 1; p.m.position.lerpVectors(sun.position, wPanel.position, p.u); p.m.visible = wS.charge; });
      });

      /* ===== 3. smart doorbell ===== */
      const D = G[2], dS = { note: '', photo: false };
      ctx.box(9.6, 4.6, 0.3, 0xd98a5c, { parent: D, x: -0.6, y: 2.3, z: -1.8 });
      ctx.box(10, 0.35, 1.3, C.red, { parent: D, x: -0.6, y: 4.75, z: -1.5 });
      ctx.box(1.7, 3.1, 0.14, C.brown, { parent: D, x: -1.4, y: 1.55, z: -1.6 });
      ctx.sphere(0.09, C.gold, { parent: D, x: -0.8, y: 1.5, z: -1.48 });
      [[-4.2, 2.6], [2.6, 2.6]].forEach(([x, y]) => ctx.box(1.6, 1.3, 0.1, C.sky, { parent: D, x, y, z: -1.62 }));
      const bell = ctx.group({ parent: D, x: 0.35, y: 1.75, z: -1.6 });
      ctx.box(0.55, 1.0, 0.14, C.dark, { parent: bell });
      const btnRing = ctx.cyl(0.17, 0.17, 0.08, C.teal, { parent: bell, y: -0.2, z: 0.08, rx: Math.PI / 2, glow: true });
      ctx.cyl(0.11, 0.11, 0.1, C.silver, { parent: bell, y: 0.25, z: 0.08, rx: Math.PI / 2 });
      const flash = ctx.sphere(0.35, C.white, { parent: bell, y: 0.25, z: 0.2, glow: true, mo: { transparent: true, opacity: 0.9 } }); flash.visible = false;
      const visitor = ctx.group({ parent: D, x: 6.5, z: -0.85 });
      ctx.cyl(0.3, 0.36, 1.2, C.purple, { parent: visitor, y: 0.95 }); ctx.sphere(0.3, 0xf1c27d, { parent: visitor, y: 1.85 });
      const arm = ctx.group({ parent: visitor, y: 1.4, x: -0.25 }); ctx.box(0.14, 0.14, 0.8, C.purple, { parent: arm, z: -0.4 });
      const chime = ctx.group({ parent: D, x: -4.2, y: 1.2, z: -1.55 });
      ctx.cyl(0.42, 0.42, 0.2, C.white, { parent: chime, rx: Math.PI / 2 });
      const chRings = [0, 1, 2].map(() => ctx.torus(0.5, 0.03, C.orange, { parent: chime, glow: true }));
      const server = KIT.server(ctx, { parent: D, x: -6.2, z: 1.4, s: 0.65 });
      const dPhone = ctx.phone({ parent: D, x: 5.0, z: 3.0, ry: -0.35, s: 1.3, draw: (g, W, H) => {
        g.fillStyle = '#10131f'; g.fillRect(0, 0, W, H); g.fillStyle = '#cfd5ff'; g.font = '700 15px Patrick Hand'; g.fillText('Front door', 10, 22);
        if (dS.note) { g.fillStyle = '#2b3152'; g.fillRect(6, 34, W - 12, 46); g.fillStyle = '#ffc928'; g.font = '600 14px Patrick Hand'; g.fillText('🔔 ' + dS.note, 12, 62); }
        if (dS.photo) { g.fillStyle = '#9fd8ff'; g.fillRect(10, 92, W - 20, 120); g.fillStyle = '#7c4dff'; g.fillRect(44, 160, 40, 52); g.fillStyle = '#f1c27d'; g.beginPath(); g.arc(64, 142, 18, 0, 7); g.fill(); }
      } });
      const dUp = ctx.curve([[0.4, 1.8, -1.4], [-2.6, 3.4, 0.6], [-6.0, 1.5, 1.2]]);
      const dChime = ctx.curve([[-6.0, 1.5, 1.2], [-5.6, 2.2, -0.4], [-4.3, 1.3, -1.3]]);
      const dPh = ctx.curve([[-6.0, 1.6, 1.4], [-0.5, 4.2, 2.8], [4.9, 1.4, 3.0]]);
      lab(2, bell, '<b>ESP32-CAM doorbell</b>', { dy: 0.85, color: 'var(--orange)' });
      lab(2, chime, '<b>chime (indoors)</b>', { dy: 0.7, color: 'var(--orange)' });
      lab(2, server, '<b>home server</b><small>MQTT + Home Assistant</small>', { dy: 1.8, color: 'var(--purple)' });
      lab(2, dPhone, '<b>your phone</b>', { dy: 2.4, color: 'var(--blue)' });
      anim.push((dt, t) => {
        if (!D.visible) return;
        const gx = dS.walk ? 0.6 : 6.5, dx = gx - visitor.position.x; visitor.position.x += Math.sign(dx) * Math.min(Math.abs(dx), dt * 2.2);
        visitor.rotation.y = Math.abs(dx) > 0.05 ? Math.PI / 2 : 0;
        visitor.position.y = Math.abs(dx) > 0.05 ? Math.abs(Math.sin(t * 8)) * 0.08 : 0;
        arm.rotation.x += ((dS.press ? 0.2 : -1.3) - arm.rotation.x) * Math.min(1, dt * 8);
        btnRing.material.color.setHex(dS.press && Math.sin(t * 20) > 0 ? C.yellow : C.teal);
        chRings.forEach((r, i) => { r.visible = !!dS.ring; const p = (t * 1.2 + i / 3) % 1; r.scale.setScalar(1 + p * 2.5); r.material.opacity = 1 - p; r.material.transparent = true; });
        chime.rotation.z = dS.ring ? Math.sin(t * 30) * 0.08 : 0;
      });
      ctx.update((dt, t) => {
        for (let i = timers.length - 1; i >= 0; i--) if (t >= timers[i].at) { const x = timers.splice(i, 1)[0]; if (x.my === tok) x.fn(); }
        anim.forEach((f) => f(dt, t));
      });

      /* project switching + scripts */
      let cur = -1;
      const tools = ctx.tools(`<div class="pill-row" style="margin:0 0 8px">${proj.map((p, i) => `<button class="pill" type="button" data-p="${i}" style="--c:var(--${p.c})">${p.t}</button>`).join('')}</div>`);
      tools.addEventListener('click', (e) => { const b = e.target.closest('[data-p]'); if (b) ctx.goStep(+b.dataset.p * 3); });
      const setProject = (p) => {
        if (p !== cur) { cur = p; G.forEach((g, i) => (g.visible = i === p)); }
        LBL.forEach((ls, i) => ls.forEach((l) => l.show(i === p && l.base)));
        tools.querySelectorAll('[data-p]').forEach((b) => b.classList.toggle('on', +b.dataset.p === p));
      };
      const scene = (p, k) => {
        const my = ++tok; setProject(p); pool.forEach((l) => l.show(false));
        if (p === 0) {
          pS.pump = false; pS.mode = k === 0 ? 'dry' : '';
          if (k === 0) pS.m = 46;
          if (k === 1) { pS.m = Math.min(pS.m, 28); after(0.6, () => { pS.pump = true; after(3.2, () => (pS.pump = false), my); }, my); }
          if (k === 2) { pS.note = ''; pPhone.screen.redraw(); const go = () => { pk(pUp, C.pink, `home/plant/moisture ${Math.round(pS.m)}`, { done: () => pk(pDown, C.pink, 'push → phone', { done: () => { pS.note = pS.level < 0.5 ? 'Tank low — refill me!' : 'Watered ✓ ' + Math.round(pS.m) + '%'; pPhone.screen.redraw(); } }) }); after(4.2, go, my); }; go(); }
          pPhone.screen.redraw();
        }
        if (p === 1) {
          wS.awake = k < 2; wS.charge = k === 2; zzz.show(k === 2); wRead.show(k === 0);
          if (k === 0) wRead.set(`<b>${wS.t.toFixed(1)} °C · 58% · 1013 hPa</b><small>wind 12 km/h (counting cup spins)</small>`);
          if (k === 1) { const go = () => { wS.t = 21 + Math.random() * 1.2; pk(wUp, C.teal, 'Wi-Fi', { lc: 'var(--teal)', done: () => pk(wOn, C.pink, `garden/weather ${wS.t.toFixed(1)}°`, { done: () => { wS.hist.push(wS.t); if (wS.hist.length > 10) wS.hist.shift(); dash.redraw(); } }) }); after(4, go, my); }; go(); }
          dash.redraw();
        }
        if (p === 2) {
          dS.walk = true; dS.press = false; dS.ring = false; flash.visible = false;
          if (k === 0) { dS.note = ''; dS.photo = false; visitor.position.x = 6.5; after(3.2, () => { dS.press = true; after(1.5, () => (dS.press = false), my); }, my); }
          if (k === 1) { dS.press = true; dS.photo = false; dS.note = ''; after(0.4, () => pk(dUp, C.pink, 'home/door/bell: ring', { done: () => { dS.ring = true; dS.press = false; pk(dChime, C.orange, 'ding-dong!', { lc: 'var(--orange)', dur: 1.0 }); pk(dPh, C.blue, 'push alert', { lc: 'var(--blue)', done: () => { dS.note = 'Someone is at the door'; dPhone.screen.redraw(); } }); } }), my); }
          if (k === 2) { dS.note = 'Someone is at the door'; const go = () => { flash.visible = true; after(0.25, () => (flash.visible = false), my); pk(dUp, C.yellow, '📷 photo.jpg', { size: 0.24, lc: 'var(--yellow)', done: () => pk(dPh, C.yellow, '📷 photo.jpg', { size: 0.24, lc: 'var(--yellow)', done: () => { dS.photo = true; dPhone.screen.redraw(); } }) }); after(5, go, my); }; go(); }
          dPhone.screen.redraw();
        }
      };
      api = { go: (p) => ctx.goStep(p * 3) };
      const steps = [
        { t: 'Plant: measure the soil', chip: '🌱 Measure', d: 'Every minute the ESP32 reads the <b>capacitive probe</b>. As the soil dries, the number falls. Below <b>30%</b> the plant is thirsty.', on() { scene(0, 0); }, view: { target: [1.0, 1.4, 0.4], dist: 12, theta: 0.15, phi: 1.0 }, dur: 7 },
        { t: 'Plant: water for 3 seconds', chip: '🌱 Water', d: 'The ESP32 switches the <b>MOSFET</b>, which powers the <b>5 V pump</b> from its own supply. Water runs up the tube for 3 s; then it waits 30 minutes before checking again.', on() { scene(0, 1); }, view: { target: [-0.8, 1.6, 0.4], dist: 12, theta: 0.0, phi: 1.0 }, dur: 8 },
        { t: 'Plant: report to your phone', chip: '🌱 Report', d: 'Each reading is <b>published</b> to MQTT. The broker forwards it to your phone, which shows the moisture and warns you when the tank runs low.', on() { scene(0, 2); }, view: { target: [3.0, 2.0, 0.0], dist: 14, theta: -0.1, phi: 1.0 }, dur: 8.5 },
        { t: 'Weather: wake and read', chip: '⛅ Read', d: 'The ESP32 wakes from deep sleep, reads the <b>BME280</b> inside the louvered shield (shade + airflow = honest temperatures) and counts the <b>anemometer</b>’s spins for 5 seconds.', on() { scene(1, 0); }, view: { target: [-1.8, 2.6, 0], dist: 10, theta: 0.2, phi: 1.1 }, dur: 7.5 },
        { t: 'Weather: send it home', chip: '⛅ Send', d: 'It joins Wi-Fi, publishes one small JSON message and the <b>dashboard</b> adds a point to the chart. The whole wake-up takes about 3 seconds.', on() { scene(1, 1); }, view: { target: [1.6, 2.0, 0], dist: 14.5, theta: 0, phi: 1.0 }, dur: 8.5 },
        { t: 'Weather: sleep and recharge', chip: '⛅ Sleep', d: 'Back to <b>deep sleep</b> for 10 minutes at ~10 µA while the <b>solar panel</b> tops up the 18650 cell. Months of runtime, even through cloudy weeks.', on() { scene(1, 2); }, view: { target: [-2.6, 2.6, -0.5], dist: 11, theta: -0.4, phi: 1.05 }, dur: 7.5 },
        { t: 'Doorbell: ding!', chip: '🔔 Press', d: 'A visitor presses the button on the <b>ESP32-CAM</b>. The pin goes LOW; the code checks it isn’t a bounce or a second press within 3 s.', on() { scene(2, 0); }, view: { target: [0.8, 1.7, -0.6], dist: 9, theta: 0.8, phi: 1.12 }, dur: 6.5 },
        { t: 'Doorbell: one message, two listeners', chip: '🔔 Notify', d: 'The doorbell publishes <code>home/door/bell: ring</code>. The <b>chime</b> and your <b>phone</b> are both subscribed, so both react — that’s publish/subscribe.', on() { scene(2, 1); }, view: { target: [-0.6, 2.0, 0.6], dist: 16, theta: 0, phi: 1.05 }, dur: 8 },
        { t: 'Doorbell: who is it?', chip: '🔔 Photo', d: 'The camera grabs a <b>snapshot</b> (flash!) and uploads it to the home server, which sends it to your phone. Keeping photos on your own server is kinder to privacy.', on() { scene(2, 2); }, view: { target: [1.0, 2.0, 1.0], dist: 15, theta: -0.1, phi: 1.05 }, dur: 9 }
      ];
      [[tank, 1], [probe, 0], [mos, 1], [shield, 3], [ane, 3], [mon, 4], [bell, 6], [dPhone, 8], [chime, 7]].forEach(([o, k]) => ctx.onPick(o, () => ctx.goStep(k)));
      return { view: { target: [0.5, 1.8, 0], dist: 16, theta: 0, phi: 1.0 }, narrowK: 1.45, steps };
    }
  });
})();
