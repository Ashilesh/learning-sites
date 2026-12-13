# The Security Sketchbook — topic outline & build notes

Working file for `security/`. Lists every chapter, its 3D scene and its interactive bits, and how
the site is put together. Keep "Build status" current (it is what survives a context compaction).

**Running story:** Pawville, a small town of animals. The thing to protect is a **cookie jar**.
- 🐰 **Alice** the rabbit and 🐻 **Bob** the bear: ordinary users (the names cryptographers use)
- 🦝 **Rocky** the raccoon: every attacker (Eve who listens, Mallory who meddles, the malware author…)
- 🦉 **Olive** the owl: the defender / guard / security engineer

**Not a copy of the other books:** `Cybersecurity/` is the light beginner notebook, `Cryptography/` and
`PQC*/` go deep on maths, `BOM/` on SBOMs, `Networking/` on packets, `eBPF/` on kernel sensors. This book
is the whole field, basic to advanced; it links to those ("go deeper") instead of repeating them.

## How the site is built (no build step)
- `index.html` shell → loads three.js r128 (CDN), then js files in order, then `SK.boot()`.
- `js/kit.js` 3D engine (same as kafka/), `js/world.js` landscape, `js/core.js` router + widgets (`SK.*`),
  `js/crypt.js` tiny real crypto for the labs (sync SHA-256, HMAC, TOTP, base64url, modpow),
  `js/labs.js` hands-on labs: `SK.labs.<id> = (el) => …`, placed with `SK.lab("<id>", "title")`.
- Chapters: `SK.add({id, part, level 1-4, minutes, title, tag, html})` in `js/ch-*.js`.
  Order = part order, then file order. Numbers are assigned by position: write `{{ch:<id>}}`, never "chapter N".
- 3D scenes: `Kit.register("<id>", x => …)` in `js/scenes-1/2/3.js`; builders (critter, safe, lock, key, letter,
  laptop, phone, rack, wall, jar…) live at the top of scenes-1.js as `P.*` (window.Props).
- Content helpers: stage, eli5, comic, flow, seq (tap-through sequence diagram), flips, tabs, term, steps, table,
  bars, dodont, stepper, quiz, checklist, recap, deeper (links to other books), sketch (inline SVG).
- `index.html` loads css/js with `?v=N`: bump N when a file changes.

## Chapters (59 + 4 bonus)

### Part 1 · Welcome: thinking about security
1. `what` What is security? — asset, threat, vulnerability, exploit, control; security vs safety vs privacy; why "perfect" doesn't exist; what it makes possible. 3D: the cookie jar. 
2. `cia` The three promises — confidentiality, integrity, availability + authenticity, non-repudiation, accountability; trade-offs. 3D: three-legged stool. Game: which promise broke?
3. `attackers` Who attacks, and why — kids, criminals, insiders, hacktivists, nation states; motives; kill chain; MITRE ATT&CK; attacker economics; hats. 3D: kill-chain path, cut it anywhere.
4. `risk` Risk & threat modelling — likelihood × impact, 4 treatments, 4 questions, STRIDE, data-flow diagrams, trust boundaries, attack trees, CVSS/EPSS. 3D: 3×3 risk landscape. Lab: risk matrix.
5. `principles` Ten golden rules — defence in depth, least privilege, fail closed, small attack surface, secure by default, separation of duties, complete mediation, Kerckhoffs (open design), usability, assume breach. 3D: onion castle. Lab: Swiss cheese.

