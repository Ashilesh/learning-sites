/* Part 5 · Running your own authority — private-pki, root-ceremony, build-ca, tools, kubernetes, mtls, workload, other-uses */
(function () {
  const { stage, eli5, flips, table, quiz, recap, term, comic, flow, seq, dodont, steps, tabs, stepper, lab, deeper } = PK;

  PK.add({
    id: "private-pki", part: "own", level: 2, minutes: 8,
    title: "Do I need my own authority?",
    tag: "A passport office just for your own village. Sometimes wonderful, sometimes far too much work.",
    html: () => `
    <div class="split">
      <div>
        <p>Penny now has ovens, tills and delivery vans, and they all talk to each other. None of them is on the public internet. Should she order a certificate from Let's Encrypt for <code>oven-7</code>?</p>
        <p>She can't, as nobody owns a name like that. And it's nobody's business either. So she opens <b>her own little passport office</b>: a <b>private PKI</b>. Same technology, same files, but <b>she</b> writes the rules.</p>
        <p>The price: <span class="hl">everybody who should trust it has to be given her root first.</span> And keeping the key safe is now her job.</p>
      </div>
      ${stage("private-pki", "The village office", "press a button")}
    </div>
    ${eli5(`<p>In your <b>tree house</b> you hand out your own membership cards. They work perfectly, in the tree house! At the cinema nobody is interested in them.</p>`, "🌳")}
    <div class="block"><h3 class="block-title">⚖️ Public or private?</h3>
      ${table(["", "Public CA", "Your own CA"], [
        ["Who trusts it?", "every browser in the world", "only devices that have your root"],
        ["Which names?", "only real domains you control", "whatever you like: <code>oven-7</code>, <code>db.internal</code>, people, programs"],
        ["How long?", "at most 200 days, soon 47", "you decide, from minutes to years"],
        ["Visible to everybody?", "yes, in the public logs", "no"],
        ["Client certificates?", "not any more", "<b>yes, that's where they belong</b>"],
        ["Limits?", "so many per week", "none"],
        ["Who looks after the key?", "professionals with vaults", "<b>you</b>"],
      ])}
    </div>
    <div class="block"><h3 class="block-title">🤹 A trick that saves many people the trouble</h3>
      <p>Internal servers can use <b>public</b> certificates too! Take a subdomain of your real domain, such as <code>wiki.int.bakery.example</code>, that only exists in your internal DNS. Prove it with a DNS record ({{ch:domain-proof}}); the server itself needn't be reachable.</p>
      <p>Then there's no root to hand out. The catch: the names show up in the public logs. A wildcard hides them.</p>
    </div>
    <div class="block"><h3 class="block-title">🧭 So, when?</h3>
      ${flips([
        { e: "🤝", t: "Programs log in to each other", s: "mTLS", c: "var(--n-green)", back: "<b>Own CA.</b> Thousands of certificates that live for hours. No public CA does that. {{ch:mtls}}" },
        { e: "📱", t: "Wi-Fi, VPN, company laptops", s: "people and devices", c: "var(--n-blue)", back: "<b>Own CA</b>, and the root comes with the device management." },
        { e: "🏭", t: "Devices you build yourself", s: "IoT", c: "var(--n-orange)", back: "<b>Own CA</b>, with a root that lives as long as the devices. Think about updates from day one." },
        { e: "🌐", t: "A website for customers", s: "public", c: "var(--n-pink)", back: "<b>Public CA.</b> Always. You can't put your root on a stranger's phone, and you shouldn't want to." },
        { e: "🛠️", t: "A wiki for 20 people", s: "small and internal", c: "var(--n-yellow)", back: "<b>Public CA</b> with DNS proof. Running a CA for one wiki is like buying a cow for one glass of milk." },
        { e: "💻", t: "Developing on your laptop", s: "localhost", c: "var(--n-purple)", back: "<b>mkcert.</b> A tiny CA just for you. {{ch:first-cert}}" },
      ])}
    </div>
    <div class="block"><h3 class="block-title">📐 What a healthy private PKI looks like</h3>
      ${flow([{ e: "🐢", t: "Root", s: "offline, 10–20 years, signs only intermediates", c: "var(--n-green)" }, { e: "🦫", t: "Issuing CA", s: "online, 3–5 years, one per purpose", c: "var(--n-orange)" }, { e: "🪪", t: "Certificates", s: "hours to 90 days, by robot", c: "var(--n-pink)" }], "Two levels are enough for nearly everybody. Every extra level is one more thing that can expire.")}
      <p>The hardest part isn't signing, by the way. It's <b>getting the root onto every device, and off again</b>. Think about that first: {{ch:trust-stores}}.</p>
    </div>
    ${quiz([
      { q: "A web shop for everybody. Which CA?", row: true, opts: ["Public", "My own"], ok: 0, why: "Strangers don't have your root." },
      { q: "300 programs should show each other certificates every few hours. Which CA?", row: true, opts: ["Public", "My own"], ok: 1, why: "Names nobody else needs to know, very short lives, client certificates." },
      { q: "What's the most laborious thing about your own CA?", opts: ["Signing", "Getting the root onto all devices, and keeping the key safe", "Thinking of a name"], ok: 1, why: "The signing is one command." },
    ])}
    ${recap(["Public CA for strangers, your own CA for your own machines, people and programs.", "Internal servers can often use public certificates with DNS proof.", "Own CA = own rules, but also own responsibility: root hand-out and key protection."])}`,
  });

  PK.add({
    id: "root-ceremony", part: "own", level: 3, minutes: 8,
    title: "The key ceremony",
    tag: "Where grown-ups with sealed envelopes walk into a room without Wi-Fi. Honestly.",
    html: () => `
    <div class="split">
      <div>
        <p>Rooty is born only once. Whoever gets a copy of his key <b>in that moment</b> can print passports for 20 years. And nobody would ever find out.</p>
        <p>So it's done solemnly: with a script, witnesses, a camera, and a computer that has never been on the internet. It's called a <b>key ceremony</b>.</p>
        <p>It isn't hocus-pocus. The point is that <span class="hl">afterwards nobody has to believe you. They can check.</span></p>
      </div>
      ${stage("root-ceremony", "Three keys, one vault", "press a button")}
    </div>
    ${eli5(`<p>The treasure chest has <b>five locks</b>, and five children have a key each. <b>Any three</b> together can open it.</p><p>If one is ill: no problem. If one is naughty: no problem either! 🗝️🗝️🗝️</p>`, "🏴‍☠️")}
    <div class="block"><h3 class="block-title">🧪 Open the vault</h3>
      ${lab("ceremony", "Any 3 of 5", "Real secret sharing: too few pieces, and you learn nothing at all")}
      <p>The trick is called <b>Shamir's secret sharing</b>. Through two points there's exactly one straight line. Through <b>one</b> point there are endlessly many. So the secret is hidden in a curve, and each person gets a point on it.</p>
    </div>
    <div class="block"><h3 class="block-title">🎬 How it goes</h3>
      ${steps([
        ["Write the script", "Every command, every click, every name, printed on paper beforehand. Nobody improvises."],
        ["Invite people with different jobs", "One reads aloud, one types, one witnesses, some hold keys. Nobody can do it alone."],
        ["Open the sealed computer", "Never been online, no hard disk, started from a disc whose fingerprint everybody compares."],
        ["Make the key inside an HSM", "That's a little safe with a chip. The key is born in there and can't be taken out. It can only be <b>used</b>."],
        ["Sign root and intermediates", "Read the fingerprint of the root aloud. Everybody writes it down."],
        ["Back up and lock away", "Two or three copies in different cities. Number the seals, sign the script, keep the film."],
      ])}
      <p>You can watch one! The organisation behind the internet's DNS root holds such a ceremony four times a year, and streams it live.</p>
    </div>
    <div class="block"><h3 class="block-title">🏠 The size that fits you</h3>
      ${table(["Who you are", "Good enough"], [
        ["hobby, lab", "an old laptop without network, the key on two encrypted USB sticks in two places"],
        ["small company", "the root key in a hardware token (such as a YubiKey) or a cloud KMS in a separate account, two people, a one-page script"],
        ["big company", "an HSM, 3 of 5 people, witnesses, a yearly rehearsal"],
        ["public CA", "all of that, plus a cage, auditors and a thick rule book"],
      ])}
      ${dodont(["Practise the ceremony once with a throw-away key", "Note down who has which piece, and check every year whether they still have it", "Bring the CRL for the root along: every visit to the vault costs time, so sign several ahead"], ["Make the root key on your everyday laptop “just for now”", "Put all the pieces in the same drawer", "Discover after four years that nobody knows the password"])}
    </div>
    ${quiz([
      { q: "Why 3 of 5, and not 5 of 5?", opts: ["5 of 5 is too expensive", "So that one lost piece isn't a disaster", "Because 3 is a lucky number"], ok: 1, why: "It must be hard to misuse, but possible to use." },
      { q: "What's special about an HSM?", opts: ["It's very fast", "The key can be used but not taken out", "It never breaks"], ok: 1, why: "Hardware security module. (Breaking is something they do very well. Hence the backup.)" },
      { q: "With Shamir 3 of 5, what do two people know together?", opts: ["Two thirds of the key", "Nothing at all", "The first half"], ok: 1, why: "That's the magic. Two points fit on endlessly many curves." },
    ])}
    ${recap(["The root key is born once, so do it with a script, witnesses and an offline computer.", "m of n: several people together, but not all of them necessary.", "Fit the effort to what you're protecting. But write it down, even for the hobby version."])}`,
  });

  PK.add({
    id: "build-ca", part: "own", level: 3, minutes: 12,
    title: "Build one: a two-level CA with OpenSSL",
    tag: "Fifteen commands. Afterwards you've understood what all the clever tools do.",
    html: () => `
    <div class="split">
      <div>
        <p>Now we build the whole thing by hand: Rooty, Izzy and a certificate for the shop. Every command on this page was <b>run and checked</b> (OpenSSL 4.1; with 3.x it works just the same).</p>
        <p>For a real company you'd take a tool afterwards ({{ch:tools}}). But do it by hand <b>once</b>. Then nothing in those tools will be magic any more.</p>
      </div>
      ${stage("build-ca", "Brick by brick", "press a button")}
    </div>
    ${eli5(`<p>First you bake a cake with Grandma, with flour on your nose. <b>After that</b> you may buy a cake. Because now you know what's in it.</p>`, "🎂")}
    <div class="block"><h3 class="block-title">1️⃣ 🐢 The root</h3>
      ${$sh`
        $ mkdir root issuing && chmod 700 root issuing

        # the key. You'll be asked for a password: the key is stored encrypted
        $ openssl genpkey -algorithm EC -pkeyopt ec_paramgen_curve:P-384 -aes-256-cbc -out root/root.key

        # the certificate, signed by itself, 10 years
        $ openssl req -x509 -new -key root/root.key -out root/root.crt -days 3650 -sha384 \
            -subj "/O=Stampville/CN=Stampville Root 2026" \
            -addext "basicConstraints=critical,CA:TRUE" \
            -addext "keyUsage=critical,keyCertSign,cRLSign"
      `}
      <p>A year in the name (“Root 2026”) is worth gold once there's a second one.</p>
    </div>
    <div class="block"><h3 class="block-title">2️⃣ 🦫 The issuing CA</h3>
      <p>He makes his own key and an application. The <b>root</b> decides what's in the certificate, so the rules are in a file on <b>its</b> side:</p>
      ${code({ lang: "props", title: "issuing.ext" })`
        basicConstraints       = critical, CA:TRUE, pathlen:0
        keyUsage               = critical, keyCertSign, cRLSign
        extendedKeyUsage       = serverAuth, clientAuth
        nameConstraints        = critical, permitted;DNS:bakery.internal
        subjectKeyIdentifier   = hash
        authorityKeyIdentifier = keyid
        crlDistributionPoints  = URI:http://pki.bakery.internal/root.crl
      `}
      ${$sh`
        $ openssl genpkey -algorithm EC -pkeyopt ec_paramgen_curve:P-384 -out issuing/issuing.key
        $ openssl req -new -key issuing/issuing.key -out issuing/issuing.csr \
            -subj "/O=Stampville/CN=Stampville Issuing 1"

        # the root signs, 3 years. Then root.key goes into the vault!
        $ openssl x509 -req -in issuing/issuing.csr -CA root/root.crt -CAkey root/root.key \
            -out issuing/issuing.crt -days 1095 -sha384 -extfile issuing.ext
      `}
      <p>Two lines are real life insurance: <code>pathlen:0</code> (Izzy can't make further CAs) and <code>nameConstraints</code> (he may sign for <code>bakery.internal</code> only). Even if his key is stolen, nobody can use it to play your bank.</p>
    </div>
    <div class="block"><h3 class="block-title">3️⃣ 🪪 The shop's certificate</h3>
      ${code({ lang: "props", title: "server.ext" })`
        basicConstraints       = critical, CA:FALSE
        keyUsage               = critical, digitalSignature
        extendedKeyUsage       = serverAuth
        subjectAltName         = DNS:shop.bakery.internal
        subjectKeyIdentifier   = hash
        authorityKeyIdentifier = keyid
      `}
      ${$sh`
        $ openssl genpkey -algorithm EC -pkeyopt ec_paramgen_curve:P-384 -out shop.key
        $ openssl req -new -key shop.key -out shop.csr -subj "/CN=shop.bakery.internal"
        $ openssl x509 -req -in shop.csr -CA issuing/issuing.crt -CAkey issuing/issuing.key \
            -out shop.crt -days 30 -sha384 -extfile server.ext

        $ cat shop.crt issuing/issuing.crt > fullchain.pem      # leaf first!
      `}
    </div>
    <div class="block"><h3 class="block-title">4️⃣ 🐶 Check it, strictly</h3>
      ${$sh`
        $ openssl verify -x509_strict -purpose sslserver -verify_hostname shop.bakery.internal \
            -CAfile root/root.crt -untrusted issuing/issuing.crt shop.crt
        shop.crt: OK
      `}
      <p><code>-CAfile</code> is “what I trust”, <code>-untrusted</code> is “what the server sends along”. Don't mix them up: whatever you put behind <code>-CAfile</code> is believed without question.</p>
    </div>
    <div class="block"><h3 class="block-title">5️⃣ 🚫 Cancel one</h3>
      ${code({ lang: "props", title: "crl.cnf" })`
        [ca]
        default_ca = issuing

        [issuing]
        database         = index.txt
        default_md       = sha384
        default_crl_days = 7
      `}
      ${$sh`
        $ touch index.txt
        $ openssl ca -config crl.cnf -cert issuing/issuing.crt -keyfile issuing/issuing.key \
            -revoke shop.crt -crl_reason keyCompromise
        $ openssl ca -config crl.cnf -cert issuing/issuing.crt -keyfile issuing/issuing.key \
            -gencrl -out issuing.crl

        $ openssl verify -crl_check -CRLfile issuing.crl \
            -CAfile root/root.crt -untrusted issuing/issuing.crt shop.crt
        error 23 at 0 depth lookup: certificate revoked
      `}
      <p>And now the important question: <b>who in your company actually looks at this list?</b> Without <code>-crl_check</code>, OpenSSL wouldn't either. See {{ch:revocation}}.</p>
    </div>
    <div class="block"><h3 class="block-title">⚛️ The same thing, quantum-safe</h3>
      <p>In your own PKI nobody stops you from starting today. Only the key type changes (OpenSSL 3.5 or newer):</p>
      ${$sh`
        $ openssl genpkey -algorithm ML-DSA-65 -out pq-root.key
        $ openssl req -x509 -new -key pq-root.key -out pq-root.crt -days 3650 \
            -subj "/CN=Stampville PQ Root" \
            -addext "basicConstraints=critical,CA:TRUE" -addext "keyUsage=critical,keyCertSign,cRLSign"
        $ openssl x509 -in pq-root.crt -outform DER | wc -c
        5511
      `}
      <p>5,511 bytes, instead of a few hundred. Check first whether all your programs understand it.</p>
    </div>
    ${quiz([
      { q: "Where does the line <code>subjectAltName</code> for the shop come from in step 3?", opts: ["From the CSR, automatically", "From the CA's file <code>server.ext</code>", "From the root"], ok: 1, why: "<code>openssl x509 -req</code> ignores wishes in the CSR unless you say <code>-copy_extensions</code>. The CA decides." },
      { q: "What does <code>pathlen:0</code> forbid?", opts: ["Signing leaf certificates", "Signing further CAs below", "Living longer than 0 days"], ok: 1, why: "End of the line." },
      { q: "The root has signed the issuing CA. What now with <code>root.key</code>?", opts: ["Leave it on the server, for later", "Off the computer and into the vault", "Put it into Git"], ok: 1, why: "You'll need it again in three years." },
    ])}
    ${recap(["Root → issuing CA → leaf: three keys, three commands to sign, two rule files.", "The rules are on the signer's side, never in the application.", "<code>pathlen</code> and <code>nameConstraints</code> keep a disaster small."])}`,
  });

  PK.add({
    id: "tools", part: "own", level: 2, minutes: 7,
    title: "Tools that do it for you",
    tag: "step-ca, Vault, cloud CAs and the old Windows lady. Who's good at what?",
    html: () => `
    <div class="split">
      <div>
        <p>By hand you've made <b>one</b> certificate. Now imagine 500, each with a new one every week. You need a CA that <b>listens</b>: a program that takes applications over the network, checks who's asking, and signs.</p>
        <p>The most important question when choosing isn't “what can it sign?” (they all can). It's: <span class="hl">how does a machine prove who it is, and how does it renew by itself?</span></p>
      </div>
      ${stage("tools", "The tool shelf", "press a button")}
    </div>
    ${eli5(`<p>You can knead bread with your hands. For <b>one</b> loaf that's lovely. For a whole town you take a machine. But somebody still has to watch that nobody sticks a finger in.</p>`, "🍞")}
    <div class="block"><h3 class="block-title">🧰 The shelf</h3>
      ${table(["Tool", "Good for", "How machines prove who they are", "Watch out"], [
        ["<b>step-ca</b> (smallstep)", "small to middle-sized; the friendliest start", "ACME, tokens, cloud identity, SSO for people", "short lives by default (24 h): set up renewal straight away"],
        ["<b>Vault</b> or <b>OpenBao</b>", "if you already use it for passwords", "everything Vault can log in", "certificates that live for minutes are easy; you still need an agent to fetch them"],
        ["<b>cloud CA</b> (AWS, Google, Azure)", "when everything lives in that cloud", "cloud identities", "costs money per CA and certificate; you're tied to it"],
        ["<b>cert-manager</b>", "Kubernetes, in front of any CA above", "the cluster's API", "{{ch:kubernetes}}"],
        ["<b>Microsoft AD CS</b>", "Windows companies with many laptops", "the Windows domain", "its templates are famous for dangerous settings (search for “ESC1”)"],
        ["<b>EJBCA</b>", "big, with auditors and HSMs", "nearly everything", "powerful, and just as big"],
        ["<b>mkcert</b>", "your laptop", "not at all", "for developing only"],
      ])}
    </div>
    <div class="block"><h3 class="block-title">🚶 A walk with step-ca</h3>
      ${stepper({ title: "From nothing to renewing by itself", lang: "sh", code: `
        $ step ca init --acme
        $ step-ca $(step path)/config/ca.json
        $ step ca bootstrap --ca-url https://ca.bakery.internal --fingerprint 702a094e…
        $ step ca certificate shop.bakery.internal shop.crt shop.key
        $ step ca renew --daemon shop.crt shop.key`, steps: [
        { line: 1, note: "Makes root <b>and</b> intermediate, asks for names and a password, and switches ACME on. At the end it prints the <b>fingerprint</b> of the root. Write it down!" },
        { line: 2, note: "The CA is running, with the key of the intermediate. Now take the <b>root key</b> from the computer and put it somewhere safe: the server doesn't need it." },
        { line: 3, note: "On another machine: fetch the root. Thanks to the fingerprint you can be sure it's the right one, even over an insecure line." },
        { line: 4, note: "A first certificate. The private key is made right here, and only the CSR travels." },
        { line: 5, note: "Renews itself when two thirds of the life are over. The old certificate is the identity card for the new one. No password lying around." },
      ] })}
      <p>And because it speaks ACME, all the robots from {{ch:acme}} work as well: Caddy, Certbot, Traefik, cert-manager.</p>
    </div>
    <div class="block"><h3 class="block-title">🐣 The chicken and the egg</h3>
      <p>A brand-new machine wants its <b>first</b> certificate. How does it prove who it is, when it has nothing yet? Every PKI has to answer this question. Good answers:</p>
      ${flips([
        { e: "☁️", t: "The cloud vouches", s: "instance identity", c: "var(--n-blue)", back: "The cloud gives every machine a signed document: “this is server i-123 in account X”. The CA checks that." },
        { e: "☸️", t: "The cluster vouches", s: "service account", c: "var(--n-green)", back: "Kubernetes gives each program a short-lived token. {{ch:workload}}" },
        { e: "🎟️", t: "A one-time ticket", s: "token", c: "var(--n-yellow)", back: "The installer brings a ticket that works once and only for five minutes." },
        { e: "🔩", t: "A chip vouches", s: "TPM, secure element", c: "var(--n-orange)", back: "The device was given a key at the factory that can't be copied out." },
      ], "g4")}
      <p>A bad answer: one password for everybody, in the installation script.</p>
    </div>
    ${quiz([
      { q: "What matters most when choosing a CA tool?", opts: ["How pretty it looks", "How machines prove who they are, and renew by themselves", "That it can make 8192-bit keys"], ok: 1, why: "Signing is the easy bit." },
      { q: "After <code>step ca init</code>: what should you do with the root key?", opts: ["Leave it on the CA server", "Store it safely somewhere else", "Delete it"], ok: 1, why: "The server only needs the intermediate's key." },
    ])}
    ${recap(["step-ca for a friendly start, Vault or the cloud if you're there already, cert-manager in Kubernetes.", "The first certificate is the hard one: who vouches for a newborn machine?", "Always set up renewal together with issuing."])}`,
  });

  PK.add({
    id: "kubernetes", part: "own", level: 3, minutes: 9,
    title: "Certificates in Kubernetes",
    tag: "A harbour full of containers, and every one of them wants papers.",
    html: () => `
    <div class="split">
      <div>
        <p>Kubernetes is a PKI fan: even its own parts show each other certificates. And for <b>your</b> programs there's a robot that nearly everybody uses: <b>cert-manager</b>.</p>
        <p>You write: “I want a certificate for this name, it should be in this box.” The robot does the rest. <span class="hl">And it keeps doing it, for ever.</span></p>
      </div>
      ${stage("kubernetes", "The harbour office", "press a button")}
    </div>
    ${eli5(`<p>You put a note on the fridge: “There should <b>always</b> be a fresh milk in here.” From now on the robot looks every day. You never think about milk again.</p>`, "🥛")}
    <div class="block"><h3 class="block-title">🧩 The pieces</h3>
      ${flow([{ e: "🏛️", t: "Issuer", s: "who signs?", c: "var(--n-orange)" }, { e: "📝", t: "Certificate", s: "what do I want?", c: "var(--n-yellow)" }, { e: "🤖", t: "cert-manager", s: "orders, proves, renews", c: "var(--n-purple)" }, { e: "📦", t: "Secret", s: "tls.crt + tls.key", c: "var(--n-pink)" }, { e: "🚪", t: "Gateway", s: "shows it to visitors", c: "var(--n-blue)" }])}
      ${tabs([
        { label: "1 · Who signs?", html: `${code({ lang: "yaml", title: "issuer.yaml" })`
          apiVersion: cert-manager.io/v1
          kind: ClusterIssuer
          metadata:
            name: letsencrypt
          spec:
            acme:
              server: https://acme-v02.api.letsencrypt.org/directory   # practise with acme-staging-v02 first!
              privateKeySecretRef:
                name: letsencrypt-account       # the account key is created here
              solvers:
                - http01:
                    gatewayHTTPRoute:
                      parentRefs:
                        - name: web
                          namespace: gateway
                          kind: Gateway
        `}` },
        { label: "2 · What do I want?", html: `${code({ lang: "yaml", title: "certificate.yaml" })`
          apiVersion: cert-manager.io/v1
          kind: Certificate
          metadata:
            name: bakery
            namespace: shop
          spec:
            secretName: bakery-tls              # it ends up in this box
            dnsNames:
              - bakery.example
              - www.bakery.example
            privateKey:
              algorithm: ECDSA
              size: 384
              rotationPolicy: Always            # a new key with every renewal
            issuerRef:
              name: letsencrypt
              kind: ClusterIssuer
        `}` },
        { label: "3 · Your own CA", html: `<p>The same robot, another issuer. Put the intermediate's certificate and key into a Secret:</p>${code({ lang: "yaml", title: "internal-issuer.yaml" })`
          apiVersion: cert-manager.io/v1
          kind: ClusterIssuer
          metadata:
            name: bakery-internal
          spec:
            ca:
              secretName: issuing-ca            # tls.crt + tls.key of the intermediate, NOT the root
        `}<p>More elegant: point it at step-ca, Vault or a cloud CA. Then the CA's key isn't in the cluster at all.</p>` },
        { label: "4 · Handing out the root", html: `<p><b>trust-manager</b>, the robot's little sister, puts your root into every namespace:</p>${code({ lang: "yaml", title: "bundle.yaml" })`
          apiVersion: trust.cert-manager.io/v1alpha1
          kind: Bundle
          metadata:
            name: bakery-roots
          spec:
            sources:
              - useDefaultCAs: true             # the public ones as well
              - configMap:
                  name: bakery-root
                  key: root.crt
            target:
              configMap:
                key: ca-bundle.crt
        `}<p>Never take the root from <code>ca.crt</code> in the Secret of a certificate: when the CA changes, it changes at the same moment, and you can't have old and new side by side.</p>` },
      ])}
    </div>
    <div class="block"><h3 class="block-title">🩺 It's stuck. And now?</h3>
      ${$sh`
        $ kubectl get certificate -A                          # READY False?
        $ kubectl describe certificate bakery -n shop         # follow the trail downwards…
        $ kubectl get certificaterequest,order,challenge -n shop
        $ kubectl describe challenge -n shop                   # …here is nearly always the true reason
      `}
      <p>Usual suspects: DNS doesn't point to the cluster yet, port 80 is closed, a CAA record forbids it, or the limit at the CA has been reached.</p>
    </div>
    <div class="block"><h3 class="block-title">⚙️ The cluster's own papers</h3>
      <p>The API server, the nodes and the database etcd have certificates too, from a CA inside the cluster. In a managed cluster the provider looks after them. With <code>kubeadm</code> they live for <b>one year</b>, and are renewed with every upgrade. If you never upgrade, the whole cluster stops one day:</p>
      ${$sh`
        $ sudo kubeadm certs check-expiration
        $ sudo kubeadm certs renew all         # then restart the control plane pods
      `}
    </div>
    ${dodont(["Programs must notice a changed Secret: mount it as a file, and reload", "Set an alarm on certificates that aren't “Ready”, and on expiry dates", "Use a separate intermediate for each cluster"], ["Put the <b>root</b> key into a cluster", "Let everybody read Secrets: the keys are in there", "Copy certificates by hand between clusters"])}
    ${quiz([
      { q: "Where does cert-manager put the finished certificate?", row: true, opts: ["In a Secret", "In the pod directly", "In an e-mail"], ok: 0, why: "Of type <code>kubernetes.io/tls</code>, with <code>tls.crt</code> and <code>tls.key</code>." },
      { q: "A certificate stays on “READY False”. Where do you find the reason?", opts: ["In the browser", "Order and Challenge, with <code>kubectl describe</code>", "In the weather report"], ok: 1, why: "Follow the trail: Certificate → Request → Order → Challenge." },
    ])}
    ${recap(["You describe what you want, cert-manager gets it and renews it.", "Issuer = who, Certificate = what, Secret = result.", "Never a root key in the cluster. Hand out roots with trust-manager."])}
    ${deeper([["The K8s Sketchbook", "../helm-k8/index.html"]])}`,
  });

  PK.add({
    id: "mtls", part: "own", level: 2, minutes: 8,
    title: "Mutual TLS: both show their passport",
    tag: "Why only the server? “And who are YOU?”",
    html: () => `
    <div class="split">
      <div>
        <p>On the web only the <b>server</b> shows a certificate. The visitor logs in later, with a password. For people that works.</p>
        <p>For <b>programs</b> it's silly. The oven program would need a password lying around in some file. Better: it has its <b>own passport</b>, and shows it when the connection is made. Both sides check. That's <b>mutual TLS</b>, or <b>mTLS</b>.</p>
        <p><span class="hl">Whoever has no passport doesn't even get as far as the first question.</span></p>
      </div>
      ${stage("mtls", "Passport against passport", "press a button")}
    </div>
    ${eli5(`<p>Two secret agents meet in the park. Agent A shows her badge. Agent B shows <b>his</b> badge too. Only then do they talk. 🕵️‍♀️🤝🕵️</p>`, "🕵️")}
    <div class="block"><h3 class="block-title">🧪 Try to get in</h3>
      ${lab("mtls", "The bouncer", "Choose which papers the visitor brings")}
    </div>
    <div class="block"><h3 class="block-title">💬 What's different in the greeting</h3>
      ${seq({
        title: "TLS 1.3, with both passports",
        actors: [{ e: "🔥", n: "oven (client)", c: "var(--n-orange)" }, { e: "🏪", n: "shop (server)", c: "var(--n-pink)" }],
        steps: [
          { f: 0, t: 1, l: "hello + key half", n: "As always." },
          { f: 1, t: 0, l: "hello + key half", n: "From here on everything is encrypted. In TLS 1.3 that includes the certificates!" },
          { f: 1, t: 0, l: "“certificate, please!”", n: "The new line. It's called <code>CertificateRequest</code>, and says which CAs are welcome.", c: "var(--pink)" },
          { f: 1, t: 0, l: "🪪 + signature", n: "The server shows its own passport and proves that it has the key.", c: "var(--pink)" },
          { at: 0, l: "check", n: "The oven checks: root known? name right? <code>serverAuth</code>?" },
          { f: 0, t: 1, l: "🪪 + signature", n: "Now the oven shows <b>its</b> passport and signs as well.", c: "var(--orange)" },
          { at: 1, l: "check", n: "The shop checks: root known? <code>clientAuth</code>? And then: <b>is this one allowed to do that?</b>" },
        ],
      })}
    </div>
    <div class="block"><h3 class="block-title">⚙️ Switching it on</h3>
      ${$nginx`
        server {
            listen 443 ssl;
            server_name shop.bakery.internal;
            ssl_certificate         /etc/ssl/shop/fullchain.pem;
            ssl_certificate_key     /etc/ssl/shop/privkey.pem;

            ssl_client_certificate  /etc/ssl/bakery-root.crt;   # whose passports count?
            ssl_verify_client       on;                         # no passport, no entry
            ssl_verify_depth        2;

            location / {
                proxy_set_header X-Client-Name $ssl_client_s_dn; # tell the program behind who it is
                proxy_pass http://localhost:8080;
            }
        }
      `}
      ${$sh`
        # knocking, with a passport
        $ curl --cacert bakery-root.crt --cert oven-chain.pem --key oven.key https://shop.bakery.internal/

        # and without: the server hangs up
        tlsv13 alert certificate required
      `}
    </div>
    <div class="block"><h3 class="block-title">⚠️ Knowing who isn't the same as being allowed to</h3>
      <p>The most common mistake: “It has a certificate from our CA, so it may do anything.” Then every oven may read the payroll! The certificate says <b>who</b>. A rule must say <b>what they may do</b>.</p>
      ${dodont(["Use your <b>own CA</b> as the only welcome one, best of all one just for this purpose", "Check the name in the certificate, and write down who may do what", "Short lives: programs don't mind changing passports every few hours"], ["Accept certificates from public CAs as visitor passes: then anyone with a website gets in", "Trust a header like <code>X-Client-Name</code> that could also come from outside", "Give the same client certificate to all programs"])}
    </div>
    ${quiz([
      { q: "What's different about mTLS?", opts: ["It encrypts twice", "The client shows a certificate too", "It's faster"], ok: 1, why: "Mutual = on both sides." },
      { q: "A program shows a valid certificate from your CA. May it do everything?", row: true, opts: ["Yes", "No, only what a rule allows"], ok: 1, why: "Authentication says who. Authorization says what." },
      { q: "Where should client certificates come from?", row: true, opts: ["A public CA", "Your own CA"], ok: 1, why: "Public ones have had only <code>serverAuth</code> since 2026/27 anyway." },
    ])}
    ${recap(["mTLS: both sides show a certificate and prove they have the key.", "Perfect for programs among themselves: no passwords lying around.", "The certificate says who. A separate rule has to say what they may do."])}`,
  });

  PK.add({
    id: "workload", part: "own", level: 3, minutes: 7,
    title: "Passports for programs: SPIFFE",
    tag: "Ten thousand little programs, born today, gone tomorrow. Who writes their papers?",
    html: () => `
    <div class="split">
      <div>
        <p>In a big cluster programs come and go by the minute. An IP address says nothing, and neither does a machine name. What counts is: <b>which program is this?</b></p>
        <p>For that there's a standard with a funny name: <b>SPIFFE</b>. Every program gets an address of its own, and it stands in the certificate, in the SAN, as type URI:</p>
        ${PK.codeBox("spiffe://bakery.internal/ns/shop/sa/oven", { lang: "text", title: "a program's name" })}
        <p>The passport is fetched automatically, lives for about an <b>hour</b>, and <span class="hl">nobody ever has to look after a password again</span>.</p>
      </div>
      ${stage("workload", "The passport machine", "press a button")}
    </div>
    ${eli5(`<p>At a children's party everybody gets a <b>sticker with their name</b> at the door. Tomorrow there'll be new ones. If you lose yours: never mind, it's no good tomorrow anyway.</p>`, "🎈")}
    <div class="block"><h3 class="block-title">🔍 How does a program prove who it is?</h3>
      ${steps([
        ["It asks the agent next door", "On every machine there's a little helper. The program asks through a local socket: “Who am I?” It has <b>nothing</b> in its hands, no password, no token."],
        ["The agent looks at it", "It asks the operating system and Kubernetes: which process? which container? which service account? That's called <b>attestation</b>."],
        ["The agent asks the CA", "“This really is <code>shop/oven</code>.” The CA knows the agent, as the machine itself was checked before."],
        ["The program gets its passport", "It's called an <b>SVID</b>. The key was made on the spot. Half an hour later the agent fetches the next one."],
      ])}
    </div>
    <div class="block"><h3 class="block-title">🧰 Who does that?</h3>
      ${table(["", "What it is"], [
        ["<b>SPIFFE</b>", "the standard: what names look like, and how to get a passport"],
        ["<b>SPIRE</b>", "the program for it: a server (CA) and agents on each machine"],
        ["<b>Istio, Linkerd</b>", "service meshes: they build mTLS between all programs, <b>without</b> changing the programs"],
        ["<b>cert-manager + csi-driver-spiffe</b>", "for smaller clusters that already have cert-manager"],
        ["<b>cloud identities</b>", "the same idea with signed tokens instead of certificates"],
      ])}
    </div>
    <div class="block"><h3 class="block-title">🤝 Two kingdoms</h3>
      <p>The first part of the name is the <b>trust domain</b>: <code>bakery.internal</code>. If Penny works with the mill, they swap their <b>roots</b>, not passports. Then Penny's programs accept <code>spiffe://mill.example/…</code>, but every name shows clearly where it's from. That's called <b>federation</b>.</p>
    </div>
    ${quiz([
      { q: "How does a program prove itself to the SPIFFE agent?", opts: ["With a password from a file", "Not at all: the agent looks at who it is", "With an e-mail"], ok: 1, why: "Attestation. So there's no first secret that could be stolen." },
      { q: "Why is a life of one hour no problem here?", opts: ["Nobody checks it", "The agent fetches new ones all the time by itself", "Programs sleep at night"], ok: 1, why: "Short-lived only works with robots. With robots it's easy." },
    ])}
    ${recap(["SPIFFE gives every program a name that's in its certificate.", "An agent looks at the program and gets it a passport, so there's no first secret.", "Service meshes give you all that without touching the programs."])}`,
  });

  PK.add({
    id: "other-uses", part: "own", level: 2, minutes: 9,
    title: "Not just websites",
    tag: "Programs, e-mails, SSH, Wi-Fi, passports, bank cards, light bulbs. Stamps everywhere!",
    html: () => `
    <div class="split">
      <div>
        <p>“This key belongs to that name, and somebody vouches for it.” You can use that for far more than websites.</p>
        <p>The building blocks are always the same: keys, certificates, a chain, a root. Only the <b>question</b> changes: who is the guard, and what's in his little book?</p>
      </div>
      ${stage("other-uses", "The stamp museum", "press a button")}
    </div>
    ${eli5(`<p>A stamp can be on a letter, on your hand after the fair, on a cheese, or in a library book. Always ink, always a different message.</p>`, "🧀")}
    <div class="block"><h3 class="block-title">💾 Signed programs</h3>
      <p>When you install an app, the system checks: who made it? Has it been changed? Two details are different from websites:</p>
      ${term([
        ["Timestamps", "The certificate runs out, but the program should still start in ten years. So a <b>timestamp</b> is added: “was signed while the certificate was valid”.", "var(--n-yellow)"],
        ["Key in hardware", "For code signing from a public CA, the key has to live in a security chip since 2023. And since 1 March 2026 such a certificate lives for at most <b>460 days</b>.", "var(--n-orange)"],
        ["Sigstore: no key at all", "The new idea: your build robot logs in, gets a certificate for <b>10 minutes</b>, signs, throws the key away. A public log remembers it. Nothing left to steal.", "var(--n-green)"],
      ])}
    </div>
    <div class="block"><h3 class="block-title">🖥️ SSH with certificates</h3>
      <p>You know “The authenticity of host … can't be established”? And files called <code>authorized_keys</code> with 200 keys, half of them from people who left long ago? SSH has its own small certificates for this (not X.509, much simpler):</p>
      ${$sh`
        # the CA signs Penny's key: valid for 8 hours, for the user name penny
        $ ssh-keygen -s ssh_ca -I penny -n penny -V +8h penny.pub
        Signed user key penny-cert.pub: id "penny" serial 0 for penny valid from … to …

        # on the servers: one single line in sshd_config, then never touch them again
        # TrustedUserCAKeys /etc/ssh/ssh_ca.pub
      `}
      <p>Tonight the certificate runs out. If someone leaves the company, you don't have to tidy up 300 servers.</p>
    </div>
    <div class="block"><h3 class="block-title">🗺️ And there's more</h3>
      ${flips([
        { e: "✉️", t: "E-mail: S/MIME", s: "signed and secret", c: "var(--n-pink)", back: "A certificate for <code>penny@bakery.example</code>. The other side sees that it's from you. To encrypt, you need <b>their</b> certificate first." },
        { e: "📶", t: "Wi-Fi: EAP-TLS", s: "802.1X", c: "var(--n-blue)", back: "The laptop shows its certificate to the network. Important: the laptop has to check the network's certificate too, or Faker builds a twin." },
        { e: "🖋️", t: "Signed PDFs", s: "eIDAS in Europe", c: "var(--n-yellow)", back: "A “qualified” signature counts in court like one on paper. The EU has its own list of trusted authorities." },
        { e: "🛂", t: "Passports", s: "with a chip", c: "var(--n-green)", back: "Every country has a root CA. The countries swap them, and then the gate can check a chip from the other end of the world." },
        { e: "💳", t: "Bank cards", s: "EMV", c: "var(--n-orange)", back: "Card company → bank → card. The terminal knows the roots of the card companies, and checks even without a network." },
        { e: "💡", t: "Light bulbs", s: "Matter", c: "var(--n-purple)", back: "Every Matter device has a certificate from its maker. So your home can check that it's real before letting it in." },
        { e: "🥾", t: "Secure Boot", s: "your PC's first second", c: "var(--n-red)", back: "The computer only starts signed software. The certificates from 2011 for that ran out in 2026, so millions of PCs had to be given new ones. Roots get old everywhere!" },
        { e: "📷", t: "Photos: C2PA", s: "where's it from?", c: "var(--n-teal)", back: "Cameras and programs sign where a picture comes from and what was changed. It doesn't prove that it's <i>true</i>, only who says so." },
        { e: "🤖", t: "Android apps", s: "the odd one out", c: "var(--n-lime)", back: "They're <b>self-signed</b>! Nobody asks who you are. What counts is only: is the update from the same key as last time?" },
      ])}
    </div>
    ${quiz([
      { q: "Why does signed software need a timestamp?", opts: ["So you know how old it is", "So that the signature still counts when the certificate has run out", "Because the law says so"], ok: 1, why: "It proves that it was signed while everything was still valid." },
      { q: "What's the trick with Sigstore?", opts: ["Very long keys", "Keys that only live for minutes, plus a public log", "A secret server"], ok: 1, why: "What has been thrown away can't be stolen." },
    ])}
    ${recap(["The same building blocks protect apps, e-mail, SSH, Wi-Fi, passports and bank cards.", "What changes is who checks, and which roots they know.", "The trend is the same everywhere: short lives, robots, public logs."])}
    ${deeper([["The IoT Sketchbook", "../IOT/index.html"], ["The Security Sketchbook", "../security/index.html"]])}`,
  });
})();
