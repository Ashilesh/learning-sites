/* Part 6 · The rest of the zoo (end) — try-it: run the four real databases on your own computer */
(function () {
  const { stage, eli5, flips, table, quiz, recap, term, comic, flow, steps, tabs, dodont } = DB;

  DB.add({
    id: "try-it", part: "zoo", level: 2, minutes: 25,
    title: "Try it for real",
    tag: "From toy to real thing: start four databases on your own computer, fill them, ask them, and throw them away.",
    html: () => `
    <div class="split">
      <div>
        <p>The labs in this book are toys. Today you drive the <b>real cars</b>: PostgreSQL, MongoDB, Aerospike and ScyllaDB, on your own computer, for free.</p>
        <p>You need about 30 minutes, some disk space, and no courage at all: everything lives in a <b>box</b>. <span class="hl">If you break it, throw the box away and take a new one.</span></p>
        <p class="muted">No wish to install anything? Jump to <b>“Too busy to install?”</b> below.</p>
      </div>
      ${stage("try-it", "The container harbour", "start one!")}
    </div>
    ${eli5("<p>A <b>container</b> is a lunchbox. Somebody has already packed the whole database inside, with everything it needs. You open the lid, use it, and close it. Your kitchen stays clean. <b>Docker</b> is the cupboard that looks after the lunchboxes.</p>", "🍱")}

    <div class="block"><h3 class="block-title">🪶 The one-minute warm-up: SQLite</h3>
      <div class="split"><div><p>The smallest real database needs no server and no box. Macs have it built in, and <b>Python</b> brings it along on every system. Save this as <code>shop.py</code> and run it:</p>
      <p>Run it <b>twice</b>. The second time there are more orders: the data survived, in the file <code>shop.db</code>. That's a database!</p></div>
      <div>${code({ lang: "py", title: "shop.py" })`
        import sqlite3

        con = sqlite3.connect("shop.db")           # one file = one database
        con.execute("CREATE TABLE IF NOT EXISTS orders (id INTEGER PRIMARY KEY, who TEXT, snack TEXT, qty INT)")
        with con:                                  # a transaction: all or nothing
            con.execute("INSERT INTO orders (who, snack, qty) VALUES (?, ?, ?)", ("Bruno", "honey jar", 3))

        for row in con.execute("SELECT who, snack, sum(qty) FROM orders GROUP BY who, snack"):
            print(row)                             # ('Bruno', 'honey jar', 3), then 6, then 9…`}</div></div>
    </div>

    <div class="block"><h3 class="block-title">📦 Four real databases in one file</h3>
      <p>Install <b>Docker Desktop</b> (Windows, Mac) or Docker Engine (Linux). Make an empty folder, and save this in it as <code>compose.yaml</code>:</p>
      ${code({ lang: "yaml", title: "compose.yaml" })`
        services:
          postgres:
            image: postgres:19
            environment:
              POSTGRES_PASSWORD: practice-only
            ports: ["127.0.0.1:5432:5432"]
            volumes: ["pgdata:/var/lib/postgresql"]

          mongo:
            image: mongo:9
            ports: ["127.0.0.1:27017:27017"]
            volumes: ["mongodata:/data/db"]

          aerospike:
            image: aerospike/aerospike-server:8.2
            ports: ["127.0.0.1:3000:3000"]

          scylla:
            image: scylladb/scylla:2026.1
            command: --smp 1 --memory 1G --overprovisioned 1
            ports: ["127.0.0.1:9042:9042"]

          aerospike-tools:
            image: aerospike/aerospike-tools
            profiles: ["tools"]

        volumes:
          pgdata:
          mongodata:`}
      ${table(["Line", "What it says"], [
        ["<code>image: postgres:19</code>", "Which lunchbox, and which <b>version</b>. Always name a version, or one day it changes under your feet."],
        ["<code>127.0.0.1:5432:5432</code>", "The door number. <b>127.0.0.1</b> means “only this computer may knock”. Without it, others on your network could try the door too!"],
        ["<code>volumes</code>", "A drawer <b>outside</b> the box. Throw the box away and the data stays. Aerospike and ScyllaDB have none here, so their data goes with the box."],
        ["<code>practice-only</code>", "A toy password, in a file everyone can read. Never do this for real ({{ch:access}})."],
      ])}
      <h4>▶️ Start, look, stop</h4>
      ${sh`
        $ docker compose up -d postgres        # start just one (first time: downloads it)
        $ docker compose ps                    # who is awake?
        $ docker compose logs postgres         # what is it saying?
        $ docker compose stop                  # sleep well, data stays`}
      <p class="muted">Start only the one you want to play with: four at once is a lot for a small laptop.</p>
    </div>

    <div class="block"><h3 class="block-title">💬 Say hello to each one</h3>
      <p>Each database has its own <b>shell</b>: a place to type questions.</p>
      ${tabs([
        { label: "🐘 PostgreSQL", html: `${sh`
          $ docker compose up -d postgres
          $ docker compose exec postgres psql -U postgres`}${sql`
          CREATE TABLE orders (
            id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
            who text NOT NULL, snack text NOT NULL, qty int CHECK (qty > 0)
          );
          INSERT INTO orders (who, snack, qty) VALUES ('Bruno', 'honey jar', 3), ('Fern', 'berry pie', 1);
          SELECT snack, sum(qty) FROM orders GROUP BY snack;`}<p>Leave with <code>\\q</code>.</p>` },
        { label: "🍃 MongoDB", html: `${sh`
          $ docker compose up -d mongo
          $ docker compose exec mongo mongosh shop`}${mongo`
          db.orders.insertOne({ who: "Bruno", items: [{ snack: "honey jar", qty: 3 }], gift: true })
          db.orders.insertOne({ who: "Fern", items: [{ snack: "berry pie", qty: 1 }] })   // no gift? no problem
          db.orders.find({ "items.snack": "honey jar" })
          db.orders.aggregate([{ $unwind: "$items" },
                               { $group: { _id: "$items.snack", sold: { $sum: "$items.qty" } } }])`}<p>Nobody had to create the collection first. Leave with <code>exit</code>. (A lone server has no multi-document transactions; those need a replica set, {{ch:mongodb-inside}}.)</p>` },
        { label: "🚀 Aerospike", html: `${sh`
          $ docker compose up -d aerospike
          $ docker compose run --rm aerospike-tools aql -h aerospike`}${code({ lang: "sql", title: "aql" })`
          INSERT INTO test.animals (PK, name, coins) VALUES ('bruno', 'Bruno', 52)
          SELECT * FROM test.animals WHERE PK = 'bruno'
          SHOW SETS`}<p>The practice box comes with a namespace called <code>test</code>. <code>aql</code> is a peephole for people; real apps use a client library. Leave with <code>exit</code>.</p>` },
        { label: "🐙 ScyllaDB", html: `${sh`
          $ docker compose up -d scylla             # give it a minute to wake up
          $ docker compose exec scylla nodetool status   # wait for “UN” = up & normal
          $ docker compose exec scylla cqlsh`}${sql`
          CREATE KEYSPACE shop WITH replication = {'class': 'NetworkTopologyStrategy', 'replication_factor': 1};
          CREATE TABLE shop.readings (sensor text, day date, ts timestamp, temp float,
                                      PRIMARY KEY ((sensor, day), ts)) WITH CLUSTERING ORDER BY (ts DESC);
          INSERT INTO shop.readings (sensor, day, ts, temp) VALUES ('tent', '2026-11-02', '2026-11-02 09:00', 10.5);
          SELECT * FROM shop.readings WHERE sensor = 'tent' AND day = '2026-11-02';
          SELECT * FROM shop.readings WHERE temp > 10;   -- refused! Why? See the partition key chapter`}<p>One copy is fine for playing. In real life: three ({{ch:scylladb}}). Leave with <code>exit</code>.</p>` },
      ])}
    </div>

    <div class="block"><h3 class="block-title">📱 Let your own app ask</h3>
      ${flow([{ e: "📱", t: "Your code" }, { e: "🔌", t: "Driver", s: "speaks the language", c: "var(--n-pink)" }, { e: "🚪", t: "host : port", s: "127.0.0.1 : 5432", c: "var(--n-blue)" }, { e: "🗄️", t: "Database", c: "var(--n-green)" }], "A driver is a little library that knows how to talk to one kind of database.")}
      ${sh`
        $ python3 -m venv .venv                # a clean corner for Python libraries
        $ source .venv/bin/activate            # Windows: .venv\Scripts\activate
        $ pip install "psycopg[binary]" pymongo aerospike scylla-driver`}
      ${tabs([
        { label: "🐘 PostgreSQL", html: py`
          import psycopg

          with psycopg.connect("host=127.0.0.1 user=postgres password=practice-only") as con:
              con.execute("INSERT INTO orders (who, snack, qty) VALUES (%s, %s, %s)", ("Olaf", "nut mix", 4))
              for who, total in con.execute("SELECT who, sum(qty) FROM orders GROUP BY who"):
                  print(who, total)
          # leaving the “with” = COMMIT. An error inside = ROLLBACK.` },
        { label: "🍃 MongoDB", html: py`
          from pymongo import MongoClient

          db = MongoClient("mongodb://127.0.0.1:27017").shop      # create once, reuse everywhere: it's a pool
          db.orders.insert_one({"who": "Olaf", "items": [{"snack": "nut mix", "qty": 4}]})
          for order in db.orders.find({"items.snack": "nut mix"}):
              print(order["who"])` },
        { label: "🚀 Aerospike", html: py`
          import aerospike

          client = aerospike.client({"hosts": [("127.0.0.1", 3000)]}).connect()
          key = ("test", "animals", "olaf")                       # namespace, set, user key
          client.put(key, {"name": "Olaf", "coins": 12})
          _, meta, bins = client.get(key)
          print(bins["coins"], "generation", meta["gen"])
          client.close()` },
        { label: "🐙 ScyllaDB", html: py`
          from datetime import date, datetime
          from cassandra.cluster import Cluster                   # scylla-driver keeps this name

          session = Cluster(["127.0.0.1"]).connect("shop")
          add = session.prepare("INSERT INTO readings (sensor, day, ts, temp) VALUES (?, ?, ?, ?)")
          session.execute(add, ("tent", date(2026, 11, 2), datetime(2026, 11, 2, 10), 11.0))
          for r in session.execute("SELECT ts, temp FROM readings WHERE sensor = 'tent' AND day = '2026-11-02'"):
              print(r.ts, r.temp)` },
      ])}
      <div class="note"><h4>🤫 Where does the password go in a real app?</h4><p>Not in the code! Read it from an environment variable or a secrets manager: <code>os.environ["DATABASE_URL"]</code>. Code gets copied, shared and pushed to GitHub; secrets shouldn't come along.</p></div>
    </div>

    <div class="block"><h3 class="block-title">🚚 Pour in real data (CSV)</h3>
      <p>Most practice data on the internet is a <b>CSV file</b>: a plain text table with commas. One row at a time is like carrying sand with a spoon. Every database has a <b>wheelbarrow</b>.</p>
      ${tabs([
        { label: "🐘 \\copy", html: `${sh`
          $ docker compose cp birds.csv postgres:/tmp/birds.csv
          $ docker compose exec postgres psql -U postgres`}${code({ lang: "sql", title: "psql" })`
          CREATE TABLE birds_raw (name text, weight text, seen_on text);          -- everything as text first
          \copy birds_raw FROM '/tmp/birds.csv' WITH (FORMAT csv, HEADER)

          CREATE TABLE birds AS                                                    -- then clean it
          SELECT trim(name) AS name, nullif(weight, '')::numeric AS weight, seen_on::date AS seen_on
          FROM birds_raw;
          ANALYZE birds;`}<p>Two steps save tears: load as <b>text</b>, then convert. One bad cell can't ruin the whole load.</p>` },
        { label: "🍃 mongoimport", html: sh`
          $ docker compose cp birds.csv mongo:/tmp/birds.csv
          $ docker compose exec mongo mongoimport --db shop --collection birds --type csv --headerline --file /tmp/birds.csv` },
        { label: "🐙 COPY (cqlsh)", html: `${sh`
          $ docker compose cp readings.csv scylla:/tmp/readings.csv
          $ docker compose exec scylla cqlsh`}${sql`
          COPY shop.readings (sensor, day, ts, temp) FROM '/tmp/readings.csv' WITH HEADER = TRUE;`}<p>Fine for small files. For billions of rows there are bigger tools (ScyllaDB Migrator with Spark).</p>` },
        { label: "🎲 Make it up", html: `<p>No file? Postgres invents a million orders in seconds:</p>${sql`
          INSERT INTO orders (who, snack, qty)
          SELECT 'animal ' || (random() * 50000)::int,
                 (ARRAY['honey jar', 'berry pie', 'nut mix', 'pine tea'])[1 + floor(random() * 4)::int],
                 1 + floor(random() * 5)::int
          FROM generate_series(1, 1000000);
          ANALYZE orders;`}` },
      ])}
    </div>

    <div class="block"><h3 class="block-title">🔬 Five experiments that teach more than a book</h3>
      ${steps([
        "<b>See an index work.</b> With the million orders: <code>EXPLAIN ANALYZE SELECT * FROM orders WHERE who = 'animal 77';</code> Note the time. <code>CREATE INDEX ON orders (who);</code> Ask again. ({{ch:indexes}})",
        "<b>Pull the plug.</b> Insert a row, then <code>docker compose kill postgres</code>, then start it again. Is the row there? Read the logs: that's the diary being replayed. ({{ch:wal}})",
        "<b>Two windows, one row.</b> Open two <code>psql</code> windows. <code>BEGIN; UPDATE …</code> in both, on the same row. Who waits? ({{ch:locks-mvcc}})",
        "<b>Break a rule.</b> Insert <code>qty = -3</code>. Read the message: constraints are the kindest teachers. ({{ch:tables}})",
        "<b>Ask the wrong question.</b> Ask ScyllaDB without its partition key, then build a second table that answers it. ({{ch:scylladb}})",
      ])}
    </div>

    <div class="block"><h3 class="block-title">🚑 “It doesn't work!”</h3>
      ${table(["It says…", "It means…", "Do this"], [
        ["<code>port is already allocated</code>", "Something already sits behind that door, often another Postgres", "Change the <b>first</b> number: <code>127.0.0.1:5433:5432</code>, and connect to 5433"],
        ["<code>connection refused</code>", "Nobody is home (yet)", "Wait a minute, look at <code>docker compose ps</code> and <code>logs</code>"],
        ["<code>password authentication failed</code>", "The password is only set the <b>first</b> time, when the drawer is empty", "Use the old one, or empty the drawer: <code>docker compose down -v</code>"],
        ["<code>relation … does not exist</code>", "No such table in <b>this</b> database", "Check with <code>\\dt</code>: did you create it somewhere else?"],
        ["ScyllaDB or MongoDB stops at once", "Too little memory, or a very old processor", "Give Docker more memory; read the last lines of the log"],
      ])}
    </div>

    <div class="block"><h3 class="block-title">🧹 Tidy up</h3>
      <div class="grid g2">
        <div class="card do"><h4>🧺 Throw away the boxes</h4>${sh`
          $ docker compose down`}<p>The boxes go, the drawers (<b>volumes</b>) stay. Postgres and MongoDB remember everything next time.</p></div>
        <div class="card dont"><h4>🔥 Throw away the data too</h4>${sh`
          $ docker compose down -v`}<p>That little <code>-v</code> empties the drawers. <b>No undo.</b> Lovely for practice, terrible for anything you care about.</p></div>
      </div>
    </div>

    <div class="block"><h3 class="block-title">☁️ Too busy to install?</h3>
      ${flips([
        { e: "🎮", t: "This book's playground", s: "right now", c: "var(--n-yellow)", back: "<p>A small SQL engine in your browser: {{ch:sql}}. Nothing to install, nothing to break.</p>" },
        { e: "🌐", t: "Online SQL sandboxes", s: "a browser tab", c: "var(--n-blue)", back: "<p>Sites such as <b>DB Fiddle</b> run a real Postgres or MySQL for a moment. Great for showing a friend a question. Never paste private data!</p>" },
        { e: "☁️", t: "Free cloud tiers", s: "a real server, small", c: "var(--n-green)", back: "<p>MongoDB Atlas, Neon, Supabase and others offer small free databases. Offers change, so check the limits, and set a <b>spending alert</b> before you add a card.</p>" },
      ])}
    </div>
    <div class="block">${dodont(["Pin the version of every image", "Open the door only to 127.0.0.1", "Practise restoring a backup here, where nothing can burn", "Use the same version at home as in production"], ["Use “practice-only” anywhere on the internet", "Load real customer data onto your laptop", "Type <code>down -v</code> without reading it twice", "Judge speed on a laptop: one small box is not a cluster"])}</div>
    ${quiz([
      { q: "<code>docker compose down</code> (without <code>-v</code>). What about your Postgres orders?", opts: ["Still there: they live in the volume", "Gone"], ok: 0, why: "The volume is the drawer outside the box." },
      { q: "Why <code>127.0.0.1:5432:5432</code> and not just <code>5432:5432</code>?", opts: ["It's faster", "Only your own computer can connect"], ok: 1, why: "The short form opens the door to the whole network." },
      { q: "You have a CSV with a million rows. Best way in?", opts: ["A million INSERTs", "COPY"], ok: 1, why: "The wheelbarrow: one command, one transaction, many times faster." },
      { q: "Where does a real app keep its database password?", opts: ["In the code", "In an environment variable or secrets manager"], ok: 1, why: "Code travels. Secrets shouldn't." },
    ])}
    ${recap(["A container is a lunchbox with a database inside: start, play, throw away.", "Shell for people, driver for programs, both talk to host : port.", "Bulk loading: COPY, mongoimport. Load as text, then clean.", "Volumes keep data; <code>down -v</code> deletes it.", "Break things on purpose here, so they don't surprise you later."])}`,
  });
})();
