/* Chapter 15: Cloud, data & dashboards. Chapter 16: Security */
(function () {
  IOT.add({
    id: 'c15', n: 15, color: 'blue', level: 'Intermediate → Advanced', short: 'Cloud & dashboards', title: 'Cloud, data and dashboards',
    sub: 'from a stream of numbers to charts, alerts and automations', tag: 'edge → fog → cloud',
    html: `
${IOT.kid('The cloud is a giant library of computers far away. Your devices send their diaries there. Librarian programs file every page by date, draw charts for you, and ring a bell when something looks wrong.')}
<div data-stage></div>
<div class="flow">
  <div class="box" style="--c:var(--teal)"><b>Ingest</b>broker / IoT hub receives</div><div class="arrow">→</div>
  <div class="box" style="--c:var(--orange)"><b>Process</b>rules, clean-up, AI</div><div class="arrow">→</div>
  <div class="box" style="--c:var(--purple)"><b>Store</b>time-series database</div><div class="arrow">→</div>
  <div class="box" style="--c:var(--blue)"><b>Visualise</b>dashboards, apps</div><div class="arrow">→</div>
  <div class="box" style="--c:var(--pink)"><b>Act</b>alerts, commands</div>
</div>
<div class="widget" style="--c:var(--blue)" id="dash"><h4>Mini live dashboard (simulated greenhouse)</h4>
  <div class="grid g4" style="margin:6px 0">
    <div class="center"><svg viewBox="0 0 160 100" style="width:100%;max-width:220px"><path d="M20 90 A60 60 0 0 1 140 90" fill="none" stroke="var(--paper2)" stroke-width="16" stroke-linecap="round"/><path id="gArc" d="M20 90 A60 60 0 0 1 140 90" fill="none" stroke="var(--green)" stroke-width="16" stroke-linecap="round" pathLength="100" stroke-dasharray="0 100"/><text id="gTxt" x="80" y="84" text-anchor="middle" font-size="26" font-family="Permanent Marker"></text></svg><div class="small">temperature</div></div>
    <div style="grid-column:span 2;min-width:0"><svg id="spark" viewBox="0 0 400 120" style="width:100%;height:120px"></svg><div class="small center">last 60 readings</div></div>
    <div><p class="readout" id="alertBox" style="font-size:24px">OK</p><p class="small" id="alertLog">no alerts</p></div>
  </div>
  <div class="ctl"><label for="thr">Alert above</label><input type="range" id="thr" min="20" max="40" step="0.5" value="30"><output id="thro"></output></div>
  <p class="small muted">Readings are generated in your browser to show how a dashboard behaves. Drag the threshold under the line and watch the rule fire.</p>
</div>
<h3>Things you store — and how</h3>
<div class="grid">
  <div class="card" style="--c:var(--purple)"><h4>Time-series database</h4><p class="small">Every row = time + device + value: <code>2026-12-05T10:15:00Z pot-7 moisture=26</code>. InfluxDB, TimescaleDB, QuestDB are built for millions of these.</p></div>
  <div class="card" style="--c:var(--orange)"><h4>Retention + downsampling</h4><p class="small">Keep raw data 30 days, hourly averages for years. Storage stays small, charts stay fast.</p></div>
  <div class="card" style="--c:var(--green)"><h4>Device registry</h4><p class="small">Who is each device, what firmware, which owner, last seen, its keys. Usually a normal SQL database.</p></div>
  <div class="card" style="--c:var(--pink)"><h4>Timestamps</h4><p class="small">Sync the clock with NTP and store <b>UTC</b>. Convert to local time only on screen.</p></div>
</div>
<h3>Device shadow / digital twin</h3>
<div class="two">
  <pre><code>{
  <span class="s">"reported"</span>: { <span class="s">"light"</span>: <span class="s">"off"</span>, <span class="s">"fw"</span>: <span class="s">"1.4.2"</span> },
  <span class="s">"desired"</span>:  { <span class="s">"light"</span>: <span class="s">"on"</span> },
  <span class="s">"delta"</span>:    { <span class="s">"light"</span>: <span class="s">"on"</span> }   <span class="c">// device applies this when it wakes</span>
}</code></pre>
  <p>The cloud keeps a copy of each device’s state. Apps change <b>desired</b>; the device reports what is <b>actually</b> true. If the device is asleep or offline, the difference waits until it reconnects. Grown up, this becomes a <b>digital twin</b>: a live model of a machine used for simulation and prediction.</p>
</div>
<h3>Pick a stack</h3>
<div class="grid">
  <div class="sticky" style="--s:var(--green-s)"><h4>Home lab (free)</h4>Raspberry Pi running Mosquitto + Node-RED + InfluxDB + Grafana. Or Home Assistant, which bundles most of it.</div>
  <div class="sticky" style="--s:var(--blue-s)"><h4>Open-source platform</h4>ThingsBoard or similar: devices, dashboards, rules and users in one package, self-hosted or managed.</div>
  <div class="sticky" style="--s:var(--purple-s)"><h4>Managed cloud</h4>AWS IoT Core, Azure IoT Hub and others: scale to millions with registries, shadows and fleet tools.</div>
  <div class="sticky" style="--s:var(--orange-s)"><h4>Avoid lock-in</h4>Google retired Cloud IoT Core in 2023 and its users had to migrate. Speak standard MQTT and keep your data export path.</div>
</div>
<div class="callout tip"><b>Send less, mean more.</b> Report on change (only if it moved more than 0.2 °C), batch several readings into one message, and let the edge compute averages. Your battery, your data plan and your cloud bill will all thank you.</div>
${IOT.quiz([
  { q: 'Which database type fits “temperature every 10 s from 5,000 devices”?', o: ['Time-series database', 'A spreadsheet', 'A text file per day'], a: 0, why: 'Built for timestamped data: fast writes, downsampling, time queries.' },
  { q: 'An app sets desired.light = on while the lamp is offline. What happens?', o: ['The delta waits and the lamp applies it when it reconnects', 'The command is lost forever', 'The cloud turns the lamp on directly'], a: 0, why: 'That is the point of a device shadow.' }
])}`,
    init(sec) {
      const data = []; let v = 26, alerts = 0, last = false;
      const thr = sec.querySelector('#thr');
      const tick = () => {
        v += (Math.random() - 0.48) * 0.9 + Math.sin(Date.now() / 9000) * 0.25; v = Math.max(18, Math.min(38, v));
        data.push(v); if (data.length > 60) data.shift();
        const T = +thr.value; sec.querySelector('#thro').textContent = T.toFixed(1) + ' °C';
        const pct = ((v - 15) / 30) * 100;
        const arc = sec.querySelector('#gArc'); arc.setAttribute('stroke-dasharray', `${pct} 100`); arc.setAttribute('stroke', v > T ? 'var(--red)' : v > T - 3 ? 'var(--orange)' : 'var(--green)');
        sec.querySelector('#gTxt').textContent = v.toFixed(1) + '°';
        const y = (x) => 110 - ((x - 15) / 30) * 100;
        const pts = data.map((d, i) => `${(i / 59) * 400},${y(d)}`).join(' ');
        sec.querySelector('#spark').innerHTML = `<path d="M0 ${y(T)} H400" stroke="var(--red)" stroke-dasharray="6 5" stroke-width="2"/><text x="396" y="${y(T) - 6}" text-anchor="end" font-size="14" fill="var(--red)">alert ${T}°</text><polyline points="${pts}" fill="none" stroke="var(--blue)" stroke-width="3"/>`;
        const hot = v > T;
        if (hot && !last) { alerts++; sec.querySelector('#alertLog').textContent = `${alerts} alert${alerts > 1 ? 's' : ''} sent · last at ${new Date().toLocaleTimeString()}`; }
        last = hot;
        const box = sec.querySelector('#alertBox'); box.textContent = hot ? 'TOO HOT!' : 'OK'; box.style.color = hot ? 'var(--red)' : 'var(--green)';
      };
      let id = null;
      new IntersectionObserver((e) => { if (e[0].isIntersecting) { if (!id) id = setInterval(tick, 800); } else { clearInterval(id); id = null; } }).observe(sec.querySelector('#dash'));
      for (let i = 0; i < 40; i++) tick();
    },
    scene(ctx) {
      const { C } = ctx;
      const ground = ctx.cyl(9, 9, 0.3, 0xbfe9c9, { y: -0.15, seg: 56 });
      ctx.onTheme((d) => ground.material.color.setHex(d ? 0x2d5a44 : 0xbfe9c9));
      const devs = [[-5, 3], [-2.5, 5], [1, 5.5], [4, 4.2], [6, 1.5], [-6.2, -0.5]].map(([x, z], i) => KIT.module(ctx, { x, z, pcb: [C.red, C.orange, C.green, C.teal, C.pink, C.purple][i], w: 1, d: 0.8, pins: 3, part: i % 2 ? 'dht' : 'chip' }));
      const fan = ctx.group({ x: 4, z: -4 }); ctx.cyl(0.08, 0.1, 1.4, C.dark, { parent: fan, y: 0.7 });
      const blades = ctx.group({ parent: fan, y: 1.5, z: 0.1 }); [0, 1, 2].forEach((i) => ctx.box(0.25, 1.0, 0.04, C.teal, { parent: blades, rz: (i * Math.PI * 2) / 3, y: 0 })); blades.children.forEach((b, i) => { b.position.set(Math.sin((i * Math.PI * 2) / 3) * 0.45, Math.cos((i * Math.PI * 2) / 3) * 0.45, 0); });
      // fog tier
      const fog = ctx.group({ y: 4.6 }); ctx.cyl(3, 3, 0.25, C.cream, { parent: fog, seg: 40 });
      const pi = KIT.rpi(ctx, { parent: fog, y: 0.15, s: 0.45 });
      ctx.label(fog, '<b>fog: gateway</b><small>filters + averages</small>', { dy: 1.6, color: 'var(--orange)' });
      // cloud tier
      const cl = ctx.group({ y: 10 });
      ctx.cloud({ parent: cl, s: 2.6, y: -0.6 });
      const srv = KIT.server(ctx, { parent: cl, x: -2.2, y: 0.4, s: 0.8 });
      const db = ctx.cyl(0.8, 0.8, 1.6, C.purple, { parent: cl, x: 0.2, y: 1.2 });
      const fill = ctx.cyl(0.82, 0.82, 0.1, C.pink, { parent: cl, x: 0.2, y: 0.5, edges: false });
      const scr = ctx.canvasPlane(3, 1.8, 300, 180, () => {}, { parent: cl, x: 3.0, y: 1.6, ry: -0.3 });
      ctx.box(3.2, 2.0, 0.1, C.ink, { parent: cl, x: 3.0, y: 1.6, z: -0.08, ry: -0.3 });
      ctx.label([0, 13.2, 0], '<b>cloud</b><small>ingest · store · show · act</small>', { cls: 'big', color: 'var(--blue)' });
      const L = { edge: ctx.label([0, 1.4, 5], '<b>edge: sensors</b><small>raw readings every second</small>', { color: 'var(--green)' }), db: ctx.label(db, '<b>time-series DB</b>', { dy: 1.2, color: 'var(--purple)' }), scr: ctx.label([3, 12.8, 0], '<b>dashboard</b>', { color: 'var(--blue)' }), fan: ctx.label(fan, '<b>actuator: fan</b>', { dy: 2.1, color: 'var(--teal)' }) };
      const upC = devs.map((d) => ctx.curve([[d.position.x, 0.6, d.position.z], [d.position.x * 0.5, 3, d.position.z * 0.5], [0, 4.9, 0]]));
      const toCloud = ctx.curve([[0, 5.2, 0], [-1.5, 7.5, 0.5], [-2.2, 10.6, 0]]);
      const toDb = ctx.curve([[-2.2, 11.2, 0], [-1, 12.2, 0], [0.2, 12.0, 0]]);
      const toScr = ctx.curve([[0.2, 12.0, 0], [1.8, 12.5, 0], [3.0, 11.8, 0]]);
      const down = ctx.curve([[-2.2, 10.2, 0], [2, 7, -3], [4, 1.6, -4]]);
      const pts = []; let mode = 0, acc = 0, acc2 = 0, stored = 0, fanOn = false;
      const draw = () => scr.redraw((g, W, H) => { g.fillStyle = '#0d1020'; g.fillRect(0, 0, W, H); g.strokeStyle = '#5b8cff'; g.lineWidth = 4; g.beginPath(); pts.forEach((p, i) => { const x = (i / 29) * (W - 20) + 10, y = H - 20 - p * (H - 50); i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.stroke(); g.fillStyle = '#fff'; g.font = 'bold 20px sans-serif'; g.fillText('greenhouse °C', 10, 24); if (fanOn) { g.fillStyle = '#ff5c93'; g.fillText('FAN ON', W - 100, 24); } });
      draw();
      ctx.update((dt, t) => {
        acc += dt; acc2 += dt;
        if (mode >= 1 && acc > 0.35) { acc = 0; ctx.send(upC[Math.floor(Math.random() * upC.length)], { color: C.green, dur: 0.9, size: 0.08, shape: 'ball' }); }
        if (mode >= 2 && acc2 > 1.6) {
          acc2 = 0;
          ctx.send(toCloud, { color: C.orange, dur: 1.1, size: 0.16, onArrive: () => {
            if (mode >= 3) ctx.send(toDb, { color: C.purple, dur: 0.7, onArrive: () => { stored = Math.min(1, stored + 0.08); fill.position.y = 0.5 + stored * 1.3;
              if (mode >= 4) ctx.send(toScr, { color: C.blue, dur: 0.6, onArrive: () => { pts.push(0.3 + Math.random() * 0.5 + (mode >= 5 ? 0.2 : 0)); if (pts.length > 30) pts.shift(); draw(); } }); } });
          } });
        }
        if (fanOn) blades.rotation.z += dt * 12;
      });
      const show = (k) => Object.entries(L).forEach(([n, l]) => l.show(k.includes(n)));
      return {
        view: { target: [0, 5.5, 0], dist: 25, theta: 0.3, phi: 1.2 },
        steps: [
          { t: 'Edge: sensors stream', chip: 'Edge', d: 'Six greenhouse sensors send small readings to a local gateway many times a minute (green dots).', on() { mode = 1; fanOn = false; show(['edge']); }, view: { target: [0, 2.5, 1], dist: 16 } },
          { t: 'Fog: the gateway summarises', chip: 'Fog', d: 'A Raspberry Pi gateway averages them and forwards one tidy message every few seconds (big orange cubes). Less traffic, still works if the internet drops.', on() { mode = 2; show(['edge']); }, view: { target: [0, 5, 0], dist: 18 } },
          { t: 'Cloud: store', chip: 'Store', d: 'The cloud ingests the message and writes it to a time-series database (it fills up).', on() { mode = 3; show(['db']); }, view: { target: [0, 10.5, 0], dist: 14 } },
          { t: 'Visualise', chip: 'Show', d: 'A dashboard queries the database and draws the chart live.', on() { mode = 4; show(['db', 'scr']); }, view: { target: [1.5, 11, 0], dist: 12 } },
          { t: 'Act: rule fires', chip: 'Act', d: 'Rule: <code>if avg &gt; 30 °C → fan ON</code>. A command flies all the way back down and the fan spins.', on() { mode = 5; show(['fan', 'scr']); ctx.send(down, { color: C.pink, dur: 1.6, onArrive: () => { fanOn = true; draw(); } }); }, view: { target: [0, 5.5, 0], dist: 25 }, dur: 7 }
        ]
      };
    }
  });

  /* ------------------------------------------------------------------ */
  const sec = [
    ['Unique, strong password per device (no defaults)', 20], ['Encrypt traffic with TLS (MQTT on 8883)', 20], ['Verify the server certificate (no setInsecure())', 10],
    ['IoT devices on their own network / VLAN', 10], ['No port forwarding to devices', 10], ['Signed over-the-air updates', 10],
    ['Secure boot + flash encryption', 10], ['Per-device topic permissions (ACLs)', 5], ['Debug UART / JTAG locked in production', 5]
  ];
  IOT.add({
    id: 'c16', n: 16, color: 'red', level: 'Advanced', short: 'Security', title: 'Security: lock every door',
    sub: 'why IoT gets hacked and the habits that stop it', tag: 'castle of defences',
    html: `
${IOT.kid('Smart devices need locks just like your front door. If a robot toy uses the password <code>1234</code>, a stranger can take control of it. So we use secret passwords, put messages inside a locked box (encryption), and keep the robot’s brain updated.')}
<div data-stage></div>
<div class="callout warn"><b>Real story: Mirai (2016).</b> Malware scanned the internet for cameras and routers that still used factory passwords like <code>admin/admin</code>. It took over hundreds of thousands of them and used them to flood websites with traffic — knocking big services offline for millions of people. Every one of those devices could have been saved by a unique password.</div>
<h3>How devices get hacked</h3>
<div class="grid g4">
  <div class="card" style="--c:var(--red)"><h4>Default passwords</h4><p class="small">Same login on every unit, printed in the manual.</p></div>
  <div class="card" style="--c:var(--orange)"><h4>Plain-text traffic</h4><p class="small">Anyone on the network can read or change unencrypted messages.</p></div>
  <div class="card" style="--c:var(--yellow)"><h4>Never updated</h4><p class="small">Known bugs stay open forever when there is no update path.</p></div>
  <div class="card" style="--c:var(--purple)"><h4>Open services</h4><p class="small">Telnet, debug web pages, UPnP port-forwarding left on.</p></div>
  <div class="card" style="--c:var(--pink)"><h4>Secrets in code</h4><p class="small">Wi-Fi and cloud keys pushed to a public GitHub repo.</p></div>
  <div class="card" style="--c:var(--blue)"><h4>Physical access</h4><p class="small">Reading flash over the serial port, or opening the case.</p></div>
  <div class="card" style="--c:var(--teal)"><h4>Weak cloud / app</h4><p class="small">An API that lets one user command another user’s device.</p></div>
  <div class="card" style="--c:var(--green)"><h4>Too much data</h4><p class="small">Collecting more personal data than needed — a privacy risk.</p></div>
</div>
<div class="widget" style="--c:var(--red)" id="secw"><h4>Harden your device</h4>
  <div class="two" style="align-items:start"><div>${sec.map(([t], i) => `<label style="display:flex;gap:10px;align-items:center;margin:6px 0;cursor:pointer"><input type="checkbox" data-i="${i}" style="width:22px;height:22px;flex:none"> <span>${t}</span></label>`).join('')}</div>
  <div class="center"><svg viewBox="0 0 200 230" style="width:180px"><path d="M100 10 L180 40 V110 C180 160 140 200 100 220 C60 200 20 160 20 110 V40Z" fill="var(--paper2)" stroke="currentColor" stroke-width="4"/><clipPath id="shc"><path d="M100 10 L180 40 V110 C180 160 140 200 100 220 C60 200 20 160 20 110 V40Z"/></clipPath><rect id="shFill" x="0" y="230" width="200" height="230" fill="var(--green)" clip-path="url(#shc)"/><text id="shTxt" x="100" y="128" text-anchor="middle" font-size="42" font-family="Permanent Marker">0</text></svg><p class="readout" id="shMsg" style="font-size:22px"></p></div></div>
</div>
<h3>Defence in depth: five layers</h3>
<div class="tbl scroll"><table class="stack"><thead><tr><th>Layer</th><th>Do this</th></tr></thead><tbody>
<tr><td><b>Device</b></td><td>Secure boot and flash encryption (ESP32 supports both), unique credentials per unit, disable debug ports, store secrets in encrypted storage, use a watchdog.</td></tr>
<tr><td><b>Communication</b></td><td>TLS 1.2+ everywhere, verify the server certificate (pin the root CA), ideally mutual TLS with a per-device client certificate.</td></tr>
<tr><td><b>Network</b></td><td>Separate IoT VLAN or guest Wi-Fi, firewall rules, no port forwarding; use a VPN or the cloud for remote access.</td></tr>
<tr><td><b>Cloud</b></td><td>Authentication per device, topic ACLs (a device may only publish to its own topics), rate limits, logs and anomaly alerts.</td></tr>
<tr><td><b>Lifecycle</b></td><td>Signed OTA updates with rollback, a way to report vulnerabilities, a published support period, and a factory reset that wipes keys on resale.</td></tr></tbody></table></div>
<div class="grid g2">
  <div class="card" style="--c:var(--purple)"><h4>OWASP IoT Top 10 (2018)</h4><ol class="small"><li>Weak, guessable or hard-coded passwords</li><li>Insecure network services</li><li>Insecure ecosystem interfaces (web, cloud, mobile)</li><li>Lack of secure update mechanism</li><li>Insecure or outdated components</li><li>Insufficient privacy protection</li><li>Insecure data transfer and storage</li><li>Lack of device management</li><li>Insecure default settings</li><li>Lack of physical hardening</li></ol></div>
  <div class="card" style="--c:var(--blue)"><h4>The law is catching up</h4><p class="small">The UK’s PSTI rules (from April 2024) ban universal default passwords on consumer connected products. The EU Cyber Resilience Act (in force since December 2024, main duties from 2027) requires security updates and vulnerability handling. The US has launched a voluntary “Cyber Trust Mark” label. Build secure by default and you are ready.</p></div>
</div>
${IOT.code('secrets.h — keep secrets out of your main code (and out of git)', `<span class="c">// add "secrets.h" to .gitignore — commit a secrets.example.h instead</span>
<span class="k">#pragma once</span>
<span class="k">#define</span> WIFI_SSID   <span class="s">"HomeWiFi"</span>
<span class="k">#define</span> WIFI_PASS   <span class="s">"change-me"</span>
<span class="k">#define</span> MQTT_USER   <span class="s">"pot-7"</span>          <span class="c">// one user per device</span>
<span class="k">#define</span> MQTT_PASS   <span class="s">"long-random-string"</span>
<span class="k">static const char</span> ROOT_CA[] = <span class="s">R"(-----BEGIN CERTIFICATE-----
...your broker's root certificate...
-----END CERTIFICATE-----)"</span>;
<span class="c">// in code: WiFiClientSecure net; net.setCACert(ROOT_CA); mqtt.setServer(host, 8883);</span>`)}
${IOT.quiz([
  { q: 'What single habit would have stopped Mirai?', o: ['Unique passwords per device', 'Faster Wi-Fi', 'Bigger batteries'], a: 0, why: 'Mirai only logged in with factory defaults.' },
  { q: 'Your sketch calls net.setInsecure() to make TLS “work”. What’s wrong?', o: ['It skips certificate checks, so a fake server is accepted', 'Nothing, it’s faster', 'It disables Wi-Fi'], a: 0, why: 'Encryption without verifying who you talk to invites man-in-the-middle attacks.' }
])}`,
    init(s) {
      const upd = () => {
        let sc = 0; s.querySelectorAll('#secw input:checked').forEach((c) => (sc += sec[+c.dataset.i][1]));
        s.querySelector('#shTxt').textContent = sc; s.querySelector('#shFill').setAttribute('y', 230 - sc * 2.3);
        s.querySelector('#shFill').setAttribute('fill', sc < 40 ? 'var(--red)' : sc < 80 ? 'var(--orange)' : 'var(--green)');
        s.querySelector('#shMsg').textContent = sc < 40 ? 'Easy target!' : sc < 80 ? 'Getting tough' : sc < 100 ? 'Hard to crack' : 'Fortress!';
      };
      s.querySelector('#secw').addEventListener('change', upd); upd();
    },
    scene(ctx) {
      const { C } = ctx;
      ctx.cyl(11, 11, 0.3, C.cream, { y: -0.15, seg: 60 });
      const vault = ctx.box(2.4, 1.6, 2.4, C.silver, { y: 0.8 }); vault.visible = false;
      const esp = KIT.esp32(ctx, { y: 0.1, s: 0.55 });
      const core = ctx.sphere(0.6, C.green, { y: 2.2, mo: { emissive: 0 } });
      ctx.label(core, '<b>your device</b>', { dy: 0.9, color: 'var(--green)' });
      const walls = [[3.2, C.yellow, 'passwords'], [5.2, C.blue, 'TLS encryption'], [7.2, C.orange, 'firewall + VLAN'], [9.0, C.purple, 'signed updates']].map(([r, col, n]) => {
        const w = ctx.mesh(new THREE.CylinderGeometry(r, r, 1.4, 64, 1, true), col, { y: 0.7, mo: { transparent: true, opacity: 0.38, side: THREE.DoubleSide, depthWrite: false }, edges: false });
        const ring = ctx.torus(r, 0.06, col, { y: 1.4, rx: Math.PI / 2, seg: 64 });
        const l = ctx.label([0, 1.8, r], `<b>${n}</b>`, { color: '#' + col.toString(16).padStart(6, '0') });
        w.visible = false;
        return { w, r, l, ring };
      });
      const attackers = Array.from({ length: 7 }, (_, i) => {
        const a = ctx.mesh(new THREE.OctahedronGeometry(0.4, 0), C.red, { mo: { emissive: 0x440000 } });
        a.userData = { ang: (i / 7) * Math.PI * 2, r: 11, speed: 1.5 + Math.random(), bounce: 0 };
        return a;
      });
      let level = 0;
      const hacked = ctx.label([0, 3.6, 0], '<b style="color:var(--red)">HACKED!</b>', { cls: 'big', color: 'var(--red)', hidden: true });
      ctx.update((dt, t) => {
        let breached = false;
        attackers.forEach((a) => {
          const u = a.userData;
          const wall = walls.slice(0, level).reduce((m, w) => (w.r > m ? w.r : m), 0);
          u.r -= u.speed * dt;
          const stop = level ? wall + 0.5 : 0.8;
          if (u.r < stop) { if (level) { u.r = 11; u.ang += 0.9; } else { breached = true; u.r = 0.8 + Math.random() * 0.4; } }
          a.position.set(Math.cos(u.ang + t * 0.2) * u.r, 1.1 + Math.sin(t * 3 + u.ang) * 0.2, Math.sin(u.ang + t * 0.2) * u.r);
          a.rotation.y += dt * 3;
        });
        core.material.color.setHex(level === 0 ? (Math.sin(t * 10) > 0 ? C.red : C.orange) : C.green);
        hacked.show(level === 0);
        walls.forEach((w, i) => { if (w.w.visible) w.w.material.opacity = 0.3 + 0.1 * Math.sin(t * 3 + i); });
      });
      const setLevel = (n) => { level = n; walls.forEach((w, i) => { const on = i < n; w.w.visible = on; if (w.ring) w.ring.visible = on; w.l.show(on); }); vault.visible = n >= 5; esp.visible = n < 5; attackers.forEach((a) => (a.userData.r = 11)); };
      setLevel(0);
      return {
        view: { target: [0, 1, 0], dist: 26, theta: 0.4, phi: 0.85 },
        steps: [
          { t: 'No protection', chip: 'Open', d: 'Default password, plain-text traffic, exposed ports. Attackers (red) walk straight in.', on() { setLevel(0); } },
          { t: 'Unique strong passwords', chip: 'Passwords', d: 'Every device gets its own long random credential. Mass-scanning bots bounce off the first wall.', on() { setLevel(1); } },
          { t: 'Encrypt with TLS', chip: 'TLS', d: 'Messages travel inside an encrypted tunnel, and the device checks the server’s certificate. Eavesdroppers only see noise.', on() { setLevel(2); } },
          { t: 'Separate network + firewall', chip: 'Network', d: 'Devices live on their own VLAN with no port forwarding. Even a compromised laptop can’t reach them.', on() { setLevel(3); } },
          { t: 'Signed updates', chip: 'OTA', d: 'Bugs get fixed over the air — and only firmware signed with your private key is accepted.', on() { setLevel(4); } },
          { t: 'Secure boot + flash encryption', chip: 'Vault', d: 'The chip only runs verified firmware and its flash is encrypted, so stealing the device doesn’t leak your keys. Defence in depth!', on() { setLevel(5); }, dur: 7 }
        ]
      };
    }
  });
})();
