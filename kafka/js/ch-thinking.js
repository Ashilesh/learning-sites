/* Part 8 · Thinking in Kafka — best-practices, design-decisions, internals */
(function () {
  const { stage, eli5, flips, tabs, table, quiz, recap, term, steps, stepper, dodont } = KF;
  const L = KF.log;

  /* ================= Best practices ================= */
  KF.add({
    id: "best-practices", part: "thinking", level: 3, minutes: 20,
    title: "Best practices & anti-patterns",
    tag: "Checklists for producers, consumers, topics, operations and security, and the mistakes everyone makes once.",
    html: () => `
    <div class="split">
      <div>
        <p>Everything in this book, boiled down to rules you can pin above your desk. Tick them off for your own system; your progress is saved on this device.</p>
        <div class="note pink"><h4>🥇 The golden rules</h4><ol style="margin:0">
          <li>Pick <b>keys</b> for the order you need.</li>
          <li><code>acks=all</code>, idempotence, RF=3, <code>min.insync.replicas=2</code>.</li>
          <li>Commit <b>after</b> processing; make processing <b>idempotent</b>.</li>
          <li>Use <b>schemas</b> with compatibility checks.</li>
          <li><b>Monitor lag</b> and under-replicated partitions.</li>
        </ol></div>
      </div>
      ${stage("goodbad", "Good belt vs bad belt", "press a button")}
    </div>

    <div class="block">
      <h3 class="block-title">✍️ Producers</h3>
      ${dodont([
        "Keep <code>acks=all</code> and <code>enable.idempotence=true</code> (the defaults since 3.0)",
        "Send asynchronously with a <b>callback</b>; handle and alert on errors",
        "Tune <code>linger.ms</code>, <code>batch.size</code>, <code>compression.type=zstd/lz4</code> for throughput",
        "Reuse one producer per app (it's thread-safe); <code>close()</code> on shutdown",
        "Use the outbox pattern when a DB write and an event must agree",
        "Add useful headers: trace id, source, schema/event version",
      ], [
        "Call <code>send().get()</code> for every record in a hot path",
        "Create a new producer per request",
        "Ignore the callback's exception (\"fire and forget\" by accident)",
        "Put 20 MB blobs in records (use claim-check)",
        "Use a low-variety key like <code>country</code> or a constant",
      ])}
    </div>

    <div class="block">
      <h3 class="block-title">📖 Consumers</h3>
      ${dodont([
        "Commit after processing; with async work, commit only what's finished",
        "Make handlers <b>idempotent</b> (upserts, dedupe by event id)",
        "Handle poison pills: DLQ with context headers",
        "Use cooperative-sticky, static membership or the KIP-848 protocol",
        "Size <code>max.poll.records</code> so a batch finishes well within <code>max.poll.interval.ms</code>",
        "Close consumers cleanly so the group rebalances fast",
      ], [
        "Share a <code>KafkaConsumer</code> between threads",
        "Hand records to a thread pool with auto-commit on (silent data loss on crash)",
        "Run more consumers than partitions and expect a speed-up",
        "Do slow blocking calls without timeouts inside the poll loop",
        "Let one bad record crash-loop the consumer",
      ])}
    </div>

    <div class="block">
      <h3 class="block-title">🗂️ Topics & data</h3>
      ${dodont([
        "Turn off <code>auto.create.topics.enable</code>; manage topics as code",
        "Naming convention + owner for every topic",
        "Register schemas; choose a compatibility mode; review changes",
        "Choose retention/compaction deliberately per topic",
        "Size partitions with growth headroom",
      ], [
        "Thousands of partitions \"just in case\"",
        "One giant topic for everything in the company",
        "Breaking schema changes without a plan",
        "Using a topic as a database you query by random fields",
      ])}
    </div>

    <div class="block">
      <h3 class="block-title">🛠️ Operations & security</h3>
      ${dodont([
        "3 zones, rack awareness, 3+ brokers, 3 or 5 dedicated KRaft controllers",
        "Alert on URP, under-min-ISR, offline partitions, controller count, disk, lag",
        "Roll changes one broker at a time; practise failovers",
        "TLS + authentication + ACLs with least privilege; quotas for noisy clients",
        "Capacity plan for disk, network and partitions with headroom",
      ], [
        "Run production on PLAINTEXT with no ACLs",
        "Turn on unclean leader election to \"fix\" an outage without understanding the data loss",
        "Give the JVM all the RAM",
        "Upgrade everything at once",
      ])}
    </div>

    <div class="block">
      <h3 class="block-title">🙈 Anti-patterns (tap to flip)</h3>
      ${flips([
        { e: "🗃️", t: "Kafka as a database", c: "var(--n-red)", back: "<p>Kafka is great at <b>replaying</b> and at <b>latest-per-key</b> (compaction), but it has no secondary indexes or ad-hoc queries. Stream data <b>into</b> a database or search index for queries.</p>" },
        { e: "📞", t: "RPC over Kafka everywhere", c: "var(--n-orange)", back: "<p>Request/reply over topics for every call adds latency and complexity. Use HTTP/gRPC for synchronous questions; events for facts.</p>" },
        { e: "🐘", t: "Giant messages", c: "var(--n-yellow)", back: "<p>Multi-MB records hurt batching, memory and latency for everyone. Store blobs elsewhere; send references.</p>" },
        { e: "🍝", t: "Partition explosion", c: "var(--n-pink)", back: "<p>Thousands of topics with 50 partitions each for tiny traffic: more memory, slower recovery, bigger bills. Start small; measure.</p>" },
        { e: "🤞", t: "Hoping for global order", c: "var(--n-blue)", back: "<p>Kafka orders per partition. If your logic needs order, make it per <b>key</b>, or accept a single partition's limits.</p>" },
        { e: "😴", t: "Nobody watches lag", c: "var(--n-purple)", back: "<p>A consumer silently stuck for 3 days, discovered when retention deletes data it never read. Alert on lag (and on lag age).</p>" },
      ])}
    </div>

    <div class="block">
      <h3 class="block-title">✅ Production readiness checklist</h3>
      ${KF.checklist("prod-ready", [
        "Durable producer settings (acks=all, idempotence) and error callbacks",
        "RF=3, min.insync.replicas=2, unclean election off, rack awareness",
        "Consumers commit after processing and are idempotent",
        "DLQ / retry strategy for every consumer",
        "Schemas + compatibility checks in CI",
        "Topics managed as code with owners and naming rules",
        "TLS, authentication and ACLs; secrets outside config files",
        "Dashboards + alerts: URP, under-min-ISR, offline, controller, disk, lag",
        "Capacity plan written down (disk, network, partitions)",
        "Runbooks + a tested broker/zone/region failover",
      ])}
    </div>

    ${recap([
      "Golden rules: keys for order, durable settings, commit after processing, schemas, monitoring.",
      "Avoid: Kafka-as-DB, RPC everywhere, giant messages, partition explosions, unwatched lag.",
      "Use the checklists before you go live.",
    ])}
    `,
  });

  /* ================= Design decisions ================= */
  KF.add({
    id: "design-decisions", part: "thinking", level: 4, minutes: 18,
    title: "Why Kafka is built this way",
    tag: "The big design choices behind Kafka, what they buy, and what they cost.",
    html: () => `
    <div class="split">
      <div>
        <p>Kafka's creators made a handful of bold choices that go against "classic" messaging systems. Understanding them helps you predict how Kafka will behave and when it's the wrong tool.</p>
        <p>Every choice is a <b>trade-off</b>: you get something great, and you pay something for it.</p>
      </div>
      ${stage("scale", "Every choice is a trade-off", "tap a decision")}
    </div>

    <div class="block">
      <h3 class="block-title">⚖️ The decisions</h3>
      ${table(["Decision", "What you get 👍", "What it costs 👎"], [
        ["📔 <b>A log, not a queue</b>", "Replay, many independent readers, simple storage, stream-table duality", "No per-message routing, priority or delete-on-ack"],
        ["🧲 <b>Pull, not push</b>", "Consumers set their own pace; natural batching; no flooding", "Consumers must poll (long-poll waits hide most of the cost)"],
        ["🤖 <b>Dumb broker, smart client</b>", "Brokers track offsets per group, not per message: cheap and scalable", "Clients are complex (partitioning, batching, rebalancing)"],
        ["🧱 <b>Partition = unit of order & parallelism</b>", "Linear scaling; strong order per key", "No global order; partition count is hard to change"],
        ["🧠 <b>OS page cache, not an app cache</b>", "No double caching, warm cache after restarts, small JVM heap", "Performance depends on OS tuning and free RAM"],
        ["📼 <b>Immutable, append-only segments</b>", "Sequential I/O, easy replication, cheap deletion", "Updates/deletes are new records (tombstones, compaction)"],
        ["👯 <b>ISR replication, not majority quorum</b>", "f+1 replicas tolerate f failures (a majority quorum needs 2f+1)", "Needs min.insync.replicas to bound loss; a controller decides leaders"],
        ["🗳️ <b>KRaft for metadata</b>", "One system; fast failover; millions of partitions", "Metadata itself uses majority quorum: run 3 or 5 controllers"],
        ["📦 <b>Batching everywhere</b>", "Huge throughput", "A few ms of latency added on purpose"],
      ])}
    </div>

    <div class="block">
      <h3 class="block-title">👯 ISR vs majority quorum, in numbers</h3>
      <div class="grid g2">
        <div class="card c-top" style="border-top-color:var(--orange)"><h4>Majority quorum (Raft, Paxos)</h4><p>A write counts when a <b>majority</b> has it. To survive <b>f</b> failures you need <b>2f + 1</b> copies: 3 copies → survive 1; 5 → survive 2.</p></div>
        <div class="card c-top" style="border-top-color:var(--green)"><h4>Kafka's ISR</h4><p>A write counts when <b>all in-sync replicas</b> have it, and the ISR can shrink when a replica is slow or dead. Any ISR member can become leader with no loss. To survive <b>f</b> failures you need only <b>f + 1</b> copies. Cheaper storage for data that's measured in petabytes.</p></div>
      </div>
      <p>The catch: if the ISR shrinks to just the leader and it then dies, you'd lose data. That's exactly what <code>min.insync.replicas</code> prevents: it refuses acks=all writes when too few replicas are in sync.</p>
    </div>

    <div class="block">
      <h3 class="block-title">🕰️ How Kafka evolved</h3>
      <div class="timeline">
        <div><b>0.8 (2013)</b><p>Replication arrives.</p></div>
        <div><b>0.9 (2015)</b><p>New consumer API; offsets stored in Kafka (<code>__consumer_offsets</code>); security (TLS, SASL, ACLs); Kafka Connect.</p></div>
        <div><b>0.10 (2016)</b><p>Kafka Streams; message timestamps.</p></div>
        <div><b>0.11 (2017)</b><p>Idempotent producer, transactions, record headers.</p></div>
        <div><b>1.0 / 2.x (2017-2021)</b><p>Incremental cooperative rebalancing, static membership, follower fetching, MirrorMaker 2, KRaft early access.</p></div>
        <div><b>3.x (2021-2024)</b><p>Idempotence & acks=all by default (3.0), KRaft production-ready (3.3), tiered storage production-ready (3.9), ZooKeeper deprecated.</p></div>
        <div><b>4.x (2025-)</b><p>KRaft only, Java 17 brokers, new consumer group protocol GA (KIP-848), share groups (queues) arriving, many old APIs removed.</p></div>
      </div>
      <p>Kafka changes through <b>KIPs</b> (Kafka Improvement Proposals): public design docs discussed and voted on by the community. Reading a KIP is the best way to understand <i>why</i> a feature works the way it does.</p>
    </div>

    ${recap([
      "Log not queue, pull not push, dumb broker, partition as unit, page cache, immutable segments.",
      "ISR replication: f+1 copies tolerate f failures, bounded by <code>min.insync.replicas</code>.",
      "KRaft brings metadata into Kafka itself with a Raft quorum.",
      "Features arrive via KIPs; 4.x is KRaft-only.",
    ])}
    `,
  });

  /* ================= Internals ================= */
  KF.add({
    id: "internals", part: "thinking", level: 4, minutes: 22,
    title: "Inside a broker",
    tag: "Threads, queues, purgatory, the wire protocol, coordinators and leader epochs: one request's full journey.",
    html: () => `
    <div class="split">
      <div>
        <p>Time to open the box. A broker is a JVM process with a carefully staged pipeline of threads, so that slow disks never block the network, and waiting requests never block threads.</p>
        ${term([
          ["Acceptor", "Accepts new TCP connections and hands them to network threads.", "var(--n-yellow)"],
          ["Network threads", "<code>num.network.threads</code>: read requests from sockets, write responses back.", "var(--n-blue)"],
          ["Request queue", "A shared queue between network and I/O threads.", "var(--n-pink)"],
          ["I/O (handler) threads", "<code>num.io.threads</code>: do the actual work (append to log, read log, metadata).", "var(--n-green)"],
          ["Purgatory", "A waiting room for requests that can't be answered yet.", "var(--n-purple)"],
        ])}
      </div>
      ${stage("brokerinside", "Inside a broker", "press Send")}
    </div>

    <div class="block">
      <h3 class="block-title">👣 A produce request's full journey (acks=all)</h3>
      ${stepper({
        title: "From producer.send() to the ack",
        steps: [
          { note: "1️⃣ The producer's sender thread packs batches for several partitions led by broker 1 into <b>one ProduceRequest</b> and writes it to the TCP connection. Every request has a header: <code>api_key</code> (Produce = 0), <code>api_version</code>, <code>correlation_id</code>, <code>client_id</code>." },
          { note: "2️⃣ A <b>network thread</b> reads the bytes, builds the request object and puts it on the <b>request queue</b>. It goes straight back to serving sockets." },
          { note: "3️⃣ An <b>I/O thread</b> picks it up, checks ACLs and quotas, validates the batches (CRC, idempotent sequence numbers) and <b>appends</b> them to each partition's active segment (into the page cache).", log: { rows: [{ label: "orders-0", cells: ["…", "…", { v: "new", hot: true, c: "var(--n-green)" }], offsets: false }], offsets: false, minW: 300 } },
          { note: "4️⃣ acks=all: the leader can't answer until followers have the data. Instead of blocking a thread, the request is parked in the <b>produce purgatory</b> (a timing wheel of delayed operations), with a timeout of <code>request.timeout.ms</code>." },
          { note: "5️⃣ Followers are already sending <b>FetchRequests</b> (incremental fetch sessions keep them small). They receive the new batch, append it, and their next fetch reports their new offset. The leader advances the <b>high watermark</b>." },
          { note: "6️⃣ HW passed the batch → the delayed produce in purgatory completes. The response goes back via the network thread, the producer callback fires ✅. Waiting consumer fetches in the <b>fetch purgatory</b> also wake up, since there's new data below the HW for them." },
        ],
      })}
    </div>

    <div class="block">
      <h3 class="block-title">🧾 The record batch on disk (format v2)</h3>
      <figure class="sketch-box scroll-x">
        <svg class="sketch" viewBox="0 0 900 190" role="img" aria-label="Record batch header fields followed by compact records">
          ${[["baseOffset", 110, "f-yellow"], ["length", 70, "f-yellow"], ["leaderEpoch", 100, "f-orange"], ["magic=2", 76, "f-orange"], ["crc", 50, "f-red"], ["attributes", 90, "f-blue"], ["lastOffsetΔ", 96, "f-blue"], ["timestamps", 96, "f-green"], ["producerId / epoch / seq", 190, "f-purple"]].reduce((acc, [t, w, f]) => { acc.s += `<rect x="${acc.x}" y="30" width="${w}" height="44" class="ink ${f}"/><text x="${acc.x + w / 2}" y="58" text-anchor="middle" class="small on-n">${t}</text>`; acc.x += w; return acc; }, { s: "", x: 10 }).s}
          <text x="450" y="22" text-anchor="middle" class="small">batch header: shared by every record inside</text>
          ${[0, 1, 2, 3, 4].map((i) => `<rect x="${60 + i * 160}" y="110" width="150" height="44" rx="8" class="ink f-card"/><text x="${135 + i * 160}" y="138" text-anchor="middle" class="small">record: Δoffset Δtime key val hdrs</text>`).join("")}
          <path d="M450 74 v 30" class="thin" marker-end="url(#arr)"/>
          <text x="450" y="180" text-anchor="middle" class="small">records store small varint deltas; the whole records section may be compressed</text>
        </svg>
      </figure>
      <p>Batch headers carry the producer id and sequence (idempotence), the leader epoch, compression and transactional flags. The broker usually writes the batch <b>exactly as received</b>, which is why compression and zero-copy work so well.</p>
    </div>

    <div class="block">
      <h3 class="block-title">🧑‍⚖️ Coordinators</h3>
      ${table(["Coordinator", "Chosen as", "Keeps"], [
        ["Group coordinator", "Leader of partition <code>hash(group.id) % 50</code> of <code>__consumer_offsets</code>", "Members, assignments, committed offsets"],
        ["Transaction coordinator", "Leader of partition <code>hash(transactional.id) % 50</code> of <code>__transaction_state</code>", "Transaction state, producer epochs, which partitions are involved"],
        ["Share coordinator (4.x)", "Leader of a partition of <code>__share_group_state</code>", "Per-record delivery state for share groups"],
        ["Controller (KRaft)", "Raft leader of the controller quorum", "All cluster metadata"],
      ])}
      <p>Because coordinators are just partition leaders, they move automatically with leader elections: no special failover machinery needed.</p>
    </div>

    <div class="block">
      <h3 class="block-title">🔁 Leader epochs: no diverging logs</h3>
      ${stepper({
        title: "How a returning leader cleans up after itself",
        steps: [
          { note: "Epoch 5: broker 1 leads. It appended <b>d</b> at offset 3, but crashed before broker 2 copied it (not acked, above the HW).", log: { rows: [{ label: "B1 (e5)", c: "var(--n-yellow)", cells: ["a", "b", "c", { v: "d", c: "var(--n-red)" }] }, { label: "B2", cells: ["a", "b", "c"] }], arrow: false, minW: 320 } },
          { note: "Broker 2 becomes leader with <b>epoch 6</b> and accepts new record <b>x</b> at offset 3.", log: { rows: [{ label: "B1 💀", c: "var(--n-red)", cells: [{ v: "a", dim: true }, { v: "b", dim: true }, { v: "c", dim: true }, { v: "d", dim: true }] }, { label: "B2 (e6)", c: "var(--n-yellow)", cells: ["a", "b", "c", { v: "x", c: "var(--n-green)" }] }], arrow: false, minW: 320 } },
          { note: "Broker 1 comes back as a follower and asks: \"where did epoch 5 end?\" (OffsetForLeaderEpoch). Answer: offset 3. So broker 1 <b>truncates</b> its log to offset 3, dropping <b>d</b>, then copies <b>x</b>. Both logs are identical again.", log: { rows: [{ label: "B1", cells: ["a", "b", "c", { v: "x", c: "var(--n-green)", hot: true }] }, { label: "B2 (e6)", c: "var(--n-yellow)", cells: ["a", "b", "c", { v: "x", c: "var(--n-green)" }] }], arrow: false, minW: 320 } },
        ],
      })}
    </div>

    ${recap([
      "Acceptor → network threads → request queue → I/O threads → purgatory for waiting requests.",
      "acks=all produces wait in purgatory until the high watermark passes them.",
      "Record batches (format v2) carry producer id/sequence, epoch and compression; stored as received.",
      "Group/transaction coordinators are leaders of internal-topic partitions; leader epochs keep replicas from diverging.",
    ])}
    `,
  });
})();
