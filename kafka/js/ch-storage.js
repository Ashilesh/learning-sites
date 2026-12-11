/* Part 4 · Data & storage — schemas, retention-compaction, why-fast */
(function () {
  const { stage, eli5, flips, tabs, table, quiz, recap, term, steps, stepper } = KF;
  const L = KF.log;

  /* ================= Schemas ================= */
  KF.add({
    id: "schemas", part: "storage", level: 3, minutes: 20,
    title: "Serialization & schemas",
    tag: "Kafka only sees bytes. Schemas are the shared dictionary that keeps producers and consumers understanding each other.",
    html: () => `
    <div class="split">
      <div>
        <p>To Kafka, a key and a value are just <b>arrays of bytes</b>. It never parses them. That's great for speed, but it means producers and consumers must <b>agree on the format</b> among themselves.</p>
        <p>What if the checkout team renames <code>total</code> to <code>amount</code>? Every consumer that expected <code>total</code> breaks, maybe at 3 AM. A <b>schema</b> is a written contract for the data, and a <b>Schema Registry</b> enforces that changes to it are safe.</p>
      </div>
      ${stage("translator", "A shared dictionary", "press a button")}
    </div>

    ${eli5(`<p>Two pen pals write in a secret code. If one of them changes the code without telling the other, the letters become nonsense. So they keep a <b>shared codebook</b> in the school library (the registry). Every letter says "I'm written with codebook page 7". The librarian only allows new pages that old readers can still understand.</p>`, "📖")}

    <div class="block">
      <h3 class="block-title">🔤 Formats compared</h3>
      ${table(["Format", "Schema?", "Size", "Evolution", "Notes"], [
        ["JSON", "Optional (JSON Schema)", "Big (field names in every message)", { t: "Weak without a schema", c: "mid" }, "Human-readable, easiest to start with."],
        ["Avro", "Required", "Small (no field names)", { t: "Excellent", c: "yes" }, "The classic Kafka choice; schema needed to read."],
        ["Protobuf", "Required (.proto)", "Small", { t: "Excellent", c: "yes" }, "Great if you already use gRPC; field numbers matter."],
        ["JSON Schema", "Required", "Big", { t: "Good", c: "yes" }, "JSON payloads with validation and rules."],
        ["Plain string / bytes", "None", "Varies", { t: "None", c: "no" }, "Fine for logs or opaque blobs."],
      ])}
      <div class="grid g2">
        <div>${json`
          { "orderId": 42, "customer": "ann", "total": 14.5, "currency": "EUR" }
          // ~70 bytes, names repeated in every single message`}</div>
        <div>${code({ lang: "json", title: "order.avsc (Avro schema)" })`
          {
            "type": "record", "name": "OrderPlaced", "namespace": "shop",
            "fields": [
              { "name": "orderId",  "type": "long" },
              { "name": "customer", "type": "string" },
              { "name": "total",    "type": "double" },
              { "name": "currency", "type": "string", "default": "EUR" }
            ]
          }`}</div>
      </div>
    </div>

    <div class="block">
      <h3 class="block-title">🏛️ How the Schema Registry works</h3>
      <figure class="sketch-box scroll-x">
        <svg class="sketch" viewBox="0 0 860 260" role="img" aria-label="Producer registers schema, gets id 7, sends magic byte + id + payload; consumer looks up id 7 and decodes">
          <rect x="20" y="150" width="150" height="70" rx="14" class="ink f-pink"/><text x="95" y="182" text-anchor="middle" class="on-n">✍️ producer</text><text x="95" y="204" text-anchor="middle" class="small on-n">Avro serializer</text>
          <rect x="350" y="20" width="160" height="70" rx="14" class="ink f-purple"/><text x="430" y="50" text-anchor="middle" class="on-n">📖 Schema Registry</text><text x="430" y="73" text-anchor="middle" class="small on-n">orders-value: v1, v2, v3</text>
          <rect x="690" y="150" width="150" height="70" rx="14" class="ink f-blue"/><text x="765" y="182" text-anchor="middle" class="on-n">📖 consumer</text><text x="765" y="204" text-anchor="middle" class="small on-n">Avro deserializer</text>
          <path d="M120 148 C 140 60, 260 50, 345 52" class="ink s-accent" marker-end="url(#arrA)"/><text x="200" y="70" class="small">① register / look up schema → id 7</text>
          <path d="M515 52 C 620 50, 740 80, 760 146" class="ink s-accent" marker-end="url(#arrA)"/><text x="600" y="70" class="small">③ "what is id 7?" (cached)</text>
          <path d="M172 185 H 686" class="ink" marker-end="url(#arr)"/>
          <rect x="300" y="160" width="40" height="44" rx="6" class="ink f-yellow"/><text x="320" y="188" text-anchor="middle" class="code on-n">0</text>
          <rect x="340" y="160" width="90" height="44" rx="6" class="ink f-green"/><text x="385" y="188" text-anchor="middle" class="code on-n">id=7</text>
          <rect x="430" y="160" width="170" height="44" rx="6" class="ink f-card"/><text x="515" y="188" text-anchor="middle" class="code">Avro bytes…</text>
          <text x="450" y="236" text-anchor="middle" class="small">② every message: magic byte + 4-byte schema id + compact payload</text>
        </svg>
        <figcaption>The schema itself is sent once to the registry, not in every message. Clients cache it.</figcaption>
      </figure>
      <p>Popular registries: <b>Confluent Schema Registry</b>, <b>Apicurio</b>, <b>Karapace</b>, <b>AWS Glue Schema Registry</b>. Schemas are grouped by <b>subject</b>, by default <code>&lt;topic&gt;-key</code> and <code>&lt;topic&gt;-value</code> (TopicNameStrategy). If one topic holds several event types, use <code>RecordNameStrategy</code> or <code>TopicRecordNameStrategy</code>.</p>
      ${java`
        props.put("key.serializer", StringSerializer.class);
        props.put("value.serializer", KafkaAvroSerializer.class);
        props.put("schema.registry.url", "https://schema-registry:8081");
        props.put("auto.register.schemas", false);   // in prod: register via CI, not at runtime

        OrderPlaced order = OrderPlaced.newBuilder().setOrderId(42).setCustomer("ann").setTotal(14.5).build();
        producer.send(new ProducerRecord<>("orders", "order-42", order));`}
    </div>

    <div class="block">
      <h3 class="block-title">🧬 Schema evolution: who upgrades first?</h3>
      ${table(["Mode", "Rule", "Safe changes (Avro)", "Upgrade order"], [
        { cls: "hi-row", cells: ["<b>BACKWARD</b> (common default)", "New schema can read data written with the previous one", "Add a field <b>with a default</b>; delete a field", "Consumers first, then producers"] },
        ["<b>FORWARD</b>", "Old schema can read data written with the new one", "Add a field; delete a field <b>that had a default</b>", "Producers first, then consumers"],
        ["<b>FULL</b>", "Both directions", "Add or delete only fields <b>with defaults</b>", "Any order"],
        ["<b>*_TRANSITIVE</b>", "Checked against <b>all</b> old versions, not just the last", "Same, stricter", "Long-retention topics"],
        ["NONE", "No checks", "Anything 😬", "Hope"],
      ])}
      ${quiz([
        { q: "Mode is BACKWARD. Is adding <code>\"coupon\": string</code> with no default allowed?", opts: ["Yes", "No: new readers couldn't fill the field when reading old messages without it"], ok: 1, why: "Give it a default (e.g. <code>\"default\": \"\"</code> or make it a nullable union with default null)." },
        { q: "Renaming <code>total</code> to <code>amount</code>…", opts: ["Is always safe", "Breaks compatibility (it's a delete + add); use an alias or add the new field and deprecate the old one"], ok: 1, why: "Avro supports <code>aliases</code> for reader-side renames; the safest path is add-new, migrate, then remove-old." },
      ], { title: false })}
      <div class="note green"><h4>📜 Data contracts</h4><p>Treat the schema as a <b>public API</b>: review changes in pull requests, check compatibility in CI, document fields and owners, and add rules (e.g. "email must look like an email"). Many teams call this a <b>data contract</b>.</p></div>
    </div>

    ${recap([
      "Kafka stores bytes; producers and consumers must agree on a format.",
      "Avro / Protobuf / JSON Schema + a <b>Schema Registry</b> = small messages and enforced contracts.",
      "Messages carry a <b>magic byte + schema id</b>, not the whole schema.",
      "Compatibility modes (BACKWARD, FORWARD, FULL, transitive) decide which changes are allowed and who upgrades first.",
    ])}
    `,
  });

  /* ================= Retention & compaction ================= */
  KF.add({
    id: "retention-compaction", part: "storage", level: 3, minutes: 18,
    title: "Retention & compaction",
    tag: "How long Kafka keeps data: delete old segments, or keep only the latest value per key.",
    html: () => `
    <div class="split">
      <div>
        <p>Kafka doesn't delete records when they're read. It cleans up by a <b>policy</b>, set per topic with <code>cleanup.policy</code>:</p>
        ${term([
          ["🗑️ delete (default)", "Throw away whole segments older than <code>retention.ms</code> or beyond <code>retention.bytes</code>.", "var(--n-red)"],
          ["🗜️ compact", "Keep at least the <b>latest record for every key</b>; older values of the same key get removed.", "var(--n-green)"],
          ["🗜️+🗑️ compact,delete", "Compact, and also drop anything older than the retention time.", "var(--n-blue)"],
        ])}
      </div>
      ${stage("shredder", "Shredder vs compactor", "press a button")}
    </div>

    ${eli5(`<p><b>Delete</b> is like your photo gallery automatically deleting photos older than a week. <b>Compact</b> is like your contacts list: when your friend gets a new phone number, you <b>replace</b> the old number. You don't need every number they ever had, just the latest one for each friend.</p>`, "📱")}

    <div class="block">
      <h3 class="block-title">🗑️ Time & size retention</h3>
      ${props`
        # topic-level settings (kafka-configs.sh --alter --entity-type topics --entity-name orders ...)
        cleanup.policy=delete
        retention.ms=604800000        # 7 days (the default). -1 = keep forever
        retention.bytes=-1            # per PARTITION; -1 = no size limit
        segment.ms=604800000          # roll a new segment at least weekly
        segment.bytes=1073741824      # …or when it reaches 1 GiB`}
      ${L({ rows: [{ label: "P0", cells: [{ v: "seg 0", dim: true, x: true }, { v: "seg 0", dim: true, x: true }, { v: "seg 1" }, { v: "seg 1" }, { v: "seg 2", c: "var(--n-yellow)" }, { v: "active", c: "var(--n-yellow)" }], offsets: false, marks: [{ at: 1, text: "older than 7 days → deleted", c: "var(--red)" }] }], offsets: false, cw: 70, caption: "Retention works on whole segments, and never deletes the active segment. So data can live a bit longer than retention.ms." })}
      <div class="note orange"><h4>⏰ Gotcha</h4><p>A record is only deleted when its <b>whole segment</b> is older than the limit. On a quiet topic the active segment may stay open for days. If you need data gone fast (privacy rules), lower <code>segment.ms</code> too.</p></div>
    </div>

    <div class="block">
      <h3 class="block-title">🗜️ Log compaction, step by step</h3>
      ${stepper({
        title: "A compacted topic of user emails",
        steps: [
          { note: "Topic <code>user-emails</code>, <code>cleanup.policy=compact</code>. Each record's key is the user id. Ann changed her email twice, Bob once.", log: { rows: [{ label: "P0", cells: [{ v: "ann:a1", c: "var(--n-pink)" }, { v: "bob:b1", c: "var(--n-blue)" }, { v: "ann:a2", c: "var(--n-pink)" }, { v: "cat:c1", c: "var(--n-green)" }, { v: "ann:a3", c: "var(--n-pink)" }, { v: "bob:b2", c: "var(--n-blue)" }] }], cw: 80, minW: 420 } },
          { note: "The <b>log cleaner</b> (a background thread on the broker) scans the closed segments and finds older values of keys that appear again later.", log: { rows: [{ label: "P0", cells: [{ v: "ann:a1", c: "var(--n-pink)", x: true }, { v: "bob:b1", c: "var(--n-blue)", x: true }, { v: "ann:a2", c: "var(--n-pink)", x: true }, { v: "cat:c1", c: "var(--n-green)" }, { v: "ann:a3", c: "var(--n-pink)" }, { v: "bob:b2", c: "var(--n-blue)" }] }], cw: 80, minW: 420 } },
          { note: "After cleaning: one record per key, still <b>in order</b>, and the <b>offsets don't change</b> (there are just gaps: 3, 4, 5). A new consumer reading from the start gets the <b>latest state of every user</b>.", log: { rows: [{ label: "P0", cells: [{ v: "cat:c1", c: "var(--n-green)", off: 3 }, { v: "ann:a3", c: "var(--n-pink)", off: 4 }, { v: "bob:b2", c: "var(--n-blue)", off: 5 }] }], cw: 80, minW: 320 } },
          { note: "To delete a key entirely, write a <b>tombstone</b>: the key with a <code>null</code> value. Compaction removes older values; the tombstone itself is kept for <code>delete.retention.ms</code> (1 day) so consumers have a chance to see the delete, then it disappears too.", log: { rows: [{ label: "P0", cells: [{ v: "cat:c1", c: "var(--n-green)", off: 3 }, { v: "ann:a3", c: "var(--n-pink)", off: 4, x: true }, { v: "bob:b2", c: "var(--n-blue)", off: 5 }, { v: "ann:🪦", c: "var(--n-red)", off: 6 }] }], cw: 80, minW: 360 } },
        ],
      })}
      ${table(["Setting", "Default", "Meaning"], [
        ["<code>min.cleanable.dirty.ratio</code>", "0.5", "Clean when ≥ 50% of the log is \"dirty\" (not yet compacted)."],
        ["<code>min.compaction.lag.ms</code>", "0", "Guarantee a record stays un-compacted at least this long (so consumers see every change)."],
        ["<code>max.compaction.lag.ms</code>", "∞", "Force compaction eligibility after this long (useful for GDPR deletes)."],
        ["<code>delete.retention.ms</code>", "86400000 (1 day)", "How long tombstones are kept."],
      ])}
      <p><b>Where compaction shines:</b> current state per key (user profiles, product prices, account settings), Kafka's own <code>__consumer_offsets</code>, Kafka Streams changelogs ({{ch:streams}}), and CDC topics that mirror a database table.</p>
    </div>

    <div class="block">
      <h3 class="block-title">☁️ Tiered storage: cheap infinite history</h3>
      <p>Keeping months of data on broker disks is expensive, and huge disks make broker recovery slow. <b>Tiered storage</b> (KIP-405, production-ready since Kafka 3.9) keeps recent segments on local disk and moves older closed segments to <b>object storage</b> (S3, GCS, Azure Blob). Consumers read old data transparently.</p>
      <figure class="sketch-box scroll-x">
        <svg class="sketch" viewBox="0 0 760 170" role="img" aria-label="Hot local tier with recent segments; older segments in object storage">
          <rect x="20" y="30" width="330" height="110" rx="16" class="ink f-orange"/><text x="185" y="58" text-anchor="middle" class="on-n">🔥 local disk (hours/days)</text>
          ${[0, 1, 2].map((i) => `<rect x="${50 + i * 95}" y="76" width="80" height="44" rx="8" class="ink f-card"/><text x="${90 + i * 95}" y="104" text-anchor="middle" class="small">seg ${7 + i}</text>`).join("")}
          <rect x="400" y="30" width="340" height="110" rx="16" class="ink f-blue"/><text x="570" y="58" text-anchor="middle" class="on-n">🧊 object storage (months/years)</text>
          ${[0, 1, 2, 3, 4, 5].map((i) => `<rect x="${415 + i * 53}" y="76" width="46" height="44" rx="8" class="thin f-card"/><text x="${438 + i * 53}" y="104" text-anchor="middle" class="small">${i + 1}</text>`).join("")}
          <path d="M45 98 C 20 160, 420 170, 430 124" class="dash" marker-end="url(#arr)"/><text x="230" y="165" text-anchor="middle" class="small">closed segments are copied up, then removed locally</text>
        </svg>
      </figure>
      ${props`
        # broker
        remote.log.storage.system.enable=true
        # topic
        remote.storage.enable=true
        local.retention.ms=86400000      # 1 day on local disk
        retention.ms=31536000000         # 1 year in total`}
    </div>

    <div class="block">
      <h3 class="block-title">🎯 Quick check</h3>
      ${quiz([
        { q: "You want a topic that always holds the latest price of every product. Policy?", opts: ["delete with 1 day retention", "compact", "No topic, Kafka can't do this"], ok: 1, why: "Compaction keeps the latest record per key forever." },
        { q: "How do you delete key 'ann' from a compacted topic?", opts: ["Call deleteRecord('ann')", "Produce key 'ann' with a null value (a tombstone)", "Lower retention.ms"], ok: 1, why: "Tombstones tell the cleaner to drop all values of that key (and later the tombstone itself)." },
        { q: "Does compaction change offsets?", opts: ["Yes, it renumbers them", "No, it leaves gaps"], ok: 1, why: "Offsets are permanent; compaction removes records but never renumbers." },
        { q: "retention.ms is 1 day but you still see 3-day-old records. Why?", opts: ["A bug", "They're in the still-open active segment (or a segment with newer records), which isn't deleted yet"], ok: 1, why: "Deletion is per segment. Lower segment.ms to roll segments sooner." },
      ])}
    </div>

    ${recap([
      "<code>cleanup.policy=delete</code>: drop whole segments by age (<code>retention.ms</code>) or size (<code>retention.bytes</code>).",
      "<code>compact</code>: keep the latest value per key; <b>tombstones</b> (null value) delete keys.",
      "Compaction keeps order and offsets; great for state, changelogs and CDC.",
      "<b>Tiered storage</b> moves old segments to object storage for cheap long retention.",
    ])}
    `,
  });

  /* ================= Why Kafka is fast ================= */
  KF.add({
    id: "why-fast", part: "storage", level: 3, minutes: 16,
    title: "Why Kafka is so fast",
    tag: "Sequential disks, the page cache, zero-copy, batching and a refreshingly dumb broker.",
    html: () => `
    <div class="split">
      <div>
        <p>Kafka writes everything to disk, yet a modest cluster handles <b>millions of messages per second</b>. A famous 2014 benchmark by Kafka's creators did over <b>2 million writes per second on three cheap machines</b>. How?</p>
        <p>Kafka doesn't fight the hardware or the operating system. It uses them the way they like to be used.</p>
      </div>
      ${stage("race", "Sequential vs random disk access", "press Race")}
    </div>

    ${eli5(`<p>Writing in a notebook <b>line after line</b> is fast. Writing one word on page 3, the next on page 97, the next on page 41… is painfully slow, because you keep flipping pages. Kafka always writes on the <b>next line</b>.</p>`, "📝")}

    <div class="block">
      <h3 class="block-title">🚀 The seven tricks (tap to flip)</h3>
      ${flips([
        { e: "📼", t: "1. Sequential I/O", c: "var(--n-yellow)", back: "<p>Appending to the end of a file is the fastest thing a disk can do (even spinning disks do hundreds of MB/s sequentially). No random seeks, no B-tree updates.</p>" },
        { e: "🧠", t: "2. The page cache", c: "var(--n-green)", back: "<p>Kafka doesn't keep its own cache. It lets the <b>operating system</b> cache recent file pages in spare RAM. Consumers reading recent data are served from memory, and the cache survives a Kafka restart.</p>" },
        { e: "🚚", t: "3. Zero-copy", c: "var(--n-blue)", back: "<p>To send data to a consumer, Kafka asks the OS to copy straight from the page cache to the network socket (<code>sendfile</code>), skipping the application entirely. (With TLS this shortcut can't be used, since bytes must be encrypted first.)</p>" },
        { e: "📦", t: "4. Batching everywhere", c: "var(--n-pink)", back: "<p>Producers send batches, brokers store batches, consumers fetch batches. One request carries thousands of records, so per-record overhead almost disappears.</p>" },
        { e: "🗜️", t: "5. End-to-end compression", c: "var(--n-orange)", back: "<p>The producer compresses a whole batch (zstd, lz4, snappy, gzip). The broker stores it <b>still compressed</b>, and the consumer decompresses. Less disk, less network.</p>" },
        { e: "🛣️", t: "6. Partitions in parallel", c: "var(--n-purple)", back: "<p>Each partition is independent: many disks, many brokers, many consumers all working at the same time. Need more? Add partitions and brokers.</p>" },
        { e: "🤖", t: "7. Dumb broker, smart client", c: "var(--n-teal)", back: "<p>The broker doesn't track which message each consumer has read, doesn't push, doesn't route. Consumers keep their own offsets. Less work and less state per message on the broker.</p>" },
        { e: "📡", t: "Bonus: binary protocol", c: "var(--n-red)", back: "<p>A compact binary TCP protocol with long-lived connections and many requests in flight, instead of chatty text protocols.</p>" },
      ], "g4")}
    </div>

    <div class="block">
      <h3 class="block-title">🔍 Zero-copy, drawn</h3>
      <div class="grid g2">
        <figure class="sketch-box"><svg class="sketch narrow" viewBox="0 0 360 260" role="img" aria-label="Traditional path: four copies">
          <text x="180" y="24" text-anchor="middle">😓 the normal way: 4 copies</text>
          ${[["💽 disk", 50], ["🧠 page cache (kernel)", 95], ["📦 app buffer (user)", 140], ["🔌 socket buffer (kernel)", 185], ["🌐 network card", 230]].map(([t, y], i) => `<rect x="70" y="${y - 22}" width="220" height="32" rx="8" class="ink ${i === 2 ? "f-red" : "f-card"}"/><text x="180" y="${y}" text-anchor="middle" class="small">${t}</text>${i < 4 ? `<path d="M180 ${y + 10} v 12" class="thin" marker-end="url(#arr)"/>` : ""}`).join("")}
        </svg></figure>
        <figure class="sketch-box"><svg class="sketch narrow" viewBox="0 0 360 260" role="img" aria-label="Zero-copy path skipping the application">
          <text x="180" y="24" text-anchor="middle">😎 sendfile(): skip the app</text>
          ${[["💽 disk", 50], ["🧠 page cache (kernel)", 110], ["🌐 network card", 230]].map(([t, y]) => `<rect x="70" y="${y - 22}" width="220" height="32" rx="8" class="ink f-green"/><text x="180" y="${y}" text-anchor="middle" class="small">${t}</text>`).join("")}
          <path d="M180 60 v 26" class="thin" marker-end="url(#arr)"/><path d="M180 120 v 86" class="ink s-accent" marker-end="url(#arrA)"/>
          <text x="200" y="170" class="small">straight to the socket</text>
        </svg></figure>
      </div>
    </div>

    <div class="block">
      <h3 class="block-title">📊 Feel the difference (rough orders of magnitude)</h3>
      ${KF.bars([
        { label: "HDD random", v: 3, c: "var(--red)", text: "~1 MB/s" },
        { label: "HDD seq.", v: 40, c: "var(--orange)", text: "~150 MB/s" },
        { label: "SSD random", v: 55, c: "var(--yellow)", text: "fast, but…" },
        { label: "SSD seq.", v: 85, c: "var(--green)", text: "GB/s" },
        { label: "RAM (cache)", v: 100, c: "var(--blue)", text: "fastest" },
      ], "Not a benchmark, just the shape of it: sequential beats random, and memory beats everything.")}
      <div class="note purple"><h4>🧠 So what does that mean for you?</h4><ul style="margin:0">
        <li>Give brokers <b>lots of RAM for the page cache</b>, but a <b>modest JVM heap</b> (≈ 4-8 GB is common).</li>
        <li>Keep consumers <b>caught up</b>: reading recent data comes from RAM; lagging consumers reading old data hit the disk.</li>
        <li>Enable <b>compression</b> and let <b>batches</b> fill up ({{ch:performance}}).</li>
      </ul></div>
    </div>

    ${recap([
      "Append-only <b>sequential I/O</b> + the OS <b>page cache</b> make disks behave like memory for recent data.",
      "<b>Zero-copy</b> (sendfile) moves bytes from cache to network without touching the JVM (not with TLS).",
      "<b>Batching</b> and <b>compression</b> end to end slash per-message cost.",
      "Partitions give parallelism; a simple broker keeps per-message work tiny.",
    ])}
    `,
  });
})();
