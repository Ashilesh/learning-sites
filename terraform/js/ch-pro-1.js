/* Part 7a · Pro skills — cicd, hcp, provisioners, safe-change, inside, scale */
(function () {
  const { stage, eli5, flips, table, quiz, recap, term, comic, flow, sketch, steps, seq, tabs, dodont, lab, stepper, deeper, checklist } = TF;

  TF.add({
    id: "cicd", part: "pro", level: 3, minutes: 13,
    title: "The assembly line",
    tag: "Nobody applies from a laptop any more. A pull request does it.",
    html: () => `
    ${stage("cicd", "From idea to cloud", "send a pull request down the belt")}
    <p>On your own, <code>terraform apply</code> on a laptop is fine. In a team it becomes a guessing game: who applied what, from which branch, with which version? A <b>pipeline</b> answers all three, always.</p>
    ${comic([
      { e: "🦫", say: "Just a tiny apply…", t: "Benny applies from a laptop, from a branch nobody has seen.", bg: "var(--n-yellow)" },
      { e: "🐒", say: "Me too!", t: "Clicky does the same, from another branch. Without Benny's change in it.", bg: "var(--n-orange)" },
      { e: "🤖", say: "Build it. Delete it. Build it…", t: "Terra obeys both. The same bucket comes and goes all day.", bg: "var(--n-pink)" },
      { e: "🦉", say: "One belt. One door.", t: "Olive puts a pipeline in between. From now on there is one way in.", bg: "var(--n-green)" },
    ])}
    <div class="block"><h3 class="block-title">🎬 The whole trip</h3>
      ${seq({ title: "One pull request, start to finish", actors: [
        { e: "🦫", n: "Benny", c: "var(--n-orange)" }, { e: "🐙", n: "Git", c: "var(--n-purple)" }, { e: "⚙️", n: "Pipeline", c: "var(--n-blue)" }, { e: "🦉", n: "Olive", c: "var(--n-pink)" }, { e: "☁️", n: "Cloud", c: "var(--n-green)" }],
        steps: [
          { f: 0, t: 1, l: "open pull request", n: "Benny changes the blueprint on a branch. Nothing happens in the cloud." },
          { f: 1, t: 2, l: "start checks", n: "The pipeline wakes up." },
          { at: 2, l: "fmt · validate · lint · scan", n: "Quick checks first. A typo should fail in ten seconds, not in ten minutes." },
          { f: 2, t: 4, l: "plan (read-only role)", n: "The plan only looks. Its role isn't even <b>able</b> to change anything." },
          { f: 2, t: 1, l: "plan as a comment", n: "The result appears right in the pull request: “1 to add, 1 to change”." },
          { f: 1, t: 3, l: "please review", n: "Olive reads the code <b>and</b> the plan. The plan is the truth." },
          { f: 3, t: 1, l: "approve 👍", n: "Two pairs of eyes have seen it." },
          { f: 1, t: 2, l: "merged to main", n: "Now the pipeline gets the role that may write." },
          { f: 2, t: 4, l: "plan again, then apply", n: "The world may have moved on since the review, so it plans once more, waits for an OK in production, and applies exactly that plan." },
          { f: 2, t: 0, l: "done ✅", n: "Who, what, when and why: all of it is in Git." },
        ] })}
    </div>
    <div class="block"><h3 class="block-title">🐙 As a GitHub Actions workflow</h3>
      ${code({ title: ".github/workflows/terraform.yml", lang: "yaml" })`
        name: terraform
        on:
          pull_request:
          push: { branches: [main] }

        permissions:
          contents: read
          id-token: write          # needed for OIDC (no stored keys!)
          pull-requests: write     # to post the plan

        concurrency:               # one run at a time, please queue
          group: terraform-prod
          cancel-in-progress: false

        jobs:
          plan:
            runs-on: ubuntu-latest
            defaults: { run: { working-directory: live/prod } }
            steps:
              - uses: actions/checkout@v4
              - uses: aws-actions/configure-aws-credentials@v4
                with:
                  role-to-assume: arn:aws:iam::222222222222:role/tf-plan     # read-only
                  aws-region: eu-west-1
              - uses: hashicorp/setup-terraform@v3
                with: { terraform_version: 1.17.3 }
              - run: terraform fmt -check -recursive
              - run: terraform init -input=false -lockfile=readonly
              - run: terraform validate
              - run: terraform plan -input=false -out=tfplan
              - run: terraform show -no-color tfplan >> "$GITHUB_STEP_SUMMARY"

          apply:
            if: github.ref == 'refs/heads/main'
            needs: plan
            environment: production        # waits for a human click
            runs-on: ubuntu-latest
            defaults: { run: { working-directory: live/prod } }
            steps:
              - uses: actions/checkout@v4
              - uses: aws-actions/configure-aws-credentials@v4
                with:
                  role-to-assume: arn:aws:iam::222222222222:role/tf-apply    # may write
                  aws-region: eu-west-1
              - uses: hashicorp/setup-terraform@v3
                with: { terraform_version: 1.17.3 }
              - run: terraform init -input=false -lockfile=readonly
              - run: terraform plan -input=false -out=tfplan
              - run: terraform apply -input=false tfplan
      `}
      <div class="note"><h4>🔎 Small things with a big effect</h4><ul>
        <li><code>-input=false</code>: a robot can't answer questions. Fail instead of waiting forever.</li>
        <li><code>-lockfile=readonly</code>: use exactly the providers that were reviewed.</li>
        <li><code>concurrency</code>: never cancel a running apply! It would stop in the middle.</li>
        <li>For extra safety pin actions to a commit hash instead of <code>@v4</code>.</li>
        <li>A plan file can contain secrets. Don't upload it where everybody can download it.</li></ul></div>
    </div>
    <div class="block"><h3 class="block-title">🚦 Merge first or apply first?</h3>
      ${table(["", "Apply <b>after</b> the merge", "Apply <b>before</b> the merge"], [
        ["How", "Merge → pipeline applies main", "Comment “apply” in the PR, then merge"],
        ["👍", "<code>main</code> is the only truth. Simple", "If the apply fails, main is still clean"],
        ["👎", "Failed? You need a second PR", "Needs locks, or two PRs fight"],
        ["Typical", "GitHub Actions, GitLab, HCP Terraform", "Atlantis, Digger"],
      ])}
    </div>
    <div class="block"><h3 class="block-title">🌙 The night watch</h3>
      <p>Once a night, plan every project and change nothing. If the plan isn't empty, somebody clicked around in the console: drift!</p>
      ${code({ title: "drift check", lang: "sh" })`
        terraform plan -detailed-exitcode -input=false -lock=false
        # 0 = all fine   1 = error   2 = there are differences → send a message
      `}
    </div>
    ${dodont(["Review the <b>plan</b>, not only the code", "One state = one queue", "Same Terraform version for everybody"], ["<code>-auto-approve</code> on production without a saved, reviewed plan", "Cancel a running apply", "Permanent cloud keys as pipeline secrets"])}
    ${quiz([
      { q: "Why does the pipeline plan again after the merge?", opts: ["To waste time", "The cloud or the main branch may have changed since the review"], ok: 1, why: "A plan is a photo of a moment. Old photos can lie." },
      { q: "Which exit code of <code>plan -detailed-exitcode</code> means “there are changes”?", opts: ["1", "2"], ok: 1, why: "0 nothing, 1 error, 2 changes." },
    ])}
    ${recap(["PR → checks → plan as comment → review → merge → apply.", "Two roles: one reads for plans, one writes for main.", "One queue per state, and a nightly look for drift."])}`,
  });

  TF.add({
    id: "hcp", part: "pro", level: 2, minutes: 9,
    title: "HCP Terraform & friends",
    tag: "A control tower for teams: state, runs, approvals and modules in one place.",
    html: () => `
    <div class="split">
      <div>
        <p>Terraform, the program, is free. But a team needs more around it: a place for the state, a queue, approvals, secrets, a shelf for modules. You can build that yourself, or move into a <b>ready-made control tower</b>.</p>
        <p>HashiCorp's is called <b>HCP Terraform</b> (it used to be “Terraform Cloud”). Run it in your own cellar, and it's called <b>Terraform Enterprise</b>.</p>
      </div>
      ${stage("hcp", "The control tower", "start a run")}
    </div>
    ${code({ title: "move in with four lines" })`
      terraform {
        cloud {
          organization = "pie-lodge"
          workspaces { name = "shop-prod" }
        }
      }
    `}
    ${code({ title: "terminal", lang: "sh" })`
      $ terraform login
      $ terraform init        # offers to move your state over
      $ terraform plan        # runs in the tower, and shows up in your terminal
    `}
    <div class="block"><h3 class="block-title">🗼 What's in the tower?</h3>
      ${term([
        ["📁 Workspace", "One state, its variables, its history. (Not the same as a CLI workspace!)", "var(--n-blue)"],
        ["🗂️ Project", "A folder of workspaces that one team looks after.", "var(--n-yellow)"],
        ["▶️ Run", "Plan → cost → policies → approve → apply. Every run is kept.", "var(--n-green)"],
        ["🔑 Variable sets", "Write “region” or cloud logins once, use them in many workspaces.", "var(--n-pink)"],
        ["🪪 Dynamic credentials", "OIDC: a short-lived key for every run.", "var(--n-orange)"],
        ["📚 Private registry", "Your company's own shelf for modules and providers.", "var(--n-purple)"],
        ["🕵️ Agents", "A little helper inside your own network, for things the internet can't reach.", "var(--n-teal)"],
        ["🩺 Health checks", "Looks for drift by itself, and runs your <code>check</code> blocks.", "var(--n-red)"],
      ])}
    </div>
    <div class="block"><h3 class="block-title">🚪 Three doors to a run</h3>
      ${flow([
        { e: "🐙", t: "From Git", s: "PR = plan, merge = run", c: "var(--n-purple)", a: "·" },
        { e: "⌨️", t: "From the terminal", s: "terraform plan", c: "var(--n-yellow)", a: "·" },
        { e: "🔌", t: "From the API", s: "your own pipeline asks", c: "var(--n-blue)" },
      ], "Pick one per workspace. From Git is the usual choice.")}
    </div>
    <div class="block"><h3 class="block-title">💶 What does it cost?</h3>
      <p>As of December 2026 there's a <b>Free</b> plan (up to 500 managed resources), then <b>Essentials</b>, <b>Standard</b> and <b>Premium</b>. You pay per <b>managed resource</b> and hour, so one project with a thousand tiny DNS records can cost more than one with ten giant servers. Prices change: look them up before you decide.</p>
    </div>
    <div class="block"><h3 class="block-title">🧭 The neighbourhood</h3>
      ${table(["", "What it is", "Good for"], [
        ["<b>HCP Terraform</b>", "The original, by HashiCorp (now part of IBM)", "Stacks, Sentinel and Terraform Policy, least effort"],
        ["<b>Spacelift</b>, <b>env0</b>, <b>Scalr</b>", "Other towers. They also run OpenTofu, some also Pulumi and Ansible", "Mixed tools, other prices"],
        ["<b>Atlantis</b>", "Free and open source. A little server that listens to comments in pull requests", "You like to run things yourself"],
        ["<b>GitHub Actions / GitLab CI</b>", "The pipeline you already have, plus a bucket for the state", "Small and middle-sized teams"],
      ])}
    </div>
    ${quiz([
      { q: "A workspace in HCP Terraform is…", opts: ["the same as <code>terraform workspace new</code>", "more: its own state, variables, permissions and history"], ok: 1, why: "Same word, different thing. A classic confusion." },
      { q: "Do you <b>need</b> HCP Terraform?", opts: ["Yes, Terraform doesn't work without it", "No: a bucket with locking and a pipeline are enough for many teams"], ok: 1, why: "It's comfort and control, not a must." },
    ])}
    ${recap(["A tower brings state, runs, approvals, secrets and modules together.", "You pay per managed resource. There's a free plan.", "Alternatives: Spacelift, env0, Scalr, Atlantis, or your own pipeline."])}`,
  });

  TF.add({
    id: "provisioners", part: "pro", level: 3, minutes: 10,
    title: "Scripts, provisioners & actions",
    tag: "Terraform builds the kitchen. Who puts the pots in?",
    html: () => `
    <div class="split">
      <div>
        <p>The server is there. But it's <b>empty</b>. Who installs the software? There's a block for that, the <code>provisioner</code>, and the first thing the manual says about it is: <span class="hl">use it only as a last resort</span>.</p>
        <p>Why so strict? Because Terraform can't see what a script did. No plan, no state, no “change it back”.</p>
      </div>
      ${stage("provisioners", "The handyman", "choose how the server gets its software")}
    </div>
    <div class="block"><h3 class="block-title">🪜 Try these first, from the top</h3>
      ${table(["Way", "Like…", "Good for"], [
        ["1 · 🐳 <b>Containers / managed services</b>", "Ordering a ready meal", "Most apps today. No server to fill"],
        ["2 · 📦 <b>Ready image</b> (Packer)", "A kitchen delivered with pots inside", "Many equal servers, quick start"],
        ["3 · 📝 <b>cloud-init</b> (<code>user_data</code>)", "A note on the door: “please unpack this”", "One server, a few commands"],
        ["4 · 🧰 <b>Ansible</b> afterwards", "A handyman who comes every week", "Servers that live long and get changed"],
        ["5 · ⚡ <b>Actions</b> (1.14+)", "Ringing a bell after building", "“Clear the cache”, “call this function”"],
        ["6 · 🩹 <b>Provisioner</b>", "Sticky tape", "When nothing else works"],
      ])}
    </div>
    <div class="block"><h3 class="block-title">📝 A note on the door: cloud-init</h3>
      ${tabs([
        { label: "main.tf", html: code({})`
          resource "aws_instance" "oven" {
            ami           = data.aws_ssm_parameter.al2023.insecure_value
            instance_type = "t3.micro"
            user_data = templatefile("\${path.module}/start.yaml.tftpl", {
              shop = "Pie Lodge"
              port = 8080
            })
            user_data_replace_on_change = true    # new note → new server
          }
        ` },
        { label: "start.yaml.tftpl", html: code({ lang: "yaml", title: "start.yaml.tftpl" })`
          #cloud-config
          packages: [nginx]
          write_files:
            - path: /usr/share/nginx/html/index.html
              content: "<h1>Welcome to \${shop}</h1>"
          runcmd:
            - systemctl enable --now nginx
        ` },
      ])}
      <p>The script runs <b>once</b>, at the first start, and Terraform doesn't wait for it. “Apply complete” doesn't mean “the website is ready”. Logs: <code>/var/log/cloud-init-output.log</code>.</p>
    </div>
    <div class="block"><h3 class="block-title">🔔 Actions: the new bell</h3>
      <p>Since <b>1.14</b> providers can offer <b>actions</b>: things to <i>do</i>, not things to <i>have</i>. They don't appear in the state.</p>
      ${code({ title: "warm up the cache after every change" })`
        action "aws_lambda_invoke" "warm_up" {
          config {
            function_name = aws_lambda_function.warm.function_name
            payload       = jsonencode({ page = "/pies" })
          }
        }

        resource "aws_s3_object" "menu" {
          bucket = aws_s3_bucket.site.id
          key    = "menu.json"
          source = "menu.json"
          etag   = filemd5("menu.json")

          lifecycle {
            action_trigger {
              events  = [after_create, after_update]
              actions = [action.aws_lambda_invoke.warm_up]
            }
          }
        }
      `}
      ${code({ title: "or ring it by hand", lang: "sh" })`
        $ terraform apply -invoke=action.aws_lambda_invoke.warm_up
      `}
    </div>
    <div class="block"><h3 class="block-title">🩹 If you really must: a provisioner</h3>
      ${code({ title: "with terraform_data as a hook" })`
        resource "terraform_data" "migrate" {
          triggers_replace = [var.app_version]       # run again for every new version

          provisioner "local-exec" {                 # runs on the machine where Terraform runs
            command = "./migrate.sh"
            environment = {
              DB_HOST = aws_db_instance.orders.address
            }
          }
        }
      `}
      ${flips([
        { e: "🏠", t: "local-exec", c: "var(--n-yellow)", back: "<p>Runs a command on <b>your</b> machine, or the pipeline. Is that tool installed there? On Windows too?</p>" },
        { e: "📡", t: "remote-exec", c: "var(--n-blue)", back: "<p>Logs in to the new server by SSH and runs commands. Needs open ports and keys. Both are things we don't want.</p>" },
        { e: "💥", t: "When it fails", c: "var(--n-red)", back: "<p>The resource is marked <b>tainted</b>, and the next apply builds it again. With <code>on_failure = continue</code> errors are ignored, which is rarely better.</p>" },
        { e: "👋", t: "when = destroy", c: "var(--n-pink)", back: "<p>Runs before deleting. It may only use <code>self</code>. And if you delete the block from the code, it doesn't run at all.</p>" },
        { e: "👻", t: "null_resource", c: "var(--n-purple)", back: "<p>The old hook for scripts. <code>terraform_data</code> is built in and needs no provider. Use a <code>moved</code> block to change over.</p>" },
        { e: "🧪", t: "external data", c: "var(--n-green)", back: "<p>Runs a script and reads JSON from it. It runs at <b>every plan</b>, so it should only look, never change.</p>" },
      ])}
    </div>
    ${quiz([
      { q: "Why doesn't Terraform love provisioners?", opts: ["They're too slow", "It can't see in the plan or the state what they do"], ok: 1, why: "A script is a black box. Terraform can only repeat it, not compare it." },
      { q: "A hundred equal servers should be ready in seconds. Best?", opts: ["A long cloud-init script", "An image with everything inside, built by Packer"], ok: 1, why: "Install once, start a hundred times." },
    ])}
    ${recap(["Terraform builds infrastructure. Filling servers is a job for images, cloud-init or Ansible.", "Actions (1.14+) ring a bell after a change.", "Provisioners are sticky tape: allowed, but only when nothing else holds."])}`,
  });

  TF.add({
    id: "safe-change", part: "pro", level: 4, minutes: 12,
    title: "Changing things without breaking things",
    tag: "The shop is open. How do you swap the oven while people are eating?",
    html: () => `
    ${stage("safe-change", "The traffic switch", "move the customers over")}
    <p>Building something new is easy. Changing something that is <b>in use</b> is the real art. Every change falls in one of three drawers:</p>
    <div class="grid g3">
      <div class="note green"><h4><code>~</code> In place</h4><p>New tag, more memory. Usually harmless. But some restart the machine, so read the docs.</p></div>
      <div class="note"><h4><code>-/+</code> Replace</h4><p>New image, new name. Old one gone, new one comes. <b>In between: closed!</b></p></div>
      <div class="note red"><h4>💾 Replace with data inside</h4><p>A database, a disk, a bucket. <b>Stop.</b> The new one is empty.</p></div>
    </div>
    <div class="block"><h3 class="block-title">🧠 Five techniques</h3>
      ${tabs([
        { label: "1 · New before old", html: "<p>The simplest one: build the new one first, then move over, then remove the old.</p>" + code({})`
          resource "aws_lb_target_group" "shop" {
            name_prefix = "pie-"                    # two can exist at once
            # …
            lifecycle { create_before_destroy = true }
          }
        ` + "<p>Remember: no fixed names, or the two get in each other's way.</p>" },
        { label: "2 · Blue / green", html: "<p>Two complete shops. A switch decides which one gets the visitors. Trouble? Switch back in seconds.</p>" + code({})`
          variable "traffic" {
            type    = object({ blue = number, green = number })
            default = { blue = 90, green = 10 }     # first try with 10 %
          }

          resource "aws_lb_listener_rule" "shop" {
            listener_arn = aws_lb_listener.https.arn
            condition { path_pattern { values = ["/*"] } }
            action {
              type = "forward"
              forward {
                target_group { 
                  arn    = aws_lb_target_group.blue.arn
                  weight = var.traffic.blue
                }
                target_group {
                  arn    = aws_lb_target_group.green.arn
                  weight = var.traffic.green
                }
              }
            }
          }
        ` },
        { label: "3 · Rolling", html: "<p>Many equal machines? Change them a few at a time. The cloud does it for you:</p>" + code({})`
          resource "aws_autoscaling_group" "shop" {
            # …
            launch_template {
              id      = aws_launch_template.shop.id
              version = aws_launch_template.shop.latest_version
            }
            instance_refresh {
              strategy = "Rolling"
              preferences { min_healthy_percentage = 90 }
            }
          }
        ` },
        { label: "4 · Expand, then contract", html: `<p>For everything that others depend on. <b>Never change and remove in one step.</b></p>${steps(["<b>Expand:</b> build the new thing <b>next to</b> the old one. Apply.", "<b>Move:</b> point the users to the new thing, one by one. Apply. Wait a few days.", "<b>Contract:</b> nobody uses the old one? Remove it. Apply."])}<p>Three small, boring pull requests instead of one exciting one.</p>` },
        { label: "5 · Only a new name", html: "<p>You tidy up the code and the plan says <i>1 to destroy, 1 to add</i>? It's the same thing with a new name. Tell Terra so:</p>" + code({})`
          moved {
            from = aws_s3_bucket.b
            to   = aws_s3_bucket.photos
          }
        ` + "<p>The plan should now say <b>0 to add, 0 to change, 0 to destroy</b>.</p>" },
      ])}
    </div>
    <div class="block"><h3 class="block-title">🗄️ Databases: the slow dance</h3>
      ${steps([
        "<b>Protect.</b> <code>prevent_destroy</code> in the code <b>and</b> <code>deletion_protection</code> in the cloud. Two belts.",
        "<b>Back up.</b> A fresh snapshot right before the change. And once a year: try whether restoring really works.",
        "<b>Read the plan word by word.</b> Search for <code># forces replacement</code> near anything with data.",
        "<b>Practise.</b> Restore the snapshot in a test account, and do the change there first.",
        "<b>Choose the time.</b> <code>apply_immediately = false</code> waits for the quiet hours at night.",
        "<b>Big version jump?</b> Build a second database, copy live, switch over (blue/green on RDS does that).",
      ])}
      <p><b>Tables and columns</b> don't belong in Terraform. Use a migration tool (Flyway, Liquibase, Alembic) in the app's pipeline.</p>
    </div>
    <div class="block"><h3 class="block-title">⏪ “Undo, please!”</h3>
      <p>Terraform has no undo button. Going back means: <b>the old code, applied again</b> (<code>git revert</code>, plan, apply). That rebuilds things, but <b>it doesn't bring data back</b>. Only backups do that.</p>
    </div>
    <div class="note blue"><h4>🧾 Before a risky change</h4>${checklist("risky", [
      "The plan holds only what I expect",
      "No replacement on anything with data",
      "Backup made, restore tried",
      "I know how to go back, and how long that takes",
      "It's not Friday afternoon",
      "Somebody else is awake",
    ])}</div>
    ${quiz([
      { q: "You rename <code>aws_db_instance.db</code> to <code>.orders</code> in the code. Without a moved block…", opts: ["Terraform understands it", "Terraform wants to delete the database and create an empty one"], ok: 1, why: "For Terra, a new address is a new thing. <code>moved</code> explains it." },
      { q: "Old and new network must be swapped, and forty teams use it. How?", opts: ["One big change at night", "Expand, move, contract"], ok: 1, why: "Side by side first. Then nobody has to hurry." },
    ])}
    ${recap(["In place, replace, replace with data: know your drawer before you apply.", "New before old. Expand, move, contract. Small steps.", "Undo rebuilds things, but only backups bring data back."])}`,
  });

  TF.add({
    id: "inside", part: "pro", level: 4, minutes: 12,
    title: "Inside the machine",
    tag: "Open the lid: a core, a graph, and little programs that talk to each other.",
    html: () => `
    ${stage("inside", "Terra's clockwork", "start the gears")}
    <p>Terraform is really <b>two kinds of programs</b>. The <b>core</b> knows your files, the state and the graph, but it has never heard of AWS. The <b>providers</b> know AWS inside out, but nothing about your files. They talk over a small, fixed language.</p>
    ${sketch(880, 320, `
      <rect x="12" y="40" width="390" height="250" rx="20" class="thin" stroke-dasharray="8 7"/><text x="30" y="66" class="big">Core</text>
      ${[["📄 read HCL", 30, 86, "yellow"], ["🕸️ build graph", 212, 86, "pink"], ["📒 state", 30, 190, "blue"], ["⚖️ compare", 212, 190, "green"]].map(([t, x, y, c]) => `<rect x="${x}" y="${y}" width="166" height="76" rx="14" style="fill:var(--n-${c})" class="ink"/><text x="${x + 83}" y="${y + 46}" text-anchor="middle" class="on-n">${t}</text>`).join("")}
      <path d="M406 165 L520 165" class="thin" marker-end="url(#arr)"/><path d="M520 185 L410 185" class="thin" marker-end="url(#arr)"/><text x="463" y="148" text-anchor="middle" class="small">gRPC</text>
      ${[["🟠 aws", 60], ["🔵 azurerm", 140], ["🎲 random", 220]].map(([t, y]) => `<rect x="526" y="${y}" width="150" height="62" rx="14" style="fill:var(--n-purple)" class="ink"/><text x="601" y="${y + 38}" text-anchor="middle" class="on-n">${t}</text>`).join("")}
      <path d="M680 91 L760 91" class="thin" marker-end="url(#arr)"/><path d="M680 171 L760 171" class="thin" marker-end="url(#arr)"/><text x="720" y="78" text-anchor="middle" class="small">HTTPS</text>
      <text x="810" y="102" text-anchor="middle" style="font-size:38px">☁️</text><text x="810" y="182" text-anchor="middle" style="font-size:38px">☁️</text>
    `, "Each provider is its own program. If it crashes, the core notices, and stays alive.")}
    <div class="block"><h3 class="block-title">🎞️ One apply, in slow motion</h3>
      ${stepper({
        title: "What really happens", lang: "text", code: `
          load      read all *.tf files, join them
          init      start the provider programs
          schema    "which arguments do you know?"
          graph     who needs whom?
          refresh   ReadResource   → what's really there?
          plan      PlanResource   → what would change?
          confirm   yes / no
          apply     ApplyResource  → do it
          save      write the state, after each one`,
        steps: [
          { line: 1, note: "All <code>.tf</code> files in the folder become one configuration. Their order doesn't matter.", html: "<p style='font-size:2.6rem;margin:0'>📄📄📄 → 📘</p>" },
          { line: 2, note: "The core starts every provider as its own little program, and connects to it.", html: "<p style='font-size:2.6rem;margin:0'>🤖 ☎️ 🔌</p>" },
          { line: 3, note: "The provider sends its <b>schema</b>: all resources, arguments and types. That's why Terraform can find typos without the internet.", html: "<p style='font-size:2.6rem;margin:0'>📋</p>" },
          { line: 4, note: "References become arrows. Whatever has no open arrows may start: ten at a time.", html: "<p style='font-size:2.6rem;margin:0'>🕸️</p>" },
          { line: 5, note: "For everything in the state: “Hello provider, how does it look <b>now</b>?”", html: "<p style='font-size:2.6rem;margin:0'>🔭</p>" },
          { line: 6, note: "The core sends <b>old</b>, <b>wanted</b> and <b>your text</b>. The provider answers with what will come out, and what is <code>(known after apply)</code>. Provider says “must be replaced”? Then you see <code>-/+</code>.", html: "<p style='font-size:2.6rem;margin:0'>📒 ⚖️ 📘</p>" },
          { line: 7, note: "You read. You think. You type <code>yes</code>.", html: "<p style='font-size:2.6rem;margin:0'>🦫🤔</p>" },
          { line: 8, note: "Along the graph, the provider calls the cloud. The result must match the plan. Otherwise you see “Provider produced inconsistent result”: a bug in the provider, not in your code.", html: "<p style='font-size:2.6rem;margin:0'>🏗️</p>" },
          { line: 9, note: "After <b>each</b> resource the state is updated. That's why after a crash only little is missing.", html: "<p style='font-size:2.6rem;margin:0'>📒✍️</p>" },
        ],
      })}
    </div>
    <div class="block"><h3 class="block-title">❓ The mystery value: “unknown”</h3>
      <p>During a plan some values don't exist yet, like the ID of a bucket that hasn't been built. Terraform calculates with a placeholder, the <b>unknown</b>. Everything that touches it becomes unknown too: <code>"arn:\${unknown}/*"</code> → unknown.</p>
      <p>That's fine for arguments, but not for <code>count</code> and <code>for_each</code>: “How many should I build?” – “I'll tell you later” doesn't work. Now you know where that famous error message comes from!</p>
    </div>
    <div class="block"><h3 class="block-title">🛠️ Build your own provider</h3>
      <p>Does your company have an internal service with an API? A provider is a Go program with four functions per resource. This is the heart of one, written with the <b>Plugin Framework</b>:</p>
      ${code({ title: "pie_resource.go (shortened)", lang: "java" })`
        func (r *PieResource) Schema(ctx context.Context, req resource.SchemaRequest, resp *resource.SchemaResponse) {
          resp.Schema = schema.Schema{
            Attributes: map[string]schema.Attribute{
              "id":   schema.StringAttribute{ Computed: true },
              "kind": schema.StringAttribute{ Required: true,
                PlanModifiers: []planmodifier.String{ stringplanmodifier.RequiresReplace() } }, // -/+
              "slices": schema.Int64Attribute{ Optional: true },
            },
          }
        }

        func (r *PieResource) Create(ctx context.Context, req resource.CreateRequest, resp *resource.CreateResponse) {
          var plan PieModel
          resp.Diagnostics.Append(req.Plan.Get(ctx, &plan)...)
          if resp.Diagnostics.HasError() { return }

          pie, err := r.client.Bake(plan.Kind.ValueString())          // call your API
          if err != nil {
            resp.Diagnostics.AddError("The oven is broken", err.Error())
            return
          }
          plan.ID = types.StringValue(pie.ID)
          resp.Diagnostics.Append(resp.State.Set(ctx, &plan)...)       // into the state
        }
        // … and Read, Update, Delete in the same way
      `}
      <div class="grid g2">
        <div class="note green"><h4>👍 Worth it when…</h4><p>many teams use the same internal API, and it has create, read, update and delete.</p></div>
        <div class="note orange"><h4>🤏 Often enough</h4><p>The community provider <code>restapi</code>, an <code>http</code> data source, or a small script.</p></div>
      </div>
      <p>Providers can now offer six things: <b>resources</b>, <b>data sources</b>, <b>ephemeral resources</b>, <b>functions</b>, <b>actions</b> and <b>list resources</b> (for <code>terraform query</code>). Start from HashiCorp's <code>terraform-provider-scaffolding-framework</code> template.</p>
    </div>
    ${quiz([
      { q: "Who knows what an S3 bucket is?", opts: ["The core", "The AWS provider"], ok: 1, why: "The core only knows graphs, files and state." },
      { q: "Who decides that a change needs a replacement?", opts: ["The core guesses", "The provider, in its answer to the plan"], ok: 1, why: "<code>RequiresReplace()</code> in the schema. The provider knows what its cloud can change." },
    ])}
    ${recap(["Core = files, graph, state. Provider = knowledge about a service. They talk over gRPC.", "read → plan → apply per resource; the state is saved after each one.", "“Unknown” is a placeholder for values that are born during the apply."])}`,
  });

  TF.add({
    id: "scale", part: "pro", level: 4, minutes: 10,
    title: "Big, fast & many teams",
    tag: "When a plan takes 25 minutes, people stop reading it.",
    html: () => `
    ${stage("scale", "Robots at work", "send more robots")}
    <p>With 50 resources everything is quick. With 5,000 in one state, Terraform asks the cloud 5,000 times “how are you?”, at <b>every</b> plan. Ten at a time. And the cloud eventually says: “Please, not so many questions!”</p>
    <div class="block"><h3 class="block-title">🎚️ Where does the time go?</h3>${lab("speed", "Tune the plan", "Move the sliders and watch the clock.")}</div>
    <div class="block"><h3 class="block-title">🪜 Make it quick, in this order</h3>
      ${steps([
        "<b>Split the state.</b> By far the best cure. Ten small plans instead of one big one, and a smaller blast radius for free. See {{ch:structure}}.",
        "<b>Cache the providers.</b> <code>TF_PLUGIN_CACHE_DIR</code>, and cache that folder in the pipeline. The AWS provider alone is several hundred megabytes.",
        "<b>Plan only what changed.</b> If only <code>live/prod/network</code> was touched, don't plan the other 39 folders.",
        "<b>More at once:</b> <code>-parallelism=30</code>. Helps until the cloud starts to brake.",
        "<b>Skip the questions:</b> <code>-refresh=false</code> for a quick look. But then you don't see drift! Never as the normal case in production. New in 1.17: <code>-minimal-refresh</code>, a middle way that asks only about the things your change touches.",
        "<b>Fewer slow data sources.</b> Some take seconds, and they run at every plan.",
      ])}
    </div>
    <div class="block"><h3 class="block-title">🧯 “Rate exceeded”</h3>
      <p>Clouds limit how many questions you may ask per second, usually per account and region, and shared by <b>everybody</b>: your pipelines, monitoring, the console. Providers wait and try again by themselves. If it still hurts: <b>less</b> parallelism, smaller states, not everything at 9 o'clock.</p>
    </div>
    <div class="block"><h3 class="block-title">🏢 Forty teams, one company</h3>
      ${sketch(860, 270, `
        ${[["🌐 Platform team", "networks, accounts, pipelines", 20, "blue"], ["📦 Modules", "tested, versioned kits", 300, "yellow"], ["👩‍💻 Product teams", "their own small states", 580, "green"]].map(([t, s, x, c]) => `<rect x="${x}" y="40" width="250" height="90" rx="16" style="fill:var(--n-${c})" class="ink"/><text x="${x + 125}" y="80" text-anchor="middle" class="on-n big">${t}</text><text x="${x + 125}" y="108" text-anchor="middle" class="on-n small">${s}</text>`).join("")}
        <path d="M272 85 L296 85" class="thin" marker-end="url(#arr)"/><path d="M552 85 L576 85" class="thin" marker-end="url(#arr)"/>
        <rect x="20" y="176" width="810" height="66" rx="16" class="thin" stroke-dasharray="8 7"/><text x="425" y="216" text-anchor="middle" class="small">🚦 the same policies, checks and pipeline for everybody</text>
      `, "A “paved road”: the good way is also the easy way.")}
      ${table(["Question", "Small team", "Many teams"], [
        ["Where's the code?", "one repository", "one per team, shared modules apart"],
        ["Who may apply?", "everybody, after a review", "each team only its own states"],
        ["Versions", "update together", "a bot (Renovate, Dependabot) opens pull requests"],
        ["New environment", "copy a folder", "a template or portal, ready in minutes"],
        ["Rules", "checklist in the PR", "policy as code"],
      ])}
    </div>
    <div class="block"><h3 class="block-title">🤖 And AI helpers?</h3>
      <p>They write HCL quickly, and sometimes invent arguments that don't exist, or know only old versions. Treat them like a fast new colleague: <code>validate</code>, scan, plan, and a <b>human</b> reads the plan. HashiCorp's <b>Terraform MCP server</b> lets them look things up in the real Registry. And never give an AI a role that may write to production by itself.</p>
    </div>
    ${quiz([
      { q: "A plan takes 20 minutes. What helps most?", opts: ["A faster laptop", "Splitting the state"], ok: 1, why: "The time is spent asking the cloud. Ask fewer questions." },
      { q: "With <code>-parallelism=100</code> everything gets slower. Why?", opts: ["A bug", "The cloud limits the requests, and Terraform has to wait and repeat"], ok: 1, why: "More robots in front of the same counter only make a longer queue." },
    ])}
    ${recap(["Big states are slow and risky. Split first, tune later.", "Cache providers, plan only what changed, respect rate limits.", "Many teams need a paved road: modules, one pipeline, shared policies."])}`,
  });
})();
