(function () {
  'use strict';
  const NET = window.NET, K = NET.K, C = K.C || {};

  NET.chapter({
    id: 'dhcpdns', title: 'Joining a Network: DHCP, ARP & DNS', short: 'DHCP, ARP & DNS', emoji: '📖', color: 'mint', level: 'Explorer', mins: 13,
    blurb: 'The three invisible helpers that run every time you join Wi-Fi and open a website: getting an address, finding neighbours, and turning names into numbers.',
    eli5: 'When you join a Wi-Fi, three helpers jump in: <b>DHCP</b> gives you an address (like a name badge at a party 🏷️), <b>ARP</b> finds out who’s who in the room 🔎, and <b>DNS</b> is the phone book 📖 that turns names like <code>cats.example</code> into number addresses.',

    body: H => `
      ${H.scene('From "just joined" to "website open"', 'A brand-new laptop joins the network, gets an address, finds the router, and looks up a website name.')}

      ${H.section('🏷️', 'DHCP: getting an address — D·O·R·A', 'Four friendly messages, and your device has everything it needs.', H.flow([
        ['📢', 'Discover', '"Hello?! Is there a DHCP server? I need an address!"'],
        ['🎁', 'Offer', '"Hi! You can have 192.168.1.23 for 24 hours."'],
        ['🙋', 'Request', '"Yes please, I’ll take 192.168.1.23!"'],
        ['✅', 'Ack', '"It’s yours. Router is .1, DNS is 1.1.1.1."']
      ], 'mint'))}

      ${H.section('🔎', 'ARP: finding the neighbour’s name tag', '', H.story('"Who has 192.168.1.1?"', 'arp', '0 0 520 240', `
        <p>To deliver on the local wire you need the <b>MAC address</b> (name tag), but you only know the <b>IP</b>. So you shout to the whole room: <i>"Who has 192.168.1.1? Tell 192.168.1.23!"</i></p>
        <p>Only the router answers: <i>"That’s me — my MAC is 00:1A:2B:3C:4D:5E."</i> Your laptop writes it down in its <b>ARP table</b> so it doesn’t have to shout again.</p>`, { flip: true }))}

      ${H.section('📖', 'DNS: the Internet’s phone book', 'Names are organised like a family tree, read from right to left.', H.sketch('tree', '0 0 600 300', 'www.cats.example. → ask the root (.) → ask .example → ask cats.example’s own nameserver → get the IP.'))}

      ${H.widget('🕵️ Be the DNS resolver!', `
        <p>Your job: find the IP of <code>www.cats.example</code>. Who do you ask, in what order?</p>
        <div class="row" id="dnsBtns">
          <button class="btn sm ghost" data-k="tld" type="button">🏷️ .example TLD server</button>
          <button class="btn sm ghost" data-k="auth" type="button">📗 cats.example nameserver</button>
          <button class="btn sm ghost" data-k="root" type="button">🌳 Root server</button>
        </div>
        <div class="feedback" id="dnsFb">Pick the first server to ask…</div>`, 'mini game')}

      ${H.section('🗂️', 'DNS record types', 'A zone file is a list of records. These are the ones you’ll meet most.', H.cards([
        ['🅰️', 'A', 'Name → IPv4 address. <code>cats.example → 93.184.216.34</code>', 'mint'],
        ['🔢', 'AAAA', 'Name → IPv6 address.', 'sky'],
        ['🔁', 'CNAME', 'Nickname → real name. <code>www → cats.example</code>', 'yellow'],
        ['📧', 'MX', 'Where email for this domain goes.', 'pink'],
        ['📝', 'TXT', 'Notes for machines: domain verification, SPF/DKIM email rules.', 'orange'],
        ['🧭', 'NS', 'Which nameservers are in charge of this zone.', 'purple'],
        ['↩️', 'PTR', 'Reverse: IP → name. Used by email servers and logs.', 'teal'],
        ['🔐', 'CAA', 'Which certificate authorities may issue HTTPS certificates.', 'red']
      ]))}

      ${H.tips('Best practices', [
        'Give printers, servers and cameras <b>DHCP reservations</b> (same IP every time) instead of hand-typed static IPs.',
        '<b>Lower DNS TTLs</b> a day before you move a website, raise them again after.',
        'Use two or more <b>reliable resolvers</b>; consider encrypted DNS (DoH/DoT) on laptops.',
        'Turn on <b>DNSSEC</b> for your domains and use <b>CAA</b> records.',
        'Never hard-code IPs in apps — that’s what DNS is for.',
        'When something "randomly breaks", check DNS first. (Engineers joke: <i>"It’s always DNS."</i> 😄)'
      ])}

      ${H.nerd('leases, spoofing, IPv6 and DNS caching', `
        <ul>
          <li><b>DHCP leases</b> renew at 50% (T1) and 87.5% (T2) of the lease time. Routers in other subnets use a <b>DHCP relay</b> to forward requests.</li>
          <li>No DHCP answer? You get a <b>169.254.x.x</b> link-local address — a classic "it’s not working" sign.</li>
          <li><b>ARP spoofing</b>: an attacker answers "I’m the router!" to steal traffic. Switches defend with Dynamic ARP Inspection; HTTPS keeps data safe anyway.</li>
          <li><b>IPv6</b> replaces ARP with <b>Neighbor Discovery</b> and can self-assign addresses (<b>SLAAC</b>) without DHCP.</li>
          <li><b>Recursive</b> resolver (does the legwork for you) vs <b>authoritative</b> server (owns the answer). Answers are cached for their <b>TTL</b>; even "not found" is cached (negative caching).</li>
          <li>DNS uses <b>UDP 53</b> (TCP for big answers). <b>DoH</b> (443) and <b>DoT</b> (853) encrypt it.</li>
          <li>There are 13 root server <i>names</i> (a–m), served by well over a thousand machines worldwide using <b>anycast</b>.</li>
        </ul>`)}

      ${H.fact('Your phone may do <b>dozens of DNS lookups</b> just to open one app — for images, ads, analytics and APIs. Caching is why it still feels instant.')}
    `,

    sketches: {
      arp(d) {
        d.pc(70, 110, 1.1, { screen: '📢', label: 'laptop .23', fill: 'purple' });
        d.pc(300, 60, 0.85, { screen: '🙉', label: '.10 (not me)', fill: 'blue' });
        d.pc(300, 190, 0.85, { screen: '🙉', label: '.20 (not me)', fill: 'sky' });
        d.router(450, 130, 1.1, { label: '.1 router' });
        d.text(200, 22, '"Who has .1?" 📢', { size: 18, bold: true, color: 'orange' });
        d.arrow(110, 95, 265, 60, { color: 'orange', flow: true });
        d.arrow(110, 120, 265, 185, { color: 'orange', flow: true });
        d.arrow(110, 105, 410, 120, { color: 'orange', flow: true });
        d.arrow(420, 155, 110, 140, { color: 'mint', bend: -40, label: '"me! 00:1A:2B…"', lbg: 'white', flow: true });
      },
      tree(d) {
        const N = (x, y, t, c, w = 130) => d.rect(x - w / 2, y - 22, w, 44, { fill: c, style: 'solid', rough: 0.9, label: t, size: 17, tc: '#26243a' });
        N(300, 40, '🌳 root  .', 'yellow');
        const tlds = [[90, '.com', 'sky'], [210, '.org', 'sky'], [330, '.example', 'mint'], [460, '.in', 'sky']];
        tlds.forEach(([x, t, c]) => { d.line(300, 62, x, 108); N(x, 130, t, c, 100); });
        d.line(330, 152, 330, 198); N(330, 220, 'cats.example', 'pink', 150);
        d.line(330, 242, 260, 268); d.line(330, 242, 410, 268);
        d.text(240, 282, 'www', { size: 17, bold: true }); d.text(420, 282, 'api', { size: 17, bold: true });
        d.text(520, 220, '← its own\nnameserver', { size: 15, color: 'pink' });
        d.text(80, 220, 'read names\nright → left', { size: 16, color: 'purple' });
      }
    },

    init(root) {
      const order = ['root', 'tld', 'auth'];
      const msg = { root: '🌳 Root: "I don’t know cats.example, but ask the <b>.example</b> TLD servers."', tld: '🏷️ .example: "Ask <b>ns1.cats.example</b>, they’re in charge."', auth: '📗 cats.example: "<b>www.cats.example = 93.184.216.34</b>" 🎉' };
      let i = 0;
      const fb = root.querySelector('#dnsFb');
      root.querySelectorAll('#dnsBtns button').forEach(b => b.addEventListener('click', () => {
        if (i >= 3) { i = 0; root.querySelectorAll('#dnsBtns button').forEach(x => (x.style.background = '')); }
        if (b.dataset.k === order[i]) {
          b.style.background = 'var(--mint)'; fb.innerHTML = `✅ ${msg[order[i]]}`; i++;
          if (i === 3) { fb.innerHTML += '<br>🏆 You resolved it like a real DNS resolver! (Click any button to play again.)'; NET.confetti(20); }
        } else fb.innerHTML = `🤔 Not yet! ${i === 0 ? 'Start at the very top of the tree.' : i === 1 ? 'Go down one level: who knows about <b>.example</b>?' : 'Now ask the server that owns <b>cats.example</b>.'}`;
      }));
    },

    scene: {
      ground: [22, 12], cam: [0, 9, 13.5], look: [0, 0.6, 0], dur: 12,
      build(st) {
        const W = {};
        st.add(K.at(K.zone(7.6, 7.2, C.mint, { label: '🏠 Home network 192.168.1.0/24', lz: -3.8, floor: 'wood' }), -5.9, 0, 0.2));
        W.lap = st.add(K.laptop({ at: [-8.4, 0, 2.4], label: '💻 new laptop: no IP 😶', screen: '❔' }));
        W.pc = st.add(K.pc({ at: [-8.6, 0, -2.2], tower: false, label: '🖥️ .10', color: C.blue }));
        W.pr = st.add(K.printer({ at: [-5.6, 0, 2.8], label: '🖨️ .20' }));
        W.sw = st.add(K.sw({ at: [-6, 0, 0.1] }));
        W.router = st.add(K.router({ at: [-3, 0, -1.2], label: '🧭 Router .1 (DHCP)' }));
        const y = 0.06;
        W.cL = st.add(K.cable([-8.2, y, 2.0], [-6.4, y, 0.3], { color: C.mint }));
        W.cP = st.add(K.cable([-8.4, y, -1.9], [-6.4, y, -0.1], { color: C.mint }));
        W.cR = st.add(K.cable([-5.7, y, 2.5], [-5.9, y, 0.35], { color: C.mint }));
        W.cG = st.add(K.cable([-5.3, y, 0.0], [-3.4, y, -1.0], { color: C.mint }));
        W.res = st.add(K.server({ at: [1.4, 0, -1.4], label: '📖 Resolver (ISP DNS)', stripe: C.mint, h: 1.6 }));
        W.root = st.add(K.server({ at: [4.8, 0, -4.2], label: '🌳 Root server ( . )', stripe: C.yellow, h: 1.6 }));
        W.tld = st.add(K.server({ at: [8.8, 0, -2.0], label: '🏷️ .example TLD', stripe: C.sky, h: 1.6 }));
        W.auth = st.add(K.server({ at: [7.4, 0, 2.4], label: '📗 cats.example NS', stripe: C.pink, h: 1.6 }));
        W.web = st.add(K.server({ at: [2.4, 0, 3.6], label: '🐱 cats.example 93.184.216.34', stripe: C.orange, h: 1.8 }));
        W.cRes = st.add(K.cable([-2.6, 0.2, -1.2], [1.0, 0.2, -1.4], { arc: 0.9, color: C.orange }));
        W.cRoot = st.add(K.cable([1.6, 1.0, -1.6], [4.6, 1.0, -4.0], { arc: 1.2, color: C.yellow }));
        W.cTld = st.add(K.cable([1.8, 1.0, -1.3], [8.4, 1.0, -2.0], { arc: 1.6, color: C.sky }));
        W.cAuth = st.add(K.cable([1.8, 1.0, -1.0], [7.0, 1.0, 2.3], { arc: 1.4, color: C.pink }));
        W.cWeb = st.add(K.cable([-2.6, 0.2, -0.9], [2.0, 0.6, 3.4], { arc: 1.2, color: C.orange }));
        return W;
      },
      steps: [
        {
          chip: '1 · DHCP (DORA)', title: 'DHCP: "Can I have an address please?" 🏷️', cam: [-5.2, 7, 8.6], look: [-5.6, 0.4, 0.2], dur: 15,
          text: 'The new laptop has no IP. It <b>shouts to everyone</b> (broadcast): "DISCOVER — any DHCP server here?" The router replies with an <b>OFFER</b>, the laptop <b>REQUESTs</b> it, and the router confirms with an <b>ACK</b>. D-O-R-A!',
          async run(s, W) {
            const tag = W.lap.userData.tag;
            s.undoLater(() => { tag.userData.set('💻 new laptop: no IP 😶'); K.setScreen(W.lap, '❔'); });
            await s.loop(async () => {
              tag.userData.set('💻 new laptop: no IP 😶'); K.setScreen(W.lap, '❔');
              s.log('📢 DISCOVER  from 0.0.0.0 → 255.255.255.255 (everyone!)');
              await s.send({ color: C.orange, label: '📢 DISCOVER' }, [W.cL], { speed: 4 });
              await Promise.all([s.send({ color: C.orange, label: '📢' }, [[W.cP, true]], { speed: 4 }), s.send({ color: C.orange, label: '📢' }, [[W.cR, true]], { speed: 4 }), s.send({ color: C.orange, label: '📢' }, [W.cG], { speed: 4 })]);
              s.log('🎁 OFFER     "you can have 192.168.1.23 for 24h"');
              await s.send({ color: C.yellow, label: '🎁 OFFER .23' }, [[W.cG, true], W.cL.userData.curve ? [W.cL, true] : W.cL], { speed: 4 });
              s.log('🙋 REQUEST   "yes please, 192.168.1.23!"');
              await s.send({ color: C.sky, label: '🙋 REQUEST .23' }, [W.cL, W.cG], { speed: 4 });
              s.log('✅ ACK       ".23 is yours · gateway .1 · DNS 1.1.1.1"', '#2fd6a0');
              await s.send({ color: C.mint, label: '✅ ACK' }, [[W.cG, true], [W.cL, true]], { speed: 4 });
              tag.userData.set('💻 192.168.1.23 😀'); K.setScreen(W.lap, '😀');
              await s.sleep(2.5);
            }, 0.4);
          }
        },
        {
          chip: '2 · ARP', title: 'ARP: "Who has 192.168.1.1?" 🔎', cam: [-5.2, 7, 8.6], look: [-5.6, 0.4, 0.2], dur: 11,
          text: 'To send anything to the router on the local wire, the laptop needs the router’s <b>MAC</b> (name tag). It asks everyone: "Who has 192.168.1.1?" Only the router answers. The laptop saves it in its <b>ARP table</b>.',
          async run(s, W) {
            W.lap.userData.tag.userData.set('💻 192.168.1.23 😀');
            s.undoLater(() => W.lap.userData.tag.userData.set('💻 new laptop: no IP 😶'));
            await s.loop(async () => {
              s.log('📢 ARP: who has 192.168.1.1? tell 192.168.1.23');
              await s.send({ color: C.purple, label: '❓ who has .1?' }, [W.cL], { speed: 4 });
              const ns = [];
              await Promise.all([s.send({ color: C.purple, label: '❓' }, [[W.cP, true]], { speed: 4, keep: true }).then(p => ns.push(p)), s.send({ color: C.purple, label: '❓' }, [[W.cR, true]], { speed: 4, keep: true }).then(p => ns.push(p)), s.send({ color: C.purple, label: '❓ .1?' }, [W.cG], { speed: 4 })]);
              const a = s.label('🙉 not me', [-8.6, 2.2, -2.2], { size: 0.32 }), b = s.label('🙉 not me', [-5.6, 1.8, 2.8], { size: 0.32 });
              ns.forEach(p => s.fadeOut(p));
              s.log('🙋 router: "192.168.1.1 is at 00:1A:2B:3C:4D:5E"', '#2fd6a0');
              await s.send({ color: C.mint, label: '🙋 me! 00:1A:2B…' }, [[W.cG, true], [W.cL, true]], { speed: 4 });
              const t = s.add(K.board([{ t: '192.168.1.1 → 00:1A:2B:3C:4D:5E', b: 1 }], { title: '🗂️ laptop ARP table', color: C.purple, w: 3.2 }));
              t.position.set(-8.2, 2.6, 2.4);
              await s.sleep(2.5); [a, b, t].forEach(o => s.remove(o));
            }, 0.5);
          }
        },
        {
          chip: '3 · DNS question', title: 'DNS: "What’s the number for cats.example?" 📖', cam: [-1.5, 7.5, 10], look: [-1.5, 0.6, -0.6], dur: 10,
          text: 'You typed <code>cats.example</code>, but computers need an IP. The laptop asks its <b>DNS resolver</b> (given by DHCP). The resolver checks its memory (cache)… not there 🤔. Time for a quest!',
          async run(s, W) {
            await s.loop(async () => {
              s.log('❓ laptop → resolver: A record for cats.example?');
              await s.send({ color: C.sky, label: '❓ cats.example?' }, [W.cL, W.cG, W.cRes], { speed: 5 });
              const t = s.label('🤔 not in my cache…', [1.4, 2.6, -1.4], { color: C.mint, size: 0.38 });
              await s.sleep(2); s.remove(t);
            }, 0.6);
          }
        },
        {
          chip: '4 · The quest', title: 'The resolver’s quest: root → TLD → authoritative 🗺️', cam: [4.5, 8.5, 10], look: [4.5, 0.8, -0.6], dur: 16,
          text: 'The resolver walks down the tree: the <b>root</b> says "ask .example", the <b>.example TLD</b> says "ask cats.example’s nameserver", and the <b>authoritative</b> server gives the real answer: <b>93.184.216.34</b> ✅.',
          async run(s, W) {
            await s.loop(async () => {
              s.log('resolver → 🌳 root: cats.example?');
              await s.send({ color: C.sky, label: '❓' }, [W.cRoot], { speed: 5 });
              s.log('🌳 root: "ask the .example servers"', '#ffd84f');
              await s.send({ color: C.yellow, label: '👉 ask .example' }, [[W.cRoot, true]], { speed: 5 });
              s.log('resolver → 🏷️ .example: cats.example?');
              await s.send({ color: C.sky, label: '❓' }, [W.cTld], { speed: 6 });
              s.log('🏷️ TLD: "ask ns1.cats.example"', '#8fb3ff');
              await s.send({ color: C.sky, label: '👉 ask ns1.cats' }, [[W.cTld, true]], { speed: 6 });
              s.log('resolver → 📗 ns1.cats.example: cats.example?');
              await s.send({ color: C.sky, label: '❓' }, [W.cAuth], { speed: 6 });
              s.log('📗 "cats.example A 93.184.216.34  TTL 3600" ✅', '#2fd6a0');
              await s.send({ color: C.pink, label: '✅ 93.184.216.34' }, [[W.cAuth, true]], { speed: 6 });
              await s.send({ color: C.mint, label: '✅ 93.184.216.34' }, [[W.cRes, true], [W.cG, true], [W.cL, true]], { speed: 6 });
              await s.sleep(1.2);
            }, 0.5);
          }
        },
        {
          chip: '5 · Cache', title: 'Remember the answer: caching ⚡', cam: [-1.5, 7.5, 10], look: [-1.5, 0.6, -0.6], dur: 10,
          text: 'The answer comes with a <b>TTL</b> (time to live), e.g. 3600 seconds. Until it expires, the resolver — and your laptop — just remember it. The next lookup is <b>instant</b> ⚡ and the root servers get a break.',
          async run(s, W) {
            const b = s.add(K.board([{ t: 'cats.example → 93.184.216.34', b: 1 }, 'TTL: 3599 s left'], { title: '🗂️ resolver cache', color: C.mint, w: 3.2 }));
            b.position.set(1.4, 3.1, -1.4);
            let ttl = 3599;
            await s.loop(async () => {
              s.log('❓ cats.example? (again)');
              await s.send({ color: C.sky, label: '❓ cats.example?' }, [W.cL, W.cG, W.cRes], { speed: 6 });
              s.log('⚡ from cache — no quest needed!', '#2fd6a0');
              await s.send({ color: C.mint, label: '⚡ 93.184.216.34' }, [[W.cRes, true], [W.cG, true], [W.cL, true]], { speed: 6 });
              ttl -= 3; b.userData.set([{ t: 'cats.example → 93.184.216.34', b: 1 }, `TTL: ${ttl} s left`]);
            }, 0.6);
          }
        },
        {
          chip: '6 · Visit!', title: 'Now we can finally visit the website 🐱', cam: [-1, 8, 11], look: [-1, 0.6, 0.8], dur: 10,
          text: 'With an IP address (DHCP), the router’s MAC (ARP) and the website’s IP (DNS), the laptop can send its request. All of that took a few milliseconds — every time you join a network!',
          async run(s, W) {
            s.undoLater(() => K.setScreen(W.lap, '❔'));
            await s.loop(async () => {
              K.setScreen(W.lap, '⏳');
              await s.send({ color: C.orange, label: 'GET / → 93.184.216.34' }, [W.cL, W.cG, W.cWeb], { speed: 6 });
              await s.send({ color: C.pink, label: '🐱 page!' }, [[W.cWeb, true], [W.cG, true], [W.cL, true]], { speed: 6 });
              K.setScreen(W.lap, '🐱');
              await s.sleep(1.5);
            }, 0.5);
          }
        }
      ]
    },

    quiz: [
      { q: 'What does DHCP give your device?', o: ['A new screen', 'An IP address (plus router & DNS info)', 'A faster CPU', 'A website'], a: 1, why: 'DHCP hands out addresses and settings — D-O-R-A.' },
      { q: 'ARP turns an IP address into…', o: ['A domain name', 'A MAC address', 'A port number', 'A password'], a: 1, why: 'ARP asks "who has this IP?" and learns the MAC to deliver locally.' },
      { q: 'Which DNS server does the resolver ask first (with an empty cache)?', o: ['The authoritative server', 'The TLD server', 'The root server', 'Your printer'], a: 2, why: 'Root → TLD → authoritative, walking down the tree.' },
      { q: 'What does a DNS TTL control?', o: ['How long an answer may be cached', 'How fast the cable is', 'How many websites exist', 'The colour of the page'], a: 0, why: 'TTL = time to live: how long resolvers can remember the answer.' }
    ]
  });
})();
