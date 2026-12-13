/* Part 5 · AWS, Azure & Google Cloud — cloud-map, aws, azure, gcp, beyond, project */
(function () {
  const { stage, eli5, flips, table, quiz, recap, term, comic, flow, sketch, steps, seq, tabs, dodont, lab, stepper, deeper } = TF;
  const H = (t, c) => `<span class="badge ${c}">${t}</span>`;

  TF.add({
    id: "cloud-map", part: "clouds", level: 1, minutes: 9,
    title: "One idea, three clouds",
    tag: "Every cloud has computers, boxes, networks and locks. They just give them different names.",
    html: () => `
    ${stage("cloud-map", "Three islands", "tap an island")}
    <p>A car is a car, whether it says <i>Auto</i>, <i>coche</i> or <i>kuruma</i>. Once you know one cloud, the others are mostly <b>vocabulary</b>. Terraform helps: the grammar (<code>resource</code>, <code>variable</code>, <code>plan</code>) stays exactly the same.</p>
    <div class="block"><h3 class="block-title">🗿 The Rosetta table</h3>
      <div class="tbl-wrap"><table class="t"><thead><tr><th>What you need</th><th class="o-aws">🟠 AWS</th><th class="o-az">🔵 Azure</th><th class="o-gcp">🟢 Google Cloud</th></tr></thead><tbody>
      ${[
        ["🧳 The outer box", "Account", "Subscription (in a tenant)", "Project (in an organisation)"],
        ["📁 A folder for things", "none (use tags)", "<code>azurerm_resource_group</code> required!", "the project itself"],
        ["🌐 Private network", "<code>aws_vpc</code>", "<code>azurerm_virtual_network</code>", "<code>google_compute_network</code>"],
        ["🧱 Part of a network", "<code>aws_subnet</code> (one zone)", "<code>azurerm_subnet</code> (whole region)", "<code>google_compute_subnetwork</code> (whole region)"],
        ["🛡️ Firewall", "<code>aws_security_group</code>", "<code>azurerm_network_security_group</code>", "<code>google_compute_firewall</code>"],
        ["🖥️ Virtual machine", "<code>aws_instance</code>", "<code>azurerm_linux_virtual_machine</code>", "<code>google_compute_instance</code>"],
        ["🪣 Files", "<code>aws_s3_bucket</code>", "<code>azurerm_storage_account</code> + container", "<code>google_storage_bucket</code>"],
        ["🗄️ SQL database", "<code>aws_db_instance</code>", "<code>azurerm_postgresql_flexible_server</code>", "<code>google_sql_database_instance</code>"],
        ["⚡ Run a function", "<code>aws_lambda_function</code>", "<code>azurerm_linux_function_app</code>", "<code>google_cloudfunctions2_function</code>"],
        ["🐳 Run a container", "<code>aws_ecs_service</code>", "<code>azurerm_container_app</code>", "<code>google_cloud_run_v2_service</code>"],
        ["☸️ Kubernetes", "<code>aws_eks_cluster</code>", "<code>azurerm_kubernetes_cluster</code>", "<code>google_container_cluster</code>"],
        ["👤 A robot's identity", "IAM role", "managed identity", "service account"],
        ["🔐 Secrets", "Secrets Manager", "Key Vault", "Secret Manager"],
        ["🔤 DNS", "<code>aws_route53_zone</code>", "<code>azurerm_dns_zone</code>", "<code>google_dns_managed_zone</code>"],
      ].map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join("")}</tr>`).join("")}
      </tbody></table></div>
    </div>
    <div class="block"><h3 class="block-title">🧪 Translate it</h3>${lab("rosetta", "The same bucket, three dialects", "Pick a thing, then switch between the clouds.")}</div>
    <div class="block"><h3 class="block-title">🔌 Hello, provider</h3>
      ${tabs([
        { label: "🟠 AWS", html: code({ title: "providers.tf" })`
          terraform {
            required_providers {
              aws = { source = "hashicorp/aws", version = "~> 6.0" }
            }
          }
          provider "aws" {
            region = "eu-west-1"
          }
        ` + code({ title: "log in", lang: "sh" })`
          $ aws sso login          # companies
          $ aws login              # or: log in with your console user
        ` },
        { label: "🔵 Azure", html: code({ title: "providers.tf" })`
          terraform {
            required_providers {
              azurerm = { source = "hashicorp/azurerm", version = "~> 5.0" }
            }
          }
          provider "azurerm" {
            features {}                                   # required, even when empty
            subscription_id = var.subscription_id
            resource_providers_to_register = [            # new in 5.x: nothing is switched on by itself
              "Microsoft.Network", "Microsoft.Storage", "Microsoft.Compute",
            ]
          }
        ` + code({ title: "log in", lang: "sh" })`
          $ az login
          $ az account set --subscription "pie-dev"
        ` },
        { label: "🟢 Google Cloud", html: code({ title: "providers.tf" })`
          terraform {
            required_providers {
              google = { source = "hashicorp/google", version = "~> 8.0" }
            }
          }
          provider "google" {
            project = "pie-lodge-dev"
            region  = "europe-west1"
          }
        ` + code({ title: "log in", lang: "sh" })`
          $ gcloud auth application-default login
        ` },
      ])}
    </div>
    <div class="note"><h4>🌈 “So can I move from AWS to Azure by changing one word?”</h4><p>No. The <b>workflow</b> moves with you: files, plan, state, modules, reviews. The <b>resources</b> have to be rewritten, because the services really are different. It's still far easier than starting with three different tools.</p></div>
    ${quiz([
      { q: "Which cloud insists on a “resource group”?", opts: ["AWS", "Azure", "Google Cloud"], ok: 1, why: "In Azure, everything lives in a resource group. Delete the group, and everything in it goes." },
      { q: "An AWS subnet covers…", opts: ["a whole region", "one availability zone"], ok: 1, why: "In Azure and Google Cloud a subnet stretches over the region. A classic surprise when changing clouds." },
    ])}
    ${recap(["Same ideas, other names. The Terraform part stays the same.", "Log in with the cloud's own tool, never with keys in code.", "Changing clouds means rewriting resources, not learning a new tool."])}`,
  });

  TF.add({
    id: "aws", part: "clouds", level: 2, minutes: 15,
    title: "Terraform on AWS",
    tag: "From one bucket to a web shop with a load balancer and a database.",
    html: () => `
    ${stage("aws", "The orange island", "build it, layer by layer")}
    <div class="block"><h3 class="block-title">1️⃣ A bucket that is done properly</h3>
      <p>On AWS, one “thing” is often several small resources. A bucket has its settings next to it, not inside it.</p>
      ${code({ title: "storage.tf" })`
        resource "aws_s3_bucket" "photos" {
          bucket = "pie-lodge-photos-\${var.env}"    # unique in the whole world!
        }

        resource "aws_s3_bucket_versioning" "photos" {
          bucket = aws_s3_bucket.photos.id
          versioning_configuration {
            status = "Enabled"
          }
        }

        resource "aws_s3_bucket_public_access_block" "photos" {
          bucket                  = aws_s3_bucket.photos.id
          block_public_acls       = true
          block_public_policy     = true
          ignore_public_acls      = true
          restrict_public_buckets = true
        }

        resource "aws_s3_bucket_lifecycle_configuration" "photos" {
          bucket = aws_s3_bucket.photos.id
          rule {
            id     = "tidy-up"
            status = "Enabled"
            filter {}
            noncurrent_version_expiration {
              noncurrent_days = 30
            }
          }
        }
      `}
    </div>
    <div class="block"><h3 class="block-title">2️⃣ A web server, from zero</h3>
      <p>The classic: network → subnet → way out → firewall → computer. Read it from top to bottom; every arrow is a reference.</p>
      ${code({ title: "server.tf" })`
        resource "aws_vpc" "main" {
          cidr_block           = "10.0.0.0/16"
          enable_dns_hostnames = true
          tags = { Name = "pie-\${var.env}" }
        }

        resource "aws_subnet" "public" {
          vpc_id                  = aws_vpc.main.id
          cidr_block              = cidrsubnet(aws_vpc.main.cidr_block, 8, 1)   # 10.0.1.0/24
          map_public_ip_on_launch = true
        }

        resource "aws_internet_gateway" "main" {          # the door to the internet
          vpc_id = aws_vpc.main.id
        }

        resource "aws_route_table" "public" {             # the signpost to the door
          vpc_id = aws_vpc.main.id
          route {
            cidr_block = "0.0.0.0/0"
            gateway_id = aws_internet_gateway.main.id
          }
        }

        resource "aws_route_table_association" "public" {
          subnet_id      = aws_subnet.public.id
          route_table_id = aws_route_table.public.id
        }

        resource "aws_security_group" "web" {
          name_prefix = "pie-web-"
          vpc_id      = aws_vpc.main.id
        }

        resource "aws_vpc_security_group_ingress_rule" "http" {
          security_group_id = aws_security_group.web.id
          cidr_ipv4         = "0.0.0.0/0"
          from_port         = 80
          to_port           = 80
          ip_protocol       = "tcp"
        }

        resource "aws_vpc_security_group_egress_rule" "all" {
          security_group_id = aws_security_group.web.id
          cidr_ipv4         = "0.0.0.0/0"
          ip_protocol       = "-1"
        }

        data "aws_ssm_parameter" "al2023" {               # Amazon's newest image
          name = "/aws/service/ami-amazon-linux-latest/al2023-ami-kernel-default-x86_64"
        }

        resource "aws_instance" "web" {
          ami                    = data.aws_ssm_parameter.al2023.insecure_value
          instance_type          = "t3.micro"
          subnet_id              = aws_subnet.public.id
          vpc_security_group_ids = [aws_security_group.web.id]

          user_data = <<-EOT
            #!/bin/bash
            dnf install -y nginx
            echo "<h1>Fresh pies!</h1>" > /usr/share/nginx/html/index.html
            systemctl enable --now nginx
          EOT

          metadata_options { http_tokens = "required" }   # safer instance metadata
          tags = { Name = "pie-shop" }
        }

        output "url" { value = "http://\${aws_instance.web.public_ip}" }
      `}
    </div>
    <div class="block"><h3 class="block-title">3️⃣ A database without a password in sight</h3>
      ${code({ title: "database.tf" })`
        resource "aws_db_subnet_group" "db" {
          name       = "pie-\${var.env}"
          subnet_ids = module.vpc.private_subnets        # never in a public one
        }

        resource "aws_db_instance" "orders" {
          identifier                  = "pie-orders-\${var.env}"
          engine                      = "postgres"
          engine_version              = "17"
          instance_class              = var.env == "prod" ? "db.m7g.large" : "db.t4g.micro"
          allocated_storage           = 20
          max_allocated_storage       = 200               # may grow by itself
          storage_encrypted           = true
          db_name                     = "orders"
          username                    = "pie"
          manage_master_user_password = true              # AWS makes it and keeps it in Secrets Manager
          db_subnet_group_name        = aws_db_subnet_group.db.name
          backup_retention_period     = var.env == "prod" ? 14 : 1
          multi_az                    = var.env == "prod"
          deletion_protection         = var.env == "prod"
          skip_final_snapshot         = var.env != "prod"
          final_snapshot_identifier   = "pie-orders-\${var.env}-final"

          lifecycle { ignore_changes = [engine_version] } # AWS does small updates by itself
        }
      `}
    </div>
    <div class="block"><h3 class="block-title">4️⃣ Permissions, readable</h3>
      <p>AWS permissions are JSON. Let <code>aws_iam_policy_document</code> write it. This role lets a Lambda function read the photos, and nothing else:</p>
      ${code({ title: "iam.tf" })`
        data "aws_iam_policy_document" "who" {            # who may wear this hat?
          statement {
            actions = ["sts:AssumeRole"]
            principals {
              type        = "Service"
              identifiers = ["lambda.amazonaws.com"]
            }
          }
        }

        data "aws_iam_policy_document" "what" {           # what may the hat do?
          statement {
            actions   = ["s3:GetObject"]
            resources = ["\${aws_s3_bucket.photos.arn}/*"]
          }
        }

        resource "aws_iam_role" "resizer" {
          name               = "photo-resizer"
          assume_role_policy = data.aws_iam_policy_document.who.json
        }

        resource "aws_iam_role_policy" "resizer" {
          role   = aws_iam_role.resizer.id
          policy = data.aws_iam_policy_document.what.json
        }

        resource "aws_lambda_function" "resizer" {
          function_name    = "photo-resizer"
          role             = aws_iam_role.resizer.arn
          runtime          = "python3.13"
          handler          = "app.handler"
          filename         = "app.zip"
          source_code_hash = filebase64sha256("app.zip")  # new code → new version
        }
      `}
    </div>
    <div class="block"><h3 class="block-title">🪤 AWS surprises</h3>
      ${flips([
        { e: "🌍", t: "Bucket names are global", c: "var(--n-orange)", back: "<p>Somebody in Peru may already have <code>photos</code>. Add your company, the environment, or use <code>bucket_prefix</code>.</p>" },
        { e: "⏳", t: "“DependencyViolation”", c: "var(--n-red)", back: "<p>A network can't be deleted while something is still in it: often a load balancer or cluster made by hand, or by Kubernetes. Remove that first.</p>" },
        { e: "💸", t: "NAT gateways cost money", c: "var(--n-yellow)", back: "<p>About 30 dollars or more a month each, plus traffic, even when nobody uses them. One is enough for dev.</p>" },
        { e: "🧵", t: "Inline rules vs. rule resources", c: "var(--n-blue)", back: "<p>Either <code>ingress { }</code> <b>inside</b> the security group, or separate rule resources. Never both: they delete each other's rules, forever.</p>" },
        { e: "🕰️", t: "CloudFront needs N. Virginia", c: "var(--n-purple)", back: "<p>Certificates for CloudFront must be in <code>us-east-1</code>. Set <code>region = \"us-east-1\"</code> on that one resource (provider 6+), or use an alias.</p>" },
        { e: "🏷️", t: "default_tags", c: "var(--n-green)", back: "<p>Put tags in the provider block once and everything gets them. Your cost report will thank you.</p>" },
      ])}
    </div>
    ${quiz([
      { q: "Why <code>source_code_hash</code> on the Lambda?", opts: ["It makes the code faster", "So Terraform notices that the zip file has changed"], ok: 1, why: "The file name stays the same. Only the fingerprint shows that the content is new." },
      { q: "Who knows the database password here?", opts: ["Terraform and the state", "Only AWS Secrets Manager"], ok: 1, why: "<code>manage_master_user_password</code> creates it inside AWS. It never passes through Terraform." },
    ])}
    ${recap(["Network → firewall → server → database, all joined by references.", "Bucket settings are separate resources. Names are global.", "Let AWS create passwords, and let policy documents write the JSON."])}
    ${deeper([["Cloud Sketchbook: all about AWS", "../AWS/index.html"]])}`,
  });

  TF.add({
    id: "azure", part: "clouds", level: 2, minutes: 14,
    title: "Terraform on Azure",
    tag: "Everything lives in a resource group, and the provider wants its features {}.",
    html: () => `
    ${stage("azure", "The blue island", "build it, layer by layer")}
    <div class="block"><h3 class="block-title">🧭 What is special here?</h3>
      <div class="grid g3">
        <div class="note blue"><h4>📁 Resource groups</h4><p>The box for everything. Almost every resource asks for <code>resource_group_name</code> and <code>location</code>.</p></div>
        <div class="note"><h4>🎛️ <code>features {}</code></h4><p>Must be there, even when empty. It holds little safety switches, such as “may I delete a group that isn't empty?”</p></div>
        <div class="note pink"><h4>🔌 Switch services on</h4><p>A subscription must <b>register</b> a service before its first use. Since provider 5.0 you list them yourself in <code>resource_providers_to_register</code>.</p></div>
      </div>
    </div>
    <div class="block"><h3 class="block-title">1️⃣ Files in a storage account</h3>
      ${code({ title: "storage.tf" })`
        resource "azurerm_resource_group" "pie" {
          name     = "rg-pie-\${var.env}"
          location = "westeurope"
        }

        resource "azurerm_storage_account" "photos" {
          name                     = "pielodge\${var.env}"   # 3-24 letters and digits, nothing else. Global!
          resource_group_name      = azurerm_resource_group.pie.name
          location                 = azurerm_resource_group.pie.location
          account_tier             = "Standard"
          account_replication_type = var.env == "prod" ? "ZRS" : "LRS"
          min_tls_version          = "TLS1_2"

          blob_properties {
            versioning_enabled = true
          }
        }

        resource "azurerm_storage_container" "photos" {
          name                  = "photos"
          storage_account_id    = azurerm_storage_account.photos.id
          container_access_type = "private"
        }
      `}
    </div>
    <div class="block"><h3 class="block-title">2️⃣ A web server, from zero</h3>
      <p>Compared with AWS there's one more piece: the <b>network card</b> is its own resource.</p>
      ${code({ title: "server.tf" })`
        resource "azurerm_virtual_network" "main" {
          name                = "vnet-pie"
          address_space       = ["10.0.0.0/16"]
          location            = azurerm_resource_group.pie.location
          resource_group_name = azurerm_resource_group.pie.name
        }

        resource "azurerm_subnet" "web" {
          name                 = "web"
          resource_group_name  = azurerm_resource_group.pie.name
          virtual_network_name = azurerm_virtual_network.main.name
          address_prefixes     = ["10.0.1.0/24"]
        }

        resource "azurerm_network_security_group" "web" {
          name                = "nsg-web"
          location            = azurerm_resource_group.pie.location
          resource_group_name = azurerm_resource_group.pie.name

          security_rule {
            name                       = "http"
            priority                   = 100            # smaller number = asked first
            direction                  = "Inbound"
            access                     = "Allow"
            protocol                   = "Tcp"
            source_port_range          = "*"
            destination_port_range     = "80"
            source_address_prefix      = "Internet"
            destination_address_prefix = "*"
          }
        }

        resource "azurerm_subnet_network_security_group_association" "web" {
          subnet_id                 = azurerm_subnet.web.id
          network_security_group_id = azurerm_network_security_group.web.id
        }

        resource "azurerm_public_ip" "web" {
          name                = "pip-web"
          location            = azurerm_resource_group.pie.location
          resource_group_name = azurerm_resource_group.pie.name
          allocation_method   = "Static"
        }

        resource "azurerm_network_interface" "web" {
          name                = "nic-web"
          location            = azurerm_resource_group.pie.location
          resource_group_name = azurerm_resource_group.pie.name
          ip_configuration {
            name                          = "main"
            subnet_id                     = azurerm_subnet.web.id
            private_ip_address_allocation = "Dynamic"
            public_ip_address_id          = azurerm_public_ip.web.id
          }
        }

        resource "azurerm_linux_virtual_machine" "web" {
          name                  = "vm-web"
          location              = azurerm_resource_group.pie.location
          resource_group_name   = azurerm_resource_group.pie.name
          size                  = "Standard_B2ats_v2"
          admin_username        = "benny"
          network_interface_ids = [azurerm_network_interface.web.id]
          custom_data           = base64encode(file("\${path.module}/start.sh"))

          admin_ssh_key {
            username   = "benny"
            public_key = file("~/.ssh/id_rsa.pub")
          }
          os_disk {
            caching              = "ReadWrite"
            storage_account_type = "Standard_LRS"
          }
          source_image_reference {
            publisher = "Canonical"
            offer     = "ubuntu-24_04-lts"
            sku       = "server"
            version   = "latest"
          }
        }

        output "url" { value = "http://\${azurerm_public_ip.web.ip_address}" }
      `}
    </div>
    <div class="block"><h3 class="block-title">3️⃣ No servers: a container app</h3>
      <p>Often you don't want to look after a machine at all. Azure Container Apps runs your container, and goes to sleep when nobody visits.</p>
      ${code({ title: "app.tf" })`
        resource "azurerm_log_analytics_workspace" "pie" {
          name                = "log-pie"
          location            = azurerm_resource_group.pie.location
          resource_group_name = azurerm_resource_group.pie.name
          sku                 = "PerGB2018"
          retention_in_days   = 30
        }

        resource "azurerm_container_app_environment" "pie" {
          name                       = "cae-pie"
          location                   = azurerm_resource_group.pie.location
          resource_group_name        = azurerm_resource_group.pie.name
          log_analytics_workspace_id = azurerm_log_analytics_workspace.pie.id
        }

        resource "azurerm_container_app" "shop" {
          name                         = "pie-shop"
          container_app_environment_id = azurerm_container_app_environment.pie.id
          resource_group_name          = azurerm_resource_group.pie.name
          revision_mode                = "Single"

          template {
            min_replicas = 0            # sleep when it's quiet
            max_replicas = 5
            container {
              name   = "shop"
              image  = "ghcr.io/pie-lodge/shop:1.4.2"
              cpu    = 0.25
              memory = "0.5Gi"
            }
          }

          ingress {
            external_enabled = true
            target_port      = 8080
            traffic_weight {
              latest_revision = true
              percentage      = 100
            }
          }

          identity { type = "SystemAssigned" }    # the app gets its own identity
        }

        resource "azurerm_role_assignment" "read_photos" {
          scope                = azurerm_storage_account.photos.id
          role_definition_name = "Storage Blob Data Reader"
          principal_id         = azurerm_container_app.shop.identity[0].principal_id
        }
      `}
      <p>See the last block? The app may <b>read</b> photos, with no password anywhere. That's a <b>managed identity</b>.</p>
    </div>
    <div class="block"><h3 class="block-title">👯 azurerm, azapi, azuread: which one?</h3>
      ${table(["Provider", "For"], [
        ["<code>hashicorp/azurerm</code>", "nearly everything. Friendly, well tested"],
        ["<code>azure/azapi</code>", "brand-new or preview features: it speaks to Azure's API directly, so it knows them on day one"],
        ["<code>hashicorp/azuread</code>", "users, groups and app registrations in Entra ID"],
      ])}
    </div>
    <div class="block"><h3 class="block-title">🪤 Azure surprises</h3>
      ${flips([
        { e: "🔤", t: "Names with rules", c: "var(--n-blue)", back: "<p>Storage accounts: only lower-case letters and digits, at most 24, unique worldwide. Others allow dashes. Put names in <code>locals</code>, in one place.</p>" },
        { e: "🗑️", t: "Deleted, but not gone", c: "var(--n-pink)", back: "<p>Key Vaults and some others are <b>soft-deleted</b>: the name stays taken for days. The <code>features</code> block decides whether Terraform recovers or purges them.</p>" },
        { e: "🧵", t: "Subnets inside the network", c: "var(--n-yellow)", back: "<p>You can write subnets <b>in</b> the virtual network or as own resources. Pick <b>one</b>. Mixed, they delete each other.</p>" },
        { e: "⏱️", t: "Rights need a minute", c: "var(--n-green)", back: "<p>A new role assignment isn't active at once. If the next step fails with 403, wait a moment and apply again.</p>" },
        { e: "📜", t: "Old tutorials", c: "var(--n-orange)", back: "<p>Version 5 removed many old names: <code>azurerm_app_service</code>, <code>azurerm_function_app</code>, <code>azurerm_postgresql_server</code>. Look for the <code>linux_…</code> and <code>…flexible_server</code> successors.</p>" },
        { e: "🧩", t: "Verified Modules", c: "var(--n-purple)", back: "<p>Microsoft's own, tested building blocks: search the Registry for <code>Azure/avm-res-…</code> (resources) and <code>Azure/avm-ptn-…</code> (patterns).</p>" },
      ])}
    </div>
    ${quiz([
      { q: "A fresh subscription answers “MissingSubscriptionRegistration”. What's missing?", opts: ["<code>features {}</code>", "The service isn't registered: add it to <code>resource_providers_to_register</code>"], ok: 1, why: "Since azurerm 5.0 nothing is registered automatically." },
      { q: "How should an app read a storage account?", opts: ["With the account key in a variable", "With a managed identity and a role assignment"], ok: 1, why: "No secret, nothing to leak, nothing to rotate." },
    ])}
    ${recap(["Resource group first, then everything inside it. <code>features {}</code> is a must.", "Network cards are separate. Storage names are strict and global.", "Managed identity + role assignment instead of passwords."])}`,
  });

  TF.add({
    id: "gcp", part: "clouds", level: 2, minutes: 13,
    title: "Terraform on Google Cloud",
    tag: "Switch the API on, pick a project, and deploy a container in twenty lines.",
    html: () => `
    ${stage("gcp", "The green island", "build it, layer by layer")}
    <div class="block"><h3 class="block-title">🧭 What is special here?</h3>
      <div class="grid g3">
        <div class="note green"><h4>📦 Projects are the walls</h4><p>One project per environment. Projects are cheap: make many, and delete one to clean up completely.</p></div>
        <div class="note"><h4>🔌 APIs are off at first</h4><p>Every service must be <b>enabled</b> in the project. Terraform can do that for you.</p></div>
        <div class="note blue"><h4>🌍 Networks are worldwide</h4><p>One VPC covers all regions. Only the subnets belong to a region.</p></div>
      </div>
      ${code({ title: "apis.tf" })`
        resource "google_project_service" "on" {
          for_each           = toset(["run.googleapis.com", "sqladmin.googleapis.com", "compute.googleapis.com"])
          service            = each.key
          disable_on_destroy = false       # don't switch it off for everybody else
        }
      `}
    </div>
    <div class="block"><h3 class="block-title">1️⃣ A bucket</h3>
      ${code({ title: "storage.tf" })`
        resource "google_storage_bucket" "photos" {
          name                        = "pie-lodge-photos-\${var.env}"   # global, like S3
          location                    = "EU"
          uniform_bucket_level_access = true
          public_access_prevention    = "enforced"

          versioning { enabled = true }

          lifecycle_rule {
            condition { num_newer_versions = 3 }
            action { type = "Delete" }
          }
        }
      `}
      <p>All settings are <b>inside</b> one resource. (Careful: <code>lifecycle_rule</code> belongs to the bucket. <code>lifecycle</code> belongs to Terraform.)</p>
    </div>
    <div class="block"><h3 class="block-title">2️⃣ A web server, from zero</h3>
      ${code({ title: "server.tf" })`
        resource "google_compute_network" "main" {
          name                    = "pie"
          auto_create_subnetworks = false      # we'd rather decide ourselves
        }

        resource "google_compute_subnetwork" "web" {
          name          = "web"
          network       = google_compute_network.main.id
          region        = "europe-west1"
          ip_cidr_range = "10.0.1.0/24"
        }

        resource "google_compute_firewall" "http" {
          name          = "allow-http"
          network       = google_compute_network.main.id
          source_ranges = ["0.0.0.0/0"]
          target_tags   = ["web"]              # only machines wearing this tag
          allow {
            protocol = "tcp"
            ports    = ["80"]
          }
        }

        resource "google_compute_instance" "web" {
          name         = "pie-shop"
          machine_type = "e2-micro"
          zone         = "europe-west1-b"
          tags         = ["web"]

          boot_disk {
            initialize_params { image = "debian-cloud/debian-12" }
          }
          network_interface {
            subnetwork = google_compute_subnetwork.web.id
            access_config {}                   # empty block = please give me a public IP
          }
          metadata_startup_script = file("\${path.module}/start.sh")
        }

        output "url" {
          value = "http://\${google_compute_instance.web.network_interface[0].access_config[0].nat_ip}"
        }
      `}
    </div>
    <div class="block"><h3 class="block-title">3️⃣ No servers: Cloud Run</h3>
      <p>Give it a container, get a web address. This is the shortest way from “idea” to “online” on any of the three clouds.</p>
      ${code({ title: "app.tf" })`
        resource "google_service_account" "shop" {
          account_id = "pie-shop"              # the app's own identity
        }

        resource "google_cloud_run_v2_service" "shop" {
          name                = "pie-shop"
          location            = "europe-west1"
          deletion_protection = var.env == "prod"
          ingress             = "INGRESS_TRAFFIC_ALL"

          template {
            service_account = google_service_account.shop.email
            containers {
              image = "europe-docker.pkg.dev/pie-lodge/apps/shop:1.4.2"
              ports { container_port = 8080 }
              env {
                name  = "PHOTOS"
                value = google_storage_bucket.photos.name
              }
            }
            scaling {
              min_instance_count = 0
              max_instance_count = 10
            }
          }
          depends_on = [google_project_service.on]
        }

        resource "google_cloud_run_v2_service_iam_member" "everyone" {   # open to the public
          name     = google_cloud_run_v2_service.shop.name
          location = google_cloud_run_v2_service.shop.location
          role     = "roles/run.invoker"
          member   = "allUsers"
        }

        resource "google_storage_bucket_iam_member" "read" {
          bucket = google_storage_bucket.photos.name
          role   = "roles/storage.objectViewer"
          member = google_service_account.shop.member
        }

        output "shop_url" { value = google_cloud_run_v2_service.shop.uri }
      `}
    </div>
    <div class="block"><h3 class="block-title">☠️ The three IAM brothers</h3>
      <p>Google has three resources for giving rights, and one of them has ended many Friday evenings:</p>
      ${table(["Resource", "What it does", "Danger"], [
        ["<code>google_project_iam_member</code>", "adds <b>one person</b> to one role. Leaves all others alone", { c: "yes", t: "safe ⭐" }],
        ["<code>google_project_iam_binding</code>", "this role has <b>exactly these</b> people. Everybody else loses it", { c: "mid", t: "careful" }],
        ["<code>google_project_iam_policy</code>", "the project has <b>exactly these</b> rights. All others are removed, perhaps yours too", { c: "no", t: "can lock you out" }],
      ])}
    </div>
    <div class="block"><h3 class="block-title">🪤 Google surprises</h3>
      ${flips([
        { e: "🔌", t: "“API has not been used…”", c: "var(--n-yellow)", back: "<p>Enable the API with <code>google_project_service</code>. It takes a minute or two to wake up: apply again if needed.</p>" },
        { e: "🏷️", t: "Labels, not tags", c: "var(--n-green)", back: "<p>For cost reports use <code>labels</code> (or <code>default_labels</code> in the provider). <code>tags</code> on a machine are for the <b>firewall</b>.</p>" },
        { e: "🧪", t: "google-beta", c: "var(--n-pink)", back: "<p>New features first appear in a second provider, <code>hashicorp/google-beta</code>. Use it for single resources with <code>provider = google-beta</code>.</p>" },
        { e: "🗄️", t: "Cloud SQL names are sticky", c: "var(--n-blue)", back: "<p>A deleted database instance keeps its name reserved for about a week. Add a random suffix.</p>" },
        { e: "🛡️", t: "deletion_protection", c: "var(--n-red)", back: "<p>On by default for databases, clusters and more. To remove one: first set it to <code>false</code> and apply, <b>then</b> destroy.</p>" },
        { e: "⚖️", t: "New in version 8", c: "var(--n-purple)", back: "<p>Load balancer resources now default to <code>EXTERNAL_MANAGED</code>. Upgrading old code? Write <code>load_balancing_scheme</code> down first.</p>" },
      ])}
    </div>
    ${quiz([
      { q: "You want to give Olive one more role, without touching anybody else.", opts: ["<code>google_project_iam_policy</code>", "<code>google_project_iam_member</code>"], ok: 1, why: "member adds. policy replaces <b>everything</b>." },
      { q: "What does the empty <code>access_config {}</code> do?", opts: ["Nothing, delete it", "It asks for a public IP address"], ok: 1, why: "Without it, the machine only has a private address." },
    ])}
    ${recap(["Enable APIs, separate environments by project.", "Cloud Run: from container to web address in one resource.", "Use <code>_iam_member</code>. Fear <code>_iam_policy</code>."])}`,
  });

  TF.add({
    id: "beyond", part: "clouds", level: 2, minutes: 9,
    title: "Beyond the three clouds",
    tag: "Kubernetes, GitHub, Cloudflare, Datadog… if it has an API, it has a plug.",
    html: () => `
    <div class="split">
      <div>
        <p>The quiet superpower of Terraform isn't “AWS <i>or</i> Azure”. It's “AWS <b>and</b> Cloudflare <b>and</b> GitHub <b>and</b> Datadog” in <span class="hl">one plan</span>, with values flowing from one to the next.</p>
        <p>The load balancer gets an address from AWS. The DNS name at Cloudflare points to it. The alarm in Datadog watches it. One apply.</p>
      </div>
      ${stage("beyond", "Plugs everywhere", "press a button")}
    </div>
    ${code({ title: "three services, one blueprint" })`
      resource "aws_lb" "shop" {
        name    = "pie-shop"
        subnets = module.vpc.public_subnets
      }

      resource "cloudflare_dns_record" "shop" {
        zone_id = var.zone_id
        name    = "shop"
        type    = "CNAME"
        content = aws_lb.shop.dns_name          # AWS → Cloudflare
        ttl     = 1
        proxied = true
      }

      resource "github_actions_variable" "url" {
        repository    = "shop"
        variable_name = "SHOP_URL"
        value         = "https://\${cloudflare_dns_record.shop.name}.pies.example"   # → GitHub
      }
    `}
    <div class="block"><h3 class="block-title">🧺 A bag of favourites</h3>
      ${term([
        ["☸️ kubernetes, helm", "Namespaces, charts, cluster tools.", "var(--n-blue)"],
        ["🐙 github, gitlab", "Repositories, rules, teams, secrets.", "var(--n-purple)"],
        ["🧡 cloudflare, fastly", "DNS, caching, protection.", "var(--n-orange)"],
        ["🐶 datadog, grafana, newrelic", "Dashboards and alarms as code.", "var(--n-pink)"],
        ["🔐 vault, okta, auth0", "Secrets, logins, single sign-on.", "var(--n-yellow)"],
        ["🗄️ postgresql, mongodbatlas, snowflake", "Databases, users, warehouses.", "var(--n-green)"],
        ["🏠 docker, proxmox, libvirt", "Your own machines in the cellar.", "var(--n-teal)"],
        ["🎲 random, tls, time, http, archive", "Small helpers without any cloud.", "var(--n-red)"],
      ])}
    </div>
    <div class="block"><h3 class="block-title">☸️ Terraform and Kubernetes: where to stop</h3>
      ${table(["Job", "Best tool"], [
        ["The cluster, its machines, network, permissions", "🏗️ Terraform"],
        ["Basic tools every cluster needs (ingress, certificates, Argo CD itself)", "🏗️ Terraform with the <code>helm</code> provider, or GitOps"],
        ["Your apps, released many times a day", "⛵ Argo CD, Flux or Helm. Not Terraform"],
      ])}
      <div class="note red"><h4>🪤 The chicken-and-egg trap</h4><p>Creating a cluster <b>and</b> configuring the <code>kubernetes</code> provider from it in the <b>same</b> state looks elegant. But on the first plan there is no cluster to connect to, and on destroy the cluster may vanish before the things inside it. Use <b>two states</b>: first the cluster, then what goes into it.</p></div>
    </div>
    <div class="block"><h3 class="block-title">🌈 Do I need more than one cloud?</h3>
      ${dodont(["Use the <b>best service</b> of each where it helps: DNS here, data there", "Keep separate clouds in separate states", "Learn one cloud well, first"], ["Build a “universal server” module that hides all clouds: you only get what all three have in common", "Go multi-cloud “just in case”. It costs twice the knowledge"])}
    </div>
    ${quiz([
      { q: "Cluster and its apps in one state. What goes wrong?", opts: ["Nothing", "The provider needs a cluster that may not exist yet"], ok: 1, why: "Two steps, two states: much calmer." },
    ])}
    ${recap(["Providers exist for thousands of services, and values can flow between them.", "Terraform builds the cluster; GitOps tools ship the apps.", "Cluster and contents: separate states."])}
    ${deeper([["The K8s Sketchbook", "../helm-k8/index.html"], ["Helm Topology (tool)", "../helm-visualizer/dist/index.html"]])}`,
  });

  TF.add({
    id: "project", part: "clouds", level: 3, minutes: 18,
    title: "Let's build the Pie Lodge",
    tag: "A complete, realistic project: network, load balancer, containers, database. File by file.",
    html: () => `
    ${stage("project", "The shop, piece by piece", "keep pressing Next")}
    <p>Everything you've learned, in one place. We use AWS, but the <b>shape</b> is the same everywhere: look at the names of the boxes rather than the brand.</p>
    ${sketch(880, 300, `
      <rect x="8" y="22" width="864" height="262" rx="18" class="thin" stroke-dasharray="8 7"/><text x="24" y="46" class="small">network 10.0.0.0/16</text>
      ${[["🌍", "visitor", 20, "yellow"], ["⚖️", "load balancer", 190, "orange"], ["🐳", "containers ×2+", 380, "blue"], ["🗄️", "postgres", 590, "purple"]].map(([e, t, x, c]) => `<rect x="${x}" y="110" width="140" height="96" rx="14" style="fill:var(--n-${c})" class="ink"/><text x="${x + 70}" y="152" text-anchor="middle" style="font-size:32px">${e}</text><text x="${x + 70}" y="188" text-anchor="middle" class="on-n">${t}</text>`).join("")}
      <rect x="730" y="60" width="126" height="76" rx="14" style="fill:var(--n-green)" class="ink"/><text x="793" y="94" text-anchor="middle" style="font-size:26px">🪣</text><text x="793" y="122" text-anchor="middle" class="on-n">photos</text>
      <rect x="730" y="186" width="126" height="76" rx="14" style="fill:var(--n-pink)" class="ink"/><text x="793" y="220" text-anchor="middle" style="font-size:26px">🔐</text><text x="793" y="248" text-anchor="middle" class="on-n">password</text>
      <path d="M160 158 L186 158" class="thin" marker-end="url(#arr)"/><path d="M332 158 L376 158" class="thin" marker-end="url(#arr)"/><path d="M522 158 L586 158" class="thin" marker-end="url(#arr)"/><path d="M480 106 C 520 60, 650 70, 726 94" class="thin" marker-end="url(#arr)"/><path d="M480 210 C 520 268, 650 258, 726 232" class="thin" marker-end="url(#arr)"/>
    `, "Public side: only the load balancer. Containers and database sit in private subnets.")}
    <div class="tree">pie-lodge/
├── live/
│   ├── dev/    main.tf  backend.tf
│   └── prod/   main.tf  backend.tf
├── modules/
│   └── shop/   versions.tf variables.tf network.tf database.tf app.tf outputs.tf
│       └── tests/shop.tftest.hcl
├── .github/workflows/terraform.yml
├── .tflint.hcl   .gitignore   README.md</div>
    <div class="block"><h3 class="block-title">📂 modules/shop, file by file</h3>
      ${tabs([
        { label: "variables.tf", html: code({ title: "modules/shop/variables.tf" })`
          variable "env" {
            type = string
            validation {
              condition     = contains(["dev", "staging", "prod"], var.env)
              error_message = "env must be dev, staging or prod."
            }
          }

          variable "image" {
            type        = string
            description = "Container image with a tag, never :latest"
            validation {
              condition     = can(regex(":[\\w.-]+$", var.image)) && !endswith(var.image, ":latest")
              error_message = "Please give an image with a real tag."
            }
          }

          variable "certificate_arn" {
            type = string
          }

          locals {
            name = "pie-\${var.env}"
            # all differences between the environments, in ONE place
            profile = {
              dev     = { cpu = 256, memory = 512,  copies = 1, db = "db.t4g.micro", spare = false }
              staging = { cpu = 256, memory = 512,  copies = 2, db = "db.t4g.micro", spare = false }
              prod    = { cpu = 512, memory = 1024, copies = 3, db = "db.m7g.large", spare = true }
            }[var.env]
          }
        ` },
        { label: "network.tf", html: code({ title: "modules/shop/network.tf" })`
          data "aws_availability_zones" "up" { state = "available" }

          module "vpc" {
            source  = "terraform-aws-modules/vpc/aws"
            version = "~> 6.0"

            name               = local.name
            cidr               = "10.0.0.0/16"
            azs                = slice(data.aws_availability_zones.up.names, 0, 2)
            public_subnets     = ["10.0.1.0/24", "10.0.2.0/24"]
            private_subnets    = ["10.0.11.0/24", "10.0.12.0/24"]
            enable_nat_gateway = true
            single_nat_gateway = !local.profile.spare
          }

          # who may talk to whom: internet → lb → app → db
          resource "aws_security_group" "tier" {
            for_each    = toset(["lb", "app", "db"])
            name_prefix = "\${local.name}-\${each.key}-"
            vpc_id      = module.vpc.vpc_id
            lifecycle { create_before_destroy = true }
          }

          resource "aws_vpc_security_group_ingress_rule" "lb" {
            security_group_id = aws_security_group.tier["lb"].id
            cidr_ipv4         = "0.0.0.0/0"
            from_port         = 443
            to_port           = 443
            ip_protocol       = "tcp"
          }
          resource "aws_vpc_security_group_ingress_rule" "app" {
            security_group_id            = aws_security_group.tier["app"].id
            referenced_security_group_id = aws_security_group.tier["lb"].id
            from_port                    = 8080
            to_port                      = 8080
            ip_protocol                  = "tcp"
          }
          resource "aws_vpc_security_group_ingress_rule" "db" {
            security_group_id            = aws_security_group.tier["db"].id
            referenced_security_group_id = aws_security_group.tier["app"].id
            from_port                    = 5432
            to_port                      = 5432
            ip_protocol                  = "tcp"
          }
          resource "aws_vpc_security_group_egress_rule" "out" {
            for_each          = toset(["lb", "app"])
            security_group_id = aws_security_group.tier[each.key].id
            cidr_ipv4         = "0.0.0.0/0"
            ip_protocol       = "-1"
          }
        ` },
        { label: "database.tf", html: code({ title: "modules/shop/database.tf" })`
          resource "aws_db_subnet_group" "db" {
            name       = local.name
            subnet_ids = module.vpc.private_subnets
          }

          resource "aws_db_instance" "orders" {
            identifier                  = "\${local.name}-orders"
            engine                      = "postgres"
            engine_version              = "17"
            instance_class              = local.profile.db
            allocated_storage           = 20
            storage_encrypted           = true
            db_name                     = "orders"
            username                    = "pie"
            manage_master_user_password = true
            multi_az                    = local.profile.spare
            deletion_protection         = local.profile.spare
            backup_retention_period     = local.profile.spare ? 14 : 1
            skip_final_snapshot         = !local.profile.spare
            final_snapshot_identifier   = "\${local.name}-orders-final"
            db_subnet_group_name        = aws_db_subnet_group.db.name
            vpc_security_group_ids      = [aws_security_group.tier["db"].id]
          }
        ` },
        { label: "app.tf", html: code({ title: "modules/shop/app.tf" })`
          resource "aws_lb" "shop" {
            name            = local.name
            subnets         = module.vpc.public_subnets
            security_groups = [aws_security_group.tier["lb"].id]
          }

          resource "aws_lb_target_group" "shop" {
            name_prefix = "pie-"
            port        = 8080
            protocol    = "HTTP"
            target_type = "ip"
            vpc_id      = module.vpc.vpc_id
            health_check { path = "/healthz" }
            lifecycle { create_before_destroy = true }
          }

          resource "aws_lb_listener" "https" {
            load_balancer_arn = aws_lb.shop.arn
            port              = 443
            protocol          = "HTTPS"
            certificate_arn   = var.certificate_arn
            default_action {
              type             = "forward"
              target_group_arn = aws_lb_target_group.shop.arn
            }
          }

          resource "aws_ecs_cluster" "main" { name = local.name }

          resource "aws_cloudwatch_log_group" "shop" {
            name              = "/ecs/\${local.name}"
            retention_in_days = 30
          }

          resource "aws_ecs_task_definition" "shop" {
            family                   = local.name
            requires_compatibilities = ["FARGATE"]
            network_mode             = "awsvpc"
            cpu                      = local.profile.cpu
            memory                   = local.profile.memory
            execution_role_arn       = aws_iam_role.run.arn

            container_definitions = jsonencode([{
              name         = "shop"
              image        = var.image
              portMappings = [{ containerPort = 8080 }]
              environment  = [{ name = "DB_HOST", value = aws_db_instance.orders.address }]
              secrets = [{
                name      = "DB_PASSWORD"
                valueFrom = "\${aws_db_instance.orders.master_user_secret[0].secret_arn}:password::"
              }]
              logConfiguration = {
                logDriver = "awslogs"
                options = {
                  awslogs-group         = aws_cloudwatch_log_group.shop.name
                  awslogs-region        = data.aws_region.now.region
                  awslogs-stream-prefix = "shop"
                }
              }
            }])
          }

          resource "aws_ecs_service" "shop" {
            name            = "shop"
            cluster         = aws_ecs_cluster.main.id
            task_definition = aws_ecs_task_definition.shop.arn
            desired_count   = local.profile.copies
            launch_type     = "FARGATE"

            network_configuration {
              subnets         = module.vpc.private_subnets
              security_groups = [aws_security_group.tier["app"].id]
            }
            load_balancer {
              target_group_arn = aws_lb_target_group.shop.arn
              container_name   = "shop"
              container_port   = 8080
            }
            depends_on = [aws_lb_listener.https]     # the target group needs a listener first
          }
        ` },
        { label: "iam.tf", html: code({ title: "modules/shop/iam.tf" })`
          data "aws_region" "now" {}

          data "aws_iam_policy_document" "ecs" {
            statement {
              actions = ["sts:AssumeRole"]
              principals {
                type        = "Service"
                identifiers = ["ecs-tasks.amazonaws.com"]
              }
            }
          }

          resource "aws_iam_role" "run" {
            name_prefix        = "\${local.name}-run-"
            assume_role_policy = data.aws_iam_policy_document.ecs.json
          }

          resource "aws_iam_role_policy_attachment" "run" {
            role       = aws_iam_role.run.name
            policy_arn = "arn:aws:iam::aws:policy/service-role/AmazonECSTaskExecutionRolePolicy"
          }

          resource "aws_iam_role_policy" "secret" {      # may read exactly ONE secret
            role = aws_iam_role.run.id
            policy = jsonencode({
              Version = "2012-10-17"
              Statement = [{
                Effect   = "Allow"
                Action   = "secretsmanager:GetSecretValue"
                Resource = aws_db_instance.orders.master_user_secret[0].secret_arn
              }]
            })
          }
        ` },
        { label: "live/prod", html: code({ title: "live/prod/main.tf" })`
          terraform {
            required_version = "~> 1.15"
            required_providers {
              aws = { source = "hashicorp/aws", version = "~> 6.0" }
            }
            backend "s3" {
              bucket       = "pie-lodge-tfstate-prod"
              key          = "shop/terraform.tfstate"
              region       = "eu-west-1"
              use_lockfile = true
            }
          }

          provider "aws" {
            region = "eu-west-1"
            default_tags { tags = { Project = "pie-lodge", Env = "prod", ManagedBy = "terraform" } }
          }

          module "shop" {
            source          = "../../modules/shop"
            env             = "prod"
            image           = "ghcr.io/pie-lodge/shop:1.4.2"
            certificate_arn = "arn:aws:acm:eu-west-1:222222222222:certificate/…"
          }

          output "url" { value = module.shop.url }
        ` },
      ])}
    </div>
    <div class="block"><h3 class="block-title">🧠 What you can learn from it</h3>
      <div class="grid g2">
        <div class="card"><span class="e">🎚️</span><h4>One table of differences</h4><p><code>local.profile</code> shows at a glance how dev and prod differ. No <code>env == "prod"</code> hunting.</p></div>
        <div class="card"><span class="e">🧅</span><h4>Firewalls point to firewalls</h4><p>“The app accepts the load balancer”, not “10.0.1.0/24”. It stays true when addresses change.</p></div>
        <div class="card"><span class="e">🔐</span><h4>No password, anywhere</h4><p>AWS makes it, the container gets it at start. Not in code, not in the state.</p></div>
        <div class="card"><span class="e">🧷</span><h4>One honest depends_on</h4><p>With a comment saying why. The service needs a listener, but no argument shows that.</p></div>
      </div>
    </div>
    <div class="block"><h3 class="block-title">🔁 The same shape elsewhere</h3>
      ${table(["Piece", "🟠 here", "🔵 Azure", "🟢 Google Cloud"], [
        ["Front door", "ALB", "Front Door / Container Apps ingress", "Cloud Run URL / global load balancer"],
        ["App", "ECS on Fargate", "Container Apps", "Cloud Run"],
        ["Database", "RDS PostgreSQL", "PostgreSQL Flexible Server", "Cloud SQL"],
        ["App's identity", "IAM role", "managed identity", "service account"],
        ["Password", "Secrets Manager", "Key Vault", "Secret Manager"],
      ])}
    </div>
    <div class="note orange"><h4>💸 Trying it for real?</h4><p>This costs money: the load balancer, the NAT gateway and the database run around the clock. Use <code>env = "dev"</code>, and <code>terraform destroy</code> the same evening.</p></div>
    ${quiz([
      { q: "Where would you change the number of copies in production?", opts: ["In <code>app.tf</code>", "In <code>local.profile</code>"], ok: 1, why: "All environment differences live in that one map." },
      { q: "Can somebody on the internet reach the database?", opts: ["Yes, with the password", "No: private subnet, and only the app's firewall group may enter"], ok: 1, why: "Two walls, before anyone even asks for a password." },
    ])}
    ${recap(["A thin <code>live/</code> folder per environment, and one module with the content.", "Differences in one map, security groups that point to each other, secrets that never pass through Terraform.", "Recognise the shape: front door → app → data. It's the same on every cloud."])}`,
  });
})();
