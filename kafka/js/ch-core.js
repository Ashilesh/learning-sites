/* Part 2 · Core concepts — big-picture, topics-partitions, the-log, brokers, replication, kraft */
(function () {
  const { stage, eli5, flips, tabs, table, quiz, recap, term, steps, stepper } = KF;
  const L = KF.log;

  /* ================= Big picture ================= */
  KF.add({
    id: "big-picture", part: "core", level: 1, minutes: 15,
    title: "Kafka architecture in one picture",
    tag: "The whole architecture: producers, brokers, topics, partitions, offsets, consumer groups and controllers on one map, then a playground.",
    html: () => `
    <p>Before zooming in, let's look at the <b>whole machine</b> once. Every later chapter is a close-up of one part of this picture.</p>
    ${stage("town", "Kafka town: the whole machine", "↔ drag · press the buttons")}

    <figure class="sketch-box scroll-x">
      <svg class="sketch" viewBox="0 0 900 430" role="img" aria-label="Producers send to a cluster of three brokers holding partitions of a topic; consumer groups read from them; controllers manage the cluster">
        <text x="80" y="30" text-anchor="middle" class="big">Producers</text>
        ${["📱 app", "🛒 shop", "🌡️ sensor"].map((t, i) => `<rect x="20" y="${60 + i * 90}" width="120" height="54" rx="12" class="ink f-pink"/><text x="80" y="${93 + i * 90}" text-anchor="middle" class="on-n">${t}</text>`).join("")}
        <rect x="190" y="44" width="470" height="350" rx="22" class="dash"/>
        <text x="425" y="34" text-anchor="middle" class="big">Kafka cluster</text>
        ${[0, 1, 2].map((b) => `<rect x="${210 + b * 150}" y="70" width="130" height="250" rx="14" class="ink f-card"/><text x="${275 + b * 150}" y="98" text-anchor="middle">🖥️ broker ${b + 1}</text>
          ${[0, 1, 2].map((p) => { const lead = p === b; return `<rect x="${222 + b * 150}" y="${115 + p * 62}" width="106" height="48" rx="9" class="${lead ? "ink" : "thin"} ${["f-yellow", "f-green", "f-blue"][p]}" style="${lead ? "" : "opacity:.55"}"/><text x="${275 + b * 150}" y="${135 + p * 62}" text-anchor="middle" class="small on-n">orders P${p}</text><text x="${275 + b * 150}" y="${153 + p * 62}" text-anchor="middle" class="small on-n">${lead ? "⭐ leader" : "copy"}</text>`; }).join("")}`).join("")}
        <rect x="235" y="338" width="380" height="44" rx="12" class="ink f-purple"/><text x="425" y="366" text-anchor="middle" class="on-n">🏛️ controllers (KRaft): who leads what, who's alive</text>
        ${[0, 1, 2].map((i) => `<path d="M140 ${87 + i * 90} C 175 ${87 + i * 90}, 180 ${140 + i * 62}, 220 ${140 + i * 62}" class="ink s-accent" marker-end="url(#arrA)"/>`).join("")}
        <text x="770" y="30" text-anchor="middle" class="big">Consumers</text>
        <rect x="690" y="52" width="190" height="160" rx="14" class="dash"/><text x="785" y="75" text-anchor="middle" class="small">group: kitchen</text>
        ${["👷 #1 → P0, P1", "👷 #2 → P2"].map((t, i) => `<rect x="705" y="${88 + i * 58}" width="160" height="44" rx="10" class="ink f-green"/><text x="785" y="${116 + i * 58}" text-anchor="middle" class="small on-n">${t}</text>`).join("")}
        <rect x="690" y="232" width="190" height="96" rx="14" class="dash"/><text x="785" y="255" text-anchor="middle" class="small">group: analytics</text>
        <rect x="705" y="266" width="160" height="44" rx="10" class="ink f-teal"/><text x="785" y="294" text-anchor="middle" class="small on-n">📊 #1 → P0, P1, P2</text>
        <path d="M660 160 H 700" class="ink" marker-end="url(#arr)"/><path d="M660 270 H 700" class="ink" marker-end="url(#arr)"/>
        <text x="680" y="410" text-anchor="middle" class="small">consumers PULL from partition leaders · each group has its own bookmarks</text>
      </svg>
      <figcaption>One topic (<code>orders</code>) with 3 partitions, each copied to 3 brokers (replication factor 3). Two consumer groups read it independently.</figcaption>
    </figure>

    <div class="block">
      <h3 class="block-title">🗺️ The tour, in 9 stops</h3>
      ${steps([
        "<b>Producer</b> creates an event (key <code>ann</code>, value <code>{pizza}</code>) and sends it to Kafka.",
        "The <b>key</b> is hashed to pick a <b>partition</b> of the <b>topic</b>: say <code>orders</code> partition 1.",
        "The producer sends it straight to the <b>broker</b> that is the <b>leader</b> of that partition.",
        "The leader <b>appends</b> it to the end of its log on disk and gives it the next <b>offset</b> (say 4,211).",
        "<b>Follower</b> brokers copy it (<b>replication</b>). Once enough copies exist, the leader says \"✅ saved\" (an <b>ack</b>).",
        "A <b>consumer</b> in group <code>kitchen</code> has been assigned partition 1. It <b>polls</b> the leader: \"anything after offset 4,210?\"",
        "It gets the event, cooks the pizza, then <b>commits</b> offset 4,212 (its bookmark: \"next, read 4,212\").",
        "Group <code>analytics</code> reads the <b>same event</b> with its own bookmark. Reading deletes nothing.",
        "In the background the <b>controller</b> watches brokers; if one dies it picks new leaders so everything keeps flowing.",
      ])}
    </div>

    <div class="block">
      <h3 class="block-title">🎮 Your turn: the Kafka playground</h3>
      <p>This is a tiny pretend Kafka running in your browser. Try these experiments:</p>
      <div class="chips"><span class="chip">1️⃣ Send 🍕 three times: always the same partition?</span><span class="chip" style="background:var(--n-pink)">2️⃣ Add consumers until one is idle</span><span class="chip" style="background:var(--n-blue)">3️⃣ Pause, send lots, watch lag grow</span><span class="chip" style="background:var(--n-green)">4️⃣ Turn on the 2nd group</span><span class="chip" style="background:var(--n-orange)">5️⃣ Add a partition: where does 🍕 go now?</span></div>
      ${KF.playground()}
      <div class="note blue"><h4>🔍 What you just saw</h4><ul>
        <li>Same key → same partition → events for one key stay <b>in order</b>.</li>
        <li>Inside a group, each partition is read by <b>exactly one</b> consumer, so you can't usefully have more consumers than partitions.</li>
        <li>Different groups don't affect each other: that's <b>fan-out</b>.</li>
        <li><b>Lag</b> = how far behind a group is. Kafka just stores the backlog until consumers catch up.</li>
      </ul></div>
    </div>

    <div class="block">
      <h3 class="block-title">📇 The cast of characters</h3>
      ${table(["Thing", "What it is", "Real-life version"], [
        ["Event / record", "Key + value + timestamp + headers", "One line in the diary"],
        ["Topic", "A named stream of events", "A diary called <i>orders</i>"],
        ["Partition", "One ordered, append-only log; a topic has 1..many", "The diary split into several volumes"],
        ["Offset", "Position of a record in a partition", "Line number"],
        ["Broker", "A Kafka server storing partitions", "A library building"],
        ["Cluster", "A group of brokers working together", "The whole library network"],
        ["Replica", "A copy of a partition on another broker", "A photocopy kept in another building"],
        ["Leader / follower", "The replica that takes reads and writes / the copies that follow it", "The original volume / the photocopies"],
        ["Producer", "Writes records", "Someone writing in the diary"],
        ["Consumer", "Reads records", "Someone reading it"],
        ["Consumer group", "Consumers sharing the work of reading a topic", "A team splitting up the volumes"],
        ["Controller", "Manages the cluster's metadata and leaders (KRaft)", "The head librarian"],
      ])}
    </div>

    <div class="block">
      <h3 class="block-title">🎯 Quick check</h3>
      ${quiz([
        { q: "A topic has 4 partitions. Your consumer group has 6 consumers. How many are busy?", opts: ["6", "4 (2 are idle)", "1"], ok: 1, why: "Within one group, a partition goes to only one consumer. 4 partitions → at most 4 busy consumers." },
        { q: "Who does a producer send a record to?", opts: ["Any broker, which forwards it", "The leader broker of the target partition", "The controller"], ok: 1, why: "Clients fetch metadata, then talk <b>directly</b> to the partition leader. The controller isn't in the data path." },
        { q: "Two different consumer groups read the same topic. Group A is slow. Does it slow down group B?", opts: ["Yes", "No, each group has its own offsets"], ok: 1, why: "Groups are independent readers with independent bookmarks." },
      ])}
    </div>

    ${recap([
      "Producers → <b>topic partitions</b> on <b>brokers</b> → consumers in <b>groups</b>; the <b>controller</b> keeps order.",
      "Key decides partition; partition is the unit of <b>order</b> and of <b>parallelism</b>.",
      "Each partition has a <b>leader</b> and <b>followers</b> on other brokers.",
      "Each group keeps its own offsets; one partition per consumer within a group.",
    ])}
    `,
  });

  /* ================= Topics & partitions ================= */
  KF.add({
    id: "topics-partitions", part: "core", level: 2, minutes: 16,
    title: "Topics & partitions",
    tag: "A topic is split into partitions so many machines can share the load. Order lives inside a partition.",
    html: () => `
    <div class="split">
      <div>
        <p>A <b>topic</b> is a category of events with a name: <code>orders</code>, <code>payments</code>, <code>page-views</code>. You create topics, producers write to them, consumers subscribe to them.</p>
        <p>One single log on one machine would be a bottleneck. So each topic is split into <b>partitions</b>: several independent logs. Partitions are spread over brokers, so writes and reads happen on many machines <b>in parallel</b>.</p>
        <div class="note"><h4>⚠️ The #1 rule of Kafka ordering</h4><p>Kafka guarantees order <b>within a partition</b>, never across a whole topic. If order matters for something (all events of one bank account), make sure they share a <b>key</b>, so they share a partition.</p></div>
      </div>
      ${stage("lanes", "The key sorting machine", "tap a key button")}
    </div>

    ${eli5(`<p>A supermarket with <b>one</b> checkout has a huge queue. With <b>three</b> checkouts, three times as many people pay at once. Partitions are checkouts. And a family always goes to the <b>same</b> checkout together (same key), so their shopping stays together and in order.</p>`, "🛒")}

    <div class="block">
      <h3 class="block-title">🔑 How a key picks a partition</h3>
      <div class="formula">partition = toPositive( murmur2( keyBytes ) ) % numberOfPartitions</div>
      ${L({ rows: [
        { label: "P0", c: "var(--n-yellow)", cells: [{ k: "burger" }, { k: "burger" }, { k: "cake" }, { k: "burger" }] },
        { label: "P1", c: "var(--n-yellow)", cells: [{ k: "pizza" }, { k: "pizza" }, { k: "sushi" }, { k: "pizza" }, { k: "sushi" }] },
        { label: "P2", c: "var(--n-yellow)", cells: [{ k: "taco" }, { k: "taco" }, { k: "taco" }] },
      ], caption: "Topic orders, 3 partitions. Every 🍕 lands in P1, every 🌮 in P2. Offsets restart at 0 in each partition." })}
      <div class="grid g3">
        <div class="card"><span class="e">🔑</span><h4>With a key</h4><p>Hash of the key → partition. Same key, same partition, <b>in order</b>. Keys are usually an entity id: <code>customerId</code>, <code>orderId</code>, <code>deviceId</code>.</p></div>
        <div class="card"><span class="e">✉️</span><h4>Without a key (null)</h4><p>The <b>sticky partitioner</b> fills a batch for one partition, then switches. Spreads load evenly with big batches; no ordering between records.</p></div>
        <div class="card"><span class="e">🎯</span><h4>Custom</h4><p>You can choose the partition yourself or plug in your own <code>Partitioner</code> class (e.g. VIP customers to their own partition). Rarely needed.</p></div>
      </div>
    </div>

    <div class="block">
      <h3 class="block-title">🔥 Hot partitions</h3>
      <p>Hashing spreads keys fairly <b>only if</b> keys are fairly used. If one key is huge (one celebrity's account, one giant customer, or a <code>null</code>-ish key like <code>"unknown"</code>), its partition becomes a <b>hot spot</b>: one broker and one consumer do most of the work.</p>
      ${L({ rows: [
        { label: "P0", c: "var(--n-red)", cells: Array(11).fill({ k: "pizza" }), marks: [{ at: 10, text: "🔥 overloaded", c: "var(--red)" }] },
        { label: "P1", cells: [{ k: "taco" }, { k: "sushi" }] },
        { label: "P2", cells: [{ k: "cake" }] },
      ], cw: 44, caption: "Key skew: one popular key makes one partition (and one consumer) do most of the work." })}
      <p>Fixes: pick a key with more variety (<code>orderId</code> instead of <code>restaurantId</code>), add a suffix to giant keys (<code>bigcorp-0..7</code>, then merge downstream), or drop the key if you don't need per-key order. More in {{ch:topic-design}}.</p>
    </div>

    <div class="block">
      <h3 class="block-title">➕ Adding partitions later (careful!)</h3>
      ${stepper({
        title: "What happens to key → partition when you go from 3 to 4 partitions",
        steps: [
          { note: "With 3 partitions, <code>hash(\"pizza\") % 3 = 1</code>. All pizza orders live in P1, in order.", log: { rows: [{ label: "P0", cells: [{ k: "burger" }] }, { label: "P1", cells: [{ k: "pizza" }, { k: "pizza" }] }, { label: "P2", cells: [{ k: "taco" }] }], minW: 360 } },
          { note: "You add P3. Now <code>% 4</code> is used. Say <code>hash(\"pizza\") % 4 = 3</code>: new pizza orders go to <b>P3</b>. Old pizza orders stay in P1. A consumer may now see a new pizza event <b>before</b> an old one it hasn't reached yet in P1. <b>Per-key order is broken at that moment.</b>", log: { rows: [{ label: "P0", cells: [{ k: "burger" }] }, { label: "P1", cells: [{ k: "pizza" }, { k: "pizza" }] }, { label: "P2", cells: [{ k: "taco" }] }, { label: "P3", c: "var(--n-green)", cells: [{ k: "pizza", hot: true }] }], minW: 360 } },
          { note: "And you can <b>never remove</b> partitions. So: choose the count with some headroom up front. If you must change it for a keyed topic, the clean way is a <b>new topic</b> with more partitions and a controlled migration.", html: `<div class="note orange" style="margin-top:8px"><b>Rule of thumb:</b> for keyed topics, over-provision a bit at creation time (e.g. plan for 2-3 years of growth), because adding partitions later re-routes keys.</div>` },
        ],
      })}
    </div>

    <div class="block">
      <h3 class="block-title">🧮 How many partitions?</h3>
      <p>Partitions give you parallelism, but each one costs memory, open files, and recovery time. A handy starting formula:</p>
      <div class="formula">partitions ≥ max( target MB/s ÷ producer MB/s per partition ,  target MB/s ÷ consumer MB/s per partition )</div>
      <p>Example: you need 100 MB/s. One partition can take ~10 MB/s from your producers, and one consumer instance can process ~5 MB/s. → max(10, 20) = <b>20 partitions</b>, maybe 24 for headroom.</p>
      ${table(["Situation", "Typical start"], [
        ["Small topic, low traffic", "3-6 partitions"],
        ["Medium service topic", "12-30 partitions"],
        ["Very high traffic (hundreds of MB/s)", "50-200+, measured, not guessed"],
        ["Need max consumer parallelism of N", "at least N partitions"],
        ["Strict global order of everything", "1 partition (and accept the throughput limit)"],
      ])}
    </div>

    <div class="block">
      <h3 class="block-title">🛠️ Creating a topic</h3>
      ${sh`
        $ kafka-topics.sh --bootstrap-server localhost:9092 --create \
            --topic orders --partitions 6 --replication-factor 3 \
            --config retention.ms=604800000 --config min.insync.replicas=2

        $ kafka-topics.sh --bootstrap-server localhost:9092 --describe --topic orders
        Topic: orders  PartitionCount: 6  ReplicationFactor: 3  Configs: min.insync.replicas=2,retention.ms=604800000
          Topic: orders  Partition: 0  Leader: 1  Replicas: 1,2,3  Isr: 1,2,3
          Topic: orders  Partition: 1  Leader: 2  Replicas: 2,3,1  Isr: 2,3,1
          ...`}
      <p>Topic names: letters, digits, <code>.</code>, <code>_</code>, <code>-</code>, up to 249 characters. Pick a convention like <code>&lt;domain&gt;.&lt;entity&gt;.&lt;event&gt;</code> (<code>shop.orders.placed</code>) and stick to it. Don't mix <code>.</code> and <code>_</code> (they collide in metric names).</p>
    </div>

    <div class="block">
      <h3 class="block-title">🎯 Quick check</h3>
      ${quiz([
        { q: "You need all events of one bank account processed in order. What do you do?", opts: ["Use one partition for the whole topic", "Use the account id as the key", "Use a random key"], ok: 1, why: "Same key → same partition → ordered. You keep parallelism across accounts. One partition would work but kills throughput." },
        { q: "Can you reduce a topic from 12 to 6 partitions?", opts: ["Yes with kafka-topics --alter", "No, partitions can only be added"], ok: 1, why: "Partition count can only grow. To shrink, create a new topic and migrate." },
        { q: "A topic has 3 partitions, no keys. Is order across the topic guaranteed?", opts: ["Yes", "No, only within each partition"], ok: 1, why: "Order exists only per partition." },
        { q: "Which key is most likely to cause a hot partition in a food app?", opts: ["orderId", "country (90% of orders are from one country)", "a random UUID per event"], ok: 1, why: "Low-variety, skewed keys concentrate traffic. <code>country</code> sends 90% of traffic to one partition." },
      ])}
    </div>

    ${recap([
      "A topic = named stream; split into <b>partitions</b> = independent append-only logs.",
      "Order is guaranteed <b>only within a partition</b>; use keys to keep related events together.",
      "<code>murmur2(key) % partitions</code>; null keys use the sticky partitioner.",
      "Partitions can be added (re-routes keys!) but <b>never removed</b>. Size with headroom.",
      "Watch out for <b>hot partitions</b> from skewed keys.",
    ])}
    `,
  });

  /* ================= The log & offsets ================= */
  KF.add({
    id: "the-log", part: "core", level: 2, minutes: 16,
    title: "The log & offsets",
    tag: "Inside a partition: an append-only file split into segments, with offsets as line numbers.",
    html: () => `
    <div class="split">
      <div>
        <p>A <b>log</b> is the simplest storage structure there is: an ordered list where you can only <b>add to the end</b>. Each record gets an <b>offset</b>: a 64-bit number that grows by one per record. Offsets are per partition and never reused.</p>
        <p>The log is <b>immutable</b>: Kafka never edits a record. This is what makes it fast (only sequential writes), safe to copy (followers just copy bytes), and easy to replay.</p>
        ${term([
          ["Log start offset", "The oldest offset still kept (older ones were removed by retention).", "var(--n-blue)"],
          ["Log end offset (LEO)", "The offset the <b>next</b> record will get.", "var(--n-green)"],
          ["High watermark (HW)", "Records below this are safely replicated; consumers can only see up to here.", "var(--n-yellow)"],
          ["Committed offset", "A consumer group's bookmark: the next offset it will read.", "var(--n-pink)"],
        ])}
      </div>
      ${stage("notebook", "A partition is a notebook of segments")}
    </div>

    ${L({ rows: [{ label: "P0", start: 100, cells: [{ v: "·", dim: true }, { v: "·", dim: true }, "e", "e", "e", "e", "e", "e", { v: "e", c: "var(--n-yellow)" }, { v: "e", c: "var(--n-yellow)" }], end: true, marks: [
      { at: 2, text: "log start", c: "var(--blue)", up: true },
      { at: 4, text: "kitchen committed", c: "var(--pink)" },
      { at: 8, text: "HW", c: "var(--orange)", up: true },
      { at: 10, text: "LEO", c: "var(--green)", up: true },
    ] }], start: 100, cw: 56, caption: "Offsets 100-101 were deleted by retention. 108-109 are written on the leader but not yet copied to all in-sync replicas, so they're above the high watermark and invisible to consumers." })}

    ${eli5(`<p>A log is like a <b>roll of receipt paper</b> in a shop till. Every sale is printed on the next bit of the roll, with a number. You never go back and change a printed line. When the roll gets too long, the oldest metre is cut off and thrown away. To find sale number 4,211 you just unroll to it.</p>`, "🧾")}

    <div class="block">
      <h3 class="block-title">📂 On disk: segments</h3>
      <p>A partition isn't one giant file. It's a folder of <b>segments</b>. Only the newest one, the <b>active segment</b>, is written to. When it reaches 1 GB (<code>log.segment.bytes</code>) or 7 days (<code>log.roll.ms</code>/<code>log.roll.hours</code>), Kafka closes it and starts a new one. Retention deletes <b>whole old segments</b>, which is cheap.</p>
      ${sh`
        $ ls /var/lib/kafka/data/orders-0/
        00000000000000000000.log        # records 0 … 1,203,887
        00000000000000000000.index      # offset → byte position (sparse)
        00000000000000000000.timeindex  # timestamp → offset (sparse)
        00000000000001203888.log        # active segment, starts at offset 1,203,888
        00000000000001203888.index
        00000000000001203888.timeindex
        leader-epoch-checkpoint
        partition.metadata`}
      <div class="grid g3">
        <div class="card"><span class="e">📄</span><h4>.log</h4><p>The records themselves, packed in <b>batches</b>, exactly as the producer sent them (often compressed). File name = first offset inside.</p></div>
        <div class="card"><span class="e">📇</span><h4>.index</h4><p>A <b>sparse</b> map: every ~4 KB of log, one entry "offset 1,000,350 is at byte 81,920". Find a record = binary search the index, then scan a little.</p></div>
        <div class="card"><span class="e">⏱️</span><h4>.timeindex</h4><p>Maps timestamps to offsets, so you can say "start reading from yesterday 09:00".</p></div>
      </div>
    </div>

    <div class="block">
      <h3 class="block-title">🔎 Reading by offset or by time</h3>
      ${java`
        // jump to an exact offset
        consumer.assign(List.of(new TopicPartition("orders", 0)));
        consumer.seek(new TopicPartition("orders", 0), 4211L);

        // or: find the first offset at/after a timestamp
        Map<TopicPartition, OffsetAndTimestamp> found = consumer.offsetsForTimes(
            Map.of(new TopicPartition("orders", 0), Instant.parse("2026-12-11T09:00:00Z").toEpochMilli()));
        consumer.seek(new TopicPartition("orders", 0), found.get(new TopicPartition("orders", 0)).offset());`}
    </div>

    <div class="block">
      <h3 class="block-title">🎯 Quick check</h3>
      ${quiz([
        { q: "Can two records in the same partition have the same offset?", opts: ["Yes, if sent at the same time", "No, offsets are unique and increasing within a partition"], ok: 1, why: "Offsets are a strictly increasing sequence per partition. (Across partitions, offset 5 exists in each.)" },
        { q: "Why can consumers not read past the high watermark?", opts: ["To save bandwidth", "Records above it are not yet safely replicated; showing them could expose data that later disappears if the leader fails", "It's a bug"], ok: 1, why: "If the leader dies before followers copy those records, they could be lost. Consumers only see committed (fully replicated) data." },
        { q: "How does Kafka delete old data cheaply?", opts: ["Deletes records one by one", "Deletes whole old segment files", "Rewrites the log"], ok: 1, why: "Retention removes entire closed segments: a single file delete." },
      ])}
    </div>

    ${recap([
      "A partition is an <b>append-only, immutable log</b>; offsets are per-partition line numbers.",
      "Stored as <b>segments</b> (.log + sparse .index + .timeindex); only the active segment is written.",
      "Key positions: <b>log start</b>, <b>high watermark</b> (visible to consumers), <b>LEO</b> (next write), and each group's <b>committed offset</b>.",
      "You can seek by offset or by timestamp.",
    ])}
    `,
  });

  /* ================= Brokers & clusters ================= */
  KF.add({
    id: "brokers", part: "core", level: 2, minutes: 13,
    title: "Brokers & clusters",
    tag: "Brokers are the Kafka servers. Partitions are spread over them, and clients talk straight to the right one.",
    html: () => `
    <div class="split">
      <div>
        <p>A <b>broker</b> is one Kafka server process (usually one per machine or container). It stores partition replicas on its disks and serves produce and fetch requests. A <b>cluster</b> is several brokers working together, typically 3 to dozens, sometimes hundreds.</p>
        <p>Every partition has one <b>leader</b> replica (on one broker) and followers on others. Kafka spreads leaders across brokers so each broker does a fair share of the work.</p>
        <div class="note blue"><h4>📞 How a client finds the right broker</h4><ol style="margin:0">
          <li>It connects to any broker from <code>bootstrap.servers</code>.</li>
          <li>It asks for <b>metadata</b>: "who leads each partition of <code>orders</code>?"</li>
          <li>It caches the answer and talks <b>directly</b> to each leader.</li>
          <li>If a leader moves, it gets an error, refreshes metadata, and retries.</li>
        </ol></div>
      </div>
      ${stage("brokers", "Three brokers, spread partitions", "tap a broker")}
    </div>

    ${eli5(`<p>Think of a <b>library with three buildings</b>. Book volumes are spread over the buildings, so no building is too crowded. The front desk of <i>any</i> building can tell you which building has the volume you want. Then you walk straight there.</p>`, "🏛️")}

    <div class="block">
      <h3 class="block-title">📍 Partition placement</h3>
      ${table(["Partition", "Broker 1", "Broker 2", "Broker 3"], [
        ["orders-0", "⭐ leader", "follower", "follower"],
        ["orders-1", "follower", "⭐ leader", "follower"],
        ["orders-2", "follower", "follower", "⭐ leader"],
        ["payments-0", "⭐ leader", "follower", "—"],
        ["payments-1", "—", "⭐ leader", "follower"],
      ])}
      <p>With <b>rack awareness</b> (<code>broker.rack=us-east-1a</code> etc.), Kafka puts the copies of a partition in different racks or availability zones, so losing a whole zone doesn't lose data.</p>
      <p>Since Kafka 2.4, consumers can also read from a <b>nearby follower</b> instead of the leader (<code>client.rack</code> + <code>replica.selector.class</code>), which saves expensive cross-zone traffic in the cloud.</p>
    </div>

    <div class="block">
      <h3 class="block-title">⚙️ A broker's config, the bits that matter</h3>
      ${props`
        # who am I
        node.id=1
        process.roles=broker                 # KRaft: broker, controller, or both
        broker.rack=us-east-1a
        # where clients connect
        listeners=PLAINTEXT://0.0.0.0:9092
        advertised.listeners=PLAINTEXT://kafka-1.internal:9092
        # where data lives (several disks = several dirs)
        log.dirs=/data/kafka-1,/data/kafka-2
        # sensible cluster-wide defaults
        default.replication.factor=3
        min.insync.replicas=2
        num.partitions=6
        auto.create.topics.enable=false`}
      <div class="note orange"><h4>😱 The classic mistake: <code>advertised.listeners</code></h4><p>That's the address the broker tells clients to use. If it says <code>localhost</code>, a client on another machine (or outside Docker) gets "connect to localhost:9092" and fails. Set it to an address clients can actually reach.</p></div>
    </div>

    <div class="block">
      <h3 class="block-title">🎯 Quick check</h3>
      ${quiz([
        { q: "Your bootstrap.servers lists only broker 1. Can you still write to a partition led by broker 3?", opts: ["No", "Yes: bootstrap is only for the first metadata request; then the client connects to broker 3 directly"], ok: 1, why: "Bootstrap servers are just the front door. List 2-3 of them in case one is down." },
        { q: "What does broker.rack help with?", opts: ["Faster disks", "Placing replicas in different racks/zones so a zone outage doesn't lose data", "Choosing the controller"], ok: 1, why: "Rack-aware replica placement spreads copies across failure domains." },
      ])}
    </div>

    ${recap([
      "A <b>broker</b> = one Kafka server; a <b>cluster</b> = brokers working together.",
      "Partition leaders are spread over brokers; followers hold copies.",
      "Clients bootstrap, fetch <b>metadata</b>, then talk <b>directly to leaders</b>.",
      "Use <code>broker.rack</code> for zone-safe placement; get <code>advertised.listeners</code> right.",
    ])}
    `,
  });

  /* ================= Replication ================= */
  KF.add({
    id: "replication", part: "core", level: 3, minutes: 20,
    title: "Replication: copies keep you safe",
    tag: "Leaders, followers, in-sync replicas, acks and min.insync.replicas: how Kafka survives a dead server.",
    html: () => `
    <div class="split">
      <div>
        <p>Disks die, machines reboot, zones go dark. So every partition is stored on <b>several brokers</b>. The number of copies is the <b>replication factor</b> (RF). In production that's almost always <b>3</b>.</p>
        <p>One copy is the <b>leader</b>: all writes (and normally all reads) go to it. The others are <b>followers</b>: they constantly fetch new records from the leader, exactly like a consumer would.</p>
        <p>Followers that are fully caught up are <b>in-sync replicas</b>, the <b>ISR</b>. A follower that falls more than <code>replica.lag.time.max.ms</code> (30 s) behind is kicked out of the ISR until it catches up.</p>
      </div>
      ${stage("replicas", "Copies on three brokers", "press 💥 to break things")}
    </div>

    ${eli5(`<p>You write your homework in your notebook (the <b>leader</b>). Two friends copy every line you write into their notebooks (the <b>followers</b>). If you spill juice on yours, one friend's notebook becomes the new main one, and nothing is lost. Friends who are copying fast enough are "in sync". A friend who wandered off to play isn't, until they catch up.</p>`, "📓")}

    <div class="block">
      <h3 class="block-title">✅ acks: when is a write "done"?</h3>
      <p>The producer setting <code>acks</code> decides how many copies must have the record before the leader says "got it".</p>
      ${tabs([
        { label: "acks=0", html: `<p>🙈 Fire and forget. The producer doesn't wait at all. Fastest, but if the broker never got it, you'll never know.</p>${KF.bars([{ label: "speed", v: 100, c: "var(--green)" }, { label: "safety", v: 10, c: "var(--red)" }])}<p>Use for: metrics where losing a few points is fine.</p>` },
        { label: "acks=1", html: `<p>👍 The leader wrote it to its own log. If the leader dies before followers copy it, it's <b>lost</b>.</p>${KF.bars([{ label: "speed", v: 75, c: "var(--green)" }, { label: "safety", v: 50, c: "var(--orange)" }])}<p>Was the default before Kafka 3.0.</p>` },
        { label: "acks=all (-1)", html: `<p>🛡️ The leader waits until <b>all in-sync replicas</b> have it. Combined with <code>min.insync.replicas=2</code>, at least 2 brokers have every acknowledged record.</p>${KF.bars([{ label: "speed", v: 60, c: "var(--green)" }, { label: "safety", v: 100, c: "var(--green)" }])}<p><b>Default since Kafka 3.0</b> (together with idempotence). Use this for anything that matters.</p>` },
      ])}
    </div>

    <div class="block">
      <h3 class="block-title">👣 Step through a write with acks=all</h3>
      ${stepper({
        title: "RF=3, min.insync.replicas=2",
        steps: [
          { note: "Partition <code>orders-0</code>: leader on broker 1, followers on 2 and 3. All in sync, HW = 3.", log: { rows: [{ label: "B1 ⭐", c: "var(--n-yellow)", cells: ["a", "b", "c"], marks: [{ at: 3, mid: true, text: "HW", c: "var(--orange)" }] }, { label: "B2", cells: ["a", "b", "c"] }, { label: "B3", cells: ["a", "b", "c"] }], arrow: false, minW: 360 } },
          { note: "The producer sends <b>d</b>. The leader appends it at offset 3. Not acknowledged yet; HW still 3, so consumers can't see <b>d</b>.", log: { rows: [{ label: "B1 ⭐", c: "var(--n-yellow)", cells: ["a", "b", "c", { v: "d", hot: true }], marks: [{ at: 3, mid: true, text: "HW", c: "var(--orange)" }] }, { label: "B2", cells: ["a", "b", "c"] }, { label: "B3", cells: ["a", "b", "c"] }], arrow: false, minW: 360 } },
          { note: "Followers fetch from the leader and append <b>d</b>. Their next fetch tells the leader how far they've got.", log: { rows: [{ label: "B1 ⭐", c: "var(--n-yellow)", cells: ["a", "b", "c", "d"], marks: [{ at: 3, mid: true, text: "HW", c: "var(--orange)" }] }, { label: "B2", cells: ["a", "b", "c", { v: "d", hot: true }] }, { label: "B3", cells: ["a", "b", "c", { v: "d", hot: true }] }], arrow: false, minW: 360 } },
          { note: "All ISR members have <b>d</b>: the leader moves the <b>high watermark</b> to 4 and sends the ack ✅ to the producer. Consumers can now read <b>d</b>.", log: { rows: [{ label: "B1 ⭐", c: "var(--n-yellow)", cells: ["a", "b", "c", { v: "d", c: "var(--n-green)" }], marks: [{ at: 4, mid: true, text: "HW", c: "var(--orange)" }] }, { label: "B2", cells: ["a", "b", "c", { v: "d", c: "var(--n-green)" }] }, { label: "B3", cells: ["a", "b", "c", { v: "d", c: "var(--n-green)" }] }], arrow: false, minW: 360 } },
          { note: "💥 Broker 1 dies. The controller picks a new leader <b>from the ISR</b> (broker 2). It has everything up to the HW, so <b>no acknowledged record is lost</b>. Producers and consumers refresh metadata and carry on within seconds.", log: { rows: [{ label: "B1 💀", c: "var(--n-red)", cells: [{ v: "a", dim: true }, { v: "b", dim: true }, { v: "c", dim: true }, { v: "d", dim: true }] }, { label: "B2 ⭐", c: "var(--n-yellow)", cells: ["a", "b", "c", "d"], marks: [{ at: 4, mid: true, text: "HW", c: "var(--orange)" }] }, { label: "B3", cells: ["a", "b", "c", "d"] }], arrow: false, minW: 360 } },
          { note: "If broker 3 also dies, only 1 in-sync replica is left, below <code>min.insync.replicas=2</code>. Writes with acks=all now <b>fail</b> with <code>NotEnoughReplicas</code>. Kafka chooses <b>safety over availability</b>: better to refuse writes than to accept ones that could be lost. Reads still work.", log: { rows: [{ label: "B1 💀", c: "var(--n-red)", cells: [{ v: "a", dim: true }, { v: "b", dim: true }, { v: "c", dim: true }, { v: "d", dim: true }] }, { label: "B2 ⭐", c: "var(--n-yellow)", cells: ["a", "b", "c", "d", { v: "✖", c: "var(--n-red)" }] }, { label: "B3 💀", c: "var(--n-red)", cells: [{ v: "a", dim: true }, { v: "b", dim: true }, { v: "c", dim: true }, { v: "d", dim: true }] }], arrow: false, minW: 360 } },
        ],
      })}
    </div>

    <div class="block">
      <h3 class="block-title">🧮 The magic numbers</h3>
      ${table(["RF", "min.insync.replicas", "Brokers you can lose and still WRITE", "…and still not lose acked data"], [
        ["1", "1", "0", "0 (one disk = all your data)"],
        ["2", "1", "1", "0: if the only in-sync copy dies, data is gone"],
        ["2", "2", "0", "1"],
        { cls: "hi-row", cells: ["3", "2", "1", "2 ✅ the classic production choice"] },
        ["5", "3", "2", "4 (very critical data)"],
      ])}
    </div>

    <div class="block">
      <h3 class="block-title">🎲 Unclean leader election</h3>
      <p>What if <b>every</b> in-sync replica is dead, and only an out-of-sync follower survives? Two choices:</p>
      <div class="grid g2">
        <div class="card c-top" style="border-top-color:var(--green)"><h4>🛡️ Wait (default)</h4><p><code>unclean.leader.election.enable=false</code>. The partition stays offline until an in-sync replica comes back. No data loss, but downtime.</p></div>
        <div class="card c-top" style="border-top-color:var(--red)"><h4>🎲 Elect the laggard</h4><p><code>=true</code>. The out-of-sync follower becomes leader. You're back online, but records it never copied are <b>gone forever</b>. Only for data where availability beats correctness.</p></div>
      </div>
      <p>Kafka also uses <b>leader epochs</b> (a counter that goes up with every new leader) so a returning old leader knows exactly which of its records to <b>truncate</b> rather than keep divergent data. And <b>preferred leader election</b> moves leadership back to the original broker after it recovers, to keep load balanced.</p>
    </div>

    <div class="block">
      <h3 class="block-title">🎯 Quick check</h3>
      ${quiz([
        { q: "RF=3, min.insync.replicas=2, acks=all. Two brokers holding the partition die. What happens to writes?", opts: ["They succeed with 1 copy", "They fail with NotEnoughReplicas until a replica returns", "They are queued in the broker"], ok: 1, why: "Only 1 ISR left < 2 required. Kafka refuses rather than risk losing data. (The producer will retry.)" },
        { q: "Which replicas can become leader in a clean election?", opts: ["Any replica", "Only replicas in the ISR"], ok: 1, why: "ISR members have everything up to the high watermark, so no acknowledged data is lost." },
        { q: "With acks=1, when can acknowledged data be lost?", opts: ["Never", "When the leader dies before followers copied the record"], ok: 1, why: "acks=1 only waits for the leader's own write." },
      ])}
    </div>

    ${recap([
      "Each partition has <b>RF</b> copies: one <b>leader</b> + followers that fetch from it.",
      "The <b>ISR</b> is the set of caught-up replicas; the <b>high watermark</b> marks what all of them have.",
      "<code>acks=all</code> + <code>min.insync.replicas=2</code> + RF=3 = lose one broker with no downtime and no data loss.",
      "Unclean election trades data loss for availability: keep it <b>off</b> unless you really mean it.",
    ])}
    `,
  });

  /* ================= KRaft ================= */
  KF.add({
    id: "kraft", part: "core", level: 3, minutes: 14,
    title: "The controller & KRaft",
    tag: "Who's alive, who leads what, which topics exist: the cluster's brain, and how Kafka replaced ZooKeeper.",
    html: () => `
    <div class="split">
      <div>
        <p>Someone has to keep the <b>cluster's map</b>: which brokers are alive, which topics and partitions exist, who leads each partition, what the ISR is, configs, ACLs. That someone is the <b>controller</b>.</p>
        <p>When a broker dies, the controller notices (missed heartbeats), picks new leaders from the ISR, and tells everyone. This is <b>metadata</b>, not your data: the controller never touches your events.</p>
        <div class="note purple"><h4>🗳️ KRaft = Kafka + Raft</h4><p>Since Kafka 4.0, the metadata is kept by a small group of <b>controller</b> nodes that agree with each other using the <b>Raft</b> consensus algorithm. The metadata itself is stored as… a Kafka log! (<code>__cluster_metadata</code>). Brokers just read that log to stay up to date.</p></div>
      </div>
      ${stage("kraft", "The controller council votes", "press a button")}
    </div>

    ${eli5(`<p>The school has a <b>council of 3 teachers</b> who keep the official list of which class is in which room. They write every change in their own council diary. Changes count only when <b>at least 2 of the 3</b> agree (a majority). If the head teacher is sick, the other two pick a new head and keep going. Classrooms (brokers) just read the council diary to know what's what.</p>`, "🏫")}

    <div class="block">
      <h3 class="block-title">🦓 The old way vs. the new way</h3>
      <div class="vs">
        <div class="card c-top" style="border-top-color:var(--orange)"><h4>Before: ZooKeeper (≤ 3.x)</h4><ul>
          <li>A <b>separate</b> system (Apache ZooKeeper) stored the metadata.</li>
          <li>One broker was elected controller and copied state from ZooKeeper.</li>
          <li>Two systems to deploy, secure, monitor and upgrade.</li>
          <li>Controller failover had to reload everything: slow with many partitions.</li>
          <li>Practical limit around ~200k partitions per cluster.</li>
        </ul></div>
        <div class="mid">→</div>
        <div class="card c-top" style="border-top-color:var(--green)"><h4>Now: KRaft (3.3+ prod-ready, only option in 4.0)</h4><ul>
          <li>Metadata lives in an internal Kafka log, replicated with Raft.</li>
          <li>Standby controllers already have the log in memory: failover in a blink.</li>
          <li>One system, one security model, one config style.</li>
          <li>Brokers get <b>deltas</b> instead of full reloads.</li>
          <li>Designed to scale to millions of partitions.</li>
        </ul></div>
      </div>
    </div>

    <div class="block">
      <h3 class="block-title">🏗️ Deployment shapes</h3>
      ${table(["Mode", "<code>process.roles</code>", "Use it for"], [
        ["Combined", "<code>broker,controller</code>", "Dev, tests, tiny clusters"],
        { cls: "hi-row", cells: ["Dedicated controllers", "<code>controller</code> on 3 (or 5) nodes, <code>broker</code> on the rest", "Production: controllers stay calm even when brokers are busy"] },
      ])}
      <p>Why 3 or 5 controllers? Raft needs a <b>majority</b> to agree. With 3 you survive 1 failure, with 5 you survive 2. An even number (4) adds cost without adding tolerance.</p>
      <div class="formula">controllers tolerated to fail = ⌊(n − 1) / 2⌋ → 3 ⇒ 1,  5 ⇒ 2</div>
      ${props`
        # a dedicated controller node
        process.roles=controller
        node.id=101
        controller.quorum.bootstrap.servers=ctl-1:9093,ctl-2:9093,ctl-3:9093
        listeners=CONTROLLER://0.0.0.0:9093
        controller.listener.names=CONTROLLER
        log.dirs=/data/kraft-metadata`}
      <p>Each cluster has a <b>cluster id</b>; you format storage once with <code>kafka-storage.sh format</code> before first start. Moving an old ZooKeeper cluster to KRaft is done on 3.x (3.9 is the bridge release) with a migration mode; then you upgrade to 4.x.</p>
    </div>

    <div class="block">
      <h3 class="block-title">🎯 Quick check</h3>
      ${quiz([
        { q: "Does Kafka 4.0 need ZooKeeper?", opts: ["Yes", "No, it only supports KRaft"], ok: 1, why: "ZooKeeper mode was removed in 4.0." },
        { q: "You run 3 controllers. How many can fail while the cluster can still change metadata?", opts: ["0", "1", "2"], ok: 1, why: "A majority (2 of 3) must be alive." },
        { q: "Does the controller sit in the path of every produce request?", opts: ["Yes", "No, it only manages metadata; clients write to partition leaders"], ok: 1, why: "The data path is client ↔ leader broker. The controller handles membership, leaders, topics, configs." },
      ])}
    </div>

    ${recap([
      "The <b>controller</b> manages metadata: brokers, topics, partition leaders, ISR, configs.",
      "<b>KRaft</b> stores metadata in an internal Raft-replicated log; ZooKeeper is gone in 4.0.",
      "Run <b>3 or 5 dedicated controllers</b> in production (majority must survive).",
      "Brokers follow the metadata log, so failover is fast.",
    ])}
    `,
  });
})();
