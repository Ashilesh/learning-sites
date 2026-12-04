(function () {
  'use strict';
  const NET = window.NET, K = NET.K, C = K.C || {};
  const T = window.THREE;

  const INET = [-8.2, 2.6, -4.4], FW = [-4.4, 0, -4.2], CORE = [0, 0, -3.4], RAD = [3.8, 0, -4.4], BRANCH = [8.4, 0, -4.4];
  const A = [[-5, 0, 0.2], [0, 0, 0.2], [5, 0, 0.2]];
  const VL = { sales: [10, C.pink, '💼 Sales'], eng: [20, C.blue, '🛠️ Engineering'], it: [30, C.mint, '🖨️ Printers'], guest: [99, C.yellow, '🎈 Guests'], cam: [40, C.purple, '📹 Cameras'] };
  const DEV = {
    s1: [[-6.3, 0, 2.6], 0, 'sales'], e1: [[-4.7, 0, 3.8], 0, 'eng'], ap: [[-3.3, 0, 2.2], 0, null],
    s2: [[-1.4, 0, 2.8], 1, 'sales'], pr: [[0.3, 0, 3.8], 1, 'it'], cam: [[1.8, 0, 2.2], 1, 'cam'],
    e2: [[3.4, 0, 2.8], 2, 'eng'], g1: [[5.0, 0, 3.8], 2, 'guest'], s3: [[6.6, 0, 2.6], 2, 'sales'], nb: [[-1.6, 0, 4.9], 1, null]
  };
  const up = (p, y = 1.0) => [p[0], y, p[2]];
  const sw = i => up(A[i], 0.55), core = up(CORE, 0.55), fw = up(FW, 0.6);
  const dv = k => up(DEV[k][0], 1.0);
  const toCore = k => [dv(k), sw(DEV[k][1]), core];
  const fromCore = k => [core, sw(DEV[k][1]), dv(k)];

  function only(s, W, list) { ['loopC', 'lag2', 'wan', 'nb'].forEach(k => s.show(W[k], list.includes(k))); }
  const rings = (s, keys) => keys.forEach(k => { const v = DEV[k][2]; if (!v) return; const r = s.add(K.ring(0.75, VL[v][1], { w: 0.14 })); r.position.set(DEV[k][0][0], 0.06, DEV[k][0][2]); });

  NET.chapter({
    id: 'office', title: 'Office & Campus Networks', short: 'Office Networks', emoji: '🏢', color: 'mint', level: 'Wizard', mins: 15,
    blurb: 'How a big building is wired: access and core switches, VLANs that split one network into many, loops and spanning tree, link bundles, power over Ethernet, badge-style sign-in and SD-WAN between offices.',
    eli5: 'An office network is like a big <b>school</b> 🏫. Every floor has a <b>hallway switch</b>, and all hallways meet at the <b>main hall</b>. Classes wear <b>coloured T-shirts</b> (VLANs) so announcements only reach the right class 📢. You need your <b>student card</b> 🪪 to get in, and there are <b>no circular corridors</b> where people could run in circles forever 🌀.',

    body: H => `
      ${H.scene('A three-floor office', 'Each coloured ring is a VLAN (a team). Watch announcements, loops, bundles, power and badges.')}

      ${H.section('🏗️', 'The classic three layers', 'Big networks are built like a tree, so they’re easy to grow and fix.', H.flow([
        ['💻', 'devices', 'PCs, phones, printers'], ['🔀', 'access switch', 'one per floor/closet'], ['🔁', 'distribution', 'groups floors (often merged with core)'], ['🧠', 'core', 'super-fast centre'], ['🧱', 'edge / firewall', 'to the Internet & other sites']
      ], 'mint'))}

      ${H.section('🎨', 'VLANs: many networks on the same cables', '', H.story('Coloured T-shirts for packets', 'vlans', '0 0 560 260', `
        <p>A <b>VLAN</b> (virtual LAN) splits one physical network into separate groups. Sales PCs only “hear” Sales, even if they sit next to Engineering.</p>
        <p>Between switches, one <b>trunk</b> cable carries all VLANs; each frame wears a small <b>tag</b> (a 4-byte label with the VLAN number) 🏷️.</p>
        <p>To go from one VLAN to another, traffic must pass a <b>router</b> (or a layer-3 switch) — the perfect place for security rules.</p>`))}

      ${H.section('🗺️', 'VLAN planner', 'Pick your teams. Get a tidy addressing plan.', H.widget('🗺️ Plan the office', `
        <div class="row" id="vpBox">${Object.entries(VL).map(([k, [id, , t]]) => `<label><input type="checkbox" data-v="${k}" checked> ${t}</label>`).join('')}
          <label><input type="checkbox" data-v="voice"> ☎️ Phones</label><label><input type="checkbox" data-v="mgmt" checked> 🔧 Management</label></div>
        <div id="vpOut" style="margin-top:10px"></div>`, 'try it'))}

      ${H.vs('Flat network or segmented?', { t: '🥞 Flat (one big network)', d: 'Easy to set up. But every broadcast reaches everyone, and one infected laptop can reach every printer, camera and server.', c: 'orange', pick: 'a tiny office with five devices' }, { t: '🧩 Segmented (VLANs + rules)', d: 'Teams, guests, cameras and servers live apart. Smaller broadcasts, and a firewall decides who may cross.', c: 'mint', pick: 'any real office, school or hospital' })}

      ${H.tips('Enterprise network best practices', [
        '<b>Segment</b>: separate VLANs (and subnets) for staff, guests, voice, cameras/IoT, servers and management.',
        'Use <b>802.1X</b> so only known people/devices get onto the right VLAN; unknown ones land in a guest or quarantine VLAN.',
        'Always run <b>spanning tree</b> (RSTP) and protections like BPDU guard on user ports — one wrong cable shouldn’t take down a building.',
        'Build in <b>redundancy</b>: two uplinks per switch (bundled with LACP), two core switches, two Internet providers.',
        'Budget <b>PoE</b> power: access points, phones and cameras all draw from the switch.',
        'Keep switch management on its own VLAN, with strong passwords and logging.',
        'Document everything: which port goes where, which VLAN is which. Future-you will be grateful. 📒'
      ])}

      ${H.nerd('campus deep dive', `
        <ul>
          <li><b>802.1Q</b> adds a 4-byte tag with a 12-bit VLAN ID — so up to <b>4,094</b> VLANs.</li>
          <li><b>STP / RSTP</b>: switches elect a <b>root bridge</b>, then block any port that would create a loop. RSTP recovers in about a second.</li>
          <li><b>MLAG</b> lets two core switches act as one, so a server can bundle links to both.</li>
          <li><b>PoE</b> standards: 802.3af (~15 W), 802.3at/PoE+ (~30 W), 802.3bt (up to ~90 W, enough for small screens and pan-tilt cameras).</li>
          <li><b>802.1X</b> uses EAP with a <b>RADIUS</b> server. On Wi-Fi it’s called <b>WPA2/WPA3-Enterprise</b> — each person signs in with their own account or certificate.</li>
          <li><b>MPLS</b> is a private carrier network with labels instead of IP lookups; <b>SD-WAN</b> mixes cheaper Internet links with smart, per-app path choice.</li>
        </ul>`)}

      ${H.fact('A single forgotten loop cable can create a <b>broadcast storm</b> where copies multiply thousands of times per second — enough to freeze an entire building’s network in seconds. 🌪️')}
    `,

    init(root) {
      const box = root.querySelector('#vpBox'), out = root.querySelector('#vpOut');
      const extra = { voice: [50, 'purple', '☎️ Phones'], mgmt: [100, 'grey', '🔧 Management'] };
      const all = Object.assign({}, Object.fromEntries(Object.entries(VL).map(([k, [id, , t]]) => [k, [id, { sales: 'pink', eng: 'blue', it: 'mint', guest: 'yellow', cam: 'purple' }[k], t]])), extra);
      const upd = () => {
        const on = [...box.querySelectorAll('input:checked')].map(i => i.dataset.v);
        const rows = on.map(k => { const [id, c, t] = all[k]; return [`<b style="color:var(--${c})">VLAN ${id}</b>`, t, `10.0.${id}.0/24`, `10.0.${id}.1`, k === 'guest' ? '🌐 Internet only' : k === 'cam' ? '📹 recorder only' : k === 'mgmt' ? '🔧 IT admins only' : '✅ staff services']; });
        out.innerHTML = rows.length ? NET.H.table(['VLAN', 'Team', 'Subnet', 'Gateway', 'May reach'], rows, 'mint') : '<p>Tick at least one team 🙂</p>';
      };
      box.addEventListener('change', upd); upd();
    },

    sketches: {
      vlans(d) {
        d.rect(40, 100, 120, 40, { fill: 'teal', style: 'solid', label: '🔀 switch 1', size: 16 });
        d.rect(400, 100, 120, 40, { fill: 'teal', style: 'solid', label: '🔀 switch 2', size: 16 });
        d.line(160, 112, 400, 112, { stroke: 'pink', sw: 4 }); d.line(160, 120, 400, 120, { stroke: 'blue', sw: 4 }); d.line(160, 128, 400, 128, { stroke: 'yellow', sw: 4 });
        d.text(280, 90, 'one trunk cable, three VLANs 🏷️', { size: 15 });
        [[60, 'pink'], [100, 'blue'], [140, 'yellow']].forEach(([x, c]) => { d.circle(x, 205, 34, { fill: c, style: 'solid' }); d.line(x, 188, x, 142); });
        [[420, 'pink'], [460, 'blue'], [500, 'yellow']].forEach(([x, c]) => { d.circle(x, 205, 34, { fill: c, style: 'solid' }); d.line(x, 188, x, 142); });
        d.mover('🏷️', 'M160 116 L400 116', 2.4, { size: 18 });
        d.text(280, 225, '📢 a pink announcement only reaches pink', { size: 15, color: 'pink', bold: true });
      }
    },

    scene: {
      ground: [20, 12], cam: [0, 10.5, 12], look: [0, 0.5, 0], dur: 16,
      build(st) {
        const W = { dev: {} };
        [[-5, '🏢 floor 1'], [0, '🏢 floor 2'], [5, '🏢 floor 3']].forEach(([x, t]) => st.add(K.at(K.zone(4.9, 5.6, C.mint, { label: t, opacity: 0.12, lz: 2.75, floor: 'office' }), x, 0, 2.3)));
        st.add(K.cloud({ at: INET, s: 0.5, label: '🌐 Internet', labelY: 1.0 }));
        W.fw = st.add(K.router({ at: FW, color: C.red, label: '🧱 firewall / router' }));
        W.core = st.add(K.sw({ at: CORE, color: C.purple, label: '🧠 core switch (L3)', labelY: 0.75 }));
        W.rad = st.add(K.server({ at: RAD, h: 1.1, color: C.orange, label: '🪪 RADIUS (sign-in)' }));
        W.acc = A.map((p, i) => st.add(K.sw({ at: p, label: `🔀 access ${i + 1}`, labelY: 0.7 })));
        st.add(K.cable(fw, [INET[0] + 0.4, 2.1, INET[2]], { arc: 0.3, color: C.orange, r: 0.05 }));
        st.add(K.cable(up(FW, 0.25), up(CORE, 0.2), { arc: 0.1, color: C.dark, r: 0.05 }));
        W.up = A.map(p => st.add(K.cable(up(p, 0.2), up(CORE, 0.2), { arc: 0.2, color: C.dark, r: 0.05 })));
        W.loopC = st.add(K.cable(up(A[0], 0.2), up(A[1], 0.2), { arc: 0.5, color: C.dark, r: 0.05 })); W.loopC.visible = false;
        W.lag2 = st.add(K.cable([A[2][0] - 0.3, 0.2, A[2][2]], [0.3, 0.2, CORE[2]], { arc: 0.45, color: C.dark, r: 0.05 })); W.lag2.visible = false;
        const mk = {
          s1: o => K.pc(Object.assign({ tower: false, scale: 0.7, color: C.pink }, o)), e1: o => K.pc(Object.assign({ tower: false, scale: 0.7, color: C.blue }, o)),
          ap: o => K.ap(Object.assign({ scale: 0.8 }, o)), s2: o => K.pc(Object.assign({ tower: false, scale: 0.7, color: C.pink }, o)),
          pr: o => K.printer(Object.assign({ color: C.mint, scale: 0.8 }, o)),
          cam: o => { const g = K.group(K.at(K.cyl(0.04, 0.04, 1.1, C.grey, { seg: 6 }), 0, 0.55, 0), K.at(K.box(0.42, 0.28, 0.32, C.white), 0, 1.2, 0)); g.position.set(...o.at); K.tag(g, o.label, 1.75); return g; },
          e2: o => K.pc(Object.assign({ tower: false, scale: 0.7, color: C.blue }, o)), g1: o => K.laptop(Object.assign({ color: C.yellow, scale: 0.85 }, o)),
          s3: o => K.pc(Object.assign({ tower: false, scale: 0.7, color: C.pink }, o)), nb: o => K.laptop(Object.assign({ color: C.grey, scale: 0.85 }, o))
        };
        const names = { s1: '💼 sales', e1: '🛠️ eng', ap: '📡 Wi-Fi AP', s2: '💼 sales', pr: '🖨️ printer', cam: '📹 camera', e2: '🛠️ eng', g1: '🎈 guest', s3: '💼 sales', nb: '🆕 new laptop' };
        Object.keys(DEV).forEach(k => {
          const [p, i] = DEV[k];
          W.dev[k] = st.add(mk[k]({ at: p, label: names[k] }));
          if (k !== 'nb') st.add(K.cable(up(p, 0.1), [A[i][0] + (p[0] - A[i][0]) * 0.25, 0.12, A[i][2] + 0.25], { arc: 0.05, color: C.grey, r: 0.025 }));
        });
        W.nb = W.dev.nb; W.nb.visible = false;
        // SD-WAN kit
        const wan = (W.wan = new T.Group());
        wan.add(K.building({ at: BRANCH, h: 1.6, w: 1.4, d: 1.1, color: C.orange, label: '🏬 branch office' }));
        W.mpls = K.cable(up(FW, 0.6), up(BRANCH, 0.8), { points: [[-2, 0.7, -5.6], [5, 0.7, -5.6]], color: C.purple, r: 0.06 }); wan.add(W.mpls);
        W.bb = K.cable(up(FW, 0.9), up(BRANCH, 1.0), { points: [[-1, 3.2, -5.0], [4, 3.2, -5.0]], color: C.orange, r: 0.06 }); wan.add(W.bb);
        wan.add(K.at(K.label('🟣 private line (MPLS)', { size: 0.3, color: C.purple }), 1.5, 1.2, -5.7));
        wan.add(K.at(K.label('🟠 Internet broadband', { size: 0.3, color: C.orange }), 1.5, 3.7, -5.0));
        st.add(wan); wan.visible = false;
        return W;
      },
      steps: [
        {
          chip: '🏗️ Layers', title: 'One building, many switches 🏗️', dur: 14,
          text: 'Each floor has an <b>access switch</b> 🔀 where PCs, printers and Wi-Fi plug in. All access switches connect up to a fast <b>core switch</b> 🧠 in the middle, and the core connects to the <b>firewall</b> 🧱 and the Internet. A neat <b>tree</b> — easy to grow, easy to fix.',
          async run(s, W) {
            only(s, W, []);
            const ks = ['s1', 'e1', 's2', 'pr', 'e2', 'g1', 's3'];
            let k = 0;
            await s.loop(async () => {
              const d = ks[k++ % ks.length];
              const p = s.packet({ color: VL[DEV[d][2]][1], size: 0.22 });
              await s.hop(p, [...toCore(d), fw, [INET[0] + 0.4, 2.1, INET[2]]], { speed: 6 });
              s.remove(p);
              if (k <= 3) s.log(`${d.startsWith('s') ? '💼' : d.startsWith('e') ? '🛠️' : '📦'} device → access switch → core → firewall → 🌐`);
            }, 0.4);
          }
        },
        {
          chip: '🎨 VLANs', title: 'VLANs: separate teams on the same cables 🎨', dur: 17,
          text: 'The coloured rings show <b>VLANs</b>: Sales 💗, Engineering 💙, Printers 💚, Guests 💛, Cameras 💜 — mixed across floors. A Sales PC shouts “📢 hello Sales!”. The switches carry it with a <b>VLAN 10 tag</b> 🏷️ and deliver it <b>only to pink</b>. Engineers never even hear it.',
          async run(s, W) {
            only(s, W, []);
            rings(s, ['s1', 'e1', 's2', 'pr', 'cam', 'e2', 'g1', 's3']);
            await s.loop(async () => {
              s.log('📢 Sales PC broadcasts to VLAN 10');
              const p = s.packet({ color: C.pink, label: '📢 VLAN 10', size: 0.24 });
              await s.hop(p, toCore('s1'), { speed: 4 }); s.remove(p);
              await Promise.all(['s2', 's3'].map(async d => { const q = s.packet({ color: C.pink, label: '🏷️ 10', size: 0.22 }); await s.hop(q, fromCore(d), { speed: 4 }); s.remove(q); }));
              if (!s.alive) return;
              s.log('✅ only pink devices got it — blue, green and yellow heard nothing', '#2fd6a0');
              await s.sleep(1.5);
            }, 0.4);
          }
        },
        {
          chip: '🧭 Between', title: 'Crossing between VLANs needs a router 🧭', dur: 17,
          text: 'To print, a Sales PC 💗 must reach the printer in the <b>Printers VLAN</b> 💚. Different VLAN = different network, so the traffic goes up to the <b>layer-3 core switch</b>, which routes it across — and checks the rules. A <b>guest</b> 💛 tries the printer: 🚫 guests may only use the Internet.',
          async run(s, W) {
            only(s, W, []);
            rings(s, ['s1', 'pr', 'g1']);
            let k = 0;
            await s.loop(async () => {
              if (k++ % 2 === 0) {
                const p = s.packet({ color: C.pink, label: '🖨️ print job (VLAN 10)', size: 0.24 });
                await s.hop(p, toCore('s1'), { speed: 4 });
                K.relabel(p, '🧭 routed → VLAN 30', { color: C.mint });
                s.log('🧭 core routes VLAN 10 → VLAN 30 (rule: staff may print ✅)');
                await s.hop(p, fromCore('pr'), { speed: 4 }); s.remove(p);
              } else {
                const p = s.packet({ color: C.yellow, label: '🎈 → printer?', size: 0.24 });
                await s.hop(p, toCore('g1'), { speed: 4 });
                K.relabel(p, '🚫 guests: Internet only', { color: C.red });
                s.log('🚫 rule: VLAN 99 → VLAN 30 denied', '#ff9fb8');
                await s.drop(p); s.remove(p);
                const q = s.packet({ color: C.yellow, label: '🎈 → 🌐 ✅', size: 0.22 });
                await s.hop(q, [core, fw, [INET[0] + 0.4, 2.1, INET[2]]], { speed: 5 }); s.remove(q);
              }
            }, 0.6);
          }
        },
        {
          chip: '🌪️ Loops', title: 'Loops! The broadcast storm 🌪️', cam: [-2.5, 9, 10], look: [-2.5, 0.5, -1.4], dur: 24,
          text: 'Someone adds a <b>backup cable</b> between floor 1 and floor 2. Now there’s a <b>circle</b>: switch 1 → switch 2 → core → switch 1… Broadcasts go round and round and <b>multiply</b> 🌪️ until the network freezes. <b>Spanning Tree</b> fixes it by <b>blocking</b> one port ⛔ — and unblocks it if the main link breaks.',
          async run(s, W) {
            only(s, W, ['loopC']);
            const tri = [sw(0), sw(1), core, sw(0)];
            const b = s.add(K.board(['frames in the loop: 1'], { title: '🌪️ storm meter', color: C.red, w: 2.6 }));
            b.position.set(-5.6, 3.4, -2.0);
            await s.loop(async () => {
              b.userData.set(['frames in the loop: 1']);
              let n = 1;
              for (let r = 0; r < 4 && s.alive; r++) {
                for (let i = 0; i < n; i++) {
                  (async () => { const p = s.packet({ color: C.red, size: 0.2 }); await s.sleep(i * 0.08); await s.hop(p, r % 2 ? tri.slice().reverse() : tri, { speed: 6 }); s.remove(p); })();
                }
                await s.sleep(1.6); n *= 3;
                b.userData.set([{ t: `frames in the loop: ${n} 🔥`, c: C.red, b: 1 }, n > 20 ? '💀 network frozen!' : '…multiplying…']);
                s.log(`🌪️ ${n} copies and growing…`, '#ff9fb8');
              }
              if (!s.alive) return;
              await s.sleep(1);
              const x = s.label('⛔ STP: port blocked', [-2.5, 1.5, 0.6], { size: 0.36, color: C.orange });
              const u0 = s.undo.length; s.color(W.loopC, C.grey); const g = s.undo.splice(u0);
              b.userData.set([{ t: '✅ spanning tree: loop broken', c: C.mint, b: 1 }, 'backup cable on standby']);
              s.log('⛔ spanning tree blocked the backup port — storm over', '#2fd6a0');
              await s.sleep(3); if (!s.alive) { g.forEach(f => f()); return; }
              const u1 = s.undo.length; s.color(W.up[0], C.red); const g2 = s.undo.splice(u1);
              s.log('✂️ main uplink of floor 1 breaks!', '#ff9fb8');
              await s.sleep(1);
              g.forEach(f => f()); x.userData.set('🔓 STP: backup unblocked', { color: C.mint });
              for (let i = 0; i < 3 && s.alive; i++) { const p = s.packet({ color: C.pink, size: 0.22 }); await s.hop(p, [dv('s1'), sw(0), sw(1), core], { speed: 5 }); s.remove(p); }
              s.log('🔁 traffic now flows floor 1 → floor 2 → core', '#2fd6a0');
              g2.forEach(f => f()); s.remove(x);
              await s.sleep(1.5);
            }, 0.3);
          }
        },
        {
          chip: '🛣️ LACP', title: 'Two cables, one fat pipe 🛣️', cam: [2.5, 8.5, 9.5], look: [2.5, 0.5, -1.6], dur: 16,
          text: 'Floor 3 is busy, so it gets <b>two cables</b> to the core, <b>bundled</b> into one logical link (link aggregation, LACP). Traffic spreads over both — <b>double the speed</b> 🛣️. If one cable is cut ✂️, everything keeps flowing over the other.',
          async run(s, W) {
            only(s, W, ['lag2']);
            const b = s.add(K.board(['2 × 10 Gbps = 20 Gbps 🛣️'], { title: '🔗 link bundle', color: C.mint, w: 2.8 }));
            b.position.set(4.8, 3.2, -2.6);
            let cut = false, k = 0;
            s.loop(async () => {
              const d = ['e2', 'g1', 's3'][k % 3], second = k++ % 2 === 1 && !cut;
              const p = s.packet({ color: VL[DEV[d][2]][1], size: 0.22 });
              const mid = second ? [2.4, 0.9, -1.4] : [2.6, 0.5, -1.7];
              await s.hop(p, [dv(d), sw(2), second ? [A[2][0] - 0.3, 0.5, A[2][2]] : sw(2), mid, core], { speed: 6 }); s.remove(p);
            }, 0.15);
            await s.sleep(6); if (!s.alive) return;
            cut = true; s.show(W.lag2, false);
            s.label('✂️ one cable cut', [2.8, 1.4, -1.2], { size: 0.34, color: C.red });
            b.userData.set([{ t: '✂️ 1 link down → 10 Gbps, still working ✅', c: C.orange, b: 1 }]);
            s.log('✂️ a cable was cut — the bundle keeps going on the other one', '#ffd84f');
          }
        },
        {
          chip: '⚡ PoE', title: 'Power over Ethernet ⚡', cam: [-1.5, 8, 9.5], look: [-1.2, 0.8, 1.4], dur: 14,
          text: 'Wi-Fi access points, desk phones and cameras often have <b>no power plug</b>. The switch sends <b>electricity down the same network cable</b> ⚡ — Power over Ethernet. One cable for data and power, and IT can reboot a camera from their desk.',
          async run(s, W) {
            const wv = s.add(K.waves({ color: C.sky, max: 1.8 })); wv.position.set(DEV.ap[0][0], 1.1, DEV.ap[0][2]); wv.visible = false;
            const b = s.add(K.board(['📡 Wi-Fi AP: 25 W', '📹 camera: 13 W', 'switch budget: 370 W'], { title: '⚡ PoE power', color: C.yellow, w: 2.6 }));
            b.position.set(-1.2, 3.4, -0.6);
            await s.loop(async () => {
              wv.visible = false;
              await Promise.all([['ap', 0], ['cam', 1]].map(async ([d, i]) => {
                for (let j = 0; j < 3 && s.alive; j++) { const p = s.packet({ color: C.yellow, label: '⚡', size: 0.18 }); await s.hop(p, [sw(i), dv(d)], { speed: 4 }); s.remove(p); }
              }));
              if (!s.alive) return;
              wv.visible = true; s.log('⚡ powered up: the AP starts beaming Wi-Fi, the camera wakes', '#2fd6a0');
              await s.sleep(3);
            }, 0.3);
          }
        },
        {
          chip: '🪪 802.1X', title: 'Show your badge at the port 🪪', cam: [0.5, 9, 11], look: [0.5, 0.6, 0], dur: 20,
          text: 'A new laptop plugs into the wall. Before it gets anywhere, the switch asks: “<b>who are you?</b>” 🪪 (802.1X). The answer goes to the <b>RADIUS</b> server, which says “that’s an engineer → put it in <b>VLAN 20</b>” 💙. An unknown gadget gets the <b>guest/quarantine</b> VLAN instead.',
          async run(s, W) {
            only(s, W, ['nb']);
            const cab = s.cable(up(DEV.nb[0], 0.1), [A[1][0] - 0.3, 0.12, A[1][2] + 0.25], { arc: 0.05, color: C.grey, r: 0.025 });
            void cab;
            let k = 0;
            await s.loop(async () => {
              const known = k++ % 2 === 0;
              const q = s.packet({ color: C.orange, label: '🪪 who are you?', size: 0.22 });
              await s.hop(q, [sw(1), dv('nb')], { speed: 4 });
              K.relabel(q, known ? '🔐 certificate: Sam (eng)' : '🤷 no certificate', { color: known ? C.blue : C.grey });
              await s.hop(q, [dv('nb'), sw(1), core, up(RAD, 1.4)], { speed: 5 });
              K.relabel(q, known ? '✅ Sam → VLAN 20' : '🚧 unknown → VLAN 99', { color: known ? C.mint : C.yellow });
              await s.hop(q, [up(RAD, 1.4), core, sw(1)], { speed: 5 }); s.remove(q);
              if (!s.alive) return;
              const r = s.add(K.ring(0.75, known ? C.blue : C.yellow, { w: 0.14 })); r.position.set(DEV.nb[0][0], 0.06, DEV.nb[0][2]);
              s.log(known ? '💙 port opened in VLAN 20 (Engineering)' : '💛 unknown device → guest/quarantine VLAN', known ? '#2fd6a0' : '#ffd84f');
              await s.sleep(2.5); s.remove(r);
            }, 0.5);
          }
        },
        {
          chip: '🏬 SD-WAN', title: 'Linking offices: SD-WAN 🏬', cam: [0.2, 10, 10.5], look: [0.2, 1, -3.8], dur: 18,
          text: 'The company has a <b>branch office</b> 🏬. It’s connected two ways: a private <b>MPLS line</b> 🟣 (reliable, pricey) and normal <b>Internet broadband</b> 🟠 (cheap, encrypted with a VPN). An <b>SD-WAN</b> box picks the best path for each app — video calls on the steady line, backups on the cheap one — and switches instantly if a line fails.',
          async run(s, W) {
            only(s, W, ['wan']);
            let down = false, k = 0;
            const send = async (cable, label, col, rev) => { const p = s.packet({ color: col, label, size: 0.22 }); await s.along(p, cable, 2.2, { reverse: rev, lift: 0.2 }); s.remove(p); };
            s.loop(async () => {
              const call = k++ % 2 === 0;
              if (call) await send(down ? W.bb : W.mpls, '🎥 call', C.pink, k % 4 === 1);
              else await send(W.bb, '💾 backup 🔒', C.orange, false);
            }, 0.3);
            await s.sleep(7); if (!s.alive) return;
            down = true;
            s.color(W.mpls, C.grey);
            s.label('✂️ MPLS line down', [1.5, 1.6, -5.7], { size: 0.34, color: C.red });
            s.log('✂️ private line failed → SD-WAN moves calls to broadband (encrypted) in under a second', '#ffd84f');
          }
        }
      ]
    },

    quiz: [
      { q: 'What does a VLAN do?', o: ['Makes cables longer', 'Splits one physical network into separate logical networks', 'Encrypts Wi-Fi', 'Speeds up the Internet'], a: 1, why: 'Teams share cables but live in separate networks.' },
      { q: 'A Sales PC wants to print on a printer in another VLAN. What must it pass through?', o: ['A hub', 'A router / layer-3 switch', 'Bluetooth', 'Nothing'], a: 1, why: 'Different VLANs = different networks, so traffic must be routed.' },
      { q: 'What does spanning tree prevent?', o: ['Viruses', 'Loops that cause broadcast storms', 'Slow Wi-Fi', 'Power cuts'], a: 1, why: 'It blocks redundant ports until they’re needed.' },
      { q: 'Power over Ethernet means…', o: ['Ethernet cables also carry electricity to devices', 'Faster Ethernet', 'Solar-powered switches', 'Wi-Fi without power'], a: 0, why: 'APs, phones and cameras run from the switch port.' },
      { q: 'With 802.1X, an unknown device plugging into the wall…', o: ['Gets full access', 'Is put in a guest/quarantine VLAN or blocked', 'Is deleted', 'Turns off the building'], a: 1, why: 'Only authenticated devices get the right network.' }
    ]
  });
})();