### Part 2 · Secret codes: cryptography
6. `codes` Secret codes & randomness — encoding vs encryption vs hashing; Caesar, frequency analysis, one-time pad, key space, entropy, CSPRNG. 3D: cipher wheel. Labs: Caesar + breaker.
7. `symmetric` One shared key — AES, block/stream, ECB vs CBC/CTR/GCM, nonces, AEAD, ChaCha20; nonce reuse. 3D: lockbox mail. Lab: ECB penguin.
8. `hashing` Fingerprints — properties, avalanche, SHA-2/3/BLAKE3, broken MD5/SHA-1, birthday, HMAC, Merkle trees. 3D: blender. Labs: live SHA-256, Merkle tamper.
9. `publickey` Public keys & handshakes — padlocks, Diffie-Hellman paint, RSA, elliptic curves, hybrid encryption, post-quantum. 3D: paint mixing. Lab: small-number DH.
10. `certificates` Signatures & certificates — signing, X.509, CA chain, CT logs, revocation, short lifetimes, ACME, mTLS. 3D: chain of trust. Lab: sign & tamper.
11. `tls` HTTPS & TLS 1.3 — handshake, forward secrecy, MITM, HSTS, what the padlock does not promise. 3D: armoured tunnel. Seq: TLS 1.3.
12. `keys` Keeping keys safe — key life cycle, KMS, HSM, envelope encryption, rotation, secrets managers, leaked secrets. 3D: keys in keys.
13. `zkp` Zero-knowledge proofs — cave, colour-blind friend, completeness/soundness/zero-knowledge, commitments, Schnorr with real numbers, Fiat-Shamir, circuits, SNARK vs STARK, uses (age proof, rollups, private login), pitfalls. 3D: the cave. Labs: cave odds, Schnorr.
14. `privacytech` Magic of modern crypto — E2EE + double ratchet, Shamir secret sharing, MPC, homomorphic encryption, differential privacy, Tor/onion routing, TEEs, PQC. 3D: onion routing. Lab: Shamir split.
15. `stego` Hidden messages & real photos — steganography vs encryption vs watermark, LSB, printer dots, detectors, C2PA provenance. 3D: painting. Lab: hide text in pixels.
16. `blockchain` Blockchains & smart contracts — hash chain, PoW/PoS, 51%, reentrancy, keys, bridges, oracles, "do I need one?". 3D: chained pages. Lab: proof of work.

### Part 3 · Identity: who are you, what may you do?
17. `passwords` Passwords — storing (hash+salt+pepper, Argon2id), cracking, stuffing/spraying, managers, NIST rules. 3D: cracking race. Lab: crack-time meter.
18. `mfa` Extra locks (MFA) — factors, SMS/SIM swap, TOTP, push fatigue, number matching, hardware keys, recovery. 3D: three gates. Lab: live TOTP.
19. `biometrics` Fingers, faces, voices — templates, FAR/FRR, liveness, on-device vs database, 1:1 vs 1:many, fairness. 3D: face reader. Lab: threshold.
20. `passkeys` Passkeys & WebAuthn — key pair per site, register + sign-in ceremonies, origin binding, user presence/verification, synced vs device-bound, attestation, cross-device, recovery, roll-out, code. 3D: passkey vs fake site. Lab: real ECDSA challenge, try phishing it.
21. `sessions` Sessions, cookies & JWTs — cookie flags, session fixation/hijack, JWT anatomy, alg=none, short access + refresh rotation, revocation, sender-constrained tokens. 3D: wristband. Lab: JWT inspector.
22. `oauth` OAuth 2 in detail — valet key, roles, code + PKCE, state, scopes, client types, other grants (client credentials, device), removed grants, refresh, DPoP/mTLS, PAR, OAuth 2.1, attacks. 3D: valet key. Seq: full flow; seq: stolen code; Lab: PKCE maker.
23. `oidc` OIDC & single sign-on — ID token vs access token, claims, nonce, discovery/JWKS, userinfo, logout, SAML, Kerberos, SCIM, federation, workload identity. 3D: passport office. Seq + validate-the-token game.
24. `wallet` Digital ID & wallets — issuer/holder/verifier, selective disclosure, SD-JWT, mdoc, holder binding, EUDI. 3D: one line of the card. Lab: salted hashes.
25. `authz` What may you do? — ACL, RBAC, ABAC, ReBAC, capabilities, MAC/DAC, policy engines, IDOR/BOLA, confused deputy, privilege escalation, PAM/JIT. 3D: hotel keycards. Lab: access simulator.

