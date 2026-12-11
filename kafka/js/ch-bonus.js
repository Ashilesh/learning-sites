/* Bonus — cheatsheet, glossary, final-quiz, next-steps */
(function () {
  const { stage, eli5, tabs, table, quiz, recap } = KF;

  /* ================= Cheat sheet ================= */
  KF.add({
    id: "cheatsheet", part: "bonus", level: 0, minutes: 8,
    title: "Cheat sheet",
    tag: "The commands, configs and formulas you'll reach for every week, on one page.",
    html: () => `
    <div class="grid g2">
      <div class="card"><h4>🧠 Kafka in 8 lines</h4><ul>
        <li><b>Topic</b> = named stream, split into <b>partitions</b> (append-only logs).</li>
        <li><b>Offset</b> = position in a partition; consumers commit the <b>next</b> one to read.</li>
        <li><b>Key</b> → partition (murmur2 % N): same key, same partition, in order.</li>
        <li>Each partition: 1 <b>leader</b> + followers; <b>ISR</b> = caught-up replicas.</li>
        <li><b>Consumer group</b>: one partition → one member; groups are independent.</li>
        <li>Reading doesn't delete; <b>retention</b> or <b>compaction</b> does.</li>
        <li><b>KRaft</b> controllers manage metadata (no ZooKeeper in 4.x).</li>
        <li>Durable: <code>acks=all</code>, idempotence, RF=3, <code>min.insync.replicas=2</code>.</li>
      </ul></div>
      <div class="card"><h4>🧮 Formulas</h4>
        <div class="formula">partitions ≥ max(T ÷ p, T ÷ c)</div>
        <div class="formula">lag = log end offset − committed offset</div>
        <div class="formula">disk ≈ MB/s × retention s × RF × 1.3</div>
        <div class="formula">net out ≈ in × ((RF − 1) + groups)</div>
        <div class="formula">KRaft failures tolerated = ⌊(n − 1)/2⌋</div>
      </div>
    </div>

    <div class="block">
      <h3 class="block-title">⌨️ CLI</h3>
      ${sh`
        # topics
        $ kafka-topics.sh --bootstrap-server B --create --topic T --partitions 12 --replication-factor 3
        $ kafka-topics.sh --bootstrap-server B --describe --topic T
        $ kafka-topics.sh --bootstrap-server B --alter --topic T --partitions 24        # only up!
        $ kafka-topics.sh --bootstrap-server B --list

        # produce / consume
        $ kafka-console-producer.sh --bootstrap-server B --topic T --property parse.key=true --property key.separator=:
        $ kafka-console-consumer.sh --bootstrap-server B --topic T --from-beginning --group G --property print.key=true

        # groups, lag, rewind
        $ kafka-consumer-groups.sh --bootstrap-server B --list
        $ kafka-consumer-groups.sh --bootstrap-server B --describe --group G
        $ kafka-consumer-groups.sh --bootstrap-server B --group G --topic T --reset-offsets --to-earliest --execute

        # configs
        $ kafka-configs.sh --bootstrap-server B --entity-type topics --entity-name T --alter --add-config retention.ms=86400000
        $ kafka-configs.sh --bootstrap-server B --entity-type topics --entity-name T --describe

        # cluster
        $ kafka-metadata-quorum.sh --bootstrap-server B describe --status
        $ kafka-reassign-partitions.sh --bootstrap-server B --reassignment-json-file plan.json --execute --throttle 50000000
        $ kafka-acls.sh --bootstrap-server B --add --allow-principal User:app --operation Read --topic T --group G`}
    </div>

    <div class="block">
      <h3 class="block-title">⚙️ Configs worth knowing</h3>
      ${tabs([
        { label: "Producer", html: table(["Config", "Default", "Tip"], [
          ["<code>acks</code>", "all", "Keep it"], ["<code>enable.idempotence</code>", "true", "Keep it"], ["<code>linger.ms</code>", "5", "10-100 for throughput"], ["<code>batch.size</code>", "16384", "64-256 KB for throughput"], ["<code>compression.type</code>", "none", "zstd or lz4"], ["<code>delivery.timeout.ms</code>", "120000", "Total time to try"], ["<code>max.in.flight.requests.per.connection</code>", "5", "≤ 5 with idempotence"], ["<code>buffer.memory</code>", "33554432", "Raise for many partitions"], ["<code>transactional.id</code>", "—", "Enables transactions"],
        ]) },
        { label: "Consumer", html: table(["Config", "Default", "Tip"], [
          ["<code>group.id</code>", "—", "One per application"], ["<code>enable.auto.commit</code>", "true", "False for precise control"], ["<code>auto.offset.reset</code>", "latest", "earliest for most business apps"], ["<code>max.poll.records</code>", "500", "Lower if processing is slow"], ["<code>max.poll.interval.ms</code>", "300000", "Max gap between polls"], ["<code>session.timeout.ms</code>", "45000", "Heartbeat deadline"], ["<code>isolation.level</code>", "read_uncommitted", "read_committed with transactions"], ["<code>partition.assignment.strategy</code>", "Range, CooperativeSticky", "Cooperative sticky"], ["<code>group.protocol</code>", "classic", "consumer = KIP-848"], ["<code>group.instance.id</code>", "—", "Static membership"],
        ]) },
        { label: "Topic / broker", html: table(["Config", "Default", "Tip"], [
          ["<code>replication.factor</code>", "(cluster default)", "3"], ["<code>min.insync.replicas</code>", "1", "2"], ["<code>unclean.leader.election.enable</code>", "false", "Keep false"], ["<code>cleanup.policy</code>", "delete", "compact for state"], ["<code>retention.ms</code>", "604800000 (7 d)", "-1 = forever"], ["<code>retention.bytes</code>", "-1", "Per partition"], ["<code>segment.bytes</code>", "1 GiB", ""], ["<code>message.max.bytes</code>", "~1 MB", "Raise with care"], ["<code>auto.create.topics.enable</code>", "true", "false in prod"], ["<code>broker.rack</code>", "—", "Set to the zone"],
        ]) },
      ])}
    </div>
    `,
  });

  /* ================= Glossary ================= */
  const G = [
    ["acks", "Producer setting: how many replicas must confirm a write (0, 1, all)."],
    ["ACL", "Access Control List: who may do what on which topic/group."],
    ["Active segment", "The newest segment file of a partition; the only one being written."],
    ["Assignor", "Algorithm that shares partitions among group members (range, round-robin, sticky, cooperative-sticky)."],
    ["Avro", "Compact binary data format with schemas; popular with Kafka."],
    ["Batch", "A group of records for one partition sent and stored together."],
    ["Bootstrap servers", "The initial broker addresses a client uses to discover the cluster."],
    ["Broker", "A Kafka server that stores partitions and serves clients."],
    ["CDC", "Change Data Capture: turning database changes into events (e.g. Debezium)."],
    ["Claim check", "Store a big payload elsewhere and send only a reference through Kafka."],
    ["Cleanup policy", "How a topic removes old data: delete, compact, or both."],
    ["Cluster", "A set of brokers (and controllers) working together."],
    ["Commit (offset)", "Saving a consumer group's position: the next offset to read."],
    ["Compaction", "Keeping only the latest record per key in a topic."],
    ["Connect", "Kafka Connect: framework running source/sink connectors."],
    ["Consumer", "An application that reads records from Kafka."],
    ["Consumer group", "Consumers sharing a group.id; each partition goes to one member."],
    ["Controller", "Manages cluster metadata and partition leadership (KRaft quorum)."],
    ["Cooperative rebalancing", "Incremental rebalance that only moves partitions that change owner."],
    ["CQRS", "Separate write model from read models built from events."],
    ["Debezium", "Open-source CDC connectors for Kafka Connect."],
    ["DLQ", "Dead Letter Queue: a topic for records that couldn't be processed."],
    ["Event", "A record of something that happened; immutable fact."],
    ["Event sourcing", "Storing state as a sequence of events instead of current values."],
    ["Exactly-once (EOS)", "Effects happen once despite retries; via idempotence + transactions."],
    ["Fan-out", "Many independent consumers reading the same data."],
    ["Fetch", "The request consumers (and followers) use to read records."],
    ["Follower", "A replica that copies a partition from its leader."],
    ["Follower fetching", "Consumers reading from a nearby follower replica (client.rack)."],
    ["GlobalKTable", "Kafka Streams table fully replicated to every instance."],
    ["Grace period", "How long a window accepts late events."],
    ["Group coordinator", "The broker managing a consumer group's membership and offsets."],
    ["Headers", "Key-value metadata attached to a record."],
    ["High watermark", "Offset up to which records are replicated to all ISR; visible to consumers."],
    ["Hot partition", "A partition receiving far more traffic than others (key skew)."],
    ["Idempotent producer", "Producer that dedupes its own retries via producer id + sequence numbers."],
    ["Idempotent consumer", "Processing that gives the same result if a record is handled twice."],
    ["ISR", "In-Sync Replicas: replicas fully caught up with the leader."],
    ["Key", "Optional record field that decides the partition."],
    ["KIP", "Kafka Improvement Proposal: how features are designed and agreed."],
    ["KRaft", "Kafka's built-in Raft-based metadata quorum, replacing ZooKeeper."],
    ["KStream", "Kafka Streams abstraction of an event stream."],
    ["KTable", "Kafka Streams abstraction of a changelog as a table (latest per key)."],
    ["ksqlDB", "Streaming SQL engine built on Kafka Streams."],
    ["Lag", "How far a consumer group is behind the end of a partition."],
    ["Leader", "The replica of a partition that handles reads and writes."],
    ["Leader epoch", "Counter incremented on each leader change; used to truncate divergent logs."],
    ["LEO", "Log End Offset: the offset the next record will get."],
    ["linger.ms", "How long the producer waits to fill a batch."],
    ["Log", "Append-only, ordered sequence of records."],
    ["LSO", "Last Stable Offset: limit for read_committed consumers (before open transactions)."],
    ["MirrorMaker 2", "Connect-based tool to replicate topics between clusters."],
    ["min.insync.replicas", "Minimum ISR size for acks=all writes to succeed."],
    ["Offset", "Sequential id of a record within a partition."],
    ["Outbox pattern", "Write events to a DB table in the same transaction; CDC publishes them."],
    ["Page cache", "OS memory cache of files that Kafka relies on for fast reads."],
    ["Partition", "One ordered log; topics are split into partitions."],
    ["Partitioner", "Producer component that chooses the partition for a record."],
    ["Poison pill", "A record a consumer can never process successfully."],
    ["Poll loop", "Consumer pattern: repeatedly call poll(), process, commit."],
    ["Producer", "An application that writes records to Kafka."],
    ["Protobuf", "Google's binary serialization format; supported by schema registries."],
    ["Purgatory", "Broker waiting room for requests that can't complete yet."],
    ["Quota", "Limit on a client's bandwidth or request time."],
    ["Rebalance", "Reassigning partitions among consumer group members."],
    ["Record", "A single message: key, value, timestamp, headers."],
    ["Replica", "A copy of a partition on a broker."],
    ["Replication factor", "Number of copies of each partition."],
    ["Retention", "How long (or how much) data a topic keeps."],
    ["Saga", "Multi-step business process across services with compensating actions."],
    ["SASL", "Authentication framework (SCRAM, OAUTHBEARER, GSSAPI, PLAIN)."],
    ["Schema Registry", "Service storing schemas and checking compatibility."],
    ["Segment", "One file chunk of a partition's log."],
    ["Serializer", "Turns objects into bytes (and deserializer back)."],
    ["Share group", "Queue-style consumer group (KIP-932): many consumers per partition, per-record acks."],
    ["SMT", "Single Message Transform in Kafka Connect."],
    ["State store", "Local storage (RocksDB) for Kafka Streams stateful operations."],
    ["Static membership", "group.instance.id: restart without triggering a rebalance."],
    ["Sticky partitioner", "Fills one partition's batch at a time for keyless records."],
    ["Stream-table duality", "A table is an aggregated stream; a stream is a table's changelog."],
    ["Tiered storage", "Moving old segments to object storage (KIP-405)."],
    ["TLS", "Encryption for traffic between clients and brokers."],
    ["Tombstone", "A record with a null value that deletes a key in a compacted topic."],
    ["Topic", "A named stream of records."],
    ["Transaction", "Atomic writes across partitions plus offset commits."],
    ["Transactional id", "Stable producer name enabling transactions and zombie fencing."],
    ["Watermark", "A stream processor's notion of how far event time has progressed."],
    ["Window", "A time slice for aggregations: tumbling, hopping, sliding, session."],
    ["Zero-copy", "Sending file data to the network without copying through the app (sendfile)."],
    ["ZooKeeper", "Old external metadata store; removed in Kafka 4.0."],
  ];
  KF.add({
    id: "glossary", part: "bonus", level: 0, minutes: 5,
    title: "Glossary",
    tag: `${G.length} Kafka words, explained in one line each. Type to filter.`,
    html: () => `
    <input class="search" type="search" placeholder="🔎 Search: offset, ISR, tombstone…" data-search="#gl" aria-label="Filter glossary">
    <div class="gloss" id="gl">${G.map(([t, d]) => `<div><b>${t}</b><p>${d}</p></div>`).join("")}</div>
    `,
  });

  /* ================= Final quiz ================= */
  KF.add({
    id: "final-quiz", part: "bonus", level: 0, minutes: 15,
    title: "The big Kafka quiz",
    tag: "20 questions from every part of the book. Score 14+ and you really know Kafka.",
    html: () => `
    ${quiz([
      { q: "What is Kafka, at its core?", opts: ["A database with SQL", "A distributed, replicated, append-only log", "An HTTP load balancer"], ok: 1, why: "Everything else (topics, consumers, streams) is built on the partitioned log." },
      { q: "Ordering in Kafka is guaranteed…", opts: ["Across the whole topic", "Within a partition", "Never"], ok: 1, why: "Use keys to keep related events in one partition." },
      { q: "Which decides the partition of a keyed record by default?", opts: ["Round robin", "Hash of the key modulo partition count", "The broker with the least load"], ok: 1, why: "murmur2(key) % numPartitions." },
      { q: "A consumer reads a record. Is it deleted?", opts: ["Yes", "No, retention/compaction removes data, not reading"], ok: 1, why: "That's why replay and fan-out work." },
      { q: "10 partitions, 12 consumers in one group: how many idle?", opts: ["0", "2", "10"], ok: 1, why: "One partition per consumer within a group." },
      { q: "RF=3, min.insync.replicas=2, acks=all. How many brokers can fail with writes still succeeding?", opts: ["0", "1", "2"], ok: 1, why: "2 in-sync replicas must remain." },
      { q: "What does the high watermark mark?", opts: ["The newest record on the leader", "The end of the replicated (committed) part of the log, visible to consumers", "The oldest record"], ok: 1, why: "Consumers read only below the HW." },
      { q: "Kafka 4.0 stores cluster metadata in…", opts: ["ZooKeeper", "KRaft controllers (a Raft-replicated metadata log)", "A SQL database"], ok: 1, why: "ZooKeeper was removed in 4.0." },
      { q: "Committing offsets after processing gives…", opts: ["At-most-once", "At-least-once", "Exactly-once"], ok: 1, why: "Crash before commit → reprocess." },
      { q: "The idempotent producer prevents…", opts: ["All duplicates everywhere", "Duplicates from its own retries", "Data loss on disk failure"], ok: 1, why: "PID + sequence numbers per partition." },
      { q: "Which makes consume-transform-produce exactly-once inside Kafka?", opts: ["Auto-commit", "Transactions with sendOffsetsToTransaction + read_committed", "acks=0"], ok: 1, why: "Outputs and offsets commit atomically." },
      { q: "How do you delete a key from a compacted topic?", opts: ["Write a tombstone (null value)", "Set retention.ms=0", "Restart the broker"], ok: 0, why: "The cleaner removes earlier values, then the tombstone later." },
      { q: "Why is Kafka fast?", opts: ["It keeps everything only in RAM", "Sequential I/O, page cache, zero-copy, batching, compression, partitions", "It skips writing to disk"], ok: 1, why: "It works with the OS and hardware, not against them." },
      { q: "Schema compatibility BACKWARD means…", opts: ["Old readers can read new data", "New readers can read data written with the previous schema", "No checks"], ok: 1, why: "Upgrade consumers first." },
      { q: "A Kafka Connect sink connector…", opts: ["Writes data from Kafka into another system", "Reads a database into Kafka", "Is a broker plugin"], ok: 0, why: "Sources bring data in; sinks push it out." },
      { q: "A tumbling window is…", opts: ["Fixed-size, non-overlapping", "Overlapping", "Based on inactivity gaps"], ok: 0, why: "Hopping overlaps; session uses gaps." },
      { q: "Biggest difference between Kafka and SQS?", opts: ["SQS is faster", "Kafka keeps data for replay by many groups; SQS deletes messages once processed", "Kafka can't scale"], ok: 1, why: "Log vs queue." },
      { q: "Best way to publish an event and update your DB consistently?", opts: ["Dual write and hope", "Transactional outbox + CDC", "Write to Kafka from a DB trigger over HTTP"], ok: 1, why: "One local transaction; CDC publishes." },
      { q: "Most important broker alert?", opts: ["CPU at 20%", "UnderReplicatedPartitions > 0 / offline partitions > 0", "Many topics"], ok: 1, why: "They mean data is at risk or unavailable." },
      { q: "A consumer takes too long between polls. What happens?", opts: ["Nothing", "It exceeds max.poll.interval.ms, leaves the group and triggers a rebalance", "The broker deletes its data"], ok: 1, why: "Lower max.poll.records or speed up processing." },
    ])}
    `,
  });

  /* ================= Next steps ================= */
  KF.add({
    id: "next-steps", part: "bonus", level: 0, minutes: 6,
    title: "Where to go next",
    tag: "A learning roadmap and the best books, docs and talks to keep going.",
    html: () => `
    <div class="block">
      <h3 class="block-title">🗺️ Your roadmap</h3>
      <div class="map">
        <a href="#/hands-on" style="background:var(--n-green)"><b>1 · Play</b><span>Run Kafka in Docker, produce and consume with keys and groups, break things on purpose.</span></a>
        <a href="#/producers" style="background:var(--n-yellow)"><b>2 · Build</b><span>Write a real producer and consumer in your language with manual commits, a DLQ and a schema.</span></a>
        <a href="#/streams" style="background:var(--n-blue)"><b>3 · Process</b><span>A Kafka Streams or Flink job with a window and a join. Add a Connect sink to a database.</span></a>
        <a href="#/operations" style="background:var(--n-pink)"><b>4 · Operate</b><span>A 3-broker cluster (Docker or Strimzi) with monitoring; kill brokers and watch the metrics.</span></a>
        <a href="#/patterns" style="background:var(--n-purple)"><b>5 · Design</b><span>Model a real business flow with events, the outbox pattern and a saga.</span></a>
      </div>
    </div>

    <div class="block">
      <h3 class="block-title">📚 Read, watch, practise</h3>
      ${table(["Resource", "Why"], [
        ["<a href=\"https://kafka.apache.org/documentation/\" target=\"_blank\" rel=\"noopener\">Apache Kafka documentation</a>", "The official reference: design, configs, operations."],
        ["<i>The Log: What every software engineer should know about real-time data's unifying abstraction</i> (Jay Kreps, 2013)", "The essay that explains the idea behind Kafka."],
        ["<i>Kafka: The Definitive Guide</i> (O'Reilly, 2nd ed.)", "The classic book, by people who built and run Kafka."],
        ["<i>Designing Data-Intensive Applications</i> (Martin Kleppmann)", "The chapters on logs and stream processing are gold."],
        ["<i>Designing Event-Driven Systems</i> (Ben Stopford)", "Patterns for event-driven microservices with Kafka."],
        ["<a href=\"https://developer.confluent.io/\" target=\"_blank\" rel=\"noopener\">Confluent Developer</a>", "Free courses and tutorials on Kafka, Streams, Connect and Flink."],
        ["<a href=\"https://cwiki.apache.org/confluence/display/KAFKA/Kafka+Improvement+Proposals\" target=\"_blank\" rel=\"noopener\">KIPs</a>", "Read the proposals to understand why features work the way they do."],
        ["<a href=\"https://strimzi.io/\" target=\"_blank\" rel=\"noopener\">Strimzi</a>", "Run Kafka on Kubernetes the operator way."],
      ])}
    </div>

    <div class="note pink"><h4>🎉 You made it!</h4><p>You now know what Kafka is, how every piece works, how to use it well, when <b>not</b> to use it, and how real companies run it. Go build something that streams. 📮</p></div>
    `,
  });
})();
