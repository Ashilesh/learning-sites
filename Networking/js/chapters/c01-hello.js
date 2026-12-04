(function () {
  'use strict';
  const NET = window.NET, K = NET.K, C = K.C || {};

  NET.chapter({
    id: 'hello', title: 'Hello, Network!', short: 'Hello, Network!', emoji: '👋', color: 'pink', level: 'Beginner', mins: 8,
    blurb: 'What a computer network is, why it is magic, and the five ingredients every network needs.',
    eli5: 'A network is when computers <b>hold hands</b> so they can talk. Your tablet, the TV, a game console and a giant computer far away can send each other little messages — like passing notes in class, but <b>millions of times per second!</b>',

    body: H => `
      ${H.scene('Your first network, in 3D', 'Drag to spin. Press <b>Next ▶</b> to watch the devices meet, connect and start chatting.')}

      ${H.section('📝', 'It is just like passing notes', 'The oldest network in the world is a classroom.', H.story('Passing notes in class', 'notes', '0 0 520 300', `
        <p>Ana wants to send a note to Leo. She writes <b>"To: Leo, From: Ana"</b> on the outside and passes it to her neighbour, who passes it on, until it reaches Leo.</p>
        <p>Computers do <b>exactly this</b>: the note is the <span class="hl">data</span>, the label is the <span class="hl">address</span>, and the kids passing it along are the <span class="hl">network devices</span>.</p>`))}

      ${H.section('🧩', 'The 5 ingredients of every network', 'Whether it is two phones or the whole Internet, you always need these:', H.flow([
        ['💻', 'Devices', 'computers, phones, printers — called <i>nodes</i>'],
        ['🔌', 'Links', 'cables or radio waves that carry signals'],
        ['🏷️', 'Addresses', 'so each message knows where to go'],
        ['📦', 'Packets', 'data chopped into small labelled pieces'],
        ['📜', 'Rules (protocols)', 'agreed manners: how to say hi, ask, reply, bye']
      ], 'pink'))}

      ${H.section('✨', 'What can networks do?', 'Pretty much everything you love about modern life runs on a network.', H.cards([
        ['💬', 'Chat & video calls', 'Talk to grandma across the planet, face to face, for free.', 'pink'],
        ['🎮', 'Play together', 'Race, build and battle with friends in other cities.', 'purple'],
        ['📺', 'Stream shows & music', 'Movies arrive piece by piece <b>while</b> you watch them.', 'orange'],
        ['🛒', 'Shop & pay', 'Order pizza, pay with a tap, track the delivery bike.', 'yellow'],
        ['🏥', 'Help doctors', 'X-rays travel to a specialist in another country in seconds.', 'mint'],
        ['🏠', 'Smart homes', 'Lights, doorbells and thermostats talk to your phone.', 'teal'],
        ['🖨️', 'Share things', 'One printer, one internet connection, many people.', 'sky'],
        ['🚦', 'Run cities', 'Traffic lights, trains, maps and ride apps stay in sync.', 'blue'],
        ['🛰️', 'Explore space', 'Rovers on Mars send photos home over a space network.', 'red']
      ]))}

      ${H.section('🌍', 'A network of networks', 'Your home network joins your school, your city and the world. That giant web is the Internet.', H.sketch('netnet', '0 0 560 280', 'Every home, school and office is its own little network. The Internet glues them all together.'))}

      ${H.section('🛣️', 'Two words you will hear a lot', 'Speed on the Internet has two different meanings.', H.sketch('bwlat', '0 0 560 300', '<b>Bandwidth</b> = how wide the pipe is (how much at once). <b>Latency</b> = how long one trip takes.'))}

      ${H.section('🤝', 'Two ways to organise a network', '', H.sketch('cs', '0 0 560 250', 'Client–server: everyone asks one helper. Peer-to-peer: friends help each other directly.'))}
      ${H.vs('', { t: '🏢 Client–Server', c: 'blue', d: 'Clients (your apps) ask; a server answers. Websites, email, banking and most games work like this.', pick: 'you need one source of truth, security and control.' },
        { t: '🧑‍🤝‍🧑 Peer-to-Peer (P2P)', c: 'pink', d: 'Every device is both client and server and shares directly. File sharing, some video calls, blockchains.', pick: 'you want no single point of failure and want to share load between users.' })}

      ${H.tips('Good habits from day one', [
        'Think of data as <b>packets with labels</b>, not one big blob — it explains almost everything later.',
        'Remember <b>bandwidth ≠ latency</b>: a fat pipe can still be slow to respond.',
        '<b>Bits vs Bytes</b>: internet speeds use bits (Mbps). Divide by 8 to get Megabytes per second.',
        'Every network needs <b>rules everyone agrees on</b> — that is what protocols are.'
      ])}

      ${H.nerd('the grown-up vocabulary', `
        <ul>
          <li><b>Node</b>: any device on a network. A <b>host</b> is a node that runs apps (your laptop, a server).</li>
          <li><b>Link</b>: the connection between two nodes — copper, fibre (light) or radio.</li>
          <li><b>Bandwidth</b>: maximum data rate of a link (e.g. 100 Mbps). <b>Throughput</b>: what you actually get.</li>
          <li><b>Latency</b>: time for one bit to travel (ms). <b>RTT</b> (round-trip time) = there and back. <b>Jitter</b>: how much latency wobbles.</li>
          <li><b>Packet loss</b>: % of packets that never arrive.</li>
          <li><b>Protocol</b>: a written rulebook (often an <i>RFC</i>) describing message formats and who-says-what-when.</li>
          <li>1 Byte = 8 bits. 100 Mbps ≈ 12.5 MB/s. A 5 GB game takes ≈ 7 minutes at 100 Mbps (in a perfect world).</li>
        </ul>`)}

      ${H.fact('The very first message on the ARPANET (the Internet’s grandparent, 1969) was supposed to be <b>"LOGIN"</b>. The computer crashed after two letters, so the first message ever sent was… <b>"LO"</b>. 😅')}
    `,

    sketches: {
      notes(d) {
        d.text(260, 26, 'Pass it on! ✉️', { size: 26, font: 'title', color: 'pink' });
        const kids = [[70, 210, '🧒', 'Ana'], [190, 120, '👧', ''], [330, 210, '🧑', ''], [450, 120, '👦', 'Leo']];
        kids.forEach(([x, y, e, n]) => {
          d.rect(x - 45, y + 22, 90, 26, { fill: 'orange', style: 'hachure', gap: 5 });
          d.emoji(x, y, e, 46);
          if (n) d.text(x, y + 66, n, { size: 20, bold: true });
        });
        d.path('M70 190 Q130 90 190 100 Q260 110 330 190 Q390 260 450 100', { stroke: 'blue', sw: 2, dash: [6, 8] });
        d.mover('✉️', 'M70 175 Q130 75 190 85 Q260 95 330 175 Q390 245 450 85', 4, { size: 32 });
        d.note(370, 222, 135, 52, 'To: Leo\nFrom: Ana', { size: 16 });
        d.arrow(392, 222, 360, 180, { color: 'pink', bend: -10 });
      },
      netnet(d) {
        d.cloud(280, 140, 190, 120, { fill: 'sky', style: 'hachure', label: '🌍 Internet', size: 22 });
        const spots = [[80, 60, '🏠', 'Home', 'mint'], [80, 220, '🏫', 'School', 'yellow'], [480, 60, '🏢', 'Office', 'purple'], [480, 220, '🏥', 'Hospital', 'pink']];
        spots.forEach(([x, y, e, n, c]) => {
          d.circle(x, y, 96, { fill: c, style: 'hachure', gap: 7 });
          d.emoji(x, y - 8, e, 34); d.text(x, y + 26, n, { size: 17, bold: true });
          const tx = x < 280 ? 200 : 360, ty = y < 140 ? 110 : 172;
          d.arrow(x + (x < 280 ? 46 : -46), y + (y < 140 ? 14 : -14), tx, ty, { color: c, flow: true, both: true });
        });
      },
      bwlat(d) {
        d.text(140, 22, 'Bandwidth (width)', { size: 20, bold: true, color: 'blue' });
        d.text(420, 22, 'Latency (length)', { size: 20, bold: true, color: 'pink' });
        // bandwidth pipes
        d.rect(30, 50, 220, 70, { fill: 'sky', style: 'hachure', gap: 8 });
        d.rect(30, 170, 220, 24, { fill: 'sky', style: 'hachure', gap: 8 });
        for (let i = 0; i < 4; i++) for (let r = 0; r < 3; r++) d.mover('🟡', 'M40 0 L240 0', 2.4, { size: 16, delay: i * 0.6, cls: '' }).setAttribute('transform', `translate(0 ${66 + r * 20})`);
        for (let i = 0; i < 4; i++) d.mover('🟡', 'M40 0 L240 0', 2.4, { size: 16, delay: i * 0.6 }).setAttribute('transform', 'translate(0 182)');
        d.text(140, 140, 'wide = lots at once 🚀', { size: 16 });
        d.text(140, 214, 'narrow = a few at a time 🐢', { size: 16 });
        // latency pipes
        d.rect(310, 70, 90, 30, { fill: 'pink', style: 'hachure', gap: 7 });
        d.mover('📦', 'M318 0 L392 0', 0.8, { size: 18 }).setAttribute('transform', 'translate(0 85)');
        d.text(450, 86, '5 ms ⚡', { size: 18, anchor: 'start' });
        d.path('M310 160 L540 160 L540 200 L310 200 Z', { fill: 'pink', style: 'hachure', gap: 7 });
        d.mover('📦', 'M318 0 L532 0', 3.2, { size: 18 }).setAttribute('transform', 'translate(0 180)');
        d.text(425, 228, '150 ms (other side of the world) 🌏', { size: 16 });
        d.text(280, 280, 'A fat pipe can still be far away — and a short pipe can still be thin!', { size: 17, color: 'purple' });
      },
      cs(d) {
        d.text(140, 20, 'Client – Server', { size: 20, bold: true, color: 'blue' });
        d.server(140, 130, 0.9, { fill: 'blue' });
        [[40, 60], [240, 60], [40, 200], [240, 200]].forEach(([x, y]) => { d.pc(x, y, 0.7, { fill: 'sky' }); d.arrow(x + (x < 140 ? 26 : -26), y, 140 + (x < 140 ? -24 : 24), y < 130 ? 100 : 160, { color: 'blue', flow: true, both: true }); });
        d.text(420, 20, 'Peer-to-Peer', { size: 20, bold: true, color: 'pink' });
        const P = [[340, 70], [500, 70], [340, 200], [500, 200]];
        P.forEach(([x, y]) => d.pc(x, y, 0.7, { fill: 'pink' }));
        [[0, 1], [0, 2], [1, 3], [2, 3], [0, 3], [1, 2]].forEach(([a, b]) => d.line(P[a][0], P[a][1] + 10, P[b][0], P[b][1] + 10, { stroke: 'pink', dash: [5, 6], sw: 2 }));
      }
    },

    scene: {
      ground: [21, 13], cam: [0, 9, 14.5], look: [0, 0.8, 0], dur: 11,
      build(st) {
        const W = {};
        st.add(K.at(K.zone(9.2, 8, C.mint, { label: '🏠 Your home network', lz: -3.6, floor: 'wood' }), -5, 0, 0.6));
        st.add(K.at(K.zone(5, 4.2, C.pink, { label: "🏡 Friend's home", lz: -1.7, floor: 'wood' }), 7.2, 0, 3.4));
        W.pc = st.add(K.pc({ at: [-7.6, 0, -1.6], label: '🖥️ Computer', color: C.blue }));
        W.laptop = st.add(K.laptop({ at: [-4.6, 0, -2.3], label: '💻 Laptop', screen: '📚' }));
        W.printer = st.add(K.printer({ at: [-8, 0, 2.4], label: '🖨️ Printer' }));
        W.phone = st.add(K.phone({ at: [-5.3, 0, 2.9], label: '📱 Phone', screen: '🙂' }));
        W.tv = st.add(K.tv({ at: [-2.2, 0, 2.6], label: '📺 TV', screen: '😴', ry: -0.3 }));
        W.router = st.add(K.router({ at: [-3, 0, 0], label: '📶 Router' }));
        W.cloud = st.add(K.cloud({ at: [2.2, 3.4, -1.6], label: '☁️ The Internet', s: 1.05 }));
        W.froute = st.add(K.router({ at: [5.6, 0, 2.6], color: C.pink }));
        W.fpc = st.add(K.pc({ at: [8, 0, 3.6], screen: '😊', color: C.pink, label: '🧒 Friend', tower: false }));
        W.video = st.add(K.server({ at: [8.2, 0, -3.2], label: '🎬 Video server', stripe: C.red }));
        W.game = st.add(K.server({ at: [5.2, 0, -4.2], label: '🎮 Game server', stripe: C.purple, h: 1.6 }));
        st.add(K.at(K.tree({ s: 1.1 }), 0.6, 0, 4.6), K.at(K.tree(), 9.4, 0, -0.6), K.at(K.tree({ s: 0.8 }), -9.6, 0, -4.4));
        const y = 0.06;
        W.cPc = st.add(K.cable([-7, y, -1.5], [-3.3, y, -0.15], { color: C.blue }));
        W.cPr = st.add(K.cable([-7.6, y, 2.1], [-3.3, y, 0.25], { color: C.blue }));
        W.cTv = st.add(K.cable([-2.3, y, 2.4], [-2.9, y, 0.3], { color: C.blue }));
        W.wLap = K.curve([-3, 0.35, 0], [-4.6, 0.5, -2.2], { arc: 1.2 });
        W.wPh = K.curve([-3, 0.35, 0], [-5.3, 0.5, 2.8], { arc: 1.2 });
        W.cUp = st.add(K.cable([-2.6, 0.2, -0.2], [1.1, 3.0, -1.5], { arc: 1.4, color: C.orange, r: 0.06 }));
        W.cFr = st.add(K.cable([3.2, 3.0, -1.2], [5.6, 0.2, 2.4], { arc: 1.2, color: C.orange, r: 0.06 }));
        W.cFp = st.add(K.cable([5.9, y, 2.7], [7.6, y, 3.4], { color: C.pink }));
        W.cVid = st.add(K.cable([3.2, 3.6, -1.9], [8.2, 1.4, -3.2], { arc: 0.8, color: C.orange, r: 0.06 }));
        W.cGame = st.add(K.cable([2.6, 2.6, -2.4], [5.2, 1.2, -4.0], { arc: 0.6, color: C.orange, r: 0.06 }));
        W.wifi = st.add(K.at(K.waves({ color: C.sky, max: 3 }), -3, 0.3, 0));
        W.lan = [W.cPc, W.cPr, W.cTv];
        W.wan = [W.cUp, W.cFr, W.cFp, W.cVid, W.cGame];
        return W;
      },
      steps: [
        {
          chip: '1 · Meet the devices', title: 'Meet the devices 👋', cam: [-4.5, 6.5, 9.5], look: [-4.5, 0.6, 0.4], dur: 9,
          text: 'These are all <b>computers</b> — yes, even the phone, the printer and the TV! Each one is clever on its own… but alone, a computer is a bit <b>lonely</b> 😢. Nobody to talk to!',
          async run(s, W) {
            [...W.lan, ...W.wan].forEach(c => s.show(c, false));
            s.show(W.wifi, false);
            K.setScreen(W.tv, '😴'); s.undoLater(() => K.setScreen(W.tv, '😴'));
            const devs = [W.pc, W.laptop, W.phone, W.printer, W.tv, W.router];
            await s.loop(async () => { for (const d of devs) { if (!s.alive) return; s.pulse(d, 0.12); await s.sleep(0.6); } await s.sleep(2); });
          }
        },
        {
          chip: '2 · Connect them', title: "Let's connect them! 🔌", cam: [-4, 7, 10], look: [-4, 0.5, 0.4], dur: 9,
          text: 'Join them with <b>cables</b> or invisible <b>radio waves (Wi-Fi)</b> and — ta-da! — you have a <b>network</b>: a group of devices that can share and talk. The <b>router</b> in the middle is the friendly traffic helper.',
          async run(s, W) {
            W.wan.forEach(c => s.show(c, false));
            s.show(W.wifi, false);
            for (const c of W.lan) { s.grow(c, 0.7); await s.sleep(0.5); }
            s.show(W.wifi, true);
            s.log('🔌 3 devices plugged in with cables');
            s.log('📶 laptop + phone joined the Wi-Fi');
            s.pulse(W.router, 0.15);
            await s.loop(async () => {
              await Promise.all([s.send({ color: C.yellow, label: '👋 hi!' }, [W.cPc]), s.send({ color: C.mint, label: '👋' }, [W.wLap], { lift: 0.2 })]);
            }, 1.2);
          }
        },
        {
          chip: '3 · Packets', title: 'Messages travel as packets 📦', cam: [-5.5, 5.5, 7.5], look: [-5.4, 0.6, 0.4], dur: 11,
          text: 'Data is chopped into small pieces called <b>packets</b>. Each one carries a label: who it is <b>from</b> and who it is <b>to</b> — just like an envelope. Watch the computer send a drawing to the printer!',
          async run(s, W) {
            W.wan.forEach(c => s.show(c, false));
            await s.loop(async () => {
              s.log('🖥️ → 🖨️  "print drawing.png" (3 packets)');
              for (let i = 1; i <= 3; i++) {
                s.send({ color: [C.yellow, C.pink, C.sky][i - 1], label: `📦 ${i}/3` }, [W.cPc, [W.cPr, true]], { pause: 0.25 });
                await s.sleep(0.55);
              }
              await s.sleep(2.6);
              const paper = s.add(K.at(K.box(0.55, 0.02, 0.5, C.white), -8, 0.22, 2.7));
              await s.move(paper, [-8, 0.04, 3.4], 0.8);
              paper.add(K.at(K.label('🎨', { size: 0.35 }), 0, 0.3, 0));
              s.log('🖨️ printed! ✅', '#2fd6a0');
              await s.sleep(1.5); s.remove(paper);
            }, 0.8);
          }
        },
        {
          chip: '4 · The Internet', title: 'Out into the Internet 🌍', cam: [1, 8, 13], look: [1.5, 1, 0.5], dur: 12,
          text: 'Your router is the <b>door to the outside world</b>. Through it, a packet can reach a friend anywhere. The <b>Internet</b> is a giant <b>network of networks</b> — millions of homes, schools and companies joined together.',
          async run(s, W) {
            await s.loop(async () => {
              s.log('🖥️ you → 🧒 friend: "Hi! 👋"');
              await s.send({ color: C.yellow, label: 'Hi! 👋' }, [W.cPc, W.cUp, W.cFr, W.cFp], { speed: 5 });
              K.setScreen(W.fpc, '💬'); s.pulse(W.fpc, 0.1);
              await s.sleep(0.6);
              s.log('🧒 friend → 🖥️ you: "Hey! 😄"');
              await s.send({ color: C.pink, label: 'Hey! 😄' }, [[W.cFp, true], [W.cFr, true], [W.cUp, true], [W.cPc, true]], { speed: 5 });
              K.setScreen(W.pc, '😄');
              await s.sleep(1);
              K.setScreen(W.fpc, '😊'); K.setScreen(W.pc, '🙂');
            }, 1);
          }
        },
        {
          chip: '5 · Superpowers', title: 'Networks give us superpowers ✨', dur: 12,
          text: 'Movies stream to the TV, your phone plays a game with people far away, and your laptop video-calls a friend — <b>all at the same time</b>, sharing the same network. That is the magic!',
          async run(s, W) {
            K.setScreen(W.tv, '🎬', '#3a1d5c'); s.undoLater(() => K.setScreen(W.tv, '😴'));
            K.setScreen(W.phone, '🎮', '#1d3a5c'); s.undoLater(() => K.setScreen(W.phone, '🙂'));
            K.setScreen(W.laptop, '📹', '#1d5c4a'); s.undoLater(() => K.setScreen(W.laptop, '📚'));
            s.show(W.wifi, true);
            s.loop(() => s.send({ color: C.red, label: '🎬' }, [[W.cVid, true], [W.cUp, true], W.cTv], { speed: 6 }), 0.2);
            s.loop(async () => { await s.send({ color: C.purple, label: '🎮' }, [[W.cGame, true], [W.cUp, true], W.wPh], { speed: 6 }); await s.send({ color: C.purple, label: '🕹️' }, [[W.wPh, true], W.cUp, W.cGame], { speed: 6 }); }, 0.2);
            await s.sleep(0.8);
            s.loop(async () => { await s.send({ color: C.mint, label: '📹' }, [[W.wLap, true], W.cUp, W.cFr, W.cFp], { speed: 6 }); }, 0.5);
            s.log('🎬 video, 🎮 game and 📹 call — all sharing one network');
          }
        }
      ]
    },

    quiz: [
      { q: 'What is a computer network?', o: ['A group of devices connected so they can share and talk', 'A really fast computer', 'A kind of cable', 'A video game'], a: 0, why: 'A network is simply two or more devices linked together so they can exchange data.' },
      { q: 'Data travels across a network in small labelled pieces called…', o: ['Pickles', 'Packets', 'Pixels', 'Pockets'], a: 1, why: 'Packets! Each one carries a "from" and "to" address, like an envelope.' },
      { q: 'Bandwidth is most like…', o: ['How long a road is', 'How wide a road is — how much fits at once', 'The colour of the road', 'The speed limit sign'], a: 1, why: 'Bandwidth = capacity (width). Latency = how long one trip takes (length).' },
      { q: 'In a client–server network, who answers the requests?', o: ['The client', 'The cable', 'The server', 'Nobody'], a: 2, why: 'Clients ask, servers answer. In peer-to-peer, every device can do both.' }
    ]
  });
})();
