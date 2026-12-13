/* Bonus — cheatsheet, recipes, glossary, big-quiz */
(function () {
  const { table, quiz, stage, term, deeper, recap, tabs } = TF;

  TF.add({
    id: "cheatsheet", part: "bonus", num: null, level: 1, minutes: 6,
    title: "Cheat sheet",
    tag: "Everything you look up again and again, on one page.",
    html: () => `
    <div class="grid g2">
      <div><h3>🔁 Every day</h3>${sh`
        $ terraform init                 # get plugins, connect the state
        $ terraform fmt -recursive       # tidy up
        $ terraform validate             # spelled right?
        $ terraform plan -out=tfplan     # look, and save the plan
        $ terraform apply tfplan         # build exactly that
        $ terraform output -raw url      # one value, no quotes
        $ terraform destroy              # everything gone (careful!)`}</div>
      <div><h3>🎚️ Plan & apply, special</h3>${sh`
        $ terraform plan -refresh-only           # only show drift
        $ terraform plan -detailed-exitcode      # 0 same, 1 error, 2 changes
        $ terraform apply -replace='aws_instance.web["anna"]'
        $ terraform apply -target=module.network # emergencies only
        $ terraform apply -var-file=prod.tfvars
        $ terraform apply -invoke=action.aws_lambda_invoke.warm_up
        $ terraform plan -generate-config-out=new.tf  # for import blocks`}</div>
      <div><h3>📒 State</h3>${sh`
        $ terraform state list
        $ terraform state show aws_s3_bucket.photos
        $ terraform state mv OLD NEW         # better: a moved block
        $ terraform state rm ADDRESS         # better: a removed block
        $ terraform state pull > backup.tfstate
        $ terraform force-unlock LOCK_ID     # ask first!
        $ terraform init -migrate-state      # new backend`}</div>
      <div><h3>🔬 Look inside</h3>${sh`
        $ terraform console                  # try expressions
        $ terraform show -json tfplan | jq
        $ terraform graph | dot -Tsvg > g.svg
        $ terraform providers                # who needs which plug?
        $ terraform version
        $ terraform test
        $ TF_LOG=DEBUG terraform plan`}</div>
    </div>
    <div class="block"><h3 class="block-title">🧱 All blocks on one page</h3>
      ${code({ title: "everything.tf" })`
        terraform {
          required_version = "~> 1.15"
          required_providers { aws = { source = "hashicorp/aws", version = "~> 6.0" } }
          backend "s3" { }                         # or: cloud { }
        }
        provider "aws" { region = "eu-west-1" }    # alias = "us" for a second one

        variable "env"  { type = string }
        locals          { name = "pie-\${var.env}" }
        data "aws_region" "now" { }                # look
        resource "aws_s3_bucket" "photos" { }      # build
        ephemeral "random_password" "p" { length = 20 }   # use and forget
        module "net"    { source = "./modules/net" }
        output "bucket" { value = aws_s3_bucket.photos.id }

        moved   { 
          from = aws_s3_bucket.a
          to   = aws_s3_bucket.photos
        }
        import  {
          to = aws_s3_bucket.photos
          id = "pie-photos"
        }
        removed {
          from = aws_s3_bucket.old
          lifecycle { destroy = false }
        }
        check "open" {
          assert {
            condition     = true
            error_message = "…"
          }
        }
        action "aws_lambda_invoke" "x" {
          config { function_name = "warm-up" }
        }
      `}
    </div>
    <div class="grid g2">
      <div><h3>🧮 Expressions</h3>${hcl`
        var.env == "prod" ? 3 : 1               # if
        [for s in var.shops : upper(s)]         # list from list
        {for s in var.shops : s.id => s}        # map from list
        [for s in var.shops : s if s.open]      # only some
        aws_instance.web[*].id                  # all ids (count)
        values(aws_instance.web)[*].id          # all ids (for_each)
        try(var.a.b.c, "spare")                 # or plan B
        coalesce(var.name, "pie")               # first that isn't null
        "Hello \${var.name}"                     # text with a hole`}</div>
      <div><h3>🧰 Favourite functions</h3>${table(["Function", "Does"], [
        ["<code>merge(a, b)</code>", "joins maps, b wins"],
        ["<code>concat(a, b)</code>, <code>flatten()</code>", "joins / flattens lists"],
        ["<code>lookup(m, k, d)</code>", "from a map, with a spare"],
        ["<code>toset()</code>, <code>tomap()</code>", "changes the type"],
        ["<code>cidrsubnet(\"10.0.0.0/16\", 8, 1)</code>", "→ 10.0.1.0/24"],
        ["<code>jsonencode()</code>, <code>yamldecode()</code>", "there and back"],
        ["<code>templatefile(p, vars)</code>", "fills a template"],
        ["<code>file()</code>, <code>filebase64sha256()</code>", "content, fingerprint"],
        ["<code>can()</code>, <code>regex()</code>", "for validation"],
      ])}</div>
    </div>
    <div class="grid g2">
      <div><h3>🔣 Signs in a plan</h3>${table(["Sign", "Means"], [
        ["<code>+</code>", "will be built"], ["<code>~</code>", "will be changed in place"], ["<code>-</code>", "will be deleted ⚠️"],
        ["<code>-/+</code>", "deleted, then built anew ⚠️"], ["<code>+/-</code>", "built anew, then the old one deleted"], ["<code>&lt;=</code>", "will be read (data)"],
        ["<code>(known after apply)</code>", "doesn't exist yet"], ["<code># forces replacement</code>", "this line is to blame"],
      ])}</div>
      <div><h3>🥇 Which value wins?</h3>${table(["From weak to strong", ""], [
        ["1", "<code>default</code> in the variable"], ["2", "<code>TF_VAR_name</code> from the environment"], ["3", "<code>terraform.tfvars</code>"],
        ["4", "<code>*.auto.tfvars</code> (alphabetical)"], ["5", "<code>-var</code> and <code>-var-file</code>: the last one wins 🏆"],
      ])}
      <h3>🌱 Environment variables</h3>${table(["Variable", "For"], [
        ["<code>TF_VAR_x</code>", "value for variable x"], ["<code>TF_LOG</code>, <code>TF_LOG_PATH</code>", "logs"], ["<code>TF_PLUGIN_CACHE_DIR</code>", "share provider downloads"],
        ["<code>TF_IN_AUTOMATION</code>", "quieter output in pipelines"], ["<code>TF_CLI_ARGS_plan</code>", "extra flags, always"],
      ])}</div>
    </div>`,
  });

  TF.add({
    id: "recipes", part: "bonus", num: null, level: 3, minutes: 12,
    title: "The recipe book",
    tag: "Copy, paste, change two words. Small patterns you need all the time.",
    html: () => `
    <p>Every recipe is short, and every one solves a question that comes up in nearly every project.</p>
    ${[
      ["🔀", "Build it only sometimes", `resource "aws_nat_gateway" "main" {
  count         = var.enable_nat ? 1 : 0
  allocation_id = aws_eip.nat[0].id
  subnet_id     = aws_subnet.public["a"].id
}

output "nat_ip" {
  value = one(aws_nat_gateway.main[*].public_ip)   # the IP, or null
}`, "<code>one()</code> turns a list with zero or one entries into a value or null. No more index errors."],
      ["🧮", "Every combination of two lists", `locals {
  pairs = {
    for p in setproduct(["anna", "ben"], ["read", "write"]) :
    "\${p[0]}-\${p[1]}" => { user = p[0], right = p[1] }
  }
}

resource "terraform_data" "grant" {
  for_each = local.pairs
  input    = each.value       # grant["anna-read"], grant["anna-write"] …
}`, "<code>setproduct</code> builds all pairs, and the <code>for</code> gives each one a stable name."],
      ["🪆", "Flatten a nested map", `variable "teams" {
  default = {
    bakers  = { members = ["anna", "ben"] }
    drivers = { members = ["carl"] }
  }
}

locals {
  members = merge([
    for team, t in var.teams : {
      for m in t.members : "\${team}/\${m}" => { team = team, name = m }
    }
  ]...)
}
# { "bakers/anna" = {…}, "bakers/ben" = {…}, "drivers/carl" = {…} }`, "Two loops, then <code>merge([...]...)</code> joins the pieces. The most-wanted pattern of all."],
      ["🌐", "Subnets for all zones", `data "aws_availability_zones" "up" { state = "available" }

locals {
  zones = slice(data.aws_availability_zones.up.names, 0, 3)
}

resource "aws_subnet" "private" {
  for_each = { for i, z in local.zones : z => i }

  vpc_id            = aws_vpc.main.id
  availability_zone = each.key
  cidr_block        = cidrsubnet(aws_vpc.main.cidr_block, 8, each.value + 10)
}`, "No address typed by hand: <code>cidrsubnet</code> cuts the cake."],
      ["📄", "One YAML file, many things", `# users.yaml:  - { name: anna, admin: true }
#              - { name: ben,  admin: false }
locals {
  users = { for u in yamldecode(file("\${path.module}/users.yaml")) : u.name => u }
}

resource "aws_iam_user" "all" {
  for_each = local.users
  name     = each.key
}`, "Colleagues who don't know Terraform can edit the list."],
      ["🧱", "A block that repeats", `resource "aws_security_group" "web" {
  name = "web"
  dynamic "ingress" {
    for_each = { http = 80, https = 443 }
    content {
      description = ingress.key
      from_port   = ingress.value
      to_port     = ingress.value
      protocol    = "tcp"
      cidr_blocks = ["0.0.0.0/0"]
    }
  }
}`, "Good for lists that come from outside. With two fixed entries, just write two blocks."],
      ["🌍", "The same thing in two regions", `resource "aws_s3_bucket" "copy" {
  for_each = toset(["eu-west-1", "us-east-1"])
  region   = each.key                       # AWS provider 6+
  bucket   = "pie-photos-\${each.key}"
}`, "Since AWS provider 6 every resource has its own <code>region</code>. With older versions you need one provider alias per region."],
      ["🎲", "A unique name that stays", `resource "random_id" "suffix" {
  byte_length = 3
  keepers = { name = var.name }     # new name → new number
}

resource "aws_s3_bucket" "site" {
  bucket = "\${var.name}-\${random_id.suffix.hex}"
}`, "The number is in the state, so it stays the same at every apply."],
      ["⏳", "Wait a little", `resource "time_sleep" "rights" {
  depends_on      = [aws_iam_role_policy_attachment.app]
  create_duration = "15s"
}

resource "aws_lambda_function" "app" {
  # …
  depends_on = [time_sleep.rights]
}`, "For clouds that need a moment until new rights work. A plaster, not a habit."],
      ["🎁", "Options with defaults", `variable "db" {
  type = object({
    size    = optional(string, "small")
    backups = optional(number, 7)
    tags    = optional(map(string), {})
  })
  default = {}
}
# module "x" { db = { size = "big" } }   → backups = 7, tags = {}`, "One tidy variable instead of twelve loose ones."],
      ["🤝", "A lookup without remote state", `# in the network project
resource "aws_ssm_parameter" "vpc" {
  name  = "/pie/\${var.env}/vpc_id"
  type  = "String"
  value = aws_vpc.main.id
}

# in the app project
data "aws_ssm_parameter" "vpc" {
  name = "/pie/\${var.env}/vpc_id"
}`, "Two projects share one value, and nobody has to open the other one's notebook."],
      ["🧹", "The .gitignore", `# .gitignore
.terraform/
*.tfstate
*.tfstate.*
*.tfplan
tfplan
crash.log
secrets.auto.tfvars
# do NOT ignore: .terraform.lock.hcl`, "The lock file <b>belongs</b> in Git. Everything up there doesn't."],
    ].map(([e, t, c, n]) => `<div class="block"><h3 class="block-title">${e} ${t}</h3>${codeFrom(c)}<p>${n}</p></div>`).join("")}
    <div class="note blue"><h4>🧪 Try them</h4><p>The expressions work in the console lab in {{ch:expressions}}, and simple resources in {{ch:playground}}.</p></div>`,
  });
  function codeFrom(c) { return code({ title: c.startsWith("# .gitignore") ? ".gitignore" : "main.tf", lang: c.startsWith("# .gitignore") ? "sh" : "hcl" })({ raw: [c] }); }

  const G = [
    ["Action", "Something a provider can do (not keep): call a function, clear a cache. Since 1.14."],
    ["ADR", "Architecture Decision Record: a short note saying what was decided, and why."],
    ["Alias", "A second set-up of the same provider, such as another region."],
    ["API", "The counter where programs order something from a cloud."],
    ["Apply", "Carries out the plan."],
    ["Argument", "A setting you write: name = value."],
    ["Atlantis", "Free server that runs plan and apply from pull request comments."],
    ["Attribute", "A fact you can read from a resource, such as its id."],
    ["Backend", "Where the state lives."],
    ["Blast radius", "How much can break when something goes wrong."],
    ["Blue/green", "Two versions side by side, with a switch between them."],
    ["BUSL", "Terraform's licence since 2023. Free to use, but not for a competing product."],
    ["check block", "Looks at the end whether all is well. Only warns."],
    ["CIDR", "A way to write a range of IP addresses: 10.0.0.0/16."],
    ["ClickOps", "Building by clicking in the web console."],
    ["const", "A variable whose value is already known at init. Allowed in module sources. Since 1.15."],
    ["count", "Build a thing N times, numbered from 0."],
    ["Cycle", "A waits for B, B waits for A. Terraform refuses."],
    ["Data source", "Looks something up without building it."],
    ["Declarative", "You say what you want, not how to do it."],
    ["Dependency", "One thing needs another first."],
    ["Destroy", "Removes everything in the state."],
    ["Drift", "Reality is different from code and state."],
    ["dynamic block", "Repeats a nested block in a loop."],
    ["Ephemeral", "Used and forgotten: never in the plan or the state."],
    ["for_each", "Build one thing per key, with names."],
    ["Force replacement", "A change that can't be done on the living thing."],
    ["HCL", "HashiCorp Configuration Language: the language of .tf files."],
    ["HCP Terraform", "HashiCorp's platform for teams. Was called Terraform Cloud."],
    ["IaC", "Infrastructure as Code."],
    ["Idempotent", "Doing it twice gives the same result as doing it once."],
    ["Import", "Takes something that already exists into the state."],
    ["Init", "Fetches plugins and modules, connects the backend."],
    ["Lifecycle", "Special rules for a resource: protect, ignore, new before old."],
    ["Local value", "A sticky note with a name, inside one module."],
    ["Lock", "Makes sure only one person writes at a time."],
    ["Lock file", ".terraform.lock.hcl: exact provider versions and their fingerprints."],
    ["Mock", "A pretend provider for tests."],
    ["Module", "A folder of .tf files you can use again."],
    ["moved block", "“It's the same thing, it only has a new address.”"],
    ["OIDC", "Short-lived logins for pipelines. No stored keys."],
    ["OPA / Rego", "Open Policy Agent and its language for rules."],
    ["OpenTofu", "The open-source sister of Terraform, run by the Linux Foundation."],
    ["Output", "A value a module hands out."],
    ["Parallelism", "How many things are done at once. Normally ten."],
    ["Plan", "The preview: what would change?"],
    ["Policy as code", "Company rules a machine can check."],
    ["Postcondition", "Must be true after building. Otherwise stop."],
    ["Precondition", "Must be true before building. Otherwise stop."],
    ["Provider", "The plug between Terraform and a service."],
    ["Provisioner", "Runs a script. The last resort."],
    ["Refresh", "Asks the cloud what things look like now."],
    ["Registry", "The public shop for providers and modules."],
    ["removed block", "“Forget it, but don't delete it.”"],
    ["Resource", "One thing Terraform looks after."],
    ["Root module", "The folder in which you run terraform."],
    ["Run", "One plan plus apply in a platform."],
    ["Sensitive", "Hidden on the screen. Not in the state!"],
    ["Sentinel", "HashiCorp's older language for policies."],
    ["Splat", "[*]: the same attribute of all of them."],
    ["Stack", "Several modules, rolled out many times together."],
    ["State", "Terra's notebook: which code belongs to which real thing."],
    ["Taint", "Marked as broken: will be built anew next time. Today: -replace."],
    ["Terraform Policy", "Built-in policies in HCL. Since 1.17."],
    ["Terragrunt", "A helper around Terraform against copied code."],
    ["TFLint", "Finds mistakes and bad style."],
    ["tfvars", "A file with values for variables."],
    ["Unknown", "A value that's only known after the apply."],
    ["Validation", "A rule for a variable."],
    ["Variable", "An input of a module."],
    ["Workspace (CLI)", "A second state for the same folder."],
    ["Workspace (HCP)", "One project with state, variables and history."],
    ["Write-only", "An argument that gets sent but never stored. Ends in _wo."],
  ];
  TF.add({
    id: "glossary", part: "bonus", num: null, level: 1, minutes: 6,
    title: "Glossary",
    tag: G.length + " words, one line each. Type to search.",
    html: () => `
    <div class="lab"><div class="lab-body"><label for="gq">🔎 Find a word</label><input id="gq" type="text" data-search="#glist" placeholder="e.g. drift" autocomplete="off"></div></div>
    <div class="terms" id="glist">${G.map(([t, d], i) => `<div class="term" style="--c:var(--n-${["yellow", "pink", "blue", "green", "purple", "orange", "teal"][i % 7]})"><b>${t}</b><span>${d}</span></div>`).join("")}</div>`,
  });

  TF.add({
    id: "big-quiz", part: "bonus", num: null, level: 3, minutes: 12,
    title: "The big quiz & where to go next",
    tag: "Twenty-five questions from the whole book. Over twenty right? You're a builder.",
    html: () => `
    <p>The answers show which chapter explains it. No timer, no grades, and you can start again as often as you like.</p>
    ${quiz([
      { q: "What does Terraform compare when it plans?", opts: ["Code, state and reality", "Only the code with yesterday's code"], ok: 0, why: "{{ch:how-it-works}}" },
      { q: "You apply the same code twice. The second time…", opts: ["everything exists twice", "nothing changes"], ok: 1, why: "Idempotent. {{ch:declarative}}" },
      { q: "Who talks to AWS?", opts: ["The core", "The provider"], ok: 1, why: "{{ch:providers}}" },
      { q: "<code>~&gt; 6.0</code> allows…", opts: ["6.75 but not 7.0", "only 6.0.x"], ok: 0, why: "{{ch:providers}}" },
      { q: "Which wins: <code>terraform.tfvars</code> or <code>-var</code>?", opts: ["terraform.tfvars", "-var"], ok: 1, why: "{{ch:variables}}" },
      { q: "A value used in five places in one module belongs in…", opts: ["a local", "an output"], ok: 0, why: "{{ch:outputs-locals}}" },
      { q: "You need the ID of a network somebody else built:", opts: ["a resource", "a data source"], ok: 1, why: "{{ch:data-sources}}" },
      { q: "From a list of five servers the second one goes. Safest loop?", opts: ["count", "for_each"], ok: 1, why: "{{ch:loops}}" },
      { q: "When do you need <code>depends_on</code>?", opts: ["Always", "Only if no reference shows the dependency"], ok: 1, why: "{{ch:graph}}" },
      { q: "New one first, then delete the old one:", opts: ["<code>create_before_destroy</code>", "<code>prevent_destroy</code>"], ok: 0, why: "{{ch:lifecycle}}" },
      { q: "Does <code>.terraform.lock.hcl</code> belong in Git?", opts: ["Yes", "No"], ok: 0, why: "{{ch:init}}" },
      { q: "<code>-/+</code> in a plan means…", opts: ["changed in place", "deleted and built anew"], ok: 1, why: "{{ch:plan}}" },
      { q: "The apply fails halfway. What's true?", opts: ["Everything is rolled back", "What's done stays. Repair, then apply again"], ok: 1, why: "{{ch:apply}}" },
      { q: "Where does a team's state belong?", opts: ["In Git", "In a remote backend with a lock"], ok: 1, why: "{{ch:backends}}" },
      { q: "Somebody changed a tag by hand. What's that called?", opts: ["Drift", "Draft"], ok: 0, why: "{{ch:drift}}" },
      { q: "You rename a resource in code. What saves it from being rebuilt?", opts: ["A <code>moved</code> block", "<code>terraform fmt</code>"], ok: 0, why: "{{ch:state-surgery}}" },
      { q: "When is a module a good idea?", opts: ["For every single resource", "For a group of things you build several times"], ok: 1, why: "{{ch:good-modules}}" },
      { q: "Dev and prod are best kept…", opts: ["in one state with an if", "in separate states and accounts"], ok: 1, why: "{{ch:environments}}" },
      { q: "In Azure every resource needs…", opts: ["a resource group", "a project"], ok: 0, why: "{{ch:azure}}" },
      { q: "Dangerous in Google Cloud: it replaces <b>all</b> rights", opts: ["<code>google_project_iam_member</code>", "<code>google_project_iam_policy</code>"], ok: 1, why: "{{ch:gcp}}" },
      { q: "Is a <code>sensitive</code> password safe in the state?", opts: ["Yes, encrypted", "No, it's readable there"], ok: 1, why: "{{ch:secrets}}" },
      { q: "Best login for a pipeline?", opts: ["OIDC with a short-lived key", "An access key as a pipeline secret"], ok: 0, why: "{{ch:security}}" },
      { q: "A <code>run</code> block without <code>command</code> in a test…", opts: ["plans", "applies"], ok: 1, why: "{{ch:testing}}" },
      { q: "Plans take 25 minutes. First cure?", opts: ["<code>-parallelism=500</code>", "Split the state"], ok: 1, why: "{{ch:scale}}" },
      { q: "And the most important habit of all?", opts: ["Type fast", "Read the plan"], ok: 1, why: "{{ch:golden-rules}}" },
    ])}
    <div class="block"><h3 class="block-title">🎒 Where to go next</h3>
      <div class="grid g3">
        <div class="note"><h4>🧱 Build something small</h4><p>A static website with a bucket and a DNS name. Then destroy it, and build it again with one command. That moment is the best one.</p></div>
        <div class="note pink"><h4>🏠 Build at home, for free</h4><p>The <code>docker</code> provider runs on your laptop. So does LocalStack, a little pretend AWS.</p></div>
        <div class="note blue"><h4>📖 Read the real thing</h4><p><a href="https://developer.hashicorp.com/terraform/docs" rel="noopener">The official docs</a>, and the source code of <code>terraform-aws-modules/vpc</code>: full of good ideas.</p></div>
        <div class="note green"><h4>📚 Books</h4><p><i>Terraform: Up &amp; Running</i> (Yevgeniy Brikman) and <i>Infrastructure as Code</i> (Kief Morris).</p></div>
        <div class="note purple"><h4>🎓 A certificate</h4><p>Terraform Associate. The way there is in {{ch:history}}.</p></div>
        <div class="note orange"><h4>💬 Explain it</h4><p>Tell a friend about the beaver and the robot. If they get it, you've got it.</p></div>
      </div>
    </div>
    ${deeper([["AWS", "../AWS/index.html"], ["Kubernetes", "../helm-k8/index.html"], ["DevOps", "../Devops/index.html"], ["Security", "../security/index.html"], ["System Design", "../System%20Design/index.html"]])}
    <p class="center" style="font:700 2.2rem var(--f-head);margin:26px 0">You know how to build an island. Now go and build one! 🦫🏝️</p>`,
  });
})();
