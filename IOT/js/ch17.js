/* Chapter 17: Design decisions and best practices */
(function () {
  const rows = [
    ['Power', 'USB phone charger', 'Battery + deep sleep + measured power budget, solar if outdoors'],
    ['Hardware', 'Dev board on a breadboard', 'Custom PCB (KiCad) with a certified radio module, test points, protection'],
    ['Connectivity', 'Home Wi-Fi, credentials in code', 'Provisioning by captive portal or BLE app; LoRa/cellular fallback'],
    ['Messaging', 'Local Mosquitto, QoS 0', 'Managed/clustered broker, TLS, ACLs, QoS 1 for commands, persistent sessions'],
    ['Data', 'Serial Monitor, a CSV file', 'Time-series DB with retention, backups, data contracts (versioned JSON)'],
    ['Updates', 'Re-flash over USB', 'Signed OTA, staged rollout (1% → 10% → 100%), automatic rollback'],
    ['Operations', 'Watch the LED', 'Heartbeats, remote logs, fleet dashboard, alerts when devices go quiet'],
    ['Security', 'Password in a secrets file', 'Per-device certificates, secure boot, flash encryption, pen-testing'],
    ['Enclosure', 'None / a jar', 'IP65+ rated box, thermal design, FCC/CE/UKCA certification']
  ];
  IOT.add({
    id: 'c17', n: 17, color: 'pink', level: 'Advanced', short: 'Design & best practices', title: 'Design decisions and best practices',
    sub: 'from weekend hack to product that survives the real world', tag: 'architecture that grows',
    html: `
${IOT.kid('Building a gadget is like building a treehouse. A small one with a ladder takes a weekend. A big one with rooms, a roof and a slide needs a plan, strong nails and safety rails. Good engineers <b>start small</b>, make it work, then make it strong.')}
<div data-stage></div>
<h3>Simple vs complex: the same decision at two sizes</h3>
<div class="tbl scroll"><table class="stack"><thead><tr><th>Decision</th><th>Simple (learning, one device)</th><th>Complex (product, a fleet)</th></tr></thead><tbody>
${rows.map(([a, b, c]) => `<tr><td><b>${a}</b></td><td>${b}</td><td>${c}</td></tr>`).join('')}</tbody></table></div>
<h3>Firmware habits</h3>
<div class="grid">
  <div class="card tape" style="--c:var(--green)"><h4>Never block</h4><p class="small">Use <code>millis()</code> timers and state machines instead of long <code>delay()</code>s, so the device keeps answering MQTT, buttons and the watchdog.</p></div>
  <div class="card tape" style="--c:var(--orange)"><h4>Expect failure</h4><p class="small">Wi-Fi drops, brokers restart, sensors return NaN. Reconnect with <b>exponential back-off + jitter</b>, check every reading, buffer data while offline.</p></div>
  <div class="card tape" style="--c:var(--blue)"><h4>Watchdog</h4><p class="small">A hardware timer that reboots the chip if your code freezes. Feed it in the main loop.</p></div>
  <div class="card tape" style="--c:var(--purple)"><h4>Config, not code</h4><p class="small">Keep settings in flash (ESP32 Preferences/NVS) and change them remotely. Give each device an ID from its MAC.</p></div>
  <div class="card tape" style="--c:var(--pink)"><h4>Memory care</h4><p class="small">On small chips prefer fixed <code>char</code> buffers over lots of <code>String</code> joins to avoid heap fragmentation after days of running.</p></div>
  <div class="card tape" style="--c:var(--teal)"><h4>Use the RTOS</h4><p class="small">ESP32 runs FreeRTOS: put networking and sensing in separate tasks, pass data through queues.</p></div>
</div>
<h3>Hardware habits</h3>
<div class="grid g2">
  <ul class="checklist card" style="--c:var(--green)">
    <li><b>100 nF capacitor</b> beside every chip’s power pin, plus 10–100 µF bulk near the board</li>
    <li><b>Flyback diode</b> across relay coils and motors</li>
    <li>Motors and LED strips on their <b>own supply</b> with a <b>shared GND</b></li>
    <li>Level shifting between 5 V and 3.3 V parts</li>
    <li>Pull-ups on I²C lines and on buttons</li>
  </ul>
  <ul class="checklist card" style="--c:var(--green)">
    <li>Short, twisted signal wires; long runs use RS-485 or similar</li>
    <li>A fuse or polyfuse and reverse-polarity protection on the input</li>
    <li>Strain relief so cables don’t tear off solder joints</li>
    <li>Test points for 3V3, GND, TX/RX on custom boards</li>
    <li>Leave the antenna area free of copper and metal</li>
  </ul>
</div>
<h3>Power budget: the battery-life maths</h3>
<div class="two">
  <div class="widget" style="--c:var(--pink)" id="batt"><h4>Battery-life calculator</h4>
    <div class="ctl"><label for="bCap">Battery</label><input type="range" id="bCap" min="200" max="6000" step="100" value="2500"><output id="bCapo"></output></div>
    <div class="ctl"><label for="bAct">Awake current</label><input type="range" id="bAct" min="10" max="250" step="5" value="120"><output id="bActo"></output></div>
    <div class="ctl"><label for="bOn">Awake time</label><input type="range" id="bOn" min="0.5" max="30" step="0.5" value="4"><output id="bOno"></output></div>
    <div class="ctl"><label for="bSl">Sleep current</label><input type="range" id="bSl" min="0" max="3" step="0.05" value="1"><output id="bSlo"></output></div>
    <div class="ctl"><label for="bInt">Wake every</label><input type="range" id="bInt" min="1" max="120" step="1" value="15"><output id="bInto"></output></div>
    <p><span class="readout" id="bOut"></span></p><p class="small" id="bAvg"></p>
  </div>
  <div><svg id="bSvg" viewBox="0 0 400 170" style="width:100%"></svg>
  <p class="small"><code>average = (I<sub>awake</sub>·t<sub>awake</sub> + I<sub>sleep</sub>·t<sub>sleep</sub>) ÷ period</code>, then <code>life ≈ 0.8 × capacity ÷ average</code> (20% margin for ageing, cold and self-discharge). Notice how the <b>sleep current</b> often matters more than the awake spike — a dev board’s USB chip and power LED can waste milliamps all night.</p></div>
</div>
${IOT.code('deep_sleep.ino — wake, measure, send, sleep (ESP32)', `<span class="k">#include</span> <span class="s">&lt;WiFi.h&gt;</span>
RTC_DATA_ATTR <span class="k">int</span> boots = <span class="n">0</span>;                 <span class="c">// survives deep sleep</span>
<span class="k">const uint64_t</span> SLEEP_US = <span class="n">15ULL</span> * <span class="n">60</span> * <span class="n">1000000</span>; <span class="c">// 15 minutes</span>

<span class="k">void</span> <span class="f">setup</span>() {
  boots++;
  <span class="k">float</span> t = <span class="f">readSensor</span>();                     <span class="c">// power the sensor only now</span>
  <span class="k">if</span> (<span class="f">connectWiFi</span>(<span class="n">8000</span>) &amp;&amp; <span class="f">connectMqtt</span>()) {   <span class="c">// give up after 8 s</span>
    <span class="f">publishReading</span>(t, boots);
  } <span class="k">else</span> {
    <span class="f">saveForLater</span>(t);                           <span class="c">// buffer in RTC memory / flash</span>
  }
  WiFi.<span class="f">disconnect</span>(<span class="k">true</span>);
  <span class="f">esp_sleep_enable_timer_wakeup</span>(SLEEP_US);
  <span class="f">esp_deep_sleep_start</span>();                      <span class="c">// ≈10 µA chip current</span>
}
<span class="k">void</span> <span class="f">loop</span>() {}                                  <span class="c">// never reached</span>`)}
<div class="grid">
  <div class="sticky" style="--s:var(--blue-s)"><h4>Test like you mean it</h4>Unit tests on logic, a simulator (Wokwi), a 72-hour soak test, unplug-the-router tests, low-battery (brownout) tests.</div>
  <div class="sticky" style="--s:var(--green-s)"><h4>Measure, don’t guess</h4>Measure real current with a multimeter or a USB power meter before promising battery life.</div>
  <div class="sticky" style="--s:var(--yellow-s)"><h4>Design for 10×</h4>Topic names, IDs and databases that still work when 10 devices become 10,000.</div>
  <div class="sticky" style="--s:var(--pink-s)"><h4>Plan the end</h4>How is a device reset, re-sold or retired? Wipe its keys and remove it from the registry.</div>
</div>
${IOT.quiz([
  { q: 'Your sensor sleeps at 1 mA instead of 10 µA. Battery life changes roughly…', o: ['Drops a lot — sleep current dominates', 'Barely changes', 'Gets longer'], a: 0, why: 'A device sleeps 99%+ of the time, so sleep current usually decides battery life.' },
  { q: 'Why add a diode across a relay coil?', o: ['To absorb the voltage spike when the coil switches off', 'To make it click louder', 'To save Wi-Fi power'], a: 0, why: 'A collapsing magnetic field creates a high-voltage spike that can kill transistors and reset the MCU.' }
])}`,
    init(sec) {
      const g = (id) => sec.querySelector(id);
      const upd = () => {
        const cap = +g('#bCap').value, ia = +g('#bAct').value, ta = +g('#bOn').value, is = +g('#bSl').value, T = +g('#bInt').value * 60;
        g('#bCapo').textContent = cap + ' mAh'; g('#bActo').textContent = ia + ' mA'; g('#bOno').textContent = ta + ' s';
        g('#bSlo').textContent = is < 0.1 ? Math.round(is * 1000) + ' µA' : is.toFixed(2) + ' mA'; g('#bInto').textContent = g('#bInt').value + ' min';
        const avg = (ia * ta + is * Math.max(0, T - ta)) / T, hours = (0.8 * cap) / avg, days = hours / 24;
        g('#bOut').innerHTML = days > 730 ? (days / 365).toFixed(1) + ' <small>years</small>' : days >= 2 ? Math.round(days) + ' <small>days</small>' : hours.toFixed(1) + ' <small>hours</small>';
        g('#bAvg').textContent = `average current ≈ ${avg < 1 ? Math.round(avg * 1000) + ' µA' : avg.toFixed(2) + ' mA'} · awake ${((ta / T) * 100).toFixed(2)}% of the time`;
        const y = (mA) => 150 - Math.min(130, (Math.log10(mA * 1000 + 1) / Math.log10(250001)) * 130);
        let d = `M0 ${y(is)}`; for (let i = 0; i < 4; i++) { const x = 30 + i * 100; d += ` L${x} ${y(is)} L${x} ${y(ia)} L${x + 14} ${y(ia)} L${x + 14} ${y(is)}`; } d += ` L400 ${y(is)}`;
        g('#bSvg').innerHTML = `<path d="M0 150 H400" stroke="currentColor" stroke-width="2"/><path d="${d}" fill="none" stroke="var(--pink)" stroke-width="3"/><text x="44" y="${y(ia) - 6}" font-size="14">awake ${ia} mA</text><text x="150" y="${y(is) - 8}" font-size="14">sleeping ${g('#bSlo').textContent}</text><text x="0" y="168" font-size="13" fill="var(--muted)">time → (log current scale)</text>`;
      };
      sec.querySelectorAll('#batt input').forEach((i) => i.addEventListener('input', upd)); upd();
    },
    scene(ctx) {
      const { C } = ctx;
      ctx.box(22, 0.2, 12, C.cream, { y: -0.1 });
      const nodes = [];
      const add = (lvl, g, name, color) => { const base = g.scale.x; g.scale.setScalar(0.001); g.visible = false; nodes.push({ lvl, g, base, l: ctx.label(g, `<b>${name}</b>`, { dy: 1.6, color: `var(--${color})`, hidden: true }) }); return g; };
      const sensor = add(0, KIT.esp32(ctx, { x: -8, z: 1, s: 0.6 }), 'ESP32 + sensor', 'blue');
      const phone = add(0, ctx.phone({ x: 8.5, z: 1 }), 'phone app', 'pink');
      const fleet = [];
      for (let i = 0; i < 8; i++) fleet.push(add(3, KIT.esp32(ctx, { x: -9.5 + (i % 4) * 1.6, z: -3.5 - Math.floor(i / 4) * 1.4, s: 0.32 }), i === 0 ? 'device fleet' : '', 'blue'));
      const gw = add(1, KIT.rpi(ctx, { x: -4, z: -1, s: 0.45 }), 'gateway', 'orange');
      const broker = add(1, ctx.group({ x: 0, y: 0 }), 'MQTT broker (TLS)', 'purple');
      ctx.mesh(new THREE.IcosahedronGeometry(0.9, 0), C.purple, { parent: broker, y: 1 });
      const db = add(2, ctx.group({ x: 3.5, z: -3 }), 'time-series DB', 'purple'); ctx.cyl(0.7, 0.7, 1.4, C.purple, { parent: db, y: 0.7 });
      const dash = add(2, ctx.group({ x: 4.5, z: 2.6 }), 'dashboards + alerts', 'blue'); ctx.box(2.2, 1.4, 0.1, C.ink, { parent: dash, y: 1.2 }); ctx.box(2, 1.2, 0.02, C.teal, { parent: dash, y: 1.2, z: 0.06, glow: true, edges: false });
      const ota = add(3, KIT.server(ctx, { x: -1, z: -5, s: 0.7 }), 'OTA update server', 'green');
      const mon = add(4, ctx.group({ x: 7.5, z: -4 }), 'monitoring + logs', 'teal'); ctx.box(1.8, 1.2, 0.1, C.ink, { parent: mon, y: 1 }); ctx.box(1.6, 1.0, 0.02, C.green, { parent: mon, y: 1, z: 0.06, glow: true, edges: false });
      const shield = add(4, ctx.group({ x: 0, y: 3.2 }), 'security everywhere', 'red'); ctx.torus(1.0, 0.18, C.red, { parent: shield, rx: 0 }); ctx.sphere(0.5, C.yellow, { parent: shield });
      const link = (a, b, lvl, col) => { const cv = ctx.curve([[a[0], 0.8, a[1]], [(a[0] + b[0]) / 2, 2.4, (a[1] + b[1]) / 2], [b[0], 0.8, b[1]]]); const w = ctx.wire(cv, C.gray, { r: 0.025 }); const f = ctx.flow(cv, { color: col, n: 3, speed: 0.4 }); w.visible = false; f.set(false); return { lvl, w, f }; };
      const links = [link([-8, 1], [8.5, 1], 0, C.blue)].concat([link([-8, 1], [-4, -1], 1, C.blue), link([-4, -1], [0, 0], 1, C.orange), link([0, 0], [8.5, 1], 1, C.purple), link([0, 0], [3.5, -3], 2, C.purple), link([3.5, -3], [4.5, 2.6], 2, C.blue), link([-7, -4], [-4, -1], 3, C.blue), link([-1, -5], [-7, -4.2], 3, C.green), link([0, 0], [7.5, -4], 4, C.teal)]);
      let level = -1;
      const setLevel = (n) => {
        level = n;
        nodes.forEach((nd) => { const on = nd.lvl <= n; if (on && !nd.g.visible) { nd.g.visible = true; ctx.ease(0.001, 1, 0.6, (v) => nd.g.scale.setScalar(v * (nd.base || 1))); } if (!on) { nd.g.visible = false; nd.g.scale.setScalar(0.001); } nd.l.show(on && nd.l.el.textContent.trim() !== ''); });
        links[0].w.visible = n === 0; links[0].f.set(n === 0);
        links.slice(1).forEach((k) => { k.w.visible = k.lvl <= n && n > 0; k.f.set(k.lvl <= n && n > 0); });
      };
      ctx.update((dt, t) => { shield.rotation.y += dt; });
      return {
        view: { target: [0, 0.8, -1], dist: 22, theta: 0.1, phi: 0.95 },
        steps: [
          { t: 'Weekend version', chip: 'Simple', d: 'One ESP32 talks straight to a phone app over Wi-Fi. Perfect for learning — and for proving the idea works.', on() { setLevel(0); } },
          { t: 'Add a broker and gateway', chip: 'Broker', d: 'Devices publish to an MQTT broker (with TLS); a gateway can bridge non-Wi-Fi sensors. Phones subscribe instead of talking to devices directly.', on() { setLevel(1); } },
          { t: 'Store and visualise', chip: 'Data', d: 'Save everything in a time-series database; dashboards and alert rules read from there.', on() { setLevel(2); } },
          { t: 'Grow to a fleet with OTA', chip: 'Fleet', d: 'Dozens or thousands of devices. Firmware updates roll out over the air in stages, with automatic rollback.', on() { setLevel(3); } },
          { t: 'Operate it safely', chip: 'Operate', d: 'Monitoring, logs, heartbeats and security in every layer turn a gadget into a product people can trust.', on() { setLevel(4); }, dur: 7 }
        ]
      };
    }
  });
})();
