/* Part 3 · Plan, apply & state — init, plan, apply, playground, state, backends, drift, import, state-surgery */
(function () {
  const { stage, eli5, flips, table, quiz, recap, term, comic, flow, sketch, steps, seq, tabs, dodont, lab, stepper } = TF;

  TF.add({
    id: "init", part: "state", level: 1, minutes: 7,
    title: "terraform init",
    tag: "Unpack the tools before you start. Boring, safe to repeat, and full of useful files.",
    html: () => `
    <div class="split">
      <div>
        <p><code>terraform init</code> gets a folder ready for work. It changes <b>nothing</b> in the cloud, and you can run it as often as you like. It does three things:</p>
        <ul><li>🗄️ connects to the <b>backend</b>, the place where the state lives</li><li>🔌 downloads the <b>providers</b></li><li>📦 downloads the <b>modules</b></li></ul>
      </div>
      ${stage("init", "Unpacking the toolbox", "press init")}
    </div>
    <div class="block"><h3 class="block-title">🔒 The lock file: everybody gets the same</h3>
      <p>Your code says “any 6.x is fine”. On the first init, Terraform picks the newest, say 6.75.0, and writes that down in <code>.terraform.lock.hcl</code>, together with fingerprints of the files. From now on, everyone gets <b>exactly</b> 6.75.0, and a changed file would be noticed.</p>
      ${code({ title: ".terraform.lock.hcl" })`
        provider "registry.terraform.io/hashicorp/aws" {
          version     = "6.75.0"          # what we really use
          constraints = "~> 6.0"          # what the code allows
          hashes = [
            "h1:3l0c4Yq…",                # fingerprints: is this really the same file?
            "zh:0b9c8f1…",
          ]
        }
      `}
      ${table(["You want to…", "Command"], [
        ["start in a fresh copy of the project", "<code>terraform init</code>"],
        ["move to newer plugins or modules <b>within</b> your rules", "<code>terraform init -upgrade</code>"],
        ["add fingerprints for your colleagues' computers (Mac <b>and</b> Linux)", "<code>terraform providers lock -platform=linux_amd64 -platform=darwin_arm64</code>"],
        ["be strict in a pipeline: fail if the lock file would change", "<code>terraform init -lockfile=readonly</code>"],
        ["only check the code, without the state", "<code>terraform init -backend=false</code>"],
      ])}
    </div>
    <div class="block"><h3 class="block-title">🔁 When do I have to run it again?</h3>
      <div class="grid g2">
        <div class="note green"><h4>Yes, run it</h4><ul><li>fresh clone from Git</li><li>a new provider, or a new version rule</li><li>a new <code>module</code> block, or another <code>source</code></li><li>the backend changed</li></ul></div>
        <div class="note"><h4>No need</h4><ul><li>you changed resources, variables or outputs</li><li>you're just running plan or apply again</li></ul><p>Forgot it? Terraform tells you, politely.</p></div>
      </div>
    </div>
    <div class="block"><h3 class="block-title">🚚 Moving the notebook</h3>
      <p>You changed the backend, for example from your laptop to a bucket. <code>init</code> notices and asks what to do:</p>
      ${code({ title: "terminal", lang: "sh" })`
        $ terraform init -migrate-state     # take the old state along (usually what you want)
        $ terraform init -reconfigure       # ignore the old one, just use the new place
      `}
      <p>More about backends in {{ch:backends}}.</p>
    </div>
    <div class="note blue"><h4>💡 Save your disk and your time</h4><p>Every project downloads its own 600 MB of AWS plugin. Share them: put <code>plugin_cache_dir = "$HOME/.terraform.d/plugin-cache"</code> in the file <code>~/.terraformrc</code>.</p></div>
    ${quiz([
      { q: "Does <code>terraform init</code> create anything in the cloud?", opts: ["Yes, the first server", "No"], ok: 1, why: "It only prepares your folder." },
      { q: "Should <code>.terraform.lock.hcl</code> be in Git?", opts: ["Yes", "No"], ok: 0, why: "That's the whole point: the same plugin for everybody, checked by fingerprint." },
    ])}
    ${recap(["init = backend + providers + modules. Safe to repeat.", "The lock file pins exact versions. Commit it.", "<code>-upgrade</code> for newer versions, <code>-migrate-state</code> when the state moves."])}`,
  });

  TF.add({
    id: "plan", part: "state", level: 1, minutes: 11,
    title: "Reading a plan",
    tag: "The most valuable skill in this book: thirty seconds of reading that save thirty hours of crying.",
    html: () => `
    <div class="split">
      <div>
        <p><code>terraform plan</code> is a look into the future. It prints what <b>would</b> happen, and does nothing. Ghost buildings on your island: you can walk around them before they're real.</p>
        <p>Most Terraform accidents weren't bugs. <span class="hl">The plan said it. Nobody read it.</span> So let's learn to read.</p>
      </div>
      ${stage("plan", "Ghost buildings", "plan, look, then apply")}
    </div>
    <div class="block"><h3 class="block-title">🔣 The five symbols</h3>
      ${table(["Symbol", "Means", "Traffic light"], [
        ["<code>+</code>", "create", "🟢 a new thing"],
        ["<code>~</code>", "update in place", "🟡 changed while it lives"],
        ["<code>-</code>", "destroy", "🔴 gone"],
        ["<code>-/+</code> or <code>+/-</code>", "replace: destroy then create, or create then destroy", "🔴 gone, and a new one comes"],
        ["<code><=</code>", "read a data source during apply", "⚪ only looking"],
      ])}
    </div>
    <div class="block"><h3 class="block-title">🕵️ A plan with a trap</h3>
      <p>“I only changed two small things!” says Benny. Find the bad news.</p>
      ${stepper({ title: "Read it like a detective", lang: "plan", code: `
  # aws_instance.web will be updated in-place
  ~ resource "aws_instance" "web" {
        id            = "i-0f3a91c2"
      ~ instance_type = "t3.micro" -> "t3.small"
        # (30 unchanged attributes hidden)
    }

  # aws_db_instance.orders must be replaced
-/+ resource "aws_db_instance" "orders" {
      ~ endpoint  = "orders.c9x.eu-west-1…" -> (known after apply)
      ~ id        = "db-77ACD2" -> (known after apply)
      ~ username  = "admin" -> "pieadmin" # forces replacement
        # (52 unchanged attributes hidden)
    }

Plan: 1 to add, 1 to change, 1 to destroy.`, steps: [
        { line: 16, note: "<b>1. Start at the bottom.</b> The last line is the summary. “1 to destroy”. Did you want to destroy something? No? Then keep reading, slowly." },
        { lines: [8, 9], note: "<b>2. Look for the red ones.</b> <code>-/+</code> and “must be replaced”: the orders <b>database</b>." },
        { line: 12, note: "<b>3. Find the reason.</b> The words <code># forces replacement</code> always stand next to the guilty line. He renamed the database user. AWS can't rename it, so the whole database would go." },
        { line: 11, note: "<b>4. Think about what hangs on it.</b> A new id and a new address, and an <b>empty</b> database." },
        { lines: [2, 4], note: "<b>5. The harmless part.</b> The server changes its size in place. (It restarts for a minute. Plans don't mention that, so know your resources.)" },
        { note: "<b>Verdict: don't apply!</b> Undo the username change, and create a second user inside the database instead.", line: 12 },
      ] })}
    </div>
    <div class="block"><h3 class="block-title">🧪 Your turn</h3>${lab("plan-quiz", "Apply or stop?", "Six plans. You're the reviewer.")}</div>
    <div class="block"><h3 class="block-title">🌫️ (known after apply)</h3>
      <p>Some answers only exist once the thing is built: its id, its IP address. The plan says <code>(known after apply)</code>. That's normal. It gets annoying when one unknown value makes many others unknown, because then you can't judge them.</p>
    </div>
    <div class="block"><h3 class="block-title">💾 Save the plan, apply exactly that</h3>
      ${code({ title: "terminal", lang: "sh" })`
        $ terraform plan -out=tfplan        # save it
        $ terraform show tfplan             # read it again, calmly
        $ terraform apply tfplan            # do exactly this, without asking
      `}
      <p>If the state has changed in the meantime, Terraform refuses: “Saved plan is stale”. This is how pipelines work ({{ch:cicd}}). Careful: a plan file can contain <b>secrets</b>. Don't publish it.</p>
    </div>
    <div class="block"><h3 class="block-title">🎚️ Useful switches</h3>
      ${table(["Switch", "What for"], [
        ["<code>-var-file=prod.tfvars</code>", "the values for one environment"],
        ["<code>-replace=aws_instance.web</code>", "“build this one again”, even though nothing changed"],
        ["<code>-refresh-only</code>", "only show what somebody changed by hand ({{ch:drift}})"],
        ["<code>-destroy</code>", "what would a destroy remove?"],
        ["<code>-detailed-exitcode</code>", "for scripts: 0 = nothing to do, 1 = error, 2 = there are changes"],
        ["<code>-target=…</code>", "only this one, and what it needs. For <b>emergencies</b>: the rest is left behind"],
        ["<code>-minimal-refresh</code>", "only check the real state of things that are going to change (since 1.17). Faster in big projects"],
      ])}
    </div>
    ${quiz([
      { q: "What should you read first?", opts: ["The top", "The summary line at the bottom"], ok: 1, why: "Add, change, destroy: three numbers, and you know how nervous to be." },
      { q: "You see “1 to add, 1 to destroy” but you only edited a name. That's probably…", opts: ["a replacement", "a bug in Terraform"], ok: 0, why: "Replace counts as one add plus one destroy. Find <code># forces replacement</code>." },
    ])}
    ${recap(["Plan changes nothing. Read the summary, then the red parts, then the reason.", "<code># forces replacement</code> marks the guilty line.", "Save with <code>-out</code> to apply exactly what you reviewed."])}`,
  });

  TF.add({
    id: "apply", part: "state", level: 1, minutes: 8,
    title: "Apply & destroy",
    tag: "The moment the ghosts become real. And what to do when it stops halfway.",
    html: () => `
    <div class="split">
      <div>
        <p><code>terraform apply</code> makes a fresh plan, shows it, and waits for the word <code>yes</code>. Then it walks through the graph and builds, up to ten things at a time.</p>
        <p>After <b>each</b> finished thing it writes into the state. So even if the power goes out, Terraform knows what's done.</p>
      </div>
      ${stage("apply", "The building site", "apply, and then a hiccup")}
    </div>
    <div class="block"><h3 class="block-title">💥 “It stopped in the middle!”</h3>
      <p>Seven of ten things are built, and number eight fails: no permission, name already taken, not enough quota. Terraform does <b>not</b> roll back. It keeps what worked, and marks what's half-done as <b>tainted</b>.</p>
      ${flow([{ e: "😬", t: "Error in the middle", s: "7 of 10 done", c: "var(--n-red)" }, { e: "👀", t: "Read the error", s: "it names the file and line", c: "var(--n-yellow)" }, { e: "🔧", t: "Fix the cause", s: "code, rights or quota", c: "var(--n-blue)" }, { e: "▶️", t: "apply again", s: "only 3 left to do", c: "var(--n-green)" }], "Don't panic, don't clean up by hand. Fix it and run it again: that's what “desired state” is good for.")}
    </div>
    <div class="block"><h3 class="block-title">🔨 “This one is broken. Make a new one.”</h3>
      ${code({ title: "terminal", lang: "sh" })`
        $ terraform apply -replace='aws_instance.web["b"]'
        # older books say "terraform taint": -replace is the modern way, and it shows a plan first
      `}
    </div>
    <div class="block"><h3 class="block-title">🧹 Destroy</h3>
      <p><code>terraform destroy</code> removes everything <b>in this state</b>, in reverse order. It doesn't touch things it doesn't know. Perfect for practice, test systems and Friday evenings.</p>
      ${table(["I want to remove…", "Do this"], [
        ["everything in this project", "<code>terraform destroy</code>"],
        ["one thing", "delete its block, plan, apply. That's the normal way"],
        ["one thing from Terraform, but keep it running", "a <code>removed</code> block ({{ch:state-surgery}})"],
        ["nothing, ever, by accident", "<code>prevent_destroy</code> and deletion protection ({{ch:lifecycle}})"],
      ])}
    </div>
    <div class="block"><h3 class="block-title">🚨 Three commands to treat with respect</h3>
      <div class="grid g3">
        <div class="note red"><h4><code>-auto-approve</code></h4><p>Skips the “yes?”. Right in a pipeline, <b>after</b> a person read the plan. Wrong on your laptop against production.</p></div>
        <div class="note orange"><h4><code>-target</code></h4><p>Does only a part. Useful when something is on fire. As a habit, it hides problems. Always run a full plan afterwards.</p></div>
        <div class="note"><h4>Ctrl + C</h4><p>Once: “finish what you're doing, then stop”. That's fine. <b>Twice</b>: stop now. That can leave things built but not written down.</p></div>
      </div>
    </div>
    ${quiz([
      { q: "Apply fails after 7 of 10 resources. The 7 are…", opts: ["removed again automatically", "kept, and written in the state"], ok: 1, why: "No rollback. Fix and apply again: only the missing ones are built." },
      { q: "What's the normal way to delete one bucket?", opts: ["Delete it in the console", "Remove its block from the code and apply", "Delete the state file"], ok: 1, why: "The code is the truth. Change the truth, then apply." },
    ])}
    ${recap(["Apply = plan + yes + build, writing down every finished step.", "Errors don't roll back. Fix the cause, apply again.", "<code>-replace</code> rebuilds one thing. Be careful with <code>-auto-approve</code>, <code>-target</code> and double Ctrl+C."])}`,
  });

  TF.add({
    id: "playground", part: "state", level: 1, minutes: 20,
    title: "The Terraform playground",
    tag: "Write real Terraform, right here. A pretend cloud, real plans, no bill.",
    html: () => `
    ${stage("playground", "Mission control", "↔ drag · press a button")}
    <p>This page has a small Terraform <b>inside</b>. It reads your code, makes a plan, applies it to a pretend cloud, and keeps a state. Break things. Be the monkey. Nobody will be angry.</p>
    ${lab("tf", "The big playground", "Pick an example, press Plan, then Apply. The three boxes below show what Terraform compares.")}
    <div class="block"><h3 class="block-title">🎯 Ten missions</h3>
      ${TF.checklist("missions", [
        "Apply the first example. Look at the three boxes: code, state, cloud.",
        "Press <b>Plan</b> again without changing anything. Read the words “No changes”.",
        "Change <code>instance_type</code> and plan. In place, or a replacement?",
        "Change the <code>ami</code> and plan. Find <code># forces replacement</code>.",
        "Press 🐒 on a card in the cloud, then plan. Terraform wants to repair it.",
        "Press 🗑️ on a card in the cloud, then plan. What does it do?",
        "Make a typo in a resource name in a reference, and read the error message. Did it guess what you meant?",
        "Use <code>for_each</code> to make four buckets. Remove one.",
        "Rename a resource and plan: destroy and create! Now add a <code>moved</code> block and plan again.",
        "Write two resources that need each other. Meet “Error: Cycle”.",
      ])}
    </div>
    <div class="note blue"><h4>🧸 What this toy can't do</h4><p>It knows blocks, expressions, about seventy functions, <code>count</code>, <code>for_each</code>, <code>dynamic</code>, <code>lifecycle</code>, <code>moved</code>, <code>removed</code>, <code>import</code>, variables and outputs. It doesn't know modules, real providers or every argument check. The real thing is stricter, and needs <code>init</code> first.</p></div>
    ${recap(["Plan compares three things: your code, the state, and the cloud.", "Changing the code changes the wish. The monkey changes reality.", "Come back here whenever a later chapter makes you curious."])}`,
  });

  TF.add({
    id: "state", part: "state", level: 2, minutes: 11,
    title: "State: the notebook",
    tag: "How Terraform remembers that “web” in your file is i-0f3a91c2 in the real world.",
    html: () => `
    <div class="split">
      <div>
        <p>Your code says <code>aws_instance.web</code>. Amazon says <code>i-0f3a91c2</code>. Somebody has to remember that these two are the <b>same thing</b>. That's the job of the <b>state</b>: a JSON file called <code>terraform.tfstate</code>.</p>
        <p>Without it, Terraform would look at a cloud with 300 servers and have <span class="hl">no idea which one is yours</span>.</p>
      </div>
      ${stage("state", "Code, notebook, reality", "press a button")}
    </div>
    ${eli5(`<p>A cloakroom! You hand in your coat (the real thing) and get a ticket with a <b>number</b>. The ticket isn't the coat. But lose the ticket, and good luck finding yours among 300 black coats. The state is Terraform's box of tickets.</p>`, "🎟️")}
    <div class="block"><h3 class="block-title">🔺 Three places, three questions</h3>
      ${flow([{ e: "📝", t: "Configuration", s: "What do I want?", c: "var(--n-purple)" }, { e: "📒", t: "State", s: "What did I build, and what's its id?", c: "var(--n-yellow)" }, { e: "☁️", t: "Real world", s: "What is really there?", c: "var(--n-green)" }])}
      ${lab("three-way", "What will the plan say?", "Switch the thing on and off in each of the three places.")}
    </div>
    <div class="block"><h3 class="block-title">🔬 What's inside</h3>
      ${code({ title: "terraform.tfstate (shortened)", lang: "json" })`
        {
          "version": 4,
          "terraform_version": "1.17.3",
          "serial": 12,
          "lineage": "8f1c2b7e-…",
          "outputs": { "shop_url": { "value": "https://…", "type": "string" } },
          "resources": [
            {
              "mode": "managed",
              "type": "aws_instance",
              "name": "web",
              "instances": [
                { "attributes": { "id": "i-0f3a91c2", "instance_type": "t3.micro", "public_ip": "3.22.14.9" } }
              ]
            }
          ]
        }
      `}
      ${term([
        ["serial", "Goes up with every change. Protects against writing an old copy over a new one.", "var(--n-yellow)"],
        ["lineage", "A birth certificate. States with a different lineage are never mixed up.", "var(--n-pink)"],
        ["attributes", "<b>Everything</b> about the thing, including passwords, in plain text!", "var(--n-red)"],
        ["dependencies", "Remembers the order, so it can still delete things properly after you removed the code.", "var(--n-blue)"],
      ])}
    </div>
    <div class="block"><h3 class="block-title">👀 Looking inside, safely</h3>
      ${code({ title: "terminal", lang: "sh" })`
        $ terraform state list                    # all addresses
        $ terraform state list 'module.db'        # just one corner
        $ terraform state show aws_instance.web   # everything about one
        $ terraform show -json | jq .             # all of it, for programs
        $ terraform state pull > backup.tfstate   # a copy, before you do something brave
      `}
    </div>
    <div class="block"><h3 class="block-title">🚫 The golden rules of state</h3>
      ${dodont(["Keep it in a <b>remote</b>, encrypted, versioned place ({{ch:backends}})", "Treat it like a password file: few people may read it", "Use commands or <code>moved</code> blocks to change it ({{ch:state-surgery}})"], ["Edit the JSON by hand", "Commit it to Git: secrets leak, and two people overwrite each other", "Delete it “to start fresh”: the servers stay, and Terraform forgets them"])}
    </div>
    ${quiz([
      { q: "Somebody deletes the state file, but not the servers. You run plan. What does it say?", opts: ["No changes", "Create everything again", "Destroy everything"], ok: 1, why: "It remembers nothing, so it thinks nothing exists. Apply would build a <b>second</b> set, or fail because the names are taken." },
      { q: "A database password is set in the code and marked <code>sensitive</code>. Is it in the state?", opts: ["Yes, readable", "No", "Yes, but encrypted"], ok: 0, why: "Sensitive only hides it on the screen. {{ch:secrets}} shows the real cure." },
    ])}
    ${recap(["State links the names in your code to real ids.", "Plan = compare code, state and reality.", "It may contain secrets. Store it remotely, encrypted, versioned, and never edit it by hand."])}`,
  });

  TF.add({
    id: "backends", part: "state", level: 2, minutes: 12,
    title: "Remote state & locking",
    tag: "One notebook for the whole team, in a safe, with one key on the hook.",
    html: () => `
    <div class="split">
      <div>
        <p>On your laptop, the state is a file. Fine for one person. But then Olive joins. She has no notebook, so her Terraform thinks <b>nothing exists</b>. Mailing the file around? Disaster.</p>
        <p>A <b>backend</b> keeps the state in one shared place: a bucket in the cloud, or HCP Terraform. And it adds a <b>lock</b>, so that <span class="hl">only one person writes at a time</span>.</p>
      </div>
      ${stage("backends", "One vault, one key", "let both try at once")}
    </div>
    <div class="block"><h3 class="block-title">🏦 Set it up</h3>
      ${tabs([
        { label: "🟠 AWS S3", html: code({ title: "backend.tf" })`
          terraform {
            backend "s3" {
              bucket       = "pie-lodge-tfstate"
              key          = "shop/prod/terraform.tfstate"   # the path inside
              region       = "eu-west-1"
              encrypt      = true
              use_lockfile = true      # locking, built into S3 (since 1.10/1.11)
            }
          }
        ` + `<p>Older tutorials add a <b>DynamoDB table</b> for the lock. That's deprecated now: <code>use_lockfile</code> is enough. Turn on <b>versioning</b> on the bucket, so every old state can be brought back.</p>` },
        { label: "🔵 Azure Storage", html: code({ title: "backend.tf" })`
          terraform {
            backend "azurerm" {
              resource_group_name  = "rg-tfstate"
              storage_account_name = "pielodgetfstate"
              container_name       = "state"
              key                  = "shop/prod.tfstate"
              use_azuread_auth     = true    # log in as a person, not with a key
            }
          }
        ` + `<p>Locking comes for free, with a <b>blob lease</b>. Turn on blob versioning and soft delete.</p>` },
        { label: "🟢 Google Cloud Storage", html: code({ title: "backend.tf" })`
          terraform {
            backend "gcs" {
              bucket = "pie-lodge-tfstate"
              prefix = "shop/prod"
            }
          }
        ` + `<p>Locking is built in. Turn on object versioning.</p>` },
        { label: "🟣 HCP Terraform", html: code({ title: "cloud.tf" })`
          terraform {
            cloud {
              organization = "pie-lodge"
              workspaces { name = "shop-prod" }
            }
          }
        ` + `<p>State, lock, history and remote runs, all in one ({{ch:hcp}}).</p>` },
      ])}
      <p>Then <code>terraform init -migrate-state</code> carries your local notebook over.</p>
    </div>
    <div class="block"><h3 class="block-title">🧪 What if there were no lock?</h3>${lab("lock", "Two builders, one notebook", "Run both at once, first without a lock, then with one.")}</div>
    <div class="block"><h3 class="block-title">🔐 “Error acquiring the state lock”</h3>
      <p>Somebody else is applying right now, or a run crashed and left its lock behind. The message shows <b>who</b> and <b>when</b>.</p>
      ${steps([
        "<b>Wait</b>, or let Terraform wait: <code>terraform apply -lock-timeout=5m</code>.",
        "<b>Ask</b> the person named in the message.",
        "Only when you're <b>sure</b> nobody is running: <code>terraform force-unlock LOCK_ID</code>.",
        "Never make <code>-lock=false</code> a habit.",
      ])}
    </div>
    <div class="block"><h3 class="block-title">🐣 The chicken and the egg</h3>
      <p>The bucket for the state should also be made with Terraform. But where does <b>its</b> state go, before it exists?</p>
      ${steps([
        "A small project called <code>bootstrap</code>, with <b>local</b> state, creates the bucket (versioned, encrypted, private, <code>prevent_destroy</code>).",
        "Add the <code>backend</code> block that points to the new bucket.",
        "<code>terraform init -migrate-state</code>: the bucket now holds its own notebook.",
        "Everything else uses this bucket, each with its own <code>key</code>.",
      ])}
    </div>
    <div class="block"><h3 class="block-title">🧩 The backend can't use variables</h3>
      <p>It is read before everything else. If the values differ per environment, leave them out and hand them over at init. That's a <b>partial configuration</b>:</p>
      ${code({ title: "terminal", lang: "sh" })`
        $ terraform init -backend-config=prod.s3.tfbackend
      `}
      <p class="muted">(OpenTofu does allow variables there.)</p>
    </div>
    <div class="note purple"><h4>🛡️ Guard the vault</h4><p>Who can read the state can read every secret in it. Who can write it can make Terraform delete things. So: private, encrypted, versioned, access only for the pipeline and a few people, and access logs on.</p></div>
    ${quiz([
      { q: "What does the lock protect against?", opts: ["Hackers", "Two runs changing the same state at the same time", "Deleting servers"], ok: 1, why: "Two writers at once would each forget what the other one built." },
      { q: "You start a new AWS project in 2026. How do you lock?", opts: ["A DynamoDB table", "<code>use_lockfile = true</code>"], ok: 1, why: "S3 can do it alone now. The DynamoDB way is deprecated." },
    ])}
    ${recap(["A backend is a shared home for the state, with a lock.", "S3, Azure Storage, Google Cloud Storage or HCP Terraform: all good. Turn versioning on.", "<code>force-unlock</code> only after talking to people."])}`,
  });

  TF.add({
    id: "drift", part: "state", level: 2, minutes: 9,
    title: "Drift: when reality wanders off",
    tag: "Somebody painted the shop pink by hand. Terraform noticed.",
    html: () => `
    <div class="split">
      <div>
        <p><b>Drift</b> is the gap between what the code says and what is really there. Usually somebody clicked. Sometimes another program did it, or the cloud itself.</p>
        <p>At the start of every plan, Terraform <b>refreshes</b>: it looks at each real thing and compares. If something has wandered off, it offers to <span class="hl">pull it back</span>.</p>
      </div>
      ${stage("drift", "Clicky was here", "let the monkey loose")}
    </div>
    <div class="block"><h3 class="block-title">🧪 Make some drift</h3>
      ${lab("tf-drift", "Playground: drift", "Apply, then press 🐒 on a card in the cloud, then plan.")}
    </div>
    <div class="block"><h3 class="block-title">⚖️ Two good answers, one bad one</h3>
      ${table(["The change by hand was…", "Do this", "Result"], [
        ["❌ a mistake", "<code>terraform apply</code>", "reality goes back to the code"],
        ["✅ right, and should stay", "write it <b>into the code</b>, then plan until it says “No changes”", "the code catches up"],
        ["🤖 made by another system, on purpose", "<code>ignore_changes</code> ({{ch:lifecycle}})", "Terraform leaves that field alone"],
        ["🤷 unclear", "ask who and why first. Look in the cloud's audit log", "you learn something"],
      ])}
      <p>The bad answer: ignoring it. Then the plan is full of noise, nobody reads it any more, and one day something important hides in there.</p>
    </div>
    <div class="block"><h3 class="block-title">🔍 Only looking</h3>
      ${code({ title: "terminal", lang: "sh" })`
        $ terraform plan -refresh-only         # what has changed out there?
        $ terraform apply -refresh-only        # "ok, write that into the state", changes nothing real
        $ terraform plan -detailed-exitcode    # exit code 2 = something differs: good for a nightly check
      `}
    </div>
    <div class="block"><h3 class="block-title">🙈 What Terraform does NOT see</h3>
      <div class="grid g2">
        <div class="note red"><h4>Things it doesn't own</h4><p>Clicky creates a <b>brand-new</b> server by hand. It's in no code and no state. Terraform has no idea. You find those with <code>terraform query</code> ({{ch:import}}) or with the cloud's own inventory.</p></div>
        <div class="note orange"><h4>Fields you never wrote</h4><p>If you didn't set an argument and the provider treats it as “whatever the cloud says”, a change there is quietly accepted. For important settings, write them down, even if they equal the default.</p></div>
      </div>
    </div>
    <div class="block"><h3 class="block-title">🛡️ Less drift in the first place</h3>
      ${dodont(["Give people <b>read-only</b> rights in production", "Run a plan every night, and send a message when it isn't empty", "Keep an emergency account, with a rule: fix first, then code the same day"], ["Let everybody be admin", "Discover three months of drift during an urgent change", "“Fix” drift with a blind apply: maybe the monkey had a good reason"])}
    </div>
    ${quiz([
      { q: "Olive opened port 443 by hand at night, and it was right. What now?", opts: ["Apply, to close it again", "Add the rule to the code, until the plan is empty", "Nothing"], ok: 1, why: "Otherwise the next apply closes the port again, in the middle of the day." },
      { q: "Does <code>plan</code> show a server that Clicky created by hand?", opts: ["Yes", "No, Terraform only checks what's in its state"], ok: 1, why: "Unknown things stay unknown." },
    ])}
    ${recap(["Drift = reality differs from the code. Every plan looks for it.", "Either pull reality back, or bring the code up to date. Don't ignore it.", "Read-only consoles and a nightly plan keep drift small."])}`,
  });

  TF.add({
    id: "import", part: "state", level: 3, minutes: 10,
    title: "Adopting what already exists",
    tag: "You have 200 things built by hand. No need to rebuild: introduce them to Terraform.",
    html: () => `
    <div class="split">
      <div>
        <p>Hardly anybody starts with an empty cloud. <b>Importing</b> means: “this real thing over there belongs to this block in my code”. Nothing is rebuilt or restarted. Terraform just <b>writes it into the notebook</b>.</p>
        <p>Since 1.5 you do this with an <code>import</code> block. It's shown in the plan, so it's safe to try.</p>
      </div>
      ${stage("import", "Adopting stray houses", "press a button")}
    </div>
    <div class="block"><h3 class="block-title">👣 Adopt a bucket</h3>
      ${stepper({ title: "From stray to family", code: `
import {
  to = aws_s3_bucket.photos
  id = "pie-lodge-photos"
}

resource "aws_s3_bucket" "photos" {
  bucket = "pie-lodge-photos"
  tags   = { Project = "pie-lodge" }
}`, steps: [
        { lines: [1, 2, 3, 4], note: "<b>1. Say who is who.</b> <code>to</code> is the address in your code, <code>id</code> is how the cloud knows it. Which id to use (a name, an ARN, a path) stands at the very bottom of the resource's page in the Registry." },
        { lines: [6, 9], note: "<b>2. Write the block</b>, or let Terraform write a first draft:", html: code({ lang: "sh", title: "terminal" })`$ terraform plan -generate-config-out=generated.tf` },
        { line: 8, note: "<b>3. Plan, and compare.</b> Here the tag is new, so importing would also <b>change</b> something. Is that what you want?", html: code({ lang: "plan", title: "terraform plan" })`
          # aws_s3_bucket.photos will be updated in-place
          # (imported from "pie-lodge-photos")
          ~ resource "aws_s3_bucket" "photos" {
              + tags = { "Project" = "pie-lodge" }
            }
          Plan: 1 to import, 0 to add, 1 to change, 0 to destroy.` },
        { lines: [6, 7, 8, 9], note: "<b>4. Fix the code until it matches.</b> The goal is: <code>1 to import, 0 to add, 0 to change, 0 to destroy</code>. If you ever see <b>replace</b>, stop!" },
        { lines: [1, 2, 3, 4], note: "<b>5. Apply.</b> Now it's in the state. You may delete the <code>import</code> block afterwards, or keep it as a little history." },
      ] })}
    </div>
    <div class="block"><h3 class="block-title">🔎 “What do we even have?” terraform query</h3>
      <p>Since 1.14, Terraform can <b>search</b> your cloud. Write what you're looking for in a <code>.tfquery.hcl</code> file, and it can even write the import blocks for you.</p>
      ${code({ title: "find.tfquery.hcl" })`
        list "aws_instance" "stopped" {
          provider = aws
          config {
            filter {
              name   = "instance-state-name"
              values = ["stopped"]
            }
          }
        }
      `}
      ${code({ title: "terminal", lang: "sh" })`
        $ terraform query
        $ terraform query -generate-config-out=found.tf    # import + resource blocks, ready to tidy up
      `}
      <p>Not every resource type can be listed yet; the provider must support it.</p>
    </div>
    <div class="block"><h3 class="block-title">📦 Many at once</h3>
      ${code({ title: "import a whole family" })`
        locals { buckets = toset(["photos", "orders", "logs"]) }

        import {
          for_each = local.buckets
          to       = aws_s3_bucket.b[each.key]
          id       = "pie-lodge-\${each.key}"
        }

        resource "aws_s3_bucket" "b" {
          for_each = local.buckets
          bucket   = "pie-lodge-\${each.key}"
        }
      `}
    </div>
    <div class="block"><h3 class="block-title">🧭 A calm plan for a big old cloud</h3>
      ${steps([
        "<b>Freeze:</b> agree that nothing new is clicked from today on.",
        "<b>Start with the boring, stable things:</b> networks, DNS zones, buckets. They change rarely.",
        "<b>Small portions:</b> one topic per pull request, until the plan is empty.",
        "<b>Tidy up after importing,</b> not at the same time. Generated code is ugly; make it nice in a second step, with <code>moved</code> blocks.",
        "<b>Leave things out on purpose.</b> If it'll be switched off in summer, don't import it.",
      ])}
      <p class="muted">There's also an old command, <code>terraform import ADDRESS ID</code>. It works at once, without a plan. Prefer the block.</p>
    </div>
    ${quiz([
      { q: "Does importing restart the server?", opts: ["Yes", "No, it only writes the state (if the code matches)"], ok: 1, why: "But read the plan: if your code differs from reality, the <b>difference</b> will be applied." },
      { q: "The import plan says <code>1 to import, 1 to add, 1 to destroy</code>. You…", opts: ["apply", "stop, and correct the code"], ok: 1, why: "It wants to <b>replace</b> the thing you just adopted." },
    ])}
    ${recap(["An <code>import</code> block connects a real id with an address. You see it in the plan first.", "Goal: to import, and 0 changes.", "<code>terraform query</code> finds what's out there. Go in small steps."])}`,
  });

  TF.add({
    id: "state-surgery", part: "state", level: 3, minutes: 11,
    title: "State surgery",
    tag: "Rename, move, forget, rescue. Without rebuilding anything, and without a knife if possible.",
    html: () => `
    <div class="split">
      <div>
        <p>Code gets tidied up. You rename <code>web</code> to <code>shop</code>, or put things into a module. For you it's a better name. For Terraform, <code>web</code> is <b>gone</b> and <code>shop</code> is <b>new</b>: destroy and create!</p>
        <p>So you tell it: “that's the same one, it just <b>moved</b>”. Three blocks and a handful of commands can do that.</p>
      </div>
      ${stage("state-surgery", "The operating table", "rename with and without")}
    </div>
    <div class="block"><h3 class="block-title">🩹 The gentle way: blocks in the code</h3>
      <p>They go through review like everything else, show up in the plan, and work for all environments at once.</p>
      ${tabs([
        { label: "🚚 moved: new name, same thing", html: hcl`
          moved {
            from = aws_instance.web
            to   = aws_instance.shop
          }

          moved {                                  # into a module
            from = aws_vpc.main
            to   = module.network.aws_vpc.main
          }

          moved {                                  # from count to for_each
            from = aws_iam_user.u[0]
            to   = aws_iam_user.u["anna"]
          }
        ` + `<p>Leave them in the code for a while, until every environment has applied them. In shared modules: keep them.</p>` },
        { label: "🕊️ removed: forget, don't delete", html: hcl`
          removed {
            from = aws_db_instance.legacy
            lifecycle {
              destroy = false      # keep it running, just stop looking after it
            }
          }
        ` + `<p>Delete the <code>resource</code> block itself at the same time. Useful when another team or project takes over.</p>` },
        { label: "🤗 import: welcome", html: hcl`
          import {
            to = aws_db_instance.orders
            id = "pie-orders"
          }
        ` + `<p>See {{ch:import}}.</p>` },
      ])}
      ${lab("tf-moved", "Playground: rename without tears", "Apply, rename the bucket block, plan (ouch!), then add the moved block and plan again.")}
    </div>
    <div class="block"><h3 class="block-title">🔪 The sharp way: commands</h3>
      <p>They change the state <b>right now</b>, without a plan. Make a copy first: <code>terraform state pull > before.tfstate</code>.</p>
      ${table(["Command", "Does", "Better today"], [
        ["<code>terraform state mv A B</code>", "rename an entry", "a <code>moved</code> block"],
        ["<code>terraform state rm A</code>", "forget an entry, the real thing stays", "a <code>removed</code> block"],
        ["<code>terraform import A ID</code>", "add an entry", "an <code>import</code> block"],
        ["<code>terraform state replace-provider</code>", "the plugin's address changed (forks, OpenTofu)", ""],
        ["<code>terraform state push</code>", "overwrite the remote state with your file ☠️", "only for rescue, with a colleague watching"],
      ])}
    </div>
    <div class="block"><h3 class="block-title">✂️ Splitting one big state in two</h3>
      ${steps([
        "Tell everybody, and stop the pipelines. Make a copy of the state.",
        "In the <b>new</b> project: write the <code>resource</code> blocks and <code>import</code> blocks for the things that move in.",
        "In the <b>old</b> project: replace those blocks with <code>removed { lifecycle { destroy = false } }</code>.",
        "Apply the <b>new</b> one first (all import, no changes), then the <b>old</b> one (only “forget”).",
        "Plan both again. Both must say “No changes”.",
      ])}
    </div>
    <div class="block"><h3 class="block-title">🚑 Emergency room</h3>
      ${flips([
        { e: "😱", t: "The state is gone!", c: "var(--n-red)", back: "<p><b>1.</b> Don't apply. <b>2.</b> Bring back an older version: that's why the bucket has <b>versioning</b>. <b>3.</b> No versions? Look for <code>terraform.tfstate.backup</code>. <b>4.</b> Still nothing? Import everything again.</p>" },
        { e: "💾", t: "errored.tfstate", c: "var(--n-orange)", back: "<p>Terraform couldn't save the state (network gone?), so it left a file called <code>errored.tfstate</code>. Keep it! Then run <code>terraform state push errored.tfstate</code>.</p>" },
        { e: "🔐", t: "Locked forever", c: "var(--n-yellow)", back: "<p>A crashed run left the lock. Make sure nobody is running, then <code>terraform force-unlock ID</code>.</p>" },
        { e: "👻", t: "Ghost entry", c: "var(--n-purple)", back: "<p>The thing is gone in the cloud, and the provider can't even read it, so every plan fails. <code>terraform state rm</code> removes the ghost.</p>" },
        { e: "👯", t: "Two states, one thing", c: "var(--n-blue)", back: "<p>Two projects both own the same bucket and change it back and forth. Decide who keeps it, and use <code>removed</code> in the other.</p>" },
        { e: "⏪", t: "Wrong state version", c: "var(--n-teal)", back: "<p>Somebody used a newer Terraform. Older versions may refuse the state. Upgrade everybody, and pin <code>required_version</code>.</p>" },
      ])}
    </div>
    ${quiz([
      { q: "You move three resources into a module. How do you avoid a rebuild?", opts: ["<code>moved</code> blocks", "<code>-target</code>", "Delete the state first"], ok: 0, why: "from old address, to new address. The plan then says “has moved to”." },
      { q: "A team takes over your database into their own project. In your code you use…", opts: ["just delete the block", "a <code>removed</code> block with <code>destroy = false</code>"], ok: 1, why: "Just deleting the block would <b>delete the database</b>." },
    ])}
    ${recap(["Renaming in code = moving in state. Use <code>moved</code>.", "Letting go without deleting = <code>removed</code> with <code>destroy = false</code>.", "Commands are sharp: copy the state first. Bucket versioning is your life insurance."])}`,
  });
})();
