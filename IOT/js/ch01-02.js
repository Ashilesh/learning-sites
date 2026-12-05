/* Chapter 1: What is IoT?  Chapter 2: How IoT works */
(function () {
  const ex = [
    ['pink', 'Smart home', 'Lights, locks, thermostats and doorbells you control from your phone.', 'senses motion, temperature, door open', 'turns on lights, locks doors',
      '<path d="M10 34 L40 10 L70 34 V70 H10Z" fill="var(--pink-s)" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/><rect x="32" y="46" width="16" height="24" fill="var(--yellow)" stroke="currentColor" stroke-width="3"/><path d="M56 22 q8 -8 16 0 M58 16 q12 -12 24 0" fill="none" stroke="var(--teal)" stroke-width="3" stroke-linecap="round"/>'],
    ['green', 'Smart farming', 'Soil sensors tell sprinklers exactly when and where to water.', 'soil moisture, rain, sunlight', 'opens water valves',
      '<path d="M8 66 H72" stroke="currentColor" stroke-width="3"/><path d="M40 66 V30" stroke="var(--green)" stroke-width="4"/><path d="M40 44 C 24 44 20 30 22 24 C 34 24 40 34 40 44 M40 36 C 52 36 58 24 58 18 C 46 18 40 28 40 36" fill="var(--green)" stroke="currentColor" stroke-width="2.5"/><path d="M14 20 l4 8 m6 -12 l2 9" stroke="var(--blue)" stroke-width="3" stroke-linecap="round"/>'],
    ['purple', 'Health wearables', 'Watches and patches that track heartbeat, steps, sleep and oxygen.', 'pulse, motion, temperature', 'warns you or your doctor',
      '<rect x="22" y="22" width="36" height="38" rx="8" fill="var(--purple-s)" stroke="currentColor" stroke-width="3"/><path d="M30 10 H50 V22 M30 72 H50 V60" fill="none" stroke="currentColor" stroke-width="3"/><path d="M26 42 H34 L38 32 L43 50 L47 40 H54" fill="none" stroke="var(--pink)" stroke-width="3" stroke-linejoin="round"/>'],
    ['blue', 'Smart cities', 'Streetlights, parking spots and bins that report how busy or full they are.', 'cars parked, light level, bin fill', 'guides drivers, dims lights',
      '<rect x="8" y="30" width="18" height="40" fill="var(--blue-s)" stroke="currentColor" stroke-width="3"/><rect x="30" y="16" width="20" height="54" fill="var(--blue-s)" stroke="currentColor" stroke-width="3"/><path d="M62 70 V30 H70" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="70" cy="34" r="5" fill="var(--yellow)" stroke="currentColor" stroke-width="2"/>'],
    ['orange', 'Factories (Industry 4.0)', 'Machines report vibration and heat so they get fixed before they break.', 'vibration, heat, speed', 'predicts repairs',
      '<circle cx="40" cy="40" r="16" fill="var(--orange-s)" stroke="currentColor" stroke-width="3"/><path d="M40 14 V22 M40 58 V66 M14 40 H22 M58 40 H66 M22 22 L28 28 M52 52 L58 58 M58 22 L52 28 M22 58 L28 52" stroke="currentColor" stroke-width="4" stroke-linecap="round"/><circle cx="40" cy="40" r="5" fill="currentColor"/>'],
    ['teal', 'Logistics', 'Parcels, trucks and cold-chain boxes that share location and temperature.', 'GPS, temperature, shock', 'alerts if vaccine gets warm',
      '<rect x="6" y="30" width="40" height="26" fill="var(--teal-s)" stroke="currentColor" stroke-width="3"/><path d="M46 38 H62 L72 48 V56 H46Z" fill="var(--teal-s)" stroke="currentColor" stroke-width="3"/><circle cx="18" cy="60" r="6" fill="var(--card)" stroke="currentColor" stroke-width="3"/><circle cx="60" cy="60" r="6" fill="var(--card)" stroke="currentColor" stroke-width="3"/>'],
    ['yellow', 'Energy', 'Smart meters and solar panels balance power use across the city.', 'power used and produced', 'shifts load, cuts bills',
      '<path d="M44 6 L20 44 H38 L32 74 L60 32 H42Z" fill="var(--yellow)" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/>'],
    ['red', 'Safety', 'Smoke, gas and water-leak detectors that call you even when you are away.', 'smoke, gas, water', 'sirens, shuts off valve',
      '<circle cx="40" cy="34" r="22" fill="var(--pink-s)" stroke="currentColor" stroke-width="3"/><path d="M40 22 V38" stroke="var(--red)" stroke-width="5" stroke-linecap="round"/><circle cx="40" cy="46" r="3" fill="var(--red)"/><path d="M24 64 q16 10 32 0" fill="none" stroke="currentColor" stroke-width="3"/>']
  ];
  const quizItems = [
    ['A light bulb you switch on from your phone app', 1, 'It has a radio + chip and talks over Wi-Fi.'],
    ['A normal toaster', 0, 'No sensor data goes anywhere and nothing connects to it.'],
    ['A fitness band that syncs your steps', 1, 'Sensor + Bluetooth + app + cloud. Classic IoT.'],
    ['A TV remote', 0, 'It uses infrared to one TV, no network, no data stored. Not IoT.'],
    ['A doorbell that shows video on your phone', 1, 'Camera + Wi-Fi + cloud + app.'],
    ['A pocket calculator', 0, 'It computes, but it never connects or shares.']
  ];

  IOT.add({
    id: 'c01', n: 1, color: 'pink', level: 'Beginner', short: 'What is IoT?', title: 'What is the Internet of Things?',
    sub: 'everyday things with senses, a tiny brain and a voice', tag: 'anatomy of a smart plant pot',
    html: `
${IOT.kid('Imagine your plant pot could <b>feel</b> that the soil is dry, <b>tell</b> your phone “I’m thirsty!”, and even <b>water itself</b>. Giving ordinary things little senses, a tiny brain and a way to talk — that is the <mark>Internet of Things</mark>.')}
<div data-stage></div>
<h3>The grown-up definition</h3>
<p>The <b>Internet of Things (IoT)</b> is the huge network of physical objects — lamps, cars, machines, watches, farms — that have <b>sensors</b> to measure the world, a small <b>computer</b> to think, and a <b>connection</b> to share data and receive commands over the internet, mostly <i>without a person typing anything</i>.</p>
<div class="figure"><svg viewBox="0 0 900 190" role="img" aria-label="Thing plus sensor plus brain plus connection plus cloud and app equals IoT" class="sk">
  <g font-size="22" text-anchor="middle">
  <g transform="translate(70,80)"><rect x="-55" y="-50" width="110" height="100" rx="18" fill="var(--pink-s)" stroke="currentColor" stroke-width="3"/><path d="M-22 25 h44 l-6 -34 h-32z" fill="var(--orange)" stroke="currentColor" stroke-width="3"/><circle cx="0" cy="-22" r="13" fill="var(--green)" stroke="currentColor" stroke-width="3"/><text y="80">thing</text></g>
  <text x="152" y="90" font-size="40">+</text>
  <g transform="translate(235,80)"><rect x="-55" y="-50" width="110" height="100" rx="18" fill="var(--green-s)" stroke="currentColor" stroke-width="3"/><path d="M-10 -30 v50 M10 -30 v50" stroke="currentColor" stroke-width="6" stroke-linecap="round"/><rect x="-22" y="-36" width="44" height="18" rx="4" fill="var(--red)" stroke="currentColor" stroke-width="3"/><text y="80">sensor</text></g>
  <text x="317" y="90" font-size="40">+</text>
  <g transform="translate(400,80)"><rect x="-55" y="-50" width="110" height="100" rx="18" fill="var(--blue-s)" stroke="currentColor" stroke-width="3"/><rect x="-24" y="-24" width="48" height="48" rx="6" fill="#24262f" stroke="currentColor" stroke-width="3"/><path d="M-30 -12 h6 M-30 0 h6 M-30 12 h6 M24 -12 h6 M24 0 h6 M24 12 h6" stroke="currentColor" stroke-width="3"/><text y="80">brain (chip)</text></g>
  <text x="482" y="90" font-size="40">+</text>
  <g transform="translate(565,80)"><rect x="-55" y="-50" width="110" height="100" rx="18" fill="var(--teal-s)" stroke="currentColor" stroke-width="3"/><path d="M-20 12 q20 -24 40 0 M-32 0 q32 -38 64 0 M-8 22 q8 -8 16 0" fill="none" stroke="var(--teal)" stroke-width="5" stroke-linecap="round"/><text y="80">connection</text></g>
  <text x="647" y="90" font-size="40">+</text>
  <g transform="translate(730,80)"><rect x="-55" y="-50" width="110" height="100" rx="18" fill="var(--purple-s)" stroke="currentColor" stroke-width="3"/><path d="M-26 14 a14 14 0 0 1 2 -27 a18 18 0 0 1 34 -4 a13 13 0 0 1 16 31z" fill="var(--card)" stroke="currentColor" stroke-width="3"/><text y="80">cloud + app</text></g>
  <text x="810" y="92" font-size="34">=</text><text x="862" y="92" font-size="30" fill="var(--pink)" font-family="Permanent Marker">IoT</text>
  </g></svg><figcaption>the IoT recipe — every smart device is made of these five ingredients</figcaption></div>
<h3>Where you already meet IoT</h3>
<div class="grid g4">${ex.map(([c, t, d, s, a, svg]) => `<div class="card" style="--c:var(--${c})"><svg class="ico" viewBox="0 0 80 80" style="color:var(--ink)">${svg}</svg><h4>${t}</h4><p class="small">${d}</p><p class="small"><b>feels:</b> ${s}<br><b>does:</b> ${a}</p></div>`).join('')}</div>
<h3>What can IoT achieve?</h3>
<div class="grid">
  <div class="sticky" style="--s:var(--green-s)"><h4>Save resources</h4>Water only dry patches, heat only rooms with people, switch off forgotten lights.</div>
  <div class="sticky" style="--s:var(--blue-s)"><h4>Keep people safe</h4>Smoke, gas or fall detectors raise the alarm in seconds, even when nobody is home.</div>
  <div class="sticky" style="--s:var(--pink-s)"><h4>Look after health</h4>Wearables notice an unusual heartbeat and nudge you to see a doctor.</div>
  <div class="sticky" style="--s:var(--orange-s)"><h4>Fix before it breaks</h4>Machines that “feel” extra vibration get repaired before the factory stops.</div>
  <div class="sticky" style="--s:var(--yellow-s)"><h4>Know where things are</h4>Track parcels, pets, bikes and buses live on a map.</div>
  <div class="sticky" style="--s:var(--purple-s)"><h4>Automate boring jobs</h4>Feed the fish, open the curtains at sunrise, reorder printer ink.</div>
</div>
<div class="widget" style="--c:var(--pink)" id="isIot"><h4>Game: is it IoT or not?</h4>
  <p class="small muted">Rule of thumb: it is IoT when a physical thing <b>senses or acts</b> and <b>shares data over a network</b>.</p>
  <p id="isQ" style="font-size:24px;margin:8px 0"></p>
  <div class="pill-row"><button class="btn pri" data-v="1">Yes, IoT!</button><button class="btn" data-v="0">Nope</button></div>
  <p id="isA" class="note" aria-live="polite" style="min-height:1.3em"></p>
</div>
<h3>A tiny history</h3>
<div class="scroll"><svg viewBox="0 0 920 170" style="min-width:680px;width:100%" role="img" aria-label="IoT timeline from 1982 to 2022">
  <path d="M20 90 C 200 70, 400 110, 600 85 S 860 95, 900 88" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>
  ${[[60, '1982', 'A Coke machine at Carnegie Mellon reports if drinks are cold — over a network', 'var(--pink)'], [240, '1999', 'Kevin Ashton coins the phrase “Internet of Things”', 'var(--orange)'], [420, '2005', 'Arduino makes microcontrollers easy for everyone', 'var(--teal)'], [600, '2014', 'The ESP8266 Wi-Fi chip costs only a few dollars', 'var(--blue)'], [790, '2022', 'Matter: one smart-home language for many brands', 'var(--purple)']]
    .map(([x, y, t, c], i) => `<circle cx="${x}" cy="${i % 2 ? 94 : 82}" r="11" fill="${c}" stroke="currentColor" stroke-width="3"/><text x="${x}" y="${i % 2 ? 140 : 50}" text-anchor="middle" font-family="Permanent Marker" font-size="22" fill="${c}">${y}</text>`).join('')}
</svg></div>
<div class="grid g4 small">${[['1982', 'Coke machine on a network'], ['1999', '“Internet of Things” is named'], ['2005', 'Arduino is born'], ['2014', 'ESP8266: Wi-Fi for a few dollars'], ['2022', 'Matter smart-home standard']].map(([y, t]) => `<div><b class="note" style="color:var(--c)">${y}</b> ${t}</div>`).join('')}</div>
<div class="callout info"><b>Big picture.</b> Industry estimates put the number of connected IoT devices at roughly <b>18–20 billion</b> in 2024–25 — more than two for every person on Earth.</div>
${IOT.quiz([
  { q: 'Which three abilities make a thing “smart”?', o: ['Feel, think, talk', 'Glow, beep, spin', 'Big, heavy, expensive'], a: 0, why: 'Sensors feel, a microcontroller thinks, and a radio or wire lets it talk.' },
  { q: 'What does a sensor do?', o: ['Measures something in the real world', 'Stores photos', 'Makes the device waterproof'], a: 0, why: 'Temperature, light, motion, sound… a sensor turns them into electrical signals.' }
])}`,
    init(sec) {
      let i = 0; const q = sec.querySelector('#isQ'), a = sec.querySelector('#isA');
      const show = () => { q.textContent = quizItems[i][0]; };
      show();
      sec.querySelector('#isIot').addEventListener('click', (e) => {
        const b = e.target.closest('[data-v]'); if (!b) return;
        const it = quizItems[i], ok = +b.dataset.v === it[1];
        a.textContent = (ok ? 'Correct! ' : 'Not quite. ') + it[2];
        a.style.color = ok ? 'var(--green)' : 'var(--red)';
        i = (i + 1) % quizItems.length; setTimeout(show, 900);
      });
    },
    scene(ctx) {
      const { C } = ctx;
      ctx.shadow(2.6, 2.6);
      const pot = ctx.group(), probe = ctx.group(), brain = ctx.group(), batt = ctx.group(), pump = ctx.group(), radio = ctx.group();
      ctx.cyl(1.5, 1.1, 2.0, C.orange, { parent: pot, y: 1.0 });
      const soil = ctx.cyl(1.42, 1.42, 0.12, C.brown, { parent: pot, y: 1.9 });
      ctx.cyl(0.08, 0.1, 1.4, C.green, { parent: pot, y: 2.6 });
      ctx.sphere(0.55, C.green, { parent: pot, y: 3.4, x: 0.3 }); ctx.sphere(0.45, 0x2fd48b, { parent: pot, y: 3.2, x: -0.4 });
      const fork = KIT.module(ctx, { parent: probe, pcb: C.red, w: 0.8, d: 0.6, pins: 3, part: 'chip', ry: 0 });
      [-0.18, 0.18].forEach((x) => ctx.box(0.12, 1.6, 0.04, C.gold, { parent: probe, x, y: -0.75 }));
      probe.position.set(0.7, 2.6, 0.4);
      const esp = KIT.esp32(ctx, { parent: brain, s: 0.45 }); brain.position.set(-0.6, 2.2, 1.6);
      ctx.box(1.0, 0.5, 0.55, C.blue, { parent: batt, y: 0.25 }); ctx.box(0.12, 0.2, 0.2, C.silver, { parent: batt, x: 0.56, y: 0.25 });
      const bt = ctx.text('3.7 V', { w: 0.7, h: 0.22, size: 34 }); bt.position.set(0, 0.25, 0.28); batt.add(bt);
      batt.position.set(-1.0, 0.0, 1.9);
      ctx.box(0.6, 0.6, 0.6, C.teal, { parent: pump, y: 0.3 }); const tube = ctx.wire([[0, 0.6, 0], [0, 1.6, 0], [0.4, 2.3, -0.4], [0.8, 2.3, -0.8]], C.sky, { r: 0.07, parent: pump });
      pump.position.set(1.8, 0, -0.6);
      const waves = ctx.antennaWaves({ parent: radio, color: C.teal }); radio.position.set(-1.6, 3.0, 1.6);
      const water = ctx.flow(tube.curve, { color: C.blue, n: 5, speed: 0.6, parent: pump, size: 0.06 }); water.set(false);
      const parts = [
        [probe, [0.7, 2.6, 0.4], [1.6, 4.4, 1.6]], [brain, [-0.6, 2.2, 1.6], [-2.6, 4.0, 2.4]],
        [batt, [-1.0, 0, 1.9], [-3.0, 0.4, 2.6]], [pump, [1.8, 0, -0.6], [3.4, 0, -0.8]], [radio, [-1.6, 3.0, 1.6], [-3.6, 5.4, 2.4]]
      ];
      let explode = 0, goal = 0;
      ctx.update((dt, t) => {
        explode += (goal - explode) * Math.min(1, dt * 3);
        parts.forEach(([g, a, b]) => g.position.set(a[0] + (b[0] - a[0]) * explode, a[1] + (b[1] - a[1]) * explode, a[2] + (b[2] - a[2]) * explode));
        esp.blueLed.set(Math.sin(t * 6) > 0);
        soil.material.color.setHex(water.on ? 0x5a3a26 : C.brown);
      });
      const L = {
        pot: ctx.label([0, 4.3, 0], '<b>the thing</b><small>a plain plant pot</small>', { cls: 'big', color: 'var(--orange)' }),
        probe: ctx.label(probe, '<b>sensor</b><small>feels soil wetness</small>', { dy: 0.7, color: 'var(--red)' }),
        brain: ctx.label(brain, '<b>brain: ESP32</b><small>decides what to do</small>', { dy: 0.6, color: 'var(--blue)' }),
        radio: ctx.label(radio, '<b>voice: Wi-Fi radio</b><small>talks to the internet</small>', { dy: 0.9, color: 'var(--teal)' }),
        batt: ctx.label(batt, '<b>power: battery</b><small>energy for everything</small>', { dy: 0.8, color: 'var(--purple)' }),
        pump: ctx.label(pump, '<b>actuator: pump</b><small>does the job</small>', { dy: 1.1, color: 'var(--green)' })
      };
      const only = (k) => Object.entries(L).forEach(([n, l]) => l.show(k.includes(n)));
      return {
        view: { target: [0, 2, 0.4], dist: 13, theta: 0.55, phi: 1.1 },
        steps: [
          { t: 'Start with an ordinary thing', chip: 'Thing', d: 'A plant pot. On its own it cannot feel, think or talk. Let’s open it up and add the IoT parts…', on() { goal = 0; water.set(false); only(['pot']); } },
          { t: 'Explode it!', chip: 'Parts', d: 'Every smart device is built from the same five parts. Spin the model to see each one.', on() { goal = 1; only(['probe', 'brain', 'radio', 'batt', 'pump']); }, view: { dist: 15 } },
          { t: 'Sensor = senses', chip: 'Sensor', d: 'The two gold prongs measure how well electricity flows through the soil. Wet soil conducts better than dry soil.', on() { goal = 1; only(['probe']); }, view: { target: [1.6, 4, 1.6], dist: 8 } },
          { t: 'Microcontroller = brain', chip: 'Brain', d: 'The ESP32 reads the sensor many times a second and follows a simple program: <code>if soil &lt; 30% → water</code>.', on() { only(['brain']); }, view: { target: [-2.6, 4, 2.4], dist: 7 } },
          { t: 'Radio = voice', chip: 'Talk', d: 'The ESP32 has Wi-Fi built in, so it can send “moisture: 26%” to an app and listen for commands.', on() { only(['radio']); }, view: { target: [-3.4, 5, 2.4], dist: 7 } },
          { t: 'Battery = energy', chip: 'Power', d: 'A 3.7 V lithium cell powers it. Sleeping between readings makes it last for months.', on() { only(['batt']); }, view: { target: [-3, 0.6, 2.6], dist: 7 } },
          { t: 'Actuator = hands', chip: 'Act', d: 'Actuators change the world: motors, pumps, lights, speakers. Here the pump waters the plant. Back together — a smart pot!', on() { goal = 0; water.set(true); only(['pump', 'pot']); }, view: { dist: 13 }, dur: 7 }
        ]
      };
    }
  });

  /* ------------------------------------------------------------------ */
  IOT.add({
    id: 'c02', n: 2, color: 'orange', level: 'Beginner', short: 'How IoT works', title: 'How IoT works, step by step',
    sub: 'follow one reading from a sensor to your phone', tag: 'the data pipeline',
    html: `
${IOT.kid('It’s like a relay race! The sensor passes a note to the chip, the chip passes it to the Wi-Fi router, the router throws it across the internet to the cloud, and the cloud passes an answer back.')}
<div class="flow">
  <div class="box" style="--c:var(--green)"><b>1. Sense</b>sensors measure</div><div class="arrow">→</div>
  <div class="box" style="--c:var(--blue)"><b>2. Process</b>chip turns it into numbers</div><div class="arrow">→</div>
  <div class="box" style="--c:var(--teal)"><b>3. Connect</b>radio sends data</div><div class="arrow">→</div>
  <div class="box" style="--c:var(--purple)"><b>4. Store &amp; decide</b>cloud saves, applies rules</div><div class="arrow">→</div>
  <div class="box" style="--c:var(--pink)"><b>5. Act &amp; show</b>apps, alerts, motors</div>
</div>
<div data-stage></div>
<h3>Watch the data change shape</h3>
<p>The same fact — <i>“the soil is fairly dry”</i> — is written in a different “language” at every stop of the journey:</p>
<div class="tbl scroll"><table class="stack"><thead><tr><th>Stop</th><th>What the data looks like</th><th>Why</th></tr></thead><tbody>
<tr><td>Sensor</td><td><code>1.21 V</code> on a wire</td><td>Sensors output a voltage that rises and falls with what they measure.</td></tr>
<tr><td>ADC in the chip</td><td><code>1502</code> (0 – 4095)</td><td>The chip’s analog-to-digital converter turns voltage into a whole number.</td></tr>
<tr><td>Your firmware</td><td><code>moisture = 26 %</code></td><td>Your code converts the raw number into a human unit (calibration).</td></tr>
<tr><td>Message</td><td><code>{"id":"pot-7","moisture":26}</code></td><td>Packed as JSON text so any computer can read it.</td></tr>
<tr><td>Network</td><td>MQTT packet inside TCP/IP inside Wi-Fi radio frames</td><td>Wrapped in “envelopes” so it reaches the right server (see <a data-ch="c12"></a>).</td></tr>
<tr><td>Cloud</td><td>a row in a time-series database</td><td>Saved with a timestamp so you can draw charts and spot trends.</td></tr>
<tr><td>Phone</td><td>a gauge, a chart, a push notification</td><td>Turned back into something a human understands at a glance.</td></tr>
</tbody></table></div>
<h3>Uplink and downlink</h3>
<div class="grid g2">
  <div class="card" style="--c:var(--green)"><h4>Telemetry (uplink)</h4><p>Data flowing <b>up</b> from devices: temperatures, positions, battery levels. Usually small and frequent.</p></div>
  <div class="card" style="--c:var(--pink)"><h4>Commands (downlink)</h4><p>Instructions flowing <b>down</b> to devices: “pump on for 5 s”, “update firmware”, “change reporting interval”.</p></div>
</div>
<h3>The four layers architects talk about</h3>
<div class="figure"><svg viewBox="0 0 900 300" role="img" aria-label="Four-layer IoT architecture">
${[['Application layer', 'apps, dashboards, alerts, AI', 'var(--pink)', 'var(--pink-s)'], ['Processing layer', 'cloud / edge servers, databases, rules', 'var(--purple)', 'var(--purple-s)'], ['Network layer', 'Wi-Fi, Bluetooth, LoRa, cellular, internet', 'var(--teal)', 'var(--teal-s)'], ['Perception (device) layer', 'sensors, actuators, microcontrollers', 'var(--green)', 'var(--green-s)']]
  .map(([t, d, c, s], i) => `<g transform="translate(${30 + i * 18},${14 + i * 70})"><rect width="${840 - i * 36}" height="58" rx="14" fill="${s}" stroke="currentColor" stroke-width="3"/><rect width="16" height="58" rx="6" fill="${c}" stroke="currentColor" stroke-width="3"/><text x="34" y="27" font-size="23" font-family="Permanent Marker" fill="${c}">${t}</text><text x="34" y="49" font-size="19">${d}</text></g>`).join('')}
</svg><figcaption>each layer only needs to talk to the one above or below it</figcaption></div>
<h3>Where should the “thinking” happen?</h3>
<div class="grid">
  <div class="card tape" style="--c:var(--green)"><h4>On the device (edge)</h4><p class="small">Fastest reaction, works offline, keeps data private. Limited by tiny memory and battery.</p><p class="small"><b>Use for:</b> safety cut-offs, button presses, motor control.</p></div>
  <div class="card tape" style="--c:var(--orange)"><h4>On a gateway (fog)</h4><p class="small">A Raspberry Pi or hub in the building collects many devices, filters noise and keeps working if the internet drops.</p><p class="small"><b>Use for:</b> a farm, a factory floor, a smart home hub.</p></div>
  <div class="card tape" style="--c:var(--purple)"><h4>In the cloud</h4><p class="small">Unlimited storage and computing, sees all devices at once, easy dashboards. Needs internet; adds delay.</p><p class="small"><b>Use for:</b> history, charts, machine learning, fleet control.</p></div>
</div>
${IOT.quiz([
  { q: 'The ESP32 reads 1502 from its ADC. What is that?', o: ['A raw number made from the sensor voltage', 'The Wi-Fi password', 'The temperature in °C'], a: 0, why: 'ADC = analog-to-digital converter. Your code still has to convert it to a real unit.' },
  { q: 'A stove must turn off within milliseconds if it overheats. Where should that decision live?', o: ['In the cloud', 'On the device (edge)', 'In the phone app'], a: 1, why: 'Safety decisions must not depend on the internet being up.' },
  { q: '“Set the pump on for 5 seconds” sent to a device is…', o: ['telemetry', 'a command (downlink)', 'a sensor'], a: 1, why: 'Data up = telemetry, instructions down = commands.' }
])}`,
    scene(ctx) {
      const { C } = ctx;
      ctx.box(22, 0.3, 6, C.wood, { y: -0.15 });
      ctx.onTheme((d) => {});
      const sensor = KIT.module(ctx, { x: -9.4, y: 0, z: 0, pcb: C.red, w: 1.2, d: 0.9, pins: 3, part: 'soil', label: 'SOIL' });
      const esp = KIT.esp32(ctx, { x: -5, y: 0.3, z: 0 });
      const router = KIT.router(ctx, { x: -0.6, y: 0, z: 0, s: 1.3 });
      const server = KIT.server(ctx, { x: 4.2, y: 0, z: -0.4 });
      const db = ctx.cyl(0.8, 0.8, 1.4, C.purple, { x: 6.1, y: 0.7, z: 0.8 });
      ctx.cyl(0.82, 0.82, 0.06, C.white, { x: 6.1, y: 1.0, z: 0.8, edges: false }); ctx.cyl(0.82, 0.82, 0.06, C.white, { x: 6.1, y: 0.5, z: 0.8, edges: false });
      const phone = ctx.phone({ x: 9.2, y: 0, z: 0, ry: -0.3, draw: (g, W, H) => draw(g, W, H, 26) });
      function draw(g, W, H, v) {
        g.fillStyle = '#fff7e8'; g.fillRect(0, 0, W, H);
        g.fillStyle = '#1f2335'; g.font = 'bold 16px sans-serif'; g.textAlign = 'center'; g.fillText('Plant', W / 2, 26);
        g.lineWidth = 14; g.strokeStyle = '#e3e3e3'; g.beginPath(); g.arc(W / 2, 100, 40, Math.PI, 0); g.stroke();
        g.strokeStyle = v < 30 ? '#ff7a1a' : '#19c37d'; g.beginPath(); g.arc(W / 2, 100, 40, Math.PI, Math.PI + Math.PI * v / 100); g.stroke();
        g.fillStyle = '#1f2335'; g.font = 'bold 26px sans-serif'; g.fillText(v + '%', W / 2, 100);
        g.font = '14px sans-serif'; g.fillText(v < 30 ? 'Watering now…' : 'Happy plant', W / 2, 140);
        g.strokeStyle = '#2f6df6'; g.lineWidth = 3; g.beginPath();
        for (let i = 0; i < 10; i++) g.lineTo(14 + i * 11, 210 - ((i * 37) % 40));
        g.stroke();
      }
      const w1 = ctx.wire([[-9.4, 0.4, 0.5], [-8, 1.4, 0.6], [-6, 1.2, 1.3], [-5.3, 0.6, 1.27]], C.yellow, { r: 0.05 });
      const air1 = ctx.curve([[-5, 1.2, 0], [-2.8, 3.2, 0], [-0.6, 1.3, 0]]);
      const air2 = ctx.curve([[-0.6, 1.3, 0], [1.8, 4.4, 0], [4.2, 2.4, -0.4]]);
      const air3 = ctx.curve([[4.2, 2.3, -0.4], [5.2, 2.6, 0.4], [6.1, 1.5, 0.8]]);
      const air4 = ctx.curve([[6.1, 1.5, 0.8], [7.8, 3.6, 0.6], [9.2, 1.6, 0.05]]);
      const elec = ctx.flow(w1.curve, { color: C.yellow, n: 6, speed: 0.5, size: 0.07 });
      const L = [
        ctx.label(sensor, '<b>1.21 V</b><small>analog voltage</small>', { dy: 1.2, color: 'var(--green)' }),
        ctx.label(esp, '<b>ADC → 1502 → 26%</b><small>ESP32 converts</small>', { dy: 1.0, color: 'var(--blue)' }),
        ctx.label([-2.8, 3.3, 0], '<b>{"moisture":26}</b><small>MQTT over Wi-Fi</small>', { color: 'var(--teal)' }),
        ctx.label([1.8, 4.2, 0], '<b>TCP/IP packets</b><small>across the internet</small>', { color: 'var(--teal)' }),
        ctx.label(server, '<b>broker + rules</b><small>if &lt; 30% → water</small>', { dy: 2.6, color: 'var(--purple)' }),
        ctx.label(db, '<b>database row</b><small>time · 26%</small>', { dy: 1.0, color: 'var(--purple)' }),
        ctx.label(phone, '<b>gauge + alert</b>', { dy: 1.9, color: 'var(--pink)' })
      ];
      let stage = 0, acc = 0;
      const hops = [air1, air2, air3, air4];
      ctx.update((dt) => {
        acc += dt;
        if (stage >= 2 && acc > 1.6) {
          acc = 0;
          const go = (i) => { if (i >= hops.length || i >= stage - 1) return; ctx.send(hops[i], { color: [C.teal, C.yellow, C.purple, C.pink][i], dur: 1.0, onArrive: () => go(i + 1) }); };
          go(0);
        }
      });
      const show = (arr) => L.forEach((l, i) => l.show(arr.includes(i)));
      return {
        view: { target: [0, 1.2, 0], dist: 21, theta: 0.25, phi: 1.12 },
        steps: [
          { t: 'Sense', d: 'The soil sensor outputs a voltage — wetter soil, different voltage. Yellow dots = electricity in the signal wire.', on() { stage = 1; show([0]); }, view: { target: [-7.5, 0.8, 0], dist: 9 } },
          { t: 'Process', d: 'The ESP32’s ADC measures the voltage (1502 out of 4095) and your code turns it into “26 %”.', on() { stage = 1; show([0, 1]); }, view: { target: [-5.5, 0.8, 0], dist: 9 } },
          { t: 'Connect', d: 'The ESP32 wraps the reading in a small JSON message and sends it by Wi-Fi to the router.', on() { stage = 2; show([1, 2]); }, view: { target: [-2.8, 1.5, 0], dist: 12 } },
          { t: 'Travel', d: 'The router forwards the packets across the internet to a server — the MQTT broker.', on() { stage = 3; show([2, 3, 4]); }, view: { target: [1.5, 1.8, 0], dist: 13 } },
          { t: 'Store & decide', d: 'The server stores the value in a database and checks the rule: below 30% means “water the plant”.', on() { stage = 4; show([4, 5]); }, view: { target: [5, 1.5, 0], dist: 10 } },
          { t: 'Show & act', d: 'Your phone draws a gauge and a chart, and a command goes back down to switch the pump on.', on() { stage = 5; show([0, 1, 2, 4, 5, 6]); }, view: { target: [0, 1.2, 0], dist: 21 }, dur: 7 }
        ]
      };
    }
  });
})();
