/* =========================================================
   Page behaviour: theme, chapters drawer, progress, games, quiz
   ========================================================= */
(function () {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} },
  };

  /* ---------- Theme ---------- */
  const root = document.documentElement;
  function paintThemeBtn() {
    const dark = root.dataset.theme === "dark";
    $("#themeIco").textContent = dark ? "☀️" : "🌙";
    $("#themeLbl").textContent = dark ? "Day" : "Night";
  }
  $("#themeBtn").addEventListener("click", () => {
    root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
    try { localStorage.setItem("dd-theme", root.dataset.theme); } catch (e) {}
    paintThemeBtn();
    if (window.Kit) Kit.refreshTheme();
  });
  paintThemeBtn();

  /* ---------- Chapters drawer / TOC ---------- */
  const chapters = $$("section.chapter[data-num]");
  const toc = $("#toc");
  chapters.forEach((ch) => {
    const li = document.createElement("li");
    li.innerHTML = `<a href="#${ch.id}" data-id="${ch.id}"><span class="n" style="background:${ch.dataset.color}">${ch.dataset.num}</span><span class="t">${ch.dataset.short}<span class="lvl">${ch.dataset.level}</span></span><span class="done-star">⭐</span></a>`;
    toc.appendChild(li);
  });
  const bonus = document.createElement("li");
  bonus.innerHTML = `<a href="#bonus" data-id="bonus"><span class="n" style="background:var(--yellow)">🎁</span><span class="t">Toolbox, glossary & quiz<span class="lvl">Bonus</span></span></a>`;
  toc.appendChild(bonus);

  const openDrawer = (on) => document.body.classList.toggle("drawer-open", on);
  $("#menuBtn").addEventListener("click", () => openDrawer(true));
  $("#closeDrawer").addEventListener("click", () => openDrawer(false));
  $("#backdrop").addEventListener("click", () => openDrawer(false));
  toc.addEventListener("click", (e) => { if (e.target.closest("a")) openDrawer(false); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") openDrawer(false); });

  /* ---------- Done tracking ---------- */
  let done = store.get("dd-done", []);
  if (!store.get("dd-done-v2", false)) {
    const OLD = { ch3: "ch4", ch4: "ch5", ch5: "ch6", ch6: "ch7", ch7: "ch8", ch8: "ch9", ch9: "ch10", ch10: "ch12", ch11: "ch13", ch12: "ch14", ch13: "ch16", ch14: "ch19", ch15: "ch20" };
    done = done.map((d) => OLD[d] || d);
    store.set("dd-done", done);
    store.set("dd-done-v2", true);
  }
  function paintDone() {
    $$(".mark-done").forEach((b) => {
      const on = done.includes(b.dataset.ch);
      b.classList.toggle("is-done", on);
      b.textContent = on ? "✅ Chapter done! (tap to undo)" : "⭐ Mark chapter as done";
    });
    $$("#toc a").forEach((a) => a.classList.toggle("done", done.includes(a.dataset.id)));
    $("#doneCount").textContent = `⭐ ${done.length} / ${chapters.length} chapters done`;
  }
  $$(".mark-done").forEach((b) => b.addEventListener("click", () => {
    const id = b.dataset.ch;
    if (done.includes(id)) done = done.filter((d) => d !== id);
    else { done.push(id); confetti(40); }
    store.set("dd-done", done);
    paintDone();
  }));
  paintDone();

  /* ---------- Scroll progress, active chapter, back-to-top ---------- */
  const prog = $("#progress"), toTop = $("#toTop");
  function onScroll() {
    const h = document.documentElement.scrollHeight - innerHeight;
    prog.style.width = (h > 0 ? (scrollY / h) * 100 : 0) + "%";
    toTop.classList.toggle("show", scrollY > 900);
  }
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();
  toTop.addEventListener("click", () => scrollTo({ top: 0, behavior: "smooth" }));
  const activeIO = new IntersectionObserver((ents) => ents.forEach((en) => {
    if (en.isIntersecting) $$("#toc a").forEach((a) => a.classList.toggle("active", a.dataset.id === en.target.id));
  }), { rootMargin: "-45% 0px -50% 0px" });
  [...chapters, $("#bonus")].forEach((c) => activeIO.observe(c));

  /* ---------- Reveal on scroll ---------- */
  const revIO = new IntersectionObserver((ents) => ents.forEach((en) => {
    if (en.isIntersecting) { en.target.classList.add("in"); revIO.unobserve(en.target); }
  }), { rootMargin: "0px 0px -8% 0px" });
  $$(".reveal").forEach((el) => revIO.observe(el));

  /* ---------- Confetti ---------- */
  function confetti(n = 60) {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const cols = ["#ff4f8b", "#ff9f1c", "#ffd23f", "#3ddc84", "#3a86ff", "#8338ec", "#2ec4b6"];
    for (let i = 0; i < n; i++) {
      const c = document.createElement("i");
      c.className = "confetti";
      c.style.left = Math.random() * 100 + "vw";
      c.style.background = cols[i % cols.length];
      c.style.animationDuration = 1.6 + Math.random() * 1.6 + "s";
      c.style.animationDelay = Math.random() * 0.4 + "s";
      c.style.borderRadius = Math.random() > 0.5 ? "50%" : "2px";
      document.body.appendChild(c);
      setTimeout(() => c.remove(), 3800);
    }
  }

  /* ---------- Tap-in-order mini games ---------- */
  $$(".order-game").forEach((game) => {
    const items = game.dataset.items.split("|");
    const slots = $(".slots", game), chips = $(".chips", game), msg = $(".game-msg", game);
    let next = 0;
    function setup() {
      next = 0; slots.innerHTML = ""; chips.innerHTML = ""; msg.textContent = "";
      const sh = items.map((t, i) => ({ t, i })).sort(() => Math.random() - 0.5);
      sh.forEach(({ t, i }) => {
        const b = document.createElement("button");
        b.type = "button"; b.className = "chip"; b.textContent = t;
        b.addEventListener("click", () => {
          if (i === next) {
            b.classList.add("used");
            const s = document.createElement("span"); s.className = "chip"; s.textContent = t; slots.appendChild(s);
            next++;
            msg.textContent = next === items.length ? "🎉 Perfect! You nailed it!" : ["👍 Yes!", "✨ Nice!", "🙌 Correct!", "🔥 Keep going!"][next % 4];
            if (next === items.length) confetti(70);
          } else {
            b.classList.remove("wrong"); void b.offsetWidth; b.classList.add("wrong");
            msg.textContent = "🤔 Not yet — what comes next?";
            setTimeout(() => b.classList.remove("wrong"), 400);
          }
        });
        chips.appendChild(b);
      });
    }
    $(".game-reset", game).addEventListener("click", setup);
    setup();
  });

  /* ---------- Glossary ---------- */
  const G = [
    ["Artifact", "The packaged, versioned output of a build (a container image, a .jar, a zip) that gets deployed."],
    ["Blue/Green", "Two identical environments; traffic flips from old (blue) to new (green) at once."],
    ["Canary release", "Give a new version to a small % of users first, then grow if it's healthy."],
    ["CD", "Continuous Delivery/Deployment: automatically ship tested changes to environments."],
    ["Chaos engineering", "Breaking things on purpose, safely, to prove the system survives."],
    ["CI", "Continuous Integration: build & test every change automatically, many times a day."],
    ["Circuit breaker", "Stops calling a failing service for a while so it can recover."],
    ["Cluster", "A group of machines managed together (e.g. by Kubernetes)."],
    ["Commit", "A saved snapshot of changes in Git, with a message."],
    ["Container", "A lightweight, portable package of an app plus everything it needs to run."],
    ["CVE", "A publicly known security vulnerability with an ID number."],
    ["DAST", "Testing a running app for security holes from the outside, like an attacker."],
    ["DORA metrics", "Deployment frequency, lead time, change failure rate, time to restore."],
    ["Drift", "When real infrastructure no longer matches what the code says."],
    ["Error budget", "The amount of unreliability your SLO allows (e.g. 0.1% of requests)."],
    ["Feature flag", "A switch in code to turn a feature on/off without redeploying."],
    ["GitOps", "Git holds the desired state; an agent keeps the system in sync with it."],
    ["Helm", "A package manager for Kubernetes apps (charts)."],
    ["IaC", "Infrastructure as Code: servers & networks described in versioned files."],
    ["Image", "A read-only template used to create containers."],
    ["Immutable infrastructure", "Never patch running servers; replace them with new ones."],
    ["Incident", "An unplanned event that hurts (or may hurt) users."],
    ["Ingress", "Kubernetes' front door that routes outside traffic to services."],
    ["Lead time", "Time from code committed to code running in production."],
    ["Load balancer", "Spreads incoming requests across many servers."],
    ["Microservices", "An app built as many small services, each doing one job."],
    ["Monolith", "An app built and deployed as one single unit."],
    ["MTTR", "Mean time to restore/recover from a failure."],
    ["Namespace", "A way to group and isolate resources inside a Kubernetes cluster."],
    ["Node", "A machine (physical or virtual) in a cluster that runs workloads."],
    ["Observability", "Being able to understand a system's inside from its outputs: metrics, logs, traces."],
    ["On-call", "Being the person who responds to alerts during a shift."],
    ["Pipeline", "The automated sequence of steps from commit to deploy."],
    ["Pod", "The smallest unit in Kubernetes: one or more containers running together."],
    ["Postmortem", "A blameless write-up after an incident to learn and improve."],
    ["Pull Request", "A request to review and merge changes from a branch."],
    ["Registry", "A storage service for container images."],
    ["Rollback", "Returning to the previous working version."],
    ["Rolling update", "Replacing old instances with new ones a few at a time."],
    ["Runbook", "Step-by-step instructions for handling a known situation or alert."],
    ["SAST", "Scanning source code for security problems without running it."],
    ["SBOM", "Software Bill of Materials: the ingredient list of an artifact."],
    ["SLA", "Service Level Agreement: a promise to customers, often with penalties."],
    ["SLI", "Service Level Indicator: the measurement (e.g. % successful requests)."],
    ["SLO", "Service Level Objective: the internal target for an SLI (e.g. 99.9%)."],
    ["SRE", "Site Reliability Engineering: running operations with software engineering."],
    ["Staging", "A production-like environment for final testing."],
    ["Terraform", "A popular declarative Infrastructure-as-Code tool."],
    ["Toil", "Manual, repetitive, automatable operational work."],
    ["Trunk-based development", "Everyone merges small changes into main frequently."],
    ["Autoscaling", "Automatically adding or removing servers/pods as load goes up or down."],
    ["Backup", "A saved copy of data kept somewhere safe, so it can be restored after a mistake or disaster."],
    ["Cache", "Fast memory that keeps popular answers so the slow database is asked less often."],
    ["CDN", "Content Delivery Network: copies of files on servers close to users around the world."],
    ["CIDR", "A way to write a range of IP addresses, e.g. 10.0.0.0/16."],
    ["DNS", "The internet's phonebook: turns names like shop.com into IP addresses."],
    ["Egress", "Data leaving a cloud network or region — often charged per GB."],
    ["Expand/contract", "Changing a database in safe, backward-compatible steps: add new, migrate, then remove old."],
    ["Firewall", "A guard that only lets allowed traffic (ports, addresses) in or out."],
    ["FinOps", "Managing cloud costs as a team sport between engineering, finance and product."],
    ["Golden path", "The paved, recommended way to build and ship a service on an internal platform."],
    ["Horizontal scaling", "Scaling out: adding more machines or copies."],
    ["HTTPS", "HTTP over TLS: web traffic that is encrypted and verified."],
    ["Internal developer platform", "Self-service tools & templates a platform team builds so other teams can ship easily."],
    ["IP address", "A computer's address on a network, like 203.0.113.7."],
    ["Linux", "The free operating system that runs most servers, containers and clouds."],
    ["Migration (database)", "A versioned script that changes a database's structure, run automatically and in order."],
    ["MLOps", "DevOps practices applied to machine-learning models and data."],
    ["p99 latency", "The response time that 99% of requests beat — shows what the slowest users feel."],
    ["Port", "A numbered door on a computer for a specific service (443 = HTTPS, 22 = SSH)."],
    ["Queue", "A waiting line for jobs, so slow work can be done in the background."],
    ["Reconciliation", "An agent repeatedly comparing desired state with actual state and fixing differences."],
    ["Replica", "A live copy of a database that follows the primary; can take over if it fails."],
    ["Reserved instance", "A discount for committing to use a server for 1–3 years."],
    ["Right-sizing", "Choosing a server size that matches what the app actually uses."],
    ["RPO", "Recovery Point Objective: how much data you can afford to lose in a disaster."],
    ["RTO", "Recovery Time Objective: how quickly you must be back after a disaster."],
    ["Serverless", "Running code without managing servers; you pay per request or per run."],
    ["Sharding", "Splitting one big database into many smaller ones by a key (e.g. customer)."],
    ["Spot instance", "Spare cloud capacity at a big discount that can be taken back at short notice."],
    ["SSH", "A secure way to log in to and run commands on a remote machine."],
    ["Stateless", "An app that keeps no important data inside itself, so any copy can serve any request."],
    ["Subnet", "A slice of a private network, e.g. public subnet for load balancers, private for apps."],
    ["Tagging", "Labelling cloud resources with team/env/service so costs can be tracked."],
    ["TLS", "The encryption that protects data travelling over the network (the 🔒 in HTTPS)."],
    ["Vertical scaling", "Scaling up: giving one machine more CPU or memory."],
    ["VPC", "Virtual Private Cloud: your own private network inside a cloud provider."],
  ];
  G.sort((a, b) => a[0].localeCompare(b[0]));
  const glossEl = $("#gloss");
  function renderGloss(q = "") {
    const ql = q.toLowerCase().trim();
    const list = G.filter(([t, d]) => !ql || t.toLowerCase().includes(ql) || d.toLowerCase().includes(ql));
    glossEl.innerHTML = list.length ? list.map(([t, d]) => `<div><b>${t}</b><br>${d}</div>`).join("") : `<p class="hand">🤷 No match — try another word!</p>`;
  }
  $("#glossSearch").addEventListener("input", (e) => renderGloss(e.target.value));
  renderGloss();

  /* ---------- Quiz ---------- */
  const Q = [
    ["What does DevOps mainly bring together?", ["Development and Operations teams", "Designers and testers", "Sales and marketing", "Databases and networks"], 0, "Dev + Ops = one team that builds AND runs the software."],
    ["What does CI stand for?", ["Continuous Integration", "Code Inspection", "Cloud Infrastructure", "Container Instance"], 0, "Every change is integrated, built and tested automatically."],
    ["In Continuous DELIVERY, who presses the final “go live” button?", ["A human", "Nobody — it's automatic", "The customer", "The database"], 0, "In Continuous DEPLOYMENT it's automatic; in Delivery a human decides when."],
    ["A Docker image is most like a…", ["Recipe / frozen cake mix", "Cake being eaten", "Delivery truck", "Restaurant"], 0, "The image is the template; a container is a running copy of it."],
    ["If a pod crashes, Kubernetes…", ["Starts a new one automatically", "Emails the CEO", "Shuts down the cluster", "Waits for a human"], 0, "Desired state + reconcile loop = self-healing."],
    ["Which of these is an Infrastructure-as-Code tool?", ["Terraform", "Photoshop", "Slack", "Excel"], 0, "Terraform/OpenTofu, Pulumi and CloudFormation describe infra as code."],
    ["A canary release means…", ["Sending the new version to a small % of users first", "Releasing only on Fridays", "Deploying to every user at once", "Deleting the old version first"], 0, "Like the canary in the coal mine — an early warning with small blast radius."],
    ["The three pillars of observability are…", ["Metrics, logs and traces", "CPU, RAM and disk", "Dev, test and prod", "Plan, code and build"], 0, "Numbers, diary lines and request journeys."],
    ["“Shift left” security means…", ["Checking for security problems early and automatically", "Moving servers to the left rack", "Security only before release", "Letting users find bugs"], 0, "Early = cheap and fast to fix."],
    ["About how much downtime per 30-day month does a 99.9% SLO allow?", ["About 43 minutes", "About 7 hours", "About 1 second", "About 3 days"], 0, "0.1% × 30 days × 24h × 60min ≈ 43 minutes."],
    ["Which DORA metric measures how quickly you recover from failure?", ["Time to restore service", "Deployment frequency", "Lead time for changes", "Lines of code"], 0, "Also called MTTR — elite teams restore in under an hour."],
    ["A blameless postmortem focuses on…", ["Improving systems & processes", "Finding who to punish", "Hiding the incident", "Buying a new tool"], 0, "People act reasonably with the info they had — fix the system."],
    ["What does DNS do?", ["Turns names like shop.com into IP addresses", "Encrypts web traffic", "Stores container images", "Balances load between servers"], 0, "DNS is the internet's phonebook."],
    ["A database replica protects you best against…", ["The primary server crashing", "Someone accidentally deleting data", "A bad migration", "A typo in a query"], 0, "Replicas copy mistakes too — only backups protect against those."],
    ["Your site is slow only during a flash sale. The most typical fix is…", ["Autoscaling out + caching", "Rewriting everything in a new language", "Turning off monitoring", "Deleting old logs"], 0, "Add copies when busy, and avoid repeated work with a cache."],
    ["In GitOps, how do you roll back a bad release?", ["git revert the change, and the agent syncs it", "SSH into every server", "Edit pods by hand in production", "Restore the whole cluster from backup"], 0, "Git is the source of truth — undoing the commit undoes the deploy."],
    ["Which is a classic FinOps quick win?", ["Delete unused disks and turn off dev at night", "Buy bigger servers just in case", "Keep every log forever", "Disable tagging"], 0, "Zombies and idle environments are pure waste."],
  ];
  const quizBox = $("#quizBox"), scoreEl = $("#score");
  let score = 0, answered = 0;
  scoreEl.textContent = `Score: 0 / ${Q.length}`;
  Q.forEach(([q, opts, right, why], qi) => {
    const order = opts.map((o, i) => i).sort(() => Math.random() - 0.5);
    const wrap = document.createElement("div");
    wrap.className = "quiz-q card" + (qi % 2 ? " alt" : "");
    wrap.innerHTML = `<h4>${qi + 1}. ${q}</h4><div class="quiz-opts"></div><div class="quiz-why"></div>`;
    const box = $(".quiz-opts", wrap);
    order.forEach((i) => {
      const b = document.createElement("button");
      b.type = "button"; b.className = "quiz-opt"; b.textContent = opts[i];
      b.addEventListener("click", () => {
        $$(".quiz-opt", box).forEach((x) => (x.disabled = true));
        answered++;
        if (i === right) { b.classList.add("right"); score++; $(".quiz-why", wrap).textContent = "✅ " + why; }
        else {
          b.classList.add("wrong");
          $$(".quiz-opt", box).find((x) => x.textContent === opts[right]).classList.add("right");
          $(".quiz-why", wrap).textContent = "💡 " + why;
        }
        scoreEl.textContent = `Score: ${score} / ${Q.length}`;
        if (answered === Q.length) {
          scoreEl.textContent = score >= 14 ? `🧙 ${score}/${Q.length} — DevOps Wizard!` : score >= 10 ? `🚀 ${score}/${Q.length} — Great job!` : `🌱 ${score}/${Q.length} — Re-read & retry!`;
          if (score >= 10) confetti(120);
        }
      });
      box.appendChild(b);
    });
    quizBox.appendChild(wrap);
  });

  /* ---------- Start 3D once fonts are ready (labels use them) ---------- */
  function start3D() {
    if (!window.THREE || !window.Kit) {
      $$(".stage-view .loading").forEach((l) => (l.textContent = "3D library couldn't load — check your internet 🙈"));
      return;
    }
    Kit.init();
  }
  const fontsReady = document.fonts && document.fonts.load ? Promise.all([
    document.fonts.load('52px "Patrick Hand"'),
    document.fonts.load('36px "Permanent Marker"'),
  ]).catch(() => {}) : Promise.resolve();
  Promise.race([fontsReady, new Promise((r) => setTimeout(r, 2500))]).then(start3D);
})();