### Part 4 · How attacks work (so you can stop them)
26. `social` Tricking people — phishing, spear, vishing, smishing, pretexting, BEC, quishing, deepfakes, ClickFix; SPF/DKIM/DMARC. 3D: fishing pond. Lab: spot the phish.
27. `malware` Malware zoo — virus, worm, trojan, ransomware, spyware/infostealer, rootkit, botnet, wiper, fileless; delivery, persistence, C2. 3D: worm in a network vs segmentation/patching.
28. `lateral` Inside the castle — lateral movement, Active Directory, pass-the-hash, Kerberoasting, golden ticket, living off the land, tiers, LAPS. 3D: room by room. Lab: cut the attack graph.
29. `injection` Injection — SQLi, NoSQL, command, template, prompt; parameterised queries; OWASP Top 10:2025. 3D: the order form. Lab: SQLi sandbox.
30. `browser` Browser attacks — same-origin policy, XSS (3 kinds), CSRF, clickjacking, CORS, CSP, Trusted Types, SRI. 3D: XSS post-it. Lab: XSS escape.
31. `bots` Bots, fraud & abuse — stuffing, scalping, card testing, fake accounts, rate limits, CAPTCHA, signals, account takeover. 3D: bakery queue. Lab: token bucket.
32. `server` Server & API attacks — IDOR/BOLA, SSRF, path traversal, file upload, deserialisation, XXE, race conditions, business logic, request smuggling, misconfiguration, error handling, rate limits. 3D: SSRF messenger.
33. `wireless` Through the air — evil twin, WPA3, Bluetooth, NFC, RFID, car-key relay, fake masts, trackers, GPS spoofing. 3D: relay attack. Lab: rolling code.
34. `memory` Memory bugs — stack, buffer overflow, use-after-free, integer overflow, format string; canary, NX, ASLR, CFI, ROP idea, memory-safe languages. 3D: overflowing cups. Lab: overflow.
35. `hardware` Side channels, hardware & physical — timing, power, cache, Spectre/Meltdown, Rowhammer, constant time; secure boot, TPM, secure enclave, USB drops, tailgating, tamper evidence. 3D: the leaky safe. Lab: timing attack.
36. `supplychain` Supply chain — dependencies, typosquatting, maintainer takeover, build compromise, SolarWinds, Log4Shell, xz, npm worms; SBOM, lockfiles, signing, SLSA, cooldown. 3D: poisoned ingredient.
37. `ai` AI security — prompt injection (direct/indirect), lethal trifecta, poisoning, adversarial examples, model theft, data leaks, agents & tools/MCP, OWASP LLM Top 10. 3D: robot butler.

### Part 5 · Taking things apart (for good)
38. `reverse` Reverse engineering — what/why/legal, source → machine code, what's lost, static vs dynamic, toolbox, the workflow, strings, file formats. 3D: unfolding the toy robot. Lab: crackme.
39. `reverse2` Reading assembly & deep RE — registers, stack, calls, branches, patterns, debugger, patching, obfuscation/packing/anti-debug, malware analysis lab, YARA, firmware, protocols, mobile. 3D: tiny CPU. Stepper: password check in assembly.
40. `ethical` Ethical hacking — permission, pentest phases, red/blue/purple, bug bounty, disclosure, CVE, fuzzing, CTFs, tools. 3D: mystery maze. Lab: mini CTF.

