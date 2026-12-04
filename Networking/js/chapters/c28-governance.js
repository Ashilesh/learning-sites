(function () {
  'use strict';
  const NET = window.NET, K = NET.K, C = K.C || {};
  const T = window.THREE;

  const up = (p, y = 1.1) => [p[0], y, p[2]];
  const ISL = [[-6.4, 0, -2.2, C.pink, 'AS 64496 🏫 school'], [-1.4, 0, -3.8, C.orange, 'AS 64497 📶 phone company'], [4.2, 0, -2.8, C.purple, 'AS 64498 ☁️ cloud'], [6.6, 0, 1.8, C.blue, 'AS 64499 🎬 video service'], [1.2, 0, 3.6, C.mint, 'AS 64500 🏠 home ISP'], [-5.2, 0, 2.8, C.yellow, 'AS 64501 🏦 bank']];
  const ISL_LINKS = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0], [1, 4], [0, 2]];
  const RIR = [['🌎 ARIN', 'N. America', C.blue], ['🌍 RIPE NCC', 'Europe & Middle East', C.purple], ['🌏 APNIC', 'Asia-Pacific', C.red], ['🌎 LACNIC', 'Latin America', C.mint], ['🌍 AFRINIC', 'Africa', C.orange]];
  const RX = i => -7 + i * 3.5;
  const ROOT = 'ABCDEFGHIJKLM'.split('');
  const rootPos = i => { const a = (i / 13) * Math.PI * 2; return [Math.cos(a) * 3.2, 0, -1.0 + Math.sin(a) * 2.2]; };
  const IXPS = [[-4.6, 0, -2.6, C.pink, '📶 ISP A'], [4.6, 0, -2.6, C.orange, '🏠 ISP B'], [-4.6, 0, 2.8, C.purple, '☁️ cloud C'], [4.6, 0, 2.8, C.blue, '🎬 CDN D']];
  const FAR = [7.8, 0, -4.6];
  const HIST = [
    [1969, '🖥️ ARPANET links its first 4 computers', '4 computers'], [1971, '✉️ first network email (the @ sign!)', '~20 computers'], [1974, '📜 TCP/IP is designed', '~60 computers'],
    [1983, '🎂 the Internet “switches on” TCP/IP; DNS is invented', '~500 computers'], [1989, '🕸️ the World Wide Web is proposed', '~150,000 computers'],
    [1993, '🧭 the first popular web browser', '~14 million people'], [1998, '🔎 search engines take off', '~150 million people'], [2005, '🌍 1 billion people online', '1 billion people'],
    [2007, '📱 smartphones put the Internet in pockets', '1.3 billion people'], [2011, '😱 the last big blocks of IPv4 are handed out', '2.2 billion people'],
    [2015, '☁️ cloud and streaming everywhere', '3.2 billion people'], [2021, '🚀 QUIC becomes a standard (RFC 9000)', '4.9 billion people'], [2024, '🌐 about two-thirds of humanity online', '5.5 billion people']
  ];

  function only(s, W, list) { ['ases', 'addr', 'names', 'ietf', 'ixp', 'neut', 'you'].forEach(k => s.show(W[k], list.includes(k))); }

  NET.chapter({
    id: 'governance', title: 'Who Runs the Internet?', short: 'Who Runs It?', emoji: '🏛️', color: 'orange', level: 'Big Picture', mins: 12,
    blurb: 'No single owner! Meet the groups that hand out addresses and names, write the rules (RFCs), and the places where networks meet — plus net neutrality and your own part in it.',
    eli5: 'The Internet is like a giant <b>potluck picnic</b> 🧺. Nobody owns the whole picnic — every family brings <b>their own dish</b> (their own network). A few helpers make sure nobody gets the <b>same name tag</b> 🏷️, someone writes down the <b>picnic rules</b> 📜 everyone agreed on, and families meet at <b>big tables</b> 🤝 to share food.',

    body: H => `
      ${H.scene('The people and places behind the Internet', 'Each step shows a different piece of the puzzle: networks, addresses, names, rules, meeting points and fairness.')}

      ${H.section('🌳', 'The address family tree', '', H.story('Big blocks become small blocks', 'tree', '0 0 560 300', `
        <p><b>IANA</b> 🏷️ holds the whole pool of IP addresses and hands out huge blocks.</p>
        <p>Five <b>Regional Internet Registries</b> 🌍 split those into smaller blocks for <b>ISPs</b>, clouds and universities in their part of the world.</p>
        <p>Your ISP gives your home router <b>one public address</b> 🏡 — and your router shares it with all your gadgets (remember NAT?).</p>`))}

      ${H.section('🏛️', 'Who does what?', 'Most of these are non-profits or open communities, not governments or one company.', H.table(['Who', 'Job', 'Real-life version'], [
        ['🏷️ <b>IANA</b> (run by <b>ICANN</b>)', 'keeps the master lists: IP address pools, AS numbers, the DNS root', 'the head librarian'],
        ['🌍 <b>5 RIRs</b> (ARIN, RIPE NCC, APNIC, LACNIC, AFRINIC)', 'hand out IP addresses and AS numbers in their region', 'regional post offices for addresses'],
        ['📛 <b>Registries & registrars</b>', 'run top-level domains (.com, .org, .uk…) and sell names', 'name-tag shops'],
        ['📜 <b>IETF</b>', 'writes Internet protocols (TCP, HTTP, QUIC…) as <b>RFCs</b>', 'the rule-book writers'],
        ['🕸️ <b>W3C</b> & <b>WHATWG</b>', 'web standards: HTML, CSS, browser APIs', 'the web’s rule writers'],
        ['📡 <b>IEEE</b>', 'Ethernet and Wi-Fi standards (802.3, 802.11)', 'the cable & radio rule writers'],
        ['☎️ <b>ITU</b> (part of the UN)', 'radio spectrum, phone numbers, mobile standards', 'shares the airwaves fairly'],
        ['🤝 <b>Network operators</b>', 'tens of thousands of ISPs, clouds, schools and companies running their own piece', 'every family at the picnic']
      ], 'orange'))}

      ${H.section('⏳', 'A short history of the Internet', 'Drag through the years.', H.widget('⏳ Time machine', `
        <label>Year: <b id="hiY">1969</b></label>
        <input type="range" id="hiYear" min="0" max="${HIST.length - 1}" value="0" aria-label="year">
        <div class="decide"><div class="ans" id="hiOut"></div></div>`, 'try it'))}

      ${H.vs('Peering or transit?', { t: '🤝 Peering', d: 'Two networks swap traffic for each other’s customers, usually <b>for free</b>, often at an Internet Exchange Point.', c: 'mint', pick: 'networks of similar size that exchange lots of traffic' }, { t: '💸 Transit', d: 'A smaller network <b>pays</b> a bigger one to carry its traffic to <b>the whole Internet</b>.', c: 'orange', pick: 'reaching everywhere you don’t peer directly' })}

      ${H.section('⚖️', 'Net neutrality: a big debate', 'People disagree about this, and countries have different rules.', H.vs('', { t: '⚖️ Treat all traffic equally', d: 'Supporters say ISPs shouldn’t speed up, slow down or block lawful websites, so small new companies get the same chance as giants.', c: 'sky' }, { t: '🛣️ Let ISPs manage traffic', d: 'Others say ISPs should be free to offer special lanes or deals, to manage congestion and pay for new networks.', c: 'purple' }))}

      ${H.tips('Be a good Internet citizen 🙋', [
        'Keep your devices and router <b>updated</b> so they never join a botnet.',
        'Network operators: <b>filter spoofed addresses</b> (BCP 38), sign routes with <b>RPKI</b>, and keep contact info up to date.',
        'Turn on <b>IPv6</b> — the world ran out of new IPv4 blocks years ago.',
        'Report abuse to the network that owns the address (look it up in the RIR’s <b>WHOIS/RDAP</b>).',
        'Anyone can join IETF discussions — it’s open to everyone, for free! 📨'
      ])}

      ${H.nerd('how the rules get made', `
        <ul>
          <li>Ideas start as an <b>Internet-Draft</b>. Working groups discuss them on open mailing lists and at meetings, and decide by <b>“rough consensus and running code”</b> — sometimes by humming instead of voting!</li>
          <li>Accepted drafts become <b>RFCs</b> (“Request for Comments”). RFC 1 was written in <b>1969</b>; RFC 9000 (QUIC) came out in 2021.</li>
          <li>IANA ran out of free IPv4 blocks in <b>2011</b>. Since then, IPv4 addresses are mostly bought and sold between networks.</li>
          <li>There are 13 named DNS <b>root servers</b> (A–M), but each one is copied hundreds of times worldwide with <b>anycast</b>.</li>
          <li>This open, many-voices approach is called the <b>multistakeholder model</b>: companies, governments, engineers and users all have a say.</li>
        </ul>`)}

      ${H.fact('The very first RFC, written in 1969, was humbly called “Request for Comments” because its author didn’t want to sound bossy. The name stuck — and thousands of RFCs later, they still run the Internet! 📜')}
    `,

    init(root) {
      const $ = id => root.querySelector('#' + id);
      const upd = () => { const [y, t, n] = HIST[+$('hiYear').value]; $('hiY').textContent = y; $('hiOut').innerHTML = `<b style="font-size:22px">${y}</b><br>${t}<br><span class="muted">🌐 online: ${n}</span>`; };
      $('hiYear').addEventListener('input', upd); upd();
    },

    sketches: {
      tree(d) {
        d.rect(220, 14, 120, 44, { fill: 'yellow', style: 'solid', label: '🏷️ IANA', bold: true });
        const rir = [['ARIN', 'sky'], ['RIPE', 'purple'], ['APNIC', 'pink'], ['LACNIC', 'mint'], ['AFRINIC', 'orange']];
        rir.forEach(([n, c], i) => { const x = 20 + i * 110; d.rect(x, 112, 90, 38, { fill: c, style: 'solid', label: n, size: 15, bold: true }); d.line(280, 58, x + 45, 112, { sw: 1.6 }); });
        [[130, '📶 ISP'], [260, '☁️ cloud'], [390, '🏫 uni']].forEach(([x, t]) => { d.rect(x - 45, 200, 90, 34, { fill: 'white', style: 'solid', label: t, size: 15, tc: '#26243a' }); d.line(x, 200, x < 200 ? 175 : x < 300 ? 285 : 395, 150, { sw: 1.4, dash: [4, 5] }); });
        d.emoji(130, 276, '🏡', 30); d.arrow(130, 236, 130, 258, { color: 'mint' });
        d.text(190, 278, 'one address for you', { size: 15, anchor: 'start' });
        d.mover('📦', 'M280 40 L285 130 L260 216', 3, { size: 22 });
        d.mover('📦', 'M280 40 L175 130 L130 216 L130 270', 3.4, { size: 18, delay: 1.2 });
      }
    },

    scene: {
      ground: [20, 12], cam: [0, 10.5, 12.5], look: [0, 0.6, 0], dur: 16,
      build(st) {
        const W = {};
        // 1. islands of networks
        const ases = (W.ases = new T.Group());
        W.isl = ISL.map(([x, , z, c, t]) => {
          const g = K.group(K.at(K.cyl(1.5, 1.6, 0.18, c), 0, 0.09, 0), K.at(K.router({ color: c }), 0, 0.18, 0));
          const l = K.label(t, { size: 0.34, color: c }); l.position.set(0, 1.6, 0); g.add(l);
          g.position.set(x, 0, z); ases.add(g); return g;
        });
        ISL_LINKS.forEach(([a, b]) => ases.add(K.cable([ISL[a][0], 0.25, ISL[a][2]], [ISL[b][0], 0.25, ISL[b][2]], { arc: 0.5, color: C.dark, r: 0.04 })));
        st.add(ases);
        // 2. address tree
        const addr = (W.addr = new T.Group());
        addr.add(K.building({ at: [0, 0, -4.2], h: 2.6, w: 1.6, d: 1.0, color: C.yellow, label: '🏷️ IANA (master list)' }));
        RIR.forEach(([n, r, c], i) => addr.add(K.building({ at: [RX(i), 0, -0.8], h: 1.4, w: 1.2, d: 0.9, color: c, label: `${n}\n${r}`, labelOpts: { size: 0.3 } })));
        [[-5, '📶 ISP'], [0, '🏠 ISP'], [5, '🏫 university']].forEach(([x, t]) => addr.add(K.router({ at: [x, 0, 2.4], label: t })));
        addr.add(K.house({ at: [2.4, 0, 4.4], label: '🏡 you', scale: 0.7 }));
        addr.visible = false; st.add(addr);
        // 3. names
        const names = (W.names = new T.Group());
        names.add(K.at(K.cyl(0.9, 1.0, 0.5, C.yellow), 0, 0.25, -1.0));
        names.add(K.at(K.label('🌳 DNS root (ICANN/IANA)', { size: 0.36, color: C.orange }), 0, 1.1, -1.0));
        ROOT.forEach((L, i) => { const p = rootPos(i); names.add(K.server({ at: p, h: 0.6, color: C.steel, stripe: C.yellow, scale: 0.7 })); names.add(K.at(K.label(L, { size: 0.3, color: C.orange }), p[0], 0.95, p[2])); });
        [[-3.2, '.com'], [0, '.org'], [3.2, '.uk']].forEach(([x, t]) => names.add(K.server({ at: [x, 0, 3.6], h: 1.0, color: C.purple, label: `📛 ${t} registry` })));
        names.add(K.building({ at: [-6.2, 0, 0.8], h: 1.2, w: 1.1, d: 0.9, color: C.pink, label: '🛒 registrar' }));
        names.add(K.laptop({ at: [-6.4, 0, 3.6], label: '🧒 you' }));
        names.visible = false; st.add(names);
        // 4. IETF table
        const ietf = (W.ietf = new T.Group());
        ietf.add(K.at(K.cyl(1.8, 1.8, 0.14, C.brown), 0, 0.75, 0)); ietf.add(K.at(K.cyl(0.15, 0.3, 0.75, C.brown), 0, 0.37, 0));
        W.people = [...Array(6).keys()].map(i => { const a = (i / 6) * Math.PI * 2; const b = K.buddy({ at: [Math.cos(a) * 2.6, 0, Math.sin(a) * 2.2], color: [C.pink, C.sky, C.mint, C.yellow, C.purple, C.orange][i], s: 0.8 }); b.rotation.y = -a - Math.PI / 2; ietf.add(b); return b; });
        [['🏛️ IETF: Internet protocols', -3.8, -3.0, C.orange], ['🕸️ W3C: the web', 3.8, -3.0, C.blue], ['📡 IEEE: Ethernet & Wi-Fi', -3.6, 3.0, C.purple], ['☎️ ITU: radio & phones', 3.6, 3.0, C.mint]]
          .forEach(([t, x, z, c]) => ietf.add(K.at(K.label(t, { size: 0.36, color: c }), x, 0.8, z)));
        ietf.visible = false; st.add(ietf);
        // 5. IXP
        const ixp = (W.ixp = new T.Group());
        ixp.add(K.at(K.zone(3.6, 2.6, C.mint, { label: '🤝 Internet Exchange Point', opacity: 0.3 }), 0, 0, 0));
        ixp.add(K.sw({ at: [0, 0, 0], color: C.mint, scale: 1.6 }));
        IXPS.forEach(([x, , z, c, t]) => { ixp.add(K.router({ at: [x, 0, z], color: c, label: t })); ixp.add(K.cable([x, 0.2, z], [x * 0.2, 0.2, z * 0.2], { arc: 0.1, color: c, r: 0.05 })); });
        ixp.add(K.building({ at: FAR, h: 1.6, w: 1.2, d: 1.0, color: C.steel, label: '🌊 faraway transit hub' }));
        W.longA = K.cable([-4.6, 0.3, -2.6], [FAR[0], 0.6, FAR[2]], { arc: 3.2, color: C.grey, r: 0.04 }); ixp.add(W.longA);
        W.longB = K.cable([4.6, 0.3, -2.6], [FAR[0], 0.6, FAR[2]], { arc: 1.2, color: C.grey, r: 0.04 }); ixp.add(W.longB);
        ixp.visible = false; st.add(ixp);
        // 6. neutrality toll gate
        const neut = (W.neut = new T.Group());
        neut.add(K.at(K.box(14, 0.06, 1.2, C.yellow, { opacity: 0.5 }), 0, 0.03, -1.4));
        neut.add(K.at(K.box(14, 0.06, 1.2, C.grey, { opacity: 0.5 }), 0, 0.03, 1.4));
        neut.add(K.at(K.box(0.9, 1.6, 4.2, C.orange), 0, 0.8, 0));
        neut.add(K.at(K.label('🏢 ISP', { size: 0.4, color: C.orange }), 0, 2.1, 0));
        neut.add(K.building({ at: [-7, 0, -1.4], h: 1.6, w: 1.1, d: 1.0, color: C.purple, label: '💰 BigVideo Co' }));
        neut.add(K.house({ at: [-7, 0, 1.6], color: C.mint, label: '🌱 tiny startup', scale: 0.6 }));
        neut.add(K.house({ at: [7, 0, 0], label: '🏡 viewers', scale: 0.7 }));
        W.laneF = K.label('🚀 fast lane', { size: 0.34, color: C.orange }); W.laneF.position.set(3.6, 0.6, -2.3); neut.add(W.laneF);
        W.laneS = K.label('🐢 slow lane', { size: 0.34, color: C.grey }); W.laneS.position.set(3.6, 0.6, 2.4); neut.add(W.laneS);
        neut.visible = false; st.add(neut);
        // 7. you
        W.you = st.add(K.house({ at: [0, 0, 0.2], color: C.cream, label: '🏡 you', scale: 0.8 })); W.you.visible = false;
        return W;
      },
      steps: [
        {
          chip: '🧩 No owner', title: 'Nobody owns it — everybody runs a piece 🧩', dur: 15,
          text: 'The Internet is <b>tens of thousands of separate networks</b> — schools, phone companies, clouds, banks, home ISPs. Each one is an <b>Autonomous System</b> (AS) with its own number, run by its own people. They simply <b>agree to connect</b> and pass each other’s packets. No king, no single off-switch. 👑❌',
          async run(s, W) {
            only(s, W, ['ases']);
            s.label('👑❌ no single owner', [0, 2.4, 0.4], { size: 0.45, color: C.orange });
            await s.loop(async () => {
              const a = Math.floor(Math.random() * 6); let b = Math.floor(Math.random() * 6); if (b === a) b = (a + 3) % 6;
              const path = [a]; let cur = a, guard = 0;
              while (cur !== b && guard++ < 6) { const nx = ISL_LINKS.filter(l => l.includes(cur)).map(l => (l[0] === cur ? l[1] : l[0])); const best = nx.includes(b) ? b : nx[Math.floor(Math.random() * nx.length)]; path.push(best); cur = best; }
              const p = s.packet({ color: ISL[a][3], size: 0.24 });
              await s.hop(p, path.map(i => [ISL[i][0], 0.9, ISL[i][2]]), { speed: 6 }); s.remove(p);
            }, 0.25);
          }
        },
        {
          chip: '🏷️ Addresses', title: 'Who hands out addresses? 🏷️', dur: 16,
          text: 'IP addresses must never clash, so they’re shared out like a family tree. <b>IANA</b> 🏷️ keeps the master list and gives big blocks to <b>five regional registries</b> 🌍. They give smaller blocks to <b>ISPs</b> and universities, and your ISP gives <b>one address</b> to your home. 🏡',
          async run(s, W) {
            only(s, W, ['addr']);
            await s.loop(async () => {
              const r = Math.floor(Math.random() * 5);
              const p = s.packet({ color: RIR[r][2], label: '📦 big block', size: 0.3 });
              await s.hop(p, [[0, 2.8, -4.2], [RX(r), 1.7, -0.8]], { speed: 5 });
              s.log(`🏷️ IANA → ${RIR[r][0]}`);
              K.relabel(p, '📦 smaller block', { color: RIR[r][2] });
              const isp = [-5, 0, 5][r % 3];
              await s.hop(p, [[RX(r), 1.7, -0.8], [isp, 1.2, 2.4]], { speed: 5 });
              if (isp === 0) { K.relabel(p, '🏷️ 1 address', { color: C.mint }); await s.hop(p, [[0, 1.2, 2.4], [2.4, 1.2, 4.4]], { speed: 4 }); s.log('🏡 your router gets its public address', '#2fd6a0'); }
              s.remove(p);
            }, 0.4);
          }
        },
        {
          chip: '📛 Names', title: 'Who’s in charge of names? 📛', cam: [0, 10.5, 12], look: [-0.5, 0.6, 0.6], dur: 18,
          text: 'You buy <b>cats.org</b> from a <b>registrar</b> 🛒, which records it with the <b>.org registry</b> 📛. At the very top is the <b>DNS root</b> 🌳, overseen by ICANN/IANA and served by <b>13 root servers</b> (A to M) — each copied in hundreds of cities. Every name on the Internet hangs from this one tree.',
          async run(s, W) {
            only(s, W, ['names']);
            await s.loop(async () => {
              const p = s.packet({ color: C.pink, label: '🛒 buy cats.org', size: 0.26 });
              await s.hop(p, [[-6.4, 1.0, 3.6], [-6.2, 1.6, 0.8]], { speed: 4 });
              K.relabel(p, '📝 cats.org → .org registry', { color: C.purple });
              await s.hop(p, [[-6.2, 1.6, 0.8], [0, 1.5, 3.6]], { speed: 4 }); s.remove(p);
              s.log('📛 cats.org is now registered in .org');
              if (!s.alive) return;
              const r = Math.floor(Math.random() * 13), rp = rootPos(r);
              const q = s.packet({ color: C.yellow, label: '❓ where is .org?', size: 0.24 });
              await s.hop(q, [[-6.4, 1.0, 3.6], [rp[0], 1.0, rp[2]]], { speed: 5 });
              K.relabel(q, `🌳 root ${ROOT[r]}: ask .org`, { color: C.orange });
              await s.hop(q, [[rp[0], 1.0, rp[2]], [0, 1.5, 3.6]], { speed: 5 });
              K.relabel(q, '📛 .org: cats.org is at …', { color: C.mint });
              await s.hop(q, [[0, 1.5, 3.6], [-6.4, 1.0, 3.6]], { speed: 5 }); s.remove(q);
              s.log(`🌳 root server ${ROOT[r]} → .org → answer ✅`, '#2fd6a0');
            }, 0.6);
          }
        },
        {
          chip: '📜 Rules', title: 'Who writes the rules? 📜', cam: [0, 7.5, 9], look: [0, 1, 0], dur: 16,
          text: 'Protocols like TCP, HTTP and QUIC are written by the <b>IETF</b> 📜 — an open group anyone can join. Someone writes a <b>draft</b>, people argue (politely 😄) by email, test it with <b>real code</b>, and when there’s “<b>rough consensus</b>” it becomes an <b>RFC</b>. Other groups handle the web (W3C), Wi-Fi & Ethernet (IEEE) and radio (ITU).',
          async run(s, W) {
            only(s, W, ['ietf']);
            await s.loop(async () => {
              const doc = s.add(K.at(K.box(0.6, 0.04, 0.8, C.white), 0, 0.86, 0));
              const tag = s.label('📝 draft-new-protocol-00', [0, 1.5, 0], { size: 0.32, color: C.grey });
              for (let v = 1; v <= 3 && s.alive; v++) {
                const i = Math.floor(Math.random() * 6), b = W.people[i];
                const sp = s.label(['💬 what about security?', '💬 I tested it — works!', '💬 make the header smaller', '🎵 hmmm (agree)'][v % 4], [b.position.x, 1.9, b.position.z], { size: 0.3, color: C.purple });
                await s.sleep(1.2); s.remove(sp);
                tag.userData.set(`📝 draft-new-protocol-0${v}`);
              }
              if (!s.alive) return;
              tag.userData.set('🎉 RFC 9999 published!', { color: C.orange });
              await s.move(doc, [0, 2.4, 0], 1.0, { ease: K.E.back });
              s.log('📜 rough consensus + running code = a new RFC', '#2fd6a0');
              await s.sleep(2); s.remove(doc); s.remove(tag);
            }, 0.4);
          }
        },
        {
          chip: '🤝 IXP', title: 'Where networks meet: exchange points 🤝', dur: 18,
          text: 'Two ISPs in the same city used to swap traffic through a <b>faraway hub</b> 🌊 — sometimes on another continent! At an <b>Internet Exchange Point</b> 🤝 they plug into one shared switch in the same building and <b>peer</b> directly. Shorter trip, lower ping, cheaper for everyone.',
          async run(s, W) {
            only(s, W, ['ixp']);
            const b = s.add(K.board(['…'], { title: '⏱️ ISP A → ISP B', color: C.mint, w: 2.8 }));
            b.position.set(0, 3.8, -3.2);
            await s.loop(async () => {
              b.userData.set(['before: via faraway hub', '⏱️ 120 ms 🐢']);
              s.log('🐢 before: ISP A → faraway hub → ISP B');
              const p = s.packet({ color: C.pink, label: 'A → B', size: 0.24 });
              await s.send(null, [[W.longA, false], [W.longB, true]], { obj: p, speed: 4, keep: true }); s.remove(p);
              if (!s.alive) return;
              b.userData.set([{ t: 'after: peering at the IXP', c: C.mint, b: 1 }, '⏱️ 4 ms 🚀']);
              s.log('🚀 now: ISP A → IXP switch → ISP B (same city)', '#2fd6a0');
              for (let i = 0; i < 4 && s.alive; i++) { const q = s.packet({ color: C.mint, label: 'A → B', size: 0.24 }); await s.hop(q, [[-4.6, 0.9, -2.6], [0, 0.9, 0], [4.6, 0.9, -2.6]], { speed: 6 }); s.remove(q); }
              await s.sleep(1);
            }, 0.4);
          }
        },
        {
          chip: '⚖️ Neutrality', title: 'Should all packets be treated equally? ⚖️', dur: 18,
          text: '<b>Net neutrality</b> is the idea that your ISP should treat all lawful traffic the <b>same</b>. Here, a big company pays for a <b>fast lane</b> 🚀 while a tiny startup is stuck in the <b>slow lane</b> 🐢. Then we flip to <b>neutral</b> mode: everyone shares the same road. Different countries have different rules about this.',
          async run(s, W) {
            only(s, W, ['neut']);
            const b = s.add(K.board(['…'], { title: '⚖️ mode', color: C.orange, w: 2.6 }));
            b.position.set(0, 3.8, -3.0);
            s.undoLater(() => { W.laneF.visible = true; W.laneS.userData.set('🐢 slow lane', { color: C.grey }); });
            await s.loop(async () => {
              for (const neutral of [false, true]) {
                if (!s.alive) return;
                b.userData.set([neutral ? { t: '⚖️ neutral: same lane for all', c: C.mint, b: 1 } : { t: '💰 paid fast lane', c: C.orange, b: 1 }]);
                W.laneF.visible = !neutral; W.laneS.userData.set(neutral ? '🛣️ one lane for everyone' : '🐢 slow lane', { color: neutral ? C.mint : C.grey });
                const t0 = Date.now();
                while (s.alive && Date.now() - t0 < 6000) {
                  (async () => { const p = s.packet({ color: C.purple, label: '🎬', size: 0.24 }); await s.hop(p, [[-6.2, 0.6, neutral ? 1.4 : -1.4], [0, 0.6, neutral ? 1.4 : -1.4], [6.2, 0.6, 0.4]], { speed: neutral ? 4 : 7 }); s.remove(p); })();
                  (async () => { const p = s.packet({ color: C.mint, label: '🌱', size: 0.24 }); await s.hop(p, [[-6.2, 0.6, 1.4], [0, 0.6, 1.4], [6.2, 0.6, 0.4]], { speed: neutral ? 4 : 1.6 }); s.remove(p); })();
                  await s.sleep(0.9);
                }
              }
            }, 0.2);
          }
        },
        {
          chip: '🙋 You', title: 'You’re part of it too 🙋', dur: 15,
          text: 'Your home network is one small piece of this giant shared machine 🏡. Keeping your devices <b>updated</b>, using <b>strong passwords</b> and turning on <b>IPv6</b> helps everyone. The Internet works because millions of people quietly <b>cooperate</b> — and now you know how! 🌍💛',
          async run(s, W) {
            only(s, W, ['ases', 'you']);
            s.pulse(W.you, 0.08, 3);
            const tips = ['🔄 update your devices', '🔑 strong passwords', '🌐 turn on IPv6', '🤝 be kind online'];
            let k = 0;
            await s.loop(async () => {
              const i = Math.floor(Math.random() * 6);
              const p = s.packet({ color: ISL[i][3], label: tips[k++ % 4], size: 0.24 });
              await s.hop(p, [[0, 1.4, 0.2], [ISL[i][0], 0.9, ISL[i][2]]], { speed: 4 }); s.remove(p);
            }, 0.5);
          }
        }
      ]
    },

    quiz: [
      { q: 'Who owns the whole Internet?', o: ['One big company', 'The United Nations', 'Nobody — thousands of networks each run their own piece', 'The first person online'], a: 2, why: 'It’s a cooperation of independent networks.' },
      { q: 'Who hands out IP address blocks to ISPs in a region?', o: ['Regional Internet Registries (like RIPE NCC or APNIC)', 'Web browsers', 'Phone makers', 'Your teacher'], a: 0, why: 'IANA → RIRs → ISPs → you.' },
      { q: 'What is an RFC?', o: ['A type of cable', 'A published Internet standard/document from the IETF', 'A router brand', 'A virus'], a: 1, why: 'RFCs describe protocols like TCP, HTTP and QUIC.' },
      { q: 'Why do networks connect at Internet Exchange Points?', o: ['To swap traffic directly and locally', 'To store movies', 'To charge users more', 'To turn off the Internet'], a: 0, why: 'Shorter paths, lower ping, lower cost.' },
      { q: 'Net neutrality is about…', o: ['Wi-Fi colours', 'Whether ISPs should treat all lawful traffic equally', 'Router passwords', 'Cable length'], a: 1, why: 'It’s a policy debate with different rules in different countries.' }
    ]
  });
})();
