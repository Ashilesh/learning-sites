/* Part 1 · Welcome — what-is, monitoring, the-shop, signals, what-is-otel, big-picture, first-trace */
(function () {
  const { stage, eli5, flips, table, quiz, recap, term, comic, flow, sketch, steps, seq, dodont, tabs, stepper, deeper, trace } = OB;

  OB.add({
    id: "what-is", part: "welcome", level: 1, minutes: 7,
    title: "What is observability?",
    tag: "Asking a running system “how are you?” and getting a real answer.",
    html: () => `
    <div class="split">
      <div>
        <p>Programs are <b>invisible</b>. When a bicycle breaks, you see the flat tyre. When a program is slow, you see… nothing. It just sits there, being slow.</p>
        <p>So we teach programs to <b>tell us</b> what they're doing: “I got an order.” “That took 2 seconds.” “The database didn't answer.” These messages are called <span class="hl">telemetry</span>.</p>
        <p><b>Observability</b> is how well you can understand what's going on <b>inside</b> a system just by looking at what comes <b>out</b>. Good observability means: something strange happens, you ask a question you've <b>never asked before</b>, and the data already knows the answer.</p>
      </div>
      ${stage("what-is", "A box you can't see into", "press a button")}
    </div>
    ${eli5(`<p>A baby cries. That's all you know! Hungry? Tired? Tummy ache? You have to guess.</p><p>A five-year-old says: “My <b>left ear</b> hurts, since <b>this morning</b>, and it's worse when I lie down.” Now the doctor can help in one minute. Same pain, but this child is <b>observable</b>.</p>`, "👶")}
    <div class="block"><h3 class="block-title">🎬 Our story: the late pizza</h3>
      ${comic([
        { e: "🦦🍕", say: "Open for business!", t: "Otto the otter runs <b>Paws &amp; Pizza</b>. You order on a website, a courier brings it." },
        { e: "😾📱", say: "Where is my pizza?!", t: "One evening a cat waits <b>forty seconds</b> just for the “Order” button to finish." },
        { e: "🦦🤷", say: "Works for me…", t: "Otto tries it. Two clicks, done. <b>No error anywhere.</b> Was it a dream?" },
        { e: "🦦🔦📜", say: "Nothing. Nothing. Nothing.", t: "He reads text files on six computers until three in the morning." },
        { e: "🦦🔭", say: "Let them tell me!", t: "Then he teaches every service to <b>report</b> what it does, and for which order." },
        { e: "🐌🗄️", say: "Oh. Hello.", t: "Next time he sees it in ten seconds: a <b>snail</b> in the database, only for cats with 500+ old orders." },
      ])}
      <p>By the end of this book you'll be able to build everything Otto needs. It's all together in {{ch:project}}, and {{ch:mystery}} lets you catch the snail yourself.</p>
    </div>
    <div class="block"><h3 class="block-title">❓ Questions it answers</h3>
      ${flips([
        { e: "🩺", t: "Is it healthy?", c: "var(--n-green)", back: "<p>How many orders per minute? How many fail? How long do they take? That's the job of <b>metrics</b> ({{ch:metrics}}).</p>" },
        { e: "📍", t: "Where is it slow?", c: "var(--n-blue)", back: "<p>Which of the six services ate the time? Follow one order through all of them with a <b>trace</b> ({{ch:traces}}).</p>" },
        { e: "📜", t: "What exactly happened?", c: "var(--n-yellow)", back: "<p>“Card declined: expired 03/26.” The small print is in the <b>logs</b> ({{ch:logs}}).</p>" },
        { e: "🔥", t: "Which line of code?", c: "var(--n-orange)", back: "<p>One function burns all the processor time. A <b>profile</b> points at it ({{ch:profiles}}).</p>" },
        { e: "👥", t: "Who is affected?", c: "var(--n-pink)", back: "<p>Everybody? Only Android? Only Brazil? Only the new version? You need rich <b>attributes</b> for that ({{ch:attributes}}).</p>" },
        { e: "⏪", t: "What changed?", c: "var(--n-purple)", back: "<p>It started at 14:02. What was released at 14:01? Half of all mysteries end right there ({{ch:mystery}}).</p>" },
      ])}
    </div>
    <div class="block"><h3 class="block-title">🔤 Where does the word come from?</h3>
      <p>From the year <b>1960</b>, and from control engineering, not from computers. Rudolf Kálmán, whose maths helped fly Apollo to the Moon, asked: “Can I work out the <b>inside state</b> of a machine only from its <b>outputs</b>?” If yes, he called the machine <i>observable</i>. Software people borrowed the word about fifty years later.</p>
      <p class="muted">You'll often see it written <b>o11y</b>: an o, then eleven letters, then a y. Say “ollie”, if you like.</p>
    </div>
    ${quiz([
      { q: "What is telemetry?", opts: ["The data a running system sends out about itself", "A program that repairs bugs", "A kind of database"], ok: 0, why: "Metrics, logs, traces and profiles: everything the system tells you about what it's doing." },
      { q: "Otto's website was slow for one cat, with no error. What would have helped most?", opts: ["A bigger server", "Data about that one order, with the time spent in each service", "Restarting everything"], ok: 1, why: "You can't fix what you can't find. First see <b>where</b> the time went." },
      { q: "Which system is more observable?", opts: ["One that never breaks", "One where you can answer a new question without changing the code", "One with the most dashboards"], ok: 1, why: "Observability is about being able to ask new questions, not about the number of charts." },
    ])}
    ${recap(["Programs are invisible. <b>Telemetry</b> is what they tell us about themselves.", "<b>Observability</b> = understanding the inside from the outside, even for surprises.", "Metrics say <b>that</b>, traces say <b>where</b>, logs say <b>what</b>, profiles say <b>which line</b>.", "The word is from 1960. Short form: o11y."])}`,
  });

  OB.add({
    id: "monitoring", part: "welcome", level: 1, minutes: 6,
    title: "Monitoring or observability?",
    tag: "A smoke alarm and a detective. You want both.",
    html: () => `
    <div class="split">
      <div>
        <p><b>Monitoring</b> watches things you already know can go wrong. “Tell me when the disk is 90 % full.” You knew the question in advance, so you built an alarm for it. Excellent!</p>
        <p>But what about trouble <b>nobody imagined</b>? “Orders are slow, but only for cats with more than 500 old orders, and only since Tuesday.” There's no alarm for that. There can't be.</p>
        <p><span class="hl">Monitoring answers questions you prepared. Observability lets you ask new ones.</span> Observability doesn't replace monitoring. It's what you need right after the alarm rings.</p>
      </div>
      ${stage("monitoring", "The alarm and the detective", "press a button")}
    </div>
    ${eli5(`<p>A <b>smoke alarm</b> has one question: “Smoke, yes or no?” It's brilliant at it. But it can't tell you <i>why</i> there's smoke.</p><p>For that you need a <b>detective</b> who looks around, finds burnt toast, crumbs and a guilty little brother. The alarm wakes you up. The detective solves it.</p>`, "🚨")}
    <div class="block"><h3 class="block-title">⚖️ Side by side</h3>
      ${table(["", "🚨 Monitoring", "🔭 Observability"], [
        ["The question", "“Is it broken in a way I know?”", "“What on earth is going on?”"],
        ["You decide what to ask", "<b>before</b> the problem", "<b>during</b> the problem"],
        ["Finds", "known unknowns", "unknown unknowns"],
        ["Typical tool", "alert, status page, dashboard", "free search across traces, logs and metrics"],
        ["Needs", "a few good numbers", "rich data with lots of details on it"],
        ["Pizza example", "“errors are above 2 %”", "“they all use the same coupon code!”"],
      ])}
      ${sketch(640, 250, `
        <rect x="60" y="20" width="250" height="90" rx="14" fill="var(--n-green)" stroke="var(--ink)" stroke-width="3"/><rect x="330" y="20" width="250" height="90" rx="14" fill="var(--n-yellow)" stroke="var(--ink)" stroke-width="3"/>
        <rect x="60" y="130" width="250" height="90" rx="14" fill="var(--n-blue)" stroke="var(--ink)" stroke-width="3"/><rect x="330" y="130" width="250" height="90" rx="14" fill="var(--n-pink)" stroke="var(--ink)" stroke-width="3"/>
        <g font-size="19" text-anchor="middle" style="fill:#14233f"><text x="185" y="50" style="fill:#14233f">known knowns</text><text x="455" y="50" style="fill:#14233f">known unknowns</text><text x="185" y="160" style="fill:#14233f">unknown knowns</text><text x="455" y="160" style="fill:#14233f">unknown unknowns</text></g>
        <g font-size="15" text-anchor="middle"><text x="185" y="80" style="fill:#14233f">“we sell about 40 pizzas an hour”</text><text x="455" y="80" style="fill:#14233f">“the disk will be full one day”</text><text x="455" y="98" style="fill:#14233f">→ monitoring</text><text x="185" y="190" style="fill:#14233f">“ask Bea, she fixed that in 2023”</text><text x="455" y="190" style="fill:#14233f">“…a coupon code did WHAT?”</text><text x="455" y="208" style="fill:#14233f">→ observability</text></g>`,
        "Four kinds of knowledge. The pink corner is where the long nights happen.")}
    </div>
    <div class="block"><h3 class="block-title">🪜 How teams grow</h3>
      ${steps([
        ["😴 Level 0: customers are the alarm", "“Hey, your shop is down.” Embarrassing, but everybody starts here."],
        ["💡 Level 1: is it up?", "A robot opens the website once a minute from outside."],
        ["📈 Level 2: numbers and alerts", "Requests, errors, duration. You know <b>that</b> something is wrong within a minute."],
        ["🧵 Level 3: connected signals", "One click from the bad number to a real slow order, and from there to its logs."],
        ["🔭 Level 4: ask anything", "New questions without new code. Releases are watched, and surprises are found before customers notice."],
      ])}
    </div>
    ${quiz([
      { q: "“Wake me up if more than 5 % of payments fail.” Monitoring or observability?", row: true, opts: ["Monitoring", "Observability"], ok: 0, why: "A known danger with a prepared question." },
      { q: "“Why are only Fridays slow, only on version 2.4?”", row: true, opts: ["Monitoring", "Observability"], ok: 1, why: "Nobody prepared a chart for this. You slice the data freely until it makes sense." },
      { q: "You have great observability. Can you delete your alerts?", opts: ["Yes, they're old-fashioned", "No, somebody still has to wake you up"], ok: 1, why: "The alarm starts the story, the detective finishes it. See {{ch:alerts}}." },
    ])}
    ${recap(["<b>Monitoring</b>: prepared questions, known dangers, alarms.", "<b>Observability</b>: new questions, unknown dangers, investigation.", "They're a team. An alert without details is stress, details without an alert are a museum."])}`,
  });

  OB.add({
    id: "the-shop", part: "welcome", level: 1, minutes: 7,
    title: "The journey of one pizza order",
    tag: "One click, six services. That's why a single log file isn't enough any more.",
    html: () => `
    <div class="split">
      <div>
        <p>Once upon a time an app was <b>one big program</b> on one computer. Something broke? Open its log file, read, done.</p>
        <p>Today one click often wakes up <b>a whole village</b> of small programs: <b>microservices</b>. Each has its own computer, its own team, its own logs. They talk over the network, and networks have moods.</p>
        <p>When the customer says “it's slow”, <span class="hl">everybody says “not me!”</span>, and everybody has a nice green chart to prove it.</p>
      </div>
      ${stage("the-shop", "Paws & Pizza, behind the counter", "follow an order")}
    </div>
    ${eli5(`<p>You play <b>telephone</b> with ten friends in a circle, and the last one says something silly. Who got it wrong? You could ask all ten, and all ten will say “I passed on what I heard!”</p><p>Now imagine everybody writes down <b>what they heard, what they said and at what time</b>, and puts the <b>same game number</b> on the paper. Lay the papers next to each other, and you see it at once. That's a trace.</p>`, "📞")}
    <div class="block"><h3 class="block-title">🍕 Meet the six services</h3>
      ${table(["Service", "Its job", "Talks to"], [
        ["📱 <code>web</code>", "the page in your browser", "<code>gateway</code>"],
        ["🚪 <code>gateway</code>", "the front door: checks who you are, passes you on", "<code>orders</code>"],
        ["📝 <code>orders</code>", "creates the order, decides what happens next", "<code>payments</code>, <code>kitchen</code>, the database 🗄️"],
        ["💳 <code>payments</code>", "asks the bank", "a bank, far away"],
        ["👩‍🍳 <code>kitchen</code>", "is there enough cheese? Puts it in the oven", "the database 🗄️"],
        ["🛵 <code>couriers</code>", "finds a driver. Not in a hurry, so it reads from a <b>queue</b>", "a Kafka topic 📬"],
      ])}
      ${trace({ title: "One good order", id: "4bf92f3577b34da6a3ce929d0e0e4736", spans: [
        { n: "click “Order”", svc: "web", s: 0, d: 640, t: "The whole thing, as the customer feels it." },
        { n: "POST /orders", svc: "gateway", s: 40, d: 560, p: 0, t: "The front door. Nearly all of its time is waiting for somebody else." },
        { n: "create order", svc: "orders", s: 60, d: 520, p: 1, t: "The boss of this order." },
        { n: "SELECT customers", svc: "postgres", s: 75, d: 30, p: 2, t: "Who is this cat?" },
        { n: "POST /charge", svc: "payments", s: 120, d: 300, p: 2, t: "The bank takes its time, as banks do." },
        { n: "reserve ingredients", svc: "kitchen", s: 430, d: 90, p: 2, t: "Cheese: yes. Anchovies: sadly, yes." },
        { n: "publish order.paid", svc: "orders", s: 540, d: 15, p: 2, t: "A note into the queue. The courier service reads it later ({{ch:async}})." },
      ], note: "Your first trace! Tap a bar. Every bar is a <b>span</b>: one piece of work with a beginning and an end. More in {{ch:traces}}." })}
    </div>
    <div class="block"><h3 class="block-title">😵 Why is this harder than one program?</h3>
      ${flips([
        { e: "🧩", t: "The puzzle is spread out", c: "var(--n-yellow)", back: "<p>Six log files on six computers, and tomorrow the computers are different ones, because Kubernetes moved everything overnight.</p>" },
        { e: "🕰️", t: "Clocks disagree", c: "var(--n-blue)", back: "<p>Computer clocks drift by some milliseconds. “Who was first?” can't be answered by comparing two machines' times.</p>" },
        { e: "🎭", t: "Innocent and slow", c: "var(--n-pink)", back: "<p>The <code>gateway</code> takes 5 seconds, so it looks guilty. But it only <b>waited</b> for somebody who waited for somebody.</p>" },
        { e: "🥷", t: "Half broken", c: "var(--n-orange)", back: "<p>One of twenty copies is ill. 95 % of customers are happy, and your test always hits a healthy one.</p>" },
        { e: "🔁", t: "Retries hide things", c: "var(--n-green)", back: "<p>The first attempt failed, the second worked. No error for the customer, just “a bit slow today”.</p>" },
        { e: "👨‍👩‍👧‍👦", t: "Many teams", c: "var(--n-purple)", back: "<p>Everybody measures differently: ms or seconds, <code>user</code> or <code>customerId</code>. This is the problem <b>OpenTelemetry</b> solves ({{ch:what-is-otel}}).</p>" },
      ])}
    </div>
    <p>And no, you don't need microservices to enjoy observability. One small app with one database already has plenty of places for a snail to hide.</p>
    ${recap(["One click can touch many services, each with its own logs, clocks and team.", "The slowest-looking service is often only <b>waiting</b>.", "What we need: one <b>shared number</b> that travels with the order. That's the idea behind tracing."])}`,
  });

  OB.add({
    id: "signals", part: "welcome", level: 1, minutes: 7,
    title: "Four signals, one story",
    tag: "Metrics, logs, traces and profiles. Each one answers a different question.",
    html: () => `
    <div class="split">
      <div>
        <p>Telemetry comes in different shapes. OpenTelemetry calls them <b>signals</b>. Imagine a hospital:</p>
        <ul>
          <li>📈 <b>Metrics</b>: the pulse monitor. Numbers over time. <i>Is</i> something wrong?</li>
          <li>🧵 <b>Traces</b>: the route through the hospital, room by room. <i>Where</i> did it take long?</li>
          <li>📜 <b>Logs</b>: the patient's notes. <i>What</i> happened, in words?</li>
          <li>🔥 <b>Profiles</b>: the X-ray. <i>Which line of code</i> is burning energy?</li>
        </ul>
        <p>No signal is “the best”. <span class="hl">The trick is to jump from one to the next.</span></p>
      </div>
      ${stage("signals", "Four ways to look at one order", "pick a signal")}
    </div>
    ${eli5(`<p>You lose your teddy on a trip to the zoo.</p><p>📈 You <b>count</b>: there were 3 toys in the bag, now there are 2. Something's wrong!<br>🧵 You <b>walk back</b> the way you came: bus, monkeys, ice cream.<br>📜 You read the note in your diary: “15:10, put teddy on the bench to eat ice cream.”<br>Teddy found! 🧸</p>`, "🧸")}
    <div class="block"><h3 class="block-title">📊 Who can do what?</h3>
      ${table(["", "📈 Metrics", "🧵 Traces", "📜 Logs", "🔥 Profiles"], [
        ["Looks like", "a number, again and again", "a tree of timed steps", "a line with details", "a pile of stack snapshots"],
        ["Best question", "“how much? how often?”", "“where in the chain?”", "“what exactly?”", "“which function?”"],
        ["Amount of data", { c: "yes", t: "tiny, always the same" }, { c: "mid", t: "grows with traffic" }, { c: "no", t: "grows with traffic, large" }, { c: "mid", t: "small, samples only" }],
        ["One single customer?", { c: "no", t: "no, only totals" }, { c: "yes", t: "yes" }, { c: "yes", t: "yes" }, { c: "mid", t: "rarely" }],
        ["Good for alerts?", { c: "yes", t: "perfect" }, { c: "mid", t: "better as metrics made from them" }, { c: "mid", t: "for rare, clear events" }, { c: "no", t: "no" }],
        ["Status in OpenTelemetry", { c: "yes", t: "stable" }, { c: "yes", t: "stable" }, { c: "yes", t: "stable" }, { c: "mid", t: "public alpha since March 2026" }],
      ])}
    </div>
    <div class="block"><h3 class="block-title">🕵️ The usual walk</h3>
      ${flow([{ e: "🚨", t: "Alert", s: "“orders are slow”", c: "var(--n-red)" }, { e: "📈", t: "Metric", s: "since 14:02, only /orders", c: "var(--n-yellow)", a: "when?" }, { e: "🧵", t: "Trace", s: "4.8 of 5 seconds in the database", c: "var(--n-blue)", a: "where?" }, { e: "📜", t: "Logs", s: "“seq scan on orders, 2 M rows”", c: "var(--n-green)", a: "what?" }, { e: "🔧", t: "Fix", s: "add an index, coffee", c: "var(--n-purple)", a: "aha!" }], "From “something is wrong” to “that's why” in four steps.")}
      <p>For this walk the signals must <b>know each other</b>: the log line carries the trace's number, and the metric points to an example trace. That's {{ch:correlation}}.</p>
    </div>
    <div class="block"><h3 class="block-title">🎪 A few more words you'll meet</h3>
      ${term([
        ["🎟️ Event", "Something that happened at one moment, with a name: <code>checkout.abandoned</code>. In OpenTelemetry, events are simply <b>logs with a name</b>.", "var(--n-yellow)"],
        ["🧳 Baggage", "Little notes that travel along with a request. A transport, not really a signal you look at ({{ch:async}}).", "var(--n-blue)"],
        ["🏛️ “Three pillars”", "The old name for metrics, logs and traces. Pillars stand <b>apart</b>, and that's exactly what you don't want. Think of a <b>braid</b>.", "var(--n-pink)"],
        ["🧱 MELT", "Metrics, Events, Logs, Traces. Another name for the same family.", "var(--n-green)"],
      ])}
    </div>
    ${quiz([
      { q: "“How many orders per minute do we get?”", row: true, opts: ["Metric", "Trace", "Log", "Profile"], ok: 0, why: "A simple number over time." },
      { q: "“Why did order 4711 take 9 seconds?”", row: true, opts: ["Metric", "Trace", "Log", "Profile"], ok: 1, why: "One single request, with the time per step." },
      { q: "“What did the bank say when it refused the card?”", row: true, opts: ["Metric", "Trace", "Log", "Profile"], ok: 2, why: "Exact words live in logs." },
      { q: "“The processor is at 100 %, and no request looks slow. What is it calculating?”", row: true, opts: ["Metric", "Trace", "Log", "Profile"], ok: 3, why: "Profiles show which functions use the CPU, even outside of requests." },
    ])}
    ${recap(["📈 that, 🧵 where, 📜 what, 🔥 which line.", "Metrics are cheap and always on. Traces and logs carry the details.", "The value is in the <b>connections</b> between them, not in owning all four."])}`,
  });

  OB.add({
    id: "what-is-otel", part: "welcome", level: 1, minutes: 8,
    title: "What is OpenTelemetry?",
    tag: "One plug for every socket: a shared, free standard for telemetry.",
    html: () => `
    <div class="split">
      <div>
        <p>In the old days every monitoring company had its <b>own plug</b>. You built their library into your code, in a hundred places. If you wanted to switch to another company, you tore it all out again and started from zero.</p>
        <p><b>OpenTelemetry</b> (short: <b>OTel</b>, “oh-tell”) is the <span class="hl">USB-C of observability</span>. You add it once. After that you choose where the data goes, and change your mind any time, without touching the code.</p>
        <p>It's <b>free</b>, open source, and belongs to no single company. It creates, collects and delivers telemetry. <b>It doesn't store it and it doesn't draw charts.</b></p>
      </div>
      ${stage("what-is-otel", "A hundred plugs, then one", "press a button")}
    </div>
    ${eli5(`<p>Six children in the playground speak six languages. One shouts “Feuer!”, one “fire!”, one “火事!” Nobody understands that they all mean the same thing.</p><p>OpenTelemetry says: let's all <b>learn the same words</b> for the important things. Now anybody can shout, and everybody understands.</p>`, "🗣️")}
    <div class="block"><h3 class="block-title">📦 What's in the box?</h3>
      ${flips([
        { e: "📖", t: "A dictionary", c: "var(--n-yellow)", s: "semantic conventions", back: "<p>Everybody calls the same thing by the same name: <code>http.request.method</code>, <code>service.name</code>, <code>db.system.name</code>. {{ch:attributes}}</p>" },
        { e: "🧰", t: "Libraries for your code", c: "var(--n-blue)", s: "API + SDK", back: "<p>For Java, Python, JavaScript, Go, .NET, PHP, Ruby, Rust, C++, Swift and more. {{ch:api-sdk}}</p>" },
        { e: "🪄", t: "Ready-made instrumentation", c: "var(--n-pink)", s: "often without code", back: "<p>Plug-ins that already know Flask, Spring, Express, Postgres, Kafka… and make spans by themselves. {{ch:zero-code}}</p>" },
        { e: "✉️", t: "A postal format", c: "var(--n-green)", s: "OTLP", back: "<p>One protocol for all signals. Nearly every tool on the market accepts it. {{ch:otlp}}</p>" },
        { e: "📮", t: "A post office", c: "var(--n-orange)", s: "the Collector", back: "<p>A program that receives, cleans, thins out and forwards telemetry. {{ch:collector}}</p>" },
        { e: "📐", t: "A rule book", c: "var(--n-purple)", s: "the specification", back: "<p>It says how everything must behave, so a trace can start in Java and end in Rust.</p>" },
      ])}
    </div>
    <div class="block"><h3 class="block-title">🚫 And what is it <i>not</i>?</h3>
      ${table(["OpenTelemetry is not…", "…that's the job of"], [
        ["🗄️ a place to store data", "Prometheus, Tempo, Jaeger, Loki, ClickHouse, or a commercial product"],
        ["📊 a dashboard", "Grafana, Jaeger's UI, or the vendor's website"],
        ["🚨 an alarm system", "Prometheus Alertmanager, Grafana Alerting, vendors"],
        ["🪄 a miracle", "<b>you</b>: it can't know that “slow for cats with 500 orders” matters, unless you write down who has how many orders"],
      ])}
    </div>
    <div class="block"><h3 class="block-title">🕰️ How two rivals became friends</h3>
      ${steps([
        ["2010 · Dapper", "Google publishes a paper on how it traces requests through thousands of machines. Everybody wants that. Zipkin (2012, Twitter) and Jaeger (Uber) follow."],
        ["2016 · OpenTracing", "A shared programming interface for traces. A good idea, one half of the cake."],
        ["2018 · OpenCensus", "Google's library for traces <b>and</b> metrics. The other half. Now there were <b>two</b> standards, and authors had to pick a side."],
        ["May 2019 · OpenTelemetry", "They <b>merge</b>. Both old projects retire later: OpenTracing in 2022, OpenCensus in 2023."],
        ["2021 → 2023", "Traces become stable, then metrics, then logs. The big vendors join in and accept OTLP."],
        ["March 2026", "Profiles, the fourth signal, enter public alpha."],
        ["21 May 2026 · Graduation 🎓", "OpenTelemetry <b>graduates</b> at the CNCF, the same top level as Kubernetes and Prometheus. It's the foundation's second most active project, right behind Kubernetes."],
      ])}
    </div>
    <div class="block"><h3 class="block-title">💶 Why should anybody care?</h3>
      ${dodont([
        "<b>No lock-in:</b> switch the backend with a line of configuration, or send to two at once while you compare",
        "<b>One way to do it</b> in every language and team",
        "<b>Library authors</b> can build it in once, for everybody",
        "<b>Signals that fit together</b>, because the same standard made them all",
        "<b>New people</b> already know it from their last job",
      ], [
        "expect it to be finished everywhere: each language has its own speed, so look at the status page of yours",
        "collect everything just because you can ({{ch:cost}})",
        "trust old tutorials blindly: names have changed, and this book tells you where",
      ])}
    </div>
    ${quiz([
      { q: "Where does OpenTelemetry store your traces?", opts: ["In the OpenTelemetry cloud", "Nowhere. It hands them to a backend you choose", "In the Collector, for 30 days"], ok: 1, why: "OTel makes, collects and delivers. Storing and drawing is somebody else's job." },
      { q: "You're unhappy with your monitoring product. What changes in your OpenTelemetry code?", opts: ["Everything", "Usually nothing. Only the address it sends to", "All the span names"], ok: 1, why: "That's the main promise: your code speaks the standard, and the destination is configuration." },
      { q: "OpenTelemetry was born in 2019 from…", opts: ["Prometheus and Grafana", "OpenTracing and OpenCensus", "Jaeger and Zipkin"], ok: 1, why: "Two competing standards that joined forces." },
    ])}
    ${recap(["OTel = a vendor-neutral standard plus the tools to <b>create, collect and deliver</b> telemetry.", "In the box: conventions, API, SDKs, instrumentation, OTLP and the Collector.", "Not in the box: storage, dashboards, alerts.", "Merged in 2019, graduated at the CNCF in May 2026."])}`,
  });

  OB.add({
    id: "big-picture", part: "welcome", level: 1, minutes: 7,
    title: "The whole thing in one picture",
    tag: "From a line of code to a chart on your screen, in five stops.",
    html: () => `
    <div class="split">
      <div>
        <p>All of OpenTelemetry fits on one page. Learn this path once, and the rest of the book only zooms in.</p>
        <ol>
          <li>🧩 <b>Instrumentation</b> notices that something happened.</li>
          <li>🎒 The <b>SDK</b> packs it, adds “who am I”, and collects a bunch.</li>
          <li>✉️ <b>OTLP</b> carries it over the network.</li>
          <li>📮 The <b>Collector</b> sorts, cleans and forwards.</li>
          <li>🗄️ A <b>backend</b> stores it, and you look at it.</li>
        </ol>
        <p>Only steps 1 and 2 live <b>inside your app</b>. Everything else can be swapped without a new release.</p>
      </div>
      ${stage("big-picture", "The telemetry line", "send something")}
    </div>
    ${eli5(`<p>You write a holiday postcard. ✍️ (instrumentation) You put it in your bag until there are a few. 🎒 (SDK) It goes into an envelope everybody's post office understands. ✉️ (OTLP) The post office sorts it. 📮 (Collector) And Grandma puts it in her album, where she finds it again years later. 👵📔 (backend)</p>`, "🏖️")}
    ${flow([{ e: "🧩", t: "Instrumentation", s: "“a request began”", c: "var(--n-pink)" }, { e: "🎒", t: "SDK", s: "samples, batches", c: "var(--n-yellow)", a: "span" }, { e: "✉️", t: "OTLP", s: "port 4317 / 4318", c: "var(--n-blue)", a: "batch" }, { e: "📮", t: "Collector", s: "receive, process, export", c: "var(--n-green)" }, { e: "🗄️", t: "Backend", s: "store, search, draw", c: "var(--n-purple)", a: "clean data" }, { e: "🦦", t: "You", s: "“aha!”", c: "var(--n-orange)" }], "The path every span, metric and log line takes.")}
    <div class="block"><h3 class="block-title">👣 One span, step by step</h3>
      ${seq({ title: "The life of a span", actors: [{ e: "🧩", n: "Flask plug-in", c: "var(--n-pink)" }, { e: "🎒", n: "SDK", c: "var(--n-yellow)" }, { e: "📮", n: "Collector", c: "var(--n-green)" }, { e: "🗄️", n: "Backend", c: "var(--n-purple)" }, { e: "🦦", n: "Otto", c: "var(--n-orange)" }], steps: [
        { f: 0, t: 1, l: "start span", n: "A request arrives. The plug-in for the web framework calls the API: “Start a span called <code>POST /orders</code>.”" },
        { at: 1, l: "keep it?", n: "The <b>sampler</b> decides at once: record this one, or not? The default is: keep everything ({{ch:sampling}})." },
        { f: 0, t: 1, l: "attributes, end()", n: "The request is finished. Status 200, 412 ms. The span is closed and can't be changed any more." },
        { at: 1, l: "batch", n: "The SDK doesn't post every letter separately. It waits up to <b>5 seconds</b> or until 512 spans are ready. Your customer doesn't wait for any of this." },
        { f: 1, t: 2, l: "OTLP", n: "One network call with the whole bunch, plus the sender: <code>service.name=orders</code>." },
        { at: 2, l: "clean & tag", n: "The Collector adds the Kubernetes pod name and removes the credit card number somebody logged by accident." },
        { f: 2, t: 3, l: "export", n: "To one backend or to several. If it's not answering, the Collector keeps the data in a queue and tries again." },
        { f: 4, t: 3, l: "“show slow orders”", n: "Otto asks a question…" },
        { f: 3, t: 4, l: "a trace!", n: "…and sees the answer, usually a few seconds after it happened." },
      ] })}
    </div>
    <div class="block"><h3 class="block-title">🤔 Do I need every stop?</h3>
      ${table(["You have…", "Good start"], [
        ["🐣 one app, just trying it", "App → backend directly, or an all-in-one test container ({{ch:first-trace}})"],
        ["🏪 a few services in production", "App → <b>one Collector</b> → backend. Secrets, retries and filters stay out of your app"],
        ["🏙️ many services on Kubernetes", "App → <b>agent</b> on each machine → <b>gateway</b> Collectors → backends ({{ch:deploy}})"],
      ])}
      <p>What happens to the app when the Collector is down? <b>Nothing.</b> The SDK throws telemetry away rather than disturb your customers. That's a design rule: <span class="hl">observing must never break the thing being observed</span>.</p>
    </div>
    ${recap(["Instrumentation → SDK → OTLP → Collector → backend.", "Data is sent in batches in the background, so requests don't wait.", "Everything after the SDK can change without touching your code.", "If telemetry gets lost, the app keeps working."])}`,
  });

  OB.add({
    id: "first-trace", part: "welcome", level: 1, minutes: 12,
    title: "Your first trace in five minutes",
    tag: "A tiny dice server, no changes to its code, and a real trace on your screen.",
    html: () => `
    <div class="split">
      <div>
        <p>Enough theory! We take a program with <b>15 lines</b>, change <b>nothing</b> in it, and make it tell us everything.</p>
        <p>You need Docker and either Python or Node.js. The container we use has Grafana, Prometheus, Tempo, Loki and a Collector in one box. It's made for <b>trying things out</b>, not for production.</p>
        <p class="muted">No computer at hand? Press the buttons in the 3D model. It shows the same steps.</p>
      </div>
      ${stage("first-trace", "Roll the dice", "press in order")}
    </div>
    <div class="block"><h3 class="block-title">1️⃣ Start the all-in-one backend</h3>
      ${$sh`
        $ docker run --rm -ti -p 3000:3000 -p 4317:4317 -p 4318:4318 grafana/otel-lgtm
        # 3000 = Grafana in your browser (admin / admin)
        # 4317 and 4318 = the two doors for OTLP: gRPC and HTTP
      `}
    </div>
    <div class="block"><h3 class="block-title">2️⃣ A program that knows nothing about telemetry</h3>
      ${tabs([
        { label: "🐍 Python", html: code({ lang: "py", title: "app.py" })`
          from random import randint
          from flask import Flask, request
          import logging

          app = Flask(__name__)
          logging.basicConfig(level=logging.INFO)
          log = logging.getLogger("dice")

          @app.route("/rolldice")
          def roll_dice():
              player = request.args.get("player", "somebody")
              result = randint(1, 6)
              log.info("%s rolled a %d", player, result)
              return str(result)
        ` },
        { label: "🟨 Node.js", html: code({ lang: "js", title: "app.js" })`
          const express = require("express");
          const app = express();

          app.get("/rolldice", (req, res) => {
            const result = 1 + Math.floor(Math.random() * 6);
            console.log((req.query.player || "somebody") + " rolled a " + result);
            res.send(String(result));
          });

          app.listen(8080, () => console.log("http://localhost:8080/rolldice"));
        ` },
      ])}
    </div>
    <div class="block"><h3 class="block-title">3️⃣ Start it with OpenTelemetry wrapped around it</h3>
      ${tabs([
        { label: "🐍 Python", html: $sh`
          $ pip install flask opentelemetry-distro opentelemetry-exporter-otlp
          # looks at what you have installed, and fetches matching plug-ins
          $ opentelemetry-bootstrap -a install

          $ export OTEL_SERVICE_NAME=dice
          $ export OTEL_EXPORTER_OTLP_ENDPOINT=http://localhost:4317
          $ opentelemetry-instrument flask run -p 8080
        ` },
        { label: "🟨 Node.js (22.15 or newer)", html: $sh`
          $ npm install express @opentelemetry/api @opentelemetry/auto-instrumentations-node

          $ export OTEL_SERVICE_NAME=dice
          $ export OTEL_EXPORTER_OTLP_ENDPOINT=http://localhost:4318
          $ node --require @opentelemetry/auto-instrumentations-node/register app.js
        ` },
      ])}
      <p>That's all. <b>Not one line of the program changed.</b> How this magic works is in {{ch:zero-code}}.</p>
    </div>
    <div class="block"><h3 class="block-title">4️⃣ Roll, and look</h3>
      ${$sh`
        $ curl "http://localhost:8080/rolldice?player=otto"
        4
      `}
      <p>Open <b>http://localhost:3000</b>, choose <b>Explore</b>, pick the data source <b>Tempo</b>, and search for the service <code>dice</code>. There it is:</p>
      ${trace({ title: "GET /rolldice", id: "7a085853722dc6d2c90f3ab1a2c0dd11", spans: [
        { n: "GET /rolldice", svc: "dice", s: 0, d: 2.4, at: { "http.request.method": "GET", "http.route": "/rolldice", "http.response.status_code": "200", "service.name": "dice" }, t: "Made by the Flask or Express plug-in. You wrote none of it." },
      ], note: "One bar. Not much yet, but it's <b>yours</b>. Tap it to see the details that come for free." })}
      <p>Nothing there? Wait five seconds (remember the batches), then check the three usual suspects:</p>
      ${table(["Symptom", "Most likely"], [
        ["Connection refused", "wrong port: <code>4317</code> is gRPC, <code>4318</code> is HTTP. Python's default exporter uses gRPC, Node's uses HTTP"],
        ["Service is called <code>unknown_service</code>", "<code>OTEL_SERVICE_NAME</code> isn't set"],
        ["Program runs, no spans at all", "started without the wrapper, or the framework was loaded <b>before</b> OpenTelemetry. To look closer, set <code>OTEL_TRACES_EXPORTER=console</code>: spans are printed in your terminal"],
      ])}
    </div>
    <div class="block"><h3 class="block-title">5️⃣ One span of your own</h3>
      <p>The plug-ins see the doors of your program (HTTP in, database out). What happens in the <b>rooms</b> is up to you:</p>
      ${code({ lang: "py", title: "app.py, two new ideas" })`
        from opentelemetry import trace
        tracer = trace.get_tracer("dice")

        def roll():
            with tracer.start_as_current_span("roll the dice") as span:   # a new step
                value = randint(1, 6)
                span.set_attribute("dice.value", value)                   # a detail worth knowing
                return value
      `}
      ${trace({ title: "GET /rolldice, with your span", id: "c1b7a9f04e6d4d0f8a51e1d2b3c4f5a6", spans: [
        { n: "GET /rolldice", svc: "dice", s: 0, d: 2.6, at: { "http.request.method": "GET", "http.route": "/rolldice", "http.response.status_code": "200" }, t: "The automatic span is now the parent." },
        { n: "roll the dice", svc: "dice", s: 0.9, d: 0.4, p: 0, at: { "dice.value": "4" }, t: "Your own span, with your own attribute." },
      ] })}
    </div>
    ${recap(["All-in-one container for the backend, a wrapper for your app, two environment variables. Done.", "<code>4317</code> = gRPC, <code>4318</code> = HTTP. Mixing them up is mistake number one.", "Automatic spans show the doors of your program. Add your own for the rooms."])}`,
  });
})();
