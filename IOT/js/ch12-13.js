/* Chapter 12: Networking basics. Chapter 13: Wireless technologies */
(function () {
  const layers = [
    ['Application', 'MQTT, HTTP, CoAP, DNS', 'what the message means', 'var(--pink)', '{"temp":24.6} + MQTT topic home/kitchen/temp'],
    ['Transport', 'TCP, UDP', 'which program (port), reliable or not', 'var(--green)', 'source port 51234 → destination port 8883, sequence number, checksum'],
    ['Internet', 'IP (IPv4 / IPv6)', 'which computer on the planet', 'var(--blue)', 'from 192.168.1.42 → to 18.197.x.x, time-to-live 64'],
    ['Link', 'Wi-Fi, Ethernet, cellular', 'the next hop on this wire or radio', 'var(--orange)', 'from MAC 24:6F:28:AA:BB:CC → router MAC, error check']
  ];
  IOT.add({
    id: 'c12', n: 12, color: 'blue', level: 'Intermediate', short: 'Networking basics', title: 'Computer networking for IoT',
    sub: 'IP addresses, packets, routers, DNS, TCP/UDP and the layers', tag: 'a packet’s journey',
    html: `
${IOT.kid('The internet is a giant postal service. Every device has an <b>address</b>. Messages are cut into small <b>letters</b> (packets) and put inside <b>envelopes</b>. <b>Post offices</b> (routers) pass them along, and a <b>phone book</b> (DNS) turns names like <i>google.com</i> into addresses.')}
<div data-stage></div>
<div class="grid g4">
  <div class="card" style="--c:var(--blue)"><h4>IP address</h4><p class="small">Your device’s address on a network, e.g. <code>192.168.1.42</code> (IPv4) or <code>2001:db8::42</code> (IPv6).</p></div>
  <div class="card" style="--c:var(--orange)"><h4>MAC address</h4><p class="small">The network chip’s built-in name, e.g. <code>24:6F:28:AA:BB:CC</code>. Used for the hop to the next box.</p></div>
  <div class="card" style="--c:var(--green)"><h4>Router + gateway</h4><p class="small">Connects your home network (LAN) to the internet (WAN) and forwards packets hop by hop.</p></div>
  <div class="card" style="--c:var(--purple)"><h4>DHCP</h4><p class="small">When the ESP32 joins Wi-Fi, the router hands it an IP, gateway and DNS server automatically.</p></div>
  <div class="card" style="--c:var(--pink)"><h4>DNS</h4><p class="small">The phone book: <code>broker.example.com</code> → <code>18.197.x.x</code>.</p></div>
  <div class="card" style="--c:var(--teal)"><h4>Port</h4><p class="small">The “room number” of a program: 80 HTTP, 443 HTTPS, 1883 MQTT, 8883 MQTT over TLS.</p></div>
  <div class="card" style="--c:var(--yellow)"><h4>NAT</h4><p class="small">Your home shares one public IP. Outsiders can’t reach your devices directly — so IoT devices connect <b>out</b> to a broker.</p></div>
  <div class="card" style="--c:var(--red)"><h4>Subnet</h4><p class="small"><code>192.168.1.0/24</code> = the 254 addresses <code>.1</code>–<code>.254</code> on your home network.</p></div>
</div>
<h3>Layers: envelopes inside envelopes</h3>
<div class="two">
  <div id="layers">${layers.map(([n, p, w, c, h], i) => `<button class="btn" data-l="${i}" style="width:${100 - i * 0}%;justify-content:flex-start;margin:6px 0;background:${c};color:#fff;text-align:left"><b style="font-family:Permanent Marker;font-weight:400">${4 - i}. ${n}</b>&nbsp;· ${p}</button>`).join('')}</div>
  <div class="card" style="--c:var(--blue)" id="layerInfo"><h4>Tap a layer</h4><p class="small">Each layer adds its own header in front of the data, like putting a letter into an envelope, then into a box, then onto a truck. The receiver opens them in reverse order.</p></div>
</div>
<p class="small muted">The famous 7-layer OSI model splits these further (Physical, Data link, Network, Transport, Session, Presentation, Application), but the 4-layer TCP/IP model above is what the internet actually runs.</p>
<div class="grid g2">
  <div class="card" style="--c:var(--green)"><h4>TCP — registered mail</h4><p class="small">Starts with a 3-way handshake (SYN, SYN-ACK, ACK), numbers every byte, resends lost pieces, delivers in order. Used by MQTT, HTTP, WebSockets.</p></div>
  <div class="card" style="--c:var(--orange)"><h4>UDP — postcards</h4><p class="small">Just sends. No handshake, no resend, very light. Used by DNS, CoAP, video calls, game updates — and when losing one reading is fine.</p></div>
</div>
<h3>What happens when an ESP32 sends one reading</h3>
<div class="figure scroll"><svg viewBox="0 0 900 470" style="min-width:680px;width:100%" role="img" aria-label="Sequence from Wi-Fi join to MQTT publish">
  ${['ESP32', 'Wi-Fi router', 'DNS server', 'MQTT broker'].map((n, i) => `<rect x="${40 + i * 220}" y="10" width="160" height="40" rx="10" fill="${['var(--blue)', 'var(--orange)', 'var(--pink)', 'var(--purple)'][i]}" stroke="currentColor" stroke-width="2.5"/><text x="${120 + i * 220}" y="37" text-anchor="middle" font-size="19" fill="#fff">${n}</text><path d="M${120 + i * 220} 50 V460" stroke="currentColor" stroke-dasharray="5 6" stroke-width="2"/>`).join('')}
  ${[[0, 1, 'join “HomeWiFi” (WPA2 password)'], [1, 0, 'DHCP: you are 192.168.1.42'], [0, 2, 'where is broker.example.com?'], [2, 0, 'it is 18.197.x.x'], [0, 3, 'TCP SYN → port 8883'], [3, 0, 'SYN-ACK'], [0, 3, 'ACK + TLS handshake (encryption)'], [0, 3, 'MQTT CONNECT (client id, user)'], [3, 0, 'CONNACK ✓'], [0, 3, 'PUBLISH home/kitchen/temp = 24.6']]
    .map(([a, b, t], k) => { const y = 82 + k * 38, x1 = 120 + a * 220, x2 = 120 + b * 220; return `<path d="M${x1} ${y} H${x2}" stroke="${k > 6 ? 'var(--purple)' : 'currentColor'}" stroke-width="2.5" marker-end="url(#ar12)"/><text x="${(x1 + x2) / 2}" y="${y - 6}" text-anchor="middle" font-size="15">${t}</text>`; }).join('')}
  <defs><marker id="ar12" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 L10 5 L0 10z" fill="currentColor"/></marker></defs>
</svg></div>
<div class="grid">
  <div class="sticky" style="--s:var(--blue-s)"><h4>Bandwidth vs latency</h4>Bandwidth = how wide the road is (Mbit/s). Latency = how long one trip takes (ms). IoT usually cares more about latency and reliability.</div>
  <div class="sticky" style="--s:var(--green-s)"><h4>2.4 GHz only</h4>Classic ESP32 and ESP8266 cannot see 5 GHz Wi-Fi. Make sure your router’s 2.4 GHz band is on.</div>
  <div class="sticky" style="--s:var(--pink-s)"><h4>Give IoT its own network</h4>Put devices on a guest network or VLAN so a hacked bulb can’t reach your laptop.</div>
  <div class="sticky" style="--s:var(--yellow-s)"><h4>Handy tools</h4><code>ping</code>, <code>traceroute</code>, Wireshark, your router’s client list, and mDNS names like <code>esp32.local</code>.</div>
</div>
${IOT.quiz([
  { q: 'Which turns “broker.example.com” into an IP address?', o: ['DNS', 'DHCP', 'NAT'], a: 0, why: 'DNS is the internet’s phone book.' },
  { q: 'Why do IoT devices at home usually connect OUT to a cloud broker instead of waiting for connections?', o: ['NAT blocks unsolicited incoming connections', 'TCP only works outward', 'Wi-Fi can’t receive'], a: 0, why: 'Behind NAT your device has no public address; outgoing connections work everywhere.' },
  { q: 'MQTT over TLS normally uses port…', o: ['8883', '80', '22'], a: 0, why: '1883 = plain MQTT, 8883 = MQTT secured with TLS.' }
])}`,
    init(sec) {
      sec.querySelector('#layers').addEventListener('click', (e) => {
        const b = e.target.closest('[data-l]'); if (!b) return;
        const [n, p, w, c, h] = layers[+b.dataset.l];
        const box = sec.querySelector('#layerInfo'); box.style.setProperty('--c', c);
        box.innerHTML = `<h4>${n} layer</h4><p><b>Job:</b> ${w}.</p><p class="small"><b>Protocols:</b> ${p}</p><p class="small"><b>Header it adds:</b> ${h}</p>`;
      });
    },
    scene(ctx) {
      const { C } = ctx;
      ctx.box(26, 0.2, 8, C.cream, { y: -0.1 });
      const esp = KIT.esp32(ctx, { x: -10.5, y: 0.1, s: 0.7 });
      const router = KIT.router(ctx, { x: -5.5, s: 1.3 });
      const hops = [[-1.5, 2.2, -1.5], [1.8, 3.0, 1.2], [4.6, 2.0, -1.0]];
      const nodes = hops.map((p) => { const n = ctx.sphere(0.5, C.teal, { x: p[0], y: p[1], z: p[2] }); ctx.cyl(0.05, 0.05, p[1], C.gray, { x: p[0], y: p[1] / 2, z: p[2] }); return n; });
      [[-1.5, 2.2, -1.5, 4.6, 2.0, -1.0], [-1.5, 2.2, -1.5, 1.8, 3.0, 1.2]].forEach(([a, b, c, d, e, f]) => ctx.wire([[a, b, c], [d, e, f]], C.gray, { r: 0.03 }));
      const server = KIT.server(ctx, { x: 9.5, z: 0 });
      const path = ctx.curve([[-10.5, 1.0, 0], [-8, 2.2, 0], [-5.5, 1.2, 0], [-3.4, 1.8, -1], [-1.5, 2.4, -1.5], [0.2, 3.4, 0], [1.8, 3.2, 1.2], [3.4, 2.8, 0.2], [4.6, 2.2, -1.0], [7.2, 2.4, -0.4], [9.5, 1.6, 0]]);
      const trail = ctx.wire(path, C.blue, { r: 0.02 }); trail.material.transparent = true; trail.material.opacity = 0.35;
      const pk = ctx.group();
      const data = ctx.box(0.4, 0.3, 0.3, C.yellow, { parent: pk });
      const shell = (s, col) => { const m = ctx.box(s, s * 0.75, s * 0.75, col, { parent: pk, mo: { transparent: true, opacity: 0.35, depthWrite: false } }); return m; };
      const tcp = shell(0.75, C.green), ip = shell(1.05, C.blue), frame = shell(1.4, C.orange);
      const plab = ctx.label(pk, '', { dy: 1.0, color: 'var(--blue)' });
      ctx.label(router, '<b>router + NAT</b><small>192.168.1.1</small>', { dy: 1.5, color: 'var(--orange)' });
      ctx.label(server, '<b>broker</b><small>18.197.x.x : 8883</small>', { dy: 2.6, color: 'var(--purple)' });
      ctx.label(nodes[1], '<b>internet routers</b>', { dy: 0.8, color: 'var(--teal)' });
      let u = 0, target = 0, wraps = 0, srcIp = '192.168.1.42';
      const setWrap = (n) => { wraps = n; tcp.visible = n >= 1; ip.visible = n >= 2; frame.visible = n >= 3; };
      const txt = () => {
        const parts = ['<b>data</b> {"temp":24.6}'];
        if (wraps >= 1) parts.push('<b style="color:var(--green)">TCP</b> port 51234 → 8883');
        if (wraps >= 2) parts.push(`<b style="color:var(--blue)">IP</b> ${srcIp} → 18.197.x.x`);
        if (wraps >= 3) parts.push('<b style="color:var(--orange)">frame</b> MAC → next hop');
        plab.set(parts.join('<br>'));
      };
      ctx.update((dt, t) => {
        u += (target - u) * Math.min(1, dt * 1.6);
        path.getPointAt(Math.min(0.999, Math.max(0, u)), pk.position); pk.position.y += 0.4;
        pk.rotation.y = t * 0.6;
        nodes.forEach((n, i) => n.scale.setScalar(Math.abs(u - [0.42, 0.58, 0.78][i]) < 0.06 ? 1.4 : 1));
        txt();
      });
      return {
        view: { target: [-2, 1.6, 0], dist: 24, theta: 0.1, phi: 1.1 },
        steps: [
          { t: 'Data', chip: 'Data', d: 'The application layer makes the message: a small JSON reading for MQTT topic <code>home/kitchen/temp</code>.', on() { target = 0; srcIp = '192.168.1.42'; setWrap(0); }, view: { target: [-10.5, 1.2, 0], dist: 7 } },
          { t: 'TCP envelope', chip: 'TCP', d: 'Transport adds ports (which program) and sequence numbers so lost pieces can be resent.', on() { setWrap(1); }, view: { target: [-10.5, 1.2, 0], dist: 7 } },
          { t: 'IP envelope', chip: 'IP', d: 'Internet layer adds from/to IP addresses so any router on Earth knows where it should go.', on() { setWrap(2); }, view: { target: [-10.5, 1.2, 0], dist: 7 } },
          { t: 'Wi-Fi frame', chip: 'Wi-Fi', d: 'Link layer wraps it for the radio hop to the router, addressed by MAC. Off it flies!', on() { setWrap(3); target = 0.2; }, view: { target: [-7.5, 1.4, 0], dist: 11 } },
          { t: 'Router does NAT', chip: 'NAT', d: 'The router swaps the private source IP for your home’s public IP, remembers it, and sends a new frame towards your internet provider.', on() { target = 0.3; srcIp = '<i>public IP</i>'; }, view: { target: [-5, 1.6, 0], dist: 10 } },
          { t: 'Hop, hop, hop', chip: 'Hops', d: 'Routers across the internet read only the IP envelope and pass the packet on. A <code>traceroute</code> lists these hops.', on() { target = 0.8; }, view: { target: [1.5, 2.4, 0], dist: 16 } },
          { t: 'Arrive and unwrap', chip: 'Unwrap', d: 'The broker’s network stack opens the envelopes in reverse: frame → IP → TCP → MQTT sees <code>24.6</code>. Total trip: typically 20–100 ms.', on() { target = 1; setWrap(0); }, view: { target: [8.5, 1.6, 0], dist: 9 }, dur: 6.5 }
        ]
      };
    }
  });

  /* ------------------------------------------------------------------ */
  const radios = [
    ['Wi-Fi', '2.4 / 5 GHz', '≈ 30–50 m indoors', 'tens–hundreds Mbit/s', 'high', 'star (router)', 'cameras, plugs, anything mains-powered', 'blue', 4.2, 0.9],
    ['Bluetooth LE', '2.4 GHz', '≈ 10–50 m', '≈ 1–2 Mbit/s radio', 'very low', 'point-to-point / mesh', 'wearables, beacons, phone set-up', 'teal', 2.4, 0.2],
    ['Zigbee / Thread', '2.4 GHz', '10–100 m per hop', '250 kbit/s', 'very low', 'mesh (repeats via neighbours)', 'bulbs, switches, sensors, Matter', 'green', 6.0, 0.25],
    ['LoRaWAN', 'sub-GHz (868 / 915 MHz)', '2–15 km', '0.3–50 kbit/s', 'ultra low', 'star of stars (gateways)', 'farms, water meters, city sensors', 'orange', 9.5, 0.1],
    ['NB-IoT / LTE-M', 'licensed cellular', 'kilometres (mobile network)', '≈ 0.1–1 Mbit/s', 'low', 'cell towers', 'trackers, meters, remote sites', 'purple', 11, 0.35],
    ['4G / 5G', 'licensed cellular', 'kilometres', 'tens–1000+ Mbit/s', 'high', 'cell towers', 'vehicles, video, gateways', 'pink', 11.5, 1.0],
    ['NFC / RFID', '13.56 MHz', 'a few cm', 'up to 424 kbit/s', 'tags need no battery', 'tap', 'payments, tags, pairing', 'red', 0.8, 0.05]
  ];
  IOT.add({
    id: 'c13', n: 13, color: 'teal', level: 'Intermediate', short: 'Wireless tech', title: 'Wireless: Wi-Fi, Bluetooth, Zigbee, LoRa, cellular',
    sub: 'range, speed and battery — pick two', tag: 'range rings',
    html: `
${IOT.kid('Radios are like voices. <b>Wi-Fi</b> is talking fast and loud inside a house — tiring! <b>Bluetooth</b> is whispering to a friend next to you. <b>LoRa</b> is shouting a few slow words across a whole valley. <b>Zigbee</b> is passing a note from friend to friend across the classroom.')}
<div data-stage></div>
<div class="figure"><svg viewBox="0 0 520 300" role="img" aria-label="Trade-off triangle between range, data rate and battery life" style="max-width:560px;display:block;margin:auto">
  <path d="M260 30 L480 270 H40Z" fill="var(--teal-s)" stroke="currentColor" stroke-width="3.5" stroke-linejoin="round"/>
  <text x="260" y="22" text-anchor="middle" font-size="22" font-family="Permanent Marker" fill="var(--orange)">LONG RANGE</text><text x="40" y="296" font-size="22" font-family="Permanent Marker" fill="var(--blue)">FAST DATA</text><text x="480" y="296" text-anchor="end" font-size="22" font-family="Permanent Marker" fill="var(--green)">LONG BATTERY</text>
  <text x="330" y="140" font-size="18">LoRa</text><circle cx="318" cy="134" r="7" fill="var(--orange)"/><text x="110" y="240" font-size="18">Wi-Fi, 5G</text><circle cx="100" cy="234" r="7" fill="var(--blue)"/>
  <text x="372" y="244" font-size="18">BLE, Zigbee</text><circle cx="360" cy="238" r="7" fill="var(--green)"/><text x="200" y="150" font-size="18">NB-IoT</text><circle cx="190" cy="145" r="7" fill="var(--purple)"/>
  <text x="260" y="200" text-anchor="middle" class="t-note" font-size="22">no radio gets all three corners</text></svg></div>
<div class="tbl scroll"><table class="stack"><thead><tr><th>Radio</th><th>Band</th><th>Range</th><th>Data rate</th><th>Power</th><th>Shape</th><th>Great for</th></tr></thead><tbody>
${radios.map((r) => `<tr><td><b style="color:var(--${r[7]})">${r[0]}</b></td>${r.slice(1, 7).map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
<div class="widget" style="--c:var(--teal)" id="radio"><h4>Radio matchmaker</h4>
  <div class="ctl"><label for="rd">Distance</label><input type="range" id="rd" min="0" max="4" step="1" value="1"><output id="rdo"></output></div>
  <div class="ctl"><label for="rr">Data</label><input type="range" id="rr" min="0" max="3" step="1" value="1"><output id="rro"></output></div>
  <div class="ctl"><label for="rb">Power</label><input type="range" id="rb" min="0" max="2" step="1" value="1"><output id="rbo"></output></div>
  <p class="readout" id="rOut"></p><p class="small" id="rWhy"></p>
</div>
<div class="grid">
  <div class="card" style="--c:var(--green)"><h4>Star vs mesh</h4><svg viewBox="0 0 300 120" style="width:100%"><circle cx="70" cy="60" r="14" fill="var(--orange)" stroke="currentColor" stroke-width="2.5"/>${[[20, 20], [120, 20], [20, 100], [120, 100], [70, 8]].map(([x, y]) => `<path d="M70 60 L${x} ${y}" stroke="currentColor" stroke-width="2"/><circle cx="${x}" cy="${y}" r="8" fill="var(--blue)" stroke="currentColor" stroke-width="2"/>`).join('')}${[[180, 30, 230, 20], [230, 20, 280, 50], [180, 30, 210, 90], [210, 90, 280, 50], [230, 20, 210, 90], [210, 90, 260, 108]].map(([a, b, c, d]) => `<path d="M${a} ${b} L${c} ${d}" stroke="currentColor" stroke-width="2"/>`).join('')}${[[180, 30], [230, 20], [280, 50], [210, 90], [260, 108]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="8" fill="var(--green)" stroke="currentColor" stroke-width="2"/>`).join('')}</svg><p class="small">Star: everyone talks to one hub (Wi-Fi, LoRaWAN). Mesh: devices relay for each other, so the network heals and grows (Zigbee, Thread, BLE Mesh).</p></div>
  <div class="card" style="--c:var(--orange)"><h4>Signal strength (RSSI)</h4><p class="small">Measured in dBm — closer to zero is stronger: <b>−30</b> excellent, <b>−67</b> good, <b>−80</b> weak, <b>−90</b> barely usable. Print <code>WiFi.RSSI()</code> while you move your device.</p></div>
  <div class="card" style="--c:var(--purple)"><h4>Matter</h4><p class="small">A smart-home language (2022) that works over Wi-Fi, Thread and Ethernet, set up over Bluetooth LE. One device works with Apple, Google, Amazon and Samsung hubs.</p></div>
  <div class="card" style="--c:var(--blue)"><h4>Antenna tips</h4><p class="small">Keep the PCB antenna clear of metal, batteries and ground planes. Sub-GHz (LoRa, Z-Wave) passes walls better than 2.4 GHz.</p></div>
</div>
${IOT.quiz([
  { q: 'Soil sensors spread over a 5 km farm, sending a reading every 15 min on batteries. Best radio?', o: ['LoRaWAN', 'Wi-Fi', 'NFC'], a: 0, why: 'Kilometres of range, tiny messages, years on batteries.' },
  { q: 'Which radio forms a self-healing mesh for smart bulbs?', o: ['Zigbee / Thread', 'LoRaWAN', '4G'], a: 0, why: 'Mains-powered bulbs relay messages for battery devices.' }
])}`,
    init(sec) {
      const D = ['same room (< 10 m)', 'house (< 50 m)', 'building / campus', 'farm / town (km)', 'anywhere / moving'], R = ['a few bytes / hour', 'readings / minute', 'audio / bursts', 'video'], B = ['coin cell / years', 'batteries / months', 'plugged in'];
      const pick = (d, r, b) => {
        if (r === 3) return ['Wi-Fi (or 4G/5G if moving)', 'Video needs megabits per second and therefore mains power.'];
        if (d === 4) return [b === 2 || r === 2 ? '4G / LTE' : 'NB-IoT / LTE-M', 'Cellular works anywhere with coverage; NB-IoT/LTE-M sip power for small messages.'];
        if (d === 3) return [r >= 2 ? '4G / LTE' : 'LoRaWAN', r >= 2 ? 'Long range plus a lot of data means cellular.' : 'LoRa reaches kilometres with tiny messages and years of battery.'];
        if (b === 2) return ['Wi-Fi', 'Plugged in, so Wi-Fi’s power appetite doesn’t matter — and it goes straight to the internet.'];
        if (d === 2) return ['Zigbee / Thread mesh', 'Mesh hops cover a whole building on low power.'];
        if (b === 0) return ['Bluetooth LE', 'BLE can run for years on a coin cell, talking to a phone or gateway.'];
        return ['Bluetooth LE or Wi-Fi with deep sleep', 'BLE for nearby phones; Wi-Fi if it must reach the internet alone — sleep between readings.'];
      };
      const upd = () => {
        const d = +sec.querySelector('#rd').value, r = +sec.querySelector('#rr').value, b = +sec.querySelector('#rb').value;
        sec.querySelector('#rdo').textContent = D[d]; sec.querySelector('#rro').textContent = R[r]; sec.querySelector('#rbo').textContent = B[b];
        const [o, w] = pick(d, r, b); sec.querySelector('#rOut').textContent = o; sec.querySelector('#rWhy').textContent = w;
      };
      sec.querySelectorAll('#radio input').forEach((i) => i.addEventListener('input', upd)); upd();
      sec.querySelectorAll('#radio .ctl').forEach((c) => (c.style.gridTemplateColumns = 'minmax(70px,100px) minmax(0,1fr) minmax(110px,190px)'));
    },
    scene(ctx) {
      const { C } = ctx;
      const g = ctx.cyl(13, 13, 0.3, 0xbfe9c9, { y: -0.15, seg: 64 });
      ctx.onTheme((d) => g.material.color.setHex(d ? 0x2d5a44 : 0xbfe9c9));
      KIT.house(ctx, { x: 2.2, z: -1.6, s: 0.5 }); KIT.house(ctx, { x: -7, z: 4, s: 0.6, roof: C.blue });
      [[5, 5], [-4, -6], [8, -3], [-9, -2], [3, 9], [10, 4]].forEach(([x, z]) => KIT.tree(ctx, { x, z, s: 0.8 }));
      const dev = KIT.esp32(ctx, { y: 0.1, s: 0.5 });
      const tower = ctx.group({ x: -10, z: -6 }); ctx.cyl(0.15, 0.5, 6, C.silver, { parent: tower, y: 3 }); ctx.box(0.8, 0.6, 0.2, C.white, { parent: tower, y: 5.6 }); tower.visible = false;
      const gw = ctx.group({ x: 9, z: -7 }); ctx.cyl(0.1, 0.1, 3, C.silver, { parent: gw, y: 1.5 }); ctx.box(0.8, 0.8, 0.5, C.white, { parent: gw, y: 0.4 }); gw.visible = false;
      const mesh = [[3, 0, 3], [5.5, 0, 0.5], [2.5, 0, -4.5], [-3, 0, -3.5], [-4.5, 0, 1.5]].map((p) => ctx.sphere(0.35, C.green, { x: p[0], y: 0.5, z: p[2] }));
      const meshLines = mesh.map((m, i) => ctx.wire([[0, 0.5, 0], [m.position.x, 0.5, m.position.z]], C.green, { r: 0.025 }));
      const reach = ctx.ring(1, C.teal, { y: 0.05, w: 0.08, op: 0.9 });
      const pulses = [0, 1, 2].map(() => ctx.ring(1, C.teal, { y: 0.06, w: 0.05, op: 0.6 }));
      const batt = ctx.group({ x: 0, y: 0, z: 0 });
      const lab = ctx.label([0, 2.3, 0], '', { cls: 'big', color: 'var(--teal)' });
      let R = 4, goalR = 4, speed = 1, col = C.teal;
      ctx.update((dt, t) => {
        R += (goalR - R) * Math.min(1, dt * 2.5);
        reach.scale.setScalar(R); reach.material.color.setHex(col);
        pulses.forEach((p, i) => { const k = ((t * speed * 0.5) + i / 3) % 1; p.scale.setScalar(Math.max(0.05, k * R)); p.material.opacity = 0.7 * (1 - k); p.material.color.setHex(col); });
      });
      const hex = { blue: C.blue, teal: C.teal, green: C.green, orange: C.orange, purple: C.purple, pink: C.pink, red: C.red };
      return {
        view: { target: [0, 0, 0], dist: 26, theta: 0.3, phi: 0.75 },
        steps: radios.map((r) => ({
          t: r[0], chip: r[0].split(' ')[0], d: `<b>${r[2]}</b> · ${r[3]} · power: ${r[4]}. ${r[6]}.`,
          on() {
            goalR = r[8]; speed = 0.6 + r[9] * 4; col = hex[r[7]]; lab.set(`${r[0]}<small>${r[2]}</small>`);
            const isMesh = /Zigbee/.test(r[0]); mesh.forEach((m) => (m.visible = isMesh)); meshLines.forEach((m) => (m.visible = isMesh));
            tower.visible = /NB|5G/.test(r[0]); gw.visible = /LoRa/.test(r[0]);
          }
        }))
      };
    }
  });
})();
