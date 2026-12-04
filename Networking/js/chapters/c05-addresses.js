(function () {
  'use strict';
  const NET = window.NET, K = NET.K, C = K.C || {};

  const ipToInt = s => {
    const p = String(s).trim().split('.');
    if (p.length !== 4) return null;
    const n = p.map(x => (/^\d{1,3}$/.test(x) ? +x : NaN));
    if (n.some(x => isNaN(x) || x > 255)) return null;
    return ((n[0] << 24) >>> 0) + (n[1] << 16) + (n[2] << 8) + n[3];
  };
  const intToIp = n => [n >>> 24, (n >>> 16) & 255, (n >>> 8) & 255, n & 255].join('.');
  const kind = n => {
    const a = n >>> 24, b = (n >>> 16) & 255;
    if (a === 10 || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168)) return '🏠 Private (home/office only)';
    if (a === 127) return '🪞 Loopback (talking to yourself)';
    if (a === 169 && b === 254) return '😕 Link-local (DHCP failed?)';
    if (a === 100 && b >= 64 && b <= 127) return '🏢 Carrier-grade NAT (ISP-shared)';
    if (a >= 224 && a <= 239) return '📢 Multicast';
    if (a === 0 || a >= 240) return '🚫 Special / reserved';
    return '🌍 Public (reachable on the Internet)';
  };

  NET.chapter({
    id: 'addresses', title: 'Addresses: MAC, IP & Ports', short: 'Addresses & Ports', emoji: '🏠', color: 'yellow', level: 'Beginner', mins: 12,
    blurb: 'How every device and every app gets found: name tags (MAC), home addresses (IP), doors (ports) and streets (subnets).',
    eli5: 'Every house needs an address so the mail carrier knows where to go. Computers too! The <b>MAC</b> is your <b>name</b> (it never changes). The <b>IP address</b> is your <b>home address</b> (it changes when you move). The <b>port</b> is the <b>door or room</b> inside the house the letter is for.',

    body: H => `
      ${H.scene('IP Street in 3D', 'Houses are computers, the street is a network, doors are ports. Follow the packets!')}

      ${H.section('✉️', 'Three addresses on every envelope', 'Each one answers a different question.', H.sketch('env', '0 0 600 270', 'MAC finds the device on the local wire · IP finds the device anywhere in the world · Port finds the app inside the device.'))}

      ${H.cards([
        ['🏷️', 'MAC address', 'Burned into the network card at the factory. <code>3C:22:FB:7A:10:9E</code> — 48 bits, written as 12 hex digits. Used only on the <b>local</b> network.', 'purple'],
        ['🏠', 'IPv4 address', 'Four numbers 0–255: <code>192.168.1.11</code>. Given to you by the network you join. About <b>4.3 billion</b> exist.', 'yellow'],
        ['🌌', 'IPv6 address', 'The new, gigantic format: <code>2001:db8::8a2e:370:7334</code>. 340 undecillion addresses — enough for every grain of sand… many times over.', 'sky'],
        ['🚪', 'Port number', '0–65535. Tells the computer <b>which app</b> gets the data: 443 = websites, 22 = SSH, 53 = DNS…', 'orange'],
        ['🔌', 'Socket', 'IP + port together: <code>93.184.216.34:443</code>. A connection = two sockets (yours + theirs).', 'pink'],
        ['🔤', 'Domain name', 'A human-friendly nickname like <code>cats.example</code>. DNS turns it into an IP (chapter 8).', 'mint']
      ])}

      ${H.section('🧮', 'Subnet calculator', 'A subnet is a "street". The <b>/number</b> says how many bits are the street name; the rest are house numbers.', H.widget('🧮 Play with an address', `
        <div class="row"><label>IP address <input type="text" id="snIp" value="192.168.1.37" size="16" spellcheck="false"></label>
        <label style="flex:1;min-width:200px">Prefix <b id="snPfxOut">/24</b><input type="range" id="snPfx" min="8" max="32" value="24"></label></div>
        <div class="bits" id="snBits" aria-label="32 bits of the address"></div>
        <div class="meter-legend"><span style="--c:var(--blue)">street (network) bits</span><span style="--c:var(--yellow)">house (host) bits</span></div>
        <div class="kv" id="snOut"></div>`, 'interactive'))}

      ${H.table(['Port', 'Protocol', 'What lives behind that door'], [
        ['20 / 21', 'FTP', '📁 old-school file transfer'], ['22', 'SSH', '🔑 secure remote terminal'], ['25 / 587', 'SMTP', '📧 sending email'],
        ['53', 'DNS', '📖 name → IP lookups'], ['67 / 68', 'DHCP', '🏷️ handing out IP addresses'], ['80', 'HTTP', '🌐 websites (unencrypted)'],
        ['123', 'NTP', '⏰ keeping clocks in sync'], ['443', 'HTTPS / HTTP/3', '🔒 secure websites & APIs'], ['1883 / 8883', 'MQTT', '💡 IoT messages'],
        ['3306 / 5432', 'MySQL / PostgreSQL', '🗄️ databases'], ['3389', 'RDP', '🖥️ remote desktop'], ['49152–65535', '(ephemeral)', '🎲 temporary ports your apps use for outgoing connections']
      ], 'yellow')}

      ${H.vs('IPv4 vs IPv6', { t: '🏠 IPv4', c: 'yellow', d: '32 bits · 192.168.1.11 · ~4.3 billion addresses · ran out years ago, so we squeeze with NAT (chapter 9).' }, { t: '🌌 IPv6', c: 'sky', d: '128 bits · 2001:db8::1 · 340,282,366,920,938,463,463,374,607,431,768,211,456 addresses · every device can have its own public address.' })}

      ${H.tips('Best practices', [
        'Give servers, printers and routers <b>fixed (reserved) IPs</b>; let laptops and phones use automatic ones.',
        'Plan subnets by purpose: <b>staff, guests, cameras, servers</b> — easier security later.',
        'Don’t hard-code IPs in apps; use <b>names</b> (DNS) so things can move.',
        'Only open the <b>ports you really need</b>. Every open door is a door someone can knock on.',
        'Enable <b>IPv6</b> — and remember a firewall still matters there.',
        'Write down your address plan (a simple spreadsheet beats memory).'
      ])}

      ${H.nerd('CIDR, special addresses & IPv6 shorthand', `
        <ul>
          <li><b>CIDR</b>: <code>/24</code> = 24 network bits → 2<sup>8</sup> = 256 addresses, 254 usable (first = network, last = broadcast). <code>/16</code> = 65,536. <code>/30</code> = 4 (2 usable, for point-to-point links). <code>/32</code> = exactly one host.</li>
          <li><b>Subnet mask</b> is the same idea written as an address: /24 = 255.255.255.0.</li>
          <li><b>Private ranges</b> (RFC 1918): 10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16. <b>Loopback</b>: 127.0.0.1 (your own machine). <b>Link-local</b>: 169.254.x.x (no DHCP answer). <b>CGNAT</b>: 100.64.0.0/10.</li>
          <li><b>Unicast</b> = one receiver, <b>broadcast</b> = everyone on the LAN, <b>multicast</b> = everyone who subscribed, <b>anycast</b> = the nearest of many servers sharing one IP.</li>
          <li><b>IPv6 shortening</b>: drop leading zeros in each group and replace one run of zero groups with <code>::</code> → <code>2001:0db8:0000:0000:0000:ff00:0042:8329</code> = <code>2001:db8::ff00:42:8329</code>.</li>
          <li>IPv6 hosts usually get a <code>/64</code> network and build their own address (SLAAC), often with <b>privacy extensions</b> so you can’t be tracked.</li>
          <li>Phones now use <b>random MAC addresses</b> per Wi-Fi network for privacy — so "MAC never changes" is mostly true for wired cards.</li>
        </ul>`)}

      ${H.fact('IPv4 has about <b>4.3 billion</b> addresses — fewer than the number of people on Earth, and far fewer than the <b>tens of billions</b> of connected devices. That shortage is why your whole family shares one public IP!')}
    `,

    sketches: {
      env(d) {
        d.rect(20, 40, 330, 200, { fill: 'white', style: 'solid', rough: 1 });
        d.path('M20 40 L185 150 L350 40', { sw: 2 });
        d.rect(250, 55, 80, 55, { fill: 'pink', style: 'hachure', gap: 5 });
        d.text(290, 82, 'STAMP', { size: 14, color: '#26243a' });
        const rows = [['To name (MAC): A4:5E:60:…', 'purple', 170], ['To house (IP): 192.168.1.11', 'orange', 198], ['To door (Port): 443 🔒', 'blue', 226]];
        rows.forEach(([t, c, y]) => d.text(40, y, t, { size: 18, anchor: 'start', color: c, bold: true }));
        const icons = [['🏷️', 'Who are you?', 'purple', 80], ['🏠', 'Where do you live?', 'orange', 150], ['🚪', 'Which app/room?', 'blue', 220]];
        icons.forEach(([e, t, c, y]) => {
          d.circle(420, y, 56, { fill: c, style: 'solid', rough: 0.8 });
          d.emoji(420, y, e, 28);
          d.text(510, y, t, { size: 17 });
        });
        d.arrow(345, 172, 390, 92, { color: 'purple', bend: -12 });
        d.arrow(345, 198, 390, 152, { color: 'orange', bend: -8 });
        d.arrow(345, 226, 390, 220, { color: 'blue' });
      }
    },

    init(root) {
      const ip = root.querySelector('#snIp'), pf = root.querySelector('#snPfx');
      const bits = root.querySelector('#snBits'), out = root.querySelector('#snOut'), pfo = root.querySelector('#snPfxOut');
      const calc = () => {
        const n = ipToInt(ip.value), p = +pf.value;
        pfo.textContent = '/' + p;
        if (n == null) { ip.style.borderColor = 'var(--red)'; out.innerHTML = '<div><small>Oops</small><b>Type 4 numbers 0–255, like 10.0.0.5</b></div>'; bits.innerHTML = ''; return; }
        ip.style.borderColor = '';
        const mask = p === 0 ? 0 : (0xffffffff << (32 - p)) >>> 0;
        const net = (n & mask) >>> 0, bc = (net | (~mask >>> 0)) >>> 0;
        const hosts = p >= 31 ? (p === 32 ? 1 : 2) : Math.pow(2, 32 - p) - 2;
        const first = p >= 31 ? net : net + 1, last = p >= 31 ? bc : bc - 1;
        let h = '';
        for (let i = 31; i >= 0; i--) { const b = (n >>> i) & 1, idx = 31 - i; h += `<span class="${idx < p ? 'n' : 'h'} ${idx % 8 === 7 && idx < 31 ? 'gap' : ''}">${b}</span>`; }
        bits.innerHTML = h;
        const kv = [['Street (network)', intToIp(net) + '/' + p], ['Subnet mask', intToIp(mask)], ['First house', intToIp(first)], ['Last house', intToIp(last)],
          ['Broadcast ("shout to all")', intToIp(bc)], ['Usable houses', hosts.toLocaleString()], ['What kind?', kind(n)]];
        out.innerHTML = kv.map(([k, v]) => `<div><small>${k}</small><b>${v}</b></div>`).join('');
      };
      ip.addEventListener('input', calc); pf.addEventListener('input', calc); calc();
    },

    scene: {
      ground: [22, 12], cam: [-1, 8.5, 11], look: [-1, 0.5, -0.6], dur: 12,
      build(st) {
        const W = {};
        // streets
        st.add(K.at(K.box(11.8, 0.04, 1.4, C.dark, { ink: false }), -3.6, 0.02, 0.6));
        st.add(K.at(K.box(7, 0.04, 1.4, C.dark, { ink: false }), 6.9, 0.02, 0.6));
        for (let x = -9.2; x < 2; x += 1.2) st.add(K.at(K.box(0.5, 0.05, 0.08, C.yellow, { ink: false }), x, 0.05, 0.6));
        for (let x = 3.8; x < 10.3; x += 1.2) st.add(K.at(K.box(0.5, 0.05, 0.08, C.yellow, { ink: false }), x, 0.05, 0.6));
        st.add(K.at(K.zone(12.2, 5, C.yellow, { label: '🛣️ 192.168.1.x Street  (subnet 192.168.1.0/24)', lz: 2.9, opacity: 0.16 }), -3.6, 0, -0.3));
        st.add(K.at(K.zone(7.4, 5, C.sky, { label: '🛣️ 10.0.0.x Avenue  (10.0.0.0/24)', lz: 2.9, opacity: 0.16 }), 6.9, 0, -0.3));
        const house = (x, num, col, ip) => {
          const h = st.add(K.house({ at: [x, 0, -1.6], w: 2.1, d: 1.4, h: 1.2, color: col, label: `🏠 ${ip}`, labelY: 2.5 }));
          // three doors = ports
          h.userData.doors = [-0.62, 0, 0.62].map((dx, i) => { const d = K.at(K.box(0.36, 0.62, 0.06, [C.blue, C.mint, C.purple][i]), dx, 0.31, 0.72); h.add(d); return d; });
          h.userData.ip = ip;
          return h;
        };
        W.h10 = house(-7.6, 10, C.cream, '192.168.1.10');
        W.h11 = house(-4.2, 11, 0xffe3ef, '192.168.1.11');
        W.h12 = house(-0.8, 12, 0xe3f7ff, '192.168.1.12');
        W.router = st.add(K.router({ at: [2.7, 0, -1.2], label: '🧭 192.168.1.1 | 10.0.0.1', labelY: 1.5 }));
        W.r5 = house(5.4, 5, 0xe8ffe9, '10.0.0.5');
        W.r6 = house(8.7, 6, 0xf1e8ff, '10.0.0.6');
        // door labels on .11
        ['🌐 80', '🔒 443', '🔑 22'].forEach((t, i) => K.tag(W.h11.userData.doors[i], t, 0.6, { size: 0.24, color: [C.blue, C.mint, C.purple][i] }));
        st.add(K.at(K.tree(), -10, 0, -3.6), K.at(K.tree({ s: 0.8 }), 10.3, 0, -3.4), K.at(K.tree({ s: 0.9 }), 1.2, 0, 3.6));
        return W;
      },
      steps: [
        {
          chip: '1 · MAC', title: 'MAC address = your name tag 🏷️', cam: [-4, 6.5, 8.5], look: [-4, 0.6, -0.8], dur: 10,
          text: 'Each house (computer) wears a <b>name tag</b> from the factory: its <b>MAC address</b>. It is used to deliver things <b>on the same street</b> (the local network). Move to a new street and you keep your name.',
          async run(s, W) {
            [[W.h10, '3C:22:FB:7A:10:9E'], [W.h11, 'A4:5E:60:C1:22:07'], [W.h12, '7C:11:2B:9F:00:31']].forEach(([h, m]) => {
              s.label('🏷️ ' + m, [h.position.x, 1.3, 0.2], { color: C.purple, size: 0.32 });
              s.pulse(h, 0.05);
            });
            s.log('MAC = 48 bits. First half = manufacturer, second half = that card’s serial number.');
          }
        },
        {
          chip: '2 · IP', title: 'IP address = your home address 🏠', cam: [-2, 8, 10.5], look: [-2, 0.5, -0.6], dur: 10,
          text: 'An <b>IP address</b> like <code>192.168.1.11</code> says which <b>street</b> (network) and which <b>house</b> (device). It is handed to you by the network you join — connect to a café’s Wi-Fi and you get a different one, just like moving house.',
          async run(s, W) {
            await s.loop(async () => {
              for (const h of [W.h10, W.h11, W.h12, W.r5, W.r6]) {
                if (!s.alive) return;
                s.pop(h.userData.tag, 0.35, h.userData.tag.scale.x);
                s.log(`📍 ${h.userData.ip}`);
                await s.sleep(0.6);
              }
              await s.sleep(2);
            });
          }
        },
        {
          chip: '3 · Ports', title: 'Ports = doors for each app 🚪', cam: [-4.2, 3.4, 5.4], look: [-4.2, 0.6, -1], dur: 12,
          text: 'One computer runs many apps at once. The <b>port</b> says which app gets the packet: door <b>443</b> 🔒 leads to the web server, door <b>22</b> 🔑 to the remote-login app. Same house, different doors!',
          async run(s, W) {
            const D = W.h11.userData.doors, hx = W.h11.position.x;
            const go = async (label, i, col) => {
              const p = s.packet({ color: col, label });
              await s.hop(p, [[2.2, 0.4, 0.6], [hx + D[i].position.x, 0.4, 0.6], [hx + D[i].position.x, 0.4, -0.75]], { speed: 4 });
              s.pulse(D[i], 0.3, 10);
              await s.shrink(p, 0.3); s.remove(p);
            };
            await s.loop(async () => {
              s.log('📦 to 192.168.1.11 : 443 → web server app');
              await go('→ .11 : 443 🔒', 1, C.mint);
              s.log('📦 to 192.168.1.11 : 22 → SSH app');
              await go('→ .11 : 22 🔑', 2, C.purple);
              s.log('📦 to 192.168.1.11 : 80 → old web app');
              await go('→ .11 : 80 🌐', 0, C.blue);
            }, 0.6);
          }
        },
        {
          chip: '4 · Subnets', title: 'Same street? Deliver directly. Other street? Ask the router 🛣️', cam: [1, 9, 11], look: [1, 0.4, -0.5], dur: 13,
          text: 'A <b>subnet</b> is a street: <code>192.168.1.0/24</code> means "all houses starting with 192.168.1". <b>.10 → .12</b> is the same street, so it goes straight there. <b>.10 → 10.0.0.5</b> is a different street, so it goes to the <b>default gateway</b> (the router) first.',
          async run(s, W) {
            const fx = W.h10.position.x;
            await s.loop(async () => {
              s.log('.10 → .12 : same subnet → direct delivery ✅');
              const a = s.packet({ color: C.yellow, label: '.10 → .12' });
              await s.hop(a, [[fx, 0.4, -0.7], [fx, 0.4, 0.6], [-0.8, 0.4, 0.6], [-0.8, 0.4, -0.7]], { speed: 5 }); s.remove(a);
              await s.sleep(0.4);
              s.log('.10 → 10.0.0.5 : different subnet → send to gateway 192.168.1.1');
              const b = s.packet({ color: C.orange, label: '.10 → 10.0.0.5' });
              await s.hop(b, [[fx, 0.4, -0.7], [fx, 0.4, 0.6], [2.7, 0.4, 0.6], [2.7, 0.6, -0.9]], { speed: 5 });
              s.pulse(W.router, 0.12);
              const t = s.label('🧭 10.0.0.x? that’s my other side →', [2.7, 2.4, -1], { color: C.orange, size: 0.34 });
              await s.sleep(0.9); s.remove(t);
              await s.hop(b, [[2.7, 0.6, -0.9], [2.7, 0.4, 0.6], [5.4, 0.4, 0.6], [5.4, 0.4, -0.7]], { speed: 5 }); s.remove(b);
              s.log('🏠 10.0.0.5 got it ✅', '#2fd6a0');
            }, 0.8);
          }
        },
        {
          chip: '5 · IPv6', title: 'We ran out of IPv4… hello IPv6 🌌', cam: [0, 7.5, 11], look: [0, 1.2, -0.5], dur: 12,
          text: 'IPv4 has only ~4.3 billion addresses, but there are 8 billion people and tens of billions of devices. <b>IPv6</b> uses 128-bit addresses — so many that every device can have its own, forever.',
          async run(s, W) {
            const c = s.label('', [-2.5, 3.2, -0.6], { size: 0.5, color: C.yellow });
            const d = s.label('📱💻⌚📺 devices: ~30,000,000,000+', [-2.5, 2.4, -0.6], { size: 0.38, color: C.red });
            await s.loop(async () => {
              await s.tween(2.2, p => c.userData.set(`IPv4: ${Math.round(4294967296 * p).toLocaleString()} addresses`), K.E.out);
              s.log('😬 not enough addresses for everyone!', '#ff9fb8');
              const v6 = s.label('🌌 IPv6: 340,282,366,920,938,463,463,374,607,431,768,211,456', [0, 4.2, -0.6], { size: 0.38, color: C.sky });
              s.pop(v6, 0.6, v6.scale.x);
              const a = s.label('2001:db8:85a3::8a2e:370:7334', [5.4, 2.4, -0.4], { size: 0.32, color: C.sky });
              s.log('IPv6 example: 2001:db8:85a3::8a2e:370:7334');
              await s.sleep(4); s.remove(v6); s.remove(a);
            }, 0.5);
            void d;
          }
        }
      ]
    },

    quiz: [
      { q: 'Which address is like a name tag that comes from the factory?', o: ['IP address', 'MAC address', 'Port', 'Domain name'], a: 1, why: 'The MAC address is built into the network card.' },
      { q: 'What does the port number tell the computer?', o: ['Which country to send to', 'Which app should receive the data', 'How fast the cable is', 'The Wi-Fi password'], a: 1, why: 'Ports are like doors — each app listens behind its own door (443 for HTTPS, 22 for SSH…).' },
      { q: 'How many usable host addresses are in a /24 subnet?', o: ['24', '128', '254', '65,536'], a: 2, why: '256 addresses minus the network address and the broadcast address = 254.' },
      { q: 'Your laptop wants to reach a computer on a different subnet. Where does it send the packet first?', o: ['To every computer', 'To the default gateway (router)', 'Back to itself', 'Nowhere'], a: 1, why: 'Different street → hand it to the router, which knows the other streets.' }
    ]
  });
})();
