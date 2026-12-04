(function () {
  'use strict';
  const NET = window.NET, K = NET.K, C = K.C || {};
  const T = window.THREE;

  const HUB = [-3.0, 0, -0.6], WR = [-6.6, 0, -3.4], CLOUD = [3.4, 3.4, -4.2], CAM = [0.6, 0, -3.6], TH = [-4.4, 0, -3.8];
  const BULBS = [[-6.8, 0, 1.4], [-4.6, 0, 3.3], [-1.5, 0, 3.4], [0.9, 0, 1.1]];
  const BTN = [1.4, 0, 3.7], PH = [-1.4, 0, 0.9], HP = [-0.5, 0, 1.6], AWAY = [3.4, 0, 4.4];
  const SOIL = [7.6, 0, 2.6], TOWER = [5.2, 0, -2.8], DOOR = [-8.0, 0, -1.8];
  const up = (p, y = 1.0) => [p[0], y, p[2]];
  const ON = () => K.mat(C.yellow, { basic: true }), OFF = () => K.mat(C.grey, { basic: true });
  const light = (s, W, i, on) => s.set(W.bulbs[i].userData.bulb, 'material', on ? ON() : OFF());
  const IFS = { door: ['🚪 the front door opens', 'home/door/front', 'open'], hot: ['🌡️ it gets hotter than 25 °C', 'home/living/temp', '26.5'], sun: ['🌇 the sun sets', 'sky/sun', 'down'], move: ['🏃 motion in the garden', 'home/garden/motion', 'yes'] };
  const THENS = { light: ['💡 turn on the hall light', 'home/hall/light/set', 'on'], alert: ['📱 send a phone alert', 'phone/alerts', 'Heads up!'], fan: ['🌀 start the fan', 'home/living/fan/set', 'on'], cam: ['📹 start recording', 'home/garden/cam/record', 'start'] };

  NET.chapter({
    id: 'smarthome', title: 'Smart Homes & the Internet of Things', short: 'Smart Homes & IoT', emoji: '💡', color: 'yellow', level: 'Everyday', mins: 12,
    blurb: 'Light bulbs, doorbells and soil sensors on the network: the radios they use, mesh networks, phone control, publish/subscribe with MQTT, battery tricks — and keeping gadgets safe.',
    eli5: 'Imagine your house had <b>eyes, ears and hands</b> 👀👂🙌. Sensors are the eyes and ears (“the door opened!”, “it’s hot!”). A <b>hub</b> is the little brain 🧠. Lights, fans and locks are the hands that <b>do</b> things. They all whisper to each other over tiny radios — that’s the <b>Internet of Things</b>.',

    body: H => `
      ${H.scene('A house where things talk', 'Sensors, bulbs, a hub, your phone and even a far-away farm. Follow the tiny messages!')}

      ${H.section('🌍', 'IoT is everywhere', '“Things” = anything with a sensor or motor that joins a network.', H.cards([
        ['🏠', 'Homes', 'Lights, locks, thermostats, doorbells, robot vacuums, speakers.', 'yellow'],
        ['🌾', 'Farms', 'Soil-moisture sensors water crops only when needed.', 'lime'],
        ['🏙️', 'Cities', 'Smart parking, bins that say “I’m full”, streetlights that dim.', 'sky'],
        ['❤️', 'Health', 'Watches that count steps and heartbeats.', 'pink'],
        ['🏭', 'Factories', 'Machines that warn “I’ll break soon” before they do.', 'orange'],
        ['🚗', 'Cars', 'Maps, music and updates over the mobile network.', 'purple']
      ]))}

      ${H.section('🧠', 'Sense → think → act', '', H.story('Eyes, a brain and hands', 'senses', '0 0 560 250', `
        <p><b>Sensors</b> 🌡️🚪📹 measure the world and send small messages: “21 °C”, “door: open”.</p>
        <p>A <b>hub</b> or the <b>cloud</b> 🧠 decides what to do using <b>rules</b>: <i>if the door opens after dark, turn on the hall light.</i></p>
        <p><b>Actuators</b> 💡🌀🔒 do the job: switch on, spin, lock.</p>`))}

      ${H.section('📻', 'Which radio for which gadget?', 'Gadgets choose between speed, range and battery life — you can’t have all three!', H.table(['Radio', 'Range', 'Battery life', 'Good for'], [
        ['📶 Wi-Fi', '~30 m', 'hours–days (plug it in)', 'cameras, speakers, TVs'],
        ['🎧 Bluetooth LE', '~10 m', 'months', 'watches, headphones, trackers'],
        ['🕸️ Zigbee / Thread / Z-Wave', '~10–30 m per hop, mesh', '1–2 years', 'bulbs, switches, door sensors'],
        ['📡 LoRaWAN', '2–15 km', '5–10 years', 'farms, water meters, cities'],
        ['📱 NB-IoT / LTE-M', 'mobile network', 'years', 'trackers, smart meters, bikes']
      ], 'yellow'))}

      ${H.section('🛠️', 'Build an automation', 'Pick a trigger and an action. See the rule and the messages it sends.', H.widget('🧩 IF this THEN that', `
        <div class="row"><label>IF <select id="shIf" aria-label="trigger">${Object.entries(IFS).map(([k, v]) => `<option value="${k}">${v[0]}</option>`).join('')}</select></label>
        <label>THEN <select id="shThen" aria-label="action">${Object.entries(THENS).map(([k, v]) => `<option value="${k}">${v[0]}</option>`).join('')}</select></label></div>
        <div class="decide"><div class="ans" id="shOut"></div></div>`, 'try it'))}

      ${H.tips('🔒 Smart-gadget safety', [
        'Change <b>default passwords</b> the moment you set a gadget up. Botnets like <i>Mirai</i> took over hundreds of thousands of cameras that still used factory passwords.',
        'Keep gadgets <b>updated</b> — pick brands that promise updates for years.',
        'Put gadgets on a <b>guest or IoT network</b>, away from your laptop and phone.',
        'Prefer gadgets that work <b>locally</b> (e.g. Matter) so they keep working if the Internet or the company’s cloud goes down.',
        'Turn off features you don’t use, like remote access or <b>UPnP</b>.',
        'Cameras and microphones: check where the recordings go and who can see them.'
      ], true)}

      ${H.nerd('IoT protocols', `
        <ul>
          <li><b>MQTT</b>: publish/subscribe through a <b>broker</b>. Topics look like <code>home/door/front</code>. QoS 0/1/2 choose “maybe”, “at least once” or “exactly once”. <i>Retained</i> messages give new subscribers the last value.</li>
          <li><b>Matter</b>: a shared smart-home language from big tech companies, running over Wi-Fi, Ethernet and <b>Thread</b>. One gadget works with many apps.</li>
          <li><b>Thread</b> is an IPv6 mesh for tiny battery devices (using <b>6LoWPAN</b> to squeeze IPv6 headers). A <b>border router</b> connects it to your home network.</li>
          <li><b>CoAP</b>: a tiny HTTP-like protocol over UDP for very small devices.</li>
          <li><b>Edge computing</b>: process data in the hub or gateway (e.g. “is that a person?”) instead of sending all video to the cloud.</li>
        </ul>`)}

      ${H.fact('There are around <b>18 billion</b> connected IoT gadgets — more than <b>two for every person</b> on Earth! 🌍💡')}
    `,

    init(root) {
      const $ = id => root.querySelector('#' + id);
      const upd = () => {
        const i = IFS[$('shIf').value], t = THENS[$('shThen').value];
        $('shOut').innerHTML = `<b>📜 Rule:</b> IF ${i[0]} THEN ${t[0]}<br>
          <b>1.</b> sensor publishes <code>${i[1]}</code> = <code>${i[2]}</code> → 📌 broker (hub)<br>
          <b>2.</b> the rule engine is subscribed to <code>${i[1]}</code>, so it hears it instantly<br>
          <b>3.</b> it publishes <code>${t[1]}</code> = <code>${t[2]}</code><br>
          <b>4.</b> the gadget subscribed to that topic does it ✅ — all inside your home, in about 0.1 s`;
      };
      $('shIf').addEventListener('change', upd); $('shThen').addEventListener('change', upd); upd();
    },

    sketches: {
      senses(d) {
        d.circle(90, 120, 120, { fill: 'sky', style: 'hachure' }); d.text(90, 60 - 10, 'SENSE', { size: 20, bold: true });
        d.emoji(70, 110, '🌡️', 30); d.emoji(110, 120, '🚪', 30); d.emoji(85, 150, '📹', 26);
        d.circle(280, 120, 120, { fill: 'yellow', style: 'hachure' }); d.text(280, 50, 'THINK', { size: 20, bold: true });
        d.emoji(280, 120, '🧠', 46);
        d.circle(470, 120, 120, { fill: 'mint', style: 'hachure' }); d.text(470, 50, 'ACT', { size: 20, bold: true });
        d.emoji(450, 110, '💡', 30); d.emoji(492, 122, '🌀', 30); d.emoji(468, 152, '🔒', 26);
        d.arrow(152, 120, 218, 120, { color: 'blue', flow: true }); d.arrow(342, 120, 408, 120, { color: 'orange', flow: true });
        d.text(280, 220, '“door opened after dark” → “hall light ON”', { size: 16, color: 'purple' });
        d.mover('✉️', 'M150 120 L410 120', 2.4, { size: 20 });
      }
    },

    scene: {
      ground: [20, 12], cam: [0, 10, 12.5], look: [0, 0.6, 0], dur: 15,
      build(st) {
        const W = {};
        st.add(K.at(K.zone(10, 9.2, C.yellow, { label: '🏠 smart home', opacity: 0.14, floor: 'wood' }), -3, 0, 0));
        st.add(K.at(K.zone(5.4, 9.2, C.lime, { label: '🌾 farm (5 km away!)', opacity: 0.25, floor: 'grass' }), 6.6, 0, 0));
        W.wr = st.add(K.router({ at: WR, label: '📡 Wi-Fi router' }));
        W.hub = st.add(K.router({ at: HUB, color: C.yellow, label: '🧠 smart hub' }));
        W.cloud = st.add(K.cloud({ at: CLOUD, s: 0.55, label: '☁️ app cloud', labelY: 1.1 }));
        W.bulbs = BULBS.map((p, i) => st.add(K.bulb({ at: p, label: `💡 bulb ${i + 1}`, labelY: 1.05 })));
        W.btn = st.add(K.group(K.box(0.4, 0.4, 0.12, C.white), K.at(K.box(0.18, 0.18, 0.06, C.pink), 0, 0, 0.08)));
        W.btn.position.set(BTN[0], 0.7, BTN[2]); K.tag(W.btn, '🔘 switch', 0.6);
        W.th = st.add(K.sensor({ at: TH, color: C.orange, label: '🌡️ thermostat' }));
        const cam = K.group(K.at(K.cyl(0.04, 0.04, 1.2, C.grey, { seg: 6 }), 0, 0.6, 0), K.at(K.box(0.45, 0.3, 0.35, C.white), 0, 1.3, 0), K.at(K.cyl(0.1, 0.1, 0.12, C.ink), 0, 1.3, 0.22));
        cam.children[2].rotation.x = Math.PI / 2; cam.position.set(...CAM); K.tag(cam, '📹 camera', 1.95); W.cam = st.add(cam);
        // door with a sensor
        const door = new T.Group(); door.position.set(...DOOR);
        const panel = K.at(K.box(0.1, 1.5, 0.9, C.brown), 0, 0.75, 0.45); door.add(panel);
        W.doorPivot = door;
        st.add(door);
        st.add(K.at(K.box(0.14, 0.3, 0.12, C.white), -7.9, 1.25, -0.75));
        st.add(K.at(K.label('🚪 door sensor', { size: 0.3, color: C.brown }), -7.6, 1.9, -0.6));
        W.phone = st.add(K.phone({ at: PH, label: '📱 phone' }));
        W.hp = st.add(K.headphones({ at: HP, label: '🎧', labelY: 0.75 }));
        W.away = st.add(K.phone({ at: AWAY, color: C.purple, screen: '🏫', label: '📱 you, at school' }));
        W.laptop = st.add(K.laptop({ at: [-6.2, 0, -1.2], color: C.blue, label: '💻 laptop', scale: 0.85 }));
        W.soil = st.add(K.sensor({ at: SOIL, color: C.mint, label: '🌱 soil sensor' }));
        W.tower = st.add(K.tower({ at: TOWER, h: 2.6, color: C.purple, label: '📡 LoRa gateway' }));
        return W;
      },
      steps: [
        {
          chip: '💡 Things', title: 'Things that talk 💡', dur: 14,
          text: 'Every gadget here sends tiny messages to the <b>smart hub</b> 🧠: the thermostat says “21 °C”, the door sensor says “closed”, the bulbs say “I’m on”. Some gadgets <b>sense</b> (sensors 🌡️), some <b>do</b> (actuators 💡). Messages are tiny — often just a few bytes!',
          async run(s, W) {
            const msgs = [[TH, '🌡️ 21 °C', C.orange], [[-7.9, 1.2, -0.75], '🚪 closed', C.brown], [BULBS[1], '💡 on', C.yellow], [CAM, '📹 no motion', C.sky], [BULBS[3], '💡 on', C.yellow], [BTN, '🔘 ready', C.pink]];
            let k = 0;
            await s.loop(async () => {
              const [from, t, c] = msgs[k++ % msgs.length];
              const p = s.packet({ color: c, label: t, size: 0.22 });
              await s.hop(p, [up(from, 1.1), up(HUB, 0.9)], { speed: 4 });
              s.remove(p); if (k <= msgs.length) s.log(`${t} → 🧠 hub`);
            }, 0.5);
          }
        },
        {
          chip: '📻 Radios', title: 'Different radios for different jobs 📻', cam: [1, 10.5, 12.5], look: [1, 0.6, 0], dur: 17,
          text: '<b>Wi-Fi</b> 📶 is fast but power-hungry — fine for a plugged-in camera. <b>Bluetooth LE</b> 🎧 is a tiny bubble for headphones and watches. <b>Zigbee/Thread</b> 🕸️ make a low-power mesh between bulbs and sensors. <b>LoRa</b> 📡 is slow, but reaches a farm <b>kilometres</b> away on a small battery!',
          async run(s, W) {
            const wv = s.add(K.waves({ color: C.sky, max: 3.2, speed: 0.45 })); wv.position.set(WR[0], 0.5, WR[2]);
            const wv2 = s.add(K.waves({ color: C.sky, max: 1.8, speed: 0.6 })); wv2.position.set(CAM[0], 1.3, CAM[2]);
            const ble = s.add(K.burst({ color: C.purple })); ble.scale.setScalar(0.75); ble.position.set(-0.95, 0.5, 1.25); s.pulse(ble, 0.2, 4);
            const mesh = [[HUB, BULBS[0]], [HUB, BULBS[1]], [BULBS[1], BULBS[2]], [BULBS[2], BULBS[3]], [HUB, BULBS[3]], [BULBS[2], BTN]];
            mesh.forEach(([a, b]) => s.add(K.line([up(a, 0.5), up(b, 0.5)], C.lime, { dashed: true })));
            s.add(K.line([up(SOIL, 0.9), up(TOWER, 2.3)], C.purple, { dashed: true, dash: 0.4, gap: 0.3 }));
            const b = s.add(K.board(['📶 Wi-Fi: fast, hungry, ~30 m', '🎧 Bluetooth LE: tiny bubble, ~10 m', '🕸️ Zigbee/Thread: low-power mesh', '📡 LoRa: slow, but 5–15 km!'], { title: '📻 radios', color: C.yellow, w: 3.6 }));
            b.position.set(-2.4, 4.0, -3.2);
            await s.loop(async () => {
              const p = s.packet({ color: C.mint, label: '🌱 soil: dry', size: 0.2 });
              await s.hop(p, [up(SOIL, 0.9), up(TOWER, 2.3)], { speed: 1.4 });
              s.log('📡 LoRa: slow and tiny, but it reached the gateway from far away');
              await s.hop(p, [up(TOWER, 2.3), CLOUD], { speed: 5 }); s.remove(p);
            }, 1.2);
          }
        },
        {
          chip: '🕸️ Mesh', title: 'Mesh: the bulbs pass messages along 🕸️', cam: [-1.5, 9, 10.5], look: [-1.8, 0.6, 1.4], dur: 18,
          text: 'The wall switch 🔘 is too far from the hub to shout directly. No problem: in a <b>mesh</b>, mains-powered gadgets like bulbs act as <b>repeaters</b> and pass the message along, hop by hop. If one bulb is unplugged 🔌, the mesh <b>finds another way</b>.',
          async run(s, W) {
            const links = [[BTN, BULBS[2]], [BULBS[2], BULBS[1]], [BULBS[1], HUB], [BTN, BULBS[3]], [BULBS[3], HUB]];
            links.forEach(([a, b]) => s.add(K.line([up(a, 0.5), up(b, 0.5)], C.lime, { dashed: true })));
            let broken = false;
            await s.loop(async () => {
              const route = broken ? [BTN, BULBS[3], HUB] : [BTN, BULBS[2], BULBS[1], HUB];
              const p = s.packet({ color: C.pink, label: '🔘 lights on!', size: 0.24 });
              await s.hop(p, route.map(r => up(r, 1.0)), { speed: 3, pause: 0.25 });
              s.remove(p); if (!s.alive) return;
              s.log(broken ? '🕸️ rerouted via bulb 4 → hub ✅' : '🕸️ switch → bulb 3 → bulb 2 → hub ✅', '#2fd6a0');
              if (!broken) {
                await s.sleep(0.8); if (!s.alive) return;
                broken = true; s.show(W.bulbs[2], false);
                s.label('🔌 bulb 3 unplugged!', up(BULBS[2], 1.3), { size: 0.34, color: C.red });
                s.log('🔌 bulb 3 was unplugged…', '#ff9fb8');
              }
            }, 1.2);
          }
        },
        {
          chip: '📱 Phone', title: 'Tap your phone → the light turns on 📱', cam: [0, 10, 12.5], look: [-0.5, 0.8, 0], dur: 18,
          text: 'At school, you tap “living room light” 📱. The message goes to the company’s <b>cloud</b> ☁️, down to your <b>home</b>, to the hub, and the bulb lights up 💡. At home, a <b>local</b> app (like Matter) can talk to the hub <b>directly</b> — faster, and it works even if the Internet is down.',
          async run(s, W) {
            s.undoLater(() => K.setScreen(W.away, '🏫'));
            await s.loop(async () => {
              light(s, W, 1, false); light(s, W, 0, false);
              K.setScreen(W.away, '👆');
              s.log('👆 tap: “living room light ON” (from school)');
              const p = s.packet({ color: C.purple, label: '💡 on, please', size: 0.24 });
              await s.hop(p, [up(AWAY, 1.0), CLOUD, up(WR, 1.2), up(HUB, 1.0), up(BULBS[1], 1.0)], { speed: 5 });
              s.remove(p); if (!s.alive) return;
              light(s, W, 1, true); s.log('💡 on! (via the cloud ≈ 300 ms)', '#2fd6a0');
              await s.sleep(1.4); if (!s.alive) return;
              s.log('🏠 now at home: the phone talks to the hub directly (local)');
              const q = s.packet({ color: C.mint, label: '🏠 local: on', size: 0.24 });
              await s.hop(q, [up(PH, 1.0), up(HUB, 1.0), up(BULBS[0], 1.0)], { speed: 5 });
              s.remove(q); if (!s.alive) return;
              light(s, W, 0, true); s.log('⚡ on! (local ≈ 50 ms, no Internet needed)', '#2fd6a0');
              await s.sleep(2);
            }, 0.4);
          }
        },
        {
          chip: '📌 Publish', title: 'Sensors publish, others subscribe (MQTT) 📌', cam: [-3.5, 9, 10.5], look: [-4, 0.8, -0.6], dur: 18,
          text: 'The door sensor doesn’t know who cares about the door. It just <b>publishes</b> “<code>home/door</code> = open” to the <b>broker</b> 📌 in the hub. Everyone who <b>subscribed</b> to that topic hears it at once: your phone 📱 gets a note, an <b>automation</b> turns on the hall light 💡, and the camera starts recording 📹.',
          async run(s, W) {
            const b = s.add(K.board(['📌 home/door  → 📱 phone, 🧩 automation', '📌 home/temp  → 🌀 fan rule', '📌 home/hall/light/set → 💡 bulb 1'], { title: '📌 broker: who listens to what', color: C.yellow, w: 3.9 }));
            b.position.set(-3.0, 3.9, -3.0);
            s.undoLater(() => (W.doorPivot.rotation.y = 0));
            await s.loop(async () => {
              light(s, W, 0, false);
              await s.tween(0.8, p => (W.doorPivot.rotation.y = p * 1.2));
              s.log('🚪 the door opens!');
              const p = s.packet({ color: C.brown, label: 'home/door = open', size: 0.24 });
              await s.hop(p, [[-7.9, 1.3, -0.75], up(HUB, 1.1)], { speed: 4 }); s.remove(p);
              if (!s.alive) return;
              s.log('📌 broker → everyone subscribed to home/door', '#ffd84f');
              await Promise.all([
                (async () => { const q = s.packet({ color: C.pink, label: '📱 “door opened”', size: 0.22 }); await s.hop(q, [up(HUB, 1.1), up(PH, 1.0)], { speed: 4 }); s.remove(q); })(),
                (async () => { const q = s.packet({ color: C.yellow, label: '💡 hall light: on', size: 0.22 }); await s.hop(q, [up(HUB, 1.1), up(BULBS[0], 1.0)], { speed: 4 }); s.remove(q); light(s, W, 0, true); })(),
                (async () => { const q = s.packet({ color: C.sky, label: '📹 record!', size: 0.22 }); await s.hop(q, [up(HUB, 1.1), up(CAM, 1.5)], { speed: 4 }); s.remove(q); })()
              ]);
              if (!s.alive) return;
              s.log('✅ phone notified, light on, camera recording', '#2fd6a0');
              await s.sleep(1.5);
              await s.tween(0.8, p => (W.doorPivot.rotation.y = (1 - p) * 1.2));
              await s.sleep(0.6);
            }, 0.3);
          }
        },
        {
          chip: '😴 Battery', title: 'Battery savers: sleep, wake, whisper 😴', cam: [5.5, 8.5, 10.5], look: [6.2, 1, 0], dur: 16,
          text: 'The farm sensor has no plug. Its trick: <b>sleep almost all the time</b> 😴. Every so often it wakes up ⏰, measures the soil, whispers <b>one tiny message</b> over LoRa, and goes straight back to sleep. Awake for a split second each time → its battery lasts <b>years</b> 🔋.',
          async run(s, W) {
            const z = s.label('😴 zzz', up(SOIL, 2.0), { size: 0.4, color: C.purple });
            const b = s.add(K.board(['⏰ wakes every 15 minutes', '⚡ awake 0.01% of the time', '🔋 battery: about 5 years'], { title: '🌱 soil sensor', color: C.lime, w: 3.0 }));
            b.position.set(6.6, 4.0, -0.8);
            await s.loop(async () => {
              z.userData.set('😴 zzz…', { color: C.purple });
              await s.sleep(2.2); if (!s.alive) return;
              z.userData.set('⏰ awake! measuring…', { color: C.orange });
              await s.sleep(0.6); if (!s.alive) return;
              const p = s.packet({ color: C.mint, label: '🌱 32% wet', size: 0.2 });
              await s.hop(p, [up(SOIL, 0.9), up(TOWER, 2.3)], { speed: 2 });
              z.userData.set('😴 back to sleep', { color: C.purple });
              await s.hop(p, [up(TOWER, 2.3), CLOUD], { speed: 5 }); s.remove(p);
              s.log('📈 farmer’s app: “field 3 is fine, no watering today” 🌾', '#2fd6a0');
            }, 0.5);
          }
        },
        {
          chip: '🔒 Safety', title: 'Keep gadgets in their own network 🔒', cam: [-2.5, 10, 11.5], look: [-3, 0.6, 0], dur: 18,
          text: 'A cheap camera with an <b>old password</b> gets hacked 😈. If it sits on the same network as your laptop, the attacker can sneak across. On a separate <b>IoT network</b>, the router blocks it 🚫. Then a <b>firmware update</b> 🔄 fixes the hole for good.',
          async run(s, W) {
            s.add(K.at(K.zone(9.6, 2.6, C.red, { label: '🧱 IoT network (gadgets only)', opacity: 0.18, lz: 1.6 }), -3.2, 0, 2.4));
            s.add(K.at(K.zone(3.2, 2.2, C.blue, { label: '💻 main network', opacity: 0.2, lz: -1.4 }), -6.2, 0, -1.4));
            await s.loop(async () => {
              const u = s.undo.length; s.color(W.cam, C.red); const red = s.undo.splice(u);
              const bad = s.label('😈 hacked!', up(CAM, 2.4), { size: 0.36, color: C.red });
              s.log('😈 camera hacked (it still had password “1234”)', '#ff9fb8');
              const p = s.packet({ color: C.red, label: '😈 → laptop?', size: 0.24 });
              await s.hop(p, [up(CAM, 1.4), up(WR, 1.2)], { speed: 4 });
              K.relabel(p, '🚫 IoT can’t reach main network', { color: C.red });
              s.log('🧱 router: IoT network → main network = blocked', '#2fd6a0');
              await s.sleep(0.7); await s.drop(p); s.remove(p);
              if (!s.alive) { red.forEach(f => f()); return; }
              const f = s.packet({ color: C.mint, label: '🔄 firmware update', size: 0.24 });
              await s.hop(f, [CLOUD, up(WR, 1.2), up(CAM, 1.4)], { speed: 4 }); s.remove(f);
              red.reverse().forEach(fn => fn()); s.remove(bad);
              if (!s.alive) return;
              s.log('✅ patched + new password — camera is safe again', '#2fd6a0');
              await s.sleep(2.5);
            }, 0.3);
          }
        }
      ]
    },

    quiz: [
      { q: 'Which is an actuator?', o: ['A thermometer', 'A smart light bulb that turns on', 'A door sensor', 'A microphone'], a: 1, why: 'Actuators DO things; sensors measure.' },
      { q: 'Why do farm sensors use LoRa instead of Wi-Fi?', o: ['It’s faster', 'It reaches kilometres on a tiny battery', 'It’s prettier', 'Wi-Fi is illegal on farms'], a: 1, why: 'Slow but long-range and super low power.' },
      { q: 'In a Zigbee/Thread mesh, what happens if one bulb is unplugged?', o: ['Everything stops', 'Messages find another path', 'The hub explodes', 'Wi-Fi turns off'], a: 1, why: 'Meshes route around missing nodes.' },
      { q: 'In MQTT, the door sensor…', o: ['Calls every phone directly', 'Publishes to a topic on a broker; subscribers get it', 'Emails the cloud', 'Shouts in Morse code'], a: 1, why: 'Publish/subscribe decouples senders and receivers.' },
      { q: 'Best first step when you get a new smart camera?', o: ['Change the default password and update it', 'Point it at the street', 'Connect it to every network', 'Never restart it'], a: 0, why: 'Default passwords are how botnets grow.' }
    ]
  });
})();
