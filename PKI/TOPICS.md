# The PKI Sketchbook: topic outline & build notes

Working file for `PKI/`. Lists every chapter, its 3D scene and its labs, and how the site is put together.

**Running story:** the town of Stampville and its passport office. A certificate is a passport for a name.
- 🐷 **Penny** = you, owner of `bakery.example` · 🐢 **Rooty** = the root CA, trusted by everyone, nearly always asleep · 🦫 **Izzy** (he) = the issuing (intermediate) CA
- 🐶 **Sniff** = the browser, checks every passport · 🤖 **Acme** = the ACME client · 🦊 **Faker** = the attacker

**Facts checked 2026-12-17 (primary sources; these move fast, so recheck before editing):**
- CA/Browser Forum maximum TLS lifetime: 398 d → **200 d (2026-03-15)** → 100 d (2027-03-15) → **47 d (2029-03-15)**; domain-check reuse 398 / 200 / 100 / 10 d. Short-lived = 7 d or less.
- Revocation within 24 h or 5 d. MPIC: at least 5 remote viewpoints since 2026-12-15. DNSSEC checks since 2026-03-15. Phone validation ends 2027-03-15, e-mail validation 2028-03-15. CAA `accounturi` / `validationmethods` must be honoured from 2027-03-15.
- Let's Encrypt: 90 d → 64 d (2027-02-10) → 45 d (2028-02-16); profiles `classic`, `tlsserver`, `shortlived`; OCSP off since 2025-08-06; expiry mails stopped June 2025; recommends P-384 or RSA 3072 (2026-12-03); MTC general availability aimed for early February 2027 (staging only so far).
- Chrome: serverAuth-only leaves and automation from 2027-03-15; at most 2 roots per CA from 2027-09-15; 2 SCTs up to 180 d, 3 above; quantum-safe root program policy v1.0.0 (2026-12-04); ML-DSA X.509 for private PKI since Chrome 150.
- October 2026: eMudhra (eight intermediates with guessable keys, one was the number 4), and the `.gh` / `.sl` / `.as` registry hijacks.
- RFC 9881 (ML-DSA in X.509), RFC 9909 (SLH-DSA in X.509). FN-DSA not final. Code signing certificates: 460 d at most since 2026-03-01.
- Versions: OpenSSL 4.1.1, Certbot 5.12.0, step-ca 0.31.0, cert-manager 1.21.3, mkcert 1.4.4.

**Commands:** the OpenSSL and ssh-keygen commands that make, check, convert and revoke certificates were run with OpenSSL 4.1.0. The step-ca, mkcert, cosign, nginx, Caddy and cert-manager
snippets follow the official docs but were **not** run.

**Sources:** cabforum.org (baseline requirements) · letsencrypt.org (upcoming-features, docs/profiles, docs/challenge-types, certificates, 2026/06/03/pq-certs, 2026/12/03/crypto-algorithms) ·
googlechrome.github.io (chromerootprogram, CertificateTransparency/ct_policy) · blog.google/security (ccTLD hijacks, quantum-safe HTTPS) · thehackernews.com (eMudhra) ·
words.filippo.io/nsa-advisory · datatracker.ietf.org (draft-ietf-plants-merkle-tree-certs) · rfc-editor.org · hacks.mozilla.org (CRLite)

## How the site is built (no build step)
- `index.html` shell → three.js r128 (CDN) → js files in order → `PK.boot()`. css/js are loaded with `?v=N`: bump on change.
- `js/kit.js` 3D engine · `js/world.js` landscape · `js/core.js` router, drawer, search, highlighter and HTML helpers (`PK.*`).
- `js/minica.js`: MiniCA, a small real certificate authority (DER writer and reader, X.509, CSR, chain validation) on top of WebCrypto. Its output was checked against OpenSSL.
- `js/labs-1.js`, `js/labs-2.js`: `PK.labs.<id> = (el) => …`, placed with `PK.lab("<id>", title, sub)`; shared helpers are `PK.U`. The ceremony lab uses real Shamir secret sharing.
- `js/props.js`: all shared 3D builders (cast, passports, vault, gate, shops). `js/scenes-1…4.js`: one scene per chapter, scene id = chapter id.
- A scene: `Kit.set(x, width)` first, then objects, `x.caption(…)`, two to four `x.btn(…)` stories. Tweens only run once mounted, so set start positions directly.

## Chapters

### Trust and passports (`js/ch-welcome.js`)

