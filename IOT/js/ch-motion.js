/* Extra chapter: Motors and actuators — making things move */
(function () {
  const acts = [
    ['LED', 'light', '2–3 V · 5–20 mA', 'a resistor (a transistor for many LEDs)', 'status lights'],
    ['Buzzer', 'beep', '3–5 V · ~30 mA', 'a small transistor', 'alarms, timers'],
    ['DC motor', 'spins fast, no position', '3–12 V · 0.1–2 A', 'H-bridge (DRV8833, TB6612, L298N)', 'wheels, fans'],
    ['Servo', 'turns to an angle (0–180°)', '5 V · up to 1 A peaks', 'none — PWM signal pin + its own 5 V supply', 'robot arms, flaps'],
    ['Stepper', 'exact steps, holds position', '12 V · 0.5–2 A per coil', 'stepper driver (A4988, TMC2209)', '3D printers, blinds'],
    ['Relay', 'switches another circuit', 'coil 5 V · ~70 mA', 'relay module (transistor + diode built in)', 'lamps, pumps, heaters'],
    ['Solenoid / pump', 'push-pull / water', '5–12 V · 0.3–1 A', 'logic-level MOSFET + flyback diode', 'door locks, plant watering'],
    ['LED strip (WS2812)', 'any colour per LED', '5 V · up to 60 mA per LED', 'big 5 V supply + level shifter on data', 'lamps, displays']
  ];
  const modes = { '10': ['Forward', [1, 0, 0, 1], 1], '01': ['Reverse', [0, 1, 1, 0], -1], '11': ['Brake', [0, 1, 0, 1], 0], '00': ['Coast (free spin)', [0, 0, 0, 0], 0] };
  IOT.add({
    id: 'c22', n: 10.5, color: 'orange', level: 'Intermediate', short: 'Motors & actuators', title: 'Motors and actuators: making things move',
    sub: 'drivers, H-bridges, PWM speed, servos, steppers and relays', tag: 'four ways to move',
    html: `
${IOT.kid('A chip’s pin can only <b>whisper</b> — a tiny bit of current. A motor needs someone to <b>shout</b>. So we put a helper in between: a <b>driver</b>. The pin whispers “go!”, and the driver opens a big gate so the battery’s strong current rushes into the motor.')}
<div class="callout" style="--c:var(--red)"><b>Golden rule.</b> Never power a motor from a GPIO pin or the 3V3 pin. An ESP32 pin is happy with about <b>20 mA</b>; even a toy motor wants <b>200–1000 mA</b>, and it kicks back voltage spikes when it stops.</div>
<div data-stage></div>
<h3>H-bridge: one motor, two directions</h3>
<div class="two">
  <div class="widget" style="--c:var(--orange)" id="hb"><h4>Drive the H-bridge</h4>
    <p class="small">Four switches (transistors) around the motor. Close the diagonal pair and current flows one way; close the other pair and it flows backwards.</p>
    <p><button class="btn small" type="button" data-in="0">IN1 = <b>1</b></button> <button class="btn small" type="button" data-in="1">IN2 = <b>0</b></button></p>
    <div class="ctl"><label for="hbPwm">PWM speed</label><input type="range" id="hbPwm" min="0" max="100" value="70"><output id="hbPwmo"></output></div>
    <p><span class="readout" id="hbOut"></span></p>
  </div>
  <div class="figure"><svg id="hbSvg" viewBox="0 0 360 250" style="width:100%" role="img" aria-label="H-bridge with four switches and a motor"></svg></div>
</div>
<h3>Servo: the pulse width is the angle</h3>
<div class="two">
  <div class="widget" style="--c:var(--blue)" id="sv"><h4>Steer a servo</h4>
    <div class="ctl"><label for="svA">Angle</label><input type="range" id="svA" min="0" max="180" value="90"><output id="svAo"></output></div>
    <p><span class="readout" id="svOut"></span></p>
    <p class="small">Every <b>20 ms</b> (50 times a second) the chip sends one HIGH pulse. About <b>0.5 ms → 0°</b>, <b>1.5 ms → 90°</b>, <b>2.5 ms → 180°</b> (each servo model differs a little). A tiny circuit inside compares the pulse with a sensor on the shaft and turns the motor until they match.</p>
  </div>
  <div class="figure"><svg id="svSvg" viewBox="0 0 380 250" style="width:100%" role="img" aria-label="Servo pulse and horn angle"></svg></div>
</div>
<h3>Pick the right actuator</h3>
<div class="tbl scroll"><table class="stack"><thead><tr><th>Actuator</th><th>Does</th><th>Typically needs</th><th>Drive it with</th><th>Used for</th></tr></thead><tbody>
${acts.map(([a, b, c, d, e]) => `<tr><td data-l="Actuator"><b>${a}</b></td><td data-l="Does">${b}</td><td data-l="Needs">${c}</td><td data-l="Driver">${d}</td><td data-l="Used for">${e}</td></tr>`).join('')}</tbody></table></div>
<h3>Wiring rules that save boards</h3>
<div class="grid g2">
  <ul class="checklist card" style="--c:var(--green)">
    <li>Motors get their <b>own supply</b> (battery pack, 5–12 V adapter)</li>
    <li><b>Connect the grounds</b>: motor supply GND ↔ ESP32 GND, or the signal has no reference</li>
    <li><b>Flyback diode</b> (1N4007 / 1N5819) across coils: relays, solenoids, pumps</li>
    <li>100 µF capacitor across the motor supply to soak up current spikes</li>
  </ul>
  <ul class="checklist card" style="--c:var(--green)">
    <li>Use a <b>logic-level MOSFET</b> (e.g. IRLZ44N, AO3400) that fully opens at 3.3 V</li>
    <li>Driver rated above the motor’s <b>stall current</b>, not just its running current</li>
    <li>Default-off at boot: add a 10 kΩ pull-down on the driver input</li>
    <li>Mains (120/230 V AC): use a certified smart plug or let a qualified person wire it</li>
  </ul>
</div>
${IOT.code('motor_and_servo.ino — ESP32 (Arduino core 3.x)', `<span class="k">#include</span> <span class="s">&lt;ESP32Servo.h&gt;</span>
<span class="k">const int</span> IN1 = <span class="n">26</span>, IN2 = <span class="n">27</span>;    <span class="c">// to the H-bridge inputs</span>
Servo arm;

<span class="k">void</span> <span class="f">setup</span>() {
  <span class="f">ledcAttach</span>(IN1, <span class="n">20000</span>, <span class="n">8</span>);    <span class="c">// 20 kHz PWM (silent), 8-bit: 0–255</span>
  <span class="f">pinMode</span>(IN2, OUTPUT);
  arm.<span class="f">attach</span>(<span class="n">13</span>);                  <span class="c">// servo signal wire on GPIO 13</span>
}
<span class="k">void</span> <span class="f">loop</span>() {
  <span class="f">digitalWrite</span>(IN2, LOW);
  <span class="f">ledcWrite</span>(IN1, <span class="n">180</span>);            <span class="c">// forward at about 70% speed</span>
  arm.<span class="f">write</span>(<span class="n">90</span>);                  <span class="c">// servo to the middle</span>
  <span class="f">delay</span>(<span class="n">2000</span>);
  <span class="f">ledcWrite</span>(IN1, <span class="n">0</span>);              <span class="c">// stop</span>
  arm.<span class="f">write</span>(<span class="n">0</span>);
  <span class="f">delay</span>(<span class="n">2000</span>);
}`)}
${IOT.quiz([
  { q: 'Why can’t you wire a DC motor straight to a GPIO pin?', o: ['The pin can only supply a few milliamps; the motor needs hundreds', 'Motors only work with Wi-Fi', 'GPIO pins are 12 V'], a: 0, why: 'Use a driver (transistor or H-bridge) powered from its own supply.' },
  { q: 'In an H-bridge, IN1=1 and IN2=0 spins forward. To reverse you…', o: ['Swap them: IN1=0, IN2=1', 'Lower the voltage', 'Unplug GND'], a: 0, why: 'The other diagonal pair of switches closes, so current flows the other way through the motor.' },
  { q: 'A servo receives 1.5 ms pulses every 20 ms. Where does it point?', o: ['About 90° (the middle)', '0°', 'It spins forever'], a: 0, why: 'Pulse width sets the angle: ~0.5 ms is one end, ~2.5 ms the other.' }
])}`,
    init(sec) {
      const q = (s) => sec.querySelector(s), ins = [1, 0];
      const drawHB = () => {
        const key = ins.join(''), [name, sw, dir] = modes[key], pwm = +q('#hbPwm').value;
        q('#hbPwmo').textContent = pwm + '%';
        sec.querySelectorAll('[data-in]').forEach((b, i) => (b.querySelector('b').textContent = ins[i]));
        q('#hbOut').innerHTML = `${name}${dir ? ` <small>at ${pwm}% speed</small>` : ''}`;
        const S = [[90, 55], [90, 150], [270, 55], [270, 150]];
        const swg = S.map(([x, y], i) => sw[i] ? `<path d="M${x} ${y} V${y + 45}" stroke="var(--green)" stroke-width="5" stroke-linecap="round"/>` : `<path d="M${x} ${y} L${x + 22} ${y + 38}" stroke="var(--muted)" stroke-width="4" stroke-linecap="round"/><circle cx="${x}" cy="${y + 45}" r="4" fill="currentColor"/>`).join('');
        const lab = ['S1', 'S2', 'S3', 'S4'].map((t, i) => `<text x="${S[i][0] + (i < 2 ? -38 : 14)}" y="${S[i][1] + 28}" font-size="15">${t}</text>`).join('');
        const path = dir === 1 ? 'M90 22 V55 M90 100 V125 H150 M210 125 H270 V150 M270 195 V228' : dir === -1 ? 'M270 22 V55 M270 100 V125 H210 M150 125 H90 V150 M90 195 V228' : '';
        const spin = dir && pwm ? `<animateTransform attributeName="transform" type="rotate" from="0 180 125" to="${dir * 360} 180 125" dur="${(2.6 - pwm / 50).toFixed(2)}s" repeatCount="indefinite"/>` : '';
        q('#hbSvg').innerHTML = `
          <path d="M40 22 H320" stroke="var(--red)" stroke-width="4"/><text x="8" y="27" font-size="15" fill="var(--red)">+V</text>
          <path d="M40 228 H320" stroke="currentColor" stroke-width="4"/><text x="0" y="233" font-size="15">GND</text>
          <path d="M90 22 V55 M90 100 V150 M90 195 V228 M270 22 V55 M270 100 V150 M270 195 V228 M90 125 H150 M210 125 H270" stroke="currentColor" stroke-width="3" fill="none"/>
          ${swg}${lab}
          ${path ? `<path d="${path}" stroke="var(--orange)" stroke-width="7" fill="none" stroke-linecap="round" stroke-dasharray="10 12" opacity=".85"><animate attributeName="stroke-dashoffset" from="44" to="0" dur="${(1.6 - pwm / 80).toFixed(2)}s" repeatCount="indefinite"/></path>` : ''}
          <circle cx="180" cy="125" r="30" fill="var(--yellow)" stroke="currentColor" stroke-width="3"/>
          <g>${spin}<path d="M180 101 A24 24 0 0 1 204 125" fill="none" stroke="currentColor" stroke-width="3"/><path d="M204 125 l-6 -9 l12 1z" fill="currentColor"/></g>
          <text x="172" y="131" font-size="17" font-family="Permanent Marker">M</text>`;
      };
      sec.querySelectorAll('[data-in]').forEach((b) => b.addEventListener('click', () => { ins[+b.dataset.in] ^= 1; drawHB(); }));
      q('#hbPwm').addEventListener('input', drawHB); drawHB();
      const drawSV = () => {
        const a = +q('#svA').value, us = Math.round(500 + (a / 180) * 2000), w = 12 + (us / 2500) * 48;
        q('#svAo').textContent = a + '°'; q('#svOut').innerHTML = `${(us / 1000).toFixed(2)} ms <small>pulse</small>`;
        let d = 'M10 90'; for (let i = 0; i < 3; i++) { const x = 20 + i * 120; d += ` H${x} V40 H${x + w} V90`; } d += ' H370';
        q('#svSvg').innerHTML = `<path d="${d}" fill="none" stroke="var(--blue)" stroke-width="3.5"/>
          <path d="M20 106 H140" stroke="currentColor" stroke-width="1.5" marker-start="url(#svA1)" marker-end="url(#svA1)"/><text x="58" y="124" font-size="14">20 ms</text>
          <text x="${20 + w / 2 - 22}" y="32" font-size="14" fill="var(--blue)">${(us / 1000).toFixed(2)} ms</text>
          <rect x="120" y="150" width="140" height="70" rx="10" fill="var(--blue)" stroke="currentColor" stroke-width="3"/>
          <circle cx="190" cy="172" r="12" fill="#fff" stroke="currentColor" stroke-width="2.5"/>
          <g transform="rotate(${(a - 90).toFixed(1)} 190 172)"><path d="M190 172 L190 118" stroke="#fff" stroke-width="14" stroke-linecap="round"/><path d="M190 172 L190 118" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" fill="none" opacity=".5"/></g>
          <path d="M130 172 A60 60 0 0 1 250 172" fill="none" stroke="currentColor" stroke-dasharray="4 5"/><text x="96" y="178" font-size="14">0°</text><text x="258" y="178" font-size="14">180°</text>
          <defs><marker id="svA1" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0 L10 5 L0 10z" fill="currentColor"/></marker></defs>`;
      };
      q('#svA').addEventListener('input', drawSV); drawSV();
    },
    scene(ctx) {
      const { C } = ctx;
      ctx.box(20, 0.2, 11, C.cream, { y: -0.1 });
      const b = KIT.esp32(ctx, { x: 0, z: -3.2, s: 0.85 });
      const gpioL = ctx.label([0, 1.0, -3.2], '<b>GPIO pin</b><small>3.3 V · about 20 mA</small>', { color: 'var(--blue)' });
      const st = { dc: 0, dcDir: 1, servo: 0, servoGoal: 0, step: 0, relay: false, active: -1 };
      /* station 1: battery + H-bridge + DC motor with wheel */
      const s1 = ctx.group({ x: -7, z: 1.6 });
      const bat = ctx.box(1.6, 0.6, 1.0, C.black, { parent: s1, x: -1.1, z: 1.6, y: 0.3 });
      for (let i = 0; i < 4; i++) ctx.cyl(0.13, 0.13, 0.9, i % 2 ? C.red : C.orange, { parent: s1, x: -1.62 + i * 0.35, y: 0.62, z: 1.6, rx: Math.PI / 2, edges: false });
      const hb = KIT.module(ctx, { parent: s1, x: 0.6, z: -0.2, pcb: C.red, w: 1.7, d: 1.4, part: 'chip', label: 'DRV8833', pins: 6 });
      const gear = ctx.box(1.1, 0.75, 0.75, C.yellow, { parent: s1, x: 0.8, y: 0.38, z: 1.9 });
      const wheel = ctx.group({ parent: s1, x: 1.65, y: 0.95, z: 1.9 });
      ctx.cyl(0.95, 0.95, 0.35, C.ink, { parent: wheel, rz: Math.PI / 2 });
      ctx.cyl(0.55, 0.55, 0.37, C.yellow, { parent: wheel, rz: Math.PI / 2 });
      for (let i = 0; i < 3; i++) ctx.box(0.4, 1.0, 0.12, C.orange, { parent: wheel, x: 0.2, rx: (i * Math.PI) / 3 });
      const dcL = ctx.label(wheel, '<b>DC motor</b>', { dy: 1.3, color: 'var(--orange)' });
      const hbL = ctx.label(hb, '<b>H-bridge</b>', { dy: 0.7, color: 'var(--red)', hidden: true });
      const batL = ctx.label(bat, '<b>6 V battery</b><small>its own supply</small>', { dy: 0.8, color: 'var(--ink)', hidden: true });
      /* station 2: servo */
      const s2 = ctx.group({ x: -2.3, z: 2.2 });
      ctx.box(1.3, 1.25, 0.65, C.blue, { parent: s2, y: 0.62 });
      ctx.box(1.9, 0.1, 0.65, C.blue, { parent: s2, y: 0.95 });
      ctx.cyl(0.2, 0.2, 0.3, C.white, { parent: s2, y: 1.38, x: -0.3 });
      const horn = ctx.group({ parent: s2, x: -0.3, y: 1.55 });
      ctx.box(1.5, 0.1, 0.24, C.white, { parent: horn, x: 0.55 });
      const svL = ctx.label(horn, '<b>servo</b>', { dy: 0.9, color: 'var(--blue)' });
      /* station 3: stepper + driver */
      const s3 = ctx.group({ x: 2.4, z: 2.0 });
      ctx.box(1.6, 1.4, 1.6, C.dark, { parent: s3, y: 0.7 });
      ctx.box(1.62, 0.18, 1.62, C.silver, { parent: s3, y: 1.32 });
      ctx.box(1.62, 0.18, 1.62, C.silver, { parent: s3, y: 0.09 });
      const coils = [[-0.5, -0.5], [0.5, -0.5], [0.5, 0.5], [-0.5, 0.5]].map(([x, z]) => ctx.cyl(0.18, 0.18, 0.06, C.gray, { parent: s3, x, z, y: 1.45, mo: { emissive: 0 } }));
      const disc = ctx.group({ parent: s3, y: 1.6 });
      ctx.cyl(0.05, 0.05, 0.4, C.silver, { parent: disc });
      ctx.cyl(0.62, 0.62, 0.06, C.white, { parent: disc, y: 0.2 });
      ctx.box(0.6, 0.08, 0.12, C.red, { parent: disc, x: 0.3, y: 0.25, edges: false });
      const stDrv = KIT.module(ctx, { parent: s3, x: 0, z: -1.9, pcb: C.purple, w: 1.0, d: 1.2, part: 'chip', pins: 8 });
      const stL = ctx.label(disc, '<b>stepper</b>', { dy: 0.6, color: 'var(--purple)' });
      /* station 4: relay + lamp */
      const s4 = ctx.group({ x: 7, z: 1.6 });
      const rel = KIT.module(ctx, { parent: s4, x: -0.6, part: 'relay', pcb: C.pcbBlue, w: 1.9, d: 1.4, label: 'RELAY', pins: 3 });
      const lamp = KIT.bulb(ctx, { parent: s4, x: 1.6, z: 0.6, s: 1.5 });
      ctx.wire([[-0.1, 0.4, 0], [0.8, 0.5, 0.6], [1.6, 0.25, 0.6]], C.red, { r: 0.04, parent: s4 });
      const relL = ctx.label(lamp, '<b>relay + lamp</b>', { dy: 1.7, color: 'var(--green)' });
      const relLed = ctx.led(C.red, { parent: rel, x: 0.65, y: 0.12, z: -0.45, r: 0.06 });
      /* signal wires from the ESP32 */
      const sig = [[-6.4, 0.3, 0.65], [-2.3, 0.5, 1.85], [2.4, 0.3, -0.45], [6.4, 0.3, 0.85]].map(([x, y, z], i) => {
        const cv = ctx.curve([[(-0.9 + i * 0.6), 0.3, -2.0], [x * 0.5, 0.9, (z - 2) / 2], [x, y, z]]);
        ctx.wire(cv, [C.orange, C.blue, C.purple, C.green][i], { r: 0.035 });
        return ctx.flow(cv, { color: C.yellow, n: 4, speed: 0.5, size: 0.08 }).set(false);
      });
      const powerCv = ctx.curve([[-8.1, 0.62, 2.7], [-7.5, 0.5, 2.3], [-6.7, 0.3, 2.05]]);
      ctx.wire([[-6.2, 0.3, 2.05], [-6.0, 0.5, 2.6], [-6.2, 0.4, 3.12]], C.orange, { r: 0.04 });
      ctx.wire(powerCv, C.red, { r: 0.05 });
      const power = ctx.flow(powerCv, { color: C.red, n: 5, speed: 0.6, size: 0.1 }).set(false);
      const big = ctx.label([-7, 3.2, 1.6], '', { cls: 'big', color: 'var(--orange)', hidden: true });
      const focus = (i, txt) => {
        st.active = i;
        sig.forEach((f, k) => f.set(i === 9 || k === i));
        power.set(i === 0 || i === 9);
        hbL.show(i === 0); batL.show(i === 0 || i === -1);
        if (txt) { const k = Math.max(0, i); big.target.set([-6.5, -2.3, 2.4, 7][k], 0, [4.7, 3.5, 3.4, 3.1][k]); big.set(txt).show(true); } else big.show(false);
        gpioL.show(i === -1 || i === 9);
      };
      let rt = 0, stT = 0, phase = 0;
      ctx.update((dt, t) => {
        // DC motor
        const want = st.active === 0 || st.active === 9 ? st.dcDir * (st.pwm ?? 1) : 0;
        st.dc += (want - st.dc) * Math.min(1, dt * 2.5);
        wheel.rotation.x -= st.dc * dt * 9;
        gear.position.y = 0.38 + Math.abs(st.dc) * Math.sin(t * 60) * 0.008;
        if (st.mode === 'dir') { const d = Math.floor(t / 2.4) % 2 ? -1 : 1; if (d !== st.dcDir) { st.dcDir = d; big.set(d > 0 ? 'IN1=1 IN2=0 → forward' : 'IN1=0 IN2=1 → reverse'); } }
        if (st.mode === 'pwm') { st.pwm = 0.15 + 0.85 * (0.5 + 0.5 * Math.sin(t * 0.9)); big.set(`PWM duty ${Math.round(st.pwm * 100)}% → speed`); }
        // servo
        if (st.active === 1 || st.active === 9) { const seq = [0, 90, 180, 90]; st.servoGoal = seq[Math.floor(t / 1.6) % 4]; if (st.active === 1) big.set(`${(0.5 + st.servoGoal / 90).toFixed(1)} ms pulse → ${st.servoGoal}°`); }
        st.servo += (st.servoGoal - st.servo) * Math.min(1, dt * 4);
        horn.rotation.y = (90 - st.servo) * Math.PI / 180;
        // stepper: clicks in exact steps
        if (st.active === 2 || st.active === 9) {
          stT += dt;
          if (stT > 0.22) { stT = 0; phase = (phase + 1) % 4; st.step++; coils.forEach((c, k) => c.material.emissive.setHex(k === phase ? 0x7c4dff : 0)); }
        }
        disc.rotation.y += (-(st.step * Math.PI) / 12 - disc.rotation.y) * Math.min(1, dt * 14);
        // relay
        if (st.active === 3 || st.active === 9) { rt += dt; const on = Math.floor(rt / 1.5) % 2 === 0; if (on !== st.relay) { st.relay = on; lamp.set(on); relLed.set(on); rel.position.y = on ? 0.03 : 0; if (st.active === 3) big.set(on ? 'click! coil ON → lamp ON' : 'coil OFF → lamp OFF'); } }
      });
      return {
        view: { target: [0, 0.8, 0.4], dist: 18.5, theta: 0, phi: 0.95 }, narrowK: 1.5, // wide scene: step back more on phones
        steps: [
          { t: 'Pins whisper, motors shout', chip: 'Why drivers', d: 'A GPIO pin gives 3.3 V and only about <b>20 mA</b>. The motors here want <b>200–2000 mA</b>. So every actuator gets a helper (driver) and its own power supply.', on() { st.mode = ''; focus(-1); }, dur: 6 },
          { t: 'H-bridge: which way?', chip: 'H-bridge', d: 'The ESP32 sends two logic signals (IN1, IN2). The H-bridge connects the <b>battery</b> to the motor one way round or the other — forward or reverse.', on() { st.mode = 'dir'; st.pwm = 1; focus(0, 'IN1=1 IN2=0 → forward'); }, view: { target: [-6.6, 0.9, 2.3], dist: 9, theta: 0.3, phi: 0.95 }, dur: 7 },
          { t: 'PWM: how fast?', chip: 'Speed', d: 'Switching the power on and off ~20,000 times a second (PWM) sets the <b>average</b> voltage. 30% duty = slow, 100% = full speed.', on() { st.mode = 'pwm'; st.dcDir = 1; focus(0, 'PWM'); }, view: { target: [-6.0, 0.9, 2.6], dist: 8, theta: -0.25, phi: 0.95 }, dur: 7 },
          { t: 'Servo: go to an angle', chip: 'Servo', d: 'One signal wire. The <b>width</b> of a pulse sent every 20 ms tells the servo which angle to hold. Inside: a motor, gears and a position sensor.', on() { st.mode = ''; st.pwm = 1; focus(1, '1.5 ms → 90°'); }, view: { target: [-2.3, 1.2, 2.2], dist: 7, theta: 0.2, phi: 0.85 }, dur: 6.5 },
          { t: 'Stepper: exact steps', chip: 'Stepper', d: 'Coils switch on in order and the shaft jumps one <b>step</b> each time (200 steps = 1 turn). Count steps and you know the exact position — 3D printers rely on this.', on() { st.mode = ''; focus(2, '4 coils · 200 steps per turn'); }, view: { target: [2.4, 1.2, 1.4], dist: 7.5, theta: 0.15, phi: 0.8 }, dur: 6.5 },
          { t: 'Relay: switch big things', chip: 'Relay', d: 'A small current through the relay’s <b>coil</b> pulls a metal switch — click! — closing a completely separate circuit like a lamp. A <b>flyback diode</b> on the module protects the chip.', on() { st.mode = ''; focus(3, 'click!'); }, view: { target: [7, 1.0, 1.6], dist: 7.5, theta: -0.2, phi: 0.9 }, dur: 6.5 },
          { t: 'All together', chip: 'All', d: 'One ESP32 can run all of them at once: each pin talks to a driver, each driver gets proper power, and all grounds are connected.', on() { st.mode = 'dir'; st.pwm = 0.8; focus(9); }, dur: 7 }
        ]
      };
    }
  });
})();
