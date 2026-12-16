/* Part 4 · Getting one for a website — ca-job, domain-proof, acme, lifetimes, caa, servers */
(function () {
  const { stage, eli5, flips, table, quiz, recap, term, comic, flow, seq, dodont, steps, tabs, lab, bars, deeper } = PK;

  PK.add({
    id: "ca-job", part: "get", level: 1, minutes: 7,
    title: "What a public CA does all day",
    tag: "Check, sign, write down, get checked. And all of that millions of times.",
    html: () => `
    <div class="split">
      <div>
        <p>A <b>public</b> CA is one that's in everybody's trust store. Let's Encrypt, Google Trust Services, DigiCert, Sectigo, GlobalSign and a few dozen more.</p>
        <p>Its job sounds tiny: <b>find out whether the name is yours, then sign</b>. But it does it for strangers, by robot, millions of times a day, and a single mistake can cost it its place in the book.</p>
        <p>It's an odd business: the most important product is <b>trust</b>, and by far the most popular one costs nothing.</p>
      </div>
      ${stage("ca-job", "The stamping hall", "press a button")}
    </div>
    ${eli5(`<p>The lady at the library gives out cards. She doesn't check whether you're <b>nice</b>. She checks whether you <b>live</b> where you say. Then: stamp, done, next please!</p>`, "🏛️")}
    <div class="block"><h3 class="block-title">🏅 DV, OV, EV: who looks how closely?</h3>
      ${table(["Kind", "What's checked", "By whom", "What the visitor sees"], [
        ["<b>DV</b> · domain validated", "that you control the domain", "a robot, in seconds", "🔒"],
        ["<b>OV</b> · organization validated", "plus: does the company exist?", "people, in days", "🔒 (company name deep in the details)"],
        ["<b>EV</b> · extended validation", "plus: lots of paperwork", "people, in days to weeks", "🔒 (the green bar has been gone since 2019)"],
      ])}
      <p>The encryption is <b>exactly the same</b> in all three. Browsers stopped showing the difference because nobody paid attention to it. For nearly every website DV is the right choice: free, automatic, and renewed while you sleep.</p>
    </div>
    <div class="block"><h3 class="block-title">📜 Who makes the rules?</h3>
      ${flow([{ e: "🤝", t: "CA/Browser Forum", s: "CAs and browser makers vote", c: "var(--n-yellow)" }, { e: "📕", t: "Baseline Requirements", s: "the rule book", c: "var(--n-blue)" }, { e: "🕵️", t: "Auditors", s: "look every year", c: "var(--n-orange)" }, { e: "🧭", t: "Root programs", s: "have the last word", c: "var(--n-green)" }])}
      ${flips([
        { e: "🔬", t: "Linting", s: "since 2025 a must", c: "var(--n-yellow)", back: "Before signing, a program checks the draft for mistakes. Every comma. Because what's been signed can't be unsigned." },
        { e: "🌍", t: "Several viewpoints", s: "MPIC", c: "var(--n-blue)", back: "The domain is checked from several places in the world at once. One hijacked route is no longer enough. {{ch:domain-proof}}" },
        { e: "📖", t: "Confessing in public", s: "incident reports", c: "var(--n-pink)", back: "A CA that makes a mistake must write publicly what, why, and how it'll never happen again. Wonderful reading!" },
        { e: "🚪", t: "Being thrown out", s: "distrust", c: "var(--n-red)", back: "Symantec (2018), Entrust (2024), eMudhra (2026)… Even the big ones fly. {{ch:disasters}}" },
      ], "g4")}
    </div>
    <div class="block"><h3 class="block-title">🆓 Free or paid?</h3>
      ${dodont(["Free + ACME for nearly all websites", "Have a <b>second</b> CA ready, in case the first one is down or thrown out", "Pay if you need support, OV/EV paperwork, or special contracts"], ["Pay for “stronger encryption”: there's no such thing", "Tie yourself to one CA with special tools", "Buy certificates by hand, once a year, in a web shop. Those days end in {{ch:lifetimes}}"])}
    </div>
    ${quiz([
      { q: "Is the encryption with an EV certificate stronger than with a free DV one?", row: true, opts: ["Yes", "No"], ok: 1, why: "Exactly the same. Only the paperwork differs." },
      { q: "What does a CA check for a DV certificate?", opts: ["Whether you're honest", "Whether you control the domain", "Whether your site is safe"], ok: 1, why: "Nothing else." },
    ])}
    ${recap(["A public CA checks who controls a name, and signs. Millions of times a day, by robot.", "DV, OV, EV: different paperwork, the same encryption.", "The rules come from the CA/Browser Forum. The browsers' root programs have the last word."])}`,
  });

  PK.add({
    id: "domain-proof", part: "get", level: 2, minutes: 9,
    title: "Prove it's yours",
    tag: "“If that's your house, put a red flag in the window.”",
    html: () => `
    <div class="split">
      <div>
        <p>Penny says: “<code>bakery.example</code> is mine!” Anybody can say that. So Izzy sets her a little task that <b>only the owner can do</b>.</p>
        <p>“Put a note with <code>7hQ2…</code> on your website.” Or: “Write it into your DNS.” Izzy goes and looks. It's there? Then she's in charge.</p>
        <p>It's called <b>domain control validation</b>. Every free certificate in the world hangs on this one test. <span class="hl">So that's also where attackers try their luck.</span></p>
      </div>
      ${stage("domain-proof", "A flag in the window", "press a button")}
    </div>
    ${eli5(`<p>“That's my house!” “Really? Then go in and switch the <b>kitchen light</b> on and off three times.” 💡💡💡</p><p>Whoever can do that has a key. That's proof enough.</p>`, "🏠")}
    <div class="block"><h3 class="block-title">🎯 The four tasks</h3>
      ${table(["Challenge", "Task", "Good for", "Not for"], [
        ["<b>http-01</b>", "put a file at <code>http://…/.well-known/acme-challenge/…</code>", "a normal web server; port 80 must be open", "wildcards, internal servers"],
        ["<b>dns-01</b>", "a TXT record at <code>_acme-challenge.…</code>, new every time", "<b>wildcards</b>, internal servers, many servers", "IP addresses; DNS without an API"],
        ["<b>tls-alpn-01</b>", "a special answer on port 443", "load balancers, big hosters", "wildcards"],
        ["🆕 <b>dns-persist-01</b>", "<b>one</b> record at <code>_validation-persist.…</code>, and it stays", "when your robot shouldn't hold the keys to your DNS", "CAs that don't offer it yet"],
      ])}
      ${lab("proof", "Which task fits?", "Six situations. Some have a trap")}
    </div>
    <div class="block"><h3 class="block-title">🆕 The record that stays</h3>
      <p>With dns-01 the robot must be able to change your DNS, again and again. If it's robbed, so is your whole domain. The new way turns it round: <b>you</b> write one line, once. It names the CA <b>and your account</b> there. From then on this account may fetch certificates.</p>
      ${$dns`
        ; every time something new: the robot needs access to your DNS
        _acme-challenge.bakery.example.      300   IN TXT  "gfj9Xq...Rg85nM"

        ; written once: names the CA and your account there
        _validation-persist.bakery.example.  3600  IN TXT  "authority.example; accounturi=https://authority.example/acct/123"
      `}
      <p class="muted">The rule book has allowed it since 2026. Google's CA offers it in production, Let's Encrypt so far in its test environment. The technical standard is in its last round at the IETF (December 2026).</p>
    </div>
    <div class="block"><h3 class="block-title">🌍 Looking from several windows: MPIC</h3>
      <p>Faker's trick: for a few minutes he bends the <b>route</b> on the internet (a BGP hijack). When Izzy comes to look at Penny's house, he ends up at Faker's, and there, of course, the flag is in the window.</p>
      <p>The answer: Izzy has <b>friends on several continents</b>, and they all look at the same time. Bending the whole internet at once is very hard.</p>
      ${lab("mpic", "Bend the route", "How many viewpoints does it take to notice the fox?")}
      <p>Since 15 December 2026 at least <b>five</b> remote viewpoints are compulsory, at least 500 km apart and in at least two regions of the world. One may disagree, two may not.</p>
    </div>
    <div class="block"><h3 class="block-title">🪦 On the way out</h3>
      ${table(["Until when", "What ends"], [
        ["15 March 2027", "proof by <b>telephone</b>"],
        ["15 March 2028", "proof by <b>e-mail</b> (“click this link at admin@…”)"],
      ], "Too easy to trick, and no robot can do it.")}
    </div>
    ${quiz([
      { q: "You want <code>*.bakery.example</code>. Which task?", row: true, opts: ["http-01", "dns-01", "tls-alpn-01"], ok: 1, why: "A star needs proof about the whole domain, so DNS." },
      { q: "What does looking from several places help against?", opts: ["Slow servers", "Hijacked routes on the internet", "Typing mistakes"], ok: 1, why: "Faker would have to fool all of them at once." },
      { q: "Who controls your DNS…", opts: ["…can get certificates for your domain", "…can only see your e-mails", "…can do nothing without your password"], ok: 0, why: "That's why DNS accounts need strong protection: a hardware key, and as few people as possible." },
    ])}
    ${recap(["You prove control with a small task: a file, a DNS record, or an answer on port 443.", "Wildcards need DNS. The new dns-persist-01 needs just one record, once.", "CAs look from several places in the world, so that a bent route isn't enough."])}`,
  });

  PK.add({
    id: "acme", part: "get", level: 2, minutes: 9,
    title: "ACME, the robot",
    tag: "Order, prove, fetch, install, repeat. No human needed.",
    html: () => `
    <div class="split">
      <div>
        <p>It used to go like this: fill in a form, pay, wait for an e-mail, copy files, forget about it, and a year later the site is down.</p>
        <p>In 2015 Let's Encrypt came and said: <b>a robot can do that</b>. The language it speaks with the CA is called <b>ACME</b> (RFC 8555), and today nearly every CA understands it.</p>
        <p>The robot itself is called an <b>ACME client</b>: Certbot, Caddy, acme.sh, lego, cert-manager, Traefik…</p>
      </div>
      ${stage("acme", "Acme on his rounds", "press a button")}
    </div>
    ${eli5(`<p>You have a robot that goes to the library <b>by itself</b>, shows your card, and swaps the books before they're due. You never pay a fine again, and you don't even know when it was there. 🤖📚</p>`, "🤖")}
    <div class="block"><h3 class="block-title">💬 What the two of them say</h3>
      ${seq({
        title: "One certificate, please",
        actors: [{ e: "🤖", n: "ACME client", c: "var(--n-purple)" }, { e: "🦫", n: "CA", c: "var(--n-orange)" }, { e: "🌐", n: "bakery.example", c: "var(--n-pink)" }],
        steps: [
          { f: 0, t: 1, l: "newAccount 🔑", n: "Only the first time. The account <b>is</b> a key pair. No password, no e-mail needed. Every later message is signed with it.", c: "var(--purple)" },
          { f: 0, t: 1, l: "newOrder: bakery.example", n: "“I'd like a certificate for this name.” You can also wish for a <b>profile</b>, such as <code>shortlived</code>.", c: "var(--purple)" },
          { f: 1, t: 0, l: "challenge: token 7hQ2…", n: "“Then prove it. Choose one of these tasks.”", c: "var(--orange)" },
          { f: 0, t: 2, l: "put file in place", n: "The robot puts the answer on the web server (or into DNS). The answer also contains the fingerprint of its account key, so nobody else can use it.", c: "var(--purple)" },
          { f: 0, t: 1, l: "“ready, have a look!”", n: "Now the CA knows it can come.", c: "var(--purple)" },
          { f: 1, t: 2, l: "GET /.well-known/… ×6", n: "It looks from several places in the world at once. It also reads the CAA record ({{ch:caa}}).", c: "var(--orange)" },
          { f: 0, t: 1, l: "finalize + CSR", n: "Proof accepted. The robot makes a <b>new key</b> and hands in its application.", c: "var(--purple)" },
          { at: 1, l: "sign + log", n: "Check for mistakes, write into the public logs, sign." },
          { f: 1, t: 0, l: "🪪 full chain", n: "Leaf plus intermediate. The robot installs both and tells the web server to load them. All of it took a few seconds.", c: "var(--orange)" },
        ],
      })}
    </div>
    <div class="block"><h3 class="block-title">🚀 Choose your robot</h3>
      ${tabs([
        { label: "Caddy", html: `<p>A web server with a robot built in. You write the name, it does the rest, renewing included.</p>${code({ lang: "nginx", title: "Caddyfile" })`
          bakery.example, www.bakery.example {
              root * /srv/bakery
              file_server
          }
        `}` },
        { label: "Certbot + nginx", html: `<p>The classic. It edits your nginx configuration and sets up a timer.</p>${$sh`
          $ sudo certbot --nginx -d bakery.example -d www.bakery.example
          $ sudo certbot renew --dry-run         # does renewing work? Try it NOW, not in 2 months
          $ systemctl list-timers | grep certbot   # is the alarm clock set?
        `}` },
        { label: "cert-manager", html: `<p>The robot for Kubernetes. The whole recipe is in {{ch:kubernetes}}.</p>` },
        { label: "Your own CA", html: `<p>ACME isn't only for Let's Encrypt! <b>step-ca</b>, Vault, AWS and others speak it as well. Then your internal servers renew just the same way. See {{ch:tools}}.</p>${$sh`
          $ certbot certonly --standalone -d shop.bakery.internal \
              --server https://ca.bakery.internal/acme/acme/directory
        `}` },
      ])}
    </div>
    <div class="block"><h3 class="block-title">⏰ When should the robot set off?</h3>
      <p>Old rule of thumb: when <b>a third</b> of the lifetime is left. With 90 days that's day 60, with 45 days it's day 30. Don't write “renew every 60 days” anywhere! That breaks as soon as certificates live 45 days.</p>
      <p>Better: <b>ARI</b> (RFC 9773). The robot <b>asks the CA</b>: “When should I come?” Normally it gets a relaxed date. But if the CA has to cancel something in a hurry, it says: “<b>Now!</b>” And the certificate is swapped before anyone notices.</p>
    </div>
    ${dodont(["Practise on the CA's <b>staging</b> server first: the real one has limits", "Reload the web server after renewing. A new file nobody loads doesn't help", "Keep the account key safe, and watch whether renewals really happen ({{ch:monitoring}})"], ["Renew everything at midnight on the first: choose a random minute", "Delete and order again when something doesn't work. You'll hit the limit and wait a week", "Count on reminder e-mails: Let's Encrypt stopped sending them in June 2025"])}
    ${quiz([
      { q: "What's the proof of identity for an ACME account?", opts: ["A password", "A key pair", "A passport photo"], ok: 1, why: "Every message is signed with the account key." },
      { q: "The robot has fetched a new certificate, but visitors still see the old one. Why?", opts: ["The CA is slow", "The web server hasn't reloaded it", "The browser is broken"], ok: 1, why: "It's read when starting. <code>nginx -s reload</code>, done." },
      { q: "What's ARI for?", opts: ["The CA tells the robot when to renew", "It makes keys smaller", "It shows adverts"], ok: 0, why: "ACME Renewal Information. Priceless when thousands of certificates must be cancelled." },
    ])}
    ${recap(["ACME = order, prove, hand in the CSR, fetch. Seconds, without people.", "Renew when a third of the life is left, or better: ask with ARI.", "Test renewal today, and make sure the server loads the new file."])}`,
  });

  PK.add({
    id: "lifetimes", part: "get", level: 2, minutes: 7,
    title: "From 5 years to 47 days",
    tag: "Why passports get shorter and shorter, and why that's good news. Mostly.",
    html: () => `
    <div class="split">
      <div>
        <p>You used to buy a certificate for <b>five years</b>, and forget about it. Then three. Two. One. Since March 2026 it's <b>200 days</b>, and in 2029 it'll be <b>47</b>.</p>
        <p>Why? Because a certificate says: “This <b>was</b> true when I looked.” Domains get sold. Keys get stolen. Rules get better. The older the paper, the less it's worth.</p>
        <p>And there's a second reason, spoken more quietly: <span class="hl">47 days is too much work by hand. So everybody finally builds a robot.</span></p>
      </div>
      ${stage("lifetimes", "The shrinking candle", "press a button")}
    </div>
    ${eli5(`<p>Milk has a date on it. Nobody wants milk that's good for <b>five years</b>. That would be strange milk. 🥛</p><p>Fresh every week is better. Especially if the milkman comes by himself.</p>`, "🥛")}
    <div class="block"><h3 class="block-title">📅 The timetable</h3>
      ${table(["Issued from", "Public website certificate, at most", "Domain proof may be reused for"], [
        ["until 14 March 2026", "398 days", "398 days"],
        [{ t: "<b>15 March 2026</b> (now)", c: "" }, "<b>200 days</b>", "200 days"],
        ["15 March 2027", "<b>100 days</b>", "100 days"],
        ["15 March 2029", "<b>47 days</b>", "<b>10 days</b>"],
      ], "Decided in April 2025 by the CA/Browser Forum, without a single vote against (ballot SC-081). It counts for DV, OV and EV alike.")}
      ${bars([
        { label: "before 2015", v: 100, text: "5 years", c: "var(--red)" },
        { label: "2018", v: 45, text: "825 days", c: "var(--orange)" },
        { label: "2020", v: 22, text: "398 days", c: "var(--yellow)" },
        { label: "2026", v: 11, text: "200", c: "var(--lime)" },
        { label: "2027", v: 6, text: "100", c: "var(--green)" },
        { label: "2029", v: 3.5, text: "47", c: "var(--teal)" },
      ])}
      <p><b>Let's Encrypt</b> goes ahead: today 90 days, from <b>10 February 2027</b> 64 days, from <b>16 February 2028</b> 45. Those who want can have 45 days now (<code>tlsserver</code>), or about 6 (<code>shortlived</code>).</p>
      <p>Why such an odd number as 47? One long month (31) + half a month (15) + one day of slack.</p>
    </div>
    <div class="block"><h3 class="block-title">🧪 What does that mean for you?</h3>
      ${lab("life", "The renewal calculator", "How many certificates do you have, and who changes them?")}
    </div>
    <div class="block"><h3 class="block-title">🏠 And my own CA?</h3>
      <p>These rules are for <b>public</b> CAs. In your own PKI you decide. But the reasons are the same! Good habits: servers 30 to 90 days, programs in a cluster <b>hours</b>, intermediates 3 to 5 years, the root 10 to 20.</p>
    </div>
    ${quiz([
      { q: "How long may a public certificate issued in April 2027 live?", row: true, opts: ["398 days", "200 days", "100 days"], ok: 2, why: "From 15 March 2027 it's 100." },
      { q: "Your certificate was issued on 1 March 2027, for 200 days. What happens on 15 March?", opts: ["It becomes invalid", "Nothing: what counts is the day it was issued", "It costs extra"], ok: 1, why: "The rule counts for new ones." },
      { q: "What's the best preparation?", opts: ["Buy one quickly that lasts longer", "Automate now, while it's still relaxed", "Hire more people"], ok: 1, why: "At 47 days you'd be renewing eight to twelve times a year, for every single one." },
    ])}
    ${recap(["Public certificates: 200 days now, 100 from March 2027, 47 from March 2029.", "Short lives make stolen keys and old mistakes harmless sooner.", "By hand it can't be done any more. That's on purpose."])}`,
  });

  PK.add({
    id: "caa", part: "get", level: 2, minutes: 7,
    title: "The note on the door: CAA",
    tag: "“Only Izzy may make passports for this house.” One line of DNS.",
    html: () => `
    <div class="split">
      <div>
        <p>There are dozens of public CAs. Each of them may sign for <code>bakery.example</code>. Penny uses only one. So why should the other ones be allowed?</p>
        <p>She hangs a note on her door: <b>CAA</b>, certification authority authorization. A tiny DNS record: “<b>Only these.</b>”</p>
        <p>Every public CA <b>must</b> read it before signing. <span class="hl">It costs nothing, takes two minutes, and most domains still don't have one.</span></p>
      </div>
      ${stage("caa", "The note on the door", "press a button")}
    </div>
    ${eli5(`<p>On the biscuit tin there's a note: “<b>Only Grandma</b> may give out biscuits.” Uncle Tom reads it and puts the tin back. He doesn't even need to ask.</p>`, "🍪")}
    <div class="block"><h3 class="block-title">✍️ How to write it</h3>
      ${$dns`
        ; only Let's Encrypt may issue, and only for this one account, only by DNS proof
        bakery.example.   3600  IN CAA  0 issue "letsencrypt.org; accounturi=https://acme-v02.api.letsencrypt.org/acme/acct/123; validationmethods=dns-01"

        ; nobody may issue wildcards
        bakery.example.   3600  IN CAA  0 issuewild ";"

        ; please tell me if somebody tries
        bakery.example.   3600  IN CAA  0 iodef "mailto:security@bakery.example"
      `}
      ${table(["Word", "Meaning"], [
        ["<code>issue</code>", "who may issue certificates. <code>\";\"</code> means: nobody"],
        ["<code>issuewild</code>", "the same for wildcards. If it's missing, <code>issue</code> counts"],
        ["<code>iodef</code>", "where to report attempts (few CAs do it)"],
        ["<code>accounturi=</code>", "only <b>this account</b> at the CA. Stops Faker from using the same CA. Compulsory for all CAs from 15 March 2027"],
        ["<code>validationmethods=</code>", "only this kind of proof"],
      ])}
    </div>
    <div class="block"><h3 class="block-title">🧪 May they or may they not?</h3>
      ${lab("caa", "The note reader", "Change the records and the question, and watch the CA climb the stairs")}
      <p>The CA starts at the full name and <b>climbs up</b> until it finds a note: <code>a.shop.bakery.example</code> → <code>shop.bakery.example</code> → <code>bakery.example</code>. The first one it finds counts, the ones above don't any more. No note anywhere = everybody may.</p>
    </div>
    <div class="block"><h3 class="block-title">🔏 And who protects the DNS?</h3>
      <p>The note is only as good as the DNS it hangs in. <b>DNSSEC</b> signs DNS answers, with its own little chain of trust. Since <b>15 March 2026</b> public CAs must check DNSSEC if a domain has it. If the signature is wrong, they may not issue.</p>
      ${dodont(["Set CAA for all your domains, including the parked ones (with <code>\";\"</code>)", "Name your backup CA as well, before you need it", "Add <code>accounturi</code> if your CA supports it"], ["Forget that your cloud or CDN fetches certificates too. Otherwise renewal will fail some day", "Think that browsers check CAA. Only CAs do, when issuing", "Believe it helps while somebody controls your DNS. He simply takes the note down"])}
    </div>
    ${quiz([
      { q: "Who reads the CAA record?", row: true, opts: ["The browser", "The CA, before issuing", "The server"], ok: 1, why: "For browsers it doesn't exist." },
      { q: "<code>shop.bakery.example</code> has a CAA record of its own, and so does <code>bakery.example</code>. Which one counts for the shop?", opts: ["Both", "The one at the shop", "The one further up"], ok: 1, why: "The first one found when climbing." },
      { q: "There's no CAA record anywhere. Who may issue?", opts: ["Nobody", "Every public CA", "Only Let's Encrypt"], ok: 1, why: "That's the way it's been from the beginning." },
    ])}
    ${recap(["CAA says which CAs may issue for your domain. One line of DNS.", "CAs climb from the full name upwards. The first note counts.", "<code>accounturi</code> ties it to your account. DNSSEC protects the note itself."])}`,
  });

  PK.add({
    id: "servers", part: "get", level: 2, minutes: 8,
    title: "Setting up the server",
    tag: "Two files, five lines, and three mistakes nearly everybody makes.",
    html: () => `
    <div class="split">
      <div>
        <p>The certificate is there. Now the server has to <b>show</b> it. That takes two files:</p>
        <p>📜 <code>fullchain.pem</code>: leaf + intermediate, for everybody to see.<br>🔴 <code>privkey.pem</code>: the key. Only the server may read it.</p>
        <p>And then a few lines of configuration. The order in the chain matters: <span class="hl">leaf first, then the one who signed it, and so on up</span>. The root stays at home.</p>
      </div>
      ${stage("servers", "Hanging up the passport", "press a button")}
    </div>
    ${eli5(`<p>If you show your season ticket at the pool, show the <b>front</b>. And don't hand over your house key at the same time. 🔑🙈</p>`, "🎟️")}
    <div class="block"><h3 class="block-title">⚙️ Copy and adapt</h3>
      ${tabs([
        { label: "nginx", html: `${$nginx`
          server {
              listen 443 ssl;
              server_name bakery.example www.bakery.example;

              ssl_certificate     /etc/ssl/bakery/fullchain.pem;   # NOT cert.pem!
              ssl_certificate_key /etc/ssl/bakery/privkey.pem;
              ssl_protocols       TLSv1.2 TLSv1.3;

              location / { proxy_pass http://localhost:8080; }
          }

          server {                                                  # send http visitors to https
              listen 80;
              server_name bakery.example www.bakery.example;
              location /.well-known/acme-challenge/ { root /var/www/acme; }
              location / { return 301 https://$host$request_uri; }
          }
        `}` },
        { label: "Caddy", html: `${code({ lang: "nginx", title: "Caddyfile" })`
          bakery.example, www.bakery.example {
              reverse_proxy localhost:8080
          }
          # certificate, renewal, redirect, modern settings: all included
        `}` },
        { label: "Go", html: `${code({ lang: "go", title: "main.go" })`
          // reads the file again on every handshake, so a renewed certificate is used at once
          cfg := &tls.Config{
              GetCertificate: func(*tls.ClientHelloInfo) (*tls.Certificate, error) {
                  c, err := tls.LoadX509KeyPair("fullchain.pem", "privkey.pem")
                  return &c, err
              },
          }
          srv := &http.Server{Addr: ":443", Handler: mux, TLSConfig: cfg}
          log.Fatal(srv.ListenAndServeTLS("", ""))
        `}<p class="muted">For lots of traffic, keep it in memory and look at the file once a minute.</p>` },
        { label: "Cloud / CDN", html: `<p>Load balancers and CDNs usually do it all themselves: say which name, set the DNS record they ask for, done. <b>Leave that record in place</b>: they need it for renewing.</p>` },
      ])}
    </div>
    <div class="block"><h3 class="block-title">✅ Check it like a stranger</h3>
      ${$sh`
        # does it work for a program that knows nothing yet?
        $ curl -sSI https://bakery.example | head -1
        HTTP/2 200

        # which chain do I really send? There must be at least two entries
        $ openssl s_client -connect bakery.example:443 -servername bakery.example </dev/null 2>/dev/null \
            | grep -E "s:|i:|Verif|group"
         0 s:CN=bakery.example
           i:C=US, O=Let's Encrypt, CN=YE1
         1 s:C=US, O=Let's Encrypt, CN=YE1
           i:C=US, O=ISRG, CN=Root YE
        Negotiated TLS1.3 group: X25519MLKEM768
        Verification: OK
      `}
      <p>The line with <code>X25519MLKEM768</code> is good news: the key exchange is already protected against quantum computers. Most new servers can do it without any setting.</p>
    </div>
    <div class="block"><h3 class="block-title">🕳️ The three classic holes</h3>
      ${comic([
        { e: "🔗 ❌", say: "Works for me!", t: "<b>Intermediate missing.</b> Browsers cope, apps don't. Use <code>fullchain.pem</code>." },
        { e: "🤖 💤", say: "Renewed!", t: "<b>Not reloaded.</b> The new file lies there, the server still shows the old one. Set up a reload hook." },
        { e: "🔑 👀", say: "-rw-rw-rw-", t: "<b>Key readable by all.</b> <code>chmod 600</code>, and never in a backup without a lock on it." },
      ])}
      <p>For fine-tuning there's Mozilla's <i>SSL Configuration Generator</i>: choose your server, copy the result. And switch on <b>HSTS</b> once everything runs, so that browsers never try it without a lock again.</p>
    </div>
    ${quiz([
      { q: "Which file belongs in <code>ssl_certificate</code>?", row: true, opts: ["cert.pem", "fullchain.pem", "privkey.pem"], ok: 1, why: "Leaf + intermediate." },
      { q: "In which order?", opts: ["Root, intermediate, leaf", "Leaf, intermediate", "It doesn't matter"], ok: 1, why: "Your own first, then upwards. Without the root." },
    ])}
    ${recap(["<code>fullchain.pem</code> for everybody, <code>privkey.pem</code> only for the server.", "Reload after every renewal, automatically.", "Test with curl or openssl, not just with your browser."])}`,
  });
})();
