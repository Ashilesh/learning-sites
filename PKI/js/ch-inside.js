/* Part 2 · Inside a certificate — fields, formats, names, extensions, csr, algorithms */
(function () {
  const { stage, eli5, flips, table, quiz, recap, term, flow, cells, dodont, steps, tabs, lab, bars, deeper } = PK;

  PK.add({
    id: "fields", part: "inside", level: 1, minutes: 8,
    title: "Reading a certificate",
    tag: "It looks like a wall of numbers. It's really just a form with about ten boxes.",
    html: () => `
    <div class="split">
      <div>
        <p>The format is called <b>X.509</b>. The name comes from a telephone standard of 1988, when people dreamt of one giant address book for the whole world. The address book never came. The format stayed.</p>
        <p>Version 3 from 1996 added <b>extensions</b>, and that's what everybody uses today. Once you've read one certificate, you can read them all.</p>
      </div>
      ${stage("fields", "The passport, page by page", "tap a page or press a button")}
    </div>
    ${eli5(`<p>When you lose a library card, the librarian reads: <b>whose</b> is it, <b>which number</b>, <b>until when</b>, <b>from which library</b>. Four little boxes, and she knows everything.</p>`, "📚")}
    <div class="block"><h3 class="block-title">🔍 The certificate reader</h3>
      <p>Choose an example, or paste one of your own. It stays in your browser.</p>
      ${lab("reader", "Read any certificate", "Paste text that starts with -----BEGIN CERTIFICATE-----")}
    </div>
    <div class="block"><h3 class="block-title">📋 What the boxes mean</h3>
      ${table(["Field", "In plain words", "Good to know"], [
        ["Version", "3", "always. It's even written as 2 in the file, because they count from 0"],
        ["Serial number", "the passport number", "unique per CA, and random: at least 64 bits. Since a famous attack in 2008 nobody may be able to guess the next one"],
        ["Issuer", "who signed it", "must be exactly, byte for byte, the subject of the next certificate up"],
        ["Validity", "not before, not after", "always in UTC. If a clock is wrong, good certificates look bad"],
        ["Subject", "whose it is", "for websites nearly empty nowadays. The name that counts is in the SAN"],
        ["Public key", "the photo", "the algorithm plus the key itself"],
        ["Extensions", "everything that came later", "names, permissions, addresses; see {{ch:extensions}}"],
        ["Signature", "the stamp", "over everything above. That part is called the <b>TBS</b>: “to be signed”"],
      ])}
    </div>
    <div class="block"><h3 class="block-title">⌨️ On the command line</h3>
      ${$sh`
        $ openssl x509 -in bakery.crt -noout -text                    # everything
        $ openssl x509 -in bakery.crt -noout -subject -issuer -dates   # the short version
        $ openssl x509 -in bakery.crt -noout -ext subjectAltName       # just the names
        $ openssl x509 -in bakery.crt -noout -fingerprint -sha256      # the fingerprint

        # and for a server somewhere out there:
        $ openssl s_client -connect bakery.example:443 -servername bakery.example </dev/null \
            | openssl x509 -noout -subject -dates
      `}
      <p>In the browser: click the icon next to the address, then “Connection is secure”, then the certificate.</p>
      <p>The <b>fingerprint</b> isn't in the certificate at all. It's a hash of the whole file, worked out by whoever looks at it. Handy for checking over the phone that two people have the same one.</p>
    </div>
    ${quiz([
      { q: "Where's the website name that a browser really checks?", row: true, opts: ["Subject CN", "Subject alternative name", "Issuer"], ok: 1, why: "The CN has been ignored for years." },
      { q: "Why do serial numbers have to be random?", opts: ["It looks more professional", "So that an attacker can't work out in advance what will be signed", "To save space"], ok: 1, why: "In 2008, researchers used guessable serials and the weak MD5 hash to build their own fake CA." },
      { q: "The clock on a smart TV is set to 1970. What happens with https?", opts: ["Everything works", "Every certificate is “not yet valid”", "Certificates live longer"], ok: 1, why: "A classic. The TV fails, and everybody blames the certificate." },
    ])}
    ${recap(["X.509 v3 is a form with about ten boxes. Subject, issuer, dates, key, extensions, signature.", "For websites only the subjectAltName counts as a name.", "<code>openssl x509 -noout -text</code> shows you everything."])}`,
  });

  PK.add({
    id: "formats", part: "inside", level: 2, minutes: 8,
    title: "Files: PEM, DER, PFX and friends",
    tag: "Same passport, different envelopes. And the Russian dolls inside.",
    html: () => `
    <div class="split">
      <div>
        <p><code>.pem</code>, <code>.crt</code>, <code>.cer</code>, <code>.der</code>, <code>.key</code>, <code>.p12</code>, <code>.pfx</code>, <code>.p7b</code>… It looks like chaos. But there are just <b>two ways of writing</b> and <b>one suitcase</b>.</p>
        <p>✍️ <b>DER</b>: the raw bytes.<br>📜 <b>PEM</b>: the same bytes as letters, with <code>-----BEGIN…</code> around them, so they survive e-mail and copy-paste.<br>🧳 <b>PKCS#12</b>: a suitcase with a lock, holding certificate <b>and</b> private key.</p>
      </div>
      ${stage("formats", "Russian dolls", "press a button")}
    </div>
    ${eli5(`<p>You can <b>say</b> a message out loud, or you can <b>write it down</b>. It's the same message! PEM is the written version, so it can go through the letter box.</p>`, "✉️")}
    <div class="block"><h3 class="block-title">🗂️ Which file is it?</h3>
      ${table(["Ending", "What's in it", "Text?", "Where you meet it"], [
        ["<code>.pem</code>", "anything: certificate, key, whole chain. Look at the BEGIN line!", "yes", "Linux, nginx, Kubernetes"],
        ["<code>.crt</code>, <code>.cer</code>", "a certificate, as PEM <b>or</b> DER. The ending doesn't tell you", "maybe", "everywhere"],
        ["<code>.der</code>", "a certificate as raw bytes", "no", "Java, small devices"],
        ["<code>.key</code>", "a <b>private key</b> 🔴", "mostly", "servers. Look after it!"],
        ["<code>.csr</code>", "an application", "yes", "{{ch:csr}}"],
        ["<code>.p12</code>, <code>.pfx</code>", "a suitcase: key 🔴 + certificate + chain, with a password", "no", "Windows, Java, phones"],
        ["<code>.p7b</code>", "several certificates, never a key", "maybe", "Windows"],
      ])}
      ${code({ lang: "text", title: "what the first line tells you" })`
        -----BEGIN CERTIFICATE-----             a certificate, public
        -----BEGIN CERTIFICATE REQUEST-----     a CSR, public
        -----BEGIN PRIVATE KEY-----             a private key. SECRET!
        -----BEGIN ENCRYPTED PRIVATE KEY-----   a private key with a password
        -----BEGIN EC PRIVATE KEY-----          a private key, older style. SECRET!
        -----BEGIN X509 CRL-----                a list of cancelled certificates
      `}
    </div>
    <div class="block"><h3 class="block-title">🔁 Changing the envelope</h3>
      ${$sh`
        # PEM → DER, and back
        $ openssl x509 -in shop.crt -outform DER -out shop.der
        $ openssl x509 -in shop.der -inform DER -out shop.crt

        # pack a suitcase for Windows or Java, and unpack it again
        $ openssl pkcs12 -export -inkey shop.key -in fullchain.pem -out shop.p12
        $ openssl pkcs12 -in shop.p12 -noenc -out everything.pem

        # do this key and this certificate belong together? Both lines must be equal
        $ openssl x509 -in shop.crt -noout -pubkey | openssl sha256
        $ openssl pkey -in shop.key -pubout         | openssl sha256
      `}
    </div>
    <div class="block"><h3 class="block-title">🪆 Looking inside: ASN.1</h3>
      <p>The bytes follow a language called <b>ASN.1</b>. Every piece has the same shape: <b>what</b> is it, <b>how long</b> is it, and then the <b>content</b>. The content can be more pieces. Dolls inside dolls.</p>
      ${cells([{ label: "an integer", cells: [{ v: "02", c: "var(--n-yellow)", s: "tag: INTEGER" }, { v: "01", c: "var(--n-pink)", s: "length: 1 byte" }, { v: "02", c: "var(--n-green)", s: "value: 2" }] }, { label: "a name", cells: [{ v: "82", c: "var(--n-yellow)", s: "tag: [2] = DNS" }, { v: "0e", c: "var(--n-pink)", s: "length: 14" }, { v: "62 61 6b 65 72 79 2e…", c: "var(--n-green)", w: 4, s: "“bakery.example”" }] }], "Tag, length, value. That's all DER knows.")}
      ${lab("der", "The byte explorer", "Tap a line on the left, and see its bytes light up")}
      <p>The funny numbers with dots, such as <code>2.5.29.17</code>, are <b>OIDs</b>: worldwide names for things. 2.5.29 is “certificate extensions”, and number 17 in there is the subjectAltName. The bytes of a certificate say nothing else; the pretty words come from a table in your program.</p>
    </div>
    ${quiz([
      { q: "A colleague mails you <code>shop.pfx</code>. Why should you get nervous?", opts: ["It's an old format", "There's a private key inside", "It could be too big"], ok: 1, why: "The suitcase usually holds the key. It has no business in a mailbox." },
      { q: "What's the difference between PEM and DER?", opts: ["PEM is more secure", "Only the way of writing: PEM is DER as Base64 text", "DER is newer"], ok: 1, why: "Same content, different envelope." },
      { q: "nginx says <code>key values mismatch</code>. What happened?", opts: ["Key and certificate don't belong together", "The password is wrong", "The chain is missing"], ok: 0, why: "Compare them with the two sha256 lines above." },
    ])}
    ${recap(["PEM = text, DER = bytes, PKCS#12 = a suitcase with the key in it.", "Don't trust the file ending. Read the BEGIN line.", "ASN.1 is dolls in dolls: tag, length, value."])}`,
  });

  PK.add({
    id: "names", part: "inside", level: 1, minutes: 7,
    title: "Names and wildcards",
    tag: "Which addresses does a certificate cover? A star is smaller than you think.",
    html: () => `
    <div class="split">
      <div>
        <p>A certificate can carry <b>several names</b>. They're all in one list: the <b>subjectAltName</b>, or <b>SAN</b>. The browser checks whether the address in the address bar is on the list. Finished.</p>
        <p>With a <b>star</b> you can cover many at once: <code>*.bakery.example</code>. But a star stands for <span class="hl">exactly one piece between two dots</span>. Not for two, and not for none.</p>
      </div>
      ${stage("names", "What the star can reach", "press a button")}
    </div>
    ${eli5(`<p>“All children from <b>class 2b</b> may come in!” That's handy, because you don't have to read out every name.</p><p>But it isn't valid for class 3a. And the <b>teacher</b> isn't a child from 2b either. A star is the same: it means the children, not the teacher.</p>`, "⭐")}
    <div class="block"><h3 class="block-title">🧪 Does it fit?</h3>
      ${lab("match", "The name checker", "Type names for the certificate and an address")}
    </div>
    <div class="block"><h3 class="block-title">⭐ One star, or a list?</h3>
      ${table(["", "List of names", "Wildcard"], [
        ["Looks like", "<code>bakery.example, shop.bakery.example</code>", "<code>*.bakery.example</code>"],
        ["New subdomain", "needs a new certificate", "works at once"],
        ["Proof of ownership", "web or DNS", "<b>DNS only</b> ({{ch:domain-proof}})"],
        ["If the key is stolen", "Faker can be those names", "Faker can be <b>any</b> subdomain, even ones you never made"],
        ["In the public log", "everybody can read your subdomains", "only the star is visible"],
      ])}
      <p>A good rule: <b>one certificate per service</b>, with just the names it needs. Robots fetch them, so a hundred are no more work than one. Take a star only if you really create subdomains all the time, one for every customer, say.</p>
    </div>
    <div class="block"><h3 class="block-title">🧾 Small print that trips people up</h3>
      ${flips([
        { e: "🏚️", t: "The old CN", s: "common name", c: "var(--n-yellow)", back: "People used to write the address into <code>CN=</code>. Browsers stopped looking there in 2017. No SAN = no entry." },
        { e: "🔢", t: "IP addresses", s: "1.2.3.4", c: "var(--n-blue)", back: "They belong in the SAN as type IP, not as DNS. Let's Encrypt gives them out too, but only in certificates that live for 6 days." },
        { e: "🈳", t: "Umlauts and emoji", s: "bäckerei.example", c: "var(--n-pink)", back: "In the certificate it says <code>xn--bckerei-5wa.example</code> (Punycode). That's normal." },
        { e: "🏠", t: "Internal names", s: "server.local", c: "var(--n-green)", back: "A public CA may not sign them: nobody owns <code>.local</code>. Use your own CA, or a subdomain of a real domain." },
        { e: "🌐", t: "With and without www", s: "a classic", c: "var(--n-orange)", back: "Two different names! Put both on the list." },
        { e: "✨", t: "*.example?", s: "no way", c: "var(--n-purple)", back: "A star directly in front of a top-level domain, or in front of <code>co.uk</code>, isn't allowed. That would be half a country." },
      ])}
    </div>
    ${quiz([
      { q: "Does <code>*.bakery.example</code> cover the address <code>bakery.example</code>?", row: true, opts: ["Yes", "No"], ok: 1, why: "The star needs something in its place. Put both names on the list." },
      { q: "And <code>a.b.bakery.example</code>?", row: true, opts: ["Yes", "No"], ok: 1, why: "One star, one piece." },
      { q: "Your certificate has <code>CN=bakery.example</code> but no SAN. Chrome says:", opts: ["All good", "The name doesn't fit", "Please pay"], ok: 1, why: "<code>ERR_CERT_COMMON_NAME_INVALID</code>. Despite what the error is called, it's the SAN that's missing." },
    ])}
    ${recap(["Only the names in the SAN count. The CN is history.", "A star replaces exactly one piece: not the bare domain, not two levels.", "Better many small certificates than one star that opens everything."])}`,
  });

  PK.add({
    id: "extensions", part: "inside", level: 2, minutes: 9,
    title: "Extensions: what it may be used for",
    tag: "A driving licence isn't a fishing licence. Certificates have that written inside.",
    html: () => `
    <div class="split">
      <div>
        <p>In 2002 somebody noticed something dreadful. Some programs checked that every link of the chain was signed, but not <b>whether the signer was allowed to sign</b>. So anyone with an ordinary certificate for their own little site could sign one for <i>any</i> bank. Ouch.</p>
        <p>The answer stands in the <b>extensions</b>: little notes in the certificate that say what it's good for. <span class="hl">The most important one is a single word: CA, yes or no.</span></p>
      </div>
      ${stage("extensions", "Doors and permits", "press a button")}
    </div>
    ${eli5(`<p>Your badge says: “May use the <b>slide</b>.” It doesn't say: “May hand out badges.”</p><p>If you could make badges for all your friends with it, the badge would soon be worth nothing.</p>`, "🎫")}
    <div class="block"><h3 class="block-title">📝 The notes you should know</h3>
      ${table(["Extension", "Question it answers", "Server certificate", "Intermediate CA"], [
        ["<b>basicConstraints</b>", "May it sign others? How many levels down?", "<code>CA:FALSE</code>", "<code>CA:TRUE, pathlen:0</code>"],
        ["<b>keyUsage</b>", "What may the key do, technically?", "<code>digitalSignature</code>", "<code>keyCertSign, cRLSign</code>"],
        ["<b>extendedKeyUsage</b>", "What for?", "<code>serverAuth</code>", "<code>serverAuth</code>: and its children can't have more"],
        ["<b>subjectAltName</b>", "Which names?", "<code>DNS:bakery.example</code>", "none"],
        ["<b>nameConstraints</b>", "For which names may it sign?", "none", "<code>permitted: bakery.internal</code>"],
        ["<b>subject / authority key id</b>", "Which key is this? Which one signed me?", "both", "both"],
        ["<b>CRL distribution point</b>", "Where's the list of cancelled ones?", "a web address", "a web address"],
        ["<b>authority information access</b>", "Where can I find my issuer's certificate?", "a web address", "a web address"],
        ["<b>SCT list</b>", "Is it in the public diary?", "2 or 3 receipts ({{ch:ct}})", "none"],
      ])}
    </div>
    <div class="block"><h3 class="block-title">🧪 Fill in the form</h3>
      ${lab("purpose", "The permit office", "Five customers. Tick what each certificate needs, and nothing more")}
    </div>
    <div class="block"><h3 class="block-title">🎯 The purposes (extended key usage)</h3>
      ${term([
        ["serverAuth", "“I'm a server.” Websites, APIs.", "var(--n-green)"],
        ["clientAuth", "“I'm a visitor with a passport.” For mutual TLS, {{ch:mtls}}.", "var(--n-blue)"],
        ["codeSigning", "“This program is from me.”", "var(--n-orange)"],
        ["emailProtection", "Signed and encrypted e-mail (S/MIME).", "var(--n-pink)"],
        ["timeStamping", "“This existed on that day.”", "var(--n-yellow)"],
        ["OCSPSigning", "“I may say who's been cancelled.”", "var(--n-purple)"],
      ])}
      <p>🆕 Public website certificates used to carry <code>serverAuth</code> <b>and</b> <code>clientAuth</code>. That's over. Let's Encrypt stopped in 2026, and from <b>15 March 2027</b> Chrome accepts new public ones with <code>serverAuth</code> only. If your servers use a public certificate to log in somewhere else, get one from a private CA for that.</p>
    </div>
    <div class="block"><h3 class="block-title">❗ What “critical” means</h3>
      <p>Every note can be marked <b>critical</b>. It means: “If you don't understand this note, <b>don't accept me</b>.” Without the mark, a program may simply skip what it doesn't know.</p>
      <p>That's why <code>basicConstraints</code> and <code>nameConstraints</code> on a CA are critical: skipping those would be dangerous.</p>
    </div>
    ${quiz([
      { q: "Penny's server certificate has <code>CA:FALSE</code>. She signs one for her brother with it. And?", opts: ["Works fine", "Every guard refuses it", "It only works in the family"], ok: 1, why: "Penny isn't a CA. Sniff looks at basicConstraints." },
      { q: "What does <code>pathlen:0</code> on an intermediate mean?", opts: ["It's invalid", "It may sign leaf certificates, but no further CAs", "It lives for 0 days"], ok: 1, why: "No grandchildren. A very good idea for issuing CAs." },
      { q: "You need a certificate so that a program can log in to a server. Which purpose?", row: true, opts: ["serverAuth", "clientAuth", "codeSigning"], ok: 1, why: "The visitor shows it, so it's a client certificate." },
    ])}
    ${recap(["<code>CA:TRUE</code> or <code>CA:FALSE</code> is the most important bit in the whole file.", "extendedKeyUsage says what it's for. One certificate, one job.", "Critical = “if you don't understand it, refuse”."])}`,
  });

  PK.add({
    id: "csr", part: "inside", level: 2, minutes: 6,
    title: "The application form: CSR",
    tag: "“Dear authority, this is my key, please write my name on it.”",
    html: () => `
    <div class="split">
      <div>
        <p>How does the CA get Penny's public key? She fills in a form: the <b>certificate signing request</b>, or <b>CSR</b>.</p>
        <p>On it: her <b>public key</b>, the <b>names</b> she'd like, and, very clever, a <b>signature with her own private key</b>. With that she proves she really has the key and didn't just copy somebody else's.</p>
        <p>The private key is <b>not</b> on the form. It never leaves the house.</p>
      </div>
      ${stage("csr", "Penny fills in a form", "press a button")}
    </div>
    ${eli5(`<p>You fill in the form for the swimming club: name, age, photo. At the bottom you sign it. The club looks at it, crosses out “I'd like to be the boss”, and gives you a membership card.</p>`, "🏊")}
    <div class="block"><h3 class="block-title">🧪 What does the authority take over?</h3>
      ${lab("csr", "The application desk", "Make a CSR, try to cheat, and see what the CA does with it")}
      <p>A CSR is a <b>wish list</b>. A proper CA takes the public key and the names it was able to check. Everything else comes from its own rules: how long, what for, CA yes or no. <span class="hl">A CA that simply copies what's on the form is a CA that will be robbed.</span></p>
    </div>
    <div class="block"><h3 class="block-title">⌨️ Making one</h3>
      ${$sh`
        # 1. the key: make it where it will be used
        $ openssl genpkey -algorithm EC -pkeyopt ec_paramgen_curve:P-384 -out shop.key

        # 2. the form
        $ openssl req -new -key shop.key -out shop.csr \
            -subj "/CN=shop.bakery.example" \
            -addext "subjectAltName=DNS:shop.bakery.example"

        # 3. read it once more before you hand it in
        $ openssl req -in shop.csr -noout -verify -text
        Certificate request self-signature verify OK
      `}
      <p>Most people never type this: their ACME robot does it for them, with a fresh key every time.</p>
    </div>
    ${dodont(["Make a new key for every new certificate", "Let the machine that uses the key create it", "Check the names before you send it off"], ["Let a website make the key for you", "Reuse one CSR for years: it always means the same old key", "Believe that things you ask for in a CSR will be granted"])}
    ${quiz([
      { q: "Why is the CSR signed with the applicant's own key?", opts: ["To encrypt it", "To prove that they have the private key that goes with it", "Because the form looks better"], ok: 1, why: "It's called <b>proof of possession</b>." },
      { q: "Faker writes <code>CA:TRUE</code> on his CSR. What does a good CA do?", opts: ["It makes him a CA", "It ignores the wish", "It calls the police"], ok: 1, why: "The CA's rules count, not the applicant's wishes." },
    ])}
    ${recap(["CSR = public key + wished-for names + proof that you have the key.", "The private key isn't in there.", "The CA decides what ends up in the certificate."])}`,
  });

  PK.add({
    id: "algorithms", part: "inside", level: 2, minutes: 8,
    title: "Which key should I take?",
    tag: "RSA, ECDSA, Ed25519, ML-DSA. The answer changed in December 2026.",
    html: () => `
    <div class="split">
      <div>
        <p>Keys come in families. They all do the same job, but they're based on different <b>puzzles</b>, and so they have different sizes and speeds.</p>
        <p>The short answer for today: <b>ECDSA P-384</b>, or <b>RSA 3072</b> if something old has to read it. And make sure that <span class="hl">you can change it quickly</span>, because the next answer is already on its way: <b>ML-DSA</b>, which quantum computers can't crack.</p>
      </div>
      ${stage("algorithms", "The key shop", "press a button")}
    </div>
    ${eli5(`<p>There are bike locks with numbers, with keys, and with fingerprints. They all hold your bike.</p><p>But if the newspaper says “thieves have learnt to open <b>number locks</b>”, it's good to be someone who can swap a lock in a minute, and not someone who has welded it on.</p>`, "🚲")}
    <div class="block"><h3 class="block-title">🔑 The families</h3>
      ${table(["Key", "Public key", "Signature", "What to say about it"], [
        ["RSA 2048", "256 bytes", "256 bytes", "Very old, understood everywhere. Only for things that can't do better"],
        ["<b>RSA 3072</b>", "384 bytes", "384 bytes", "The choice when old devices have to join in"],
        ["ECDSA P-256", "64 bytes", "64 bytes", "Small and fast, the web's favourite for years. Now on the way out, see below"],
        ["<b>ECDSA P-384</b>", "96 bytes", "96 bytes", "<b>Today's recommendation</b> for new certificates"],
        ["Ed25519", "32 bytes", "64 bytes", "Elegant, popular with SSH. Public website CAs never offered it"],
        ["<b>ML-DSA-44</b>", "1,312 bytes", "2,420 bytes", "Post-quantum. For your own PKI you can use it today; for public websites see {{ch:mtc}}"],
      ])}
      ${bars([
        { label: "ECDSA P-384", v: 5, text: "96", c: "var(--green)" },
        { label: "RSA 3072", v: 16, text: "384", c: "var(--yellow)" },
        { label: "ML-DSA-44", v: 100, text: "2,420 bytes per signature", c: "var(--pink)" },
      ], "One signature. A website handshake carries about five of them: that's the big problem of the next few years.")}
    </div>
    <div class="block"><h3 class="block-title">🚨 What happened in December 2026</h3>
      <p>At the beginning of the month the US agency <b>NSA</b> published an unusual call: move to post-quantum cryptography <b>now</b>, faster than planned. AI companies had reported discoveries that “impact the security of some cryptographic systems”. For the time in between, the advice for roots is RSA with 3072 bits or P-384.</p>
      <p>Curves with 256 bits, such as <b>P-256</b> and <b>Ed25519</b>, are missing from that list. Several cryptographers read it as a hint that those are weaker than we thought. Others disagree. <b>Nobody has published a practical attack</b> (as of mid-December 2026), and the agencies say there's no immediate, widespread danger.</p>
      <p>Let's Encrypt reacted on 3 December: ACME programs should ask for <b>384-bit</b> ECDSA or <b>3072-bit</b> RSA keys by default.</p>
      ${dodont(["New keys: P-384 or RSA 3072", "Find out where your P-256 keys are. You'll want that list", "Turn on <code>X25519MLKEM768</code> for the key exchange: that protects today's data from tomorrow's computers"], ["Panic and swap everything by hand tonight", "Build in an algorithm so that it can't be changed", "Wait until it's in the evening news"])}
    </div>
    <div class="block"><h3 class="block-title">🌀 And the hash?</h3>
      <p>A signature always signs a <b>fingerprint</b>, so the hash has to be strong as well. <b>SHA-256</b> and <b>SHA-384</b> are fine. MD5 was broken so badly that in 2008 researchers made a fake CA with it. SHA-1 followed in 2017. Since September 2026 public CAs may not use SHA-1 for anything at all any more, not even for their revocation lists.</p>
    </div>
    ${quiz([
      { q: "You're setting up a new server today. Which key?", row: true, opts: ["RSA 2048", "ECDSA P-384", "RSA 1024"], ok: 1, why: "Or RSA 3072, if something old has to read it." },
      { q: "What matters even more than the right algorithm?", opts: ["The colour of the key file", "Being able to change it quickly", "The longest possible key"], ok: 1, why: "It's called <b>crypto-agility</b>. Algorithms get old, all of them." },
      { q: "Why doesn't everybody just take ML-DSA right away?", opts: ["It's illegal", "The signatures are huge, and browsers' trust stores don't have such roots yet", "It's insecure"], ok: 1, why: "Inside your own company you can start today, though." },
    ])}
    ${recap(["Today: ECDSA P-384, or RSA 3072 for old clients. Tomorrow: ML-DSA.", "256-bit curves are on the way out since December 2026, although no attack has been published.", "Renewing by robot makes every algorithm change easy. Keys that were welded on will hurt."])}
    ${deeper([["Quantum-Safe Sketchbook", "../PQC-v2/index.html"], ["Math Toolbox (Cryptography)", "../Cryptography/dist/chapter-03.html"]])}`,
  });
})();
