/* Part 6 · When it goes wrong, and what's next — disasters, monitoring, key-compromise, quantum, mtc, decisions, golden-rules */
(function () {
  const { stage, eli5, flips, table, quiz, recap, term, comic, flow, seq, dodont, steps, tabs, stepper, lab, bars, deeper } = PK;

  PK.add({
    id: "disasters", part: "pro", level: 2, minutes: 10,
    title: "Famous disasters",
    tag: "Burgled offices, guessable keys and a football match nobody could watch.",
    html: () => `
    <div class="split">
      <div>
        <p>Nearly every rule in this book has a story behind it. Somebody once made a mistake, the world held its breath, and afterwards there was a new paragraph.</p>
        <p>Reading disaster stories isn't gloating. It's the <b>cheapest school there is</b>: <span class="hl">others have already paid.</span></p>
      </div>
      ${stage("disasters", "The museum of broken stamps", "press a button")}
    </div>
    ${eli5(`<p>Your big brother touched the hot stove. You saw it. Now you don't have to touch it yourself. Thanks, big brother! 🔥</p>`, "🩹")}
    <div class="block"><h3 class="block-title">🏛️ When passport offices fall</h3>
      ${stepper({ title: "Fifteen years in seven stops", steps: [
        { note: "<b>2011 · DigiNotar 🇳🇱.</b> Burglars get into a Dutch CA and print more than 500 real certificates, one for <code>*.google.com</code>. It's used to read the mail of hundreds of thousands of people in Iran. The CA had known about the break-in and kept quiet. A few weeks later it was bankrupt.<br><b>What we learned:</b> public logs. {{ch:ct}}" },
        { note: "<b>2015–2018 · Symantec.</b> One of the biggest CAs of all issues test certificates for names that don't belong to it, and can't explain properly how. Browsers decide to throw it out, step by step. Millions of sites must change.<br><b>What we learned:</b> nobody is too big." },
        { note: "<b>2018 · Trustico.</b> A seller of certificates wants to prove that 23,000 of them are compromised. So it sends the <b>private keys</b> of its customers. By e-mail.<br><b>What we learned:</b> a seller should never have had those keys. Make yours yourself. {{ch:csr}}" },
        { note: "<b>2020 · Let's Encrypt.</b> A small bug in the CAA check. The CA finds it itself, and reports it within a day. 3 million certificates are affected. Many get swapped quickly, thanks to robots.<br><b>What we learned:</b> honesty keeps trust. And: this is why ARI was invented. {{ch:acme}}" },
        { note: "<b>2024 · Entrust.</b> Not one big disaster, but a long row of small ones: late revocations, broken promises, weak answers. In the end Chrome, Mozilla and Apple had had enough.<br><b>What we learned:</b> how you deal with mistakes counts more than the mistake." },
        { note: "<b>October 2026 · three country registries.</b> Burglars take over the registries of <code>.gh</code>, <code>.sl</code> and <code>.as</code>. There they change the DNS of big companies, and get perfectly valid certificates. No CA did anything wrong.<br><b>What we learned:</b> whoever controls the DNS controls the certificates. Watch the logs, and set a strict CAA record. {{ch:caa}}" },
        { note: "<b>October 2026 · eMudhra 🇮🇳.</b> A researcher notices that the keys of eight intermediates can simply be <b>calculated</b>. One of the secret numbers was… <b>4</b>. A flaw in the key ceremony had produced a second, weak set. Chrome blocked them within about 100 minutes, Firefox soon after.<br><b>What we learned:</b> check your keys after the ceremony too. And emergency switches have to work at the weekend. {{ch:root-ceremony}}" },
      ] })}
    </div>
    <div class="block"><h3 class="block-title">⏰ When it's just the date</h3>
      <p>Burglars are exciting. But far more often something stops because <b>somebody forgot an expiry date</b>:</p>
      ${table(["When", "Who", "What stopped"], [
        ["2017", "Equifax", "The device that should look for burglars had an expired certificate, and so saw nothing for <b>19 months</b>. When it was renewed, the theft was noticed: data of 147 million people"],
        ["2018", "Ericsson / O2", "An expired certificate in phone-network software: <b>32 million</b> people in Britain without mobile data for a day, and others in many countries"],
        ["2020", "Microsoft Teams", "three hours of silence on a Monday morning"],
        ["2021", "Let's Encrypt's old root", "old phones, consoles and servers all over the world ({{ch:cross-signing}})"],
        ["2023", "Starlink", "a certificate in a ground station: hours without internet from space"],
        ["2025", "Google Chromecast", "an intermediate from the factory ran out after ten years: the devices refused to stream"],
      ])}
      <p>All of them had clever people and lots of money. What they were missing was a <b>list</b> and an <b>alarm clock</b>. That's the next chapter.</p>
    </div>
    <div class="block"><h3 class="block-title">🎲 When chance isn't random</h3>
      ${flips([
        { e: "🐧", t: "Debian, 2008", s: "two lines deleted", c: "var(--n-yellow)", back: "A tidy person removed two lines from OpenSSL, and for two years there were only about 32,000 possible keys. All of them could be tried out." },
        { e: "💳", t: "ROCA, 2017", s: "a chip with a trick", c: "var(--n-blue)", back: "A chip maker took a short cut when making RSA keys. Estonia had to renew 750,000 identity cards." },
        { e: "4️⃣", t: "eMudhra, 2026", s: "the number 4", c: "var(--n-pink)", back: "Chosen by a fair roll of the dice? Hardly. Secret keys need real randomness, and nobody can see from the outside if it's missing." },
      ])}
    </div>
    ${quiz([
      { q: "What was discovered too late at DigiNotar?", opts: ["That the electricity bill was open", "That burglars had printed real certificates", "That the website was down"], ok: 1, why: "And the CA had kept quiet about it. That was the end." },
      { q: "What's the most common reason for certificate outages?", opts: ["Quantum computers", "A forgotten expiry date", "Burglars"], ok: 1, why: "By far, and it's the easiest to prevent." },
      { q: "Who controls the DNS of your domain…", row: true, opts: ["can get certificates for it", "can't do much"], ok: 0, why: "As seen in October 2026." },
    ])}
    ${recap(["Most rules come from a disaster. DigiNotar gave us public logs.", "CAs are thrown out when they hide mistakes, not when they make one.", "Most outages are simply forgotten dates."])}`,
  });

  PK.add({
    id: "monitoring", part: "pro", level: 2, minutes: 7,
    title: "The alarm clock and the list",
    tag: "You can only renew what you know about.",
    html: () => `
    <div class="split">
      <div>
        <p>Ask any company: “How many certificates do you have?” Usually there's a short silence, then a guess. And the real number is <b>three times as high</b>.</p>
        <p>The robot renews what it was told about. But the one on the old printer server? The one a colleague bought by hand? The one in the load balancer? <span class="hl">It's always the forgotten ones that bite.</span></p>
      </div>
      ${stage("monitoring", "The watchtower", "press a button")}
    </div>
    ${eli5(`<p>The robot changes the bulb in the hall. Good robot! But nobody told it about the bulb in the <b>cellar</b>. So make a list of all the lamps. And walk round now and then to see whether they're really on. 💡</p>`, "💡")}
    <div class="block"><h3 class="block-title">🧪 A year in the watchtower</h3>
      ${lab("monitor", "Will the bakery stay open?", "Choose your precautions, then let a year go by")}
    </div>
    <div class="block"><h3 class="block-title">🔭 Look from the outside</h3>
      <p>The most important rule: don't ask the robot whether it has renewed. <b>Knock at the door like a customer</b>, and look at what the server really shows. Only then do you notice a server that hasn't reloaded.</p>
      ${$sh`
        $ openssl s_client -connect bakery.example:443 -servername bakery.example </dev/null 2>/dev/null \
            | openssl x509 -noout -enddate -checkend 1209600   # still good in 14 days?
        notAfter=Jan 30 08:12:04 2027 GMT
        Certificate will not expire
      `}
      ${code({ lang: "yaml", title: "alert.yaml (Prometheus + blackbox exporter)" })`
        groups:
          - name: certificates
            rules:
              - alert: CertificateRunsOutSoon
                expr: probe_ssl_earliest_cert_expiry - time() < 14 * 86400
                for: 1h
                annotations:
                  summary: "{{ $labels.instance }} has less than 14 days left. The robot should have been long ago!"
      `}
    </div>
    <div class="block"><h3 class="block-title">📋 What belongs on the list</h3>
      ${flow([{ e: "📜", t: "Public logs", s: "everything issued for your domains", c: "var(--n-yellow)" }, { e: "📡", t: "Scan your network", s: "what's really answering on which port", c: "var(--n-blue)" }, { e: "☁️", t: "Ask the clouds", s: "load balancers, CDNs", c: "var(--n-green)" }, { e: "🗂️", t: "Your own CA's book", s: "what did we issue?", c: "var(--n-orange)" }, { e: "📋", t: "One list", s: "with an owner for each", c: "var(--n-pink)" }])}
      ${table(["Note down", "Because"], [
        ["where it is, and which names", "to find it at 3 a.m."],
        ["<b>who looks after it</b> (a team, not a person)", "people change jobs"],
        ["who issued it, and how it's renewed", "in case a CA gets thrown out"],
        ["<b>which key type</b>", "for moving to post-quantum you'll need exactly this column"],
        ["intermediates and roots too!", "they run out as well, and take everything with them"],
      ])}
    </div>
    <div class="block"><h3 class="block-title">🚦 When should it ring?</h3>
      <p>Set the alarm by the <b>share</b> that's left, not in fixed days. If the robot renews at one third, then <b>less than a quarter left</b> means: it has already failed several times. With 90 days that's about day 68, with 6-day certificates after four and a half days.</p>
      ${dodont(["Alarms to a team channel and a duty phone", "Practise: let one test certificate really run out, and see whether it rings", "Watch the robot too: when did it last run?"], ["Rely on reminder e-mails from the CA", "Put “renew certificate” into one person's calendar", "Ignore the alarm because “the robot will manage”"])}
    </div>
    ${quiz([
      { q: "The robot reports: “Renewed!” Is everything fine?", row: true, opts: ["Yes", "Only if the server shows the new one too"], ok: 1, why: "Check from outside." },
      { q: "Which column on the list will you need for the move to post-quantum?", opts: ["The colour", "The key type", "The price"], ok: 1, why: "To find all the RSA and ECDSA keys." },
    ])}
    ${recap(["Make a list of all certificates, each with an owner. It'll be longer than you think.", "Check from outside what servers really show, and ring at a quarter of the life left.", "Intermediates and roots belong on the list as well."])}
    ${deeper([["The Observability Sketchbook", "../observability/index.html"]])}`,
  });

  PK.add({
    id: "key-compromise", part: "pro", level: 2, minutes: 7,
    title: "The key is gone!",
    tag: "Somebody put the private key on GitHub. Stay calm. In this order, please.",
    html: () => `
    <div class="split">
      <div>
        <p>It happens on a Friday afternoon. A message: “Is this yours?” With a link to a public repository, and there it is: <code>privkey.pem</code>.</p>
        <p>Deleting it doesn't help. Robots read along with everything that's published, and copy keys <b>within seconds</b>. <span class="hl">A key that was public for a moment is public for ever.</span></p>
      </div>
      ${stage("key-compromise", "Fire drill", "press a button")}
    </div>
    ${eli5(`<p>You've lost your house key in the playground, with your <b>address</b> on it. What now? First a <b>new lock</b>. Then tell everybody. Then see whether anyone's been in. And then think about why your address was on it.</p>`, "🗝️")}
    <div class="block"><h3 class="block-title">🧪 You're on duty</h3>
      ${lab("incident", "Friday, 16:47", "Six decisions. The clock is ticking")}
    </div>
    <div class="block"><h3 class="block-title">📋 The order</h3>
      ${steps([
        ["New key, new certificate", "A <b>new key pair</b>! A new certificate for the old key is worth nothing. With a robot that takes a minute."],
        ["Install it everywhere", "Every server that used the old key. (That's why “one key for ten servers” is such a bad idea.)"],
        ["Revoke the old one", "With the reason <code>keyCompromise</code>. The CA must do it within 24 hours. First install, then revoke, or you lock out your own customers."],
        ["Look at what happened", "Who had access? Since when? Was the key used anywhere else? Did unknown certificates show up in the logs?"],
        ["Close the hole", "How did it get there? Secret scanning in Git, stricter file rights, keys that never leave the machine."],
        ["Write it down", "Without blame. In a year somebody will be grateful."],
      ])}
      ${$sh`
        # new key and new certificate (certbot makes a new key each time)
        $ sudo certbot renew --cert-name bakery.example --force-renewal && sudo nginx -s reload

        # then cancel the old one; the leaked key itself is proof enough
        $ certbot revoke --cert-path old-cert.pem --key-path leaked.key --reason keycompromise
      `}
      <p>Interesting: whoever <b>has</b> the private key may revoke. So if you find someone else's key, you can do them a favour. But write to them first.</p>
    </div>
    <div class="block"><h3 class="block-title">🌡️ How bad is it?</h3>
      ${table(["Which key?", "What can Faker do?", "How bad"], [
        ["a server's, TLS 1.3", "play this server, if he gets in the middle. <b>Not</b> read old recordings, thanks to fresh keys for every connection", "🟠"],
        ["a wildcard", "the same for <b>every</b> subdomain", "🔴"],
        ["ACME account key", "fetch certificates, as long as he can also pass the domain proof", "🟠"],
        ["code signing", "make malware look like your program, on all your customers' machines", "🔴🔴"],
        ["issuing CA", "print passports for everybody below", "🔴🔴🔴"],
        ["root", "everything. Swap it on every single device", "💀"],
      ])}
    </div>
    ${quiz([
      { q: "What first?", opts: ["Revoke the old certificate", "Make and install a new key and certificate", "Delete the repository"], ok: 1, why: "Otherwise your own shop is closed. But then revoke right away." },
      { q: "You order a new certificate with the old CSR. Good?", row: true, opts: ["Yes", "No"], ok: 1, why: "The same key is in there. Faker would still have it." },
      { q: "You deleted the key from GitHub after two minutes. Is that enough?", row: true, opts: ["Yes", "No"], ok: 1, why: "It has been copied. Assume so, always." },
    ])}
    ${recap(["New key → install → revoke → investigate → close the hole.", "Deleting doesn't help. Public once, public for ever.", "Practise it on a quiet day. With a robot, the whole thing takes minutes."])}`,
  });

  PK.add({
    id: "quantum", part: "pro", level: 3, minutes: 9,
    title: "Quantum computers and passports",
    tag: "One day there'll be a machine that can work out Rooty's key. What then?",
    html: () => `
    <div class="split">
      <div>
        <p>RSA and elliptic curves rest on puzzles that are too hard for normal computers. For a big <b>quantum computer</b> they'd be easy. It doesn't exist yet. But we have to be finished <b>before</b> it comes.</p>
        <p>There are <b>two</b> separate problems, and one of them has nearly been solved. <span class="hl">The other one is called PKI.</span></p>
      </div>
      ${stage("quantum", "Two locks, two deadlines", "press a button")}
    </div>
    ${eli5(`<p>Someone's building a machine that can open every padlock in town. It isn't ready yet.</p><p>But thieves are already <b>collecting</b> locked boxes, for later. So we change the locks today. And the <b>stamps</b> have to be new before the machine runs, or it could stamp whatever it likes.</p>`, "🤖")}
    <div class="block"><h3 class="block-title">⚖️ Two problems</h3>
      ${table(["", "🔒 Keeping secrets", "✍️ Proving who you are"], [
        ["What's used", "key exchange", "signatures, certificates"],
        ["The danger", "record <b>today</b>, read <b>later</b>", "fake a passport, once the machine runs"],
        ["How urgent", "very: it's happening now", "must be ready in time. But swapping takes <b>years</b>"],
        ["The answer", "<code>X25519MLKEM768</code>", "ML-DSA, SLH-DSA, and for the web {{ch:mtc}}"],
        ["How far are we", "✅ switched on in all big browsers", "🚧 just beginning"],
      ])}
    </div>
    <div class="block"><h3 class="block-title">📦 The trouble: the new signatures are fat</h3>
      ${lab("size", "Pack the suitcase", "How big does a handshake get? Choose the algorithms")}
      <p>In a normal https greeting there are about <b>five signatures</b> and <b>two public keys</b>: leaf, intermediate, the two log receipts, and the server's own. Swap them all for ML-DSA, and it's well over <b>ten kilobytes</b>. That makes every connection slower, and some old network boxes can't cope with it at all.</p>
      <p>That's why Chrome has said: simply putting ML-DSA into ordinary certificates is <b>not</b> going to happen on the public web. Something smarter is needed.</p>
    </div>
    <div class="block"><h3 class="block-title">🧰 The new stamps</h3>
      ${term([
        ["ML-DSA", "The normal choice. Signature 2.4 to 4.6 KB. Standardised for certificates since October 2025 (RFC 9881).", "var(--n-green)"],
        ["SLH-DSA", "Rests only on hashes, so extremely trustworthy. But signatures of 8 to 50 KB. Good for roots and firmware (RFC 9909).", "var(--n-yellow)"],
        ["Composite", "An old and a new signature in one. Both must be right. For those who want braces and a belt (RFC 10073, November 2026).", "var(--n-blue)"],
        ["FN-DSA (Falcon)", "Small signatures, but tricky to build safely. The standard wasn't finished yet in December 2026.", "var(--n-pink)"],
      ])}
    </div>
    <div class="block"><h3 class="block-title">🗓️ By when?</h3>
      <p>The American standards body NIST wants RSA and elliptic curves phased out <b>from 2030</b> and gone <b>by 2035</b>. In December 2026 the NSA turned up the pressure: move <b>now</b>, don't wait. The reasons are explained in {{ch:algorithms}}.</p>
      ${steps([
        ["Switch on the key exchange", "<code>X25519MLKEM768</code>. Often a new version of the server is enough. Test: <code>openssl s_client … | grep group</code>"],
        ["Make the list", "Where are which keys? ({{ch:monitoring}})"],
        ["Get agile", "Everything that's renewed by a robot can be swapped in a week. Look for everything else."],
        ["Start with your own PKI", "There you make the rules. Set up an ML-DSA root next to the old one. Chrome has accepted such certificates from private CAs since version 150."],
        ["Watch out for things with a long life", "A device that'll be hanging on a wall until 2040 needs a root today that'll still be good in 2040."],
      ])}
    </div>
    ${quiz([
      { q: "Why is the key exchange more urgent than certificates?", opts: ["It's easier", "Today's recordings can be opened later", "Certificates are unimportant"], ok: 1, why: "A forged signature in 2040 can't fool anybody in 2026. An opened recording can still hurt." },
      { q: "Why not simply put ML-DSA into all website certificates?", opts: ["It's a secret", "About five fat signatures in every greeting are too much", "It's illegal in Europe"], ok: 1, why: "Over ten kilobytes before the first letter of the page." },
      { q: "Where can you start with ML-DSA certificates today?", row: true, opts: ["Public websites", "Your own private PKI"], ok: 1, why: "You decide there which root counts." },
    ])}
    ${recap(["Key exchange: record now, read later. The solution is already switched on.", "Certificates: new signatures are big, so the public web needs a new design.", "Your homework: a list, robots, and a test run in your own PKI."])}
    ${deeper([["Quantum-Safe Sketchbook", "../PQC-v2/index.html"], ["Qubit Sketchbook", "../quantum-computing/index.html"]])}`,
  });

  PK.add({
    id: "mtc", part: "pro", level: 3, minutes: 9,
    title: "Merkle Tree Certificates",
    tag: "The biggest rebuild in 30 years: one signature for a million passports.",
    html: () => `
    <div class="split">
      <div>
        <p>Today every certificate carries its own signatures. Fat ones, in future. So somebody asked: <b>why sign each one separately?</b></p>
        <p>The new idea: Izzy collects thousands of passports, ties them together with fingerprints into <b>one tree</b>, and signs <b>only the top</b>. The browsers fetch the top now and then, in the background. And the server only shows the <b>way</b> from its leaf to the top: a handful of fingerprints. Tiny!</p>
        <p>That's a <b>Merkle Tree Certificate</b>, or <b>MTC</b>. <span class="hl">Quantum-safe, and less than a third of the size you'd get by just swapping the algorithm.</span></p>
      </div>
      ${stage("mtc", "One signature for all", "press a button")}
    </div>
    ${eli5(`<p>The teacher doesn't have to sign 25 permission slips for the trip. She signs <b>one list</b> with all 25 names.</p><p>You just say: “I'm <b>number 12</b> on the list.” And the bus driver already has the list. 🚌</p>`, "🚌")}
    <div class="block"><h3 class="block-title">🔄 Old and new</h3>
      ${table(["", "Today", "With MTC"], [
        ["What's signed?", "every certificate", "the top of a tree with very many"],
        ["And the public log?", "separate: send it in, collect receipts", "<b>the tree is the log.</b> Issuing without logging is impossible"],
        ["What does the server send?", "certificate + intermediate + receipts", "certificate + a way to the top"],
        ["Signatures in the handshake", "about 5", "<b>1</b> in the best case: the server's own"],
        ["Who needs the top?", "nobody", "the browser, which fetches it in the background"],
      ])}
      ${bars([
        { label: "today, RSA 2048", v: 12, text: "1.8 KB", c: "var(--green)" },
        { label: "ML-DSA, old design", v: 100, text: "≈ 14.7 KB", c: "var(--red)" },
        { label: "ML-DSA, MTC", v: 29, text: "≈ 4.3 KB", c: "var(--teal)" },
      ], "Roughly, signatures and keys only: ML-DSA-44, and about 600 bytes for the way through the tree.")}
    </div>
    <div class="block"><h3 class="block-title">🏔️ Landmarks: what if my browser isn't up to date?</h3>
      ${tabs([
        { label: "Landmark: the short way", html: `<p>The CA regularly names certain tops as <b>landmarks</b>. Browsers collect those. If yours knows the landmark that the server's certificate belongs to, the way to it is enough. <b>No CA signature at all</b> in the greeting.</p>` },
        { label: "Standalone: the safe way", html: `<p>A brand-new certificate isn't below a landmark yet, or the browser was switched off for two weeks. Then the server shows the bigger version: the way <b>plus</b> signatures, from the CA and from at least one independent <b>co-signer</b> who watches over the tree. Larger, but it always works.</p>` },
      ])}
      <p>The server has both versions, and chooses the right one by what the browser says it knows. That's a job for your ACME robot: it'll fetch two files instead of one.</p>
    </div>
    <div class="block"><h3 class="block-title">🗓️ How far is it? <small>(17 December 2026)</small></h3>
      ${steps([
        ["The design", "At the IETF, in the “last call” of the working group: <i>draft-ietf-plants-merkle-tree-certs</i>. Not a finished standard yet."],
        ["The rules", "On 4 December Chrome published version 1.0 of its rules for a <b>new, separate list of roots</b> only for MTCs."],
        ["The issuers", "Let's Encrypt offers them in its <b>test environment</b>, and is aiming for early February 2027 for everybody. Short-lived ones only, with ML-DSA keys."],
        ["The plan", "Chrome had planned to open up in several steps during 2027, and says it wants to be faster now."],
      ])}
      <p class="muted">All of this is moving fast. Dates are plans, not promises.</p>
    </div>
    <div class="block"><h3 class="block-title">🙋 What do I have to do?</h3>
      ${dodont(["Run an ACME robot that's kept up to date. That's nearly everything", "Keep your web server up to date, as it has to be able to send two versions", "Get used to short-lived certificates"], ["Write your own code that expects “leaf + intermediate” for ever", "Pin intermediates or roots", "Switch off the old certificates: for years both will be needed side by side"])}
      <p>For your <b>private</b> PKI nothing changes. There, classic certificates with ML-DSA are just fine: your network can carry a few kilobytes more.</p>
    </div>
    ${quiz([
      { q: "What does the CA sign with an MTC?", opts: ["Every certificate separately", "Only the top of a tree", "Nothing at all"], ok: 1, why: "One signature for all of them together." },
      { q: "Why is there no separate log with MTCs?", opts: ["It was abolished", "The tree itself is the log", "Because of privacy"], ok: 1, why: "What isn't in the tree doesn't exist." },
      { q: "Your browser hasn't got the newest landmarks. What happens?", opts: ["Error page", "The server sends the bigger version with signatures", "You have to wait"], ok: 1, why: "The standalone version. Always works, just bigger." },
    ])}
    ${recap(["MTC: sign once, for a whole tree. The server only shows the way to the top.", "The public log is built in, and the signatures are quantum-safe.", "Still a draft (December 2026), but coming quickly. Best preparation: an up-to-date ACME robot."])}`,
  });

  PK.add({
    id: "decisions", part: "pro", level: 2, minutes: 8,
    title: "Decisions: a compass",
    tag: "Public or private? Wildcard? How long? Which key? Answers with reasons.",
    html: () => `
    <div class="split">
      <div>
        <p>You know all the pieces now. What remains is the question that's asked in every meeting: <b>“And what do we take?”</b></p>
        <p>“It depends” is a true answer, but not a helpful one. So here are <b>clear recommendations</b>, each with the case where they're wrong.</p>
      </div>
      ${stage("decisions", "The signpost", "press a button")}
    </div>
    ${eli5(`<p>Wellies or sandals? Look out of the window! ☔ → wellies. ☀️ → sandals. You don't need a list with 40 points. You need the <b>right question</b>.</p>`, "👢")}
    <div class="block"><h3 class="block-title">🧪 The adviser</h3>
      ${lab("advisor", "Four questions, one plan", "Answer, and get a recipe to take along")}
    </div>
    <div class="block"><h3 class="block-title">🧭 The big questions</h3>
      ${table(["Question", "Take this", "Unless…"], [
        ["Public or private CA?", "Do strangers need to trust it? <b>Public.</b> Only your own things? <b>Private.</b>", "few internal websites: public with DNS proof"],
        ["Run the CA yourself?", "<b>cloud CA</b> or <b>step-ca</b>", "you have rules that demand an HSM, or people who do nothing else"],
        ["How many levels?", "<b>two</b>: root and issuing", "a truly big company with separate countries or businesses"],
        ["One issuing CA or several?", "<b>one per purpose</b>: servers, people, devices", "everything fits on one whiteboard"],
        ["How long for servers?", "<b>30 to 90 days</b>", "programs in a cluster: hours. Devices without network: years, with a plan"],
        ["Which key?", "<b>ECDSA P-384</b>", "old clients: RSA 3072. Private and brave: ML-DSA"],
        ["Wildcard?", "<b>no</b>, one certificate per service", "a subdomain per customer"],
        ["Which domain proof?", "<b>http-01</b> on simple servers, <b>dns-01</b> for everything else", "your CA offers dns-persist-01: take it"],
        ["Revocation in your own PKI?", "<b>short lives</b> instead", "people's certificates: a CRL that's really checked"],
        ["Name constraints?", "<b>yes</b>, on every private issuing CA", "a very old program can't cope with them"],
      ])}
    </div>
    <div class="block"><h3 class="block-title">🚩 Warning signs in a design</h3>
      ${flips([
        { e: "📅", t: "“Valid for 10 years”", s: "for a server", c: "var(--n-red)", back: "Means: in ten years nobody will know how it was done, and everything stands still." },
        { e: "📧", t: "“The key comes by e-mail”", s: "or by chat", c: "var(--n-orange)", back: "Then it's no longer a secret. The key is made where it's used." },
        { e: "🧑‍💼", t: "“Bob takes care of that”", s: "only Bob", c: "var(--n-yellow)", back: "Bob goes on holiday. Or to another company. A robot and a team, please." },
        { e: "🪟", t: "“Root key on the CA server”", s: "online", c: "var(--n-pink)", back: "Then you don't have two levels, you only have two files." },
        { e: "🙈", t: "“We switch off the check in test”", s: "only there", c: "var(--n-purple)", back: "Sooner or later that line turns up in production. Give the test environment its own root instead." },
        { e: "📌", t: "“We pin the certificate”", s: "in the app", c: "var(--n-blue)", back: "With 47 days that's an outage with an announcement. If you must, pin your <b>own private</b> root, plus a spare." },
      ])}
    </div>
    ${quiz([
      { q: "A phone app talks to your own server. Which CA?", opts: ["Public CA, quite normally", "A private CA pinned in the app, with no spare", "Self-signed, check switched off"], ok: 0, why: "Simple and solid. Pin only if there's a very good reason." },
      { q: "How many levels does a private PKI for 200 people need?", row: true, opts: ["One", "Two", "Four"], ok: 1, why: "Offline root, online issuing CA." },
    ])}
    ${recap(["The first question is always: who has to trust it?", "Two levels, short lives, one certificate per service, a robot for everything.", "Every recommendation has its exception. Write down why you chose differently."])}`,
  });

  PK.add({
    id: "golden-rules", part: "pro", level: 1, minutes: 6,
    title: "The golden rules",
    tag: "Everything in this book on one page. To print out and tick off.",
    html: () => `
    <div class="split">
      <div>
        <p>You've come a long way! From a lady with a yellow badge to trees with a million passports.</p>
        <p>If you forget everything else, remember these three sentences:</p>
        <p>1. <span class="hl">Private keys never travel.</span><br>2. <span class="hl">Robots renew, people watch.</span><br>3. <span class="hl">Never switch off the check.</span></p>
      </div>
      ${stage("golden-rules", "Rooty's wisdom", "press a button")}
    </div>
    ${eli5(`<p>Keep your own key safe. Don't believe anybody just because they smile. And if you lose something, say so <b>straight away</b>. That works for certificates, and for nearly everything else too.</p>`, "💛")}
    <div class="block"><h3 class="block-title">🌐 For a website</h3>
      ${PK.checklist("web", [
        "An ACME robot fetches and renews, and the server reloads by itself",
        "The server sends the <b>full chain</b>, tested with curl or openssl",
        "New keys are ECDSA P-384 or RSA 3072",
        "<code>X25519MLKEM768</code> is switched on",
        "A CAA record names my CA and a spare one, with <code>accounturi</code> if possible",
        "Somebody checks the date from outside and raises the alarm at a quarter of the life left",
        "I get a message when a new certificate for my domain shows up in the logs",
        "My DNS account is protected by a hardware key or passkey",
        "I've tried out renewing <b>and</b> revoking once, on a quiet day",
      ])}
    </div>
    <div class="block"><h3 class="block-title">🏠 For your own PKI</h3>
      ${PK.checklist("own", [
        "The root is offline, and at least two people are needed to wake it",
        "Issuing CAs have <code>pathlen:0</code> and <b>name constraints</b>",
        "One issuing CA per purpose",
        "It's written down how the root gets onto every device, <b>and off again</b>",
        "Programs get certificates that live for hours or days, without people",
        "The certificate says who. A separate rule says what they may do",
        "The dates of root and intermediates are on the list, with an alarm years ahead",
        "Nobody uses <code>verify=False</code>, not even in test",
        "There's a plan for the day when a key leaks, and it's been practised",
        "A test root with ML-DSA already exists somewhere",
      ])}
    </div>
    <div class="block"><h3 class="block-title">🎓 And now?</h3>
      ${flow([{ e: "🏭", t: "Workshop", s: "run a whole CA right here", c: "var(--n-orange)" }, { e: "📋", t: "Cheat sheet", s: "every command on one page", c: "var(--n-yellow)" }, { e: "🏆", t: "Big quiz", s: "are you a stamp master?", c: "var(--n-green)" }])}
      <p><a class="btn accent" href="#/workshop">🏭 To the workshop</a> <a class="btn ghost" href="#/cheatsheet">📋 Cheat sheet</a> <a class="btn ghost" href="#/big-quiz">🏆 Big quiz</a></p>
    </div>
    ${recap(["Private keys never travel.", "Robots renew, people watch.", "Never switch off the check."])}`,
  });
})();
