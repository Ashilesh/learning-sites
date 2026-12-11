/* Part 3 · Producers & consumers — hands-on, producers, consumers, offsets-commits, delivery-guarantees */
(function () {
  const { stage, eli5, flips, tabs, table, quiz, recap, term, steps, stepper } = KF;
  const L = KF.log;

  /* ================= Hands-on ================= */
  KF.add({
    id: "hands-on", part: "clients", level: 1, minutes: 20,
    title: "Try it yourself",
    tag: "Run a real Kafka on your laptop in one command, then write, read, group and rewind.",
    html: () => `
    <div class="split">
      <div>
        <p>Enough pictures: let's run the real thing. All you need is <b>Docker</b>. The official <code>apache/kafka</code> image starts a single-node Kafka in KRaft mode (one process acting as broker and controller). Perfect for learning, <b>not</b> for production.</p>
        <div class="note green"><h4>🧰 You need</h4><ul style="margin:0"><li>Docker Desktop (or Docker Engine)</li><li>Two or three terminal windows</li><li>10 minutes</li></ul></div>
      </div>
      ${stage("laptop", "A tiny Kafka on your laptop")}
    </div>

    <div class="block">
      <h3 class="block-title">🧪 The experiment, step by step</h3>
      ${steps([
        `<b>Start Kafka.</b>${sh`
          $ docker run -d --name kafka -p 9092:9092 apache/kafka:latest
          $ docker logs kafka | grep "Kafka Server started"`}`,
        `<b>Make a shortcut</b> so the commands are short (the tools live in <code>/opt/kafka/bin</code> inside the container).${sh`
          $ alias k='docker exec -it kafka /opt/kafka/bin/'
          # now: k kafka-topics.sh … (or just type the full docker exec line)`}`,
        `<b>Create a topic</b> with 3 partitions.${sh`
          $ docker exec -it kafka /opt/kafka/bin/kafka-topics.sh --bootstrap-server localhost:9092 --create --topic orders --partitions 3
          Created topic orders.`}`,
        `<b>Terminal A: produce with keys</b> (type <code>key:value</code>, Enter after each).${sh`
          $ docker exec -it kafka /opt/kafka/bin/kafka-console-producer.sh --bootstrap-server localhost:9092 --topic orders --property parse.key=true --property key.separator=:
          > ann:pizza
          > bob:burger
          > ann:cola
          > cat:taco`}`,
        `<b>Terminal B: consume</b>, printing key, partition and offset.${sh`
          $ docker exec -it kafka /opt/kafka/bin/kafka-console-consumer.sh --bootstrap-server localhost:9092 --topic orders --from-beginning --group kitchen --property print.key=true --property print.partition=true --property print.offset=true
          Partition:1  Offset:0  ann  pizza
          Partition:1  Offset:1  ann  cola
          Partition:0  Offset:0  bob  burger
          Partition:2  Offset:0  cat  taco`}<p>See? Both of Ann's events are in the <b>same partition</b>, in order. Across partitions the print order can be mixed.</p>`,
        `<b>Terminal C: a second consumer in the same group.</b> Run the same consumer command again (same <code>--group kitchen</code>). Now produce more lines in A: they are <b>split</b> between B and C. Stop C (Ctrl-C): B takes over everything after a short rebalance.`,
        `<b>Look at the group's bookmarks and lag.</b>${sh`
          $ docker exec -it kafka /opt/kafka/bin/kafka-consumer-groups.sh --bootstrap-server localhost:9092 --describe --group kitchen
          GROUP    TOPIC   PARTITION  CURRENT-OFFSET  LOG-END-OFFSET  LAG  CONSUMER-ID
          kitchen  orders  0          1               1               0    console-consumer-6c1…
          kitchen  orders  1          2               2               0    console-consumer-6c1…
          kitchen  orders  2          1               1               0    console-consumer-6c1…`}`,
        `<b>Rewind!</b> Stop all consumers in the group, then reset its offsets to the beginning and read everything again.${sh`
          $ docker exec -it kafka /opt/kafka/bin/kafka-consumer-groups.sh --bootstrap-server localhost:9092 --group kitchen --topic orders --reset-offsets --to-earliest --execute`}`,
        `<b>A brand-new group</b> (<code>--group analytics</code>) reads everything from the start too, without disturbing <code>kitchen</code>. That's fan-out.`,
        `<b>Clean up</b> when you're done.${sh`
          $ docker rm -f kafka`}`,
      ])}
    </div>

    <div class="block">
      <h3 class="block-title">🖥️ With a web UI (docker compose)</h3>
      <p>A UI makes topics, partitions, messages and consumer lag visible. Save this as <code>docker-compose.yml</code> and run <code>docker compose up -d</code>, then open <code>http://localhost:8080</code>.</p>
      ${yaml`
        services:
          kafka:
            image: apache/kafka:latest
            ports: ["9092:9092"]
            environment:
              KAFKA_NODE_ID: 1
              KAFKA_PROCESS_ROLES: broker,controller
              KAFKA_LISTENERS: INTERNAL://:29092,EXTERNAL://:9092,CONTROLLER://:9093
              KAFKA_ADVERTISED_LISTENERS: INTERNAL://kafka:29092,EXTERNAL://localhost:9092
              KAFKA_LISTENER_SECURITY_PROTOCOL_MAP: INTERNAL:PLAINTEXT,EXTERNAL:PLAINTEXT,CONTROLLER:PLAINTEXT
              KAFKA_INTER_BROKER_LISTENER_NAME: INTERNAL
              KAFKA_CONTROLLER_LISTENER_NAMES: CONTROLLER
              KAFKA_CONTROLLER_QUORUM_VOTERS: 1@kafka:9093
              KAFKA_OFFSETS_TOPIC_REPLICATION_FACTOR: 1
              KAFKA_TRANSACTION_STATE_LOG_REPLICATION_FACTOR: 1
              KAFKA_TRANSACTION_STATE_LOG_MIN_ISR: 1
          kafka-ui:
            image: ghcr.io/kafbat/kafka-ui:latest
            ports: ["8080:8080"]
            environment:
              KAFKA_CLUSTERS_0_NAME: local
              KAFKA_CLUSTERS_0_BOOTSTRAPSERVERS: kafka:29092
            depends_on: [kafka]`}
      <p>Notice the two listeners: containers talk to <code>kafka:29092</code>, your laptop talks to <code>localhost:9092</code>. That's <code>advertised.listeners</code> from {{ch:brokers}} in action.</p>
    </div>

    <div class="block">
      <h3 class="block-title">🧰 The everyday command-line tools</h3>
      ${table(["Tool", "What for", "Example"], [
        ["<code>kafka-topics.sh</code>", "Create, list, describe, delete topics; add partitions", "<code>--describe --topic orders</code>"],
        ["<code>kafka-console-producer.sh</code>", "Type messages into a topic", "<code>--topic orders</code>"],
        ["<code>kafka-console-consumer.sh</code>", "Print messages from a topic", "<code>--from-beginning</code>"],
        ["<code>kafka-consumer-groups.sh</code>", "List groups, see lag, reset offsets", "<code>--describe --group kitchen</code>"],
        ["<code>kafka-configs.sh</code>", "Read/change topic, broker, client configs", "<code>--alter --add-config retention.ms=86400000</code>"],
        ["<code>kafka-reassign-partitions.sh</code>", "Move partitions between brokers", "<code>--generate / --execute / --verify</code>"],
        ["<code>kafka-producer-perf-test.sh</code>", "Load-test producing", "<code>--num-records 1000000 --throughput -1</code>"],
        ["<code>kafka-metadata-quorum.sh</code>", "Inspect the KRaft controller quorum", "<code>describe --status</code>"],
      ])}
      <p>Prefer clicking? Popular UIs: <b>Kafbat UI</b>, <b>AKHQ</b>, <b>Redpanda Console</b>, <b>Conduktor</b>, Confluent Control Center. Handy CLIs: <b>kcat</b> (formerly kafkacat).</p>
    </div>

    ${recap([
      "<code>docker run -p 9092:9092 apache/kafka:latest</code> gives you a single-node KRaft Kafka.",
      "Console producer/consumer let you see keys → partitions and consumer groups splitting work.",
      "<code>kafka-consumer-groups.sh</code> shows offsets and <b>lag</b>, and can <b>rewind</b> a group.",
      "A web UI (Kafbat UI, AKHQ…) makes everything visible.",
    ])}
    `,
  });

  /* ================= Producers ================= */
  KF.add({
    id: "producers", part: "clients", level: 2, minutes: 22,
    title: "Producers: writing to Kafka",
    tag: "From send() to disk: serializers, partitioners, batches, compression, acks, retries and idempotence.",
    html: () => `
    <div class="split">
      <div>
        <p>Calling <code>producer.send(record)</code> looks instant, because it <b>is</b>: the record is put into an in-memory batch and a background <b>sender thread</b> ships batches to brokers. This is the secret of Kafka's throughput: it rarely sends one record at a time.</p>
        ${term([
          ["Serializer", "Turns your key & value objects into bytes (String, JSON, Avro, Protobuf…).", "var(--n-yellow)"],
          ["Partitioner", "Picks the partition (hash of key, or sticky for null keys).", "var(--n-green)"],
          ["Accumulator", "Per-partition batches waiting in memory (<code>buffer.memory</code>).", "var(--n-blue)"],
          ["Sender thread", "Drains ready batches, groups them per broker, sends, handles retries.", "var(--n-pink)"],
        ])}
      </div>
      ${stage("factory", "The producer packing factory", "press a button")}
    </div>

    <figure class="sketch-box scroll-x">
      <svg class="sketch" viewBox="0 0 900 230" role="img" aria-label="send → serializer → partitioner → accumulator batches → sender thread → brokers, ack back to callback">
        ${[["📝 send()", 20, "f-pink"], ["🔤 serialize", 150, "f-yellow"], ["🔀 partition", 280, "f-green"]].map(([t, x, f]) => `<rect x="${x}" y="80" width="110" height="56" rx="12" class="ink ${f}"/><text x="${x + 55}" y="114" text-anchor="middle" class="on-n">${t}</text>`).join("")}
        <path d="M130 108 h18" class="ink" marker-end="url(#arr)"/><path d="M260 108 h18" class="ink" marker-end="url(#arr)"/><path d="M390 108 h22" class="ink" marker-end="url(#arr)"/>
        <rect x="415" y="30" width="200" height="160" rx="14" class="ink f-blue"/><text x="515" y="54" text-anchor="middle" class="on-n">🧺 accumulator</text>
        ${[0, 1, 2].map((p) => `<text x="430" y="${88 + p * 38}" class="small on-n">P${p}</text>${Array.from({ length: [4, 2, 3][p] }, (_, i) => `<rect x="${456 + i * 30}" y="${70 + p * 38}" width="26" height="26" rx="5" class="thin f-card"/>`).join("")}`).join("")}
        <path d="M615 108 h30" class="ink" marker-end="url(#arr)"/>
        <rect x="648" y="80" width="112" height="56" rx="12" class="ink f-orange"/><text x="704" y="106" text-anchor="middle" class="on-n">🚚 sender</text><text x="704" y="126" text-anchor="middle" class="small on-n">thread</text>
        <path d="M760 108 h30" class="ink" marker-end="url(#arr)"/>
        <rect x="793" y="70" width="90" height="76" rx="12" class="ink f-purple"/><text x="838" y="104" text-anchor="middle" class="on-n">🖥️</text><text x="838" y="126" text-anchor="middle" class="small on-n">leaders</text>
        <path d="M838 150 C 838 215, 80 215, 75 140" class="dash" marker-end="url(#arr)"/>
        <text x="450" y="222" text-anchor="middle" class="small">✅ ack (or ❌ error) comes back → your callback / Future completes</text>
      </svg>
      <figcaption>Your thread only does the left part. The batching, compression, sending and retrying happen in the background.</figcaption>
    </figure>

    <div class="block">
      <h3 class="block-title">✍️ A producer in Java and Python</h3>
      ${tabs([
        { label: "☕ Java", html: java`
          Properties p = new Properties();
          p.put("bootstrap.servers", "kafka-1:9092,kafka-2:9092");
          p.put("key.serializer", "org.apache.kafka.common.serialization.StringSerializer");
          p.put("value.serializer", "org.apache.kafka.common.serialization.StringSerializer");
          p.put("acks", "all");                 // default since 3.0
          p.put("enable.idempotence", "true");  // default since 3.0: no duplicates on retry
          p.put("linger.ms", "10");             // wait up to 10 ms to fill a batch
          p.put("compression.type", "zstd");    // smaller batches on the wire and disk

          try (KafkaProducer<String, String> producer = new KafkaProducer<>(p)) {
              ProducerRecord<String, String> rec =
                  new ProducerRecord<>("orders", "ann", "{\"item\":\"pizza\"}");
              rec.headers().add("source", "checkout".getBytes());

              producer.send(rec, (meta, err) -> {        // runs on the sender thread
                  if (err != null) log.error("send failed", err);
                  else log.info("saved to {}-{} @ offset {}", meta.topic(), meta.partition(), meta.offset());
              });
          } // close() flushes outstanding batches` },
        { label: "🐍 Python", html: py`
          from confluent_kafka import Producer
          import json

          p = Producer({
              "bootstrap.servers": "kafka-1:9092,kafka-2:9092",
              "acks": "all",
              "enable.idempotence": True,
              "linger.ms": 10,
              "compression.type": "zstd",
          })

          def on_delivery(err, msg):
              if err: print("❌", err)
              else:   print(f"✅ {msg.topic()}[{msg.partition()}] @ {msg.offset()}")

          p.produce("orders", key="ann", value=json.dumps({"item": "pizza"}), on_delivery=on_delivery)
          p.poll(0)     # serve delivery callbacks
          p.flush()     # before exiting: wait for everything in flight` },
        { label: "🟨 Node.js", html: js`
          import { Kafka } from "kafkajs";

          const kafka = new Kafka({ clientId: "checkout", brokers: ["kafka-1:9092"] });
          const producer = kafka.producer({ idempotent: true });

          await producer.connect();
          await producer.send({
            topic: "orders",
            messages: [{ key: "ann", value: JSON.stringify({ item: "pizza" }) }],
          });
          await producer.disconnect();` },
      ])}
      <div class="note orange"><h4>⚠️ Three ways to send</h4><p><b>Fire-and-forget</b> (ignore the result: you'll never know about failures), <b>synchronous</b> (<code>send(rec).get()</code>: safe but slow, one round-trip per record), <b>asynchronous with a callback</b> (fast <i>and</i> you learn about failures). Use the callback style.</p></div>
    </div>

    <div class="block">
      <h3 class="block-title">📦 Batching: the throughput secret</h3>
      <p>A batch for a partition is sent when it's <b>full</b> (<code>batch.size</code>, 16 KB default) or has <b>waited long enough</b> (<code>linger.ms</code>, 5 ms default since Kafka 4.0), whichever comes first. Bigger batches = fewer requests and better compression, at the cost of a few ms of latency.</p>
      ${KF.bars([
        { label: "linger 0", v: 35, c: "var(--blue)", text: "many tiny requests" },
        { label: "linger 5", v: 70, c: "var(--purple)", text: "good default" },
        { label: "linger 20", v: 92, c: "var(--green)", text: "max throughput" },
      ], "Illustrative throughput for a busy producer: a little waiting buys a lot of efficiency.")}
      ${table(["Setting", "Default", "What it does"], [
        ["<code>batch.size</code>", "16384 (16 KB)", "Max bytes per partition batch. 64-256 KB is common for high throughput."],
        ["<code>linger.ms</code>", "5 (since 4.0; was 0)", "How long to wait for more records before sending a batch."],
        ["<code>compression.type</code>", "none", "<code>zstd</code> or <code>lz4</code> recommended; whole batches are compressed."],
        ["<code>buffer.memory</code>", "32 MB", "Total memory for waiting batches. When full, <code>send()</code> blocks…"],
        ["<code>max.block.ms</code>", "60000", "…for up to this long, then throws."],
        ["<code>max.request.size</code>", "1 MB", "Largest request (and so largest single record) the producer will send."],
      ])}
    </div>

    <div class="block">
      <h3 class="block-title">🔁 Retries without duplicates: the idempotent producer</h3>
      ${stepper({
        title: "Why retries used to create duplicates, and how idempotence fixes it",
        steps: [
          { note: "The producer sends batch <b>#7</b>. The broker writes it…", log: { rows: [{ label: "P0", cells: ["a", "b", { v: "c", hot: true }] }], arrow: false, minW: 300 } },
          { note: "…but the <b>ack gets lost</b> on the network (timeout). The producer can't tell whether the write happened, so it <b>retries</b>.", log: { rows: [{ label: "P0", cells: ["a", "b", "c"] }], arrow: false, minW: 300 }, html: `<p class="hand" style="font-size:1.3rem;text-align:center">📨 → 🖥️ ✅ … ✉️💨 (ack lost) … ⏰ retry!</p>` },
          { note: "<b>Without idempotence</b>: the broker happily appends it again. Duplicate! 😬", log: { rows: [{ label: "P0", cells: ["a", "b", "c", { v: "c", c: "var(--n-red)" }] }], arrow: false, minW: 300 } },
          { note: "<b>With idempotence</b> (default since 3.0): each producer has a <b>producer id</b> and numbers every batch per partition (<b>sequence number</b>). The broker sees \"PID 42, seq 7 again? Already have it\" and just re-sends the ack. Exactly one copy, and order is kept even with up to 5 requests in flight.", log: { rows: [{ label: "P0", cells: ["a", "b", { v: "c", c: "var(--n-green)" }] }], arrow: false, minW: 300 }, html: `<div class="formula">broker remembers: (producerId=42, partition=0) → last seq = 7 ✔ duplicate dropped</div>` },
        ],
      })}
      ${table(["Setting", "Default", "Meaning"], [
        ["<code>enable.idempotence</code>", "true (3.0+)", "Dedupe retries per partition per producer session."],
        ["<code>acks</code>", "all (3.0+)", "Required for idempotence."],
        ["<code>retries</code>", "2147483647", "Basically \"keep retrying\"…"],
        ["<code>delivery.timeout.ms</code>", "120000", "…but give up after 2 minutes total and report an error."],
        ["<code>max.in.flight.requests.per.connection</code>", "5", "Unacked requests per broker; ≤ 5 keeps order with idempotence."],
      ])}
      <p>Note: idempotence protects against <b>retries of the same send</b>. If your app crashes and re-sends from scratch, that's a new producer session and a new record. For end-to-end exactly-once, see {{ch:delivery-guarantees}}.</p>
    </div>

    <div class="block">
      <h3 class="block-title">💥 Errors you'll meet</h3>
      ${table(["Error", "Retriable?", "What it means"], [
        ["<code>NotLeaderOrFollowerException</code>", { t: "yes", c: "yes" }, "Leader moved; client refreshes metadata and retries."],
        ["<code>NotEnoughReplicasException</code>", { t: "yes", c: "yes" }, "ISR below min.insync.replicas; waits for replicas to come back."],
        ["<code>TimeoutException</code>", { t: "yes, until delivery.timeout", c: "mid" }, "Broker slow or unreachable; buffer may fill up."],
        ["<code>RecordTooLargeException</code>", { t: "no", c: "no" }, "Record bigger than max.request.size / message.max.bytes."],
        ["<code>SerializationException</code>", { t: "no", c: "no" }, "Your data can't be turned into bytes (bug or schema mismatch)."],
        ["<code>TopicAuthorizationException</code>", { t: "no", c: "no" }, "No ACL permission to write that topic."],
      ])}
    </div>

    <div class="block">
      <h3 class="block-title">🎯 Quick check</h3>
      ${quiz([
        { q: "send() returned instantly. Is the record safely on the broker?", opts: ["Yes", "Not yet: it's in a batch in memory; wait for the callback/Future"], ok: 1, why: "send() is asynchronous. Only the ack (callback without error) means it's stored." },
        { q: "You want more throughput and can accept +10 ms latency. What do you raise?", opts: ["linger.ms and batch.size (and enable compression)", "acks=0", "max.block.ms"], ok: 0, why: "Bigger, fuller batches and compression are the main throughput levers. Dropping to acks=0 risks data." },
        { q: "What does the idempotent producer prevent?", opts: ["Duplicates caused by its own internal retries", "Duplicates caused by your app re-sending after a crash", "All duplicates anywhere"], ok: 0, why: "It dedupes retries within one producer session using PID + sequence numbers." },
        { q: "Your app exits without calling flush()/close(). Risk?", opts: ["None", "Records still sitting in batches are lost"], ok: 1, why: "Always close() or flush() the producer on shutdown." },
      ])}
    </div>

    ${recap([
      "<code>send()</code> → serializer → partitioner → per-partition <b>batches</b> → background <b>sender</b> → leader → ack.",
      "Throughput knobs: <code>linger.ms</code>, <code>batch.size</code>, <code>compression.type</code>.",
      "Safety: <code>acks=all</code> + <code>enable.idempotence=true</code> (both default since 3.0).",
      "Use async sends <b>with callbacks</b>; always <code>flush()</code>/<code>close()</code> on shutdown.",
    ])}
    `,
  });

  /* ================= Consumers ================= */
  KF.add({
    id: "consumers", part: "clients", level: 2, minutes: 24,
    title: "Consumers & consumer groups",
    tag: "The poll loop, sharing partitions in a group, heartbeats, rebalances and lag.",
    html: () => `
    <div class="split">
      <div>
        <p>A consumer <b>pulls</b>: it calls <code>poll()</code> in a loop and gets back a batch of records from the partitions it owns. Pull means a slow consumer is never flooded: it just asks less often.</p>
        <p>Consumers with the same <code>group.id</code> form a <b>consumer group</b>. Kafka shares the topic's partitions among them: <b>each partition goes to exactly one member</b>. Add members to go faster (up to the number of partitions); if a member dies, its partitions move to the others.</p>
      </div>
      ${stage("workers", "A consumer group sharing lanes", "add & remove workers")}
    </div>

    ${eli5(`<p>A pizza shop with <b>3 ovens</b> (partitions) and some <b>cooks</b> (consumers). Each oven is looked after by exactly one cook, so nobody bumps into each other. 1 cook? They run between all 3 ovens. 3 cooks? One oven each. 5 cooks? Two stand around with nothing to do. If a cook goes home, their oven is handed to someone else. That hand-over is a <b>rebalance</b>.</p>`, "🍕")}

    <div class="block">
      <h3 class="block-title">🔁 The poll loop</h3>
      ${tabs([
        { label: "☕ Java", html: java`
          Properties p = new Properties();
          p.put("bootstrap.servers", "kafka-1:9092");
          p.put("group.id", "kitchen");
          p.put("key.deserializer", "org.apache.kafka.common.serialization.StringDeserializer");
          p.put("value.deserializer", "org.apache.kafka.common.serialization.StringDeserializer");
          p.put("enable.auto.commit", "false");     // we'll commit ourselves (next chapter)
          p.put("auto.offset.reset", "earliest");   // new group? start at the beginning

          try (KafkaConsumer<String, String> c = new KafkaConsumer<>(p)) {
              c.subscribe(List.of("orders"));
              while (running) {
                  ConsumerRecords<String, String> recs = c.poll(Duration.ofMillis(500));
                  for (ConsumerRecord<String, String> r : recs) {
                      cook(r.key(), r.value());               // your business logic
                  }
                  c.commitSync();                            // bookmark: all of these are done
              }
          }` },
        { label: "🐍 Python", html: py`
          from confluent_kafka import Consumer

          c = Consumer({
              "bootstrap.servers": "kafka-1:9092",
              "group.id": "kitchen",
              "enable.auto.commit": False,
              "auto.offset.reset": "earliest",
          })
          c.subscribe(["orders"])
          try:
              while running:
                  msg = c.poll(0.5)
                  if msg is None: continue
                  if msg.error(): print(msg.error()); continue
                  cook(msg.key(), msg.value())
                  c.commit(message=msg, asynchronous=False)
          finally:
              c.close()   # leave the group cleanly → fast rebalance` },
      ])}
      <div class="note"><h4>🧵 One consumer per thread</h4><p>A <code>KafkaConsumer</code> is <b>not thread-safe</b>. Scale out with more consumer instances (threads, processes or pods) in the same group, not by sharing one consumer between threads.</p></div>
    </div>

    <div class="block">
      <h3 class="block-title">📏 Consumers vs partitions</h3>
      ${table(["Partitions", "Consumers in group", "Result"], [
        ["6", "1", "One consumer reads all 6. Works, but no parallelism."],
        ["6", "3", "2 partitions each. 👍"],
        { cls: "hi-row", cells: ["6", "6", "1 each: maximum parallelism for this topic."] },
        ["6", "8", "6 busy, <b>2 idle</b> (handy as hot spares, nothing more)."],
      ])}
      <p>Need more parallelism than partitions? Either add partitions, or process records <b>concurrently inside</b> one consumer (a worker pool with per-key ordering, e.g. Confluent's Parallel Consumer). Different <b>groups</b> each get every record: group = "a team that needs this data".</p>
    </div>

    <div class="block">
      <h3 class="block-title">💓 Heartbeats, timeouts and "am I still alive?"</h3>
      <p>One broker acts as the <b>group coordinator</b> for each group. Members prove they're alive in two ways:</p>
      ${table(["Setting", "Default", "If exceeded…"], [
        ["<code>heartbeat.interval.ms</code>", "3000", "How often a background thread says \"I'm here\"."],
        ["<code>session.timeout.ms</code>", "45000", "No heartbeat for this long → the member is declared dead (crash, network split)."],
        ["<code>max.poll.interval.ms</code>", "300000 (5 min)", "Max time between two <code>poll()</code> calls. Slower → the member is kicked out (it's stuck in processing)."],
        ["<code>max.poll.records</code>", "500", "Max records one poll returns. Lower it if processing each record is slow."],
      ])}
      <div class="note orange"><h4>😵 The classic bug</h4><p>Processing one poll's 500 records takes 6 minutes → <code>max.poll.interval.ms</code> expires → the consumer is kicked out → rebalance → another member gets the partition and re-processes the uncommitted records → it's also too slow → rebalance storm. Fix: lower <code>max.poll.records</code>, speed up processing, or raise the interval.</p></div>
    </div>

    <div class="block">
      <h3 class="block-title">🔄 Rebalancing</h3>
      <p>A <b>rebalance</b> reshuffles partitions when members join or leave, or when partitions are added. How painful it is depends on the protocol:</p>
      ${tabs([
        { label: "🛑 Eager (old)", html: `<p>Everybody <b>stops</b> and gives up <b>all</b> partitions, then everything is re-assigned. Simple, but the whole group pauses: "stop-the-world".</p>${L({ rows: [{ label: "before", cells: [{ v: "A", c: "var(--n-pink)" }, { v: "A", c: "var(--n-pink)" }, { v: "B", c: "var(--n-blue)" }, { v: "B", c: "var(--n-blue)" }], offsets: false }, { label: "pause", cells: [{ v: "—", dim: true }, { v: "—", dim: true }, { v: "—", dim: true }, { v: "—", dim: true }], offsets: false }, { label: "after", cells: [{ v: "A", c: "var(--n-pink)" }, { v: "B", c: "var(--n-blue)" }, { v: "C", c: "var(--n-green)" }, { v: "A", c: "var(--n-pink)" }], offsets: false }], offsets: false, arrow: false, cw: 60, minW: 360, caption: "C joins: all 4 partitions stop, even the ones that don't move." })}` },
        { label: "🤝 Cooperative (incremental)", html: `<p>Only the partitions that actually <b>move</b> are revoked; everyone else keeps working. Use <code>CooperativeStickyAssignor</code>.</p>${L({ rows: [{ label: "before", cells: [{ v: "A", c: "var(--n-pink)" }, { v: "A", c: "var(--n-pink)" }, { v: "B", c: "var(--n-blue)" }, { v: "B", c: "var(--n-blue)" }], offsets: false }, { label: "after", cells: [{ v: "A", c: "var(--n-pink)" }, { v: "C", c: "var(--n-green)", hot: true }, { v: "B", c: "var(--n-blue)" }, { v: "B", c: "var(--n-blue)" }], offsets: false }], offsets: false, arrow: false, cw: 60, minW: 360, caption: "C joins: only one partition moves; the rest never stop." })}` },
        { label: "🆕 KIP-848 (Kafka 4.0)", html: `<p>The <b>next-generation protocol</b>: the <b>broker</b> computes assignments and members reconcile one by one, with no group-wide barrier. Faster, simpler clients, fewer storms. Opt in on the client with:</p>${props`
          group.protocol=consumer
          # optional: group.remote.assignor=uniform  (or range)`}<p>It's generally available since Kafka 4.0; the classic protocol is still supported.</p>` },
        { label: "📌 Static membership", html: `<p>Give each member a stable id (<code>group.instance.id=kitchen-pod-3</code>). If it restarts within <code>session.timeout.ms</code> (e.g. a rolling deploy), it gets the <b>same partitions back</b> with no rebalance at all.</p>` },
      ])}
      ${table(["Assignor", "How it shares partitions"], [
        ["<code>RangeAssignor</code>", "Per topic, consecutive ranges. Good for co-partitioned joins; can be uneven across many topics."],
        ["<code>RoundRobinAssignor</code>", "Deals partitions one by one like cards. Even, but moves a lot on rebalance."],
        ["<code>StickyAssignor</code>", "Even, and keeps previous assignments where possible."],
        { cls: "hi-row", cells: ["<code>CooperativeStickyAssignor</code>", "Sticky + incremental (no stop-the-world). Good default for the classic protocol."] },
      ])}
    </div>

    <div class="block">
      <h3 class="block-title">📉 Lag: the number to watch</h3>
      <div class="formula">lag (per partition) = log end offset − committed offset of the group</div>
      ${L({ rows: [{ label: "P0", cells: Array.from({ length: 12 }, (_, i) => (i < 5 ? { v: "✓", c: "var(--n-green)" } : { v: "⏳", c: "var(--n-yellow)" })), marks: [{ at: 5, text: "committed = 5", c: "var(--pink)" }, { at: 12, text: "LEO = 12", c: "var(--green)", up: true }], end: true }], caption: "Lag = 12 − 5 = 7 records waiting." })}
      <p>Lag that stays flat is fine. Lag that <b>keeps growing</b> means consumers can't keep up: scale out, speed up processing, or investigate a stuck consumer. Monitor it with <code>kafka-consumer-groups.sh</code>, Burrow, or your metrics stack ({{ch:operations}}).</p>
    </div>

    <div class="block">
      <h3 class="block-title">🎯 Quick check</h3>
      ${quiz([
        { q: "12 partitions, you need 3 independent apps each to see every event. How many consumer groups?", opts: ["1 group with 3 consumers", "3 groups (one per app)", "12 groups"], ok: 1, why: "Each app is its own group. Within each group, add consumers to split the work." },
        { q: "A consumer takes 10 minutes to process one poll. What happens with default settings?", opts: ["Nothing", "It exceeds max.poll.interval.ms (5 min), gets kicked out, and the group rebalances"], ok: 1, why: "Process faster, poll fewer records, or raise max.poll.interval.ms." },
        { q: "Which avoids stopping all consumers during a rebalance?", opts: ["Eager rebalancing", "Cooperative rebalancing or the KIP-848 protocol"], ok: 1, why: "Incremental approaches only move the partitions that change owner." },
        { q: "Can two threads share one KafkaConsumer?", opts: ["Yes", "No, it's not thread-safe"], ok: 1, why: "Use one consumer per thread (or a worker pool behind one consumer)." },
      ])}
    </div>

    ${recap([
      "Consumers <b>pull</b> with a <code>poll()</code> loop.",
      "Same <code>group.id</code> = share the work: one partition → one member. Different groups each see everything.",
      "Liveness: heartbeats (<code>session.timeout.ms</code>) and poll frequency (<code>max.poll.interval.ms</code>).",
      "Rebalances: prefer <b>cooperative-sticky</b>, <b>static membership</b>, or the new <b>KIP-848</b> protocol.",
      "Watch <b>lag</b>; growing lag = consumers can't keep up.",
    ])}
    `,
  });

  /* ================= Offsets & commits ================= */
  KF.add({
    id: "offsets-commits", part: "clients", level: 3, minutes: 18,
    title: "Offsets & commits: bookmarks",
    tag: "Where a group's bookmarks live, when to save them, and how to rewind time.",
    html: () => `
    <div class="split">
      <div>
        <p>When a consumer finishes some records it <b>commits</b> an offset: "group <code>kitchen</code>, partition 0: next, read offset 42". Kafka stores these bookmarks in a special internal, compacted topic called <code>__consumer_offsets</code>.</p>
        <p>If a consumer restarts, or its partition moves to another member, reading resumes from the <b>last committed offset</b>. So <b>when</b> you commit decides what happens after a crash.</p>
        <div class="note"><h4>☝️ Off-by-one alert</h4><p>The committed offset is the <b>next</b> record to read, i.e. <i>last processed + 1</i>. The Java client's <code>commitSync()</code> handles this for you; when committing manually, commit <code>record.offset() + 1</code>.</p></div>
      </div>
      ${stage("bookmarks", "Bookmarks and a crash", "press a button")}
    </div>

    ${eli5(`<p>You're reading a long book. After each chapter you move your <b>bookmark</b>. If you fall asleep, you start again at the bookmark. Move the bookmark <b>before</b> reading a chapter and fall asleep halfway? You'll skip the rest of it. Move it <b>after</b>? You might re-read a few pages. Re-reading is usually the safer mistake.</p>`, "🔖")}

    <div class="block">
      <h3 class="block-title">⏱️ Commit before or after processing?</h3>
      ${stepper({
        title: "The same crash, two commit strategies",
        steps: [
          { note: "The consumer polls offsets 10-14.", log: { rows: [{ label: "P0", start: 10, cells: ["o", "o", "o", "o", "o"], marks: [{ at: 0, text: "committed 10", c: "var(--pink)" }] }], start: 10, arrow: false, minW: 320 } },
          { note: "<b>Strategy A: commit first</b> (commit 15), then process. It processes 10, 11, then 💥 crashes.", log: { rows: [{ label: "P0", start: 10, cells: [{ v: "✓", c: "var(--n-green)" }, { v: "✓", c: "var(--n-green)" }, { v: "💥", c: "var(--n-red)" }, "o", "o"], end: "15", marks: [{ at: 5, text: "committed 15", c: "var(--pink)" }] }], start: 10, arrow: false, minW: 320 } },
          { note: "After restart it resumes at 15. Records <b>12, 13, 14 were never processed</b>. That's <b>at-most-once</b>: no duplicates, but possible loss.", log: { rows: [{ label: "P0", start: 10, cells: [{ v: "✓", c: "var(--n-green)" }, { v: "✓", c: "var(--n-green)" }, { v: "❌", c: "var(--n-red)" }, { v: "❌", c: "var(--n-red)" }, { v: "❌", c: "var(--n-red)" }], end: "15", marks: [{ at: 5, text: "resume here", c: "var(--pink)" }] }], start: 10, arrow: false, minW: 320 } },
          { note: "<b>Strategy B: process first, then commit.</b> It processes 10, 11, 12, then 💥 crashes before committing. Committed is still 10.", log: { rows: [{ label: "P0", start: 10, cells: [{ v: "✓", c: "var(--n-green)" }, { v: "✓", c: "var(--n-green)" }, { v: "✓", c: "var(--n-green)" }, { v: "💥", c: "var(--n-red)" }, "o"], marks: [{ at: 0, text: "committed 10", c: "var(--pink)" }] }], start: 10, arrow: false, minW: 320 } },
          { note: "After restart it resumes at 10 and processes 10, 11, 12 <b>again</b>. That's <b>at-least-once</b>: nothing lost, but duplicates are possible, so make processing <b>idempotent</b> (safe to repeat). This is the usual choice.", log: { rows: [{ label: "P0", start: 10, cells: [{ v: "✓✓", c: "var(--n-yellow)" }, { v: "✓✓", c: "var(--n-yellow)" }, { v: "✓✓", c: "var(--n-yellow)" }, { v: "✓", c: "var(--n-green)" }, { v: "✓", c: "var(--n-green)" }], marks: [{ at: 0, text: "resume here", c: "var(--pink)" }] }], start: 10, arrow: false, minW: 320 } },
        ],
      })}
    </div>

    <div class="block">
      <h3 class="block-title">🤖 Auto-commit vs ✋ manual</h3>
      <div class="grid g2">
        <div class="card c-top" style="border-top-color:var(--blue)"><h4>🤖 Auto-commit (default)</h4><p><code>enable.auto.commit=true</code>: every <code>auto.commit.interval.ms</code> (5 s), inside <code>poll()</code>, the client commits the offsets returned by the <b>previous</b> poll.</p><p>✅ If you fully process each batch <b>before</b> calling poll again, this is at-least-once. ❌ If you hand records to <b>other threads</b> and poll again immediately, offsets get committed for work that isn't done: crash = loss.</p></div>
        <div class="card c-top" style="border-top-color:var(--green)"><h4>✋ Manual commit</h4><p><code>enable.auto.commit=false</code>, then commit when <b>you</b> know the work is done.</p><ul><li><code>commitSync()</code>: blocks and retries. Safe, slower.</li><li><code>commitAsync(callback)</code>: doesn't block, no retry. Fast.</li><li>Common pattern: <code>commitAsync</code> in the loop, <code>commitSync</code> on shutdown and on partition revoke.</li></ul></div>
      </div>
      ${java`
        consumer.subscribe(List.of("orders"), new ConsumerRebalanceListener() {
            public void onPartitionsRevoked(Collection<TopicPartition> parts) {
                consumer.commitSync(currentOffsets);   // save progress before we lose them
            }
            public void onPartitionsAssigned(Collection<TopicPartition> parts) { }
        });

        while (running) {
            for (ConsumerRecord<String, String> r : consumer.poll(Duration.ofMillis(500))) {
                process(r);
                currentOffsets.put(new TopicPartition(r.topic(), r.partition()),
                                   new OffsetAndMetadata(r.offset() + 1));   // +1 = next to read
            }
            consumer.commitAsync(currentOffsets, null);
        }`}
    </div>

    <div class="block">
      <h3 class="block-title">🆕 Where does a brand-new group start?</h3>
      ${table(["<code>auto.offset.reset</code>", "Meaning", "Good for"], [
        ["<code>latest</code> (default)", "Only records written <b>after</b> the group starts", "Live alerts, where history doesn't matter"],
        ["<code>earliest</code>", "From the oldest record still kept", "Building state, analytics, most business consumers"],
        ["<code>none</code>", "Throw an error if no committed offset exists", "When starting position must be chosen explicitly"],
      ])}
      <p>It also applies when a committed offset is <b>out of range</b> (e.g. the records it pointed to were deleted by retention). Committed offsets of an empty group are themselves kept for <code>offsets.retention.minutes</code> (7 days) before being forgotten.</p>
    </div>

    <div class="block">
      <h3 class="block-title">⏪ Time travel: resetting offsets</h3>
      <p>Stop the group's consumers first (resets only work on an inactive group), then:</p>
      ${sh`
        # preview what would happen (default is a dry run)
        $ kafka-consumer-groups.sh --bootstrap-server kafka:9092 --group kitchen --topic orders --reset-offsets --to-datetime 2026-12-11T09:00:00.000 --dry-run

        # other targets: --to-earliest  --to-latest  --to-offset 4200  --shift-by -500  --by-duration PT2H
        $ kafka-consumer-groups.sh --bootstrap-server kafka:9092 --group kitchen --topic orders --reset-offsets --to-datetime 2026-12-11T09:00:00.000 --execute`}
      <p>In code: <code>consumer.seek(partition, offset)</code>, <code>seekToBeginning()</code>, <code>seekToEnd()</code>, or <code>offsetsForTimes()</code>.</p>
    </div>

    <div class="block">
      <h3 class="block-title">🎯 Quick check</h3>
      ${quiz([
        { q: "You processed the record at offset 41. What offset should you commit?", opts: ["41", "42"], ok: 1, why: "The committed offset is the next one to read: 41 + 1 = 42." },
        { q: "Process-then-commit gives you…", opts: ["At-most-once", "At-least-once (possible duplicates after a crash)", "Exactly-once"], ok: 1, why: "Work done but not yet committed is redone after a crash." },
        { q: "A new analytics group should see all history. Which setting?", opts: ["auto.offset.reset=latest", "auto.offset.reset=earliest"], ok: 1, why: "earliest starts from the oldest retained record when the group has no committed offset." },
        { q: "Where are committed offsets stored?", opts: ["In ZooKeeper", "In the internal compacted topic __consumer_offsets", "On the consumer's disk"], ok: 1, why: "Since 0.9 offsets live in Kafka itself, in <code>__consumer_offsets</code>." },
      ])}
    </div>

    ${recap([
      "Committed offset = <b>next</b> record to read; stored in <code>__consumer_offsets</code>.",
      "Commit <b>after</b> processing → at-least-once (usual). Before → at-most-once.",
      "Auto-commit is fine for synchronous processing; go manual when work is async or must be precise.",
      "<code>auto.offset.reset</code> decides where a new group starts; <code>--reset-offsets</code> lets you rewind.",
    ])}
    `,
  });

  /* ================= Delivery guarantees ================= */
  KF.add({
    id: "delivery-guarantees", part: "clients", level: 4, minutes: 24,
    title: "At-most, at-least, exactly once",
    tag: "Where duplicates and losses come from, and how idempotence and transactions give exactly-once.",
    html: () => `
    <div class="split">
      <div>
        <p>In any system where messages cross a network, things fail halfway. The question is what you get after a failure:</p>
        ${term([
          ["At-most-once 🙈", "Every message is processed 0 or 1 times. Losses possible, never duplicates.", "var(--n-red)"],
          ["At-least-once 🔁", "1 or more times. Never lost, duplicates possible. The common default.", "var(--n-yellow)"],
          ["Exactly-once 🎯", "The <b>effect</b> happens once, even with retries and crashes.", "var(--n-green)"],
        ])}
      </div>
      ${stage("stamps", "Three kinds of delivery", "press a button")}
    </div>

    ${eli5(`<p>You send your grandma a birthday card. <b>At-most-once</b>: you post it once; if it gets lost, tough luck. <b>At-least-once</b>: you keep posting cards until she phones to say thanks, so she might get two. <b>Exactly-once</b>: she gets several but has a rule "I only put up one card per person per birthday", so on her shelf there's exactly one. Exactly-once is usually <b>at-least-once + duplicate detection</b>.</p>`, "💌")}

    <div class="block">
      <h3 class="block-title">🗺️ Where duplicates and losses sneak in</h3>
      ${table(["Hop", "What can go wrong", "Kafka's fix"], [
        ["Producer → broker", "Ack lost → retry → duplicate", "<b>Idempotent producer</b> (default): PID + sequence numbers"],
        ["Broker storage", "Leader dies before copying → loss", "<code>acks=all</code>, RF=3, <code>min.insync.replicas=2</code>"],
        ["Consumer processing", "Crash between processing and committing → reprocess", "Commit after processing; idempotent processing; or transactions"],
        ["Consume → produce (Kafka to Kafka)", "Output written but input offset not committed → duplicate output", "<b>Transactions</b>: write output + commit offsets atomically"],
        ["Consume → external system (DB, email, API)", "Side effect done, commit lost → repeated side effect", "Idempotent writes (upserts, dedupe by event id) or store offsets in the same DB transaction"],
      ])}
    </div>

    <div class="block">
      <h3 class="block-title">🧾 Transactions: all or nothing across partitions</h3>
      <p>A <b>transactional producer</b> can write to several partitions/topics <b>and</b> commit consumer offsets as one atomic unit. Either everything becomes visible, or nothing does. This is how a <b>read → process → write</b> app gets exactly-once.</p>
      ${java`
        props.put("transactional.id", "payment-processor-1");   // stable per app instance/partition set
        producer.initTransactions();      // fences off any older "zombie" with the same id

        while (running) {
            ConsumerRecords<String, String> in = consumer.poll(Duration.ofMillis(500));
            producer.beginTransaction();
            try {
                for (ConsumerRecord<String, String> r : in) {
                    producer.send(new ProducerRecord<>("payments-validated", r.key(), validate(r.value())));
                }
                producer.sendOffsetsToTransaction(nextOffsets(in), consumer.groupMetadata());
                producer.commitTransaction();          // outputs + input offsets, atomically ✅
            } catch (ProducerFencedException e) {
                producer.close(); break;               // a newer instance took over
            } catch (KafkaException e) {
                producer.abortTransaction();           // nothing becomes visible
                rewindToLastCommitted(consumer);
            }
        }`}
      ${L({ rows: [{ label: "out-P0", cells: [{ v: "a", c: "var(--n-green)" }, { v: "C✓", c: "var(--n-purple)" }, { v: "b", c: "var(--n-red)" }, { v: "c", c: "var(--n-red)" }, { v: "A✗", c: "var(--n-purple)" }, { v: "d", c: "var(--n-yellow)" }], marks: [{ at: 1, text: "commit marker", c: "var(--purple)" }, { at: 4, text: "abort marker", c: "var(--red)", row: 1 }, { at: 5, text: "LSO", c: "var(--orange)", up: true }] }], cw: 58, caption: "Transactions write control markers into the log. read_committed consumers skip aborted records (b, c) and stop at the Last Stable Offset (LSO): d's transaction isn't finished yet." })}
      ${table(["Piece", "Role"], [
        ["<code>transactional.id</code>", "A stable name for the producer; lets Kafka fence zombies and recover unfinished transactions after a restart."],
        ["Transaction coordinator", "A broker that tracks the transaction's state in the internal topic <code>__transaction_state</code>."],
        ["Control markers", "COMMIT / ABORT records written to every partition the transaction touched."],
        ["<code>isolation.level=read_committed</code>", "Consumer setting: only see committed transactional records (default is <code>read_uncommitted</code>)."],
        ["Last Stable Offset (LSO)", "read_committed consumers can't read past the first still-open transaction."],
      ])}
      <div class="note blue"><h4>🌊 Easiest path: let Kafka Streams do it</h4><p>In Kafka Streams it's one line: <code>processing.guarantee=exactly_once_v2</code>. Streams handles transactions, fencing and offsets for you ({{ch:streams}}).</p></div>
    </div>

    <div class="block">
      <h3 class="block-title">🧱 The edge of exactly-once</h3>
      <p>Kafka's exactly-once covers <b>Kafka → Kafka</b>. The moment you charge a card, send an email or write to Postgres, Kafka can't roll that back. For those, design your consumer to be <b>idempotent</b>:</p>
      ${tabs([
        { label: "🔑 Dedupe by event id", html: sql`
          -- keep a table of processed event ids, in the same DB transaction as the work
          BEGIN;
          INSERT INTO processed_events (event_id) VALUES ('evt-7f3a');   -- fails if seen before
          UPDATE accounts SET balance = balance - 30 WHERE id = 'ann';
          COMMIT;` },
        { label: "📝 Upserts", html: sql`
          -- writing the same event twice gives the same result
          INSERT INTO orders (order_id, status, updated_at)
          VALUES (42, 'PAID', '2026-12-12T19:02:11Z')
          ON CONFLICT (order_id) DO UPDATE SET status = EXCLUDED.status, updated_at = EXCLUDED.updated_at;` },
        { label: "📍 Offsets in your DB", html: `<p>Store the consumed offset in the <b>same database transaction</b> as the result. On startup, read it and <code>seek()</code> there instead of using Kafka's committed offset. Result and bookmark can never disagree.</p>` },
        { label: "📤 Outbox (producer side)", html: `<p>The mirror problem: you want to update your DB <b>and</b> publish an event. Writing to both is a "dual write" that can half-fail. Instead, write the event into an <code>outbox</code> table in the <b>same DB transaction</b>, and let a CDC tool (Debezium) stream that table into Kafka. More in {{ch:patterns}}.</p>` },
      ])}
    </div>

    <div class="block">
      <h3 class="block-title">🎯 Quick check</h3>
      ${quiz([
        { q: "Which pair makes a consume-transform-produce app exactly-once inside Kafka?", opts: ["acks=1 and auto-commit", "A transactional producer with sendOffsetsToTransaction + read_committed downstream", "More partitions"], ok: 1, why: "Outputs and input offsets commit atomically; downstream ignores aborted data." },
        { q: "Your consumer sends emails. Can Kafka transactions stop duplicate emails after a crash?", opts: ["Yes", "No: external side effects need idempotency (e.g. remember sent event ids)"], ok: 1, why: "Kafka can't un-send an email. Dedupe on your side." },
        { q: "What does a consumer with the default isolation.level see?", opts: ["Only committed transactional records", "Everything, including records from aborted transactions (read_uncommitted)"], ok: 1, why: "Set <code>isolation.level=read_committed</code> to skip aborted/open transactions." },
        { q: "What does transactional.id let Kafka do when an old instance comes back from a long GC pause?", opts: ["Merge their writes", "Fence it (ProducerFencedException) so only the newest instance can write"], ok: 1, why: "Each initTransactions bumps the epoch; the zombie's writes are rejected." },
      ])}
    </div>

    ${recap([
      "At-most-once = commit first; at-least-once = commit after (+ idempotent processing).",
      "Idempotent producer removes retry duplicates; <code>acks=all</code> + replication removes storage loss.",
      "<b>Transactions</b> make read-process-write atomic; consumers use <code>read_committed</code>.",
      "Exactly-once ends at Kafka's edge: external effects need <b>idempotency</b>, dedupe or the <b>outbox</b> pattern.",
    ])}
    `,
  });
})();
