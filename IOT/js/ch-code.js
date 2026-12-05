/* Extra chapter: Writing code and uploading it to a board */
(function () {
  const SRC = ['void setup() {', '  pinMode(2, OUTPUT);', '  Serial.begin(115200);', '}', '', 'void loop() {', '  digitalWrite(2, HIGH);', '  delay(500);', '  digitalWrite(2, LOW);', '  delay(500);', '  Serial.println("blink!");', '}'];
  const fails = [
    ['No port to pick / port greyed out', 'Charge-only USB cable, or the USB-to-serial driver is missing', 'Use a cable that carries data. Install the CP210x or CH340 driver (look at the small chip near the USB socket).'],
    ['“Failed to connect… Wrong boot mode”', 'The chip did not enter its bootloader', 'Hold <b>BOOT</b> while the IDE prints <code>Connecting…</code>, release when it starts writing. A 10 µF capacitor from EN to GND fixes it for good.'],
    ['“Permission denied /dev/ttyUSB0”', 'Linux user is not allowed to use serial ports', 'Run <code>sudo usermod -aG dialout $USER</code>, then log out and in.'],
    ['“Brownout detector was triggered”', 'The board is not getting enough current', 'Try another USB port or a powered hub; unplug motors and LED strips while flashing.'],
    ['“Sketch too big”', 'Your program does not fit in the app partition', 'Pick a bigger partition scheme (Tools → Partition Scheme) or remove unused libraries.'],
    ['Random symbols in Serial Monitor', 'Baud rate in the monitor ≠ <code>Serial.begin()</code>', 'Make both the same, usually 115200.'],
    ['Uploaded, but nothing happens', 'Wrong pin number, or the board waits for a reset', 'Press <b>EN/RST</b>; check the pin is the GPIO number, not the printed position.']
  ];
  IOT.add({
    id: 'c21', n: 9.5, color: 'teal', level: 'Beginner', short: 'Code & upload', title: 'Writing code and uploading it',
    sub: 'from text on your laptop to a blinking LED: compile, flash, run, debug', tag: 'laptop → USB → flash',
    html: `
${IOT.kid('Your board is a very obedient robot that only understands <b>0s and 1s</b>. You write instructions in a friendly language. A translator (the <b>compiler</b>) turns them into 0s and 1s. The USB cable carries them into the chip’s memory, which remembers them even when unplugged — like writing in <b>pen</b>, not pencil.')}
<div class="flow">
  <div class="box" style="--c:var(--blue)"><b>1. Write</b>C++ or Python</div><div class="arrow">→</div>
  <div class="box" style="--c:var(--purple)"><b>2. Compile</b>text → machine code</div><div class="arrow">→</div>
  <div class="box" style="--c:var(--orange)"><b>3. Upload</b>USB → bootloader → flash</div><div class="arrow">→</div>
  <div class="box" style="--c:var(--green)"><b>4. Run</b>setup() then loop()</div><div class="arrow">→</div>
  <div class="box" style="--c:var(--pink)"><b>5. Debug</b>Serial Monitor</div>
</div>
<div data-stage></div>
<h3>Anatomy of every Arduino sketch</h3>
<div class="two">
  <div>
    <div class="card" style="--c:var(--green)"><h4>setup() — runs once</h4><p class="small">Right after power-on or reset. Set pin modes, start Serial, connect to Wi-Fi.</p></div>
    <div class="card" style="--c:var(--pink);margin-top:12px"><h4>loop() — runs forever</h4><p class="small">Called again and again, thousands of times a second if you let it. Read sensors, react, send data. There is no “end” on a microcontroller.</p></div>
  </div>
  <div>${IOT.code('blink.ino — the “hello world” of hardware', `<span class="k">void</span> <span class="f">setup</span>() {
  <span class="f">pinMode</span>(<span class="n">2</span>, OUTPUT);        <span class="c">// GPIO 2 = blue LED on most ESP32 boards</span>
  Serial.<span class="f">begin</span>(<span class="n">115200</span>);     <span class="c">// open the "chat line" to your laptop</span>
}
<span class="k">void</span> <span class="f">loop</span>() {
  <span class="f">digitalWrite</span>(<span class="n">2</span>, HIGH);     <span class="c">// 3.3 V on the pin: LED on</span>
  <span class="f">delay</span>(<span class="n">500</span>);                <span class="c">// wait half a second</span>
  <span class="f">digitalWrite</span>(<span class="n">2</span>, LOW);      <span class="c">// 0 V: LED off</span>
  <span class="f">delay</span>(<span class="n">500</span>);
  Serial.<span class="f">println</span>(<span class="s">"blink!"</span>);   <span class="c">// shows up in the Serial Monitor</span>
}`)}</div>
</div>
<h3>Your first upload, step by step</h3>
${IOT.tabs([
  { t: 'Arduino IDE (C++)', h: `<ol class="steps-list">
    <li>Install <b>Arduino IDE 2</b>.</li>
    <li><b>File → Preferences → Additional boards manager URLs</b>: paste Espressif’s ESP32 package URL (from their docs).</li>
    <li><b>Tools → Board → Boards Manager</b>: install “esp32 by Espressif”.</li>
    <li>Plug in the board with a <b>data</b> USB cable. Pick <b>Tools → Board → ESP32 Dev Module</b> and <b>Tools → Port</b> (<code>COM3</code> on Windows, <code>/dev/cu.usbserial-…</code> on Mac, <code>/dev/ttyUSB0</code> on Linux).</li>
    <li>Click <b>✓ Verify</b> to compile, then <b>→ Upload</b>. Watch “Writing at 0x00010000… 100%”.</li>
    <li>Open <b>Tools → Serial Monitor</b>, set <b>115200 baud</b>.</li></ol>` },
  { t: 'MicroPython', h: `<ol class="steps-list">
    <li>Flash the MicroPython <b>firmware</b> once (Thonny can do it: Tools → Options → Interpreter → Install).</li>
    <li>Thonny connects to the board’s <b>REPL</b>: type <code>print(1+1)</code> and the board answers <code>2</code> instantly — no compile step!</li>
    <li>Save your program on the board as <code>main.py</code>; it runs at every boot.</li></ol>
    ${IOT.code('main.py', `<span class="k">from</span> machine <span class="k">import</span> Pin
<span class="k">import</span> time
led = <span class="f">Pin</span>(<span class="n">2</span>, Pin.OUT)
<span class="k">while</span> <span class="k">True</span>:
    led.<span class="f">value</span>(<span class="k">not</span> led.<span class="f">value</span>())   <span class="c"># flip on/off</span>
    time.<span class="f">sleep</span>(<span class="n">0.5</span>)`)}` },
  { t: 'PlatformIO (pro)', h: `<ol class="steps-list">
    <li>Install the <b>PlatformIO</b> extension in VS Code.</li>
    <li>New project → board “Espressif ESP32 Dev Module”, framework Arduino or ESP-IDF.</li>
    <li>Libraries and versions live in <code>platformio.ini</code>, so every teammate (and your CI server) builds the exact same firmware.</li>
    <li>Build, Upload and Monitor are buttons in the blue status bar.</li></ol>
    ${IOT.code('platformio.ini', `[env:esp32dev]
platform = espressif32
board = esp32dev
framework = arduino
monitor_speed = <span class="n">115200</span>
lib_deps = knolleary/PubSubClient@^<span class="n">2.8</span>`)}` }
])}
<h3>Serial Monitor: the board talks back</h3>
<div class="two">
  <div class="widget" style="--c:var(--teal)" id="serw"><h4>Try a baud-rate mix-up</h4>
    <p class="small">The board below prints at <b>115200</b> baud (bits per second). Pick the speed your monitor listens at.</p>
    <div class="ctl"><label for="serBaud">Monitor</label><select id="serBaud"><option>9600</option><option>57600</option><option selected>115200</option><option>230400</option></select><output id="serOk"></output></div>
    <p><button class="btn small" type="button" id="serRst">Press EN (reset)</button></p>
    <pre class="term" id="serOut" aria-live="polite"></pre>
  </div>
  <div class="grid" style="grid-template-columns:1fr">
    <div class="sticky" style="--s:var(--blue-s)"><h4>Flash = pen</h4>Keeps your program (and files) when power is off. ESP32: usually 4 MB.</div>
    <div class="sticky" style="--s:var(--yellow-s)"><h4>RAM = whiteboard</h4>Variables while running. Fast, but wiped at reset. ESP32: about 320 KB.</div>
    <div class="sticky" style="--s:var(--green-s)"><h4>NVS / EEPROM = sticky notes</h4>Small saved settings like Wi-Fi name or a calibration number.</div>
  </div>
</div>
<h3>When uploads fail (they will!)</h3>
<div class="tbl scroll"><table class="stack"><thead><tr><th>You see</th><th>Why</th><th>Fix</th></tr></thead><tbody>
${fails.map(([a, b, c]) => `<tr><td data-l="You see"><b>${a}</b></td><td data-l="Why">${b}</td><td data-l="Fix">${c}</td></tr>`).join('')}</tbody></table></div>
<h3>Simple to advanced: ways to program a board</h3>
<div class="grid g4">
  <div class="card" style="--c:var(--green)"><h4>No code</h4><p class="small"><b>ESPHome</b> or <b>Tasmota</b>: describe sensors in a short config file, they write the firmware for you.</p></div>
  <div class="card" style="--c:var(--yellow)"><h4>MicroPython</h4><p class="small">Python on the chip. Type a line, see it happen. Slower and uses more memory, great for learning.</p></div>
  <div class="card" style="--c:var(--blue)"><h4>Arduino C++</h4><p class="small">Huge library collection, runs on almost every board. The sweet spot for most projects.</p></div>
  <div class="card" style="--c:var(--purple)"><h4>ESP-IDF / Zephyr</h4><p class="small">The professional toolkits: FreeRTOS tasks, secure boot, OTA, power management, full control.</p></div>
</div>
${IOT.quiz([
  { q: 'What does the compiler do?', o: ['Turns your text code into machine code the chip can run', 'Sends code over Wi-Fi', 'Checks the battery'], a: 0, why: 'The chip only runs machine code (0s and 1s); the compiler translates.' },
  { q: 'Upload says “Wrong boot mode”. What do you try first?', o: ['Hold the BOOT button while it says Connecting…', 'Change the baud rate of the Serial Monitor', 'Buy a new board'], a: 0, why: 'Holding BOOT (GPIO 0 low) at reset puts the ESP32 into its download bootloader.' },
  { q: 'Your Serial Monitor shows ⸮⸮⸮ symbols. Most likely…', o: ['Baud rates don’t match', 'The LED is broken', 'Flash is full'], a: 0, why: 'Both ends must agree on the speed, e.g. 115200.' }
])}`,
    init(sec) {
      const out = sec.querySelector('#serOut'), sel = sec.querySelector('#serBaud'), ok = sec.querySelector('#serOk');
      const boot = ['rst:0x1 (POWERON_RESET),boot:0x13', 'load:0x3fff0030,len:1184', 'entry 0x400805e4', 'blink!'];
      let lines = [], n = 0, seen = false;
      const garble = (s) => s.replace(/[^ ]/g, () => '⸮ÿ�x¿'[Math.floor(Math.random() * 5)]);
      const push = (s) => { lines.push(+sel.value === 115200 ? s : garble(s)); lines = lines.slice(-7); out.textContent = lines.join('\n'); };
      const okTxt = () => { const m = +sel.value === 115200; ok.textContent = m ? 'match ✓' : 'mismatch ✗'; ok.style.color = m ? 'var(--green)' : 'var(--red)'; };
      sel.addEventListener('change', () => { lines = []; okTxt(); push('blink!'); });
      sec.querySelector('#serRst').addEventListener('click', () => { lines = []; boot.forEach(push); n = 0; });
      new IntersectionObserver((e) => { seen = e[0].isIntersecting; }).observe(out);
      setInterval(() => { if (seen && !document.hidden) { n++; push(n % 3 ? 'blink!' : `uptime ${n} s, free heap 291 KB`); } }, 1000);
      okTxt(); boot.forEach(push);
    },
    scene(ctx) {
      const { C } = ctx;
      ctx.box(17, 0.2, 9, C.wood, { y: -0.1 });
      /* laptop */
      const lap = ctx.group({ x: -4.4, z: 0.2 });
      ctx.box(4.6, 0.16, 3.0, C.silver, { parent: lap, y: 0.08 });
      ctx.box(4.0, 0.03, 1.4, C.dark, { parent: lap, y: 0.17, z: -0.3, edges: false });
      ctx.box(1.3, 0.02, 0.8, 0xb8bec8, { parent: lap, y: 0.17, z: 0.95 });
      const lid = ctx.group({ parent: lap, y: 0.16, z: -1.45 }); lid.rotation.x = -0.26;
      ctx.box(4.6, 3.0, 0.12, C.ink, { parent: lid, y: 1.5 });
      const st = { mode: 'code', typed: 0, prog: 0, serial: [] };
      const draw = (g, W, H) => {
        g.fillStyle = '#1b1f30'; g.fillRect(0, 0, W, H);
        g.fillStyle = '#2b3152'; g.fillRect(0, 0, W, 40);
        g.font = '600 20px JetBrains Mono, monospace'; g.fillStyle = '#cfd5ff'; g.fillText(st.mode === 'serial' ? 'Serial Monitor — 115200 baud' : 'blink.ino — Arduino IDE', 100, 27);
        [['#19c37d', '✓'], ['#2f6df6', '→']].forEach(([c, t], i) => { g.fillStyle = c; g.beginPath(); g.arc(22 + i * 34, 17, 12, 0, 7); g.fill(); g.fillStyle = '#fff'; g.fillText(t, 16 + i * 34, 22); });
        g.font = '21px JetBrains Mono, monospace';
        if (st.mode === 'serial') {
          g.fillStyle = '#35e094'; st.serial.slice(-11).forEach((l, i) => g.fillText(l, 16, 66 + i * 28));
          return;
        }
        let left = st.typed;
        SRC.forEach((line, i) => {
          const show = line.slice(0, Math.max(0, left)); left -= line.length + 1;
          g.fillStyle = '#5c6386'; g.fillText(String(i + 1).padStart(2), 8, 62 + i * 24);
          g.fillStyle = /void|delay|digital|pinMode|Serial/.test(line) ? '#ffd84d' : '#e6e8f5';
          if (/^void/.test(line)) g.fillStyle = '#ff7ab0';
          g.fillText(show, 46, 62 + i * 24);
        });
        if (st.mode !== 'code') {
          g.fillStyle = '#0d0f18'; g.fillRect(0, H - 92, W, 92);
          g.fillStyle = '#9aa3c9'; g.font = '19px JetBrains Mono, monospace';
          const msg = { compile: ['Compiling sketch…', 'Sketch uses 254,112 bytes (19%) of flash'], upload: ['Connecting…… chip ESP32-D0WD', `Writing at 0x000${(0x10000 + Math.floor(st.prog * 0x3e000)).toString(16)}… (${Math.floor(st.prog * 100)} %)`], run: ['Wrote 254112 bytes. Hash verified.', 'Hard resetting via RTS pin… done ✓'] }[st.mode];
          msg.forEach((m, i) => g.fillText(m, 12, H - 58 + i * 30));
          g.fillStyle = '#2b3152'; g.fillRect(W - 190, H - 82, 170, 14);
          g.fillStyle = st.mode === 'run' ? '#19c37d' : '#2f6df6'; g.fillRect(W - 190, H - 82, 170 * (st.mode === 'compile' ? Math.min(1, st.prog) : st.mode === 'run' ? 1 : st.prog), 12);
        }
      };
      const scr = ctx.canvasPlane(4.25, 2.7, 640, 408, draw, { parent: lid, y: 1.52, z: 0.065 });
      /* board + cable */
      const b = KIT.esp32(ctx, { x: 3.4, z: 0.8, ry: Math.PI });
      const bin = ctx.box(1.1, 0.55, 0.75, C.yellow, { x: -1.3, y: 0.38, z: -1.4 }); bin.visible = false;
      const binL = ctx.label(bin, '<b>firmware.bin</b><small>254 KB of 0s and 1s</small>', { dy: 0.7, color: 'var(--yellow)', hidden: true });
      const cv = ctx.curve([[-2.1, 0.12, 0.7], [-1.2, 0.12, 1.9], [0.0, 0.12, 1.6], [0.55, 0.23, 0.8]]);
      ctx.wire(cv, C.ink, { r: 0.07 });
      ctx.box(0.35, 0.18, 0.28, C.gray, { x: -2.15, y: 0.12, z: 0.7 });
      const up = ctx.flow(cv, { color: C.yellow, n: 7, speed: 0.55, shape: 'box', size: 0.1 }).set(false);
      const back = ctx.flow(cv, { color: C.green, n: 4, speed: 0.35, reverse: true, size: 0.09 }).set(false);
      const flashChip = b.shield, BOOT = b.getObjectByName('BOOT');
      const lapL = ctx.label([-4.4, 3.1, -1.6], '<b>you write code</b>', { cls: 'big', color: 'var(--blue)' });
      const usbL = ctx.label(b.getObjectByName('usbchip'), '<b>USB-to-serial chip</b><small>USB ⇄ UART (TX/RX)</small>', { dy: 0.5, color: 'var(--orange)', hidden: true });
      const flL = ctx.label(flashChip, '<b>bootloader → 4 MB flash</b>', { dy: 0.7, color: 'var(--purple)', hidden: true });
      const ledL = ctx.label(b.blueLed, '<b>GPIO 2 LED</b>', { dy: 0.45, color: 'var(--blue)', hidden: true });
      const loopL = ctx.label([3.4, 2.6, 0.8], '<b>setup() once → loop() forever</b>', { color: 'var(--green)', hidden: true });
      let mode = 'code', acc = 0, blinkT = 0;
      const set = (m) => {
        mode = st.mode = m; st.prog = 0;
        if (m === 'code') st.typed = 0;
        else st.typed = 999;
        bin.visible = m === 'compile' || m === 'upload'; binL.show(bin.visible);
        if (m === 'compile') ctx.ease(0.01, 1, 0.8, (v) => bin.scale.setScalar(v));
        up.set(m === 'upload'); back.set(m === 'serial');
        usbL.show(m === 'upload' || m === 'serial'); flL.show(m === 'upload'); ledL.show(m === 'run' || m === 'serial'); loopL.show(m === 'run');
        lapL.set(m === 'serial' ? '<b>Serial Monitor</b><small>the board talks back</small>' : m === 'compile' ? '<b>compiler</b><small>C++ → machine code</small>' : '<b>you write code</b>');
        lapL.show(m === 'code' || m === 'compile' || m === 'serial');
        if (m === 'serial') st.serial = ['rst:0x1 (POWERON_RESET)', 'entry 0x400805e4'];
        flashChip.material.emissive.setHex(0); b.blueLed.set(false);
        scr.redraw();
      };
      ctx.update((dt, t) => {
        acc += dt;
        if (mode === 'code' && st.typed < 200) st.typed += dt * 38;
        if (mode === 'compile' || mode === 'upload') st.prog = Math.min(1, st.prog + dt / (mode === 'compile' ? 2.4 : 4.2));
        if (mode === 'upload') {
          flashChip.material.emissive.setHex(Math.sin(t * 10) > 0 ? 0x3a1f66 : 0x120a22);
          if (BOOT) BOOT.position.y = 0.12 - (st.prog < 0.25 ? 0.06 : 0);
        } else if (BOOT) BOOT.position.y = 0.12;
        if (mode === 'run' || mode === 'serial') {
          blinkT += dt; b.blueLed.set(Math.floor(blinkT * 2) % 2 === 0, 1.6);
          if (mode === 'serial' && Math.floor(blinkT) !== Math.floor(blinkT - dt)) st.serial.push(Math.floor(blinkT) % 4 ? 'blink!' : `uptime ${Math.floor(blinkT)} s`);
        }
        if (acc > 0.09) { acc = 0; scr.redraw(); }
      });
      return {
        view: { target: [-0.6, 1.0, 0.2], dist: 14, theta: 0.18, phi: 1.02 }, narrowK: 1.15,
        steps: [
          { t: 'Write the recipe', chip: 'Write', d: 'You type instructions in a friendly language (here Arduino C++). <code>setup()</code> runs once, <code>loop()</code> repeats forever.', on() { set('code'); }, view: { target: [-4.2, 1.5, -0.6], dist: 9.5, theta: 0.1, phi: 1.08 }, dur: 6.5 },
          { t: 'Compile', chip: 'Compile', d: 'Press ✓. The compiler translates your text into <b>machine code</b> — a <code>.bin</code> file of 0s and 1s made just for this chip.', on() { set('compile'); }, view: { target: [-2.6, 1.3, -0.6], dist: 10, theta: 0.25 } },
          { t: 'Upload over USB', chip: 'Upload', d: 'Press →. Bits rush down the cable. The <b>USB-to-serial chip</b> turns USB into the chip’s UART language (TX/RX). The IDE pulls BOOT low automatically.', on() { set('upload'); }, view: { target: [0.8, 0.6, 0.8], dist: 9, theta: 0.35 }, dur: 6 },
          { t: 'Bootloader writes flash', chip: 'Flash', d: 'A tiny program baked into the chip (the <b>bootloader</b>) receives the bytes and writes them into <b>flash memory</b> — that’s why it survives power-off.', on() { set('upload'); st.prog = 0.5; }, view: { target: [3.4, 0.6, 0.8], dist: 6.5, theta: 0.55, phi: 0.9 }, dur: 5 },
          { t: 'Reset and run', chip: 'Run', d: 'The IDE resets the board. Now your code runs on its own: pin 2 goes HIGH (3.3 V) and LOW (0 V) every half second. Blink!', on() { set('run'); }, view: { target: [3.2, 0.5, 0.6], dist: 7, theta: 0.2, phi: 0.95 } },
          { t: 'Serial Monitor', chip: 'Debug', d: 'Your code calls <code>Serial.println()</code>; messages travel <b>back</b> up the cable to the Serial Monitor. This is your #1 debugging tool.', on() { set('serial'); }, view: { target: [-1.6, 1.2, 0.2], dist: 12, theta: 0.2 }, dur: 6.5 }
        ]
      };
    }
  });
})();
