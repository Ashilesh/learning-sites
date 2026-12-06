(function () {
  'use strict';
  const NET = window.NET, K = NET.K, C = K.C || {};
  const T = window.THREE;

  const { guides, stepWave, trace } = K.plot || {};

  // a wire twisting around the axis of its pair (x runs along the cable)
  const Helix = T && class extends T.Curve {
    constructor(x0, x1, cy, cz, r, pitch, phase) { super(); Object.assign(this, { x0, x1, cy, cz, r, pitch, phase }); }
    getPoint(t, o = new T.Vector3()) {
      const x = this.x0 + (this.x1 - this.x0) * t, a = this.phase + ((x - this.x0) / this.pitch) * Math.PI * 2;
      return o.set(x, this.cy + Math.cos(a) * this.r, this.cz + Math.sin(a) * this.r);
    }
  };
  const textBits = s => [...s].flatMap(ch => (ch.charCodeAt(0) & 255).toString(2).padStart(8, '0').split('').map(Number));

  NET.chapter({
    id: 'copper', title: 'Copper Cables: Talking with Electricity', short: 'Copper cables', emoji: '🔌', color: 'orange', level: 'Explorer', mins: 13,
    blurb: 'How a plain-looking network cable carries a billion 1s and 0s every second: voltage pushes, twisted pairs that cancel noise, clever clocks, and the 100-metre rule.',
    eli5: 'A network cable is like a long <b>tube full of marbles</b>. When the computer gives the marbles a <b>strong push</b>, that means <b>1</b>. A <b>gentle push</b> means <b>0</b>. At the other end, the switch feels the pushes and writes the numbers down. It does this about a <b>billion times every second</b>, and the push arrives almost instantly!',

    body: H => `
      ${H.scene('Inside an Ethernet cable, in 3D', 'We peel open a network cable (zoomed in 40×), watch electric pushes race down the wires, and find out why the wires are twisted.')}

      ${H.section('⚡', 'Electricity as a messenger', '', H.story('A high push means 1, a low push means 0', 'pulse', '0 0 560 250', `
        <p>Inside the computer, everything is a 1 or a 0. To send them down a cable, the <b>network chip</b> changes the <b>voltage</b> on a copper wire. Voltage is how hard the electricity is pushing: a <b>higher push means 1</b> and a <b>lower push means 0</b>.</p>
        <p>The chip changes the push at a steady beat, many millions of times a second. At the far end, the receiver measures the voltage on the same beat and writes each bit down: <i>1… 0… 1… 1…</i></p>
        <p>If you drew the voltage over time, you would get a zig-zag line that looks like a city skyline. That skyline <b>is</b> your data. 🏙️</p>`))}

      ${H.section('🧵', 'What is inside the cable?', 'Cut a normal Ethernet cable in half and look at the end.', H.story('8 wires in 4 twisted pairs', 'inside', '0 0 560 280', `
        <p>Under the plastic <b>jacket</b> are <b>8 thin copper wires</b>. Each wire has its own coloured plastic coat, so the wires never touch each other.</p>
        <p>The wires come in <b>4 pairs</b>: orange, green, blue and brown. Each coloured wire is twisted around a white-striped partner, like two strands of a candy cane. 🍭</p>
        <p>Better cables (Cat6 and up) add a <b>plastic ✚ spacer</b> that keeps the pairs a little apart, so they don't disturb each other. At each end, a clear <b>RJ45 plug</b> has 8 gold pins that press against 8 pins in the socket.</p>`, { flip: true }))}

      ${H.section('🌀', 'Why are the wires twisted?', 'This is the cleverest part of the cable.', H.story('Noise hits both wires, so it cancels out', 'twist', '0 0 560 280', `
        <p>Our world is full of <b>electrical noise</b> ⚡. Motors, power cables, fridges and fluorescent lights all leak a little energy, and that can bump the voltage on a wire up or down. A bumped 0 might look like a 1!</p>
        <p>The fix: each pair carries the signal <b>twice</b>. One wire carries it <b>normally (+)</b>, and its partner carries a <b>mirror copy, flipped upside-down (−)</b>.</p>
        <p>Because the two wires are twisted tightly together, any noise hits <b>both of them the same way</b>. The receiver doesn't look at either wire on its own. It only looks at the <b>difference between them</b>, and the noise subtracts away. 🎉</p>
        <p>It's like two friends on a bouncy bus: the bus shakes them both, but the <i>gap between their heads</i> stays the same.</p>`))}

      ${H.section('🎚️', 'More than just on and off', 'A light switch has 2 positions. A dimmer has many.', `
        ${H.p('Sending one bit per push is simple, but slow. Faster Ethernet uses <b>several voltage steps</b>, like a dimmer switch. With <b>4 steps</b>, each push carries <b>2 bits</b> (00, 01, 10 or 11). With <b>16 steps</b>, each push carries <b>4 bits</b>!')}
        ${H.p('The catch: the more steps you squeeze in, the closer together they are, so a little noise can make the receiver misread a step. That is why faster Ethernet needs better cables. Try it below 👇')}
        ${H.widget('🎛️ Turn letters into voltage', `
          <div class="row" style="gap:14px;align-items:flex-end">
            <label style="flex:1 1 160px">Message (up to 6 letters): <input type="text" id="cuMsg" maxlength="6" value="Hi!"></label>
            <label style="flex:1 1 220px">Voltage steps: <select id="cuLv">
              <option value="1">2 steps → 1 bit per push</option>
              <option value="2" selected>4 steps → 2 bits per push</option>
              <option value="4">16 steps → 4 bits per push</option></select></label>
            <button class="btn sm" id="cuGo" type="button" style="--c:var(--orange);color:#fff">📤 Send again</button>
          </div>
          <label>Electrical noise on the wire: <b id="cuNo">10%</b><input type="range" id="cuNoise" min="0" max="40" value="10"></label>
          <canvas id="cuCv" width="900" height="300" style="width:100%;height:auto;display:block;border:2.5px solid var(--line);border-radius:14px;background:var(--paper);margin-top:8px"></canvas>
          <p id="cuOut" style="margin-top:8px"></p>`, 'interactive')}`)}

      ${H.section('⏱️', 'Keeping time: the clock problem', 'How do you count ten zeros in a row when the line is perfectly flat?', `
        ${H.p('The sender and the receiver don’t share a clock. The receiver works out the beat by watching the line <b>change</b>. But if the data has a long run of the same bit, like <code>0000000000</code>, the line stays flat. Was that 9 zeros or 10? 😵')}
        ${H.p('So, before sending, the network chip <b>scrambles</b> the bits using a recipe both sides know. Scrambled data has lots of ups and downs, and every change is a tiny <b>tick</b> the receiver uses to stay in step. After reading the bits, the receiver un-scrambles them.')}
        ${H.flow([
          ['🧮', 'Your data', 'bits from the app'],
          ['🔀', 'Scramble', 'no long boring runs'],
          ['🎚️', 'Encode', 'groups of bits become voltage steps'],
          ['⚡', 'Push', 'onto all 4 pairs at once'],
          ['🌀', 'Travel', 'at ~2/3 of light speed'],
          ['👂', 'Listen', 'measure A − B on each pair'],
          ['🧹', 'Fix', 'error-correction cleans up'],
          ['📦', 'Data!', 'unscramble and hand it over']
        ], 'orange')}`)}

      ${H.section('📏', 'Cable types you will meet', 'The "Cat" number is the cable’s category: a higher number means tighter twists and better shielding.', H.table(['Cable', 'Top speed', 'Max length', 'Where you see it'], [
        ['Cat5e', '1 Gbps', '100 m', 'Older homes and offices: still fine for most internet plans'],
        ['Cat6', '1 Gbps (10 Gbps up to ~55 m)', '100 m', 'The everyday choice today'],
        ['Cat6a', '10 Gbps', '100 m', 'Offices, Wi-Fi access points, Power-over-Ethernet'],
        ['Cat8', '25–40 Gbps', '30 m', 'Data centres, between server racks'],
        ['Coax (round, thick)', '1–10 Gbps (shared)', 'kilometres', '"Cable" internet and TV: one copper core inside a metal shield'],
        ['Phone line (DSL)', '10–300 Mbps', 'a few km', 'Old telephone wires: speed drops fast with distance'],
      ], 'orange'))}

      ${H.cards([
        ['🖥️', 'HDMI & USB', 'They use the same trick! Inside are <b>twisted pairs</b> sending mirror (+ and −) signals, just over shorter distances.', 'purple'],
        ['🔋', 'Power over Ethernet', 'The same cable can carry <b>power</b> too, enough for a Wi-Fi access point or a camera. One cable, no power plug!', 'yellow'],
        ['🔁', 'Both ways at once', 'Gigabit Ethernet talks <b>in both directions on the same wires</b>. Each end subtracts its own voice so it can hear the other side.', 'mint'],
        ['🛡️', 'Shielded cables', 'STP/FTP cables add a thin foil wrap 🧻 for really noisy places like factories.', 'blue']
      ])}

      ${H.tips('Get the most from cables at home', [
        'For homes, <b>Cat6</b> is plenty. Fancy Cat8 cables don’t make your internet faster.',
        'Don’t <b>kink, crush or staple</b> through a cable. Squashed twists let noise in.',
        'Keep long runs away from <b>power cables</b>, or cross them at a right angle ✚.',
        'Check the <b>link light</b> or your computer’s network settings. It should say <b>1000 Mbps (1 Gbps)</b>. Seeing 100 Mbps often means a damaged wire or a loose plug.',
        'A single run can be at most <b>100 m</b>. To go further, add a switch in between, or use fibre.'
      ])}

      ${H.nerd('the gritty details', `
        <ul>
          <li><b>10BASE-T</b> (10 Mbps) used <b>Manchester coding</b>: every bit has a transition in its middle, so the clock is built in but it needs double the bandwidth.</li>
          <li><b>100BASE-TX</b> uses <b>4B5B</b> (every 4 bits become 5, so there are enough transitions) and <b>MLT-3</b>, which cycles 0 → + → 0 → −, at 125 million symbols/s on one pair each way.</li>
          <li><b>1000BASE-T</b> sends <b>PAM-5</b> (5 levels) at 125 Msymbols/s on <b>all 4 pairs, both directions at once</b>. That is 4 × 250 Mbps = 1 Gbps, with <b>echo cancellation</b> and trellis coding to survive noise.</li>
          <li><b>10GBASE-T</b> uses <b>PAM-16</b> at 800 Msymbols/s with strong <b>LDPC</b> error correction, so it needs Cat6a.</li>
          <li><b>Differential signalling</b>: the receiver measures V+ − V−. Noise that hits both wires (<i>common-mode</i>) cancels. Different twist rates per pair reduce <b>crosstalk</b> (NEXT/FEXT) between pairs.</li>
          <li>The signal travels at the cable’s <b>velocity factor</b>, about 0.64 × the speed of light. The electrons themselves <i>drift</i> at well under a millimetre per second.</li>
          <li>Each pair is a <b>transmission line</b> with ~100 Ω impedance. Kinks change the impedance and cause reflections, like echoes in a canyon.</li>
          <li>Devices agree on speed with <b>auto-negotiation</b>. <b>Auto MDI-X</b> works out which pairs send and receive, so "crossover" cables aren’t needed any more.</li>
          <li><b>PoE</b> (802.3af/at/bt) sends 15–90 W as <i>common-mode</i> DC on the same pairs. The data rides on top as the difference.</li>
        </ul>`)}

      ${H.fact('The <b>push</b> in an Ethernet cable races along at about <b>200,000 km per second</b>, fast enough to circle the Earth 5 times in one second. But the electrons themselves <b>drift slower than a snail</b> 🐌, less than a millimetre per second!')}
    `,

    sketches: {
      pulse(d) {
        d.pc(62, 168, 1, { screen: '🙂' });
        d.router(500, 176, 1, {});
        d.text(500, 210, 'switch', { size: 15 });
        d.line(100, 176, 462, 176, { stroke: 'orange', sw: 5, rough: 0.4 });
        d.text(280, 196, 'copper wire', { size: 15 });
        const bits = [1, 0, 1, 1, 0, 0, 1, 0];
        let p = 'M120 125';
        bits.forEach((b, i) => { const x = 120 + i * 40, y = b ? 70 : 125; p += ` L${x} ${y} L${x + 40} ${y}`; });
        d.path(p, { stroke: 'pink', sw: 3.5, rough: 0.5 });
        bits.forEach((b, i) => d.text(140 + i * 40, 40, b, { size: 22, bold: true, color: b ? 'orange' : 'blue', font: 'mono' }));
        d.text(112, 70, 'high', { size: 14, anchor: 'end' });
        d.text(112, 125, 'low', { size: 14, anchor: 'end' });
        d.mover('⚡', 'M110 176 L450 176', 1.8, { size: 24 });
        d.text(280, 232, 'high push = 1 · low push = 0', { size: 18, color: 'pink' });
      },
      inside(d) {
        d.circle(170, 140, 230, { fill: '#cfe0ff', style: 'solid', rough: 0.9 });
        d.text(170, 18, 'jacket', { size: 15 });
        d.line(170, 52, 170, 228, { stroke: 'grey', sw: 6, rough: 0.5 });
        d.line(82, 140, 258, 140, { stroke: 'grey', sw: 6, rough: 0.5 });
        const pairs = [['#ff9f1c', '#ffe2bf', -1, -1], ['#4caf50', '#d9f3d2', 1, -1], ['#3a86ff', '#d8e6ff', 1, 1], ['#a0704a', '#f0dfcf', -1, 1]];
        pairs.forEach(([a, b, sx, sy]) => {
          const cx = 170 + sx * 46, cy = 140 + sy * 46;
          [[a, -1], [b, 1]].forEach(([col, k]) => {
            const x = cx + k * 15 * sx * 0.7, y = cy - k * 15 * sy * 0.7;
            d.circle(x, y, 32, { fill: col, style: 'solid', rough: 0.6 });
            d.circle(x, y, 12, { fill: '#d98c3a', style: 'solid', rough: 0.3 });
          });
        });
        d.arrow(330, 50, 260, 82, { color: 'blue' }); d.text(338, 50, 'plastic jacket', { size: 16, anchor: 'start' });
        d.arrow(330, 110, 238, 103, { color: 'orange' }); d.text(338, 110, 'coloured coat', { size: 16, anchor: 'start' });
        d.arrow(330, 170, 233, 180, { color: 'red' }); d.text(338, 170, 'copper core 🟠', { size: 16, anchor: 'start' });
        d.arrow(330, 230, 196, 142, { color: 'dark', bend: 30 }); d.text(338, 232, 'plastic ✚ spacer', { size: 16, anchor: 'start' });
        d.text(170, 268, '4 pairs = 8 wires', { size: 17, bold: true, color: 'pink' });
      },
      twist(d) {
        const sine = (y, ph) => { let p = ''; for (let i = 0; i <= 80; i++) { const x = 60 + i * 5.5; p += (i ? ' L' : 'M') + x.toFixed(1) + ' ' + (y + Math.sin(i / 80 * Math.PI * 7 + ph) * 12).toFixed(1); } return p; };
        d.path(sine(62, 0), { stroke: 'orange', sw: 5, rough: 0.3 });
        d.path(sine(62, Math.PI), { stroke: '#e8c9a0', sw: 5, rough: 0.3 });
        d.emoji(300, 16, '⚡', 26);
        d.arrow(288, 26, 270, 50, { color: 'red' }); d.arrow(312, 26, 330, 50, { color: 'red' });
        d.text(420, 16, 'noise hits BOTH', { size: 15, color: 'red' });
        const wav = (y0, sgn, bump) => {
          let p = '';
          for (let i = 0; i <= 100; i++) {
            const u = i / 100, x = 120 + i * 4; let v = (Math.sin(u * Math.PI * 6) >= 0 ? 1 : -1) * sgn * 11;
            if (bump) v += 20 * Math.exp(-(((u - 0.55) / 0.04) ** 2));
            p += (i ? ' L' : 'M') + x.toFixed(1) + ' ' + (y0 - v).toFixed(1);
          }
          return p;
        };
        d.text(108, 130, 'A (+)', { size: 15, anchor: 'end', color: 'orange' });
        d.path(wav(130, 1, true), { stroke: 'orange', sw: 3, rough: 0.2 });
        d.text(108, 185, 'B (−)', { size: 15, anchor: 'end', color: '#c98a3a' });
        d.path(wav(185, -1, true), { stroke: '#c98a3a', sw: 3, rough: 0.2 });
        d.text(108, 245, 'A − B', { size: 15, anchor: 'end', color: 'mint', bold: true });
        d.path(wav(245, 1.6, false), { stroke: 'mint', sw: 4, rough: 0.2 });
        d.text(540, 245, 'clean ✅', { size: 16, anchor: 'end', color: 'mint' });
      }
    },

    init(root) {
      const $ = q => root.querySelector(q);
      const msg = $('#cuMsg'), lv = $('#cuLv'), nz = $('#cuNoise'), nzo = $('#cuNo'), cv = $('#cuCv'), out = $('#cuOut'), again = $('#cuGo');
      if (!cv) return;
      const ctx = cv.getContext('2d');
      const draw = () => {
        const k = +lv.value, L = 1 << k, text = msg.value || 'Hi!';
        const bits = textBits(text);
        const syms = [];
        for (let i = 0; i < bits.length; i += k) syms.push(parseInt(bits.slice(i, i + k).join(''), 2));
        const noise = +nz.value / 100;
        const W = cv.width, Hh = cv.height, pl = 56, pt = 18, pb = 44, pw = W - pl - 14, ph = Hh - pt - pb;
        const ink = getComputedStyle(cv).color || '#26243a';
        const Y = v => pt + ph - (v / (L - 1)) * ph;
        ctx.clearRect(0, 0, W, Hh);
        // level guide lines
        ctx.setLineDash([5, 7]); ctx.lineWidth = 1.5; ctx.strokeStyle = 'rgba(140,140,170,0.55)';
        ctx.font = '700 15px ui-monospace, Menlo, monospace'; ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
        for (let v = 0; v < L; v++) {
          ctx.beginPath(); ctx.moveTo(pl, Y(v)); ctx.lineTo(W - 14, Y(v)); ctx.stroke();
          if (L <= 4 || v % 3 === 0 || v === L - 1) { ctx.fillStyle = ink; ctx.fillText(v.toString(2).padStart(k, '0'), pl - 6, Y(v)); }
        }
        ctx.setLineDash([]);
        const sw = pw / syms.length, got = [];
        let errs = 0;
        // the clean signal (faint) and the noisy one the receiver really sees
        ctx.strokeStyle = 'rgba(58,134,255,0.35)'; ctx.lineWidth = 3; ctx.beginPath();
        syms.forEach((v, i) => { const x = pl + i * sw; if (i) ctx.lineTo(x, Y(v)); else ctx.moveTo(x, Y(v)); ctx.lineTo(x + sw, Y(v)); });
        ctx.stroke();
        ctx.strokeStyle = '#ff9f1c'; ctx.lineWidth = 2.5; ctx.beginPath();
        const amp = noise * (L - 1);
        syms.forEach((v, i) => {
          const n = 5;
          for (let j = 0; j <= n; j++) {
            const x = pl + i * sw + (j / n) * sw, y = Y(v + (Math.random() * 2 - 1) * amp);
            if (!i && !j) ctx.moveTo(x, y); else ctx.lineTo(x, y);
          }
        });
        ctx.stroke();
        // the receiver samples each step in the middle and picks the nearest level
        ctx.textAlign = 'center'; ctx.textBaseline = 'top';
        syms.forEach((v, i) => {
          const seen = v + (Math.random() * 2 - 1) * amp, dec = Math.max(0, Math.min(L - 1, Math.round(seen)));
          got.push(dec);
          const x = pl + (i + 0.5) * sw, ok = dec === v;
          if (!ok) errs++;
          ctx.fillStyle = ok ? '#2fd6a0' : '#ff4757';
          ctx.beginPath(); ctx.arc(x, Y(Math.max(0, Math.min(L - 1, seen))), ok ? 5 : 8, 0, 7); ctx.fill();
          const fs = Math.max(9, Math.min(17, (sw / k) * 1.5));
          ctx.font = `700 ${fs}px ui-monospace, Menlo, monospace`;
          ctx.fillStyle = ok ? ink : '#ff4757';
          ctx.fillText(v.toString(2).padStart(k, '0'), x, pt + ph + 10);
        });
        const rb = got.map(v => v.toString(2).padStart(k, '0')).join('');
        let rx = '';
        for (let i = 0; i + 8 <= rb.length; i += 8) { const c = parseInt(rb.slice(i, i + 8), 2); rx += c >= 32 && c < 127 ? String.fromCharCode(c) : '�'; }
        const hint = errs === 0
          ? (k === 4 ? 'Wow, a very clean wire! 16 steps = 4× fewer pushes than on/off. This is how 10-gigabit Ethernet goes so fast.' : 'All steps read correctly. Try more steps or more noise!')
          : k === 1 ? 'Even on/off got confused: that is a LOT of noise!' : 'The steps are too close together for this much noise. Real Ethernet adds error-correcting codes and needs better cables for more steps.';
        out.innerHTML = `<b>${bits.length} bits</b> → <b>${syms.length} pushes</b> (${k} bit${k > 1 ? 's' : ''} each). Received: <b>“${rx.replace(/</g, '&lt;')}”</b> ${errs ? `❌ ${errs} push${errs > 1 ? 'es' : ''} misread` : '✅ perfect'}<br><span class="muted">${hint}</span>`;
      };
      nz.addEventListener('input', () => { nzo.textContent = nz.value + '%'; draw(); });
      lv.addEventListener('change', draw);
      msg.addEventListener('input', draw);
      again.addEventListener('click', draw);
      draw();
    },

    scene: {
      ground: [21, 11], cam: [0, 4.8, 11], look: [0, 1.5, 0], dur: 12,
      build(st) {
        const W = {}, CY = 1.3, X0 = -4.6, X1 = 4.6;
        W.CY = CY;
        W.pc = st.add(K.pc({ at: [-7.4, 0, -0.9], label: '💻 Computer', ry: 0.4, screen: '📤' }));
        W.sw = st.add(K.sw({ at: [7.4, 0, -0.7], label: '🔀 Switch', ry: -0.4 }));
        st.add(K.cable([-5.85, CY, 0], [-7.1, 0.45, -1.0], { arc: -0.3, color: C.blue, r: 0.07 }));
        st.add(K.cable([5.85, CY, 0], [6.9, 0.2, -0.7], { arc: -0.3, color: C.blue, r: 0.07 }));

        // 4 twisted pairs, each twisting at its own rate
        const PAIRS = [[0xff9f1c, 0xffe2bf, 1.45], [0x4caf50, 0xd9f3d2, 1.18], [0x3a86ff, 0xd8e6ff, 1.72], [0xa0704a, 0xf0dfcf, 1.32]];
        W.pairs = PAIRS.map(([a, b, pitch], i) => {
          const ang = Math.PI / 4 + (i * Math.PI) / 2, py = CY + Math.cos(ang) * 0.25, pz = Math.sin(ang) * 0.25;
          const wa = new Helix(X0, X1, py, pz, 0.085, pitch, 0), wb = new Helix(X0, X1, py, pz, 0.085, pitch, Math.PI);
          st.add(K.cable(wa, null, { r: 0.06, color: a, seg: 260 }), K.cable(wb, null, { r: 0.06, color: b, seg: 260 }));
          return { a: wa, b: wb, color: a, top: py + 0.2, z: pz };
        });
        // plastic ✚ spacer
        st.add(K.at(K.box(9.2, 0.03, 0.46, 0xe4e8f0, { round: false, ink: false }), 0, CY, 0));
        st.add(K.at(K.box(9.2, 0.46, 0.03, 0xe4e8f0, { round: false, ink: false }), 0, CY, 0));
        // see-through jacket
        W.jacket = new T.Mesh(new T.CylinderGeometry(0.55, 0.55, 9.2, 40, 1, true), K.mat(C.blue, { fresh: true, opacity: 0.22, side: T.DoubleSide }));
        W.jacket.rotation.z = Math.PI / 2; W.jacket.position.set(0, CY, 0); W.jacket.raycast = () => {};
        st.add(W.jacket);
        // RJ45 plugs with 8 gold pins
        const plug = (x, dir) => {
          const g = new T.Group(); g.position.set(x, CY, 0);
          g.add(K.box(1.15, 0.95, 1.45, 0xdff3ff, { opacity: 0.5, finish: 'glass' }));
          for (let k = 0; k < 8; k++) g.add(K.at(K.box(0.55, 0.07, 0.08, 0xffc83d, { finish: 'metal', round: false }), dir * 0.22, 0.45, -0.49 + k * 0.14));
          const tab = K.at(K.box(0.75, 0.06, 0.5, 0xdff3ff, { opacity: 0.65 }), dir * 0.15, -0.56, 0); tab.rotation.z = dir * 0.22; g.add(tab);
          g.add(K.at(K.box(0.5, 1.2, 1.2, C.blue, { finish: 'rubber' }), -dir * 0.75, 0, 0));
          return st.add(g);
        };
        W.plugL = plug(-5.25, -1); W.plugR = plug(5.25, 1);
        st.add(K.at(K.label('🔍 zoomed in ×40', { size: 0.3, color: C.blue }), -5.25, CY + 1.05, 0));
        // the floating oscilloscope screen
        W.panel = st.add(K.at(K.panel({ title: '📈 Voltage on the wire', color: C.orange, w: 4.6 }), 0, CY + 2.55, 0));
        W.panel.visible = false;
        // noise makers (shown in step 4)
        W.power = st.add(K.cable([-6.5, 0.22, 2.4], [6.5, 0.22, 2.4], { color: 0x30303e, r: 0.17 }));
        W.motor = st.add(K.group(K.at(K.cyl(0.42, 0.42, 0.8, C.red, { finish: 'gloss' }), 0, 0.4, 0), K.at(K.cyl(0.18, 0.18, 0.2, C.grey, { finish: 'metal' }), 0, 0.9, 0)));
        W.motor.position.set(4.4, 0, 2.9);
        W.powerTag = st.add(K.at(K.label('⚡ power cable & motor = noise!', { size: 0.32, color: C.red }), 0, 0.85, 3.2));
        [W.power, W.motor, W.powerTag].forEach(o => (o.visible = false));
        st.add(K.at(K.tree({ s: 0.9 }), -6.6, 0, -3.6), K.at(K.tree({ s: 0.7 }), 6.8, 0, -3.4));
        return W;
      },
      steps: [
        {
          chip: '1 · Inside', title: 'What is inside a network cable? 🔍', cam: [-1.6, 3.6, 7], look: [-1, 1.3, 0], dur: 11,
          text: 'This is an ordinary Ethernet cable, zoomed in 40 times. Under the plastic coat (the <b>jacket</b>) are <b>8 thin copper wires</b>, arranged as <b>4 twisted pairs</b>: orange, green, blue and brown, each with a white-striped partner. A plastic ✚ spacer keeps the pairs apart. The clear <b>RJ45 plug</b> has 8 gold pins that touch 8 pins inside the socket.',
          async run(s, W) {
            const m = W.jacket.material;
            s.undoLater(() => { m.opacity = 0.22; });
            m.opacity = 0.95;
            s.log('🧥 the plastic jacket protects everything inside');
            await s.sleep(1.2);
            await s.tween(1.6, p => { m.opacity = 0.95 - 0.73 * p; });
            const names = ['🟧 orange pair', '🟩 green pair', '🟦 blue pair', '🟫 brown pair'];
            for (let i = 0; i < 4 && s.alive; i++) {
              const l = s.label(names[i], [-3.6 + i * 2.1, W.CY + 1.05, 0], { size: 0.3, color: W.pairs[i].color });
              s.pop(l);
              s.log(`🌀 ${names[i]}: two wires twisted together`);
              await s.sleep(0.6);
            }
            s.pop(s.label('🔌 RJ45 plug: 8 gold pins', [5.25, W.CY + 1.05, 0], { size: 0.3, color: C.yellow }));
            s.log('✨ 8 pins in the plug → 8 wires → 4 pairs', '#ffd84f');
          }
        },
        {
          chip: '2 · Pushes = bits', title: 'Electric pushes carry the 1s and 0s ⚡', cam: [0, 4.2, 9.6], look: [0, 2.1, 0], dur: 15,
          text: 'The computer’s network chip <b>pushes</b> a voltage onto the orange wire: a <b>high push = 1</b> 🟡 and a <b>low push = 0</b> 🔵. The graph shows the voltage over time. That up-and-down line <i>is</i> your data! The switch measures the voltage on the same beat and writes each bit down. 8 bits make one letter, and here they spell <b>“Hi!”</b>.',
          async run(s, W) {
            s.show(W.panel, true);
            s.set(W.panel.userData, 'title', '📈 Voltage on the orange wire');
            s.undoLater(() => { K.relabel(W.sw, '🔀 Switch'); K.setScreen(W.pc, '📤'); });
            K.setScreen(W.pc, 'Hi!');
            const msg = 'Hi!', bits = textBits(msg), hist = [];
            const paint = () => W.panel.userData.paint((c, x, y, w, h, L) => {
              guides(c, x + 70, y + 6, w - 70, h - 48, 0, 1, L, ['low', 'high']);
              stepWave(c, x + 70, y + 6, w - 70, h - 48, hist, { n: 12, color: '#ff9f1c', marks: v => v, markColor: v => (v ? '#e8a800' : '#3a86ff') });
            });
            let rec = '', text = '';
            await s.loop(async () => {
              rec = ''; text = ''; hist.length = 0;
              for (let i = 0; i < bits.length && s.alive; i++) {
                const v = bits[i];
                hist.push(v); if (hist.length > 12) hist.shift();
                paint();
                const b = s.add(K.bit(v, { r: 0.12 }));
                s.along(b, W.pairs[0].a, 1.9, { lift: 0, ease: K.E.lin }).then(() => {
                  if (!s.alive) return;
                  s.remove(b);
                  rec += v;
                  if (rec.length === 8) { text += String.fromCharCode(parseInt(rec, 2)); s.log(`📥 ${rec} → “${text.slice(-1)}”`, '#2fd6a0'); rec = ''; }
                  K.relabel(W.sw, `🔀 got: ${text}${rec ? ' ' + rec : ''}`);
                });
                await s.sleep(0.26);
              }
              await s.sleep(2.2);
            }, 0.8);
          }
        },
        {
          chip: '3 · Fast push', title: 'The push is lightning fast, but the electrons are not 🐌', cam: [0, 3.4, 8.6], look: [0, 0.9, 1.6], dur: 13,
          text: 'Think of a tube packed with marbles. Push one marble in at one end and, <b>pop!</b>, one falls out at the other end <i>straight away</i>, even though each marble only moved a tiny bit. Electricity in a wire works the same way. The electrons barely shuffle, but the <b>push</b> zooms down the cable at about <b>200,000 km per second</b> (two-thirds the speed of light). Watch the pink marble you pushed in: it is still crawling along!',
          async run(s, W) {
            const TY = 0.42, TZ = 2.6, D = 0.4, N = 15;
            s.add(K.at(K.rot(K.cyl(0.25, 0.25, 6.4, 0xdff3ff, { opacity: 0.32, seg: 24, open: true }), 0, 0, Math.PI / 2), 0, TY, TZ));
            s.label('👉 push in', [-3.7, 1.1, TZ], { size: 0.3, color: C.pink });
            s.label('pops out! 👋', [3.7, 1.1, TZ], { size: 0.3, color: C.mint });
            let row = [];
            for (let i = 0; i < N; i++) row.push(s.add(K.at(K.sphere(0.18, C.sky, { seg: 14 }), -2.8 + i * D, TY, TZ)));
            s.log('⚡ the push: ~200,000 km per second');
            s.log('🐌 each electron: less than 1 mm per second');
            await s.loop(async () => {
              const m = s.add(K.at(K.sphere(0.18, C.pink, { seg: 14 }), -4, TY, TZ));
              await s.move(m, [-3.2, TY, TZ], 0.5, { ease: K.E.in });
              const all = [m, ...row], x0 = all.map(o => o.position.x);
              await s.tween(0.16, p => all.forEach((o, i) => { o.position.x = x0[i] + D * p; }), K.E.lin);
              const out = row.pop();
              row = [m, ...row];
              s.move(out, [3.9, TY + 0.1, TZ], 0.35, { hop: 0.5 }).then(async () => { if (!s.alive) return; await s.shrink(out, 0.25); s.remove(out); });
              const flash = s.label('⚡ instant!', [3.4, 1.55, TZ], { size: 0.26, color: C.yellow });
              s.pop(flash, 0.2);
              await s.sleep(0.9);
              s.remove(flash);
            }, 0.2);
          }
        },
        {
          chip: '4 · Twists vs noise', title: 'Why the wires are twisted: noise cancelling 🌀', cam: [0.8, 4.4, 9.4], look: [0, 2, 0.8], dur: 15,
          text: 'Motors and power cables spray <b>electrical noise</b> ⚡ that bumps the voltage. The trick: each pair carries the signal <b>twice</b>, once normal (+) and once flipped upside-down (−). The wires are twisted tightly together, so noise hits <b>both equally</b>. The receiver only looks at the <b>difference</b> between them, and the noise subtracts away to nothing! Each pair even twists at a different rate, so the pairs don’t disturb each other.',
          async run(s, W) {
            [W.power, W.motor, W.powerTag, W.panel].forEach(o => s.show(o, true));
            s.set(W.panel.userData, 'title', '📈 One twisted pair');
            s.spin(W.motor.children[1], 18);
            let bump = 0, at = 0.5, acc = 1;
            const sig = (u, t) => Math.tanh(Math.sin((u * 3 - t * 0.5) * Math.PI * 2) * 5) * 0.62;
            const nz = (u, t) => bump * Math.exp(-(((u - at) / 0.06) ** 2)) * (0.9 + 0.25 * Math.sin(u * 120 + t * 30));
            s.frame((t, dt) => {
              bump *= Math.exp(-dt * 1.4);
              acc += dt; if (acc < 0.06) return; acc = 0;
              W.panel.userData.paint((c, x, y, w, h, L) => {
                const rows = [['A (+)', u => sig(u, t) + nz(u, t), '#ff9f1c'], ['B (−)', u => -sig(u, t) + nz(u, t), '#c98a3a'], ['A − B', u => sig(u, t) * 1.25, '#2fd6a0']];
                const rh = h / 3;
                rows.forEach(([name, f, col], r) => {
                  c.fillStyle = col; c.font = `700 24px ${L.font}`; c.textAlign = 'left'; c.textBaseline = 'middle';
                  c.fillText(name, x, y + rh * (r + 0.5));
                  c.strokeStyle = L.soft; c.lineWidth = 2; c.beginPath(); c.moveTo(x + 92, y + rh * (r + 0.5)); c.lineTo(x + w, y + rh * (r + 0.5)); c.stroke();
                  trace(c, x + 92, y + rh * r, w - 92, rh, f, col, r === 2 ? 6 : 4);
                });
                if (bump > 0.25) { c.fillStyle = '#2fd6a0'; c.font = `700 22px ${L.font}`; c.textAlign = 'right'; c.fillText('noise cancelled ✅', x + w, y + rh * 2.12); }
              });
            });
            await s.loop(async () => {
              const from = Math.random() < 0.5 ? [4.4, 1.1, 2.9] : [-2 + Math.random() * 4, 0.5, 2.4];
              const z = s.add(K.at(K.label('⚡', { bg: 'none', size: 0.7 }), ...from));
              const hit = [from[0] * 0.8, W.CY, 0.45];
              await s.move(z, hit, 0.5, { ease: K.E.in });
              s.remove(z);
              const ring = s.add(K.at(K.burst({ color: C.yellow }), ...hit));
              s.tween(0.5, p => { ring.scale.setScalar(0.1 + p * 0.7); ring.material.opacity = 0.5 * (1 - p); }).then(() => s.alive && s.remove(ring));
              bump = 1; at = 0.2 + Math.random() * 0.6;
              s.log('⚡ zap! both wires bumped the same → difference unchanged');
              await s.sleep(1.4);
            }, 0.4);
          }
        },
        {
          chip: '5 · 4 lanes', title: 'Gigabit: 4 lanes, 5 voltage steps, both ways at once 🛣️', cam: [0, 4.6, 9.8], look: [0, 2, 0], dur: 14,
          text: 'One on/off wire isn’t enough for a billion bits a second. So Gigabit Ethernet does three things. <b>① It uses all 4 pairs at once</b>, like a 4-lane road. <b>② It uses 5 voltage steps instead of 2</b>, so each push carries about 2 bits. <b>③ It talks in both directions on the same wires at the same time</b>: each end subtracts its own “voice” to hear the other side (echo cancelling, like noise-cancelling headphones). 4 lanes × 250 million bits = <b>1 Gbps</b>! 🚀',
          async run(s, W) {
            s.show(W.panel, true);
            s.set(W.panel.userData, 'title', '📈 5 voltage steps (PAM-5)');
            s.label('➡️ to the switch', [-2.6, W.CY + 0.95, 0], { size: 0.3, color: C.yellow });
            s.label('⬅️ to the computer', [2.6, W.CY + 0.95, 0], { size: 0.3, color: C.mint });
            const lv = [];
            const paint = () => W.panel.userData.paint((c, x, y, w, h, L) => {
              guides(c, x + 50, y + 4, w - 50, h - 8, -2, 2, L, ['−2', '−1', '0', '+1', '+2']);
              stepWave(c, x + 50, y + 4, w - 50, h - 8, lv, { lo: -2, hi: 2, n: 14, color: '#ff9f1c' });
            });
            s.log('🛣️ 4 pairs × 250 Mbps = 1 Gbps');
            s.log('🔁 both directions share the same wires, at the same time');
            let n = 0;
            await s.loop(async () => {
              lv.push(Math.floor(Math.random() * 5) - 2); if (lv.length > 14) lv.shift();
              paint();
              W.pairs.forEach((p, i) => {
                if ((n + i) % 2) return;
                const f = s.add(K.sphere(0.09, C.yellow, { seg: 10 }));
                s.along(f, p.a, 1.7, { lift: 0, ease: K.E.lin }).then(() => s.alive && s.remove(f));
                const b = s.add(K.sphere(0.09, C.mint, { seg: 10 }));
                s.along(b, p.b, 1.7, { lift: 0, ease: K.E.lin, reverse: true }).then(() => s.alive && s.remove(b));
              });
              n++;
            }, 0.18);
          }
        },
        {
          chip: '6 · Keeping time', title: 'Keeping time: the clock problem ⏱️', cam: [0, 4.2, 9.4], look: [0, 2.2, 0], dur: 15,
          text: 'The receiver has no shared clock with the sender. It finds the beat by watching the line <b>change</b>. If the data is <b>000000000000</b>, the line stays flat. Was that 11 zeros or 12? 😵 So the sender <b>scrambles</b> the bits with a recipe both sides know, which keeps the line wiggling. Every wiggle is a <b>tick</b> that keeps the receiver in perfect step. Then it un-scrambles to get the real data back.',
          async run(s, W) {
            s.show(W.panel, true);
            s.set(W.panel.userData, 'title', '📈 Raw zeros: a flat line 😵');
            const flat = Array(12).fill(0), scr = [1, 0, 0, 1, 1, 0, 1, 0, 1, 1, 0, 1];
            const tick = s.label('⏱️ tick!', [7.4, 1.7, -0.7], { size: 0.32, color: C.mint });
            tick.visible = false;
            let mode = 0;
            s.frame(t => { tick.visible = mode === 1 && Math.sin(t * 11) > 0.2; });
            await s.loop(async () => {
              const vals = mode ? scr : flat;
              W.panel.userData.title = mode ? '📈 Scrambled: lots of ticks ✅' : '📈 Raw zeros: a flat line 😵';
              W.panel.userData.paint((c, x, y, w, h, L) => {
                guides(c, x + 70, y + 6, w - 70, h - 50, 0, 1, L, ['low', 'high']);
                stepWave(c, x + 70, y + 6, w - 70, h - 50, vals, { n: 12, color: mode ? '#2fd6a0' : '#ff4757', marks: v => (mode ? v : '?'), markColor: () => (mode ? '#2fd6a0' : '#ff4757') });
              });
              s.log(mode ? '🔀 scrambled → the line keeps changing → receiver stays in sync' : '😵 12 zeros = flat line → “how many was that?”', mode ? '#2fd6a0' : '#ff9fb8');
              for (let i = 0; i < 12 && s.alive; i++) {
                const b = s.add(K.bit(vals[i], { r: 0.11 }));
                s.along(b, W.pairs[0].a, 1.6, { lift: 0, ease: K.E.lin }).then(() => s.alive && s.remove(b));
                await s.sleep(0.22);
              }
              await s.sleep(2.2);
              mode = 1 - mode;
            }, 0.2);
          }
        },
        {
          chip: '7 · 100 m rule', title: 'Fading pulses and the 100-metre rule 📏', cam: [0, 4.4, 9.6], look: [0, 2, 0], dur: 13,
          text: 'Copper resists the push a little, so the further the pulses go, the <b>weaker</b> and <b>blurrier</b> they get 🌫️. Sharp corners turn into soft bumps. After about <b>100 metres</b>, the receiver can no longer tell the steps apart. Need to go further? Put a <b>switch</b> in the middle (it makes fresh, crisp pulses) or use <b>fibre optics</b>, which is the next chapter! 💡',
          async run(s, W) {
            s.show(W.panel, true);
            s.set(W.panel.userData, 'title', '📈 Start of cable vs after 100 m');
            s.label('📏 0 m', [-4, W.CY + 0.95, 0], { size: 0.3, color: C.mint });
            s.label('📏 100 m', [4, W.CY + 0.95, 0], { size: 0.3, color: C.red });
            const bits = [1, 0, 1, 1, 0, 1, 0, 0, 1, 1, 1, 0, 1, 0];
            const blur = [];
            let yv = 0;
            for (let i = 0; i < bits.length * 20; i++) { yv += (bits[(i / 20) | 0] - yv) * 0.09; blur.push(yv); }
            W.panel.userData.paint((c, x, y, w, h, L) => {
              const hh = h / 2 - 8;
              c.fillStyle = '#2fd6a0'; c.font = `700 22px ${L.font}`; c.textAlign = 'left'; c.textBaseline = 'top';
              c.fillText('0 m: crisp', x, y);
              stepWave(c, x + 150, y + 6, w - 150, hh - 12, bits, { color: '#2fd6a0', lw: 5 });
              c.fillStyle = '#ff4757'; c.fillText('100 m: faint & blurry', x, y + hh + 16);
              trace(c, x + 150, y + hh + 16, w - 150, hh, u => (blur[Math.min(blur.length - 1, (u * blur.length) | 0)] - 0.5) * 1.1, '#ff4757', 5);
            });
            await s.loop(async () => {
              const v = Math.random() < 0.5 ? 1 : 0, b = s.add(K.bit(v, { r: 0.14 }));
              s.tween(2.2, p => { W.pairs[2].a.getPointAt(p, b.position); b.scale.setScalar(Math.max(0.15, 1 - 0.8 * p)); }, K.E.lin).then(() => s.alive && s.remove(b));
              if (Math.random() < 0.15) s.log('🌫️ pulse arrived too faint to read: resend!', '#ff9fb8');
            }, 0.32);
          }
        }
      ]
    },

    quiz: [
      { q: 'In a copper network cable, a 1 or a 0 is sent as…', o: ['A tiny light flash', 'A different voltage (a stronger or weaker electric push)', 'A sound', 'A tiny magnet'], a: 1, why: 'The network chip changes the voltage on the wire, and the receiver measures it on a steady beat.' },
      { q: 'Why are the wires in an Ethernet cable twisted in pairs?', o: ['It looks pretty', 'So noise hits both wires equally and cancels out', 'To make the cable stronger', 'To save copper'], a: 1, why: 'One wire carries the signal and the other a flipped copy. The receiver looks at the difference, so shared noise disappears.' },
      { q: 'How does Gigabit Ethernet reach 1 billion bits per second?', o: ['By making electrons move faster', 'With several voltage steps on all 4 pairs, in both directions at once', 'By using a thicker plug', 'With a fan inside the cable'], a: 1, why: '4 pairs × 250 Mbps each = 1 Gbps. Each push carries about 2 bits, and echo cancelling lets both ends talk together.' },
      { q: 'What is the usual maximum length of one Ethernet cable run?', o: ['1 metre', '10 metres', '100 metres', '100 kilometres'], a: 2, why: 'After about 100 m the pulses are too weak and blurry. Use a switch in between, or switch to fibre.' }
    ]
  });
})();
