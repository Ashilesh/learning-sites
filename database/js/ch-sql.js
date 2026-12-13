/* Part 2 · Talking SQL — tables, sql, joins, power-sql, modelling */
(function () {
  const { stage, eli5, flips, table, quiz, recap, term, comic, flow, sketch, steps, seq, tabs, lab, dodont, stepper } = DB;
  // a little table drawing in HTML
  const T = (name, head, rows, c = "var(--n-blue)") => `<div><b class="hand" style="font-size:1.15rem">${name}</b><div class="sqres"><table><thead><tr>${head.map((h) => `<th style="background:${c}">${h}</th>`).join("")}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((x) => `<td${x === null ? ' class="nul"' : ""}>${x === null ? "NULL" : x}</td>`).join("")}</tr>`).join("")}</tbody></table></div></div>`;

  DB.add({
    id: "tables", part: "sql", level: 1, minutes: 15,
    title: "Tables, rows & keys",
    tag: "One table per kind of thing, one row per thing, and a key so nobody gets mixed up.",
    html: () => `
    <div class="split">
      <div>
        <p>A <b>relational database</b> keeps everything in <b>tables</b>. A table is like a class list: each <b>column</b> is a kind of fact (name, age), each <b>row</b> is one child.</p>
        <p>The clever trick: rows can <b>point at</b> rows in other tables. An order doesn't copy Bruno's whole life story; it just says “customer number <b>1</b>”. That's the <i>relation</i> in “relational”.</p>
      </div>
      ${stage("tables", "Build a table", "press a button")}
    </div>
    <div class="grid g3">
      ${T("🐻 animals", ["id 🔑", "name", "species", "town"], [[1, "Bruno", "bear", "Oakville"], [2, "Fern", "fox", "Pinewood"], [6, "Ziggy", "rabbit", null]], "var(--n-orange)")}
      ${T("🧾 orders", ["id 🔑", "animal_id 🔗", "snack_id 🔗", "qty"], [[1, 1, 4, 3], [2, 2, 1, 2], [3, 1, 2, 1]], "var(--n-yellow)")}
      ${T("🍯 snacks", ["id 🔑", "name", "price"], [[1, "acorn cookie", 3], [2, "berry pie", 7], [4, "honey jar", 9]], "var(--n-green)")}
    </div>
    ${eli5("<p>Two children are called Sam. So each child gets a <b>number on their coat peg</b>. The number is the <b>primary key</b>: never shared, never changed. When the library card says “borrowed by peg 12”, that 12 is a <b>foreign key</b>: a finger pointing at the right Sam.</p>", "🧥")}
    <div class="block"><h3 class="block-title">🔑 The key family</h3>
      ${term([
        ["Primary key (PK)", "The row's unique name badge. Never empty, never repeated, please never changed.", "var(--n-yellow)"],
        ["Foreign key (FK)", "A column that must match a key in another table. No orders for animals that don't exist.", "var(--n-blue)"],
        ["Unique key", "Also may not repeat, like an e-mail address.", "var(--n-green)"],
        ["Composite key", "Two or more columns that are unique <b>together</b>: (class, seat number).", "var(--n-pink)"],
        ["Natural vs surrogate", "A real-world fact (ISBN) vs an invented number (id 42). Invented ones never change their mind.", "var(--n-purple)"],
      ])}
    </div>
    <div class="block"><h3 class="block-title">🏗️ Making tables</h3>
      ${code({ lang: "sql", title: "DDL: describing the boxes" })`
        CREATE TABLE animals (
          id       bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
          name     text NOT NULL,
          species  text NOT NULL,
          town     text,                       -- may be unknown
          email    text UNIQUE
        );
        CREATE TABLE orders (
          id        bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
          animal_id bigint NOT NULL REFERENCES animals(id),       -- 🔗 a real animal, or an error
          snack_id  bigint NOT NULL REFERENCES snacks(id),
          qty       int NOT NULL CHECK (qty > 0),                 -- no "minus 3 pies"
          placed_at timestamptz NOT NULL DEFAULT now()
        );`}
      <div class="grid g3">
        <div class="note"><h4>DDL</h4><p>Data <b>Definition</b> Language: CREATE, ALTER, DROP. Building the shelves.</p></div>
        <div class="note pink"><h4>DML</h4><p>Data <b>Manipulation</b> Language: SELECT, INSERT, UPDATE, DELETE. Using the shelves.</p></div>
        <div class="note blue"><h4>DCL / TCL</h4><p><b>Control</b>: GRANT, REVOKE (who may). <b>Transactions</b>: BEGIN, COMMIT, ROLLBACK.</p></div>
      </div>
    </div>
    <div class="block"><h3 class="block-title">👋 Bruno leaves. And his orders? (ON DELETE)</h3>
      <p>Bruno's orders point at Bruno. Delete him, and the fingers point at nothing. So when you make a foreign key, you also decide <b>what happens then</b>:</p>
      ${flips([
        { e: "🛑", t: "NO ACTION / RESTRICT", s: "“not while someone needs him”", c: "var(--n-red)", back: "<p>The delete is <b>refused</b> while orders exist. NO ACTION is what you get if you say nothing. The safe choice.</p>" },
        { e: "🌊", t: "CASCADE", s: "“everything goes with him”", c: "var(--n-orange)", back: "<p>His orders are deleted too, and everything that points at <b>them</b>, like falling dominoes. Good for parts of a whole: an order and its lines.</p>" },
        { e: "👻", t: "SET NULL", s: "“keep it, forget who”", c: "var(--n-purple)", back: "<p>The order stays, but its <code>animal_id</code> becomes NULL: “somebody bought honey”. The column must allow NULL.</p>" },
      ])}
      ${sql`
        order_id  bigint NOT NULL REFERENCES orders(id)  ON DELETE CASCADE,     -- lines belong to their order
        snack_id  bigint NOT NULL REFERENCES snacks(id)  ON DELETE RESTRICT,    -- can't delete a snack that was sold
        helper_id bigint          REFERENCES staff(id)   ON DELETE SET NULL     -- the helper left, the order stays`}
      <div class="note pink"><h4>⚠️ Two surprises</h4><p>One small DELETE with CASCADE can remove <b>millions</b> of rows; never use it on things with legal or money value. And <b>index the pointing column</b>: Postgres doesn't do it for you, and without it every delete must read the whole orders table.</p></div>
    </div>
    <div class="block"><h3 class="block-title">🎨 Picking column types</h3>
      ${table(["You're storing…", "Use", "Not", "Because"], [
        ["Money", "<code>numeric(12,2)</code> or whole cents in <code>bigint</code>", "<code>float</code>", "0.1 + 0.2 = 0.30000000000000004 in floats"],
        ["A moment in time", "<code>timestamptz</code> (stored as UTC)", "text, or a time without zone", "Is “9:00” in Tokyo or in Rome?"],
        ["Names, text", "<code>text</code>", "<code>varchar(50)</code> out of habit", "Someone's name has 51 letters"],
        ["Yes / no", "<code>boolean</code>", "'Y', 'N', 'yes', '1'…", "Four spellings of yes"],
        ["IDs", "<code>bigint</code> or <code>uuid</code> (v7)", "<code>int</code> for big tables", "int runs out at 2.1 billion"],
        ["Phone numbers, post codes", "<code>text</code>", "a number type", "Leading zeros vanish: 0123 → 123"],
        ["Wobbly extras", "<code>jsonb</code>", "50 mostly-empty columns", "Keep the solid facts as real columns"],
      ])}
    </div>
    <div class="block"><h3 class="block-title">👻 NULL: the “I don't know” ghost</h3>
      <div class="split"><div><p><code>NULL</code> is not zero and not an empty word. It means <b>unknown</b>. Is unknown equal to unknown? …unknown! So SQL has three answers: <b>true</b>, <b>false</b> and <b>unknown</b>.</p></div>
      <div>${sql`
        SELECT * FROM animals WHERE town = NULL;      -- ❌ finds nobody, ever
        SELECT * FROM animals WHERE town IS NULL;     -- ✅ finds Ziggy
        SELECT coalesce(town, 'somewhere') FROM animals;  -- a spare value`}</div></div>
    </div>
    ${quiz([
      { q: "An order has <code>animal_id = 99</code>, but there's no animal 99. With a foreign key, what happens?", opts: ["It's saved", "The database refuses"], ok: 1, why: "That's <b>referential integrity</b>: pointers must point at something real." },
      { q: "Delete an order and its order lines should vanish too. Use…", opts: ["ON DELETE CASCADE", "ON DELETE SET NULL"], ok: 0, why: "A line without its order makes no sense." },
      { q: "Best type for a price?", opts: ["float", "numeric", "text"], ok: 1, why: "Exact decimals. Never lose a cent." },
      { q: "<code>NULL = NULL</code> is…", opts: ["true", "false", "unknown (NULL)"], ok: 2, why: "Use IS NULL, or IS NOT DISTINCT FROM." },
    ])}
    ${recap(["Table = kind of thing, row = one thing, column = one fact.", "Primary keys name rows; foreign keys point at them; constraints refuse nonsense.", "Pick types carefully: numeric for money, timestamptz for time, NULL only for “unknown”."])}`,
  });

  DB.add({
    id: "sql", part: "sql", level: 1, minutes: 18,
    title: "Your first SQL",
    tag: "SQL is almost English. Ask a real (tiny) database, right here on this page.",
    html: () => `
    <div class="split">
      <div>
        <p><b>SQL</b> (say “sequel” or “S-Q-L”) is the language of tables. You don't explain <i>how</i> to search. You describe <i>what you'd like to have</i>, like ordering in a restaurant: nobody tells the cook which pan to use.</p>
        ${sql`
        SELECT name, price        -- which columns?
        FROM   snacks             -- from which table?
        WHERE  price < 5          -- which rows?
        ORDER  BY price           -- in what order?
        LIMIT  3;                 -- how many?`}
      </div>
      ${stage("sql", "The sieve machine", "press a button")}
    </div>
    <div class="block"><h3 class="block-title">🎮 The SQL playground</h3>
      <p>This is a real little SQL engine with the Acorn Shop inside. Press the examples, then <b>change them</b>. You can't break anything that ↺ doesn't fix.</p>
      ${lab("sql", "Talk to the Acorn Shop", "animals · snacks · orders")}
    </div>
    <div class="block"><h3 class="block-title">🧑‍🍳 Four verbs run the world: CRUD</h3>
      <div class="grid g2">
        <div class="card c-top" style="border-top-color:var(--green)"><h4>➕ Create → INSERT</h4>${sql`INSERT INTO snacks (name, price) VALUES ('fig roll', 4);`}</div>
        <div class="card c-top" style="border-top-color:var(--blue)"><h4>👀 Read → SELECT</h4>${sql`SELECT * FROM snacks WHERE kind = 'sweet';`}</div>
        <div class="card c-top" style="border-top-color:var(--orange)"><h4>✏️ Update → UPDATE</h4>${sql`UPDATE snacks SET price = 5 WHERE name = 'fig roll';`}</div>
        <div class="card c-top" style="border-top-color:var(--red)"><h4>🗑️ Delete → DELETE</h4>${sql`DELETE FROM snacks WHERE name = 'fig roll';`}</div>
      </div>
      <div class="note red"><h4>😱 The most famous mistake in SQL</h4><p>Forgetting <code>WHERE</code>. <code>DELETE FROM orders;</code> deletes <b>every</b> order. Good habit: write the <code>SELECT</code> with your WHERE first, look at the rows, then swap in DELETE, inside <code>BEGIN … ROLLBACK</code> until you're sure.</p></div>
    </div>
    <div class="block"><h3 class="block-title">🔢 The secret order</h3>
      <p>You <b>write</b> SELECT first, but the database <b>thinks</b> in a different order. This explains half of all beginner errors!</p>
      ${flow([{ e: "1️⃣", t: "FROM / JOIN", s: "gather rows" }, { e: "2️⃣", t: "WHERE", s: "drop rows", c: "var(--n-pink)" }, { e: "3️⃣", t: "GROUP BY", s: "make piles", c: "var(--n-blue)" }, { e: "4️⃣", t: "HAVING", s: "drop piles", c: "var(--n-purple)" }, { e: "5️⃣", t: "SELECT", s: "pick columns", c: "var(--n-green)" }, { e: "6️⃣", t: "ORDER BY", s: "sort", c: "var(--n-orange)" }, { e: "7️⃣", t: "LIMIT", s: "cut", c: "var(--n-teal)" }], "So WHERE can't use a name you invented in SELECT: it hasn't happened yet!")}
    </div>
    <p class="muted">Want the real thing on your own computer? {{ch:try-it}} gets you there in minutes.</p>
    <div class="block"><h3 class="block-title">🧰 Handy filters</h3>
      ${table(["Write", "Meaning"], [
        ["<code>price BETWEEN 3 AND 7</code>", "3 and 7 count too"],
        ["<code>kind IN ('sweet', 'drink')</code>", "one of these"],
        ["<code>name LIKE 'a%'</code>", "starts with a (<code>%</code> = anything, <code>_</code> = one letter)"],
        ["<code>town IS NULL</code>", "we don't know the town"],
        ["<code>NOT (price > 5 OR stock = 0)</code>", "brackets make AND/OR clear"],
        ["<code>SELECT DISTINCT town</code>", "each town once"],
        ["<code>INSERT … ON CONFLICT (email) DO UPDATE …</code>", "“upsert”: add it, or update if it exists"],
      ])}
    </div>
    ${quiz([
      { q: "<code>UPDATE snacks SET price = 1;</code> How many rows change?", opts: ["One", "All of them", "None"], ok: 1, why: "No WHERE = every row. Ouch." },
      { q: "Which runs first?", opts: ["SELECT", "WHERE", "ORDER BY"], ok: 1, why: "FROM → WHERE → GROUP BY → HAVING → SELECT → ORDER BY → LIMIT." },
      { q: "Without ORDER BY, rows come back…", opts: ["in the order I inserted them", "in any order the database likes"], ok: 1, why: "It often <i>looks</i> sorted, until one day it isn't. If order matters, say so." },
    ])}
    ${recap(["SQL says what, not how.", "SELECT, INSERT, UPDATE, DELETE: four verbs cover nearly everything.", "FROM → WHERE → GROUP → HAVING → SELECT → ORDER → LIMIT is how the database thinks.", "Always double-check the WHERE."])}`,
  });

  DB.add({
    id: "joins", part: "sql", level: 2, minutes: 15,
    title: "Joins: puzzle pieces",
    tag: "Facts live in separate tables. A join clicks them back together where the keys match.",
    html: () => `
    <div class="split">
      <div>
        <p>The order says: animal <b>1</b>, snack <b>4</b>, quantity 3. Not very friendly! To print “Bruno bought 3 honey jars” we must <b>match</b> the 1 with Bruno and the 4 with honey.</p>
        <p>That matching is a <b>JOIN</b>. The <code>ON</code> part says which puzzle edges must fit.</p>
        ${sql`
        SELECT a.name, o.qty, s.name
        FROM orders o
        JOIN animals a ON a.id = o.animal_id
        JOIN snacks  s ON s.id = o.snack_id;`}
      </div>
      ${stage("joins", "Puzzle match", "pick a join")}
    </div>
    <div class="block"><h3 class="block-title">🧩 Every join in one toy</h3>
      ${lab("joins", "Join explorer", "Three animals, four orders. One animal never ordered; one order lost its owner.")}
    </div>
    ${eli5("<p>You have a box of <b>lids</b> and a box of <b>pots</b>. <b>Inner join</b>: only pots with a matching lid. <b>Left join</b>: all pots, and “no lid” where there's none. <b>Full join</b>: all pots and all lids, matched where possible.</p>", "🍲")}
    <div class="block"><h3 class="block-title">🎮 Try it on the shop</h3>${lab("sql-join", "Join playground")}</div>
    <div class="block"><h3 class="block-title">🪤 Three traps</h3>
      <div class="grid g3">
        <div class="card dont"><h4>Forgotten ON</h4><p>1,000 animals × 1,000 orders = <b>a million</b> nonsense rows. That's a cross join by accident.</p></div>
        <div class="card dont"><h4>WHERE kills a LEFT JOIN</h4><p>Filtering the right table in <code>WHERE o.qty &gt; 1</code> throws away the NULL rows. Put it in <code>ON</code> instead.</p></div>
        <div class="card dont"><h4>Double counting</h4><p>Join orders <b>and</b> reviews to one snack and every order is repeated per review. Sum first, then join.</p></div>
      </div>
    </div>
    <div class="block"><h3 class="block-title">🔗 How tables relate</h3>
      ${table(["Relation", "Example", "How"], [
        ["1 : 1", "animal ↔ passport", "FK with a UNIQUE on it"],
        ["1 : N", "animal → many orders", "FK on the “many” side (<code>orders.animal_id</code>)"],
        ["M : N", "snacks ↔ ingredients", "a <b>link table</b> in the middle: <code>snack_ingredients(snack_id, ingredient_id)</code>"],
        ["self", "employee → boss", "FK that points at its own table; join the table to itself"],
      ])}
      <p class="muted">How does the computer join a million rows quickly? Three clever ways (nested loop, hash, merge) are in {{ch:planner}}.</p>
    </div>
    ${quiz([
      { q: "“List <b>all</b> animals, with their orders if they have any.”", opts: ["INNER JOIN", "LEFT JOIN", "CROSS JOIN"], ok: 1, why: "Left join keeps everyone on the left, even without a match." },
      { q: "A snack has many ingredients, and an ingredient is in many snacks. You need…", opts: ["a link table", "a column ingredient1, ingredient2, …"], ok: 0, why: "Many-to-many always gets a table in the middle." },
    ])}
    ${recap(["A join matches rows from two tables with an ON rule.", "INNER = matches only; LEFT = keep all left; FULL = keep all; CROSS = every pair.", "EXISTS / NOT EXISTS answer “has any?” and “has none?”."])}`,
  });

  DB.add({
    id: "power-sql", part: "sql", level: 3, minutes: 28,
    title: "Power SQL",
    tag: "Piles, running totals, rankings, stacked answers, dates and little robots that live in the database.",
    html: () => `
    <div class="split">
      <div>
        <p><b>GROUP BY</b> sorts rows into <b>piles</b> and then says one thing about each pile: how many, how much, the biggest.</p>
        ${sql`
        SELECT kind, count(*), avg(price)
        FROM snacks
        GROUP BY kind          -- one pile per kind
        HAVING count(*) > 1;   -- only piles with 2+`}
        <p><code>WHERE</code> filters <b>rows</b> before the piles exist. <code>HAVING</code> filters the <b>piles</b>.</p>
      </div>
      ${stage("power-sql", "Sorting into piles", "press a button")}
    </div>
    ${lab("sql-power", "Power playground", "GROUP BY, CTEs and window functions, live")}
    <div class="block"><h3 class="block-title">🪟 Window functions: peek at your neighbours</h3>
      <p>GROUP BY squashes a pile into one row. A <b>window function</b> keeps every row, but lets it <span class="hl">look at the rows around it</span>.</p>
      ${sketch(820, 210, `
        <text x="140" y="26" text-anchor="middle" class="big">GROUP BY</text><text x="560" y="26" text-anchor="middle" class="big">window: sum() OVER (ORDER BY day)</text>
        ${[3, 2, 1, 5].map((v, i) => `<rect x="30" y="${42 + i * 40}" width="60" height="32" rx="8" class="ink f-orange"/><text x="60" y="${64 + i * 40}" text-anchor="middle" class="on-n">${v}</text><path d="M94 ${58 + i * 40} L 178 118" class="thin"/>`).join("")}
        <rect x="184" y="98" width="74" height="42" rx="10" class="ink f-green"/><text x="221" y="125" text-anchor="middle" class="on-n">11</text>
        ${[3, 2, 1, 5].map((v, i) => { const s = [3, 5, 6, 11][i]; return `<rect x="360" y="${42 + i * 40}" width="60" height="32" rx="8" class="ink f-orange"/><text x="390" y="${64 + i * 40}" text-anchor="middle" class="on-n">${v}</text><path d="M426 ${58 + i * 40} h50" class="thin" marker-end="url(#arr)"/><rect x="484" y="${42 + i * 40}" width="${s * 24}" height="32" rx="8" class="ink f-blue"/><text x="${496}" y="${64 + i * 40}" class="on-n">${s} so far</text>`; }).join("")}`, "Same numbers, two ideas: one answer per pile, or a running answer on every row.")}
      ${table(["Function", "Answers"], [["<code>row_number()</code>", "1, 2, 3… in my group (great for “latest order per customer”)"], ["<code>rank()</code> / <code>dense_rank()</code>", "Podium places, with ties"], ["<code>lag() / lead()</code>", "What was the row before / after me?"], ["<code>sum() OVER (ORDER BY …)</code>", "Running total"], ["<code>avg() OVER (ROWS BETWEEN 6 PRECEDING AND CURRENT ROW)</code>", "7-day moving average"]])}
    </div>
    <div class="block"><h3 class="block-title">🧱 Subqueries, CTEs and recursion</h3>
      ${tabs([
        { label: "📜 CTE (WITH)", html: `<p>Give a step a <b>name</b>, then use it like a table. Reads top to bottom, like a recipe.</p>${sql`
          WITH spent AS (
            SELECT o.animal_id, sum(o.qty * s.price) AS coins
            FROM orders o JOIN snacks s ON s.id = o.snack_id
            GROUP BY o.animal_id
          )
          SELECT a.name, coins FROM spent JOIN animals a ON a.id = animal_id
          ORDER BY coins DESC LIMIT 3;`}` },
        { label: "🌳 Recursive CTE", html: `<p>A query that calls itself: perfect for <b>trees</b> (folders, bosses, family).</p>${sql`
          WITH RECURSIVE team AS (
            SELECT id, name, 0 AS level FROM staff WHERE boss_id IS NULL     -- start: the top boss
            UNION ALL
            SELECT s.id, s.name, t.level + 1                                  -- then: everyone below
            FROM staff s JOIN team t ON s.boss_id = t.id
          )
          SELECT repeat('  ', level) || name FROM team;`}` },
        { label: "🥇 Top 1 per group", html: `<p>The question everybody googles: the <b>latest order of each customer</b>.</p>${sql`
          SELECT * FROM (
            SELECT o.*, row_number() OVER (PARTITION BY animal_id ORDER BY placed_at DESC) AS n
            FROM orders o
          ) x WHERE n = 1;`}` },
        { label: "🔁 Upsert", html: `<p>Add it, or update it if it's already there. One safe step, no race.</p>${sql`
          INSERT INTO stock (snack_id, qty) VALUES (4, 10)
          ON CONFLICT (snack_id) DO UPDATE SET qty = stock.qty + excluded.qty
          RETURNING qty;`}` },
      ])}
    </div>
    <div class="block"><h3 class="block-title">➕ Stacking answers: UNION, INTERSECT, EXCEPT</h3>
      <p>A join puts tables <b>side by side</b>. Set operations put answers <b>on top of each other</b>. Both questions must return the same number of columns, of matching types.</p>
      ${sketch(660, 190, `
        <defs><clipPath id="vA"><circle cx="295" cy="84" r="54"/></clipPath></defs>
        ${[[105, "UNION", "in either one"], [320, "INTERSECT", "in both"], [545, "EXCEPT", "in the first, not the second"]].map(([cx, t, sub], i) => `
          <circle cx="${cx - 25}" cy="84" r="54" class="${i === 1 ? "f-card" : "f-orange"}"/><circle cx="${cx + 25}" cy="84" r="54" class="${i === 0 ? "f-orange" : "f-card"}"/>
          ${i === 1 ? `<circle cx="${cx + 25}" cy="84" r="54" class="f-orange" clip-path="url(#vA)"/>` : ""}
          <circle cx="${cx - 25}" cy="84" r="54" class="ink" fill="none"/><circle cx="${cx + 25}" cy="84" r="54" class="ink" fill="none"/>
          <text x="${cx}" y="22" text-anchor="middle" class="big">${t}</text><text x="${cx}" y="168" text-anchor="middle" class="small">${sub}</text>`).join("")}`, "The orange part is the answer.")}
      ${sql`
        SELECT email FROM customers   UNION      SELECT email FROM newsletter;     -- everybody, once
        SELECT email FROM customers   INTERSECT  SELECT email FROM newsletter;     -- customers who also get the newsletter
        SELECT email FROM customers   EXCEPT     SELECT email FROM newsletter;     -- customers who don't`}
      <div class="note blue"><h4>💡 UNION or UNION ALL?</h4><p><code>UNION</code> removes doubles, which takes extra work. If there can't be doubles, or you want to keep them, <code>UNION ALL</code> is faster. Oracle long called EXCEPT <code>MINUS</code>.</p></div>
    </div>
    <div class="block"><h3 class="block-title">🏷️ CASE: if this, then that · 📅 Piles by date</h3>
      ${tabs([
        { label: "🏷️ CASE", html: `<p>Stick a label on each row. The first rule that fits wins.</p>${sql`
          SELECT name,
                 CASE WHEN stock = 0  THEN 'sold out'
                      WHEN stock < 10 THEN 'hurry!'
                      ELSE 'plenty' END AS sign
          FROM snacks;`}` },
        { label: "🧮 Columns from rows", html: `<p>A little pivot table: one column per kind. <code>FILTER</code> is the neat spelling; CASE inside <code>sum()</code> works in every database.</p>${sql`
          SELECT o.placed_at::date AS day,
                 sum(o.qty) FILTER (WHERE s.kind = 'sweet')              AS sweet,
                 sum(CASE WHEN s.kind = 'drink' THEN o.qty ELSE 0 END)   AS drinks
          FROM orders o JOIN snacks s ON s.id = o.snack_id
          GROUP BY day ORDER BY day;`}` },
        { label: "📅 Per month", html: `<p><code>date_trunc</code> chops a moment down to its month (or hour, day, week). Say <b>whose</b> midnight you mean!</p>${sql`
          SELECT date_trunc('month', placed_at AT TIME ZONE 'Europe/Helsinki') AS month,
                 count(*) AS orders
          FROM orders
          WHERE placed_at >= now() - interval '1 year'      -- not: WHERE date_trunc(…) = …, that skips the index
          GROUP BY month ORDER BY month;`}` },
        { label: "🕳️ Days with nothing", html: `<p>GROUP BY can't show a day with no orders: there's no row to count! Build the calendar first, then hang the orders on it.</p>${sql`
          SELECT d::date AS day, count(o.id) AS orders
          FROM generate_series('2026-11-01'::date, '2026-11-30'::date, interval '1 day') AS d
          LEFT JOIN orders o ON o.placed_at >= d AND o.placed_at < d + interval '1 day'
          GROUP BY d ORDER BY d;`}` },
      ])}
    </div>
    <div class="block"><h3 class="block-title">🤖 Things that live inside the database</h3>
      ${flips([
        { e: "🖼️", t: "View", s: "a saved question", c: "var(--n-blue)", back: "<p>Looks like a table, is really a stored SELECT. Hides complexity and secret columns.</p>" },
        { e: "📸", t: "Materialized view", s: "a saved answer", c: "var(--n-green)", back: "<p>The <b>result</b> is stored. Super quick to read, but a bit old until you <code>REFRESH</code>.</p>" },
        { e: "🧮", t: "Function / procedure", s: "code next to the data", c: "var(--n-purple)", back: "<p>Logic in SQL, PL/pgSQL… Saves round trips. Harder to test and version, so use sparingly.</p>" },
        { e: "⚡", t: "Trigger", s: "when X happens, do Y", c: "var(--n-orange)", back: "<p>Runs by itself on INSERT/UPDATE/DELETE. Nice for audit logs. Invisible magic can surprise teammates!</p>" },
        { e: "🧷", t: "Generated column", s: "always in sync", c: "var(--n-pink)", back: "<p><code>total = qty * price</code>, worked out by the database, never forgotten.</p>" },
        { e: "📅", t: "Scheduled job", s: "every night at 3", c: "var(--n-teal)", back: "<p>With <code>pg_cron</code> or events: clean up, refresh views, add partitions.</p>" },
        { e: "🏕️", t: "Temporary table", s: "a tent for one night", c: "var(--n-yellow)", back: "<p>Only <b>you</b> can see it, and it disappears when you leave. Handy for a long job in steps: <code>CREATE TEMP TABLE big AS SELECT …</code>, then index it and ask away.</p>" },
        { e: "🥄", t: "Cursor", s: "a spoonful at a time", c: "var(--n-blue)", back: "<p>The answer has 50 million rows? A cursor hands you 1,000 at a time, so your program doesn't burst. Most drivers can do it for you.</p>" },
        { e: "🧩", t: "Extension", s: "new tricks", c: "var(--n-green)", back: "<p>In Postgres, plug in new types, indexes and functions: maps, vectors, encryption ({{ch:postgres}}).</p>" },
      ])}
      ${tabs([
        { label: "⚡ A trigger, complete", html: `<p>Every change to a snack leaves a line in the diary ({{ch:design}} has the table for it):</p>${code({ lang: "sql", title: "PL/pgSQL" })`
          CREATE FUNCTION log_snack() RETURNS trigger LANGUAGE plpgsql AS $$
          BEGIN
            INSERT INTO snacks_audit (who, op, old, new)
            VALUES (current_user, TG_OP, to_jsonb(OLD), to_jsonb(NEW));
            RETURN NULL;                       -- the answer of an AFTER trigger is ignored
          END $$;

          CREATE TRIGGER snacks_log
          AFTER INSERT OR UPDATE OR DELETE ON snacks
          FOR EACH ROW EXECUTE FUNCTION log_snack();

          UPDATE snacks SET price = 8 WHERE id = 4;       -- and the diary writes itself`}` },
        { label: "🧮 A procedure, complete", html: `<p>Two steps that always belong together, under one name:</p>${sql`
          CREATE PROCEDURE buy(who bigint, what bigint, n int)
          LANGUAGE sql BEGIN ATOMIC
            UPDATE snacks SET stock = stock - n WHERE id = what;     -- CHECK (stock >= 0) refuses if sold out
            INSERT INTO orders (animal_id, snack_id, qty) VALUES (who, what, n);
          END;

          CALL buy(1, 4, 2);`}<p>A <b>function</b> returns a value and is used inside a query. A <b>procedure</b> is <code>CALL</code>ed, and may even commit along the way.</p>` },
        { label: "🥄 A cursor, complete", html: `${sql`
          BEGIN;
          DECLARE c CURSOR FOR SELECT * FROM orders ORDER BY id;
          FETCH 1000 FROM c;          -- again and again, until nothing comes back
          COMMIT;`}<p>Careful: a transaction that stays open for an hour holds back vacuum ({{ch:postgres-inside}}). For pages on a website use keyset paging instead ({{ch:design}}).</p>` },
      ])}
      <div class="note"><h4>🤔 Logic in the database, or in the app?</h4><p><b>Rules about the data</b> (“stock is never negative”) belong in the database, as constraints: nobody can walk around them. <b>Business steps</b> (“send an e-mail, then bill the card”) belong in the app, where they can be tested, versioned and read by everyone.</p></div>
    </div>
    ${quiz([
      { q: "Filter <b>piles</b> by their total with…", opts: ["WHERE", "HAVING"], ok: 1, why: "WHERE runs before grouping and can't see totals." },
      { q: "You need each order <b>and</b> a running total next to it.", opts: ["GROUP BY", "A window function"], ok: 1, why: "Windows keep all rows." },
      { q: "Customers who are <b>not</b> on the newsletter list:", opts: ["UNION", "INTERSECT", "EXCEPT"], ok: 2, why: "In the first answer, but not in the second." },
      { q: "Orders per day, and days with zero orders must show up too. You need…", opts: ["only GROUP BY", "a calendar with a LEFT JOIN"], ok: 1, why: "GROUP BY can only count rows that exist." },
      { q: "Which one stores the <b>result</b> on disk?", opts: ["View", "Materialized view"], ok: 1, why: "A plain view runs its query every time." },
    ])}
    ${recap(["GROUP BY makes piles; aggregates describe them; HAVING filters them.", "Window functions look around without squashing rows.", "CTEs name your steps; recursive ones climb trees.", "UNION stacks, INTERSECT keeps the common part, EXCEPT takes away. CASE puts labels on rows.", "Views save questions, materialized views save answers, triggers react."])}`,
  });

  DB.add({
    id: "modelling", part: "sql", level: 2, minutes: 16,
    title: "Tidy designs: modelling & normal forms",
    tag: "Every fact in exactly one place. And when it's smart to break that rule.",
    html: () => `
    <div class="split">
      <div>
        <p>Before building, draw! <b>Data modelling</b> asks: which <b>things</b> do we have (entities), which <b>facts</b> about them (attributes), and how are they <b>connected</b> (relationships)?</p>
        <p>The golden sentence of relational design: <span class="hl">every fact lives in exactly one place</span>. Then it can never disagree with itself.</p>
      </div>
      ${stage("modelling", "Untangle the messy table", "press ▶")}
    </div>
    <div class="block"><h3 class="block-title">✏️ The shop as an ER diagram</h3>
      ${sketch(860, 270, `
        ${[[20, "🐻 animals", "orange", ["id 🔑", "name", "town"]], [235, "🧾 orders", "yellow", ["id 🔑", "animal_id 🔗", "placed_at"]], [450, "📝 order_items", "pink", ["order_id 🔗", "snack_id 🔗", "qty, price_paid"]], [665, "🍯 snacks", "green", ["id 🔑", "name", "price"]]].map(([x, n, c, f]) => `<rect x="${x}" y="40" width="172" height="40" rx="10" class="ink f-${c}"/><text x="${x + 86}" y="67" text-anchor="middle" class="on-n">${n}</text><rect x="${x}" y="80" width="172" height="110" rx="8" class="ink f-card"/>${f.map((q, i) => `<text x="${x + 14}" y="${108 + i * 30}" class="code">${q}</text>`).join("")}`).join("")}
        ${[192, 407, 622].map((x, i) => `<path d="M${x} 130 h43" class="ink s-accent"/>${i < 2 ? `<path d="M${x + 43} 130 l-14 -11 M${x + 43} 130 l-14 11" class="ink s-accent"/><path d="M${x + 8} 119 v22" class="ink s-accent"/>` : `<path d="M${x} 130 l14 -11 M${x} 130 l14 11" class="ink s-accent"/><path d="M${x + 35} 119 v22" class="ink s-accent"/>`}`).join("")}
        <text x="213" y="222" text-anchor="middle" class="small">one animal,</text><text x="213" y="242" text-anchor="middle" class="small">many orders</text><text x="428" y="222" text-anchor="middle" class="small">one order,</text><text x="428" y="242" text-anchor="middle" class="small">many lines</text><text x="645" y="222" text-anchor="middle" class="small">one snack,</text><text x="645" y="242" text-anchor="middle" class="small">in many lines</text>`, "The “crow's foot” ⋲ means “many”. <code>order_items</code> is the link table between orders and snacks.")}
      <div class="note blue"><h4>🤔 Why copy <code>price_paid</code>?</h4><p>Because it's a <b>different fact</b>! “The price today” and “the price Bruno paid in May” look the same but change separately. Not a duplicate: history.</p></div>
    </div>
    <div class="block"><h3 class="block-title">🧹 From mess to tidy: the normal forms</h3>
      ${stepper({
        title: "Normalise the messy order sheet",
        steps: [
          { note: "<h4>😵 The mess</h4><p>One big sheet. Bruno's town is written again and again. If he moves and we fix only one row, the sheet <b>disagrees with itself</b> (update anomaly). Delete Tilda's only order and we forget Tilda exists (delete anomaly).</p>", html: T("everything", ["order", "animal", "town", "snacks"], [[1, "Bruno", "Oakville", "honey ×3, pie ×1"], [2, "Fern", "Pinewood", "cookie ×2"], [3, "Bruno", "Oakville", "honey ×2"], [4, "Tilda", "Riverside", "soup ×1"]], "var(--n-red)") },
          { note: "<h4>1️⃣ First normal form: one value per box</h4><p>No lists inside a cell. “honey ×3, pie ×1” becomes two rows. Now we can search and add up.</p>", html: T("order_lines", ["order", "animal", "town", "snack", "snack_price", "qty"], [[1, "Bruno", "Oakville", "honey", 9, 3], [1, "Bruno", "Oakville", "pie", 7, 1], [2, "Fern", "Pinewood", "cookie", 3, 2]], "var(--n-orange)") },
          { note: "<h4>2️⃣ Second: facts about the <u>whole</u> key</h4><p>The key is (order, snack). But <code>snack_price</code> depends only on the <b>snack</b>, and the animal only on the <b>order</b>. Move them to their own tables.</p>", html: T("snacks", ["snack", "price"], [["honey", 9], ["pie", 7]], "var(--n-green)") + T("orders", ["order", "animal", "town"], [[1, "Bruno", "Oakville"], [3, "Bruno", "Oakville"]], "var(--n-yellow)") },
          { note: "<h4>3️⃣ Third: nothing but the key</h4><p><code>town</code> depends on the <b>animal</b>, not on the order. Out it goes! Now Bruno's town is written <b>once</b>.</p>", html: T("animals", ["animal", "town"], [["Bruno", "Oakville"], ["Fern", "Pinewood"], ["Tilda", "Riverside"]], "var(--n-blue)") + T("orders", ["order", "animal"], [[1, "Bruno"], [2, "Fern"], [3, "Bruno"]], "var(--n-yellow)") },
          { note: "<h4>🎉 The oath</h4><p>“Every fact depends on <b>the key</b> (1NF), <b>the whole key</b> (2NF), and <b>nothing but the key</b> (3NF).” BCNF is a slightly stricter 3NF: every column that decides another one must itself be a key. 4NF and 5NF untangle rarer cases. 3NF is where most good designs live.</p>" },
        ],
      })}
    </div>
    <div class="block"><h3 class="block-title">🪢 Denormalising: breaking the rule on purpose</h3>
      <p>Tidy tables mean more joins. Sometimes you <b>store an extra copy</b> so a busy page is faster. That's fine if you know <b>who keeps the copy correct</b>.</p>
      ${dodont(["Start tidy (3NF). Measure. Then denormalise the one hot spot.", "Let the database keep copies in sync: generated columns, materialized views, triggers.", "Copy facts that are <b>history</b> (price paid, shipping address used)."], ["Copy facts “just in case”.", "Store comma lists like <code>tags = 'a,b,c'</code>.", "Build one mega-table with a <code>type</code> column and 80 NULLs.", "Use <i>entity-attribute-value</i> (“field name”, “field value”) tables. Use JSONB for wobbly bits."])}
    </div>
    ${quiz([
      { q: "Fern's address is stored in 40 orders and she moves. What's this problem called?", opts: ["Update anomaly", "Deadlock", "Phantom"], ok: 0, why: "Many copies of one fact: miss one and they disagree." },
      { q: "When should you denormalise?", opts: ["At the very start", "After measuring a real slow spot"], ok: 1, why: "Normalise until it hurts, denormalise until it works." },
    ])}
    ${recap(["Draw entities and relations first.", "The key, the whole key, and nothing but the key: 3NF keeps each fact in one place.", "Denormalise on purpose, with a plan for keeping copies right.", "Design choices like IDs, time and soft deletes are in {{ch:design}}."])}`,
  });
})();
