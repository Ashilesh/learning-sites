/* Part 3 · How it gets checked — validate, trust-stores, errors, cross-signing, revocation, ct */
(function () {
  const { stage, eli5, flips, table, quiz, recap, term, comic, flow, seq, dodont, tabs, stepper, lab, deeper } = PK;

  PK.add({
    id: "validate", part: "check", level: 2, minutes: 9,
    title: "What the guard checks",
    tag: "Eight questions in a few milliseconds. One “no” is enough.",
    html: () => `
    <div class="split">
      <div>
        <p>You type an address. Before the first picture appears, Sniff has already worked through a whole list. He's fast, he's never in a good mood, and he makes no exceptions.</p>
        <p>The official name is <b>path validation</b> (RFC 5280). It sounds dry, but it's really a set of simple questions. <span class="hl">Every one of them is there because somebody once cheated with exactly that.</span></p>
      </div>
      ${stage("validate", "Sniff at work", "press a button")}
    </div>
    ${eli5(`<p>At the swimming pool the lifeguard looks at your season ticket: Is it <b>real</b>? Is it <b>yours</b>? Is it <b>still valid</b>? Is it for <b>this pool</b>? Has it been <b>reported lost</b>?</p><p>Four times yes and one no means: you stay outside.</p>`, "🏊")}
    <div class="block"><h3 class="block-title">🧪 Break it yourself</h3>
      <p>This is a real chain, with real signatures, checked by a real (small) validator. Choose something to break, and see which question catches it.</p>
      ${lab("validator", "The checkpoint", "Press as many troublemakers as you like")}
    </div>
    <div class="block"><h3 class="block-title">📋 The eight questions</h3>
      ${table(["Question", "How", "What it stops"], [
        ["1. Is there a <b>path</b> to a root I know?", "issuer name and key id lead from link to link", "homemade roots"],
        ["2. Is every <b>signature</b> real?", "the public key of the link above checks it", "changed contents"],
        ["3. Is it <b>valid today</b>?", "all certificates in the chain, not just the first", "forgotten old ones"],
        ["4. Was everybody <b>allowed to sign</b>?", "<code>CA:TRUE</code>, <code>keyCertSign</code>, path length", "ordinary certificates playing CA"],
        ["5. Is it <b>for this job</b>?", "<code>extendedKeyUsage</code>", "a mail certificate on a web server"],
        ["6. Is the <b>name</b> right?", "the address against the SAN list", "Faker's own real certificate"],
        ["7. Is the issuer <b>allowed this name</b>?", "name constraints", "a small company CA signing for a bank"],
        ["8. Has it been <b>cancelled</b>?", "revocation lists ({{ch:revocation}})", "stolen keys"],
        ["Bonus: is it in the <b>public diary</b>?", "SCT receipts ({{ch:ct}})", "secretly issued certificates"],
      ])}
      <p>And then one more thing, which isn't in the certificate at all: the server has to <b>sign the conversation</b> with its private key. Without that, all the rest would only prove that somebody owns a copy.</p>
    </div>
    <div class="block"><h3 class="block-title">👩‍💻 If you write programs</h3>
      <p>Good news: you don't have to build any of this. Every language has it ready. You just mustn't <b>switch it off</b>.</p>
      ${code({ lang: "go", title: "right in Go: give it your root, change nothing else" })`
        pool := x509.NewCertPool()
        pool.AppendCertsFromPEM(rootPEM)          // your own root, if you have a private CA

        client := &http.Client{Transport: &http.Transport{
            TLSClientConfig: &tls.Config{RootCAs: pool},
        }}
        // NEVER: InsecureSkipVerify: true
      `}
      ${table(["If you see this in code…", "…it means"], [
        ["<code>InsecureSkipVerify: true</code> (Go)", "let every fox in"],
        ["<code>verify=False</code> (Python)", "let every fox in"],
        ["<code>rejectUnauthorized: false</code> (Node.js)", "let every fox in"],
        ["a <code>TrustManager</code> with empty methods (Java)", "let every fox in, with more typing"],
      ])}
    </div>
    ${quiz([
      { q: "The signature fits, the date fits, the name fits. But the issuer has <code>CA:FALSE</code>. Result?", row: true, opts: ["Welcome in", "Refused"], ok: 1, why: "One no is enough." },
      { q: "A program fails because of a certificate. What's the right reaction?", opts: ["Turn the check off", "Find out which question says no, and fix that", "Try again tomorrow"], ok: 1, why: "Usually it's a missing intermediate or a missing root." },
      { q: "Why does the intermediate's date count too?", opts: ["It doesn't", "Because every link must be valid", "Because of the tax office"], ok: 1, why: "An expired intermediate takes everything below it along." },
    ])}
    ${recap(["Path, signatures, dates, permission, purpose, name, constraints, revocation. One no = outside.", "Afterwards the server still has to prove that it has the private key.", "Never switch the check off in code. Give the program the right root instead."])}`,
  });

  PK.add({
    id: "trust-stores", part: "check", level: 2, minutes: 8,
    title: "Sniff's little book: trust stores",
    tag: "Who decides whom the whole world trusts? Surprisingly few people.",
    html: () => `
    <div class="split">
      <div>
        <p>On your device there's a list of roots. Somewhere around 150 of them. You've never looked at it, and yet it decides <b>whom your phone believes</b>.</p>
        <p>The list comes from a handful of <b>root programs</b>: Mozilla, Google Chrome, Apple and Microsoft. Whoever wants to be on it has to be audited every year, follow hundreds of rules, and confess mistakes in public.</p>
        <p><span class="hl">Every single one of them could issue a certificate for <i>any</i> website.</span> That's why they're watched so closely.</p>
      </div>
      ${stage("trust-stores", "The book of stamps", "press a button")}
    </div>
    ${eli5(`<p>Mum has written a list for the babysitter: “These people may ring the bell: Grandma, Uncle Tom, Mrs Miller.” Anyone else stays outside, however nicely they smile.</p><p>Now imagine somebody <b>secretly writes a name on the list</b>…</p>`, "📒")}
    <div class="block"><h3 class="block-title">🧪 You're the babysitter</h3>
      ${lab("trust", "Edit the trust store", "Switch roots on and off and watch who gets in")}
    </div>
    <div class="block"><h3 class="block-title">📍 Where are these lists?</h3>
      ${table(["Who", "Which list", "How to add your own root"], [
        ["Chrome, Edge", "its own list, plus the roots <b>you</b> added to the system", "through the system"],
        ["Firefox", "Mozilla's list, plus the system's extra ones", "through the system or in the settings"],
        ["macOS, iPhone", "Apple's list", "Keychain, or a profile from the company"],
        ["Windows", "Microsoft's list", "group policy, <code>certlm.msc</code>"],
        ["Debian, Ubuntu", "Mozilla's, as the package <code>ca-certificates</code>", "copy to <code>/usr/local/share/ca-certificates/</code>, then <code>update-ca-certificates</code>"],
        ["Java", "its own file, <code>cacerts</code>", "<code>keytool -importcert</code>"],
        ["Python (requests)", "the package <code>certifi</code>", "<code>REQUESTS_CA_BUNDLE=…</code>"],
        ["Node.js", "a built-in list", "<code>NODE_EXTRA_CA_CERTS=…</code>"],
        ["containers", "<b>often none at all!</b>", "install <code>ca-certificates</code> in the image"],
      ])}
      <p>That's why a site can work in the browser and fail in your program: <b>they have different little books.</b> “It works in Chrome” says nothing about your Java service.</p>
    </div>
    <div class="block"><h3 class="block-title">🧹 The rules get stricter</h3>
      ${term([
        ["Roots get old", "Chrome throws out every root whose key is older than <b>15 years</b>, step by step since April 2026.", "var(--n-yellow)"],
        ["Two are enough", "From 15 September 2027: at most <b>two</b> roots per company in Chrome.", "var(--n-blue)"],
        ["One job per family", "Roots for websites may be used for websites only. Not for e-mail, not for client certificates.", "var(--n-green)"],
        ["Robots are a must", "From 15 March 2027 every CA in Chrome must offer automatic issuing.", "var(--n-purple)"],
      ])}
    </div>
    <div class="block"><h3 class="block-title">⚠️ A foreign root is a master key</h3>
      ${dodont(["Know which extra roots are on your company's devices, and why", "Limit your own root with <b>name constraints</b>", "Update the lists: they travel with the system and with your container images"], ["Install a root because some app or Wi-Fi asks you to", "Share one test root with the whole team, key included", "Pin your app to a single public root. They get swapped more and more often"])}
      <p>In 2015 a laptop maker shipped a program called <b>Superfish</b>. It put its own root on every machine, with <b>the same private key everywhere</b>. Somebody read out the key, and could from then on play any website for all those laptops.</p>
    </div>
    ${quiz([
      { q: "Who decides which CAs your browser trusts?", opts: ["The police", "The root programs of the browser and system makers", "The website you visit"], ok: 1, why: "Mozilla, Chrome, Apple and Microsoft above all." },
      { q: "A site works in Chrome, but your container says “unknown authority”. First guess?", opts: ["The site is broken", "The container has no (or an old) trust store", "Chrome is lying"], ok: 1, why: "Minimal images often come without <code>ca-certificates</code>." },
      { q: "A hotel Wi-Fi asks you to install a certificate. You…", row: true, opts: ["install it", "refuse"], ok: 1, why: "It could then read along with every website you visit." },
    ])}
    ${recap(["The trust store is the list of roots you believe. Four big root programs write it.", "Every program may have a different one. That explains half of all “works for me” riddles.", "Adding a root = handing over a master key. Think twice."])}`,
  });

  PK.add({
    id: "errors", part: "check", level: 2, minutes: 8,
    title: "Error pages, decoded",
    tag: "“Your connection is not private.” And now? A little doctor's handbook.",
    html: () => `
    <div class="split">
      <div>
        <p>Nobody reads error pages. Pity, because certificate errors are among the most <b>honest</b> ones there are: they tell you exactly which question said no.</p>
        <p>There are only about <b>seven</b> that really turn up. After this chapter you'll know them all, and what to do about each of them.</p>
      </div>
      ${stage("errors", "The certificate hospital", "press a button")}
    </div>
    ${eli5(`<p>“It hurts!” doesn't help the doctor much. “My <b>left knee</b> hurts, <b>since yesterday</b>” helps a lot.</p><p>An error code is the sentence with the left knee.</p>`, "🩺")}
    <div class="block"><h3 class="block-title">🧪 You're the doctor</h3>
      ${lab("doctor", "The waiting room", "Seven patients. Find the right cure for each")}
    </div>
    <div class="block"><h3 class="block-title">📖 The handbook</h3>
      ${table(["Chrome says", "OpenSSL says", "What's wrong", "Cure"], [
        ["<code>ERR_CERT_DATE_INVALID</code>", "<code>certificate has expired</code>", "too old, or the clock is wrong", "renew it, and find out why the robot didn't"],
        ["<code>ERR_CERT_COMMON_NAME_INVALID</code>", "<code>hostname mismatch</code>", "the address isn't in the SAN", "new certificate with the right names, or fix the address"],
        ["<code>ERR_CERT_AUTHORITY_INVALID</code>", "<code>unable to get local issuer certificate</code>", "no path to a known root", "server: send the <b>intermediate</b>. Private CA: hand out the root"],
        ["(the same)", "<code>self-signed certificate</code>", "signed by itself", "get a real one, or trust exactly this one on purpose"],
        ["<code>ERR_CERT_REVOKED</code>", "<code>certificate revoked</code>", "it was cancelled", "new key, new certificate, at once"],
        ["<code>ERR_CERTIFICATE_TRANSPARENCY_REQUIRED</code>", "(doesn't check)", "not in the public logs", "ask your CA"],
        ["<code>ERR_SSL_PROTOCOL_ERROR</code>", "<code>wrong version number</code>", "not a certificate problem at all!", "usually plain HTTP on that port"],
        ["<code>ERR_BAD_SSL_CLIENT_AUTH_CERT</code>", "<code>certificate required</code>", "the server wants a certificate from <b>you</b>", "{{ch:mtls}}"],
      ])}
    </div>
    <div class="block"><h3 class="block-title">🔎 Finding out in one command</h3>
      ${$sh`
        # the whole truth about a server: chain, verdict, name
        $ openssl s_client -connect shop.example:443 -servername shop.example \
            -verify_hostname shop.example </dev/null 2>/dev/null | grep -E "s:|i:|Verif"

        # when does it run out?
        $ openssl s_client -connect shop.example:443 -servername shop.example </dev/null 2>/dev/null \
            | openssl x509 -noout -enddate -checkend 864000     # 864000 s = 10 days
      `}
    </div>
    <div class="block"><h3 class="block-title">👻 The meanest one: the missing intermediate</h3>
      ${flow([{ e: "🖥️", t: "Server", s: "sends only the leaf", c: "var(--n-red)" }, { e: "🌐", t: "Chrome on a laptop", s: "fetches or remembers the rest: ✅", c: "var(--n-green)" }, { e: "📱", t: "An app, curl, Java", s: "doesn't: ❌", c: "var(--n-red)" }], "“But it works for me!” That's why this mistake is found so late.")}
      <p>Browsers are kind: they know many intermediates already, or fetch them from the address in the certificate. Programs mostly aren't. The cure is always the same: the server must send <code>fullchain.pem</code> instead of <code>cert.pem</code>.</p>
    </div>
    ${quiz([
      { q: "Works in the browser, fails with <code>curl</code>: “unable to get local issuer certificate”.", opts: ["The server isn't sending the intermediate", "The domain has expired", "curl is too old"], ok: 0, why: "Number one worldwide. Install the full chain." },
      { q: "All certificates on earth have suddenly “expired”, but only on one device.", opts: ["A world-wide attack", "The device's clock is wrong", "The battery is empty"], ok: 1, why: "(Because the battery <i>was</i> empty.)" },
      { q: "<code>wrong version number</code>. What's going on?", opts: ["The certificate is too new", "There's probably plain HTTP on the other side, no TLS", "The chain is too long"], ok: 1, why: "Wrong port, usually." },
    ])}
    ${recap(["The error code tells you which of the questions failed.", "Missing intermediate: works in browsers, fails in programs. Send the full chain.", "<code>openssl s_client</code> is your stethoscope."])}`,
  });

  PK.add({
    id: "cross-signing", part: "check", level: 3, minutes: 7,
    title: "Two roads to the top: cross-signing",
    tag: "How a newborn root gets trusted by phones that have never heard of it.",
    html: () => `
    <div class="split">
      <div>
        <p>Imagine you start a new CA today. Perfect key, perfect vault. The trouble: <b>no phone in the world knows you</b>. Getting into all the trust stores takes years, and old devices will <b>never</b> get an update.</p>
        <p>The trick: an <b>old, known</b> root signs your new root as well. Now there are <b>two certificates for the same key</b>. New phones take the short road. Old phones take the long one, via the old friend.</p>
      </div>
      ${stage("cross-signing", "Two roads, one key", "press a button")}
    </div>
    ${eli5(`<p>You're new at school. Nobody knows you. But the big girl from class 4, whom everybody knows, says: “She's with me!” 🤝</p><p>After a year everybody knows you anyway, and you don't need her any more.</p>`, "🎒")}
    <div class="block"><h3 class="block-title">🔑 A CA is a name and a key</h3>
      <p>This sounds like hair-splitting, but it explains a lot: a <b>CA is not a certificate</b>. It's a <b>name plus a key</b>. There may be several certificates for it:</p>
      ${table(["Certificate", "Subject", "Key", "Signed by", "For whom"], [
        ["self-signed", "Root YE", "🔑 A", "Root YE itself", "those who already know it"],
        ["cross-signed", "Root YE", "🔑 A", "ISRG Root X2", "those who only know the older one"],
      ])}
      <p>A signature made with key A fits <b>both</b>. So the browser may choose its road. That's called <b>path building</b>, and good browsers try several until one works.</p>
    </div>
    <div class="block"><h3 class="block-title">💥 When the old friend expires</h3>
      ${stepper({ title: "Two real stories", steps: [
        { note: "<b>30 May 2020.</b> The old root <i>AddTrust</i> runs out. Servers were still sending the long road, via AddTrust, although the short one had been in every trust store for ages." },
        { note: "Browsers shrug: “Expired? Then I'll take the other road.” But <b>old OpenSSL 1.0</b> programs only ever tried the road they were shown. They fell over, all over the world, on a Saturday." },
        { note: "<b>30 September 2021.</b> The same play with Let's Encrypt: the old friend <i>DST Root CA X3</i> expires. Most people noticed nothing. Old phones, old game consoles and old servers did." },
        { note: "The lesson: <b>test with old clients</b>, only send the links that are needed, and keep your software fresh enough to look for another road by itself." },
      ] })}
    </div>
    <div class="block"><h3 class="block-title">🧰 When you'll need this yourself</h3>
      ${flips([
        { e: "🔁", t: "Your own root gets old", s: "private PKI", c: "var(--n-yellow)", back: "Make the new root <b>years</b> before the old one ends. Let the old one sign the new one. Hand out the new one at leisure." },
        { e: "🏢🤝🏢", t: "Two companies merge", s: "bridge", c: "var(--n-blue)", back: "Instead of installing a root on 50,000 devices, the two CAs sign each other. With name constraints, please!" },
        { e: "⚛️", t: "Moving to post-quantum", s: "mixed chains", c: "var(--n-purple)", back: "Old clients follow the RSA road, new ones the ML-DSA road. Same trick, new algorithms." },
      ])}
    </div>
    ${quiz([
      { q: "What's cross-signing good for?", opts: ["It makes signatures stronger", "A known root vouches for a new one, so that old devices trust it too", "It saves electricity"], ok: 1, why: "“She's with me!”" },
      { q: "Can there be two valid certificates for the same CA key?", row: true, opts: ["Yes", "No"], ok: 0, why: "A CA is a name plus a key. The certificates are just papers about it." },
    ])}
    ${recap(["Cross-signing = an old root vouches for a new one. Two roads for the same key.", "Clients look for a road that works. Old programs often try only one.", "Roots expire as well. Plan the change years ahead."])}`,
  });

  PK.add({
    id: "revocation", part: "check", level: 2, minutes: 9,
    title: "Cancelled! Revocation",
    tag: "How do you call back a passport that's already out in the world? Not easily.",
    html: () => `
    <div class="split">
      <div>
        <p>Faker has stolen Penny's private key. Her certificate is valid for another 40 days. <b>On paper it's still perfect!</b></p>
        <p>Penny tells Izzy: “Cancel it!” Izzy writes the number on a list. But how does Sniff hear about it, before he lets Faker in?</p>
        <p>The internet has argued about this question for 25 years. In the end the winner was: <span class="hl">let certificates live so briefly that you hardly need to cancel them.</span></p>
      </div>
      ${stage("revocation", "The list of lost passports", "press a button")}
    </div>
    ${eli5(`<p>Your house key is lost. You could ring up every neighbour and say: “If somebody comes with a red key, don't let them in!” Some won't be at home.</p><p>Or you have a lock that <b>changes by itself every week</b>. Then a lost key is soon just a piece of metal.</p>`, "🗝️")}
    <div class="block"><h3 class="block-title">🛠️ Four ways to spread the news</h3>
      ${tabs([
        { label: "📜 CRL", html: `<p><b>Certificate revocation list</b>: the CA publishes a signed list of all cancelled numbers. Simple and robust. But the list can be <b>megabytes</b> long, and who wants to download that before opening a web page?</p><p>It has made a comeback, because today <b>browser makers</b> collect the lists instead of you.</p>` },
        { label: "☎️ OCSP", html: `<p><b>Ask for each one</b>: “Is number 6f40 still good?” Small and fresh. But the CA now knows <b>which sites you visit</b>. And if it doesn't answer? Nearly all browsers then said: “Oh well, it'll be fine.” That's called <b>soft fail</b>, and Faker only needs to block the answer.</p><p>So it's dying. Let's Encrypt switched its OCSP off on <b>6 August 2025</b>. Firefox no longer asks for ordinary certificates since version 142.</p>` },
        { label: "📎 Stapling", html: `<p>The <b>server</b> fetches the OCSP answer itself and staples it to its certificate. No spying, no waiting. A good idea, but too many servers got it wrong, and without OCSP there's nothing to staple.</p>` },
        { label: "🎁 Push lists", html: `<p>The <b>browser maker</b> collects all CRLs, squeezes them, and sends them to every browser every few hours.</p><p><b>CRLite</b> in Firefox (since version 137) covers <b>all</b> of them, in a tiny file. <b>CRLSets</b> in Chrome cover only the most important ones, but reach everybody within hours. Nobody is asked anything, so nobody can spy or block.</p>` },
      ])}
    </div>
    <div class="block"><h3 class="block-title">🧪 What if Faker blocks the line?</h3>
      ${lab("revoke", "The stolen key", "Choose a way of checking, and let Faker interfere")}
    </div>
    <div class="block"><h3 class="block-title">⏱️ The rules for public CAs</h3>
      ${table(["What happened", "The CA has"], [
        ["key stolen or guessable; domain check was wrong", "<b>24 hours</b>"],
        ["other mistakes: wrong entries, rules broken", "<b>5 days</b>"],
        ["certificate lives 7 days or less", "needs no revocation at all: it's gone before the news gets round"],
      ])}
      <p>“24 hours” is meant seriously. In July 2024 a CA found that it had been checking domains slightly wrong for years: a missing underscore. It had to cancel <b>83,000 certificates</b>. Thousands of companies had one day to swap everything. The ones with robots hardly noticed. The others won't forget it.</p>
    </div>
    <div class="block"><h3 class="block-title">🏠 In your own PKI</h3>
      <p>Nobody collects <b>your</b> lists. Whatever your programs don't check themselves isn't checked. Most don't! So: give your certificates a life of <b>hours or days</b>, and make the robot good. Keep a CRL for the intermediates, and make sure it's really reachable.</p>
    </div>
    ${quiz([
      { q: "What's the trouble with “soft fail”?", opts: ["It's too slow", "Whoever can block the question gets in", "It needs too much memory"], ok: 1, why: "Faker sits on the line anyway. Blocking is the easiest thing for him." },
      { q: "Why did OCSP bother people who care about privacy?", opts: ["The CA learned which sites you visit", "It showed your password", "It stored photos"], ok: 0, why: "Every question contained the certificate you were just looking at." },
      { q: "What helps most against a stolen key?", opts: ["A longer key", "A certificate that runs out in a few days anyway", "A second signature"], ok: 1, why: "Short-lived beats revoked." },
    ])}
    ${recap(["Cancelling is easy. Making sure that everybody hears about it is hard.", "OCSP is dying. Browsers get squeezed lists sent to them: CRLite and CRLSets.", "Best protection: short lives and a robot that can swap everything within an hour."])}`,
  });

  PK.add({
    id: "ct", part: "check", level: 2, minutes: 9,
    title: "The public diary: Certificate Transparency",
    tag: "Every certificate in the world is written in a book that everybody may read.",
    html: () => `
    <div class="split">
      <div>
        <p>In 2011 a Dutch CA was broken into. The burglars printed more than 500 real certificates, one of them for <code>*.google.com</code>. It took <b>weeks</b> until somebody noticed, by chance.</p>
        <p>So people said: <b>no more secrets</b>. Today every public certificate must be written into public logs. If it isn't, Chrome, Safari and Firefox won't accept it.</p>
        <p>The log doesn't <b>prevent</b> a wrong certificate. But <span class="hl">nobody can print one in secret any more.</span></p>
      </div>
      ${stage("ct", "The diary nobody can tear a page out of", "press a button")}
    </div>
    ${eli5(`<p>The class has a thick book. Every badge that's handed out gets written in it, <b>with a pen</b>. Everybody may read it.</p><p>If it says “badge for <b>Mia</b>”, and Mia never asked for one, she shouts: “Hey! That wasn't me!”</p>`, "📖")}
    <div class="block"><h3 class="block-title">🔄 How it works</h3>
      ${seq({
        title: "A certificate gets its receipts",
        actors: [{ e: "🦫", n: "CA", c: "var(--n-orange)" }, { e: "📜", n: "two logs", c: "var(--n-yellow)" }, { e: "🐷", n: "server", c: "var(--n-pink)" }, { e: "🐶", n: "browser", c: "var(--n-blue)" }],
        steps: [
          { f: 0, t: 1, l: "pre-certificate", n: "Before the real one, the CA sends a draft to at least two logs run by <b>different</b> companies.", c: "var(--orange)" },
          { f: 1, t: 0, l: "🧾 SCT, SCT", n: "Each log answers with a signed receipt: a <b>signed certificate timestamp</b>. “I'll write it in.”", c: "var(--yellow)" },
          { f: 0, t: 2, l: "certificate + receipts", n: "The CA packs the receipts into the final certificate.", c: "var(--orange)" },
          { f: 2, t: 3, l: "certificate + receipts", n: "The server shows it to everybody, as usual.", c: "var(--pink)" },
          { at: 3, l: "enough receipts?", n: "Chrome wants <b>2</b> for certificates up to 180 days, <b>3</b> for longer ones, from at least two different log operators." },
          { at: 1, l: "👀 the owner reads along", n: "Penny has an alarm set on her name. If something appears that she didn't order, she gets a message." },
        ],
      })}
    </div>
    <div class="block"><h3 class="block-title">🌳 Why nobody can cheat: the Merkle tree</h3>
      <p>All entries are tied together by fingerprints, two by two, up to a single one at the very top: the <b>root hash</b>. Change one letter in one old entry, and the top changes. Everybody who noted down yesterday's top will notice.</p>
      ${lab("ct", "Your own log", "Add certificates, ask for a proof, and try to cheat")}
      <p>The clever part: to prove that a certificate is in a log with a <b>billion</b> entries, you only need about <b>30</b> fingerprints. That trick will become the future of certificates itself, in {{ch:mtc}}.</p>
    </div>
    <div class="block"><h3 class="block-title">🔔 Read along yourself</h3>
      <p>On <a href="https://crt.sh" rel="noopener">crt.sh</a> you can look up any domain. Try your own! Many companies get a surprise: there are subdomains they'd forgotten long ago. Attackers read that list too.</p>
      ${dodont(["Set an alarm on your domains. Several free services do it", "Include the domains you only parked", "Check regularly whether unknown CAs show up"], ["Believe an internal name stays secret if it has a public certificate", "Put customer names or project names into host names", "Confuse the log with a lock: it shows, it doesn't prevent"])}
      <p>In autumn 2026 burglars took over the registries of <b>three country domains</b> (.gh, .sl, .as) and got real certificates for Google addresses there. The public logs showed Chrome's team which other companies had been hit as well.</p>
    </div>
    ${quiz([
      { q: "Can Certificate Transparency prevent a wrong certificate from being issued?", row: true, opts: ["Yes", "No, but it makes it visible"], ok: 1, why: "It's a burglar alarm, not a lock." },
      { q: "What's an SCT?", opts: ["A secret certificate", "A log's signed receipt", "A kind of key"], ok: 1, why: "Signed certificate timestamp." },
      { q: "You get a certificate for <code>secret-project-x.bakery.example</code>. Who knows about it now?", opts: ["Only you", "You and the CA", "Everybody who reads the logs"], ok: 2, why: "And there are lots of them." },
    ])}
    ${recap(["Every public certificate is in public logs. Without receipts, browsers refuse it.", "A Merkle tree makes cheating visible: change one entry, and the top no longer fits.", "Set an alarm on your own domains."])}
    ${deeper([["Hashes (Cryptography)", "../Cryptography/dist/chapter-06.html"]])}`,
  });
})();
