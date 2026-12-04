(function () {
  'use strict';
  const NET = window.NET, K = NET.K, C = K.C || {};
  const T = window.THREE;

  const R0 = [-1.2, 0, -1.0];          // router: middle of the house
  const RC = [-6.7, 0, 3.7];           // router: hidden in the kitchen cupboard
  const CLOUD = [-9.2, 2.3, -4.7], STREET = [-9.7, 0.5, -3.9], MODEM = [-7.3, 0.95, -3.9];
  const RP = W => [W.router.position.x, 0.95, W.router.position.z];
  const at = (o, y = 0.9) => [o.position.x, y, o.position.z];
  const inbound = W => [CLOUD, STREET, MODEM, RP(W)];

  // an axis-aligned low wall
  const wall = (x1, z1, x2, z2, h = 0.7) => {
    const L = Math.hypot(x2 - x1, z2 - z1);
    const m = K.box(x2 !== x1 ? L : 0.16, h, z2 !== z1 ? L : 0.16, C.cream);
    m.position.set((x1 + x2) / 2, h / 2, (z1 + z2) / 2);
    return m;
  };
  const SPEEDS = [1, 2, 5, 10, 20, 50, 100, 200, 300, 500, 1000, 2000];

  NET.chapter({
    id: 'homenet', title: 'Your Home Network', short: 'Your Home Network', emoji: '🏡', color: 'teal', level: 'Everyday', mins: 12,
    blurb: 'The modem, the router that does five jobs, where to put it, mesh Wi-Fi, guest networks, what a speed test really measures — and how to lock the front door.',
    eli5: 'Your home network is like the <b>plumbing</b> in your house 🚰. The Internet arrives through one pipe from the street (the <b>modem</b>). The <b>router</b> is the clever tap in the middle that sends the right water to the right room — the TV, your tablet, the printer. Put the tap in a good spot, and every room gets a strong flow!',

    body: H => `
      ${H.scene('A house full of connected things', 'Follow the packets from the street into every room. Then move the router, add a mesh helper, invite a guest and run a speed test.')}

      ${H.section('📦', 'What’s in a home network?', 'Most homes have just a few boxes. Here’s what each one does.', H.cards([
        ['📠', 'Modem', 'Translates the signal on the street line (fibre, cable or phone wire) into normal network data. Often provided by your Internet company (ISP).', 'orange'],
        ['📡', 'Router', 'The boss of the house: Wi-Fi, address giver (DHCP), NAT, firewall and a few cable ports — usually all in one box. Often combined with the modem.', 'teal'],
        ['🕸️', 'Mesh points', 'Little helper routers that pass Wi-Fi along to far rooms, all with one network name.', 'purple'],
        ['🔌', 'Ethernet cables', 'Still the fastest, steadiest link. Great for TVs, consoles and desktop PCs.', 'blue'],
        ['📱', 'Your devices', 'Phones, laptops, TVs, consoles, speakers, light bulbs, doorbells… a typical home has 20+!', 'pink'],
        ['🎈', 'Guest network', 'A separate Wi-Fi for visitors and gadgets, so they can’t peek at your own devices.', 'yellow']
      ]))}

      ${H.section('📍', 'Where should the router live?', '', H.story('High, central and out in the open', 'floor', '0 0 560 300', `
        <p>Wi-Fi is <b>radio</b>, like light from a lamp 💡. Hide the lamp in a cupboard and the room gets dark!</p>
        <p>✅ Put the router <b>in the middle</b> of the home, <b>up high</b> (a shelf), in the open.</p>
        <p>❌ Not on the floor, not in a cupboard, not behind the TV, not next to the microwave, fish tank or a mirror. <b>Water, metal and thick walls</b> soak up Wi-Fi.</p>
        <p>Still a weak room? Add a <b>mesh point</b> halfway, or run a cable there.</p>`))}

      ${H.section('🏎️', 'Speed vs delay: what a speed test shows', 'Two different things, often mixed up.', `
        ${H.vs('', { t: '🛣️ Bandwidth (speed) — Mbps', d: 'How <b>wide</b> the road is: how much data can flow each second. Matters for big downloads and lots of people streaming at once.', c: 'sky' }, { t: '⏱️ Latency (ping) — ms', d: 'How <b>long</b> the road is: how long one tiny message takes to go there and back. Matters for games and video calls.', c: 'orange' })}
        ${H.sketch('units', '0 0 560 210', 'Internet speeds are in <b>bits</b> per second (Mbps). Files are in <b>bytes</b> (MB). 8 bits = 1 byte, so divide by 8!')}
        ${H.widget('⏳ How long will it take?', `
          <label>What are you downloading?
            <select id="hnFile" aria-label="file">
              <option value="5">📸 a photo (5 MB)</option>
              <option value="8">🎵 a song (8 MB)</option>
              <option value="250">📱 an app (250 MB)</option>
              <option value="4000" selected>🎬 an HD movie (4 GB)</option>
              <option value="100000">🎮 a huge game (100 GB)</option>
            </select></label>
          <label>Your Internet speed: <b id="hnSp">100 Mbps</b></label>
          <input type="range" id="hnSpeed" min="0" max="${SPEEDS.length - 1}" value="6" aria-label="speed">
          <div class="kv" id="hnOut"></div>`, 'try it')}
        ${H.table(['Activity', 'Speed it needs (each)', 'Ping that feels good'], [
          ['📧 Email, web, chat', '1–5 Mbps', 'anything'],
          ['📺 HD video', '5 Mbps', 'anything (it buffers)'],
          ['🎞️ 4K video', '15–25 Mbps', 'anything'],
          ['🎥 Video call', '2–4 Mbps up <b>and</b> down', 'under 150 ms'],
          ['🎮 Online games', 'only 3–6 Mbps!', 'under 50 ms ⭐'],
          ['☁️ Cloud gaming', '15–35 Mbps', 'under 40 ms']
        ], 'teal')}`)}

      ${H.vs('Wi-Fi or a cable?', { t: '📶 Wi-Fi', d: 'Freedom to move. Speed drops with distance, walls and busy neighbours.', c: 'sky', pick: 'phones, tablets, laptops on the sofa' }, { t: '🔌 Ethernet cable', d: 'Full speed, lowest ping, no interference. A bit less tidy.', c: 'blue', pick: 'gaming consoles, TVs, desktop PCs, mesh “backhaul”' })}

      ${H.tips('🔐 Lock the front door: home network checklist', [
        'Change the router’s <b>admin password</b> (the one to its settings page) — never leave <i>admin/admin</i>.',
        'Use <b>WPA3</b> (or WPA2) Wi-Fi security with a long password — a short sentence works great.',
        'Turn on <b>automatic updates</b> for the router. Old router software is a favourite target.',
        'Turn off <b>WPS</b> (the push-button pairing) and <b>remote admin</b> unless you need them.',
        'Put visitors and smart gadgets on the <b>guest network</b>.',
        'Restart the router every few months and check which devices are connected — spot strangers!'
      ])}

      ${H.nerd('home network power-ups', `
        <ul>
          <li><b>Bufferbloat</b>: when someone uploads a big file, everyone’s ping jumps, because the router’s queue fills up. Routers with <b>SQM</b> (smart queue management, e.g. fq_codel/CAKE) fix it.</li>
          <li><b>Double NAT</b>: an ISP modem-router plus your own router = two NATs. Games and calls may struggle — put the ISP box in <b>bridge mode</b>.</li>
          <li><b>2.4 GHz channels 1, 6 and 11</b> don’t overlap. 5 GHz and 6 GHz have many more channels and less crowding.</li>
          <li><b>Powerline</b> adapters send network data over your electric wiring; <b>MoCA</b> uses TV coax. Handy when you can’t run Ethernet.</li>
          <li><b>IPv6</b>: many ISPs now give every device a public IPv6 address. Your router’s firewall still blocks uninvited traffic.</li>
          <li>You can choose your <b>DNS server</b> in the router (e.g. your ISP’s, or a public one) — some also block malware or ads for the whole home.</li>
        </ul>`)}

      ${H.fact('Microwave ovens heat food with radio waves at about <b>2.4 GHz</b> — the same band as older Wi-Fi! That’s why Wi-Fi can stutter while popcorn pops. 🍿📶')}
    `,

    init(root) {
      const $ = id => root.querySelector('#' + id);
      const fmtT = s => s < 1 ? 'less than 1 second ⚡' : s < 60 ? `${Math.round(s)} seconds` : s < 3600 ? `${Math.round(s / 60)} minutes` : s < 86400 ? `${(s / 3600).toFixed(1)} hours` : `${(s / 86400).toFixed(1)} days 😴`;
      const upd = () => {
        const mb = +$('hnFile').value, sp = SPEEDS[+$('hnSpeed').value];
        $('hnSp').textContent = sp >= 1000 ? sp / 1000 + ' Gbps' : sp + ' Mbps';
        const real = sp * 0.85; // a bit of overhead
        const secs = (mb * 8) / real;
        $('hnOut').innerHTML = `
          <div><small>in megabytes per second</small><b>${(real / 8).toFixed(real < 8 ? 2 : 1)} MB/s</b></div>
          <div><small>download time</small><b>${fmtT(secs)}</b></div>
          <div><small>4K streams at once</small><b>${Math.floor(real / 25)} 🎞️</b></div>
          <div><small>HD video calls at once</small><b>${Math.floor(real / 4)} 🎥</b></div>`;
      };
      $('hnFile').addEventListener('change', upd); $('hnSpeed').addEventListener('input', upd); upd();
    },

    sketches: {
      floor(d) {
        d.rect(16, 16, 528, 268, { fill: 'yellow', style: 'hachure', gap: 14 });
        d.line(200, 16, 200, 160, { sw: 5 }); d.line(380, 130, 380, 284, { sw: 5 });
        d.circle(290, 150, 230, { stroke: 'mint', dash: [7, 7], sw: 2 });
        d.circle(290, 150, 140, { stroke: 'mint', dash: [7, 7], sw: 2 });
        d.circle(290, 150, 60, { fill: 'mint', style: 'solid' }); d.emoji(290, 150, '📡', 30);
        d.text(290, 205, '✅ middle, high, open', { size: 17, bold: true, color: 'mint' });
        d.emoji(56, 245, '🗄️', 30); d.text(118, 245, '❌ cupboard', { size: 15 });
        d.emoji(70, 55, '🍿', 28); d.text(130, 55, '❌ microwave', { size: 15 });
        d.emoji(500, 52, '🐠', 28); d.text(440, 52, '❌ fish tank', { size: 15 });
        d.emoji(470, 240, '📺', 28); d.text(470, 210, '❌ behind TV', { size: 15 });
        d.mover('〰️', 'M290 150 L470 90', 2.2, { size: 22 });
        d.mover('〰️', 'M290 150 L110 110', 2.6, { size: 22, delay: 0.7 });
      },
      units(d) {
        for (let i = 0; i < 8; i++) d.rect(24 + i * 38, 60, 30, 30, { fill: i % 2 ? 'sky' : 'yellow', style: 'solid', label: i % 3 ? '1' : '0', size: 15 });
        d.text(176, 36, '8 bits (b) …', { size: 18, bold: true });
        d.arrow(340, 75, 400, 75, { color: 'pink' });
        d.rect(410, 45, 120, 60, { fill: 'pink', style: 'solid', label: '1 byte (B)', size: 18, tc: '#fff', bold: true });
        d.text(280, 150, '100 Mbps ÷ 8 = 12.5 MB/s', { size: 24, bold: true, color: 'blue', font: 'mono' });
        d.text(280, 188, 'small b = bits (network speed) · big B = bytes (file size)', { size: 15 });
      }
    },

    scene: {
      ground: [20, 13.4], cam: [0, 11, 11.5], look: [0, 0, 0.2], dur: 15,
      build(st) {
        const W = {};
        st.add(K.at(K.zone(8.4, 9.2, C.yellow, { label: '🛋️ living room', opacity: 0.16, floor: 'wood' }), -0.3, 0, 0));
        st.add(K.at(K.zone(4.0, 5.2, C.sky, { label: '🛏️ bedroom', opacity: 0.24, floor: 'carpet', floorColor: '#8a93ab' }), 5.9, 0, -2.0));
        st.add(K.at(K.zone(3.4, 9.2, C.mint, { label: '🍳 kitchen', opacity: 0.22, floor: 'tile' }), -6.2, 0, 0));
        [[-7.9, -4.6, 7.9, -4.6], [-7.9, -4.6, -7.9, 4.6], [7.9, -4.6, 7.9, 4.6], [-7.9, 4.6, -0.7, 4.6], [0.7, 4.6, 7.9, 4.6],
          [-4.5, -4.6, -4.5, -1.0], [-4.5, 1.0, -4.5, 4.6], [3.9, -4.6, 3.9, 0.6], [3.9, 0.6, 4.5, 0.6], [5.5, 0.6, 7.9, 0.6]]
          .forEach(w => st.add(wall(...w)));
        st.add(K.cloud({ at: CLOUD, s: 0.5, label: '🌐 Internet (your ISP)', labelY: 1.1 }));
        st.add(K.cable([-10, 0.25, -3.9], [-7.5, 0.25, -3.9], { color: C.orange, r: 0.06 }));
        W.modem = st.add(K.modem({ at: [-7.3, 0, -3.9], label: '📠 modem' }));
        W.router = st.add(K.router({ at: R0, color: C.teal, label: '📡 router' }));
        W.wv = K.waves({ color: C.sky, max: 3.4, speed: 0.4 }); W.wv.position.y = 0.6; W.router.add(W.wv); st.add(W.wv);
        W.mrC = st.add(K.cable([-7.1, 0.12, -3.6], [R0[0] - 0.4, 0.12, R0[2]], { color: C.blue, r: 0.035 }));
        W.tv = st.add(K.tv({ at: [-1.2, 0, -3.9], screen: '🎬', label: '📺 TV' }));
        W.tvC = st.add(K.cable([R0[0], 0.1, R0[2] - 0.3], [-1.2, 0.1, -3.7], { color: C.blue, r: 0.035 }));
        W.laptop = st.add(K.laptop({ at: [6.3, 0, -2.7], screen: '📚', label: '💻 laptop' }));
        W.phone = st.add(K.phone({ at: [1.8, 0, 2.2], screen: '💬', label: '📱 phone' }));
        W.printer = st.add(K.printer({ at: [-6.3, 0, 1.6], label: '🖨️ printer' }));
        W.mesh = st.add(K.ap({ at: [4.9, 0, 2.3], color: C.purple, label: '🕸️ mesh point', scale: 0.8 }));
        const mw = K.waves({ color: C.purple, max: 2.4, speed: 0.5 }); mw.position.y = 1.4; W.mesh.add(mw); st.add(mw);
        W.mesh.visible = false;
        W.gzone = st.add(K.at(K.zone(3.6, 1.5, C.pink, { label: '🎈 guest Wi-Fi', opacity: 0.3, lz: 0.7, lx: -2.6 }), 0, 0, 5.5)); W.gzone.visible = false;
        W.gphone = st.add(K.phone({ at: [0, 0, 5.5], color: C.yellow, screen: '👋', label: '🙋 visitor', scale: 0.9 })); W.gphone.visible = false;
        W.bars = st.add(K.label('📶', { size: 0.42, color: C.mint })); W.bars.position.set(6.3, 2.2, -2.7); W.bars.visible = false;
        return W;
      },
      steps: [
        {
          chip: '🏡 Meet it', title: 'Meet your home network 🏡', dur: 15,
          text: 'The Internet arrives from the street into the <b>modem</b> 📠. A cable takes it to the <b>router</b> 📡, which sends each packet to the right device — by <b>cable</b> to the TV, by <b>Wi-Fi</b> to the laptop and phone. A print job never even leaves the house! 🏠',
          async run(s, W) {
            const devs = [W.tv, W.laptop, W.phone, W.printer];
            const em = ['🎬 movie', '📚 homework', '💬 chat', '🖨️ print job'];
            const txt = ['→ TV, by cable 🔌', '→ laptop, by Wi-Fi 📶', '→ phone, by Wi-Fi 📶', 'laptop → printer: stays at home 🏠'];
            let k = 0;
            await s.loop(async () => {
              const j = k++ % 4;
              const p = s.packet({ color: [C.pink, C.sky, C.yellow, C.mint][j], label: em[j], size: 0.26 });
              if (k <= 8) s.log(`${em[j]} ${txt[j]}`);
              if (j === 3) await s.hop(p, [at(W.laptop), RP(W), at(devs[3])], { speed: 5 });
              else await s.hop(p, [...inbound(W), at(devs[j])], { speed: 6.5 });
              s.remove(p);
            }, 0.4);
          }
        },
        {
          chip: '📦 5 jobs', title: 'One box, five jobs 📦', cam: [-1, 9.5, 10], look: [-1.5, 0.8, -1], dur: 26,
          text: 'The home “router” is really <b>five gadgets in one</b>: a <b>Wi-Fi radio</b>, a <b>switch</b> for cables, a <b>DHCP</b> address-giver 🏷️, a <b>NAT</b> that shares one public address 🏰, and a <b>firewall</b> 🧱 that turns away strangers.',
          async run(s, W) {
            const rows = ['📡 Wi-Fi radio', '🔀 switch (cable ports)', '🏷️ DHCP: gives out addresses', '🏰 NAT: shares 1 public address', '🧱 firewall: blocks strangers'];
            const b = s.add(K.board(rows, { title: '📦 one box, five jobs', color: C.teal, w: 3.7 }));
            b.position.set(R0[0] - 2.6, 3.4, R0[2] - 1.4);
            const hi = i => b.userData.set(rows.map((r, j) => (j === i ? { t: '👉 ' + r, c: C.teal, b: 1 } : r)));
            await s.loop(async () => {
              hi(0); s.log('📡 Wi-Fi: talks to phones and laptops by radio');
              let p = s.packet({ color: C.yellow, label: '📶', size: 0.24 });
              await s.hop(p, [RP(W), at(W.phone)], { speed: 4 }); s.remove(p);
              if (!s.alive) return;
              hi(1); s.log('🔀 switch: wired devices plug into the back');
              p = s.packet({ color: C.pink, label: '🔌', size: 0.24 });
              await s.hop(p, [RP(W), at(W.tv)], { speed: 3 }); s.remove(p);
              if (!s.alive) return;
              hi(2); s.log('🏷️ “Can I have an address?” → “Use 192.168.1.23”');
              p = s.packet({ color: C.sky, label: '🙋 address?', size: 0.24 });
              await s.hop(p, [at(W.laptop), RP(W)], { speed: 5 });
              K.relabel(p, '🏷️ 192.168.1.23', { color: C.mint });
              await s.hop(p, [RP(W), at(W.laptop)], { speed: 5 }); s.remove(p);
              if (!s.alive) return;
              hi(3); s.log('🏰 NAT: “from 192.168.1.23” → “from 203.0.113.7” on the way out', '#ffd84f');
              p = s.packet({ color: C.sky, label: 'from 192.168.1.23', size: 0.24 });
              await s.hop(p, [at(W.laptop), RP(W)], { speed: 5 });
              K.relabel(p, 'from 203.0.113.7', { color: C.orange });
              await s.hop(p, [RP(W), MODEM, STREET, CLOUD], { speed: 6 }); s.remove(p);
              if (!s.alive) return;
              hi(4); s.log('🧱 firewall: uninvited visitors are dropped', '#ff9fb8');
              p = s.packet({ color: C.red, label: '😈 knock knock', size: 0.26 });
              await s.hop(p, [CLOUD, STREET, MODEM, [R0[0] - 1.2, 0.95, R0[2] - 0.7]], { speed: 5 });
              K.relabel(p, '🚫 dropped', { color: C.red });
              await s.drop(p); s.remove(p);
            }, 0.8);
          }
        },
        {
          chip: '📍 Placement', title: 'Where you put the router matters 📍', dur: 18,
          text: 'Here the router is hidden in a <b>kitchen cupboard</b> 🗄️, far from the bedroom. The radio waves have to push through the cupboard and <b>walls</b> 🧱, so the laptop gets <b>one weak bar</b> 🐢. Watch what happens when we move the router to the <b>middle of the house, out in the open</b>.',
          async run(s, W) {
            const a = W.router.position.clone();
            s.undoLater(() => W.router.position.copy(a));
            s.show(W.mrC, false); s.show(W.tvC, false);
            W.router.position.set(...RC);
            s.set(W.wv.userData, 'max', 1.3);
            const cup = s.add(K.at(K.box(1.5, 1.3, 1.3, C.brown, { opacity: 0.55 }), RC[0], 0.65, RC[2]));
            const tmp = s.cable([-7.1, 0.12, -3.6], [RC[0], 0.12, RC[2] - 0.5], { color: C.blue, r: 0.035 });
            s.show(W.bars, true); W.bars.userData.set('📶 1 bar 🐢', { color: C.red });
            s.label('🧱 walls soak up Wi-Fi', [3.9, 1.4, -1.6], { size: 0.34, color: C.orange });
            let weak = true;
            s.loop(async () => {
              const p = s.packet({ color: C.sky, label: '📚', size: 0.22 });
              await s.hop(p, [RP(W), at(W.laptop)], { speed: weak ? 1.6 : 5 });
              if (weak && Math.random() < 0.35) { s.log('💥 packet lost on the way — try again…', '#ff9fb8'); await s.drop(p); }
              s.remove(p);
            }, weak ? 0.6 : 0.2);
            await s.sleep(6);
            if (!s.alive) return;
            s.log('🚚 moving the router to the middle of the house…', '#ffd84f');
            await s.fadeOut(cup); s.remove(tmp);
            const b = new T.Vector3(...R0);
            await s.tween(1.8, p => W.router.position.lerpVectors(new T.Vector3(...RC), b, p));
            if (!s.alive) return;
            weak = false;
            s.show(W.mrC, true); s.show(W.tvC, true);
            W.wv.userData.max = 3.4;
            W.bars.userData.set('📶📶 2 bars 🙂', { color: C.orange });
            s.log('🙂 much better! But the bedroom is still behind two walls…', '#2fd6a0');
          }
        },
        {
          chip: '🕸️ Mesh', title: 'Mesh Wi-Fi: helpers that pass it along 🕸️', cam: [2.5, 10, 10.5], look: [2.5, 0, -0.4], dur: 15,
          text: 'For far rooms, add a <b>mesh point</b> 🕸️ halfway. It catches the router’s signal and <b>re-sends</b> it, strong, to the bedroom. All points share <b>one Wi-Fi name</b>, and your phone hops to the nearest one as you walk around. Best trick: link the mesh points with a <b>cable</b> (“wired backhaul”).',
          async run(s, W) {
            s.show(W.mesh, true); s.pop(W.mesh, 0.6);
            s.show(W.bars, true); W.bars.userData.set('📶📶📶 strong 🚀', { color: C.mint });
            s.log('🕸️ mesh point added — same Wi-Fi name everywhere');
            await s.loop(async () => {
              const p = s.packet({ color: C.purple, label: '📚', size: 0.24 });
              await s.hop(p, [...inbound(W), [4.9, 1.6, 2.3], at(W.laptop)], { speed: 6.5 });
              s.remove(p);
            }, 0.3);
          }
        },
        {
          chip: '🎈 Guests', title: 'Guest network: a separate playground 🎈', cam: [0, 10, 12], look: [0, 0, 1], dur: 16,
          text: 'A visitor asks for the Wi-Fi password. Give them the <b>guest network</b> 🎈! They can reach the <b>Internet</b> ✅, but they can’t see your laptop, printer or TV 🚫. Smart gadgets (bulbs, plugs, cameras) are happiest on the guest network too.',
          async run(s, W) {
            s.show(W.gzone, true); s.show(W.gphone, true); s.pop(W.gphone);
            let k = 0;
            await s.loop(async () => {
              const g = at(W.gphone, 0.9);
              if (k++ % 2 === 0) {
                const p = s.packet({ color: C.mint, label: '🌐 video site', size: 0.24 });
                await s.hop(p, [g, RP(W), MODEM, STREET, CLOUD], { speed: 6 });
                s.remove(p); s.log('✅ guest → Internet: allowed', '#2fd6a0');
              } else {
                const p = s.packet({ color: C.red, label: '👀 printer?', size: 0.24 });
                await s.hop(p, [g, RP(W), [-3.6, 0.95, 0.8]], { speed: 5 });
                K.relabel(p, '🚫 home devices are hidden', { color: C.red });
                s.log('🚫 guest → your devices: blocked', '#ff9fb8');
                await s.sleep(0.6); await s.drop(p); s.remove(p);
              }
            }, 0.5);
          }
        },
        {
          chip: '🏎️ Speed test', title: 'Speed vs delay: what a speed test measures 🏎️', cam: [-2.5, 9, 10.5], look: [-3, 0.8, -1], dur: 18,
          text: 'A speed test does three things. <b>Ping</b> 🏓 sends one tiny message and times the round trip. <b>Download</b> ⬇️ pours in as much as possible for a few seconds. <b>Upload</b> ⬆️ does the same the other way. Speed = how <b>wide</b> the road is. Ping = how <b>long</b> it is.',
          async run(s, W) {
            const b = s.add(K.board(['🏓 ping: …', '⬇️ download: …', '⬆️ upload: …'], { title: '🏎️ speed test', color: C.orange, w: 3.0 }));
            b.position.set(-5.3, 3.5, -1.0);
            const res = { ping: '…', dn: '…', up: '…' };
            const show = () => b.userData.set([`🏓 ping: ${res.ping}`, `⬇️ download: ${res.dn}`, `⬆️ upload: ${res.up}`]);
            const ph = at(W.phone);
            await s.loop(async () => {
              res.ping = res.dn = res.up = '…'; show();
              for (let i = 0; i < 2 && s.alive; i++) {
                const p = s.packet({ color: C.yellow, label: '🏓', size: 0.24 });
                await s.hop(p, [ph, RP(W), MODEM, STREET, CLOUD], { speed: 9 });
                await s.hop(p, [CLOUD, STREET, MODEM, RP(W), ph], { speed: 9 }); s.remove(p);
                res.ping = `${11 + i * 2} ms`; show();
              }
              s.log('🏓 one round trip ≈ 12 ms (that’s the “long road” part)');
              const lanes = [-0.5, -0.25, 0, 0.25, 0.5];
              const t0 = Date.now();
              while (s.alive && Date.now() - t0 < 3500) {
                lanes.forEach(dz => {
                  (async () => {
                    const p = s.packet({ color: C.sky, size: 0.18 });
                    await s.hop(p, [[CLOUD[0], CLOUD[1], CLOUD[2] + dz], [STREET[0], 0.5, STREET[2] + dz], [MODEM[0], 0.9, MODEM[2] + dz], [RP(W)[0], 0.9, RP(W)[2] + dz], ph], { speed: 9 });
                    s.remove(p);
                  })();
                });
                res.dn = `${Math.min(250, Math.round((Date.now() - t0) / 12))} Mbps`; show();
                await s.sleep(0.22);
              }
              res.dn = '250 Mbps'; show(); s.log('⬇️ 5 lanes at once = a WIDE road');
              const t1 = Date.now();
              while (s.alive && Date.now() - t1 < 2500) {
                const p = s.packet({ color: C.pink, size: 0.18 });
                s.hop(p, [ph, RP(W), MODEM, STREET, CLOUD], { speed: 9 }).then(() => s.remove(p));
                res.up = `${Math.min(20, Math.round((Date.now() - t1) / 120))} Mbps`; show();
                await s.sleep(0.5);
              }
              res.up = '20 Mbps'; show(); s.log('⬆️ upload is often narrower than download', '#ffd84f');
              await s.sleep(3);
            }, 0.5);
          }
        },
        {
          chip: '🔐 Lock it', title: 'Lock the front door 🔐', cam: [-2, 9.5, 10], look: [-2, 0.8, -1], dur: 17,
          text: 'Bad bots scan the Internet all day for routers with <b>default passwords</b> and <b>old software</b>. A few minutes in the router’s settings page makes yours a tough nut: new admin password, <b>WPA3</b> Wi-Fi, <b>auto-updates</b>, WPS and remote admin <b>off</b>.',
          async run(s, W) {
            const items = ['🔑 new admin password', '📶 WPA3 Wi-Fi + long password', '🔄 automatic updates ON', '🚫 WPS & remote admin OFF', '🎈 guests & gadgets on guest Wi-Fi'];
            const b = s.add(K.board(items.map(t => '⬜ ' + t), { title: '🔐 router settings', color: C.teal, w: 3.8 }));
            b.position.set(-4.4, 3.5, -0.8);
            const sh = s.add(K.at(K.shield({ color: C.mint }), R0[0], 2.4, R0[2])); sh.scale.setScalar(0.001);
            for (let i = 1; i <= items.length && s.alive; i++) {
              await s.sleep(0.9);
              b.userData.set(items.map((t, j) => (j < i ? { t: '✅ ' + t, c: C.mint, b: 1 } : '⬜ ' + t)));
            }
            if (!s.alive) return;
            sh.scale.setScalar(0.6); s.pop(sh); s.spin(sh, 1);
            await s.loop(async () => {
              const tries = ['😈 admin / admin?', '😈 old bug #123?', '😈 WPS PIN 12345?'];
              const p = s.packet({ color: C.red, label: tries[Math.floor(Math.random() * 3)], size: 0.26 });
              await s.hop(p, [CLOUD, STREET, MODEM, [R0[0] - 1.1, 0.95, R0[2] - 0.6]], { speed: 5 });
              K.relabel(p, '🚫 nope!', { color: C.red });
              s.log('🛡️ attack bounced off', '#2fd6a0');
              await s.drop(p); s.remove(p);
            }, 0.8);
          }
        }
      ]
    },

    quiz: [
      { q: 'Your bedroom Wi-Fi is weak. What helps most?', o: ['Put the router in a cupboard', 'Move the router to the middle of the home, or add a mesh point', 'Turn the TV off', 'Use a longer password'], a: 1, why: 'Central, high and open — or a mesh helper halfway.' },
      { q: 'Your plan says “100 Mbps”. Roughly how many megabytes per second is that?', o: ['100 MB/s', '12.5 MB/s', '800 MB/s', '1 MB/s'], a: 1, why: '8 bits make a byte, so divide by 8.' },
      { q: 'For online games, which number matters most?', o: ['Download speed', 'Ping (latency)', 'Router colour', 'Upload speed'], a: 1, why: 'Games send small messages that must arrive FAST — low ping wins.' },
      { q: 'Why give visitors the guest Wi-Fi?', o: ['It’s faster', 'They get Internet but can’t see your own devices', 'It’s free', 'It blocks ads'], a: 1, why: 'Guest networks keep visitors and gadgets separate from your stuff.' },
      { q: 'Which is the best first step to secure a router?', o: ['Change the default admin password and turn on updates', 'Paint it', 'Unplug the modem', 'Rename the Wi-Fi to “Hidden”'], a: 0, why: 'Default passwords and old software are what attackers look for.' }
    ]
  });
})();
