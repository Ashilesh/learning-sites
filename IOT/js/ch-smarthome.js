/* Extra chapter: Smart-home platforms — Home Assistant, ESPHome, Node-RED, Zigbee/Thread, Matter */
(function () {
  const T = {
    motion: ['motion in the hallway', '  - trigger: state\n    entity_id: binary_sensor.hallway_motion\n    to: "on"'],
    sunset: ['the sun sets', '  - trigger: sun\n    event: sunset'],
    hot: ['the living room is above 28 °C', '  - trigger: numeric_state\n    entity_id: sensor.living_temperature\n    above: 28'],
    door: ['the front door opens', '  - trigger: state\n    entity_id: binary_sensor.front_door\n    to: "on"']
  };
  const K = {
    always: ['', ''],
    night: [' and it is night (22:00–06:00)', 'conditions:\n  - condition: time\n    after: "22:00:00"\n    before: "06:00:00"\n'],
    away: [' and nobody is home', 'conditions:\n  - condition: state\n    entity_id: person.me\n    state: "not_home"\n'],
    home: [' and someone is home', 'conditions:\n  - condition: state\n    entity_id: person.me\n    state: "home"\n']
  };
  const A = {
    light: ['turn on the hallway light', '  - action: light.turn_on\n    target:\n      entity_id: light.hallway'],
    fan: ['switch on the fan plug', '  - action: switch.turn_on\n    target:\n      entity_id: switch.fan_plug'],
    notify: ['send a message to my phone', '  - action: notify.mobile_app_my_phone\n    data:\n      message: "Heads up from home!"'],
    blinds: ['close the blinds', '  - action: cover.close_cover\n    target:\n      entity_id: cover.living_blinds']
  };
  const sel = (id, obj, v) => `<select id="${id}">${Object.keys(obj).map((k) => `<option value="${k}"${k === v ? ' selected' : ''}>${obj[k][0] || 'always'}</option>`).join('')}</select>`;
  IOT.add({
    id: 'c30', n: 15.5, color: 'teal', level: 'Intermediate', short: 'Smart-home platforms', title: 'Smart-home platforms: Home Assistant, ESPHome, Zigbee and Matter',
    sub: 'tie every gadget together, write rules like “when… then…”, and keep it working without the internet', tag: 'one hub, many gadgets',
    html: `
${IOT.kid('Imagine a house where the lamp speaks French, the fan speaks Japanese and the door sensor speaks Morse code. A <b>hub</b> is the friendly translator in the middle. It understands everyone <b>and</b> follows your house rules, like “when it gets dark, switch on the porch light”.')}
<div data-stage></div>
<h3>The popular building blocks</h3>
<div class="grid">
  <div class="card" style="--c:var(--teal)"><h4>Home Assistant</h4><p class="small">Free hub software for a Raspberry Pi or mini PC. Thousands of integrations, dashboards, automations — all running <b>at home</b>.</p></div>
  <div class="card" style="--c:var(--blue)"><h4>ESPHome</h4><p class="small">Describe your ESP32 in a short YAML file; ESPHome builds the firmware, flashes it and it appears in Home Assistant by itself. Almost no C++.</p></div>
  <div class="card" style="--c:var(--red)"><h4>Node-RED</h4><p class="small">Drag-and-drop flows: wire a “motion” box to a “light on” box. Great for logic that’s easier to draw than to write.</p></div>
  <div class="card" style="--c:var(--orange)"><h4>Zigbee</h4><p class="small">Low-power mesh radio used by cheap sensors and bulbs. A USB dongle on the hub talks to them (Zigbee2MQTT or ZHA).</p></div>
  <div class="card" style="--c:var(--purple)"><h4>Thread + Matter</h4><p class="small"><b>Thread</b> is a newer low-power mesh; <b>Matter</b> is a shared language so one gadget works with Apple, Google, Amazon and Home Assistant.</p></div>
  <div class="card" style="--c:var(--green)"><h4>Tasmota</h4><p class="small">Ready-made open firmware for many Wi-Fi plugs and switches. Flash it once and the device talks MQTT to your own broker.</p></div>
</div>
<h3>Write a house rule</h3>
<div class="two">
  <div class="widget" style="--c:var(--teal)"><h4>Automation builder</h4>
    <div class="ctl"><label for="haT">When</label>${sel('haT', T, 'motion')}</div>
    <div class="ctl"><label for="haC">Only if</label>${sel('haC', K, 'night')}</div>
    <div class="ctl"><label for="haA">Then</label>${sel('haA', A, 'light')}</div>
    <p class="small" id="haSay"></p>
  </div>
  <div>${IOT.code('automations.yaml — Home Assistant', '<span id="haYaml"></span>')}</div>
</div>
<h3>An ESP32 sensor in 20 lines of ESPHome</h3>
${IOT.code('living-room.yaml — ESPHome', `<span class="k">esphome:</span>
  name: living-room
<span class="k">esp32:</span>
  board: esp32dev
<span class="k">wifi:</span>
  ssid: !secret wifi_ssid
  password: !secret wifi_password
<span class="k">api:</span>                       <span class="c"># talks to Home Assistant</span>
<span class="k">ota:</span>
  - platform: esphome        <span class="c"># update it over Wi-Fi later</span>
<span class="k">sensor:</span>
  - platform: dht
    pin: GPIO4
    model: DHT22
    temperature:
      name: <span class="s">"Living temperature"</span>
    humidity:
      name: <span class="s">"Living humidity"</span>
    update_interval: 60s
<span class="k">switch:</span>
  - platform: gpio
    pin: GPIO26
    name: <span class="s">"Fan plug"</span>`)}
<h3>Cloud gadgets vs a local hub</h3>
<div class="tbl scroll"><table class="stack"><thead><tr><th></th><th>Each gadget’s own cloud app</th><th>Local hub (Home Assistant)</th></tr></thead><tbody>
  <tr><td data-l=""><b>Internet goes down</b></td><td data-l="Cloud">most rules stop</td><td data-l="Local">rules keep running at home</td></tr>
  <tr><td data-l=""><b>Speed</b></td><td data-l="Cloud">½–2 s (trip to a data centre)</td><td data-l="Local">~50–200 ms</td></tr>
  <tr><td data-l=""><b>Privacy</b></td><td data-l="Cloud">your data on their servers</td><td data-l="Local">stays in your house</td></tr>
  <tr><td data-l=""><b>Mixing brands</b></td><td data-l="Cloud">one app per brand</td><td data-l="Local">one app, one set of rules</td></tr>
  <tr><td data-l=""><b>Effort</b></td><td data-l="Cloud">scan and go</td><td data-l="Local">a weekend to set up, then fun</td></tr>
</tbody></table></div>
<div class="grid g4">
  <div class="sticky" style="--s:var(--purple-s)"><h4>Matter pairing</h4>Scan the QR code on the box; the device joins your “fabric” and can be shared with several apps.</div>
  <div class="sticky" style="--s:var(--teal-s, var(--blue-s))"><h4>Border router</h4>Thread devices need one (HomePod mini, Nest Hub, or a Thread dongle on Home Assistant) to reach Wi-Fi.</div>
  <div class="sticky" style="--s:var(--orange-s)"><h4>Mesh routers</h4>Mains-powered bulbs and plugs relay messages; battery sensors sleep and only talk to a parent.</div>
  <div class="sticky" style="--s:var(--green-s)"><h4>Naming</h4>Name things by place: <code>light.hallway</code>, <code>sensor.kitchen_temperature</code>. Future-you will be grateful.</div>
</div>
${IOT.quiz([
  { q: 'What does ESPHome do for you?', o: ['Builds and flashes ESP32 firmware from a YAML file and links it to Home Assistant', 'Sells smart plugs', 'Replaces your Wi-Fi router'], a: 0, why: 'You describe sensors and switches; ESPHome writes the code and handles updates.' },
  { q: 'The internet is down. Which automations still work?', o: ['The ones running on a local hub at home', 'Only cloud ones', 'None at all'], a: 0, why: 'Local rules only need your home network and the hub.' },
  { q: 'In a Zigbee or Thread mesh, who passes messages along?', o: ['Mains-powered devices like bulbs and plugs', 'Battery door sensors', 'Your phone'], a: 0, why: 'Always-on devices can afford to listen all the time; battery devices sleep to save power.' }
])}`,
    init(sec) {
      const q = (s) => sec.querySelector(s);
      const draw = () => {
        const t = T[q('#haT').value], c = K[q('#haC').value], a = A[q('#haA').value];
        q('#haSay').innerHTML = `In plain words: <b>when ${t[0]}${c[0]}, ${a[0]}.</b>`;
        const name = { motion: 'Hallway motion', sunset: 'Sunset', hot: 'Too hot', door: 'Front door' }[q('#haT').value];
        const y = `alias: ${name} → ${a[0]}\ntriggers:\n${t[1]}\n${c[1]}actions:\n${a[1]}\nmode: single`;
        q('#haYaml').innerHTML = IOT.esc(y).replace(/&quot;(.*?)&quot;/g, '<span class="s">&quot;$1&quot;</span>').replace(/^(\w+):/gm, '<span class="k">$1:</span>');
      };
      ['#haT', '#haC', '#haA'].forEach((s) => q(s).addEventListener('change', draw)); draw();
    },
    scene(ctx) {
      const { C, THREE } = ctx;
      const S = { apps: false, lamp: false, fan: false, note: '', walk: false, hot: false };
      /* the doll's house */
      ctx.box(13, 0.25, 8.6, C.wood, { y: -0.125 });
      const back = ctx.box(13, 4.2, 0.25, 0x6fa8e0, { y: 2.1, z: -4.3 });
      ctx.box(0.25, 4.2, 8.6, 0xe88aa8, { x: -6.5, y: 2.1 });
      ctx.box(2.2, 1.4, 0.1, C.sky, { x: 4.2, y: 2.6, z: -4.15 });
      ctx.box(0.14, 2.8, 1.4, C.brown, { x: -6.36, y: 1.4, z: 2.4 });
      /* hub */
      ctx.box(1.9, 0.9, 1.1, C.wood, { y: 0.45, z: -3.5 });
      const hub = KIT.rpi(ctx, { y: 0.92, z: -3.5, s: 0.3 });
      const dongle = ctx.box(0.5, 0.18, 0.18, C.orange, { x: 1.55, y: 1.1, z: -3.5 });
      const hubGlow = ctx.ring(1.0, C.teal, { y: 1.05, z: -3.5, op: 0.0 });
      /* devices */
      const motion = ctx.group({ x: -4.2, y: 3.2, z: -4.1 });
      ctx.box(0.5, 0.5, 0.2, C.white, { parent: motion });
      ctx.mesh(new THREE.SphereGeometry(0.22, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), C.white, { parent: motion, z: 0.1, rx: Math.PI / 2, edges: false });
      const motLed = ctx.sphere(0.05, C.red, { parent: motion, x: 0.15, y: -0.15, z: 0.12, glow: true });
      const lampG = ctx.group({ x: -2.8, z: 1.0 });
      ctx.cyl(0.45, 0.5, 0.12, C.dark, { parent: lampG, y: 0.06 }); ctx.cyl(0.05, 0.05, 2.3, C.dark, { parent: lampG, y: 1.2 });
      const lamp = KIT.bulb(ctx, { parent: lampG, y: 2.3, s: 1.3 });
      const lampHalo = ctx.sphere(0.9, C.yellow, { parent: lampG, y: 3.1, glow: true, mo: { transparent: true, opacity: 0.0, depthWrite: false } });
      const temp = ctx.group({ x: -6.3, y: 1.6, z: -2.8 });
      ctx.box(0.16, 0.9, 1.1, C.white, { parent: temp });
      const tS = { v: 24.5 };
      const tScr = ctx.canvasPlane(0.9, 0.65, 160, 116, (g, W, H) => { g.fillStyle = '#10131f'; g.fillRect(0, 0, W, H); g.fillStyle = tS.v > 28 ? '#ff6b3d' : '#35e094'; g.font = '700 40px JetBrains Mono, monospace'; g.textAlign = 'center'; g.fillText(tS.v.toFixed(1) + '°', W / 2, 70); g.font = '600 16px JetBrains Mono'; g.fillStyle = '#7a81a8'; g.fillText('ESPHome', W / 2, 100); }, { parent: temp, x: 0.09, ry: Math.PI / 2 });
      const plug = ctx.box(0.55, 0.65, 0.28, C.white, { x: 2.8, y: 0.6, z: -4.05 });
      const plugLed = ctx.sphere(0.05, C.green, { x: 2.8, y: 0.8, z: -3.9, glow: true });
      const fanG = ctx.group({ x: 4.2, z: 0.4 });
      ctx.cyl(0.5, 0.55, 0.12, C.dark, { parent: fanG, y: 0.06 }); ctx.cyl(0.06, 0.06, 1.8, C.dark, { parent: fanG, y: 0.95 });
      const head = ctx.group({ parent: fanG, y: 1.95 }); ctx.cyl(0.22, 0.22, 0.3, C.dark, { parent: head, rx: Math.PI / 2 });
      const blades = ctx.group({ parent: head, z: 0.2 });
      for (let i = 0; i < 3; i++) { const arm = ctx.group({ parent: blades, rz: i * Math.PI * 2 / 3 }); ctx.box(0.25, 0.9, 0.04, C.teal, { parent: arm, y: 0.45 }); }
      ctx.wire([[2.8, 0.3, -3.9], [3.4, 0.1, -2.0], [4.2, 0.1, 0.0]], C.ink, { r: 0.03 });
      const doorS = ctx.box(0.12, 0.35, 0.22, C.white, { x: -6.32, y: 2.6, z: 1.55 });
      const router = KIT.router(ctx, { x: 5.6, z: -3.4 });
      const kid = ctx.group({ x: -5.2, z: -2.0 });
      ctx.cyl(0.26, 0.32, 1.0, C.pink, { parent: kid, y: 0.75 }); ctx.sphere(0.26, 0xf1c27d, { parent: kid, y: 1.5 });
      const phone = ctx.phone({ x: 7.6, z: 2.4, ry: -0.5, s: 1.3, draw: (g, W, H) => {
        g.fillStyle = '#10131f'; g.fillRect(0, 0, W, H);
        if (S.apps) { ['Bulb app', 'Plug app', 'Sensor app'].forEach((a, i) => { g.fillStyle = ['#ff7a1a', '#2f6df6', '#19c37d'][i]; g.fillRect(14, 30 + i * 62, 46, 46); g.fillStyle = '#cfd5ff'; g.font = '600 13px Patrick Hand'; g.fillText(a, 66, 58 + i * 62); }); return; }
        g.fillStyle = '#0fb5c9'; g.fillRect(0, 0, W, 34); g.fillStyle = '#fff'; g.font = '700 15px Patrick Hand'; g.fillText('Home', 10, 23);
        [['Hallway light', S.lamp], ['Fan plug', S.fan], ['Living temp', tS.v.toFixed(1) + '°']].forEach(([n, v], i) => { g.fillStyle = '#1a1f33'; g.fillRect(6, 44 + i * 44, W - 12, 38); g.fillStyle = '#cfd5ff'; g.font = '600 12px Patrick Hand'; g.fillText(n, 12, 68 + i * 44); g.fillStyle = v === true ? '#35e094' : '#7a81a8'; g.fillText(v === true ? 'ON' : v === false ? 'off' : v, W - 40, 68 + i * 44); });
        if (S.note) { g.fillStyle = '#2b3152'; g.fillRect(6, 186, W - 12, 46); g.fillStyle = '#ffc928'; g.font = '600 12px Patrick Hand'; g.fillText(S.note, 10, 212); }
      } });
      /* Matter box with a QR code */
      const pkgG = ctx.group({ x: 1.6, z: 2.6 });
      ctx.box(0.9, 1.1, 0.6, C.white, { parent: pkgG, y: 0.55 });
      ctx.canvasPlane(0.6, 0.6, 96, 96, (g, W, H) => { g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); g.fillStyle = '#1f2335'; let s = 9; for (let y = 0; y < 12; y++) for (let x = 0; x < 12; x++) { s = (s * 7 + 3) % 17; if (s % 2 || (x < 3 && y < 3) || (x > 8 && y < 3) || (x < 3 && y > 8)) g.fillRect(x * 8, y * 8, 8, 8); } }, { parent: pkgG, y: 0.6, z: 0.31 });
      pkgG.visible = false;
      /* clouds for the "chaos" step */
      const clouds = [[-3.4, 'var(--orange)', 'bulb cloud'], [0.4, 'var(--blue)', 'plug cloud'], [4.0, 'var(--green)', 'sensor cloud']].map(([x, c, t]) => { const g = ctx.cloud({ x, y: 6.6, z: -3.0, s: 0.6 }); g.lab = ctx.label(g, `<b>${t}</b>`, { dy: 0.8, color: c, hidden: true }); return g; });
      const xMark = ctx.text('✕ internet down', { w: 3.2, h: 0.8, size: 46, color: '#e5383b', pw: 512, ph: 128 }); xMark.position.set(0.4, 6.2, -2.6); xMark.visible = false;
      /* paths */
      const cv = (pts) => ctx.curve(pts);
      const P = {
        motHub: cv([[-4.2, 3.0, -3.9], [-2.2, 2.9, -3.2], [-0.2, 1.3, -3.4]]), hubLamp: cv([[0.1, 1.3, -3.3], [-1.4, 3.4, -1.2], [-2.8, 3.0, 0.9]]),
        tmpHub: cv([[-6.1, 1.6, -2.8], [-3.0, 2.4, -3.3], [-0.3, 1.2, -3.4]]), hubPlug: cv([[0.4, 1.2, -3.4], [1.8, 1.7, -3.7], [2.8, 0.95, -3.9]]),
        motLamp: cv([[-4.2, 3.0, -3.9], [-3.8, 3.6, -1.6], [-2.9, 3.1, 0.8]]), lampHub: cv([[-2.7, 3.0, 0.8], [-1.4, 3.0, -1.6], [0.0, 1.3, -3.3]]),
        doorLamp: cv([[-6.2, 2.6, 1.5], [-4.6, 3.4, 1.4], [-3.0, 3.0, 1.0]]),
        hubPhone: cv([[0.4, 1.3, -3.3], [5.6, 1.2, -3.3], [7.4, 1.8, 2.3]]),
        up: [cv([[-4.2, 3.4, -4.0], [-3.8, 5.2, -3.6], [-3.4, 6.3, -3.0]]), cv([[2.8, 0.9, -4.0], [1.6, 4.0, -3.6], [0.4, 6.3, -3.0]]), cv([[-6.1, 2.0, -2.8], [-1.0, 5.8, -2.8], [4.0, 6.3, -3.0]])],
        cloudPhone: cv([[4.0, 6.2, -2.8], [7.2, 5.0, 0.0], [7.5, 2.0, 2.3]]),
        qr: cv([[7.3, 1.6, 2.2], [4.6, 2.2, 2.8], [1.8, 0.8, 2.9]])
      };
      const ghost = (c, col) => { const m = new THREE.Mesh(new THREE.TubeGeometry(c, 60, 0.035, 6), ctx.basic(col, { transparent: true, opacity: 0.4, depthWrite: false })); ctx.scene.add(m); m.visible = false; return m; };
      const links = [ghost(P.motHub, C.orange), ghost(P.hubLamp, C.purple), ghost(P.tmpHub, C.teal), ghost(P.hubPlug, C.teal)];
      const mesh = [ghost(P.motLamp, C.orange), ghost(P.lampHub, C.orange), ghost(P.doorLamp, C.orange)];
      /* labels */
      const NL = [
        ctx.label(hub, '<b>hub</b><small>Home Assistant on a Pi</small>', { dy: 1.6, color: 'var(--teal)' }),
        ctx.label(motion, '<b>motion</b><small>Zigbee</small>', { dy: 0.5, color: 'var(--orange)' }),
        ctx.label(lamp, '<b>lamp</b><small>Matter over Thread</small>', { dy: 0.9, color: 'var(--purple)' }),
        ctx.label(temp, '<b>temp sensor</b><small>ESPHome · Wi-Fi</small>', { dy: 0.7, color: 'var(--teal)' }),
        ctx.label(fanG, '<b>fan</b><small>on a smart plug</small>', { dy: 2.8, color: 'var(--blue)' }),
        ctx.label(doorS, '<b>door sensor</b>', { dy: 0.4, color: 'var(--orange)' })
      ];
      const rule = ctx.label([0, 2.7, -3.4], '', { color: 'var(--teal)', hidden: true });
      const pool = [0, 1, 2, 3, 4].map(() => ctx.label([0, 0, 0], '', { hidden: true }));
      let pi = 0;
      const pk = (c, col, text, o = {}) => { const L = pool[pi++ % pool.length]; const m = ctx.send(c, { color: col, dur: o.dur || 1.3, size: 0.15, onArrive: () => { L.show(false); o.done && o.done(); } }); L.target = m; L.el.style.setProperty('--lc', o.lc || 'var(--teal)'); L.set(`<b>${text}</b>`).show(!!text); };
      const timers = []; let tok = 0;
      const after = (s, fn, my) => timers.push({ at: ctx.t + s, fn, my });
      const setLamp = (on) => { S.lamp = on; lamp.set(on); lampHalo.material.opacity = on ? 0.22 : 0; phone.screen.redraw(); };
      const setFan = (on) => { S.fan = on; plugLed.material.color.setHex(on ? C.green : C.gray); phone.screen.redraw(); };
      ctx.update((dt, t) => {
        for (let i = timers.length - 1; i >= 0; i--) if (t >= timers[i].at) { const x = timers.splice(i, 1)[0]; if (x.my === tok) x.fn(); }
        blades.rotation.z -= dt * (S.fan ? 14 : 0);
        head.rotation.y = S.fan ? Math.sin(t * 0.6) * 0.5 : 0;
        if (S.walk) { kid.position.x = -5.2 + ((t * 0.9) % 4.5); kid.position.y = Math.abs(Math.sin(t * 8)) * 0.06; }
        hubGlow.material.opacity = 0.25 + Math.sin(t * 3) * 0.15;
        if (S.hot) { tS.v = Math.min(29.4, tS.v + dt * 0.8); } else tS.v = Math.max(24.5, tS.v - dt * 0.5);
        if (Math.floor(t * 4) !== S.tf) { S.tf = Math.floor(t * 4); tScr.redraw(); }
      });
      const reset = (o = {}) => {
        tok++; links.forEach((l) => (l.visible = !!o.links)); mesh.forEach((m) => (m.visible = !!o.mesh));
        clouds.forEach((c) => { c.visible = !!o.clouds || !!o.down; c.lab.show(!!o.clouds); });
        xMark.visible = !!o.down; pkgG.visible = !!o.matter; S.apps = !!o.clouds; S.walk = !!o.walk; S.hot = !!o.hot; S.note = '';
        rule.show(!!o.rule); if (o.rule) rule.set(o.rule);
        NL.forEach((l) => l.show(!o.clouds));
        setLamp(false); setFan(false); motLed.visible = false;
        return tok;
      };
      const motionRule = (my, viaMesh) => {
        const loop = () => {
          if (my !== tok) return;
          motLed.visible = true; after(0.4, () => (motLed.visible = false), my);
          const toLamp = () => pk(P.hubLamp, C.purple, 'light ON', { lc: 'var(--purple)', done: () => { setLamp(true); after(2.6, () => setLamp(false), my); } });
          if (viaMesh) pk(P.motLamp, C.orange, 'hop 1', { lc: 'var(--orange)', done: () => pk(P.lampHub, C.orange, 'hop 2 → hub', { lc: 'var(--orange)', done: toLamp }) });
          else pk(P.motHub, C.orange, 'motion!', { lc: 'var(--orange)', done: toLamp });
          after(5.5, loop, my);
        };
        after(1.2, loop, my);
      };
      [[motion, 2], [lamp, 2], [temp, 3], [fanG, 3], [hub, 1], [phone, 5]].forEach(([o, k]) => ctx.onPick(o, () => ctx.goStep(k)));
      return {
        view: { target: [0.4, 2.2, -0.6], dist: 17, theta: 0.15, phi: 1.02 }, narrowK: 1.4,
        steps: [
          { t: 'Gadget chaos', chip: 'No hub', d: 'Without a hub, every brand talks only to <b>its own cloud</b>, and you juggle one app per gadget. The lamp can’t even hear the motion sensor in the same room!', on() { const my = reset({ clouds: true }); const go = () => { if (my !== tok) return; P.up.forEach((c, i) => after(i * 0.4, () => pk(c, [C.orange, C.blue, C.green][i], '', {}), my)); pk(P.cloudPhone, C.gray, '', {}); after(2.6, go, my); }; go(); phone.screen.redraw(); }, view: { target: [0.6, 3.4, -1.0], dist: 18, theta: 0.1, phi: 1.1 }, dur: 7 },
          { t: 'One hub in the middle', chip: 'The hub', d: 'A <b>hub</b> (here Home Assistant on a Raspberry Pi) speaks <b>Zigbee</b> (orange), <b>Thread</b> (purple) and <b>Wi-Fi</b> (teal). Every gadget now reports to one place, inside your home.', on() { reset({ links: true }); phone.screen.redraw(); }, dur: 7 },
          { t: 'Rule: motion → light', chip: 'Motion → light', d: 'Your rule: <b>when</b> the hallway sensor sees motion <b>then</b> switch on the lamp. The sensor tells the hub, the hub tells the lamp — in about a tenth of a second.', on() { const my = reset({ links: true, walk: true, rule: '<b>when</b> motion <b>→</b> lamp on' }); motionRule(my, false); }, view: { target: [-2.8, 2.2, -1.6], dist: 11, theta: 0.25, phi: 1.05 }, dur: 9 },
          { t: 'ESPHome: too hot → fan', chip: 'Hot → fan', d: 'Your own ESP32 (made with <b>ESPHome</b>) reports the temperature. Above <b>28 °C</b> the hub switches the smart plug, and the fan starts spinning.', on() { const my = reset({ links: true, hot: true, rule: '<b>when</b> temp &gt; 28 °C <b>→</b> fan on' }); const go = () => { if (my !== tok) return; pk(P.tmpHub, C.teal, tS.v.toFixed(1) + ' °C', { done: () => { if (tS.v > 28 && !S.fan) pk(P.hubPlug, C.teal, 'plug ON', { done: () => setFan(true) }); } }); after(2.2, go, my); }; go(); }, view: { target: [-0.6, 2.0, -1.8], dist: 13, theta: 0.0, phi: 1.05 }, dur: 9 },
          { t: 'Mesh: hop, hop, hub', chip: 'Mesh', d: 'Zigbee and Thread form a <b>mesh</b>: a far-away sensor passes its message through a mains-powered neighbour (the lamp) to reach the hub. More plugs and bulbs = a stronger network.', on() { const my = reset({ mesh: true, walk: true, rule: 'messages hop through the lamp' }); motionRule(my, true); }, view: { target: [-3.2, 2.4, -1.4], dist: 11, theta: 0.35, phi: 1.05 }, dur: 9 },
          { t: 'Matter: one standard', chip: 'Matter', d: 'A new <b>Matter</b> gadget: scan the QR code on its box with your phone and it joins the home. The same device can then be used from Apple Home, Google Home, Alexa and Home Assistant together.', on() { const my = reset({ links: true, matter: true }); const go = () => { if (my !== tok) return; pk(P.qr, C.purple, 'scan QR → join', { lc: 'var(--purple)', done: () => { S.note = 'New device added ✓'; phone.screen.redraw(); } }); after(3.5, go, my); }; go(); }, view: { target: [3.4, 1.6, 1.4], dist: 11, theta: -0.15, phi: 1.05 }, dur: 8 },
          { t: 'Internet down? Still works', chip: 'Offline', d: 'The internet connection drops, but every rule lives on the <b>local hub</b>. Motion still switches the lamp instantly. Cloud-only gadgets would just sit there.', on() { const my = reset({ links: true, down: true, walk: true, rule: '<b>local</b> rules keep running' }); motionRule(my, false); }, view: { target: [0.0, 3.2, -1.6], dist: 17, theta: 0.1, phi: 1.08 }, dur: 9 }
        ]
      };
    }
  });
})();
