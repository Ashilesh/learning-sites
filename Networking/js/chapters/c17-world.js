(function () {
  'use strict';
  const NET = window.NET, K = NET.K, C = K.C || {};
  const T = window.THREE;

  const R = 2.7, GY = 3.6; // globe radius and centre height
  const deg = Math.PI / 180;
  const ll = (lat, lon, alt = 0) => {
    const r = R * (1 + alt), ph = (90 - lat) * deg, th = (lon + 180) * deg;
    return new T.Vector3(-r * Math.sin(ph) * Math.cos(th), r * Math.cos(ph), r * Math.sin(ph) * Math.sin(th));
  };
  const CITY = {
    ny: ['New York', 40.7, -74], la: ['Los Angeles', 34, -118.2], sp: ['São Paulo', -23.5, -46.6], fort: ['Fortaleza', -3.7, -38.5],
    lon: ['London', 51.5, -0.1], lis: ['Lisbon', 38.7, -9.1], mrs: ['Marseille', 43.3, 5.4], fra: ['Frankfurt', 50.1, 8.7],
    lag: ['Lagos', 6.5, 3.4], cpt: ['Cape Town', -33.9, 18.4], mum: ['Mumbai', 19, 72.8], sin: ['Singapore', 1.35, 103.8],
    tok: ['Tokyo', 35.7, 139.7], syd: ['Sydney', -33.9, 151.2]
  };
  // undersea cables (with rough waypoints so they stay in the sea)
  const CABLES = [
    ['ny', [[45, -40]], 'lon'], ['la', [[47, -170]], 'tok'], ['mrs', [[34, 25], [30, 32.5], [12.6, 43.3], [14, 58]], 'mum'],
    ['mum', [[6, 80], [5, 95]], 'sin'], ['sin', [[10, 112], [22, 121]], 'tok'], ['sin', [[-8, 105], [-32, 112], [-39, 135]], 'syd'],
    ['la', [[21, -157], [-18, 178]], 'syd'], ['fort', [], 'lis'], ['lon', [[42, -12], [15, -20]], 'lag'], ['lag', [[-10, 7]], 'cpt'],
    ['ny', [[20, -62]], 'fort'], ['sp', [], 'fort'], ['lis', [], 'mrs'], ['lon', [], 'fra'], ['fra', [], 'mrs']
  ];
  const DCS = ['ny', 'la', 'sp', 'lon', 'fra', 'lag', 'mum', 'sin', 'tok', 'syd'];

  // equirectangular map drawn on a canvas — sketchy continents
  const LANDS = [
    [[-168, 66], [-140, 70], [-95, 72], [-80, 63], [-60, 55], [-52, 47], [-70, 42], [-80, 30], [-81, 25], [-97, 26], [-97, 19], [-88, 15], [-80, 8], [-85, 12], [-105, 20], [-117, 32], [-124, 40], [-124, 48], [-135, 57], [-150, 60], [-165, 62]],
    [[-50, 82], [-25, 80], [-20, 70], [-43, 60], [-53, 66], [-60, 76]],
    [[-80, 10], [-60, 10], [-50, 0], [-35, -7], [-40, -22], [-48, -28], [-58, -38], [-65, -45], [-68, -55], [-74, -50], [-72, -30], [-71, -18], [-81, -5]],
    [[-10, 36], [-9, 43], [-2, 44], [-5, 48], [0, 50], [5, 53], [8, 57], [5, 62], [15, 69], [28, 71], [40, 67], [40, 55], [30, 45], [28, 41], [22, 37], [15, 38], [12, 44], [8, 44], [3, 43]],
    [[-17, 15], [-17, 21], [-10, 30], [-6, 35], [10, 37], [20, 32], [32, 31], [35, 28], [43, 12], [51, 12], [42, -2], [40, -15], [35, -25], [20, -35], [17, -29], [12, -17], [13, -5], [9, 4], [-8, 4], [-14, 10]],
    [[40, 67], [60, 70], [80, 73], [110, 77], [140, 72], [170, 68], [180, 66], [160, 60], [143, 52], [135, 43], [127, 35], [122, 30], [120, 22], [108, 18], [105, 10], [100, 13], [98, 8], [95, 16], [88, 22], [80, 13], [77, 8], [72, 20], [66, 25], [57, 26], [50, 30], [48, 29], [55, 22], [52, 17], [44, 13], [35, 28], [35, 36], [28, 41], [30, 45], [40, 55]],
    [[114, -22], [122, -18], [130, -12], [137, -12], [142, -11], [146, -19], [153, -26], [150, -37], [141, -38], [131, -31], [116, -35], [114, -26]],
    [[130, 31], [134, 34], [140, 36], [141, 41], [142, 45], [145, 44], [140, 40], [136, 36], [131, 34]],
    [[-5, 50], [1, 51], [0, 53], [-2, 56], [-5, 58], [-6, 56], [-3, 54], [-5, 52]],
    [[95, 5], [106, -6], [104, -5], [98, 0]], [[109, 1], [117, 7], [119, 1], [116, -4], [110, -3]], [[131, -1], [141, -3], [150, -10], [141, -9], [135, -4]],
    [[44, -25], [47, -25], [50, -15], [49, -12], [44, -17]], [[166, -46], [174, -41], [178, -38], [173, -35], [171, -44]],
    [[-180, -72], [180, -72], [180, -90], [-180, -90]]
  ];
  function globeTexture() {
    const cv = document.createElement('canvas'); cv.width = 2048; cv.height = 1024;
    const g = cv.getContext('2d');
    const X = lon => ((lon + 180) / 360) * cv.width, Y = lat => ((90 - lat) / 180) * cv.height;
    g.fillStyle = '#4cc9f0'; g.fillRect(0, 0, cv.width, cv.height);
    // hatch lines on the sea
    g.strokeStyle = 'rgba(255,255,255,0.18)'; g.lineWidth = 3;
    for (let x = -cv.height; x < cv.width; x += 26) { g.beginPath(); g.moveTo(x, cv.height); g.lineTo(x + cv.height, 0); g.stroke(); }
    LANDS.forEach((poly, i) => {
      g.beginPath();
      poly.forEach(([lon, lat], j) => (j ? g.lineTo(X(lon), Y(lat)) : g.moveTo(X(lon), Y(lat))));
      g.closePath();
      g.fillStyle = i === LANDS.length - 1 ? '#f4f7ff' : ['#9be15d', '#8fd650', '#ffd23f'][i % 3 === 2 ? 0 : i % 2];
      g.fill(); g.lineJoin = 'round'; g.lineWidth = 6; g.strokeStyle = '#26243a'; g.stroke();
    });
    g.strokeStyle = 'rgba(38,36,58,0.25)'; g.lineWidth = 2; g.setLineDash([10, 10]);
    for (let lat = -60; lat <= 60; lat += 30) { g.beginPath(); g.moveTo(0, Y(lat)); g.lineTo(cv.width, Y(lat)); g.stroke(); }
    for (let lon = -150; lon <= 180; lon += 30) { g.beginPath(); g.moveTo(X(lon), 0); g.lineTo(X(lon), cv.height); g.stroke(); }
    const t = K.ctex ? K.ctex(cv) : new T.CanvasTexture(cv); t.anisotropy = 4;
    return t;
  }
  // a smooth path over the sphere through waypoints
  function arcPts(list, alt = 0.015, per = 24) {
    const pts = [];
    for (let i = 0; i < list.length - 1; i++) {
      const a = ll(list[i][0], list[i][1]).normalize(), b = ll(list[i + 1][0], list[i + 1][1]).normalize();
      const ang = a.angleTo(b);
      const n = Math.max(4, Math.round(per * ang));
      for (let k = i ? 1 : 0; k <= n; k++) {
        const t = k / n;
        const v = new T.Vector3().copy(a).multiplyScalar(Math.sin((1 - t) * ang) / Math.sin(ang || 1e-6)).add(b.clone().multiplyScalar(Math.sin(t * ang) / Math.sin(ang || 1e-6)));
        if (ang < 1e-6) v.copy(a);
        const lift = alt + Math.sin(t * Math.PI) * Math.min(0.08, ang * 0.06);
        pts.push(v.normalize().multiplyScalar(R * (1 + lift)));
      }
    }
    return pts;
  }
  const kmOf = list => { let a = 0; for (let i = 0; i < list.length - 1; i++) a += ll(list[i][0], list[i][1]).angleTo(ll(list[i + 1][0], list[i + 1][1])); return a * 6371; };
  const cityLL = k => [CITY[k][1], CITY[k][2]];
  const cablePath = c => [cityLL(c[0]), ...c[1], cityLL(c[2])];

  const GLOSS = [
    ['Network', 'Devices connected so they can share data.'], ['Internet', 'A network of networks covering the planet.'], ['Packet', 'A small labelled chunk of data.'],
    ['Bandwidth', 'How much data per second can flow (Mbit/s).'], ['Latency / ping', 'How long a trip takes (ms).'], ['Jitter', 'Latency that keeps changing.'],
    ['Packet loss', 'Packets that never arrive.'], ['NIC', 'Network card that connects a device.'], ['MAC address', 'A device’s built-in hardware name.'],
    ['IP address', 'A device’s address on a network.'], ['IPv4 / IPv6', 'Old 32-bit and new 128-bit address systems.'], ['Subnet', 'A neighbourhood of addresses (e.g. /24).'],
    ['Gateway', 'The router that leads out of your network.'], ['Port', 'A numbered door for one app (443 = HTTPS).'], ['Switch', 'Connects devices inside a LAN using MAC addresses.'],
    ['Router', 'Moves packets between networks using IP addresses.'], ['Modem', 'Turns signals on your line into data and back.'], ['Access point', 'Gives Wi-Fi to a wired network.'],
    ['LAN / WAN', 'Local network vs wide-area network.'], ['DHCP', 'Hands out IP addresses automatically.'], ['DNS', 'The phonebook: names → IP addresses.'],
    ['ARP', 'Finds the MAC address for an IP on the LAN.'], ['NAT', 'Shares one public IP among many private devices.'], ['CGNAT', 'NAT done by the ISP for many customers.'],
    ['TCP', 'Reliable, ordered delivery with acknowledgements.'], ['UDP', 'Fast, fire-and-forget delivery.'], ['Three-way handshake', 'SYN, SYN-ACK, ACK — TCP saying hello.'],
    ['OSI model', '7 layers: Physical, Data Link, Network, Transport, Session, Presentation, Application.'], ['Encapsulation', 'Wrapping data in headers layer by layer.'], ['TTL', 'Hop counter that stops packets looping forever.'],
    ['BGP', 'How networks (ASes) tell each other which addresses they can reach.'], ['AS (autonomous system)', 'One organisation’s network on the Internet, with a number.'], ['ISP', 'Internet service provider.'],
    ['IXP', 'A building where many networks connect to swap traffic.'], ['HTTP', 'The language of the web: requests and responses.'], ['HTTPS / TLS', 'HTTP inside an encrypted, authenticated tunnel.'],
    ['HTTP/2', 'Many streams over one TCP connection.'], ['HTTP/3 / QUIC', 'Web over UDP with independent streams.'], ['WebSocket', 'Always-open two-way connection.'],
    ['gRPC', 'Fast typed function calls over HTTP/2.'], ['MQTT', 'Publish/subscribe messages for IoT.'], ['WebRTC', 'Peer-to-peer audio, video and data.'],
    ['Certificate', 'A signed ID card proving a server’s identity.'], ['Firewall', 'Filters traffic by rules.'], ['VPN', 'Encrypted tunnel to another network.'],
    ['DDoS', 'Flooding a service with traffic from many machines.'], ['Zero trust', 'Verify every request; trust nothing by default.'], ['Load balancer', 'Spreads requests across servers.'],
    ['CDN', 'Servers worldwide that keep copies near users.'], ['Cache', 'A fast copy of data kept close by.'], ['VPC', 'Your private network inside a cloud.'],
    ['Anycast', 'One IP announced from many places; you reach the nearest.'], ['Tick rate', 'How often a game server updates per second.'], ['Wi-Fi', 'Wireless LAN using radio (2.4/5/6 GHz).'],
    ['Fibre optic', 'Glass cable carrying data as light.'], ['Undersea cable', 'Fibre on the ocean floor linking continents.'],
    ['Mesh Wi-Fi', 'Several access points working as one Wi-Fi network around a home.'], ['Speed test', 'Measures your download, upload and ping.'],
    ['SMTP', 'The protocol mail servers use to send and relay email.'], ['MX record', 'DNS record saying which server accepts mail for a domain.'], ['IMAP', 'Keeps your mailbox in sync across devices.'],
    ['SPF / DKIM / DMARC', 'Checks that an email really came from the domain it claims.'], ['Phishing', 'Fake messages that trick you into giving away secrets.'],
    ['Adaptive bitrate (ABR)', 'Video switches quality to match your connection.'], ['Buffer', 'Video saved ahead so playback stays smooth.'], ['Jitter buffer', 'A tiny wait that smooths out uneven call audio.'],
    ['IoT', 'Internet of Things: everyday gadgets on the network.'], ['Zigbee / Thread', 'Low-power mesh radios for smart-home devices.'], ['LoRa', 'Long-range, very low-power radio for sensors.'], ['Matter', 'A shared smart-home standard so gadgets from different brands work together.'],
    ['Peer-to-peer (P2P)', 'Devices share directly with each other instead of one big server.'], ['BitTorrent / swarm', 'A file shared in pieces by many peers at once.'], ['Hash', 'A short fingerprint of data; changes if the data changes.'], ['DHT', 'A shared, spread-out address book with no central server.'],
    ['DNS over HTTPS (DoH)', 'Encrypted DNS so others can’t read which sites you look up.'], ['Tor', 'Routes traffic through 3 relays in layers, like an onion.'], ['Tracker (web)', 'Code that follows you across websites.'], ['Fingerprinting', 'Identifying a browser from its unique settings.'],
    ['Cookie', 'A small note a website stores in your browser.'], ['Token (JWT)', 'A signed pass an app sends to prove who you are.'], ['CORS', 'Browser rules about which sites may call an API.'], ['Reverse proxy', 'A front door server that forwards requests to the right back-end.'],
    ['API gateway', 'One entry point for APIs that checks keys, limits and routes.'], ['Rate limit / 429', '“Too many requests — slow down!”'], ['HSTS', 'Tells browsers to always use HTTPS for a site.'], ['HTTP status code', '200 OK, 301 moved, 404 not found, 500 server error…'],
    ['Container', 'An app packed with everything it needs, sharing the host’s kernel.'], ['Pod', 'One or more containers sharing an IP in Kubernetes.'], ['Kubernetes Service', 'A stable virtual IP that load-balances to healthy pods.'], ['Ingress', 'The doorway that routes outside web traffic to Services.'],
    ['Service mesh', 'Sidecar proxies that add retries, encryption and metrics between services.'], ['Overlay / VXLAN', 'A virtual network tunnelled over a real one.'], ['SDN', 'Software-defined networking: network rules set by software.'], ['Network policy', 'Firewall rules between pods.'],
    ['VLAN', 'Splits one switch into separate virtual networks.'], ['Trunk', 'A link that carries many VLANs with tags.'], ['STP', 'Spanning Tree: blocks extra links so loops don’t cause storms.'], ['LACP', 'Bundles several cables into one faster, safer link.'],
    ['PoE', 'Power over Ethernet: one cable gives data and power.'], ['802.1X', 'Log in before a port or Wi-Fi lets you on the network.'], ['RADIUS', 'Server that says yes/no to 802.1X logins.'], ['SD-WAN', 'Smartly steers branch-office traffic across several links.'],
    ['Monitoring', 'Watching the network’s health all the time.'], ['SNMP', 'Old, common protocol for reading device stats.'], ['Syslog', 'Standard way devices send log messages.'], ['NetFlow / IPFIX', 'Summaries of who talked to whom, how much.'],
    ['SLO / error budget', 'A reliability goal, and how much failure it allows.'], ['p99 latency', 'The slowest 1% of requests take at least this long.'], ['Postmortem', 'A blame-free write-up of what went wrong and how to prevent it.'],
    ['ICANN / IANA', 'Look after the DNS root and the master lists of addresses.'], ['RIR', 'Regional registry that hands out IP addresses (e.g. ARIN, RIPE NCC).'], ['IETF / RFC', 'The open group that writes Internet standards, published as RFCs.'], ['Peering / transit', 'Swapping traffic for free vs paying to reach the whole Internet.'], ['Net neutrality', 'The idea that ISPs should treat all lawful traffic equally.'],
    ['DTN', 'Delay-Tolerant Networking: store, carry and forward when paths come and go.'], ['QKD', 'Quantum key distribution: sharing keys with photons so spying is detectable.'], ['Post-quantum crypto', 'New encryption designed to resist future quantum computers.'], ['Li-Fi', 'Data sent by flickering light.'], ['6G', 'Next mobile generation, being researched for about 2030.']
  ];

  NET.chapter({
    id: 'world', title: 'The Whole Wide World', short: 'Whole Wide World', emoji: '🌍', color: 'pink', level: 'Big Picture', mins: 12, mood: 'wow',
    blurb: 'Zoom out to the whole planet: undersea cables, data centres and satellites — then grab your cheat sheet, glossary and certificate. You made it! 🎉',
    eli5: 'The Internet is the biggest machine humans ever built 🌍. It’s made of <b>cables under the sea</b>, <b>giant buildings full of computers</b>, <b>satellites</b> in the sky — and billions of devices like yours. And now you know how it all works! 🎓',

    body: H => `
      ${H.scene('Planet Internet', 'Drag to spin the globe yourself. Follow a packet around the world!')}

      ${H.section('📊', 'The Internet by the numbers', '', H.cards([
        ['👩‍👩‍👧‍👦', '5+ billion', 'people use the Internet — about two out of every three humans.', 'pink'],
        ['🌊', '~600 cables', 'run along the sea floor, about 1.4 million km in total. They carry over 95% of traffic between continents.', 'sky'],
        ['🏢', '~75,000 networks', '(autonomous systems) glue themselves together with BGP.', 'purple'],
        ['📖', '13 root names', 'of DNS, answered by 1,800+ copies of root servers around the world (thanks, anycast!).', 'yellow'],
        ['🛰️', 'thousands', 'of low-orbit satellites now beam Internet to ships, planes and remote villages.', 'orange'],
        ['⚡', '200 km / ms', 'how fast light moves in fibre. Physics sets the speed limit for every ping.', 'mint']
      ]))}

      ${H.section('🧾', 'Your cheat sheet', 'Everything in one place. Screenshot it! 📸', `<div class="cheat">
        ${[
          ['pink', '🌐 What’s a network?', 'Devices + links + rules (protocols). The Internet = networks of networks.'],
          ['orange', '🔧 The hardware', 'NIC → cable/Wi-Fi → switch (MAC, inside LAN) → router (IP, between networks) → modem → ISP.'],
          ['yellow', '🏷️ Addresses', 'MAC = who (hardware). IP = where (network). Port = which app. 192.168.x.x = private.'],
          ['teal', '🎂 Layers', 'App · Presentation · Session · Transport · Network · Data link · Physical. Each wraps the one above.'],
          ['blue', '🚚 TCP vs UDP', 'TCP: handshake, numbers, ACKs, re-sends, reliable. UDP: fast, no promises — games, calls, QUIC.'],
          ['mint', '📖 DHCP & DNS', 'DHCP gives you an IP (DORA). DNS turns names into IPs (resolver → root → TLD → authoritative).'],
          ['pink', '🏨 NAT', 'Router rewrites private IP:port → its public IP:new port and remembers it in a table.'],
          ['orange', '🗺️ Routing & BGP', 'Routers forward hop by hop. BGP lets networks announce which IPs they can reach.'],
          ['purple', '🌍 Loading a page', 'DNS → TCP → TLS → HTTP request → server/DB → response → render. CDN caches help.'],
          ['red', '🦁 Protocols', 'HTTP/1.1 → HTTP/2 (streams) → HTTP/3 (QUIC/UDP). WebSocket, SSE, gRPC, MQTT, WebRTC.'],
          ['purple', '🛡️ Security', 'Encrypt (TLS), verify (certificates, MFA), filter (firewall), hide (VPN), absorb (DDoS shield), zero trust.'],
          ['lime', '🎮 Games', 'Server is the referee; tick rate; prediction; interpolation; lag compensation; UDP; rollback.'],
          ['blue', '🏗️ Scale', 'Load balancer + stateless servers, health checks, autoscaling, cache, replicas, CDN, private subnets.'],
          ['yellow', '🔍 Debug', 'ipconfig → ping gateway → ping 1.1.1.1 → nslookup → curl. Bottom-up. It’s always DNS. 😉'],
          ['teal', '🏡 Everyday', 'Router in the middle, mesh for big homes, guest Wi-Fi for visitors. Email = SMTP + MX + IMAP. Video = chunks + buffer + ABR.'],
          ['lime', '🧩 P2P & privacy', 'Swarms share pieces checked by hashes. HTTPS hides content, DoH hides lookups, VPN/Tor hide where you go.'],
          ['sky', '🧑‍💻 Web apps & cloud', 'Cookies/tokens, CORS, reverse proxy, API gateway (429). Containers → pods → Service → Ingress → mesh.'],
          ['mint', '🏢 Office & monitoring', 'VLANs, STP, LACP, PoE, 802.1X, SD-WAN. Watch metrics, logs, flows and probes; set SLOs; write postmortems.'],
          ['orange', '🔭 Big picture', 'No single owner: IANA → RIRs, ICANN → DNS root, IETF → RFCs, IXPs for peering. Next: DTN, QKD, Li-Fi, 6G.']
        ].map(([c, t, d]) => `<div style="--c:var(--${c})"><b>${t}</b><br>${d}</div>`).join('')}
      </div>`)}

      ${H.section('📚', 'Glossary', 'Search any word you’ve met on this journey.', `
        <div class="widget"><input type="text" id="glQ" placeholder="🔎 type a word, e.g. NAT, TTL, QUIC…" aria-label="search glossary">
        <div class="glossary-list" id="glList"></div></div>`)}

      ${H.section('🎓', 'Your certificate', 'Finish the final quiz below, then claim it!', `
        <div class="widget">
          <div class="row"><input type="text" id="certIn" maxlength="40" placeholder="Your name" aria-label="your name" style="max-width:320px"><button class="btn sm" type="button" id="certPrint">🖨️ Print / save</button></div>
        </div>
        <div class="cert" id="cert">
          <div style="font-size:44px">🏆</div>
          <h2>Certificate of Networking Awesomeness</h2>
          <p>This proudly certifies that</p>
          <div class="cname" id="certName">Future Network Wizard</div>
          <p style="margin-top:14px">has explored <b id="certCount">0</b> of <b id="certTotal">0</b> chapters of the Network Sketchbook, and now knows how packets travel from a keyboard to the other side of the planet. 🌍📦</p>
          <p style="font-size:16px" id="certDate"></p>
          <div class="stamp">CERTIFIED<br>PACKET<br>PRO ✔</div>
        </div>`)}

      ${H.section('🚀', 'Where to go next', 'Keep exploring — real engineers never stop learning.', H.cards([
        ['🦈', 'Capture your own packets', 'Install <b>Wireshark</b>, start a capture and open a website. Find the DNS query, the TCP handshake and the TLS hello!', 'purple'],
        ['🧪', 'Build a pretend network', '<b>Cisco Packet Tracer</b> or <b>GNS3</b> let you wire up routers and switches for free.', 'orange'],
        ['📘', 'Read deeper', '“<b>Computer Networking: A Top-Down Approach</b>” (Kurose & Ross) and “<b>High Performance Browser Networking</b>” (free online, Ilya Grigorik).', 'blue'],
        ['🖍️', 'Comics & zines', 'Julia Evans’ zines explain DNS and networking with drawings — just like this sketchbook.', 'pink'],
        ['💻', 'Write networking code', 'Make a tiny chat with WebSockets, or read “<b>Beej’s Guide to Network Programming</b>”.', 'mint'],
        ['☁️', 'Learning centres', 'The Cloudflare Learning Center and MDN Web Docs explain hundreds of topics in plain words.', 'sky']
      ]))}

      ${H.fact('In 1969 the very first message on the ARPANET (the Internet’s grandparent) was supposed to be “LOGIN”. The system crashed after “<b>LO</b>”… so the first word ever sent was “lo” — as in “lo and behold!” 👀')}
    `,

    init(root) {
      const $ = id => root.querySelector('#' + id);
      const list = $('glList');
      const draw = q => {
        q = (q || '').toLowerCase().trim();
        const hits = GLOSS.filter(([t, d]) => !q || t.toLowerCase().includes(q) || d.toLowerCase().includes(q));
        list.innerHTML = hits.length ? hits.map(([t, d]) => `<div><b>${t}</b>${d}</div>`).join('') : '<div>🤷 Not found — try a shorter word.</div>';
      };
      $('glQ').addEventListener('input', e => draw(e.target.value)); draw('');
      const p = NET.progress || {};
      $('certCount').textContent = NET.chapters.filter(c => p[c.id] && p[c.id].visited).length;
      $('certTotal').textContent = NET.chapters.length;
      $('certDate').textContent = '📅 ' + new Date().toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' });
      let saved = ''; try { saved = localStorage.getItem('ns-name') || ''; } catch (e) {}
      const setName = v => { $('certName').textContent = v.trim() || 'Future Network Wizard'; };
      $('certIn').value = saved; setName(saved);
      $('certIn').addEventListener('input', e => { setName(e.target.value); try { localStorage.setItem('ns-name', e.target.value); } catch (er) {} });
      $('certPrint').addEventListener('click', () => { document.body.classList.add('print-cert'); window.print(); setTimeout(() => document.body.classList.remove('print-cert'), 500); });
    },

    scene: {
      ground: [16, 10], cam: [0, 5.4, 11.6], look: [0, 3.1, 0], dur: 16,
      build(st) {
        const W = { spin: 0.12 };
        // desk-globe stand
        st.add(K.at(K.cyl(1.4, 1.6, 0.25, C.brown), 0, 0.13, 0));
        st.add(K.at(K.cyl(0.12, 0.12, GY - R + 0.3, C.steel, { seg: 10 }), 0, (GY - R + 0.3) / 2 + 0.2, 0));
        const arm = K.torus(R + 0.22, 0.06, C.yellow, { arc: Math.PI * 1.1 });
        arm.position.set(0, GY, 0); arm.rotation.z = -Math.PI * 0.55; arm.rotation.y = Math.PI / 2; st.add(arm);
        // globe
        const tilt = new T.Group(); tilt.position.set(0, GY, 0); tilt.rotation.z = 0.35; st.add(tilt);
        const globe = (W.globe = new T.Group()); tilt.add(globe);
        const mat = K.real ? new T.MeshStandardMaterial({ map: globeTexture(), roughness: 0.72, metalness: 0 }) : new T.MeshToonMaterial({ map: globeTexture() });
        const sph = new T.Mesh(new T.SphereGeometry(R, 64, 40), mat); globe.add(sph);
        K.hull(sph, 1.015);
        globe.rotation.y = -1.2;
        // cities
        W.cities = {};
        Object.entries(CITY).forEach(([k, [name, lat, lon]]) => {
          const d = new T.Mesh(K.geo('cityDot', () => new T.SphereGeometry(0.06, 10, 8)), K.mat(C.yellow, { basic: true }));
          d.position.copy(ll(lat, lon, 0.01)); globe.add(d);
          const l = K.label(name, { size: 0.24, color: C.ink, depthTest: true }); l.position.copy(ll(lat, lon, 0.12)); l.visible = false; globe.add(l);
          W.cities[k] = { dot: d, label: l };
        });
        // cables
        W.cables = CABLES.map(c => {
          const curve = new T.CatmullRomCurve3(arcPts(cablePath(c)));
          const m = new T.Mesh(new T.TubeGeometry(curve, 80, 0.018, 6, false), K.mat(C.pink, { basic: true }));
          m.userData.curve = curve; globe.add(m); return m;
        });
        // data centres
        W.dcs = new T.Group(); globe.add(W.dcs); W.dcs.visible = false;
        DCS.forEach(k => {
          const [, lat, lon] = CITY[k];
          const pin = new T.Group();
          pin.add(K.at(K.cyl(0.02, 0.02, 0.3, C.dark, { seg: 6, ink: false }), 0, 0.15, 0));
          pin.add(K.at(K.box(0.16, 0.16, 0.16, C.purple), 0, 0.36, 0));
          pin.position.copy(ll(lat, lon, 0));
          pin.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), pin.position.clone().normalize());
          W.dcs.add(pin);
        });
        // LEO satellites
        W.sats = new T.Group(); W.sats.position.set(0, GY, 0); st.add(W.sats); W.sats.visible = false;
        for (let p = 0; p < 3; p++) {
          const plane = new T.Group(); plane.rotation.set(0.9 + p * 0.25, p * 2.1, 0.2); W.sats.add(plane);
          for (let i = 0; i < 8; i++) {
            const s = K.satellite({ scale: 0.32 });
            const a = (i / 8) * Math.PI * 2;
            s.position.set(Math.cos(a) * R * 1.32, 0, Math.sin(a) * R * 1.32);
            plane.add(s);
          }
          plane.userData.tick = (t, dt) => (plane.children.forEach((s, i) => { const a = (i / 8) * Math.PI * 2 + t * (0.25 + p * 0.05); s.position.set(Math.cos(a) * R * 1.32, 0, Math.sin(a) * R * 1.32); }));
        }
        st.add(W.sats);
        W.station = st.add(K.dish({ at: [-4.6, 0, 1.6], label: '📡 ground station' })); W.station.visible = false;
        W.home = st.add(K.house({ at: [4.6, 0, 1.6], label: '🏡 remote cabin', color: C.cream })); W.home.visible = false;
        return W;
      },
      tick(t, dt, W) { if (W.globe) W.globe.rotation.y += dt * W.spin; },
      steps: [
        {
          chip: '🌍 Planet Internet', title: 'One planet, one giant network 🌍', dur: 12,
          text: 'Every yellow dot is a big city full of networks. The <b>pink lines</b> are the real heroes: <b>undersea fibre cables</b> joining the continents. Your messages to friends abroad almost always travel <b>under the ocean</b> 🌊 — not through space!',
          async run(s, W) {
            Object.values(W.cities).forEach(c => s.show(c.label, true));
            s.set(W, 'spin', 0.12);
            s.log('🌍 drag to spin the globe yourself');
          }
        },
        {
          chip: '🌊 Undersea cables', title: 'Cables on the ocean floor 🌊', dur: 14,
          text: 'An undersea cable is about as thick as a <b>garden hose</b> 🪱, with a few hair-thin glass fibres inside, protected by steel and plastic. Light pulses carry <b>hundreds of terabits per second</b>. Repeaters every ~70 km boost the light. Sharks have been known to nibble them! 🦈',
          async run(s, W) {
            s.set(W, 'spin', 0.08);
            const pulses = W.cables.map((c, i) => {
              const m = new T.Mesh(K.geo('pulse', () => new T.SphereGeometry(0.05, 8, 6)), K.mat(C.white, { basic: true }));
              s.add(m); W.globe.add(m);
              return { m, c: c.userData.curve, o: i * 0.13, sp: 0.18 + (i % 4) * 0.04 };
            });
            s.frame(t => pulses.forEach(p => p.c.getPointAt((t * p.sp + p.o) % 1, p.m.position)));
            await s.sleep(1);
            s.log('💡 each white dot = light pulses racing through the fibre');
            await s.sleep(3);
            s.log('🧵 ~600 cables · ~1.4 million km · >95% of intercontinental traffic', '#ff9fb8');
          }
        },
        {
          chip: '📦 World trip', title: 'A packet’s trip around the world 📦', dur: 22,
          text: 'A video call from <b>São Paulo</b> 🇧🇷 to <b>Tokyo</b> 🇯🇵. The packet hops across cables and through dozens of routers: Brazil → Portugal → France → India → Singapore → Japan. That’s about <b>25,000 km</b> — even at the speed of light it takes over <b>120 ms</b>!',
          async run(s, W) {
            s.set(W, 'spin', 0);
            const hops = [['sp', 'fort'], ['fort', 'lis'], ['lis', 'mrs'], ['mrs', 'mum'], ['mum', 'sin'], ['sin', 'tok']];
            const findCable = (a, b) => CABLES.find(c => (c[0] === a && c[2] === b) || (c[0] === b && c[2] === a));
            const startRot = W.globe.rotation.y;
            await s.loop(async () => {
              Object.values(W.cities).forEach(c => (c.label.visible = false));
              const p = s.packet({ color: C.yellow, size: 0.22 });
              W.globe.add(p);
              const tag = s.label('0 ms', [0, 0, 0], { size: 0.3, color: C.orange });
              W.globe.add(tag);
              let km = 0;
              W.cities.sp.label.visible = true;
              s.log('🇧🇷 São Paulo: packet leaves (0 ms)');
              for (const [a, b] of hops) {
                if (!s.alive) return;
                const c = findCable(a, b);
                const list = c[0] === a ? cablePath(c) : cablePath(c).slice().reverse();
                const curve = new T.CatmullRomCurve3(arcPts(list, 0.05));
                const seg = kmOf(list);
                // turn the globe so the packet stays on the front
                const target = Math.PI / 2 - (CITY[b][2] + 180) * deg;
                const from = W.globe.rotation.y;
                let to = target; while (to - from > Math.PI) to -= Math.PI * 2; while (from - to > Math.PI) to += Math.PI * 2;
                const k0 = km;
                await s.tween(Math.max(1.2, seg / 3000), q => {
                  curve.getPointAt(q, p.position);
                  tag.position.copy(p.position).multiplyScalar(1.12);
                  W.globe.rotation.y = from + (to - from) * q;
                  const kk = k0 + seg * q;
                  tag.userData.set(`${Math.round(kk / 200)} ms`);
                });
                km += seg;
                W.cities[b].label.visible = true; s.pop(W.cities[b].dot);
                s.log(`📍 ${CITY[b][0]} · ${Math.round(km).toLocaleString()} km · ${Math.round(km / 200)} ms`);
              }
              s.log('🎉 arrived in Tokyo! (real life adds router time: ~250–300 ms round trip)', '#2fd6a0');
              await s.sleep(3);
              s.remove(p); s.remove(tag);
            }, 0.5);
            s.undoLater(() => { W.globe.rotation.y = startRot; });
          }
        },
        {
          chip: '🛰️ Satellites', title: 'Internet from space 🛰️', cam: [0, 6, 12], look: [0, 3.2, 0], dur: 14,
          text: 'Old satellites sat 36,000 km up — a ping took <b>600 ms</b> 🐢. New <b>low-orbit</b> swarms fly only ~550 km up and zoom around the Earth every ~95 minutes, so pings are ~30–50 ms. They reach places cables can’t: ships, planes, mountains and remote cabins 🏔️.',
          async run(s, W) {
            s.show(W.sats, true); s.show(W.station, true); s.show(W.home, true);
            s.set(W, 'spin', 0.05);
            await s.loop(async () => {
              const top = [0, GY + R * 1.25, 1.4];
              const p = s.packet({ color: C.orange, label: '📦', size: 0.24 }, [4.6, 1.5, 1.6]);
              s.log('🏡 cabin → 🛰️ satellite overhead');
              await s.hop(p, [[4.6, 1.5, 1.6], [2.2, GY + R * 1.1, 1.8], top], { speed: 5 });
              s.log('🛰️ → 🛰️ laser link between satellites');
              await s.hop(p, [top, [-2.2, GY + R * 1.1, 1.8]], { speed: 5 });
              s.log('🛰️ → 📡 ground station → the Internet', '#2fd6a0');
              await s.hop(p, [[-2.2, GY + R * 1.1, 1.8], [-4.6, 1.6, 1.6]], { speed: 5 });
              s.remove(p);
              await s.sleep(1);
            }, 0.4);
          }
        },
        {
          chip: '🏢 Data centres', title: 'Data centres everywhere 🏢', dur: 13,
          text: 'The purple pins are <b>data centres</b> — huge warehouses with tens of thousands of servers, cooling, and backup power. Clouds and CDNs put them in many regions, and <b>anycast</b> sends you to the <b>nearest</b> one so everything feels fast. 🏃',
          async run(s, W) {
            s.show(W.dcs, true);
            s.set(W, 'spin', 0.1);
            W.dcs.children.forEach((p, i) => s.pop(p, 0.4 + i * 0.15));
            Object.entries(W.cities).forEach(([k, c]) => s.show(c.label, DCS.includes(k)));
            s.log('🏢 cloud regions + CDN edges in every continent');
          }
        },
        {
          chip: '🎉 You did it!', title: 'You understand the Internet! 🎉', dur: 12,
          text: 'From a single cable between two computers… to switches, routers, IP addresses, layers, TCP, DNS, NAT, BGP, protocols, security, games, giant cloud systems and cables under the sea. <b>You now know how it all fits together.</b> Go build something amazing! 🚀',
          async run(s, W) {
            s.show(W.dcs, true); s.show(W.sats, true);
            s.set(W, 'spin', 0.25);
            Object.values(W.cities).forEach(c => s.show(c.label, false));
            const pulses = W.cables.map((c, i) => {
              const m = new T.Mesh(K.geo('pulse', () => new T.SphereGeometry(0.05, 8, 6)), K.mat(C.yellow, { basic: true }));
              s.add(m); W.globe.add(m);
              return { m, c: c.userData.curve, o: i * 0.17 };
            });
            s.frame(t => pulses.forEach(p => p.c.getPointAt((t * 0.3 + p.o) % 1, p.m.position)));
            if (NET.confetti) NET.confetti(50);
            s.log('🎓 Network Sketchbook complete!', '#2fd6a0');
          }
        }
      ]
    },

    quiz: [
      { q: 'How does most data travel between continents?', o: ['Satellites', 'Undersea fibre-optic cables', 'Radio towers', 'Pigeons'], a: 1, why: 'Over 95% of intercontinental traffic rides undersea cables.' },
      { q: 'Your laptop wants google.com. What happens FIRST?', o: ['TLS handshake', 'DNS lookup to find the IP', 'HTTP response', 'BGP update'], a: 1, why: 'You need the IP address before you can connect.' },
      { q: 'Which device connects your home network to the Internet and does NAT?', o: ['Switch', 'Router', 'Printer', 'Hub'], a: 1, why: 'The router sits between your LAN and the ISP and translates addresses.' },
      { q: 'Which pair is correct?', o: ['TCP = fast, no promises', 'UDP = reliable, ordered', 'TCP = reliable; UDP = fast', 'Both are the same'], a: 2, why: 'TCP guarantees delivery; UDP trades that for speed.' },
      { q: 'What does BGP do?', o: ['Encrypts web pages', 'Lets networks announce which addresses they can reach', 'Gives out IP addresses', 'Plays video'], a: 1, why: 'BGP is the Internet’s map-sharing system between autonomous systems.' },
      { q: 'Which protocol is best for a live video call between two browsers?', o: ['SMTP', 'WebRTC', 'FTP', 'DHCP'], a: 1, why: 'WebRTC does peer-to-peer real-time media.' },
      { q: 'What should sit in a public subnet in a well-designed cloud network?', o: ['The database', 'The load balancer', 'Backups', 'Passwords'], a: 1, why: 'Only the entry point faces the Internet; data stays private.' },
      { q: 'Sites load by IP but not by name. What do you check?', o: ['DNS', 'Monitor cable', 'Mouse', 'Game tick rate'], a: 0, why: 'Name → IP translation is DNS’s job. (It’s always DNS!)' }
    ]
  });
})();
