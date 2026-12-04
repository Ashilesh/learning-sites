(function () {
  'use strict';
  const NET = window.NET, K = NET.K, C = K.C || {};

  NET.chapter({
    id: 'journey', title: 'The Journey of a Web Page', short: 'Journey of a Web Page', emoji: '🚀', color: 'purple', level: 'Explorer', mins: 14,
    blurb: 'What really happens between pressing Enter and seeing the page: DNS, TCP, TLS, HTTP, servers, CDNs, caches and the browser painting pixels — data from server to your PC, end to end.',
    eli5: 'When you type a website and press Enter, a tiny adventure starts: <b>find the address</b> (DNS), <b>knock on the door</b> (TCP), <b>agree on a secret code</b> (TLS), <b>ask for the page</b> (HTTP), then the pieces fly back across cities and oceans and your browser <b>builds the page</b> — usually in less than a second! ⚡',

    body: H => `
      ${H.scene('From your laptop to a data centre and back', 'Follow one click across your Wi-Fi, your ISP, an undersea cable, a CDN and the origin server.')}

      ${H.section('🗺️', 'The whole trip in 8 steps', '', H.flow([
        ['⌨️', 'Type URL', 'browser checks its own cache first'],
        ['📖', 'DNS', 'name → IP address'],
        ['🤝', 'TCP', 'handshake to open a connection'],
        ['🔐', 'TLS', 'check certificate, agree on keys'],
        ['📨', 'HTTP request', '"GET / please"'],
        ['🏭', 'Server works', 'app code + database'],
        ['📦', 'Response', 'HTML, CSS, JS, images in packets'],
        ['🎨', 'Render', 'build the page, paint pixels']
      ], 'purple'))}

      ${H.section('🔍', 'Anatomy of a URL', '', H.sketch('url', '0 0 640 200', 'Every part of the address has a job.'))}

      ${H.section('⏱️', 'Where does the time go?', 'Each step that needs a round trip (RTT) costs time. Distance matters!', H.widget('⏱️ Page-load stopwatch', `
        <label>Distance to the server: <b id="wfDistOut"></b><input type="range" id="wfDist" min="5" max="300" value="80"></label>
        <div class="row" style="margin:10px 0" id="wfModes">
          <button class="chip" data-m="h1" type="button">HTTP/1.1 + TLS 1.2</button>
          <button class="chip" data-m="h2" type="button">HTTP/2 + TLS 1.3</button>
          <button class="chip" data-m="h3" type="button">HTTP/3 (QUIC)</button>
          <button class="chip" data-m="cdn" type="button">+ nearby CDN</button>
        </div>
        <div id="wfBars"></div>
        <div id="wfTotal" class="big-num" style="margin-top:10px"></div>`, 'interactive'))}

      ${H.section('📨', 'What the request and response look like', 'HTTP is just text (HTTP/2 and 3 pack it into binary frames, but the meaning is the same).', `<div class="grid-2">
<pre class="code">GET /toys/ball HTTP/1.1
Host: shop.cats.example
User-Agent: Mozilla/5.0 …
Accept: text/html
Accept-Encoding: br, gzip
Cookie: cart=42</pre>
<pre class="code">HTTP/1.1 200 OK
Content-Type: text/html; charset=utf-8
Content-Encoding: br
Cache-Control: max-age=300
Content-Length: 18342

&lt;!doctype html&gt;&lt;html&gt;…</pre></div>`)}

      ${H.cards([
        ['😀', '200 OK', 'Here you go!', 'mint'],
        ['🚚', '301 / 302', 'It moved — go over there.', 'sky'],
        ['♻️', '304 Not Modified', 'Your saved copy is still fine.', 'teal'],
        ['🙅', '403 Forbidden', 'You’re not allowed in.', 'orange'],
        ['🤷', '404 Not Found', 'Nothing lives here.', 'yellow'],
        ['🐢', '429 Too Many', 'Slow down, please!', 'purple'],
        ['💥', '500 Server Error', 'Oops, the server broke.', 'red'],
        ['🚧', '503 Unavailable', 'Too busy or under repair.', 'pink']
      ])}

      ${H.tips('Make websites fast — the network way', [
        'Put content on a <b>CDN</b> so it lives close to users.',
        'Use <b>HTTP/2 or HTTP/3</b> and <b>TLS 1.3</b> — fewer round trips.',
        '<b>Compress</b> text (Brotli/gzip) and use modern image formats (WebP/AVIF).',
        'Set good <b>Cache-Control</b> headers; fingerprint file names so they can be cached for a year.',
        'Avoid redirect chains and too many different domains (each = DNS + TCP + TLS).',
        'Use <code>&lt;link rel="preconnect"&gt;</code> for critical third parties and <b>lazy-load</b> below-the-fold images.'
      ])}

      ${H.nerd('the browser’s side of the story', `
        <ul>
          <li><b>Critical rendering path</b>: HTML → DOM, CSS → CSSOM, combine → render tree → layout (sizes/positions) → paint → composite on the GPU.</li>
          <li>CSS blocks rendering; synchronous JS blocks parsing — that’s why we use <code>defer</code>/<code>async</code>.</li>
          <li>Browsers open up to ~6 TCP connections per host on HTTP/1.1; HTTP/2/3 multiplex everything on one.</li>
          <li><b>TLS session resumption</b> and <b>0-RTT</b> (TLS 1.3/QUIC) make repeat visits faster.</li>
          <li><b>ETag / If-None-Match</b> let the browser ask "changed?" and get a tiny 304 instead of the whole file.</li>
          <li>Key metrics: <b>TTFB</b> (time to first byte), <b>LCP</b> (largest contentful paint), <b>INP</b> (responsiveness), <b>CLS</b> (layout shift).</li>
        </ul>`)}

      ${H.fact('Light in fibre travels about <b>200,000 km per second</b> — so a round trip from India to the US East Coast (~13,000 km each way) can never be faster than about <b>130 ms</b>, no matter how fast your Internet plan is. Physics is the final speed limit! 🌍')}
    `,

    sketches: {
      url(d) {
        const parts = [['https', '://', 'mint', 'scheme\n(how)'], ['shop.cats.example', '', 'pink', 'host\n(who · DNS)'], [':443', '', 'orange', 'port\n(which door)'], ['/toys/ball', '', 'blue', 'path\n(which page)'], ['?color=red', '', 'purple', 'query\n(extra info)'], ['#reviews', '', 'teal', 'fragment\n(spot on page)']];
        let x = 14; const y = 70, cw = 11.2;
        parts.forEach(([t, sep, c, lab]) => {
          const w = t.length * cw;
          d.rect(x - 2, y - 24, w + 4, 44, { fill: c, style: 'hachure', gap: 5, rough: 0.8 });
          d.text(x + w / 2, y - 2, t, { size: 19, font: 'mono', bold: true });
          d.path(`M${x} ${y + 30} Q${x + w / 2} ${y + 44} ${x + w} ${y + 30}`, { stroke: c, sw: 2.5 });
          d.text(x + w / 2, y + 80, lab, { size: 15, color: c, bold: true });
          x += w + 4 + (sep ? sep.length * cw : 0);
          if (sep) d.text(x - sep.length * cw / 2 - 2, y - 2, sep, { size: 19, font: 'mono' });
        });
      }
    },

    init(root) {
      const dist = root.querySelector('#wfDist'), out = root.querySelector('#wfDistOut'), bars = root.querySelector('#wfBars'), tot = root.querySelector('#wfTotal');
      let mode = 'h2';
      const btns = root.querySelectorAll('#wfModes button');
      const draw = () => {
        const km = dist.value * 50; out.textContent = `${km.toLocaleString()} km`;
        let rtt = Math.round(km * 2 / 200 + 4); // fibre speed + some routing overhead
        const cdn = mode === 'cdn';
        if (cdn) rtt = 12;
        const rows = [['📖 DNS', 'mint', Math.round(rtt * 0.6 + 8)]];
        if (mode === 'h1') rows.push(['🤝 TCP', 'blue', rtt], ['🔐 TLS 1.2 (2 trips)', 'purple', 2 * rtt]);
        else if (mode === 'h3') rows.push(['🚀 QUIC + TLS (1 trip)', 'purple', rtt]);
        else rows.push(['🤝 TCP', 'blue', rtt], ['🔐 TLS 1.3 (1 trip)', 'purple', rtt]);
        rows.push(['📨 request → first byte', 'orange', rtt + (cdn ? 5 : 40)], ['📦 download', 'pink', mode === 'h1' ? 3 * rtt : rtt + 20], ['🎨 render', 'yellow', 60]);
        const total = rows.reduce((a, r) => a + r[2], 0);
        let acc = 0;
        bars.innerHTML = rows.map(([n, c, ms]) => { const left = acc / total * 100, w = Math.max(1.5, ms / total * 100); acc += ms; return `<div style="display:grid;grid-template-columns:minmax(120px,190px) 1fr;gap:8px;align-items:center;margin:4px 0;font-size:16px"><span>${n}</span><div style="position:relative;height:22px"><i style="position:absolute;left:${left}%;width:${w}%;height:100%;background:var(--${c});border:2px solid var(--line);border-radius:6px"></i><small style="position:absolute;left:calc(${Math.min(left + w, 82)}% + 6px);top:1px">${ms} ms</small></div></div>`; }).join('');
        tot.textContent = `≈ ${total} ms ${total < 300 ? '⚡' : total < 800 ? '🙂' : '🐢'}`;
        btns.forEach(b => b.style.background = b.dataset.m === mode ? 'var(--yellow)' : '');
      };
      btns.forEach(b => b.addEventListener('click', () => { mode = b.dataset.m; draw(); }));
      dist.addEventListener('input', draw); draw();
    },

    scene: {
      ground: [24, 12], cam: [0, 9, 14], look: [0, 0.6, 0.4], dur: 11,
      build(st) {
        const W = {};
        st.add(K.at(K.zone(5.6, 6.4, C.purple, { label: '🏠 Home', lz: -3.4, opacity: 0.2, floor: 'wood' }), -8.6, 0, 0.8));
        W.lap = st.add(K.laptop({ at: [-10, 0, 0.6], label: '💻 You', screen: '🙂', ry: 0.5 }));
        W.router = st.add(K.router({ at: [-7.2, 0, 0.6], label: '📶 Wi-Fi router' }));
        W.isp = st.add(K.building({ at: [-3.9, 0, 0.6], label: '🏢 Your ISP', h: 2.2, w: 1.3, d: 1.1, color: C.sky }));
        W.dns = st.add(K.server({ at: [-3.9, 0, -2.8], label: '📖 DNS resolver', h: 1.4, stripe: C.mint }));
        st.add(K.water(3.6, 11)).position.set(0.1, 0.03, 0);
        st.add(K.at(K.label('🌊 undersea cable', { size: 0.34, color: C.water }), 0.1, 0.6, 4.2));
        W.edge = st.add(K.server({ at: [3.6, 0, 0.6], label: '⚡ CDN edge', h: 1.5, stripe: C.yellow }));
        st.add(K.at(K.zone(4.6, 5.2, C.orange, { label: '🏭 Origin data centre', lz: -2.8, opacity: 0.2, floor: 'tile' }), 8.6, 0, 0.3));
        W.app = st.add(K.server({ at: [7.8, 0, 0.2], label: '⚙️ app server', stripe: C.orange }));
        W.db = st.add(K.db({ at: [9.8, 0, 0.4], label: '🗄️ database' }));
        W.nb = st.add(K.phone({ at: [-6.8, 0, 4.4], label: '📱 neighbour', screen: '🙂' }));
        const y = 0.08;
        W.wifi = K.curve([-9.6, 0.5, 0.6], [-7.2, 0.4, 0.6], { arc: 0.8 });
        W.cHome = st.add(K.cable([-6.7, y, 0.6], [-4.6, y, 0.6], { color: C.purple }));
        W.cDns = st.add(K.cable([-3.9, y, -0.1], [-3.9, y, -2.3], { color: C.mint }));
        W.cSea = st.add(K.cable([-3.2, y, 0.6], [3.1, y, 0.6], { color: C.yellow, r: 0.07, points: [[0.1, 0.05, 1.2]] }));
        W.cOrig = st.add(K.cable([4.1, y, 0.6], [7.3, y, 0.3], { color: C.orange }));
        W.cDb = st.add(K.cable([8.3, y, 0.3], [9.3, y, 0.4], { color: C.orange }));
        W.cNb = st.add(K.cable([-6.6, y, 4.1], [-4.4, y, 1.0], { color: C.pink }));
        W.toEdge = [W.wifi, W.cHome, W.cSea];
        W.fromEdge = [[W.cSea, true], [W.cHome, true], [W.wifi, true]];
        return W;
      },
      steps: [
        {
          chip: '1 · Press Enter', title: 'You press Enter ⌨️', cam: [-8.6, 4.5, 6.5], look: [-8.8, 0.7, 0.6], dur: 8,
          text: 'You type <code>cats.example</code> and press Enter. First, the browser checks its <b>own memory</b>: "Do I already have this page or its address saved?" Not this time — off we go!',
          async run(s, W) {
            s.undoLater(() => K.setScreen(W.lap, '🙂'));
            await s.loop(async () => {
              for (const t of ['c', 'cat', 'cats.ex', 'cats.example', 'cats.example ⏎']) { K.setScreen(W.lap, t, '#2a2f55'); await s.sleep(0.45); }
              const l = s.label('🗂️ in my cache? … no 🤷', [-10, 2.2, 0.6], { color: C.purple, size: 0.36 });
              s.log('browser cache: miss · OS DNS cache: miss');
              await s.sleep(2.2); s.remove(l);
            }, 0.4);
          }
        },
        {
          chip: '2 · DNS', title: 'Look up the address (DNS) 📖', cam: [-5.5, 7, 8], look: [-5.4, 0.6, -0.6], dur: 9,
          text: 'The laptop asks the DNS resolver: "What’s the IP for cats.example?" Big websites answer with the IP of a <b>CDN server near you</b>, not the faraway origin.',
          async run(s, W) {
            await s.loop(async () => {
              s.log('❓ cats.example A?');
              await s.send({ color: C.sky, label: '❓ cats.example' }, [W.wifi, W.cHome, W.cDns], { speed: 6 });
              s.log('✅ 198.51.100.9 (the CDN edge closest to you)', '#2fd6a0');
              await s.send({ color: C.mint, label: '✅ 198.51.100.9' }, [[W.cDns, true], [W.cHome, true], [W.wifi, true]], { speed: 6 });
            }, 0.6);
          }
        },
        {
          chip: '3 · TCP', title: 'Knock knock: TCP handshake 🤝', dur: 9,
          text: 'Now the laptop opens a connection to the CDN edge: <b>SYN → SYN-ACK → ACK</b>. Every arrow crosses the ocean cable, so distance = time. (With HTTP/3, this step merges with the next one!)',
          async run(s, W) {
            await s.loop(async () => {
              s.log('→ SYN'); await s.send({ color: C.sky, label: 'SYN' }, W.toEdge, { speed: 9 });
              s.log('← SYN-ACK'); await s.send({ color: C.mint, label: 'SYN-ACK' }, W.fromEdge, { speed: 9 });
              s.log('→ ACK ✅ connected'); await s.send({ color: C.sky, label: 'ACK' }, W.toEdge, { speed: 9 });
            }, 0.6);
          }
        },
        {
          chip: '4 · TLS', title: 'Secret handshake: TLS 🔐', dur: 10,
          text: 'The server shows its <b>certificate</b> 📜 (an ID card signed by a trusted authority) so you know it’s really cats.example. Both sides then agree on secret keys. From now on, everything is <b>encrypted</b> — the 🔒 in your address bar.',
          async run(s, W) {
            s.undoLater(() => K.setScreen(W.lap, '🙂'));
            await s.loop(async () => {
              K.setScreen(W.lap, '🔓');
              s.log('→ ClientHello (here are my key ideas 🔑)');
              await s.send({ color: C.purple, label: '👋 ClientHello' }, W.toEdge, { speed: 9 });
              s.log('← ServerHello + 📜 certificate + key share');
              const cert = s.add(K.cert({}));
              await s.send({}, W.fromEdge, { obj: cert, keep: true, speed: 9 });
              s.label('✅ certificate valid', [-10, 2.2, 0.6], { color: C.mint, size: 0.36 });
              s.remove(cert);
              s.log('→ Finished 🔑  — keys agreed, encryption on');
              await s.send({ color: C.purple, label: '🔑 Finished', lock: true }, W.toEdge, { speed: 9 });
              K.setScreen(W.lap, '🔒');
              await s.sleep(1.5);
              s.temps.filter(o => o.isSprite).forEach(o => s.remove(o));
            }, 0.6);
          }
        },
        {
          chip: '5 · HTTP + server', title: 'Ask for the page; the server gets to work 🏭', cam: [3, 8.5, 11], look: [4, 0.6, 0.4], dur: 13,
          text: 'The encrypted request <b>GET /</b> reaches the CDN edge. It doesn’t have a copy yet (<b>cache MISS</b>), so it asks the <b>origin</b>. The app server runs code, asks the <b>database</b> for the cat list, builds the HTML and sends it back. The edge keeps a copy for next time 📦.',
          async run(s, W) {
            await s.loop(async () => {
              await s.send({ color: C.orange, label: '📨 GET /', lock: true }, W.toEdge, { speed: 9 });
              const m = s.label('😕 cache MISS', [3.6, 2.6, 0.6], { color: C.red, size: 0.36 });
              s.log('edge: MISS → ask origin');
              await s.send({ color: C.orange, label: 'GET /' }, [W.cOrig], { speed: 5 }); s.remove(m);
              s.pulse(W.app, 0.06);
              s.log('app: SELECT * FROM cats …');
              await s.send({ color: C.purple, label: '🔎 query', size: 0.26 }, [W.cDb], { speed: 3 });
              await s.send({ color: C.purple, label: '🐱🐱🐱', size: 0.26 }, [[W.cDb, true]], { speed: 3 });
              s.log('app: build HTML → 200 OK');
              await s.send({ color: C.mint, label: '📄 200 OK' }, [[W.cOrig, true]], { speed: 5 });
              const c = s.label('📦 cached copy saved', [3.6, 2.6, 0.6], { color: C.mint, size: 0.36 });
              await s.sleep(1.2); s.remove(c);
            }, 0.6);
          }
        },
        {
          chip: '6 · Response', title: 'The page flies back in pieces 📦', dur: 10,
          text: 'The response is chopped into many packets: <b>HTML</b>, then <b>CSS</b> (style), <b>JavaScript</b> (behaviour) and <b>images</b>. They travel back across the ocean, through your ISP and Wi-Fi, and get reassembled in order.',
          async run(s, W) {
            const kinds = [['📄 HTML', C.mint], ['🎨 CSS', C.pink], ['⚙️ JS', C.yellow], ['🖼️ img', C.sky], ['🖼️ img', C.sky], ['🔤 font', C.purple]];
            await s.loop(async () => {
              for (const [t, c] of kinds) { if (!s.alive) return; s.send({ color: c, label: t, size: 0.3 }, W.fromEdge, { speed: 8 }); await s.sleep(0.35); }
              await s.sleep(2);
            }, 0.3);
          }
        },
        {
          chip: '7 · Render', title: 'The browser builds the page 🎨', cam: [-8.8, 3.6, 5.6], look: [-9.4, 0.8, 0.6], dur: 9,
          text: 'The browser reads the HTML into a tree (the <b>DOM</b>), applies CSS, runs JavaScript, works out where everything goes (<b>layout</b>) and <b>paints</b> the pixels. Ta-da — cats! 🐱',
          async run(s, W) {
            s.undoLater(() => K.setScreen(W.lap, '🙂'));
            await s.loop(async () => {
              for (const [t, l] of [['📄', 'HTML → DOM tree 🌳'], ['🎨', '+ CSS styles'], ['⚙️', 'run JavaScript'], ['📐', 'layout: where does it go?'], ['🐱', 'paint! 🎉']]) {
                if (!s.alive) return;
                K.setScreen(W.lap, t); s.log(l); await s.sleep(0.9);
              }
              await s.sleep(1.6);
            }, 0.3);
          }
        },
        {
          chip: '8 · Cache HIT', title: 'Next visitor: served from nearby ⚡', cam: [-1, 8, 12], look: [-1.5, 0.6, 1], dur: 11,
          text: 'Your neighbour opens the same page. The CDN edge already has a copy (<b>cache HIT</b>), so the origin far away isn’t even asked. Shorter trip, less work: <b>faster for users, cheaper for the website</b>.',
          async run(s, W) {
            s.undoLater(() => K.setScreen(W.nb, '🙂'));
            await s.loop(async () => {
              K.setScreen(W.nb, '⏳');
              await s.send({ color: C.orange, label: '📨 GET /' }, [W.cNb, W.cSea], { speed: 9 });
              const h = s.label('🎯 cache HIT!', [3.6, 2.6, 0.6], { color: C.mint, size: 0.4 });
              s.log('edge: HIT → answer immediately (origin not needed)', '#2fd6a0');
              await s.send({ color: C.mint, label: '🐱 page' }, [[W.cSea, true], [W.cNb, true]], { speed: 9 });
              K.setScreen(W.nb, '🐱'); s.remove(h);
              s.log('⏱ first visit ≈ 180 ms · cached visit ≈ 40 ms');
              await s.sleep(1.4);
            }, 0.5);
          }
        }
      ]
    },

    quiz: [
      { q: 'What is the very first network step when you visit a new website?', o: ['Render the page', 'DNS lookup', 'Download images', 'TLS handshake'], a: 1, why: 'You need the IP address before you can connect — that is DNS.' },
      { q: 'What does the 🔒 (TLS) give you?', o: ['Faster downloads only', 'Encryption and proof you’re talking to the real site', 'More storage', 'A free domain'], a: 1, why: 'TLS encrypts the traffic and the certificate proves the server’s identity.' },
      { q: 'Why do CDNs make websites faster?', o: ['They make cables thicker', 'They keep copies close to users, so trips are shorter', 'They delete images', 'They turn off security'], a: 1, why: 'Shorter distance = lower latency, and the origin does less work.' },
      { q: 'What does status code 404 mean?', o: ['OK', 'Moved', 'Not found', 'Server exploded'], a: 2, why: '404 = nothing at that address. 500 is the server error one 💥.' }
    ]
  });
})();
