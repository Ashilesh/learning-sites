(function () {
  'use strict';
  const NET = window.NET, K = NET.K, C = K.C || {};
  const T = window.THREE;
  const { trace } = K.plot || {};

  // gaussian noise (Box–Muller)
  const gauss = () => { let u = 0; while (!u) u = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * Math.random()); };
  // QAM patterns: bits per wiggle → grid side, name, rough real-world speed (Wi-Fi 6, 2 antennas, 80 MHz)
  const QAM = { 2: [2, '4-QAM', '~70 Mbps'], 4: [4, '16-QAM', '~290 Mbps'], 6: [8, '64-QAM', '~580 Mbps'], 8: [16, '256-QAM', '~860 Mbps'], 10: [32, '1024-QAM', '~1.2 Gbps'] };
  // a simple "how clean is the signal" model: signal-to-noise in dB at a distance in metres (open space, a wall or two)
  const snrAt = m => 50 - 22 * Math.log10(Math.max(1, m));
  // the biggest pattern that still reads cleanly at this SNR
  const bestBits = snr => (snr >= 35 ? 10 : snr >= 29 ? 8 : snr >= 23 ? 6 : snr >= 15 ? 4 : 2);
  // noise spread for an n×n grid spanning [-1, 1], at a given SNR
  const sigmaFor = (n, snr) => { const e = (n + 1) / (3 * (n - 1)); return Math.sqrt((2 * e) / (2 * Math.pow(10, snr / 10))); };
  const grid = n => { const p = []; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) p.push([-1 + (2 * i) / (n - 1), -1 + (2 * j) / (n - 1)]); return p; };
  // draw a constellation ("dartboard") into a square box, with noisy darts
  const dartboard = (c, x, y, s, n, sig, darts, ink) => {
    const P = v => x + ((v + 1.12) / 2.24) * s, Q = v => y + s - ((v + 1.12) / 2.24) * s;
    c.strokeStyle = 'rgba(140,140,170,0.5)'; c.lineWidth = 2;
    c.beginPath(); c.moveTo(P(-1.12), Q(0)); c.lineTo(P(1.12), Q(0)); c.moveTo(P(0), Q(-1.12)); c.lineTo(P(0), Q(1.12)); c.stroke();
    const r = Math.max(1.6, Math.min(6, s / n / 5));
    c.fillStyle = ink; grid(n).forEach(([a, b]) => { c.beginPath(); c.arc(P(a), Q(b), r, 0, 7); c.fill(); });
    let bad = 0;
    const step = 2 / (n - 1);
    for (let k = 0; k < darts; k++) {
      const i = (Math.random() * n) | 0, j = (Math.random() * n) | 0, a = -1 + i * step, b = -1 + j * step;
      const ra = a + gauss() * sig, rb = b + gauss() * sig;
      const di = Math.max(0, Math.min(n - 1, Math.round((ra + 1) / step))), dj = Math.max(0, Math.min(n - 1, Math.round((rb + 1) / step)));
      const ok = di === i && dj === j; if (!ok) bad++;
      c.fillStyle = ok ? 'rgba(47,214,160,0.85)' : 'rgba(255,71,87,0.95)';
      c.beginPath(); c.arc(P(Math.max(-1.1, Math.min(1.1, ra))), Q(Math.max(-1.1, Math.min(1.1, rb))), ok ? r * 0.9 + 1 : r + 2, 0, 7); c.fill();
    }
    return bad / darts;
  };

  NET.chapter({
    id: 'wifi', title: 'Wi-Fi Up Close: How Radio Carries Your Data', short: 'Wi-Fi up close', emoji: '📶', color: 'teal', level: 'Explorer', mins: 15,
    blurb: 'What really happens between your router and your phone: wiggling electrons, painting bits onto radio waves, splitting a channel into hundreds of mini-channels, taking turns, and aiming signals with many antennas.',
    eli5: 'Imagine your router is a friend across a big park, shaking a <b>skipping rope</b> 🪢. By making the waves <b>taller or shorter</b>, and starting each wave a little <b>early or late</b>, they can spell out a secret code. Wi-Fi does the same with invisible <b>radio waves</b> that wiggle <b>billions of times every second</b>. Your phone feels the wiggles and decodes the message!',

    body: H => `
      ${H.scene('Wi-Fi in 3D', 'Follow your data from the router to a phone: electrons sloshing in an antenna, bits painted onto a wave, a dartboard of patterns, mini-channels, polite turn-taking, aimed beams and a secret handshake.')}

      ${H.section('〰️', 'What is a radio wave, anyway?', '', H.story('Wiggle electrons, make ripples', 'wave', '0 0 560 240', `
        <p>Inside the router’s antenna (just a piece of metal), the Wi-Fi chip pushes tiny particles called <b>electrons</b> up and down, <b>2.4 to 6 billion times every second</b>.</p>
        <p>Wiggling electrons send out <b>ripples</b> of electric and magnetic energy, the way a hand wiggling in a bath sends out ripples of water. These ripples are <b>radio waves</b>. They travel at the speed of light and pass through walls (a bit), wood, glass and people.</p>
        <p>When the ripples reach your phone’s antenna, they make <i>its</i> electrons wiggle in the same rhythm, just very, very weakly. The phone’s chip is so sensitive that it can feel wiggles <b>billions of times weaker</b> than what the router sent.</p>
        <p>📏 A 2.4 GHz wave is about <b>12.5 cm</b> long, roughly a pencil. A 5 GHz wave is about 6 cm, and 6 GHz is about 5 cm. That is why Wi-Fi antennas are about finger-sized!</p>`))}

      ${H.section('🎨', 'Painting bits onto the wave', 'A plain, steady wave carries no message, just like a steady hum. To carry data, the router changes the wave.', `
        ${H.sketch('mod', '0 0 560 290', 'Three ways to change a wave. Wi-Fi mostly mixes <b>height</b> and <b>timing</b>. Bluetooth mostly changes the <b>pitch</b>.')}
        ${H.p('Wi-Fi sends the wave in tiny chunks called <b>symbols</b>, each lasting a few millionths of a second. For each symbol it picks a <b>height</b> (how strong) and a <b>timing</b> (start a bit early or late). Each combination stands for a pattern of bits. With 4 combinations, every symbol carries 2 bits. With 1024 combinations, every symbol carries <b>10 bits</b>!')}
        ${H.p('Engineers draw all the combinations as dots on a grid, like a <b>dartboard</b> 🎯. Each received symbol lands somewhere on the board, and the phone picks the nearest dot. Noise makes the darts wobble. With a big grid, the dots are close together, so a small wobble can land on the wrong dot.')}
        ${H.widget('🎯 The Wi-Fi dartboard', `
          <div class="row" style="gap:14px;align-items:flex-end">
            <label style="flex:1 1 200px">Pattern size: <select id="wfQ">
              <option value="2">4 dots → 2 bits per symbol</option>
              <option value="4">16 dots → 4 bits</option>
              <option value="6" selected>64 dots → 6 bits</option>
              <option value="8">256 dots → 8 bits</option>
              <option value="10">1024 dots → 10 bits</option></select></label>
            <label style="flex:1 1 220px">Distance from the router: <b id="wfDo">5 m</b><input type="range" id="wfD" min="1" max="45" value="5"></label>
            <button class="btn sm" id="wfGo" type="button" style="--c:var(--teal);color:#fff">🎯 Throw again</button>
          </div>
          <div class="row" style="gap:18px;align-items:center;margin-top:8px">
            <canvas id="wfCv" width="460" height="460" style="flex:0 0 auto;width:min(100%,320px);height:auto;border:2.5px solid var(--line);border-radius:14px;background:var(--paper)"></canvas>
            <div id="wfOut" style="flex:1 1 220px"></div>
          </div>`, 'interactive')}
        ${H.p('🎉 <b>This is why Wi-Fi gets slower as you walk away!</b> Close to the router, the signal is clean, so Wi-Fi uses a huge grid and sends lots of bits per symbol. Far away, the signal is weak and noisy, so it switches to a smaller, sturdier grid with fewer bits per symbol. It does this automatically, for every packet. This is called <b>rate adaptation</b>.')}`)}

      ${H.section('🎹', 'One channel, hundreds of mini-channels', 'Like playing many piano keys at once instead of one long note.', H.story('OFDM and OFDMA', 'ofdm', '0 0 560 240', `
        <p>A Wi-Fi <b>channel</b> is a slice of radio frequencies, 20 to 320 MHz wide. Instead of sending one fast stream across the whole slice, Wi-Fi splits it into <b>hundreds of narrow mini-channels</b> (sub-carriers) and sends a slower stream on each, all at the same time. This trick is called <b>OFDM</b>.</p>
        <p>Why? Radio bounces off walls and furniture, so echoes arrive a little late and blur fast signals. Slow streams are much less bothered by echoes. And if a microwave oven spoils a few mini-channels, the rest still get through, and <b>error-correction codes</b> repair the gaps.</p>
        <p><b>Wi-Fi 6</b> adds <b>OFDMA</b>: the router can give different groups of mini-channels to different devices <i>in the same moment</i>. It is like a bus with seats for many passengers instead of a taxi that carries one person at a time. 🚌</p>`, { flip: true }))}

      ${H.section('🗣️', 'Taking turns politely', 'Everyone on a channel shares the same air, so only one device should talk at a time.', `
        ${H.flow([
          ['👂', 'Listen', 'is anyone talking?'],
          ['🎲', 'Random wait', 'count down from a random number'],
          ['📡', 'Talk', 'send the packet (well under a millisecond)'],
          ['✅', 'ACK', 'the receiver replies “got it!”'],
          ['💥', 'No ACK?', 'probably a crash: wait longer, try again']
        ], 'teal')}
        ${H.p('It is like a classroom where nobody raises their hand. You listen, and if it is quiet, you count to a random number before speaking, so two people rarely start at exactly the same moment. If they do, their messages crash 💥, nobody hears an "ACK", and both try again after an even longer random wait. Engineers call this <b>CSMA/CA</b>.')}
        ${H.p('One slow, old device far away can hog the air, because its packets take much longer to send. Everyone else has to wait their turn. That is why Wi-Fi 6 and 7 work so hard to share the air smartly.')}`)}

      ${H.section('🧭', 'Many antennas: MIMO and beamforming', 'Why routers grow so many antennas.', H.cards([
        ['🔀', 'MIMO streams', 'With 2, 4 or 8 antennas, the router sends <b>different data from each antenna at once</b>. The waves take slightly different bounce paths, and clever maths untangles them at your device. 2 streams can mean double the speed!', 'teal'],
        ['🔦', 'Beamforming', 'The router times each antenna’s wave so they <b>add up strongest</b> right where your device is, like a choir aiming its voice. Your device reports back what it hears so the router can keep aiming.', 'orange'],
        ['👨‍👩‍👧', 'MU-MIMO', 'Beams aimed at <b>several devices at once</b>, each getting its own stream at the same moment.', 'purple'],
        ['🔗', 'Multi-link (Wi-Fi 7)', 'Your device can use 2.4, 5 <b>and</b> 6 GHz at the same time, switching instantly to whichever band is quieter.', 'pink']
      ]))}

      ${H.section('🔐', 'Joining a network safely', 'What happens when you tap your Wi-Fi name and type the password.', H.cards([
        ['📣', '1. Beacons', 'The router announces its name (SSID) and security type about <b>10 times every second</b>.', 'sky'],
        ['👋', '2. Hello', 'Your phone asks to join, and they agree on the speeds and features both support.', 'mint'],
        ['🤝', '3. Secret handshake', 'With <b>WPA3</b>, both sides prove they know the password <b>without ever sending it</b>, even scrambled. Then they make fresh secret keys just for this visit.', 'orange'],
        ['🔒', '4. Encrypted chat', 'Every packet is locked with those keys (AES). A neighbour catching the radio waves only sees gibberish.', 'purple']
      ]))}

      ${H.table(['Generation', 'Year', 'Bands', 'Biggest dartboard', 'Max speed (on paper)', 'New trick'], [
        ['Wi-Fi 4 (802.11n)', '2009', '2.4 / 5 GHz', '64 dots (6 bits)', '600 Mbps', 'MIMO: several antennas'],
        ['Wi-Fi 5 (802.11ac)', '2013', '5 GHz', '256 dots (8 bits)', '3.5 Gbps', 'Wider channels, MU-MIMO'],
        ['Wi-Fi 6 / 6E (802.11ax)', '2019 / 2021', '2.4 / 5 / 6 GHz', '1024 dots (10 bits)', '9.6 Gbps', 'OFDMA sharing, 6 GHz band'],
        ['Wi-Fi 7 (802.11be)', '2024', '2.4 / 5 / 6 GHz', '4096 dots (12 bits)', '~46 Gbps', '320 MHz channels, multi-link']
      ], 'teal')}
      ${H.p('<span class="muted">"On paper" speeds assume perfect conditions and lots of antennas. In a real home, expect something like a tenth to a third of that.</span>')}

      ${H.tips('Why your Wi-Fi is slow (and what helps)', [
        '<b>Distance and walls</b> make the signal noisy → smaller dartboard → fewer bits per symbol. Move closer, or add a mesh access point.',
        '<b>Crowded channel</b>: neighbours’ networks share your air. Try 5 or 6 GHz, or let the router pick a quieter channel.',
        '<b>Old devices</b> are slow talkers that hog airtime. Put them on 2.4 GHz or replace them.',
        '<b>Microwaves, baby monitors, Bluetooth</b> all use 2.4 GHz too. Prefer 5/6 GHz for important stuff.',
        'For a games console or a work PC that doesn’t move, <b>a cable</b> still beats wireless.'
      ])}

      ${H.nerd('inside an 802.11 transmission', `
        <ul>
          <li><b>Frame</b>: preamble (training patterns so the receiver can measure the channel), PHY header (which MCS is used), MAC header (up to 4 MAC addresses, sequence number), payload, then an FCS checksum.</li>
          <li><b>MCS index</b>: the combination of modulation (BPSK…4096-QAM) and coding rate (1/2…5/6). Rate adaptation picks the MCS per packet based on recent success.</li>
          <li><b>OFDM numbers</b>: Wi-Fi 4/5 use 64 sub-carriers per 20 MHz (312.5 kHz apart). Wi-Fi 6/7 use 256 (78.125 kHz apart) with longer symbols (12.8 µs) and guard intervals of 0.8/1.6/3.2 µs to swallow echoes.</li>
          <li><b>CSMA/CA</b>: wait DIFS/AIFS, then a random backoff of 0…CW slots (9 µs each). CW doubles after each failure. ACKs come after a short SIFS (16 µs). RTS/CTS helps with "hidden" stations that can’t hear each other.</li>
          <li><b>MIMO</b>: N spatial streams need at least N antennas on both sides. Channel sounding (NDP frames) lets the router compute a beamforming steering matrix.</li>
          <li><b>Security</b>: WPA3-Personal uses <b>SAE</b> (Dragonfly), a password-authenticated key exchange that resists offline guessing, then the 4-way handshake derives per-session keys. Protected Management Frames stop fake disconnects.</li>
          <li><b>Power saving</b>: Target Wake Time lets IoT gadgets sleep and wake on a schedule. BSS colouring helps ignore neighbour networks on the same channel.</li>
        </ul>`)}

      ${H.fact('Your router shouts its name, a <b>beacon</b>, about <b>10 times every second</b>, all day and all night, even when nobody is connected. That’s why your phone’s Wi-Fi list fills up almost instantly! 📣')}
    `,

    sketches: {
      wave(d) {
        d.router(70, 196, 1.1, {});
        d.line(70, 184, 70, 70, { stroke: 'dark', sw: 5, rough: 0.3 });
        d.text(42, 92, '⇅', { size: 26, color: 'orange' });
        d.text(40, 132, 'electrons\nslosh', { size: 13 });
        [40, 80, 120, 160, 200].forEach(r => d.path(`M${(70 + r * 0.7).toFixed(1)} ${(112 - r * 0.7).toFixed(1)} A ${r} ${r} 0 0 1 ${(70 + r * 0.7).toFixed(1)} ${(112 + r * 0.7).toFixed(1)}`, { stroke: 'teal', sw: 3, rough: 0.5, cls: 'blink' }));
        d.emoji(500, 112, '📱', 52);
        d.text(500, 160, 'feels the wiggles', { size: 14 });
        d.arrow(300, 214, 372, 214, { both: true, color: 'pink' });
        d.text(336, 196, '≈ 12.5 cm', { size: 14, color: 'pink' });
        d.text(170, 230, '2.4 GHz = 2.4 billion wiggles/s', { size: 15 });
      },
      mod(d) {
        const row = (y, label, col, ys, bits) => {
          d.text(12, y, label, { size: 16, anchor: 'start', bold: true, color: col });
          let p = '';
          ys.forEach((v, i) => { const x = 140 + (i / (ys.length - 1)) * 400; p += (i ? ' L' : 'M') + x.toFixed(1) + ' ' + (y - v).toFixed(1); });
          d.path(p, { stroke: col, sw: 2.6, rough: 0.2 });
          for (let k = 1; k < 4; k++) d.line(140 + k * 100, y - 32, 140 + k * 100, y + 32, { stroke: 'grey', sw: 1, dash: [3, 5], rough: 0 });
          bits.forEach((b, k) => d.text(190 + k * 100, y + 42, b, { size: 15, font: 'mono', bold: true, color: col }));
        };
        const N = 320, seg = i => Math.min(3, ((i / N) * 4) | 0);
        const amp = [], ph = [], fr = [];
        let phase = 0;
        for (let i = 0; i <= N; i++) {
          const u = i / N, s = seg(i);
          amp.push([9, 26, 9, 26][s] * Math.sin(u * Math.PI * 2 * 12));
          ph.push(24 * Math.sin(u * Math.PI * 2 * 12 + [0, Math.PI, 0, Math.PI][s]));
          phase += (Math.PI * 2 * [9, 17, 9, 17][s]) / N;
          fr.push(24 * Math.sin(phase));
        }
        row(40, 'height', 'orange', amp, ['0', '1', '0', '1']);
        row(135, 'timing', 'pink', ph, ['0', '1', '0', '1']);
        row(230, 'pitch', 'purple', fr, ['0', '1', '0', '1']);
      },
      ofdm(d) {
        d.text(280, 20, 'one channel = many mini-channels', { size: 16 });
        for (let i = 0; i < 26; i++) {
          const x = 40 + i * 18.5, h = 56 + ((i * 37) % 50), bad = i >= 11 && i <= 13;
          const grp = i < 9 ? 'pink' : i < 18 ? 'purple' : 'orange';
          d.rect(x, 172 - h, 13, h, { fill: bad ? 'red' : grp, style: 'solid', rough: 0.5 });
        }
        d.emoji(272, 50, '⚡', 26);
        d.text(296, 50, 'microwave spoils a few', { size: 14, color: 'red', anchor: 'start' });
        d.text(114, 194, '📱 phone', { size: 15, color: 'pink' });
        d.text(280, 194, '💻 laptop', { size: 15, color: 'purple' });
        d.text(440, 194, '📺 TV', { size: 15, color: 'orange' });
        d.text(280, 226, 'Wi-Fi 6: different devices share one moment', { size: 15 });
      }
    },

    init(root) {
      const $ = q => root.querySelector(q);
      const sel = $('#wfQ'), dist = $('#wfD'), dOut = $('#wfDo'), cv = $('#wfCv'), out = $('#wfOut'), go = $('#wfGo');
      if (!cv) return;
      const ctx = cv.getContext('2d');
      const draw = () => {
        const bits = +sel.value, [n, name, speed] = QAM[bits], m = +dist.value, snr = snrAt(m);
        dOut.textContent = m + ' m';
        ctx.clearRect(0, 0, cv.width, cv.height);
        const err = dartboard(ctx, 10, 10, cv.width - 20, n, sigmaFor(n, snr), 240, getComputedStyle(cv).color || '#26243a');
        const best = bestBits(snr), [, bName, bSpeed] = QAM[best];
        const bar = Math.max(4, Math.min(100, ((snr - 5) / 40) * 100));
        out.innerHTML = `<p><b>Signal quality</b> at ${m} m: <span class="meter" style="display:inline-flex;width:140px;height:18px;vertical-align:middle"><i style="width:${bar}%;background:${bar > 60 ? 'var(--mint)' : bar > 30 ? 'var(--yellow)' : 'var(--red)'}"></i></span></p>
          <p>🎯 <b>${name}</b>: ${bits} bits per symbol (${speed})<br>${err < 0.01 ? '✅ Almost every dart hits the right dot!' : `❌ <b>${Math.round(err * 100)}%</b> of darts landed on the wrong dot.`}</p>
          <p class="muted">At ${m} m, Wi-Fi would pick <b>${bName}</b> (${best} bits, ${bSpeed}). ${best > bits ? 'You could use a bigger dartboard here!' : best < bits ? 'Your board is too crowded for this distance.' : 'That’s exactly your choice. 👍'}</p>`;
      };
      sel.addEventListener('change', draw);
      dist.addEventListener('input', draw);
      go.addEventListener('click', draw);
      draw();
    },

    scene: {
      ground: [22, 12], cam: [0, 6, 12.5], look: [0, 1, 0], dur: 12,
      build(st) {
        const W = {};
        W.router = st.add(K.router({ at: [-5.6, 0, 0], label: '📶 Router', ry: 0.25 }));
        W.phone = st.add(K.phone({ at: [2.4, 0, 2], label: '📱 Phone', ry: -0.4, screen: '📶' }));
        W.lap = st.add(K.laptop({ at: [4.8, 0, -1.2], label: '💻 Laptop', ry: -0.7 }));
        W.tv = st.add(K.tv({ at: [0.4, 0, -3.8], label: '📺 TV', scale: 0.8 }));
        W.ant = new T.Vector3(-5.6, 0.95, 0);
        W.to = dev => K.curve(W.ant, [dev.position.x, 0.75, dev.position.z], { arc: 1.1 });
        W.waves = st.add(K.at(K.waves({ color: C.teal, max: 6.5, speed: 0.38 }), -5.6, 0.35, 0));

        // a magnified antenna with electrons inside (step 1)
        W.zoom = new T.Group();
        W.zoom.add(K.at(K.cyl(0.2, 0.2, 2.6, 0xdff3ff, { opacity: 0.35, seg: 20, finish: 'glass' }), 0, 1.3, 0));
        W.zoom.add(K.at(K.cyl(0.24, 0.24, 0.12, C.dark, { seg: 20 }), 0, 0.06, 0));
        W.electrons = [];
        for (let i = 0; i < 7; i++) { const e = K.at(K.sphere(0.1, C.yellow, { seg: 12 }), 0, 0.45 + i * 0.28, 0); W.electrons.push(e); W.zoom.add(e); }
        const rip = K.waves({ color: C.teal, max: 3.6, speed: 0.55, n: 4 }); rip.rotation.x = Math.PI / 2; rip.position.y = 1.3;
        W.zoom.add(rip);
        K.tag(W.zoom, '🔍 inside the antenna', 2.95, { size: 0.32, color: C.teal });
        W.zoom.position.set(-3.4, 0, 1.2); W.zoom.visible = false;
        st.add(W.zoom);

        // microwave oven (step 4)
        W.mw = new T.Group();
        W.mw.add(K.box(1.1, 0.62, 0.72, C.white, { finish: 'gloss' }));
        W.mw.add(K.at(K.box(0.62, 0.42, 0.02, 0x1b2440, { finish: 'glass', round: false }), -0.15, 0, 0.36));
        W.mw.add(K.at(K.box(0.22, 0.42, 0.02, C.grey, { round: false }), 0.36, 0, 0.36));
        W.mw.position.set(-1.8, 0.31, 2.5);
        K.tag(W.mw, '🍿 Microwave (2.45 GHz)', 0.8, { size: 0.3, color: C.red });
        W.mwWaves = K.at(K.waves({ color: C.red, max: 2.4, speed: 0.9, n: 3 }), 0, 0, 0);
        W.mw.add(W.mwWaves);
        W.mw.visible = false; st.add(W.mw);

        // a nosy neighbour (step 7)
        W.spy = st.add(K.buddy({ at: [-1.2, 0, 3.2], hat: 'spy', color: C.purple, label: '🕵️ Nosy neighbour', s: 0.85 }));
        W.spy.visible = false;

        W.panel = st.add(K.at(K.panel({ title: '📶 Radio', color: C.teal, w: 5.4 }), -0.4, 4.05, -1));
        W.panel.visible = false;
        st.add(K.at(K.tree({ s: 0.9 }), -8.2, 0, -3.4), K.at(K.tree({ s: 0.7 }), 7.6, 0, -3.8), K.at(K.tree({ s: 0.8 }), 7.8, 0, 3.2));
        return W;
      },
      steps: [
        {
          chip: '1 · Antenna', title: 'An antenna wiggles electrons 〰️', cam: [-2.4, 4.6, 11], look: [-1.8, 2, 0.4], dur: 12,
          text: 'Inside the router’s antenna, the Wi-Fi chip pushes <b>electrons</b> (yellow) up and down, <b>billions of times a second</b> (slowed down a lot here!). Wiggling electrons send out <b>ripples</b> of energy that spread in every direction at the speed of light. Those ripples are <b>radio waves</b>. When they reach the phone, they make the electrons in <i>its</i> antenna wiggle in the same rhythm.',
          async run(s, W) {
            s.show(W.zoom, true); s.show(W.panel, true);
            s.set(W.panel.userData, 'title', '〰️ The wave (slowed down a billion times)');
            s.undoLater(() => W.electrons.forEach((e, i) => (e.position.y = 0.45 + i * 0.28)));
            s.undoLater(() => K.relabel(W.phone, '📱 Phone'));
            K.relabel(W.phone, '📱 its antenna wiggles too!');
            let acc = 1;
            s.frame((t, dt) => {
              W.electrons.forEach((e, i) => (e.position.y = 0.45 + i * 0.28 + Math.sin(t * 4.5) * 0.3));
              acc += dt; if (acc < 0.06) return; acc = 0;
              W.panel.userData.paint((c, x, y, w, h, L) => {
                c.strokeStyle = L.soft; c.lineWidth = 2; c.beginPath(); c.moveTo(x, y + h / 2 - 14); c.lineTo(x + w, y + h / 2 - 14); c.stroke();
                trace(c, x, y, w, h - 28, u => Math.sin((u * 5 - t * 0.72) * Math.PI * 2) * 0.95, '#00c2c7', 6);
                c.fillStyle = L.ink; c.font = `700 22px ${L.font}`; c.textAlign = 'center'; c.textBaseline = 'bottom';
                c.fillText('2.4 GHz = 2,400,000,000 wiggles every second', x + w / 2, y + h + 6);
              });
            });
            s.log('⚡ the chip pushes electrons up… and down… and up…');
            await s.sleep(2.5);
            s.log('〰️ moving electrons make ripples: radio waves!');
            await s.sleep(2.5);
            s.log('📱 the ripples make the phone’s electrons wiggle in step', '#2fd6a0');
          }
        },
        {
          chip: '2 · Painting bits', title: 'Painting bits onto the wave 🎨', cam: [-1.6, 4.4, 10], look: [-1.2, 2.2, 0], dur: 14,
          text: 'A steady wave carries no message. So the router <b>changes</b> it: for each tiny chunk of time (a <b>symbol</b>), it picks a <b>height</b> (tall or short) and a <b>timing</b> (normal, or flipped half a wiggle). Here there are 4 combinations, so each symbol carries <b>2 bits</b>. The phone measures each symbol’s height and timing and writes the bits down. Real Wi-Fi uses up to <b>4096 combinations</b> (12 bits per symbol)!',
          async run(s, W) {
            s.show(W.panel, true);
            s.set(W.panel.userData, 'title', '🎨 height + timing = 2 bits per symbol');
            const MAP = { '00': [0.4, 0], '01': [0.4, Math.PI], '10': [1, 0], '11': [1, Math.PI] };
            const syms = [];
            const paint = () => W.panel.userData.paint((c, x, y, w, h, L) => {
              const n = 6, sw = w / n, hh = h - 44;
              c.strokeStyle = L.soft; c.lineWidth = 2; c.beginPath(); c.moveTo(x, y + hh / 2); c.lineTo(x + w, y + hh / 2); c.stroke();
              c.strokeStyle = '#00c2c7'; c.lineWidth = 5; c.lineJoin = 'round'; c.beginPath();
              syms.forEach((b, i) => {
                const [a, ph] = MAP[b];
                for (let j = 0; j <= 48; j++) { const u = j / 48, X = x + i * sw + u * sw, Y = y + hh / 2 - a * Math.sin(u * Math.PI * 4 + ph) * hh * 0.44; if (i || j) c.lineTo(X, Y); else c.moveTo(X, Y); }
              });
              c.stroke();
              c.font = `700 26px ui-monospace, Menlo, monospace`; c.textAlign = 'center'; c.textBaseline = 'top';
              syms.forEach((b, i) => {
                c.fillStyle = b[0] === '1' ? '#ff9f1c' : '#3a86ff'; c.fillText(b, x + (i + 0.5) * sw, y + hh + 8);
                if (i) { c.strokeStyle = L.soft; c.lineWidth = 2; c.setLineDash([5, 6]); c.beginPath(); c.moveTo(x + i * sw, y); c.lineTo(x + i * sw, y + hh); c.stroke(); c.setLineDash([]); }
              });
            });
            const curve = W.to(W.phone);
            await s.loop(async () => {
              const b = ['00', '01', '10', '11'][(Math.random() * 4) | 0];
              syms.push(b); if (syms.length > 6) syms.shift();
              paint();
              const [a, ph] = MAP[b];
              s.log(`🎨 bits ${b} → ${a > 0.5 ? 'tall' : 'short'} wave, ${ph ? 'flipped timing' : 'normal timing'}`);
              await s.send({ color: C.teal, label: b, size: 0.28, labelSize: 0.3 }, [curve], { speed: 4.5, lift: 0.1 });
            }, 0.15);
          }
        },
        {
          chip: '3 · Dartboard', title: 'Close = big dartboard, far = small dartboard 🎯', cam: [1, 5.2, 11.5], look: [1, 1.8, 0], dur: 16,
          text: 'Each dot on the dartboard is one pattern of bits. Every symbol the phone receives lands like a dart 🎯, and noise makes the darts wobble. <b>Close</b> to the router, the darts are steady, so Wi-Fi uses a <b>big board</b> (1024 dots = 10 bits per symbol, super fast). As the phone <b>walks away</b>, the signal gets weaker and the darts wobble more, so Wi-Fi switches to <b>smaller boards</b> with fewer bits per symbol. That’s why Wi-Fi slows down far from the router!',
          async run(s, W) {
            s.show(W.panel, true);
            const p0 = W.phone.position.clone();
            s.undoLater(() => { W.phone.position.copy(p0); K.relabel(W.phone, '📱 Phone'); });
            let acc = 1, lastBits = 0;
            s.frame((t, dt) => {
              acc += dt; if (acc < 0.12) return; acc = 0;
              const m = Math.max(1, (W.phone.position.distanceTo(W.router.position) - 1.5) * 3);
              const snr = snrAt(m), bits = bestBits(snr), [n, name, speed] = QAM[bits];
              W.panel.userData.title = `🎯 ${name}: ${bits} bits per symbol`;
              W.panel.userData.paint((c, x, y, w, h, L) => {
                dartboard(c, x, y, h, n, sigmaFor(n, snr), 70, L.ink);
                const tx = x + h + 30;
                c.fillStyle = L.ink; c.font = `700 26px ${L.font}`; c.textAlign = 'left'; c.textBaseline = 'top';
                c.fillText(`📏 ${Math.round(m)} m away`, tx, y + 4);
                c.fillText('📶 signal:', tx, y + 52);
                const q = Math.max(0.05, Math.min(1, (snr - 5) / 40));
                c.fillStyle = L.soft; c.fillRect(tx, y + 92, w - h - 40, 22);
                c.fillStyle = q > 0.6 ? '#2fd6a0' : q > 0.3 ? '#ffd23f' : '#ff4757'; c.fillRect(tx, y + 92, (w - h - 40) * q, 22);
                c.fillStyle = L.ink; c.fillText(`🚀 ${speed}`, tx, y + 134);
                c.font = `400 20px ${L.font}`; c.fillText(bits >= 8 ? 'clean signal → big board' : bits >= 6 ? 'getting noisy…' : 'noisy → small, sturdy board', tx, y + 178);
              });
              if (bits !== lastBits) {
                K.relabel(W.phone, `📱 ${name} · ${speed}`);
                if (lastBits) s.log(bits < lastBits ? `📉 too wobbly → switch to ${name} (${bits} bits per symbol)` : `📈 cleaner → back up to ${name}`, bits < lastBits ? '#ff9fb8' : '#2fd6a0');
                lastBits = bits;
              }
            });
            await s.loop(async () => {
              await s.move(W.phone, [-3.4, 0, 1.8], 1.2);
              await s.sleep(1.2);
              await s.move(W.phone, [8.4, 0, 2.2], 6.5, { ease: K.E.lin });
              await s.sleep(1.2);
            }, 0.1);
          }
        },
        {
          chip: '4 · Mini-channels', title: 'Hundreds of mini-channels, shared at once 🎹', cam: [-0.6, 5, 11], look: [0, 1.8, 0], dur: 16,
          text: 'Wi-Fi splits its channel into hundreds of narrow <b>mini-channels</b> (the bars) and sends a slow stream on each at the same time (<b>OFDM</b>). When the microwave 🍿 spoils a few of them, the rest get through and error-correction fills the gaps. Then watch <b>Wi-Fi 6 (OFDMA)</b>: the router gives different groups of bars to the phone, laptop and TV, so all three get data <b>in the same moment</b>, like a bus instead of a taxi 🚌.',
          async run(s, W) {
            s.show(W.panel, true); s.show(W.mw, true);
            let mode = 0, acc = 1;
            const groups = ['#ff5d8f', '#8f5cff', '#ff9f1c'];
            s.frame((t, dt) => {
              acc += dt; if (acc < 0.08) return; acc = 0;
              W.panel.userData.title = mode ? '🚌 Wi-Fi 6: bars shared by 3 devices' : '🎹 One channel = many mini-channels';
              W.panel.userData.paint((c, x, y, w, h, L) => {
                const n = 32, bw = w / n;
                for (let i = 0; i < n; i++) {
                  const v = 0.45 + 0.4 * Math.abs(Math.sin(i * 1.7 + t * 3.1 + Math.sin(i + t)));
                  const hit = !mode && i >= 13 && i <= 16 && Math.sin(t * 2.2) > -0.2;
                  c.fillStyle = hit ? '#ff4757' : mode ? groups[Math.min(2, (i / (n / 3)) | 0)] : '#00c2c7';
                  c.fillRect(x + i * bw + 2, y + (h - 34) * (1 - v), bw - 4, (h - 34) * v);
                  if (hit) { c.fillStyle = '#fff'; c.font = `700 18px ${L.font}`; c.textAlign = 'center'; c.fillText('✖', x + (i + 0.5) * bw, y + (h - 34) - 12); }
                }
                c.fillStyle = L.ink; c.font = `700 20px ${L.font}`; c.textAlign = 'center'; c.textBaseline = 'bottom';
                c.fillText(mode ? '📱 phone · 💻 laptop · 📺 TV, all at once' : 'microwave spoils a few bars → the rest still get through', x + w / 2, y + h + 6);
              });
            });
            const devs = [W.phone, W.lap, W.tv], curves = devs.map(d => W.to(d)), cols = [C.pink, C.purple, C.orange];
            await s.loop(async () => {
              mode = 0; s.show(W.mwWaves, true);
              s.log('🎹 one device gets all the mini-channels');
              s.log('🍿 microwave spoils a few → error-correction repairs it', '#ff9fb8');
              for (let k = 0; k < 3 && s.alive; k++) await s.send({ color: C.teal, label: '📦' }, [curves[0]], { speed: 5, lift: 0.1 });
              mode = 1; W.mwWaves.visible = false;
              s.log('🚌 Wi-Fi 6: three devices share one moment', '#2fd6a0');
              for (let k = 0; k < 3 && s.alive; k++) await Promise.all(devs.map((d, i) => s.send({ color: cols[i], label: ['📱', '💻', '📺'][i] }, [curves[i]], { speed: 5, lift: 0.1 })));
            }, 0.4);
          }
        },
        {
          chip: '5 · Taking turns', title: 'Listen, wait a random moment, then talk 🗣️', cam: [-0.6, 5.2, 9.6], look: [-0.4, 0.8, -0.6], dur: 16,
          text: 'All devices share the same air, so they take turns. Each one <b>listens</b> 👂, and if it’s quiet, counts down from a <b>random number</b> 🎲. Whoever reaches zero first talks 📡, and everyone else hears the air is busy and pauses 🤫. The router answers <b>“ACK, got it!”</b> ✅. Sometimes two reach zero together: their packets <b>crash</b> 💥, no ACK comes back, and both try again with a bigger random wait.',
          async run(s, W) {
            const devs = [W.phone, W.lap, W.tv], curves = devs.map(d => W.to(d)), cols = [C.pink, C.purple, C.orange];
            const tags = devs.map(d => s.label('👂', [d.position.x, 2.05, d.position.z], { size: 0.32, color: C.teal }));
            let round = 0;
            await s.loop(async () => {
              round++;
              const cnt = devs.map(() => 2 + ((Math.random() * 6) | 0));
              if (round % 3 === 0) { const m = Math.min(...cnt); cnt[0] = m; cnt[1] = m; }
              tags.forEach((l, i) => l.userData.set(`👂 🎲 ${cnt[i]}`, { color: C.teal }));
              s.log('👂 quiet air → everyone picks a random countdown');
              await s.sleep(0.8);
              while (s.alive && Math.min(...cnt) > 0) {
                cnt.forEach((v, i) => (cnt[i] = v - 1));
                tags.forEach((l, i) => l.userData.set(cnt[i] > 0 ? `⏳ ${cnt[i]}` : '📡 my turn!', { color: cnt[i] > 0 ? C.steel : cols[i] }));
                await s.sleep(0.45);
              }
              if (!s.alive) return;
              const win = cnt.map((v, i) => (v === 0 ? i : -1)).filter(i => i >= 0);
              tags.forEach((l, i) => { if (!win.includes(i)) l.userData.set('🤫 busy, pause', { color: C.steel }); });
              if (win.length === 1) {
                const w = win[0];
                await s.send({ color: cols[w], label: '📦 data' }, [[curves[w], true]], { speed: 4.5, lift: 0.1 });
                s.log(`📡 ${['phone', 'laptop', 'TV'][w]} talked, everyone else waited`);
                await s.send({ color: C.mint, label: '✅ ACK', size: 0.26 }, [curves[w]], { speed: 6, lift: 0.1 });
                tags[w].userData.set('✅ got ACK', { color: C.mint });
              } else {
                const ps = win.map(i => s.packet({ color: cols[i], label: '📦' }));
                await Promise.all(win.map((i, k) => s.tween(1.0, p => { curves[i].getPointAt(1 - p * 0.75, ps[k].position); ps[k].position.y += 0.1; }, K.E.lin)));
                if (!s.alive) return;
                const boom = s.label('💥 crash!', [-3.2, 2.4, 0.2], { size: 0.5, color: C.red });
                s.pop(boom);
                await Promise.all(ps.map(p => s.drop(p)));
                ps.forEach(p => s.remove(p));
                win.forEach(i => tags[i].userData.set('😵 no ACK → wait longer', { color: C.red }));
                s.log('💥 two talked at once → no ACK → both retry with a bigger random wait', '#ff9fb8');
                await s.sleep(0.6); s.remove(boom);
              }
              await s.sleep(1.2);
            }, 0.3);
          }
        },
        {
          chip: '6 · Beams', title: 'Many antennas: aiming the signal 🔦', cam: [-1, 5.4, 9.6], look: [-0.5, 0.8, 0.3], dur: 15,
          text: 'Instead of spraying the signal everywhere, a router with several antennas can time each antenna’s wave so they <b>add up strongest right at your phone</b>. This is <b>beamforming</b>, like a choir aiming its voice. The phone keeps reporting what it hears, so the beam follows it as it moves. Several antennas can also send <b>two different streams at once</b> (MIMO), for double the speed!',
          async run(s, W) {
            const p0 = W.phone.position.clone();
            s.undoLater(() => { W.phone.position.copy(p0); K.relabel(W.phone, '📱 Phone'); });
            s.show(W.waves, false);
            const geo = new T.ConeGeometry(0.9, 1, 28, 1, true); geo.translate(0, -0.5, 0);
            const beam = s.add(new T.Mesh(geo, K.mat(C.teal, { fresh: true, basic: true, opacity: 0.22, side: T.DoubleSide })));
            beam.raycast = () => {};
            const dir = new T.Vector3(), down = new T.Vector3(0, -1, 0);
            s.frame(t => {
              W.phone.position.set(1.5 + Math.cos(t * 0.35) * 2.6, 0, 0.4 + Math.sin(t * 0.35) * 2.6);
              const target = W.phone.position.clone(); target.y = 0.55;
              dir.copy(target).sub(W.ant);
              const len = dir.length(); dir.normalize();
              beam.position.copy(W.ant); beam.quaternion.setFromUnitVectors(down, dir); beam.scale.set(1, len, 1);
            });
            K.relabel(W.phone, '📱 strong signal 💪');
            s.log('🔦 antennas timed so the waves add up at the phone');
            let k = 0;
            await s.loop(async () => {
              const tgt = [W.phone.position.x, 0.75, W.phone.position.z];
              const c1 = K.curve(W.ant, tgt, { arc: 0.7 }), c2 = K.curve(W.ant.clone().add(new T.Vector3(0, 0, -0.4)), tgt, { arc: 1.4 });
              if (k++ % 3 === 0) s.log('🔀 two antennas → two streams at once (MIMO)', '#2fd6a0');
              await Promise.all([
                s.send({ color: C.teal, label: '1', size: 0.26 }, [c1], { speed: 5, lift: 0 }),
                s.send({ color: C.orange, label: '2', size: 0.26 }, [c2], { speed: 5.6, lift: 0 })
              ]);
            }, 0.15);
          }
        },
        {
          chip: '7 · Joining', title: 'Joining safely: beacon, handshake, lock 🔐', cam: [-1.6, 4.8, 9.2], look: [-1.6, 1, 0.6], dur: 18,
          text: 'The router shouts its name, a <b>beacon</b> 📣, about 10 times a second. Your phone says hello 👋, and then with <b>WPA3</b> both sides do a <b>secret handshake</b> 🤝 that proves they know the password <b>without sending it</b>. From it they make fresh keys just for this visit 🔑. After that, every packet is <b>locked</b> 🔒. The nosy neighbour can catch the radio waves, but only sees gibberish.',
          async run(s, W) {
            s.show(W.spy, true);
            const bcn = s.label('📣 “SunnyIsland” · WPA3', [-5.6, 2.3, 0], { size: 0.34, color: C.teal });
            s.pulse(bcn, 0.08, 9);
            const curve = W.to(W.phone);
            await s.loop(async () => {
              K.relabel(W.spy, '🕵️ Nosy neighbour');
              await s.send({ color: C.sky, label: '👋 can I join?', size: 0.26 }, [[curve, true]], { speed: 4.5, lift: 0.1 });
              s.log('👋 phone → router: hello! I support WPA3');
              await s.send({ color: C.orange, label: '🤝 1', size: 0.26 }, [curve], { speed: 5, lift: 0.1 });
              await s.send({ color: C.orange, label: '🤝 2', size: 0.26 }, [[curve, true]], { speed: 5, lift: 0.1 });
              s.log('🤝 both prove they know the password, without ever sending it', '#ffd84f');
              await s.send({ color: C.yellow, label: '🔑 3', size: 0.26 }, [curve], { speed: 5, lift: 0.1 });
              await s.send({ color: C.yellow, label: '🔑 4', size: 0.26 }, [[curve, true]], { speed: 5, lift: 0.1 });
              s.log('🔑 fresh secret keys, made just for this phone', '#2fd6a0');
              if (!s.alive) return;
              K.relabel(W.spy, '🕵️ sees only: x7#q9!…');
              for (let i = 0; i < 3 && s.alive; i++) await s.send({ color: C.purple, label: '🔒 data', lock: true }, [i % 2 ? [curve, true] : curve], { speed: 5, lift: 0.1 });
              s.log('🔒 every packet is encrypted, so neighbours only see gibberish');
              await s.sleep(1.2);
            }, 0.4);
          }
        }
      ]
    },

    quiz: [
      { q: 'How does Wi-Fi put bits onto a radio wave?', o: ['By changing the wave’s height and timing in tiny chunks', 'By making it louder', 'By painting it a different colour', 'By sending tiny packets of air'], a: 0, why: 'Each symbol picks a height and a timing. Every combination stands for a pattern of bits.' },
      { q: 'Why does Wi-Fi get slower as you walk away from the router?', o: ['The router gets tired', 'The signal gets weaker and noisier, so it switches to smaller, sturdier patterns', 'Radio waves slow down with distance', 'The phone saves battery'], a: 1, why: 'Far away the "darts" wobble more, so Wi-Fi uses fewer dots, which means fewer bits per symbol.' },
      { q: 'What does a Wi-Fi device do just before it sends?', o: ['Shouts as loud as it can', 'Listens to check the air is quiet, then waits a random moment', 'Asks the internet for permission', 'Nothing, it just sends'], a: 1, why: 'Listen before talk plus a random countdown keeps devices from crashing into each other (CSMA/CA).' },
      { q: 'What is beamforming?', o: ['A laser inside the router', 'Timing several antennas so their waves add up strongest at your device', 'A type of cable', 'Turning Wi-Fi off at night'], a: 1, why: 'By carefully timing each antenna, the waves combine into a stronger signal aimed at you.' }
    ]
  });
})();