### Part 6 · Defending
41. `network` Network defence — firewalls, NAT, segmentation, DMZ, IDS/IPS, VPN/WireGuard, DNS security, Wi-Fi, ARP/DNS spoofing, DDoS, WAF. 3D: firewall gate. Lab: firewall rules.
42. `endpoint` Devices & operating systems — patching, users, sandboxes, syscalls, disk encryption, EDR, hardening, phones (app permissions), backups, SELinux. 3D: app sandboxes.
43. `mobile` Phone apps — sandbox, keystore, unpacking, deep links, pinning, root checks, MASVS. 3D: inside the phone. Lab: audit an app.
44. `cloud` Cloud, containers & Kubernetes — shared responsibility, IAM, public buckets, metadata, container isolation, image scanning, K8s RBAC/network policies/admission, IaC, CSPM. 3D: shared responsibility tower.
45. `ics` When computers move things — OT vs IT, PLC/SCADA/SIS, Purdue/IEC 62443, Stuxnet/Triton, cars, medical, gadgets. 3D: water tower. Lab: zones.
46. `zerotrust` Zero trust — castle vs hotel, PEP/PDP, signals, device posture, micro-segmentation, continuous checks, service identity, migration. 3D: checks at every door. Lab: policy engine.
47. `data` Data protection & privacy — classification, minimisation, at rest/in transit/in use, tokenisation, masking, anonymisation vs pseudonymisation, GDPR, DLP, retention, deletion. 3D: data life-cycle belt. Lab: re-identify.
48. `tracking` Who's following you online? — cookies, pixels, fingerprinting, brokers, OSINT, photo metadata. 3D: the little eyes. Lab: your own fingerprint.
49. `vpntor` VPN & Tor — what HTTPS/VPN/Tor hide from whom, kinds of VPN, protocols, advert myths, leaks and kill switch, choosing one; circuits, guards, exits, .onion, dark web, how masks fall, bridges, mixnets, Tails. 3D: who knows what? Lab: who sees what.
50. `detect` Detection & monitoring — logs, SIEM, EDR/XDR, SOC, signatures vs behaviour, false positives, honeypots, canary tokens, threat hunting, threat intel, Pyramid of Pain. 3D: watchtower. Lab: find the attacker in the log.
51. `incident` Incident response & recovery — prepare/detect/contain/eradicate/recover/learn, forensics, chain of custody, 3-2-1-1-0 backups, ransomware, communications. 3D: fire drill. Game: tabletop.

### Part 7 · Building it right
52. `sdlc` Secure development — shift left, threat modelling, code review, SAST/DAST/SCA, secrets scanning, fuzzing, CI/CD hardening, security tests, patch SLAs. 3D: pipeline with gates.
53. `design` Design decisions, simple → complex — sessions vs tokens, build vs buy auth, where to encrypt, RBAC→ReBAC, monolith vs services, multi-tenant isolation, secrets, secure defaults, ladder of maturity. 3D: balance scale. Decision picker.
54. `capstone` Build it: a safe photo app — one feature at a time, threats → controls; a click's journey through every defence. 3D: the whole town lights up. Stepper.
55. `payments` How money stays safe — EMV, tokens, 3 digits, skimmers, webhooks, idempotency, PCI. 3D: beep! Lab: Luhn.
56. `practices` Best practices for everyone — kids, families, developers, admins, small companies; checklists; myths.
57. `family` Staying safe together — grooming pattern, sextortion help, bullying, parents, AI chatbots, stalkerware, grandparents. 3D: friendly bunny. Lab: traffic lights.
58. `governance` Rules, laws & ethics — policies, ISO 27001, SOC 2, NIST CSF 2.0, CIS, PCI DSS, GDPR, NIS2, CRA; audits; compliance ≠ security; metrics; security culture. 3D: ladder/compass.
59. `stories` Famous break-ins — Morris worm, Stuxnet, Heartbleed, WannaCry, NotPetya, Equifax, Capital One, SolarWinds, Colonial, Log4Shell, MOVEit, xz, npm worm; what each teaches. 3D: museum.

### Bonus
`cheatsheet`, `glossary`, `bigquiz`, `next` (practise legally, careers, certificates, books).

## Build status
Finished 2026-12-13: shell, 60 scenes, 45 labs, 59 chapters + 4 bonus pages, linked from the home page.
The 13 chapters of the second round live in js/ch-more-1.js and ch-more-2.js (placed with `after: "<id>"`), their labs in js/labs-2.js, their scenes in js/scenes-4.js.
To check after a change: every route without console errors, labs react to clicks, 375px has no sideways scroll, light and dark.
