(function () {
  'use strict';
  const NET = window.NET, K = NET.K, C = K.C || {};
  const T = window.THREE;

  const EARTH = [-6.4, 1.8, 0.4], MOON = [-4.0, 3.3, -1.8], MARS = [5.6, 1.6, 0.4], ORB_R = 1.9;
  const ROVER = [MARS[0] + 0.98, MARS[1] + 0.25, MARS[2]];
  const ALICE = [-5.2, 0, 0.6], BOB = [5.2, 0, 0.6];
  const LAMP = [-2.4, 3.4, 0.4], DESK = [-2.4, 0, 0.6], NEIGH = [4.2, 0, 0.6];
  const SAT_Y = 3.8, PHONE = [0.4, 0, 1.2], GS = [7.2, 0, -2.6], TOWER = [-7.6, 0, -3.2];
  const LIGHT_KMS = 299792.458;
  const SPACE = [
    ['🛰️ Low-orbit satellite (550 km up)', 550],
    ['📡 Geostationary satellite', 35786],
    ['🌕 the Moon', 384400],
    ['☀️ the Sun', 149.6e6],
    ['🔴 Mars (closest)', 54.6e6],
    ['🔴 Mars (average)', 225e6],
    ['🔴 Mars (farthest)', 401e6],
    ['🪐 Jupiter (closest)', 588e6],
    ['🚀 Voyager 1 (about one light-day away)', 25.9e9]
  ];
  const fmtT = sec => sec < 1 ? `${(sec * 1000).toFixed(sec < 0.01 ? 1 : 0)} ms` : sec < 90 ? `${sec.toFixed(sec < 10 ? 2 : 0)} s` : sec < 5400 ? `${(sec / 60).toFixed(1)} min` : `${(sec / 3600).toFixed(1)} hours`;
  const waitFor = sec => sec < 0.05 ? 'blink 👁️ (a blink takes ~100 ms!)' : sec < 3 ? 'take one breath 😮‍💨' : sec < 1200 ? 'make a sandwich 🥪' : sec < 7200 ? 'watch a whole movie 🎬' : 'sleep a whole night 😴 — and then some';

  // realistic planet surfaces (used in the realistic 3D look)
  function planet(kind, r) {
    const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 512;
    const g = cv.getContext('2d');
    let seed = { earth: 11, mars: 29, moon: 47 }[kind];
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const blob = (x, y, rad, col, n = 14) => { g.fillStyle = col; for (let i = 0; i < n; i++) { g.beginPath(); g.arc(x + (rnd() - 0.5) * rad * 1.6, y + (rnd() - 0.5) * rad, rad * (0.35 + rnd() * 0.5), 0, 7); g.fill(); } };
    if (kind === 'earth') {
      const sea = g.createLinearGradient(0, 0, 0, 512); sea.addColorStop(0, '#1d4f8f'); sea.addColorStop(0.5, '#2a6fb8'); sea.addColorStop(1, '#1d4f8f');
      g.fillStyle = sea; g.fillRect(0, 0, 1024, 512);
      [[190, 150, 90], [250, 330, 70], [520, 160, 80], [560, 300, 75], [760, 170, 110], [850, 360, 55], [420, 120, 40]].forEach(([x, y, rad]) => { blob(x, y, rad, '#4e8f45', 18); blob(x + 10, y + 8, rad * 0.55, '#9b8a55', 8); });
      g.fillStyle = '#f4f7fb'; g.fillRect(0, 0, 1024, 26); g.fillRect(0, 486, 1024, 26);
      g.globalAlpha = 0.45; g.strokeStyle = '#ffffff'; g.lineCap = 'round';
      for (let i = 0; i < 40; i++) { g.lineWidth = 4 + rnd() * 10; const x = rnd() * 1024, y = 40 + rnd() * 430; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 40, y - 12 + rnd() * 24, x + 80 + rnd() * 60, y + (rnd() - 0.5) * 20); g.stroke(); }
      g.globalAlpha = 1;
    } else if (kind === 'mars') {
      g.fillStyle = '#b0522d'; g.fillRect(0, 0, 1024, 512);
      for (let i = 0; i < 26; i++) blob(rnd() * 1024, 60 + rnd() * 390, 30 + rnd() * 60, rnd() < 0.5 ? 'rgba(110,45,25,0.55)' : 'rgba(215,125,80,0.45)', 10);
      g.fillStyle = '#f3ece6'; g.fillRect(0, 0, 1024, 16);
    } else {
      g.fillStyle = '#a9a9ad'; g.fillRect(0, 0, 1024, 512);
      for (let i = 0; i < 70; i++) { const x = rnd() * 1024, y = rnd() * 512, rad = 4 + rnd() * 26; g.fillStyle = 'rgba(80,80,88,0.35)'; g.beginPath(); g.arc(x, y, rad, 0, 7); g.fill(); g.strokeStyle = 'rgba(230,230,235,0.35)'; g.lineWidth = 2; g.stroke(); }
    }
    const t = K.ctex(cv); t.anisotropy = 4;
    const m = new T.Mesh(new T.SphereGeometry(r, 48, 32), new T.MeshStandardMaterial({ map: t, roughness: kind === 'earth' ? 0.6 : 0.95, metalness: 0, envMapIntensity: K.envI }));
    m.castShadow = m.receiveShadow = true;
    return m;
  }

  function only(s, W, list) { ['space', 'qkd', 'lifi', 'g6', 'sat', 'you'].forEach(k => s.show(W[k], list.includes(k))); }

  NET.chapter({
    id: 'future', title: 'The Future Internet', short: 'Future', emoji: '🚀', color: 'blue', level: 'Big Picture', mins: 12,
    blurb: 'Internet on Mars, messages that wait for a path, quantum keys that catch spies, Wi-Fi made of light, 6G and phones that talk straight to satellites.',
    eli5: 'Imagine sending a letter to a friend on <b>Mars</b> 🔴. It takes so long that you can’t have a normal chat, so the mail truck 🚚 <b>waits</b> at each stop until the road is open. Back on Earth, scientists are building <b>spy-proof secret codes</b> 🔐 made of light, <b>lamps that send Wi-Fi</b> 💡, and phones that can text <b>straight to space</b> 🛰️!',

    body: H => `
      ${H.scene('Tomorrow’s Internet', 'Some of this works today, some is still in the lab. Each step says which.')}

      ${H.section('🔭', 'What’s coming next?', 'A few big ideas people are working on right now.', H.cards([
        ['🪐', 'Interplanetary Internet', 'Space networks that <b>store</b> messages and pass them on when a path opens. Already used on the Space Station and some space missions.', 'red'],
        ['🔐', 'Quantum-safe security', 'New maths (“post-quantum” cryptography) is already arriving in browsers, and <b>quantum key</b> links are being tested.', 'purple'],
        ['💡', 'Li-Fi', 'Data sent with flickering <b>light</b>. There’s an official Wi-Fi-style standard for it (IEEE 802.11bb).', 'yellow'],
        ['📶', '6G', 'Being researched for around <b>2030</b>: faster, smarter, and networks that can “sense” the world like radar.', 'blue'],
        ['🛰️', 'Satellite-to-phone', 'Normal phones texting <b>straight to satellites</b> where there are no towers. Early versions exist already.', 'sky'],
        ['🌍', 'Connecting everyone', 'Around <b>a third of people</b> still aren’t online. Cheaper links and satellites could change that.', 'mint']
      ]))}

      ${H.section('📮', 'Store, carry, forward', '', H.story('How space mail works (DTN)', 'relay', '0 0 560 260', `
        <p>On Earth, if a path breaks, your packet is usually <b>dropped</b> and resent.</p>
        <p>In space, paths break <b>all the time</b> — planets spin, orbiters go behind them. So <b>Delay-Tolerant Networking</b> (DTN) keeps a <b>bundle</b> safely <b>stored</b> 💾 at each hop until the next path appears.</p>
        <p>Mars rovers do this every day: they send data up to an <b>orbiter</b> 🛰️, which carries it until it can see Earth.</p>`))}

      ${H.section('📡', 'Ping to space!', 'Even light needs time. How long would a message take?', H.widget('📡 Space ping calculator', `
        <label>Send a message to: <select id="spWhere" aria-label="destination">${SPACE.map(([n], i) => `<option value="${i}"${i === 4 ? ' selected' : ''}>${n}</option>`).join('')}</select></label>
        <div class="kv" id="spOut"></div>
        <div class="decide"><div class="ans" id="spFun"></div></div>`, 'try it'))}

      ${H.vs('Today vs tomorrow', { t: '📶 Today', c: 'sky', d: 'Fast fibre, 5G and Wi-Fi 7 in many cities. Lots of places still slow or offline. Security relies on maths that big future quantum computers might break.' }, { t: '🚀 Tomorrow', c: 'purple', d: 'Satellites and new radios reach remote places, quantum-safe security everywhere, networks that tune themselves, and maybe a web that spans planets.' })}

      ${H.tips('Skills for the future Internet 🧑‍🚀', [
        'Learn the <b>basics</b> you just learned — packets, addresses, layers. They don’t change much!',
        'Try <b>coding</b>: tiny programs that send messages, or a Raspberry Pi weather station 🌦️.',
        'Stay <b>curious about security</b> — every new invention needs people to protect it.',
        'Think about <b>who is left out</b> and how to connect them 🌍.',
        'Remember: today’s “future tech” was invented by people who were once kids learning this stuff!'
      ])}

      ${H.nerd('the real names', `
        <ul>
          <li><b>Delay-Tolerant Networking</b> uses the <b>Bundle Protocol</b> (version 7 is RFC 9171). Bundles are stored at each node until a contact opens — called “store-carry-forward”.</li>
          <li><b>Quantum Key Distribution</b>: the BB84 scheme (1984) sends single photons in random polarisations. Measuring a photon changes it, so an eavesdropper raises the error rate and gets caught.</li>
          <li><b>Post-quantum cryptography</b>: NIST published new standards in 2024 (like ML-KEM). Many browsers already mix it into their TLS key exchange.</li>
          <li><b>Li-Fi</b> became an official IEEE 802.11 amendment in 2023 (<b>802.11bb</b>), often using invisible infrared light.</li>
          <li><b>6G</b> is being planned under the ITU’s “IMT-2030” vision; satellite-to-phone links are part of 3GPP’s “non-terrestrial networks” (NTN) work.</li>
        </ul>`)}

      ${H.fact('Voyager 1, launched in 1977, is now so far away that its messages take about a <b>whole day</b> to reach Earth — and its radio is about as powerful as a <b>fridge light bulb</b> 💡. Giant dishes on Earth still hear it!')}
    `,

    init(root) {
      const $ = id => root.querySelector('#' + id);
      const upd = () => {
        const [n, km] = SPACE[+$('spWhere').value];
        const one = km / LIGHT_KMS;
        $('spOut').innerHTML = `
          <div><small>📏 distance</small><b>${km >= 1e6 ? (km / 1e6).toLocaleString('en', { maximumFractionDigits: 1 }) + ' million km' : km.toLocaleString('en') + ' km'}</b></div>
          <div><small>➡️ one way (light speed)</small><b>${fmtT(one)}</b></div>
          <div><small>🔁 ping (there & back)</small><b>${fmtT(one * 2)}</b></div>`;
        $('spFun').innerHTML = `While you wait for a reply from <b>${n.replace(/\s*\(.*\)/, '')}</b>, you could <b>${waitFor(one * 2)}</b>.`;
      };
      $('spWhere').addEventListener('change', upd); upd();
    },

    sketches: {
      relay(d) {
        d.circle(70, 150, 100, { fill: 'sky', style: 'solid' }); d.emoji(70, 150, '🌍', 50); d.text(70, 222, 'Earth', { size: 16, bold: true });
        d.circle(470, 160, 86, { fill: 'red', style: 'solid' }); d.emoji(470, 160, '🔴', 30); d.text(470, 225, 'Mars', { size: 16, bold: true });
        d.ellipse(470, 160, 190, 120, { stroke: 'grey', dash: [5, 6], sw: 1.4 });
        d.emoji(375, 120, '🛰️', 30); d.emoji(545, 158, '🤖', 26);
        d.arrow(120, 130, 355, 115, { color: 'blue', bend: -30, label: '1 send bundle' });
        d.text(375, 80, '💾 store…', { size: 15, color: 'purple', bold: true });
        d.arrow(392, 100, 540, 128, { color: 'mint', bend: -40, label: '2 carry → forward', dash: [6, 5] });
        d.mover('📦', 'M120 130 Q240 70 360 118 Q450 60 540 140', 4, { size: 20 });
      }
    },

    scene: {
      ground: [20, 12], cam: [0, 9.5, 12.5], look: [0, 1.2, 0], dur: 16,
      build(st) {
        const W = {};
        // --- space ---
        const space = (W.space = new T.Group());
        if (K.real) { W.earth = K.at(planet('earth', 1.4), ...EARTH); W.earth.rotation.set(0.3, -0.8, 0.1); space.add(W.earth); }
        else {
          space.add(K.at(K.sphere(1.4, C.water), ...EARTH));
          [[0.5, 0.6, 0.9], [-0.7, 0.2, 1.0], [0.2, -0.6, 1.1], [-0.3, 0.9, -0.8]].forEach(([x, y, z]) => space.add(K.at(K.sphere(0.5, C.green, { ink: false }), EARTH[0] + x * 0.95, EARTH[1] + y * 0.95, EARTH[2] + z * 0.95)));
        }
        space.add(K.at(K.label('🌍 Earth', { size: 0.4, color: C.blue }), EARTH[0], 3.7, EARTH[2]));
        space.add(K.at(K.real ? planet('moon', 0.38) : K.sphere(0.38, C.grey), ...MOON));
        space.add(K.at(K.label('🌕 Moon', { size: 0.32, color: C.steel }), MOON[0], 4.0, MOON[2]));
        if (K.real) space.add(K.at(planet('mars', 1.0), ...MARS));
        else {
          space.add(K.at(K.sphere(1.0, C.red), ...MARS));
          [[0.4, 0.5, 0.7], [-0.5, -0.3, 0.8], [0.1, -0.7, -0.6]].forEach(([x, y, z]) => space.add(K.at(K.sphere(0.3, C.brown, { ink: false }), MARS[0] + x * 0.9, MARS[1] + y * 0.9, MARS[2] + z * 0.9)));
        }
        space.add(K.at(K.label('🔴 Mars', { size: 0.4, color: C.red }), MARS[0], 3.2, MARS[2]));
        W.rover = K.group(K.box(0.34, 0.16, 0.24, C.white), K.at(K.box(0.06, 0.2, 0.06, C.steel), 0.08, 0.16, 0), K.at(K.sphere(0.06, C.dark, { ink: false }), -0.12, -0.1, 0.12), K.at(K.sphere(0.06, C.dark, { ink: false }), -0.12, -0.1, -0.12), K.at(K.sphere(0.06, C.dark, { ink: false }), 0.12, -0.1, 0.12), K.at(K.sphere(0.06, C.dark, { ink: false }), 0.12, -0.1, -0.12));
        W.rover.position.set(...ROVER); W.rover.rotation.z = -1.2; space.add(W.rover);
        W.roverTag = K.at(K.label('🤖 rover', { size: 0.28, color: C.dark }), ROVER[0] + 0.5, ROVER[1] + 0.55, ROVER[2]); space.add(W.roverTag);
        W.orb = K.satellite({ scale: 0.45 }); W.orb.position.set(MARS[0] - ORB_R, MARS[1] + 0.3, MARS[2]); space.add(W.orb);
        W.orbTag = K.label('🛰️ orbiter', { size: 0.28, color: C.purple }); space.add(W.orbTag);
        W.orbTag.position.set(W.orb.position.x, W.orb.position.y + 0.55, W.orb.position.z);
        W.orbRing = K.ring(ORB_R, C.grey, { w: 0.03, opacity: 0.5 }); W.orbRing.position.set(MARS[0], MARS[1] + 0.3, MARS[2]); space.add(W.orbRing);
        for (let i = 0; i < 40; i++) space.add(K.at(K.sphere(0.05 + Math.random() * 0.04, C.yellow, { basic: true, ink: false }), -9 + Math.random() * 18, 3.6 + Math.random() * 2.6, -5.5 + Math.random() * 3));
        st.add(space);
        // --- quantum key ---
        const qkd = (W.qkd = new T.Group());
        qkd.add(K.buddy({ at: ALICE, color: C.pink, label: '👧 Alice' }));
        qkd.add(K.buddy({ at: BOB, color: C.sky, label: '👦 Bob' }));
        qkd.add(K.cable([ALICE[0] + 0.6, 0.5, ALICE[2]], [BOB[0] - 0.6, 0.5, BOB[2]], { arc: 0, color: C.purple, r: 0.05, opacity: 0.6 }));
        qkd.add(K.at(K.label('〰️ fibre carrying single photons', { size: 0.3, color: C.purple }), 0, 0.15, 1.6));
        W.eve = K.buddy({ at: [0, 0, -0.9], color: C.dark, hat: 'spy', label: '🕵️ Eve (eavesdropper)' }); qkd.add(W.eve);
        W.eveLens = K.at(K.magnifier(), 0, 1.25, 0.6); W.eveLens.scale.setScalar(0.8); qkd.add(W.eveLens);
        qkd.visible = false; st.add(qkd);
        // --- Li-Fi ---
        const lifi = (W.lifi = new T.Group());
        lifi.add(K.at(K.box(9.5, 0.12, 0.4, C.steel), 0, 3.9, 0.4));
        lifi.add(K.at(K.cyl(0.05, 0.05, 0.5, C.dark, { seg: 8 }), LAMP[0], 3.65, LAMP[2]));
        lifi.add(K.at(K.cone(0.5, 0.35, C.white), LAMP[0], 3.35, LAMP[2]));
        W.beam = K.cone(1.5, 3.1, C.yellow, { opacity: 0.22, fresh: true, ink: false, seg: 24, open: true }); W.beam.position.set(LAMP[0], 1.65, LAMP[2]); lifi.add(W.beam);
        lifi.add(K.at(K.box(2.2, 0.1, 1.2, C.brown), DESK[0], 0.7, DESK[2]));
        lifi.add(K.laptop({ at: [DESK[0], 0.75, DESK[2]], label: '💻 gets data from light', labelY: 1.0 }));
        lifi.add(K.at(K.box(0.3, 3.4, 4.0, C.cream), 1.2, 1.7, 0.4));
        lifi.add(K.at(K.label('🧱 wall', { size: 0.3, color: C.steel }), 1.2, 3.6, 2.2));
        lifi.add(K.laptop({ at: NEIGH, color: C.grey, label: '🙈 neighbour: no light, no data', labelY: 1.1 }));
        lifi.add(K.at(K.label('💡 Li-Fi lamp', { size: 0.34, color: C.orange }), LAMP[0] + 1.6, 3.5, LAMP[2]));
        lifi.visible = false; st.add(lifi);
        // --- 6G ---
        const g6 = (W.g6 = new T.Group());
        g6.add(K.tower({ at: [0, 0, -1.4], color: C.blue, label: '📶 6G (research)' }));
        W.g6w = K.waves({ color: C.blue, max: 5, speed: 0.35 }); W.g6w.position.set(0, 3.2, -1.4); g6.add(W.g6w);
        W.car = K.car({ at: [-6, 0, 2.2], color: C.red, label: '🚗 self-driving car', ry: Math.PI / 2 }); g6.add(W.car);
        W.g6dev = [
          K.phone({ at: [-4.2, 0, -2.6], label: '📱 phone' }),
          K.headphones ? K.headphones({ at: [4.4, 0, -2.6], label: '🥽 VR glasses' }) : K.phone({ at: [4.4, 0, -2.6], label: '🥽 VR glasses' }),
          K.buddy({ at: [5.8, 0, 2.0], color: C.steel, label: '🤖 robot helper', s: 0.8 }),
          K.sensor ? K.sensor({ at: [2.2, 0, 3.6], label: '🌡️ tiny sensor' }) : K.phone({ at: [2.2, 0, 3.6], label: '🌡️ tiny sensor' })
        ];
        W.g6dev.forEach(d => g6.add(d));
        g6.add(K.at(K.label('🧠 AI planner', { size: 0.34, color: C.purple }), 2.0, 2.8, -1.4));
        g6.visible = false; st.add(g6);
        // --- satellite to phone ---
        const sat = (W.sat = new T.Group());
        sat.add(K.at(K.zone(3.6, 3.2, C.mint, { label: '🏔️ no towers here', opacity: 0.22, floor: 'grass' }), PHONE[0], 0, PHONE[2] - 0.2));
        [[-2.2, 0.2], [2.6, -0.4], [-1.2, 3.2], [3.0, 3.0], [-3.6, -2.2]].forEach(([x, z]) => sat.add(K.at(K.tree({ s: 0.9 }), x, 0, z)));
        sat.add(K.buddy({ at: [PHONE[0] - 0.8, 0, PHONE[2]], color: C.orange, label: '🥾 hiker', s: 0.8 }));
        W.sphone = K.phone({ at: PHONE }); sat.add(W.sphone);
        sat.add(K.tower({ at: TOWER, h: 2.6, color: C.grey, label: '📵 tower (too far)' }));
        sat.add(K.at(K.ring(2.2, C.grey, { w: 0.05, opacity: 0.6 }), TOWER[0], 0.05, TOWER[2]));
        sat.add(K.dish({ at: GS, label: '📡 ground station' }));
        W.bird = K.satellite({ label: '🛰️ satellite', scale: 0.9 }); W.bird.position.set(-9, SAT_Y, -1); sat.add(W.bird);
        sat.visible = false; st.add(sat);
        // --- you ---
        const you = (W.you = new T.Group());
        you.add(K.buddy({ at: [0, 0, 0.6], color: C.mint, hat: 'crown', label: '🧒 future network builder', s: 1.2 }));
        you.visible = false; st.add(you);
        return W;
      },
      steps: [
        {
          chip: '🔴 Mars', title: 'Can you browse the web from Mars? 🔴', dur: 16,
          text: 'Light zooms to the <b>Moon</b> in about <b>1.3 seconds</b> 🌕. But Mars is so far that one message takes <b>3 to 22 minutes</b>, depending on where the planets are. A normal web page needs lots of back-and-forth chats — from Mars, just saying “hello” would take <b>longer than lunch</b>! 🥪',
          async run(s, W) {
            only(s, W, ['space']);
            const b = s.add(K.board(['…'], { title: '⏱️ one-way trip', color: C.red, w: 3.6 }));
            b.position.set(0, 4.3, -1.2);
            await s.loop(async () => {
              b.userData.set(['🌍 → 🌕 Moon', { t: '1.3 seconds ⚡', c: C.mint, b: 1 }]);
              const m = s.packet({ color: C.yellow, label: '👋', size: 0.24 });
              await s.hop(m, [[EARTH[0] + 1.2, 2.6, EARTH[2] - 0.6], [MOON[0], MOON[1], MOON[2]]], { speed: 4 }); s.remove(m);
              if (!s.alive) return;
              for (const [mins, lab] of [[3, 'closest'], [22, 'farthest']]) {
                const p = s.packet({ color: C.orange, label: '👋 hello Mars!', size: 0.26 });
                let last = -1;
                const dur = mins === 3 ? 3 : 7;
                const a = [EARTH[0] + 1.4, EARTH[1] + 0.2, EARTH[2]], z = [MARS[0] - 1.0, MARS[1] + 0.2, MARS[2]];
                p.position.set(...a);
                await s.tween(dur, k => {
                  p.position.set(a[0] + (z[0] - a[0]) * k, a[1] + Math.sin(k * Math.PI) * 0.8, a[2]);
                  const t = Math.round(k * mins);
                  if (t !== last) { last = t; b.userData.set([`🌍 → 🔴 Mars (${lab})`, { t: `${t} of ${mins} minutes 🐢`, c: C.orange, b: 1 }]); }
                });
                s.remove(p);
                if (!s.alive) return;
                s.log(`🔴 Mars got it after ${mins} minutes (${lab}). A reply takes just as long!`);
                await s.sleep(0.8);
              }
            }, 0.6);
          }
        },
        {
          chip: '📮 Space mail', title: 'Store, carry, forward 📮', dur: 20,
          text: 'The rover is on the <b>far side</b> of Mars — it can’t see Earth! A normal packet would be <b>dropped</b> ❌. With <b>Delay-Tolerant Networking</b>, Earth sends a <b>bundle</b> to the orbiter 🛰️, which <b>stores</b> it 💾 and carries it around Mars until it can hand it to the rover. Patience beats panic!',
          async run(s, W) {
            only(s, W, ['space']);
            const p0 = W.orb.position.clone(), t0 = W.orbTag.position.clone();
            s.undoLater(() => { W.orb.position.copy(p0); W.orbTag.position.copy(t0); });
            let ang = Math.PI, carried = null;
            s.frame((t, dt) => {
              ang += dt * 0.55;
              W.orb.position.set(MARS[0] + Math.cos(ang) * ORB_R, MARS[1] + 0.3, MARS[2] + Math.sin(ang) * ORB_R);
              W.orbTag.position.set(W.orb.position.x, W.orb.position.y + 0.55, W.orb.position.z);
              if (carried) carried.position.set(W.orb.position.x, W.orb.position.y + 0.95, W.orb.position.z);
            });
            const until = async f => { while (s.alive && !f()) await s.sleep(0.1); };
            await s.loop(async () => {
              // normal packet: dropped
              const n = s.packet({ color: C.grey, label: 'normal packet', size: 0.24 });
              await s.hop(n, [[EARTH[0] + 1.4, 2.0, EARTH[2]], [MARS[0] - 1.1, 1.9, MARS[2]]], { speed: 6 });
              s.log('❌ normal packet: no path to the rover → dropped', '#ff4757');
              await s.drop(n); s.remove(n);
              if (!s.alive) return;
              // DTN bundle
              await until(() => Math.cos(ang) < -0.6);
              const bnd = s.packet({ color: C.purple, label: '📦 bundle', size: 0.28 });
              await s.hop(bnd, [[EARTH[0] + 1.4, 2.0, EARTH[2]], [W.orb.position.x, W.orb.position.y + 0.95, W.orb.position.z]], { speed: 7 });
              if (!s.alive) return;
              carried = bnd; K.relabel(bnd, '💾 stored on orbiter', { color: C.purple });
              s.log('💾 orbiter stores the bundle and keeps flying…');
              await until(() => Math.cos(ang) > 0.85);
              carried = null; K.relabel(bnd, '📬 delivered!', { color: C.mint });
              await s.hop(bnd, [[bnd.position.x, bnd.position.y, bnd.position.z], [ROVER[0] + 0.2, ROVER[1] + 0.4, ROVER[2]]], { speed: 3 });
              s.log('📬 rover got the bundle — store, carry, forward ✅', '#2fd6a0');
              s.pulse(W.rover, 0.2, 6);
              await s.sleep(1); s.remove(bnd);
            }, 0.6);
          }
        },
        {
          chip: '🔐 Quantum', title: 'Quantum keys catch spies 🔐', cam: [0, 7.5, 10], look: [0, 1, 0.4], dur: 20,
          text: 'Alice sends Bob a secret key, one tiny <b>particle of light</b> (photon) at a time 〰️. Quantum physics says that <b>looking</b> at a photon <b>changes</b> it. So if Eve 🕵️ peeks, some bits arrive <b>wrong</b> — Alice and Bob compare a few bits, see the errors, and <b>throw the key away</b> 🗑️. No secret leaks! (Still mostly in labs and test networks.)',
          async run(s, W) {
            only(s, W, ['qkd']);
            const b = s.add(K.board(['…'], { title: '🔑 shared key', color: C.purple, w: 3.0 }));
            b.position.set(0, 3.6, -2.4);
            s.undoLater(() => { W.eve.visible = true; W.eveLens.visible = true; });
            await s.loop(async () => {
              for (const spy of [false, true]) {
                if (!s.alive) return;
                W.eve.visible = spy; W.eveLens.visible = spy;
                let key = '', bad = 0;
                b.userData.set([spy ? { t: '🕵️ Eve is peeking…', c: C.red, b: 1 } : { t: '😊 nobody listening', c: C.mint, b: 1 }, 'key: …', 'errors: 0']);
                for (let i = 0; i < 8 && s.alive; i++) {
                  const bit = Math.random() < 0.5 ? 1 : 0, flip = spy && Math.random() < 0.35;
                  const ph = s.packet({ color: C.yellow, label: ['↕️', '↔️', '↗️', '↖️'][Math.floor(Math.random() * 4)], size: 0.18, labelSize: 0.3 });
                  await s.hop(ph, [[ALICE[0] + 0.6, 0.9, ALICE[2]], [0, 0.9, ALICE[2]]], { speed: 9 });
                  if (flip) { K.relabel(ph, '💥', {}); s.log('👀 Eve measured a photon — it changed!', '#ff4757'); }
                  await s.hop(ph, [[0, 0.9, ALICE[2]], [BOB[0] - 0.6, 0.9, BOB[2]]], { speed: 9 });
                  s.remove(ph);
                  key += flip ? '?' : bit; if (flip) bad++;
                  b.userData.set([spy ? { t: '🕵️ Eve is peeking…', c: C.red, b: 1 } : { t: '😊 nobody listening', c: C.mint, b: 1 }, `key: ${key}`, `errors: ${bad}`]);
                }
                if (!s.alive) return;
                if (bad) { b.userData.set([{ t: '🚨 errors found!', c: C.red, b: 1 }, `key: ${key}`, { t: '🗑️ throw it away, try again', c: C.red }]); s.log('🚨 Too many errors → someone is listening → key discarded', '#ff4757'); }
                else { b.userData.set([{ t: '✅ no errors', c: C.mint, b: 1 }, `key: ${key}`, { t: '🔐 key is safe to use', c: C.mint }]); s.log('🔐 Key checks out — safe to use', '#2fd6a0'); }
                await s.sleep(2.2);
              }
            }, 0.4);
          }
        },
        {
          chip: '💡 Li-Fi', title: 'Internet from a lamp 💡', cam: [0, 7.5, 10.5], look: [0, 1.4, 0.4], dur: 15,
          text: '<b>Li-Fi</b> sends data by making a light <b>flicker</b> millions of times a second — far too fast for eyes to notice 👀. A sensor on the laptop reads the flicker as 1s and 0s. Light can’t go through <b>walls</b> 🧱, so the neighbour can’t snoop, and it doesn’t crowd the radio waves Wi-Fi uses.',
          async run(s, W) {
            only(s, W, ['lifi']);
            const m = W.beam.material, o0 = m.opacity;
            s.undoLater(() => (m.opacity = o0));
            s.frame(t => (m.opacity = 0.14 + (Math.sin(t * 40) > 0 ? 0.14 : 0)));
            const bits = s.label('1 0 1 1 0 0 1 0 …', [LAMP[0] + 2.0, 2.2, LAMP[2] + 0.6], { size: 0.32, color: C.orange });
            let k = 0;
            await s.loop(async () => {
              bits.userData.set([...Array(8)].map(() => (Math.random() < 0.5 ? 0 : 1)).join(' ') + ' …');
              const p = s.packet({ color: C.yellow, label: ['🎬', '🎵', '📚', '🎮'][k++ % 4], size: 0.24 });
              await s.hop(p, [[LAMP[0], 3.0, LAMP[2]], [DESK[0], 1.4, DESK[2]]], { speed: 3 }); s.remove(p);
              if (k % 3 === 0) s.log('💡 light flickers → laptop reads 1s and 0s');
              if (k % 4 === 0) {
                const q = s.packet({ color: C.grey, label: '🙈', size: 0.22 });
                await s.hop(q, [[LAMP[0] + 1.2, 2.6, LAMP[2]], [1.0, 1.8, LAMP[2]]], { speed: 4 });
                s.log('🧱 the wall blocks the light — no data for the neighbour', '#ff9f1c'); await s.drop(q); s.remove(q);
              }
            }, 0.3);
          }
        },
        {
          chip: '📶 6G', title: '6G and self-driving networks 📶', dur: 18,
          text: '<b>6G</b> is still being researched, aiming for around <b>2030</b> 🔬. Ideas include super-low delay for cars 🚗 and robots 🤖, VR that feels real 🥽, radios that can <b>sense</b> where things are (like radar), and <b>AI</b> 🧠 that plans the network by itself — moving beams to follow you as you move.',
          async run(s, W) {
            only(s, W, ['g6']);
            const c0 = W.car.position.clone(); s.undoLater(() => W.car.position.copy(c0));
            let dir = 1;
            s.frame((t, dt) => { W.car.position.x += dt * 1.4 * dir; if (W.car.position.x > 6) dir = -1; if (W.car.position.x < -6) dir = 1; });
            const top = [0, 3.4, -1.4];
            await s.loop(async () => {
              const targets = [W.car, ...W.g6dev];
              await Promise.all(targets.map(async (d, i) => {
                await s.sleep(i * 0.15);
                const p = s.packet({ color: i === 0 ? C.red : C.blue, size: 0.2 });
                await s.hop(p, [top, [d.position.x, 1.2, d.position.z]], { speed: 9 }); s.remove(p);
              }));
              if (Math.random() < 0.35) s.log('🧠 AI planner: beam moved to follow the car 🚗');
            }, 0.3);
          }
        },
        {
          chip: '🛰️ Sky texts', title: 'Phones that text space 🛰️', dur: 17,
          text: 'No towers on the mountain 🏔️? Some new satellites act like <b>cell towers in the sky</b>. An ordinary phone sends a text <b>straight up</b> 🛰️, the satellite passes it to a <b>ground station</b> 📡, and it joins the normal Internet. It’s slow for now — great for texts and SOS, not movies (yet!).',
          async run(s, W) {
            only(s, W, ['sat']);
            const b0 = W.bird.position.clone(); s.undoLater(() => W.bird.position.copy(b0));
            s.frame((t, dt) => { W.bird.position.x += dt * 1.2; if (W.bird.position.x > 9) W.bird.position.x = -9; });
            const msgs = ['💬 made it to the top! ⛰️', '🆘 need help, ankle hurt', '📍 here is my location', '💬 home by 6!'];
            let k = 0;
            await s.loop(async () => {
              const near = () => Math.abs(W.bird.position.x - PHONE[0]) < 3.5;
              if (!near()) {
                const q = s.packet({ color: C.grey, label: '…no signal', size: 0.2 });
                await s.hop(q, [[PHONE[0], 1.0, PHONE[2]], [PHONE[0] - 1.6, 1.6, PHONE[2] - 1.2]], { speed: 3 }); await s.drop(q); s.remove(q);
                while (s.alive && !near()) await s.sleep(0.1);
                if (!s.alive) return;
              }
              const p = s.packet({ color: C.orange, label: msgs[k++ % 4], size: 0.24 });
              await s.hop(p, [[PHONE[0], 1.0, PHONE[2]], [W.bird.position.x, SAT_Y - 0.3, W.bird.position.z]], { speed: 6 });
              await s.hop(p, [[W.bird.position.x, SAT_Y - 0.3, W.bird.position.z], [GS[0], 1.6, GS[2]]], { speed: 6 });
              s.log('🛰️ phone → satellite → ground station → Internet ✅', '#2fd6a0'); s.remove(p);
            }, 0.8);
          }
        },
        {
          chip: '🌟 You', title: 'What will YOU build? 🌟', cam: [0, 6.5, 9.5], look: [0, 1.6, 0.4], dur: 14,
          text: 'Every part of the Internet — every cable, protocol and app — was dreamed up by <b>people</b>. Some of the next big ideas might be <b>yours</b>: farm sensors 🌱, remote doctors 🚑, a web for Mars 🪐, or Internet for <b>everyone</b> on Earth 🌍. Congratulations, network explorer! 🎉',
          async run(s, W) {
            only(s, W, ['you']);
            const ideas = ['🌱 smart farms', '🚑 remote doctors', '🪐 a web for Mars', '🌍 Internet for all', '🎮 lag-free games', '🔐 unhackable chat'];
            const cols = [C.pink, C.orange, C.yellow, C.mint, C.sky, C.purple];
            let k = 0;
            await s.loop(async () => {
              const i = k++ % ideas.length, a = (i / ideas.length) * Math.PI * 2;
              const l = s.label(ideas[i], [Math.cos(a) * 4.2, 1.2, 0.6 + Math.sin(a) * 2.4], { size: 0.38, color: cols[i] });
              s.move(l, [Math.cos(a) * 4.2, 3.6, 0.6 + Math.sin(a) * 2.4], 3.6).then(() => s.remove(l));
              for (let j = 0; j < 8; j++) {
                const c = s.add(K.box(0.14, 0.14, 0.04, cols[(i + j) % 6], { ink: false }));
                const x = (Math.random() - 0.5) * 8, z = (Math.random() - 0.5) * 5;
                c.position.set(x, 6, z);
                s.tween(2.4 + Math.random(), p => { c.position.y = 6 - p * 6; c.rotation.x = p * 9; c.rotation.y = p * 7; }).then(() => s.remove(c));
              }
            }, 0.6);
          }
        }
      ]
    },

    quiz: [
      { q: 'Why can’t you have a normal video call with someone on Mars?', o: ['Mars has no electricity', 'Light takes 3–22 minutes to get there, each way', 'Mars blocks Wi-Fi', 'Video is banned in space'], a: 1, why: 'Even at light speed, Mars is minutes away.' },
      { q: 'What does Delay-Tolerant Networking do when there’s no path yet?', o: ['Drops the message', 'Stores it until a path opens, then forwards it', 'Sends it faster', 'Deletes the planet'], a: 1, why: 'Store, carry, forward!' },
      { q: 'How does quantum key distribution catch an eavesdropper?', o: ['Looking at photons changes them, causing errors', 'It uses a very long password', 'It calls the police', 'Photons are invisible'], a: 0, why: 'Errors reveal that someone measured the photons.' },
      { q: 'Li-Fi sends data using…', o: ['Sound', 'Flickering light', 'Smells', 'Magnets'], a: 1, why: 'Light flickers too fast for eyes, but a sensor can read it.' },
      { q: 'How can a phone send a text with no cell tower nearby?', o: ['It can’t, ever', 'Some new satellites act like towers in the sky', 'By shouting', 'Using Li-Fi from the Sun'], a: 1, why: 'Satellite-to-phone links relay texts to a ground station.' }
    ]
  });
})();
