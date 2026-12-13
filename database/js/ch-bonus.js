/* Bonus — cheat-sheet, glossary, big-quiz */
(function () {
  const { table, quiz, stage, term, deeper, recap, tabs } = DB;

  DB.add({
    id: "cheat-sheet", part: "bonus", num: null, level: 1, minutes: 5,
    title: "Cheat sheet",
    tag: "One page to keep beside your keyboard.",
    html: () => `
    <div class="grid g2">
      <div><h3>📋 SQL</h3>${sql`
        SELECT a, count(*) FROM t
        JOIN u ON u.id = t.u_id
        WHERE b > 5 AND c IS NOT NULL
        GROUP BY a HAVING count(*) > 1
        ORDER BY 2 DESC LIMIT 10;

        INSERT INTO t (a, b) VALUES (1, 2)
          ON CONFLICT (a) DO UPDATE SET b = excluded.b
          RETURNING id;
        UPDATE t SET b = b + 1 WHERE id = 7;
        DELETE FROM t WHERE id = 7;

        WITH x AS (SELECT …) SELECT * FROM x;
        row_number() OVER (PARTITION BY a ORDER BY b)`}</div>
      <div><h3>🐘 psql</h3>${sh`
        $ psql "host=db dbname=shop user=me sslmode=verify-full"
        shop=> \dt          -- list tables
        shop=> \d orders    -- describe a table
        shop=> \di+         -- indexes with sizes
        shop=> \timing on
        shop=> \x auto      -- wide rows nicely
        shop=> \e           -- edit in your editor
        shop=> \watch 2     -- repeat every 2 s`}
        ${sql`
        EXPLAIN (ANALYZE, BUFFERS) SELECT …;
        SELECT pg_size_pretty(pg_total_relation_size('orders'));`}</div>
      <div><h3>🍃 mongosh</h3>${mongo`
        db.c.find({ a: { $gt: 5 } }, { a: 1 }).sort({ a: -1 }).limit(10)
        db.c.insertOne({ a: 1 })
        db.c.updateOne({ _id: 1 }, { $set: { a: 2 }, $inc: { n: 1 } })
        db.c.deleteOne({ _id: 1 })
        db.c.aggregate([{ $match: {} }, { $group: { _id: "$a", n: { $sum: 1 } } }])
        db.c.createIndex({ a: 1, b: -1 })
        db.c.find({ a: 1 }).explain("executionStats")
        rs.status(); sh.status()`}</div>
      <div><h3>🚀 Aerospike · 🐙 ScyllaDB</h3>${sh`
        $ asadm -e "info"                 # cluster health
        aql> SHOW NAMESPACES
        aql> SELECT * FROM shop.animals WHERE PK = 'bruno'

        $ nodetool status                 # UN = up & normal
        cqlsh> DESCRIBE KEYSPACES;
        cqlsh> CONSISTENCY LOCAL_QUORUM;
        cqlsh> TRACING ON;`}</div>
      <div><h3>📦 Practice boxes</h3>${sh`
        $ docker compose up -d postgres   # start just one
        $ docker compose ps               # who is awake?
        $ docker compose logs -f postgres # listen in
        $ docker compose exec postgres psql -U postgres
        $ docker compose down             # boxes away, data stays
        $ docker compose down -v          # data away too!`}</div>
      <div><h3>➕ More SQL</h3>${sql`
        SELECT a FROM t UNION SELECT a FROM u;       -- INTERSECT, EXCEPT
        CASE WHEN a > 9 THEN 'big' ELSE 'small' END
        count(*) FILTER (WHERE a > 9)
        date_trunc('month', made_at)
        CREATE TEMP TABLE x AS SELECT …;
        REFERENCES t(id) ON DELETE CASCADE           -- RESTRICT, SET NULL
        COPY t FROM '/tmp/t.csv' WITH (FORMAT csv, HEADER);`}</div>
    </div>
    <div class="block"><h3 class="block-title">🔢 Numbers worth remembering</h3>
      ${table(["Thing", "About"], [["RAM / SSD / network in a data centre / across an ocean", "100 ns / 100 µs / 500 µs / 150 ms"], ["Page size", "Postgres 8 KB, InnoDB 16 KB"], ["B+tree levels for a billion rows", "4"], ["int / bigint maximum", "2.1 billion / 9.2 quintillion"], ["MongoDB document / DynamoDB item", "16 MB / 400 KB"], ["Aerospike: partitions / index entry", "4,096 / 64 bytes"], ["Redis Cluster slots", "16,384"], ["ScyllaDB tombstones kept", "10 days (gc_grace_seconds)"], ["Strong reads", "R + W &gt; N"], ["Majority of 3 / 5", "2 / 3"], ["1 million a day", "≈ 12 per second"]])}
    </div>
    <div class="block"><h3 class="block-title">🧭 “I need to…”</h3>
      ${table(["I need to…", "Use"], [["find rows quickly", "a B-tree index on the WHERE columns"], ["search inside JSON or text", "GIN / a search engine"], ["avoid double bookings", "unique index or exclusion constraint"], ["take one job from a list", "<code>FOR UPDATE SKIP LOCKED</code>"], ["add or update", "<code>ON CONFLICT DO UPDATE</code> / upsert"], ["undo a bad DELETE", "PITR to just before it"], ["tell other systems about changes", "outbox or CDC"], ["keep only 30 days", "partitions you drop / TTL"], ["add an index without blocking", "<code>CREATE INDEX CONCURRENTLY</code>"], ["stop a runaway query", "<code>pg_cancel_backend(pid)</code>"]])}
    </div>`,
  });

  const G = [
    ["Collation", "The rule book for sorting and comparing text."], ["Container", "A sealed box with a program and everything it needs."], ["Cursor", "Reads a huge answer a spoonful at a time."], ["Data catalog", "The card index of all tables: meaning, owner, who may see them."], ["Data lineage", "The path a number took from its source to the dashboard."], ["EXCEPT", "Rows in the first answer that aren't in the second."], ["Gossip", "Nodes spread news by chatting with a few others each second."], ["INTERSECT", "Only the rows that are in both answers."], ["Little's law", "Busy connections = requests per second × seconds each takes."], ["Merkle tree", "A tree of fingerprints that finds differences between copies quickly."], ["ON DELETE", "What happens to the pointing rows: RESTRICT, CASCADE or SET NULL."], ["Temporary table", "Visible only to you, gone when you leave."], ["UNION", "Stacks two answers and removes doubles (UNION ALL keeps them)."], ["Volume", "Storage outside a container that survives when the container is deleted."], ["Working set", "The part of the data that's used all the time."],
    ["ACID", "Atomic, Consistent, Isolated, Durable: the transaction promises."], ["Aggregate", "A function over many rows: count, sum, avg, min, max."], ["ANALYZE", "Refreshes the statistics the planner uses."], ["Anti join", "Rows with no match on the other side (NOT EXISTS)."], ["Autovacuum", "Postgres's automatic cleaner of dead rows."], ["B+tree", "Wide, balanced tree behind most indexes."], ["BASE", "Basically available, soft state, eventually consistent."], ["Bin", "A named value in an Aerospike record."], ["Bloat", "Space wasted by dead row versions."], ["Bloom filter", "Tiny structure that says “definitely not” or “maybe”."], ["BRIN", "Very small index of min/max per block range."], ["BSON", "Binary JSON used by MongoDB."], ["Buffer pool", "Pages kept in RAM."], ["Cache-aside", "App checks the cache, then the database, then fills the cache."], ["CAP theorem", "During a network split: consistent or available, not both."], ["Cardinality", "How many different values a column has."], ["CDC", "Change data capture: streaming changes out of the log."], ["Checkpoint", "Moment when all changed pages are safely in the data files."], ["Clustering key", "Sort order inside a ScyllaDB/Cassandra partition."], ["Compaction", "Merging LSM files and dropping old versions."], ["Connection pool", "A few open connections shared by many users."], ["Consensus", "Machines agreeing on one value (Raft, Paxos)."], ["Consistent hashing", "Ring placement where adding a node moves few keys."], ["Constraint", "A rule the database enforces."], ["Coordinator", "The node handling a request in a leaderless cluster."], ["Covering index", "An index that contains everything a query needs."], ["CQL", "Cassandra/ScyllaDB Query Language."], ["CQRS", "Separate models for writing and reading."], ["CRDT", "Data type whose copies always merge to the same result."], ["CTE", "Named step in a query: WITH x AS (…)."], ["Deadlock", "Two transactions waiting for each other forever."], ["Denormalise", "Store a copy on purpose to read faster."], ["Digest", "Aerospike's 20-byte fingerprint of a key."], ["Dirty page", "Page changed in RAM but not yet on disk."], ["Dirty read", "Reading someone's uncommitted change."], ["DDL / DML", "Commands that define tables / that work with rows."], ["Embedding", "List of numbers that places something on a map of meaning."], ["ER diagram", "Drawing of entities and relations."], ["Eventual consistency", "Copies agree, sooner or later."], ["EXPLAIN", "Shows the query plan."], ["Failover", "A replica takes over from a dead leader."], ["Fencing", "Making sure an old leader can't write any more."], ["Foreign key", "Column that points at a row in another table."], ["fsync", "“Really write this to disk now.”"], ["Generation", "Aerospike's version counter of a record."], ["GIN", "Inverted index: value → rows (text, JSON, arrays)."], ["Hash join", "Join by building a hash table from the smaller side."], ["Heap", "Unordered storage of a table's rows."], ["Hint (hinted handoff)", "A write kept for a sleeping replica."], ["HNSW", "Graph index for fast vector search."], ["HOT update", "Postgres update that doesn't touch indexes."], ["Hot partition", "One partition that gets most of the traffic."], ["Idempotent", "Doing it twice has the same effect as once."], ["Index", "Sorted helper that finds rows quickly."], ["Isolation level", "How much transactions can notice each other."], ["JSONB", "Binary, indexable JSON in Postgres."], ["Keyset pagination", "Paging with “after the last one I saw”."], ["Lag", "How far a replica is behind."], ["Leader / primary", "The copy that accepts writes."], ["Lost update", "One write silently overwrites another."], ["LSM tree", "Log-structured merge tree: append now, merge later."], ["LSN", "Position in the write-ahead log."], ["LWT", "Lightweight transaction: IF NOT EXISTS in CQL."], ["Materialized view", "A stored query result."], ["Memtable", "Sorted writes in RAM before they're flushed."], ["Migration", "Versioned change of the schema. (In Aerospike: moving partitions.)"], ["mongos", "MongoDB's query router."], ["MVCC", "Keeping several versions so readers never wait."], ["N+1", "One query for a list, then one more per item."], ["Namespace", "Aerospike's database-like container."], ["Normal form", "Rule for keeping each fact in one place."], ["NULL", "Unknown value."], ["OLTP / OLAP", "Many tiny operations / few giant analyses."], ["Oplog", "MongoDB's replication diary."], ["ORM", "Library that maps objects to rows."], ["Outbox", "Table of messages saved in the same transaction."], ["PACELC", "CAP plus: else, latency or consistency."], ["Page", "Fixed-size block, the unit of I/O."], ["Parameter", "Value sent separately from the SQL text."], ["Partition", "A slice of a table; also a broken network."], ["Phantom", "New row appearing in a repeated range query."], ["PITR", "Point-in-time recovery."], ["Planner", "Chooses how to run a query."], ["Primary key", "Unique name of a row."], ["Quorum", "Majority of replicas."], ["Raft", "Popular consensus algorithm."], ["Read repair", "Fixing a stale replica during a read."], ["Replica set", "MongoDB's group of copies."], ["RLS", "Row-level security."], ["RPO / RTO", "How much data / time you may lose."], ["Saga", "Chain of transactions with undo steps."], ["Schema", "The plan of the data."], ["Selectivity", "Share of rows a filter keeps."], ["Serializable", "As if transactions ran one after another."], ["Shard", "Part of the data on its own server (in ScyllaDB also: a CPU core)."], ["Shard key", "Column that decides the shard."], ["Snapshot", "The world as it was at one moment."], ["Split brain", "Two leaders at the same time."], ["Sprig", "Small red-black tree in Aerospike's index."], ["SQL injection", "User text becoming part of a command."], ["SSTable", "Sorted, immutable file of an LSM tree."], ["Star schema", "Fact table surrounded by dimensions."], ["Tablet", "Movable slice of a ScyllaDB table."], ["Token", "Hash of a partition key."], ["Tombstone", "Marker that says “deleted”."], ["Transaction", "All-or-nothing group of changes."], ["Trigger", "Code that runs on changes."], ["TTL", "Time to live: automatic expiry."], ["Two-phase commit", "Prepare, then commit, on several machines."], ["Upsert", "Insert, or update if it exists."], ["UUIDv7", "Time-ordered unique id."], ["VACUUM", "Frees the space of dead rows."], ["Vector clock", "Logical clock that detects conflicts."], ["View", "A saved query that looks like a table."], ["Vnode", "One of many ring positions of a node."], ["WAL", "Write-ahead log."], ["WiredTiger", "MongoDB's storage engine."], ["Write amplification", "Bytes written to disk per byte you saved."], ["Write skew", "Two valid changes that break a rule together."], ["Zone", "Pinning shard-key ranges to certain shards."],
  ].sort((a, b) => a[0].localeCompare(b[0], "en", { sensitivity: "base" }));
  DB.add({
    id: "glossary", part: "bonus", num: null, level: 1, minutes: 8,
    title: "Glossary",
    tag: G.length + " words, one line each. Type to search.",
    html: () => `
    <div class="lab"><div class="lab-body"><label for="gq">🔎 Find a word</label><input id="gq" type="text" data-search="#glist" placeholder="e.g. quorum" autocomplete="off"></div></div>
    <div class="terms" id="glist">${G.map(([t, d], i) => `<div class="term" style="--c:${["var(--n-yellow)", "var(--n-pink)", "var(--n-blue)", "var(--n-green)", "var(--n-purple)", "var(--n-orange)", "var(--n-teal)"][i % 7]}"><b>${t}</b><span>${d}</span></div>`).join("")}</div>`,
  });

  DB.add({
    id: "big-quiz", part: "bonus", num: null, level: 3, minutes: 12,
    title: "The big quiz & where to go next",
    tag: "Twenty questions from all parts. 14 right and Hazel throws confetti.",
    html: () => `
    ${quiz([
      { q: "What makes a row unique?", opts: ["Its colour", "The primary key", "Its position"], ok: 1, why: "{{ch:tables}}" },
      { q: "All animals, even those without orders:", opts: ["INNER JOIN", "LEFT JOIN"], ok: 1, why: "{{ch:joins}}" },
      { q: "Filter groups after counting:", opts: ["WHERE", "HAVING"], ok: 1, why: "{{ch:power-sql}}" },
      { q: "“The key, the whole key and nothing but the key” is about…", opts: ["Passwords", "Normal forms"], ok: 1, why: "{{ch:modelling}}" },
      { q: "Index on (a, b). Which query benefits most?", opts: ["WHERE b = 1", "WHERE a = 1 AND b > 5"], ok: 1, why: "{{ch:index-types}}" },
      { q: "What protects committed data from a power cut?", opts: ["The write-ahead log", "The planner"], ok: 0, why: "{{ch:wal}}" },
      { q: "How does an LSM tree delete?", opts: ["With a tombstone", "With an eraser"], ok: 0, why: "{{ch:lsm}}" },
      { q: "In MVCC, do readers block writers?", opts: ["Yes", "No"], ok: 1, why: "{{ch:locks-mvcc}}" },
      { q: "Two people read 10, both write 9:", opts: ["Lost update", "Phantom read"], ok: 0, why: "{{ch:isolation}}" },
      { q: "N = 5, W = 3. The smallest R for strong reads?", opts: ["2", "3"], ok: 1, why: "3 + 3 > 5. {{ch:cap}}" },
      { q: "Worst shard key for a busy log?", opts: ["hash(user_id)", "the timestamp"], ok: 1, why: "All new writes hit one shard. {{ch:sharding}}" },
      { q: "Read replicas help with…", opts: ["more reads", "more writes"], ok: 0, why: "{{ch:scaling}}" },
      { q: "Who cleans dead rows in Postgres?", opts: ["VACUUM", "mongos"], ok: 0, why: "{{ch:postgres-inside}}" },
      { q: "MongoDB: a list that grows forever should be…", opts: ["embedded", "a separate collection"], ok: 1, why: "{{ch:mongodb}}" },
      { q: "How many partitions has an Aerospike namespace?", opts: ["4,096", "It depends on the nodes"], ok: 0, why: "{{ch:aerospike-inside}}" },
      { q: "ScyllaDB runs one … per CPU core:", opts: ["shard", "garbage collector"], ok: 0, why: "{{ch:scylladb}}" },
      { q: "The real cure for SQL injection:", opts: ["Parameters", "Removing quotes"], ok: 0, why: "{{ch:injection}}" },
      { q: "Disk encryption protects against…", opts: ["a stolen disk", "a stolen password"], ok: 0, why: "{{ch:encryption}}" },
      { q: "Is a replica a backup?", opts: ["Yes", "No"], ok: 1, why: "{{ch:backups}}" },
      { q: "New project, unsure about everything. Start with…", opts: ["a boring relational database", "five databases at once"], ok: 0, why: "{{ch:choosing}}" },
    ])}
    <div class="block"><h3 class="block-title">🎒 Where to go next</h3>
      <div class="grid g3">
        <div class="note"><h4>🛠️ Build something</h4><p>Start a real Postgres ({{ch:try-it}}), load a data set you love (football, birds, films), and ask it 20 questions.</p></div>
        <div class="note pink"><h4>📚 Read</h4><p><i>Designing Data-Intensive Applications</i> (Kleppmann), <i>Database Internals</i> (Petrov), <i>SQL Performance Explained</i> (Winand), and the PostgreSQL manual: honestly one of the best around.</p></div>
        <div class="note blue"><h4>🎥 Watch</h4><p>Carnegie Mellon's free database lectures by Andy Pavlo, and Jepsen's reports on what breaks under stress.</p></div>
        <div class="note green"><h4>🏫 Free courses</h4><p>MongoDB University, ScyllaDB University, Aerospike Academy.</p></div>
        <div class="note purple"><h4>🔨 Write a tiny database</h4><p>A key-value store with a log and a compaction step is about 200 lines. Nothing teaches more.</p></div>
        <div class="note orange"><h4>💬 Explain it</h4><p>Tell a friend what an index is with a book in your hand. If they get it, you've got it.</p></div>
      </div>
    </div>
    ${deeper([["System Design", "../System%20Design/index.html"], ["Kafka", "../kafka/index.html"], ["Operating Systems", "../OS/index.html"], ["DevOps", "../Devops/index.html"], ["AWS", "../AWS/index.html"]])}
    <p class="center" style="font:700 2.2rem var(--f-head);margin:26px 0">You now know where every nut is. 🐿️🌰</p>`,
  });
})();
