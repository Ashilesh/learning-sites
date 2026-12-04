(function () {
  'use strict';
  const NET = window.NET, K = NET.K, C = K.C || {};
  const T = window.THREE;

  const P = {
    A: [-7.6, 0, 1.4], MA: [-4.6, 0, -1.2], DNS: [-1.6, 0, -4.0], CL: [0.4, 2.3, 0.4], GATE: [2.7, 0, -1.0], MB: [4.8, 0, -1.0],
    BOX: [7.6, 0, -2.8], JUNK: [3.3, 0, 2.9], BP: [8.0, 0, 1.3], BL: [5.7, 0, 3.1], HACK: [-3.6, 0, 4.0]
  };
  const up = (p, y = 1.0) => [p[0], y, p[2]];
  const letter = (label, o = {}) => Object.assign({ color: C.white, ribbon: C.orange, label, size: 0.3, labelSize: 0.3 }, o);
  const say = async (s, lines, gap = 0.55) => {
    for (const [who, t] of lines) { if (!s.alive) return; s.log(`${who === 'c' ? '📤' : '📥'} <code>${t}</code>`, who === 'c' ? '#ffd84f' : '#2fd6a0'); await s.sleep(gap); }
  };

  const PHISH = [
    { from: '“StreamFlix Billing” &lt;billing@streamf1ix-help.example&gt;', subj: '⚠️ Your account is ON HOLD!! Update payment within 24 hours', body: 'Click here to keep watching: <u>streamf1ix-help.example/login</u>', bad: 1, why: 'Look-alike address (a <b>1</b> instead of an <b>l</b>), scary deadline, and a login link. Classic phishing! 🎣' },
    { from: '“Grandma” &lt;grandma@example.net&gt;', subj: 'Photos from the picnic 🧺', body: 'Here are the photos from Sunday! Love you xx — 📎 picnic.jpg', bad: 0, why: 'Expected sender, normal tone, no requests for passwords or money. Looks real 👵 (still: if anything feels off, call Grandma!).' },
    { from: '“IT Helpdesk” &lt;helpdesk@yourschool.example&gt;', subj: 'Mailbox full — reply with your password to keep it', body: 'Reply with your username and password within 2 hours.', bad: 1, why: 'Real IT teams <b>never</b> ask for your password by email. 🚫🔑' },
    { from: '“Your Bank” &lt;alerts@bank.example&gt;', subj: 'Your monthly statement is ready', body: 'Open the bank app as usual to see it. We will never ask for your PIN.', bad: 0, why: 'No link, no urgency, tells you to use the app you already trust. Looks fine ✅' },
    { from: '“Prize Team” &lt;winner@free-prizes.example&gt;', subj: '🎉 YOU WON A NEW PHONE!!!', body: 'Just pay $2 shipping with your card here: <u>free-prizes.example/pay</u>', bad: 1, why: 'You didn’t enter a contest. “Free prize, small fee” is a trick to steal card numbers. 🎣' }
  ];

  NET.chapter({
    id: 'email', title: 'How an Email Travels', short: 'Email’s Journey', emoji: '✉️', color: 'orange', level: 'Everyday', mins: 12,
    blurb: 'Follow one email from Send to inbox: SMTP, MX records in DNS, server-to-server relay, spam checks (SPF, DKIM, DMARC), IMAP syncing — and how to spot phishing.',
    eli5: 'Email works like the <b>post office</b> 📮. You drop your letter at <b>your post office</b> (your mail server). It looks up where your friend’s post office is, drives the letter there 🚚, a guard checks it isn’t fake 🛂, and it waits in your friend’s <b>PO box</b> 📬 until they open it on their phone or laptop.',

    body: H => `
      ${H.scene('One email, from Send to inbox', 'Alice emails Bob. Watch her letter visit two mail servers, the DNS phonebook and a spam checkpoint.')}

      ${H.section('📮', 'Email is a postal service for computers', '', H.story('Post offices that talk to each other', 'post', '0 0 560 260', `
        <p>Every email address has two parts: <b>bob</b> @ <b>pets.example</b> — <i>who</i> @ <i>which post office</i>.</p>
        <p>Your app hands the letter to <b>your</b> mail server. That server asks DNS “where is the post office for <b>pets.example</b>?” (an <b>MX record</b>) and delivers it there using <b>SMTP</b> — the Simple Mail Transfer Protocol.</p>
        <p>Bob’s server keeps it in his <b>mailbox</b> until his apps collect it with <b>IMAP</b>.</p>`))}

      ${H.flow([['✍️', 'write', 'your app'], ['📤', 'your server', 'SMTP 587'], ['📖', 'DNS', 'MX lookup'], ['🚚', 'relay', 'SMTP 25'], ['🛂', 'checks', 'SPF · DKIM · DMARC'], ['📬', 'mailbox', 'stored'], ['📱', 'devices', 'IMAP sync']], 'orange')}

      ${H.section('🔌', 'The email protocols', '', H.table(['Protocol', 'Job', 'Port'], [
        ['📤 <b>SMTP</b> (submission)', 'your app → your mail server (with your password)', '587 / 465 🔐'],
        ['🚚 <b>SMTP</b> (relay)', 'mail server → mail server', '25 (+ STARTTLS 🔐)'],
        ['📱 <b>IMAP</b>', 'read mail that stays on the server, synced on all devices', '993 🔐'],
        ['📥 <b>POP3</b>', 'old style: download mail to one device', '995 🔐'],
        ['🌐 <b>Webmail</b>', 'read in the browser (HTTPS); the server does SMTP/IMAP for you', '443 🔐'],
        ['📖 <b>DNS</b> MX / TXT', 'where to deliver, and who is allowed to send (SPF, DKIM, DMARC)', '53']
      ], 'orange'))}

      ${H.vs('IMAP or POP3?', { t: '📱 IMAP', d: 'Mail stays on the server. Read it on your phone and it shows as read on your laptop too.', c: 'mint', pick: 'almost always (it’s the default today)' }, { t: '📥 POP3', d: 'Downloads mail to one device and (often) deletes it from the server.', c: 'grey', pick: 'one old computer, offline archives' })}

      ${H.section('🛂', 'How servers spot fake senders', 'Anyone can WRITE “From: bank” on a letter. These three checks catch liars.', H.cards([
        ['📋', 'SPF', 'A list in DNS: “these servers are allowed to send mail for alice.example”. Mail from any other server is suspicious.', 'mint'],
        ['✍️', 'DKIM', 'A digital <b>wax seal</b>: the sending server signs the email. If anyone changes it on the way, the seal breaks.', 'purple'],
        ['📜', 'DMARC', 'The domain’s rulebook: “if SPF and DKIM fail, put it in junk (or reject it)” — and send me reports.', 'orange']
      ]))}

      ${H.section('🎣', 'Real or phishing?', 'Phishing emails pretend to be someone you trust to steal passwords or money. Can you spot them?', H.widget('🕵️ Inbox detective', `<div id="phList"></div><div class="feedback" id="phScore" aria-live="polite"></div>`, 'game'))}

      ${H.tips('📧 Email safety habits', [
        'Check the <b>real address</b>, not just the name. “Your Bank” &lt;x@bank-secure-login.example&gt; is not your bank.',
        'Be suspicious of <b>urgency</b> (“within 24 hours!”), prizes, and requests for <b>passwords, codes or gift cards</b>.',
        'Don’t click login links in emails — open the app or type the website address yourself.',
        'Turn on <b>two-factor authentication</b> (MFA) for your email: it’s the key to all your other accounts.',
        'Unexpected attachment from a friend? Ask them first (their account may be hacked).',
        'For domain owners: publish <b>SPF</b>, sign with <b>DKIM</b>, and set a <b>DMARC</b> policy.'
      ], true)}

      ${H.nerd('peek inside the envelope', `
        <ul>
          <li>Every server adds a <b>Received:</b> line at the top. Read them <b>bottom-up</b> to trace an email’s real path (“Show original” in most apps).</li>
          <li>Emails are plain text underneath. <b>MIME</b> packs pictures and attachments as text using <b>base64</b>, which makes them about <b>33% bigger</b> — that’s why attachment limits are around 20–25 MB.</li>
          <li><b>STARTTLS</b> upgrades server-to-server SMTP to encryption. <b>MTA-STS</b> and <b>DANE</b> stop attackers from quietly downgrading it.</li>
          <li><b>Greylisting</b>: some servers say “try again later” to strangers the first time. Real servers retry; many spam bots don’t.</li>
          <li>The <b>envelope</b> (MAIL FROM / RCPT TO) and the <b>letter headers</b> (From: / To:) can differ — that’s how BCC works, and also how spoofing works.</li>
        </ul>`)}

      ${H.fact('The first network email was sent in <b>1971</b>. Its inventor picked the <b>@</b> sign because it meant “at” and wasn’t used in names. Today people send <b>over 300 billion</b> emails every day! 📨')}
    `,

    init(root) {
      const box = root.querySelector('#phList'), score = root.querySelector('#phScore');
      let right = 0, done = 0;
      box.innerHTML = PHISH.map((m, i) => `
        <div class="q" data-i="${i}" style="margin-bottom:14px">
          <div class="packet-card" style="display:block;background:var(--paper);color:var(--ink)">
            <div><b>From:</b> ${m.from}</div><div><b>Subject:</b> ${m.subj}</div><div style="margin-top:4px">${m.body}</div></div>
          <div class="q-opts" style="margin-top:8px"><button type="button" class="q-opt" data-v="0">✅ Looks real</button><button type="button" class="q-opt" data-v="1">🎣 Phishing!</button></div>
          <div class="q-why">${m.why}</div></div>`).join('');
      box.querySelectorAll('.q').forEach(q => {
        const m = PHISH[+q.dataset.i];
        q.querySelectorAll('.q-opt').forEach(b => b.addEventListener('click', () => {
          if (q.classList.contains('answered')) return;
          q.classList.add('answered'); done++;
          const ok = +b.dataset.v === m.bad;
          if (ok) right++;
          q.querySelectorAll('.q-opt').forEach(x => { x.disabled = true; if (+x.dataset.v === m.bad) x.classList.add('right'); });
          if (!ok) b.classList.add('wrong');
          if (done === PHISH.length) { score.textContent = `🕵️ You spotted ${right} / ${PHISH.length}! ${right === PHISH.length ? 'Phishing has no chance against you 🏆' : 'Tricky, right? Re-read the clues above 👆'}`; if (right >= 4) NET.confetti(24); }
        }));
      });
    },

    sketches: {
      post(d) {
        d.pc(60, 120, 1, { screen: '✍️', label: 'Alice' });
        d.rect(140, 70, 110, 90, { fill: 'pink', style: 'hachure', label: '📤 her\npost office', size: 15 });
        d.rect(320, 70, 110, 90, { fill: 'sky', style: 'hachure', label: '📥 Bob’s\npost office', size: 15 });
        d.rect(460, 80, 80, 70, { fill: 'orange', style: 'solid', label: '📬', size: 30 });
        d.arrow(95, 115, 138, 115, { color: 'pink' });
        d.arrow(252, 110, 318, 110, { color: 'orange', label: '🚚 SMTP', size: 15, ly: -14 });
        d.arrow(432, 115, 458, 115, { color: 'sky' });
        d.rect(220, 190, 130, 50, { fill: 'yellow', style: 'solid', label: '📖 DNS: MX?', size: 16 });
        d.arrow(200, 162, 250, 190, { color: 'grey', dash: [5, 5] });
        d.mover('✉️', 'M70 100 L195 100 L375 100 L500 100', 4, { size: 26 });
        d.text(500, 190, '📱💻 IMAP', { size: 18, bold: true, color: 'blue' });
        d.arrow(500, 152, 500, 175, { color: 'blue' });
      }
    },

    scene: {
      ground: [20, 12], cam: [0, 10, 12.5], look: [0, 0.8, 0], dur: 15,
      build(st) {
        const W = {};
        W.alice = st.add(K.laptop({ at: P.A, screen: '✍️', label: '👧 Alice' }));
        W.ma = st.add(K.server({ at: P.MA, h: 1.6, stripe: C.pink, label: '📤 mail.alice.example' }));
        W.dns = st.add(K.server({ at: P.DNS, h: 1.2, color: C.orange, blade: C.yellow, label: '📖 DNS' }));
        W.cloud = st.add(K.cloud({ at: [P.CL[0], 2.6, P.CL[2]], s: 0.55, label: '🌐 Internet', labelY: 1.1 }));
        const gate = new T.Group();
        gate.add(K.at(K.cyl(0.08, 0.08, 1.6, C.steel, { seg: 10 }), 0, 0.8, -0.9));
        gate.add(K.at(K.cyl(0.08, 0.08, 1.6, C.steel, { seg: 10 }), 0, 0.8, 0.9));
        gate.add(K.at(K.box(0.16, 0.22, 2.0, C.orange), 0, 1.65, 0));
        K.tag(gate, '🛂 spam check', 2.3, { color: C.orange });
        gate.position.set(...P.GATE); st.add(gate); W.gate = gate;
        W.mb = st.add(K.server({ at: P.MB, h: 1.6, stripe: C.sky, label: '📥 mx.pets.example' }));
        W.box = st.add(K.db({ at: P.BOX, color: C.orange, label: '📬 Bob’s mailbox' }));
        const bin = new T.Group();
        bin.add(K.at(K.cyl(0.45, 0.36, 0.8, C.grey, { open: true }), 0, 0.4, 0));
        bin.add(K.at(K.cyl(0.36, 0.36, 0.04, C.dark), 0, 0.02, 0));
        K.tag(bin, '🗑️ junk folder', 1.3, { color: C.grey });
        bin.position.set(...P.JUNK); st.add(bin); W.bin = bin;
        W.bp = st.add(K.phone({ at: P.BP, screen: '📱', label: '👦 Bob’s phone' }));
        W.bl = st.add(K.laptop({ at: P.BL, color: C.blue, screen: '💻', label: '👦 Bob’s laptop' }));
        W.hack = st.add(K.buddy({ at: P.HACK, hat: 'spy', color: C.grey, label: '😈 scammer', s: 0.8 }));
        W.hack.visible = false;
        [[up(P.A, 0.3), up(P.MA, 0.3), 0.3], [up(P.MA, 0.4), [P.CL[0] - 0.6, 2.2, P.CL[2]], 0.6], [[P.CL[0] + 0.6, 2.2, P.CL[2]], up(P.MB, 0.4), 0.6], [up(P.MB, 0.3), up(P.BOX, 0.3), 0.2]]
          .forEach(([a, b, arc]) => st.add(K.cable(a, b, { arc, color: C.dark, r: 0.035 })));
        return W;
      },
      steps: [
        {
          chip: '✍️ Send', title: 'You press Send ✉️', dur: 12,
          text: 'Alice writes to <b>bob@pets.example</b> and presses Send. Her app hands the email to <b>her own mail server</b> using <b>SMTP</b>, inside an encrypted <b>TLS</b> tunnel 🔐. The server checks her password, says “got it!”, and puts the letter in its <b>outbox queue</b>.',
          async run(s) {
            await s.loop(async () => {
              const p = s.packet(letter('✉️ To: bob@pets.example', { lock: true }));
              s.log('✍️ Alice presses Send');
              await s.hop(p, [up(P.A), up(P.MA)], { speed: 2.6 });
              s.log('🔐 SMTP on port 587, encrypted with TLS', '#8fb3ff');
              await s.sleep(0.5);
              s.log('🪪 password OK → “250 Message accepted” 📥', '#2fd6a0');
              K.relabel(p, '📦 in the outbox queue', { color: C.pink });
              await s.sleep(1.4); s.remove(p);
            }, 1.2);
          }
        },
        {
          chip: '📖 MX lookup', title: 'Where does pets.example get its mail? 📖', cam: [-2.5, 9, 10], look: [-2.8, 0.8, -2], dur: 13,
          text: 'Alice’s server doesn’t know Bob’s server yet. It asks <b>DNS</b> for the <b>MX record</b> (“mail exchanger”) of <b>pets.example</b>. DNS answers: “send it to <b>mx.pets.example</b>, and here’s its IP address.” 📍',
          async run(s) {
            const b = s.add(K.board(['pets.example   MX  10 mx.pets.example', 'mx.pets.example  A  198.51.100.25'], { title: '📖 DNS answer', color: C.orange, w: 3.8 }));
            b.position.set(-2.6, 3.6, -2.4); b.visible = false;
            await s.loop(async () => {
              b.visible = false;
              const q = s.packet({ color: C.yellow, label: '❓ MX of pets.example?', size: 0.26 });
              s.log('📤 → 📖 “Who takes mail for pets.example?”');
              await s.hop(q, [up(P.MA), up(P.DNS)], { speed: 3 });
              K.relabel(q, '📍 mx.pets.example', { color: C.mint });
              b.visible = true;
              await s.hop(q, [up(P.DNS), up(P.MA)], { speed: 3 });
              s.log('📍 “mx.pets.example = 198.51.100.25”', '#2fd6a0');
              s.remove(q); await s.sleep(2.5);
            }, 0.6);
          }
        },
        {
          chip: '🚚 Relay', title: 'Server to server: the SMTP chat 🚚', cam: [0.5, 8.5, 10], look: [0.5, 1.2, -0.6], dur: 16,
          text: 'Alice’s server phones Bob’s server and they have a very polite, very old-fashioned chat ☎️: “Hello!” — “Hello!” — “Let’s encrypt” 🔐 — “Mail from Alice” — “For Bob” — “Here’s the letter” — “Got it, thanks!” Then the letter crosses over.',
          async run(s) {
            await s.loop(async () => {
              const p = s.packet(letter('✉️ for bob@pets.example'));
              await s.hop(p, [up(P.MA), P.CL, [P.MB[0] - 1.4, 1.1, P.MB[2]]], { speed: 4 });
              await say(s, [['c', 'EHLO mail.alice.example'], ['s', '250 Hello, nice to meet you'], ['c', 'STARTTLS 🔐'], ['s', '220 Go ahead (now encrypted)']]);
              if (!s.alive) return;
              K.relabel(p, '🔐 ✉️ for bob@pets.example', { color: C.orange });
              await say(s, [['c', 'MAIL FROM:<alice@alice.example>'], ['s', '250 OK'], ['c', 'RCPT TO:<bob@pets.example>'], ['s', '250 OK, Bob lives here'], ['c', 'DATA … (the letter) …'], ['s', '250 Queued ✅']]);
              await s.hop(p, [[P.MB[0] - 1.4, 1.1, P.MB[2]], up(P.MB)], { speed: 3 });
              s.remove(p); await s.sleep(1.5);
            }, 0.4);
          }
        },
        {
          chip: '🛂 Spam check', title: 'The spam checkpoint 🛂', cam: [1, 8.5, 10.5], look: [1.6, 1, 0], dur: 22,
          text: 'Bob’s server checks every letter. <b>SPF</b> 📋: is this server allowed to send for that domain? <b>DKIM</b> ✍️: is the wax seal unbroken? <b>DMARC</b> 📜: what does the domain want done with failures? Alice’s real email passes ✅. The scammer’s fake “bank” email fails ❌ and lands in <b>junk</b> 🗑️.',
          async run(s, W) {
            s.show(W.hack, true);
            const rows = ['📋 SPF: …', '✍️ DKIM: …', '📜 DMARC: …'];
            const b = s.add(K.board(rows, { title: '🛂 checks', color: C.orange, w: 3.2 }));
            b.position.set(P.GATE[0] - 0.4, 4.0, P.GATE[2] - 1.8);
            const check = async res => {
              const out = [];
              for (let i = 0; i < 3 && s.alive; i++) {
                out.push(res[i]);
                b.userData.set([...out, ...rows.slice(out.length)]);
                await s.sleep(0.7);
              }
            };
            let k = 0;
            await s.loop(async () => {
              b.userData.set(rows);
              const fake = k++ % 2 === 1;
              const p = s.packet(fake ? letter('✉️ From: “Bank” 🏦', { color: C.red, ribbon: C.grey }) : letter('✉️ From: alice@alice.example'));
              if (fake) s.log('😈 scammer’s server sends a letter pretending to be “bank.example”', '#ff9fb8');
              else s.log('✉️ Alice’s letter arrives at the checkpoint');
              await s.hop(p, [fake ? up(P.HACK, 1.2) : up(P.MA), P.CL, [P.GATE[0] - 0.4, 1.1, P.GATE[2]]], { speed: 4.5 });
              if (fake) {
                await check([{ t: '📋 SPF: ❌ not an allowed server', c: C.red, b: 1 }, { t: '✍️ DKIM: ❌ no valid seal', c: C.red, b: 1 }, { t: '📜 DMARC: ❌ policy says junk', c: C.red, b: 1 }]);
                K.relabel(p, '🗑️ junk!', { color: C.red });
                s.log('🗑️ failed → junk folder', '#ff9fb8');
                await s.hop(p, [[P.GATE[0] - 0.4, 1.1, P.GATE[2]], up(P.JUNK, 1.6)], { speed: 4 });
                await s.move(p, up(P.JUNK, 0.4), 0.5); s.remove(p);
              } else {
                await check([{ t: '📋 SPF: ✅ allowed server', c: C.mint, b: 1 }, { t: '✍️ DKIM: ✅ seal intact', c: C.mint, b: 1 }, { t: '📜 DMARC: ✅ pass', c: C.mint, b: 1 }]);
                s.log('✅ passed → into Bob’s mailbox', '#2fd6a0');
                await s.hop(p, [[P.GATE[0] - 0.4, 1.1, P.GATE[2]], up(P.MB), up(P.BOX, 1.4)], { speed: 4 });
                s.remove(p);
              }
              await s.sleep(1);
            }, 0.3);
          }
        },
        {
          chip: '📬 IMAP', title: 'Your mailbox waits on the server 📬', cam: [5.5, 8.5, 10], look: [6.4, 0.8, 0], dur: 16,
          text: 'The email now <b>lives on Bob’s server</b>. His phone and laptop ask “anything new?” using <b>IMAP</b> 📱💻. When Bob reads it on his phone, the phone tells the server, and the laptop updates too — <b>synced everywhere</b>. ✨',
          async run(s, W) {
            s.undoLater(() => { K.setScreen(W.bp, '📱'); K.setScreen(W.bl, '💻'); });
            const mail = s.packet(letter('✉️ new!'), up(P.BOX, 1.4));
            void mail;
            await s.loop(async () => {
              K.setScreen(W.bp, '📱'); K.setScreen(W.bl, '💻');
              for (const [dev, name] of [[W.bp, 'phone'], [W.bl, 'laptop']]) {
                const q = s.packet({ color: C.sky, label: '❓ anything new?', size: 0.24 });
                await s.hop(q, [up(dev.position.toArray()), up(P.BOX, 1.1)], { speed: 4 });
                K.relabel(q, '✉️ 1 new', { color: C.orange });
                await s.hop(q, [up(P.BOX, 1.1), up(dev.position.toArray())], { speed: 4 });
                s.remove(q); if (!s.alive) return;
                K.setScreen(dev, '📩 1'); s.log(`📩 Bob’s ${name}: 1 unread`);
              }
              await s.sleep(1);
              if (!s.alive) return;
              K.setScreen(W.bp, '👀'); s.log('👀 Bob reads it on his phone');
              const r = s.packet({ color: C.mint, label: '✔ mark as read', size: 0.24 });
              await s.hop(r, [up(P.BP), up(P.BOX, 1.1)], { speed: 4 });
              K.relabel(r, '🔄 sync: read', { color: C.purple });
              await s.hop(r, [up(P.BOX, 1.1), up(P.BL)], { speed: 4 }); s.remove(r);
              if (!s.alive) return;
              K.setScreen(W.bl, '✅'); s.log('🔄 laptop shows it as read too', '#2fd6a0');
              await s.sleep(2.5);
            }, 0.5);
          }
        },
        {
          chip: '📄 Inside', title: 'What’s inside an email? 📄', cam: [3, 7.5, 9.5], look: [5.6, 2.2, -1], dur: 15,
          text: 'An email is like a letter in an envelope with <b>stamps</b>. On top: <b>Received</b> stamps from every server it passed 📮. Then <b>headers</b> (From, To, Subject, Date) 🧾, a <b>DKIM seal</b> ✍️, the <b>message</b> 💬 and any <b>attachments</b> 📎 — turned into text, which makes them about a third bigger.',
          async run(s) {
            const L = [
              ['📎 attachment: picnic.jpg (as text, +33%)', C.sky], ['💬 body: “Hi Bob! Picnic on Sunday?”', C.white],
              ['✍️ DKIM-Signature: the wax seal', C.purple], ['🧾 From · To · Subject · Date · Message-ID', C.yellow], ['📮 Received: stamps from each server', C.grey]
            ];
            const base = new T.Vector3(5.6, 1.2, -1.2);
            const slabs = L.map(([t, c], i) => {
              const g = K.group(K.box(2.4, 0.2, 1.5, c));
              const l = K.label(t, { size: 0.3, color: c === C.white ? C.ink : c }); l.position.set(0, 0.35, 0.8); g.add(l);
              g.position.copy(base); return s.add(g);
            });
            await s.loop(async () => {
              s.log('📄 unfolding the email…');
              await Promise.all(slabs.map((g, i) => s.move(g, [base.x, base.y + 0.2 + i * 0.75, base.z], 1.2 + i * 0.15, { ease: K.E.back })));
              await s.sleep(4.5);
              await Promise.all(slabs.map(g => s.move(g, base, 0.8)));
              await s.sleep(0.6);
            }, 0.2);
          }
        },
        {
          chip: '📮 Bounce', title: 'Oops! A bounce 📮', cam: [-0.5, 9.5, 11.5], look: [-0.5, 0.8, 0], dur: 14,
          text: 'Alice makes a typo: <b>bobb</b>@pets.example. Bob’s server says “<b>550: no such user</b>” 🤷. Alice’s server writes her a <b>bounce message</b> explaining what went wrong, so the email never just silently vanishes.',
          async run(s) {
            await s.loop(async () => {
              const p = s.packet(letter('✉️ To: bobb@pets.example'));
              await s.hop(p, [up(P.A), up(P.MA), P.CL, [P.MB[0] - 1.4, 1.1, P.MB[2]]], { speed: 4.5 });
              await say(s, [['c', 'RCPT TO:<bobb@pets.example>'], ['s', '550 No such user here 🤷']], 0.8);
              if (!s.alive) return;
              K.relabel(p, '📮 Undeliverable: bobb@…', { color: C.red });
              s.log('📮 bounce message heads back to Alice', '#ff9fb8');
              await s.hop(p, [[P.MB[0] - 1.4, 1.1, P.MB[2]], P.CL, up(P.MA), up(P.A)], { speed: 4.5 });
              s.remove(p); await s.sleep(1.5);
            }, 0.4);
          }
        }
      ]
    },

    quiz: [
      { q: 'In bob@pets.example, what does “pets.example” tell the mail system?', o: ['Bob’s password', 'Which mail server (domain) to deliver to', 'Bob’s favourite pet', 'The email’s subject'], a: 1, why: 'The part after @ is the domain; DNS MX records say which server takes its mail.' },
      { q: 'Which protocol carries email between mail servers?', o: ['IMAP', 'SMTP', 'FTP', 'DHCP'], a: 1, why: 'SMTP sends and relays; IMAP is for reading.' },
      { q: 'You read an email on your phone and it shows as read on your laptop. Thanks to…', o: ['POP3', 'IMAP', 'Bluetooth', 'Magic'], a: 1, why: 'IMAP keeps mail on the server and syncs its state.' },
      { q: 'What does DKIM do?', o: ['Encrypts your password', 'Adds a digital seal that breaks if the email is changed', 'Blocks all attachments', 'Speeds up Wi-Fi'], a: 1, why: 'A signature from the sending domain proves the email wasn’t tampered with.' },
      { q: 'An email says “Reply with your password within 2 hours!” You should…', o: ['Reply quickly', 'Treat it as phishing and not reply', 'Forward it to friends', 'Click every link'], a: 1, why: 'Nobody legit asks for passwords by email.' }
    ]
  });
})();
