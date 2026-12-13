/* Part 4 · Modules & big projects — modules, good-modules, environments, structure, stacks */
(function () {
  const { stage, eli5, flips, table, quiz, recap, term, comic, flow, sketch, steps, seq, tabs, dodont, lab, stepper } = TF;

  TF.add({
    id: "modules", part: "modules", level: 2, minutes: 11,
    title: "Modules: building kits",
    tag: "Pack twelve blocks into one box with a nice label, and use it as often as you like.",
    html: () => `
    <div class="split">
      <div>
        <p>A proper private bucket needs about six blocks: the bucket, encryption, versioning, public access off, old files deleted, logs. Will you copy those six every time? And fix a mistake in 40 places?</p>
        <p>Put them in a folder and give it inputs and outputs. That folder is a <b>module</b>. Using it takes <span class="hl">four lines</span>.</p>
      </div>
      ${stage("modules", "One kit, many houses", "press a button")}
    </div>
    ${eli5(`<p>A LEGO set! In the box is a <b>whole fire station</b>. You don't invent it brick by brick. You only decide: red or blue, one garage door or two. The decisions are the <b>variables</b>. The finished station has a door where a road can connect: that's an <b>output</b>.</p>`, "🧱")}
    <div class="block"><h3 class="block-title">🔍 Any folder is a module</h3>
      <p>You've been writing modules all along! The folder in which you run Terraform is the <b>root module</b>. Folders it calls are <b>child modules</b>.</p>
      <div class="tree">pie-lodge/
├── main.tf                 <i>root: calls the kit</i>
└── modules/
    └── private-bucket/
        ├── main.tf         <i>the six blocks</i>
        ├── variables.tf    <i>the decisions (inputs)</i>
        ├── outputs.tf      <i>the connections (outputs)</i>
        └── README.md       <i>how to use it</i></div>
      <div class="grid g2">
        ${code({ title: "modules/private-bucket/main.tf" })`
          variable "name" { type = string }
          variable "keep_days" {
            type    = number
            default = 365
          }

          resource "aws_s3_bucket" "this" {
            bucket = var.name
          }
          resource "aws_s3_bucket_versioning" "this" {
            bucket = aws_s3_bucket.this.id
            versioning_configuration { status = "Enabled" }
          }
          resource "aws_s3_bucket_public_access_block" "this" {
            bucket                  = aws_s3_bucket.this.id
            block_public_acls       = true
            block_public_policy     = true
            ignore_public_acls      = true
            restrict_public_buckets = true
          }
          # … encryption, cleaning up old files

          output "arn" { value = aws_s3_bucket.this.arn }
        `}
        ${code({ title: "main.tf: using it twice" })`
          module "photos" {
            source = "./modules/private-bucket"
            name   = "pie-lodge-photos"
          }

          module "invoices" {
            source    = "./modules/private-bucket"
            name      = "pie-lodge-invoices"
            keep_days = 3650
          }

          # read an output: module.NAME.OUTPUT
          output "photos_arn" {
            value = module.photos.arn
          }
        `}
      </div>
      <p>Values go <b>in</b> through variables, and come <b>out</b> through outputs. There's no other door: a module can't peek at your variables, and you can't peek at its resources.</p>
    </div>
    <div class="block"><h3 class="block-title">🏪 Where can a module come from?</h3>
      ${table(["Source", "Looks like", "Version"], [
        ["📁 a folder", "<code>\"./modules/vpc\"</code>", "none: it's your own code"],
        ["🏪 the public Registry", "<code>\"terraform-aws-modules/vpc/aws\"</code>", "<code>version = \"~> 6.0\"</code>"],
        ["🏢 a private registry", "<code>\"app.terraform.io/pie-lodge/vpc/aws\"</code>", "<code>version = \"~> 2.1\"</code>"],
        ["🐙 Git", "<code>\"git::https://github.com/pie/tf-vpc.git?ref=v2.1.0\"</code>", "the <code>ref</code>: use a tag, never a branch"],
        ["🪣 a bucket", "<code>\"s3::https://…/vpc.zip\"</code>", "in the file name"],
      ])}
      <p>After adding a module, run <code>terraform init</code>. The lock file does <b>not</b> pin modules, only providers. So pin the version yourself.</p>
    </div>
    <div class="block"><h3 class="block-title">🎁 Standing on giants</h3>
      <p>A solid AWS network takes about 25 resources. Or this:</p>
      ${code({ title: "network.tf" })`
        module "vpc" {
          source  = "terraform-aws-modules/vpc/aws"
          version = "~> 6.0"

          name = "pie-lodge"
          cidr = "10.0.0.0/16"

          azs             = ["eu-west-1a", "eu-west-1b"]
          private_subnets = ["10.0.1.0/24", "10.0.2.0/24"]
          public_subnets  = ["10.0.101.0/24", "10.0.102.0/24"]

          enable_nat_gateway = true
          single_nat_gateway = true     # cheaper. For production: one per zone
        }
      `}
      <p>Azure has the official <b>Azure Verified Modules</b> (names start with <code>Azure/avm-</code>), Google has <code>terraform-google-modules</code>.</p>
      ${dodont(["Read the module's code, or at least its resource list, once", "Pin the version", "Wrap it, if your company needs its own rules"], ["Use a module with 200 options when you need three resources", "Trust any module just because it's on the Registry", "Upgrade a major version without reading the notes"])}
    </div>
    ${quiz([
      { q: "How do you read the output <code>arn</code> of <code>module \"photos\"</code>?", opts: ["<code>module.photos.arn</code>", "<code>photos.arn</code>", "<code>output.photos.arn</code>"], ok: 0, why: "module, its name, the output's name." },
      { q: "Why not point <code>?ref=main</code> at a branch?", opts: ["Branches are slow", "It can change any day, and so can your plan"], ok: 1, why: "A tag like <code>v2.1.0</code> stays what it was." },
    ])}
    ${recap(["A module is a folder with inputs and outputs.", "<code>module \"name\" { source = … }</code>, then <code>module.name.output</code>.", "Registry modules save weeks. Pin them, and know what's inside."])}`,
  });

  TF.add({
    id: "good-modules", part: "modules", level: 3, minutes: 10,
    title: "Designing good modules",
    tag: "Few buttons, good defaults, one job. Like a good toaster.",
    html: () => `
    <div class="split">
      <div>
        <p>A good module is like a toaster: one slot, one lever, one dial. It has a hundred parts inside, and you never think about them.</p>
        <p>A bad module is a cockpit: 140 switches, one for every wire. Then you could just as well use the wires. <span class="hl">A module must make a decision for you</span>, or it isn't worth having.</p>
      </div>
      ${stage("good-modules", "Toaster or cockpit?", "press a button")}
    </div>
    <div class="block"><h3 class="block-title">📏 Seven rules</h3>
      ${steps([
        "<b>One job.</b> “A web service”, “a private bucket”. If the description needs the word “and” twice, split it.",
        "<b>Add something.</b> A module around one single resource, passing everything through, only adds work. Bundle things that belong together, and bake in your rules.",
        "<b>Few inputs, safe defaults.</b> Encryption on, public access off, without being asked. Dangerous things must be switched on <b>knowingly</b>.",
        "<b>Useful outputs.</b> Always the id, the name and the ARN. People will want to connect things.",
        "<b>No <code>provider</code> blocks inside.</b> The caller decides on the account and region. Otherwise you can't use <code>count</code> or <code>for_each</code> on the module, or remove it cleanly.",
        "<b>Keep it flat.</b> Root → module, perhaps one more. Five levels deep, nobody finds anything.",
        "<b>Version it and write a README</b> with an example that works. <code>terraform-docs</code> writes the tables for you.",
      ])}
    </div>
    <div class="block"><h3 class="block-title">🧬 Put together, don't nest</h3>
      <p>Don't let the database module create its own network. <b>Give</b> it one. Then it also works with a network that already exists.</p>
      <div class="grid g2">
        <div class="card dont"><h4>Nesting dolls</h4>${hcl`
          module "shop" {
            source   = "./modules/everything"
            vpc_cidr = "10.0.0.0/16"
            db_size  = "small"
            # network, database, cluster: all inside.
            # want only the database? Tough luck.
          }
        `}</div>
        <div class="card do"><h4>Building blocks</h4>${hcl`
          module "network" {
            source = "./modules/network"
            cidr   = "10.0.0.0/16"
          }
          module "database" {
            source     = "./modules/database"
            subnet_ids = module.network.private_subnets
          }
        `}</div>
      </div>
    </div>
    <div class="block"><h3 class="block-title">🔌 Two accounts in one module</h3>
      <p>If a module needs a <b>second</b> connection, for example a DNS account, it says so, and the caller plugs it in:</p>
      <div class="grid g2">
        ${code({ title: "inside the module" })`
          terraform {
            required_providers {
              aws = {
                source                = "hashicorp/aws"
                version               = ">= 6.0"
                configuration_aliases = [aws.dns]
              }
            }
          }
        `}
        ${code({ title: "the caller" })`
          module "site" {
            source = "./modules/site"
            providers = {
              aws     = aws
              aws.dns = aws.dns_account
            }
          }
        `}
      </div>
      <p>Notice: modules ask for a <b>minimum</b> version (<code>>= 6.0</code>), and the root pins tightly (<code>~> 6.75</code>). That way ten modules can live together.</p>
    </div>
    <div class="block"><h3 class="block-title">🔢 Version numbers that mean something</h3>
      ${table(["Change", "New version", "Why"], [
        ["fixed a bug, same buttons", "1.4.2 → 1.4.<b>3</b>", "patch: just take it"],
        ["a new optional input", "1.4.3 → 1.<b>5</b>.0", "minor: nothing breaks"],
        ["renamed an input, a new required one, or resources get <b>replaced</b>", "1.5.0 → <b>2</b>.0.0", "major: read first"],
      ])}
      <p>Renamed something inside? Ship <code>moved</code> blocks with it, and your users won't even notice. An old input? Mark it <code>deprecated = "use X"</code> for one version first (since 1.15).</p>
    </div>
    <div class="block"><h3 class="block-title">🆕 Module versions from a variable</h3>
      <p>For years, <code>source</code> and <code>version</code> had to be plain text. Since 1.15 a <b>const</b> variable (or a local made from one) is allowed:</p>
      ${hcl`
        variable "network_version" {
          type    = string
          const   = true            # must be known before anything else happens
          default = "6.9.0"
        }

        module "vpc" {
          source  = "terraform-aws-modules/vpc/aws"
          version = var.network_version
        }
      `}
    </div>
    ${quiz([
      { q: "Your module has one resource and 60 inputs that are passed straight through. It is…", opts: ["very flexible, perfect", "a thin wrapper: better use the resource directly"], ok: 1, why: "It makes no decisions and adds a layer to maintain." },
      { q: "Where does the <code>provider \"aws\"</code> block go?", opts: ["In each module", "Only in the root"], ok: 1, why: "Modules only say which providers they <b>need</b>." },
      { q: "You rename an input. New version number?", opts: ["patch", "minor", "major"], ok: 2, why: "Everybody's code breaks until they change it." },
    ])}
    ${recap(["One job, few inputs, safe defaults, useful outputs.", "Pass things in instead of creating them inside.", "No provider blocks in modules. Semantic versions, tags, README, examples."])}`,
  });

  TF.add({
    id: "environments", part: "modules", level: 3, minutes: 11,
    title: "Dev, staging, production",
    tag: "Three islands from the same kit. How do you keep them alike, and apart?",
    html: () => `
    <div class="split">
      <div>
        <p>You want to try changes on a small copy first. So you have <b>environments</b>: <i>dev</i> to play, <i>staging</i> to rehearse, <i>production</i> for real customers.</p>
        <p>Two wishes pull against each other. They should be <b>alike</b>, or testing is worthless. And they should be <b>apart</b>, so that a mistake in dev can <span class="hl">never</span> hurt production.</p>
      </div>
      ${stage("environments", "Three islands, one kit", "roll out a change")}
    </div>
    <div class="block"><h3 class="block-title">🗂️ Four ways to do it</h3>
      ${tabs([
        { label: "📁 One folder each ⭐", html: `<div class="tree">live/
├── dev/      main.tf  backend.tf  <i>→ state "dev"</i>
├── staging/  main.tf  backend.tf  <i>→ state "staging"</i>
└── prod/     main.tf  backend.tf  <i>→ state "prod"</i>
modules/
└── shop/     <i>all the real content lives here, once</i></div>` + code({ title: "live/prod/main.tf" })`
          module "shop" {
            source  = "git::https://github.com/pie/shop.git?ref=v1.8.0"   # dev may already use v1.9.0
            env     = "prod"
            servers = 6
            size    = "large"
          }
        ` + `<p>👍 Easy to see, separate states, separate accounts, versions can move one by one. 👎 A little repetition.</p>` },
        { label: "📄 One folder, many tfvars", html: `<div class="tree">infra/
├── main.tf …
└── envs/
    ├── dev.tfvars      dev.s3.tfbackend
    └── prod.tfvars     prod.s3.tfbackend</div>` + code({ title: "terminal", lang: "sh" })`
          $ terraform init -reconfigure -backend-config=envs/prod.s3.tfbackend
          $ terraform apply -var-file=envs/prod.tfvars
        ` + `<p>👍 No repetition, really the same code. 👎 Use the wrong file once, and dev settings land in production. Let only the <b>pipeline</b> type these commands.</p>` },
        { label: "🪪 CLI workspaces", html: code({ title: "terminal", lang: "sh" })`
          $ terraform workspace new dev
          $ terraform workspace select prod
          # in the code: terraform.workspace == "prod" ? 6 : 1
        ` + `<p>One folder, one backend, several states. 👍 Great for <b>short-lived copies</b>, such as one per pull request. 👎 For prod it's risky: same account and login, and you can't see from the code which one is active. HashiCorp itself advises against it for strong separation.</p><p class="muted">“Workspaces” in HCP Terraform are something else: each one is a full project of its own, with its own variables and rights ({{ch:hcp}}).</p>` },
        { label: "🧩 Terragrunt & Stacks", html: `<p><b>Terragrunt</b> is a popular extra tool that removes the repetition between folders: one place for the backend, the providers and shared inputs. <b>Terraform Stacks</b> is HashiCorp's own answer, on HCP Terraform: {{ch:stacks}}.</p>` + code({ title: "prod/shop/terragrunt.hcl" })`
          include "root" {
            path = find_in_parent_folders("root.hcl")
          }
          terraform {
            source = "git::https://github.com/pie/modules.git//shop?ref=v1.8.0"
          }
          inputs = {
            env     = "prod"
            servers = 6
          }
        ` },
      ])}
    </div>
    <div class="block"><h3 class="block-title">🧪 Which one fits me?</h3>${lab("env-picker", "Three questions, one answer", "Tap your answers.")}</div>
    <div class="block"><h3 class="block-title">🧱 Real walls</h3>
      <p>The strongest separation isn't in the code. It's a <b>separate account</b>: an AWS account, an Azure subscription, a Google Cloud project for each environment. If the dev login simply <b>can't</b> reach production, no typo in the world can.</p>
      ${flow([{ e: "🧪", t: "dev", s: "own account · small · everyone may apply", c: "var(--n-green)" }, { e: "🎭", t: "staging", s: "own account · same shape as prod", c: "var(--n-yellow)", a: "same version, later" }, { e: "🏬", t: "prod", s: "own account · only the pipeline", c: "var(--n-red)", a: "approved" }], "The same module version travels from left to right.")}
    </div>
    ${dodont(["Same modules everywhere, different <b>numbers</b>", "Promote versions: dev → staging → prod", "Show the environment loudly: in names, tags and the prompt"], ["Sprinkle <code>var.env == \"prod\" ? … : …</code> over fifty places. Put the differences in one map", "Give each environment its own Git <b>branch</b>: they drift apart, and merging hurts", "One state for all environments"])}
    ${quiz([
      { q: "Best use of CLI workspaces?", opts: ["Strictly separating production", "Short-lived test copies of the same thing"], ok: 1, why: "They share code, backend and login, so the wall is thin." },
      { q: "What protects production best from a mistake in dev?", opts: ["A comment saying PROD!!", "A separate account with separate logins"], ok: 1, why: "What you can't reach, you can't break." },
    ])}
    ${recap(["Alike in shape, different in numbers, separate in state and account.", "Folders per environment calling versioned modules is the solid default.", "Workspaces for short-lived copies. No long-lived branches per environment."])}`,
  });

  TF.add({
    id: "structure", part: "modules", level: 3, minutes: 11,
    title: "Splitting it up",
    tag: "One giant state is like one giant fuse: when it blows, the whole house is dark.",
    html: () => `
    <div class="split">
      <div>
        <p>At first, everything fits in one project. A year later it's 900 resources, a plan takes eleven minutes, and a change to a dashboard might touch the database.</p>
        <p>The <b>blast radius</b> is everything that could break when one run goes wrong. <span class="hl">Small states make small explosions.</span></p>
      </div>
      ${stage("structure", "Blast radius", "press the red button")}
    </div>
    <div class="block"><h3 class="block-title">🧪 One big state, or several?</h3>${lab("blast", "The blast radius lab", "Choose how to split, then let something go wrong.")}</div>
    <div class="block"><h3 class="block-title">🥞 Layers: slow below, fast above</h3>
      ${flow([{ e: "🪨", t: "Foundation", s: "accounts, org rules, state buckets · changes yearly", c: "var(--n-purple)" }, { e: "🌐", t: "Network", s: "VPC, DNS zones · monthly", c: "var(--n-blue)" }, { e: "🗄️", t: "Data & platform", s: "databases, clusters · weekly", c: "var(--n-orange)" }, { e: "🥧", t: "Apps", s: "services, queues, alarms · daily", c: "var(--n-green)" }], "Split where the speed, the owner or the danger changes.")}
      ${table(["Good reason to split", "Bad reason"], [
        ["another <b>team</b> owns it", "“one folder per resource type looks tidy”"],
        ["it changes at another <b>speed</b>", "“somebody on the internet said 50 resources is the maximum”"],
        ["breaking it would be much <b>worse</b>", "“every microservice needs five states”"],
        ["plans take longer than a few minutes", "because you can"],
      ])}
    </div>
    <div class="block"><h3 class="block-title">🌉 How do the parts find each other?</h3>
      <p>The app needs the network's subnet ids, and those are in another state now. Three bridges:</p>
      ${tabs([
        { label: "🔎 Look it up ⭐", html: `<p>Ask the <b>cloud</b>, by a tag or a name. No connection between the states at all.</p>` + hcl`
          data "aws_subnets" "private" {
            tags = { Tier = "private", Project = "pie-lodge" }
          }
        ` },
        { label: "📮 A shared noticeboard", html: `<p>The network project writes its ids into a small parameter store; the others read them there.</p>` + hcl`
          # network project
          resource "aws_ssm_parameter" "subnets" {
            name  = "/network/private_subnets"
            type  = "StringList"
            value = join(",", module.vpc.private_subnets)
          }

          # app project
          data "aws_ssm_parameter" "subnets" {
            name = "/network/private_subnets"
          }
        ` },
        { label: "📒 Read the other state", html: `<p>Easy, but whoever may read the outputs may read the <b>whole</b> state, secrets included.</p>` + hcl`
          data "terraform_remote_state" "network" {
            backend = "s3"
            config = {
              bucket = "pie-lodge-tfstate"
              key    = "network/prod/terraform.tfstate"
              region = "eu-west-1"
            }
          }
          # data.terraform_remote_state.network.outputs.private_subnets
        ` },
      ])}
    </div>
    <div class="block"><h3 class="block-title">🏠 One Git repository, or many?</h3>
      ${table(["", "One repo for all", "Many repos"], [
        ["👍", "everything in one place, one change across layers, one set of checks", "clear owners, small, separate rights"],
        ["👎", "needs smart pipelines that only plan what changed", "changes across repos need several pull requests"],
        ["Fits", "small and middle-sized companies, one platform team", "many independent teams"],
      ])}
      <p>A popular mix: <b>one repo for live configuration</b>, and <b>one per shared module</b>, because modules need their own version tags.</p>
    </div>
    ${quiz([
      { q: "Best line to cut along?", opts: ["All security groups in one state, all servers in another", "Network in one state, each app in its own"], ok: 1, why: "Cut by owner, speed and danger, not by resource type. Otherwise every change needs both states." },
      { q: "Why prefer a data source over reading the other project's state?", opts: ["The state holds far more than you need, including secrets", "Data sources are free"], ok: 0, why: "Give access to the answer, not to the whole notebook." },
    ])}
    ${recap(["Small states = small blast radius, fast plans.", "Split by owner, speed and danger. Slow layers below, fast ones above.", "Connect with look-ups or a parameter store, rather than by sharing state."])}`,
  });

  TF.add({
    id: "stacks", part: "modules", level: 4, minutes: 8,
    title: "Terraform Stacks",
    tag: "Draw the whole system once, then press “copy” for every region and environment.",
    html: () => `
    <div class="split">
      <div>
        <p>You have split things up: network, database, app. Now you want all of that in <b>dev</b>, <b>staging</b> and <b>prod</b>, and prod in <b>three regions</b>. That makes 15 states, and somebody has to apply them in the right order.</p>
        <p>A <b>Stack</b> describes the set <b>once</b> (its <i>components</i>) and lists the places where it shall exist (its <i>deployments</i>). HCP Terraform does the rest.</p>
      </div>
      ${stage("stacks", "The copier", "add a deployment")}
    </div>
    <div class="note orange"><h4>📍 Where does it run?</h4><p>Stacks need <b>HCP Terraform</b>. They don't work with a plain bucket backend, and not in OpenTofu. If that's not you, read this page for the idea, and use folders or Terragrunt ({{ch:environments}}).</p></div>
    <div class="block"><h3 class="block-title">✌️ Two kinds of files</h3>
      <div class="grid g2">
        ${code({ title: "shop.tfcomponent.hcl: WHAT" })`
          component "network" {
            source = "./modules/network"
            inputs = {
              cidr = var.cidr
            }
            providers = { aws = provider.aws.this }
          }

          component "shop" {
            source = "./modules/shop"
            inputs = {
              subnets = component.network.private_subnets
              servers = var.servers
            }
            providers = { aws = provider.aws.this }
          }
        `}
        ${code({ title: "shop.tfdeploy.hcl: WHERE" })`
          identity_token "aws" {
            audience = ["aws.workload.identity"]
          }

          deployment "dev" {
            inputs = {
              region   = "eu-west-1"
              role_arn = "arn:aws:iam::111111111111:role/tfc"
              token    = identity_token.aws.jwt
              cidr     = "10.0.0.0/16"
              servers  = 1
            }
          }

          deployment "prod_tokyo" {
            inputs = {
              region   = "ap-northeast-1"
              role_arn = "arn:aws:iam::222222222222:role/tfc"
              token    = identity_token.aws.jwt
              cidr     = "10.8.0.0/16"
              servers  = 6
            }
          }
        `}
      </div>
      <p>Each deployment has its <b>own state</b>, so a problem in dev stays in dev. Components know their order, because one uses the output of another.</p>
    </div>
    <div class="block"><h3 class="block-title">🧩 Stacks, modules, workspaces: who is who?</h3>
      ${term([
        ["Module", "A kit of resources. Reusable, knows nothing about where it's used.", "var(--n-green)"],
        ["Component", "One module, used in a Stack, with its inputs and its provider.", "var(--n-purple)"],
        ["Deployment", "One full copy of all components: one environment, one region.", "var(--n-orange)"],
        ["Deployment group", "Deployments that follow the same approval rules, e.g. “auto-approve if nothing is deleted”.", "var(--n-blue)"],
        ["Linked Stacks", "One Stack can publish values that another one uses.", "var(--n-pink)"],
      ])}
      ${table(["Use Stacks when…", "Don't when…"], [
        ["the same set exists in many regions or accounts", "you have one or two environments"],
        ["the parts depend on each other", "you don't use HCP Terraform"],
        ["you're tired of applying five workspaces in order", "you need more than its limits (20 deployments, 100 components, 10,000 resources per Stack at the time of writing)"],
      ])}
    </div>
    ${quiz([
      { q: "You open a shop in Brazil. In a Stack you…", opts: ["copy five folders", "add one <code>deployment</code> block"], ok: 1, why: "The components are already described." },
      { q: "Do all deployments share one state?", opts: ["Yes", "No, each has its own"], ok: 1, why: "That keeps the blast radius small." },
    ])}
    ${recap(["Components say what, deployments say where.", "Each deployment has its own state and can be rolled out step by step.", "Needs HCP Terraform. The idea, “describe once, deploy many”, is useful everywhere."])}`,
  });
})();
