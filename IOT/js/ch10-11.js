/* Chapter 10: Sensing & acting. Chapter 11: UART, I2C, SPI */
(function () {
  IOT.add({
    id: 'c10', n: 10, color: 'green', level: 'Intermediate', short: 'Sensing & acting', title: 'How a board reads the world — and pushes back',
    sub: 'digital vs analog, the ADC, pull-ups, interrupts, PWM', tag: 'inside the signals',
    html: `
${IOT.kid('<b>Digital</b> is a light switch: only ON or OFF. <b>Analog</b> is a dimmer knob: any amount in between. The board has a measuring cup called an <b>ADC</b> that turns “how much voltage” into a number it can understand.')}
<div data-stage></div>
<div class="grid g2">
  <div class="card" style="--c:var(--blue)"><h4>Digital input</h4><p class="small"><code>digitalRead(pin)</code> answers 1 (HIGH) or 0 (LOW). Buttons, motion sensors, reed switches, limit switches.</p>
  <svg viewBox="0 0 300 90" style="width:100%"><path d="M10 70 H60 V20 H140 V70 H190 V20 H290" fill="none" stroke="var(--blue)" stroke-width="4"/><text x="96" y="14" font-size="15">1</text><text x="160" y="86" font-size="15">0</text></svg></div>
  <div class="card" style="--c:var(--green)"><h4>Analog input</h4><p class="small"><code>analogRead(pin)</code> answers 0–1023 (Uno) or 0–4095 (ESP32). Potentiometers, light sensors, soil sensors, microphones.</p>
  <svg viewBox="0 0 300 90" style="width:100%"><path d="M10 60 C 60 10, 100 10, 140 45 S 230 85, 290 25" fill="none" stroke="var(--green)" stroke-width="4"/></svg></div>
</div>
<h3>Pull-up resistors: never let a pin float</h3>
<div class="two">
  <div class="figure"><svg viewBox="0 0 360 240" role="img" aria-label="Button with pull-up resistor">
    <text x="40" y="26" font-size="18">3.3 V</text><path d="M60 34 V60" stroke="currentColor" stroke-width="3"/>
    <path d="M60 60 l-12 6 l24 12 l-24 12 l24 12 l-24 12 l12 6" fill="none" stroke="var(--orange)" stroke-width="3.5"/><text x="84" y="96" font-size="17">10 kΩ pull-up</text>
    <path d="M60 120 V140 H200" stroke="currentColor" stroke-width="3"/><circle cx="60" cy="140" r="5" fill="currentColor"/><rect x="200" y="122" width="120" height="36" rx="8" fill="var(--blue-s)" stroke="currentColor" stroke-width="3"/><text x="260" y="146" font-size="17" text-anchor="middle">GPIO pin</text>
    <path d="M60 140 V170 M60 170 L84 156 M60 196 V214" stroke="currentColor" stroke-width="3"/><circle cx="60" cy="170" r="4" fill="currentColor"/><circle cx="60" cy="196" r="4" fill="currentColor"/><text x="92" y="190" font-size="17">button</text>
    <path d="M40 214 H80 M48 222 H72 M55 230 H65" stroke="currentColor" stroke-width="3"/><text x="96" y="230" font-size="17">GND</text></svg>
    <figcaption>not pressed → resistor pulls pin to HIGH · pressed → pin connects to GND = LOW</figcaption></div>
  <div><p>An unconnected input “floats” and reads random 0s and 1s from electrical noise — a phantom button press! A <b>pull-up</b> resistor gently holds it HIGH until the button drags it LOW. Most chips have one built in: <code>pinMode(pin, INPUT_PULLUP)</code>.</p>
  <p><b>Debouncing:</b> metal contacts bounce for 5–20 ms, so one press can look like ten. Ignore changes for ~25 ms after the first one.</p>
  <p><b>Polling vs interrupts:</b> polling means checking the pin in every <code>loop()</code>. An <b>interrupt</b> is a doorbell: the chip jumps to your function the instant the pin changes. Keep interrupt functions tiny — just set a flag.</p></div>
</div>
<div class="widget" style="--c:var(--green)" id="adcw"><h4>Be the ADC</h4>
  <div class="ctl"><label for="adcV">Pin voltage</label><input type="range" id="adcV" min="0" max="3.3" step="0.01" value="1.21"><output id="adcVo"></output></div>
  <div class="ctl"><label for="adcB">Resolution</label><input type="range" id="adcB" min="3" max="12" step="1" value="12"><output id="adcBo"></output></div>
  <div id="adcBits" style="display:flex;flex-wrap:wrap;gap:4px;margin:10px 0"></div>
  <p><span class="readout" id="adcN"></span></p>
  <svg id="adcStair" viewBox="0 0 400 120" style="width:100%;height:120px"></svg>
  <p class="small">Each extra bit doubles the number of steps. Uno: 10 bits → 1024 steps of ≈ 4.9 mV. ESP32: 12 bits → 4096 steps of ≈ 0.8 mV (it is a bit non-linear near 0 V and 3.3 V — use <code>analogReadMilliVolts()</code> and average several readings).</p>
</div>
<div class="widget" style="--c:var(--orange)" id="pwmw"><h4>PWM: fake “half power” with fast blinking</h4>
  <div class="ctl"><label for="duty">Duty cycle</label><input type="range" id="duty" min="0" max="100" value="30"><output id="dutyo"></output></div>
  <div style="display:flex;gap:18px;align-items:center;flex-wrap:wrap"><svg id="pwmSvg" viewBox="0 0 320 90" style="flex:1 1 260px;height:90px"></svg><span class="led" id="pwmLed"></span></div>
  <p class="small">The pin switches between 0 V and 3.3 V thousands of times a second. Your eye (or a motor) only feels the <b>average</b>: 30 % ON ≈ 30 % brightness. Servos use 50 Hz with a 1–2 ms pulse to set their angle.</p>
</div>
${IOT.code('pot_dimmer.ino — read a knob, dim an LED (ESP32, Arduino core 3.x)', `<span class="k">const int</span> POT = <span class="n">34</span>;   <span class="c">// ADC1 pin, input only</span>
<span class="k">const int</span> LED = <span class="n">25</span>;

<span class="k">void</span> <span class="f">setup</span>() {
  Serial.<span class="f">begin</span>(<span class="n">115200</span>);
  <span class="f">analogReadResolution</span>(<span class="n">12</span>);           <span class="c">// 0..4095</span>
  <span class="f">ledcAttach</span>(LED, <span class="n">5000</span>, <span class="n">8</span>);           <span class="c">// 5 kHz PWM, 8-bit duty</span>
}

<span class="k">void</span> <span class="f">loop</span>() {
  <span class="k">long</span> sum = <span class="n">0</span>;
  <span class="k">for</span> (<span class="k">int</span> i = <span class="n">0</span>; i &lt; <span class="n">16</span>; i++) sum += <span class="f">analogRead</span>(POT);  <span class="c">// average = less noise</span>
  <span class="k">int</span> raw = sum / <span class="n">16</span>;
  <span class="k">int</span> duty = <span class="f">map</span>(raw, <span class="n">0</span>, <span class="n">4095</span>, <span class="n">0</span>, <span class="n">255</span>);
  <span class="f">ledcWrite</span>(LED, duty);
  Serial.<span class="f">printf</span>(<span class="s">"raw=%d  %.2f V  duty=%d\\n"</span>, raw, raw * <span class="n">3.3</span> / <span class="n">4095</span>, duty);
  <span class="f">delay</span>(<span class="n">50</span>);
}`)}
<div class="callout tip"><b>Calibrate real sensors.</b> Raw numbers rarely match real units. Measure two known points (soil in air = 0 %, in water = 100 %), then <code>map()</code> between them. Smooth noisy readings with an average or median filter.</div>
${IOT.quiz([
  { q: 'Your button input randomly flips between 0 and 1 when nobody touches it. Fix?', o: ['Add a pull-up (INPUT_PULLUP)', 'Use a longer wire', 'Increase the delay'], a: 0, why: 'A floating input picks up noise; a pull-up gives it a defined default.' },
  { q: 'A 12-bit ADC gives how many steps?', o: ['4096', '1024', '12'], a: 0, why: '2¹² = 4096 (values 0 to 4095).' },
  { q: 'PWM at 75% duty on a 3.3 V pin feels like about…', o: ['2.5 V on average', '3.3 V', '0.75 V'], a: 0, why: '0.75 × 3.3 V ≈ 2.5 V average.' }
])}`,
    init(sec) {
      const V = sec.querySelector('#adcV'), B = sec.querySelector('#adcB');
      const upd = () => {
        const v = +V.value, b = +B.value, max = Math.pow(2, b) - 1, n = Math.round((v / 3.3) * max);
        sec.querySelector('#adcVo').textContent = v.toFixed(2) + ' V'; sec.querySelector('#adcBo').textContent = b + ' bits';
        sec.querySelector('#adcN').innerHTML = n + ' <small>of ' + max + ' · step ' + ((3.3 / (max + 1)) * 1000).toFixed(1) + ' mV</small>';
        sec.querySelector('#adcBits').innerHTML = n.toString(2).padStart(b, '0').split('').map((x, i) => `<span style="width:28px;height:34px;display:grid;place-items:center;border:2px solid var(--ink);border-radius:6px;font-family:JetBrains Mono;background:${x === '1' ? 'var(--green)' : 'var(--paper2)'};color:${x === '1' ? '#10291c' : 'var(--muted)'}">${x}</span>`).join('');
        const steps = Math.min(64, max + 1); let d = 'M0 115';
        for (let i = 0; i < steps; i++) { const y = 115 - (i / (steps - 1)) * 105; d += ` L${(i / steps) * 400} ${y} L${((i + 1) / steps) * 400} ${y}`; }
        sec.querySelector('#adcStair').innerHTML = `<path d="M0 115 L400 10" stroke="var(--muted)" stroke-dasharray="5 5" stroke-width="2"/><path d="${d}" fill="none" stroke="var(--green)" stroke-width="3"/><circle cx="${(v / 3.3) * 400}" cy="${115 - (v / 3.3) * 105}" r="7" fill="var(--pink)" stroke="currentColor" stroke-width="2"/>`;
      };
      V.addEventListener('input', upd); B.addEventListener('input', upd); upd();
      const D = sec.querySelector('#duty');
      const pw = () => {
        const d = +D.value; sec.querySelector('#dutyo').textContent = d + ' %';
        let p = 'M0 80'; for (let i = 0; i < 4; i++) { const x = i * 80; p += ` L${x} 80 L${x} 15 L${x + 0.8 * d} 15 L${x + 0.8 * d} 80 L${x + 80} 80`; }
        sec.querySelector('#pwmSvg').innerHTML = `<path d="${p}" fill="none" stroke="var(--orange)" stroke-width="3"/><path d="M0 ${80 - 0.65 * d} H320" stroke="var(--pink)" stroke-dasharray="6 5" stroke-width="2"/><text x="250" y="${74 - 0.65 * d}" font-size="14" fill="var(--pink)">average</text>`;
        const led = sec.querySelector('#pwmLed'); led.style.background = `rgba(255,201,40,${0.15 + d / 118})`; led.style.boxShadow = d > 3 ? `0 0 ${d / 2.5}px rgba(255,201,40,${d / 100})` : 'none';
      };
      D.addEventListener('input', pw); pw();
    },
    scene(ctx) {
      const { C } = ctx;
      const bb = KIT.breadboard(ctx, { z: 1 });
      const esp = KIT.esp32(ctx, { y: 0.75, z: 0.2, s: 0.95 });
      const pot = ctx.group({ x: -2.8, y: 0.35, z: 2.6 }); ctx.cyl(0.5, 0.5, 0.3, C.blue, { parent: pot, y: 0.15 }); const knob = ctx.group({ parent: pot, y: 0.3 }); ctx.cyl(0.16, 0.16, 0.6, C.silver, { parent: knob, y: 0.3 }); ctx.box(0.05, 0.06, 0.28, C.ink, { parent: knob, y: 0.62, z: 0.05 });
      const btn = ctx.group({ x: 0, y: 0.35, z: 2.7 }); ctx.box(0.6, 0.25, 0.6, C.dark, { parent: btn, y: 0.12 }); const cap = ctx.cyl(0.2, 0.2, 0.2, C.pink, { parent: btn, y: 0.35 });
      const led = ctx.led(C.yellow, { x: 2.8, y: 0.35, z: 2.7, r: 0.25 });
      const wPot = ctx.wire([[-2.8, 0.7, 2.3], [-2.4, 1.6, 1.6], [-1.6, 1.1, 1.4]], C.green, { r: 0.04 });
      const wBtn = ctx.wire([[0, 0.7, 2.4], [0, 1.5, 1.9], [0.4, 1.1, 1.4]], C.blue, { r: 0.04 });
      const wLed = ctx.wire([[2.8, 0.7, 2.4], [2.4, 1.6, 1.8], [1.4, 1.1, 1.4]], C.orange, { r: 0.04 });
      const scope = ctx.canvasPlane(6.4, 2.6, 640, 260, () => {}, { y: 3.6, z: -1.4, rx: -0.15 });
      ctx.box(6.7, 2.9, 0.15, C.dark, { y: 3.6, z: -1.5, rx: -0.15 });
      const hist = []; let mode = 0, pressed = 0, duty = 0.3;
      const fPot = ctx.flow(wPot.curve, { color: C.green, n: 4, speed: 0.6 }), fBtn = ctx.flow(wBtn.curve, { color: C.blue, n: 4, speed: 0.6 }), fLed = ctx.flow(wLed.curve, { color: C.orange, n: 4, speed: 0.6, reverse: true });
      const lab = ctx.label([0, 5.2, -1.4], '', { cls: 'big', color: 'var(--green)' });
      const vL = ctx.label(pot, '', { dy: 1.0, color: 'var(--green)' }), bL = ctx.label(btn, '', { dy: 0.8, color: 'var(--blue)' }), lL = ctx.label(led, '', { dy: 0.9, color: 'var(--orange)' });
      ctx.update((dt, t) => {
        let v = 0;
        if (mode === 0) { pressed = (t % 2.4) > 1.4 ? 1 : 0; cap.position.y = pressed ? 0.27 : 0.35; v = pressed ? 0 : 1; bL.set(`digitalRead → <b>${pressed ? 0 : 1}</b>`); }
        if (mode === 1) { const a = (Math.sin(t * 0.8) + 1) / 2; knob.rotation.y = -a * 4.5; v = a; vL.set(`${(a * 3.3).toFixed(2)} V → <b>${Math.round(a * 4095)}</b>`); }
        if (mode === 2) { duty = (Math.sin(t * 0.7) + 1) / 2; const on = ((t * 3) % 1) < duty; v = on ? 1 : 0; led.set(true, duty * 1.2); lL.set(`PWM duty <b>${Math.round(duty * 100)}%</b>`); }
        if (mode === 3) { const a = (Math.sin(t * 0.8) + 1) / 2; knob.rotation.y = -a * 4.5; duty = a; v = a; led.set(true, a * 1.2); vL.set(`<b>${Math.round(a * 4095)}</b>`); lL.set(`duty <b>${Math.round(a * 255)}</b>/255`); }
        hist.push(v); if (hist.length > 200) hist.shift();
        scope.redraw((g, W, H) => {
          g.fillStyle = '#0d1020'; g.fillRect(0, 0, W, H);
          g.strokeStyle = 'rgba(255,255,255,.12)'; g.lineWidth = 1;
          for (let x = 0; x < W; x += 40) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); }
          for (let y = 0; y < H; y += 40) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
          g.strokeStyle = ['#5b8cff', '#35e094', '#ff9442', '#ffd84d'][mode]; g.lineWidth = 5; g.beginPath();
          hist.forEach((h, i) => { const x = (i / 200) * W, y = H - 30 - h * (H - 60); i ? g.lineTo(x, y) : g.moveTo(x, y); });
          g.stroke();
          g.fillStyle = '#fff'; g.font = 'bold 26px sans-serif'; g.fillText(['digital pin: 0 or 1', 'analog pin: any level', 'PWM output: fast on/off', 'knob → LED brightness'][mode], 20, 36);
          g.fillText('3.3 V', W - 90, 40); g.fillText('0 V', W - 60, H - 14);
        });
      });
      const set = (m) => { mode = m; fBtn.set(m === 0); fPot.set(m === 1 || m === 3); fLed.set(m >= 2); bL.show(m === 0); vL.show(m === 1 || m === 3); lL.show(m >= 2); if (m < 2) led.set(false); hist.length = 0; };
      return {
        view: { target: [0, 1.8, 0.8], dist: 12, theta: 0.2, phi: 1.05 },
        steps: [
          { t: 'Digital input: a button', chip: 'Digital', d: 'Released → the pull-up holds the pin at 3.3 V (1). Pressed → the pin is tied to GND (0). The screen shows a square wave.', on() { set(0); } },
          { t: 'Analog input: a knob', chip: 'Analog', d: 'Turning the potentiometer slides the voltage anywhere between 0 and 3.3 V. The ADC turns it into 0…4095.', on() { set(1); } },
          { t: 'PWM output: dimming', chip: 'PWM', d: 'The pin flicks between 0 and 3.3 V very fast. The longer it stays ON (duty cycle), the brighter the LED looks.', on() { set(2); } },
          { t: 'Put it together', chip: 'Combine', d: 'Read the knob (input) → map 0…4095 to 0…255 → write PWM (output). That is the code example below!', on() { set(3); }, dur: 7 }
        ]
      };
    }
  });

  /* ------------------------------------------------------------------ */
  IOT.add({
    id: 'c11', n: 11, color: 'purple', level: 'Intermediate', short: 'UART, I²C, SPI', title: 'How chips talk: UART, I²C and SPI',
    sub: 'moving bytes between a board and its modules', tag: 'three buses, live',
    html: `
${IOT.kid('<b>UART</b> is two friends with two tin-can phones — each talks into the other’s ear. <b>I²C</b> is a classroom: the teacher calls out a student’s number and only that student answers. <b>SPI</b> is a teacher who taps one student on the shoulder and they chat super fast.')}
<div data-stage></div>
<div class="tbl scroll"><table class="stack"><thead><tr><th></th><th>UART</th><th>I²C</th><th>SPI</th></tr></thead><tbody>
<tr><td><b>Wires</b></td><td>TX, RX (+GND)</td><td>SDA, SCL (+GND)</td><td>MOSI, MISO, SCK, one CS per device</td></tr>
<tr><td><b>Devices</b></td><td>2 (point to point)</td><td>up to ~100+ on one pair (by address)</td><td>1 controller, many peripherals</td></tr>
<tr><td><b>Clock</b></td><td>none — both agree on baud rate</td><td>shared clock line</td><td>shared clock line</td></tr>
<tr><td><b>Typical speed</b></td><td>9,600 – 115,200 bit/s (up to Mbit)</td><td>100 kHz, 400 kHz, 1 MHz</td><td>1 – 80 MHz</td></tr>
<tr><td><b>Used for</b></td><td>GPS, GSM/LTE modems, debug logs, other boards</td><td>BME280 (0x76), OLED (0x3C), RTC, IMU</td><td>TFT screens, SD cards, LoRa radios, fast ADCs</td></tr>
</tbody></table></div>
<div class="widget" style="--c:var(--pink)" id="uartw"><h4>UART: see a letter travel</h4>
  <div class="ctl"><label for="uch">Type a character</label><input type="text" id="uch" maxlength="1" value="A" style="width:80px;text-align:center;font-size:22px"><output id="ucho"></output></div>
  <svg id="uartSvg" viewBox="0 0 560 150" style="width:100%"></svg>
  <p class="small">Idle = HIGH. A <b>start bit</b> (LOW) says “here comes a byte”, then 8 data bits <b>least-significant first</b>, then a HIGH <b>stop bit</b>. At 115,200 baud each bit lasts ≈ 8.7 µs. Both sides must use the same baud rate — otherwise you see garbage like <code>⸮⸮⸮</code> in the Serial Monitor.</p>
</div>
<h3>An I²C conversation</h3>
<div class="figure scroll"><svg viewBox="0 0 900 170" style="min-width:640px;width:100%" role="img" aria-label="I2C transaction: start, address, write bit, ack, register, ack, repeated start, read data, nack, stop">
  ${[['S', 'START', 'var(--green)', 60], ['0x76', 'address', 'var(--purple)', 120], ['W', 'write', 'var(--blue)', 40], ['A', 'ACK', 'var(--yellow)', 40], ['0xFA', 'register', 'var(--purple)', 110], ['A', 'ACK', 'var(--yellow)', 40], ['Sr', 'restart', 'var(--green)', 50], ['0x76', 'address', 'var(--purple)', 110], ['R', 'read', 'var(--blue)', 40], ['A', 'ACK', 'var(--yellow)', 40], ['0x7E', 'data', 'var(--pink)', 100], ['N', 'NACK', 'var(--orange)', 50], ['P', 'STOP', 'var(--red)', 50]]
    .reduce((acc, [t, l, c, w]) => { acc.s += `<rect x="${acc.x}" y="40" width="${w}" height="54" fill="${c}" opacity=".85" stroke="currentColor" stroke-width="2.5"/><text x="${acc.x + w / 2}" y="74" text-anchor="middle" font-size="18" fill="#fff" font-family="JetBrains Mono">${t}</text><text x="${acc.x + w / 2}" y="118" text-anchor="middle" font-size="13">${l}</text>`; acc.x += w; return acc; }, { s: '', x: 20 }).s}
  <text x="20" y="28" font-size="17">controller (ESP32) → sensor</text><text x="20" y="150" class="t-note" font-size="20" fill="var(--purple)">“sensor 0x76, I want register 0xFA… now tell me” → “here’s 0x7E”</text>
</svg></div>
<div class="grid g2">
  <div class="card" style="--c:var(--purple)"><h4>I²C must-knows</h4><ul class="small"><li>SDA and SCL need <b>pull-up resistors</b> (2.2–10 kΩ, usually already on the module).</li><li>Every device has a 7-bit <b>address</b>; two identical sensors need an address-select pin.</li><li>Run an <b>I²C scanner</b> sketch to list the addresses on your bus.</li><li>Keep wires short (under ~1 m) at 400 kHz.</li></ul></div>
  <div class="card" style="--c:var(--blue)"><h4>SPI must-knows</h4><ul class="small"><li><b>MOSI</b> controller out → peripheral in, <b>MISO</b> the other way, <b>SCK</b> the clock.</li><li>Each device gets its own <b>CS</b> (chip select) pin; LOW = “you’re talking”.</li><li>Full-duplex: sends and receives at the same time.</li><li>Check the device’s <b>SPI mode</b> (0–3) and max clock.</li></ul></div>
</div>
${IOT.code('i2c_scanner.ino', `<span class="k">#include</span> <span class="s">&lt;Wire.h&gt;</span>
<span class="k">void</span> <span class="f">setup</span>() {
  Serial.<span class="f">begin</span>(<span class="n">115200</span>);
  Wire.<span class="f">begin</span>(<span class="n">21</span>, <span class="n">22</span>);                       <span class="c">// SDA, SCL on ESP32</span>
  <span class="k">for</span> (<span class="k">byte</span> a = <span class="n">1</span>; a &lt; <span class="n">127</span>; a++) {
    Wire.<span class="f">beginTransmission</span>(a);
    <span class="k">if</span> (Wire.<span class="f">endTransmission</span>() == <span class="n">0</span>) Serial.<span class="f">printf</span>(<span class="s">"found 0x%02X\\n"</span>, a);
  }
}
<span class="k">void</span> <span class="f">loop</span>() {}`)}
<div class="grid g4">
  <div class="sticky" style="--s:var(--green-s)"><h4>1-Wire</h4>One data wire for many DS18B20 temperature probes.</div>
  <div class="sticky" style="--s:var(--orange-s)"><h4>RS-485 / Modbus</h4>Long (up to ~1 km) noise-proof industrial wiring.</div>
  <div class="sticky" style="--s:var(--blue-s)"><h4>CAN bus</h4>Robust shared bus inside cars, robots and machines.</div>
  <div class="sticky" style="--s:var(--pink-s)"><h4>USB</h4>Fast plug-and-play; the ESP32-S3 has it built in.</div>
</div>
${IOT.quiz([
  { q: 'You want a BME280 and an OLED on the same two wires. Which bus?', o: ['I²C', 'UART', 'SPI with one CS'], a: 0, why: 'I²C shares SDA/SCL; each device answers to its own address (0x76, 0x3C).' },
  { q: 'Garbage characters in the Serial Monitor usually mean…', o: ['Baud rates don’t match', 'The board is broken', 'Wrong I²C address'], a: 0, why: 'Set Serial.begin(115200) and the monitor to 115200.' }
])}`,
    init(sec) {
      const inp = sec.querySelector('#uch');
      const draw = () => {
        const ch = inp.value || ' ', code = ch.charCodeAt(0) & 255, bits = [];
        for (let i = 0; i < 8; i++) bits.push((code >> i) & 1);
        sec.querySelector('#ucho').textContent = '0x' + code.toString(16).toUpperCase().padStart(2, '0') + ' = ' + code.toString(2).padStart(8, '0');
        const seq = [1, 0, ...bits, 1, 1], w = 560 / seq.length; let d = '';
        seq.forEach((b, i) => { const y = b ? 30 : 90; d += (i ? ` L${i * w} ${y}` : `M0 ${y}`) + ` L${(i + 1) * w} ${y}`; });
        const lbl = ['idle', 'start', ...bits.map((b, i) => 'b' + i), 'stop', 'idle'];
        sec.querySelector('#uartSvg').innerHTML = `<path d="${d}" fill="none" stroke="var(--pink)" stroke-width="4"/>` + seq.map((b, i) => `<text x="${i * w + w / 2}" y="${b ? 22 : 82}" text-anchor="middle" font-size="16" font-family="JetBrains Mono">${i > 1 && i < 10 ? b : ''}</text><text x="${i * w + w / 2}" y="126" text-anchor="middle" font-size="13" fill="var(--muted)">${lbl[i]}</text>`).join('') + `<path d="M${w} 140 H${w * 2}" stroke="var(--green)" stroke-width="4"/><path d="M${w * 2} 140 H${w * 10}" stroke="var(--purple)" stroke-width="4"/>`;
      };
      inp.addEventListener('input', draw); draw();
    },
    scene(ctx) {
      const { C } = ctx;
      ctx.box(16, 0.2, 9, C.cream, { y: -0.1 });
      const esp = KIT.esp32(ctx, { y: 0.45, s: 1.1 });
      const gps = KIT.module(ctx, { x: -6, y: 0.4, z: -1.5, pcb: C.blue, w: 2, d: 1.8, pins: 4, part: 'chip', label: 'GPS' });
      const bme = KIT.module(ctx, { x: 5.8, y: 0.4, z: -2.6, pcb: C.purple, w: 1.4, d: 1.2, pins: 4, part: 'chip', label: '0x76' });
      const oled = KIT.oled(ctx, { x: 5.8, y: 0.4, z: 0.6, s: 0.7, draw: (g, W, H) => { g.fillStyle = '#000'; g.fillRect(0, 0, W, H); g.fillStyle = '#9ff'; g.font = 'bold 34px monospace'; g.fillText('24.6°C', 20, 60); g.font = '20px monospace'; g.fillText('I2C 0x3C', 20, 100); } });
      const tft = KIT.tft(ctx, { x: -0.6, y: 0.4, z: 4.6, s: 0.7, draw: (g, W, H) => { const gr = g.createLinearGradient(0, 0, W, H); gr.addColorStop(0, '#2f6df6'); gr.addColorStop(1, '#ff3d7f'); g.fillStyle = gr; g.fillRect(0, 0, W, H); g.fillStyle = '#fff'; g.font = 'bold 40px sans-serif'; g.fillText('SPI TFT', 60, 130); } });
      const mk = (pts, col) => ctx.wire(pts, col, { r: 0.05 });
      const ux = [mk([[-2.2, 0.8, -1.4], [-4, 1.6, -1.6], [-5.5, 0.8, -1.2]], C.pink), mk([[-2.2, 0.8, -1.0], [-4, 1.2, -0.9], [-5.5, 0.8, -1.8]], C.orange)];
      const sda = mk([[1.4, 0.8, -1.4], [3.4, 1.8, -1.8], [5.6, 0.8, -2.1], [5.6, 1.0, -0.6], [5.6, 0.7, 0.0]], C.purple);
      const scl = mk([[1.2, 0.8, -1.6], [3.4, 2.2, -2.2], [6.0, 0.8, -2.1], [6.0, 1.0, -0.6], [6.0, 0.7, 0.0]], C.teal);
      const spi = [[C.blue, -0.6], [C.green, -0.2], [C.yellow, 0.2], [C.red, 0.6]].map(([c, o]) => mk([[0.6 + o, 0.8, 1.6], [0.0 + o, 1.6, 2.8], [-1.8 + o * 1.2, 0.6, 3.4]], c));
      const bits = (curve, n, col, rev) => ctx.flow(curve, { color: col, n, speed: 0.35, shape: 'box', size: 0.1, reverse: rev });
      const F = {
        uTx: bits(ux[0].curve, 5, C.yellow), uRx: bits(ux[1].curve, 5, C.teal, true),
        sda: bits(sda.curve, 6, C.yellow), scl: ctx.flow(scl.curve, { color: C.white, n: 12, speed: 0.6, size: 0.07 }),
        mosi: bits(spi[0].curve, 6, C.yellow), miso: bits(spi[1].curve, 6, C.pink, true), sck: ctx.flow(spi[2].curve, { color: C.white, n: 12, speed: 0.9, size: 0.06 })
      };
      const L = {
        u: ctx.label([-4, 2.0, -1.3], '<b>UART</b><small>TX → RX, RX ← TX</small>', { color: 'var(--pink)' }),
        i: ctx.label([3.4, 2.6, -2.0], '<b>I²C</b><small>SDA data · SCL clock</small>', { color: 'var(--purple)' }),
        s: ctx.label([0, 2.1, 2.8], '<b>SPI</b><small>MOSI · MISO · SCK · CS</small>', { color: 'var(--blue)' }),
        addr: ctx.label(bme, '', { dy: 0.9, color: 'var(--purple)' }), oledA: ctx.label(oled, '', { dy: 0.9, color: 'var(--purple)' }),
        cs: ctx.label(tft, '<b>CS = LOW</b><small>“you’re selected”</small>', { dy: 0.9, color: 'var(--red)' })
      };
      let mode = 0, ti = 0;
      const setMode = (m) => {
        mode = m;
        F.uTx.set(m === 0 || m === 3); F.uRx.set(m === 0 || m === 3); F.sda.set(m === 1 || m === 3); F.scl.set(m === 1 || m === 3);
        F.mosi.set(m === 2 || m === 3); F.miso.set(m === 2 || m === 3); F.sck.set(m === 2 || m === 3);
        L.u.show(m === 0 || m === 3); L.i.show(m === 1 || m === 3); L.s.show(m === 2 || m === 3); L.addr.show(m === 1); L.oledA.show(m === 1); L.cs.show(m === 2);
      };
      ctx.update((dt, t) => {
        if (mode === 1) {
          const who = Math.floor(t / 1.6) % 2;
          L.addr.set(who ? '0x76: <small>(not me, quiet)</small>' : '<b>0x76: ACK! here is 24.6 °C</b>');
          L.oledA.set(who ? '<b>0x3C: ACK! drawing…</b>' : '0x3C: <small>(not me, quiet)</small>');
          bme.position.y = 0.4 + (who ? 0 : 0.15); oled.position.y = 0.4 + (who ? 0.15 : 0);
        } else { bme.position.y = oled.position.y = 0.4; }
      });
      return {
        view: { target: [0, 0.8, 0.5], dist: 17, theta: 0.15, phi: 0.95 },
        steps: [
          { t: 'UART: two one-way wires', chip: 'UART', d: 'The ESP32’s TX wire goes into the GPS’s RX, and the GPS’s TX comes back into the ESP32’s RX. Bits (cubes) travel both ways at the agreed baud rate.', on() { setMode(0); }, view: { target: [-4, 0.8, -1.2], dist: 9 } },
          { t: 'I²C: one shared pair, many devices', chip: 'I²C', d: 'The ESP32 drives the clock (white dots on SCL) and calls an address on SDA. Only the module with that address answers with ACK; the other stays quiet.', on() { setMode(1); }, view: { target: [4.5, 0.8, -1.0], dist: 9 } },
          { t: 'SPI: fast, with a chip-select', chip: 'SPI', d: 'CS goes LOW to pick the screen. On every clock tick a bit goes out on MOSI and another comes back on MISO at the same time — tens of millions per second.', on() { setMode(2); }, view: { target: [-0.6, 0.8, 3.0], dist: 9 } },
          { t: 'All three at once', chip: 'All', d: 'A real project mixes them: GPS on UART, sensors and a small OLED on I²C, a big colour screen on SPI. Each module has its own wires, but they all share GND.', on() { setMode(3); } }
        ]
      };
    }
  });
})();
