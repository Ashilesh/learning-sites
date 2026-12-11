/* Part 7 · Kafka in production (2) — operations, security, cloud-k8s, real-world */
(function () {
  const { stage, eli5, flips, tabs, table, quiz, recap, term, steps, stepper } = KF;
  const L = KF.log;

  /* ================= Operations ================= */
  KF.add({
    id: "operations", part: "production", level: 4, minutes: 22,
    title: "Operations & monitoring",
    tag: "The metrics that matter, the tools to watch them, and how to upgrade, grow and rebalance a live cluster.",
    html: () => `
    <div class="split">
      <div>
        <p>A healthy Kafka cluster is boring: every partition fully replicated, one active controller, steady latencies, consumers keeping up. Operations is about <b>noticing quickly</b> when it stops being boring, and changing the cluster <b>without downtime</b>.</p>
        <div class="note green"><h4>🟢 The "all is well" picture</h4><ul style="margin:0">
          <li>Under-replicated partitions = <b>0</b></li>
          <li>Offline partitions = <b>0</b></li>
          <li>Exactly <b>1</b> active controller</li>
          <li>Consumer lag flat, not growing</li>
          <li>Disks well below full</li>
        </ul></div>
      </div>
      ${stage("gauges", "The control room", "press a button")}
    </div>

    <div class="block">
      <h3 class="block-title">📟 The metrics that matter</h3>
      ${table(["Metric (JMX)", "Healthy", "If not…"], [
        ["<code>UnderReplicatedPartitions</code>", "0", "A follower is behind or a broker is down/slow. #1 alert."],
        ["<code>UnderMinIsrPartitionCount</code>", "0", "acks=all writes to these partitions are failing!"],
        ["<code>OfflinePartitionsCount</code>", "0", "Partitions with no leader: unavailable. Page someone."],
        ["<code>ActiveControllerCount</code> (sum over cluster)", "1", "0 = no controller; >1 = split brain symptoms."],
        ["<code>IsrShrinksPerSec</code> / <code>IsrExpandsPerSec</code>", "~0", "Flapping replicas: network, GC or disk trouble."],
        ["<code>RequestHandlerAvgIdlePercent</code>", "> 30%", "I/O threads saturated."],
        ["<code>NetworkProcessorAvgIdlePercent</code>", "> 30%", "Network threads saturated."],
        ["Produce / Fetch <code>TotalTimeMs</code> p99", "stable", "Latency spikes: find which phase (queue, local, remote)."],
        ["<code>BytesInPerSec</code> / <code>BytesOutPerSec</code>", "within capacity", "Plan scaling before it's full."],
        ["Disk usage per log dir", "< ~70%", "A full disk takes the broker offline."],
        ["Consumer group lag", "flat / small", "Consumers can't keep up, or are stuck."],
      ])}
      <figure class="sketch-box scroll-x">
        <svg class="sketch" viewBox="0 0 820 130" role="img" aria-label="Brokers' JMX metrics → exporter → Prometheus → Grafana dashboards and Alertmanager pages">
          ${[["🖥️ brokers + clients", "JMX metrics", 10, "f-yellow"], ["📤 JMX exporter", "/metrics", 175, "f-green"], ["🔥 Prometheus", "scrape & store", 340, "f-orange"], ["📊 Grafana", "dashboards", 505, "f-blue"], ["🚨 Alertmanager", "pages on-call", 670, "f-red"]].map(([t, s, x, f], i) => `<rect x="${x}" y="30" width="140" height="64" rx="12" class="ink ${f}"/><text x="${x + 70}" y="58" text-anchor="middle" class="small on-n">${t}</text><text x="${x + 70}" y="80" text-anchor="middle" class="small on-n">${s}</text>${i < 4 ? `<path d="M${x + 140} 62 h 22" class="thin" marker-end="url(#arr)"/>` : ""}`).join("")}
        </svg>
        <figcaption>The usual monitoring stack. Add Burrow or a lag exporter for consumer lag, and Cruise Control for balancing.</figcaption>
      </figure>
    </div>

    <div class="block">
      <h3 class="block-title">🔧 Everyday operations</h3>
      ${tabs([
        { label: "🔄 Rolling restart / upgrade", html: steps([
          "Restart <b>one broker at a time</b>. A clean shutdown moves its leaderships away first (controlled shutdown).",
          "Wait until <b>UnderReplicatedPartitions = 0</b> again before touching the next broker.",
          "Upgrade controllers and brokers to the new binaries this way.",
          "When everything runs the new version, bump the cluster's feature level: <code>kafka-features.sh upgrade --metadata &lt;version&gt;</code>. Until then you can still roll back.",
        ]) },
        { label: "➕ Adding brokers", html: `<p>A new broker starts <b>empty</b>: existing partitions don't move by themselves. New topics will use it, but to share the load you <b>reassign</b> partitions:</p>${sh`
          $ kafka-reassign-partitions.sh --bootstrap-server kafka:9092 --topics-to-move-json-file topics.json --broker-list "1,2,3,4" --generate
          $ kafka-reassign-partitions.sh --bootstrap-server kafka:9092 --reassignment-json-file plan.json --execute --throttle 50000000
          $ kafka-reassign-partitions.sh --bootstrap-server kafka:9092 --reassignment-json-file plan.json --verify`}<p>The <code>--throttle</code> (bytes/s) stops the copy from starving real traffic. <b>Cruise Control</b> automates all of this: it watches load and proposes/executes balanced reassignments.</p>` },
        { label: "🚦 Quotas", html: `<p>One noisy client shouldn't hurt everyone. Quotas limit bytes/s or request time per user or client id; Kafka slows (throttles) clients that exceed them.</p>${sh`
          $ kafka-configs.sh --bootstrap-server kafka:9092 --alter --entity-type users --entity-name analytics-team --add-config 'producer_byte_rate=10485760,consumer_byte_rate=20971520'`}` },
        { label: "🧮 Capacity planning", html: `<div class="formula">disk needed ≈ write MB/s × retention seconds × replication factor × 1.3 headroom</div><p>Example: 50 MB/s × 7 days (604,800 s) × RF 3 ≈ 90.7 TB, ×1.3 ≈ <b>118 TB</b> across the cluster. Do the same sum for network (see {{ch:performance}}) and partitions per broker, and plan to stay under ~60-70% of every limit.</p>` },
      ])}
    </div>

    <div class="block">
      <h3 class="block-title">📕 Runbook: the classics</h3>
      ${table(["Symptom", "Likely cause", "First moves"], [
        ["URP > 0 on one broker", "Broker slow (disk, GC) or down", "Check its logs, disk, GC; restart if hung; replace disk"],
        ["URP > 0 everywhere", "Network trouble or overload", "Check network, request queues, recent changes"],
        ["Producers time out", "Under-min-ISR, full buffers, overloaded brokers", "Check UnderMinIsr, broker idle %, client buffer metrics"],
        ["Lag growing on one partition", "Hot key or a stuck consumer", "Check key skew; check that consumer's logs / max.poll"],
        ["Rebalance storms", "Slow processing vs max.poll.interval, crash loops", "Lower max.poll.records, static membership, cooperative/KIP-848"],
        ["Disk filling up", "Retention too long, traffic spike, compaction stalled", "Lower retention temporarily, add disks/brokers, check log cleaner"],
      ])}
    </div>

    ${recap([
      "Alert on <b>URP</b>, <b>under-min-ISR</b>, <b>offline partitions</b>, <b>controller count</b>, disk and <b>lag</b>.",
      "JMX → Prometheus → Grafana (+ Burrow/lag exporter, Cruise Control).",
      "Roll one broker at a time; wait for URP = 0; bump feature levels last.",
      "New brokers need <b>partition reassignment</b> (throttled) to share load.",
    ])}
    `,
  });

  /* ================= Security ================= */
  KF.add({
    id: "security", part: "production", level: 3, minutes: 18,
    title: "Security: locks, keys & guards",
    tag: "Encrypt traffic with TLS, prove who you are with SASL or certificates, and allow only what's needed with ACLs.",
    html: () => `
    <div class="split">
      <div>
        <p>Out of the box, Kafka listens in <b>PLAINTEXT</b>: no encryption, no login, everyone can do everything. Fine on a laptop, never in production. Security has three layers:</p>
        ${term([
          ["🔒 Encryption", "TLS on the wire, so nobody can read or change traffic.", "var(--n-blue)"],
          ["🪪 Authentication", "Who are you? SASL (SCRAM, OAuth, Kerberos) or mutual TLS certificates.", "var(--n-yellow)"],
          ["🛂 Authorization", "What may you do? ACLs per user, topic, group and operation.", "var(--n-green)"],
        ])}
      </div>
      ${stage("castle", "The Kafka castle", "press a button")}
    </div>

    ${eli5(`<p>Kafka is a <b>castle</b>. The <b>tunnel</b> to it has walls so nobody can peek (encryption). The <b>guard</b> checks your ID card (authentication). The <b>list on the guard's wall</b> says which rooms you may enter (authorization): the cook may enter the kitchen, not the treasury.</p>`, "🏰")}

    <div class="block">
      <h3 class="block-title">🔌 Listeners and protocols</h3>
      ${table(["Protocol", "Encrypted?", "Authenticated?", "Use"], [
        ["<code>PLAINTEXT</code>", { t: "no", c: "no" }, { t: "no", c: "no" }, "Local dev only"],
        ["<code>SSL</code>", { t: "yes", c: "yes" }, { t: "optional (mTLS)", c: "mid" }, "TLS; with <code>ssl.client.auth=required</code> = mutual TLS"],
        ["<code>SASL_PLAINTEXT</code>", { t: "no", c: "no" }, { t: "yes", c: "yes" }, "Avoid: credentials over plain text"],
        { cls: "hi-row", cells: ["<code>SASL_SSL</code>", "yes", "yes", "The usual production choice"] },
      ])}
      ${table(["SASL mechanism", "Good for"], [
        ["<code>SCRAM-SHA-512</code>", "Username/password stored hashed in the cluster. Simple and solid."],
        ["<code>OAUTHBEARER</code>", "Tokens from your identity provider (OIDC). Great for central identity."],
        ["<code>GSSAPI</code> (Kerberos)", "Enterprises already on Kerberos / Active Directory."],
        ["<code>PLAIN</code>", "Username/password as-is; only over TLS, often backed by an external check."],
      ])}
      ${props`
        # client.properties
        bootstrap.servers=kafka-1.prod:9093
        security.protocol=SASL_SSL
        sasl.mechanism=SCRAM-SHA-512
        sasl.jaas.config=org.apache.kafka.common.security.scram.ScramLoginModule required username="checkout" password="\${file:/secrets/kafka.properties:password}";
        ssl.truststore.location=/etc/kafka/truststore.jks`}
    </div>

    <div class="block">
      <h3 class="block-title">🛂 ACLs: least privilege</h3>
      ${sh`
        # the checkout service may write to orders, nothing else
        $ kafka-acls.sh --bootstrap-server kafka:9093 --command-config admin.properties --add --allow-principal User:checkout --operation Write --operation Describe --topic orders

        # the kitchen app may read orders as group "kitchen"
        $ kafka-acls.sh --bootstrap-server kafka:9093 --command-config admin.properties --add --allow-principal User:kitchen --operation Read --topic orders --group kitchen

        # a team owns every topic starting with "payments."
        $ kafka-acls.sh --bootstrap-server kafka:9093 --command-config admin.properties --add --allow-principal User:payments-team --operation All --topic payments. --resource-pattern-type prefixed`}
      <ul>
        <li>Enable an authorizer (<code>StandardAuthorizer</code> in KRaft). With no matching ACL, access is <b>denied</b> (<code>allow.everyone.if.no.acl.found=false</code>, the default).</li>
        <li>Consumers need <b>Read</b> on the topic <b>and</b> on their consumer group. Transactional producers also need rights on their <code>transactional.id</code>.</li>
        <li>Keep <code>super.users</code> to a tiny list (admins, the brokers themselves).</li>
      </ul>
    </div>

    <div class="block">
      <h3 class="block-title">🧱 More layers</h3>
      <div class="grid g3">
        <div class="card"><span class="e">💽</span><h4>Encryption at rest</h4><p>Kafka stores data as-is. Use encrypted disks/volumes (cloud KMS). For very sensitive fields, encrypt them <b>in the client</b> before producing.</p></div>
        <div class="card"><span class="e">🤫</span><h4>Secrets</h4><p>Don't put passwords in config files. Use config providers (<code>\${file:…}</code>, Vault, cloud secret managers) and rotate credentials.</p></div>
        <div class="card"><span class="e">🧾</span><h4>Audit & network</h4><p>Log authorization decisions, keep brokers in private networks, and use separate listeners for internal vs external traffic.</p></div>
      </div>
    </div>

    ${recap([
      "Never run production on PLAINTEXT; use <code>SASL_SSL</code> or mTLS.",
      "Authenticate with SCRAM, OAuth (OIDC), Kerberos or client certificates.",
      "Authorize with <b>ACLs</b>: least privilege per principal, topic, group (prefixed patterns help).",
      "Encrypt disks, manage secrets properly, isolate networks.",
    ])}
    `,
  });

  /* ================= Cloud & Kubernetes ================= */
  KF.add({
    id: "cloud-k8s", part: "production", level: 3, minutes: 16,
    title: "Running Kafka: VMs, Kubernetes, managed",
    tag: "Run it yourself, run it on Kubernetes with an operator, or let someone else run it.",
    html: () => `
    <div class="split">
      <div>
        <p>Running Kafka well takes real skill: upgrades, rebalancing, monitoring, security, capacity. The big decision is <b>who does that work</b>.</p>
        ${term([
          ["🖥️ Self-managed (VMs / bare metal)", "Full control, lowest software cost, highest people cost.", "var(--n-yellow)"],
          ["☸️ Kubernetes + operator", "Strimzi or Confluent for Kubernetes automate a lot; you still own it.", "var(--n-blue)"],
          ["☁️ Managed service", "Confluent Cloud, Amazon MSK, Aiven, Azure Event Hubs, Google Cloud Managed Kafka, Redpanda Cloud…", "var(--n-green)"],
        ])}
      </div>
      ${stage("clouds", "Where Kafka lives", "tap a cloud")}
    </div>

    <div class="block">
      <h3 class="block-title">☸️ Kafka on Kubernetes with Strimzi</h3>
      <p><b>Strimzi</b> (a CNCF project) is an operator: you describe the cluster in YAML, it creates and heals the brokers, certificates, topics and users.</p>
      ${yaml`
        apiVersion: kafka.strimzi.io/v1beta2
        kind: KafkaNodePool
        metadata:
          name: brokers
          labels: { strimzi.io/cluster: shop }
        spec:
          replicas: 3
          roles: [broker]
          storage: { type: persistent-claim, size: 500Gi }
        ---
        apiVersion: kafka.strimzi.io/v1beta2
        kind: KafkaTopic
        metadata:
          name: orders
          labels: { strimzi.io/cluster: shop }
        spec:
          partitions: 12
          replicas: 3
          config: { min.insync.replicas: 2, retention.ms: 604800000 }`}
      <p class="muted">(A full cluster also has a <code>Kafka</code> resource and a controller node pool; the exact API version depends on your Strimzi release.)</p>
      <div class="note orange"><h4>☸️ Kubernetes gotchas</h4><ul style="margin:0"><li>Brokers are <b>stateful</b>: use persistent volumes and pod anti-affinity across zones.</li><li>Clients outside the cluster need each broker to be <b>individually reachable</b> (Kafka clients talk to specific leaders), via node ports, load balancers per broker, or ingress with TLS passthrough.</li><li>Pod disruption budgets so node drains don't take two brokers at once.</li></ul></div>
    </div>

    <div class="block">
      <h3 class="block-title">☁️ The managed menu</h3>
      ${table(["Service", "Notes"], [
        ["Confluent Cloud", "From Kafka's creators; serverless-style clusters, Schema Registry, connectors, Flink, cluster linking."],
        ["Amazon MSK", "Managed Apache Kafka on AWS: provisioned clusters, MSK Serverless, MSK Connect."],
        ["Aiven / Instaclustr", "Managed open-source Kafka on several clouds."],
        ["Azure Event Hubs", "Azure's own service that speaks the Kafka protocol."],
        ["Google Cloud Managed Service for Apache Kafka", "Managed Apache Kafka on Google Cloud."],
        ["Redpanda", "Kafka-API-compatible engine in C++; self-hosted or cloud."],
        ["WarpStream, AutoMQ, Bufstream…", "\"Diskless\" Kafka-compatible designs that write directly to object storage: cheaper, with somewhat higher latency."],
      ])}
    </div>

    <div class="block">
      <h3 class="block-title">💸 Cost traps</h3>
      <div class="grid g2">
        <div class="card"><h4>🌐 Cross-zone traffic</h4><p>In clouds that bill for traffic between availability zones, RF=3 across 3 zones means most produced bytes cross zones (twice, for 2 followers), and consumers in another zone add more. Use <b>follower fetching</b> (<code>client.rack</code>) and watch the bill. This is the main reason "diskless" designs exist.</p></div>
        <div class="card"><h4>📦 Over-provisioning</h4><p>Thousands of tiny partitions, 30-day retention "just in case", RF=3 for throwaway debug topics. Each costs storage, memory and money. Review topics regularly; use tiered storage for long history.</p></div>
      </div>
    </div>

    ${recap([
      "Choose who runs it: you (VMs), you with an operator (Strimzi), or a provider (managed).",
      "On Kubernetes: persistent volumes, zone anti-affinity, per-broker reachability.",
      "Managed options: Confluent Cloud, MSK, Aiven, Event Hubs, Google Cloud, Redpanda, diskless designs.",
      "Watch cross-zone traffic and over-provisioned partitions/retention.",
    ])}
    `,
  });

  /* ================= Real world ================= */
  KF.add({
    id: "real-world", part: "production", level: 2, minutes: 20,
    title: "Kafka in the real world",
    tag: "How big companies use it, and one whole food-delivery app, event by event.",
    html: () => `
    <div class="split">
      <div>
        <p>Kafka is everywhere data has to move fast between many systems. A few well-known public stories:</p>
        <div class="grid" style="gap:10px">
          <div class="card"><b>💼 LinkedIn</b>, where it was born, has written about running Kafka at a scale of <b>trillions of messages a day</b>: activity tracking, metrics, logs, and feeding every downstream system.</div>
          <div class="card"><b>🎬 Netflix</b> built its data pipeline (Keystone) on Kafka to move viewing, logging and operational events into stream processing and storage.</div>
          <div class="card"><b>🚕 Uber</b> uses Kafka for trips, driver locations, pricing and logs, and has described pipelines carrying trillions of messages a day.</div>
          <div class="card"><b>📰 The New York Times</b> described storing every published article since 1851 in a Kafka log as the <b>source of truth</b> for its publishing pipeline.</div>
        </div>
      </div>
      ${stage("deliverycity", "Food-delivery city", "press Order!")}
    </div>

    <div class="block">
      <h3 class="block-title">🏭 What industries do with it</h3>
      ${table(["Industry", "Typical streams", "What Kafka enables"], [
        ["🏦 Banking & payments", "transactions, card swipes, logins", "Real-time fraud scoring, instant notifications, audit trails"],
        ["🛒 Retail & e-commerce", "orders, stock, prices, clicks", "Live inventory, recommendations, order pipelines"],
        ["🚚 Logistics & mobility", "GPS pings, parcels, ETAs", "Live tracking, dispatch, route optimisation"],
        ["📡 Telecom", "network events, call records", "Network monitoring, usage billing"],
        ["🏭 Manufacturing & IoT", "sensor readings, machine states", "Predictive maintenance, quality control"],
        ["🎮 Gaming & media", "player actions, views, chats", "Leaderboards, anti-cheat, personalisation"],
        ["🏥 Healthcare", "device telemetry, HL7/FHIR events", "Patient monitoring, data integration"],
      ])}
    </div>

    <div class="block">
      <h3 class="block-title">🍔 One app, end to end: "Yumm"</h3>
      <p>Let's design the event backbone of a food-delivery app. Follow one order through the system:</p>
      ${stepper({
        title: "Ann orders a burger",
        steps: [
          { note: "📱 Ann taps <b>Order</b>. The Order service saves the order and, via the <b>outbox</b>, publishes <code>OrderPlaced</code> to <code>orders</code>, keyed by <code>orderId</code>.", log: { rows: [{ label: "orders", cells: [{ v: "Placed", c: "var(--n-yellow)", hot: true }] }], cw: 80, minW: 300 } },
          { note: "💳 The Payment service (group <code>payments</code>) reads it, charges the card, and publishes <code>PaymentCaptured</code> to <code>payments</code>.", log: { rows: [{ label: "orders", cells: [{ v: "Placed", c: "var(--n-yellow)" }] }, { label: "payments", cells: [{ v: "Captured", c: "var(--n-green)", hot: true }] }], cw: 80, minW: 300 } },
          { note: "👩‍🍳 The Restaurant service sees the payment, shows the order on the kitchen tablet, and later publishes <code>FoodReady</code>. Order status updates flow back into <code>orders</code> (same key = in order).", log: { rows: [{ label: "orders", cells: [{ v: "Placed", c: "var(--n-yellow)" }, { v: "Accepted", c: "var(--n-yellow)" }, { v: "Ready", c: "var(--n-yellow)", hot: true }] }, { label: "payments", cells: [{ v: "Captured", c: "var(--n-green)" }] }], cw: 80, minW: 360 } },
          { note: "🛵 Every driver app sends GPS every 4 seconds to <code>driver-locations</code> (keyed by <code>driverId</code>, huge volume, <b>1 hour retention</b>). A <b>Kafka Streams</b> app joins locations with open orders to pick the best driver and computes live <b>ETAs</b> into <code>eta</code>.", log: { rows: [{ label: "locations", c: "var(--n-blue)", cells: Array(9).fill({ v: "📍", c: "var(--n-blue)" }) }, { label: "eta", cells: [{ v: "12 min", c: "var(--n-purple)" }, { v: "9 min", c: "var(--n-purple)", hot: true }] }], cw: 60, minW: 360 } },
          { note: "🔔 The Notification service reads <code>orders</code> and <code>eta</code> and pushes \"Your burger is on its way!\" to Ann's phone. It dedupes by event id, so a redelivery never sends two pushes." },
          { note: "🏪 Restaurant menus and prices live in a <b>compacted</b> topic <code>menus</code> (latest per restaurant), which the search service and the app read to build their own local copies." },
          { note: "📊 Kafka Connect sinks <code>orders</code> and <code>payments</code> into the <b>data warehouse</b> and an S3 data lake; a Flink job watches payments for <b>fraud</b> patterns. Nobody had to change the Order service to add these." },
          { note: "✅ Delivered! One tap produced a handful of events, read by ~8 independent services, each scaling on its own. If Notifications is down for 10 minutes, it catches up from its offsets afterwards: nothing is lost." },
        ],
      })}
      ${table(["Topic", "Key", "Partitions", "Retention", "Why"], [
        ["<code>orders</code>", "orderId", "24", "7 d", "Full order lifecycle in order"],
        ["<code>payments</code>", "orderId", "24", "30 d", "Auditing, reconciliation"],
        ["<code>driver-locations</code>", "driverId", "96", "1 h", "Huge volume, only fresh data matters"],
        ["<code>eta</code>", "orderId", "24", "1 d", "Derived by Kafka Streams"],
        ["<code>menus</code>", "restaurantId", "12", "compacted", "Latest state per restaurant"],
        ["<code>dlq.*</code>", "same as source", "few", "14 d", "Failed records for humans"],
      ])}
    </div>

    ${recap([
      "Kafka runs the data backbone at LinkedIn, Netflix, Uber, the NYT, banks, retailers and more.",
      "A real app mixes topic types: entity lifecycles, high-volume telemetry, compacted state, derived streams, DLQs.",
      "New consumers (warehouse, fraud, notifications) plug in without touching producers.",
    ])}
    `,
  });
})();
