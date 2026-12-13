/* Part 8 · Pro skills (1) — design, performance, migrations, backups, operations */
(function () {
  const { stage, eli5, flips, table, quiz, recap, term, comic, flow, sketch, steps, seq, tabs, lab, dodont, stepper, cells, bars, checklist } = DB;

  DB.add({
    id: "design", part: "pro", level: 3, minutes: 23,
    title: "Design decisions: small & big",
    tag: "Thirteen forks in the road every project meets, with the trade-offs on the signposts.",
    html: () => `
    <div class="split">
      <div>
        <p>Good engineers rarely say “always”. They say <b>“it depends, and here is on what”</b>. This chapter collects the choices you'll meet again and again, from tiny (what's an id?) to huge (one database per customer?).</p>
        <p><span class="hl">Ask two things: how hard is it to change later? and what happens when we grow ×100?</span></p>
      </div>
      ${stage("design", "The fork in the road", "choose a path")}
    </div>
    <div class="block"><h3 class="block-title">🪪 1. What should an id look like?</h3>
      ${table(["Kind", "Example", "👍", "👎"], [
        ["🔢 <b>bigint identity</b>", "<code>1042</code>", "8 bytes, ordered, easy to read", "visitors can count your orders; hard across shards"],
        ["🎲 <b>UUIDv4</b>", "<code>9f1c…-4…</code>", "made anywhere, unguessable", "16 bytes, random → messy indexes ({{ch:btree}})"],
        ["🕐 <b>UUIDv7</b> ⭐", "<code>0193a…-7…</code>", "made anywhere <b>and</b> time-ordered", "16 bytes; shows when it was created"],
        ["❄️ <b>Snowflake id</b>", "<code>1187306…</code>", "8 bytes, time-ordered, many machines", "needs machine numbers and good clocks"],
        ["🏷️ <b>Natural key</b>", "e-mail", "no extra column", "people change their e-mail!"],
      ])}
      <p><b>Good default:</b> bigint inside one database; UUIDv7 when ids are created in several places. For public links you can add a separate random id.</p>
    </div>
    <div class="block"><h3 class="block-title">🕰️ 2. Time · 💰 3. Money · 👻 4. NULL · 🎨 5. Enums</h3>
      <div class="grid g2">
        <div class="card"><h4>🕰️ Time</h4><p>Moments: <code>timestamptz</code>, kept in UTC, turned into local time on the screen. <b>Future</b> appointments: save local time <b>and</b> the zone name (“9:00, Europe/Helsinki”), because governments change the rules. Birthdays: <code>date</code>.</p></div>
        <div class="card"><h4>💰 Money</h4><p><code>numeric</code> or whole cents, plus a <b>currency</b> column. Never float. Don't overwrite a balance: append lines to a <b>ledger</b> and add them up.</p></div>
        <div class="card"><h4>👻 NULL</h4><p>Make columns <code>NOT NULL</code> unless “unknown” is a real answer. Fewer ghosts, simpler queries.</p></div>
        <div class="card"><h4>🎨 Fixed choices</h4><p><code>CHECK (status IN (…))</code> is easy to change; a small <b>look-up table</b> is best if choices have extra info; native <code>ENUM</code>s are compact but awkward to shrink.</p></div>
      </div>
    </div>
    <div class="block"><h3 class="block-title">🗑️ 6. Really delete, or only hide?</h3>
      ${table(["Choice", "How", "Watch out"], [
        ["Hard delete", "<code>DELETE</code>", "gone (except in backups); simplest and best for privacy"],
        ["Soft delete", "<code>deleted_at timestamptz</code>", "every query needs <code>WHERE deleted_at IS NULL</code>; use a view and <b>partial unique indexes</b>"],
        ["Archive", "move to <code>orders_archive</code>", "the main table stays small; two places to look"],
      ])}
    </div>
    <div class="block"><h3 class="block-title">📜 7. Keeping history</h3>
      ${tabs([
        { label: "Audit table", html: `<p>A trigger copies each change: who, when, old, new.</p>${sql`
          CREATE TABLE snacks_audit (at timestamptz DEFAULT now(), who text, op text, old jsonb, new jsonb);`}` },
        { label: "Versions with dates", html: `<p>“What was the price on 5 May?”</p>${sql`
          CREATE TABLE prices (snack_id bigint, price numeric(8,2), valid tstzrange,
            EXCLUDE USING gist (snack_id WITH =, valid WITH &&));        -- no overlaps!
          SELECT price FROM prices WHERE snack_id = 4 AND valid @> '2026-05-05'::timestamptz;`}` },
        { label: "Event sourcing", html: "<p>Store only the events; the current state is the sum of them. Powerful, and a big commitment ({{ch:patterns}}).</p>" },
      ])}
    </div>
    <div class="block"><h3 class="block-title">📖 8. Pages of results</h3>
      ${lab("paging", "OFFSET vs keyset", "Drag to page 100,000")}
    </div>
    <div class="block"><h3 class="block-title">📦 9. JSON column or real columns?</h3>
      <div class="grid g2"><div class="note blue"><h4>Real column when…</h4><p>you filter, join or sort by it, it needs a rule, or nearly every row has it.</p></div><div class="note green"><h4>JSONB when…</h4><p>it varies per row (a pie's slices, a tea's temperature), comes from outside, or is always read whole.</p></div></div>
    </div>
    <div class="block"><h3 class="block-title">🌳 10. Trees (folders, comments, categories)</h3>
      ${table(["Model", "“All below X”", "Move a branch", "Use it when"], [["<b>Adjacency</b>: <code>parent_id</code>", "recursive query", { t: "easy", c: "yes" }, "default choice"], ["<b>Path</b>: <code>/1/4/9/</code>, ltree", { t: "easy (prefix)", c: "yes" }, "rewrite paths below", "mostly reading"], ["<b>Closure table</b>: every ancestor pair", { t: "easy", c: "yes" }, "many rows change", "deep trees, permissions"]])}
    </div>
    <div class="block"><h3 class="block-title">🏢 11. Many customers in one app (multi-tenancy)</h3>
      ${sketch(840, 210, `
        ${[[20, "🏠 shared tables", "tenant_id in every row"], [300, "🚪 schema per tenant", "same server, own tables"], [580, "🏰 database per tenant", "own everything"]].map(([x, t, s], i) => `<rect x="${x}" y="14" width="240" height="180" rx="16" class="ink f-card"/><text x="${x + 120}" y="42" text-anchor="middle">${t}</text><text x="${x + 120}" y="182" text-anchor="middle" class="small">${s}</text>${i === 0 ? ["orange", "blue", "orange", "green", "blue"].map((c, k) => `<rect x="${x + 50}" y="${56 + k * 20}" width="140" height="17" rx="4" class="ink f-${c}"/>`).join("") : ["orange", "blue", "green"].map((c, k) => i === 1 ? `<rect x="${x + 18 + k * 70}" y="66" width="62" height="80" rx="8" class="ink f-${c}"/>` : `<path d="M${x + 20 + k * 70} 76 v60 a30 10 0 0 0 60 0 v-60 a30 10 0 0 0 -60 0 a30 10 0 0 0 60 0" class="ink f-${c}"/>`).join("")}`).join("")}`)}
      ${table(["", "Shared tables", "Schema each", "Database each"], [["Cost per tenant", { t: "tiny", c: "yes" }, "small", { t: "high", c: "no" }], ["Isolation", { t: "needs RLS + care", c: "mid" }, "good", { t: "best", c: "yes" }], ["Migrations", { t: "one", c: "yes" }, { t: "× tenants", c: "no" }, { t: "× tenants", c: "no" }], ["Good for", "thousands of small customers", "dozens to hundreds", "few, large, demanding customers"]])}
    </div>
    <div class="block"><h3 class="block-title">🏷️ 12. Names</h3>
      <p>Pick one style and never mix: <code>snake_case</code>, plural tables (<code>orders</code>), <code>animal_id</code> for links, <code>is_…</code> for yes/no, <code>…_at</code> for moments, units in the name (<code>weight_grams</code>). Avoid reserved words such as <code>user</code> and <code>order</code>.</p>
    </div>
    <div class="block"><h3 class="block-title">🔤 13. Where does Ä go? Sorting words (collation)</h3>
      <p>Put <b>Zebra, apple, Äpfel, banana</b> in order. Easy? It depends who you ask! The rule book for sorting and comparing text is called a <b>collation</b>.</p>
      ${table(["Rule book", "1", "2", "3", "4"], [
        ["🤖 Plain bytes (<code>C</code>)", "Zebra", "apple", "banana", "Äpfel"],
        ["🇬🇧 English, 🇩🇪 German", "Äpfel", "apple", "banana", "Zebra"],
        ["🇸🇪 Swedish", "apple", "banana", "Zebra", "Äpfel"],
      ])}
      <p class="muted">For English and German readers Ä is just an A with a hat (and “apf” comes before “app”). For Swedes it is a letter of its own, near the very end of the alphabet.</p>
      <p>It also decides what counts as <b>the same</b>. Is <code>bruno</code> = <code>Bruno</code> = <code>Brunó</code>?</p>
      ${table(["Database", "Out of the box", "If you want the other way"], [
        ["🐘 PostgreSQL", "different: every letter must match", "a unique index on <code>lower(email)</code>, or a case-insensitive ICU collation"],
        ["🐬 MySQL 8+", "<b>the same</b>: case and accents are ignored", "a column with a <code>_bin</code> or <code>_as_cs</code> collation"],
        ["🍃 MongoDB", "different", "<code>collation: { locale: \"en\", strength: 2 }</code> on the index <b>and</b> the query"],
      ])}
      ${sql`
        CREATE UNIQUE INDEX ON animals (lower(email));                       -- Bruno@x.org and bruno@x.org: only one may sign up
        SELECT name FROM animals ORDER BY name COLLATE "sv-x-icu";           -- sort for a Swedish reader`}
      <div class="grid g2">
        <div class="note pink"><h4>💣 The silent trap</h4><p>An index is a <b>sorted</b> list. If an operating-system upgrade changes the sorting rules (Linux did, with glibc 2.28), old indexes are suddenly in the “wrong” order, and rows seem to vanish! After such an upgrade: <code>REINDEX</code>. Postgres 17 and later also have a built-in <code>C.UTF-8</code> rule book that doesn't depend on the system.</p></div>
        <div class="note green"><h4>😀 And the letters themselves?</h4><p>Always <b>UTF-8</b>: every alphabet and every emoji. In MySQL that's spelled <code>utf8mb4</code>; its old <code>utf8</code> can't store a 🐿️.</p></div>
      </div>
    </div>
    ${quiz([
      { q: "Ids are created by phones that may be offline. Choose…", opts: ["bigint identity", "UUIDv7"], ok: 1, why: "No central counter needed, and still index-friendly." },
      { q: "A dentist appointment next year: save…", opts: ["only UTC", "local time + time-zone name"], ok: 1, why: "If the clock-change rules change, 9:00 should still be 9:00." },
      { q: "“Anna@x.org” and “anna@x.org” both signed up in Postgres. What was missing?", opts: ["A unique index on lower(email)", "A bigger server"], ok: 0, why: "By default Postgres compares letter by letter." },
      { q: "10,000 tiny customers, one product. Which tenancy?", opts: ["Shared tables + tenant_id + RLS", "10,000 databases"], ok: 0, why: "Imagine running every migration 10,000 times." },
    ])}
    ${recap(["bigint or UUIDv7 ids; timestamptz; numeric money; NOT NULL by default.", "Keyset paging, partial indexes for soft deletes, date ranges for history.", "Shared tables + RLS for many small tenants.", "Choose UTF-8 and know your collation: it decides order and equality.", "Spend the most care on what is hardest to change."])}`,
  });

  DB.add({
    id: "sizing", part: "pro", level: 3, minutes: 18,
    title: "How big will it get?",
    tag: "Count the nuts before you build the shed: rows, disk, memory and servers on the back of a napkin.",
    html: () => `
    <div class="split">
      <div>
        <p>Hazel wants to build a nut shed. Too small, and nuts roll down the hill. Too big, and she pays for empty shelves. So first she <b>counts</b>.</p>
        <p>You don't need exact numbers. You need to know: is it <b>10 GB, 1 TB or 100 TB</b>? Those are three different worlds. <span class="hl">Being right within ×3 is wonderful.</span></p>
        <p class="hand" style="font-size:1.2rem">people → actions → rows → bytes → copies → servers</p>
      </div>
      ${stage("sizing", "The nut shed", "add things, watch it grow")}
    </div>
    <div class="block"><h3 class="block-title">🧮 The napkin calculator</h3>
      ${lab("sizing", "How big is your app?", "Move the sliders and watch the verdict")}
    </div>
    <div class="block"><h3 class="block-title">✋ Numbers to know by heart</h3>
      ${term([
        ["A day ≈ 100,000 seconds", "(86,400 really). So <b>1 million a day ≈ 12 per second</b>.", "var(--n-yellow)"],
        ["Peak = average × 5", "People sleep at night and order at noon. Use ×3 for calm apps, ×10 or more for ticket sales.", "var(--n-orange)"],
        ["Thousand, million, billion", "1 KB × 1 million rows = <b>1 GB</b>. 1 KB × 1 billion rows = <b>1 TB</b>.", "var(--n-blue)"],
        ["Small things", "bigint 8 bytes · uuid 16 · timestamp 8 · one letter 1 (an emoji 4)", "var(--n-green)"],
        ["Keep 30% free", "Cleaning up, compaction and bad days all need spare room.", "var(--n-pink)"],
      ])}
    </div>
    <div class="block"><h3 class="block-title">🔬 What does one row really weigh?</h3>
      <p>An order line looks like 36 bytes of facts. On a Postgres page it takes <b>68</b>:</p>
      ${cells([
        { label: "one order", cells: [{ v: "pointer", s: "4", c: "var(--n-red)" }, { v: "row header", s: "24", c: "var(--n-red)", w: 2 }, { v: "id", s: "8", c: "var(--n-yellow)" }, { v: "animal_id", s: "8", c: "var(--n-green)" }, { v: "snack_id", s: "8", c: "var(--n-green)" }, { v: "qty", s: "4", c: "var(--n-blue)" }, { v: "gap", s: "4", c: "var(--n-red)" }, { v: "placed_at", s: "8", c: "var(--n-purple)" }] },
      ], "Red = packaging: 32 of 68 bytes. The gap is there because the 8-byte time likes to start at a multiple of 8.")}
      <div class="grid g3">
        <div class="note"><h4>📄 Per page</h4><p>An 8 KB page holds about <b>120</b> of these rows.</p></div>
        <div class="note blue"><h4>🧾 A billion orders</h4><p>8.3 million pages ≈ <b>68 GB</b>. Fits on a phone!</p></div>
        <div class="note pink"><h4>🗂️ Each index</h4><p>About 20 bytes per entry for a bigint: <b>+21 GB</b> per index for that billion.</p></div>
      </div>
      <p>So: <b>few columns, right types, no useless indexes</b>. Small savings × a billion are not small.</p>
    </div>
    <div class="block"><h3 class="block-title">👣 A full example: the Acorn Shop goes nationwide</h3>
      ${stepper({
        title: "Six questions, one napkin",
        steps: [
          { note: "<h4>1. How many people do what?</h4><p>2 million customers. Each orders about every 4th day, with 3 different snacks per order.</p>", html: `<div class="formula">2,000,000 ÷ 4 = 500,000 orders a day</div>` },
          { note: "<h4>2. How many writes per second?</h4><p>500,000 ÷ 86,400 ≈ 6 per second. Everybody is hungry at noon, so take ×10.</p>", html: bars([{ label: "Average", v: 10, text: "6/s", c: "var(--green)" }, { label: "At noon", v: 100, text: "≈ 60/s", c: "var(--orange)" }]) },
          { note: "<h4>3. How many reads?</h4><p>Looking is more common than buying. Say 20 questions to the database per order: menu, stock, prices, my last orders…</p>", html: `<div class="formula">10 million a day ≈ 116/s, at noon ≈ 1,200/s</div>` },
          { note: "<h4>4. How much disk?</h4><p>500,000 orders + 1.5 million order lines = 2 million rows a day, about 100 bytes each, plus half of that again for indexes.</p>", html: `<div class="formula">2 M × 150 B = 300 MB a day<br>≈ 110 GB a year<br>≈ 550 GB in five years</div>` },
          { note: "<h4>5. With copies and spare room?</h4><p>One leader and two replicas = 3 copies. And no disk should be more than 70% full.</p>", html: `<div class="formula">550 GB ÷ 0.7 ≈ 800 GB per server<br>× 3 servers ≈ 2.4 TB</div>` },
          { note: "<h4>6. How much memory?</h4><p>Nobody looks at orders from three years ago. The <b>working set</b> is the part that's used every day: the last month, plus customers and the menu.</p>", html: `<div class="formula">one month ≈ 9 GB + customers & menu ≈ 3 GB<br>→ a server with 32 GB is comfortable</div>` },
          { note: "<h4>🎉 The verdict</h4><p>A nationwide shop with 2 million customers fits on <b>one ordinary Postgres server</b>, plus two replicas for safety. No sharding, no exotic database. Surprised? Most people are.</p>", html: flow([{ e: "👑", t: "Leader", s: "8 cores, 32 GB, 1 TB" }, { e: "👯", t: "Replica", c: "var(--n-blue)" }, { e: "👯", t: "Replica", c: "var(--n-blue)" }]) },
        ],
      })}
    </div>
    <div class="block"><h3 class="block-title">🚦 How many servers?</h3>
      <p>Work it out <b>three times</b> and take the biggest answer:</p>
      ${flow([{ e: "💽", t: "By disk", s: "total bytes ÷ what one server holds" }, { e: "⚡", t: "By speed", s: "peak requests ÷ what one server can do", c: "var(--n-orange)" }, { e: "🛟", t: "By safety", s: "at least 3 copies; still fine with one dead", c: "var(--n-green)" }], "“What one server can do” comes from your own test, never from an advert.")}
      <div class="grid g2">
        <div class="card"><h4>🎫 How many connections?</h4><p>Busy connections = questions per second × seconds each takes.</p><div class="formula">1,200/s × 0.005 s = 6 busy</div><p>Six! That's why a small pool is enough ({{ch:scaling}}). This little rule is called <b>Little's law</b>.</p></div>
        <div class="card"><h4>📡 How much network?</h4><p>Answers per second × size of an answer.</p><div class="formula">1,200/s × 4 KB ≈ 5 MB/s</div><p>Nothing. But <code>SELECT *</code> with a 2 MB picture in each row? That's 2.4 GB/s. Ouch.</p></div>
      </div>
    </div>
    <div class="block"><h3 class="block-title">🧳 Every database packs differently</h3>
      ${table(["", "Remember to add"], [
        ["🐘 <b>PostgreSQL</b>", "~28 bytes per row, room for dead row versions (10–30%), and the WAL. Data isn't compressed, except big values (TOAST)."],
        ["🍃 <b>MongoDB</b>", "Field names are stored in <b>every</b> document, but compression shrinks them again, often to half or less. Three copies per shard, plus the oplog."],
        ["🚀 <b>Aerospike</b>", "64 bytes of <b>RAM</b> per record and copy, before any data ({{ch:aerospike}} has a calculator). Keep plenty of SSD free for defrag."],
        ["🐙 <b>ScyllaDB</b>", "Three copies, spare disk for compaction, and partitions that stay below ~100 MB. Estimate the biggest <b>partition</b>, not only the total."],
        ["📊 <b>Column stores</b>", "Often 5–10 times <b>smaller</b> than the raw data ({{ch:analytics}})."],
      ])}
    </div>
    <div class="block"><h3 class="block-title">📏 Then measure</h3>
      <p>A napkin is a guess. Load <b>1% of realistic data</b>, measure, multiply by 100. ({{ch:try-it}} shows how to load a million rows.)</p>
      ${tabs([
        { label: "🐘 PostgreSQL", html: sql`
          SELECT relname,
                 pg_size_pretty(pg_table_size(relid))   AS data,
                 pg_size_pretty(pg_indexes_size(relid)) AS indexes,
                 n_live_tup AS rows
          FROM pg_stat_user_tables ORDER BY pg_total_relation_size(relid) DESC LIMIT 10;` },
        { label: "🍃 MongoDB", html: mongo`
          const s = db.orders.stats()
          print(s.count, "docs,", s.avgObjSize, "bytes each,", s.storageSize, "on disk,", s.totalIndexSize, "indexes")` },
        { label: "🐙 ScyllaDB", html: sh`
          $ nodetool tablestats shop.readings     # look for “Space used” and “Compacted partition maximum bytes”` },
        { label: "🚀 Aerospike", html: sh`
          $ asadm -e "info namespace usage"       # memory, index and device use per namespace` },
      ])}
      <div class="note green"><h4>📅 And look again</h4><p>Write the numbers down every month. A line on a chart that says “disk full in March” is worth more than any formula.</p></div>
    </div>
    <div class="block">${dodont(["Estimate before you choose a database", "Say your guesses out loud, so others can correct them", "Plan for ×10, build for ×2", "Delete or archive: data you don't keep costs nothing"], ["Shard because it <i>might</i> get big", "Forget indexes, copies and free space: they easily triple the total", "Use the average and ignore noon", "Trust three decimal places in a guess"])}</div>
    ${quiz([
      { q: "10 million actions a day. Roughly how many per second on average?", opts: ["About 120", "About 12,000"], ok: 0, why: "1 million a day ≈ 12 per second, times ten." },
      { q: "1 billion rows of 1 KB. How much data, before indexes and copies?", opts: ["1 GB", "1 TB", "1 PB"], ok: 1, why: "A thousand × a billion = 10¹² bytes." },
      { q: "2,000 queries per second, each takes 5 ms. How many busy connections?", opts: ["10", "2,000"], ok: 0, why: "2,000 × 0.005 = 10. Little's law." },
      { q: "What's the working set?", opts: ["All the data", "The part used all the time"], ok: 1, why: "Try to fit that part into memory; the rest can sleep on disk." },
    ])}
    ${recap(["People → actions → rows → bytes → copies → servers.", "1 million a day ≈ 12 per second; peak ≈ ×5.", "Rows carry packaging; indexes, copies and free space multiply the total.", "Size servers by disk, by speed and by safety; take the biggest.", "Guess first, then measure with 1% of the data."])}`,
  });

  DB.add({
    id: "performance", part: "pro", level: 3, minutes: 17,
    title: "The performance detective",
    tag: "“The database is slow!” Put on the hat, take the magnifying glass, and follow the clues in order.",
    html: () => `
    <div class="split">
      <div>
        <p>Never guess. <b>Measure, find the worst offender, fix one thing, measure again.</b> Usually <span class="hl">a handful of queries cause most of the load</span>.</p>
        <p>And remember: the sum counts. A query of 5 ms that runs 2 million times a day hurts more than a 10-second report at night.</p>
      </div>
      ${stage("performance", "From tortoise to rocket", "apply the fixes")}
    </div>
    <div class="block"><h3 class="block-title">🔎 Clue 1: who eats the time?</h3>
      ${code({ lang: "sql", title: "pg_stat_statements: the top ten" })`
        SELECT calls, round(total_exec_time) AS total_ms, round(mean_exec_time, 2) AS avg_ms, rows, query
        FROM pg_stat_statements ORDER BY total_exec_time DESC LIMIT 10;`}
      <p class="muted">MySQL: slow query log + Performance Schema · MongoDB: the profiler, <code>$currentOp</code> · cloud: “Performance Insights”, “Query Insights”.</p>
    </div>
    <div class="block"><h3 class="block-title">🕵️ The usual suspects</h3>
      ${flips([
        { e: "🗂️", t: "Missing index", c: "var(--n-orange)", back: "<p>Seq Scan on a big table for few rows. <b>Fix:</b> an index that matches the WHERE and ORDER BY.</p>" },
        { e: "🔁", t: "N + 1 queries", c: "var(--n-red)", back: "<p>1 query for 100 orders, then 100 more for each animal. <b>Fix:</b> a join or <code>WHERE id = ANY(…)</code>.</p>" },
        { e: "⭐", t: "SELECT *", c: "var(--n-yellow)", back: "<p>Fetches fat columns you throw away and prevents index-only scans.</p>" },
        { e: "📚", t: "Deep OFFSET", c: "var(--n-purple)", back: "<p>Counting past 100,000 rows to show 20. <b>Fix:</b> keyset paging ({{ch:design}}).</p>" },
        { e: "🧪", t: "Function on a column", c: "var(--n-green)", back: "<p><code>WHERE date(placed_at) = …</code> hides the index. <b>Fix:</b> <code>placed_at &gt;= … AND placed_at &lt; …</code></p>" },
        { e: "🔒", t: "Waiting for locks", c: "var(--n-blue)", back: "<p>Not slow, just queuing. Look for long transactions and migrations.</p>" },
        { e: "🎈", t: "Bloat", c: "var(--n-pink)", back: "<p>90% dead rows: pages full of nothing. <b>Fix:</b> vacuum settings, kill old transactions, repack.</p>" },
        { e: "🚪", t: "Too many connections", c: "var(--n-teal)", back: "<p>500 workers on 16 cores shove each other. <b>Fix:</b> a pool.</p>" },
      ], "g4")}
    </div>
    <div class="block"><h3 class="block-title">🔁 The N+1 problem, up close</h3>
      ${tabs([
        { label: "🐌 101 queries", html: py`
          orders = Order.objects.all()[:100]          # 1 query
          for o in orders:
              print(o.animal.name)                    # +1 query each time! 😱` },
        { label: "🚀 1 or 2 queries", html: py`
          orders = Order.objects.select_related("animal")[:100]     # one JOIN
          # SQLAlchemy: selectinload(...)  ·  Rails: includes(:animal)  ·  Prisma: include: { animal: true }` },
        { label: "🤷 What's an ORM?", html: "<p>An <b>object-relational mapper</b> turns rows into objects and writes SQL for you (Django ORM, SQLAlchemy, Hibernate, Prisma, ActiveRecord). Great for everyday work. <b>But look at the SQL it writes</b>, and don't be shy to write your own for the hard 5%.</p>" },
      ])}
      ${bars([{ label: "101 trips", v: 100, text: "101 × 1 ms = 101 ms", c: "var(--red)" }, { label: "1 trip", v: 4, text: "", c: "var(--green)" }], "Each query is quick. The <b>trips</b> kill you.")}
    </div>
    <div class="block"><h3 class="block-title">📦 Move in bulk</h3>
      ${bars([{ label: "INSERT one by one", v: 100, text: "100 s", c: "var(--red)" }, { label: "…in one transaction", v: 22, text: "20 s", c: "var(--orange)" }, { label: "Multi-row INSERT", v: 6, text: "3 s", c: "var(--yellow)" }, { label: "COPY", v: 3, text: "1 s", c: "var(--green)" }], "Loading 100,000 rows; rough, typical proportions.")}
    </div>
    <div class="block"><h3 class="block-title">🧾 The order of fixes</h3>
      ${steps(["Ask for <b>less</b>: fewer rows, columns, trips.", "Add or improve an <b>index</b>.", "<b>Rewrite</b> the query; fix statistics.", "<b>Cache</b> or precompute (materialized view, counter).", "<b>Tune</b> memory and vacuum settings.", "Buy a <b>bigger</b> machine, or go to {{ch:scaling}}."])}
      <div class="note"><h4>📐 Look at p95 and p99, not the average</h4><p>Average 20 ms sounds lovely, but if 1 in 100 takes 3 seconds and a page makes 50 queries, <b>about 40%</b> of the pages are slow.</p></div>
    </div>
    ${quiz([
      { q: "A page fires 201 tiny queries. What's it called?", opts: ["N+1", "Deadlock"], ok: 0, why: "One list query plus one per item." },
      { q: "<code>WHERE lower(email) = 'x'</code> is slow although <code>email</code> is indexed. Fix?", opts: ["Index on lower(email)", "A bigger server"], ok: 0, why: "An expression index." },
      { q: "Best first step when someone says “it's slow”?", opts: ["Add ten indexes", "Find the query with the most total time"], ok: 1, why: "Measure first." },
    ])}
    ${recap(["Rank queries by total time, then EXPLAIN the worst.", "Suspects: missing index, N+1, SELECT *, deep OFFSET, locks, bloat, too many connections.", "Batch your writes.", "Fix one thing at a time and measure again."])}`,
  });

  DB.add({
    id: "migrations", part: "pro", level: 3, minutes: 14,
    title: "Migrations without tears",
    tag: "Rebuilding the shop while customers keep walking through it.",
    html: () => `
    <div class="split">
      <div>
        <p>Your tables will change: new columns, better names, split tables. A <b>migration</b> is a small numbered script that changes the schema, stored in Git beside your code, run the same way everywhere.</p>
        <p>The tricky bit: old and new versions of your app run <b>at the same time</b> during a deploy. So <span class="hl">every step must work with both</span>.</p>
      </div>
      ${stage("migrations", "Swap the bridge", "expand → contract")}
    </div>
    <div class="block"><h3 class="block-title">🌉 Expand → migrate → contract</h3>
      ${stepper({
        title: "Rename a column with zero downtime: name → full_name", lang: "sql",
        code: `-- 1. expand
ALTER TABLE animals ADD COLUMN full_name text;
-- 2. app writes BOTH columns, still reads the old one
-- 3. backfill in small bites
UPDATE animals SET full_name = name
WHERE id BETWEEN 1 AND 10000 AND full_name IS NULL;
-- 4. app reads the NEW column
-- 5. app stops writing the old one
-- 6. contract
ALTER TABLE animals DROP COLUMN name;`,
        steps: [
          { lines: [1, 2], note: "<h4>① Build the new bridge beside the old one</h4><p>Adding an empty column is instant. Nobody notices.</p>" },
          { lines: [3], note: "<h4>② Walk on both</h4><p>Deploy an app version that writes <b>both</b> columns. New rows are right from now on.</p>" },
          { lines: [4, 5, 6], note: "<h4>③ Carry the old luggage over</h4><p>In <b>small batches</b> with little pauses. One giant UPDATE would lock rows for ages, bloat the table and make replicas lag.</p>" },
          { lines: [7], note: "<h4>④ Switch the readers</h4><p>Check first that both columns agree. Something wrong? Switch back: the old one is still fresh.</p>" },
          { lines: [8, 9, 10], note: "<h4>⑤ Pull down the old bridge</h4><p>Days later, when nobody uses it. This is the only step you can't undo. Take your time.</p>" },
        ],
      })}
    </div>
    <div class="block"><h3 class="block-title">🚦 Which changes are dangerous? (Postgres)</h3>
      ${table(["Change", "Danger", "Safe way"], [
        ["Add a nullable column, or one with a constant default", { t: "🟢 instant", c: "yes" }, "just do it"],
        ["<code>CREATE INDEX</code>", { t: "🔴 blocks writes", c: "no" }, "<code>CREATE INDEX CONCURRENTLY</code> (outside a transaction)"],
        ["Add a foreign key / check", { t: "🟠 scans with a lock", c: "mid" }, "add it as <code>NOT VALID</code>, then <code>VALIDATE CONSTRAINT</code>"],
        ["<code>SET NOT NULL</code>", { t: "🟠 scans the table", c: "mid" }, "validate a CHECK (… IS NOT NULL) first"],
        ["Change a column's type", { t: "🔴 rewrites the table", c: "no" }, "new column + expand/contract"],
        ["Rename or drop a column", { t: "🔴 old app version breaks", c: "no" }, "expand/contract"],
        ["<code>VACUUM FULL</code>, <code>CLUSTER</code>", { t: "🔴 nobody gets in", c: "no" }, "<code>REPACK (CONCURRENTLY)</code> or pg_repack"],
      ])}
      ${code({ lang: "sql", title: "your seat belt" })`
        SET lock_timeout = '3s';         -- can't get the lock quickly? give up and try again later
        SET statement_timeout = '15min';
        ALTER TABLE orders ADD COLUMN gift_note text;`}
      <div class="note red"><h4>🚧 The invisible queue</h4><p>Your quick ALTER waits behind one long report. Everyone who comes after waits behind <b>your ALTER</b>. The whole shop stands still because of one sleepy query. <code>lock_timeout</code> saves the day.</p></div>
    </div>
    <div class="block"><h3 class="block-title">🧰 Tools & habits</h3>
      <p><b>Flyway, Liquibase, Alembic, Prisma Migrate, Rails/Django migrations, Atlas</b>; linters like <b>squawk</b> that warn about dangerous steps; <b>gh-ost</b> and <b>pt-online-schema-change</b> for MySQL.</p>
      ${dodont(["Keep every change in Git, reviewed, and run by CI", "Make it small: one idea per migration", "Test on a copy with realistic <b>size</b>", "Separate schema deploys from code deploys"], ["Edit a migration that has already run", "Change production by hand", "Mix a 2-hour backfill into the deploy", "Count on “down” migrations to bring back dropped data"])}
    </div>
    <div class="block"><h3 class="block-title">🚚 Moving to a whole new database</h3>
      ${flow([{ e: "👯", t: "Copy & sync", s: "snapshot + CDC" }, { e: "✍️", t: "Dual write / stream", s: "both stay equal", c: "var(--n-pink)" }, { e: "🔍", t: "Shadow read", s: "compare answers", c: "var(--n-purple)" }, { e: "🚦", t: "Shift 1% → 100%", s: "can go back", c: "var(--n-green)" }, { e: "🪦", t: "Retire the old one", c: "var(--n-orange)" }])}
    </div>
    ${quiz([
      { q: "Safest way to add an index to a busy Postgres table?", opts: ["CREATE INDEX", "CREATE INDEX CONCURRENTLY"], ok: 1, why: "It takes longer but lets people keep writing." },
      { q: "You rename a column in one step while the old app is still running.", opts: ["The old app crashes", "Nothing"], ok: 0, why: "It asks for a column that no longer exists." },
    ])}
    ${recap(["Schema changes are code: versioned, reviewed, automated.", "Expand, backfill in bites, switch, contract.", "Know which ALTERs lock; always set lock_timeout.", "Every step must work with both the old and the new app."])}`,
  });

  DB.add({
    id: "backups", part: "pro", level: 2, minutes: 13,
    title: "Backups & the time machine",
    tag: "Nobody needs a backup. Everybody needs a restore.",
    html: () => `
    <div class="split">
      <div>
        <p>It's 16:02. Somebody types <code>DELETE FROM orders;</code> without a WHERE. Replicas copy the disaster at once. What now?</p>
        <p>With a <b>backup</b> plus the <b>WAL</b> (the crash diary from {{ch:wal}}) you can rebuild the database <span class="hl">exactly as it was at 16:01:59</span>. That's <b>point-in-time recovery</b> (PITR): a real time machine.</p>
      </div>
      ${stage("backups", "The time machine", "break it, rewind it")}
    </div>
    <div class="block"><h3 class="block-title">📏 Two numbers to agree on</h3>
      <div class="grid g2">
        <div class="note red"><h4>RPO: how much may we lose?</h4><p><b>Recovery point objective.</b> “At most 5 minutes of orders.” Decides how <b>often</b> you save.</p></div>
        <div class="note blue"><h4>RTO: how long may we be closed?</h4><p><b>Recovery time objective.</b> “Open again within 1 hour.” Decides how <b>quickly</b> you must restore.</p></div>
      </div>
      ${lab("rpo", "Compare the plans", "Red = lost data, blue = closed shop")}
    </div>
    <div class="block"><h3 class="block-title">🗃️ Kinds of backup</h3>
      ${table(["Kind", "What", "👍", "👎"], [
        ["📝 Logical (<code>pg_dump</code>, <code>mongodump</code>)", "the recipe: rows as text or commands", "works across versions, one table possible", "slow for big data; only the moment of the dump"],
        ["💽 Physical (pgBackRest, snapshots)", "copies of the files", "fast for terabytes", "same version; whole server"],
        ["📜 + WAL / oplog archive", "every change since", { t: "any second in time", c: "yes" }, "must keep every piece"],
        ["📈 Incremental", "only what changed", "small and quick", "a chain: one broken link hurts"],
      ])}
      ${sh`
        $ pgbackrest --stanza=shop backup --type=incr
        $ pgbackrest --stanza=shop restore --type=time --target="2026-12-13 16:01:59"`}
    </div>
    <div class="block"><h3 class="block-title">3️⃣2️⃣1️⃣1️⃣0️⃣ The rule</h3>
      ${flow([{ e: "3️⃣", t: "copies", s: "of the data" }, { e: "2️⃣", t: "kinds of storage", c: "var(--n-pink)" }, { e: "1️⃣", t: "somewhere else", s: "another region/account", c: "var(--n-blue)" }, { e: "1️⃣", t: "that can't be changed", s: "immutable: ransomware-proof", c: "var(--n-purple)" }, { e: "0️⃣", t: "errors", s: "in restore tests", c: "var(--n-green)" }])}
      <div class="note orange"><h4>🚒 Practise!</h4><p>In 2017 GitLab lost 6 hours of data and then discovered that <b>none of its five</b> backup methods was working properly. An untested backup is just a hope. Restore automatically every week onto a spare machine, run a few checks, and write down how long it took.</p></div>
    </div>
    ${checklist("backup", ["Backups run by themselves, and a <b>missing</b> backup rings an alarm", "PITR is switched on (WAL/oplog archived every minute or so)", "One copy lives in another region <b>and</b> another account", "Copies are encrypted, and the key is stored safely elsewhere", "A restore was practised in the last month, with a stopwatch", "The recovery steps are written down, and readable when everything is down"])}
    ${quiz([
      { q: "You have 3 synchronous replicas. Do you still need backups?", opts: ["Yes!", "No"], ok: 0, why: "Replicas copy mistakes perfectly." },
      { q: "“We can afford to lose at most 1 minute of data.” That's the…", opts: ["RTO", "RPO"], ok: 1, why: "P = point (how far back). T = time (how long closed)." },
    ])}
    ${recap(["RPO = data you may lose; RTO = time you may be closed.", "Base backup + log archive = rewind to any second.", "3-2-1-1-0, one copy immutable and far away.", "Only a tested restore counts."])}`,
  });

  DB.add({
    id: "operations", part: "pro", level: 3, minutes: 15,
    title: "Running it every day",
    tag: "Dials, alarms, upgrades, bills: how to keep a database healthy and your nights quiet.",
    html: () => `
    <div class="split">
      <div>
        <p>A database is like a garden: plant it once, look after it for years. Someone must check the dials, water it (disk!), prune it (vacuum!) and fix the fence (updates!).</p>
        <p>First question: <b>will you do that yourself?</b></p>
      </div>
      ${stage("operations", "The cockpit", "watch the dials")}
    </div>
    <div class="block"><h3 class="block-title">🧑‍🌾 Do it yourself, or rent a gardener?</h3>
      ${table(["", "🏗️ Your own server", "☸️ Kubernetes + operator", "☁️ Managed (RDS, Atlas, Aerospike Cloud, ScyllaDB Cloud…)", "🪄 Serverless (Aurora Serverless, Neon, DynamoDB…)"], [
        ["Backups, failover, patches", "you", "the operator, watched by you", { t: "they", c: "yes" }, { t: "they", c: "yes" }],
        ["Freedom", { t: "everything", c: "yes" }, "a lot", "most settings", "little"],
        ["Price at small size", "cheap + your time", "your time × 2", "fair", { t: "near zero when idle", c: "yes" }],
        ["Price at huge size", { t: "cheapest", c: "yes" }, "cheap", "high", "can surprise you"],
        ["Good for", "experts, special needs", "platform teams", { t: "most teams", c: "yes" }, "spiky or tiny loads"],
      ])}
    </div>
    <div class="block"><h3 class="block-title">🎛️ The dials that matter</h3>
      ${flips([
        { e: "⏱️", t: "Latency", c: "var(--n-orange)", back: "<p>p50, p95, p99 of your queries. The first thing users feel.</p>" },
        { e: "🚰", t: "Traffic", c: "var(--n-blue)", back: "<p>Queries and transactions per second. Know your normal Tuesday.</p>" },
        { e: "❌", t: "Errors", c: "var(--n-red)", back: "<p>Failed connections, timeouts, deadlocks, constraint errors.</p>" },
        { e: "🔋", t: "Saturation", c: "var(--n-yellow)", back: "<p>CPU, RAM, disk I/O, <b>connections used</b>, <b>disk full in … days</b>.</p>" },
        { e: "👯", t: "Replication lag", c: "var(--n-green)", back: "<p>Seconds behind. And are there slots holding back WAL?</p>" },
        { e: "🧠", t: "Cache hit ratio", c: "var(--n-purple)", back: "<p>A sudden drop means the hot data no longer fits in RAM.</p>" },
        { e: "⏳", t: "Oldest transaction", c: "var(--n-pink)", back: "<p>Open for hours? It blocks vacuum and holds locks.</p>" },
        { e: "💾", t: "Last good backup", c: "var(--n-teal)", back: "<p>Alarm if it's older than a day!</p>" },
      ], "g4")}
      <div class="note"><h4>🔔 Alarm only what a human must fix now</h4><p>“CPU 80%” isn't a problem if customers are happy. “Disk full in 6 hours” is. Too many alarms, and people stop listening, like the boy who cried wolf.</p></div>
    </div>
    <div class="block"><h3 class="block-title">⬆️ Upgrades</h3>
      ${steps(["<b>Minor</b> (18.6 → 18.7): bug and security fixes. Do them within days; only a restart.", "<b>Major</b> (18 → 19): read the release notes, rehearse on a copy.", "Choose: <code>pg_upgrade</code> (minutes of downtime), or <b>blue-green</b>: logical replication to a new server, then switch in seconds.", "Afterwards: refresh statistics, watch the slow queries, keep the old server for a day."])}
    </div>
    <div class="block"><h3 class="block-title">🧪 Test with the real thing</h3>
      <p>Don't test on SQLite if you run Postgres. <b>Testcontainers</b> starts a real one for each test run. Load-test with realistic data <b>size</b> (<code>pgbench</code>, k6, YCSB, NoSQLBench). Try <b>breaking</b> things on purpose: kill the primary on a calm Tuesday morning and see what happens.</p>
    </div>
    <p class="muted">How big a machine, how much disk, when will it be full? {{ch:sizing}} has the napkin.</p>
    <div class="block"><h3 class="block-title">💸 The bill</h3>
      <div class="grid g3">
        <div class="note green"><h4>Right-size</h4><p>Is the CPU at 8% all month? Take a smaller machine.</p></div>
        <div class="note blue"><h4>Old data moves out</h4><p>Archive to object storage: about a tenth of the price.</p></div>
        <div class="note pink"><h4>Find dead weight</h4><p>Unused indexes, forgotten test databases, 400 old snapshots.</p></div>
      </div>
    </div>
    <div class="block"><h3 class="block-title">📕 The 3 a.m. page</h3>
      ${steps(["<b>Breathe.</b> Is it the database, the network or a new deploy? What changed?", "Stop the bleeding: cancel the monster query, undo the deploy, add room on the disk.", "Look: active queries, locks, disk, lag, logs.", "Tell people what you know, every 30 minutes.", "Next day: a <b>blameless</b> review. Fix the system, not the person."])}
      ${sql`
      SELECT pid, now() - query_start AS running, wait_event_type, left(query, 60)
      FROM pg_stat_activity WHERE state = 'active' ORDER BY running DESC;
      SELECT pg_cancel_backend(12345);       -- polite: stop that query
      SELECT pg_terminate_backend(12345);    -- firm: close that connection`}
    </div>
    ${quiz([
      { q: "Small team, no DBA. Best start?", opts: ["Managed database", "Self-built cluster on 9 servers"], ok: 0, why: "Let someone else do failover and backups while you build the product." },
      { q: "Which alarm deserves a 3 a.m. phone call?", opts: ["CPU at 75%", "Disk full in 2 hours"], ok: 1, why: "A full disk stops the database." },
    ])}
    ${recap(["Managed unless you have a reason and the people.", "Watch latency, traffic, errors, saturation, lag, old transactions, backups.", "Minor upgrades fast, major ones rehearsed.", "Test with the real engine and practise failure."])}`,
  });
})();
