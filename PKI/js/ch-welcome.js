/* Part 1 · Trust and passports — what-is, problem, keys, certificate, chain, first-cert */
(function () {
  const { stage, eli5, flips, table, quiz, recap, term, comic, flow, seq, dodont, steps, tabs, lab, deeper } = PK;

  PK.add({
    id: "what-is", part: "welcome", level: 1, minutes: 7,
    title: "What is PKI?",
    tag: "Three big letters for a simple idea: a passport office for computers.",
    html: () => `
    <div class="split">
      <div>
        <p>Penny the pig sells bread on the internet, at <b>bakery.example</b>. A customer types the address, and a page opens. It has a pig on it. It has bread on it.</p>
        <p>But is it <b>really Penny's</b>? Anybody can draw a pig. Faker the fox could have built exactly the same page, just to collect credit card numbers.</p>
        <p>In real life we'd ask for a <b>passport</b>. On the internet we do the same. The passport is called a <b>certificate</b>, and the whole system that prints, checks and cancels them is called <b>PKI</b>: <span class="hl">public key infrastructure</span>.</p>
      </div>
      ${stage("what-is", "Two bakeries, one pig", "press a button")}
    </div>
    ${eli5(`<p>Your teacher says: “A lady will fetch you today. She has a <b>yellow badge</b> from our school.”</p><p>You've never seen the lady before. But you know the school, and you know what its badge looks like. So you go with her. <b>You trust her because you trust the school.</b></p><p>That's all PKI is. Really! The rest of this book is about making good badges.</p>`, "🏫")}
    <div class="block"><h3 class="block-title">🧩 The parts of a passport office</h3>
      ${table(["In real life", "In PKI", "In our story"], [
        ["you, with your face", "a server with its <b>key</b>", "🐷 Penny and her bakery"],
        ["a passport", "a <b>certificate</b>", "🪪 says “this key belongs to bakery.example”"],
        ["the passport office", "a <b>certificate authority</b> (CA)", "🦫 Izzy, who stamps all day"],
        ["the government behind it", "the <b>root</b> CA", "🐢 Rooty, asleep in the vault"],
        ["the border guard", "the one who checks: a browser, an app, a phone", "🐶 Sniff"],
        ["the guard's book of real passports", "the <b>trust store</b>", "📒 Sniff's little book"],
        ["the list of stolen passports", "<b>revocation</b>", "🚫"],
        ["the public register", "<b>Certificate Transparency</b>", "📜 a diary everybody may read"],
      ])}
    </div>
    <div class="block"><h3 class="block-title">🌍 Where you use it every day</h3>
      ${flips([
        { e: "🔒", t: "Every https website", s: "billions a day", c: "var(--n-green)", back: "The little lock in your browser means: somebody checked that this server may speak for this address." },
        { e: "📱", t: "App updates", s: "code signing", c: "var(--n-blue)", back: "Your phone installs an update only if it carries the right signature. Otherwise anybody could send you an “update”." },
        { e: "💳", t: "Your bank card", s: "yes, really", c: "var(--n-yellow)", back: "The chip holds a certificate from the bank, which was signed by the card company. The shop's terminal checks both." },
        { e: "🛂", t: "Your real passport", s: "there's a chip inside", c: "var(--n-pink)", back: "Modern passports have a chip, signed by the country that issued it. Border gates check that signature. A PKI for passports!" },
        { e: "📶", t: "Wi-Fi at work", s: "802.1X", c: "var(--n-purple)", back: "Many companies give every laptop its own certificate. No certificate, no network, and no password to pass on." },
        { e: "☸️", t: "Servers among themselves", s: "mutual TLS", c: "var(--n-orange)", back: "In big data centres, programs show each other certificates before they talk. Both sides, every time. See {{ch:mtls}}." },
      ])}
    </div>
    <div class="block"><h3 class="block-title">🚫 What a certificate does <i>not</i> say</h3>
      <p>The lock means: <b>“you're connected to bakery.example, and nobody can listen in.”</b> It does <b>not</b> mean: “bakery.example is honest”, “the bread is good”, or “this site is safe”.</p>
      <p>Faker can get a perfectly real certificate for <code>bakkery.example</code>, if that address is his. The passport is genuine. It's just not Penny's. <span class="hl">So always read the name!</span></p>
    </div>
    ${quiz([
      { q: "What does a certificate tell you?", opts: ["This key belongs to this name", "This website is honest", "This computer has no viruses"], ok: 0, why: "Key ↔ name. Nothing more, and nothing less." },
      { q: "Why do you trust a server you've never met?", opts: ["Because the page looks nice", "Because somebody you already trust signed its certificate", "Because it has a long password"], ok: 1, why: "The lady with the school badge." },
      { q: "Faker owns <code>bakkery.example</code> (two k's). Can he get a real certificate for it?", row: true, opts: ["Yes", "No"], ok: 0, why: "It's his address. The certificate only proves the name, so check the name yourself." },
    ])}
    ${recap(["PKI = the people, rules and machines that let you believe “this key belongs to that name”.", "The certificate is the passport, the CA is the passport office, your browser is the guard.", "The lock means “right address, nobody listening”. It doesn't mean “good people”."])}`,
  });

  PK.add({
    id: "problem", part: "welcome", level: 1, minutes: 7,
    title: "The fox in the middle",
    tag: "Why a secret language alone doesn't help, if you're whispering to the wrong animal.",
    html: () => `
    <div class="split">
      <div>
        <p>“We'll just <b>encrypt</b> everything,” says Penny. “Then Faker can't read it!”</p>
        <p>Good idea, but there's a hole in it. Two strangers can agree on a secret key over an open line; that's a famous trick called <b>Diffie-Hellman</b>. But how does the customer know that it's <b>Penny</b> at the other end?</p>
        <p>Faker sits down in the middle. He agrees on one secret with the customer, and another one with Penny. Both lines are perfectly encrypted. <span class="hl">And Faker reads every word.</span></p>
      </div>
      ${stage("problem", "Who's on the other end?", "press a button")}
    </div>
    ${eli5(`<p>You whisper a secret through a long tube, so nobody in the room can hear it. 🤫</p><p>Clever! But who's got their ear on the <b>other end</b> of the tube? If it's your cheeky brother, whispering didn't help at all.</p><p>First find out <b>who</b>. Then whisper.</p>`, "📞")}
    <div class="block"><h3 class="block-title">🦊 How the trick works</h3>
      ${seq({
        title: "Faker in the middle",
        actors: [{ e: "🐶", n: "customer", c: "var(--n-blue)" }, { e: "🦊", n: "Faker", c: "var(--n-red)" }, { e: "🐷", n: "Penny", c: "var(--n-pink)" }],
        steps: [
          { f: 0, t: 1, l: "“Hi Penny, here's my key half”", n: "The customer thinks they're talking to Penny. But the message goes through Faker's Wi-Fi.", c: "var(--blue)" },
          { f: 1, t: 0, l: "“Hi! Here's mine”", n: "Faker answers with <b>his own</b> key half. Now the customer and Faker share a secret.", c: "var(--red)" },
          { f: 1, t: 2, l: "“Hi Penny, I'm a customer”", n: "At the same time he plays the customer towards Penny.", c: "var(--red)" },
          { f: 2, t: 1, l: "“Welcome! Here's my half”", n: "A second secret, this time between Faker and Penny.", c: "var(--pink)" },
          { f: 0, t: 1, l: "🔐 card number", n: "Nicely encrypted… for Faker.", c: "var(--blue)" },
          { at: 1, l: "reads it 😈", n: "He opens it, has a look, and packs it up again." },
          { f: 1, t: 2, l: "🔐 card number", n: "Penny gets her order. Nobody notices a thing. This is called a <b>machine-in-the-middle</b> attack.", c: "var(--red)" },
        ],
      })}
    </div>
    <div class="block"><h3 class="block-title">🪪 And this is how a passport stops him</h3>
      ${comic([
        { e: "🐶 ❓", say: "Passport, please!", t: "Sniff asks the other side for a certificate, <b>before</b> anything secret is said." },
        { e: "🦊 🪪", say: "Here's Penny's!", t: "Faker can copy Penny's certificate. It's public, everybody may have it." },
        { e: "🐶 ✍️", say: "Then sign this.", t: "Sniff: “Prove that you have the <b>private key</b> that goes with it.” Every time, something new." },
        { e: "🦊 💦", say: "Ehm…", t: "He hasn't got it. It has never left Penny's server. Caught!" },
      ])}
      <p>So TLS, the protocol behind <code>https</code>, does <b>three</b> things at the start: it agrees on a secret, it sends the certificate, and the server <b>signs the whole conversation so far</b> with its private key. If Faker changes one letter in between, the signature no longer fits.</p>
    </div>
    <div class="block"><h3 class="block-title">☕ Where does this really happen?</h3>
      ${table(["Place", "How somebody gets in the middle"], [
        ["Café, hotel, airport", "a Wi-Fi with the same name as the real one"],
        ["At home", "a hacked router that sends you to wrong addresses"],
        ["Out on the big internet", "stolen routes (BGP) or stolen DNS answers; see {{ch:domain-proof}}"],
        ["At work, with permission", "a company proxy that reads along. It works only because the company put <b>its own root</b> on your laptop"],
      ])}
    </div>
    ${quiz([
      { q: "The line is encrypted, but nobody checked a certificate. What do you know?", opts: ["I'm talking to the right one", "Nobody can listen in at all", "Nobody but the one at the other end can read it. Whoever that is!"], ok: 2, why: "Secret, but with whom?" },
      { q: "Faker copies Penny's certificate and shows it. Why doesn't that help him?", opts: ["Certificates can't be copied", "He doesn't have the private key that goes with it", "The copy has a watermark"], ok: 1, why: "A certificate is public. The proof is the signature made with the private key." },
    ])}
    ${recap(["Encryption without checking who's there protects you from listeners, not from impostors.", "A machine-in-the-middle keeps two secret lines and reads everything.", "Certificate + a fresh signature with the private key = proof of who's at the other end."])}
    ${deeper([["Key Exchange (Cryptography)", "../Cryptography/dist/chapter-10.html"], ["TLS and HTTPS (Cryptography)", "../Cryptography/dist/chapter-14.html"]])}`,
  });

  PK.add({
    id: "keys", part: "welcome", level: 1, minutes: 8,
    title: "Two keys and a signature",
    tag: "One key to keep, one to give away. And a signature that nobody can copy.",
    html: () => `
    <div class="split">
      <div>
        <p>Everything in PKI rests on one lovely trick: <b>keys that come in pairs</b>.</p>
        <p>🔴 The <b>private key</b> stays at home. Nobody else ever sees it.<br>🟢 The <b>public key</b> is for everybody. Print it on posters if you like.</p>
        <p>What the private key <b>signs</b>, the public key can <b>check</b>. And from the public key you can't work out the private one, even if you had all the computers in the world. (Today's ones. More about that in {{ch:quantum}}.)</p>
      </div>
      ${stage("keys", "The signing machine", "press a button")}
    </div>
    ${eli5(`<p>You own a magic <b>stamp</b>. Nobody else has one like it. And you give all your friends a <b>magnifying glass</b> that shows whether a stamp print is really yours.</p><p>With the magnifying glass you can <b>check</b> prints, but you can't <b>make</b> any. So you can give away as many as you like!</p>`, "🔏")}
    <div class="block"><h3 class="block-title">🧪 Sign something, then cheat</h3>
      ${lab("sign", "The signing desk", "Real keys, made by your own browser just now")}
    </div>
    <div class="block"><h3 class="block-title">🔬 What happens when you sign?</h3>
      ${flow([{ e: "📄", t: "The text", s: "as long as you like", c: "var(--n-blue)" }, { e: "🌀", t: "Hash", s: "a short fingerprint, always the same length", c: "var(--n-yellow)" }, { e: "🔴", t: "Private key", s: "turns it into a signature", c: "var(--n-red)" }, { e: "✍️", t: "Signature", s: "goes along with the text", c: "var(--n-green)" }], "To check it: make the fingerprint again, and let the <b>public</b> key say whether the signature fits it.")}
      ${term([
        ["Hash", "A fingerprint of data. Change one comma, and you get a completely different one. We use SHA-256 or SHA-384.", "var(--n-yellow)"],
        ["Signature", "Proof that the owner of the private key saw <b>exactly this text</b>.", "var(--n-green)"],
        ["Encryption", "Something else! It hides a text. A signature hides nothing, it only proves.", "var(--n-blue)"],
      ])}
    </div>
    <div class="block"><h3 class="block-title">🤔 So why do we need certificates at all?</h3>
      <p>Because one question is still open. Here's a public key:</p>
      ${PK.codeBox("MHYwEAYHKoZIzj0CAQYFK4EEACIDYgAEhHKueam4B/jua8X1VnI3pKW9rQj0gl\ngMikcLUESqxWOV13mwNsWJ0RMuWU/M58kwRhcUJA0fQ9L6zyT4WTf2ixdO0iVk…", { lang: "text", title: "somebody's public key" })}
      <p><b>Whose is it?</b> You can't tell by looking. Faker says: “That's Penny's!” Is it? A key has no face and no name. <span class="hl">A certificate sticks a name on a key.</span> That's the next chapter.</p>
    </div>
    ${dodont(["Make the private key on the machine that uses it, and leave it there", "Make a <b>new</b> key pair when you get a new certificate", "Protect the file: only the server program may read it"], ["Send a private key by e-mail or chat. Never ever", "Put it into Git, not even “only for a moment”", "Use the same key for ten servers"])}
    ${quiz([
      { q: "Penny signs a letter. Which key does she use?", row: true, opts: ["Her private key", "Her public key", "The customer's key"], ok: 0, why: "Only she has it, so only she can have made it." },
      { q: "Someone changes one letter in a signed text. What happens?", opts: ["The signature still fits", "The signature no longer fits", "The text turns red"], ok: 1, why: "Different text → different fingerprint → the check fails." },
      { q: "May you give your public key to Faker?", row: true, opts: ["Yes, no problem", "No, never"], ok: 0, why: "It's public! He can check your signatures with it, but not make any." },
    ])}
    ${recap(["Private key: signs, stays at home. Public key: checks, is for everybody.", "A signature belongs to exactly one text. Change the text, and it breaks.", "What's still missing: whose key is it? That's what certificates are for."])}
    ${deeper([["Digital Signatures (Cryptography)", "../Cryptography/dist/chapter-11.html"], ["Public-Key Cryptography", "../Cryptography/dist/chapter-09.html"]])}`,
  });

  PK.add({
    id: "certificate", part: "welcome", level: 1, minutes: 7,
    title: "A certificate is a passport",
    tag: "A name, a key, a few dates, and a stamp that nobody can fake.",
    html: () => `
    <div class="split">
      <div>
        <p>Take a public key. Write a <b>name</b> next to it. Write how long it's <b>valid</b>. Then let somebody whom everybody trusts <b>sign</b> the whole page.</p>
        <p>Done. That's a certificate!</p>
        <p>It isn't secret. It's sent to everyone who knocks. And nobody can change anything on it, because then <span class="hl">the signature would no longer fit</span>.</p>
      </div>
      ${stage("certificate", "How a passport is made", "press a button")}
    </div>
    ${eli5(`<p>Open a passport: there's a <b>photo</b>, a <b>name</b>, a <b>date</b> when it runs out, and a <b>stamp</b> from the office.</p><p>In a certificate the “photo” is the public key. Nobody can wear your face, and nobody else has the private key that goes with the photo.</p>`, "🛂")}
    <div class="block"><h3 class="block-title">🪪 Side by side</h3>
      ${table(["Passport", "Certificate", "Example"], [
        ["name", "subject alternative name", "<code>bakery.example</code>"],
        ["photo", "public key", "<code>ECDSA P-384, 04:84:72:ae…</code>"],
        ["issued by", "issuer", "<code>CN=Izzy Issuing CA</code>"],
        ["passport number", "serial number", "<code>6f:40:84:a2:4b:5b…</code>"],
        ["valid from, valid until", "not before, not after", "<code>2026-12-16 → 2027-01-30</code>"],
        ["“valid for: all countries”", "key usage", "<code>serverAuth</code>"],
        ["stamp and hologram", "the CA's signature", "<code>30:65:02:31:00:c7:be…</code>"],
      ])}
    </div>
    <div class="block"><h3 class="block-title">🧑‍🍳 From key to certificate in four steps</h3>
      ${steps([
        ["Penny makes a key pair", "On her own server. The private key stays there."],
        ["She writes an application", "It's called a <b>CSR</b>: “This is my public key. Please write <code>bakery.example</code> next to it.” ({{ch:csr}})"],
        ["Izzy checks", "Is <code>bakery.example</code> really hers? She has to prove it. ({{ch:domain-proof}})"],
        ["Izzy signs", "The finished certificate goes back to Penny. She puts it on her server and shows it to everybody."],
      ])}
      <p>Look closely: <b>Izzy never sees Penny's private key.</b> If a website offers to “make the key for you”, walk away.</p>
    </div>
    <div class="block"><h3 class="block-title">🔓 What's secret, what isn't?</h3>
      ${table(["File", "Secret?", "If it gets out"], [
        [{ t: "<code>bakery.key</code> · private key", c: "" }, "🔴 yes!", "Faker can be you. Cancel the certificate at once ({{ch:key-compromise}})"],
        ["<code>bakery.crt</code> · certificate", "🟢 no", "nothing happens. Your server gives it to everybody anyway"],
        ["<code>bakery.csr</code> · application", "🟢 no", "nothing happens"],
        ["<code>root.crt</code> · the root's certificate", "🟢 no", "it's even <b>meant</b> to be handed out"],
      ])}
    </div>
    ${quiz([
      { q: "Faker changes the name on a certificate from his own to <code>bakery.example</code>. What happens?", opts: ["It works, he's Penny now", "The CA's signature no longer fits", "The server crashes"], ok: 1, why: "The signature covers the whole page." },
      { q: "Which file must never leave the server?", row: true, opts: ["The certificate", "The private key", "The CSR"], ok: 1, why: "The other two are public." },
    ])}
    ${recap(["Certificate = name + public key + dates + signature of an authority.", "It's public. Only the private key is secret, and the CA never gets to see it.", "Nobody can change it without breaking the signature."])}`,
  });

  PK.add({
    id: "chain", part: "welcome", level: 1, minutes: 8,
    title: "The chain of trust",
    tag: "Why the most important tortoise in the world sleeps nearly all the time.",
    html: () => `
    <div class="split">
      <div>
        <p>Izzy signed Penny's certificate. But who says Izzy is real?</p>
        <p>He has a certificate himself! Signed by <b>Rooty</b>. And Rooty? Rooty signed <b>his own</b>. That's where it ends: somewhere you simply have to <b>know</b> somebody. Sniff has Rooty's certificate in his little book, and has had it since he was born.</p>
        <p>So the guard walks from link to link: <b>bakery → Izzy → Rooty → “I know him!”</b></p>
      </div>
      ${stage("chain", "Three links up to the tortoise", "press a button")}
    </div>
    ${eli5(`<p>“My friend says your friend is nice.” “And who says your friend isn't fibbing?” “My <b>grandma</b>!” “Oh, I know your grandma.” 👵</p><p>Good. From grandma on, you don't ask any further.</p>`, "👵")}
    <div class="block"><h3 class="block-title">🪜 The three levels</h3>
      ${term([
        ["🐢 Root", "Signed by itself. Built into browsers and phones. Lives <b>offline</b> in a vault and signs only a handful of certificates in its whole life. Valid for 10 to 25 years.", "var(--n-green)"],
        ["🦫 Intermediate (issuing CA)", "Signed by the root. Online, signs thousands a minute. Can be swapped without touching anybody's browser. About 3 years.", "var(--n-orange)"],
        ["🪪 Leaf (end entity)", "Signed by the intermediate. Belongs to one server. Can't sign anything itself. Days to months.", "var(--n-pink)"],
      ])}
    </div>
    <div class="block"><h3 class="block-title">🤔 Why not let Rooty sign everything himself?</h3>
      ${comic([
        { e: "🐢 🖋️", say: "Next!", t: "Then Rooty would have to be awake all day, with his precious key on a computer on the internet." },
        { e: "🦊 🔑", say: "Yoink!", t: "One break-in, and the key is gone. <b>Every phone in the world</b> would have to learn a new root. That takes years." },
        { e: "🦫 ✂️", say: "Oh well.", t: "If <b>Izzy's</b> key is stolen, Rooty wakes up, cancels him, and appoints a new one. A bad day, but not the end of the world." },
      ])}
      <p>That isn't a story. In October 2026 the keys of eight intermediates at one authority turned out to be <b>guessable</b>. Chrome and Firefox blocked those eight within hours. The whole tale is in {{ch:disasters}}.</p>
    </div>
    <div class="block"><h3 class="block-title">📦 Who has to send what?</h3>
      ${table(["Certificate", "Who brings it?"], [
        ["Leaf", "the server sends it"],
        ["Intermediate", "<b>the server sends it too!</b> Forgetting this is the most common mistake of all"],
        ["Root", "nobody sends it. The browser has its own, and doesn't believe any other"],
      ])}
      <p>The file with leaf + intermediate is usually called <code>fullchain.pem</code>. You'll meet it again in {{ch:servers}}.</p>
    </div>
    <div class="block"><h3 class="block-title">👀 See a real one</h3>
      ${PK.codeBox(`
        $ openssl s_client -connect letsencrypt.org:443 -servername letsencrypt.org </dev/null
         0 s:CN=letsencrypt.org
           i:C=US, O=Let's Encrypt, CN=YE1
         1 s:C=US, O=Let's Encrypt, CN=YE1
           i:C=US, O=ISRG, CN=Root YE
         2 s:C=US, O=ISRG, CN=Root YE
           i:C=US, O=Internet Security Research Group, CN=ISRG Root X2
         3 s:C=US, O=Internet Security Research Group, CN=ISRG Root X2
           i:C=US, O=Internet Security Research Group, CN=ISRG Root X1
        Verification: OK
      `, { lang: "sh", title: "a chain in the wild (December 2026)" })}
      <p><b>s</b> is the subject (whose?), <b>i</b> the issuer (signed by whom?). Every <b>i</b> is the next <b>s</b>. This one has more links than three, because new roots are first vouched for by old ones. Why? See {{ch:cross-signing}}.</p>
    </div>
    ${quiz([
      { q: "Who signs the root certificate?", row: true, opts: ["The government", "The root itself", "The browser maker"], ok: 1, why: "Self-signed. You trust it because it's in your trust store, not because of the signature." },
      { q: "Why does the root's key live in a vault without internet?", opts: ["Because it's so big", "Because losing it would hurt everybody, for years", "Because tortoises like it dark"], ok: 1, why: "(The tortoise disagrees.)" },
      { q: "What must a server send?", opts: ["Only its own certificate", "Its own and the intermediates", "Its own, the intermediates and the private key"], ok: 1, why: "And never, ever the private key." },
    ])}
    ${recap(["Leaf ← intermediate ← root. The guard climbs until he reaches somebody he knows.", "The root sleeps offline, so that a break-in never hits the part that can't be replaced.", "The server sends leaf + intermediates. The root is already there."])}`,
  });

  PK.add({
    id: "first-cert", part: "welcome", level: 1, minutes: 9,
    title: "Your first certificate in five minutes",
    tag: "Right here in the page, and then on your own computer.",
    html: () => `
    <div class="split">
      <div>
        <p>Enough theory! Let's print a passport. A <b>real</b> one, in the same format that banks use.</p>
        <p>The lab below makes a root, an issuer and a certificate for a name you choose. The keys come from your browser's own crypto. You can download the files, and OpenSSL will nod and say <code>OK</code>.</p>
        <p>Nobody else will trust it, of course. <span class="hl">Nobody has your tortoise in their book.</span> And that's exactly the lesson.</p>
      </div>
      ${stage("first-cert", "The passport printer", "press a button")}
    </div>
    <div class="block"><h3 class="block-title">🧪 Print one</h3>
      ${lab("makecert", "The five-minute authority", "Root, issuer and certificate, made in your browser")}
    </div>
    <div class="block"><h3 class="block-title">💻 The same on your computer</h3>
      ${tabs([
        { label: "😀 mkcert (easiest)", html: `<p>For developing on your own machine. It makes a little root, puts it into <b>your</b> trust store, and prints certificates for <code>localhost</code>. Green lock, no warnings.</p>
        ${$sh`
          $ brew install mkcert            # or: choco install mkcert, or your Linux package
          $ mkcert -install                # puts your own root into your trust store
          $ mkcert localhost 127.0.0.1 ::1
          Created a new certificate valid for the following names
           - "localhost"
           - "127.0.0.1"
           - "::1"
        `}<p>⚠️ The file <code>rootCA-key.pem</code> can now make a fake certificate for <b>any</b> site, and your computer would believe it. Never pass it on.</p>` },
        { label: "🔧 OpenSSL (one line)", html: `<p>A <b>self-signed</b> certificate: name and signature from the same key. Fine for a quick test.</p>
        ${$sh`
          $ openssl req -x509 -newkey ec -pkeyopt ec_paramgen_curve:P-384 \
              -noenc -keyout dev.key -out dev.crt -days 30 \
              -subj "/CN=localhost" \
              -addext "subjectAltName=DNS:localhost,IP:127.0.0.1"

          $ openssl x509 -in dev.crt -noout -subject -dates -ext subjectAltName
          subject=CN=localhost
          notBefore=Dec 16 21:14:14 2026 GMT
          notAfter=Jan 15 21:14:14 2027 GMT
          X509v3 Subject Alternative Name:
              DNS:localhost, IP Address:127.0.0.1
        `}<p>The browser will complain, and rightly so. Use <code>curl --cacert dev.crt https://localhost</code> to trust this one certificate for this one call.</p>` },
        { label: "🌍 A real website", html: `<p>You have a domain and a server that can be reached? Then let <b>Caddy</b> do everything: ask for the certificate, prove the domain, install it, renew it.</p>
        ${code({ lang: "nginx", title: "Caddyfile" })`
          bakery.example {
              reverse_proxy localhost:8080
          }
        `}<p>That's the whole file. Really. How it works inside: {{ch:acme}}.</p>` },
      ])}
    </div>
    <div class="block"><h3 class="block-title">🙈 “My browser says it's not safe!”</h3>
      <p>You've made your own certificate, and the browser shows a big red page. It's doing its job: the signature is fine, but <b>you</b> aren't in its book.</p>
      ${dodont(["For developing: mkcert, or add your own test root to your own machine", "For a website: a free certificate from a public CA", "For company servers: a private CA, with its root handed out properly ({{ch:private-pki}})"], ["Click “continue anyway” until you don't even see the warning any more", "Write <code>verify=False</code> or <code>curl -k</code> into a program and forget it there", "Install a root from the internet because some guide says so"])}
    </div>
    ${quiz([
      { q: "Your homemade certificate is technically perfect. Why does the browser still warn?", opts: ["It only likes expensive certificates", "It doesn't have your root in its trust store", "The key is too short"], ok: 1, why: "Trust doesn't come from the maths. It comes from the book." },
      { q: "What does <code>curl -k</code> do?", opts: ["It makes the connection faster", "It skips checking the certificate, so a fox in the middle gets through", "It uses a kernel trick"], ok: 1, why: "k as in “I don't kare”. For a quick look on your own machine only." },
    ])}
    ${recap(["You can make a real certificate in seconds. Making others trust it is the hard part.", "mkcert for developing, a public CA for websites, a private CA for the company.", "Never turn the check off for good."])}`,
  });
})();
