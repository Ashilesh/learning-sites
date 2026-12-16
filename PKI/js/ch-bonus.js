/* Bonus — workshop, cheatsheet, glossary, big-quiz (num: null) */
(function () {
  const { eli5, table, quiz, recap, steps, lab, stage, term } = PK;

  PK.add({
    id: "workshop", part: "bonus", num: null, level: 2, minutes: 15,
    title: "The certificate workshop",
    tag: "Your own authority, in your browser. Issue, check, cancel, download.",
    html: () => `
    <div class="split">
      <div>
        <p>Here you're the boss of the passport office. Rooty, Izzy and a pile of empty passports are waiting for you.</p>
        <p>Everything is <b>real</b>: real keys from your browser, real X.509 certificates, real signatures. You can download the files and use them with OpenSSL or on a test server. Nothing leaves this page, and when you close it, everything's gone.</p>
        <p><span class="hl">For practising only, please.</span> A real root key isn't born in a web page.</p>
      </div>
      ${stage("workshop", "Your passport office", "press a button")}
    </div>
    <div class="block"><h3 class="block-title">🏭 The workshop</h3>
      ${lab("workshop", "Stampville authority", "Runs only in this page")}
    </div>
    <div class="block"><h3 class="block-title">🎯 Ten little jobs</h3>
      ${PK.checklist("jobs", [
        "Issue a certificate for <code>shop.bakery.example</code>, and check it: green?",
        "Check the same one for a <b>different</b> address. Which question says no?",
        "Issue a wildcard, and find out which addresses it fits",
        "Issue one that lives for 1 day, then move the clock ahead two days",
        "Cancel a certificate, and watch it turn red",
        "Switch the cancellation check off. What happens now? (That's reality in many programs!)",
        "Issue a <b>client</b> certificate, and check it as a server",
        "Forget the intermediate, and look at the error",
        "Download root, chain and key, and run the <code>openssl verify</code> line from {{ch:build-ca}}",
        "Open a certificate in the reader in {{ch:fields}} and find the serial number",
      ])}
    </div>`,
  });

  PK.add({
    id: "cheatsheet", part: "bonus", num: null, minutes: 5,
    title: "Cheat sheet",
    tag: "The commands you need again and again. Copy, adapt, done.",
    html: () => `
    <div class="block"><h3 class="block-title">🔍 Looking</h3>
      ${$sh`
        # a file
        $ openssl x509 -in cert.pem -noout -text
        $ openssl x509 -in cert.pem -noout -subject -issuer -dates -ext subjectAltName
        $ openssl x509 -in cert.pem -noout -fingerprint -sha256

        # a server
        $ openssl s_client -connect HOST:443 -servername HOST </dev/null | openssl x509 -noout -subject -dates
        $ openssl s_client -connect HOST:443 -servername HOST -showcerts </dev/null      # the whole chain

        # other files
        $ openssl req -in app.csr -noout -text -verify       # an application
        $ openssl crl -in list.crl -noout -text               # a revocation list
        $ openssl pkcs12 -in box.p12 -info -noenc             # a suitcase
      `}
    </div>
    <div class="block"><h3 class="block-title">✅ Checking</h3>
      ${$sh`
        # the whole chain, strictly, with name
        $ openssl verify -x509_strict -purpose sslserver -verify_hostname HOST \
            -CAfile root.crt -untrusted intermediate.crt cert.pem

        # do key and certificate belong together? Both lines must be equal
        $ openssl x509 -in cert.pem -noout -pubkey | openssl sha256
        $ openssl pkey -in key.pem -pubout         | openssl sha256

        # will it still be good in 14 days? (exit code 0 = yes)
        $ openssl x509 -in cert.pem -noout -checkend 1209600
      `}
    </div>
    <div class="block"><h3 class="block-title">🔑 Making</h3>
      ${$sh`
        $ openssl genpkey -algorithm EC -pkeyopt ec_paramgen_curve:P-384 -out key.pem
        $ openssl genpkey -algorithm RSA -pkeyopt rsa_keygen_bits:3072 -out key.pem
        $ openssl genpkey -algorithm ML-DSA-65 -out key.pem                       # OpenSSL 3.5+

        # application
        $ openssl req -new -key key.pem -out app.csr -subj "/CN=HOST" -addext "subjectAltName=DNS:HOST"

        # self-signed, for a quick test
        $ openssl req -x509 -newkey ec -pkeyopt ec_paramgen_curve:P-384 -noenc -keyout key.pem \
            -out cert.pem -days 30 -subj "/CN=localhost" -addext "subjectAltName=DNS:localhost,IP:127.0.0.1"
      `}
    </div>
    <div class="block"><h3 class="block-title">🔁 Converting</h3>
      ${$sh`
        $ openssl x509 -in cert.pem -outform DER -out cert.der                     # PEM → DER
        $ openssl x509 -in cert.der -inform DER -out cert.pem                      # DER → PEM
        $ openssl pkcs12 -export -inkey key.pem -in fullchain.pem -out box.p12     # → suitcase
        $ openssl pkcs12 -in box.p12 -noenc -out everything.pem                    # suitcase →
        $ cat cert.pem intermediate.pem > fullchain.pem                            # chain: leaf first!
      `}
    </div>
    <div class="block"><h3 class="block-title">📒 Adding your own root</h3>
      ${$sh`
        # Debian, Ubuntu (the ending must be .crt)
        $ sudo cp root.crt /usr/local/share/ca-certificates/bakery-root.crt && sudo update-ca-certificates

        # Fedora, RHEL
        $ sudo cp root.crt /etc/pki/ca-trust/source/anchors/ && sudo update-ca-trust

        # macOS
        $ sudo security add-trusted-cert -d -r trustRoot -k /Library/Keychains/System.keychain root.crt

        # Java
        $ keytool -importcert -cacerts -alias bakery-root -file root.crt

        # only for one program
        $ curl --cacert root.crt https://shop.bakery.internal
        $ NODE_EXTRA_CA_CERTS=root.crt node app.js
        $ REQUESTS_CA_BUNDLE=root.crt python app.py      # replaces the public ones!
      `}
    </div>
    <div class="block"><h3 class="block-title">🌐 DNS lines</h3>
      ${$dns`
        bakery.example.                  CAA  0 issue "letsencrypt.org"
        bakery.example.                  CAA  0 issuewild ";"
        parked.example.                  CAA  0 issue ";"
        _acme-challenge.bakery.example.  TXT  "gfj9Xq...Rg85nM"
      `}
      ${$sh`
        $ dig +short CAA bakery.example
        $ dig +short TXT _acme-challenge.bakery.example
      `}
    </div>
    <div class="block"><h3 class="block-title">🔢 Numbers to remember</h3>
      ${table(["What", "Value (December 2026)"], [
        ["Public TLS certificate, at most", "200 days · from 15 March 2027: 100 · from 15 March 2029: 47"],
        ["Let's Encrypt", "90 days · from 10 February 2027: 64 · from 16 February 2028: 45 · <code>shortlived</code>: about 6"],
        ["Short-lived (needs no revocation)", "7 days or less"],
        ["Renew when", "a third of the life is left, or better: ask with ARI"],
        ["Alarm when", "a quarter is left"],
        ["Log receipts for Chrome", "2 up to 180 days, 3 for longer ones"],
        ["CA has to revoke a stolen key within", "24 hours"],
        ["Code signing, at most", "460 days"],
        ["Good key today", "ECDSA P-384 or RSA 3072"],
      ])}
    </div>`,
  });

  const G = [
    ["ACME", "The language in which a robot orders certificates from a CA (RFC 8555)."],
    ["AIA", "Authority information access: an address in the certificate where you can fetch the issuer's one."],
    ["ARI", "ACME renewal information: the CA tells the robot when to renew (RFC 9773)."],
    ["ASN.1", "The language that describes what's inside a certificate. DER writes it as bytes."],
    ["Attestation", "Finding out what a program or device really is, by looking instead of asking for a password."],
    ["Baseline Requirements", "The rule book for public CAs, from the CA/Browser Forum."],
    ["CA", "Certificate authority: whoever signs certificates."],
    ["CAA", "DNS record that says which CAs may issue for a domain."],
    ["Certificate", "A name and a public key, signed by somebody."],
    ["Chain", "Leaf, intermediate, root: one signs the next."],
    ["CN", "Common name. Used to hold the website's name. Ignored by browsers today."],
    ["CRL", "Certificate revocation list: the signed list of cancelled certificates."],
    ["CRLite", "All revocations, squeezed into a small file that Firefox gets sent."],
    ["Cross-signing", "An old root also signs a new one, so that old devices trust it."],
    ["CSR", "Certificate signing request: the application form."],
    ["CT", "Certificate Transparency: public logs with every public certificate."],
    ["DCV", "Domain control validation: proving that a domain is yours."],
    ["DER", "Certificate as raw bytes."],
    ["DV, OV, EV", "Three levels of paperwork. The encryption is the same."],
    ["EKU", "Extended key usage: what a certificate is for, such as serverAuth."],
    ["Fingerprint", "Hash of the whole certificate. For comparing."],
    ["HSM", "Hardware security module: a safe that lets you use a key but never gives it away."],
    ["Intermediate", "The CA between root and leaf. Does the daily work."],
    ["Key ceremony", "The solemn birth of a root key, with script and witnesses."],
    ["Landmark", "A tree top that browsers know in advance. Keeps Merkle Tree Certificates small."],
    ["Leaf", "The certificate at the end of the chain, belonging to a server, a person or a program."],
    ["Merkle tree", "Fingerprints tied together two by two, up to a single one at the top."],
    ["ML-DSA", "The new quantum-safe signature. Quite big."],
    ["MPIC", "Checking a domain from several places in the world at once."],
    ["MTC", "Merkle Tree Certificate: one signature for a whole tree of certificates."],
    ["mTLS", "Mutual TLS: both sides show a certificate."],
    ["Name constraints", "A limit in a CA certificate: for which names it may sign."],
    ["Nonce", "A random number that's used only once."],
    ["OCSP", "Asking about a single certificate: still good? On its way out."],
    ["OID", "A worldwide number for a thing, such as 2.5.29.17 for the SAN."],
    ["PEM", "Certificate or key as text, with BEGIN and END."],
    ["PKCS#12", "Suitcase (.p12, .pfx) with certificate and private key."],
    ["PKI", "Public key infrastructure: the whole passport office."],
    ["Pre-certificate", "The draft that's sent to the logs before the real certificate is signed."],
    ["Private key", "The secret half. Signs. Never leaves home."],
    ["Public key", "The half for everybody. Checks signatures."],
    ["Revocation", "Cancelling a certificate before its time is up."],
    ["Root", "The top CA. Signs itself. Trusted because it's in the trust store."],
    ["SAN", "Subject alternative name: the list of names that really count."],
    ["SCT", "Signed certificate timestamp: a log's receipt."],
    ["Self-signed", "Signed with its own key. Normal for roots, suspicious for websites."],
    ["SPIFFE", "Standard for names and certificates of programs."],
    ["Stapling", "The server brings the OCSP answer along by itself."],
    ["TBS", "To be signed: the part of the certificate the signature covers."],
    ["Trust store", "The list of roots a device or program believes."],
    ["Wildcard", "A certificate with a star, such as *.bakery.example. One star, one level."],
    ["X.509", "The format of the certificates. From 1988, version 3 since 1996."],
  ];
  PK.add({
    id: "glossary", part: "bonus", num: null, minutes: 5,
    title: "Glossary",
    tag: "All the abbreviations, translated into plain words.",
    html: () => `
    <div class="block">
      <p>Type a few letters:</p>
      <p><input type="search" class="fld" data-search="#gloss" placeholder="🔎 e.g. OCSP" aria-label="Filter the glossary" style="width:100%;max-width:420px"></p>
      <div class="gloss" id="gloss">${G.map(([t, d]) => `<div><b>${t}</b><span>${d}</span></div>`).join("")}</div>
    </div>`,
  });

  PK.add({
    id: "big-quiz", part: "bonus", num: null, level: 2, minutes: 12,
    title: "The big quiz",
    tag: "Twenty questions. 14 right make you a stamp master.",
    html: () => `
    ${quiz([
      { q: "What does a certificate tie together?", opts: ["A name and a public key", "A password and an e-mail address", "Two computers"], ok: 0, why: "That's the whole idea." },
      { q: "Which key does the CA use to sign Penny's certificate?", opts: ["Penny's private key", "The CA's private key", "The CA's public key"], ok: 1, why: "And everybody checks with the CA's public key." },
      { q: "Where does trust in a root come from?", opts: ["From its signature", "From it being in the trust store", "From its price"], ok: 1, why: "Anybody can sign themselves." },
      { q: "The site works in the browser, but not with curl: “unable to get local issuer certificate”.", opts: ["The intermediate is missing on the server", "The key is too long", "The domain is wrong"], ok: 0, why: "Install <code>fullchain.pem</code>." },
      { q: "Which address does <code>*.bakery.example</code> cover?", opts: ["bakery.example", "shop.bakery.example", "a.shop.bakery.example"], ok: 1, why: "One star, one level." },
      { q: "Where's the name a browser checks?", row: true, opts: ["CN", "SAN", "Issuer"], ok: 1, why: "Subject alternative name." },
      { q: "What does <code>CA:FALSE</code> mean?", opts: ["The certificate is fake", "It may not sign other certificates", "The CA has been closed"], ok: 1, why: "basicConstraints." },
      { q: "Which domain proof do you need for a wildcard?", row: true, opts: ["http-01", "dns-01", "tls-alpn-01"], ok: 1, why: "Or the new persistent DNS record." },
      { q: "How long may a public certificate live that's issued in April 2029?", row: true, opts: ["47 days", "100 days", "398 days"], ok: 0, why: "From 15 March 2029." },
      { q: "Who checks the CAA record?", row: true, opts: ["The browser", "The CA"], ok: 1, why: "Before issuing." },
      { q: "What is an SCT?", opts: ["A receipt from a public log", "A key type", "A browser"], ok: 0, why: "Signed certificate timestamp." },
      { q: "Why is OCSP dying?", opts: ["It was too secure", "It told the CA what you visit, and didn't help when blocked", "It was too expensive"], ok: 1, why: "Browsers now get lists sent to them." },
      { q: "Your private key was on GitHub for five minutes. What do you do first?", opts: ["Delete it and hope", "New key and new certificate", "Close the website"], ok: 1, why: "Then install, revoke, investigate." },
      { q: "What does mTLS need that normal TLS doesn't?", opts: ["A certificate for the client", "Two servers", "A password"], ok: 0, why: "Mutual!" },
      { q: "Where does the root key live?", row: true, opts: ["On the CA server", "Offline in a vault", "In Git"], ok: 1, why: "The intermediate does the daily work." },
      { q: "Why does an issuing CA get <code>nameConstraints</code>?", opts: ["So that it can only sign for certain names", "So that it has a nice name", "So that it lives longer"], ok: 0, why: "It keeps a disaster small." },
      { q: "Which key do you take for a new server in December 2026?", opts: ["ECDSA P-384", "RSA 1024", "MD5"], ok: 0, why: "Or RSA 3072. (MD5 isn't even a key.)" },
      { q: "What's a Merkle Tree Certificate's trick?", opts: ["One signature for very many certificates", "It has no key", "It's printed on paper"], ok: 0, why: "Only the top gets signed." },
      { q: "What's special about an HSM?", opts: ["Keys can be used but not copied out", "It's extra cheap", "It makes certificates prettier"], ok: 0, why: "A safe with a chip." },
      { q: "Which sentence is right?", opts: ["The lock means the site is honest", "The lock means: right address, nobody listening", "The lock means there are no viruses"], ok: 1, why: "Chapter 1. And still the most important thing of all." },
    ])}
    <div class="block"><p>Not quite there yet? The <a href="#/glossary">glossary</a> and the <a href="#/golden-rules">golden rules</a> help. Then have another go!</p></div>`,
  });
})();
