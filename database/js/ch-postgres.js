/* Part 5 · PostgreSQL — postgres, postgres-inside */
(function () {
  const { stage, eli5, flips, table, quiz, recap, term, comic, flow, sketch, steps, seq, tabs, lab, dodont, stepper, cells, bars, checklist } = DB;

  DB.add({
    id: "postgres", part: "nosql", level: 3, minutes: 20,
    title: "🐘 PostgreSQL: the elephant that never forgets",
    tag: "Free, strict, endlessly extendable. The database you should probably start with.",
    html: () => `
    <div class="split">
      <div>
        <p>PostgreSQL (“Postgres”) began at the University of California, Berkeley, in 1986 and has been open source since 1996. Nobody owns it; a worldwide community releases <b>one big version each autumn</b>. Version <b>19</b> arrived in November 2026.</p>
        <p>Its motto could be: <span class="hl">do it correctly, and let people add to it</span>. New types, index kinds, languages and even storage can be plugged in without changing the core.</p>
      </div>
      ${stage("postgres", "The elephant's office", "send a client in")}
    </div>
    <div class="block"><h3 class="block-title">🏢 Who works in the office?</h3>
      <p>Postgres is a family of <b>processes</b>, not one program with many threads. Each visitor gets a <b>personal clerk</b>.</p>
      ${sketch(860, 400, `
        <rect x="16" y="26" width="120" height="54" rx="12" class="ink f-yellow"/><text x="76" y="59" text-anchor="middle" class="on-n">📱 client 1</text><rect x="16" y="96" width="120" height="54" rx="12" class="ink f-yellow"/><text x="76" y="129" text-anchor="middle" class="on-n">📱 client 2</text>
        <rect x="200" y="14" width="150" height="46" rx="12" class="ink f-purple"/><text x="275" y="43" text-anchor="middle" class="on-n">🚪 postmaster</text><text x="366" y="36" class="small">opens the door and forks…</text>
        <rect x="200" y="76" width="150" height="40" rx="10" class="ink f-pink"/><text x="275" y="102" text-anchor="middle" class="on-n">👩‍💼 backend 1</text><rect x="200" y="126" width="150" height="40" rx="10" class="ink f-pink"/><text x="275" y="152" text-anchor="middle" class="on-n">👨‍💼 backend 2</text>
        <path d="M138 54 C 165 60 170 90 194 95" class="ink s-accent" marker-end="url(#arrA)"/><path d="M138 123 L194 144" class="ink s-accent" marker-end="url(#arrA)"/>
        <rect x="200" y="196" width="640" height="76" rx="16" class="ink f-green"/><text x="225" y="222" class="on-n">🧠 shared memory</text>${[["shared_buffers (pages)", 226, 230], ["WAL buffers", 470, 130], ["lock table", 614, 100], ["commit log", 728, 100]].map(([t, x, w]) => `<rect x="${x}" y="230" width="${w}" height="32" rx="8" class="ink f-card"/><text x="${x + w / 2}" y="251" text-anchor="middle" class="small">${t}</text>`).join("")}
        <path d="M275 168 V 192" class="ink" marker-end="url(#arr)"/>
        ${[["🖊️ WAL writer", 400], ["🧺 checkpointer", 550], ["🧹 autovacuum", 700]].map(([t, x], i) => `<rect x="${x}" y="86" width="140" height="44" rx="10" class="ink f-${["orange", "blue", "teal"][i]}"/><text x="${x + 70}" y="114" text-anchor="middle" class="on-n small">${t}</text><path d="M${x + 70} 132 V192" class="dash"/>`).join("")}
        ${[["📓 WAL files", 400, "orange"], ["📄 table & index files", 550, "yellow"]].map(([t, x, c], i) => `<rect x="${x}" y="318" width="${i ? 200 : 140}" height="56" rx="12" class="ink f-${c}"/><text x="${x + (i ? 100 : 70)}" y="352" text-anchor="middle" class="on-n small">${t}</text><path d="M${x + 70} 274 V314" class="ink" marker-end="url(#arr)"/>`).join("")}`, "Because each connection is a whole process, thousands of idle clients are costly. Put a pooler like <b>PgBouncer</b> in front.")}
    </div>
    <div class="block"><h3 class="block-title">🎒 What's in the backpack?</h3>
      ${flips([
        { e: "🧬", t: "Rich types", c: "var(--n-blue)", back: "<p>Arrays, ranges, UUID, IP addresses, enums, geometric shapes, JSONB, and your own.</p>" },
        { e: "📦", t: "JSONB", c: "var(--n-green)", back: "<p>Binary JSON you can query and <b>index</b>. A document database inside your relational one.</p>" },
        { e: "🧰", t: "Every index", c: "var(--n-orange)", back: "<p>B-tree, hash, GIN, GiST, SP-GiST, BRIN ({{ch:index-types}}).</p>" },
        { e: "🧩", t: "Extensions", c: "var(--n-purple)", back: "<p><b>PostGIS</b> maps, <b>pgvector</b> AI search, <b>TimescaleDB</b> time-series, <b>Citus</b> sharding, <b>pg_cron</b> jobs…</p>" },
        { e: "⚛️", t: "Transactional DDL", c: "var(--n-pink)", back: "<p>Even <code>CREATE TABLE</code> and <code>ALTER</code> can be rolled back! Migrations are all-or-nothing.</p>" },
        { e: "🔭", t: "Foreign data", c: "var(--n-teal)", back: "<p>Query another Postgres, MySQL or a CSV file as if it were a local table (FDW).</p>" },
        { e: "🛡️", t: "Row-level security", c: "var(--n-red)", back: "<p>“You may see only your own rows”, enforced by the database ({{ch:access}}).</p>" },
        { e: "📣", t: "LISTEN / NOTIFY", c: "var(--n-yellow)", back: "<p>Tiny built-in messaging: “psst, a new order!”</p>" },
      ], "g4")}
    </div>
    <div class="block"><h3 class="block-title">✍️ Postgres flavours worth knowing</h3>
      ${tabs([
        { label: "📦 JSONB", html: sql`
          CREATE TABLE snacks (id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
                               name text NOT NULL, price numeric(8,2), attrs jsonb DEFAULT '{}');
          INSERT INTO snacks (name, price, attrs)
          VALUES ('berry pie', 7, '{"vegan": true, "slices": 8, "tags": ["fruit"]}');

          SELECT name, attrs->>'slices' AS slices       -- ->> gives text
          FROM snacks WHERE attrs @> '{"vegan": true}'; -- "contains", can use GIN` },
        { label: "🧮 DISTINCT ON", html: sql`
          -- latest order of every animal, the short Postgres way
          SELECT DISTINCT ON (animal_id) *
          FROM orders ORDER BY animal_id, placed_at DESC;` },
        { label: "↩️ RETURNING", html: sql`
          DELETE FROM jobs WHERE id = (
            SELECT id FROM jobs ORDER BY id LIMIT 1 FOR UPDATE SKIP LOCKED
          ) RETURNING *;       -- take one job and see it, in one step` },
        { label: "📅 generate_series", html: sql`
          -- every day of the month, even days without orders
          SELECT d::date, count(o.id)
          FROM generate_series('2026-11-01', '2026-11-30', interval '1 day') d
          LEFT JOIN orders o ON o.day = d::date GROUP BY d ORDER BY d;` },
        { label: "🧲 Vectors", html: sql`
          CREATE EXTENSION vector;
          ALTER TABLE recipes ADD COLUMN meaning vector(1536);
          CREATE INDEX ON recipes USING hnsw (meaning vector_cosine_ops);
          SELECT title FROM recipes ORDER BY meaning <=> $1 LIMIT 5;  -- 5 most similar` },
      ])}
    </div>
    <div class="block"><h3 class="block-title">👯 Copies and growth</h3>
      ${table(["Need", "Postgres answer"], [
        ["Hot spare / read replicas", "<b>Streaming replication</b> (physical), sync or async per transaction"],
        ["Copy a few tables, upgrade with little downtime", "<b>Logical replication</b> (publications & subscriptions)"],
        ["Automatic failover", "<b>Patroni</b>, pg_auto_failover, CloudNativePG on Kubernetes, or a managed cloud"],
        ["Huge tables", "Declarative partitioning ({{ch:partitioning}})"],
        ["Sharding", "<b>Citus</b>, or move to YugabyteDB / CockroachDB"],
        ["Rewind to any second", "Base backup + WAL archive: <b>pgBackRest</b>, Barman, WAL-G"],
      ])}
      <div class="note teal"><h4>🗞️ News from recent versions</h4><p><b>18</b> (2025): asynchronous I/O for faster reads, <code>uuidv7()</code> built in, skip scan, statistics kept after upgrade. <b>19</b> (2026): <code>REPACK CONCURRENTLY</code> to rebuild bloated tables online, <code>WAIT FOR LSN</code> for read-your-writes on replicas, parallel autovacuum of indexes, sequences in logical replication.</p></div>
    </div>
    <div class="block"><h3 class="block-title">⚖️ Love it / watch out</h3>
      ${dodont(["General apps of nearly every kind and size up to several TB", "Complex questions, reports, strict rules", "Mixed needs: JSON + search + geo + vectors in one place"], ["Opening thousands of direct connections: use a pooler", "Leaving transactions open (bloat! next chapter)", "Expecting automatic multi-machine <b>writes</b>: one primary takes them all", "Using it as a cache for things you'd happily lose"])}
    </div>
    ${quiz([
      { q: "What does each client connection get in Postgres?", opts: ["Its own process", "A thread"], ok: 0, why: "Solid isolation, but heavy. Hence poolers." },
      { q: "You want AI similarity search in Postgres.", opts: ["Impossible", "The pgvector extension"], ok: 1, why: "Extensions are its superpower." },
    ])}
    ${recap(["Free, community-owned, strict, extendable.", "One process per connection + shared memory + background helpers.", "JSONB, rich indexes and extensions let it play many roles.", "One primary for writes, replicas for reads and safety."])}`,
  });

  DB.add({
    id: "postgres-inside", part: "nosql", level: 4, minutes: 22,
    title: "🐘 Postgres inside out",
    tag: "Tuple headers, HOT updates, vacuum, the wraparound monster, TOAST and the settings that matter.",
    html: () => `
    <div class="split">
      <div>
        <p>Now we put on overalls and crawl inside. The one idea that explains almost everything odd about Postgres:</p>
        <p style="font-size:1.15rem"><span class="hl">An UPDATE never changes a row. It writes a new version and leaves the old one behind.</span></p>
        <p>From that follow MVCC without waiting, instant rollbacks (just ignore the new version)… and the need for a <b>vacuum cleaner</b>.</p>
      </div>
      ${stage("postgres-inside", "Dead rows & the vacuum", "update, then clean")}
    </div>
    <div class="block"><h3 class="block-title">🏷️ The label on every row</h3>
      ${cells([{ label: "one row (“tuple”)", cells: [{ v: "xmin", s: "born in txn", c: "var(--n-green)" }, { v: "xmax", s: "died in txn", c: "var(--n-red)" }, { v: "ctid", s: "address / next version", c: "var(--n-yellow)" }, { v: "flags", s: "hints, HOT…", c: "var(--n-purple)" }, { v: "NULL bitmap", s: "which are empty", c: "var(--n-blue)" }, { v: "id=4 | honey jar | 9.00", s: "your data", w: 4, c: "var(--n-orange)" }] }], "About 23 bytes of label + a 4-byte pointer per row. Lots of tiny rows = lots of labels!")}
      ${code({ lang: "sql", title: "peek for yourself: hidden columns", out: " ctid  | xmin | xmax |   name    | price\n-------+------+------+-----------+-------\n (0,7) | 1042 |    0 | honey jar |  9.00" })`SELECT ctid, xmin, xmax, name, price FROM snacks WHERE id = 4;`}
      <p>A row is visible to you if <code>xmin</code> was committed before your snapshot and <code>xmax</code> wasn't. Try it in the MVCC lab of {{ch:locks-mvcc}}.</p>
    </div>
    <div class="block"><h3 class="block-title">🔥 HOT updates</h3>
      <div class="split">
        <div><p>A new version has a new address, so <b>every index</b> should be told. Ouch! The shortcut: if no indexed column changed <b>and</b> there's room in the same page, Postgres chains old → new inside the page. Indexes stay untouched. That's a <b>Heap-Only Tuple</b> update.</p></div>
        <div class="card"><h4>🎁 Help it happen</h4><ul><li>Don't index columns that change all the time (<code>last_seen</code>, counters).</li><li>Leave space in pages: <code>ALTER TABLE snacks SET (fillfactor = 85);</code></li></ul></div>
      </div>
    </div>
    <div class="block"><h3 class="block-title">🧹 VACUUM: the most important cleaner in town</h3>
      ${table(["Command", "Does", "Blocks people?"], [
        ["<code>VACUUM</code>", "Marks dead rows' space as <b>reusable</b>, updates the visibility map", { t: "No", c: "yes" }],
        ["autovacuum", "Does that by itself when about 20% of a table is dead. <b>Never turn it off!</b>", { t: "No", c: "yes" }],
        ["<code>ANALYZE</code>", "Refreshes the planner's statistics", { t: "No", c: "yes" }],
        ["<code>VACUUM FULL</code>", "Rewrites the table, gives space back to the OS", { t: "Yes, completely!", c: "no" }],
        ["<code>REPACK (CONCURRENTLY)</code> (v19), pg_repack", "Same result while people keep working", { t: "Only a blink", c: "yes" }],
      ])}
      ${sql`
      -- who is bloated, and who is stopping the cleaner?
      SELECT relname, n_dead_tup, n_live_tup, last_autovacuum FROM pg_stat_user_tables ORDER BY n_dead_tup DESC LIMIT 5;
      SELECT pid, state, now() - xact_start AS open_for, query FROM pg_stat_activity
      WHERE xact_start IS NOT NULL ORDER BY xact_start LIMIT 5;
      ALTER TABLE orders SET (autovacuum_vacuum_scale_factor = 0.02);  -- big table? clean at 2%, not 20%`}
      <div class="note red"><h4>🌀 The wraparound monster</h4><p>Transaction numbers are 32-bit: about 4 billion, going round like a clock, with 2 billion “past” and 2 billion “future”. If a row is never <b>frozen</b>, one day the past would look like the future! Vacuum freezes old rows so this never happens. If it can't keep up, Postgres eventually <b>refuses writes</b> to protect you. Watch <code>age(datfrozenxid)</code>.</p></div>
    </div>
    <div class="block"><h3 class="block-title">🍞 TOAST: big slices</h3>
      <p>A row must fit in an 8 KB page. A value over about 2 KB is <b>compressed</b>, and if it's still big, cut into chunks and kept in a side table. (<b>T</b>he <b>O</b>versized-<b>A</b>ttribute <b>S</b>torage <b>T</b>echnique. Really!) So <code>SELECT *</code> with a fat JSON column quietly does lots of extra reads: ask only for the columns you need.</p>
    </div>
    <div class="block"><h3 class="block-title">🔎 Index-only scans and the visibility map</h3>
      <p>Indexes don't know whether a row version is alive, so Postgres normally peeks at the table. Vacuum keeps a tiny <b>visibility map</b>: “everything in this page is visible to all”. Then the peek can be skipped. One more reason to love vacuum.</p>
    </div>
    <div class="block"><h3 class="block-title">🎛️ The dozen settings that matter</h3>
      ${table(["Setting", "Starting point (dedicated server)", "Why"], [
        ["<code>shared_buffers</code>", "25% of RAM", "Postgres's own page cache; the OS caches too"],
        ["<code>effective_cache_size</code>", "50-75% of RAM", "a hint for the planner, uses no memory"],
        ["<code>work_mem</code>", "4-64 MB", "per <b>sort or hash</b>, per query, per worker! 100 clients × 4 sorts adds up"],
        ["<code>maintenance_work_mem</code>", "0.5-2 GB", "faster vacuum and index builds"],
        ["<code>max_connections</code>", "100-300 + a pooler", "each one is a process"],
        ["<code>random_page_cost</code>", "1.1 on SSD", "the default 4 is for spinning disks"],
        ["<code>max_wal_size</code>", "4-32 GB", "fewer, smoother checkpoints"],
        ["<code>idle_in_transaction_session_timeout</code>", "1-5 min", "kicks out sleepy transactions"],
        ["<code>statement_timeout</code>", "e.g. 30 s for the app's role", "no runaway queries"],
        ["<code>lock_timeout</code>", "a few seconds in migrations", "don't queue the whole shop behind you"],
        ["<code>log_min_duration_statement</code>", "500 ms", "writes slow queries down"],
        ["<code>shared_preload_libraries</code>", "pg_stat_statements", "the best detective tool there is"],
      ])}
    </div>
    <div class="block"><h3 class="block-title">🎫 PgBouncer modes</h3>
      <div class="grid g3">
        <div class="card"><h4>Session</h4><p>One server line per client until it hangs up. Everything works, little saving.</p></div>
        <div class="card c-top" style="border-top-color:var(--green)"><h4>⭐ Transaction</h4><p>Line borrowed for <b>one transaction</b>. Thousands of clients on 30 lines. Session features (<code>SET</code>, advisory locks, LISTEN) don't carry over.</p></div>
        <div class="card"><h4>Statement</h4><p>Borrowed for a single statement. No multi-step transactions.</p></div>
      </div>
    </div>
    ${quiz([
      { q: "You UPDATE every row of a 10 GB table once. Its size becomes roughly…", opts: ["10 GB", "20 GB"], ok: 1, why: "New versions next to the old ones. Vacuum lets the space be reused, but the file stays large." },
      { q: "Bloat keeps growing although autovacuum runs. Prime suspect?", opts: ["A transaction open for hours", "Too many indexes"], ok: 0, why: "(Or an abandoned replication slot.) Vacuum can't remove what an old snapshot may still see." },
      { q: "Best way to let 5,000 web clients use Postgres?", opts: ["max_connections = 5000", "PgBouncer in transaction mode"], ok: 1, why: "Few real connections, many happy clients." },
    ])}
    ${recap(["UPDATE = new version + old one left behind; xmin/xmax decide who sees what.", "Vacuum reclaims space, freezes old rows, and enables index-only scans. Never disable it.", "HOT updates avoid touching indexes; TOAST stores big values aside.", "Pool connections, set timeouts, and turn on pg_stat_statements on day one."])}`,
  });
})();
