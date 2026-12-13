/* Part 4 · Growing big — scaling, caching, partitioning, sharding, replication, cap, distributed */
(function () {
  const { stage, eli5, flips, table, quiz, recap, term, comic, flow, sketch, steps, seq, tabs, lab, dodont, stepper, cells, bars } = DB;

  DB.add({
    id: "scaling", part: "scale", level: 2, minutes: 12,
    title: "Scaling: the shop gets busy",
    tag: "Seven things to try when the queue reaches the street, in the right order.",
    html: () => `
    <div class="split">
      <div>
        <p>On Monday ten animals visited. On Friday, ten thousand. What now?</p>
        <p><b>Scale up</b> (vertical): a bigger till, a stronger squirrel. Simple, no code changes, until no bigger machine exists.<br><b>Scale out</b> (horizontal): more tills, more squirrels. No limit, but now they must <b>coordinate</b>.</p>
        <p><span class="hl">Scaling out is powerful and complicated, so do the easy things first.</span></p>
      </div>
      ${stage("scaling", "Up or out?", "send more customers")}
    </div>
    <div class="block"><h3 class="block-title">🪜 The scaling ladder</h3>
      <p>Climb only as high as you need. Most apps never get past step 5.</p>
      ${table(["Step", "What", "Helps with", "Pain"], [
        ["1️⃣ Fix queries & indexes", "One missing index can be 1,000× ({{ch:performance}})", "everything", { t: "😀 tiny", c: "yes" }],
        ["2️⃣ Bigger machine", "More RAM so the hot data fits, faster SSDs. 100+ cores and terabytes of RAM are for rent", "everything", { t: "😀 money", c: "yes" }],
        ["3️⃣ Connection pool", "Reuse open connections", "many small clients", { t: "🙂 small", c: "yes" }],
        ["4️⃣ Cache", "Keep popular answers in RAM ({{ch:caching}})", "repeated reads", { t: "😐 stale data", c: "mid" }],
        ["5️⃣ Read replicas", "Copies that answer reads ({{ch:replication}})", "lots of reads", { t: "😐 replicas lag", c: "mid" }],
        ["6️⃣ Split by topic / partition", "Orders in one DB, chat in another; big tables in slices ({{ch:partitioning}})", "big tables, upkeep", { t: "😕 joins across DBs", c: "mid" }],
        ["7️⃣ Shard", "Split one table over many machines ({{ch:sharding}})", "too many <b>writes</b> or bytes for one machine", { t: "😰 big", c: "no" }],
      ])}
    </div>
    <div class="block"><h3 class="block-title">🎫 Connection pooling, the cheap miracle</h3>
      <div class="split"><div>
      <p>Opening a database connection is like phoning a shop and waiting for someone to pick up: TCP, TLS, password, and in Postgres even a new <b>process</b> using several MB. Doing that for each tiny question is silly.</p>
      <p>A <b>pool</b> keeps a few phone lines open and lends them out. 5,000 visitors can share 50 lines, because each needs the line for only a millisecond or two.</p></div>
      <div class="card c-top" style="border-top-color:var(--teal)"><h4>🎯 How big?</h4><p>Smaller than you think! A common starting point:</p><div class="formula">connections ≈ CPU cores × 2 + disks</div><p>500 busy connections on 16 cores just elbow each other. <b>PgBouncer</b>, <b>pgcat</b>, <b>RDS Proxy</b>, or the pool in your driver.</p></div></div>
    </div>
    <div class="block"><h3 class="block-title">🧮 Back-of-a-napkin numbers</h3>
      ${bars([{ label: "Small Postgres (2 cores)", v: 12, text: "~2k simple reads/s" }, { label: "Big Postgres (64 cores)", v: 45, text: "hundreds of thousands/s", c: "var(--blue)" }, { label: "One Redis", v: 40, text: "100k+/s", c: "var(--red)" }, { label: "Aerospike / Scylla cluster", v: 100, text: "millions/s", c: "var(--green)" }], "Very rough, and it depends on your queries. Always measure your own!")}
      <div class="note blue"><h4>🔢 Reality check</h4><p>1 million users × 10 actions a day = 10 million a day ≈ <b>116 per second</b> on average, maybe 500 at the busiest moment. A single modest server yawns at that. Work out your own in {{ch:sizing}}.</p></div>
    </div>
    ${quiz([
      { q: "Reads are slow. What do you check first?", opts: ["Shard into 64 pieces", "Missing indexes and slow queries"], ok: 1, why: "The cheapest fix is often the biggest." },
      { q: "You have too many <b>writes</b> for one machine. Do read replicas help?", opts: ["Yes", "No, every replica must do all the writes too"], ok: 1, why: "Replicas multiply readers. Only splitting the data (sharding) splits the writes." },
    ])}
    ${recap(["Up = bigger machine; out = more machines.", "Order: queries → bigger box → pool → cache → replicas → partition → shard.", "Replicas scale reads, shards scale writes."])}`,
  });

  DB.add({
    id: "caching", part: "scale", level: 2, minutes: 14,
    title: "Caching & Redis",
    tag: "Keep the popular things on the counter. Just remember to change the sign when the price changes.",
    html: () => `
    <div class="split">
      <div>
        <p>Ninety of a hundred customers ask for the same ten snacks. Why walk to the cellar each time? A <b>cache</b> is a small, super-fast store for answers you'll need again.</p>
        <p>There are caches everywhere: your browser, the CDN, the app's memory, <b>Redis/Valkey/Memcached</b>, the database's buffer pool, even the CPU.</p>
        <p class="hand" style="font-size:1.25rem">“There are only two hard things in computer science: cache invalidation and naming things.” (Phil Karlton)</p>
      </div>
      ${stage("caching", "Counter vs cellar", "serve customers")}
    </div>
    ${lab("lru", "LRU cache", "Least Recently Used gets thrown out")}
    <div class="block"><h3 class="block-title">🧩 Four ways to wire a cache</h3>
      ${tabs([
        { label: "⭐ Cache-aside", html: `<p>The app checks the cache, falls back to the database, then fills the cache. Simple, and used nearly everywhere.</p>${py`
          def get_snack(id):
              s = cache.get(f"snack:{id}")
              if s is None:                        # miss
                  s = db.query("SELECT * FROM snacks WHERE id = %s", id)
                  cache.set(f"snack:{id}", s, ttl=300)
              return s

          def rename_snack(id, name):
              db.execute("UPDATE snacks SET name = %s WHERE id = %s", name, id)
              cache.delete(f"snack:{id}")          # delete, don't update: fewer races`}` },
        { label: "✍️ Write-through", html: "<p>Every write goes to the cache <b>and</b> the database before “done”. The cache is always fresh; writes are a little slower.</p>" },
        { label: "🚀 Write-back", html: "<p>Write to the cache, say “done”, save to the database <b>later</b>. Super fast, but a crash can lose data. Only for things like view counters.</p>" },
        { label: "📖 Read-through", html: "<p>The app talks only to the cache, and the cache itself fetches from the database. The same idea as cache-aside, with the code in another place.</p>" },
      ])}
    </div>
    <div class="block"><h3 class="block-title">😱 Cache monsters</h3>
      ${flips([
        { e: "🧟", t: "Stale data", c: "var(--n-green)", back: "<p>The old price is still shown. <b>Cure:</b> delete the key on write, and always set a <b>TTL</b> (an expiry time) as a safety net.</p>" },
        { e: "🐘🐘🐘", t: "Stampede", c: "var(--n-red)", back: "<p>A hot key expires and 10,000 requests hit the database at once. <b>Cure:</b> one fetches while the others wait, refresh early, add random jitter to TTLs.</p>" },
        { e: "🕳️", t: "Penetration", c: "var(--n-purple)", back: "<p>Someone asks for things that <b>don't exist</b>, so every look-up misses. <b>Cure:</b> cache the “nothing here” too, or use a Bloom filter.</p>" },
        { e: "❄️", t: "Cold start", c: "var(--n-blue)", back: "<p>The cache restarts empty and the database gets all the traffic. <b>Cure:</b> warm it up; make sure the database can survive.</p>" },
      ], "g4")}
    </div>
    <div class="block"><h3 class="block-title">🟥 Redis: not just a box of strings</h3>
      <p><b>Redis</b> (and its open-source twin <b>Valkey</b>) keeps data structures in RAM and runs commands <b>one at a time</b> on a main thread, so each one is atomic. Around 0.2 ms away.</p>
      ${table(["Structure", "Commands", "Use it for"], [
        ["🔤 String", "<code>SET user:1 … EX 60</code>, <code>INCR</code>", "cache, counters, rate limits"],
        ["📋 Hash", "<code>HSET cart:7 honey 3</code>", "small objects, shopping carts"],
        ["🚂 List / Stream", "<code>LPUSH</code>, <code>XADD</code>", "queues, event logs"],
        ["👥 Set", "<code>SADD</code>, <code>SINTER</code>", "tags, “friends in common”"],
        ["🏆 Sorted set", "<code>ZADD board 250 fern</code>, <code>ZRANGE … REV</code>", "leaderboards, delayed jobs"],
        ["🔢 HyperLogLog", "<code>PFADD</code>, <code>PFCOUNT</code>", "“about how many unique visitors?” in 12 KB"],
      ])}
      <p>Surviving a restart: <b>RDB</b> snapshots (a photo now and then) and/or <b>AOF</b> (a diary of commands). With <code>appendfsync everysec</code> you may lose about a second. So treat Redis as a <b>helper</b>, not as the only home of precious data.</p>
    </div>
    ${quiz([
      { q: "After changing a price in the database, cache-aside says…", opts: ["delete the cached key", "wait and hope"], ok: 0, why: "The next reader will fetch the fresh value." },
      { q: "100% of data in the cache, all keys expire at 12:00 sharp. What happens at 12:00?", opts: ["Lunch", "A stampede on the database"], ok: 1, why: "Add jitter: expire at 12:00 ± a few random minutes." },
      { q: "A live top-10 leaderboard fits best in a…", opts: ["sorted set", "hash"], ok: 0, why: "It keeps members ordered by score." },
    ])}
    ${recap(["A cache turns repeated slow trips into quick ones.", "Cache-aside + TTL + delete-on-write covers most needs.", "Watch out for stale data, stampedes and cold starts.", "Redis/Valkey: atomic data structures in RAM."])}`,
  });

  DB.add({
    id: "partitioning", part: "scale", level: 3, minutes: 13,
    title: "Partitioning: one table, many drawers",
    tag: "Still one table, one machine, but the giant pile is split into labelled drawers.",
    html: () => `
    <div class="split">
      <div>
        <p>Hazel's orders table has 2 billion rows. Even its <b>index</b> is bigger than RAM. Deleting last year takes all night.</p>
        <p><b>Partitioning</b> cuts the table into <b>drawers</b>: January, February… To you it still looks like <b>one table</b>. But a question about March opens <span class="hl">only the March drawer</span>. That skipping is called <b>partition pruning</b>.</p>
      </div>
      ${stage("partitioning", "A drawer per month", "ask, add, drop")}
    </div>
    ${code({ lang: "sql", title: "Postgres: partition by month" })`
      CREATE TABLE orders (id bigint, animal_id bigint, day date NOT NULL, qty int)
        PARTITION BY RANGE (day);
      CREATE TABLE orders_2026_11 PARTITION OF orders FOR VALUES FROM ('2026-11-01') TO ('2026-12-01');
      CREATE TABLE orders_2026_12 PARTITION OF orders FOR VALUES FROM ('2026-12-01') TO ('2027-01-01');

      SELECT sum(qty) FROM orders WHERE day = '2026-12-05';   -- touches one drawer
      DROP TABLE orders_2026_11;                              -- a month gone in a millisecond 🤯`}
    <div class="block"><h3 class="block-title">🔪 Three ways to cut</h3>
      ${flips([
        { e: "📅", t: "Range", s: "by month, by price", c: "var(--n-orange)", back: "<p>Perfect for <b>time</b>. Old drawers can be archived or dropped whole.</p>" },
        { e: "🗺️", t: "List", s: "by country, by shop", c: "var(--n-blue)", back: "<p>Each drawer holds named values: <code>IN ('FI','SE','NO')</code>.</p>" },
        { e: "#️⃣", t: "Hash", s: "by hash(id) % 8", c: "var(--n-green)", back: "<p>Spreads rows <b>evenly</b> when there's no natural range. No help for “last month”.</p>" },
      ])}
      <p>You can combine them: by month, then by hash inside each month (<b>sub-partitions</b>).</p>
    </div>
    <div class="block"><h3 class="block-title">↔️ Horizontal, ↕️ vertical</h3>
      ${sketch(820, 220, `
        <text x="130" y="26" text-anchor="middle">one big table</text><rect x="40" y="38" width="180" height="150" rx="10" class="ink f-card"/>${[0, 1, 2, 3, 4].map((i) => `<path d="M40 ${63 + i * 25} H220" class="thin"/>`).join("")}<path d="M100 38 V188 M160 38 V188" class="thin"/>
        <path d="M232 112 h40" class="ink" marker-end="url(#arr)"/>
        <text x="390" y="26" text-anchor="middle">horizontal: rows apart</text>${[["pink", 38], ["yellow", 92], ["green", 146]].map(([c, y]) => `<rect x="300" y="${y}" width="180" height="44" rx="8" class="ink f-${c}"/><path d="M300 ${y + 22} H480 M360 ${y} v44 M420 ${y} v44" class="thin"/>`).join("")}
        <text x="670" y="26" text-anchor="middle">vertical: columns apart</text>${[["blue", 560, 90], ["purple", 680, 110]].map(([c, x, w]) => `<rect x="${x}" y="38" width="${w}" height="150" rx="8" class="ink f-${c}"/>${[0, 1, 2, 3, 4].map((i) => `<path d="M${x} ${63 + i * 25} h${w}" class="thin"/>`).join("")}`).join("")}<text x="605" y="212" text-anchor="middle" class="small">id, name, price</text><text x="735" y="212" text-anchor="middle" class="small">id, huge description</text>`, "Vertical partitioning moves bulky, rarely-read columns out of the way.")}
    </div>
    <div class="block"><h3 class="block-title">⚖️ Worth it?</h3>
      ${dodont(["Partition when a table is <b>huge</b> (say 100 GB+) and most questions name the partition column.", "Use time partitions to <b>expire</b> old data: DROP beats DELETE by miles.", "Create next month's drawer <b>automatically</b> (pg_partman, a scheduled job).", "Keep a <code>DEFAULT</code> drawer for surprises, and watch it stays empty."], ["Partition a 1-million-row table. An index is enough.", "Make thousands of tiny partitions: planning gets slow.", "Forget the partition key in your WHERE: then <b>every</b> drawer is opened.", "Expect a unique key without the partition column (Postgres requires it inside)."])}
      <div class="note purple"><h4>🚪 Partitioning vs sharding</h4><p><b>Partitioning</b>: many drawers in <b>one</b> cupboard (one server). <b>Sharding</b>: drawers in <b>different houses</b> (many servers). Next chapter!</p></div>
    </div>
    ${quiz([
      { q: "The quickest way to remove all 2024 rows from a table partitioned by month?", opts: ["DELETE … WHERE year = 2024", "Drop the 2024 partitions"], ok: 1, why: "Dropping a drawer is instant and leaves no dead rows to vacuum." },
      { q: "Partitioned by day, query: WHERE animal_id = 5. What happens?", opts: ["One drawer opens", "All drawers are checked"], ok: 1, why: "No partition key in the filter = no pruning." },
    ])}
    ${recap(["Partitioning splits one logical table into physical pieces on the same server.", "Range for time, list for categories, hash for evenness.", "Pruning makes reads quick; dropping partitions makes clean-up instant."])}`,
  });

  DB.add({
    id: "sharding", part: "scale", level: 3, minutes: 20,
    title: "Sharding: one shop, many houses",
    tag: "Split the rows over many machines. The whole game is choosing the right shard key.",
    html: () => `
    <div class="split">
      <div>
        <p>One machine can't hold it all any more, or can't keep up with the writes. So we cut the data into <b>shards</b> and put each on its <b>own server</b>. Ten servers, ten times the room and ten times the writing hands.</p>
        <p>Every row needs a rule that says <span class="hl">which house do I live in?</span> The column(s) that rule looks at are the <b>shard key</b>. It's the most important decision you'll make, and the hardest to change.</p>
      </div>
      ${stage("sharding", "Which house?", "send orders")}
    </div>
    <div class="block"><h3 class="block-title">🧭 Four address rules</h3>
      ${table(["Strategy", "Rule", "👍", "👎"], [
        ["#️⃣ <b>Hash</b>", "hash(customer) → shard", "Even spread", "Ranges are scattered"],
        ["📏 <b>Range</b>", "A-F → 1, G-M → 2…", "Range scans stay on one shard", "Hot ends: everyone writes “today”"],
        ["📒 <b>Directory</b>", "A look-up table says where", "Total freedom, move anyone any time", "The directory itself must be fast and never down"],
        ["🌍 <b>Geo</b>", "EU customers in the EU", "Close to users, follows the law", "Uneven regions; travellers"],
      ])}
    </div>
    <div class="block"><h3 class="block-title">🔑 Pick a shard key</h3>${lab("shardkey", "Shard key picker", "Look for green bars, not fire")}
      <div class="grid g4">
        <div class="note green"><h4>Many values</h4><p>Millions of customers, not four countries (<b>cardinality</b>).</p></div>
        <div class="note yellow"><h4>Even</h4><p>No value owns half of everything (<b>frequency</b>).</p></div>
        <div class="note blue"><h4>Not a clock</h4><p>Ever-growing keys make one shard do all the new work (<b>monotonic</b>).</p></div>
        <div class="note pink"><h4>In your queries</h4><p>If most questions contain the key, one shard can answer (<b>targeted</b>).</p></div>
      </div>
    </div>
    <div class="block"><h3 class="block-title">🧭 Who knows the way? The router</h3>
      ${sketch(820, 250, `
        <rect x="20" y="90" width="110" height="60" rx="12" class="ink f-yellow"/><text x="75" y="126" text-anchor="middle" class="on-n">📱 app</text>
        <path d="M134 120 h70" class="ink s-accent" marker-end="url(#arrA)"/>
        <rect x="212" y="76" width="150" height="90" rx="14" class="ink f-purple"/><text x="287" y="112" text-anchor="middle" class="on-n">🧭 router</text><text x="287" y="138" text-anchor="middle" class="small on-n">key → shard map</text>
        ${[["orange", 24, "shard 1", "Bruno, Pip"], ["blue", 98, "shard 2", "Fern, Olaf"], ["green", 172, "shard 3", "Tilda, Ziggy"]].map(([c, y, n, w], i) => `<rect x="580" y="${y}" width="210" height="58" rx="12" class="ink f-${c}"/><text x="685" y="${y + 25}" text-anchor="middle" class="on-n">🗄️ ${n}</text><text x="685" y="${y + 47}" text-anchor="middle" class="small on-n">${w}</text><path d="M366 ${108 + i * 14} C 450 ${108 + i * 14}, 480 ${y + 29}, 572 ${y + 29}" class="${i === 1 ? "ink s-accent" : "dash"}" marker-end="url(#${i === 1 ? "arrA" : "arr"})"/>`).join("")}
        <text x="440" y="76" text-anchor="middle" class="small">“Fern's orders” → shard 2 only</text><text x="440" y="222" text-anchor="middle" class="small">“all orders over 100” → everybody 😓</text>`, "MongoDB's <code>mongos</code>, Vitess's <code>vtgate</code> and Citus's coordinator are routers. Aerospike and ScyllaDB drivers know the map themselves: no extra hop.")}
    </div>
    <div class="block"><h3 class="block-title">🎡 Consistent hashing: adding a house without moving everyone</h3>
      <p>The naive rule <code>hash(key) % 3</code> is lovely until you buy a fourth server. <code>% 4</code> sends almost <b>every</b> key to a new address! <b>Consistent hashing</b> puts keys and servers on a <b>ring</b>; a key belongs to the next server clockwise. A new server takes only its own slice.</p>
      ${lab("ring", "The hash ring", "Add and lose servers, count the moves")}
      <p class="muted">Cassandra and older ScyllaDB use a ring with virtual nodes. Others cut the space into a <b>fixed number of slots</b> and move whole slots: 4,096 partitions in Aerospike, 16,384 slots in Redis Cluster. MongoDB and newer ScyllaDB (tablets) split and move <b>chunks</b> by size.</p>
    </div>
    <div class="block"><h3 class="block-title">😰 What gets harder</h3>
      ${flips([
        { e: "🕸️", t: "Joins", c: "var(--n-red)", back: "<p>Rows in different houses can't be joined cheaply. <b>Co-locate</b>: orders and their items share the same shard key. Copy small tables to every shard.</p>" },
        { e: "📣", t: "Scatter-gather", c: "var(--n-orange)", back: "<p>No shard key in the query? Ask <b>everyone</b> and wait for the <b>slowest</b>.</p>" },
        { e: "⚛️", t: "Transactions", c: "var(--n-purple)", back: "<p>Across shards you need two-phase commit or a saga ({{ch:distributed}}).</p>" },
        { e: "☝️", t: "Uniqueness & ids", c: "var(--n-blue)", back: "<p>No shard can count 1, 2, 3 for all. Use UUIDv7 or Snowflake ids ({{ch:design}}).</p>" },
        { e: "🚚", t: "Resharding", c: "var(--n-yellow)", back: "<p>Moving live data: copy, catch up, switch, verify. Start with <b>many small logical shards</b> (say 256) on few machines, and move whole shards later.</p>" },
        { e: "🔥", t: "Hot keys", c: "var(--n-pink)", back: "<p>One superstar has 100 million fans. Cache them, or add a small random number to split that key: <code>star#0…star#9</code>.</p>" },
      ])}
    </div>
    ${quiz([
      { q: "Best shard key for a shop where people mostly look at <b>their own</b> orders?", opts: ["order date", "customer id", "country"], ok: 1, why: "Many values, even, and present in nearly every query." },
      { q: "<code>hash % N</code>, N goes from 10 to 11. About how many keys move?", opts: ["About 9%", "About 91%"], ok: 1, why: "Nearly all of them! With consistent hashing about 1/11 ≈ 9%." },
      { q: "Should a new app with 5,000 users shard?", opts: ["Yes, be ready for the future", "No"], ok: 1, why: "Sharding costs you joins, transactions and sleep. Climb the ladder in {{ch:scaling}} first." },
    ])}
    ${recap(["Sharding splits rows over servers and scales writes and storage.", "The shard key needs many values, an even spread, and a place in your queries.", "Consistent hashing or fixed slots keep moves small when servers change.", "Cross-shard joins, transactions and resharding are the price."])}`,
  });

  DB.add({
    id: "replication", part: "scale", level: 3, minutes: 20,
    title: "Replication: copies that keep up",
    tag: "If the only notebook burns, the shop is gone. So keep copies, and decide how patient to be.",
    html: () => `
    <div class="split">
      <div>
        <p><b>Replication</b> keeps the same data on several machines. Three good reasons: <b>survive</b> a broken server, <b>serve more readers</b>, and be <b>close</b> to people far away.</p>
        <p>The usual shape: one <b>leader</b> (primary) takes all writes and sends its log to the <b>followers</b> (replicas), who repeat everything in the same order.</p>
      </div>
      ${stage("replication", "Leader & followers", "write, lag, crash")}
    </div>
    <div class="block"><h3 class="block-title">⏱️ Wait for the copies, or not?</h3>
      ${seq({
        title: "Synchronous vs asynchronous",
        actors: [{ e: "📱", n: "App", c: "var(--n-yellow)" }, { e: "👑", n: "Leader", c: "var(--n-orange)" }, { e: "👯", n: "Follower", c: "var(--n-blue)" }],
        steps: [
          { f: 0, t: 1, l: "save order 7", n: "A write arrives at the leader, which puts it in its log." },
          { f: 1, t: 0, l: "async: “done!”", n: "<b>Asynchronous:</b> the leader answers right away. Quick! But if it burns down this very second, order 7 is lost.", c: "var(--orange)" },
          { f: 1, t: 2, l: "log: order 7", n: "The log line travels to the follower. The delay is called <b>replication lag</b>, usually milliseconds, sometimes minutes." },
          { f: 2, t: 1, l: "got it ✔", n: "The follower has written it too." },
          { f: 1, t: 0, l: "sync: “done!”", n: "<b>Synchronous:</b> only now does the leader answer. Slower, but two machines have it. <b>Semi-sync / quorum:</b> wait for <i>any one</i> (or a majority) of several followers: the favourite compromise.", c: "var(--green)" },
        ],
      })}
    </div>
    <div class="block"><h3 class="block-title">👻 “Where did my comment go?”</h3>
      <p>Fern posts a comment (leader), reloads the page (follower, 2 seconds behind), and… it's <b>not there</b>! Three promises fix this:</p>
      <div class="grid g3">
        <div class="note"><h4>Read your own writes</h4><p>After you write, read from the leader for a few seconds, or wait until the replica has caught up to your position. (PostgreSQL 19 has <code>WAIT FOR LSN</code>, MongoDB has causal sessions.)</p></div>
        <div class="note pink"><h4>Monotonic reads</h4><p>Time never runs backwards: stick each user to one replica.</p></div>
        <div class="note blue"><h4>Consistent prefix</h4><p>Never show the answer before the question.</p></div>
      </div>
    </div>
    <div class="block"><h3 class="block-title">👑💥 The leader dies: failover</h3>
      ${steps(["<b>Notice</b>: no heartbeat for, say, 10 seconds. Dead, or just slow? Nobody can know for sure!", "<b>Elect</b> the most up-to-date follower. A <b>majority</b> must agree, so use 3 or 5 voters, never 2.", "<b>Redirect</b> the apps to the new leader.", "<b>Fence</b> the old one. If it wakes up and still thinks it's the boss, two leaders accept writes: <b>split brain</b> 🧠🧠, the worst mess of all."])}
      <p class="muted">Helpers: Patroni (Postgres), Orchestrator / Group Replication (MySQL), replica-set elections (MongoDB, built in).</p>
    </div>
    <div class="block"><h3 class="block-title">🗺️ Three family shapes</h3>
      ${table(["Shape", "Who takes writes", "👍", "👎", "Examples"], [
        ["👑 Single leader", "one", "simple, no conflicts", "the leader is a bottleneck; failover", "Postgres, MySQL, MongoDB (per shard)"],
        ["👑👑 Multi-leader", "one per region", "fast local writes everywhere", "<b>conflicts</b>: two people change the same thing", "Postgres with pgactive/BDR, MySQL, offline apps"],
        ["🤝 Leaderless", "any replica; ask several", "no failover moment at all", "quorums, repair, stale reads", "ScyllaDB, Cassandra, Dynamo"],
      ])}
      <div class="grid g3">
        <div class="card"><h4>🕐 Last write wins</h4><p>The newest timestamp survives, the other is <b>silently dropped</b>. Simple; clocks must agree.</p></div>
        <div class="card"><h4>🧬 CRDTs</h4><p>Special counters, sets and texts that <b>always merge</b> to the same result. How shared documents can work.</p></div>
        <div class="card"><h4>🙋 Ask the app</h4><p>Keep both versions and let code (or a human) merge. Two shopping carts → union.</p></div>
      </div>
      <p><b>Physical</b> replication copies the disk changes byte for byte (same version, everything). <b>Logical</b> replication sends “row 5 changed to…” (pick tables, different versions, great for upgrades).</p>
    </div>
    <div class="block"><h3 class="block-title">👂 Keeping in step without a boss: gossip & fingerprint trees</h3>
      <div class="split"><div>
        <h4>🗣️ Gossip: who's awake?</h4>
        <p>In a cluster of 100 nodes, nobody asks everybody. Every second each node chats with <b>a few others</b>: “I'm fine, and I heard that number 7 has been quiet.” Like a rumour in the playground, the news reaches all 100 within a few rounds.</p>
        <p>No boss who can fail, and little traffic. Price: for a moment, not everyone knows the same.</p></div>
        <div>${bars([{ label: "Round 1", v: 4, text: "2", c: "var(--orange)" }, { label: "Round 3", v: 10, text: "8", c: "var(--orange)" }, { label: "Round 5", v: 33, text: "32", c: "var(--orange)" }, { label: "Round 7", v: 100, text: "everybody", c: "var(--green)" }], "If everyone who knows tells one more friend per round, the number doubles.")}</div></div>
      <h4>🌳 Merkle trees: are our copies the same?</h4>
      <p>Two copies of a billion rows. Comparing every row would take all day. So each copy makes <b>fingerprints</b> (hashes): one per group of rows, then one for each pair of fingerprints, up to <b>a single one at the top</b>. Same top? Then everything below is the same.</p>
      ${sketch(860, 300, `
        ${[[12, "🅰️ copy A"], [448, "🅱️ copy B"]].map(([ox, t], k) => {
          const bad = (i) => i === 0 || i === 2 || i === 5, N = [[195, 46], [95, 136], [295, 136], [40, 226], [145, 226], [245, 226], [345, 226]];
          const names = k ? ["7c…", "a1…", "e9…", "11…", "a4…", "0b…", "d2…"] : ["7f…", "a1…", "c3…", "11…", "a4…", "5d…", "d2…"];
          return `<text x="${ox + 14}" y="30">${t}</text>${[[0, 1], [0, 2], [1, 3], [1, 4], [2, 5], [2, 6]].map(([a, b]) => `<path d="M${ox + N[a][0]} ${N[a][1] + 18} L${ox + N[b][0]} ${N[b][1] - 18}" class="${bad(a) && bad(b) ? "ink s-accent" : "thin"}"/>`).join("")}${N.map(([x, y], i) => `<rect x="${ox + x - 42}" y="${y - 18}" width="84" height="36" rx="10" class="ink f-${bad(i) ? "red" : "green"}"/><text x="${ox + x}" y="${y + 6}" text-anchor="middle" class="code on-n">${names[i]}</text>`).join("")}${["rows 1–99", "100–199", "200–299", "300–399"].map((r, i) => `<text x="${ox + N[3 + i][0]}" y="272" text-anchor="middle" class="small">${r}</text>`).join("")}`; }).join("")}`, "Start at the top. Different? Look one step down. Only the <b>red</b> path needs checking, so only rows 200–299 travel over the network.")}
      <p class="muted">Amazon's Dynamo made both ideas famous, and Cassandra uses both. ScyllaDB gossips about who's alive, keeps its cluster map with Raft, and compares rows in small groups during repair ({{ch:scylla-inside}}). Git and blockchains use fingerprint trees too.</p>
    </div>
    <div class="note red"><h4>🚨 A replica is not a backup</h4><p><code>DROP TABLE orders;</code> is faithfully copied to every replica in milliseconds. You still need {{ch:backups}}.</p></div>
    ${quiz([
      { q: "Async replication, leader catches fire right after saying OK. The last write…", opts: ["may be lost", "is always safe"], ok: 0, why: "It might not have left the building yet." },
      { q: "Why 3 voters, not 2?", opts: ["So a majority still exists when one is down", "It looks nicer"], ok: 0, why: "With 2, losing one leaves 1 of 2: not a majority." },
      { q: "Two Merkle trees have the same fingerprint at the top. What now?", opts: ["Nothing: the copies are the same", "Compare all rows to be sure"], ok: 0, why: "One different row anywhere would change the top." },
      { q: "Two leaders at once is called…", opts: ["split brain", "double trouble"], ok: 0, why: "Prevented by majorities and fencing." },
    ])}
    ${recap(["Leader takes writes, followers replay its log.", "Async is fast, sync is safe, quorum is in between.", "Lag causes odd reads: route smartly.", "Failover = notice, elect by majority, redirect, fence.", "Gossip spreads news without a boss; Merkle trees find the differences quickly."])}`,
  });

  DB.add({
    id: "cap", part: "scale", level: 3, minutes: 14,
    title: "CAP, quorums & consistency",
    tag: "When the phone line between two shops is cut, you can be open or you can be right. Pick one.",
    html: () => `
    <div class="split">
      <div>
        <p>Hazel has two shops that phone each other after every sale. One day a storm cuts the line. Bruno walks into shop B: “One honey jar, please.” There's one left… or did shop A just sell it?</p>
        <p><b>Option C</b>onsistent: “Sorry, I can't check. Come back later.” <b>Right, but closed.</b><br><b>Option A</b>vailable: “Here you go!” <b>Open, but maybe wrong.</b></p>
        <p>That's the <b>CAP theorem</b>: during a network <b>P</b>artition you can keep <b>C</b> or <b>A</b>, not both.</p>
      </div>
      ${stage("cap", "The broken phone line", "cut it!")}
    </div>
    <div class="block"><h3 class="block-title">🧐 CAP without the myths</h3>
      ${table(["Myth", "Truth"], [
        ["“Pick two of three”", "You can't “not pick” P: cables <b>do</b> break. The choice is C or A <b>while</b> it's broken."],
        ["“This database <b>is</b> AP”", "It's often a setting, per table or even <b>per query</b>."],
        ["“C means the C in ACID”", "No! CAP's C = every read sees the latest write (linearizable). ACID's C = your rules hold."],
        ["“Available = 99.99% uptime”", "In CAP it means <i>every</i> living node must answer. A CP system with a majority can have superb uptime."],
      ])}
      <div class="formula"><b>PACELC</b>: if <b>P</b>artition → <b>A</b> or <b>C</b>; <b>E</b>lse (normal days) → <b>L</b>atency or <b>C</b>onsistency</div>
      <p>The “else” part matters every day: waiting for a far-away copy costs milliseconds even when nothing is broken.</p>
    </div>
    <div class="block"><h3 class="block-title">🗳️ Quorums: R + W &gt; N</h3>${lab("quorum", "Quorum calculator", "Find settings where readers always meet writers")}</div>
    <div class="block"><h3 class="block-title">🪜 The consistency ladder</h3>
      ${table(["Level", "Promise", "Feels like"], [
        ["🥇 <b>Linearizable</b> (strong)", "There's one true copy. Once anyone sees the new value, everyone does.", "One notebook on one table"],
        ["🥈 <b>Sequential / snapshot</b>", "Everyone sees the same story in the same order, maybe slightly late", "Watching the same film"],
        ["🥉 <b>Causal</b>", "Answers never appear before their questions", "A chat that makes sense"],
        ["🎗️ <b>Session</b>", "<b>You</b> see your own writes", "My comment is there!"],
        ["🌊 <b>Eventual</b>", "If everybody stops writing, all copies agree… some time", "Gossip in the playground"],
      ])}
    </div>
    <div class="block"><h3 class="block-title">🧭 Pick per feature, not per company</h3>
      <div class="grid g2">
        <div class="card c-top" style="border-top-color:var(--red)"><h4>🔒 Better closed than wrong</h4><p>Money, the last concert ticket, unique user names, who is the leader, door locks.</p></div>
        <div class="card c-top" style="border-top-color:var(--green)"><h4>🚪 Better open than perfect</h4><p>Likes, view counts, “last seen”, shopping carts, recommendations, caches.</p></div>
      </div>
    </div>
    ${quiz([
      { q: "N=3, W=3, R=1. Can a read be stale?", opts: ["Yes", "No"], ok: 1, why: "3 + 1 > 3. But one dead replica stops all writes." },
      { q: "N=3, W=1, R=1 gives you…", opts: ["speed, with possible stale reads", "strong consistency"], ok: 0, why: "1 + 1 = 2 ≤ 3." },
      { q: "A partition happens. A CP system will…", opts: ["refuse some requests", "answer with old data"], ok: 0, why: "It prefers an error to a lie." },
    ])}
    ${recap(["During a partition: consistent or available.", "On normal days: latency or consistency (PACELC).", "R + W > N makes readers and writers overlap.", "Choose the level per feature."])}`,
  });

  DB.add({
    id: "distributed", part: "scale", level: 4, minutes: 18,
    title: "Consensus & distributed transactions",
    tag: "How a group of forgetful, unreliable computers agree on one truth.",
    html: () => `
    <div class="split">
      <div>
        <p>Five squirrels must agree on tomorrow's honey price. Messages get lost, some squirrels nap, nobody has a perfect watch. Agreeing anyway is called <b>consensus</b>, and algorithms like <b>Raft</b> and <b>Paxos</b> solve it.</p>
        <p>The heart of it is one simple fact: <span class="hl">any two majorities share at least one member</span>. So a new majority always contains someone who remembers the last decision.</p>
      </div>
      ${stage("distributed", "Raft: vote for a leader", "hold an election")}
    </div>
    <div class="block"><h3 class="block-title">🗳️ Raft in six taps</h3>
      ${seq({
        title: "From election to commit",
        actors: [{ e: "🐿️", n: "Node A", c: "var(--n-orange)" }, { e: "🦊", n: "Node B", c: "var(--n-blue)" }, { e: "🐻", n: "Node C", c: "var(--n-green)" }],
        steps: [
          { at: 0, l: "⏰ no leader?", n: "Nobody has heard from a leader for a while. Node A's random timer rings first. It starts <b>term 2</b> and votes for itself." },
          { f: 0, t: 1, l: "vote for me?", n: "“My diary is at least as complete as yours!”" },
          { f: 1, t: 0, l: "yes ✔", n: "2 of 3 votes is a <b>majority</b>. A is the leader.", c: "var(--green)" },
          { f: 0, t: 2, l: "log #8: honey=7", n: "A client writes to A. A adds it to its log and sends it to everyone (B gets it too)." },
          { f: 1, t: 0, l: "#8 saved ✔", n: "B confirms. Now a majority (A + B) has it: the entry is <b>committed</b>, even if C is asleep.", c: "var(--green)" },
          { f: 0, t: 2, l: "💓 #8 is final", n: "Heartbeats carry the news. C catches up whenever it wakes." },
        ],
      })}
      ${table(["Nodes", "Majority", "May fail"], [["3", "2", "1"], ["5", "3", "2"], ["7", "4", "3"], ["4", "3", "still only 1: even numbers don't help"]])}
      <p class="muted">Raft lives inside etcd (Kubernetes' memory), CockroachDB, TiDB, YugabyteDB, ScyllaDB (its cluster map and schema), Kafka's KRaft and more. MongoDB's elections are Raft-like.</p>
    </div>
    <div class="block"><h3 class="block-title">💍 Two-phase commit (2PC)</h3>
      <p>A transaction over two shards must finish on <b>both</b> or <b>neither</b>. It works like a wedding:</p>
      ${comic([
        { e: "🧑‍⚖️❓", say: "Do you, shard 1…?", t: "<b>Phase 1, prepare:</b> the coordinator asks everyone “can you commit?”" },
        { e: "🗄️👍🗄️👍", say: "I do!", t: "Each shard writes the change to its log, holds the locks and <b>promises</b>." },
        { e: "🧑‍⚖️💒", say: "Then commit!", t: "<b>Phase 2:</b> all said yes → commit. Anyone said no → everybody rolls back." },
        { e: "🧑‍⚖️💤", say: "…zzz", t: "The weak spot: if the coordinator vanishes after “I do”, the shards <b>wait with their locks held</b>." },
      ])}
      <p>Modern distributed databases fix the weak spot by making the coordinator itself a Raft group.</p>
    </div>
    <div class="block"><h3 class="block-title">🧵 Saga: undo with a kind word</h3>
      <p>Between separate services you usually can't use 2PC. A <b>saga</b> is a chain of small local transactions, each with a <b>compensation</b> that undoes it.</p>
      ${flow([{ e: "🧾", t: "Create order", s: "undo: cancel it" }, { e: "💳", t: "Take money", s: "undo: refund", c: "var(--n-pink)" }, { e: "🍯", t: "Reserve honey", s: "💥 sold out!", c: "var(--n-red)" }, { e: "↩️", t: "Refund", s: "compensate", c: "var(--n-blue)", a: "go back" }, { e: "❌", t: "Cancel order", s: "compensate", c: "var(--n-purple)" }])}
    </div>
    <div class="block"><h3 class="block-title">🕰️ Nobody knows what time it is</h3>
      <p>Two computers' clocks can differ by milliseconds or more, so “which happened first?” is a hard question.</p>
      ${flips([
        { e: "🔢", t: "Logical clocks", c: "var(--n-yellow)", back: "<p><b>Lamport</b> and <b>vector clocks</b> count events instead of seconds. “I've seen message 7, so mine is 8.”</p>" },
        { e: "🛰️", t: "TrueTime", c: "var(--n-blue)", back: "<p>Google <b>Spanner</b> uses GPS and atomic clocks to say “it's between 12:00:00.001 and .004”, and waits out the doubt.</p>" },
        { e: "🧬", t: "Hybrid clocks", c: "var(--n-green)", back: "<p><b>HLC</b> = wall clock + a counter. Used by CockroachDB, YugabyteDB and MongoDB.</p>" },
      ])}
    </div>
    <div class="block"><h3 class="block-title">🌍 Distributed SQL (“NewSQL”)</h3>
      <p>SQL + ACID on the outside; Raft groups, shards and 2PC on the inside. The table is cut into <b>ranges</b>; each range is a small Raft group with its own leader.</p>
      ${table(["Database", "Speaks", "Known for"], [["Google Spanner", "GoogleSQL, PostgreSQL flavour", "The original; TrueTime; cloud service"], ["CockroachDB", "PostgreSQL wire protocol", "Serializable by default, survives regions"], ["YugabyteDB", "PostgreSQL (reuses its code) + Cassandra-like API", "Open source"], ["TiDB", "MySQL", "Adds column storage for reports (HTAP)"], ["Vitess / Citus", "MySQL / Postgres", "Sharding layers over the classics"]])}
      <div class="note orange"><h4>💸 The price tag</h4><p>Each commit needs a majority to answer, so a write takes milliseconds in one region and <b>100+ ms</b> across continents. If one Postgres is enough, it's simpler <b>and</b> faster.</p></div>
    </div>
    ${quiz([
      { q: "5 nodes, 2 are down. Can Raft still commit?", opts: ["Yes, 3 is a majority", "No"], ok: 0, why: "It stops only when 3 are gone." },
      { q: "Order service and payment service have separate databases. How do you keep them in step?", opts: ["A saga with compensations", "Hope"], ok: 0, why: "Local transactions + undo steps (and an outbox, {{ch:patterns}})." },
    ])}
    ${recap(["Consensus: a majority agrees, and majorities always overlap.", "Raft elects a leader who replicates a log.", "2PC = prepare, then commit, across shards; sagas undo with compensations.", "Distributed SQL packs all this behind normal SQL, for a price in latency."])}`,
  });
})();
