/* Chapter 18: Project — a custom-screen smart desk station */
(function () {
  const S = { t: 24.6, h: 52, p: 1013, hist: [], screen: 0, msg: 'Dinner is ready!', wifi: true, clock: '18:42' };
  for (let i = 0; i < 60; i++) S.hist.push(23 + Math.sin(i / 8) * 1.4 + Math.random() * 0.4);
  const tempCol = (t) => (t < 18 ? '#5b8cff' : t < 26 ? '#35e094' : t < 30 ? '#ffc928' : '#ff5a5f');
  // one renderer for both the 2D preview and the 3D screen texture (320 x 240 like an ILI9341)
  function drawUI(g, W, H, s) {
    const k = W / 320; g.save(); g.scale(k, k);
    g.fillStyle = '#0f1326'; g.fillRect(0, 0, 320, 240);
    g.fillStyle = '#1b2140'; g.fillRect(0, 0, 320, 28);
    g.fillStyle = '#fff'; g.font = 'bold 16px sans-serif'; g.textBaseline = 'middle'; g.fillText(s.clock, 10, 15);
    g.fillStyle = s.wifi ? '#35e094' : '#ff5a5f'; [6, 10, 14].forEach((r, i) => { g.beginPath(); g.arc(270, 21, r, -2.4, -0.74); g.lineWidth = 2.5; g.strokeStyle = g.fillStyle; g.stroke(); });
    g.beginPath(); g.arc(300, 15, 5, 0, 7); g.fill(); g.fillStyle = '#9aa0bd'; g.font = '11px sans-serif'; g.fillText('MQTT', 240 - 30, 15);
    ['HOME', 'GRAPH', 'MSG'].forEach((n, i) => { g.fillStyle = i === s.screen ? '#ff5c93' : '#3a4166'; g.fillRect(110 + i * 34, 10, 26, 8); });
    if (s.screen === 0) {
      g.fillStyle = tempCol(s.t); g.font = 'bold 76px sans-serif'; g.textBaseline = 'alphabetic'; g.fillText(s.t.toFixed(1), 14, 120);
      g.font = 'bold 28px sans-serif'; g.fillText('°C', 14 + g.measureText(s.t.toFixed(1)).width * 0 + 168, 72);
      g.fillStyle = '#9aa0bd'; g.font = '14px sans-serif'; g.fillText('indoor temperature', 16, 142);
      [['HUMIDITY', s.h + ' %', '#2fd3e6'], ['PRESSURE', s.p + ' hPa', '#9d7bff']].forEach(([l, v, c], i) => {
        const x = 14 + i * 152; g.fillStyle = '#1b2140'; g.fillRect(x, 156, 140, 56); g.fillStyle = c; g.fillRect(x, 156, 6, 56);
        g.fillStyle = '#9aa0bd'; g.font = '11px sans-serif'; g.fillText(l, x + 16, 176); g.fillStyle = '#fff'; g.font = 'bold 22px sans-serif'; g.fillText(v, x + 16, 202);
      });
      g.fillStyle = '#ffd84d'; g.font = '12px sans-serif'; g.fillText('▶ ' + s.msg, 14, 231);
    } else if (s.screen === 1) {
      g.fillStyle = '#fff'; g.font = 'bold 18px sans-serif'; g.textBaseline = 'alphabetic'; g.fillText('Last hour', 14, 54);
      const mn = Math.min(...s.hist) - 0.5, mx = Math.max(...s.hist) + 0.5, y = (v) => 210 - ((v - mn) / (mx - mn)) * 140;
      g.strokeStyle = '#2a3156'; g.lineWidth = 1; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(14, 70 + i * 35); g.lineTo(306, 70 + i * 35); g.stroke(); }
      const gr = g.createLinearGradient(0, 70, 0, 210); gr.addColorStop(0, 'rgba(255,92,147,.55)'); gr.addColorStop(1, 'rgba(255,92,147,0)');
      g.beginPath(); s.hist.forEach((v, i) => { const x = 14 + (i / (s.hist.length - 1)) * 292; i ? g.lineTo(x, y(v)) : g.moveTo(x, y(v)); }); g.lineTo(306, 210); g.lineTo(14, 210); g.fillStyle = gr; g.fill();
      g.beginPath(); s.hist.forEach((v, i) => { const x = 14 + (i / (s.hist.length - 1)) * 292; i ? g.lineTo(x, y(v)) : g.moveTo(x, y(v)); }); g.strokeStyle = '#ff5c93'; g.lineWidth = 3; g.stroke();
      g.fillStyle = '#9aa0bd'; g.font = '12px sans-serif'; g.fillText('max ' + (mx - 0.5).toFixed(1) + '°', 230, 54); g.fillText('min ' + (mn + 0.5).toFixed(1) + '°', 14, 230);
    } else {
      g.fillStyle = '#ffd84d'; g.beginPath(); g.moveTo(30, 50); g.lineTo(290, 50); g.lineTo(290, 170); g.lineTo(90, 170); g.lineTo(60, 200); g.lineTo(66, 170); g.lineTo(30, 170); g.closePath(); g.fill();
      g.fillStyle = '#1f2335'; g.font = 'bold 26px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
      const words = s.msg.split(' '), lines = []; let ln = '';
      words.forEach((w) => { if (g.measureText(ln + ' ' + w).width > 240 && ln) { lines.push(ln); ln = w; } else ln = (ln ? ln + ' ' : '') + w; }); lines.push(ln);
      lines.slice(0, 3).forEach((l, i) => g.fillText(l, 160, 110 + (i - (Math.min(3, lines.length) - 1) / 2) * 32));
      g.textAlign = 'left'; g.fillStyle = '#9aa0bd'; g.font = '12px sans-serif'; g.fillText('from MQTT: desk/display/msg', 30, 222);
    }
    g.restore();
  }
  IOT.drawDeskUI = drawUI; IOT.deskState = S;
  const tick = () => {
    S.t = Math.max(15, Math.min(32, S.t + (Math.random() - 0.5) * 0.15)); S.h = Math.round(Math.max(30, Math.min(70, S.h + (Math.random() - 0.5) * 1.2)));
    S.hist.push(S.t); if (S.hist.length > 60) S.hist.shift();
    const d = new Date(); S.clock = String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
  };
  setInterval(tick, 1500); tick();

  const wiring = [
    ['BME280', 'VIN', '3V3', 'red'], ['BME280', 'GND', 'GND', 'ink'], ['BME280', 'SDA', 'GPIO 21', 'purple'], ['BME280', 'SCL', 'GPIO 22', 'teal'],
    ['TFT ILI9341', 'VCC', '3V3', 'red'], ['TFT ILI9341', 'GND', 'GND', 'ink'], ['TFT ILI9341', 'CS', 'GPIO 5', 'orange'], ['TFT ILI9341', 'RESET', 'GPIO 17', 'yellow'],
    ['TFT ILI9341', 'DC', 'GPIO 16', 'green'], ['TFT ILI9341', 'SDI (MOSI)', 'GPIO 23', 'blue'], ['TFT ILI9341', 'SCK', 'GPIO 18', 'pink'], ['TFT ILI9341', 'LED', '3V3 (or PWM pin via transistor)', 'yellow'],
    ['Push button', 'leg 1 / leg 2', 'GPIO 27 / GND (INPUT_PULLUP)', 'green']
  ];
  const code = `<span class="c">// desk_station.ino — ESP32 + BME280 (I²C) + ILI9341 TFT (SPI) + MQTT</span>
<span class="c">// Libraries: TFT_eSPI, Adafruit BME280, PubSubClient. In TFT_eSPI's User_Setup.h set</span>
<span class="c">// ILI9341_DRIVER, TFT_MOSI 23, TFT_SCLK 18, TFT_CS 5, TFT_DC 16, TFT_RST 17.</span>
<span class="k">#include</span> <span class="s">&lt;WiFi.h&gt;</span>
<span class="k">#include</span> <span class="s">&lt;PubSubClient.h&gt;</span>
<span class="k">#include</span> <span class="s">&lt;Adafruit_BME280.h&gt;</span>
<span class="k">#include</span> <span class="s">&lt;TFT_eSPI.h&gt;</span>
<span class="k">#include</span> <span class="s">"secrets.h"</span>                          <span class="c">// WIFI_SSID, WIFI_PASS, MQTT_HOST…</span>

TFT_eSPI tft;  TFT_eSprite ui(&amp;tft);              <span class="c">// draw off-screen, push once: no flicker</span>
Adafruit_BME280 bme;
WiFiClient net;  PubSubClient mqtt(net);

<span class="k">enum</span> Screen { HOME, GRAPH, MSG };
<span class="k">struct</span> Model { <span class="k">float</span> t, h, p; <span class="k">float</span> hist[<span class="n">60</span>]; <span class="k">int</span> n; <span class="k">char</span> msg[<span class="n">64</span>]; Screen screen; <span class="k">bool</span> dirty; } m = {};
<span class="k">const int</span> BTN = <span class="n">27</span>;

<span class="k">void</span> <span class="f">onMsg</span>(<span class="k">char</span>*, <span class="k">byte</span>* p, <span class="k">unsigned int</span> len) {   <span class="c">// desk/display/msg</span>
  len = <span class="f">min</span>(len, (<span class="k">unsigned</span>)<span class="n">63</span>); <span class="f">memcpy</span>(m.msg, p, len); m.msg[len] = <span class="n">0</span>;
  m.screen = MSG; m.dirty = <span class="k">true</span>;
}

<span class="k">void</span> <span class="f">readSensor</span>() {                                <span class="c">// every 5 s</span>
  m.t = bme.<span class="f">readTemperature</span>(); m.h = bme.<span class="f">readHumidity</span>(); m.p = bme.<span class="f">readPressure</span>() / <span class="n">100</span>;
  <span class="k">if</span> (<span class="f">isnan</span>(m.t)) <span class="k">return</span>;                         <span class="c">// sensor glitch: keep old values</span>
  <span class="f">memmove</span>(m.hist, m.hist + <span class="n">1</span>, <span class="k">sizeof</span>(<span class="k">float</span>) * <span class="n">59</span>); m.hist[<span class="n">59</span>] = m.t; m.n = <span class="f">min</span>(m.n + <span class="n">1</span>, <span class="n">60</span>);
  m.dirty = <span class="k">true</span>;
}

<span class="k">void</span> <span class="f">publish</span>() {                                   <span class="c">// every 60 s</span>
  <span class="k">char</span> b[<span class="n">96</span>];
  <span class="f">snprintf</span>(b, <span class="k">sizeof</span>(b), <span class="s">"{\\"t\\":%.1f,\\"h\\":%.0f,\\"p\\":%.0f}"</span>, m.t, m.h, m.p);
  mqtt.<span class="f">publish</span>(<span class="s">"desk/station/state"</span>, b, <span class="k">true</span>);       <span class="c">// retained</span>
}

<span class="k">void</span> <span class="f">drawHome</span>() {
  ui.<span class="f">fillSprite</span>(<span class="n">0x0884</span>);
  ui.<span class="f">setTextColor</span>(m.t &gt; <span class="n">26</span> ? TFT_YELLOW : TFT_GREEN);
  ui.<span class="f">drawFloat</span>(m.t, <span class="n">1</span>, <span class="n">14</span>, <span class="n">50</span>, <span class="n">7</span>);                 <span class="c">// big 7-segment style font</span>
  ui.<span class="f">setTextColor</span>(TFT_WHITE);
  ui.<span class="f">drawString</span>(String((<span class="k">int</span>)m.h) + <span class="s">" %"</span>, <span class="n">20</span>, <span class="n">175</span>, <span class="n">4</span>);
  ui.<span class="f">drawString</span>(String((<span class="k">int</span>)m.p) + <span class="s">" hPa"</span>, <span class="n">170</span>, <span class="n">175</span>, <span class="n">4</span>);
}
<span class="k">void</span> <span class="f">drawGraph</span>() {
  ui.<span class="f">fillSprite</span>(<span class="n">0x0884</span>);
  <span class="k">for</span> (<span class="k">int</span> i = <span class="n">1</span>; i &lt; m.n; i++)
    ui.<span class="f">drawLine</span>(<span class="n">10</span> + (i - <span class="n">1</span>) * <span class="n">5</span>, <span class="n">220</span> - m.hist[i - <span class="n">1</span>] * <span class="n">5</span>, <span class="n">10</span> + i * <span class="n">5</span>, <span class="n">220</span> - m.hist[i] * <span class="n">5</span>, TFT_MAGENTA);
}
<span class="k">void</span> <span class="f">drawMsg</span>() { ui.<span class="f">fillSprite</span>(TFT_YELLOW); ui.<span class="f">setTextColor</span>(TFT_BLACK); ui.<span class="f">drawCentreString</span>(m.msg, <span class="n">160</span>, <span class="n">110</span>, <span class="n">4</span>); }

<span class="k">void</span> <span class="f">render</span>() {
  <span class="k">if</span> (!m.dirty) <span class="k">return</span>;                          <span class="c">// only redraw when something changed</span>
  <span class="k">if</span> (m.screen == HOME) <span class="f">drawHome</span>(); <span class="k">else if</span> (m.screen == GRAPH) <span class="f">drawGraph</span>(); <span class="k">else</span> <span class="f">drawMsg</span>();
  ui.<span class="f">pushSprite</span>(<span class="n">0</span>, <span class="n">0</span>); m.dirty = <span class="k">false</span>;
}

<span class="k">void</span> <span class="f">setup</span>() {
  <span class="f">pinMode</span>(BTN, INPUT_PULLUP);
  tft.<span class="f">init</span>(); tft.<span class="f">setRotation</span>(<span class="n">1</span>);                      <span class="c">// 320 x 240 landscape</span>
  ui.<span class="f">setColorDepth</span>(<span class="n">8</span>); ui.<span class="f">createSprite</span>(<span class="n">320</span>, <span class="n">240</span>);       <span class="c">// 8-bit sprite = 77 KB RAM</span>
  Wire.<span class="f">begin</span>(<span class="n">21</span>, <span class="n">22</span>); bme.<span class="f">begin</span>(<span class="n">0x76</span>);
  WiFi.<span class="f">begin</span>(WIFI_SSID, WIFI_PASS);                  <span class="c">// non-blocking: loop() handles reconnects</span>
  mqtt.<span class="f">setServer</span>(MQTT_HOST, <span class="n">1883</span>); mqtt.<span class="f">setCallback</span>(onMsg);
  <span class="f">strcpy</span>(m.msg, <span class="s">"hello!"</span>); m.dirty = <span class="k">true</span>;
}

<span class="k">unsigned long</span> tRead = <span class="n">0</span>, tPub = <span class="n">0</span>, tBtn = <span class="n">0</span>, tTry = <span class="n">0</span>;
<span class="k">void</span> <span class="f">loop</span>() {
  <span class="k">unsigned long</span> now = <span class="f">millis</span>();
  <span class="k">if</span> (WiFi.<span class="f">status</span>() == WL_CONNECTED &amp;&amp; !mqtt.<span class="f">connected</span>() &amp;&amp; now - tTry &gt; <span class="n">5000</span>) {
    tTry = now;
    <span class="k">if</span> (mqtt.<span class="f">connect</span>(<span class="s">"desk-station"</span>, MQTT_USER, MQTT_PASS)) mqtt.<span class="f">subscribe</span>(<span class="s">"desk/display/msg"</span>);
  }
  mqtt.<span class="f">loop</span>();
  <span class="k">if</span> (now - tRead &gt; <span class="n">5000</span>)  { tRead = now; <span class="f">readSensor</span>(); }
  <span class="k">if</span> (now - tPub  &gt; <span class="n">60000</span>) { tPub = now; <span class="k">if</span> (mqtt.<span class="f">connected</span>()) <span class="f">publish</span>(); }
  <span class="k">if</span> (<span class="f">digitalRead</span>(BTN) == LOW &amp;&amp; now - tBtn &gt; <span class="n">250</span>) {   <span class="c">// debounced press</span>
    tBtn = now; m.screen = (Screen)((m.screen + <span class="n">1</span>) % <span class="n">3</span>); m.dirty = <span class="k">true</span>;
  }
  <span class="f">render</span>();
}`;

  IOT.add({
    id: 'c18', n: 18, color: 'orange', level: 'Project', short: 'Project: custom screen', title: 'Build it: a smart desk station with a custom screen',
    sub: 'ESP32 + BME280 + colour TFT + MQTT — hardware, software and UI design', tag: 'the finished build',
    html: `
${IOT.kid('Let’s build a little gadget for your desk! It shows the room temperature in big friendly numbers, draws a chart, and if someone sends it a message from their phone — like <i>“Dinner is ready!”</i> — it pops up on the screen.')}
<div data-stage></div>
<div class="two">
  <div><h3>The screen you are designing</h3><p>This preview runs the <b>same drawing code</b> as the 3D model’s screen, at the real 320 × 240 resolution of a 2.4″ ILI9341 display. Press the button like you would the real one.</p>
    <div class="pill-row"><button class="btn pri" id="dsBtn">Press button (next screen)</button></div>
    <div class="pill-row"><input type="text" id="dsMsg" value="Dinner is ready!" maxlength="40" style="flex:1 1 200px" aria-label="Message to send"><button class="btn" id="dsSend">Send via MQTT</button></div></div>
  <div class="figure" style="background:#1f2335"><canvas id="dsCanvas" width="640" height="480" style="width:100%;display:block;border-radius:8px" aria-label="custom screen preview"></canvas><figcaption style="color:#cfd2e6">live preview · simulated sensor values</figcaption></div>
</div>
<h3>Shopping list</h3>
<div class="grid g4">
  <div class="sticky" style="--s:var(--blue-s)"><h4>ESP32 DevKit</h4>the brain with Wi-Fi</div>
  <div class="sticky" style="--s:var(--purple-s)"><h4>BME280 module</h4>temperature, humidity, pressure (I²C)</div>
  <div class="sticky" style="--s:var(--pink-s)"><h4>2.4″ ILI9341 TFT</h4>320 × 240 colour screen (SPI)</div>
  <div class="sticky" style="--s:var(--green-s)"><h4>Button + breadboard + wires</h4>and a USB cable</div>
</div>
<h3>Wiring</h3>
<div class="tbl scroll"><table class="stack"><thead><tr><th>Module</th><th>Module pin</th><th>ESP32 pin</th></tr></thead><tbody>
${wiring.map(([a, b, c, col]) => `<tr><td>${a}</td><td><span class="swatch" style="background:var(--${col})"></span> ${b}</td><td><b>${c}</b></td></tr>`).join('')}</tbody></table></div>
<div class="callout info"><b>Why these pins?</b> 21/22 are the ESP32’s default I²C pins and 23/18 its fast VSPI pins. CS, DC and RESET go to safe pins (5, 16, 17) — many online guides use GPIO 2 and 15, which are boot-strapping pins and can stop the board from booting. All logic is 3.3 V, so no level shifters.</div>
<h3>Software architecture</h3>
<div class="figure"><svg viewBox="0 0 900 300" role="img" aria-label="Firmware layers: drivers, services, model, UI">
  ${[['Drivers', 'Wire (I²C) · SPI · TFT_eSPI · Adafruit BME280 · WiFi', 'var(--teal)', 230], ['Services', 'sensor read every 5 s · MQTT connect / publish / subscribe · button debounce', 'var(--orange)', 160], ['Model (state)', 'one struct: t, h, p, history[60], message, current screen, dirty flag', 'var(--purple)', 90], ['UI', 'screens HOME · GRAPH · MSG → draw into sprite → push to TFT only when dirty', 'var(--pink)', 20]]
    .map(([n, d, c, y]) => `<rect x="20" y="${y}" width="860" height="58" rx="14" fill="${c}" opacity=".18" stroke="currentColor" stroke-width="2.5"/><rect x="20" y="${y}" width="170" height="58" rx="14" fill="${c}" stroke="currentColor" stroke-width="2.5"/><text x="105" y="${y + 36}" text-anchor="middle" font-size="20" fill="#fff" font-family="Permanent Marker">${n}</text><text x="206" y="${y + 36}" font-size="17">${d}</text>`).join('')}
</svg><figcaption>each layer only talks to its neighbour — swap the screen or the sensor without rewriting everything</figcaption></div>
<div class="grid">
  <div class="card" style="--c:var(--pink)"><h4>Draw off-screen</h4><p class="small">Draw the whole frame into a <b>sprite</b> (a buffer in RAM), then push it in one go. Clearing and redrawing directly on the screen flickers.</p></div>
  <div class="card" style="--c:var(--orange)"><h4>Redraw only when dirty</h4><p class="small">A <code>dirty</code> flag means the CPU and SPI bus are idle most of the time — good for Wi-Fi and power.</p></div>
  <div class="card" style="--c:var(--green)"><h4>Design for glance</h4><p class="small">One huge number, two or three colours with meaning (green ok, yellow warm, red hot), big touch targets, readable from 2 m.</p></div>
  <div class="card" style="--c:var(--blue)"><h4>Going further</h4><p class="small">For menus, sliders and touch use <b>LVGL</b> (an embedded GUI library; it has its own UI designer tools) with an ESP32-S3 and a touch display.</p></div>
</div>
${IOT.code('desk_station.ino — complete sketch', code)}
<div class="callout tip"><b>Send it a message</b> from any computer on your network: <code>mosquitto_pub -h 192.168.1.10 -t desk/display/msg -m "Dinner is ready!"</code>. Or wire it into Home Assistant / Node-RED automations.</div>
<h3>More project ideas</h3>
<div class="grid g4">
  <div class="card" style="--c:var(--green)"><h4>Self-watering plant</h4><p class="small">Soil sensor + MOSFET + mini pump. <span class="note" style="font-size:18px">easy</span></p></div>
  <div class="card" style="--c:var(--teal)"><h4>CO₂ classroom meter</h4><p class="small">SCD40 + RGB LED traffic light + MQTT. <span class="note" style="font-size:18px">easy</span></p></div>
  <div class="card" style="--c:var(--purple)"><h4>Video doorbell</h4><p class="small">ESP32-CAM + button + push notification. <span class="note" style="font-size:18px">medium</span></p></div>
  <div class="card" style="--c:var(--orange)"><h4>LoRa field station</h4><p class="small">Solar + LoRa + deep sleep, kilometres away. <span class="note" style="font-size:18px">hard</span></p></div>
</div>`,
    init(sec) {
      const cv = sec.querySelector('#dsCanvas'), g = cv.getContext('2d');
      const draw = () => drawUI(g, cv.width, cv.height, S);
      sec.querySelector('#dsBtn').addEventListener('click', () => { S.screen = (S.screen + 1) % 3; draw(); });
      sec.querySelector('#dsSend').addEventListener('click', () => { S.msg = sec.querySelector('#dsMsg').value.trim() || 'Hello!'; S.screen = 2; draw(); });
      draw(); setInterval(() => { if (cv.getBoundingClientRect().bottom > 0 && cv.getBoundingClientRect().top < innerHeight) draw(); }, 1500);
    },
    scene(ctx) {
      const { C } = ctx;
      const bb = KIT.breadboard(ctx, { w: 11, d: 6.4 });
      const esp = KIT.esp32(ctx, { x: -2.4, y: 0.8, z: 0.2 });
      const bme = KIT.module(ctx, { x: -6.0, y: 0.8, z: 1.4, pcb: C.purple, w: 1.4, d: 1.2, pins: 4, part: 'chip', label: 'BME280' });
      const stand = ctx.group({ x: 3.4, y: 0.4, z: -0.4 });
      ctx.box(0.5, 2.6, 0.5, C.dark, { parent: stand, y: 1.3, z: -0.8 });
      const tft = KIT.tft(ctx, { parent: stand, y: 2.6 });
      tft.rotation.set(Math.PI / 2 - 0.3, 0, 0);
      const btn = ctx.button({ x: -0.2, y: 0.36, z: 2.4 });
      const W = (pts, col) => ctx.wire(pts, col, { r: 0.045 });
      const pw = [W([[-1.0, 1.0, 1.5], [0, 1.3, 2.9], [2.0, 0.4, 2.9], [4.5, 0.4, 2.9]], C.red), W([[-1.3, 1.0, 1.5], [-0.5, 1.1, 3.1], [4.5, 0.4, 3.1]], C.ink)];
      const sda = W([[-3.4, 1.0, -1.1], [-5, 1.8, -0.4], [-6.1, 1.0, 1.8]], C.purple), scl = W([[-3.6, 1.0, -1.1], [-5.2, 2.0, -0.2], [-5.9, 1.0, 1.8]], C.teal);
      const spiW = [[C.blue, -0.2], [C.pink, 0.1], [C.orange, 0.4], [C.green, 0.7]].map(([c, o]) => W([[-1.8 + o, 1.0, -1.1], [0.6 + o, 2.4, -1.6], [2.6 + o * 0.4, 2.2, -0.9]], c));
      const bw = W([[-1.6, 1.0, 1.5], [-0.8, 1.2, 2.2], [-0.2, 0.6, 2.4]], C.green);
      const fx = {
        pw: pw.map((w) => ctx.flow(w.curve, { color: C.yellow, n: 5, speed: 0.4, size: 0.07 })),
        i2c: ctx.flow(sda.curve, { color: C.yellow, n: 5, speed: 0.5, shape: 'box', size: 0.08 }),
        spi: spiW.map((w, i) => ctx.flow(w.curve, { color: i === 3 ? C.white : C.yellow, n: 5, speed: 0.8, shape: 'box', size: 0.07 })),
        btn: ctx.flow(bw.curve, { color: C.green, n: 3, speed: 0.8, reverse: true, size: 0.07 })
      };
      const cloud = ctx.cloud({ x: -1, y: 7, z: -3, s: 0.9 });
      const phone = ctx.phone({ x: 5.5, y: 4.0, z: -3.5, ry: -0.5, draw: (g, w, h) => { g.fillStyle = '#e9f6ff'; g.fillRect(0, 0, w, h); g.fillStyle = '#1f2335'; g.font = 'bold 14px sans-serif'; g.fillText('Send to desk:', 8, 30); g.fillStyle = '#ffc928'; g.fillRect(8, 44, w - 16, 60); g.fillStyle = '#1f2335'; g.font = '13px sans-serif'; g.fillText('Dinner is ready!', 14, 80); } });
      const up = ctx.curve([[-2.4, 1.4, 0.2], [-2.6, 4.5, -1.5], [-1, 6.6, -3]]), dn = ctx.curve([[5.2, 5.4, -3.4], [3, 7.4, -3.4], [-0.4, 7.0, -3]]), dn2 = ctx.curve([[-1, 6.6, -3], [-3.5, 4.5, -1.0], [-2.4, 1.4, 0.2]]);
      const all = (on) => { fx.pw.forEach((f) => f.set(on.pw)); fx.i2c.set(!!on.i2c); fx.spi.forEach((f) => f.set(!!on.spi)); fx.btn.set(!!on.btn); };
      const L = {
        esp: ctx.label(esp, '<b>ESP32</b><small>runs the firmware</small>', { dy: 0.8, color: 'var(--blue)' }),
        bme: ctx.label(bme, '<b>BME280</b><small>I²C address 0x76</small>', { dy: 0.9, color: 'var(--purple)' }),
        tft: ctx.label([3.4, 5.0, -0.6], '<b>ILI9341 TFT</b><small>320 × 240 over SPI</small>', { color: 'var(--pink)' }),
        btn: ctx.label(btn, '<b>button</b><small>GPIO27, pull-up</small>', { dy: 0.6, color: 'var(--green)' }),
        pw: ctx.label([2.0, 1.0, 3.0], '<b>3V3 + GND rails</b>', { color: 'var(--red)' }),
        cloud: ctx.label(cloud, '<b>MQTT broker</b>', { dy: 1.4, color: 'var(--purple)' })
      };
      const show = (k) => Object.entries(L).forEach(([n, l]) => l.show(k.includes(n)));
      const draw = () => tft.screen.redraw((g, w, h) => drawUI(g, w, h, S));
      let acc = 0, mode = 0;
      ctx.update((dt) => { acc += dt; if (acc > 1.5) { acc = 0; if (mode >= 2) draw(); if (mode === 5) ctx.send(up, { color: C.teal, dur: 1.2 }); } });
      const blank = () => tft.screen.redraw((g, w, h) => { g.fillStyle = '#000'; g.fillRect(0, 0, w, h); });
      blank();
      return {
        view: { target: [-0.6, 1.6, 0.2], dist: 15, theta: 0.3, phi: 0.95 },
        steps: [
          { t: 'The parts on a breadboard', chip: 'Parts', d: 'ESP32 in the middle, BME280 sensor on the left, colour TFT on a little stand, one push button.', on() { mode = 0; blank(); all({}); show(['esp', 'bme', 'tft', 'btn']); } },
          { t: 'Power: 3V3 and GND', chip: 'Power', d: 'The red and black rails feed 3.3 V and ground to every module. Shared GND first, always.', on() { mode = 1; all({ pw: true }); show(['pw']); } },
          { t: 'I²C: read the sensor', chip: 'I²C', d: 'Every 5 s the ESP32 asks address 0x76 for temperature, humidity and pressure over SDA/SCL.', on() { mode = 2; all({ pw: true, i2c: true }); draw(); show(['bme']); }, view: { target: [-4.5, 1.2, 0.6], dist: 8 } },
          { t: 'SPI: paint the screen', chip: 'SPI', d: 'The UI is drawn into a sprite in RAM and pushed over SPI at up to 40 MHz — about 30 ms for a full frame.', on() { mode = 2; S.screen = 0; all({ pw: true, spi: true }); draw(); show(['tft']); }, view: { target: [2.2, 2.6, -0.4], dist: 8 } },
          { t: 'Button: change screen', chip: 'Button', d: 'A press pulls GPIO27 LOW; the debounced handler moves HOME → GRAPH → MSG and marks the UI dirty.', on() { mode = 2; all({ pw: true, btn: true, spi: true }); S.screen = 1; draw(); show(['btn', 'tft']); }, view: { target: [1.2, 1.8, 1.2], dist: 10 } },
          { t: 'MQTT: talk to the world', chip: 'MQTT', d: 'Readings go up to the broker every minute; a phone publishes to <code>desk/display/msg</code> and the message pops up on the screen.', on() { mode = 5; all({ pw: true, spi: true }); show(['cloud']); ctx.send(dn, { color: C.yellow, dur: 1.2, onArrive: () => ctx.send(dn2, { color: C.yellow, dur: 1.2, onArrive: () => { S.msg = 'Dinner is ready!'; S.screen = 2; draw(); } }) }); }, view: { target: [0.5, 3.5, -1.5], dist: 17 }, dur: 7 }
        ]
      };
    }
  });
})();
