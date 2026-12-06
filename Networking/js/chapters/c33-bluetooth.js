(function () {
  'use strict';
  const NET = window.NET, K = NET.K, C = K.C || {};
  const T = window.THREE;
  const { trace } = K.plot || {};

  const LANES = 12, laneCh = i => 4 + i * 6, BUSY = [3, 4, 5, 6];
  const RAINBOW = [0xff5d8f, 0xff7a6b, 0xff9f1c, 0xffc83d, 0xd6e14a, 0x9be15d, 0x2fd6a0, 0x00c2c7, 0x4cc9f0, 0x3a86ff, 0x6f6bff, 0x8f5cff];
  // hop chart for the floating screen: rows = channels, columns = recent hops
  const hopChart = (c, x, y, w, h, L, hops, busy) => {
    const rh = h / LANES, cols = 20, cw = (w - 70) / cols, X0 = x + 70;
    c.font = `700 17px ${L.font}`; c.textAlign = 'right'; c.textBaseline = 'middle';
    for (let i = 0; i < LANES; i++) {
      const Y = y + h - (i + 0.5) * rh;
      if (busy && BUSY.includes(i)) { c.fillStyle = 'rgba(255,71,87,0.22)'; c.fillRect(X0, Y - rh / 2, w - 70, rh); }
      c.fillStyle = L.ink; c.fillText(`ch ${laneCh(i)}`, X0 - 8, Y);
      c.strokeStyle = L.soft; c.lineWidth = 1; c.beginPath(); c.moveTo(X0, Y); c.lineTo(x + w, Y); c.stroke();
    }
    if (busy) { c.fillStyle = '#ff4757'; c.textAlign = 'left'; c.fillText('busy: Wi-Fi', X0 + 6, y + h - (BUSY[BUSY.length - 1] + 1) * rh + 10); }
    const pts = hops.slice(-cols).map((hp, k) => [X0 + (k + 0.5) * cw, y + h - (hp.lane + 0.5) * rh, hp]);
    c.strokeStyle = 'rgba(58,134,255,0.5)'; c.lineWidth = 3; c.beginPath();
    pts.forEach(([X, Y], k) => (k ? c.lineTo(X, Y) : c.moveTo(X, Y))); c.stroke();
    pts.forEach(([X, Y, hp]) => {
      if (hp.bad) { c.strokeStyle = '#ff4757'; c.lineWidth = 4; c.beginPath(); c.moveTo(X - 7, Y - 7); c.lineTo(X + 7, Y + 7); c.moveTo(X + 7, Y - 7); c.lineTo(X - 7, Y + 7); c.stroke(); }
      else { c.fillStyle = K.css(RAINBOW[hp.lane]); c.beginPath(); c.arc(X, Y, 7, 0, 7); c.fill(); }
    });
  };

  NET.chapter({
    id: 'bluetooth', title: 'Bluetooth: Tiny Radios that Hop', short: 'Bluetooth', emoji: '🎧', color: 'blue', level: 'Explorer', mins: 13,
    blurb: 'How earbuds, watches and keyboards talk to your phone without wires: shouting “I’m here!”, pairing like making friends, hopping between channels 1,600 times a second, sipping tiny bits of power, and squeezing music into small packets.',
    eli5: 'Bluetooth is like two friends whispering in a noisy playground. To dodge the noise, they <b>jump to a new spot 1,600 times every second</b>, and both know the jumping pattern in advance! They whisper very quietly, which saves battery, so they need to stay within a few steps of each other. 🐸',

    body: H => `
      ${H.scene('Bluetooth in 3D', 'Watch gadgets shout “I’m here!”, pair with a phone, hop across a rainbow of channels, dodge busy Wi-Fi, nap between messages, and stream a song into earbuds.')}

      ${H.vs('Two flavours of Bluetooth', {
        t: '🎵 Bluetooth Classic', c: 'blue',
        d: 'Made for <b>steady streams</b>: music to headphones, calls in the car, older speakers. It uses <b>79 channels</b>, each 1 MHz wide, hops <b>1,600 times a second</b>, and reaches up to about 3 Mbps.',
        pick: 'it’s an older audio gadget or a car kit.'
      }, {
        t: '🔋 Bluetooth Low Energy (BLE)', c: 'mint',
        d: 'Made for <b>tiny, quick messages</b> and sleeping most of the time. It uses <b>40 channels</b>, each 2 MHz wide. Watches, fitness bands, item tags, keyboards, smart locks and the newest earbuds (LE Audio) all use it.',
        pick: 'a coin-sized battery must last months or years.'
      })}

      ${H.section('📣', 'Finding each other and pairing', 'First “I’m here!”, then “Let’s be friends.”', H.story('Advertising, then pairing', 'pair', '0 0 560 240', `
        <p>A new gadget <b>advertises</b>: several times a second it shouts a tiny message like <i>“I’m Buds Pro, and I’m free to pair!”</i> It shouts on 3 special channels, carefully chosen to sit between the busiest Wi-Fi channels.</p>
        <p>Your phone <b>scans</b>, listening on those channels, and lists what it hears. When you tap a name, the two devices <b>pair</b>. If both have screens, they show the same 6-digit number, and you check they match. That stops a sneaky device in the middle from pretending to be one of them. 🕵️</p>
        <p>During pairing they create a <b>shared secret key</b> using clever maths, without ever sending the key itself. They both save it (this is called <b>bonding</b>), so next time they recognise each other and reconnect automatically, encrypted.</p>`))}

      ${H.section('🐇', 'Hop, hop, hop!', 'Bluetooth never stays on one channel for long.', H.story('Frequency hopping', 'hop', '0 0 560 240', `
        <p>Bluetooth shares the crowded <b>2.4 GHz</b> band with Wi-Fi, microwaves and baby monitors. Its trick is to <b>hop</b>: it sends each little packet on a different channel, following a secret pattern that both sides know. A classic connection hops <b>1,600 times every second</b>!</p>
        <p>If one channel is noisy, only one tiny packet is lost. It gets re-sent on the next hop, and the music keeps playing.</p>
        <p>It gets smarter too. With <b>adaptive hopping</b>, the devices notice which channels keep failing (usually where a Wi-Fi network sits) and leave them out of the pattern. Try it below! 👇</p>`, { flip: true }))}

      ${H.widget('🐸 Hop dodger', `
        <div class="row" style="gap:16px">
          <label><input type="checkbox" id="btW1"> 📶 Wi-Fi on channel 1</label>
          <label><input type="checkbox" id="btW6" checked> 📶 Wi-Fi on channel 6</label>
          <label><input type="checkbox" id="btW11"> 📶 Wi-Fi on channel 11</label>
          <label><input type="checkbox" id="btAfh"> 🧠 Smart (adaptive) hopping</label>
          <button class="btn sm" id="btGo" type="button" style="--c:var(--blue);color:#fff">🐇 Hop 60 times</button>
        </div>
        <canvas id="btCv" width="900" height="300" style="width:100%;height:auto;display:block;border:2.5px solid var(--line);border-radius:14px;background:var(--paper);margin-top:10px"></canvas>
        <p id="btOut" style="margin-top:8px"></p>`, 'interactive')}

      ${H.section('🔋', 'How a watch runs for days on a tiny battery', 'Bluetooth Low Energy is a champion napper.', `
        ${H.flow([
          ['😴', 'Sleep', 'radio off, almost no power'],
          ['⏰', 'Wake up', 'exactly when both sides agreed'],
          ['📨', 'Tiny packet', 'a few bytes, under a millisecond'],
          ['👂', 'Quick reply', '“got it, anything else?”'],
          ['😴', 'Back to sleep', 'until the next agreed moment']
        ], 'mint')}
        ${H.p('A heart-rate strap might only need to send <i>“72 beats per minute”</i>, a few bytes, once a second. Its radio is on for well under a thousandth of the time, which is why a coin battery can last <b>months</b> and an item tracker can last <b>a year</b> or more. 🪙')}`)}

      ${H.section('🎵', 'How a song gets to your earbuds', 'Music is big; Bluetooth is small. Something has to give!', `
        ${H.p('CD-quality music is about <b>1,400 kilobits every second</b>, too much for Bluetooth to send comfortably. So the phone uses a <b>codec</b>, a clever squeezing recipe that throws away sounds your ears would hardly notice. The earbuds un-squeeze it and play it.')}
        ${H.p('The earbuds also keep a small <b>buffer</b> (a few hundred milliseconds of music) so a lost packet or a quick hop doesn’t cause a gap. That buffer is why there is a tiny <b>delay</b>. Video apps quietly delay the picture to match, so lips stay in sync. 👄')}
        ${H.table(['Codec', 'Squeezes music to about', 'Who uses it'], [
          ['SBC', '200–345 kbps', 'Every Bluetooth headphone (the basic, always-there one)'],
          ['AAC', '~250 kbps', 'iPhones and many Android phones'],
          ['aptX / aptX HD', '350–576 kbps', 'Many Android phones and headphones'],
          ['LDAC', '330–990 kbps', 'Some Android phones and headphones ("hi-res")'],
          ['LC3 (LE Audio)', '16–345 kbps', 'The newest earbuds and hearing aids, and Auracast broadcasts']
        ], 'blue')}
        ${H.p('📻 <b>Auracast</b> (part of LE Audio) lets one phone or TV <b>broadcast</b> to any number of earbuds at once, like a tiny radio station. Imagine an airport gate or a silent disco!')}`)}

      ${H.section('⚖️', 'Bluetooth vs Wi-Fi', '', H.table(['', '🎧 Bluetooth (LE)', '📶 Wi-Fi'], [
        ['Typical range', '~10 m (up to 100 m+ in long-range mode)', '~30–50 m indoors'],
        ['Speed', '1–2 Mbps (Classic up to 3)', 'Hundreds of Mbps to several Gbps'],
        ['Power', 'Tiny: coin batteries last months', 'Much more: needs charging or mains power'],
        ['Channels', 'Hops constantly between many', 'Stays on one channel (often a wide one)'],
        ['Job', 'Gadgets talking to <i>your phone</i>', 'Devices talking to <i>the Internet</i>'],
        ['Shape', 'A phone plus its gadgets (a piconet), or a mesh', 'One router or access point plus many devices']
      ], 'blue'))}

      ${H.cards([
        ['🎧', 'Audio', 'Earbuds, headphones, speakers, car stereos and hearing aids.', 'blue'],
        ['⌚', 'Wearables', 'Watches, fitness bands, heart-rate straps and smart rings.', 'mint'],
        ['⌨️', 'Input', 'Keyboards, mice, game controllers and styluses.', 'purple'],
        ['🏷️', 'Item trackers', 'Tags on keys and bags. Passing phones hear them and anonymously report where they are.', 'orange'],
        ['💡', 'Smart home', 'Bulbs, locks and sensors, sometimes in a <b>Bluetooth mesh</b> where messages hop device to device.', 'yellow'],
        ['🩺', 'Health', 'Glucose monitors, thermometers and blood-pressure cuffs sending readings to an app.', 'pink']
      ])}

      ${H.tips('Bluetooth troubleshooting', [
        'Music stutters? Your <b>body blocks 2.4 GHz</b>. A phone in the back pocket, opposite the ear, is the worst spot. Move it to the front.',
        'Won’t connect? <b>“Forget”</b> the device on your phone and pair again from scratch.',
        'Lots of 2.4 GHz Wi-Fi nearby? Moving your router to <b>5 GHz</b> gives Bluetooth more room.',
        'Only accept <b>pairing requests you expect</b>, and keep phones and earbuds updated. Bluetooth bugs get fixed in updates.',
        'Item trackers rotate their <b>random addresses</b> so strangers can’t follow them. Phones can also warn you about an unknown tag travelling with you.'
      ])}

      ${H.nerd('under the hood', `
        <ul>
          <li><b>Modulation</b>: GFSK. A 1 nudges the frequency slightly up and a 0 slightly down (the "pitch" method). Classic EDR adds π/4-DQPSK and 8DPSK for 2 and 3 Mbps.</li>
          <li><b>BLE PHYs</b>: 1M, 2M, and <b>Coded</b> (S=2/S=8), which trades speed for roughly 4× range.</li>
          <li><b>Channels</b>: Classic uses 79 × 1 MHz with 625 µs slots (1,600 hops/s). BLE uses 40 × 2 MHz: 3 advertising (37/38/39 at 2402, 2426 and 2480 MHz) and 37 data channels.</li>
          <li><b>Hopping</b>: the Classic hop sequence comes from the central’s address and clock. BLE uses Channel Selection Algorithm #2 per connection event. <b>AFH</b> keeps a channel map of good and bad channels.</li>
          <li><b>Topology</b>: a piconet has 1 central and up to 7 active peripherals (Classic). BLE centrals can handle many more. Bluetooth Mesh relays messages across many nodes.</li>
          <li><b>Connection interval</b>: BLE devices meet every 7.5 ms to 4 s. Slave latency lets a peripheral skip meetings when it has nothing to say.</li>
          <li><b>GATT</b>: data is organised as services and characteristics (e.g. Heart Rate service 0x180D, measurement 0x2A37).</li>
          <li><b>Security</b>: LE Secure Connections uses ECDH (P-256). Pairing methods are Just Works, Numeric Comparison, Passkey Entry and Out-of-Band (e.g. via NFC). Resolvable private addresses rotate to protect privacy.</li>
          <li><b>Bluetooth 6.0</b> adds <b>Channel Sounding</b> for centimetre-level distance measuring, handy for digital car keys and finding things.</li>
        </ul>`)}

      ${H.fact('Bluetooth is named after <b>Harald “Bluetooth” Gormsson</b>, a Viking king who united Danish tribes over 1,000 years ago, just as Bluetooth unites gadgets. The logo is his initials, <b>ᚼ</b> and <b>ᛒ</b>, written in ancient runes and joined together! ᛒ')}
    `,

    sketches: {
      pair(d) {
        d.rect(24, 120, 96, 66, { fill: 'white', style: 'solid', rough: 0.8 });
        d.emoji(72, 152, '🎧', 34);
        d.rect(150, 40, 170, 56, { fill: 'yellow', style: 'solid', rough: 1.2 });
        d.text(235, 60, '📣 “Buds Pro:', { size: 15 });
        d.text(235, 80, 'free to pair!”', { size: 15 });
        d.path('M150 80 L118 124', { stroke: 'dark', sw: 2 });
        d.rect(420, 60, 92, 160, { fill: 'pink', style: 'solid', rough: 0.8 });
        d.rect(432, 76, 68, 120, { fill: 'white', style: 'solid', rough: 0.5 });
        d.text(466, 96, 'Nearby:', { size: 13, bold: true });
        d.text(466, 120, '🎧 Buds Pro', { size: 12 });
        d.text(466, 142, '⌚ Watch', { size: 12 });
        d.text(466, 164, '🏷️ Tag', { size: 12 });
        d.arrow(130, 160, 410, 160, { color: 'blue', bend: -30, label: '1 · advertise', tc: 'blue' });
        d.arrow(410, 198, 130, 198, { color: 'mint', bend: -26, label: '2 · pair + 🔑', ly: 26, tc: 'mint' });
        d.text(270, 232, 'pair once → reconnect automatically', { size: 15, color: 'pink' });
      },
      hop(d) {
        const cols = 14, rows = 8, X0 = 40, Y0 = 30, cw = 34, rh = 22;
        d.rect(X0, Y0 + 2 * rh, cols * cw, 3 * rh, { fill: 'red', style: 'hachure', gap: 9, rough: 0.6 });
        d.text(X0 + cols * cw + 8, Y0 + 3.5 * rh, 'busy\nWi-Fi', { size: 13, color: 'red', anchor: 'start' });
        for (let r = 0; r <= rows; r++) d.line(X0, Y0 + r * rh, X0 + cols * cw, Y0 + r * rh, { stroke: 'grey', sw: 1, rough: 0.2 });
        const path = [6, 1, 7, 0, 5, 1, 7, 6, 0, 5, 7, 1, 6, 0];
        let p = '';
        path.forEach((r, k) => { const x = X0 + (k + 0.5) * cw, y = Y0 + (r + 0.5) * rh; p += (k ? ' L' : 'M') + x + ' ' + y; d.circle(x, y, 12, { fill: 'blue', style: 'solid', rough: 0.3 }); });
        d.path(p, { stroke: 'blue', sw: 2.2, rough: 0.3 });
        d.mover('🐸', p, 6, { size: 20 });
        d.text(20, Y0 + rows * rh / 2, 'channel', { size: 13, rot: -90 });
        d.text(X0 + (cols * cw) / 2, Y0 + rows * rh + 18, 'time → (each dot = one packet)', { size: 14 });
        d.text(280, 232, 'hops dodge the busy channels', { size: 16, color: 'pink' });
      }
    },

    init(root) {
      const $ = q => root.querySelector(q);
      const cv = $('#btCv'), out = $('#btOut'), boxes = ['#btW1', '#btW6', '#btW11'].map($), afh = $('#btAfh'), go = $('#btGo');
      if (!cv) return;
      const ctx = cv.getContext('2d');
      const F0 = 2400, F1 = 2483.5, WIFI = [2412, 2437, 2462];
      const draw = () => {
        const W = cv.width, Hh = cv.height, pl = 14, pr = 14, pt = 34, pb = 30;
        const X = f => pl + ((f - F0) / (F1 - F0)) * (W - pl - pr);
        const ink = getComputedStyle(cv).color || '#26243a';
        const on = WIFI.filter((_, i) => boxes[i].checked);
        const busy = f => on.some(c => Math.abs(f - c) <= 11);
        const chans = []; for (let k = 0; k < 40; k++) chans.push(2402 + 2 * k);
        const good = chans.filter(f => !busy(f));
        const pool = afh.checked && good.length ? good : chans;
        ctx.clearRect(0, 0, W, Hh);
        ctx.font = '700 15px "Kalam", "Comic Sans MS", cursive'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        on.forEach(c => {
          ctx.fillStyle = 'rgba(255,159,28,0.22)'; ctx.fillRect(X(c - 11), pt, X(c + 11) - X(c - 11), Hh - pt - pb);
          ctx.fillStyle = '#ff9f1c'; ctx.fillText(`📶 Wi-Fi ch ${WIFI.indexOf(c) * 5 + 1}`, X(c), 16);
        });
        chans.forEach(f => { ctx.strokeStyle = 'rgba(140,140,170,0.25)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(X(f), pt); ctx.lineTo(X(f), Hh - pb); ctx.stroke(); });
        ctx.fillStyle = ink; ctx.fillText('2.400 GHz', X(2405), Hh - 12); ctx.fillText('2.480 GHz', X(2478), Hh - 12);
        ctx.fillText('← 40 Bluetooth LE channels →', W / 2, Hh - 12);
        const n = 60, rh = (Hh - pt - pb) / n;
        let hits = 0, prev = null;
        ctx.lineWidth = 1.5;
        for (let i = 0; i < n; i++) {
          let f;
          do { f = pool[(Math.random() * pool.length) | 0]; } while (pool.length > 1 && f === prev);
          const x = X(f), y = pt + (i + 0.5) * rh, bad = busy(f);
          if (prev != null) { ctx.strokeStyle = 'rgba(58,134,255,0.35)'; ctx.beginPath(); ctx.moveTo(X(prev), y - rh); ctx.lineTo(x, y); ctx.stroke(); }
          if (bad) { hits++; ctx.fillStyle = '#ff4757'; ctx.fillText('✖', x, y); }
          else { ctx.fillStyle = '#3a86ff'; ctx.beginPath(); ctx.arc(x, y, 3.2, 0, 7); ctx.fill(); }
          prev = f;
        }
        out.innerHTML = !on.length
          ? `No Wi-Fi nearby: all 60 hops landed on quiet channels ✅. Tick a Wi-Fi box to add some traffic.`
          : afh.checked && good.length
            ? `🧠 Smart hopping skipped the busy channels and used only the <b>${good.length}</b> quiet ones: <b>${hits}</b> of 60 packets lost ✅`
            : `❌ <b>${hits}</b> of 60 hops landed on channels busy with Wi-Fi. Those packets were lost and had to be sent again. <span class="muted">Tick 🧠 smart hopping to dodge them!</span>`;
      };
      [...boxes, afh].forEach(b => b.addEventListener('change', draw));
      go.addEventListener('click', draw);
      draw();
    },

    scene: {
      ground: [20, 11], cam: [0, 5.4, 11], look: [0, 1.2, 0], dur: 12,
      build(st) {
        const W = {};
        W.phone = st.add(K.phone({ at: [-1.6, 0, 1.0], label: '📱 Phone', screen: 'ᛒ', color: C.blue, scale: 1.25 }));
        W.pAnt = new T.Vector3(-1.6, 1.0, 1.0);
        // listener wearing earbuds
        W.buddy = st.add(K.buddy({ at: [3.6, 0, 0.4], color: C.mint, s: 1.4, label: '🧑 Listener', labelY: 2.05 }));
        const head = W.buddy.children[0];
        W.buds = [-1, 1].map(sx => {
          const b = K.group(K.sphere(0.09, C.white, { seg: 14, finish: 'gloss' }), K.at(K.cyl(0.028, 0.028, 0.18, C.white, { seg: 8, finish: 'gloss' }), 0, -0.1, 0.02));
          b.position.set(sx * 0.33, 0.73, 0.02); head.add(b);
          return b;
        });
        W.bAnt = new T.Vector3(3.6 - 0.46, 1.02, 0.42);
        // smartwatch on a little stand
        W.watch = new T.Group();
        W.watch.add(K.at(K.cyl(0.18, 0.24, 0.72, C.cream, { seg: 18, finish: 'matte' }), 0, 0.36, 0));
        const band = K.rot(K.torus(0.24, 0.06, C.purple, { finish: 'rubber' }), 0, Math.PI / 2, 0); band.position.y = 0.92; W.watch.add(band);
        W.watch.add(K.at(K.box(0.4, 0.46, 0.1, C.ink, { finish: 'glass', radius: 0.06 }), 0, 0.92, 0.27));
        W.face = K.at(K.label('💓 72', { size: 0.17, bg: '#1b2440', fg: '#ff8fb1', border: '#1b2440' }), 0, 0.92, 0.36);
        W.watch.add(W.face);
        W.watch.position.set(-5, 0, -1.2);
        K.tag(W.watch, '⌚ Watch', 1.5, { size: 0.34, color: C.purple });
        st.add(W.watch);
        W.wAnt = new T.Vector3(-5, 1.0, -0.9);
        // item tag and keyboard
        W.tag = st.add(K.group(K.cyl(0.24, 0.24, 0.08, C.white, { seg: 24, finish: 'gloss' }), K.at(K.rot(K.torus(0.12, 0.025, C.steel, { finish: 'metal' }), Math.PI / 2, 0, 0), 0.28, 0.04, 0)));
        W.tag.position.set(1.6, 0.04, -3.3);
        K.tag(W.tag, '🏷️ Item tag', 0.7, { size: 0.32, color: C.orange });
        W.kb = new T.Group();
        W.kb.add(K.box(1.3, 0.08, 0.48, C.grey, { finish: 'satin', radius: 0.03 }));
        for (let r = 0; r < 3; r++) for (let k = 0; k < 10; k++) W.kb.add(K.at(K.box(0.09, 0.04, 0.09, C.white, { round: false, ink: false }), -0.54 + k * 0.12, 0.06, -0.13 + r * 0.13));
        W.kb.position.set(-4.6, 0.04, 2.2); W.kb.rotation.y = 0.3;
        K.tag(W.kb, '⌨️ Keyboard', 0.65, { size: 0.32, color: C.steel });
        st.add(W.kb);
        // a Wi-Fi router that crowds the air (step 4)
        W.router = st.add(K.router({ at: [-1.2, 0, -3.8], label: '📶 Busy Wi-Fi router', color: C.orange }));
        W.rWaves = st.add(K.at(K.waves({ color: C.orange, max: 5, speed: 0.5 }), -1.2, 0.35, -3.8));
        W.router.visible = W.rWaves.visible = false;
        // rainbow of hop lanes between the phone and the earbuds
        W.lanes = [];
        W.laneGroup = new T.Group();
        for (let i = 0; i < LANES; i++) {
          const l = K.cable(W.pAnt, W.bAnt, { arc: 0.3 + i * 0.24, r: 0.024, color: RAINBOW[i], opacity: 0.28, fresh: true });
          W.lanes.push(l); W.laneGroup.add(l);
        }
        W.laneTag = K.at(K.label('🌈 each arc = one channel', { size: 0.3, color: C.blue }), 0.8, 2.95, 0.7);
        W.laneGroup.add(W.laneTag);
        W.laneGroup.visible = false; st.add(W.laneGroup);
        W.panel = st.add(K.at(K.panel({ title: 'ᛒ Bluetooth', color: C.blue, w: 5 }), 0.6, 4.6, -1.6));
        W.panel.visible = false;
        st.add(K.at(K.tree({ s: 0.85 }), 6.8, 0, -3.2), K.at(K.tree({ s: 0.7 }), -7.6, 0, -3.4), K.at(K.tree({ s: 0.75 }), 7.4, 0, 2.8));
        // flash a lane so you can see the hop
        W.lit = (i, s, col) => {
          const m = W.lanes[i].material;
          m.opacity = 0.95; if (col != null) m.color.setHex(col);
          setTimeout(() => { if (s.alive) { m.opacity = s.laneOp ? s.laneOp(i) : 0.28; } }, 420);
        };
        return W;
      },
      steps: [
        {
          chip: '1 · I’m here!', title: 'Advertising: “I’m here, and free to pair!” 📣', cam: [0, 5, 10.5], look: [0, 1, -0.2], dur: 13,
          text: 'Gadgets that want friends <b>advertise</b>. Several times a second they shout a tiny message with their name, on 3 special channels. The phone <b>scans</b>, listening on those channels, and builds the list you see in Settings. Item tags keep advertising all day, which is how passing phones can help find your lost keys! 🔑',
          async run(s, W) {
            const devs = [[W.buds[0], W.bAnt, '📣 Buds Pro'], [W.watch, W.wAnt, '📣 Watch'], [W.tag, new T.Vector3(1.6, 0.4, -3.3), '📣 Tag'], [W.kb, new T.Vector3(-4.6, 0.3, 2.2), '📣 Keyboard']];
            devs.forEach(([, p]) => s.add(K.at(K.waves({ color: C.blue, max: 1.5, speed: 0.8, n: 2 }), p.x, Math.max(0.1, p.y - 0.4), p.z)));
            s.undoLater(() => K.relabel(W.phone, '📱 Phone'));
            K.relabel(W.phone, '📱 🔍 scanning…');
            const found = [];
            await s.loop(async () => {
              for (const [, p, name] of devs) {
                if (!s.alive) return;
                const c = K.curve(p, W.pAnt, { arc: 0.8 });
                await s.send({ color: C.blue, label: name, size: 0.22, labelSize: 0.26 }, [c], { speed: 6, lift: 0.1 });
                if (!s.alive) return;
                const short = name.replace('📣 ', '');
                if (!found.includes(short)) { found.push(short); s.log(`📱 heard: “${short}”`); }
                K.relabel(W.phone, `📱 found: ${found.join(', ')}`);
              }
              await s.sleep(0.8);
            }, 0.4);
          }
        },
        {
          chip: '2 · Pairing', title: 'Pairing: becoming friends 🤝', cam: [-3.2, 4.2, 8], look: [-3.2, 1.1, 0], dur: 15,
          text: 'You tap “Watch” on the phone. The two devices swap hellos, then both show the <b>same 6-digit number</b>, and you check they match ✅. That proves no sneaky device is in the middle. Next they do some clever maths to create a <b>shared secret key</b> 🔑 without ever sending the key itself. Both save it (<b>bonding</b>), so next time they reconnect automatically and encrypted. Earbuds have no screen, so they use a simpler “Just Works” pairing.',
          async run(s, W) {
            const c = K.curve(W.pAnt, W.wAnt, { arc: 1.0 });
            s.undoLater(() => K.relabel(W.phone, '📱 Phone'));
            await s.loop(async () => {
              K.relabel(W.phone, '📱 pairing with Watch…');
              const live = () => s.alive;
              await s.send({ color: C.sky, label: '👋 pair?', size: 0.24 }, [c], { speed: 4.5, lift: 0.1 });
              await s.send({ color: C.sky, label: '👋 ok!', size: 0.24 }, [[c, true]], { speed: 4.5, lift: 0.1 });
              const code = String(100000 + ((Math.random() * 900000) | 0)).replace(/(\d{3})(\d{3})/, '$1 $2');
              const a = s.label(`🔢 ${code}`, [W.pAnt.x, 2.5, W.pAnt.z], { size: 0.36, color: C.orange });
              const b = s.label(`🔢 ${code}`, [W.wAnt.x, 2.6, W.wAnt.z], { size: 0.36, color: C.orange });
              s.pop(a); s.pop(b);
              s.log(`🔢 both screens show ${code}. Do they match?`);
              await s.sleep(1.6);
              a.userData.set(`✅ ${code} matches!`, { color: C.mint }); b.userData.set(`✅ ${code}`, { color: C.mint });
              s.log('✅ you tap “Pair”: no impostor in the middle', '#2fd6a0');
              await s.sleep(0.6);
              await Promise.all([
                s.send({ color: C.yellow, label: '🧮', size: 0.22 }, [c], { speed: 4.5, lift: 0.1 }),
                s.send({ color: C.yellow, label: '🧮', size: 0.22 }, [[c, true]], { speed: 4.5, lift: 0.1 })
              ]);
              s.log('🔑 both work out the same secret key, which is never sent', '#ffd84f');
              const k1 = s.label('🔑 saved', [W.pAnt.x, 2.5, W.pAnt.z], { size: 0.34, color: C.yellow });
              const k2 = s.label('🔑 saved', [W.wAnt.x, 2.6, W.wAnt.z], { size: 0.34, color: C.yellow });
              s.remove(a); s.remove(b);
              if (live()) K.relabel(W.phone, '📱 bonded with Watch 🔐');
              await s.sleep(1.4);
              await s.send({ color: C.purple, label: '🔒 data', lock: true, size: 0.26 }, [[c, true]], { speed: 4.5, lift: 0.1 });
              s.log('🔒 from now on everything is encrypted');
              await s.sleep(1.4);
              s.remove(k1); s.remove(k2);
            }, 0.4);
          }
        },
        {
          chip: '3 · Hopping', title: 'Hop, hop, hop: a new channel for every packet 🐇', cam: [1, 4.6, 10.4], look: [0.9, 2.2, 0], dur: 15,
          text: 'Each arc is a different <b>channel</b>, a slightly different radio pitch. Bluetooth sends every tiny packet on a <b>different channel</b>, following a secret hopping pattern both sides know. Classic Bluetooth hops <b>1,600 times per second</b> (slowed way down here!). If one channel is noisy, only one tiny packet is lost, and it’s re-sent on the next hop.',
          async run(s, W) {
            s.show(W.laneGroup, true); s.show(W.panel, true);
            s.set(W.panel.userData, 'title', '🐇 Hop pattern (each dot = one packet)');
            const hops = [];
            const paint = () => W.panel.userData.paint((c, x, y, w, h, L) => hopChart(c, x, y, w, h, L, hops, false));
            let prev = -1, n = 0;
            await s.loop(async () => {
              let i; do { i = (Math.random() * LANES) | 0; } while (i === prev);
              prev = i; n++;
              hops.push({ lane: i }); paint();
              W.lit(i, s);
              if (n % 5 === 1) s.log(`🐇 hop → channel ${laneCh(i)}`);
              await s.send({ color: RAINBOW[i], label: '🎵', size: 0.2, labelSize: 0.24 }, [W.lanes[i]], { speed: 8, lift: 0 });
            }, 0.12);
          }
        },
        {
          chip: '4 · Dodging Wi-Fi', title: 'Smart hopping dodges busy channels 🚧', cam: [0.4, 4.8, 10.6], look: [0.6, 2, -0.6], dur: 18,
          text: 'A busy Wi-Fi router 📶 fills some channels with its own traffic (the red arcs). At first, Bluetooth keeps hopping onto them and packets get <b>lost</b> 💥 and re-sent. Then <b>adaptive hopping</b> 🧠 kicks in: both devices notice those channels keep failing and <b>leave them out</b> of the pattern. Now every hop lands on a quiet channel!',
          async run(s, W) {
            s.show(W.laneGroup, true); s.show(W.panel, true); s.show(W.router, true); s.show(W.rWaves, true);
            s.set(W.panel.userData, 'title', '🚧 Busy channels');
            let smart = false;
            s.laneOp = i => (BUSY.includes(i) ? (smart ? 0.06 : 0.5) : 0.28);
            s.undoLater(() => W.lanes.forEach((l, i) => { l.material.color.setHex(RAINBOW[i]); l.material.opacity = 0.28; }));
            const paintLanes = () => W.lanes.forEach((l, i) => { if (BUSY.includes(i)) { l.material.color.setHex(C.red); l.material.opacity = s.laneOp(i); } });
            paintLanes();
            const hops = [];
            const paint = () => W.panel.userData.paint((c, x, y, w, h, L) => hopChart(c, x, y, w, h, L, hops, true));
            let prev = -1;
            await s.loop(async () => {
              smart = false; paintLanes(); hops.length = 0;
              s.log('📶 Wi-Fi is using some channels → those hops fail', '#ff9fb8');
              for (let k = 0; k < 9 && s.alive; k++) {
                let i; do { i = (Math.random() * LANES) | 0; } while (i === prev || (k % 3 === 1 && !BUSY.includes(i)));
                prev = i;
                const bad = BUSY.includes(i);
                hops.push({ lane: i, bad }); paint();
                W.lit(i, s);
                if (bad) {
                  const p = s.packet({ color: C.red, label: '🎵', size: 0.2 });
                  await s.tween(0.5, u => { W.lanes[i].userData.curve.getPointAt(u * 0.5, p.position); }, K.E.lin);
                  if (!s.alive) return;
                  const boom = s.label('💥', p.position.clone().add(new T.Vector3(0, 0.3, 0)), { size: 0.5, bg: 'none' });
                  await s.drop(p); s.remove(p); s.remove(boom);
                  s.log(`💥 lost on channel ${laneCh(i)} → re-send on the next hop`, '#ff9fb8');
                } else await s.send({ color: RAINBOW[i], label: '🎵', size: 0.2 }, [W.lanes[i]], { speed: 8, lift: 0 });
              }
              if (!s.alive) return;
              smart = true; paintLanes();
              s.log('🧠 adaptive hopping: skip the busy channels!', '#2fd6a0');
              for (let k = 0; k < 12 && s.alive; k++) {
                let i; do { i = (Math.random() * LANES) | 0; } while (i === prev || BUSY.includes(i));
                prev = i;
                hops.push({ lane: i }); paint();
                W.lit(i, s);
                await s.send({ color: RAINBOW[i], label: '🎵', size: 0.2 }, [W.lanes[i]], { speed: 8, lift: 0 });
              }
              await s.sleep(0.8);
            }, 0.3);
          }
        },
        {
          chip: '5 · Napping', title: 'Sleep, wake, whisper, sleep 😴', cam: [-2.6, 4.6, 10], look: [-2.6, 2.2, -0.6], dur: 15,
          text: 'Bluetooth Low Energy is a champion napper. The watch’s radio is <b>off</b> almost all the time 😴. At moments agreed with the phone, it wakes up, sends a <b>tiny packet</b> (<i>“💓 72”</i>, just a few bytes), hears a quick reply, and goes straight back to sleep. Look at the power graph: mostly flat, with tiny blips. That’s how a watch lasts days and a tracker tag lasts a year on a coin battery! 🪙',
          async run(s, W) {
            s.show(W.panel, true);
            s.set(W.panel.userData, 'title', '🔋 Watch radio power');
            const p0 = W.panel.position.clone();
            W.panel.position.set(-1.2, 3.8, -2.2); s.undoLater(() => W.panel.position.copy(p0));
            const c = K.curve(W.wAnt, W.pAnt, { arc: 1.0 });
            const zz = s.label('😴 zzz', [W.wAnt.x, 2.3, W.wAnt.z], { size: 0.36, color: C.steel });
            const samples = Array(120).fill(0.04);
            let awake = 0, acc = 1;
            s.frame((t, dt) => {
              acc += dt; if (acc < 0.05) return; acc = 0;
              samples.push(awake > 0 ? 0.92 : 0.04 + Math.random() * 0.02); samples.shift();
              W.panel.userData.paint((cx, x, y, w, h, L) => {
                cx.fillStyle = L.ink; cx.font = `700 20px ${L.font}`; cx.textAlign = 'left'; cx.textBaseline = 'top';
                cx.fillText('⚡ awake', x, y); cx.fillText('😴 asleep', x, y + h - 26);
                trace(cx, x + 100, y, w - 100, h, u => samples[Math.min(samples.length - 1, (u * samples.length) | 0)] * 2 - 1, '#2fd6a0', 4);
              });
            });
            let bpm = 72;
            s.undoLater(() => W.face.userData.set('💓 72'));
            await s.loop(async () => {
              await s.sleep(1.6);
              if (!s.alive) return;
              awake = 1; zz.userData.set('⚡ awake!', { color: C.orange });
              bpm = 68 + ((Math.random() * 10) | 0);
              W.face.userData.set(`💓 ${bpm}`);
              await s.send({ color: C.pink, label: `💓 ${bpm}`, size: 0.22 }, [c], { speed: 9, lift: 0.1 });
              await s.send({ color: C.mint, label: '👍', size: 0.2 }, [[c, true]], { speed: 9, lift: 0.1 });
              awake = 0; zz.userData.set('😴 zzz', { color: C.steel });
              s.log(`⌚ woke for a moment, sent “💓 ${bpm}”, back to sleep`);
            }, 0);
          }
        },
        {
          chip: '6 · Music', title: 'From song to sound: squeeze, hop, play 🎵', cam: [1.2, 4.2, 9], look: [1, 1.8, 0.4], dur: 16,
          text: 'A song is too big to send as it is. So the phone’s <b>codec</b> (like AAC or LC3) <b>squeezes</b> it, throwing away sounds your ears would hardly notice (📦 big → 📦 small). The small packets hop across channels to the earbuds, which keep a little <b>buffer</b> of music so a lost packet doesn’t cause a gap. That buffer is why there’s a tiny delay in wireless earbuds!',
          async run(s, W) {
            s.show(W.laneGroup, true);
            s.undoLater(() => K.relabel(W.buddy, '🧑 Listener'));
            let buf = 2, prev = -1, n = 0;
            const bar = () => '▮'.repeat(buf) + '▯'.repeat(5 - buf);
            s.frame((t, dt) => { if (Math.random() < dt * 1.6) { buf = Math.max(0, buf - 1); K.relabel(W.buddy, `🎧 buffer ${bar()}`); } });
            K.relabel(W.buddy, `🎧 buffer ${bar()}`);
            s.log('🎼 raw music: ~1,411 kbps, too big!');
            await s.loop(async () => {
              n++;
              const raw = s.packet({ color: C.orange, label: n === 1 ? '🎼 raw music' : '🎼', size: 0.62, labelSize: 0.28 }, [W.pAnt.x, W.pAnt.y + 0.4, W.pAnt.z]);
              await s.sleep(0.25);
              await s.tween(0.45, p => raw.scale.setScalar(1 - 0.65 * p), K.E.inOut);
              if (!s.alive) return;
              if (n === 1) s.log('🗜️ codec squeezes it to ~250 kbps', '#ffd84f');
              s.remove(raw);
              let i; do { i = (Math.random() * LANES) | 0; } while (i === prev);
              prev = i; W.lit(i, s);
              await s.send({ color: RAINBOW[i], label: '🎵', size: 0.22 }, [W.lanes[i]], { speed: 7, lift: 0 });
              if (!s.alive) return;
              buf = Math.min(5, buf + 1); K.relabel(W.buddy, `🎧 buffer ${bar()}`);
              const note = s.label(['🎵', '🎶', '♪'][n % 3], [3.6 + (Math.random() - 0.5) * 0.6, 2.3, 0.5], { size: 0.4, bg: 'none' });
              const y0 = note.position.y;
              s.tween(1.2, p => { note.position.y = y0 + p * 0.9; note.material.opacity = 1 - p; }, K.E.out).then(() => s.alive && s.remove(note));
            }, 0.05);
          }
        },
        {
          chip: '7 · Piconet', title: 'One phone, many gadgets: a piconet 🕸️', cam: [-1, 5.6, 10], look: [-1, 0.8, -0.6], dur: 15,
          text: 'Your phone is the <b>boss (central)</b> of a tiny network called a <b>piconet</b>, and your gadgets are its <b>peripherals</b>. The phone gives each gadget its own time slots, so earbuds, watch, keyboard and tag can all stay connected at once. It switches between them so fast that it feels simultaneous. Newer gadgets can even form a <b>Bluetooth mesh</b>, passing messages along like a bucket chain.',
          async run(s, W) {
            const ends = [[W.bAnt, C.mint, '🎵'], [W.wAnt, C.purple, '💓'], [new T.Vector3(-4.6, 0.3, 2.2), C.steel, '⌨️'], [new T.Vector3(1.6, 0.35, -3.3), C.orange, '🏷️']];
            const curves = ends.map(([p]) => K.curve(W.pAnt, p, { arc: 0.9 }));
            ends.forEach(([p, col]) => s.add(K.line([W.pAnt, p], col, { dashed: true, dash: 0.2, gap: 0.14 })));
            s.undoLater(() => K.relabel(W.phone, '📱 Phone'));
            K.relabel(W.phone, '📱 central (the boss)');
            const slot = s.label('', [W.pAnt.x, 2.7, W.pAnt.z], { size: 0.32, color: C.blue });
            await s.loop(async () => {
              for (let i = 0; i < ends.length && s.alive; i++) {
                const [, col, em] = ends[i];
                slot.userData.set(`⏱️ slot ${i + 1}: ${['earbuds', 'watch', 'keyboard', 'tag'][i]}`, { color: col });
                await s.send({ color: col, label: em, size: 0.22 }, [curves[i]], { speed: 8, lift: 0.05 });
                await s.send({ color: col, label: '↩︎', size: 0.18 }, [[curves[i], true]], { speed: 9, lift: 0.05 });
              }
              s.log('🕸️ one central, four peripherals, each in its own time slot');
            }, 0.2);
          }
        }
      ]
    },

    quiz: [
      { q: 'Why does Bluetooth keep hopping between channels?', o: ['It gets bored', 'To dodge interference and share the crowded 2.4 GHz band', 'To use more battery', 'To find the internet'], a: 1, why: 'Each packet goes on a different channel. A noisy channel only spoils one tiny packet, and smart hopping skips bad channels altogether.' },
      { q: 'What does “pairing” do?', o: ['Charges both devices', 'Lets two devices agree on a secret key so they can reconnect securely later', 'Makes the music louder', 'Connects to Wi-Fi'], a: 1, why: 'Pairing creates a shared secret key (never sent over the air). Bonding saves it for next time.' },
      { q: 'How does Bluetooth Low Energy save so much battery?', o: ['It uses solar panels', 'It sleeps almost all the time and wakes briefly to send tiny packets', 'It only works at night', 'It sends data by sound'], a: 1, why: 'The radio is on for a tiny fraction of the time, so coin batteries can last months.' },
      { q: 'Why is there a tiny delay with wireless earbuds?', o: ['Radio waves are slow', 'Music is squeezed by a codec and kept in a small buffer to cover hiccups', 'The earbuds are far away', 'The phone is thinking'], a: 1, why: 'Compressing, sending and buffering takes a little time, but it keeps the music smooth.' }
    ]
  });
})();
