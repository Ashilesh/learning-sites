/* Part 1 · Welcome — what-is, why-not-files, family, query-life */
(function () {
  const { stage, eli5, flips, table, quiz, recap, term, comic, flow, sketch, steps, seq, tabs } = DB;

  DB.add({
    id: "what-is", part: "welcome", level: 1, minutes: 8,
    title: "What is a database?",
    tag: "A super-organised memory that keeps things, finds things, and never mixes them up.",
    html: () => `
    <div class="split">
      <div>
        <p>You have a memory. You remember your friends' names, your birthday, where you left your shoes. A <b>database</b> is a memory for computers, but a very tidy one that <span class="hl">never forgets and can be shared by millions of people at once</span>.</p>
        <p><b>Data</b> is just facts: “Bruno likes honey”, “honey costs 9 coins”. One fact is easy. A billion facts, changing every second, asked about by everyone at the same time? That needs a clever helper.</p>
        <p>The collection of facts is the <b>database</b>. The program that looks after it is the <b>DBMS</b> (database management system): PostgreSQL, MongoDB, ScyllaDB… In daily life people call both of them “the database”.</p>
      </div>
      ${stage("what-is", "The acorn library", "press a button")}
    </div>
    ${eli5(`<p>Hazel the squirrel hides 1,000 nuts for winter. If she just throws them anywhere, she'll dig up the whole forest to find one. So she gives each nut a <b>numbered shelf</b> and writes it in a <b>little book</b>. Now she finds any nut in one hop. The shelves and the book together are a database!</p>`, "🐿️")}
    <div class="block"><h3 class="block-title">🎬 You already used about ten databases today</h3>
      ${comic([
        { e: "⏰📱", say: "Wake up!", t: "Your phone looks up your <b>alarm</b> in a tiny database called SQLite." },
        { e: "💬👵", say: "Good morning!", t: "A message to Grandma is stored, then found again on <b>her</b> phone." },
        { e: "🎮🏆", say: "New high score!", t: "The game's <b>leaderboard</b> is a sorted list in a fast in-memory database." },
        { e: "🚌💳", say: "beep", t: "Your bus card: is there enough <b>money</b>? Take some off. Exactly once, please." },
        { e: "🛒🍯", say: "Only 2 left!", t: "The shop checks the <b>stock</b> before it lets you buy the last honey jar." },
        { e: "📺🍿", say: "You may like…", t: "A film site <b>remembers</b> what you watched and finds similar films." },
      ])}
    </div>
    <div class="block"><h3 class="block-title">🦸 The five superpowers</h3>
      ${flips([
        { e: "📥", t: "Store", c: "var(--n-orange)", back: "<p>Keeps data on disk so it <b>survives</b> a power cut, a crash, or the cat walking on the keyboard.</p>" },
        { e: "🔍", t: "Find", c: "var(--n-blue)", back: "<p>Finds one row among a <b>billion</b> in about a thousandth of a second, thanks to <b>indexes</b> ({{ch:indexes}}).</p>" },
        { e: "✏️", t: "Change safely", c: "var(--n-green)", back: "<p>All-or-nothing changes called <b>transactions</b> ({{ch:acid}}). Money never vanishes halfway.</p>" },
        { e: "👨‍👩‍👧‍👦", t: "Share", c: "var(--n-pink)", back: "<p><b>Thousands</b> of people read and write at the same moment without bumping into each other ({{ch:locks-mvcc}}).</p>" },
        { e: "🛡️", t: "Protect", c: "var(--n-purple)", back: "<p>Checks <b>who</b> may see <b>what</b>, refuses nonsense data, and can be put back after a disaster ({{ch:db-security}}).</p>" },
        { e: "🧠", t: "…and you only ask!", c: "var(--n-yellow)", back: "<p>You say <b>what</b> you want (“all snacks under 5 coins”). The database works out <b>how</b> to get it ({{ch:planner}}).</p>" },
      ])}
    </div>
    <div class="block"><h3 class="block-title">🧩 Words you'll meet all the time</h3>
      ${term([
        ["Data", "Facts: numbers, words, dates, pictures.", "var(--n-yellow)"],
        ["Database", "An organised pile of data that belongs together.", "var(--n-orange)"],
        ["DBMS / engine", "The program that stores, finds and guards it.", "var(--n-blue)"],
        ["Table / collection", "A box for one kind of thing: snacks, orders…", "var(--n-green)"],
        ["Row / record / document", "One thing in that box: one snack.", "var(--n-pink)"],
        ["Query", "A question you ask: “which snacks cost under 5?”", "var(--n-purple)"],
        ["Schema", "The plan: which boxes exist and what goes in them.", "var(--n-teal)"],
        ["Client / server", "The asker (your app) and the answerer (the database).", "var(--n-red)"],
      ])}
      ${flow([{ e: "👩‍🎨", t: "You", s: "tap “Buy honey”", c: "var(--n-yellow)" }, { e: "📱", t: "App", s: "turns taps into questions", c: "var(--n-pink)", a: "tap" }, { e: "🧠", t: "Database server", s: "PostgreSQL, MongoDB…", c: "var(--n-blue)", a: "query" }, { e: "💽", t: "Disk", s: "where facts sleep", c: "var(--n-green)", a: "read / write" }], "Almost every app in the world looks like this picture.")}
    </div>
    ${quiz([
      { q: "Which one is a <b>DBMS</b>?", opts: ["A list of snacks", "PostgreSQL", "A hard disk"], ok: 1, why: "The list is data, the disk is hardware. PostgreSQL is the program that looks after the data." },
      { q: "You ask “all snacks under 5 coins”. Who works out the fastest way to find them?", opts: ["You", "The database"], ok: 1, why: "You describe <b>what</b>; the engine's planner decides <b>how</b>." },
    ])}
    ${recap(["A database is an organised, shared, safe memory; a DBMS is the program that runs it.", "It can store, find, change safely, share and protect.", "Apps talk to it with queries: you say what you want, not how to get it."])}`,
  });

  DB.add({
    id: "why-not-files", part: "welcome", level: 1, minutes: 9,
    title: "Why not just a file?",
    tag: "Hazel starts with one notebook. Then 10 things go wrong, and each one is a reason databases exist.",
    html: () => `
    <div class="split">
      <div>
        <p>Why not keep everything in a text file or a spreadsheet? For a shopping list, <b>do exactly that</b>! Small, one person, no drama.</p>
        <p>But watch what happens to Hazel's shop notebook when the shop gets busy. Every disaster below was a real headache for programmers, and <span class="hl">databases are the collected cures</span>.</p>
      </div>
      ${stage("why-not-files", "Notebook chaos", "make it go wrong")}
    </div>
    <div class="block"><h3 class="block-title">💥 Six ways a file breaks your heart</h3>
      ${flips([
        { e: "✍️✍️", t: "Two writers", s: "the lost update", c: "var(--n-red)", back: "<p>Both open the file, both save. The second save <b>wipes out</b> the first. Cure: <b>transactions & locks</b>.</p>" },
        { e: "🔌", t: "Power cut mid-save", s: "half a file", c: "var(--n-orange)", back: "<p>Half the file is new, half is old, or it's empty. Cure: a <b>write-ahead log</b> ({{ch:wal}}).</p>" },
        { e: "🐢", t: "Searching", s: "read it all, every time", c: "var(--n-yellow)", back: "<p>To find one line you read all 10 million. Cure: an <b>index</b>.</p>" },
        { e: "🤡", t: "Nonsense data", s: "price: “banana”", c: "var(--n-pink)", back: "<p>A file accepts anything. Cure: <b>types and constraints</b> ({{ch:tables}}).</p>" },
        { e: "👯", t: "Copies that disagree", s: "two addresses for Fern", c: "var(--n-purple)", back: "<p>The same fact in five places, one gets updated. Cure: <b>normalisation</b> ({{ch:modelling}}).</p>" },
        { e: "🙈", t: "All or nothing access", s: "everyone sees salaries", c: "var(--n-blue)", back: "<p>Whoever can open the file sees everything. Cure: <b>roles & permissions</b> ({{ch:access}}).</p>" },
      ])}
    </div>
    <div class="block"><h3 class="block-title">🎬 Watch the lost update happen</h3>
      ${seq({
        title: "Two sellers, one stock file",
        actors: [{ e: "🐿️", n: "Hazel", c: "var(--n-orange)" }, { e: "📄", n: "stock.txt", c: "var(--n-yellow)" }, { e: "🦊", n: "Fern", c: "var(--n-blue)" }],
        steps: [
          { f: 1, t: 0, l: "honey = 10", n: "Hazel opens the file. Ten honey jars." },
          { f: 1, t: 2, l: "honey = 10", n: "Fern opens it at the same time. Also ten." },
          { at: 0, l: "sells 1 → 9", n: "Hazel sells one jar and works out 10 − 1 = 9 on her copy." },
          { at: 2, l: "sells 3 → 7", n: "Fern sells three and works out 10 − 3 = 7 on her copy." },
          { f: 0, t: 1, l: "save 9", n: "Hazel saves. The file says 9.", c: "var(--green)" },
          { f: 2, t: 1, l: "save 7", n: "Fern saves. Hazel's sale is <b>gone</b>! Four jars were sold, so it should say 6. Nobody got an error. That's the scary part.", c: "var(--red)" },
        ],
      })}
      ${code({ lang: "sql", title: "the same thing in a database: correct, even with 1,000 sellers" })`
        UPDATE snacks SET stock = stock - 1 WHERE name = 'honey jar';  -- Hazel
        UPDATE snacks SET stock = stock - 3 WHERE name = 'honey jar';  -- Fern
        -- stock is 6. The database makes them take turns on that one row.`}
    </div>
    <div class="block"><h3 class="block-title">📊 So when do I need what?</h3>
      ${table(["", "📄 File (JSON, CSV)", "📊 Spreadsheet", "🧠 Database"], [
        ["Best for", "settings, small exports", "one person exploring numbers", "apps, teams, anything that matters"],
        ["How many things?", "hundreds", "thousands", { t: "billions", c: "yes" }],
        ["People at once", { t: "1", c: "no" }, { t: "a few", c: "mid" }, { t: "thousands", c: "yes" }],
        ["Survives a crash mid-write", { t: "maybe", c: "no" }, { t: "mostly", c: "mid" }, { t: "yes, promised", c: "yes" }],
        ["Checks the data", { t: "no", c: "no" }, { t: "a little", c: "mid" }, { t: "yes", c: "yes" }],
        ["Who sees what", { t: "all or nothing", c: "no" }, { t: "per sheet", c: "mid" }, { t: "per table, column, row", c: "yes" }],
      ])}
      <div class="note green"><h4>💡 A fair word for files</h4><p>Databases <b>are</b> files underneath! SQLite is literally one file. The magic is the clever program standing between you and that file.</p></div>
    </div>
    ${quiz([
      { q: "Two people save the same file and one change vanishes. What's that called?", opts: ["A lost update", "A full scan", "A backup"], ok: 0, why: "Read, change, write back: the last writer wins and the first is lost." },
      { q: "A to-do list for just you, 20 lines. What should you use?", opts: ["A 12-node cluster", "A file is fine!"], ok: 1, why: "Use the simplest thing that works. Good engineers love boring." },
    ])}
    ${recap(["Files break with many writers, crashes, big searches, messy data and secrets.", "Each database feature in this book is the cure for one of those.", "Small and personal? A file or SQLite is perfect."])}`,
  });

  DB.add({
    id: "family", part: "welcome", level: 1, minutes: 12,
    title: "The database family",
    tag: "Tables, folders, pigeon-holes, webs and rivers: there are many shapes of data, so there are many kinds of database.",
    html: () => `
    ${stage("family", "Database islands", "tap an island")}
    <p>There isn't one “best” database, just like there isn't one best vehicle. A bike, a bus and a boat all move you, but you'd pick a different one for a lake. Databases differ in the <b>shape</b> they keep data in and the <b>questions</b> they answer quickly.</p>
    <div class="block"><h3 class="block-title">👨‍👩‍👧‍👦 Meet the relatives</h3>
      ${flips([
        { e: "📋", t: "Relational (SQL)", s: "PostgreSQL · MySQL · SQLite · Oracle", c: "var(--n-blue)", back: "<p><b>Tables</b> that point at each other. Strict, precise, can answer any question. The great all-rounder.</p>" },
        { e: "📁", t: "Document", s: "MongoDB · Couchbase · Firestore", c: "var(--n-green)", back: "<p>Each thing is a <b>folder</b> of nested fields (JSON). Shapes may differ from folder to folder.</p>" },
        { e: "🔑", t: "Key-value", s: "Redis · Aerospike · DynamoDB", c: "var(--n-red)", back: "<p>A giant wall of <b>pigeon-holes</b>: give the key, get the thing. Nothing is faster.</p>" },
        { e: "📏", t: "Wide-column", s: "ScyllaDB · Cassandra · HBase", c: "var(--n-purple)", back: "<p>Keys that open long, sorted <b>rows</b> spread over many machines. Swallows endless writes.</p>" },
        { e: "🕸️", t: "Graph", s: "Neo4j · Neptune · Memgraph", c: "var(--n-pink)", back: "<p>Dots and lines: “friends of friends who like pie”. <b>Connections</b> are the data.</p>" },
        { e: "📈", t: "Time-series", s: "TimescaleDB · InfluxDB · Prometheus", c: "var(--n-orange)", back: "<p>Readings with a clock: temperatures, heartbeats, prices. Squeezes and averages <b>time</b>.</p>" },
        { e: "🔤", t: "Search", s: "Elasticsearch · OpenSearch", c: "var(--n-yellow)", back: "<p>Finds <b>words</b> in mountains of text, ranks them and forgives typos.</p>" },
        { e: "🧲", t: "Vector", s: "pgvector · Qdrant · Milvus", c: "var(--n-teal)", back: "<p>Finds things with a similar <b>meaning</b>: “pictures like this one”. A favourite of AI apps.</p>" },
        { e: "📊", t: "Analytical (column)", s: "ClickHouse · Snowflake · BigQuery · DuckDB", c: "var(--n-blue)", back: "<p>Adds up <b>billions</b> of rows for reports by reading only the columns it needs.</p>" },
      ])}
    </div>
    <div class="block"><h3 class="block-title">🏃 vs 🧮 Two different jobs: OLTP and OLAP</h3>
      <div class="vs">
        <div class="card c-top" style="border-top-color:var(--orange)"><h4>🏃 OLTP: running the shop</h4><p>“Sell <b>one</b> honey jar to Bruno.” Thousands of tiny, quick reads and writes every second. Postgres, MySQL, MongoDB, Aerospike, ScyllaDB.</p></div>
        <span class="mid">vs</span>
        <div class="card c-top" style="border-top-color:var(--blue)"><h4>🧮 OLAP: studying the shop</h4><p>“How much honey did we sell <b>per month for 5 years</b>?” A few giant questions over everything. ClickHouse, BigQuery, Snowflake, DuckDB.</p></div>
      </div>
      <p class="muted">OLTP = OnLine <b>Transaction</b> Processing. OLAP = OnLine <b>Analytical</b> Processing. More in {{ch:analytics}}.</p>
    </div>
    <div class="block"><h3 class="block-title">🕰️ How we got here</h3>
      ${table(["When", "What happened", "Why it mattered"], [
        ["1960s", "IMS and other “tree” and “network” databases", "Helped run the Apollo programme's parts lists. You had to know the path to your data."],
        ["1970", "Edgar Codd's paper: keep data in <b>tables</b>", "Ask for <b>what</b>, not <b>where</b>. The relational idea."],
        ["1974-86", "SQL is born at IBM, then becomes a standard", "One language, still the king 50 years later."],
        ["1990s", "Postgres, MySQL: free and open", "Anyone with a computer gets a real database. The web explodes."],
        ["2006-09", "Google Bigtable, Amazon Dynamo papers → Cassandra, MongoDB, Redis: <b>NoSQL</b>", "One machine isn't enough for web giants. Spread out!"],
        ["2012 →", "Google Spanner → CockroachDB, TiDB, YugabyteDB: <b>distributed SQL</b>", "SQL and transactions <b>and</b> many machines."],
        ["2020s", "Cloud, serverless, lakehouses, <b>vector</b> search for AI", "And Postgres quietly learns to do a bit of everything."],
      ])}
    </div>
    ${quiz([
      { q: "“Who are the friends of Fern's friends?” Which family is made for that?", opts: ["Graph", "Time-series", "Search"], ok: 0, why: "Walking along connections is what graph databases do best." },
      { q: "A thermometer sends a number every second, forever.", opts: ["Document", "Time-series", "Graph"], ok: 1, why: "Data with a timestamp, always added at the end, usually asked for as averages: time-series." },
      { q: "“Total sales per month, all years” is…", opts: ["OLTP", "OLAP"], ok: 1, why: "A big sweep over lots of rows: analytics." },
    ])}
    ${recap(["Different data shapes → different families: tables, documents, keys, wide rows, graphs, time, text, vectors, columns.", "OLTP runs the business in tiny steps; OLAP studies it in giant sweeps.", "When unsure: start relational. {{ch:choosing}} helps you pick."])}`,
  });

  DB.add({
    id: "query-life", part: "welcome", level: 2, minutes: 12,
    title: "A query's journey",
    tag: "Follow one small question through every room of the database, and see the whole book in one picture.",
    html: () => `
    <div class="split">
      <div>
        <p>Fern's app asks: <i>“What does a berry pie cost?”</i> The answer comes back in about a millisecond. In that blink, the question visits <b>six rooms</b>.</p>
        <p>Almost every database has these rooms, even if the signs on the doors are different. <span class="hl">Learn this picture and you can find your way around any of them.</span></p>
      </div>
      ${stage("query-life", "Six rooms, one question", "press ▶")}
    </div>
    ${code({ lang: "sql", title: "the question" })`SELECT price FROM snacks WHERE name = 'berry pie';`}
    ${DB.stepper({
      title: "Room by room",
      steps: [
        { note: "<h4>🚪 1. The front door: connection</h4><p>The app opens a <b>connection</b> (usually TCP + TLS), shows its user name and password, and sends the text. Opening a door is slow, so apps keep a <b>pool</b> of open doors and reuse them.</p>", html: flow([{ e: "📱", t: "App" }, { e: "🎫", t: "Driver + pool", c: "var(--n-pink)" }, { e: "🚪", t: "Server", c: "var(--n-blue)", a: "TLS" }]) },
        { note: "<h4>📖 2. The grammar teacher: parser</h4><p>Is this proper SQL? Are there really a table <code>snacks</code> and a column <code>price</code>? May this user read them? The text becomes a <b>tree</b> of meaning.</p>", html: `<div class="mono hand" style="white-space:pre">SELECT\n ├─ what:  price\n ├─ from:  snacks\n └─ where: name = 'berry pie'</div>` },
        { note: "<h4>🗺️ 3. The route planner: optimizer</h4><p>There are many ways to get the answer. Read everything? Use the index on <code>name</code>? The planner <b>guesses the cost</b> of each from statistics and picks the cheapest.</p>", html: DB.bars([{ label: "Read all", v: 90, text: "cost 1250", c: "var(--orange)" }, { label: "Use index", v: 12, text: "8", c: "var(--green)" }]) },
        { note: "<h4>👷 4. The worker: executor</h4><p>Follows the chosen plan step by step, like a recipe: open the index, find “berry pie”, get the row's address, fetch the row.</p>", html: flow([{ e: "🌳", t: "Index", s: "name → address" }, { e: "📄", t: "Page 42", s: "slot 7", c: "var(--n-green)" }, { e: "🥧", t: "Row", s: "price = 7", c: "var(--n-orange)" }]) },
        { note: "<h4>🧠 5. The kitchen counter: buffer pool</h4><p>Is page 42 already in <b>memory</b>? Yes: instant. No: fetch it from the cellar (<b>disk</b>) and keep it on the counter for next time.</p>", html: DB.bars([{ label: "RAM", v: 3, text: "", c: "var(--green)" }, { label: "SSD", v: 35, text: "~1,000× slower", c: "var(--orange)" }, { label: "Old disk", v: 100, text: "~100,000× slower", c: "var(--red)" }]) },
        { note: "<h4>📬 6. Back to the app</h4><p><code>7.00</code> travels home. If this had been a <b>change</b>, one more thing would happen first: it gets written in the crash diary, the <b>write-ahead log</b>, before anyone says “done”.</p>", html: `<div class="formula">price = 7.00 ✅ &nbsp; ~1 ms</div>` },
      ],
    })}
    <div class="block"><h3 class="block-title">🏠 The whole house in one drawing</h3>
      ${sketch(860, 400, `
        <rect x="200" y="14" width="640" height="372" rx="22" class="dash"/><text x="520" y="40" text-anchor="middle" class="big">the database server</text>
        <rect x="14" y="120" width="130" height="70" rx="14" class="ink f-yellow"/><text x="79" y="150" text-anchor="middle" class="on-n">📱 app</text><text x="79" y="173" text-anchor="middle" class="small on-n">driver + pool</text>
        <path d="M146 155 H 222" class="ink s-accent" marker-end="url(#arrA)"/>
        ${[["📖 parser", "is it valid SQL?", "pink"], ["🗺️ planner", "cheapest route?", "purple"], ["👷 executor", "do the steps", "blue"]].map((b, i) => `<rect x="${228 + i * 200}" y="60" width="180" height="70" rx="14" class="ink f-${b[2]}"/><text x="${318 + i * 200}" y="90" text-anchor="middle" class="on-n">${b[0]}</text><text x="${318 + i * 200}" y="113" text-anchor="middle" class="small on-n">${b[1]}</text>${i < 2 ? `<path d="M${410 + i * 200} 95 h14" class="ink" marker-end="url(#arr)"/>` : ""}`).join("")}
        <rect x="228" y="160" width="180" height="60" rx="14" class="ink f-red"/><text x="318" y="186" text-anchor="middle" class="on-n">🔒 transactions</text><text x="318" y="208" text-anchor="middle" class="small on-n">locks, versions</text>
        <rect x="428" y="160" width="380" height="60" rx="14" class="ink f-green"/><text x="618" y="186" text-anchor="middle" class="on-n">🧠 buffer pool (RAM)</text><text x="618" y="208" text-anchor="middle" class="small on-n">copies of the pages people are using now</text>
        <path d="M718 132 V 156" class="ink" marker-end="url(#arr)"/><path d="M618 222 V 284" class="ink" marker-end="url(#arr)"/>
        <path d="M318 222 V 284" class="ink s-accent" marker-end="url(#arrA)"/><text x="328" y="258" class="small">changes first go here</text>
        <rect x="228" y="290" width="180" height="76" rx="14" class="ink f-orange"/><text x="318" y="322" text-anchor="middle" class="on-n">📓 WAL</text><text x="318" y="346" text-anchor="middle" class="small on-n">the crash diary</text>
        <rect x="428" y="290" width="180" height="76" rx="14" class="ink f-yellow"/><text x="518" y="322" text-anchor="middle" class="on-n">💽 tables</text><text x="518" y="346" text-anchor="middle" class="small on-n">pages full of rows</text>
        <rect x="628" y="290" width="180" height="76" rx="14" class="ink f-teal"/><text x="718" y="322" text-anchor="middle" class="on-n">🌳 indexes</text><text x="718" y="346" text-anchor="middle" class="small on-n">maps to the rows</text>`, "Top: the brains. Middle: memory. Bottom: the disk, which survives a power cut.")}
      ${table(["Room", "Chapter that opens its door"], [["📖 SQL itself", "{{ch:sql}}"], ["🗺️ Planner", "{{ch:planner}}"], ["🧠 Pages & memory", "{{ch:storage}}"], ["🌳 Indexes", "{{ch:indexes}} and {{ch:btree}}"], ["🔒 Transactions", "{{ch:acid}} to {{ch:locks-mvcc}}"], ["📓 WAL", "{{ch:wal}}"]])}
    </div>
    ${quiz([
      { q: "Who decides whether to use an index?", opts: ["The parser", "The planner", "The disk"], ok: 1, why: "The planner (optimizer) compares the estimated cost of each route." },
      { q: "Why keep pages in the buffer pool?", opts: ["RAM is hugely faster than disk", "It looks tidy"], ok: 0, why: "RAM answers in about 100 nanoseconds; an SSD takes around 100 microseconds." },
      { q: "Before a change is reported “done”, where must it be written?", opts: ["The log (WAL) on disk", "A spreadsheet", "Every index page on disk"], ok: 0, why: "The log is enough to rebuild everything after a crash." },
    ])}
    ${recap(["Connection → parser → planner → executor → buffer pool → disk, and back.", "The planner picks the route, the buffer pool makes repeats fast, the WAL makes changes safe.", "Every engine has these rooms under different names."])}`,
  });
})();
