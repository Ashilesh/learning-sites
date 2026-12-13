/* Part 6 · Keeping it safe — secrets, security, policy, testing */
(function () {
  const { stage, eli5, flips, table, quiz, recap, term, comic, flow, sketch, steps, seq, tabs, dodont, lab, stepper, deeper, checklist } = TF;

  TF.add({
    id: "secrets", part: "safe", level: 2, minutes: 12,
    title: "Secrets that stay secret",
    tag: "Hiding a password on the screen is not the same as hiding it.",
    html: () => `
    <div class="split">
      <div>
        <p>Remember Terra's notebook, the <b>state</b>? She writes down <i>everything</i> she knows, so that she can compare later. Also passwords. In clear, readable text.</p>
        <p>So there are three places where a secret can leak: your <b>code</b> (and Git, which never forgets), the <b>screen</b> (and the pipeline's logs), and the <b>state</b>.</p>
      </div>
      ${stage("secrets", "The leaky pipe", "turn on one protection after another")}
    </div>
    ${eli5("You tell a friend a secret. If they <b>write it in their diary</b>, anybody who finds the diary knows it. Putting a sticker over the page (that's <code>sensitive</code>) helps a little. Best of all: a friend who uses the secret and then <b>forgets</b> it. That's <code>ephemeral</code>.", "🤫")}
    <div class="block"><h3 class="block-title">🪜 The ladder of secrecy</h3>
      ${table(["Way", "in Git", "on the screen", "in the state"], [
        ["1 · <code>password = \"pie123\"</code>", { c: "no", t: "leaks 😱" }, { c: "no", t: "leaks" }, { c: "no", t: "leaks" }],
        ["2 · a variable from outside", { c: "yes", t: "safe" }, { c: "no", t: "leaks" }, { c: "no", t: "leaks" }],
        ["3 · plus <code>sensitive = true</code>", { c: "yes", t: "safe" }, { c: "yes", t: "hidden" }, { c: "no", t: "still inside!" }],
        ["4 · <code>ephemeral</code> + write-only argument", { c: "yes", t: "safe" }, { c: "yes", t: "hidden" }, { c: "yes", t: "never written ⭐" }],
        ["5 · the cloud makes it itself", { c: "yes", t: "safe" }, { c: "yes", t: "never seen" }, { c: "yes", t: "never seen ⭐⭐" }],
        ["6 · no secret at all (roles, identities)", { c: "yes", t: "nothing to leak" }, { c: "yes", t: "nothing" }, { c: "yes", t: "nothing 🏆" }],
      ])}
    </div>
    <div class="block"><h3 class="block-title">🕵️ Find the leaks</h3>${lab("leaks", "Olive's inspection", "Tap every line where a secret escapes. There are five.")}</div>
    <div class="block"><h3 class="block-title">🫥 Ephemeral values and write-only arguments</h3>
      <p>Since Terraform <b>1.10</b> there are values that exist only while Terraform is running. Since <b>1.11</b> some resources have <b>write-only</b> arguments: their names end in <code>_wo</code>. Together they let a password pass through without being written down anywhere.</p>
      ${code({ title: "a password nobody writes down" })`
        ephemeral "random_password" "db" {        # made now, forgotten afterwards
          length = 24
        }

        resource "aws_secretsmanager_secret" "db" {
          name = "pie/db"
        }

        resource "aws_secretsmanager_secret_version" "db" {
          secret_id                = aws_secretsmanager_secret.db.id
          secret_string_wo         = ephemeral.random_password.db.result
          secret_string_wo_version = 1            # make this 2 for a new password
        }

        ephemeral "aws_secretsmanager_secret_version" "db" {   # read it back, secretly
          secret_id = aws_secretsmanager_secret_version.db.secret_id
        }

        resource "aws_db_instance" "orders" {
          # …
          password_wo         = ephemeral.aws_secretsmanager_secret_version.db.secret_string
          password_wo_version = 1
        }
      `}
      <p><b>Why the version number?</b> Terraform can't compare what it never wrote down. So you tell it: “the number changed, please send the password again.”</p>
      ${sketch(800, 190, `
        <rect x="10" y="50" width="150" height="86" rx="14" style="fill:var(--n-yellow)" class="ink"/><text x="85" y="88" text-anchor="middle" style="font-size:28px">🎲</text><text x="85" y="120" text-anchor="middle" class="on-n">ephemeral</text>
        <path d="M164 92 L306 92" class="thin" marker-end="url(#arr)"/><text x="234" y="80" text-anchor="middle" class="small">in memory only</text>
        <rect x="312" y="50" width="170" height="86" rx="14" style="fill:var(--n-purple)" class="ink"/><text x="397" y="88" text-anchor="middle" style="font-size:28px">🤖</text><text x="397" y="120" text-anchor="middle" class="on-n">password_wo</text>
        <path d="M486 92 L626 92" class="thin" marker-end="url(#arr)"/>
        <rect x="632" y="50" width="150" height="86" rx="14" style="fill:var(--n-blue)" class="ink"/><text x="707" y="88" text-anchor="middle" style="font-size:28px">🗄️</text><text x="707" y="120" text-anchor="middle" class="on-n">database</text>
        <path d="M397 140 L397 172" class="thin" stroke-dasharray="5 5"/><text x="410" y="176" class="small">📒 state: “version 1”. No password.</text>
      `, "The notebook only knows that there is a password, and its version number.")}
    </div>
    <div class="block"><h3 class="block-title">🏦 Where the secrets should live</h3>
      ${tabs([
        { label: "☁️ The cloud makes it", html: "<p>The shortest and best way for databases on AWS:</p>" + code({})`
          resource "aws_db_instance" "orders" {
            username                    = "pie"
            manage_master_user_password = true   # created and rotated inside AWS
          }
        ` },
        { label: "🔐 Vault", html: "<p>Vault can create a login that is only valid for an hour. Read it as an <b>ephemeral</b> resource:</p>" + code({})`
          ephemeral "vault_kv_secret_v2" "stripe" {
            mount = "secret"
            name  = "pie/stripe"
          }
          provider "stripe" {
            api_key = ephemeral.vault_kv_secret_v2.stripe.data["key"]
          }
        ` },
        { label: "🟢 Google", html: code({})`
          resource "google_secret_manager_secret_version" "db" {
            secret                 = google_secret_manager_secret.db.id
            secret_data_wo         = var.db_password     # an ephemeral variable
            secret_data_wo_version = "1"
          }
        ` },
        { label: "⌨️ Environment", html: "<p>Good enough for small things. The variable is never in a file:</p>" + code({ lang: "sh", title: "terminal" })`
          $ read -s TF_VAR_db_password && export TF_VAR_db_password
          $ terraform apply
        ` + code({})`
          variable "db_password" {
            type      = string
            sensitive = true
            ephemeral = true       # may only be used where nothing is written down
          }
        ` },
      ])}
    </div>
    <div class="note red"><h4>🚨 A secret got into Git. What now?</h4><p><b>Change the secret first.</b> Right now. Deleting the line doesn't help: it stays in the history, and bots find keys on GitHub within minutes. Then clean up, and switch on <b>secret scanning</b> so it can't happen again.</p></div>
    ${dodont(["Encrypt the state and let few people read it", "Prefer roles and managed identities: nothing to steal", "Put <code>*.tfvars</code> with secrets and <code>*.tfstate</code> into <code>.gitignore</code>"], ["Trust <code>sensitive = true</code> to protect the state", "Print secrets as outputs “just to check”", "Use <code>nonsensitive()</code> to silence an error"])}
    ${quiz([
      { q: "What does <code>sensitive = true</code> do?", opts: ["Encrypts the value in the state", "Hides it in the terminal. In the state it's still readable"], ok: 1, why: "It's a sticker, not a safe." },
      { q: "How do you send a new write-only password?", opts: ["Just change the value", "Also raise the <code>_wo_version</code> number"], ok: 1, why: "Terraform never stored the old one, so it can't see a difference. The number tells it." },
    ])}
    ${recap(["Secrets leak in three places: code, screen, state.", "<code>sensitive</code> hides. <code>ephemeral</code> + <code>_wo</code> forget. The cloud making its own password is even better.", "The best secret is no secret: use identities and roles."])}`,
  });

  TF.add({
    id: "security", part: "safe", level: 3, minutes: 11,
    title: "Locking the castle",
    tag: "Terraform holds the keys to everything. So we guard Terraform too.",
    html: () => `
    ${stage("security", "Walls around Terra", "raise the walls")}
    <p>Whoever controls your Terraform controls your cloud. It can create, read and delete everything. So don't only ask “is the house safe?”, but also <span class="hl">“is the builder safe?”</span></p>
    <div class="block"><h3 class="block-title">🎫 Wall 1 · No keys under the doormat: OIDC</h3>
      <p>Pipelines used to have a permanent cloud key. If it was stolen, the thief could use it for years. With <b>OIDC</b> the pipeline shows a <b>signed ID card</b> and gets a key that melts after an hour.</p>
      ${seq({ title: "A key that melts", actors: [{ e: "🐙", n: "Pipeline", c: "var(--n-purple)" }, { e: "🪪", n: "GitHub", c: "var(--n-yellow)" }, { e: "🟠", n: "AWS", c: "var(--n-orange)" }],
        steps: [
          { f: 0, t: 1, l: "who am I?", n: "The job asks GitHub for an ID card." },
          { f: 1, t: 0, l: "signed ID: repo pies, branch main", n: "The card says which repository and branch the job comes from. Nobody can fake it." },
          { f: 0, t: 2, l: "here's my card", n: "The job shows it to AWS." },
          { at: 2, l: "check signature + repo", n: "AWS trusts cards from GitHub, but only for <b>this</b> repository." },
          { f: 2, t: 0, l: "key, valid 1 hour", n: "Nothing is stored anywhere, so there is nothing to steal tomorrow.", c: "var(--n-green)" },
        ] })}
      ${code({ title: "trust only our repo's main branch" })`
        data "aws_iam_policy_document" "github" {
          statement {
            actions = ["sts:AssumeRoleWithWebIdentity"]
            principals {
              type        = "Federated"
              identifiers = [aws_iam_openid_connect_provider.github.arn]
            }
            condition {
              test     = "StringEquals"
              variable = "token.actions.githubusercontent.com:aud"
              values   = ["sts.amazonaws.com"]
            }
            condition {                                # forget this, and ANY repo on GitHub gets in
              test     = "StringEquals"
              variable = "token.actions.githubusercontent.com:sub"
              values   = ["repo:pie-lodge/infra:ref:refs/heads/main"]
            }
          }
        }
      `}
    </div>
    <div class="block"><h3 class="block-title">🧤 Wall 2 · Small hands</h3>
      <div class="grid g2">
        <div class="card"><span class="e">👀</span><h4>Two roles</h4><p>Pull requests plan with a <b>read-only</b> role. Only the main branch, after a review, may use the role that <b>writes</b>.</p></div>
        <div class="card"><span class="e">🧱</span><h4>One role per state</h4><p>The pipeline for the network can't touch the database. Small state, small role.</p></div>
        <div class="card"><span class="e">🚧</span><h4>A ceiling</h4><p>Permission boundaries, SCPs (AWS), Azure Policy or Organisation Policies (Google) set limits that even an admin role can't break.</p></div>
        <div class="card"><span class="e">🙅</span><h4>Humans only look</h4><p>Nobody needs write access in the production console every day. A “break glass” account is there for emergencies, with an alarm.</p></div>
      </div>
      <div class="note red"><h4>⚠️ “It's only a plan”</h4><p>A plan is <b>not</b> harmless. It runs provider code and <code>external</code> data sources, and it reads the state. If strangers can open pull requests, don't let a plan run automatically with real credentials.</p></div>
    </div>
    <div class="block"><h3 class="block-title">📒 Wall 3 · Guard the notebook</h3>
      ${checklist("state-wall", [
        "Remote backend, encrypted, with <b>versioning</b> for backups",
        "Public access blocked, only the pipeline and two or three people may read",
        "Access logs switched on",
        "Dev and prod states in different accounts",
        "No state file in Git. Ever",
      ])}
    </div>
    <div class="block"><h3 class="block-title">📦 Wall 4 · Trust, but check, what you download</h3>
      ${flips([
        { e: "🔏", t: "Lock file", c: "var(--n-yellow)", back: "<p><code>.terraform.lock.hcl</code> holds fingerprints of every provider. Commit it. A swapped plugin won't start.</p>" },
        { e: "📌", t: "Pin modules", c: "var(--n-blue)", back: "<p>A registry version, or a Git <b>commit hash</b>: <code>?ref=3f2a9c…</code>. A tag can be moved to other code, a hash can't.</p>" },
        { e: "🏅", t: "Look at the badge", c: "var(--n-green)", back: "<p><b>Official</b> and <b>Partner</b> providers are checked. For community ones: who wrote it, how often is it updated, do you read the code?</p>" },
        { e: "🏪", t: "Your own shop", c: "var(--n-pink)", back: "<p>Companies use a private registry or a provider mirror. Only approved versions are on the shelf.</p>" },
      ])}
    </div>
    <div class="block"><h3 class="block-title">🔍 Wall 5 · Machines that read your code</h3>
      ${table(["Tool", "Finds"], [
        ["<b>Trivy</b> (<code>trivy config .</code>)", "Open buckets, missing encryption, open ports. It took over from tfsec"],
        ["<b>Checkov</b>", "More than a thousand rules, also reads plans"],
        ["<b>TFLint</b>", "Mistakes and bad style, such as a machine type that doesn't exist"],
        ["<b>gitleaks</b>, GitHub secret scanning", "Passwords and keys in code and history"],
      ])}
      ${code({ title: "scan before you push", lang: "sh", out: `main.tf (terraform)
Failures: 2 (HIGH: 1, CRITICAL: 1)

AVD-AWS-0107 (CRITICAL): Security group rule allows ingress from public internet.
 main.tf:14   cidr_blocks = ["0.0.0.0/0"]   # port 22

AVD-AWS-0132 (HIGH): Bucket does not encrypt data with a customer managed key.` })`
        $ trivy config .
      `}
    </div>
    <div class="block"><h3 class="block-title">🏰 And the things you build?</h3>
      ${dodont(["Databases and servers in <b>private</b> subnets", "Encrypt disks, buckets and backups", "SSH closed to the world. Use Session Manager, Bastion or IAP", "<code>prevent_destroy</code> and <code>deletion_protection</code> on data"], ["<code>0.0.0.0/0</code> on port 22, 3389 or 5432", "<code>Action = \"*\"</code> with <code>Resource = \"*\"</code>", "Public buckets “only for today”"])}
    </div>
    ${quiz([
      { q: "Why is OIDC better than a key stored in the pipeline?", opts: ["It's faster", "Nothing permanent exists that could be stolen"], ok: 1, why: "The key is made for one job, and dies soon after." },
      { q: "A stranger opens a pull request in your public repository. The plan should…", opts: ["run automatically, it's only a plan", "wait until somebody has read the change"], ok: 1, why: "A plan executes code, with your credentials nearby." },
    ])}
    ${recap(["Guard the builder: short-lived keys, small roles, read-only plans.", "Protect the state like a password safe.", "Lock versions, scan code, and keep databases away from the internet."])}
    ${deeper([["The Security Sketchbook", "../security/index.html"]])}`,
  });

  TF.add({
    id: "policy", part: "safe", level: 3, minutes: 10,
    title: "Policy as code: the friendly guard",
    tag: "“No public buckets” shouldn't be a page in a wiki. It should be a gate.",
    html: () => `
    <div class="split">
      <div>
        <p>A company has rules: no open databases, only in Europe, everything has an owner tag. Olive can check that in every review. But Olive gets tired, and she's on holiday in July.</p>
        <p><b>Policy as code</b> writes the rules down so that a machine checks every plan, <span class="hl">after the plan and before the apply</span>.</p>
      </div>
      ${stage("policy", "The gate", "send some plans through")}
    </div>
    ${flow([
      { e: "📝", t: "plan", s: "what would change?", c: "var(--n-blue)", a: "→" },
      { e: "🚦", t: "policies", s: "is that allowed?", c: "var(--n-yellow)", a: "→" },
      { e: "👩‍⚖️", t: "people", s: "is it a good idea?", c: "var(--n-pink)", a: "→" },
      { e: "🏗️", t: "apply", s: "go", c: "var(--n-green)" },
    ], "Machines check the rules, so that people can think about the idea.")}
    <div class="block"><h3 class="block-title">🧪 Be the gate</h3>${lab("gate", "Write rules, then send plans through", "Switch the rules on and off and see which plans still pass.")}</div>
    <div class="block"><h3 class="block-title">🗣️ Three languages for rules</h3>
      ${tabs([
        { label: "🆕 Terraform Policy", html: "<p>Built right into Terraform since <b>1.17</b>. You write it in HCL, which you already know.</p>" + code({ title: "storage.policy.hcl" })`
          policy {
            required_providers {
              aws = { source = "hashicorp/aws", version = "~> 6.0" }
            }
          }

          resource_policy "aws_s3_bucket" "owner_tag" {
            operations        = ["create", "update"]
            enforcement_level = "mandatory"

            enforce {
              condition     = can(attrs.tags["Owner"])
              error_message = "Every bucket needs an Owner tag."
            }
          }

          resource_policy "aws_ebs_volume" "no_shrinking" {
            operations        = ["update"]
            enforcement_level = "mandatory_overridable"

            enforce {
              condition     = attrs.size >= prior_attrs.size
              error_message = "Disks may grow, but never shrink."
            }
          }
        ` + code({ title: "terminal", lang: "sh" })`
          $ tfpolicy test                         # rules have tests too
          $ terraform plan -policies=./policies
        ` },
        { label: "🦎 OPA / Rego", html: "<p>Open source, works for Kubernetes and others too. <b>Conftest</b> runs it over a plan in JSON.</p>" + rego`
          package main
          import rego.v1

          deny contains msg if {
            some change in input.resource_changes
            change.type == "aws_s3_bucket"
            "create" in change.change.actions
            not change.change.after.tags.Owner
            msg := sprintf("%s needs an Owner tag", [change.address])
          }
        ` + code({ title: "terminal", lang: "sh" })`
          $ terraform plan -out=tfplan
          $ terraform show -json tfplan > plan.json
          $ conftest test plan.json
        ` },
        { label: "🛡️ Sentinel", html: "<p>HashiCorp's older language, in HCP Terraform and Enterprise. You'll still meet it in many companies.</p>" + code({ title: "owner.sentinel", lang: "text" })`
          import "tfplan/v2" as tfplan

          buckets = filter tfplan.resource_changes as _, rc {
            rc.type is "aws_s3_bucket" and rc.change.actions contains "create"
          }

          main = rule {
            all buckets as _, b { b.change.after.tags.Owner else "" is not "" }
          }
        ` },
      ])}
    </div>
    <div class="block"><h3 class="block-title">🚥 How strict?</h3>
      <div class="grid g3">
        <div class="note green"><h4>💬 Advisory</h4><p>“Hm, are you sure?” A warning. The apply goes on. Start <b>every</b> new rule like this.</p></div>
        <div class="note"><h4>✋ Overridable</h4><p>“Stop, unless somebody with the right role says yes.” With their name in the log.</p></div>
        <div class="note red"><h4>⛔ Mandatory</h4><p>“No.” Only for the few things that are never right.</p></div>
      </div>
    </div>
    <div class="block"><h3 class="block-title">🎯 Good first rules</h3>
      ${checklist("first-rules", [
        "No storage is public",
        "Databases and SSH are never open to <code>0.0.0.0/0</code>",
        "Everything has <code>Owner</code> and <code>Env</code> tags",
        "Only approved regions",
        "In dev: no giant machines",
        "Nobody deletes a database without an extra yes",
      ])}
      <p>Write error messages that <b>help</b>: not “Policy 47 failed”, but “Every bucket needs an Owner tag, for example <code>Owner = \"team-pies\"</code>”.</p>
    </div>
    ${quiz([
      { q: "When do policies run?", opts: ["After the apply", "Between plan and apply"], ok: 1, why: "The plan shows the future. That's the perfect moment to say no." },
      { q: "You bring in a new rule. 40 projects break it today. How do you begin?", opts: ["Mandatory, they'll learn", "Advisory first, then get stricter"], ok: 1, why: "Show the problem, give people time, then close the gate." },
    ])}
    ${recap(["Rules as code check every plan, and never go on holiday.", "Terraform Policy (HCL, 1.17+), OPA/Rego or Sentinel.", "Begin with warnings. Explain in every message how to fix it."])}`,
  });

  TF.add({
    id: "testing", part: "safe", level: 3, minutes: 12,
    title: "Testing your blueprints",
    tag: "From “is it spelled right?” in one second to “does it really run?” in ten minutes.",
    html: () => `
    ${stage("testing", "The test pyramid", "stack it from the bottom")}
    <p>You taste the sauce <b>while</b> cooking, not only when the guests are there. Tests for Terraform come in floors: at the bottom quick and free, at the top slow and real. Do <b>many</b> at the bottom, and <b>few</b> at the top.</p>
    ${table(["Floor", "Question", "Takes", "Cloud?"], [
      ["5 · <code>terraform test</code> with apply", "Does it really work?", "minutes", { c: "mid", t: "yes, costs a bit" }],
      ["4 · <code>terraform test</code> with plan or mocks", "Does the module decide correctly?", "seconds", { c: "yes", t: "no (with mocks)" }],
      ["3 · Scanners and policies", "Is it safe?", "seconds", { c: "yes", t: "no" }],
      ["2 · <code>tflint</code>", "Does that machine type exist?", "seconds", { c: "yes", t: "no" }],
      ["1 · <code>fmt -check</code>, <code>validate</code>", "Is it spelled right?", "1 second", { c: "yes", t: "no" }],
    ])}
    <div class="block"><h3 class="block-title">🧷 Checks inside the code</h3>
      <p>Four helpers, and each one speaks up at another moment:</p>
      ${tabs([
        { label: "validation", html: "<p>Checks the <b>order</b>, before anything begins.</p>" + code({})`
          variable "copies" {
            type = number
            validation {
              condition     = var.copies >= 1 && var.copies <= 20
              error_message = "Between 1 and 20 copies, please."
            }
          }
        ` },
        { label: "precondition", html: "<p>Checks what must be true <b>before</b> this one resource is built.</p>" + code({})`
          resource "aws_instance" "oven" {
            ami           = data.aws_ami.base.id
            instance_type = "t4g.small"
            lifecycle {
              precondition {
                condition     = data.aws_ami.base.architecture == "arm64"
                error_message = "t4g machines need an arm64 image."
              }
            }
          }
        ` },
        { label: "postcondition", html: "<p>Checks the <b>result</b>. If it's wrong, everything after it stops.</p>" + code({})`
          data "aws_vpc" "main" {
            tags = { Name = "pie-prod" }
            lifecycle {
              postcondition {
                condition     = self.enable_dns_support
                error_message = "This network has DNS switched off."
              }
            }
          }
        ` },
        { label: "check", html: "<p>Looks at the whole thing <b>at the end</b>. Only warns, never stops.</p>" + code({})`
          check "shop_is_open" {
            data "http" "shop" {
              url = "https://\${cloudflare_dns_record.shop.name}"
            }
            assert {
              condition     = data.http.shop.status_code == 200
              error_message = "The shop doesn't answer!"
            }
          }
        ` },
      ])}
    </div>
    <div class="block"><h3 class="block-title">🧪 <code>terraform test</code></h3>
      <p>Built in since <b>1.6</b>. A test file ends in <code>.tftest.hcl</code>. Every <code>run</code> block is one little story: <i>given</i> these inputs, <i>I expect</i> this.</p>
      ${stepper({
        title: "Read a test file", code: `
          mock_provider "aws" {}

          variables {
            image = "ghcr.io/pie-lodge/shop:1.4.2"
          }

          run "dev_is_small" {
            command = plan
            variables { env = "dev" }
            assert {
              condition     = aws_ecs_service.shop.desired_count == 1
              error_message = "dev should run one copy"
            }
          }

          run "says_no_to_latest" {
            command = plan
            variables {
              env   = "dev"
              image = "ghcr.io/pie-lodge/shop:latest"
            }
            expect_failures = [var.image]
          }`,
        steps: [
          { line: 1, note: "A <b>mock</b>: a pretend AWS. No account, no money, no waiting. (1.7+)", html: "<p style='font-size:2.6rem;margin:0'>🎭</p>" },
          { lines: [3, 4, 5], note: "Inputs for all the stories in this file.", html: "<p style='font-size:2.6rem;margin:0'>📥</p>" },
          { lines: [7, 8, 9], note: "Story one: in dev. <code>command = plan</code> only looks at the plan. Without it, <b>apply</b> is the default, and real things get built!", html: "<p style='font-size:2.6rem;margin:0'>🔎</p>" },
          { lines: [10, 11, 12, 13], note: "I expect exactly one copy. If not, the message appears.", html: "<p style='font-size:2.6rem;margin:0'>✅</p>" },
          { lines: [16, 17, 18, 19, 20, 21], note: "Story two: somebody uses <code>:latest</code>.", html: "<p style='font-size:2.6rem;margin:0'>😈</p>" },
          { line: 22, note: "And we <b>want</b> that to fail, at the variable's validation. A test that the guard really guards.", html: "<p style='font-size:2.6rem;margin:0'>🛡️</p>" },
        ],
      })}
      ${code({ title: "run it", lang: "sh", out: `tests/shop.tftest.hcl... in progress
  run "dev_is_small"... pass
  run "says_no_to_latest"... pass
tests/shop.tftest.hcl... tearing down
tests/shop.tftest.hcl... pass

Success! 2 passed, 0 failed.` })`
        $ terraform test
      `}
    </div>
    <div class="block"><h3 class="block-title">🌍 One real test</h3>
      <p>Mocks can't tell you whether AWS accepts your idea. So once a night, build the module for real in a test account, knock on the door, and tear it down again.</p>
      ${code({ title: "tests/real.tftest.hcl" })`
        run "build" {
          # no command = apply: really builds it
          variables { env = "dev" }
        }

        run "knock" {
          command = plan
          module { source = "./tests/http" }        # a tiny helper module
          variables { url = run.build.url }          # output of the first run
          assert {
            condition     = data.http.knock.status_code == 200
            error_message = "Nobody opened the door."
          }
        }
        # afterwards Terraform destroys everything by itself
      `}
      <p>If you prefer Go: <b>Terratest</b> does the same with real Go code, and can check even more. Most teams today begin with <code>terraform test</code>.</p>
    </div>
    <div class="block"><h3 class="block-title">🪝 Before every commit</h3>
      ${code({ title: ".pre-commit-config.yaml", lang: "yaml" })`
        repos:
          - repo: https://github.com/antonbabenko/pre-commit-terraform
            rev: v1.110.0         # use the newest one
            hooks:
              - id: terraform_fmt
              - id: terraform_validate
              - id: terraform_tflint
              - id: terraform_trivy
              - id: terraform_docs
      `}
    </div>
    ${quiz([
      { q: "A <code>run</code> block without <code>command</code>…", opts: ["only plans", "applies: it builds real things"], ok: 1, why: "apply is the default. Then it destroys them again at the end." },
      { q: "You want a warning when the website is down, but the apply must go on.", opts: ["<code>postcondition</code>", "<code>check</code>"], ok: 1, why: "check only warns. A postcondition stops everything." },
    ])}
    ${recap(["Many quick checks at the bottom, few real tests at the top.", "validation → precondition → postcondition → check: four moments to speak up.", "<code>terraform test</code> with mocks is free. A nightly real run catches the rest."])}`,
  });
})();
