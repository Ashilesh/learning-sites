/* Chapter 14: MQTT and other IoT protocols */
(function () {
  const SUBS = [
    ['Phone app', 'home/#', 'pink'], ['Kitchen display', 'home/kitchen/+', 'orange'], ['Temperature logger', '+/+/temp', 'green'],
    ['Garden app', 'garden/#', 'teal'], ['Alarm siren', 'home/+/smoke', 'red']
  ];
  const TOPICS = ['home/kitchen/temp', 'home/kitchen/smoke', 'home/livingroom/light', 'garden/bed1/temp', 'garden/bed1/moisture', 'office/desk/temp'];
  // MQTT topic-filter matching with + and #
  const match = (filter, topic) => {
    const f = filter.split('/'), t = topic.split('/');
    for (let i = 0; i < f.length; i++) {
      if (f[i] === '#') return true;
      if (i >= t.length) return false;
      if (f[i] !== '+' && f[i] !== t[i]) return false;
    }
    return f.length === t.length;
  };
  IOT.match = match;

  const proto = [
    ['MQTT', 'TCP (or WebSocket)', 'publish / subscribe via broker', '2-byte minimum header', 'telemetry and commands for many devices'],
    ['HTTP / REST', 'TCP', 'request / response', 'hundreds of bytes of headers', 'occasional uploads, web APIs, webhooks'],
    ['WebSocket', 'TCP', 'two-way stream', 'small after the handshake', 'live browser dashboards (MQTT can ride on it)'],
    ['CoAP', 'UDP', 'request / response + observe', '4-byte header', 'tiny battery devices, Thread networks'],
    ['AMQP', 'TCP', 'queues and exchanges', 'larger', 'business back-ends (RabbitMQ)'],
    ['LwM2M', 'CoAP / UDP', 'device management', 'small', 'remote config and firmware updates for fleets'],
    ['Modbus / OPC UA', 'serial or TCP', 'poll registers / rich models', 'varies', 'factories, PLCs, energy systems']
  ];

  IOT.add({
    id: 'c14', n: 14, color: 'purple', level: 'Intermediate → Advanced', short: 'MQTT & protocols', title: 'MQTT: the language of IoT',
    sub: 'publish, subscribe, topics, QoS, retained, last will — plus HTTP, CoAP & friends', tag: 'broker hub',
    html: `
${IOT.kid('MQTT is like a group chat with channels. A sensor <b>publishes</b> “24 °C” to the channel <code>home/kitchen/temp</code>. Anyone who <b>subscribed</b> to that channel gets a copy. In the middle sits the <b>broker</b> — a super-fast post office that delivers every message to the right people.')}
<div data-stage></div>
<div class="grid g4">
  <div class="card" style="--c:var(--purple)"><h4>Broker</h4><p class="small">The server in the middle (Mosquitto, EMQX, HiveMQ, AWS IoT Core). Receives every message and forwards it to matching subscribers.</p></div>
  <div class="card" style="--c:var(--pink)"><h4>Client</h4><p class="small">Anything that connects: an ESP32, a phone, a database. A client can publish, subscribe, or both.</p></div>
  <div class="card" style="--c:var(--green)"><h4>Topic</h4><p class="small">A text address with levels separated by <code>/</code>: <code>home/kitchen/temp</code>. Created just by using it.</p></div>
  <div class="card" style="--c:var(--orange)"><h4>Payload</h4><p class="small">The message bytes — usually a number or JSON like <code>{"t":24.6,"h":51}</code>. Up to 256 MB, but keep it tiny.</p></div>
</div>
<h3>Why everyone uses it for IoT</h3>
<div class="grid">
  <div class="sticky" style="--s:var(--purple-s)"><h4>Tiny</h4>A PUBLISH can be a 2-byte header plus topic and payload. Perfect for slow or expensive links.</div>
  <div class="sticky" style="--s:var(--green-s)"><h4>Works behind NAT</h4>Devices connect <i>out</i> to the broker and keep one connection open, so commands can come back down.</div>
  <div class="sticky" style="--s:var(--pink-s)"><h4>Decoupled</h4>Sensors don’t know who listens. Add a new dashboard tomorrow without touching a single device.</div>
  <div class="sticky" style="--s:var(--yellow-s)"><h4>Born in the field</h4>Created in 1999 by Andy Stanford-Clark and Arlen Nipper to monitor oil pipelines over satellite. Now an OASIS standard (3.1.1 and 5.0).</div>
</div>
<div class="widget" style="--c:var(--purple)" id="mqttPlay"><h4>MQTT playground</h4>
  <div class="two" style="align-items:start">
    <div>
      <label class="small" for="mTopic">Publish to topic</label>
      <div class="pill-row" style="margin-top:4px"><input type="text" id="mTopic" list="mTopics" value="home/kitchen/temp" style="flex:1 1 220px"><datalist id="mTopics">${TOPICS.map((t) => `<option value="${t}">`).join('')}</datalist></div>
      <label class="small" for="mPay">Payload</label>
      <div class="pill-row" style="margin-top:4px"><input type="text" id="mPay" value="24.6" style="flex:1 1 120px"><label class="small" style="display:flex;align-items:center;gap:6px"><input type="checkbox" id="mRet" style="width:22px;height:22px"> retain</label></div>
      <div class="pill-row">${TOPICS.slice(0, 5).map((t) => `<button class="pill" data-t="${t}">${t}</button>`).join('')}</div>
      <button class="btn pri" id="mPub">Publish</button>
      <p class="small muted" id="mInfo" aria-live="polite">Wildcards: <code>+</code> matches exactly one level, <code>#</code> matches everything below (only at the end).</p>
    </div>
    <div id="mSubs">${SUBS.map(([n, f, c], i) => `<div class="card" data-i="${i}" style="--c:var(--${c});padding:8px 12px;margin:0 0 10px;transition:transform .2s"><b style="color:var(--${c})">${n}</b> <code>${f}</code><div class="small inbox" style="min-height:1.4em;color:var(--muted)">waiting…</div></div>`).join('')}</div>
  </div>
</div>
<h3>Topic wildcards at a glance</h3>
<div class="tbl scroll"><table><thead><tr><th>Subscription</th><th>Matches</th><th>Doesn’t match</th></tr></thead><tbody>
<tr><td><code>home/kitchen/temp</code></td><td>exactly that topic</td><td><code>home/kitchen/humidity</code></td></tr>
<tr><td><code>home/+/temp</code></td><td><code>home/kitchen/temp</code>, <code>home/attic/temp</code></td><td><code>home/kitchen/fridge/temp</code></td></tr>
<tr><td><code>home/#</code></td><td>everything under <code>home</code>, at any depth (and <code>home</code> itself)</td><td><code>garden/bed1/temp</code></td></tr>
<tr><td><code>#</code></td><td>every topic (handy for debugging, avoid in production)</td><td>topics starting with <code>$</code> such as <code>$SYS/…</code></td></tr></tbody></table></div>
<h3>Quality of Service: how sure do you need to be?</h3>
<div class="grid">
  ${[['QoS 0', 'at most once', 'Fire and forget. Fastest; a message may be lost.', 'green', [['PUBLISH', 1]]], ['QoS 1', 'at least once', 'Resent until acknowledged. May arrive twice — make handlers idempotent.', 'orange', [['PUBLISH', 1], ['PUBACK', 0]]], ['QoS 2', 'exactly once', 'Four-step handshake. Slowest; for billing-type events.', 'red', [['PUBLISH', 1], ['PUBREC', 0], ['PUBREL', 1], ['PUBCOMP', 0]]]]
    .map(([t, s, d, c, seq]) => `<div class="card" style="--c:var(--${c})"><h4>${t} <span class="note" style="font-size:20px">${s}</span></h4><svg viewBox="0 0 260 ${30 + seq.length * 34}" style="width:100%"><text x="20" y="18" font-size="14">client</text><text x="200" y="18" font-size="14">broker</text><path d="M40 24 V${24 + seq.length * 34} M220 24 V${24 + seq.length * 34}" stroke="currentColor" stroke-dasharray="4 5" stroke-width="2"/>${seq.map(([n, dir], i) => `<path d="M${dir ? 40 : 220} ${44 + i * 34} H${dir ? 214 : 46}" stroke="var(--${c})" stroke-width="3" marker-end="url(#ar14)"/><text x="130" y="${38 + i * 34}" text-anchor="middle" font-size="14">${n}</text>`).join('')}<defs><marker id="ar14" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0 L10 5 L0 10z" fill="currentColor"/></marker></defs></svg><p class="small" style="margin:0">${d}</p></div>`).join('')}
</div>
<div class="grid g2">
  <div class="card tape" style="--c:var(--blue)"><h4>Retained messages</h4><p class="small">Publish with <code>retain=true</code> and the broker keeps the <b>last</b> value for that topic. A subscriber joining later instantly gets “the light is ON” instead of waiting for the next change.</p></div>
  <div class="card tape" style="--c:var(--red)"><h4>Last Will &amp; keep-alive</h4><p class="small">At CONNECT a device leaves a “will”: <code>devices/pot-7/status = offline</code>. If it stops answering keep-alive pings (e.g. 60 s) the broker publishes the will for it. Publish <code>online</code> (retained) after connecting.</p></div>
  <div class="card tape" style="--c:var(--green)"><h4>Sessions</h4><p class="small">A <b>persistent session</b> (clean start = false) makes the broker remember subscriptions and queue QoS 1/2 messages while a device sleeps.</p></div>
  <div class="card tape" style="--c:var(--purple)"><h4>MQTT 5 extras</h4><p class="small">Reason codes, user properties, message expiry, topic aliases, request/response, and <b>shared subscriptions</b> (<code>$share/workers/jobs</code>) to load-balance across servers.</p></div>
</div>
<h3>Designing good topics</h3>
<div class="grid g2">
  <ul class="checklist card" style="--c:var(--green)"><li>Hierarchy from general to specific: <code>site/room/device/measure</code></li><li>Lower-case, no spaces, no leading <code>/</code></li><li>Separate state and commands: <code>…/light/state</code> vs <code>…/light/set</code></li><li>Put a unique device id in the path</li><li>Version your payload: <code>{"v":1,…}</code></li></ul>
  <ul class="checklist x card" style="--c:var(--red)"><li>Subscribing devices to <code>#</code></li><li>Giving every device the same client id (they kick each other off)</li><li>Huge payloads like images over a cheap broker</li><li>Plain port 1883 across the internet without TLS</li><li>Retaining fast-changing sensor streams</li></ul>
</div>
${IOT.code('mqtt_sensor.ino — ESP32 publishes, listens for commands (PubSubClient)', `<span class="k">#include</span> <span class="s">&lt;WiFi.h&gt;</span>
<span class="k">#include</span> <span class="s">&lt;PubSubClient.h&gt;</span>

WiFiClient net;                      <span class="c">// use WiFiClientSecure + port 8883 in real life</span>
PubSubClient mqtt(net);
<span class="k">const char</span>* ID = <span class="s">"pot-7"</span>;

<span class="k">void</span> <span class="f">onMessage</span>(<span class="k">char</span>* topic, <span class="k">byte</span>* msg, <span class="k">unsigned int</span> len) {
  String cmd((<span class="k">char</span>*)msg, len);
  <span class="f">digitalWrite</span>(<span class="n">2</span>, cmd == <span class="s">"ON"</span> ? HIGH : LOW);   <span class="c">// topic: home/pot-7/pump/set</span>
}

<span class="k">void</span> <span class="f">connectMqtt</span>() {
  <span class="k">while</span> (!mqtt.<span class="f">connected</span>()) {
    <span class="c">// id, user, pass, willTopic, willQos, willRetain, willMessage</span>
    <span class="k">if</span> (mqtt.<span class="f">connect</span>(ID, <span class="s">"user"</span>, <span class="s">"pass"</span>, <span class="s">"home/pot-7/status"</span>, <span class="n">1</span>, <span class="k">true</span>, <span class="s">"offline"</span>)) {
      mqtt.<span class="f">publish</span>(<span class="s">"home/pot-7/status"</span>, <span class="s">"online"</span>, <span class="k">true</span>);   <span class="c">// retained</span>
      mqtt.<span class="f">subscribe</span>(<span class="s">"home/pot-7/pump/set"</span>);
    } <span class="k">else</span> <span class="f">delay</span>(<span class="n">2000</span>);                                   <span class="c">// back off and retry</span>
  }
}

<span class="k">void</span> <span class="f">setup</span>() {
  <span class="f">pinMode</span>(<span class="n">2</span>, OUTPUT);
  WiFi.<span class="f">begin</span>(<span class="s">"HomeWiFi"</span>, <span class="s">"secret"</span>);
  <span class="k">while</span> (WiFi.<span class="f">status</span>() != WL_CONNECTED) <span class="f">delay</span>(<span class="n">300</span>);
  mqtt.<span class="f">setServer</span>(<span class="s">"192.168.1.10"</span>, <span class="n">1883</span>);
  mqtt.<span class="f">setCallback</span>(onMessage);
}

<span class="k">unsigned long</span> last = <span class="n">0</span>;
<span class="k">void</span> <span class="f">loop</span>() {
  <span class="k">if</span> (!mqtt.<span class="f">connected</span>()) <span class="f">connectMqtt</span>();
  mqtt.<span class="f">loop</span>();                                   <span class="c">// handles pings + incoming</span>
  <span class="k">if</span> (<span class="f">millis</span>() - last &gt; <span class="n">10000</span>) {                   <span class="c">// every 10 s, no delay()</span>
    last = <span class="f">millis</span>();
    <span class="k">char</span> buf[<span class="n">48</span>];
    <span class="f">snprintf</span>(buf, <span class="k">sizeof</span>(buf), <span class="s">"{\\"moisture\\":%d}"</span>, <span class="f">analogRead</span>(<span class="n">34</span>) * <span class="n">100</span> / <span class="n">4095</span>);
    mqtt.<span class="f">publish</span>(<span class="s">"home/pot-7/moisture"</span>, buf);
  }
}`)}
${IOT.code('try it from a terminal with Mosquitto', `<span class="c"># listen to everything under home/ and print topics</span>
mosquitto_sub -h 192.168.1.10 -t <span class="s">'home/#'</span> -v

<span class="c"># switch the pump on</span>
mosquitto_pub -h 192.168.1.10 -t home/pot-7/pump/set -m ON`)}
<h3>Other protocols you will meet</h3>
<div class="tbl scroll"><table class="stack"><thead><tr><th>Protocol</th><th>Runs on</th><th>Pattern</th><th>Overhead</th><th>Best for</th></tr></thead><tbody>
${proto.map((p) => `<tr>${p.map((c, i) => `<td>${i ? c : '<b>' + c + '</b>'}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
<div class="callout info"><b>Rule of thumb.</b> Many devices streaming small readings and receiving commands → <b>MQTT</b>. A device that wakes once a day to upload a file or call a web API → <b>HTTPS</b>. A battery device on a Thread mesh → <b>CoAP</b>. A browser dashboard → <b>MQTT over WebSockets</b>.</div>
${IOT.quiz([
  { q: 'Which subscription receives garden/bed1/temp?', o: ['+/+/temp', 'home/#', 'garden/+'], a: 0, why: '+ matches exactly one level each: garden, bed1, then temp.' },
  { q: 'A dashboard opened at 9:00 should immediately show the light’s state set at 7:00. Use…', o: ['a retained message', 'QoS 0', 'a shorter keep-alive'], a: 0, why: 'The broker stores the last retained value and delivers it to new subscribers.' },
  { q: 'How does the broker announce that a device crashed?', o: ['It publishes the device’s Last Will', 'It emails you', 'It can’t know'], a: 0, why: 'Missed keep-alives → the broker publishes the will message set at CONNECT.' }
])}`,
    init(sec) {
      const T = sec.querySelector('#mTopic'), P = sec.querySelector('#mPay'), R = sec.querySelector('#mRet'), info = sec.querySelector('#mInfo');
      const retained = {};
      sec.querySelectorAll('#mqttPlay [data-t]').forEach((b) => b.addEventListener('click', () => { T.value = b.dataset.t; }));
      sec.querySelector('#mPub').addEventListener('click', () => {
        const topic = T.value.trim().replace(/^\/+/, ''), pay = P.value;
        if (!topic || /[+#]/.test(topic)) { info.innerHTML = '<b style="color:var(--red)">Publish topics can’t be empty or contain wildcards.</b>'; return; }
        if (R.checked) retained[topic] = pay;
        let n = 0;
        sec.querySelectorAll('#mSubs [data-i]').forEach((card) => {
          const [name, f] = SUBS[+card.dataset.i];
          const hit = match(f, topic);
          card.style.transform = hit ? 'translateX(-6px) rotate(-1deg)' : '';
          card.style.opacity = hit ? '1' : '.45';
          if (hit) { n++; const ib = card.querySelector('.inbox'); ib.style.color = 'var(--ink)'; ib.innerHTML = `<code>${IOT.esc(topic)}</code> → <b>${IOT.esc(pay)}</b>`; }
        });
        setTimeout(() => sec.querySelectorAll('#mSubs [data-i]').forEach((c) => { c.style.transform = ''; c.style.opacity = '1'; }), 1800);
        info.innerHTML = `Broker delivered to <b>${n}</b> subscriber${n === 1 ? '' : 's'}${R.checked ? ' and kept it as the retained value' : ''}.`;
      });
    },
    scene(ctx) {
      const { C } = ctx;
      const floor = ctx.cyl(10, 10, 0.3, C.cream, { y: -0.15, seg: 60 });
      const broker = ctx.group({ y: 1.6 });
      const core = ctx.mesh(new THREE.IcosahedronGeometry(1.3, 0), C.purple, { parent: broker, mo: { emissive: 0 } });
      ctx.torus(1.9, 0.06, C.pink, { parent: broker, rx: Math.PI / 2, glow: true });
      ctx.cyl(0.25, 0.4, 1.6, C.dark, { y: 0.4 });
      ctx.label(broker, '<b>MQTT broker</b><small>the post office</small>', { dy: 2.0, cls: 'big', color: 'var(--purple)' });
      const pubs = [
        ['home/kitchen/temp', C.orange, [-7, 0, -3]], ['home/kitchen/smoke', C.red, [-7.6, 0, 0.4]], ['garden/bed1/temp', C.green, [-6.6, 0, 3.6]]
      ].map(([topic, col, p]) => {
        const g = ctx.group({ x: p[0], z: p[2] }); KIT.module(ctx, { parent: g, pcb: col, w: 1.2, d: 1, pins: 3, part: 'chip' });
        const l = ctx.label(g, `<code>${topic}</code>`, { dy: 0.8, color: '#' + col.toString(16).padStart(6, '0') });
        const cv = ctx.curve([[p[0], 0.6, p[2]], [p[0] / 2, 2.6, p[2] / 2], [0, 1.6, 0]]);
        ctx.wire(cv, C.gray, { r: 0.02 });
        return { g, topic, col, cv, l };
      });
      const subMeshes = [];
      const subs = SUBS.map(([name, f, c], i) => {
        const a = -0.9 + i * 0.45, p = [Math.cos(a) * 7.2, 0, Math.sin(a) * 7.2];
        const g = ctx.group({ x: p[0], z: p[2], ry: -0.45 - a * 0.3 });
        const body = ctx.box(1.1, 1.4, 0.3, C.ink, { parent: g, y: 0.7 });
        const scr = ctx.box(0.9, 1.1, 0.05, C.white, { parent: g, y: 0.75, z: 0.16, edges: false, mo: { emissive: 0 } });
        const l = ctx.label(g, `<b>${name}</b><br><code>${f}</code>`, { dy: 1.9, color: `var(--${c})` });
        const cv = ctx.curve([[0, 1.6, 0], [p[0] / 2, 2.8, p[2] / 2], [p[0], 1.2, p[2]]]);
        ctx.wire(cv, C.gray, { r: 0.02 });
        return { name, f, g, scr, cv, l, color: c };
      });
      const late = subs[1];
      const flash = (s, col) => { s.scr.material.emissive.setHex(col); setTimeout(() => s.scr.material.emissive.setHex(0), 700); };
      const publish = (p, opts = {}) => {
        ctx.send(p.cv, { color: p.col, dur: 1.0, onArrive: () => {
          core.material.emissive.setHex(0x3a1f80); setTimeout(() => core.material.emissive.setHex(0), 300);
          if (opts.ack) ctx.send(p.cv, { color: C.white, dur: 0.8, reverse: true, size: 0.08 });
          subs.forEach((s) => { if (s.g.visible && match(s.f, p.topic)) ctx.send(s.cv, { color: p.col, dur: 1.0, onArrive: () => flash(s, p.col) }); });
        } });
      };
      let mode = 0, acc = 0, k = 0;
      ctx.update((dt, t) => {
        broker.rotation.y += dt * 0.4;
        acc += dt;
        if (mode >= 2 && mode <= 4 && acc > 1.4) { acc = 0; publish(pubs[k++ % pubs.length], { ack: mode === 4 }); }
        if (mode === 6) { pubs[0].g.rotation.z = Math.min(1.4, pubs[0].g.rotation.z + dt); }
      });
      const reset = () => { subs.forEach((s) => (s.g.visible = true)); pubs[0].g.rotation.z = 0; subs.forEach((s) => s.l.set(`<b>${s.name}</b><br><code>${s.f}</code>`)); };
      return {
        view: { target: [0, 1, 0], dist: 21, theta: 0.15, phi: 0.95 },
        steps: [
          { t: 'Everyone connects to the broker', chip: 'CONNECT', d: 'Sensors on the left, apps on the right. Each opens one TCP connection to the broker (CONNECT → CONNACK) and keeps it alive with tiny pings.', on() { mode = 1; reset(); subs.forEach((s) => ctx.send(s.cv, { color: C.white, reverse: true, dur: 1, size: 0.08 })); pubs.forEach((p) => ctx.send(p.cv, { color: C.white, dur: 1, size: 0.08 })); } },
          { t: 'Subscribers say what they want', chip: 'SUBSCRIBE', d: 'Each app sends SUBSCRIBE with a topic filter. The phone wants <code>home/#</code>, the logger wants <code>+/+/temp</code>.', on() { mode = 1; reset(); subs.forEach((s) => ctx.send(s.cv, { color: ctx.C[s.color] || C.pink, reverse: true, dur: 1.2 })); } },
          { t: 'Publish → fan out', chip: 'PUBLISH', d: 'A sensor publishes once. The broker copies the message to <b>every</b> matching subscriber — and nobody else. Watch which screens flash.', on() { mode = 2; reset(); } },
          { t: 'Wildcards decide who hears', chip: 'Wildcards', d: '<code>garden/bed1/temp</code> reaches the logger (<code>+/+/temp</code>) and the garden app (<code>garden/#</code>) but not the phone (<code>home/#</code>).', on() { mode = 3; reset(); } },
          { t: 'QoS 1: acknowledged', chip: 'QoS 1', d: 'With QoS 1 the broker answers each PUBLISH with a PUBACK (white dot flying back). No ack? The sensor sends it again.', on() { mode = 4; reset(); } },
          { t: 'Retained: late joiners catch up', chip: 'Retain', d: 'The kitchen display was off. When it subscribes, the broker immediately hands it the last retained value — no waiting.', on() { mode = 5; reset(); late.g.visible = false; setTimeout(() => { late.g.visible = true; late.l.set('<b>Kitchen display</b><br>joined → got retained <b>24.6</b>'); ctx.send(late.cv, { color: C.orange, dur: 1.0, onArrive: () => flash(late, C.orange) }); }, 1200); } },
          { t: 'Last Will: “I’m gone”', chip: 'Last Will', d: 'The kitchen sensor crashes and stops pinging. After the keep-alive timeout the broker publishes its Last Will: <code>…/status = offline</code>.', on() { mode = 6; reset(); setTimeout(() => subs.forEach((s) => { if (/^home/.test(s.f)) { s.l.set(`<b>${s.name}</b><br><span style="color:var(--red)">sensor offline!</span>`); ctx.send(s.cv, { color: C.red, dur: 1, onArrive: () => flash(s, C.red) }); } }), 1600); }, dur: 7 }
        ]
      };
    }
  });
})();
