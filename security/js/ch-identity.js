/* Part 3 · Identity: who are you, what may you do? */
(function () {
  const { stage, eli5, comic, flow, seq, flips, tabs, term, steps, table, bars, dodont, stepper, quiz, recap, checklist, lab, deeper, sketch, B, N, notes } = SK;

  SK.add({ id: "passwords", part: "identity", level: 1, minutes: 14, title: "Passwords", tag: "How they're stored, how they're cracked, and why long beats weird.", html: () => `
    ${eli5("<p>A password is a <b>secret word</b> at the clubhouse door. Trouble starts when you use the same word at <b>every</b> clubhouse: if one club leaves its list lying around, Rocky can walk into all of them.</p>")}
    ${stage("passwords", "the cracking race")}
    ${lab("password", "How long would yours last?", "Don't type a real one. (Nothing leaves this page, but it's a good habit.)")}
    ${B("🍳 How a website should store it", `<p>A good site <b>doesn't know</b> your password. It keeps only a slow, salted fingerprint.</p>
    ${flow([{ e: "⌨️", t: "password", s: "hunter2", c: "var(--n-yellow)" }, { e: "🧂", t: "+ salt", s: "random, different per user", c: "var(--n-blue)" }, { e: "🌶️", t: "+ pepper", s: "one secret, kept outside the database", c: "var(--n-red)" }, { e: "🐌", t: "Argon2id", s: "slow and memory-hungry on purpose", c: "var(--n-pink)" }, { e: "🗄️", t: "stored", s: "$argon2id$v=19$m=…", c: "var(--n-green)" }])}
    ${table(["How it's stored", "After a leak…"], [["plain text", { t: "everyone's password is readable. Unforgivable.", c: "no" }], ["MD5 / SHA-256", { t: "billions of guesses per second; most fall in hours", c: "no" }], ["SHA-256 + salt", { t: "no ready-made tables, but still far too fast", c: "mid" }], ["<b>Argon2id</b>, scrypt, bcrypt", { t: "a handful of guesses per second; strong ones survive", c: "yes" }]])}
    <div class="grid g3"><div class="card"><span class="e">🧂</span><h4>Why salt?</h4><p>Two people with the same password get different fingerprints. Rocky has to crack <b>each person separately</b>, and giant pre-made lists (rainbow tables) are useless.</p></div><div class="card"><span class="e">🌶️</span><h4>Why pepper?</h4><p>If only the database leaks, the pepper is still missing. It lives in a KMS or secrets manager ({{ch:keys}}).</p></div><div class="card"><span class="e">🐌</span><h4>Why slow?</h4><p>You log in once and don't notice 200 ms. Rocky wants to try ten billion. For him it's forever.</p></div></div>`)}
    ${B("👩‍💻 In code", tabs([{ label: "Python", html: py`
      from argon2 import PasswordHasher
      from argon2.exceptions import VerifyMismatchError

      ph = PasswordHasher()                 # sensible defaults, salt included

      stored = ph.hash("correct horse battery staple")
      # $argon2id$v=19$m=65536,t=3,p=4$<salt>$<hash>

      def login(stored, typed):
          try:
              ph.verify(stored, typed)      # compares in constant time
              return True
          except VerifyMismatchError:
              return False                  # same message as "no such user"!
      ` }, { label: "Java (Spring)", html: java`
      PasswordEncoder enc = Argon2PasswordEncoder.defaultsForSpringSecurity_v5_8();

      String stored = enc.encode(raw);       // random salt inside
      boolean ok    = enc.matches(raw, stored);
      ` }]))}
    ${B("🦝 Five ways to get a password", flips([{ e: "🔨", t: "Brute force", s: "try everything", c: "var(--n-yellow)", back: "<p>aaaa, aaab, aaac… Hopeless against length.</p>" }, { e: "📖", t: "Dictionary", s: "try the popular ones", c: "var(--n-orange)", back: "<p>Words, names, plus rules: a→@, add 1!, capital first. <code>P@ssw0rd1!</code> falls in a blink.</p>" }, { e: "🔁", t: "Credential stuffing", s: "try leaked pairs elsewhere", c: "var(--n-red)", back: "<p>The bakery leaks your login; a bot tries it at the bank. The <b>biggest</b> real-world problem, and the reason never to reuse.</p>" }, { e: "🚿", t: "Password spraying", s: "one password, all users", c: "var(--n-blue)", back: "<p>\"Winter2026!\" on 10,000 accounts, one try each. No account gets locked. Somebody always has it.</p>" }, { e: "🎣", t: "Just ask", s: "phishing", c: "var(--n-pink)", back: "<p>A fake login page. Length doesn't help at all; {{ch:passkeys}} do.</p>" }, { e: "🦠", t: "Infostealer", s: "malware on your laptop", c: "var(--n-purple)", back: "<p>Copies saved passwords <b>and login cookies</b> out of the browser. Often hidden in \"free\" game cheats and cracked software.</p>" }]))}
    ${B("📏 The modern rules", `<p>The old advice ("special character, change every 90 days") is officially dead. The US standards body NIST (SP 800-63B-4, 2025) says:</p>${dodont(["Make <b>length</b> count: 15+ when a password is the only lock, 8+ with MFA", "Allow long passphrases, spaces and emoji", "Allow paste and <b>password managers</b>", "Check new ones against lists of leaked passwords", "Slow down repeated guesses"], ["Demand 1 digit + 1 symbol + 1 capital", "Force a change every few months (change when there's a <b>reason</b>)", "\"Your first pet?\" security questions", "Password hints", "Say \"wrong password\" vs \"unknown user\""])}`)}
    ${N("green", "🔐 For you, today", "<p>Use a <b>password manager</b>. Remember <b>one</b> long passphrase, like four or five random words; let it invent the rest. Bonus: it refuses to fill in your password on a fake site, because the address doesn't match. Protect your <b>email</b> best of all: it can reset everything else.</p>")}
    ${quiz([{ q: "Which is strongest?", opts: ["<code>P@ssw0rd!</code>", "<code>otter-lamp-violin-cactus-moon</code>", "<code>Xk9#</code>"], ok: 1, why: "Five random words are easy to remember and far beyond guessing. (Not this one: it's on a website now.)" }, { q: "Two users have the same password. Their stored hashes are…", opts: ["the same", "different, thanks to the salt"], ok: 1, why: "Each gets their own random salt." }, { q: "A site emails you your old password when you click \"forgot\". What do you learn?", opts: ["Good service", "They store it readable. Change it, and everywhere you used it"], ok: 1, why: "A good site can only let you set a new one." }])}
    ${recap(["Long and unique beats short and weird. Let a manager do it.", "Store with Argon2id + salt (+ pepper). Never reversible.", "Reuse is the real killer: credential stuffing.", "A password alone isn't enough. Next: {{ch:mfa}}."])}
  ` });

  SK.add({ id: "mfa", part: "identity", level: 1, minutes: 11, title: "Extra locks: MFA", tag: "Something you know, something you have, something you are.", html: () => `
    ${eli5("<p>To get into the treehouse you must say the password <b>and</b> show your friendship bracelet. Rocky overheard the password, but he hasn't got the bracelet. Two <b>different kinds</b> of proof: that's multi-factor authentication.</p>")}
    ${stage("mfa", "three gates")}
    <div class="grid g3"><div class="card c-top" style="border-top-color:var(--yellow)"><span class="e">🧠</span><h4>Know</h4><p>password, PIN</p><p class="muted">can be told, guessed, phished</p></div><div class="card c-top" style="border-top-color:var(--blue)"><span class="e">📱</span><h4>Have</h4><p>phone, security key, smart card</p><p class="muted">can be lost or stolen</p></div><div class="card c-top" style="border-top-color:var(--pink)"><span class="e">🫆</span><h4>Are</h4><p>finger, face</p><p class="muted">can't be changed! So it should only unlock <b>your device</b>, never be sent away ({{ch:biometrics}})</p></div></div>
    <p>Password + PIN isn't two-factor: it's the same kind twice.</p>
    ${lab("totp", "A real authenticator app", "The six digits are computed, not sent.")}
    ${B("🧮 Where do the six digits come from?", flow([{ e: "📷", t: "Secret", s: "from the QR code, once", c: "var(--n-pink)" }, { e: "🕐", t: "+ time ÷ 30 s", s: "both clocks agree", c: "var(--n-yellow)" }, { e: "🔏", t: "HMAC", s: "fingerprint with a key", c: "var(--n-blue)" }, { e: "🔢", t: "last 6 digits", s: "492 039", c: "var(--n-green)" }], "No internet needed: your phone and the server do the same sum."))}
    ${B("🪜 From okay to excellent", `${bars([{ label: "Password only", v: 12, c: "var(--n-red)", text: "😬" }, { label: "+ SMS code", v: 42, c: "var(--n-orange)", text: "much better than nothing" }, { label: "+ App code", v: 60, c: "var(--n-yellow)", text: "good, but phishable" }, { label: "+ Push + number", v: 70, c: "var(--n-blue)", text: "good" }, { label: "Passkey / key", v: 98, c: "var(--n-green)", text: "phishing-resistant 🏆" }], "How hard it is for Rocky (a feeling, not a measurement).")}`)}
    ${B("🦝 Tricks against MFA", comic([{ e: "📱🔀🦝", say: "Hi, I lost my SIM…", t: "<b>SIM swap:</b> he talks the phone shop into moving your number to his card. Your SMS codes go to him." }, { e: "🦝📲📲📲", say: "Approve? Approve? Approve?", t: "<b>Push fatigue:</b> 50 prompts at 3 a.m. until you tap yes to get some sleep." }, { e: "🔢🦉", say: "Type 47 to approve", t: "<b>Number matching</b> fixes that: only the person at the real screen knows the number." }, { e: "🎭🌐🦝", say: "Please enter your code", t: "<b>Live phishing:</b> a fake page passes password <i>and</i> code to the real site within seconds. Only passkeys stop this." }]))}
    ${B("🛟 The back door you forget: recovery", `<p>The best lock is worthless if the help desk opens for everyone who says "I lost my phone".</p>${dodont(["Print <b>recovery codes</b> and keep them with your passport", "Register <b>two</b> keys or devices", "Help desk: call back on a known number, ask the manager, wait", "Send a notice to all old contacts when MFA changes"], ["Make email-only recovery for an admin account", "Accept \"mother's maiden name\"", "Switch off MFA \"just for a minute\""])}`)}
    ${quiz([{ q: "Which is real two-factor?", opts: ["Password + security question", "Password + code from an app", "Fingerprint + face"], ok: 1, why: "Know + have. The others are the same kind twice." }, { q: "Your phone asks \"Approve sign-in?\" but you're brushing your teeth.", opts: ["Approve, probably the laptop", "Deny, and change your password", "Ignore forever"], ok: 1, why: "Someone has your password already. That prompt was your second lock doing its job." }])}
    ${recap(["Two <b>different</b> kinds of proof stop almost all automatic account theft.", "Any MFA beats none; number matching beats plain push; passkeys beat everything.", "Recovery is part of the lock. Attackers start there."])}
  ` });

  SK.add({ id: "passkeys", part: "identity", level: 2, minutes: 22, title: "Passkeys", tag: "Login without a password, and without anything to steal.", html: () => `
    ${eli5("<p>With a password you <b>tell</b> the guard a secret, and anyone dressed up as a guard can hear it. With a <b>passkey</b> the guard gives you a puzzle that only your magic pen can solve. You hand back the solved puzzle; the pen never leaves your pocket. And the pen <b>refuses to write</b> for a guard at the wrong door.</p>")}
    ${stage("passkeys", "real site vs fake site")}
    ${B("🔑 The idea in one picture", sketch(760, 260, `
      <rect x="20" y="50" width="200" height="160" rx="26" class="f-pink"/><rect x="20" y="50" width="200" height="160" rx="26" class="ink rough"/><text x="120" y="38" text-anchor="middle" class="big">📱 your phone</text>
      <text x="120" y="92" text-anchor="middle" class="on-n">🗝️ private key</text><text x="120" y="114" text-anchor="middle" class="on-n small">for cookies.example</text><text x="120" y="152" text-anchor="middle" class="on-n">🫆 unlocks it</text><text x="120" y="190" text-anchor="middle" class="on-n small">never leaves</text>
      <rect x="540" y="50" width="200" height="160" rx="14" class="f-blue"/><rect x="540" y="50" width="200" height="160" rx="14" class="ink rough"/><text x="640" y="38" text-anchor="middle" class="big">🖥️ the website</text>
      <text x="640" y="104" text-anchor="middle" class="on-n">🔓 public key</text><text x="640" y="130" text-anchor="middle" class="on-n small">useless to a thief</text><text x="640" y="176" text-anchor="middle" class="on-n small">no password stored!</text>
      <path d="M535 95H228" class="ink s-accent" marker-end="url(#arr)"/><text x="382" y="84" text-anchor="middle">🎲 "Sign this random number"</text>
      <path d="M225 165h307" class="ink s-green" marker-end="url(#arr)"/><text x="382" y="154" text-anchor="middle">✍️ signature</text><text x="382" y="196" text-anchor="middle" class="small">(fresh every time, so copying it is pointless)</text>`, "It's the digital signature from the certificates chapter, used as a login. The standard is called <b>WebAuthn</b> (browser ↔ site) plus <b>CTAP</b> (browser ↔ key); together: <b>FIDO2</b>."))}
    ${lab("passkey", "Make a passkey, then try to phish it", "Real ECDSA signatures from your browser's crypto engine, in a toy wrapper.")}
    ${B("👣 The two ceremonies", `${tabs([{ label: "1 · Create", html: seq({ title: "Registration: make a new key pair", actors: [{ e: "📱", n: "Authenti- cator", c: "var(--n-pink)" }, { e: "🌐", n: "Browser", c: "var(--n-yellow)" }, { e: "🖥️", n: "cookies .example", c: "var(--n-blue)" }], steps: [
      { f: 1, t: 2, l: "\"I'd like a passkey\"", n: "Alice is already signed in (or signing up) and taps <b>Create a passkey</b>.", c: "var(--yellow)" },
      { f: 2, t: 1, l: "challenge + options", n: "The server sends a random <b>challenge</b>, its name (<code>rp.id = cookies.example</code>), a user id, and which algorithms it likes (ES256, Ed25519, RS256). It remembers the challenge for a few minutes.", c: "var(--blue)" },
      { f: 1, t: 0, l: "create() for cookies.example", n: "The browser checks that the page really is <b>cookies.example</b> over HTTPS. A page can't ask for someone else's name.", c: "var(--yellow)" },
      { at: 0, l: "🫆 finger / face / PIN", n: "The device checks it's really Alice. The fingerprint <b>stays in the phone</b>: the site only hears \"user verified: yes\".", c: "var(--pink)" },
      { at: 0, l: "🗝️ make a new key pair", n: "A brand-new pair, only for this site. Other sites get different ones, so nobody can track you across sites with it.", c: "var(--pink)" },
      { f: 0, t: 1, l: "public key + credential id", n: "Out comes the <b>public</b> key, an id for it, and optionally an <b>attestation</b> (\"I'm a genuine model X key\").", c: "var(--pink)" },
      { f: 1, t: 2, l: "send it", n: "The server checks challenge, origin and flags, then stores: credential id, public key, counter, \"is it synced?\". Done. Nothing here needs to be secret.", c: "var(--green)" }] }) }, { label: "2 · Sign in", html: seq({ title: "Authentication: solve the puzzle", actors: [{ e: "📱", n: "Authenti- cator", c: "var(--n-pink)" }, { e: "🌐", n: "Browser", c: "var(--n-yellow)" }, { e: "🖥️", n: "cookies .example", c: "var(--n-blue)" }], steps: [
      { f: 1, t: 2, l: "\"Log me in\"", n: "No username needed: the passkey knows who it belongs to (a <b>discoverable credential</b>). It even shows up in the autofill menu.", c: "var(--yellow)" },
      { f: 2, t: 1, l: "🎲 new challenge", n: "At least 16 random bytes, used once. An old signature can't be replayed.", c: "var(--blue)" },
      { f: 1, t: 0, l: "get() + the REAL address", n: "The browser, not the page and not the human, says which site is asking. <b>This is the anti-phishing magic.</b> On <code>cook1es.example</code> the device finds no matching key and simply has nothing to offer.", c: "var(--yellow)" },
      { at: 0, l: "🫆 unlock + sign", n: "It signs: hash of the site name, flags (user present? user verified?), a counter, and the hash of challenge + origin.", c: "var(--pink)" },
      { f: 0, t: 2, l: "✍️ signature", n: "Useless for Rocky, even if he sees it: the challenge is used up.", c: "var(--pink)" },
      { at: 2, l: "verify with public key", n: "Right challenge? Right origin? Right rp.id? User verified? Signature valid? Then start a session (next chapter).", c: "var(--green)" }] }) }])}`)}
    ${B("🛡️ Why it beats passwords", table(["Attack", "Password", "Password + app code", "Passkey"], [["Phishing page", { t: "falls", c: "no" }, { t: "falls (live relay)", c: "no" }, { t: "bound to the address", c: "yes" }], ["Database stolen", { t: "cracking starts", c: "no" }, { t: "bad", c: "mid" }, { t: "only public keys", c: "yes" }], ["Reused elsewhere", { t: "very common", c: "no" }, { t: "still common", c: "mid" }, { t: "impossible", c: "yes" }], ["Guessing", { t: "yes", c: "no" }, { t: "hard", c: "mid" }, { t: "impossible", c: "yes" }], ["Malware on the device", { t: "steals it", c: "no" }, { t: "steals the session", c: "no" }, { t: "can still steal the <b>session</b>", c: "mid" }]]))}
    ${B("☁️ Two flavours", `<div class="vs"><div class="card"><h4>☁️ Synced</h4><p>Lives in iCloud Keychain, Google Password Manager, 1Password, Bitwarden…, end-to-end encrypted.</p><p>👍 New phone? It's already there.</p><p>👎 As safe as that account. Protect it well.</p><p><b>For:</b> almost everyone.</p></div><div class="mid">or</div><div class="card"><h4>🔩 Device-bound</h4><p>Lives in one chip, like a YubiKey, and can't be copied.</p><p>👍 The company knows exactly which key it is (attestation).</p><p>👎 Lost is lost: have two.</p><p><b>For:</b> admins, banks, high-risk people.</p></div></div>`)}
    ${B("🖥️📱 Signing in on a strange computer", `<p>Scan a <b>QR code</b> with your phone and confirm with your finger. Phone and computer also check via <b>Bluetooth</b> that they're really next to each other, so Rocky can't send you a QR code from the other side of the world. The computer never gets the key.</p>`)}
    ${B("👩‍💻 In code", tabs([{ label: "Browser: create", html: js`
      // options come from YOUR server (fresh random challenge!)
      const cred = await navigator.credentials.create({
        publicKey: {
          challenge,                                  // ≥ 16 random bytes
          rp:   { id: "cookies.example", name: "Cookie Shop" },
          user: { id: userHandle, name: "alice", displayName: "Alice 🐰" },
          pubKeyCredParams: [
            { type: "public-key", alg: -8 },          // Ed25519
            { type: "public-key", alg: -7 },          // ES256
            { type: "public-key", alg: -257 },        // RS256 (old Windows)
          ],
          authenticatorSelection: { residentKey: "required", userVerification: "preferred" },
          excludeCredentials: alreadyRegistered,      // no doubles
        },
      });
      await fetch("/passkeys/register", { method: "POST", body: JSON.stringify(cred) });
      ` }, { label: "Browser: sign in", html: js`
      // <input autocomplete="username webauthn"> shows passkeys in autofill
      const assertion = await navigator.credentials.get({
        mediation: "conditional",
        publicKey: { challenge, rpId: "cookies.example", userVerification: "preferred" },
      });
      await fetch("/passkeys/login", { method: "POST", body: JSON.stringify(assertion) });
      ` }, { label: "Server: check", html: `<p>Use a library (SimpleWebAuthn, py_webauthn, webauthn4j, go-webauthn). It does these checks for you; know them anyway:</p>${steps(["<code>type</code> is <code>webauthn.get</code>", "<code>challenge</code> is the one I just gave out, and unused", "<code>origin</code> is exactly mine", "hash of <code>rp.id</code> matches", "flags: user present, and verified if I require it", "signature fits the stored public key", "counter didn't go backwards (0 = synced key, skip)"])}` }]))}
    ${B("🚀 Rolling it out without tears", `${steps(["Offer it <b>after a normal login</b>: \"Next time, just use your finger?\"", "Show passkeys in the autofill of the login field; no new button to learn.", "Let people register <b>several</b> and give them names (\"Blue phone\").", "Plan recovery first: second device, recovery codes, a careful support process.", "Count how many use it, then make the password optional, then let people <b>delete</b> it."])}${N("orange", "⚠️ The weakest door counts", "<p>If \"log in with password\" still sits next to the passkey button, Rocky phishes that one. Passkeys protect fully only when the old door is closed or watched.</p>")}`)}
    ${B("🙋 Questions everybody asks", `<div class="grid g2">${[["Does the website get my fingerprint?", "No. It never leaves the device. The site only learns \"unlocked: yes\"."], ["I lost my phone!", "Synced passkeys come back when you sign in to your new one. And the thief still needs your face or PIN."], ["Can I leave Apple/Google?", "Third-party managers work today, and a standard for moving passkeys between managers (FIDO's Credential Exchange) is arriving in products."], ["Is it one or two factors?", "Two in one: you <b>have</b> the device and you <b>are</b> (or <b>know</b>) what unlocks it."], ["Is anyone using it?", "The FIDO Alliance estimated about 5 billion passkeys in May 2026, and the number keeps climbing."], ["What can still go wrong?", "Malware stealing the session afterwards, weak recovery, and the synced account itself."]].map(([q, a]) => `<div class="card"><h4>${q}</h4><p>${a}</p></div>`).join("")}</div>`)}
    ${quiz([{ q: "Alice opens <code>cook1es.example</code> (a fake) and taps \"use passkey\". What happens?", opts: ["The fake site gets her key", "Her device has no passkey for that address, so nothing is sent", "She gets a warning email"], ok: 1, why: "The browser reports the true address. Humans can be fooled by a 1, computers can't." }, { q: "Rocky steals the site's whole passkey table. Now he can…", opts: ["log in as anyone", "do nothing useful with it", "crack it overnight"], ok: 1, why: "Public keys are public. There's nothing to crack." }, { q: "Why a new random challenge each time?", opts: ["It looks professional", "So an old signature can't be used again", "To make it slower"], ok: 1, why: "Otherwise, recording one login would be enough (a replay attack)." }, { q: "Your company's admins should use…", opts: ["SMS codes", "two device-bound security keys each", "a shared passkey"], ok: 1, why: "The strongest, with a spare. And never shared: you'd lose accountability." }])}
    ${recap(["A passkey = a key pair per site. Private part stays on your device, public part goes to the site.", "Login = sign a random challenge. Nothing secret is sent or stored.", "Phishing fails because the <b>browser</b> ties the key to the real address.", "Synced for people, device-bound for admins. Plan recovery and close the old door."])}
  ` });

  SK.add({ id: "sessions", part: "identity", level: 2, minutes: 13, title: "Sessions, cookies & JWTs", tag: "The wristband that proves you already paid.", html: () => `
    ${eli5("<p>At the fairground you show your ticket <b>once</b> and get a wristband. At each ride they only look at the wristband. Websites do the same: log in once, then show a <b>cookie</b> with every click. If Rocky steals your wristband, he rides for free, as you!</p>")}
    ${stage("sessions", "the wristband")}
    ${B("🎪 Two kinds of wristband", `<div class="vs"><div class="card"><h4>🔢 Session ID</h4><p>The band just says <b>#8f3a…</b>. The booth looks up the number in its book.</p><p>👍 Cross it out of the book, and it's dead at once.</p><p>👎 Every booth needs the book.</p></div><div class="mid">vs</div><div class="card"><h4>📜 Signed token (JWT)</h4><p>The band says <b>"Alice, adult, until 18:00"</b> plus a stamp nobody can fake.</p><p>👍 Any booth can check it alone.</p><p>👎 You can't easily take it back before 18:00.</p></div></div><p><b>Rule of thumb:</b> one website → session ID in a cookie. Many separate services → short-lived tokens. More in {{ch:design}}.</p>`)}
    ${B("🍪 A well-dressed cookie", `${code({ lang: "text", title: "HTTP response" })`
      Set-Cookie: __Host-session=8f3a…c1; Secure; HttpOnly; SameSite=Lax; Path=/; Max-Age=3600
      `}${table(["Word", "Means", "Stops"], [["<code>Secure</code>", "only over HTTPS", "someone listening on the Wi-Fi"], ["<code>HttpOnly</code>", "JavaScript can't read it", "XSS stealing the cookie ({{ch:browser}})"], ["<code>SameSite=Lax</code>", "other sites can't make your browser send it with form posts", "CSRF"], ["<code>__Host-</code>", "only this exact host may set it", "a hacked subdomain slipping you a cookie"], ["<code>Max-Age</code>", "expires", "an old stolen cookie"]])}`)}
    ${B("📜 Take a JWT apart", `<p>A JWT ("jot") is three pieces of Base64 with dots: <span class="t-kw">header</span>.<span class="t-str">payload</span>.<span class="t-num">signature</span>. It's <b>signed, not secret</b>: anyone can read it.</p>${lab("jwt", "JWT inspector", "Be Rocky: try to promote yourself to admin.")}`)}
    ${B("⏱️ Short token + long token", `${flow([{ e: "🎫", t: "Access token", s: "5-15 minutes, sent everywhere", c: "var(--n-yellow)" }, { e: "♻️", t: "Refresh token", s: "days, sent only to the login server", c: "var(--n-green)" }, { e: "🔄", t: "Rotation", s: "each refresh gives a new one and kills the old", c: "var(--n-blue)" }, { e: "🚨", t: "Old one used again?", s: "someone copied it: log everyone out", c: "var(--n-red)" }])}<p>A stolen access token is worthless after minutes. A stolen refresh token gets noticed as soon as both, you and Rocky, use it.</p>`)}
    ${B("🦝 How wristbands get stolen", table(["Trick", "What happens", "Answer"], [["XSS", "a script reads the token", "HttpOnly cookies; don't keep tokens in <code>localStorage</code>"], ["Infostealer", "malware copies the browser's cookies", "device health, short sessions, <b>binding</b> the session to a key in the device"], ["Session fixation", "Rocky gives you <b>his</b> ID before you log in", "new ID at every login and role change"], ["Guessing", "ID is 1001, 1002, 1003…", "at least 128 random bits"], ["alg confusion", "\"trust me, no signature needed\"", "the server decides the algorithm, never the token"]]))}
    ${dodont(["New session ID after login", "Log out = delete it on the <b>server</b>", "Ask again before dangerous things (change email, send money)", "Show \"signed in on these devices\" with a kick-out button"], ["Put secrets or personal data in a JWT", "Accept <code>alg: none</code>", "30-day access tokens", "Session IDs in the URL"])}
    ${quiz([{ q: "Can Alice read what's in her JWT?", opts: ["No, it's encrypted", "Yes, it's only encoded and signed"], ok: 1, why: "So never put secrets in it." }, { q: "Which cookie word keeps JavaScript away?", opts: ["Secure", "HttpOnly", "SameSite"], ok: 1, why: "HttpOnly: for HTTP requests only." }, { q: "You want \"log out everywhere now\" to work immediately. Easiest with…", opts: ["server-side sessions", "24-hour JWTs"], ok: 0, why: "Delete the rows and it's over. With JWTs you need short lifetimes or a block list." }])}
    ${recap(["After login, the session <b>is</b> you. Protect it like the password.", "Cookies: Secure, HttpOnly, SameSite, __Host-.", "JWT: readable by all, changeable by none, hard to take back. Keep it short.", "Rotate refresh tokens; reuse is an alarm bell."])}
  ` });

  SK.add({ id: "oauth", part: "identity", level: 3, minutes: 28, title: "OAuth 2, in detail", tag: "How to lend someone the valet key instead of your whole keyring.", html: () => `
    ${eli5("<p>You want the photo-print shop to print pictures from your online album. The <b>bad old way</b>: give the shop your album password. Now it can read, delete and change <b>everything</b>, for ever. <b>OAuth</b> is better: like the <b>valet key</b> of a car, which starts the engine but doesn't open the glove box, and stops working tonight.</p>")}
    ${stage("oauth", "the valet key")}
    ${N("pink", "🎯 One sentence to remember", "<p>OAuth is about <b>\"may this app do X for me?\"</b> (authorization). It is <b>not</b> about \"who am I?\" (login). Login is built on top, and is called OIDC: {{ch:oidc}}.</p>")}
    ${B("🎭 The four roles", `${flips([{ e: "🐰", t: "Resource owner", s: "Alice", c: "var(--n-pink)", back: "<p>The person who owns the photos and may say yes or no.</p>" }, { e: "🖨️", t: "Client", s: "PrintShop app", c: "var(--n-yellow)", back: "<p>The app that <b>wants</b> something. (Confusing name: \"client\" isn't the human.)</p>" }, { e: "🏛️", t: "Authorization server", s: "login.photos.example", c: "var(--n-purple)", back: "<p>Checks Alice, asks for her consent, and hands out tokens. Examples: Google, Okta, Entra ID, Keycloak, Auth0.</p>" }, { e: "🗄️", t: "Resource server", s: "api.photos.example", c: "var(--n-blue)", back: "<p>The API with the photos. It opens for a valid token and checks what that token allows.</p>" }], "g4")}`)}
    ${B("👣 The whole dance: authorization code + PKCE", `<p>This is the flow you should use for web apps, mobile apps and single-page apps. Tap through it:</p>${seq({ title: "PrintShop wants Alice's photos", actors: [{ e: "🐰", n: "Alice's browser", c: "var(--n-pink)" }, { e: "🖨️", n: "Print Shop", c: "var(--n-yellow)" }, { e: "🏛️", n: "Login server", c: "var(--n-purple)" }, { e: "🗄️", n: "Photo API", c: "var(--n-blue)" }], steps: [
      { f: 0, t: 1, l: "\"Print my photos\"", n: "Alice clicks <b>Connect my album</b>.", c: "var(--pink)" },
      { at: 1, l: "🎲 invent verifier + state", n: "PrintShop makes two random strings. The <b>code_verifier</b> it keeps secret and only sends its SHA-256 hash, the <b>code_challenge</b>. The <b>state</b> is tied to Alice's browser session.", c: "var(--yellow)" },
      { f: 1, t: 0, l: "↪ redirect to login server", n: "The browser is sent to <code>login.photos.example/authorize?response_type=code&client_id=printshop&redirect_uri=…&scope=photos.read&state=…&code_challenge=…&code_challenge_method=S256</code>.", c: "var(--yellow)" },
      { f: 0, t: 2, l: "GET /authorize", n: "Alice is now at the <b>real</b> login server; look at the address bar. PrintShop never sees what she types here.", c: "var(--pink)" },
      { at: 2, l: "🔐 login + 🙋 consent", n: "She signs in (with a passkey!) and sees: <b>\"PrintShop wants to: view your photos. Allow?\"</b> Not \"delete\", not \"read your mail\".", c: "var(--purple)" },
      { f: 2, t: 0, l: "↪ redirect + code + state", n: "Back to exactly the registered <code>redirect_uri</code> with a one-time <b>code</b> that lives for about a minute. Not a token yet! It travels through the browser, where it could be seen, so it must be worthless on its own.", c: "var(--purple)" },
      { f: 0, t: 1, l: "here's the code", n: "PrintShop first checks that <b>state</b> is the one it gave this browser. Otherwise someone is trying to slip Alice a foreign answer (CSRF).", c: "var(--pink)" },
      { f: 1, t: 2, l: "code + verifier + client login", n: "Now directly from server to server: \"Here's the code, here's the <b>original</b> random string, and here's who I am.\"", c: "var(--yellow)" },
      { at: 2, l: "hash(verifier) = challenge?", n: "Only whoever <b>started</b> the dance knows the verifier. A stolen code is useless without it. That's PKCE (say \"pixie\").", c: "var(--purple)" },
      { f: 2, t: 1, l: "🎫 access token (+ ♻️ refresh)", n: "An access token for <code>photos.read</code>, valid for 10 minutes. Perhaps a refresh token to get new ones later.", c: "var(--green)" },
      { f: 1, t: 3, l: "GET /photos  Bearer 🎫", n: "<code>Authorization: Bearer eyJ…</code>", c: "var(--yellow)" },
      { at: 3, l: "valid? for me? scope?", n: "The API checks signature, expiry, issuer, <b>audience</b> (\"is this token meant for me?\") and scope. Then it <b>also</b> checks that these are Alice's photos.", c: "var(--blue)" },
      { f: 3, t: 1, l: "📷📷📷", n: "Pictures! Alice never gave away her password, and she can take back the permission any time in her account settings.", c: "var(--green)" }] })}`)}
    ${lab("pkce", "Make your own PKCE pair", "Real SHA-256. This is exactly what your app does.")}
    ${B("🦝 What is PKCE good for? A stolen code", seq({ title: "Rocky catches the code", actors: [{ e: "📱", n: "PrintShop app", c: "var(--n-yellow)" }, { e: "🦝", n: "Evil app", c: "var(--n-red)" }, { e: "🏛️", n: "Login server", c: "var(--n-purple)" }], steps: [
      { f: 0, t: 2, l: "start + challenge = hash(🎲)", n: "The real app starts and leaves only the <b>hash</b> of its secret.", c: "var(--yellow)" },
      { f: 2, t: 1, l: "code … caught!", n: "An evil app on the phone has registered the same link scheme and grabs the answer.", c: "var(--red)" },
      { f: 1, t: 2, l: "code + … er, verifier?", n: "Rocky has the code and even the challenge (it was in the URL). But from a hash you can't get back to the original.", c: "var(--red)" },
      { f: 2, t: 1, l: "🚫 invalid_grant", n: "No verifier, no token. And the code is burned: codes work once.", c: "var(--green)" }] }))}
    ${B("🎬 Which flow for which app?", `${table(["You have…", "Use", "Why"], [["🌐 web app with a server", "<b>code + PKCE</b> + client authentication", "tokens stay on the server"], ["📱 mobile or desktop app", "<b>code + PKCE</b>, in the system browser", "an app can't keep a secret: anyone can unpack it ({{ch:reverse}})"], ["⚛️ single-page app", "code + PKCE, best through a small backend (<b>BFF</b>)", "tokens stay out of reach of XSS; the browser only holds a cookie"], ["🤖 service to service, no human", "<b>client credentials</b>", "the service is its own boss"], ["📺 TV, command line, printer", "<b>device code</b>", "\"go to example.com/tv and type WXYZ-1234\" on your phone"], ["🔁 service calls another for Alice", "<b>token exchange</b>", "swap for a smaller token for the next service; don't pass the big one on"]])}
    <h4>💀 Gone for good</h4><div class="grid g2"><div class="card dont"><h4>Implicit flow</h4><p>Put the token right in the URL. It ended up in browser history and logs.</p></div><div class="card dont"><h4>Password grant</h4><p>\"Type your Google password into our app.\" Exactly what OAuth was invented to prevent.</p></div></div>`)}
    ${B("🔍 Scopes, audience, consent", `${term([["🎯 scope", "<b>What</b> may be done: <code>photos.read</code>. Ask for little, and ask for more only when it's needed.", "var(--n-yellow)"], ["📮 audience", "<b>Where</b> the token is valid. The photo token must not open the calendar.", "var(--n-blue)"], ["🙋 consent", "Alice's yes. Rocky's trick: an innocent-looking app with a big wish list (<b>consent phishing</b>). No password stolen, full mailbox access.", "var(--n-pink)"], ["👤 subject", "for whom: Alice.", "var(--n-green)"]])}${N("orange", "⚠️ A scope isn't a permission for everything", "<p><code>photos.read</code> means: the app may read photos <b>that Alice may see</b>. The API must still check whose photo #4711 is. Forgetting that is the number one hole: {{ch:authz}}.</p>")}`)}
    ${B("💪 Stronger tokens", `<p>A normal token is a <b>bearer</b> token, like cash: whoever holds it can spend it. You can do better:</p><div class="grid g3"><div class="card"><span class="e">✍️</span><h4>DPoP</h4><p>The app has a key pair and signs a little proof with every request. A stolen token without the key is worthless paper.</p></div><div class="card"><span class="e">🤝</span><h4>mTLS-bound</h4><p>The token is tied to the client's certificate. Popular with banks.</p></div><div class="card"><span class="e">📬</span><h4>PAR</h4><p>The app sends the request details to the login server directly first, and only a ticket number goes through the browser. Nothing to fiddle with in the URL.</p></div></div><p>All three together are part of <b>FAPI 2.0</b>, the strict profile for open banking.</p>`)}
    ${B("📘 What's OAuth 2.1?", `<p>OAuth 2.0 (2012) got lots of add-ons and warnings over the years. <b>OAuth 2.1</b> tidies up: PKCE for everybody, exact redirect matching, no implicit, no password grant, refresh tokens for public apps rotated or key-bound, no tokens in URLs. As of late 2026 it's still an <b>IETF draft</b> near the finish line, but its rules already stand in the security best-practice document <b>RFC 9700</b> (2025). Just follow them now.</p>`)}
    ${B("🕳️ Famous ways to get it wrong", table(["Mistake", "What Rocky does", "Fix"], [["redirect_uri with wildcards", "gets the code sent to a page he controls", "compare the <b>exact</b> string"], ["no <code>state</code> / PKCE", "links <b>his</b> account to Alice's profile", "state or PKCE, bound to the browser session"], ["client secret inside a mobile app", "unpacks the app, reads it", "public client + PKCE"], ["audience not checked", "a token from his own little game opens your API", "check <code>aud</code> and <code>iss</code>"], ["several login servers mixed up", "makes your app send the code to the wrong one (<b>mix-up</b>)", "check the <code>iss</code> parameter in the answer"], ["access token used as proof of login", "reuses a token from another app to be \"Alice\"", "use OIDC and its ID token"]]))}
    ${B("👩‍💻 The raw requests", tabs([{ label: "1 · Send Alice off", html: code({ lang: "text" })`
      GET https://login.photos.example/authorize
        ?response_type=code
        &client_id=printshop
        &redirect_uri=https://printshop.example/callback
        &scope=photos.read
        &state=af0ifjsldkj
        &code_challenge=E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM
        &code_challenge_method=S256
      ` }, { label: "2 · Swap code for token", html: sh`
      $ curl https://login.photos.example/token \
          -d grant_type=authorization_code \
          -d code=SplxlOBeZQQYbYS6WxSbIA \
          -d redirect_uri=https://printshop.example/callback \
          -d client_id=printshop \
          -d code_verifier=dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk
      ` }, { label: "3 · The answer", html: json`
      {
        "access_token": "eyJhbGciOiJFUzI1NiIs…",
        "token_type": "Bearer",
        "expires_in": 600,
        "refresh_token": "8xLOxBtZp8",
        "scope": "photos.read"
      }
      ` }, { label: "4 · Check it in the API", html: py`
      claims = jwt.decode(
          token,
          key=signing_key_from_jwks(token),     # cached public keys
          algorithms=["ES256"],                 # MY list, not the token's
          issuer="https://login.photos.example",
          audience="https://api.photos.example",
          options={"require": ["exp", "iss", "aud", "sub"]},
      )
      if "photos.read" not in claims["scope"].split():
          abort(403)
      photo = Photo.get(id)
      if photo.owner != claims["sub"]:          # the check people forget
          abort(404)
      ` }]) + "<p class=\"muted\">The PKCE pair above is the official example from RFC 7636. You can check it in the lab.</p>")}
    ${dodont(["Authorization code + PKCE, always", "A well-known library or identity provider", "Short access tokens, rotated refresh tokens", "Ask for the smallest scope at the latest moment", "Give users a page to take permissions back"], ["Write your own OAuth server for fun and production", "Show the login in an embedded web view", "Log tokens or put them in URLs", "Use OAuth alone as \"login\""])}
    ${quiz([{ q: "PrintShop gets an access token with <code>photos.read</code>. Does it know Alice's password?", opts: ["Yes", "No, she typed it only at the login server"], ok: 1, why: "That's the whole point of OAuth." }, { q: "Why does the browser get a code and not the token itself?", opts: ["Codes are shorter", "The URL can leak; a code alone is worthless", "Tradition"], ok: 1, why: "The valuable part is exchanged directly, with the verifier." }, { q: "A nightly backup job calls your API. Which flow?", opts: ["Code + PKCE", "Client credentials", "Device code"], ok: 1, why: "No human is present, so nobody could give consent." }, { q: "\"Sign in to your smart TV\" uses…", opts: ["Device code", "Password grant", "Implicit"], ok: 0, why: "Typing a password with a remote control is cruelty." }, { q: "The API gets a perfectly valid token, but with another API's <code>aud</code>. It should…", opts: ["accept it, the signature fits", "reject it"], ok: 1, why: "A cinema ticket is genuine too, but it doesn't get you on the train." }])}
    ${recap(["OAuth = lend limited, short, revocable access without sharing the password.", "Roles: owner, client, authorization server, resource server.", "Use <b>code + PKCE</b>; <b>client credentials</b> for machines; <b>device code</b> for TVs.", "Implicit and password grants are dead.", "Check signature, issuer, audience, expiry, scope, and whose data it is."])}
  ` });

  SK.add({ id: "oidc", part: "identity", level: 3, minutes: 20, title: "OIDC & single sign-on", tag: "\"Sign in with…\": the digital passport office.", html: () => `
    ${eli5("<p>You don't show your birth certificate at every hotel. The <b>passport office</b> checked you once and gave you a passport. Hotels trust the passport. <b>OpenID Connect</b> is the passport office of the internet: check in once, and many sites believe it.</p>")}
    ${stage("oidc", "the passport office")}
    ${B("➕ OAuth plus one thing", `<div class="formula">OIDC = OAuth 2 + <b>ID token</b> (\"this is Alice, I checked her at 9:02\")</div>${table(["", "🎫 Access token", "🪪 ID token"], [["Says", "\"may read photos\"", "\"this is Alice\""], ["Meant for", "the <b>API</b>", "the <b>app</b> that started the login"], ["Who reads it", "the API", "the app"], ["Send to an API?", { t: "yes", c: "yes" }, { t: "no!", c: "no" }], ["Like…", "a valet key", "a passport"]])}`)}
    ${B("🪪 Inside an ID token", json`
      {
        "iss": "https://login.example",          // who issued it
        "sub": "248289761001",                   // Alice, for ever (use this as the key!)
        "aud": "cookie-shop",                    // for which app
        "exp": 1797195600,                       // valid until
        "iat": 1797195000,                       // issued at
        "nonce": "n-0S6_WzA2Mj",                 // my random number from the start
        "auth_time": 1797194990,                 // when she really logged in
        "acr": "phr",                            // how well: phishing-resistant
        "email": "alice@example.com",
        "email_verified": true
      }
      ` + N("orange", "⚠️ Email isn't an identity", "<p>Email addresses change and get handed to other people. Link accounts by <code>iss</code> + <code>sub</code>. If you match by email, at least insist on <code>email_verified</code> from a provider you trust for that domain. Otherwise: account takeover.</p>"))}
    ${B("👣 \"Sign in with…\" step by step", seq({ title: "Alice signs in to the cookie shop", actors: [{ e: "🐰", n: "Alice's browser", c: "var(--n-pink)" }, { e: "🍪", n: "Cookie Shop", c: "var(--n-yellow)" }, { e: "🛂", n: "Identity provider", c: "var(--n-purple)" }], steps: [
      { f: 0, t: 1, l: "\"Sign in with Example ID\"", n: "The shop is called the <b>relying party</b>: it relies on someone else's check.", c: "var(--pink)" },
      { f: 1, t: 2, l: "where are your doors? (cached)", n: "<b>Discovery:</b> <code>/.well-known/openid-configuration</code> lists all addresses, and the <b>JWKS</b> lists the public keys. So you configure only one URL.", c: "var(--yellow)" },
      { f: 1, t: 0, l: "↪ scope=openid + nonce + PKCE", n: "The same dance as in OAuth. The word <b>openid</b> in the scope turns it into a login; <code>profile</code> and <code>email</code> ask for more details. The <b>nonce</b> is a random number kept in the session.", c: "var(--yellow)" },
      { f: 0, t: 2, l: "login (passkey 🫆)", n: "If Alice is already signed in there from another app, she doesn't have to do anything. That's <b>single sign-on</b>.", c: "var(--pink)" },
      { f: 2, t: 0, l: "↪ code + state", n: "Back to the shop with the one-time code.", c: "var(--purple)" },
      { f: 0, t: 1, l: "code", n: "The shop checks state.", c: "var(--pink)" },
      { f: 1, t: 2, l: "code + verifier", n: "Direct, server to server.", c: "var(--yellow)" },
      { f: 2, t: 1, l: "🪪 ID token (+ 🎫)", n: "The passport arrives.", c: "var(--green)" },
      { at: 1, l: "check everything", n: "Signature with a key from the JWKS · <code>iss</code> right? · <code>aud</code> = me? · not expired? · <code>nonce</code> = mine?", c: "var(--yellow)" },
      { f: 1, t: 0, l: "🍪 own session cookie", n: "Now the shop starts its <b>own</b> session. The ID token has done its job and can be thrown away.", c: "var(--green)" }] }))}
    ${lab("idtoken", "You're the border guard", "Accept or reject these passports.")}
    ${B("🏢 Single sign-on at work", `${flow([{ e: "👩‍💼", t: "Alice joins", s: "HR enters her once", c: "var(--n-pink)" }, { e: "🛂", t: "Identity provider", s: "one account, strong MFA", c: "var(--n-purple)" }, { e: "🧩", t: "All the apps", s: "mail, chat, code…", c: "var(--n-blue)" }, { e: "👋", t: "Alice leaves", s: "one switch, everything closed", c: "var(--n-green)" }])}${table(["Name", "What it is", "Where you meet it"], [["<b>OIDC</b>", "JSON + JWT, made for web and mobile", { t: "new things: choose this", c: "yes" }], ["<b>SAML 2.0</b>", "the older cousin, in XML", { t: "big companies, universities; fine, but use a good library (XML signatures are tricky)", c: "mid" }], ["<b>Kerberos</b>", "tickets from a \"key distribution centre\"", "inside Windows networks (Active Directory)"], ["<b>LDAP</b>", "a phone book of users and groups", "behind the scenes"], ["<b>SCIM</b>", "creates and <b>deletes</b> accounts automatically in all the apps", "when people join and leave"]])}${notes([["green", "👍 Why it's great", "<p>One strong login instead of fifty weak ones. One place for MFA, rules and logs. Leaving = one click.</p>"], ["pink", "👎 The catch", "<p>All eggs in one basket. Protect the identity provider like the crown jewels, and keep a \"break glass\" account in the safe.</p>"], ["blue", "🚪 Logging out", "<p>Harder than logging in! Leaving the shop doesn't sign you out of the passport office, and the other way round. <b>Back-channel logout</b> lets the provider tell all apps.</p>"]])}`)}
    ${B("🎟️ Kerberos in four pictures", comic([{ e: "🐰🏛️", say: "It's me, Alice", t: "In the morning she proves who she is at the ticket office…" }, { e: "🎫🕗", t: "…and gets a <b>day pass</b> (ticket-granting ticket)." }, { e: "🎫➡️🎟️", say: "One for the printer, please", t: "With the day pass she gets a small ticket for each ride." }, { e: "🎟️🖨️", say: "Welcome, Alice!", t: "The printer checks the ticket without asking the office. Her password never travelled." }]))}
    ${B("🤖 Passports for robots", `<p>Workloads can have identities too. Your build job on GitHub asks GitHub for an ID token: \"I'm repo <code>bakery/shop</code>, branch <code>main</code>\". The cloud trusts GitHub as passport office for exactly that and gives a 15-minute key. <b>No stored cloud password anywhere.</b></p>${yaml`
      permissions:
        id-token: write        # allowed to ask for a passport
        contents: read
      steps:
        - uses: aws-actions/configure-aws-credentials@<pinned-commit-sha>
          with:
            role-to-assume: arn:aws:iam::111122223333:role/deploy-shop
            aws-region: eu-central-1     # no access key to leak!
      `}<p>Important: the rule on the cloud side must check <b>repo and branch</b> (<code>sub</code>), not just \"comes from GitHub\". Inside clusters, <b>SPIFFE</b> does the same for services.</p>`)}
    ${quiz([{ q: "What do you send to an API?", opts: ["The ID token", "The access token"], ok: 1, why: "The ID token is for the app only. It's a passport, not a key." }, { q: "Which field is the right key for the user table?", opts: ["email", "name", "iss + sub"], ok: 2, why: "It never changes and is never given to anyone else." }, { q: "What does the <code>nonce</code> protect against?", opts: ["Replaying an ID token from another login", "Slow servers", "Weak passwords"], ok: 0, why: "The token must contain the random number from <b>this</b> login attempt." }])}
    ${recap(["OAuth = permission. OIDC = permission + <b>who</b>.", "ID token for the app, access token for the API.", "Check signature, iss, aud, exp, nonce. Then start your own session.", "SSO: one strong door, instantly closable. Guard it well.", "Robots get passports too, so you can delete their passwords."])}
  ` });

  SK.add({ id: "authz", part: "identity", level: 2, minutes: 15, title: "What may you do?", tag: "The most common hole on the web: a missing \"is this yours?\"", html: () => `
    ${eli5("<p>In a hotel, reception checks <b>who</b> you are (authentication). Your key card decides <b>what</b> you can open (authorization): your room, the pool, not room 205. Imagine a hotel where every card opens every door, and they just hope nobody tries. Many websites are like that!</p>")}
    ${stage("authz", "hotel key cards")}
    ${B("🕳️ The number one hole: IDOR", `${comic([{ e: "🐰🧾", say: "/invoice/1001", t: "Alice opens her invoice. Look, a number in the address!" }, { e: "🦝🔢", say: "/invoice/1002 ?", t: "Rocky is logged in too, with his own normal account. He just changes the number." }, { e: "🖥️🤷", say: "Logged in? Fine, here!", t: "The server only asked <b>who</b>, not <b>whether it's his</b>. He downloads all the invoices with a loop." }, { e: "🦉🖐️", say: "WHERE owner = you", t: "One missing check. It's the most frequent serious bug on the web, and #1 in the OWASP Top 10:2025." }])}
    <div class="grid g2"><div class="card dont"><h4>🚫 Only logged in</h4>${py`
      @app.get("/invoice/<id>")
      @login_required
      def invoice(id):
          return Invoice.get(id)
      `}</div><div class="card do"><h4>✅ Yours?</h4>${py`
      @app.get("/invoice/<id>")
      @login_required
      def invoice(id):
          return Invoice.get_or_404(
              id=id, owner=current_user.id)
      `}</div></div><p>Names for the same thing: <b>IDOR</b>, <b>BOLA</b> (in APIs), broken access control. Unguessable IDs (UUIDs) are a nice extra, not a fix.</p>`)}
    ${B("🧰 Ways to write the rules", tabs([{ label: "ACL", html: "<p>📋 <b>A list on every door.</b> \"This file: Alice may write, Bob may read.\" Simple, and great for files. Hard to answer: \"What can Bob open everywhere?\"</p>" }, { label: "RBAC", html: "<p>🎩 <b>Hats.</b> You get a role (baker, cashier), the role has rights. Good for most companies. Danger: \"role explosion\", with 900 hats like <code>cashier-berlin-evening-intern</code>.</p>" }, { label: "ABAC", html: "<p>🏷️ <b>Rules about facts.</b> \"Cashiers may refund <b>if</b> the amount < €50 <b>and</b> it's opening time <b>and</b> it's their shop.\" Flexible; harder to see who can do what.</p>" }, { label: "ReBAC", html: "<p>🕸️ <b>Relationships.</b> \"You may see the photo because you're a friend of the owner of the album it's in.\" How Google Drive works (Zanzibar); tools: OpenFGA, SpiceDB.</p>" }, { label: "Capabilities", html: "<p>🎟️ <b>The ticket itself is the right.</b> Whoever holds the secret link may open that one file. Keep it short-lived and narrow. Like a signed URL.</p>" }, { label: "MAC", html: "<p>🎖️ <b>The house decides, not the owner.</b> Secret stays secret even if the owner would like to share. Military, SELinux ({{ch:endpoint}}).</p>" }]) + lab("access", "Who may do what?", "Switch the model and watch the answers change."))}
    ${B("🪜 Privilege escalation", `<div class="grid g2"><div class="card"><span class="e">↔️</span><h4>Sideways (horizontal)</h4><p>Alice sees Bob's things. Same level, other person.</p></div><div class="card"><span class="e">⬆️</span><h4>Upwards (vertical)</h4><p>Alice becomes admin: calls <code>/admin/delete</code> directly, or adds <code>\"role\": \"admin\"</code> to her profile update (<b>mass assignment</b>).</p></div></div>`)}
    ${B("🤹 The confused deputy", `<p>Rocky may not open the archive. But the <b>helpful librarian</b> may. So Rocky asks: \"Please print document 7 for me.\" The librarian uses <b>her own</b> rights for <b>his</b> wish. The same thing happens with servers ({{ch:server}}), cloud roles and AI assistants ({{ch:ai}}). Cure: the deputy must check the rights of the one who's <b>asking</b>.</p>`)}
    ${B("🏛️ One place for the rules", `${flow([{ e: "🙋", t: "Request", s: "Alice, delete, photo 7", c: "var(--n-yellow)" }, { e: "🚪", t: "PEP", s: "the door: asks and obeys", c: "var(--n-blue)" }, { e: "🧠", t: "PDP", s: "the brain: rules + facts", c: "var(--n-purple)" }, { e: "✅🚫", t: "Yes / no", s: "+ a line in the log", c: "var(--n-green)" }], "Scattered if-statements get forgotten. Engines like OPA, Cedar or OpenFGA keep rules in one place, where you can test them.")}`)}
    ${B("👑 The dangerous keys: admins", notes([["yellow", "⏰ Just in time", "<p>Nobody is admin all day. You ask for it, say why, get it for an hour, and everything is recorded (<b>PAM</b>).</p>"], ["blue", "👯 Four eyes", "<p>Deleting the database needs two people.</p>"], ["green", "🧹 Spring cleaning", "<p>Every few months: who still has which key? People change jobs and collect rights like fridge magnets (<b>privilege creep</b>).</p>"]]))}
    ${dodont(["Deny by default", "Check on the <b>server</b>, on every request, for every object", "Write tests: \"Bob must NOT see Alice's invoice\"", "Answer 404 instead of 403 if even existence is secret"], ["Hide the button and call that security", "Trust a role sent by the browser", "Copy-paste checks into 80 places", "Give everyone admin \"to save time\""])}
    ${quiz([{ q: "The Delete button is hidden for normal users. Is that enough?", opts: ["Yes", "No, anybody can send the request by hand"], ok: 1, why: "The browser belongs to Rocky. Only checks on the server count." }, { q: "\"Editors may edit posts in their own blog between 8 and 18.\" Which model fits?", opts: ["Pure RBAC", "ABAC", "A password"], ok: 1, why: "It depends on facts: which blog, what time." }, { q: "Changing <code>?id=7</code> to <code>?id=8</code> shows another customer. That's called…", opts: ["XSS", "IDOR / broken access control", "DDoS"], ok: 1, why: "And it's the most common one." }])}
    ${recap(["Authentication = who. Authorization = what. You need both, every time.", "Ask for every object: <b>is this theirs?</b>", "RBAC for most, ABAC/ReBAC when facts or relationships matter.", "Deny by default, one place for rules, admin only for an hour."])}
  ` });
})();
