/* Part 6 · The rest of the zoo — classics, special, analytics, choosing */
(function () {
  const { stage, eli5, flips, table, quiz, recap, term, comic, flow, sketch, steps, seq, tabs, lab, dodont, stepper, cells, bars, deeper } = DB;

  DB.add({
    id: "classics", part: "zoo", level: 2, minutes: 15,
    title: "More famous animals",
    tag: "MySQL, SQLite, Redis, DynamoDB, Cassandra and friends: one page each in your animal album.",
    html: () => `
    ${stage("classics", "The database zoo", "visit a cage")}
    <div class="block"><h3 class="block-title">📇 The album</h3>
      ${flips([
        { e: "🐬", t: "MySQL / MariaDB", s: "the web's workhorse", c: "var(--n-blue)", back: "<p>Relational. Simple, quick, everywhere (WordPress!). Engine: <b>InnoDB</b>, where rows live inside the primary-key tree. Scales out with <b>Vitess</b>.</p>" },
        { e: "🪶", t: "SQLite", s: "a database in one file", c: "var(--n-green)", back: "<p>No server: a library inside your app. In every phone and browser, so probably the <b>most used</b> database on Earth. One writer at a time.</p>" },
        { e: "🏛️", t: "Oracle & SQL Server", s: "the big offices", c: "var(--n-orange)", back: "<p>Commercial, full of features, famous support and famous bills. Banks and large companies run on them. Languages: PL/SQL and T-SQL.</p>" },
        { e: "🟥", t: "Redis / Valkey", s: "speedy structures", c: "var(--n-red)", back: "<p>Lists, sets, sorted sets in RAM. Cache, leaderboards, rate limits, queues ({{ch:caching}}).</p>" },
        { e: "☁️", t: "DynamoDB", s: "Amazon runs it for you", c: "var(--n-yellow)", back: "<p>Serverless key-value/document. Partition key + sort key, pay per request, grows without you noticing.</p>" },
        { e: "👁️", t: "Cassandra", s: "nobody is the boss", c: "var(--n-purple)", back: "<p>Wide-column, leaderless, loves writes and many data centres. ScyllaDB's Java parent ({{ch:scylladb}}).</p>" },
        { e: "🔥", t: "Firestore / Firebase", s: "for app makers", c: "var(--n-orange)", back: "<p>Documents that <b>sync live</b> to phones, even offline. The client talks to it directly, guarded by security rules. Check those rules twice!</p>" },
        { e: "🧷", t: "etcd", s: "Kubernetes' memory", c: "var(--n-teal)", back: "<p>Small, strongly consistent key-value store with Raft. For settings and leader election, not for user data.</p>" },
        { e: "🪨", t: "RocksDB", s: "the engine in the engine", c: "var(--n-pink)", back: "<p>An LSM library other databases are built on: TiKV, Kafka Streams, many more.</p>" },
      ])}
    </div>
    <div class="block"><h3 class="block-title">🐬 vs 🐘 The eternal question</h3>
      ${table(["", "🐬 MySQL (InnoDB)", "🐘 PostgreSQL"], [
        ["Rows live in", "the primary-key B+tree (clustered)", "a heap, next to the indexes"],
        ["Old versions", "in a separate undo log; purge thread", "in the table; vacuum"],
        ["Connections", "threads (light)", "processes (heavier; use a pooler)"],
        ["Default isolation", "Repeatable Read", "Read Committed"],
        ["Replication", "binlog (logical); very mature", "WAL streaming + logical"],
        ["ALTER TABLE", "many are instant/online, not transactional", "transactional; many are instant"],
        ["Strong at", "simple look-ups at huge scale", "complex queries, types, extensions"],
      ])}
      <p>Both are excellent. Pick the one your team knows.</p>
    </div>
    <div class="block"><h3 class="block-title">🪶 SQLite: small but mighty</h3>
      <div class="split"><div>${sh`
        $ sqlite3 shop.db
        sqlite> PRAGMA journal_mode = WAL;     -- readers don't block the writer
        sqlite> CREATE TABLE snacks (id INTEGER PRIMARY KEY, name TEXT, price REAL) STRICT;
        sqlite> SELECT * FROM snacks;`}</div>
        <div class="note green"><h4>When it's perfect</h4><p>Phone and desktop apps, gadgets, tests, small websites, “my app's file format”. Tip: switch on <b>WAL mode</b>, use <b>STRICT</b> tables and <code>PRAGMA foreign_keys = ON</code>.</p></div></div>
    </div>
    <div class="block"><h3 class="block-title">☁️ DynamoDB in one picture</h3>
      ${table(["PK (partition key)", "SK (sort key)", "other attributes"], [["<code>ANIMAL#bruno</code>", "<code>PROFILE</code>", "name: Bruno, town: Oakville"], ["<code>ANIMAL#bruno</code>", "<code>ORDER#2026-11-01#1</code>", "total: 34"], ["<code>ANIMAL#bruno</code>", "<code>ORDER#2026-11-05#7</code>", "total: 18"], ["<code>SNACK#honey</code>", "<code>INFO</code>", "price: 9"]])}
      <p><b>Single-table design</b>: related things share a partition key, so “Bruno and his last 10 orders” is <b>one</b> request. Other questions get a <b>GSI</b> (global secondary index: a copy with another key). Items: 400 KB at most. A partition gives about 3,000 reads and 1,000 writes a second, so spread your keys.</p>
    </div>
    ${quiz([
      { q: "Best database for notes inside a phone app?", opts: ["SQLite", "Cassandra"], ok: 0, why: "One file, no server." },
      { q: "In InnoDB, why should the primary key be short?", opts: ["Every other index contains a copy of it", "It must fit on the screen"], ok: 0, why: "Secondary indexes store the PK instead of an address." },
    ])}
    ${recap(["MySQL and Postgres: two superb open-source all-rounders.", "SQLite: a whole database in a file. Redis: structures in RAM. DynamoDB: no servers to care for.", "Know the idea behind each and you can learn any of them in a day."])}`,
  });

  DB.add({
    id: "special", part: "zoo", level: 3, minutes: 18,
    title: "Special-purpose databases",
    tag: "Webs of friends, heartbeats over time, words, meanings and places on a map.",
    html: () => `
    <div class="split">
      <div>
        <p>A Swiss army knife does a bit of everything. But when you have to fell a forest, you bring a chainsaw. These databases do <b>one</b> kind of question extraordinarily well.</p>
        <p>Usually they stand <b>beside</b> your main database (the <span class="hl">source of truth</span>) and are fed from it, so they can always be rebuilt.</p>
      </div>
      ${stage("special", "Web & meaning space", "switch the view")}
    </div>
    <div class="block"><h3 class="block-title">🕸️ Graph: follow the threads</h3>
      <div class="split"><div><p>Nodes (things) and edges (connections), both with properties. Each node keeps <b>direct pointers</b> to its neighbours, so “friends of friends of friends” walks the web instead of joining giant tables.</p><p><b>For:</b> social networks, fraud rings, recommendations, “who can open this file?”, knowledge graphs.<br><b>Names:</b> Neo4j, Memgraph, Amazon Neptune; the ISO language <b>GQL</b>.</p></div>
      <div>${code({ lang: "text", title: "Cypher: friends of Fern's friends who like pie" })`
        MATCH (f:Animal {name: 'Fern'})-[:FRIEND]-()-[:FRIEND]-(x)
        MATCH (x)-[:LIKES]->(:Snack {name: 'berry pie'})
        WHERE x <> f
        RETURN DISTINCT x.name`}</div></div>
    </div>
    <div class="block"><h3 class="block-title">📈 Time-series: the heartbeat book</h3>
      <p>Always appended, always asked by time range, and old detail matters less. So they compress hard (neighbouring values are similar: store only the <b>difference</b>) and <b>downsample</b>.</p>
      ${flow([{ e: "💓", t: "Raw: every second", s: "keep 7 days" }, { e: "🕐", t: "Per minute: avg, max", s: "keep 90 days", c: "var(--n-blue)" }, { e: "📅", t: "Per hour", s: "keep forever", c: "var(--n-green)" }])}
      ${code({ lang: "sql", title: "TimescaleDB (a Postgres extension)" })`
        SELECT time_bucket('15 minutes', ts) AS slot, avg(temp), max(temp)
        FROM readings WHERE sensor = 'tent' AND ts > now() - interval '1 day'
        GROUP BY slot ORDER BY slot;`}
      <p class="muted">Also: InfluxDB, Prometheus (monitoring), VictoriaMetrics, QuestDB. Beware <b>high cardinality</b>: a label like <code>user_id</code> creates millions of series.</p>
    </div>
    <div class="block"><h3 class="block-title">🔤 Search: the index at the back of the book</h3>
      ${flow([{ e: "📝", t: "“Bears LOVE honeys!”" }, { e: "✂️", t: "Analyse", s: "lower-case, split, stem", c: "var(--n-pink)" }, { e: "🧩", t: "bear · love · honey", c: "var(--n-orange)" }, { e: "📖", t: "Inverted index", s: "honey → [doc 3, doc 9]", c: "var(--n-blue)" }, { e: "🏅", t: "Rank (BM25)", s: "rare words count more", c: "var(--n-green)" }])}
      <p>Elasticsearch, OpenSearch, Meilisearch, Typesense. They add typo tolerance, highlights, filters with counts, and autocomplete. New documents show up after about a second (near-real-time).</p>
    </div>
    <div class="block"><h3 class="block-title">🧲 Vector: neighbours by meaning</h3>
      <div class="split"><div>
        <p>An AI model turns a text or picture into a long list of numbers, an <b>embedding</b>: its position on a giant “map of meaning”. Similar things land close together. “Puppy” sits next to “young dog”, though they share no letters.</p>
        <p>Comparing with all of them is slow, so <b>HNSW</b> builds a network of shortcuts: first motorways, then streets, then front doors. It finds <b>nearly</b> the best matches (approximate nearest neighbour), very fast.</p></div>
        <div>${sketch(380, 250, `<path d="M30 225 H360 M30 225 V15" class="ink" marker-end="url(#arr)"/>${[[90, 70, "🐶", ""], [120, 95, "🐕", ""], [80, 110, "🐺", ""], [270, 60, "🍯", ""], [300, 90, "🥧", ""], [255, 100, "🍪", ""], [230, 190, "🚗", ""], [265, 200, "🚌", ""]].map(([x, y, e]) => `<text x="${x}" y="${y}" text-anchor="middle" style="font-size:28px">${e}</text>`).join("")}<circle cx="97" cy="84" r="48" class="dash"/><circle cx="276" cy="76" r="50" class="dash"/><text x="148" y="66" class="small">← “puppy?”</text>`, "Closer = more alike.", { narrow: true })}</div></div>
      <h4>🤖 RAG: giving an AI your notes</h4>
      ${flow([{ e: "❓", t: "Question", s: "“may I return honey?”" }, { e: "🧲", t: "Embed & search", s: "5 nearest paragraphs", c: "var(--n-teal)" }, { e: "📚", t: "Add them to the prompt", c: "var(--n-yellow)" }, { e: "🤖", t: "AI answers", s: "with sources", c: "var(--n-purple)" }])}
      <p>Best results mix both worlds: <b>hybrid search</b> = words (BM25) + meaning (vectors). Start with <b>pgvector</b> or your current database's vector search; go dedicated (Qdrant, Milvus, Weaviate, Pinecone) when you have very many vectors.</p>
    </div>
    <div class="block"><h3 class="block-title">🗺️ Maps & 📜 ledgers</h3>
      <div class="grid g2">
        <div class="card"><h4>🗺️ Geospatial</h4><p>“Ice cream within 500 m” needs a 2-D index: <b>R-tree</b>, geohash, S2 or H3 cells (hexagons). <b>PostGIS</b> is the champion; MongoDB, Redis, Aerospike and Elasticsearch know the basics.</p></div>
        <div class="card"><h4>📜 Ledger / immutable</h4><p>Nothing is ever changed; each entry seals the one before with a hash, so cheating shows. For audits. (Double-entry bookkeeping in Postgres usually does the job.)</p></div>
      </div>
    </div>
    ${quiz([
      { q: "“Show photos that look like this one.”", opts: ["Vector", "Time-series", "Key-value"], ok: 0, why: "Nearest neighbours of an embedding." },
      { q: "Find every recipe containing “honey” but not “nuts”, best match first.", opts: ["Graph", "Search engine"], ok: 1, why: "Inverted index + ranking." },
      { q: "Should Elasticsearch be the only home of your orders?", opts: ["Yes", "No, keep the truth in a main database and sync"], ok: 1, why: "It's a wonderful index, not a safe." },
    ])}
    ${recap(["Graph = connections, time-series = change over time, search = words, vector = meaning, geo = places.", "Keep one source of truth and feed the specialists from it.", "Postgres extensions cover small and medium cases of nearly all of them."])}`,
  });

  DB.add({
    id: "analytics", part: "zoo", level: 3, minutes: 20,
    title: "Analytics, warehouses & lakes",
    tag: "From running the shop to understanding the shop: adding up billions of rows before your tea gets cold.",
    html: () => `
    <div class="split">
      <div>
        <p>Boss: “Which snack sells best on rainy Tuesdays?” That question reads <b>everything</b>. Run it on the shop's live database and the tills freeze.</p>
        <p>So we copy the data into a second kind of database, made for giant sweeps: a <b>data warehouse</b>. Its secret is storing <span class="hl">columns together instead of rows</span>.</p>
      </div>
      ${stage("analytics", "Rows vs columns", "ask for an average")}
    </div>
    <div class="block"><h3 class="block-title">🥞 Why columns win here</h3>
      ${flips([
        { e: "🎯", t: "Read only what you need", c: "var(--n-orange)", back: "<p>50 columns in the table, 2 in the question → 96% of the disk is never touched.</p>" },
        { e: "🗜️", t: "Squeeze", c: "var(--n-green)", back: "<p>“Oakville” a million times in a row becomes “Oakville × 1,000,000”. Often 5-10× smaller.</p>" },
        { e: "🚄", t: "Vectorised", c: "var(--n-blue)", back: "<p>The CPU adds whole <b>batches</b> of numbers at once (SIMD) instead of row after row.</p>" },
        { e: "⏭️", t: "Skip blocks", c: "var(--n-purple)", back: "<p>Each block knows its min and max. “price &gt; 100”? Block max is 40: skip!</p>" },
      ], "g4")}
      ${bars([{ label: "Row store", v: 100, text: "reads 400 GB", c: "var(--red)" }, { label: "Column store", v: 6, text: "2 GB", c: "var(--green)" }], "An average over one column of a wide, billion-row table (illustration). But fetch or change <b>one</b> row, and the row store wins.")}
    </div>
    <div class="block"><h3 class="block-title">⭐ The star schema</h3>
      ${sketch(820, 320, `
        <rect x="310" y="110" width="200" height="104" rx="14" class="ink f-yellow"/><text x="410" y="138" text-anchor="middle" class="on-n">⭐ fact_sales</text><text x="410" y="162" text-anchor="middle" class="small on-n">date_id, snack_id, shop_id…</text><text x="410" y="190" text-anchor="middle" class="code on-n">qty, amount</text>
        ${[[40, 20, "orange", "📅 dim_date", "day, month, holiday?"], [580, 20, "green", "🍯 dim_snack", "name, kind, brand"], [40, 230, "blue", "🏪 dim_shop", "town, region"], [580, 230, "pink", "🐻 dim_customer", "species, age group"]].map(([x, y, c, t, s]) => `<rect x="${x}" y="${y}" width="200" height="68" rx="12" class="ink f-${c}"/><text x="${x + 100}" y="${y + 28}" text-anchor="middle" class="on-n">${t}</text><text x="${x + 100}" y="${y + 52}" text-anchor="middle" class="small on-n">${s}</text><path d="M${x < 300 ? x + 204 : x - 4} ${y + 34} L ${x < 300 ? 306 : 514} ${y < 100 ? 130 : 194}" class="ink" marker-end="url(#arr)"/>`).join("")}`, "<b>Facts</b> (what happened, with numbers) in the middle, <b>dimensions</b> (who, what, where, when) around it.")}
      <p><b>Slowly changing dimensions:</b> Bruno moves from Oakville to Pinewood. Keep <b>both</b> rows with valid-from/valid-to dates (“type 2”), so last year's sales still count for Oakville.</p>
    </div>
    <div class="block"><h3 class="block-title">🚚 Getting the data there</h3>
      ${flow([{ e: "🛒", t: "Shop database", s: "Postgres, MongoDB…" }, { e: "📡", t: "CDC or batch", s: "Debezium, Fivetran, Airbyte", c: "var(--n-pink)" }, { e: "🏞️", t: "Raw copy", c: "var(--n-teal)" }, { e: "🧼", t: "Clean & model", s: "dbt, SQL, Spark", c: "var(--n-orange)" }, { e: "📊", t: "Dashboards & AI", c: "var(--n-green)" }])}
      ${term([
        ["ETL", "Extract, <b>transform</b>, load: clean before storing.", "var(--n-orange)"],
        ["ELT", "Load raw first, transform inside the warehouse. Today's favourite.", "var(--n-green)"],
        ["CDC", "Change data capture: stream every insert/update from the database's log.", "var(--n-pink)"],
        ["Warehouse", "Tidy tables, SQL: Snowflake, BigQuery, Redshift, ClickHouse.", "var(--n-blue)"],
        ["Data lake", "Files of any kind in cheap object storage (S3). Without care: a data <b>swamp</b>.", "var(--n-teal)"],
        ["Lakehouse", "Lake files (<b>Parquet</b>) + a table layer (<b>Iceberg</b>, Delta) = transactions and SQL on files.", "var(--n-purple)"],
        ["Medallion", "🥉 raw → 🥈 cleaned → 🥇 ready for the boss.", "var(--n-yellow)"],
        ["HTAP", "One database for both jobs: TiDB, SingleStore.", "var(--n-red)"],
      ])}
    </div>
    <div class="block"><h3 class="block-title">🧼 Can you trust the number?</h3>
      <p>The dashboard says Hazel sold <b>minus four</b> pies. A wrong number that looks right is worse than no number. Looking after data so people can believe it is called <b>data quality</b> and <b>data governance</b>.</p>
      ${flips([
        { e: "⏰", t: "Fresh?", s: "is it today's?", c: "var(--n-orange)", back: "<p>Newest row older than 2 hours → ring the bell. The most common fault: a job quietly stopped.</p>" },
        { e: "🧩", t: "Complete?", s: "is anything missing?", c: "var(--n-blue)", back: "<p>Compare counts with the source: 10,000 orders there, 9,200 here?</p>" },
        { e: "👯", t: "Unique?", s: "counted twice?", c: "var(--n-pink)", back: "<p>A retry loaded Monday twice, and sales doubled. Check that each key appears once.</p>" },
        { e: "📏", t: "Sensible?", s: "can that be true?", c: "var(--n-green)", back: "<p>No negative amounts, no birthdays in the future, only known countries.</p>" },
      ], "g4")}
      ${code({ lang: "sql", title: "checks: each must return 0 rows" })`
        SELECT order_id FROM fact_sales GROUP BY order_id, snack_id HAVING count(*) > 1;         -- doubles
        SELECT * FROM fact_sales WHERE qty <= 0 OR amount < 0;                                    -- nonsense
        SELECT f.snack_id FROM fact_sales f LEFT JOIN dim_snack s USING (snack_id) WHERE s.snack_id IS NULL;  -- orphans`}
      <h4>🗺️ Where did this number come from? (lineage)</h4>
      ${flow([{ e: "🛒", t: "orders", s: "shop app" }, { e: "📡", t: "raw_orders", s: "copied hourly", c: "var(--n-teal)" }, { e: "🧼", t: "fact_sales", s: "cleaned", c: "var(--n-orange)" }, { e: "📊", t: "“Pies sold”", s: "dashboard", c: "var(--n-green)" }], "Read it backwards when a number is wrong, and forwards before you change a table: who will notice?")}
      ${term([
        ["Owner", "Every table has a <b>name of a person or team</b> on it. No owner = nobody fixes it.", "var(--n-yellow)"],
        ["Data catalog", "The library's card index: which tables exist, what each column means, who may see it.", "var(--n-blue)"],
        ["Data contract", "A promise from the shop team: “these columns stay, and we warn you before changing them.”", "var(--n-pink)"],
        ["Retention", "How long do we keep it? Personal data also has an <b>expiry date</b> ({{ch:encryption}}).", "var(--n-green)"],
      ])}
    </div>
    <div class="block"><h3 class="block-title">🦆 Try it today: DuckDB</h3>
      <div class="split"><div>${code({ lang: "sql", title: "DuckDB: “SQLite for analytics”" })`
        SELECT kind, round(avg(price), 2) AS avg_price, count(*)
        FROM 'sales_2026_*.parquet'          -- files! no import needed
        GROUP BY ALL ORDER BY avg_price DESC;`}</div>
      <div class="note"><h4>🧭 Which when?</h4><p>GBs on a laptop: <b>DuckDB</b>. Live dashboards over billions of events: <b>ClickHouse</b>. No servers, SQL for the whole company: <b>BigQuery / Snowflake</b>. Small shop: a <b>read replica of Postgres</b> is enough!</p></div></div>
    </div>
    ${quiz([
      { q: "Average price over a billion rows. Best layout?", opts: ["Columns together", "Rows together"], ok: 0, why: "Only one column is read." },
      { q: "Why not run the boss's report on the live shop database?", opts: ["It competes with customers for disk, CPU and cache", "The boss might see prices"], ok: 0, why: "At least use a replica." },
    ])}
    ${recap(["OLAP databases store columns: less to read, easy to squeeze.", "Star schema: facts in the middle, dimensions around.", "ELT + CDC feed warehouses, lakes and lakehouses.", "Keep heavy reports away from the live database.", "Check that data is fresh, complete, unique and sensible, and give every table an owner."])}`,
  });

  DB.add({
    id: "choosing", part: "zoo", level: 2, minutes: 12,
    title: "Choosing the right one",
    tag: "Five questions, one honest default, and a wizard who answers back.",
    html: () => `
    <div class="split">
      <div>
        <p>There are hundreds of databases, and every one's web page says it's the best. Take a breath and ask <b>five questions</b>:</p>
        ${steps(["What <b>shape</b> is the data, and how connected?", "Which <b>questions</b> will I ask most? (Write down the top five!)", "How <b>much</b>: rows, reads/s, writes/s, in two years?", "How bad is it if an answer is <b>old</b>, or a write is <b>lost</b>?", "Who will <b>run</b> it at 3 a.m.? What does my team already know?"])}
      </div>
      ${stage("choosing", "The signpost", "ask the signpost")}
    </div>
    ${lab("chooser", "The database wizard", "Answer two or three questions")}
    <div class="block"><div class="note green"><h4>🐘 The honest default</h4><p><b>Start with PostgreSQL</b> (or MySQL, if your team knows it). It handles tables, JSON, search, maps, queues and vectors well enough for most products. Add a special database only when you can <b>name the number</b> that Postgres can't reach.</p></div></div>
    <div class="block"><h3 class="block-title">🗒️ The big comparison</h3>
      ${table(["Database", "Shape", "Any question?", "Transactions", "Scale-out writes", "Typical answer", "Superb at"], [
        ["🐘 PostgreSQL", "tables + JSON", { t: "yes", c: "yes" }, { t: "full", c: "yes" }, { t: "add-on", c: "mid" }, "~1 ms", "nearly everything"],
        ["🐬 MySQL", "tables", { t: "yes", c: "yes" }, { t: "full", c: "yes" }, { t: "Vitess", c: "mid" }, "~1 ms", "web apps"],
        ["🌍 CockroachDB / Spanner", "tables", { t: "yes", c: "yes" }, { t: "full, distributed", c: "yes" }, { t: "built in", c: "yes" }, "5-100+ ms writes", "global correctness"],
        ["🍃 MongoDB", "documents", { t: "mostly", c: "mid" }, { t: "yes", c: "yes" }, { t: "built in", c: "yes" }, "~1 ms", "flexible objects"],
        ["🚀 Aerospike", "key → bins", { t: "by key", c: "no" }, { t: "record; multi in SC mode", c: "mid" }, { t: "built in", c: "yes" }, "&lt; 1 ms", "huge real-time look-ups"],
        ["🐙 ScyllaDB", "wide rows", { t: "planned ones", c: "no" }, { t: "per partition / LWT", c: "mid" }, { t: "built in", c: "yes" }, "~1 ms", "endless writes"],
        ["🟥 Redis / Valkey", "structures", { t: "by key", c: "no" }, { t: "scripts", c: "mid" }, { t: "cluster", c: "yes" }, "~0.2 ms", "cache, counters"],
        ["☁️ DynamoDB", "key → item", { t: "planned ones", c: "no" }, { t: "up to 100 items", c: "mid" }, { t: "automatic", c: "yes" }, "single-digit ms", "no servers to run"],
        ["📊 ClickHouse", "columns", { t: "yes, big sums", c: "yes" }, { t: "minimal", c: "no" }, { t: "yes", c: "yes" }, "ms to seconds", "live analytics"],
      ])}
    </div>
    <div class="block"><h3 class="block-title">🧺 Polyglot persistence</h3>
      <p>Big systems use several databases, each for what it does best. But every extra one must be monitored, backed up, secured, upgraded and kept in sync. Spend your <b>“new technology” coins</b> carefully: you have about three.</p>
      ${flow([{ e: "🐘", t: "Postgres", s: "orders, money: the truth" }, { e: "🟥", t: "Redis", s: "sessions, cache", c: "var(--n-red)" }, { e: "🔤", t: "Elasticsearch", s: "the search box", c: "var(--n-yellow)" }, { e: "🪣", t: "S3", s: "pictures", c: "var(--n-blue)" }, { e: "📊", t: "ClickHouse", s: "reports", c: "var(--n-green)" }])}
      ${dodont(["Pick boring, well-known technology", "Test with <b>your</b> data and queries", "Check backups, monitoring, hiring, licence and price too", "Hide the database behind a small layer in your code"], ["Choose because a giant company uses it. You aren't (yet) a giant", "Trust benchmarks from the seller", "Store files and videos in the database: use object storage, keep the link", "Run 6 databases with 3 people"])}
    </div>
    ${quiz([
      { q: "New start-up, 3 developers, idea still changing weekly. Database?", opts: ["PostgreSQL", "Cassandra + Redis + Neo4j + Kafka"], ok: 0, why: "Flexible questions, one thing to run." },
      { q: "Where do 5 MB photos belong?", opts: ["In a table", "Object storage (S3); save the link in the table"], ok: 1, why: "Cheaper, quicker, and your backups stay small." },
    ])}
    ${recap(["Ask: shape, questions, size, consequences, people.", "Default to Postgres or MySQL.", "Add specialists when a number demands it, not because they're shiny."])}`,
  });
})();
