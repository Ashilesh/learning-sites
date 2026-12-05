/* Chapter 19: Advanced topics. Chapter 20: Roadmap, final quiz, glossary */
(function () {
  const adv = [
    ['green', 'Over-the-air (OTA) updates', 'The ESP32 keeps two app partitions (A and B). New firmware downloads into the idle one, is checked against your signature, then the board reboots into it. If the new version fails its health check, it rolls back to the old one.'],
    ['purple', 'TinyML / edge AI', 'Small neural networks run on microcontrollers: wake-word detection, gesture recognition, “this motor sounds wrong”. Tools: TensorFlow Lite for Microcontrollers (LiteRT), Edge Impulse; the ESP32-S3 has AI vector instructions.'],
    ['blue', 'RTOS and dual cores', 'FreeRTOS on the ESP32 runs tasks with priorities, queues and mutexes. Keep Wi-Fi on one core and time-critical sensing on the other.'],
    ['orange', 'Custom PCBs', 'Move from breadboard to your own board in KiCad: schematic → layout → Gerber files → factory. Using a pre-certified radio module saves a lot of certification work.'],
    ['teal', 'LoRaWAN networks', 'Devices → gateways → a network server (The Things Network, ChirpStack) → your app. Mind duty-cycle limits (e.g. 1% airtime in parts of EU868) and use adaptive data rate.'],
    ['pink', 'Matter + Thread', 'Matter devices on a Thread mesh reach the internet through a border router (often a smart speaker or hub) and can be controlled by several ecosystems at once.'],
    ['red', 'Fleet provisioning', 'Every device gets a unique identity and certificate at the factory, then claims itself in the cloud with zero manual steps. Remote config, health telemetry, decommissioning.'],
    ['yellow', 'Digital twins + analytics', 'Stream processing spots anomalies in real time; models of each machine predict failures before they happen (predictive maintenance).'],
    ['green', 'Industrial IoT', 'MQTT Sparkplug B adds state-aware payloads for factories; OPC UA models machines; Modbus still runs millions of PLCs.'],
    ['purple', 'Energy harvesting', 'Solar, vibration or heat can run ultra-low-power sensors forever. The ESP32’s ULP co-processor watches sensors while the main CPUs sleep.'],
    ['blue', 'Fail-safe design', 'Decide what happens on power or network loss: valves close, heaters switch off, doors fail safe. Watchdogs and brown-out detectors reset frozen or under-powered chips.'],
    ['orange', 'Privacy by design', 'Collect only what you need, process on the edge when you can, encrypt at rest, delete on schedule, and tell users what you store.']
  ];
  IOT.add({
    id: 'c19', n: 19, color: 'purple', level: 'Advanced', short: 'Advanced topics', title: 'Level up: advanced IoT',
    sub: 'OTA fleets, edge AI, RTOS, custom PCBs, LoRaWAN, Matter', tag: 'staged OTA rollout',
    html: `
${IOT.kid('Once you can build one smart thing, you can teach a whole team of them to work together, learn on their own — and even update their own brains while you sleep!')}
<div data-stage></div>
<div class="figure"><svg viewBox="0 0 860 220" role="img" aria-label="OTA with two partitions and rollback">
  <rect x="20" y="40" width="250" height="140" rx="16" fill="var(--card)" stroke="currentColor" stroke-width="3"/><text x="145" y="30" text-anchor="middle" font-size="19">ESP32 flash</text>
  <rect x="40" y="60" width="210" height="44" rx="10" fill="var(--green)" stroke="currentColor" stroke-width="2.5"/><text x="145" y="88" text-anchor="middle" font-size="18" fill="#10291c">app A · v1.4 (running)</text>
  <rect x="40" y="116" width="210" height="44" rx="10" fill="var(--paper2)" stroke="currentColor" stroke-width="2.5" stroke-dasharray="6 5"/><text x="145" y="144" text-anchor="middle" font-size="18">app B · empty</text>
  <path d="M300 138 H420" stroke="var(--purple)" stroke-width="4" marker-end="url(#ar19)"/><text x="360" y="126" text-anchor="middle" font-size="16">download v1.5</text>
  <rect x="430" y="100" width="160" height="76" rx="14" fill="var(--purple-s)" stroke="currentColor" stroke-width="3"/><text x="510" y="132" text-anchor="middle" font-size="17">check signature</text><text x="510" y="158" text-anchor="middle" font-size="17">reboot into B</text>
  <path d="M600 120 H700" stroke="var(--green)" stroke-width="4" marker-end="url(#ar19)"/><text x="650" y="110" text-anchor="middle" font-size="16">healthy ✓</text><text x="780" y="126" text-anchor="middle" font-size="18" fill="var(--green)">mark B valid</text>
  <path d="M600 160 C 680 200, 300 215, 160 186" fill="none" stroke="var(--red)" stroke-width="4" stroke-dasharray="8 6" marker-end="url(#ar19)"/><text x="470" y="212" text-anchor="middle" font-size="16" fill="var(--red)">crash or no check-in → roll back to A</text>
  <defs><marker id="ar19" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0 L10 5 L0 10z" fill="currentColor"/></marker></defs>
</svg></div>
<div class="grid">${adv.map(([c, t, d]) => `<div class="card" style="--c:var(--${c})"><h4>${t}</h4><p class="small">${d}</p></div>`).join('')}</div>
${IOT.quiz([
  { q: 'Why keep two app partitions for OTA?', o: ['So a failed update can fall back to the working one', 'To double the speed', 'To store photos'], a: 0, why: 'A/B updates mean a device is never left without working firmware.' },
  { q: 'You ship to 10,000 devices. How do you release v2.0?', o: ['Canary → small % → everyone, watching health metrics', 'Everyone at once on Friday night', 'Email users a .bin file'], a: 0, why: 'Staged rollouts catch problems while they still affect only a few devices.' }
])}`,
    scene(ctx) {
      const { C } = ctx;
      ctx.box(18, 0.2, 11, C.cream, { y: -0.1 });
      const srv = KIT.server(ctx, { x: 0, z: -4.2 });
      const lock = ctx.torus(0.35, 0.09, C.yellow, { x: 0, y: 3.2, z: -4.2, arc: Math.PI }); lock.visible = false;
      ctx.label(srv, '<b>OTA server</b><small>signed firmware</small>', { dy: 2.8, color: 'var(--green)' });
      const devs = [];
      for (let r = 0; r < 4; r++) for (let c = 0; c < 8; c++) {
        const x = -7 + c * 2, z = -0.6 + r * 1.8;
        const g = ctx.group({ x, z });
        ctx.box(1.1, 0.25, 0.7, C.pcbBlack, { parent: g, y: 0.12 });
        const badge = ctx.box(0.5, 0.35, 0.5, C.blue, { parent: g, y: 0.45, mo: { emissive: 0 } });
        devs.push({ g, badge, v: 1, x, z, cv: ctx.curve([[0, 2.2, -4.2], [(x) / 2, 3.6, (z - 4.2) / 2], [x, 0.7, z]]) });
      }
      const order = devs.map((d, i) => i).sort(() => Math.random() - 0.5);
      const verCol = (v) => (v === 1 ? C.blue : v === 2 ? C.green : C.red);
      const setV = (d, v) => { d.v = v; d.badge.material.color.setHex(verCol(v)); };
      const update = (idxs, onEach) => idxs.forEach((i, k) => setTimeout(() => ctx.send(devs[i].cv, { color: C.green, dur: 1.0, size: 0.12, onArrive: () => { setV(devs[i], 2); onEach && onEach(i); } }), k * 90));
      const lab = ctx.label([0, 4.4, 2], '', { cls: 'big', color: 'var(--purple)' });
      const reset = () => devs.forEach((d) => setV(d, 1));
      ctx.update((dt, t) => { devs.forEach((d) => (d.badge.rotation.y += dt * (d.v === 3 ? 6 : 0.6))); });
      return {
        view: { target: [0, 0.6, 0.8], dist: 19, theta: 0.0, phi: 0.85 },
        steps: [
          { t: 'A fleet on v1.4', chip: 'Fleet', d: '32 devices in the field, all running firmware v1.4 (blue badges).', on() { reset(); lock.visible = false; lab.set('fleet: all v1.4'); } },
          { t: 'Build and sign v1.5', chip: 'Sign', d: 'CI builds the firmware and signs it with a private key kept offline. Devices only accept images with a valid signature.', on() { lock.visible = true; lab.set('v1.5 signed'); } },
          { t: 'Canary: one device', chip: 'Canary', d: 'Send it to a single device first and watch its health (crashes, memory, reconnects) for a while.', on() { reset(); update([order[0]]); lab.set('canary 1/32'); } },
          { t: '25 %', chip: '25%', d: 'Healthy? Widen the rollout to a quarter of the fleet.', on() { reset(); update(order.slice(0, 8)); lab.set('rollout 8/32'); } },
          { t: 'Everyone', chip: '100%', d: 'Still healthy — finish the rollout. Green badges = v1.5.', on() { reset(); update(order); lab.set('rollout 32/32'); } },
          { t: 'Automatic rollback', chip: 'Rollback', d: 'One device fails its health check after the update (red). It automatically boots back into the old partition and reports the failure.', on() { reset(); update(order.slice(0, 8), (i) => { if (i === order[3]) { setV(devs[i], 3); setTimeout(() => setV(devs[i], 1), 1800); } }); lab.set('1 device rolled back'); }, dur: 7 }
        ]
      };
    }
  });

  /* ------------------------------------------------------------------ */
  const road = [
    ['Spark', 'Blink an LED, read a button, Ohm’s law, multimeter basics', 'pink'],
    ['Sense', 'Analog sensors, I²C sensors, an OLED screen, Serial Monitor', 'orange'],
    ['Connect', 'Wi-Fi, MQTT, a Node-RED or Grafana dashboard, phone alerts', 'yellow'],
    ['Survive', 'Batteries, deep sleep, enclosures, reconnect logic, watchdog', 'green'],
    ['Secure', 'TLS, unique credentials, OTA updates, separate network', 'blue'],
    ['Pro', 'Custom PCB, fleets, edge AI, LoRaWAN or Matter products', 'purple']
  ];
  const gloss = [
    ['ADC', 'Analog-to-digital converter: turns a voltage into a number.'], ['Actuator', 'A part that acts on the world: motor, relay, LED, pump.'],
    ['Baud rate', 'Bits per second on a UART line, e.g. 115200.'], ['BLE', 'Bluetooth Low Energy, short-range low-power radio.'],
    ['Breadboard', 'Plastic board with connected holes for building circuits without soldering.'], ['Broker', 'The MQTT server that routes messages between clients.'],
    ['Capacitor', 'Stores a small amount of charge; smooths power.'], ['CoAP', 'Lightweight web-like protocol over UDP for tiny devices.'],
    ['Current', 'Flow of electric charge, in amperes (A).'], ['Deep sleep', 'A mode where almost everything is off to save battery.'],
    ['DHCP', 'Hands out IP addresses on a network automatically.'], ['Diode', 'Lets current flow one way only.'],
    ['DNS', 'Translates names like example.com into IP addresses.'], ['Duty cycle', 'Percentage of time a PWM signal is ON.'],
    ['Edge computing', 'Processing data on or near the device instead of the cloud.'], ['ESP32', 'Popular microcontroller with built-in Wi-Fi and Bluetooth.'],
    ['Firmware', 'The program that runs on a microcontroller.'], ['Gateway', 'A box that bridges devices to the internet or another network.'],
    ['GND', 'Ground: the 0 V reference point of a circuit.'], ['GPIO', 'General-purpose input/output pin.'],
    ['I²C', 'Two-wire bus (SDA, SCL) where devices have addresses.'], ['Interrupt', 'Hardware “doorbell” that runs code instantly when a pin changes.'],
    ['IP address', 'A device’s address on a network.'], ['Last Will', 'Message the broker publishes if a client disappears.'],
    ['LDO', 'Low-dropout linear voltage regulator.'], ['LoRaWAN', 'Long-range, low-power wide-area network protocol.'],
    ['MAC address', 'Hardware identifier of a network interface.'], ['Matter', 'Smart-home standard that works across ecosystems.'],
    ['Microcontroller', 'A small computer on one chip that runs one program.'], ['MQTT', 'Lightweight publish/subscribe messaging protocol for IoT.'],
    ['Multimeter', 'Tool that measures voltage, current, resistance and continuity.'], ['NAT', 'Lets many home devices share one public IP.'],
    ['OTA', 'Over-the-air firmware update.'], ['Pull-up resistor', 'Holds an input HIGH until something pulls it LOW.'],
    ['PWM', 'Pulse-width modulation: fast switching to fake an in-between level.'], ['QoS', 'MQTT delivery guarantee level 0, 1 or 2.'],
    ['Relay', 'An electrically operated switch for bigger loads.'], ['Resistor', 'Limits current; measured in ohms.'],
    ['Retained message', 'Last value the broker keeps for a topic and gives to new subscribers.'], ['RSSI', 'Received signal strength, in dBm.'],
    ['Sensor', 'Measures something physical and turns it into a signal.'], ['SPI', 'Fast 4-wire bus: MOSI, MISO, SCK, CS.'],
    ['Strapping pin', 'A pin read at boot to choose how the chip starts.'], ['TCP', 'Reliable, ordered connection protocol.'],
    ['Telemetry', 'Data sent from devices to the cloud.'], ['TLS', 'Encryption that protects data in transit (the “S” in HTTPS).'],
    ['Topic', 'MQTT address like home/kitchen/temp.'], ['Transistor', 'An electronic switch or amplifier.'],
    ['UART', 'Serial link with TX and RX wires.'], ['UDP', 'Fast, connectionless protocol with no delivery guarantee.'],
    ['Voltage', 'Electrical push between two points, in volts.'], ['Watchdog', 'Timer that resets a frozen chip.']
  ];
  IOT.add({
    id: 'c20', n: 20, color: 'green', level: 'Everyone', short: 'Roadmap & glossary', title: 'Your roadmap, final quiz and glossary',
    sub: 'where to go from here — and every word in one place', tag: 'the learning path',
    html: `
${IOT.kid('You’ve read the whole sketchbook! Now the fun part: build things. Start tiny, finish it, show someone, then pick something a little harder. Every expert started with one blinking LED.')}
<div data-stage></div>
<div class="grid">${road.map(([t, d, c], i) => `<div class="card" style="--c:var(--${c})"><h4>Level ${i + 1}: ${t}</h4><p class="small">${d}</p></div>`).join('')}</div>
<h3>Numbers worth remembering</h3>
<div class="grid g4">
  ${[['3.3 V', 'ESP32 / Pi logic. Not 5 V tolerant!'], ['5 V', 'USB, Arduino Uno logic'], ['≈20 mA', 'max comfortable per pin'], ['220 Ω', 'LED resistor at 5 V'], ['10 kΩ', 'classic pull-up'], ['4.7 kΩ', 'typical I²C pull-up'], ['100 nF', 'decoupling cap per chip'], ['115200', 'common serial baud'], ['1883 / 8883', 'MQTT / MQTT + TLS'], ['0x76 · 0x3C', 'BME280 · SSD1306 OLED'], ['4095', 'ESP32 12-bit ADC max'], ['−67 dBm', 'good Wi-Fi signal']]
    .map(([n, d], i) => `<div class="sticky" style="--s:var(--${['pink', 'orange', 'yellow', 'green', 'teal', 'blue', 'purple'][i % 7]}-s)"><p class="readout" style="font-size:28px;margin:0;color:var(--ink)">${n}</p><p class="small" style="margin:0">${d}</p></div>`).join('')}
</div>
${IOT.quiz([
  { q: 'IoT in four words?', o: ['Sense, connect, decide, act', 'Buy, plug, hope, pray', 'Cloud, cloud, cloud, cloud'], a: 0, why: 'Every chapter was about one of these.' },
  { q: 'LED from a 3.3 V pin, LED drop 2 V, target 10 mA. Resistor?', o: ['≈130 Ω (use 150 Ω)', '≈3.3 kΩ', 'none'], a: 0, why: '(3.3 − 2) ÷ 0.010 = 130 Ω; round up to a standard value.' },
  { q: 'Analog reading on an ESP32 while Wi-Fi is on — which ADC?', o: ['ADC1 (GPIO 32–39)', 'ADC2', 'either'], a: 0, why: 'Wi-Fi uses ADC2.' },
  { q: 'Many sensors, two wires, addressed by number?', o: ['I²C', 'UART', 'PWM'], a: 0, why: 'SDA + SCL, each device has an address.' },
  { q: 'Subscribe to every temperature in every room of the home?', o: ['home/+/temp', 'home/temp/#', '#/temp'], a: 0, why: '+ matches one level (the room). # can only be last.' },
  { q: 'Best radio for a 5 km battery sensor sending a few bytes per hour?', o: ['LoRaWAN', 'Wi-Fi', 'Bluetooth Classic'], a: 0, why: 'Long range, low power, low data.' },
  { q: 'Most important security habit?', o: ['Unique strong credentials per device', 'Hiding the device behind a plant', 'Using port 1883 on the internet'], a: 0, why: 'Default passwords are how most IoT devices get taken over.' },
  { q: 'Sleep current on a battery device matters because…', o: ['the device spends almost all its time asleep', 'sleep uses Wi-Fi', 'it doesn’t matter'], a: 0, why: 'Average current is dominated by the 99% of time asleep.' }
], 'Final exam (8 questions)')}
<h3>Glossary</h3>
<input type="text" id="gq" placeholder="Search a word… e.g. MQTT, pull-up, NAT" style="width:100%;margin:6px 0 12px" aria-label="Search glossary">
<div class="kv" id="gl">${gloss.map(([t, d]) => `<dt>${t}</dt><dd>${d}</dd>`).join('')}</div>
<p class="small muted" id="gnone" style="display:none">No match — try a shorter word.</p>`,
    init(sec) {
      const q = sec.querySelector('#gq'), dts = [...sec.querySelectorAll('#gl dt')];
      q.addEventListener('input', () => {
        const v = q.value.trim().toLowerCase(); let n = 0;
        dts.forEach((dt) => { const dd = dt.nextElementSibling, on = !v || (dt.textContent + ' ' + dd.textContent).toLowerCase().includes(v); dt.style.display = dd.style.display = on ? '' : 'none'; if (on) n++; });
        sec.querySelector('#gnone').style.display = n ? 'none' : 'block';
      });
    },
    scene(ctx) {
      const { C } = ctx;
      const isl = KIT.island(ctx, 11);
      const pts = [[-8, 0.1, 5], [-5, 0.1, 6.5], [-2, 0.1, 4], [1, 0.1, 5.8], [4, 0.1, 3], [6.5, 0.1, 0], [4, 0.1, -3], [0, 0.1, -2.5], [-3.5, 0.1, -4.5], [-1, 0.1, -7], [3, 0.1, -7.5]];
      const path = ctx.curve(pts);
      const road3 = ctx.wire(path, C.yellow, { r: 0.28, seg: 200 });
      const stops = [0.02, 0.2, 0.38, 0.56, 0.74, 0.9];
      const cols = [C.pink, C.orange, C.yellow, C.green, C.blue, C.purple];
      stops.forEach((u, i) => {
        const p = path.getPointAt(u);
        ctx.cyl(0.06, 0.06, 2.2, C.dark, { x: p.x, y: 1.1, z: p.z });
        const f = ctx.box(0.9, 0.55, 0.05, cols[i], { x: p.x + 0.45, y: 1.9, z: p.z });
        ctx.label([p.x, 2.4, p.z], `<b>${i + 1}. ${road[i][0]}</b>`, { color: `var(--${road[i][2]})` });
      });
      const end = path.getPointAt(1);
      const trophy = ctx.group({ x: end.x, z: end.z });
      ctx.box(0.9, 0.4, 0.9, C.dark, { parent: trophy, y: 0.2 }); ctx.cyl(0.1, 0.16, 0.6, C.gold, { parent: trophy, y: 0.7 });
      ctx.mesh(new THREE.CylinderGeometry(0.6, 0.25, 0.8, 24, 1, true), C.gold, { parent: trophy, y: 1.4, mo: { side: THREE.DoubleSide, emissive: 0x332200 } });
      ctx.label(trophy, '<b>you, the IoT maker!</b>', { dy: 2.4, cls: 'big', color: 'var(--yellow)' });
      // Sparky the robot
      const bot = ctx.group();
      ctx.box(0.9, 0.7, 0.7, C.yellow, { parent: bot, y: 1.25 }); ctx.box(0.7, 0.4, 0.05, C.ink, { parent: bot, y: 1.3, z: 0.36 });
      [-0.16, 0.16].forEach((x) => ctx.sphere(0.07, C.green, { parent: bot, x, y: 1.32, z: 0.39, glow: true }));
      ctx.box(0.7, 0.6, 0.5, C.blue, { parent: bot, y: 0.6 }); ctx.cyl(0.03, 0.03, 0.35, C.ink, { parent: bot, y: 1.75 }); ctx.sphere(0.09, C.pink, { parent: bot, y: 1.95, glow: true });
      const legs = [-0.18, 0.18].map((x) => ctx.box(0.16, 0.35, 0.16, C.ink, { parent: bot, x, y: 0.18 }));
      let u = 0, goal = 0;
      ctx.update((dt, t) => {
        const prev = u; u += (goal - u) * Math.min(1, dt * 1.2);
        const p = path.getPointAt(Math.min(0.999, u)); bot.position.copy(p);
        const tg = path.getTangentAt(Math.min(0.999, u)); bot.rotation.y = Math.atan2(tg.x, tg.z);
        const walking = Math.abs(u - prev) > 0.0004;
        legs.forEach((l, i) => (l.position.y = 0.18 + (walking ? Math.max(0, Math.sin(t * 14 + i * Math.PI)) * 0.15 : 0)));
        trophy.rotation.y += dt * 0.8;
      });
      return {
        view: { target: [0, 0.5, 0], dist: 27, theta: 0.2, phi: 0.85 },
        steps: road.map(([t, d], i) => ({ t: `Level ${i + 1}: ${t}`, chip: t, d, on() { goal = stops[i]; }, view: i === 5 ? { target: [0, 0.5, 0], dist: 27 } : undefined })).concat([{ t: 'Finish line', chip: 'Trophy', d: 'Keep building, keep breaking things, keep learning. Welcome to the Internet of Things!', on() { goal = 0.999; }, dur: 7 }])
      };
    }
  });
})();
