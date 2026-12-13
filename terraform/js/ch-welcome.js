/* Part 1 · Welcome — what-is, why-iac, declarative, how-it-works, zoo, first-project */
(function () {
  const { stage, eli5, flips, table, quiz, recap, term, comic, flow, sketch, steps, seq, tabs, dodont, lab, stepper, deeper } = TF;

  TF.add({
    id: "what-is", part: "welcome", level: 1, minutes: 8,
    title: "What is Terraform?",
    tag: "You write down what you want. A robot builds it, changes it, and can take it away again.",
    html: () => `
    <div class="split">
      <div>
        <p>Every app lives <b>somewhere</b>: on computers, behind networks, next to databases. All of that together is called <b>infrastructure</b>. It's the stage the show runs on.</p>
        <p><b>Terraform</b> is a tool that builds that stage from a <span class="hl">text file</span>. You write “I want one server, one database and one network”. Terraform reads it, checks what already exists, and builds <b>only what is missing</b>.</p>
        <p>The name says it: <i>terra</i> is earth, <i>to form</i> is to shape. Beavers have been terraforming rivers for millions of years, which is why one of them is our hero.</p>
      </div>
      ${stage("what-is", "From paper to island", "press a button")}
    </div>
    ${eli5(`<p>Imagine a magic colouring book. You draw a <b>house</b>, a <b>tree</b> and a <b>fence</b>, and a friendly robot makes them real in your garden. Tomorrow you rub out the fence and draw a <b>pond</b>. The robot takes the fence away and digs a pond, and leaves the house and the tree <b>exactly as they are</b>. Terraform is that robot. The garden is the cloud.</p>`, "🦫")}
    <div class="block"><h3 class="block-title">👀 What does it look like?</h3>
      <p>This is real, complete Terraform. Even if you have never written code, you can probably guess what it does:</p>
      ${code({ title: "main.tf" })`
        provider "aws" {
          region = "eu-west-1"        # build it in Ireland
        }

        resource "aws_s3_bucket" "pie_photos" {
          bucket = "pie-lodge-photos" # a place to keep pictures
        }

        resource "aws_instance" "shop" {
          ami           = "ami-0abc1234"  # which system to install
          instance_type = "t3.micro"      # a small, cheap computer
        }
      `}
      <p>One bucket for photos, one small computer, both in Ireland. Run <code>terraform apply</code>, say <b>yes</b>, and about a minute later they exist.</p>
    </div>
    <div class="block"><h3 class="block-title">🎬 Benny's big idea</h3>
      ${comic([
        { e: "🦫💭🥧", say: "An online pie shop!", t: "Benny wants to open the <b>Pie Lodge</b>. He needs servers, a database, a network…" },
        { e: "🦫🖱️😵", say: "Click… click… click…", t: "He clicks it together in the cloud website. It takes <b>two days</b> and 214 clicks." },
        { e: "🦫📅❓", say: "Now a second one?", t: "He needs a <b>copy</b> for testing. Which 214 clicks were they, again?" },
        { e: "🦫📝🤖", say: "I'll read that.", t: "So he writes it <b>down</b> once. Terra the robot reads the file and builds it." },
        { e: "🏝️🏝️🏝️", say: "Ta-da!", t: "A test copy? Same file, two minutes. A copy in Japan? <b>One word</b> changed." },
        { e: "🧹😌", say: "All gone.", t: "Testing done? <code>terraform destroy</code>. Everything is cleaned up, and so is the <b>bill</b>." },
      ])}
    </div>
    <div class="block"><h3 class="block-title">🦸 Six superpowers</h3>
      ${flips([
        { e: "🪞", t: "Repeat", c: "var(--n-yellow)", back: "<p>The same file gives the same result, on Monday and in two years, in Ireland and in Tokyo. Dev, staging and production can be true copies ({{ch:environments}}).</p>" },
        { e: "🔮", t: "Preview", c: "var(--n-blue)", back: "<p><code>terraform plan</code> shows <b>exactly</b> what will be added, changed or deleted, before anything happens ({{ch:plan}}).</p>" },
        { e: "🕰️", t: "Remember", c: "var(--n-pink)", back: "<p>The files live in Git. You can see <b>who</b> changed <b>what</b>, <b>when</b> and <b>why</b>, and go back.</p>" },
        { e: "🧩", t: "Connect", c: "var(--n-green)", back: "<p>One language for AWS, Azure, Google Cloud, Kubernetes, GitHub, Cloudflare and <b>thousands</b> more ({{ch:providers}}).</p>" },
        { e: "🤝", t: "Review", c: "var(--n-purple)", back: "<p>A change to the infrastructure becomes a pull request that a friend can read <b>before</b> it's real ({{ch:cicd}}).</p>" },
        { e: "♻️", t: "Reuse", c: "var(--n-orange)", back: "<p>Pack a good design into a <b>module</b> and the whole company can build with it ({{ch:modules}}).</p>" },
      ])}
    </div>
    <div class="block"><h3 class="block-title">🏗️ What can you build with it?</h3>
      ${table(["You want…", "Terraform builds…", "For example"], [
        ["🌍 A website", "storage, a worldwide delivery network, a name, a certificate", "S3 + CloudFront, or Azure Storage + Front Door"],
        ["🛒 A whole shop", "network, load balancer, servers, database, backups", "the Pie Lodge in {{ch:project}}"],
        ["☸️ A Kubernetes cluster", "the cluster, its machines, its permissions", "EKS, AKS, GKE"],
        ["👩‍💻 A team's workspace", "GitHub repositories, rules, members", "the GitHub provider"],
        ["🚨 An alarm system", "dashboards, monitors, on-call rotas", "Datadog, Grafana, PagerDuty"],
        ["🔐 Accounts & rights", "users, roles, policies, single sign-on", "IAM, Entra ID, Okta"],
      ])}
      <p class="muted">If it has an API (a door for programs), there is very likely a Terraform provider for it.</p>
    </div>
    <div class="block"><h3 class="block-title">🧩 Words you'll meet on every page</h3>
      ${term([
        ["Infrastructure", "Computers, networks, databases, permissions: everything your app stands on.", "var(--n-yellow)"],
        ["Infrastructure as Code (IaC)", "Describing all that in files, instead of clicking.", "var(--n-orange)"],
        ["HCL", "The easy-to-read language of the files ({{ch:hcl}}).", "var(--n-pink)"],
        ["Configuration", "All your <code>.tf</code> files in one folder: the blueprint.", "var(--n-purple)"],
        ["Resource", "One thing to build: a server, a bucket, a DNS name.", "var(--n-green)"],
        ["Provider", "The plug that lets Terraform talk to one cloud or service.", "var(--n-blue)"],
        ["State", "Terraform's notebook of what it has built ({{ch:state}}).", "var(--n-teal)"],
        ["Plan / Apply", "First show the changes, then do them.", "var(--n-red)"],
      ])}
    </div>
    ${quiz([
      { q: "What does Terraform read to know what to build?", opts: ["Text files that describe what you want", "A recording of your mouse clicks", "A photo of your data centre"], ok: 0, why: "The files are the blueprint. They can be stored, compared, shared and reviewed like any text." },
      { q: "You already have a server from yesterday. You add a bucket to the file and run apply. What happens?", opts: ["The server is rebuilt and the bucket is made", "Only the bucket is made", "Nothing, you must delete the server first"], ok: 1, why: "Terraform only makes the <b>difference</b> between the file and reality." },
    ])}
    ${recap(["Terraform builds and changes infrastructure from text files you write.", "It shows a plan first, then makes only the changes that are needed.", "Because it's text, you can repeat it, review it, undo it and share it."])}`,
  });

  TF.add({
    id: "why-iac", part: "welcome", level: 1, minutes: 8,
    title: "Why not just click?",
    tag: "Clicking is lovely for looking around. It's a terrible way to build something twice.",
    html: () => `
    <div class="split">
      <div>
        <p>Every cloud has a website with buttons: the <b>console</b>. It's a great place to learn and to look. Building there by hand is called <b>ClickOps</b>, and it works, until you need the same thing a second time.</p>
        <p>The trouble isn't the clicking. It's that <span class="hl">nobody can read a click afterwards</span>. Why is that port open? Who chose this size? Is the test system really the same as the real one? The website can't tell you.</p>
      </div>
      ${stage("why-iac", "Three builders, three shops", "press a button")}
    </div>
    ${eli5(`<p>Your grandma makes the best pancakes, from memory, “a bit of this, a bit of that”. Wonderful! But when she's on holiday, nobody can make them. If she writes the <b>recipe</b> down, anybody can, they taste the same every time, and when somebody finds a better amount of sugar you change <b>one line</b>.</p>`, "🥞")}
    <div class="block"><h3 class="block-title">🪜 Three ways to build, from shaky to solid</h3>
      ${table(["", "🖱️ Clicking", "📜 A script", "🏗️ Terraform"], [
        ["You give it", "your patience", "a list of <b>commands</b>", "a description of the <b>result</b>"],
        ["Run it twice?", { c: "no", t: "two of everything, maybe" }, { c: "mid", t: "often “error: already exists”" }, { c: "yes", t: "“No changes.” 😌" }],
        ["See it before?", { c: "no", t: "no" }, { c: "no", t: "not really" }, { c: "yes", t: "yes, <code>plan</code>" }],
        ["Change one thing", "find the right page", "write another script", "edit one line"],
        ["Delete it all", "hunt for leftovers", "write the opposite script", "<code>terraform destroy</code>"],
        ["Who changed it?", "look in the audit logs", "Git, for the script", "Git, for everything"],
        ["Good for", "learning, looking, emergencies", "small one-off jobs", "anything you want to keep"],
      ])}
    </div>
    <div class="block"><h3 class="block-title">❄️ The snowflake problem</h3>
      ${comic([
        { e: "🖥️✨", say: "Perfect!", t: "Day 1: the server is set up by hand. It's lovely." },
        { e: "🐒🔧", say: "Just a quick fix…", t: "Day 40: somebody changes a setting at 2 am. It helps. Nobody writes it down." },
        { e: "🖥️❄️", say: "Don't touch it.", t: "Day 400: it's a <b>snowflake</b>: one of a kind, and everybody is afraid of it." },
        { e: "💥😱", say: "Now what?", t: "Day 401: it breaks. How was it built? <b>Nobody knows.</b>" },
      ])}
      <p>With code, a broken server isn't a tragedy. You throw it away and build the same one again. People call it treating servers like <b>cattle, not pets</b>, or more kindly: like paper cups, not like grandma's porcelain.</p>
    </div>
    <div class="block"><h3 class="block-title">🎁 What you really get</h3>
      <div class="grid g3">
        <div class="note"><h4>📖 It explains itself</h4><p>The files <b>are</b> the documentation, and they can't go out of date, because the system is built from them.</p></div>
        <div class="note pink"><h4>⏱️ Disaster? Rebuild.</h4><p>A whole region is down? Change the region, apply, and restore the data. Hours instead of weeks.</p></div>
        <div class="note blue"><h4>💸 Cheaper evenings</h4><p>Destroy the test system at 18:00, build it again at 8:00. You stop paying for sleeping machines.</p></div>
        <div class="note green"><h4>🧪 Safe experiments</h4><p>Build a true copy, try the scary change there, and throw the copy away.</p></div>
        <div class="note purple"><h4>🕵️ Audits get easy</h4><p>“Show me every open port.” Search the files. “Who approved it?” Look at the pull request.</p></div>
        <div class="note orange"><h4>🧑‍🎓 New people start fast</h4><p>They read the code on day one, and can safely propose a change on day two.</p></div>
      </div>
    </div>
    <div class="block"><h3 class="block-title">🖱️ When clicking is fine</h3>
      <p>Be fair to the monkey! Use the console to <b>explore</b> a service you don't know, to <b>read</b> graphs and logs, and in an <b>emergency</b>. Then bring the result back into the code. How to do that is in {{ch:drift}} and {{ch:import}}.</p>
      ${dodont(["Click around in a <b>playground account</b> to learn", "Write it as code as soon as you want to <b>keep</b> it", "After an emergency fix by hand, update the code the same day"], ["Build production by hand “just this once”", "Mix: half the network in code, half clicked, and nobody knows which", "Keep a document with screenshots of 60 clicks"])}
    </div>
    ${quiz([
      { q: "Why is “run the script again” risky with a normal shell script?", opts: ["Scripts are too slow", "It repeats the commands, even if the thing already exists", "Scripts can't talk to the cloud"], ok: 1, why: "A script says <b>do this</b>. It doesn't first check whether it's already done, unless you write all those checks yourself." },
      { q: "What is a snowflake server?", opts: ["A server in a very cold country", "A server nobody can rebuild, because it was changed by hand", "A server for winter sales"], ok: 1, why: "Unique and fragile. Infrastructure as code melts snowflakes." },
    ])}
    ${recap(["ClickOps is good for looking and learning, bad for building twice.", "Scripts say <i>how</i>; Terraform describes the <i>result</i>.", "Code gives you copies, history, reviews, fast rebuilds and cheap clean-ups."])}`,
  });

  TF.add({
    id: "declarative", part: "welcome", level: 1, minutes: 8,
    title: "Say what, not how",
    tag: "The one idea that makes Terraform different: describe the goal and let it find the way.",
    html: () => `
    <div class="split">
      <div>
        <p>There are two ways to ask for something. <b>Imperative</b>: “walk 100 metres, turn left, open the door”. <b>Declarative</b>: “take me to the bakery”. The first is a list of steps. The second is a <span class="hl">goal</span>.</p>
        <p>Terraform is declarative. You never write “create a server”. You write “<b>there is</b> a server”. If it's already there, nothing happens. If it isn't, Terraform makes it so.</p>
        <p>What you wrote is the <b>desired state</b>. What is really there is the <b>actual state</b>. Terraform's whole job is to make the second look like the first.</p>
      </div>
      ${stage("declarative", "The tree planter", "press a button")}
    </div>
    ${eli5(`<p>You tell the heating: “<b>21 degrees, please</b>.” You don't say “burn gas for 12 minutes”. If it's cold, it heats. If it's already 21, it does nothing. If somebody opens the window, it notices and heats again. A thermostat is declarative!</p>`, "🌡️")}
    <div class="block"><h3 class="block-title">🧪 Two robots, one garden</h3>
      ${lab("two-robots", "Press “Run” more than once", "Left: a script that says HOW. Right: a declaration that says WHAT.")}
    </div>
    <div class="block"><h3 class="block-title">🔁 Idempotent: a funny word for a lovely thing</h3>
      <p>Something is <b>idempotent</b> when doing it twice gives the same result as doing it once. A lift button is idempotent: press it ten times, the lift still comes once. “Add one more sugar” is not, as your tea will confirm.</p>
      ${table(["", "Once", "Three times", "Idempotent?"], [
        ["🛗 Press the lift button", "the lift comes", "the lift comes", { c: "yes", t: "yes" }],
        ["🍵 Add a spoon of sugar", "sweet", "awful", { c: "no", t: "no" }],
        ["📜 <code>create-server.sh</code>", "1 server", "3 servers, or an error", { c: "no", t: "no" }],
        ["🏗️ <code>terraform apply</code>", "1 server", "1 server", { c: "yes", t: "yes" }],
      ])}
    </div>
    <div class="block"><h3 class="block-title">🧮 The only sum Terraform does</h3>
      ${flow([{ e: "📝", t: "Desired", s: "what the file says", c: "var(--n-purple)" }, { e: "➖", t: "minus", s: "compare", c: "var(--n-yellow)" }, { e: "🏝️", t: "Actual", s: "what exists", c: "var(--n-green)" }, { e: "📋", t: "The plan", s: "add, change, remove", c: "var(--n-orange)", a: "equals" }], "Desired minus actual = the plan. When the answer is “nothing”, you're done.")}
      <div class="vs">
        ${code({ title: "imperative: a script", lang: "sh" })`
          $ aws ec2 run-instances --count 3
          # tomorrow you want 5. So… 2 more?
          # did somebody delete one? check first…
          $ aws ec2 run-instances --count 2
        `}
        <div class="mid">vs</div>
        ${code({ title: "declarative: Terraform" })`
          resource "aws_instance" "web" {
            count = 5   # was 3. That's the whole change.
            # …
          }
        `}
      </div>
    </div>
    <div class="block"><h3 class="block-title">🤯 Three surprising consequences</h3>
      <div class="grid g3">
        <div class="card c-top" style="border-top-color:var(--pink)"><span class="e">🗑️</span><h4>Deleting a line deletes the thing</h4><p>Remove the server from the file and Terraform thinks: “not wanted any more”. The next apply <b>destroys</b> it. That's correct, and worth remembering!</p></div>
        <div class="card c-top" style="border-top-color:var(--teal)"><span class="e">🔀</span><h4>The order of the lines doesn't matter</h4><p>The database may stand above the network in the file. Terraform works out the right order itself ({{ch:graph}}).</p></div>
        <div class="card c-top" style="border-top-color:var(--orange)"><span class="e">🧲</span><h4>It pulls things back</h4><p>Somebody changed a setting by hand? The next plan wants to change it <b>back</b> to what the file says ({{ch:drift}}).</p></div>
      </div>
    </div>
    ${quiz([
      { q: "The file says <code>count = 5</code>, and 3 servers exist. What does Terraform do?", opts: ["Creates 5 new ones, so you have 8", "Creates 2", "Deletes 3 and creates 5"], ok: 1, why: "Desired 5, actual 3, difference 2." },
      { q: "You run <code>terraform apply</code> again right away. What do you expect?", opts: ["“No changes”", "An error: already exists", "Everything is rebuilt"], ok: 0, why: "That's idempotence. A second run with nothing to do is a good sign, and a handy check." },
      { q: "Which sentence is declarative?", opts: ["Pour milk, add flour, stir for 3 minutes", "I'd like one pancake with jam"], ok: 1, why: "It names the result, not the steps." },
    ])}
    ${recap(["Imperative = steps. Declarative = the result.", "Terraform compares desired with actual and does only the difference.", "Running it again is safe. Removing something from the file means removing it for real."])}`,
  });

  TF.add({
    id: "how-it-works", part: "welcome", level: 1, minutes: 10,
    title: "How it works, in one picture",
    tag: "A blueprint, a notebook, a robot with plugs, and a cloud. That's the whole machine.",
    html: () => `
    ${stage("how-it-works", "The whole machine", "press write, plan, apply")}
    <p>Five parts work together. Learn these five and everything else in this book has a place to hang.</p>
    ${term([
      ["📝 Configuration", "Your <code>.tf</code> files. What you <b>want</b>.", "var(--n-purple)"],
      ["📒 State", "Terraform's notebook. What it <b>remembers</b> building, with the real ids.", "var(--n-yellow)"],
      ["🤖 Core", "The <code>terraform</code> program. Reads, compares, plans, decides the order.", "var(--n-pink)"],
      ["🔌 Providers", "Plugins, one per cloud or service. They know how to talk to it.", "var(--n-blue)"],
      ["☁️ The real world", "The cloud's API, and the servers and databases behind it.", "var(--n-green)"],
    ])}
    ${sketch(860, 330, `
      <rect x="20" y="40" width="170" height="92" rx="14" style="fill:var(--n-purple)" class="ink"/><text x="105" y="78" text-anchor="middle" class="on-n">📝 configuration</text><text x="105" y="106" text-anchor="middle" class="small on-n">what you want</text>
      <rect x="20" y="200" width="170" height="92" rx="14" style="fill:var(--n-yellow)" class="ink"/><text x="105" y="238" text-anchor="middle" class="on-n">📒 state</text><text x="105" y="266" text-anchor="middle" class="small on-n">what it remembers</text>
      <rect x="290" y="100" width="180" height="130" rx="20" style="fill:var(--n-pink)" class="ink"/><text x="380" y="152" text-anchor="middle" class="big on-n">🤖 core</text><text x="380" y="184" text-anchor="middle" class="small on-n">compare · plan · order</text>
      ${[["aws", 30], ["azurerm", 135], ["google", 240]].map(([n, y], i) => `<rect x="565" y="${y}" width="120" height="58" rx="12" style="fill:var(--n-${["orange", "blue", "green"][i]})" class="ink"/><text x="625" y="${y + 36}" text-anchor="middle" class="on-n">🔌 ${n}</text><path d="M472 165 C 520 165, 520 ${y + 29}, 560 ${y + 29}" class="thin" marker-end="url(#arr)" marker-start="url(#arr)"/><path d="M687 ${y + 29} L 742 ${y + 29}" class="thin" marker-end="url(#arr)" marker-start="url(#arr)"/><text x="790" y="${y + 38}" text-anchor="middle" style="font-size:30px">${["🟠", "🔵", "🟢"][i]}☁️</text>`).join("")}
      <path d="M192 90 C 240 95, 250 130, 285 145" class="thin" marker-end="url(#arr)"/><path d="M192 246 C 240 240, 250 205, 285 190" class="thin" marker-end="url(#arr)" marker-start="url(#arr)"/>
    `, "Core never talks to a cloud itself. It always asks a provider, and writes the answer into the state.")}
    <div class="block"><h3 class="block-title">🔁 The daily loop: write, plan, apply</h3>
      ${flow([{ e: "✏️", t: "Write", s: "edit .tf files", c: "var(--n-purple)" }, { e: "🔌", t: "init", s: "get the plugins (first time)", c: "var(--n-blue)" }, { e: "🔮", t: "plan", s: "“here is what I'd do”", c: "var(--n-yellow)" }, { e: "🦉", t: "Read it!", s: "you, or a friend", c: "var(--n-teal)" }, { e: "🏗️", t: "apply", s: "do it", c: "var(--n-green)" }], "Ninety-five percent of your life with Terraform is this loop.")}
      ${code({ title: "terminal", lang: "sh" })`
        $ terraform init      # once per folder, or when plugins change
        $ terraform plan      # look, don't touch
        $ terraform apply     # shows the plan again, asks "yes?", then builds
        $ terraform destroy   # take everything in this folder away
      `}
    </div>
    <div class="block"><h3 class="block-title">🎞️ One apply, step by step</h3>
      ${seq({ title: "Benny adds a bucket", actors: [{ e: "🦫", n: "You", c: "var(--n-orange)" }, { e: "🤖", n: "Core", c: "var(--n-pink)" }, { e: "📒", n: "State", c: "var(--n-yellow)" }, { e: "🔌", n: "AWS provider", c: "var(--n-blue)" }, { e: "☁️", n: "AWS", c: "var(--n-green)" }], steps: [
        { f: 0, t: 1, l: "terraform apply", n: "Benny has added a bucket to <code>main.tf</code> and starts the apply." },
        { at: 1, l: "read .tf files", n: "Core reads every <code>.tf</code> file in the folder, and builds a list of wanted things and a graph of who needs whom." },
        { f: 1, t: 2, l: "what do we have?", n: "Core opens the state: “I remember one server, id <code>i-0f3a</code>”." },
        { f: 1, t: 3, l: "still true?", n: "<b>Refresh.</b> For everything in the notebook, the provider looks at the real thing." },
        { f: 3, t: 4, l: "describe i-0f3a", n: "The provider translates that into a normal AWS API call, with your AWS login." },
        { f: 4, t: 3, l: "t3.micro, running", n: "The real server is still there and unchanged." },
        { at: 1, l: "compare → plan", n: "Wanted: server + bucket. There: server. Difference: <b>+1 bucket</b>." },
        { f: 1, t: 0, l: "1 to add. OK?", n: "The plan is shown. Nothing has happened yet. This is your moment to think.", c: "var(--orange)" },
        { f: 0, t: 1, l: "yes", n: "Only the word <code>yes</code> counts." },
        { f: 1, t: 3, l: "create bucket", n: "Core walks through the graph and asks the provider to create the bucket." },
        { f: 3, t: 4, l: "CreateBucket", n: "Again a normal API call." },
        { f: 4, t: 3, l: "done ✅", n: "The bucket exists.", c: "var(--green)" },
        { f: 1, t: 2, l: "write it down", n: "The new bucket and its id go into the state, so that the next run knows about it.", c: "var(--green)" },
      ] })}
    </div>
    <div class="block"><h3 class="block-title">🧠 Things people get wrong at first</h3>
      ${flips([
        { e: "🏃", t: "“Terraform is running my servers”", s: "nope", c: "var(--n-pink)", back: "<p>Terraform isn't a service. It starts, does its work and <b>ends</b>. If you uninstall it, your servers don't notice.</p>" },
        { e: "🌈", t: "“One file works on every cloud”", s: "nope", c: "var(--n-yellow)", back: "<p>One <b>language</b> and one <b>workflow</b> for every cloud. But an <code>aws_instance</code> is not an <code>azurerm_linux_virtual_machine</code>. See {{ch:cloud-map}}.</p>" },
        { e: "📦", t: "“It installs my app”", s: "not really its job", c: "var(--n-blue)", back: "<p>It builds the <b>stage</b>. Putting the app on it is better done with containers, images or a deploy tool. See {{ch:provisioners}}.</p>" },
      ])}
    </div>
    ${quiz([
      { q: "Who makes the actual API call to the cloud?", opts: ["Core", "The provider", "The state file"], ok: 1, why: "Core decides <b>what</b> and <b>when</b>. The provider knows <b>how</b> to say it to that cloud." },
      { q: "Where does Terraform remember that your server has the id <code>i-0f3a</code>?", opts: ["In main.tf", "In the state", "In Git"], ok: 1, why: "The state maps names in your code to ids in the real world." },
      { q: "You run <code>terraform plan</code> ten times. What changed in the cloud?", opts: ["Nothing", "Ten new things"], ok: 0, why: "Plan only looks. Apply builds." },
    ])}
    ${recap(["Configuration (want) + state (remember) + core (compare) + providers (talk) + the cloud (real).", "Write → plan → read → apply.", "Terraform starts, does its job and stops. Your infrastructure keeps running without it."])}`,
  });

  TF.add({
    id: "zoo", part: "welcome", level: 2, minutes: 9,
    title: "The tool zoo",
    tag: "OpenTofu, CloudFormation, Bicep, Pulumi, Ansible, Helm… who does what, and who gets along?",
    html: () => `
    <div class="split">
      <div>
        <p>Terraform isn't alone. Some tools do the <b>same</b> job, some do the job <b>before</b> or <b>after</b>. It helps to sort them by one question: <span class="hl">what are they good at building?</span></p>
        <p>Think of a house. One crew builds the <b>walls and pipes</b>. Another bakes ready-made <b>rooms</b>. Another moves in the <b>furniture</b>. They're friends, not rivals.</p>
      </div>
      ${stage("zoo", "The builders' yard", "tap a helper")}
    </div>
    <div class="block"><h3 class="block-title">🧰 Who does which job?</h3>
      ${flow([{ e: "📦", t: "Packer", s: "bakes the machine image", c: "var(--n-orange)" }, { e: "🏗️", t: "Terraform / OpenTofu", s: "builds networks, servers, databases", c: "var(--n-purple)" }, { e: "🪑", t: "Ansible", s: "sets up what is inside a machine", c: "var(--n-red)" }, { e: "⛵", t: "Helm / Argo CD", s: "puts apps on Kubernetes", c: "var(--n-blue)" }], "A very common line-up. You rarely need all four.")}
      ${table(["Tool", "What it is", "Choose it when…", "Think twice when…"], [
        ["🟣 <b>Terraform</b>", "HCL, every cloud, huge registry, made by HashiCorp (part of IBM since 2025)", "you use more than one service or cloud, and want the biggest community", "you want an open-source licence (see below)"],
        ["🟡 <b>OpenTofu</b>", "an open-source fork of Terraform at the Linux Foundation", "you want the MPL licence, state encryption built in", "you need HCP Terraform features such as Stacks"],
        ["🟠 <b>CloudFormation / CDK</b>", "Amazon's own. Templates, or real code that makes templates", "you are 100% AWS and want AWS to keep the state for you", "anything isn't AWS"],
        ["🔵 <b>Bicep</b>", "Microsoft's own language for Azure", "you are 100% Azure and want new features on day one", "anything isn't Azure"],
        ["🟪 <b>Pulumi</b>", "infrastructure in TypeScript, Python, Go, C#…", "your team wants loops, classes and tests in a language it knows", "people who don't program must read it too"],
        ["🔴 <b>Ansible</b>", "runs tasks on machines over SSH", "configuring inside servers, patching, network gear", "creating and removing lots of cloud resources: it keeps no state"],
        ["☸️ <b>Crossplane</b>", "cloud resources as Kubernetes objects, always reconciling", "your platform team already lives in Kubernetes", "you have no cluster yet"],
      ])}
    </div>
    <div class="block"><h3 class="block-title">🍴 Terraform and OpenTofu: the fork in the road</h3>
      <div class="timeline">
        <div><b>2014</b><br>HashiCorp publishes Terraform as open source (MPL licence).</div>
        <div><b>August 2023</b><br>New versions, from 1.6 on, move to the <b>Business Source License</b>. You may still use it for free, including at work. You may <b>not</b> use it to build a product that competes with HashiCorp.</div>
        <div><b>September 2023</b><br>Others copy the last open version and start <b>OpenTofu</b>, under the Linux Foundation.</div>
        <div><b>February 2025</b><br>IBM completes its purchase of HashiCorp.</div>
        <div><b>Today</b><br>Two siblings. Same language, same providers, mostly the same commands (<code>tofu plan</code> instead of <code>terraform plan</code>), and each grows a few tricks of its own.</div>
      </div>
      ${table(["Only or first in…", "Examples"], [
        ["🟣 Terraform", "Stacks, <code>action</code> blocks, <code>terraform query</code> and list blocks, Terraform Policy, deep HCP Terraform integration"],
        ["🟡 OpenTofu", "client-side <b>state encryption</b>, <code>enabled</code> in <code>lifecycle</code>, provider <code>for_each</code>, dynamic <code>prevent_destroy</code>, <code>-exclude</code>"],
        ["🤝 Both", "everything in the beginner and middle chapters of this book: HCL, modules, state, <code>moved</code>, <code>import</code>, tests, ephemeral values"],
      ])}
      <p>Nearly everything you learn here works in both. Pick <b>one</b> per project and stay with it: going back and forth on the same state file gets harder with each version.</p>
    </div>
    <div class="block"><h3 class="block-title">⚰️ What about CDK for Terraform (CDKTF)?</h3>
      <p>It let you write Terraform in TypeScript or Python. HashiCorp <b>ended it on 10 December 2025</b> and archived the project. Don't start anything new with it. Existing projects can turn themselves into normal HCL with <code>cdktf synth --hcl</code>, and a community fork called CDK Terrain exists.</p>
    </div>
    <div class="block"><h3 class="block-title">🙅 When Terraform is the wrong tool</h3>
      <div class="grid g2">
        <div class="note red"><h4>Not great for…</h4><ul><li>Deploying your app twenty times a day (use a deploy tool)</li><li>Setting up software <b>inside</b> a running server (use images, cloud-init or Ansible)</li><li>Data: rows in a database, files in a bucket</li><li>Things that must be fixed within seconds: Terraform only acts when it's run</li><li>A one-off test you'll delete in ten minutes. Just click!</li></ul></div>
        <div class="note green"><h4>Wonderful for…</h4><ul><li>Networks, servers, databases, clusters, DNS</li><li>Permissions and accounts</li><li>The same system several times</li><li>Glue between services: DNS here, cluster there, alarm somewhere else</li><li>Everything that should still make sense in three years</li></ul></div>
      </div>
    </div>
    ${quiz([
      { q: "You need to install nginx and change a file on 40 running servers. Best fit?", opts: ["Terraform", "Ansible", "CloudFormation"], ok: 1, why: "That's work <b>inside</b> machines. (Better still: bake it into an image, so you never need to.)" },
      { q: "May your company use Terraform 1.17 for free to build its own online shop?", opts: ["Yes", "No, only OpenTofu is free"], ok: 0, why: "The licence only forbids offering something that <b>competes</b> with HashiCorp's products. Not legal advice; large companies let their lawyers read it." },
    ])}
    ${recap(["Terraform builds the stage; Packer bakes images, Ansible configures machines, Helm ships apps.", "OpenTofu is the open-source sibling: same language, a few different extras.", "CDKTF has ended. One-cloud shops can also be happy with Bicep or CloudFormation."])}
    ${deeper([["The K8s Sketchbook", "../helm-k8/index.html"], ["DevOps Doodle Book", "../Devops/index.html"], ["Cloud Sketchbook (AWS)", "../AWS/index.html"]])}`,
  });

  TF.add({
    id: "first-project", part: "welcome", level: 1, minutes: 12,
    title: "Install it and build something",
    tag: "Ten minutes, no cloud account, no credit card. Your first resource is a text file.",
    html: () => `
    <div class="split">
      <div>
        <p>You don't need a cloud to start. Terraform can also “build” tiny things on <b>your own computer</b>, like a file. Everything feels the same: blueprint, plan, apply, state. Only the bill is missing.</p>
        <p>Do these steps for real, if you can. <span class="hl">Ten minutes of typing teaches more than an hour of reading.</span></p>
      </div>
      ${stage("first-project", "The first brick", "press the buttons in order")}
    </div>
    <div class="block"><h3 class="block-title">1️⃣ Install</h3>
      ${tabs([
        { label: "🍎 macOS", html: code({ title: "terminal", lang: "sh" })`
          $ brew tap hashicorp/tap
          $ brew install hashicorp/tap/terraform
          $ terraform version
        ` },
        { label: "🪟 Windows", html: code({ title: "PowerShell", lang: "sh" })`
          > winget install Hashicorp.Terraform
          > terraform version
        ` },
        { label: "🐧 Linux", html: code({ title: "Ubuntu / Debian", lang: "sh" })`
          $ wget -O- https://apt.releases.hashicorp.com/gpg | sudo gpg --dearmor -o /usr/share/keyrings/hashicorp-archive-keyring.gpg
          $ echo "deb [arch=$(dpkg --print-architecture) signed-by=/usr/share/keyrings/hashicorp-archive-keyring.gpg] https://apt.releases.hashicorp.com $(lsb_release -cs) main" | sudo tee /etc/apt/sources.list.d/hashicorp.list
          $ sudo apt update && sudo apt install terraform
        ` },
        { label: "🔀 Several versions", html: `<p>Different projects often need different versions. A <b>version manager</b> switches for you: <code>tfenv</code>, <code>tenv</code> (also knows OpenTofu) or <code>mise</code>.</p>` + code({ title: "terminal", lang: "sh" })`
          $ brew install tenv
          $ tenv tf install 1.17.3
          $ tenv tf use 1.17.3
        ` },
        { label: "🟡 OpenTofu", html: code({ title: "terminal", lang: "sh" })`
          $ brew install opentofu
          $ tofu version          # then use "tofu" wherever this book says "terraform"
        ` },
      ])}
      <p>Also get the <b>HashiCorp Terraform</b> extension for your editor (VS Code and others). It colours the code, completes names and marks mistakes while you type.</p>
    </div>
    <div class="block"><h3 class="block-title">2️⃣ Write</h3>
      <p>Make an empty folder called <code>hello-pie</code>, and in it a file called <code>main.tf</code>:</p>
      ${code({ title: "hello-pie/main.tf" })`
        terraform {
          required_providers {
            local  = { source = "hashicorp/local",  version = "~> 2.5" }
            random = { source = "hashicorp/random", version = "~> 3.7" }
          }
        }

        resource "random_pet" "shop" {
          length = 2
        }

        resource "local_file" "sign" {
          filename = "sign.txt"
          content  = "Welcome to \${random_pet.shop.id}! We sell pies."
        }

        output "shop_name" {
          value = random_pet.shop.id
        }
      `}
      <p>Two resources: a random funny name, and a file that <b>uses</b> that name. You never said which comes first. Terraform will find out.</p>
    </div>
    <div class="block"><h3 class="block-title">3️⃣ Run: watch it happen</h3>
      ${stepper({ title: "Your first session", steps: [
        { note: "<b>terraform init</b> reads <code>required_providers</code> and downloads the two plugins.", html: code({ lang: "sh", title: "terminal" })`
          $ terraform init
          Initializing the backend...
          Initializing provider plugins...
          - Installing hashicorp/random v3.9.1...
          - Installing hashicorp/local v2.5.3...
          Terraform has been successfully initialized!
        ` },
        { note: "<b>terraform plan</b> shows the future. <code>+</code> means create. The name isn't known yet: the dice haven't been rolled.", html: code({ lang: "plan", title: "terraform plan" })`
          # local_file.sign will be created
          + resource "local_file" "sign" {
              + content  = (known after apply)
              + filename = "sign.txt"
            }

          # random_pet.shop will be created
          + resource "random_pet" "shop" {
              + id     = (known after apply)
              + length = 2
            }

          Plan: 2 to add, 0 to change, 0 to destroy.
        ` },
        { note: "<b>terraform apply</b> asks, you type <code>yes</code>. See the order? The name first, then the file that needs it.", html: code({ lang: "sh", title: "terminal" })`
          $ terraform apply
            Enter a value: yes
          random_pet.shop: Creating...
          random_pet.shop: Creation complete after 0s [id=jolly-otter]
          local_file.sign: Creating...
          local_file.sign: Creation complete after 0s
          Apply complete! Resources: 2 added, 0 changed, 0 destroyed.

          Outputs:
          shop_name = "jolly-otter"
        ` },
        { note: "Look at the result. It's real!", html: code({ lang: "sh", title: "terminal" })`
          $ cat sign.txt
          Welcome to jolly-otter! We sell pies.
          $ ls -a
          .terraform  .terraform.lock.hcl  main.tf  sign.txt  terraform.tfstate
        ` },
        { note: "Run it again: <b>nothing to do</b>. That's idempotence.", html: code({ lang: "plan", title: "terraform plan" })`
          No changes. Your infrastructure matches the configuration.
        ` },
        { note: "Now be Clicky 🐒: delete <code>sign.txt</code> by hand, and plan again. Terraform <b>notices</b>.", html: code({ lang: "plan", title: "terraform plan" })`
          # local_file.sign will be created
          + resource "local_file" "sign" {

          Plan: 1 to add, 0 to change, 0 to destroy.
        ` },
        { note: "Finished? Clean up. All gone, and only <i>your</i> things: nothing else in the folder is touched.", html: code({ lang: "sh", title: "terminal" })`
          $ terraform destroy
            Enter a value: yes
          local_file.sign: Destroying...
          random_pet.shop: Destroying...
          Destroy complete! Resources: 2 destroyed.
        ` },
      ] })}
      <p>No computer at hand? The {{ch:playground}} does the same thing in your browser.</p>
    </div>
    <div class="block"><h3 class="block-title">📁 What are all these files?</h3>
      <div class="tree">hello-pie/
├── main.tf                <i>your blueprint → Git ✅</i>
├── .terraform.lock.hcl    <i>exact plugin versions → Git ✅</i>
├── .terraform/            <i>the downloaded plugins → Git ❌ (big, can be fetched again)</i>
├── terraform.tfstate      <i>the notebook → Git ❌ (may hold secrets!)</i>
└── terraform.tfstate.backup  <i>the notebook from before → Git ❌</i></div>
      ${code({ title: ".gitignore", lang: "sh" })`
        # put this in every Terraform repository
        .terraform/
        *.tfstate
        *.tfstate.*
        *.tfplan
        crash.log
        *.auto.tfvars      # if these hold secrets or personal settings
      `}
    </div>
    <div class="block"><h3 class="block-title">🎒 Moving on to a real cloud</h3>
      ${steps([
        "Create a <b>separate account</b> (AWS), subscription (Azure) or project (Google Cloud), just for learning.",
        "Set a <b>budget alarm</b> of a few euros. Today. Before anything else.",
        "Log in with the cloud's own tool: <code>aws login</code> or <code>aws sso login</code>, <code>az login</code>, <code>gcloud auth application-default login</code>. Terraform picks that up. <b>Never</b> write keys into <code>.tf</code> files.",
        "Run <code>terraform destroy</code> at the end of each session.",
      ])}
    </div>
    ${quiz([
      { q: "Which of these files belongs in Git?", opts: [".terraform/ (the folder)", "terraform.tfstate", ".terraform.lock.hcl"], ok: 2, why: "The lock file makes sure everybody uses the same plugin versions. The state can hold secrets, and the folder can be downloaded again." },
      { q: "Why was <code>random_pet</code> created before <code>local_file</code>?", opts: ["It stands first in the file", "The file uses its result", "Alphabetical order"], ok: 1, why: "<code>random_pet.shop.id</code> inside the content makes the file depend on the pet." },
    ])}
    ${recap(["Install Terraform, or a version manager, and an editor extension.", "<code>init</code> → <code>plan</code> → <code>apply</code> → <code>destroy</code> works without any cloud, using <code>local</code> and <code>random</code>.", "Commit <code>.tf</code> and the lock file. Never commit state, plans or <code>.terraform/</code>."])}`,
  });
})();
