/* Extra chapter: Industrial IoT — RS-485, Modbus and CAN bus */
(function () {
  const crc16 = (bytes) => { let c = 0xffff; for (const b of bytes) { c ^= b; for (let i = 0; i < 8; i++) c = c & 1 ? (c >>> 1) ^ 0xa001 : c >>> 1; } return c; };
  const hex = (n) => n.toString(16).toUpperCase().padStart(2, '0');
  IOT.add({
    id: 'c32', n: 11.6, color: 'orange', level: 'Advanced', short: 'Factory buses', title: 'Industrial IoT: RS-485, Modbus and CAN bus',
    sub: 'how factories, farms and cars send data over long, noisy wires — and how an ESP32 joins in', tag: 'factory floor bus',
    html: `
${IOT.kid('A factory is <b>loud</b>: big motors and welders spray electrical noise everywhere. RS-485 sends every message on <b>two wires at once</b>, one the mirror image of the other. Noise hits both wires the same way, so the receiver only listens to the <b>difference</b> — like two friends whispering the same secret, one of them backwards.')}
<div data-stage></div>
<h3>Wired buses compared</h3>
<div class="tbl scroll"><table class="stack"><thead><tr><th>Bus</th><th>Distance</th><th>Devices</th><th>Speed</th><th>Wires</th><th>Lives in</th></tr></thead><tbody>
  <tr><td data-l="Bus"><b>I²C / SPI / UART</b></td><td data-l="Distance">~0.1–2 m</td><td data-l="Devices">a few</td><td data-l="Speed">up to MHz</td><td data-l="Wires">2–4 + GND</td><td data-l="Lives in">one circuit board</td></tr>
  <tr><td data-l="Bus"><b>RS-485</b></td><td data-l="Distance">up to 1200 m</td><td data-l="Devices">32 (256 with modern chips)</td><td data-l="Speed">9.6 kbit/s – 10 Mbit/s</td><td data-l="Wires">twisted pair A/B + GND</td><td data-l="Lives in">factories, solar, HVAC, farms</td></tr>
  <tr><td data-l="Bus"><b>CAN</b></td><td data-l="Distance">40 m at 1 Mbit/s, ~500 m slower</td><td data-l="Devices">~100</td><td data-l="Speed">125 k – 1 Mbit/s (CAN FD faster)</td><td data-l="Wires">twisted pair CANH/CANL</td><td data-l="Lives in">cars, robots, tractors, e-bikes</td></tr>
  <tr><td data-l="Bus"><b>Industrial Ethernet</b></td><td data-l="Distance">100 m per cable</td><td data-l="Devices">many</td><td data-l="Speed">100 Mbit/s +</td><td data-l="Wires">Cat5e/6</td><td data-l="Lives in">PLCs, Modbus TCP, PROFINET</td></tr>
</tbody></table></div>
<h3>Why two wires beat one</h3>
<div class="two">
  <div class="widget" style="--c:var(--orange)"><h4>Noise lab</h4>
    <div class="ctl"><label for="dfN">Noise</label><input type="range" id="dfN" min="0" max="10" value="6"><output id="dfNo"></output></div>
    <p><span class="readout" id="dfOut"></span></p>
    <p class="small">Same 16 bits sent both ways. The single wire compares against a fixed threshold; RS-485 compares A with B.</p>
  </div>
  <div class="figure"><svg id="dfSvg" viewBox="0 0 400 250" style="width:100%" role="img" aria-label="Single wire versus differential pair with noise"></svg></div>
</div>
<h3>Modbus: the factory’s oldest language</h3>
<p>One <b>master</b> (your ESP32 or a PLC) asks; each <b>slave</b> device has an ID (1–247) and answers only when called. Data lives in numbered <b>registers</b>. Every frame ends with a <b>CRC</b> checksum, so damaged messages are thrown away.</p>
<div class="two">
  <div class="widget" style="--c:var(--purple)"><h4>Build a Modbus RTU frame</h4>
    <div class="ctl"><label for="mbId">Device ID</label><input type="range" id="mbId" min="1" max="247" value="2"><output id="mbIdo"></output></div>
    <div class="ctl"><label for="mbF">Function</label><select id="mbF"><option value="3">03 · read holding registers</option><option value="6">06 · write one register</option></select></div>
    <div class="ctl"><label for="mbA">Register</label><input type="range" id="mbA" min="0" max="100" value="0"><output id="mbAo"></output></div>
    <div class="ctl"><label for="mbV" id="mbVl">How many</label><input type="range" id="mbV" min="1" max="20" value="1"><output id="mbVo"></output></div>
  </div>
  <div><div class="bits" id="mbBytes" style="font-size:1.1em"></div><p class="small" id="mbSay"></p></div>
</div>
${IOT.code('modbus_read.ino — ESP32 + MAX3485 (ModbusMaster library)', `<span class="k">#include</span> <span class="s">&lt;ModbusMaster.h&gt;</span>
ModbusMaster dev;
<span class="k">const int</span> DE_RE = <span class="n">4</span>;                                <span class="c">// transceiver: HIGH = talk, LOW = listen</span>
<span class="k">void</span> <span class="f">preTx</span>()  { <span class="f">digitalWrite</span>(DE_RE, HIGH); }
<span class="k">void</span> <span class="f">postTx</span>() { <span class="f">digitalWrite</span>(DE_RE, LOW); }

<span class="k">void</span> <span class="f">setup</span>() {
  Serial.<span class="f">begin</span>(<span class="n">115200</span>);
  <span class="f">pinMode</span>(DE_RE, OUTPUT); <span class="f">postTx</span>();
  Serial2.<span class="f">begin</span>(<span class="n">9600</span>, SERIAL_8N1, <span class="n">16</span>, <span class="n">17</span>);         <span class="c">// RX 16, TX 17 → MAX3485</span>
  dev.<span class="f">begin</span>(<span class="n">2</span>, Serial2);                              <span class="c">// talk to device ID 2</span>
  dev.<span class="f">preTransmission</span>(preTx); dev.<span class="f">postTransmission</span>(postTx);
}
<span class="k">void</span> <span class="f">loop</span>() {
  <span class="k">if</span> (dev.<span class="f">readHoldingRegisters</span>(<span class="n">0</span>, <span class="n">1</span>) == dev.ku8MBSuccess)
    Serial.<span class="f">println</span>(dev.<span class="f">getResponseBuffer</span>(<span class="n">0</span>) / <span class="n">10.0</span>);  <span class="c">// 725 → 72.5 °C</span>
  <span class="f">delay</span>(<span class="n">1000</span>);
}`)}
<div class="grid g4">
  <div class="sticky" style="--s:var(--orange-s)"><h4>CAN: no master</h4>Every node can talk. Messages carry an <b>ID</b> instead of an address; if two start together, the <b>lower ID wins</b> and nothing is lost.</div>
  <div class="sticky" style="--s:var(--blue-s)"><h4>4–20 mA loop</h4>Old-school but brilliant: 4 mA = 0%, 20 mA = 100%, and <b>0 mA = broken wire</b>. Current doesn’t fade over long cables.</div>
  <div class="sticky" style="--s:var(--green-s)"><h4>24 V logic</h4>Factory sensors and PLCs use 24 V signals. Use optocouplers or a 24 V input module — never straight into a 3.3 V pin.</div>
  <div class="sticky" style="--s:var(--pink-s)"><h4>Gateways</h4>An ESP32 that reads Modbus/CAN and publishes MQTT turns an old machine into an IoT device.</div>
</div>
<ul class="checklist card" style="--c:var(--green)">
  <li><b>Twisted pair</b> cable (Cat5 is fine) — the twists cancel noise</li>
  <li><b>Daisy-chain</b> the devices one after another, never a star</li>
  <li><b>120 Ω terminator</b> at the two far ends only</li>
  <li>Share a ground/shield wire; use a 3.3 V transceiver (MAX3485, SN65HVD72) with an ESP32</li>
  <li>Same baud rate, parity and stop bits on every device (e.g. 9600 8N1)</li>
</ul>
${IOT.quiz([
  { q: 'Why does RS-485 work in a noisy factory?', o: ['The receiver looks at the difference between two wires, and noise hits both equally', 'It uses very thick wires', 'It sends each message 100 times'], a: 0, why: 'That’s differential signalling. Twisting the pair makes the noise on both wires even more equal.' },
  { q: 'Where do the 120 Ω terminating resistors go?', o: ['At the two far ends of the bus', 'On every device', 'Nowhere'], a: 0, why: 'They soak up the signal at the ends so it doesn’t bounce back as an echo.' },
  { q: 'Two CAN nodes start sending at the same moment. What happens?', o: ['The message with the lower ID wins; the other waits and tries again', 'Both messages are destroyed', 'The bus catches fire'], a: 0, why: 'Bitwise arbitration: a 0 bit (dominant) overrides a 1, so the lowest ID keeps talking.' }
])}`,
    init(sec) {
      const q = (s) => sec.querySelector(s);
      const bits = [1, 0, 1, 1, 0, 0, 1, 0, 1, 1, 1, 0, 0, 1, 0, 1];
      const drawDF = () => {
        const nAmt = +q('#dfN').value; q('#dfNo').textContent = nAmt;
        let s = 3; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647) - 0.5;
        const n = Array.from({ length: 160 }, (_, i) => (Math.sin(i * 0.9) * 0.6 + rnd() * 1.4 + (i % 37 === 5 ? 2.2 : 0)) * nAmt / 10 * 1.6);
        const X = (i) => 20 + i * 2.3;
        let single = '', A = '', B = '', D = '', errS = 0, marks = '';
        for (let i = 0; i < 160; i++) {
          const b = bits[Math.floor(i / 10)], noise = n[i];
          const vs = (b ? 1 : 0) + noise, a = (b ? 1 : 0) + noise, bb = (b ? 0 : 1) + noise, d = a - bb;
          single += `${i ? 'L' : 'M'}${X(i)} ${60 - vs * 26}`; A += `${i ? 'L' : 'M'}${X(i)} ${150 - a * 22}`; B += `${i ? 'L' : 'M'}${X(i)} ${150 - bb * 22}`; D += `${i ? 'L' : 'M'}${X(i)} ${228 - d * 14}`;
          if (i % 10 === 5 && (vs > 0.5 ? 1 : 0) !== b) { errS++; marks += `<circle cx="${X(i)}" cy="${60 - vs * 26}" r="7" fill="none" stroke="var(--red)" stroke-width="2.5"/>`; }
        }
        q('#dfSvg').innerHTML = `<text x="20" y="14" font-size="13">single wire</text><path d="M20 47 H390" stroke="var(--muted)" stroke-dasharray="4 4"/><path d="${single}" fill="none" stroke="var(--red)" stroke-width="2"/>${marks}
          <text x="20" y="98" font-size="13">RS-485: A (orange) and B (blue)</text><path d="${A}" fill="none" stroke="var(--orange)" stroke-width="2"/><path d="${B}" fill="none" stroke="var(--blue)" stroke-width="2"/>
          <text x="20" y="196" font-size="13">receiver sees A − B</text><path d="M20 228 H390" stroke="var(--muted)" stroke-dasharray="4 4"/><path d="${D}" fill="none" stroke="var(--green)" stroke-width="3"/>`;
        q('#dfOut').innerHTML = `single wire: ${errS} wrong bits <small>· RS-485: 0 wrong</small>`;
      };
      q('#dfN').addEventListener('input', drawDF); drawDF();
      const drawMB = () => {
        const id = +q('#mbId').value, f = +q('#mbF').value, a = +q('#mbA').value, v = +q('#mbV').value;
        q('#mbIdo').textContent = id; q('#mbAo').textContent = a;
        q('#mbVl').textContent = f === 3 ? 'How many' : 'New value'; q('#mbV').max = f === 3 ? 20 : 1000; q('#mbVo').textContent = v;
        const body = [id, f, a >> 8, a & 255, v >> 8, v & 255], c = crc16(body), all = body.concat([c & 255, c >> 8]);
        const tag = ['ID', 'func', 'reg hi', 'reg lo', f === 3 ? 'count hi' : 'value hi', f === 3 ? 'count lo' : 'value lo', 'CRC lo', 'CRC hi'];
        q('#mbBytes').innerHTML = all.map((b, i) => `<i style="display:inline-flex;flex-direction:column;align-items:center;margin:2px"><span class="${i < 2 ? 'n' : i > 5 ? 'h' : ''}">${hex(b)}</span><small style="font-size:11px">${tag[i]}</small></i>`).join('');
        q('#mbSay').innerHTML = f === 3 ? `“Device <b>${id}</b>, please send me <b>${v}</b> register${v > 1 ? 's' : ''} starting at <b>${a}</b>.” The reply carries ${v * 2} data bytes.` : `“Device <b>${id}</b>, set register <b>${a}</b> to <b>${v}</b>.” The device echoes the same frame back to confirm.`;
      };
      ['#mbId', '#mbF', '#mbA', '#mbV'].forEach((s) => q(s).addEventListener('input', drawMB)); drawMB();
    },
    scene(ctx) {
      const { C, THREE } = ctx;
      ctx.box(20, 0.2, 10, 0x8e98a8, { y: -0.1 });
      ctx.box(20, 0.02, 0.25, C.yellow, { y: 0.01, z: 3.6, edges: false });
      /* conveyor with boxes */
      const belt = ctx.box(15, 0.2, 1.4, C.ink, { x: 0.5, y: 0.9, z: -2.6 });
      [-6.5, -2, 2.5, 7].forEach((x) => ctx.box(0.25, 0.8, 1.2, C.gray, { x, y: 0.4, z: -2.6 }));
      const crates = [0, 1, 2, 3, 4].map((i) => ctx.box(0.8, 0.6, 0.8, C.wood, { x: -7 + i * 3, y: 1.3, z: -2.6 }));
      /* the twisted pair bus */
      const X0 = -8.4, X1 = 8.4, BZ = 2.0, BY = 0.6;
      const helix = (ph) => { const p = []; for (let i = 0; i <= 200; i++) { const x = X0 + (X1 - X0) * i / 200, a = i * 0.9 + ph; p.push([x, BY + Math.sin(a) * 0.07, BZ + Math.cos(a) * 0.07]); } return p; };
      ctx.wire(helix(0), C.orange, { r: 0.04, seg: 400 }); ctx.wire(helix(Math.PI), C.blue, { r: 0.04, seg: 400 });
      const busL = ctx.label([0, 0.9, BZ + 0.4], '<b>twisted pair A/B</b><small>up to 1200 m</small>', { color: 'var(--orange)' });
      const terms = [X0, X1].map((x) => { const r = ctx.resistor({ x: x + (x < 0 ? -0.35 : 0.35), y: BY, z: BZ, s: 0.7 }); return r; });
      const termL = terms.map((r) => ctx.label(r, '<b>120 Ω</b>', { dy: 0.7, color: 'var(--purple)', hidden: true }));
      /* master gateway */
      const gw = ctx.group({ x: -7.0, z: 0.2 });
      ctx.box(2.4, 0.9, 1.6, C.dark, { parent: gw, y: 0.45 });
      KIT.esp32(ctx, { parent: gw, y: 0.9, x: -0.2, s: 0.4 });
      KIT.module(ctx, { parent: gw, y: 0.9, x: 0.85, z: 0.3, pcb: C.red, w: 0.6, d: 0.5, part: 'chip', pins: 4 });
      ctx.wire([[-7.0, 0.5, 1.0], [-7.0, 0.5, 1.6], [-7.0, BY, BZ]], C.ink, { r: 0.04 });
      const gwL = ctx.label(gw, '<b>ESP32 gateway</b><small>Modbus master · MQTT out</small>', { dy: 1.5, color: 'var(--teal)' });
      /* three slave devices */
      const devs = [
        { x: -3.0, name: 'energy meter', id: 1, col: C.white, txt: () => '230.4 V', val: '230.4 V' },
        { x: 1.2, name: 'temperature controller', id: 2, col: C.dark, txt: () => '72.5°C', val: '72.5 °C' },
        { x: 5.4, name: 'motor drive', id: 3, col: 0x5d7fa6, txt: () => '48.0 Hz', val: '48.0 Hz' }
      ].map((d) => {
        const g = ctx.group({ x: d.x, z: 0.2 });
        ctx.box(1.7, 2.0, 1.1, d.col, { parent: g, y: 1.0, mo: { emissive: 0 } });
        const scr = ctx.canvasPlane(1.3, 0.5, 200, 76, (gx, W, H) => { gx.fillStyle = '#10131f'; gx.fillRect(0, 0, W, H); gx.fillStyle = d.id === 2 ? '#ff4d4d' : '#35e094'; gx.font = '700 40px JetBrains Mono, monospace'; gx.textAlign = 'center'; gx.fillText(d.txt(), W / 2, 54); }, { parent: g, y: 1.45, z: 0.56 });
        const led = ctx.sphere(0.07, C.green, { parent: g, x: 0.6, y: 0.4, z: 0.57, glow: true });
        ctx.wire([[d.x, 0.4, 0.75], [d.x, 0.35, 1.5], [d.x, BY, BZ]], C.ink, { r: 0.035 });
        const L = ctx.label(g, `<b>ID ${d.id}</b><small>${d.name}</small>`, { dy: 2.5, color: 'var(--ink)' });
        const say = ctx.label(g, '', { dy: 3.3, color: 'var(--muted)', hidden: true });
        return Object.assign(d, { g, scr, led, L, say, body: g.children[0] });
      });
      ctx.cyl(0.5, 0.5, 1.2, C.blue, { x: 7.6, y: 1.5, z: -2.6, rz: Math.PI / 2 });
      /* noise source: a welder throwing sparks */
      const weld = ctx.group({ x: 3.2, z: 4.4 });
      ctx.box(1.4, 1.1, 1.0, C.red, { parent: weld, y: 0.55 });
      ctx.cyl(0.05, 0.05, 1.3, C.dark, { parent: weld, x: -0.5, y: 1.6, rz: 0.6 });
      const sparks = Array.from({ length: 10 }, () => ({ m: ctx.sphere(0.05, C.yellow, { parent: weld, glow: true }), v: new THREE.Vector3(), life: 0 }));
      const zaps = [0, 1, 2].map(() => ctx.ring(0.5, C.yellow, { w: 0.06, op: 0.7, x: 3.2, y: 0.4, z: 4.0 }));
      const weldL = ctx.label(weld, '<b>welder</b><small>electrical noise!</small>', { dy: 1.6, color: 'var(--red)', hidden: true });
      /* scope panel: A, B, A−B */
      const NS = 150, hA = [], hB = [];
      ctx.box(6.4, 2.5, 0.12, C.ink, { x: 0.5, y: 3.6, z: -3.7 });
      [-2.6, 3.6].forEach((x) => ctx.box(0.14, 2.4, 0.14, C.dark, { x, y: 1.2, z: -3.7 }));
      const S = { mode: 'map', noise: 0, bitT: 0, bit: 1 };
      const scope = ctx.canvasPlane(6.15, 2.28, 640, 238, (g, W, H) => {
        g.fillStyle = '#10131f'; g.fillRect(0, 0, W, H); g.font = '600 20px JetBrains Mono, monospace';
        const lane = (arr, y0, col, k = 30) => { g.strokeStyle = col; g.lineWidth = 3; g.beginPath(); arr.forEach((v, i) => { const x = 110 + (i + NS - arr.length) * (W - 120) / (NS - 1); i ? g.lineTo(x, y0 - v * k) : g.moveTo(x, y0 - v * k); }); g.stroke(); };
        g.fillStyle = '#ff7a1a'; g.fillText('A', 14, 62); g.fillStyle = '#6ea8ff'; g.fillText('B', 14, 128); g.fillStyle = '#35e094'; g.fillText('A − B', 14, 206);
        lane(hA, 70, '#ff7a1a'); lane(hB, 136, '#6ea8ff'); lane(hA.map((v, i) => v - hB[i]), 200, '#35e094', 22);
        g.fillStyle = '#cfd5ff'; g.fillText(S.noise > 0.05 ? 'noise hits A and B equally…' : 'clean signal', 110, 24); g.fillStyle = '#35e094'; g.textAlign = 'right'; g.fillText('…the difference stays clean', W - 12, H - 8); g.textAlign = 'left';
      }, { x: 0.5, y: 3.6, z: -3.63 });
      /* packets along the bus */
      const devCurve = (x, back) => ctx.curve([[-7.0, BY + 0.05, BZ], [(-7.0 + x) / 2, BY + 0.12, BZ], [x, BY + 0.05, BZ], [x, 0.9, 0.9]]);
      const curves = devs.map((d) => devCurve(d.x));
      const pool = [0, 1, 2, 3].map(() => ctx.label([0, 0, 0], '', { hidden: true }));
      let pi = 0;
      const pk = (c, col, text, o = {}) => { const L = pool[pi++ % pool.length]; const m = ctx.send(c, { color: col, dur: o.dur || 1.8, size: 0.17, reverse: o.back, onArrive: () => { L.show(false); o.done && o.done(); } }); L.target = m; L.el.style.setProperty('--lc', o.lc || 'var(--purple)'); L.set(`<b>${text}</b>`).show(true); };
      const timers = []; let tok = 0;
      const after = (s, fn, my) => timers.push({ at: ctx.t + s, fn, my });
      const echo = ctx.sphere(0.2, C.red, { glow: true }); echo.visible = false;
      let eU = -1, eTerm = false;
      ctx.update((dt, t) => {
        for (let i = timers.length - 1; i >= 0; i--) if (t >= timers[i].at) { const x = timers.splice(i, 1)[0]; if (x.my === tok) x.fn(); }
        crates.forEach((c) => { c.position.x += dt * 1.2; if (c.position.x > 7.5) c.position.x = -7.5; });
        // noise + scope
        const noisy = S.mode === 'diff';
        S.noise += ((noisy ? 1 : 0) - S.noise) * Math.min(1, dt * 2);
        S.bitT += dt; if (S.bitT > 0.35) { S.bitT = 0; S.bit = Math.random() > 0.5 ? 1 : 0; }
        const n = S.noise * (Math.sin(t * 37) * 0.35 + (Math.random() - 0.5) * 0.9 + (Math.random() < 0.05 ? 1.2 : 0));
        hA.push(S.bit + n); hB.push(1 - S.bit + n); if (hA.length > NS) { hA.shift(); hB.shift(); }
        if (Math.floor(t * 16) !== S.sf) { S.sf = Math.floor(t * 16); scope.redraw(); }
        sparks.forEach((s) => { if (!noisy) { s.m.visible = false; return; } s.life -= dt; if (s.life <= 0) { s.life = 0.4 + Math.random() * 0.4; s.m.position.set(-1.1, 1.0, 0.3); s.v.set((Math.random() - 0.5) * 3, Math.random() * 3, (Math.random() - 0.2) * 2); } s.v.y -= dt * 8; s.m.position.addScaledVector(s.v, dt); s.m.visible = true; });
        zaps.forEach((z, i) => { z.visible = noisy; const p = (t * 0.8 + i / 3) % 1; z.scale.setScalar(1 + p * 5); z.material.opacity = 0.7 * (1 - p); });
        // reflection demo
        if (eU >= 0) {
          eU += dt / 3.2; echo.visible = true;
          const u = eU < 0.5 ? eU / 0.5 : 1 - (eU - 0.5) / 0.5;
          echo.position.set(-7.0 + (X1 - -7.0) * u, BY + 0.25, BZ);
          echo.material.color.setHex(eU < 0.5 ? C.yellow : C.red);
          if (eTerm && eU >= 0.5) { echo.visible = false; eU = -1; }
          if (eU >= 1) { echo.visible = false; eU = -1; }
        }
      });
      const reset = (m) => {
        const my = ++tok; S.mode = m;
        devs.forEach((d) => { d.say.show(false); d.body.material.emissive.setHex(0); });
        termL.forEach((l) => l.show(m === 'term')); weldL.show(m === 'diff'); busL.show(m === 'map' || m === 'diff');
        echo.visible = false; eU = -1; pool.forEach((l) => l.show(false));
        return my;
      };
      const ask = (my, k, done) => {
        const d = devs[k];
        devs.forEach((o, j) => { if (j !== k) { o.say.set('<small>not my ID — ignore</small>').show(true); after(1.8, () => o.say.show(false), my); } });
        pk(curves[k], C.purple, `ID ${d.id} · read reg 0`, { done: () => { if (my !== tok) return; d.body.material.emissive.setHex(0x334400); d.led.visible = false; after(0.25, () => { d.led.visible = true; d.body.material.emissive.setHex(0); pk(curves[k], C.green, `ID ${d.id}: ${d.val}`, { back: true, lc: 'var(--green)', done }); }, my); } });
      };
      [[gw, 2], [devs[1].g, 2], [weld, 1]].forEach(([o, k]) => ctx.onPick(o, () => ctx.goStep(k)));
      return {
        view: { target: [0, 1.6, 0.2], dist: 18.5, theta: 0, phi: 1.0 }, narrowK: 1.5,
        steps: [
          { t: 'The factory bus', chip: 'The bus', d: 'One <b>twisted pair</b> runs past every machine — a gateway, an energy meter, a temperature controller and a motor drive — <b>daisy-chained</b> one after another, hundreds of metres long.', on() { reset('map'); }, dur: 6.5 },
          { t: 'Noise vs two wires', chip: 'Differential', d: 'The welder sprays <b>noise</b> onto the cable. It lands on A and B equally, so the receiver, which only looks at <b>A − B</b>, still reads perfect bits. Twisting keeps the noise equal.', on() { reset('diff'); }, view: { target: [1.6, 2.2, -0.2], dist: 14, theta: 0.15, phi: 1.05 }, dur: 9 },
          { t: 'Modbus: ask one device', chip: 'Request', d: 'The gateway (master) sends <b>“ID 2, read register 0”</b>. Every device hears it, but only ID 2 answers: <b>72.5 °C</b>. The CRC at the end catches damaged frames.', on() { const my = reset('mb'); const go = () => { if (my === tok) ask(my, 1, () => after(1.5, go, my)); }; go(); }, view: { target: [-2.2, 1.4, 0.8], dist: 13, theta: 0.1, phi: 1.0 }, dur: 9 },
          { t: 'Polling everyone in turn', chip: 'Polling', d: 'Then it asks ID 1, ID 2, ID 3, round and round, and publishes each answer to <b>MQTT</b>. The old machines become part of the internet of things without changing them.', on() { const my = reset('mb'); let k = 0; const go = () => { if (my === tok) ask(my, k, () => { k = (k + 1) % 3; after(0.6, go, my); }); }; go(); }, dur: 12 },
          { t: 'Terminators stop echoes', chip: '120 Ω', d: 'A signal reaching the open end of a cable <b>bounces back</b> like an echo and garbles the next bits (red). A <b>120 Ω</b> resistor at each far end soaks it up.', on() { const my = reset('term'); eTerm = false; const go = () => { if (my !== tok) return; eU = 0; after(3.6, () => { eTerm = !eTerm; go(); }, my); }; go(); }, view: { target: [3.8, 1.2, 1.4], dist: 12, theta: 0.1, phi: 1.0 }, dur: 9 },
          { t: 'CAN: everyone may talk', chip: 'CAN', d: 'On a <b>CAN</b> bus there’s no master. ID 1 and ID 3 start at the same moment: their bits clash, the <b>lower message ID (0x080) wins</b> and keeps going; the other backs off and retries. Cars are full of this.', on() { const my = reset('can'); const go = () => { if (my !== tok) return; pk(curves[2], C.gray, '0x100 …', { back: true, dur: 0.9, lc: 'var(--muted)' }); pk(curves[0], C.orange, '0x080 wins!', { back: true, dur: 1.6, lc: 'var(--orange)', done: () => { [1, 2].forEach((k) => pk(curves[k], C.orange, k === 1 ? 'everyone hears' : '', { dur: 1.4, lc: 'var(--orange)' })); after(2.0, () => pk(curves[2], C.blue, '0x100 retry ✓', { back: true, lc: 'var(--blue)' }), my); } }); after(5.5, go, my); }; go(); }, dur: 11 }
        ]
      };
    }
  });
})();
