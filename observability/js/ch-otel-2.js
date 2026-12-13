/* Part 3 · Inside OpenTelemetry (2/2) — by-hand, metrics-code, logs-code, async, otlp */
(function () {
  const { stage, eli5, flips, table, quiz, recap, term, comic, flow, sketch, cells, steps, seq, dodont, tabs, stepper, lab, trace, deeper } = OB;

  OB.add({
    id: "by-hand", part: "otel", level: 2, minutes: 10,
    title: "Spans by hand",
    tag: "A few spans and attributes in the right places turn a nice picture into an answer.",
    html: () => `
    <div class="split">
      <div>
        <p>The automatic bells are on all doors. Now we go into the <b>kitchen</b> and write down what really matters there.</p>
        <p>Good news: you don't need many. <span class="hl">One span per step you'd mention when telling the story.</span> “First I checked the stock, then I baked it, then I packed it.” Three spans.</p>
        <p>And very often you need <b>no new span at all</b>, just <b>one more attribute</b> on the one that's already there.</p>
      </div>
      ${stage("by-hand", "Label the steps", "press a button")}
    </div>
    ${eli5(`<p>“What did you do at school?” “Nothing.”</p><p>“What did you do at school?” “First maths, then a <b>fire alarm</b>, then we had to stand outside for 20 minutes, and then lunch was late.”</p><p>Same day! The second child just mentioned the right steps. 🏫</p>`, "🏫")}
    <div class="block"><h3 class="block-title">✍️ The three moves</h3>
      ${tabs([
        { label: "🐍 Python", html: code({ lang: "py", title: "kitchen.py" })`
          from opentelemetry import trace
          from opentelemetry.trace import Status, StatusCode

          tracer = trace.get_tracer("pizza.kitchen")

          def bake(order):
              # 1. a detail for the span that's already running (made by the Flask plug-in)
              trace.get_current_span().set_attribute("pizza.order.size", order.size)

              # 2. a span of my own around an interesting step
              with tracer.start_as_current_span("bake pizza") as span:
                  span.set_attribute("pizza.oven.id", order.oven)
                  try:
                      return oven.bake(order)
                  except OvenTooCold as e:
                      # 3. say clearly that it went wrong
                      span.set_attribute("error.type", "oven_too_cold")
                      span.set_status(Status(StatusCode.ERROR, "oven too cold"))
                      raise
        ` },
        { label: "🟨 Node.js", html: code({ lang: "js", title: "kitchen.js" })`
          const { trace, SpanStatusCode } = require("@opentelemetry/api");
          const tracer = trace.getTracer("pizza.kitchen");

          async function bake(order) {
            trace.getActiveSpan()?.setAttribute("pizza.order.size", order.size);

            return tracer.startActiveSpan("bake pizza", async (span) => {
              try {
                span.setAttribute("pizza.oven.id", order.oven);
                return await oven.bake(order);
              } catch (e) {
                span.setAttribute("error.type", e.name);
                span.setStatus({ code: SpanStatusCode.ERROR, message: e.message });
                throw e;
              } finally {
                span.end();              // never forget this one!
              }
            });
          }
        ` },
        { label: "☕ Java", html: code({ lang: "java", title: "Kitchen.java" })`
          private static final Tracer tracer = GlobalOpenTelemetry.getTracer("pizza.kitchen");

          Pizza bake(Order order) {
              Span.current().setAttribute("pizza.order.size", order.size());

              Span span = tracer.spanBuilder("bake pizza").startSpan();
              try (Scope ignored = span.makeCurrent()) {   // children find their parent here
                  span.setAttribute("pizza.oven.id", order.oven());
                  return oven.bake(order);
              } catch (OvenTooCold e) {
                  span.setAttribute("error.type", "oven_too_cold");
                  span.setStatus(StatusCode.ERROR, e.getMessage());
                  throw e;
              } finally {
                  span.end();
              }
          }
        ` },
        { label: "🐹 Go", html: code({ lang: "go", title: "kitchen.go" })`
          var tracer = otel.Tracer("pizza.kitchen")

          func Bake(ctx context.Context, o Order) (Pizza, error) {
              trace.SpanFromContext(ctx).SetAttributes(attribute.String("pizza.order.size", o.Size))

              ctx, span := tracer.Start(ctx, "bake pizza")
              defer span.End()
              span.SetAttributes(attribute.Int("pizza.oven.id", o.Oven))

              p, err := oven.Bake(ctx, o)   // pass ctx on, or the thread tears
              if err != nil {
                  span.SetAttributes(attribute.String("error.type", "oven_too_cold"))
                  span.SetStatus(codes.Error, err.Error())
              }
              return p, err
          }
        ` },
      ])}
    </div>
    <div class="block"><h3 class="block-title">🆕 What about exceptions and events?</h3>
      <p>Many tutorials show <code>span.add_event(…)</code> and <code>span.record_exception(e)</code>. <b>Both are being retired</b> (announced in 2026). There used to be two ways to say “this happened”, and now there's one: <b>write a log</b> while the span is active. It gets the <code>trace_id</code> by itself.</p>
      ${code({ lang: "py", title: "today's way" })`
        except OvenTooCold:
            log.exception("baking failed")            # the stack trace goes into the logs…
            span.set_attribute("error.type", "oven_too_cold")
            span.set_status(Status(StatusCode.ERROR)) # …and the span is simply marked red
            raise
      `}
      <p class="muted">Old code keeps working, and tools still show old events. Just don't write new ones. More in {{ch:logs-code}}.</p>
    </div>
    <div class="block"><h3 class="block-title">🎯 Where is it worth it?</h3>
      ${flips([
        { e: "💰", t: "Business steps", c: "var(--n-yellow)", back: "<p>“check stock”, “apply coupon”, “assign courier”. Whatever you'd draw on a whiteboard.</p>" },
        { e: "🐢", t: "Slow suspects", c: "var(--n-green)", back: "<p>Big calculations, image processing, loops over many things, anything that waits for a lock.</p>" },
        { e: "🔀", t: "Decisions", c: "var(--n-blue)", back: "<p>Which way did we take? <code>cache.hit=false</code>, <code>pricing.rule=happy_hour</code>, <code>feature.new_oven=true</code>. One attribute is enough.</p>" },
        { e: "👤", t: "Who and how much", c: "var(--n-pink)", back: "<p>Customer plan, number of items, size of the file. The classic “aha!”: <b>only orders with more than 50 items are slow</b>.</p>" },
      ])}
      ${dodont(["few spans, many attributes", "attributes <b>as early as possible</b>: samplers only see what's there at the start", "end every span, also after an error (<code>with</code>, <code>defer</code>, <code>finally</code>)"], ["a span for every little function. A trace with 4,000 spans helps nobody", "spans inside a tight loop: make <b>one</b> for the loop, with <code>items=5000</code>", "calculate expensive attributes just for telemetry. Check <code>span.is_recording()</code> first"])}
    </div>
    ${quiz([
      { q: "You want to know whether slow requests come from big orders. Best move?", opts: ["A span per pizza", "One attribute <code>pizza.order.items</code> on the request span", "A new log file"], ok: 1, why: "One label, and you can group every chart by it." },
      { q: "In Node.js some spans never show up. What's the first thing to check?", opts: ["Is span.end() called on every path?", "Is the name too long?", "Are there too few attributes?"], ok: 0, why: "Only finished spans are exported. Without <code>end()</code> they stay in memory forever." },
      { q: "What replaces <code>record_exception</code> in new code?", opts: ["print()", "A log with the exception, written while the span is active", "A metric"], ok: 1, why: "Same information, one single way. The trace_id ties them together." },
    ])}
    ${recap(["Enrich the current span first, then add your own for real steps.", "On errors: <code>error.type</code>, status ERROR, and a log with the exception.", "<code>add_event</code> and <code>record_exception</code> are being retired in favour of logs.", "Few spans, rich attributes."])}`,
  });

  OB.add({
    id: "metrics-code", part: "otel", level: 3, minutes: 9,
    title: "Counting things in code",
    tag: "Instruments, views and the question “since when?”",
    html: () => `
    <div class="split">
      <div>
        <p>You know the instruments from {{ch:metrics}}. Now we build them in.</p>
        <p>The work is shared: <b>you</b> only say what happened (“one pizza, size L”). The <b>SDK</b> adds it up in memory, and hands the result over once a minute. A million pizzas are a million tiny additions, but only <b>one</b> message.</p>
        <p>And the owner of the app can change <b>how</b> things are added up without touching your code. That's called a <span class="hl">view</span>.</p>
      </div>
      ${stage("metrics-code", "The tally keeper", "press a button")}
    </div>
    ${eli5(`<p>At the school fair you sell lemonade. You don't shout “I sold one!” to the teacher every time. You make a <b>mark on a piece of paper</b>, and after every hour the teacher comes by and copies your marks. 🍋</p>`, "🍋")}
    <div class="block"><h3 class="block-title">✍️ In code</h3>
      ${tabs([
        { label: "🐍 Python", html: code({ lang: "py", title: "orders.py" })`
          from opentelemetry import metrics
          meter = metrics.get_meter("pizza.orders")

          orders  = meter.create_counter("pizza.orders", unit="{order}", description="Orders received")
          in_oven = meter.create_up_down_counter("pizza.oven.active", unit="{pizza}")
          baking  = meter.create_histogram("pizza.bake.duration", unit="s")

          orders.add(1, {"pizza.order.size": "L", "outcome": "ok"})
          in_oven.add(1);  ...;  in_oven.add(-1)
          baking.record(412.5 / 1000, {"pizza.oven.kind": "stone"})

          # observable: the SDK asks, once per export
          def queue_length(options):
              yield metrics.Observation(kitchen.waiting(), {"shop": "north"})

          meter.create_observable_gauge("pizza.queue.length", callbacks=[queue_length])
        ` },
        { label: "☕ Java", html: code({ lang: "java", title: "Orders.java" })`
          Meter meter = GlobalOpenTelemetry.getMeter("pizza.orders");

          LongCounter orders = meter.counterBuilder("pizza.orders").setUnit("{order}").build();
          DoubleHistogram baking = meter.histogramBuilder("pizza.bake.duration").setUnit("s").build();

          orders.add(1, Attributes.of(stringKey("outcome"), "ok"));
          baking.record(0.4125);

          meter.gaugeBuilder("pizza.queue.length")
               .buildWithCallback(m -> m.record(kitchen.waiting()));
        ` },
      ])}
      <p>The units in curly brackets, like <code>{order}</code>, are just notes for humans. Real units: <code>s</code>, <code>By</code> (bytes), <code>1</code> (a share, 0 to 1).</p>
    </div>
    <div class="block"><h3 class="block-title">🕰️ “Since when?”: temporality</h3>
      <p>The clerk has counted 10, then 15, then 12 pizzas. What does he report each time?</p>
      ${cells([
        { label: "cumulative", cells: [{ v: "10", c: "var(--n-blue)" }, { v: "25", c: "var(--n-blue)" }, { v: "37", c: "var(--n-blue)", s: "“since I started”" }] },
        { label: "delta", cells: [{ v: "10", c: "var(--n-orange)" }, { v: "15", c: "var(--n-orange)" }, { v: "12", c: "var(--n-orange)", s: "“since last time”" }] },
      ], "The same facts, two ways to tell them.")}
      ${table(["", "Cumulative (the default)", "Delta"], [
        ["If one message is lost", { c: "yes", t: "the next one repairs it" }, { c: "no", t: "a hole stays" }],
        ["Memory in the app", { c: "mid", t: "remembers every combination" }, { c: "yes", t: "may forget after sending" }],
        ["Likes it", "Prometheus and relatives", "Datadog, Dynatrace and some others"],
      ])}
      ${$sh`
        $ export OTEL_EXPORTER_OTLP_METRICS_TEMPORALITY_PREFERENCE=delta   # only if your backend asks for it
      `}
    </div>
    <div class="block"><h3 class="block-title">🔭 Views: changing the rules from outside</h3>
      ${code({ lang: "py", title: "telemetry.py" })`
        from opentelemetry.sdk.metrics import MeterProvider
        from opentelemetry.sdk.metrics.view import View, ExplicitBucketHistogramAggregation, DropAggregation

        views = [
            # better drawers: our promise is "under 300 ms", so we need a border there
            View(instrument_name="http.server.request.duration",
                 attribute_keys={"http.route", "http.request.method", "http.response.status_code"},
                 aggregation=ExplicitBucketHistogramAggregation([0.05, 0.1, 0.2, 0.3, 0.5, 1, 2.5, 5])),
            # nobody looks at this one
            View(instrument_name="noisy.library.*", aggregation=DropAggregation()),
        ]
        MeterProvider(metric_readers=[reader], views=views, resource=resource)
      `}
      <p><code>attribute_keys</code> is the best weapon against the cardinality monster: everything not on the list is dropped <b>before</b> it costs memory.</p>
      <p>Want exponential histograms everywhere? One variable: <code>OTEL_EXPORTER_OTLP_METRICS_DEFAULT_HISTOGRAM_AGGREGATION=base2_exponential_bucket_histogram</code>.</p>
    </div>
    ${quiz([
      { q: "Your counter reports 10, 25, 37. Which temporality?", row: true, opts: ["Cumulative", "Delta"], ok: 0, why: "Always since the start: 10, 10+15, 10+15+12." },
      { q: "A library measures with an attribute that has 100,000 values. You can't change the library. You…", opts: ["give up metrics", "use a view that drops the attribute", "buy a bigger server"], ok: 1, why: "That's what views are for." },
    ])}
    ${recap(["You report events, the SDK adds up and sends once a minute.", "Units: <code>s</code>, <code>By</code>, <code>{thing}</code>.", "Cumulative for Prometheus, delta only if the backend wants it.", "Views change buckets and drop labels without changing the measuring code."])}`,
  });

  OB.add({
    id: "logs-code", part: "otel", level: 2, minutes: 8,
    title: "Logs that know their trace",
    tag: "Keep your logger. Build a bridge. And meet events: logs with a name.",
    html: () => `
    <div class="split">
      <div>
        <p>For traces and metrics OpenTelemetry brought its own tools. For logs it did something wiser: <b>nothing new for you to learn</b>.</p>
        <p>You keep your logger, the one you've used for years. A small <b>bridge</b> stands behind it, takes every line, adds <span class="hl">trace_id, span_id and who's speaking</span>, and sends it off with the others.</p>
        <p>So a million old lines of <code>log.info()</code> suddenly become part of the big picture.</p>
      </div>
      ${stage("logs-code", "The bridge", "press a button")}
    </div>
    ${eli5(`<p>Grandma has written letters by hand all her life. You won't teach her email. Instead you put a <b>scanner</b> next to her post box: it reads every letter, stamps the date and address on it, and sends it on as an email.</p><p>Grandma notices nothing. And her letters arrive everywhere. 👵</p>`, "👵")}
    <div class="block"><h3 class="block-title">🌉 Building the bridge</h3>
      ${tabs([
        { label: "🐍 Python", html: `<p>With <code>opentelemetry-instrument</code>: install the plug-in and switch it on.</p>` + $sh`
          $ pip install opentelemetry-instrumentation-logging
          $ export OTEL_PYTHON_LOGGING_AUTO_INSTRUMENTATION_ENABLED=true
          $ opentelemetry-instrument python app.py
        ` + `<p class="muted">Logs in Python are still marked “in development”: they work, but details may change.</p>` },
        { label: "☕ Java", html: `<p>With the Java agent: <b>nothing to do</b>. It connects to Logback and Log4j by itself.</p><p>Only want the number in your existing files? The agent puts it in the MDC:</p>` + code({ lang: "text", title: "logback pattern" })`
          %d{HH:mm:ss} %-5level [%X{trace_id}] %logger - %msg%n
        ` },
        { label: "🟨 Node.js", html: `<p>The plug-ins for <b>pino</b>, <b>winston</b> and <b>bunyan</b> are in the auto-instrumentation package. They add <code>trace_id</code> to every line and can send lines over OTLP. Logs are stable since JS SDK 3.</p><p><code>console.log</code> has no plug-in. A good reason to finally use a real logger.</p>` },
        { label: "🐹 Go", html: code({ lang: "go", title: "main.go" })`
          // slog is part of the language, the bridge is one line
          logger := otelslog.NewLogger("pizza.couriers")
          logger.InfoContext(ctx, "courier assigned", "courier.id", 7)  // ctx carries the trace!
        ` },
      ])}
    </div>
    <div class="block"><h3 class="block-title">🎟️ Events: logs with a name</h3>
      <p>Some things are more than a line of text. They always have the same shape: <code>checkout.abandoned</code>, <code>app.crash</code>, <code>exception</code>. In OpenTelemetry that's simply a log record with an <b>event name</b>.</p>
      ${code({ lang: "json", title: "an event" })`
        {
          "event_name": "pizza.checkout.abandoned",
          "severity": "INFO",
          "attributes": { "pizza.cart.items": 3, "pizza.cart.value": 41.5, "reason": "delivery_too_slow" },
          "trace_id": "4bf92f3577b34da6a3ce929d0e0e4736"
        }
      `}
      ${table(["", "Span", "Log", "Event"], [
        ["Has a duration", { c: "yes", t: "yes" }, { c: "no", t: "no" }, { c: "no", t: "no" }],
        ["Has a fixed shape", { c: "yes", t: "yes" }, { c: "no", t: "free text" }, { c: "yes", t: "yes: the name says which" }],
        ["Think", "“this took a while”", "“by the way…”", "“this happened!”"],
      ])}
    </div>
    <div class="block"><h3 class="block-title">🛣️ Direct or through a file?</h3>
      ${dodont(["<b>Direct (OTLP):</b> structure and trace_id are safe, nothing to parse", "for your own, modern services"], ["<b>forget stdout:</b> if the program dies in the first second, only the file knows why. Many teams send over OTLP and keep WARN and above on stdout", "read the same lines from the file <b>and</b> over OTLP. You pay twice and see double"])}
    </div>
    ${quiz([
      { q: "Do you have to replace log4j to use OpenTelemetry logs?", opts: ["Yes", "No, a bridge sits behind it"], ok: 1, why: "The Logs API is made for bridges and for named events, not to replace your logger." },
      { q: "An event in OpenTelemetry is…", opts: ["a special signal with its own protocol", "a log record with a name", "a very short span"], ok: 1, why: "One model for both. That's also why span events are being retired." },
    ])}
    ${recap(["Keep your logger. The <b>bridge</b> adds trace_id, span_id and the resource.", "<b>Event</b> = log record + name + agreed attributes.", "Choose one road per service: OTLP or file, not both."])}`,
  });

  OB.add({
    id: "async", part: "otel", level: 3, minutes: 8,
    title: "Queues, batches and baggage",
    tag: "What if the next step happens in an hour? And how do you pass notes along?",
    html: () => `
    <div class="split">
      <div>
        <p>So far, everybody waited for everybody. But the courier service reads orders from a <b>queue</b>. Maybe at once, maybe in ten minutes, maybe 100 orders in one go.</p>
        <p>The baton still works: the note goes <b>into the message</b>. But should the courier's work be a <b>child</b> of the order, when the order was finished long ago?</p>
        <p>For this there are <span class="hl">links</span>: “I'm related to that trace, but I'm not its child.”</p>
      </div>
      ${stage("async", "Messages in the pipe", "press a button")}
    </div>
    ${eli5(`<p>Mum calls “Dinner!” and you come: that's a <b>child</b>. One thing leads straight to the next.</p><p>But if you put a letter into the post box, and the postman collects it at five with two hundred others, then his tour isn't part of <b>your</b> afternoon. Still, on his list it says: “contains a letter from you”. That's a <b>link</b>. ✉️</p>`, "📮")}
    <div class="block"><h3 class="block-title">🔗 Parent or link?</h3>
      ${table(["Situation", "Better", "Why"], [
        ["one message → one piece of work, soon after", "<b>parent</b>: same trace", "you see the whole story in one picture"],
        ["a batch of 100 messages at once", "<b>links</b>: own trace, 100 links", "a span can only have <b>one</b> parent"],
        ["hours or days later", "<b>link</b>", "a trace that's open for three days can't be displayed or sampled sensibly"],
        ["a job that runs every night", "its own trace, link to whatever started it", ""],
      ])}
      ${code({ lang: "py", title: "couriers.py: one batch, many links" })`
        from opentelemetry import trace, propagate
        tracer = trace.get_tracer("pizza.couriers")

        def handle(batch):
            links = []
            for msg in batch:
                ctx = propagate.extract(dict(msg.headers))                  # read the note
                links.append(trace.Link(trace.get_current_span(ctx).get_span_context()))

            with tracer.start_as_current_span("process order.paid",
                    kind=trace.SpanKind.CONSUMER, links=links) as span:
                span.set_attribute("messaging.batch.message_count", len(batch))
                assign_couriers(batch)
      `}
      ${trace({ title: "The courier's own trace", id: "e7c0f2a4b6d84f0a9c1e3a5b7d9f1b3c", spans: [
        { n: "process order.paid", svc: "couriers", s: 0, d: 260, at: { "messaging.system": "kafka", "messaging.batch.message_count": "3", "links": "→ 4bf9… → 9c1f… → 7a08…" }, t: "Three links lead back to three orders. Your tool shows them as clickable arrows." },
        { n: "find drivers", svc: "couriers", s: 12, d: 160, p: 0 }, { n: "UPDATE orders", svc: "postgres", s: 180, d: 60, p: 0 },
      ] })}
      <p>And measure the one number that matters most with queues: <b>how long did the message wait?</b> Write the time into the message, subtract, and record it as a histogram. Growing lag = you're too slow.</p>
      ${deeper([["📬 The Kafka Sketchbook", "../kafka/index.html"]])}
    </div>
    <div class="block"><h3 class="block-title">🧳 Baggage: notes for everybody behind you</h3>
      <p>The gateway knows the customer has a <b>gold card</b>. <code>payments</code>, four services later, would like to know too. <b>Baggage</b> is a small suitcase that travels with the request:</p>
      ${code({ lang: "text", title: "a second header" })`
        traceparent: 00-4bf92f3577b34da6a3ce929d0e0e4736-00f067aa0ba902b7-01
        baggage: customer.plan=gold,shop=north
      `}
      ${code({ lang: "py", title: "pack and unpack" })`
        from opentelemetry import baggage, context, trace

        token = context.attach(baggage.set_baggage("customer.plan", "gold"))   # gateway: pack
        ...
        plan = baggage.get_baggage("customer.plan")                            # payments: unpack…
        trace.get_current_span().set_attribute("customer.plan", plan)          # …and write it on YOUR span
      `}
      ${term([
        ["🕳️ Surprise", "Baggage does <b>not</b> appear on spans by itself. Copy it yourself, or use a ready-made <i>baggage span processor</i>.", "var(--n-yellow)"],
        ["🔓 Warning", "Everybody on the way can read it, including <b>foreign companies you call</b>. Never put secrets or personal data in it, and remove it at the border.", "var(--n-red)"],
        ["🪶 Keep it light", "It travels with <b>every</b> call. Three short values: fine. A whole customer file: please don't.", "var(--n-green)"],
      ])}
    </div>
    ${quiz([
      { q: "A job handles 500 messages at once. How do you connect it to the 500 orders?", opts: ["500 parents", "Its own span with links", "Not at all"], ok: 1, why: "One parent at most, but as many links as you need (the default limit is 128 per span, so for 500 record a sample or split the batch)." },
      { q: "What must never go into baggage?", opts: ["The shop's region", "A customer's e-mail address", "A/B test group"], ok: 1, why: "It's sent in plain text to every service behind you, maybe even outside your company." },
    ])}
    ${recap(["With queues the note travels in the <b>message headers</b>.", "Short and one-to-one: parent. Batches or much later: <b>links</b>.", "<b>Baggage</b> carries small facts to all services behind you. No secrets, and it isn't on spans automatically."])}`,
  });

  OB.add({
    id: "otlp", part: "otel", level: 2, minutes: 7,
    title: "OTLP: the envelope",
    tag: "One format for all signals, two doors, and what happens when nobody answers.",
    html: () => `
    <div class="split">
      <div>
        <p><b>OTLP</b> is the <b>O</b>pen<b>T</b>e<b>l</b>emetry <b>P</b>rotocol: the envelope in which spans, metrics and logs travel. From the app to the Collector, from Collector to Collector, from there to the backend.</p>
        <p>Almost every product on the market accepts it today. That's the real reason switching is easy.</p>
        <p>There are <b>two doors</b>: <span class="hl"><code>4317</code> for gRPC and <code>4318</code> for HTTP</span>. Learn these two numbers, they'll save you an evening.</p>
      </div>
      ${stage("otlp", "Two doors, one envelope", "press a button")}
    </div>
    ${eli5(`<p>Every country once had its own envelopes and stamps. Then everybody agreed: address here, stamp there. Since then a letter from Peru arrives in Finland. ✉️🌍</p><p>The house has two letter boxes, a front and a back one. Both lead into the same hall. But if you throw a <b>parcel</b> into the slot for <b>letters</b>, it gets stuck!</p>`, "✉️")}
    <div class="block"><h3 class="block-title">🚪🚪 The two doors</h3>
      ${table(["", "gRPC", "HTTP"], [
        ["Port", "<b>4317</b>", "<b>4318</b>"],
        ["Address", "<code>http://collector:4317</code>", "<code>http://collector:4318</code> + <code>/v1/traces</code>, <code>/v1/metrics</code>, <code>/v1/logs</code>"],
        ["Content", "Protobuf", "Protobuf, or JSON to look at with your own eyes"],
        ["Good for", "server to server, lots of data", "browsers, proxies, firewalls, functions"],
        ["<code>OTEL_EXPORTER_OTLP_PROTOCOL</code>", "<code>grpc</code>", "<code>http/protobuf</code>"],
      ])}
      ${code({ lang: "sh", title: "a handmade span: try it against your test container" })`
        $ curl -i http://localhost:4318/v1/traces -H "Content-Type: application/json" -d '{
            "resourceSpans": [{
              "resource": {"attributes": [{"key": "service.name", "value": {"stringValue": "by-hand"}}]},
              "scopeSpans": [{"spans": [{
                "traceId": "5b8efff798038103d269b633813fc60c", "spanId": "eee19b7ec3c1b174",
                "name": "hello from curl", "kind": 2,
                "startTimeUnixNano": "1797120000000000000", "endTimeUnixNano": "1797120001000000000"
              }]}]
            }]
          }'
      `}
      <p class="muted">Can't find it? Its start time is fixed (13 December 2026, in nanoseconds), so widen the time range in your tool.</p>
      <p>Resource → scope (which library?) → spans. Packed like this, “who am I” only has to be said <b>once</b> per envelope.</p>
    </div>
    <div class="block"><h3 class="block-title">🎛️ The variables everybody needs</h3>
      ${code({ lang: "props", title: "environment, the same in every language" })`
        OTEL_SERVICE_NAME=orders
        OTEL_RESOURCE_ATTRIBUTES=service.version=2.4.0,deployment.environment.name=production
        OTEL_EXPORTER_OTLP_ENDPOINT=http://otel-collector:4318
        OTEL_EXPORTER_OTLP_PROTOCOL=http/protobuf
        OTEL_EXPORTER_OTLP_HEADERS=api-key=from-your-secret-store
        OTEL_TRACES_SAMPLER=parentbased_traceidratio
        OTEL_TRACES_SAMPLER_ARG=0.25
        OTEL_SDK_DISABLED=false
      `}
      <p>⚠️ A trap: with the general <code>…_ENDPOINT</code> over HTTP, <code>/v1/traces</code> is <b>added for you</b>. With the special <code>…_TRACES_ENDPOINT</code> it <b>isn't</b>: write the complete address there.</p>
    </div>
    <div class="block"><h3 class="block-title">📭 And if nobody opens?</h3>
      ${table(["Answer", "Means", "The sender…"], [
        ["✅ <code>200</code>", "got it", "forgets the batch"],
        ["🟡 <code>200</code> + <code>partial_success</code>", "took most of it, some were broken", "doesn't send again, but tells you"],
        ["⏳ <code>429</code>, <code>502</code>, <code>503</code>, <code>504</code>", "too busy just now", "waits a bit longer each time and <b>tries again</b>"],
        ["❌ <code>400</code>", "I don't understand this", "throws it away. Trying again won't help"],
      ])}
      <p>The SDK keeps only a small pile in memory. When it's full, it drops telemetry. <b>On purpose:</b> better to lose a span than a customer. Whoever needs more safety puts a Collector with a queue on disk close by ({{ch:config}}).</p>
    </div>
    ${quiz([
      { q: "You set the endpoint to <code>http://collector:4317</code> and the protocol to <code>http/protobuf</code>. What happens?", opts: ["Works fine", "Strange errors: HTTP knocks at the gRPC door", "It's twice as fast"], ok: 1, why: "4317 = gRPC, 4318 = HTTP. The number one classic." },
      { q: "The Collector answers 503. What does the sender do?", opts: ["Crashes the app", "Tries again later, with growing pauses", "Deletes everything at once"], ok: 1, why: "“Too busy” is temporary. It retries with backoff until time or memory runs out." },
    ])}
    ${recap(["OTLP = one envelope for all signals. gRPC on <code>4317</code>, HTTP on <code>4318</code>.", "The same <code>OTEL_…</code> variables work in every language.", "429/502/503/504: try again. 400: throw away.", "Full buffer? Telemetry is dropped, the app lives."])}`,
  });
})();
