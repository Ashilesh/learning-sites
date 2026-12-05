/* Extra chapter: Networking deep dive — OSI, home network, IP & subnets */
(function () {
  const osi = [
    [7, 'Application', 'what the program wants to say', 'the letter itself', 'MQTT, HTTP, DNS, CoAP, NTP', '<code>{"temp":24.6}</code> for topic <code>home/kitchen/temp</code>', 'broker, gateway, proxy', 'pink'],
    [6, 'Presentation', 'format, compress, encrypt', 'writing in a language both sides read — in secret code', 'TLS encryption, JSON, UTF-8, JPEG', 'the JSON text becomes bytes, then TLS scrambles them', '—', 'orange'],
    [5, 'Session', 'start, keep alive and end a conversation', 'saying hello, “still there?”, and goodbye on a phone call', 'TLS sessions, MQTT keep-alive, RPC', 'MQTT PINGREQ every 60 s keeps the line open', '—', 'yellow'],
    [4, 'Transport', 'which program, and must it arrive?', 'registered mail (TCP) or a postcard (UDP)', 'TCP, UDP, ports', 'from port 51234 to 8883, sequence number 7', 'firewall', 'green'],
    [3, 'Network', 'which computer on the planet', 'the full street address on the envelope', 'IPv4, IPv6, ICMP (ping), routing', 'from 192.168.1.42 to 18.197.42.7', 'router', 'teal'],
    [2, 'Data link', 'the next hop on this wire or radio', 'the name on the door of the next house', 'Ethernet, Wi-Fi (802.11), ARP, MAC addresses', 'from MAC 24:6F:28:AA:BB:CC to the router’s MAC', 'switch, access point', 'blue'],
    [1, 'Physical', 'bits as electricity, light or radio', 'the road and the delivery van', 'copper, fibre, 2.4 GHz radio, voltage levels', '0s and 1s as radio waves at 2.4 GHz', 'cable, hub, antenna, modem', 'purple']
  ];
  const boxes = [
    ['Modem / ONT', '1', 'Turns the provider’s signal (fibre light, cable, DSL) into Ethernet', 'the door to the street'],
    ['Hub (old)', '1', 'Repeats every bit to every port — everyone hears everything', 'a megaphone'],
    ['Switch', '2', 'Learns which MAC lives on which port; sends frames only there', 'a hall monitor who knows every desk'],
    ['Access point', '2', 'A switch for radio: bridges Wi-Fi devices onto the wired LAN', 'a translator at the door'],
    ['Router', '3', 'Moves packets between networks (LAN ↔ internet); usually also DHCP, NAT, firewall', 'the post office'],
    ['Firewall', '3–4', 'Allows or blocks traffic by address, port and connection state', 'the security guard'],
    ['Gateway (IoT)', '7', 'Translates protocols, e.g. Zigbee or BLE ↔ MQTT over IP', 'an interpreter']
  ];
  const tools = [
    ['ipconfig / ip addr', 'your IP, mask, gateway', 'Windows / Linux / Mac (<code>ifconfig</code>)'],
    ['ping 192.168.1.1', 'is it alive? how many ms?', 'uses ICMP echo'],
    ['tracert / traceroute', 'every router hop to a server', 'finds where things get slow'],
    ['nslookup / dig', 'ask DNS for a name’s IP', '<code>nslookup broker.example.com</code>'],
    ['arp -a', 'the IP → MAC table your computer learned', 'spot your ESP32 by its MAC'],
    ['netstat -an / ss -tn', 'open connections and ports', 'is port 1883 listening?'],
    ['Wireshark', 'see every packet and every layer', 'the X-ray machine of networking'],
    ['nmap -sn 192.168.1.0/24', 'find devices on your own LAN', 'only scan networks you own']
  ];
  const ports = [['22', 'SSH'], ['53', 'DNS'], ['67/68', 'DHCP'], ['80', 'HTTP'], ['123', 'NTP time'], ['443', 'HTTPS'], ['1883', 'MQTT'], ['8883', 'MQTT + TLS'], ['5683', 'CoAP'], ['5353', 'mDNS (.local)']];
  const topo = (x, kind) => {
    const L = (a, b) => `<path d="M${a[0] + x} ${a[1]} L${b[0] + x} ${b[1]}" stroke="currentColor" stroke-width="2.5"/>`;
    const N = (p, c) => `<circle cx="${p[0] + x}" cy="${p[1]}" r="11" fill="var(--${c})" stroke="currentColor" stroke-width="2.5"/>`;
    if (kind === 'star') { const c = [80, 80], o = [0, 1, 2, 3, 4].map((i) => [80 + 58 * Math.cos(i * 1.2566 - 1.57), 80 + 58 * Math.sin(i * 1.2566 - 1.57)]); return o.map((p) => L(c, p)).join('') + N(c, 'orange') + o.map((p) => N(p, 'blue')).join(''); }
    if (kind === 'mesh') { const o = [[40, 40], [120, 35], [145, 95], [95, 135], [30, 115], [85, 85]]; const e = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 0], [5, 0], [5, 1], [5, 2], [5, 3], [5, 4]]; return e.map(([a, b]) => L(o[a], o[b])).join('') + o.map((p, i) => N(p, i === 5 ? 'orange' : 'green')).join(''); }
    if (kind === 'bus') { const o = [25, 65, 105, 145]; return `<path d="M${x + 10} 80 H${x + 160}" stroke="currentColor" stroke-width="5"/>` + o.map((p, i) => L([p, 80], [p, i % 2 ? 120 : 40]) + N([p, i % 2 ? 120 : 40], 'purple')).join(''); }
    const r = [85, 25], m = [[45, 80], [125, 80]], l = [[20, 135], [65, 135], [105, 135], [150, 135]];
    return m.map((p) => L(r, p)).join('') + l.map((p, i) => L(m[i >> 1], p)).join('') + N(r, 'pink') + m.map((p) => N(p, 'orange')).join('') + l.map((p) => N(p, 'teal')).join('');
  };
  IOT.add({
    id: 'c23', n: 12.5, color: 'purple', level: 'Intermediate', short: 'Networking deep dive', title: 'Networking deep dive: inside your home network',
    sub: 'OSI layers, switches vs routers, DHCP, ARP, DNS, NAT, TCP, subnets and topologies', tag: 'a home network, live',
    html: `
${IOT.kid('Think of a school. Every pupil has a <b>seat number</b> (IP address). The <b>hall monitor</b> (switch) carries notes between classrooms. The <b>school office</b> (router) handles letters to other schools. The <b>office list</b> (DHCP) gives new kids a seat. If a note gets lost, the sender writes it <b>again</b> (TCP).')}
<div data-stage></div>
<h3>The OSI model: a 7-floor building</h3>
<p>Every message rides the lift <b>down</b> the sender’s building (each floor wraps it) and <b>up</b> the receiver’s building (each floor unwraps it). Remember the floors from 1 up: <b>P</b>lease <b>D</b>o <b>N</b>ot <b>T</b>hrow <b>S</b>ausage <b>P</b>izza <b>A</b>way.</p>
<div class="two">
  <div class="osi" id="osi">${osi.map(([n, name, , , , , , c]) => `<button class="btn" type="button" data-o="${7 - n}" style="--c:var(--${c})"><b>${n}</b>${name}</button>`).join('')}
    <p class="small muted" style="margin:6px 0 0">TCP/IP squeezes these into 4: 7–5 = Application, 4 = Transport, 3 = Internet, 2–1 = Link.</p></div>
  <div class="card" id="osiInfo" style="--c:var(--purple)"><h4>Tap a floor</h4><p class="small">Each floor has one job and only talks to the floors right above and below it. That’s why you can swap Wi-Fi for Ethernet (floor 1–2) without touching MQTT (floor 7).</p></div>
</div>
<h3>Which box does what?</h3>
<div class="tbl scroll"><table class="stack"><thead><tr><th>Box</th><th>OSI floor</th><th>Job</th><th>Like…</th></tr></thead><tbody>
${boxes.map(([a, b, c, d]) => `<tr><td data-l="Box"><b>${a}</b></td><td data-l="Floor">${b}</td><td data-l="Job">${c}</td><td data-l="Like">${d}</td></tr>`).join('')}</tbody></table></div>
<p class="small">Your home “router” is usually all of these in one plastic box: modem + router + switch + access point + firewall + DHCP server.</p>
<h3>IP addresses and subnets</h3>
<div class="two">
  <div class="widget" style="--c:var(--purple)" id="ipw"><h4>Subnet calculator</h4>
    <div class="ctl"><label for="ipA">IP address</label><input type="text" id="ipA" value="192.168.1.42" inputmode="decimal" autocomplete="off" spellcheck="false"><output></output></div>
    <div class="ctl"><label for="ipP">Prefix /n</label><input type="range" id="ipP" min="8" max="30" value="24"><output id="ipPo"></output></div>
    <div class="bits" id="ipBits" aria-hidden="true"></div>
    <dl class="kv" id="ipOut" style="margin-top:10px"></dl>
    <div class="ctl" style="margin-top:10px"><label for="ipB">Other device</label><input type="text" id="ipB" value="192.168.1.77" inputmode="decimal" autocomplete="off" spellcheck="false"><output></output></div>
    <p id="ipSame" class="small"></p>
  </div>
  <div>
    <div class="grid" style="grid-template-columns:1fr">
      <div class="sticky" style="--s:var(--purple-s)"><h4>Network part + host part</h4>The <b>/24</b> means the first 24 bits name the network (your street), the last 8 bits name the device (house number). Same street = talk directly; different street = ask the router.</div>
      <div class="sticky" style="--s:var(--green-s)"><h4>Private ranges</h4><code>10.0.0.0/8</code>, <code>172.16.0.0/12</code>, <code>192.168.0.0/16</code> are for inside homes and offices. They never travel on the internet — NAT swaps them.</div>
      <div class="sticky" style="--s:var(--yellow-s)"><h4>Special addresses</h4><code>127.0.0.1</code> = “me”. <code>169.254.x.x</code> = DHCP failed! <code>x.x.x.255</code> (in a /24) = everyone (broadcast).</div>
      <div class="sticky" style="--s:var(--blue-s)"><h4>IPv6</h4>128-bit addresses like <code>2001:db8::42</code> — enough for every grain of sand. Thread and Matter smart-home devices use IPv6.</div>
    </div>
  </div>
</div>
<h3>Network shapes (topologies)</h3>
<div class="figure scroll"><svg viewBox="0 0 700 220" style="min-width:560px;width:100%" role="img" aria-label="Star, mesh, bus and tree topologies">
  ${['star', 'mesh', 'bus', 'tree'].map((k, i) => topo(i * 175, k)).join('')}
  ${[['Star', 'Wi-Fi, Ethernet'], ['Mesh', 'Zigbee, Thread, BLE mesh'], ['Bus', 'CAN (cars), RS-485, I²C'], ['Tree', 'gateways with sensors below']].map(([a, b], i) => `<text x="${i * 175 + 85}" y="182" text-anchor="middle" font-size="20" font-family="Permanent Marker">${a}</text><text x="${i * 175 + 85}" y="205" text-anchor="middle" font-size="14">${b}</text>`).join('')}
</svg></div>
<div class="grid g2">
  <div class="card" style="--c:var(--green)"><h4>Why mesh is great for IoT</h4><p class="small">Every mains-powered node repeats messages for its neighbours. If one node dies, messages find another path. Range grows as you add devices.</p></div>
  <div class="card" style="--c:var(--orange)"><h4>Why star is simple</h4><p class="small">One centre (the Wi-Fi router) talks to everyone. Easy to set up, but if the centre is down or too far away, everything is cut off.</p></div>
</div>
<h3>Port cheat-sheet</h3>
<div class="grid g4">${ports.map(([p, n]) => `<div class="card" style="--c:var(--teal);padding:10px 14px"><b style="font-family:Permanent Marker;font-weight:400;font-size:22px;color:var(--teal)">${p}</b><br><span class="small">${n}</span></div>`).join('')}</div>
<h3>Your network detective kit</h3>
<div class="tbl scroll"><table class="stack"><thead><tr><th>Command / tool</th><th>Shows</th><th>Note</th></tr></thead><tbody>
${tools.map(([a, b, c]) => `<tr><td data-l="Tool"><code>${a}</code></td><td data-l="Shows">${b}</td><td data-l="Note">${c}</td></tr>`).join('')}</tbody></table></div>
${IOT.quiz([
  { q: 'Your ESP32 got the address 169.254.12.7. What went wrong?', o: ['It never got an answer from the DHCP server', 'It is on the internet directly', 'Its MAC address is broken'], a: 0, why: '169.254.x.x is a “self-assigned” address used when DHCP fails.' },
  { q: '192.168.1.42/24 wants to talk to 192.168.2.9. Who must help?', o: ['The router (different network)', 'Nobody — they are on the same network', 'The DNS server'], a: 0, why: 'With /24 the first three numbers must match to be on the same network.' },
  { q: 'Which box learns MAC addresses and sends frames only to the right port?', o: ['A switch', 'A hub', 'A modem'], a: 0, why: 'A hub repeats to every port; a switch learns and forwards smartly (OSI layer 2).' },
  { q: 'A TCP packet is lost on the way. What happens?', o: ['No ACK arrives, so the sender resends it', 'The data is silently gone', 'The router rebuilds it'], a: 0, why: 'TCP numbers every byte and resends what is not acknowledged. UDP would not.' }
])}`,
    init(sec) {
      const q = (s) => sec.querySelector(s);
      const osiBox = q('#osiInfo');
      q('#osi').addEventListener('click', (e) => {
        const b = e.target.closest('[data-o]'); if (!b) return;
        sec.querySelectorAll('#osi [data-o]').forEach((x) => x.classList.toggle('on', x === b));
        const [n, name, job, kid, prot, ex, dev, c] = osi[+b.dataset.o];
        osiBox.style.setProperty('--c', `var(--${c})`);
        osiBox.innerHTML = `<h4>Floor ${n}: ${name}</h4><p><b>Job:</b> ${job}.</p><p class="small"><b>Like:</b> ${kid}.</p><dl class="kv small"><dt>Protocols</dt><dd>${prot}</dd><dt>Your reading</dt><dd>${ex}</dd><dt>Devices</dt><dd>${dev}</dd></dl>`;
      });
      const ip2n = (s) => { const p = s.trim().split('.'); if (p.length !== 4 || p.some((x) => !/^\d{1,3}$/.test(x) || +x > 255)) return null; return ((+p[0] << 24) >>> 0) + (+p[1] << 16) + (+p[2] << 8) + +p[3]; };
      const n2ip = (n) => [24, 16, 8, 0].map((s) => (n >>> s) & 255).join('.');
      const kind = (n) => { const a = n >>> 24, b = (n >>> 16) & 255; return a === 10 || (a === 172 && b >= 16 && b < 32) || (a === 192 && b === 168) ? 'private (home / office)' : a === 127 ? 'loopback (this device)' : a === 169 && b === 254 ? 'link-local (DHCP failed)' : a >= 224 ? 'multicast / reserved' : 'public (internet)'; };
      const calc = () => {
        const pre = +q('#ipP').value, ip = ip2n(q('#ipA').value), ip2 = ip2n(q('#ipB').value);
        q('#ipPo').textContent = '/' + pre;
        q('#ipA').style.borderColor = ip === null ? 'var(--red)' : ''; q('#ipB').style.borderColor = ip2 === null ? 'var(--red)' : '';
        if (ip === null) { q('#ipOut').innerHTML = '<dt>Oops</dt><dd>Type four numbers 0–255 separated by dots.</dd>'; q('#ipBits').innerHTML = ''; q('#ipSame').textContent = ''; return; }
        const mask = (0xffffffff << (32 - pre)) >>> 0, net = (ip & mask) >>> 0, bc = (net | (~mask >>> 0)) >>> 0;
        const bits = ip.toString(2).padStart(32, '0');
        q('#ipBits').innerHTML = [0, 1, 2, 3].map((o) => `<i>${[...bits.slice(o * 8, o * 8 + 8)].map((b, k) => `<span class="${o * 8 + k < pre ? 'n' : 'h'}">${b}</span>`).join('')}</i>`).join('');
        q('#ipOut').innerHTML = `<dt>Mask</dt><dd><code>${n2ip(mask)}</code></dd><dt>Network</dt><dd><code>${n2ip(net)}/${pre}</code></dd><dt>Devices</dt><dd><code>${n2ip(net + 1)}</code> → <code>${n2ip(bc - 1)}</code> (${(2 ** (32 - pre) - 2).toLocaleString()} addresses)</dd><dt>Broadcast</dt><dd><code>${n2ip(bc)}</code></dd><dt>Kind</dt><dd>${kind(ip)}</dd>`;
        const same = ip2 !== null && ((ip2 & mask) >>> 0) === net;
        q('#ipSame').innerHTML = ip2 === null ? '' : same ? '✅ <b>Same network</b>: they talk directly (switch / Wi-Fi), no router needed.' : '🔀 <b>Different network</b>: packets go through the router (the default gateway).';
      };
      ['#ipA', '#ipB', '#ipP'].forEach((s) => q(s).addEventListener('input', calc)); calc();
    },
    scene(ctx) {
      const { C, THREE } = ctx;
      ctx.box(23, 0.2, 13, C.cream, { y: -0.1 });
      const P = { R: [2, 0.8, -0.5], M: [5.5, 1.1, -0.5], NET: [9.2, 2.6, 0], DNS: [9.6, 2.3, 2.8], BRK: [9.6, 2.3, -2.8], S: [-2, 0.5, -3], L: [-6, 0.7, -3.6], T: [-2.5, 1.4, -5.5], E: [-3.5, 0.45, 2.8], PH: [0.5, 1.1, 3.5], B: [-6.5, 1.3, 0.8] };
      /* devices */
      KIT.router(ctx, { x: 2, z: -0.5, s: 1.5 });
      ctx.box(1.3, 0.9, 0.5, C.dark, { x: 5.5, y: 0.45, z: -0.5 });
      ctx.sphere(0.06, C.green, { x: 5.2, y: 0.7, z: -0.24, glow: true });
      ctx.cloud({ x: 9.2, y: 3.2, z: 0, s: 1.1 });
      KIT.server(ctx, { x: 9.6, z: 2.8, s: 0.85, color: C.purple });
      KIT.server(ctx, { x: 9.6, z: -2.8, s: 0.85 });
      ctx.box(2.4, 0.3, 1.0, C.ink, { x: -2, y: 0.15, z: -3 });
      const swLeds = [0, 1, 2, 3, 4].map((i) => ctx.sphere(0.06, C.green, { x: -2.8 + i * 0.4, y: 0.24, z: -2.48, glow: true }));
      ctx.box(1.8, 0.1, 1.2, C.silver, { x: -6, y: 0.05, z: -3.6 });
      ctx.box(1.8, 1.15, 0.06, C.ink, { x: -6, y: 0.6, z: -4.25, rx: -0.2 });
      ctx.box(1.6, 0.95, 0.02, C.sky, { x: -6, y: 0.6, z: -4.2, rx: -0.2, glow: true, edges: false });
      ctx.box(0.7, 0.08, 0.45, C.dark, { x: -2.5, y: 0.04, z: -5.5 }); ctx.box(0.12, 0.6, 0.12, C.dark, { x: -2.5, y: 0.35, z: -5.6 });
      ctx.box(2.8, 1.6, 0.1, C.ink, { x: -2.5, y: 1.4, z: -5.65 }); ctx.box(2.6, 1.4, 0.02, C.teal, { x: -2.5, y: 1.4, z: -5.59, glow: true, edges: false });
      KIT.esp32(ctx, { x: -3.5, z: 2.8, s: 0.5 });
      ctx.phone({ x: 0.5, z: 3.5, s: 0.75 });
      ctx.cyl(0.5, 0.6, 0.15, C.gray, { x: -6.5, y: 0.08, z: 0.8 }); ctx.cyl(0.06, 0.06, 0.6, C.gray, { x: -6.5, y: 0.45, z: 0.8 });
      KIT.bulb(ctx, { x: -6.5, y: 0.7, z: 0.8, s: 1.1 }).set(true);
      /* cables */
      const wired = [['R', 'S'], ['S', 'L'], ['S', 'T'], ['R', 'M'], ['M', 'NET'], ['NET', 'DNS'], ['NET', 'BRK']];
      wired.forEach(([a, b], i) => { if (i > 3) return; const A = P[a], B = P[b]; ctx.wire([[A[0], 0.06, A[2] + 0.3], [(A[0] + B[0]) / 2, 0.06, (A[2] + B[2]) / 2 + 0.4], [B[0], 0.06, B[2] + 0.3]], i === 3 ? C.gray : C.blue, { r: 0.05 }); });
      ctx.wire([[5.9, 0.4, -0.5], [7.5, 1.2, -0.3], [8.4, 2.6, 0]], C.gray, { r: 0.05 });
      /* labels */
      const lab = (k, html, color, dy) => ctx.label(P[k], html, { color: `var(--${color})`, dy: dy ?? 0.9 });
      const L = {
        R: lab('R', '<b>router</b><small>Wi-Fi AP · DHCP · NAT · firewall</small>', 'orange', 1.1), M: lab('M', '<b>modem</b>', 'ink', 0.5), NET: lab('NET', '<b>internet</b>', 'blue', 1.05),
        DNS: lab('DNS', '<b>DNS server</b>', 'purple', 0.5), BRK: lab('BRK', '<b>MQTT broker</b><small>18.197.42.7</small>', 'pink', 0.5), S: lab('S', '<b>switch</b>', 'blue', 0.5),
        L: lab('L', '<b>laptop</b> <small>.10 (wired)</small>', 'teal', 0.7), T: lab('T', '<b>smart TV</b> <small>.11 (wired)</small>', 'teal', 1.0), E: lab('E', '<b>ESP32</b>', 'green', 0.6),
        PH: lab('PH', '<b>phone</b> <small>.20</small>', 'pink', 0.8), B: lab('B', '<b>smart bulb</b> <small>.30</small>', 'yellow', 0.7)
      };
      /* beacons */
      const rings = [0, 1, 2].map(() => ctx.ring(1, C.orange, { x: 2, y: 0.03, z: -0.5, w: 0.06, op: 0 }));
      let beacon = false;
      /* packets */
      const G = new THREE.BoxGeometry(0.42, 0.3, 0.3), EG = new THREE.EdgesGeometry(G), mats = {}, fly = [], temps = [];
      const curves = {};
      const cvOf = (a, b) => {
        if (curves[a + '>' + b]) return [curves[a + '>' + b], false];
        if (curves[b + '>' + a]) return [curves[b + '>' + a], true];
        const A = P[a], B = P[b], air = ['E', 'PH', 'B'].includes(a) || ['E', 'PH', 'B'].includes(b);
        const cv = ctx.curve([A, [(A[0] + B[0]) / 2, Math.max(A[1], B[1]) + (air ? 1.8 : 0.5), (A[2] + B[2]) / 2], B]);
        curves[a + '>' + b] = cv; return [cv, false];
      };
      const killLabel = (lb) => { lb.el.remove(); const i = ctx._labels.indexOf(lb); if (i >= 0) ctx._labels.splice(i, 1); };
      let tok = 0;
      const pk = (a, b, col, text, o = {}) => {
        const [cv, rev] = cvOf(a, b), color = C[col];
        const m = new THREE.Mesh(G, mats[col] || (mats[col] = ctx.basic(color)));
        m.add(new THREE.LineSegments(EG, ctx.ink()));
        if (o.small) m.scale.setScalar(0.6);
        ctx.scene.add(m);
        const lb = text ? ctx.label(m, `<b>${text}</b>`, { dy: 0.32, color: `var(--${col})` }) : null;
        cv.getPointAt(rev ? 1 : 0, m.position);
        fly.push({ m, lb, cv, rev, u: 0, dur: o.dur || 1, done: o.done, pop: o.pop, tok });
      };
      const kill = (f) => { ctx.scene.remove(f.m); if (f.lb) killLabel(f.lb); fly.splice(fly.indexOf(f), 1); };
      const flash = (pos, html, col, life = 1.6) => temps.push({ lb: ctx.label(Array.isArray(pos) ? pos : P[pos], `<b>${html}</b>`, { dy: 1.5, color: `var(--${col})` }), t: life });
      const route = (path, col, text, o = {}) => {
        const hop = (i) => pk(path[i], path[i + 1], col, text, { dur: o.hop || 0.7, small: o.small, pop: o.lose === i, done: () => { if (i + 2 < path.length) hop(i + 1); else if (o.done) o.done(); } });
        hop(0);
      };
      const bcast = (from, txt) => { pk(from, 'R', 'gray', txt, { dur: 0.9, done: () => { ['PH', 'B', 'S'].forEach((k) => pk('R', k, 'gray', '', { dur: 0.8, small: true, done: k === 'S' ? () => ['L', 'T'].forEach((z) => pk('S', z, 'gray', '', { dur: 0.6, small: true })) : null })); } }); };
      const UP = ['E', 'R', 'M', 'NET', 'BRK'], DOWN = UP.slice().reverse();
      let script = null;
      const play = (ev, gap = 2) => { tok++; fly.slice().forEach(kill); temps.splice(0).forEach((x) => killLabel(x.lb)); script = { ev, t: 0, i: 0, end: Math.max(...ev.map((e) => e[0])) + gap }; };
      ctx.update((dt, t) => {
        for (let i = fly.length - 1; i >= 0; i--) {
          const f = fly[i]; f.u += dt / f.dur;
          if (f.pop && f.u >= 0.5) { flash([f.m.position.x, f.m.position.y - 1, f.m.position.z], '💥 lost!', 'red', 1.4); kill(f); continue; }
          if (f.u >= 1) { kill(f); if (f.done && f.tok === tok) f.done(); continue; }
          const e = f.u < 0.5 ? 2 * f.u * f.u : 1 - Math.pow(-2 * f.u + 2, 2) / 2;
          f.cv.getPointAt(f.rev ? 1 - e : e, f.m.position);
        }
        for (let i = temps.length - 1; i >= 0; i--) { temps[i].t -= dt; if (temps[i].t <= 0) { killLabel(temps[i].lb); temps.splice(i, 1); } }
        rings.forEach((r, i) => { const u = ((t * 0.6 + i / 3) % 1); r.scale.setScalar(0.5 + u * 6); r.material.opacity = beacon ? 0.7 * (1 - u) : 0; });
        swLeds.forEach((l, i) => (l.visible = Math.sin(t * 11 + i * 1.9) > -0.2));
        if (script) {
          script.t += dt;
          while (script.i < script.ev.length && script.ev[script.i][0] <= script.t) { script.ev[script.i][1](); script.i++; }
          if (script.t > script.end) { const ev = script.ev; play(ev); }
        }
      });
      const esp = (h) => L.E.set(`<b>ESP32</b> <small>${h}</small>`);
      const all = { target: [1.5, 1, -0.5], dist: 21, theta: 0, phi: 0.92 };
      return {
        view: all, narrowK: 1.4,
        steps: [
          { t: 'Meet the boxes', chip: 'Map', d: 'A typical home: wired devices plug into a <b>switch</b>, wireless ones talk to the <b>access point</b>, the <b>router</b> joins your LAN to the <b>internet</b> through the <b>modem</b>.', on() { beacon = false; esp('192.168.1.42'); play([[0.3, () => route(['PH', 'R', 'M', 'NET'], 'blue', 'video request')], [3.2, () => route(['NET', 'M', 'R', 'PH'], 'blue', 'video')]], 1.5); }, dur: 7 },
          { t: 'Joining Wi-Fi', chip: 'Wi-Fi join', d: '<b>Layer 1–2.</b> The access point shouts beacons (“I am HomeWiFi!”). The ESP32 answers, then both prove they know the password in a <b>4-way handshake</b> without ever sending it. From now on the radio link is encrypted.', on() { beacon = true; esp('joining…'); play([[0.2, () => flash('R', '📣 beacon: “HomeWiFi”', 'orange')], [1.6, () => pk('E', 'R', 'green', 'hello / associate')], [2.8, () => pk('R', 'E', 'orange', '1 · random number')], [4.0, () => pk('E', 'R', 'green', '2 · number + proof')], [5.2, () => pk('R', 'E', 'orange', '3 · group key 🔑')], [6.4, () => pk('E', 'R', 'green', '4 · done 🔒')], [7.5, () => esp('Wi-Fi joined 🔒')]], 2.5); }, view: { target: [-0.6, 1.4, 1.3], dist: 11, theta: 0.1, phi: 0.95 }, dur: 9.5 },
          { t: 'DHCP: get an address', chip: 'DHCP', d: '<b>Layer 3 setup.</b> “D-O-R-A”: <b>Discover</b> (shouted to everyone), <b>Offer</b>, <b>Request</b>, <b>Ack</b>. The ESP32 leaves with an IP, a mask, the gateway and the DNS server — on loan for 24 h.', on() { beacon = false; esp('no IP yet'); play([[0.2, () => bcast('E', 'DISCOVER 📢')], [2.4, () => pk('R', 'E', 'orange', 'OFFER 192.168.1.42')], [3.6, () => pk('E', 'R', 'green', 'REQUEST .42')], [4.8, () => pk('R', 'E', 'orange', 'ACK ✓ lease 24 h')], [5.8, () => esp('192.168.1.42 ✓')]], 2.5); }, view: { target: [-1.8, 1.0, -0.6], dist: 15, theta: 0.05, phi: 0.92 }, dur: 8.5 },
          { t: 'ARP: IP → MAC', chip: 'ARP', d: '<b>Layer 2 ↔ 3.</b> To put a frame on Wi-Fi the ESP32 needs the router’s <b>MAC</b>. It shouts “Who has 192.168.1.1?”; only the router answers. The answer is cached in the ARP table.', on() { esp('192.168.1.42'); play([[0.2, () => bcast('E', 'who has .1? 📢')], [2.3, () => pk('R', 'E', 'orange', 'me! MAC 9c:53:22:…')], [3.4, () => flash('E', 'ARP table: .1 → 9c:53:22:…', 'green', 2.2)]], 2.5); }, view: { target: [-1.8, 1.0, -0.6], dist: 15, theta: 0.05, phi: 0.92 }, dur: 7 },
          { t: 'DNS: name → number', chip: 'DNS', d: '<b>Layer 7 helper.</b> The ESP32 only knows the name <code>broker.example.com</code>. A DNS server out on the internet answers with the number: <code>18.197.42.7</code>. UDP port 53, one small question, one small answer.', on() { esp('192.168.1.42'); play([[0.2, () => route(['E', 'R', 'M', 'NET', 'DNS'], 'purple', 'broker.example.com ?')], [3.4, () => route(['DNS', 'NET', 'M', 'R', 'E'], 'purple', '= 18.197.42.7')], [6.6, () => flash('E', 'remembered for 5 min', 'purple')]], 2); }, view: { target: [3, 1.6, 0.4], dist: 18, theta: 0.05, phi: 0.95 }, dur: 9 },
          { t: 'TCP handshake + NAT', chip: 'TCP + NAT', d: '<b>Layers 3–4.</b> SYN → SYN-ACK → ACK opens a reliable line to port 8883. On the way out the router does <b>NAT</b>: it swaps the private address for your home’s single public one and remembers the swap so replies find their way back.', on() { esp('192.168.1.42'); play([[0.2, () => pk('E', 'R', 'green', 'SYN', { dur: 0.8, done: () => { flash('R', 'NAT: .42:51234 → 203.0.113.7:40001', 'orange', 2.2); route(['R', 'M', 'NET', 'BRK'], 'green', 'SYN'); } })], [3.6, () => route(DOWN, 'pink', 'SYN-ACK')], [6.8, () => route(UP, 'green', 'ACK')], [9.8, () => route(UP, 'pink', 'MQTT 🔒 {"temp":24.6}')]], 2.5); }, view: { target: [3, 1.6, 0], dist: 18, theta: 0, phi: 0.95 }, dur: 13.5 },
          { t: 'Switch: only to the right port', chip: 'Switch', d: '<b>Layer 2.</b> The laptop sends a frame to the TV. The switch has learned which <b>MAC</b> sits on which port, so only the TV gets it. An old <b>hub</b> would have shouted it to every port.', on() { play([[0.2, () => pk('L', 'S', 'teal', 'to TV · MAC 3c:2a:…')], [1.3, () => { flash('S', 'MAC table: 3c:2a:… → port 3', 'blue', 2); pk('S', 'T', 'teal', 'to TV'); }], [2.8, () => pk('T', 'S', 'teal', 'reply')], [3.8, () => pk('S', 'L', 'teal', 'reply')]], 2); }, view: { target: [-3.6, 1.0, -3.8], dist: 10, theta: 0.15, phi: 0.9 }, dur: 7 },
          { t: 'Lost packet? Send again', chip: 'Resend', d: '<b>Layer 4.</b> Packets do get lost (radio noise, busy routers). TCP numbers each segment; if no <b>ACK</b> comes back in time, the sender simply resends. MQTT on top never notices.', on() { play([[0.2, () => route(UP, 'green', 'segment #7', { lose: 2 })], [2.6, () => flash('E', '⏱ no ACK… resend #7', 'red', 1.4)], [3.4, () => route(UP, 'green', 'segment #7 (again)')], [6.4, () => route(DOWN, 'pink', 'ACK #8 ✓')]], 2.5); }, view: { target: [3, 1.6, 0], dist: 18, theta: 0, phi: 0.95 }, dur: 10.5 }
        ]
      };
    }
  });
})();
