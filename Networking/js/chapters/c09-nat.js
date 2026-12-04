(function () {
  'use strict';
  const NET = window.NET, K = NET.K, C = K.C || {};
  const PUB = '203.0.113.7';

  NET.chapter({
    id: 'nat', title: 'Private Networks & NAT', short: 'Private IPs & NAT', emoji: '🏰', color: 'pink', level: 'Explorer', mins: 12,
    blurb: 'Why your laptop’s address only works at home, how the router swaps private addresses for one public address (NAT), and how port forwarding lets friends in.',
    eli5: 'Inside your home, devices use <b>room numbers</b> that only make sense inside the house (private IPs). When they talk to the Internet, the router swaps in the house’s real <b>street address</b> (public IP) and writes down who asked, so the replies go to the right room. That trick is called <b>NAT</b>!',

    body: H => `
      ${H.scene('Watch the router swap addresses', 'Look at the labels on the packets change as they pass through the router — and the NAT table fill up.')}

      ${H.section('🏨', 'Like a hotel with one phone number', '', H.story('Room 12, please!', 'hotel', '0 0 520 260', `
        <p>A hotel has <b>one public phone number</b>, but hundreds of rooms. Guests call out through the reception, which notes "Room 12 is calling the pizza place". When the pizza place calls back, reception knows to connect them to <b>Room 12</b>.</p>
        <p>Your router is that reception desk 🛎️. Room numbers = <b>private IPs</b>. Hotel number = <b>public IP</b>. The notebook = the <b>NAT table</b>.</p>`))}

      ${H.cards([
        ['🏠', 'Private IPs', '<code>10.x.x.x</code>, <code>172.16–31.x.x</code>, <code>192.168.x.x</code>. Reused in millions of homes — never routed on the Internet.', 'pink'],
        ['🌍', 'Public IP', 'Your home’s one real Internet address, given by your ISP. Look up "what is my IP" to see it.', 'blue'],
        ['🔄', 'NAT / PAT', 'Network (and Port) Address Translation: swap private IP:port ↔ public IP:port, remember it in a table.', 'orange'],
        ['🚪', 'Port forwarding', 'A permanent rule: "anything arriving on public port 25565 goes to the console". Lets friends reach your game server.', 'purple'],
        ['🏢', 'CGNAT', 'When ISPs run out of IPv4, they NAT whole neighbourhoods too — so you may be behind <b>two</b> NATs.', 'yellow'],
        ['🌌', 'IPv6', 'Enough addresses for everyone, so no NAT needed — but you still need a firewall.', 'sky']
      ])}

      ${H.section('🎮', 'Game: You are the router!', 'Devices send requests. Replies come back to your public IP. Deliver each one to the right device — or drop the strangers!', H.widget('🧭 NAT router simulator', `
        <div class="row" style="margin-bottom:10px">
          <button class="btn sm" data-dev="0" type="button" style="--c:var(--purple);color:#fff">💻 Laptop opens a website</button>
          <button class="btn sm" data-dev="1" type="button" style="--c:var(--pink);color:#fff">📱 Phone opens a video</button>
          <button class="btn sm" data-dev="2" type="button" style="--c:var(--mint)">🎮 Console joins a game</button>
        </div>
        <div class="table-wrap nat-game"><table class="tbl"><thead><tr><th>Inside (private)</th><th>Outside (public)</th><th>Talking to</th></tr></thead><tbody id="natRows"><tr><td colspan="3" class="muted">empty — press a device button 👆</td></tr></tbody></table></div>
        <div style="margin-top:12px"><button class="btn sm ghost" id="natNext" type="button">📨 Next incoming packet</button></div>
        <div id="natPkt" style="margin-top:10px"></div>
        <div class="row" id="natChoices" style="margin-top:8px"></div>
        <div class="feedback" id="natFb"></div>`, 'mini game'))}

      ${H.tips('Best practices', [
        'Don’t open ports you don’t need. Prefer a <b>VPN</b> (or a mesh VPN) to reach home devices remotely.',
        'Turn <b>UPnP off</b> unless you need it — it lets any app open ports on your router.',
        'Remember NAT is <b>not a security feature</b> — use a real firewall (and keep it on with IPv6).',
        'Hosting a game or camera? Use port forwarding to a <b>reserved</b> IP so the rule never points at the wrong device.',
        'Behind CGNAT? Port forwarding won’t work — ask the ISP for a public IP, use IPv6 or a relay/tunnel service.',
        'Long-lived connections (chats, games) should send small <b>keep-alives</b> so the NAT entry doesn’t expire.'
      ])}

      ${H.nerd('NAT types, hole punching and why P2P is hard', `
        <ul>
          <li><b>Static NAT</b> (1 private ↔ 1 public), <b>dynamic NAT</b> (pool of public IPs), <b>PAT / NAPT</b> (many private → one public, different ports — what home routers do).</li>
          <li>NAT behaviours: <b>full-cone</b> (anyone can reply to a mapping), <b>restricted / port-restricted</b>, and <b>symmetric</b> (new mapping per destination — the hardest for P2P).</li>
          <li><b>STUN</b> tells a device its public IP:port; <b>UDP hole punching</b> lets two NATed peers connect directly; <b>TURN</b> relays traffic when nothing else works (WebRTC uses all three, see the Protocol Zoo).</li>
          <li><b>Hairpin NAT</b>: reaching your own public IP from inside your LAN — some routers can’t.</li>
          <li>NAT entries time out (UDP often ~30–120 s, TCP longer). Apps send keep-alives.</li>
          <li><b>CGNAT</b> uses the shared range <code>100.64.0.0/10</code>. <b>NAT64</b> lets IPv6-only phones reach IPv4 websites.</li>
        </ul>`)}

      ${H.fact('NAT was meant as a <b>temporary</b> fix in the 1990s until IPv6 arrived. Decades later, it is still holding most of the IPv4 Internet together! 🩹')}
    `,

    sketches: {
      hotel(d) {
        d.rect(30, 60, 210, 170, { fill: 'pink', style: 'hachure', gap: 9 });
        d.text(135, 42, '🏨 Hotel (your home)', { size: 18, bold: true });
        [[70, 100, '12'], [130, 100, '14'], [190, 100, '15'], [70, 170, '21'], [130, 170, '22'], [190, 170, '23']].forEach(([x, y, n]) => d.rect(x - 22, y - 20, 44, 40, { fill: 'white', style: 'solid', rough: 0.6, label: n, size: 16, tc: '#26243a' }));
        d.emoji(290, 145, '🛎️', 40);
        d.text(290, 190, 'reception\n(router)', { size: 15 });
        d.note(300, 40, 120, 56, '📓 Room 12 →\npizza place', { size: 14 });
        d.emoji(470, 145, '🍕', 46); d.text(470, 195, 'pizza place\n(website)', { size: 15 });
        d.arrow(325, 135, 435, 135, { color: 'orange', label: 'calls from +1-555-HOTEL', flow: true, size: 13 });
        d.arrow(435, 160, 325, 160, { color: 'mint', flow: true });
        d.arrow(258, 150, 85, 112, { color: 'mint', bend: 20, flow: true });
      }
    },

    init(root) {
      const devs = [{ n: '💻 Laptop', ip: '192.168.1.10', dst: '93.184.216.34:443 (cats.example)' }, { n: '📱 Phone', ip: '192.168.1.11', dst: '198.51.100.20:443 (video site)' }, { n: '🎮 Console', ip: '192.168.1.12', dst: '203.0.113.90:3074 (game server)' }];
      const rows = []; let nextPort = 40001, score = 0, total = 0, cur = null;
      const tb = root.querySelector('#natRows'), pkt = root.querySelector('#natPkt'), ch = root.querySelector('#natChoices'), fb = root.querySelector('#natFb');
      const draw = () => { tb.innerHTML = rows.length ? rows.map(r => `<tr><td>${devs[r.d].n} <code>${devs[r.d].ip}:${r.lp}</code></td><td><code>${PUB}:${r.pp}</code></td><td>${devs[r.d].dst}</td></tr>`).join('') : '<tr><td colspan="3" class="muted">empty — press a device button 👆</td></tr>'; };
      root.querySelectorAll('[data-dev]').forEach(b => b.addEventListener('click', () => {
        const d = +b.dataset.dev; rows.push({ d, lp: 50000 + Math.floor(Math.random() * 9000), pp: nextPort++ }); draw();
        fb.innerHTML = `📤 ${devs[d].n} sent a request. You swapped <code>${devs[d].ip}</code> for <code>${PUB}:${nextPort - 1}</code> and wrote it in the table.`;
      }));
      root.querySelector('#natNext').addEventListener('click', () => {
        const stranger = !rows.length || Math.random() < 0.3;
        if (stranger) cur = { port: 6000 + Math.floor(Math.random() * 2000), from: '45.33.' + Math.floor(Math.random() * 200) + '.9', ans: -1 };
        else { const r = rows[Math.floor(Math.random() * rows.length)]; cur = { port: r.pp, from: devs[r.d].dst.split(' ')[0], ans: r.d }; }
        pkt.innerHTML = `<span class="packet-card">📨 from <b>${cur.from}</b> → to <b>${PUB}:${cur.port}</b></span>`;
        ch.innerHTML = devs.map((d, i) => `<button class="btn sm ghost" data-c="${i}" type="button">deliver to ${d.n}</button>`).join('') + `<button class="btn sm" data-c="-1" type="button" style="--c:var(--red);color:#fff">🚫 drop it</button>`;
        fb.textContent = 'Look at the port number and check your table 👀';
        ch.querySelectorAll('button').forEach(b => b.addEventListener('click', () => {
          if (!cur) return; total++;
          const ok = +b.dataset.c === cur.ans;
          if (ok) score++;
          fb.innerHTML = (ok ? '✅ Correct! ' : '❌ Oops! ') + (cur.ans < 0 ? 'No table entry for that port → it’s an uninvited packet. Drop it! 🛡️' : `Port ${cur.port} belongs to ${devs[cur.ans].n}.`) + ` <b>Score: ${score}/${total}</b>`;
          if (ok && score % 5 === 0) NET.confetti(18);
          cur = null; ch.innerHTML = '';
        }));
      });
    },

    scene: {
      ground: [22, 12], cam: [-0.5, 9, 13], look: [-0.5, 0.6, 0], dur: 12,
      build(st) {
        const W = {};
        st.add(K.at(K.zone(7.2, 8, C.pink, { label: '🏠 Private network 192.168.1.x', lz: -4.2, floor: 'wood' }), -6.6, 0, 0.3));
        st.add(K.at(K.zone(4.6, 3.8, C.purple, { label: "🏚️ Neighbour (also 192.168.1.x!)", lz: -2.1, opacity: 0.2, floor: 'wood' }), 8.2, 0, 3.6));
        W.lap = st.add(K.laptop({ at: [-8.6, 0, -2.2], label: '💻 192.168.1.10' }));
        W.phone = st.add(K.phone({ at: [-8.4, 0, 2.6], label: '📱 192.168.1.11' }));
        W.con = st.add(K.tv({ at: [-5.4, 0, 2.9], label: '🎮 192.168.1.12', screen: '🎮', ry: 0.2 }));
        W.router = st.add(K.router({ at: [-2.6, 0, 0], label: '🧭 inside .1 | outside 203.0.113.7', labelY: 1.45 }));
        W.cloud = st.add(K.cloud({ at: [2.4, 2.6, -1.0], label: '☁️ Internet' }));
        W.srv = st.add(K.server({ at: [7.6, 0, -2.6], label: '🐱 cats.example 93.184.216.34', stripe: C.orange }));
        W.nb = st.add(K.laptop({ at: [8.2, 0, 3.8], label: '💻 192.168.1.10 (same!)', color: C.orange }));
        W.bad = st.add(K.buddy({ at: [5.2, 0, 0.8], color: C.red, hat: 'spy', label: '😈 stranger' }));
        W.bad.visible = false;
        W.friend = st.add(K.buddy({ at: [5.2, 0, 0.8], color: C.mint, hat: 'cap', label: '🧒 friend' }));
        W.friend.visible = false;
        const y = 0.06;
        W.cLap = st.add(K.cable([-8.2, y, -2.0], [-3.0, y, -0.15], { color: C.pink }));
        W.cPh = st.add(K.cable([-8.1, y, 2.4], [-3.0, y, 0.15], { color: C.pink }));
        W.cCon = st.add(K.cable([-5.3, y, 2.6], [-2.8, y, 0.3], { color: C.pink }));
        W.cOut = st.add(K.cable([-2.1, 0.15, 0], [1.4, 2.2, -0.9], { arc: 1, color: C.orange, r: 0.06 }));
        W.cSrv = st.add(K.cable([3.4, 2.4, -1.2], [7.6, 1.9, -2.5], { arc: 0.6, color: C.orange, r: 0.06 }));
        W.cBad = K.curve([5.2, 0.6, 0.8], [3.0, 1.6, -0.6], { arc: 0.6 });
        W.board = st.add(K.board(['(empty)'], { title: '📓 NAT table', color: C.pink, w: 4.4 }));
        W.board.position.set(-2.4, 3.2, -1.6);
        W.board.visible = false;
        return W;
      },
      steps: [
        {
          chip: '1 · Private IPs', title: 'Private addresses: only valid at home 🏠', cam: [0.5, 8.5, 12], look: [0, 0.5, 0.6], dur: 10,
          text: 'Your devices have <b>private</b> addresses like <code>192.168.1.10</code>. Your neighbour’s laptop has <b>the same one</b> — and that’s fine, because private addresses never travel on the Internet. Only your router has a <b>public</b> address: <code>203.0.113.7</code>.',
          async run(s, W) {
            s.pulse(W.lap, 0.1); s.pulse(W.nb, 0.1);
            s.label('😲 same address, different homes!', [0, 1.6, 3.6], { color: C.purple, size: 0.4 });
            s.log('private ranges: 10.0.0.0/8 · 172.16.0.0/12 · 192.168.0.0/16');
            s.log('public (router WAN side): 203.0.113.7');
          }
        },
        {
          chip: '2 · Going out', title: 'Going out: the router swaps the "from" address 🔄', cam: [-2, 7, 9.5], look: [-2.2, 1.2, -0.6], dur: 13,
          text: 'The laptop sends <b>from 192.168.1.10:51000</b>. The private address can’t go on the Internet, so the router <b>rewrites</b> it to <b>from 203.0.113.7:40001</b> and writes a line in its <b>NAT table</b> to remember who asked.',
          async run(s, W) {
            s.show(W.board, true);
            await s.loop(async () => {
              W.board.userData.set(['(empty)']);
              const p = s.packet({ color: C.yellow, label: 'from 192.168.1.10:51000\nto 93.184.216.34:443', labelSize: 0.28 });
              await s.send({}, [W.cLap], { obj: p, keep: true, speed: 4 });
              s.pulse(W.router, 0.12);
              await s.sleep(0.4);
              K.relabel(p, 'from 203.0.113.7:40001\nto 93.184.216.34:443', { color: C.orange });
              W.board.userData.set([{ t: '192.168.1.10:51000 ⇄ 203.0.113.7:40001', b: 1 }]);
              s.log('🔄 rewrite: 192.168.1.10:51000 → 203.0.113.7:40001 (saved in table)', '#ffd84f');
              await s.sleep(1);
              await s.send({}, [W.cOut, W.cSrv], { obj: p, speed: 5 });
              s.log('🐱 server sees a request from 203.0.113.7 — it never sees 192.168.1.10');
              await s.sleep(1.5);
            }, 0.5);
          }
        },
        {
          chip: '3 · Coming back', title: 'Coming back: look up the table 📓', cam: [-2, 7, 9.5], look: [-2.2, 1.2, -0.6], dur: 12,
          text: 'The reply is addressed <b>to 203.0.113.7:40001</b>. The router checks its NAT table — "port 40001 belongs to the laptop!" — swaps the address back to <b>192.168.1.10:51000</b> and delivers it.',
          async run(s, W) {
            s.show(W.board, true);
            W.board.userData.set([{ t: '192.168.1.10:51000 ⇄ 203.0.113.7:40001', b: 1 }]);
            await s.loop(async () => {
              const p = s.packet({ color: C.mint, label: 'from 93.184.216.34:443\nto 203.0.113.7:40001', labelSize: 0.28 });
              await s.send({}, [[W.cSrv, true], [W.cOut, true]], { obj: p, keep: true, speed: 5 });
              s.pulse(W.router, 0.12);
              s.log('📓 lookup :40001 → 192.168.1.10:51000');
              await s.sleep(0.6);
              K.relabel(p, 'from 93.184.216.34:443\nto 192.168.1.10:51000', { color: C.pink });
              await s.sleep(0.8);
              await s.send({}, [[W.cLap, true]], { obj: p, speed: 4 });
              K.setScreen(W.lap, '🐱'); s.log('💻 laptop got its cat 🐱', '#2fd6a0');
              await s.sleep(1.2); K.setScreen(W.lap, '😀');
            }, 0.5);
          }
        },
        {
          chip: '4 · Sharing 1 IP', title: 'Many devices, one public address 👨‍👩‍👧', cam: [-2, 7.5, 10.5], look: [-2.5, 1.2, 0], dur: 13,
          text: 'Laptop, phone and console all go out at once. They all become <b>203.0.113.7</b>, but each gets a <b>different port</b> (40001, 40002, 40003). That’s how one public IP can serve a whole family — this is <b>PAT</b> (port address translation).',
          async run(s, W) {
            s.show(W.board, true);
            const rows = [{ t: '192.168.1.10:51000 ⇄ :40001  💻', b: 1 }, { t: '192.168.1.11:52113 ⇄ :40002  📱', b: 1 }, { t: '192.168.1.12:3074  ⇄ :40003  🎮', b: 1 }];
            await s.loop(async () => {
              W.board.userData.set(['(empty)']);
              const devs = [[W.cLap, 0, '💻'], [W.cPh, 1, '📱'], [W.cCon, 2, '🎮']];
              await Promise.all(devs.map(async ([c, i, e], k) => {
                await s.sleep(k * 0.35);
                const p = s.packet({ color: [C.purple, C.pink, C.mint][i], label: `${e} from .1${i}` });
                await s.send({}, [c], { obj: p, keep: true, speed: 4 });
                K.relabel(p, `${e} from 203.0.113.7:4000${i + 1}`);
                W.board.userData.set(rows.slice(0, Math.max(i + 1, W.board.userData.rows.filter(r => typeof r === 'object').length)));
                await s.sleep(0.5);
                await s.send({}, [W.cOut], { obj: p, speed: 5 });
              }));
              W.board.userData.set(rows);
              s.log('one public IP, three conversations, three ports ✅');
              await s.sleep(2);
            }, 0.5);
          }
        },
        {
          chip: '5 · Strangers', title: 'Uninvited packets get dropped 🚫', cam: [0, 7.5, 10.5], look: [0.5, 1, 0], dur: 11,
          text: 'A stranger sends a packet to <b>203.0.113.7:6000</b>. The router looks in its table… no one inside asked for that! It has nowhere to send it, so it <b>drops</b> it. This makes NAT act a bit like a shield (but a real firewall is still a must).',
          async run(s, W) {
            s.show(W.board, true); s.show(W.bad, true);
            W.board.userData.set([{ t: '192.168.1.10:51000 ⇄ :40001  💻', b: 1 }]);
            await s.loop(async () => {
              const p = s.packet({ color: C.red, label: '😈 to 203.0.113.7:6000' });
              await s.along(p, W.cBad, 1, { lift: 0 });
              await s.send({}, [[W.cOut, true]], { obj: p, keep: true, speed: 4 });
              s.log('📓 lookup :6000 → no entry → DROP 🚫', '#ff9fb8');
              const n = s.label('🚫 not in my table!', [-2.6, 2.2, 0], { color: C.red, size: 0.4 });
              await s.drop(p); s.remove(p); await s.sleep(1); s.remove(n);
            }, 0.6);
          }
        },
        {
          chip: '6 · Port forwarding', title: 'Port forwarding: a permanent welcome mat 🚪', cam: [0, 7.5, 10.5], look: [-0.5, 1, 0.5], dur: 12,
          text: 'Want a friend to join the game server on your console? Add a <b>port-forwarding rule</b>: "everything arriving on port <b>25565</b> goes to <b>192.168.1.12</b>". Now that door is always open — so only open the doors you really need.',
          async run(s, W) {
            s.show(W.board, true); s.show(W.friend, true);
            W.board.userData.set([{ t: 'RULE  :25565 → 192.168.1.12:25565  🎮', b: 1, c: C.purple }]);
            await s.loop(async () => {
              const p = s.packet({ color: C.mint, label: '🧒 to 203.0.113.7:25565' });
              await s.along(p, W.cBad, 1, { lift: 0 });
              await s.send({}, [[W.cOut, true]], { obj: p, keep: true, speed: 4 });
              s.log('🚪 rule matches :25565 → forward to the console');
              K.relabel(p, '🧒 to 192.168.1.12:25565');
              await s.sleep(0.6);
              await s.send({}, [[W.cCon, true]], { obj: p, speed: 4 });
              K.setScreen(W.con, '🤝'); await s.sleep(1); K.setScreen(W.con, '🎮');
            }, 0.6);
          }
        },
        {
          chip: '7 · CGNAT & IPv6', title: 'NAT inside NAT, and the IPv6 escape 🌌', cam: [0.5, 8, 12], look: [0, 1, 0], dur: 11,
          text: 'Many ISPs ran out of IPv4 too, so they put whole neighbourhoods behind <b>another</b> NAT (<b>CGNAT</b>, addresses like <code>100.64.x.x</code>). That breaks port forwarding. <b>IPv6</b> fixes the root problem: every device gets a real public address — with a firewall in front.',
          async run(s, W) {
            const isp = s.add(K.server({ at: [0.6, 0, 1.8], h: 1.2, label: '🏢 ISP CGNAT', stripe: C.yellow }));
            s.pop(isp, 0.5);
            await s.loop(async () => {
              const p = s.packet({ color: C.yellow, label: 'from 192.168.1.10' });
              await s.send({}, [W.cLap], { obj: p, keep: true, speed: 4 });
              K.relabel(p, 'from 100.64.12.7 (NAT #1)'); s.log('NAT #1 (home router): 192.168.1.10 → 100.64.12.7');
              await s.move(p, [0.6, 1.8, 1.8], 1);
              K.relabel(p, 'from 198.51.100.3 (NAT #2)'); s.log('NAT #2 (ISP CGNAT): 100.64.12.7 → 198.51.100.3', '#ffd84f');
              await s.move(p, [2.4, 2.4, -1], 0.8); s.remove(p);
              const v6 = s.label('🌌 IPv6: 2001:db8:1::10 — no swapping needed', [-4.5, 3.2, 0], { color: C.sky, size: 0.42 });
              await s.sleep(2.2); s.remove(v6);
            }, 0.5);
          }
        }
      ]
    },

    quiz: [
      { q: 'Which of these is a private IP address?', o: ['8.8.8.8', '192.168.1.10', '93.184.216.34', '203.0.113.7'], a: 1, why: '192.168.x.x is a private range — it only works inside a local network.' },
      { q: 'What does the router remember in its NAT table?', o: ['Your passwords', 'Which inside device:port matches which outside port', 'Your browsing history forever', 'The Wi-Fi colour'], a: 1, why: 'The table maps private IP:port ↔ public IP:port so replies can be delivered.' },
      { q: 'A packet arrives for a port nobody inside asked for and no rule exists. What happens?', o: ['It goes to every device', 'It is dropped', 'It goes to the printer', 'The router crashes'], a: 1, why: 'No table entry, no forwarding rule → nowhere to send it → dropped.' },
      { q: 'Why does IPv6 mostly not need NAT?', o: ['It is slower', 'There are enough addresses for every device', 'It has no addresses', 'It only works on phones'], a: 1, why: '128-bit addresses = enough for everything. (Keep a firewall though!)' }
    ]
  });
})();
