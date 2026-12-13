# The Terraform Sketchbook — topic outline & build notes

Working file for `terraform/`. Lists every chapter, its 3D scene and its interactive bits, and how the site is
put together. Keep "Build status" at the bottom current (it is what survives a context compaction).

**Running story:** Benny the beaver 🦫 (beavers really do *terraform* the land) wants to open the **Pie Lodge**, an online
pie shop, on islands floating in the clouds. He never builds by hand: he draws a **blueprint**, and **Terra** the robot 🤖
compares the blueprint with the real islands and builds only the difference.
- 🦫 **Benny** = you, writes the blueprint (HCL) · 🤖 **Terra** = the Terraform CLI · 📒 her notebook = **state**
- 🐒 **Clicky** the monkey = ClickOps: changes things by hand in the console, so drift happens
- 🦉 **Olive** the owl = reviewer, security, the pipeline · islands: 🟠 AWS, 🔵 Azure, 🟢 Google Cloud

**Facts checked 2026-12-13** (official changelogs, registry API, docs): Terraform **1.17.3** (Dec 2, 2026); providers aws **6.75**,
google **8.12**, azurerm **5.16**, kubernetes 3.6, helm 3.3, random 3.9; OpenTofu **1.13**. Use `~> 6.0`, `~> 5.0` (azurerm), `~> 8.0` (google).
- 1.5 import blocks, check · 1.6 test; BUSL licence (Aug 2023), OpenTofu fork · 1.7 removed, for_each import, mocks · 1.8 provider functions
- 1.9 cross-variable validation · 1.10 ephemeral values, S3 lockfile (exp.) · 1.11 write-only args, S3 `use_lockfile` GA, DynamoDB lock deprecated
- 1.12 OCI backend, import by identity · 1.13 `terraform stacks` CLI · 1.14 **actions**, `terraform query` + list blocks (`.tfquery.hcl`)
- 1.15 `const` variables + locals in module `source`/`version`, `deprecated` on variables/outputs, output types, `convert()`
- 1.16 resource `lifecycle { destroy = false }`, import blocks in modules, `graph -format=mermaid`, `console -scope`, `state show -json`,
  action events before/after_destroy, `on_failure`, terraform_data `store` · 1.17 Terraform Policy GA (`-policies`, `.policy.hcl`), `-minimal-refresh`, vars in required_providers
- CDKTF deprecated + archived 2025-12-10 (fork: CDK Terrain). HCP Terraform plans: Free (500 managed resources, 1 concurrent run), Essentials, Standard, Premium.
- azurerm 5: `static_website`/`queue_properties` blocks removed from storage_account, subnet `service_endpoints` → `service_endpoint` block, `storage_account_id` on containers.

## How the site is built (no build step)
- `index.html` shell → three.js r128 (CDN) → js files in order → `TF.boot()`. css/js loaded with `?v=N`: bump on change.
- `js/kit.js` 3D engine (from database/), `js/world.js` landscape (palette + floating islands changed), `js/core.js` router, drawer, search,
  highlighter (hcl, plan, sh, yaml, json…) and widgets (`TF.*`), `js/minitf.js` a small real HCL parser + evaluator + planner (`MiniTF`),
  `js/labs.js` hands-on labs: `TF.labs.<id> = (el) => …`, placed with `TF.lab("<id>", "title", "sub")`.
- Chapters: `TF.add({id, part, level 1-4, minutes, title, tag, html})` in `js/ch-*.js`. Order = part order, then file order.
  Numbers are by position: write `{{ch:<id>}}`, never "chapter N". In template literals write HCL interpolation as `\${...}`.
- 3D scenes: `Kit.register("<chapter-id>", x => …)` in `js/scenes-1..4.js`; shared builders (`Kit.benny, terra, clicky, olive, island, server,
  bucket, dbm, sheet, notebook, ghost…`) at the top of scenes-1.js.

## Chapters (53 + 4 bonus)

### Part 1 · Welcome
1. `what-is` What is Terraform? — blueprint idea, IaC, superpowers, where used. 3D: blueprint → island
2. `why-iac` Why not just click? — ClickOps vs scripts vs IaC, repeat, review, undo. 3D: hand-built vs copied islands
3. `declarative` Say what, not how — declarative/imperative, desired state, idempotent. 3D: thermostat/trees. Lab: two robots
4. `how-it-works` How it works in one picture — config, state, core, provider, API; write→plan→apply. 3D: the whole machine. Seq.
5. `zoo` The tool zoo — OpenTofu, CloudFormation, Bicep, Pulumi, CDK, Ansible, Packer, Crossplane, Helm; licence; when not to. 3D: toolbox
6. `first-project` Install & your first build — install, versions, editor, local+random providers, no cloud account. 3D: first brick. Stepper.

