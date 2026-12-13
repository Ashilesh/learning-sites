/* Part 5 · NoSQL & four deep dives — nosql */
(function () {
  const { stage, eli5, flips, table, quiz, recap, term, comic, flow, sketch, steps, seq, tabs, lab, dodont, stepper, cells, bars } = DB;

  DB.add({
    id: "nosql", part: "nosql", level: 2, minutes: 15,
    title: "SQL vs NoSQL",
    tag: "Lego bricks or modelling clay? Both build castles. The trick is knowing which one you need today.",
    html: () => `
    <div class="split">
      <div>
        <p><b>SQL databases</b> are like <b>Lego</b>: fixed bricks that click together precisely. You can rebuild them into anything, including things you didn't think of.</p>
        <p><b>NoSQL databases</b> are like <b>clay</b>: shape each piece exactly as you need it, quickly. But joining two finished clay figures is messy.</p>
        <p>“NoSQL” came to mean “<b>N</b>ot <b>o</b>nly SQL”. It's a whole <b>group</b> of very different databases that gave up something (joins, strict schemas, transactions) to gain something (huge scale, flexible shapes, raw speed).</p>
      </div>
      ${stage("nosql", "Lego & clay", "build the same thing")}
    </div>
    <div class="block"><h3 class="block-title">🎭 One order, five costumes</h3>
      <p>Bruno buys 3 honey jars and a pie. Here's the <b>same fact</b> in five kinds of database:</p>
      ${tabs([
        { label: "📋 Relational", html: `<p>Split into tidy tables, joined when needed.</p>${sql`
          orders:       (id 1, animal_id 1, day '2026-11-01')
          order_items:  (order_id 1, snack_id 4, qty 3), (order_id 1, snack_id 2, qty 1)
          SELECT … FROM orders JOIN order_items … JOIN snacks …;`}` },
        { label: "📁 Document", html: `<p>One self-contained folder. One read, no join.</p>${json`
          { "_id": 1, "day": "2026-11-01",
            "animal": { "id": 1, "name": "Bruno" },
            "items": [ { "snack": "honey jar", "qty": 3, "price": 9 },
                       { "snack": "berry pie", "qty": 1, "price": 7 } ],
            "total": 34 }`}` },
        { label: "🔑 Key-value", html: `<p>A key and a sealed parcel. The database doesn't peek inside.</p>${code({ lang: "sh", title: "redis-cli" })`
          > SET order:1 "{bruno, honey x3, pie x1}"
          OK
          > GET order:1
          "{bruno, honey x3, pie x1}"`}` },
        { label: "📏 Wide-column", html: `<p>One partition per animal, orders sorted by day inside it. Built for exactly one question.</p>${code({ lang: "sql", title: "CQL" })`
          CREATE TABLE orders_by_animal (
            animal_id bigint, day date, order_id timeuuid, total int,
            PRIMARY KEY ((animal_id), day, order_id)
          ) WITH CLUSTERING ORDER BY (day DESC);`}` },
        { label: "🕸️ Graph", html: `<p>Everything is a dot or an arrow.</p>${code({ lang: "text", title: "Cypher" })`
          (bruno:Animal)-[:PLACED]->(o:Order {day: '2026-11-01'})
          (o)-[:CONTAINS {qty: 3}]->(honey:Snack)
          (o)-[:CONTAINS {qty: 1}]->(pie:Snack)`}` },
      ])}
    </div>
    <div class="block"><h3 class="block-title">🥊 Side by side</h3>
      ${table(["", "🧱 SQL (relational)", "🎨 NoSQL (in general)"], [
        ["Shape of data", "Tables, rows, fixed columns", "Documents, keys, wide rows, graphs"],
        ["Schema", "<b>Schema-on-write</b>: checked when saved", "<b>Schema-on-read</b>: your code must cope with what it finds"],
        ["Questions", "Any question, invented today", "Best for the questions you <b>planned for</b>"],
        ["Joins", { t: "built in", c: "yes" }, { t: "few or none: store together instead", c: "mid" }],
        ["Transactions", { t: "full ACID, any rows", c: "yes" }, { t: "one document/key always; several: depends", c: "mid" }],
        ["Scaling out", { t: "possible, more work", c: "mid" }, { t: "usually built in", c: "yes" }],
        ["Duplicated data", "avoided", "normal and planned"],
        ["Start by asking", "“What <b>things</b> do I have?”", "“What <b>questions</b> will I ask?”"],
      ])}
    </div>
    <div class="block"><h3 class="block-title">🕵️ Myths</h3>
      ${flips([
        { e: "🙅", t: "“NoSQL has no schema”", c: "var(--n-red)", back: "<p>The schema moved <b>into your code</b>. Someone still has to know that <code>price</code> is a number. MongoDB can even enforce rules.</p>" },
        { e: "🐌", t: "“SQL can't scale”", c: "var(--n-orange)", back: "<p>One big Postgres serves millions of users. YouTube ran on sharded MySQL (Vitess).</p>" },
        { e: "💸", t: "“NoSQL has no transactions”", c: "var(--n-purple)", back: "<p>MongoDB (since 4.0), DynamoDB and Aerospike (since 8.0) all have multi-record ACID transactions.</p>" },
        { e: "🧊", t: "“SQL is rigid”", c: "var(--n-blue)", back: "<p>Postgres's <b>JSONB</b> stores and indexes free-form documents right next to strict columns.</p>" },
      ], "g4")}
      <p>The two worlds keep borrowing from each other. The useful question isn't “SQL or NoSQL?” but <b>“what are my access patterns?”</b></p>
    </div>
    <div class="block"><h3 class="block-title">🚦 A quick feeling for it</h3>
      <div class="grid g2">
        <div class="card c-top" style="border-top-color:var(--blue)"><h4>🧱 Lean towards SQL when…</h4><ul><li>things relate to each other a lot</li><li>correctness matters (money, stock, bookings)</li><li>you don't know all the questions yet</li><li>you're starting a new project (honestly: nearly always)</li></ul></div>
        <div class="card c-top" style="border-top-color:var(--green)"><h4>🎨 Lean towards NoSQL when…</h4><ul><li>you know your questions and they're simple</li><li>one machine truly can't take the writes</li><li>each thing is read and saved as a whole</li><li>you need &lt; 1 ms for millions of look-ups per second</li></ul></div>
      </div>
    </div>
    <div class="block"><h3 class="block-title">🧭 The four we'll open up</h3>
      <div class="map">
        <a href="#/postgres" style="background:var(--n-blue)"><b>🐘 PostgreSQL</b><span>The relational all-rounder</span></a>
        <a href="#/mongodb" style="background:var(--n-green)"><b>🍃 MongoDB</b><span>The document store</span></a>
        <a href="#/aerospike" style="background:var(--n-red)"><b>🚀 Aerospike</b><span>The real-time key-value rocket</span></a>
        <a href="#/scylladb" style="background:var(--n-purple)"><b>🐙 ScyllaDB</b><span>The wide-column sea monster</span></a>
      </div>
      ${table(["", "🐘 Postgres", "🍃 MongoDB", "🚀 Aerospike", "🐙 ScyllaDB"], [
        ["Model", "tables", "documents", "key → record of bins", "wide rows"],
        ["Language", "SQL", "MQL (find, aggregate)", "client API, AQL tool", "CQL"],
        ["Storage engine", "heap + B-trees", "WiredTiger B-tree", "index in RAM, log-structured data on SSD", "LSM tree"],
        ["Who leads?", "one primary", "one primary per shard", "one master per partition", "nobody: leaderless"],
        ["Sharding", "extension (Citus) or DIY", "built in", "automatic, 4,096 partitions", "automatic, tokens / tablets"],
        ["Default leaning", "consistent", "consistent (majority)", "available; strong mode per namespace", "tunable per query"],
        ["Written in", "C", "C++", "C", "C++ (Seastar)"],
      ])}
    </div>
    ${quiz([
      { q: "You don't know yet which reports your boss will ask for.", opts: ["SQL", "Wide-column"], ok: 0, why: "Relational databases answer questions you haven't planned." },
      { q: "“Schema-on-read” means…", opts: ["the database checks on save", "your code checks when it reads"], ok: 1, why: "Freedom now, surprises later." },
    ])}
    ${recap(["NoSQL trades some generality for scale, speed or flexible shape.", "SQL: model the things. NoSQL: model the questions.", "The borders are blurry: JSON in Postgres, transactions in MongoDB."])}`,
  });
})();
