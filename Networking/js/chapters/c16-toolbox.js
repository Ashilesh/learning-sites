(function () {
  'use strict';
  const NET = window.NET, K = NET.K, C = K.C || {};
  const T = window.THREE;

  // the route from your laptop to the server
  const NODES = [
    { n: 'your laptop', ip: '192.168.1.23', p: [-8, 0.9, 1] },
    { n: 'home-router', ip: '192.168.1.1', p: [-5.2, 0.8, 1] },
    { n: 'isp-router.city', ip: '198.51.100.1', p: [-2, 0.8, -0.6] },
    { n: 'core1.backbone', ip: '198.51.100.9', p: [1.2, 0.8, 0.8] },
    { n: 'core2.backbone', ip: '192.0.2.77', p: [4.2, 0.8, -0.6] },
    { n: 'example.com', ip: '203.0.113.80', p: [7.6, 1.0, 0.4] }
  ];
  const MS = [0, 2, 9, 15, 21, 24];
  const P = i => NODES[i].p;
  const route = (a, b) => { const r = []; if (a <= b) for (let i = a; i <= b; i++) r.push(P(i)); else for (let i = a; i >= b; i--) r.push(P(i)); return r; };
  const jit = v => Math.max(1, Math.round(v + (Math.random() - 0.5) * 4));

  // ---- the fake terminal ----
  const HOSTS = {
    'example.com': { ip: '203.0.113.80', ms: 24, hops: 6 },
    'google.com': { ip: '142.250.180.14', ms: 12, hops: 8 },
    'wikipedia.org': { ip: '185.15.59.224', ms: 31, hops: 9 },
    'cats.example': { ip: '198.51.100.42', ms: 140, hops: 13 },
    'localhost': { ip: '127.0.0.1', ms: 0.04, hops: 1 },
    '1.1.1.1': { ip: '1.1.1.1', ms: 9, hops: 6, name: 'one.one.one.one' },
    '8.8.8.8': { ip: '8.8.8.8', ms: 11, hops: 7, name: 'dns.google' }
  };
  const HELP = `<span class="x">Try these (all simulated, safe to play):</span>
  <span class="c">ping</span> example.com        is it alive? how fast?
  <span class="c">traceroute</span> google.com  which routers are on the way?
  <span class="c">nslookup</span> wikipedia.org  what is its IP address? (also: dig)
  <span class="c">curl -I</span> example.com     ask a web server for headers
  <span class="c">ipconfig</span>                  my own IP, gateway, DNS (also: ip addr)
  <span class="c">netstat</span>                   my open connections (also: ss)
  <span class="c">clear</span>                     wipe the screen
<span class="x">Hosts: example.com google.com wikipedia.org cats.example localhost 1.1.1.1 8.8.8.8</span>`;

  function runCmd(line, out) {
    const [cmd0, ...args] = line.trim().split(/\s+/);
    const cmd = (cmd0 || '').toLowerCase();
    const host = (args.filter(a => !a.startsWith('-'))[0] || '').toLowerCase();
    const H = HOSTS[host];
    const lines = [];
    const add = (t, d = 0) => lines.push([t, d]);
    const unknown = () => add(`<span class="e">${cmd}: cannot resolve ${host || '(nothing)'}: unknown host 🤔 — check the spelling, or it's DNS!</span>`);
    switch (cmd) {
      case '': return [];
      case 'help': case '?': add(HELP); break;
      case 'clear': case 'cls': return 'clear';
      case 'ping': {
        if (!H) { unknown(); break; }
        add(`PING ${host} (<span class="n">${H.ip}</span>): 56 data bytes`);
        let sum = 0, mn = 1e9, mx = 0;
        for (let i = 0; i < 4; i++) {
          const t = H.ms < 1 ? +(H.ms + Math.random() * 0.02).toFixed(3) : jit(H.ms);
          sum += t; mn = Math.min(mn, t); mx = Math.max(mx, t);
          add(`64 bytes from <span class="n">${H.ip}</span>: icmp_seq=${i} ttl=${64 - H.hops + 1} time=<span class="c">${t} ms</span>`, 650);
        }
        add(`--- ${host} ping statistics ---\n4 packets transmitted, 4 received, <span class="c">0% packet loss</span>\nround-trip min/avg/max = ${mn}/${(sum / 4).toFixed(1)}/${mx} ms`, 300);
        add('<span class="x">💡 time = round trip. ttl shows how many routers it passed.</span>');
        break;
      }
      case 'traceroute': case 'tracert': case 'tracepath': {
        if (!H) { unknown(); break; }
        add(`traceroute to ${host} (<span class="n">${H.ip}</span>), 30 hops max`);
        const names = ['home-router (192.168.1.1)', 'isp-router.city (198.51.100.1)', 'core1.backbone (198.51.100.9)', 'core2.backbone (192.0.2.77)', 'ix-exchange.net (203.0.113.1)', 'edge-a.cdn (203.0.113.9)', 'edge-b.cdn (203.0.113.17)', 'dc-gw.example (203.0.113.33)', 'rack-sw.example (203.0.113.65)', 'ocean-cable.net (198.51.100.200)', 'far-isp.net (198.51.100.210)', 'far-core.net (198.51.100.220)'];
        for (let i = 1; i <= H.hops; i++) {
          const last = i === H.hops;
          const base = H.ms * (i / H.hops);
          const nm = last ? `${host} (${H.ip})` : names[(i - 1) % names.length];
          const star = !last && i === 3 && H.hops > 6 ? '  * * *  <span class="x">(this router ignores traceroute — that’s normal)</span>' : null;
          add(`${String(i).padStart(2)}  ${star || `${nm}  <span class="c">${jit(base).toFixed(0)} ms  ${jit(base).toFixed(0)} ms  ${jit(base).toFixed(0)} ms</span>`}`, 380);
        }
        add('<span class="x">💡 each line = one router. A jump in ms often means a long cable (like under an ocean 🌊).</span>');
        break;
      }
      case 'nslookup': case 'dig': case 'host': {
        if (!H) { add(`** server can't find ${host || '(nothing)'}: NXDOMAIN <span class="x">(this name doesn't exist)</span>`); break; }
        if (cmd === 'dig') {
          add(`; <<>> DiG <<>> ${host}\n;; QUESTION SECTION:\n;${host}.            IN  A\n\n;; ANSWER SECTION:\n${host}.     3600  IN  A   <span class="n">${H.ip}</span>\n\n;; Query time: ${jit(18)} msec\n;; SERVER: 192.168.1.1#53`, 400);
        } else add(`Server:   192.168.1.1\nAddress:  192.168.1.1#53\n\nNon-authoritative answer:\nName:    ${host}\nAddress: <span class="n">${H.ip}</span>`, 400);
        add('<span class="x">💡 “non-authoritative” = the answer came from a cache, not the domain’s own DNS server.</span>');
        break;
      }
      case 'curl': {
        if (!H || host === 'localhost' || /^\d/.test(host)) { add(`<span class="e">curl: (7) Failed to connect to ${host || '?'} port 443: Connection refused</span>`); break; }
        add(`HTTP/2 <span class="c">200</span>\ncontent-type: text/html; charset=UTF-8\ncache-control: max-age=3600\nserver: sketch-server/1.0\nstrict-transport-security: max-age=31536000\nalt-svc: h3=":443"\ncontent-length: 1256`, 500);
        add('<span class="x">💡 200 = OK. alt-svc h3 says “I also speak HTTP/3”. -I asks for headers only.</span>');
        break;
      }
      case 'ipconfig': case 'ifconfig': case 'ip': {
        add(`Wi-Fi adapter:\n   MAC address . . . : 3c:22:fb:9a:10:7e\n   IPv4 Address. . . : <span class="n">192.168.1.23</span>\n   Subnet Mask . . . : 255.255.255.0  (/24)\n   Default Gateway . : <span class="n">192.168.1.1</span>\n   DNS Servers . . . : 192.168.1.1\n   IPv6 Address. . . : 2001:db8:42::23`, 300);
        add('<span class="x">💡 an address starting 169.254 means DHCP failed — no address from the router!</span>');
        break;
      }
      case 'netstat': case 'ss': {
        add(`Proto  Local Address        Foreign Address        State\ntcp    192.168.1.23:52144   203.0.113.80:443       <span class="c">ESTABLISHED</span>\ntcp    192.168.1.23:52150   142.250.180.14:443     <span class="c">ESTABLISHED</span>\nudp    192.168.1.23:61001   142.250.180.14:443     <span class="x">(QUIC)</span>\ntcp    127.0.0.1:5432       0.0.0.0:*              <span class="n">LISTEN</span>\ntcp    192.168.1.23:52101   185.15.59.224:443      TIME_WAIT`, 300);
        add('<span class="x">💡 LISTEN = waiting for visitors. ESTABLISHED = an open conversation.</span>');
        break;
      }
      case 'whoami': add('a future network wizard 🧙'); break;
      case 'sudo': add('<span class="e">nice try 😄</span>'); break;
      default: add(`<span class="e">${cmd}: command not found.</span> Type <span class="c">help</span>.`);
    }
    return lines;
  }

  NET.chapter({
    id: 'toolbox', title: 'The Network Detective', short: 'Detective Tools', emoji: '🔍', color: 'yellow', level: 'Wizard', mins: 14,
    blurb: 'Fix the Internet like a pro: ipconfig, ping, traceroute, packet loss, dig, curl and Wireshark — plus a step-by-step troubleshooting map and a terminal to play in.',
    eli5: 'When the Internet “doesn’t work”, real engineers don’t panic — they become <b>detectives</b> 🕵️. They test one piece at a time, from the closest (your cable) to the farthest (the website), until they find the broken link in the chain ⛓️.',

    body: H => `
      ${H.scene('The detective’s tools in action', 'Each step is a real command. Watch what it sends, and what comes back.')}

      ${H.section('🗺️', 'The troubleshooting map', 'Start close, then move outward. Stop at the first ❌.', H.sketch('map', '0 0 660 320', 'Work from the bottom layers up: cable → address → router → Internet → DNS → app.'))}

      ${H.section('💻', 'Try it: your own (pretend) terminal', 'Tap a command or type one. Nothing here touches your real network.', `
        <div class="term">
          <div class="term-bar"><i style="background:#ff5d8f"></i><i style="background:#ffd23f"></i><i style="background:#2fd6a0"></i>&nbsp; detective@sketchbook: ~</div>
          <div class="term-out" id="tOut" aria-live="polite"></div>
          <div class="term-in"><span>$</span><input id="tIn" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="type help and press Enter" aria-label="terminal command"></div>
          <div class="term-cmds" id="tCmds">${['help', 'ping example.com', 'traceroute google.com', 'traceroute cats.example', 'nslookup wikipedia.org', 'dig google.com', 'curl -I example.com', 'ipconfig', 'netstat', 'ping nosuchsite.example', 'clear'].map(c => `<button type="button" data-c="${c}">${c}</button>`).join('')}</div>
        </div>`)}

      ${H.section('🧰', 'The toolbox', '', H.cards([
        ['🪪', 'ipconfig / ip addr', 'Who am I? Shows your IP, gateway and DNS. Windows: <code>ipconfig</code>, Mac/Linux: <code>ifconfig</code> or <code>ip addr</code>.', 'yellow'],
        ['🏓', 'ping', 'Is it alive and how fast? Sends ICMP echo requests and times the replies.', 'mint'],
        ['🗺️', 'traceroute / tracert', 'Lists every router on the way, using the TTL trick.', 'orange'],
        ['📉', 'mtr / pathping', 'ping + traceroute forever: shows loss and delay at each hop.', 'red'],
        ['📖', 'nslookup / dig', 'Ask DNS questions: what IP does this name have?', 'sky'],
        ['🌐', 'curl', 'Talk HTTP from the command line. <code>curl -I</code> shows headers only.', 'blue'],
        ['🔌', 'netstat / ss', 'Which connections and listening ports are open on this machine?', 'teal'],
        ['🦈', 'Wireshark / tcpdump', 'Capture and inspect every packet. The microscope of networking.', 'purple'],
        ['🚀', 'speed tests / iperf', 'Measure bandwidth: how many Mbit/s can really flow.', 'lime'],
        ['🗺️', 'nmap', 'Scan which ports a machine has open. Only use it on networks you own or are allowed to test!', 'pink']
      ]))}

      ${H.section('🩺', 'Symptoms & cures', '', H.table(['Symptom', 'Likely cause', 'Try this'], [
        ['IP starts with <code>169.254</code>', 'DHCP failed: no address from the router', 'reconnect / restart router; check cable or Wi-Fi password'],
        ['Can ping <code>1.1.1.1</code> but sites won’t load', '<b>DNS</b> is broken', 'try another DNS (1.1.1.1 / 8.8.8.8); flush DNS cache'],
        ['Can’t ping your gateway', 'Wi-Fi/cable/router problem', 'move closer, swap cable, restart the router'],
        ['Fast speed test but games lag', 'jitter / bufferbloat / Wi-Fi interference', 'use Ethernet; enable SQM/QoS on the router'],
        ['One website down, others fine', 'that site (or its route) has a problem', 'check a status page or try from your phone on mobile data'],
        ['Slow only in the evening', 'everyone’s online: congestion', 'it’s the neighbourhood rush hour — try wired, 5 GHz, or another time'],
        ['Works on Wi-Fi, not on VPN', 'VPN DNS/route/MTU problem', 'reconnect VPN; ask IT; check split tunnelling']
      ], 'yellow'))}

      ${H.tips('Detective rules', [
        '<b>Bottom-up</b>: physical → IP address → gateway → Internet → DNS → application.',
        '<b>Change one thing at a time</b>, and write down what you tried.',
        '<b>Compare</b>: does it work on another device? Another network? Then you know which half is broken.',
        '<b>Read the error message</b> — “timed out”, “refused” and “not found” mean different things!',
        '“<b>It’s always DNS</b>” — the most famous joke in networking… because it’s so often true. 😅'
      ])}

      ${H.nerd('how the tools really work', `
        <ul>
          <li><b>ping</b> uses ICMP Echo Request (type 8) and Echo Reply (type 0). Some servers block ICMP, so “no ping” doesn’t always mean “down”.</li>
          <li><b>traceroute</b> sends packets with TTL = 1, 2, 3…; each router that drops a packet with TTL 0 sends back ICMP “Time Exceeded” (type 11), revealing itself. Linux/Mac use UDP probes by default, Windows uses ICMP.</li>
          <li>Loss shown at a <i>middle</i> hop but not at the end is usually fine: routers give low priority to answering probes.</li>
          <li><b>MTU</b> problems (packets too big for a tunnel) cause weird “some sites hang” bugs. Path MTU discovery relies on ICMP — another reason not to block all ICMP.</li>
          <li><b>Bufferbloat</b>: routers with huge queues add hundreds of ms when the line is full. Smart queue management (fq_codel, CAKE) fixes it.</li>
          <li>Wireshark filters: <code>dns</code>, <code>tcp.port == 443</code>, <code>ip.addr == 192.168.1.23</code>, <code>tcp.flags.syn == 1</code>.</li>
        </ul>`)}

      ${H.fact('The Wireshark project started in 1998 under the name <b>Ethereal</b>. It is free, and millions of engineers use it to see packets with their own eyes. 🦈')}
    `,

    sketches: {
      map(d) {
        const steps = [['🔌', 'Cable / Wi-Fi\nconnected?', 'pink'], ['🪪', 'Got an IP?\n(ipconfig)', 'orange'], ['🏠', 'ping the\nrouter', 'yellow'], ['🌍', 'ping\n1.1.1.1', 'mint'], ['📖', 'DNS works?\n(nslookup)', 'sky'], ['🌐', 'site answers?\n(curl)', 'purple']];
        steps.forEach(([e, t, c], i) => {
          const x = 60 + i * 108, y = 250 - i * 38;
          d.rect(x - 48, y - 46, 96, 92, { fill: c, style: 'hachure', gap: 7 });
          d.emoji(x, y - 20, e, 28);
          d.text(x, y + 22, t, { size: 13.5, bold: true });
          if (i < steps.length - 1) d.arrow(x + 50, y - 10, x + 58, y - 30, { color: 'mint' });
          d.text(x, y + 64 - (i === 0 ? 0 : 0), '❌ → fix here', { size: 12, color: 'red' });
        });
        d.emoji(600, 40, '🕵️', 40);
        d.text(470, 40, 'start at the bottom ↙', { size: 16, color: 'purple' });
      }
    },

    init(root) {
      const out = root.querySelector('#tOut'), inp = root.querySelector('#tIn');
      let busy = 0, hist = [], hi = 0;
      const print = (html, cls) => { const d = document.createElement('div'); if (cls) d.className = cls; d.innerHTML = html; out.appendChild(d); out.scrollTop = out.scrollHeight; };
      const exec = line => {
        print(`<span style="color:#2fd6a0">$</span> ${line.replace(/</g, '&lt;')}`);
        if (line.trim()) { hist.push(line); hi = hist.length; }
        const res = runCmd(line, out);
        if (res === 'clear') { out.innerHTML = ''; return; }
        const my = ++busy;
        let t = 0;
        res.forEach(([html, d]) => { t += d; setTimeout(() => { if (my === busy || d === 0) print(html); }, t); });
      };
      print('🕵️ Welcome, detective! Type <span class="c">help</span> or tap a command below.', 'x');
      inp.addEventListener('keydown', e => {
        if (e.key === 'Enter') { exec(inp.value); inp.value = ''; }
        if (e.key === 'ArrowUp' && hist.length) { hi = Math.max(0, hi - 1); inp.value = hist[hi]; e.preventDefault(); }
        if (e.key === 'ArrowDown' && hist.length) { hi = Math.min(hist.length, hi + 1); inp.value = hist[hi] || ''; e.preventDefault(); }
      });
      root.querySelector('#tCmds').addEventListener('click', e => { const b = e.target.closest('button'); if (b) exec(b.dataset.c); });
    },

    scene: {
      ground: [20, 12], cam: [0, 8.5, 12.5], look: [0, 0.8, 0], dur: 15,
      build(st) {
        const W = {};
        W.me = st.add(K.laptop({ at: [-8, 0, 1], label: '💻 you', screen: '🕵️', ry: 0.5 }));
        W.hr = st.add(K.router({ at: [-5.2, 0, 1], label: '🏠 home router' }));
        W.isp = st.add(K.router({ at: [-2, 0, -0.6], label: '🏢 ISP router', color: C.sky }));
        W.b1 = st.add(K.router({ at: [1.2, 0, 0.8], label: '🛣️ backbone 1', color: C.purple }));
        W.b2 = st.add(K.router({ at: [4.2, 0, -0.6], label: '🛣️ backbone 2', color: C.purple }));
        W.srv = st.add(K.server({ at: [7.6, 0, 0.4], label: '🌐 example.com', stripe: C.yellow }));
        W.dns = st.add(K.server({ at: [-2.4, 0, -4], label: '📖 DNS resolver', stripe: C.sky, h: 1.3 }));
        W.links = [];
        for (let i = 0; i < NODES.length - 1; i++) {
          const a = P(i), b = P(i + 1);
          W.links.push(st.add(K.cable([a[0] + 0.4, 0.3, a[2]], [b[0] - 0.4, 0.3, b[2]], { arc: 0.25, color: C.dark })));
        }
        st.add(K.cable([-5.0, 0.3, 0.7], [-2.6, 0.3, -3.6], { arc: 0.3, color: C.grey, r: 0.03 }));
        W.hops = NODES.slice(1, 5).map((n, i) => { const l = K.label(`hop ${i + 1}`, { size: 0.32, color: C.orange }); l.position.set(n.p[0], 2.0, n.p[2]); l.visible = false; st.add(l); return l; });
        W.term = K.board(['$ _'], { title: '💻 terminal', color: C.ink, w: 4.6 });
        W.term.position.set(0.6, 4.3, -3.4); st.add(W.term);
        W.mag = K.magnifier({ color: C.orange }); W.mag.visible = false; st.add(W.mag);
        return W;
      },
      steps: [
        {
          chip: '🪪 ipconfig', title: 'Step 1: who am I? (ipconfig) 🪪', dur: 11,
          text: 'A detective starts with themselves. <code>ipconfig</code> (or <code>ip addr</code>) shows your <b>IP address</b>, your <b>gateway</b> (the home router) and your <b>DNS server</b>. If your address starts with <b>169.254</b>, the router never gave you one — found the problem!',
          async run(s, W) {
            s.show(W.mag, true);
            s.undoLater(() => W.term.userData.set(['$ _']));
            s.frame(t => { W.mag.position.set(-8 + Math.sin(t * 1.5) * 0.4, 1.9 + Math.sin(t * 3) * 0.1, 1.6); W.mag.rotation.z = Math.sin(t) * 0.2; });
            const rows = ['$ ipconfig', 'IPv4 address . : 192.168.1.23', 'Subnet mask  . : 255.255.255.0 (/24)', 'Gateway  . . . : 192.168.1.1', 'DNS server . . : 192.168.1.1', { t: '✅ I have an address!', c: C.mint, b: 1 }];
            await s.loop(async () => {
              for (let i = 1; i <= rows.length && s.alive; i++) { W.term.userData.set(rows.slice(0, i)); await s.sleep(0.6); }
              s.log('✅ got a real IP from the router (not 169.254.x.x)', '#2fd6a0');
              const p = s.packet({ color: C.yellow, label: 'gateway?', size: 0.24 }, P(0));
              await s.hop(p, [P(0), P(1)], { speed: 3 }); K.relabel(p, '🏠 it’s me!', { color: C.mint }); await s.hop(p, [P(1), P(0)], { speed: 3 }); s.remove(p);
              await s.sleep(2.5);
            }, 0.3);
          }
        },
        {
          chip: '🏓 ping', title: 'ping: are you there? 🏓', dur: 13,
          text: '<code>ping</code> sends a tiny “<b>echo request</b>” and waits for the “<b>echo reply</b>”. The time it takes is the <b>round-trip time</b>. No reply? The host might be down — or just ignoring pings.',
          async run(s, W) {
            s.undoLater(() => W.term.userData.set(['$ _']));
            await s.loop(async () => {
              const rows = ['$ ping example.com', 'PING example.com (203.0.113.80)'];
              W.term.userData.set(rows);
              for (let i = 0; i < 4 && s.alive; i++) {
                const p = s.packet({ color: C.mint, label: '🏓 echo?', size: 0.26 }, P(0));
                await s.hop(p, route(0, 5), { speed: 9 });
                K.relabel(p, '🏓 reply!', { color: C.yellow });
                s.pulse(W.srv, 0.03);
                await s.hop(p, route(5, 0), { speed: 9 }); s.remove(p);
                const ms = jit(24);
                rows.push(`64 bytes: icmp_seq=${i} ttl=59 time=${ms} ms`); W.term.userData.set(rows);
                s.log(`🏓 reply in ${ms} ms`);
              }
              rows.push({ t: '4 sent, 4 received, 0% loss ✅', c: C.mint, b: 1 }); W.term.userData.set(rows);
              await s.sleep(2.5);
            }, 0.3);
          }
        },
        {
          chip: '🗺️ traceroute', title: 'traceroute: the TTL trick 🗺️', dur: 22,
          text: 'Every packet carries a <b>TTL</b> (time-to-live) number. Each router takes 1 away, and at 0 it throws the packet away and sends back “<b>⏰ time exceeded</b>” — revealing who it is! traceroute sends TTL=1, then 2, then 3… to map every router on the way.',
          async run(s, W) {
            s.undoLater(() => W.term.userData.set(['$ _']));
            await s.loop(async () => {
              W.hops.forEach(h => (h.visible = false));
              const rows = ['$ traceroute example.com'];
              W.term.userData.set(rows);
              for (let ttl = 1; ttl <= 5 && s.alive; ttl++) {
                const p = s.packet({ color: C.orange, label: `TTL=${ttl}`, size: 0.28 }, P(0));
                let left = ttl, at = 0;
                while (left > 0 && at < 5 && s.alive) {
                  await s.hop(p, [P(at), P(at + 1)], { speed: 8 });
                  at++;
                  if (at < 5) { left--; K.relabel(p, `TTL=${left}`, { color: left ? C.orange : C.red }); }
                }
                if (!s.alive) return;
                if (at < 5) {
                  s.log(`⏰ ${NODES[at].n} says "time exceeded"`, '#ffd84f');
                  W.hops[at - 1].visible = true; s.pop(W.hops[at - 1]);
                  K.relabel(p, '⏰ time exceeded', { color: C.red });
                } else { K.relabel(p, '✅ reached!', { color: C.mint }); s.log('✅ reached example.com', '#2fd6a0'); }
                await s.hop(p, route(at, 0), { speed: 9 }); s.remove(p);
                rows.push(`${ttl}  ${NODES[at].n}  ${jit(MS[at])} ms`); W.term.userData.set(rows);
              }
              await s.sleep(3);
            }, 0.3);
          }
        },
        {
          chip: '📉 Packet loss', title: 'Finding the leaky pipe 📉', dur: 15,
          text: 'Tools like <b>mtr</b> (or <code>pathping</code> on Windows) ping <b>every hop</b> again and again. Here the <b>ISP router</b> is struggling: packets get lost there, and everything after it suffers. Now you know whom to call! ☎️',
          async run(s, W) {
            s.undoLater(() => W.term.userData.set(['$ _']));
            s.color(W.isp, C.red);
            const warn = s.label('⚠️ overloaded', [P(2)[0], 2.3, P(2)[2]], { size: 0.36, color: C.red });
            void warn;
            const sent = [0, 0, 0, 0, 0], lost = [0, 0, 0, 0, 0];
            const draw = () => W.term.userData.set(['$ mtr example.com', 'HOST                LOSS   AVG', ...NODES.slice(1).map((n, i) => { const L = sent[i] ? Math.round((lost[i] / sent[i]) * 100) : 0; return { t: `${i + 1}. ${n.n.padEnd(17)} ${String(L).padStart(3)}%  ${MS[i + 1] + (i >= 1 ? 12 : 0)}ms`, c: L > 10 ? C.red : undefined, b: L > 10 ? 1 : 0 }; })]);
            draw();
            await s.loop(async () => {
              const p = s.packet({ color: C.mint, size: 0.22 }, P(0));
              await s.hop(p, route(0, 2), { speed: 9 });
              const drop = Math.random() < 0.35;
              for (let i = 0; i < 5; i++) { sent[i]++; if (drop && i >= 1) lost[i]++; }
              if (drop) { s.log('💥 lost at the ISP router', '#ff9fb8'); await s.drop(p); s.remove(p); draw(); return; }
              await s.hop(p, route(2, 5), { speed: 9 });
              await s.hop(p, route(5, 0), { speed: 11 }); s.remove(p);
              draw();
            }, 0.15);
          }
        },
        {
          chip: '📖 dig', title: 'nslookup / dig: ask the phonebook 📖', dur: 12,
          text: 'Website won’t load but ping to <code>1.1.1.1</code> works? Suspect <b>DNS</b>! <code>nslookup</code> or <code>dig</code> asks your DNS resolver “what is the IP of this name?” and shows the answer — and how long it may be cached (<b>TTL</b>).',
          async run(s, W) {
            s.undoLater(() => W.term.userData.set(['$ _']));
            const D = [-2.4, 1.0, -3.6];
            await s.loop(async () => {
              W.term.userData.set(['$ dig example.com', ';; QUESTION: example.com  A ?']);
              const p = s.packet({ color: C.sky, label: '❓ example.com', size: 0.26 }, P(0));
              await s.hop(p, [P(0), P(1), D], { speed: 6 });
              s.pulse(W.dns, 0.04);
              K.relabel(p, '📇 203.0.113.80', { color: C.mint });
              await s.hop(p, [D, P(1), P(0)], { speed: 6 }); s.remove(p);
              W.term.userData.set(['$ dig example.com', ';; ANSWER:', { t: 'example.com. 3600 IN A 203.0.113.80', c: C.mint, b: 1 }, ';; Query time: 18 msec', ';; SERVER: 192.168.1.1#53']);
              s.log('📇 example.com → 203.0.113.80 (cache for 3600 s)', '#2fd6a0');
              await s.sleep(3);
            }, 0.3);
          }
        },
        {
          chip: '🌐 curl', title: 'curl: talk to a web server yourself 🌐', dur: 12,
          text: '<code>curl -I https://example.com</code> asks for just the <b>headers</b> of a page. You see the <b>status code</b> (200 OK? 404? 500?), caching rules, security headers and which HTTP versions the server speaks.',
          async run(s, W) {
            s.undoLater(() => W.term.userData.set(['$ _']));
            await s.loop(async () => {
              W.term.userData.set(['$ curl -I https://example.com']);
              const p = s.packet({ color: C.purple, label: '🤝 TCP + 🔒 TLS', size: 0.26 }, P(0));
              await s.hop(p, route(0, 5), { speed: 11 }); await s.hop(p, route(5, 0), { speed: 11 });
              K.relabel(p, 'HEAD /', { color: C.blue });
              await s.hop(p, route(0, 5), { speed: 9 });
              K.relabel(p, '200 OK + headers', { color: C.mint });
              await s.hop(p, route(5, 0), { speed: 9 }); s.remove(p);
              W.term.userData.set(['$ curl -I https://example.com', { t: 'HTTP/2 200', c: C.mint, b: 1 }, 'content-type: text/html', 'cache-control: max-age=3600', 'strict-transport-security: max-age=…', 'alt-svc: h3=":443"']);
              s.log('🌐 200 OK — the web server is fine', '#2fd6a0');
              await s.sleep(3);
            }, 0.3);
          }
        },
        {
          chip: '🦈 Wireshark', title: 'Wireshark: a microscope for packets 🦈', cam: [-4, 6.5, 9], look: [-3.6, 0.6, 0.2], dur: 16,
          text: '<b>Wireshark</b> (and <code>tcpdump</code>) capture <b>every packet</b> passing through your network card and decode each layer: Ethernet, IP, TCP/UDP, and the app protocol. It’s how experts see what’s <i>really</i> happening.',
          async run(s, W) {
            s.undoLater(() => W.term.userData.set(['$ _']));
            s.show(W.mag, true);
            W.mag.position.set(-3.6, 1.35, 0.25); W.mag.rotation.set(-Math.PI / 2.4, 0, 0);
            s.undoLater(() => W.mag.rotation.set(0, 0, 0));
            const kinds = [['ARP', 'who has 192.168.1.1?', C.yellow], ['DNS', 'query A example.com', C.sky], ['TCP', '52144 → 443 [SYN]', C.blue], ['TCP', '443 → 52144 [SYN, ACK]', C.blue], ['TLS', 'Client Hello (SNI=example.com)', C.purple], ['QUIC', 'Initial, DCID=8f3a…', C.pink], ['HTTP/2', 'HEADERS: GET /', C.mint], ['ICMP', 'Echo (ping) request', C.orange]];
            const rows = ['No.  Proto   Info'];
            let n = 0;
            await s.loop(async () => {
              const [pr, info, col] = kinds[n % kinds.length];
              const out = n % 3 !== 1;
              const p = s.packet({ color: col, label: pr, size: 0.26 }, out ? P(1) : P(2));
              n++;
              rows.push({ t: `${String(n).padStart(3)}  ${pr.padEnd(7)} ${info}`, c: col });
              if (rows.length > 7) rows.splice(1, 1);
              W.term.userData.set(rows.slice());
              await s.hop(p, out ? [P(1), P(2)] : [P(2), P(1)], { speed: 3.5 }); s.remove(p);
            }, 0.1);
          }
        }
      ]
    },

    quiz: [
      { q: 'Your laptop shows IP address 169.254.12.7. What happened?', o: ['Everything is perfect', 'DHCP failed — no address from the router', 'You have IPv6', 'DNS is slow'], a: 1, why: '169.254.x.x is a self-assigned fallback when DHCP doesn’t answer.' },
      { q: 'Which tool lists every router between you and a website?', o: ['ping', 'traceroute', 'curl', 'ipconfig'], a: 1, why: 'traceroute uses increasing TTL values to make each router reveal itself.' },
      { q: 'You can ping 1.1.1.1 but no website loads by name. Prime suspect?', o: ['The cable', 'DNS', 'The monitor', 'HTTPS'], a: 1, why: 'The network path works; turning names into IPs doesn’t. It’s always DNS!' },
      { q: 'What does `curl -I` show?', o: ['Only the page headers', 'Your IP', 'All routers', 'Wi-Fi strength'], a: 0, why: '-I sends a HEAD request and prints only the response headers.' },
      { q: 'Best troubleshooting order?', o: ['Random', 'Top-down from the app, never check cables', 'Bottom-up: link → IP → gateway → Internet → DNS → app', 'Restart everything 10 times'], a: 2, why: 'Start close and simple, then move outward.' }
    ]
  });
})();
