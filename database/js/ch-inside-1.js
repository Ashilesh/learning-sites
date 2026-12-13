/* Part 3 · Under the hood (1) — storage, indexes, btree, index-types, lsm */
(function () {
  const { stage, eli5, flips, table, quiz, recap, term, comic, flow, sketch, steps, seq, tabs, lab, dodont, stepper, cells, bars } = DB;

  DB.add({
    id: "storage", part: "inside", level: 2, minutes: 14,
    title: "Pages, heap & memory",
    tag: "Where the rows really sleep: in small equal boxes called pages, and why the counter beats the cellar.",
    html: () => `
    <div class="split">
      <div>
        <p>A disk doesn't hand out single letters; it hands out <b>blocks</b>. So a database cuts its files into equal boxes called <b>pages</b>: 8 KB in PostgreSQL, 16 KB in MySQL's InnoDB. <span class="hl">A page is the smallest thing it ever reads or writes.</span></p>
        <p>Want one row of 100 bytes? You get the whole page with its 80 neighbours. That's why keeping things that are used together <b>near each other</b> matters so much.</p>
      </div>
      ${stage("storage", "Counter & cellar", "ask for pages")}
    </div>
    ${eli5("<p>The <b>cellar</b> (disk) is huge but far away. The <b>kitchen counter</b> (memory) is small but right here. The cook brings up a whole <b>crate</b> (page), not one potato, and leaves it on the counter in case it's needed again. When the counter is full, the crate nobody touched for longest goes back down.</p>", "🧑‍🍳")}
    <div class="block"><h3 class="block-title">📄 Inside one page</h3>
      ${cells([{ label: "page 42", cells: [{ v: "header", s: "who am I?", c: "var(--n-purple)", w: 2 }, { v: "①②③④", s: "line pointers →", c: "var(--n-yellow)", w: 2 }, { v: "free space", s: "grows smaller from both sides", w: 5 }, { v: "row ④", c: "var(--n-green)", w: 2 }, { v: "row ③", c: "var(--n-blue)", w: 2 }, { v: "row ②", dim: true, s: "dead", w: 2 }, { v: "row ①", c: "var(--n-orange)", w: 2 }] }], "A <b>slotted page</b>: the little pointers grow from the left, the rows from the right. A row's address is (page, slot), e.g. <code>(42, 3)</code>. Rows can shuffle inside the page without their address changing.")}
      ${term([
        ["Heap", "A table's rows in no particular order, wherever there's room (Postgres).", "var(--n-yellow)"],
        ["Clustered table", "The table <b>is</b> a B+tree sorted by primary key (InnoDB, SQL Server).", "var(--n-blue)"],
        ["Buffer pool", "The pages currently in RAM. <code>shared_buffers</code> in Postgres.", "var(--n-green)"],
        ["Dirty page", "Changed in RAM, not yet written to disk.", "var(--n-orange)"],
        ["Cache hit ratio", "How often the page was already in RAM. For a busy shop, aim for 99%.", "var(--n-pink)"],
        ["Overflow / TOAST", "Big values (a long story, a photo) are cut up and stored elsewhere.", "var(--n-purple)"],
      ])}
    </div>
    <div class="block"><h3 class="block-title">🐇🐢 How slow is slow?</h3>
      <p>If one trip to RAM took <b>1 second</b>…</p>
      ${table(["Where", "Real time (about)", "If RAM were 1 second"], [["🧠 RAM", "100 ns", { t: "1 second", c: "yes" }], ["💾 NVMe SSD, random read", "100 µs", { t: "17 minutes", c: "mid" }], ["🏢 Another machine, same data centre", "500 µs", { t: "1.4 hours", c: "mid" }], ["💿 Spinning disk, random read", "10 ms", { t: "28 hours", c: "no" }], ["🌍 Round trip across an ocean", "150 ms", { t: "17 days", c: "no" }]])}
      <p>So a database does two things all day: <b>avoid the trip</b> (cache, indexes) and <b>make trips count</b> (read in order, in big gulps: sequential reads are far cheaper than jumping around).</p>
    </div>
    <div class="block"><h3 class="block-title">📚 Row store vs 🥞 column store</h3>
      ${cells([
        { label: "row store", cells: [{ v: "1", c: "var(--n-orange)" }, { v: "cookie", c: "var(--n-orange)" }, { v: "3", c: "var(--n-orange)" }, { v: "2", c: "var(--n-blue)" }, { v: "pie", c: "var(--n-blue)" }, { v: "7", c: "var(--n-blue)" }, { v: "3", c: "var(--n-green)" }, { v: "soup", c: "var(--n-green)" }, { v: "5", c: "var(--n-green)" }] },
        { label: "column store", cells: [{ v: "1", c: "var(--n-orange)" }, { v: "2", c: "var(--n-blue)" }, { v: "3", c: "var(--n-green)" }, { v: "cookie", c: "var(--n-orange)" }, { v: "pie", c: "var(--n-blue)" }, { v: "soup", c: "var(--n-green)" }, { v: "3", c: "var(--n-orange)" }, { v: "7", c: "var(--n-blue)" }, { v: "5", c: "var(--n-green)" }] },
      ], "Same nine values. Row store: one snack sits together (great to fetch or change a snack). Column store: all prices sit together (great for “average price”, and it squeezes very small).")}
    </div>
    ${quiz([
      { q: "You read one 100-byte row from Postgres. How much comes off the disk?", opts: ["100 bytes", "8 KB, the whole page", "The whole table"], ok: 1, why: "Pages are the smallest unit of I/O." },
      { q: "“Average price of 1 billion orders” is faster in a…", opts: ["row store", "column store"], ok: 1, why: "It reads only the price column, nicely compressed." },
    ])}
    ${recap(["Rows live in fixed-size pages; a row's address is (page, slot).", "The buffer pool keeps hot pages in RAM, which is about 1,000× faster than an SSD.", "Row stores suit the shop floor; column stores suit the report room."])}`,
  });

  DB.add({
    id: "indexes", part: "inside", level: 2, minutes: 13,
    title: "Indexes: the magic little book",
    tag: "How to find one nut in a billion without digging up the forest.",
    html: () => `
    <div class="split">
      <div>
        <p>You want the page about <b>otters</b> in a 900-page animal book. Do you read all 900 pages? No! You flip to the <b>index at the back</b>: “otter … 412”. Three seconds.</p>
        <p>A database index is exactly that: a separate, <b>sorted</b> little book that says “this value → that address”.</p>
        ${sql`CREATE INDEX snacks_name_idx ON snacks (name);`}
      </div>
      ${stage("indexes", "Scan vs index race", "start the race")}
    </div>
    <div class="block"><h3 class="block-title">🏁 Feel the difference</h3>${lab("scan", "Grow the table", "Drag from 10 rows to a billion")}</div>
    <div class="block"><h3 class="block-title">🪜 Why sorted is so powerful: halving</h3>
      <p>Think of a number between 1 and 1,000. With “higher / lower” I need at most <b>10</b> guesses, because each answer throws away <b>half</b>. For a <b>billion</b>, only <b>30</b>. Databases throw away far more than half per step ({{ch:btree}}), so they need just 3 to 5.</p>
      ${bars([{ label: "1 thousand", v: 33, text: "10 guesses" }, { label: "1 million", v: 66, text: "20 guesses", c: "var(--blue)" }, { label: "1 billion", v: 100, text: "30 guesses", c: "var(--purple)" }], "Data × 1,000 → only 10 more guesses. That's called <b>logarithmic</b>, and it's the nearest thing to magic in computing.")}
    </div>
    <div class="block"><h3 class="block-title">💸 Indexes aren't free</h3>
      <div class="grid g3">
        <div class="note orange"><h4>✍️ Slower writes</h4><p>Every INSERT must also update <b>every</b> index. Ten indexes = eleven places to write.</p></div>
        <div class="note pink"><h4>💽 More space</h4><p>Indexes can grow bigger than the table itself, and they compete for RAM.</p></div>
        <div class="note blue"><h4>🤷 Sometimes useless</h4><p>If 60% of the rows match, reading everything is quicker. The planner will skip your index.</p></div>
      </div>
      ${dodont(["Index the columns you filter, join or sort by.", "Index foreign keys (Postgres does <b>not</b> do it for you).", "Prefer columns with many different values (high <b>selectivity</b>).", "Drop indexes nobody uses: check <code>pg_stat_user_indexes</code>."], ["Index every column “to be safe”.", "Index a yes/no column alone (use a partial index).", "Wrap the column: <code>WHERE lower(name) = 'x'</code> can't use an index on <code>name</code>.", "Start a search with a wildcard: <code>LIKE '%pie'</code>."])}
    </div>
    <div class="block"><h3 class="block-title">🕵️ Did it use my index?</h3>
      ${code({ lang: "sql", title: "ask the planner", out: "Index Scan using snacks_name_idx on snacks  (actual time=0.021..0.022 rows=1)\n  Index Cond: (name = 'berry pie'::text)\nExecution Time: 0.041 ms" })`EXPLAIN ANALYZE SELECT * FROM snacks WHERE name = 'berry pie';`}
      <p class="muted">“Seq Scan” on a huge table for one row is your hint that an index is missing. More in {{ch:planner}}.</p>
    </div>
    ${quiz([
      { q: "Which query can use an index on <code>name</code>?", opts: ["WHERE name LIKE 'ber%'", "WHERE name LIKE '%pie'"], ok: 0, why: "A sorted book helps if you know the <b>beginning</b> of the word." },
      { q: "Why not index everything?", opts: ["Each write must update every index", "It's forbidden"], ok: 0, why: "Indexes trade write speed and space for read speed." },
      { q: "A table has 50 rows. Postgres ignores your index. Is it broken?", opts: ["Yes", "No, reading one page is quicker"], ok: 1, why: "For tiny tables a scan wins." },
    ])}
    ${recap(["An index is a sorted copy of some columns plus addresses.", "It turns reading millions of pages into reading three or four.", "It costs write speed and space, so index what you search, not everything."])}`,
  });

  DB.add({
    id: "btree", part: "inside", level: 3, minutes: 15,
    title: "Inside a B+tree",
    tag: "The wide, flat, always-balanced tree behind almost every index in the world.",
    html: () => `
    <div class="split">
      <div>
        <p>A <b>B+tree</b> is a tree of pages. At the top, the <b>root</b>: a page full of <b>signposts</b>. Follow the right one down, and down again, until you reach a <b>leaf</b> with the real entries.</p>
        <p>Its secret is being <span class="hl">wide, not tall</span>. One page holds hundreds of signposts, so every step throws away 99.7% of the data.</p>
        <div class="formula">300 signposts per page → 300 × 300 × 300 = <b>27 million</b> keys in 3 steps, 8 billion in 4</div>
      </div>
      ${stage("btree", "A tree of signposts", "search it")}
    </div>
    <div class="block"><h3 class="block-title">🌱 Grow your own</h3>${lab("btree", "B+tree builder", "Insert numbers and watch pages split")}</div>
    <div class="block"><h3 class="block-title">✨ Four reasons everyone loves it</h3>
      ${flips([
        { e: "⚖️", t: "Always balanced", c: "var(--n-green)", back: "<p>It grows from the <b>top</b>, so every leaf is equally deep. No unlucky slow branch.</p>" },
        { e: "↔️", t: "Range scans", c: "var(--n-blue)", back: "<p>Leaves are <b>linked</b> like train cars. “Price from 3 to 7”: find 3, then just walk right.</p>" },
        { e: "🔃", t: "Sorted for free", c: "var(--n-orange)", back: "<p><code>ORDER BY price LIMIT 10</code> reads ten entries and stops. No sorting!</p>" },
        { e: "🧠", t: "Top stays in RAM", c: "var(--n-purple)", back: "<p>The root and middle pages are tiny compared with the data, so usually only the leaf needs a disk read.</p>" },
      ], "g4")}
    </div>
    <div class="block"><h3 class="block-title">✂️ The story of a page split</h3>
      ${comic([
        { e: "📦📦📦", say: "Room for one more!", t: "Key 25 belongs in this leaf, and there's a gap. <b>Slide it in.</b> Done." },
        { e: "📦📦📦😰", say: "I'm full!", t: "Key 27 arrives but the page is <b>full</b>." },
        { e: "📦📦 ✂️ 📦📦", say: "Split!", t: "Make a new page, move <b>half</b> the keys there, and add a signpost in the parent." },
        { e: "🌱⬆️", say: "Even the root…", t: "If parents fill up too, the split climbs. When the <b>root</b> splits, the tree grows one level." },
      ])}
      <div class="note orange"><h4>🎲 Why random UUIDs hurt</h4><p>Keys in order (1, 2, 3… or <b>UUIDv7</b>, which starts with the time) always land in the <b>right-most</b> page: tidy, full, already in RAM. Random keys (UUIDv4) land <b>everywhere</b>: half-full pages, splits all over, and the whole index must stay in RAM. See {{ch:design}}.</p></div>
    </div>
    <div class="block"><h3 class="block-title">🏠 Two ways to hang the rows</h3>
      ${table(["", "Heap + indexes (Postgres)", "Clustered index (InnoDB, SQL Server)"], [["Where's the row?", "In the heap; every index holds its address", "Inside the leaf of the <b>primary key</b> tree"], ["Find by primary key", "Index, then heap (1 hop more)", { t: "Straight to the row", c: "yes" }], ["Find by another index", "Index, then heap", "That index → primary key → walk the main tree"], ["Range over the PK", "Rows may be scattered", { t: "Rows sit side by side", c: "yes" }], ["Fat primary key", "No big deal", { t: "Copied into every index!", c: "no" }]])}
    </div>
    ${quiz([
      { q: "A B+tree holds 20 million keys, 300 per page. About how many pages does one search read?", opts: ["3", "24", "66,000"], ok: 0, why: "300³ = 27 million. Three levels are enough." },
      { q: "Why are the leaves linked together?", opts: ["For range scans", "For decoration"], ok: 0, why: "Find the start, then walk sideways." },
      { q: "Which key keeps pages fullest?", opts: ["Random UUIDv4", "Time-ordered UUIDv7"], ok: 1, why: "New keys always go to the right edge." },
    ])}
    ${recap(["A B+tree is wide and flat: 3 or 4 page reads find any key among millions or billions.", "Leaves are sorted and linked, so ranges and ORDER BY are cheap.", "Full pages split; ordered keys keep things tidy."])}`,
  });

  DB.add({
    id: "index-types", part: "inside", level: 3, minutes: 17,
    title: "The index toolbox",
    tag: "Composite, covering, partial, hash, GIN, GiST, BRIN, bitmap, vector: the right tool for each job.",
    html: () => `
    <div class="split">
      <div>
        <p>The B+tree is the hammer. But not everything is a nail: searching <b>inside</b> a JSON document, “what's near me?”, or ten years of log lines each have a better tool.</p>
        <p>First the tricks that make a <b>normal</b> index smarter, then the special shapes.</p>
      </div>
      ${stage("index-types", "The toolbox", "tap a tool")}
    </div>
    <div class="block"><h3 class="block-title">📞 Composite indexes and the phone-book rule</h3>
      <p>A phone book is sorted by <b>last name, then first name</b>. Finding “Fox, Fern” is easy. All the “Fox”es: easy. Everyone called <b>Fern</b>? Useless: you must read it all. That's the <b>leftmost prefix</b> rule.</p>
      ${code({ lang: "sql", title: "INDEX ON orders (animal_id, day)" })`
        WHERE animal_id = 1                       -- ✅ first column
        WHERE animal_id = 1 AND day > '2026-11-01' -- ✅✅ perfect: equals first, range last
        WHERE animal_id = 1 ORDER BY day DESC      -- ✅ already sorted
        WHERE day > '2026-11-01'                   -- 🐢 skips the first column`}
      <div class="note green"><h4>🎯 Recipe: <b>E</b>quals, <b>S</b>ort, <b>R</b>ange</h4><p>Order the columns: those you compare with <code>=</code> first, then the one you <b>sort</b> by, then the <b>range</b>. (PostgreSQL 18+ can “skip scan” past a missing first column when it has few values, but don't count on it.)</p></div>
    </div>
    <div class="block"><h3 class="block-title">🧠 Four smart tricks</h3>
      ${flips([
        { e: "🎒", t: "Covering", s: "carry the answer along", c: "var(--n-green)", back: "<p><code>(animal_id) INCLUDE (qty)</code>: the answer is <b>in the index</b>, so the table isn't visited at all: an <b>index-only scan</b>.</p>" },
        { e: "✂️", t: "Partial", s: "index only what matters", c: "var(--n-orange)", back: "<p><code>WHERE status = 'open'</code>: 1% of the rows, 1% of the size. Super for queues and soft deletes.</p>" },
        { e: "🧪", t: "Expression", s: "index a calculation", c: "var(--n-purple)", back: "<p><code>ON animals (lower(email))</code> makes <code>WHERE lower(email) = …</code> quick.</p>" },
        { e: "☝️", t: "Unique", s: "a rule and an index", c: "var(--n-blue)", back: "<p>No two alike, guaranteed even when 100 people click at once. (Checking in your app first is <b>not</b> enough!)</p>" },
      ], "g4")}
    </div>
    <div class="block"><h3 class="block-title">🧰 Special shapes</h3>
      ${table(["Index", "Picture it as", "Great for", "Where"], [
        ["🌳 <b>B-tree</b>", "A sorted phone book", "=, &lt;, &gt;, BETWEEN, ORDER BY, LIKE 'abc%'", "everywhere; the default"],
        ["#️⃣ <b>Hash</b>", "Numbered coat pegs", "only <code>=</code>", "Postgres, in-memory engines"],
        ["📖 <b>GIN</b> (inverted)", "The index at the back of a book: word → pages", "full-text, JSONB, arrays, “contains”", "Postgres; Elasticsearch works this way"],
        ["🗺️ <b>GiST / R-tree</b>", "Boxes inside bigger boxes", "maps, shapes, “nearest”, overlapping bookings", "Postgres + PostGIS, MySQL, SQLite"],
        ["🧱 <b>BRIN</b>", "“Shelf 1-100: January”", "huge tables in natural order (logs); tiny size", "Postgres"],
        ["🔲 <b>Bitmap</b>", "Rows of yes/no lights you can AND together", "few-valued columns in reports", "Oracle, warehouses; built on the fly in Postgres"],
        ["🌸 <b>Bloom filter</b>", "A bouncer who says “definitely not here”", "skipping files", "ScyllaDB, Cassandra, RocksDB, Parquet"],
        ["🧲 <b>HNSW / IVF</b> (vector)", "Cities, streets, houses of similar things", "nearest meaning, AI search", "pgvector, MongoDB, Qdrant"],
      ])}
      ${tabs([
        { label: "📖 Full-text", html: sql`
          CREATE INDEX recipes_fts ON recipes USING gin (to_tsvector('english', body));
          SELECT title FROM recipes
          WHERE to_tsvector('english', body) @@ websearch_to_tsquery('english', 'honey -nuts');` },
        { label: "📦 JSONB", html: sql`
          CREATE INDEX snacks_attrs ON snacks USING gin (attrs jsonb_path_ops);
          SELECT name FROM snacks WHERE attrs @> '{"vegan": true, "crunchy": true}';` },
        { label: "📍 Nearby", html: sql`
          CREATE INDEX shops_geo ON shops USING gist (location);
          SELECT name FROM shops ORDER BY location <-> point '(60.17, 24.94)' LIMIT 5;` },
        { label: "📅 No double booking", html: sql`
          -- the same room can't have two overlapping stays. The index enforces it!
          ALTER TABLE bookings ADD EXCLUDE USING gist (room WITH =, during WITH &&);` },
        { label: "🧱 BRIN", html: sql`
          -- a few KB instead of many GB, for a time-ordered log
          CREATE INDEX logs_time ON logs USING brin (created_at);` },
      ])}
    </div>
    ${quiz([
      { q: "Index on (town, name). Which is slow?", opts: ["WHERE town = 'Oakville'", "WHERE name = 'Pip'", "WHERE town = 'Oakville' AND name = 'Pip'"], ok: 1, why: "name is the second column: the phone-book rule." },
      { q: "Find recipes that contain the word “honey”.", opts: ["B-tree", "GIN (inverted)", "BRIN"], ok: 1, why: "word → list of rows, like the back of a book." },
      { q: "10 billion log lines written in time order, filtered by day, tiny index wanted.", opts: ["BRIN", "Hash"], ok: 0, why: "It stores just min/max per block of pages." },
    ])}
    ${recap(["Composite: equals, sort, range; the leftmost column matters.", "Covering, partial and expression indexes make B-trees smarter and smaller.", "GIN for “contains”, GiST for maps, BRIN for giant ordered logs, HNSW for meaning."])}`,
  });

  DB.add({
    id: "lsm", part: "inside", level: 3, minutes: 17,
    title: "LSM trees: never erase, just add",
    tag: "How ScyllaDB, Cassandra and RocksDB swallow millions of writes: a notepad, a sorted tray, and a nightly tidy-up.",
    html: () => `
    <div class="split">
      <div>
        <p>A B-tree edits pages <b>in place</b>, which means jumping all over the disk. An <b>LSM tree</b> (log-structured merge tree) has another idea: <span class="hl">never change a file. Only add new ones, and merge them later.</span></p>
        ${steps(["Jot the change in a <b>commit log</b> (so a crash can't lose it).", "Put it in a sorted tray in RAM: the <b>memtable</b>. Tell the user “done!”", "Tray full? <b>Flush</b> it to disk as one sorted, unchangeable file: an <b>SSTable</b>.", "Now and then <b>compact</b>: merge files, keep the newest of each key."])}
      </div>
      ${stage("lsm", "Tray → file → merge", "write something")}
    </div>
    ${eli5("<p>You don't rub things out in your diary. You write “Sam's phone number is <b>now</b> 555” on today's page. To look it up, read from the <b>newest</b> page backwards. Once a month you copy the diary neatly and leave out the old, crossed-out stuff. That's compaction.</p>", "📔")}
    ${lab("lsm", "The LSM machine", "Write, delete, flush, compact, read")}
    <div class="block"><h3 class="block-title">🌸 Bloom filters: the clever bouncer</h3>
      <p>A read may have to check many files. To skip most of them, each file has a <b>Bloom filter</b>: a tiny row of lights that can say <b>“definitely not here”</b> or <b>“maybe here”</b>.</p>
      ${lab("bloom", "Bloom filter", "32 lights, 3 hash functions")}
    </div>
    <div class="block"><h3 class="block-title">🌀 Compaction styles</h3>
      ${table(["Strategy", "How it merges", "Best for", "Price"], [
        ["<b>Size-tiered</b>", "When ~4 files are about the same size, merge them into a bigger one", "lots of writes", "needs up to 2× disk space; reads check more files"],
        ["<b>Leveled</b>", "Files sit in levels, each 10× bigger; no overlaps inside a level", "lots of reads and updates", "rewrites data many times"],
        ["<b>Time-window</b>", "One group of files per hour/day; drop the whole file when it expires", "time-series with TTL", "don't update old data"],
        ["<b>Incremental</b> (ScyllaDB)", "Size-tiered, but in small 1 GB pieces", "general use", "only a little spare disk needed"],
      ])}
    </div>
    <div class="block"><h3 class="block-title">🥊 B-tree vs LSM</h3>
      ${table(["", "🌳 B-tree", "📚 LSM tree"], [["A write…", "finds the page and edits it", { t: "appends; very fast", c: "yes" }], ["A read…", { t: "one walk down the tree", c: "yes" }, "memtable + several files (bloom filters help)"], ["Background work", "a little (vacuum, checkpoints)", { t: "compaction, all the time", c: "mid" }], ["Deletes", "remove or mark the entry", "write a <b>tombstone</b>; space comes back later"], ["Found in", "Postgres, MySQL, SQLite, MongoDB (WiredTiger)", "ScyllaDB, Cassandra, RocksDB, HBase, CockroachDB, TiDB"]])}
      <div class="grid g3">
        <div class="note"><h4>✍️ Write amplification</h4><p>1 byte from you → how many bytes written to disk in the end?</p></div>
        <div class="note pink"><h4>👀 Read amplification</h4><p>1 row wanted → how many places were checked?</p></div>
        <div class="note blue"><h4>📦 Space amplification</h4><p>1 GB of real data → how many GB on disk?</p></div>
      </div>
      <p><b>The RUM law:</b> you can make two of them small, never all three. Every storage engine is a choice about which one to pay.</p>
    </div>
    ${quiz([
      { q: "How does an LSM tree delete a row?", opts: ["Rubs it out of every file", "Writes a tombstone"], ok: 1, why: "Files never change. The tombstone hides older versions until compaction removes both." },
      { q: "A Bloom filter says “maybe”. Then…", opts: ["the key is certainly there", "we must look in the file to be sure"], ok: 1, why: "It can be wrong about “yes”, never about “no”." },
      { q: "Which has cheaper writes?", opts: ["B-tree", "LSM tree"], ok: 1, why: "Append to a log + put in RAM. No hunting for the right page." },
    ])}
    ${recap(["LSM: log + memtable → immutable sorted files → compaction.", "Bloom filters let reads skip files; tombstones mark deletes.", "Great for floods of writes; the price is background merging.", "You can't minimise read, write and space costs all at once."])}`,
  });
})();
