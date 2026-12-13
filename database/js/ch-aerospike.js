/* Part 5 · Aerospike — aerospike, aerospike-inside */
(function () {
  const { stage, eli5, flips, table, quiz, recap, term, comic, flow, sketch, steps, seq, tabs, lab, dodont, stepper, cells, bars } = DB;

  DB.add({
    id: "aerospike", part: "nosql", level: 3, minutes: 16,
    title: "🚀 Aerospike: the rocket",
    tag: "Billions of keys, answers in under a millisecond, and most of the data isn't even in RAM.",
    html: () => `
    <div class="split">
      <div>
        <p>When you open a web page, an <b>advert auction</b> happens in under 100 milliseconds. Dozens of computers must look up “what do we know about this visitor?” among <b>billions</b> of profiles. That's the job Aerospike was born for (2009, for ad-tech). Today it also guards payments against <b>fraud</b>, powers recommendations and game profiles.</p>
        <p>Its big trick, <span class="hl">hybrid memory</span>: the <b>index in RAM</b>, the <b>data on SSD</b>. Finding = RAM speed. Storing = SSD prices.</p>
      </div>
      ${stage("aerospike", "Card index + warehouse", "launch a read")}
    </div>
    ${eli5("<p>A giant warehouse with a billion parcels. At the desk sits a librarian with a <b>tiny card for every parcel</b>, all in reach (RAM). Each card says: “aisle 7, shelf 3, box 12”. A robot goes straight there, <b>one trip</b>, never searching. Cards are small, so the desk can hold a billion of them. The parcels are big, so they stay in the warehouse (SSD).</p>", "📇")}
    <div class="block"><h3 class="block-title">🧱 How data is arranged</h3>
      ${sketch(860, 250, `
        <rect x="14" y="14" width="832" height="222" rx="20" class="dash"/><text x="34" y="44" class="big">namespace “shop”</text><text x="300" y="42" class="small">like a database, with its own storage, RAM and copies</text>
        <rect x="34" y="60" width="790" height="160" rx="16" class="ink f-card"/><text x="52" y="88">set “animals”</text><text x="180" y="87" class="small">(like a table, but no fixed columns)</text>
        ${[[104, "bruno", [["name", "Bruno"], ["coins", "52"], ["cart", "[honey, pie]"]], "orange"], [162, "fern", [["name", "Fern"], ["badges", "{gold: 2}"]], "blue"]].map(([y, k, b, c]) => `<rect x="52" y="${y}" width="120" height="44" rx="10" class="ink f-${c}"/><text x="112" y="${y + 28}" text-anchor="middle" class="on-n">🔑 ${k}</text>${b.map(([n, v], i) => `<rect x="${190 + i * 170}" y="${y}" width="158" height="44" rx="8" class="ink f-yellow"/><text x="${200 + i * 170}" y="${y + 18}" class="small on-n">${n}</text><text x="${200 + i * 170}" y="${y + 37}" class="code on-n">${v}</text>`).join("")}`).join("")}
        <text x="712" y="130" class="small">gen 7 · TTL 30 d</text><text x="712" y="188" class="small">gen 2 · TTL ∞</text>`, "A <b>record</b> has a key, some <b>bins</b> (named values), a <b>generation</b> (how many times it was changed) and a <b>TTL</b> (when it disappears).")}
      ${table(["SQL word", "Aerospike word", "Note"], [["database", "<b>namespace</b>", "chooses storage, replication factor, consistency mode; set in the config file"], ["table", "<b>set</b>", "just a label, created when first used"], ["row", "<b>record</b>", "up to 1 MiB by default, at most 8 MiB"], ["column", "<b>bin</b>", "each record can have different bins; name of 15 characters at most"], ["primary key", "<b>user key → digest</b>", "a 20-byte fingerprint of set + key; the key itself isn't stored unless you ask"]])}
    </div>
    <div class="block"><h3 class="block-title">👩‍💻 Using it</h3>
      ${tabs([
        { label: "📥 Put & get", html: py`
          import aerospike
          client = aerospike.client({"hosts": [("127.0.0.1", 3000)]}).connect()

          key = ("shop", "animals", "bruno")                   # namespace, set, user key
          client.put(key, {"name": "Bruno", "coins": 52}, meta={"ttl": 30 * 86400})
          (k, meta, bins) = client.get(key)
          print(bins["coins"], meta["gen"])                    # 52 1` },
        { label: "🎁 Many steps, one trip", html: `<p><b>operate()</b> runs several changes on one record <b>atomically</b>, in a single round trip:</p>${py`
          from aerospike_helpers.operations import operations as op, list_operations as lop
          client.operate(key, [
              op.increment("coins", -9),
              lop.list_append("cart", "honey jar"),
              op.read("coins"),
          ])`}` },
        { label: "🔢 Safe update (generation)", html: `<p>Optimistic locking is built in: “write only if it's still version 7”.</p>${py`
          (_, meta, bins) = client.get(key)
          client.put(key, {"coins": bins["coins"] - 9}, meta={"gen": meta["gen"]},
                     policy={"gen": aerospike.POLICY_GEN_EQ})   # someone was faster? → error, retry`}` },
        { label: "🔎 Secondary index", html: `<p>Look up by something other than the key. Each node searches its own part, so it's a scatter-gather: good for moderate use.</p>${code({ lang: "sql", title: "aql" })`
          CREATE INDEX idx_town ON shop.animals (town) STRING
          SELECT name FROM shop.animals WHERE town = 'Oakville'`}` },
      ])}
      ${flips([
        { e: "📋", t: "Lists & maps inside bins", c: "var(--n-orange)", back: "<p><b>Collection data types</b>: push, trim, get top-10 by value, all on the server. A leaderboard in one record!</p>" },
        { e: "🧮", t: "Expressions", c: "var(--n-blue)", back: "<p>Send a tiny formula: “only if coins ≥ 9”. Evaluated next to the data.</p>" },
        { e: "📦", t: "Batch", c: "var(--n-green)", back: "<p>Fetch 500 keys at once; the client asks every node <b>in parallel</b>.</p>" },
        { e: "⏳", t: "TTL", c: "var(--n-purple)", back: "<p>Records expire by themselves. Ideal for sessions and visitor profiles.</p>" },
      ], "g4")}
    </div>
    <div class="block"><h3 class="block-title">🧮 How much RAM do I need?</h3>${lab("ram", "Hybrid memory calculator", "64 bytes of index per record, per copy")}</div>
    <div class="block"><h3 class="block-title">⚖️ When to strap on the rocket</h3>
      ${dodont(["Huge key look-ups with a strict time budget: ads, fraud checks, profiles, sessions, feature stores", "A cache that has grown too expensive in RAM", "Steady, predictable latency at high load"], ["Ad-hoc questions, joins and reports", "Small data: Redis or Postgres is simpler", "Millions of records of 20 bytes: the index outweighs the data", "Fishing for records by many different fields"])}
    </div>
    ${quiz([
      { q: "Where's the primary index by default?", opts: ["RAM", "SSD"], ok: 0, why: "64 bytes per record in RAM; the data goes to SSD. (Enterprise can also put the index on flash.)" },
      { q: "Two apps read “coins” and both want to write. What prevents a lost update?", opts: ["The generation check", "Nothing"], ok: 0, why: "Or better: <code>operate()</code> with increment." },
    ])}
    ${recap(["Namespace → set → record → bins.", "Index in RAM + data on SSD = one look-up + one disk read.", "operate(), generation checks, TTLs, lists and maps do a lot on the server.", "Superb by key; not for exploring."])}`,
  });

  DB.add({
    id: "aerospike-inside", part: "nosql", level: 4, minutes: 19,
    title: "🚀 Aerospike inside out",
    tag: "Digests, 4,096 partitions, sprigs, big write blocks, the defragmenter and strong consistency.",
    html: () => `
    <div class="split">
      <div>
        <p>Follow one key from your fingertip to the silicon. There's <b>no router, no master server and no guessing</b>: simple maths tells the client exactly which machine to call.</p>
        <div class="formula">(set, key) → hash (RIPEMD-160) → 20-byte digest → 12 bits → <b>partition 0…4095</b> → node</div>
      </div>
      ${stage("aerospike-inside", "The partition wheel", "find, add, lose a node")}
    </div>
    <div class="block"><h3 class="block-title">🛤️ One read, step by step</h3>
      ${stepper({
        title: "client.get(\"bruno\")", steps: [
          { note: "<h4>① Fingerprint</h4><p>The <b>client library</b> hashes (set, key) into a <b>digest</b> of 20 bytes. Always the same size, always evenly spread: no hot corners caused by similar names.</p>", html: cells([{ cells: [{ v: "“animals” + “bruno”", c: "var(--n-yellow)", w: 2 }, { v: "#️⃣" }, { v: "a7 3f 09 c2 … 5e", s: "20 bytes", c: "var(--n-orange)", w: 3 }] }]) },
          { note: "<h4>② Partition</h4><p>12 bits of it give a number from 0 to 4095. There are <b>always</b> exactly 4,096 partitions per namespace, with 3 nodes or with 100.</p>", html: `<div class="formula">12 bits → partition <b>1,823</b></div>` },
          { note: "<h4>③ Node</h4><p>The client keeps the <b>partition map</b> in memory (refreshed every second or so): partition 1,823 → node B is master, node C has the copy. It calls B directly: <b>one hop</b>.</p>", html: flow([{ e: "📱", t: "Smart client", s: "map: 1823 → B" }, { e: "🚀", t: "Node B", s: "master", c: "var(--n-red)", a: "1 hop" }]) },
          { note: "<h4>④ Sprig</h4><p>Inside B, partition 1,823's index is split into many small <b>red-black trees</b> called <b>sprigs</b>. Small trees = short walks and few lock fights. All in RAM: about a microsecond.</p>", html: cells([{ label: "64-byte card", cells: [{ v: "digest", s: "20 B", c: "var(--n-orange)", w: 2 }, { v: "tree links", c: "var(--n-purple)" }, { v: "gen", c: "var(--n-green)" }, { v: "expiry", c: "var(--n-pink)" }, { v: "SSD address", s: "device, block, size", c: "var(--n-blue)", w: 2 }] }]) },
          { note: "<h4>⑤ SSD</h4><p>The card holds the exact address, so there's <b>one</b> direct read, skipping the file system entirely. Aerospike uses the raw device (or a file) itself. ~100 µs, done.</p>", html: bars([{ label: "Network", v: 60, text: "~200 µs", c: "var(--blue)" }, { label: "Index", v: 3, text: "", c: "var(--green)" }, { label: "SSD", v: 35, text: "~100 µs", c: "var(--orange)" }]) },
        ],
      })}
    </div>
    <div class="block"><h3 class="block-title">✍️ Writing: fill a box, ship the box</h3>
      ${comic([
        { e: "📨➡️👑", say: "coins = 43", t: "The write goes to the partition's <b>master</b>, which updates the index and puts the record into a <b>write buffer</b> in RAM." },
        { e: "👑➡️👥", say: "You too!", t: "It's copied to the <b>replica's</b> buffer before the client hears “OK”. Two machines have it." },
        { e: "📦➡️💽", say: "Full! Ship it.", t: "The buffer is flushed to SSD as <b>one large block</b>. SSDs adore big sequential writes." },
        { e: "🕳️📦", say: "Old one's dead", t: "The old version isn't overwritten. Its place in an older block simply becomes a <b>hole</b>." },
        { e: "🧹📦📦➡️📦", say: "Defrag!", t: "When a block is less than <b>50%</b> full, the <b>defragmenter</b> moves the living records to a new block and frees the old one." },
      ])}
      <div class="note orange"><h4>🎛️ <code>defrag-lwm-pct</code></h4><p>The 50% line means each byte is written about <b>twice</b>. Raise it to 90% and you squeeze in more data, but write about <b>10×</b> as much and wear out the SSD. Keep plenty of free space instead!</p></div>
    </div>
    <div class="block"><h3 class="block-title">🤝 A cluster without a boss</h3>
      ${steps(["<b>Heartbeats</b> several times a second (mesh or multicast). Silence for about 1.5 s → the node is considered gone.", "The rest agree on a new member list (a Paxos-style vote) and compute a new <b>partition map</b>. Everyone gets the same result, because it's pure maths over node ids.", "Replicas of the lost partitions become masters <b>immediately</b>.", "In the background, <b>migrations</b> copy partitions until each has its full number of copies again. New node? Same dance, the other way round."])}
      ${bars([{ label: "Node A", v: 33, text: "1,365 master partitions", c: "var(--orange)" }, { label: "Node B", v: 33, text: "1,366", c: "var(--blue)" }, { label: "Node C", v: 33, text: "1,365", c: "var(--green)" }], "4,096 partitions ÷ 3 nodes. Add a 4th and each gives a slice away: 1,024 each.")}
      <p><b>Rack awareness</b> puts copies in different racks or cloud zones; clients can read from the nearest. <b>XDR</b> ships changes to clusters in other data centres, asynchronously.</p>
    </div>
    <div class="block"><h3 class="block-title">🔀 Two modes: AP or SC</h3>
      ${table(["", "🏃 AP (default)", "🔒 Strong Consistency (Enterprise)"], [
        ["Promise", "Always answer", "Never lose a confirmed write, never show old data as new"],
        ["Network split", "Both sides keep going; later the newer/most-changed record wins, and some writes may be lost", "Only the side with enough known members (the <b>roster</b>) serves each partition"],
        ["Reads", "From master, or any copy", "<b>Session</b> (sequential per client) or <b>linearizable</b>"],
        ["Transactions", "One record at a time", "<b>Multi-record ACID transactions</b> since version 8.0"],
        ["Use it for", "Profiles, ads, counters", "Money, stock, payments"],
      ])}
    </div>
    ${quiz([
      { q: "You grow from 4 to 8 nodes. How many partitions per namespace now?", opts: ["8,192", "4,096"], ok: 1, why: "The number is fixed; only who owns them changes." },
      { q: "Who decides which server to ask?", opts: ["A router in the middle", "The client library itself"], ok: 1, why: "It knows the partition map, so there's no extra hop." },
      { q: "Why write in big blocks?", opts: ["SSDs are fast and long-lived with large sequential writes", "To confuse the raccoons"], ok: 0, why: "Small random writes wear out flash and cause hiccups." },
    ])}
    ${recap(["Key → digest → one of 4,096 partitions → node, computed by the client.", "Index: 64-byte cards in small red-black trees (sprigs) in RAM.", "Writes fill big blocks; the defragmenter recycles half-empty ones.", "AP by default; strong consistency and transactions per namespace."])}`,
  });
})();
