/* Chapter 3: Electricity basics.  Chapter 4: Components */
(function () {
  const water = `<svg viewBox="0 0 640 260" role="img" aria-label="Water tank analogy for voltage, current and resistance">
  <rect x="30" y="30" width="120" height="170" rx="10" fill="var(--blue-s)" stroke="currentColor" stroke-width="3"/>
  <rect x="33" y="80" width="114" height="117" fill="var(--blue)" opacity=".75"/>
  <path d="M60 70 v-30 M60 40 l-8 10 M60 40 l8 10" stroke="var(--pink)" stroke-width="4" fill="none" stroke-linecap="round"/>
  <text x="168" y="70" font-size="22" fill="var(--pink)" font-family="Permanent Marker">VOLTAGE</text><text x="168" y="94" font-size="19">= how high the water is (push)</text>
  <path d="M150 180 H290 Q300 180 300 172 V172 H340 V188 H300 Q300 196 290 196 H150" fill="var(--blue-s)" stroke="currentColor" stroke-width="3"/>
  <rect x="340" y="176" width="120" height="8" fill="var(--blue-s)" stroke="currentColor" stroke-width="3"/>
  <path d="M460 172 H600 V196 H460" fill="var(--blue-s)" stroke="currentColor" stroke-width="3"/>
  ${[180, 230, 280, 500, 550].map((x) => `<circle cx="${x}" cy="188" r="5" fill="var(--blue)"><animate attributeName="cx" from="${x}" to="${x + 50}" dur="1s" repeatCount="indefinite"/></circle>`).join('')}
  <text x="345" y="160" font-size="22" fill="var(--orange)" font-family="Permanent Marker">RESISTANCE</text><text x="345" y="226" font-size="19">= a narrow pipe</text>
  <text x="470" y="140" font-size="22" fill="var(--green)" font-family="Permanent Marker">CURRENT</text><text x="470" y="250" font-size="19">= how much flows</text>
  </svg>`;
  const bands = [['black', '#1b1b1b'], ['brown', '#8a5a3b'], ['red', '#e5383b'], ['orange', '#ff7a1a'], ['yellow', '#ffc928'], ['green', '#19c37d'], ['blue', '#2f6df6'], ['violet', '#7c4dff'], ['grey', '#9aa0b4'], ['white', '#f5f5f5']];
  const mult = bands.map(([n, c], i) => [n, c, Math.pow(10, i)]).slice(0, 7).concat([['gold', '#d4a72c', 0.1], ['silver', '#c9ced6', 0.01]]);
  const tol = [['gold', '#d4a72c', '±5%'], ['silver', '#c9ced6', '±10%'], ['brown', '#8a5a3b', '±1%'], ['red', '#e5383b', '±2%']];
  const sel = (id, arr, v) => `<select id="${id}" aria-label="${id}">${arr.map(([n], i) => `<option value="${i}" ${i === v ? 'selected' : ''}>${n}</option>`).join('')}</select>`;
  const fmtR = (r) => r >= 1e6 ? +(r / 1e6).toFixed(2) + ' MΩ' : r >= 1e3 ? +(r / 1e3).toFixed(2) + ' kΩ' : +r.toFixed(2) + ' Ω';

  IOT.add({
    id: 'c03', n: 3, color: 'yellow', level: 'Beginner', short: 'Electricity basics', title: 'Electricity: the push, the flow and the squeeze',
    sub: 'voltage, current, resistance — the only three words you really need', tag: 'a living circuit',
    html: `
${IOT.kid('Electricity is a crowd of tiny invisible particles called <b>electrons</b> marching through wires. A battery is the coach shouting “GO!” (that’s <b>voltage</b>). How many run past you each second is the <b>current</b>. A skinny tunnel that slows them down is a <b>resistor</b>.')}
<div class="figure">${water}<figcaption>the water analogy: tank height = voltage, flow = current, narrow pipe = resistance</figcaption></div>
<div class="grid">
  <div class="card" style="--c:var(--pink)"><h4>Voltage (V)</h4><p><b>The push.</b> Measured in <b>volts</b>. A AA cell gives 1.5 V, USB gives 5 V, an ESP32 runs on 3.3 V.</p><p class="note">symbol: V or U</p></div>
  <div class="card" style="--c:var(--green)"><h4>Current (I)</h4><p><b>The flow.</b> Measured in <b>amperes (A)</b>. An LED needs about 0.01 A = 10 mA. A phone charger gives 2 A.</p><p class="note">symbol: I</p></div>
  <div class="card" style="--c:var(--orange)"><h4>Resistance (R)</h4><p><b>The squeeze.</b> Measured in <b>ohms (Ω)</b>. Bigger resistance = less current for the same push.</p><p class="note">symbol: R</p></div>
  <div class="card" style="--c:var(--purple)"><h4>Power (P)</h4><p><b>The work done.</b> <code>P = V × I</code> in <b>watts</b>. 5 V × 2 A = 10 W. Power turns into light, motion — and heat.</p><p class="note">symbol: P</p></div>
</div>
<div data-stage></div>
<div class="two">
  <div class="figure center"><svg viewBox="0 0 300 250" role="img" aria-label="Ohm's law triangle"><path d="M150 18 L282 232 H18Z" fill="var(--yellow-s)" stroke="currentColor" stroke-width="4" stroke-linejoin="round"/><path d="M74 150 H226 M150 150 V232" stroke="currentColor" stroke-width="3.5"/><text x="150" y="122" text-anchor="middle" font-size="58" font-family="Permanent Marker" fill="var(--pink)">V</text><text x="104" y="210" text-anchor="middle" font-size="52" font-family="Permanent Marker" fill="var(--green)">I</text><text x="198" y="210" text-anchor="middle" font-size="52" font-family="Permanent Marker" fill="var(--orange)">R</text></svg>
  <figcaption>cover the one you want: V = I×R · I = V÷R · R = V÷I</figcaption></div>
  <div class="widget" style="--c:var(--yellow)" id="ohm"><h4>Ohm’s law playground</h4>
    <div class="ctl"><label for="ohmV">Voltage</label><input type="range" id="ohmV" min="1" max="12" step="0.1" value="5"><output id="ohmVo"></output></div>
    <div class="ctl"><label for="ohmR">Resistor</label><input type="range" id="ohmR" min="0" max="100" value="38"><output id="ohmRo"></output></div>
    <p style="display:flex;align-items:center;gap:16px;flex-wrap:wrap"><span class="led" id="ohmLed"></span><span class="readout" id="ohmI"></span></p>
    <p class="small" id="ohmMsg"></p>
  </div>
</div>
<h3>Rules every circuit follows</h3>
<div class="grid">
  <div class="card tape" style="--c:var(--green)"><h4>It must be a loop</h4><svg viewBox="0 0 200 110" class="ico" style="width:100%;height:110px"><rect x="20" y="20" width="160" height="70" rx="8" fill="none" stroke="currentColor" stroke-width="3"/><rect x="10" y="44" width="20" height="24" fill="var(--yellow)" stroke="currentColor" stroke-width="3"/><circle cx="130" cy="20" r="11" fill="var(--yellow)" stroke="currentColor" stroke-width="3"/><path d="M60 90 l30 -14" stroke="currentColor" stroke-width="3"/><text x="86" y="108" font-size="15">open switch = no flow</text></svg><p class="small">Current leaves the <b>+</b> side, passes through the parts and must return to <b>−</b>. Break the loop anywhere and everything stops.</p></div>
  <div class="card tape" style="--c:var(--pink)"><h4>GND is the zero line</h4><p class="small"><b>Ground (GND)</b> is the 0 V reference every voltage is measured from. When two boards talk, <mark>connect their GNDs together</mark> or their signals mean nothing.</p></div>
  <div class="card tape" style="--c:var(--red)"><h4>No short circuits</h4><p class="small">Connecting + straight to − with no resistance lets huge current flow: wires get hot, batteries swell, boards die. Always have a <i>load</i> in the loop.</p></div>
  <div class="card tape" style="--c:var(--blue)"><h4>Series vs parallel</h4><p class="small"><b>Series</b> (one after another): resistances add up, same current through all. <b>Parallel</b> (side by side): voltage is the same, current splits. Batteries in series add volts: 2 × 1.5 V = 3 V.</p></div>
</div>
<div class="grid g2">
  <div class="figure"><svg viewBox="0 0 400 150" role="img" aria-label="DC is a flat line, AC is a wave"><path d="M20 30 H380" stroke="var(--green)" stroke-width="5" stroke-linecap="round"/><text x="20" y="20" font-size="18">DC — battery, USB: steady, one direction</text><path d="M20 105 ${Array.from({ length: 36 }, (_, i) => `L${20 + i * 10} ${105 - 30 * Math.sin(i / 2.8)}`).join(' ')}" fill="none" stroke="var(--orange)" stroke-width="4"/><text x="20" y="148" font-size="18">AC — wall socket: flips direction 50/60× a second</text></svg></div>
  <div class="callout warn"><b>Safety first.</b> IoT boards use low-voltage <b>DC</b> (3.3 V – 12 V), which is safe to touch. Wall sockets are <b>AC 120 V / 230 V</b> and can kill. Never open mains devices — buy certified modules (smart plugs, relay boards in enclosures) and let an electrician wire mains.</div>
</div>
<div class="tbl scroll"><table><thead><tr><th>Prefix</th><th>Means</th><th>Example</th></tr></thead><tbody>
<tr><td>m (milli)</td><td>÷ 1,000</td><td>20 mA = 0.02 A (one LED)</td></tr>
<tr><td>µ (micro)</td><td>÷ 1,000,000</td><td>10 µA = an ESP32 chip in deep sleep</td></tr>
<tr><td>k (kilo)</td><td>× 1,000</td><td>10 kΩ = 10,000 Ω (classic pull-up)</td></tr>
<tr><td>M (mega)</td><td>× 1,000,000</td><td>1 MΩ = 1,000,000 Ω</td></tr></tbody></table></div>
${IOT.quiz([
  { q: 'A 5 V supply and a 250 Ω resistor. What current flows?', o: ['20 mA', '1250 mA', '0.5 mA'], a: 0, why: 'I = V ÷ R = 5 ÷ 250 = 0.02 A = 20 mA.' },
  { q: 'Your ESP32 and a sensor are powered from different supplies. What must you always connect?', o: ['Their GND pins', 'Their 5 V pins', 'Nothing'], a: 0, why: 'A shared ground gives both sides the same “0 V” to measure signals against.' },
  { q: 'Which is dangerous to work on?', o: ['3.3 V DC', '230 V AC', '5 V USB'], a: 1, why: 'Mains AC can kill. Low-voltage DC is safe for learning.' }
])}`,
    init(sec) {
      const V = sec.querySelector('#ohmV'), R = sec.querySelector('#ohmR');
      const upd = () => {
        const v = +V.value, r = Math.round(10 * Math.pow(10, (+R.value / 100) * 3)); // 10 Ω … 10 kΩ
        const vled = 2.0, i = Math.max(0, (v - vled) / r) * 1000;
        sec.querySelector('#ohmVo').textContent = v.toFixed(1) + ' V';
        sec.querySelector('#ohmRo').textContent = fmtR(r);
        sec.querySelector('#ohmI').innerHTML = i.toFixed(1) + ' <small>mA through a red LED</small>';
        const led = sec.querySelector('#ohmLed'), k = Math.min(1, i / 20);
        led.style.background = i > 30 ? '#555' : `rgba(255,${60 + 40 * k},${60},${0.25 + 0.75 * k})`;
        led.style.boxShadow = i > 30 || i < 0.5 ? 'none' : `0 0 ${10 + 30 * k}px rgba(255,61,61,${k})`;
        sec.querySelector('#ohmMsg').innerHTML = i > 30 ? '<b style="color:var(--red)">Pop! Over 30 mA burns a standard LED. Use a bigger resistor.</b>' :
          i > 20 ? 'Very bright but above the comfortable 20 mA. Pick a slightly bigger resistor.' :
          i < 0.5 ? 'Too little current — the LED stays dark.' : 'Happy LED. Formula: I = (V − 2 V LED drop) ÷ R.';
      };
      V.addEventListener('input', upd); R.addEventListener('input', upd); upd();
    },
    scene(ctx) {
      const { C } = ctx;
      ctx.box(9, 0.2, 6, C.cream, { y: -0.1 });
      const loop = [[-3, 0.25, 2], [-3, 0.25, -2], [0, 0.25, -2.2], [3, 0.25, -2], [3, 0.25, 2], [0, 0.25, 2.2]];
      const cv = ctx.curve(loop, true);
      ctx.wire(cv, C.red, { r: 0.07, closed: true, seg: 160 });
      const bat = ctx.group({ x: -3, y: 0.55, z: 0 });
      ctx.cyl(0.55, 0.55, 2.2, C.ink, { parent: bat, rx: Math.PI / 2 });
      ctx.cyl(0.56, 0.56, 0.8, C.orange, { parent: bat, rx: Math.PI / 2, z: -0.7 });
      const bt = ctx.text('+  5 V  −', { w: 1.6, h: 0.35, size: 40 }); bt.rotation.set(-Math.PI / 2, 0, Math.PI / 2); bt.position.set(0, 0.57, 0.15); bat.add(bt);
      const res = ctx.resistor({ x: 0, y: 0.4, z: -2.2, len: 1.2, bands: [C.red, C.red, C.brown, C.gold] }); res.scale.setScalar(1.3);
      const led = ctx.led(C.red, { x: 3, y: 0.3, z: 0, r: 0.38 });
      const sw = ctx.group({ x: 0, y: 0.3, z: 2.2 });
      ctx.box(1.2, 0.25, 0.6, C.dark, { parent: sw });
      const lever = ctx.box(0.9, 0.08, 0.12, C.silver, { parent: sw, y: 0.22 });
      const flow = ctx.flow(cv, { color: C.yellow, n: 26, speed: 0.12, size: 0.09 });
      const L = [
        ctx.label(bat, '<b>battery: the push</b><small>5 volts</small>', { dy: 1, color: 'var(--pink)' }),
        ctx.label([0, 0.5, 0], '<b>current: the flow</b><small>dots = charge moving</small>', { color: 'var(--green)' }),
        ctx.label(res, '<b>resistor: the squeeze</b><small>220 Ω</small>', { dy: 0.6, color: 'var(--orange)' }),
        ctx.label(led, '<b>LED: turns flow into light</b>', { dy: 1.1, color: 'var(--red)' }),
        ctx.label(sw, '<b>switch</b>', { dy: 0.6 })
      ];
      let closed = true, rVal = 220;
      const apply = () => {
        const i = closed ? Math.max(0, (5 - 2) / rVal) : 0;
        flow.speed = Math.min(0.6, i * 8); flow.set(closed);
        led.set(closed && i > 0.0005, Math.min(1.2, i / 0.014));
        lever.rotation.y = closed ? 0 : 0.5; lever.position.z = closed ? 0 : 0.2;
        L[2].set(`<b>resistor: the squeeze</b><small>${rVal} Ω → ${(i * 1000).toFixed(1)} mA</small>`);
      };
      const tools = ctx.tools(`<div class="ctl" style="--c:var(--orange)"><label for="r3d">Resistor in model</label><input type="range" id="r3d" min="100" max="2000" step="10" value="220"><output id="r3do">220 Ω</output></div>`);
      tools.querySelector('#r3d').addEventListener('input', (e) => { rVal = +e.target.value; tools.querySelector('#r3do').textContent = rVal + ' Ω'; ctx.pause(); apply(); });
      apply();
      const show = (a) => L.forEach((l, i) => l.show(a.includes(i)));
      return {
        view: { target: [0, 0.4, 0], dist: 11, theta: 0.3, phi: 0.95 },
        steps: [
          { t: 'The battery pushes', chip: 'Push', d: 'The battery holds a 5 V difference between its ends. That push is voltage.', on() { closed = true; apply(); show([0]); } },
          { t: 'A closed loop lets it flow', chip: 'Flow', d: 'With the switch closed, charge flows around the whole loop. (Engineers draw current from + to −; the electrons themselves drift the other way.)', on() { show([1, 4]); } },
          { t: 'The resistor limits the flow', chip: 'Squeeze', d: 'The resistor squeezes the flow down to a safe ~14 mA. Drag the slider below the model to change it.', on() { show([2]); }, view: { target: [0, 0.4, -2], dist: 6 } },
          { t: 'The LED turns flow into light', chip: 'Light', d: 'More current = brighter LED, until too much current burns it out. That is why every LED needs a resistor.', on() { show([3]); }, view: { target: [3, 0.6, 0], dist: 6 } },
          { t: 'Open the switch', chip: 'Break', d: 'Break the loop anywhere and the flow stops everywhere at once. The LED goes dark.', on() { closed = false; apply(); show([4]); } , dur: 4.5 }
        ]
      };
    }
  });

  /* ------------------------------------------------------------------ */
  const comps = [
    ['orange', 'Resistor', 'Limits current, splits voltage (voltage divider), and gives pins a default state (pull-up / pull-down).', 'colour bands tell the value'],
    ['blue', 'Capacitor', 'A tiny, super-fast rechargeable bucket. Smooths shaky power and stops sudden dips from resetting your board.', 'electrolytic ones have + and − legs!'],
    ['red', 'LED', 'Light Emitting Diode. Lights when current flows from the long leg (anode +) to the short leg (cathode −).', 'always with a resistor'],
    ['purple', 'Diode', 'A one-way valve for current. Protects against wrong polarity and kills voltage spikes from motors and relays.', 'stripe = cathode (−) side'],
    ['green', 'Transistor', 'An electronic switch: a tiny current from a pin controls a much bigger current for a motor or LED strip.', 'MOSFETs are the modern favourite'],
    ['teal', 'Potentiometer', 'A knob that is a variable resistor. Wire it as a voltage divider and read the knob position with an analog pin.', 'volume knobs are pots'],
    ['pink', 'Push button', 'Connects two legs while pressed. Needs a pull-up or pull-down resistor so the pin is never “floating”.', 'debounce it in code'],
    ['yellow', 'Relay', 'A switch flipped by an electromagnet: a 5 V signal safely switches a separate, bigger circuit.', 'clicks when it switches']
  ];
  IOT.add({
    id: 'c04', n: 4, color: 'blue', level: 'Beginner', short: 'Components', title: 'Meet the components',
    sub: 'the LEGO bricks of every IoT gadget', tag: 'component turntable',
    html: `
${IOT.kid('Electronic parts are like LEGO bricks. Each brick has one job: one slows electricity down, one stores a little bit, one only lets it go one way, one is a light, one is a switch your code can flip. Snap them together and you get a gadget!')}
<div data-stage></div>
<div class="grid g4">${comps.map(([c, t, d, n]) => `<div class="card" style="--c:var(--${c})"><h4>${t}</h4><p class="small">${d}</p><p class="note" style="font-size:20px;margin:0">${n}</p></div>`).join('')}</div>
<div class="widget" style="--c:var(--orange)" id="rcode"><h4>Resistor colour-code decoder</h4>
  <svg viewBox="0 0 420 110" style="width:100%;max-width:520px;display:block;margin:auto" role="img" aria-label="resistor with colour bands">
    <path d="M0 55 H70 M350 55 H420" stroke="#9aa0b4" stroke-width="6"/>
    <path d="M70 30 Q70 18 90 18 H130 Q140 30 160 30 H260 Q280 30 290 18 H330 Q350 18 350 30 V80 Q350 92 330 92 H290 Q280 80 260 80 H160 Q140 80 130 92 H90 Q70 92 70 80Z" fill="#e8cfa3" stroke="currentColor" stroke-width="3"/>
    <rect id="b1" x="100" y="18" width="16" height="74"/><rect id="b2" x="165" y="30" width="16" height="50"/><rect id="b3" x="205" y="30" width="16" height="50"/><rect id="b4" x="300" y="18" width="16" height="74"/>
  </svg>
  <div class="pill-row" style="justify-content:center">${sel('rb1', bands, 2)}${sel('rb2', bands, 2)}${sel('rb3', mult, 1)}${sel('rb4', tol, 0)}</div>
  <p class="center"><span class="readout" id="rval"></span></p>
  <p class="small center muted">band 1 = first digit · band 2 = second digit · band 3 = how many zeros · band 4 = accuracy. Trick: “<b>B</b>ad <b>B</b>eer <b>R</b>ots <b>O</b>ur <b>Y</b>oung <b>G</b>uts <b>B</b>ut <b>V</b>odka <b>G</b>oes <b>W</b>ell” = 0…9.</p>
</div>
<div class="two">
  <div class="widget" style="--c:var(--blue)" id="capw"><h4>Capacitor: fill the bucket</h4>
    <svg viewBox="0 0 320 170" style="width:100%"><path d="M30 150 H300 M30 150 V14" stroke="currentColor" stroke-width="2.5"/><path id="capCurve" fill="none" stroke="var(--blue)" stroke-width="4"/><path d="M30 36 H300" stroke="var(--pink)" stroke-dasharray="6 6" stroke-width="2"/><text x="236" y="30" font-size="15" fill="var(--pink)">supply voltage</text><circle id="capDot" r="7" fill="var(--yellow)" stroke="currentColor" stroke-width="2.5"/><text x="34" y="166" font-size="15">time →</text></svg>
    <div class="ctl"><label for="capR">R × C (τ)</label><input type="range" id="capR" min="0.2" max="3" step="0.1" value="1"><output id="capRo"></output></div>
    <p class="small">A capacitor charges fast at first, then slower. After <b>one τ = R×C</b> seconds it is 63% full, after <b>5 τ</b> it is basically full. That is why a 100 nF capacitor next to every chip (a <i>decoupling cap</i>) can refill it in nanoseconds.</p>
    <button class="btn" id="capGo">Charge again</button>
  </div>
  <div class="figure"><svg viewBox="0 0 400 300" role="img" aria-label="How a breadboard is connected inside">
    <rect x="10" y="10" width="380" height="280" rx="14" fill="#f4f1ea" stroke="currentColor" stroke-width="3"/>
    <path d="M30 30 H370" stroke="#e5383b" stroke-width="4"/><path d="M30 50 H370" stroke="#2f6df6" stroke-width="4"/><path d="M30 250 H370" stroke="#e5383b" stroke-width="4"/><path d="M30 270 H370" stroke="#2f6df6" stroke-width="4"/>
    <rect x="20" y="146" width="360" height="12" fill="#d9d4c8"/>
    ${Array.from({ length: 15 }, (_, i) => `<rect x="${36 + i * 23}" y="66" width="8" height="72" rx="4" fill="${i === 3 ? 'var(--green)' : '#c7c2b6'}"/><rect x="${36 + i * 23}" y="164" width="8" height="72" rx="4" fill="${i === 3 ? 'var(--orange)' : '#c7c2b6'}"/>`).join('')}
    <text x="200" y="300" text-anchor="middle" font-size="15" fill="#1f2335"></text>
  </svg><figcaption>breadboard: each short column of 5 holes is one wire (green, orange). The long red/blue rails carry power and GND. The middle gap separates the two halves so a chip can sit across it.</figcaption></div>
</div>
<h3>Sensors (the senses) and actuators (the muscles)</h3>
<div class="grid g2">
  <div class="card" style="--c:var(--green)"><h4>Popular sensors</h4><ul class="small">
    <li><b>DHT22 / BME280</b> — temperature, humidity (BME280 adds air pressure)</li><li><b>HC-SR501 PIR</b> — detects people moving</li>
    <li><b>HC-SR04 / VL53L0X</b> — distance by sound echo / laser</li><li><b>LDR / BH1750</b> — light level</li>
    <li><b>MPU-6050</b> — acceleration and rotation</li><li><b>Capacitive soil sensor</b> — plant moisture</li>
    <li><b>MQ-2 / SCD40</b> — gas, smoke / real CO₂</li><li><b>NEO-6M</b> — GPS position</li></ul></div>
  <div class="card" style="--c:var(--pink)"><h4>Popular actuators</h4><ul class="small">
    <li><b>LEDs and WS2812 strips</b> — light and colour</li><li><b>Buzzer / speaker</b> — sound</li>
    <li><b>Servo motor (SG90)</b> — move to an exact angle</li><li><b>DC motor + driver (L298N, TB6612)</b> — spin wheels, fans</li>
    <li><b>Stepper motor + driver</b> — precise steps (3D printers)</li><li><b>Relay module</b> — switch lamps, pumps</li>
    <li><b>Solenoid valve</b> — open and close water</li><li><b>OLED / TFT / e-paper</b> — show information</li></ul></div>
</div>
${IOT.quiz([
  { q: 'Bands: brown, black, red, gold. What resistor is it?', o: ['1 kΩ ±5%', '10 Ω ±5%', '102 Ω'], a: 0, why: '1, 0, then ×100 → 1000 Ω = 1 kΩ, gold = ±5%.' },
  { q: 'Which part lets a 3.3 V pin safely control a 12 V motor?', o: ['A transistor (MOSFET)', 'A capacitor', 'An LED'], a: 0, why: 'The pin drives the transistor’s gate; the transistor switches the big current.' },
  { q: 'Which LED leg goes to + (towards the supply)?', o: ['The long leg (anode)', 'The short leg (cathode)', 'Either'], a: 0, why: 'Long leg = anode = +. The flat edge on the rim marks the cathode.' }
])}`,
    init(sec) {
      const upd = () => {
        const a = +sec.querySelector('#rb1').value, b = +sec.querySelector('#rb2').value, m = +sec.querySelector('#rb3').value, t = +sec.querySelector('#rb4').value;
        sec.querySelector('#b1').setAttribute('fill', bands[a][1]); sec.querySelector('#b2').setAttribute('fill', bands[b][1]);
        sec.querySelector('#b3').setAttribute('fill', mult[m][1]); sec.querySelector('#b4').setAttribute('fill', tol[t][1]);
        sec.querySelector('#rval').innerHTML = fmtR((a * 10 + b) * mult[m][2]) + ' <small>' + tol[t][2] + '</small>';
      };
      sec.querySelectorAll('#rcode select').forEach((s) => s.addEventListener('change', upd)); upd();
      const path = sec.querySelector('#capCurve'), dot = sec.querySelector('#capDot'), tau = sec.querySelector('#capR');
      let t0 = performance.now(), raf;
      const draw = () => {
        const T = +tau.value, k = 270 / 10; // 10 s across
        sec.querySelector('#capRo').textContent = 'τ = ' + T.toFixed(1) + ' s';
        let d = 'M30 150'; for (let s = 0; s <= 10; s += 0.1) d += ` L${30 + s * k} ${150 - 114 * (1 - Math.exp(-s / T))}`;
        path.setAttribute('d', d);
        const s = Math.min(10, (performance.now() - t0) / 1000 * 2);
        dot.setAttribute('cx', 30 + s * k); dot.setAttribute('cy', 150 - 114 * (1 - Math.exp(-s / T)));
        if (s < 10) raf = requestAnimationFrame(draw);
      };
      const restart = () => { cancelAnimationFrame(raf); t0 = performance.now(); draw(); };
      tau.addEventListener('input', restart); sec.querySelector('#capGo').addEventListener('click', restart);
      new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { restart(); o.disconnect(); } }).observe(sec.querySelector('#capw'));
    },
    scene(ctx) {
      const { C } = ctx;
      const table = ctx.group();
      ctx.cyl(5, 5, 0.3, C.cream, { parent: table, y: -0.15, seg: 48 });
      const R = 3.4, items = [];
      const place = (i, g) => { const a = (i / 8) * Math.PI * 2; g.position.set(Math.sin(a) * R, 0, Math.cos(a) * R); g.rotation.y = a; table.add(g); items.push(g); return g; };
      const r = place(0, ctx.group()); ctx.resistor({ parent: r, y: 0.5, len: 1.1, bands: [C.brown, C.black, C.red, C.gold] }).scale.setScalar(1.4);
      const cap = place(1, ctx.group());
      const can = ctx.cyl(0.42, 0.42, 1.2, C.blue, { parent: cap, y: 0.75, mo: { emissive: 0 } }); ctx.box(0.12, 1.21, 0.86, C.white, { parent: cap, y: 0.75, x: 0.36, edges: false });
      ctx.cyl(0.4, 0.4, 0.04, C.silver, { parent: cap, y: 1.37 });
      ctx.cyl(0.25, 0.25, 0.08, C.yellow, { parent: cap, x: 0.9, y: 0.4, rx: Math.PI / 2 });
      const led = place(2, ctx.group()); const l = ctx.led(C.red, { parent: led, y: 0.2, r: 0.32 });
      [-0.12, 0.12].forEach((x, i) => ctx.box(0.04, i ? 0.6 : 0.4, 0.04, C.silver, { parent: led, x, y: i ? -0.1 : 0, edges: false }));
      const di = place(3, ctx.group()); ctx.cyl(0.16, 0.16, 0.8, C.black, { parent: di, y: 0.5, rz: Math.PI / 2 }); ctx.cyl(0.165, 0.165, 0.1, C.silver, { parent: di, y: 0.5, x: 0.3, rz: Math.PI / 2, edges: false });
      ctx.cyl(0.02, 0.02, 2, C.silver, { parent: di, y: 0.5, rz: Math.PI / 2, edges: false });
      const arrow = ctx.cone(0.15, 0.35, C.purple, { parent: di, y: 1.1, rz: -Math.PI / 2 });
      const tr = place(4, ctx.group()); const body = ctx.mesh(new THREE.CylinderGeometry(0.35, 0.35, 0.7, 24, 1, false, 0, Math.PI), C.black, { parent: tr, y: 0.95, ry: Math.PI / 2 });
      [-0.15, 0, 0.15].forEach((x) => ctx.box(0.04, 0.6, 0.04, C.silver, { parent: tr, x, y: 0.3, edges: false }));
      const pot = place(5, ctx.group()); ctx.cyl(0.6, 0.6, 0.35, C.blue, { parent: pot, y: 0.3 }); const knob = ctx.group({ parent: pot, y: 0.45 });
      ctx.cyl(0.18, 0.18, 0.6, C.silver, { parent: knob, y: 0.3 }); ctx.box(0.05, 0.05, 0.3, C.ink, { parent: knob, y: 0.62, z: 0.06 });
      const btn = place(6, ctx.group()); ctx.box(0.7, 0.3, 0.7, C.dark, { parent: btn, y: 0.15 }); const cap2 = ctx.cyl(0.22, 0.22, 0.25, C.pink, { parent: btn, y: 0.42 });
      const rel = place(7, ctx.group()); KIT.module(ctx, { parent: rel, part: 'relay', pcb: C.pcbBlue, w: 1.6, d: 1.1, pins: 3 });
      const names = ['Resistor', 'Capacitor', 'LED', 'Diode', 'Transistor', 'Potentiometer', 'Push button', 'Relay'];
      const lab = ctx.label([0, 2.2, R], '', { cls: 'big', color: 'var(--blue)' });
      let goal = 0, cur = 0, focus = 0;
      ctx.update((dt, t) => {
        cur += (goal - cur) * Math.min(1, dt * 3); table.rotation.y = cur;
        items.forEach((g, i) => g.position.y = i === focus ? 0.25 + Math.sin(t * 3) * 0.08 : 0);
        l.set(focus === 2 && Math.sin(t * 4) > -0.5);
        can.material.emissive.setHex(focus === 1 ? (Math.sin(t * 2) > 0 ? 0x1b3a80 : 0x000000) : 0);
        arrow.visible = focus === 3; arrow.position.x = -0.3 + ((t * 0.8) % 1) * 0.6;
        knob.rotation.y = focus === 5 ? Math.sin(t) * 2 : 0;
        cap2.position.y = focus === 6 && Math.sin(t * 5) > 0 ? 0.36 : 0.42;
        body.material.emissive && body.material.emissive.setHex(focus === 4 && Math.sin(t * 3) > 0 ? 0x2a6a2a : 0);
      });
      const desc = comps.map((c) => c[2]);
      return {
        view: { target: [0, 0.6, 0], dist: 12.5, theta: 0, phi: 1.05 },
        steps: names.map((n, i) => ({ t: n, chip: n, d: desc[i], on() { focus = i; goal = -(i / 8) * Math.PI * 2; lab.set(n); }, dur: 4.5 }))
      };
    }
  });
})();
