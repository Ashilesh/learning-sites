(function () {
  'use strict';
  const NET = window.NET, K = NET.K, C = K.C || {};
  const T = window.THREE;

  const P = {
    cloud: [-9, 2.4, 0], r1: [-6, 0, 0], r2: [-2.5, 0, -2.6], r3: [-2.5, 0, 2.2], sw: [1.2, 0, -0.2],
    s1: [4.2, 0, -2.4], s2: [4.2, 0, 1.8], db: [7.2, 0, -0.2], mon: [1.0, 0, 4.4], eng: [7.6, 0, 4.4], pa: [-8.6, 0, -4.2], pb: [-8.6, 0, 4.2]
  };
  const NAMES = { r1: 'edge router', r2: 'router 2', r3: 'router 3', sw: 'switch', s1: 'server 1', s2: 'server 2', db: 'database' };
  const up = (k, y = 1.1) => { const p = Array.isArray(k) ? k : P[k]; return [p[0], y, p[2]]; };
  const SPARK = '▁▂▃▄▅▆▇█';
  const spark = a => a.map(v => SPARK[Math.max(0, Math.min(7, Math.floor(v / 12.5)))]).join('');
  const mpath = k => [up('mon', 1.3), up(k, 1.3)];

  NET.chapter({
    id: 'monitoring', title: 'Keeping Networks Healthy', short: 'Monitoring', emoji: '📊', color: 'pink', level: 'Wizard', mins: 13,
    blurb: 'How engineers know something is broken before you do: health checks, metrics, logs, alerts, flow records, pretend-user probes, incidents and error budgets.',
    eli5: 'A network is like a <b>body</b> 🫀. Doctors check your <b>pulse</b> (is it alive?), your <b>temperature</b> (numbers over time), and listen to how you <b>feel</b> (logs). If something goes wrong, an <b>alarm</b> 🚨 calls the doctor on duty. Monitoring is the network’s check-up — every few seconds, all day and night.',

    body: H => `
      ${H.scene('A network with a doctor on duty', 'The 📊 monitoring server watches everything. Follow the pings, numbers, diaries, alarms — and one real incident.')}

      ${H.section('🩺', 'A check-up that never stops', '', H.story('Numbers, diaries and alarms', 'dash', '0 0 560 280', `
        <p>A <b>monitoring server</b> 📊 is like a doctor that never sleeps. Every few seconds it collects <b>numbers</b> (metrics 📈) and <b>diaries</b> (logs 📜) from every router, switch and server.</p>
        <p>When a line crosses a <b>red danger line</b> and stays there, it rings an <b>alarm</b> 🚨 — and a person on call gets a message.</p>
        <p>Good teams fix the problem fast, then write down <b>what they learned</b> 📝 so it doesn’t happen again.</p>`))}

      ${H.section('🚦', 'The four golden signals', 'If you can only watch four things, watch these.', H.cards([
        ['⏱️', 'Latency', 'How long things take. Watch the slow ones (the 99th percentile), not just the average.', 'sky'],
        ['🚗', 'Traffic', 'How much is happening: requests per second, bits per second.', 'blue'],
        ['💥', 'Errors', 'How often things fail: timeouts, 5xx replies, dropped packets.', 'red'],
        ['🛢️', 'Saturation', 'How full things are: CPU, memory, link usage, queues.', 'orange']
      ]))}

      ${H.section('🔧', 'What engineers collect', '', H.table(['Signal', 'What it tells you', 'Typical tools'], [
        ['🏓 Up/down checks', 'is it alive and answering?', 'ping (ICMP), TCP/HTTP checks'],
        ['📈 Metrics', 'numbers over time: CPU, bandwidth, errors', 'SNMP, streaming telemetry, Prometheus'],
        ['📜 Logs', 'what happened, in words, with timestamps', 'syslog, log collectors'],
        ['🔍 Flow records', 'who talked to whom, how much', 'NetFlow, sFlow, IPFIX'],
        ['🤖 Synthetic probes', 'what a real user would experience', 'scripted checks from many cities'],
        ['🧵 Traces', 'one request’s journey through many services', 'OpenTelemetry, distributed tracing'],
        ['🦈 Packet capture', 'the exact bytes (for tough mysteries)', 'tcpdump, Wireshark']
      ], 'pink'))}

      ${H.section('🎯', 'SLOs and error budgets', 'A <b>Service Level Objective</b> is a promise like “99.9% of requests succeed”. The 0.1% left over is your <b>error budget</b> — room for mistakes, upgrades and experiments.', H.widget('🎯 Error budget calculator', `
        <label>Your promise (SLO): <b id="sloV">99.9%</b></label>
        <input type="range" id="slo" min="0" max="5" value="2" aria-label="SLO">
        <label>Downtime already used this month: <b id="usedV">10 min</b></label>
        <input type="range" id="used" min="0" max="240" step="5" value="10" aria-label="used minutes">
        <div class="kv" id="sloOut"></div>`, 'try it'))}

      ${H.tips('Monitoring best practices', [
        '<b>Alert on symptoms users feel</b> (site slow, errors up), not on every twitch of a CPU graph.',
        'Every alert must be <b>actionable</b> and link to a <b>runbook</b> (step-by-step fix guide). Noisy alerts get ignored.',
        'Monitor from the <b>outside</b> too — if your monitoring lives in the broken building, it can’t tell you.',
        'Keep clocks in sync with <b>NTP</b>, or logs from different devices won’t line up.',
        'Watch <b>percentiles</b> (p95, p99), not averages.',
        'After every incident, write a <b>blameless postmortem</b>: what happened, why, and what we’ll change.'
      ])}

      ${H.nerd('monitoring internals', `
        <ul>
          <li><b>SNMP</b> polls devices for numbered values (OIDs) every minute or so. <b>Streaming telemetry</b> (gNMI) pushes updates every few seconds instead.</li>
          <li><b>Prometheus</b> “scrapes” metrics over HTTP and stores them as time series; you query with PromQL and alert with Alertmanager.</li>
          <li><b>RED</b> method for services: Rate, Errors, Duration. <b>USE</b> method for resources: Utilisation, Saturation, Errors.</li>
          <li>Flow records sample traffic (e.g. 1 in 1,000 packets) so routers can summarise terabits without slowing down.</li>
          <li>Too many label combinations (“high cardinality”) can explode a metrics database — label by service, not by user ID!</li>
        </ul>`)}

      ${H.fact('Averages can lie! If 99 requests take 10 ms and one takes 10 seconds, the average is about 110 ms — looks fine — but one in every 100 users waited <b>10 seconds</b>. That’s why engineers watch the <b>p99</b>. 🐢')}
    `,

    sketches: {
      dash(d) {
        d.rect(20, 20, 520, 240, { fill: 'white', style: 'solid', rough: 0.8 });
        d.text(280, 42, '📊 link usage today', { size: 18, bold: true });
        d.line(50, 230, 520, 230, { sw: 1.6 }); d.line(50, 60, 50, 230, { sw: 1.6 });
        d.line(50, 95, 520, 95, { stroke: 'red', dash: [8, 6], sw: 2 }); d.text(470, 82, '90% danger', { size: 13, color: 'red' });
        d.path('M50 200 L110 190 L170 196 L230 170 L290 150 L330 88 L370 76 L410 80 L450 160 L520 175', { stroke: 'blue', sw: 3.2 });
        d.emoji(370, 60, '🚨', 26);
        d.note(400, 186, 120, 34, '🔧 fixed!', { size: 15, fill: 'mint' });
        d.text(150, 250, 'morning', { size: 13, color: 'grey' }); d.text(380, 250, 'lunch backup 💾', { size: 13, color: 'grey' });
        d.mover('📈', 'M50 200 L110 190 L170 196 L230 170 L290 150 L330 88 L370 76 L410 80 L450 160 L520 175', 4, { size: 18 });
      }
    },

    init(root) {
      const $ = id => root.querySelector('#' + id);
      const SL = [99, 99.5, 99.9, 99.95, 99.99, 99.999];
      const fm = m => (m >= 60 ? `${Math.floor(m / 60)} h ${Math.round(m % 60)} min` : m >= 1 ? `${m.toFixed(m < 10 ? 1 : 0)} min` : `${Math.round(m * 60)} s`);
      const upd = () => {
        const slo = SL[+$('slo').value], used = +$('used').value;
        const budget = 30 * 24 * 60 * (1 - slo / 100);
        $('sloV').textContent = slo + '%'; $('usedV').textContent = used + ' min';
        const left = budget - used;
        $('sloOut').innerHTML = `
          <div><small>allowed downtime / month</small><b>${fm(budget)}</b></div>
          <div><small>budget left</small><b>${left >= 0 ? fm(left) + ' ✅' : 'over by ' + fm(-left) + ' 🔥'}</b></div>
          <div><small>what to do</small><b>${left >= budget * 0.5 ? '🚀 ship new features' : left >= 0 ? '🐢 be careful with changes' : '🧯 freeze changes, fix reliability'}</b></div>`;
      };
      $('slo').addEventListener('input', upd); $('used').addEventListener('input', upd); upd();
    },

    scene: {
      ground: [20, 12], cam: [0, 10, 12.5], look: [0, 0.6, 0.6], dur: 16,
      build(st) {
        const W = {};
        st.add(K.cloud({ at: P.cloud, s: 0.5, label: '🌐 Internet', labelY: 1.0 }));
        W.r1 = st.add(K.router({ at: P.r1, label: '🧭 edge router' }));
        W.r2 = st.add(K.router({ at: P.r2, color: C.purple, label: '🧭 router 2' }));
        W.r3 = st.add(K.router({ at: P.r3, color: C.purple, label: '🧭 router 3' }));
        W.sw = st.add(K.sw({ at: P.sw, label: '🔀 switch', labelY: 0.75 }));
        W.s1 = st.add(K.server({ at: P.s1, h: 1.5, stripe: C.sky, label: '🖥️ server 1' }));
        W.s2 = st.add(K.server({ at: P.s2, h: 1.5, stripe: C.sky, label: '🖥️ server 2' }));
        W.db = st.add(K.db({ at: P.db, label: '🗄️ database' }));
        W.mon = st.add(K.server({ at: P.mon, h: 1.3, color: C.pink, stripe: C.white, label: '📊 monitoring' }));
        W.eng = st.add(K.buddy({ at: P.eng, color: C.orange, hat: 'cap', hatColor: C.red, label: '🧑‍🚒 on-call engineer', s: 0.85 }));
        W.pa = st.add(K.server({ at: P.pa, h: 0.9, color: C.teal, label: '🤖 probe: London' })); W.pa.visible = false;
        W.pb = st.add(K.server({ at: P.pb, h: 0.9, color: C.teal, label: '🤖 probe: Tokyo' })); W.pb.visible = false;
        W.links = {};
        [['cloud', 'r1'], ['r1', 'r2'], ['r1', 'r3'], ['r2', 'sw'], ['r3', 'sw'], ['sw', 's1'], ['sw', 's2'], ['s1', 'db'], ['s2', 'db']].forEach(([a, b]) => {
          W.links[a + b] = st.add(K.cable(a === 'cloud' ? [P.cloud[0] + 0.5, 2.0, 0] : up(a, 0.25), up(b, 0.25), { arc: a === 'cloud' ? 0.2 : 0.15, color: C.dark, r: 0.05 }));
        });
        return W;
      },
      steps: [
        {
          chip: '🏓 Alive?', title: 'Is everyone alive? 🏓', dur: 15,
          text: 'Every few seconds, the <b>monitoring server</b> 📊 knocks on every device: “are you there?” 🏓 (a ping or a quick HTTP check). A reply ✅ means alive. No reply three times in a row ❌ means trouble. It’s the network’s <b>pulse</b>.',
          async run(s, W) {
            const b = s.add(K.board(['…'], { title: '🏓 health', color: C.pink, w: 2.6 }));
            b.position.set(-4.6, 0.9, 5.6);
            const ks = Object.keys(NAMES); const ok = {};
            const draw = () => b.userData.set(ks.map(k => `${ok[k] ? '✅' : '⏳'} ${NAMES[k]}`));
            draw();
            let i = 0;
            await s.loop(async () => {
              const k = ks[i++ % ks.length];
              const p = s.packet({ color: C.pink, label: '🏓', size: 0.2 });
              await s.hop(p, mpath(k), { speed: 9 });
              K.relabel(p, '✅', { color: C.mint });
              await s.hop(p, mpath(k).reverse(), { speed: 9 }); s.remove(p);
              ok[k] = true; draw();
            }, 0.05);
          }
        },
        {
          chip: '📈 Metrics', title: 'Metrics: numbers over time 📈', dur: 16,
          text: 'Devices send <b>numbers</b> every few seconds: CPU %, how full each link is, errors… The monitoring server stores them as <b>time series</b> and draws them on a <b>dashboard</b> 📈. Spikes and trends jump out at a glance.',
          async run(s) {
            const series = { 'cpu s1  ': [], 'link r2→sw': [], 'errors  ': [], 'req/s   ': [] };
            const b = s.add(K.board(['…'], { title: '📈 dashboard', color: C.pink, w: 3.6 }));
            b.position.set(-4.6, 0.9, 5.6);
            let t = 0;
            const tick = () => {
              t++;
              const v = { 'cpu s1  ': 30 + 20 * Math.sin(t / 3) + Math.random() * 10, 'link r2→sw': 40 + t * 2 % 50, 'errors  ': Math.random() < 0.15 ? 60 : 3, 'req/s   ': 50 + 30 * Math.sin(t / 5) };
              Object.keys(series).forEach(k => { series[k].push(v[k]); if (series[k].length > 16) series[k].shift(); });
              b.userData.set(Object.keys(series).map(k => `${k} ${spark(series[k])} ${Math.round(v[k])}`));
            };
            for (let i = 0; i < 8; i++) tick();
            const src = ['s1', 'r2', 'sw', 's2', 'r1'];
            let i = 0;
            await s.loop(async () => {
              const k = src[i++ % src.length];
              const p = s.packet({ color: C.sky, label: ['cpu 31%', 'link 62%', 'err 0', 'req 80/s', 'temp 41°C'][i % 5], size: 0.2 });
              await s.hop(p, mpath(k).reverse(), { speed: 6 }); s.remove(p); tick();
            }, 0.15);
          }
        },
        {
          chip: '📜 Logs', title: 'Logs: every device keeps a diary 📜', dur: 16,
          text: 'Devices also write <b>log lines</b> — short diary entries with a <b>timestamp</b>: “port 7 went down”, “user logged in”, “disk 90% full”. They’re shipped to one place (via <b>syslog</b>), so engineers can search them all together. Clocks must agree (<b>NTP</b>), or the story gets jumbled!',
          async run(s) {
            const LOGS = [['r2', '10:02:11 r2  interface ge-0/1 UP', C.mint], ['s1', '10:02:12 s1  GET /home 200 12ms', C.ink], ['sw', '10:02:14 sw  port 7 DOWN', C.orange], ['r1', '10:02:15 r1  BGP neighbor 203.0.113.1 UP', C.mint], ['s2', '10:02:17 s2  disk 91% full ⚠️', C.red], ['db', '10:02:18 db  slow query 2.3 s', C.orange]];
            const b = s.add(K.board(['…'], { title: '📜 log search', color: C.pink, w: 4.2 }));
            b.position.set(-4.6, 0.9, 5.6);
            const lines = []; let i = 0;
            await s.loop(async () => {
              const [k, t, c] = LOGS[i++ % LOGS.length];
              const p = s.packet({ color: C.yellow, label: '📜', size: 0.2 });
              await s.hop(p, mpath(k).reverse(), { speed: 6 }); s.remove(p);
              lines.push({ t, c: K.dark && c === C.ink ? C.white : c }); if (lines.length > 5) lines.shift();
              b.userData.set(lines);
            }, 0.25);
          }
        },
        {
          chip: '🚨 Alerts', title: 'Alerts: wake someone — only when it matters 🚨', dur: 18,
          text: 'The link between router 2 and the switch keeps getting <b>fuller</b>. One spike is fine… but when it stays above <b>90% for 5 minutes</b> and users get slow, an <b>alert</b> 🚨 fires and pages the <b>on-call engineer</b> 🧑‍🚒. Good alerts are rare, clear and come with a fix-it guide.',
          async run(s, W) {
            const b = s.add(K.board(['…'], { title: '🚨 alert rule: link > 90% for 5 min', color: C.red, w: 3.8 }));
            b.position.set(-4.6, 0.9, 5.6);
            await s.loop(async () => {
              const hist = [];
              for (let m = 0; m <= 9 && s.alive; m++) {
                const v = Math.min(99, 55 + m * 5);
                hist.push(v);
                b.userData.set([`link r2→sw ${spark(hist)} ${v}%`, m >= 4 ? `above 90% for ${Math.max(0, m - 7)} of 5 min…` : 'OK 🙂']);
                for (let j = 0; j < 1 + Math.floor(m / 2); j++) { (async () => { const p = s.packet({ color: v > 85 ? C.red : C.sky, size: 0.18 }); await s.send(null, [[W.links.r2sw, false]], { obj: p, speed: 5, lift: 0.15 }); })(); }
                await s.sleep(0.8);
              }
              if (!s.alive) return;
              b.userData.set([{ t: '🚨 FIRING: link r2→sw 97% for 5 min', c: C.red, b: 1 }, '📟 paging on-call…']);
              const p = s.packet({ color: C.red, label: '📟 ALERT: link full!', size: 0.26 });
              await s.hop(p, [up('mon', 1.4), up('eng', 1.5)], { speed: 4 }); s.remove(p);
              if (!s.alive) return;
              s.pulse(W.eng, 0.15, 12); s.log('📟 the on-call engineer’s phone buzzes', '#ff9fb8');
              await s.sleep(2.5);
              s.log('🧑‍🚒 runbook: “move traffic to router 3” → fixed ✅', '#2fd6a0');
              await s.sleep(2);
            }, 0.5);
          }
        },
        {
          chip: '🔍 Flows', title: 'Flow records: who is talking to whom? 🔍', dur: 17,
          text: 'Why is the link so full? The edge router keeps <b>flow records</b> 🔍 — summaries like “server 2 → backup.example, 40 GB, port 443”. Sorting them shows the <b>top talkers</b>: a giant <b>backup job</b> 💾 is running at lunchtime! Fix: run it at night. 🌙',
          async run(s, W) {
            const b = s.add(K.board(['…'], { title: '🔍 top talkers (last 5 min)', color: C.purple, w: 3.6 }));
            b.position.set(-4.6, 0.9, 5.6);
            let big = 0, small = 0;
            const draw = () => b.userData.set([{ t: `💾 server 2 → backup.example  ${big} GB`, c: C.red, b: big > 10 }, `🌐 users → server 1        ${small} GB`, `📧 server 1 → mail          1 GB`]);
            draw();
            s.loop(async () => { const p = s.packet({ color: C.purple, size: 0.24, label: '💾' }); await s.hop(p, [up('s2', 1.0), up('sw', 0.9), up('r2', 0.9), up('r1', 0.9), [P.cloud[0] + 0.5, 2.0, 0]], { speed: 6 }); s.remove(p); big += 3; draw(); }, 0.1);
            s.loop(async () => { const p = s.packet({ color: C.sky, size: 0.18 }); await s.hop(p, [[P.cloud[0] + 0.5, 2.0, 0], up('r1', 0.9), up('r3', 0.9), up('sw', 0.9), up('s1', 1.0)], { speed: 6 }); s.remove(p); small += 1; draw(); }, 0.6);
            await s.loop(async () => {
              const f = s.packet({ color: C.yellow, label: '🔍 flow summary', size: 0.2 });
              await s.hop(f, [up('r1', 1.3), up('mon', 1.3)], { speed: 5 }); s.remove(f);
            }, 1.2);
          }
        },
        {
          chip: '🤖 Probes', title: 'Synthetic checks: pretend users 🤖', cam: [-2, 9.5, 12.5], look: [-2, 0.6, 0], dur: 16,
          text: 'Little robot <b>probes</b> 🤖 in different cities pretend to be users: every minute they load the website and time it. London says <b>120 ms ✅</b>, but Tokyo says <b>2.1 s ❌</b> — something is wrong <b>for Tokyo users only</b>, even though every device inside looks healthy.',
          async run(s, W) {
            s.show(W.pa, true); s.show(W.pb, true);
            const b = s.add(K.board(['…'], { title: '🤖 website from outside', color: C.teal, w: 3.0 }));
            b.position.set(-6.0, 3.9, -2.4);
            const res = { London: '…', Tokyo: '…' };
            const draw = () => b.userData.set([`🇬🇧 London: ${res.London}`, `🇯🇵 Tokyo: ${res.Tokyo}`]);
            draw();
            await s.loop(async () => {
              await Promise.all([['pa', 'London', 6, '120 ms ✅'], ['pb', 'Tokyo', 1.6, '2.1 s ❌']].map(async ([k, n, sp, r]) => {
                const p = s.packet({ color: C.teal, label: `🤖 ${n}`, size: 0.22 });
                await s.hop(p, [up(k, 1.1), [P.cloud[0] + 0.5, 2.0, 0], up('r1', 0.9), up('r2', 0.9), up('sw', 0.9), up('s1', 1.0)], { speed: sp });
                await s.hop(p, [up('s1', 1.0), up('sw', 0.9), up('r2', 0.9), up('r1', 0.9), [P.cloud[0] + 0.5, 2.0, 0], up(k, 1.1)], { speed: sp * 1.5 });
                s.remove(p); res[n] = r; draw();
              }));
              if (!s.alive) return;
              s.log('❌ Tokyo slow → check the CDN / route for Asia', '#ffd84f');
              await s.sleep(1.2);
            }, 0.4);
          }
        },
        {
          chip: '🧯 Incident', title: 'Incident! Find it, fix it, learn from it 🧯', dur: 26,
          text: 'A cable between router 3 and the switch fails ✂️. Health checks go red, an <b>alert</b> pages the engineer, a quick <b>traceroute</b> shows where packets die, and traffic is <b>moved</b> to router 2. Afterwards the team writes a <b>blameless postmortem</b> 📝: what happened, and how to stop it happening again.',
          async run(s, W) {
            const b = s.add(K.board(['…'], { title: '📝 incident timeline', color: C.orange, w: 3.8 }));
            b.position.set(-4.6, 0.9, 5.6);
            let viaR3 = true, broken = false;
            s.loop(async () => {
              const p = s.packet({ color: C.sky, size: 0.2 }); const r = viaR3 ? 'r3' : 'r2';
              if (r === 'r3' && broken) { await s.hop(p, [[P.cloud[0] + 0.5, 2.0, 0], up('r1', 0.9), up('r3', 0.9), [-0.6, 0.9, 1.0]], { speed: 6 }); await s.drop(p); }
              else await s.hop(p, [[P.cloud[0] + 0.5, 2.0, 0], up('r1', 0.9), up(r, 0.9), up('sw', 0.9), up('s2', 1.0)], { speed: 6 });
              s.remove(p);
            }, 0.25);
            await s.loop(async () => {
              const tl = [];
              const add = (t, c) => { tl.push(c ? { t, c, b: 1 } : t); b.userData.set(tl); };
              viaR3 = true; broken = false;
              add('10:00 all green ✅');
              await s.sleep(2); if (!s.alive) return;
              broken = true;
              const u = s.undo.length; s.color(W.links.r3sw, C.red); const red = s.undo.splice(u);
              const x = s.label('✂️ cable failed', [-0.6, 1.2, 1.2], { size: 0.36, color: C.red });
              add('10:02 ✂️ router3–switch down', C.red);
              await s.sleep(1.5); if (!s.alive) { red.forEach(f => f()); return; }
              add('10:02 🚨 alert: 30% packet loss', C.red);
              const p = s.packet({ color: C.red, label: '📟 ALERT', size: 0.24 });
              await s.hop(p, [up('mon', 1.4), up('eng', 1.5)], { speed: 5 }); s.remove(p);
              add('10:04 🧑‍🚒 traceroute: dies at r3');
              await s.sleep(1.8); if (!s.alive) { red.forEach(f => f()); return; }
              viaR3 = false;
              add('10:06 🔁 moved to router 2 → OK', C.mint);
              s.log('🔁 rerouted — users happy again', '#2fd6a0');
              await s.sleep(2.5);
              red.forEach(f => f()); s.remove(x); broken = false;
              add('10:40 🔧 cable replaced');
              add('📝 lesson: auto-reroute next time', C.purple);
              await s.sleep(3.5); viaR3 = true;
            }, 0.5);
          }
        }
      ]
    },

    quiz: [
      { q: 'Which is one of the four golden signals?', o: ['Colour', 'Latency', 'Price', 'Weight'], a: 1, why: 'Latency, traffic, errors and saturation.' },
      { q: 'What’s the problem with alerting on every small spike?', o: ['Nothing', 'Too many alerts → people start ignoring them', 'It’s illegal', 'It breaks the network'], a: 1, why: 'Alert fatigue hides the alerts that matter.' },
      { q: 'Flow records (NetFlow/sFlow) tell you…', o: ['Who talked to whom, and how much', 'The weather', 'Passwords', 'Screen brightness'], a: 0, why: 'Great for finding top talkers.' },
      { q: 'Why run probes from other cities?', o: ['For fun', 'To see what real users experience from outside', 'To slow the site', 'To save money'], a: 1, why: 'Inside-only monitoring misses problems on the way in.' },
      { q: 'With a 99.9% monthly SLO, roughly how much downtime is allowed?', o: ['43 minutes', '3 days', '1 second', '10 hours'], a: 0, why: '0.1% of 30 days ≈ 43 minutes.' }
    ]
  });
})();
