/* Part 2 · Speaking HCL — hcl, providers, resources, variables, outputs-locals, data-sources, types, expressions, loops, graph, lifecycle */
(function () {
  const { stage, eli5, flips, table, quiz, recap, term, comic, flow, sketch, steps, seq, tabs, dodont, lab, stepper } = TF;

  TF.add({
    id: "hcl", part: "hcl", level: 1, minutes: 9,
    title: "Reading HCL",
    tag: "The blueprint language has only two shapes: boxes, and name = value. That's it.",
    html: () => `
    <div class="split">
      <div>
        <p><b>HCL</b> stands for HashiCorp Configuration Language. It was made to be read by <b>people</b>, and it has just two building pieces:</p>
        <ul><li>a <b>block</b>: a box with a name on it, <code>resource { … }</code></li><li>an <b>argument</b>: <code>name = value</code>, inside a box</li></ul>
        <p>Boxes can contain boxes. <span class="hl">If you can read a shopping list with sub-lists, you can read HCL.</span></p>
      </div>
      ${stage("hcl", "Boxes in boxes", "tap the boxes")}
    </div>
    ${eli5(`<p>Think of moving house. On every box you write <b>what kind</b> of things are in it (“KITCHEN”) and <b>which one</b> it is (“plates”). Inside are the things. HCL is moving boxes: <code>resource "aws_s3_bucket" "photos"</code> means: kind of box, what sort, and the name <b>you</b> gave it.</p>`, "📦")}
    <div class="block"><h3 class="block-title">🧪 Take a block apart</h3>${lab("anatomy", "Tap any part of the code", "Every word has exactly one job.")}</div>
    <div class="block"><h3 class="block-title">🧱 All the top-level boxes there are</h3>
      ${table(["Block", "Says…", "Chapter"], [
        ["<code>terraform</code>", "settings: versions, plugins, where the state lives", "{{ch:providers}}"],
        ["<code>provider</code>", "how to connect to a cloud: region, account", "{{ch:providers}}"],
        ["<code>resource</code>", "“this thing shall exist” ⭐", "{{ch:resources}}"],
        ["<code>data</code>", "“look this up, I didn't build it”", "{{ch:data-sources}}"],
        ["<code>variable</code> / <code>output</code> / <code>locals</code>", "inputs, results, and notes to yourself", "{{ch:variables}}, {{ch:outputs-locals}}"],
        ["<code>module</code>", "“use this ready-made kit”", "{{ch:modules}}"],
        ["<code>moved</code> / <code>import</code> / <code>removed</code>", "renaming, adopting and letting go", "{{ch:import}}, {{ch:state-surgery}}"],
        ["<code>check</code>", "a health question asked on every run", "{{ch:testing}}"],
        ["<code>ephemeral</code> / <code>action</code>", "secrets that are never stored; one-time jobs", "{{ch:secrets}}, {{ch:provisioners}}"],
      ])}
    </div>
    <div class="block"><h3 class="block-title">📁 Files: Terraform reads the whole folder</h3>
      <p>All <code>.tf</code> files in <b>one folder</b> are glued together as if they were one file. Names and order don't matter to Terraform; they matter to <b>people</b>. So everybody uses the same names:</p>
      <div class="tree">pie-lodge/
├── main.tf          <i>the resources (split it by topic when it grows: network.tf, database.tf)</i>
├── variables.tf     <i>every input</i>
├── outputs.tf       <i>every result</i>
├── providers.tf     <i>provider blocks</i>
├── versions.tf      <i>terraform { required_version, required_providers }  (also called terraform.tf)</i>
├── locals.tf        <i>shared little calculations</i>
└── terraform.tfvars <i>the values for the inputs</i></div>
      <p>Sub-folders are <b>not</b> read on their own. They only count when a <code>module</code> block points to them.</p>
    </div>
    <div class="block"><h3 class="block-title">💅 Comments, strings and a neat look</h3>
      ${code({ title: "bits and pieces" })`
        # a comment: the usual way
        // also a comment
        /* a comment
           over several lines */

        name    = "web-\${var.env}"          # \${ } puts a value into text
        size    = 3                          # numbers have no quotes
        enabled = true                       # neither do true and false
        zones   = ["a", "b", "c"]            # a list
        tags    = { Team = "pies", Cost = "42" }   # a map

        startup_script = <<-EOT
          #!/bin/bash
          echo "Hello from \${var.env}"
        EOT
      `}
      <p>Run <code>terraform fmt</code> and your files get perfect spaces and lined-up equals signs. Nobody argues about style any more. Run <code>terraform validate</code> and it checks that the words make sense, without touching the cloud.</p>
    </div>
    <div class="block"><h3 class="block-title">🤫 The JSON twin</h3>
      <p>Programs prefer JSON, so Terraform also reads files ending in <code>.tf.json</code>. Same meaning, less pretty. Handy when <b>another program</b> writes your configuration. People should stay with HCL.</p>
    </div>
    ${quiz([
      { q: "In <code>resource \"aws_instance\" \"web\" { }</code>, which part did <b>you</b> choose freely?", opts: ["resource", "aws_instance", "web"], ok: 2, why: "<code>resource</code> is the block type, <code>aws_instance</code> comes from the provider. <code>web</code> is your own nickname for it." },
      { q: "You split one big file into five small ones in the same folder. What will the plan say?", opts: ["No changes", "Everything is moved", "Error: too many files"], ok: 0, why: "Terraform glues the folder together. Files are only for humans." },
    ])}
    ${recap(["Blocks are boxes, arguments are <code>name = value</code>.", "<code>block \"type\" \"your name\" { … }</code>", "All <code>.tf</code> files in a folder are one configuration. <code>fmt</code> makes it pretty, <code>validate</code> checks it."])}`,
  });

  TF.add({
    id: "providers", part: "hcl", level: 2, minutes: 11,
    title: "Providers: plugs for everything",
    tag: "Terraform knows nothing about clouds. Plugins do, and there are thousands.",
    html: () => `
    <div class="split">
      <div>
        <p>Out of the box, Terraform can't even say hello to AWS. It needs a <b>provider</b>: a plugin that knows one service's API. Think of a <span class="hl">travel adapter</span>: the robot stays the same, the plug changes from country to country.</p>
        <p>Providers come from the <b>Terraform Registry</b> (<code>registry.terraform.io</code>), which is also where you read the manual for every resource. You'll visit it daily.</p>
      </div>
      ${stage("providers", "The plug board", "plug something in")}
    </div>
    <div class="block"><h3 class="block-title">🔌 Two steps: ask for it, then set it up</h3>
      ${code({ title: "versions.tf + providers.tf" })`
        terraform {
          required_version = "~> 1.15"      # which Terraform may run this

          required_providers {
            aws = {
              source  = "hashicorp/aws"     # who made it / what it's called
              version = "~> 6.0"            # any 6.x, but not 7
            }
          }
        }

        provider "aws" {
          region = "eu-west-1"

          default_tags {                    # stamped on everything it builds
            tags = { Project = "pie-lodge", ManagedBy = "terraform" }
          }
        }
      `}
      <p><code>terraform init</code> reads this, downloads the plugin and writes the exact version into <code>.terraform.lock.hcl</code> (see {{ch:init}}).</p>
    </div>
    <div class="block"><h3 class="block-title">🧪 What does “~>” mean?</h3>
      ${lab("versions", "Version constraint tester", "Type a rule and see which versions are allowed in.")}
    </div>
    <div class="block"><h3 class="block-title">👯 Two regions at once: aliases</h3>
      <p>One provider block is the <b>default</b>. Need a second region or a second account? Give the other one an <code>alias</code>, and say which resource uses it.</p>
      ${code({ title: "two regions" })`
        provider "aws" {
          region = "eu-west-1"
        }

        provider "aws" {
          alias  = "tokyo"
          region = "ap-northeast-1"
        }

        resource "aws_s3_bucket" "near_fuji" {
          provider = aws.tokyo               # no quotes!
          bucket   = "pie-lodge-tokyo"
        }
      `}
      <p>The AWS provider since version 6 also lets most resources choose their own <code>region = "…"</code> argument, so you need far fewer aliases for regions. For other <b>accounts</b>, aliases are still the way.</p>
    </div>
    <div class="block"><h3 class="block-title">🔑 How does it log in?</h3>
      ${table(["Where", "Use", "Never"], [
        ["🧑‍💻 Your laptop", "the cloud's own login: <code>aws sso login</code>, <code>az login</code>, <code>gcloud auth application-default login</code>", "keys in <code>.tf</code> files"],
        ["🤖 A pipeline", "short-lived login with <b>OIDC</b>: no stored password at all ({{ch:cicd}})", "a forever-key in a secret box, if you can avoid it"],
        ["🖥️ A machine in the cloud", "the machine's own role or managed identity", "copied key files"],
      ])}
    </div>
    <div class="block"><h3 class="block-title">🏅 Who made this plugin?</h3>
      ${flips([
        { e: "🏛️", t: "Official", c: "var(--n-yellow)", back: "<p>Owned by HashiCorp: <code>hashicorp/aws</code>, <code>azurerm</code>, <code>google</code>, <code>kubernetes</code>, <code>random</code>…</p>" },
        { e: "🤝", t: "Partner", c: "var(--n-blue)", back: "<p>Made by the company behind the product and checked: <code>cloudflare/cloudflare</code>, <code>datadog/datadog</code>, <code>integrations/github</code>.</p>" },
        { e: "🧑‍🤝‍🧑", t: "Community", c: "var(--n-green)", back: "<p>Made by anybody. Many are excellent. Look at the source, the last release and the number of users first: a provider runs with <b>your</b> cloud rights.</p>" },
      ])}
    </div>
    ${dodont(["Pin with <code>~></code> and commit the lock file", "Put <code>provider</code> blocks only in the <b>root</b> folder, never inside shared modules", "Read the upgrade guide before a new <b>major</b> version"], ["Leave <code>version</code> out: one morning you get a breaking release", "Write <code>access_key = \"AKIA…\"</code> in a file", "Remove a provider block while its resources still exist in the state"])}
    ${quiz([
      { q: "<code>version = \"~> 5.16\"</code> allows…", opts: ["only 5.16.x", "5.16 up to, but not including, 6.0", "everything from 5.16 on"], ok: 1, why: "Only the <b>last</b> written number may grow. <code>~> 5.16</code> lets the minor number grow; <code>~> 5.16.0</code> would only allow 5.16.x." },
      { q: "Where do you look up which arguments a resource has?", opts: ["In the state", "In the provider's page on the Registry", "In the lock file"], ok: 1, why: "Every resource has a page with examples, arguments and attributes." },
    ])}
    ${recap(["A provider is a plugin that speaks one API. You declare it, <code>init</code> downloads it.", "<code>~> 6.0</code> means “6-something”. Always pin, always commit the lock file.", "Use <code>alias</code> for a second account or region. Keep keys out of the code."])}`,
  });

  TF.add({
    id: "resources", part: "hcl", level: 1, minutes: 10,
    title: "Resources: the things you build",
    tag: "The most important block. Learn to read one, connect two, and know when a change is dangerous.",
    html: () => `
    <div class="split">
      <div>
        <p>A <b>resource</b> block says: “this thing shall exist, and look like this”. One block, one thing (or several copies, see {{ch:loops}}).</p>
        <p>Its full name is <b>type dot name</b>: <code>aws_instance.web</code>. That's the <b>address</b>. You use it in code, on the command line, and you'll see it in every plan.</p>
        <p>The name is only for <b>you and Terraform</b>. The cloud never sees it. What people see in the cloud console comes from arguments like <code>name</code> or <code>tags</code>.</p>
      </div>
      ${stage("resources", "Connect the blocks", "press a button")}
    </div>
    <div class="block"><h3 class="block-title">📥 What goes in, 📤 what comes out</h3>
      <div class="grid g2">
        <div class="note green"><h4>📥 Arguments: you decide</h4><p><code>instance_type = "t3.micro"</code>. Some are required, most have a sensible default.</p></div>
        <div class="note blue"><h4>📤 Attributes: the cloud decides</h4><p><code>aws_instance.web.public_ip</code> or <code>.id</code>. You can't know them before the thing exists, so the plan says <code>(known after apply)</code>.</p></div>
      </div>
      <p>The magic is to plug one's output into the other's input. This is a <b>reference</b>, and it does two things at once: it passes the value, <b>and</b> tells Terraform the order.</p>
      ${code({ title: "a web server behind a firewall" })`
        resource "aws_security_group" "web" {
          name = "pie-web"
        }

        resource "aws_vpc_security_group_ingress_rule" "https" {
          security_group_id = aws_security_group.web.id     # ← reference
          cidr_ipv4         = "0.0.0.0/0"
          from_port         = 443
          to_port           = 443
          ip_protocol       = "tcp"
        }

        resource "aws_instance" "web" {
          ami                    = "ami-0abc1234"
          instance_type          = "t3.micro"
          vpc_security_group_ids = [aws_security_group.web.id]

          tags = { Name = "pie-shop" }
        }
      `}
    </div>
    <div class="block"><h3 class="block-title">🚦 What happens when you change something?</h3>
      ${table(["You change…", "The plan shows", "Meaning", "Feeling"], [
        ["nothing", "<code>No changes.</code>", "file and reality match", "😌"],
        ["a new block", "<code>+ create</code>", "a new thing is built", "🙂"],
        ["a tag, a size", "<code>~ update in-place</code>", "changed while it lives (a size change may need a restart)", "🙂"],
        ["something that can't be changed later, like the image or a database engine", "<code>-/+ destroy and then create replacement</code>", "the old one is <b>deleted</b> and a new one is built", "😨 read twice!"],
        ["the block is removed", "<code>- destroy</code>", "it is deleted", "🤔 on purpose?"],
      ])}
      <div class="note red"><h4>⚠️ Remember this one thing</h4><p>Look for <code>-/+</code> and the words <b># forces replacement</b> in every plan. For a web server that's fine. For a <b>database</b> it means: an empty new database. See {{ch:lifecycle}} and {{ch:safe-change}}.</p></div>
    </div>
    <div class="block"><h3 class="block-title">🧩 Extras that work on every resource</h3>
      ${term([
        ["count", "Make this many copies ({{ch:loops}}).", "var(--n-yellow)"],
        ["for_each", "One copy for each item, with a name ({{ch:loops}}).", "var(--n-green)"],
        ["depends_on", "“Wait for that one first”, when there's no reference ({{ch:graph}}).", "var(--n-blue)"],
        ["provider", "Use this plug instead of the default.", "var(--n-purple)"],
        ["lifecycle", "Special rules for replacing and deleting ({{ch:lifecycle}}).", "var(--n-pink)"],
        ["timeouts", "(some resources) How long to wait before giving up.", "var(--n-teal)"],
      ])}
      <p>These are called <b>meta-arguments</b>: they speak to Terraform, not to the cloud.</p>
    </div>
    <div class="block"><h3 class="block-title">🏷️ Good names</h3>
      ${dodont(["<code>aws_instance.web</code>: what it <b>is for</b>", "<code>snake_case</code>, singular: <code>database</code>, not <code>databases</code>", "<code>this</code> or <code>main</code> when there's only one of its kind in the module"], ["<code>aws_instance.web_instance</code>: the type already says “instance”", "<code>aws_instance.my-Server_2</code>: mixed styles", "Putting the environment in the name: <code>web_prod</code>. That's what variables are for"])}
    </div>
    ${quiz([
      { q: "How do you get the id of <code>resource \"aws_vpc\" \"main\"</code>?", opts: ["<code>aws_vpc.main.id</code>", "<code>resource.main.id</code>", "<code>\"aws_vpc.main.id\"</code>"], ok: 0, why: "Type, name, attribute. Without quotes: in quotes it's just text." },
      { q: "The plan says <code>-/+ aws_db_instance.orders</code>. You should…", opts: ["apply quickly", "stop and find the line that says “forces replacement”"], ok: 1, why: "It would delete the database and create an empty one." },
      { q: "You rename <code>aws_instance.web</code> to <code>aws_instance.shop</code> in the code, nothing else. The plan says…", opts: ["1 to change", "1 to add, 1 to destroy", "No changes"], ok: 1, why: "For Terraform, <code>web</code> vanished and <code>shop</code> is new. A <code>moved</code> block tells it they're the same ({{ch:state-surgery}})." },
    ])}
    ${recap(["Address = type.name. Arguments go in, attributes come out.", "References connect resources and set the order.", "<code>+</code> create, <code>~</code> change, <code>-</code> destroy, <code>-/+</code> replace. Respect the last one."])}`,
  });

  TF.add({
    id: "variables", part: "hcl", level: 1, minutes: 12,
    title: "Variables: one blueprint, many houses",
    tag: "Leave blanks in the blueprint and fill them in later: small for testing, big for real.",
    html: () => `
    <div class="split">
      <div>
        <p>Test and production should have the <b>same shape</b> but a different <b>size</b>. You don't copy the file. You leave a blank, like “size: ____”, and fill it in when you run it. The blank is an <b>input variable</b>.</p>
        <p>You <b>declare</b> it once with a <code>variable</code> block, and <b>use</b> it anywhere as <code>var.name</code>.</p>
      </div>
      ${stage("variables", "The cookie cutter", "pick a size, then bake")}
    </div>
    ${eli5(`<p>A cookie recipe says “add <b>your favourite</b> filling”. The recipe stays the same. You pick jam, your brother picks chocolate. <code>var.filling</code> is the blank line in the recipe.</p>`, "🍪")}
    <div class="block"><h3 class="block-title">📝 Declare, use, fill in</h3>
      <div class="grid g2">
        <div>${code({ title: "variables.tf: the blanks" })`
          variable "env" {
            type        = string
            description = "Which environment is this?"
          }

          variable "servers" {
            type        = number
            description = "How many web servers"
            default     = 1
          }
        `}</div>
        <div>${code({ title: "prod.tfvars: the answers" })`
          env     = "prod"
          servers = 6
        `}${code({ title: "main.tf: using them" })`
          resource "aws_instance" "web" {
            count         = var.servers
            ami           = local.ami
            instance_type = "t3.small"
            tags = { Name = "web-\${var.env}" }
          }
        `}</div>
      </div>
      <p>No <code>default</code> means it's <b>required</b>: Terraform will ask, or stop.</p>
    </div>
    <div class="block"><h3 class="block-title">🥊 Who wins?</h3>
      <p>You can fill in the same variable in many places. The later one in this list wins:</p>
      ${lab("precedence", "The variable ladder", "Switch sources on and off. The highest one wins.")}
    </div>
    <div class="block"><h3 class="block-title">🚧 Validation: say no early</h3>
      <p>Catch silly values in one second, instead of after eight minutes of building.</p>
      ${code({ title: "variables.tf" })`
        variable "env" {
          type = string
          validation {
            condition     = contains(["dev", "staging", "prod"], var.env)
            error_message = "env must be dev, staging or prod. You wrote: \${var.env}"
          }
        }

        variable "cidr" {
          type = string
          validation {
            condition     = can(cidrhost(var.cidr, 0))
            error_message = "That is not a network like 10.0.0.0/16."
          }
        }

        variable "backup_days" {
          type = number
          validation {                         # may look at other variables (since 1.9)
            condition     = var.env != "prod" || var.backup_days >= 7
            error_message = "Production needs at least 7 days of backups."
          }
        }
      `}
    </div>
    <div class="block"><h3 class="block-title">🎛️ All the switches on a variable</h3>
      ${table(["Argument", "What it does", "Since"], [
        ["<code>type</code>", "which kind of value is allowed ({{ch:types}}). Always write it", ""],
        ["<code>description</code>", "for the next person. Always write it too", ""],
        ["<code>default</code>", "used when nobody says anything", ""],
        ["<code>validation</code>", "your own rule with your own message", ""],
        ["<code>sensitive = true</code>", "hide it on the screen. It's <b>still stored</b> in the state!", "0.14"],
        ["<code>nullable = false</code>", "<code>null</code> isn't accepted; the default is used instead", "1.1"],
        ["<code>ephemeral = true</code>", "never written to state or plan ({{ch:secrets}})", "1.10"],
        ["<code>const = true</code>", "known so early that it may be used in a module's <code>source</code> or <code>version</code>", "1.15"],
        ["<code>deprecated = \"…\"</code>", "warn people who still set it", "1.15"],
      ])}
    </div>
    ${dodont(["Give every variable a <code>type</code> and a <code>description</code>", "Make the <b>safe, cheap</b> choice the default", "Ask for what people <b>mean</b> (<code>size = \"small\"</code>), and work out the rest inside"], ["Turn <b>everything</b> into a variable. If it never changes, just write it", "Use a default for something important like <code>env</code>: make people choose", "Commit a <code>.tfvars</code> file with passwords"])}
    ${quiz([
      { q: "<code>terraform.tfvars</code> says 2, and you run with <code>-var servers=5</code>. How many?", opts: ["2", "5", "7"], ok: 1, why: "The command line beats the files." },
      { q: "<code>sensitive = true</code> means the value is…", opts: ["encrypted in the state", "hidden in the output, but still readable in the state", "never stored"], ok: 1, why: "It only covers the screen. Use <code>ephemeral</code> or a secrets manager for real secrets." },
    ])}
    ${recap(["<code>variable</code> declares a blank, <code>var.x</code> uses it, <code>.tfvars</code> fills it.", "Command line &gt; <code>*.auto.tfvars</code> &gt; <code>terraform.tfvars</code> &gt; <code>TF_VAR_x</code> &gt; default.", "Types, descriptions and validation are cheap. Wrong values in production are not."])}`,
  });

  TF.add({
    id: "outputs-locals", part: "hcl", level: 1, minutes: 7,
    title: "Outputs & locals",
    tag: "Outputs are what you hand out. Locals are notes you write to yourself.",
    html: () => `
    <div class="split">
      <div>
        <p>If variables are the <b>letterbox</b> (things come in), <b>outputs</b> are the <b>shop window</b> (things others may see): the web address, the database name, the id of the network.</p>
        <p><b>Locals</b> are neither. They're <span class="hl">sticky notes on your own desk</span>: a value you worked out once and want to use many times.</p>
      </div>
      ${stage("outputs-locals", "Letterbox, desk, window", "press a button")}
    </div>
    <div class="block"><h3 class="block-title">📤 Outputs</h3>
      ${code({ title: "outputs.tf" })`
        output "shop_url" {
          description = "Where the shop lives"
          value       = "https://\${aws_lb.shop.dns_name}"
        }

        output "db_password" {
          value     = random_password.db.result
          sensitive = true          # printed as <sensitive>
        }
      `}
      ${code({ title: "terminal", lang: "sh" })`
        $ terraform output
        shop_url    = "https://pie-lodge-1234.eu-west-1.elb.amazonaws.com"
        db_password = <sensitive>
        $ terraform output -raw shop_url      # just the text: perfect for scripts
        $ terraform output -json | jq .
      `}
      <p>Three uses: <b>show</b> something to a person, <b>hand</b> it from a module to its caller ({{ch:modules}}), or let <b>another project</b> read it ({{ch:structure}}).</p>
    </div>
    <div class="block"><h3 class="block-title">🗒️ Locals</h3>
      ${code({ title: "locals.tf" })`
        locals {
          name    = "pie-lodge-\${var.env}"
          is_prod = var.env == "prod"

          tags = {
            Project   = "pie-lodge"
            Env       = var.env
            ManagedBy = "terraform"
          }
        }

        resource "aws_s3_bucket" "photos" {
          bucket = "\${local.name}-photos"     # local. (no "s")
          tags   = local.tags
        }

        resource "aws_db_instance" "orders" {
          identifier          = local.name
          multi_az            = local.is_prod    # a spare one, only in production
          deletion_protection = local.is_prod
          tags                = merge(local.tags, { Data = "orders" })
          # …
        }
      `}
      <p>You declare them in <code>locals</code> (with s) and read them as <code>local.name</code> (without). Everyone gets this wrong once. Welcome to the club.</p>
    </div>
    <div class="block"><h3 class="block-title">🤔 Variable, local or output?</h3>
      ${table(["Question", "Use"], [
        ["Should somebody <b>outside</b> be able to choose it?", "📥 <code>variable</code>"],
        ["Do I <b>calculate</b> it, or repeat it in many places?", "🗒️ <code>local</code>"],
        ["Does somebody outside need to <b>know</b> it?", "📤 <code>output</code>"],
        ["Is it used once, and obvious?", "just write the value there"],
      ])}
    </div>
    ${quiz([
      { q: "The name <code>pie-lodge-prod</code> is used in 14 resources. Best home?", opts: ["Type it 14 times", "A local: <code>local.name</code>", "An output"], ok: 1, why: "One place to change it, and no typos." },
      { q: "A script needs just the URL, without quotes.", opts: ["<code>terraform output shop_url</code>", "<code>terraform output -raw shop_url</code>"], ok: 1, why: "<code>-raw</code> prints the plain text." },
    ])}
    ${recap(["Variables in, outputs out, locals stay inside.", "<code>locals { … }</code> to declare, <code>local.x</code> to read.", "Mark secret outputs <code>sensitive</code>, or better: don't output secrets at all."])}`,
  });

  TF.add({
    id: "data-sources", part: "hcl", level: 2, minutes: 7,
    title: "Data sources: look, don't build",
    tag: "Somebody else built it. You just need to know its id.",
    html: () => `
    <div class="split">
      <div>
        <p>Not everything is yours. The network belongs to another team. The newest Ubuntu image is published by Canonical. You don't want to <b>create</b> these things, only to <b>look them up</b>. That's a <b>data source</b>.</p>
        <p>A <code>resource</code> is a hammer. A <code>data</code> block is a <span class="hl">pair of binoculars</span>: it never changes anything.</p>
      </div>
      ${stage("data-sources", "The lookout tower", "point the telescope")}
    </div>
    ${code({ title: "main.tf" })`
      data "aws_ami" "ubuntu" {          # find the newest Ubuntu image
        most_recent = true
        owners      = ["099720109477"]   # Canonical's account number
        filter {
          name   = "name"
          values = ["ubuntu/images/hvm-ssd-gp3/ubuntu-noble-24.04-amd64-server-*"]
        }
      }

      data "aws_vpc" "shared" {          # the network the other team built
        tags = { Name = "shared-network" }
      }

      resource "aws_instance" "web" {
        ami           = data.aws_ami.ubuntu.id      # note the "data." in front
        instance_type = "t3.micro"
      }
    `}
    <div class="block"><h3 class="block-title">🧭 Useful look-ups on each cloud</h3>
      ${tabs([
        { label: "🟠 AWS", html: table(["Data source", "Tells you"], [["<code>aws_caller_identity</code>", "which account am I in?"], ["<code>aws_region</code>, <code>aws_availability_zones</code>", "where am I, and which zones are there?"], ["<code>aws_ami</code>, <code>aws_ssm_parameter</code>", "the newest image; a stored setting"], ["<code>aws_iam_policy_document</code>", "builds correct permission JSON from HCL. Loved by everyone"]]) },
        { label: "🔵 Azure", html: table(["Data source", "Tells you"], [["<code>azurerm_client_config</code>", "which tenant and user am I?"], ["<code>azurerm_subscription</code>", "the current subscription"], ["<code>azurerm_resource_group</code>", "an existing group"], ["<code>azurerm_key_vault</code>", "an existing vault"]]) },
        { label: "🟢 Google Cloud", html: table(["Data source", "Tells you"], [["<code>google_project</code>", "the project and its number"], ["<code>google_compute_image</code>", "the newest image of a family"], ["<code>google_compute_zones</code>", "the zones of a region"], ["<code>google_client_config</code>", "a short-lived login token"]]) },
        { label: "🌐 Anywhere", html: table(["Data source", "Tells you"], [["<code>http</code>", "the answer of a web page"], ["<code>external</code>", "what a small script of yours prints (last resort)"], ["<code>terraform_remote_state</code>", "outputs of another Terraform project ({{ch:structure}})"]]) },
      ])}
    </div>
    <div class="block"><h3 class="block-title">🎭 The “surprise!” problem</h3>
      ${comic([
        { e: "🔭🐧", say: "Newest image, please", t: "<code>most_recent = true</code>. On Monday that is image <b>A</b>." },
        { e: "📅📦", say: "New release!", t: "On Thursday, a newer image <b>B</b> is published." },
        { e: "🦫📝", say: "I only changed a tag…", t: "On Friday Benny plans a tiny change." },
        { e: "😱-/+", say: "Replace ALL servers?!", t: "The data source now says B, and a new image <b>forces replacement</b>." },
      ])}
      <p><b>Fixes:</b> pin the exact image in production, or tell Terraform to ignore that one field (<code>ignore_changes = [ami]</code>, {{ch:lifecycle}}), and renew images on purpose.</p>
    </div>
    ${dodont(["Look up things that other teams own", "Prefer a clear filter that can only match <b>one</b> thing", "Pin images for production"], ["Look up something this same project creates: just reference it", "Use data sources for things that may not exist: an empty result is usually an <b>error</b>", "Chain ten look-ups: every plan gets slower"])}
    ${quiz([
      { q: "You need the id of a network another team built by hand.", opts: ["<code>resource \"aws_vpc\"</code>", "<code>data \"aws_vpc\"</code>"], ok: 1, why: "A resource block would build a <b>second</b> network." },
      { q: "Can a <code>data</code> block delete something?", opts: ["Yes, on destroy", "Never"], ok: 1, why: "Data sources only read." },
    ])}
    ${recap(["<code>data</code> reads things Terraform doesn't own here.", "Refer to it as <code>data.type.name.attribute</code>.", "“Newest” can change under your feet. Pin it where surprises hurt."])}`,
  });

  TF.add({
    id: "types", part: "hcl", level: 2, minutes: 9,
    title: "Types & collections",
    tag: "Text, numbers, yes/no, and four kinds of boxes to keep them in.",
    html: () => `
    <div class="split">
      <div>
        <p>Every value has a <b>type</b>: the kind of thing it is. Types are the safety rails. If a variable wants a <code>number</code> and gets <code>"banana"</code>, Terraform stops <b>before</b> it builds.</p>
        <p>There are three simple types and a few containers. The trick is choosing the right <span class="hl">container</span>.</p>
      </div>
      ${stage("types", "The container shop", "tap a container")}
    </div>
    ${table(["Type", "Looks like", "In plain words"], [
      ["<code>string</code>", "<code>\"hello\"</code>", "text, always in double quotes"],
      ["<code>number</code>", "<code>42</code>, <code>1.5</code>", "any number"],
      ["<code>bool</code>", "<code>true</code>, <code>false</code>", "yes or no"],
      ["<code>list(string)</code>", "<code>[\"a\", \"b\", \"a\"]</code>", "🚃 a train: in order, numbered from 0, doubles allowed"],
      ["<code>set(string)</code>", "<code>toset([\"a\", \"b\"])</code>", "👜 a bag: no order, no doubles, no numbers"],
      ["<code>map(string)</code>", "<code>{ a = \"1\", b = \"2\" }</code>", "🗄️ drawers with labels: look up by name, all values the same type"],
      ["<code>object({…})</code>", "<code>{ name = \"x\", size = 3 }</code>", "📋 a form: fixed fields, each with its own type"],
      ["<code>tuple([…])</code>", "<code>[\"a\", 3, true]</code>", "a list where each place has its own type. Rarely typed by hand"],
      ["<code>any</code>", "", "“whatever”. Avoid it: no rails"],
      ["<code>null</code>", "<code>null</code>", "“not set at all”: as if you hadn't written the argument"],
    ])}
    <div class="block"><h3 class="block-title">🧪 Which container?</h3>${lab("pick-type", "Pick the right type", "Six little jobs.")}</div>
    <div class="block"><h3 class="block-title">🏢 A real-life variable</h3>
      <p>Most good modules have one of these: a <b>map of objects</b>. One entry per thing, each entry is a small form. <code>optional()</code> makes a field skippable, with a default.</p>
      ${code({ title: "variables.tf" })`
        variable "apps" {
          description = "Every app we run, by name"
          type = map(object({
            port     = number
            size     = optional(string, "small")     # default: "small"
            public   = optional(bool, false)
            domains  = optional(list(string), [])
          }))
        }
      `}
      ${code({ title: "terraform.tfvars" })`
        apps = {
          shop  = { port = 8080, public = true, domains = ["pies.example"] }
          admin = { port = 9000 }                    # the rest comes from defaults
        }
      `}
      <p>Then <code>for_each = var.apps</code> builds one of everything per app, and <code>each.value.size</code> is never missing.</p>
    </div>
    <div class="block"><h3 class="block-title">🔍 Getting things out</h3>
      ${code({ title: "try these in the console" })`
        var.zones[0]                      # first in a list
        var.sizes["prod"]                 # from a map
        var.apps.shop.port                # from an object
        var.apps["shop"].domains[0]       # all of them together
        lookup(var.sizes, "qa", "small")  # with a fallback
        tolist(var.names)[0]              # a set has no order: make it a list first
      `}
      <p>Terraform also converts by itself where it's harmless: <code>"5"</code> becomes <code>5</code> when a number is needed. Since 1.15 there is <code>convert(value, type)</code> for doing it on purpose.</p>
    </div>
    ${quiz([
      { q: "You want to look up a size by environment name.", opts: ["<code>list(string)</code>", "<code>map(string)</code>", "<code>set(string)</code>"], ok: 1, why: "Labelled drawers: <code>sizes[\"prod\"]</code>." },
      { q: "What is <code>toset([\"b\", \"a\", \"b\"])</code>?", opts: ["three items in order", "two items: a and b"], ok: 1, why: "A set has no doubles and no order." },
    ])}
    ${recap(["string, number, bool. Then list (order), set (no doubles), map (labels), object (a form).", "<code>map(object({…}))</code> with <code>optional()</code> is the workhorse of good modules.", "Give every variable a precise type. Avoid <code>any</code>."])}`,
  });

  TF.add({
    id: "expressions", part: "hcl", level: 2, minutes: 13,
    title: "Expressions & functions",
    tag: "Little calculations: if this then that, make ten from one, cut, join, count.",
    html: () => `
    <div class="split">
      <div>
        <p>Right of every <code>=</code> you may write more than a plain value: a small <b>calculation</b>. Glue text, choose between two values, turn one list into another. Terraform has over a hundred built-in <b>functions</b> for that.</p>
        <p>You can't write loops with <code>while</code> or your own functions in HCL, and that's on purpose: <span class="hl">a blueprint should stay a blueprint</span>.</p>
      </div>
      ${stage("expressions", "The sorting machine", "press a button")}
    </div>
    <div class="block"><h3 class="block-title">🧪 Try them: a real console</h3>
      <p>On your computer this is <code>terraform console</code>. Here it runs in your browser. Change anything and press Enter.</p>
      ${lab("console", "terraform console", "You have var.env, var.zones, var.apps and local.tags to play with.")}
    </div>
    <div class="block"><h3 class="block-title">🔧 The four tools you'll use daily</h3>
      ${tabs([
        { label: "❓ if / else", html: `<p><code>condition ? yes : no</code>. Read it as a question.</p>` + hcl`
          instance_type = var.env == "prod" ? "m7i.large" : "t3.micro"
          count         = var.backups ? 1 : 0       # on / off switch
        ` },
        { label: "🔁 for", html: `<p>Makes a new list or map from an old one. Square brackets give a list, curly ones a map.</p>` + hcl`
          [for z in var.zones : upper(z)]                  # list → list
          [for a in var.apps : a.port if a.public]         # …with a filter
          { for n, a in var.apps : n => a.port }           # map → map
          { for p in var.people : p.team => p.name... }    # group: several per key
        ` },
        { label: "✳️ splat", html: `<p>The short form of “take this one field from everybody”.</p>` + hcl`
          aws_instance.web[*].id           # all ids (with count)
          values(aws_instance.web)[*].id   # …with for_each
          one(aws_instance.maybe[*].id)    # the only one, or null
        ` },
        { label: "📦 dynamic", html: `<p>Repeats a <b>nested block</b>. Great in small doses, unreadable in big ones.</p>` + hcl`
          resource "aws_security_group" "web" {
            name = "web"
            dynamic "ingress" {
              for_each = var.ports            # [80, 443]
              content {
                from_port   = ingress.value
                to_port     = ingress.value
                protocol    = "tcp"
                cidr_blocks = ["0.0.0.0/0"]
              }
            }
          }
        ` },
      ])}
    </div>
    <div class="block"><h3 class="block-title">🧰 The most useful functions</h3>
      ${table(["For…", "Functions", "Example"], [
        ["✂️ text", "<code>format join split replace lower trimprefix</code>", "<code>join(\"-\", [\"pie\", \"prod\"])</code> → <code>pie-prod</code>"],
        ["📚 lists & maps", "<code>length merge concat flatten distinct keys lookup zipmap</code>", "<code>merge(local.tags, { Name = \"web\" })</code>"],
        ["🌐 networks", "<code>cidrsubnet cidrhost cidrsubnets</code>", "<code>cidrsubnet(\"10.0.0.0/16\", 8, 2)</code> → <code>10.0.2.0/24</code>"],
        ["🛟 being careful", "<code>try can coalesce one</code>", "<code>try(var.x.y, \"nothing\")</code>"],
        ["📄 files", "<code>file templatefile fileset filebase64sha256</code>", "<code>file(\"\${path.module}/hello.sh\")</code>"],
        ["🔁 formats", "<code>jsonencode yamldecode base64encode</code>", "<code>jsonencode({ a = 1 })</code>"],
        ["🔢 numbers", "<code>min max ceil sum</code>", "<code>max(var.servers, 2)</code>"],
        ["🔌 from providers", "<code>provider::aws::arn_parse(…)</code>", "providers can bring their own (since 1.8)"],
      ])}
    </div>
    <div class="block"><h3 class="block-title">📄 Templates: a text with holes</h3>
      <p>Need a longer file, such as a start script or a config? Keep it in its own file and fill in the holes with <code>templatefile</code>.</p>
      <div class="grid g2">
        ${code({ title: "start.sh.tftpl", lang: "text" })`
          #!/bin/bash
          echo "Shop: \${name}"
          %{ for p in ports ~}
          open-port \${p}
          %{ endfor ~}
        `}
        ${code({ title: "main.tf" })`
          user_data = templatefile(
            "\${path.module}/start.sh.tftpl",
            { name = local.name, ports = [80, 443] }
          )
        `}
      </div>
      <p>For JSON and YAML, don't glue strings. Use <code>jsonencode()</code> and <code>yamlencode()</code>: they never forget a comma.</p>
    </div>
    <div class="note orange"><h4>🧘 Clever is not a compliment</h4><p>If you need three nested <code>for</code> loops, split it into several <code>locals</code> with good names. The next reader is you, in March, with a cold.</p></div>
    ${quiz([
      { q: "<code>[for s in [\"a\", \"b\"] : upper(s)]</code> gives…", opts: ["<code>[\"A\", \"B\"]</code>", "<code>{ a = \"A\", b = \"B\" }</code>", "<code>\"AB\"</code>"], ok: 0, why: "Square brackets make a list." },
      { q: "<code>\"a\" + \"b\"</code> gives…", opts: ["<code>\"ab\"</code>", "an error"], ok: 1, why: "<code>+</code> is only for numbers. Glue text with <code>\"\${a}\${b}\"</code> or <code>join</code>." },
      { q: "Best way to write a JSON policy?", opts: ["A heredoc with hand-written JSON", "<code>jsonencode({ … })</code>"], ok: 1, why: "It makes valid JSON every time, and you can use values inside." },
    ])}
    ${recap(["<code>? :</code> to choose, <code>for</code> to transform, <code>[*]</code> to collect, <code>dynamic</code> to repeat blocks.", "<code>merge</code>, <code>try</code>, <code>cidrsubnet</code>, <code>templatefile</code>, <code>jsonencode</code> cover most needs.", "Test ideas in <code>terraform console</code>. Keep it boring."])}`,
  });

  TF.add({
    id: "loops", part: "hcl", level: 2, minutes: 11,
    title: "count & for_each",
    tag: "Three servers from one block. And the trap that has deleted a thousand databases.",
    html: () => `
    <div class="split">
      <div>
        <p>You want three of something. Copy the block three times? No: use <code>count</code> or <code>for_each</code>.</p>
        <ul><li><b><code>count = 3</code></b>: copies with <b>numbers</b> on their shirts: 0, 1, 2</li><li><b><code>for_each = {…}</code></b>: copies with <b>names</b>: “anna”, “ben”, “cleo”</li></ul>
        <p>Numbers seem simpler. But what happens when number 1 leaves? <span class="hl">Everybody behind moves up</span>, and that's the trap.</p>
      </div>
      ${stage("loops", "The queue with numbers", "let Ben leave, both ways")}
    </div>
    ${eli5(`<p>Three children have coats on hooks <b>0, 1 and 2</b>. Child 1 moves away. The teacher says: “hooks must have no gaps!” So child 2's coat goes to hook 1, and gets a <b>new name tag</b>. If each hook has the child's <b>name</b> instead, you simply take one coat away. Nobody else notices.</p>`, "🧥")}
    <div class="block"><h3 class="block-title">👀 Side by side</h3>
      <div class="grid g2">
        ${code({ title: "count: by number" })`
          variable "users" {
            default = ["anna", "ben", "cleo"]
          }

          resource "aws_iam_user" "u" {
            count = length(var.users)
            name  = var.users[count.index]
          }
          # aws_iam_user.u[0]  anna
          # aws_iam_user.u[1]  ben
          # aws_iam_user.u[2]  cleo
        `}
        ${code({ title: "for_each: by name" })`
          variable "users" {
            default = ["anna", "ben", "cleo"]
          }

          resource "aws_iam_user" "u" {
            for_each = toset(var.users)
            name     = each.key
          }
          # aws_iam_user.u["anna"]
          # aws_iam_user.u["ben"]
          # aws_iam_user.u["cleo"]
        `}
      </div>
    </div>
    <div class="block"><h3 class="block-title">🧪 Now remove Ben</h3>
      ${lab("tf-loops", "Playground: the index trap", "1) Apply “count”. 2) Delete \"ben\" from the list. 3) Plan. Then do the same with “for_each”.")}
    </div>
    <div class="block"><h3 class="block-title">🗺️ for_each with a map: the everyday pattern</h3>
      ${code({ title: "buckets, each a bit different" })`
        locals {
          buckets = {
            photos  = { public = true,  keep_days = 365 }
            orders  = { public = false, keep_days = 3650 }
            scratch = { public = false, keep_days = 7 }
          }
        }

        resource "aws_s3_bucket" "b" {
          for_each = local.buckets
          bucket   = "pie-lodge-\${each.key}"
          tags     = { KeepDays = each.value.keep_days }
        }

        output "photo_bucket" { value = aws_s3_bucket.b["photos"].arn }
        output "all_buckets"  { value = { for k, b in aws_s3_bucket.b : k => b.arn } }
      `}
    </div>
    <div class="block"><h3 class="block-title">⚖️ Which one?</h3>
      ${table(["Situation", "Use"], [
        ["On or off", "<code>count = var.enabled ? 1 : 0</code> (OpenTofu also has <code>lifecycle { enabled = … }</code>)"],
        ["N copies that are <b>all the same</b> and have no names", "<code>count = 3</code>"],
        ["Things with names, or with differences", "<code>for_each</code> ⭐"],
        ["Not sure", "<code>for_each</code>"],
      ])}
      <div class="note red"><h4>⛔ “Invalid for_each argument”</h4><p>The <b>keys</b> must be known while planning. A key that only exists after apply, like <code>aws_subnet.a.id</code>, isn't allowed. Use your <b>own</b> names as keys and put the ids in the <b>values</b>.</p></div>
      <p>Switching an existing resource from <code>count</code> to <code>for_each</code>? Write <code>moved</code> blocks, so nothing is rebuilt: see {{ch:state-surgery}}. And yes, <code>module</code> blocks can have <code>count</code> and <code>for_each</code> as well.</p>
    </div>
    ${quiz([
      { q: "Five databases with <code>count</code>. You remove the <b>first</b> name from the list. How many are touched?", opts: ["1", "All 5"], ok: 1, why: "Everyone moves up one number: four are changed or replaced, and the last is destroyed." },
      { q: "<code>for_each = [\"a\", \"b\"]</code> fails. Why?", opts: ["A list has no keys: use <code>toset()</code> or a map", "Two items are too few"], ok: 0, why: "for_each takes a map or a set of strings." },
    ])}
    ${recap(["<code>count</code> numbers, <code>for_each</code> names.", "With <code>count</code>, removing one from the middle shifts all the others.", "Default to <code>for_each</code>. Use <code>count</code> for on/off."])}`,
  });

  TF.add({
    id: "graph", part: "hcl", level: 2, minutes: 10,
    title: "The dependency graph",
    tag: "Nobody tells Terraform the order. It looks at who needs whom, and works it out.",
    html: () => `
    <div class="split">
      <div>
        <p>You can't hang a picture before the wall stands. A server needs its subnet, the subnet needs its network. Terraform finds this out from your <b>references</b>, and draws a map: the <b>dependency graph</b>.</p>
        <p>Then it starts with everything that needs <b>nothing</b>, and does things <b>at the same time</b> wherever it can (up to 10 at once). Destroying goes through the same map <span class="hl">backwards</span>.</p>
      </div>
      ${stage("graph", "Who needs whom?", "build, then destroy")}
    </div>
    ${eli5(`<p>Getting dressed: socks before shoes, shirt before jumper. But socks and shirt? Any order, or both at once if somebody helps you. Nobody has to write “step 1, step 2”. It's enough to know that <b>shoes need socks</b>.</p>`, "🧦")}
    <div class="block"><h3 class="block-title">🧪 See the order</h3>
      ${lab("graph", "Draw my graph", "Edit the code. The picture shows who needs whom, and the waves in which things are built.")}
    </div>
    <div class="block"><h3 class="block-title">🔗 Two kinds of “needs”</h3>
      <div class="grid g2">
        <div class="card do"><h4>Implicit: just use it ✅</h4>${hcl`
          resource "aws_subnet" "a" {
            vpc_id     = aws_vpc.main.id
            cidr_block = "10.0.1.0/24"
          }
        `}<p>The reference <b>is</b> the dependency. This is right 95% of the time.</p></div>
        <div class="card dont"><h4>Explicit: depends_on 🤏</h4>${hcl`
          resource "aws_instance" "app" {
            # …
            depends_on = [aws_iam_role_policy.read_photos]
          }
        `}<p>For a <b>hidden</b> need: the app reads photos when it starts, so the permission must exist, but no argument mentions it.</p></div>
      </div>
      <p>Use <code>depends_on</code> rarely, and write a comment why. On a whole <code>module</code> it's heavy: it makes many values “known after apply” and plans get fuzzy.</p>
    </div>
    <div class="block"><h3 class="block-title">🌀 The circle of doom</h3>
      ${comic([
        { e: "🥚🐔", say: "You first!", t: "Firewall A allows traffic from B. Firewall B allows traffic from A." },
        { e: "🤖🌀", say: "Error: Cycle", t: "Each needs the other's id first. There's <b>no</b> possible order." },
        { e: "✂️💡", say: "Split it!", t: "Make both firewalls <b>empty</b> first. Then add the rules as <b>separate</b> resources." },
      ])}
      <p>That's why newer provider versions have separate rule resources, such as <code>aws_vpc_security_group_ingress_rule</code>. They cut circles.</p>
    </div>
    <div class="block"><h3 class="block-title">🎨 See your own graph</h3>
      ${code({ title: "terminal", lang: "sh" })`
        $ terraform graph -format=mermaid      # paste into any Mermaid viewer (since 1.16)
        $ terraform graph | dot -Tsvg > graph.svg   # the classic way, with Graphviz
        $ terraform apply -parallelism=5       # fewer at once, if the cloud says "too fast"
      `}
    </div>
    ${quiz([
      { q: "A, B and C don't mention each other. In which order are they built?", opts: ["A, then B, then C", "At the same time", "Alphabetically, one per minute"], ok: 1, why: "No arrows between them, so they run in parallel." },
      { q: "Network ← subnet ← server. What is destroyed first?", opts: ["The network", "The server"], ok: 1, why: "Backwards: you take the picture down before you remove the wall." },
    ])}
    ${recap(["References make the graph; the graph makes the order.", "No connection = built in parallel. Destroy runs backwards.", "<code>depends_on</code> only for needs that no reference shows."])}`,
  });

  TF.add({
    id: "lifecycle", part: "hcl", level: 3, minutes: 11,
    title: "Lifecycle rules",
    tag: "New bridge before the old one falls. Never delete this. Ignore that. Five small rules with big effects.",
    html: () => `
    <div class="split">
      <div>
        <p>Normally, replacing means: <b>destroy</b> the old one, <b>then</b> create the new one. In between there's nothing, and your visitors notice.</p>
        <p>Inside every resource you may put a <code>lifecycle</code> block with special wishes. Each is one line, and each can save a weekend.</p>
      </div>
      ${stage("lifecycle", "Swapping a bridge", "try both orders")}
    </div>
    ${code({ title: "all the rules in one place" })`
      resource "aws_instance" "web" {
        # …
        lifecycle {
          create_before_destroy = true              # new one first, then remove the old
          prevent_destroy       = true              # refuse any plan that deletes me
          ignore_changes        = [tags, ami]       # others may change these
          replace_triggered_by  = [terraform_data.version]   # replace me when that changes
          destroy               = false             # leaving the code? just forget me (1.16+)

          precondition {
            condition     = var.env != "prod" || var.servers >= 2
            error_message = "Production needs at least two servers."
          }
        }
      }
    `}
    <p class="muted">(You'd never use them all at once. <code>prevent_destroy</code> with <code>create_before_destroy</code> makes no sense, for example.)</p>
    <div class="block"><h3 class="block-title">🃏 One by one</h3>
      ${flips([
        { e: "🌉", t: "create_before_destroy", c: "var(--n-green)", back: "<p>For servers, certificates, launch templates. <b>Catch:</b> two exist for a moment, so a fixed unique <code>name</code> clashes. Use <code>name_prefix</code>. It also spreads to everything the resource depends on.</p>" },
        { e: "🔒", t: "prevent_destroy", c: "var(--n-red)", back: "<p>For databases, state buckets, encryption keys. The plan <b>fails</b> instead. <b>Catch:</b> if you delete the whole block, the rule goes with it. So use the cloud's own <code>deletion_protection</code> too.</p>" },
        { e: "🙈", t: "ignore_changes", c: "var(--n-yellow)", back: "<p>For fields somebody else owns: an autoscaler changes the count, a tool adds tags. <b>Catch:</b> you won't hear about real problems there either. Never <code>all</code> without a very good reason.</p>" },
        { e: "⛓️", t: "replace_triggered_by", c: "var(--n-blue)", back: "<p>“When <b>that</b> changes, rebuild <b>me</b>.” It points to resources, not plain values. Wrap a value in <code>terraform_data</code> to use it.</p>" },
        { e: "🕊️", t: "destroy = false", c: "var(--n-purple)", back: "<p>New in 1.16. If this resource should be destroyed, Terraform only <b>forgets</b> it and leaves the real thing running. Good for data you must never lose.</p>" },
        { e: "✅", t: "pre- & postcondition", c: "var(--n-teal)", back: "<p>Questions asked <b>before</b> and <b>after</b> building. A wrong answer stops the run with your own message. More in {{ch:testing}}.</p>" },
      ])}
    </div>
    <div class="block"><h3 class="block-title">🧪 Feel the difference</h3>
      ${lab("tf-lifecycle", "Playground: lifecycle", "Apply first. Then change the ami and plan. Add or remove a rule and plan again.")}
    </div>
    <div class="block"><h3 class="block-title">🧭 Which rule for which thing?</h3>
      ${table(["Thing", "Good rules"], [
        ["🖥️ Web servers, launch templates, TLS certificates", "<code>create_before_destroy</code>"],
        ["🗄️ Databases, 🪣 buckets with data, 🔑 keys", "<code>prevent_destroy</code> + the cloud's own deletion protection + backups"],
        ["📈 An autoscaled group", "<code>ignore_changes = [desired_capacity]</code>"],
        ["🐳 A container service deployed by another pipeline", "<code>ignore_changes = [task_definition]</code> or the image field"],
      ])}
    </div>
    ${quiz([
      { q: "An autoscaler set 7 servers; your code says 3. Every plan wants to go back to 3. Best fix?", opts: ["<code>prevent_destroy</code>", "<code>ignore_changes</code> on the count", "Change the code to 7"], ok: 1, why: "The autoscaler owns that number. Tell Terraform to leave it alone." },
      { q: "<code>prevent_destroy</code> is set. A colleague deletes the whole resource block and applies. Safe?", opts: ["Yes", "No, the rule was deleted together with the block"], ok: 1, why: "That's why you also switch on deletion protection <b>in the cloud</b>." },
    ])}
    ${recap(["<code>create_before_destroy</code>: no gap. <code>prevent_destroy</code>: no accidents. <code>ignore_changes</code>: shared ownership.", "Protect data twice: here, and in the cloud itself.", "Every rule has a catch. Write a comment why it's there."])}`,
  });
})();
