/* Part 5 · MongoDB — mongodb, mongodb-inside */
(function () {
  const { stage, eli5, flips, table, quiz, recap, term, comic, flow, sketch, steps, seq, tabs, lab, dodont, stepper, cells, bars } = DB;

  DB.add({
    id: "mongodb", part: "nosql", level: 3, minutes: 19,
    title: "🍃 MongoDB: folders, not forms",
    tag: "Store each thing as one self-contained document that looks just like the object in your code.",
    html: () => `
    <div class="split">
      <div>
        <p>In a relational database an order is spread over several tables. In <b>MongoDB</b> it's one <b>document</b>: a folder with everything inside, even lists and folders in folders.</p>
        <p>Documents live in <b>collections</b> (like tables), and two documents in the same collection may have <b>different fields</b>. A pie has <code>slices</code>, honey has <code>bees</code>. Nobody has to fill in forms with empty boxes.</p>
        <p>Started in 2007, its name comes from “hu<b>mongo</b>us”.</p>
      </div>
      ${stage("mongodb", "The folder cabinet", "open a folder")}
    </div>
    ${table(["Relational word", "MongoDB word"], [["table", "collection"], ["row", "document (stored as <b>BSON</b>: binary JSON with dates, decimals, ids; 16 MB at most)"], ["column", "field"], ["primary key", "<code>_id</code> (automatic <b>ObjectId</b>: time + random + counter)"], ["JOIN", "<b>embed</b> it, or <code>$lookup</code>"], ["GROUP BY", "aggregation pipeline"]])}
    <div class="block"><h3 class="block-title">🎮 Ask with examples</h3>
      <p>A query is itself a small document: “find me things that look <b>like this</b>”.</p>
      ${lab("find", "Try find()", "Five snacks, real filters")}
    </div>
    <div class="block"><h3 class="block-title">✍️ Everyday commands</h3>
      ${tabs([
        { label: "➕ Create", html: mongo`
          db.snacks.insertOne({ name: "fig roll", price: 4, tags: ["fruity"], stock: { shop: 12 } })` },
        { label: "👀 Read", html: mongo`
          db.snacks.find(
            { price: { $lt: 5 }, tags: "kids" },      // which documents
            { name: 1, price: 1, _id: 0 }             // which fields
          ).sort({ price: -1 }).limit(10)` },
        { label: "✏️ Update", html: mongo`
          // change only what's needed. Atomic for the whole document!
          db.snacks.updateOne(
            { name: "honey jar", "stock.shop": { $gte: 1 } },
            { $inc: { "stock.shop": -1 }, $push: { buyers: "Bruno" }, $set: { lastSold: new Date() } }
          )` },
        { label: "🗑️ Delete", html: mongo`db.snacks.deleteMany({ "stock.shop": 0, discontinued: true })` },
        { label: "🔎 Index", html: mongo`
          db.snacks.createIndex({ kind: 1, price: -1 })       // compound
          db.snacks.createIndex({ tags: 1 })                  // "multikey": one entry per array item
          db.sessions.createIndex({ seen: 1 }, { expireAfterSeconds: 3600 })   // TTL: cleans up after itself
          db.snacks.find({ kind: "sweet" }).explain("executionStats")          // IXSCAN good, COLLSCAN hmm` },
      ])}
    </div>
    <div class="block"><h3 class="block-title">🏭 The aggregation pipeline</h3>
      <p>Documents ride a conveyor belt through <b>stages</b>. Each stage changes the stream a little.</p>
      ${flow([{ e: "📦📦📦", t: "orders" }, { e: "🚦", t: "$match", s: "only November", c: "var(--n-pink)" }, { e: "✂️", t: "$unwind", s: "one per item", c: "var(--n-orange)" }, { e: "🧺", t: "$group", s: "sum by snack", c: "var(--n-blue)" }, { e: "🔃", t: "$sort", s: "biggest first", c: "var(--n-purple)" }, { e: "🏆", t: "$limit 3", c: "var(--n-green)" }])}
      ${mongo`
      db.orders.aggregate([
        { $match: { day: { $gte: ISODate("2026-11-01") } } },        // early $match can use an index
        { $unwind: "$items" },
        { $group: { _id: "$items.snack", sold: { $sum: "$items.qty" },
                    money: { $sum: { $multiply: ["$items.qty", "$items.price"] } } } },
        { $sort: { money: -1 } }, { $limit: 3 }
      ])`}
    </div>
    <div class="block"><h3 class="block-title">🧠 The big design question: embed or reference?</h3>
      <div class="grid g2">
        <div class="card c-top" style="border-top-color:var(--green)"><h4>📎 Embed (put it inside)</h4>${json`
          { "_id": 1, "name": "Bruno",
            "addresses": [ { "town": "Oakville" },
                           { "town": "Bear Cave 2" } ] }`}<ul><li>read together, always</li><li>belongs to one parent</li><li><b>few</b> of them</li></ul></div>
        <div class="card c-top" style="border-top-color:var(--blue)"><h4>🔗 Reference (point at it)</h4>${json`
          { "_id": 901, "animal_id": 1, "total": 34 }
          { "_id": 902, "animal_id": 1, "total": 12 }`}<ul><li>can grow <b>without limit</b> (orders, log lines)</li><li>shared by many</li><li>used on its own</li></ul></div>
      </div>
      <div class="note green"><h4>📏 Golden rule</h4><p><b>Data that is used together is stored together.</b> And never let an array grow forever: the document gets heavy, and 16 MB is a hard wall.</p></div>
      ${table(["Pattern", "Idea", "Example"], [
        ["🧩 Extended reference", "reference + copy of the few fields you always show", "order keeps <code>animal_id</code> and <code>animal_name</code>"],
        ["🪣 Bucket", "group many tiny things into one document", "one document per sensor per hour"],
        ["🥇 Subset", "embed the newest 10, keep the rest elsewhere", "latest reviews on the snack page"],
        ["🧮 Computed", "store the sum, update it on write", "<code>rating: { avg: 4.6, n: 812 }</code>"],
        ["🏷️ Schema version", "<code>schemaVersion: 2</code> in each document", "upgrade old shapes gently, as they are read"],
        ["🐘 Outlier", "treat the few giants differently", "the star with 10 million fans"],
      ])}
    </div>
    <div class="block"><h3 class="block-title">🛂 “Schemaless”? You can have rules</h3>
      ${mongo`
      db.createCollection("snacks", { validator: { $jsonSchema: {
        bsonType: "object", required: ["name", "price"],
        properties: { name: { bsonType: "string" }, price: { bsonType: ["int", "decimal"], minimum: 0 } }
      } } })`}
    </div>
    ${dodont(["Catalogues, profiles, content, game state: things with changing shapes", "One screen = one document", "Change streams to react to updates live"], ["Data that is really a web of relations", "Unlimited arrays inside a document", "Lots of <code>$lookup</code>: you've drawn a relational schema!", "Money as a floating-point number: use <code>Decimal128</code>"])}
    ${quiz([
      { q: "A blog post has up to a million comments. Comments should be…", opts: ["embedded in the post", "their own collection with a post_id"], ok: 1, why: "Unbounded → reference. (Embed the latest few: the Subset pattern.)" },
      { q: "Changing three fields of <b>one</b> document is…", opts: ["always atomic", "only atomic inside a transaction"], ok: 0, why: "Single-document writes are all-or-nothing, which is why good modelling needs few transactions." },
      { q: "Where should <code>$match</code> go?", opts: ["As early as possible", "At the very end"], ok: 0, why: "Fewer documents on the belt, and it can use an index." },
    ])}
    ${recap(["Documents hold everything about one thing, nested if you like.", "Queries look like the data; pipelines transform it stage by stage.", "Embed what's read together, reference what grows or is shared.", "Validation rules are available. Use them."])}`,
  });

  DB.add({
    id: "mongodb-inside", part: "nosql", level: 4, minutes: 20,
    title: "🍃 MongoDB inside out",
    tag: "WiredTiger, the oplog, elections, chunks and the dials for “how sure do you want to be?”",
    html: () => `
    <div class="split">
      <div>
        <p>A production MongoDB is a small town: <b>replica sets</b> (three copies of everything), optionally many of them as <b>shards</b>, with <b>mongos</b> routers as traffic police and <b>config servers</b> holding the map.</p>
        <p>In each house works the same engine: <b>WiredTiger</b>.</p>
      </div>
      ${stage("mongodb-inside", "A sharded cluster", "query, crash, split")}
    </div>
    <div class="block"><h3 class="block-title">⚙️ WiredTiger, the engine room</h3>
      ${flow([{ e: "✍️", t: "Write arrives" }, { e: "🧠", t: "Cache", s: "B-tree page in RAM, new version chained on", c: "var(--n-green)" }, { e: "📓", t: "Journal", s: "flushed every 100 ms, or at once with j: true", c: "var(--n-orange)" }, { e: "🏁", t: "Checkpoint", s: "every 60 s: a consistent snapshot on disk", c: "var(--n-blue)" }])}
      ${flips([
        { e: "📸", t: "Document-level MVCC", c: "var(--n-blue)", back: "<p>Readers see a snapshot. Two writers of the <b>same</b> document clash, and one is retried automatically: optimistic locking.</p>" },
        { e: "🗜️", t: "Compression", c: "var(--n-green)", back: "<p>Blocks are squeezed with <b>snappy</b> (or zstd), index keys with prefix compression. Often 2-4× smaller.</p>" },
        { e: "🧠", t: "Cache", c: "var(--n-yellow)", back: "<p>About <b>half of RAM</b> by default: 50% of (RAM − 1 GB). Your <b>working set</b> (hot documents + indexes) should fit.</p>" },
        { e: "🧾", t: "Copy-on-write", c: "var(--n-purple)", back: "<p>Checkpoints write pages to <b>new</b> places, then switch. The old checkpoint stays valid until the new one is complete.</p>" },
      ], "g4")}
    </div>
    <div class="block"><h3 class="block-title">👯 Replica set: the oplog and the election</h3>
      <p>The <b>primary</b> writes each change into the <b>oplog</b>, a circular diary (“set stock to 7 on _id 4”). <b>Secondaries</b> follow it. Entries are <b>idempotent</b>: replaying one twice does no harm.</p>
      ${seq({
        title: "The primary disappears",
        actors: [{ e: "👑", n: "Primary", c: "var(--n-orange)" }, { e: "🍃", n: "Secondary 1", c: "var(--n-green)" }, { e: "🍃", n: "Secondary 2", c: "var(--n-teal)" }],
        steps: [
          { f: 0, t: 1, l: "💓 oplog", n: "Everyone sends heartbeats every 2 seconds. All good." },
          { at: 0, l: "💥", n: "The primary's machine dies.", c: "var(--red)" },
          { at: 1, l: "10 s of silence…", n: "After <code>electionTimeoutMillis</code> (10 s) a secondary gets worried and calls an election." },
          { f: 1, t: 2, l: "vote for me?", n: "“I'm in term 5 and my oplog is as new as yours.”" },
          { f: 2, t: 1, l: "yes ✔", n: "2 of 3 = majority. Secondary 1 becomes primary. Writes pause for roughly 10-12 seconds; drivers with <b>retryable writes</b> hide the hiccup.", c: "var(--green)" },
          { f: 1, t: 0, l: "roll back, follow me", n: "The old primary returns. Writes that never reached a majority are <b>rolled back</b> and saved in a file. That's why you want <code>w: \"majority\"</code>." },
        ],
      })}
    </div>
    <div class="block"><h3 class="block-title">🎚️ Three dials: how sure do you want to be?</h3>
      ${table(["Dial", "Choices", "Meaning"], [
        ["✍️ <b>Write concern</b>", "<code>w: 1</code> · <code>w: \"majority\"</code> (default) · <code>j: true</code>", "How many members must have it before “OK”"],
        ["👀 <b>Read concern</b>", "<code>local</code> (default) · <code>majority</code> · <code>linearizable</code> · <code>snapshot</code>", "May I see data that could still be rolled back?"],
        ["🧭 <b>Read preference</b>", "<code>primary</code> (default) · <code>secondaryPreferred</code> · <code>nearest</code>", "Who answers? Secondaries can be a little behind"],
      ])}
      ${mongo`
      // money: be sure
      db.accounts.updateOne({ _id: 7 }, { $inc: { coins: -9 } }, { writeConcern: { w: "majority", j: true } })
      // page views: be quick
      db.views.updateOne({ page: "/honey" }, { $inc: { n: 1 } }, { writeConcern: { w: 1 } })`}
    </div>
    <div class="block"><h3 class="block-title">🧩 Sharding: chunks, ranges and zones</h3>
      ${sketch(860, 330, `
        <rect x="20" y="30" width="130" height="50" rx="12" class="ink f-yellow"/><text x="85" y="61" text-anchor="middle" class="on-n">📱 app + driver</text>
        <rect x="230" y="30" width="160" height="50" rx="12" class="ink f-purple"/><text x="310" y="61" text-anchor="middle" class="on-n">🚦 mongos router</text>
        <rect x="560" y="18" width="270" height="72" rx="12" class="ink f-blue"/><text x="695" y="48" text-anchor="middle" class="on-n">🗺️ config servers</text><text x="695" y="72" text-anchor="middle" class="small on-n">“A-G lives on shard 1…”</text>
        <path d="M152 55 h70" class="ink s-accent" marker-end="url(#arrA)"/><path d="M394 55 h158" class="dash" marker-end="url(#arr)"/><text x="470" y="45" text-anchor="middle" class="small">map (cached)</text>
        ${[["orange", 40, 1, "A … G"], ["green", 315, 2, "H … P"], ["pink", 590, 3, "Q … Z"]].map(([c, x, n, r]) => `<rect x="${x}" y="170" width="235" height="140" rx="16" class="ink f-${c}"/><text x="${x + 117}" y="197" text-anchor="middle" class="on-n">shard ${n}: keys ${r}</text>${["👑", "🍃", "🍃"].map((e, i) => `<rect x="${x + 16 + i * 70}" y="212" width="62" height="44" rx="10" class="ink f-card"/><text x="${x + 47 + i * 70}" y="241" text-anchor="middle">${e}</text>`).join("")}<text x="${x + 117}" y="290" text-anchor="middle" class="small on-n">a replica set of 3, holding chunks</text><path d="M310 82 L ${x + 117} 164" class="${n === 2 ? "ink s-accent" : "dash"}" marker-end="url(#${n === 2 ? "arrA" : "arr"})"/>`).join("")}`, "Query has the shard key → one shard (targeted). It doesn't → all shards (scatter-gather).")}
      ${term([
        ["Shard key", "The field(s) that decide where a document lives: ranged or <b>hashed</b>.", "var(--n-orange)"],
        ["Chunk / range", "A stretch of shard-key values, about 128 MB by default.", "var(--n-green)"],
        ["Balancer", "Moves ranges in the background until shards are evenly full.", "var(--n-blue)"],
        ["Jumbo chunk", "Can't be split because all its documents share one key value. Choose keys with many values!", "var(--n-red)"],
        ["Zones", "“EU customers stay on EU shards.”", "var(--n-purple)"],
        ["Resharding", "Change the shard key of a live collection (<code>reshardCollection</code>, since 5.0). Heavy, but possible.", "var(--n-yellow)"],
      ])}
      ${mongo`
      sh.shardCollection("shop.orders", { customer_id: "hashed" })          // even spread
      sh.shardCollection("shop.events", { tenant: 1, ts: 1 })               // compound: co-located AND splittable`}
    </div>
    <div class="block"><h3 class="block-title">⚛️ Transactions & change streams</h3>
      <div class="grid g2">
        <div>${mongo`
          const s = client.startSession();
          await s.withTransaction(async () => {          // retries for you
            await purse.updateOne({ who: "Bruno" }, { $inc: { coins: -9 } }, { session: s });
            await purse.updateOne({ who: "Hazel" }, { $inc: { coins:  9 } }, { session: s });
          });`}<p>Since 4.0 (replica sets) and 4.2 (sharded). Time limit 60 s by default. Use them when needed, but if <b>every</b> write needs one, rethink the model.</p></div>
        <div>${mongo`
          // react to changes, resume after a crash
          const stream = db.collection("orders").watch(
            [{ $match: { operationType: "insert" } }]);
          for await (const c of stream) bake(c.fullDocument);`}<p><b>Change streams</b> read the oplog for you, safely, and can continue from a resume token.</p></div>
      </div>
    </div>
    ${quiz([
      { q: "<code>w: 1</code>, then the primary dies before copying the write. What happens to it?", opts: ["It's rolled back", "It's safe"], ok: 0, why: "Only the old primary had it. Majority would have saved it." },
      { q: "Shard key = <code>created_at</code> (ranged). Problem?", opts: ["All new documents hit the last chunk", "None"], ok: 0, why: "Monotonic key = hot shard. Hash it or put another field first." },
      { q: "The oplog holds 6 hours and a secondary is offline for 8. Then?", opts: ["It catches up", "It needs a full resync"], ok: 1, why: "The diary has already been overwritten. Size the oplog for your longest outage." },
    ])}
    ${recap(["WiredTiger: B-trees in cache, journal every 100 ms, checkpoint every minute.", "Replica set = primary + secondaries following the oplog; majority elections.", "Write concern, read concern and read preference trade speed for certainty.", "Sharding splits ranges of the shard key; choose many-valued, non-clock keys."])}`,
  });
})();