| # | id | Title | 3D scene | Labs |
|---|---|---|---|---|
| 1 | `what-is` | What is PKI? | Two bakeries, one pig | – |
| 2 | `problem` | The fox in the middle | Who's on the other end? | – |
| 3 | `keys` | Two keys and a signature | The signing machine | `sign` |
| 4 | `certificate` | A certificate is a passport | How a passport is made | – |
| 5 | `chain` | The chain of trust | Three links up to the tortoise | – |
| 6 | `first-cert` | Your first certificate in five minutes | The passport printer | `makecert` |

### Inside a certificate (`js/ch-inside.js`)

| # | id | Title | 3D scene | Labs |
|---|---|---|---|---|
| 7 | `fields` | Reading a certificate | The passport, page by page | `reader` |
| 8 | `formats` | Files: PEM, DER, PFX and friends | Russian dolls | `der` |
| 9 | `names` | Names and wildcards | What the star can reach | `match` |
| 10 | `extensions` | Extensions: what it may be used for | Doors and permits | `purpose` |
| 11 | `csr` | The application form: CSR | Penny fills in a form | `csr` |
| 12 | `algorithms` | Which key should I take? | The key shop | – |

### How it gets checked (`js/ch-check.js`)

| # | id | Title | 3D scene | Labs |
|---|---|---|---|---|
| 13 | `validate` | What the guard checks | Sniff at work | `validator` |
| 14 | `trust-stores` | Sniff's little book: trust stores | The book of stamps | `trust` |
| 15 | `errors` | Error pages, decoded | The certificate hospital | `doctor` |
| 16 | `cross-signing` | Two roads to the top: cross-signing | Two roads, one key | – |
| 17 | `revocation` | Cancelled! Revocation | The list of lost passports | `revoke` |
| 18 | `ct` | The public diary: Certificate Transparency | The diary nobody can tear a page out of | `ct` |

### Getting one for a website (`js/ch-get.js`)

| # | id | Title | 3D scene | Labs |
|---|---|---|---|---|
| 19 | `ca-job` | What a public CA does all day | The stamping hall | – |
| 20 | `domain-proof` | Prove it's yours | A flag in the window | `proof`, `mpic` |
| 21 | `acme` | ACME, the robot | Acme on his rounds | – |
| 22 | `lifetimes` | From 5 years to 47 days | The shrinking candle | `life` |
| 23 | `caa` | The note on the door: CAA | The note on the door | `caa` |
| 24 | `servers` | Setting up the server | Hanging up the passport | – |

### Running your own authority (`js/ch-own.js`)

| # | id | Title | 3D scene | Labs |
|---|---|---|---|---|
| 25 | `private-pki` | Do I need my own authority? | The village office | – |
| 26 | `root-ceremony` | The key ceremony | Three keys, one vault | `ceremony` |
| 27 | `build-ca` | Build one: a two-level CA with OpenSSL | Brick by brick | – |
| 28 | `tools` | Tools that do it for you | The tool shelf | – |
| 29 | `kubernetes` | Certificates in Kubernetes | The harbour office | – |
| 30 | `mtls` | Mutual TLS: both show their passport | Passport against passport | `mtls` |
| 31 | `workload` | Passports for programs: SPIFFE | The passport machine | – |
| 32 | `other-uses` | Not just websites | The stamp museum | – |

### When it goes wrong, and what's next (`js/ch-pro.js`)

| # | id | Title | 3D scene | Labs |
|---|---|---|---|---|
| 33 | `disasters` | Famous disasters | The museum of broken stamps | – |
| 34 | `monitoring` | The alarm clock and the list | The watchtower | `monitor` |
| 35 | `key-compromise` | The key is gone! | Fire drill | `incident` |
| 36 | `quantum` | Quantum computers and passports | Two locks, two deadlines | `size` |
| 37 | `mtc` | Merkle Tree Certificates | One signature for all | – |
| 38 | `decisions` | Decisions: a compass | The signpost | `advisor` |
| 39 | `golden-rules` | The golden rules | Rooty's wisdom | – |

### Bonus (`js/ch-bonus.js`)

| # | id | Title | 3D scene | Labs |
|---|---|---|---|---|
| · | `workshop` | The certificate workshop | Your passport office | `workshop` |
| · | `cheatsheet` | Cheat sheet | – | – |
| · | `glossary` | Glossary | – | – |
| · | `big-quiz` | The big quiz | – | – |

## Build status
Complete (2026-12-17): all 39 chapters, 4 bonus pages, 41 scenes, 23 labs.
