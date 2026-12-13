/* Part 6 · Defending */
(function () {
  const { stage, eli5, comic, flow, seq, flips, tabs, term, steps, table, bars, dodont, stepper, quiz, recap, checklist, lab, deeper, sketch, B, N, notes } = SK;

  SK.add({ id: "network", part: "defend", level: 2, minutes: 14, title: "Defending the network", tag: "Gates, rooms, tunnels, and a flood of raccoons.", html: () => `
    ${eli5("<p>A castle has a gate with a guard (<b>firewall</b>), rooms with their own doors (<b>segments</b>), a watchman with good ears (<b>IDS</b>) and a secret tunnel for friends (<b>VPN</b>). If Rocky gets in through the kitchen window, he should be stuck in the kitchen.</p>")}
    ${stage("network", "the gate")}
    ${lab("firewall", "Set up the firewall", "What's needed gets through, everything else stays out.")}
    ${B("🏠 Rooms instead of one big hall", `${sketch(760, 270, `<rect x="10" y="90" width="110" height="80" rx="40" class="f-blue"/><rect x="10" y="90" width="110" height="80" rx="40" class="ink"/><text x="65" y="136" text-anchor="middle" class="on-n">🌍 internet</text>
      <rect x="165" y="70" width="34" height="120" class="f-red"/><rect x="165" y="70" width="34" height="120" class="ink"/><text x="182" y="136" text-anchor="middle">🧱</text>
      <rect x="235" y="20" width="160" height="230" rx="14" class="f-yellow"/><rect x="235" y="20" width="160" height="230" rx="14" class="ink rough"/><text x="315" y="48" text-anchor="middle" class="on-n">🏪 DMZ</text><text x="315" y="100" text-anchor="middle" class="on-n">🖥️ web server</text><text x="315" y="150" text-anchor="middle" class="on-n">📮 mail gateway</text><text x="315" y="226" text-anchor="middle" class="on-n small">guests may come here</text>
      <rect x="420" y="70" width="34" height="120" class="f-red"/><rect x="420" y="70" width="34" height="120" class="ink"/><text x="437" y="136" text-anchor="middle">🧱</text>
      ${[["🗄️ database", "f-green"], ["👩‍💼 offices", "f-pink"], ["🏭 machines & cameras", "f-purple"], ["📶 guest Wi-Fi", "f-orange"]].map(([t, c], i) => `<rect x="490" y="${20 + i * 59}" width="255" height="50" rx="10" class="${c}"/><rect x="490" y="${20 + i * 59}" width="255" height="50" rx="10" class="ink"/><text x="617" y="${51 + i * 59}" text-anchor="middle" class="on-n">${t}</text>`).join("")}<path d="M122 130h38M200 130h30M397 130h20M456 110L486 50" class="ink" marker-end="url(#arr)"/>`, "Only the web server may talk to the database, and only on one port. The guest Wi-Fi sees nothing. The camera from the bargain bin doesn't either.")}<p>At home too: put TV, fridge and light bulbs into the <b>guest network</b>.</p>`)}
    ${B("🧑‍✈️ Guards of different cleverness", table(["Guard", "Looks at", "Like…"], [["<b>Packet filter</b>", "address and port only", "checks the envelope"], ["<b>Stateful firewall</b>", "remembers who started the conversation", "\"you may come in, you were called\""], ["<b>Next-gen firewall</b>", "recognises the app and user", "opens the parcel"], ["<b>WAF</b>", "web requests: looks like SQL injection?", "bouncer at the website; useful, but never the only fix"], ["<b>IDS</b>", "notices and reports", "smoke detector"], ["<b>IPS</b>", "notices and blocks", "sprinkler (and sometimes it wets the wrong people)"]]))}
    ${B("🚇 VPN: the private tunnel", `<p>Builds an encrypted tunnel through foreign networks. <b>WireGuard</b> is the modern one: tiny, fast, with key pairs instead of passwords.</p>${code({ lang: "text", title: "wg0.conf on Alice's laptop" })`
      [Interface]
      PrivateKey = <stays here, never shared>
      Address    = 10.8.0.2/32

      [Peer]                              # the office
      PublicKey  = <the office's public key>
      Endpoint   = vpn.example.com:51820
      AllowedIPs = 10.8.0.0/24            # only office traffic goes into the tunnel
      `}${N("orange", "⚠️ The tunnel ends in the hall", "<p>The old idea was: inside VPN = trusted. A stolen VPN login then opens everything, and VPN boxes themselves have been one of the favourite ways in for years. Better: access per <b>app</b>, checked every time ({{ch:zerotrust}}).</p>")}<p>VPN apps, leaks, and when Tor is the better choice: {{ch:vpntor}}.</p>`)}
    ${B("🎭 Who's really talking?", flips([{ e: "📇", t: "ARP spoofing", s: "\"I'm the router!\"", c: "var(--n-red)", back: "<p>In the local network anyone can claim that. All traffic then goes past Rocky. <b>Answer:</b> TLS everywhere, switch protections, separate rooms.</p>" }, { e: "📖", t: "DNS spoofing", s: "a forged phone book", c: "var(--n-orange)", back: "<p>bank.example → Rocky's number. <b>Answer:</b> DNSSEC signs entries; DoH/DoT encrypts the question; TLS notices the fake site.</p>" }, { e: "📶", t: "Evil twin", s: "\"Free Café WiFi\"", c: "var(--n-yellow)", back: "<p>Anyone can name their hotspot like that. With HTTPS and passkeys you're fairly safe; ignore certificate warnings and you're not.</p>" }, { e: "🗺️", t: "BGP hijack", s: "wrong road signs", c: "var(--n-purple)", back: "<p>A provider tells the world: \"The way to YouTube goes through me\" (2008, by mistake). <b>Answer:</b> RPKI signs who owns which addresses.</p>" }], "g4"))}
    ${B("📶 Wi-Fi at home", dodont(["WPA3 (or WPA2 with a long passphrase)", "Change the router's admin password, switch on automatic updates", "Guest network for visitors and gadgets"], ["WEP, WPA, or open", "WPS button/PIN", "Remote administration from the internet"]))}
    ${B("🌊 DDoS: a flood of fake guests", `<p><b>Denial of service</b>: a hundred thousand hijacked cameras and routers all want pizza at once. Real customers can't get through. Records today are beyond <b>20 terabits per second</b>.</p>${table(["Kind", "Like…", "Helps"], [["<b>Volume</b>", "a traffic jam on the motorway", "a big provider in front (CDN, anycast) that swallows it"], ["<b>Amplification</b>", "ordering 100 catalogues to your address", "block spoofed senders; don't run open DNS/NTP servers"], ["<b>Protocol</b> (SYN flood)", "ringing and running away, 1 million times", "SYN cookies"], ["<b>Application</b>", "everyone orders the most complicated dish", "cache, rate limits, proof-of-work or challenge"]])}`)}
    ${B("🚪⬅️ Don't forget the way out", "<p>Everybody checks who comes <b>in</b>. But malware must phone <b>home</b>, and stolen data must get <b>out</b>. Servers rarely need the open internet. Allow outgoing traffic only to known targets, and a lot of attacks end there.</p>")}
    ${quiz([{ q: "Last rule in a good firewall?", opts: ["Allow everything else", "Deny everything else", "Ask the user"], ok: 1, why: "Default deny: what's not explicitly allowed stays out." }, { q: "Your smart light bulb gets hacked. What limits the damage?", opts: ["A brighter bulb", "It lives in a separate network"], ok: 1, why: "Segmentation: the bulb can't see your laptop." }, { q: "A WAF blocks SQL injection attempts. Is the hole fixed?", opts: ["Yes", "No, it only buys time"], ok: 1, why: "Filters can be tricked. Fix the code, and keep the WAF as a layer." }])}
    ${recap(["Default deny, coming in <b>and</b> going out.", "Split the network: one burning room isn't a burning house.", "VPN = private way, not a certificate of trust.", "TLS makes most network tricks harmless.", "Against floods you need someone big in front of you."])}
    <p class="hand">📡 Evil twins, car keys and fake phone masts → {{ch:wireless}} · 🤖 Bots → {{ch:bots}} · 👑 What happens once he's inside → {{ch:lateral}}</p>
    ${deeper([["🌐 Network Sketchbook", "../Networking/index.html"], ["🐝 eBPF Sketchbook", "../eBPF/index.html"]])}
  ` });

  SK.add({ id: "endpoint", part: "defend", level: 2, minutes: 13, title: "Devices & operating systems", tag: "Laptops, phones and servers: sandboxes, updates, hardening.", html: () => `
    ${eli5("<p>On your phone, every app plays in its <b>own sandpit with a fence</b>. If the game wants to look into the photo sandpit, it must ask you. If there's a raccoon in the game, he can wreck only that one sandpit.</p>")}
    ${stage("endpoint", "every app in its sandpit")}
    ${B("🏗️ How the operating system protects you", `${sketch(760, 250, `${[["🎮 game", 20], ["🌐 browser", 205], ["🏦 bank app", 390], ["📷 photos", 575]].map(([t, x], i) => `<rect x="${x}" y="20" width="165" height="76" rx="12" class="${["f-yellow", "f-blue", "f-green", "f-pink"][i]}"/><rect x="${x}" y="20" width="165" height="76" rx="12" class="ink rough"/><text x="${x + 82}" y="64" text-anchor="middle" class="on-n">${t}</text><path d="M${x + 82} 98v34" class="ink" marker-end="url(#arr)"/>`).join("")}
      <rect x="20" y="138" width="720" height="44" rx="8" class="f-orange"/><rect x="20" y="138" width="720" height="44" rx="8" class="ink"/><text x="380" y="166" text-anchor="middle" class="on-n">🛎️ the counter: system calls. \"May I open this file?\" → checked, every time</text>
      <rect x="20" y="194" width="720" height="44" rx="8" class="f-purple"/><rect x="20" y="194" width="720" height="44" rx="8" class="ink"/><text x="380" y="222" text-anchor="middle" class="on-n">🧠 kernel: the only one allowed to touch memory, disk, camera, network</text>`, "Programs can't do anything themselves. They must ask at the counter. That's where the rules are enforced.")}`)}
    ${B("🩹 Updates: boring, unbeatable", `<p>When a patch appears, the race begins: Rocky compares old and new, finds the hole, and attacks those who are late. It used to take weeks, now often <b>days or hours</b>.</p>${flow([{ e: "📋", t: "Know what you have", s: "inventory", c: "var(--n-yellow)" }, { e: "🔎", t: "Is it affected?", s: "SBOM, scanner", c: "var(--n-blue)" }, { e: "🚦", t: "How urgent?", s: "KEV, EPSS, reachable?", c: "var(--n-orange)" }, { e: "🐤", t: "Small group first", s: "canary", c: "var(--n-green)" }, { e: "🌍", t: "Everyone", c: "var(--n-pink)" }, { e: "✅", t: "Check", s: "did it really arrive?", c: "var(--n-purple)" }])}<p>Old device that gets no more updates? Replace it, or put it in a room of its own.</p>`)}
    ${B("🧰 The layers on one laptop", flips([{ e: "💽", t: "Disk encryption", s: "BitLocker, FileVault, LUKS", c: "var(--n-blue)", back: "<p>A thief gets a brick. Keep the recovery key somewhere else!</p>" }, { e: "🙅", t: "No daily admin", s: "normal account", c: "var(--n-yellow)", back: "<p>Malware gets only as many rights as you have at that moment.</p>" }, { e: "📜", t: "App allow-list", s: "only known programs", c: "var(--n-green)", back: "<p>Strict, a bit of work, extremely effective.</p>" }, { e: "🩺", t: "EDR", s: "a doctor on board", c: "var(--n-pink)", back: "<p><b>Endpoint detection & response</b>: watches behaviour, reports, and can cut a device off remotely.</p>" }, { e: "🔒", t: "Screen lock", s: "after 5 minutes", c: "var(--n-orange)", back: "<p>The cheapest of all.</p>" }, { e: "📲", t: "Management (MDM)", s: "for the company", c: "var(--n-purple)", back: "<p>Enforces settings, installs updates, wipes lost devices.</p>" }]))}
    ${B("🐧 Hardening a Linux server", `${tabs([{ label: "SSH", html: code({ lang: "text", title: "/etc/ssh/sshd_config.d/hardening.conf" })`
      # keys only, best on a security key (ed25519-sk)
      PermitRootLogin no
      PasswordAuthentication no
      AllowGroups ssh-users
      MaxAuthTries 3
      ` }, { label: "A service in a cage", html: code({ lang: "text", title: "cookie-shop.service (systemd)" })`
      [Service]
      # its own user, only for this service
      DynamicUser=yes
      # the system is read-only, home folders are invisible
      ProtectSystem=strict
      ProtectHome=yes
      PrivateTmp=yes
      # it can never get more rights
      NoNewPrivileges=yes
      CapabilityBoundingSet=
      # only the usual system calls
      SystemCallFilter=@system-service
      ` + "<p>Check with <code>systemd-analyze security cookie-shop</code>.</p>" }, { label: "Rights", html: sh`
      $ ls -l /etc/shadow
      -rw-r----- 1 root shadow 1461 Dec 12 09:00 /etc/shadow
      #│└┬┘└┬┘└┬┘
      #│ │  │  └ everyone else: nothing
      #│ │  └ the group: read
      #│ └ the owner: read and write
      #└ a normal file

      $ find / -perm -4000 -type f 2>/dev/null    # programs that run as their owner (SUID)
      $ sudo ss -tulpn                            # who's listening at which port?
      ` }, { label: "SELinux / AppArmor", html: "<p>A <b>second</b> guard with his own list: \"The web server may read <code>/var/www</code>. Nothing else. Even if it's root.\" Don't switch it off when something gets in the way; teach it the exception.</p>" }])}<p>Don't invent the list yourself: <b>CIS Benchmarks</b> are ready-made checklists for nearly every system.</p>`)}
    ${B("📱 Your phone", dodont(["Automatic updates, apps only from the store", "Grant location \"only while using\", photos \"selected\"", "6+ digits or a word as a code: it protects everything else", "Switch on \"Find my device\" and theft protection", "High-risk person? Lockdown Mode / Advanced Protection"], ["A torch that wants your contacts", "Jailbreak / root on the everyday phone", "Profiles or \"device management\" from strangers"]))}
    ${quiz([{ q: "What does disk encryption <b>not</b> protect against?", opts: ["Theft of the switched-off laptop", "Malware while you're logged in"], ok: 1, why: "When you're working, it's unlocked, for programs running as you too." }, { q: "First thing for good patching?", opts: ["A list of what you have", "A faster internet line"], ok: 0, why: "You can't patch what you don't know about." }])}
    ${recap(["Sandbox + system calls: programs must ask, and the kernel checks.", "Patch fast, in waves, and know what you own.", "Encryption, no daily admin, allow-list, EDR, screen lock.", "Servers: keys only, small rights, CIS benchmark."])}
    <p class="hand">📱 Building an app yourself, or curious what's inside one? → {{ch:mobile}}</p>
    ${deeper([["💻 OS Sketchbook", "../OS/index.html"]])}
  ` });

  SK.add({ id: "cloud", part: "defend", level: 3, minutes: 15, title: "Cloud, containers & Kubernetes", tag: "Someone else's computer, your responsibility.", html: () => `
    ${eli5("<p>You rent a flat in a big tower. The landlord looks after walls, lift and front door. But <b>locking your own flat door</b> is your job! Most \"cloud hacks\" are flats whose door stood wide open.</p>")}
    ${stage("cloud", "the shared tower")}
    ${B("🤝 Who does what?", table(["Layer", "🏗️ IaaS (bare flat)", "🛋️ PaaS (furnished)", "🏨 SaaS (hotel)"], [["Your data & who may see it", { t: "you", c: "mid" }, { t: "you", c: "mid" }, { t: "<b>still you!</b>", c: "mid" }], ["App and its bugs", { t: "you", c: "mid" }, { t: "you", c: "mid" }, { t: "provider", c: "yes" }], ["Operating system, patches", { t: "you", c: "mid" }, { t: "provider", c: "yes" }, { t: "provider", c: "yes" }], ["Servers, power, doors", { t: "provider", c: "yes" }, { t: "provider", c: "yes" }, { t: "provider", c: "yes" }]]))}
    ${B("🔑 In the cloud, identity is the wall", `<p>There are no thick walls, only <b>rights</b>. One key with <code>*</code> opens everything.</p><div class="grid g2"><div class="card dont"><h4>🚫 The master key</h4>${json`
      {
        "Effect": "Allow",
        "Action": "*",
        "Resource": "*"
      }
      `}</div><div class="card do"><h4>✅ The small key</h4>${json`
      {
        "Effect": "Allow",
        "Action": ["s3:GetObject"],
        "Resource": "arn:aws:s3:::cookie-photos/public/*"
      }
      `}</div></div>${dodont(["Roles with short-lived keys instead of access keys", "A separate account/project for production", "Fence around everything (SCPs / org policies): \"no one may switch off the log\"", "Lock the root account with a hardware key in the safe"], ["Long-lived keys on laptops", "Everyone in the admin group", "Public buckets (Block Public Access on!)"])}`)}
    ${B("😱 The five classics", `<div class="grid g3">${[["🪣", "Open bucket", "\"Public\" was meant for one picture."], ["🗝️", "Leaked key", "On GitHub, in a container image, in a chat."], ["🏃", "Metadata theft", "SSRF → <code>169.254.169.254</code> → keys ({{ch:server}})."], ["🌍", "Open database port", "\"Just for testing\", two years ago."], ["🔇", "No logs", "It happened. When? How? Nobody knows."]].map(([e, t, d]) => `<div class="card"><span class="e">${e}</span><h4>${t}</h4><p>${d}</p></div>`).join("")}</div><p><b>CSPM</b> tools walk round all day and rattle at every door.</p>`)}
    ${B("📦 Containers: shared house, thin walls", `<p>A virtual machine is a detached house with its own foundations (kernel). A container is a <b>room</b> in a shared house: cheap and fast, but all rooms share the same kernel.</p>${code({ lang: "text", title: "Dockerfile" })`
      FROM node:22 AS build
      WORKDIR /app
      COPY package*.json ./
      RUN npm ci --ignore-scripts
      COPY . .
      RUN npm run build

      # tiny image: no shell for Rocky
      FROM gcr.io/distroless/nodejs22-debian12@sha256:…
      COPY --from=build /app/dist /app
      # never root
      USER nonroot
      CMD ["/app/server.js"]
      `}${dodont(["Tiny images, pinned by digest, rebuilt regularly", "Not root, read-only file system, drop all capabilities", "Scan images, and sign them", "For strangers' code: gVisor, Kata or micro-VMs"], ["<code>--privileged</code>", "Mount <code>/var/run/docker.sock</code>: that's the house key", "Secrets in the image (every layer is kept!)", "<code>:latest</code>"])}`)}
    ${B("⎈ Kubernetes in five locks", `${tabs([{ label: "1 · Pod", html: yaml`
      securityContext:
        runAsNonRoot: true
        allowPrivilegeEscalation: false
        readOnlyRootFilesystem: true
        capabilities: { drop: ["ALL"] }
        seccompProfile: { type: RuntimeDefault }
      ` + "<p>Enforce it for a whole namespace: <b>Pod Security Admission</b>, level <code>restricted</code>.</p>" }, { label: "2 · Network", html: yaml`
      # nobody talks to anybody… then allow what's needed
      apiVersion: networking.k8s.io/v1
      kind: NetworkPolicy
      metadata: { name: default-deny, namespace: shop }
      spec:
        podSelector: {}
        policyTypes: [Ingress, Egress]
      ` + "<p>By default <b>every pod may talk to every other</b>. That surprises many people. (And your network plugin must support policies.)</p>" }, { label: "3 · RBAC", html: "<p>Who may ask the cluster for what? No <code>cluster-admin</code> for apps. Careful: whoever may create pods can often read the namespace's secrets too. Switch off <code>automountServiceAccountToken</code> when the app doesn't need it.</p>" }, { label: "4 · Admission", html: "<p>A doorman for every YAML: \"Is the image signed? From our registry? Not root?\" <b>Kyverno</b>, <b>Gatekeeper</b>, or the built-in ValidatingAdmissionPolicy.</p>" }, { label: "5 · Secrets & runtime", html: "<p>Kubernetes Secrets are only <b>Base64</b>. Switch on encryption at rest (KMS), or fetch them from a vault. <b>Falco</b> / <b>Tetragon</b> sound the alarm: \"A shell in the payment container?!\"</p>" }])}`)}
    ${B("📜 Infrastructure as code", `<p>Build the tower from a plan (Terraform & co.) and the plan can be checked <b>before</b> anything is built:</p>${flow([{ e: "📝", t: "Plan in Git", c: "var(--n-yellow)" }, { e: "🔍", t: "Scan", s: "checkov, trivy: \"bucket is public!\"", c: "var(--n-orange)" }, { e: "👀", t: "Review", s: "four eyes", c: "var(--n-blue)" }, { e: "🤖", t: "Robot builds", s: "people only look", c: "var(--n-green)" }, { e: "🧭", t: "Drift?", s: "did someone fiddle by hand?", c: "var(--n-pink)" }])}`)}
    ${quiz([{ q: "You use a SaaS app. Who decides who sees your data?", opts: ["The provider", "You"], ok: 1, why: "Data and access stay your job in every model." }, { q: "Two fresh pods in Kubernetes, no policies. Can they talk?", opts: ["No", "Yes, everyone with everyone"], ok: 1, why: "Start with default-deny." }, { q: "Are Kubernetes Secrets encrypted?", opts: ["Yes, always", "By default only Base64; switch on encryption"], ok: 1, why: "Encoding isn't encryption ({{ch:codes}})." }])}
    ${recap(["The provider locks the building, you lock your flat.", "Identity is the new wall: small, short-lived rights.", "Containers share a kernel: not root, tiny images, no docker.sock.", "Kubernetes: pod security, network policy, RBAC, admission, secrets.", "Infrastructure as code: check before you build."])}
    ${deeper([["☁️ Cloud Sketchbook (AWS)", "../AWS/index.html"], ["⎈ K8s Sketchbook", "../helm-k8/index.html"]])}
  ` });

  SK.add({ id: "zerotrust", part: "defend", level: 3, minutes: 12, title: "Zero trust", tag: "Never trust, always check: from the castle to the modern hotel.", html: () => `
    ${eli5("<p>In an old <b>castle</b>, whoever gets over the drawbridge can walk everywhere. In a modern <b>hotel</b> you need your card for the lift, for your room, for the pool. And if you check out, it stops working at once. Zero trust is: <b>hotel, not castle</b>.</p>")}
    ${stage("zerotrust", "a check at every door")}
    ${B("🏰 → 🏨 What changes", `<div class="vs"><div class="card dont"><h4>🏰 Castle and moat</h4><ul><li>\"Inside the office network? Then you're one of us.\"</li><li>one thick wall, soft middle</li><li>one stolen VPN login = jackpot</li></ul></div><div class="mid">→</div><div class="card do"><h4>🏨 Zero trust</h4><ul><li>location counts for nothing</li><li>every request is checked</li><li>access to <b>one</b> app, not to the network</li></ul></div></div><p>It's not a product you can buy, even if the brochure says so. It's a <b>way of building</b> (good description: NIST SP 800-207).</p>`)}
    ${B("🧠 Who decides?", `${flow([{ e: "👩‍💻", t: "Alice + laptop", s: "passkey, healthy device", c: "var(--n-pink)" }, { e: "🚪", t: "Gatekeeper (PEP)", s: "stops every request", c: "var(--n-yellow)" }, { e: "🧠", t: "Decider (PDP)", s: "rules + signals", c: "var(--n-purple)" }, { e: "📄", t: "One app", s: "for a few minutes", c: "var(--n-green)" }])}${lab("policy", "Be the decider", "Same Alice, different situation, different answer.")}`)}
    ${B("📡 Signals", `<div class="grid g3">${[["🪪", "Who?", "strong login, role, still employed?"], ["💻", "With what?", "known device, patched, encrypted, EDR running"], ["🎯", "To what?", "lunch menu or payroll?"], ["📍", "From where, when?", "a clue only, never proof"], ["📈", "How?", "4,000 downloads in a minute?"], ["🚨", "What's happening?", "current alarms"]].map(([e, t, d]) => `<div class="card"><span class="e">${e}</span><h4>${t}</h4><p>${d}</p></div>`).join("")}</div>`)}
    ${B("🤖 Services too", "<p>\"The request comes from our data centre\" isn't a passport either. Each service gets its own short-lived identity (<b>SPIFFE</b>, mTLS), and rules say: \"only <i>orders</i> may call <i>payment</i>, and only <code>POST /charge</code>\". A service mesh such as Istio or Linkerd does that without changes to the code. That's <b>micro-segmentation</b>.</p>")}
    ${B("🪜 How to get there (without a big bang)", steps(["<b>One identity</b> for everybody: single sign-on + phishing-resistant MFA.", "<b>Know your devices.</b> Only healthy ones reach important things.", "<b>One app</b> behind an identity-aware proxy instead of the VPN. Learn. Next app.", "<b>Split the network</b> finer, service by service.", "<b>Log and react</b>: access ends the moment something smells wrong.", "Switch off the old VPN. Have cake."]))}
    ${dodont(["Begin with identity and MFA", "Let people work smoothly: passkeys, no constant prompts", "Plan for the decider failing (several copies, break-glass account)"], ["Buy a \"zero trust box\" and tick it off", "Ask for a login every 10 minutes", "Trust just because of an IP address"])}
    ${quiz([{ q: "Zero trust means…", opts: ["trusting no employee as a person", "not granting access just because of the network you're in", "switching off the internet"], ok: 1, why: "It's about requests, not about character." }, { q: "Alice's laptop missed three months of updates. She wants the payroll.", opts: ["Yes, it's Alice", "First update, then yes", "Fire Alice"], ok: 1, why: "Person fine, device not. And tell her how to fix it." }])}
    ${recap(["Hotel instead of castle: check at every door.", "Decision = who + device + what + situation, again and again.", "Access to one app, not to the network.", "Services have passports too (mTLS, SPIFFE).", "A journey that starts with good identity."])}
  ` });

  SK.add({ id: "data", part: "defend", level: 2, minutes: 13, title: "Data & privacy", tag: "The safest data is the data you never collected.", html: () => `
    ${eli5("<p>If you tell the whole class your secret, you can't make them un-hear it. So think first: <b>who really needs to know?</b> And write down only what you need. A diary that doesn't exist can't be stolen.</p>")}
    ${stage("data", "the data conveyor belt")}
    ${B("🏷️ First sort, then protect", table(["Label", "Examples", "Rules"], [["🟢 Public", "menu, opening hours", "go ahead"], ["🔵 Internal", "staff newsletter", "only for us"], ["🟠 Confidential", "customer list, contracts", "encrypt, only those who need it, log"], ["🔴 Strictly secret", "health data, keys, payroll", "few people, extra encryption, approval"]]) + "<p>Four labels are enough. With twelve, nobody sticks them on.</p>")}
    ${B("🔐 Three states, three locks", `<div class="grid g3"><div class="card c-top" style="border-top-color:var(--blue)"><span class="e">🚚</span><h4>In transit</h4><p>TLS everywhere, inside too ({{ch:tls}}).</p></div><div class="card c-top" style="border-top-color:var(--yellow)"><span class="e">💤</span><h4>At rest</h4><p>Disk and database encryption. Helps against stolen disks, <b>not</b> against a hacked app: it gets the data unlocked. So encrypt sensitive <b>fields</b> separately as well.</p></div><div class="card c-top" style="border-top-color:var(--pink)"><span class="e">🧠</span><h4>In use</h4><p>The hardest. Confidential computing, homomorphic encryption ({{ch:privacytech}}).</p></div></div>`)}
    ${B("🎭 Hiding without deleting", flips([{ e: "🖍️", t: "Masking", s: "**** **** **** 6411", c: "var(--n-yellow)", back: "<p>Show only part. The support person doesn't need the rest.</p>" }, { e: "🎟️", t: "Tokenisation", s: "a cloakroom ticket", c: "var(--n-blue)", back: "<p>Instead of the card number you store <code>tok_8f2a</code>. The real one hangs in the vault of the payment company. Steal the ticket, and you've got paper.</p>" }, { e: "🎭", t: "Pseudonymisation", s: "patient #4711", c: "var(--n-orange)", back: "<p>Name replaced, but someone has the list. Legally still personal data!</p>" }, { e: "🌫️", t: "Anonymisation", s: "no way back", c: "var(--n-green)", back: "<p>Truly not linkable to a person any more. <b>Much</b> harder than it sounds. See the lab.</p>" }, { e: "📊", t: "Differential privacy", s: "statistics with fog", c: "var(--n-purple)", back: "<p>A little noise protects the individual, the average stays right.</p>" }, { e: "🤖", t: "Synthetic data", s: "invented people", c: "var(--n-pink)", back: "<p>For test systems. Never copy the real customers into the test database!</p>" }]))}
    ${lab("reid", "\"It's anonymous, there are no names\"", "Be Rocky and find Alice.")}
    ${B("⚖️ Privacy law in a nutshell (GDPR & co.)", `<div class="grid g2"><div class="card"><h4>📏 Rules for those who collect</h4><ul><li><b>A reason</b>: consent, contract, law…</li><li><b>Purpose</b>: only for what you said</li><li><b>Minimise</b>: only what's needed</li><li><b>Delete</b> when it's no longer needed</li><li>Data breach? Tell the authority within <b>72 hours</b></li></ul></div><div class="card"><h4>🙋 Rights for you</h4><ul><li>See what they have</li><li>Correct it</li><li>Have it deleted</li><li>Take it with you</li><li>Object</li></ul></div></div><p>Similar laws exist in many places: CCPA (California), LGPD (Brazil), DPDP (India). <b>Privacy by design:</b> think about it at the first sketch, not at the end.</p>`)}
    ${B("🗑️ Deleting properly", `<p>\"Delete\" often only removes the sign from the door. And the copies: backups, logs, analytics, that Excel file on someone's desktop…</p>${steps(["<b>Know where it is.</b> A map of the data.", "Set a <b>best-before date</b> when it's created, and let a job clean up.", "For backups: <b>crypto-shredding</b>. Each customer has a key, and you destroy that.", "Old disks: wipe by command (encrypted ones: throw away the key) or shred."])}`)}
    ${B("🚪 Keeping data from walking out", "<p><b>DLP</b> (data loss prevention) notices when someone mails 500 card numbers. It's good against accidents. Against a clever thief, small rights and alarms for unusual amounts help more. And remember: the most common \"leak\" is a mail to the wrong Peter.</p>")}
    ${quiz([{ q: "What's the safest way to store a birthday you don't need?", opts: ["Encrypted", "Hashed", "Not at all"], ok: 2, why: "Data minimisation: best protection at zero cost." }, { q: "The database disk is encrypted. SQL injection in the app: is the data safe?", opts: ["Yes", "No, the app reads it decrypted"], ok: 1, why: "Disk encryption helps against stolen disks. Know which raccoon a lock is meant for." }, { q: "\"Patient #4711\" with a separate list of names is…", opts: ["anonymous", "pseudonymous"], ok: 1, why: "There's a way back, so it still counts as personal data." }])}
    ${recap(["Collect less. Keep it shorter. Show it to fewer people.", "Label first, then protect in transit, at rest and in use.", "Removing names isn't anonymising.", "People have rights over their data, and you may have 72 hours.", "Deleting means: the copies too."])}
  ` });

  SK.add({ id: "detect", part: "defend", level: 3, minutes: 14, title: "Spotting the raccoon", tag: "Logs, alarms, traps, and the art of not being woken for nothing.", html: () => `
    ${eli5("<p>No fence is perfect. So Olive strews <b>flour on the floor</b>: if somebody was there, you can see paw prints. And she hangs up a little bell. The question isn't \"will anyone ever get in?\" but \"<b>how quickly will I notice?</b>\"</p>")}
    ${stage("detect", "the watchtower")}
    ${lab("logs", "Find the break-in", "Twelve lines from a Tuesday morning.")}
    ${B("📒 What belongs in the log?", `${dodont(["Logins, good <b>and</b> bad; changes of rights", "Access to sensitive things; admin actions", "Who, what, when (UTC!), from where, result", "Send it at once to a <b>different</b> system: the first thing Rocky does is wipe his prints"], ["Passwords, tokens, card numbers", "\"Error.\"", "Text from users unfiltered (they can fake log lines with line breaks)", "Collect everything and never look"])}${json`
      {
        "time": "2026-12-13T11:19:50Z",
        "event": "mail.rule.created",
        "actor": "erin",
        "ip": "203.0.113.77",
        "device": "unknown",
        "detail": { "forward_to": "external" },
        "result": "ok"
      }
      `}`)}
    ${B("🏭 From paw print to alarm", flow([{ e: "💻☁️🌐", t: "Sources", s: "laptops, cloud, network, apps", c: "var(--n-yellow)" }, { e: "🪣", t: "Collect", s: "one format", c: "var(--n-blue)" }, { e: "🧠", t: "SIEM", s: "connects things that belong together", c: "var(--n-purple)" }, { e: "🔔", t: "Alarm", s: "few, good ones", c: "var(--n-red)" }, { e: "🦉", t: "SOC", s: "people look, around the clock", c: "var(--n-green)" }, { e: "🤖", t: "SOAR", s: "robots do the routine", c: "var(--n-teal)" }]))}
    ${B("🔍 Two kinds of detective", `<div class="vs"><div class="card"><h4>🫆 Known faces</h4><p>\"This hash, this address is on the wanted list.\"</p><p>👍 precise 👎 blind to new things</p></div><div class="mid">+</div><div class="card"><h4>🤨 Strange behaviour</h4><p>\"Why is the accountant logging in at 3 a.m. and copying source code?\"</p><p>👍 sees new things 👎 false alarms</p></div></div>${yaml`
      # a Sigma rule: one language for all SIEMs
      title: Password spraying
      logsource: { category: authentication }
      detection:
        failed: { event.outcome: failure }
        timeframe: 5m
        condition: failed | count(user.name) by source.ip > 10
      level: high
      tags: [attack.credential_access, attack.t1110.003]
      `}`)}
    ${B("🔺 The pyramid of pain", `<p>What hurts Rocky most if you recognise it? The higher, the more he has to relearn (an idea by David Bianco):</p>${sketch(760, 310, `${[["🧠 his methods (TTPs)", "tough!", "f-red"], ["🧰 his tools", "challenging", "f-orange"], ["👣 traces in network & files", "annoying", "f-yellow"], ["🌐 domain names", "simple", "f-green"], ["🔢 IP addresses", "easy", "f-blue"], ["🫆 file hashes", "trivial: one byte changed", "f-purple"]].map(([t, s, c], i) => { const w = 130 + i * 66, y = 8 + i * 49; return `<rect x="${250 - w / 2}" y="${y}" width="${w}" height="44" rx="8" class="${c}"/><rect x="${250 - w / 2}" y="${y}" width="${w}" height="44" rx="8" class="ink"/>${i === 0 ? `<text x="250" y="${y + 28}" text-anchor="middle" class="on-n small">🧠 methods</text>` : `<text x="250" y="${y + 28}" text-anchor="middle" class="on-n small">${t}</text>`}<text x="500" y="${y + 28}" class="small">to change: <tspan font-weight="700">${s}</tspan></text>`; }).join("")}`)}`)}
    ${B("🍯 Traps", `<div class="grid g3"><div class="card"><span class="e">🍯</span><h4>Honeypot</h4><p>A fake server nobody needs. Anyone who knocks is suspicious. No false alarms!</p></div><div class="card"><span class="e">🐤</span><h4>Canary token</h4><p>A file called <code>passwords.xlsx</code> that sends a message when opened. A fake cloud key in the drawer. Costs nothing, works brilliantly.</p></div><div class="card"><span class="e">🕵️</span><h4>Threat hunting</h4><p>Don't wait for the bell: \"Suppose Rocky is already in. Where would I see it?\" Then go and look.</p></div></div>`)}
    ${B("😴 Too many alarms", `<p>The boy who cried wolf, as a service. With 500 alarms a day nobody looks at the 501st.</p>${table(["", "Really an attack", "No attack"], [["🔔 Alarm", { t: "hit 🎯", c: "yes" }, { t: "false alarm: costs patience", c: "mid" }], ["🤫 Silence", { t: "missed: the dangerous one", c: "no" }, { t: "peace 😌", c: "yes" }]])}<p><b>Maths surprise:</b> a detector that's 99% right, looking at 1 million harmless events with 10 real attacks, rings about 10,000 times, for 10 real ones! So: improve or delete every alarm nobody acted on.</p><p><b>Measure:</b> time until noticed (MTTD), time until stopped (MTTR), and which ATT&CK techniques you'd see at all.</p>`)}
    ${quiz([{ q: "Why must logs go to another system at once?", opts: ["To save space", "So an intruder can't erase their traces"], ok: 1, why: "Best of all: a store where nobody can change anything." }, { q: "Someone opens the canary file. How worried are you?", opts: ["Hardly", "Very: nobody has a reason to open it"], ok: 1, why: "That's the beauty: almost no false alarms." }, { q: "Which is best to detect?", opts: ["The hash of one virus file", "The way the attacker works"], ok: 1, why: "He can change the hash in a second, habits only with effort." }])}
    ${recap(["Assume it'll happen, and make sure you notice.", "Log the important things, centrally, unchangeable, without secrets.", "Known faces + strange behaviour.", "Few good alarms beat many bad ones.", "Canary tokens: the best alarm for your money."])}
  ` });

  SK.add({ id: "incident", part: "defend", level: 3, minutes: 14, title: "When it happens", tag: "The fire drill: stay calm, contain, recover, learn.", html: () => `
    ${eli5("<p>At school you practise the <b>fire drill</b>. Not because it burns every day, but so that everyone knows where to go when it does. With computers it's the same: plan <b>before</b>, stay calm <b>during</b>, learn <b>after</b>.</p>")}
    ${stage("incident", "the fire drill")}
    ${B("🔄 Six steps", flow([{ e: "📚", t: "Prepare", s: "plan, contacts, backups, practice", c: "var(--n-yellow)" }, { e: "🔎", t: "Detect", s: "is it real? how big?", c: "var(--n-blue)" }, { e: "🚧", t: "Contain", s: "unplug the network, not the power", c: "var(--n-orange)" }, { e: "🧹", t: "Eradicate", s: "ALL back doors, not just one", c: "var(--n-red)" }, { e: "🏗️", t: "Recover", s: "from clean backups, watch closely", c: "var(--n-green)" }, { e: "🎓", t: "Learn", s: "what do we change?", c: "var(--n-purple)" }]))}
    ${lab("tabletop", "Friday night, 22:10…", "A small role-play. You're in charge.")}
    ${B("🔬 Collecting clues (forensics)", `<p>Like at a crime scene: don't trample on the tracks. First what vanishes fastest:</p>${steps(["🧠 <b>Memory</b>: running programs, keys. Gone at power-off!", "🌐 <b>Network connections</b> right now", "💽 <b>Disk</b>: make a copy (image), note its hash, work only on the <b>copy</b>", "📒 <b>Logs</b> from other systems: before they expire"])}<p><b>Chain of custody:</b> who had the evidence, when, where? Without a gapless list it's worth little in court. Then build a <b>timeline</b>: every clue with its time, in UTC.</p>`)}
    ${B("💾 Backups: 3-2-1-1-0", `<div class="grid g3" style="grid-template-columns:repeat(auto-fit,minmax(140px,1fr))">${[["3", "copies", "var(--n-yellow)"], ["2", "different kinds of storage", "var(--n-blue)"], ["1", "somewhere else", "var(--n-green)"], ["1", "offline or unchangeable", "var(--n-pink)"], ["0", "errors at the <b>restore test</b>", "var(--n-orange)"]].map(([n, t, c]) => `<div class="card" style="background:${c};color:var(--n-ink);text-align:center"><b style="font:700 3rem/1 var(--f-head)">${n}</b><p>${t}</p></div>`).join("")}</div>${notes([["pink", "🔒 Why offline?", "<p>Ransomware looks for backups <b>first</b>. Use a separate account with its own password, and object lock (no one can delete for 30 days).</p>"], ["yellow", "🧪 Why test?", "<p>\"We had backups\" is the saddest sentence in IT. Nobody needs a backup; people need a <b>restore</b>.</p>"], ["blue", "⏱️ RPO & RTO", "<p><b>RPO:</b> how much may we lose? (an hour of work?) <b>RTO:</b> how soon must we be back? (4 hours?) Decide it on a quiet day.</p>"]])}`)}
    ${B("📣 Talking about it", `${dodont(["Say early what you know, <b>and what you don't know yet</b>", "Say what people should do now", "One person speaks to the outside", "Know deadlines: GDPR 72 hours, NIS2 early warning within 24", "Use a channel Rocky isn't reading"], ["\"We take your security very seriously\" and nothing else", "Claim \"no data affected\" on day 1", "Blame an intern"])}`)}
    ${B("🕯️ Keeping the shop open without computers", `<p>Recovery takes days or weeks. What happens on <b>Monday morning</b>? That's called <b>business continuity</b>: a hospital needs paper forms, a bakery needs a cash box.</p>${steps(["<b>What must never stop?</b> List the three most important things, and who needs what for them.", "<b>Plan B on paper:</b> forms, phone numbers, keys. Printed! The wiki is encrypted too.", "<b>Order of restarting:</b> network and login first, then the rest. Nobody can sign in without the directory.", "<b>Practise it:</b> one morning a year with the computers off."])}<p><b>Cyber insurance</b> can pay for helpers, lawyers and lost days. But it demands MFA and backups beforehand, has exceptions, and wants to be called <b>first</b>. It's an airbag, not a brake.</p>`)}
    ${B("🎓 Learning without blame", "<p>\"Who was it?\" → everyone hides mistakes. \"<b>Why could one click do so much?</b>\" → you find the real hole. A blameless <b>post-mortem</b> ends with 3 to 5 changes, each with a name and a date. If nothing changes, you'll meet again.</p>")}
    ${B("📋 The emergency card (print it!)", checklist("incident-card", ["Phone numbers on <b>paper</b>: IT, boss, lawyer, insurer, police, provider", "Who may decide to switch off the shop at 3 a.m.?", "Second channel that doesn't need the company login", "Where are the backups, who has the key, when was the last restore test?", "Break-glass account in the safe", "Draft texts for customers and the authority", "Practised in the last 12 months"]))}
    ${quiz([{ q: "Laptop with ransomware. First move?", opts: ["Wipe it immediately", "Disconnect from the network, leave it powered on", "Pay"], ok: 1, why: "Contain without destroying evidence." }, { q: "Which backup survives ransomware best?", opts: ["A folder on the same server", "A synced cloud folder", "An offline or immutable copy"], ok: 2, why: "Sync faithfully copies the encrypted mess as well." }, { q: "You remove the malware from one PC. Done?", opts: ["Yes", "No: how did it get in, where else is it, are the accounts safe?"], ok: 1, why: "Otherwise he's back tomorrow through the same window." }])}
    ${recap(["Prepare → detect → contain → eradicate → recover → learn.", "Cut the network, not the power.", "3-2-1-1-0, and the restore test is the point.", "Honest and early beats perfect and late.", "Practise with a story and biscuits before it's real."])}
  ` });
})();
