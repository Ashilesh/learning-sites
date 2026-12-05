/* Chapter 5: Multimeter. Chapter 6: Voltage & power. Chapter 7: Equipment */
(function () {
  IOT.add({
    id: 'c05', n: 5, color: 'teal', level: 'Beginner', short: 'The multimeter', title: 'The multimeter: a stethoscope for circuits',
    sub: 'measure volts, ohms, amps — and hear wires beep', tag: 'multimeter in action',
    html: `
${IOT.kid('A doctor listens to your heart to find out what’s wrong. A <b>multimeter</b> lets you “listen” to a circuit: is there power here? is this wire broken? how much electricity is this gadget eating?')}
<div data-stage></div>
<div class="grid">
  <div class="card" style="--c:var(--pink)"><h4>Measure voltage (V⎓)</h4><ol class="small"><li>Black probe in <b>COM</b>, red in <b>VΩ</b>.</li><li>Dial to <b>V⎓</b> (DC), range above what you expect.</li><li>Black on <b>GND</b>, red on the point you want. Measure <b>across</b> (in parallel) — the circuit stays on.</li></ol></div>
  <div class="card" style="--c:var(--orange)"><h4>Measure resistance (Ω)</h4><ol class="small"><li>Turn the circuit <b>OFF</b> first.</li><li>Dial to <b>Ω</b>.</li><li>Touch both ends of the part. For accuracy take it out of the circuit — other parts can add parallel paths.</li></ol></div>
  <div class="card" style="--c:var(--green)"><h4>Continuity (beep)</h4><ol class="small"><li>Power <b>OFF</b>, dial to the speaker icon.</li><li>Touch two points. <b>Beep = connected.</b></li><li>Perfect for broken wires, bad solder joints and accidental shorts between pins.</li></ol></div>
  <div class="card" style="--c:var(--purple)"><h4>Measure current (A)</h4><ol class="small"><li>Move red probe to <b>mA</b> (or <b>10A</b>) jack.</li><li>Break the circuit and put the meter <b>in the loop</b> (in series).</li><li>Never touch a battery’s two ends in current mode: that is a short and blows the meter’s fuse.</li></ol></div>
</div>
<div class="figure"><svg viewBox="0 0 860 200" role="img" aria-label="Parallel for voltage, series for current">
  <g transform="translate(20,10)"><text x="180" y="20" text-anchor="middle" font-size="22" font-family="Permanent Marker" fill="var(--pink)">VOLTS: across</text>
    <rect x="40" y="40" width="280" height="110" rx="8" fill="none" stroke="currentColor" stroke-width="3"/><rect x="28" y="75" width="24" height="40" fill="var(--yellow)" stroke="currentColor" stroke-width="3"/>
    <rect x="150" y="28" width="60" height="24" fill="#e8cfa3" stroke="currentColor" stroke-width="3"/>
    <path d="M150 40 C150 90 130 110 160 150 M210 40 C210 90 230 110 200 150" stroke="none"/>
    <circle cx="180" cy="100" r="30" fill="var(--teal-s)" stroke="currentColor" stroke-width="3"/><text x="180" y="108" text-anchor="middle" font-size="24">V</text>
    <path d="M150 52 L160 76 M210 52 L200 76" stroke="var(--red)" stroke-width="3"/></g>
  <g transform="translate(450,10)"><text x="180" y="20" text-anchor="middle" font-size="22" font-family="Permanent Marker" fill="var(--purple)">AMPS: in the loop</text>
    <path d="M40 40 H150 M210 40 H320 V150 H40 V40" fill="none" stroke="currentColor" stroke-width="3"/><rect x="28" y="75" width="24" height="40" fill="var(--yellow)" stroke="currentColor" stroke-width="3"/>
    <circle cx="180" cy="40" r="30" fill="var(--purple-s)" stroke="currentColor" stroke-width="3"/><text x="180" y="48" text-anchor="middle" font-size="24">A</text>
    <rect x="240" y="138" width="60" height="24" fill="#e8cfa3" stroke="currentColor" stroke-width="3"/></g>
  <text x="430" y="196" text-anchor="middle" font-size="18" class="t-note">the meter sits beside the part for volts, and becomes part of the wire for amps</text>
</svg></div>
<h3>Your first debugging recipe</h3>
<div class="flow">
  <div class="box" style="--c:var(--pink)"><b>1</b>Is there power? 3V3 → GND should read ≈ 3.3 V</div><div class="arrow">→</div>
  <div class="box" style="--c:var(--green)"><b>2</b>Is GND shared? beep GND-to-GND between boards</div><div class="arrow">→</div>
  <div class="box" style="--c:var(--orange)"><b>3</b>Is the signal moving? HIGH ≈ 3.3 V, LOW ≈ 0 V</div><div class="arrow">→</div>
  <div class="box" style="--c:var(--purple)"><b>4</b>How hungry is it? measure mA for battery life</div>
</div>
<div class="tbl scroll"><table class="stack"><thead><tr><th>You measure</th><th>Healthy reading</th><th>Worry if…</th></tr></thead><tbody>
<tr><td>AA battery</td><td class="num">1.5 – 1.6 V</td><td>below 1.2 V (nearly empty)</td></tr>
<tr><td>USB 5 V pin</td><td class="num">4.75 – 5.25 V</td><td>drops a lot when Wi-Fi starts (weak cable/charger)</td></tr>
<tr><td>ESP32 3V3 pin</td><td class="num">3.2 – 3.4 V</td><td>below 3.0 V (random resets, “brownout”)</td></tr>
<tr><td>Li-ion cell</td><td class="num">3.0 – 4.2 V</td><td>below 3.0 V (deeply discharged)</td></tr>
<tr><td>Pin set HIGH</td><td class="num">≈ 3.3 V (ESP32) / 5 V (Uno)</td><td>≈ 1–2 V: pin overloaded or wrong mode</td></tr>
</tbody></table></div>
${IOT.quiz([
  { q: 'To measure current, the meter goes…', o: ['in series (part of the loop)', 'in parallel (across a part)', 'touching only GND'], a: 0, why: 'All current must pass through the meter to be counted.' },
  { q: 'Which mode finds a broken jumper wire fastest?', o: ['Continuity (beep)', 'AC volts', '10 A'], a: 0, why: 'No beep from end to end = the wire is broken inside.' }
])}`,
    scene(ctx) {
      const { C } = ctx;
      const mm = ctx.group({ x: -1.8, rx: -0.15 });
      ctx.box(3, 0.6, 5, C.yellow, { parent: mm, y: 0.3 });
      ctx.box(2.6, 0.62, 4.6, C.dark, { parent: mm, y: 0.32, edges: false });
      const lcd = ctx.canvasPlane(2.2, 1.1, 320, 160, () => {}, { parent: mm, y: 0.64, z: -1.4, rx: -Math.PI / 2 });
      const dial = ctx.group({ parent: mm, y: 0.62, z: 0.4 });
      ctx.cyl(0.9, 0.9, 0.2, C.silver, { parent: dial, y: 0.1 });
      const ptr = ctx.box(0.16, 0.1, 0.9, C.ink, { parent: dial, y: 0.25, z: -0.35 });
      const modes = ['OFF', 'V⎓', 'V~', 'Ω', '•))', 'mA'];
      modes.forEach((m, i) => { const a = Math.PI - (i / (modes.length - 1)) * Math.PI * 1.2 - 0.6 + Math.PI / 2; const t = ctx.text(m, { w: 0.5, h: 0.25, size: 36, color: '#ffffff' }); t.rotation.x = -Math.PI / 2; t.position.set(Math.cos(a) * 1.2, 0.66, 0.4 - Math.sin(a) * 1.2); mm.add(t); });
      const jacks = ['10A', 'mA', 'COM', 'VΩ'].map((n, i) => { const j = ctx.cyl(0.16, 0.16, 0.05, i === 2 ? C.black : C.red, { parent: mm, x: -0.9 + i * 0.6, y: 0.65, z: 1.9 }); const t = ctx.text(n, { w: 0.5, h: 0.18, size: 30 }); t.rotation.x = -Math.PI / 2; t.position.set(-0.9 + i * 0.6, 0.66, 2.2); mm.add(t); return j; });
      // circuit on the right
      ctx.box(4.6, 0.12, 4, C.cream, { x: 2.6, y: 0.06 });
      const bat = ctx.group({ x: 1.4, y: 0.4, z: 0.2 });
      ctx.cyl(0.35, 0.35, 1.6, C.ink, { parent: bat, rz: Math.PI / 2 }); ctx.cyl(0.36, 0.36, 0.5, C.orange, { parent: bat, rz: Math.PI / 2, x: 0.55 });
      const res = ctx.resistor({ x: 3.6, y: 0.35, z: -0.9, len: 1 });
      const loopW = ctx.wire([[0.6, 0.4, 0.2], [0.6, 0.3, -0.9], [3.0, 0.3, -0.9]], C.red, { r: 0.04 });
      const loopW2 = ctx.wire([[4.2, 0.3, -0.9], [4.6, 0.3, -0.9], [4.6, 0.3, 1.2], [2.6, 0.3, 1.2], [2.2, 0.4, 0.2]], C.black, { r: 0.04 });
      const tips = [new THREE.Vector3(), new THREE.Vector3()], goals = [new THREE.Vector3(1.0, 0.7, 1.6), new THREE.Vector3(1.6, 0.7, 1.6)];
      const probes = [C.black, C.red].map((col) => { const g = ctx.group(); ctx.cyl(0.08, 0.08, 0.9, col, { parent: g, y: 0.55 }); ctx.cone(0.03, 0.2, C.silver, { parent: g, y: 0.0, rx: Math.PI }); return g; });
      let cables = [null, null], jackIdx = [2, 3];
      tips[0].copy(goals[0]); tips[1].copy(goals[1]);
      const rebuild = () => {
        cables.forEach((c) => c && (ctx.scene.remove(c), c.geometry.dispose()));
        cables = probes.map((p, i) => {
          mm.updateMatrixWorld(true); const j = jacks[jackIdx[i]].getWorldPosition(new THREE.Vector3());
          const top = tips[i].clone().add(new THREE.Vector3(0, 1.0, 0));
          return ctx.wire([[j.x, j.y, j.z], [j.x, j.y + 0.2, j.z + 1.4], [(j.x + top.x) / 2, 0.3, 2.9], [top.x, top.y + 0.2, top.z + 0.5], [top.x, top.y, top.z]], i ? C.red : C.ink, { r: 0.045, seg: 50 });
        });
      };
      let mode = 1, read = '', beep = 0;
      const drawLcd = () => lcd.redraw((g, W, H) => {
        g.fillStyle = '#b9c9a6'; g.fillRect(0, 0, W, H);
        g.fillStyle = '#1d2a1a'; g.font = 'bold 78px JetBrains Mono, monospace'; g.textAlign = 'right'; g.textBaseline = 'middle';
        g.fillText(read, W - 20, H / 2 + 8);
        g.font = 'bold 26px sans-serif'; g.textAlign = 'left'; g.fillText(modes[mode], 14, 30);
        if (beep && mode === 4) { g.fillText('BEEP', 14, H - 24); }
      });
      const ring = ctx.ring(0.5, C.green, { x: 1.3, y: 0.9, z: 1.6, w: 0.08 }); ring.visible = false;
      ctx.update((dt, t) => {
        dial.rotation.y += ((-(mode / (modes.length - 1)) * Math.PI * 1.2 + 0.6) - dial.rotation.y) * Math.min(1, dt * 6);
        let moved = false;
        tips.forEach((tp, i) => { if (tp.distanceTo(goals[i]) > 0.01) { tp.lerp(goals[i], Math.min(1, dt * 4)); moved = true; } probes[i].position.copy(tp); });
        if (moved || !cables[0]) rebuild();
        if (ring.visible) { const k = (t * 1.5) % 1; ring.scale.setScalar(0.5 + k * 1.5); ring.material.opacity = 1 - k; }
      });
      const set = (m, r, a, b, j = [2, 3], bp = 0) => { mode = m; read = r; goals[0].set(...a); goals[1].set(...b); jackIdx = j; beep = bp; ring.visible = !!bp; drawLcd(); };
      const L = { lcd: ctx.label([-1.8, 1.2, -1.5], '<b>display</b>', { color: 'var(--teal)' }), dial: ctx.label([-1.8, 1.4, 0.3], '<b>mode dial</b>', { color: 'var(--orange)' }), jacks: ctx.label([-1.8, 1.0, 1.9], '<b>jacks: black COM, red VΩ / mA</b>', { color: 'var(--pink)' }) };
      const show = (k) => Object.entries(L).forEach(([n, l]) => l.show(k.includes(n)));
      set(0, '', [1.0, 0.7, 2.4], [1.6, 0.7, 2.4]);
      return {
        view: { target: [0.6, 0.6, 0.3], dist: 10.5, theta: 0.25, phi: 0.85 },
        steps: [
          { t: 'Meet the meter', chip: 'Parts', d: 'Display on top, a big mode dial in the middle, and probe jacks at the bottom. Black probe always lives in COM.', on() { set(0, 'OFF', [1.0, 0.7, 2.4], [1.6, 0.7, 2.4]); show(['lcd', 'dial', 'jacks']); } },
          { t: 'Voltage: probes across the battery', chip: 'Volts', d: 'Dial to V⎓. Black on −, red on +. The meter reads the push between the two points: <b>4.98 V</b>.', on() { set(1, '4.98', [2.15, 0.75, 0.2], [0.75, 0.75, 0.2]); show([]); } },
          { t: 'Resistance: power off, probes on both legs', chip: 'Ohms', d: 'Dial to Ω. The meter sends a tiny current of its own and calculates R. A red-red-brown resistor reads <b>219 Ω</b> (within ±5% of 220).', on() { set(3, '219', [3.05, 0.6, -0.9], [4.15, 0.6, -0.9]); show([]); } },
          { t: 'Continuity: does this wire connect?', chip: 'Beep', d: 'Dial to the speaker. Touch both ends of a wire: <b>beep!</b> It’s connected. No beep means a break.', on() { set(4, '0.3', [0.6, 0.6, -0.5], [2.5, 0.6, -0.9], [2, 3], 1); show([]); } },
          { t: 'Current: meter becomes part of the loop', chip: 'Amps', d: 'Red probe moves to the <b>mA</b> jack. Open the loop and bridge the gap with the meter: <b>13.6 mA</b> flows.', on() { set(5, '13.6', [4.6, 0.6, 0.2], [4.6, 0.6, -0.4], [2, 1]); show(['jacks']); } }
        ]
      };
    }
  });

  /* ------------------------------------------------------------------ */
  IOT.add({
    id: 'c06', n: 6, color: 'red', level: 'Beginner → Intermediate', short: 'Voltage & power', title: 'How much voltage — and why?',
    sub: '5 V, 3.3 V, 1.8 V, logic levels, regulators and batteries', tag: 'voltage towers',
    html: `
${IOT.kid('Every board has a favourite “food size”. An Arduino Uno likes 5 V meals. An ESP32 or Raspberry Pi likes smaller 3.3 V meals. Give a 3.3 V board a 5 V meal on its pins and it can get a very bad tummy ache — sometimes forever!')}
<div data-stage></div>
<div class="grid">
  <div class="card" style="--c:var(--red)"><h4>Why 5 V?</h4><p class="small">The classic <b>TTL</b> logic chips of the 1970s ran on 5 V, so it became the standard. USB kept it: every USB port gives <b>5 V</b>. Arduino Uno’s ATmega328P runs on 5 V.</p></div>
  <div class="card" style="--c:var(--blue)"><h4>Why 3.3 V?</h4><p class="small">Modern chips have far smaller transistors that cannot survive 5 V. Lower voltage also means <b>less power and heat</b> (switching power grows with V²) and it suits a lithium battery (3.0–4.2 V). ESP32, Raspberry Pi and most sensors are <b>3.3 V</b>.</p></div>
  <div class="card" style="--c:var(--purple)"><h4>And 1.8 V or lower?</h4><p class="small">Phone chips, new sensors and memory use 1.8 V or less to save even more energy. Boards include <b>regulators</b> so you usually only deal with 5 V and 3.3 V.</p></div>
</div>
<h3>Logic levels: when is a pin HIGH?</h3>
<div class="figure"><svg viewBox="0 0 760 300" role="img" aria-label="Logic level thresholds for 5 V and 3.3 V boards">
  ${[[60, 'Arduino Uno (5 V)', 5, 3.0, 1.5], [420, 'ESP32 (3.3 V)', 3.3, 2.475, 0.825]].map(([x, n, v, hi, lo]) => {
    const y = (u) => 260 - u * 46;
    return `<text x="${x + 110}" y="24" text-anchor="middle" font-size="20" font-family="Permanent Marker">${n}</text>
    <rect x="${x}" y="${y(v)}" width="220" height="${y(hi) - y(v)}" fill="var(--green)" opacity=".8" stroke="currentColor" stroke-width="2"/><text x="${x + 110}" y="${(y(v) + y(hi)) / 2 + 6}" text-anchor="middle" font-size="18" fill="#10291c">HIGH (1)</text>
    <rect x="${x}" y="${y(hi)}" width="220" height="${y(lo) - y(hi)}" fill="var(--yellow)" opacity=".55" stroke="currentColor" stroke-width="2"/><text x="${x + 110}" y="${(y(hi) + y(lo)) / 2 + 6}" text-anchor="middle" font-size="16" fill="#1f2335">no-man’s land (unreliable)</text>
    <rect x="${x}" y="${y(lo)}" width="220" height="${y(0) - y(lo)}" fill="var(--blue)" opacity=".75" stroke="currentColor" stroke-width="2"/><text x="${x + 110}" y="${(y(lo) + y(0)) / 2 + 6}" text-anchor="middle" font-size="18" fill="#fff">LOW (0)</text>
    ${[v, hi, lo, 0].map((u) => `<text x="${x - 8}" y="${y(u) + 5}" text-anchor="end" font-size="15">${u} V</text>`).join('')}`;
  }).join('')}
</svg><figcaption>ESP32 reads HIGH above 0.75 × 3.3 V ≈ 2.5 V. An Uno reads HIGH above 0.6 × 5 V = 3.0 V, so a 3.3 V signal is (just) understood.</figcaption></div>
<div class="callout warn"><b>The #1 beginner mistake.</b> ESP32 and Raspberry Pi pins are <b>not 5 V tolerant</b>. Feeding them a 5 V signal (from an Uno, an HC-SR04 echo pin, a 5 V sensor) can destroy the pin or the chip. Use a <b>level shifter</b> or a <b>voltage divider</b>.</div>
<div class="two">
  <div class="widget" style="--c:var(--red)" id="vdiv"><h4>Voltage-divider calculator</h4>
    <div class="ctl"><label for="vin">Input</label><input type="range" id="vin" min="1" max="12" step="0.1" value="5"><output id="vino"></output></div>
    <div class="ctl"><label for="r1">R1 (top)</label><input type="range" id="r1" min="0" max="7" step="1" value="2"><output id="r1o"></output></div>
    <div class="ctl"><label for="r2">R2 (bottom)</label><input type="range" id="r2" min="0" max="7" step="1" value="4"><output id="r2o"></output></div>
    <p><span class="readout" id="vout"></span></p><p class="small" id="vmsg"></p>
    <p class="small muted"><code>Vout = Vin × R2 ÷ (R1 + R2)</code> — 1 kΩ on top and 2 kΩ below turns 5 V into 3.33 V.</p>
  </div>
  <div class="figure"><svg viewBox="0 0 430 300" role="img" aria-label="Voltage divider schematic">
    <text x="150" y="26" text-anchor="middle" font-size="20">5 V signal in</text><path d="M150 34 V70" stroke="currentColor" stroke-width="3"/>
    <path d="M150 70 l-14 7 l28 14 l-28 14 l28 14 l-28 14 l14 7" fill="none" stroke="var(--orange)" stroke-width="3.5"/><text x="178" y="104" font-size="20">R1 1k</text>
    <path d="M150 140 V160 H240" stroke="currentColor" stroke-width="3"/><circle cx="150" cy="160" r="5" fill="currentColor"/><text x="246" y="166" font-size="19">to ESP32 pin (3.3 V)</text>
    <path d="M150 160 V180 l-14 7 l28 14 l-28 14 l28 14 l-28 14 l14 7 V270" fill="none" stroke="var(--blue)" stroke-width="3.5"/><text x="178" y="222" font-size="20">R2 2k</text>
    <path d="M125 270 H175 M133 280 H167 M142 290 H158" stroke="currentColor" stroke-width="3"/><text x="96" y="285" font-size="18">GND</text>
  </svg></div>
</div>
<h3>Ways to power your project</h3>
<div class="tbl scroll"><table class="stack"><thead><tr><th>Source</th><th>Voltage</th><th>Good for</th><th>Watch out</th></tr></thead><tbody>
<tr><td>USB cable / phone charger</td><td class="num">5 V</td><td>learning, always-plugged devices</td><td>use a good cable; cheap ones drop voltage</td></tr>
<tr><td>Li-ion / LiPo cell (18650)</td><td class="num">3.0–4.2 V</td><td>portable ESP32 projects</td><td>needs a charger (e.g. TP4056 with protection) and a low-dropout 3.3 V regulator</td></tr>
<tr><td>3 × AA</td><td class="num">≈ 4.5 V</td><td>simple, swappable</td><td>voltage sags as they drain</td></tr>
<tr><td>CR2032 coin cell</td><td class="num">3 V</td><td>BLE beacons, tiny sensors</td><td>only ~220 mAh and cannot supply Wi-Fi current peaks</td></tr>
<tr><td>9 V battery</td><td class="num">9 V</td><td>almost nothing in IoT</td><td>small capacity; most energy wasted in the regulator</td></tr>
<tr><td>Solar panel + Li-ion</td><td class="num">5–6 V panel</td><td>outdoor sensors that never get plugged in</td><td>size the panel for cloudy weeks</td></tr>
<tr><td>12 V / 24 V adapter</td><td class="num">12–24 V</td><td>LED strips, motors, pumps</td><td>step down with a buck converter for the board</td></tr></tbody></table></div>
<div class="grid">
  <div class="card" style="--c:var(--orange)"><h4>Linear regulator (LDO)</h4><p class="small">Burns the extra voltage as heat: from 5 V to 3.3 V at 300 mA it wastes (5 − 3.3) × 0.3 ≈ 0.5 W. Simple, quiet, cheap. AMS1117 needs ~1.1 V of headroom; low-dropout parts such as the HT7333 or MCP1700 suit batteries.</p></div>
  <div class="card" style="--c:var(--green)"><h4>Buck converter (step-down)</h4><p class="small">Switches on and off very fast to step voltage down with 85–95 % efficiency. Best when the input is much higher (12 V → 5 V).</p></div>
  <div class="card" style="--c:var(--blue)"><h4>Boost / buck-boost</h4><p class="small">Boost raises voltage (one AA → 5 V). Buck-boost keeps 3.3 V steady while a battery slides from 4.2 V to 3.0 V.</p></div>
</div>
<h3>How hungry is each part?</h3>
<div class="tbl scroll"><table><thead><tr><th>Part</th><th>Typical current</th></tr></thead><tbody>
<tr><td>ESP32 sending over Wi-Fi</td><td class="num">160 – 260 mA peaks</td></tr><tr><td>ESP32 idle with Wi-Fi connected</td><td class="num">≈ 20 – 70 mA</td></tr>
<tr><td>ESP32 chip in deep sleep</td><td class="num">≈ 10 µA (dev boards: often 1–10 mA because of their USB chip and LED)</td></tr>
<tr><td>Arduino Uno board, idle</td><td class="num">≈ 45 mA</td></tr><tr><td>Raspberry Pi 4, idle</td><td class="num">≈ 600 mA (use a 5 V 3 A supply)</td></tr>
<tr><td>One LED</td><td class="num">5 – 20 mA</td></tr><tr><td>One WS2812 pixel, full white</td><td class="num">up to ≈ 60 mA</td></tr><tr><td>SG90 servo moving</td><td class="num">100 – 650 mA</td></tr></tbody></table></div>
<div class="callout tip"><b>Pin current rule.</b> A GPIO pin is a signal, not a power supply. Keep each pin under about 20 mA (Uno and ESP32) or about 16 mA (Raspberry Pi). Motors, relays, strips and servos get their own supply plus a transistor or driver — and a <b>shared GND</b>.</div>
${IOT.quiz([
  { q: 'An HC-SR04 echo pin outputs 5 V. You connect it to an ESP32. What do you add?', o: ['A voltage divider or level shifter', 'Nothing, it’s fine', 'A bigger USB cable'], a: 0, why: 'ESP32 pins tolerate about 3.6 V max. Divide 5 V down to ≈ 3.3 V.' },
  { q: 'Why does a 3.3 V chip use less power than a 5 V chip doing the same work?', o: ['Switching power grows with voltage squared', 'It runs slower on purpose', 'It has no transistors'], a: 0, why: 'P ≈ C·V²·f — dropping V from 5 to 3.3 cuts that power by more than half.' }
])}`,
    init(sec) {
      const E = [1, 1.5, 2.2, 3.3, 4.7, 6.8, 10, 22].map((v) => v * 1000);
      const f = (r) => (r >= 1000 ? r / 1000 + ' kΩ' : r + ' Ω');
      const upd = () => {
        const vin = +sec.querySelector('#vin').value, r1 = E[+sec.querySelector('#r1').value], r2 = E[+sec.querySelector('#r2').value], v = (vin * r2) / (r1 + r2);
        sec.querySelector('#vino').textContent = vin.toFixed(1) + ' V'; sec.querySelector('#r1o').textContent = f(r1); sec.querySelector('#r2o').textContent = f(r2);
        sec.querySelector('#vout').innerHTML = v.toFixed(2) + ' V <small>out</small>';
        sec.querySelector('#vmsg').innerHTML = v > 3.6 ? '<b style="color:var(--red)">Too high for an ESP32 pin (max ≈ 3.6 V).</b>' : v < 2.5 ? 'Safe, but an ESP32 may not read this as HIGH (needs ≈ 2.5 V+).' : '<b style="color:var(--green)">Safe and readable as HIGH on a 3.3 V board.</b>';
      };
      sec.querySelectorAll('#vdiv input').forEach((i) => i.addEventListener('input', upd)); upd();
    },
    scene(ctx) {
      const { C } = ctx;
      ctx.box(14, 0.2, 6, C.cream, { y: -0.1 });
      const tower = (x, v, col, name) => {
        const g = ctx.group({ x }); const h = v * 1.1;
        ctx.cyl(0.9, 0.9, h + 0.6, 0xdfe6f5, { parent: g, y: (h + 0.6) / 2, mo: { transparent: true, opacity: 0.45 } });
        const w = ctx.cyl(0.82, 0.82, h, col, { parent: g, y: h / 2, edges: false });
        ctx.label([x, h + 1.0, 0], `<b>${name}</b>`, { cls: 'big', color: '#' + col.toString(16).padStart(6, '0') });
        g.water = w; return g;
      };
      const t5 = tower(-5, 5, C.red, '5 V'), t3 = tower(0.5, 3.3, C.blue, '3.3 V'), t1 = tower(5.6, 1.8, C.purple, '1.8 V');
      const reg = ctx.box(1.1, 0.8, 0.9, C.black, { x: -2.2, y: 0.4, z: 0.6 }); ctx.label(reg, '<b>regulator</b><small>steps 5 V → 3.3 V</small>', { dy: 0.8 });
      const p1 = ctx.curve([[-4.1, 0.3, 0.6], [-2.8, 0.4, 0.6]]), p2 = ctx.curve([[-1.6, 0.4, 0.6], [-0.4, 0.3, 0.6]]);
      ctx.wire(p1, C.red, { r: 0.12 }); ctx.wire(p2, C.blue, { r: 0.12 });
      const f1 = ctx.flow(p1, { color: C.yellow, n: 4, speed: 0.6 }), f2 = ctx.flow(p2, { color: C.yellow, n: 4, speed: 0.6 });
      const esp = KIT.esp32(ctx, { x: 1.2, y: 0, z: 2.4, s: 0.6 });
      const heat = [0, 1, 2].map((i) => ctx.torus(0.25, 0.03, C.orange, { x: -2.2, y: 1.1 + i * 0.4, z: 0.6, rx: Math.PI / 2, glow: true }));
      const spark = ctx.sphere(0.35, C.yellow, { x: 1.2, y: 0.5, z: 2.4, glow: true }); spark.visible = false;
      const uno = KIT.uno(ctx, { x: -4.2, y: 0, z: 2.6, s: 0.4 });
      const sig = ctx.curve([[-3.6, 0.4, 2.0], [-1.4, 1.2, 2.6], [0.6, 0.4, 2.0]]);
      const wsig = ctx.wire(sig, C.orange, { r: 0.05 }); const fs = ctx.flow(sig, { color: C.red, n: 4, speed: 0.5 });
      const shifter = KIT.module(ctx, { x: -1.4, y: 0.6, z: 2.6, pcb: C.green, w: 0.9, d: 0.7, pins: 4, part: 'chip' }); shifter.visible = false;
      const shiftL = ctx.label(shifter, '<b>level shifter</b><small>5 V ⇄ 3.3 V</small>', { dy: 0.7, color: 'var(--green)', hidden: true });
      const dangerL = ctx.label([0.6, 1.4, 2.2], '<b>5 V into a 3.3 V pin!</b>', { color: 'var(--red)', hidden: true });
      let mode = 0;
      ctx.update((dt, t) => {
        heat.forEach((h, i) => { h.visible = mode === 1; h.position.y = 1.1 + ((t * 0.6 + i / 3) % 1) * 1.4; });
        spark.visible = mode === 3 && Math.sin(t * 14) > 0; spark.scale.setScalar(0.6 + Math.random() * 0.6);
        [t5, t3, t1].forEach((tw, i) => (tw.water.scale.y = 1 + Math.sin(t * 2 + i) * 0.015));
      });
      const set = (m) => { mode = m; fs.set(m >= 3); wsig.visible = m >= 3; shifter.visible = m === 4; shiftL.show(m === 4); dangerL.show(m === 3); fs.mat.color.setHex(m === 4 ? C.green : C.red); };
      return {
        view: { target: [0, 2, 0.8], dist: 16, theta: 0.15, phi: 1.12 },
        steps: [
          { t: 'Voltage is height', chip: 'Height', d: 'Think of voltage as the height of water in a tower: USB gives a 5 V tower, an ESP32 lives on a 3.3 V tower, newer sensors on 1.8 V.', on() { set(0); } },
          { t: 'A regulator steps it down', chip: 'Regulate', d: 'Dev boards have a regulator that turns USB’s 5 V into a steady 3.3 V. A linear one turns the difference into heat (orange rings).', on() { set(1); }, view: { target: [-2.2, 1, 0.6], dist: 8 } },
          { t: 'The ESP32 drinks 3.3 V', chip: 'Feed', d: 'Its pins speak 3.3 V: HIGH ≈ 3.3 V, LOW ≈ 0 V. Use 3.3 V sensors whenever you can.', on() { set(2); }, view: { target: [1, 0.6, 2.2], dist: 7 } },
          { t: 'Danger: a 5 V signal', chip: 'Danger', d: 'An Uno pin outputs 5 V. Wired straight into an ESP32 pin, that is over its ≈3.6 V limit — the pin can be damaged.', on() { set(3); }, view: { target: [-1.5, 0.8, 2.2], dist: 9 } },
          { t: 'Fix: a level shifter', chip: 'Fix', d: 'A level-shifter module (or a 1 kΩ / 2 kΩ divider) translates 5 V ⇄ 3.3 V. Green signal = safe.', on() { set(4); }, view: { target: [-1.5, 0.8, 2.2], dist: 9 } }
        ]
      };
    }
  });

  /* ------------------------------------------------------------------ */
  const kit = [
    ['must', 'pink', 'ESP32 dev board', 'Wi-Fi + Bluetooth built in. The best first IoT board. (An Arduino Uno is fine for pure electronics.)'],
    ['must', 'pink', 'USB data cable', 'Many cables only charge! If your computer doesn’t see the board, try another cable first.'],
    ['must', 'pink', 'Breadboard + jumper wires', '830-hole board and male-male, male-female, female-female wires. No soldering needed.'],
    ['must', 'pink', 'Starter parts kit', 'Resistors (220 Ω, 1 kΩ, 10 kΩ), LEDs, buttons, potentiometer, buzzer.'],
    ['must', 'pink', 'Sensors', 'BME280 or DHT22, PIR motion, light sensor, soil moisture. Pick what your project needs.'],
    ['must', 'pink', 'Digital multimeter', 'Auto-ranging with continuity beep. Your most important debugging tool.'],
    ['must', 'pink', 'Software', 'Arduino IDE 2 or PlatformIO (VS Code), plus the free online simulator Wokwi to try circuits without hardware.'],
    ['next', 'orange', 'Soldering iron', 'Temperature-controlled, with rosin-core solder, flux and a damp sponge or brass wool.'],
    ['next', 'orange', 'Cutters + wire strippers', 'Flush cutters for leads, strippers for wire. Wear safety glasses when clipping.'],
    ['next', 'orange', 'Bench power supply', 'Adjustable voltage with a current limit: a short circuit trips the limit instead of frying parts.'],
    ['next', 'orange', 'Display + relay + servo', 'An OLED or TFT screen, a relay module and an SG90 servo cover most projects.'],
    ['next', 'orange', 'Li-ion cells + charger board', '18650 cells with a TP4056 (with protection) for portable builds.'],
    ['pro', 'purple', 'Logic analyser', 'Shows I²C, SPI and UART signals as decoded bytes. Cheap 8-channel ones work with free PulseView.'],
    ['pro', 'purple', 'USB-UART adapter', 'Talk to bare chips, read boot logs, flash boards without USB.'],
    ['pro', 'purple', 'Oscilloscope', 'Draws voltage over time: noisy power, PWM shapes, timing problems.'],
    ['pro', 'purple', 'Raspberry Pi', 'Run your own MQTT broker (Mosquitto), Node-RED and Home Assistant at home.'],
    ['pro', 'purple', '3D printer / enclosures', 'Real projects need boxes that protect from dust, water and fingers.']
  ];
  IOT.add({
    id: 'c07', n: 7, color: 'green', level: 'Beginner', short: 'Must-have equipment', title: 'Your IoT toolbox',
    sub: 'what to buy first, what can wait', tag: 'the maker workbench',
    html: `
${IOT.kid('A chef needs a knife, a pan and a spoon before fancy gadgets. A maker needs a board, some wires, a breadboard and a multimeter. Everything else can come later!')}
<div data-stage></div>
${IOT.tabs([
  { t: 'Start here', h: `<div class="grid g4">${kit.filter((k) => k[0] === 'must').map(([, c, t, d]) => `<div class="sticky" style="--s:var(--${c}-s)"><h4>${t}</h4><p class="small" style="margin:0">${d}</p></div>`).join('')}</div>` },
  { t: 'Next level', h: `<div class="grid g4">${kit.filter((k) => k[0] === 'next').map(([, c, t, d]) => `<div class="sticky" style="--s:var(--${c}-s)"><h4>${t}</h4><p class="small" style="margin:0">${d}</p></div>`).join('')}</div>` },
  { t: 'Pro bench', h: `<div class="grid g4">${kit.filter((k) => k[0] === 'pro').map(([, c, t, d]) => `<div class="sticky" style="--s:var(--${c}-s)"><h4>${t}</h4><p class="small" style="margin:0">${d}</p></div>`).join('')}</div>` }
])}
<h3>Free software you will use</h3>
<div class="grid g4">
  <div class="card" style="--c:var(--teal)"><h4>Arduino IDE 2</h4><p class="small">Write, upload and watch the Serial Monitor. Add ESP32 support with the Boards Manager.</p></div>
  <div class="card" style="--c:var(--orange)"><h4>PlatformIO</h4><p class="small">VS Code extension for bigger projects: libraries per project, unit tests, many boards.</p></div>
  <div class="card" style="--c:var(--blue)"><h4>MicroPython + Thonny</h4><p class="small">Program ESP32 or Pico in Python — great for kids and fast experiments.</p></div>
  <div class="card" style="--c:var(--pink)"><h4>Wokwi</h4><p class="small">Browser simulator for ESP32, Arduino and Pico, with virtual sensors and an MQTT-capable network.</p></div>
  <div class="card" style="--c:var(--purple)"><h4>MQTT Explorer</h4><p class="small">See every topic and message on your broker as a tree.</p></div>
  <div class="card" style="--c:var(--green)"><h4>Node-RED / Home Assistant</h4><p class="small">Drag-and-drop automations and dashboards for your devices.</p></div>
</div>
<div class="callout warn"><b>Bench safety.</b> Solder at around 330–370 °C in a ventilated room, use a stand, wash hands after handling leaded solder, wear glasses when cutting leads, and never leave Li-ion cells charging unattended on a flammable surface.</div>`,
    scene(ctx) {
      const { C } = ctx;
      ctx.box(12, 0.4, 6.5, C.wood, { y: -0.2 });
      ctx.onTheme(() => {});
      const bb = KIT.breadboard(ctx, { x: -1.6, z: 0.6, s: 0.7 });
      const esp = KIT.esp32(ctx, { x: -1.6, y: 0.75, z: 0.6, s: 0.7 });
      const mm = ctx.group({ x: 2.6, z: 1.2, ry: -0.3 });
      ctx.box(1.4, 0.35, 2.3, C.yellow, { parent: mm, y: 0.18 }); ctx.box(1.0, 0.02, 0.5, 0xb9c9a6, { parent: mm, y: 0.37, z: -0.6 }); ctx.cyl(0.35, 0.35, 0.1, C.silver, { parent: mm, y: 0.4, z: 0.2 });
      const iron = ctx.group({ x: 4.4, z: -1.6 });
      ctx.cyl(0.6, 0.7, 0.25, C.dark, { parent: iron, y: 0.12 });
      ctx.torus(0.25, 0.05, C.silver, { parent: iron, y: 1.0, rx: 0.4 });
      const pen = ctx.group({ parent: iron, y: 1.0, rz: 0.9 }); ctx.cyl(0.13, 0.13, 1.4, C.blue, { parent: pen, y: 0.3 }); ctx.cyl(0.05, 0.02, 0.8, C.silver, { parent: pen, y: -0.75 });
      const spool = ctx.group({ x: 3.0, z: -2.2 }); ctx.cyl(0.45, 0.45, 0.5, C.silver, { parent: spool, y: 0.25, rx: 0 }); ctx.cyl(0.6, 0.6, 0.06, C.red, { parent: spool, y: 0.5 }); ctx.cyl(0.6, 0.6, 0.06, C.red, { parent: spool, y: 0.03 });
      const psu = ctx.group({ x: -4.8, z: -1.6 }); ctx.box(2.0, 1.3, 1.4, C.dark, { parent: psu, y: 0.65 });
      const psd = ctx.text('5.00V\n0.12A', { w: 0.9, h: 0.6, size: 30, color: '#ff4d4d', bg: '#140808', ph: 96, pw: 160 }); psd.position.set(-0.3, 0.85, 0.71); psu.add(psd);
      [0.6, 0.85].forEach((x, i) => ctx.cyl(0.08, 0.08, 0.15, i ? C.red : C.black, { parent: psu, x: 0.4 + i * 0.3, y: 0.35, z: 0.72, rx: Math.PI / 2 }));
      const laptop = ctx.group({ x: -4.6, z: 1.6, ry: 0.5 }); ctx.box(2.4, 0.1, 1.6, C.silver, { parent: laptop, y: 0.05 });
      const lid = ctx.group({ parent: laptop, y: 0.1, z: -0.8, rx: -0.25 }); ctx.box(2.4, 1.6, 0.08, C.silver, { parent: lid, y: 0.8 });
      ctx.canvasPlane(2.2, 1.4, 256, 160, (g, W, H) => { g.fillStyle = '#1f2335'; g.fillRect(0, 0, W, H); g.font = '13px monospace'; ['void loop() {', '  readSensor();', '  publish();', '}'].forEach((l, i) => { g.fillStyle = ['#ff7ab0', '#9ee6a0', '#7cc7ff', '#ff7ab0'][i]; g.fillText(l, 12, 28 + i * 20); }); }, { parent: lid, y: 0.8, z: 0.05 });
      const usb = ctx.wire([[-3.8, 0.15, 1.6], [-3.2, 0.3, 1.0], [-2.6, 0.9, 0.6]], C.ink, { r: 0.05 });
      const jumpers = [[C.red, -0.6], [C.yellow, -0.2], [C.green, 0.2]].map(([c, z]) => ctx.wire([[-0.4, 0.75, z + 0.4], [0.1, 1.3, z + 0.6], [0.6, 0.45, z + 0.8]], c, { r: 0.04 }));
      const parts = ctx.group({ x: 0.9, z: -1.8 }); [C.red, C.green, C.blue, C.yellow].forEach((c, i) => ctx.led(c, { parent: parts, x: i * 0.4, r: 0.12 })); ctx.resistor({ parent: parts, x: 0.6, z: 0.6, y: 0.15, len: 0.7 });
      const T = [
        ['ESP32 on a breadboard', 'The heart of your bench: plug the board across the middle gap, wire sensors with jumpers.', [-1.6, 0.8, 0.6], 6],
        ['USB cable + laptop', 'Uploads your code and powers the board. Use a <b>data</b> cable.', [-4.4, 1, 1.4], 6],
        ['Multimeter', 'Check power, find broken wires, measure current. Buy this early.', [2.6, 0.5, 1.2], 5],
        ['Parts: LEDs and resistors', 'Keep a few of each common value in a labelled box.', [1.5, 0.3, -1.6], 5],
        ['Soldering iron and solder', 'For permanent builds and soldering header pins onto modules.', [3.8, 0.8, -1.9], 6],
        ['Bench power supply', 'Set voltage and a current limit — your safety net when testing motors and LED strips.', [-4.8, 0.8, -1.6], 6]
      ];
      const lab = ctx.label([0, 0, 0], '', { cls: 'big', color: 'var(--green)' });
      return {
        view: { target: [-0.4, 0.6, 0], dist: 14, theta: 0.2, phi: 0.95 },
        steps: T.map(([t, d, p, dist]) => ({ t, chip: t.split(' ')[0], d, on() { lab.target = new THREE.Vector3(p[0], p[1] + 1.1, p[2]); lab.set(t); }, view: { target: p, dist } })).concat([{ t: 'The whole bench', chip: 'All', d: 'That is all you need to build almost every project on this site.', on() { lab.show(false); }, view: { target: [-0.4, 0.6, 0], dist: 14 } }]).map((s, i) => (i === 0 ? Object.assign(s, { on() { lab.show(true); lab.target = new THREE.Vector3(-1.6, 1.9, 0.6); lab.set(T[0][0]); } }) : i < 6 ? Object.assign(s, { on: ((o) => () => { lab.show(true); o(); })(s.on) }) : s))
      };
    }
  });
})();
