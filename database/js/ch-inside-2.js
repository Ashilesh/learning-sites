/* Part 3 · Under the hood (2) — planner, acid, isolation, locks-mvcc, wal */
(function () {
  const { stage, eli5, flips, table, quiz, recap, term, comic, flow, sketch, steps, seq, tabs, lab, dodont, stepper, cells, bars } = DB;

  DB.add({
    id: "planner", part: "inside", level: 3, minutes: 18,
    title: "The query planner & EXPLAIN",
    tag: "The database's route finder: many roads lead to the answer, and it guesses the quickest.",
    html: () => `
    <div class="split">
      <div>
        <p>You said <i>what</i> you want. But there may be <b>thousands</b> of ways to get it: which table first? index or scan? which kind of join? The <b>planner</b> works like a map app: it <span class="hl">estimates the cost of each route and takes the cheapest</span>.</p>
        <p>How can it guess before looking? It keeps <b>statistics</b>: how many rows, how many different values, the most common ones, a histogram. (<code>ANALYZE</code> refreshes them.)</p>
      </div>
      ${stage("planner", "Which road?", "pick a question")}
    </div>
    <div class="block"><h3 class="block-title">🛣️ Roads to the rows</h3>
      ${lab("cost", "Index or full scan?", "Drag: the planner changes its mind")}
    </div>
    <div class="block"><h3 class="block-title">🤝 Three ways to join</h3>
      ${flips([
        { e: "🔁", t: "Nested loop", s: "for each…, look up…", c: "var(--n-orange)", back: "<p>For every order, look up its animal in the index. Superb when one side is <b>small</b>. Awful for a million × a million.</p>" },
        { e: "#️⃣", t: "Hash join", s: "build a peg board", c: "var(--n-blue)", back: "<p>Put the <b>smaller</b> table on numbered pegs in RAM, then walk through the big one once. Great for big joins on <code>=</code>.</p>" },
        { e: "🤐", t: "Merge join", s: "zip two sorted lists", c: "var(--n-green)", back: "<p>Both sides sorted by the key? Walk them together like a <b>zip</b>. Great when indexes already give the order.</p>" },
      ])}
    </div>
    <div class="block"><h3 class="block-title">🔬 Reading a plan</h3>
      <p><code>EXPLAIN</code> shows the plan, <code>EXPLAIN ANALYZE</code> really runs it and adds the truth. Read from the <b>inside out</b>, most-indented first.</p>
      ${stepper({
        title: "One plan, line by line", lang: "text",
        code: `EXPLAIN (ANALYZE, BUFFERS) SELECT a.name, count(*) …
HashAggregate  (cost=812..814 rows=200) (actual rows=187 loops=1)
  ->  Hash Join  (cost=14..760 rows=10400) (actual rows=10388)
        Hash Cond: (o.animal_id = a.id)
        ->  Index Scan using orders_day_idx on orders o
              (cost=0.4..590 rows=10400) (actual rows=10388)
              Index Cond: (day >= '2026-11-01')
              Buffers: shared hit=402 read=12
        ->  Hash
              ->  Seq Scan on animals a  (rows=500)
Execution Time: 9.4 ms`,
        steps: [
          { lines: [5, 6, 7], note: "<h4>① Start at the deepest line</h4><p>Walk the <code>day</code> index to collect this month's orders.</p>" },
          { lines: [6], note: "<h4>② Guess vs truth</h4><p>Planner guessed <b>10,400</b> rows, reality was <b>10,388</b>. Brilliant! If these differ by 10× or more, that's your problem: stale statistics or linked columns.</p>" },
          { lines: [8], note: "<h4>③ Buffers</h4><p>402 pages came from RAM (<b>hit</b>), 12 from disk (<b>read</b>). Lots of reads = cold cache or too much data touched.</p>" },
          { lines: [9, 10], note: "<h4>④ The small side</h4><p>500 animals: a Seq Scan is perfect here. <b>Seq Scan isn't a swear word.</b> They go on the peg board (Hash).</p>" },
          { lines: [3, 4], note: "<h4>⑤ Join</h4><p>Each order finds its animal's peg.</p>" },
          { lines: [2], note: "<h4>⑥ Pile up</h4><p>Count per animal. <code>loops=1</code>: ran once. Times are <b>per loop</b>, so multiply!</p>" },
          { lines: [11], note: "<h4>⑦ The bill</h4><p>9.4 ms. Nice plan, nothing to fix.</p>" },
        ],
      })}
    </div>
    <div class="block"><h3 class="block-title">🤕 When the planner gets it wrong</h3>
      ${table(["Symptom", "Likely reason", "Cure"], [
        ["Guessed 10 rows, got 1 million", "Old statistics after a big import", "<code>ANALYZE orders;</code>"],
        ["Guess too low with two filters", "Columns are related (town & post code)", "<code>CREATE STATISTICS … (dependencies)</code>"],
        ["Seq Scan on a huge table for one row", "No index, or a function around the column", "Add an index / expression index"],
        ["<code>Sort Method: external merge Disk</code>", "Sorting didn't fit in memory", "More <code>work_mem</code> for that query, or an index in that order"],
        ["Nested loop with <code>loops=500000</code>", "It thought the outer side was tiny", "Fix the estimate first"],
        ["Suddenly slow, nothing changed", "The plan <b>flipped</b> as data grew", "Look at plan history (auto_explain, Query Store)"],
      ])}
    </div>
    ${quiz([
      { q: "Estimated rows=5, actual rows=800,000. First thing to try?", opts: ["Buy a bigger server", "ANALYZE the table"], ok: 1, why: "Bad guesses come from bad statistics." },
      { q: "Joining 2 huge unsorted tables on <code>=</code>. Likely choice?", opts: ["Nested loop", "Hash join"], ok: 1, why: "One pass over each table." },
    ])}
    ${recap(["The planner compares estimated costs using statistics.", "Nested loop for small, hash for big, merge for sorted.", "EXPLAIN ANALYZE: read inside-out and compare guessed with actual rows.", "A full scan is sometimes the best plan."])}`,
  });

  DB.add({
    id: "acid", part: "inside", level: 2, minutes: 13,
    title: "Transactions & ACID",
    tag: "All or nothing: the promise that lets banks (and honey shops) sleep at night.",
    html: () => `
    <div class="split">
      <div>
        <p>Bruno pays Hazel 9 coins. That's <b>two</b> steps: take 9 from Bruno, give 9 to Hazel. What if the power fails <b>in between</b>? The coins would vanish!</p>
        <p>A <b>transaction</b> ties steps together with an unbreakable ribbon: <span class="hl">either all of them happen, or none of them did</span>.</p>
        ${sql`
        BEGIN;
        UPDATE purse SET coins = coins - 9 WHERE who = 'Bruno';
        UPDATE purse SET coins = coins + 9 WHERE who = 'Hazel';
        COMMIT;    -- or ROLLBACK; and nothing ever happened`}
      </div>
      ${stage("acid", "Two purses", "pay, crash, roll back")}
    </div>
    <div class="block"><h3 class="block-title">🔤 The four letters</h3>
      ${flips([
        { e: "⚛️", t: "Atomic", s: "all or nothing", c: "var(--n-orange)", back: "<p>Like jumping: you can't half-jump. If any step fails, <b>everything</b> is undone.</p>" },
        { e: "📏", t: "Consistent", s: "rules always hold", c: "var(--n-green)", back: "<p>Constraints (no negative stock, real foreign keys) are true before <b>and</b> after. Break one → the whole thing is refused.</p>" },
        { e: "🫧", t: "Isolated", s: "as if you were alone", c: "var(--n-blue)", back: "<p>A thousand transactions run together, but each feels like it has its <b>own bubble</b>. How thick the bubble is: {{ch:isolation}}.</p>" },
        { e: "🪨", t: "Durable", s: "carved in stone", c: "var(--n-purple)", back: "<p>Once it says COMMIT OK, it survives a crash or power cut one millisecond later. Thanks to {{ch:wal}}.</p>" },
      ], "g4")}
    </div>
    ${eli5("<p>Swapping stickers: you give me a dinosaur, I give you a rocket. We both hold out our hands and swap <b>at the same time</b>. If one of us lets go, nobody swaps. That's a transaction!</p>", "🦕🚀")}
    <div class="block"><h3 class="block-title">🧵 In a real program</h3>
      ${tabs([
        { label: "🐍 Python", html: py`
          with conn.transaction():                    # BEGIN … COMMIT, or ROLLBACK on any error
              conn.execute("UPDATE snacks SET stock = stock - %s WHERE id = %s AND stock >= %s", (n, snack, n))
              conn.execute("INSERT INTO orders (animal_id, snack_id, qty) VALUES (%s, %s, %s)", (who, snack, n))` },
        { label: "🟨 Node", html: js`
          await sql.begin(async tx => {
            const r = await tx\`UPDATE snacks SET stock = stock - \${n} WHERE id = \${snack} AND stock >= \${n}\`;
            if (r.count === 0) throw new Error("sold out");   // rolls everything back
            await tx\`INSERT INTO orders (animal_id, snack_id, qty) VALUES (\${who}, \${snack}, \${n})\`;
          });` },
        { label: "📍 Savepoints", html: sql`
          BEGIN;
          INSERT INTO orders …;
          SAVEPOINT gift;
          INSERT INTO gift_wrap …;     -- fails!
          ROLLBACK TO gift;            -- undo only the gift part
          COMMIT;                      -- the order is still saved` },
      ])}
      ${dodont(["Keep transactions <b>short</b>: open, do, commit.", "Be ready to <b>retry</b> when the database says “serialization failure” or “deadlock”.", "Change things in the same order everywhere."], ["Wait for a human (or a slow web call) inside a transaction.", "Send the e-mail inside the transaction: you can't roll back an e-mail. See the outbox in {{ch:patterns}}.", "Update a million rows in one go: do batches."])}
    </div>
    <div class="note teal"><h4>🧪 ACID vs BASE</h4><p>Some distributed databases promise less to stay up and quick: <b>B</b>asically <b>A</b>vailable, <b>S</b>oft state, <b>E</b>ventually consistent. “The like-counter may be wrong for a second.” Fine for likes, not for money. More in {{ch:cap}}.</p></div>
    ${quiz([
      { q: "Power fails between the two UPDATEs, before COMMIT. After restart…", opts: ["Bruno lost 9 coins", "Nothing changed"], ok: 1, why: "Not committed = never happened. That's the A." },
      { q: "“Stock may never go below 0” protected by a CHECK is which letter?", opts: ["A", "C", "D"], ok: 1, why: "Consistency: rules hold before and after." },
      { q: "Is it OK to call a slow payment website inside a transaction?", opts: ["Sure", "No: locks are held while you wait"], ok: 1, why: "Everyone else queues behind you." },
    ])}
    ${recap(["BEGIN … COMMIT ties steps together; ROLLBACK undoes them.", "Atomic, Consistent, Isolated, Durable.", "Keep them short, and be ready to retry."])}`,
  });

  DB.add({
    id: "isolation", part: "inside", level: 3, minutes: 17,
    title: "Isolation levels",
    tag: "When two transactions share the same toys: five classic mishaps, four levels of protection.",
    html: () => `
    <div class="split">
      <div>
        <p>If transactions ran one at a time, nothing could go wrong, but it would be <b>slow</b>: one till for the whole town. So databases let them <b>overlap</b>, and that's when funny things happen.</p>
        <p>An <b>isolation level</b> says how thick your bubble is. <span class="hl">Thicker = safer, but more waiting or retrying.</span></p>
      </div>
      ${stage("isolation", "Two painters, one canvas", "pick a level")}
    </div>
    <div class="block"><h3 class="block-title">🎭 The five mishaps</h3>${lab("anomaly", "Mishap simulator", "Pick a mishap, then thicken the bubble")}</div>
    <div class="block"><h3 class="block-title">📋 Who stops what?</h3>
      ${table(["Level", "Dirty read", "Non-repeatable", "Phantom", "Write skew", "Default in"], [
        ["Read Uncommitted", { t: "😱 possible", c: "no" }, { t: "possible", c: "no" }, { t: "possible", c: "no" }, { t: "possible", c: "no" }, "nobody sensible"],
        ["<b>Read Committed</b>", { t: "safe", c: "yes" }, { t: "possible", c: "no" }, { t: "possible", c: "no" }, { t: "possible", c: "no" }, "PostgreSQL, Oracle, SQL Server"],
        ["<b>Repeatable Read / Snapshot</b>", { t: "safe", c: "yes" }, { t: "safe", c: "yes" }, { t: "standard: possible · Postgres: safe", c: "mid" }, { t: "possible", c: "no" }, "MySQL InnoDB"],
        ["<b>Serializable</b>", { t: "safe", c: "yes" }, { t: "safe", c: "yes" }, { t: "safe", c: "yes" }, { t: "safe", c: "yes" }, "CockroachDB, SQLite"],
      ])}
      <p class="muted">Same names, different behaviour! Always read your own database's page. MySQL's Repeatable Read, for example, can still lose updates that Postgres's would refuse.</p>
    </div>
    <div class="block"><h3 class="block-title">🪄 How Serializable works</h3>
      <div class="grid g3">
        <div class="card"><h4>🚦 Two-phase locking</h4><p>Lock everything you read and write, let go only at the end. Safe, lots of waiting. (SQL Server, MySQL)</p></div>
        <div class="card"><h4>🕵️ SSI</h4><p><b>Serializable Snapshot Isolation</b>: let everyone run, <b>watch</b> for dangerous patterns, cancel one if needed. (PostgreSQL, CockroachDB)</p></div>
        <div class="card"><h4>☝️ Really one at a time</h4><p>All in RAM on a single thread, so quick that queues don't matter. (Redis scripts, VoltDB)</p></div>
      </div>
    </div>
    <div class="block"><h3 class="block-title">🧭 What should I use?</h3>
      ${steps(["Start with your database's <b>default</b> (usually Read Committed).", "Change numbers with <b>one statement</b>: <code>SET stock = stock - 1 WHERE stock &gt;= 1</code>. No gap, no mishap.", "Read first, decide, then write? Lock the row: <code>SELECT … FOR UPDATE</code>, or use a version column.", "A rule over <b>several rows</b> (“at least one guard”)? Use <b>Serializable</b> and retry on error 40001."])}
      ${code({ lang: "sql", title: "ask for a thicker bubble" })`
        BEGIN ISOLATION LEVEL SERIALIZABLE;
        …
        COMMIT;  -- may answer: ERROR 40001 could not serialize access → just run it again`}
    </div>
    ${quiz([
      { q: "Read 10, subtract 1, write 9… while someone else did the same. Name it!", opts: ["Dirty read", "Lost update", "Phantom"], ok: 1, why: "Cure: do it in one UPDATE, or lock the row." },
      { q: "Two guards each go home because the other is on duty.", opts: ["Write skew", "Non-repeatable read"], ok: 0, why: "Different rows changed, shared rule broken." },
    ])}
    ${recap(["Overlap is fast but allows mishaps; isolation levels decide which ones.", "Read Committed is the common default; Serializable stops everything, with retries.", "One-statement updates avoid most trouble."])}`,
  });

  DB.add({
    id: "locks-mvcc", part: "inside", level: 3, minutes: 18,
    title: "Locks, MVCC & deadlocks",
    tag: "Taking turns, keeping old photos so nobody has to wait, and what happens when two goats meet on a bridge.",
    html: () => `
    <div class="split">
      <div>
        <p>Two ways to share a drawing: <b>take turns</b> (locks), or give readers a <b>photo</b> of how it looked when they arrived (versions). Modern databases do both:</p>
        <p class="hand" style="font-size:1.3rem">✍️ vs ✍️ writers on the same row <b>take turns</b>.<br>👀 vs ✍️ readers and writers <b>never block</b> each other.</p>
        <p>The photo trick is called <b>MVCC</b>: multi-version concurrency control.</p>
      </div>
      ${stage("locks-mvcc", "Goats on the bridge", "cause a deadlock")}
    </div>
    <div class="block"><h3 class="block-title">📸 MVCC: a row with a past</h3>
      ${lab("mvcc", "One row, many versions", "Update, look back in time, tidy up")}
      <div class="grid g2">
        <div class="note green"><h4>👍 The gift</h4><p>A two-hour report and a thousand tiny sales run together. The report sees one frozen moment and nobody waits.</p></div>
        <div class="note orange"><h4>🧾 The bill</h4><p>Old versions pile up (<b>bloat</b>). Postgres sweeps with <b>VACUUM</b>; InnoDB and Oracle keep old versions in a separate <b>undo log</b>.</p></div>
      </div>
    </div>
    <div class="block"><h3 class="block-title">🔒 Kinds of lock</h3>
      ${table(["Lock", "Means", "Example"], [
        ["Shared (S)", "“I'm reading, don't change it.” Many can hold it.", "<code>SELECT … FOR SHARE</code>"],
        ["Exclusive (X)", "“Mine!” Only one.", "<code>UPDATE</code>, <code>DELETE</code>, <code>SELECT … FOR UPDATE</code>"],
        ["Row lock", "Just this row. Everyone else carries on.", "normal updates"],
        ["Table lock", "The whole table. Careful!", "many <code>ALTER TABLE</code>s, <code>TRUNCATE</code>"],
        ["Gap lock", "“Nobody may insert between 5 and 10.”", "MySQL InnoDB"],
        ["Advisory lock", "A lock with a name you invent", "“only one nightly job at a time”"],
      ])}
    </div>
    <div class="block"><h3 class="block-title">🐐🌉🐐 Deadlock!</h3>
      ${seq({
        title: "Two goats, one bridge",
        actors: [{ e: "🐐", n: "Goat A", c: "var(--n-orange)" }, { e: "🗄️", n: "Database", c: "var(--n-yellow)" }, { e: "🐐", n: "Goat B", c: "var(--n-blue)" }],
        steps: [
          { f: 0, t: 1, l: "lock row 1", n: "A updates row 1 and holds its lock." },
          { f: 2, t: 1, l: "lock row 2", n: "B updates row 2 and holds its lock." },
          { f: 0, t: 1, l: "lock row 2…", n: "A wants row 2, but B has it. A <b>waits</b>.", c: "var(--orange)" },
          { f: 2, t: 1, l: "lock row 1…", n: "B wants row 1, but A has it. B <b>waits</b>. Nobody can ever move!", c: "var(--red)" },
          { at: 1, l: "🔄 a circle!", n: "After about a second the database notices the <b>circle of waiting</b>." },
          { f: 1, t: 2, l: "💥 you: cancelled", n: "It picks a victim: B gets <code>ERROR: deadlock detected</code> and is rolled back. A walks on. B simply tries again.", c: "var(--red)" },
        ],
      })}
      <div class="note"><h4>🧠 The cure is manners</h4><p>If everybody locks rows in the <b>same order</b> (say, smallest id first), a circle can never form.</p></div>
    </div>
    <div class="block"><h3 class="block-title">😟 Pessimistic vs 😎 optimistic</h3>
      <div class="grid g2">
        <div><h4>😟 “Lock first, just in case”</h4>${sql`
          BEGIN;
          SELECT stock FROM snacks WHERE id = 4 FOR UPDATE;  -- others wait here
          UPDATE snacks SET stock = 7 WHERE id = 4;
          COMMIT;`}<p>Best when clashes are <b>common</b>.</p></div>
        <div><h4>😎 “Check at the end”</h4>${sql`
          -- I read version 12 a while ago…
          UPDATE snacks SET stock = 7, version = 13
          WHERE id = 4 AND version = 12;
          -- 0 rows? Someone was faster. Read again, retry.`}<p>Best when clashes are <b>rare</b>. No lock while a human thinks.</p></div>
      </div>
      ${code({ lang: "sql", title: "a job queue in plain SQL: workers never trip over each other" })`
        SELECT id FROM jobs WHERE status = 'todo'
        ORDER BY id LIMIT 1
        FOR UPDATE SKIP LOCKED;   -- taken by someone else? skip to the next one`}
    </div>
    ${quiz([
      { q: "In Postgres, does a long SELECT block an UPDATE of the same rows?", opts: ["Yes", "No, thanks to MVCC"], ok: 1, why: "The reader uses the old version, the writer makes a new one." },
      { q: "Best habit against deadlocks?", opts: ["Lock things in the same order everywhere", "Hold locks longer"], ok: 0, why: "No circle can form." },
      { q: "A forgotten transaction has been open for 3 days. What grows?", opts: ["Bloat: old versions can't be removed", "Speed"], ok: 0, why: "Vacuum must keep every version that old snapshot might still need." },
    ])}
    ${recap(["Writers of one row take turns; readers look at snapshots and never wait.", "Old versions need cleaning up: vacuum or undo logs.", "Deadlocks are circles of waiting; same order + retry solves them.", "Optimistic when clashes are rare, pessimistic when they're common."])}`,
  });

  DB.add({
    id: "wal", part: "inside", level: 3, minutes: 14,
    title: "The crash diary: write-ahead log",
    tag: "Write down what you're going to do before you do it, and no crash can hurt you.",
    html: () => `
    <div class="split">
      <div>
        <p>Changing a page on disk takes time and can be cut in half by a power failure. So before touching anything, the database writes one short line in a diary: <i>“I'm going to set honey to 7.”</i></p>
        <p>That diary is the <b>write-ahead log</b> (WAL; “redo log” in MySQL, “journal” in MongoDB, “commit log” in ScyllaDB). <span class="hl">Log first, data later.</span> It's the trick behind the D in ACID, and behind replication and backups too.</p>
      </div>
      ${stage("wal", "Crash & replay", "pull the plug!")}
    </div>
    <div class="block"><h3 class="block-title">✍️ What COMMIT really does</h3>
      ${flow([{ e: "🧠", t: "Change the page in RAM", s: "now it's “dirty”" }, { e: "📓", t: "Add a line to the WAL", s: "tiny, at the end", c: "var(--n-orange)" }, { e: "💽", t: "fsync", s: "really on disk? really?", c: "var(--n-red)" }, { e: "✅", t: "“COMMIT OK”", s: "tell the app", c: "var(--n-green)" }, { e: "🧺", t: "Later: write the page", s: "checkpoint, no hurry", c: "var(--n-blue)" }])}
      <div class="grid g2">
        <div class="note"><h4>🤔 Isn't that double work?</h4><p>Adding to the end of one file is <b>super cheap</b>. Updating ten pages in ten places isn't. And if a page is changed 100 times, it's written once at the checkpoint.</p></div>
        <div class="note pink"><h4>🚌 Group commit</h4><p>One <code>fsync</code> can carry many commits, like a bus. 50 people commit together, one trip to the disk.</p></div>
      </div>
    </div>
    <div class="block"><h3 class="block-title">💥 Waking up after a crash</h3>
      ${stepper({
        title: "Crash recovery", steps: [
          { note: "<h4>Before the crash</h4><p>Everything up to the <b>checkpoint</b> is safely in the table files. Newer changes are only in RAM… and in the log.</p>", html: cells([{ label: "📓 WAL", cells: [{ v: "A+1", c: "var(--n-green)" }, { v: "B+5", c: "var(--n-green)" }, { v: "🏁 check-point", c: "var(--n-yellow)" }, { v: "A+2", c: "var(--n-blue)" }, { v: "commit A", c: "var(--n-blue)" }, { v: "C+9", c: "var(--n-pink)" }] }]) },
          { note: "<h4>🔌 Zap!</h4><p>RAM is wiped. The table files are <b>old</b>. A's customer was told “OK”. C never committed.</p>", html: bars([{ label: "RAM", v: 4, text: "gone", c: "var(--red)" }, { label: "Table files", v: 60, text: "old", c: "var(--orange)" }, { label: "WAL", v: 100, text: "complete!", c: "var(--green)" }]) },
          { note: "<h4>① Find the last checkpoint</h4><p>No need to read the whole diary, only from 🏁 onwards.</p>" },
          { note: "<h4>② Redo</h4><p>Replay each line: A+2 → done again. (Each page remembers the number of the last line it has seen, the <b>LSN</b>, so nothing is applied twice.)</p>" },
          { note: "<h4>③ Undo / ignore the unfinished</h4><p>C has no commit line. InnoDB rolls it back with its undo log; Postgres simply treats C's rows as invisible.</p>" },
          { note: "<h4>🌅 Open for business</h4><p>A's 2 is there. C's 9 isn't. Exactly what was promised.</p>" },
        ],
      })}
    </div>
    <div class="block"><h3 class="block-title">🎁 One log, many gifts</h3>
      ${flips([
        { e: "🛟", t: "Crash recovery", c: "var(--n-orange)", back: "<p>Replay since the last checkpoint.</p>" },
        { e: "👯", t: "Replication", c: "var(--n-blue)", back: "<p>Send the same log to another server and it becomes an identical twin ({{ch:replication}}).</p>" },
        { e: "⏪", t: "Time travel", c: "var(--n-purple)", back: "<p>Keep the logs + an old backup = restore to <b>any second</b> ({{ch:backups}}).</p>" },
        { e: "📡", t: "Change streams", c: "var(--n-green)", back: "<p>Tell other systems what changed: <b>CDC</b> ({{ch:patterns}}).</p>" },
      ], "g4")}
      ${table(["Setting (Postgres)", "Safe choice", "What if I'm naughty?"], [["<code>fsync</code>", "<code>on</code>, always", "off: a power cut can destroy the whole database"], ["<code>synchronous_commit</code>", "<code>on</code>", "off: may lose the last fraction of a second, but never corrupts. OK for click logs"], ["<code>full_page_writes</code>", "<code>on</code>", "off: half-written (“torn”) pages can't be repaired"], ["<code>max_wal_size</code>", "several GB on a busy server", "too small: checkpoints too often, bumpy speed"]])}
    </div>
    ${quiz([
      { q: "COMMIT returned OK, then the power fails. The table file was never updated. Is the change lost?", opts: ["Yes", "No, it's replayed from the WAL"], ok: 1, why: "The log line was fsynced before OK." },
      { q: "What does a checkpoint do?", opts: ["Writes dirty pages to the table files, so recovery can start there", "Deletes the database"], ok: 0, why: "Less log to replay, old log can be recycled." },
    ])}
    ${recap(["Log first, data later: the log is the truth.", "COMMIT waits for the log's fsync, not for the tables.", "After a crash: start at the checkpoint, redo, drop the unfinished.", "The same log powers replicas, point-in-time restore and change streams."])}`,
  });
})();
