/* Extra chapter: Tiny AI — TinyML from data to a guess on a microcontroller */
(function () {
  const CLS = ['wave', 'punch', 'idle'], COL = ['#2f6df6', '#ff3d7f', '#9aa0b4'];
  IOT.add({
    id: 'c31', n: 19.5, color: 'pink', level: 'Advanced', short: 'Tiny AI', title: 'Tiny AI: teaching a board to recognise gestures',
    sub: 'TinyML — collect examples, train a small neural network, shrink it and run it on a microcontroller', tag: 'sensor → tiny brain → guess',
    html: `
${IOT.kid('Teaching a board is like teaching a puppy a trick: you show it <b>lots of examples</b> — “this is a wave”, “this is a punch” — and it slowly learns the pattern. Later it can guess on its own, even for a wave it has never seen. Its “brain” is a tiny <b>neural network</b>: rows of dots passing numbers along.')}
<div class="flow">
  <div class="box" style="--c:var(--blue)"><b>1. Collect</b>record labelled examples</div><div class="arrow">→</div>
  <div class="box" style="--c:var(--purple)"><b>2. Window</b>cut into 2 s slices</div><div class="arrow">→</div>
  <div class="box" style="--c:var(--orange)"><b>3. Train</b>on a laptop or in the cloud</div><div class="arrow">→</div>
  <div class="box" style="--c:var(--teal)"><b>4. Shrink</b>int8: 4× smaller</div><div class="arrow">→</div>
  <div class="box" style="--c:var(--pink)"><b>5. Run</b>on the chip, offline</div>
</div>
<div data-stage></div>
<h3>Be the classifier</h3>
<div class="two">
  <div class="widget" style="--c:var(--pink)"><h4>Learning from neighbours</h4>
    <p class="small">Each dot is one recorded gesture, placed by two features the board measured. <b>Click</b> the chart to make a new reading — the 3 nearest examples vote on what it is. Switch to “teach” to add your own examples and watch the guesses change.</p>
    <div class="pill-row" id="knMode"><button class="pill on" type="button" data-m="guess">Guess</button><button class="pill" type="button" data-m="0" style="--c:var(--blue)">Teach: wave</button><button class="pill" type="button" data-m="1" style="--c:var(--pink)">Teach: punch</button><button class="pill" type="button" data-m="2" style="--c:var(--gray, #9aa0b4)">Teach: idle</button></div>
    <p><span class="readout" id="knOut">click the chart</span></p><p class="small" id="knWhy"></p>
    <p><button class="btn small" type="button" id="knReset">Reset examples</button></p>
  </div>
  <div class="figure"><svg id="knSvg" viewBox="0 0 360 260" style="width:100%;cursor:crosshair;touch-action:manipulation" role="img" aria-label="Scatter plot of gesture examples"></svg></div>
</div>
<p class="small">A real model uses dozens of numbers per window instead of two, and a neural network instead of neighbours, but the idea is the same: <b>similar data → same answer</b>. Bad or one-sided examples give bad guesses.</p>
<h3>What fits on a microcontroller?</h3>
<div class="tbl scroll"><table class="stack"><thead><tr><th>Task</th><th>Sensor</th><th>Model size</th><th>Board</th></tr></thead><tbody>
  <tr><td data-l="Task"><b>Gestures, steps, falls</b></td><td data-l="Sensor">accelerometer / IMU</td><td data-l="Size">5–30 KB</td><td data-l="Board">any ESP32, Arduino Nano 33 BLE</td></tr>
  <tr><td data-l="Task"><b>Wake word (“Hey board”)</b></td><td data-l="Sensor">I²S microphone</td><td data-l="Size">20–80 KB</td><td data-l="Board">ESP32-S3</td></tr>
  <tr><td data-l="Task"><b>Machine about to break</b></td><td data-l="Sensor">vibration</td><td data-l="Size">2–20 KB</td><td data-l="Board">ESP32, STM32</td></tr>
  <tr><td data-l="Task"><b>Is a person in view?</b></td><td data-l="Sensor">camera, 96×96 grey</td><td data-l="Size">~250 KB</td><td data-l="Board">ESP32-S3 with PSRAM</td></tr>
  <tr><td data-l="Task"><b>Chat, big image models</b></td><td data-l="Sensor">—</td><td data-l="Size">gigabytes</td><td data-l="Board">too big: send to a Raspberry Pi 5 or the cloud</td></tr>
</tbody></table></div>
<div class="grid g4">
  <div class="sticky" style="--s:var(--green-s)"><h4>Why on the chip?</h4>Works offline, answers in milliseconds, keeps raw data private and saves battery (send “wave!”, not 600 numbers).</div>
  <div class="sticky" style="--s:var(--yellow-s)"><h4>Tools</h4><b>Edge Impulse</b> (easiest, in a browser), TensorFlow Lite Micro, Espressif ESP-DL.</div>
  <div class="sticky" style="--s:var(--pink-s)"><h4>Good data</h4>Many people, many speeds, left and right hands, plus lots of “nothing happening” examples.</div>
  <div class="sticky" style="--s:var(--blue-s)"><h4>Test honestly</h4>Keep ~20% of examples hidden from training and check accuracy on those.</div>
</div>
${IOT.code('gesture.ino — the running part (simplified)', `<span class="k">#include</span> <span class="s">"model_data.h"</span>          <span class="c">// your trained int8 model, exported as a C array</span>
<span class="k">float</span> window[<span class="n">200</span> * <span class="n">3</span>];             <span class="c">// 2 s of x, y, z at 100 readings per second</span>
<span class="k">const char</span>* labels[] = { <span class="s">"wave"</span>, <span class="s">"punch"</span>, <span class="s">"idle"</span> };

<span class="k">void</span> <span class="f">loop</span>() {
  <span class="f">fillWindowFromAccelerometer</span>(window);    <span class="c">// slide the window forward</span>
  <span class="f">copyToModelInput</span>(window);
  <span class="f">runModel</span>();                            <span class="c">// ~5–20 ms on an ESP32</span>
  <span class="k">int</span> best = <span class="f">argmax</span>(output, <span class="n">3</span>);
  <span class="k">if</span> (output[best] > <span class="n">0.8</span>)                <span class="c">// only act when it's confident</span>
    Serial.<span class="f">println</span>(labels[best]);
}`)}
${IOT.quiz([
  { q: 'Why convert the trained model to int8 (“quantise”) before putting it on the chip?', o: ['It becomes about 4× smaller and faster, with almost the same accuracy', 'It makes the model smarter', 'Microcontrollers can’t store numbers'], a: 0, why: '32-bit floats → 8-bit integers. Microcontrollers love small integer maths.' },
  { q: 'You trained only on your own waves. Your little brother’s waves are often missed. Fix?', o: ['Collect examples from more people and speeds, then retrain', 'Buy a faster ESP32', 'Lower the battery voltage'], a: 0, why: 'A model only knows what its examples showed it.' },
  { q: 'Main benefit of running AI on the device instead of sending raw data to the cloud?', o: ['Fast, works offline, private and uses less power', 'It needs a bigger battery', 'It only works with Wi-Fi'], a: 0, why: 'Send the result (“wave!”), not hundreds of raw readings.' }
])}`,
    init(sec) {
      const q = (s) => sec.querySelector(s);
      const seed = () => { const pts = []; let s = 11; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647); for (let i = 0; i < 9; i++) { pts.push([0.62 + r() * 0.3, 0.12 + r() * 0.28, 0]); pts.push([0.1 + r() * 0.3, 0.6 + r() * 0.32, 1]); pts.push([0.05 + r() * 0.26, 0.05 + r() * 0.24, 2]); } return pts; };
      let pts = seed(), mode = 'guess', test = null;
      const X = (v) => 40 + v * 300, Y = (v) => 220 - v * 200;
      const draw = () => {
        let s = `<path d="M40 20 V220 H350" fill="none" stroke="currentColor" stroke-width="2"/><text x="190" y="252" font-size="14" text-anchor="middle">side-to-side shaking →</text><text x="16" y="120" font-size="14" transform="rotate(-90 16 120)" text-anchor="middle">forward push →</text>`;
        let near = [];
        if (test) { near = pts.map((p) => [Math.hypot(p[0] - test[0], p[1] - test[1]), p]).sort((a, b) => a[0] - b[0]).slice(0, 3); s += near.map(([, p]) => `<line x1="${X(test[0])}" y1="${Y(test[1])}" x2="${X(p[0])}" y2="${Y(p[1])}" stroke="${COL[p[2]]}" stroke-width="2.5" stroke-dasharray="5 4"/>`).join(''); }
        s += pts.map((p) => `<circle cx="${X(p[0])}" cy="${Y(p[1])}" r="6" fill="${COL[p[2]]}" stroke="currentColor" stroke-width="1.5"/>`).join('');
        if (test) {
          const votes = [0, 0, 0]; near.forEach(([, p]) => votes[p[2]]++); const best = votes.indexOf(Math.max(...votes));
          s += `<path d="M${X(test[0]) - 9} ${Y(test[1])} h18 M${X(test[0])} ${Y(test[1]) - 9} v18" stroke="currentColor" stroke-width="3.5"/><circle cx="${X(test[0])}" cy="${Y(test[1])}" r="10" fill="none" stroke="${COL[best]}" stroke-width="3"/>`;
          q('#knOut').innerHTML = `${CLS[best]} <small>${votes[best]} of 3 neighbours agree</small>`;
          q('#knWhy').innerHTML = votes[best] < 3 ? 'Not everyone agrees — this reading sits between groups, so the guess is shaky. More examples here would help.' : 'All three nearest examples agree. Confident!';
        }
        s += `<g font-size="13">${CLS.map((c, i) => `<circle cx="${240 + i * 0}" cy="${30 + i * 18}" r="5" fill="${COL[i]}"/><text x="250" y="${34 + i * 18}">${c}</text>`).join('')}</g>`;
        q('#knSvg').innerHTML = s;
      };
      q('#knSvg').addEventListener('click', (e) => {
        const svg = q('#knSvg'), r = svg.getBoundingClientRect(), vb = 360 / r.width;
        const x = ((e.clientX - r.left) * vb - 40) / 300, y = (220 - (e.clientY - r.top) * vb) / 200;
        if (x < 0 || x > 1.03 || y < 0 || y > 1.03) return;
        if (mode === 'guess') test = [x, y]; else { pts.push([x, y, +mode]); }
        draw();
      });
      q('#knMode').addEventListener('click', (e) => { const p = e.target.closest('.pill'); if (!p) return; mode = p.dataset.m; q('#knMode').querySelectorAll('.pill').forEach((b) => b.classList.toggle('on', b === p)); });
      q('#knReset').addEventListener('click', () => { pts = seed(); test = null; q('#knOut').textContent = 'click the chart'; q('#knWhy').textContent = ''; draw(); });
      test = [0.45, 0.4]; draw();
    },
    scene(ctx) {
      const { C, THREE } = ctx;
      ctx.box(21, 0.2, 9, C.cream, { y: -0.1 });
      const S = { g: 0, gT: 0, mode: 'collect', prob: [0.33, 0.33, 0.34], target: [0.33, 0.33, 0.34], loss: [], acc: 0.35, epoch: 0, rec: 0, deploy: 0, dGoal: 0, p: 0 };
      /* the wand */
      const wand = ctx.group({ x: -8.2, y: 1.8, z: 0.6 });
      ctx.cyl(0.09, 0.12, 2.4, C.brown, { parent: wand, y: -0.6 });
      const tip = KIT.module(ctx, { parent: wand, y: 0.7, pcb: C.purple, w: 0.8, d: 0.7, part: 'chip', pins: 4, rx: Math.PI / 2 });
      ctx.cyl(0.6, 0.7, 0.5, C.dark, { x: -8.2, y: 0.25, z: 0.6 });
      const wandL = ctx.label(wand, '', { dy: 1.6, color: 'var(--purple)' });
      /* data panel */
      const N = 160, hx = [], hy = [], hz = [];
      ctx.box(4.6, 2.6, 0.12, C.ink, { x: -4.4, y: 2.4, z: -1.2 });
      [-6.3, -2.5].forEach((x) => ctx.box(0.14, 1.1, 0.14, C.dark, { x, y: 0.55, z: -1.2 }));
      const panel = ctx.canvasPlane(4.38, 2.38, 500, 272, (g, W, H) => {
        g.fillStyle = '#10131f'; g.fillRect(0, 0, W, H); g.font = '600 22px JetBrains Mono, monospace'; g.fillStyle = '#cfd5ff';
        if (S.mode === 'train') {
          g.fillText(`training · epoch ${S.epoch}`, 12, 30);
          g.strokeStyle = '#263055'; g.beginPath(); g.moveTo(40, 50); g.lineTo(40, H - 26); g.lineTo(W - 14, H - 26); g.stroke();
          g.strokeStyle = '#ff7a1a'; g.lineWidth = 4; g.beginPath(); S.loss.forEach((v, i) => { const x = 42 + i * (W - 60) / 40, y = H - 30 - (1 - v) * (H - 90); i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.stroke();
          g.fillStyle = '#ff7a1a'; g.font = '600 18px JetBrains Mono'; g.fillText('mistakes ↓', 50, 70);
          g.fillStyle = '#35e094'; g.textAlign = 'right'; g.font = '700 26px JetBrains Mono'; g.fillText(`${Math.round(S.acc * 100)}% right`, W - 14, 30); g.textAlign = 'left';
          return;
        }
        g.fillText('accelerometer x · y · z', 12, 30);
        const Y = (v) => H / 2 + 20 - v * 42;
        [[hx, '#ff6b7f'], [hy, '#35e094'], [hz, '#6ea8ff']].forEach(([a, c]) => { g.strokeStyle = c; g.lineWidth = 3; g.beginPath(); a.forEach((v, i) => { const x = 8 + (i + N - a.length) * (W - 16) / (N - 1); i ? g.lineTo(x, Y(v)) : g.moveTo(x, Y(v)); }); g.stroke(); });
        if (S.mode === 'window' || S.mode === 'net') { const wx = W - 16 - 120 + Math.sin(ctx.t * 0.8) * 0; g.strokeStyle = '#ffc928'; g.lineWidth = 4; g.setLineDash([10, 8]); g.strokeRect(wx, 44, 120, H - 56); g.setLineDash([]); g.fillStyle = '#ffc928'; g.font = '600 18px JetBrains Mono'; g.fillText('2 s window', wx - 4, H - 6); }
      }, { x: -4.4, y: 2.4, z: -1.13 });
      /* the neural network */
      const net = ctx.group({ x: 0, y: 0, z: -0.6 });
      const sizes = [6, 8, 6, 3], xs = [-1.4, 0.9, 3.2, 5.3], gap = 0.5;
      const nodes = sizes.map((n, L) => Array.from({ length: n }, (_, i) => { const m = ctx.sphere(L === 3 ? 0.26 : 0.18, C.dark, { parent: net, x: xs[L], y: 2.4 + (i - (n - 1) / 2) * (L === 3 ? 0.9 : gap), glow: true }); m.userData.a = 0; return m; }));
      const segs = [];
      for (let L = 0; L < 3; L++) nodes[L].forEach((a) => nodes[L + 1].forEach((b) => segs.push([a, b, L])));
      const lp = new Float32Array(segs.length * 6), lc = new Float32Array(segs.length * 6);
      segs.forEach(([a, b], i) => { lp.set([a.position.x, a.position.y, 0, b.position.x, b.position.y, 0], i * 6); });
      const lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.BufferAttribute(lp, 3)); lg.setAttribute('color', new THREE.BufferAttribute(lc, 3));
      const lines = new THREE.LineSegments(lg, new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.55 })); net.add(lines);
      const wts = segs.map(() => Math.random() * 2 - 1);
      const outL = CLS.map((c, i) => ctx.label(nodes[3][i], '', { dy: 0, color: ['var(--blue)', 'var(--pink)', 'var(--ink)'][i] }));
      outL.forEach((l) => l.off.set(1.1, -0.15, 0));
      const pulses = Array.from({ length: 14 }, () => ({ m: ctx.sphere(0.07, C.yellow, { parent: net, glow: true }), s: null, u: 0 }));
      const netL = ctx.label([2.0, 4.9, -0.6], '<b>tiny neural network</b><small>6 → 8 → 6 → 3</small>', { color: 'var(--pink)' });
      /* the ESP32 + OLED */
      const esp = KIT.esp32(ctx, { x: 8.4, z: 0.2, s: 0.75 });
      const oled = KIT.oled(ctx, { x: 8.4, z: 2.6, s: 0.8, draw: (g, W, H) => { g.fillStyle = '#000'; g.fillRect(0, 0, W, H); g.fillStyle = '#9ff'; g.font = '700 46px JetBrains Mono, monospace'; g.textAlign = 'center'; g.fillText(S.mode === 'live' ? CLS[S.best ?? 2] : '...', W / 2, 72); g.font = '600 20px JetBrains Mono'; g.fillText(S.mode === 'live' ? `${Math.round((S.prob[S.best ?? 2]) * 100)}% sure` : 'no model yet', W / 2, 108); } });
      ctx.wire([[8.4, 0.2, 1.4], [8.4, 0.4, 1.8], [8.4, 0.25, 2.0]], C.blue, { r: 0.035 });
      const espL = ctx.label(esp, '<b>ESP32</b><small>320 KB RAM</small>', { dy: 1.0, color: 'var(--teal)' });
      const sizeL = ctx.label([8.4, 2.4, 0.2], '', { cls: 'big', color: 'var(--pink)', hidden: true });
      /* gesture signals */
      const sig = (g, t) => {
        const n = () => (Math.random() - 0.5) * 0.12;
        if (g === 0) return [Math.sin(t * 7) * 1.4 + n(), Math.cos(t * 7) * 0.3 + n(), 1 + n()];
        if (g === 1) { const p = (t % 1.3) / 1.3, k = Math.exp(-Math.pow(p - 0.25, 2) * 90) * 2.4 - Math.exp(-Math.pow(p - 0.45, 2) * 90) * 1.2; return [n(), n() + 0.1, 1 + k + n()]; }
        return [n() * 0.5, n() * 0.5, 1 + n() * 0.5];
      };
      const feat = (g) => [[0.9, 0.2, 0.3, 0.8, 0.1, 0.2], [0.1, 0.9, 0.8, 0.2, 0.9, 0.3], [0.1, 0.1, 0.15, 0.1, 0.1, 0.9]][g];
      let smp = 0, drw = 0, oledT = 0, liveT = 0;
      ctx.update((dt, t) => {
        // gesture cycle
        S.gT += dt;
        const len = S.mode === 'live' ? 4.5 : 4;
        if (S.gT > len) { S.gT = 0; S.g = (S.g + 1) % 3; if (S.mode === 'collect') S.rec++; }
        const g = S.g, a = sig(g, t);
        // wand motion
        wand.rotation.z = g === 0 ? Math.sin(t * 7) * 0.5 : 0;
        wand.position.z = 0.6 + (g === 1 ? Math.max(0, Math.sin(((t % 1.3) / 1.3) * Math.PI * 2)) * 1.2 : 0);
        wand.position.y = 1.8 + (g === 2 ? Math.sin(t) * 0.03 : 0);
        wandL.set(S.mode === 'collect' ? `<b>recording: ${CLS[g]}</b><small>example #${20 + S.rec * 3 + Math.floor(S.gT)}</small>` : `<b>${CLS[g]}</b>`);
        smp += dt; if (smp > 0.03) { smp = 0; hx.push(a[0]); hy.push(a[1]); hz.push(a[2] - 1); if (hx.length > N) { hx.shift(); hy.shift(); hz.shift(); } }
        // network activity: one forward pass every 1.1 s
        S.p = (S.p + dt / 1.1) % 1;
        const f = feat(g), on = S.mode !== 'collect' && S.mode !== 'window' ? 1 : S.mode === 'window' ? 0.5 : 0;
        S.target = g === 0 ? [0.91, 0.05, 0.04] : g === 1 ? [0.06, 0.88, 0.06] : [0.04, 0.05, 0.91];
        if (S.mode === 'train') S.target = S.target.map((v) => v * S.acc + (1 - S.acc) / 3);
        S.prob = S.prob.map((v, i) => v + (S.target[i] - v) * Math.min(1, dt * 3));
        nodes.forEach((layer, L) => layer.forEach((m, i) => {
          let act = L === 0 ? f[i] : L === 3 ? S.prob[i] : 0.25 + 0.75 * Math.abs(Math.sin(i * 1.7 + g * 2.1 + L));
          const lit = on && (S.mode === 'window' ? L === 0 : S.p > L / 4) ? act : act * 0.12;
          if (L === 3) { const oa = on && S.mode !== 'window' ? act : 0.05; m.material.color.set(COL[i]).multiplyScalar(0.3 + 0.7 * Math.min(1, oa * 1.1)); m.scale.setScalar(0.8 + oa * 0.7); }
          else m.material.color.setRGB(0.17 + lit * 0.83, 0.18 + lit * 0.6, 0.27 + lit * 0.1);
        }));
        segs.forEach(([, , L], i) => { const w = S.mode === 'train' ? Math.sin(t * 3 + i) * 0.5 + 0.5 : (wts[i] + 1) / 2; const lit = on && S.p > L / 4 ? 1 : 0.35; const r = (0.35 + w * 0.6) * lit, gC = (0.4 + (1 - w) * 0.3) * lit, b = (0.55 + w * 0.2) * lit; lc.set([r, gC, b, r, gC, b], i * 6); });
        lg.attributes.color.needsUpdate = true;
        pulses.forEach((p, k) => {
          if (!on || S.mode === 'window') { p.m.visible = false; return; }
          if (!p.s || p.u >= 1) { p.s = segs[(Math.random() * segs.length) | 0]; p.u = -Math.random() * 0.5; }
          p.u += dt * 1.6; p.m.visible = p.u > 0; if (p.u > 0) p.m.position.lerpVectors(p.s[0].position, p.s[1].position, Math.min(1, p.u));
        });
        outL.forEach((l, i) => l.set(`<b>${CLS[i]} ${Math.round(S.prob[i] * 100)}%</b>`).show(S.mode !== 'collect' && S.mode !== 'window' && S.dGoal < 0.5));
        // training progress
        if (S.mode === 'train') { S.trT = (S.trT || 0) + dt; if (S.trT > 0.25 && S.epoch < 40) { S.trT = 0; S.epoch++; const v = Math.exp(-S.epoch / 9) * 0.9 + 0.06 + Math.random() * 0.04; S.loss.push(v); S.acc = Math.min(0.96, 0.35 + (1 - Math.exp(-S.epoch / 8)) * 0.61); } }
        // deploy animation: shrink the network into the chip
        S.deploy += (S.dGoal - S.deploy) * Math.min(1, dt * 1.6);
        const d = S.deploy; net.scale.setScalar(1 - d * 0.88); net.position.set(d * 6.6, d * -1.4, -0.6 + d * 0.8); netL.show(d < 0.3);
        // live guesses on the OLED
        if (S.mode === 'live') { liveT += dt; S.best = S.prob.indexOf(Math.max(...S.prob)); }
        oledT += dt; if (oledT > 0.25) { oledT = 0; oled.screen.redraw(); }
        drw += dt; if (drw > 0.06) { drw = 0; panel.redraw(); }
      });
      const mode = (m, o = {}) => { S.mode = m; S.dGoal = o.deploy ? 1 : 0; if (m === 'train') { S.epoch = 0; S.loss = []; S.acc = 0.35; } sizeL.show(!!o.deploy); if (o.deploy) sizeL.set('float32 72 KB → int8 18 KB'); S.gT = 0; };
      ctx.onPick(wand, () => ctx.goStep(0)); ctx.onPick(net, () => ctx.goStep(2)); ctx.onPick(esp, () => ctx.goStep(5));
      return {
        view: { target: [0, 2.0, 0], dist: 19, theta: 0, phi: 1.12 }, narrowK: 1.5,
        steps: [
          { t: 'Collect examples', chip: 'Collect', d: 'A wand with an <b>accelerometer</b> records many examples of each move: <b>wave</b>, <b>punch</b> and <b>idle</b> (doing nothing). Each recording gets a label — that’s the teaching.', on() { mode('collect'); }, view: { target: [-5.8, 2.0, 0], dist: 11, theta: 0.1, phi: 1.15 }, dur: 8 },
          { t: 'Cut into windows', chip: 'Windows', d: 'The endless stream is cut into <b>2-second windows</b>. Each window is turned into a handful of numbers (features) — how much it shook, which way, how hard — that light up the <b>input</b> dots.', on() { mode('window'); }, view: { target: [-2.4, 2.2, -0.6], dist: 12, theta: 0, phi: 1.15 }, dur: 8 },
          { t: 'A tiny brain', chip: 'Network', d: 'Numbers flow left to right through layers of <b>neurons</b>. Each line has a <b>weight</b> (how much to trust that input). The last three dots give a score for wave, punch and idle.', on() { mode('net'); }, view: { target: [2.2, 2.4, -0.6], dist: 11, theta: 0, phi: 1.2 }, dur: 8 },
          { t: 'Training: learning from mistakes', chip: 'Train', d: 'On a laptop, the network guesses every example, checks the label and nudges all the weights a little to be less wrong. Repeat for many <b>epochs</b>: mistakes go down, accuracy goes up.', on() { mode('train'); }, view: { target: [0, 2.4, -0.6], dist: 15, theta: 0, phi: 1.15 }, dur: 11 },
          { t: 'Shrink and deploy', chip: 'Deploy', d: 'The trained model is <b>quantised</b> to 8-bit integers — about <b>4× smaller</b> — turned into a C array and flashed into the ESP32 with your code.', on() { mode('net', { deploy: true }); }, view: { target: [6.0, 1.6, 0.4], dist: 11, theta: -0.1, phi: 1.1 }, dur: 7.5 },
          { t: 'Guessing live, offline', chip: 'Live', d: 'Now the chip guesses by itself, ~50 times a second, with no internet. The OLED shows the best guess and how sure it is. It only acts when it’s more than 80% sure.', on() { mode('live', { deploy: true }); }, dur: 10 }
        ]
      };
    }
  });
})();
