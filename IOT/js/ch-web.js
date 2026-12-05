/* Extra chapter: Talking to browsers and phones — HTTP, REST, WebSockets, BLE */
(function () {
  IOT.add({
    id: 'c28', n: 14.5, color: 'pink', level: 'Intermediate → Advanced', short: 'Web, apps & BLE', title: 'Talking to browsers and phones: HTTP, WebSockets and Bluetooth',
    sub: 'serve a web page from the ESP32, build a small REST API, push live data, and pair with a phone over BLE', tag: 'browser · board · phone',
    html: `
${IOT.kid('<b>HTTP</b> is like asking a shop assistant a question: you ask, they answer, done — ask again for news. A <b>WebSocket</b> is a phone call that stays open, so either side can talk any time. <b>Bluetooth LE</b> is a whisper to a friend standing right next to you — no router, no internet.')}
<div data-stage></div>
<h3>Play the browser: send an HTTP request</h3>
<div class="two">
  <div class="widget" style="--c:var(--pink)"><h4>Request builder</h4>
    <div class="pill-row" id="htM"><button class="pill on" type="button" data-m="GET">GET</button><button class="pill" type="button" data-m="POST">POST</button><button class="pill" type="button" data-m="DELETE">DELETE</button></div>
    <div class="ctl"><label for="htP">Path</label><select id="htP"><option>/</option><option selected>/api/temp</option><option>/api/led</option><option>/secret</option><option>/banana</option></select></div>
    <div class="ctl"><label for="htB">Body</label><input type="text" id="htB" value='{"on": true}' autocomplete="off" spellcheck="false"></div>
    <p><button class="btn" type="button" id="htGo">Send ➜</button></p>
  </div>
  <div><pre class="term" id="htOut" aria-live="polite"></pre></div>
</div>
<div class="grid g4">
  <div class="sticky" style="--s:var(--green-s)"><h4>2xx — yay</h4><code>200 OK</code>, <code>201 Created</code></div>
  <div class="sticky" style="--s:var(--yellow-s)"><h4>4xx — your mistake</h4><code>400</code> bad request, <code>401</code> who are you?, <code>404</code> not found, <code>405</code> wrong method</div>
  <div class="sticky" style="--s:var(--pink-s)"><h4>5xx — server’s mistake</h4><code>500</code> the board’s code crashed or failed</div>
  <div class="sticky" style="--s:var(--blue-s)"><h4>REST</h4>Nouns in the path (<code>/api/led</code>), verbs as methods: GET reads, POST/PUT changes, DELETE removes.</div>
</div>
<h3>Ways to keep a screen up to date</h3>
<div class="tbl scroll"><table class="stack"><thead><tr><th>Method</th><th>Who starts talking</th><th>Best for</th><th>Watch out</th></tr></thead><tbody>
  <tr><td data-l="Method"><b>HTTP request</b></td><td data-l="Starts">browser / app asks</td><td data-l="Best for">settings pages, buttons, one-off readings</td><td data-l="Watch out">no news until you ask again</td></tr>
  <tr><td data-l="Method"><b>Polling</b></td><td data-l="Starts">asks every N seconds</td><td data-l="Best for">simple dashboards</td><td data-l="Watch out">lots of “nothing new” traffic and lag</td></tr>
  <tr><td data-l="Method"><b>WebSocket</b></td><td data-l="Starts">either side, any time</td><td data-l="Best for">live gauges, games, remote control</td><td data-l="Watch out">a few open sockets eat ESP32 RAM</td></tr>
  <tr><td data-l="Method"><b>MQTT</b></td><td data-l="Starts">publish/subscribe via a broker</td><td data-l="Best for">many devices, cloud, automations</td><td data-l="Watch out">needs a broker (see <a data-ch="c14"></a>)</td></tr>
  <tr><td data-l="Method"><b>BLE</b></td><td data-l="Starts">phone connects, board notifies</td><td data-l="Best for">setup, wearables, no Wi-Fi around</td><td data-l="Watch out">range ~10–30 m; one phone at a time is typical</td></tr>
</tbody></table></div>
<h3>Bluetooth LE: services and characteristics</h3>
<div class="flow">
  <div class="box" style="--c:var(--purple)"><b>Advertise</b>“I’m ESP32-Plant!”</div><div class="arrow">→</div>
  <div class="box" style="--c:var(--blue)"><b>Scan</b>phone lists nearby devices</div><div class="arrow">→</div>
  <div class="box" style="--c:var(--teal)"><b>Connect</b>a private link</div><div class="arrow">→</div>
  <div class="box" style="--c:var(--green)"><b>Discover</b>services &amp; characteristics</div><div class="arrow">→</div>
  <div class="box" style="--c:var(--pink)"><b>Read / write / notify</b>exchange values</div>
</div>
<div class="two">
  <div class="card" style="--c:var(--purple)"><h4>A device is a tiny filing cabinet</h4><p class="small"><b>Service</b> = a drawer (e.g. <code>0x181A</code> Environmental Sensing, <code>0x180F</code> Battery).<br><b>Characteristic</b> = a labelled card inside (e.g. <code>0x2A6E</code> Temperature, <code>0x2A19</code> Battery Level).<br>Each card says what you may do: <b>read</b>, <b>write</b>, or <b>notify</b> (the board pushes new values). Standard numbers mean any app understands them; your own ideas get long 128-bit UUIDs.</p></div>
  <div class="card" style="--c:var(--teal)"><h4>Handy tricks</h4><p class="small"><b>mDNS</b>: reach the board as <code>http://esp32.local</code> instead of an IP. <b>Web Bluetooth</b>: Chrome can talk BLE straight from a web page. <b>nRF Connect</b> (free app) shows every service and characteristic — perfect for debugging. Keep web pages tiny and store them in the board’s flash (LittleFS).</p></div>
</div>
${IOT.tabs([
  { t: 'ESP32 web server + REST', h: IOT.code('rest_server.ino', `<span class="k">#include</span> <span class="s">&lt;WiFi.h&gt;</span>
<span class="k">#include</span> <span class="s">&lt;WebServer.h&gt;</span>
<span class="k">#include</span> <span class="s">&lt;ESPmDNS.h&gt;</span>
WebServer server(<span class="n">80</span>);
<span class="k">bool</span> led = <span class="k">false</span>;

<span class="k">void</span> <span class="f">setup</span>() {
  <span class="f">pinMode</span>(<span class="n">2</span>, OUTPUT);
  WiFi.<span class="f">begin</span>(<span class="s">"MyWiFi"</span>, <span class="s">"password"</span>);
  <span class="k">while</span> (WiFi.<span class="f">status</span>() != WL_CONNECTED) <span class="f">delay</span>(<span class="n">200</span>);
  MDNS.<span class="f">begin</span>(<span class="s">"esp32"</span>);                          <span class="c">// → http://esp32.local</span>
  server.<span class="f">on</span>(<span class="s">"/api/temp"</span>, HTTP_GET, [] {
    server.<span class="f">send</span>(<span class="n">200</span>, <span class="s">"application/json"</span>, <span class="s">"{\\"temp\\":"</span> + String(<span class="f">readTemp</span>(), <span class="n">1</span>) + <span class="s">"}"</span>);
  });
  server.<span class="f">on</span>(<span class="s">"/api/led"</span>, HTTP_POST, [] {
    led = server.<span class="f">arg</span>(<span class="s">"plain"</span>).<span class="f">indexOf</span>(<span class="s">"true"</span>) >= <span class="n">0</span>;   <span class="c">// tiny JSON check</span>
    <span class="f">digitalWrite</span>(<span class="n">2</span>, led);
    server.<span class="f">send</span>(<span class="n">200</span>, <span class="s">"application/json"</span>, led ? <span class="s">"{\\"led\\":true}"</span> : <span class="s">"{\\"led\\":false}"</span>);
  });
  server.<span class="f">onNotFound</span>([] { server.<span class="f">send</span>(<span class="n">404</span>, <span class="s">"text/plain"</span>, <span class="s">"nope"</span>); });
  server.<span class="f">begin</span>();
}
<span class="k">void</span> <span class="f">loop</span>() { server.<span class="f">handleClient</span>(); }`) },
  { t: 'Browser WebSocket', h: IOT.code('dashboard.js — runs in the web page', `<span class="k">const</span> ws = <span class="k">new</span> <span class="f">WebSocket</span>(<span class="s">"ws://esp32.local/ws"</span>);
ws.onmessage = (e) => {                     <span class="c">// the board pushes whenever it likes</span>
  <span class="k">const</span> d = JSON.<span class="f">parse</span>(e.data);
  document.<span class="f">querySelector</span>(<span class="s">"#temp"</span>).textContent = d.temp + <span class="s">" °C"</span>;
};
ledButton.onclick = () => ws.<span class="f">send</span>(JSON.<span class="f">stringify</span>({ led: <span class="k">true</span> }));
<span class="c">// on the ESP32: ESPAsyncWebServer's AsyncWebSocket, or the "WebSockets" library</span>`) },
  { t: 'BLE notify (NimBLE)', h: IOT.code('ble_temp.ino — NimBLE-Arduino 1.x', `<span class="k">#include</span> <span class="s">&lt;NimBLEDevice.h&gt;</span>
NimBLECharacteristic* tempChar;

<span class="k">void</span> <span class="f">setup</span>() {
  NimBLEDevice::<span class="f">init</span>(<span class="s">"ESP32-Plant"</span>);                 <span class="c">// the name phones will see</span>
  NimBLEServer* server = NimBLEDevice::<span class="f">createServer</span>();
  NimBLEService* env = server-><span class="f">createService</span>(<span class="s">"181A"</span>);  <span class="c">// Environmental Sensing</span>
  tempChar = env-><span class="f">createCharacteristic</span>(<span class="s">"2A6E"</span>, NIMBLE_PROPERTY::READ | NIMBLE_PROPERTY::NOTIFY);
  env-><span class="f">start</span>();
  NimBLEDevice::<span class="f">getAdvertising</span>()-><span class="f">addServiceUUID</span>(<span class="s">"181A"</span>);
  NimBLEDevice::<span class="f">getAdvertising</span>()-><span class="f">start</span>();         <span class="c">// "I'm here!"</span>
}
<span class="k">void</span> <span class="f">loop</span>() {
  <span class="k">int16_t</span> t = <span class="f">readTemp</span>() * <span class="n">100</span>;                  <span class="c">// 0x2A6E is °C × 100</span>
  tempChar-><span class="f">setValue</span>(t);
  tempChar-><span class="f">notify</span>();                                  <span class="c">// push to the phone</span>
  <span class="f">delay</span>(<span class="n">1000</span>);
}`) }
])}
${IOT.quiz([
  { q: 'A dashboard asks the board “anything new?” every second. This is called…', o: ['Polling', 'Notifying', 'Advertising'], a: 0, why: 'Polling is simple but wasteful. A WebSocket or MQTT lets the board push news the moment it happens.' },
  { q: 'Your browser gets “404” from the ESP32. What does it mean?', o: ['That path doesn’t exist on the server', 'The board is out of battery', 'Everything worked'], a: 0, why: '4xx means the request was wrong; 404 = not found. Check the path spelling.' },
  { q: 'Where does a BLE temperature value live?', o: ['In a characteristic inside a service', 'In a cookie', 'In the Wi-Fi password'], a: 0, why: 'Services group characteristics. The phone reads it or subscribes to notifications.' }
])}`,
    init(sec) {
      const q = (s) => sec.querySelector(s);
      let method = 'GET', led = false;
      const temp = () => (22.8 + Math.random() * 1.4).toFixed(1);
      const send = () => {
        const path = q('#htP').value, body = q('#htB').value.trim();
        let st = '200 OK', type = 'application/json', res = '';
        if (method === 'DELETE' || (method === 'POST' && path !== '/api/led')) { st = '405 Method Not Allowed'; type = 'text/plain'; res = `${method} is not allowed on ${path}`; }
        else if (path === '/secret') { st = '401 Unauthorized'; type = 'text/plain'; res = 'Who are you? Send a password or token first.'; }
        else if (path === '/banana') { st = '404 Not Found'; type = 'text/plain'; res = 'nope'; }
        else if (path === '/') { type = 'text/html'; res = '<!doctype html><h1>Plant monitor</h1>\n<p id="temp">…</p><button>LED</button>'; }
        else if (path === '/api/temp') res = `{"temp": ${temp()}, "hum": ${45 + Math.floor(Math.random() * 10)}}`;
        else if (path === '/api/led' && method === 'GET') res = `{"led": ${led}}`;
        else { try { const j = JSON.parse(body || '{}'); if (typeof j.on !== 'boolean') throw 0; led = j.on; st = '200 OK'; res = `{"ok": true, "led": ${led}}`; } catch (e) { st = '400 Bad Request'; res = '{"error": "send JSON like {\\"on\\": true}"}'; } }
        const reqBody = method === 'POST' ? body : '';
        const req = `${method} ${path} HTTP/1.1\nHost: esp32.local${reqBody ? `\nContent-Type: application/json\nContent-Length: ${reqBody.length}\n\n${reqBody}` : ''}`;
        const ok = st.startsWith('2');
        q('#htOut').innerHTML = `<span style="color:#9aa3c9">→ request</span>\n${IOT.esc(req)}\n\n<span style="color:#9aa3c9">← response</span>\n<b style="color:${ok ? '#35e094' : '#ff6b7f'}">HTTP/1.1 ${st}</b>\nContent-Type: ${type}\n\n${IOT.esc(res)}`;
      };
      q('#htM').addEventListener('click', (e) => { const p = e.target.closest('.pill'); if (!p) return; method = p.dataset.m; q('#htM').querySelectorAll('.pill').forEach((x) => x.classList.toggle('on', x === p)); q('#htB').disabled = method !== 'POST'; send(); });
      q('#htGo').addEventListener('click', send); q('#htP').addEventListener('change', send);
      q('#htB').disabled = true; send();
    },
    scene(ctx) {
      const { C, THREE } = ctx;
      ctx.box(20, 0.2, 10, C.cream, { y: -0.1 });
      const S = { page: 'blank', temp: 23.4, led: false, log: [], phone: 'off', reqs: 0, news: 0 };
      /* laptop with a live browser */
      const lap = ctx.group({ x: -6.3, z: 0.6, ry: 0.35 });
      ctx.box(3.4, 0.14, 2.2, C.dark, { parent: lap, y: 0.07 });
      const lid = ctx.group({ parent: lap, y: 0.14, z: -1.05, rx: -0.2 });
      ctx.box(3.4, 2.2, 0.1, C.dark, { parent: lid, y: 1.1 });
      const scr = ctx.canvasPlane(3.15, 1.98, 520, 326, (g, W, H) => {
        g.fillStyle = '#f4f6fb'; g.fillRect(0, 0, W, H);
        g.fillStyle = '#dde2ee'; g.fillRect(0, 0, W, 40); g.fillStyle = '#ffffff'; g.fillRect(70, 7, W - 90, 26);
        g.fillStyle = '#3a3f55'; g.font = '500 17px JetBrains Mono, monospace'; g.fillText('http://esp32.local', 82, 26);
        [['#ff5f57', 14], ['#febc2e', 34], ['#28c840', 54]].forEach(([c, x]) => { g.fillStyle = c; g.beginPath(); g.arc(x, 20, 6, 0, 7); g.fill(); });
        if (S.page === 'blank') { g.fillStyle = '#9aa0b4'; g.font = '600 22px Patrick Hand, cursive'; g.fillText('waiting for the page…', 150, 180); return; }
        g.fillStyle = '#1f2335'; g.font = '700 28px Patrick Hand, cursive'; g.fillText('Plant monitor', 20, 82);
        g.font = '700 64px JetBrains Mono, monospace'; g.fillStyle = '#ff3d7f'; g.fillText(S.temp.toFixed(1) + '°', 20, 160);
        g.fillStyle = S.led ? '#19c37d' : '#c9ced6'; g.fillRect(300, 110, 180, 52); g.fillStyle = '#fff'; g.font = '700 24px JetBrains Mono, monospace'; g.fillText(S.led ? 'LED: ON' : 'LED: OFF', 322, 145);
        g.fillStyle = '#5c6386'; g.font = '500 16px JetBrains Mono, monospace';
        S.log.slice(-5).forEach((l, i) => g.fillText(l, 20, 210 + i * 22));
      }, { parent: lid, y: 1.1, z: 0.055 });
      /* router */
      const router = KIT.router(ctx, { x: -1.6, z: -2.6, s: 1.1 });
      /* ESP32 + sensor */
      const esp = KIT.esp32(ctx, { x: 2.4, z: 0.4, s: 0.85 });
      KIT.module(ctx, { x: 2.0, z: 2.4, pcb: C.purple, w: 1.1, d: 0.9, part: 'chip', label: 'BME280', pins: 4 });
      ctx.wire([[2.0, 0.2, 1.95], [2.0, 0.4, 1.6], [1.9, 0.25, 1.4]], C.purple, { r: 0.035 });
      /* phone */
      const phone = ctx.phone({ x: 7.2, z: 0.9, ry: -0.35, s: 1.5, draw: (g, W, H) => {
        g.fillStyle = '#10131f'; g.fillRect(0, 0, W, H);
        g.fillStyle = '#cfd5ff'; g.font = '700 15px Patrick Hand, cursive'; g.fillText(S.phone === 'conn' ? 'ESP32-Plant' : 'Bluetooth', 10, 22);
        if (S.phone === 'off') { g.fillStyle = '#5c6386'; g.font = '14px Patrick Hand'; g.fillText('not scanning', 18, 120); return; }
        if (S.phone === 'scan') {
          g.fillStyle = '#5c6386'; g.font = '13px JetBrains Mono, monospace'; g.fillText('scanning…', 10, 44);
          [['ESP32-Plant', '-62'], ['Headphones', '-80'], ['TV', '-88']].forEach(([n, r], i) => { g.fillStyle = i ? '#1a1f33' : '#2b3152'; g.fillRect(6, 56 + i * 40, W - 12, 34); g.fillStyle = i ? '#7a81a8' : '#35e094'; g.font = '600 13px JetBrains Mono, monospace'; g.fillText(n, 12, 77 + i * 40); g.fillText(r, W - 36, 77 + i * 40); });
          return;
        }
        g.fillStyle = '#7a81a8'; g.font = '12px JetBrains Mono, monospace'; g.fillText('0x181A › 0x2A6E', 10, 44);
        g.fillStyle = '#35e094'; g.font = '700 38px JetBrains Mono, monospace'; g.fillText(S.temp.toFixed(1), 10, 120); g.font = '700 18px JetBrains Mono'; g.fillText('°C', 92, 120);
        g.fillStyle = '#7a81a8'; g.font = '12px JetBrains Mono, monospace'; g.fillText('notify ✓ live', 10, 160);
      } });
      /* wireless paths */
      const ghost = (cv, col, r = 0.03, op = 0.35) => { const m = new THREE.Mesh(new THREE.TubeGeometry(cv, 90, r, 8), ctx.basic(col, { transparent: true, opacity: op, depthWrite: false })); ctx.scene.add(m); return m; };
      const web = ctx.curve([[-5.9, 1.5, 0.2], [-3.9, 2.4, -1.4], [-1.6, 1.25, -2.6], [0.6, 2.2, -1.5], [2.3, 0.75, 0.1]]);
      const ble = ctx.curve([[3.2, 0.75, 0.4], [5.1, 2.1, 0.9], [6.8, 1.4, 0.9]]);
      ghost(web, C.blue); const bleLine = ghost(ble, C.purple); bleLine.visible = false;
      const pipe = ghost(web, C.pink, 0.16, 0.22); pipe.visible = false;
      const rings = [0, 1, 2].map(() => ctx.ring(0.6, C.purple, { w: 0.07, op: 0.6, x: 2.4, y: 0.5, z: 0.4 }));
      rings.forEach((r) => (r.visible = false));
      /* labels */
      const pool = [0, 1, 2, 3, 4].map(() => ctx.label([0, 0, 0], '', { cls: '', dy: 0.35, hidden: true }));
      let pi = 0;
      const pk = (cv, col, text, o = {}) => {
        const L = pool[pi++ % pool.length];
        const m = ctx.send(cv, { color: col, dur: o.dur || 1.5, reverse: o.back, size: 0.16, onArrive: () => { L.show(false); o.done && o.done(); } });
        L.target = m; L.el.style.setProperty('--lc', o.lc || 'var(--blue)'); L.set(`<b>${text}</b>`).show(true);
      };
      const N = {
        lap: ctx.label(lap, '<b>browser</b><small>the client</small>', { dy: 3.0, color: 'var(--blue)' }),
        router: ctx.label(router, '<b>Wi-Fi router</b>', { dy: 1.3, color: 'var(--ink)' }),
        esp: ctx.label(esp, '<b>ESP32 web server</b><small>port 80</small>', { dy: 1.2, color: 'var(--pink)' }),
        phone: ctx.label(phone, '<b>phone app</b>', { dy: 2.7, color: 'var(--purple)' }),
        info: ctx.label([0, 3.5, -1.2], '', { color: 'var(--pink)', hidden: true }),
        gatt: ctx.label([4.6, 2.6, 0.4], '<b>Service 0x181A</b><small>└ Temperature 0x2A6E · read, notify</small>', { color: 'var(--purple)', hidden: true })
      };
      const redraw = () => { scr.redraw(); phone.screen.redraw(); };
      const logl = (t) => { S.log.push(t); if (S.log.length > 5) S.log.shift(); };
      /* scripted scenes */
      let tok = 0;
      const timers = []; // scene-time timers: they pause when the model is off screen
      const after = (s, fn, my) => timers.push({ at: ctx.t + s, fn, my });
      const run = (mode) => {
        const my = ++tok;
        pipe.visible = false; bleLine.visible = false; rings.forEach((r) => (r.visible = mode === 'adv' || mode === 'notify')); N.gatt.show(mode === 'notify'); N.info.show(false);
        S.phone = mode === 'adv' ? 'scan' : mode === 'notify' ? 'conn' : 'off'; redraw();
        if (mode === 'get') {
          const loop = () => { if (my !== tok) return; logl('GET /api/temp'); redraw();
            pk(web, C.blue, 'GET /api/temp', { done: () => pk(web, C.green, '200 {"temp":' + S.temp.toFixed(1) + '}', { back: true, lc: 'var(--green)', done: () => { if (my !== tok) return; S.page = 'dash'; logl('← 200 OK'); redraw(); after(1.2, loop, my); } }) }); };
          S.page = 'blank'; redraw(); loop();
        }
        if (mode === 'post') {
          S.page = 'dash';
          const loop = () => { if (my !== tok) return; const on = !S.led; logl(`POST /api/led {"on":${on}}`); redraw();
            pk(web, C.orange, `POST /api/led {"on":${on}}`, { lc: 'var(--orange)', done: () => { S.led = on; esp.blueLed.set(on); redraw(); pk(web, C.green, '200 {"led":' + on + '}', { back: true, lc: 'var(--green)', done: () => { logl('← 200 OK'); redraw(); after(1.4, loop, my); } }); } }); };
          loop();
        }
        if (mode === 'poll') {
          S.page = 'dash'; S.reqs = 0; S.news = 0; N.info.show(true);
          const loop = () => { if (my !== tok) return; S.reqs++; const news = S.reqs % 5 === 0; if (news) S.news++;
            N.info.set(`<b>${S.reqs} requests · ${S.news} had news</b><small>polling every second</small>`);
            pk(web, C.blue, 'anything new?', { dur: 1.0, done: () => pk(web, news ? C.green : C.gray, news ? 'yes! 23.6°' : 'no change', { back: true, dur: 1.0, lc: news ? 'var(--green)' : 'var(--muted)' }) }); after(0.9, loop, my); };
          loop();
        }
        if (mode === 'ws') {
          S.page = 'dash'; N.info.show(true).set('<b>one connection stays open</b><small>the board talks first</small>');
          pk(web, C.purple, 'Upgrade: websocket', { lc: 'var(--purple)', done: () => pk(web, C.purple, '101 Switching Protocols', { back: true, lc: 'var(--purple)', done: () => {
            if (my !== tok) return; pipe.visible = true;
            const loop = () => { if (my !== tok) return; S.temp = 23 + Math.random() * 1.5; pk(web, C.pink, `push: ${S.temp.toFixed(1)}°`, { back: true, dur: 1.1, lc: 'var(--pink)', done: () => { logl('ws ← ' + S.temp.toFixed(1)); redraw(); } }); after(1.6 + Math.random(), loop, my); };
            loop();
          } }) });
        }
        if (mode === 'adv') { N.info.show(true).set('<b>advertising</b><small>“I’m ESP32-Plant!” ~ every 100 ms</small>'); }
        if (mode === 'notify') {
          bleLine.visible = true;
          const loop = () => { if (my !== tok) return; S.temp = 23 + Math.random() * 1.5; pk(ble, C.purple, `notify ${S.temp.toFixed(1)}°`, { dur: 1.0, lc: 'var(--purple)', done: () => redraw() }); after(1.4, loop, my); };
          loop();
        }
      };
      ctx.update((dt, t) => {
        for (let i = timers.length - 1; i >= 0; i--) if (t >= timers[i].at) { const x = timers.splice(i, 1)[0]; if (x.my === tok) x.fn(); }
        rings.forEach((r, i) => { if (!r.visible) return; const p = (t * 0.7 + i / 3) % 1; r.scale.setScalar(1 + p * 6); r.material.opacity = 0.6 * (1 - p); });
        pipe.material.opacity = 0.16 + Math.sin(t * 3) * 0.06;
      });
      [[lap, 1], [esp, 2], [router, 3], [phone, 6]].forEach(([o, k]) => ctx.onPick(o, () => ctx.goStep(k)));
      return {
        view: { target: [0.4, 1.2, -0.6], dist: 18, theta: 0, phi: 0.98 }, narrowK: 1.45,
        steps: [
          { t: 'Browser, board and phone', chip: 'Cast', d: 'The ESP32 can be a tiny <b>web server</b>: a browser on the same Wi-Fi talks to it through the router. A <b>phone</b> can also talk to it directly over <b>Bluetooth LE</b> — no router needed.', on() { run('none'); }, dur: 6 },
          { t: 'HTTP GET: ask, get an answer', chip: 'GET', d: 'The browser sends <code>GET /api/temp</code>. The board runs a small function and answers <code>200 OK</code> with JSON. Then the line is quiet until the browser asks again.', on() { run('get'); }, view: { target: [-2.0, 1.4, -0.6], dist: 13, theta: 0.1, phi: 0.95 }, dur: 9 },
          { t: 'POST: change something', chip: 'POST', d: '<code>POST /api/led</code> with a body <code>{"on":true}</code> asks the board to <b>do</b> something. It switches the LED and answers with the new state.', on() { run('post'); }, view: { target: [-1.2, 1.4, -0.4], dist: 13, theta: 0.15, phi: 0.95 }, dur: 9 },
          { t: 'Polling: “anything new?”', chip: 'Polling', d: 'To show live data with plain HTTP, the page must keep asking. Most answers are “no change” — wasted traffic and a delay before real news shows up.', on() { run('poll'); }, view: { target: [-1.6, 1.4, -0.8], dist: 13, theta: 0, phi: 0.95 }, dur: 9 },
          { t: 'WebSocket: keep the line open', chip: 'WebSocket', d: 'One special request <b>upgrades</b> the connection to a WebSocket. The pipe stays open, so the board can <b>push</b> new readings the instant they change.', on() { run('ws'); }, view: { target: [-1.6, 1.4, -0.8], dist: 13, theta: 0, phi: 0.95 }, dur: 10 },
          { t: 'BLE: advertising', chip: 'Advertise', d: 'Over Bluetooth LE the board <b>advertises</b> its name many times a second. The phone scans and lists every device nearby, with signal strength in dBm.', on() { run('adv'); }, view: { target: [4.8, 1.2, 0.6], dist: 10, theta: -0.1, phi: 0.95 }, dur: 7 },
          { t: 'BLE: connect and notify', chip: 'Notify', d: 'After connecting, the phone finds the <b>Environmental Sensing</b> service and subscribes to its <b>Temperature</b> characteristic. Each new value is pushed as a <b>notification</b>.', on() { run('notify'); }, view: { target: [4.8, 1.4, 0.6], dist: 10, theta: -0.1, phi: 0.95 }, dur: 9 }
        ]
      };
    }
  });
})();
