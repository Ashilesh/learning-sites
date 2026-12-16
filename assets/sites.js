/* =====================================================================
 * SITE CATALOG — the ONLY file you normally edit to add a new site.
 * ---------------------------------------------------------------------
 * HOW TO ADD A NEW SITE
 *   1. Put the site in its own folder at the repo root, e.g. /TLS/index.html
 *      (folder name = short topic, UPPERCASE for acronyms, kebab-case otherwise).
 *   2. Append an entry to SITES below (newest at the bottom is fine — the
 *      home page sorts by `added` itself).
 *   3. If no existing category fits, add one to CATEGORIES (keep `id` kebab-case).
 *      Categories with zero sites are hidden automatically, so it is safe to
 *      pre-create them.
 *
 * Paths are RELATIVE (no leading "/") so the site works both at
 * https://<user>.github.io/ and at https://<user>.github.io/<repo>/.
 * ids (sites and categories): lowercase letters, digits and hyphens only.
 * What else to change where, and a checklist: "Home page" section of CLAUDE.md.
 * ===================================================================== */

window.SITE_CONFIG = {
  title: "Tech Explainers",
  tagline:
    "Hand-drawn, hands-on guides in plain words. Every book on the shelf has " +
    "drawings, 3D models and toys you can poke at.",
  // Sites added within this many days get a "NEW" badge.
  newBadgeDays: 14,
};

/* ---------------------------------------------------------------------
 * CATEGORIES
 *   id     : kebab-case, referenced by SITES[].category
 *   name   : shown on the page
 *   icon   : one of the keys in ICONS (assets/app.js) — add a new SVG there if needed
 *   blurb  : one line shown under the category heading
 * Order here = order on the page.
 * ------------------------------------------------------------------- */
window.CATEGORIES = [
  { id: "security",   name: "Security & Cryptography", icon: "lock",    blurb: "Locks, keys, signatures and the threats they defend against." },
  { id: "networking", name: "Networking & Protocols",  icon: "network", blurb: "How bytes find their way across the internet." },
  { id: "systems",    name: "Operating Systems",       icon: "chip",    blurb: "Processes, memory, files and what the kernel does for you." },
  { id: "iot",        name: "IoT & Electronics",       icon: "iot",     blurb: "Sensors, boards and circuits that feel, talk and act, and how they reach the internet." },
  { id: "web",        name: "Web & Browsers",          icon: "globe",   blurb: "HTML, rendering, caching and what happens when you hit Enter." },
  { id: "data",       name: "Databases & Storage",     icon: "db",      blurb: "Indexes, transactions and keeping data safe on disk." },
  { id: "ai",         name: "AI & Machine Learning",   icon: "spark",   blurb: "Models, training and inference, minus the hype." },
  { id: "cloud",      name: "Cloud & DevOps",          icon: "cloud",   blurb: "Containers, deployment pipelines and running things at scale." },
  { id: "architecture", name: "System Design",         icon: "blocks",  blurb: "Servers, caches, queues and databases wired together so big apps don't fall over." },
  { id: "supply-chain", name: "Supply Chain & Manufacturing", icon: "clipboard", blurb: "What things are made of: parts lists, factories, SBOMs and knowing what's inside." },
  { id: "languages",  name: "Programming Languages",   icon: "code",    blurb: "How a language thinks: its rules, its tools and why it was built that way." },
  { id: "algorithms", name: "Algorithms & Data Structures", icon: "tree", blurb: "The ideas underneath every fast program." },
  { id: "quantum",    name: "Quantum Computing",       icon: "atom",    blurb: "Qubits, entanglement and the machines being built from them." },
  { id: "graphics",   name: "Graphics & GPUs",         icon: "prism",   blurb: "Shaders, pixels and how the GPU paints every frame." },
  { id: "design",     name: "Design & UX",             icon: "palette", blurb: "How things feel to use, and how colors work together." },
];

/* ---------------------------------------------------------------------
 * SITES
 *   id          : unique kebab-case slug
 *   title       : card title (usually the page's <title>)
 *   path        : relative link to the page
 *   category    : a CATEGORIES id
 *   topic       : short series label; pages sharing a topic are shown as a series
 *   format      : "Interactive guide" | "Animation" | "Visual story" | "Cheat sheet" | ...
 *   description : 1–2 sentences, plain language
 *   tags        : lowercase search keywords
 *   added       : "YYYY-MM-DD" (drives sorting and the NEW badge)
 *   minutes     : optional rough time to read/watch
 *   featured    : optional true — listed on the "New here? Start with" note
 *   spine       : optional short text for the book spine on the home-page shelf
 *                 (default: title minus "The", "Sketchbook", "in Two Minutes", ", Explained")
 * ------------------------------------------------------------------- */
