/* Part 2 · The signals — metrics, percentiles, logs, traces, profiles, cardinality, correlation */
(function () {
  const { stage, eli5, flips, table, quiz, recap, term, comic, flow, sketch, cells, steps, dodont, tabs, stepper, lab, trace, deeper } = OB;

  OB.add({
    id: "metrics", part: "signals", level: 1, minutes: 9,
    title: "Metrics: numbers over time",
    tag: "Counters, gauges and histograms. Three tools, and everybody mixes them up once.",
    html: () => `
    <div class="split">
      <div>
        <p>A metric is a <b>number with a name</b> that gets written down again and again. Temperature outside. Pizzas sold. Orders in the queue.</p>
        <p>The great thing about metrics: <span class="hl">they cost the same whether you have ten customers or ten million</span>. “Orders: 48,201” is one number. Counting one more doesn't make it bigger to store.</p>
        <p>That's why metrics are always on, can be kept for years, and drive nearly all alerts.</p>
      </div>
      ${stage("metrics", "Counter, gauge, histogram", "tap an instrument")}
    </div>
    ${eli5(`<p>🚗 In a car there are three kinds of numbers:</p><p><b>Kilometres driven</b> only ever goes up: a <b>counter</b>.<br><b>Fuel in the tank</b> goes up and down: a <b>gauge</b>.<br>And if you write down how long <b>every trip</b> took, and sort the trips into drawers “under 10 minutes”, “10 to 30”, “over 30”, that's a <b>histogram</b>.</p>`, "🚗")}
    <div class="block"><h3 class="block-title">🧰 The instruments</h3>
      ${table(["Instrument", "It can", "Use it for", "Pizza shop"], [
        ["🔢 <b>Counter</b>", "only go up", "things that happen", "<code>pizza.orders</code>, bytes sent, errors"],
        ["↕️ <b>UpDownCounter</b>", "go up and down by steps", "things that come and go", "orders in the oven right now"],
        ["🌡️ <b>Gauge</b>", "be set to any value", "a measurement", "oven temperature, % CPU"],
        ["📊 <b>Histogram</b>", "sort many values into drawers", "durations and sizes", "<code>http.server.request.duration</code>"],
        ["👀 <b>Observable …</b>", "the same, but <b>asked</b> from time to time instead of told", "values that already sit somewhere", "free disk space, length of a queue"],
      ])}
    </div>
    <div class="block"><h3 class="block-title">❗ The counter trick</h3>
      <p>A counter says <b>48,201 orders since the start</b>. That number is useless on its own! You want to know how <b>fast</b> it grows. So you always look at the <b>rate</b>: how much did it grow in the last five minutes, per second?</p>
      <p>When the program restarts, the counter falls back to 0. The rate notices the drop and simply continues. Try it:</p>
      ${lab("rate", "The rate machine", "Sell pizzas, restart the server, and watch both charts")}
      ${code({ lang: "promql", title: "PromQL (Prometheus)" })`
        rate(pizza_orders_total[5m])                 # orders per second, averaged over 5 minutes
        sum by (status) (rate(pizza_orders_total[5m])) # the same, one line per status
      `}
    </div>
    <div class="block"><h3 class="block-title">🏷️ Attributes: one metric, many lines</h3>
      <p>A number alone is boring. Add <b>attributes</b> (Prometheus says <i>labels</i>) and you can slice it:</p>
      ${cells([
        { label: "pizza.orders", cells: [{ v: "status=ok", c: "var(--n-green)", s: "size=large" }, { v: "1,204", w: 2 }] },
        { label: "pizza.orders", cells: [{ v: "status=ok", c: "var(--n-green)", s: "size=small" }, { v: "861", w: 2 }] },
        { label: "pizza.orders", cells: [{ v: "status=failed", c: "var(--n-red)", s: "size=large" }, { v: "17", w: 2 }] },
      ], "Each combination of attributes is its own number: a <b>time series</b>. Remember this for {{ch:cardinality}}.")}
    </div>
    <div class="block"><h3 class="block-title">📤 Push or pull?</h3>
      ${flow([{ e: "📤", t: "Push", s: "the app sends every 60 s (the OpenTelemetry default)", c: "var(--n-orange)" }, { e: "📥", t: "Pull / scrape", s: "Prometheus comes by and reads a page called /metrics", c: "var(--n-blue)", a: "or" }], "Both work. OTel can do both, and the Collector translates between them.")}
    </div>
    ${dodont(["Name the thing, put the <b>unit</b> in its own field: <code>http.server.request.duration</code>, unit <code>s</code>", "Use <b>seconds</b> and <b>bytes</b>, the base units", "Use a histogram for every duration", "Count successes <b>and</b> failures in one metric, with an attribute"], ["use a gauge for something that only goes up (you'll lose restarts)", "put the customer number into an attribute ({{ch:cardinality}})", "measure 400 things nobody looks at", "compare raw counters between servers"])}
    ${quiz([
      { q: "Number of failed logins", row: true, opts: ["Counter", "Gauge", "Histogram"], ok: 0, why: "They happen, and can't un-happen." },
      { q: "How long each pizza was in the oven", row: true, opts: ["Counter", "Gauge", "Histogram"], ok: 2, why: "Many different durations: you want the spread, not just one value." },
      { q: "Battery level of the courier's scooter", row: true, opts: ["Counter", "Gauge", "Histogram"], ok: 1, why: "Up and down, one value at a time." },
      { q: "Your counter says 1,000,000. What do you put on the dashboard?", opts: ["The number 1,000,000", "Its rate: orders per second or minute", "Its square root"], ok: 1, why: "The total since the last restart says nothing. How fast it grows says everything." },
    ])}
    ${recap(["Counter = only up. Gauge = any value. Histogram = many values in drawers.", "Look at the <b>rate</b> of a counter, never at the raw number.", "Metrics stay small however busy you are, and that's why alerts are built on them."])}`,
  });

  OB.add({
    id: "percentiles", part: "signals", level: 2, minutes: 8,
    title: "Averages lie",
    tag: "p50, p95, p99: how to see the unhappy customers hiding behind a nice number.",
    html: () => `
    <div class="split">
      <div>
        <p>Nine cats get their page in <b>0.1 seconds</b>. The tenth waits <b>10 seconds</b>. The average is about <b>1.1 seconds</b>.</p>
        <p>Look closely: <b>nobody</b> waited 1.1 seconds! The average describes a customer who doesn't exist, and hides the one who's about to leave forever.</p>
        <p>So we <span class="hl">line everybody up from fastest to slowest</span> and ask: how long did the one standing at the 95 % mark wait? That's the <b>95th percentile</b>, or <b>p95</b>.</p>
      </div>
      ${stage("percentiles", "Line up, please!", "press a button")}
    </div>
    ${eli5(`<p>Ten children compare pocket money. Nine get 1 coin. One gets 91 coins. “On average, we get 10 coins each!” says the teacher. Nine children look at their one coin. 🙄</p><p>Line them up by coins and ask the one in the middle: <b>1 coin</b>. That's the honest answer: the <b>median</b>, also called p50.</p>`, "🪙")}
    <div class="block"><h3 class="block-title">📏 What the letters mean</h3>
      ${term([
        ["p50 · median", "Half were faster, half were slower. “What's it like normally?”", "var(--n-green)"],
        ["p95", "95 of 100 were faster than this. “What's it like on a bad day?” A good number for dashboards.", "var(--n-yellow)"],
        ["p99", "One in a hundred has it worse. Sounds rare, but a page that makes 50 requests hits a p99 moment for <b>four visitors out of ten</b>.", "var(--n-orange)"],
        ["max", "The very worst one. Often a freak accident. Good for hunting, bad for alerts.", "var(--n-red)"],
      ])}
      ${lab("percentile", "Make the average lie", "Add slow customers and see which number notices")}
    </div>
    <div class="block"><h3 class="block-title">🗄️ How a histogram knows</h3>
      <p>Storing every single duration would be far too much. So a histogram only counts <b>drawers</b> (buckets): how many took up to 0.1 s? Up to 0.5 s? Up to 1 s?</p>
      ${OB.bars([
        { label: "≤ 0.1 s", v: 62, text: "620", c: "var(--green)" }, { label: "≤ 0.25 s", v: 24, text: "240", c: "var(--lime)" }, { label: "≤ 0.5 s", v: 9, text: "90", c: "var(--yellow)" }, { label: "≤ 1 s", v: 3.5, text: "35", c: "var(--orange)" }, { label: "more", v: 1.5, text: "15", c: "var(--red)" },
      ], "1,000 orders in five drawers. Position 950 lies at the end of the third drawer: p95 ≈ 0.5 s.")}
      <p>The answer is an <b>estimate</b>: only as exact as the drawers are. If your goal is “under 300 ms”, make sure there's a border at 0.3.</p>
      ${table(["Kind of histogram", "Drawers", "Good to know"], [
        ["📦 Explicit buckets", "you choose the borders", "simple, works everywhere. Wrong borders = wrong answers"],
        ["🪄 Exponential (Prometheus: <i>native</i>)", "grow by themselves, fine where needed", "more exact, often cheaper. Pick this one if your backend understands it"],
      ])}
      ${code({ lang: "promql", title: "p95 per route, Prometheus" })`
        # with classic buckets
        histogram_quantile(0.95,
          sum by (le, http_route) (rate(http_server_request_duration_seconds_bucket[5m])))

        # with native histograms
        histogram_quantile(0.95,
          sum by (http_route) (rate(http_server_request_duration_seconds[5m])))
      `}
    </div>
    <div class="block"><h3 class="block-title">⚠️ Two classic mistakes</h3>
      ${flips([
        { e: "➕", t: "Averaging percentiles", c: "var(--n-red)", back: "<p>Server A: p95 = 1 s. Server B: p95 = 3 s. Together it's <b>not</b> 2 s! Maybe B had only ten visitors. Add up the <b>drawers</b> first, then calculate. That's the big advantage of histograms.</p>" },
        { e: "🙈", t: "Only looking at p50", c: "var(--n-orange)", back: "<p>The median looks wonderful even when 40 % of the customers suffer. Always show p50 <b>and</b> p95 (or p99) together.</p>" },
        { e: "💥", t: "Mixing errors in", c: "var(--n-yellow)", back: "<p>Failed requests are often <b>super fast</b>: “Error!” after 2 ms. During an outage your latency looks better than ever. Measure successes separately.</p>" },
      ])}
    </div>
    ${quiz([
      { q: "p95 = 800 ms means:", opts: ["The average is 800 ms", "95 % of requests were faster than 800 ms", "95 requests took 800 ms"], ok: 1, why: "And 5 % were slower. How much slower? p99 tells you more." },
      { q: "Three servers report p95 of 100, 200 and 600 ms. The p95 of all together is…", opts: ["300 ms", "600 ms", "You can't know from these three numbers"], ok: 2, why: "You need the buckets (how many requests were in each drawer), not finished percentiles." },
    ])}
    ${recap(["The average hides unhappy people. Percentiles show them.", "p50 = normal, p95 = a bad day, p99 = the long tail.", "Histograms count in drawers, so they can be added up across servers. Finished percentiles can't."])}`,
  });

  OB.add({
    id: "logs", part: "signals", level: 1, minutes: 8,
    title: "Logs: the diary",
    tag: "Everybody writes them. The trick is writing them so a machine can read them too.",
    html: () => `
    <div class="split">
      <div>
        <p>A log line is a <b>diary entry</b>: at this time, this happened. It's the oldest signal and the easiest to make. Everybody's first one was <code>print("here!!!")</code>.</p>
        <p>Logs are great with <b>details</b>. They're terrible at <b>overview</b>: nobody reads two million lines.</p>
        <p>That's why good logs aren't sentences for humans. They're <span class="hl">small boxes with labelled drawers</span>, so that a computer can sort two million of them in a second.</p>
      </div>
      ${stage("logs", "The diary machine", "press a button")}
    </div>
    ${eli5(`<p>Two children collect football stickers. One throws them all into a <b>shoebox</b>. The other sorts them into an <b>album</b>: team, number, name.</p><p>“Do you have number 10 from Brazil?” The album child needs three seconds. The shoebox child is still looking. 📦</p>`, "⚽")}
    <div class="block"><h3 class="block-title">📦 Shoebox or album?</h3>
      ${code({ lang: "text", title: "shoebox: plain text" })`
        Payment failed for otto after 3 tries!! (card expired) took 1204ms
      `}
      ${code({ lang: "json", title: "album: structured" })`
        {
          "time": "2026-12-13T19:22:41.318Z",
          "severity": "ERROR",
          "body": "payment failed",
          "service.name": "payments",
          "trace_id": "4bf92f3577b34da6a3ce929d0e0e4736",
          "attributes": { "error.type": "card_expired", "payment.tries": 3, "duration_ms": 1204 }
        }
      `}
      <p>The second one is longer, but now you can ask: “all <code>card_expired</code> errors with more than two tries, per hour”. Try both ways:</p>
      ${lab("logs", "Find the failing payments", "The same events, once as sentences and once as structured logs")}
    </div>
    <div class="block"><h3 class="block-title">🌡️ How loud should it be?</h3>
      ${table(["Severity", "Means", "Example", "In production?"], [
        ["🔬 TRACE / DEBUG", "for me, while I'm building", "“cache key = cat:4711”", { c: "no", t: "off (or for five minutes)" }],
        ["ℹ️ INFO", "something normal and worth knowing", "“order created”", { c: "mid", t: "yes, sparingly" }],
        ["⚠️ WARN", "strange, but we managed", "“second try worked”", { c: "yes", t: "yes" }],
        ["❌ ERROR", "somebody didn't get what they wanted", "“payment failed”", { c: "yes", t: "yes, always" }],
        ["💀 FATAL", "I'm going down", "“no database, giving up”", { c: "yes", t: "yes" }],
      ])}
      <p>A good test for ERROR: <b>would somebody have to do something about it?</b> If a customer types the wrong password, that's not an error of your program. That's Tuesday.</p>
    </div>
    <div class="block"><h3 class="block-title">🚚 How do logs travel?</h3>
      ${flow([{ e: "📝", t: "stdout", s: "the app just prints", c: "var(--n-yellow)" }, { e: "📄", t: "file on the machine", s: "Docker or Kubernetes writes it", c: "var(--n-orange)" }, { e: "📮", t: "Collector", s: "file_log receiver reads it", c: "var(--n-green)" }, { e: "🗄️", t: "log store", s: "", c: "var(--n-purple)" }], "Road 1: classic. Works with every program, even very old ones.")}
      ${flow([{ e: "📝", t: "your logger", s: "log4j, logging, pino…", c: "var(--n-yellow)" }, { e: "🌉", t: "OTel log bridge", s: "adds the trace number", c: "var(--n-pink)" }, { e: "✉️", t: "OTLP", s: "", c: "var(--n-blue)" }, { e: "📮", t: "Collector", s: "", c: "var(--n-green)" }], "Road 2: directly. Structure and trace number survive without any parsing ({{ch:logs-code}}).")}
    </div>
    ${dodont(["Keep the message <b>constant</b> (“payment failed”) and put what changes into attributes", "Write <code>trace_id</code> on every line", "Log once, where the error is <b>handled</b>", "Time in UTC"], ["log passwords, tokens, card numbers or whole customer records ({{ch:privacy}})", "log the same error in five layers", "use logs to count things: that's what metrics are for", "leave DEBUG on in production. The bill comes monthly ({{ch:cost}})"])}
    ${quiz([
      { q: "Which log message is better?", opts: ["\"User \" + id + \" could not pay \" + amount", "\"payment failed\" with attributes user.id and amount", "\"ERROR!!!\""], ok: 1, why: "A constant message can be grouped and counted. The changing parts stay searchable as attributes." },
      { q: "A customer enters a wrong password. Severity?", opts: ["ERROR", "INFO", "FATAL"], ok: 1, why: "Your program did everything right. A thousand of them per minute, though, deserve a look: use a metric." },
    ])}
    ${recap(["Logs hold the details. Structured logs hold them so that machines can search.", "Constant message + attributes + trace_id.", "Severity is about <b>who has to act</b>, not about how annoyed you are."])}`,
  });

  OB.add({
    id: "traces", part: "signals", level: 1, minutes: 10,
    title: "Traces: the detective's thread",
    tag: "Follow one request through every service, and see where the time went.",
    html: () => `
    <div class="split">
      <div>
        <p>A <b>trace</b> is the story of <b>one request</b>. It's made of <b>spans</b>: one span per piece of work, each with a start, an end and a name.</p>
        <p>Spans have <b>parents</b>. “Create order” calls “charge card”, so “charge card” is its child. Together they form a tree, and the picture of it is called a <b>waterfall</b>.</p>
        <p>The magic ingredient is a number: the <span class="hl">trace ID</span>. All spans of a request have the same one, however many computers took part.</p>
      </div>
      ${stage("traces", "One thread through the labyrinth", "press a button")}
    </div>
    ${eli5(`<p>In an old Greek story, Theseus walks into a labyrinth with a ball of wool. He ties one end to the door and lets the thread run behind him. However twisted the path, he can always see <b>where he was</b> and <b>find the way back</b>.</p><p>A trace is that thread, for your pizza order. 🧶</p>`, "🧶")}
    <div class="block"><h3 class="block-title">🔬 One span, close up</h3>
      ${code({ lang: "json", title: "a span (simplified)" })`
        {
          "name": "POST /charge",
          "trace_id": "4bf92f3577b34da6a3ce929d0e0e4736",
          "span_id": "00f067aa0ba902b7",
          "parent_span_id": "a2fb4a1d1a96d312",
          "kind": "CLIENT",
          "start_time": "2026-12-13T19:22:41.120Z",
          "end_time":   "2026-12-13T19:22:41.420Z",
          "status": { "code": "ERROR" },
          "attributes": { "http.request.method": "POST", "http.response.status_code": 402, "error.type": "402" }
        }
      `}
      ${term([
        ["trace_id", "16 bytes. The same in the whole trace. “Which story?”", "var(--n-blue)"],
        ["span_id", "8 bytes. Only this step. “Which page?”", "var(--n-yellow)"],
        ["parent_span_id", "Who called me? Empty = I'm the <b>root</b>, the first span.", "var(--n-pink)"],
        ["kind", "<code>SERVER</code> answers a call, <code>CLIENT</code> makes one, <code>PRODUCER</code> / <code>CONSUMER</code> write to and read from a queue, <code>INTERNAL</code> is everything inside.", "var(--n-green)"],
        ["status", "<code>UNSET</code> (fine), <code>ERROR</code>, or <code>OK</code> (“a human has checked: really fine”). You rarely need OK.", "var(--n-orange)"],
        ["attributes", "The details. The more useful ones, the more questions you can ask ({{ch:attributes}}).", "var(--n-purple)"],
        ["links", "“Related to that other trace”, without being its child. For batches and queues ({{ch:async}}).", "var(--n-teal)"],
      ])}
    </div>
    <div class="block"><h3 class="block-title">🌊 Reading a waterfall</h3>
      <p>Where's the snail? Find it before you read on.</p>
      ${trace({ title: "A slow order", id: "9c1f0e7ab2d34c56a0b1c2d3e4f50617", spans: [
        { n: "POST /orders", svc: "gateway", s: 0, d: 5080, t: "5 seconds! Guilty? No: it waits for <code>orders</code> the whole time." },
        { n: "create order", svc: "orders", s: 12, d: 5060, p: 0, t: "Also only waiting… mostly." },
        { n: "SELECT customers", svc: "postgres", s: 20, d: 8, p: 1, t: "Fast." },
        { n: "SELECT orders", svc: "postgres", s: 34, d: 4630, p: 1, at: { "db.system.name": "postgresql", "db.query.text": "SELECT * FROM orders WHERE cat_id = ?", "db.response.returned_rows": "1" }, t: "🐌 <b>Found her!</b> 4.6 seconds for <b>one</b> row. There's no index on <code>cat_id</code>, so the database reads the whole table." },
        { n: "POST /charge", svc: "payments", s: 4680, d: 290, p: 1, t: "The bank: 0.3 s, as always." },
        { n: "reserve ingredients", svc: "kitchen", s: 4980, d: 80, p: 1, t: "Innocent." },
      ], note: "Tap the spans. The trick: look for the <b>longest bar that has no long bar below it</b>." })}
      <p>Typical shapes, once you've seen a few:</p>
      ${tabs([
        { label: "🪜 The staircase", html: trace({ title: "N+1 queries", id: "b7ad6b7169203331b7ad6b7169203331", spans: [
          { n: "GET /my-orders", svc: "orders", s: 0, d: 420 }, { n: "SELECT orders", svc: "postgres", s: 8, d: 20, p: 0 }, ...[0, 1, 2, 3, 4, 5].map((i) => ({ n: "SELECT pizza #" + (i + 1), svc: "postgres", s: 34 + i * 62, d: 55, p: 0, t: "Six times nearly the same question." })),
        ], note: "One query per item, one after the other. Ask for <b>all at once</b>, and six steps become one." }) },
        { label: "🕳️ The gap", html: trace({ title: "Something's missing", id: "0af7651916cd43dd8448eb211c80319c", spans: [
          { n: "POST /orders", svc: "orders", s: 0, d: 900 }, { n: "SELECT customers", svc: "postgres", s: 10, d: 30, p: 0 }, { n: "POST /charge", svc: "payments", s: 700, d: 190, p: 0 },
        ], note: "What happens between 40 and 700 ms? Nobody measures it. Add a span of your own there, or look at a <b>profile</b> ({{ch:profiles}})." }) },
        { label: "🚂 One after the other", html: trace({ title: "Could be parallel", id: "5b8aa5a2d2c872e8321cf37308d69df2", spans: [
          { n: "GET /menu", svc: "gateway", s: 0, d: 620 }, { n: "prices", svc: "orders", s: 10, d: 190, p: 0 }, { n: "stock", svc: "kitchen", s: 205, d: 200, p: 0 }, { n: "delivery time", svc: "couriers", s: 410, d: 200, p: 0 },
        ], note: "These three don't need each other. Ask them <b>at the same time</b>, and 620 ms become about 210." }) },
        { label: "🔁 Retries", html: trace({ title: "Third time lucky", id: "d4cda95b652f4a1592b449d5929fda1b", spans: [
          { n: "create order", svc: "orders", s: 0, d: 3350 }, { n: "POST /charge", svc: "payments", s: 10, d: 1000, p: 0, err: true, t: "Timeout after 1 s." }, { n: "POST /charge (2)", svc: "payments", s: 1110, d: 1000, p: 0, err: true, t: "Timeout again." }, { n: "POST /charge (3)", svc: "payments", s: 2310, d: 1000, p: 0, t: "Just made it." },
        ], note: "The customer saw a success. Only the trace shows how close it was." }) },
      ])}
    </div>
    ${quiz([
      { q: "The gateway span takes 5 s, and its child also takes 4.9 s. Who's slow?", opts: ["The gateway", "The child, or somebody below it", "The network, always"], ok: 1, why: "The parent contains the waiting time of its children. Walk down until a long bar has nothing long below it." },
      { q: "What do all spans of one trace have in common?", opts: ["The same span_id", "The same trace_id", "The same service"], ok: 1, why: "That's the thread through the labyrinth." },
      { q: "A login fails because the password is wrong, and the server answers 401. Which status does the <b>server</b> span get?", opts: ["ERROR, always", "It stays UNSET: the server did its job", "OK"], ok: 1, why: "By convention, 4xx isn't an error for the server span, but it is one for the <b>client</b> span. 5xx is an error for both." },
    ])}
    ${recap(["Trace = the story of one request. Span = one step in it.", "The same <code>trace_id</code> everywhere, and <code>parent_span_id</code> builds the tree.", "To find the snail, go down to the longest bar that has no long child.", "Shapes tell stories: staircase, gap, train, retries."])}`,
  });

  OB.add({
    id: "profiles", part: "signals", level: 3, minutes: 7,
    title: "Profiles: which line of code?",
    tag: "The fourth signal. It looks inside the function while it's running.",
    html: () => `
    <div class="split">
      <div>
        <p>A trace says: “<code>bake</code> took 800 ms.” But <b>what</b> was it doing in there? Calculating? Waiting? Tidying up memory?</p>
        <p>A <b>profiler</b> takes a quick <b>snapshot</b> of your program many times a second: “Which function is running right now, and who called it?” After a minute it adds them up. <span class="hl">A function that's in half of the snapshots uses half of the time.</span></p>
        <p>Because it only peeks now and then, it costs very little and can run <b>all the time</b>, in production.</p>
      </div>
      ${stage("profiles", "Snapshots of a busy kitchen", "press a button")}
    </div>
    ${eli5(`<p>What does your brother do all afternoon? You could follow him around (annoying). Or you open his door for one second, <b>every ten minutes</b>, and write down what you see:</p><p>games, games, homework, games, snack, games, games…</p><p>After an afternoon you know quite exactly where the time went. That's a profiler. 🚪👀</p>`, "🚪")}
    <div class="block"><h3 class="block-title">🔥 The flame graph</h3>
      <p>All snapshots in one picture. <b>Wide = uses a lot of time.</b> Below is the caller, above it what was called. The colours mean nothing, and left or right don't either: it's not a timeline!</p>
      ${lab("flame", "Find the greedy function", "Tap the boxes")}
    </div>
    <div class="block"><h3 class="block-title">🧪 What can you profile?</h3>
      ${table(["Kind", "Answers"], [
        ["🔥 CPU (on-CPU)", "which functions keep the processor busy?"],
        ["💤 Off-CPU / wall clock", "where do we sit and wait: for a lock, the disk, the network?"],
        ["🧠 Memory", "who creates all these objects? Who never lets go of them?"],
        ["🔒 Locks", "who stands in whose way?"],
      ])}
    </div>
    <div class="block"><h3 class="block-title">🔭 And OpenTelemetry?</h3>
      <p>Profiles are the <b>youngest signal</b>. They've been in <b>public alpha</b> since March 2026: you can try them, but the project itself says not to build critical things on them yet.</p>
      <ul>
        <li>The <b>OpenTelemetry eBPF profiler</b> watches all programs on a Linux machine from inside the kernel. No change to your code, and most languages are understood.</li>
        <li>The Collector can already pass profiles on (component support is also marked alpha or development).</li>
        <li>A snapshot can carry a <code>trace_id</code>, so you can go from a slow span straight to its flame graph.</li>
      </ul>
      <p>Need it today, for something important? Pyroscope, Parca or your vendor's profiler are more mature.</p>
      ${deeper([["🐝 The eBPF Sketchbook: how to look inside the kernel", "../eBPF/index.html"]])}
    </div>
    ${quiz([
      { q: "In a flame graph, one box is very wide. This means:", opts: ["It ran first", "It was in many snapshots, so it used a lot of time", "It's dangerous"], ok: 1, why: "Width = share of the samples." },
      { q: "Why does a profiler cost so little?", opts: ["It only looks now and then", "It runs on another computer", "It only looks at errors"], ok: 0, why: "Samples! 20 to 100 short looks per second are enough for a good picture." },
    ])}
    ${recap(["A profiler takes many quick snapshots and adds them up.", "Flame graph: wide = expensive.", "In OpenTelemetry: alpha since March 2026. Play with it, don't bet on it."])}`,
  });

  OB.add({
    id: "cardinality", part: "signals", level: 2, minutes: 8,
    title: "The cardinality monster",
    tag: "How one innocent little label can blow up your metrics, and your bill.",
    html: () => `
    <div class="split">
      <div>
        <p>You remember: every <b>combination</b> of attributes is its own line in the database, its own <b>time series</b>. The number of combinations is called <b>cardinality</b>.</p>
        <p>Combinations don't add up. <span class="hl">They multiply.</span> 5 routes × 3 methods × 4 status codes = 60 series. Fine!</p>
        <p>Then somebody adds <code>customer.id</code>. You have 100,000 customers. Now it's <b>six million</b>.</p>
      </div>
      ${stage("cardinality", "Feed the monster", "add a label")}
    </div>
    ${eli5(`<p>You have 3 T-shirts and 2 pairs of trousers. How many outfits? 3 × 2 = <b>6</b>. Now add 4 hats: <b>24</b>. And 5 pairs of socks: <b>120</b>!</p><p>And the metrics database takes a <b>photo of every outfit every minute</b>. So please: no sock collection with 100,000 pairs. 🧦</p>`, "👕")}
    <div class="block"><h3 class="block-title">🧮 Calculate it</h3>
      ${lab("cardinality", "The label calculator", "Tick labels and watch the number of series")}
    </div>
    <div class="block"><h3 class="block-title">🏷️ Where does a detail belong?</h3>
      ${table(["Detail", "On a metric?", "On a span or log?"], [
        ["<code>http.request.method</code> (about 9 values)", { c: "yes", t: "yes" }, { c: "yes", t: "yes" }],
        ["<code>http.route</code> = <code>/orders/{id}</code>", { c: "yes", t: "yes, with the placeholder" }, { c: "yes", t: "yes" }],
        ["<code>url.path</code> = <code>/orders/4711</code>", { c: "no", t: "never: endless" }, { c: "yes", t: "yes" }],
        ["<code>customer.id</code>, <code>order.id</code>", { c: "no", t: "never" }, { c: "yes", t: "yes, that's what makes them useful" }],
        ["<code>customer.plan</code> = free / gold", { c: "yes", t: "yes" }, { c: "yes", t: "yes" }],
        ["the error <b>message</b>", { c: "no", t: "no, only <code>error.type</code>" }, { c: "yes", t: "yes" }],
        ["pod name", { c: "mid", t: "careful: new names with every release" }, { c: "yes", t: "yes" }],
      ])}
      <p><b>Rule of thumb:</b> can you write down all possible values on a sticky note? Then it may go on a metric.</p>
    </div>
    <div class="block"><h3 class="block-title">🧯 The safety net, and its trap</h3>
      <p>The OpenTelemetry SDK protects your app's memory: a metric may have at most <b>2,000</b> combinations (the default). Everything after that lands in one big pot, marked <code>otel.metric.overflow=true</code>.</p>
      <p>The <b>total</b> stays correct. But <b>filtering</b> goes wrong: “failed orders on /checkout” suddenly misses everything that's in the pot. Nobody tells you. So:</p>
      ${code({ lang: "promql", title: "is anything in the pot?" })`
        # give me every metric that has overflowed
        {otel_metric_overflow="true"}
      `}
      ${steps([
        ["Remove the label at the source", "Best. A <b>view</b> in the SDK can drop it without touching the code that measures ({{ch:metrics-code}})."],
        ["Remove it in the Collector", "With the <code>transform</code> processor ({{ch:transform}}). Helps today, for every team."],
        ["Put it on spans instead", "You keep the detail, where it's cheap."],
      ])}
    </div>
    ${quiz([
      { q: "5 countries × 4 browsers × 10 routes × 3 status groups = ?", row: true, opts: ["22 series", "600 series", "60 series"], ok: 1, why: "Multiply, don't add." },
      { q: "You want to find out which customer has problems. Where does customer.id go?", opts: ["On the metric", "On the span (and the log)", "In the metric's name"], ok: 1, why: "Spans and logs are single events. One more detail doesn't multiply anything." },
      { q: "Which value is best for a metric?", row: true, opts: ["/cats/8123/orders", "/cats/{id}/orders", "/cats/*?t=1733"], ok: 1, why: "The route with a placeholder: few values, full meaning." },
    ])}
    ${recap(["Cardinality = number of label combinations. They <b>multiply</b>.", "Metrics: only labels with few values. IDs belong on spans and logs.", "Past 2,000 combinations the SDK uses an overflow pot. Watch for it."])}`,
  });

  OB.add({
    id: "correlation", part: "signals", level: 2, minutes: 7,
    title: "Connecting the dots",
    tag: "One click from the spike to the trace, and from the trace to the log line.",
    html: () => `
    <div class="split">
      <div>
        <p>You can have all four signals and <b>still</b> be lost. If they live in four tools that don't know each other, you copy times from one window into the next and guess.</p>
        <p>The whole beauty of OpenTelemetry is that the signals are <b>tied together when they're made</b>. Three knots do it:</p>
        <ul><li>🔗 the same <b><code>trace_id</code></b></li><li>🏷️ the same <b>resource</b> (who sent it?)</li><li>📍 <b>exemplars</b>: a number that remembers one example</li></ul>
      </div>
      ${stage("correlation", "Red strings on the pinboard", "press a button")}
    </div>
    ${eli5(`<p>In detective films there's always a wall with photos, and <b>red strings</b> between them. One photo alone says nothing. But follow the string from the photo to the map to the train ticket… “It was the gardener!”</p><p>The trace_id is the red string. 🧵</p>`, "🕵️")}
    <div class="block"><h3 class="block-title">🪢 The three knots</h3>
      ${flips([
        { e: "🔗", t: "trace_id on logs", c: "var(--n-blue)", back: "<p>When a log line is written <b>while a span is active</b>, the OTel bridge puts <code>trace_id</code> and <code>span_id</code> on it automatically. Click on a span, see exactly its lines. No time guessing.</p>" },
        { e: "🏷️", t: "The same resource", c: "var(--n-green)", back: "<p><code>service.name</code>, <code>service.version</code>, <code>k8s.pod.name</code>, <code>host.name</code> are identical on every signal. So you can go from a slow trace to the <b>CPU chart of exactly that pod</b>.</p>" },
        { e: "📍", t: "Exemplars", c: "var(--n-pink)", back: "<p>“180 requests took more than 2 s… <b>and here's the trace_id of one of them</b>.” In Grafana they're little diamonds in the chart. One click and you're in the trace.</p>" },
      ])}
      ${sketch(640, 270, `
        <path d="M60 170 L120 160 L180 165 L240 150 L300 70 L360 60 L420 140 L480 155" fill="none" stroke="var(--accent)" stroke-width="4"/>
        <path d="M60 190 H500 M60 190 V30" stroke="var(--ink)" stroke-width="2.5" fill="none"/>
        <text x="66" y="30" font-size="17">p95 latency</text>
        <path d="M330 52 l10 -12 l10 12 l-10 12 z" fill="var(--pink)" stroke="var(--ink)" stroke-width="2"/>
        <path d="M352 48 C 430 20 470 40 500 70" stroke="var(--pink)" stroke-width="3" stroke-dasharray="6 5" fill="none" marker-end="url(#arr)"/>
        <rect x="470" y="78" width="160" height="72" rx="10" fill="var(--n-blue)" stroke="var(--ink)" stroke-width="2.5"/>
        <text x="482" y="98" font-size="14" style="fill:#14233f">trace 4bf9…</text><rect x="482" y="106" width="136" height="9" fill="#ff8419"/><rect x="490" y="121" width="112" height="9" fill="#1f66f0"/><rect x="602" y="136" width="14" height="9" fill="#14ad6c"/>
        <path d="M550 152 V186" stroke="var(--pink)" stroke-width="3" stroke-dasharray="6 5" marker-end="url(#arr)"/>
        <rect x="400" y="198" width="230" height="56" rx="10" fill="var(--n-yellow)" stroke="var(--ink)" stroke-width="2.5"/>
        <text x="412" y="221" font-size="14" style="fill:#14233f">ERROR slow query: 4.6 s</text><text x="412" y="242" font-size="13" style="fill:#14233f">trace_id = 4bf9…</text>`, "Spike → diamond → trace → log line. Three clicks, no copy and paste.")}
    </div>
    <div class="block"><h3 class="block-title">✅ What you need for it</h3>
      ${steps([
        ["Set <code>service.name</code> the same way everywhere", "Not <code>orders</code> here and <code>orders-svc</code> there. This is the knot people forget most."],
        ["Get <code>trace_id</code> into your logs", "Via the log bridge, or your logger's plug-in. Writing to a file? Then as a field in the JSON."],
        ["Record metrics <b>inside</b> an active span", "The SDK then keeps exemplars on its own. The default filter only takes spans that are <b>sampled</b>, so the link never leads to nothing."],
        ["Teach your tool the links", "In Grafana: “trace to logs”, “trace to metrics” and the exemplar destination in the data sources."],
      ])}
    </div>
    ${quiz([
      { q: "What does an exemplar do?", opts: ["It shows the average", "It ties a number in a metric to one real trace", "It's a template for dashboards"], ok: 1, why: "An example from the crowd, with a name tag." },
      { q: "Logs and traces exist, but clicking from one to the other finds nothing. Most likely:", opts: ["The trace_id isn't on the log line", "The database is too slow", "You need more dashboards"], ok: 0, why: "No knot, no string." },
    ])}
    ${recap(["The knots: <b>trace_id</b>, <b>the same resource</b>, <b>exemplars</b>.", "Metric → exemplar → trace → its logs → its profile.", "Same <code>service.name</code> everywhere, or the strings lead nowhere."])}`,
  });
})();
