/* Part 5 · Ecosystem — connect, streams, stream-processing;  Part 6 · vs-queues */
(function () {
  const { stage, eli5, flips, tabs, table, quiz, recap, term, steps, stepper } = KF;
  const L = KF.log;

  /* ================= Kafka Connect ================= */
  KF.add({
    id: "connect", part: "ecosystem", level: 2, minutes: 18,
    title: "Kafka Connect: plug in anything",
    tag: "Move data between Kafka and databases, storage and SaaS with configuration instead of code.",
    html: () => `
    <div class="split">
      <div>
        <p>Most data starts or ends somewhere else: a Postgres table, an S3 bucket, Elasticsearch, Snowflake, Salesforce. Writing a custom producer or consumer for each, with retries, offsets, scaling and failure handling, is boring and error-prone.</p>
        <p><b>Kafka Connect</b> is a framework (part of Apache Kafka) that runs ready-made <b>connectors</b>. You give it a JSON config; it does the rest.</p>
        ${term([
          ["Source connector", "Pulls data <b>into</b> Kafka (DB changes, files, MQTT, APIs).", "var(--n-green)"],
          ["Sink connector", "Pushes data <b>out of</b> Kafka (S3, warehouse, search, DB).", "var(--n-blue)"],
          ["Worker", "A JVM process running connectors; several workers form a Connect cluster.", "var(--n-yellow)"],
          ["Task", "A unit of parallel work inside a connector (e.g. one per table or partition range).", "var(--n-pink)"],
        ])}
      </div>
      ${stage("plugboard", "Sources → Kafka → sinks")}
    </div>

    ${eli5(`<p>Kafka Connect is a box of <b>travel adapters</b>. Your phone charger (Kafka) has one plug shape, but every country (database, cloud storage, search engine) has a different socket. Instead of rewiring your charger for each trip, you just grab the right adapter.</p>`, "🔌")}

    <figure class="sketch-box scroll-x">
      <svg class="sketch" viewBox="0 0 880 250" role="img" aria-label="Postgres, MySQL and files flow via source connectors into Kafka; sink connectors write to S3, Elasticsearch and Snowflake">
        ${[["🐘 Postgres", 30], ["🐬 MySQL", 100], ["📁 files / MQTT", 170]].map(([t, y]) => `<rect x="15" y="${y}" width="130" height="48" rx="10" class="ink f-orange"/><text x="80" y="${y + 30}" text-anchor="middle" class="small on-n">${t}</text><path d="M145 ${y + 24} C 200 ${y + 24}, 200 125, 248 125" class="thin" marker-end="url(#arr)"/>`).join("")}
        <rect x="250" y="70" width="140" height="110" rx="14" class="ink f-green"/><text x="320" y="110" text-anchor="middle" class="on-n">🔌 source</text><text x="320" y="132" text-anchor="middle" class="small on-n">connectors</text><text x="320" y="152" text-anchor="middle" class="small on-n">(Debezium, JDBC…)</text>
        <path d="M390 125 h 40" class="ink" marker-end="url(#arr)"/>
        <rect x="432" y="80" width="110" height="90" rx="14" class="ink f-yellow"/><text x="487" y="120" text-anchor="middle" class="on-n">Kafka</text><text x="487" y="145" text-anchor="middle">📔</text>
        <path d="M542 125 h 40" class="ink" marker-end="url(#arr)"/>
        <rect x="584" y="70" width="140" height="110" rx="14" class="ink f-blue"/><text x="654" y="110" text-anchor="middle" class="on-n">🔌 sink</text><text x="654" y="132" text-anchor="middle" class="small on-n">connectors</text>
        ${[["🪣 S3 / data lake", 30], ["🔍 Elasticsearch", 100], ["❄️ warehouse", 170]].map(([t, y]) => `<path d="M724 125 C 760 125, 760 ${y + 24}, 760 ${y + 24}" class="thin" marker-end="url(#arr)"/><rect x="762" y="${y}" width="110" height="48" rx="10" class="ink f-purple"/><text x="817" y="${y + 30}" text-anchor="middle" class="small on-n">${t}</text>`).join("")}
        <text x="440" y="235" text-anchor="middle" class="small">no custom code: configs + a Connect cluster</text>
      </svg>
    </figure>

    <div class="block">
      <h3 class="block-title">🧾 A connector is just JSON</h3>
      ${tabs([
        { label: "🐘 CDC source (Debezium)", html: `<p><b>Change Data Capture</b>: Debezium reads the database's own change log (Postgres WAL, MySQL binlog) and turns every insert/update/delete into an event. No polling, no missed updates, no extra load from queries.</p>${json`
          {
            "name": "shop-orders-cdc",
            "config": {
              "connector.class": "io.debezium.connector.postgresql.PostgresConnector",
              "database.hostname": "postgres",
              "database.port": "5432",
              "database.user": "debezium",
              "database.password": "\${file:/secrets/db.properties:password}",
              "database.dbname": "shop",
              "plugin.name": "pgoutput",
              "topic.prefix": "shop",
              "table.include.list": "public.orders,public.customers"
            }
          }`}<p>Result: topics <code>shop.public.orders</code> and <code>shop.public.customers</code> with one event per row change, including <code>before</code> and <code>after</code> values.</p>` },
        { label: "🪣 S3 sink", html: json`
          {
            "name": "orders-to-s3",
            "config": {
              "connector.class": "io.confluent.connect.s3.S3SinkConnector",
              "topics": "orders",
              "tasks.max": "4",
              "s3.bucket.name": "shop-data-lake",
              "s3.region": "eu-west-1",
              "storage.class": "io.confluent.connect.s3.storage.S3Storage",
              "format.class": "io.confluent.connect.s3.format.parquet.ParquetFormat",
              "flush.size": "10000",
              "errors.tolerance": "all",
              "errors.deadletterqueue.topic.name": "dlq.orders-to-s3"
            }
          }` },
        { label: "🛠️ REST API", html: sh`
          # Connect workers expose a REST API (port 8083)
          $ curl -X POST -H "Content-Type: application/json" --data @orders-to-s3.json http://connect:8083/connectors
          $ curl http://connect:8083/connectors/orders-to-s3/status
          {"name":"orders-to-s3","connector":{"state":"RUNNING"},"tasks":[{"id":0,"state":"RUNNING"}, …]}
          $ curl -X PUT http://connect:8083/connectors/orders-to-s3/pause` },
      ])}
    </div>

    <div class="block">
      <h3 class="block-title">⚙️ Inside a connector pipeline</h3>
      ${steps([
        "<b>Connector</b> decides how to split work and creates <b>tasks</b> (<code>tasks.max</code>).",
        "<b>Source tasks</b> read the external system and produce records; they store their own source position (e.g. the DB log position) in the <code>connect-offsets</code> topic.",
        "<b>SMTs</b> (Single Message Transforms) tweak each record on the way: rename/drop/mask fields, route to another topic, add a timestamp, filter.",
        "<b>Converters</b> turn records into bytes and back (<code>JsonConverter</code>, <code>AvroConverter</code>, <code>ProtobufConverter</code>, <code>StringConverter</code>).",
        "<b>Sink tasks</b> are normal consumer-group members: they read partitions and write batches to the target system.",
        "In <b>distributed mode</b>, configs, offsets and status live in Kafka topics; if a worker dies, its tasks are rebalanced to the others.",
      ])}
      <div class="grid g2">
        <div class="note"><h4>🧍 Standalone mode</h4><p>One process, offsets in a local file. Fine for a laptop or a single edge device.</p></div>
        <div class="note green"><h4>👥 Distributed mode</h4><p>Several workers sharing a <code>group.id</code>. Scalable and fault-tolerant. Use this in production (or a managed Connect service).</p></div>
      </div>
      <div class="note orange"><h4>☠️ Bad records</h4><p>By default one unparseable record stops the task (<code>errors.tolerance=none</code>). For sinks, <code>errors.tolerance=all</code> + a <b>dead letter queue</b> topic lets you park bad records, alert on them and keep going.</p></div>
    </div>

    ${recap([
      "Connect runs <b>source</b> and <b>sink</b> connectors from config; no custom producer/consumer code.",
      "Workers run tasks; distributed mode stores state in Kafka and rebalances on failure.",
      "SMTs for light per-record changes; converters for serialization.",
      "<b>Debezium CDC</b> turns database changes into event streams.",
    ])}
    `,
  });

  /* ================= Kafka Streams ================= */
  KF.add({
    id: "streams", part: "ecosystem", level: 3, minutes: 24,
    title: "Kafka Streams: process as it flows",
    tag: "A Java library for filtering, joining and counting events in real time, with state and exactly-once built in.",
    html: () => `
    <div class="split">
      <div>
        <p><b>Kafka Streams</b> is a Java/Kotlin <b>library</b>: you add it to a normal app, no separate cluster needed. It reads topics, transforms the events, keeps state, and writes results to other topics.</p>
        <p>Scaling is just running more copies of your app: Streams uses consumer groups under the hood, so work is split by partition. State is stored locally (RocksDB) and backed up to Kafka, so it survives crashes.</p>
        ${term([
          ["KStream", "A stream of events. Every record is a new fact (\"Ann ordered a pizza\").", "var(--n-yellow)"],
          ["KTable", "A changelog seen as a table: latest value per key (\"Ann's current address\").", "var(--n-green)"],
          ["GlobalKTable", "A table fully copied to every instance (small lookup data).", "var(--n-blue)"],
          ["Topology", "The graph of processing steps your code describes.", "var(--n-pink)"],
        ])}
      </div>
      ${stage("assembly", "A stream-processing assembly line", "press a button")}
    </div>

    ${eli5(`<p>Picture a <b>conveyor belt</b> of sweets. One robot throws away the broken ones (filter). The next paints them (map). The last one counts how many of each colour went past in the last minute and writes it on a board (aggregate in a window). The robots never stop the belt: they work on each sweet as it passes.</p>`, "🍬")}

    <div class="block">
      <h3 class="block-title">🧑‍🍳 Pizzas per minute, in Kafka Streams</h3>
      ${java`
        Properties props = new Properties();
        props.put(StreamsConfig.APPLICATION_ID_CONFIG, "pizza-stats");      // = consumer group + state prefix
        props.put(StreamsConfig.BOOTSTRAP_SERVERS_CONFIG, "kafka:9092");
        props.put(StreamsConfig.PROCESSING_GUARANTEE_CONFIG, StreamsConfig.EXACTLY_ONCE_V2);

        StreamsBuilder b = new StreamsBuilder();
        KStream<String, Order> orders = b.stream("orders");                // serdes omitted for clarity

        orders
          .filter((key, o) -> o.status().equals("PLACED"))                // stateless
          .groupBy((key, o) -> o.item())                                    // re-key by item → repartition
          .windowedBy(TimeWindows.ofSizeAndGrace(Duration.ofMinutes(1), Duration.ofSeconds(30)))
          .count(Materialized.as("items-per-minute"))                       // stateful, stored in RocksDB
          .toStream()
          .map((win, n) -> KeyValue.pair(win.key(), win.key() + " x" + n + " @ " + win.window().startTime()))
          .to("item-counts");

        new KafkaStreams(b.build(), props).start();`}
      ${table(["Operation", "Kind", "Examples"], [
        ["Stateless", "Looks at one record at a time", "<code>filter</code>, <code>map</code>, <code>mapValues</code>, <code>flatMap</code>, <code>split/branch</code>, <code>merge</code>, <code>peek</code>"],
        ["Stateful", "Remembers things across records", "<code>count</code>, <code>aggregate</code>, <code>reduce</code>, joins, windowing, deduplication"],
        ["Re-keying", "Changes the key → data must be shuffled", "<code>groupBy</code>, <code>selectKey</code> → an internal <b>repartition topic</b>"],
      ])}
    </div>

    <div class="block">
      <h3 class="block-title">🪟 Windows: slicing time</h3>
      <figure class="sketch-box scroll-x">
        <svg class="sketch" viewBox="0 0 820 300" role="img" aria-label="Tumbling, hopping, sliding and session windows on a timeline">
          ${[["Tumbling", "fixed, no overlap", 40], ["Hopping", "fixed size, overlapping", 105], ["Sliding", "within X of each other", 170], ["Session", "gap of inactivity", 235]].map(([n, s, y]) => `<text x="12" y="${y + 6}" class="on-n" style="fill:var(--ink)">${n}</text><text x="12" y="${y + 26}" class="small" style="fill:var(--ink-soft)">${s}</text><line x1="190" y1="${y + 10}" x2="800" y2="${y + 10}" class="thin" style="opacity:.4"/>`).join("")}
          ${[230, 265, 300, 420, 445, 600, 640, 660, 760].map((x) => [40, 105, 170, 235].map((y) => `<circle cx="${x}" cy="${y + 10}" r="7" class="thin" style="fill:var(--pink)"/>`).join("")).join("")}
          ${[0, 1, 2, 3].map((i) => `<rect x="${195 + i * 150}" y="${32}" width="146" height="36" rx="6" class="thin" style="fill:none;stroke:var(--blue);stroke-width:3"/>`).join("")}
          ${[0, 1, 2, 3, 4, 5, 6].map((i) => `<rect x="${195 + i * 75}" y="${97 + (i % 2) * 4}" width="146" height="30" rx="6" class="thin" style="fill:none;stroke:var(--purple);stroke-width:2.5;opacity:.8"/>`).join("")}
          ${[[220, 315], [410, 455], [590, 670]].map(([a, b]) => `<rect x="${a}" y="162" width="${b - a}" height="36" rx="6" class="thin" style="fill:none;stroke:var(--green);stroke-width:3"/>`).join("")}
          ${[[220, 310], [410, 455], [590, 670], [750, 770]].map(([a, b]) => `<rect x="${a}" y="227" width="${b - a}" height="36" rx="18" class="thin" style="fill:none;stroke:var(--orange);stroke-width:3"/>`).join("")}
          <text x="495" y="292" text-anchor="middle" class="small">● = an event on the timeline · boxes = the windows each event is counted in</text>
        </svg>
      </figure>
      ${table(["Window", "API", "Use it for"], [
        ["Tumbling", "<code>TimeWindows.ofSizeWithNoGrace(1 min)</code>", "Orders per minute, hourly totals"],
        ["Hopping", "<code>TimeWindows.ofSizeWithNoGrace(5 min).advanceBy(1 min)</code>", "Moving averages: \"last 5 minutes, updated every minute\""],
        ["Sliding", "<code>SlidingWindows.ofTimeDifferenceWithNoGrace(10 s)</code>", "\"3 failed logins within 10 seconds\""],
        ["Session", "<code>SessionWindows.ofInactivityGapWithNoGrace(30 min)</code>", "User sessions on a website"],
      ])}
      <div class="note"><h4>⏰ Event time & late arrivals</h4><p>Streams uses the record's <b>timestamp</b> (event time), not the clock when it arrives. A phone that was offline may send a 10:00 event at 10:07. The <b>grace period</b> decides how long a window stays open for latecomers; after that, late records are dropped. <code>suppress(untilWindowCloses(...))</code> emits only the final result per window.</p></div>
    </div>

    <div class="block">
      <h3 class="block-title">🔗 Joins</h3>
      ${table(["Join", "Windowed?", "Example"], [
        ["KStream ⨝ KStream", "Yes (must happen within a time window)", "Match <code>AdShown</code> with <code>AdClicked</code> within 10 minutes"],
        ["KStream ⨝ KTable", "No (lookup current value)", "Enrich each order with the customer's current tier"],
        ["KTable ⨝ KTable", "No (result is a table)", "Customer + latest address"],
        ["KStream ⨝ GlobalKTable", "No, and no co-partitioning needed", "Enrich with a small product catalogue"],
      ])}
      <p>Except for GlobalKTable joins, both sides must be <b>co-partitioned</b>: same key, same number of partitions, same partitioner. Otherwise matching keys would be on different instances.</p>
    </div>

    <div class="block">
      <h3 class="block-title">🗄️ State that survives crashes</h3>
      ${steps([
        "Stateful operations keep data in a local <b>state store</b> (RocksDB on disk by default, or in-memory).",
        "Every update is also written to a compacted <b>changelog topic</b> in Kafka (<code>pizza-stats-items-per-minute-changelog</code>).",
        "Instance dies → its <b>tasks</b> (one per input partition) move to another instance, which rebuilds the store by replaying the changelog.",
        "Want faster failover? <code>num.standby.replicas=1</code> keeps a warm copy on another instance.",
        "<b>Interactive queries</b>: your app can expose its local state over HTTP, so the stream processor doubles as a tiny read-only database.",
      ])}
    </div>

    ${recap([
      "Kafka Streams = a <b>library</b>; scale by running more instances (consumer group under the hood).",
      "KStream (events) vs KTable (latest per key) vs GlobalKTable (replicated lookup).",
      "Windows: tumbling, hopping, sliding, session; event time + grace for late data.",
      "State in RocksDB + changelog topics; <code>exactly_once_v2</code> for exactly-once.",
    ])}
    `,
  });

  /* ================= Stream processing landscape ================= */
  KF.add({
    id: "stream-processing", part: "ecosystem", level: 3, minutes: 14,
    title: "ksqlDB, Flink & friends",
    tag: "SQL on streams and big processing engines: which tool for which job.",
    html: () => `
    <div class="split">
      <div>
        <p>Kafka Streams isn't the only way to process Kafka data. The main families:</p>
        ${term([
          ["Kafka Streams", "Java library inside your app. Kafka in, Kafka out. No extra cluster.", "var(--n-yellow)"],
          ["ksqlDB", "Streaming <b>SQL</b> server built on Kafka Streams (Confluent Community License).", "var(--n-pink)"],
          ["Apache Flink", "A distributed stream-processing <b>engine</b>; Java/Python APIs and Flink SQL. Many sources and sinks.", "var(--n-blue)"],
          ["Spark Structured Streaming", "Spark's streaming in <b>micro-batches</b>; great if you already live in Spark.", "var(--n-orange)"],
        ])}
      </div>
      ${stage("kitchens", "Three kitchens, one pantry", "tap a kitchen")}
    </div>

    <div class="block">
      <h3 class="block-title">🧮 Same job in SQL</h3>
      ${tabs([
        { label: "ksqlDB", html: sql`
          CREATE STREAM orders (order_id BIGINT, item VARCHAR, total DOUBLE)
            WITH (KAFKA_TOPIC = 'orders', VALUE_FORMAT = 'JSON');

          CREATE TABLE items_per_minute AS
            SELECT item, COUNT(*) AS n
            FROM orders
            WINDOW TUMBLING (SIZE 1 MINUTE)
            GROUP BY item
            EMIT CHANGES;` },
        { label: "Flink SQL", html: sql`
          CREATE TABLE orders (
            order_id BIGINT, item STRING, total DOUBLE,
            ts TIMESTAMP(3) METADATA FROM 'timestamp',
            WATERMARK FOR ts AS ts - INTERVAL '30' SECOND
          ) WITH ('connector' = 'kafka', 'topic' = 'orders',
                  'properties.bootstrap.servers' = 'kafka:9092', 'format' = 'json');

          SELECT window_start, item, COUNT(*) AS n
          FROM TABLE(TUMBLE(TABLE orders, DESCRIPTOR(ts), INTERVAL '1' MINUTE))
          GROUP BY window_start, window_end, item;` },
      ])}
      <p>A <b>watermark</b> is the engine's sense of "event time has now reached X": the <code>ts - 30 s</code> above means "expect events up to 30 seconds late". It's the same idea as the grace period in Kafka Streams.</p>
    </div>

    <div class="block">
      <h3 class="block-title">🧭 Which one?</h3>
      ${table(["", "Kafka Streams", "ksqlDB", "Flink", "Spark Streaming"], [
        ["Shape", "Library", "SQL server", "Cluster engine", "Cluster engine"],
        ["Language", "Java/Kotlin", "SQL", "Java, Python, SQL", "Scala, Python, SQL"],
        ["Sources/sinks", "Kafka only", "Kafka (+ Connect)", "Kafka, files, DBs, Kinesis, Pulsar…", "Kafka, files, lakes…"],
        ["Latency", "ms", "ms", "ms", "~100 ms to seconds (micro-batch)"],
        ["Ops overhead", { t: "Low (it's your app)", c: "yes" }, { t: "Medium", c: "mid" }, { t: "Higher (a cluster)", c: "mid" }, { t: "Higher", c: "mid" }],
        ["Sweet spot", "Event-driven microservices", "Quick streaming SQL", "Large, complex, multi-source pipelines", "Teams already on Spark / lakehouse"],
      ])}
      <div class="note blue"><h4>🧭 Rule of thumb</h4><p>Kafka in → Kafka out, inside a service: <b>Kafka Streams</b>. Analysts want SQL on streams: <b>Flink SQL</b> (where Confluent now puts most of its streaming-SQL effort) or ksqlDB. Big multi-system pipelines with heavy state: <b>Flink</b>. Already a Spark shop: <b>Spark</b>. Also worth knowing: Apache Beam, RisingWave and Materialize (streaming databases).</p></div>
    </div>

    ${recap([
      "Kafka Streams (library), ksqlDB (SQL server), Flink (engine), Spark (micro-batch engine).",
      "Watermarks / grace periods handle late, out-of-order events.",
      "Pick by: where data comes from, who writes the logic (devs or analysts), latency and ops budget.",
    ])}
    `,
  });

  /* ================= Kafka vs queues ================= */
  KF.add({
    id: "vs-queues", part: "versus", level: 2, minutes: 24,
    title: "Kafka vs RabbitMQ, SQS & friends",
    tag: "A log is not a queue. Who's good at what, and how to choose.",
    html: () => `
    <div class="split">
      <div>
        <p>People often say "Kafka is a message queue". It's closer to a <b>distributed log</b>, and the difference matters:</p>
        <div class="grid g2" style="gap:12px">
          <div class="card c-top" style="border-top-color:var(--orange)"><h4>📬 A queue</h4><p>A message is a <b>task</b>. One worker takes it, acknowledges it, and it's <b>gone</b>. Messages are tracked one by one.</p></div>
          <div class="card c-top" style="border-top-color:var(--purple)"><h4>📔 A log</h4><p>A message is a <b>fact</b>. It stays for the retention period. Many groups read it, each with its own <b>offset</b>. Progress is tracked per partition.</p></div>
        </div>
      </div>
      ${stage("queuevslog", "Queue vs log", "press a button")}
    </div>

    ${eli5(`<p>A <b>queue</b> is a <b>bakery ticket roll</b>: you take a ticket, you get served, the ticket goes in the bin. A <b>log</b> is the <b>class diary</b>: entries stay, and anyone can read them, today or next week, as often as they like.</p>`, "🎟️")}

    <div class="block">
      <h3 class="block-title">🐰 Kafka vs RabbitMQ</h3>
      <div class="vs">
        <div class="card"><h4>📔 Kafka</h4><ul>
          <li><b>Dumb broker, smart consumer</b>: consumers pull and track offsets.</li>
          <li>Retains messages; <b>replay</b> any time.</li>
          <li>Order per partition; parallelism = partitions.</li>
          <li>Huge sustained throughput, horizontal scale.</li>
          <li>Simple routing: you pick a topic (and a key).</li>
        </ul></div>
        <div class="mid">vs</div>
        <div class="card"><h4>🐰 RabbitMQ</h4><ul>
          <li><b>Smart broker</b>: routes with exchanges (direct, topic, fanout, headers) and bindings.</li>
          <li><b>Pushes</b> to consumers (with prefetch); per-message <b>ack / nack / requeue</b>.</li>
          <li>Messages removed after ack (classic & quorum queues). <b>RabbitMQ Streams</b> add a Kafka-like replayable log.</li>
          <li>Priorities, per-message TTL, dead-letter exchanges, delayed messages (plugin).</li>
          <li>Speaks AMQP, MQTT, STOMP. Great for task distribution and complex routing.</li>
        </ul></div>
      </div>
    </div>

    <div class="block">
      <h3 class="block-title">☁️ Kafka vs Amazon SQS (and SNS)</h3>
      <div class="vs">
        <div class="card"><h4>📔 Kafka</h4><ul>
          <li>You run it (or use MSK / Confluent Cloud…).</li>
          <li>Retention as long as you like; replay.</li>
          <li>Many consumer groups read the same data.</li>
          <li>Order per partition key.</li>
          <li>Pay for brokers/storage, not per request.</li>
        </ul></div>
        <div class="mid">vs</div>
        <div class="card"><h4>📮 SQS</h4><ul>
          <li><b>Fully managed</b>, zero ops, scales automatically, pay per request.</li>
          <li><b>Standard</b> queues: at-least-once, best-effort order, nearly unlimited throughput. <b>FIFO</b>: order per message group + deduplication.</li>
          <li><b>Visibility timeout</b>: a received message is hidden (30 s default) until deleted; if not deleted, it reappears for retry.</li>
          <li>Kept up to 14 days (4 by default), deleted once processed: <b>no replay</b>.</li>
          <li>Delay queues, dead-letter queues and redrive built in. Fan-out = <b>SNS → many SQS queues</b>.</li>
        </ul></div>
      </div>
    </div>

    <div class="block">
      <h3 class="block-title">📊 The big comparison table</h3>
      ${table(["", "Kafka", "RabbitMQ", "Amazon SQS", "Pulsar", "Kinesis Data Streams", "Google Pub/Sub", "Redis Streams"], [
        ["Model", "Partitioned log", "Queues + exchanges", "Managed queue", "Log + queue (segments in BookKeeper)", "Managed log (shards)", "Managed pub/sub", "In-memory log"],
        ["Replay", { t: "✅ yes", c: "yes" }, { t: "Streams only", c: "mid" }, { t: "❌ no", c: "no" }, { t: "✅ yes", c: "yes" }, { t: "✅ up to 365 d", c: "yes" }, { t: "✅ seek/snapshots", c: "yes" }, { t: "✅ while in memory", c: "mid" }],
        ["Ordering", "Per partition", "Per queue (single consumer)", "FIFO: per group", "Per partition / key", "Per shard", "Per ordering key", "Per stream"],
        ["Consumers", "Groups + offsets", "Competing consumers, ack each", "Competing consumers, delete each", "Exclusive / shared / failover / key_shared", "Shard iterators / KCL", "Subscriptions, ack each", "Consumer groups, XACK"],
        ["Throughput", "Very high", "High", "Very high (Standard)", "Very high", "Per-shard limits", "Very high", "High, RAM-bound"],
        ["Ops", "Self-run or managed", "Self-run or managed", "None (AWS)", "Complex (brokers + bookies)", "None (AWS)", "None (GCP)", "Simple"],
        ["Best at", "Event streaming, pipelines, replay, fan-out", "Task queues, complex routing, RPC-ish", "Simple decoupling on AWS", "Multi-tenant, geo-replication", "Streams on AWS without ops", "Streams on GCP", "Lightweight streams"],
      ])}
      <p>Also in the family: <b>Redpanda</b> (Kafka-API-compatible, written in C++, no JVM), <b>Azure Event Hubs</b> (managed, speaks the Kafka protocol), <b>NATS JetStream</b> (lightweight, edge-friendly), <b>ActiveMQ / Artemis</b> (classic JMS brokers), <b>WarpStream</b> and other "diskless" Kafka-compatible services that store data directly in object storage.</p>
    </div>

    <div class="block">
      <h3 class="block-title">🆕 Queues <i>inside</i> Kafka: share groups</h3>
      <p>Kafka 4.0 introduced <b>share groups</b> (KIP-932, "Queues for Kafka") as early access, maturing through the 4.x releases. In a share group, <b>many consumers can read the same partition</b>, each record is <b>acknowledged individually</b>, and records that aren't acked are redelivered (with a delivery count limit). It's queue-style work distribution on top of the log, without being limited to one consumer per partition. Check your Kafka version's docs for its current status before relying on it.</p>
    </div>

    <div class="block">
      <h3 class="block-title">🧭 Decision helper</h3>
      ${quiz([
        { q: "Each image upload must be resized by one of 50 workers; failed jobs retried after 5 minutes; nobody needs history.", opts: ["Kafka", "A queue (SQS / RabbitMQ)"], ok: 1, why: "Classic task queue: competing consumers, per-message retry/delay, no replay needed." },
        { q: "Clickstream at 300k events/s must feed analytics, fraud detection and a data lake, and you want to reprocess last week after a bug.", opts: ["Kafka", "SQS"], ok: 0, why: "High throughput, multiple independent readers and replay: that's a log." },
        { q: "Small AWS team, a few thousand messages a day, nobody wants to run servers.", opts: ["Self-managed Kafka", "SQS (+ SNS for fan-out)"], ok: 1, why: "Zero ops and pay-per-request wins at low volume." },
        { q: "Messages must be routed by complex rules (headers, wildcards) to different queues, with priorities.", opts: ["RabbitMQ", "Kafka"], ok: 0, why: "Exchanges, bindings and priorities are RabbitMQ's specialty." },
        { q: "Sync every change in Postgres to Elasticsearch, a cache and the warehouse, in order per row.", opts: ["Kafka + Debezium + Connect", "A cron job"], ok: 0, why: "CDC into Kafka, then sink connectors: ordered per key, real time, replayable." },
      ])}
    </div>

    ${recap([
      "<b>Queue</b>: messages are tasks, consumed and deleted, tracked one by one. <b>Log</b>: messages are facts, kept and replayable, tracked by offset.",
      "RabbitMQ: smart routing, per-message ack, priorities, push. SQS: zero-ops managed queue, visibility timeout, no replay.",
      "Kafka: throughput, ordering per key, fan-out to many groups, replay, stream processing.",
      "Kafka 4.x share groups bring queue-style consumption to Kafka.",
    ])}
    `,
  });
})();
