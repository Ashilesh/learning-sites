/* Part 8 · Pro skills (2) — patterns, case-study, stories, golden-rules */
(function () {
  const { stage, eli5, flips, table, quiz, recap, term, comic, flow, sketch, steps, seq, tabs, lab, dodont, stepper, cells, bars, checklist, deeper } = DB;

  DB.add({
    id: "patterns", part: "pro", level: 4, minutes: 18,
    title: "Patterns the pros use",
    tag: "Outbox, CDC, CQRS, event sourcing, idempotency keys and friends: famous recipes for famous problems.",
    html: () => `
    <div class="split">
      <div>
        <p>You save an order <b>and</b> must tell the kitchen. Save first, then send? A crash in between: no pie gets baked. Send first, then save? A pie for an order that doesn't exist!</p>
        <p>This is the <b>dual-write problem</b>: <span class="hl">two systems can't be changed in one transaction</span>. The <b>outbox</b> pattern solves it beautifully.</p>
      </div>
      ${stage("patterns", "The outbox", "order, crash, deliver")}
    </div>
    <div class="block"><h3 class="block-title">📤 Transactional outbox</h3>
      ${sql`
      BEGIN;
      INSERT INTO orders (id, animal_id, total) VALUES (77, 1, 34);
      INSERT INTO outbox (topic, payload) VALUES ('order.placed', '{"order": 77}');   -- same transaction!
      COMMIT;`}
      ${flow([{ e: "🧾", t: "orders + outbox", s: "saved together or not at all" }, { e: "🚚", t: "Relay", s: "polls the table, or reads the WAL (CDC)", c: "var(--n-orange)" }, { e: "📮", t: "Kafka / queue", c: "var(--n-purple)" }, { e: "🍳", t: "Kitchen", s: "may see it twice → be idempotent", c: "var(--n-green)" }])}
      <p>Delivery is <b>at least once</b>: after a crash a message may come again. So receivers must be <b>idempotent</b>: doing it twice = doing it once.</p>
    </div>
    <div class="block"><h3 class="block-title">🔂 Idempotency keys</h3>
      <div class="split"><div><p>The phone loses signal after “Pay”. Did it work? The app sends it again. Without protection, Bruno pays twice! So the app sends a <b>unique key</b> with each action, and the database remembers the ones it has seen.</p></div><div>${sql`
        INSERT INTO payments (idem_key, animal_id, amount)
        VALUES ('b7e1…', 1, 34)
        ON CONFLICT (idem_key) DO NOTHING;   -- second try: nothing happens`}</div></div>
    </div>
    <div class="block"><h3 class="block-title">🧰 The pattern shelf</h3>
      ${flips([
        { e: "📡", t: "CDC", s: "change data capture", c: "var(--n-orange)", back: "<p>Read the database's own log and stream each change to search, cache or warehouse. Tool: <b>Debezium</b>. No app code changes.</p>" },
        { e: "🪞", t: "CQRS", s: "split reading and writing", c: "var(--n-blue)", back: "<p>Write to a tidy model; build separate <b>read models</b> shaped for each screen. Slightly delayed, very quick.</p>" },
        { e: "📜", t: "Event sourcing", s: "store what happened", c: "var(--n-purple)", back: "<p>Keep events, not state: “+3 honey”, “−1 honey”. Full history and time travel. Harder queries; changing old event formats hurts.</p>" },
        { e: "📬", t: "Queue in the database", s: "SKIP LOCKED", c: "var(--n-green)", back: "<p>Good for thousands of jobs per second with no extra system ({{ch:locks-mvcc}}). Beyond that: a real queue.</p>" },
        { e: "🧵", t: "Saga", s: "steps with undo", c: "var(--n-pink)", back: "<p>For work across services ({{ch:distributed}}).</p>" },
        { e: "🏠", t: "Database per service", s: "microservices", c: "var(--n-teal)", back: "<p>Nobody reads another team's tables; ask its API. Freedom to change, but no joins across services.</p>" },
        { e: "🧮", t: "Counter shards", s: "one hot row", c: "var(--n-red)", back: "<p>A million likes on one row = a lock queue. Use 16 rows, add to a random one, and sum when reading.</p>" },
        { e: "🪦", t: "TTL & retention", s: "let go", c: "var(--n-yellow)", back: "<p>Decide the day data is born when it dies. Drop partitions or use TTL indexes.</p>" },
        { e: "🌿", t: "Strangler fig", s: "replace slowly", c: "var(--n-green)", back: "<p>Grow the new system around the old one, table by table, until the old one can be removed.</p>" },
      ])}
    </div>
    <div class="block"><h3 class="block-title">🚨 Anti-patterns</h3>
      ${table(["Smell", "Why it hurts", "Better"], [
        ["🏚️ One database shared by ten services", "nobody dares to change a column", "own your tables, share through APIs or events"],
        ["🗑️ “God table” with 200 columns", "locks, width, confusion", "split by topic"],
        ["🎛️ EAV: (entity, attribute, value)", "no types, monster joins", "JSONB or real columns"],
        ["🧱 All logic in triggers", "invisible, hard to test", "app code + constraints"],
        ["📁 Files inside the database", "huge backups, cold caches", "object storage + link"],
        ["♻️ Polling every 100 ms", "constant load for nothing", "LISTEN/NOTIFY, CDC, change streams"],
      ])}
    </div>
    ${quiz([
      { q: "Save to the database <b>and</b> send an event, safely. Use…", opts: ["the outbox", "a try/catch"], ok: 0, why: "One transaction, one truth; a relay delivers." },
      { q: "The relay crashed and sent message 77 twice. Who handles that?", opts: ["An idempotent receiver", "Nobody"], ok: 0, why: "“Already seen 77? Skip.”" },
    ])}
    ${recap(["Outbox = order and message in one transaction.", "Idempotency keys make retries harmless.", "CDC feeds other systems from the log; CQRS shapes data for reading.", "Use patterns when you feel the pain, not before."])}
    ${deeper([["Kafka Sketchbook", "../kafka/index.html"], ["System Design Sketchbook", "../System%20Design/index.html"]])}`,
  });

  DB.add({
    id: "case-study", part: "pro", level: 3, minutes: 20,
    title: "The Acorn Shop: from 1 to 100 million",
    tag: "One design growing up, stage by stage. Everything in this book, used at the right moment.",
    html: () => `
    <div class="split">
      <div>
        <p>Let's put it all together. Same shop, six stages. At each one, ask: <b>what hurts now?</b> Fix <b>that</b>, and nothing else.</p>
        <p>Every stage is a perfectly good architecture for its size. <span class="hl">Most shops live happily ever after in stage 2 or 3.</span></p>
      </div>
      ${stage("case-study", "The town grows", "next stage")}
    </div>
    ${stepper({
      title: "Six stages of one shop",
      steps: [
        { note: "<h4>🌱 Stage 1 · 100 animals a day</h4><p><b>Design:</b> one app, one managed PostgreSQL, daily backups + PITR.</p><p><b>Care about:</b> tidy tables, foreign keys, parameters, migrations in Git. That's the part you can't easily fix later!</p>", html: flow([{ e: "📱", t: "App" }, { e: "🐘", t: "Postgres", c: "var(--n-blue)" }]) },
        { note: "<h4>🌿 Stage 2 · 10,000 a day: “the list page is slow”</h4><p><b>Found:</b> a missing index on <code>orders(animal_id, placed_at)</code> and an N+1 loop. 900 ms → 8 ms. Pictures move to object storage + CDN.</p><p><b>Added:</b> pg_stat_statements, a dashboard, a connection pool, one standby for failover.</p>", html: flow([{ e: "📱", t: "App ×3" }, { e: "🎫", t: "Pool", c: "var(--n-pink)" }, { e: "🐘", t: "Primary", c: "var(--n-blue)" }, { e: "👯", t: "Standby", c: "var(--n-green)" }]) },
        { note: "<h4>🌳 Stage 3 · 1 million a day: “the database sweats at lunch”</h4><p>90% of the work is reading the same 500 snacks. <b>Added:</b> Redis (cache-aside, TTL 5 min ± jitter), two read replicas for history pages, “read your own writes” by going to the primary for 5 s after a purchase.</p>", html: flow([{ e: "📱", t: "App ×20" }, { e: "🟥", t: "Redis", s: "95% hits", c: "var(--n-red)" }, { e: "🐘", t: "Primary", s: "writes", c: "var(--n-blue)" }, { e: "👯", t: "Replicas", s: "reads", c: "var(--n-green)" }]) },
        { note: "<h4>🏙️ Stage 4 · 10 million: “the orders table is a monster”</h4><p>3 TB. <b>Partition</b> orders by month, and archive after 2 years. Search box → search engine, fed by <b>CDC</b>. The boss's reports → ClickHouse. Kitchen messages → <b>outbox</b> + Kafka.</p>", html: flow([{ e: "🐘", t: "Postgres", s: "partitioned" }, { e: "📡", t: "CDC", c: "var(--n-pink)" }, { e: "🔤", t: "Search", c: "var(--n-yellow)" }, { e: "📊", t: "ClickHouse", c: "var(--n-teal)" }]) },
        { note: "<h4>🌆 Stage 5 · 50 million: “one primary can't write any faster”</h4><p>First move what doesn't belong there: click tracking (80% of the writes!) → <b>ScyllaDB</b>; visitor profiles for recommendations → <b>Aerospike</b>. Then <b>shard</b> orders by <code>customer_id</code>: 256 logical shards on 8 servers (Citus or your own router).</p>", html: flow([{ e: "🧭", t: "Router" }, { e: "🐘🐘", t: "8 × Postgres", s: "256 logical shards", c: "var(--n-blue)" }, { e: "🐙", t: "ScyllaDB", s: "clicks", c: "var(--n-purple)" }, { e: "🚀", t: "Aerospike", s: "profiles", c: "var(--n-red)" }]) },
        { note: "<h4>🌍 Stage 6 · 100 million, three continents</h4><p>Customers belong to a <b>home region</b> (law and speed!). Snacks and prices are replicated everywhere, read-only. Each region can live alone if a cable breaks. Only the global user-name list needs a strongly consistent store across regions.</p>", html: flow([{ e: "🌍", t: "EU", s: "EU customers" }, { e: "🌎", t: "Americas", c: "var(--n-green)" }, { e: "🌏", t: "Asia", c: "var(--n-orange)" }, { e: "🧷", t: "Global names", s: "Raft", c: "var(--n-purple)" }]) },
      ],
    })}
    <div class="block"><h3 class="block-title">📐 The core tables (stage 1, still right at stage 6)</h3>
      ${sql`
      CREATE TABLE customers (
        id uuid PRIMARY KEY DEFAULT uuidv7(),
        email text NOT NULL, name text NOT NULL, region text NOT NULL,
        created_at timestamptz NOT NULL DEFAULT now(), deleted_at timestamptz
      );
      CREATE UNIQUE INDEX customers_email ON customers (lower(email)) WHERE deleted_at IS NULL;

      CREATE TABLE orders (
        id uuid DEFAULT uuidv7(), customer_id uuid NOT NULL,
        status text NOT NULL CHECK (status IN ('new', 'paid', 'shipped', 'cancelled')),
        idem_key text NOT NULL, placed_at timestamptz NOT NULL DEFAULT now(),
        PRIMARY KEY (customer_id, id),               -- ready for sharding by customer
        UNIQUE (customer_id, idem_key)               -- no double payments
      );
      CREATE INDEX orders_recent ON orders (customer_id, placed_at DESC);
      CREATE INDEX orders_todo   ON orders (placed_at) WHERE status IN ('new', 'paid');   -- small & hot

      -- sell, safely: never below zero, even with 1,000 buyers at once
      UPDATE snacks SET stock = stock - $2 WHERE id = $1 AND stock >= $2 RETURNING stock;`}
    </div>
    <div class="block"><h3 class="block-title">🧠 Why these choices?</h3>
      ${table(["Choice", "Because", "Gave up"], [
        ["Start with one Postgres", "unknown questions, strong rules, small team", "nothing, at this size"],
        ["UUIDv7 ids", "can be made anywhere; sharding comes later", "8 extra bytes per id"],
        ["Cache with short TTL", "a 5-minute-old snack list is OK", "freshness (but stock is always checked in the DB)"],
        ["Shard by customer", "nearly every question is “my orders”", "“all orders of snack 4” → ask the warehouse"],
        ["Clicks in ScyllaDB", "huge writes, simple question, loss tolerable", "joins and ad-hoc SQL on them"],
        ["Home regions", "law, latency, independence", "moving a customer is a small project"],
      ])}
    </div>
    ${quiz([
      { q: "At stage 2 the list page took 900 ms. The fix was…", opts: ["sharding", "an index and one join instead of 100 queries"], ok: 1, why: "Cheap fixes first." },
      { q: "Why put click tracking elsewhere before sharding orders?", opts: ["It was 80% of the writes and needs no joins or strict rules", "Clicks are ugly"], ok: 0, why: "Moving it bought years of time." },
    ])}
    ${recap(["Grow in steps: fix what hurts now.", "Tables, keys and constraints from day one; clusters only when needed.", "Move out what doesn't belong before you split what does."])}`,
  });

  DB.add({
    id: "stories", part: "pro", level: 2, minutes: 14,
    title: "True stories from the museum",
    tag: "Real companies, real nights without sleep, and the lesson on the little brass plate.",
    html: () => `
    ${stage("stories", "The museum of incidents", "visit an exhibit")}
    <p>These are retold in short from what the companies themselves published. Nobody here was stupid. <b>Systems</b> failed, and telling the story openly helped everyone else.</p>
    <div class="museum">
      ${[
        ["2017", "🦊 GitLab: the wrong terminal", "var(--orange)", "Late at night, tired, fighting replication trouble, an engineer deletes the data folder on the <b>primary</b> instead of the replica. They stop it after seconds, but about 300 GB are gone. Five backup methods, and none works as hoped. A six-hour-old copy made by luck saves them. They <b>live-stream</b> the recovery.", "Test restores. Make production terminals look scary."],
        ["2018", "🐙 GitHub: 43 seconds", "var(--blue)", "A network link between two data centres drops for <b>43 seconds</b>. Automation promotes a new MySQL primary on the other coast. Now both sides have writes the other lacks. Putting it right takes <b>over 24 hours</b>.", "Failover across regions is dangerous. Put consistency before speed, and rehearse."],
        ["2017", "🍃 The MongoDB ransoms", "var(--green)", "Tens of thousands of databases open to the internet without a password. Robots copy or wipe them and leave a note: “pay us”. Many never had the data any more, even for those who paid.", "Never expose a database. Secure defaults matter."],
        ["2020", "🐱 The “Meow” attack", "var(--purple)", "A bot visits unprotected Elasticsearch and MongoDB servers and overwrites thousands of them with random letters plus the word <b>“meow”</b>. No ransom, no reason.", "If it's open, someone will find it. In hours."],
        ["2022", "💬 Discord: trillions of messages", "var(--pink)", "From MongoDB (2015) to Cassandra (2017) to <b>ScyllaDB</b> (2022). Busy channels made <b>hot partitions</b>, and garbage-collection pauses woke people up. With a Rust service that merges identical requests, 177 nodes became 72 and p99 reads fell to about 15 ms.", "Hot partitions need help in front of the database, too."],
        ["2021", "🧱 Notion: Postgres in 480 pieces", "var(--teal)", "One Postgres can't keep up: vacuum stalls and the wraparound monster is near. They shard by <b>workspace</b> into 480 logical shards on 32 servers, with double writing and dark reads before the switch.", "Choose the shard key from how people use the product. Don't wait for the last minute."],
        ["2020-24", "🎨 Figma: growing step by step", "var(--orange)", "First a bigger machine, then splitting table groups into separate databases, and only then horizontal sharding, with a small proxy that understands their SQL.", "Climb the ladder one step at a time."],
        ["2016", "🚕 Uber: from Postgres to MySQL", "var(--blue)", "They wrote that Postgres's way of updating every index on each change (write amplification) and its replication at the time didn't suit their <b>very</b> update-heavy load. Experts debated it for years.", "Know your engine's habits. The right answer depends on your workload."],
        ["2018", "🗄️ Basecamp & the full integer", "var(--red)", "An events table in Basecamp hit <b>2,147,483,647</b>, the last number a 32-bit id can hold. New rows were impossible and the app was read-only for almost five hours.", "bigint. Always bigint."],
      ].map(([y, t, c, s, l]) => `<div style="--c:${c}"><span class="yr">${y}</span><h4>${t}</h4><p>${s}</p><p class="l">💡 ${l}</p></div>`).join("")}
    </div>
    <div class="block"><h3 class="block-title">🧵 The red thread</h3>
      ${bars([{ label: "Untested backups", v: 90, c: "var(--red)", text: "in so many stories" }, { label: "Human + scary power", v: 80, c: "var(--orange)", text: "guard rails!" }, { label: "Failover surprises", v: 65, c: "var(--blue)", text: "rehearse" }, { label: "Limits nobody watched", v: 60, c: "var(--purple)", text: "ids, disk, wraparound" }, { label: "The database's fault", v: 12, c: "var(--green)", text: "rare" }], "A gut feeling drawn as bars, not a statistic.")}
    </div>
    <div class="block"><h3 class="block-title">📚 Read the originals</h3>
      <ul>
        <li><a href="https://about.gitlab.com/blog/postmortem-of-database-outage-of-january-31/">GitLab: Postmortem of database outage of January 31</a></li>
        <li><a href="https://github.blog/news-insights/company-news/oct21-post-incident-analysis/">GitHub: October 21 post-incident analysis</a></li>
        <li><a href="https://discord.com/blog/how-discord-stores-trillions-of-messages">Discord: How Discord stores trillions of messages</a></li>
        <li><a href="https://www.notion.com/blog/sharding-postgres-at-notion">Notion: Lessons learned from sharding Postgres</a></li>
        <li><a href="https://www.figma.com/blog/how-figmas-databases-team-lived-to-tell-the-scale/">Figma: How Figma's databases team lived to tell the scale</a></li>
        <li><a href="https://www.uber.com/blog/postgres-to-mysql-migration/">Uber: Why we switched from Postgres to MySQL</a></li>
      </ul>
    </div>
    ${quiz([
      { q: "What saved GitLab's data?", opts: ["One of the five official backups", "A copy made by hand six hours earlier"], ok: 1, why: "Luck. Don't plan with luck." },
      { q: "Highest number in a signed 32-bit id?", opts: ["About 2.1 billion", "About 2.1 million"], ok: 0, why: "Busy tables reach it. Use bigint." },
    ])}
    ${recap(["Test restores, rehearse failover, watch your limits.", "Put guard rails in front of powerful commands.", "Share your stories: blameless reviews make everyone better."])}
    ${deeper([["Tech Blog Stories", "../System%20Design/blogs.html"]])}`,
  });

  DB.add({
    id: "golden-rules", part: "pro", level: 2, minutes: 14,
    title: "Golden rules & the big checklist",
    tag: "The whole book on a few cards you can pin above your desk.",
    html: () => `
    ${stage("golden-rules", "The trophy shelf", "tap a trophy")}
    <div class="block"><h3 class="block-title">🥉 Easy wins for everyone</h3>
      <div class="grid g3">
        <div class="note"><h4>1. Primary key on every table</h4><p>bigint or UUIDv7.</p></div>
        <div class="note pink"><h4>2. Let the database say no</h4><p>NOT NULL, UNIQUE, CHECK, foreign keys.</p></div>
        <div class="note blue"><h4>3. Right types</h4><p>numeric money, timestamptz times.</p></div>
        <div class="note green"><h4>4. Always parameters</h4><p>Never glue text into SQL.</p></div>
        <div class="note purple"><h4>5. Index what you search</h4><p>And foreign keys. Then check with EXPLAIN.</p></div>
        <div class="note orange"><h4>6. Backups you've restored</h4><p>Otherwise they're wishes.</p></div>
      </div>
    </div>
    <div class="block"><h3 class="block-title">🥈 Good habits for growing apps</h3>
      ${steps(["Transactions short; no web calls inside; retry on 40001 and deadlock.", "Schema changes: in Git, small, expand → contract, with lock_timeout.", "A pool in front, timeouts everywhere, only the columns you need.", "One role per app, least privilege, private network, TLS.", "Watch p99, disk, lag, the oldest transaction and the last backup.", "Decide for all data how long it lives."])}
    </div>
    <div class="block"><h3 class="block-title">🥇 Wisdom for big systems</h3>
      ${flips([
        { e: "📐", t: "Model for your questions", c: "var(--n-orange)", back: "<p>Write the top queries down first. Especially for MongoDB, Aerospike and ScyllaDB.</p>" },
        { e: "🪜", t: "Climb the ladder slowly", c: "var(--n-blue)", back: "<p>Query → index → machine → pool → cache → replica → partition → shard.</p>" },
        { e: "🔑", t: "The shard key is forever", c: "var(--n-red)", back: "<p>Nearly. Many values, even, in every query.</p>" },
        { e: "🎚️", t: "Consistency per feature", c: "var(--n-purple)", back: "<p>Strict for money, relaxed for likes.</p>" },
        { e: "📜", t: "One source of truth", c: "var(--n-green)", back: "<p>Everything else (cache, search, warehouse) can be rebuilt from it.</p>" },
        { e: "💥", t: "Practise disasters", c: "var(--n-yellow)", back: "<p>Kill a node on purpose. Restore weekly. Boring nights are earned.</p>" },
      ])}
    </div>
    <div class="block"><h3 class="block-title">⚖️ Nothing is free: the trade-off table</h3>
      ${table(["You want more…", "You pay with…", "Chapter"], [
        ["🔍 read speed (indexes)", "slower writes, more space", "{{ch:indexes}}"],
        ["✍️ write speed (LSM)", "compaction, heavier reads", "{{ch:lsm}}"],
        ["⚡ speed (cache)", "stale data, invalidation bugs", "{{ch:caching}}"],
        ["🫧 isolation", "waiting and retries", "{{ch:isolation}}"],
        ["🧹 tidiness (normal forms)", "more joins", "{{ch:modelling}}"],
        ["🌍 scale (sharding)", "joins, transactions, sleep", "{{ch:sharding}}"],
        ["🛟 safety (sync replicas)", "latency on every write", "{{ch:replication}}"],
        ["🎨 flexibility (schemaless)", "checks in your code", "{{ch:nosql}}"],
        ["🔐 secrecy (column encryption)", "searching and sorting", "{{ch:encryption}}"],
      ])}
    </div>
    <div class="block"><h3 class="block-title">🚀 Ready for production?</h3>
      ${checklist("prod", ["Every table has a primary key, sensible types and constraints", "The top 10 queries were EXPLAINed with realistic data", "Foreign keys and common filters are indexed; unused indexes are gone", "Connections go through a pool; statement and idle timeouts are set", "PITR backups run; a restore was tested this month", "A standby exists; failover was practised", "Private network, TLS, least-privilege roles, no shared passwords", "All queries use parameters", "Migrations run from CI with lock_timeout", "Dashboards: latency, errors, saturation, lag, disk days left", "Alarms reach a human, and a runbook tells them what to do", "Personal data is mapped, limited in age, and deletable", "Someone knows what happens at 10× the traffic"])}
    </div>
    ${recap(["Constraints, types, parameters, indexes, backups: the big five.", "Measure before you change; change one thing at a time.", "Every gain has a price. Know what you're paying.", "Simple and boring wins."])}`,
  });
})();
