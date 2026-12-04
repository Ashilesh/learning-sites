(function () {
  'use strict';
  const NET = window.NET, K = NET.K, C = K.C || {};
  const T = window.THREE;

  // a desktop tower with a glass side so we can peek at the network card
  function openTower() {
    const g = new T.Group(), col = C.dark;
    g.add(K.at(K.box(2.0, 2.2, 0.05, col), 0, 1.1, -0.5));
    g.add(K.at(K.box(2.0, 0.05, 1.0, col), 0, 2.2, 0));
    g.add(K.at(K.box(2.0, 0.05, 1.0, col), 0, 0.025, 0));
    g.add(K.at(K.box(0.05, 2.2, 1.0, C.blue), -1.0, 1.1, 0));
    g.add(K.at(K.box(0.05, 2.2, 1.0, C.steel), 1.0, 1.1, 0));
    g.add(K.at(K.cyl(0.08, 0.08, 0.04, C.mint, { seg: 12 }), -1.04, 1.9, 0.2)).children;
    const glass = new T.Mesh(new T.BoxGeometry(2.0, 2.2, 0.02), K.mat(C.sky, { opacity: 0.12 }));
    glass.position.set(0, 1.1, 0.5); K.ink(glass); g.add(glass);
    // motherboard + parts
    g.add(K.at(K.box(1.75, 1.85, 0.04, 0x2e7d4f), 0.05, 1.15, -0.45));
    g.add(K.at(K.box(0.36, 0.36, 0.06, C.grey), 0.1, 1.55, -0.4));
    const fan = K.at(K.cyl(0.24, 0.24, 0.08, C.steel, { seg: 16 }), 0.1, 1.55, -0.32); fan.rotation.x = Math.PI / 2; g.add(fan);
    const blades = K.at(K.box(0.42, 0.05, 0.02, C.white, { ink: false }), 0.1, 1.55, -0.27); g.add(blades);
    blades.userData.tick = (t) => { blades.rotation.z = t * 12; };
    [0.55, 0.66].forEach(x => g.add(K.at(K.box(0.06, 0.62, 0.12, C.yellow), x, 1.5, -0.37)));
    g.add(K.at(K.box(1.25, 0.24, 0.45, C.ink), 0.05, 0.95, -0.2));
    [-0.25, 0.3].forEach(x => { const f = K.at(K.cyl(0.14, 0.14, 0.03, C.steel, { seg: 14 }), x, 0.82, -0.2); g.add(f); });
    g.add(K.at(K.box(0.55, 0.42, 0.85, C.grey), -0.65, 0.26, 0));
    // NIC — the star of the show
    const nic = new T.Group(); nic.position.set(0.45, 0.55, -0.22);
    nic.add(K.box(0.85, 0.04, 0.42, C.purple));
    nic.add(K.at(K.box(0.2, 0.05, 0.2, C.ink), -0.1, 0.04, 0));
    nic.add(K.at(K.box(0.05, 0.3, 0.42, C.grey), 0.5, 0.1, 0));
    nic.add(K.at(K.box(0.12, 0.12, 0.14, C.ink), 0.58, 0.1, 0));
    nic.add(K.led(C.lime, 0.58, 0.2, 0.09, 0.04));
    g.add(nic);
    g.userData.nic = nic;
    return g;
  }

  NET.chapter({
    id: 'hardware', title: 'The Hardware Gang', short: 'The Hardware Gang', emoji: '🧰', color: 'orange', level: 'Beginner', mins: 10,
    blurb: 'Meet the real gadgets: network cards, cables, switches, routers, modems and Wi-Fi access points — and what each one does.',
    eli5: 'To build a network you need a few helpers: a <b>network card</b> (the computer’s mouth and ears), <b>cables</b> (the roads), a <b>switch</b> (the hallway helper who delivers notes inside your house), a <b>router</b> (the post office that sends letters to other towns) and a <b>modem</b> (the translator that talks to your internet company).',

    body: H => `
      ${H.scene('Open up a real PC and follow the wires', 'Start inside the computer, then follow the cable all the way out to the Internet company.')}

      ${H.section('🦸', 'Meet the gang', 'Every gadget has one main job. Learn the job and you understand the gadget.', H.cards([
        ['🟣', 'NIC (Network card)', 'Inside every device. Turns data into electric, light or radio signals. Has a forever name tag: the <b>MAC address</b>.', 'purple'],
        ['🔌', 'Ethernet cable', 'Copper wires twisted in pairs. Reliable and fast (1–10 Gbps) for up to 100 m.', 'blue'],
        ['✨', 'Fibre-optic cable', 'Glass thinner than a hair carrying <b>light</b>. Crazy fast, goes for kilometres.', 'yellow'],
        ['🔀', 'Switch', 'Connects devices <b>inside</b> one network and delivers each frame only to the right port.', 'teal'],
        ['🧭', 'Router', 'Connects <b>different</b> networks and picks the road for each packet.', 'orange'],
        ['📠', 'Modem / ONT', 'Translator between your home and your Internet company’s line (cable, DSL, fibre).', 'grey'],
        ['📡', 'Access point', 'A radio station for Wi-Fi so wireless devices can join.', 'sky'],
        ['🧱', 'Firewall', 'A guard that checks traffic and blocks what is not allowed.', 'red'],
        ['📢', 'Hub (retired)', 'Old gadget that shouted every message to everyone. Replaced by switches.', 'pink'],
        ['🖥️', 'Server', 'A computer whose job is to answer requests, 24/7, usually in a data centre.', 'mint']
      ]))}

      ${H.section('🎁', 'Your home router is 5 gadgets in one box', 'That little box with antennas is secretly a whole team.', H.sketch('router5', '0 0 560 270', 'Router + switch + Wi-Fi access point + firewall + address-giver (DHCP) — all in one plastic box.'))}

      ${H.section('🧵', 'What is inside the cables?', '', H.sketch('cables', '0 0 560 270', 'Copper uses electricity on twisted pairs (twisting cancels noise). Fibre bounces light down a glass core.'))}

      ${H.table(['Cable / link', 'Carries', 'Typical speed', 'Max length', 'Used for'], [
        ['Cat5e Ethernet', '⚡ electricity', '1 Gbps', '100 m', 'Older homes & offices'],
        ['Cat6 / Cat6a', '⚡ electricity', '1–10 Gbps', '55–100 m', 'Modern homes, offices'],
        ['Coaxial', '⚡ electricity', 'up to ~1–2 Gbps (cable internet)', 'hundreds of m', 'Cable TV / internet'],
        ['Multi-mode fibre', '💡 light', '10–100 Gbps', '~300–500 m', 'Inside buildings & data centres'],
        ['Single-mode fibre', '💡 light', '100 Gbps – Tbps', 'up to 80+ km (and across oceans with repeaters)', 'ISPs, undersea cables'],
        ['Wi-Fi 6/7', '📻 radio', 'hundreds of Mbps – few Gbps', '~30–50 m indoors', 'Phones, laptops']
      ], 'orange')}

      ${H.tips('Best practices for home & small office', [
        'Use a <b>cable</b> for things that sit still and need speed: gaming PC, TV, console, work desk.',
        'Put the router <b>high and central</b>, not in a cupboard or behind the TV.',
        'Out of ports? Add a cheap <b>switch</b> — not a hub.',
        '<b>Change the default admin password</b> and update the router firmware.',
        'Label both ends of every cable. Future-you says thanks. 🏷️',
        'Buy <b>Cat6</b> for new cabling; it is cheap and future-proof.'
      ])}

      ${H.nerd('Ethernet frames, PoE, SFPs and smart switches', `
        <p>A switch moves <b>frames</b> (layer 2). Every Ethernet frame looks like this:</p>
        ${H.table(['Field', 'Size', 'What it is'], [
          ['Preamble + SFD', '8 B', '"wake up!" pattern to sync clocks'],
          ['Destination MAC', '6 B', 'who should receive it'],
          ['Source MAC', '6 B', 'who sent it (switches learn from this!)'],
          ['EtherType', '2 B', 'what is inside — 0x0800 = IPv4, 0x86DD = IPv6, 0x0806 = ARP'],
          ['Payload', '46–1500 B', 'the actual packet (MTU = 1500 bytes)'],
          ['FCS (CRC)', '4 B', 'checksum to detect damaged frames']
        ], 'purple')}
        <ul>
          <li><b>How a switch learns</b>: it reads the <i>source</i> MAC of every frame and remembers "this MAC lives on port 3" in its MAC table. Unknown destination? It floods once, then learns.</li>
          <li><b>Managed switches</b> add VLANs, port mirroring, link aggregation (LACP), QoS and Spanning Tree (prevents loops).</li>
          <li><b>Layer-3 switch</b>: a switch that can also route between VLANs at hardware speed.</li>
          <li><b>PoE</b> (Power over Ethernet) sends power down the same cable — perfect for cameras, phones, Wi-Fi APs.</li>
          <li><b>SFP/SFP+/QSFP</b> are pluggable modules so one switch can speak copper or different kinds of fibre.</li>
          <li><b>Full duplex</b>: send and receive at the same time. Hubs were half-duplex and had collisions (CSMA/CD).</li>
        </ul>`)}

      ${H.fact('A single modern fibre can carry over <b>100 terabits per second</b> by sending many colours (wavelengths) of light at once. That is like downloading thousands of HD movies every second — through a strand thinner than your hair.')}
    `,

    sketches: {
      router5(d) {
        d.rect(30, 40, 500, 200, { fill: 'orange', style: 'hachure', gap: 10, fw: 1.2 });
        d.text(280, 22, '📶 "Router" (what you see)', { size: 20, bold: true });
        const parts = [['🧭', 'Router', 'picks roads', 'orange'], ['🔀', 'Switch', 'LAN ports', 'teal'], ['📡', 'Wi-Fi AP', 'radio', 'sky'], ['🧱', 'Firewall', 'guard', 'red'], ['🏷️', 'DHCP', 'gives IPs', 'mint']];
        parts.forEach(([e, n, s, c], i) => {
          const x = 80 + i * 100;
          d.circle(x, 130, 82, { fill: c, style: 'solid', rough: 0.9, cls: 'bob' });
          d.emoji(x, 122, e, 32);
          d.text(x, 196, n, { size: 18, bold: true });
          d.text(x, 218, s, { size: 15 });
        });
      },
      cables(d) {
        d.text(140, 20, 'Ethernet (copper)', { size: 20, bold: true, color: 'blue' });
        d.circle(140, 140, 190, { fill: 'grey', style: 'hachure', gap: 9 });
        const pc = ['orange', 'mint', 'blue', '#a0704a'];
        pc.forEach((c, i) => {
          const a = (i / 4) * Math.PI * 2 + 0.6, x = 140 + Math.cos(a) * 46, y = 140 + Math.sin(a) * 46;
          d.circle(x - 11, y, 26, { fill: c, style: 'solid', rough: 0.6 });
          d.circle(x + 11, y, 26, { fill: 'white', style: 'solid', rough: 0.6, stroke: c });
        });
        d.text(140, 256, '4 twisted pairs = 8 wires', { size: 16 });
        d.text(420, 20, 'Fibre (light)', { size: 20, bold: true, color: 'orange' });
        d.rect(300, 100, 240, 80, { fill: 'yellow', style: 'hachure', gap: 8 });
        d.rect(300, 120, 240, 40, { fill: 'white', style: 'solid', rough: 0.6 });
        d.path('M300 140 L330 122 L370 158 L410 122 L450 158 L490 122 L530 158', { stroke: 'pink', sw: 2.5, rough: 0.4 });
        d.mover('✨', 'M300 140 L330 122 L370 158 L410 122 L450 158 L490 122 L530 158', 2, { size: 20 });
        d.text(420, 206, 'light bounces inside the glass core', { size: 16 });
        d.text(420, 230, '(total internal reflection)', { size: 15, color: 'purple' });
      }
    },

    scene: {
      ground: [23, 12], cam: [0, 8.5, 13], look: [-0.5, 0.6, 0], dur: 11,
      build(st) {
        const W = {};
        W.tower = st.add(K.at(openTower(), -7.2, 0, 0)); W.tower.scale.setScalar(1.3);
        W.nic = W.tower.userData.nic;
        W.nicTag = K.tag(W.nic, '🟣 NIC = network card', 0.75, { color: C.purple, size: 0.3 });
        W.sw = st.add(K.sw({ at: [-3.2, 0, 0], label: '🔀 Switch', labelY: 0.7 }));
        W.hub = st.add(K.sw({ at: [-3.2, 0, 0], color: C.pink, label: '📢 Hub', labelY: 0.7 })); W.hub.visible = false;
        W.lap = st.add(K.laptop({ at: [-3.2, 0, -3.1], label: '💻 Laptop', screen: '📄' }));
        W.pc2 = st.add(K.pc({ at: [-3.4, 0, 3.0], label: '🖥️ PC 2', tower: false, color: C.mint, screen: '🎨' }));
        W.router = st.add(K.router({ at: [0.2, 0, 0], label: '🧭 Router' }));
        W.modem = st.add(K.modem({ at: [3, 0, 0], label: '📠 Modem / ONT' }));
        W.isp = st.add(K.building({ at: [8, 0, 0], label: '🏢 Internet company (ISP)', color: C.sky, h: 3.2 }));
        W.phone = st.add(K.phone({ at: [1.6, 0, 3.2], label: '📱 Phone (Wi-Fi)' }));
        W.wifi = st.add(K.at(K.waves({ color: C.sky, max: 3.4 }), 0.2, 0.35, 0));
        const y = 0.07;
        W.cNic = st.add(K.cable([-5.6, 0.72, -0.29], [-3.95, y, 0], { points: [[-5.15, 0.1, -0.25]], color: C.blue }));
        W.cLap = st.add(K.cable([-3.2, y, -0.3], [-3.2, y, -2.7], { color: C.blue }));
        W.cPc2 = st.add(K.cable([-3.2, y, 0.3], [-3.3, y, 2.7], { color: C.blue }));
        W.cSR = st.add(K.cable([-2.45, y, 0], [-0.32, y, 0], { color: C.blue }));
        W.cRM = st.add(K.cable([0.72, y, 0], [2.84, y, 0], { color: C.blue }));
        W.cFib = st.add(K.cable([3.16, 0.1, 0], [7.28, 0.1, 0], { color: C.yellow, r: 0.06 }));
        W.wPh = K.curve([0.2, 0.4, 0], [1.6, 0.6, 3.0], { arc: 1.1 });
        st.add(K.at(K.tree(), 5.5, 0, -3.5), K.at(K.tree({ s: 1.2 }), 10, 0, 3), K.at(K.tree({ s: 0.8 }), -10, 0, -4));
        return W;
      },
      tick(t, dt, W) { if (W.wifi) W.wifi.visible = true; },
      steps: [
        {
          chip: '1 · Inside a PC', title: 'Peek inside a computer 🔍', cam: [-4.6, 3.6, 5.6], look: [-6.9, 1.3, 0], dur: 10,
          text: 'Through the glass you can see the brain (CPU 🧠 with its fan), memory sticks (RAM) and the graphics card. The <b style="color:var(--purple)">purple card</b> is the <b>NIC — Network Interface Card</b>. It turns data into signals on the wire. Every NIC is born with a unique name tag called a <b>MAC address</b>, like <code>3C:22:FB:7A:10:9E</code>.',
          async run(s, W) {
            s.pulse(W.nic, 0.25, 5);
            const mac = s.label('🏷️ MAC: 3C:22:FB:7A:10:9E', [-6.4, 2.2, 0.8], { color: C.purple, size: 0.32 });
            s.log('NIC found ✔  link: 1 Gbps, full duplex');
            s.log('MAC address: 3C:22:FB:7A:10:9E  (first half = maker, second half = serial)');
            await s.loop(async () => { await s.send({ color: C.yellow, size: 0.22, label: '⚡' }, [W.cNic], { lift: 0.18 }); }, 0.4);
          }
        },
        {
          chip: '2 · Cables', title: 'Cables are the roads 🛣️', cam: [0, 5.5, 7.5], look: [0, 0.3, 0], dur: 10,
          text: '<b>Blue Ethernet cables</b> carry <b>electricity</b>: tiny voltage changes mean 1s and 0s. The <b style="color:#e0a800">yellow fibre</b> to the Internet company carries <b>flashes of light</b> — faster, and it can go for kilometres without fading.',
          async run(s, W) {
            const bits = (curve, col, speed, n) => s.loop(async () => {
              for (let i = 0; i < n && s.alive; i++) {
                const b = s.add(K.bit(i % 2, { on: col, off: col }));
                s.along(b, curve, curve.getLength ? curve.getLength() / speed : 1, { lift: 0.08 }).then(() => s.remove(b));
                await s.sleep(0.18);
              }
            }, 0.2);
            bits(W.cSR.userData.curve, C.yellow, 3, 6);
            bits(W.cRM.userData.curve, C.yellow, 3, 6);
            bits(W.cFib.userData.curve, 0xffffff, 9, 10);
            s.label('⚡ copper = electricity', [-1.4, 1.0, 0.8], { color: C.blue, size: 0.34 });
            s.label('💡 fibre = light', [5.2, 1.0, 0.8], { color: C.orange, size: 0.34 });
          }
        },
        {
          chip: '3 · Switch', title: 'The switch: a smart mail sorter 🔀', cam: [-1.5, 6.5, 7], look: [-3.4, 0.4, 0], dur: 11,
          text: 'The computer sends a frame to the <b>laptop</b>. The switch reads the <b>destination MAC</b>, checks its memory table, and sends it <b>only</b> out of the laptop’s port. Quiet, private and fast! 🤫',
          async run(s, W) {
            const board = s.add(K.board([{ t: 'port 1 → 3C:22:FB… 🖥️', b: 1 }, 'port 2 → A4:5E:60… 💻', 'port 3 → 7C:11:2B… 🖥️2', 'port 4 → 00:1A:2B… 🧭'], { title: '🔀 Switch memory (MAC table)', color: C.teal, w: 3.4 }));
            board.position.set(-3.2, 2.4, -0.6);
            s.pulse(W.sw, 0.1);
            await s.loop(async () => {
              s.log('frame  to: A4:5E:60 (laptop)  from: 3C:22:FB (PC)');
              await s.send({ color: C.yellow, label: '→ 💻 laptop' }, [W.cNic], { speed: 4 });
              s.log('switch: A4:5E:60 lives on port 2 → send ONLY there ✅', '#2fd6a0');
              await s.send({ color: C.yellow, label: '→ 💻 laptop' }, [W.cLap], { speed: 3 });
              K.setScreen(W.lap, '📨'); await s.sleep(0.8); K.setScreen(W.lap, '📄');
            }, 1);
          }
        },
        {
          chip: '4 · Old hub', title: 'The hub: the noisy shouter 📢', cam: [-1.5, 6.5, 7], look: [-3.4, 0.4, 0], dur: 11,
          text: 'Before switches we had <b>hubs</b>. A hub is not smart: it copies every message to <b>everyone</b>. The laptop keeps it, but PC 2 has to look and throw it away 🤷. Slow, crowded and not private — that is why hubs retired.',
          async run(s, W) {
            s.show(W.sw, false); s.show(W.hub, true);
            await s.loop(async () => {
              s.log('hub: got a frame… I don’t know who is who, COPY TO ALL! 📢', '#ff9fb8');
              await s.send({ color: C.yellow, label: '→ 💻' }, [W.cNic], { speed: 4 });
              const a = s.send({ color: C.yellow, label: '→ 💻' }, [W.cLap], { speed: 3 });
              const b = s.send({ color: C.yellow, label: '→ 💻 ??' }, [W.cPc2], { speed: 3, keep: true });
              const c = s.send({ color: C.yellow, label: '→ 💻 ??' }, [W.cSR], { speed: 3, keep: true });
              await a;
              const pb = await b, pc = await c;
              const n1 = s.label('🤷 not for me', [-3.4, 2.4, 3], { color: C.pink, size: 0.34 });
              const n2 = s.label('🙄 not mine', [0.2, 1.9, 0], { color: C.pink, size: 0.34 });
              await Promise.all([s.fadeOut(pb), s.fadeOut(pc)]);
              await s.sleep(1); s.remove(n1); s.remove(n2);
            }, 0.8);
          }
        },
        {
          chip: '5 · Router', title: 'The router: your post office 🧭', cam: [0, 6.5, 8], look: [-0.8, 0.4, 0], dur: 10,
          text: 'A switch only knows <b>your</b> network. To reach a website, the packet goes to the <b>router</b>, which connects your home network to <b>other</b> networks and decides which way each packet should go.',
          async run(s, W) {
            s.pulse(W.router, 0.12);
            await s.loop(async () => {
              s.log('packet to 93.184.216.34 — not in my house!');
              await s.send({ color: C.orange, label: '🌍 to: cats.example' }, [W.cNic, W.cSR], { speed: 4.5 });
              const think = s.label('🤔 not local → send to Internet!', [0.2, 2.1, 0], { color: C.orange, size: 0.34 });
              await s.sleep(0.9); s.remove(think);
              await s.send({ color: C.orange, label: '🌍 to: cats.example' }, [W.cRM], { speed: 4 });
            }, 0.6);
          }
        },
        {
          chip: '6 · Modem', title: 'The modem: the translator 📠', cam: [5, 5.5, 7], look: [5, 0.6, 0], dur: 10,
          text: 'Your Internet company’s line speaks a different "language" (light in fibre, radio on cable, tones on phone lines). The <b>modem</b> (or <b>ONT</b> for fibre) translates packets into that signal and back — that’s what <b>mo</b>dulator-<b>dem</b>odulator means!',
          async run(s, W) {
            await s.loop(async () => {
              await s.send({ color: C.orange, label: '📦 packet' }, [W.cRM], { speed: 4 });
              s.log('modem: packet → light pulses 💡💡💡');
              const sends = [];
              for (let i = 0; i < 8; i++) { const b = s.add(K.bit(i % 2, { on: 0xffffff, off: C.yellow })); sends.push(s.along(b, W.cFib, 1.2, { lift: 0.08, ease: K.E.lin }).then(() => s.remove(b))); await s.sleep(0.1); }
              await Promise.all(sends);
              s.pulse(W.isp, 0.05);
              await s.sleep(0.4);
              s.log('reply arrives as light → modem turns it back into packets');
              const back = [];
              for (let i = 0; i < 8; i++) { const b = s.add(K.bit(i % 2, { on: 0xffffff, off: C.mint })); back.push(s.along(b, W.cFib, 1.2, { lift: 0.08, reverse: true, ease: K.E.lin }).then(() => s.remove(b))); await s.sleep(0.1); }
              await Promise.all(back);
              await s.send({ color: C.mint, label: '🐱 reply' }, [[W.cRM, true]], { speed: 4 });
            }, 0.6);
          }
        },
        {
          chip: '7 · Wi-Fi', title: 'The access point: Wi-Fi radio 📡', cam: [1.5, 5.5, 8.5], look: [0.8, 0.5, 1.4], dur: 10,
          text: 'No cable for the phone? The router’s built-in <b>access point</b> shouts packets as <b>radio waves</b> 📻 and listens for replies. Same packets, invisible road.',
          async run(s, W) {
            await s.loop(async () => {
              await s.send({ color: C.sky, label: '📶 cat video' }, [W.wPh], { speed: 3, lift: 0.1 });
              K.setScreen(W.phone, '🐱');
              await s.send({ color: C.pink, label: '❤️ like' }, [[W.wPh, true]], { speed: 3, lift: 0.1 });
            }, 0.5);
            s.undoLater(() => K.setScreen(W.phone, '📱'));
          }
        }
      ]
    },

    quiz: [
      { q: 'Which gadget inside your computer connects it to the network?', o: ['The CPU', 'The NIC (network card)', 'The fan', 'The keyboard'], a: 1, why: 'The Network Interface Card turns data into signals. It has a unique MAC address.' },
      { q: 'A switch sends a frame…', o: ['To everyone', 'Only to the port where the destination lives', 'Back to the sender', 'To the Internet'], a: 1, why: 'Switches learn which MAC is on which port and deliver privately. Hubs shout to everyone.' },
      { q: 'Which gadget connects your home network to other networks?', o: ['Router', 'Hub', 'Printer', 'Monitor'], a: 0, why: 'Routers join different networks and pick the path for each packet.' },
      { q: 'Fibre-optic cables carry data as…', o: ['Water', 'Sound', 'Light', 'Magic'], a: 2, why: 'Flashes of light inside glass — very fast and over very long distances.' }
    ]
  });
})();
