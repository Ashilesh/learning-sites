/* Chapter 8: Meet the boards. Chapter 9: Pins decoded */
(function () {
  const boards = [
    ['Arduino Uno R3', 'ATmega328P, 8-bit, 16 MHz', '2 KB RAM · 32 KB flash', '5 V', 'none', '14 digital (6 PWM), 6 analog 10-bit', 'learning electronics, simple gadgets'],
    ['ESP32 DevKit', 'dual-core 32-bit, 240 MHz', '520 KB RAM · 4 MB flash', '3.3 V', 'Wi-Fi + Bluetooth (Classic + BLE)', '≈25 usable GPIO, 18 ADC 12-bit, 2 DAC, touch', 'most IoT projects'],
    ['ESP8266 NodeMCU', 'single-core 80/160 MHz', '≈80 KB RAM · 4 MB flash', '3.3 V', 'Wi-Fi', '≈11 GPIO, 1 ADC', 'cheap Wi-Fi sensors (older)'],
    ['Raspberry Pi Pico W', 'RP2040 dual-core 133 MHz', '264 KB RAM · 2 MB flash', '3.3 V', 'Wi-Fi + Bluetooth', '26 GPIO, 3 ADC 12-bit, PIO', 'MicroPython, precise timing'],
    ['Raspberry Pi 4 / 5', 'quad-core 64-bit, 1.5–2.4 GHz', '1–16 GB RAM · microSD / SSD', '3.3 V', 'Wi-Fi, Bluetooth, Ethernet', '26 GPIO on 40-pin header, no ADC', 'gateways, cameras, AI, dashboards']
  ];
  IOT.add({
    id: 'c08', n: 8, color: 'purple', level: 'Beginner → Intermediate', short: 'Meet the boards', title: 'Arduino, ESP32, Raspberry Pi',
    sub: 'tiny brains for your things — and how to pick one', tag: 'board turntable',
    html: `
${IOT.kid('An <b>Arduino</b> is like a trusty calculator brain — simple and never crashes. An <b>ESP32</b> is the same kind of brain but with a walkie-talkie built in (Wi-Fi + Bluetooth). A <b>Raspberry Pi</b> is a whole tiny computer, like a laptop without a screen.')}
<div data-stage></div>
<div class="grid g2">
  <div class="card" style="--c:var(--teal)"><h4>Microcontroller (MCU)</h4><p class="small">One chip with CPU, memory and pins. Runs <b>one program</b> directly, no operating system. Starts in milliseconds, sips power, reacts in microseconds.</p><p class="note" style="margin:0">Arduino, ESP32, Pico</p></div>
  <div class="card" style="--c:var(--pink)"><h4>Single-board computer (SBC)</h4><p class="small">A full computer running <b>Linux</b>: files, Wi-Fi, Python, databases, cameras, AI. Takes ~20 s to boot, uses watts not milliwatts, needs a proper shutdown.</p><p class="note" style="margin:0">Raspberry Pi 4/5</p></div>
</div>
<div class="tbl scroll"><table class="stack"><thead><tr><th>Board</th><th>Brain</th><th>Memory</th><th>Logic</th><th>Wireless</th><th>Pins</th><th>Best for</th></tr></thead><tbody>
${boards.map((b) => `<tr>${b.map((c, i) => `<td>${i ? c : '<b>' + c + '</b>'}</td>`).join('')}</tr>`).join('')}
</tbody></table></div>
<h3>How a microcontroller runs your code</h3>
<div class="two">
  <div class="figure"><svg viewBox="0 0 400 300" role="img" aria-label="setup runs once, loop runs forever">
    <rect x="120" y="14" width="160" height="44" rx="12" fill="var(--yellow)" stroke="currentColor" stroke-width="3"/><text x="200" y="43" text-anchor="middle" font-size="20" fill="#1f2335">power on / reset</text>
    <path d="M200 58 V84" stroke="currentColor" stroke-width="3" marker-end="url(#ar8)"/>
    <rect x="120" y="88" width="160" height="44" rx="12" fill="var(--teal)" stroke="currentColor" stroke-width="3"/><text x="200" y="117" text-anchor="middle" font-size="20" fill="#fff">setup() — once</text>
    <path d="M200 132 V160" stroke="currentColor" stroke-width="3"/>
    <rect x="120" y="164" width="160" height="44" rx="12" fill="var(--pink)" stroke="currentColor" stroke-width="3"/><text x="200" y="193" text-anchor="middle" font-size="20" fill="#fff">loop() — forever</text>
    <path d="M280 186 C 360 186, 360 260, 200 260 C 40 260, 40 186, 120 186" fill="none" stroke="var(--pink)" stroke-width="4" stroke-dasharray="8 7"><animate attributeName="stroke-dashoffset" from="60" to="0" dur="1.2s" repeatCount="indefinite"/></path>
    <text x="200" y="290" text-anchor="middle" class="t-note" font-size="22" fill="var(--pink)">read → decide → act → repeat</text>
    <defs><marker id="ar8" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0 L10 5 L0 10z" fill="currentColor"/></marker></defs>
  </svg></div>
  <div>${IOT.code('blink.ino — the “hello world” of hardware', `<span class="k">const int</span> LED = <span class="n">2</span>;            <span class="c">// ESP32 DevKit blue LED</span>

<span class="k">void</span> <span class="f">setup</span>() {
  <span class="f">pinMode</span>(LED, OUTPUT);       <span class="c">// this pin will talk</span>
}

<span class="k">void</span> <span class="f">loop</span>() {
  <span class="f">digitalWrite</span>(LED, HIGH);   <span class="c">// 3.3 V → LED on</span>
  <span class="f">delay</span>(<span class="n">500</span>);
  <span class="f">digitalWrite</span>(LED, LOW);    <span class="c">// 0 V → LED off</span>
  <span class="f">delay</span>(<span class="n">500</span>);
}`)}
  <p class="small"><b>Flash</b> keeps your program when power is off (like a book). <b>RAM</b> is scratch paper that is wiped at every restart.</p></div>
</div>
<div class="widget" style="--c:var(--purple)" id="pick"><h4>Which board should I use?</h4>
  <div class="pill-row" data-q="wifi"><b style="width:100%">Does it need Wi-Fi or Bluetooth?</b><button class="pill" data-v="1">Yes</button><button class="pill" data-v="0">No</button></div>
  <div class="pill-row" data-q="linux"><b style="width:100%">Camera, AI, a database or a desktop?</b><button class="pill" data-v="1">Yes</button><button class="pill" data-v="0">No</button></div>
  <div class="pill-row" data-q="batt"><b style="width:100%">Must it run on batteries for months?</b><button class="pill" data-v="1">Yes</button><button class="pill" data-v="0">No</button></div>
  <p class="readout" id="pickOut" style="font-size:30px">Answer the three questions</p><p class="small" id="pickWhy"></p>
</div>
<h3>The ESP32 family</h3>
<div class="grid g4">
  <div class="sticky" style="--s:var(--blue-s)"><h4>ESP32 (classic)</h4>Dual-core, Wi-Fi + Bluetooth Classic + BLE. The all-rounder in this guide.</div>
  <div class="sticky" style="--s:var(--pink-s)"><h4>ESP32-S3</h4>Dual-core with vector instructions for AI, native USB, camera projects.</div>
  <div class="sticky" style="--s:var(--green-s)"><h4>ESP32-C3</h4>Single-core RISC-V, Wi-Fi + BLE, tiny and cheap.</div>
  <div class="sticky" style="--s:var(--purple-s)"><h4>ESP32-C6 / H2</h4>Thread and Zigbee radios for Matter smart-home devices (C6 adds Wi-Fi 6).</div>
</div>
${IOT.quiz([
  { q: 'A doorbell that streams video and runs face recognition. Best brain?', o: ['Raspberry Pi (or ESP32-S3 for a simple camera)', 'Arduino Uno', 'A potentiometer'], a: 0, why: 'Video and AI need lots of RAM and CPU — a Linux SBC fits.' },
  { q: 'What runs again and again forever in an Arduino sketch?', o: ['setup()', 'loop()', 'pinMode()'], a: 1, why: 'setup() runs once at power-up; loop() repeats forever.' }
])}`,
    init(sec) {
      const st = {};
      const w = sec.querySelector('#pick');
      w.addEventListener('click', (e) => {
        const b = e.target.closest('.pill'); if (!b) return;
        const row = b.closest('[data-q]'); row.querySelectorAll('.pill').forEach((p) => p.classList.toggle('on', p === b));
        st[row.dataset.q] = +b.dataset.v;
        if (Object.keys(st).length < 3) return;
        let r, why;
        if (st.linux) { r = 'Raspberry Pi 4 / 5'; why = 'Linux gives you cameras, Python, databases and AI. Pair it with an ESP32 for battery sensors.'; if (st.batt) why += ' Note: a Pi drains batteries in hours — keep it plugged in.'; }
        else if (st.wifi && st.batt) { r = 'ESP32-C3 / ESP32 with deep sleep'; why = 'Wake up, measure, send, sleep again. Or use BLE / LoRa radios that sip less power than Wi-Fi.'; }
        else if (st.wifi) { r = 'ESP32 DevKit'; why = 'Wi-Fi and Bluetooth built in, lots of pins, huge community. The default IoT choice.'; }
        else if (st.batt) { r = 'Arduino Pro Mini / Pico (no radio)'; why = 'Low-power microcontroller; add a radio later if needed.'; }
        else { r = 'Arduino Uno'; why = '5 V, sturdy, perfect for learning electronics without networking.'; }
        sec.querySelector('#pickOut').textContent = r; sec.querySelector('#pickWhy').textContent = why;
      });
    },
    scene(ctx) {
      const { C } = ctx;
      const tt = ctx.group();
      ctx.cyl(7.2, 7.2, 0.3, C.cream, { parent: tt, y: -0.15, seg: 56 });
      const uno = KIT.uno(ctx, { parent: tt, z: 3.6 });
      const esp = KIT.esp32(ctx, { parent: tt, x: 3.6, ry: Math.PI / 2 });
      const pi = KIT.rpi(ctx, { parent: tt, z: -3.8, ry: Math.PI, s: 0.85 });
      const pico = KIT.pico(ctx, { parent: tt, x: -3.8, ry: -Math.PI / 2 });
      const L = [];
      const lab = (obj, html, color, dy = 0.6) => { const l = ctx.label(obj, html, { dy, color, hidden: true }); L.push(l); return l; };
      const sets = {
        uno: [lab(uno.mcu, '<b>ATmega328P</b><small>the brain</small>', 'var(--teal)', 0.7), lab(uno.usb, '<b>USB-B</b><small>power + code</small>', 'var(--blue)', 0.9), lab(uno.jack, '<b>barrel jack</b><small>7–12 V in</small>', 'var(--ink)', 0.9), lab(uno.xtal, '<b>16 MHz crystal</b><small>heartbeat clock</small>', 'var(--orange)'), lab(uno.l13, '<b>“L” LED on pin 13</b>', 'var(--orange)', 0.4)],
        esp: [lab(esp.shield, '<b>ESP32 module</b><small>2 CPUs + Wi-Fi + Bluetooth under the metal can</small>', 'var(--blue)', 0.5), lab(esp.antenna, '<b>PCB antenna</b><small>keep metal away</small>', 'var(--teal)', 0.4), lab(esp.usb, '<b>micro-USB</b>', 'var(--ink)', 0.4), lab(esp.getObjectByName('usbchip'), '<b>USB-to-serial chip</b><small>CP2102 / CH340</small>', 'var(--purple)', 0.4), lab(esp.getObjectByName('regulator'), '<b>3.3 V regulator</b>', 'var(--red)', 0.4), lab(esp.getObjectByName('BOOT'), '<b>BOOT</b><small>hold for upload mode</small>', 'var(--pink)', 0.5), lab(esp.getObjectByName('EN'), '<b>EN</b><small>reset button</small>', 'var(--pink)', 0.5)],
        pi: [lab(pi.soc, '<b>BCM2711 SoC</b><small>quad-core 64-bit</small>', 'var(--pink)', 0.5), lab(pi.eth, '<b>Ethernet + USB</b>', 'var(--blue)', 1.0), lab(pi.strip, '<b>40-pin GPIO header</b><small>3.3 V logic</small>', 'var(--orange)', 0.6), lab(pi.usbc, '<b>USB-C power</b><small>5 V 3 A</small>', 'var(--red)', 0.5)],
        pico: [lab(pico, '<b>Pico: RP2040</b><small>dual-core, 3.3 V, programmable PIO</small>', 'var(--green)', 0.8)]
      };
      const show = (k) => { L.forEach((l) => l.show(false)); (sets[k] || []).forEach((l) => l.show(true)); };
      let goal = 0, cur = 0;
      ctx.update((dt, t) => {
        cur += (goal - cur) * Math.min(1, dt * 2.5); tt.rotation.y = cur;
        esp.blueLed.set(Math.sin(t * 5) > 0); uno.l13.set(Math.sin(t * 3) > 0); uno.pwrLed.set(true); esp.pwrLed.set(true);
      });
      return {
        view: { target: [0, 0.3, 3.0], dist: 15, theta: 0, phi: 0.82 },
        steps: [
          { t: 'Arduino Uno R3', chip: 'Uno', d: 'The classic 5 V learning board. One 8-bit chip, 16 MHz, 14 digital + 6 analog pins in black headers you plug wires into.', on() { goal = 0; show('uno'); } },
          { t: 'ESP32 DevKit', chip: 'ESP32', d: 'The IoT favourite: dual-core 240 MHz with Wi-Fi + Bluetooth inside the metal can. 3.3 V logic, 30 pins pointing down into a breadboard.', on() { goal = -Math.PI / 2; show('esp'); } },
          { t: 'Raspberry Pi 4', chip: 'Pi', d: 'A Linux computer: 64-bit CPU, gigabytes of RAM, USB, Ethernet, HDMI — and a 40-pin GPIO header for hardware.', on() { goal = -Math.PI; show('pi'); }, view: { dist: 14 } },
          { t: 'Raspberry Pi Pico', chip: 'Pico', d: 'A tiny microcontroller (not Linux!) from Raspberry Pi. Great with MicroPython; the Pico W adds Wi-Fi.', on() { goal = -Math.PI * 1.5; show('pico'); } }
        ]
      };
    }
  });

  /* ------------------------------------------------------------------ */
  const INFO = {
    EN: ['en', 'Enable / reset. Pull LOW to restart the chip (the EN button does this).'],
    VP: ['adc input', 'GPIO36 — input only, ADC1 channel 0, no internal pull-up.'], VN: ['adc input', 'GPIO39 — input only, ADC1 channel 3.'],
    D34: ['adc input', 'GPIO34 — input only, ADC1 channel 6. Great for analog sensors.'], D35: ['adc input', 'GPIO35 — input only, ADC1 channel 7.'],
    D32: ['adc touch pwm', 'GPIO32 — ADC1 ch4, touch 9. Safe general-purpose pin.'], D33: ['adc touch pwm', 'GPIO33 — ADC1 ch5, touch 8. Safe general-purpose pin.'],
    D25: ['dac adc2 pwm', 'GPIO25 — DAC1 (true analog out), ADC2 (not while Wi-Fi is on).'], D26: ['dac adc2 pwm', 'GPIO26 — DAC2, ADC2.'],
    D27: ['adc2 touch pwm', 'GPIO27 — ADC2, touch 7.'], D14: ['adc2 touch pwm', 'GPIO14 — ADC2, touch 6. Outputs a PWM signal briefly at boot.'],
    D12: ['strap adc2 touch pwm', 'GPIO12 — strapping pin: must be LOW at boot or the flash voltage is set wrong.'], D13: ['adc2 touch pwm', 'GPIO13 — ADC2, touch 4. Safe output.'],
    GND: ['gnd', 'Ground, 0 V. Connect every module’s GND here.'], VIN: ['power', 'VIN / 5 V — power in from USB or an external 5 V supply.'],
    D23: ['spi pwm', 'GPIO23 — default SPI MOSI (VSPI).'], D22: ['i2c pwm', 'GPIO22 — default I²C SCL (clock).'],
    TX0: ['uart', 'GPIO1 — UART0 TX, wired to the USB serial chip. Avoid using.'], RX0: ['uart', 'GPIO3 — UART0 RX, from the USB serial chip. Avoid using.'],
    D21: ['i2c pwm', 'GPIO21 — default I²C SDA (data).'], D19: ['spi pwm', 'GPIO19 — default SPI MISO.'], D18: ['spi pwm', 'GPIO18 — default SPI SCK (clock).'],
    D5: ['spi strap pwm', 'GPIO5 — default SPI CS; strapping pin (keep HIGH at boot — it has a pull-up).'],
    TX2: ['uart pwm', 'GPIO17 — UART2 TX, free serial port for GPS or another board.'], RX2: ['uart pwm', 'GPIO16 — UART2 RX.'],
    D4: ['adc2 touch pwm', 'GPIO4 — ADC2, touch 0. Safe general-purpose pin.'], D2: ['strap adc2 touch pwm', 'GPIO2 — the on-board blue LED; strapping pin (leave floating or LOW at boot).'],
    D15: ['strap adc2 touch pwm', 'GPIO15 — strapping pin (LOW at boot silences the boot log).'], '3V3': ['power', '3.3 V output from the regulator. Power 3.3 V sensors here (a few hundred mA max).']
  };
  const CATS = [['power', 'Power', '#e5383b'], ['gnd', 'GND', '#24262f'], ['adc', 'Analog in (ADC1)', '#19c37d'], ['adc2', 'ADC2 (no Wi-Fi)', '#7fd6a8'], ['input', 'Input only', '#0fb5c9'], ['pwm', 'PWM out', '#ff7a1a'], ['i2c', 'I²C', '#7c4dff'], ['spi', 'SPI', '#2f6df6'], ['uart', 'UART', '#ff3d7f'], ['strap', 'Strapping ⚠', '#ffc928'], ['dac', 'DAC', '#8a5a3b'], ['touch', 'Touch', '#9aa0b4']];
  const piSvg = () => {
    const col = (f) => /3V3/.test(f) ? '#ff7a1a' : /5V/.test(f) ? '#e5383b' : /GND/.test(f) ? '#24262f' : /SDA|SCL/.test(f) ? '#7c4dff' : /MOSI|MISO|SCLK|CE/.test(f) ? '#2f6df6' : /TXD|RXD/.test(f) ? '#ff3d7f' : /ID_/.test(f) ? '#9aa0b4' : '#19c37d';
    let s = '';
    KIT.PI.forEach((f, i) => {
      const r = Math.floor(i / 2), left = i % 2 === 0, y = 20 + r * 26, cx = left ? 330 : 370;
      s += `<circle cx="${cx}" cy="${y}" r="10" fill="${col(f)}" stroke="currentColor" stroke-width="2"/><text x="${cx}" y="${y + 4}" font-size="10" text-anchor="middle" fill="#fff">${i + 1}</text>`;
      s += `<text x="${left ? 312 : 388}" y="${y + 5}" font-size="15" text-anchor="${left ? 'end' : 'start'}">${f}</text>`;
    });
    return `<svg viewBox="0 0 700 540" role="img" aria-label="Raspberry Pi 40-pin header map" style="min-width:560px"><rect x="312" y="6" width="76" height="530" rx="10" fill="var(--paper2)" stroke="currentColor" stroke-width="2.5"/>${s}</svg>`;
  };
  IOT.add({
    id: 'c09', n: 9, color: 'orange', level: 'Intermediate', short: 'Pins decoded', title: 'Pins decoded: how to read any board',
    sub: 'power, ground, GPIO, ADC, PWM, I²C, SPI, UART — and the traps', tag: 'pin explorer: ESP32 · Uno · Pi',
    html: `
${IOT.kid('Pins are the board’s fingers and ears. Some pins <b>give food</b> (power), one is the <b>floor</b> everyone stands on (GND), some <b>listen</b>, some <b>talk</b>, and some can tell <i>how much</i> instead of just yes/no.')}
<div data-stage></div>
<p class="small muted">Switch boards (ESP32, Arduino Uno, Raspberry Pi), tap a filter above the model, or tap any gold pin to read what it does.</p>
<div class="grid g4">
  <div class="card" style="--c:var(--red)"><h4>Power pins</h4><p class="small"><b>VIN / 5V</b>: power in (or out from USB). <b>3V3</b>: regulated 3.3 V out for sensors. Never feed 5 V into 3V3!</p></div>
  <div class="card" style="--c:var(--ink)"><h4>GND</h4><p class="small">0 V. Every board has several, all joined. Every module needs one.</p></div>
  <div class="card" style="--c:var(--green)"><h4>GPIO (digital)</h4><p class="small">General-Purpose Input/Output: read a button (0 or 1), or switch an LED on/off.</p></div>
  <div class="card" style="--c:var(--teal)"><h4>Analog in (ADC)</h4><p class="small">Measures a voltage as a number: 0–1023 on Uno, 0–4095 on ESP32.</p></div>
  <div class="card" style="--c:var(--orange)"><h4>PWM (~)</h4><p class="small">Fast on/off pulses that fake “half power”: dim LEDs, drive motors, servos.</p></div>
  <div class="card" style="--c:var(--purple)"><h4>I²C: SDA + SCL</h4><p class="small">Two wires shared by many sensors, each with its own address.</p></div>
  <div class="card" style="--c:var(--blue)"><h4>SPI: MOSI MISO SCK CS</h4><p class="small">Four fast wires for screens and SD cards.</p></div>
  <div class="card" style="--c:var(--pink)"><h4>UART: TX + RX</h4><p class="small">Serial port. TX of one board goes to RX of the other — crossed!</p></div>
</div>
<h3>Reading the pinout of a board you have never seen</h3>
<div class="grid g2">
  <ol class="card" style="--c:var(--orange);padding-left:42px">
    <li>Search for “<i>board name</i> pinout” and use the <b>maker’s official</b> diagram.</li>
    <li>Find <b>power and GND</b> first and note the <b>logic voltage</b> (3.3 V or 5 V).</li>
    <li>Learn the naming scheme: <b>silkscreen label</b> (D4) vs <b>GPIO number</b> (GPIO4) vs <b>physical pin</b> (pin 7).</li>
    <li>Read the colour legend: ADC, PWM, I²C, SPI, UART, touch, DAC.</li>
    <li>Look for warnings: <b>input-only</b>, <b>strapping/boot</b> pins, pins used by flash or USB.</li>
    <li>Note the <b>default</b> I²C / SPI / UART pins your libraries expect.</li>
    <li>Check the max current per pin and for the whole board.</li>
    <li>Test one pin with a blink sketch before wiring everything.</li>
  </ol>
  <div class="tbl scroll" style="margin:0"><table class="stack"><thead><tr><th>Label says</th><th>In code you write</th><th>Board</th></tr></thead><tbody>
    <tr><td>D5 / ~5</td><td><code>5</code></td><td>Arduino Uno</td></tr><tr><td>A0</td><td><code>A0</code> (= 14)</td><td>Arduino Uno</td></tr>
    <tr><td>D5</td><td><code>5</code> (GPIO5)</td><td>ESP32 DevKit</td></tr><tr><td>D1</td><td><code>D1</code> = GPIO5 (!)</td><td>NodeMCU ESP8266</td></tr>
    <tr><td>physical pin 12</td><td><code>18</code> (BCM GPIO18)</td><td>Raspberry Pi</td></tr><tr><td>GP15</td><td><code>Pin(15)</code></td><td>Pico (MicroPython)</td></tr></tbody></table></div>
</div>
<h3>ESP32 pin cheat-sheet</h3>
<div class="grid g4">
  <div class="sticky" style="--s:var(--green-s)"><h4>Use freely</h4>4, 13, 16–19, 21–23, 25–27, 32, 33</div>
  <div class="sticky" style="--s:var(--teal-s)"><h4>Input only</h4>34, 35, 36 (VP), 39 (VN) — no pull-ups</div>
  <div class="sticky" style="--s:var(--yellow-s)"><h4>Careful at boot</h4>0, 2, 5, 12, 15 (strapping) · 14 (PWM at boot)</div>
  <div class="sticky" style="--s:var(--pink-s)"><h4>Don’t touch</h4>6–11 (internal flash) · 1, 3 (USB serial)</div>
</div>
<h3>Arduino Uno and Raspberry Pi maps</h3>
<div class="grid g2">
  <div class="card" style="--c:var(--teal)"><h4>Arduino Uno R3</h4><ul class="small"><li><b>D0–D13</b>: digital; <b>~3, 5, 6, 9, 10, 11</b> do PWM</li><li><b>A0–A5</b>: analog in (10-bit), also usable as digital</li><li><b>I²C</b>: A4 = SDA, A5 = SCL (also the SDA/SCL pins by AREF)</li><li><b>SPI</b>: 10 = SS, 11 = MOSI, 12 = MISO, 13 = SCK</li><li><b>UART</b>: 0 = RX, 1 = TX (shared with USB)</li><li><b>Interrupts</b>: 2 and 3</li><li><b>Power</b>: VIN (7–12 V), 5V, 3.3V (≈50 mA), GND, IOREF, RESET, AREF</li></ul></div>
  <div class="card" style="--c:var(--pink)"><h4>Raspberry Pi 40-pin header</h4><div class="scroll">${piSvg()}</div><p class="small muted">Pin 1 is the square pad. Odd numbers on the inner row. No analog inputs — add an ADC chip like the ADS1115 over I²C.</p></div>
</div>
${IOT.quiz([
  { q: 'You need an analog reading on an ESP32 while Wi-Fi is on. Which pin?', o: ['GPIO34 (ADC1)', 'GPIO4 (ADC2)', 'GPIO6'], a: 0, why: 'ADC2 is used by the Wi-Fi driver. ADC1 (32–39) always works.' },
  { q: 'Your ESP32 won’t boot after wiring a sensor to GPIO12. Why?', o: ['GPIO12 is a strapping pin pulled HIGH at boot', 'GPIO12 is GND', 'The sensor is too slow'], a: 0, why: 'GPIO12 HIGH at reset selects the wrong flash voltage. Move the sensor to a safe pin.' },
  { q: 'Connecting two boards by UART, you wire…', o: ['TX → RX and RX → TX', 'TX → TX and RX → RX', 'TX → GND'], a: 0, why: 'One side talks (TX) into the other’s ear (RX). Plus a shared GND.' }
])}`,
    scene(ctx) {
      const { C } = ctx;
      ctx.shadow(5, 3.4);
      const unoInfo = (n) => {
        const fixed = { GND: ['gnd', 'Ground, 0 V. The Uno has three, all joined.'], '5V': ['power', '5 V out from the regulator (or USB). Uno logic is 5 V.'], '3.3V': ['power', '3.3 V out, only about 50 mA — fine for one small sensor.'],
          VIN: ['power', 'Power in: 7–12 V from a battery or adapter (same as the barrel jack).'], IOREF: ['power', 'Tells shields the logic voltage (5 V on the Uno).'], AREF: ['power', 'Optional reference voltage for the ADC (advanced).'],
          RESET: ['en', 'Pull LOW to restart the Uno (the red button does this).'], NC: ['', 'Not connected.'], SDA: ['i2c', 'I²C data — the same wire as A4.'], SCL: ['i2c', 'I²C clock — the same wire as A5.'],
          D0: ['uart', 'D0 = UART RX, shared with the USB chip. Keep it free while uploading.'], D1: ['uart', 'D1 = UART TX, shared with the USB chip. Keep it free while uploading.'] };
        if (fixed[n]) return fixed[n];
        if (/^A\d$/.test(n)) return ['adc' + (n === 'A4' || n === 'A5' ? ' i2c' : ''), `${n} — analog in, 10-bit: 0–5 V becomes 0–1023.${n === 'A4' ? ' Also I²C SDA.' : n === 'A5' ? ' Also I²C SCL.' : ' Can be a digital pin too.'}`];
        const d = +n.slice(1), pwm = [3, 5, 6, 9, 10, 11].includes(d), spi = { 10: 'SS (chip select)', 11: 'MOSI', 12: 'MISO', 13: 'SCK — also the “L” LED' }[d];
        return [['gpio', pwm && 'pwm', spi && 'spi'].filter(Boolean).join(' '), `D${d} — digital in/out at 5 V, about 20 mA per pin.${pwm ? ' PWM (~).' : ''}${spi ? ' SPI ' + spi + '.' : ''}${d === 2 || d === 3 ? ' Interrupt pin.' : ''}`];
      };
      const piInfo = (fn, num) => {
        if (fn === 'GND') return ['gnd', `Physical pin ${num}: ground (0 V).`];
        if (fn === '3V3') return ['power', `Pin ${num}: 3.3 V out. Pi GPIOs are 3.3 V only — 5 V into a GPIO destroys it!`];
        if (fn === '5V') return ['power', `Pin ${num}: 5 V, straight from the power supply. Powers 5 V modules (or the Pi itself).`];
        if (/ID_/.test(fn)) return ['strap', `Pin ${num}: ${fn} — reserved for the HAT ID memory chip. Leave it alone.`];
        const [g, extra = ''] = fn.split(' '), k = g.slice(4);
        return [['gpio', /^(SDA|SCL)$/.test(extra) && 'i2c', /MOSI|MISO|SCLK|CE/.test(extra) && 'spi', /TXD|RXD/.test(extra) && 'uart', /PWM/.test(extra) && 'pwm'].filter(Boolean).join(' '),
          `Physical pin ${num} = BCM GPIO${k}${extra ? ' (' + extra + ')' : ''}. In Python: <code>LED(${k})</code> with gpiozero. 3.3 V logic, keep it under ~16 mA.`];
      };
      const B = {
        esp: { name: 'ESP32 DevKit (30 pins)', g: KIT.esp32(ctx, { s: 1.6 }), y: 0.22, info: (p) => INFO[p.name] || ['', ''], view: { target: [0, 0.2, 0], dist: 9.5, theta: 0, phi: 0.6 } },
        uno: { name: 'Arduino Uno R3 (32 header holes)', g: KIT.uno(ctx, { s: 1.15 }), y: 0.62, info: (p) => unoInfo(p.name), view: { target: [0, 0.4, 0], dist: 11.5, theta: 0, phi: 0.62 } },
        pi: { name: 'Raspberry Pi 40-pin header', g: KIT.rpi(ctx, { s: 0.95 }), y: 0.78, info: (p) => piInfo(p.fn, p.name.slice(1)), view: { target: [-1.2, 0.4, -0.9], dist: 10.5, theta: 0, phi: 0.6 } }
      };
      Object.values(B).forEach((bd) => {
        bd.dots = []; bd.labs = [];
        bd.g.pins.forEach((p) => {
          const info = bd.info(p);
          const d = ctx.sphere(0.1, C.gold, { parent: bd.g, x: p.pos.x, y: bd.y, z: p.pos.z, mo: { emissive: 0 } });
          d.userData = { p, cats: info[0], text: info[1] };
          bd.dots.push(d);
          bd.labs.push(ctx.label(d, p.label.replace('·', ' · ').replace(/~$/, ' ~'), { cls: 'pin', dy: 0.15, hidden: true, color: '#9aa0b4' }));
          ctx.onPick(d, () => pickPin(d));
        });
      });
      let cur = 'esp', dots = B.esp.dots, labs = B.esp.labs;
      const show = (k) => {
        labs.forEach((l) => l.show(false));
        cur = k; dots = B[k].dots; labs = B[k].labs;
        Object.entries(B).forEach(([key, bd]) => { bd.g.visible = key === k; bd.g.position.y = key === k ? 0 : -60; });
        tools.querySelectorAll('[data-b]').forEach((b) => b.classList.toggle('on', b.dataset.b === k));
      };
      const capB = ctx.el.querySelector('.caption b'), capP = ctx.el.querySelector('.caption p');
      function pickPin(d) {
        light(d.userData.cats.split(' ')[0], d);
        capB.textContent = d.userData.p.label; capP.innerHTML = d.userData.text;
      }
      function light(cat, only) {
        const c = CATS.find((x) => x[0] === cat);
        dots.forEach((d, i) => {
          const on = only ? d === only : d.userData.cats.split(' ').includes(cat) || (cat === 'pwm' && /pwm/.test(d.userData.cats));
          d.material.color.setHex(on ? parseInt((c ? c[2] : '#ffc928').slice(1), 16) : C.gold);
          d.material.emissive.setHex(on ? 0x333333 : 0);
          d.scale.setScalar(on ? 1.8 : 1);
          labs[i].show(on); if (on) labs[i].el.style.setProperty('--lc', c ? c[2] : '#ffc928');
        });
        tools.querySelectorAll('[data-c]').forEach((b) => b.classList.toggle('on', b.dataset.c === cat));
      }
      const tools = ctx.tools(`<div class="pill-row" style="margin:0 0 8px"><b style="font-family:Caveat,cursive;font-size:21px;margin-right:4px">Board:</b>${[['esp', 'ESP32'], ['uno', 'Arduino Uno'], ['pi', 'Raspberry Pi']].map(([k, n]) => `<button class="pill${k === 'esp' ? ' on' : ''}" data-b="${k}" style="--c:var(--orange)">${n}</button>`).join('')}</div><div class="pill-row" style="margin:0">${CATS.map(([k, n, c]) => `<button class="pill" data-c="${k}" style="--c:${c}">${n}</button>`).join('')}</div>`);
      tools.addEventListener('click', (e) => {
        const bb = e.target.closest('[data-b]');
        if (bb) { ctx.pause(); show(bb.dataset.b); ctx.look(B[cur].view); light('power'); capB.textContent = B[cur].name; capP.textContent = 'Tap a filter or any gold pin. ' + descFor('power'); return; }
        const b = e.target.closest('[data-c]'); if (!b) return; ctx.pause(); light(b.dataset.c); const c = CATS.find((x) => x[0] === b.dataset.c); capB.textContent = c[1]; capP.textContent = descFor(b.dataset.c);
      });
      const desc = {
        power: 'VIN takes 5 V in; 3V3 gives regulated 3.3 V out for your sensors.', gnd: 'All GND pins are the same 0 V reference.',
        adc: 'ADC1 pins (32–39) read analog voltages 0–3.3 V as 0–4095, even while Wi-Fi is on.', adc2: 'ADC2 pins work only when Wi-Fi is off.',
        input: 'GPIO34–39 can only listen: no output, no internal pull-up resistors.', pwm: 'Every pin that can output can make PWM (LEDC peripheral, 16 channels).',
        i2c: 'Default I²C: GPIO21 = SDA, GPIO22 = SCL. Any pins can be remapped in code.', spi: 'Default VSPI: 23 MOSI, 19 MISO, 18 SCK, 5 CS.',
        uart: 'UART0 (TX0/RX0) talks to your computer over USB. UART2 (16/17) is free for GPS and other modules.',
        strap: 'Read once at reset to choose boot mode and flash voltage. Avoid pulling them the wrong way at boot.', dac: 'GPIO25 and 26 output a true analog voltage (8-bit).',
        touch: 'Capacitive touch: a bare wire or foil becomes a button.'
      };
      const descB = {
        uno: { power: 'VIN takes 7–12 V in; 5V and 3.3V are outputs. Uno logic is 5 V!', gnd: 'Three GND pins, all the same 0 V.', adc: 'A0–A5 read 0–5 V as 0–1023 (10-bit).', adc2: 'The Uno has one ADC and no Wi-Fi, so no ADC2 limits.', input: 'Every Uno pin can be an input or an output.', pwm: 'Pins marked ~ (3, 5, 6, 9, 10, 11) do PWM.', i2c: 'I²C is A4 = SDA and A5 = SCL (copied to SDA/SCL near AREF).', spi: 'SPI: 10 SS, 11 MOSI, 12 MISO, 13 SCK.', uart: 'D0/D1 are the only hardware UART, shared with USB uploads.', strap: 'No strapping pins — just keep D0/D1 free while uploading.', dac: 'No DAC on the Uno: use PWM + a capacitor, or an MCP4725 chip.', touch: 'No capacitive touch on the Uno.' },
        pi: { power: 'Two 5 V pins and two 3V3 pins. The GPIOs themselves are 3.3 V only!', gnd: 'Eight GND pins spread along the header.', adc: 'The Raspberry Pi has NO analog inputs. Add an ADS1115 or MCP3008 chip.', adc2: 'No ADC on the Pi at all.', input: 'All 26 GPIOs can be inputs or outputs.', pwm: 'Hardware PWM on GPIO12, 13, 18 and 19; software PWM on any pin.', i2c: 'I²C1: GPIO2 = SDA (pin 3), GPIO3 = SCL (pin 5), with built-in pull-ups.', spi: 'SPI0: MOSI 10, MISO 9, SCLK 11, CE0 8, CE1 7.', uart: 'GPIO14 TXD (pin 8) and GPIO15 RXD (pin 10). Enable it in raspi-config.', strap: 'Pins 27–28 (ID_SD, ID_SC) are reserved for HAT ID chips.', dac: 'No DAC on the Pi.', touch: 'No capacitive touch on the Pi.' }
      };
      const descFor = (c) => (cur === 'esp' ? desc[c] : descB[cur][c]) || '';
      show('esp');
      const tour = [['power', 'Power pins', 'Two pins feed the board: VIN (5 V in) and 3V3 (3.3 V out). Bottom corners of each row.'], ['gnd', 'Ground', 'Every circuit needs GND. There is one on each side.'], ['adc', 'Analog inputs', desc.adc], ['input', 'Input-only pins', desc.input], ['i2c', 'I²C bus', desc.i2c], ['spi', 'SPI bus', desc.spi], ['uart', 'Serial ports (UART)', desc.uart], ['strap', 'Strapping pins ⚠', desc.strap]];
      return {
        view: { target: [0, 0.2, 0], dist: 9.5, theta: 0, phi: 0.6 },
        steps: tour.map(([c, t, d]) => ({ t, chip: CATS.find((x) => x[0] === c)[1].replace(' ⚠', ''), d, on() { light(c); if (cur !== 'esp') capP.textContent = descFor(c); }, dur: 5 }))
      };
    }
  });
})();
