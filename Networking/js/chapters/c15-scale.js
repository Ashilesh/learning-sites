(function () {
  'use strict';
  const NET = window.NET, K = NET.K, C = K.C || {};
  const T = window.THREE;

  const LB = [-3.4, 0.95, 0];
  const SLOTS = [[0.6, 0, -3.3], [0.6, 0, -1.1], [0.6, 0, 1.1], [0.6, 0, 3.3]];
  const SC = [C.pink, C.yellow, C.mint, C.sky];
  const S = i => [SLOTS[i][0] - 0.2, 1.0, SLOTS[i][2]];
  const CACHE = [3.6, 0.9, 3.0], DBP = [4.4, 0.9, -0.8], REP = [[7.4, 0.9, -3.0], [7.4, 0.9, 1.4]], EDGE = [-6.0, 0.9, -4.2];

  // what's on stage for each step
  function setup(s, W, o) {
    const n = o.servers ?? 0;
    W.srv.forEach((x, i) => { s.show(x, i < n); s.show(W.lbC[i], !!o.lb && i < n); });
    s.show(W.lb, !!o.lb);
    W.users.forEach((u, i) => s.show(u, i < (o.users ?? 6)));
    ['cache', 'dbp', 'rep0', 'rep1', 'edge', 'vpc'].forEach(k => s.show(W[k], !!(o.show || []).includes(k)));
    W.dbC.forEach(c => s.show(c, !!(o.show || []).includes('dbp')));
    W.repC.forEach(c => s.show(c, !!(o.show || []).includes('rep0')));
    s.show(W.cacheC, !!(o.show || []).includes('cache'));
  }
  const U = (W, i) => { const u = W.users[i % W.users.length]; return [u.position.x + 0.3, 0.9, u.position.z]; };
  const visibleUsers = W => W.users.filter(u => u.visible).length || 1;
  const rnd = W => Math.floor(Math.random() * visibleUsers(W));

  NET.chapter({
    id: 'scale', title: 'Designing Big Systems', short: 'Scaling Up', emoji: '🏗️', color: 'blue', level: 'Wizard', mins: 20,
    blurb: 'How apps serve millions: load balancers, health checks, autoscaling, caches, database replicas, CDNs, private cloud networks — plus the design decisions engineers argue about.',
    eli5: 'A lemonade stand 🍋 with one kid works for 10 customers. For 10,000 customers you need <b>more stands</b>, a <b>helper</b> who sends each customer to a free stand, a <b>fridge</b> of ready-made lemonade, and <b>backup kids</b> in case one gets tired. That’s system design!',

    body: H => `
      ${H.scene('Growing from one server to millions of users', 'Each step adds one big idea. Watch where the requests go.')}

      ${H.section('🍋', 'How a system grows up', 'Most big apps grew exactly like this, one problem at a time.', H.flow([
        ['🖥️', '1 server', 'everything in one box'], ['⚖️', 'load balancer', 'many app servers'], ['⚡', 'cache', 'fast answers'],
        ['📖', 'DB replicas', 'more reads'], ['🌍', 'CDN', 'files near users'], ['🗺️', 'many regions', 'survive disasters']
      ], 'blue'))}

      ${H.section('⚖️', 'Design decisions (with no single right answer)', 'Engineers pick based on the problem. Here are the classic choices.',
        H.vs('Scale up or scale out?', { t: '⬆️ Vertical (bigger box)', d: 'Buy a bigger server. Simple, no code changes.', c: 'orange', pick: 'small apps, databases early on — until you hit the biggest machine money can buy' }, { t: '➡️ Horizontal (more boxes)', d: 'Add more servers behind a load balancer. Nearly unlimited, survives failures.', c: 'blue', pick: 'web/app servers; keep them stateless' }) +
        H.vs('Load balancer: Layer 4 or Layer 7?', { t: '📦 L4 (TCP/UDP)', d: 'Looks only at IPs and ports. Ultra fast, works for any protocol.', c: 'teal', pick: 'games, databases, raw speed' }, { t: '🔍 L7 (HTTP)', d: 'Reads URLs, headers and cookies: /api → API servers, /img → image servers. Can do TLS, auth, caching.', c: 'purple', pick: 'websites and APIs' }) +
        H.vs('One big app or many small ones?', { t: '🧱 Monolith', d: 'One codebase, one deploy. Easy to start, easy to debug.', c: 'yellow', pick: 'small teams, new products' }, { t: '🧩 Microservices', d: 'Many small services talking over the network. Teams move independently, but networking gets complicated.', c: 'pink', pick: 'big teams, parts that scale differently' }) +
        H.vs('Remember the user… where?', { t: '📌 Sticky sessions', d: 'The LB always sends you to the same server that holds your session.', c: 'orange', pick: 'old apps you can’t change — but a dying server logs everyone out' }, { t: '🎒 Stateless servers', d: 'Session lives in a token (JWT) or a shared store (Redis). Any server can answer anyone.', c: 'mint', pick: 'almost always' }) +
        H.vs('Data: always exact or eventually exact?', { t: '🎯 Strong consistency', d: 'Everyone sees the newest data immediately. Slower, harder across regions.', c: 'red', pick: 'bank balances, stock counts' }, { t: '🌊 Eventual consistency', d: 'Copies catch up in a moment. Fast and highly available.', c: 'sky', pick: 'likes, views, feeds, recommendations' })
      )}

      ${H.section('🔁', 'Which API style? Which real-time style?', '', H.table(['Choice', 'Best for', 'Watch out for'], [
        ['🌐 REST + JSON', 'public APIs, simple CRUD, caching with HTTP', 'over/under-fetching data'],
        ['⚙️ gRPC', 'service-to-service calls, streaming, strict contracts', 'not directly usable from browsers'],
        ['🔎 GraphQL', 'apps that need flexible queries from many sources', 'caching and expensive queries'],
        ['⏲️ Polling', 'rare updates, simplest possible', 'wasted requests, delays'],
        ['📡 SSE', 'server → client updates', 'one direction only'],
        ['🔌 WebSocket', 'chat, games, collaboration', 'sticky connections make scaling harder'],
        ['📬 Message queue (Kafka, SQS)', 'background jobs, smoothing spikes, decoupling services', 'delivery may be repeated — make handlers idempotent']
      ], 'blue'))}

      ${H.section('🧮', 'Capacity planner', 'How many servers do you need?', H.widget('🏗️ Plan your launch', `
        <label>Users online at the same time: <b id="cpU">50,000</b></label>
        <input type="range" id="cpUsers" min="1000" max="2000000" step="1000" value="50000" aria-label="users">
        <label>Requests per user per minute: <b id="cpR">6</b></label>
        <input type="range" id="cpReq" min="1" max="60" value="6" aria-label="requests per user">
        <label>Cache hit ratio: <b id="cpH">80</b>%</label>
        <input type="range" id="cpHit" min="0" max="99" value="80" aria-label="cache hit ratio">
        <div class="kv" id="cpOut"></div>
        <p style="font-size:16px">Assumes one app server handles ~500 requests/s, one database ~5,000 reads/s, and we keep 30% spare room + 1 extra server for failures.</p>`, 'try it'))}

      ${H.section('⏳', 'Latency numbers, in human time', 'If 1 nanosecond lasted 1 second…', `<div class="widget"><div class="scale-list" id="lat"></div></div>`)}

      ${H.section('🎯', 'How many nines?', 'Availability promises (SLAs) are written in “nines”.', H.table(['Availability', 'Down time per year', 'Feels like'], [
        ['99% (two nines)', '3.65 days', 'a hobby project'], ['99.9% (three nines)', '8.8 hours', 'a solid business app'], ['99.99% (four nines)', '53 minutes', 'big cloud services'], ['99.999% (five nines)', '5 minutes', 'phone networks, payments']
      ], 'blue'))}

      ${H.tips('Resilience best practices', [
        '<b>No single point of failure</b>: at least 2 of everything, across 2+ availability zones (separate buildings).',
        '<b>Timeouts</b> on every network call, and <b>retries with exponential backoff + jitter</b> (wait 1s, 2s, 4s… plus a bit of randomness).',
        '<b>Circuit breakers</b>: stop calling a failing service for a while so it can recover.',
        '<b>Idempotency keys</b> so a retried “pay $10” doesn’t charge twice.',
        '<b>Rate limit</b> and <b>shed load</b> gracefully: show a simpler page instead of crashing.',
        '<b>Queues</b> to absorb spikes; <b>caches</b> with sensible TTLs; <b>CDN</b> for static files.',
        '<b>Observe</b>: metrics, logs and traces with alerts. Practise failure (chaos testing).',
        'Keep databases in <b>private subnets</b>; only the load balancer faces the Internet.'
      ])}

      ${H.nerd('inside the data centre', `
        <ul>
          <li><b>Spine-leaf</b>: every rack switch (leaf) connects to every core switch (spine), so any server is just 2 hops from any other. ECMP spreads traffic over all paths.</li>
          <li><b>Anycast</b>: the same IP is announced via BGP from many cities; you reach the nearest. CDNs and public DNS (1.1.1.1, 8.8.8.8) use it.</li>
          <li><b>Kubernetes networking</b>: every pod gets an IP; a <i>Service</i> gives a stable virtual IP + DNS name and load-balances to pods; an <i>Ingress/Gateway</i> brings outside HTTP traffic in.</li>
          <li><b>Service mesh</b> (Istio, Linkerd): a sidecar proxy next to each service adds mTLS, retries, timeouts and traffic metrics without code changes.</li>
          <li><b>Consistent hashing</b> spreads keys across cache/DB nodes so adding one node only moves a small slice of keys.</li>
          <li><b>CAP theorem</b>: when the network splits, a distributed database must choose between staying <i>consistent</i> or staying <i>available</i>.</li>
          <li><b>Sharding</b>: split data by key (users A–M on shard 1, N–Z on shard 2) when one database can’t hold it all.</li>
        </ul>`)}

      ${H.fact('Big sites serve <b>over 90%</b> of requests from caches and CDNs. The fastest request is the one that never reaches your database! ⚡')}
    `,

    init(root) {
      const $ = id => root.querySelector('#' + id);
      const fmt = n => Math.round(n).toLocaleString();
      const upd = () => {
        const u = +$('cpUsers').value, r = +$('cpReq').value, hit = +$('cpHit').value / 100;
        $('cpU').textContent = fmt(u); $('cpR').textContent = r; $('cpH').textContent = Math.round(hit * 100);
        const rps = (u * r) / 60;
        const app = Math.max(2, Math.ceil((rps / 500) * 1.3) + 1);
        const dbReads = rps * (1 - hit) * 0.8;
        const reps = Math.max(1, Math.ceil(dbReads / 5000 * 1.3));
        const bw = rps * 50 / 1e3 * 8;
        $('cpOut').innerHTML = `
          <div><small>requests per second</small><b>${fmt(rps)}</b></div>
          <div><small>app servers needed</small><b>${app} 🖥️</b></div>
          <div><small>reads reaching the database</small><b>${fmt(dbReads)}/s</b></div>
          <div><small>database read replicas</small><b>${reps} 📖</b></div>
          <div><small>bandwidth (≈50 KB per reply)</small><b>${bw > 1000 ? (bw / 1000).toFixed(1) + ' Gbit/s' : bw.toFixed(0) + ' Mbit/s'}</b></div>`;
      };
      ['cpUsers', 'cpReq', 'cpHit'].forEach(id => $(id).addEventListener('input', upd));
      upd();
      const L = [
        ['L1 CPU cache', 1, '1 second', 'pink'], ['RAM', 100, '1.7 minutes', 'orange'], ['SSD read', 16e3, '4.4 hours', 'yellow'],
        ['Same data centre round trip', 5e5, '5.8 days', 'mint'], ['Hard disk seek', 4e6, '1.5 months', 'teal'],
        ['City → nearby city (10 ms)', 1e7, '4 months', 'sky'], ['USA ↔ Europe round trip', 8e7, '2.5 years', 'blue'],
        ['Around the world round trip', 2.5e8, '8 years', 'purple'], ['New HTTPS connection far away', 6e8, '19 years', 'red']
      ];
      const max = Math.log10(6e8);
      $('lat').innerHTML = L.map(([n, ns, h, c]) => `<div class="scale-row" style="--c:var(--${c})"><span>${n}</span><div class="bar" style="width:${Math.max(2, (Math.log10(ns) / max) * 62)}%"><span>${h}</span></div></div>`).join('');
    },

    scene: {
      ground: [20, 12], cam: [0, 10, 12.5], look: [0, 0.6, 0], dur: 15,
      build(st) {
        const W = {};
        W.users = [];
        for (let i = 0; i < 12; i++) {
          const z = -4.2 + (i % 6) * 1.6 + (i >= 6 ? 0.8 : 0), x = i >= 6 ? -7.4 : -8.5;
          const u = K.buddy({ at: [x, 0, z], color: [C.pink, C.yellow, C.mint, C.sky, C.orange, C.lime][i % 6], s: 0.6 });
          st.add(u); W.users.push(u);
        }
        W.crowdTag = K.label('🙂 users', { size: 0.4, color: C.blue }); W.crowdTag.position.set(-8, 1.6, -5.2); st.add(W.crowdTag);
        // load balancer
        const lb = new T.Group();
        lb.add(K.at(K.box(1.2, 0.55, 1.0, C.purple), 0, 0.28, 0));
        [-0.3, 0, 0.3].forEach((z, i) => { const c = K.at(K.cone(0.12, 0.3, [C.pink, C.yellow, C.mint][i], { seg: 8 }), 0.45, 0.8, z); c.rotation.z = -Math.PI / 2; lb.add(c); });
        K.tag(lb, '⚖️ load balancer', 1.35, { color: C.purple });
        lb.position.set(LB[0], 0, LB[2]); st.add(lb); W.lb = lb;
        // app servers
        W.srv = SLOTS.map((p, i) => st.add(K.server({ at: p, h: 1.5, stripe: SC[i], label: `🖥️ app ${i + 1}` })));
        W.lbC = SLOTS.map(p => st.add(K.cable([-2.8, 0.5, 0], [p[0] - 0.5, 0.5, p[2]], { arc: 0.3, color: C.dark })));
        // data tier
        W.cache = st.add(K.db({ at: [3.6, 0, 3.0], color: C.red, label: '⚡ cache (Redis)', scale: 0.85 }));
        W.dbp = st.add(K.db({ at: [4.4, 0, -0.8], color: C.purple, label: '🗄️ primary DB (writes)' }));
        W.rep0 = st.add(K.db({ at: [7.4, 0, -3.0], color: C.teal, label: '📖 read replica' }));
        W.rep1 = st.add(K.db({ at: [7.4, 0, 1.4], color: C.teal, label: '📖 read replica' }));
        W.dbC = SLOTS.map(p => st.add(K.cable([p[0] + 0.5, 0.4, p[2]], [3.9, 0.4, -0.8], { arc: 0.2, color: C.grey, r: 0.03 })));
        W.repC = [st.add(K.cable([4.9, 0.6, -1.0], [6.9, 0.6, -2.9], { arc: 0.4, color: C.teal, r: 0.04 })), st.add(K.cable([4.9, 0.6, -0.6], [6.9, 0.6, 1.3], { arc: 0.4, color: C.teal, r: 0.04 }))];
        W.cacheC = st.add(K.cable([1.1, 0.4, 1.3], [3.2, 0.4, 2.9], { arc: 0.3, color: C.grey, r: 0.03 }));
        W.edge = st.add(K.server({ at: [-6.0, 0, -4.4], h: 1.1, stripe: C.orange, label: '🌍 CDN edge (nearby)', color: C.steel }));
        // VPC zones
        const vpc = (W.vpc = new T.Group()); st.add(vpc);
        vpc.add(K.at(K.zone(14.2, 10.8, C.yellow, { label: '🏰 VPC: your private network in the cloud', opacity: 0.06, lz: -5.15 }), 1.6, 0, 0));
        vpc.add(K.at(K.zone(2.8, 9.6, C.mint, { label: '🌐 public subnet', lz: 4.4 }), -3.4, 0, 0));
        vpc.add(K.at(K.zone(2.6, 9.6, C.blue, { label: '🔒 private: apps', lz: 4.4 }), 0.6, 0, 0));
        vpc.add(K.at(K.zone(6.2, 9.6, C.purple, { label: '🔒🔒 private: data', lz: 4.4 }), 5.6, 0, 0));
        vpc.add(W.nat = K.router({ at: [-3.4, 0, -3.6], label: '↗️ NAT gateway', color: C.mint }));
        return W;
      },
      steps: [
        {
          chip: '🖥️ 1 server', title: 'It starts with one server 🖥️', dur: 17,
          text: 'A new app runs on <b>one server</b>. Easy! But when lots of users arrive, it gets <b>overloaded</b> 🔥 and requests fail. You can buy a <b>bigger box</b> (vertical scaling 💪) — but there’s a biggest size, it’s pricey, and if it breaks, <b>everything</b> breaks.',
          async run(s, W) {
            setup(s, W, { servers: 2, users: 3 });
            s.show(W.srv[0], false); s.show(W.lbC[1], false);
            const srv = W.srv[1], at = S(1);
            const cpu = s.label('CPU 30% 🙂', [at[0], 2.8, at[2]], { size: 0.38, color: C.mint });
            s.undoLater(() => srv.scale.setScalar(1));
            let phase = 0;
            s.loop(async () => {
              const i = rnd(W);
              const p = s.packet({ color: C.yellow, size: 0.22 }, U(W, i));
              await s.hop(p, [U(W, i), at], { speed: 6 });
              if (phase === 1 && Math.random() < 0.5) { s.log('💥 request failed — server overloaded', '#ff9fb8'); await s.drop(p); s.remove(p); return; }
              s.remove(p);
              const r = s.packet({ color: C.mint, size: 0.2 }, at);
              await s.hop(r, [at, U(W, i)], { speed: 6 }); s.remove(r);
            }, 0.25);
            s.loop(async () => { const i = rnd(W); const p = s.packet({ color: C.yellow, size: 0.2 }, U(W, i)); await s.hop(p, [U(W, i), at], { speed: 6 }); s.remove(p); await s.sleep(phase === 0 ? 1.5 : 0.1); }, 0.1);
            await s.sleep(4);
            if (!s.alive) return;
            phase = 1; W.users.forEach(u => (u.visible = true));
            cpu.userData.set('CPU 100% 🔥', { color: C.red });
            s.log('😱 12× more users! the server is drowning', '#ff9fb8');
            s.pulse(srv, 0.05, 14);
            await s.sleep(5);
            if (!s.alive) return;
            phase = 2;
            await s.tween(0.8, p => srv.scale.setScalar(1 + p * 0.45));
            cpu.userData.set('💪 bigger box: CPU 70%', { color: C.orange });
            s.log('💪 scaled UP (vertical) — works… until the next big day', '#ffd84f');
            await s.sleep(3);
            s.label('⚠️ if this one dies, EVERYTHING dies', [at[0], 3.6, at[2]], { size: 0.36, color: C.red });
          }
        },
        {
          chip: '⚖️ Load balancer', title: 'Scale OUT: many servers + a load balancer ⚖️', dur: 14,
          text: 'Instead of one giant box, run <b>several identical servers</b>. A <b>load balancer</b> stands at the door and hands each request to the next server — <b>round robin</b> 🔄 (or to the least busy one). Users only ever see one address.',
          async run(s, W) {
            setup(s, W, { servers: 3, users: 12, lb: true });
            const b = s.label('🔄 round robin: 1 → 2 → 3 → 1 …', [LB[0], 2.6, LB[2]], { size: 0.36, color: C.purple });
            void b;
            let k = 0;
            await s.loop(async () => {
              const j = k++ % 3, i = rnd(W);
              (async () => {
                const p = s.packet({ color: SC[j], size: 0.24 }, U(W, i));
                await s.hop(p, [U(W, i), LB, S(j)], { speed: 6 });
                s.remove(p);
                const r = s.packet({ color: SC[j], size: 0.2 }, S(j));
                await s.hop(r, [S(j), LB, U(W, i)], { speed: 7 }); s.remove(r);
              })();
              if (k % 4 === 0) s.log(`⚖️ request → app ${j + 1}`);
              await s.sleep(0.35);
            }, 0.01);
          }
        },
        {
          chip: '❤️ Health checks', title: 'Health checks & failover ❤️', dur: 18,
          text: 'Every few seconds the load balancer asks each server “<b>are you OK?</b>” ❤️. When a server crashes 💀, the check fails and the LB <b>stops sending it traffic</b> — users don’t even notice. Then a <b>replacement</b> starts automatically.',
          async run(s, W) {
            setup(s, W, { servers: 4, users: 12, lb: true });
            s.show(W.srv[3], false); s.show(W.lbC[3], false);
            const healthy = [true, true, true, false];
            const beat = async () => {
              for (let j = 0; j < 4; j++) {
                if (!W.srv[j].visible) continue;
                (async () => {
                  const p = s.packet({ color: C.red, label: '❤️?', size: 0.2 }, LB);
                  await s.hop(p, [LB, S(j)], { speed: 7 }); s.remove(p);
                  const ok = healthy[j];
                  const r = s.packet({ color: ok ? C.mint : C.grey, label: ok ? '✅' : '…', size: 0.2 }, S(j));
                  if (ok) { await s.hop(r, [S(j), LB], { speed: 7 }); } else { await s.drop(r); }
                  s.remove(r);
                })();
              }
            };
            s.loop(async () => { await beat(); await s.sleep(2); }, 0.01);
            let k = 0;
            s.loop(async () => {
              const live = [0, 1, 2, 3].filter(j => healthy[j] && W.srv[j].visible);
              const j = live[k++ % live.length], i = rnd(W);
              const p = s.packet({ color: SC[j], size: 0.22 }, U(W, i));
              await s.hop(p, [U(W, i), LB, S(j)], { speed: 6 }); s.remove(p);
            }, 0.3);
            await s.sleep(4);
            if (!s.alive) return;
            healthy[1] = false;
            s.color(W.srv[1], C.grey);
            const dead = s.label('💀 crashed!', [S(1)[0], 2.6, S(1)[2]], { size: 0.4, color: C.red });
            s.log('💀 app 2 crashed', '#ff9fb8');
            await s.sleep(2.6);
            if (!s.alive) return;
            s.log('❌ health check failed → app 2 removed from rotation', '#ffd84f');
            s.show(W.lbC[1], false);
            await s.sleep(3);
            if (!s.alive) return;
            s.show(W.srv[3], true); s.show(W.lbC[3], true); s.pop(W.srv[3]); healthy[3] = true;
            s.label('🆕 replacement', [S(3)[0], 2.6, S(3)[2]], { size: 0.36, color: C.mint });
            s.log('🆕 auto-healing started a fresh server', '#2fd6a0');
            void dead;
          }
        },
        {
          chip: '📈 Autoscaling', title: 'Autoscaling: grow and shrink with the crowd 📈', dur: 18,
          text: 'Traffic is like a tide 🌊: busy evenings, quiet nights. <b>Autoscaling</b> watches the average CPU and <b>adds servers</b> when it’s high and <b>removes them</b> when it’s low — so you pay only for what you need.',
          async run(s, W) {
            setup(s, W, { servers: 2, users: 3, lb: true });
            const board = s.add(K.board(['🕐 morning · users: 3', 'avg CPU: 35%', 'servers: 2'], { title: '📈 autoscaler', color: C.blue, w: 3.2 }));
            board.position.set(-1.4, 3.6, -3.6);
            let n = 2, users = 3, k = 0;
            const restore = W.srv.map(x => x.scale.clone());
            s.undoLater(() => W.srv.forEach((x, i) => x.scale.copy(restore[i])));
            s.loop(async () => {
              const j = k++ % n, i = rnd(W);
              const p = s.packet({ color: SC[j], size: 0.22 }, U(W, i));
              await s.hop(p, [U(W, i), LB, S(j)], { speed: 6 }); s.remove(p);
            }, Math.max(0.05, 0.5));
            const scaleTo = async (m, label, u) => {
              users = u; W.users.forEach((x, i) => (x.visible = i < users));
              for (let j = 0; j < 4; j++) {
                const want = j < m;
                if (want && !W.srv[j].visible) { W.srv[j].visible = true; W.lbC[j].visible = true; s.pop(W.srv[j]); s.log(`➕ added app ${j + 1}`, '#2fd6a0'); await s.sleep(0.5); }
                if (!want && W.srv[j].visible) { s.log(`➖ removed app ${j + 1} (saving money 💰)`, '#8fb3ff'); await s.shrink(W.srv[j]); W.srv[j].visible = false; W.lbC[j].visible = false; W.srv[j].scale.copy(restore[j]); }
              }
              n = m; board.userData.set(label);
            };
            await s.loop(async () => {
              await scaleTo(2, ['🕐 morning · users: 3', 'avg CPU: 35%', 'servers: 2'], 3);
              await s.sleep(3);
              board.userData.set(['🌆 evening rush · users: 12', { t: 'avg CPU: 90% 🔥 → scale out!', c: C.red, b: 1 }, 'servers: 2 → 4']);
              W.users.forEach(x => (x.visible = true));
              await s.sleep(1.2);
              await scaleTo(4, ['🌆 evening · users: 12', 'avg CPU: 55% 🙂', 'servers: 4'], 12);
              await s.sleep(4);
              board.userData.set(['🌙 night · users: 3', { t: 'avg CPU: 15% → scale in', c: C.blue, b: 1 }, 'servers: 4 → 2']);
              await s.sleep(1.2);
            }, 0.01);
            void users;
          }
        },
        {
          chip: '⚡ Cache', title: 'Caching: keep popular answers close ⚡', cam: [2, 9.5, 12], look: [2, 0.6, 0.6], dur: 16,
          text: 'Asking the database every time is slow 🐢. A <b>cache</b> (like Redis) keeps popular answers in super-fast memory. First request: <b>MISS</b> → ask the DB, then save the answer. Next requests: <b>HIT</b> ⚡ — 20× faster. Answers expire after a <b>TTL</b> so they don’t get too old.',
          async run(s, W) {
            setup(s, W, { servers: 3, users: 8, lb: true, show: ['cache', 'dbp'] });
            let hits = 0, miss = 0, cached = false;
            const board = s.add(K.board(['hits: 0   misses: 0'], { title: '⚡ cache stats', color: C.red, w: 2.8 }));
            board.position.set(4.6, 3.4, 2.6);
            const upd = () => board.userData.set([`hits: ${hits}   misses: ${miss}`, `hit ratio: ${Math.round((hits / Math.max(1, hits + miss)) * 100)}%`, cached ? '📦 top-scores: cached (TTL 10s)' : '📭 top-scores: not cached']);
            await s.loop(async () => {
              const j = 2, i = rnd(W);
              const p = s.packet({ color: C.yellow, label: 'GET /top-scores', size: 0.24 }, U(W, i));
              await s.hop(p, [U(W, i), LB, S(j)], { speed: 7 });
              await s.hop(p, [S(j), CACHE], { speed: 5 });
              if (cached) {
                hits++; s.log('⚡ HIT — answered from memory in 1 ms', '#2fd6a0');
                K.relabel(p, '⚡ HIT 1 ms', { color: C.mint });
                await s.hop(p, [CACHE, S(j), LB, U(W, i)], { speed: 9 });
              } else {
                miss++; s.log('🐢 MISS — ask the database (20 ms)…', '#ffd84f');
                K.relabel(p, '🐢 MISS', { color: C.orange });
                await s.hop(p, [CACHE, S(j), DBP], { speed: 4 });
                await s.sleep(0.5);
                K.relabel(p, '📦 save in cache', { color: C.purple });
                await s.hop(p, [DBP, S(j), CACHE], { speed: 4 });
                cached = true;
                K.relabel(p, '📦 answer', { color: C.mint });
                await s.hop(p, [CACHE, S(j), LB, U(W, i)], { speed: 6 });
              }
              s.remove(p); upd();
              if ((hits + miss) % 7 === 0) { cached = false; upd(); s.log('⏰ TTL expired → next one is a MISS again'); }
            }, 0.2);
          }
        },
        {
          chip: '📖 Replicas', title: 'Database replicas: one writer, many readers 📖', cam: [3.5, 9.5, 12], look: [4, 0.6, -0.4], dur: 16,
          text: 'Most apps <b>read</b> far more than they <b>write</b>. So writes ✏️ go to one <b>primary</b> database, which copies every change to <b>read replicas</b> 📖. Reads are spread over the replicas. Copies can lag a tiny bit (<b>eventual consistency</b>). When even that isn’t enough, split the data into <b>shards</b>.',
          async run(s, W) {
            setup(s, W, { servers: 3, users: 8, lb: true, show: ['dbp', 'rep0', 'rep1'] });
            let k = 0;
            await s.loop(async () => {
              const j = k % 3, write = k % 4 === 0; k++;
              if (write) {
                s.log('✏️ write: new high score → primary');
                const p = s.packet({ color: C.purple, label: '✏️ score=9001', size: 0.26 }, S(j));
                await s.hop(p, [S(j), DBP], { speed: 5 }); s.remove(p);
                s.pulse(W.dbp, 0.04);
                s.log('🔁 primary copies the change to replicas', '#8fb3ff');
                await Promise.all([0, 1].map(r => s.send({ color: C.teal, label: '🔁', size: 0.22 }, [W.repC[r]], { speed: 4 })));
              } else {
                const r = k % 2;
                const p = s.packet({ color: C.teal, label: '📖 read', size: 0.24 }, S(j));
                await s.hop(p, [S(j), [4.2, 1.6, -0.2], REP[r]], { speed: 7 });
                K.relabel(p, '📄 data', { color: C.mint });
                await s.hop(p, [REP[r], [4.2, 1.6, -0.2], S(j)], { speed: 7 }); s.remove(p);
              }
            }, 0.2);
          }
        },
        {
          chip: '🌍 CDN', title: 'CDN: files waiting near the users 🌍', cam: [-3, 9.5, 12], look: [-3.5, 0.6, -1], dur: 14,
          text: 'Pictures, videos and scripts don’t change often, so a <b>CDN</b> keeps copies in hundreds of cities. Users fetch them from the <b>nearest edge</b> 🏃 — fast for them, and your servers only handle the dynamic stuff.',
          async run(s, W) {
            setup(s, W, { servers: 3, users: 12, lb: true, show: ['edge'] });
            let first = true, k = 0;
            await s.loop(async () => {
              const i = rnd(W);
              if (k++ % 3 === 2) {
                const p = s.packet({ color: C.yellow, label: '🛒 /api/cart', size: 0.24 }, U(W, i));
                await s.hop(p, [U(W, i), LB, S(k % 3)], { speed: 7 }); s.remove(p);
                s.log('🛒 dynamic request → servers');
                return;
              }
              const p = s.packet({ color: C.orange, label: '🖼️ cat.jpg', size: 0.24 }, U(W, i));
              await s.hop(p, [U(W, i), EDGE], { speed: 7 });
              if (first) {
                s.log('🌍 edge: first time → fetch from origin, keep a copy', '#ffd84f');
                await s.hop(p, [EDGE, [-3, 1.8, -3], S(0)], { speed: 7 });
                await s.hop(p, [S(0), [-3, 1.8, -3], EDGE], { speed: 7 });
                first = false;
              } else s.log('⚡ edge HIT — served from nearby', '#2fd6a0');
              await s.hop(p, [EDGE, U(W, i)], { speed: 7 }); s.remove(p);
            }, 0.25);
          }
        },
        {
          chip: '🏰 VPC', title: 'A private network in the cloud 🏰', cam: [1.5, 11, 11], look: [1.5, 0, 0], dur: 17,
          text: 'In the cloud you build a <b>VPC</b> with <b>subnets</b>. Only the load balancer sits in the <b>public</b> subnet. Apps and databases hide in <b>private</b> subnets, guarded by <b>security groups</b> (tiny firewalls). Apps reach out for updates through a <b>NAT gateway</b> — but nobody can reach in.',
          async run(s, W) {
            setup(s, W, { servers: 3, users: 8, lb: true, show: ['vpc', 'dbp'] });
            let k = 0;
            await s.loop(async () => {
              const i = rnd(W), j = k++ % 3;
              const p = s.packet({ color: C.mint, label: '✅ user', size: 0.24 }, U(W, i));
              await s.hop(p, [U(W, i), LB, S(j), DBP], { speed: 7 }); s.remove(p);
              if (k % 3 === 0) {
                s.log('😈 attacker tries to reach the database directly…', '#ff9fb8');
                const a = s.packet({ color: C.red, label: '😈 → DB:5432', size: 0.26 }, [-8.6, 1.2, 4.6]);
                await s.hop(a, [[-8.6, 1.2, 4.6], [2.3, 1.2, 1.8]], { speed: 6 });
                K.relabel(a, '🚫 blocked by security group', { color: C.red });
                await s.sleep(0.6); await s.drop(a); s.remove(a);
              }
              if (k % 4 === 0) {
                s.log('↗️ app downloads updates via NAT gateway (outbound only)', '#8fb3ff');
                const u = s.packet({ color: C.sky, label: '⬇️ updates', size: 0.22 }, S(0));
                await s.hop(u, [S(0), [-3.4, 0.9, -3.6], [-7, 2, -5.5]], { speed: 7 }); s.remove(u);
              }
            }, 0.3);
          }
        }
      ]
    },

    quiz: [
      { q: 'What does a load balancer do?', o: ['Makes servers lighter', 'Spreads requests across many servers', 'Stores passwords', 'Balances the Wi-Fi'], a: 1, why: 'It’s the traffic cop at the front door.' },
      { q: 'A server crashes. How does the load balancer know?', o: ['Users email it', 'Health checks fail', 'DNS tells it', 'It guesses'], a: 1, why: 'Regular “are you OK?” checks detect dead servers.' },
      { q: 'Why add a cache?', o: ['To make the database bigger', 'To answer popular requests fast from memory', 'To encrypt data', 'To slow down bots'], a: 1, why: 'Cache hits skip the slow database trip.' },
      { q: 'Where should your database live in a cloud VPC?', o: ['Public subnet', 'Private subnet', 'On the CDN', 'On the user’s phone'], a: 1, why: 'Only the load balancer needs to face the Internet.' },
      { q: 'Retrying a failed call immediately in a tight loop can…', o: ['Fix everything', 'Overload a struggling service — use backoff + jitter', 'Make DNS faster', 'Nothing'], a: 1, why: 'Exponential backoff with jitter gives the service room to recover.' }
    ]
  });
})();
