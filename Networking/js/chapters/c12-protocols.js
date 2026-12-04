(function () {
  'use strict';
  const NET = window.NET, K = NET.K, C = K.C || {};
  const T = window.THREE;
  const CX = -6.4, SX = 6.4;

  // a see-through pipe between client and server
  const pipe = (s, z, color, r = 0.3, op = 0.32) => s.add(K.cable([CX + 0.9, 0.75, z], [SX - 0.8, 0.75, z], { arc: 0.4, color, r, opacity: op, seg: 40 }));
  // frames riding a pipe together; a lane can be paused (head-of-line blocking!)
  function conveyor(s, lanes) {
    let on = true;
    s.frame((t, dt) => on && lanes.forEach(L => {
      if (!L.paused) L.prog += dt * L.speed;
      L.frames.forEach(f => {
        if (f.gone) return;
        const q = L.prog - f.start;
        if (q < 0) { f.obj.visible = false; return; }
        if (q > 1) { f.gone = true; f.obj.visible = false; f.onArrive && f.onArrive(); return; }
        f.obj.visible = true;
        L.curve.getPointAt(L.rev ? 1 - q : q, f.obj.position);
        if (f.lose && q > 0.48 && !f.lost) { f.lost = true; f.gone = true; f.obj.visible = false; L.onLose && L.onLose(f); }
      });
    }));
    return () => (on = false);
  }
  const show = (s, W, which) => { ['mqtt', 'rtc'].forEach(k => s.show(W[k], k === which)); ['client', 'server'].forEach(k => s.show(W[k], !which)); };

  const DECIDE = {
    start: { q: 'What do you need to build?', a: [['📄 Web pages or a public API', 'api'], ['⚡ Live updates in a browser', 'rt'], ['🎥 Live audio/video between people', 'webrtc'], ['💡 Lots of tiny IoT devices', 'mqtt'], ['🏭 Fast calls between my own backend services', 'grpc']] },
    rt: { q: 'Who needs to talk?', a: [['Only server → browser (scores, notifications, AI text streaming)', 'sse'], ['Both ways, often (chat, multiplayer, collaborative editing)', 'ws']] },
    api: { ans: '🌐 <b>HTTPS</b> with HTTP/2 or HTTP/3, REST (or GraphQL) + JSON. Add a CDN and good cache headers.' },
    sse: { ans: '📡 <b>Server-Sent Events</b>: one long HTTP response that keeps streaming. Simple, auto-reconnects, works through most proxies.' },
    ws: { ans: '🔌 <b>WebSockets</b>: one upgraded connection, both sides send whenever they like. (WebTransport over HTTP/3 is the up-and-coming option.)' },
    webrtc: { ans: '🎥 <b>WebRTC</b>: peer-to-peer media over UDP with STUN/TURN for NATs. For group calls, route through an SFU media server.' },
    mqtt: { ans: '💡 <b>MQTT</b>: tiny publish/subscribe messages through a broker, with QoS levels and "last will". (CoAP for ultra-tiny UDP devices.)' },
    grpc: { ans: '⚙️ <b>gRPC</b>: Protobuf contracts over HTTP/2, streaming and deadlines built in. Keep REST/JSON at the public edge.' }
  };

  NET.chapter({
    id: 'protocols', title: 'The Protocol Zoo', short: 'Protocol Zoo', emoji: '🦁', color: 'red', level: 'Wizard', mins: 18,
    blurb: 'HTTP/1.1, HTTPS, HTTP/2, HTTP/3 & QUIC, WebSockets, Server-Sent Events, gRPC, MQTT and WebRTC — each one animated in 3D so you can see how they really differ.',
    eli5: '<b>Protocols</b> are the languages and manners computers use. Some are like <b>letters</b> ✉️ (HTTP: ask, wait, get an answer), some like <b>phone calls that stay open</b> 📞 (WebSockets), some like <b>radio stations you subscribe to</b> 📻 (MQTT), and some like <b>walkie-talkies straight to a friend</b> 📟 (WebRTC).',

    body: H => `
      ${H.scene('Meet the animals of the zoo', 'Pick a protocol in the chips below. Watch the "pipes" between client and server — that’s where the differences show.')}

      ${H.section('📞', 'A protocol is just good manners', '', H.sketch('manners', '0 0 600 220', 'A phone call has rules: say hello, talk in turns, say goodbye. Network protocols write those rules down exactly.'))}

      ${H.section('🦁', 'The zoo map', 'Every animal has a habitat it loves.', H.table(['Protocol', 'Runs on', 'Talk pattern', 'Great for', 'It’s like…'], [
        ['🌐 <b>HTTP/1.1</b>', 'TCP', 'request → response, one at a time per connection', 'simple websites, APIs', 'a letter and a reply ✉️'],
        ['🔒 <b>HTTPS</b>', 'TLS over TCP/QUIC', 'same as HTTP, but encrypted', 'everything on the web today', 'a letter in a locked box'],
        ['🚦 <b>HTTP/2</b>', 'TLS + TCP', 'many streams on one connection', 'modern websites, gRPC', 'many lanes on one road (one tunnel)'],
        ['🚀 <b>HTTP/3</b>', 'QUIC over UDP', 'independent streams, fast start', 'mobile, lossy networks', 'many roads, no shared traffic jam'],
        ['🔌 <b>WebSocket</b>', 'TCP (upgraded HTTP)', 'both sides, any time', 'chat, live collaboration, browser games', 'an open phone call'],
        ['📡 <b>SSE</b>', 'HTTP', 'server → client stream', 'notifications, live scores, AI text streaming', 'a radio you tuned in to'],
        ['⚙️ <b>gRPC</b>', 'HTTP/2', 'typed calls + streaming', 'microservices', 'calling a function on another computer'],
        ['💡 <b>MQTT</b>', 'TCP (or WebSocket)', 'publish / subscribe via a broker', 'IoT sensors, smart homes', 'a noticeboard with subscriptions'],
        ['🎥 <b>WebRTC</b>', 'UDP (SRTP, SCTP)', 'peer-to-peer media + data', 'video calls, screen sharing', 'walkie-talkies'],
        ['📧 SMTP / IMAP', 'TCP', 'relay mail / read mailbox', 'email', 'post office + your mailbox'],
        ['🔑 SSH', 'TCP', 'encrypted terminal session', 'servers, Git', 'a secret remote control'],
        ['⏰ NTP', 'UDP', 'tiny time questions', 'syncing clocks', 'asking "what time is it?"'],
        ['🎞️ HLS / DASH', 'HTTP', 'video chopped into small files', 'Netflix-style streaming', 'a book delivered chapter by chapter'],
        ['🐇 AMQP / Kafka', 'TCP', 'queues & logs of events', 'backend event pipelines', 'a conveyor belt of parcels']
      ], 'red'))}

      ${H.section('🧭', 'Which protocol should I use?', 'Answer a question or two.', H.widget('🧭 Protocol picker', `<div class="decide" id="decide"></div>`, 'interactive'))}

      ${H.section('📜', 'How HTTP grew up', '', H.sketch('timeline', '0 0 640 170', 'Each version fixed the biggest pain of the last one.'))}

      ${H.tips('Best practices for picking & using protocols', [
        'Default to <b>HTTPS everywhere</b> (HTTP/2+). Plain HTTP is only for redirecting to HTTPS.',
        'Don’t use WebSockets just for notifications — <b>SSE</b> is simpler and plays nicer with HTTP infrastructure.',
        'Long-lived connections need <b>heartbeats</b> (ping/pong) and <b>reconnect with backoff</b>.',
        'For internal services: <b>gRPC</b> with deadlines; for public APIs: <b>REST/JSON</b> (+ OpenAPI docs).',
        'Version your APIs and messages (<code>/v2</code>, Protobuf field numbers) — never break old clients.',
        'IoT: pick <b>MQTT QoS 1</b> for important messages, QoS 0 for chatty sensor data.'
      ])}

      ${H.nerd('under the hood of the zoo', `
        <ul>
          <li><b>ALPN</b>: during the TLS handshake, client and server agree whether to speak <code>h2</code> or <code>http/1.1</code>. HTTP/3 is discovered via the <code>Alt-Svc</code> header or DNS HTTPS records.</li>
          <li><b>Header compression</b>: HPACK (HTTP/2) and QPACK (HTTP/3) avoid re-sending the same cookies and headers.</li>
          <li><b>QUIC</b> puts TLS 1.3 inside the transport, has per-stream loss recovery, <b>connection IDs</b> (survive Wi-Fi → 5G switches) and optional <b>0-RTT</b> (careful: replayable — only for safe requests).</li>
          <li><b>WebSocket</b> frames are tiny (2–14 byte headers), with ping/pong control frames; browsers mask client frames.</li>
          <li><b>gRPC</b> modes: unary, server-streaming, client-streaming, bidirectional. Protobuf encodes field numbers + values, so <code>{city:"Paris"}</code> becomes just 7 bytes: <code>0a 05 50 61 72 69 73</code>.</li>
          <li><b>MQTT QoS</b>: 0 = at most once, 1 = at least once, 2 = exactly once. <b>Retained</b> messages give new subscribers the last value; <b>Last Will</b> announces a device died.</li>
          <li><b>WebRTC</b>: SDP describes media, ICE finds a working path (host → STUN reflexive → TURN relay), DTLS-SRTP encrypts. Group calls use an <b>SFU</b> (forwards streams) rather than a full mesh.</li>
        </ul>`)}

      ${H.fact('More than <b>a third</b> of web traffic already uses HTTP/3 — and you never noticed, because browsers quietly upgrade when both sides support it. 🤫')}
    `,

    sketches: {
      manners(d) {
        d.emoji(70, 110, '🧒', 60); d.emoji(530, 110, '👵', 60);
        const lines = [['"Hello?"', 1, 'blue'], ['"Hi Grandma, it’s me!"', 0, 'pink'], ['"How are you?"', 1, 'blue'], ['"Bye! 👋"', 0, 'pink']];
        lines.forEach(([t, right, c], i) => {
          const y = 40 + i * 44;
          d.arrow(right ? 470 : 130, y, right ? 130 : 470, y, { color: c });
          d.text(300, y - 12, t, { size: 17, color: c });
        });
        d.text(300, 212, 'rules: greet → take turns → goodbye', { size: 16, color: 'purple', bold: true });
      },
      timeline(d) {
        d.line(30, 90, 610, 90, { sw: 3 });
        const ev = [[60, '1991', 'HTTP/0.9', 'just GET', 'grey'], [170, '1996', 'HTTP/1.0', 'headers', 'sky'], [285, '1997', 'HTTP/1.1', 'keep-alive', 'blue'], [400, '2015', 'HTTP/2', 'multiplexing', 'purple'], [525, '2022', 'HTTP/3', 'QUIC/UDP', 'red']];
        ev.forEach(([x, y, n, w, c]) => {
          d.circle(x, 90, 26, { fill: c, style: 'solid' });
          d.text(x, 58, y, { size: 16, bold: true });
          d.text(x, 122, n, { size: 17, bold: true, color: c });
          d.text(x, 146, w, { size: 15 });
        });
        d.mover('📦', 'M30 72 L610 72', 6, { size: 20 });
      }
    },

    init(root) {
      const box = root.querySelector('#decide');
      const go = k => {
        const n = DECIDE[k];
        if (n.ans) { box.innerHTML = `<div class="ans">${n.ans}</div><div><button class="btn sm ghost" type="button" data-k="start">↺ start over</button></div>`; }
        else box.innerHTML = `<div class="dq">${n.q}</div><div class="row">${n.a.map(([t, to]) => `<button class="btn sm ghost" type="button" data-k="${to}">${t}</button>`).join('')}</div>`;
        box.querySelectorAll('[data-k]').forEach(b => b.addEventListener('click', () => go(b.dataset.k)));
      };
      go('start');
    },

    scene: {
      ground: [20, 12], cam: [0, 7.5, 12.5], look: [0, 0.8, 0], dur: 16,
      build(st) {
        const W = {};
        W.client = st.add(K.laptop({ at: [CX, 0, 0], label: '💻 Client', ry: 0.4, screen: '🙂' }));
        W.server = st.add(K.server({ at: [SX, 0, 0], label: '🗄️ Server', stripe: C.red }));
        // MQTT world
        W.mqtt = new T.Group(); st.add(W.mqtt);
        const m = (o) => { W.mqtt.add(o); return o; };
        W.broker = m(K.server({ at: [0, 0, 0], label: '📬 MQTT broker', stripe: C.yellow, h: 1.6 }));
        W.temp = m(K.sensor({ at: [-6, 0, -2.4], label: '🌡️ temp sensor' }));
        W.door = m(K.sensor({ at: [-6, 0, 2.4], label: '🚪 door sensor', color: C.blue }));
        W.mphone = m(K.phone({ at: [6, 0, -2.6], label: '📱 phone app' }));
        W.mtv = m(K.tv({ at: [6.4, 0, 0.2], label: '📺 dashboard', screen: '🌡️', ry: -0.3 }));
        W.bulb = m(K.bulb({ at: [5.6, 0, 2.8], label: '💡 hall light', color: C.grey }));
        W.mqtt.visible = false;
        // WebRTC world
        W.rtc = new T.Group(); st.add(W.rtc);
        const r = (o) => { W.rtc.add(o); return o; };
        W.pa = r(K.laptop({ at: [-7, 0, 1.6], label: '🧒 Peer A', screen: '📷', ry: 0.4 }));
        W.pb = r(K.laptop({ at: [7, 0, 1.6], label: '👵 Peer B', screen: '📷', ry: -0.4, color: C.pink }));
        W.na = r(K.router({ at: [-4, 0, 1.6], label: 'NAT A', color: C.orange }));
        W.nb = r(K.router({ at: [4, 0, 1.6], label: 'NAT B', color: C.orange }));
        W.sig = r(K.server({ at: [0, 0, -3.6], label: '📞 signaling server', stripe: C.purple, h: 1.4 }));
        W.stun = r(K.server({ at: [-3.2, 0, -3.4], label: '🪞 STUN', stripe: C.sky, h: 1.1 }));
        W.turn = r(K.server({ at: [0, 0, 4.4], label: '🔁 TURN relay', stripe: C.red, h: 1.2 }));
        W.rtc.visible = false;
        return W;
      },
      steps: [
        {
          chip: '🌐 HTTP/1.1', title: 'HTTP/1.1: one question at a time ✉️', dur: 14,
          text: 'The client asks (<b>request</b>), the server answers (<b>response</b>). On one connection, the next request must <b>wait</b> until the previous answer arrives — like a queue at a single shop counter. Browsers cheat by opening ~6 connections at once.',
          async run(s, W) {
            show(s, W, null);
            const p = pipe(s, 0, C.blue);
            const curve = p.userData.curve;
            await s.loop(async () => {
              const q = ['/index.html', '/style.css', '/cat.jpg'].map((u, i) => s.packet({ color: C.yellow, label: 'GET ' + u, size: 0.28 }, [CX - 0.4, 1.7 + i * 0.6, 0.6]));
              const w = s.label('⏳ waiting in line…', [CX, 3.8, 0.6], { color: C.orange, size: 0.34 });
              for (let i = 0; i < q.length && s.alive; i++) {
                s.log(`→ GET ${['/index.html', '/style.css', '/cat.jpg'][i]}`);
                await s.along(q[i], curve, 1.3, { lift: 0 });
                s.remove(q[i]); s.pulse(W.server, 0.04);
                await s.sleep(0.3);
                const r = s.packet({ color: C.mint, label: '200 OK', size: 0.28 });
                await s.along(r, curve, 1.3, { lift: 0, reverse: true });
                s.log('← 200 OK', '#2fd6a0'); s.remove(r);
                for (let j = i + 1; j < q.length; j++) s.move(q[j], [CX - 0.4, 1.7 + (j - i - 1) * 0.6, 0.6], 0.3);
              }
              s.remove(w);
              await s.sleep(1);
            }, 0.6);
          }
        },
        {
          chip: '🔒 HTTPS', title: 'HTTPS: HTTP inside a locked tunnel 🔒', dur: 13,
          text: 'Same conversation, but first a <b>TLS handshake</b>: the server proves who it is with a <b>certificate</b> 📜 and both sides agree on secret keys. After that, every request and response travels <b>encrypted</b> — anyone snooping sees gibberish.',
          async run(s, W) {
            show(s, W, null);
            const p = pipe(s, 0, C.blue);
            const curve = p.userData.curve;
            s.undoLater(() => K.setScreen(W.client, '🙂'));
            await s.loop(async () => {
              p.material = K.mat(C.blue, { opacity: 0.32 }); K.setScreen(W.client, '🔓');
              s.log('→ ClientHello'); await s.send({ color: C.purple, label: '👋 ClientHello', size: 0.28 }, [curve], { lift: 0, speed: 8 });
              s.log('← ServerHello + 📜 certificate'); await s.send({ color: C.purple, label: '📜 cert ✔', size: 0.28 }, [[curve, true]], { lift: 0, speed: 8 });
              s.log('→ Finished 🔑 (keys agreed)'); await s.send({ color: C.purple, label: '🔑', size: 0.28 }, [curve], { lift: 0, speed: 8 });
              p.material = K.mat(C.mint, { opacity: 0.4 }); K.setScreen(W.client, '🔒');
              s.log('🔒 encrypted from now on', '#2fd6a0');
              for (let i = 0; i < 2 && s.alive; i++) {
                await s.send({ color: C.yellow, label: '🔒 x7#…', size: 0.28, lock: true }, [curve], { lift: 0, speed: 8 });
                await s.send({ color: C.mint, label: '🔒 q@9…', size: 0.28, lock: true }, [[curve, true]], { lift: 0, speed: 8 });
              }
              await s.sleep(1);
            }, 0.6);
            s.undoLater(() => (p.material = K.mat(C.blue, { opacity: 0.32 })));
          }
        },
        {
          chip: '🚦 HTTP/2', title: 'HTTP/2: many streams, one connection 🚦', dur: 16,
          text: 'HTTP/2 chops requests into small <b>frames</b> and mixes many <b>streams</b> on one connection — no more waiting in line! 🎉 But it still runs on TCP: if <b>one</b> packet is lost, TCP holds back <b>everything</b> until it’s re-sent. That’s <b>head-of-line blocking</b> 🚧.',
          async run(s, W) {
            show(s, W, null);
            const p = pipe(s, 0, C.purple, 0.34);
            await s.loop(async () => {
              const cols = [C.pink, C.yellow, C.sky];
              const L = { curve: p.userData.curve, prog: 0, speed: 0.4, paused: false, frames: [], rev: true };
              for (let i = 0; i < 15; i++) {
                const o = s.add(K.packet({ color: cols[i % 3], size: 0.22 })); o.visible = false;
                L.frames.push({ obj: o, start: i * 0.13, lose: i === 7 });
              }
              let blocked = null;
              L.onLose = async f => {
                L.paused = true;
                s.log('💥 one packet lost → TCP freezes ALL streams 🚧', '#ff9fb8');
                blocked = s.label('🚧 everyone waits for 1 lost packet', [0, 2.3, 0], { color: C.red, size: 0.4 });
                const lost = s.add(K.packet({ color: cols[1], size: 0.22 })); lost.position.copy(f.obj.position);
                s.drop(lost).then(() => s.remove(lost));
                await s.sleep(0.8);
                const re = s.add(K.packet({ color: C.orange, size: 0.24, label: 're-send' }));
                await s.along(re, L.curve, 1.0, { lift: 0, reverse: true, ease: K.E.lin });
                s.remove(re); s.remove(blocked);
                s.log('✅ re-sent → streams flow again');
                L.paused = false;
              };
              s.log('streams 🩷 1, 💛 3, 🩵 5 interleaved on ONE connection');
              const stop = conveyor(s, [L]);
              await s.sleep(7);
              stop(); L.frames.forEach(f => s.remove(f.obj));
            }, 0.4);
          }
        },
        {
          chip: '🚀 HTTP/3 + QUIC', title: 'HTTP/3 & QUIC: no shared traffic jam 🚀', dur: 18,
          text: 'HTTP/3 runs on <b>QUIC</b>, built on <b>UDP</b>. Each stream gets its own lane, so a lost packet only pauses <b>its own</b> stream — the others keep flowing ✅. QUIC also starts faster (encryption + connection in 1 round trip) and survives switching from Wi-Fi to 5G 📱.',
          async run(s, W) {
            show(s, W, null);
            const zs = [-0.55, 0, 0.55], cols = [C.pink, C.yellow, C.sky];
            const pipes = zs.map((z, i) => pipe(s, z, cols[i], 0.18, 0.3));
            const tag = W.client.userData.tag;
            s.undoLater(() => tag.userData.set('💻 Client'));
            await s.loop(async () => {
              tag.userData.set('💻 Client · 📶 Wi-Fi');
              const lanes = pipes.map((p, i) => ({ curve: p.userData.curve, prog: 0, speed: 0.42, paused: false, rev: true, frames: Array.from({ length: 6 }, (_, k) => ({ obj: (() => { const o = s.add(K.packet({ color: cols[i], size: 0.2 })); o.visible = false; return o; })(), start: k * 0.22 + i * 0.05, lose: i === 1 && k === 2 })) }));
              lanes[1].onLose = async f => {
                lanes[1].paused = true;
                s.log('💥 lost packet on 💛 stream → only 💛 waits; 🩷 and 🩵 keep going ✅', '#ffd84f');
                const l = s.label('only 💛 waits!', [0, 2.2, 0], { color: C.orange, size: 0.4 });
                const lost = s.add(K.packet({ color: cols[1], size: 0.2 })); lost.position.copy(f.obj.position); s.drop(lost).then(() => s.remove(lost));
                await s.sleep(1.4); s.remove(l); lanes[1].paused = false;
              };
              const stop = conveyor(s, lanes);
              await s.sleep(4.2);
              tag.userData.set('💻 Client · 📱 5G (switched!)');
              s.log('📶 → 📱 network changed… QUIC connection ID keeps the transfer alive 🔁', '#8fb3ff');
              await s.sleep(4);
              stop(); lanes.forEach(L => L.frames.forEach(f => s.remove(f.obj)));
            }, 0.4);
          }
        },
        {
          chip: '🔌 WebSocket', title: 'WebSocket: an always-open phone line 🔌', dur: 14,
          text: 'It starts as a normal HTTP request with <code>Upgrade: websocket</code>. The server replies <b>101 Switching Protocols</b> and the connection becomes a two-way pipe that <b>stays open</b>. Now <b>either side</b> can send a message <b>any time</b> — perfect for chat 💬 and multiplayer.',
          async run(s, W) {
            show(s, W, null);
            const p = pipe(s, 0, C.blue, 0.22);
            const curve = p.userData.curve;
            s.log('→ GET /chat  Upgrade: websocket');
            await s.send({ color: C.sky, label: '🔼 Upgrade?', size: 0.28 }, [curve], { lift: 0, speed: 7 });
            s.log('← 101 Switching Protocols ✅', '#2fd6a0');
            await s.send({ color: C.mint, label: '101 ✅', size: 0.28 }, [[curve, true]], { lift: 0, speed: 7 });
            p.visible = false;
            const big = pipe(s, 0, C.purple, 0.36, 0.42);
            const c2 = big.userData.curve;
            s.label('🔌 open both ways', [0, 2.1, 0], { color: C.purple, size: 0.4 });
            const msgs = ['💬 hi!', '😂', '🎮 move', '👍', '❤️', '💬 brb'];
            s.loop(async () => { await s.sleep(Math.random() * 1.2); s.send({ color: C.yellow, label: msgs[Math.floor(Math.random() * 6)], size: 0.26 }, [c2], { lift: 0, speed: 6 }); }, 0.2);
            s.loop(async () => { await s.sleep(Math.random() * 1.4); s.send({ color: C.pink, label: msgs[Math.floor(Math.random() * 6)], size: 0.26 }, [[c2, true]], { lift: 0, speed: 6 }); }, 0.2);
          }
        },
        {
          chip: '📡 SSE', title: 'Server-Sent Events: tune in to the server 📡', dur: 12,
          text: 'The client makes <b>one</b> HTTP request and the server simply <b>keeps the answer flowing</b>: score updates, notifications, or an AI writing text word by word. One direction only (server → client), but super simple and it reconnects by itself.',
          async run(s, W) {
            show(s, W, null);
            const p = pipe(s, 0, C.orange, 0.24);
            const curve = p.userData.curve;
            s.undoLater(() => K.setScreen(W.client, '🙂'));
            await s.loop(async () => {
              s.log('→ GET /live-score   Accept: text/event-stream');
              await s.send({ color: C.sky, label: '📡 subscribe', size: 0.28 }, [curve], { lift: 0, speed: 7 });
              const ev = ['⚽ 1-0', '⚽ 1-1', '🟨 card', '⚽ 2-1', '⏱️ 90\'', '🏆 2-1'];
              for (const e of ev) {
                if (!s.alive) return;
                s.log(`← data: {"score":"${e}"}`, '#ffd84f');
                s.send({ color: C.orange, label: e, size: 0.28 }, [[curve, true]], { lift: 0, speed: 7 }).then(() => s.alive && K.setScreen(W.client, e));
                await s.sleep(0.9);
              }
              await s.sleep(1.5);
            }, 0.6);
          }
        },
        {
          chip: '⚙️ gRPC', title: 'gRPC: call a function on another computer ⚙️', dur: 15,
          text: 'With gRPC, code calls <code>GetWeather("Paris")</code> as if it were local. It’s packed into tiny binary <b>Protobuf</b> messages (just 7 bytes!) and sent over HTTP/2. It also supports <b>streams</b>: the server can send a whole river of updates back.',
          async run(s, W) {
            show(s, W, null);
            const p = pipe(s, 0, C.teal, 0.26);
            const curve = p.userData.curve;
            await s.loop(async () => {
              const code = s.label('weather.GetWeather({city:"Paris"})', [CX, 2.5, 0.2], { color: C.teal, size: 0.32 });
              s.log('📦 Protobuf: 0a 05 50 61 72 69 73  (7 bytes)');
              await s.send({ color: C.teal, label: '0a 05 50 61 72 69 73', size: 0.2 }, [curve], { lift: 0, speed: 7 });
              s.pulse(W.server, 0.04);
              s.log('← { temp: 21, sky: SUNNY } ☀️', '#2fd6a0');
              await s.send({ color: C.yellow, label: '☀️ 21°C', size: 0.24 }, [[curve, true]], { lift: 0, speed: 7 });
              s.remove(code);
              const c2 = s.label('stream: WatchWeather("Paris")', [CX, 2.5, 0.2], { color: C.purple, size: 0.32 });
              s.log('server-streaming: one call, many answers 🌊');
              for (const t of ['21.0°', '21.3°', '21.6°', '22.0°', '22.4°']) { if (!s.alive) return; s.send({ color: C.sky, label: '🌡️ ' + t, size: 0.22 }, [[curve, true]], { lift: 0, speed: 7 }); await s.sleep(0.45); }
              await s.sleep(2); s.remove(c2);
            }, 0.5);
          }
        },
        {
          chip: '💡 MQTT', title: 'MQTT: a noticeboard for gadgets 💡', cam: [0, 8.5, 11.5], look: [0, 0.5, 0], dur: 16,
          text: 'Gadgets don’t talk to each other directly. They <b>publish</b> messages to a <b>topic</b> (like <code>home/door</code>) on a <b>broker</b>. Anyone who <b>subscribed</b> to that topic gets a copy. The door sensor doesn’t even know the light exists!',
          async run(s, W) {
            show(s, W, 'mqtt');
            const B = [0, 1.0, 0];
            const at = (o, y = 1.0) => [o.position.x, y, o.position.z];
            s.undoLater(() => { W.bulb.userData.bulb.material = K.mat(C.grey, { basic: true }); K.setScreen(W.mphone, '📱'); });
            await s.loop(async () => {
              W.bulb.userData.bulb.material = K.mat(C.grey, { basic: true });
              s.log('📱 SUBSCRIBE home/#   📺 SUBSCRIBE home/temp   💡 SUBSCRIBE home/door');
              await Promise.all([[W.mphone, 'SUB home/#'], [W.mtv, 'SUB home/temp'], [W.bulb, 'SUB home/door']].map(([o, t]) => s.hop(s.packet({ color: C.purple, label: t, size: 0.26 }), [at(o), B], { speed: 4 })));
              s.temps.filter(o => o.userData.body).forEach(o => s.remove(o));
              s.log('🌡️ PUBLISH home/temp = 22°C');
              const t1 = s.packet({ color: C.orange, label: 'home/temp: 22°C', size: 0.28 });
              await s.hop(t1, [at(W.temp), B], { speed: 4 }); s.remove(t1);
              await Promise.all([W.mphone, W.mtv].map(o => s.hop(s.packet({ color: C.orange, label: '22°C', size: 0.26 }), [B, at(o)], { speed: 4 })));
              K.setScreen(W.mphone, '22°');
              s.temps.filter(o => o.userData.body).forEach(o => s.remove(o));
              s.log('🚪 PUBLISH home/door = open');
              const t2 = s.packet({ color: C.blue, label: 'home/door: open', size: 0.28 });
              await s.hop(t2, [at(W.door), B], { speed: 4 }); s.remove(t2);
              await Promise.all([W.mphone, W.bulb].map(o => s.hop(s.packet({ color: C.blue, label: 'open', size: 0.26 }), [B, at(o)], { speed: 4 })));
              W.bulb.userData.bulb.material = K.mat(C.yellow, { basic: true });
              s.log('💡 light turned on — the sensor never knew the light existed!', '#2fd6a0');
              s.temps.filter(o => o.userData.body).forEach(o => s.remove(o));
              await s.sleep(2);
            }, 0.5);
          }
        },
        {
          chip: '🎥 WebRTC', title: 'WebRTC: video calls, straight to your friend 🎥', cam: [0, 9, 11.5], look: [0, 0.5, 0.4], dur: 22,
          text: '1) The peers swap "here’s what I can do" notes (<b>offer/answer</b>) through a <b>signaling server</b>. 2) Each asks a <b>STUN</b> server "what’s my public address?" to get past its NAT. 3) Video flows <b>directly peer-to-peer</b> over UDP. 4) If the NATs are too strict, a <b>TURN</b> server relays it.',
          async run(s, W) {
            show(s, W, 'rtc');
            const P = o => [o.position.x, 0.8, o.position.z];
            const A = P(W.pa), Bp = P(W.pb), NA = P(W.na), NB = P(W.nb), SG = P(W.sig), ST = P(W.stun), TU = P(W.turn);
            await s.loop(async () => {
              s.log('1️⃣ A → signaling → B: offer (SDP)');
              await s.hop(s.packet({ color: C.purple, label: '📝 offer', size: 0.28 }), [A, NA, SG, NB, Bp], { speed: 7 });
              s.log('1️⃣ B → signaling → A: answer (SDP)');
              await s.hop(s.packet({ color: C.purple, label: '📝 answer', size: 0.28 }), [Bp, NB, SG, NA, A], { speed: 7 });
              s.temps.filter(o => o.userData.body).forEach(o => s.remove(o));
              s.log('2️⃣ A → STUN: "what is my public IP?"');
              await s.hop(s.packet({ color: C.sky, label: '🪞 who am I?', size: 0.28 }), [A, NA, ST], { speed: 6 });
              s.log('2️⃣ STUN: "you look like 203.0.113.7:51000"', '#8fb3ff');
              await s.hop(s.packet({ color: C.sky, label: '203.0.113.7:51000', size: 0.26 }), [ST, NA, A], { speed: 6 });
              s.temps.filter(o => o.userData.body).forEach(o => s.remove(o));
              s.log('3️⃣ direct peer-to-peer video 🎥 (UDP, encrypted)', '#2fd6a0');
              const direct = s.add(K.cable(NA, NB, { arc: 0.2, color: C.mint, r: 0.08, opacity: 0.5 }));
              for (let i = 0; i < 6 && s.alive; i++) {
                s.hop(s.packet({ color: C.mint, label: '🎥', size: 0.24 }), [A, NA, NB, Bp], { speed: 8 }).then(() => s.temps.filter(o => o.userData.body && o.position.distanceTo(new T.Vector3(...Bp)) < 0.3).forEach(o => s.remove(o)));
                s.hop(s.packet({ color: C.pink, label: '🎥', size: 0.24 }), [Bp, NB, NA, A], { speed: 8 }).then(() => s.temps.filter(o => o.userData.body && o.position.distanceTo(new T.Vector3(...A)) < 0.3).forEach(o => s.remove(o)));
                await s.sleep(0.5);
              }
              await s.sleep(1.4);
              s.remove(direct);
              s.log('4️⃣ strict NAT? relay through TURN 🔁', '#ffd84f');
              for (let i = 0; i < 3 && s.alive; i++) { s.hop(s.packet({ color: C.red, label: '🎥', size: 0.24 }), [A, NA, TU, NB, Bp], { speed: 8 }); await s.sleep(0.6); }
              await s.sleep(2.5);
              s.temps.filter(o => o.userData.body).forEach(o => s.remove(o));
            }, 0.6);
          }
        }
      ]
    },

    quiz: [
      { q: 'Which protocol lets both client and server send messages any time over one open connection?', o: ['HTTP/1.1', 'WebSocket', 'DNS', 'FTP'], a: 1, why: 'WebSocket upgrades an HTTP connection into a full two-way pipe.' },
      { q: 'What problem does HTTP/3 (QUIC) fix compared to HTTP/2?', o: ['It adds colours', 'TCP head-of-line blocking: one lost packet no longer stalls every stream', 'It removes encryption', 'It only works on Wi-Fi'], a: 1, why: 'QUIC has per-stream loss recovery, so other streams keep flowing.' },
      { q: 'In MQTT, sensors send messages to a…', o: ['Broker, on a topic', 'Printer', 'Router table', 'TURN server'], a: 0, why: 'Publishers send to topics on a broker; subscribers get copies.' },
      { q: 'Why does WebRTC need STUN and sometimes TURN servers?', o: ['To store videos', 'To get through NATs (find public addresses or relay)', 'To make calls louder', 'To resolve DNS'], a: 1, why: 'STUN discovers your public address for direct connections; TURN relays when direct fails.' },
      { q: 'Best choice for fast, typed calls between your own backend services?', o: ['gRPC', 'SMTP', 'NTP', 'Bluetooth'], a: 0, why: 'gRPC (Protobuf + HTTP/2) is built for service-to-service calls with streaming and deadlines.' }
    ]
  });
})();
