/* Part 3 · Inside OpenTelemetry (1/2) — api-sdk, context, attributes, zero-code */
(function () {
  const { stage, eli5, flips, table, quiz, recap, term, comic, flow, sketch, cells, steps, seq, dodont, tabs, stepper, lab, trace, deeper } = OB;

  OB.add({
    id: "api-sdk", part: "otel", level: 2, minutes: 9,
    title: "API and SDK: the socket and the power plant",
    tag: "Two packages with a wall in between. That wall is the cleverest idea in OpenTelemetry.",
    html: () => `
    <div class="split">
      <div>
        <p>The <b>API</b> is what you write in your code: “start a span”, “add one”. It's tiny, and <b>on its own it does nothing at all</b>. Calls simply vanish.</p>
        <p>The <b>SDK</b> is the machine behind it: it samples, collects, batches and sends. It's plugged in <b>once</b>, when the application starts.</p>
        <p>Why two? Think of a library author. They can build the API into their library, and <span class="hl">nobody is forced to pay for it</span>. Only whoever runs the app decides whether the power is on.</p>
      </div>
      ${stage("api-sdk", "The socket and the power plant", "press a button")}
    </div>
    ${eli5(`<p>Every house has <b>sockets</b> in the wall (the API). A lamp maker only has to know what the plug looks like. They don't care whether the electricity comes from wind, sun or a hamster in a wheel.</p><p>The <b>power plant</b> (the SDK) is connected by whoever owns the house. No power plant? The lamp stays dark, but nothing explodes.</p>`, "🔌")}
    <div class="block"><h3 class="block-title">🧱 The parts of the machine</h3>
      ${flow([{ e: "🏭", t: "TracerProvider", s: "the factory, once per app", c: "var(--n-yellow)" }, { e: "✏️", t: "Tracer", s: "one per library or module", c: "var(--n-pink)", a: "gives you" }, { e: "📏", t: "Span", s: "", c: "var(--n-blue)", a: "starts" }, { e: "🎒", t: "Processor", s: "batches, adds, removes", c: "var(--n-green)", a: "end()" }, { e: "🚚", t: "Exporter", s: "speaks OTLP", c: "var(--n-purple)", a: "bunch" }], "Traces. Metrics and logs are built exactly the same way.")}
      ${table(["", "🧵 Traces", "📈 Metrics", "📜 Logs"], [
        ["Factory", "<code>TracerProvider</code>", "<code>MeterProvider</code>", "<code>LoggerProvider</code>"],
        ["Tool", "<code>Tracer</code>", "<code>Meter</code>", "<code>Logger</code> (used by the bridge, not by you)"],
        ["Makes", "spans", "counters, histograms…", "log records and events"],
        ["Collects with", "<code>BatchSpanProcessor</code>", "<code>PeriodicExportingMetricReader</code>", "<code>BatchLogRecordProcessor</code>"],
        ["Sends every", "5 s, or at 512 spans", "60 s", "1 s, or at 512 records"],
        ["If it overflows", "more than 2,048 waiting: new ones are dropped", "fixed size, no overflow", "more than 2,048 waiting: dropped"],
      ])}
    </div>
    <div class="block"><h3 class="block-title">🔧 Plugging in the SDK by hand</h3>
      ${tabs([
        { label: "🐍 Python", html: code({ lang: "py", title: "telemetry.py" })`
          from opentelemetry import trace
          from opentelemetry.sdk.resources import Resource
          from opentelemetry.sdk.trace import TracerProvider
          from opentelemetry.sdk.trace.export import BatchSpanProcessor
          from opentelemetry.exporter.otlp.proto.grpc.trace_exporter import OTLPSpanExporter

          resource = Resource.create({"service.name": "orders", "service.version": "2.4.0"})
          provider = TracerProvider(resource=resource)                        # the factory
          provider.add_span_processor(BatchSpanProcessor(OTLPSpanExporter())) # backpack + courier
          trace.set_tracer_provider(provider)                                 # power on!
        ` },
        { label: "🟨 Node.js", html: code({ lang: "js", title: "instrumentation.mjs" })`
          import { NodeSDK } from "@opentelemetry/sdk-node";
          import { getNodeAutoInstrumentations } from "@opentelemetry/auto-instrumentations-node";

          // reads OTEL_SERVICE_NAME, OTEL_EXPORTER_OTLP_ENDPOINT and friends by itself
          const sdk = new NodeSDK({ instrumentations: [getNodeAutoInstrumentations()] });
          sdk.start();

          process.on("SIGTERM", () => sdk.shutdown().finally(() => process.exit(0)));

          // start with:  node --import ./instrumentation.mjs app.js
        ` },
        { label: "🐹 Go", html: code({ lang: "go", title: "telemetry.go" })`
          func setup(ctx context.Context) (func(context.Context) error, error) {
              exp, err := otlptracegrpc.New(ctx) // address from OTEL_EXPORTER_OTLP_ENDPOINT
              if err != nil {
                  return nil, err
              }
              tp := sdktrace.NewTracerProvider(
                  sdktrace.WithBatcher(exp),
              )
              otel.SetTracerProvider(tp)
              otel.SetTextMapPropagator(propagation.NewCompositeTextMapPropagator(
                  propagation.TraceContext{}, propagation.Baggage{})) // Go doesn't do this for you!
              return tp.Shutdown, nil
          }
        ` },
      ])}
      <p>⚠️ <b>Call <code>shutdown()</code> at the end.</b> Otherwise the last batch is still in the backpack when the program stops. And the last batch is usually the one that shows the crash.</p>
    </div>
    <div class="block"><h3 class="block-title">📄 Or in a file: declarative configuration</h3>
      <p>Since 2026 the configuration file has a stable format (1.0 and up). One YAML file for every language, instead of twenty environment variables. C++, Go, Java, JavaScript and PHP were the first to support it.</p>
      ${code({ lang: "yaml", title: "otel.yaml · OTEL_CONFIG_FILE=otel.yaml" })`
        file_format: "1.2"
        resource:
          attributes:
            - name: service.name
              value: orders
        tracer_provider:
          sampler:
            parent_based:
              root:
                trace_id_ratio_based:
                  ratio: 0.25
          processors:
            - batch:
                exporter:
                  otlp_http:
                    endpoint: \${OTEL_EXPORTER_OTLP_ENDPOINT:-http://localhost:4318}/v1/traces
      `}
      <p class="muted">Careful: when this file is used, the normal <code>OTEL_…</code> variables are <b>ignored</b>, except where you insert them with <code>\${…}</code>.</p>
    </div>
    ${dodont(["<b>Libraries</b>: depend on the API only", "<b>Applications</b>: set up the SDK once, as the very first thing", "Keep <code>tracer = get_tracer(\"orders\")</code> once per module", "Shut down cleanly"], ["put the SDK into a library. You'd choose the power plant for other people's houses", "build your own wrapper around the API. It's already the neutral layer, and your wrapper breaks links to the calling code", "use <code>SimpleSpanProcessor</code> in production: it sends every span at once and slows you down"])}
    ${quiz([
      { q: "Your program uses a library with built-in OTel calls, but you've set up no SDK. What happens?", opts: ["It crashes", "Nothing: the calls do (almost) nothing", "It sends data to opentelemetry.io"], ok: 1, why: "API without SDK = socket without electricity. Safe and dark." },
      { q: "You're writing a library for others. What do you include?", opts: ["API only", "API and SDK", "A finished Collector"], ok: 0, why: "Let the owner of the application decide about the SDK." },
      { q: "Your short script never shows spans, your web server does. Why?", opts: ["Scripts aren't supported", "The script ends before the batch is sent: shutdown() is missing", "Wrong language"], ok: 1, why: "The backpack goes out every 5 seconds. The script was finished after one." },
    ])}
    ${recap(["<b>API</b>: what you call. Does nothing alone. <b>SDK</b>: the machine, plugged in once by the application.", "Provider → Tracer/Meter/Logger → Processor → Exporter.", "Everything is batched in the background. Always shut down cleanly."])}`,
  });

  OB.add({
    id: "context", part: "otel", level: 2, minutes: 10,
    title: "Context: passing the secret note",
    tag: "How does the second service know it's part of the same trace? One line of text.",
    html: () => `
    <div class="split">
      <div>
        <p>Service A calls service B, on another computer, written in another language. How does B know: “I belong to trace <code>4bf9…</code>”?</p>
        <p>Very simply: <b>A tells it.</b> With every call it sends a small extra line along. This is called <b>context propagation</b>, and it's the heart of tracing.</p>
        <p>The line has a name that's the same all over the world, a <b>W3C standard</b>: <span class="hl"><code>traceparent</code></span>. If one service in the chain forgets to pass it on, the thread <b>tears</b>.</p>
      </div>
      ${stage("context", "The secret note", "press a button")}
    </div>
    ${eli5(`<p>A relay race! 🏃‍♀️ Every runner carries the same <b>baton</b>. On it is the number of the race, and who ran last. Each runner writes down their own time <b>and the baton's number</b>.</p><p>If somebody <b>drops the baton</b>, the next one just starts a new race with a new number. Both halves have times, but nobody knows any more that they belong together.</p>`, "🏃")}
    <div class="block"><h3 class="block-title">🔍 The note, letter by letter</h3>
      ${cells([{ label: "traceparent", cells: [{ v: "00", c: "var(--n-yellow)", s: "version" }, { v: "4bf92f3577b34da6a3ce929d0e0e4736", c: "var(--n-blue)", s: "trace ID: which story?", w: 4 }, { v: "00f067aa0ba902b7", c: "var(--n-pink)", s: "parent: who is calling?", w: 2 }, { v: "01", c: "var(--n-green)", s: "flags: sampled!" }] }], "55 characters, separated by hyphens. That's all it takes.")}
      ${lab("traceparent", "Take a note apart", "Change it, roll new numbers, break it")}
    </div>
    <div class="block"><h3 class="block-title">👣 In a real call</h3>
      ${seq({ title: "The baton on its way", actors: [{ e: "🚪", n: "gateway", c: "var(--n-yellow)" }, { e: "📝", n: "orders", c: "var(--n-blue)" }, { e: "💳", n: "payments", c: "var(--n-pink)" }], steps: [
        { at: 0, l: "new trace 4bf9", n: "A request comes in <b>without</b> a note. The gateway rolls a new trace ID and starts the first span, number <code>a1</code>." },
        { f: 0, t: 1, l: "…4bf9…-a1-01", n: "<b>Inject</b>: just before the call, the HTTP client writes <code>traceparent</code> into the headers." },
        { at: 1, l: "parent = a1", n: "<b>Extract</b>: the server plug-in in <code>orders</code> reads the header. Its span <code>b2</code> joins trace 4bf9 and gets <code>a1</code> as its parent." },
        { f: 1, t: 2, l: "…4bf9…-b2-01", n: "The trace ID stays. Only the parent changes: now it's <code>b2</code>." },
        { at: 2, l: "parent = b2", n: "And so on, through as many services as you like." },
        { at: 0, l: "nobody asks anybody", n: "Notice: the services send their spans to the backend <b>independently</b>. Only there the trace is put together, with the help of the numbers." },
      ] })}
      ${lab("chain", "Tear the thread", "Choose who passes the note on, and look at the traces you get")}
    </div>
    <div class="block"><h3 class="block-title">🧠 And inside one program?</h3>
      <p>There the “current span” is kept in an invisible pocket, the <b>context</b>. Start a span, and it looks into the pocket: is somebody there? That's my parent.</p>
      ${table(["Language", "The pocket", "Where it gets lost"], [
        ["☕ Java", "<code>ThreadLocal</code>", "your own thread pools. The Java agent handles most of them"],
        ["🐍 Python", "<code>contextvars</code>", "threads you start yourself"],
        ["🟨 Node.js", "<code>AsyncLocalStorage</code>", "old callback libraries"],
        ["🐹 Go", "no pocket: you pass <code>ctx</code> by hand", "everywhere somebody writes <code>context.Background()</code>"],
      ])}
    </div>
    <div class="block"><h3 class="block-title">🩹 The thread is torn. Now what?</h3>
      ${flips([
        { e: "🧱", t: "A proxy eats the header", c: "var(--n-red)", back: "<p>Some old gateways only let known headers through. Allow <code>traceparent</code>, <code>tracestate</code> and <code>baggage</code>.</p>" },
        { e: "🗣️", t: "Two dialects", c: "var(--n-orange)", back: "<p>One service speaks W3C, an old one only B3 (from Zipkin). Let the bridge service speak both: <code>OTEL_PROPAGATORS=tracecontext,baggage,b3multi</code>.</p>" },
        { e: "📬", t: "A queue in between", c: "var(--n-yellow)", back: "<p>The note has to go into the <b>message's</b> headers. Plug-ins for Kafka and RabbitMQ do that. See {{ch:async}}.</p>" },
        { e: "🧵", t: "A new thread", c: "var(--n-blue)", back: "<p>The pocket is empty there. Take the context with you by hand.</p>" },
        { e: "🌍", t: "Strangers' notes", c: "var(--n-pink)", back: "<p>Anybody can send you a <code>traceparent</code> from the internet. At your public front door, better begin a <b>new</b> trace and only link to the foreign one.</p>" },
        { e: "⚙️", t: "Jobs and scripts", c: "var(--n-green)", back: "<p>No headers between a build tool and its child process? The note can also travel in <b>environment variables</b> (<code>TRACEPARENT</code>). That is a stable part of the specification now, and the tools are catching up.</p>" },
      ])}
    </div>
    ${quiz([
      { q: "What changes in traceparent from service to service?", opts: ["The trace ID", "The parent (span) ID", "Everything"], ok: 1, why: "The story stays the same, only “who's calling?” changes." },
      { q: "You see two half traces instead of one whole. First suspicion:", opts: ["The backend is broken", "Somewhere the context isn't passed on", "Too many spans"], ok: 1, why: "Look at the end of the first half and the beginning of the second: the note was lost between these two." },
      { q: "The last two digits are <code>00</code>. This means:", opts: ["Error", "This trace is not sampled (not recorded)", "Version 0"], ok: 1, why: "<code>01</code> = sampled. With <code>00</code>, the following services normally don't record either ({{ch:sampling}})." },
    ])}
    ${recap(["<b>Inject</b> when calling, <b>extract</b> when being called.", "<code>traceparent</code> = version, trace ID, parent ID, flags. A W3C standard.", "One forgetful service tears the whole thread."])}`,
  });

  OB.add({
    id: "attributes", part: "otel", level: 2, minutes: 9,
    title: "Good names for everything",
    tag: "Attributes, resources and semantic conventions: so that “method” means the same to everybody.",
    html: () => `
    <div class="split">
      <div>
        <p>A span called “request” that took 300 ms. Thanks, but… <b>which</b> request? From <b>whom</b>? With <b>what</b> result?</p>
        <p><b>Attributes</b> are little labels: <code>key = value</code>. The more good labels, the more questions you can ask later.</p>
        <p>But they only help if everybody uses the <b>same words</b>. So OpenTelemetry has a big dictionary, the <span class="hl">semantic conventions</span>: more than a thousand names, agreed on by people from many companies.</p>
      </div>
      ${stage("attributes", "The label factory", "press a button")}
    </div>
    ${eli5(`<p>In one kitchen the jars say “salt”, “the white stuff” and “NaCl”. All three are salt. Try to cook with that!</p><p>A good kitchen has <b>one name per thing</b>, the same on every jar. Then any cook in the world can walk in and start. 🧂</p>`, "🧂")}
    <div class="block"><h3 class="block-title">🪪 Two kinds of labels</h3>
      ${table(["", "🪪 Resource", "🏷️ Attribute"], [
        ["Answers", "<b>who</b> is speaking?", "<b>what</b> happened?"],
        ["Stays the same", "as long as the program runs", "no, different on every span"],
        ["Is on", "everything this program sends", "one span, one data point, one log line"],
        ["Examples", "<code>service.name</code>, <code>service.version</code>, <code>deployment.environment.name</code>, <code>k8s.pod.name</code>, <code>cloud.region</code>", "<code>http.route</code>, <code>db.system.name</code>, <code>pizza.size</code>"],
        ["Comes from", "environment variables, detectors, the Collector", "the instrumentation and you"],
      ])}
      ${$sh`
        $ export OTEL_SERVICE_NAME=orders
        $ export OTEL_RESOURCE_ATTRIBUTES="service.version=2.4.0,deployment.environment.name=production,service.namespace=pizza"
      `}
      <p>If you only do one thing today: set <b><code>service.name</code></b>. Without it all your programs are called <code>unknown_service</code>. With <b><code>service.version</code></b> you can see which release made it slow. That's worth gold.</p>
    </div>
    <div class="block"><h3 class="block-title">📖 A look into the dictionary</h3>
      ${tabs([
        { label: "🌐 HTTP (stable)", html: table(["Name", "Example"], [["<code>http.request.method</code>", "<code>POST</code>"], ["<code>http.route</code>", "<code>/orders/{id}</code>"], ["<code>http.response.status_code</code>", "<code>200</code>"], ["<code>url.path</code>, <code>url.scheme</code>", "<code>/orders/4711</code>, <code>https</code>"], ["<code>server.address</code>, <code>server.port</code>", "<code>pizza.example</code>, <code>443</code>"], ["metric <code>http.server.request.duration</code>", "histogram, in <b>seconds</b>"]]) },
        { label: "🗄️ Databases (stable)", html: table(["Name", "Example"], [["<code>db.system.name</code>", "<code>postgresql</code>"], ["<code>db.namespace</code>", "<code>shop</code>"], ["<code>db.collection.name</code>", "<code>orders</code>"], ["<code>db.operation.name</code>", "<code>SELECT</code>"], ["<code>db.query.text</code>", "<code>SELECT * FROM orders WHERE id = ?</code>"], ["<code>db.query.summary</code>", "<code>SELECT orders</code>"]]) },
        { label: "📬 Queues", html: table(["Name", "Example"], [["<code>messaging.system</code>", "<code>kafka</code>"], ["<code>messaging.destination.name</code>", "<code>order.paid</code>"], ["<code>messaging.operation.type</code>", "<code>send</code>, <code>process</code>"]]) + "<p class='muted'>Not declared stable yet. Names may still change.</p>" },
        { label: "💥 Errors (stable)", html: table(["Name", "Example"], [["<code>error.type</code>", "<code>timeout</code>, <code>card_expired</code>, <code>500</code>"], ["<code>exception.type</code>", "<code>java.net.SocketTimeoutException</code>"], ["<code>exception.message</code>", "<code>Read timed out</code>"], ["<code>exception.stacktrace</code>", "the long one"]]) },
      ])}
      <p>Tutorial says <code>http.method</code>, <code>http.status_code</code> or <code>db.system</code>? <b>Those are the old names</b> from before the conventions became stable. Some instrumentations have a switch for the move, <code>OTEL_SEMCONV_STABILITY_OPT_IN</code>: <code>http/dup</code> sends old and new names side by side, so your dashboards survive.</p>
    </div>
    <div class="block"><h3 class="block-title">🍕 And your own words?</h3>
      <p>“Pizza size” isn't in any dictionary. <b>You</b> add it, and these labels are often the most valuable of all.</p>
      ${dodont(["first look whether the name already exists", "your own prefix: <code>pizza.order.size</code>, <code>pizza.coupon.code</code>", "lower case, dots between levels, underscores between words", "the same type always: <code>pizza.count</code> is a number, every time", "keep a small list in Git that all teams use (OTel <b>Weaver</b> can check it)"], ["<code>otel.*</code>: reserved", "<code>Size</code>, <code>pizzaSize</code> and <code>size_of_pizza</code> in three teams", "secrets, card numbers, whole request bodies ({{ch:privacy}})", "IDs on <b>metrics</b> ({{ch:cardinality}})"])}
    </div>
    <div class="block"><h3 class="block-title">✏️ Span names</h3>
      ${table(["😖 Bad", "😊 Good", "Why"], [
        ["<code>GET /orders/4711</code>", "<code>GET /orders/{id}</code>", "a name is a <b>group</b>. With numbers in it you get a million groups of one"],
        ["<code>handle</code>", "<code>reserve ingredients</code>", "verb + thing"],
        ["<code>SELECT * FROM o WHERE id=4711</code>", "<code>SELECT orders</code>", "the full text belongs into <code>db.query.text</code>"],
      ])}
    </div>
    ${quiz([
      { q: "<code>service.version</code> is…", row: true, opts: ["a resource attribute", "a span attribute", "a span name"], ok: 0, why: "It's the same for everything this process sends." },
      { q: "A good span name for “load the profile of cat 8123”?", opts: ["load cat 8123", "load profile, with attribute cat.id=8123", "function_7"], ok: 1, why: "Name = what kind of work. Attribute = which one." },
      { q: "Why follow conventions at all?", opts: ["Because it's the law", "Ready-made dashboards and tools understand your data at once", "To save disk space"], ok: 1, why: "Every tool knows what <code>http.response.status_code</code> is. Nobody knows what your <code>stat</code> is." },
    ])}
    ${recap(["<b>Resource</b> = who's speaking. <b>Attribute</b> = what happened.", "Always set <code>service.name</code>, <code>service.version</code> and the environment.", "Use the dictionary first, then your own prefix.", "Names are groups. IDs go into attributes."])}`,
  });

  OB.add({
    id: "zero-code", part: "otel", level: 2, minutes: 9,
    title: "Instrumentation without touching code",
    tag: "Agents, plug-ins, eBPF and operators: four ways to get 80 % for free.",
    html: () => `
    <div class="split">
      <div>
        <p>Most spans you want are the same in every program: “HTTP request in”, “HTTP request out”, “database query”. Somebody has already written the code for that.</p>
        <p><b>Zero-code instrumentation</b> puts it into your program <b>from outside</b>: while starting, while building, or even from the Linux kernel. You don't change a line.</p>
        <p>It shows you <b>the doors and windows</b> of every service. <span class="hl">It doesn't know your business.</span> It can't see that a “gold customer” ordered a “family pizza”.</p>
      </div>
      ${stage("zero-code", "Four ways in", "try each one")}
    </div>
    ${eli5(`<p>You want to know who walks through your house. You could ask every person to write a list (changing the code). Or you stick a <b>little bell on every door</b>. 🔔</p><p>Now you hear every time somebody goes in or out, and nobody had to learn anything. But you don't hear what they <b>talk about</b> in the kitchen.</p>`, "🔔")}
    <div class="block"><h3 class="block-title">🚪 Four ways</h3>
      ${table(["Way", "How it works", "Good for"], [
        ["🎁 <b>Agent / wrapper</b>", "hooks in while the program starts and wraps known libraries", "Java, .NET, Python, Node.js, PHP, Ruby"],
        ["🔨 <b>While building</b>", "the compiler gets a helper: <code>otelc go build</code>", "Go (stable v1 since 2026)"],
        ["🐝 <b>eBPF (OBI)</b>", "watches from the Linux kernel, doesn't touch the process. 1.0 since 2026", "many languages at once, old programs, Go, Rust, C++"],
        ["☸️ <b>Operator</b>", "Kubernetes puts the agent into your pods", "whole clusters"],
      ])}
      ${tabs([
        { label: "☕ Java", html: $sh`
          $ curl -LO https://github.com/open-telemetry/opentelemetry-java-instrumentation/releases/latest/download/opentelemetry-javaagent.jar
          $ export OTEL_SERVICE_NAME=kitchen
          $ java -javaagent:./opentelemetry-javaagent.jar -jar kitchen.jar
        ` },
        { label: "🐍 Python", html: $sh`
          $ pip install opentelemetry-distro opentelemetry-exporter-otlp
          $ opentelemetry-bootstrap -a install
          $ OTEL_SERVICE_NAME=orders opentelemetry-instrument python app.py
        ` },
        { label: "🟨 Node.js", html: $sh`
          $ npm install @opentelemetry/api @opentelemetry/auto-instrumentations-node
          $ OTEL_SERVICE_NAME=gateway node --require @opentelemetry/auto-instrumentations-node/register app.js
        ` },
        { label: "🐹 Go", html: $sh`
          # one word more in front of your normal build
          $ otelc go build -o couriers .
          $ OTEL_SERVICE_NAME=couriers ./couriers
        ` },
        { label: "🐝 eBPF", html: $sh`
          # instrument whatever listens on port 8443, without restarting it
          $ docker run --rm --pid=host --privileged \
              -e OTEL_EBPF_OPEN_PORT=8443 \
              -e OTEL_EXPORTER_OTLP_ENDPOINT=http://localhost:4318 \
              otel/ebpf-instrument:latest
        ` },
        { label: "☸️ Kubernetes", html: code({ lang: "yaml", title: "instrumentation.yaml + one annotation" })`
          apiVersion: opentelemetry.io/v1alpha1
          kind: Instrumentation
          metadata:
            name: pizza
          spec:
            exporter:
              endpoint: http://otel-agent:4318
            propagators: [tracecontext, baggage]
          ---
          # in your Deployment, on the POD template:
          metadata:
            annotations:
              instrumentation.opentelemetry.io/inject-java: "true"
        ` },
      ])}
      ${deeper([["🐝 How eBPF looks inside the kernel", "../eBPF/index.html"], ["☸️ What's an operator?", "../helm-k8/index.html"]])}
    </div>
    <div class="block"><h3 class="block-title">👀 What you see, and what you don't</h3>
      ${trace({ title: "Automatic only", id: "3f2c9a7b1e5d4f6088c1a2b3c4d5e6f7", spans: [
        { n: "POST /orders", svc: "orders", s: 0, d: 900, at: { "http.request.method": "POST", "http.route": "/orders", "http.response.status_code": "201" }, t: "🔔 The door: request in." },
        { n: "SELECT customers", svc: "postgres", s: 15, d: 20, p: 0, t: "🔔 Database query." },
        { n: "POST /charge", svc: "payments", s: 560, d: 300, p: 0, t: "🔔 Request out." },
      ], note: "Between 35 and 560 ms: half a second of <b>nothing</b>. Doors are shut, nobody hears anything. That's your own code." })}
      <p>The answer: <b>both</b>. Take the automatic ones first, then add a few by hand, where your business happens ({{ch:by-hand}}).</p>
    </div>
    <div class="block"><h3 class="block-title">🎛️ Turning down the noise</h3>
      ${$sh`
        # Python: leave out plug-ins you don't need
        $ export OTEL_PYTHON_DISABLED_INSTRUMENTATIONS=redis,jinja2
        # Java: switch one off
        $ export OTEL_INSTRUMENTATION_JDBC_ENABLED=false
        # Node.js: only these
        $ export OTEL_NODE_ENABLED_INSTRUMENTATIONS=http,express,pg
      `}
      <p>Health checks are usually the loudest: <code>GET /healthz</code>, ten times a minute, per pod. Throw them away in the Collector ({{ch:transform}}).</p>
    </div>
    ${quiz([
      { q: "You have a ten-year-old Rust program, and nobody dares to rebuild it. What do you try?", opts: ["The Java agent", "eBPF (OBI)", "Nothing is possible"], ok: 1, why: "It watches from the kernel, so it needs neither the source code nor a restart." },
      { q: "Does automatic instrumentation know that the customer has a gold card?", opts: ["Yes, it knows everything", "No, you have to add that attribute yourself", "Only in Java"], ok: 1, why: "It knows HTTP and SQL. Your business only you know." },
    ])}
    ${recap(["Agent, build helper, eBPF or operator: the doors are covered without changing code.", "Start with it, always. It's the best result per minute of work.", "Then add the spans and attributes only you can know."])}`,
  });
})();
