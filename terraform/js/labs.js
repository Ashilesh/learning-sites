/* Hands-on labs. Each one is TF.labs.<id> = (el) => …, placed in a chapter with TF.lab("<id>", title, sub). */
(function () {
  const L = TF.labs, esc = TF.esc;
  const q = (s, r) => r.querySelector(s), qa = (s, r) => [...r.querySelectorAll(s)];
  const dd = (s) => TF.dedent(s);
  const hue = ["yellow", "pink", "blue", "green", "purple", "orange", "teal", "red"];
  const nv = (c) => `var(--n-${c})`;
  const graphOf = (code) => MiniTF.session().graph(code);      // { order: [addr], edges: { addr: [what it needs] } }

  /* ---------- editor: a highlighted <pre> with a see-through textarea on top ---------- */
  function editor(host, code, onInput) {
    host.innerHTML = `<div class="ed"><div class="scr"><pre aria-hidden="true"></pre><textarea spellcheck="false" autocomplete="off" autocapitalize="off" wrap="off" aria-label="Terraform code"></textarea></div></div>`;
    const ta = q("textarea", host), pre = q("pre", host);
    const paint = () => { pre.innerHTML = TF.hl(ta.value + (ta.value.endsWith("\n") ? " " : ""), "hcl"); };
    ta.value = code; paint();
    ta.addEventListener("input", () => { paint(); onInput && onInput(ta.value); });
    ta.addEventListener("keydown", (e) => {
      if (e.key === "Tab" && !e.shiftKey && !e.ctrlKey && !e.metaKey && !ta.dataset.esc) {
        e.preventDefault(); ta.setRangeText("  ", ta.selectionStart, ta.selectionEnd, "end"); paint(); onInput && onInput(ta.value);
      } else if (e.key === "Escape") { ta.dataset.esc = "1"; setTimeout(() => delete ta.dataset.esc, 3000); }   // Esc, then Tab leaves the box
      else if (e.key === "Enter") {
        const s = ta.value.slice(0, ta.selectionStart), ind = (s.slice(s.lastIndexOf("\n") + 1).match(/^ */) || [""])[0] + (/[{[(]\s*$/.test(s) ? "  " : "");
        if (ind) { e.preventDefault(); ta.setRangeText("\n" + ind, ta.selectionStart, ta.selectionEnd, "end"); paint(); onInput && onInput(ta.value); }
      }
    });
    return { get: () => ta.value, set: (v) => { ta.value = v; paint(); onInput && onInput(v); }, ta };
  }

  /* ---------- the Terraform playground ---------- */
  const EX = {
    first: ["🪣 First bucket", `
      resource "aws_s3_bucket" "photos" {
        bucket = "pie-lodge-photos"
        tags = {
          Owner = "benny"
        }
      }

      output "name" {
        value = aws_s3_bucket.photos.id
      }`],
    shop: ["🏪 Small shop", `
      variable "env" {
        type    = string
        default = "dev"
      }

      locals {
        tags = { Project = "pie-lodge", Env = var.env }
      }

      resource "aws_vpc" "main" {
        cidr_block = "10.0.0.0/16"
        tags       = local.tags
      }

      resource "aws_subnet" "web" {
        vpc_id     = aws_vpc.main.id
        cidr_block = cidrsubnet(aws_vpc.main.cidr_block, 8, 1)
      }

      resource "aws_instance" "shop" {
        ami           = "ami-111"
        instance_type = var.env == "prod" ? "t3.large" : "t3.micro"
        subnet_id     = aws_subnet.web.id
        tags          = merge(local.tags, { Name = "shop" })
      }

      output "address" {
        value = aws_instance.shop.public_ip
      }`],
    loop: ["🔁 for_each", `
      variable "pies" {
        default = {
          apple  = { size = "big" }
          cherry = { size = "small" }
          plum   = { size = "big" }
        }
      }

      resource "aws_s3_bucket" "pie" {
        for_each = var.pies
        bucket   = "pie-\${each.key}"
        tags     = { Size = each.value.size }
      }

      output "big_ones" {
        value = [for k, v in var.pies : upper(k) if v.size == "big"]
      }`],
    clouds: ["🌈 Three clouds", `
      locals {
        env = "dev"
      }

      resource "aws_s3_bucket" "photos" {
        bucket = "pie-photos-\${local.env}"
      }

      resource "azurerm_resource_group" "pie" {
        name     = "rg-pie-\${local.env}"
        location = "westeurope"
      }

      resource "azurerm_storage_account" "photos" {
        name                     = "piephotos\${local.env}"
        resource_group_name      = azurerm_resource_group.pie.name
        location                 = azurerm_resource_group.pie.location
        account_tier             = "Standard"
        account_replication_type = "LRS"
      }

      resource "google_storage_bucket" "photos" {
        name     = "pie-photos-\${local.env}-g"
        location = "EU"
      }`],
    moved: ["🏷️ Rename", `
      resource "aws_s3_bucket" "b" {
        bucket = "pie-photos"
      }

      # 1) Apply.  2) Rename "b" above to "photos" and plan.  Ouch!
      # 3) Take the # away below and plan again.

      # moved {
      #   from = aws_s3_bucket.b
      #   to   = aws_s3_bucket.photos
      # }`],
    count: ["🔢 count (trap)", `
      variable "people" {
        default = ["anna", "ben", "cleo"]
      }

      resource "aws_iam_user" "p" {
        count = length(var.people)
        name  = var.people[count.index]
      }`],
    each: ["🗝️ for_each (safe)", `
      variable "people" {
        default = ["anna", "ben", "cleo"]
      }

      resource "aws_iam_user" "p" {
        for_each = toset(var.people)
        name     = each.key
      }`],
    life: ["🧷 Lifecycle", `
      resource "aws_instance" "web" {
        ami           = "ami-111"
        instance_type = "t3.micro"
        tags          = { Name = "web" }

        lifecycle {
          create_before_destroy = true
          # prevent_destroy     = true
          # ignore_changes      = [tags]
        }
      }`],
    drift: ["🐒 Drift", `
      resource "aws_security_group" "web" {
        name        = "web"
        description = "only the front door"
        tags        = { Owner = "benny" }
      }

      resource "aws_instance" "shop" {
        ami                    = "ami-111"
        instance_type          = "t3.micro"
        vpc_security_group_ids = [aws_security_group.web.id]
        tags                   = { Name = "shop" }
      }`],
    oops: ["💥 Find the bugs", `
      resource "aws_vpc" "main" {
        cidr_block = "10.0.0.0/16"
      }

      resource "aws_subnet" "web" {
        vpc_id     = aws_vpc.mian.id
        cidr_block = cidrsubnt(aws_vpc.main.cidr_block, 8, 1)
      }`],
  };
  const LAYER = { aws: "orange", azurerm: "blue", google: "green" };
  const tint = (type) => nv(LAYER[type.split("_")[0]] || "purple");

  function playground(el, keys) {
    el.innerHTML = `
      <div class="chips">${keys.map((k, i) => `<button type="button" data-k="${k}" class="${i ? "" : "on"}">${EX[k][0]}</button>`).join("")}</div>
      <div class="tfp"><div><div data-ed></div></div><div>
        <div class="row"><button type="button" class="btn sm" data-a="plan">🔍 Plan</button><button type="button" class="btn sm accent" data-a="apply">🏗️ Apply</button><button type="button" class="btn sm ghost" data-a="destroy">💣 Destroy</button><button type="button" class="btn sm ghost" data-a="reset">↺ New world</button></div>
        <div class="tty" tabindex="0" aria-live="polite"></div></div></div>
      <div class="world3">
        <div class="pile" style="--c:var(--n-purple)"><b>📝 Code (the wish)</b><div data-p="code"></div></div>
        <div class="pile" style="--c:var(--n-yellow)"><b>📒 State (the notebook)</b><div data-p="state"></div></div>
        <div class="pile" style="--c:var(--n-green)"><b>☁️ Cloud (the reality)</b><div data-p="cloud"></div></div>
      </div>`;
    let s = MiniTF.session(), cur = keys[0], seen = new Set();
    const tty = q(".tty", el), P = (k) => q(`[data-p="${k}"]`, el);
    const out = (cmd, text) => { tty.innerHTML = `<span class="cmd">$ ${esc(cmd)}</span>\n\n${TF.hlPlan(text)}`; tty.scrollTop = 0; tty.scrollLeft = 0; };
    const ed = editor(q("[data-ed]", el), dd(EX[cur][1]), () => codePile());
    function codePile() {
      let list = null;
      try { list = graphOf(ed.get()).order; } catch (e) { /* half-typed code */ }
      P("code").innerHTML = list == null ? `<span class="empty">✍️ …not readable yet. Press Plan to see why.</span>` : list.length ? list.map((a) => `<div class="rc" style="border-left:7px solid ${tint(a)}"><b>${MiniTF.icon(a.split(".")[0])} ${esc(a)}</b></div>`).join("") : `<span class="empty">An empty page.</span>`;
    }
    const brief = (attrs) => Object.entries(attrs).filter(([k, v]) => v != null && !/^(id|arn)$/.test(k)).slice(0, 4).map(([k, v]) => `${esc(k)} = ${esc(String(MiniTF.show(v)).replace(/\s+/g, " ").replace(/^(.{44}).+$/, "$1…"))}`).join("<br>");
    function piles() {
      codePile();
      const r = Object.entries(s.state.resources);
      P("state").innerHTML = r.length ? r.map(([a, x]) => `<div class="rc" style="border-left:7px solid ${tint(x.type)}"><b>${MiniTF.icon(x.type)} ${esc(a)}</b><code>${esc(x.id)}</code></div>`).join("") : `<span class="empty">Nothing written down yet.</span>`;
      const c = Object.entries(s.cloud);
      P("cloud").innerHTML = c.length ? c.map(([id, x]) => `<div class="rc${seen.has(id) ? "" : " new"}" style="border-left:7px solid ${tint(x.type)}"><b>${MiniTF.icon(x.type)} ${esc(x.type)}</b><code>${esc(id)}</code><br>${brief(x.attrs)}<div class="acts"><button type="button" data-m="${esc(id)}" title="Clicky changes something by hand">🐒 change</button><button type="button" class="x" data-x="${esc(id)}" title="Somebody deletes it by hand">🗑️ delete</button></div></div>`).join("") : `<span class="empty">Blue sky, no buildings.</span>`;
      seen = new Set(c.map((x) => x[0]));
    }
    function monkey(id) {
      const x = s.cloud[id], a = x.attrs, pick = ["instance_type", "acl", "description", "enable_dns_hostnames", "location", "machine_type"].find((k) => typeof a[k] === "string");
      if (pick === "instance_type") { a.instance_type = a.instance_type === "t3.2xlarge" ? "t3.nano" : "t3.2xlarge"; return `instance_type to "${a.instance_type}"`; }
      if (pick && pick !== "location") { a[pick] = "Clicky was here"; return `${pick}`; }
      a.tags = { ...(a.tags || {}), Owner: "clicky 🍌" };
      return `the tag Owner to "clicky 🍌"`;
    }
    const run = (kind) => {
      const code = ed.get(), cmd = "terraform " + kind;
      try {
        if (kind === "plan") { const r = s.plan(code); out(cmd, r.text); }
        else if (kind === "apply") { const r = s.apply(code); out(cmd + " -auto-approve", r.text); if (!r.empty && TF.confetti && !el.dataset.done) { el.dataset.done = 1; TF.confetti(); } }
        else out(cmd, s.destroy().text);
      } catch (e) { out(cmd, MiniTF.errText(e)); }
      piles();
    };
    const hello = () => { tty.innerHTML = `<span class="cmd">$ terraform init</span>\n\nTerraform has been successfully initialized!\n\n<span style="opacity:.75">Now press 🔍 Plan.</span>`; };
    el.addEventListener("click", (e) => {
      const b = e.target.closest("button"); if (!b) return;
      if (b.dataset.k) {
        cur = b.dataset.k; qa(".chips button", el).forEach((x) => x.classList.toggle("on", x === b));
        const keep = keys.length < 5 && Object.keys(s.cloud).length;
        ed.set(dd(EX[cur][1]));
        if (!keep || cur === "moved") { s = MiniTF.session(); seen = new Set(); }
        else s = MiniTF.session();
        hello(); piles();
      } else if (b.dataset.a === "reset") { s = MiniTF.session(); seen = new Set(); ed.set(dd(EX[cur][1])); hello(); piles(); }
      else if (b.dataset.a) run(b.dataset.a);
      else if (b.dataset.m) { const w = monkey(b.dataset.m); tty.innerHTML = `<span class="cmd">🐒 *click* *click*</span>\n\nClicky changed ${esc(w)}\nin the console. Terraform doesn't know it yet.\n\n<span style="opacity:.75">Press 🔍 Plan to see it notice.</span>`; piles(); }
      else if (b.dataset.x) { delete s.cloud[b.dataset.x]; tty.innerHTML = `<span class="cmd">🗑️ *click*</span>\n\n${esc(b.dataset.x)} is gone from the cloud.\nIt's still in the notebook…\n\n<span style="opacity:.75">Press 🔍 Plan.</span>`; piles(); }
    });
    hello(); piles();
  }
  L.tf = (el) => playground(el, ["first", "shop", "loop", "clouds", "drift", "life", "moved", "count", "oops"]);
  L["tf-loops"] = (el) => playground(el, ["count", "each"]);
  L["tf-lifecycle"] = (el) => playground(el, ["life"]);
  L["tf-drift"] = (el) => playground(el, ["drift", "first"]);
  L["tf-moved"] = (el) => playground(el, ["moved"]);

  /* ---------- graph: code → picture ---------- */
  L.graph = (el) => {
    const G = {
      shop: ["🏪 Shop", `
        resource "aws_vpc" "main" {
          cidr_block = "10.0.0.0/16"
        }
        resource "aws_subnet" "web" {
          vpc_id     = aws_vpc.main.id
          cidr_block = "10.0.1.0/24"
        }
        resource "aws_security_group" "web" {
          vpc_id = aws_vpc.main.id
        }
        resource "aws_instance" "shop" {
          ami                    = "ami-111"
          instance_type          = "t3.micro"
          subnet_id              = aws_subnet.web.id
          vpc_security_group_ids = [aws_security_group.web.id]
        }
        resource "aws_s3_bucket" "photos" {
          bucket = "pie-photos"
        }`],
      dep: ["🧷 depends_on", `
        resource "aws_s3_bucket" "menu" {
          bucket = "menu"
        }
        resource "aws_iam_user" "baker" {
          name = "baker"
        }
        resource "terraform_data" "open" {
          input      = "shop is open"
          depends_on = [aws_s3_bucket.menu, aws_iam_user.baker]
        }`],
      cyc: ["🌀 Cycle!", `
        resource "terraform_data" "chicken" {
          input = terraform_data.egg.output
        }
        resource "terraform_data" "egg" {
          input = terraform_data.chicken.output
        }`],
    };
    el.innerHTML = `<div class="chips">${Object.keys(G).map((k, i) => `<button type="button" data-k="${k}" class="${i ? "" : "on"}">${G[k][0]}</button>`).join("")}</div><div class="tfp"><div data-ed></div><div data-g></div></div>`;
    const box = q("[data-g]", el);
    const ed = editor(q("[data-ed]", el), dd(G.shop[1]), () => draw());
    function draw() {
      let g;
      try { g = graphOf(ed.get()); } catch (e) { box.innerHTML = `<div class="tty">${TF.hlPlan(MiniTF.errText(e))}</div>`; return; }
      const deps = {}; g.order.forEach((n) => (deps[n] = (g.edges[n] || []).filter((d) => d !== n && g.order.includes(d))));
      const wave = {}; const W = (n, d = 0) => wave[n] != null ? wave[n] : d > 60 ? 0 : (wave[n] = deps[n].length ? 1 + Math.max(...deps[n].map((x) => W(x, d + 1))) : 0);
      g.order.forEach((n) => W(n));
      const waves = []; g.order.forEach((n) => (waves[wave[n]] = waves[wave[n]] || []).push(n));
      const wMax = Math.max(1, ...waves.map((w) => w.length)), w = Math.max(380, wMax * 190), h = waves.length * 104 + 14, pos = {};
      waves.forEach((ws, i) => ws.forEach((n, j) => (pos[n] = [(w / ws.length) * (j + 0.5), 46 + i * 104])));
      box.innerHTML = `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="Dependency graph"><defs><marker id="ga" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="4.5" markerHeight="4.5" orient="auto"><path d="M0 0 L10 5 L0 10 z" fill="var(--accent)"/></marker></defs>
        ${g.order.flatMap((n) => deps[n].map((d) => { const a = pos[d], b = pos[n]; return `<path d="M${a[0]} ${a[1] + 27} C ${a[0]} ${a[1] + 60}, ${b[0]} ${b[1] - 60}, ${b[0]} ${b[1] - 30}" fill="none" stroke="var(--accent)" stroke-width="3" marker-end="url(#ga)"/>`; })).join("")}
        ${g.order.map((n) => { const [x, y] = pos[n], [t, nm] = n.split("."); return `<g><rect x="${x - 84}" y="${y - 27}" width="168" height="54" rx="14" fill="var(--n-${hue[wave[n] % 8]})" stroke="var(--ink)" stroke-width="2.5"/><text class="n" x="${x}" y="${y - 4}" text-anchor="middle" font-size="18">${MiniTF.icon(t)} ${esc(nm)}</text><text class="n" x="${x}" y="${y + 16}" text-anchor="middle" font-size="13">${esc(t)}</text></g>`; }).join("")}</svg>
        <div class="say">${waves.map((x, i) => `<b>Wave ${i + 1}:</b> ${x.map((n) => esc(n.split(".")[1])).join(", ")}`).join(" &nbsp;→&nbsp; ")}${waves.length ? ". Destroy runs backwards." : "Nothing to draw yet."}</div>`;
    }
    qa(".chips button", el).forEach((b) => b.addEventListener("click", () => { qa(".chips button", el).forEach((x) => x.classList.toggle("on", x === b)); ed.set(dd(G[b.dataset.k][1])); }));
    draw();
  };

  /* ---------- console ---------- */
  L.console = (el) => {
    const scope = { var: { env: "dev", zones: ["a", "b", "c"], apps: { shop: { port: 80, open: true }, oven: { port: 8080, open: false }, blog: { port: 81, open: true } } }, local: { tags: { Project: "pie-lodge", Env: "dev" } } };
    const T = ['upper("pie")', 'var.env == "prod" ? 3 : 1', '[for z in var.zones : "eu-west-1${z}"]', "{ for k, v in var.apps : k => v.port if v.open }", 'merge(local.tags, { Owner = "benny" })', 'cidrsubnet("10.0.0.0/16", 8, 3)', 'format("web-%03d", 7)', "jsonencode(local.tags)", 'try(var.apps.cake.port, "no cake")', "sum([1, 2, 3]) * 2"];
    el.innerHTML = `<div class="chips">${T.map((t) => `<button type="button">${esc(t)}</button>`).join("")}</div><div class="tty" style="min-height:190px;max-height:300px"></div><label for="tfcon">Type an expression and press Enter</label><div class="row" style="flex-wrap:nowrap"><input type="text" id="tfcon" spellcheck="false" autocapitalize="off" autocomplete="off" style="margin:0"><button type="button" class="btn sm" data-go>↵</button></div>
      <details class="fold" style="margin-top:10px"><summary>🎒 What's in my bag?</summary><div><div class="mono" style="margin-top:10px">${esc(dd(`
        var.env    = "dev"
        var.zones  = ["a", "b", "c"]
        var.apps   = {
          shop = { port = 80,   open = true }
          oven = { port = 8080, open = false }
          blog = { port = 81,   open = true }
        }
        local.tags = { Project = "pie-lodge", Env = "dev" }`))}</div></div></details>`;
    const tty = q(".tty", el), inp = q("input", el), hist = []; let hi = 0;
    tty.innerHTML = `<span class="cmd">$ terraform console</span>\n`;
    const go = (src) => {
      src = src.trim(); if (!src) return; hist.push(src); hi = hist.length;
      let r; try { r = esc(MiniTF.show(MiniTF.evalExpr(src, scope))); } catch (e) { r = `<span class="p-del">${esc(e.title === undefined ? "I can't read that." : MiniTF.errText(e))}</span>`; }
      tty.insertAdjacentHTML("beforeend", `<span class="cmd">&gt; ${esc(src)}</span>\n${r}\n`); tty.scrollTop = tty.scrollHeight;
    };
    qa(".chips button", el).forEach((b) => b.addEventListener("click", () => { inp.value = b.textContent; go(b.textContent); }));
    q("[data-go]", el).addEventListener("click", () => { go(inp.value); inp.value = ""; inp.focus(); });
    inp.addEventListener("keydown", (e) => {
      if (e.key === "Enter") { go(inp.value); inp.value = ""; }
      else if (e.key === "ArrowUp" && hi > 0) { e.preventDefault(); inp.value = hist[--hi]; }
      else if (e.key === "ArrowDown") { e.preventDefault(); inp.value = hist[hi = Math.min(hist.length, hi + 1)] || ""; }
    });
    go(T[0]); go(T[2]);
  };

  /* ---------- two robots ---------- */
  L["two-robots"] = (el) => {
    const WANT = 3; let a = 0, b = 0, runs = 0;
    el.innerHTML = `<div class="row"><button type="button" class="btn sm accent" data-a="run">▶ Run both</button><button type="button" class="btn sm" data-a="goat">🐐 A goat eats one tree</button><button type="button" class="btn sm ghost" data-a="reset">↺</button></div>
      <div class="cols"><div><h4>📜 The script</h4><div class="mono">repeat 3 times:\n  plant a tree</div><div class="trk" data-g="a"></div><div class="say" data-s="a"></div></div>
      <div><h4>📘 The declaration</h4><div class="mono">there shall be 3 trees\n&nbsp;</div><div class="trk" data-g="b"></div><div class="say" data-s="b"></div></div></div>`;
    const show = (sa, sb, ca = "", cb = "") => {
      [["a", a], ["b", b]].forEach(([k, n]) => (q(`[data-g="${k}"]`, el).innerHTML = n ? "<span style='background:none;border:0;font-size:1.7rem;padding:0'>🌳</span>".repeat(Math.min(n, 30)) : `<i class="empty">an empty garden</i>`));
      const x = q('[data-s="a"]', el), y = q('[data-s="b"]', el); x.innerHTML = sa; x.className = "say " + ca; y.innerHTML = sb; y.className = "say " + cb;
    };
    const start = () => { a = b = runs = 0; show("Ready. I follow orders.", "Ready. I look first."); };
    el.addEventListener("click", (e) => {
      const k = e.target.closest("[data-a]")?.dataset.a; if (!k) return;
      if (k === "reset") return start();
      if (k === "goat") { if (!b) return show("No tree to eat yet.", "Press Run first."); a = Math.max(0, a - 1); b--; return show("I noticed nothing.", "Something's missing… Run me and I'll look.", "", "warn"); }
      runs++; const miss = WANT - b; a += 3; b = WANT;
      show(runs === 1 ? "Planted 3 trees. Done!" : a === WANT ? "3 trees, by luck." : `Planted 3 <b>more</b>. That makes ${a}. Was that right?`, miss === 0 ? "3 wanted, 3 there. <b>Nothing to do.</b>" : `3 wanted, ${3 - miss} there. I planted <b>${miss}</b>.`, a > 3 ? "bad" : "good", "good");
    });
    start();
  };

  /* ---------- anatomy ---------- */
  L.anatomy = (el) => {
    const P = [["resource", "Block type", "What kind of box? A <code>resource</code> is something to build.", "pink"], ['"aws_instance"', "First label: the type", "Which sort of thing. The part before the first <code>_</code> names the provider: <b>aws</b>.", "orange"], ['"shop"', "Second label: your name", "Your own nickname, only inside this code. The cloud never sees it.", "yellow"],
      ["instance_type", "Argument", "A setting. The provider decides which ones exist.", "blue"], ['"t3.micro"', "Value", "Text stands in quotes.", "green"], ["count", "Meta-argument", "Works for <b>every</b> resource. Terraform itself understands it.", "purple"], ["2", "Number", "No quotes needed.", "green"],
      ["subnet_id", "Argument", "Another setting.", "blue"], ["aws_subnet.web.id", "Reference", "Type, name, attribute. “Take the id of that subnet.” It also tells Terraform: subnet first!", "teal"], ["tags", "Argument with a map", "Labels on the thing, as name = value pairs.", "blue"], ['"Pie ${var.env}"', "Text with a hole", "<code>${…}</code> puts a value into the text.", "green"],
      ["root_block_device", "Nested block", "A box inside the box. No <code>=</code>, only braces!", "pink"], ["volume_size", "Argument", "It belongs to the inner box.", "blue"], ["# in gigabytes", "Comment", "Only for people. Terraform skips it.", "yellow"]];
    const b = (i) => `<button type="button" data-i="${i}" style="all:unset;cursor:pointer;background:${nv(P[i][3])};color:#1f1838;border-radius:6px;padding:2px 5px;line-height:1.9">${esc(P[i][0])}</button>`;
    el.innerHTML = `<div class="mono" style="white-space:pre;overflow-x:auto;font-size:.95rem">${b(0)} ${b(1)} ${b(2)} {\n  ${b(5)}         = ${b(6)}\n  ${b(3)} = ${b(4)}\n  ${b(7)}     = ${b(8)}\n  ${b(9)} = {\n    Name = ${b(10)}\n  }\n  ${b(11)} {\n    ${b(12)} = 20   ${b(13)}\n  }\n}</div><div class="say" aria-live="polite">👆 Tap a coloured word.</div>`;
    const seen = new Set();
    qa("[data-i]", el).forEach((x) => x.addEventListener("click", () => {
      const p = P[x.dataset.i]; seen.add(x.dataset.i); qa("[data-i]", el).forEach((y) => (y.style.outline = y === x ? "3px solid #fff" : ""));
      const s = q(".say", el); s.style.background = nv(p[3]); s.innerHTML = `<b>${p[1]}</b><br>${p[2]}${seen.size === P.length ? "<br>🏅 You've seen them all!" : ""}`;
    }));
  };

  /* ---------- version constraints ---------- */
  L.versions = (el) => {
    const V = ["5.0.0", "5.100.0", "6.0.0", "6.4.2", "6.75.0", "6.75.3", "6.80.1", "7.0.0", "7.2.0"];
    const cmp = (a, b) => { for (let i = 0; i < 3; i++) if ((a[i] || 0) !== (b[i] || 0)) return (a[i] || 0) - (b[i] || 0); return 0; };
    const rule = (src) => src.split(",").map((r) => {
      const m = r.trim().match(/^(~>|>=|<=|!=|=|>|<)?\s*v?(\d+(?:\.\d+){0,2})$/); if (!m) throw 0;
      const n = m[2].split(".").map(Number), op = m[1] || "=";
      return (v) => { const c = cmp(v, n); if (op !== "~>") return { "=": c === 0, "!=": c !== 0, ">": c > 0, ">=": c >= 0, "<": c < 0, "<=": c <= 0 }[op]; const up = n.length < 2 ? [n[0] + 1e9] : n.slice(0, -1); if (n.length > 1) up[up.length - 1]++; return c >= 0 && cmp(v, up) < 0; };
    });
    el.innerHTML = `<div class="chips">${["~> 6.0", "~> 6.75.0", ">= 6.0", ">= 6.0, < 7.0", "= 6.75.0", "!= 6.4.2"].map((x) => `<button type="button">${esc(x)}</button>`).join("")}</div><label for="vc">version =</label><input type="text" id="vc" value="~> 6.0" spellcheck="false" autocomplete="off"><div class="trk"></div><div class="say"></div>`;
    const inp = q("input", el), say = q(".say", el);
    const go = () => {
      let rs; try { rs = rule(inp.value); } catch (e) { q(".trk", el).innerHTML = ""; say.className = "say bad"; say.innerHTML = "I can't read that rule. Try <code>~&gt; 6.0</code>."; return; }
      const ok = V.filter((v) => rs.every((r) => r(v.split(".").map(Number))));
      q(".trk", el).innerHTML = V.map((v) => `<span class="${ok.includes(v) ? "" : "x"}" style="--c:${ok.includes(v) ? nv("green") : nv("red")}">${v}</span>`).join("");
      say.className = "say " + (ok.length ? "good" : "bad");
      say.innerHTML = ok.length ? `<code>init</code> would take the newest one that fits: <b>${ok[ok.length - 1]}</b>.${ok.some((v) => v[0] === "7") && ok.some((v) => v[0] === "6") ? " ⚠️ But a new major version could break your code!" : ""}` : "Nobody fits. <code>init</code> would stop with an error.";
      qa(".chips button", el).forEach((b) => b.classList.toggle("on", b.textContent === inp.value.trim()));
    };
    inp.addEventListener("input", go); qa(".chips button", el).forEach((b) => b.addEventListener("click", () => { inp.value = b.textContent; go(); })); go();
  };

  /* ---------- variable precedence ---------- */
  L.precedence = (el) => {
    const S = [["-var=\"pies=99\"", "on the command line", 99, "red"], ["prod.auto.tfvars", "loaded by itself", 50, "orange"], ["terraform.tfvars", "loaded by itself", 20, "yellow"], ["TF_VAR_pies", "environment variable", 10, "blue"], ["default", "in the variable block", 1, "green"]], on = [false, false, true, true, true];
    el.innerHTML = `<div data-l></div><div class="say" aria-live="polite"></div>`;
    const draw = () => {
      const w = on.indexOf(true);
      q("[data-l]", el).innerHTML = S.map((s, i) => `<label class="trow" style="cursor:pointer;background:${i === w ? nv("yellow") : "var(--paper-2)"};${i === w ? "color:var(--n-ink)" : ""};opacity:${on[i] ? 1 : 0.55}"><span><input type="checkbox" data-i="${i}" ${on[i] ? "checked" : ""}> <code>${esc(s[0])}</code> <small>${s[1]}</small></span><b>${s[2]}${i === w ? " 🏆" : ""}</b></label>`).join("");
      const y = q(".say", el); y.className = "say " + (w < 0 ? "bad" : "good");
      y.innerHTML = w < 0 ? "No value anywhere: Terraform asks <code>var.pies: Enter a value:</code>. In a pipeline it stops with an error." : `<code>var.pies</code> is <b>${S[w][2]}</b>. “${esc(S[w][0])}” stands highest.${on.filter(Boolean).length > 1 ? " The others are ignored." : ""}`;
    };
    el.addEventListener("change", (e) => { if (e.target.dataset.i) { on[e.target.dataset.i] = e.target.checked; draw(); } }); draw();
  };

  /* ---------- a small question machine, used by several labs ---------- */
  function rounds(el, items, opts, end) {
    let i = 0, good = 0;
    const draw = () => {
      if (i >= items.length) { el.innerHTML = `<div class="say good"><b>${good} of ${items.length} right.</b> ${good === items.length ? end[0] : end[1]}</div><button type="button" class="btn sm">↺ Again</button>`; if (good === items.length && TF.confetti) TF.confetti(); q("button", el).onclick = () => { i = good = 0; draw(); }; return; }
      const it = items[i], os = it.opts || opts;
      el.innerHTML = `<p class="muted" style="margin:0 0 6px">${i + 1} of ${items.length}</p>${it.html}<div class="row" style="margin-top:10px">${os.map((o, j) => `<button type="button" class="btn sm" data-j="${j}">${o}</button>`).join("")}</div><div data-r></div>`;
      qa("[data-j]", el).forEach((b) => (b.onclick = () => {
        const ok = +b.dataset.j === it.ok; if (ok) good++;
        qa("[data-j]", el).forEach((x) => { x.disabled = true; if (+x.dataset.j === it.ok) x.style.background = nv("green"); else if (x === b) x.style.background = nv("red"); x.style.color = "var(--n-ink)"; });
        q("[data-r]", el).innerHTML = `<div class="say ${ok ? "good" : "bad"}">${ok ? "✅" : "❌"} ${it.why}</div><button type="button" class="btn sm accent">Next ▶</button>`;
        q("[data-r] button", el).onclick = () => { i++; draw(); };
      }));
    };
    draw();
  }
  L["pick-type"] = (el) => rounds(el, [
    { html: "<p>The names of three shops. They must stay <b>in order</b>.</p>", ok: 0, why: "<code>list(string)</code>: order counts, and you can ask for number 0." },
    { html: "<p>A handful of allowed colours. Each only once, order doesn't matter.</p>", ok: 1, why: "<code>set(string)</code>: no doubles, no order. And it fits <code>for_each</code>." },
    { html: "<p>Tags: any number of names, each with a text.</p>", ok: 2, why: "<code>map(string)</code>: free keys, all values of the same type." },
    { html: "<p>One server: a name (text), a size (number) and “public?” (yes/no).</p>", ok: 3, why: "<code>object({…})</code>: fixed fields, each with its own type." },
    { html: "<p>Is the backup on or off?</p>", ok: 4, why: "<code>bool</code>. Not the text <code>\"true\"</code>!" },
    { html: "<p>Subnet name → its address range. You want to look up by name.</p>", ok: 2, why: "<code>map(string)</code> again: looking up by name is what maps are for." },
  ], ["📋 list", "🎨 set", "🗺️ map", "🧾 object", "💡 bool"], ["You know your containers!", "Look at the table above again, then try once more."]);

  const pl = (s) => `<div class="tty" style="min-height:0">${TF.hlPlan(dd(s))}</div>`;
  L["plan-quiz"] = (el) => rounds(el, [
    { html: `<p>Benny: “I only added a tag.”</p>` + pl(`
        # aws_s3_bucket.photos will be updated in-place
        ~ resource "aws_s3_bucket" "photos" {
              id   = "pie-photos"
            ~ tags = {
                + "Owner" = "benny"
              }
          }

        Plan: 0 to add, 1 to change, 0 to destroy.`), ok: 0, why: "One tag, in place. Exactly what Benny said." },
    { html: `<p>Benny: “I only tidied up some names in the code.”</p>` + pl(`
        # aws_db_instance.db will be destroyed
        # (because aws_db_instance.db is not in configuration)
        - resource "aws_db_instance" "db" {
            - identifier = "orders" -> null
          }

        # aws_db_instance.orders will be created
        + resource "aws_db_instance" "orders" {
            + identifier = "orders"
          }

        Plan: 1 to add, 0 to change, 1 to destroy.`), ok: 1, why: "That's a rename gone wrong: the database with all the data would be deleted! It needs a <code>moved</code> block." },
    { html: `<p>Benny: “New image for the web server. It holds no data, and there are three of them behind a load balancer.”</p>` + pl(`
        # aws_instance.web["a"] must be replaced
        +/- resource "aws_instance" "web" {
            ~ ami = "ami-111" -> "ami-222" # forces replacement
            ~ id  = "i-0aa1" -> (known after apply)
          }

        Plan: 1 to add, 0 to change, 1 to destroy.`), ok: 0, why: "<code>+/-</code> means new first, then the old one goes. No data, expected. Fine!" },
    { html: `<p>Benny: “A little more disk for the database.”</p>` + pl(`
        # aws_db_instance.orders must be replaced
        -/+ resource "aws_db_instance" "orders" {
            ~ allocated_storage = 20 -> 40
            ~ storage_encrypted = false -> true # forces replacement
          }

        Plan: 1 to add, 0 to change, 1 to destroy.`), ok: 1, why: "More disk is harmless, but somebody also switched on encryption. That can only be done on a <b>new, empty</b> database." },
    { html: `<p>Benny: “I changed a comment in the file.”</p>` + pl(`
        No changes. Your infrastructure matches the configuration.`), ok: 0, why: "The most beautiful plan in the world. Nothing happens." },
    { html: `<p>Benny: “I added one bucket.”</p>` + pl(`
        # aws_s3_bucket.menu will be created
        + resource "aws_s3_bucket" "menu" {
            + bucket = "pie-menu"
          }

        # aws_security_group.web will be updated in-place
        ~ resource "aws_security_group" "web" {
            ~ ingress = [
                - {
                    - cidr_blocks = ["81.2.3.4/32"]
                    - from_port   = 443
                  },
              ]
          }

        Plan: 1 to add, 1 to change, 0 to destroy.`), ok: 1, why: "Where does the firewall change come from? Not from Benny. Somebody opened it by hand: <b>drift</b>. Ask first, then apply." },
  ], ["👍 Apply", "✋ Stop!"], ["Olive would hire you at once. 🦉", "The trick: compare what the person <b>said</b> with what the plan <b>says</b>."]);

  L.clinic = (el) => rounds(el, [
    { html: pl(`
        Error: Reference to undeclared resource

          on main.tf line 9, in resource "aws_subnet" "web":
           9:   vpc_id = aws_vpc.mian.id

        A managed resource "aws_vpc" "mian" has not been declared in the root module.`), opts: ["Install the provider again", "Correct the typo: main", "Write depends_on"], ok: 1, why: "mian → main. Part 4 of the message said it." },
    { html: pl(`
        Error: Error acquiring the state lock

        Lock Info:
          ID:        7c1f…
          Operation: OperationTypeApply
          Who:       olive@pipeline
          Created:   2 minutes ago`), opts: ["Wait, and ask Olive", "terraform force-unlock 7c1f…", "Delete the state"], ok: 0, why: "Two minutes old: a run is alive. The lock is doing its job." },
    { html: pl(`
        Error: Invalid for_each argument

          on main.tf line 4:
           4:   for_each = toset(aws_instance.web[*].id)

        The "for_each" set includes values derived from resource attributes that
        cannot be determined until apply…`), opts: ["Apply twice, always", "Use my own names as keys", "-auto-approve"], ok: 1, why: "IDs don't exist yet. Names you give yourself are known from the start." },
    { html: pl(`
        Error: creating S3 Bucket (photos): BucketAlreadyExists: The requested
        bucket name is not available.`), opts: ["Choose a name that is unique in the world", "Wait five minutes", "Use another region"], ok: 0, why: "S3 names are shared by everybody on earth. “photos” has been gone since 2006." },
    { html: pl(`
        Error: No valid credential sources found

          with provider["registry.terraform.io/hashicorp/aws"],
          on providers.tf line 1`), opts: ["Write my key into providers.tf", "Log in: aws sso login"], ok: 1, why: "Never put keys in the file! Log in with the cloud's own tool." },
    { html: pl(`
        Error: Cycle: aws_security_group.app, aws_security_group.db`), opts: ["More -parallelism", "Put the rules in their own resources", "Rename them"], ok: 1, why: "Both groups point at each other. First two empty groups, then the rules: circle broken." },
    { html: pl(`
        Error: Saved plan is stale

        The given plan file can no longer be applied because the state was
        changed by another operation after the plan was created.`), opts: ["Plan again", "Edit the plan file", "force-unlock"], ok: 0, why: "The photo is too old. Take a new one." },
  ], null, ["All patients cured! 🩺", "Every doctor learns from their patients. Once more?"]);

  /* ---------- three-way ---------- */
  L["three-way"] = (el) => {
    const on = [1, 0, 0], N = [["📝", "in the code", "purple"], ["📒", "in the state", "yellow"], ["☁️", "in the cloud", "green"]];
    const R = { "100": ["+ create", "You want it, nobody has built it. The normal start.", "good"], "110": ["+ create", "The notebook knows it, but it's gone: somebody deleted it by hand. Terraform builds it again.", "warn"], "111": ["no changes", "All three agree. Beautiful.", "good"], "011": ["- destroy", "It's built and known, but no longer wanted. Deleted from the code = deleted for real!", "bad"], "001": ["nothing", "Terraform doesn't know it, so it doesn't touch it. A stranger's thing. Want it? Import it.", ""], "101": ["+ create … 💥", "You want it, the notebook is empty, so Terraform tries to build it, and the cloud says “already exists”. Use <code>import</code>.", "bad"], "010": ["nothing (tidies up)", "Not wanted, and already gone. Terraform just crosses it out in the notebook.", ""], "000": ["no changes", "Nothing here, nothing wanted. Silence.", ""] };
    el.innerHTML = `<div class="pick">${N.map((n, i) => `<button type="button" data-i="${i}" style="text-align:center;font-size:1.05rem"><span style="font-size:2.4rem;display:block">${n[0]}</span><b data-w></b> ${n[1]}</button>`).join("")}</div><div class="kv"><div><b data-v></b><span>says the plan</span></div></div><div class="say" aria-live="polite"></div>`;
    const draw = () => { const r = R[on.join("")]; qa("[data-i]", el).forEach((b, i) => { b.classList.toggle("on", !!on[i]); b.setAttribute("aria-pressed", !!on[i]); b.style.opacity = on[i] ? 1 : 0.55; q("[data-w]", b).textContent = on[i] ? "✅" : "❌ not"; }); q("[data-v]", el).textContent = r[0]; const s = q(".say", el); s.className = "say " + r[2]; s.innerHTML = r[1]; };
    qa("[data-i]", el).forEach((b) => b.addEventListener("click", () => { on[b.dataset.i] ^= 1; draw(); })); draw();
  };

  /* ---------- lock race ---------- */
  L.lock = (el) => {
    el.innerHTML = `<div class="row"><button type="button" class="btn sm" data-a="0">🏃🏃 Without a lock</button><button type="button" class="btn sm accent" data-a="1">🔒 With a lock</button></div><div class="cols"><div><h4>🦫 Benny adds a server</h4><div class="trk" data-t="0"></div></div><div><h4>🦉 Olive adds a database</h4><div class="trk" data-t="1"></div></div></div><h4>📒 The notebook</h4><div class="trk" data-t="2"></div><div class="say" aria-live="polite">Both press Enter at the same moment…</div>`;
    const T = [0, 1, 2].map((i) => q(`[data-t="${i}"]`, el)), say = q(".say", el); let tok = 0;
    const SC = [[[0, "read: network", "blue"], [1, "read: network", "blue"], [0, "build server", "orange"], [1, "build database", "orange"], [0, "write", "yellow", "network, server"], [1, "write", "yellow", "network, database"]],
      [[0, "🔒 lock", "green"], [1, "⏳ locked, waiting", "red"], [0, "read: network", "blue"], [0, "build server", "orange"], [0, "write", "yellow", "network, server"], [0, "🔓 free", "green"], [1, "🔒 lock", "green"], [1, "read: network, server", "blue"], [1, "build database", "orange"], [1, "write", "yellow", "network, server, database"], [1, "🔓 free", "green"]]];
    const note = (t) => (T[2].innerHTML = t.split(", ").map((x) => `<span style="--c:${nv("yellow")}">${x}</span>`).join(""));
    note("network");
    qa("[data-a]", el).forEach((b) => b.addEventListener("click", async () => {
      const me = ++tok, k = +b.dataset.a; T[0].innerHTML = T[1].innerHTML = ""; note("network"); say.className = "say"; say.textContent = "Running…";
      for (const [who, t, c, n] of SC[k]) { await new Promise((r) => setTimeout(r, 620)); if (me !== tok || !el.isConnected) return; T[who].insertAdjacentHTML("beforeend", `<span style="--c:${nv(c)}">${t}</span>`); if (n) note(n); }
      say.className = "say " + (k ? "good" : "bad");
      say.innerHTML = k ? "Olive waited a moment. Everything is in the notebook. 😌" : "Olive wrote last, with her <b>old</b> page. <b>The server is missing</b> from the notebook! It's running in the cloud, costs money, and Terraform doesn't know it.";
    }));
  };

  /* ---------- environments picker / advisor ---------- */
  function asker(el, Q, result) {
    const a = Q.map(() => null);
    el.innerHTML = Q.map((x, i) => `<h4>${i + 1}. ${x[0]}</h4><div class="pick">${x[1].map((o, j) => `<button type="button" data-i="${i}" data-j="${j}">${o}</button>`).join("")}</div>`).join("") + `<div data-r aria-live="polite"><div class="say">🦉 “Tell me about yourselves…”</div></div>`;
    qa("[data-i]", el).forEach((b) => b.addEventListener("click", () => { a[b.dataset.i] = +b.dataset.j; qa(`[data-i="${b.dataset.i}"]`, el).forEach((x) => x.classList.toggle("on", x === b)); const left = a.filter((x) => x === null).length; q("[data-r]", el).innerHTML = left ? `<div class="say">🦉 “Hm-hm. ${left} more.”</div>` : result(a); }));
  }
  L["env-picker"] = (el) => asker(el, [
    ["How different are dev and prod?", ["👯 Exactly the same, only other numbers", "🏠🏰 Prod has extra parts"]],
    ["How long do the copies live?", ["⏱️ Hours or days", "🏛️ For years"]],
    ["How many (environment × region × account)?", ["✋ Up to five", "🌍 Dozens"]],
  ], ([d, l, n]) => {
    const [t, w, s] = n === 1 ? ["🪆 Folders with Terragrunt, or Stacks", "With dozens of copies, the repeated backend and provider blocks get annoying. These tools write them for you.", "live/<account>/<region>/<layer>/terragrunt.hcl"]
      : l === 0 && d === 0 ? ["🎭 CLI workspaces", "Short-lived and identical: exactly what workspaces are for. One per pull request, then thrown away.", "terraform workspace new pr-123"]
      : ["📁 One folder per environment ⭐", d ? "Prod has its own parts, so it should have its own folder. You see at a glance what's there." : "They live long, so give them real walls: own folder, own state, own account.", "live/dev   live/staging   live/prod   →   modules/shop"];
    return `<div class="say good"><b>${t}</b><br>${w}</div><div class="mono">${esc(s)}</div>`;
  });
  L.advisor = (el) => asker(el, [
    ["How many people touch the infrastructure?", ["🧍 Just me", "👨‍👩‍👧 2 to 10", "🏢 Several teams"]],
    ["How many resources?", ["🌱 Under 100", "🌿 Hundreds", "🌳 Thousands"]],
    ["Is somebody checking you (auditor, customer, law)?", ["🙂 No", "🕵️ Yes"]],
    ["Who likes to run servers and tools?", ["🛠️ We do!", "🛋️ Please, somebody else"]],
    ["Must the licence be open source?", ["🤷 Doesn't matter", "🔓 Yes"]],
  ], ([p, r, c, s, o]) => {
    const rows = [
      ["🍴 Tool", o ? "<b>OpenTofu</b>: open licence, state encryption built in" : "<b>Terraform</b> 1.17"],
      ["📒 State", s === 1 && !o ? "<b>HCP Terraform</b>: there's a free plan for small things" : "<b>A bucket</b> in its own account, with versions and a lock"],
      ["✂️ Cut", r === 0 ? "<b>One state per environment.</b> Don't split yet" : r === 1 ? "<b>network · data · apps</b>, for each environment" : "<b>By team and layer</b>, under about 300 resources each"],
      ["🧩 Modules", p === 2 ? "<b>Own repository</b> with versions and tests, plus a private registry" : p === 1 ? "A <b>modules/</b> folder in the same repository" : "Registry modules, otherwise plain resources"],
      ["🚚 Pipeline", p === 0 ? "Your laptop is OK. Later: GitHub Actions" : s === 0 ? "<b>GitHub Actions</b> or <b>Atlantis</b>, with OIDC" : o ? "<b>Spacelift, env0 or Scalr</b>" : "<b>HCP Terraform</b>, connected to Git"],
      ["🚦 Rules", c ? "<b>Policy as code</b>, plus an approval for every prod apply" : p === 2 ? "Scanner and a few policies, starting as warnings" : "A scanner (Trivy) in the pipeline is enough"],
      ["💶 And", r === 2 ? "Cost estimates in pull requests, nightly drift checks" : "A budget alarm. Today!"],
    ];
    return `<div class="say good">🦉 <b>“For you I'd draw this:”</b></div><div class="tbl-wrap"><table class="t"><tbody>${rows.map((x) => `<tr><td style="white-space:nowrap"><b>${x[0]}</b></td><td>${x[1]}</td></tr>`).join("")}</tbody></table></div><p class="muted">A starting point, not a law. Start small, and change when it hurts.</p>`;
  });

  /* ---------- blast radius ---------- */
  L.blast = (el) => {
    const K = [["🌐", "network", 0], ["🔤", "DNS", 0], ["🗄️", "orders DB", 1], ["☸️", "cluster", 1], ["🥧", "shop", 2], ["📧", "mailer", 2], ["📊", "reports", 2], ["🧪", "test box", 2]];
    const M = { one: ["🎒 One big state", () => 0], layer: ["🥞 By layer", (i) => K[i][2]], app: ["🧩 By layer and app", (i) => (K[i][2] < 2 ? K[i][2] : 2 + i)] };
    let m = "one", hit = null;
    el.innerHTML = `<div class="chips">${Object.keys(M).map((k) => `<button type="button" data-m="${k}">${M[k][0]}</button>`).join("")}</div><div data-g style="display:flex;flex-wrap:wrap;gap:10px;margin-bottom:10px"></div><div class="row"><button type="button" class="btn sm accent" data-boom>💥 Oops in the test box</button></div><div class="kv"></div><div class="say"></div>`;
    const draw = () => {
      const g = {}; K.forEach((k, i) => (g[M[m][1](i)] = g[M[m][1](i)] || []).push(i)); const gs = Object.values(g), bad = hit == null ? null : gs.find((x) => x.includes(hit));
      qa("[data-m]", el).forEach((b) => b.classList.toggle("on", b.dataset.m === m));
      q("[data-g]", el).innerHTML = gs.map((x) => `<div style="border:3px dashed ${x === bad ? "var(--red)" : "var(--accent)"};border-radius:16px;padding:8px;display:flex;flex-wrap:wrap;gap:6px;background:${x === bad ? "color-mix(in srgb, var(--red) 25%, transparent)" : "none"}">${x.map((i) => `<span class="rc" style="text-align:center;min-width:76px"><span style="font-size:1.6rem;display:block">${x === bad ? (i === hit ? "💥" : "😰") : K[i][0]}</span>${K[i][1]}</span>`).join("")}</div>`).join("");
      const big = Math.max(...gs.map((x) => x.length));
      q(".kv", el).innerHTML = `<div><b>${gs.length}</b><span>states</span></div><div style="--c:${nv("blue")}"><b>${big * 45}s</b><span>slowest plan</span></div><div style="--c:${bad && bad.length > 3 ? nv("red") : nv("green")}"><b>${bad ? bad.length : big} of 8</b><span>${bad ? "in danger now" : "in danger at worst"}</span></div>`;
      q(".say", el).className = "say " + (bad ? (bad.length > 3 ? "bad" : bad.length > 1 ? "warn" : "good") : "");
      q(".say", el).innerHTML = bad ? (bad.length > 4 ? "The test box shares a state with the orders database. One wrong apply can reach <b>everything</b>." : bad.length > 1 ? "Better! Network and data are behind their own wall. Only the apps are nervous." : "Only the test box itself. The others didn't even notice. (The price: more states, and an order between them.)") : "Choose how to cut. Then press the red button.";
    };
    el.addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b) return; if (b.dataset.m) { m = b.dataset.m; hit = null; } else hit = 7; draw(); }); draw();
  };

  /* ---------- rosetta ---------- */
  L.rosetta = (el) => {
    const T = {
      "🪣 Bucket": [`
        resource "aws_s3_bucket" "photos" {
          bucket = "pie-photos"
        }`, `
        resource "azurerm_storage_account" "photos" {
          name                     = "piephotos"
          resource_group_name      = azurerm_resource_group.pie.name
          location                 = azurerm_resource_group.pie.location
          account_tier             = "Standard"
          account_replication_type = "LRS"
        }

        resource "azurerm_storage_container" "photos" {
          name               = "photos"
          storage_account_id = azurerm_storage_account.photos.id
        }`, `
        resource "google_storage_bucket" "photos" {
          name     = "pie-photos"
          location = "EU"
        }`, "Azure needs two: first the account (a cupboard), then the container (a drawer)."],
      "🌐 Network": [`
        resource "aws_vpc" "main" {
          cidr_block = "10.0.0.0/16"
        }`, `
        resource "azurerm_virtual_network" "main" {
          name                = "pie"
          address_space       = ["10.0.0.0/16"]
          location            = azurerm_resource_group.pie.location
          resource_group_name = azurerm_resource_group.pie.name
        }`, `
        resource "google_compute_network" "main" {
          name                    = "pie"
          auto_create_subnetworks = false
        }`, "Google's network has no address range of its own. Only the subnets do."],
      "🛡️ Open port 443": [`
        resource "aws_vpc_security_group_ingress_rule" "https" {
          security_group_id = aws_security_group.web.id
          cidr_ipv4         = "0.0.0.0/0"
          from_port         = 443
          to_port           = 443
          ip_protocol       = "tcp"
        }`, `
        resource "azurerm_network_security_rule" "https" {
          name                        = "https"
          priority                    = 100
          direction                   = "Inbound"
          access                      = "Allow"
          protocol                    = "Tcp"
          source_port_range           = "*"
          destination_port_range      = "443"
          source_address_prefix       = "Internet"
          destination_address_prefix  = "*"
          resource_group_name         = azurerm_resource_group.pie.name
          network_security_group_name = azurerm_network_security_group.web.name
        }`, `
        resource "google_compute_firewall" "https" {
          name          = "allow-https"
          network       = google_compute_network.main.id
          source_ranges = ["0.0.0.0/0"]
          target_tags   = ["web"]
          allow {
            protocol = "tcp"
            ports    = ["443"]
          }
        }`, "Azure rules have a priority number. Google's rules find their machines by tag."],
      "🐳 Container": [`
        resource "aws_ecs_service" "shop" {
          name            = "shop"
          cluster         = aws_ecs_cluster.main.id
          task_definition = aws_ecs_task_definition.shop.arn
          desired_count   = 2
          launch_type     = "FARGATE"
          # + task definition, roles, load balancer …
        }`, `
        resource "azurerm_container_app" "shop" {
          name                         = "shop"
          container_app_environment_id = azurerm_container_app_environment.main.id
          resource_group_name          = azurerm_resource_group.pie.name
          revision_mode                = "Single"
          template {
            container {
              name   = "shop"
              image  = "ghcr.io/pie-lodge/shop:1.4.2"
              cpu    = 0.25
              memory = "0.5Gi"
            }
          }
        }`, `
        resource "google_cloud_run_v2_service" "shop" {
          name     = "shop"
          location = "europe-west1"
          template {
            containers {
              image = "europe-docker.pkg.dev/pie-lodge/apps/shop:1.4.2"
            }
          }
        }`, "Cloud Run is the shortest. ECS has the most knobs, and the most parts."],
      "🤖 App identity": [`
        resource "aws_iam_role" "shop" {
          name               = "shop"
          assume_role_policy = data.aws_iam_policy_document.ecs.json
        }`, `
        resource "azurerm_user_assigned_identity" "shop" {
          name                = "shop"
          location            = azurerm_resource_group.pie.location
          resource_group_name = azurerm_resource_group.pie.name
        }`, `
        resource "google_service_account" "shop" {
          account_id   = "shop"
          display_name = "Pie shop"
        }`, "Three names, one idea: the app gets its own badge, so nobody needs a password."],
    };
    const keys = Object.keys(T); let k = keys[0], c = 0; const C = [["🟠 AWS", "orange"], ["🔵 Azure", "blue"], ["🟢 Google Cloud", "green"]];
    el.innerHTML = `<div class="chips">${keys.map((x, i) => `<button type="button" data-k="${i}">${x}</button>`).join("")}</div><div class="row">${C.map((x, i) => `<button type="button" class="btn sm" data-c="${i}">${x[0]}</button>`).join("")}</div><div data-o></div><div class="say"></div>`;
    const draw = () => { qa("[data-k]", el).forEach((b, i) => b.classList.toggle("on", keys[i] === k)); qa("[data-c]", el).forEach((b, i) => { b.style.background = i === c ? nv(C[i][1]) : ""; b.style.color = i === c ? "var(--n-ink)" : ""; b.setAttribute("aria-pressed", i === c); }); q("[data-o]", el).innerHTML = window.code({ title: C[c][0] })({ raw: [T[k][c]] }); q(".say", el).innerHTML = "👀 " + T[k][3]; };
    el.addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b) return; if (b.dataset.k) k = keys[b.dataset.k]; else if (b.dataset.c) c = +b.dataset.c; else return; draw(); }); draw();
  };

  /* ---------- leak finder ---------- */
  L.leaks = (el) => {
    const N = [["provider \"aws\" {"], ["  region     = \"eu-west-1\""], ["  secret_key = \"wJalr…EXAMPLE\"", "A cloud key in Git. Bots need minutes to find it. Log in with SSO or OIDC instead."], ["}"], [""],
      ["variable \"db_password\" {"], ["  default = \"pie123\"", "A default is code, and code is in Git. No default for secrets!"], ["}"], [""],
      ["resource \"aws_db_instance\" \"orders\" {"], ["  username = \"pie\""], ["  password = var.db_password", "<code>password</code> ends up readable in the state. <code>password_wo</code> doesn't."], ["}"], [""],
      ["resource \"aws_instance\" \"web\" {"], ["  user_data = \"DB_PASS=${var.db_password} ./start.sh\"", "user_data can be read by anyone who may look at the machine. And it's in the state, too."], ["}"], [""],
      ["output \"password\" {"], ["  value = nonsensitive(var.db_password)", "Shows it on every screen and in every pipeline log. <code>nonsensitive()</code> takes off the sticker."], ["}"]];
    const found = new Set(); let miss = 0; const all = N.filter((x) => x[1]).length;
    el.innerHTML = `<div class="mono" style="padding:8px 0;overflow-x:auto">${N.map((x, i) => `<button type="button" data-i="${i}" style="all:unset;display:block;cursor:pointer;box-sizing:border-box;width:100%;min-width:max-content;padding:2px 12px;white-space:pre">${esc(x[0]) || " "}</button>`).join("")}</div><div class="say" aria-live="polite">🦉 “I smell five leaks.”</div>`;
    qa("[data-i]", el).forEach((b) => b.addEventListener("click", () => {
      const x = N[b.dataset.i], s = q(".say", el); if (!x[0]) return;
      if (x[1]) { found.add(b.dataset.i); b.style.background = "#a8324a"; b.style.color = "#fff"; s.className = "say good"; s.innerHTML = `💧 <b>${found.size} of ${all}.</b> ${x[1]}${found.size === all ? `<br>🎉 All found${miss ? `, with ${miss} extra taps` : ", without a single mistake"}!` : ""}`; if (found.size === all && TF.confetti) TF.confetti(); }
      else { miss++; s.className = "say warn"; s.innerHTML = "This line is dry. Look for a secret that gets <b>written down</b> or <b>shown</b>."; }
    }));
  };

  /* ---------- policy gate ---------- */
  L.gate = (el) => {
    const R = [["🔒 No public buckets", (p) => !p.pub], ["🏷️ Owner tag required", (p) => p.owner], ["🌍 Only in Europe", (p) => p.region.startsWith("eu")], ["💰 No giants in dev", (p) => !(p.env === "dev" && p.big)], ["🗄️ Nobody deletes a database", (p) => !p.deldb]];
    const P = [{ t: "🖼️ Bucket for photos", pub: 0, owner: 1, region: "eu-west-1", env: "prod" }, { t: "📢 Open bucket “for today”", pub: 1, owner: 1, region: "eu-west-1", env: "dev" }, { t: "🐘 32-core machine for a test", big: 1, owner: 1, region: "eu-west-1", env: "dev" }, { t: "🗽 Server in New York", owner: 1, region: "us-east-1", env: "prod" }, { t: "👻 Queue without an owner", owner: 0, region: "eu-central-1", env: "prod" }, { t: "🧨 Remove “old” database", owner: 1, deldb: 1, region: "eu-west-1", env: "prod" }];
    const on = [1, 1, 0, 0, 0];
    el.innerHTML = `<div class="cols"><div><h4>📏 Rules</h4>${R.map((r, i) => `<label class="trow" style="cursor:pointer"><span>${r[0]}</span><input type="checkbox" data-i="${i}" ${on[i] ? "checked" : ""}></label>`).join("")}</div><div><h4>📝 Plans at the gate</h4><div data-p></div></div></div><div class="say" aria-live="polite"></div>`;
    const draw = () => {
      let ok = 0;
      q("[data-p]", el).innerHTML = P.map((p) => { const b = R.filter((r, i) => on[i] && !r[1](p)); if (!b.length) ok++; return `<div class="trow" style="background:${b.length ? nv("red") : nv("green")};color:var(--n-ink)"><span><b>${p.t}</b><br><small>${b.length ? b.map((x) => "✋ " + x[0]).join(", ") : "may pass"}</small></span><span style="font-size:1.4rem">${b.length ? "⛔" : "✅"}</span></div>`; }).join("");
      const n = on.filter(Boolean).length, s = q(".say", el); s.className = "say " + (n === 5 ? "good" : n === 0 ? "bad" : "warn");
      s.innerHTML = n === 0 ? "No rules: everything passes. Even the bomb." : n === 5 ? "Only the harmless plan passes. Is that always right? Maybe New York is really needed: that's what <b>overridable</b> rules are for." : `${ok} of 6 pass. Would you sleep well with all of those?`;
    };
    el.addEventListener("change", (e) => { if (e.target.dataset.i) { on[e.target.dataset.i] = e.target.checked; draw(); } }); draw();
  };

  /* ---------- sliders: plan time and money ---------- */
  const slider = (id, label, min, max, val, step = 1) => `<label for="${id}">${label} <b data-o="${id}"></b></label><input type="range" id="${id}" min="${min}" max="${max}" value="${val}" step="${step}">`;
  L.speed = (el) => {
    el.innerHTML = `<div class="cols"><div>${slider("s-r", "🧱 Resources in total:", 50, 5000, 3000, 50)}${slider("s-s", "✂️ Split into states:", 1, 20, 1)}${slider("s-p", "🤖 -parallelism:", 1, 100, 10)}<label class="trow" style="cursor:pointer"><span>📦 Provider cache</span><input type="checkbox" id="s-c"></label></div><div><div class="kv"><div><b data-t></b><span>one plan takes</span></div><div style="--c:${nv("blue")}"><b data-n></b><span>questions to the cloud</span></div></div><div class="meter"><i></i></div><div class="say" aria-live="polite"></div></div></div>`;
    const v = (i) => +q("#" + i, el).value;
    const go = () => {
      const r = v("s-r"), s = v("s-s"), p = v("s-p"), per = Math.ceil(r / s), rate = p * 2.2, lim = 45, eff = rate > lim ? Math.max(14, lim - (rate - lim) * 0.18) : rate, sec = per * 1.6 / eff + (q("#s-c", el).checked ? 3 : 24) + 4;
      ["s-r", "s-s", "s-p"].forEach((k) => (q(`[data-o="${k}"]`, el).textContent = v(k)));
      q("[data-t]", el).textContent = sec > 90 ? (sec / 60).toFixed(1) + " min" : Math.round(sec) + " s"; q("[data-n]", el).textContent = per;
      const m = q(".meter i", el); m.style.width = Math.min(100, (sec / 420) * 100) + "%"; m.style.setProperty("--mc", sec > 150 ? "var(--red)" : sec > 60 ? "var(--yellow)" : "var(--green)");
      const y = q(".say", el); y.className = "say " + (rate > lim * 1.4 ? "bad" : sec > 150 ? "warn" : sec < 60 ? "good" : "");
      y.innerHTML = rate > lim * 1.4 ? "🛑 <b>Rate exceeded!</b> The cloud makes you wait. More robots, longer queue." : sec > 150 ? "😴 People go for a coffee, and come back without having read the plan. Try the scissors." : sec < 60 ? "🚀 Quick enough that everybody really reads it." : "🙂 OK. Can you get below one minute?";
    };
    el.addEventListener("input", go); go();
  };
  L.money = (el) => {
    const c = { n: 3, s: 2, h: 168, nat: 3, db: 1, lb: 1 };
    el.innerHTML = `<div class="cols"><div>${slider("m-e", "🏝️ Environments:", 1, 6, 3)}${slider("m-s", "🖥️ Servers in each:", 1, 10, 3)}${slider("m-h", "🌙 Dev/test awake, hours per week:", 20, 168, 168, 2)}${slider("m-n", "🚪 NAT gateways in each:", 0, 3, 3)}<label class="trow" style="cursor:pointer"><span>🗄️ Spare database everywhere, not only in prod</span><input type="checkbox" id="m-d" checked></label></div><div><div class="kv"><div style="--c:${nv("yellow")}"><b data-t></b><span>dollars a month</span></div><div style="--c:${nv("green")}"><b data-y></b><span>less per year than at the start</span></div></div><div data-b></div><div class="say" aria-live="polite"></div></div></div>`;
    let first = null; const v = (i) => +q("#" + i, el).value;
    const go = () => {
      const e = v("m-e"), s = v("m-s"), h = v("m-h") / 168, n = v("m-n"), spare = q("#m-d", el).checked, awake = 1 + (e - 1) * h;
      const B = [["🖥️ Servers", s * 30 * awake, "blue"], ["🗄️ Databases", 120 + (e - 1) * (spare ? 120 : 15), "purple"], ["🚪 NAT", n * 35 * e, "orange"], ["⚖️ Balancers", 20 * e, "pink"]], sum = B.reduce((a, b) => a + b[1], 0);
      if (first === null) first = sum;
      [["m-e", e], ["m-s", s], ["m-h", v("m-h")], ["m-n", n]].forEach(([k, x]) => (q(`[data-o="${k}"]`, el).textContent = x));
      q("[data-t]", el).textContent = "$" + Math.round(sum); q("[data-y]", el).textContent = "$" + Math.max(0, Math.round((first - sum) * 12)).toLocaleString("en");
      q("[data-b]", el).innerHTML = TF.bars(B.map((b) => ({ label: b[0], v: Math.max(3, (b[1] / Math.max(...B.map((x) => x[1]))) * 100), c: nv(b[2]), text: "$" + Math.round(b[1]) })));
      const y = q(".say", el), saved = first - sum; y.className = "say " + (saved > 350 ? "good" : "warn");
      y.innerHTML = saved > 350 ? "🐷 The piggy bank is smiling! Same shop, much smaller bill." : n === 3 && e > 1 ? "Psst: the NAT gateways. Does <b>dev</b> really need three of them?" : v("m-h") > 100 && e > 1 ? "Who is working in dev at 3 am? Let it sleep." : "Getting better. What else is sitting around unused?";
    };
    el.addEventListener("input", go); el.addEventListener("change", go); go();
  };
})();
