/* Scenes: networking (VPC), scaling, security, messaging, serverless, devops */
(function () {
  'use strict';
  const S = window.SCENES, C = Lab.C;

  /* ================= 6. NETWORKING ================= */
  S.network = {
    cam: { th: 0.35, ph: 0.92, r: 28, t: [1, 1, 0] }, rMax: 55,
    hint: 'Your private neighbourhood in the cloud',
    legend: [['blue', 'request'], ['green', 'response'], ['purple', 'private traffic'], ['red', 'blocked']],
    build(L, x) {
      L.ground(36, 20);
      L.zone(20, 4.2, 15, C.blue, [2, 0, 0], { label: 'VPC 10.0.0.0/16, your private network', opacity: 0.05 });
      // subnets: rows = public (front), app (middle), data (back); cols = AZ A (left), AZ B (right)
      const rows = [['Public subnet', C.green, 4.6], ['Private app subnet', C.blue, 0], ['Private data subnet', C.purple, -4.6]];
      const cols = [['A', -2.8], ['B', 6.8]];
      rows.forEach(([nm, c, z]) => cols.forEach(([az, cx]) => L.plate(8.6, 3.6, c, [cx, 0, z], { label: nm + ' · AZ ' + az, h: 0.1, lz: 1.6 })));
      L.gbox(1.2, C.yellow, '🚪', [2, 0, 8.4], { name: 'igw', label: 'Internet Gateway' });
      x.alb = L.box(10, 0.6, 0.9, C.orange, [2, 0.1, 4.6], { name: 'alb', label: '⚖️ Load balancer (ALB)' });
      L.gbox(0.9, C.teal, 'NAT', [-5.6, 0.1, 5.4], { name: 'nat', label: 'NAT gateway', lc: 'sm' });
      x.ec2a = L.server([-2.8, 0.1, 0], C.orange, { name: 'ec2a', label: 'EC2 app', lc: 'sm' });
      x.ec2b = L.server([6.8, 0.1, 0], C.orange, { name: 'ec2b', label: 'EC2 app', lc: 'sm' });
      x.dba = L.db([-2.8, 0.1, -4.6], C.blue, { name: 'dba', label: 'RDS primary', lc: 'sm', r: 0.7 });
      L.db([6.8, 0.1, -4.6], C.grey, { name: 'dbb', label: 'standby', lc: 'sm', r: 0.7 });
      x.sg = L.cyl(1.2, 2.2, C.green, [-2.8, 0.1, 0], { opacity: 0.18, name: 'sg' });
      L.label('🛡️ Security group', x.sg, { dy: 2.9, cls: 'sm' });
      L.gbox(0.9, C.purple, '🔌', [12.6, 0.1, -4.6], { name: 'vpce', label: 'VPC endpoint', lc: 'sm' });
      L.bucket([16, 0, -4.6], C.red, { r: 0.8, name: 's3', label: 'S3', lc: 'sm' });
      // outside world
      x.inet = L.cloud([2, 4.8, 12.5], 1.1, 0xffffff, { name: 'inet', label: '🌐 Internet' });
      L.person([-6, 0, 12], C.blue, { name: 'user', label: '🙋 Visitor' });
      L.person([10, 0, 12], C.red, { name: 'bad', label: '😈 Attacker' });
      L.gbox(1, C.pink, '📒', [-11, 0, 9], { name: 'r53', label: 'Route 53 (DNS)', lc: 'sm' });
      L.gbox(1, C.green, '📦', [-13, 0, -2], { name: 'upd', label: 'software updates', lc: 'sm' });
    },
    flows: [
      {
        n: '🌍 A visitor arrives', run: async (L) => {
          L.say('A VPC is your own fenced neighbourhood inside AWS. Subnets are its streets. Let\'s follow a visitor in. 🏘️');
          await L.wait(1.5);
          L.say('1) First the browser asks Route 53, the internet\'s phone book: "What is the address of shop.example.com?" 📒');
          await L.send('user', 'r53', { c: C.pink, label: 'shop.example.com?' });
          await L.send('r53', 'user', { c: C.pink, label: '52.1.2.3' });
          L.say('2) The request travels the internet and enters through the Internet Gateway, the VPC\'s front door. 🚪');
          await L.path(['user', 'inet', 'igw'], { c: C.blue, label: 'GET /' });
          L.say('3) The load balancer lives in the PUBLIC subnets and passes the request to a healthy server in a PRIVATE subnet.');
          await L.send('igw', 'alb', { c: C.blue });
          await L.send('alb', 'ec2a', { c: C.blue });
          L.say('4) The app asks the database, which lives in the most private street of all. Nobody outside can reach it. 🔒');
          await L.send('ec2a', 'dba', { c: C.purple, label: 'SQL' });
          await L.send('dba', 'ec2a', { c: C.purple });
          L.say('5) The answer goes back out the same way. 🎉');
          await L.path(['ec2a', 'alb', 'igw', 'inet', 'user'], { c: C.green, label: '200 OK' });
          L.float('user', '😀', 'ok');
        }
      },
      {
        n: '⬇️ Private server needs updates', run: async (L) => {
          L.say('Servers in private subnets have no public address. So how do they download updates? 🤔');
          await L.wait(1.5);
          L.say('They go through a NAT gateway in a public subnet: it lets traffic OUT and the answers back, but nobody can start a connection IN.');
          await L.path(['ec2a', 'nat', 'igw', 'inet', 'upd'], { c: C.teal, label: 'apt update' });
          await L.path(['upd', 'inet', 'igw', 'nat', 'ec2a'], { c: C.green, label: '📦' });
          L.float('ec2a', '✅ patched', 'ok');
          L.say('Like a one-way mail slot: you can post letters out and get replies, but strangers can\'t walk in. ✉️ Use one NAT per AZ for resilience.');
        }
      },
      {
        n: '🚫 Attacker blocked', run: async (L, x) => {
          L.say('An attacker tries to reach the app server directly on port 22 (SSH)…');
          await L.path(['bad', 'inet', 'igw'], { c: C.red, label: 'SSH :22?' });
          await L.send('igw', 'sg', { c: C.red });
          L.tint(x.sg, C.red, 0.2); L.pop(x.sg, 0.2); L.float('sg', '⛔ DENIED', 'bad');
          L.say('The security group is a bouncer at the server\'s door. Its rule says: "Only accept port 80 traffic from the load balancer." Nobody else gets in. 🛡️');
          await L.wait(2.4); L.untint(x.sg, 0.4);
          L.say('Network ACLs add a second checkpoint at the subnet edge. Security groups remember conversations (stateful); NACLs check every packet both ways (stateless).');
          await L.wait(2);
          L.say('And the database? It has no route to the internet at all. Defense in depth! 🧅');
        }
      },
      {
        n: '🔌 Private road to S3', run: async (L) => {
          L.say('Your server needs files from S3. Normally that would mean going out to the internet and back…');
          await L.wait(1.5);
          L.say('A VPC endpoint is a private tunnel: traffic to S3 never leaves the AWS network. Safer and no NAT charges. 💸');
          await L.path(['ec2b', 'vpce', 's3'], { c: C.purple, label: 'GET report.csv' });
          await L.path(['s3', 'vpce', 'ec2b'], { c: C.green });
          L.float('ec2b', '✅ private', 'ok');
          L.say('Other ways to connect networks: VPC peering, Transit Gateway (a hub for many VPCs), Site-to-Site VPN and Direct Connect for your office.');
        }
      }
    ]
  };

  /* ================= 7. LOAD BALANCING & AUTO SCALING ================= */
  S.scaling = {
    cam: { th: 0.18, ph: 0.98, r: 25, t: [1, 1, 0] },
    hint: 'Move the slider to change traffic',
    legend: [['blue', 'visitor request'], ['green', 'healthy server'], ['red', 'overloaded / broken']],
    build(L, x) {
      L.ground(30, 15);
      x.traffic = 25; x.servers = []; x.min = 2; x.max = 8;
      L.plate(6, 9, C.sky, [-10, 0, 0], { label: 'visitors', h: 0.06 });
      x.people = [];
      for (let i = 0; i < 12; i++) x.people.push(L.person([-12 + (i % 3) * 2, 0, -3.4 + Math.floor(i / 3) * 2.2], [C.pink, C.blue, C.green, C.purple, C.orange, C.teal][i % 6], { name: 'p' + i, s: 0.8, hide: true }));
      x.alb = L.gbox(1.4, C.orange, '⚖️', [-3.5, 0, 0], { name: 'alb', label: 'Load balancer' });
      L.zone(11, 3, 9.6, C.green, [6, 0, 0], { label: 'Auto Scaling group (min 2 · max 8)' });
      x.cw = L.gbox(1, C.pink, '⏰', [-3.5, 0, -4.2], { name: 'cw', label: 'CloudWatch alarm', lc: 'sm' });
      const slots = [];
      for (let i = 0; i < 8; i++) slots.push([2.4 + (i % 4) * 2.4, (i < 4 ? -2.2 : 2.2)]);
      x.slots = slots;
      x.sv = slots.map((s, i) => {
        const g = L.server([s[0], 0, s[1]], C.green, { name: 'v' + i, h: 1.6, hide: i >= 2 });
        g.userData.load = 0; g.userData.up = i < 2; g.userData.bar = L.box(0.3, 1, 0.3, C.yellow, [s[0] + 0.85, 0, s[1]], { parent: undefined });
        g.userData.bar.scale.y = 0.01; g.userData.bar.visible = i < 2;
        return g;
      });
      x.cpuLbl = L.label('avg CPU 0%', L.obj('cw'), { dy: 2.3, cls: 'sm', keep: true });
      let acc = 0, scaleAcc = 0, rr = 0;
      x.tickOn = true;
      L.tick((dt) => {
        if (!x.tickOn) return;
        const n = Math.max(1, Math.round(x.traffic / 100 * 12));
        x.people.forEach((p, i) => { const want = i < n; if (want !== !!p.userData.on) { p.userData.on = want; if (want) L.spawn(p, 0.3); else L.vanish(p, 0.3); } });
        acc += dt;
        const rate = 0.15 + x.traffic / 100 * 1.6; // requests per 0.1s
        if (acc > 1 / (rate * 4)) {
          acc = 0;
          const up = x.sv.filter(s => s.userData.up && !s.userData.broken);
          const src = 'p' + Math.floor(Math.random() * n);
          if (up.length) {
            rr = (rr + 1) % up.length; const tgt = up[rr];
            L.send(src, 'alb', { c: C.blue, dur: 0.5, hit: false, size: 0.16 }).then(() => L.send('alb', tgt, { c: C.blue, dur: 0.5, hit: false, size: 0.16 }));
          }
        }
        // load model
        const ups = x.sv.filter(s => s.userData.up && !s.userData.broken);
        const per = x.traffic / Math.max(1, ups.length) * 2.2;
        let tot = 0;
        x.sv.forEach(s => {
          const target = s.userData.up && !s.userData.broken ? Math.min(100, per) : 0;
          s.userData.load += (target - s.userData.load) * Math.min(1, dt * 2);
          const b = s.userData.bar; b.visible = s.visible && s.userData.up;
          b.scale.y = Math.max(0.01, s.userData.load / 100 * 2);
          if (s.userData.up && !s.userData.broken) tot += s.userData.load;
          const col = s.userData.broken ? 0x666677 : s.userData.load > 75 ? C.red : s.userData.load > 50 ? C.yellow : C.green;
          if (s.userData.col !== col) { s.userData.col = col; L.tint(s, col, 0.3); }
        });
        const avg = ups.length ? tot / ups.length : 0;
        x.cpuLbl.el.textContent = 'avg CPU ' + Math.round(avg) + '% · ' + ups.length + ' servers';
        // scaling policy: target tracking ~50%
        scaleAcc += dt;
        if (scaleAcc > 2.2 && x.auto !== false) {
          scaleAcc = 0;
          const upCount = x.sv.filter(s => s.userData.up).length;
          if (avg > 60 && upCount < x.max) { const s = x.sv.find(s => !s.userData.up); if (s) { s.userData.up = true; s.userData.broken = false; L.spawn(s, 0.6); L.float(s, '➕ new server', 'ok'); L.pulse('cw', C.pink); } }
          else if (avg < 28 && upCount > x.min) { const s = [...x.sv].reverse().find(s => s.userData.up); if (s) { s.userData.up = false; L.vanish(s, 0.5); L.float(s, '➖ removed', 'money'); } }
        }
      });
    },
    controls: [{ id: 'traffic', label: '🚦 Traffic', min: 0, max: 100, val: 25, on: (L, x, v) => { x.traffic = +v; } }],
    flows: [
      {
        n: '📈 Morning rush', run: async (L, x) => {
          L.say('The load balancer is a traffic cop: it spreads visitors evenly across healthy servers. 👮');
          x.traffic = 20; L.ui.setControl && L.ui.setControl('traffic', 20);
          await L.wait(3);
          L.say('9 a.m.: everybody logs in! Traffic climbs and servers get busy (yellow ➜ red)…');
          for (let v = 20; v <= 90; v += 10) { x.traffic = v; L.ui.setControl && L.ui.setControl('traffic', v); await L.wait(0.8); }
          L.say('A CloudWatch alarm sees average CPU above target, so Auto Scaling launches more servers. ➕');
          await L.wait(7);
          L.say('Target tracking keeps average CPU near 50%, like a thermostat for servers. 🌡️ Try the slider yourself!');
        }
      },
      {
        n: '🌙 Quiet night', run: async (L, x) => {
          x.traffic = 85; L.ui.setControl && L.ui.setControl('traffic', 85);
          x.sv.forEach((s, i) => { if (i < 6) { s.userData.up = true; s.visible = true; s.scale.setScalar(1); } });
          L.say('Evening: we have 6 servers running for a busy day…');
          await L.wait(3);
          L.say('Night falls, traffic drops. Idle servers cost money, so Auto Scaling removes them, but never below the minimum (2). 🌙');
          for (let v = 85; v >= 10; v -= 15) { x.traffic = v; L.ui.setControl && L.ui.setControl('traffic', v); await L.wait(0.9); }
          await L.wait(8);
          L.say('Scale out when busy, scale in when quiet: you pay for what you actually need. 💰');
        }
      },
      {
        n: '💀 A server crashes', run: async (L, x) => {
          x.traffic = 40; L.ui.setControl && L.ui.setControl('traffic', 40);
          x.sv.forEach((s, i) => { if (i < 3) { s.userData.up = true; s.visible = true; s.scale.setScalar(1); } });
          L.say('Three servers are sharing the work nicely…');
          await L.wait(3);
          const s = x.sv[1];
          s.userData.broken = true; L.shake(s, 1); L.float(s, '💀 crashed', 'bad');
          L.say('Server #2 crashes! The load balancer\'s health checks ("Are you OK?" every few seconds) fail, so it stops sending traffic there.');
          await L.wait(4);
          L.say('Auto Scaling sees an unhealthy instance and replaces it with a fresh one. Self-healing! 🩹');
          await L.vanish(s, 0.5); s.userData.up = false; s.userData.broken = false;
          await L.wait(0.6);
          s.userData.up = true; L.spawn(s, 0.6); L.float(s, '🆕 replaced', 'ok');
          await L.wait(2);
          L.say('This is why servers should be "cattle, not pets": any one can be thrown away and rebuilt from a launch template. 🐄');
        }
      }
    ]
  };

  /* ================= 8. SECURITY ================= */
  S.security = {
    cam: { th: 0.25, ph: 1.0, r: 24, t: [0, 1.5, 0] },
    hint: 'Layers of protection, like an onion',
    legend: [['green', 'allowed'], ['red', 'attack'], ['yellow', 'keys & permissions']],
    build(L, x) {
      L.ground(30, 18);
      x.shield = L.dome([0, 0, -1], 7.6, C.blue, { name: 'shield', dy: 7 });
      L.label('🛡️ AWS Shield (DDoS protection)', x.shield, { dy: 7.9, cls: '' });
      x.waf = L.box(3.2, 2.8, 0.5, C.orange, [0, 0, 5.4], { name: 'waf', label: '🧱 WAF (web firewall)' });
      x.sg = L.cyl(3.6, 1.4, C.green, [0, 0, -1], { opacity: 0.18, name: 'sg' });
      L.label('Security group fence', x.sg, { dy: 1.6, cls: 'sm zone' });
      x.app = L.server([0, 0, 1], C.orange, { name: 'app', label: 'App', lc: 'sm' });
      x.iam = L.gbox(1, C.yellow, '🪪', [-2.2, 0, -1.6], { name: 'iam', label: 'IAM check', lc: 'sm' });
      x.vault = L.db([1.8, 0, -2.6], C.purple, { name: 'vault', label: 'Data', lc: 'sm', r: 0.7 });
      x.lock = L.lock([1.8, 1.55, -2.6], C.gold, { name: 'kms', size: 0.7 });
      L.label('🔑 KMS encryption', x.lock, { dy: 1.2, cls: 'sm' });
      L.person([0, 0, 10.5], C.green, { name: 'good', label: '🙂 Customer' });
      L.person([-8, 0, 10], C.red, { name: 'bot', label: '🤖 Botnet' });
      L.person([8, 0, 10], C.purple, { name: 'hack', label: '😈 Hacker' });
      L.person([-10, 0, -1], C.blue, { name: 'dev', label: '👩‍💻 Developer' });
      x.gd = L.gbox(1, C.teal, '🐶', [10, 0, -3], { name: 'gd', label: 'GuardDuty', lc: 'sm' });
    },
    flows: [
      {
        n: '✅ A normal request', run: async (L) => {
          L.say('Security in AWS is like an onion 🧅: many layers, so if one fails, the next still protects you.');
          await L.send('good', 'shield', { c: C.green, label: 'HTTPS 🔒' });
          L.say('Layer 1: Shield absorbs floods of junk traffic at the edge. Layer 2: WAF checks the request for known attack patterns.');
          await L.send('shield', 'waf', { c: C.green }); L.float('waf', '✅ looks fine', 'ok');
          L.say('Layer 3: the security group only lets in the ports we allowed.');
          await L.send('waf', 'app', { c: C.green });
          L.say('Layer 4: the app uses an IAM role (a temporary badge) to ask for the data. IAM checks: is this allowed?');
          await L.send('app', 'iam', { c: C.yellow, label: 's3:GetObject?' }); L.float('iam', '✅ Allow', 'ok');
          L.say('Layer 5: the data is encrypted with a KMS key. Only callers allowed to use the key can read it. 🔑');
          await L.send('iam', 'vault', { c: C.yellow }); await L.pop(L.obj('kms'), 0.3);
          await L.path(['vault', 'app', 'waf', 'good'], { c: C.green, label: '🔒 TLS' });
          L.float('good', '😀', 'ok');
        }
      },
      {
        n: '🌊 DDoS flood', run: async (L, x) => {
          L.say('A botnet floods the site with millions of junk requests, trying to knock it offline (a DDoS attack).');
          const ps = [];
          for (let i = 0; i < 18; i++) { ps.push(L.send('bot', [L.rnd(-5, 5), L.rnd(2, 6), L.rnd(3, 6)], { c: C.red, dur: 0.7, size: 0.16, hit: false }).then(() => { })); await L.wait(0.08); }
          await Promise.all(ps);
          L.flash(x.shield, C.red, 2);
          L.float('shield', '🛡️ absorbed!', 'ok', { dy: 1 });
          L.say('Shield Standard (free, always on) soaks up common network floods. Shield Advanced adds 24/7 experts and cost protection.');
          await L.wait(2);
          L.say('Meanwhile real customers still get in. CloudFront + Auto Scaling also help absorb big spikes. 💪');
          await L.path(['good', 'waf', 'app'], { c: C.green });
        }
      },
      {
        n: '💉 Sneaky attack', run: async (L, x) => {
          L.say('A hacker hides an attack inside a normal-looking request: SQL injection!');
          await L.send('hack', 'shield', { c: C.purple, label: "' OR 1=1 --" });
          await L.send('shield', 'waf', { c: C.purple });
          L.tint(x.waf, C.red, 0.2); L.shake(x.waf, 0.6); L.float('waf', '⛔ blocked: SQLi', 'bad');
          L.say('The WAF has rules (managed rule groups) that spot SQL injection, cross-site scripting, bad bots and more. Blocked at the gate! 🧱');
          await L.wait(2); L.untint(x.waf);
          L.say('GuardDuty 🐶 watches logs for weird behaviour (like a server talking to a crypto-mining site) and barks an alert.');
          await L.send('waf', 'gd', { c: C.teal, label: 'log' }); L.pop(x.gd, 0.4); L.float('gd', '🐶 Woof! Alert', '');
        }
      },
      {
        n: '🪪 IAM permissions', run: async (L, x) => {
          L.say('IAM decides WHO can do WHAT to WHICH resource. Everything starts as "deny" until a policy allows it.');
          await L.send('dev', 'iam', { c: C.yellow, label: 'DeleteDatabase?' });
          L.tint(x.iam, C.red, 0.2); L.float('iam', '⛔ AccessDenied', 'bad');
          L.say('The developer\'s policy only allows reading. Delete is not on her list, so the answer is no. Least privilege! ✂️');
          await L.wait(2.2); L.untint(x.iam);
          await L.send('dev', 'iam', { c: C.yellow, label: 'ReadLogs?' }); L.float('iam', '✅ Allow', 'ok');
          L.say('Golden rules: lock away the root user, turn on MFA, use roles with short-lived credentials, never hard-code access keys. 🗝️');
        }
      }
    ]
  };

  /* ================= 9. MESSAGING & EVENTS ================= */
  S.messaging = {
    cam: { th: 0.12, ph: 1.0, r: 25, t: [1, 1, 0] },
    hint: 'Decouple with queues and topics',
    legend: [['blue', 'order message'], ['yellow', 'event'], ['red', 'broken message']],
    build(L, x) {
      L.ground(32, 16);
      L.server([-12, 0, 0], C.blue, { name: 'shop', label: '🛒 Shop app' });
      x.topic = L.gbox(1.4, C.pink, '📣', [-6.5, 0, 0], { name: 'sns', label: 'SNS topic "order-placed"' });
      x.q = [];
      const names = [['💳 Payment queue', C.orange], ['📦 Warehouse queue', C.teal], ['✉️ Email queue', C.purple]];
      names.forEach(([n, c], i) => {
        const z = -4 + i * 4;
        const q = L.queue([0, 0, z], c, { len: 5, name: 'q' + i, label: n, lc: 'sm' });
        x.q.push(q);
        L.link('sns', [-2.5, 0.45, z], C.grey, { r: 0.04, dashed: true });
      });
      x.wk = [
        L.server([7, 0, -4], C.orange, { name: 'w0', label: 'Payment service', lc: 'sm', h: 1.4 }),
        L.server([7, 0, 0], C.teal, { name: 'w1', label: 'Warehouse service', lc: 'sm', h: 1.4 }),
        L.gbox(1, C.purple, 'λ', [7, 0, 4], { name: 'w2', label: 'Email Lambda', lc: 'sm' })
      ];
      x.dlq = L.queue([7, 0, 7.2], C.red, { len: 3, name: 'dlq', label: '☠️ Dead-letter queue', lc: 'sm' });
      x.eb = L.gbox(1.3, C.yellow, '🔀', [12.5, 0, -3], { name: 'eb', label: 'EventBridge bus' });
      L.gbox(0.9, C.green, '📊', [14.5, 0, -0.2], { name: 'eb1', label: 'analytics', lc: 'sm' });
      L.gbox(0.9, C.red, '🚨', [14.5, 0, -5.8], { name: 'eb2', label: 'fraud check', lc: 'sm' });
      L.gbox(0.9, C.blue, '🎁', [11, 0, 0.5], { name: 'eb3', label: 'loyalty points', lc: 'sm' });
    },
    flows: [
      {
        n: '🛒 One order, three jobs', run: async (L, x) => {
          L.say('When someone buys something, three things must happen: charge the card, pack the box, send an email.');
          await L.send('shop', 'sns', { c: C.blue, label: 'order #42' });
          L.say('The shop shouts ONCE into an SNS topic 📣. SNS copies the message to every subscriber (fan-out).');
          for (let i = 0; i < 3; i++) { L.send('sns', [-2, 0.5, -4 + i * 4], { c: C.blue }).then(() => L.qpush(x.q[i])); }
          await L.wait(1.2);
          L.say('Each copy waits in its own SQS queue 📬 until a worker is ready to pick it up.');
          await L.wait(1.5);
          for (let i = 0; i < 3; i++) { L.qpop(x.q[i]); L.send('q' + i, 'w' + i, { c: C.blue }).then(() => { L.pop(x.wk[i], 0.2); L.float('w' + i, '✅', 'ok'); }); await L.wait(0.4); }
          await L.wait(1.5);
          L.say('The shop doesn\'t wait for any of them. If the email service is slow, the shop keeps selling. That\'s "decoupling". 🔗✂️');
        }
      },
      {
        n: '🌊 Order rush', run: async (L, x) => {
          L.say('Black Friday! 15 orders arrive in a few seconds…');
          for (let k = 0; k < 15; k++) {
            L.send('shop', 'sns', { c: C.blue, dur: 0.4, size: 0.16 }).then(() => { for (let i = 0; i < 3; i++) L.send('sns', [-2, 0.5, -4 + i * 4], { c: C.blue, dur: 0.4, size: 0.14, hit: false }).then(() => L.qpush(x.q[i])); });
            await L.wait(0.22);
          }
          await L.wait(1);
          L.say('The queues fill up like a waiting line. Nothing is lost; messages wait safely (up to 14 days). 🧺');
          await L.wait(1);
          L.say('Workers drain them at their own speed. The email Lambda scales out fast; the warehouse goes slower. Both are fine!');
          const speeds = [0.5, 0.9, 0.25];
          await Promise.all([0, 1, 2].map(async i => {
            while (x.q[i].userData.items.length) { L.qpop(x.q[i]); L.send('q' + i, 'w' + i, { c: C.blue, dur: 0.35, size: 0.14, hit: false }); L.pop(x.wk[i], 0.1); await L.wait(speeds[i]); }
          }));
          L.say('All 45 jobs done, nobody overloaded. Queues are shock absorbers for traffic spikes. 🛞');
        }
      },
      {
        n: '☠️ A poison message', run: async (L, x) => {
          L.say('One order has broken data. The payment service fails every time it tries to process it…');
          L.qpush(x.q[0], C.red);
          for (let t = 1; t <= 3; t++) {
            await L.send('q0', 'w0', { c: C.red, label: 'try ' + t });
            L.shake(x.wk[0], 0.4); L.float('w0', '❌ error', 'bad', { life: 1 });
            await L.send('w0', 'q0', { c: C.red, dur: 0.4 });
            await L.wait(0.3);
          }
          L.qpop(x.q[0]);
          L.say('After 3 failed tries (maxReceiveCount), SQS moves it to a dead-letter queue so it stops blocking everything else.');
          await L.send('q0', 'dlq', { c: C.red, label: '☠️' }); L.qpush(x.dlq, C.red);
          L.say('An alarm on the DLQ tells a human to investigate. Always give your queues a DLQ! 🚑');
        }
      },
      {
        n: '🔀 EventBridge rules', run: async (L) => {
          L.say('EventBridge is a smart post office for events. Services publish events; rules decide who gets which ones.');
          const evs = [['order.placed', ['eb1', 'eb3']], ['payment.failed', ['eb2']], ['order.placed $5000', ['eb1', 'eb2', 'eb3']]];
          for (const [e, tg] of evs) {
            await L.send('shop', 'eb', { c: C.yellow, label: e, arc: 3, dur: 1.2 });
            await Promise.all(tg.map(t => L.send('eb', t, { c: C.yellow })));
            await L.wait(0.5);
          }
          L.say('Rules match on content ("amount > 1000 → fraud check"). It also runs schedules (cron) and connects SaaS apps. ⏰');
        }
      }
    ]
  };

  /* ================= 10. SERVERLESS ================= */
  S.serverless = {
    cam: { th: 0.1, ph: 1.0, r: 25, t: [1, 1, 0] },
    hint: 'A photo app with zero servers to manage',
    legend: [['blue', 'request'], ['yellow', 'event'], ['green', 'response']],
    build(L, x) {
      L.ground(32, 16);
      L.phone([-13, 0, 0], C.sky, { name: 'phone', label: '📱 App', s: 1.3 });
      L.gbox(1.2, C.red, '🔑', [-8.5, 0, -4.5], { name: 'cog', label: 'Cognito (login)', lc: 'sm' });
      L.gbox(1.3, C.purple, '🚪', [-7, 0, 0.5], { name: 'apigw', label: 'API Gateway' });
      x.fn = L.gbox(1.1, C.orange, 'λ', [-2, 0, 0.5], { name: 'fn', label: 'Lambda: API', lc: 'sm' });
      L.box(2.4, 1, 1.8, C.blue, [3, 0, 0.5], { name: 'ddb', label: 'DynamoDB', lc: 'sm' });
      L.bucket([-6, 0, 5.2], C.red, { r: 0.9, name: 'raw', label: 'S3: uploads', lc: 'sm' });
      x.rz = L.gbox(1.1, C.orange, 'λ', [-0.5, 0, 5.2], { name: 'rz', label: 'Lambda: resize', lc: 'sm' });
      L.bucket([4.6, 0, 5.2], C.pink, { r: 0.8, name: 'th', label: 'S3: thumbnails', lc: 'sm' });
      L.cloud([7.5, 3.6, -3], 0.9, 0xffffff, { name: 'cf', label: 'CloudFront', lc: 'sm' });
      L.gbox(1, C.green, '🔔', [9, 0, 2.5], { name: 'push', label: 'SNS push', lc: 'sm' });
      L.gbox(1, C.teal, '🧩', [9, 0, 6], { name: 'sfn', label: 'Step Functions', lc: 'sm' });
    },
    flows: [
      {
        n: '🔑 Sign in', run: async (L) => {
          L.say('Serverless = you write the code, AWS runs it, scales it and patches it. No servers to babysit! 🏖️');
          await L.wait(1.5);
          L.say('First the user logs in with Cognito. It checks the password (and MFA) and hands back a token, a signed digital ticket. 🎟️');
          await L.send('phone', 'cog', { c: C.red, label: 'email + password' });
          await L.send('cog', 'phone', { c: C.green, label: '🎟️ JWT token' });
          L.float('phone', '✅ logged in', 'ok');
          L.say('Every later request carries that ticket, and API Gateway checks it before letting the request in.');
        }
      },
      {
        n: '📸 Upload a photo', run: async (L, x) => {
          L.say('The app uploads a photo straight to S3 using a short-lived pre-signed URL. No server in the middle!');
          await L.send('phone', 'raw', { c: C.blue, label: 'beach.jpg' });
          L.say('S3 fires an event: "new object!" ⚡ That wakes up a Lambda function…');
          await L.send('raw', 'rz', { c: C.yellow, label: 'ObjectCreated' }); L.pop(x.rz, 0.3);
          L.say('…which makes a small thumbnail, saves it, and records the photo info in DynamoDB.');
          await L.send('rz', 'th', { c: C.pink, label: '🖼️ thumb' });
          await L.send('rz', 'ddb', { c: C.blue, label: 'photoId, owner, size' });
          await L.send('ddb', 'push', { c: C.yellow, label: 'stream' });
          L.say('A DynamoDB stream triggers a push notification to followers: "New photo!" 🔔 Every step is event-driven.');
          L.float('push', '🔔 ding!', 'ok');
        }
      },
      {
        n: '📰 Load the feed', run: async (L) => {
          L.say('The app asks for the photo feed…');
          await L.send('phone', 'apigw', { c: C.blue, label: 'GET /feed 🎟️' });
          L.say('API Gateway checks the token, throttles abusers, then calls the Lambda.');
          await L.send('apigw', 'fn', { c: C.blue });
          await L.send('fn', 'ddb', { c: C.blue, label: 'query feed' });
          await L.send('ddb', 'fn', { c: C.green });
          await L.path(['fn', 'apigw', 'phone'], { c: C.green, label: 'JSON' });
          L.say('The pictures themselves come from CloudFront, cached near the user. Fast feed, tiny bill. 🚀');
          await L.path(['th', 'cf', 'phone'], { c: C.pink, label: '🖼️🖼️🖼️' });
        }
      },
      {
        n: '🥶 Cold vs warm start', run: async (L, x) => {
          L.say('The first call after a quiet period starts a new Lambda environment: a "cold start" (often 100 ms to 1 s).');
          await L.send('apigw', 'fn', { c: C.blue });
          L.tint(x.fn, C.ice, 0.2); L.float('fn', '🥶 booting… 600 ms', 'bad', { life: 2 }); await L.wait(2); L.untint(x.fn);
          L.say('Next calls reuse the warm environment: fast! ⚡');
          for (let i = 0; i < 3; i++) { await L.send('apigw', 'fn', { c: C.blue, dur: 0.4 }); L.float('fn', '🔥 8 ms', 'ok', { life: 0.9 }); }
          L.say('Tricks: keep packages small, init SDK clients outside the handler, use provisioned concurrency or SnapStart for strict latency needs.');
          await L.wait(2.5);
          L.say('Long multi-step jobs? Chain Lambdas with Step Functions 🧩 instead of making one giant function.');
          L.pop(L.obj('sfn'), 0.3);
        }
      }
    ]
  };

  /* ================= 11. DEVOPS & IaC ================= */
  S.devops = {
    cam: { th: 0.1, ph: 1.0, r: 26, t: [0, 1, 0] },
    hint: 'From laptop to production, automatically',
    legend: [['purple', 'code change'], ['blue', 'live traffic (blue)'], ['green', 'new version (green)']],
    build(L, x) {
      L.ground(34, 16);
      L.person([-15, 0, -3], C.purple, { name: 'dev', label: '👩‍💻 Developer' });
      L.gbox(1.2, C.dark, '🐙', [-11.5, 0, -3], { name: 'git', label: 'Git repo', lc: 'sm', fg: '#ffffff' });
      L.box(15, 0.3, 1.6, C.grey, [-3.5, 0, -3], { label: 'CodePipeline 🏭', lc: 'sm' });
      x.build = L.gear([-7, 0.3, -3], 0.7, C.orange, { name: 'build', label: 'CodeBuild', lc: 'sm', speed: 0.3 });
      x.test = L.gbox(1, C.green, '🧪', [-3, 0.3, -3], { name: 'test', label: 'tests', lc: 'sm' });
      L.gbox(1.1, C.teal, '📦', [1, 0.3, -3], { name: 'ecr', label: 'ECR image', lc: 'sm' });
      L.gbox(1.1, C.pink, '🚀', [4.6, 0.3, -3], { name: 'deploy', label: 'CodeDeploy', lc: 'sm' });
      x.lb = L.gbox(1.3, C.orange, '⚖️', [0, 0, 4.5], { name: 'lb', label: 'Load balancer' });
      L.person([-6, 0, 4.5], C.yellow, { name: 'users', label: '🙋 Users' });
      x.blue = []; x.green = [];
      for (let i = 0; i < 3; i++) {
        x.blue.push(L.server([6 + i * 1.8, 0, 2.6], C.blue, { name: 'b' + i, h: 1.4, w: 1 }));
        x.green.push(L.server([6 + i * 1.8, 0, 6.4], C.green, { name: 'g' + i, h: 1.4, w: 1, hide: true }));
      }
      L.label('🔵 v1 (live)', x.blue[1], { dy: 2.1, cls: 'sm' });
      x.glbl = L.label('🟢 v2', x.green[1], { dy: 2.1, cls: 'sm' });
      // IaC
      L.gbox(1.2, C.yellow, '📜', [-13, 0, 4], { name: 'cfn', label: 'CloudFormation / CDK template' });
      x.infra = [];
      [[-13, 7], [-11, 7], [-9, 7], [-11, 4.6]].forEach((p, i) => x.infra.push(L.box(1.1, 0.8, 1.1, [C.teal, C.purple, C.blue, C.pink][i], [p[0], 0, p[1]], { hide: true })));
    },
    flows: [
      {
        n: '📜 Infrastructure as Code', run: async (L, x) => {
          L.say('Instead of clicking around the console, you DESCRIBE your infrastructure in a file: a template. 📜');
          await L.wait(1.5);
          L.say('CloudFormation (or the CDK, which lets you write it in TypeScript or Python) reads it and builds everything for you…');
          const names = ['VPC', 'subnets', 'database', 'load balancer'];
          for (let i = 0; i < 4; i++) { await L.send('cfn', x.infra[i], { c: C.yellow, dur: 0.5 }); L.spawn(x.infra[i]); L.float(x.infra[i], names[i], '', { life: 1.2 }); }
          L.say('Same file ➜ same result every time. Review it like code, keep it in Git, rebuild a whole environment in minutes. 🔁');
          await L.wait(2.5);
          L.say('Someone changed something by hand? Drift detection spots it. Delete the stack and everything is cleaned up. 🧹');
        }
      },
      {
        n: '🏭 Push code ➜ pipeline', run: async (L, x) => {
          L.say('A developer pushes a change to Git. CodePipeline notices and starts the assembly line automatically. 🏭');
          await L.send('dev', 'git', { c: C.purple, label: 'git push' });
          await L.send('git', 'build', { c: C.purple }); x.build.userData.spin = 4;
          L.say('CodeBuild compiles the code and builds a container image…'); await L.wait(1.8); x.build.userData.spin = 0.3;
          await L.send('build', 'test', { c: C.purple }); L.say('…automated tests run. Any failure stops the line right here. 🛑'); await L.pop(x.test, 0.3); L.float('test', '✅ 248 passed', 'ok');
          await L.send('test', 'ecr', { c: C.purple }); L.say('The tested image is stored in ECR, versioned and scanned for vulnerabilities.');
          await L.send('ecr', 'deploy', { c: C.purple }); L.float('deploy', '🚀 ready', 'ok');
          L.say('No "works on my machine" surprises: every change takes the same safe path to production. 🛤️');
        }
      },
      {
        n: '🔵🟢 Blue/green deploy', run: async (L, x) => {
          L.say('Users are on version 1 (blue). We want to release v2 with zero downtime.');
          for (let i = 0; i < 3; i++) { await L.send('users', 'lb', { c: C.blue, dur: 0.4 }); L.send('lb', 'b' + i, { c: C.blue, dur: 0.5 }); }
          L.say('Step 1: build a full copy of the app with v2 (green), next to blue.');
          for (let i = 0; i < 3; i++) { L.send('deploy', 'g' + i, { c: C.green }); await L.spawn(x.green[i], 0.4); }
          L.say('Step 2: health checks pass ✅. Step 3: the load balancer flips traffic to green.');
          await L.wait(1);
          for (let i = 0; i < 3; i++) { await L.send('users', 'lb', { c: C.green, dur: 0.4 }); L.send('lb', 'g' + i, { c: C.green, dur: 0.5 }); }
          L.relabel(x.green[1], ''); x.glbl.el.textContent = '🟢 v2 (live)';
          L.say('Problem? Flip back to blue in seconds. All good? Remove blue later. 🗑️');
          await L.wait(2); for (let i = 0; i < 3; i++) L.fade(x.blue[i], 0.3);
        }
      },
      {
        n: '🐤 Canary + rollback', run: async (L, x) => {
          x.green.forEach(g => { g.visible = true; g.scale.setScalar(1); });
          x.glbl.el.textContent = '🟢 v2 canary (10%)';
          L.say('A canary release sends only a small slice of users (say 10%) to the new version first. 🐤');
          for (let i = 0; i < 9; i++) { await L.send('users', 'lb', { c: C.blue, dur: 0.3 }); const t = i === 4 ? 'g0' : 'b' + (i % 3); L.send('lb', t, { c: t[0] === 'g' ? C.green : C.blue, dur: 0.4 }); }
          L.say('Uh-oh: CloudWatch sees errors jump on the canary! 📈'); L.tint(x.green[0], C.red, 0.3); L.float('g0', '❌ 5xx errors', 'bad');
          await L.wait(1.6);
          L.say('An alarm triggers automatic rollback: 100% of traffic goes back to v1. Only 10% of users saw the problem, for a minute. 😮‍💨');
          x.green.forEach(g => L.vanish(g)); x.glbl.el.textContent = '';
          for (let i = 0; i < 3; i++) { await L.send('users', 'lb', { c: C.blue, dur: 0.3 }); L.send('lb', 'b' + i, { c: C.blue, dur: 0.4 }); }
          L.float('users', '😌', 'ok');
        }
      }
    ]
  };
})();