### Part 2 · Speaking HCL
7. `hcl` Reading HCL — blocks, arguments, labels, comments, files, fmt, JSON form. 3D: nested boxes. Lab: tap the block
8. `providers` Providers — required_providers, constraints, alias, auth, registry tiers. 3D: adapter plugs. Lab: version constraint
9. `resources` Resources — address, args vs attributes, references, CRUD, update vs replace. 3D: block with slots
10. `variables` Variables — types, tfvars, precedence, validation, sensitive, nullable, const. 3D: cookie cutter. Lab: who wins
11. `outputs-locals` Outputs & locals. 3D: mailbox + sticky notes
12. `data-sources` Data sources — look up, don't build. 3D: telescope
13. `types` Types & collections — string…object, list/set/map, optional(), conversion. 3D: containers. Lab: pick the type
14. `expressions` Expressions & functions — conditional, for, splat, templates, templatefile, dynamic. 3D: sorting machine. **Lab: console**
15. `loops` count & for_each — index shift trap, keys. 3D: the numbered row. **Lab: playground preset**
16. `graph` The dependency graph — implicit/explicit, parallelism, cycles, unknowns. 3D: domino graph. Lab: playground preset/graph
17. `lifecycle` Lifecycle rules — create_before_destroy, prevent_destroy, ignore_changes, replace_triggered_by, destroy=false. 3D: bridge swap. Lab: preset

### Part 3 · Plan, apply & state
18. `init` terraform init — plugins, lock file, backend, modules. 3D: unpacking
19. `plan` Reading a plan — symbols, forces replacement, known after apply, saved plans, flags. 3D: ghost buildings. Lab: plan reader
20. `apply` Apply & destroy — partial failure, -target, -replace, auto-approve. 3D: cranes
21. `playground` The Terraform playground — **MiniTF**: code, terminal, state, cloud. 3D: control room
22. `state` State: the notebook — why, what's inside, sensitive, backups. 3D: three things to compare. Lab: three-way match
23. `backends` Remote state & locking — S3/azurerm/gcs/HCP, lock, encryption, bootstrap. 3D: the vault + one key. Lab: lock race
24. `drift` Drift — refresh, refresh-only, accept or fix, ignore. 3D: Clicky paints. Lab: preset
25. `import` Adopting what exists — import blocks, generate config, terraform query. 3D: stray houses get labels. Stepper
26. `state-surgery` State surgery — moved, removed, state mv/rm, split state, lost state, force-unlock. 3D: operating table. Lab: preset

### Part 4 · Modules & big projects
27. `modules` Modules — why, call, inputs/outputs, sources. 3D: lego kit
28. `good-modules` Designing good modules — interface, composition, versions, docs, const source. 3D: module factory
29. `environments` Dev, staging, prod — folders, workspaces, tfvars, Terragrunt. 3D: three islands. Lab: pick a layout
30. `structure` Splitting state & repos — layers, blast radius, remote_state vs data. 3D: blast radius. Lab: blast radius
31. `stacks` Terraform Stacks — components, deployments, groups. 3D: stack copier

### Part 5 · AWS, Azure & Google Cloud
32. `cloud-map` One idea, three clouds — Rosetta table, auth, account layout. 3D: three islands. Lab: Rosetta
33. `aws` AWS with Terraform. 3D: AWS island. 34. `azure` Azure. 35. `gcp` Google Cloud.
36. `beyond` Kubernetes, Helm, GitHub, Cloudflare…, multi-cloud. 3D: plugs everywhere
37. `project` Build the Pie Lodge — full real project, file by file. 3D: the shop assembles

### Part 6 · Keeping it safe
38. `secrets` Secrets — sensitive vs ephemeral vs write-only, Vault. 3D: leak pipe. Lab: leak finder
39. `security` Secure Terraform — least privilege, OIDC, scanning, state, supply chain. 3D: castle
40. `policy` Policy as code — Terraform Policy, Sentinel, OPA. 3D: the gate. Lab: policy gate
41. `testing` Testing — fmt, validate, tflint, conditions, checks, terraform test, mocks. 3D: pyramid

### Part 7 · Pro skills
42. `cicd` Pipelines — PR plan, approve, apply, OIDC, Atlantis. 3D: conveyor. Seq
43. `hcp` HCP Terraform & friends — workspaces, runs, var sets, registry, agents, alternatives. 3D: control tower
44. `provisioners` Scripts, provisioners & actions — cloud-init, Packer, terraform_data, action blocks. 3D: handyman
45. `safe-change` Changing without breaking — force-new, blue/green, expand/contract, renames, databases. 3D: traffic switch
46. `inside` Inside Terraform — core, graph walk, plugin protocol, unknowns, write a provider. 3D: clockwork
47. `scale` Big & fast — parallelism, refresh, rate limits, splitting, big teams. 3D: robot swarm. Lab: plan time
48. `cost` Cost — estimates, tags, TTL, sizes. 3D: piggy bank. Lab: cost sliders
49. `doctor` The error doctor — common errors, TF_LOG, recovery. 3D: hospital. Lab: diagnose
50. `decisions` Design decisions — the big trade-offs. 3D: crossroads. Lab: advisor
51. `golden-rules` Best practices — checklist, style, naming. 3D: trophies
52. `stories` Cautionary tales — typical disasters and the rule each teaches. 3D: rescue
53. `history` Versions, upgrades & certification — timeline 2014→1.17, upgrading, exam. 3D: timeline road

### Bonus
`cheatsheet` · `recipes` (copy-paste patterns) · `glossary` · `big-quiz`

## Build status
- [x] shell/core/css · [x] minitf · [x] chapters · [x] labs · [x] scenes · [x] home link · [x] tested
