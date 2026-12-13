/* Part 5 · ScyllaDB — scylladb, scylla-inside */
(function () {
  const { stage, eli5, flips, table, quiz, recap, term, comic, flow, sketch, steps, seq, tabs, lab, dodont, stepper, cells, bars } = DB;

  DB.add({
    id: "scylladb", part: "nosql", level: 3, minutes: 18,
    title: "🐙 ScyllaDB: the sea monster",
    tag: "Every CPU core is its own little database. Together they swallow an ocean of writes.",
    html: () => `
    <div class="split">
      <div>
        <p>In 2008 Facebook built <b>Cassandra</b>: a database with no boss, where you just add machines to grow. Wonderful idea, but written in Java, it sometimes stops for garbage collection.</p>
        <p>In 2015, engineers (some of whom had created the Linux hypervisor KVM) rewrote the idea in <b>C++</b> and called it <b>ScyllaDB</b>, after the many-headed sea monster. Same query language (<b>CQL</b>), same data model, very different engine: <span class="hl">one independent worker per CPU core, sharing nothing</span>.</p>
        <p class="muted">Discord stores trillions of messages in it: see {{ch:stories}}.</p>
      </div>
      ${stage("scylladb", "One tentacle per core", "send work")}
    </div>
    ${eli5("<p>A kitchen with eight cooks and <b>one</b> fridge, one knife, one oven: they bump into each other all day. ScyllaDB gives <b>every cook their own little kitchen</b>: own fridge, own knife, own customers. A note on your ticket says which cook is yours. Nobody ever waits for a knife.</p>", "👩‍🍳")}
    <div class="block"><h3 class="block-title">🗝️ The two-part key</h3>
      <p>This is <b>the</b> thing to understand. The primary key has two jobs:</p>
      ${sql`
      CREATE TABLE readings (
        sensor text, day date, ts timestamp, temp float,
        PRIMARY KEY ((sensor, day), ts)
      --             └── partition key: WHICH node?   └── clustering key: in WHAT ORDER inside?
      ) WITH CLUSTERING ORDER BY (ts DESC);`}
      ${sketch(840, 240, `
        ${[["orange", 18, "🔑 tent · Mon", ["12:00 → 13°", "11:00 → 12°", "10:00 → 10°"]], ["blue", 92, "🔑 river · Mon", ["12:00 → 9°", "11:00 → 8°"]], ["purple", 166, "🔑 cave · Mon", ["12:00 → 6°", "11:00 → 6°", "10:00 → 6°", "09:00 → 5°"]]].map(([c, y, k, r]) => `<rect x="14" y="${y}" width="170" height="54" rx="12" class="ink f-${c}"/><text x="99" y="${y + 34}" text-anchor="middle" class="on-n">${k}</text>${r.map((t, i) => `<rect x="${200 + i * 156}" y="${y + 4}" width="148" height="46" rx="8" class="ink f-card"/><text x="${274 + i * 156}" y="${y + 33}" text-anchor="middle" class="code">${t}</text>`).join("")}`).join("")}`, "A <b>wide row</b> (partition): all cells together on one node, already sorted. Reading “the newest 10” is one tiny sweep.")}
      ${lab("pkey", "Choose a primary key", "Same 12 readings, four designs")}
    </div>
    <div class="block"><h3 class="block-title">🙃 Design it backwards: query first</h3>
      <p>In SQL you model the things, then ask anything. Here you <b>write down the questions first</b> and make <b>one table per question</b>. Yes, the same fact is stored several times. Disk is cheap; searching isn't.</p>
      <div class="grid g2">
        <div><p>❓ “Messages in a chat room, newest first”</p>${sql`
          CREATE TABLE messages_by_room (
            room bigint, bucket int, id timeuuid,
            author text, body text,
            PRIMARY KEY ((room, bucket), id)
          ) WITH CLUSTERING ORDER BY (id DESC);`}</div>
        <div><p>❓ “Everything Fern ever wrote”</p>${sql`
          CREATE TABLE messages_by_author (
            author text, month text, id timeuuid,
            room bigint, body text,
            PRIMARY KEY ((author, month), id)
          ) WITH CLUSTERING ORDER BY (id DESC);`}</div>
      </div>
      <p>CQL <b>looks</b> like SQL, but there are <b>no joins</b>, no subqueries, and WHERE must include the whole partition key. (<code>ALLOW FILTERING</code> is the “I know this is slow” button. Please don't.) <b>Materialized views</b> and <b>secondary indexes</b> can maintain a second table for you.</p>
    </div>
    <div class="block"><h3 class="block-title">🎚️ Choose your certainty per query</h3>
      ${table(["Consistency level (RF = 3)", "Waits for", "Feel"], [
        ["<code>ONE</code>", "1 replica", "🏃 quickest, may be a little old"],
        ["<code>LOCAL_QUORUM</code> ⭐", "2 of 3, in my data centre", "⚖️ the usual choice for both reads and writes: 2 + 2 &gt; 3"],
        ["<code>QUORUM</code>", "majority across <b>all</b> data centres", "🐢 crosses the ocean"],
        ["<code>EACH_QUORUM</code>", "a majority in <b>each</b> data centre (writes)", "🔒 very sure, very slow"],
        ["<code>ALL</code>", "all 3", "😬 one broken node and it fails"],
      ])}
      <p>New to R + W &gt; N? Play with the calculator in {{ch:cap}}.</p>
    </div>
    <div class="block"><h3 class="block-title">🐙 ScyllaDB vs ☕ Cassandra</h3>
      ${table(["", "🐙 ScyllaDB", "☕ Cassandra"], [["Written in", "C++ on the Seastar framework", "Java"], ["Inside a node", "one shard per core, shares nothing", "shared memory + thread pools"], ["Memory pauses", "none (no garbage collector)", "needs JVM tuning (better in new versions)"], ["Caching", "its own row cache, tunes itself", "mostly the OS page cache"], ["Data placement", "<b>tablets</b> by default (older: vnodes)", "vnodes"], ["Licence", "source-available since the end of 2024, with a free tier", "Apache 2.0 open source"], ["Also speaks", "DynamoDB's API (“Alternator”)", "–"]])}
    </div>
    ${dodont(["Never-ending writes: messages, sensors, events, feeds, history", "Always-on across regions", "Known queries, terabytes to petabytes"], ["Ad-hoc reports and joins", "A small app: three nodes minimum is a lot of monster", "A queue: deletes leave tombstones everywhere", "Partitions that grow without limit: use time buckets"])}
    ${quiz([
      { q: "<code>PRIMARY KEY ((room), id)</code>. What decides the node?", opts: ["room", "id", "both"], ok: 0, why: "Only the partition key (the inner brackets) is hashed." },
      { q: "You need users by e-mail <b>and</b> by id. In ScyllaDB you…", opts: ["make two tables (or a materialized view)", "write a JOIN"], ok: 0, why: "One table per question." },
      { q: "RF 3, write LOCAL_QUORUM, read ONE. Always fresh?", opts: ["Yes", "No: 2 + 1 = 3, not more than 3"], ok: 1, why: "You could ask exactly the replica that missed it." },
    ])}
    ${recap(["Partition key = where; clustering key = order inside.", "Model the questions, one table each, duplicates welcome.", "Every query picks its consistency level.", "Shard-per-core C++ engine, Cassandra's data model."])}`,
  });

  DB.add({
    id: "scylla-inside", part: "nosql", level: 4, minutes: 22,
    title: "🐙 ScyllaDB inside out",
    tag: "Tokens, tablets, the write path, compaction, repair, tombstones and lightweight transactions.",
    html: () => `
    <div class="split">
      <div>
        <p>A write lands on any node. That node becomes the <b>coordinator</b> for this request, hashes the partition key and passes the write to the right replicas, right down to the right <b>CPU core</b>.</p>
        <div class="formula">partition key → Murmur3 hash → <b>token</b> (64-bit) → replica nodes → shard (core)</div>
        <p>Good drivers do this maths themselves and knock directly on the right core's door (<b>shard-aware</b> drivers).</p>
      </div>
      ${stage("scylla-inside", "The write path", "write & compact")}
    </div>
    <div class="block"><h3 class="block-title">🎡 Who owns which token?</h3>
      <div class="grid g2">
        <div class="card c-top" style="border-top-color:var(--orange)"><h4>🎲 Vnodes (the old way)</h4><p>Each node picks 256 random spots on the ring, and <b>all</b> tables are split the same way. Adding a node means streaming lots of little pieces, one node at a time. Slow.</p></div>
        <div class="card c-top" style="border-top-color:var(--green)"><h4>📦 Tablets (the new default)</h4><p>Each <b>table</b> is cut into <b>tablets</b> of a target size of a few GB. They <b>split, merge and move</b> on their own. Several nodes can join at once and help within minutes. The map is kept consistent with <b>Raft</b>.</p></div>
      </div>
    </div>
    <div class="block"><h3 class="block-title">✍️ The write path</h3>
      ${seq({
        title: "INSERT at LOCAL_QUORUM, RF = 3",
        actors: [{ e: "📱", n: "Driver", c: "var(--n-yellow)" }, { e: "🐙", n: "Coordi-nator", c: "var(--n-purple)" }, { e: "🗄️", n: "Replica 1", c: "var(--n-blue)" }, { e: "🗄️", n: "Replica 2", c: "var(--n-green)" }, { e: "💤", n: "Replica 3", c: "var(--n-red)" }],
        steps: [
          { f: 0, t: 1, l: "INSERT …", n: "The driver picks a node that owns the token, so usually the coordinator <b>is</b> a replica. Here they are drawn apart." },
          { f: 1, t: 2, l: "mutation", n: "The write goes to <b>all three</b> replicas at once, whatever the consistency level." },
          { f: 1, t: 3, l: "mutation", n: "Each replica: append to the <b>commit log</b>, put in the <b>memtable</b>. No disk searching." },
          { f: 1, t: 4, l: "mutation ✗", n: "Replica 3 is restarting. The coordinator keeps a <b>hint</b> for it: “deliver later” (for up to 3 hours by default).", c: "var(--red)" },
          { f: 2, t: 1, l: "ok", n: "One.", c: "var(--green)" },
          { f: 3, t: 1, l: "ok", n: "Two. That's a quorum of three!", c: "var(--green)" },
          { f: 1, t: 0, l: "done ✔", n: "The client gets its OK without waiting for replica 3.", c: "var(--green)" },
        ],
      })}
      <p>Inside each shard it's the LSM machine from {{ch:lsm}}: commit log → memtable → SSTables → compaction.</p>
    </div>
    <div class="block"><h3 class="block-title">👀 The read path</h3>
      ${flow([{ e: "🧠", t: "Memtable", s: "newest writes" }, { e: "⚡", t: "Row cache", s: "hot rows in RAM", c: "var(--n-green)" }, { e: "🌸", t: "Bloom filters", s: "skip files without the key", c: "var(--n-pink)" }, { e: "🗂️", t: "Index", s: "where in the file?", c: "var(--n-purple)" }, { e: "💽", t: "SSTables", s: "read & merge, newest wins", c: "var(--n-blue)" }])}
      <p>With QUORUM, one replica sends the data and another only a <b>digest</b> (fingerprint). If they differ, the coordinator fetches both, answers with the newest (by <b>timestamp</b>: last write wins) and fixes the stale one: <b>read repair</b>.</p>
    </div>
    <div class="block"><h3 class="block-title">🌀 Compaction: choose per table</h3>
      ${table(["Strategy", "Use for", "Note"], [
        ["<b>Incremental (ICS)</b>", "the default, most tables", "Size-tiered idea in 1 GB pieces; no need to keep half the disk empty"],
        ["<b>Leveled (LCS)</b>", "read-heavy, frequent updates of the same rows", "fewer files per read, more rewriting"],
        ["<b>Time-window (TWCS)</b>", "time-series with a TTL", "whole files expire at once. Don't mix very different TTLs"],
      ])}
    </div>
    <div class="block"><h3 class="block-title">🪦 Tombstones: the zombies' graveyard</h3>
      <div class="split"><div>
        <p>A DELETE writes a <b>tombstone</b>. Why not remove it soon? Imagine replica 3 slept through the delete. If the tombstone vanished before 3 heard of it, 3 would hand its old copy back to the others: the deleted row <b>rises from the dead</b> 🧟.</p>
        <p>So tombstones stay for <code>gc_grace_seconds</code> (<b>10 days</b> by default), and you must run <b>repair</b> on every node more often than that. (ScyllaDB Manager schedules it. There's also a mode that keeps tombstones until repair has really happened.)</p></div>
        <div class="note red"><h4>🐌 The queue trap</h4><p>Insert, read, delete, repeat… After a day, reading “the next job” wades through 100,000 tombstones. Use time buckets, TTLs with TWCS, or a real queue.</p></div></div>
    </div>
    <div class="block"><h3 class="block-title">⚛️ When you need “only if”</h3>
      ${sql`
      INSERT INTO users (name, email) VALUES ('fern', 'f@x.org') IF NOT EXISTS;   -- lightweight transaction`}
      <p>An <b>LWT</b> runs a Paxos round among the replicas, so it's several times slower than a normal write. Great for unique user names, bad for every click.</p>
    </div>
    <div class="block"><h3 class="block-title">🧵 Seastar: why it's so quick</h3>
      ${flips([
        { e: "🧍", t: "One thread per core", c: "var(--n-purple)", back: "<p>Pinned, never blocked, never swapped out. Everything is asynchronous (futures).</p>" },
        { e: "🚫", t: "Shared nothing", c: "var(--n-orange)", back: "<p>Each shard owns its RAM, its SSTables, its cache. No locks. Cores send each other <b>messages</b>.</p>" },
        { e: "🚦", t: "Its own schedulers", c: "var(--n-blue)", back: "<p>Queries, compaction and repair get shares of CPU and disk, so clean-up doesn't slow customers.</p>" },
        { e: "💽", t: "Direct I/O", c: "var(--n-green)", back: "<p>It bypasses the OS cache and fills every free byte of RAM with its own smarter one.</p>" },
      ], "g4")}
    </div>
    <div class="block"><h3 class="block-title">🩺 Things that hurt, and cures</h3>
      ${table(["Symptom", "Cause", "Cure"], [
        ["One core at 100%, the others bored", "<b>hot partition</b>", "more even key, a bucket number, cache in front"],
        ["Slow reads, memory spikes", "<b>large partition</b> (look in <code>system.large_partitions</code>)", "time buckets; stay below ~100 MB"],
        ["Timeouts on range reads", "tombstones", "TWCS + TTL, narrower range, repair"],
        ["Disagreeing replicas", "missed writes", "regular repair"],
        ["Full scans time out", "<code>ALLOW FILTERING</code>, <code>SELECT *</code>", "a table per query; scan by token ranges"],
      ])}
    </div>
    ${quiz([
      { q: "Replica down for 1 hour. How does it catch up?", opts: ["Hinted handoff", "It doesn't"], ok: 0, why: "Within 3 hours the hints are replayed. Longer → run repair." },
      { q: "Two writes to the same cell. Who wins?", opts: ["The one with the newest timestamp", "The first"], ok: 0, why: "Last write wins. Keep the clocks in sync (NTP)!" },
      { q: "Why keep tombstones for days?", opts: ["So deleted rows can't come back from a sleeping replica", "Respect"], ok: 0, why: "Repair first, then they may go." },
    ])}
    ${recap(["Key → token → tablet/vnode → replicas → core.", "Writes: all replicas, wait for the consistency level; hints and repair heal gaps.", "Reads merge memtable, cache and SSTables; newest timestamp wins.", "Mind hot or large partitions and tombstones."])}`,
  });
})();
