(function () {
  'use strict';
  const NET = window.NET, K = NET.K, C = K.C || {};

  const LAYERS = [
    null,
    { n: 'Physical', e: '⚡', c: 'purple', kid: 'Turns everything into 1s and 0s: zaps of electricity, flashes of light or radio waves.', unit: 'bits', proto: 'Ethernet cable, fibre, Wi-Fi radio', dev: 'cables, hubs, repeaters' },
    { n: 'Data Link', e: '🔗', c: 'blue', kid: 'Adds the next-hop MAC addresses and a checksum to spot damage. Delivers on the <b>local</b> link.', unit: 'frame', proto: 'Ethernet, Wi-Fi (802.11), ARP', dev: 'switches, NICs, access points' },
    { n: 'Network', e: '🗺️', c: 'sky', kid: 'Adds IP addresses (from / to) so routers can find a path across many networks.', unit: 'packet', proto: 'IPv4, IPv6, ICMP', dev: 'routers' },
    { n: 'Transport', e: '🚚', c: 'mint', kid: 'Chops data into numbered pieces, adds ports, and (with TCP) makes sure nothing is lost.', unit: 'segment / datagram', proto: 'TCP, UDP, QUIC', dev: 'firewalls, load balancers (L4)' },
    { n: 'Session', e: '🤝', c: 'yellow', kid: 'Opens, keeps and closes the conversation — like keeping a phone call going.', unit: 'data', proto: 'session logic (sockets, RPC sessions)', dev: '—' },
    { n: 'Presentation', e: '🎨', c: 'orange', kid: 'The translator and secret-keeper: formats (JPEG, UTF-8), compresses and encrypts.', unit: 'data', proto: 'TLS encryption, JPEG, JSON, gzip', dev: '—' },
    { n: 'Application', e: '📱', c: 'pink', kid: 'The app you actually use: "I want the cat picture!"', unit: 'data / message', proto: 'HTTP, DNS, SMTP, SSH, MQTT', dev: 'proxies, WAFs (L7 load balancers)' }
  ];
  const LC = [null, C.purple, C.blue, C.sky, C.mint, C.yellow, C.orange, C.pink];
  const SX = -4.6, RX = 4.6, FRONT = 1.75;
  const layerY = L => 0.25 + (L - 1) * 0.62;
  const PART = {
    eth: { w: 0.62, c: C.blue, t: 'MAC' }, ip: { w: 0.62, c: C.sky, t: 'IP' }, tcp: { w: 0.62, c: C.mint, t: 'TCP' },
    data: { w: 1.0, c: C.yellow, t: 'DATA' }, fcs: { w: 0.42, c: C.blue, t: 'FCS' }
  };
  const ORDER = ['eth', 'ip', 'tcp', 'data', 'fcs'];
  const layout = parts => {
    const ps = ORDER.filter(k => parts.includes(k));
    const total = ps.reduce((a, k) => a + PART[k].w, 0); let x = -total / 2; const pos = {};
    ps.forEach(k => { pos[k] = x + PART[k].w / 2; x += PART[k].w; });
    return pos;
  };
  function train(parts, dataLabel) {
    const g = new window.THREE.Group(), pos = layout(parts);
    parts.forEach(k => {
      const P = PART[k], b = K.box(P.w - 0.03, 0.4, 0.4, P.c);
      b.position.x = pos[k];
      const l = K.label(k === 'data' ? dataLabel || 'DATA' : P.t, { size: 0.24, color: P.c });
      l.position.y = 0.42; b.add(l); b.userData.tag = l;
      g.add(b); g.userData[k] = b;
    });
    return g;
  }
  // slide header parts in (wrap) or out (unwrap)
  async function morph(s, g, before, after) {
    const pb = layout(before), pa = layout(after), all = [...new Set([...before, ...after])];
    await s.tween(0.75, p => all.forEach(k => {
      const b = g.userData[k]; if (!b) return;
      if (k in pb && k in pa) b.position.x = pb[k] + (pa[k] - pb[k]) * p;
      else if (k in pa) { const x0 = pa[k] - 1.6; b.position.x = x0 + (pa[k] - x0) * p; b.scale.setScalar(Math.max(0.001, p)); }
      else { b.position.x = pb[k] + 1.6 * p * (k === 'fcs' ? 1 : -1); b.scale.setScalar(Math.max(0.001, 1 - p)); }
    }), K.E.out);
  }
  function headerLabel(s, X, L, txt, col) {
    return s.label(txt, [X + (X < 0 ? -0.2 : 0.2), layerY(L) + 0.95, FRONT + 0.4], { color: col, size: 0.3 });
  }
  async function bitsAcross(s, W) {
    const fly = [];
    for (let i = 0; i < 14 && s.alive; i++) {
      const b = s.add(K.bit(i % 3 !== 1));
      fly.push(s.along(b, W.wire, 1.6, { lift: 0.12, ease: K.E.lin }).then(() => s.remove(b)));
      await s.sleep(0.09);
    }
    await Promise.all(fly);
  }
  async function senderJourney(s, W, fast) {
    const k = fast ? 0.55 : 1;
    const g = s.add(train(['data'], 'GET /cat.png'));
    g.position.set(SX, layerY(7), FRONT); await s.pop(g, 0.4 * k);
    const steps = [[6, null, '🔐 encrypt'], [5, null, '🤝 session'], [4, ['tcp'], 'TCP :443 #1'], [3, ['ip'], 'IP → 93.184.216.34'], [2, ['eth', 'fcs'], 'MAC → router']];
    let parts = ['data'];
    for (const [L, add, tip] of steps) {
      if (!s.alive) return null;
      await s.move(g, [SX, layerY(L), FRONT], 0.5 * k);
      const hl = headerLabel(s, SX, L, tip, LC[L]);
      if (L === 6) g.userData.data.userData.tag.userData.set('🔐 x9#Qz…');
      if (add) { const after = parts.concat(add); after.forEach(p => { if (!g.userData[p]) { const t = train([p]); const b = t.userData[p]; t.remove(b); g.add(b); g.userData[p] = b; b.scale.setScalar(0.001); } }); await morph(s, g, parts, after); parts = after; }
      else await s.sleep(0.4 * k);
      s.remove(hl);
    }
    await s.move(g, [SX, layerY(1), FRONT], 0.5 * k);
    await s.shrink(g, 0.3); s.remove(g);
    await bitsAcross(s, W);
    return true;
  }
  async function receiverJourney(s, W, fast) {
    const k = fast ? 0.55 : 1;
    let parts = ['eth', 'ip', 'tcp', 'data', 'fcs'];
    const g = s.add(train(parts, '🔐 x9#Qz…'));
    g.position.set(RX, layerY(1), FRONT); await s.pop(g, 0.35);
    const steps = [[2, ['eth', 'fcs'], '✔ for me! remove MAC'], [3, ['ip'], '✔ my IP! remove IP'], [4, ['tcp'], '✔ port 443, in order'], [5, null, '🤝 session #42'], [6, null, '🔓 decrypt'], [7, null, '🖼️ show the cat!']];
    for (const [L, rem, tip] of steps) {
      if (!s.alive) return;
      await s.move(g, [RX, layerY(L), FRONT], 0.5 * k);
      const hl = headerLabel(s, RX, L, tip, LC[L]);
      if (rem) { const after = parts.filter(p => !rem.includes(p)); await morph(s, g, parts, after); parts = after; }
      else await s.sleep(0.4 * k);
      if (L === 6) g.userData.data.userData.tag.userData.set('GET /cat.png → 🐱');
      if (L === 7) { g.userData.data.userData.tag.userData.set('🐱 cat.png'); K.setScreen(W.rpc, '🐱'); }
      s.remove(hl);
    }
    await s.sleep(1.2); s.remove(g);
  }

  NET.chapter({
    id: 'osi', title: 'Packets & the 7 Layers', short: 'OSI 7 Layers', emoji: '🍰', color: 'teal', level: 'Explorer', mins: 14,
    blurb: 'The famous OSI model in 3D: watch a message get wrapped layer by layer into a packet, fly across as bits, and get unwrapped on the other side.',
    eli5: 'Sending data is like sending a <b>present</b> 🎁. You put the toy in a box, wrap it, put it in a bigger box with an address label, and a truck carries it. At the other end, someone unwraps it <b>layer by layer</b> until they find the toy. Each layer has one job!',

    body: H => `
      ${H.scene('The 7-layer tower', 'Left tower = sender, right tower = receiver. Each step shows one layer adding its "wrapping".')}

      ${H.section('🎁', 'Wrapping a present = encapsulation', '', H.sketch('gift', '0 0 600 210', 'Each layer adds its own wrapping (a header) around what it got from the layer above. The receiver removes them in reverse.'))}

      ${H.section('🍰', 'The 7 layers, one bite at a time', 'Memory trick from the bottom up: <b>P</b>lease <b>D</b>o <b>N</b>ot <b>T</b>hrow <b>S</b>ausage <b>P</b>izza <b>A</b>way 🍕', `
        <div class="cards two">${LAYERS.slice(1).reverse().map((L, i) => `<div class="card" style="--c:var(--${L.c})"><span class="tape"></span>
          <div class="card-emoji">${L.e}</div><h3>${7 - i} · ${L.n}</h3><p>${L.kid}</p>
          <p style="margin-top:6px"><b>Unit:</b> ${L.unit} · <b>Examples:</b> ${L.proto}</p></div>`).join('')}</div>`)}

      ${H.section('🧪', 'Build your own packet', 'Type a message and watch every layer add its header. Real sizes, real overhead!', H.widget('📦 Packet wrapper', `
        <div class="row"><input type="text" id="pwMsg" value="Hi Leo!" maxlength="40" style="flex:1;min-width:160px" aria-label="Message"><button class="btn sm" id="pwGo" type="button">🎁 Wrap it!</button></div>
        <div class="layers-build" id="pwOut"></div>`, 'interactive'))}

      ${H.table(['#', 'Layer', 'Unit', 'Real protocols', 'Gadgets that work here'], LAYERS.slice(1).reverse().map((L, i) => [7 - i, `${L.e} <b>${L.n}</b>`, L.unit, L.proto, L.dev]), 'teal')}

      ${H.vs('OSI vs TCP/IP — which one is real?', { t: '📚 OSI (7 layers)', c: 'teal', d: 'A <b>teaching model</b> from the 1980s. Brilliant for thinking and troubleshooting ("is it a layer-1 or layer-7 problem?").' },
        { t: '🌍 TCP/IP (4 layers)', c: 'blue', d: 'What the Internet <b>actually runs</b>: Application (7+6+5), Transport (4), Internet (3), Link (2+1).' })}

      ${H.tips('How pros use the layers', [
        '<b>Troubleshoot bottom-up</b>: cable plugged in (L1)? Link light (L2)? Got an IP (L3)? Port open (L4)? App OK (L7)?',
        'Say "L4 load balancer" or "L7 firewall" — everyone instantly knows what it can see.',
        'Each layer only talks to the layer above/below and its twin on the other side — so you can swap Wi-Fi for fibre without changing your browser.',
        'Watch the <b>MTU</b> (1500 bytes on Ethernet): VPNs and tunnels add headers, so big packets may need to shrink.'
      ])}

      ${H.nerd('overhead, MTU & fragmentation', `
        <ul>
          <li><b>Header sizes</b>: Ethernet 14 B + 4 B FCS, IPv4 20 B (IPv6 40 B), TCP 20 B (+ options), UDP 8 B.</li>
          <li><b>MTU</b> = biggest packet a link carries (1500 B on Ethernet). <b>MSS</b> = biggest TCP payload = 1500 − 20 − 20 = 1460 B.</li>
          <li>If a packet is too big, IPv4 routers may <b>fragment</b> it; IPv6 never does — the sender must use <b>Path MTU Discovery</b>.</li>
          <li><b>Jumbo frames</b> (9000 B) are common inside data centres to reduce overhead.</li>
          <li>Each layer adds a header — this is <b>encapsulation</b>. Removing them is <b>decapsulation</b>.</li>
          <li>Joke you will hear: "That’s a <b>layer 8</b> problem" = the user 😄.</li>
        </ul>`)}

      ${H.fact('A 1-byte keystroke in an SSH session can travel inside a <b>~66-byte</b> packet — headers can be much bigger than the data! That is why games and chat apps try to bundle many small messages together.')}
    `,

    sketches: {
      gift(d) {
        const xs = [50, 170, 300, 440, 555];
        d.emoji(xs[0], 100, '🧸', 54); d.text(xs[0], 160, 'data', { size: 17, bold: true });
        d.rect(xs[1] - 42, 60, 84, 80, { fill: 'mint', style: 'hachure' }); d.emoji(xs[1], 100, '🧸', 34); d.text(xs[1], 160, '+ box (TCP)', { size: 16 });
        d.rect(xs[2] - 52, 52, 104, 96, { fill: 'sky', style: 'cross-hatch', gap: 9 }); d.rect(xs[2] - 40, 64, 80, 72, { fill: 'mint', style: 'solid', rough: 0.6 }); d.text(xs[2], 100, 'to: IP', { size: 15, color: '#26243a' }); d.text(xs[2], 168, '+ address (IP)', { size: 16 });
        d.rect(xs[3] - 60, 44, 120, 112, { fill: 'blue', style: 'hachure', gap: 6 }); d.rect(xs[3] - 46, 58, 92, 84, { fill: 'sky', style: 'solid', rough: 0.6 }); d.text(xs[3], 100, 'MAC tag', { size: 15, color: '#26243a' }); d.text(xs[3], 178, '+ shipping tag (MAC)', { size: 16 });
        d.emoji(xs[4], 100, '🚚', 50); d.text(xs[4], 160, 'bits!', { size: 17, bold: true });
        for (let i = 0; i < 4; i++) d.arrow(xs[i] + (i ? 62 : 34), 100, xs[i + 1] - (i === 3 ? 30 : 62), 100, { color: 'teal', flow: true });
      }
    },

    init(root) {
      const msg = root.querySelector('#pwMsg'), out = root.querySelector('#pwOut'), go = root.querySelector('#pwGo');
      const hdr = (c, t, sub) => `<div style="background:color-mix(in srgb, var(--${c}) 55%, var(--card))"><b>${t}</b><small>${sub}</small></div>`;
      const wrap = () => {
        const m = msg.value || 'Hi!';
        const bytes = new TextEncoder().encode(m).length;
        const data = `<div style="background:var(--yellow);color:#222"><b>DATA</b><small>"${m.replace(/</g, '&lt;')}" · ${bytes} B</small></div>`;
        const tcp = hdr('mint', 'TCP header', 'ports 51000→443 · seq 1 · 20 B');
        const ip = hdr('sky', 'IP header', '192.168.1.11→93.184.216.34 · TTL 64 · 20 B');
        const eth = hdr('blue', 'Ethernet header', 'to 00:1A:2B… from 3C:22:FB… · 14 B');
        const fcs = hdr('blue', 'FCS', 'checksum · 4 B');
        const bin = [...new TextEncoder().encode(m)].slice(0, 6).map(b => b.toString(2).padStart(8, '0')).join(' ');
        const total = bytes + 20 + 20 + 18;
        const rows = [
          ['7 · Application', data], ['4 · Transport (segment)', tcp + data], ['3 · Network (packet)', ip + tcp + data],
          ['2 · Data Link (frame)', eth + ip + tcp + data + fcs],
          ['1 · Physical (bits)', `<div style="background:var(--purple);color:#fff;white-space:normal;font-family:var(--font-mono)">${bin} …</div>`]
        ];
        out.innerHTML = '';
        rows.forEach(([lbl, html], i) => setTimeout(() => {
          out.insertAdjacentHTML('beforeend', `<div class="lb-label">${lbl}</div><div class="lb-row">${html}</div>`);
          if (i === rows.length - 1) out.insertAdjacentHTML('beforeend', `<p class="muted" style="margin-top:8px">Your ${bytes}-byte message became a <b>${total}-byte</b> frame — only <b>${Math.round(bytes / total * 100)}%</b> is your actual data. The rest is labels!</p>`);
        }, i * 380));
      };
      go.addEventListener('click', wrap);
      msg.addEventListener('keydown', e => { if (e.key === 'Enter') wrap(); });
      wrap();
    },

    scene: {
      ground: [19, 10], cam: [0, 5.5, 15], look: [0, 2.2, 0], dur: 9,
      build(st) {
        const W = { sl: [], rl: [] };
        for (let L = 1; L <= 7; L++) {
          const a = st.add(K.at(K.box(3.4, 0.46, 2.2, LC[L]), SX, layerY(L), 0));
          const b = st.add(K.at(K.box(3.4, 0.46, 2.2, LC[L]), RX, layerY(L), 0));
          W.sl[L] = a; W.rl[L] = b;
          const t = `${L} ${LAYERS[L].e} ${LAYERS[L].n}`;
          K.tag(a, t, 0, { x: -2.9, size: 0.36, color: LC[L] });
          K.tag(b, t, 0, { x: 2.9, size: 0.36, color: LC[L] });
        }
        W.spc = st.add(K.laptop({ at: [SX, layerY(7) + 0.3, -0.4], label: '💻 sender', labelY: 1.1, screen: '🙂' }));
        W.rpc = st.add(K.laptop({ at: [RX, layerY(7) + 0.3, -0.4], label: '💻 receiver', labelY: 1.1, screen: '⏳', color: C.pink }));
        W.cable = st.add(K.cable([SX + 1.7, 0.25, 0.9], [RX - 1.7, 0.25, 0.9], { color: C.purple, r: 0.06, arc: -0.1 }));
        W.wire = W.cable.userData.curve;
        W.brackets = [];
        return W;
      },
      steps: [
        {
          chip: 'The tower', title: 'Meet the 7 layers 🍰', dur: 9,
          text: 'Every computer has the same imaginary tower of <b>7 layers</b>. Data goes <b>down</b> the sender’s tower, across the wire, and <b>up</b> the receiver’s tower. Memory trick (bottom → top): <b>P</b>lease <b>D</b>o <b>N</b>ot <b>T</b>hrow <b>S</b>ausage <b>P</b>izza <b>A</b>way 🍕.',
          async run(s, W) {
            K.setScreen(W.rpc, '⏳');
            await s.loop(async () => {
              for (let L = 7; L >= 1 && s.alive; L--) { s.pulse(W.sl[L], 0.05, 8); s.pulse(W.rl[L], 0.05, 8); s.log(`${L} · ${LAYERS[L].e} ${LAYERS[L].n}`); await s.sleep(0.45); }
              await s.sleep(3);
            });
          }
        },
        ...[7, 6, 5, 4, 3, 2].map(L => ({
          chip: `${L} · ${LAYERS[L].n}`, title: `Layer ${L}: ${LAYERS[L].n} ${LAYERS[L].e}`,
          cam: [SX + 5, layerY(L) + 2.8, 10], look: [SX + 0.4, layerY(L) + 0.2, 0.8], dur: 8,
          text: LAYERS[L].kid + ` <br><small class="muted">Real examples: ${LAYERS[L].proto}.</small>`,
          async run(s, W) {
            s.pulse(W.sl[L], 0.06, 6);
            const map = { 7: [], 6: [], 5: [], 4: ['tcp'], 3: ['ip'], 2: ['eth', 'fcs'] };
            const before = { 7: [], 6: ['data'], 5: ['data'], 4: ['data'], 3: ['tcp', 'data'], 2: ['ip', 'tcp', 'data'] }[L];
            const after = before.concat(map[L]).concat(L === 7 ? ['data'] : []);
            const dl = L === 7 ? 'GET /cat.png' : L <= 6 ? '🔐 x9#Qz…' : 'GET /cat.png';
            await s.loop(async () => {
              const g = s.add(train(after, dl));
              g.position.set(SX, layerY(Math.min(7, L + 1)), FRONT);
              if (L === 7) { g.position.y = layerY(7) + 0.8; s.pop(g, 0.4); }
              const pb0 = layout(before);
              after.forEach(k => { if (!before.includes(k) && L !== 7) g.userData[k].scale.setScalar(0.001); else if (k in pb0) g.userData[k].position.x = pb0[k]; });
              if (L === 6) g.userData.data.userData.tag.userData.set('GET /cat.png');
              await s.move(g, [SX, layerY(L), FRONT], 0.7);
              if (L === 6) { g.userData.data.userData.tag.userData.set('🔐 x9#Qz…'); s.log('🎨 compress + 🔐 encrypt: "GET /cat.png" → "x9#Qz…"'); }
              if (L === 5) s.log('🤝 session #42 is open — keep talking until we say bye');
              if (L === 7) s.log('📱 browser: "GET /cat.png please!"');
              if (map[L].length) {
                await morph(s, g, before, after);
                s.log({ 4: '🚚 + TCP header: from port 51000 → to port 443, piece #1', 3: '🗺️ + IP header: from 192.168.1.11 → to 93.184.216.34', 2: '🔗 + MAC header (next hop = router) + FCS checksum' }[L]);
              }
              const tip = headerLabel(s, SX, L, { 7: '📄 data is born', 6: '🔐 encrypted', 5: '🤝 session #42', 4: '+ TCP header', 3: '+ IP header', 2: '+ MAC header & FCS' }[L], LC[L]);
              await s.sleep(2.6); s.remove(tip); s.remove(g);
            }, 0.4);
          }
        })),
        {
          chip: '1 · Physical', title: 'Layer 1: Physical — bits on the wire ⚡', cam: [0, 3, 9], look: [0, 0.6, 0.8], dur: 9,
          text: 'The finished <b>frame</b> is turned into a stream of <b>1s and 0s</b>: voltage changes on copper, flashes of light in fibre, or radio waves in the air. Only this layer actually touches the wire!',
          async run(s, W) {
            await s.loop(async () => {
              const g = s.add(train(['eth', 'ip', 'tcp', 'data', 'fcs'], '🔐 x9#Qz…'));
              g.position.set(SX, layerY(2), FRONT);
              await s.move(g, [SX, layerY(1), FRONT], 0.6);
              s.log('⚡ frame → 0101001101011… → onto the wire');
              await s.shrink(g, 0.4); s.remove(g);
              await bitsAcross(s, W);
              s.log('📥 receiver’s NIC turns the bits back into a frame');
              await s.sleep(0.6);
            }, 0.3);
          }
        },
        {
          chip: '⬆ Unwrap', title: 'Unwrapping on the other side 📬', cam: [RX - 3.5, 3.6, 8], look: [RX, 2.2, 0.6], dur: 13,
          text: 'The receiver climbs <b>up</b> its tower. Each layer checks "is this for me?", removes its own wrapping and passes the rest up: MAC → IP → TCP (puts pieces in order) → decrypt → the app finally gets <b>cat.png</b> 🐱.',
          async run(s, W) {
            s.undoLater(() => K.setScreen(W.rpc, '⏳'));
            await s.loop(async () => { K.setScreen(W.rpc, '⏳'); await receiverJourney(s, W, false); }, 0.6);
          }
        },
        {
          chip: '🔁 Full trip', title: 'The whole trip, start to finish 🔁', dur: 22,
          text: 'Down the sender’s tower (wrap, wrap, wrap), across the wire as bits, then up the receiver’s tower (unwrap, unwrap, unwrap). This happens for <b>every single packet</b> — millions of times per second.',
          async run(s, W) {
            s.undoLater(() => K.setScreen(W.rpc, '⏳'));
            await s.loop(async () => { K.setScreen(W.rpc, '⏳'); const ok = await senderJourney(s, W, true); if (ok) await receiverJourney(s, W, true); }, 0.8);
          }
        },
        {
          chip: 'TCP/IP model', title: 'The real-world version: TCP/IP (4 layers) 🌍', dur: 10,
          text: 'The Internet actually uses a simpler <b>4-layer</b> model: <b>Application</b> (OSI 5–7), <b>Transport</b> (4), <b>Internet</b> (3) and <b>Link</b> (1–2). Same idea, fewer floors.',
          async run(s, W) {
            const groups = [[5, 7, C.pink, 'Application'], [4, 4, C.mint, 'Transport'], [3, 3, C.sky, 'Internet'], [1, 2, C.purple, 'Link']];
            for (const [a, b, col, name] of groups) {
              if (!s.alive) return;
              const h = layerY(b) - layerY(a) + 0.56, y = (layerY(a) + layerY(b)) / 2;
              for (const X of [SX, RX]) {
                const box = s.add(K.at(K.box(3.7, h, 2.5, col, { opacity: 0.25 }), X, y, 0));
                s.pop(box, 0.4);
                s.label(name, [X, y, 1.7], { color: col, size: 0.36 });
              }
              s.log(`TCP/IP "${name}" = OSI ${a === b ? a : a + '–' + b}`);
              await s.sleep(0.8);
            }
          }
        }
      ]
    },

    quiz: [
      { q: 'Which layer adds IP addresses so routers can find the way?', o: ['Layer 1 · Physical', 'Layer 3 · Network', 'Layer 5 · Session', 'Layer 7 · Application'], a: 1, why: 'The Network layer (3) adds the IP header with "from" and "to" addresses.' },
      { q: 'Adding headers as data goes down the layers is called…', o: ['Encapsulation', 'Evaporation', 'Elimination', 'Encryption'], a: 0, why: 'Encapsulation = wrapping. The receiver does decapsulation (unwrapping).' },
      { q: 'A switch mainly works at which layer?', o: ['1', '2', '4', '7'], a: 1, why: 'Switches read MAC addresses in frames — that is layer 2 (Data Link).' },
      { q: 'At layer 2, what is the data unit called?', o: ['Bit', 'Frame', 'Segment', 'Message'], a: 1, why: 'Bits (L1) → Frames (L2) → Packets (L3) → Segments (L4).' }
    ]
  });
})();
