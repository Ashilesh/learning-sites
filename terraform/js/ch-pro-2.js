/* Part 7b · Pro skills — cost, doctor, decisions, golden-rules, stories, history */
(function () {
  const { stage, eli5, flips, table, quiz, recap, term, comic, flow, sketch, steps, seq, tabs, dodont, lab, stepper, deeper, checklist, bars } = TF;

  TF.add({
    id: "cost", part: "pro", level: 2, minutes: 8,
    title: "Money: keeping the bill small",
    tag: "One line of code can cost two euros a month. Or two thousand.",
    html: () => `
    <div class="split">
      <div>
        <p>In the cloud you order like in a restaurant <b>without prices on the menu</b>. The surprise comes at the end of the month. With Terraform you can do better: the plan shows <i>what</i> you order, <b>before</b> you order it. So we can write the prices next to it.</p>
      </div>
      ${stage("cost", "The piggy bank", "switch things on and off")}
    </div>
    <div class="block"><h3 class="block-title">🎚️ What does the Pie Lodge cost?</h3>${lab("money", "Build your bill", "Rounded example prices, only to get a feeling for it.")}</div>
    <div class="block"><h3 class="block-title">🕵️ The quiet money-eaters</h3>
      ${flips([
        { e: "🚪", t: "NAT gateways", c: "var(--n-orange)", back: "<p>Cost money per hour <b>and</b> per gigabyte. Three per network, four environments: twelve pieces that just sit there.</p>" },
        { e: "⚖️", t: "Empty load balancers", c: "var(--n-yellow)", back: "<p>Around 20 dollars a month each, even with no visitors. Can several apps share one?</p>" },
        { e: "📜", t: "Logs forever", c: "var(--n-blue)", back: "<p>Log groups keep everything for all time if you don't say anything. One line helps: <code>retention_in_days = 30</code>.</p>" },
        { e: "💾", t: "Lonely disks & snapshots", c: "var(--n-pink)", back: "<p>The server is gone, the disk is still paid for. Typical for things made by hand.</p>" },
        { e: "🌃", t: "Dev servers at night", c: "var(--n-purple)", back: "<p>A week has 168 hours, and you work about 50. Switching off saves two thirds.</p>" },
        { e: "✈️", t: "Data on a journey", c: "var(--n-green)", back: "<p>Traffic between zones, between regions and out to the internet costs extra. It's in no plan.</p>" },
      ])}
    </div>
    <div class="block"><h3 class="block-title">🛠️ Four habits</h3>
      ${tabs([
        { label: "💬 Prices in the PR", html: "<p><b>Infracost</b> reads your code and writes the difference into the pull request. HCP Terraform has its own estimate too.</p>" + code({ title: "terminal", lang: "sh", out: `Project: live/dev

+ module.shop.aws_nat_gateway.this[1]        +$35
+ module.shop.aws_nat_gateway.this[2]        +$35
~ module.shop.aws_db_instance.orders        +$120

Monthly cost change: +$190  (from $96 to $286)` })`
          $ infracost diff --path live/dev --compare-to main.json
        ` },
        { label: "🏷️ Labels on everything", html: "<p>Without tags nobody knows who the bill belongs to.</p>" + code({})`
          provider "aws" {
            default_tags {
              tags = {
                Project   = "pie-lodge"
                Env       = var.env
                Owner     = "team-pies"
                ManagedBy = "terraform"
              }
            }
          }
        ` },
        { label: "📏 Small in dev", html: "<p>Dev must have the same <b>shape</b> as production, not the same <b>size</b>.</p>" + code({})`
          locals {
            size = {
              dev  = { machine = "t4g.micro", copies = 1, nat = 1 }
              prod = { machine = "m7g.large", copies = 3, nat = 3 }
            }[var.env]
          }
        ` },
        { label: "🌙 Lights out", html: "<p>Let servers sleep in the evening. Test environments that live for one pull request get thrown away with it.</p>" + code({})`
          resource "aws_autoscaling_schedule" "sleep" {
            count                  = var.env == "prod" ? 0 : 1
            scheduled_action_name  = "good-night"
            autoscaling_group_name = aws_autoscaling_group.shop.name
            recurrence             = "0 19 * * 1-5"       # 19:00 UTC, Monday to Friday
            min_size               = 0
            max_size               = 0
            desired_capacity       = 0
          }
        ` },
      ])}
    </div>
    <div class="block"><h3 class="block-title">🔔 An alarm clock for money</h3>
      <p>The first resource in every new account should be a budget. Really.</p>
      ${code({ title: "budget.tf" })`
        resource "aws_budgets_budget" "monthly" {
          name         = "monthly"
          budget_type  = "COST"
          limit_amount = "50"
          limit_unit   = "USD"
          time_unit    = "MONTHLY"

          notification {
            comparison_operator        = "GREATER_THAN"
            threshold                  = 80               # at 80 %
            threshold_type             = "PERCENTAGE"
            notification_type          = "FORECASTED"
            subscriber_email_addresses = ["benny@pies.example"]
          }
        }
      `}
      <p>Azure has <code>azurerm_consumption_budget_subscription</code>, Google has <code>google_billing_budget</code>.</p>
    </div>
    ${quiz([
      { q: "Best way to notice an expensive change?", opts: ["On the bill", "In the pull request, with a cost estimate"], ok: 1, why: "There it costs nothing to change your mind." },
      { q: "Does a budget switch things off when the money is gone?", opts: ["Yes", "No, it only tells you"], ok: 1, why: "It's an alarm, not a brake." },
    ])}
    ${recap(["See the price before you order: cost estimates in the pull request.", "Tags, small dev sizes, lights out at night, log limits.", "First resource in every account: a budget with an alarm."])}`,
  });

  TF.add({
    id: "doctor", part: "pro", level: 2, minutes: 11,
    title: "The error doctor",
    tag: "Red text isn't an insult. It's a letter that tells you where it hurts.",
    html: () => `
    ${stage("doctor", "The Terraform hospital", "treat a patient")}
    <p>Beginners see a red wall and scroll away. Doctors read it <b>from top to bottom</b>. Every Terraform error has the same four parts:</p>
    ${sketch(860, 330, `
      <rect x="20" y="20" width="560" height="280" rx="16" style="fill:#2a1f3d" class="ink"/>
      <text x="44" y="64" style="fill:#ff8fa3;font:700 17px ui-monospace,monospace">Error: Reference to undeclared resource</text>
      <text x="44" y="112" style="fill:#ffd166;font:16px ui-monospace,monospace">on server.tf line 12, in resource</text>
      <text x="44" y="136" style="fill:#ffd166;font:16px ui-monospace,monospace">"aws_instance" "web":</text>
      <text x="44" y="180" style="fill:#f4f0ff;font:16px ui-monospace,monospace">12: subnet_id = aws_subnet.pubic.id</text>
      <text x="44" y="228" style="fill:#9be7c4;font:16px ui-monospace,monospace">A managed resource "aws_subnet" "pubic"</text>
      <text x="44" y="252" style="fill:#9be7c4;font:16px ui-monospace,monospace">has not been declared in the root module.</text>
      ${[[58, "1 · What?"], [122, "2 · Where?"], [176, "3 · Which line?"], [238, "4 · Why?"]].map(([y, t]) => `<path d="M620 ${y} L592 ${y}" class="thin" marker-end="url(#arrA)"/><text x="630" y="${y + 6}" class="big">${t}</text>`).join("")}
    `, "pubic → public. Nine out of ten errors are a typo. Always read part 4.")}
    <div class="block"><h3 class="block-title">🩺 Your turn, doctor</h3>${lab("clinic", "What's wrong here?", "Read the message and choose the treatment.")}</div>
    <div class="block"><h3 class="block-title">📖 The big book of complaints</h3>
      <p><input class="find-in" type="search" data-search="#errs" placeholder="🔍 search: lock, cycle, 403…" aria-label="Search the errors"></p>
      <div class="gloss wide" id="errs">
      ${[
        ["Error acquiring the state lock", "Somebody else is applying, or a run was killed. Look at <i>Who</i> and <i>Created</i>. <b>Ask that person.</b> Only if it's really dead: <code>terraform force-unlock ID</code>."],
        ["Invalid for_each argument … known only after apply", "The <b>keys</b> must be known at the plan. Use your own names as keys, and put IDs in the <b>values</b>."],
        ["Invalid count argument", "The same story: <code>count</code> depends on something not yet built. Use a variable or the length of your own list."],
        ["Cycle: aws_security_group.a, aws_security_group.b", "Two things wait for each other. Cut the circle: put the rules in their own resources. <code>terraform graph</code> shows it."],
        ["Inconsistent dependency lock file", "The code wants another version than the lock file. <code>terraform init -upgrade</code>, read the difference, commit it."],
        ["Failed to query available provider packages", "No internet, a proxy, or a wrong <code>source</code>. Is it really <code>hashicorp/…</code>? Community providers need their full name."],
        ["Backend configuration changed", "You edited the backend block. Move the state: <code>init -migrate-state</code>. Only connect anew: <code>init -reconfigure</code>."],
        ["No valid credential sources found", "Not logged in, or the login is too old. <code>aws sts get-caller-identity</code>, <code>az account show</code>, <code>gcloud auth list</code>: who am I?"],
        ["403 AccessDenied / AuthorizationFailed", "Logged in, but not allowed. The message names the missing permission. On Azure and Google new rights need a few minutes."],
        ["BucketAlreadyExists / already exists (409)", "The name is taken, or it was made by hand. Is it yours? Then <b>import</b> it. If not, choose another name."],
        ["DependencyViolation / resource in use", "Something still hangs on it, often made outside Terraform. Find it, remove it, try again."],
        ["Saved plan is stale", "The world has changed since the plan. Plan again. That's a <b>good</b> error!"],
        ["Provider produced inconsistent result after apply", "A bug in the provider. Apply again; often it's fine then. Update the provider, look through its GitHub issues."],
        ["Missing required argument / Unsupported argument", "Typo, or an example for another version. Open the docs <b>of your version</b>."],
        ["Invalid reference … quotes", "<code>web</code> without quotes is a name, <code>\"web\"</code> is text. Resource addresses need <code>type.name.attribute</code>."],
        ["Output refers to sensitive values", "Add <code>sensitive = true</code> to the output. Or better: do you need that output at all?"],
        ["Instance cannot be destroyed (prevent_destroy)", "The seat belt works. Why does the plan want to delete it? Look for <code># forces replacement</code>."],
        ["Unsupported Terraform Core version", "The project needs another version. <code>tfenv install</code> or <code>tenv</code> picks the right one."],
        ["Rate exceeded / 429", "Too many questions at once. Lower <code>-parallelism</code>, split the state."],
        ["timeout while waiting for state", "The cloud is slow, or the thing never gets healthy. Look in the console. Maybe raise the limit in a <code>timeouts</code> block."],
      ].map(([t, d]) => `<div><b>${t}</b><p>${d}</p></div>`).join("")}</div>
    </div>
    <div class="block"><h3 class="block-title">🔬 When the message isn't enough</h3>
      ${tabs([
        { label: "📣 Logs", html: code({ lang: "sh", title: "terminal" })`
          $ TF_LOG=DEBUG terraform plan 2> debug.log     # TRACE shows even more
          $ TF_LOG_PROVIDER=TRACE terraform apply        # only the plugs
          $ grep "HTTP Response" debug.log | head
        ` + "<p>⚠️ Logs may contain secrets. Look before you post them in a forum.</p>" },
        { label: "🧮 Console", html: code({ lang: "sh", title: "terminal" })`
          $ terraform console
          > { for k, v in var.shops : k => v.port }
          > type(local.zones)
          > aws_vpc.main.cidr_block
        ` + "<p>The quickest way to find out what an expression really gives.</p>" },
        { label: "✂️ Halve it", html: steps(["Copy the folder, and throw out half of it.", "Error still there? Halve again.", "Error gone? It was in the other half.", "At the end you have ten lines. Usually you see it then by yourself, and if not, it's the perfect question for a forum."]) },
        { label: "🧹 Start clean", html: code({ lang: "sh", title: "terminal" })`
          $ rm -rf .terraform
          $ terraform init
        ` + "<p>Harmless: that folder only holds downloads. <b>Never</b> delete <code>terraform.tfstate</code> or the lock file in the same sweep.</p>" },
      ])}
    </div>
    <div class="block"><h3 class="block-title">🚑 The apply stopped in the middle</h3>
      ${steps(["<b>Breathe.</b> What's done is in the state. Nothing is lost.", "Read the error. Fix it.", "<code>terraform plan</code>: it shows only what is still missing.", "<code>terraform apply</code>. Done.", "Is there a file called <code>errored.tfstate</code>? Then Terra couldn't save her notebook. Give it back: <code>terraform state push errored.tfstate</code>."])}
    </div>
    ${quiz([
      { q: "“Error acquiring the state lock”, created two minutes ago by Olive. You…", opts: ["run <code>force-unlock</code>", "ask Olive, and wait"], ok: 1, why: "Two applies at once are exactly what the lock protects you from." },
      { q: "“Saved plan is stale” means…", opts: ["Terraform is broken", "Something changed since the plan. Plan again"], ok: 1, why: "It saves you from applying an old photo to a new world." },
    ])}
    ${recap(["Read errors from top to bottom: what, where, which line, why.", "Most are typos, logins or versions.", "Half-finished apply? Fix, plan, apply. And keep your hands off <code>force-unlock</code>."])}`,
  });

  TF.add({
    id: "decisions", part: "pro", level: 4, minutes: 13,
    title: "Design decisions",
    tag: "There's rarely one right answer. But there are good questions.",
    html: () => `
    <div class="split">
      <div>
        <p>“Should we use workspaces?” – “It depends.” Annoying answer! So here's what it depends <b>on</b>. Every box has a <span class="hl">safe default ⭐</span> that's right for most teams, and the moment when the other way is better.</p>
      </div>
      ${stage("decisions", "The crossroads", "choose a road")}
    </div>
    <div class="block"><h3 class="block-title">🧭 Ask the owl</h3>${lab("advisor", "Five questions, one plan", "Answer for your own team. Olive draws a set-up that fits.")}</div>
    <div class="block"><h3 class="block-title">⚖️ The twelve classics</h3>
      ${[
        ["🏝️", "Environments: folders or workspaces?", "Folders, one per environment", "Different settings, accounts and people. You see at a glance what prod is", "CLI workspaces for short-lived copies of <b>exactly the same</b> thing, such as one per pull request", "environments"],
        ["✂️", "One big state or many small?", "Many small, cut by speed of change and by team", "Small plans, small accidents, small roles", "One state as long as it's under ~100 resources and one team. Don't cut too early", "structure"],
        ["🧩", "Module or plain resources?", "Plain, until you need it the second or third time", "A module for a single use only hides things", "Right away if it holds company rules, such as “our safe bucket”", "good-modules"],
        ["🛒", "Registry module or own one?", "Registry for networks and clusters, own ones for your rules", "Hundreds of people already found the bugs", "Your own if you use 5 % of 200 inputs", "modules"],
        ["🔢", "<code>count</code> or <code>for_each</code>?", "<code>for_each</code> for lists of things", "Names don't slip when one disappears", "<code>count = var.on ? 1 : 0</code> for on/off (or <code>enabled</code> in OpenTofu)", "loops"],
        ["🔗", "Share values: remote state or lookup?", "Look it up (data source) or a small parameter store", "Readers don't need to see the whole state", "<code>terraform_remote_state</code> in a small team, where everybody may read everything", "structure"],
        ["🏛️", "Monorepo or many repos?", "One repository for the infrastructure", "One place to search, one change across everything", "Separate ones when teams have different rights, or for modules with their own versions", "structure"],
        ["🚢", "Who deploys the app?", "The app's own pipeline", "Apps change ten times a day, networks twice a month", "Terraform, if it's one small service and one team", "beyond"],
        ["🗼", "HCP Terraform or your own pipeline?", "What you already have: bucket + GitHub Actions", "No new tool, no new bill", "A platform, from about five teams, or if an auditor is asking", "hcp"],
        ["🍴", "Terraform or OpenTofu?", "What your company already uses", "The daily work is 95 % the same", "OpenTofu if an open licence or state encryption matters. Terraform for Stacks, HCP and Terraform Policy", "zoo"],
        ["🪆", "Terragrunt?", "Not at the beginning", "Plain folders and modules go a long way", "Dozens of accounts and regions, with a lot of copied backend blocks", "environments"],
        ["📌", "Pin versions exactly?", "Root: <code>~&gt;</code> plus the lock file. Modules: only a lower limit, <code>&gt;=</code>", "Repeatable, but not frozen", "Exact (<code>= 1.17.3</code>) for the CLI version in the pipeline", "providers"],
      ].map(([e, q, a, w, b, ch], i) => `<details class="fold"${i ? "" : " open"}><summary>${e} <b>${q}</b></summary><div><p>⭐ <b>${a}.</b> ${w}.</p><p>🔀 <b>Other way:</b> ${b}.</p><p class="muted">More: {{ch:${ch}}}</p></div></details>`).join("")}
    </div>
    <div class="block"><h3 class="block-title">🚪 Doors that open one way only</h3>
      <div class="grid g2">
        <div class="note green"><h4>🔄 Easy to change later</h4><p>File names, locals, machine sizes, the pipeline tool, folder names.</p><p><b>Decide quickly.</b></p></div>
        <div class="note red"><h4>🔒 Hard to change later</h4><p>IP address ranges, the account structure, regions, names of databases and buckets, encryption of existing disks.</p><p><b>Take a day, and write down why.</b></p></div>
      </div>
      <p><b>Especially IP ranges:</b> if two networks both use <code>10.0.0.0/16</code>, you can never connect them directly. Make a little table with all ranges <i>before</i> you build the second network.</p>
    </div>
    <div class="block"><h3 class="block-title">📝 Write decisions down</h3>
      <p>In a year nobody knows why. A little file per decision (an <b>ADR</b>) is enough:</p>
      ${code({ title: "docs/decisions/003-one-state-per-layer.md", lang: "text" })`
        # 3. One state per layer and environment

        Date: 2026-12-13     Status: accepted

        Why?      The plan took 14 minutes, and a typo in DNS could reach the database.
        Decision  network / data / app, each for dev and prod. Six states.
        Price     Values between layers go through the parameter store. Order matters.
        Not taken One state (too slow) · one per resource (too many)
      `}
    </div>
    ${quiz([
      { q: "You begin alone, with 20 resources. What's a good set-up?", opts: ["Terragrunt, Stacks, 12 modules, 3 repositories", "One folder, remote state, done"], ok: 1, why: "Structure should follow pain, not fashion." },
      { q: "Which decision deserves a whole day?", opts: ["How the files are called", "The IP address ranges"], ok: 1, why: "File names change in a minute. Networks are very hard to move." },
    ])}
    ${recap(["Start simple, and cut when it hurts.", "Know the safe default, and when to leave it.", "One-way doors: think slowly and write it down. All others: just go."])}`,
  });

  TF.add({
    id: "golden-rules", part: "pro", level: 2, minutes: 10,
    title: "The golden rules",
    tag: "All the best practices of this book on one wall.",
    html: () => `
    ${stage("golden-rules", "The wall of trophies", "tap a trophy")}
    <div class="block"><h3 class="block-title">🏆 Ten rules to remember</h3>
      <div class="museum">
      ${[
        ["📖", "Read every plan", "From the bottom up. Look for destroy and replace.", "orange"],
        ["📒", "State is sacred", "Remote, locked, encrypted, with versions. Never by hand.", "yellow"],
        ["🙈", "No secrets in code", "Identities first, then ephemeral, then a secret store.", "pink"],
        ["✂️", "Keep states small", "So that a mistake stays small too.", "blue"],
        ["🐙", "Everything through Git", "Branch, pull request, review, pipeline.", "purple"],
        ["📌", "Pin your versions", "Terraform, providers, modules. Commit the lock file.", "green"],
        ["🔑", "Loop with names", "<code>for_each</code> with good keys, not <code>count</code> with numbers.", "teal"],
        ["🧷", "Two belts on data", "<code>prevent_destroy</code> and the cloud's own protection.", "red"],
        ["🐒", "No clicking", "The console is for looking. Or write it in the code afterwards.", "orange"],
        ["🍰", "Boring is beautiful", "Clear beats clever. Somebody has to read it at 3 am.", "yellow"],
      ].map(([e, t, d, c], i) => `<div style="--c:var(--n-${c})"><span class="yr">${i + 1}</span><h4>${e} ${t}</h4><p>${d}</p></div>`).join("")}
      </div>
    </div>
    <div class="block"><h3 class="block-title">✍️ Nice handwriting</h3>
      ${tabs([
        { label: "😵 Before", html: code({ title: "main.tf" })`
          resource "aws_s3_bucket" "s3-bucket-Photos" {
          bucket="photos-prod"
             tags={Name="photos"}
            force_destroy=true
          }
          resource "aws_instance" "aws_instance_1" {
            count = 3
            ami = "ami-0abc123"
            instance_type = "t3.large"
            subnet_id = "subnet-9f8e7d"
          }
        ` },
        { label: "😌 After", html: code({ title: "storage.tf / app.tf" })`
          resource "aws_s3_bucket" "photos" {
            bucket = "\${local.name}-photos"

            tags = {
              Name = "photos"
            }

            lifecycle {
              prevent_destroy = true
            }
          }

          resource "aws_instance" "web" {
            for_each = var.web_servers            # { anna = {…}, ben = {…} }

            ami           = data.aws_ssm_parameter.al2023.insecure_value
            instance_type = each.value.size
            subnet_id     = module.network.private_subnet_ids[each.value.zone]

            tags = {
              Name = "web-\${each.key}"
            }
          }
        ` },
      ])}
      ${table(["Where", "Do it like this"], [
        ["Names in code", "<code>snake_case</code>, singular, without the type: <code>aws_s3_bucket.photos</code>, not <code>…photos_bucket</code>"],
        ["The only one of its kind", "<code>this</code> or <code>main</code>"],
        ["Names in the cloud", "with dashes: <code>pie-prod-photos</code> (project-env-thing)"],
        ["Variables", "with type and description, and the unit in the name: <code>disk_size_gb</code>"],
        ["Yes/no variables", "positive: <code>enable_backup</code>, not <code>disable_backup</code>"],
        ["Order in a block", "<code>count</code>/<code>for_each</code> first · arguments · blocks · <code>tags</code> · <code>lifecycle</code> · <code>depends_on</code> last"],
        ["Files", "<code>terraform.tf</code>, <code>providers.tf</code>, <code>variables.tf</code>, <code>outputs.tf</code>, then by topic"],
        ["Comments", "say <b>why</b>, not what. With <code>#</code>"],
        ["Always", "<code>terraform fmt</code>. Never argue about spaces again"],
      ])}
    </div>
    <div class="block"><h3 class="block-title">✅ Is your project ready for the big stage?</h3>
      <p>Tick off what you already have. The book remembers it.</p>
      <div class="grid g2">
        <div class="card"><h4>🌱 Day one</h4>${checklist("g1", ["Code in Git, with a <code>.gitignore</code>", "Remote state with locking and versioning", "Versions pinned, lock file committed", "<code>fmt</code> and <code>validate</code> before every commit", "Default tags on everything", "Budget alarm"])}</div>
        <div class="card"><h4>🌿 As a team</h4>${checklist("g2", ["Plan in every pull request, two pairs of eyes", "Apply only by the pipeline, with OIDC", "Dev and prod in separate accounts", "Scanner and TFLint in the pipeline", "No secrets in variables files", "README in every module"])}</div>
        <div class="card"><h4>🌳 Grown up</h4>${checklist("g3", ["States cut by layer and team", "Modules versioned and tested", "Policies as code", "Nightly drift check", "Cost in the pull request", "Bot updates the versions"])}</div>
        <div class="card"><h4>🚒 For bad days</h4>${checklist("g4", ["Restoring the state: tried it once", "Restoring the database: tried it once", "Break-glass account with an alarm", "Everybody knows who may call <code>force-unlock</code>", "Data has deletion protection", "The whole thing could be rebuilt in another region"])}</div>
      </div>
    </div>
    <div class="block"><h3 class="block-title">🦨 Smells</h3>
      <p>Not errors. But if you smell one of these, have a look:</p>
      <div class="chips-static badges">${["-target in every command", "a module with 80 inputs", "IDs typed in by hand", "depends_on everywhere", "ignore_changes = all", "a plan that's never empty", "commented-out blocks", "modules inside modules inside modules", "“never touch this file!”", "one file with 3,000 lines"].map((x, i) => `<span class="badge" style="background:var(--n-${["yellow", "pink", "blue", "green", "orange", "purple"][i % 6]})">${x}</span>`).join("")}</div>
    </div>
    ${quiz([
      { q: "What's a good name for the photo bucket in code?", opts: ["<code>aws_s3_bucket.s3_photos_bucket_prod</code>", "<code>aws_s3_bucket.photos</code>"], ok: 1, why: "The type is already in the address. The environment is in the folder." },
      { q: "Your plan always shows one change, even right after an apply. Normal?", opts: ["Yes, ignore it", "No, find the cause"], ok: 1, why: "If plans are never empty, people stop reading them. That's when the dangerous one slips through." },
    ])}
    ${recap(["Read the plan, guard the state, hide nothing in code.", "Clear names, small states, boring code.", "Grow step by step: day one, team, grown-up."])}`,
  });

  TF.add({
    id: "stories", part: "pro", level: 2, minutes: 9,
    title: "Campfire stories",
    tag: "Seven typical disasters. Read them now, so you don't have to live them.",
    html: () => `
    ${stage("stories", "Rescue at the river", "what happened next?")}
    <div class="note"><h4>🔥 Sit down by the fire</h4><p>These tales are made up from things that happen again and again, in many companies. The names are invented. The mistakes are not.</p></div>
    ${[
      ["🗑️", "The Friday rename", "red", "Benny tidies up and renames <code>aws_db_instance.db</code> to <code>.orders</code>. The plan says <i>1 to add, 1 to destroy</i>. “Fine, one each, that evens out.” It's Friday, half past five. <code>yes</code>.", "The database with all orders is gone. The new one is wonderfully empty. The last backup is eleven days old.", ["<code>moved</code> block for renames", "<code>prevent_destroy</code> + <code>deletion_protection</code>", "The word <i>destroy</i> means: stop"], "state-surgery"],
      ["👯", "Two laptops", "orange", "Two people share a project. The state is in Git: “it's only a file.” Both apply on the same morning. Then both push.", "A merge conflict in the notebook. Somebody picks “mine”. Six servers are now in nobody's notebook, run on for months, and cost money.", ["Remote backend with locking", "State never belongs in Git", "Adopt lost things with <code>import</code>"], "backends"],
      ["🔑", "The key on the internet", "pink", "For a quick test somebody writes the cloud key into <code>provider \"aws\"</code>. The repository is public. Only for a moment.", "Four minutes later a bot finds it. Overnight, two hundred big machines dig for coins in a region nobody ever looks at.", ["Never keys in code: SSO, OIDC, roles", "Secret scanning blocks the push", "Budget alarm, and lock unused regions"], "secrets"],
      ["🪜", "The sliding list", "yellow", "Five servers with <code>count</code> over a list. The second one isn't needed any more, so it's deleted from the list.", "All the others move up by one. Terraform wants to rebuild three healthy servers. Luckily somebody reads the plan out loud.", ["<code>for_each</code> with names as keys", "Read plans aloud: works wonders"], "loops"],
      ["🌀", "The helpful hand", "blue", "At night the shop is down. Clicky opens a port in the console, everything runs again, and goes to bed as a hero. Tells nobody.", "Next day a harmless pipeline run closes the port again. Nobody understands why the shop breaks “all by itself”.", ["After the emergency: put it in the code", "Nightly drift check", "Alarm on changes by hand"], "drift"],
      ["🎒", "Everything in one bag", "purple", "Network, databases, DNS, test server: one state, 2,300 resources. A trainee is asked to change a tag on the test server.", "A provider update in the same plan replaces the network gateways. Forty minutes of darkness. It was in line 1,874 of the plan.", ["Split the state by layers", "Updates in their own pull request", "Policy: nobody deletes a gateway without an extra yes"], "structure"],
      ["🧨", "The wrong window", "red", "Two terminals are open, one dev, one prod. In one of them Benny types <code>terraform destroy</code>, and is sure it's dev.", "It isn't. He notices at “Destroying… 14 of 60”. Ctrl-C. Then it gets very quiet in the room.", ["Nobody has write access to prod on a laptop", "Separate accounts, red prompt for prod", "<code>deletion_protection</code> on everything that matters"], "environments"],
    ].map(([e, t, c, a, b, r, ch]) => `<div class="block"><h3 class="block-title">${e} ${t}</h3><div class="grid g2"><div class="note ${c === "yellow" ? "" : c}"><h4>🎬 What happened</h4><p>${a}</p></div><div class="note red"><h4>💥 And then</h4><p>${b}</p></div></div><div class="note green"><h4>🛟 What would have helped</h4><ul>${r.map((x) => `<li>${x}</li>`).join("")}</ul><p class="muted">More: {{ch:${ch}}}</p></div></div>`).join("")}
    <div class="block"><h3 class="block-title">🧑‍🚒 And if it happens to you?</h3>
      ${steps(["<b>Say it out loud.</b> Straight away. Hiding makes everything worse.", "<b>Stop.</b> Pause the pipelines, so that nobody applies on top of it.", "<b>Look.</b> What's in the state, what's in the cloud, what's in the last good commit?", "<b>Repair</b> in small steps, with a plan before each, and two people.", "<b>Learn.</b> Ask “why was that possible?”, never “who was it?”. Then build a guard rail."])}
    </div>
    ${quiz([
      { q: "Which sentence should make everybody stop and look?", opts: ["<code>3 to add, 0 to change, 0 to destroy</code>", "<code>1 to add, 0 to change, 1 to destroy</code>"], ok: 1, why: "That could be a harmless replacement, or your database. Look <b>which</b> one." },
    ])}
    ${recap(["Almost every disaster was visible in the plan.", "Guard rails beat good intentions.", "When it happens: say it, stop, look, repair, learn."])}`,
  });

  TF.add({
    id: "history", part: "pro", level: 1, minutes: 9,
    title: "Versions, upgrades & the exam",
    tag: "How Terraform grew up, how to stay up to date, and how to get the certificate.",
    html: () => `
    ${stage("history", "The road of versions", "drive along")}
    <div class="block"><h3 class="block-title">🕰️ The road so far</h3>
      <div class="timeline">
      ${[
        ["2014", "🐣 Hello, world", "HashiCorp publishes Terraform 0.1. It only speaks to a few clouds."],
        ["2019 · 0.12", "🗣️ HCL 2", "Real expressions, loops, types. The language gets grown-up. Old tutorials with <code>\"\${var.x}\"</code> everywhere come from before that."],
        ["2020 · 0.13 / 0.14", "🔌 Plugs for everyone, and the lock file", "Community providers come straight from the Registry. <code>for_each</code> for modules."],
        ["2021 · 1.0", "🎂 A promise", "Code for 1.0 will work in all 1.x versions. 1.1 brings <code>moved</code>."],
        ["2023 · 1.5", "🏠 <code>import</code> blocks and <code>check</code>", "Adopt existing things with code."],
        ["August 2023", "📜 A new licence", "From open source (MPL) to <b>BUSL</b>. For normal use nothing changes, but competitors may not sell it as a service. The community starts <b>OpenTofu</b>."],
        ["2023–24 · 1.6 / 1.7", "🧪 <code>terraform test</code>, mocks, <code>removed</code>", "Testing is built in."],
        ["2024–25 · 1.10 / 1.11", "🫥 Ephemeral & write-only", "Secrets no longer have to be in the state. S3 locks without DynamoDB."],
        ["February 2025", "🏢 IBM buys HashiCorp", "Terraform keeps its name and its team."],
        ["Nov 2025 · 1.14", "🔔 Actions and <code>terraform query</code>", "Ring bells, find forgotten resources."],
        ["Apr 2026 · 1.15", "🧊 <code>const</code> variables", "Variables in module sources and versions, at last."],
        ["Aug 2026 · 1.16", "🪶 <code>destroy = false</code> in lifecycle", "Let go without deleting. Import blocks inside modules."],
        ["Oct 2026 · 1.17", "🚦 Terraform Policy", "Rules in HCL, built in. This book was written with 1.17.3."],
      ].map(([y, t, d]) => `<div><b>${y} · ${t}</b><p>${d}</p></div>`).join("")}
      </div>
    </div>
    <div class="block"><h3 class="block-title">🆙 Upgrading without tears</h3>
      ${steps([
        "<b>Often and in small steps.</b> Ten little updates are easier than one giant leap.",
        "<b>One thing at a time.</b> First Terraform, then providers, then modules. Each in its own pull request.",
        "<b>First an empty plan.</b> Begin with “No changes”. Otherwise you can't tell what came from the update.",
        "<b>Read the upgrade guide</b> for every major version (5 → 6). The Registry has one for each big provider.",
        "<b><code>terraform init -upgrade</code></b>, plan in dev, then staging, then prod.",
        "<b>No way back:</b> a state written by a newer version can't always be read by an older one. So keep state versions.",
      ])}
      ${code({ title: "what changes when?", lang: "text" })`
        ~> 6.0     6.1 ✅   6.75 ✅   7.0 ❌     new features yes, broken things no
        ~> 6.75.0  6.75.1 ✅   6.76 ❌           only bug fixes
        >= 6.0     7.0 ✅  😬                    fine in modules, risky in the root
      `}
      <p><b>Renovate</b> and <b>Dependabot</b> open these pull requests by themselves. You only read the plan.</p>
    </div>
    <div class="block"><h3 class="block-title">🎓 The certificates</h3>
      ${table(["Exam", "For whom", "How"], [
        ["🥉 <b>Terraform Associate (004)</b>", "You've understood the basics: everything up to Part 4 of this book", "Multiple choice, online"],
        ["🥈 <b>Infrastructure Engineer Professional</b>", "You run real projects with Terraform", "Multiple choice, harder"],
        ["🥇 <b>Authoring and Operations Advanced</b>", "You build modules and repair broken things", "Real tasks on a real machine"],
      ])}
      <div class="block"><h3>What the Associate exam asks, and where it is in this book</h3>
      ${table(["Topic", "Read"], [
        ["1 · Infrastructure as code", "{{ch:what-is}}, {{ch:why-iac}}"],
        ["2 · Terraform basics: providers, state", "{{ch:how-it-works}}, {{ch:providers}}, {{ch:state}}"],
        ["3 · The daily loop", "{{ch:init}}, {{ch:plan}}, {{ch:apply}}"],
        ["4 · Writing configuration", "{{ch:resources}} to {{ch:lifecycle}}, {{ch:testing}}, {{ch:secrets}}"],
        ["5 · Modules", "{{ch:modules}}, {{ch:good-modules}}"],
        ["6 · State and backends", "{{ch:backends}}, {{ch:drift}}, {{ch:state-surgery}}"],
        ["7 · Maintaining things", "{{ch:import}}, {{ch:doctor}}"],
        ["8 · HCP Terraform", "{{ch:hcp}}, {{ch:policy}}"],
      ])}
      </div>
      <p>Exams change. Look at the official list before you register. And the best preparation isn't reading: <b>build something, break it, repair it.</b></p>
    </div>
    ${quiz([
      { q: "You see <code>\"\${var.name}\"</code>, alone in quotes. What does it tell you?", opts: ["A special trick", "Old style from before 0.12. Today just <code>var.name</code>"], ok: 1, why: "It still works, but nobody needs it any more." },
      { q: "Terraform 1.17, AWS provider 6 and three modules all need an update. How?", opts: ["All at once, then it's done", "One after the other, each with its own plan"], ok: 1, why: "If something breaks, you know at once what it was." },
    ])}
    ${recap(["1.x stays compatible: that's a promise.", "Update often, in small steps, starting from an empty plan.", "Associate, Professional, Advanced: the path is there if you like certificates."])}`,
  });
})();
