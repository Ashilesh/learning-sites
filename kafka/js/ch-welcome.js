/* Part 1 · Welcome — what-is-kafka, why-kafka, events */
(function () {
  const { stage, eli5, flips, tabs, table, quiz, recap, term, steps } = KF;

  /* ================= What is Kafka? ================= */
  KF.add({
    id: "what-is-kafka", part: "welcome", level: 1, minutes: 12,
    title: "What is Kafka?",
    tag: "A giant shared notebook where apps write down everything that happens, and everyone else reads along.",
    html: () => `
    <div class="split">
      <div>
        <p><b>Apache Kafka</b> is software that lets lots of programs <b>share a stream of events</b>. One program says <i>"an order was placed!"</i>, Kafka <b>writes it down safely</b>, and any number of other programs can <b>read it</b>: right now, in a minute, or next week.</p>
        <p>It is used by most big companies you know to move <b>trillions of messages a day</b>: clicks, payments, rides, sensor readings, log lines, database changes…</p>
        ${term([
          ["Event", "A small fact: <i>something happened</i>. \"Ann ordered a pizza at 7:02\".", "var(--n-yellow)"],
          ["Producer", "A program that <b>writes</b> events into Kafka.", "var(--n-pink)"],
          ["Consumer", "A program that <b>reads</b> events from Kafka.", "var(--n-blue)"],
          ["Topic", "A named list of events, like a notebook called <code>orders</code>.", "var(--n-green)"],
        ])}
      </div>
      ${stage("whatis", "Writers → the log → readers")}
    </div>

    ${eli5(`<p>Your class has a <b>big diary</b> on the wall. Whenever something happens, someone writes it on the <b>next empty line</b>: "Sam lost a tooth", "The hamster escaped", "Pizza for lunch!". Nobody ever rubs anything out. Every kid has a <b>bookmark</b> and reads new lines whenever they like: Mia reads every morning, Leo reads once a week and catches up. The diary doesn't care who reads it or when. <b>That diary is Kafka.</b></p>`, "📔")}

    <div class="block">
      <h3 class="block-title">📔 The notebook that never forgets</h3>
      <p>Inside, Kafka is surprisingly simple. A topic is a <b>log</b>: a list where new events are only ever <b>added at the end</b>. Each one gets a number called an <b>offset</b> (0, 1, 2, …). Readers remember the offset they've reached, like a bookmark.</p>
      ${KF.log({ rows: [{ label: "orders", cells: [{ k: "pizza" }, { k: "burger" }, { k: "taco" }, { k: "pizza" }, { k: "sushi" }, { k: "cake" }, { k: "burger" }], end: true, marks: [{ at: 2, text: "📊 analytics is here", c: "var(--teal)" }, { at: 6, text: "👩‍🍳 kitchen is here", c: "var(--pink)" }] }], caption: "One log, many readers. Each reader has its own bookmark. Reading does NOT remove anything." })}
      <div class="grid g3">
        <div class="card c-top" style="border-top-color:var(--green)"><span class="e">➕</span><h4>Append only</h4><p>You can only add to the end. No inserting in the middle, no editing old lines.</p></div>
        <div class="card c-top" style="border-top-color:var(--blue)"><span class="e">🔖</span><h4>Readers keep bookmarks</h4><p>Each reader tracks its own position (offset). Fast readers and slow readers don't bother each other.</p></div>
        <div class="card c-top" style="border-top-color:var(--pink)"><span class="e">🗄️</span><h4>Kept for a while</h4><p>Events stay for as long as you configure: 7 days by default, or forever. You can re-read them any time.</p></div>
      </div>
    </div>

    <div class="block">
      <h3 class="block-title">🍕 A tiny real example: Pizza Planet</h3>
      <p>A pizza shop app. When a customer taps <b>Order</b>, the app doesn't call the kitchen, the driver app, the billing system and the analytics team one by one. It just writes <b>one event</b> to Kafka. Everyone who cares reads it.</p>
      <figure class="sketch-box scroll-x">
        <svg class="sketch" viewBox="0 0 780 300" role="img" aria-label="An order app writes to the orders topic; kitchen, delivery, billing and analytics read it">
          <rect x="20" y="115" width="150" height="70" rx="14" class="ink f-pink"/><text x="95" y="145" text-anchor="middle" class="on-n">📱 Order app</text><text x="95" y="168" text-anchor="middle" class="small on-n">producer</text>
          <path d="M172 150 H250" class="ink" marker-end="url(#arr)"/>
          <text x="210" y="138" text-anchor="middle" class="small">writes</text>
          <rect x="255" y="95" width="270" height="110" rx="16" class="ink f-yellow"/>
          <text x="390" y="122" text-anchor="middle" class="on-n">🗂️ topic: orders</text>
          ${[0, 1, 2, 3, 4, 5].map((i) => `<rect x="${272 + i * 38}" y="140" width="32" height="38" rx="6" class="thin f-card"/><text x="${288 + i * 38}" y="165" text-anchor="middle" class="small">${["🍕", "🍔", "🌮", "🍕", "🍣", "🍰"][i]}</text>`).join("")}
          <path d="M520 159 h-6" class="thin"/>
          ${[["👩‍🍳 Kitchen", "makes the food", 30, "f-green"], ["🛵 Delivery", "finds a driver", 100, "f-blue"], ["💳 Billing", "charges the card", 170, "f-orange"], ["📊 Analytics", "counts pizzas", 240, "f-purple"]].map(([t, s, y, f]) => `<path d="M527 150 C 570 150, 570 ${y + 25}, 600 ${y + 25}" class="ink" marker-end="url(#arr)"/><rect x="604" y="${y}" width="160" height="50" rx="12" class="ink ${f}"/><text x="684" y="${y + 22}" text-anchor="middle" class="on-n">${t}</text><text x="684" y="${y + 41}" text-anchor="middle" class="small on-n">${s}</text>`).join("")}
          <text x="390" y="240" text-anchor="middle" class="small">each reader = a consumer, each with its own bookmark</text>
        </svg>
        <figcaption>Write once, read by many. Add a new reader tomorrow (say, a "loyalty points" app) without touching the order app at all.</figcaption>
      </figure>
    </div>

    <div class="block">
      <h3 class="block-title">🧩 The words you'll meet (tap to flip)</h3>
      ${flips([
        { e: "✍️", t: "Producer", c: "var(--n-pink)", back: "<p>Any app that <b>sends</b> events to Kafka. Your checkout service, a phone app's backend, a sensor gateway, a database change feed.</p>" },
        { e: "📖", t: "Consumer", c: "var(--n-blue)", back: "<p>Any app that <b>reads</b> events. Consumers <b>pull</b> events when they're ready, so a slow consumer never gets flooded.</p>" },
        { e: "🗂️", t: "Topic", c: "var(--n-yellow)", back: "<p>A named stream of related events: <code>orders</code>, <code>payments</code>, <code>page-views</code>. Like a folder or a table name.</p>" },
        { e: "🧱", t: "Partition", c: "var(--n-green)", back: "<p>A topic is split into several logs called partitions, so many machines can share the work. Order is guaranteed <b>inside</b> one partition.</p>" },
        { e: "🔢", t: "Offset", c: "var(--n-purple)", back: "<p>The position of an event inside a partition: 0, 1, 2… It never changes. A consumer's bookmark is just an offset.</p>" },
        { e: "🖥️", t: "Broker", c: "var(--n-orange)", back: "<p>One Kafka server. Several brokers form a <b>cluster</b>. They store the partitions and copy them to each other so nothing is lost.</p>" },
      ])}
    </div>

    <div class="block">
      <h3 class="block-title">👋 Hello, Kafka (a peek)</h3>
      <p>You'll run this yourself in {{ch:hands-on}}. For now, just see how small it is: one terminal writes, another reads.</p>
      <div class="grid g2">
        <div>${code({ lang: "sh", title: "terminal 1: write" })`
          $ kafka-console-producer.sh --topic greetings --bootstrap-server localhost:9092
          > hello kafka
          > pizza is ready 🍕`}</div>
        <div>${code({ lang: "sh", title: "terminal 2: read" })`
          $ kafka-console-consumer.sh --topic greetings --from-beginning --bootstrap-server localhost:9092
          hello kafka
          pizza is ready 🍕`}</div>
      </div>
      <p>And the same from a real program (Python, using the <code>confluent-kafka</code> library):</p>
      ${py`
        from confluent_kafka import Producer

        p = Producer({"bootstrap.servers": "localhost:9092"})
        p.produce("orders", key="ann", value='{"item": "pizza", "size": "L"}')
        p.flush()   # wait until Kafka has safely stored it`}
    </div>

    <div class="block">
      <h3 class="block-title">📜 The story</h3>
      <div class="timeline">
        <div><b>2010 · LinkedIn</b><p>LinkedIn had hundreds of systems that needed the same data (profile views, clicks, logs) and a tangle of custom pipes between them. Jay Kreps, Neha Narkhede and Jun Rao built one central <b>log</b> for all of it.</p></div>
        <div><b>2011 · Open source</b><p>Kafka is open-sourced. Jay Kreps named it after the writer <b>Franz Kafka</b>, because it's "a system optimized for writing" and he liked Kafka's work.</p></div>
        <div><b>2012 · Apache</b><p>Kafka graduates to a top-level Apache Software Foundation project.</p></div>
        <div><b>2014 · Confluent</b><p>The three creators start Confluent to build a company around Kafka.</p></div>
        <div><b>2016-2017 · Streams & exactly-once</b><p>Kafka Connect and Kafka Streams arrive; version 0.11 adds idempotent producers and transactions (exactly-once). 1.0 ships in 2017.</p></div>
        <div><b>2022 · KRaft is ready</b><p>Kafka 3.3 marks KRaft (Kafka's own built-in consensus) production-ready, so Kafka no longer needs ZooKeeper.</p></div>
        <div><b>2025 · Kafka 4.0</b><p>ZooKeeper is removed completely, the new faster consumer rebalance protocol (KIP-848) becomes generally available, and "queues for Kafka" (share groups, KIP-932) arrives in early access.</p></div>
      </div>
    </div>

    <div class="block">
      <h3 class="block-title">🚀 What can you build with it?</h3>
      <div class="grid g4">
        ${[["🛒", "Order pipelines", "Every order flows to stock, shipping, billing, emails."], ["💳", "Fraud detection", "Score every card payment within milliseconds."], ["🚕", "Ride tracking", "GPS pings from millions of cars, live on a map."], ["📈", "Live dashboards", "Sales per minute, not per day."], ["🔁", "Database sync", "Copy every change from one DB into search, cache and warehouse."], ["🪵", "Log collection", "Ship logs from 10,000 servers into one place."], ["🧩", "Microservices", "Services talk through events instead of calling each other."], ["🌡️", "IoT", "Sensors, smart meters and factory machines streaming readings."]].map(([e, t, s]) => `<div class="card"><span class="e">${e}</span><h4>${t}</h4><p>${s}</p></div>`).join("")}
      </div>
      <div class="note green" style="margin-top:18px"><h4>🏢 Who uses it?</h4><p>The Apache Kafka project says more than <b>80% of Fortune 100 companies</b> use it. LinkedIn, Netflix, Uber, Airbnb, banks, airlines, telecoms, retailers and game studios all run Kafka. You've used it today without knowing!</p></div>
    </div>

    <div class="block">
      <h3 class="block-title">🎯 Quick check</h3>
      ${quiz([
        { q: "A consumer reads an event. What happens to the event?", opts: ["It is deleted from Kafka", "It stays; the consumer just moves its bookmark (offset)", "It moves to another topic"], ok: 1, why: "Reading never deletes in Kafka. Events are removed only by <b>retention</b> (time or size rules). That's why many readers can read the same events." },
        { q: "Where does Kafka put a brand-new event in a partition?", opts: ["At the start", "In sorted order by key", "At the end (append)"], ok: 2, why: "Kafka is an <b>append-only log</b>: new events always go at the end and get the next offset." },
        { q: "What's the name for an app that writes to Kafka?", opts: ["Consumer", "Producer", "Broker"], ok: 1, why: "Producers write, consumers read, brokers are the Kafka servers in between." },
      ])}
    </div>

    ${recap([
      "Kafka is a distributed, durable, <b>append-only log</b> of events that many apps share.",
      "<b>Producers</b> write events to <b>topics</b>; <b>consumers</b> read them at their own pace using <b>offsets</b> as bookmarks.",
      "Reading doesn't delete: events stay until <b>retention</b> removes them, so you can replay and add new readers later.",
      "Born at LinkedIn in 2010, Apache project since 2012, ZooKeeper-free since 4.0 (2025).",
    ])}
    `,
  });

  /* ================= Why Kafka? ================= */
  KF.add({
    id: "why-kafka", part: "welcome", level: 1, minutes: 12,
    title: "Why do we need Kafka?",
    tag: "From a spaghetti of connections to one central nervous system for your data.",
    html: () => `
    <div class="split">
      <div>
        <p>Imagine a company with <b>5 systems that produce data</b> (website, mobile app, payments, warehouse, sensors) and <b>6 systems that need it</b> (search, email, analytics, fraud, CRM, data lake).</p>
        <p>If every producer talks directly to every consumer, you need <b>5 × 6 = 30 custom connections</b>. Each one has its own format, its own failure modes, its own on-call pager. Add one new system and you build 5 more pipes.</p>
        <p>With Kafka in the middle, each system connects <b>once</b>: <b>5 + 6 = 11 connections</b>. New consumers just plug in and read.</p>
      </div>
      ${stage("spaghetti", "Spaghetti vs. hub", "tap the buttons")}
    </div>

    <figure class="sketch-box scroll-x">
      <svg class="sketch" viewBox="0 0 820 300" role="img" aria-label="Left: every system wired to every other. Right: all systems connected through Kafka.">
        <text x="190" y="28" text-anchor="middle" class="big">Before 😵</text>
        <text x="620" y="28" text-anchor="middle" class="big">After 😌</text>
        ${[0, 1, 2, 3, 4].map((i) => `<rect x="20" y="${50 + i * 48}" width="90" height="34" rx="8" class="ink f-pink"/><text x="65" y="${73 + i * 48}" text-anchor="middle" class="small on-n">${["web", "app", "pay", "stock", "sensor"][i]}</text>`).join("")}
        ${[0, 1, 2, 3, 4, 5].map((i) => `<rect x="270" y="${46 + i * 40}" width="96" height="30" rx="8" class="ink f-blue"/><text x="318" y="${66 + i * 40}" text-anchor="middle" class="small on-n">${["search", "email", "stats", "fraud", "crm", "lake"][i]}</text>`).join("")}
        ${[0, 1, 2, 3, 4].map((i) => [0, 1, 2, 3, 4, 5].map((j) => `<path d="M110 ${67 + i * 48} C 190 ${67 + i * 48}, 190 ${61 + j * 40}, 268 ${61 + j * 40}" class="thin" style="opacity:.55;stroke:var(--red)"/>`).join("")).join("")}
        <text x="190" y="292" text-anchor="middle" class="small">5 × 6 = 30 pipes to build and babysit</text>
        ${[0, 1, 2, 3, 4].map((i) => `<rect x="450" y="${50 + i * 48}" width="90" height="34" rx="8" class="ink f-pink"/><text x="495" y="${73 + i * 48}" text-anchor="middle" class="small on-n">${["web", "app", "pay", "stock", "sensor"][i]}</text><path d="M540 ${67 + i * 48} L 585 160" class="thin s-green" style="stroke:var(--green)"/>`).join("")}
        <rect x="585" y="115" width="80" height="90" rx="14" class="ink f-yellow"/><text x="625" y="155" text-anchor="middle" class="on-n">Kafka</text><text x="625" y="178" text-anchor="middle" class="small on-n">📔</text>
        ${[0, 1, 2, 3, 4, 5].map((i) => `<path d="M665 160 L 710 ${61 + i * 40}" class="thin" style="stroke:var(--green)"/><rect x="710" y="${46 + i * 40}" width="96" height="30" rx="8" class="ink f-blue"/><text x="758" y="${66 + i * 40}" text-anchor="middle" class="small on-n">${["search", "email", "stats", "fraud", "crm", "lake"][i]}</text>`).join("")}
        <text x="625" y="292" text-anchor="middle" class="small">5 + 6 = 11 connections, one format, one place</text>
      </svg>
      <figcaption>This is literally the picture LinkedIn drew in 2010 before building Kafka.</figcaption>
    </figure>

    ${eli5(`<p>Imagine every kid in school had to phone every other kid to share news. Chaos! Instead, the school has <b>one notice board</b>. You pin your news there once, and anyone who wants it walks by and reads it. Kafka is the notice board for computer programs, except it never loses a note and it can handle millions of notes a second.</p>`, "📌")}

    <div class="block">
      <h3 class="block-title">🦸 Kafka's six superpowers (tap to flip)</h3>
      ${flips([
        { e: "🔌", t: "Decoupling", c: "var(--n-pink)", back: "<p>The producer doesn't know who reads, or how many readers there are, or whether they're even running right now. Teams can change their own app without asking anyone.</p>" },
        { e: "🧽", t: "Shock absorber", c: "var(--n-yellow)", back: "<p>Black Friday: 50× normal orders. Kafka just stores them on disk. Consumers work through the pile at their own speed instead of falling over.</p>" },
        { e: "⏪", t: "Replay", c: "var(--n-blue)", back: "<p>Found a bug in your consumer? Fix it, rewind the bookmark, and process last week's events again. Queues that delete messages can't do this.</p>" },
        { e: "📣", t: "Fan-out", c: "var(--n-green)", back: "<p>One event, many independent readers. Adding a 10th reader costs the producer nothing.</p>" },
        { e: "⚡", t: "Real time", c: "var(--n-orange)", back: "<p>Data flows in milliseconds instead of a nightly batch job. Dashboards, alerts and recommendations become live.</p>" },
        { e: "🛡️", t: "Durable & scalable", c: "var(--n-purple)", back: "<p>Events are written to disk and copied to several servers. Need more capacity? Add brokers and partitions. Big clusters handle millions of events per second.</p>" },
      ])}
    </div>

    <div class="block">
      <h3 class="block-title">🌙 Batch vs. ⚡ streaming</h3>
      <div class="grid g2">
        <div class="card c-top" style="border-top-color:var(--blue)"><h4>🌙 The old way: nightly batch</h4><p>At 2 AM a job copies yesterday's data from the shop database to the warehouse. Reports are always a day old. If the job fails, everyone waits another day.</p>
          ${KF.bars([{ label: "freshness", v: 8, c: "var(--blue)", text: "~24 h old" }])}</div>
        <div class="card c-top" style="border-top-color:var(--orange)"><h4>⚡ The Kafka way: streams</h4><p>Each change is an event the moment it happens. Warehouse, search, cache and alerts are all updated within seconds, continuously.</p>
          ${KF.bars([{ label: "freshness", v: 98, c: "var(--orange)", text: "seconds" }])}</div>
      </div>
    </div>

    <div class="block">
      <h3 class="block-title">🤔 When you DON'T need Kafka</h3>
      <div class="grid g2">
        <div class="note orange"><h4>Probably skip it if…</h4><ul>
          <li>You have one app talking to one other app, a few hundred messages a day: a plain HTTP call or a simple queue (SQS, RabbitMQ) is easier.</li>
          <li>You need a <b>task queue</b> with per-message retries, priorities and delays (send this email in 10 minutes): queues are built for that, see {{ch:vs-queues}}.</li>
          <li>You need to <b>query</b> data by any field ("all orders over $50 from Paris"): that's a database's job.</li>
          <li>Your team can't run a distributed system and can't use a managed service.</li>
        </ul></div>
        <div class="note green"><h4>Kafka shines when…</h4><ul>
          <li>Many systems need the <b>same</b> stream of data.</li>
          <li>You need <b>high throughput</b> (thousands to millions of events/s).</li>
          <li>Order per key matters (all events for one account in order).</li>
          <li>You want to <b>replay</b> history or keep an audit trail.</li>
          <li>You're building real-time pipelines, analytics or event-driven microservices.</li>
        </ul></div>
      </div>
    </div>

    <div class="block">
      <h3 class="block-title">🎯 Quick check</h3>
      ${quiz([
        { q: "4 producers and 5 consumers, everyone wired directly. How many connections? And with Kafka?", opts: ["9 and 20", "20 and 9", "20 and 20"], ok: 1, why: "Direct: 4 × 5 = 20. Through Kafka: 4 + 5 = 9." },
        { q: "Your consumer had a bug for 2 days and saved wrong numbers. What does Kafka let you do?", opts: ["Nothing, the messages are gone", "Rewind its offset and reprocess the events (if they're still within retention)", "Ask the producer to resend everything"], ok: 1, why: "Because the log keeps events, you can <b>replay</b>: reset the consumer group's offsets to 2 days ago and run the fixed code." },
        { q: "A team needs 'send this reminder email in exactly 15 minutes, retry 3 times if it fails'. Best fit?", opts: ["Kafka topic", "A task queue like SQS or RabbitMQ (with delays and per-message retry)", "A database table only"], ok: 1, why: "Per-message delays and retries are a queue's home turf. Kafka can do retry patterns, but it's more work." },
      ])}
    </div>

    ${recap([
      "Without a hub, N producers × M consumers = N×M custom pipes. With Kafka: N + M.",
      "Superpowers: <b>decoupling</b>, <b>buffering spikes</b>, <b>replay</b>, <b>fan-out</b>, <b>real time</b>, <b>durability & scale</b>.",
      "It turns nightly batch jobs into continuous streams.",
      "It's not a database for ad-hoc queries, and not always the best task queue.",
    ])}
    `,
  });

  /* ================= Thinking in events ================= */
  KF.add({
    id: "events", part: "welcome", level: 1, minutes: 14,
    title: "Thinking in events",
    tag: "Events are facts about the past. Streams are lists of them. Tables are what you get when you add them up.",
    html: () => `
    <div class="split">
      <div>
        <p>An <b>event</b> is a record that <b>something happened</b>. It's a fact, so it's written in the <b>past tense</b> and it never changes: <i>"Ann placed order #42 at 19:02"</i>. You can't un-happen it; if Ann cancels, that's a <b>new</b> event: <i>"Ann cancelled order #42"</i>.</p>
        <p>In Kafka every event (also called a <b>record</b> or <b>message</b>) has four parts:</p>
        ${term([
          ["🔑 Key", "Optional. Who/what it's about: <code>user-ann</code>, <code>order-42</code>. Decides the partition.", "var(--n-yellow)"],
          ["📦 Value", "The content: usually JSON, Avro or Protobuf bytes. Kafka doesn't look inside.", "var(--n-green)"],
          ["⏰ Timestamp", "When it happened (or when Kafka got it).", "var(--n-blue)"],
          ["🏷️ Headers", "Optional little labels: trace id, source app, schema version.", "var(--n-pink)"],
        ])}
      </div>
      ${stage("envelope", "Anatomy of an event", "tap the envelope")}
    </div>

    ${code({ lang: "json", title: "one event in the topic orders" })`
      key:       "order-42"
      timestamp: 2026-12-12T19:02:11.481Z
      headers:   { "source": "checkout-service", "trace-id": "a1b2c3" }
      value:
      {
        "type": "OrderPlaced",
        "orderId": 42,
        "customer": "ann",
        "items": [ { "sku": "PIZZA-L", "qty": 1 } ],
        "total": 14.50
      }`}

    ${eli5(`<p>An event is like a <b>photo</b>. A photo of you at your 6th birthday will always show you at 6, even when you're 10. You don't change the old photo; you take a <b>new</b> one. Kafka is the photo album: new photos go at the back, and old ones never get painted over.</p>`, "📸")}

    <div class="block">
      <h3 class="block-title">📣 Events vs commands vs queries</h3>
      ${table(["", "Event", "Command", "Query"], [
        ["Means", "<b>It happened.</b> A fact.", "<b>Please do this.</b> A request.", "<b>Tell me.</b> A question."],
        ["Tense", "Past: <code>OrderPlaced</code>", "Imperative: <code>PlaceOrder</code>", "Question: <code>GetOrder</code>"],
        ["Can be refused?", "No, it already happened", "Yes, it can fail", "Returns an answer"],
        ["How many care?", "Zero, one or many readers", "Exactly one handler", "One responder"],
        ["Natural home", { t: "Kafka topic", c: "yes" }, "Queue or API call", "API / database"],
      ])}
      <p>Kafka is happiest carrying <b>events</b>. You <i>can</i> send commands through it, but think of it as a <b>record of what happened</b> first.</p>
    </div>

    <div class="block">
      <h3 class="block-title">🪶 Thin events vs. 🎒 fat events</h3>
      ${tabs([
        { label: "🪶 Notification (thin)", html: `<p>Says <b>what</b> happened and gives an id. Readers who want details ask the owner service.</p>${json`
          { "type": "CustomerAddressChanged", "customerId": "c-77" }`}<p>✅ Tiny, no data duplication. ❌ Every reader calls back the customer service (more coupling, more load). If the service is down, readers are stuck.</p>` },
        { label: "🎒 State transfer (fat)", html: `<p>Carries <b>all the data</b> readers need.</p>${json`
          {
            "type": "CustomerAddressChanged",
            "customerId": "c-77",
            "address": { "street": "1 Main St", "city": "Paris", "zip": "75001" },
            "changedAt": "2026-12-12T10:00:00Z"
          }`}<p>✅ Readers are fully independent and can build their own copy of the data. ❌ Bigger messages, and you must think about schemas ({{ch:schemas}}). Most teams lean this way.</p>` },
        { label: "🧾 Delta vs. snapshot", html: `<p>A <b>delta</b> says what changed (<code>"qty": +2</code>); a <b>snapshot</b> says the full new state (<code>"qty": 7</code>). Snapshots are easier to consume and play nicely with <b>compaction</b> (keep only the latest per key, see {{ch:retention-compaction}}). Deltas are compact but every reader must have seen every event.</p>` },
      ])}
    </div>

    <div class="block">
      <h3 class="block-title">🌊 Streams and 📋 tables are two views of the same thing</h3>
      <p>This is the most important idea in event streaming. A <b>stream</b> is the full history of changes. A <b>table</b> is the current state. You can turn one into the other:</p>
      <div class="grid g2">
        <div class="card"><h4>🌊 → 📋 Stream to table</h4><p>Replay all events and keep the latest value per key (or add them up). That's how a bank works out your balance from your transactions.</p></div>
        <div class="card"><h4>📋 → 🌊 Table to stream</h4><p>Every time a row in a table changes, emit an event. That's the table's <b>changelog</b>. Databases do this internally (the write-ahead log) and tools like Debezium expose it ({{ch:connect}}).</p></div>
      </div>
      ${KF.stepper({
        title: "Ann's bank account: a stream becomes a table",
        steps: [
          { note: "Start: the stream is empty, so the table is empty too.", log: { rows: [{ label: "events", cells: [], end: true }], arrow: false, minW: 300 }, html: `<div class="formula">balance table: (empty)</div>` },
          { note: "<b>Deposited €100</b>. Fold it into the table: Ann has 100.", log: { rows: [{ label: "events", cells: [{ v: "+100", c: "var(--n-green)" }], end: true }], arrow: false, cw: 70, minW: 300 }, html: `<div class="formula">ann → 100</div>` },
          { note: "<b>Spent €30</b> on pizza.", log: { rows: [{ label: "events", cells: [{ v: "+100", c: "var(--n-green)" }, { v: "−30", c: "var(--n-red)" }], end: true }], arrow: false, cw: 70, minW: 300 }, html: `<div class="formula">ann → 70</div>` },
          { note: "<b>Deposited €50</b>. The table only shows the <b>result</b>; the stream remembers <b>how</b> we got there.", log: { rows: [{ label: "events", cells: [{ v: "+100", c: "var(--n-green)" }, { v: "−30", c: "var(--n-red)" }, { v: "+50", c: "var(--n-green)" }], end: true }], arrow: false, cw: 70, minW: 300 }, html: `<div class="formula">ann → 120</div>` },
          { note: "Lost the table (server crashed)? No problem: <b>replay the stream</b> from offset 0 and you get exactly 120 again. This is how Kafka Streams rebuilds state, and the idea behind event sourcing ({{ch:patterns}}).", log: { rows: [{ label: "replay", cells: [{ v: "+100", c: "var(--n-green)", hot: true }, { v: "−30", c: "var(--n-red)", hot: true }, { v: "+50", c: "var(--n-green)", hot: true }], end: true }], arrow: false, cw: 70, minW: 300 }, html: `<div class="formula">100 − 30 + 50 = ann → 120 ✅</div>` },
        ],
      })}
    </div>

    <div class="block">
      <h3 class="block-title">✍️ Naming events well</h3>
      <div class="grid g2">
        <div class="card do"><h4>✅ Good</h4><ul><li><code>OrderPlaced</code>, <code>PaymentFailed</code>, <code>ParcelDelivered</code></li><li>Past tense, business language</li><li>Include an id, a timestamp and a version</li></ul></div>
        <div class="card dont"><h4>🚫 Avoid</h4><ul><li><code>UpdateOrder</code> (a command)</li><li><code>OrderTableRowChanged</code> (leaks your database)</li><li><code>Event1</code>, <code>data</code>, <code>msg</code></li></ul></div>
      </div>
    </div>

    <div class="block">
      <h3 class="block-title">🎯 Quick check</h3>
      ${quiz([
        { q: "Which of these is an event?", opts: ["SendInvoice", "InvoiceSent", "GetInvoice"], ok: 1, why: "<code>InvoiceSent</code> is a past-tense fact. <code>SendInvoice</code> is a command, <code>GetInvoice</code> a query." },
        { q: "A customer changes their mind about an order. In an event log you…", opts: ["Edit the OrderPlaced event", "Delete the OrderPlaced event", "Append a new OrderCancelled event"], ok: 2, why: "Events are immutable facts. Corrections are <b>new</b> events." },
        { q: "What decides which partition an event goes to (by default)?", opts: ["The value", "The key", "The timestamp"], ok: 1, why: "The key is hashed to choose a partition, so all events with the same key land in the same partition and stay in order." },
        { q: "A table can be rebuilt from…", opts: ["Its stream of changes (changelog)", "Only a backup", "The consumer's offset"], ok: 0, why: "Stream-table duality: replay the changelog and you get the table back." },
      ])}
    </div>

    ${recap([
      "An event is an immutable fact in the past tense, with a <b>key</b>, <b>value</b>, <b>timestamp</b> and <b>headers</b>.",
      "Events ≠ commands ≠ queries. Kafka is built for events.",
      "Thin (notification) vs fat (state transfer) events: fat ones make readers independent.",
      "<b>Stream-table duality</b>: a table is a folded-up stream; a stream is a table's changelog.",
    ])}
    `,
  });
})();
