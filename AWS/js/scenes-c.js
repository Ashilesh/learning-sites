/* Scenes: monitoring, data & AI, cost, well-architected, production, evolution */
(function () {
  'use strict';
  const S = window.SCENES, C = Lab.C;

  function gauge(L, p, o) {
    const T = L.T; const g = L.group(p, o);
    const mk = (s, len, c) => { const m = L.solid(new T.CylinderGeometry(1.4, 1.4, 0.2, 24, 1, false, s, len), c, { outline: false }); m.rotation.x = Math.PI / 2; m.position.y = 1.6; g.add(m); };
    mk(Math.PI, Math.PI / 2, C.green); mk(Math.PI * 0.75, Math.PI / 4, C.yellow); mk(Math.PI / 2, Math.PI / 4, C.red);
    L.put(g, L.solid(new T.BoxGeometry(0.3, 1.6, 0.3), C.dark), 0, 0.8, 0);
    const piv = new T.Group(); piv.position.set(0, 1.6, 0.18); g.add(piv);
    const nd = L.solid(new T.BoxGeometry(0.1, 1.25, 0.08), C.dark); nd.position.y = 0.6; piv.add(nd);
    L.put(g, L.solid(new T.SphereGeometry(0.16, 12, 8), C.dark), 0, 1.6, 0.2);
    g.userData.v = 0.2; g.userData.t = 0.2;
    L.tick(dt => { g.userData.v += (g.userData.t - g.userData.v) * Math.min(1, dt * 3); piv.rotation.z = Math.PI / 2 - g.userData.v * Math.PI; });
    return L.fin(g, 3, o);
  }

  /* ================= 12. MONITORING ================= */
  S.monitoring = {
    cam: { th: 0.15, ph: 1.0, r: 25, t: [0, 1, 0] },
    hint: 'See everything, fix things fast',
    legend: [['purple', 'metric'], ['teal', 'log line'], ['red', 'alarm']],
    build(L, x) {
      L.ground(32, 16);
      L.plate(6, 10, C.sky, [-11, 0, 0], { label: 'your app', h: 0.06 });
      x.sv = [L.server([-12, 0, -3], C.orange, { name: 'a0', h: 1.5 }), L.server([-10, 0, -0.5], C.orange, { name: 'a1', h: 1.5 }), L.gbox(0.9, C.orange, 'λ', [-12, 0, 2.5], { name: 'a2' })];
      L.db([-9.6, 0, 3.4], C.blue, { name: 'adb', r: 0.6 });
      x.cw = L.gbox(1.7, C.pink, '📊', [-3, 0, -1.5], { name: 'cw', label: 'CloudWatch metrics' });
      x.g = gauge(L, [1.5, 0, -4], { name: 'gauge', label: 'CPU gauge', lc: 'sm' });
      x.bell = L.gbox(1, C.red, '🔔', [5, 0, -1.5], { name: 'bell', label: 'Alarm', lc: 'sm' });
      L.person([9, 0, -4.5], C.purple, { name: 'oncall', label: '📱 On-call engineer', lc: 'sm' });
      L.zone(4, 2.2, 3.4, C.green, [10, 0, 0.5], { label: 'Auto Scaling' });
      x.extra = L.server([10.8, 0, 0.5], C.green, { h: 1.3, name: 'xs', hide: true });
      L.server([9.2, 0, 0.5], C.green, { h: 1.3 });
      x.logs = L.gbox(1.4, C.teal, '📜', [-3, 0, 4.2], { name: 'logs', label: 'CloudWatch Logs' });
      L.gbox(0.9, C.red, '🚨', [1.5, 0, 4.2], { name: 'filt', label: 'filter: ERROR', lc: 'sm' });
      L.person([4.5, 0, 6.5], C.yellow, { name: 'admin', label: '🧑 Alice (admin)', lc: 'sm' });
      x.cam = L.group([9, 0, 6]);
      L.put(x.cam, L.solid(new L.T.CylinderGeometry(0.08, 0.08, 2.2, 8), C.dark), 0, 1.1, 0);
      const body = L.solid(new L.T.BoxGeometry(0.9, 0.55, 0.55), C.dark); body.rotation.y = -0.8; L.put(x.cam, body, 0, 2.4, 0);
      L.fin(x.cam, 2.6, { name: 'trail', label: '🎥 CloudTrail', lc: 'sm' });
      L.gbox(0.9, C.yellow, '🗒️', [12.5, 0, 6], { name: 'trlog', label: 'audit log in S3', lc: 'sm' });
      L.gbox(0.9, C.purple, '🌍', [-6, 0, 6.6], { name: 'ext', label: 'payment API', lc: 'sm' });
      L.person([-15, 0, 4], C.green, { name: 'cust', label: '🙋', lc: 'sm' });
      let acc = 0;
      L.tick(dt => { acc += dt; if (acc > 0.9 && !x.busy) { acc = 0; L.send(L.pick1(['a0', 'a1', 'a2', 'adb']), 'cw', { c: C.purple, size: 0.13, hit: false, dur: 0.9 }); } });
    },
    flows: [
      {
        n: '📊 Metrics ➜ alarm ➜ action', run: async (L, x) => {
          L.say('Every AWS service sends numbers (metrics) to CloudWatch: CPU, requests, errors, latency… like a car dashboard. 🚗');
          await L.wait(2.5);
          L.say('Traffic spikes. CPU climbs… 60%… 80%… the needle enters the red zone!');
          x.busy = true;
          for (let v = 0.25; v <= 0.9; v += 0.13) { x.g.userData.t = v; await Promise.all(['a0', 'a1'].map(n => L.send(n, 'cw', { c: C.purple, size: 0.15, dur: 0.5 }))); }
          L.say('Alarm rule: "CPU > 75% for 3 minutes in a row." Condition met ➜ ALARM! 🚨');
          await L.send('cw', 'bell', { c: C.red }); L.shake(x.bell, 1); L.flash(x.bell, C.yellow, 3);
          L.say('An alarm can do things: notify people via SNS 📱 and trigger Auto Scaling ➕');
          await Promise.all([L.send('bell', 'oncall', { c: C.red, label: 'SNS 📱' }), L.send('bell', 'xs', { c: C.green, label: 'scale out' }).then(() => L.spawn(x.extra))]);
          L.float('oncall', '📳 bzzz', '');
          await L.wait(1.2); x.g.userData.t = 0.45;
          L.say('With a new server, CPU drops back to green. Alarms + automation = fewer 3 a.m. surprises. 😴');
          x.busy = false;
        }
      },
      {
        n: '📜 Logs & errors', run: async (L) => {
          L.say('Apps write diary lines called logs. CloudWatch Logs collects them from every server and Lambda in one place.');
          const lines = ['INFO login ok', 'INFO cart +1', 'WARN slow 900ms', 'ERROR payment timeout', 'INFO checkout ok'];
          for (const t of lines) { await L.send(L.pick1(['a0', 'a1', 'a2']), 'logs', { c: t.startsWith('ERROR') ? C.red : C.teal, label: t, dur: 0.8 }); }
          L.say('A metric filter watches for the word ERROR and turns it into a metric, which can fire an alarm. 🚨');
          await L.send('logs', 'filt', { c: C.red, label: 'ERROR ×1' }); L.float('filt', '🚨 alert!', 'bad');
          L.say('Logs Insights lets you search millions of lines with a query, like a detective with a magnifying glass. 🔍');
        }
      },
      {
        n: '🎥 Who did that?', run: async (L) => {
          L.say('Someone deleted a bucket! Who? When? From where? CloudTrail records EVERY API call in your account.');
          await L.send('admin', 'trail', { c: C.yellow, label: 'DeleteBucket' });
          L.pulse('trail', C.yellow, 0.8); L.float('trail', '📸 click', '');
          await L.send('trail', 'trlog', { c: C.yellow, label: 'who=alice when=14:02 ip=…' });
          L.say('CloudTrail is the security camera; AWS Config is a photo album of how every resource looked over time and whether it follows your rules. 📸');
          await L.wait(2);
          L.say('Tip: send CloudTrail from all accounts to one locked-down log bucket that nobody can delete. 🔐');
        }
      },
      {
        n: '🩻 Trace a slow request', run: async (L) => {
          L.say('The checkout feels slow. Which part? X-Ray follows one request through every service, like a GPS tracker. 🛰️');
          await L.send('cust', 'a1', { c: C.blue, label: 'checkout' }); L.float('a1', 'app 12 ms', 'ok', { life: 2.2 });
          await L.send('a1', 'adb', { c: C.blue }); L.float('adb', 'db 8 ms', 'ok', { life: 2.2 });
          await L.send('adb', 'a1', { c: C.blue, dur: 0.4 });
          await L.send('a1', 'ext', { c: C.red, dur: 2.6, label: '⏳' }); L.float('ext', 'payment API 2400 ms 🐢', 'bad', { life: 3 });
          L.say('Found it: the external payment API takes 2.4 seconds. Add a timeout, retries with backoff, or do it asynchronously.');
          await L.send('ext', 'cust', { c: C.green });
        }
      }
    ]
  };

  /* ================= 13. DATA & ANALYTICS ================= */
  S.data = {
    cam: { th: 0.12, ph: 0.98, r: 27, t: [0, 1, 0] }, rMax: 55,
    hint: 'Rivers of data flow into a lake',
    legend: [['teal', 'raw data'], ['blue', 'clean data'], ['pink', 'AI']],
    build(L, x) {
      L.ground(36, 18);
      L.phone([-16, 0, -4], C.sky, { name: 'src0', label: '📱 app clicks', lc: 'sm' });
      L.gbox(0.9, C.orange, '🌡️', [-16, 0, 0], { name: 'src1', label: 'IoT sensors', lc: 'sm' });
      L.gbox(0.9, C.purple, '🧾', [-16, 0, 4], { name: 'src2', label: 'orders DB', lc: 'sm' });
      L.box(6, 0.25, 1.2, C.grey, [-10.5, 0, 0], { name: 'kin', label: 'Kinesis data stream 〰️', lc: 'sm' });
      x.belt = [];
      for (let i = 0; i < 6; i++) x.belt.push(L.box(0.4, 0.4, 0.4, C.teal, [-13 + i, 0.25, 0], {}));
      L.tick(dt => { x.belt.forEach(b => { b.position.x += dt * 1.6; if (b.position.x > -7.8) b.position.x = -13.2; }); });
      L.gbox(1, C.orange, '🚒', [-5.8, 0, 0], { name: 'fh', label: 'Firehose', lc: 'sm' });
      x.lake = L.cyl(3, 0.25, C.ocean, [0, 0, -1.5], { name: 'lake', label: '🌊 S3 data lake (raw)', seg: 40 });
      x.cur = L.cyl(2, 0.25, C.blue, [0, 0, 4.4], { name: 'cur', label: '✨ curated zone', seg: 40, lc: 'sm' });
      x.glue = L.gear([-4, 0, 3.4], 0.55, C.green, { name: 'glue', label: 'Glue ETL', lc: 'sm', speed: 0.4 });
      L.gbox(0.9, C.yellow, '📚', [-4, 0, -5.4], { name: 'cat', label: 'Data Catalog', lc: 'sm' });
      L.gbox(1.1, C.teal, '🔎', [6, 0, -4], { name: 'athena', label: 'Athena (SQL on S3)', lc: 'sm' });
      x.dash = L.screen([11, 0, -4.4], 3.2, 2, C.navy, { name: 'dash', label: '📈 QuickSight dashboard', lc: 'sm' });
      x.bars = [0, 1, 2, 3].map(i => { const b = L.box(0.4, 1, 0.2, [C.pink, C.yellow, C.green, C.orange][i], [9.9 + i * 0.75, 1.15, -4.15], {}); b.scale.y = 0.15; return b; });
      L.bldg([6, 0, 1.4], 2.6, 2.2, 2, C.purple, { name: 'rs', label: 'Redshift warehouse', lc: 'sm' });
      x.sm = L.gbox(1.3, C.green, '🤖', [6.2, 0, 6.4], { name: 'sm', label: 'SageMaker: train a model', lc: 'sm' });
    },
    flows: [
      {
        n: '🌊 Stream data in', run: async (L) => {
          L.say('Data pours in from apps, sensors and databases, thousands of little events per second. 🌧️');
          for (let i = 0; i < 6; i++) L.send('src' + (i % 3), 'kin', { c: C.teal, size: 0.15, dur: 0.6 });
          await L.wait(1);
          L.say('Kinesis Data Streams is a conveyor belt for live data. Many apps can read the same stream in real time.');
          await L.wait(1.6);
          L.say('Firehose batches the stream and pours it into S3, the data lake: cheap, endless storage for ALL your raw data. 🌊');
          for (let i = 0; i < 4; i++) { await L.send('kin', 'fh', { c: C.teal, dur: 0.5 }); L.send('fh', 'lake', { c: C.teal, dur: 0.6 }); }
          L.say('Store first, decide questions later. Files are saved in efficient formats like Parquet. 🗂️');
        }
      },
      {
        n: '🧹 Clean & catalog', run: async (L, x) => {
          L.say('Raw data is messy: duplicates, missing fields, weird dates. Glue is the cleaning crew. 🧽');
          x.glue.userData.spin = 4;
          await L.send('lake', 'glue', { c: C.teal, label: 'raw' });
          await L.send('glue', 'cur', { c: C.blue, label: 'clean ✨' });
          x.glue.userData.spin = 0.4;
          L.say('A Glue crawler also writes down what tables and columns exist in the Data Catalog, a library index for your lake. 📚');
          await L.send('glue', 'cat', { c: C.yellow, label: 'schema' });
          L.say('Lake Formation adds permissions per table, column or row, so each team sees only what it should. 🔐');
        }
      },
      {
        n: '🔎 Ask questions', run: async (L, x) => {
          L.say('"What were sales per country last week?" Athena runs SQL directly on files in S3. No servers, pay per data scanned.');
          await L.send('athena', 'cat', { c: C.yellow, label: 'where is "sales"?' });
          await L.send('athena', 'cur', { c: C.teal, label: 'SELECT …' });
          await L.send('cur', 'athena', { c: C.blue, label: 'result' });
          await L.send('athena', 'dash', { c: C.blue });
          const hs = [1.2, 0.8, 1.6, 1.0];
          await Promise.all(x.bars.map((b, i) => L.tween(1, k => { b.scale.y = 0.15 + (hs[i] - 0.15) * k; })));
          L.say('QuickSight turns results into charts for humans. 📊 For heavy, repeated BI queries, load data into Redshift, a warehouse built for speed.');
          await L.send('cur', 'rs', { c: C.purple, label: 'COPY' });
        }
      },
      {
        n: '🤖 Train a model', run: async (L, x) => {
          L.say('Machine learning: show a computer thousands of examples until it learns a pattern, like flash cards for robots. 🃏');
          for (let i = 0; i < 3; i++) await L.send('cur', 'sm', { c: C.blue, dur: 0.6, label: i ? null : 'training data' });
          L.shake(x.sm, 1.5); L.float('sm', 'learning… 🧠', '');
          await L.wait(1.6);
          L.float('sm', 'accuracy 94% ✅', 'ok');
          L.say('SageMaker AI trains, tunes and hosts the model. Now it can predict, e.g. "Will this customer cancel?" (More AI in chapter 14! 🤖)');
          await L.send('sm', 'dash', { c: C.green, label: 'prediction: 82% churn risk' });
        }
      }
    ]
  };

  /* ================= 14. COST ================= */
  S.cost = {
    cam: { th: 0.12, ph: 1.05, r: 24, t: [1, 1.5, 0] },
    hint: 'Same server, very different bills',
    legend: [['yellow', 'coins = money'], ['green', 'free'], ['red', 'waste']],
    build(L, x) {
      L.ground(30, 14);
      const M = [['🚕 On-Demand', C.orange, 1], ['🎫 Savings Plan', C.blue, 0.55], ['🎟️ Spot', C.green, 0.3], ['🌙 Right-size + off at night', C.purple, 0.4]];
      x.tw = M.map(([n, c, f], i) => {
        const px = -10 + i * 4.4;
        L.plate(3, 3, c, [px, 0, 0], { label: n, h: 0.15, lz: 1.6 });
        return { px, f, n: 0, coins: [], c, name: 'tw' + i };
      });
      x.tw.forEach(t => { const g = L.group([t.px, 0.15, 0]); L.fin(g, 0.2, { name: t.name }); t.g = g; });
      x.spot = L.server([-1.2 + 4.4 * 0, 0, 3.4], C.green, { name: 'spot', label: 'spot server', lc: 'sm', h: 1.3, hide: true });
      x.cl = L.cloud([10, 3.4, -2], 1, 0xffffff, { name: 'aws', label: 'AWS', lc: 'sm' });
      L.person([7, 0, 3], C.blue, { name: 'in', label: 'upload', lc: 'sm' });
      L.person([13, 0, 3], C.pink, { name: 'out', label: 'download', lc: 'sm' });
      x.jar = L.cyl(1.1, 2.2, C.sky, [10, 0, -5.4], { opacity: 0.35, name: 'jar', label: '🫙 Budget: $1,000', lc: 'sm' });
      x.jarFill = L.cyl(1, 0.1, C.gold, [10, 0, -5.4], {});
    },
    flows: [
      {
        n: '📅 One year, four ways', run: async (L, x) => {
          L.say('Same server, running all year. Watch the coin towers: each coin is one month of spending. 🪙');
          for (let m = 1; m <= 12; m++) {
            x.tw.forEach(t => {
              const want = Math.round(m * t.f * 1.2);
              while (t.coins.length < want) { const c = L.coin([t.px, 0.15 + t.coins.length * 0.13, 0], {}); L.spawn(c, 0.25); t.coins.push(c); }
            });
            await L.wait(0.45);
          }
          L.say('On-Demand: full price, no commitment. Savings Plans/Reserved: promise 1–3 years of usage, save up to ~72%. Spot: spare capacity, up to ~90% off.');
          await L.wait(3);
          L.say('Often the cheapest trick of all: pick the right size and switch off what nobody uses at night. 🌙');
          L.float('tw3', '💡 smart!', 'ok', { dy: 2 });
        }
      },
      {
        n: '🎟️ Spot interruption', run: async (L, x) => {
          await L.spawn(x.spot);
          L.say('Spot instances use AWS\'s spare servers at a huge discount. The catch: AWS can take one back with a 2-minute warning.');
          await L.wait(2);
          L.float('spot', '⚠️ 2-minute warning', 'bad', { life: 2.5 }); L.shake(x.spot, 1.2);
          await L.wait(1.5); await L.vanish(x.spot);
          L.say('Perfect for work that can pause and restart: batch jobs, rendering, CI builds, stateless web workers in a mixed fleet.');
          await L.wait(1.2); x.spot.position.x += 2; await L.spawn(x.spot); L.float('spot', '🔁 restarted elsewhere', 'ok');
          L.say('Never put your only database copy on Spot! 🙅');
        }
      },
      {
        n: '🌍 Data transfer', run: async (L) => {
          L.say('Moving data INTO AWS is free. 🎉');
          await L.send('in', 'aws', { c: C.green, label: 'IN: $0' });
          L.say('Moving data OUT to the internet costs money per GB. Big downloads = bigger bill. 💸');
          await L.send('aws', 'out', { c: C.gold, label: 'OUT: $ per GB' }); L.float('out', '🪙🪙', 'money');
          L.say('Also watch traffic between AZs and Regions, and NAT gateway processing. Use CloudFront and VPC endpoints to cut these costs. ✂️');
        }
      },
      {
        n: '🏷️ Tags & budgets', run: async (L, x) => {
          L.say('Tag every resource (team=shop, env=prod) so you know who spends what. Then set a Budget. 🏷️');
          for (let i = 1; i <= 10; i++) {
            await L.send('aws', 'jar', { c: C.gold, dur: 0.35, size: 0.18 });
            x.jarFill.scale.y = i * 2;
            if (i === 8) { L.float('jar', '🔔 80% of budget!', 'bad'); L.say('Budget alert at 80%: an email or chat message arrives BEFORE the month ends. No nasty surprises. 📧'); }
          }
          await L.wait(1.5);
          L.say('Cost Explorer shows trends, Anomaly Detection spots weird spikes, Compute Optimizer suggests right sizes. 🔎');
        }
      }
    ]
  };

  /* ================= 15. WELL-ARCHITECTED ================= */
  const PILLARS = [
    ['⚙️ Operational Excellence', C.teal, 'Run and improve: automate with code, make small reversible changes, learn from every failure.'],
    ['🔐 Security', C.red, 'Protect data and systems: least privilege, encrypt everything, trace every action, layer defenses.'],
    ['🛟 Reliability', C.blue, 'Recover from failure: Multi-AZ, auto-healing, backups you have actually tested restoring.'],
    ['🚀 Performance Efficiency', C.orange, 'Use the right resource types and sizes, measure, use caching and go global when it helps.'],
    ['💰 Cost Optimization', C.yellow, 'Pay only for what you need: right-size, use savings plans, turn off idle stuff, tag and track.'],
    ['🌱 Sustainability', C.green, 'Use less energy: efficient instances (like Graviton), high utilization, delete unused data.']
  ];
  S.wellarch = {
    cam: { th: 0.25, ph: 1.12, r: 22, t: [0, 3, 0] },
    hint: 'Tap a pillar',
    legend: [['yellow', 'tap a pillar to learn about it']],
    build(L, x) {
      L.ground(24, 14);
      L.box(15, 0.5, 7, C.white, [0, 0, 0]); L.box(14, 0.5, 6, C.white, [0, 0.5, 0]);
      x.p = PILLARS.map(([n, c, d], i) => L.pillar([-6.25 + i * 2.5, 1, 0], 4, c, { name: 'p' + i, label: n, lc: 'sm click', click: () => { L.say(n + ': ' + d); L.pop(x.p[i], 0.15); } }));
      const roof = x.roof = L.group([0, 5, 0]);
      L.put(roof, L.solid(new L.T.BoxGeometry(15.4, 0.7, 6.4), C.white), 0, 0.35, 0);
      const ped = L.solid(new L.T.CylinderGeometry(3.6, 3.6, 15.4, 3), C.white); ped.rotation.z = Math.PI / 2; ped.rotation.x = -Math.PI / 2; ped.scale.set(1, 1, 0.35);
      L.put(roof, ped, 0, 1.33, 0);
      L.fin(roof, 2.6, { name: 'roof', label: '🏛️ Your workload' });
    },
    flows: [
      {
        n: '🏛️ Tour the pillars', run: async (L, x) => {
          L.say('The AWS Well-Architected Framework is a checklist of best practices, grouped into 6 pillars. Your app is the roof. 🏛️');
          await L.wait(2.5);
          for (let i = 0; i < 6; i++) { L.say(PILLARS[i][0] + ': ' + PILLARS[i][2]); L.glow(x.p[i], 0xffff99); L.pop(x.p[i], 0.12); await L.wait(3.4); L.glow(x.p[i], 0, false); }
          L.say('Strong app = all six pillars standing. You can review any workload with the free Well-Architected Tool. ✅');
        }
      },
      {
        n: '😬 Skip a pillar', run: async (L, x) => {
          L.say('"Security can wait, let\'s ship!" Watch what happens when one pillar is missing…');
          await L.wait(1.5);
          await L.vanish(x.p[1], 0.6);
          L.tween(1.2, k => { x.roof.rotation.z = -0.13 * k; x.roof.position.y = 5 - 0.5 * k; });
          await L.shake(x.roof, 1.4);
          L.float('roof', '😱 wobble!', 'bad');
          L.say('The whole building wobbles. A data leak or outage can hurt more than all the features you shipped. 🫨');
          await L.wait(2.5);
          L.say('Fix it: add the pillar back early. It\'s much cheaper than rebuilding after a collapse. 🧱');
          await L.spawn(x.p[1], 0.6);
          await L.tween(1, k => { x.roof.rotation.z = -0.13 * (1 - k); x.roof.position.y = 4.5 + 0.5 * k; });
          L.float('roof', '😌 solid', 'ok');
        }
      },
      {
        n: '⚖️ Trade-offs', run: async (L, x) => {
          L.say('Pillars pull against each other. More reliability (3 AZs, 2 Regions) costs more money. That\'s a trade-off, not a mistake.');
          L.glow(x.p[2], 0xffff99); L.glow(x.p[4], 0xffaaaa); await L.wait(3.2); L.glow(x.p[2], 0, false); L.glow(x.p[4], 0, false);
          L.say('A hobby blog doesn\'t need multi-region. A bank does. Decide by asking: how much downtime and data loss can this business survive?');
          L.glow(x.p[3], 0xffff99); L.glow(x.p[5], 0xaaffaa); await L.wait(3.2); L.glow(x.p[3], 0, false); L.glow(x.p[5], 0, false);
          L.say('Write the decision down (an "architecture decision record") so future you knows WHY. 📝');
        }
      }
    ]
  };

  /* ================= 16. PRODUCTION ================= */
  S.production = {
    cam: { th: 0.3, ph: 0.9, r: 32, t: [1, 1, -1] }, rMax: 70,
    hint: 'A real shop running across 3 AZs',
    legend: [['blue', 'request'], ['green', 'response'], ['purple', 'database'], ['orange', 'async job']],
    build(L, x) {
      L.ground(40, 30);
      L.zone(25, 4.4, 15, C.blue, [1, 0, -1], { label: 'Region us-east-1 · VPC across 3 AZs', opacity: 0.04 });
      const AZ = [-6.5, 1, 8.5]; x.azx = AZ;
      x.tasks = []; x.azObjs = [[], [], []];
      AZ.forEach((ax, i) => {
        const z1 = L.zone(6.6, 3.6, 13.6, C.purple, [ax, 0, -1], { label: 'AZ ' + 'abc'[i], opacity: 0.03 });
        L.plate(6, 3, C.green, [ax, 0, 3.8], { h: 0.08 });
        L.plate(6, 3.6, C.sky, [ax, 0, -0.2], { h: 0.08 });
        L.plate(6, 3.4, C.purple, [ax, 0, -4.5], { h: 0.08 });
        const n = L.gbox(0.7, C.teal, 'NAT', [ax + 2.2, 0.08, 3.8], {});
        const t1 = L.server([ax - 1.3, 0.08, -0.2], C.orange, { name: 't' + (i * 2), h: 1.3, w: 0.9 });
        const t2 = L.server([ax + 1.3, 0.08, -0.2], C.orange, { name: 't' + (i * 2 + 1), h: 1.3, w: 0.9 });
        x.tasks.push(t1, t2); x.azObjs[i].push(t1, t2, n);
      });
      L.label('ECS tasks (containers)', x.tasks[0], { dy: 1.9, cls: 'sm' });
      x.alb = L.box(22, 0.5, 0.9, C.orange, [1, 0.08, 3.8], { name: 'alb', label: '⚖️ Application Load Balancer' });
      x.writer = L.db([-6.5, 0.08, -4.5], C.purple, { name: 'w', label: '✍️ Aurora writer', lc: 'sm', r: 0.75 });
      x.r1 = L.db([1, 0.08, -4.5], C.teal, { name: 'r1', label: '📖 reader', lc: 'sm', r: 0.6 });
      x.r2 = L.db([8.5, 0.08, -4.5], C.teal, { name: 'r2', label: '📖 reader', lc: 'sm', r: 0.6 });
      x.azObjs[0].push(x.writer); x.azObjs[1].push(x.r1); x.azObjs[2].push(x.r2);
      x.cache = L.gbox(0.9, C.red, '⚡', [3.4, 0.08, -2.6], { name: 'cache', label: 'ElastiCache', lc: 'sm' });
      // edge
      L.person([-2, 0, 13], C.pink, { name: 'cust', label: '🛍️ Customer' });
      L.person([2, 0, 13.5], C.yellow, { name: 'cust2' }); L.person([5, 0, 13], C.green, { name: 'cust3' });
      L.gbox(1, C.pink, '📒', [-12, 0, 10], { name: 'r53', label: 'Route 53', lc: 'sm' });
      L.cloud([1, 4.2, 10.5], 1, 0xffffff, { name: 'cf', label: 'CloudFront + WAF 🧱', lc: 'sm' });
      L.bucket([-11, 0, 6.6], C.red, { r: 0.8, name: 'static', label: 'S3: images, JS, CSS', lc: 'sm' });
      // async
      x.q = L.queue([17, 0, 0.6], C.orange, { len: 3.4, name: 'sqs', label: '📬 SQS orders', lc: 'sm' });
      x.fn = L.gbox(1, C.orange, 'λ', [17, 0, -3], { name: 'fn', label: 'Lambda worker', lc: 'sm' });
      L.gbox(0.9, C.green, '✉️', [17, 0, -6.4], { name: 'ses', label: 'SES email', lc: 'sm' });
      L.gbox(0.9, C.blue, '🗃️', [20, 0, -3], { name: 'ddb', label: 'DynamoDB carts', lc: 'sm' });
      // ops
      L.gbox(1, C.pink, '📊', [-15, 0, -3], { name: 'cw', label: 'CloudWatch + X-Ray', lc: 'sm' });
      L.gbox(0.9, C.yellow, '🤫', [-15, 0, 0.5], { name: 'sec', label: 'Secrets Manager', lc: 'sm' });
      // DR region
      x.dr = L.group([1, 0, -16]);
      L.plate(14, 5, C.sand, [1, 0, -16], { label: 'DR Region us-west-2 (warm standby)', h: 0.12 });
      x.drs = [L.server([-2, 0.12, -16], C.grey, { name: 'd0', h: 1.2, w: 0.9 }), L.server([0.2, 0.12, -16], C.grey, { name: 'd1', h: 1.2, w: 0.9 })];
      x.drdb = L.db([4.2, 0.12, -16], C.grey, { name: 'drdb', label: 'Aurora global replica', lc: 'sm', r: 0.65 });
      L.link('w', 'drdb', C.pink, { r: 0.04, dashed: true, arc: 2 });
    },
    flows: [
      {
        n: '🛍️ A customer buys', run: async (L, x) => {
          L.say('Meet a real production shop. Step 1: Route 53 turns shop.example.com into an address. 📒');
          await L.send('cust', 'r53', { c: C.pink, label: 'DNS?' }); await L.send('r53', 'cust', { c: C.pink });
          L.say('Step 2: CloudFront serves pictures and scripts from the edge (cached from S3). WAF filters bad requests. 🧱');
          await L.send('static', 'cf', { c: C.red, dur: 0.8 }); await L.send('cf', 'cust', { c: C.green, label: '🖼️ cached' });
          L.say('Step 3: the "Buy" click goes through CloudFront to the load balancer, which picks a healthy container in any AZ.');
          await L.path(['cust', 'cf', 'alb', 't3'], { c: C.blue, label: 'POST /buy' });
          L.say('Step 4: the container reads the price from the cache ⚡ and writes the order to the Aurora writer. Credentials come from Secrets Manager.');
          await L.send('t3', 'cache', { c: C.green, dur: 0.5 }); await L.send('t3', 'w', { c: C.purple, label: 'INSERT order' });
          L.say('Step 5: instead of sending the email right now, it drops a message in SQS and answers the customer immediately. ⚡');
          await L.send('t3', 'sqs', { c: C.orange, label: 'order #9001' }); L.qpush(x.q);
          await L.path(['t3', 'alb', 'cf', 'cust'], { c: C.green, label: '✅ Thanks!' }); L.float('cust', '😀', 'ok');
          L.say('Step 6: a Lambda worker picks up the message and sends the confirmation email with SES. ✉️');
          L.qpop(x.q); await L.send('sqs', 'fn', { c: C.orange }); await L.send('fn', 'ses', { c: C.green, label: '📧' });
          L.say('All along, metrics, logs and traces flow to CloudWatch & X-Ray, and Aurora copies data to another Region for disasters. 📊');
          await Promise.all([L.send('t3', 'cw', { c: C.purple, arc: 3 }), L.send('w', 'drdb', { c: C.pink, arc: 2 })]);
        }
      },
      {
        n: '🔥 Black Friday', run: async (L, x) => {
          L.say('Black Friday: 10× normal traffic! 🔥');
          for (let i = 0; i < 14; i++) { L.path([L.pick1(['cust', 'cust2', 'cust3']), 'alb', 't' + (i % 6)], { c: C.blue, size: 0.16, dur: 0.5 }); await L.wait(0.15); }
          L.say('Auto Scaling adds more containers in every AZ (ECS service auto scaling). ➕');
          for (let i = 0; i < 6; i++) { const t = L.server([x.azx[Math.floor(i / 2)] + (i % 2 ? 0.6 : -0.6) * 1, 0.08, 1.4], C.yellow, { h: 1, w: 0.7, temp: true }); L.spawn(t, 0.4); await L.wait(0.15); }
          L.say('The cache answers most product reads, so the database stays calm. Readers take the rest. 😌');
          for (let i = 0; i < 6; i++) { L.send('t' + i, i % 3 ? 'cache' : L.pick1(['r1', 'r2']), { c: C.green, dur: 0.5 }); await L.wait(0.12); }
          L.say('Orders pile into SQS faster than emails can be sent. No problem: the queue absorbs the wave and workers catch up. 🌊');
          for (let i = 0; i < 4; i++) { L.qpush(x.q); await L.wait(0.2); }
          await L.wait(1); for (let i = 0; i < 4; i++) { L.qpop(x.q); await L.send('sqs', 'fn', { c: C.orange, dur: 0.4 }); }
          L.float('cust2', '🛒 still fast!', 'ok');
        }
      },
      {
        n: '⚡ An AZ fails', run: async (L, x) => {
          L.say('Disaster drill: Availability Zone A loses power. It hosts two containers AND the database writer! ⚡');
          await L.wait(1);
          x.azObjs[0].forEach(o => { L.tint(o, 0x555566, 0.5); });
          L.float('t0', '⚡ AZ a down', 'bad');
          await L.wait(1.4);
          L.say('The load balancer\'s health checks fail for AZ A, so it routes everyone to AZ B and C. 🚦');
          for (let i = 0; i < 6; i++) { L.path(['cust', 'alb', 't' + (2 + (i % 4))], { c: C.blue, dur: 0.45 }); await L.wait(0.2); }
          L.say('Aurora promotes a reader in AZ B to be the new writer, usually in well under a minute. Six copies of the data across 3 AZs mean nothing is lost. 💾');
          await L.wait(1.2); await L.tint(x.r1, C.purple, 0.5); L.relabel(x.r1, '✍️ new writer'); L.pop(x.r1, 0.3);
          await L.send('t3', 'r1', { c: C.purple, label: 'INSERT ✔' });
          L.say('ECS starts replacement containers in healthy AZs. The shop never closed. That\'s Multi-AZ paying off. 🏆');
          L.spawn(L.server([1, 0.08, 1.4], C.yellow, { h: 1, w: 0.7, temp: true })); L.spawn(L.server([8.5, 0.08, 1.4], C.yellow, { h: 1, w: 0.7, temp: true }));
        }
      },
      {
        n: '🌎 Whole Region down', run: async (L, x) => {
          L.say('Very rare, but possible: the whole Region has a major problem. Our plan: warm standby in us-west-2. 🗺️');
          await L.cam({ th: 0.1, ph: 0.85, r: 40, t: [1, 0, -6] }, 1.4);
          x.tasks.forEach(t => L.tint(t, 0x555566, 0.5)); L.tint(x.writer, 0x555566); L.tint(x.alb, 0x555566);
          L.float('alb', '🌩️ Region outage', 'bad');
          L.say('Route 53 health checks fail ❌. Its failover routing sends users to the DR Region instead.');
          await L.send('cust', 'r53', { c: C.pink }); await L.send('r53', 'd0', { c: C.blue, arc: 5, label: '➡️ failover' });
          L.say('The Aurora global replica (only ~1 second behind) is promoted to writer, and the standby fleet scales up. 📈');
          await L.tint(x.drdb, C.purple, 0.6); L.relabel(x.drdb, '✍️ promoted writer');
          for (const s of x.drs) await L.tint(s, C.orange, 0.3);
          await L.send('d0', 'drdb', { c: C.purple }); L.float('cust', '😀 shop is back', 'ok');
          L.say('RTO (time to recover) ≈ minutes, RPO (data lost) ≈ seconds. Practice this drill regularly: an untested plan is just a wish. 🙏');
        }
      },
      {
        n: '🚀 Rolling deploy', run: async (L, x) => {
          L.say('New version! ECS replaces containers a few at a time and keeps the service healthy throughout. 🔄');
          for (let i = 0; i < 6; i++) {
            L.path(['cust', 'alb', 't' + ((i + 3) % 6)], { c: C.blue, dur: 0.4 });
            await L.vanish(x.tasks[i], 0.3); await L.tint(x.tasks[i], C.green, 0.01); await L.spawn(x.tasks[i], 0.4);
            L.float('t' + i, 'v2 ✅', 'ok', { life: 1 });
          }
          L.say('If health checks or alarms go bad, the deployment circuit breaker rolls back automatically. 🛟');
        }
      }
    ]
  };

  /* ================= 17. EVOLUTION / DESIGN DECISIONS ================= */
  const STAGES = [
    ['1 · One server', 'Everything (website + database) on one EC2 instance. Cheap and simple, perfect for a prototype. But if it dies, everything dies.'],
    ['2 · Split the database', 'Move data to RDS (managed backups, patches). The web server can now be replaced without losing data.'],
    ['3 · Two AZs + load balancer', 'ALB + 2 servers in 2 AZs + RDS Multi-AZ. Survives a server or AZ failure. The classic "production minimum".'],
    ['4 · Speed it up', 'CloudFront + S3 for static files, ElastiCache for hot data. Faster pages, calmer database.'],
    ['5 · Scale & decouple', 'Auto Scaling group, SQS + Lambda for slow background work. Handles spikes, each part scales on its own.'],
    ['6 · Go global', 'A second Region with Route 53 latency/failover routing and global databases. For worldwide users and disaster recovery.']
  ];
  S.evolution = {
    cam: { th: 0.35, ph: 0.98, r: 27, t: [2, 1, 0] }, rMax: 60,
    hint: 'Slide from simple to complex',
    legend: [['blue', 'traffic'], ['green', 'what\'s new in this stage']],
    build(L, x) {
      L.ground(36, 20);
      x.stage = 1;
      const O = x.O = [];
      const add = (st, obj, until) => { O.push({ st, obj, until: until || 99 }); return obj; };
      L.person([-2, 0, 8], C.blue, { name: 'u', label: '🙋 Users' });
      add(2, L.gbox(1, C.pink, '📒', [-9, 0, 6], { name: 'r53', label: 'Route 53', lc: 'sm' }));
      add(3, L.zone(5.6, 3, 9, C.purple, [-2.4, 0, -1.4], { label: 'AZ A' }));
      add(3, L.zone(5.6, 3, 9, C.purple, [3.6, 0, -1.4], { label: 'AZ B' }));
      x.web0 = L.server([-2.4, 0, 0], C.orange, { name: 'web0', label: 'EC2', lc: 'sm' });
      add(3, L.server([3.6, 0, 0], C.orange, { name: 'web1' }));
      add(5, L.server([-2.4, 0, 2], C.yellow, { name: 'web2', h: 1.2 }));
      add(5, L.server([3.6, 0, 2], C.yellow, { name: 'web3', h: 1.2 }));
      add(3, L.gbox(1.1, C.orange, '⚖️', [0.6, 0, 4.6], { name: 'alb', label: 'ALB', lc: 'sm' }));
      add(2, L.db([-2.4, 0, -4], C.blue, { name: 'rds', label: 'RDS', lc: 'sm', r: 0.7 }));
      add(3, L.db([3.6, 0, -4], C.grey, { name: 'sby', label: 'standby', lc: 'sm', r: 0.7 }));
      add(4, L.cloud([-6, 3.6, 4], 0.8, 0xffffff, { name: 'cf', label: 'CloudFront', lc: 'sm' }));
      add(4, L.bucket([-8.6, 0, 1], C.red, { r: 0.7, name: 's3', label: 'S3 static', lc: 'sm' }));
      add(4, L.gbox(0.9, C.red, '⚡', [0.6, 0, -2], { name: 'cache', label: 'cache', lc: 'sm' }));
      add(5, L.queue([8.6, 0, 1], C.orange, { len: 2.4, name: 'sqs', label: 'SQS', lc: 'sm' }));
      add(5, L.gbox(0.9, C.orange, 'λ', [8.6, 0, -2], { name: 'fn', label: 'Lambda jobs', lc: 'sm' }));
      const reg2 = add(6, L.group([15, 0, -1]));
      L.plate(6, 9, C.sand, [15, 0, -1], { parent: reg2, h: 0.1 });
      reg2.position.set(0, 0, 0);
      add(6, L.server([14, 0.1, 0], C.orange, { name: 'eu0', label: 'Region 2', lc: 'sm' }));
      add(6, L.server([16.2, 0.1, 0], C.orange, { name: 'eu1' }));
      add(6, L.db([15, 0.1, -3.6], C.blue, { name: 'eudb', label: 'global DB replica', lc: 'sm', r: 0.65 }));
      add(6, L.person([15, 0, 6.5], C.green, { name: 'u2', label: '🙋 Users far away', lc: 'sm' }));
      x.apply = (n, anim) => {
        x.stage = n;
        O.forEach(o => { const show = n >= o.st && n <= o.until; if (show && !o.obj.visible) { anim ? L.spawn(o.obj, 0.5) : (o.obj.visible = true, o.obj.scale.setScalar(o.obj.userData.s || 1)); } if (!show && o.obj.visible) { anim ? L.vanish(o.obj, 0.3) : (o.obj.visible = false); } });
        L.relabel(x.web0, n === 1 ? '🧺 EC2: web + database' : 'EC2 web');
        if (L.ui.setControl) L.ui.setControl('stage', n);
        if (L.ui.setStageText) L.ui.setStageText(STAGES[n - 1]);
      };
      x.apply(1, false);
      const PATHS = {
        1: [['u', 'web0']], 2: [['u', 'r53'], ['u', 'web0', 'rds']], 3: [['u', 'alb', 'web0', 'rds'], ['u', 'alb', 'web1', 'rds']],
        4: [['u', 'cf', 's3'], ['u', 'alb', 'web0', 'cache'], ['u', 'alb', 'web1', 'rds']],
        5: [['u', 'alb', 'web2', 'cache'], ['u', 'alb', 'web3', 'sqs', 'fn'], ['u', 'alb', 'web0', 'rds'], ['u', 'cf', 's3']],
        6: [['u', 'alb', 'web1', 'cache'], ['u2', 'eu0', 'eudb'], ['u2', 'eu1'], ['u', 'alb', 'web3', 'sqs', 'fn'], ['rds', 'eudb']]
      };
      let acc = 0, k = 0;
      L.tick(dt => { acc += dt; if (acc > 1.1) { acc = 0; const ps = PATHS[x.stage]; const p = ps[k++ % ps.length]; L.path(p, { c: C.blue, size: 0.16, dur: 0.6 }); } });
    },
    controls: [{ id: 'stage', label: '🧱 Stage', min: 1, max: 6, val: 1, on: (L, x, v) => { x.apply(+v, true); } }],
    flows: [
      {
        n: '▶ Play the journey', run: async (L, x) => {
          for (let n = 1; n <= 6; n++) { x.apply(n, true); L.say(STAGES[n - 1][0] + ': ' + STAGES[n - 1][1]); await L.wait(6.5); }
          L.say('Every stage adds safety and speed, and also cost and complexity. Grow only when you need to. 🌱➡️🌳');
        }
      },
      {
        n: '🙈 Over-engineered blog', run: async (L, x) => {
          x.apply(6, true);
          L.say('Someone built THIS for a personal blog with 20 visitors a day… 🤦');
          await L.wait(2.5);
          for (let i = 0; i < 5; i++) { L.float(L.pick1(['web0', 'web1', 'web2', 'web3', 'eu0', 'rds', 'eudb']), '💸', 'money', { life: 1.3 }); await L.wait(0.5); }
          L.say('Lots of money and work for nothing. For a blog, an S3 static site + CloudFront (or Lightsail) costs about a coffee per month. ☕');
          await L.wait(2.5); x.apply(1, true);
          L.say('Golden rule: start simple, measure, and add complexity only when a real need shows up. ✨');
        }
      },
      {
        n: '🧯 Under-engineered shop', run: async (L, x) => {
          x.apply(1, true);
          L.say('A busy shop still running on one server…');
          await L.wait(1.5);
          const s = x.web0; L.tint(s, C.red, 0.3); L.shake(s, 1.2); L.float('web0', '💀 disk full, site down', 'bad');
          L.say('One crash = shop closed AND maybe data lost. For a real business, stage 3 is the minimum. 🧯');
          await L.wait(2.5); L.untint(s);
          x.apply(3, true);
          L.say('Two AZs, a load balancer and Multi-AZ database: now one failure doesn\'t stop the shop. ✅');
        }
      }
    ]
  };
})();
