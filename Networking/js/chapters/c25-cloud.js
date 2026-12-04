(function () {
  'use strict';
  const NET = window.NET, K = NET.K, C = K.C || {};
  const T = window.THREE;

  const NODES = [[-5.6, 0, -0.8], [0, 0, -0.8], [5.6, 0, -0.8]];
  const SLOT = [[-1.4, -0.8], [0, -0.8], [1.4, -0.8], [-1.4, 0.8], [0, 0.8], [1.4, 0.8]];
  const PODS = {
    w1: [0, 0, '🖼️ web', C.pink, '10.1.1.2'], c1: [0, 1, '🛒 cart', C.orange, '10.1.1.3'], d1: [0, 2, '🗄️ db', C.purple, '10.1.1.4'],
    c2: [1, 0, '🛒 cart', C.orange, '10.1.2.5'], w2: [1, 1, '🖼️ web', C.pink, '10.1.2.6'], ing: [1, 4, '🚪 ingress', C.teal, '10.1.2.9'],
    c3: [2, 0, '🛒 cart', C.orange, '10.1.3.7'], a3: [2, 1, '⚙️ api', C.sky, '10.1.3.8'], d3: [2, 2, '🗄️ db', C.purple, '10.1.3.4'], c4: [2, 4, '🛒 cart', C.orange, '10.1.3.9']
  };
  const podPos = k => { const [n, sl] = PODS[k]; return [NODES[n][0] + SLOT[sl][0], 0.62, NODES[n][2] + SLOT[sl][1]]; };
  const pt = (k, y = 1.15) => { const p = podPos(k); return [p[0], y, p[2]]; };
  const edge = n => [NODES[n][0], 0.55, NODES[n][2] + 2.1];
  const USER = [-6, 0, 4.6], LB = [0, 0, 4.4], VIP = [0, 3.3, -0.8];
  const up = (p, y = 1.1) => [p[0], y, p[2]];
  const car = k => { const p = podPos(k); return [p[0] + 0.5, 1.0, p[2] + 0.42]; };

  function scene(s, W, o) {
    W.nodes.forEach((n, i) => s.show(n, (o.nodes ?? [0, 1, 2]).includes(i)));
    Object.keys(PODS).forEach(k => s.show(W.pods[k], (o.pods || []).includes(k)));
    s.show(W.bridge, !!o.bridge); s.show(W.user, !!o.user); s.show(W.lb, !!o.lb); s.show(W.under, o.under !== false);
  }
  const POLICY = [
    ['inet_front', '🌐 Internet → 🖼️ frontend', true], ['front_back', '🖼️ frontend → ⚙️ backend', true], ['back_db', '⚙️ backend → 🗄️ database', true],
    ['front_db', '🖼️ frontend → 🗄️ database', false], ['inet_db', '🌐 Internet → 🗄️ database', false], ['inet_back', '🌐 Internet → ⚙️ backend', false]
  ];

  NET.chapter({
    id: 'cloud', title: 'Containers & Cloud-Native Networking', short: 'Containers & K8s', emoji: '🐳', color: 'blue', level: 'Wizard', mins: 16,
    blurb: 'How apps in containers get their own little networks: virtual bridges, port mapping, overlay tunnels between machines, Kubernetes Services and Ingress, service meshes and network policies.',
    eli5: 'Think of a big <b>apartment building</b> 🏢. Each app lives in its own <b>flat</b> (a container) with its own door number. Inside the building there are <b>hallways</b> (virtual switches), a <b>front desk</b> that sends visitors to the right flat (a Service), and <b>rules</b> about who may knock on whose door (network policies).',

    body: H => `
      ${H.scene('A tiny cloud cluster', 'Three machines (nodes) run many small apps (pods). Follow how they find and talk to each other.')}

      ${H.vs('Virtual machines or containers?', { t: '🖥️ Virtual machine', d: 'A whole pretend computer with its own operating system. Strong walls, but heavy and slow to start (minutes).', c: 'purple', pick: 'different operating systems, strong isolation, old apps' }, { t: '🐳 Container', d: 'Just the app and its bits, sharing the machine’s system. Light, starts in a second — and gets its <b>own network</b> (IP address, ports).', c: 'blue', pick: 'microservices, quick scaling, “it works on my machine” problems' })}

      ${H.section('🧠', 'Software-defined networking (SDN)', 'In the cloud, networks are made of code, not cables you plug in.', H.story('A brain and lots of muscles', 'sdn', '0 0 560 250', `
        <p>Old networks: every switch and router decided things on its own. 🤷</p>
        <p><b>SDN</b> splits the job: a central <b>control plane</b> 🧠 (the brain) decides the rules, and many <b>data planes</b> 💪 (switches, virtual switches on every machine) just follow them, super fast.</p>
        <p>That’s how a cloud can create a whole private network for you in seconds, with one API call.</p>`))}

      ${H.section('☸️', 'Kubernetes networking cheat sheet', '', H.table(['Thing', 'What it does', 'Real-life version'], [
        ['📦 <b>Pod</b>', 'one or more containers sharing one IP address', 'a flat with a door number'],
        ['🔌 <b>CNI plugin</b>', 'gives every pod an IP and connects pods across nodes', 'the building’s hallways and lifts'],
        ['🏷️ <b>Service</b>', 'a stable name + virtual IP that load-balances to the current pods', 'the front desk: “ask for Cart”'],
        ['📖 <b>CoreDNS</b>', 'turns <code>cart</code> into the Service’s IP', 'the building directory'],
        ['🚪 <b>Ingress / Gateway</b>', 'brings outside HTTP traffic to the right Service', 'the main entrance'],
        ['🚧 <b>NetworkPolicy</b>', 'who may talk to whom', 'door rules'],
        ['🕴️ <b>Service mesh</b>', 'a proxy next to every pod for mTLS, retries and metrics', 'a bodyguard per flat']
      ], 'blue'))}

      ${H.section('🚧', 'Build a network policy', 'Tick the connections you want to allow. Everything else is blocked (“default deny”).', H.widget('🚧 Who may talk to whom?', `
        <div id="npBox" style="display:grid;gap:6px">${POLICY.map(([id, t, on]) => `<label style="display:flex;gap:8px;align-items:center"><input type="checkbox" data-np="${id}" ${on ? 'checked' : ''}> ${t}</label>`).join('')}</div>
        <div class="decide" style="margin-top:10px"><div class="ans" id="npOut"></div></div>`, 'try it'))}

      ${H.tips('Cloud-native networking best practices', [
        'Talk to <b>Services by name</b> (DNS), never to pod IPs — pods come and go.',
        'Start with <b>default-deny</b> network policies, then allow only what each app needs.',
        'Encrypt traffic between services (<b>mTLS</b>) — a mesh can do it without code changes.',
        'Set <b>timeouts, retries with backoff, and circuit breakers</b> on every service call.',
        'Expose only the <b>Ingress/Gateway</b> to the Internet; keep everything else private.',
        'Plan IP ranges for pods, Services and VPCs so they <b>don’t overlap</b> with your office or other clouds.'
      ])}

      ${H.nerd('under the hood', `
        <ul>
          <li>Each container gets a <b>network namespace</b> (its own private copy of the network stack) and a <b>veth pair</b> — a virtual cable to the node’s bridge.</li>
          <li>Overlay networks wrap pod packets inside node packets using <b>VXLAN</b> or <b>Geneve</b>. Some CNIs (Calico in BGP mode) skip the wrapping and just route.</li>
          <li><b>kube-proxy</b> programs iptables/IPVS rules to turn Service IPs into pod IPs. <b>Cilium</b> does it with <b>eBPF</b>, tiny programs inside the Linux kernel.</li>
          <li>A Service’s full DNS name looks like <code>cart.shop.svc.cluster.local</code>.</li>
          <li>Service types: <b>ClusterIP</b> (inside only), <b>NodePort</b> (a port on every node), <b>LoadBalancer</b> (asks the cloud for a real load balancer).</li>
          <li>Newer meshes run <b>without sidecars</b> (“ambient” mode or eBPF) to save memory.</li>
        </ul>`)}

      ${H.fact('Back in 2014, Google said it was starting about <b>2 billion containers every week</b> — that’s over 3,000 every second! 🐳🐳🐳')}
    `,

    init(root) {
      const box = root.querySelector('#npBox'), out = root.querySelector('#npOut');
      const upd = () => {
        const on = Object.fromEntries([...box.querySelectorAll('input')].map(i => [i.dataset.np, i.checked]));
        const lines = POLICY.map(([id, t]) => `${on[id] ? '✅' : '🚫'} ${t}`);
        const risky = [];
        if (on.inet_db) risky.push('the database is open to the whole Internet 😱');
        if (on.inet_back) risky.push('the backend skips the frontend’s checks');
        if (on.front_db) risky.push('a hacked frontend could read the database directly');
        const broken = [];
        if (!on.inet_front) broken.push('nobody can reach the website');
        if (!on.front_back) broken.push('the website can’t load data');
        if (!on.back_db) broken.push('the backend can’t save anything');
        out.innerHTML = lines.join('<br>') + '<br><br>' + (risky.length ? `⚠️ <b>Risky:</b> ${risky.join('; ')}.` : '🛡️ <b>Nice and tight!</b>') + (broken.length ? `<br>🔧 <b>Broken:</b> ${broken.join('; ')}.` : '<br>✅ <b>The app works.</b>');
      };
      box.addEventListener('change', upd); upd();
    },

    sketches: {
      sdn(d) {
        d.cloud(280, 55, 220, 80, { fill: 'purple', style: 'hachure', label: '🧠 control plane', size: 18 });
        const xs = [80, 200, 360, 480];
        xs.forEach((x, i) => { d.rect(x - 45, 175, 90, 50, { fill: ['blue', 'sky', 'teal', 'mint'][i], style: 'solid', label: '💪 switch', size: 15 }); d.arrow(280, 92, x, 172, { color: 'purple', dash: [5, 5] }); });
        d.text(280, 140, 'rules ⬇️', { size: 16, bold: true, color: 'purple' });
        d.line(125, 200, 155, 200, { sw: 3 }); d.line(245, 200, 315, 200, { sw: 3 }); d.line(405, 200, 435, 200, { sw: 3 });
        d.mover('📦', 'M80 240 L480 240', 3, { size: 20 });
        d.text(280, 240, 'packets fly through the data plane', { size: 14 });
      }
    },

    scene: {
      ground: [20, 12], cam: [0, 10, 12], look: [0, 0.6, 0.4], dur: 16,
      build(st) {
        const W = { pods: {} };
        W.nodes = NODES.map((p, i) => {
          const g = K.group(K.at(K.box(4.4, 0.3, 3.8, C.steel), 0, 0.15, 0));
          K.tag(g, `🖥️ node ${i + 1}`, 0.75, { x: 0, z: -2.15, color: C.blue });
          g.position.set(...p); return st.add(g);
        });
        Object.entries(PODS).forEach(([k, [n, sl, name, col, ip]]) => {
          const g = K.group(K.box(0.62, 0.62, 0.62, col), K.at(K.box(0.66, 0.06, 0.66, C.white, { ink: false }), 0, 0.12, 0));
          const l = K.label(`${name}\n${ip}`, { size: 0.42, color: col }); l.position.y = 0.85; g.add(l);
          g.position.set(...podPos(k)); W.pods[k] = st.add(g);
        });
        W.pods.c4.visible = false;
        W.bridge = st.add(K.group(K.at(K.box(3.6, 0.1, 0.18, C.yellow), NODES[0][0], 0.36, NODES[0][2])));
        K.tag(W.bridge, '🔀 virtual bridge', 0.5, { x: NODES[0][0] - 0.9, z: NODES[0][2] + 0.25, color: C.orange });
        W.under = st.add(K.group(K.cable(edge(0), edge(1), { arc: 0, color: C.dark, r: 0.06 }), K.cable(edge(1), edge(2), { arc: 0, color: C.dark, r: 0.06 })));
        W.user = st.add(K.laptop({ at: USER, label: '🧑 user (Internet)' })); W.user.visible = false;
        W.lb = st.add(K.router({ at: LB, color: C.blue, label: '☁️ cloud load balancer' })); W.lb.visible = false;
        return W;
      },
      steps: [
        {
          chip: '🍱 Containers', title: 'Containers: apps in lunchboxes 🍱', cam: [-5.6, 7, 7.5], look: [-5.6, 0.6, -0.6], dur: 15,
          text: 'One machine runs three <b>containers</b>: web, cart and database. Each gets its <b>own little network</b> and its own IP address (10.1.1.2, .3, .4). A <b>virtual bridge</b> 🔀 — a switch made of software — connects them inside the machine.',
          async run(s, W) {
            scene(s, W, { nodes: [0], pods: ['w1', 'c1', 'd1'], bridge: true, under: false });
            await s.loop(async () => {
              const p = s.packet({ color: C.pink, label: '10.1.1.2 → 10.1.1.3', size: 0.24 });
              await s.hop(p, [pt('w1'), [podPos('w1')[0], 0.5, NODES[0][2]], [podPos('c1')[0], 0.5, NODES[0][2]], pt('c1')], { speed: 3 });
              K.relabel(p, '10.1.1.3 → 10.1.1.4', { color: C.orange });
              await s.hop(p, [pt('c1'), [podPos('c1')[0], 0.5, NODES[0][2]], [podPos('d1')[0], 0.5, NODES[0][2]], pt('d1')], { speed: 3 });
              s.remove(p); s.log('🔀 web → cart → db, all through the virtual bridge');
            }, 0.6);
          }
        },
        {
          chip: '🚪 Ports', title: 'Port mapping: a door from outside 🚪', cam: [-5, 8, 10], look: [-5.4, 0.6, 1.2], dur: 14,
          text: 'Container IPs are <b>private</b> to the machine. To let a user in, we map a door: “anything arriving at the machine’s <b>port 8080</b> goes to the web container’s <b>port 80</b>” (<code>docker run -p 8080:80</code>). It’s NAT again — just inside one computer! 🏰',
          async run(s, W) {
            scene(s, W, { nodes: [0], pods: ['w1', 'c1', 'd1'], bridge: true, user: true, under: false });
            const b = s.add(K.board(['$ docker run -p 8080:80 web', 'machine:8080  →  10.1.1.2:80'], { title: '🚪 port mapping', color: C.blue, w: 3.4 }));
            b.position.set(-6.8, 3.3, -2.0);
            await s.loop(async () => {
              const p = s.packet({ color: C.yellow, label: '→ 203.0.113.9:8080', size: 0.26 });
              await s.hop(p, [up(USER), edge(0)], { speed: 4 });
              K.relabel(p, '→ 10.1.1.2:80', { color: C.pink });
              s.log('🔁 machine swaps :8080 → web container :80');
              await s.hop(p, [edge(0), pt('w1')], { speed: 3 });
              K.relabel(p, '200 ✅ hello!', { color: C.mint });
              await s.hop(p, [pt('w1'), edge(0), up(USER)], { speed: 4 }); s.remove(p);
            }, 0.6);
          }
        },
        {
          chip: '🚇 Overlay', title: 'Many machines: an overlay network 🚇', dur: 17,
          text: 'In a <b>Kubernetes cluster</b>, pods live on many machines (<b>nodes</b>) but every pod can reach every other pod by its IP. How? When a packet must cross to another node, it’s <b>wrapped</b> 📦 in an outer packet addressed node-to-node (a tunnel like VXLAN), and <b>unwrapped</b> on arrival.',
          async run(s, W) {
            scene(s, W, { pods: ['w1', 'c1', 'd1', 'c2', 'w2', 'c3', 'a3', 'd3'] });
            await s.loop(async () => {
              const p = s.packet({ color: C.pink, label: 'pod 10.1.1.2 → 10.1.3.8', size: 0.26 });
              await s.hop(p, [pt('w1'), edge(0)], { speed: 4 });
              const shell = K.box(0.75, 0.6, 0.6, C.sky, { opacity: 0.35 }); p.add(shell);
              K.relabel(p, '📦 outer: node 1 → node 3', { color: C.sky });
              s.log('📦 wrapped: node 1 → node 3 (VXLAN tunnel)');
              await s.hop(p, [edge(0), edge(1), edge(2)], { speed: 5 });
              p.remove(shell);
              K.relabel(p, 'pod 10.1.1.2 → 10.1.3.8', { color: C.pink });
              s.log('📭 unwrapped on node 3 → delivered to the api pod', '#2fd6a0');
              await s.hop(p, [edge(2), pt('a3')], { speed: 4 }); s.remove(p);
            }, 0.6);
          }
        },
        {
          chip: '🏷️ Service', title: 'Services: a stable name for moving pods 🏷️', cam: [0, 9.5, 11.5], look: [0, 1.2, -0.6], dur: 22,
          text: 'Pods come and go, and each new one gets a <b>new IP</b>. So apps never call pods directly — they call a <b>Service</b> 🏷️: a fixed name (“cart”) and virtual IP that <b>load-balances</b> to whichever cart pods exist right now. Watch a pod crash 💀 and a new one take over — callers don’t notice.',
          async run(s, W) {
            scene(s, W, { pods: ['w1', 'c1', 'd1', 'c2', 'w2', 'c3', 'a3', 'd3'] });
            const ring = s.add(K.group(K.torus(0.55, 0.08, C.yellow)));
            ring.children[0].rotation.x = Math.PI / 2; ring.position.set(...VIP); s.spin(ring, 1.2);
            s.label('🏷️ cart → 10.96.0.10', [VIP[0], VIP[1] + 0.75, VIP[2]], { size: 0.36, color: C.orange });
            let eps = ['c1', 'c2', 'c3'];
            const b = s.add(K.board(['…'], { title: '🏷️ cart endpoints', color: C.orange, w: 2.6 }));
            b.position.set(-4.2, 3.6, -2.6);
            const draw = () => b.userData.set(eps.map(k => `📦 ${PODS[k][4]}`));
            draw();
            let k = 0, n = 0;
            s.loop(async () => {
              const to = eps[k++ % eps.length];
              const p = s.packet({ color: C.pink, label: 'GET cart', size: 0.22 });
              await s.hop(p, [pt('w2'), VIP, pt(to)], { speed: 5 }); s.remove(p);
              n++;
            }, 0.35);
            await s.sleep(5); if (!s.alive) return;
            s.log('💀 pod 10.1.3.7 crashed', '#ff9fb8');
            const dead = s.label('💀', pt('c3', 1.9), { size: 0.5, color: C.red });
            eps = ['c1', 'c2']; draw();
            const sc = W.pods.c3.scale.clone(); s.undoLater(() => W.pods.c3.scale.copy(sc));
            await s.shrink(W.pods.c3, 0.4); s.show(W.pods.c3, false); s.remove(dead);
            await s.sleep(1.5); if (!s.alive) return;
            s.show(W.pods.c4, true); s.pop(W.pods.c4, 0.5);
            eps = ['c1', 'c2', 'c4']; draw();
            s.log('🆕 replacement pod 10.1.3.9 joined the Service — same name, new IP', '#2fd6a0');
          }
        },
        {
          chip: '🚪 Ingress', title: 'Ingress: the main entrance 🚪', cam: [0, 9.5, 12.5], look: [0, 0.6, 1.2], dur: 16,
          text: 'Users on the Internet hit a <b>cloud load balancer</b> ☁️, which passes traffic to the <b>Ingress</b> 🚪 inside the cluster. The Ingress reads the address: <b>shop.example/</b> → web pods, <b>shop.example/api</b> → api pods. One entrance, many apps.',
          async run(s, W) {
            scene(s, W, { pods: ['w1', 'c2', 'w2', 'ing', 'a3', 'd3'], user: true, lb: true });
            let k = 0;
            await s.loop(async () => {
              const api = k++ % 2 === 1;
              const p = s.packet({ color: api ? C.sky : C.pink, label: api ? '🔒 shop.example/api/items' : '🔒 shop.example/', size: 0.26 });
              await s.hop(p, [up(USER), up(LB, 1.0), pt('ing')], { speed: 5 });
              K.relabel(p, api ? '/api → ⚙️ api service' : '/ → 🖼️ web service', { color: api ? C.sky : C.pink });
              await s.hop(p, [pt('ing'), pt(api ? 'a3' : (k % 4 === 0 ? 'w1' : 'w2'))], { speed: 4 });
              s.remove(p);
            }, 0.4);
          }
        },
        {
          chip: '🕴️ Mesh', title: 'Service mesh: a bodyguard next to every app 🕴️', cam: [2.5, 8.5, 10.5], look: [2.8, 0.8, -0.8], dur: 18,
          text: 'A <b>service mesh</b> puts a tiny proxy — a <b>sidecar</b> 🕴️ — next to every pod. Apps talk to their own sidecar; sidecars talk to each other with <b>mTLS</b> 🔒 (both sides prove who they are). If a call fails, the sidecar <b>retries</b>; and every call is <b>measured</b> 📊 — no app code changes.',
          async run(s, W) {
            scene(s, W, { pods: ['c2', 'w2', 'c3', 'a3', 'd3'] });
            ['w2', 'a3', 'c2', 'c3', 'd3'].forEach(k => { const c = s.add(K.at(K.cyl(0.14, 0.14, 0.5, C.purple), ...car(k))); c.position.y = 0.55; });
            const b = s.add(K.board(['…'], { title: '📊 mesh metrics', color: C.purple, w: 2.6 }));
            b.position.set(1.0, 3.6, -3.2);
            let n = 0, r = 0;
            const draw = () => b.userData.set([`calls: ${n}`, `🔁 retries: ${r}`, '🔒 mTLS: 100%', '⏱️ p99: 42 ms']);
            draw();
            await s.loop(async () => {
              const fail = n % 4 === 3;
              const p = s.packet({ color: C.pink, label: 'web → api', size: 0.22 });
              await s.hop(p, [pt('w2'), car('w2')], { speed: 3 });
              K.relabel(p, '🔒 mTLS', { color: C.purple });
              await s.hop(p, [car('w2'), [2.8, 1.8, -0.8], car('a3')], { speed: 5 });
              if (fail) {
                K.relabel(p, '💥 timeout', { color: C.red });
                s.log('💥 api didn’t answer → sidecar retries', '#ffd84f'); r++;
                await s.hop(p, [car('a3'), [2.8, 1.8, -0.8], car('w2')], { speed: 6 });
                K.relabel(p, '🔁 retry', { color: C.orange });
                await s.hop(p, [car('w2'), [2.8, 1.8, -0.8], car('a3')], { speed: 6 });
              }
              K.relabel(p, 'web → api', { color: C.pink });
              await s.hop(p, [car('a3'), pt('a3')], { speed: 3 }); s.remove(p);
              n++; draw();
            }, 0.3);
          }
        },
        {
          chip: '🚧 Policies', title: 'Network policies: who may talk to whom 🚧', cam: [2.5, 9, 11], look: [2.6, 0.8, -0.4], dur: 20,
          text: 'By default, every pod can reach every other pod — risky! <b>Network policies</b> 🚧 set the rules: the web frontend may call the api, the api may call the database, and <b>nothing else</b> may touch the database. If a hacker takes over the frontend 😈, the database is still out of reach.',
          async run(s, W) {
            scene(s, W, { pods: ['w2', 'a3', 'd3', 'c2'], user: true });
            const b = s.add(K.board(['✅ web → api', '✅ api → db', '🚫 everything else → db'], { title: '🚧 policy', color: C.red, w: 2.6 }));
            b.position.set(-1.6, 3.6, -3.0);
            const wall = s.add(K.at(K.box(0.12, 1.1, 1.5, C.red, { opacity: 0.45 }), podPos('d3')[0] - 0.75, 0.85, podPos('d3')[2]));
            void wall;
            const tries = [['w2', 'a3', true, '🖼️ web → ⚙️ api'], ['a3', 'd3', true, '⚙️ api → 🗄️ db'], ['w2', 'd3', false, '😈 web → 🗄️ db'], ['user', 'd3', false, '😈 Internet → 🗄️ db']];
            let k = 0;
            await s.loop(async () => {
              const [a, b2, ok, t] = tries[k++ % tries.length];
              const from = a === 'user' ? up(USER) : pt(a);
              const p = s.packet({ color: ok ? C.mint : C.red, label: t, size: 0.24 });
              if (ok) { await s.hop(p, [from, [2.8, 1.8, -0.8], pt(b2)], { speed: 4 }); s.log(`✅ ${t}: allowed`, '#2fd6a0'); s.remove(p); return; }
              await s.hop(p, [from, [podPos('d3')[0] - 1.1, 1.1, podPos('d3')[2]]], { speed: 4 });
              K.relabel(p, '🚫 denied by policy', { color: C.red });
              s.log(`🚫 ${t}: denied`, '#ff9fb8');
              await s.drop(p); s.remove(p);
            }, 0.5);
          }
        }
      ]
    },

    quiz: [
      { q: 'How do containers on the same machine usually talk?', o: ['Through a virtual bridge (a software switch)', 'By Bluetooth', 'Through the printer', 'They can’t'], a: 0, why: 'Each container plugs into a virtual switch inside the host.' },
      { q: 'Why call a Kubernetes Service instead of a pod’s IP?', o: ['Service IPs are prettier', 'Pods come and go with new IPs; the Service name stays the same', 'Pods don’t have IPs', 'It’s required by law'], a: 1, why: 'Services are the stable front desk for changing pods.' },
      { q: 'What does an overlay network do with a pod packet going to another node?', o: ['Deletes it', 'Wraps it in an outer node-to-node packet', 'Prints it', 'Sends it by email'], a: 1, why: 'VXLAN/Geneve tunnels carry pod traffic between nodes.' },
      { q: 'What is a sidecar in a service mesh?', o: ['A motorbike part', 'A small proxy next to each pod handling mTLS, retries and metrics', 'A backup database', 'A type of cable'], a: 1, why: 'It adds security and reliability without changing the app.' },
      { q: 'A good starting point for network policies is…', o: ['Allow everything', 'Default deny, then allow only what’s needed', 'Block the Internet entirely', 'No policies'], a: 1, why: 'Least privilege limits the damage of a break-in.' }
    ]
  });
})();
