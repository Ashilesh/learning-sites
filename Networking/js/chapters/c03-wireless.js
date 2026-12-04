(function () {
  'use strict';
  const NET = window.NET, K = NET.K, C = K.C || {};
  const T = window.THREE;

  NET.chapter({
    id: 'wireless', title: 'Invisible Wires: Wi-Fi & Friends', short: 'Wi-Fi & Wireless', emoji: '📡', color: 'sky', level: 'Beginner', mins: 9,
    blurb: 'How data flies through the air: Wi-Fi, Bluetooth, 4G/5G cell towers and satellites — and why walls and microwaves matter.',
    eli5: 'Wi-Fi is like a <b>flashlight that blinks super fast</b> with invisible light called <b>radio waves</b>. Your router blinks out messages, your tablet sees the blinks and blinks back. Walls make the light dimmer, so far-away rooms get a weaker signal!',

    body: H => `
      ${H.scene('Radio waves in 3D', 'Watch Wi-Fi spread through a house, see phones hop between cell towers, and bounce data off a satellite.')}

      ${H.section('🔦', 'It is like blinking a flashlight', '', H.story('Blink = 1, dark = 0', 'flash', '0 0 520 260', `
        <p>Imagine flashing a torch at your friend across the street: <b>blink</b> means 1, <b>dark</b> means 0. With enough blinks you can spell any message!</p>
        <p>Wi-Fi does the same with <b>radio waves</b> — a kind of light our eyes cannot see — blinking <b>billions of times per second</b>. Radio goes through walls (a bit), so you do not need to see each other.</p>`))}

      ${H.section('🌊', 'Why 2.4 GHz and 5 GHz behave differently', 'GHz = how many billion wiggles per second.', H.sketch('freq', '0 0 560 260', 'Slow wiggles (2.4 GHz) travel further and pass walls better. Fast wiggles (5/6 GHz) carry more data but fade sooner.'))}

      ${H.section('📻', 'The wireless family', 'Different jobs need different kinds of radio.', H.cards([
        ['📶', 'Wi-Fi', 'Home and office internet. ~30–50 m indoors, up to several Gbps.', 'sky'],
        ['🎧', 'Bluetooth', 'Headphones, watches, keyboards. ~10 m, tiny power.', 'purple'],
        ['📱', '4G / 5G cellular', 'Towers cover whole cities. Your phone hops between them as you move.', 'pink'],
        ['🛰️', 'Satellite', 'Internet for ships, planes and mountains. Low-orbit satellites = lower lag.', 'orange'],
        ['💳', 'NFC', 'Tap-to-pay and transit cards. Works only ~4 cm away — on purpose!', 'yellow'],
        ['💡', 'Zigbee / Thread', 'Smart-home gadgets forming a mesh so messages hop around the house.', 'mint'],
        ['🌾', 'LoRa', 'Kilometres of range for sensors sending tiny bits of data (farms, cities).', 'lime'],
        ['📺', 'Infrared', 'TV remotes! Needs a clear line of sight.', 'red']
      ]))}

      ${H.table(['Technology', 'Range', 'Speed', 'Power use', 'Great for'], [
        ['NFC', '~4 cm', 'tiny', '🔋 almost none', 'Payments, tickets'],
        ['Bluetooth LE', '~10–30 m', '1–2 Mbps', '🔋 very low', 'Wearables, earbuds'],
        ['Wi-Fi 6 / 6E / 7', '~30–50 m indoors', '0.5–5+ Gbps', '🔋🔋 medium', 'Homes, offices, campuses'],
        ['4G LTE', 'km', '10–100 Mbps', '🔋🔋', 'Phones on the move'],
        ['5G', '100 m – km', '100 Mbps – Gbps', '🔋🔋', 'Phones, fixed wireless'],
        ['LEO satellite', 'whole planet', '50–250 Mbps', '🔋🔋🔋 dish', 'Remote places, ships'],
        ['LoRaWAN', '2–15 km', 'a few kbps', '🔋 years on a battery', 'Sensors, smart meters']
      ], 'sky')}

      ${H.tips('Get great Wi-Fi at home', [
        'Router <b>high, central and in the open</b> — not in a cupboard, behind the TV or on the floor.',
        'Use <b>5 GHz / 6 GHz</b> when near the router, <b>2.4 GHz</b> for far rooms and smart gadgets.',
        'Big house? Use <b>mesh Wi-Fi</b> (several access points working as a team), ideally linked by cable.',
        'Use <b>WPA3</b> (or WPA2-AES) with a long passphrase. Never leave Wi-Fi open.',
        'Make a <b>guest network</b> for visitors and smart gadgets.',
        'Keep away from <b>microwaves, fish tanks, mirrors and metal</b> — they block or disturb radio.'
      ])}

      ${H.nerd('how Wi-Fi shares the air', `
        <ul>
          <li><b>CSMA/CA</b> — "listen before you talk": a device waits until the air is quiet, then sends. Everyone on a channel takes turns, so a crowded channel feels slow.</li>
          <li><b>Channels</b>: 2.4 GHz has only 3 non-overlapping ones (1, 6, 11). 5/6 GHz have many more and wider ones (20/40/80/160/320 MHz).</li>
          <li><b>MIMO & beamforming</b>: several antennas send multiple streams at once and "aim" energy toward your device.</li>
          <li><b>OFDMA</b> (Wi-Fi 6): splits a channel into small slices so many devices can talk in the same moment.</li>
          <li><b>Generations</b>: Wi-Fi 4 (802.11n) → 5 (ac) → 6/6E (ax) → 7 (be, multi-link operation).</li>
          <li><b>SSID</b> is the network name; each access point radio has a <b>BSSID</b> (a MAC). Roaming standards 802.11k/v/r help you hop between APs smoothly.</li>
          <li><b>5G</b>: low-band (far reach), mid-band (sweet spot), mmWave (super fast, blocked by a hand or a leaf!).</li>
          <li><b>Satellites</b>: GEO satellites sit 36,000 km up → ~600 ms round trip. LEO constellations orbit ~550 km up → ~25–60 ms.</li>
        </ul>`)}

      ${H.fact('Microwave ovens heat food with radio waves around <b>2.45 GHz</b> — almost the same as 2.4 GHz Wi-Fi! That is why video calls can stutter when someone warms up popcorn. 🍿')}
    `,

    sketches: {
      flash(d) {
        d.router(80, 150, 1.3, { label: 'Router' });
        d.pc(440, 140, 1.2, { screen: '👀', label: 'Laptop', fill: 'purple' });
        for (let i = 0; i < 3; i++) d.path(`M${130 + i * 22} ${110 - i * 10} Q${150 + i * 26} 150 ${130 + i * 22} ${190 + i * 10}`, { stroke: 'sky', sw: 3, cls: 'blink' });
        const bits = '1 0 1 1 0 1 0 0'.split(' ');
        bits.forEach((b, i) => d.text(200 + i * 26, 70, b, { size: 24, bold: true, color: b === '1' ? 'orange' : 'grey', font: 'mono' }));
        d.mover('💡', 'M180 150 L380 150', 1.6, { size: 26 });
        d.text(290, 220, 'blink = 1 · dark = 0', { size: 20, color: 'pink' });
      },
      freq(d) {
        const sine = (y, amp, waves, x0, x1) => {
          let p = `M${x0} ${y}`; const n = 120;
          for (let i = 1; i <= n; i++) { const x = x0 + (x1 - x0) * i / n; p += ` L${x.toFixed(1)} ${(y + Math.sin(i / n * waves * Math.PI * 2) * amp).toFixed(1)}`; }
          return p;
        };
        d.rect(300, 30, 26, 200, { fill: 'orange', style: 'cross-hatch', gap: 7 });
        d.text(313, 248, 'wall', { size: 16 });
        d.text(80, 40, '2.4 GHz', { size: 20, bold: true, color: 'blue' });
        d.path(sine(80, 22, 4, 30, 540), { stroke: 'blue', sw: 3, rough: 0.3 });
        d.text(460, 40, 'still strong ✅', { size: 17, color: 'mint' });
        d.text(80, 140, '5 GHz', { size: 20, bold: true, color: 'pink' });
        d.path(sine(175, 22, 10, 30, 300), { stroke: 'pink', sw: 3, rough: 0.3 });
        d.path(sine(175, 8, 6, 326, 470), { stroke: 'pink', sw: 2, rough: 0.3, dash: [4, 6] });
        d.text(495, 175, 'weaker 😕', { size: 17, color: 'red' });
        d.text(165, 230, 'more wiggles = more data, less reach', { size: 16 });
      }
    },

    scene: {
      ground: [23, 13], cam: [-1, 10, 14], look: [-1, 0.4, 0], dur: 11,
      build(st) {
        const W = {};
        st.add(K.at(K.zone(8.2, 7.4, C.sky, { label: '🏠 House', lz: -3.9, opacity: 0.18, floor: 'wood' }), -6, 0, 0));
        const wall = (x, z, w, d) => st.add(K.at(K.box(w, 1.1, d, C.cream), x, 0.55, z));
        wall(-6, -3.7, 8.2, 0.15); wall(-10.05, 0, 0.15, 7.4); wall(-1.95, -1.6, 0.15, 4.2);
        W.wallA = wall(-6, -1.25, 0.18, 4.7); W.wallB = wall(-4, 0.6, 4.0, 0.18);
        W.router = st.add(K.router({ at: [-8.5, 0, -2.4], label: '📶 Router' }));
        W.lap = st.add(K.laptop({ at: [-8.6, 0, 1.9], label: '💻 📶📶📶📶 strong', screen: '😀' }));
        W.phone = st.add(K.phone({ at: [-3.2, 0, 2.4], label: '📱 📶 weak…', screen: '😕' }));
        W.head = st.add(K.headphones({ at: [-7, 0, 2.6], label: '🎧' }));
        W.wifi = st.add(K.at(K.waves({ color: C.sky, max: 5.5, speed: 0.45 }), -8.5, 0.3, -2.4));
        W.wLap = K.curve([-8.5, 0.4, -2.4], [-8.6, 0.5, 1.8], { arc: 0.8 });
        W.wPh = K.curve([-8.5, 0.4, -2.4], [-3.2, 0.5, 2.3], { arc: 1.3 });
        // neighbours
        W.n1 = st.add(K.router({ at: [-0.3, 0, -4.8], color: C.red, label: '🏚️ neighbour' }));
        W.n2 = st.add(K.router({ at: [-0.5, 0, 0.3], color: C.purple, label: '🏚️ neighbour' }));
        W.n1w = st.add(K.at(K.waves({ color: C.red, max: 5, speed: 0.5 }), -0.3, 0.3, -4.8));
        W.n2w = st.add(K.at(K.waves({ color: C.purple, max: 5, speed: 0.6 }), -0.5, 0.3, 0.3));
        [W.n1, W.n2, W.n1w, W.n2w].forEach(o => (o.visible = false));
        // outdoors: road + towers
        st.add(K.at(K.box(11, 0.04, 1.3, C.dark, { ink: false }), 5.2, 0.02, 4.8));
        for (let x = 0.5; x < 10.5; x += 1.2) st.add(K.at(K.box(0.5, 0.05, 0.08, C.white, { ink: false }), x, 0.05, 4.8));
        W.tA = st.add(K.tower({ at: [2.6, 0, 2.2], label: '🗼 Tower A' }));
        W.tB = st.add(K.tower({ at: [8.6, 0, 2.2], label: '🗼 Tower B', color: C.purple }));
        W.car = st.add(K.car({ at: [1, 0, 4.8], label: '🚗📱' }));
        // satellite corner
        W.dish = st.add(K.dish({ at: [3.2, 0, -3.8], label: '📡 dish' }));
        st.add(K.house({ at: [4.6, 0, -4.2], w: 1.2, d: 1, h: 0.8, label: '🏔️ cabin' }));
        W.gs = st.add(K.building({ at: [9.6, 0, -3.8], h: 1.8, w: 1.1, d: 1, color: C.orange, label: '🏢 ground station' }));
        W.sat = st.add(K.satellite({ at: [0, 6.5, -3.8], label: '🛰️ satellite' }));
        st.add(K.at(K.tree(), 6.6, 0, -1.2), K.at(K.tree({ s: 0.8 }), 0.8, 0, -1.6));
        return W;
      },
      steps: [
        {
          chip: '1 · Radio waves', title: 'Data that flies 📻', cam: [-6.5, 7.5, 7.5], look: [-6.2, 0.4, 0], dur: 9,
          text: 'The router turns packets into <b>radio waves</b> that spread out like ripples in a pond. The laptop’s antenna catches the ripples and turns them back into data. No cable needed!',
          async run(s, W) {
            await s.loop(async () => {
              await s.send({ color: C.sky, label: '📶 data' }, [W.wLap], { speed: 3, lift: 0.1 });
              await s.send({ color: C.mint, label: '↩︎ reply' }, [[W.wLap, true]], { speed: 3, lift: 0.1 });
            }, 0.4);
          }
        },
        {
          chip: '2 · Walls', title: 'Walls and distance weaken the signal 🧱', cam: [-6, 8.5, 8.5], look: [-5.8, 0.4, 0], dur: 11,
          text: 'The phone is far away <b>and</b> behind two walls. Each wall soaks up some of the radio energy, so some packets get lost and must be sent again → slow and stuttery. Concrete, metal, mirrors and water (yes, fish tanks 🐠) are the worst.',
          async run(s, W) {
            s.pulse(W.wallA, 0.04); s.pulse(W.wallB, 0.04);
            let n = 0;
            await s.loop(async () => {
              n++;
              const p = s.packet({ color: C.sky, label: n % 2 ? '📶' : '📶 retry' });
              if (n % 2) {
                await s.along(p, W.wPh.getPoint ? W.wPh : W.wPh, 1.2, { lift: 0.1, ease: K.E.lin });
                s.remove(p); s.log('✅ packet made it (slowly)');
              } else {
                await s.tween(0.6, q => { W.wPh.getPointAt(q * 0.5, p.position); p.position.y += 0.1; }, K.E.lin);
                s.log('💥 packet lost in a wall — resend', '#ff9fb8');
                await s.drop(p); s.remove(p);
              }
            }, 0.4);
          }
        },
        {
          chip: '3 · 2.4 vs 5 vs 6 GHz', title: 'Different bands, different super-powers 🌊', cam: [-6, 9, 9], look: [-6, 0.4, 0], dur: 13,
          text: '<b>2.4 GHz</b>: slow wiggles, goes far, passes walls — but slower and crowded. <b>5 GHz</b>: faster, shorter reach. <b>6 GHz</b> (Wi-Fi 6E/7): fastest and least crowded, but shortest range. Modern routers use them all at once!',
          async run(s, W) {
            const U = W.wifi.userData, s0 = U.speed, m0 = U.max;
            s.undoLater(() => { U.speed = s0; U.max = m0; W.wifi.children.forEach(r => r.material.color.setHex(C.sky)); });
            const lab = s.label('', [-8.5, 2.6, -2.4], { size: 0.42 });
            const bands = [['2.4 GHz · far, slow 🐢', 0.3, 8, C.blue], ['5 GHz · faster, shorter 🐇', 0.75, 4.6, C.pink], ['6 GHz · fastest, shortest 🚀', 1.1, 3.2, C.orange]];
            let i = 0;
            await s.loop(async () => {
              const [t, sp, mx, col] = bands[i % 3];
              U.speed = sp; U.max = mx; W.wifi.children.forEach(r => r.material.color.setHex(col));
              lab.userData.set(t, { color: col });
              s.log(`📡 ${t}`);
              i++;
              await s.sleep(3.6);
            }, 0.1);
          }
        },
        {
          chip: '4 · Crowded air', title: 'Too many routers talking at once 🗣️', cam: [-3.5, 9.5, 9], look: [-3.5, 0.4, -1], dur: 11,
          text: 'In apartments, dozens of neighbours’ routers share the same air. Wi-Fi is polite: a device <b>waits until the channel is quiet</b> before it talks. Too many talkers = lots of waiting. Picking a less crowded <b>channel</b> (or 5/6 GHz) helps a lot.',
          async run(s, W) {
            [W.n1, W.n2, W.n1w, W.n2w].forEach(o => s.show(o, true));
            await s.loop(async () => {
              const wait = s.label('⏳ air is busy… waiting', [-8.5, 2.2, -2.4], { color: C.red, size: 0.36 });
              s.log('📻 listening… neighbour is talking… wait');
              await s.sleep(1.6); s.remove(wait);
              s.log('🤫 quiet now → send!', '#2fd6a0');
              await s.send({ color: C.sky, label: '📶 my turn!' }, [W.wLap], { speed: 3, lift: 0.1 });
            }, 0.4);
          }
        },
        {
          chip: '5 · Bluetooth', title: 'Bluetooth: tiny radio bubbles 🎧', cam: [-7.6, 4, 6], look: [-7.8, 0.4, 2.2], dur: 9,
          text: '<b>Bluetooth</b> uses very little power and only reaches a few metres — perfect for headphones, watches and game controllers. Devices <b>pair</b> once (like making friends), then reconnect automatically.',
          async run(s, W) {
            const bt = s.add(K.at(K.waves({ color: C.purple, max: 1.4, speed: 0.9, n: 2 }), -8.6, 0.4, 1.9));
            s.log('🔗 paired: laptop ↔ headphones');
            const c = K.curve([-8.4, 0.5, 2.0], [-7, 0.4, 2.6], { arc: 0.5 });
            await s.loop(() => s.send({ color: C.purple, label: '🎵', size: 0.24 }, [c], { speed: 2, lift: 0.1 }), 0.2);
          }
        },
        {
          chip: '6 · Cell towers', title: '4G / 5G: towers that hand you along 📱', cam: [5.5, 7, 11], look: [5.5, 1, 2.5], dur: 12,
          text: 'Cell towers cover the city in "cells" 🐝. As the car drives, the phone measures which tower is strongest and does a <b>hand-over</b> from Tower A to Tower B — without dropping your video call!',
          async run(s, W) {
            const geo = new T.BufferGeometry().setFromPoints([new T.Vector3(), new T.Vector3()]);
            const beam = s.add(new T.Line(geo, new T.LineBasicMaterial({ color: C.pink })));
            const lab = W.car.userData.tag;
            s.undoLater(() => { W.car.position.set(1, 0, 4.8); lab.userData.set('🚗📱'); });
            const a = W.tA.position, b = W.tB.position;
            let cur = null;
            s.frame(() => {
              const near = Math.abs(W.car.position.x - a.x) < Math.abs(W.car.position.x - b.x) ? W.tA : W.tB;
              const p = geo.attributes.position;
              p.setXYZ(0, near.position.x, 3.2, near.position.z); p.setXYZ(1, W.car.position.x, 1.2, W.car.position.z); p.needsUpdate = true;
              beam.material.color.setHex(near === W.tA ? C.red : C.purple);
              if (near !== cur) { cur = near; lab.userData.set(near === W.tA ? '🚗📱 → Tower A' : '🚗📱 → Tower B'); s.log(near === W.tA ? '📶 connected to Tower A' : '🔁 hand-over! now using Tower B', near === W.tA ? null : '#ffd84f'); }
            });
            await s.loop(async () => {
              W.car.position.set(0.6, 0, 4.8);
              await s.move(W.car, [10, 0, 4.8], 7, { ease: K.E.lin });
            }, 0.3);
          }
        },
        {
          chip: '7 · Satellites', title: 'Satellites: internet from space 🛰️', cam: [5.5, 6, 9], look: [5.5, 2.5, -3], dur: 12,
          text: 'Far from cables? A dish talks to a <b>satellite</b>, which relays to a <b>ground station</b> connected to the Internet. Old satellites sit 36,000 km up (laggy 🐢 ~600 ms). New low-orbit swarms fly ~550 km up, so the trip is ~30 ms ⚡ — but they zoom by fast, so your dish keeps switching satellites.',
          async run(s, W) {
            s.undoLater(() => W.sat.position.set(0, 6.5, -3.8));
            s.frame((t) => { const x = ((t * 0.5) % 1) * 12 - 1; W.sat.position.set(x, 6.4 + Math.sin(x * 0.25) * 0.3, -3.8); });
            await s.loop(async () => {
              const p = s.packet({ color: C.orange, label: '📦' }, [3.2, 1.2, -3.8]);
              await s.move(p, W.sat.position.clone().add(new T.Vector3(0, -0.3, 0)), 0.9, { ease: K.E.lin });
              s.log('📡 dish → 🛰️ satellite (550 km up)');
              await s.move(p, [9.6, 2.1, -3.8], 0.9, { ease: K.E.lin });
              s.log('🛰️ → 🏢 ground station → Internet 🌍');
              s.remove(p);
            }, 0.6);
          }
        }
      ]
    },

    quiz: [
      { q: 'Wi-Fi sends data using…', o: ['Sound waves', 'Radio waves', 'Water', 'Tiny wires in the air'], a: 1, why: 'Radio waves are invisible light. The router and your device "blink" data to each other.' },
      { q: 'Which Wi-Fi band reaches further and passes walls better?', o: ['2.4 GHz', '5 GHz', '6 GHz', 'They are all the same'], a: 0, why: 'Lower frequency = longer reach. Higher frequency = faster but shorter reach.' },
      { q: 'When your phone switches from one cell tower to another while moving, it is called a…', o: ['Hand-over', 'Hand-shake', 'Hand-stand', 'Hiccup'], a: 0, why: 'A hand-over passes your connection to the next tower without dropping it.' },
      { q: 'Why do low-orbit satellites feel faster than old ones?', o: ['They are painted red', 'They are much closer to Earth, so the trip is shorter', 'They use bigger cables', 'They are newer phones'], a: 1, why: 'About 550 km instead of 36,000 km → much less travel time (latency).' }
    ]
  });
})();
