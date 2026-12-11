# The Kafka Sketchbook — topic outline & build notes

Working file for building `kafka/`. Lists every chapter, what it covers, its 3D scene and
its interactive bits, plus how the site is put together. Keep the "Build status" list current.

Big metaphor used all through the book: **Kafka is a giant, shared, append-only notebook**
(a *log*). Writers (producers) add lines at the end; readers (consumers) keep a bookmark
(offset) and read at their own pace; nothing is torn out when read. The notebook is split
into several side-by-side notebooks (partitions) so many people can write and read at once,
and every notebook is photocopied to other shelves (replication) so a fire can't lose it.

## How the site is built (no build step)

```
kafka/index.html        shell: top bar (dashed .home-link first in .topbar-in), drawer, <main id="app">
kafka/css/style.css     theme (light = paper, dark = desk at night), all components
kafka/js/kit.js         tiny 3D engine on three.js r128 (copied from rust/js/kit.js);
                        Kit.scan(el) mounts every .stage[data-scene] inside el, Kit.clear() tears down
kafka/js/core.js        window.KF: chapter registry (KF.add), router (#/ home, #/<chapter-id>),
                        helpers used by chapter files:
                          java`…` py`…` sh`…` props`…` json`…` sql`…` yaml`…`   highlighted code boxes
                          code({lang, title, out})`…`                            code box with options
                          KF.log(spec)        partitions-as-rows SVG (cells + pointers like HW / committed)
                          KF.stage(id, tag)   a 3D stage placeholder
                          KF.stepper(spec)    step-through code + state panel (log or html per step)
                          KF.playground()     2D interactive Kafka simulator (producers, keys, partitions,
                                              consumer group, rebalance, broker failure)
                        widgets: flip cards, quizzes, checklists, tabs, glossary filter, steppers
kafka/js/ch-*.js        chapters, each KF.add({ id, part, level, minutes, title, tag, html })
kafka/js/scenes-*.js    3D scenes, Kit.register("<id>", (x) => { ... })
```
Theme key: `kafka-theme`; done chapters: `kafka-done` (localStorage).
Chapter numbers are assigned by position (KF.number); refer to chapters as {{ch:<id>}}.
Escape a backtick inside code tags as \` (the tags strip the backslash).
index.html loads css/js with ?v=N: bump N when you change them.

## Chapters

### Part 1 · Welcome (what & why)
1. **what-is-kafka** — What is Kafka? The notebook metaphor, the post-office metaphor, one-sentence
   definition, story (LinkedIn 2010: Jay Kreps, Neha Narkhede, Jun Rao; open-sourced 2011; Apache
   top-level 2012; Confluent 2014; named after Franz Kafka "a system optimized for writing"; 4.0 in
   2025 drops ZooKeeper), what you can build, who uses it. 3D: producers → glowing log → consumers.
2. **why-kafka** — The problem it solves: point-to-point spaghetti (N×M) → one central nervous
   system; decoupling in time & space; real-time instead of nightly batch; replay; fan-out; buffering
   spikes; when you DON'T need Kafka. 3D: spaghetti city vs hub (toggle).
3. **events** — Thinking in events: event = a fact that happened (key, value, timestamp, headers);
   events vs commands vs queries; notifications vs state-carrying events; streams vs tables (duality:
   a table is a stream folded up, a stream is a table's changelog). 3D: envelope opening.

### Part 2 · Core concepts
4. **big-picture** — Kafka architecture in one picture: producer, broker, cluster, topic, partition, offset,
   consumer, consumer group, controller. Guided tour + the 2D playground. 3D: the whole "Kafka town".
5. **topics-partitions** — Topics as named logs, partitions for parallelism & scale, ordering is
   per partition only, keys → partition (murmur2 hash % N), null keys (sticky partitioner),
   how many partitions, you can add but never remove, adding changes key mapping. 3D: lanes & key sorter.
6. **the-log** — Offsets & the commit log: append-only, immutable, offset per partition, segments
   (.log/.index/.timeindex), active segment, log start offset, LEO, high watermark, reading by
   offset or timestamp. 3D: notebook with pages = segments.
7. **brokers** — Brokers & clusters: what a broker is, partitions spread over brokers, leaders,
   bootstrap servers, metadata request, clients talk straight to the leader, rack awareness,
   sizing intuition. 3D: three broker towers holding partitions.
8. **replication** — Replication factor, leader & followers, ISR, high watermark, acks (0/1/all),
   min.insync.replicas, what happens when a broker dies, unclean leader election, leader epochs,
   preferred leader. 3D: copy machines, kill a broker.
9. **kraft** — The controller & KRaft: what the controller does, the ZooKeeper era, KRaft (KIP-500)
   metadata log & Raft quorum, combined vs dedicated controllers, why 3 or 5 controllers, migration,
   Kafka 4.0 is KRaft-only. 3D: round table of controllers voting.

### Part 3 · Producers & consumers
10. **hands-on** — Try it yourself: run Kafka with Docker (KRaft, one node), create a topic,
    console producer/consumer, keys, consumer groups, describe group/lag, reset offsets, Kafka UI.
    3D: laptop with a tiny cluster.
11. **producers** — Producer deep dive: record anatomy, serializer, partitioner, accumulator,
    batching (batch.size, linger.ms), compression, buffer.memory, sender thread, acks, retries,
    delivery.timeout.ms, max.in.flight, idempotence (PID + sequence), callbacks; Java & Python.
    3D: packing factory (records → batches → trucks).
12. **consumers** — Consumer deep dive: the poll loop, consumer groups, partition assignment,
    group coordinator, heartbeats & timeouts (session.timeout.ms, max.poll.interval.ms), rebalances
    (eager vs cooperative), assignors, static membership, KIP-848 next-gen protocol, more consumers
    than partitions, fan-out with many groups, lag. 3D: workers grabbing conveyor lanes.
13. **offsets-commits** — Bookmarks: __consumer_offsets, committed offset = next to read, auto
    commit vs manual (sync/async), commit before vs after processing, auto.offset.reset, seek,
    replay, reset-offsets CLI, offsets by timestamp. 3D: bookmark ribbons.
14. **delivery-guarantees** — At-most-once, at-least-once, exactly-once; duplicates & where they
    come from; idempotent producer; transactions (transactional.id, commit/abort markers,
    read_committed, LSO); exactly-once read-process-write; idempotent consumers; outbox pattern.
    3D: three post stamps (lost / twice / exactly once).

### Part 4 · Data & storage
15. **schemas** — Serialization & schemas: bytes in, bytes out; JSON vs Avro vs Protobuf vs JSON
    Schema; Schema Registry; wire format (magic byte + schema id); compatibility modes (backward,
    forward, full, transitive); safe evolution rules; subject naming strategies; data contracts.
    3D: translator with a shared dictionary.
16. **retention-compaction** — Retention by time/size, cleanup.policy delete vs compact vs both,
    log compaction (keep latest per key), tombstones, the cleaner, min.compaction.lag, segment
    rolling, tiered storage (KIP-405). 3D: shredder vs compactor.
17. **why-fast** — Why Kafka is fast: sequential IO, OS page cache, zero-copy sendfile, batching
    end to end, compression, partitions in parallel, dumb broker / smart client, binary protocol,
    numbers to feel it. 3D: race of disk heads.

### Part 5 · The ecosystem
18. **connect** — Kafka Connect: source & sink connectors, workers, tasks, standalone vs
    distributed, converters, SMTs, error handling & DLQ, Debezium CDC, popular connectors.
    3D: plug board with data pipes.
19. **streams** — Kafka Streams: library not cluster, topology, KStream/KTable/GlobalKTable,
    stateless (filter/map/branch), stateful (count/aggregate/reduce), joins, windows (tumbling,
    hopping, sliding, session), grace & late events, state stores (RocksDB) + changelogs,
    repartition topics, scaling with tasks, EOS, interactive queries. 3D: assembly line.
20. **stream-processing** — ksqlDB, Apache Flink, Spark Structured Streaming, Kafka Streams:
    when to use which; event time vs processing time; watermarks; stream-table joins in SQL.
    3D: three kitchens.

### Part 6 · Kafka vs the others
21. **vs-queues** — Log vs queue model; RabbitMQ (smart broker, exchanges, routing keys, push,
    per-message ack), Amazon SQS (managed, visibility timeout, FIFO groups, DLQ, no replay), SNS
    fan-out, ActiveMQ, Pulsar, Redis Streams, Kinesis, Google Pub/Sub, NATS/JetStream, Redpanda,
    Event Hubs; giant comparison table; decision helper quiz; Queues for Kafka (share groups,
    KIP-932). 3D: queue (letters taken away) vs log (letters stay, bookmarks move).

### Part 7 · Kafka in production
22. **patterns** — Architecture patterns: event-driven microservices, event notification vs
    event-carried state transfer, event sourcing, CQRS, outbox + CDC, sagas (choreography vs
    orchestration), data pipelines & lakes, Lambda vs Kappa, request-reply (and why it's awkward).
    3D: microservice town connected by the log.
23. **topic-design** — Design decisions: partition count formula, choosing keys, hot partitions,
    ordering needs, one topic per event type vs mixed, naming conventions, message size (1 MB
    default) & claim-check, headers, retention choice, compaction for state, retry & DLQ topics,
    auto-create off. 3D: hot partition overflowing.
24. **reliability** — Never lose data: the durable recipe (RF=3, min.insync=2, acks=all,
    idempotence, no unclean election, rack awareness), consumer commit after processing, poison
    pills, retry topics with backoff, DLQ, multi-region (MirrorMaker 2, cluster linking, stretch
    clusters, active-passive vs active-active), disaster drills. 3D: broker fails, leader moves.
25. **performance** — Throughput vs latency knobs (producer, consumer, broker), partitions &
    parallelism, hardware (disks, network, memory for page cache, JVM heap), OS tuning, perf-test
    tools, common bottlenecks. 3D: mixing desk with sliders.
26. **operations** — Running it: key metrics (URP, offline partitions, active controller,
    request latency, ISR shrinks, consumer lag, disk), monitoring stack (JMX → Prometheus →
    Grafana, Burrow, Cruise Control), rolling upgrades, adding brokers & reassigning partitions,
    quotas, capacity planning, runbooks. 3D: control room gauges.
27. **security** — TLS encryption, authentication (SASL PLAIN/SCRAM/GSSAPI/OAUTHBEARER, mTLS),
    authorization (ACLs, principals, prefixed ACLs), quotas, multi-tenancy, encryption at rest,
    secrets, audit. 3D: castle with gate, guard and locked mail.
28. **cloud-k8s** — Where to run it: self-managed VMs, Kubernetes with Strimzi, managed (Confluent
    Cloud, Amazon MSK & MSK Serverless, Aiven, Azure Event Hubs Kafka API, Redpanda, WarpStream &
    diskless designs), cost traps (cross-AZ traffic, over-partitioning, retention). 3D: clouds.
29. **real-world** — Kafka in the wild: activity tracking (LinkedIn), Netflix data pipeline,
    Uber trips & pricing, New York Times publishing log, banks & fraud detection, IoT telemetry,
    gaming; end-to-end example: a food-delivery app, event by event. 3D: food-delivery city.

### Part 8 · Thinking in Kafka
30. **best-practices** — Do/don't checklists for producers, consumers, topics, ops, security;
    anti-patterns (Kafka as a query database, request/response everywhere, giant messages, too
    many partitions/topics, auto-commit with async processing, no keys, ignoring lag).
    3D: good vs bad conveyor.
31. **design-decisions** — Why Kafka chose: log not queue, pull not push, dumb broker smart
    client, partition = unit of order & parallelism, page cache not app cache, ISR not majority
    quorum, consumer-owned offsets, KRaft; trade-offs. 3D: balance scale.
32. **internals** — Under the hood of a broker: network/IO threads, request purgatory, fetch
    sessions, the wire protocol & API versions, leader epoch truncation, group & transaction
    coordinators, a produce request's full journey. 3D: inside the broker.

### Bonus
33. **cheatsheet** — one-page cheat sheet (CLI + configs + formulas).
34. **glossary** — searchable glossary.
35. **final-quiz** — the big quiz.
36. **next-steps** — learning roadmap & resources.

## Build status (update as you go)
- [x] shell (index.html, css, kit.js, core.js incl. KF.log + playground)
- [x] ch 1-3   js/ch-welcome.js
- [x] ch 4-9   js/ch-core.js
- [x] ch 10-14 js/ch-clients.js
- [x] ch 15-17 js/ch-storage.js
- [x] ch 18-21 js/ch-ecosystem.js (incl. vs-queues)
- [x] ch 22-25 js/ch-production-1.js
- [x] ch 26-29 js/ch-production-2.js
- [x] ch 30-32 js/ch-thinking.js
- [x] bonus    js/ch-bonus.js
- [x] scenes   js/scenes-1.js (hero, 1-9), scenes-2.js (10-21), scenes-3.js (22-32)
- [x] catalog entry in assets/sites.js, ?v bump, noscript link, CLAUDE.md layout line
- [x] verified 1280/720/375, light/dark, console clean
