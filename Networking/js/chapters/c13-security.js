(function () {
  'use strict';
  const NET = window.NET, K = NET.K, C = K.C || {};
  const T = window.THREE;

  const ME = [-7.2, 0.95, 0.6], CLOUD = [0, 1.45, 0], FWF = [3.5, 1.05, 0], BANK = [7.2, 1.0, 0], EVE = [-3.3, 1.2, 2.7];

  // toggle the big groups so each step shows just its actors
  function only(s, W, list) {
    ['base', 'fake', 'ca', 'bots', 'shield', 'vpn', 'zt', 'rules'].forEach(k => W[k] && s.show(W[k], list.includes(k)));
  }
  const clear = s => s.temps.filter(o => o.userData.body).forEach(o => s.remove(o));

  const COMMON = ['123456', 'password', 'qwerty', 'iloveyou', 'admin', 'welcome', 'letmein', 'monkey', 'dragon', 'football', 'abc123', '111111', 'sunshine', 'princess'];
  function crackTime(pw) {
    if (!pw) return null;
    let set = 0;
    if (/[a-z]/.test(pw)) set += 26;
    if (/[A-Z]/.test(pw)) set += 26;
    if (/[0-9]/.test(pw)) set += 10;
    if (/[^a-zA-Z0-9]/.test(pw)) set += 33;
    let bits = pw.length * Math.log2(Math.max(set, 2));
    const low = pw.toLowerCase();
    if (COMMON.some(w => low.includes(w))) bits = Math.min(bits, 12);
    if (/^(.)\1+$/.test(pw)) bits = Math.min(bits, 8);
    const secs = Math.pow(2, bits) / 1e10 / 2; // 10 billion guesses per second, on average half the space
    return { bits, secs };
  }
  function human(sec) {
    if (sec < 1) return 'instantly ⚡';
    const u = [['second', 60], ['minute', 60], ['hour', 24], ['day', 365], ['year', 1000], ['thousand years', 1000], ['million years', 1000], ['billion years', Infinity]];
    let v = sec;
    for (const [n, k] of u) { if (v < k) return `${Math.round(v)} ${n}${Math.round(v) === 1 || n.includes(' ') ? '' : 's'}`; v /= k; }
    return 'longer than the universe has existed 🌌';
  }

  NET.chapter({
    id: 'security', title: 'Network Security', short: 'Security', emoji: '🛡️', color: 'purple', level: 'Wizard', mins: 16,
    blurb: 'Snoopers, fake websites, floods of bots and how we fight back: encryption, certificates, firewalls, VPNs, DDoS shields and zero trust.',
    eli5: 'Sending data on the Internet is like passing notes in a classroom 📝 — lots of hands touch them on the way! <b>Security</b> is how we make sure nobody can <b>read</b> 👀, <b>change</b> ✏️ or <b>block</b> 🚧 our notes, and that we pass them to the <b>right person</b>.',

    body: H => `
      ${H.scene('Spies, walls and secret tunnels', 'Meet Eve the snoop 🕵️. Follow each step to see an attack — and the trick that beats it.')}

      ${H.section('🔺', 'The three things we protect', 'Security people call this the CIA triad (nothing to do with spies!).', H.sketch('cia', '0 0 600 300', 'Every security tool protects at least one corner of the triangle.'))}

      ${H.section('😈', 'Meet the bad guys', 'Know your enemy!', H.cards([
        ['🎣', 'Phishing', 'A fake email or website tricks you into typing your password. The #1 way people get hacked.', 'pink'],
        ['🕵️', 'Snooping (sniffing)', 'Someone on the same Wi-Fi reads your unencrypted traffic.', 'purple'],
        ['🧑‍💻', 'Man-in-the-middle', 'An attacker secretly sits between you and the server, reading or changing messages.', 'orange'],
        ['🌊', 'DDoS', 'Thousands of hacked devices flood a server until real people can’t get in.', 'blue'],
        ['🦠', 'Malware & ransomware', 'Bad programs that steal data — or lock your files and demand money.', 'red'],
        ['🔑', 'Weak passwords', '<code>123456</code> is cracked in less than a second. Reused passwords leak everywhere at once.', 'yellow'],
        ['🧩', 'Unpatched software', 'Old bugs are open doors. Attackers scan the whole Internet for them every day.', 'teal'],
        ['🎭', 'Spoofing', 'Faking an IP, a MAC (ARP spoofing) or a DNS answer to pretend to be someone else.', 'mint']
      ]))}

      ${H.section('🔐', 'Two kinds of secret keys', '', H.sketch('keys', '0 0 640 260', 'HTTPS uses BOTH: the padlock trick to agree on a shared key, then the fast shared key for everything else.') + H.vs('', { t: '🔑 Symmetric (shared key)', d: 'One key locks AND unlocks. Super fast (AES). Problem: how do you give your friend the key without Eve copying it?', c: 'mint', pick: 'encrypting lots of data' }, { t: '🔓 Asymmetric (public + private)', d: 'Hand out open padlocks (public key) to anyone. Only YOUR private key opens them. Slower, but solves the key-sharing problem.', c: 'purple', pick: 'swapping keys and signing things' }))}

      ${H.section('🏰', 'Defence in depth', 'Never trust just one wall.', H.sketch('castle', '0 0 600 320', 'If one layer fails, the next one still stands.'))}

      ${H.section('🧪', 'Play with secrets', '', `<div class="grid-2">
        ${H.widget('🔤 Caesar cipher', `
          <p>Julius Caesar shifted every letter by a secret number. Try it!</p>
          <input type="text" id="ccIn" value="MEET ME AT THE TREEHOUSE" maxlength="60" aria-label="message to encrypt">
          <label>Shift: <b id="ccN">3</b></label>
          <input type="range" id="ccShift" min="1" max="25" value="3" aria-label="shift">
          <p class="packet-card" id="ccOut" style="display:block;word-break:break-all"></p>
          <button class="btn sm" id="ccCrack" type="button">🔨 Crack it like a hacker</button>
          <div id="ccAll" class="kv"></div>`, 'try it')}
        ${H.widget('🔑 How strong is this password?', `
          <p>Type a <b>made-up</b> password (never a real one!). It’s checked only inside your browser.</p>
          <input type="text" id="pwIn" placeholder="e.g. purple-tiger-eats-42-tacos" autocomplete="off" spellcheck="false" aria-label="made-up password">
          <div class="meter" style="margin-top:10px"><i id="pwBar" style="width:0;background:var(--red)"></i></div>
          <p id="pwOut">⌨️ start typing…</p>
          <p style="font-size:16px">💡 Long <b>passphrases</b> of random words beat short <code>P@s5!</code> tricks. A password manager remembers them for you.</p>`, 'try it')}
      </div>`)}

      ${H.tips('Security best practices (for everyone)', [
        'Turn on <b>MFA</b> (a code or app approval as well as your password) everywhere you can.',
        'Use a <b>password manager</b>: a different long password for every site.',
        'Keep devices and apps <b>updated</b> — most attacks use bugs that were fixed long ago.',
        'Look for <b>🔒 HTTPS</b> and the <b>right address</b> before typing anything. When an email asks you to "log in now", go to the site yourself instead.',
        'Back up with the <b>3-2-1 rule</b>: 3 copies, 2 kinds of storage, 1 off-site. Ransomware can’t hold you hostage.'
      ])}
      ${H.tips('Best practices for people building networks', [
        '<b>Least privilege</b>: every user, app and server gets only the access it needs.',
        '<b>Segment</b> the network (VLANs, subnets, security groups) so one break-in can’t reach everything.',
        '<b>Default deny</b> firewalls: open only the ports you need; never expose databases or admin panels to the Internet.',
        'Encrypt <b>in transit</b> (TLS, even inside the data centre) and <b>at rest</b> (disks, backups).',
        'Log everything important, <b>monitor</b> and alert. You can’t stop what you can’t see.',
        'Keep secrets out of code; use a secrets manager and <b>rotate</b> keys.'
      ], true)}

      ${H.nerd('crypto words decoded', `
        <ul>
          <li><b>Hashing</b> (SHA-256): a one-way fingerprint. Same input → same hash; you can’t go backwards. Passwords are stored as slow, salted hashes (bcrypt, Argon2).</li>
          <li><b>Digital signature</b>: encrypt a hash with your private key; anyone can check it with your public key → proves <i>who</i> sent it and that it wasn’t changed (integrity).</li>
          <li><b>TLS 1.3 handshake</b>: ECDHE key exchange (both sides mix secrets to make a shared key Eve can’t compute) + the server signs it with its certificate key. <b>Forward secrecy</b>: stealing the server’s key later can’t decrypt old traffic.</li>
          <li><b>Certificate chain</b>: your browser trusts ~150 root CAs → they sign intermediates → those sign <code>bank.com</code>. Let’s Encrypt made certificates free and automatic.</li>
          <li><b>VPN types</b>: WireGuard, IPsec, OpenVPN. Site-to-site VPNs join whole offices; remote-access VPNs connect one laptop.</li>
          <li><b>WAF</b> (web application firewall) blocks attacks like SQL injection at HTTP level; <b>IDS/IPS</b> spot and stop suspicious traffic patterns.</li>
          <li><b>Zero trust</b>: “never trust, always verify”. Every request is checked for identity + device health + context, even inside the office (Google BeyondCorp started it).</li>
        </ul>`)}

      ${H.fact('The biggest DDoS attacks have reached over <b>5 terabits per second</b> — like millions of people all ringing one doorbell at once. 🔔🔔🔔')}
    `,

    sketches: {
      cia(d) {
        d.poly([[300, 30], [540, 260], [60, 260]], { fill: 'yellow', style: 'hachure', gap: 9 });
        d.circle(300, 44, 70, { fill: 'purple', style: 'solid' }); d.emoji(300, 44, '🤫', 34);
        d.circle(70, 255, 70, { fill: 'mint', style: 'solid' }); d.emoji(70, 255, '✅', 34);
        d.circle(530, 255, 70, { fill: 'sky', style: 'solid' }); d.emoji(530, 255, '🟢', 34);
        d.text(420, 40, 'Confidentiality', { size: 20, bold: true, color: 'purple', anchor: 'start' });
        d.text(420, 66, 'only the right people can read', { size: 15, anchor: 'start' });
        d.text(150, 180, 'Integrity', { size: 20, bold: true, color: 'mint' });
        d.text(150, 204, 'nobody changed it', { size: 15 });
        d.text(450, 180, 'Availability', { size: 20, bold: true, color: 'blue' });
        d.text(450, 204, 'it works when you need it', { size: 15 });
        d.text(300, 238, '🔐 encryption · ✍️ signatures · 🌊 anti-DDoS', { size: 15 });
      },
      keys(d) {
        d.rect(14, 20, 290, 220, { fill: 'mint', style: 'hachure', gap: 10 });
        d.text(159, 44, 'Symmetric 🔑', { size: 21, bold: true });
        d.emoji(70, 120, '🧒', 44); d.emoji(250, 120, '👵', 44);
        d.emoji(70, 175, '🔑', 30); d.emoji(250, 175, '🔑', 30);
        d.text(160, 212, 'same key on both sides', { size: 16 });
        d.mover('📦', 'M100 120 L220 120', 2.2, { size: 26 });
        d.rect(336, 20, 290, 220, { fill: 'purple', style: 'hachure', gap: 10 });
        d.text(481, 44, 'Asymmetric 🔓🔑', { size: 21, bold: true });
        d.emoji(390, 120, '🧒', 44); d.emoji(580, 120, '🏦', 44);
        d.text(485, 86, '① 🔓 open padlock (public)', { size: 15 });
        d.mover('🔓', 'M560 105 L410 105', 2.6, { size: 22 });
        d.text(485, 160, '② 📦🔒 locked box', { size: 15 });
        d.mover('🔒', 'M410 140 L560 140', 2.6, { size: 22, delay: 1.3 });
        d.text(485, 212, 'only the bank’s private 🔑 opens it', { size: 15 });
      },
      castle(d) {
        const L = [[290, 'sky', '🌊 firewall & DDoS shield'], [225, 'mint', '🧱 network segments'], [160, 'yellow', '🪪 MFA & least privilege'], [98, 'orange', '🔐 encryption'], [40, 'pink', '💎']];
        L.forEach(([w, c, t], i) => {
          d.ellipse(300, 170, w * 2, w * 1.0, { fill: c, style: i === 4 ? 'solid' : 'hachure', gap: 8 });
        });
        L.slice(0, 4).forEach(([w, c, t]) => d.text(300, 170 - w * 0.5 + 16, t, { size: 15, bold: true }));
        d.emoji(300, 172, '💎', 30);
        d.text(300, 310, 'your data lives in the middle', { size: 15, color: 'purple' });
        d.mover('😈', 'M0 60 C120 80 200 110 240 150', 3.5, { size: 26, keyPoints: '0;1;0.6', keyTimes: '0;0.6;1' });
      }
    },

    init(root) {
      const $ = id => root.querySelector('#' + id);
      const shift = (txt, n) => txt.replace(/[a-z]/gi, ch => {
        const base = ch <= 'Z' ? 65 : 97;
        return String.fromCharCode((ch.charCodeAt(0) - base + n + 26) % 26 + base);
      });
      const enc = () => { $('ccN').textContent = $('ccShift').value; $('ccOut').textContent = '🔒 ' + shift($('ccIn').value, +$('ccShift').value); $('ccAll').innerHTML = ''; };
      $('ccIn').addEventListener('input', enc); $('ccShift').addEventListener('input', enc); enc();
      $('ccCrack').addEventListener('click', () => {
        const secret = shift($('ccIn').value, +$('ccShift').value);
        let html = '';
        for (let n = 1; n <= 25; n++) {
          const t = shift(secret, -n);
          const hit = n === +$('ccShift').value;
          html += `<div style="${hit ? 'background:var(--mint);color:#222' : ''}"><small>shift ${n}${hit ? ' 🎯 found it!' : ''}</small><b>${t.replace(/</g, '&lt;').slice(0, 40)}</b></div>`;
        }
        $('ccAll').innerHTML = html;
        $('ccAll').insertAdjacentHTML('afterbegin', '<p style="grid-column:1/-1;margin:0">Only 25 keys to try — a computer does it in a blink. That’s why real ciphers have more keys than atoms in the universe. 🌌</p>');
      });
      const pw = () => {
        const v = $('pwIn').value, r = crackTime(v);
        if (!r) { $('pwBar').style.width = '0'; $('pwOut').textContent = '⌨️ start typing…'; return; }
        const pct = Math.min(100, (r.bits / 90) * 100);
        const col = r.bits < 30 ? 'var(--red)' : r.bits < 50 ? 'var(--orange)' : r.bits < 70 ? 'var(--yellow)' : 'var(--mint)';
        $('pwBar').style.width = pct + '%'; $('pwBar').style.background = col;
        const mood = r.bits < 30 ? '😱 Way too weak' : r.bits < 50 ? '😬 Weak' : r.bits < 70 ? '🙂 Okay' : '💪 Strong!';
        $('pwOut').innerHTML = `${mood} — a fast cracking rig would need about <b>${human(r.secs)}</b>.`;
      };
      $('pwIn').addEventListener('input', pw);
    },

    scene: {
      ground: [20, 12], cam: [0, 8, 13], look: [0, 0.8, 0], dur: 15,
      build(st) {
        const W = {};
        const G = k => { W[k] = new T.Group(); st.add(W[k]); return W[k]; };
        const base = G('base');
        base.add(W.cafe = K.at(K.zone(5.2, 5, C.sky, { label: '☕ Café Wi-Fi', lz: -2.2, floor: 'tile' }), -5.6, 0, 1));
        base.add(W.me = K.laptop({ at: [-7.2, 0, 0.6], label: '💻 You', screen: '🙂', ry: 0.5 }));
        base.add(W.eve = K.buddy({ at: [-3.3, 0, 2.7], label: '🕵️ Eve the snoop', hat: 'spy', color: C.purple }));
        const mag = K.magnifier(); mag.scale.setScalar(0.38); mag.position.set(-2.75, 0.62, 3.15); mag.rotation.z = -0.5; base.add(mag);
        base.add(W.cloud = K.cloud({ at: [0, 1.0, 0], s: 0.9, label: '☁️ Internet' }));
        base.add(W.fw = K.firewall({ at: [4.2, 0, 0], ry: Math.PI / 2, w: 3, label: '🧱 Firewall' }));
        base.add(W.bank = K.server({ at: [7.2, 0, 0], label: '🏦 bank.com', stripe: C.mint }));
        base.add(W.l1 = K.cable(ME, [-0.9, 1.3, 0.2], { arc: 0.6, color: C.dark }));
        base.add(W.l2 = K.cable([0.9, 1.3, 0.1], BANK, { arc: 0.4, color: C.dark }));
        // certificate authority + fake site
        const ca = G('ca');
        ca.add(W.caB = K.building({ at: [1.6, 0, -4.2], h: 2.2, color: C.yellow, label: '🏛️ Certificate Authority' }));
        const fake = G('fake');
        fake.add(W.fake = K.server({ at: [-1.8, 0, -3.6], label: '😈 bank.com (fake!)', stripe: C.red, h: 1.4, color: 0x5a1630 }));
        // botnet
        const bots = G('bots');
        W.botList = [];
        for (let i = 0; i < 10; i++) {
          const a = -2.6 + (i / 9) * 1.7;
          const b = K.pc({ at: [7.2 + Math.cos(a) * 3.6, 0, 0.2 + Math.sin(a) * 4.4], screen: '😈', color: 0x7a2340, tower: false, scale: 0.72, ry: Math.atan2(-Math.cos(a), -Math.sin(a)) });
          bots.add(b); W.botList.push(b);
        }
        W.botTag = K.label('🤖 botnet (hacked devices)', { size: 0.4, color: C.red }); W.botTag.position.set(6.4, 1.8, -5); bots.add(W.botTag);
        const shield = G('shield');
        const bubble = new T.Mesh(new T.SphereGeometry(1.9, 28, 18), K.mat(C.blue, { opacity: 0.16, fresh: true }));
        bubble.position.set(7.2, 0.9, 0); shield.add(bubble);
        const wire = new T.Mesh(new T.SphereGeometry(1.92, 14, 10), new T.MeshBasicMaterial({ color: C.sky, wireframe: true, transparent: true, opacity: 0.35 }));
        wire.position.copy(bubble.position); shield.add(wire);
        wire.userData.tick = t => (wire.rotation.y = t * 0.3);
        const sh = K.shield({ color: C.blue }); sh.scale.setScalar(0.5); sh.position.set(7.2, 3.3, 0); shield.add(sh);
        const shTag = K.label('🛡️ DDoS shield', { size: 0.38, color: C.blue }); shTag.position.set(7.2, 4.1, 0); shield.add(shTag);
        // VPN
        const vpn = G('vpn');
        vpn.add(W.vpnS = K.server({ at: [2.2, 0, 3.8], label: '🚇 VPN server', stripe: C.purple, h: 1.4 }));
        W.tunnel = K.cable(ME, [2.2, 1.0, 3.6], { points: [[-4.5, 1.6, 2.2], [-1, 1.7, 3.6]], color: C.purple, r: 0.32, opacity: 0.35 });
        vpn.add(W.tunnel);
        vpn.add(W.vpnOut = K.cable([2.6, 1.0, 3.4], BANK, { arc: 0.6, color: C.purple, r: 0.06 }));
        // firewall rules board
        const rules = G('rules');
        W.rulesB = K.board([{ t: '✅ allow tcp/443 (web) from anyone', c: C.mint }, { t: '✅ allow tcp/22 (ssh) from office IP', c: C.mint }, { t: '⛔ deny everything else', c: C.red, b: 1 }], { title: '🧱 Firewall rules', color: C.red, w: 3.8 });
        W.rulesB.position.set(4.4, 3.6, -1.4); rules.add(W.rulesB);
        // zero trust world
        const zt = G('zt');
        zt.add(W.zme = K.laptop({ at: [-6.6, 0, 0.4], label: '💻 Sam (employee)', screen: '🙂', ry: 0.5 }));
        zt.add(W.zphone = K.phone({ at: [-6.8, 0, 2.8], label: '📱 MFA app', screen: '🔔' }));
        zt.add(W.pdp = K.server({ at: [-1.6, 0, 0], label: '🪪 Policy check', stripe: C.yellow, h: 1.3, color: C.purple }));
        const sh2 = K.shield({ color: C.yellow }); sh2.scale.setScalar(0.6); sh2.position.set(-1.6, 2.4, 0); zt.add(sh2);
        zt.add(W.svcDb = K.db({ at: [4.6, 0, -2.8], label: '🗃️ Customer data' }));
        zt.add(W.svcPay = K.server({ at: [4.8, 0, 0.2], label: '💸 Payroll', stripe: C.pink, h: 1.3 }));
        zt.add(W.svcPrn = K.printer({ at: [4.6, 0, 3.0], label: '🖨️ Printer' }));
        [[4.6, 1.7, -2.0], [4.8, 1.6, 0.9], [4.6, 1.0, 3.6]].forEach(p => { const l = K.lock({ s: 1.3 }); l.position.set(...p); zt.add(l); });
        [[-1.2, 0.8, -0.2, 3.9, 0.8, -2.6], [-1.1, 0.8, 0.1, 4.2, 0.8, 0.2], [-1.2, 0.8, 0.3, 4.0, 0.6, 2.8]].forEach(([a, b, c, d, e, f]) => zt.add(K.cable([a, b, c], [d, e, f], { arc: 0.3, color: C.dark })));
        zt.add(K.cable([-6.1, 0.6, 0.4], [-2.1, 0.8, 0], { arc: 0.3, color: C.dark }));
        ['fake', 'ca', 'bots', 'shield', 'vpn', 'zt', 'rules'].forEach(k => (W[k].visible = false));
        return W;
      },
      steps: [
        {
          chip: '🕵️ Snooping', title: 'Eve is listening on the café Wi-Fi 👂', dur: 12,
          text: 'On public Wi-Fi, everyone shares the same air. If your message is sent as <b>plain text</b> (old <code>http://</code>), Eve can grab a copy and read it — your password included! 😱',
          async run(s, W) {
            only(s, W, ['base']);
            s.undoLater(() => K.setScreen(W.me, '🙂'));
            await s.loop(async () => {
              K.setScreen(W.me, 'http://');
              s.log('📤 login: user=sam password=hunter2 (not encrypted!)', '#ff9fb8');
              const go = s.send({ color: C.yellow, label: '🔓 password=hunter2', size: 0.3 }, [W.l1, W.l2], { speed: 4 });
              await s.sleep(0.4);
              const copy = s.packet({ color: C.yellow, label: '📋 copy', size: 0.26 }, ME);
              await s.move(copy, EVE, 1.2, { hop: 1 });
              const said = s.label('😈 "hunter2" — got it!', [EVE[0], 3.2, EVE[2]], { color: C.red, size: 0.4 });
              s.log('🕵️ Eve read your password!', '#ff9fb8');
              await go; s.remove(copy);
              await s.sleep(1.8); s.remove(said);
            }, 0.5);
          }
        },
        {
          chip: '🔐 Encryption', title: 'Lock it up: encryption 🔐', dur: 15,
          text: 'The bank sends you an <b>open padlock</b> 🔓 (its <b>public key</b>). You lock a secret key inside and send it back — only the bank’s <b>private key</b> can open it. Now you both share a secret key and every message looks like nonsense to Eve.',
          async run(s, W) {
            only(s, W, ['base']);
            s.undoLater(() => K.setScreen(W.me, '🙂'));
            await s.loop(async () => {
              K.setScreen(W.me, 'https://');
              s.log('🏦 → 🔓 here is my open padlock (public key)');
              await s.send({ color: C.purple, label: '🔓 public key', size: 0.3 }, [[W.l2, true], [W.l1, true]], { speed: 5 });
              s.log('💻 → 📦🔒 secret key locked with the padlock');
              await s.send({ color: C.purple, label: '📦🔒', size: 0.3, lock: true }, [W.l1, W.l2], { speed: 5 });
              s.log('🏦 opened it with the private key 🔑 — now we share a secret!', '#2fd6a0');
              s.pulse(W.bank, 0.05);
              await s.sleep(0.6);
              s.log('🔒 password=hunter2 → "x9#Qz!8@p…"');
              const go = s.send({ color: C.mint, label: '🔒 x9#Qz!8@p', size: 0.3, lock: true }, [W.l1, W.l2], { speed: 4 });
              await s.sleep(0.4);
              const copy = s.packet({ color: C.mint, label: '📋 x9#Qz!8@p', size: 0.26, lock: true }, ME);
              await s.move(copy, EVE, 1.2, { hop: 1 });
              const said = s.label('🤷 "x9#Qz!8@p"?? useless!', [EVE[0], 3.2, EVE[2]], { color: C.purple, size: 0.4 });
              await go; s.remove(copy);
              await s.sleep(2); s.remove(said);
            }, 0.5);
          }
        },
        {
          chip: '📜 Certificates', title: 'Are you REALLY the bank? Certificates 📜', cam: [-1, 8.5, 12], look: [0, 0.8, -1.4], dur: 15,
          text: 'A crook can build a <b>fake bank.com</b> 😈 and lock things too! So the real bank shows a <b>certificate</b>: an ID card signed by a <b>Certificate Authority</b> your browser already trusts. The fake one can’t get a real signature, so your browser shouts ⚠️.',
          async run(s, W) {
            only(s, W, ['base', 'fake', 'ca']);
            s.undoLater(() => K.setScreen(W.me, '🙂'));
            const CA = [1.6, 2.4, -4.2], FK = [-1.8, 1.1, -3.6];
            await s.loop(async () => {
              K.setScreen(W.me, '❓');
              s.log('🏦 real bank shows 📜 cert signed by the CA');
              await s.send({ color: C.yellow, label: '📜 bank.com ✍️CA', size: 0.3 }, [[W.l2, true], [W.l1, true]], { speed: 5 });
              const chk = s.packet({ color: C.yellow, label: '🔍 signature ok?', size: 0.26 }, ME);
              await s.move(chk, CA, 1.3, { hop: 1.5 });
              s.log('🏛️ CA signature checks out ✅', '#2fd6a0');
              s.remove(chk); K.setScreen(W.me, '🔒 ✅');
              const ok = s.label('✅ real bank', [BANK[0], 3.3, 0], { color: C.mint, size: 0.42 });
              await s.sleep(1.8); s.remove(ok);
              K.setScreen(W.me, '❓');
              s.log('😈 fake site shows a home-made 📜 …', '#ff9fb8');
              const f = s.packet({ color: C.red, label: '📜 bank.com ✍️ me', size: 0.3 }, FK);
              await s.move(f, ME, 1.6, { hop: 1.2 });
              s.remove(f);
              K.setScreen(W.me, '⚠️', '#5a1630');
              s.log('⚠️ "Your connection is not private" — don’t go in!', '#ff9fb8');
              const no = s.label('❌ not signed by a trusted CA', [FK[0], 2.9, FK[2]], { color: C.red, size: 0.4 });
              await s.sleep(2.6); s.remove(no);
            }, 0.6);
          }
        },
        {
          chip: '🧱 Firewall', title: 'The firewall: a bouncer at the door 🧱', cam: [3, 7, 10], look: [3.6, 1, 0], dur: 14,
          text: 'A <b>firewall</b> checks every packet against a list of <b>rules</b>: which ports, which addresses, which direction. Web traffic (port 443) may enter; everything else bounces off. Best practice: <b>deny by default</b>, allow only what you need.',
          async run(s, W) {
            only(s, W, ['base', 'rules']);
            const list = [[':443 web', true], [':22 ssh', false], [':443 web', true], [':3389 remote desktop', false], [':23 telnet', false], [':443 web', true], [':3306 database', false]];
            let i = 0;
            await s.loop(async () => {
              const [lab, ok] = list[i++ % list.length];
              const z = (Math.random() - 0.5) * 1.4;
              const p = s.packet({ color: ok ? C.mint : C.red, label: lab, size: 0.3 }, [0.9, 1.3, z]);
              await s.hop(p, [[0.9, 1.3, z], [FWF[0], FWF[1], z]], { speed: 3.5 });
              if (ok) {
                s.log(`✅ ${lab} → allowed`, '#2fd6a0');
                await s.hop(p, [[FWF[0], FWF[1], z], [5.2, 1.6, z * 0.5], BANK], { speed: 3.5 });
                s.pulse(W.bank, 0.03); s.remove(p);
              } else {
                s.log(`⛔ ${lab} → blocked`, '#ff9fb8');
                K.relabel(p, '⛔ ' + lab, { color: C.red });
                await s.move(p, [FWF[0] - 0.8, 1.6, z], 0.35);
                await s.drop(p); s.remove(p);
              }
            }, 0.25);
          }
        },
        {
          chip: '🌊 DDoS', title: 'DDoS: a flood of bots 🌊', cam: [5.5, 9.5, 9.5], look: [5.6, 0.6, -1.4], dur: 18,
          text: 'Attackers hack thousands of cameras, routers and PCs into a <b>botnet</b> 🤖 and make them all hit one server at once. It drowns, and real users get nothing. 😢 Defences: huge <b>DDoS shields/CDNs</b> that soak up junk, <b>rate limits</b>, and spreading servers around the world.',
          async run(s, W) {
            only(s, W, ['base', 'bots']);
            s.undoLater(() => K.setScreen(W.me, '🙂'));
            W.botList.forEach(b => s.pulse(b, 0.08, 9));
            let shield = false;
            const C0 = new T.Vector3(7.2, 0.9, 0);
            const flood = () => W.botList.forEach(b => {
              const from = new T.Vector3(b.position.x, 0.6, b.position.z);
              const to = shield ? C0.clone().add(from.clone().sub(C0).normalize().multiplyScalar(1.95)) : C0.clone().add(new T.Vector3((Math.random() - 0.5) * 0.5, 0, 0.45));
              const p = s.packet({ color: C.red, size: 0.2 }, from);
              s.move(p, to, 0.8 + Math.random() * 0.5, { ease: K.E.lin }).then(() => s.remove(p));
            });
            const users = async () => {
              const p = s.packet({ color: C.mint, label: '🙂 me', size: 0.28 });
              await s.send(null, [W.l1, W.l2], { obj: p, speed: 4.5, keep: true });
              if (!s.alive) return;
              if (!shield) { s.log('😢 your request timed out — server overwhelmed', '#ff9fb8'); K.setScreen(W.me, '⌛'); await s.drop(p); }
              else { s.log('✅ real visitor gets through', '#2fd6a0'); K.setScreen(W.me, '🙂'); }
              s.remove(p);
            };
            s.log('🤖🤖🤖 botnet attacking!', '#ff9fb8');
            const u0 = s.undo.length; s.color(W.bank, C.red);
            let red = s.undo.splice(u0);
            const unred = () => { red.forEach(f => f()); red = []; };
            s.undoLater(unred);
            s.loop(async () => { flood(); await s.sleep(0.25); }, 0.05);
            s.loop(users, 1.2);
            await s.sleep(7);
            if (!s.alive) return;
            shield = true;
            only(s, W, ['base', 'bots', 'shield']);
            unred();
            s.log('🛡️ DDoS shield on: junk is filtered, rate limits on', '#8fb3ff');
          }
        },
        {
          chip: '🚇 VPN', title: 'VPN: a secret tunnel 🚇', cam: [-2, 8.5, 12.5], look: [-1, 0.8, 1.4], dur: 14,
          text: 'A <b>VPN</b> wraps all your traffic in an encrypted <b>tunnel</b> to a VPN server, which sends it on for you. Eve on the café Wi-Fi only sees “a tunnel to vpn.example” — not which sites you visit. Companies use VPNs to reach their private office network from home. 🏠➡️🏢',
          async run(s, W) {
            only(s, W, ['base', 'vpn']);
            s.set(W.l1, 'visible', false); s.set(W.l2, 'visible', false);
            const sites = ['🏦 bank', '🎮 games', '📚 school', '📺 video'];
            let i = 0;
            await s.loop(async () => {
              const site = sites[i++ % sites.length];
              s.log(`🚇 ${site} request inside the tunnel`);
              const p = s.packet({ color: C.purple, label: '🔒 ???', size: 0.28, lock: true });
              const go = s.send(null, [W.tunnel], { obj: p, speed: 4, lift: 0, keep: true });
              await s.sleep(0.6);
              const copy = s.packet({ color: C.purple, label: '📋', size: 0.24 }, [-4.5, 1.5, 2.2]);
              await s.move(copy, EVE, 0.8, { hop: 0.6 });
              const said = s.label('🤷 just a tunnel to vpn.example', [EVE[0], 3.2, EVE[2]], { color: C.purple, size: 0.36 });
              await go; s.remove(copy);
              K.relabel(p, '🔒 ' + site, { color: C.purple });
              await s.send(null, [W.vpnOut], { obj: p, speed: 4.5 });
              s.pulse(W.bank, 0.02);
              await s.sleep(1); s.remove(said);
            }, 0.4);
          }
        },
        {
          chip: '🪪 Zero trust', title: 'Zero trust: check everyone, every time 🪪', cam: [-0.5, 8.5, 12], look: [-0.5, 0.6, 0.2], dur: 18,
          text: 'Old idea: a castle 🏰 — once you’re inside the walls, you’re trusted. New idea: <b>zero trust</b>. Every request is checked: <b>who</b> are you (password + MFA 📱), is your <b>device</b> healthy, and are you <b>allowed</b> this exact thing? Sam can print and see customers, but <b>not</b> payroll.',
          async run(s, W) {
            only(s, W, ['zt']);
            s.undoLater(() => { K.setScreen(W.zphone, '🔔'); K.setScreen(W.zme, '🙂'); });
            const SAM = [-6.6, 0.9, 0.4], PDP = [-1.6, 1.1, 0], PH = [-6.8, 0.9, 2.8];
            const targets = [['🗃️ customers', [4.6, 1.2, -2.8], true], ['💸 payroll', [4.8, 1.1, 0.2], false], ['🖨️ print', [4.6, 0.8, 3.0], true]];
            await s.loop(async () => {
              K.setScreen(W.zphone, '🔔'); K.setScreen(W.zme, '🙂');
              s.log('💻 Sam logs in: password ✔');
              const p = s.packet({ color: C.yellow, label: '🪪 I’m Sam', size: 0.28 }, SAM);
              await s.hop(p, [SAM, PDP], { speed: 4 });
              s.log('🪪 → 📱 "Is this really you?" (MFA)');
              const m = s.packet({ color: C.purple, label: '🔔 approve?', size: 0.26 }, PDP);
              await s.hop(m, [PDP, PH], { speed: 5 });
              K.setScreen(W.zphone, '✅');
              await s.hop(m, [PH, PDP], { speed: 5 }); s.remove(m);
              s.log('✅ identity ✔  device updated ✔  location normal ✔', '#2fd6a0');
              s.remove(p);
              for (const [name, at, ok] of targets) {
                if (!s.alive) return;
                const q = s.packet({ color: ok ? C.mint : C.orange, label: name, size: 0.28 }, SAM);
                await s.hop(q, [SAM, PDP], { speed: 5 });
                if (ok) {
                  s.log(`✅ ${name}: allowed for Sam’s job`, '#2fd6a0');
                  await s.hop(q, [PDP, at], { speed: 5 }); s.remove(q);
                } else {
                  s.log(`⛔ ${name}: not needed for Sam’s job → denied (least privilege)`, '#ff9fb8');
                  K.relabel(q, '⛔ ' + name, { color: C.red });
                  await s.hop(q, [PDP, [0.6, 1.2, 0.2]], { speed: 4 });
                  await s.drop(q); s.remove(q);
                }
              }
              await s.sleep(1.5);
            }, 0.5);
          }
        }
      ]
    },

    quiz: [
      { q: 'Why is typing a password on an http:// (no S) site on café Wi-Fi dangerous?', o: ['It is slower', 'Anyone on the network can read plain-text traffic', 'The café owner gets angry', 'Passwords get longer'], a: 1, why: 'Without encryption, sniffers like Eve can read every byte.' },
      { q: 'What does a certificate prove?', o: ['The site is fast', 'The site is really who it says, vouched for by a trusted CA', 'The site has no ads', 'Your password is strong'], a: 1, why: 'Certificates are signed ID cards; your browser checks the signature.' },
      { q: 'A good firewall rule set starts with…', o: ['Allow everything', 'Deny by default, allow only what is needed', 'Block only port 443', 'No rules'], a: 1, why: 'Default deny keeps unexpected doors closed.' },
      { q: 'A DDoS attack mainly hurts which corner of the CIA triad?', o: ['Confidentiality', 'Integrity', 'Availability', 'None'], a: 2, why: 'It floods the service so real users can’t reach it.' },
      { q: 'Zero trust means…', o: ['Trust everyone in the office', 'Verify every request: identity, device and permission', 'Turn off the network', 'Use no passwords'], a: 1, why: 'Never trust, always verify — even inside the network.' }
    ]
  });
})();
