/* Scenes: home city, cloud basics, global infrastructure, compute, storage, databases */
(function () {
  'use strict';
  const S = window.SCENES, C = Lab.C;
  const Ts = () => Lab.T;

  /* ================= HOME: AWS CITY ================= */
  S.city = {
    cam: { th: 0.5, ph: 0.98, r: 31, t: [0, 1.5, 0] }, spin: 0.05, rMin: 12, rMax: 55,
    hint: 'Tap a building to open its chapter',
    legend: [['blue', 'data packets flying around'], ['yellow', 'tap a label to jump in']],
    build(L, x) {
      L.cyl(17, 0.3, C.sky, [0, -0.95, 0], { seg: 48, outline: false });
      L.cyl(13.2, 0.65, C.lime, [0, -0.65, 0], { seg: 48 });
      const hub = L.cloud([0, 4.4, 0], 1.7, 0xffffff, { name: 'hub', label: '☁️ The AWS Cloud', lc: 'big' });
      L.bob(hub, 0.25, 1);
      L.person([0, 0, 0], C.pink, { name: 'kid' });
      const chs = window.CHAPTERS || [];
      x.b = [];
      chs.forEach((ch, i) => {
        const a = i / chs.length * Math.PI * 2 - Math.PI / 2;
        const R = i % 2 ? 10.2 : 7.6;
        const px = Math.cos(a) * R, pz = Math.sin(a) * R;
        const h = 1.4 + ((ch.num * 7) % 5) * 0.55;
        L.link([0, 0.04, 0], [px, 0.04, pz], C.sand, { r: 0.14 });
        L.bldg([px, 0, pz], 1.6, h, 1.6, C[ch.c] || C.blue, {
          rot: Math.atan2(-px, -pz), name: 'ch-' + ch.id, label: ch.num + ' ' + ch.emoji + ' ' + ch.short, lc: 'sm click',
          click: () => { location.hash = '#ch-' + ch.id; }
        });
        x.b.push('ch-' + ch.id);
      });
      let acc = 0;
      L.tick(dt => {
        acc += dt;
        if (acc > 0.5 && x.b.length) { acc = 0; L.send('hub', L.pick1(x.b), { c: L.pick1([C.blue, C.pink, C.orange, C.purple, C.green]), hit: false, dur: 1.3 }); }
      });
    },
    flows: [
      {
        n: '🗺️ Take the tour', run: async (L) => {
          L.say('Welcome to AWS City! Every building is one chapter of this sketchbook. ☁️ The big cloud in the middle is AWS itself.');
          await L.wait(4);
          L.say('The little glowing balls are packets of data, zooming between services all day long. That is how AWS "talks".');
          await L.cam({ th: 1.6, r: 24 }, 4);
          L.say('Beginner buildings teach what the cloud is. Taller ones go deeper: networks, security, scaling and real production systems.');
          await L.cam({ th: 3.0, r: 26 }, 4);
          L.say('Tap any building label to walk inside its chapter. Each one has its own 3D lab like this. Have fun! 🎉');
          await L.cam({ th: 0.5, r: 31 }, 3);
        }
      },
      {
        n: '🚀 Launch a website', run: async (L, x) => {
          L.say('Let\'s follow one visitor. Our kid 🧒 opens a website that runs on AWS…');
          await L.send('kid', 'hub', { c: C.pink, label: 'hello?' });
          L.say('The cloud passes the request to Compute (the computers that run code)…');
          await L.send('hub', 'ch-compute', { c: C.pink });
          L.say('Compute asks the Database for the data it needs…');
          await L.send('ch-compute', 'ch-database', { c: C.purple, label: 'get data' });
          await L.send('ch-database', 'ch-compute', { c: C.purple });
          L.say('…grabs pictures from Storage…');
          await L.send('ch-compute', 'ch-storage', { c: C.orange });
          await L.send('ch-storage', 'ch-compute', { c: C.orange });
          L.say('…and sends the finished page back. Many services worked together in less than a second! ⚡');
          await L.path(['ch-compute', 'hub', 'kid'], { c: C.green, label: 'page!' });
          L.float('kid', '😀 Yay!', 'ok');
        }
      }
    ]
  };

  /* ================= 1. WHAT IS THE CLOUD ================= */
  S.cloud = {
    cam: { th: 0.2, ph: 1.08, r: 25, t: [0, 1.6, 0] }, rMax: 45,
    hint: 'Drag to look around',
    legend: [['blue', 'your request'], ['green', 'the answer'], ['red', 'trouble']],
    build(L, x) {
      L.ground(30, 15);
      L.house([-11, 0, -3], C.yellow, { label: '🏠 Your home' });
      L.person([-10, 0, 2], C.blue, { name: 'you', label: '🙋 You' });
      L.laptop([-8.8, 0, 2.3], C.sky);
      x.closet = L.server([-7, 0, -3.2], C.grey, { name: 'closet', label: '🗄️ Your own server', hide: true });
      x.net = L.cloud([-2, 3.4, 0], 1.35, 0xffffff, { name: 'net', label: '🌐 The Internet' });
      L.bob(x.net, 0.2, 1.2);
      L.cloud([1.8, 5, -3.5], 0.8, 0xffffff);
      L.bldg([8.5, 0, -4.2], 8, 3.4, 2.6, C.orange, { name: 'dc', label: '🏭 AWS data center' });
      L.plate(10, 5.4, C.sand, [8.5, 0, 1.3], { label: 'rented servers' });
      x.s = [];
      for (let i = 0; i < 8; i++) {
        const sx = 4.8 + (i % 4) * 2.45, sz = i < 4 ? 0 : 2.6;
        x.s.push(L.server([sx, 0.12, sz], C.orange, { name: 's' + i, hide: i > 1 }));
      }
      x.u = [];
      for (let i = 0; i < 6; i++) x.u.push(L.person([-12 + (i % 3) * 1.6, 0, 4.2 + Math.floor(i / 3) * 1.8], [C.pink, C.green, C.purple, C.teal, C.orange, C.yellow][i], { name: 'u' + i, hide: true }));
    },
    flows: [
      {
        n: '📨 Visit a website', run: async (L, x) => {
          L.say('You type a web address and press Enter. Your request leaves your laptop as a tiny packet of data…');
          await L.send('you', 'net', { label: 'GET /cats', c: C.blue });
          L.say('It zooms across the Internet to an AWS data center, a giant building full of computers.');
          await L.send('net', 'dc', { c: C.blue });
          await L.send('dc', 's0', { c: C.blue });
          L.say('A server (a computer you RENT from AWS) builds the web page for you…');
          await L.pop(x.s[0], 0.3); await L.wait(0.7);
          L.say('…and sends it back. The whole trip takes less than a blink! ⚡');
          await L.path(['s0', 'net', 'you'], { c: C.green, label: '🐱 page' });
          L.float('you', '😀 Loaded!', 'ok');
          await L.wait(1.4);
          L.say('That computer belongs to AWS. You just borrow it, like renting a bike instead of buying one. 🚲');
        }
      },
      {
        n: '🏠 The old way', run: async (L, x) => {
          L.say('Long ago (well, 2005 😄) a company bought its own server and kept it in a closet.');
          await L.spawn(x.closet); await L.wait(1.2);
          L.say('Then the website became popular. Lots of visitors arrive at once…');
          for (let i = 0; i < 6; i++) { L.spawn(x.u[i], 0.4); await L.wait(0.15); }
          const sends = [];
          for (let i = 0; i < 6; i++) { sends.push(L.send('u' + i, 'closet', { c: C.blue })); await L.wait(0.25); }
          await Promise.all(sends);
          L.tint(x.closet, C.red, 0.5); L.shake(x.closet, 1.2);
          L.float('closet', '🔥 Too busy!', 'bad');
          L.say('One server can\'t handle them all. It overheats and the site goes down. 😱');
          await L.wait(1.4);
          for (let i = 0; i < 6; i += 2) L.float('u' + i, '😡', 'bad');
          await L.wait(1.4);
          L.say('Buying another server takes weeks and costs a lot. And at night, when nobody visits, it just sits there costing money. 😴💸');
          L.float('closet', '💸 $$$', 'money', { life: 2.5 });
        }
      },
      {
        n: '☁️ The cloud way', run: async (L, x) => {
          L.say('Same popular website, but now it runs in the AWS cloud.');
          for (let i = 0; i < 6; i++) { L.spawn(x.u[i], 0.4); await L.wait(0.12); }
          await L.wait(0.6);
          L.say('When visitors pour in, AWS hands you more servers in minutes. Click, done! 🪄');
          for (let i = 2; i < 6; i++) { L.spawn(x.s[i], 0.5); await L.wait(0.2); }
          const all = [];
          for (let i = 0; i < 6; i++) { all.push(L.path(['u' + i, 'net', 's' + i], { c: C.blue })); await L.wait(0.2); }
          await Promise.all(all);
          const back = [];
          for (let i = 0; i < 6; i++) back.push(L.path(['s' + i, 'net', 'u' + i], { c: C.green }));
          await Promise.all(back);
          for (let i = 0; i < 6; i++) L.float('u' + i, '😀', 'ok');
          await L.wait(1.4);
          L.say('Rush is over? The extra servers go back to AWS and you stop paying for them. Pay only for what you use! 💰');
          for (let i = 5; i >= 2; i--) { L.vanish(x.s[i]); await L.wait(0.2); }
          for (let i = 0; i < 6; i++) L.vanish(x.u[i]);
        }
      },
      {
        n: '🧰 What can I rent?', run: async (L, x) => {
          L.say('AWS rents out much more than computers. It has 200+ services, like a giant toy library for builders.');
          const items = [['🖥️', C.orange, 'Computers'], ['🪣', C.red, 'Storage'], ['🗄️', C.blue, 'Databases'], ['🛣️', C.purple, 'Networks'], ['🔐', C.green, 'Security'], ['🧠', C.pink, 'AI'], ['📬', C.teal, 'Messages'], ['📊', C.yellow, 'Analytics']];
          for (let i = 0; i < items.length; i++) {
            const a = i / items.length * Math.PI * 2;
            const g = L.gbox(1, items[i][1], items[i][0], [8.5 + Math.cos(a) * 4.2, 4.6 + Math.sin(a) * 1.2, -1 + Math.sin(a) * 2.4], { label: items[i][2], lc: 'sm', spawn: true });
            L.spawn(g, 0.5); L.spinY(g, 0.6);
            L.send('dc', g, { c: items[i][1], hit: false });
            await L.wait(0.45);
          }
          L.say('You mix and match these like LEGO bricks to build almost anything: games, shops, apps, even AI chatbots. 🧱');
        }
      }
    ]
  };

  /* ================= 2. GLOBAL INFRASTRUCTURE ================= */
  const LAND = [[50, -100, 1.3], [40, -95, 1.2], [60, -120, 1], [35, -82, 0.8], [55, -72, 0.9], [22, -102, 0.7], [64, -150, 0.7], [70, -100, 0.9], [72, -40, 0.8],
  [-8, -60, 1.1], [-22, -58, 0.9], [-38, -66, 0.6], [2, -70, 0.7],
  [50, 10, 0.8], [44, 24, 0.7], [56, 32, 0.8], [62, 16, 0.6], [40, -4, 0.55],
  [10, 20, 1.2], [-4, 22, 1.1], [-20, 26, 0.9], [24, 10, 1], [26, 30, 0.7], [8, 40, 0.6],
  [52, 88, 1.5], [62, 110, 1.2], [36, 105, 1.2], [21, 79, 0.9], [30, 50, 0.9], [46, 62, 1.1], [64, 140, 0.9], [15, 102, 0.7], [36, 138, 0.45], [-2, 114, 0.6],
  [-25, 134, 1], [-31, 145, 0.7]];
  const REG = [['use1', 'N. Virginia', 38.9, -77.4], ['usw2', 'Oregon', 45.6, -121], ['cac1', 'Canada', 45.5, -73.6], ['sae1', 'São Paulo', -23.5, -46.6],
  ['euw1', 'Ireland', 53.3, -6.3], ['euc1', 'Frankfurt', 50.1, 8.7], ['afs1', 'Cape Town', -33.9, 18.4], ['mec1', 'UAE', 24.5, 54.4],
  ['aps1', 'Mumbai', 19.1, 72.9], ['apse1', 'Singapore', 1.35, 103.8], ['apne1', 'Tokyo', 35.7, 139.7], ['apse2', 'Sydney', -33.9, 151.2]];
  function ll(lat, lon, r) {
    const T = Ts(); const p = (90 - lat) * Math.PI / 180, t = (lon + 180) * Math.PI / 180;
    return new T.Vector3(-r * Math.sin(p) * Math.cos(t), r * Math.cos(p), r * Math.sin(p) * Math.sin(t));
  }
  function faceLon(L, x, lat, lon) {
    const v = ll(lat, lon, 1); const a = Math.atan2(v.x, v.z);
    let phi = L.goal.th - a; const cur = x.G.rotation.y;
    while (phi - cur > Math.PI) phi -= Math.PI * 2; while (phi - cur < -Math.PI) phi += Math.PI * 2;
    x.spin = false;
    return L.tween(1.4, k => { x.G.rotation.y = cur + (phi - cur) * k; });
  }
  S.global = {
    cam: { th: 0.3, ph: 1.2, r: 19, t: [0, 5, 0] }, rMax: 60,
    hint: 'Drag to spin the planet',
    legend: [['orange', 'Region'], ['yellow', 'edge location'], ['blue', 'Availability Zone']],
    build(L, x) {
      const T = L.T;
      const G = x.G = L.group([0, 5, 0]); x.spin = true;
      const R = 4.6;
      L.put(G, L.solid(new T.SphereGeometry(R, 48, 32), C.ocean), 0, 0, 0);
      const Z = new T.Vector3(0, 0, 1), Y = new T.Vector3(0, 1, 0);
      LAND.forEach(([la, lo, s]) => {
        const m = L.solid(new T.SphereGeometry(1, 16, 10), C.lime, { ot: 0.05 });
        const p = ll(la, lo, R - 0.08); m.position.copy(p);
        m.quaternion.setFromUnitVectors(Z, p.clone().normalize()); m.scale.set(s * 0.95, s * 0.95, 0.25);
        G.add(m);
      });
      x.pins = {};
      REG.forEach(([code, name, la, lo]) => {
        const pin = new T.Group(); const p = ll(la, lo, R);
        pin.position.copy(p); pin.quaternion.setFromUnitVectors(Y, p.clone().normalize()); G.add(pin);
        L.put(pin, L.solid(new T.CylinderGeometry(0.05, 0.05, 0.6, 8), C.dark, { outline: false }), 0, 0.3, 0);
        L.put(pin, L.solid(new T.SphereGeometry(0.2, 14, 10), C.orange), 0, 0.68, 0);
        pin.userData.h = 0.7;
        L.node('r-' + code, pin, 0.68);
        pin.userData.lbl = L.label(name, pin, { dy: 1.05, cls: 'sm', face: G });
        x.pins[code] = pin;
      });
      // edge locations
      const EDGE = [[47.6, -122.3], [37.8, -122.4], [34, -118], [41.9, -87.6], [40.7, -74], [25.8, -80.2], [29.8, -95.4], [19.4, -99.1], [-34.6, -58.4], [4.7, -74], [51.5, -0.1], [48.9, 2.35], [52.4, 4.9], [40.4, -3.7], [45.5, 9.2], [59.3, 18], [52.2, 21], [41, 29], [30, 31.2], [-1.3, 36.8], [6.5, 3.4], [-26.2, 28], [25.2, 55.3], [28.6, 77.2], [13, 77.6], [22.3, 114.2], [31.2, 121.5], [37.6, 127], [34.7, 135.5], [14.6, 121], [-6.2, 106.8], [-37.8, 145], [-33.9, 151.3], [-36.8, 174.8], [-27.5, 153], [-31.9, 115.9]];
      EDGE.forEach(([la, lo], i) => {
        const m = new T.Mesh(new T.SphereGeometry(0.1, 8, 6), new T.MeshBasicMaterial({ color: C.yellow }));
        m.position.copy(ll(la, lo, R + 0.06)); G.add(m);
        if (i === 32) { m.userData.h = 0; L.node('edge-syd', m, 0); }
      });
      L.tick(dt => { if (x.spin) G.rotation.y += dt * 0.12; });
      // region close-up, 24 units to the right
      L.plate(17, 13, C.sand, [26, -0.2, 0], { h: 0.2, label: 'One Region, e.g. eu-west-1 (Ireland)', lz: 6.3 });
      const AZ = [['a', 21.5, -2.8, C.blue], ['b', 30.5, -2.8, C.purple], ['c', 26, 2, C.teal]];
      x.az = {};
      AZ.forEach(([k, px, pz, c]) => {
        L.zone(5.2, 3.2, 4, c, [px, 0, pz], { label: 'Availability Zone ' + k.toUpperCase() });
        const b1 = L.bldg([px - 1.2, 0, pz], 1.7, 2.2, 1.8, c, { name: 'az-' + k });
        const b2 = L.bldg([px + 1.3, 0, pz + 0.3], 1.5, 1.6, 1.5, c);
        x.az[k] = [b1, b2];
      });
      L.link('az-a', 'az-b', C.pink, { r: 0.07, arc: 0.6 }); L.link('az-b', 'az-c', C.pink, { r: 0.07, arc: 0.6 }); L.link('az-c', 'az-a', C.pink, { r: 0.07, arc: 0.6 });
      L.person([26, 0, 5.6], C.green, { name: 'ruser', label: '🙋 Users' });
    },
    flows: [
      {
        n: '📍 Regions', run: async (L, x) => {
          L.say('AWS has data centers all over the planet. A group of them in one area is called a Region. 🟠 = Region');
          await L.wait(3);
          const tour = [['use1', 'us-east-1 · North Virginia, the oldest and busiest Region', 38.9, -77.4], ['euw1', 'eu-west-1 · Ireland, a favourite in Europe', 53.3, -6.3], ['aps1', 'ap-south-1 · Mumbai, close to users in India', 19.1, 72.9], ['apse2', 'ap-southeast-2 · Sydney, for Australia', -33.9, 151.2]];
          for (const [code, txt, la, lo] of tour) {
            await faceLon(L, x, la, lo);
            L.say(txt); L.pulse('r-' + code, C.orange, 0.8); L.pop(x.pins[code], 0.8);
            await L.wait(2.4);
          }
          L.say('Pick a Region close to your users (faster), where the law says data must live, and with the services and price you need. 🧭');
          x.spin = true;
        }
      },
      {
        n: '🏢 Inside a Region', run: async (L, x) => {
          L.say('Let\'s zoom into one Region…');
          await L.cam({ t: [26, 1, 0], r: 21, th: 0.05, ph: 0.98 }, 1.6);
          L.say('Every Region has at least 3 Availability Zones (AZs). An AZ is one or more data centers with its own power, cooling and network.');
          for (const k of ['a', 'b', 'c']) { L.pulse('az-' + k, C.yellow, 0.7); await L.wait(0.7); }
          L.say('AZs sit kilometres apart (so one flood or fire can\'t hit them all) but are joined by super-fast private fiber. 🧵');
          for (let i = 0; i < 3; i++) { await Promise.all([L.send('az-a', 'az-b', { c: C.pink }), L.send('az-b', 'az-c', { c: C.pink }), L.send('az-c', 'az-a', { c: C.pink })]); }
          L.say('Smart builders copy their app into 2 or 3 AZs. That\'s called "Multi-AZ" and it\'s the #1 trick for staying online.');
        }
      },
      {
        n: '💥 An AZ goes dark', run: async (L, x) => {
          await L.cam({ t: [26, 1, 0], r: 21, th: 0.05, ph: 0.98 }, 1.2);
          L.say('Our app runs in all three AZs. Users are spread across them.');
          for (let i = 0; i < 2; i++) { await Promise.all(['a', 'b', 'c'].map(k => L.send('ruser', 'az-' + k, { c: C.blue }))); }
          L.say('Uh-oh! A storm knocks out power in AZ A. ⚡');
          x.az.a.forEach(b => { L.tint(b, 0x555566, 0.6); L.shake(b, 1); });
          L.float('az-a', '⚡ Power cut!', 'bad');
          await L.wait(1.6);
          L.say('No panic: traffic simply flows to AZ B and AZ C. Users never notice. 😎');
          for (let i = 0; i < 3; i++) { await Promise.all(['b', 'c'].map(k => L.send('ruser', 'az-' + k, { c: C.green }))); }
          L.float('ruser', '😀 Still working!', 'ok');
          await L.wait(1.2);
          L.say('If the app lived only in AZ A, it would be down right now. Always use at least 2 AZs for anything important.');
        }
      },
      {
        n: '🍦 Edge locations', run: async (L, x) => {
          L.say('Far from a Region? AWS also has 600+ small "edge locations" (🟡 dots) close to where people live.');
          await faceLon(L, x, -5, -165);
          await L.wait(0.5);
          L.say('A user in Sydney fetching a video straight from North Virginia: a loooong trip across the planet. 🐢');
          await L.send('r-apse2', 'r-use1', { c: C.red, dur: 3.2, arc: 4, label: '🐢 ~200 ms' });
          L.say('With CloudFront, a copy waits at the nearest edge location. The trip is tiny! ⚡');
          await L.send('r-apse2', 'edge-syd', { c: C.green, dur: 0.6, arc: 0.6, label: '⚡ ~10 ms' });
          L.float('r-apse2', '😀', 'ok');
          L.say('Edge locations work like neighbourhood ice-cream trucks: the treat is already close to you. 🍦');
        }
      }
    ]
  };

  /* ================= 3. COMPUTE ================= */
  S.compute = {
    cam: { th: 0.15, ph: 1.02, r: 25, t: [0, 1, 0] },
    hint: 'Three ways to run code',
    legend: [['blue', 'request'], ['yellow', 'event'], ['orange', 'money spent']],
    build(L, x) {
      L.ground(30, 15);
      L.plate(8.6, 9, C.orange, [-9.6, 0, -0.5], { label: 'EC2: rent a whole computer', h: 0.08, lc: '' });
      L.plate(8.6, 9, C.teal, [0, 0, -0.5], { label: 'Containers: ECS / EKS / Fargate', h: 0.08 });
      L.plate(8.6, 9, C.yellow, [9.6, 0, -0.5], { label: 'Lambda: code that wakes up', h: 0.08 });
      x.ec2 = [];
      for (let i = 0; i < 3; i++) {
        x.ec2.push(L.server([-12 + i * 2.4, 0.08, -2], C.orange, { name: 'ec2' + i, label: 'EC2 #' + (i + 1), lc: 'sm', h: 2 }));
        L.cyl(0.35, 0.5, C.purple, [-12 + i * 2.4 + 0.95, 0.08, -0.9], { label: i === 0 ? 'EBS disk' : null, lc: 'sm' });
      }
      L.person([-9.6, 0.08, 3], C.blue, { name: 'web', label: '🙋 Visitors' });
      // containers
      L.box(6, 0.5, 4, C.dark, [0, 0.08, -1.2], { name: 'host', label: 'cluster', lc: 'sm' });
      x.ct = [];
      const ccol = [C.pink, C.blue, C.green, C.purple, C.orange, C.red];
      for (let i = 0; i < 6; i++) x.ct.push(L.box(1.5, 0.8, 0.9, ccol[i], [-1.9 + (i % 3) * 1.9, 0.58, -2.2 + Math.floor(i / 3) * 1.6], { name: 'ct' + i, hide: i > 2 }));
      L.bldg([0, 0.08, 2.6], 2.2, 1.4, 1.6, C.teal, { name: 'ecr', label: '📦 ECR image registry', lc: 'sm' });
      // lambda
      L.cyl(2.6, 0.12, C.white, [9.6, 0.08, -1.4], { name: 'pad' });
      L.gbox(1.1, C.blue, '🚪', [7.2, 0.08, 2.6], { name: 'api', label: 'API call', lc: 'sm' });
      L.bucket([12, 0.08, 2.6], C.red, { r: 0.7, name: 'upl', label: 'file upload', lc: 'sm' });
      x.lam = [];
      for (let i = 0; i < 8; i++) {
        const a = i / 8 * Math.PI * 2;
        x.lam.push(L.gbox(0.75, C.orange, 'λ', [9.6 + Math.cos(a) * 1.6, 0.2, -1.4 + Math.sin(a) * 1.6], { name: 'l' + i, hide: true }));
      }
    },
    flows: [
      {
        n: '🖥️ EC2 serves visitors', run: async (L, x) => {
          L.say('EC2 = renting a whole computer (an "instance"). You pick its size: tiny t-family for small jobs, big c- or r-family for heavy work.');
          await L.wait(2);
          for (let r = 0; r < 2; r++) for (let i = 0; i < 3; i++) { L.send('web', 'ec2' + i, { c: C.blue, label: r ? null : 'GET' }).then(() => L.pop(x.ec2[i], 0.12)); await L.wait(0.35); }
          await L.wait(1);
          L.say('You control everything inside: operating system, software, patches. Full power, but also full responsibility. 🔧');
          x.ec2.forEach((s, i) => L.float('ec2' + i, ['CPU 35%', 'CPU 42%', 'CPU 38%'][i], ''));
          await L.wait(2);
          L.say('Its hard drive is an EBS volume 🟣, a network disk that keeps your files even if the instance restarts.');
        }
      },
      {
        n: '📦 Containers ship it', run: async (L, x) => {
          L.say('A container packs your app with everything it needs, like a lunchbox that tastes the same anywhere. 🍱');
          await L.wait(2);
          L.say('Container images live in ECR. ECS (or Kubernetes on EKS) places them onto a cluster. With Fargate you don\'t even see the servers.');
          for (let i = 3; i < 6; i++) { await L.send('ecr', 'host', { c: C.teal }); L.spawn(x.ct[i], 0.5); await L.wait(0.2); }
          L.say('Need more? Start more copies in seconds. Each box is the same app, running side by side. 🚀');
          for (let i = 0; i < 6; i++) L.pop(x.ct[i], 0.15);
          await L.wait(1.5);
          L.say('Containers start fast and pack tightly, perfect for microservices.');
        }
      },
      {
        n: '⚡ Lambda wakes up', run: async (L, x) => {
          L.say('Lambda runs a small function only when something happens: an API call, a file upload, a timer… Nothing happens? Nothing runs. 😴');
          await L.wait(2);
          for (let i = 0; i < 8; i++) {
            const src = i % 2 ? 'upl' : 'api';
            L.send(src, 'l' + i, { c: C.yellow, dur: 0.6 }).then(async () => {
              await L.spawn(x.lam[i], 0.3); L.pop(x.lam[i], 0.3); await L.wait(0.6); L.float('l' + i, (100 + i * 17) + ' ms', 'money', { life: 1.2 }); L.vanish(x.lam[i], 0.3);
            });
            await L.wait(0.3);
          }
          await L.wait(1.6);
          L.say('8 events → 8 little Lambdas, all at once. They vanish when done. You pay per millisecond of work. 🧮');
          await L.wait(2);
          L.say('Limits to remember: a single run can last up to 15 minutes. Long jobs belong on EC2 or containers.');
        }
      },
      {
        n: '💤 Nobody is visiting', run: async (L, x) => {
          L.say('3 a.m. Nobody is using the app…');
          await L.wait(1.5);
          for (let r = 0; r < 3; r++) {
            x.ec2.forEach((s, i) => L.float('ec2' + i, '💸', 'money', { life: 1.2 }));
            L.float('host', '💸', 'money', { life: 1.2 });
            await L.wait(0.9);
          }
          L.float('pad', '😴 $0', 'ok', { life: 3 });
          L.say('EC2 servers and a container cluster keep running (and billing) even when idle. Lambda costs nothing while asleep.');
          await L.wait(2.5);
          L.say('Rule of thumb: spiky or rare work ➜ Lambda. Steady 24/7 work ➜ EC2 or containers (often cheaper at scale).');
        }
      }
    ]
  };

  /* ================= 4. STORAGE ================= */
  S.storage = {
    cam: { th: 0.25, ph: 1.0, r: 25, t: [0, 1, 0] },
    hint: 'Four kinds of storage',
    legend: [['blue', 'files moving'], ['teal', 'copies']],
    build(L, x) {
      L.ground(30, 16);
      x.b = L.bucket([-7, 0, 1.5], C.red, { r: 1.6, name: 'bkt', label: '🪣 S3 bucket' });
      x.objs = [];
      [[-7.5, 1.4, 1.2, C.blue], [-6.5, 1.4, 1.9, C.yellow], [-7, 1.6, 1.7, C.green]].forEach(([a, b, c, col], i) => x.objs.push(L.box(0.6, 0.6, 0.6, col, [a, b, c], { name: 'o' + i })));
      x.ia = L.bucket([-1.5, 0, -4.5], C.purple, { r: 1.1, name: 'ia', label: 'S3 Infrequent Access' });
      x.ice = L.box(3, 2, 2.4, C.ice, [5, 0, -5], { name: 'ice', label: '🧊 S3 Glacier', opacity: 0.55 });
      L.box(0.6, 0.6, 0.6, C.blue, [4.4, 0.4, -5.2], {}); L.box(0.6, 0.6, 0.6, C.pink, [5.5, 0.3, -4.7], {});
      L.link('bkt', 'ia', C.grey, { r: 0.06, y: 0.1, dashed: true }); L.link('ia', 'ice', C.grey, { r: 0.06, y: 0.1, dashed: true });
      L.person([-12, 0, 5], C.blue, { name: 'user', label: '🙋 You' });
      L.server([4, 0, 3], C.orange, { name: 'vm', label: 'EC2', lc: 'sm' });
      L.cyl(0.55, 0.8, C.purple, [5.8, 0, 3.6], { name: 'ebs', label: '💽 EBS', lc: 'sm' });
      L.link('vm', 'ebs', C.dark, { r: 0.05 });
      L.box(2, 1.2, 2, C.green, [11, 0, 0], { name: 'efs', label: '📁 EFS shared folder' });
      [[9, 3.4], [11.2, 3.8], [13.3, 3]].forEach(([a, b], i) => { L.server([a, 0, b], C.orange, { name: 'n' + i, h: 1.3, w: 0.9 }); L.link('n' + i, 'efs', C.green, { r: 0.04, dashed: true }); });
      L.cloud([-2, 4.2, 5], 0.8, 0xffffff, { name: 'cdn', label: 'CloudFront', lc: 'sm' });
      x.fans = [];
      for (let i = 0; i < 4; i++) x.fans.push(L.person([-4 + i * 1.6, 0, 6.6], [C.pink, C.green, C.teal, C.yellow][i], { name: 'f' + i, hide: true }));
    },
    flows: [
      {
        n: '📤 Upload to S3', run: async (L, x) => {
          L.say('S3 is a giant, never-full backpack on the internet. You put files ("objects") into buckets. 🪣');
          await L.wait(1.5);
          await L.send('user', 'bkt', { c: C.pink, label: 'cat.jpg' });
          const o = L.box(0.6, 0.6, 0.6, C.pink, [-6.6, 2.2, 1], { temp: true, spawn: true }); L.spawn(o);
          await L.move(o, [-6.6, 1.3, 1.1], 0.6);
          L.say('Each object gets a key (its name), like photos/2026/cat.jpg. Objects can be tiny or terabytes big, and a bucket never fills up.');
          await L.wait(2.2);
          L.say('S3 quietly stores copies across several AZs: 99.999999999% durability ("11 nines"). Losing a file is less likely than being hit by a meteor. ☄️');
          L.float('bkt', '📦📦📦 copies', 'ok', { life: 2.4 });
          await L.wait(2.5);
          L.say('Turn on Versioning and S3 keeps old versions too, so an accidental delete is undoable. ↩️');
        }
      },
      {
        n: '🧊 Old files go cold', run: async (L, x) => {
          L.say('Most files are popular when new, then almost nobody opens them. Why pay top price forever?');
          await L.wait(2);
          L.say('A Lifecycle rule moves them automatically: after 30 days ➜ Infrequent Access (cheaper)…');
          await Promise.all(x.objs.slice(0, 2).map((o, i) => L.move(o, [-1.5 + (i - 0.5) * 0.7, 1.2, -4.4], 1.4, { hop: 2 })));
          L.float('ia', '💲 ~45% cheaper', 'money');
          await L.wait(1.6);
          L.say('…after 90 days ➜ Glacier, the deep freezer. Super cheap, but it can take minutes to hours to thaw a file. 🥶');
          await Promise.all(x.objs.slice(0, 2).map((o, i) => L.move(o, [4.6 + i * 0.9, 0.9, -5], 1.4, { hop: 2 })));
          L.float('ice', '💲 up to ~95% cheaper', 'money');
          await L.wait(1.6);
          L.say('Not sure about access patterns? S3 Intelligent-Tiering moves files for you automatically. 🤖');
        }
      },
      {
        n: '💽 EBS disk & snapshot', run: async (L) => {
          L.say('EBS is the hard drive plugged into ONE EC2 instance (in the same AZ). Super fast for databases and apps.');
          for (let i = 0; i < 4; i++) { await L.send('vm', 'ebs', { c: C.purple, dur: 0.4, arc: 0.3 }); }
          L.say('Take a snapshot to back it up. Snapshots are saved into S3-backed storage and can rebuild the disk anywhere. 📸');
          await L.send('ebs', 'bkt', { c: C.teal, label: '📸 snapshot', arc: 3 });
          L.float('bkt', '✅ backup safe', 'ok');
          await L.wait(1.2);
          L.say('Tip: automate snapshots with AWS Backup or Data Lifecycle Manager. Backups you forget to take don\'t exist!');
        }
      },
      {
        n: '🤝 Shared folder (EFS)', run: async (L) => {
          L.say('EFS is a shared network folder. Many servers, even in different AZs, can read and write the same files at once.');
          for (let r = 0; r < 3; r++) { await Promise.all([0, 1, 2].map(i => (r + i) % 2 ? L.send('n' + i, 'efs', { c: C.green, dur: 0.6 }) : L.send('efs', 'n' + i, { c: C.blue, dur: 0.6 }))); }
          L.say('It grows and shrinks automatically. Great for shared content, home folders and container storage. (FSx does the same for Windows & high-performance workloads.)');
        }
      },
      {
        n: '🌐 Host a website', run: async (L, x) => {
          L.say('S3 can even serve a whole static website (HTML, pictures, JavaScript) with no servers at all!');
          x.fans.forEach(f => L.spawn(f, 0.4));
          await L.send('bkt', 'cdn', { c: C.orange, label: 'index.html' });
          L.say('Put CloudFront in front: copies are cached at edge locations near your visitors. Fast and cheap. ⚡');
          await Promise.all(x.fans.map((f, i) => L.send('cdn', 'f' + i, { c: C.green })));
          x.fans.forEach((f, i) => L.float('f' + i, '😀', 'ok'));
        }
      }
    ]
  };

  /* ================= 5. DATABASES ================= */
  S.database = {
    cam: { th: 0.2, ph: 1.0, r: 25, t: [1, 1, 0] },
    hint: 'Primary, standby, replicas, cache',
    legend: [['blue', 'write'], ['green', 'read'], ['pink', 'sync copy'], ['red', 'cache miss']],
    build(L, x) {
      L.ground(32, 16);
      L.zone(10, 3.2, 10, C.blue, [-6, 0, -1.6], { label: 'AZ A' });
      L.zone(10, 3.2, 10, C.purple, [5, 0, -1.6], { label: 'AZ B' });
      x.pri = L.db([-6, 0, -0.5], C.blue, { name: 'pri', label: '👑 RDS Primary' });
      x.sby = L.db([5, 0, -0.5], C.grey, { name: 'sby', label: '😴 Standby' });
      x.rr1 = L.db([-6, 0, -4.5], C.teal, { name: 'rr1', label: '📖 Read replica', r: 0.6, lc: 'sm' });
      x.rr2 = L.db([5, 0, -4.5], C.teal, { name: 'rr2', label: '📖 Read replica', r: 0.6, lc: 'sm' });
      L.link('pri', 'sby', C.pink, { r: 0.05, dashed: true });
      x.app = L.server([-0.5, 0, 5.4], C.orange, { name: 'app', label: '🖥️ Your app' });
      x.cache = L.gbox(1.1, C.red, '⚡', [2.4, 0, 5.4], { name: 'cache', label: 'ElastiCache', lc: 'sm' });
      L.plate(5.2, 6, C.purple, [13, 0, -0.8], { label: 'DynamoDB table', h: 0.1 });
      x.parts = [];
      for (let p = 0; p < 3; p++) for (let r = 0; r < 3; r++) L.box(1, 0.5, 1, [C.purple, C.pink, C.blue][p], [11.6 + p * 1.4, 0.1 + r * 0.55, -1.5], { name: r === 2 ? 'part' + p : null });
      [0, 1, 2].forEach(p => L.label('P' + (p + 1), L.obj('part' + p), { dy: 0.8, cls: 'sm' }));
    },
    flows: [
      {
        n: '✍️ Save an order', run: async (L, x) => {
          L.say('RDS runs a classic database (MySQL, PostgreSQL…) for you. AWS handles installs, patches and backups. 🧹');
          await L.wait(1.5);
          await L.send('app', 'pri', { c: C.blue, label: 'INSERT order #42' });
          L.say('With Multi-AZ, every write is copied to a standby in another AZ at the same moment (synchronous).');
          await L.send('pri', 'sby', { c: C.pink, label: 'sync copy', arc: 1 });
          L.float('sby', '✅ copy saved', 'ok');
          await L.send('pri', 'app', { c: C.green, label: 'OK!' });
          L.say('The standby doesn\'t serve traffic. It waits, ready to take over if the primary fails. 🦸');
          await L.wait(1.5);
          L.say('Automated backups let you rewind to any second in the last 1 to 35 days (point-in-time recovery). ⏪');
        }
      },
      {
        n: '⚡ Cache makes reads fast', run: async (L, x) => {
          L.say('Reading the same thing again and again? Ask the cache first. ElastiCache keeps hot data in memory.');
          await L.send('app', 'cache', { c: C.green, label: 'top products?', arc: 0.6 });
          L.float('cache', '❌ miss', 'bad');
          L.say('Cache miss: the data isn\'t there yet, so we read from a read replica instead.');
          await L.send('cache', 'rr2', { c: C.red });
          await L.send('rr2', 'app', { c: C.green, label: '20 ms' });
          await L.send('app', 'cache', { c: C.yellow, label: 'remember this', arc: 0.6 });
          L.say('Next time: cache hit! Answer in about a millisecond and the database gets a rest. 😌');
          for (let i = 0; i < 3; i++) { await L.send('app', 'cache', { c: C.green, arc: 0.5, dur: 0.35 }); L.float('cache', '✅ 1 ms', 'ok', { life: 1 }); await L.send('cache', 'app', { c: C.green, arc: 0.5, dur: 0.35 }); }
          L.say('Read replicas (up to 15 with Aurora) share the reading work. Writes still go only to the primary.');
        }
      },
      {
        n: '💥 Primary fails', run: async (L, x) => {
          L.say('The app is happily writing to the primary…');
          await L.send('app', 'pri', { c: C.blue }); await L.send('pri', 'sby', { c: C.pink, arc: 1 });
          L.say('BOOM! The primary\'s AZ has a problem. 💥');
          L.tint(x.pri, 0x555566, 0.4); L.shake(x.pri, 1.2); L.float('pri', '💥 down', 'bad');
          await L.wait(1.5);
          L.say('RDS notices and automatically promotes the standby. The database address stays the same; DNS just points to the new primary.');
          await L.tint(x.sby, C.blue, 0.6); L.relabel(x.sby, '👑 New primary'); L.pop(x.sby, 0.3);
          await L.wait(1.3);
          L.say('Failover usually takes 1–2 minutes. Apps should retry failed connections. Then life goes on. 🙌');
          await L.send('app', 'sby', { c: C.blue, label: 'retry ✔' });
          L.float('sby', '✅', 'ok');
        }
      },
      {
        n: '🔑 DynamoDB by key', run: async (L) => {
          L.say('DynamoDB is a NoSQL key-value table: no servers, no SQL joins, just lightning-fast lookups by key. 🔑');
          await L.wait(1.5);
          const keys = [['user#7', 0], ['cart#19', 1], ['user#2', 2], ['order#5', 1], ['user#9', 0], ['game#3', 2]];
          for (const [k, p] of keys) { await L.send('app', 'part' + p, { c: C.purple, label: k, dur: 0.7 }); L.float('part' + p, '⚡', 'ok', { life: 0.8 }); }
          L.say('The key is hashed to pick a partition, so data spreads out. Millions of requests per second, single-digit millisecond answers.');
          await L.wait(2.5);
          L.say('Pick keys with many different values (like userId), so no single partition gets "hot". 🔥');
        }
      }
    ]
  };
})();
