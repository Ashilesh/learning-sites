/* Part 7 · Kafka in production (1) — patterns, topic-design, reliability, performance */
(function () {
  const { stage, eli5, flips, tabs, table, quiz, recap, term, steps, stepper, dodont } = KF;
  const L = KF.log;

  /* ================= Architecture patterns ================= */
  KF.add({
    id: "patterns", part: "production", level: 3, minutes: 24,
    title: "Event-driven architecture patterns",
    tag: "Microservices that talk in events: event sourcing, CQRS, outbox, sagas, Kappa and more.",
    html: () => `
    <div class="split">
      <div>
        <p>In a <b>request-driven</b> system, the Order service calls Payment, then Stock, then Email, and waits for each. If Email is down, ordering is down.</p>
        <p>In an <b>event-driven</b> system, Order simply publishes <code>OrderPlaced</code>. Payment, Stock and Email each react on their own. Services are <b>loosely coupled</b>: they can be deployed, scaled and broken independently.</p>
        <div class="note orange"><h4>⚖️ The price</h4><p>Event-driven systems are <b>eventually consistent</b> (the stock count may lag the order by a second), harder to trace end-to-end (use trace ids in headers), and the business flow is spread over many services. Worth it at scale; overkill for a small app.</p></div>
      </div>
      ${stage("microtown", "Services that talk in events", "press a button")}
    </div>

    <div class="block">
      <h3 class="block-title">🧩 The pattern catalogue (tap to flip)</h3>
      ${flips([
        { e: "📣", t: "Event notification", c: "var(--n-yellow)", back: "<p>Publish a small \"X happened\" event; interested services react (and maybe call back for details). Loose coupling, tiny messages.</p>" },
        { e: "🎒", t: "Event-carried state transfer", c: "var(--n-green)", back: "<p>Events carry the full data, so consumers keep their <b>own local copy</b> (e.g. a customer table) and never need to call the owner. Resilient and fast; data is duplicated on purpose.</p>" },
        { e: "📚", t: "Event sourcing", c: "var(--n-blue)", back: "<p>Store the <b>events</b> as the source of truth, not the current state. Current state = replay of events. Full audit trail and time travel. Needs snapshots and careful schema evolution.</p>" },
        { e: "🪞", t: "CQRS", c: "var(--n-pink)", back: "<p>Command Query Responsibility Segregation: writes go to one model; events build separate <b>read models</b> optimised for each query (search index, dashboard table, cache).</p>" },
        { e: "📤", t: "Transactional outbox", c: "var(--n-orange)", back: "<p>Write your business row <b>and</b> an outbox row in one DB transaction; CDC streams the outbox to Kafka. No lost or phantom events.</p>" },
        { e: "🕺", t: "Saga", c: "var(--n-purple)", back: "<p>A long business transaction across services as a chain of local steps, with <b>compensating</b> actions if something fails (refund if no stock).</p>" },
      ])}
    </div>

    <div class="block">
      <h3 class="block-title">📤 The outbox pattern, step by step</h3>
      ${stepper({
        title: "Why not just 'save to DB, then send to Kafka'?",
        steps: [
          { note: "😬 <b>The dual-write problem.</b> The Order service saves the order in Postgres, then calls <code>producer.send()</code>. If it crashes between the two, the order exists but <b>no event</b> was sent. Swap the order and you can get an event for an order that was never saved.", html: `<div class="formula">BEGIN; INSERT order; COMMIT; 💥 crash → send(OrderPlaced) never happens</div>` },
          { note: "✅ <b>Outbox:</b> in the <b>same</b> database transaction, also insert the event into an <code>outbox</code> table. Both rows commit together, or neither does.", html: sql`
            BEGIN;
            INSERT INTO orders (id, customer, total) VALUES (42, 'ann', 14.50);
            INSERT INTO outbox (id, aggregate_id, type, payload)
              VALUES ('evt-91', '42', 'OrderPlaced', '{"orderId":42,"total":14.5}');
            COMMIT;` },
          { note: "🔁 <b>Debezium</b> (a Kafka Connect source) tails the database's change log, sees the new outbox row, and publishes it to Kafka, keyed by <code>aggregate_id</code>. The Outbox Event Router SMT routes each type to the right topic.", log: { rows: [{ label: "orders", cells: [{ v: "evt-90" }, { v: "evt-91", hot: true, c: "var(--n-green)" }] }], cw: 76, minW: 320 } },
          { note: "🧹 Clean the outbox table periodically (or delete the row right after inserting: the change log still captured it). Consumers should still be <b>idempotent</b> (dedupe by event id), because CDC is at-least-once." },
        ],
      })}
    </div>

    <div class="block">
      <h3 class="block-title">🕺 Sagas: choreography vs orchestration</h3>
      <div class="grid g2">
        <div class="card c-top" style="border-top-color:var(--pink)"><h4>💃 Choreography</h4><p>No boss. Each service listens and reacts: <code>OrderPlaced</code> → Payment emits <code>PaymentCaptured</code> → Stock emits <code>StockReserved</code> → Shipping… If Stock fails it emits <code>StockFailed</code>, and Payment reacts with a refund.</p><p>✅ Simple, very decoupled. ❌ The flow is invisible; hard to follow with many steps.</p></div>
        <div class="card c-top" style="border-top-color:var(--blue)"><h4>🎼 Orchestration</h4><p>An <b>orchestrator</b> service sends commands (<code>CapturePayment</code>, <code>ReserveStock</code>) and listens for replies, tracking the saga's state. Tools: Temporal, Camunda, or a hand-written state machine.</p><p>✅ The flow lives in one place. ❌ One more service; risk of a "god" orchestrator.</p></div>
      </div>
    </div>

    <div class="block">
      <h3 class="block-title">🏞️ Lambda vs Kappa architecture</h3>
      <div class="vs">
        <div class="card"><h4>λ Lambda</h4><p>Two pipelines: a <b>batch</b> layer (accurate, slow, e.g. nightly Spark) and a <b>speed</b> layer (fast, approximate). Results merged at query time. Two codebases doing the same logic. 😓</p></div>
        <div class="mid">→</div>
        <div class="card"><h4>κ Kappa</h4><p>One <b>streaming</b> pipeline only. Need to reprocess history (new logic, bug fix)? <b>Replay the log</b> through a new version of the job and switch over. Kafka's long retention makes this possible. 😌</p></div>
      </div>
    </div>

    <div class="block">
      <h3 class="block-title">↩️ Request-reply over Kafka (use sparingly)</h3>
      <p>Sometimes a caller needs an answer. You <i>can</i> do it: send a request with a <code>correlation-id</code> header and a <code>reply-to</code> topic, and wait for the matching reply. But you've rebuilt HTTP with extra latency and complexity. Prefer a direct API call for synchronous questions, and events for "this happened".</p>
    </div>

    <div class="block">
      <h3 class="block-title">🎯 Quick check</h3>
      ${quiz([
        { q: "Save order to DB and publish OrderPlaced atomically. Best pattern?", opts: ["Send to Kafka first, then save", "Transactional outbox + CDC", "Two-phase commit across Postgres and Kafka"], ok: 1, why: "Outbox: one local DB transaction; CDC does the publishing. (Kafka doesn't take part in XA/2PC with databases.)" },
        { q: "Payment failed after stock was reserved. In a saga you…", opts: ["Roll back a distributed transaction", "Emit/handle a compensating action: release the stock", "Ignore it"], ok: 1, why: "Sagas replace distributed transactions with compensations." },
        { q: "Kappa architecture reprocesses history by…", opts: ["Running a separate batch system", "Replaying the event log through the new streaming job"], ok: 1, why: "One codebase; the log is the source of truth." },
      ])}
    </div>

    ${recap([
      "Event-driven = loose coupling, independent scaling, eventual consistency.",
      "Patterns: notification, state transfer, event sourcing, CQRS, <b>outbox + CDC</b>, sagas.",
      "Choreography (react to events) vs orchestration (a conductor sends commands).",
      "Kappa: one streaming pipeline + replay instead of separate batch and speed layers.",
    ])}
    `,
  });

  /* ================= Topic design ================= */
  KF.add({
    id: "topic-design", part: "production", level: 3, minutes: 20,
    title: "Designing topics, keys & partitions",
    tag: "The decisions that are hard to change later: names, keys, partition counts, event types, sizes and retries.",
    html: () => `
    <div class="split">
      <div>
        <p>Code is easy to change. <b>Topics</b> are not: other teams depend on them, partition counts can't shrink, and keys decide ordering forever. A little thinking up front saves a painful migration later.</p>
        <div class="note purple"><h4>🧠 The four big questions</h4><ol style="margin:0">
          <li>What must stay <b>in order</b>? → that's your <b>key</b>.</li>
          <li>How much traffic, and how much parallelism? → <b>partitions</b>.</li>
          <li>How long, and as history or as current state? → <b>retention / compaction</b>.</li>
          <li>Who owns it and what's the contract? → <b>name + schema</b>.</li>
        </ol></div>
      </div>
      ${stage("hotpart", "A hot partition overflowing", "press a button")}
    </div>

    <div class="block">
      <h3 class="block-title">🔑 Choosing the key</h3>
      ${table(["Need", "Key", "Why"], [
        ["All events of an order in sequence", "<code>orderId</code>", "Placed → paid → shipped stay ordered"],
        ["All activity of a user in sequence", "<code>userId</code>", "Per-user session logic, per-user state"],
        ["Sensor readings in order per device", "<code>deviceId</code>", "Millions of devices spread evenly"],
        ["No ordering needed (logs, metrics)", "<code>null</code>", "Sticky partitioner = best batching"],
        ["Join two topics in Streams", "The <b>same</b> key on both", "Co-partitioning"],
      ])}
      <div class="note orange"><h4>⚠️ Watch out for skew</h4><p><code>country</code>, <code>tenantId</code> with one huge tenant, <code>status</code>, <code>"unknown"</code> defaults: a few values carry most traffic → hot partitions. Check key distribution with real data before launch.</p></div>
    </div>

    <div class="block">
      <h3 class="block-title">🗂️ One event type per topic, or many?</h3>
      <div class="grid g2">
        <div class="card"><h4>One type per topic</h4><p><code>orders.placed</code>, <code>orders.paid</code>, <code>orders.shipped</code></p><p>✅ Simple schemas, consumers subscribe to exactly what they need. ❌ No ordering <b>between</b> types: a consumer may see <i>shipped</i> before <i>paid</i>.</p></div>
        <div class="card"><h4>Several types in one topic</h4><p><code>orders</code> containing <code>OrderPlaced</code>, <code>OrderPaid</code>, <code>OrderShipped</code>, keyed by <code>orderId</code></p><p>✅ The whole <b>lifecycle of one entity is in order</b>. ❌ Consumers filter types they don't care about; schemas need unions or RecordNameStrategy.</p></div>
      </div>
      <p><b>Rule of thumb:</b> events that must be processed in order relative to each other belong in the <b>same topic with the same key</b>.</p>
    </div>

    <div class="block">
      <h3 class="block-title">🏷️ Naming conventions</h3>
      ${code({ lang: "text", title: "a naming scheme (pick one, write it down, enforce it)" })`
        <visibility>.<domain>.<entity>.<event-or-kind>[.v<version>]

        public.shop.orders.placed.v1        # contract other teams may use
        private.checkout.cart-snapshots     # internal to one team
        cdc.shop.public.customers           # Debezium change stream
        dlq.payment-service.orders          # dead letters of one consumer
        retry.payment-service.orders.5m     # retry tier`}
      <p>Disable <code>auto.create.topics.enable</code> in production and manage topics as code (Terraform, Strimzi <code>KafkaTopic</code> resources, GitOps), with an <b>owner</b> for every topic.</p>
    </div>

    <div class="block">
      <h3 class="block-title">📦 Message size</h3>
      <p>The default max record batch is about <b>1 MB</b> (<code>message.max.bytes</code> on the broker, <code>max.request.size</code> on the producer). Kafka is tuned for many small messages (often 1-10 KB).</p>
      <div class="grid g2">
        <div class="card"><h4>🎫 Claim-check pattern</h4><p>Big payload (a PDF, an image, a 20 MB JSON)? Store it in object storage, and send a small event with a <b>reference</b>: <code>{"invoiceId": 7, "pdf": "s3://invoices/7.pdf"}</code>.</p></div>
        <div class="card"><h4>🔧 Or raise the limits</h4><p>Up to a few MB is OK if you raise <code>message.max.bytes</code>, <code>max.request.size</code>, <code>replica.fetch.max.bytes</code> and consumers' <code>max.partition.fetch.bytes</code> together. Use compression.</p></div>
      </div>
    </div>

    <div class="block">
      <h3 class="block-title">🔁 Retries and dead letters</h3>
      <p>A record fails processing (bad data, a downstream API is down). What now? Blocking the partition forever stalls everyone behind it; dropping it loses data. Common answer: <b>retry topics + DLQ</b>.</p>
      ${L({ rows: [
        { label: "orders", cells: ["ok", "ok", { v: "✖", c: "var(--n-red)" }, "ok", "ok"], marks: [{ at: 2, text: "fails → retry.5m", c: "var(--red)" }] },
        { label: "retry.5m", c: "var(--n-orange)", cells: [{ v: "✖", c: "var(--n-orange)" }], marks: [{ at: 0, text: "still failing → retry.1h", c: "var(--orange)" }] },
        { label: "retry.1h", c: "var(--n-orange)", cells: [{ v: "✖", c: "var(--n-orange)" }] },
        { label: "dlq", c: "var(--n-red)", cells: [{ v: "☠️", c: "var(--n-red)" }], marks: [{ at: 0, text: "human looks, fixes, replays", c: "var(--red)" }] },
      ], cw: 60, caption: "Non-blocking retries: the main topic keeps flowing; failures wait in delay tiers, then land in a DLQ." })}
      <div class="grid g2">
        <div class="note"><h4>🧱 Blocking retry</h4><p>Retry in place with backoff. Keeps <b>order</b>, but one bad record stalls the partition. Good for short outages of a dependency.</p></div>
        <div class="note pink"><h4>🏃 Non-blocking retry</h4><p>Move the record to a retry topic and continue. Keeps <b>throughput</b>, but breaks per-key order for that record. Spring Kafka's <code>@RetryableTopic</code> builds this for you.</p></div>
      </div>
      <p>Put the <b>reason</b>, original topic/partition/offset and attempt count in <b>headers</b> of DLQ records. Alert on DLQ growth. Have a tool to replay DLQ records after a fix.</p>
    </div>

    <div class="block">
      <h3 class="block-title">✅ Topic design checklist</h3>
      ${KF.checklist("topic-design", [
        "Owner team and purpose written down",
        "Name follows the convention",
        "Key chosen for the ordering you need; skew checked",
        "Partition count sized for throughput + 2-3 years of growth",
        "Replication factor 3, <code>min.insync.replicas=2</code>",
        "Retention (or compaction) chosen on purpose",
        "Schema registered with a compatibility mode",
        "Max message size known; claim-check for big payloads",
        "Retry / DLQ strategy for consumers",
        "Created via code / GitOps, not auto-created",
      ])}
    </div>

    ${recap([
      "The <b>key</b> = the unit of ordering. Keep related events in the same topic + key.",
      "Size partitions for future throughput; avoid skewed keys.",
      "Names + owners + schemas = a contract. Manage topics as code.",
      "~1 MB default limit: use claim-check for big payloads.",
      "Retry tiers + DLQ for failures; carry context in headers.",
    ])}
    `,
  });

  /* ================= Reliability ================= */
  KF.add({
    id: "reliability", part: "production", level: 4, minutes: 22,
    title: "Reliability: never lose a message",
    tag: "The durable recipe, poison pills, multi-region replication and disaster recovery.",
    html: () => `
    <div class="split">
      <div>
        <p>"Kafka lost my data" almost always means "<b>we configured it to be allowed to</b>". Durability is a chain from producer to broker to consumer, and the weakest link wins.</p>
        ${term([
          ["🛡️ Producer", "<code>acks=all</code>, idempotence on, handle send errors in callbacks.", "var(--n-pink)"],
          ["🏛️ Broker / topic", "RF=3, <code>min.insync.replicas=2</code>, no unclean election, rack-aware.", "var(--n-yellow)"],
          ["📖 Consumer", "Commit <b>after</b> processing, idempotent handling, DLQ for poison pills.", "var(--n-blue)"],
        ])}
      </div>
      ${stage("failover", "A broker fails, leaders move", "press 💥")}
    </div>

    <div class="block">
      <h3 class="block-title">🧾 The durable recipe</h3>
      ${tabs([
        { label: "Producer", html: props`
          acks=all
          enable.idempotence=true
          retries=2147483647
          delivery.timeout.ms=120000
          max.in.flight.requests.per.connection=5
          # and in code: check the callback's exception; alert or store failed records` },
        { label: "Broker / topic", html: props`
          default.replication.factor=3
          min.insync.replicas=2
          unclean.leader.election.enable=false
          broker.rack=<zone>                # spread replicas over 3 availability zones
          auto.create.topics.enable=false
          # internal topics too:
          offsets.topic.replication.factor=3
          transaction.state.log.replication.factor=3
          transaction.state.log.min.isr=2` },
        { label: "Consumer", html: props`
          enable.auto.commit=false          # commit after processing (or ensure sync processing with auto-commit)
          isolation.level=read_committed    # if producers use transactions
          auto.offset.reset=earliest        # don't silently skip data for new groups
          # plus: idempotent processing, DLQ, rebalance listener that commits on revoke` },
      ])}
      <div class="note blue"><h4>💾 What about fsync?</h4><p>Kafka acknowledges writes once they're in the OS page cache of all in-sync replicas, without forcing them to disk each time. Durability comes from <b>replication across machines</b> (and racks), not from fsync on one machine. Losing all replicas at the same instant before the OS flushes is the case this accepts; rack/zone spreading makes it extremely unlikely.</p></div>
    </div>

    <div class="block">
      <h3 class="block-title">☠️ Poison pills</h3>
      <p>A <b>poison pill</b> is a record your consumer can never process: corrupt bytes, a schema mismatch, a value that crashes your code. A naive consumer crashes, restarts from the committed offset, reads the same record, crashes again… forever, while lag grows behind it.</p>
      ${java`
        for (ConsumerRecord<byte[], byte[]> r : consumer.poll(Duration.ofMillis(500))) {
            try {
                Order o = deserialize(r.value());      // may throw on bad bytes
                handle(o);                              // may throw on bad data
            } catch (DeserializationException | ValidationException e) {
                // not retriable: park it with context, then move on
                ProducerRecord<byte[], byte[]> dead = new ProducerRecord<>("dlq.orders", r.key(), r.value());
                dead.headers().add("error", e.getMessage().getBytes())
                              .add("source", (r.topic() + "/" + r.partition() + "/" + r.offset()).getBytes());
                dlqProducer.send(dead).get();
            } catch (TransientException e) {
                // retriable (DB down): back off and retry, or send to a retry topic
                retryLater(r, e);
            }
        }
        consumer.commitSync();`}
    </div>

    <div class="block">
      <h3 class="block-title">🌍 Surviving a whole region</h3>
      <p>RF=3 across zones survives a zone. Surviving a <b>region</b> needs a second cluster (or a stretched one):</p>
      ${table(["Approach", "How", "Trade-offs"], [
        ["<b>MirrorMaker 2</b>", "Open source, built on Connect: copies topics, configs and consumer offsets (with offset translation) to another cluster; remote topics get a prefix like <code>us-east.orders</code>.", "Async: a few seconds of data can be lost in a disaster (RPO > 0). Offsets differ between clusters."],
        ["<b>Cluster Linking</b> (Confluent)", "Broker-to-broker replication that keeps offsets identical.", "Simpler failover; commercial."],
        ["<b>Stretch cluster</b>", "One cluster with brokers in 3 nearby regions/zones, synchronous replication.", "RPO = 0, but needs low latency between sites; writes get slower."],
      ])}
      <div class="grid g2">
        <div class="card"><h4>🟢🟡 Active-passive</h4><p>Everyone uses region A; B is a mirrored standby. On disaster, fail clients over to B. Simple; B's capacity mostly idle.</p></div>
        <div class="card"><h4>🟢🟢 Active-active</h4><p>Both regions take local writes and mirror to each other (prefixes prevent loops). Consumers read local + remote topics. Better use of capacity; harder to reason about ordering and conflicts.</p></div>
      </div>
      <div class="note"><h4>🧯 Practise the disaster</h4><p>A failover plan that has never been tested is a wish. Run game days: kill a broker, kill a zone, fail over a region. Measure <b>RTO</b> (how long until we're back) and <b>RPO</b> (how much data we lost).</p></div>
    </div>

    <div class="block">
      <h3 class="block-title">🎯 Quick check</h3>
      ${quiz([
        { q: "RF=3, min.insync=2, acks=1. Is acknowledged data safe if the leader dies right after acking?", opts: ["Yes", "No: acks=1 didn't wait for followers"], ok: 1, why: "min.insync.replicas only applies to acks=all. The chain is as strong as its weakest link." },
        { q: "A consumer keeps crashing on the same record. Best fix?", opts: ["Restart it more often", "Catch the error, send the record (with context) to a DLQ, commit and move on", "Delete the topic"], ok: 1, why: "Classic poison pill handling." },
        { q: "You need zero data loss even if a whole region disappears. Which fits?", opts: ["MirrorMaker 2 async replication", "A synchronous stretch cluster across regions (with enough latency budget)"], ok: 1, why: "Async mirroring always has some lag (RPO > 0)." },
      ])}
    </div>

    ${recap([
      "Durability chain: <code>acks=all</code> + idempotence → RF=3 + <code>min.insync=2</code> + no unclean election + racks → commit after processing.",
      "Replication across machines, not fsync, is Kafka's durability model.",
      "Handle poison pills with DLQs; retriable errors with backoff/retry topics.",
      "Multi-region: MirrorMaker 2, Cluster Linking or stretch clusters; test failovers.",
    ])}
    `,
  });

  /* ================= Performance ================= */
  KF.add({
    id: "performance", part: "production", level: 4, minutes: 20,
    title: "Performance tuning",
    tag: "Throughput vs latency: the knobs on producers, consumers, brokers, hardware and the OS.",
    html: () => `
    <div class="split">
      <div>
        <p>Every Kafka tuning decision trades <b>throughput</b> (how many MB/s) against <b>latency</b> (how fast one message gets through) and <b>durability</b>. You can't max all three. Decide what your topic needs first.</p>
        ${KF.bars([
          { label: "throughput", v: 85, c: "var(--green)", text: "big batches, compression" },
          { label: "latency", v: 60, c: "var(--blue)", text: "send now, fetch now" },
          { label: "durability", v: 95, c: "var(--purple)", text: "acks=all, RF=3" },
        ])}
      </div>
      ${stage("mixer", "The tuning mixing desk", "move the sliders")}
    </div>

    <div class="block">
      <h3 class="block-title">🎚️ The knobs</h3>
      ${table(["Where", "Setting", "For throughput", "For latency"], [
        ["Producer", "<code>linger.ms</code>", "10-100", "0-5"],
        ["Producer", "<code>batch.size</code>", "64-256 KB+", "default 16 KB"],
        ["Producer", "<code>compression.type</code>", "<code>zstd</code> / <code>lz4</code>", "<code>lz4</code> or none"],
        ["Producer", "<code>acks</code>", "<code>all</code> (keep it!)", "<code>all</code> (1 only if loss is acceptable)"],
        ["Producer", "<code>buffer.memory</code>", "raise with many partitions", "default"],
        ["Consumer", "<code>fetch.min.bytes</code>", "e.g. 64 KB-1 MB", "1 (default)"],
        ["Consumer", "<code>fetch.max.wait.ms</code>", "500 (default)", "lower, e.g. 10-100"],
        ["Consumer", "<code>max.poll.records</code>", "higher if processing is cheap", "lower if processing is slow"],
        ["Consumer", "<code>max.partition.fetch.bytes</code>", "raise for big batches", "default 1 MB"],
        ["Broker", "<code>num.network.threads</code> / <code>num.io.threads</code>", "raise when idle % is low", "same"],
        ["Broker", "<code>num.replica.fetchers</code>", "raise if followers lag", "same"],
      ])}
    </div>

    <div class="block">
      <h3 class="block-title">🖥️ Hardware & OS</h3>
      <div class="grid g3">
        <div class="card"><span class="e">🧠</span><h4>Memory</h4><p>JVM heap ~4-8 GB is plenty. The rest of the RAM is for the <b>page cache</b>, which serves recent reads. 32-64 GB+ machines are common.</p></div>
        <div class="card"><span class="e">💽</span><h4>Disks</h4><p>Several disks (<code>log.dirs</code>) or RAID-10; SSD/NVMe for low latency. XFS or ext4, mounted <code>noatime</code>. Never share with the OS disk.</p></div>
        <div class="card"><span class="e">🌐</span><h4>Network</h4><p>Often the real bottleneck: every produced byte goes out RF−1 more times for replication and once per consumer group.</p></div>
      </div>
      <div class="formula">broker network out ≈ produce rate × ( (RF − 1) + number of consumer groups )</div>
      ${props`
        # typical Linux tweaks for brokers
        vm.swappiness=1                 # avoid swapping the JVM
        vm.max_map_count=262144         # many segment files are memory-mapped (indexes)
        fs.file-max=1000000             # and the ulimit -n for the kafka user: 100000+
        # JVM: Java 17+, G1GC, -Xms6g -Xmx6g`}
    </div>

    <div class="block">
      <h3 class="block-title">🏎️ Measure, don't guess</h3>
      ${sh`
        $ kafka-producer-perf-test.sh --topic perf --num-records 5000000 --record-size 1000 --throughput -1 --producer-props bootstrap.servers=kafka:9092 acks=all linger.ms=20 batch.size=262144 compression.type=lz4
        5000000 records sent, 412371.6 records/sec (393.27 MB/sec), 61.4 ms avg latency, 412.0 ms max latency, 52 ms 50th, 118 ms 95th, 189 ms 99th, 344 ms 99.9th.

        $ kafka-consumer-perf-test.sh --bootstrap-server kafka:9092 --topic perf --messages 5000000`}
      <p class="muted hand">(Example output: your numbers depend entirely on hardware, record size, partitions and settings.)</p>
      <div class="note"><h4>🔍 Finding the bottleneck</h4><ul style="margin:0">
        <li><b>Producer</b> <code>record-queue-time-avg</code> high / <code>buffer-available-bytes</code> near 0 → batches wait: more partitions, bigger batches, faster brokers.</li>
        <li><b>Broker</b> <code>RequestHandlerAvgIdlePercent</code> low → I/O threads saturated; disks slow?</li>
        <li><b>Broker</b> <code>NetworkProcessorAvgIdlePercent</code> low → network threads saturated.</li>
        <li><b>Consumer</b> lag growing but brokers idle → your processing is the bottleneck: scale consumers (up to partitions) or parallelise inside.</li>
      </ul></div>
    </div>

    <div class="block">
      <h3 class="block-title">🎯 Quick check</h3>
      ${quiz([
        { q: "Throughput is low and producer batches are tiny. First thing to try?", opts: ["acks=0", "Increase linger.ms and batch.size, enable lz4/zstd", "More consumer groups"], ok: 1, why: "Fuller batches + compression are the cheapest big win." },
        { q: "Why not give Kafka a 64 GB JVM heap?", opts: ["It's the best choice", "Kafka relies on the OS page cache; a huge heap steals that memory and causes long GC pauses"], ok: 1, why: "Small heap, big page cache." },
        { q: "Consumer lag grows; broker CPU, disk and network are mostly idle. Likely cause?", opts: ["The brokers", "The consumer's own processing is too slow"], ok: 1, why: "Scale out consumers or speed up the per-record work." },
      ])}
    </div>

    ${recap([
      "Decide per topic: throughput, latency, durability.",
      "Throughput: <code>linger.ms</code>, <code>batch.size</code>, compression, <code>fetch.min.bytes</code>, more partitions.",
      "Latency: small linger/fetch waits; keep consumers caught up (page cache).",
      "Small heap + big page cache, good disks, enough network; measure with perf-test tools.",
    ])}
    `,
  });
})();