window.SITES = [
  {
    id: "pqc-quantum-safe-locks",
    title: "Quantum-Safe Locks",
    path: "PQC/quantum-safe-locks.html",
    category: "security",
    topic: "PQC",
    format: "Interactive guide",
    description:
      "Why the internet is changing its locks before quantum computers learn to pick them. " +
      "Covers the TLS handshake, key exchange, harvest-now-decrypt-later and the new post-quantum algorithms, with live demos.",
    tags: ["pqc", "post-quantum", "cryptography", "tls", "ml-kem", "kyber", "key exchange", "quantum"],
    added: "2026-11-21",
    minutes: 30,
    featured: true,
  },
  {
    id: "pqc-secret-journey",
    title: "The Secret's Journey",
    path: "PQC/secret-journey.html",
    category: "security",
    topic: "PQC",
    format: "Animation",
    description:
      "One secret travels from your browser to the bank, before and after the quantum robot arrives. A 90-second animated story.",
    tags: ["pqc", "post-quantum", "animation", "tls", "quantum", "https"],
    added: "2026-11-21",
    minutes: 2,
  },
  {
    id: "quic-sketchbook",
    title: "QUIC Sketchbook",
    path: "QUIC/index.html",
    category: "networking",
    topic: "QUIC",
    format: "Interactive guide",
    description:
      "A newer, faster way for devices to talk to websites, explained with parcels and couriers. " +
      "TCP vs UDP, streams, 0-RTT and connection migration. No networking background needed.",
    tags: ["quic", "http/3", "udp", "tcp", "transport", "networking", "tls"],
    added: "2026-11-21",
    minutes: 25,
    featured: true,
  },

  {
    id: "wasm-sketchbook",
    title: "Wasm Sketchbook",
    path: "wasm/index.html",
    category: "web",
    topic: "Wasm",
    format: "Interactive guide · 12 chapters",
    description:
      "A hand-drawn guide to WebAssembly: what it is, how the browser runs it, how it rides the JavaScript engine " +
      "and reaches the GPU, and what it still can't do. Flip cards, a stack machine and a quiz.",
    tags: ["wasm", "webassembly", "javascript", "v8", "browser", "compilers", "gpu", "webgpu"],
    added: "2026-11-21",
    minutes: 45,
    featured: true,
  },

  {
    id: "pqc-quantum-safe-sketchbook",
    title: "Quantum-Safe Sketchbook",
    path: "PQC-v2/index.html",
    category: "security",
    topic: "PQC",
    format: "Illustrated guide",
    description:
      "The complete, plain-language guide to post-quantum cryptography: what quantum computers break, " +
      "harvest-now-decrypt-later, hybrid key exchange, certificate sizes and a step-by-step migration roadmap. 18 diagrams.",
    tags: ["pqc", "post-quantum", "cryptography", "ml-kem", "ml-dsa", "hybrid", "x25519mlkem768", "migration", "certificates", "quantum"],
    added: "2026-11-21",
    minutes: 60,
  },
  {
    id: "crypto-sketch",
    title: "Cryptography, Explained",
    path: "Cryptography/dist/index.html",
    category: "security",
    topic: "Cryptography",
    format: "Interactive guide · 22 chapters",
    description:
      "The whole of applied cryptography as a game: ciphers, hashes, MACs, RSA, Diffie-Hellman, TLS, PKI, passwords and more, " +
      "with 82 live demos running real crypto in your browser, boss quizzes and a vault to unlock.",
    tags: ["cryptography", "aes", "rsa", "sha-256", "hmac", "diffie-hellman", "tls", "pki", "signatures", "jwt", "totp", "encryption", "post-quantum", "digital identity"],
    added: "2026-11-21",
    minutes: 256,
    featured: true,
  },

  {
    id: "qubit-sketchbook",
    title: "Qubit Sketchbook",
    path: "quantum-computing/index.html",
    category: "quantum",
    topic: "Quantum",
    format: "Interactive guide · 36 episodes",
    description:
      "Quantum computing from \"what is a qubit?\" to fault-tolerant machines, in plain language. " +
      "Superposition, entanglement, Shor and Grover, error correction and real hardware, with 34 widgets to play with and quick bites to swipe.",
    tags: ["quantum", "quantum computing", "qubit", "superposition", "entanglement", "shor", "grover", "error correction", "bloch sphere", "qiskit", "hardware"],
    added: "2026-11-21",
    minutes: 300,
  },

  {
    id: "quantum-in-two-minutes",
    title: "Quantum in Two Minutes",
    path: "quantum-computing/animation.html",
    category: "quantum",
    topic: "Quantum",
    format: "Animation",
    description:
      "A hand-drawn, two-minute animated tour: bits vs qubits, measurement, entanglement, interference, " +
      "a real quantum search step by step, why qubits are fragile, and what quantum computers are actually good for.",
    tags: ["quantum", "quantum computing", "animation", "qubit", "superposition", "entanglement", "interference", "grover", "decoherence"],
    added: "2026-11-21",
    minutes: 2,
  },

  {
    id: "quic-in-two-minutes",
    title: "QUIC in Two Minutes",
    path: "QUIC/animation.html",
    category: "networking",
    topic: "QUIC",
    format: "Animation",
    description:
      "A hand-drawn, two-minute animated tour of QUIC: parcels and couriers, the TCP vs QUIC handshake race, 0-RTT, " +
      "streams vs head-of-line blocking, switching from Wi-Fi to 5G mid-download, and the always-locked box.",
    tags: ["quic", "http/3", "animation", "udp", "tcp", "handshake", "0-rtt", "streams", "head-of-line blocking", "connection migration", "tls"],
    added: "2026-11-21",
    minutes: 2,
  },

  {
    id: "crypto-in-two-minutes",
    title: "Cryptography in Two Minutes",
    path: "Cryptography/dist/animation.html",
    category: "security",
    topic: "Cryptography",
    format: "Animation",
    description:
      "A hand-drawn, two-minute animated tour with Alice, Bob, Eve and Mallory: Caesar's cipher, AES, Diffie-Hellman paint mixing, " +
      "public-key padlocks, hashes, tamper-proof tags, signatures, password storage and how HTTPS ties it all together.",
    tags: ["cryptography", "animation", "encryption", "aes", "diffie-hellman", "rsa", "public key", "sha-256", "hash", "hmac", "signatures", "passwords", "tls", "https"],
    added: "2026-11-21",
    minutes: 2,
  },

  {
    id: "wasm-in-two-minutes",
    title: "Wasm in Two Minutes",
    path: "wasm/animation.html",
    category: "web",
    topic: "Wasm",
    format: "Animation",
    description:
      "A hand-drawn, two-minute animated tour of WebAssembly: the kitchen analogy, compiling once, the stack machine, " +
      "loading and validation, riding the JS engine, the sandbox and linear memory, the trip to the GPU, limits and what comes next.",
    tags: ["wasm", "webassembly", "animation", "javascript", "v8", "browser", "stack machine", "linear memory", "sandbox", "webgpu", "wasi"],
    added: "2026-11-21",
    minutes: 2,
  },

  {
    id: "k8s-sketchbook",
    title: "The K8s Sketchbook",
    path: "helm-k8/index.html",
    category: "cloud",
    topic: "Kubernetes",
    format: "Interactive guide · 37 chapters",
    description:
      "Kubernetes and Helm, drawn by hand: containers, pods, Services, Ingress, storage, scheduling, security and Helm charts, " +
      "with a 3D cluster simulator, swipeable shorts, quizzes, and patterns vs anti-patterns from real examples.",
    tags: ["kubernetes", "k8s", "helm", "kubectl", "containers", "docker", "pods", "deployment", "service", "ingress", "gateway api", "rbac", "devops", "cloud", "gitops", "autoscaling"],
    added: "2026-11-22",
    minutes: 300,
  },

  {
    id: "shaderland",
    title: "Shaderland",
    path: "shaders/index.html",
    category: "graphics",
    topic: "Shaders",
    format: "Interactive guide · 16 levels",
    description:
      "A visual journey into shaders, from \"what is a shader?\" to raymarching, post-processing and a million GPU particles. " +
      "Everything moving on the page is a real WebGL2 shader, with a live playground, XP levels and a boss quiz.",
    tags: ["shaders", "glsl", "webgl", "webgl2", "gpu", "graphics", "graphics pipeline", "vertex shader", "fragment shader", "lighting", "textures", "raymarching", "sdf", "post-processing", "gpgpu", "particles", "hlsl", "wgsl"],
    added: "2026-11-24",
    minutes: 120,
  },

  {
    id: "ebpf-sketchbook",
    title: "The eBPF Sketchbook",
    path: "eBPF/index.html",
    category: "systems",
    topic: "eBPF",
    format: "Interactive guide · 12 chapters",
    description:
      "A hand-drawn guide to eBPF: tiny, safe programs that run inside the Linux kernel. The verifier, the eBPF machine, " +
      "hooks, maps and real code, drawn with a home-made 3D engine, with games, a nerd mode and a quiz.",
    tags: ["ebpf", "bpf", "linux", "kernel", "verifier", "jit", "maps", "kprobes", "tracepoints", "xdp", "observability", "tracing", "networking", "security", "cilium", "bpftrace"],
    added: "2026-11-25",
    minutes: 60,
  },

  {
    id: "cyber-sketchbook",
    title: "Cyber Sketchbook",
    path: "Cybersecurity/index.html",
    category: "security",
    topic: "Cybersecurity",
    format: "Interactive guide · 23 pages",
    description:
      "Cybersecurity for everyone, in a hand-drawn notebook with Byte the shield robot: the CIA triad, threats and risk, " +
      "a 3D castle of defenses, passwords, hashing, phishing and link-spotting games, web tricks, privacy, and a quiz and pledge.",
    tags: ["cybersecurity", "security", "beginners", "cia triad", "risk", "defense in depth", "malware", "authentication", "mfa", "encryption", "hashing", "passwords", "phishing", "urls", "sql injection", "xss", "privacy", "cookies", "incident response", "ebpf", "quiz"],
    added: "2026-11-26",
    minutes: 90,
  },

  {
    id: "system-design-sketchbook",
    title: "System Design Sketchbook",
    path: "System%20Design/index.html",
    category: "architecture",
    topic: "System Design",
    format: "Interactive guide · 16 chapters",
    description:
      "System design, doodled: from \"what is a server?\" to load balancers, caching, sharding, CAP, queues, consensus and p99 latency, " +
      "with a pizza-restaurant analogy, a 3D data center, 12 real-world designs, 24 retellings in 3D of how Discord, Netflix, Spotify, Stack Overflow and others " +
      "really built theirs (and how AWS, GitLab, Facebook, Atlassian, CrowdStrike and Google Cloud broke), AI systems, a design-doc template and a quiz.",
    tags: ["system design", "architecture", "distributed systems", "scalability", "load balancer", "caching", "cdn", "database", "sharding", "replication", "cap theorem", "queues", "pub/sub", "microservices", "consensus", "latency", "p99", "reliability", "rate limiting", "rag", "vector search", "interview", "tech blogs", "case studies", "discord", "netflix", "uber", "twitter", "memcache", "figma", "h3", "snowflake", "dropbox", "stripe", "outages", "post-mortem", "github", "cloudflare", "aws s3", "facebook outage", "bgp", "slack", "shopify", "kafka", "linkedin", "roblox", "crowdstrike", "dynamodb", "consul", "stack overflow", "spotify", "pingora", "gitlab", "backups", "atlassian", "google cloud"],
    added: "2026-11-27",
    minutes: 180,
  },

  {
    id: "helm-topology",
    title: "Helm Topology",
    path: "helm-visualizer/dist/index.html",
    category: "cloud",
    topic: "Kubernetes",
    format: "Interactive tool",
    description:
      "Drop in a Helm chart and see how it is wired. Real Helm runs in your browser via WebAssembly, then every link between resources is traced " +
      "(selectors, mounts, routes, RBAC, certificates, network policies, service DNS) and cross-namespace links are highlighted. Nothing is uploaded.",
    tags: ["helm", "kubernetes", "k8s", "helm chart", "helm template", "visualizer", "topology", "graph", "manifests", "yaml", "namespaces", "rbac", "networkpolicy", "gateway api", "istio", "cert-manager", "webassembly", "wasm", "devops", "tool"],
    added: "2026-11-27",
  },

  {
    id: "os-sketchbook",
    title: "OS Sketchbook",
    path: "OS/index.html",
    category: "systems",
    topic: "OS",
    format: "Interactive guide · 13 chapters",
    description:
      "Operating systems, hand-drawn and explained with Linux: boot, processes and scheduling, how the CPU runs code, virtual memory and page faults, " +
      "files, the kernel and syscalls, locks and IPC, permissions, and how containers really work. With a 3D Linux PC lab, a pretend shell with missions and a final quiz.",
    tags: ["os", "operating system", "linux", "kernel", "boot", "systemd", "processes", "threads", "scheduling", "cpu", "memory", "virtual memory", "page fault", "ram", "vram", "files", "inode", "syscalls", "interrupts", "drivers", "concurrency", "locks", "ipc", "permissions", "namespaces", "cgroups", "containers", "docker", "shell"],
    added: "2026-11-27",
    minutes: 240,
  },

  {
    id: "gpu-sketchbook",
    title: "GPU Sketchbook",
    path: "GPU/index.html",
    category: "graphics",
    topic: "GPU",
    format: "Interactive guide · 13 chapters",
    description:
      "GPUs, hand-drawn and explained from the ground up: CPU vs GPU, what's on a graphics card and inside the chip, how games get drawn, " +
      "CUDA threads and warps, memory bandwidth, AI and matrix math, NVIDIA vs Apple Silicon, and pro design tips. With a 3D model in every chapter and a final quiz.",
    tags: ["gpu", "graphics card", "cpu vs gpu", "cuda", "nvidia", "apple silicon", "unified memory", "vram", "hbm", "sm", "cores", "warps", "threads", "rendering", "rasterization", "pipeline", "shaders", "ai", "matrix", "tensor cores", "parallel computing", "chip design", "3d"],
    added: "2026-11-28",
    minutes: 180,
  },

  {
    id: "network-sketchbook",
    title: "Network Sketchbook",
    path: "Networking/index.html",
    category: "networking",
    topic: "Networking",
    format: "Interactive guide · 33 chapters",
    description:
      "Computer networking from zero to wizard, in sketches, 3D models and plain words: devices and cables, how copper cables, fibre optics, Wi-Fi and Bluetooth really carry bits, 5G, MAC/IP/ports, " +
      "the OSI layers, TCP vs UDP, DHCP and DNS, NAT, routing and BGP, security, games, streaming, P2P, cloud networks, monitoring and the future.",
    tags: ["networking", "network", "beginners", "internet", "packets", "hardware", "switch", "router", "modem", "wi-fi", "wireless", "bluetooth", "ble", "frequency hopping", "ethernet", "copper", "twisted pair", "fibre optics", "fiber optics", "laser", "wdm", "undersea cables", "modulation", "qam", "ofdm", "beamforming", "5g", "satellite", "topology", "mac address", "ip address", "ipv6", "ports", "osi model", "tcp", "udp", "handshake", "dhcp", "dns", "nat", "routing", "bgp", "quic", "webrtc", "vpn", "firewall", "cdn", "p2p", "cloud", "monitoring", "3d"],
    added: "2026-12-04",
    minutes: 350,
  },

  {
    id: "iot-sketchbook",
    title: "IoT Sketchbook",
    path: "IOT/index.html",
    category: "iot",
    topic: "IoT",
    format: "Interactive guide · 34 chapters",
    description:
      "The Internet of Things from electricity basics to real projects, with doodles, real circuits and a 3D model in every chapter: " +
      "components and the multimeter, Arduino, ESP32 and Raspberry Pi, sensors and motors, UART/I²C/SPI, Wi-Fi to LoRa, MQTT, " +
      "dashboards, security, smart homes, tiny AI and industrial buses. With quizzes and playgrounds.",
    tags: ["iot", "internet of things", "electronics", "beginners", "electricity", "circuits", "components", "multimeter", "oscilloscope", "arduino", "esp32", "raspberry pi", "microcontroller", "gpio", "pins", "sensors", "motors", "actuators", "uart", "i2c", "spi", "wi-fi", "bluetooth", "ble", "zigbee", "lora", "cellular", "mqtt", "http", "websockets", "cloud", "dashboards", "security", "deep sleep", "batteries", "solar", "interrupts", "pcb", "soldering", "home assistant", "esphome", "matter", "tinyml", "modbus", "rs-485", "can bus", "industrial", "smart home", "3d"],
    added: "2026-12-05",
    minutes: 300,
  },

  {
    id: "ai-sketchbook",
    title: "The AI Sketchbook",
    path: "AI/index.html",
    category: "ai",
    topic: "AI",
    format: "Interactive guide · 23 chapters",
    description:
      "How AI really works, from zero to agents, drawn and explained in plain words: how machines learn, neural networks, matrix math, tokens, " +
      "embeddings, transformers, how LLMs write and are trained, thinking models, prompting, RAG, agents, MCP and skills, the harness around a model, and fast System 1 decision models. A 3D model in every chapter, 20+ toys and a final quiz.",
    tags: ["ai", "artificial intelligence", "machine learning", "ml", "beginners", "neural networks", "deep learning", "matrix", "linear algebra", "tokens", "tokenizer", "embeddings", "transformers", "attention", "llm", "large language models", "gpt", "claude", "training", "fine-tuning", "rlhf", "reasoning", "thinking models", "multimodal", "diffusion", "prompting", "prompt engineering", "rag", "vector search", "agents", "tools", "mcp", "skills", "harness", "agent harness", "context engineering", "decision models", "classifier", "confidence", "calibration", "system 1", "router", "inference", "safety", "glossary", "3d"],
    added: "2026-12-06",
    minutes: 260,
  },

  {
    id: "cloud-sketchbook",
    title: "Cloud Sketchbook",
    path: "AWS/index.html",
    category: "cloud",
    topic: "AWS",
    format: "Interactive guide · 20 chapters",
    description:
      "Amazon Web Services, hand-drawn, from \"what is the cloud?\" to production architectures: regions, EC2, containers and Lambda, S3, databases, VPC, " +
      "scaling, IAM, messaging, serverless, CI/CD, monitoring, data, AI, cost and Well-Architected. A 3D lab in every chapter, a service sticker album and quizzes.",
    tags: ["aws", "amazon web services", "cloud", "beginners", "regions", "availability zones", "ec2", "containers", "ecs", "eks", "lambda", "s3", "ebs", "efs", "glacier", "storage", "rds", "aurora", "dynamodb", "databases", "vpc", "route 53", "cloudfront", "networking", "load balancer", "auto scaling", "iam", "security", "sqs", "sns", "eventbridge", "messaging", "serverless", "devops", "ci/cd", "cloudformation", "cdk", "terraform", "infrastructure as code", "cloudwatch", "monitoring", "analytics", "sagemaker", "bedrock", "iot", "cost", "pricing", "well-architected", "migration", "hybrid cloud", "architecture", "3d"],
    added: "2026-12-06",
    minutes: 230,
  },

  {
    id: "devops-doodle-book",
    title: "DevOps Doodle Book",
    path: "Devops/index.html",
    category: "cloud",
    topic: "DevOps",
    format: "Interactive guide · 20 chapters",
    description:
      "DevOps from zero to production, doodled: the wall of confusion, Linux and networking, Git, CI/CD, containers, Kubernetes, infrastructure as code, " +
      "observability, DevSecOps, deployment strategies, scaling, SRE, GitOps and FinOps. A 3D toy in every chapter, real production stories and a final quiz.",
    tags: ["devops", "beginners", "linux", "networking", "git", "version control", "ci", "cd", "ci/cd", "continuous integration", "continuous delivery", "pipelines", "docker", "containers", "kubernetes", "k8s", "infrastructure as code", "terraform", "cloud", "microservices", "databases", "backups", "monitoring", "observability", "logs", "metrics", "tracing", "devsecops", "security", "deployment", "blue-green", "canary", "scaling", "performance", "sre", "slo", "error budget", "incidents", "gitops", "platform engineering", "finops", "cost", "dora metrics", "glossary", "quiz", "3d"],
    added: "2026-12-06",
    minutes: 240,
    spine: "DevOps",
  },

  {
    id: "bom-sketchbook",
    title: "The BOM Sketchbook",
    path: "BOM/index.html",
    category: "supply-chain",
    topic: "BOM",
    format: "Interactive guide · 20 chapters",
    description:
      "Bills of Materials from a sandwich recipe to production: BOM lines, levels, roll-ups, where-used, EBOM vs MBOM, 150% BOMs, ECR/ECO, MRP, " +
      "then SBOM, VEX, HBOM, CBOM, AI-BOM, CycloneDX inside out (1.0 to 1.7 and the announced 2.0), SPDX, SBOM pipelines, laws and best practices. A 3D model in every chapter.",
    tags: ["bom", "bill of materials", "manufacturing", "supply chain", "ebom", "mbom", "service bom", "configurable bom", "150% bom", "mrp", "erp", "plm", "eco", "ecr", "where-used", "sbom", "software bill of materials", "vex", "vdr", "cbom", "hbom", "aibom", "ml-bom", "saasbom", "obom", "cyclonedx", "cyclonedx 1.7", "cyclonedx 2.0", "ecma-424", "spdx", "purl", "cve", "log4shell", "post-quantum", "cra", "security", "3d"],
    added: "2026-12-09",
    minutes: 200,
    spine: "BOM",
  },

  {
    id: "rust-sketchbook",
    title: "The Rust Sketchbook",
    path: "rust/index.html",
    category: "languages",
    topic: "Rust",
    format: "Interactive guide · 40 chapters + bonus",
    description:
      "The Rust language from \"what is it?\" to reading real-world code: Cargo, variables and types, the stack and heap, ownership, borrowing, lifetimes and the borrow checker, " +
      "structs, enums, Option/Result, errors, traits, generics, closures, iterators, smart pointers, macros, advanced types and attributes, threads and async, why Rust is fast, unsafe and FFI, " +
      "files and CLI tools, WebAssembly, systems, GUIs and production use, best practices, design trade-offs and how Rust evolves. A 3D model, memory diagrams and runnable examples in every chapter.",
    tags: ["rust", "rustlang", "ferris", "programming language", "systems programming", "cargo", "crates", "rustc", "ownership", "borrowing", "borrow checker", "lifetimes", "references", "slices", "strings", "memory safety", "memory management", "stack", "heap", "structs", "enums", "pattern matching", "option", "result", "error handling", "traits", "generics", "trait objects", "closures", "iterators", "smart pointers", "box", "rc", "arc", "refcell", "macros", "concurrency", "threads", "mutex", "channels", "async", "await", "tokio", "zero-cost abstractions", "llvm", "unsafe", "ffi", "testing", "clippy", "webassembly", "wasm", "embedded", "axum", "production", "best practices", "typestate", "cli", "command line", "files", "io", "stdin", "clap", "attributes", "cfg", "gat", "hrtb", "variance", "never type", "panic", "unwinding", "graphs", "arena", "build.rs", "publishing", "gui", "tauri", "egui", "rfc", "unicode", "graphemes", "dates", "time zones", "jiff", "chrono", "msrv", "lints", "supply chain", "cargo vet", "fuzzing", "mocking", "2024 edition", "let chains", "beginners", "quiz", "glossary", "3d"],
    added: "2026-12-10",
    minutes: 470,
    spine: "Rust",
  },

  {
    id: "kafka-sketchbook",
    title: "The Kafka Sketchbook",
    path: "kafka/index.html",
    category: "architecture",
    topic: "Kafka",
    format: "Interactive guide · 32 chapters + bonus",
    description:
      "Apache Kafka from \"what is it?\" to running it in production, explained so a kid could follow: its architecture in one picture, events, topics, partitions and the log, brokers, replication and KRaft, " +
      "producers, consumers and consumer groups, offsets, delivery guarantees and exactly-once, schemas, retention and compaction, why it's fast, Connect, Streams, ksqlDB and Flink, " +
      "how it differs from SQS, RabbitMQ and other queues, event-driven patterns, topic design, reliability, tuning, operations, security, Kubernetes and managed clouds, a real-world " +
      "food-delivery system, best practices, design trade-offs and broker internals. A 3D model in every chapter, a partition playground, diagrams and runnable examples.",
    tags: ["kafka", "apache kafka", "kafka architecture", "architecture", "event streaming", "streaming", "events", "messaging", "message queue", "pub/sub", "publish subscribe", "log", "commit log", "topics", "partitions", "offsets", "brokers", "cluster", "replication", "isr", "leader", "kraft", "zookeeper", "controller", "producers", "consumers", "consumer groups", "rebalance", "lag", "acks", "idempotence", "exactly-once", "transactions", "outbox", "schema registry", "avro", "protobuf", "retention", "compaction", "tombstone", "tiered storage", "zero-copy", "kafka connect", "debezium", "cdc", "kafka streams", "ksqldb", "flink", "stream processing", "sqs", "rabbitmq", "pulsar", "kinesis", "event-driven", "microservices", "event sourcing", "cqrs", "saga", "monitoring", "security", "tls", "sasl", "acl", "kubernetes", "strimzi", "msk", "confluent", "best practices", "design decisions", "production", "beginners", "quiz", "glossary", "3d"],
    added: "2026-12-12",
    minutes: 420,
    spine: "Kafka",
  },

  {
    id: "security-sketchbook",
    title: "The Security Sketchbook",
    path: "security/index.html",
    category: "security",
    topic: "Security",
    format: "Interactive guide · 59 chapters + bonus",
    description:
      "All of security from \"what is it?\" to expert topics, explained so a kid could follow, with a raccoon who wants the cookie jar: the CIA triad, risk and threat modelling, " +
      "ciphers, hashes, public keys, certificates and TLS, zero-knowledge proofs, hidden messages, blockchains, passwords, MFA, biometrics, passkeys, sessions and JWTs, OAuth 2 and OIDC in detail, digital ID wallets, authorization, " +
      "phishing, malware, lateral movement, injection, XSS, bots, SSRF, wireless, memory bugs, side channels, supply chain and AI attacks, reverse engineering and reading assembly, ethical hacking, " +
      "network, device, phone app, cloud and Kubernetes defence, power plants and cars, zero trust, privacy, online tracking, VPN and Tor, detection, incident response, secure development, design decisions, payments, best practices, family safety and famous break-ins. " +
      "A 3D model in every chapter and 45 hands-on labs: crack a program, phish a passkey, break a login form, run a fire drill.",
    tags: ["security", "information security", "cybersecurity", "beginners", "kids", "cia triad", "risk", "threat modeling", "threat modelling", "stride", "attack tree", "least privilege", "defense in depth", "cryptography", "encryption", "aes", "hashing", "sha-256", "hmac", "merkle tree", "rsa", "diffie-hellman", "elliptic curves", "post-quantum", "digital signatures", "certificates", "pki", "tls", "https", "kms", "key management", "zero-knowledge proofs", "zkp", "zk-snark", "zk-stark", "schnorr", "secret sharing", "homomorphic encryption", "tor", "onion routing", "dark web", "wireguard", "anonymity", "passwords", "argon2", "mfa", "totp", "passkeys", "webauthn", "fido2", "sessions", "cookies", "jwt", "oauth", "oauth 2.1", "pkce", "oidc", "openid connect", "sso", "saml", "kerberos", "authorization", "rbac", "abac", "rebac", "idor", "phishing", "social engineering", "malware", "ransomware", "sql injection", "xss", "csrf", "cors", "csp", "ssrf", "owasp top 10", "api security", "buffer overflow", "memory safety", "spectre", "side channels", "supply chain", "sbom", "slsa", "prompt injection", "ai security", "reverse engineering", "assembly", "ghidra", "gdb", "malware analysis", "yara", "pentesting", "ethical hacking", "ctf", "bug bounty", "fuzzing", "firewall", "vpn", "ddos", "hardening", "cloud security", "containers", "kubernetes security", "zero trust", "privacy", "gdpr", "siem", "detection", "honeypot", "incident response", "forensics", "backups", "devsecops", "design decisions", "best practices", "compliance", "nist", "iso 27001", "steganography", "watermark", "c2pa", "deepfakes", "blockchain", "smart contracts", "proof of work", "biometrics", "face id", "digital identity", "eudi wallet", "verifiable credentials", "sd-jwt", "wireless", "bluetooth", "nfc", "rfid", "relay attack", "gps spoofing", "active directory", "lateral movement", "bots", "fraud", "rate limiting", "captcha", "mobile app security", "masvs", "ics", "scada", "ot security", "car security", "online tracking", "browser fingerprinting", "osint", "payments", "emv", "pci dss", "luhn", "online safety", "cyberbullying", "parents", "quiz", "glossary", "3d"],
    added: "2026-12-13",
    minutes: 880,
    spine: "Security",
  },

  {
    id: "database-sketchbook",
    title: "The Database Sketchbook",
    path: "database/index.html",
    category: "data",
    topic: "Databases",
    format: "Interactive guide · 54 chapters + bonus",
    description:
      "Databases from \"what is one?\" to running them at planet scale, explained so a kid could follow, with a squirrel who must find her nuts again: tables, SQL, joins and tidy modelling, " +
      "then what happens under the hood: pages, indexes, B+trees, LSM trees, the query planner, transactions, isolation, locks, MVCC and the write-ahead log. " +
      "Growing big with caching, partitioning, sharding, replication, CAP, quorums and consensus. SQL vs NoSQL, with deep dives into PostgreSQL, MongoDB, Aerospike and ScyllaDB inside out, " +
      "plus MySQL, SQLite, Redis, DynamoDB, graph, search, vector and analytics databases. Data security, encryption and SQL injection, design decisions, estimating size and servers, tuning, migrations, backups, patterns and true stories. " +
      "A 3D model in every chapter and hands-on labs, including a real SQL playground and a B+tree you grow yourself, plus a recipe to run the real databases on your own computer.",
    tags: ["database", "databases", "dbms", "sql", "nosql", "relational", "postgres", "postgresql", "mongodb", "aerospike", "scylladb", "scylla", "cassandra", "mysql", "innodb", "sqlite", "redis", "valkey", "dynamodb", "key-value", "document database", "wide-column", "graph database", "neo4j", "time series", "timescaledb", "elasticsearch", "full-text search", "vector database", "pgvector", "embeddings", "rag", "clickhouse", "duckdb", "snowflake", "bigquery", "data warehouse", "data lake", "lakehouse", "olap", "oltp", "etl", "cdc", "tables", "primary key", "foreign key", "joins", "group by", "window functions", "cte", "normalization", "normal forms", "data modelling", "er diagram", "storage engine", "pages", "buffer pool", "index", "indexes", "b-tree", "b+tree", "lsm tree", "sstable", "memtable", "compaction", "bloom filter", "query planner", "explain", "transactions", "acid", "isolation levels", "serializable", "mvcc", "locks", "deadlock", "vacuum", "wal", "write-ahead log", "crash recovery", "scaling", "caching", "partitioning", "sharding", "shard key", "consistent hashing", "replication", "failover", "cap theorem", "pacelc", "quorum", "eventual consistency", "raft", "consensus", "two-phase commit", "saga", "newsql", "cockroachdb", "spanner", "sql injection", "encryption", "row-level security", "least privilege", "gdpr", "uuid", "multi-tenancy", "pagination", "n+1", "performance", "migrations", "backups", "pitr", "rpo", "rto", "outbox", "cqrs", "event sourcing", "capacity planning", "sizing", "docker", "docker compose", "collation", "gossip", "merkle tree", "data quality", "data lineage", "triggers", "stored procedures", "union", "design decisions", "best practices", "sql playground", "beginners", "kids", "quiz", "glossary", "3d"],
    added: "2026-12-13",
    minutes: 910,
    spine: "Databases",
  },

  {
    id: "terraform-sketchbook",
    title: "The Terraform Sketchbook",
    path: "terraform/index.html",
    category: "cloud",
    topic: "Terraform",
    format: "Interactive guide · 53 chapters + bonus",
    description:
      "Terraform from \"what is that?\" to running it in a big team, explained so a kid could follow, with a beaver who builds and a robot who reads the blueprint: " +
      "the HCL language, providers, resources, variables, loops and the graph, then plan, apply and the state notebook, with locking, drift, import and moving things without breaking them. " +
      "Modules, environments and Stacks. Real code for AWS, Azure and Google Cloud, and one whole project built file by file. Secrets, security, policy as code, testing, pipelines, HCP Terraform and OpenTofu, safe changes, speed, cost, common errors, design decisions and best practices. " +
      "A 3D model in every chapter and 24 hands-on labs, including a playground that plans and applies your Terraform code in a pretend cloud.",
    tags: ["terraform", "infrastructure as code", "iac", "hcl", "hashicorp", "opentofu", "aws", "azure", "gcp", "google cloud", "multi-cloud", "cloud", "devops", "providers", "resources", "data sources", "variables", "outputs", "locals", "types", "expressions", "functions", "count", "for_each", "dynamic blocks", "dependency graph", "lifecycle", "prevent_destroy", "init", "plan", "apply", "destroy", "state", "remote state", "backend", "state locking", "s3 backend", "drift", "import", "moved", "removed", "refactoring", "modules", "registry", "semantic versioning", "environments", "workspaces", "terragrunt", "stacks", "vpc", "ec2", "s3", "rds", "ecs", "azurerm", "resource group", "cloud run", "kubernetes", "helm", "secrets", "ephemeral", "vault", "oidc", "least privilege", "security", "trivy", "checkov", "tflint", "policy as code", "sentinel", "opa", "terraform test", "testing", "ci/cd", "github actions", "atlantis", "hcp terraform", "terraform cloud", "provisioners", "cloud-init", "packer", "ansible", "blue-green", "zero downtime", "performance", "cost", "finops", "infracost", "troubleshooting", "errors", "design decisions", "best practices", "certification", "cheat sheet", "glossary", "playground", "quiz", "beginners", "kids", "3d"],
    added: "2026-12-13",
    minutes: 600,
    spine: "Terraform",
  },

  {
    id: "firmware-sketchbook",
    title: "The Firmware Sketchbook",
    path: "firmware/index.html",
    category: "iot",
    topic: "Firmware",
    format: "Interactive guide · 56 chapters + bonus",
    description:
      "Firmware from \"what is that?\" to a million devices in the field, explained so a kid could follow, with a hedgehog who builds a smart night light, a very obedient chip and a watchdog named Rex: " +
      "bits, the CPU, memory, registers, C and the toolchain, then buttons, sensors, timers, interrupts, UART, I²C, SPI and radio. RTOS, deep sleep, flash, bootloaders and updates over the air. " +
      "BIOS and UEFI, embedded Linux, security, secure boot, debugging, testing, safety, production, laws and design decisions. " +
      "A 3D model in every chapter and 23 hands-on labs, including a pretend circuit board that compiles and runs real C code in your browser.",
    tags: ["firmware", "embedded", "microcontroller", "mcu", "c", "registers", "gpio", "interrupts", "timers", "pwm", "adc", "dma", "uart", "i2c", "spi", "can", "bluetooth", "lora", "toolchain", "linker", "flashing", "debug probe", "jtag", "swd", "rtos", "freertos", "zephyr", "esp-idf", "arduino", "esp32", "stm32", "rust", "micropython", "low power", "battery", "watchdog", "flash memory", "wear levelling", "bootloader", "ota", "updates", "bios", "uefi", "coreboot", "embedded linux", "yocto", "device tree", "security", "secure boot", "debugging", "testing", "misra", "functional safety", "pid", "state machine", "cyber resilience act", "sbom", "design decisions", "best practices", "cheat sheet", "glossary", "playground", "quiz", "beginners", "kids", "3d"],
    added: "2026-12-13",
    minutes: 600,
    spine: "Firmware",
  },

  {
    id: "observability-sketchbook",
    title: "The Observability Sketchbook",
    path: "observability/index.html",
    category: "cloud",
    topic: "Observability",
    format: "Interactive guide · 43 chapters + bonus",
    description:
      "Observability and OpenTelemetry from \"why is it slow?\" to running it in a big team, explained so a kid could follow, with an otter who owns a pizza shop and a walking post office: " +
      "metrics, logs, traces and profiles, percentiles, the cardinality monster and how to connect them all. " +
      "Then OpenTelemetry inside out: API and SDK, context propagation, semantic conventions, automatic and manual instrumentation, OTLP, and the Collector with its pipelines, OTTL, sampling and deployment. " +
      "Dashboards, PromQL, SLOs, alerts, cost, privacy, browsers, serverless, AI apps and a whole project to build yourself. " +
      "A 3D model in every chapter and 15 hands-on labs, including a detective game and a Collector pipeline builder.",
    tags: ["observability", "opentelemetry", "otel", "monitoring", "telemetry", "metrics", "logs", "traces", "tracing", "distributed tracing", "spans", "profiles", "profiling", "flame graph", "percentiles", "p95", "p99", "latency", "histogram", "cardinality", "exemplars", "correlation", "api", "sdk", "context propagation", "traceparent", "w3c trace context", "baggage", "attributes", "semantic conventions", "auto-instrumentation", "instrumentation", "ebpf", "operator", "kubernetes", "otlp", "grpc", "collector", "receivers", "processors", "exporters", "ottl", "tail sampling", "sampling", "daemonset", "gateway", "prometheus", "promql", "grafana", "loki", "tempo", "jaeger", "pyroscope", "backends", "dashboards", "red method", "use method", "slo", "sli", "error budget", "burn rate", "alerts", "alerting", "on-call", "sre", "incidents", "cost", "privacy", "gdpr", "pii", "browser", "mobile", "serverless", "ci/cd", "genai", "llm", "kafka", "messaging", "python", "javascript", "go", "java", "docker compose", "devops", "cloud", "design decisions", "best practices", "cheat sheet", "glossary", "playground", "quiz", "beginners", "kids", "3d"],
    added: "2026-12-13",
    minutes: 400,
    spine: "Observability",
  },

  {
    id: "game-engine-sketchbook",
    title: "The Game Engine Sketchbook",
    path: "game-engine/index.html",
    category: "graphics",
    topic: "Game Engines",
    format: "Interactive guide · 64 chapters + bonus",
    description:
      "Game engines from \"what is that?\" to building your own, explained so a kid could follow, with a panda who wants to make a game, a frog who wants to jump and a robot who does all the work: " +
      "the game loop, delta time, input, objects, ECS, scenes, scripting and state machines, then vectors, cameras, the rendering pipeline, shaders, materials, light, ray tracing and particles. " +
      "Physics, collisions, jumping, animation, game feel, sound, UI, AI, pathfinding, huge worlds, saving and online play. Editors, assets, memory, threads, speed and debugging. " +
      "Unity, Unreal, Godot and Bevy side by side, platforms, shipping, design decisions and best practices. " +
      "A 3D model in every chapter, 32 hands-on labs, and a small real engine in the page: change the code, play the game.",
    tags: ["game engine", "games", "game development", "gamedev", "unity", "unreal", "godot", "bevy", "gamemaker", "roblox", "scratch", "game loop", "frame", "fps", "delta time", "fixed timestep", "input", "controller", "game objects", "components", "composition", "ecs", "entity component system", "scenes", "prefab", "scripting", "c#", "c++", "gdscript", "blueprints", "events", "state machine", "vectors", "dot product", "matrix", "transforms", "quaternions", "easing", "noise", "procedural generation", "sprites", "tilemap", "parallax", "meshes", "lod", "camera", "culling", "rendering", "rasterization", "shaders", "pbr", "materials", "textures", "lighting", "shadows", "ray tracing", "path tracing", "post-processing", "particles", "draw calls", "instancing", "upscaling", "dlss", "physics", "collision", "hitbox", "quadtree", "rigid body", "joints", "character controller", "coyote time", "platformer", "animation", "skeleton", "inverse kinematics", "game feel", "juice", "audio", "ui", "game ai", "behaviour tree", "pathfinding", "a*", "navmesh", "open world", "streaming", "save games", "multiplayer", "netcode", "prediction", "rollback", "editor", "asset pipeline", "memory", "object pool", "garbage collection", "threads", "job system", "architecture", "performance", "profiler", "debugging", "web games", "mobile", "console", "vr", "steam", "publishing", "anti-cheat", "design decisions", "best practices", "cheat sheet", "glossary", "playground", "quiz", "beginners", "kids", "3d"],
    added: "2026-12-14",
    minutes: 540,
    spine: "Game Engines",
  },

  {
    id: "ux-color-sketchbook",
    title: "The UX & Color Sketchbook",
    path: "ux-color/index.html",
    category: "design",
    topic: "UX & Color",
    format: "Interactive guide · 61 chapters + bonus",
    description:
      "UX and color theory from \"why is this door so annoying?\" to a whole design system, explained so a kid could follow, with a penguin who owns an ice cream shop, a chameleon who knows every color and a very honest elephant: " +
      "watching people, personas, journeys, how the brain decides, Fitts and Hick, menus, wireframes, layout, Gestalt and type. " +
      "Then color from the light up: the eye, mixing, the color wheel, HSL, OKLCH and illusions, harmony, 60-30-10, palettes, contrast, color blindness, dark mode, charts and gradients. " +
      "Buttons, forms, words, motion, mobile, accessibility, testing, A/B tests, dark patterns, design tokens, design decisions and best practices. " +
      "A 3D model in every chapter and 47 hands-on labs, including a palette maker, a contrast checker and one ugly app to repair.",
    tags: ["ux", "user experience", "ui", "user interface", "design", "color", "colour", "color theory", "color wheel", "usability", "design thinking", "double diamond", "user research", "interviews", "personas", "journey map", "jobs to be done", "cognitive load", "psychology", "fitts's law", "hick's law", "laws of ux", "nielsen", "heuristics", "norman", "affordance", "information architecture", "card sorting", "navigation", "wireframe", "prototype", "figma", "layout", "grid", "whitespace", "gestalt", "visual hierarchy", "typography", "fonts", "light", "eye", "cones", "rgb", "cmyk", "hsl", "hex", "oklch", "p3", "illusions", "harmony", "complementary", "60-30-10", "emotion", "culture", "palette", "contrast", "wcag", "apca", "color blindness", "dark mode", "data visualization", "charts", "gradients", "brand", "buttons", "forms", "feedback", "ux writing", "microcopy", "motion", "animation", "easing", "icons", "mobile", "touch", "responsive", "patterns", "accessibility", "a11y", "inclusive design", "i18n", "usability testing", "a/b testing", "metrics", "ethics", "dark patterns", "deceptive design", "design system", "design tokens", "handoff", "voice", "ar", "ai", "design decisions", "best practices", "cheat sheet", "glossary", "playground", "quiz", "beginners", "kids", "3d"],
    added: "2026-12-14",
    minutes: 514,
    spine: "UX & Color",
  },

  {
    id: "pki-sketchbook",
    title: "The PKI Sketchbook",
    path: "PKI/index.html",
    category: "security",
    topic: "PKI",
    format: "Interactive guide · 39 chapters + bonus",
    description:
      "Certificates and the passport offices behind them, from \"why isn't a secret line enough?\" to running your own authority, explained so a kid could follow, with a pig who owns a bakery, a sleepy tortoise and a fox who'd love to be her: " +
      "keys and signatures, the chain of trust, every field of an X.509 certificate, PEM and DER, wildcards, CSRs, trust stores, error pages, revocation, Certificate Transparency, " +
      "ACME and Let's Encrypt, 47-day certificates, CAA, a two-level CA with OpenSSL, key ceremonies, cert-manager, mutual TLS, SPIFFE, code signing, famous disasters, monitoring, post-quantum and Merkle Tree Certificates. " +
      "A 3D model in every chapter and 23 hands-on labs that make and check real certificates in your browser.",
    tags: ["pki", "public key infrastructure", "certificates", "certificate", "x.509", "x509", "tls", "ssl", "https", "certificate authority", "ca", "root ca", "intermediate", "chain of trust", "trust store", "digital signatures", "public key", "private key", "pem", "der", "asn.1", "pfx", "pkcs12", "csr", "san", "wildcard", "rsa", "ecdsa", "p-384", "ed25519", "openssl", "let's encrypt", "certbot", "acme", "dns-01", "http-01", "mpic", "caa", "47 days", "lifetimes", "renewal", "revocation", "crl", "ocsp", "crlite", "certificate transparency", "sct", "cross-signing", "key ceremony", "hsm", "shamir", "private ca", "step-ca", "mkcert", "vault", "cert-manager", "kubernetes", "mtls", "mutual tls", "spiffe", "spire", "code signing", "s/mime", "ssh certificates", "matter", "diginotar", "monitoring", "expiry", "key compromise", "post-quantum", "ml-dsa", "merkle tree certificates", "mtc", "nginx", "caddy", "design decisions", "best practices", "cheat sheet", "glossary", "quiz", "beginners", "kids", "3d"],
    added: "2026-12-17",
    minutes: 350,
    spine: "PKI",
  },

  // ↓↓↓ ADD NEW SITES HERE ↓↓↓
];
